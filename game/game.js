// Career RPG. Content comes from data.js (PORTFOLIO), layout and rewards from rpg.js (RPG).
(function () {
  "use strict";
  var data = window.PORTFOLIO, rpg = window.RPG;
  var canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
  var T = 32, RH = 13, HB = 72;                         // tile size, area height in tiles, HUD bar height
  var N = data.stations.length, Z = rpg.zones.length;
  var XP_STATION = 100, XP_CHEST = 40, MAX_XP = N * XP_STATION + data.milestones.length * XP_CHEST;
  var SAVE_KEY = "career-rpg-v2", LANG_KEY = "career-trail-lang";
  var FONT = "ui-monospace, Menlo, monospace";

  // The canvas has two layouts: wide (desktop) and compact (phones, portrait), so text stays readable.
  var VW = 960, VH = 576, compact = false;
  function fit() {
    var stage = document.getElementById("stage"), cw = stage && stage.clientWidth ? stage.clientWidth : 960;
    compact = cw < 640;
    VW = compact ? 480 : 960; VH = compact ? 640 : 576;
    if (canvas.width !== VW) canvas.width = VW;
    if (canvas.height !== VH) canvas.height = VH;
  }
  fit();
  window.addEventListener("resize", fit);

  // ---------- language ----------
  // English is the default; Portuguese is opt-in and remembered per browser.
  // All wording comes from texts.js. It is copied onto the data and layout objects here, so the rest of the
  // code reads one shape: text fields are { en, pt } pairs, and plain strings are the same in both languages.
  var TX = window.TEXTS, STRINGS = { en: {}, pt: {} };
  Object.keys(TX.ui).forEach(function (k) { STRINGS.en[k] = TX.ui[k].en; STRINGS.pt[k] = TX.ui[k].pt; });
  data.player.headline = TX.headline; rpg.startTitle = TX.startTitle; rpg.brands = TX.brands;
  data.stations.forEach(function (s) {
    var x = TX.stations[s.id], lk = rpg.stations[s.id];
    s.role = x.role; lk.title = x.title; lk.skills = x.skills; lk.greet = x.greet;
    s.bullets = { en: x.bullets.map(function (b) { return b.en; }), pt: x.bullets.map(function (b) { return b.pt; }) };
  });
  data.milestones.forEach(function (ms, n) { var x = TX.milestones[n]; ms.year = x.year; ms.title = x.title; ms.text = x.text; });
  rpg.milestoneSkills = TX.milestones.map(function (x) { return x.skills; });
  var lang = "en";
  try { if (localStorage.getItem(LANG_KEY) === "pt") lang = "pt"; } catch (e) { lang = "en"; }
  // Embedded in the site: `?embed=1` leaves only the map on the page, and `?lang=` follows the site's language.
  var query = typeof location !== "undefined" && typeof URLSearchParams === "function" ? new URLSearchParams(location.search || "") : null;
  if (query && (query.get("lang") === "pt" || query.get("lang") === "en")) lang = query.get("lang");
  var embedded = !!(query && query.get("embed"));
  if (embedded && document.body && document.body.classList) document.body.classList.add("embed");
  function t(key) { return STRINGS[lang][key]; }
  function tr(v) { return v && typeof v === "object" && !Array.isArray(v) ? (v[lang] || v.en) : v; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function years(y) { return /–\s*$/.test(y) ? y + t("present") : y; }
  function fill(str, vars) { return str.replace(/\{(\w+)\}/g, function (m, key) { return vars[key]; }); }
  function look(i) { return rpg.stations[data.stations[i].id]; }

  // ---------- world ----------
  var sIdx = {};
  data.stations.forEach(function (s, n) { sIdx[s.id] = n; });
  var zones = rpg.zones.map(function (z) {
    return { ox: z.ox, oy: z.row * RH, w: z.w, ground: z.ground, flowers: z.flowers, down: z.down,
      decor: z.decor || [], panel: z.panel, robot: z.robot,
      stations: z.stations.map(function (s) { return { n: sIdx[s.id], b: s.b, npc: s.npc }; }) };
  });
  var stationZone = [];
  zones.forEach(function (z, k) { z.stations.forEach(function (s) { stationZone[s.n] = k; }); });
  var COLS = 0, ROWS = 0;
  zones.forEach(function (z) { COLS = Math.max(COLS, z.ox + z.w); ROWS = Math.max(ROWS, z.oy + RH); });

  // solid: 0 free, 1 wall or void, 2 building, 3 person, 4 chest, 5 tree, 6 decor, 7 contributions panel.
  // floor: 0 ground, 1 path, 2 tarmac. gate: index of the area that must be finished, or -1.
  var solid = [], gate = [], floor = [], zoneOf = [], gx, gy, k;
  for (gy = 0; gy < ROWS; gy++) {
    solid.push([]); gate.push([]); floor.push([]); zoneOf.push([]);
    for (gx = 0; gx < COLS; gx++) { solid[gy].push(1); gate[gy].push(-1); floor[gy].push(0); zoneOf[gy].push(-1); }
  }
  zones.forEach(function (z, zi) {
    for (var y = 0; y < RH; y++) for (var x = 0; x < z.w; x++) {
      zoneOf[z.oy + y][z.ox + x] = zi;
      solid[z.oy + y][z.ox + x] = x === 0 || x === z.w - 1 || y === 0 || y === RH - 1 ? 1 : 0;
      if ((y === 6 || y === 7) && x > 0 && x < z.w - 1) floor[z.oy + y][z.ox + x] = 1;   // main path
    }
  });
  // A gate between area k and k+1 stays shut until every station of area k is done.
  function setGate(x, y, need) { solid[y][x] = 0; gate[y][x] = need; floor[y][x] = 1; }
  for (k = 0; k < Z - 1; k++) {
    var a = zones[k], b = zones[k + 1], d, y2;
    if (a.oy === b.oy) {
      var wallX = (a.ox < b.ox ? a.ox + a.w : b.ox + b.w) - 1;
      for (d = 0; d < 2; d++) { setGate(wallX, a.oy + 6 + d, k); setGate(wallX + 1, a.oy + 6 + d, k); }
    } else {
      var wallY = Math.min(a.oy, b.oy) + RH - 1, col = a.ox + a.down;
      for (d = 0; d < 2; d++) {
        setGate(col + d, wallY, k); setGate(col + d, wallY + 1, k);
        for (y2 = wallY - 4; y2 < wallY; y2++) floor[y2][col + d] = 1;         // side path down to the gate
        for (y2 = wallY + 2; y2 < wallY + 7; y2++) floor[y2][col + d] = 1;
      }
    }
  }

  // The final gate sits where the last area's road meets the outer wall (the side away from where you enter).
  // It opens when the last area is finished, and walking into it ends the game.
  var lastZone = zones[Z - 1], EXIT_X = lastZone.ox < zones[Z - 2].ox ? lastZone.ox : lastZone.ox + lastZone.w - 1;
  setGate(EXIT_X, lastZone.oy + 6, Z - 1); setGate(EXIT_X, lastZone.oy + 7, Z - 1);

  var things = [], buildings = [], decor = [], trees = [];
  function place(type, index, x, y, kind) {
    solid[y][x] = kind;
    things.push({ type: type, i: index, z: zoneOf[y][x], tx: x, ty: y, x: (x + 0.5) * T, y: (y + 0.5) * T });
  }
  zones.forEach(function (z) {
    z.stations.forEach(function (s) {
      if (s.b !== undefined) {
        for (var y = 2; y <= 4; y++) for (var x = s.b; x < s.b + 6; x++) solid[z.oy + y][z.ox + x] = 2;
        buildings.push({ n: s.n, x: (z.ox + s.b + 3) * T, top: (z.oy + 2) * T, base: (z.oy + 5) * T });
      }
      place("npc", s.n, z.ox + s.npc, z.oy + 5, 3);
    });
    z.decor.forEach(function (dc) {
      for (var y = 2; y <= 4; y++) for (var x = dc.x - 1; x <= dc.x + dc.w; x++) {
        if (dc.apron) floor[z.oy + y][z.ox + x] = 2;
        if (x >= dc.x && x < dc.x + dc.w && y >= (dc.apron ? 3 : 2)) solid[z.oy + y][z.ox + x] = 6;
      }
      decor.push({ type: dc.type, label: TX.labels[dc.type], w: dc.w * T, x: (z.ox + dc.x) * T, base: (z.oy + 5) * T - 6 });
    });
    if (z.panel) {                                       // three tiles wide, two tall; the middle bottom tile is the thing
      for (var py = z.panel.y - 1; py <= z.panel.y; py++) for (var px = z.panel.x - 1; px <= z.panel.x + 1; px++) solid[z.oy + py][z.ox + px] = 6;
      place("panel", 0, z.ox + z.panel.x, z.oy + z.panel.y, 7);
    }
    if (z.robot) place("robot", 0, z.ox + z.robot.x, z.oy + z.robot.y, 7);
  });
  data.milestones.forEach(function (m, mi) {
    var z = zones[stationZone[m.after]], spot = rpg.milestoneSpots[mi];
    place("chest", mi, z.ox + spot.x, z.oy + spot.y, 4);
  });
  // Trees at fixed pseudo-random spots. Rows 5-9 stay clear so every person and chest is reachable.
  zones.forEach(function (z, zi) {
    var seed = 977 + zi * 131, next = function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed >> 8; };
    for (var c = 0; c < Math.floor(z.w * 1.3); c++) {
      var fx = z.ox + 1 + next() % (z.w - 2), fy = z.oy + 1 + next() % (RH - 2), ly = fy - z.oy;
      if ((ly >= 5 && ly <= 9) || solid[fy][fx] || floor[fy][fx]) continue;
      solid[fy][fx] = 5; trees.push({ tx: fx, ty: fy });
    }
  });

  // ---------- progress ----------
  var done = [], opened = [], i;
  for (i = 0; i < N; i++) done.push(false);
  data.milestones.forEach(function () { opened.push(false); });
  try {
    var saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    (saved.d || []).forEach(function (n) { if (n < N) done[n] = true; });
    (saved.o || []).forEach(function (n) { if (n < opened.length) opened[n] = true; });
  } catch (e) { /* unreadable save: start fresh */ }
  function save() {
    var idx = function (arr) { return arr.map(function (v, n) { return v ? n : -1; }).filter(function (n) { return n >= 0; }); };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ d: idx(done), o: idx(opened) })); } catch (e) { /* progress lasts this visit only */ }
  }
  // XP, title and skills are always derived from what is done, never stored.
  function stats() {
    var s = { xp: 0, count: 0, title: rpg.startTitle, skills: [] };
    var add = function (list) { list.forEach(function (name) { if (s.skills.indexOf(name) < 0) s.skills.push(name); }); };
    for (var n = 0; n < N; n++) if (done[n]) { s.xp += XP_STATION; s.count++; s.title = look(n).title; add(look(n).skills); }
    opened.forEach(function (v, n) { if (v) { s.xp += XP_CHEST; add(rpg.milestoneSkills[n] || []); } });
    return s;
  }
  function zoneDone(zi) { return zones[zi].stations.every(function (s) { return done[s.n]; }); }
  function zoneLabel(zi) {
    var names = [];
    zones[zi].stations.forEach(function (s) { var org = data.stations[s.n].org; if (names.indexOf(org) < 0) names.push(org); });
    return names.join(" + ");
  }
  function isSolid(x, y) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return true;
    if (gate[y][x] >= 0) return !zoneDone(gate[y][x]);
    return solid[y][x] > 0;
  }

  // ---------- state ----------
  var START = { tx: zones[0].ox + 3, ty: zones[0].oy + 7 };
  var player = { x: (START.tx + 0.5) * T, y: (START.ty + 0.5) * T, speed: 180, dir: 1, step: 0, moving: false };
  var keys = {}, path = [], goThing = null, camX = 0, camY = 0, last = performance.now(), clock = 0;
  var dlg = null, current = null, near = null, toast = null, inv = false, ending = null;
  var atExit = false, finished = false;                 // standing in the final gate; went through it at least once this visit
  var contrib = null, contribRect = null, G = data.contributions.length;   // contributions screen: { p: project shown }

  // ---------- live contributions ----------
  // The list in data.js is replaced by the merged pull requests GitHub reports, grouped by the rules in
  // data.contributionSource. A failed or rate-limited request leaves the saved list in place.
  var PRS_KEY = "career-rpg-prs", PRS_TTL = 6 * 3600 * 1000, prSource = "srcSaved";
  var curated = {};
  data.contributions.forEach(function (g) { g.items.forEach(function (it) { curated[it.repo + "#" + it.n] = it.title; }); });
  function cleanTitle(s) {
    s = String(s).replace(/^fixes\s+#\d+:\s*/i, "").replace(/^(fix|feat|feature|chore|docs|refactor)(\([^)]*\))?:\s*/i, "").replace(/`/g, "");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // items: the `items` array of a GitHub issue search response.
  function setPrs(items, source) {
    var rules = data.contributionSource.projects, groups = rules.map(function (r) { return { project: r.name, items: [] }; });
    items.forEach(function (it) {
      var repo = String(it.repository_url || "").replace(/^.*\/repos\//, ""), pr = it.pull_request || {}, gi = -1;
      if (!repo || !it.number) return;
      rules.some(function (r, n) { if (r.repo.test(repo)) { gi = n; return true; } return false; });
      if (gi < 0) {
        groups.some(function (g, n) { if (g.project === repo) { gi = n; return true; } return false; });
        if (gi < 0) gi = groups.push({ project: repo, items: [] }) - 1;
      }
      groups[gi].items.push({ repo: repo, n: it.number, date: String(pr.merged_at || it.closed_at || "").slice(0, 10), title: curated[repo + "#" + it.number] || cleanTitle(it.title) });
    });
    groups = groups.filter(function (g) { return g.items.length; });
    if (!groups.length) return false;
    groups.forEach(function (g) { g.items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.n - a.n; }); });
    data.contributions = groups; G = groups.length; prSource = source;
    if (contrib) contrib.p = Math.min(contrib.p, G - 1);
    renderLists(); renderPanel();
    return true;
  }
  function loadPrs() {
    try {
      var saved = JSON.parse(localStorage.getItem(PRS_KEY) || "null");
      if (saved && Date.now() - saved.t < PRS_TTL && setPrs(saved.items, "srcCache")) return;
    } catch (err) { /* unreadable cache: fetch again */ }
    if (typeof fetch !== "function") return;
    fetch("https://api.github.com/search/issues?per_page=100&sort=created&order=desc&q=" + encodeURIComponent(data.contributionSource.query))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (body) {
        if (!body || !body.items || !setPrs(body.items, "srcLive")) return;
        var slim = body.items.map(function (it) { return { repository_url: it.repository_url, number: it.number, title: it.title, closed_at: it.closed_at, pull_request: { merged_at: (it.pull_request || {}).merged_at } }; });
        try { localStorage.setItem(PRS_KEY, JSON.stringify({ t: Date.now(), items: slim })); } catch (err) { /* storage full or blocked: fine, fetch next time */ }
      })
      .catch(function () { /* offline or rate limited: the saved list stays */ });
  }
  var title = { t: 0 };                                 // title screen, shown on every page load
  var buttons = [];                                     // tappable buttons of the screen being drawn

  function completeStation(n) {
    if (done[n]) return;
    done[n] = true; save();
    toast = { text: "+" + XP_STATION + " XP · " + tr(look(n).title), time: 3 };
  }
  function completeChest(n) {
    if (opened[n]) return;
    opened[n] = true; save();
    toast = { text: "+" + XP_CHEST + " XP · " + tr(data.milestones[n].title), time: 3 };
  }

  function interact(e) {
    var pages, first;
    current = e; path = []; goThing = null;
    if (e.type === "npc") {
      var s = data.stations[e.i], lk = look(e.i), zi = stationZone[e.i];
      first = !done[e.i];
      pages = [tr(lk.greet)].concat(tr(s.bullets));
      if (first) {
        var line = fill(t("reward"), { xp: XP_STATION, skills: lk.skills.join(", ") }) + " " + fill(t("rewardTitle"), { title: tr(lk.title) });
        var lastOfZone = zones[zi].stations.every(function (st) { return st.n === e.i || done[st.n]; });
        if (lastOfZone) line += " " + fill(t("gateOpen"), { org: zi < Z - 1 ? zoneLabel(zi + 1) : t("finalGate") });
        pages.push(line);
      }
      dlg = { speaker: s.org + " · " + tr(s.role), pages: pages, idx: 0, chars: 0, onEnd: function () { completeStation(e.i); renderPanel(); } };
    } else if (e.type === "panel") {
      contrib = { p: 0 }; renderPanel(); return;
    } else if (e.type === "robot") {
      dlg = { speaker: tr(TX.ai.title), pages: TX.ai.items.map(tr), idx: 0, chars: 0, onEnd: function () { renderPanel(); } };
    } else {
      var m = data.milestones[e.i];
      first = !opened[e.i];
      pages = [tr(m.title) + " (" + tr(m.year) + "). " + tr(m.text)];
      if (first) pages.push(fill(t("reward"), { xp: XP_CHEST, skills: (rpg.milestoneSkills[e.i] || []).join(", ") }));
      dlg = { speaker: t("chest"), pages: pages, idx: 0, chars: 0, onEnd: function () { completeChest(e.i); renderPanel(); } };
    }
    renderPanel();
  }

  function scrollTo(id) {
    var sec = document.getElementById(id);
    if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth" });
  }
  function openUrl(url) { if (window.open) window.open(url, "_blank", "noopener"); }
  function gotoOss() { ending = null; scrollTo("oss-section"); }

  // One button does everything: start, talk, finish the line being typed, next page, close.
  function action() {
    if (title) { title = null; return; }
    if (ending) { if (ending.t > 0.8) ending = null; return; }
    if (contrib) { contrib = null; return; }
    if (inv) { inv = false; return; }
    if (dlg) {
      var len = dlg.pages[dlg.idx].length;
      if (dlg.chars < len) { dlg.chars = len; return; }
      dlg.idx++; dlg.chars = 0;
      if (dlg.idx >= dlg.pages.length) { var end = dlg.onEnd; dlg = null; end(); }
      return;
    }
    if (near) interact(near);
  }

  var KEYMAP = { ArrowUp: "u", w: "u", ArrowDown: "d", s: "d", ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r" };
  window.addEventListener("keydown", function (e) {
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (contrib) {
      if (key === "ArrowLeft" || key === "a") { contrib.p = (contrib.p + G - 1) % G; e.preventDefault(); }
      else if (key === "ArrowRight" || key === "d") { contrib.p = (contrib.p + 1) % G; e.preventDefault(); }
      else if (key === "Escape" || key === "e" || key === "Enter" || key === " ") { contrib = null; e.preventDefault(); }
      return;
    }
    if (ending && key === "o") { gotoOss(); return; }
    if (ending && key === "l") { openUrl(data.player.linkedin); return; }
    if (ending && key === "g") { openUrl("https://github.com/" + data.player.github); return; }
    if (key === "i") { if (!dlg && !ending && !title) inv = !inv; e.preventDefault(); return; }
    if (key === "Escape") { inv = false; return; }
    if (key === "e" || key === " " || key === "Enter") { if (!e.repeat) action(); e.preventDefault(); return; }
    var k2 = KEYMAP[key]; if (!k2) return;
    keys[k2] = true; path = []; goThing = null; e.preventDefault();
  });
  window.addEventListener("keyup", function (e) {
    var k2 = KEYMAP[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k2) keys[k2] = false;
  });

  // Shortest walkable route (4 directions) from the player to the tile nearest the tap,
  // or to a free tile next to the person, chest or board that was tapped.
  function findPath(wx, wy, thing) {
    var sx = Math.floor(player.x / T), sy = Math.floor(player.y / T), prev = {}, queue = [[sx, sy]], head = 0;
    var best = null, bestScore = Infinity, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    prev[sy * COLS + sx] = -1;
    while (head < queue.length) {
      var c = queue[head++], cx = (c[0] + 0.5) * T, cy = (c[1] + 0.5) * T, score;
      if (thing && Math.abs(c[0] - thing.tx) + Math.abs(c[1] - thing.ty) === 1) score = Math.hypot(cx - player.x, cy - player.y) / 1e4;
      else score = (thing ? 1e6 : 0) + Math.hypot(cx - wx, cy - wy);
      if (score < bestScore) { bestScore = score; best = c; }
      for (var dn = 0; dn < 4; dn++) {
        var nx = c[0] + DIRS[dn][0], ny = c[1] + DIRS[dn][1], id = ny * COLS + nx;
        if (prev[id] === undefined && !isSolid(nx, ny)) { prev[id] = c[1] * COLS + c[0]; queue.push([nx, ny]); }
      }
    }
    var pts = [];
    for (var at = best[1] * COLS + best[0]; at !== -1; at = prev[at]) pts.unshift({ x: (at % COLS + 0.5) * T, y: (Math.floor(at / COLS) + 0.5) * T });
    return pts;
  }

  canvas.addEventListener("pointerdown", function (e) {
    var r = canvas.getBoundingClientRect();
    var cx = (e.clientX - r.left) * VW / r.width, cy = (e.clientY - r.top) * VH / r.height;
    if (title || ending || contrib) {
      for (var bn = 0; bn < buttons.length; bn++) {
        var bt = buttons[bn];
        if (cx >= bt.x && cx <= bt.x + bt.w && cy >= bt.y && cy <= bt.y + bt.h) { bt.act(); return; }
      }
      // On the contributions screen only a tap outside the panel closes it, so a near miss on a row does nothing.
      if (contrib && contribRect && cx >= contribRect.x && cx <= contribRect.x + contribRect.w && cy >= contribRect.y && cy <= contribRect.y + contribRect.h) return;
      action(); return;
    }
    if (dlg || inv) { action(); return; }
    if (cy < HB) { if (cx < VW - COLS * 2 - 24) inv = true; return; }       // tap on the HUD bar opens the inventory
    var wx = cx + camX, wy = cy - HB + camY, hit = null;
    things.forEach(function (th) { var big = th.type === "panel" || th.type === "robot"; if (Math.hypot(th.x - wx, th.y - (big ? 36 : 8) - wy) < (big ? 62 : 30)) hit = th; });
    if (hit && Math.hypot(hit.x - player.x, hit.y - player.y) < 54) { interact(hit); return; }
    path = findPath(wx, wy, hit); goThing = hit;
  });

  // ---------- side panel and lists ----------
  function prList(items) {
    return '<ul class="prs">' + items.map(function (it) {
      return '<li><a href="https://github.com/' + esc(it.repo) + "/pull/" + it.n + '" target="_blank" rel="noopener">' +
        esc(it.title) + '</a><br><span class="meta">' + esc(it.repo) + " #" + it.n + " · " + t("merged") + " " + it.date + "</span></li>";
    }).join("") + "</ul>";
  }
  function cardHtml(e) {
    if (e.type === "chest") {
      var m = data.milestones[e.i];
      return "<h4>" + esc(tr(m.title)) + '</h4><p class="meta">' + t("milestone") + " · " + esc(tr(m.year)) + "</p><p>" + esc(tr(m.text)) + "</p>";
    }
    if (e.type === "robot") {
      return "<h4>" + esc(tr(TX.ai.title)) + "</h4><ul>" + TX.ai.items.map(function (it) { return "<li>" + esc(tr(it)) + "</li>"; }).join("") + "</ul>";
    }
    if (e.type === "panel") {
      return "<h4>" + esc(t("ossTitle")) + "</h4>" + data.contributions.map(function (g) { return '<p class="meta">' + esc(g.project) + "</p>" + prList(g.items); }).join("");
    }
    var s = data.stations[e.i];
    return "<h4>" + esc(s.org) + '</h4><p class="meta">' + esc(tr(s.role)) + " · " + esc(years(s.years)) + "</p><ul>" +
      tr(s.bullets).map(function (b2) { return "<li>" + esc(b2) + "</li>"; }).join("") + "</ul>";
  }
  function renderPanel() {
    var s = stats(), next = done.indexOf(false);
    document.getElementById("lvl").textContent = t("level") + " " + (1 + s.count) + " · " + tr(s.title);
    document.getElementById("bar").style.width = (100 * s.xp / MAX_XP) + "%";
    document.getElementById("xp").textContent = s.xp + " / " + MAX_XP + " XP";
    document.getElementById("quest").innerHTML = next >= 0
      ? esc(fill(t("questFind"), { who: data.stations[next].org + " (" + tr(data.stations[next].role) + ")" }))
      : esc(t(finished ? "questDone" : "questExit")) + ' <a href="#oss-section">' + esc(t("doneLink")) + "</a>";
    document.getElementById("skills").innerHTML = s.skills.length
      ? s.skills.map(function (name) { return "<span>" + esc(name) + "</span>"; }).join("")
      : '<span class="dim">' + esc(t("noSkills")) + "</span>";
    document.getElementById("card").innerHTML = current ? cardHtml(current) : '<p class="dim">' + esc(t("empty")) + "</p>";
  }
  function renderLists() {
    var src = document.getElementById("oss-src"); if (src) src.textContent = t(prSource);
    document.getElementById("oss").innerHTML = data.contributions.map(function (g) { return "<h3>" + esc(g.project) + "</h3>" + prList(g.items); }).join("");
  }
  function applyLang() {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = data.player.name;
    document.getElementById("name").textContent = data.player.name;
    document.getElementById("headline").textContent = tr(data.player.headline);
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    canvas.setAttribute("aria-label", t("canvas"));
    var homeLink = document.getElementById("home");
    homeLink.textContent = t("siteLink"); homeLink.href = data.player.site + (lang === "pt" ? "pt/" : "");
    var btn = document.getElementById("lang");
    btn.textContent = t("switchTo"); btn.setAttribute("aria-label", t("switchLabel"));
    dlg = null;                                         // an open dialogue was written in the old language
    renderPanel(); renderLists();
  }
  document.getElementById("lang").addEventListener("click", function () {
    lang = lang === "en" ? "pt" : "en";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* choice lasts this visit only */ }
    applyLang();
  });
  document.getElementById("reset").addEventListener("click", function () {
    for (var n = 0; n < N; n++) done[n] = false;
    for (n = 0; n < opened.length; n++) opened[n] = false;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nothing stored */ }
    player.x = (START.tx + 0.5) * T; player.y = (START.ty + 0.5) * T;
    path = []; goThing = null; dlg = null; current = null; toast = null; inv = false; ending = null; contrib = null; atExit = false; finished = false;
    renderPanel();
  });

  // ---------- simulation ----------
  function blocked(x, y) {
    var r = 9, at = function (px, py) { return isSolid(Math.floor(px / T), Math.floor(py / T)); };
    return at(x - r, y - r) || at(x + r, y - r) || at(x - r, y + r) || at(x + r, y + r);
  }
  function update(dt) {
    if (toast) { toast.time -= dt; if (toast.time <= 0) toast = null; }
    player.moving = false;
    if (title) { title.t += dt; return; }
    if (ending) { ending.t += dt; return; }
    if (dlg) { dlg.chars += dt * 70; return; }
    if (inv || contrib) return;
    var dx = 0, dy = 0, stepLen = player.speed * dt;
    if (keys.l) dx -= 1; if (keys.r) dx += 1; if (keys.u) dy -= 1; if (keys.d) dy += 1;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    if (!dx && !dy && path.length) {                    // follow the route from the last tap
      var ux = path[0].x - player.x, uy = path[0].y - player.y, dist = Math.hypot(ux, uy);
      if (dist < 2) path.shift(); else { dx = ux / dist; dy = uy / dist; stepLen = Math.min(stepLen, dist); }
    }
    if (dx || dy) {
      var nx = player.x + dx * stepLen, ny = player.y + dy * stepLen, moved = false;
      if (!blocked(nx, player.y)) { player.x = nx; moved = true; }
      if (!blocked(player.x, ny)) { player.y = ny; moved = true; }
      if (!moved) path = [];                            // walked into something: stop instead of pushing forever
      if (Math.abs(dx) > 0.3) player.dir = dx > 0 ? 1 : -1;
      player.step += dt * 9; player.moving = moved;
    }
    var viewH = VH - HB;
    camX = Math.max(0, Math.min(COLS * T - VW, player.x - VW / 2));
    camY = Math.max(0, Math.min(ROWS * T - viewH, player.y - viewH / 2));
    near = null; var best = 54;
    things.forEach(function (th) {
      var dd = Math.hypot(th.x - player.x, th.y - player.y);
      if (dd < best) { best = dd; near = th; }
    });
    // Walking into the open final gate ends the game (once per entry).
    var pgx = Math.floor(player.x / T), pgy = Math.floor(player.y / T);
    if (gate[pgy][pgx] === Z - 1 && zoneDone(Z - 1)) {
      if (!atExit) { atExit = true; finished = true; ending = { t: 0 }; path = []; goThing = null; renderPanel(); }
    } else atExit = false;
    if (goThing && !path.length) {                      // arrived next to what was tapped: use it
      var arrived = goThing; goThing = null;
      if (Math.hypot(arrived.x - player.x, arrived.y - player.y) < 54) interact(arrived);
    }
  }

  // ---------- drawing helpers ----------
  function poly(pts) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (var p = 2; p < pts.length; p += 2) ctx.lineTo(pts[p], pts[p + 1]);
    ctx.closePath(); ctx.fill();
  }
  function oval(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.3); ctx.fill(); }
  function disc(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); }
  function arch(x0, x1, h, y) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y - 2 * h, x1, y); ctx.closePath(); ctx.fill(); }
  function tileHash(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }
  function wrap(text, maxW) {
    var lines = [], line = "";
    text.split(" ").forEach(function (word) {
      var test = line ? line + " " + word : word;
      if (line && ctx.measureText(test).width > maxW) { lines.push(line); line = word; } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }
  // Draws wrapped text centred on cx starting at baseline y; returns the baseline after the last line.
  function centered(text, cx, y, maxW, lineH) {
    var lines = wrap(text, maxW);
    ctx.textAlign = "center";
    for (var n = 0; n < lines.length; n++) ctx.fillText(lines[n], cx, y + n * lineH);
    ctx.textAlign = "left";
    return y + lines.length * lineH;
  }
  function clipText(text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    while (text.length > 1 && ctx.measureText(text + "…").width > maxW) text = text.slice(0, -1);
    return text + "…";
  }
  function button(x, y, w, h, label, primary, act) {
    buttons.push({ x: x, y: y, w: w, h: h, act: act });
    if (primary) { ctx.fillStyle = "#f2c14e"; ctx.fillRect(x, y, w, h); }
    else { ctx.fillStyle = "#18202a"; ctx.fillRect(x, y, w, h); ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); }
    ctx.font = "bold 14px " + FONT; ctx.textAlign = "center";
    ctx.fillStyle = primary ? "#10141a" : "#f2c14e"; ctx.fillText(label, x + w / 2, y + h / 2 + 5); ctx.textAlign = "left";
  }
  function pill(text, cx, y, font, color) {
    ctx.font = font; ctx.textAlign = "center";
    var w = ctx.measureText(text).width + 12;
    ctx.fillStyle = "rgba(10,14,20,0.8)"; ctx.fillRect(cx - w / 2, y, w, 17);
    ctx.fillStyle = color || "#e8edf2"; ctx.fillText(text, cx, y + 12); ctx.textAlign = "left";
  }

  // ---------- sprites ----------
  // `gear` lists what the figure wears on top of the basic body; see the outfits in rpg.js.
  function drawPerson(px, py, shirt, hair, facing, walk, gear) {
    var has = function (name) { return gear && gear.indexOf(name) >= 0; }, back = facing > 0 ? -1 : 1;
    var eyeA = px + (facing > 0 ? 1 : -3), eyeB = px + (facing > 0 ? 5 : -7);
    var swing = walk ? Math.sin(walk * 3.1) : 0, legA = Math.round(swing * 3), bob = walk ? Math.abs(Math.round(swing)) : 0;
    ctx.fillStyle = "rgba(0,0,0,0.28)"; oval(px, py + 14, 10, 4);
    ctx.fillStyle = "#27303f"; ctx.fillRect(px - 6, py + 4, 5, 10 - Math.max(0, legA)); ctx.fillRect(px + 1, py + 4, 5, 10 + Math.min(0, legA));
    ctx.fillStyle = "#1b1b1b"; ctx.fillRect(px - 7, py + 12 - Math.max(0, legA), 6, 3); ctx.fillRect(px + 1, py + 12 + Math.min(0, legA), 6, 3);
    py -= bob;
    if (has("cape")) { ctx.fillStyle = "#8a63c9"; poly([px + back * 5, py - 8, px + back * 15, py + 10, px + back * 4, py + 10]); ctx.fillRect(px - 8, py - 9, 16, 3); }
    if (has("backpack")) { ctx.fillStyle = "#c9553f"; ctx.fillRect(px + back * 9 - 3, py - 7, 6, 11); }
    ctx.fillStyle = shirt; ctx.fillRect(px - 8, py - 8, 16, 13);
    ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(px - 8, py + 2, 16, 3);
    ctx.fillStyle = shirt; ctx.fillRect(px - 11, py - 7 + legA, 3, 9); ctx.fillRect(px + 8, py - 7 - legA, 3, 9);
    ctx.fillStyle = "#f1c9a5"; ctx.fillRect(px - 11, py + 2 + legA, 3, 3); ctx.fillRect(px + 8, py + 2 - legA, 3, 3);
    ctx.fillRect(px - 7, py - 21, 14, 13);
    ctx.fillStyle = hair; ctx.fillRect(px - 8, py - 23, 16, 6); ctx.fillRect(facing > 0 ? px - 8 : px + 5, py - 18, 3, 7);
    ctx.fillStyle = "#1b1b1b"; ctx.fillRect(eyeA, py - 15, 2, 3); ctx.fillRect(eyeB, py - 15, 2, 3);
    if (has("gown")) {                                   // graduation gown: long dark robe with a coloured stole
      ctx.fillStyle = shirt; ctx.fillRect(px - 9, py + 4, 18, 9);
      ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(px - 9, py + 4, 18, 2);
      ctx.fillStyle = "#c9553f"; ctx.fillRect(px - 5, py - 8, 3, 12); ctx.fillRect(px + 2, py - 8, 3, 12);
    }
    if (has("badge")) { ctx.fillStyle = "#ffffff"; ctx.fillRect(px - facing * 2 - 2, py - 5, 4, 5); ctx.fillStyle = "#1d4e89"; ctx.fillRect(px - facing * 2 - 2, py - 5, 4, 2); }
    if (has("glasses")) {
      ctx.fillStyle = "#cfe6f5"; ctx.fillRect(eyeA - 1, py - 16, 4, 5); ctx.fillRect(eyeB - 1, py - 16, 4, 5);
      ctx.fillStyle = "#1b1b1b"; ctx.fillRect(eyeA, py - 15, 2, 3); ctx.fillRect(eyeB, py - 15, 2, 3);
      ctx.fillRect(Math.min(eyeA, eyeB) - 2, py - 17, 10, 1);
    }
    if (has("headphones")) { ctx.fillStyle = "#1b1b1b"; ctx.fillRect(px - 8, py - 25, 16, 2); ctx.fillRect(px + back * 8 - 2, py - 20, 4, 7); }
    if (has("helmet")) { ctx.fillStyle = "#f2c14e"; ctx.fillRect(px - 8, py - 26, 16, 6); ctx.fillRect(px - 10, py - 21, 20, 2); ctx.fillStyle = "#c99a2e"; ctx.fillRect(px - 1, py - 26, 2, 5); }
    if (has("gradcap")) { ctx.fillStyle = "#1b1b1b"; ctx.fillRect(px - 6, py - 24, 12, 3); ctx.fillRect(px - 11, py - 27, 22, 3); ctx.fillStyle = "#f2c14e"; ctx.fillRect(px + back * 9, py - 26, 2, 8); }
  }
  // The player wears the outfit of the latest stop finished.
  function outfit() {
    for (var n = N - 1; n >= 0; n--) if (done[n]) return look(n).outfit;
    return rpg.startOutfit;
  }
  function bigPlayer(cx, cy, scale, time) {
    var fit2 = outfit();
    ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
    drawPerson(0, 0, fit2.shirt, "#3b2a20", Math.floor(time / 1.5) % 2 ? -1 : 1, time * 6, fit2.gear);
    ctx.restore();
  }

  function drawTree(px, py) {
    ctx.fillStyle = "rgba(0,0,0,0.22)"; oval(px + 16, py + 28, 14, 5);
    ctx.fillStyle = "#5a4028"; ctx.fillRect(px + 13, py + 12, 6, 16);
    ctx.fillStyle = "#256233"; disc(px + 16, py + 4, 15);
    ctx.fillStyle = "#2f7a40"; disc(px + 12, py, 10);
    ctx.fillStyle = "#3f9450"; disc(px + 19, py - 4, 7);
  }

  function drawBuilding(bd) {
    var s = data.stations[bd.n], x = bd.x, top = bd.top, base = bd.base, w = 6 * T, L = x - w / 2, c;
    ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(L + 8, base - 4, w, 10);
    ctx.fillStyle = s.color; ctx.fillRect(L, top + 18, w, base - top - 18);
    ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fillRect(L, top + 18, w, base - top - 18);
    ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fillRect(L, base - 8, w, 8);
    if (s.kind === "edu") {
      ctx.fillStyle = "#e6e0d2";
      for (c = 0; c < 6; c++) if (c !== 2 && c !== 3) ctx.fillRect(L + 12 + c * 32, top + 22, 10, base - top - 30);
      ctx.fillStyle = "#cfc8b6"; poly([L - 10, top + 22, x, top - 26, L + w + 10, top + 22]);
      ctx.fillStyle = s.color; poly([L + 22, top + 14, x, top - 12, L + w - 22, top + 14]);
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(L - 10, top + 20, w + 20, 4);
    } else {
      ctx.fillStyle = s.color; poly([L - 10, top + 22, L + 16, top - 22, L + w - 16, top - 22, L + w + 10, top + 22]);
      ctx.fillStyle = "rgba(0,0,0,0.38)"; poly([L - 10, top + 22, L + 16, top - 22, L + w - 16, top - 22, L + w + 10, top + 22]);
      ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(L + 16, top - 22, w - 32, 4);
      ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(L - 10, top + 20, w + 20, 4);
      for (c = 0; c < 4; c++) {
        var wx = L + 14 + c * 48 + (c > 1 ? 10 : 0);
        ctx.fillStyle = "#1e2630"; ctx.fillRect(wx - 2, top + 32, 26, 28);
        ctx.fillStyle = done[bd.n] ? "#ffd866" : "#a9cde6"; ctx.fillRect(wx, top + 34, 22, 24);
        ctx.fillStyle = "#1e2630"; ctx.fillRect(wx + 10, top + 34, 2, 24); ctx.fillRect(wx, top + 45, 22, 2);
      }
    }
    ctx.fillStyle = "#2a1d12"; ctx.fillRect(x - 14, base - 40, 28, 40);
    ctx.fillStyle = "#6b4a2a"; ctx.fillRect(x - 11, base - 37, 22, 37);
    ctx.fillStyle = "#f2c14e"; ctx.fillRect(x + 5, base - 20, 3, 3);
    ctx.fillStyle = "#8b93a0"; ctx.fillRect(x - 18, base - 3, 36, 5);
    ctx.font = "bold 14px " + FONT; ctx.textAlign = "center";
    var tw = ctx.measureText(s.org).width + 16, ly = top - (s.kind === "edu" ? 52 : 48);
    ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.fillRect(x - tw / 2, ly, tw, 22);
    ctx.fillStyle = "#ffffff"; ctx.fillText(s.org, x, ly + 16); ctx.textAlign = "left";
  }

  // A generic regional jet seen from the side, parked on the apron.
  function drawPlane(x, y) {
    ctx.fillStyle = "rgba(0,0,0,0.25)"; oval(x + 98, y - 6, 92, 7);
    ctx.fillStyle = "#3a4250"; ctx.fillRect(x + 100, y - 34, 3, 22); ctx.fillRect(x + 160, y - 34, 3, 22);
    ctx.fillStyle = "#1b1b1b"; disc(x + 101, y - 10, 5); disc(x + 161, y - 10, 4);
    ctx.fillStyle = "#1d4e89"; poly([x + 8, y - 60, x + 2, y - 96, x + 22, y - 96, x + 48, y - 62]);
    ctx.fillStyle = "#c4ccd6"; poly([x, y - 58, x + 30, y - 58, x + 26, y - 52, x - 2, y - 52]);
    ctx.fillStyle = "#eef2f6";
    ctx.beginPath(); ctx.moveTo(x + 6, y - 50);
    ctx.quadraticCurveTo(x + 8, y - 63, x + 40, y - 64); ctx.lineTo(x + 150, y - 64);
    ctx.quadraticCurveTo(x + 186, y - 62, x + 192, y - 46); ctx.quadraticCurveTo(x + 186, y - 34, x + 150, y - 32);
    ctx.lineTo(x + 30, y - 32); ctx.quadraticCurveTo(x + 10, y - 36, x + 6, y - 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.10)"; ctx.fillRect(x + 28, y - 38, 124, 6);
    ctx.fillStyle = "#1d4e89"; ctx.fillRect(x + 18, y - 46, 158, 3);
    ctx.fillStyle = "#2b3a4d";
    for (var wn = 0; wn < 11; wn++) ctx.fillRect(x + 50 + wn * 9, y - 57, 5, 6);
    poly([x + 164, y - 60, x + 178, y - 57, x + 184, y - 50, x + 166, y - 50]);
    ctx.fillStyle = "#c4ccd6"; poly([x + 78, y - 42, x + 124, y - 42, x + 100, y - 20, x + 70, y - 20]);
    ctx.fillStyle = "#9aa4b0"; ctx.fillRect(x + 94, y - 36, 28, 11);
    ctx.fillStyle = "#2b3a4d"; ctx.fillRect(x + 118, y - 35, 4, 9);
  }

  // Serra do Curral: the ridge behind Belo Horizonte, with its exposed iron-ore faces.
  function drawSerra(x, y) {
    ctx.fillStyle = "#8b9a78"; poly([x, y, x + 10, y - 40, x + 34, y - 70, x + 52, y - 58, x + 78, y - 92, x + 100, y - 74, x + 124, y - 98, x + 150, y - 66, x + 172, y - 78, x + 192, y - 30, x + 192, y]);
    ctx.fillStyle = "#b0734c"; poly([x + 68, y - 76, x + 78, y - 92, x + 92, y - 80, x + 88, y - 60]); poly([x + 116, y - 82, x + 124, y - 98, x + 138, y - 80, x + 130, y - 66]);
    ctx.fillStyle = "#5d7347"; poly([x, y, x, y - 18, x + 26, y - 44, x + 50, y - 30, x + 84, y - 60, x + 112, y - 38, x + 140, y - 56, x + 170, y - 30, x + 192, y - 16, x + 192, y]);
    ctx.fillStyle = "rgba(255,255,255,0.10)"; poly([x + 26, y - 44, x + 50, y - 30, x + 40, y - 22]); poly([x + 84, y - 60, x + 112, y - 38, x + 96, y - 30]);
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(x, y - 4, 192, 4);
  }

  // Igrejinha da Pampulha: parabolic vaults, the blue tile wall and the leaning bell tower.
  function drawChurch(x, y) {
    ctx.fillStyle = "rgba(0,0,0,0.22)"; oval(x + 78, y, 80, 6);
    ctx.fillStyle = "#f4f1ea"; arch(x + 2, x + 32, 40, y); arch(x + 26, x + 56, 40, y);
    ctx.fillStyle = "#3b6fb5"; arch(x + 7, x + 27, 30, y); arch(x + 31, x + 51, 30, y);
    ctx.fillStyle = "#f4f1ea"; arch(x + 50, x + 118, 80, y);
    ctx.fillStyle = "#3b6fb5"; arch(x + 58, x + 110, 66, y);
    ctx.fillStyle = "#dfe9f5";
    for (var dn = 0; dn < 9; dn++) ctx.fillRect(x + 68 + (dn % 3) * 14 + (dn > 5 ? 2 : 0), y - 16 - Math.floor(dn / 3) * 14, 4, 4);
    ctx.fillStyle = "#5a3a1a"; ctx.fillRect(x + 80, y - 10, 9, 10);
    ctx.fillStyle = "#e3dfd4"; poly([x + 112, y - 30, x + 138, y - 42, x + 138, y - 38, x + 112, y - 25]);
    ctx.fillStyle = "#f4f1ea"; poly([x + 137, y, x + 132, y - 86, x + 150, y - 86, x + 145, y]);
    ctx.fillStyle = "#3b6fb5"; ctx.fillRect(x + 133, y - 80, 16, 14);
    ctx.fillStyle = "#3a2c1c"; ctx.fillRect(x + 140, y - 102, 2, 16); ctx.fillRect(x + 136, y - 97, 10, 2);
  }

  // Industrial plant: silos, a striped chimney with smoke, a conveyor and an ore pile.
  function drawPlant(x, y) {
    var n;
    ctx.fillStyle = "rgba(0,0,0,0.22)"; oval(x + 80, y, 78, 6);
    for (n = 0; n < 3; n++) {
      var rise = (clock * 14 + n * 14) % 42;
      ctx.fillStyle = "rgba(235,238,242," + (0.55 - rise / 90) + ")"; disc(x + 82 + Math.sin(clock + n) * 4 + rise * 0.25, y - 102 - rise, 6 + rise / 7);
    }
    ctx.fillStyle = "#8a5a4a"; ctx.fillRect(x + 76, y - 98, 12, 98);
    ctx.fillStyle = "#e9e4da"; ctx.fillRect(x + 76, y - 90, 12, 8); ctx.fillRect(x + 76, y - 66, 12, 8);
    ctx.fillStyle = "#aeb6c0"; ctx.fillRect(x + 6, y - 74, 30, 74); arch(x + 6, x + 36, 9, y - 74);
    ctx.fillStyle = "#9aa3ae"; ctx.fillRect(x + 40, y - 58, 26, 58); arch(x + 40, x + 66, 8, y - 58);
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(x + 6, y - 52, 30, 2); ctx.fillRect(x + 6, y - 28, 30, 2); ctx.fillRect(x + 40, y - 36, 26, 2); ctx.fillRect(x + 28, y - 74, 8, 74); ctx.fillRect(x + 60, y - 58, 6, 58);
    ctx.fillStyle = "#5c6470"; ctx.fillRect(x + 34, y - 44, 8, 4);
    ctx.fillStyle = "#7a4a2e"; poly([x + 108, y, x + 134, y - 36, x + 160, y]);
    ctx.fillStyle = "#93603e"; poly([x + 124, y - 22, x + 134, y - 36, x + 140, y - 26, x + 132, y - 14]);
    ctx.fillStyle = "#4a515c"; poly([x + 88, y - 58, x + 136, y - 42, x + 136, y - 38, x + 88, y - 53]);
    ctx.fillRect(x + 100, y - 52, 3, 52); ctx.fillRect(x + 122, y - 44, 3, 44);
  }

  // A pool of data feeding an advertising billboard.
  function drawPool(x, y) {
    var n, ads = ["#e0703a", "#f2c14e", "#5fc79a"];
    ctx.fillStyle = "#1f5f96"; oval(x + 62, y - 22, 62, 24);
    ctx.fillStyle = "#2f7fbf"; oval(x + 62, y - 24, 56, 19);
    ctx.fillStyle = "#4fa3d1"; oval(x + 54, y - 27, 36, 9);
    ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.font = "bold 10px " + FONT;
    for (n = 0; n < 8; n++) ctx.fillText(n % 2 ? "1" : "0", x + 16 + (n * 13 + clock * 9) % 92, y - 30 + (n * 7) % 17 + Math.sin(clock * 2 + n) * 2);
    ctx.fillStyle = "#4a515c"; ctx.fillRect(x + 120, y - 26, 36, 6);
    ctx.fillStyle = "#7fd4ff";
    for (n = 0; n < 3; n++) ctx.fillRect(x + 122 + (clock * 26 + n * 12) % 32, y - 25, 4, 4);
    ctx.fillStyle = "#3a4250"; ctx.fillRect(x + 154, y - 44, 4, 44); ctx.fillRect(x + 184, y - 44, 4, 44);
    ctx.fillStyle = "#1e2630"; ctx.fillRect(x + 144, y - 92, 54, 50);
    ctx.fillStyle = ads[Math.floor(clock / 1.2) % ads.length]; ctx.fillRect(x + 148, y - 88, 46, 42);
    ctx.fillStyle = "#10141a"; ctx.font = "bold 18px " + FONT; ctx.textAlign = "center"; ctx.fillText("AD", x + 171, y - 62);
    ctx.fillRect(x + 156, y - 56, 30, 3); ctx.textAlign = "left";
  }

  // A small robot at a terminal: where AI agents joined the daily work.
  function drawRobot(x, y) {
    var cx = x + 34, bob = Math.sin(clock * 3) * 2, blink = (clock % 3) > 2.85, n;
    ctx.fillStyle = "rgba(0,0,0,0.22)"; oval(x + 48, y, 44, 5);
    ctx.fillStyle = "#3a4250"; ctx.fillRect(cx - 9, y - 10, 6, 10); ctx.fillRect(cx + 3, y - 10, 6, 10);
    ctx.fillStyle = "#cfd6de"; ctx.fillRect(cx - 14, y - 40 + bob, 28, 30);
    ctx.fillStyle = "#2f9f77"; ctx.fillRect(cx - 8, y - 33 + bob, 16, 10);
    ctx.fillStyle = "#9ff0cf"; ctx.fillRect(cx - 6 + (clock * 10) % 10, y - 30 + bob, 3, 4);
    ctx.fillStyle = "#aeb6c0"; ctx.fillRect(cx - 20, y - 36 + bob, 6, 16); ctx.fillRect(cx + 14, y - 36 + bob, 6, 16);
    ctx.fillStyle = "#e6ebf0"; ctx.fillRect(cx - 16, y - 66 + bob, 32, 24);
    ctx.fillStyle = "#10141a"; ctx.fillRect(cx - 12, y - 61 + bob, 24, 13);
    ctx.fillStyle = "#7fd4ff";
    if (blink) { ctx.fillRect(cx - 9, y - 54 + bob, 6, 2); ctx.fillRect(cx + 3, y - 54 + bob, 6, 2); }
    else { ctx.fillRect(cx - 9, y - 58 + bob, 6, 6); ctx.fillRect(cx + 3, y - 58 + bob, 6, 6); }
    ctx.fillStyle = "#aeb6c0"; ctx.fillRect(cx - 1, y - 76 + bob, 2, 10);
    ctx.fillStyle = "#f2c14e"; disc(cx, y - 78 + bob, 3 + Math.sin(clock * 6) * 0.8);
    // terminal with scrolling prompt lines
    ctx.fillStyle = "#3a4250"; ctx.fillRect(x + 70, y - 22, 4, 22);
    ctx.fillStyle = "#1e2630"; ctx.fillRect(x + 54, y - 62, 38, 42);
    ctx.fillStyle = "#0b0f14"; ctx.fillRect(x + 57, y - 59, 32, 36);
    for (n = 0; n < 4; n++) {
      ctx.fillStyle = n === 3 ? "#f2c14e" : "#5fc79a"; ctx.fillRect(x + 60, y - 55 + n * 8, 4, 3);
      ctx.fillStyle = "rgba(232,237,242,0.8)"; ctx.fillRect(x + 66, y - 55 + n * 8, n === 3 ? (clock * 14) % 20 : 10 + (n * 7) % 11, 3);
    }
  }

  // Signpost with the names of products the data platform serves. Names and colours only, no logos.
  function drawBrands(x, y) {
    ctx.fillStyle = "rgba(0,0,0,0.22)"; oval(x + 64, y, 30, 5);
    ctx.fillStyle = "#5a4028"; ctx.fillRect(x + 61, y - 104, 6, 104);
    ctx.font = "bold 11px " + FONT; ctx.textAlign = "center";
    rpg.brands.forEach(function (br, n) {
      var sy = y - 100 + n * 23, lean = n % 2 ? -6 : 6;
      ctx.fillStyle = br[1]; ctx.fillRect(x + 6 + lean, sy, 116, 19);
      poly(lean > 0 ? [x + 122 + lean, sy, x + 131 + lean, sy + 9.5, x + 122 + lean, sy + 19] : [x + 6 + lean, sy, x - 3 + lean, sy + 9.5, x + 6 + lean, sy + 19]);
      ctx.fillStyle = "#ffffff"; ctx.fillText(br[0], x + 64 + lean, sy + 14);
    });
    ctx.textAlign = "left";
  }

  function drawDecor(dc) {
    if (dc.type === "plane") drawPlane(dc.x, dc.base);
    else if (dc.type === "serra") drawSerra(dc.x, dc.base);
    else if (dc.type === "church") drawChurch(dc.x, dc.base);
    else if (dc.type === "plant") drawPlant(dc.x, dc.base);
    else if (dc.type === "pool") drawPool(dc.x, dc.base);
    else if (dc.type === "brands") drawBrands(dc.x, dc.base);
    else if (dc.type === "ai") drawRobot(dc.x, dc.base);
    if (dc.label) pill(tr(dc.label), dc.x + dc.w / 2, dc.base - 124, "11px " + FONT);
  }

  function drawChest(th) {
    var open = opened[th.i], x = th.x, y = th.y;
    ctx.fillStyle = "rgba(0,0,0,0.28)"; oval(x, y + 11, 14, 4);
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 12, y - 4, 24, 15);
    ctx.fillStyle = "#5a3a1a"; ctx.fillRect(x - 12, y + 8, 24, 3);
    ctx.fillStyle = "#d8a85a"; ctx.fillRect(x - 9, y - 4, 3, 15); ctx.fillRect(x + 6, y - 4, 3, 15);
    if (open) {
      ctx.fillStyle = "#2a1d12"; ctx.fillRect(x - 10, y - 6, 20, 4);
      ctx.fillStyle = "#a06a30"; ctx.fillRect(x - 12, y - 16, 24, 8);
      ctx.fillStyle = "#d8a85a"; ctx.fillRect(x - 12, y - 17, 24, 2);
    } else {
      ctx.fillStyle = "#a06a30"; ctx.fillRect(x - 13, y - 12, 26, 9);
      ctx.fillStyle = "#d8a85a"; ctx.fillRect(x - 13, y - 5, 26, 2); ctx.fillRect(x - 9, y - 12, 3, 9); ctx.fillRect(x + 6, y - 12, 3, 9);
      ctx.fillStyle = "#f2c14e"; ctx.fillRect(x - 3, y - 6, 6, 7);
      if (Math.floor(clock * 2 + th.i) % 3 === 0) { ctx.fillStyle = "#ffffff"; ctx.fillRect(x + 9, y - 18, 2, 6); ctx.fillRect(x + 7, y - 16, 6, 2); }
    }
  }

  // Big panel next to the Open Source house: one coloured row per project.
  function drawPanel(th) {
    var x = th.x, base = th.y + 16, n;
    ctx.fillStyle = "rgba(0,0,0,0.25)"; oval(x, base, 58, 5);
    ctx.fillStyle = "#5a4028"; ctx.fillRect(x - 50, base - 30, 6, 30); ctx.fillRect(x + 44, base - 30, 6, 30);
    ctx.fillStyle = "#3a2c1c"; ctx.fillRect(x - 62, base - 90, 124, 66);
    ctx.fillStyle = "#10141a"; ctx.fillRect(x - 58, base - 86, 116, 58);
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold 10px " + FONT; ctx.textAlign = "center"; ctx.fillText("PULL REQUESTS", x, base - 73); ctx.textAlign = "left";
    for (n = 0; n < G; n++) {
      var cx = x - 52 + (n % 2) * 54, cy = base - 66 + Math.floor(n / 2) * 12;
      ctx.fillStyle = rpg.boardColors[n % rpg.boardColors.length]; ctx.fillRect(cx, cy, 8, 8);
      ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fillRect(cx + 12, cy + 2, 22 + (n * 7) % 14, 4);
    }
    pill(t("panelLabel"), x, base - 112, "11px " + FONT, "#f2c14e");
  }

  // Contributions screen: one tab per project, one row per merged pull request (each row opens GitHub).
  function drawContrib() {
    var ix = compact ? 8 : 40, iy = compact ? 8 : HB + 12, iw = VW - ix * 2, ih = VH - iy - (compact ? 8 : 24);
    var per = compact ? 3 : 6, tw = (iw - 40 - (per - 1) * 6) / per, rowH = compact ? 46 : 40;
    contribRect = { x: ix, y: iy, w: iw, h: ih };
    ctx.fillStyle = "rgba(10,14,20,0.98)"; ctx.fillRect(ix, iy, iw, ih);
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2; ctx.strokeRect(ix + 1, iy + 1, iw - 2, ih - 2);
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold 15px " + FONT; ctx.fillText(clipText(t("contribTitle"), iw - 150), ix + 20, iy + 30);
    // close
    var cbx = ix + iw - 118, cby = iy + 11;
    buttons.push({ x: cbx, y: cby, w: 100, h: 26, act: function () { contrib = null; } });
    ctx.fillStyle = "#18202a"; ctx.fillRect(cbx, cby, 100, 26);
    ctx.strokeStyle = "#3a4658"; ctx.lineWidth = 1; ctx.strokeRect(cbx + 0.5, cby + 0.5, 99, 25);
    ctx.fillStyle = "#e8edf2"; ctx.font = "11px " + FONT; ctx.textAlign = "center"; ctx.fillText(t("contribClose"), cbx + 50, cby + 17); ctx.textAlign = "left";
    // project tabs
    data.contributions.forEach(function (g, gi) {
      var tx = ix + 20 + (gi % per) * (tw + 6), ty = iy + 48 + Math.floor(gi / per) * 32, on = gi === contrib.p;
      var color = rpg.boardColors[gi % rpg.boardColors.length];
      buttons.push({ x: tx, y: ty, w: tw, h: 26, act: function () { contrib.p = gi; } });
      ctx.fillStyle = on ? color : "#18202a"; ctx.fillRect(tx, ty, tw, 26);
      ctx.fillStyle = color; ctx.fillRect(tx, ty + 23, tw, 3);
      ctx.font = "bold 12px " + FONT; ctx.textAlign = "center";
      ctx.fillStyle = on ? "#10141a" : "#e8edf2"; ctx.fillText(clipText(g.project + " " + g.items.length, tw - 8), tx + tw / 2, ty + 17); ctx.textAlign = "left";
    });
    // pull requests of the project shown
    var group = data.contributions[contrib.p], y0 = iy + 48 + Math.ceil(G / per) * 32 + 8;
    var fit = Math.max(1, Math.floor((iy + ih - (compact ? 44 : 30) - y0) / rowH)), more = group.items.length - fit;
    var shown = more > 0 ? group.items.slice(0, fit - 1) : group.items;
    if (more > 0) {                                      // the rest of a long list is one row that opens GitHub
      var my = y0 + (fit - 1) * rowH, mw = iw - 40, repos = [];
      group.items.forEach(function (it) { if (repos.indexOf(it.repo) < 0) repos.push(it.repo); });
      buttons.push({ x: ix + 20, y: my, w: mw, h: rowH - 4, act: function () {
        openUrl("https://github.com/pulls?q=" + encodeURIComponent("is:pr is:merged author:" + data.player.github + " " + repos.map(function (r) { return "repo:" + r; }).join(" ")));
      } });
      ctx.fillStyle = "#18202a"; ctx.fillRect(ix + 20, my, mw, rowH - 4);
      ctx.fillStyle = "#f2c14e"; ctx.font = "bold 12px " + FONT; ctx.fillText(fill(t("moreOn"), { n: more + 1 }) + "  ↗", ix + 32, my + rowH / 2 + 2);
    }
    shown.forEach(function (it, n) {
      var ry = y0 + n * rowH, rw = iw - 40;
      buttons.push({ x: ix + 20, y: ry, w: rw, h: rowH - 4, act: function () { openUrl("https://github.com/" + it.repo + "/pull/" + it.n); } });
      ctx.fillStyle = "#18202a"; ctx.fillRect(ix + 20, ry, rw, rowH - 4);
      ctx.fillStyle = rpg.boardColors[contrib.p % rpg.boardColors.length]; ctx.fillRect(ix + 20, ry, 4, rowH - 4);
      ctx.fillStyle = "#e8edf2"; ctx.font = "bold 12px " + FONT; ctx.fillText(clipText("#" + it.n + "  " + it.title, rw - 50), ix + 32, ry + (compact ? 18 : 16));
      ctx.fillStyle = "#93a1b0"; ctx.font = "11px " + FONT; ctx.fillText(clipText(it.repo + " · " + t("merged") + " " + it.date, rw - 50), ix + 32, ry + (compact ? 34 : 30));
      ctx.fillStyle = "#f2c14e"; ctx.font = "bold 14px " + FONT; ctx.textAlign = "right"; ctx.fillText("↗", ix + 20 + rw - 10, ry + rowH / 2 + 3); ctx.textAlign = "left";
    });
    ctx.fillStyle = "#93a1b0"; ctx.font = "11px " + FONT;
    centered(t("contribHint"), VW / 2, iy + ih - (compact ? 28 : 14), iw - 40, 14);
  }

  function drawTile(x, y) {
    var zi = zoneOf[y][x], px = x * T, py = y * T, kind = solid[y][x], h = tileHash(x, y), n;
    if (zi < 0) { ctx.fillStyle = "#0b0f14"; ctx.fillRect(px, py, T, T); return; }
    var z = zones[zi];
    if (floor[y][x] === 1) {
      ctx.fillStyle = (x + y) % 2 ? "#d2b98a" : "#cbb283"; ctx.fillRect(px, py, T, T);
      ctx.fillStyle = "rgba(0,0,0,0.10)"; ctx.fillRect(px + h % 26, py + (h >> 5) % 26, 3, 2); ctx.fillRect(px + (h >> 9) % 26, py + (h >> 13) % 26, 2, 2);
    } else if (floor[y][x] === 2) {
      ctx.fillStyle = "#5c6470"; ctx.fillRect(px, py, T, T);
      if (y % RH === 4 && x % 2) { ctx.fillStyle = "#e6d36a"; ctx.fillRect(px + 4, py + 26, 24, 3); }
    } else {
      ctx.fillStyle = z.ground[(x + y) % 2]; ctx.fillRect(px, py, T, T);
      if (kind !== 1) {
        if (h % 3 === 0) { ctx.fillStyle = "rgba(0,0,0,0.13)"; ctx.fillRect(px + (h >> 3) % 26, py + (h >> 8) % 24, 2, 5); ctx.fillRect(px + (h >> 3) % 26 + 3, py + (h >> 8) % 24 + 2, 2, 3); }
        if (h % 4 === 1) { ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fillRect(px + (h >> 6) % 26, py + (h >> 11) % 24, 2, 4); }
        if (z.flowers && h % 19 === 0) {
          ctx.fillStyle = ["#f4e04d", "#f6f6f6", "#f08bb4"][(h >> 4) % 3];
          ctx.fillRect(px + (h >> 7) % 24 + 2, py + (h >> 12) % 24 + 2, 4, 4);
        }
      }
    }
    if (gate[y][x] >= 0) {
      var last = gate[y][x] === Z - 1;
      if (!zoneDone(gate[y][x])) {
        ctx.fillStyle = last ? "#b8902e" : "#7a5630"; ctx.fillRect(px, py, T, T);
        ctx.fillStyle = last ? "#8a6a1e" : "#5a3d1f"; for (n = 0; n < T; n += 8) ctx.fillRect(px + n, py, 2, T);
        ctx.fillStyle = "#3d2a15"; ctx.fillRect(px, py + 5, T, 4); ctx.fillRect(px, py + 23, T, 4);
        ctx.fillStyle = "#f2c14e"; ctx.fillRect(px + 13, py + 13, 6, 7);
      } else {                                           // open: the leaves rest against the wall on each side
        ctx.fillStyle = "#7a5630";
        if (solid[y - 1][x] === 1) ctx.fillRect(px, py, T, 6);
        if (solid[y + 1][x] === 1) ctx.fillRect(px, py + T - 6, T, 6);
        if (solid[y][x - 1] === 1) ctx.fillRect(px, py, 6, T);
        if (solid[y][x + 1] === 1) ctx.fillRect(px + T - 6, py, 6, T);
        if (last) {                                      // open final gate: pulsing golden light
          ctx.fillStyle = "rgba(255,216,102," + (0.45 + Math.sin(clock * 4) * 0.2) + ")"; ctx.fillRect(px, py, T, T);
          ctx.fillStyle = "#fff3c4"; ctx.fillRect(px + 12 + Math.sin(clock * 3 + y) * 6, py + 8 + (clock * 20 + y * 9) % 16, 3, 3);
        }
      }
    } else if (kind === 1) {
      ctx.fillStyle = "#6b7380"; ctx.fillRect(px, py, T, T);
      ctx.fillStyle = "#8f98a6"; ctx.fillRect(px, py, T, 10);
      ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(px, py + 10, T, 2); ctx.fillRect(px, py + 21, T, 2);
      ctx.fillRect(px + (y % 2 ? 8 : 20), py + 12, 2, 9); ctx.fillRect(px + (y % 2 ? 20 : 8), py + 23, 2, 9);
    }
  }

  // ---------- frame ----------
  function drawWorld() {
    var viewH = VH - HB;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, HB, VW, viewH); ctx.clip();
    ctx.translate(-Math.round(camX), HB - Math.round(camY));
    var x0 = Math.floor(camX / T), x1 = Math.min(COLS - 1, Math.ceil((camX + VW) / T));
    var y0 = Math.floor(camY / T), y1 = Math.min(ROWS - 1, Math.ceil((camY + viewH) / T));
    var x, y, n;
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) drawTile(x, y);

    // Everything standing on the ground is drawn back to front, so the player can walk behind things.
    var list = [];
    trees.forEach(function (tr2) {
      if (tr2.tx < x0 - 1 || tr2.tx > x1 + 1 || tr2.ty < y0 - 1 || tr2.ty > y1 + 1) return;
      list.push({ y: tr2.ty * T + T - 4, f: function () { drawTree(tr2.tx * T, tr2.ty * T); } });
    });
    buildings.forEach(function (bd) { list.push({ y: bd.base, f: function () { drawBuilding(bd); } }); });
    decor.forEach(function (dc) { list.push({ y: dc.base, f: function () { drawDecor(dc); } }); });
    things.forEach(function (th) {
      list.push({ y: th.y + 12, f: function () {
        if (th.type === "chest") { drawChest(th); return; }
        if (th.type === "panel") { drawPanel(th); return; }
        if (th.type === "robot") return;                 // drawn as scenery
        drawPerson(Math.round(th.x), Math.round(th.y), look(th.i).npc, look(th.i).hair, player.x >= th.x ? 1 : -1, 0);
        if (!done[th.i]) {
          var by = th.y - 44 + Math.sin(clock * 5) * 2;
          ctx.fillStyle = "#10141a"; ctx.fillRect(th.x - 8, by, 16, 16);
          ctx.fillStyle = "#f2c14e"; ctx.fillRect(th.x - 7, by + 1, 14, 14);
          ctx.fillStyle = "#10141a"; ctx.fillRect(th.x - 1, by + 3, 3, 6); ctx.fillRect(th.x - 1, by + 11, 3, 2);
        }
      } });
    });
    list.push({ y: player.y + 12, f: function () {
      var fit2 = outfit();
      drawPerson(Math.round(player.x), Math.round(player.y), fit2.shirt, "#3b2a20", player.dir, player.moving ? player.step : 0, fit2.gear);
    } });
    list.sort(function (p, q) { return p.y - q.y; });
    for (n = 0; n < list.length; n++) list[n].f();

    pill(t("exitLabel"), (EXIT_X + 0.5) * T + (EXIT_X === lastZone.ox ? 22 : -22), (lastZone.oy + 5) * T + 6, "bold 11px " + FONT, zoneDone(Z - 1) ? "#f2c14e" : "#93a1b0");
    if (near && !dlg) {
      var up = near.type === "npc" && !done[near.i] ? 66 : (near.type === "panel" ? 122 : near.type === "robot" ? 104 : 46);
      pill(t("prompt"), near.x, near.y - up, "12px " + FONT, "#f2c14e");
    }
    ctx.restore();
  }

  // HUD bar above the map: level, XP, counts, inventory button and mini map.
  function drawHud(st) {
    var ms = 2, mx = VW - COLS * ms - 12, my = (HB - ROWS * ms) / 2, leftW = mx - 24;
    ctx.fillStyle = "#10141a"; ctx.fillRect(0, 0, VW, HB);
    ctx.fillStyle = "#f2c14e"; ctx.fillRect(0, HB - 2, VW, 2);
    ctx.font = "bold 13px " + FONT; ctx.fillStyle = "#f2c14e";
    ctx.fillText(clipText(t("level") + " " + (1 + st.count) + " · " + tr(st.title), leftW - 44), 14, 22);
    var barW = Math.min(220, leftW - 150);
    ctx.fillStyle = "#263241"; ctx.fillRect(14, 31, barW, 10);
    ctx.fillStyle = "#f2c14e"; ctx.fillRect(14, 31, barW * st.xp / MAX_XP, 10);
    ctx.font = "11px " + FONT; ctx.fillStyle = "#e8edf2"; ctx.fillText(st.xp + " / " + MAX_XP + " XP", 14 + barW + 8, 40);
    ctx.fillStyle = "#93a1b0";
    ctx.fillText(t("hudExp") + " " + st.count + "/" + N + " · " + t("hudChests") + " " + opened.filter(Boolean).length + "/" + opened.length, 14, 60);
    // inventory button
    ctx.fillStyle = "#18202a"; ctx.fillRect(leftW - 22, 10, 30, 26);
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 1; ctx.strokeRect(leftW - 21.5, 10.5, 29, 25);
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold 14px " + FONT; ctx.textAlign = "center"; ctx.fillText("I", leftW - 7, 28); ctx.textAlign = "left";
    // mini map
    ctx.fillStyle = "#0b0f14"; ctx.fillRect(mx - 3, my - 3, COLS * ms + 6, ROWS * ms + 6);
    zones.forEach(function (z, zi) {
      ctx.globalAlpha = zi === 0 || zoneDone(zi - 1) ? 1 : 0.3;
      ctx.fillStyle = z.ground[0]; ctx.fillRect(mx + z.ox * ms + 1, my + z.oy * ms + 1, z.w * ms - 2, RH * ms - 2);
      z.stations.forEach(function (s) {
        ctx.fillStyle = done[s.n] ? "#f2c14e" : "#10141a"; ctx.fillRect(mx + (z.ox + s.npc) * ms - 1, my + (z.oy + 5) * ms - 1, 4, 4);
      });
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(mx + player.x / T * ms - 2, my + player.y / T * ms - 2, 4, 4);

    var here = zoneOf[Math.floor(player.y / T)][Math.floor(player.x / T)];
    if (here >= 0) {
      var tag = zoneLabel(here);
      ctx.font = "bold 12px " + FONT;
      ctx.fillStyle = "rgba(10,14,20,0.8)"; ctx.fillRect(10, HB + 8, ctx.measureText(tag).width + 16, 22);
      ctx.fillStyle = "#e8edf2"; ctx.fillText(tag, 18, HB + 23);
    }
    // Skills earned so far, newest first, along the bottom edge.
    if (!dlg && !inv && st.skills.length) {
      ctx.font = "11px " + FONT;
      var chips = st.skills.slice().reverse(), chipX = 10, shown = 0;
      while (shown < chips.length) {
        var chipW = ctx.measureText(chips[shown]).width + 12;
        if (chipX + chipW > VW - 50) break;
        ctx.fillStyle = "rgba(10,14,20,0.82)"; ctx.fillRect(chipX, VH - 28, chipW, 18);
        ctx.fillStyle = shown === 0 ? "#f2c14e" : "#e8edf2"; ctx.fillText(chips[shown], chipX + 6, VH - 15);
        chipX += chipW + 4; shown++;
      }
      if (shown < chips.length) { ctx.fillStyle = "#f2c14e"; ctx.fillText("+" + (chips.length - shown), chipX + 4, VH - 15); }
    }
    if (toast) {
      ctx.font = "bold 14px " + FONT;
      var tw = Math.min(VW - 24, ctx.measureText(toast.text).width + 24);
      ctx.fillStyle = "rgba(10,14,20,0.88)"; ctx.fillRect(VW / 2 - tw / 2, VH - 70, tw, 28);
      ctx.fillStyle = "#f2c14e"; ctx.textAlign = "center"; ctx.fillText(clipText(toast.text, tw - 16), VW / 2, VH - 51); ctx.textAlign = "left";
    }
  }

  function drawDialogue() {
    var bw = VW - 32, bxp = 16, text = dlg.pages[dlg.idx], n;
    ctx.font = "16px " + FONT;
    var lines = wrap(text, bw - 32), bh = Math.max(120, 60 + lines.length * 22 + 18), byp = VH - bh - 14;
    ctx.fillStyle = "rgba(10,14,20,0.96)"; ctx.fillRect(bxp, byp, bw, bh);
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2; ctx.strokeRect(bxp + 1, byp + 1, bw - 2, bh - 2);
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold 14px " + FONT; ctx.fillText(clipText(dlg.speaker, bw - 90), bxp + 16, byp + 26);
    ctx.fillStyle = "#93a1b0"; ctx.font = "12px " + FONT; ctx.textAlign = "right";
    ctx.fillText((dlg.idx + 1) + "/" + dlg.pages.length, bxp + bw - 16, byp + 26); ctx.textAlign = "left";
    ctx.fillStyle = "#e8edf2"; ctx.font = "16px " + FONT;
    var left = Math.floor(dlg.chars);
    for (n = 0; n < lines.length && left > 0; n++) {
      ctx.fillText(lines[n].slice(0, left), bxp + 16, byp + 54 + n * 22);
      left -= lines[n].length + 1;
    }
    if (dlg.chars >= text.length && Math.floor(clock * 2) % 2) { ctx.fillStyle = "#f2c14e"; ctx.fillText("▼", bxp + bw - 30, byp + bh - 12); }
  }

  // Full list of what was earned so far: experiences, milestones and skills.
  function drawInventory(st) {
    var ix = compact ? 10 : 40, iy = compact ? 10 : HB + 12, iw = VW - ix * 2, ih = VH - iy - (compact ? 10 : 24), row, cx, cy;
    ctx.fillStyle = "rgba(10,14,20,0.97)"; ctx.fillRect(ix, iy, iw, ih);
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2; ctx.strokeRect(ix + 1, iy + 1, iw - 2, ih - 2);
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold 15px " + FONT;
    ctx.fillText(clipText(t("invTitle") + " · " + t("level") + " " + (1 + st.count) + " · " + tr(st.title), iw - 40), ix + 20, iy + 30);
    ctx.fillStyle = "#93a1b0"; ctx.font = "11px " + FONT;
    ctx.textAlign = "right"; ctx.fillText(t("invClose"), ix + iw - 20, iy + ih - 14); ctx.textAlign = "left";
    var colW = compact ? iw - 40 : 470;
    ctx.fillText(t("hudExp").toUpperCase() + " " + st.count + "/" + N, ix + 20, iy + 58);
    ctx.font = "12px " + FONT;
    for (row = 0; row < N; row++) {
      var s = data.stations[row], ry = iy + 80 + row * 24;
      ctx.fillStyle = done[row] ? "#f2c14e" : "#3a4658"; ctx.fillRect(ix + 20, ry - 9, 9, 9);
      ctx.fillStyle = done[row] ? "#e8edf2" : "#5c6b7a";
      ctx.fillText(done[row] ? clipText(s.org + " · " + tr(s.role), colW - 20) : "???", ix + 38, ry);
    }
    cy = iy + 80 + N * 24 + 12;
    ctx.fillStyle = "#93a1b0"; ctx.font = "11px " + FONT;
    ctx.fillText(t("hudChests").toUpperCase() + " " + opened.filter(Boolean).length + "/" + opened.length, ix + 20, cy);
    ctx.font = "12px " + FONT;
    for (row = 0; row < opened.length; row++) {
      ctx.fillStyle = opened[row] ? "#f2c14e" : "#3a4658"; ctx.fillRect(ix + 20, cy + 11 + row * 21, 9, 9);
      ctx.fillStyle = opened[row] ? "#e8edf2" : "#5c6b7a";
      ctx.fillText(opened[row] ? tr(data.milestones[row].title) : "???", ix + 38, cy + 20 + row * 21);
    }
    var sx = compact ? ix + 20 : ix + 520, sy = compact ? cy + 20 + opened.length * 21 + 14 : iy + 58, sw = compact ? iw - 40 : iw - 540;
    ctx.fillStyle = "#93a1b0"; ctx.font = "11px " + FONT;
    ctx.fillText(t("skillsLabel").toUpperCase() + " " + st.skills.length, sx, sy);
    ctx.font = (compact ? "11px " : "12px ") + FONT; cx = sx; cy = sy + 10;
    st.skills.forEach(function (name) {
      var cw = ctx.measureText(name).width + 12;
      if (cx + cw > sx + sw) { cx = sx; cy += compact ? 22 : 26; }
      ctx.fillStyle = "#263241"; ctx.fillRect(cx, cy, cw, compact ? 18 : 20);
      ctx.fillStyle = "#e8edf2"; ctx.fillText(name, cx + 6, cy + (compact ? 13 : 14)); cx += cw + 5;
    });
  }

  // Title screen: who this is, how to play, start or skip to the text.
  function drawTitle() {
    var tt = title.t, cxm = VW / 2, n, y;
    ctx.fillStyle = "rgba(10,14,20,0.93)"; ctx.fillRect(0, 0, VW, VH);
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2; ctx.strokeRect(10, 10, VW - 20, VH - 20);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold " + (compact ? 36 : 42) + "px " + FONT; ctx.fillText(data.player.name, cxm, compact ? 62 : 76);
    ctx.fillStyle = "#e8edf2"; ctx.font = (compact ? 14 : 16) + "px " + FONT;
    y = centered(t("titleSub"), cxm, compact ? 88 : 106, VW - 60, 20);
    bigPlayer(cxm, y + (compact ? 62 : 72), compact ? 2.5 : 3, tt);
    y += compact ? 126 : 150;
    ctx.fillStyle = "#93a1b0"; ctx.font = "bold 12px " + FONT; ctx.textAlign = "center"; ctx.fillText(t("howTitle"), cxm, y); ctx.textAlign = "left";
    y += 14;
    var rows = [["← ↑ ↓ →  /  W A S D", t("howWalk")], ["E  /  Space  /  Enter", t("howTalk")], ["I", t("howInv")], [t("keyGoal"), t("howGoal")]];
    for (n = 0; n < rows.length; n++) {
      var kx = compact ? cxm - 115 : cxm - 350;
      ctx.fillStyle = "#18202a"; ctx.fillRect(kx, y, 230, 24);
      ctx.strokeStyle = "#3a4658"; ctx.lineWidth = 1; ctx.strokeRect(kx + 0.5, y + 0.5, 229, 23);
      ctx.textAlign = "center"; ctx.fillStyle = "#f2c14e"; ctx.font = "bold 13px " + FONT; ctx.fillText(rows[n][0], kx + 115, y + 17);
      ctx.textAlign = "left"; ctx.fillStyle = "#e8edf2";
      if (compact) { ctx.font = "12px " + FONT; y = centered(rows[n][1], cxm, y + 40, VW - 50, 16) - 4; }
      else { ctx.font = "13px " + FONT; ctx.fillText(rows[n][1], cxm - 104, y + 17); y += 32; }
    }
    var start = t(done.some(Boolean) ? "titleContinue" : "titleStart"), by = VH - (compact ? 126 : 96);
    if (compact) button(40, by + 22, VW - 80, 36, start, true, action);
    else button(cxm - 160, by, 320, 38, start, true, action);
    if (!embedded) {                                     // inside the site the language follows the site
      ctx.fillStyle = "#93a1b0"; ctx.font = "11px " + FONT;
      centered(t("titleLang"), cxm, VH - 24, VW - 40, 14);
    }
  }

  // End screen shown once, right after the last stop is finished.
  function drawEnding(st) {
    var tt = ending.t, n, cols = ["#f2c14e", "#4fa3d1", "#e0703a", "#5fc79a", "#b59be0", "#f08bb4"], cxm = VW / 2, y;
    ctx.fillStyle = "rgba(10,14,20," + Math.min(0.95, 0.82 + tt) + ")"; ctx.fillRect(0, 0, VW, VH);
    for (n = 0; n < 90; n++) {                            // confetti
      ctx.fillStyle = cols[n % cols.length];
      ctx.fillRect((n * 97 + Math.sin(tt * 2 + n) * 14) % VW, (n * 53 + tt * (70 + (n % 5) * 26)) % VH, 5, n % 2 ? 9 : 5);
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold " + (compact ? 36 : 44) + "px " + FONT;
    ctx.fillText(t("endTitle"), cxm, (compact ? 66 : 84) + Math.sin(tt * 3) * 4);
    ctx.fillStyle = "#e8edf2"; ctx.font = (compact ? 13 : 15) + "px " + FONT;
    y = centered(t("endSub"), cxm, compact ? 94 : 116, VW - 50, 19);
    bigPlayer(cxm, y + (compact ? 70 : 92), compact ? 3 : 4, tt);
    y += compact ? 148 : 196;
    ctx.fillStyle = "#f2c14e"; ctx.font = "bold " + (compact ? 17 : 20) + "px " + FONT;
    y = centered(t("level") + " " + (1 + st.count) + " · " + tr(st.title), cxm, y, VW - 40, 24) + 2;
    ctx.fillStyle = "#e8edf2"; ctx.font = (compact ? 12 : 14) + "px " + FONT;
    y = centered(st.xp + " / " + MAX_XP + " XP  ·  " + t("hudExp") + " " + st.count + "/" + N + "  ·  " + t("skillsLabel") + " " + st.skills.length, cxm, y, VW - 40, 18) + 6;
    var route = [];
    data.stations.forEach(function (s) { if (route.indexOf(s.org) < 0) route.push(s.org); });
    ctx.fillStyle = "#93a1b0"; ctx.font = (compact ? 12 : 13) + "px " + FONT;
    y = centered(route.join(" → "), cxm, y, VW - 50, 18) + 6;
    var closed = opened.filter(function (v) { return !v; }).length;
    ctx.fillStyle = closed ? "#e0703a" : "#5fc79a";
    centered(closed ? fill(t("endChests"), { n: closed }) : t("endAll"), cxm, y, VW - 40, 18);
    var defs = [
      [t("endLinkedin"), true, function () { openUrl(data.player.linkedin); }],
      [t("endGithub"), true, function () { openUrl("https://github.com/" + data.player.github); }],
      [t("endOss"), false, gotoOss],
      [t("endKeep"), false, function () { if (ending.t > 0.8) ending = null; }]
    ];
    var perRow = compact ? 2 : 4, bw = compact ? 208 : 214, gap = 10, rowsN = defs.length / perRow, x0 = cxm - (perRow * bw + (perRow - 1) * gap) / 2;
    for (n = 0; n < defs.length; n++) {
      button(x0 + (n % perRow) * (bw + gap), VH - 24 - (rowsN - Math.floor(n / perRow)) * 44, bw, 36, defs[n][0], defs[n][1], defs[n][2]);
    }
  }

  function draw() {
    buttons = [];
    ctx.fillStyle = "#0b0f14"; ctx.fillRect(0, 0, VW, VH);
    drawWorld();
    var st = stats();
    drawHud(st);
    if (dlg) drawDialogue();
    if (inv) drawInventory(st);
    if (contrib) drawContrib();
    if (ending) drawEnding(st);
    if (title) drawTitle();
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
    update(dt); draw(); requestAnimationFrame(frame);
  }

  // View of the world plus direct state changes, used by the headless test and screenshots.
  window.__rpg = {
    cols: COLS, rows: ROWS, start: START, isSolid: isSolid, stats: stats,
    zones: zones.map(function (z) { return z.stations.map(function (s) { return s.n; }); }),
    things: things.map(function (th) { return { type: th.type, i: th.i, z: th.z, tx: th.tx, ty: th.ty }; }),
    begin: function () { title = null; },
    teleport: function (tx, ty) { player.x = (tx + 0.5) * T; player.y = (ty + 0.5) * T; path = []; goThing = null; },
    setPrs: function (items) { return setPrs(items, "srcLive"); },
    exit: { tx: EXIT_X, ty: lastZone.oy + 6 },
    position: function () { return { tx: Math.floor(player.x / T), ty: Math.floor(player.y / T) }; },
    view: function () { return { w: VW, h: VH, hud: HB, camX: camX, camY: camY, tile: T }; },
    state: function () { return { title: !!title, ending: !!ending, inv: inv, dlg: dlg ? dlg.speaker : null, contrib: contrib ? contrib.p : -1 }; },
    buttons: function () { return buttons.map(function (bt) { return { x: bt.x, y: bt.y, w: bt.w, h: bt.h }; }); },
    talk: function (n) { completeStation(n); renderPanel(); },
    open: function (n) { completeChest(n); renderPanel(); }
  };

  applyLang();
  loadPrs();
  requestAnimationFrame(frame);
})();
