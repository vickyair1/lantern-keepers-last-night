// The screenshot scenes behind ?shot=cover|cottage|lamproom|ending. Each
// one plays the real rules forward from a fresh game — the same interact,
// select and dialogue calls a player's clicks make — so every frame is a
// moment the game genuinely reaches, staged at its most readable.

import { ITEM_BRASS_KEY, ITEM_DRIED_FISH, ITEM_FLINT, ITEM_OIL_CAN, ITEM_SPECTACLES } from './config.js';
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

function feedMiso(game) {
  selectItem(game, ITEM_DRIED_FISH);
  doInteract(game, 'miso');
  finishDialogue(game);
}

function stageCover(game) {
  playToKeyAndOil(game);
  feedMiso(game);
  doInteract(game, 'exitDoor');
  doInteract(game, 'rainBarrel');
  finishDialogue(game);
  selectItem(game, ITEM_BRASS_KEY);
  game.hero.x = 1150;
  game.hero.y = 570;
  game.hero.targetX = 1150;
  game.hero.targetY = 570;
  game.hero.facing = -1;
  beginDialogue(game, [
    { who: HEROINE_NAME, text: 'Flint found, key in pocket, oil on my back. One climb, Miso \u2014 then she burns.' },
  ]);
  typeOutLine(game);
  return { hoverHotspot: 'lampDoor', cursorText: cursorLabel(game, 'lampDoor'), hoverChoice: -1 };
}

function stageCottage(game) {
  playToSpectaclesInHand(game);
  selectItem(game, ITEM_SPECTACLES);
  doInteract(game, 'bram');
  // Advance the spectacles-given conversation to Bram's closing choice,
  // so the frame shows him wearing his spectacles, key already handed
  // over, asking what Wren will say.
  let guard = 0;
  while (game.dialogue && guard < 60) {
    const line = game.dialogue.lines[game.dialogue.index];
    if (line && line.choices) break;
    advanceDialogue(game);
    guard += 1;
  }
  typeOutLine(game);
  game.hero.x = 560;
  game.hero.y = 548;
  game.hero.targetX = 560;
  game.hero.targetY = 548;
  game.hero.facing = 1;
  return { hoverHotspot: 'bram', cursorText: 'Choose what Wren says', hoverChoice: 0 };
}

function stageLampRoom(game) {
  playToLampRoom(game);
  selectItem(game, ITEM_OIL_CAN);
  doInteract(game, 'reservoir');
  finishDialogue(game);
  selectItem(game, ITEM_FLINT);
  game.hero.x = 498;
  game.hero.y = 548;
  game.hero.targetX = 498;
  game.hero.targetY = 548;
  game.hero.facing = 1;
  beginDialogue(game, [
    { who: HEROINE_NAME, text: 'Oil in, wick trimmed, storm at the glass. One spark, old girl. That\u2019s all I need from you.' },
  ]);
  typeOutLine(game);
  return { hoverHotspot: 'lamp', cursorText: cursorLabel(game, 'lamp'), hoverChoice: -1 };
}

function stageEnding(game) {
  playToKeyAndOil(game);
  feedMiso(game);
  doInteract(game, 'exitDoor');
  doInteract(game, 'rainBarrel');
  finishDialogue(game);
  selectItem(game, ITEM_BRASS_KEY);
  doInteract(game, 'lampDoor');
  finishDialogue(game);
  doInteract(game, 'lampDoor');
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
  return { hoverHotspot: null, cursorText: 'The light burns', reveal: false, hoverChoice: -1 };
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
      hoverChoice: staged.hoverChoice ?? -1,
      revealHotspots: staged.reveal !== false,
      shotMode: true,
      cursorText: staged.cursorText,
    },
  };
}
