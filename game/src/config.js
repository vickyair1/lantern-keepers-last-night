// Shared layout and palette for The Lantern Keeper's Last Night.
// One logical stage, 1280 by 720: the painted scene fills the top 600 pixels,
// the inventory strip owns the bottom 120, and the dialogue box floats over
// the scene's lower edge so a still frame can show all three at once.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const SCENE_HEIGHT = 600;
export const STRIP_TOP = 600;

export const DIALOGUE_BOX = { x: 190, y: 462, width: 900, height: 124 };
export const INVENTORY_SLOT_SIZE = 88;
export const INVENTORY_SLOT_GAP = 12;
export const INVENTORY_SLOTS = 5;
export const INVENTORY_LEFT = 470;
export const INVENTORY_TOP = 616;

export const WALK_SPEED = 230;
export const RUN_SPEED = 430;
export const TYPEWRITER_CHARS_PER_SECOND = 46;
export const FIXED_STEP = 1 / 60;
export const MAX_FRAME = 0.25;

export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
export const FONT_BODY = 'Georgia, "Times New Roman", serif';

export const PALETTE = {
  ink: '#1c2438',
  paper: '#f4e8cf',
  paperDim: '#d9c9a3',
  gold: '#e8b34b',
  goldBright: '#ffd97a',
  teal: '#1f6f6b',
  tealDark: '#14494a',
  scarfRed: '#c0392b',
  duskSkyTop: '#232a4d',
  duskSkyMid: '#5b4a7a',
  duskSkyLow: '#d98a4b',
  seaDeep: '#1d3557',
  seaLight: '#457b9d',
  rockDark: '#2b2f3a',
  rockLight: '#4a5064',
  cottageWall: '#e8dcc0',
  cottageRoof: '#7a3b2e',
  lampGlass: '#ffe9a8',
  interiorWall: '#5a4232',
  interiorWood: '#3d2c20',
  fireGlow: '#ff9a3c',
  brass: '#b08d3e',
  brassDark: '#7d6224',
};

export const SCENE_EXTERIOR = 'exterior';
export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP_ROOM = 'lampRoom';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ENDING = 'ending';

export const ITEM_SPECTACLES = 'spectacles';
export const ITEM_DRIED_FISH = 'driedFish';
export const ITEM_BRASS_KEY = 'brassKey';
export const ITEM_OIL_CAN = 'oilCan';
export const ITEM_FLINT = 'flintStriker';

export const ITEM_NAMES = {
  [ITEM_SPECTACLES]: "Bram's spectacles",
  [ITEM_DRIED_FISH]: 'Dried fish',
  [ITEM_BRASS_KEY]: 'Brass key',
  [ITEM_OIL_CAN]: 'Oil can',
  [ITEM_FLINT]: 'Flint striker',
};

// Short slot labels: the full names ride in the cursor sentence, the
// inventory slots carry names that fit their boxes at a glance.
export const ITEM_SHORT_NAMES = {
  [ITEM_SPECTACLES]: 'Spectacles',
  [ITEM_DRIED_FISH]: 'Dried fish',
  [ITEM_BRASS_KEY]: 'Brass key',
  [ITEM_OIL_CAN]: 'Oil can',
  [ITEM_FLINT]: 'Flint striker',
};
