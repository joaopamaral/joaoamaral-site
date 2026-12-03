// Site behaviour. The pages work without it: this adds the game window, the scroll reveal and the live
// refresh of the pull request list.
(function () {
  "use strict";

  // ---------- game window ----------
  // "Play" links point at the game page, so they still work without scripts. With scripts they open the game
  // in a window over the page; the game itself only loads the first time it is opened.
  var dialog = document.querySelector("[data-game]"), frame = dialog && dialog.querySelector("iframe");
  if (dialog && typeof dialog.showModal === "function") {
    document.querySelectorAll("[data-play]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        if (!frame.getAttribute("src")) frame.setAttribute("src", frame.getAttribute("data-src"));
        dialog.showModal();
        frame.focus();
      });
    });
    dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  }

  // ---------- scroll reveal ----------
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("in"); seen.unobserve(it.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".tile, .project, .post").forEach(function (el) {
      // Only what starts below the fold fades in; what is already on screen is never hidden.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("reveal"); seen.observe(el);
    });
  }

  // ---------- live pull requests ----------
  // Same search and grouping as the game (game/game.js). The list already in the page stays when GitHub
  // cannot be reached or the hourly anonymous limit is hit.
  var cfgEl = document.getElementById("oss-live"), list = document.querySelector("[data-oss-list]");
  var latest = document.querySelector("[data-oss-latest]"), chips = document.querySelector("[data-oss-chips]");
  if (!cfgEl || !(list || latest) || typeof fetch !== "function") return;
  var cfg = JSON.parse(cfgEl.textContent), KEY = "career-rpg-prs", TTL = 6 * 3600 * 1000;
  var rules = cfg.projects.map(function (p) { return { name: p.name, repo: new RegExp(p.repo, "i") }; });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clean(s) {
    s = String(s).replace(/^fixes\s+#\d+:\s*/i, "").replace(/^(fix|feat|feature|chore|docs|refactor)(\([^)]*\))?:\s*/i, "").replace(/`/g, "");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // "Latest projects": by the newest pull request in each project, merged or opened and still open.
  var mergedLast = null, openRepos = cfg.openRepos || [];
  function projectOf(repo) {
    var name = repo;
    rules.some(function (r) { if (r.repo.test(repo)) { name = r.name; return true; } return false; });
    return name;
  }
  function renderChips() {
    if (!chips || !mergedLast) return;
    var last = {}, name;
    for (name in mergedLast) last[name] = mergedLast[name];
    openRepos.forEach(function (o) { var n = projectOf(o.repo); if (!last[n] || o.date > last[n]) last[n] = o.date; });
    chips.innerHTML = Object.keys(last).sort(function (a, b) { return last[a] < last[b] ? 1 : -1; }).slice(0, cfg.latestProjects || 6)
      .map(function (n) { return "<span>" + esc(n) + "</span>"; }).join("");
  }
  function search(query, key, apply) {
    try {
      var saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved && Date.now() - saved.t < TTL && apply(saved.items)) return;
    } catch (err) { /* unreadable cache: fetch again */ }
    fetch("https://api.github.com/search/issues?per_page=100&sort=created&order=desc&q=" + encodeURIComponent(query))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (body) {
        if (!body || !body.items || !apply(body.items)) return;
        var slim = body.items.map(function (it) { return { repository_url: it.repository_url, number: it.number, title: it.title, created_at: it.created_at, closed_at: it.closed_at, pull_request: { merged_at: (it.pull_request || {}).merged_at } }; });
        try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), items: slim })); } catch (err) { /* storage blocked: fetch next time */ }
      })
      .catch(function () { /* offline or rate limited: the built-in list stays */ });
  }
  function render(items) {
    var groups = rules.map(function (r) { return { project: r.name, items: [] }; });
    items.forEach(function (it) {
      var repo = String(it.repository_url || "").replace(/^.*\/repos\//, ""), gi = -1;
      if (!repo || !it.number) return;
      rules.some(function (r, n) { if (r.repo.test(repo)) { gi = n; return true; } return false; });
      if (gi < 0) {
        groups.some(function (g, n) { if (g.project === repo) { gi = n; return true; } return false; });
        if (gi < 0) gi = groups.push({ project: repo, items: [] }) - 1;
      }
      groups[gi].items.push({ repo: repo, n: it.number, date: String((it.pull_request || {}).merged_at || it.closed_at || "").slice(0, 10), title: cfg.curated[repo + "#" + it.number] || clean(it.title) });
    });
    groups = groups.filter(function (g) { return g.items.length; });
    if (!groups.length) return false;
    var all = [];
    var newest = function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.n - a.n; };
    var row = function (it) {
      return '<li><a href="https://github.com/' + esc(it.repo) + "/pull/" + it.n + '" rel="noopener">' + esc(it.title) + "</a><small>" + esc(it.repo) + " #" + it.n + " · " + esc(cfg.merged) + " " + esc(it.date) + "</small></li>";
    };
    groups.forEach(function (g) { g.items.sort(newest); all = all.concat(g.items); });
    if (list) list.innerHTML = groups.map(function (g) {
      return '<article class="project"><h3>' + esc(g.project) + '</h3><ul class="prs">' + g.items.map(row).join("") + "</ul></article>";
    }).join("");
    if (latest) latest.innerHTML = all.sort(newest).slice(0, 4).map(row).join("");
    mergedLast = {};
    groups.forEach(function (g) { mergedLast[g.project] = g.items[0].date; });
    renderChips();
    return true;
  }

  search(cfg.query, KEY, render);
  if (chips && cfg.openQuery) search(cfg.openQuery, KEY + "-open2", function (items) {
    openRepos = items.map(function (it) { return { repo: String(it.repository_url || "").replace(/^.*\/repos\//, ""), date: String(it.created_at || "").slice(0, 10) }; });
    renderChips();
    return true;
  });
})();
