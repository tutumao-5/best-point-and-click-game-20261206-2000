// The Last Lighthouse — configuration: one place for every number the game
// tunes by (screen size, timer, walk speed, palette). Nothing here is read
// from the network; the game is plain files under game/.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// The ship reaches the rocks when this runs out: the game's fail clock.
export const STORM_SECONDS = 360;
export const WALK_SPEED = 300; // logical pixels per second
export const GROUND_Y = 596; // where Wren's feet walk in the cliff and hall scenes

export const HUD_H = 46;
export const INV_H = 86;
export const PLAY_TOP = HUD_H;
export const PLAY_BOTTOM = VIEW_H - INV_H;

// Palette: a cold storm night outside, warm lamplight inside.
export const PALETTE = {
  nightTop: '#0a1226',
  nightMid: '#16233f',
  nightLow: '#233250',
  seaDeep: '#0d1f33',
  seaLight: '#274b6b',
  moon: '#f4ead0',
  cliff: '#2b2f3a',
  cliffTop: '#3a4152',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  stone: '#565d6b',
  stoneDark: '#3c414d',
  plaster: '#8a7a5f',
  plasterDark: '#6b5d49',
  brass: '#d9a441',
  brassDark: '#9a6f22',
  parchment: '#efe3c2',
  ink: '#241d12',
  gold: '#e8b64c',
  red: '#c0392b',
  wrenCloak: '#2e4a7a',
  wrenHood: '#243a61',
  keeperCoat: '#5d3a24',
};

export const TITLE = 'The Last Lighthouse';
export const SUBTITLE = 'a point & click tale of one stormy night';
