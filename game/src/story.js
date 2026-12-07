// The story data for The Lightkeeper's Last Night: scenes, hotspots, items,
// dialogue and the puzzle chain. One job: WHAT the game contains.
// The engine in main.js decides HOW it plays; nothing here runs code.
//
// The chain (five tasks, each from the story, never combine-everything):
//   1. take the matches from the mantelpiece
//   2. light Bram's pipe with them -> Bram hands over the brass key
//   3. open the drawer -> take the flint striker
//   4. unlock the oil shed with the key -> take the oil can
//   5. pour oil into the great lamp, then strike the flint -> the light

export const ITEMS = {
  matches: {
    id: 'matches',
    name: 'Matches',
    blurb: 'A box of matches, still dry.',
  },
  key: {
    id: 'key',
    name: 'Brass key',
    blurb: 'A heavy brass key to the oil shed.',
  },
  flint: {
    id: 'flint',
    name: 'Flint striker',
    blurb: 'Steel and flint. One good spark.',
  },
  oil: {
    id: 'oil',
    name: 'Oil can',
    blurb: 'Half full of lamp oil.',
  },
};

// Dialogue lines. `who` is '' for Pip's own thoughts / narration.
export const LINES = {
  bramFirst: [
    { who: 'Bram', text: "So. The new apprentice. Three nights the lamp's been dark, and my knees won't climb those stairs no more." },
    { who: 'Pip', text: "Then I'll light it, Mr. Bram. Tell me what she needs." },
    { who: 'Bram', text: "Oil and a spark. Oil's in the shed — locked, and the key's in my pocket. Flint's in that drawer. But first — a man can't think on an empty pipe. Light it for me, lad, and we'll talk keys." },
  ],
  bramAfterPipe: [
    { who: 'Bram', text: "Ahh. That's the stuff. Here — the brass key. The shed's out on the cliff. Mind the gull, she's a thief." },
    { who: 'Pip', text: 'Thank you, Mr. Bram. The lamp will burn tonight.' },
  ],
  bramWaiting: [
    { who: 'Bram', text: "Oil's in the shed, flint's in the drawer. The lamp wants both before she'll catch." },
  ],
  bramPipeRefuse: [
    { who: 'Bram', text: 'Not yet, lad. A lit pipe first — then the drawer.' },
  ],
  takeMatches: [
    { who: '', text: 'A box of matches, still dry. I take them.' },
  ],
  takeFlint: [
    { who: '', text: 'The flint striker. One good spark, and the lamp will catch.' },
  ],
  shedUnlocked: [
    { who: '', text: 'The lock clicks open. The shed smells of oil and old rope.' },
  ],
  takeOil: [
    { who: '', text: 'The oil can — still half full. Enough for one long night.' },
  ],
  pourOil: [
    { who: '', text: 'I pour the oil in, slow and steady. The wick drinks it up.' },
  ],
  lampIgnites: [
    { who: '', text: 'The flint strikes — and the lamp catches! Gold floods the glass, and the beam swings out over the black sea.' },
    { who: 'Bram', text: 'There she burns! Gullstone Light, one last night!' },
    { who: 'Pip', text: 'We did it. The ships will find their way home.' },
  ],
  gullSquawk: [
    { who: '', text: 'A herring gull, eyeing my pockets. She squawks and hops away.' },
  ],
  gullAfterLight: [
    { who: '', text: 'The gull watches the lit lamp with one bright eye, and settles down to sleep.' },
  ],
};

// One-line examinations and use-failures, keyed by hotspot or by "item:hotspot".
export const LOOKS = {
  mantel: 'The mantelpiece. Bram’s pipe rests here when he’s not smoking it.',
  mantelTaken: 'The mantelpiece. An empty spot where the matches were.',
  drawer: 'The drawer. Bram keeps his flint striker in there.',
  drawerOpen: 'The drawer, open. The flint striker is gone now.',
  teapot: 'Bram’s tea. Strong enough to strip paint.',
  fireplace: 'The fire’s low. It’ll keep till morning.',
  windowCottage: 'The moon over the sea. The lamp should have been lit an hour ago.',
  doorCliff: 'Out to the cliff path. The wind is picking up.',
  shedLocked: 'Locked tight. The brass key should fit.',
  shedOpen: 'The shed, open. The oil can is inside.',
  gull: 'A herring gull on a post, watching everything with one eye.',
  lighthouseDoor: 'Up to the lamp room, ninety-nine steps.',
  sea: 'The sea mutters against the rocks. Somewhere out there, ships wait for the light.',
  sign: 'GULLSTONE LIGHT — EST. 1894. KEEPERS: BRAM & PIP.',
  lampDry: 'The great lamp. Cold, dark glass. She needs oil — and a spark.',
  lampOiled: 'Oil’s in. Now she wants a spark.',
  lampLit: 'The great lamp, burning gold. The beam turns slow over the sea.',
  gears: 'The turning gears. Bram oiled them himself, forty years ago.',
  windowLamp: 'Through the glass: black sea, and the running lights of ships waiting for our beam.',
  stairs: 'Down to the cliff path.',
  doorCottage: 'Back inside, where it’s warm.',
  bram: 'Old Bram, keeper of Gullstone Light for forty years. His pipe is unlit.',
  bramLit: 'Old Bram, keeper of Gullstone Light. His pipe smoke curls up, content.',
};

