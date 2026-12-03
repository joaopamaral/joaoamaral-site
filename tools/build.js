// Builds the site pages from the same content the game uses.
//   node tools/build.js
// Reads game/data.js (facts) and game/texts.js (wording) and writes, in English and under pt/ in Portuguese:
//   index.html              home: short intro, the game, writing, open source summary
//   about/index.html        a short bio and the AI work (the career itself is the game, and LinkedIn)
//   open-source/index.html  every merged pull request, by project
// The pages are complete HTML: scripts only add the live GitHub refresh and the game window.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
// Optional: GAME_URL builds pages that load the game from another address (the hosted copy) instead of game/,
// and OUT writes them, with assets/, to another folder. Used for the copy of the site that lives on WordPress.
const GAME_URL = process.env.GAME_URL || "", OUT = process.env.OUT ? path.resolve(process.env.OUT) : root;
const window = {};
eval(fs.readFileSync(path.join(root, "game/data.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "game/texts.js"), "utf8"));
const D = window.PORTFOLIO, T = window.TEXTS;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const allPrs = () => D.contributions.reduce((list, g) => list.concat(g.items), []).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.n - a.n));

// The projects worked on most recently, by the newest pull request in each (merged, or opened and still open).
function projectNames() {
  const rules = D.contributionSource.projects, last = {};
  const seen = (name, date) => { if (!last[name] || date > last[name]) last[name] = date; };
  D.contributions.forEach(g => g.items.forEach(it => seen(g.project, it.date)));
  D.contributionSource.openRepos.forEach(o => { const rule = rules.find(r => r.repo.test(o.repo)); seen(rule ? rule.name : o.repo, o.date); });
  return Object.keys(last).sort((a, b) => (last[a] < last[b] ? 1 : -1)).slice(0, D.contributionSource.latestProjects);
}

// slug: "" for the home page, otherwise the folder name of the page.
function page(lang, slug) {
  const tr = v => (typeof v === "string" ? v : v[lang]);
  const s = k => esc(tr(T.site[k])), ui = k => esc(tr(T.ui[k]));
  const top = (lang === "pt" ? "../" : "") + (slug ? "../" : "");       // back to the folder that holds assets/ and game/
  const home = top + (lang === "pt" ? "pt/" : ""), other = top + (lang === "en" ? "pt/" : "") + (slug ? slug + "/" : "");
  const otherCode = lang === "en" ? "pt-BR" : "en";
  const gameBase = GAME_URL || `${top}game/`, game = `${gameBase}?lang=${lang}`;
  const pr = it => `<li><a href="https://github.com/${esc(it.repo)}/pull/${it.n}" rel="noopener">${esc(it.title)}</a><small>${esc(it.repo)} #${it.n} · ${ui("merged")} ${esc(it.date)}</small></li>`;
  const date = iso => new Date(iso + "T12:00:00Z").toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  let title = `${D.player.name} · ${tr(T.site.kicker)}`, body = "";

  if (slug === "") {
    body = `
  <section class="hero">
    <div class="hero-text">
      <p class="kicker">${s("kicker")}</p>
      <h1>${s("hello")}</h1>
      <p class="lead">${s("about")}</p>
      <p class="actions">
        <a class="btn primary" href="${game}" data-play>${s("play")} <span aria-hidden="true">▶</span></a>
        <a class="btn ghost" href="${home}about/">${s("read")}</a>
      </p>
    </div>
    <a class="cartridge" href="${game}" data-play aria-label="${s("play")}">
      <img src="${top}assets/game-preview.png" width="950" height="566" alt="${ui("canvas")}">
      <span class="cartridge-bar"><b>${s("gameTitle")}</b><i>${s("playSub")}</i></span>
    </a>
  </section>

  <section id="writing" class="block">
    <h2>${s("writingTitle")}</h2>
    <div class="posts">${T.site.posts.map(p => `
      <a class="post" href="${esc(p.url)}" rel="noopener">
        <p class="tag">${esc(p.where)} · ${esc(date(p.date))}</p>
        <h3>${esc(tr(p.title))}</h3>
        <p>${esc(tr(p.summary))}</p>
        <span class="more">${s("readPost")} →</span>
      </a>`).join("")}
    </div>
    <p class="sub">${s("writingSoon")}</p>
  </section>

  <section id="oss" class="block">
    <h2>${ui("ossTitle")}</h2>
    <p class="sub">${s("ossLead")}</p>
    <div class="oss-summary">
      <article class="tile">
        <p class="tag">${s("ossProjects")}</p>
        <p class="chips big-chips" data-oss-chips>${projectNames().map(n => `<span>${esc(n)}</span>`).join("")}</p>
      </article>
      <article class="tile latest">
        <p class="tag">${s("ossLatest")}</p>
        <ul class="prs" data-oss-latest>
          ${allPrs().slice(0, 4).map(pr).join("\n          ")}
        </ul>
        <a class="more" href="${home}open-source/">${s("ossAll")} →</a>
      </article>
    </div>
  </section>

  <section id="contact" class="block contact">
    <h2>${s("contactTitle")}</h2>
    <p class="actions">
      <a class="btn ghost" href="https://github.com/${esc(D.player.github)}" rel="me noopener">GitHub</a>
      <a class="btn ghost" href="${esc(D.player.linkedin)}" rel="me noopener">LinkedIn</a>
    </p>
  </section>`;
  }

  if (slug === "about") {
    title = `${tr(T.site.aboutTitle)} · ${D.player.name}`;
    body = `
  <section class="block first about">
    <div class="bio">
      <p class="kicker">${s("kicker")}</p>
      <h1 class="small">${s("aboutTitle")}</h1>
      ${T.site.bio.map(p => `<p>${esc(tr(p))}</p>`).join("\n      ")}
      <p class="actions">
        <a class="btn primary" href="${game}" data-play>${s("play")} <span aria-hidden="true">▶</span></a>
        <a class="btn ghost" href="${esc(D.player.linkedin)}" rel="me noopener">${s("linkedinFull")} ↗</a>
      </p>
    </div>
    <article class="tile accent">
      <p class="tag">${s("aiTitle")}</p>
      <ul>
        ${T.ai.items.map(it => `<li>${esc(tr(it))}</li>`).join("\n        ")}
      </ul>
    </article>
  </section>`;
  }

  if (slug === "open-source") {
    title = `${tr(T.ui.ossTitle)} · ${D.player.name}`;
    body = `
  <section class="block first">
    <p class="kicker">${s("ossCount")}</p>
    <h1 class="small">${ui("ossTitle")}</h1>
    <p class="sub">${s("ossLead")}</p>
    <div class="projects" data-oss-list>${D.contributions.map(g => `
      <article class="project">
        <h3>${esc(g.project)}</h3>
        <ul class="prs">
          ${g.items.map(pr).join("\n          ")}
        </ul>
      </article>`).join("")}
    </div>
  </section>`;
  }

  // What the live refresh in assets/site.js needs: the search, the grouping rules and the reviewed titles.
  const curated = {};
  D.contributions.forEach(g => g.items.forEach(it => { curated[it.repo + "#" + it.n] = it.title; }));
  const live = JSON.stringify({
    query: D.contributionSource.query, openQuery: D.contributionSource.openQuery, openRepos: D.contributionSource.openRepos, latestProjects: D.contributionSource.latestProjects,
    projects: D.contributionSource.projects.map(p => ({ name: p.name, repo: p.repo.source })),
    curated, merged: tr(T.ui.merged)
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="${lang === "pt" ? "pt-BR" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(tr(T.site.about))}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(tr(T.site.about))}">
<meta property="og:image" content="${top}assets/game-preview.png">
<link rel="alternate" hreflang="${otherCode}" href="${other}">
<link rel="icon" type="image/svg+xml" href="${top}assets/icon.svg">
<link rel="apple-touch-icon" href="${top}assets/icon-512.png">
<link rel="stylesheet" href="${top}assets/site.css">
</head>
<body>
<div class="aurora" aria-hidden="true"></div>
<header class="nav">
  <a class="brand" href="${home}">${esc(D.player.name)}</a>
  <nav>
    <a href="${home}#writing">${s("navWriting")}</a>
    <a href="${home}open-source/">${s("navOss")}</a>
    <a href="${home}about/">${s("navAbout")}</a>
  </nav>
  <a class="play" href="${game}" data-play>${s("gameTitle")} ▶</a>
  <a class="lang" href="${other}" hreflang="${otherCode}">${s("otherLang")}</a>
</header>

<main id="top">${body}
</main>

<footer>
  <p>© ${new Date().getFullYear()} ${esc(D.player.name)} · <a href="https://wordpress.com/" rel="noopener">${s("powered")}</a></p>
</footer>

<dialog class="game" data-game aria-label="${s("gameTitle")}">
  <div class="game-bar">
    <b>${s("gameTitle")}</b>
    <span class="dim">${s("gameHint")}</span>
    <a href="${game}" target="_blank" rel="noopener">${s("gameNewTab")} ↗</a>
    <button type="button" data-close>${s("gameClose")} ✕</button>
  </div>
  <iframe title="${s("gameTitle")}" data-src="${gameBase}?embed=1&amp;lang=${lang}" allow="fullscreen"></iframe>
</dialog>

<script type="application/json" id="oss-live">${live}</script>
<script src="${top}assets/site.js"></script>
</body>
</html>
`;
}

["en", "pt"].forEach(lang => ["", "about", "open-source"].forEach(slug => {
  const dir = path.join(OUT, lang === "pt" ? "pt" : "", slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(lang, slug));
}));
if (OUT !== root) fs.cpSync(path.join(root, "assets"), path.join(OUT, "assets"), { recursive: true });
console.log("built 6 pages");
