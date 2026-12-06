// The screenshot scenes behind ?shot=cover|cottage|lamproom|ending. Each
// one plays the real rules forward from a fresh game — the same interact,
// select and dialogue calls a player's clicks make — so every frame is a
// moment the game genuinely reaches, staged at its most readable.

import { ITEM_BRASS_KEY, ITEM_FLINT, ITEM_OIL_CAN, ITEM_SPECTACLES } from './config.js';
import {
  advanceDialogue,
  beginDialogue,
  chooseDialogue,
  createGame,
  cursorLabel,
  interact,
  selectItem,
  startGame,
  stepGame,
} from './engine.js';
import { HEROINE_NAME, SCENES, bramGreeting } from './story.js';

export const SHOT_TIME = 12.5;

function finishDialogue(game) {
  let guard = 0;
  while (game.dialogue && guard < 60) {
    const line = game.dialogue.lines[game.dialogue.index];
    if (line && line.choices && game.dialogue.chars >= line.text.length) break;
    advanceDialogue(game);
    guard += 1;
  }
}

function typeOutLine(game) {
  if (!game.dialogue) return;
  const line = game.dialogue.lines[game.dialogue.index];
  if (line) game.dialogue.chars = line.text.length;
}

function standAt(game, hotspotId) {
  const hotspot = SCENES[game.scene].hotspots.find((h) => h.id === hotspotId);
  if (!hotspot) return;
  game.hero.x = hotspot.stand.x;
  game.hero.y = hotspot.stand.y;
  game.hero.targetX = hotspot.stand.x;
  game.hero.targetY = hotspot.stand.y;
  game.hero.facing = hotspot.rect.x + hotspot.rect.width / 2 >= hotspot.stand.x ? 1 : -1;
}

function doInteract(game, hotspotId) {
  standAt(game, hotspotId);
  interact(game, hotspotId);
}

function playOpening(game) {
  startGame(game);
  finishDialogue(game);
}

function playToSpectaclesInHand(game) {
  playOpening(game);
  doInteract(game, 'cottageDoor');
  doInteract(game, 'bram');
  finishDialogue(game);
  chooseDialogue(game, 0);
  finishDialogue(game);
  doInteract(game, 'mantel');
  finishDialogue(game);
  doInteract(game, 'tableFish');
  finishDialogue(game);
}

function playToKeyAndOil(game) {
  playToSpectaclesInHand(game);
  selectItem(game, ITEM_SPECTACLES);
  doInteract(game, 'bram');
  finishDialogue(game);
  doInteract(game, 'oilShelf');
  finishDialogue(game);
}

function playToLampRoom(game) {
  playToKeyAndOil(game);
  doInteract(game, 'exitDoor');
  doInteract(game, 'rainBarrel');
  finishDialogue(game);
  selectItem(game, ITEM_BRASS_KEY);
  doInteract(game, 'lampDoor');
  finishDialogue(game);
  doInteract(game, 'lampDoor');
}

function stageCover(game) {
  playToKeyAndOil(game);
  doInteract(game, 'exitDoor');
  game.hero.x = 500;
  game.hero.y = 470;
  game.hero.targetX = 500;
  game.hero.targetY = 470;
  game.hero.facing = 1;
  beginDialogue(game, [
    { who: HEROINE_NAME, text: 'Oil in hand, Bram\u2019s key in my pocket, and his flint waiting in the rain barrel. One climb, and she burns.' },
  ]);
  typeOutLine(game);
  return { hoverHotspot: 'rainBarrel', cursorText: cursorLabel(game, 'rainBarrel') };
}

function stageCottage(game) {
  playToSpectaclesInHand(game);
  selectItem(game, ITEM_SPECTACLES);
  standAt(game, 'bram');
  beginDialogue(game, bramGreeting(game.flags));
  typeOutLine(game);
  return { hoverHotspot: 'bram', cursorText: 'Use Bram\u2019s spectacles on old bram' };
}

function stageLampRoom(game) {
  playToLampRoom(game);
  selectItem(game, ITEM_OIL_CAN);
  doInteract(game, 'reservoir');
  finishDialogue(game);
  selectItem(game, ITEM_FLINT);
  standAt(game, 'lamp');
  beginDialogue(game, [
    { who: HEROINE_NAME, text: 'Oil in, wick trimmed, storm at the glass. One spark, old girl. That\u2019s all I need from you.' },
  ]);
  typeOutLine(game);
  return { hoverHotspot: 'lamp', cursorText: cursorLabel(game, 'lamp') };
}

function stageEnding(game) {
  playToLampRoom(game);
  selectItem(game, ITEM_OIL_CAN);
  doInteract(game, 'reservoir');
  finishDialogue(game);
  selectItem(game, ITEM_FLINT);
  doInteract(game, 'lamp');
  finishDialogue(game);
  game.elapsed = 754;
  game.hintsUsed = 1;
  game.endingTimer = 6;
  game.lampBeamAngle = 0.7;
  for (let i = 0; i < 30; i += 1) stepGame(game, 1 / 60);
  return { hoverHotspot: null, cursorText: 'The light burns', reveal: false };
}

export function stageShot(name) {
  const game = createGame();
  game.message = null;
  let staged;
  if (name === 'cottage') staged = stageCottage(game);
  else if (name === 'lamproom') staged = stageLampRoom(game);
  else if (name === 'ending') staged = stageEnding(game);
  else staged = stageCover(game);
  game.message = null;
  game.messageTimer = 0;
  return {
    game,
    view: {
      mouseX: 640,
      mouseY: 300,
      hoverHotspot: staged.hoverHotspot,
      hoverSlot: -1,
      hoverChoice: -1,
      revealHotspots: staged.reveal !== false,
      shotMode: true,
      cursorText: staged.cursorText,
    },
  };
}
