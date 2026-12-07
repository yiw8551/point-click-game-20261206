// Shared constants for The Lightkeeper's Last Night.
// One job: the numbers every other module agrees on.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The floor line each scene's character walks on, and the walkable x-range.
export const FLOORS = {
  cottage: { y: 668, minX: 70, maxX: 1210 },
  cliff: { y: 700, minX: 60, maxX: 1220 },
  lamp: { y: 712, minX: 90, maxX: 1190 },
};

export const WALK_SPEED = 230; // pixels per second

// The night palette: cold blues outside, warm amber inside.
export const PAL = {
  nightSkyTop: '#0a1226',
  nightSkyBottom: '#1d3357',
  seaDeep: '#0c2237',
  seaLight: '#2b5a7d',
  moon: '#f4ead0',
  star: '#dfe9ff',
  rock: '#3a4152',
  rockDark: '#2b303e',
  grass: '#274435',
  path: '#6b5a44',
  cottageWall: '#7a5c40',
  cottageWallDark: '#5d4630',
  floorWood: '#6e4f30',
  floorWoodDark: '#54391f',
  fireOrange: '#ff9a3c',
  fireYellow: '#ffd27a',
  lampGold: '#ffcf5e',
  lampGlow: 'rgba(255, 207, 94, 0.55)',
  hudBar: 'rgba(8, 14, 28, 0.82)',
  hudLine: '#8fa8c8',
  textMain: '#f2ead8',
  textDim: '#b9c4d6',
  accent: '#ffcf5e',
  pipCoat: '#2c3e5e',
  pipScarf: '#c0392b',
  bramCoat: '#33506e',
  dialogueBg: 'rgba(10, 16, 32, 0.92)',
  dialogueLine: '#d8b96a',
};

// Dialogue typewriter speed (characters per second).
export const TYPE_SPEED = 34;

// How long a one-line narration stays on screen (ms) when there is no
// dialogue box open.
export const NARRATION_MS = 3400;
