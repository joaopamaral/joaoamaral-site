# joaoamaral-site

My personal site, and the career RPG that comes with it.

- `game/` is the game: a top-down map of my career, from university to today. Plain JavaScript on a canvas, no dependencies and no build step. Open `game/index.html` to play.
- `index.html`, `about/`, `open-source/` and `pt/` are the site pages. They are generated; do not edit them by hand.
- `assets/` holds the site's stylesheet and script.
- `tools/build.js` writes the site pages. `tools/game-test.js` tests the game without a browser.

## Editing

All wording, in English and Portuguese, lives in `game/texts.js`. Facts (dates, colours, the fallback pull request list) are in `game/data.js`, and the map layout is in `game/rpg.js`.

After changing any of them:

```sh
node tools/build.js              # rebuild the site pages
node tools/game-test.js game     # test the game (desktop layout)
node tools/game-test.js game 380 # test the game (phone layout)
```

## Running locally

The site links to `game/` as a folder, so it needs a web server:

```sh
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/.

## Open source list

The game and the site read my merged pull requests from the public GitHub search API on each visit and cache them in the browser for six hours. When GitHub cannot be reached they show the list saved in `game/data.js`.