export const FAILS = {
  generic: 'That won’t work here.',
  'key:lamp': 'The lamp has no keyhole.',
  'matches:lamp': 'A match would just gutter out. She needs oil first.',
  'oil:bram': 'Bram: Oil? On me? Lad, I’m a keeper, not a lamp.',
  'flint:shed': 'The shed wants a key, not a spark.',
  'matches:shed': 'The shed won’t burn — and Bram would have my hide.',
  'key:drawer': 'The drawer isn’t locked. Bram just won’t let me open it yet.',
  'oil:drawer': 'Oil in the drawer? Bram would have my hide.',
  'matches:bram-lit': 'His pipe is already lit. He puffs, content.',
  'flint:bram': 'Bram: Put that away, lad. I’m not a lamp.',
  'oil:lamp-ready': 'The lamp already has her oil.',
  'flint:lamp-dry': 'She’s dry as a bone. Oil first, then the spark.',
  'matches:gull': 'The gull eyes the matches, unimpressed.',
  'oil:gull': 'The gull is not drinking lamp oil. Probably.',
};

// Hotspots. rect = [x, y, w, h]; walk = where Pip stands to use it.
// act names the engine action in main.js; use names the item it accepts.
export const SCENES = {
  cottage: {
    name: 'Keeper’s Cottage',
    floor: 'cottage',
    hotspots: [
      { id: 'bram', label: 'Old Bram', rect: [872, 372, 168, 268], walk: { x: 830, y: 668 }, act: 'talk-bram', use: 'matches', look: 'bram' },
      { id: 'mantel', label: 'Mantelpiece', rect: [118, 296, 220, 92], walk: { x: 228, y: 668 }, act: 'take-matches', look: 'mantel' },
      { id: 'drawer', label: 'Drawer', rect: [64, 470, 168, 150], walk: { x: 150, y: 668 }, act: 'drawer', look: 'drawer' },
      { id: 'teapot', label: 'Teapot', rect: [352, 496, 104, 84], walk: { x: 404, y: 668 }, act: 'examine', look: 'teapot' },
      { id: 'fireplace', label: 'Fireplace', rect: [486, 372, 210, 196], walk: { x: 590, y: 668 }, act: 'examine', look: 'fireplace' },
      { id: 'window', label: 'Window', rect: [712, 272, 140, 150], walk: { x: 780, y: 668 }, act: 'examine', look: 'windowCottage' },
      { id: 'door', label: 'Cliff path', rect: [1148, 372, 116, 296], walk: { x: 1140, y: 668 }, act: 'exit-cliff', look: 'doorCliff' },
    ],
  },
  cliff: {
    name: 'Cliff Path',
    floor: 'cliff',
    hotspots: [
      { id: 'shed', label: 'Oil shed', rect: [118, 428, 220, 224], walk: { x: 300, y: 700 }, act: 'shed', use: 'key', look: 'shedLocked' },
      { id: 'gull', label: 'Herring gull', rect: [528, 372, 96, 108], walk: { x: 576, y: 700 }, act: 'gull', use: 'matches', look: 'gull' },
      { id: 'sign', label: 'Signpost', rect: [648, 470, 84, 160], walk: { x: 690, y: 700 }, act: 'examine', look: 'sign' },
      { id: 'lighthouse', label: 'Lighthouse door', rect: [906, 296, 172, 404], walk: { x: 990, y: 700 }, act: 'enter-lamp', look: 'lighthouseDoor' },
      { id: 'sea', label: 'The sea', rect: [420, 610, 440, 50], walk: { x: 640, y: 700 }, act: 'examine', look: 'sea' },
      { id: 'cottage-door', label: 'Cottage door', rect: [36, 452, 92, 240], walk: { x: 130, y: 700 }, act: 'exit-cottage', look: 'doorCottage' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    floor: 'lamp',
    hotspots: [
      { id: 'lamp', label: 'The great lamp', rect: [492, 168, 296, 392], walk: { x: 640, y: 712 }, act: 'lamp', use: 'oil', look: 'lampDry' },
      { id: 'gears', label: 'Turning gears', rect: [912, 448, 196, 196], walk: { x: 1000, y: 712 }, act: 'examine', look: 'gears' },
      { id: 'window', label: 'Window', rect: [84, 216, 176, 200], walk: { x: 172, y: 712 }, act: 'examine', look: 'windowLamp' },
      { id: 'stairs', label: 'Stairs down', rect: [1120, 496, 140, 240], walk: { x: 1170, y: 712 }, act: 'exit-cliff', look: 'stairs' },
    ],
  },
};

// The five tasks the HUD counts, as flag names on the game state.
export const TASKS = ['pipeLit', 'keyGiven', 'flintTaken', 'oilTaken', 'lampLit'];

export const OBJECTIVE = 'Tonight: light the great lamp before dawn.';
export const OBJECTIVE_DONE = 'The light is lit!';

export const ENDING_TITLE = 'THE LIGHT IS LIT';
export const ENDING_LINES = [
  'The beam turns slow over the black sea,',
  'and the ships waiting out there turn for home.',
  'Pip kept the light — one last night.',
];
