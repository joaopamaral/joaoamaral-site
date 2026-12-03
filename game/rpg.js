// RPG layer on top of data.js: the map layout, what each stop looks like and what it rewards.
// Station ids match data.js; milestone entries match PORTFOLIO.milestones by position. Wording is in texts.js.
window.RPG = {
  // What the player wears before the first stop. Each station's `outfit` replaces it once that stop is done.
  startOutfit: { shirt: "#b8c0c8", gear: [] },

  // Areas of the map, in the order they unlock. Coordinates are in tiles.
  // ox/row place the area on the map; w is its width (every area is 13 tiles tall).
  // Each station has an NPC at column `npc`; `b` is the left column of its 6-tile building
  // (omitted when the station shares the building of another one in the same area).
  // `decor` items are scenery `w` tiles wide starting at column `x`; `apron` puts tarmac under them.
  // `down` is the column of the gate to the area below, when the next area is on the next row.
  zones: [
    // UFMG sits between two Belo Horizonte landmarks.
    { ox: 0, row: 0, w: 26, ground: ["#4a8a55", "#458350"], flowers: true,
      stations: [{ id: "ufmg", b: 8, npc: 11 }],
      decor: [{ type: "serra", x: 1, w: 6 }, { type: "church", x: 16, w: 5 }] },
    { ox: 26, row: 0, w: 20, ground: ["#727c88", "#6c7682"], flowers: false,
      stations: [{ id: "chemtech", b: 7, npc: 10 }],
      decor: [{ type: "plant", x: 14, w: 5 }] },
    // Embraer and PUC Minas share one area: the specialization happened while working there.
    { ox: 46, row: 0, w: 32, ground: ["#52905c", "#4d8957"], flowers: true, down: 28,
      stations: [{ id: "embraer-eng", b: 4, npc: 5 }, { id: "puc", b: 20, npc: 23 }, { id: "embraer-ds", npc: 8 }],
      decor: [{ type: "plane", x: 11, w: 6, apron: true }] },
    { ox: 46, row: 1, w: 32, ground: ["#a08c5c", "#998556"], flowers: false,
      stations: [{ id: "nextroll", b: 13, npc: 16 }],
      decor: [{ type: "pool", x: 20, w: 6 }] },
    // Open source work happens alongside the Automattic job, so they share an area too.
    { ox: 0, row: 1, w: 46, ground: ["#3f8c6e", "#3a8567"], flowers: true,
      stations: [{ id: "automattic", b: 16, npc: 19 }, { id: "oss", b: 23, npc: 26 }],
      // Product names only, in each product's colour: no logos.
      decor: [{ type: "ai", x: 5, w: 3 }, { type: "brands", x: 10, w: 4 }],
      // One panel next to the Open Source house; it opens the contributions screen.
      panel: { x: 31, y: 4 },
      // The robot in the "ai" scenery can be talked to; this is the tile it stands on.
      robot: { x: 6, y: 4 } }
  ],

  stations: {
    "ufmg": {
      outfit: { shirt: "#1b1f2a", gear: ["gown", "gradcap"] },
      npc: "#c9553f", hair: "#5a3a22"
    },
    "chemtech": {
      outfit: { shirt: "#e08a2a", gear: ["helmet"] },
      npc: "#3f7fc9", hair: "#2a2a2a"
    },
    "embraer-eng": {
      outfit: { shirt: "#2b5fa8", gear: ["badge"] },
      npc: "#2b5fa8", hair: "#3b2a20"
    },
    "puc": {
      outfit: { shirt: "#2b5fa8", gear: ["badge", "gradcap"] },
      npc: "#d9a441", hair: "#6b4a2a"
    },
    "embraer-ds": {
      outfit: { shirt: "#3fa8a0", gear: ["badge", "glasses"] },
      npc: "#3fa8a0", hair: "#1f1f1f"
    },
    "nextroll": {
      outfit: { shirt: "#e0703a", gear: ["glasses"] },
      npc: "#e0703a", hair: "#4a3020"
    },
    "automattic": {
      outfit: { shirt: "#2f9f77", gear: ["glasses", "headphones"] },
      npc: "#2f9f77", hair: "#2a2a2a"
    },
    "oss": {
      outfit: { shirt: "#2f9f77", gear: ["cape", "glasses", "headphones"] },
      npc: "#8a63c9", hair: "#5a3a22"
    }
  },

  // One colour per project in PORTFOLIO.contributions (same order).
  boardColors: ["#3fa8d8", "#8a63c9", "#3fc9b8", "#5a6fe0", "#e0a03a", "#d86a5a"],

  // Same order as PORTFOLIO.milestones: tile positions inside the area of the station they follow.
  milestoneSpots: [{ x: 16, y: 9 }, { x: 3, y: 9 }, { x: 24, y: 9 }, { x: 14, y: 9 }]
};
