// Input: the mouse points, the keyboard keeps pace. Clicks land on
// hotspots, inventory slots, dialogue choices or open ground; keys walk
// Wren, cycle the hotspots, pick inventory and ask for hints. Everything
// is translated into engine calls here, so the engine stays testable.

import {
  DIALOGUE_BOX,
  INVENTORY_LEFT,
  INVENTORY_SLOT_GAP,
  INVENTORY_SLOT_SIZE,
  INVENTORY_SLOTS,
  INVENTORY_TOP,
  SCENE_HEIGHT,
  SCREEN_ENDING,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  STAGE_HEIGHT,
  STAGE_WIDTH,
} from './config.js';
import {
  advanceDialogue,
  chooseDialogue,
  clickGround,
  clickHotspot,
  cursorLabel,
  dialogueChoices,
  requestHint,
  selectItem,
  startGame,
  walkTo,
} from './engine.js';
import { SCENES } from './story.js';

export function createInput(canvas, game, hooks) {
  const view = {
    mouseX: 640,
    mouseY: 300,
    hoverHotspot: null,
    hoverSlot: -1,
    hoverChoice: -1,
    revealHotspots: false,
    shotMode: false,
    cursorText: 'Walk here',
  };
  const keys = new Set();
  let lastClickAt = 0;
  let hotspotCycle = -1;

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
    };
  }

  function hotspotAt(x, y) {
    if (y > SCENE_HEIGHT) return null;
    const scene = SCENES[game.scene];
    for (let i = scene.hotspots.length - 1; i >= 0; i -= 1) {
      const hotspot = scene.hotspots[i];
      if (x >= hotspot.rect.x && x <= hotspot.rect.x + hotspot.rect.width && y >= hotspot.rect.y && y <= hotspot.rect.y + hotspot.rect.height) {
        return hotspot.id;
      }
    }
    return null;
  }

  function slotAt(x, y) {
    for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
      const sx = INVENTORY_LEFT + i * (INVENTORY_SLOT_SIZE + INVENTORY_SLOT_GAP);
      if (x >= sx && x <= sx + INVENTORY_SLOT_SIZE && y >= INVENTORY_TOP && y <= INVENTORY_TOP + INVENTORY_SLOT_SIZE) return i;
    }
    return -1;
  }

  function choiceAt(x, y) {
    const choices = dialogueChoices(game);
    if (!choices) return -1;
    for (let i = 0; i < choices.length; i += 1) {
      const cx = DIALOGUE_BOX.x + 26 + i * 292;
      const cy = DIALOGUE_BOX.y + DIALOGUE_BOX.height - 38;
      if (x >= cx && x <= cx + 278 && y >= cy && y <= cy + 28) return i;
    }
    return -1;
  }

  function refreshHover() {
    view.hoverHotspot = hotspotAt(view.mouseX, view.mouseY);
    view.hoverSlot = slotAt(view.mouseX, view.mouseY);
    view.hoverChoice = choiceAt(view.mouseX, view.mouseY);
    if (game.screen !== SCREEN_PLAY && game.screen !== SCREEN_ENDING) {
      view.cursorText = game.screen === SCREEN_TITLE ? 'Begin the night' : 'Walk here';
      return;
    }
    if (game.dialogue) {
      view.cursorText = dialogueChoices(game) ? 'Choose what Wren says' : 'Continue the conversation';
      return;
    }
    if (view.hoverSlot >= 0 && game.inventory[view.hoverSlot]) {
      view.cursorText = game.selectedItem === game.inventory[view.hoverSlot] ? 'Put it away' : 'Take it in hand';
      return;
    }
    view.cursorText = view.hoverHotspot ? cursorLabel(game, view.hoverHotspot) : 'Walk here';
  }

  function onPointerMove(event) {
    const point = toStage(event);
    view.mouseX = point.x;
    view.mouseY = point.y;
    refreshHover();
  }

  function onPointerDown(event) {
    const point = toStage(event);
    view.mouseX = point.x;
    view.mouseY = point.y;
    const now = performance.now();
    const running = now - lastClickAt < 320;
    lastClickAt = now;
    hooks.onFirstGesture();
    if (game.screen === SCREEN_TITLE) {
      startGame(game);
      hooks.announce('The night begins. Talk to Old Bram in the cottage.');
      return;
    }
    if (game.screen === SCREEN_PAUSED) {
      game.screen = SCREEN_PLAY;
      return;
    }
    if (game.screen === SCREEN_ENDING && !game.dialogue) {
      hooks.restart();
      return;
    }
    const choice = choiceAt(point.x, point.y);
    if (choice >= 0) {
      chooseDialogue(game, choice);
      refreshHover();
      return;
    }
    const slot = slotAt(point.x, point.y);
    if (slot >= 0 && game.inventory[slot] && !game.dialogue) {
      selectItem(game, game.inventory[slot]);
      refreshHover();
      return;
    }
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot) clickHotspot(game, hotspot, running);
    else clickGround(game, point.x, Math.min(point.y, SCENE_HEIGHT - 6), running);
    refreshHover();
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    keys.add(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    hooks.onFirstGesture();
    if (game.screen === SCREEN_TITLE && (key === 'enter' || key === ' ')) {
      startGame(game);
      return;
    }
    if (key === 'escape') {
      if (game.screen === SCREEN_PLAY) game.screen = SCREEN_PAUSED;
      else if (game.screen === SCREEN_PAUSED) game.screen = SCREEN_PLAY;
      else if (game.selectedItem) game.selectedItem = null;
      return;
    }
    if (game.screen === SCREEN_PAUSED) {
      game.screen = SCREEN_PLAY;
      return;
    }
    if (game.screen === SCREEN_ENDING && !game.dialogue && key === 'enter') {
      hooks.restart();
      return;
    }
    if (key === ' ') view.revealHotspots = true;
    if (key === 'm') hooks.toggleSound();
    if (game.dialogue) {
      const choices = dialogueChoices(game);
      if (choices && ['1', '2', '3'].includes(key)) {
        chooseDialogue(game, Number(key) - 1);
        return;
      }
      if (key === 'enter' || key === ' ') advanceDialogue(game);
      return;
    }
    if (key === 'h') {
      requestHint(game);
      return;
    }
    if (key === 'tab') {
      event.preventDefault();
      const hotspots = SCENES[game.scene].hotspots;
      hotspotCycle = (hotspotCycle + 1) % hotspots.length;
      view.hoverHotspot = hotspots[hotspotCycle].id;
      view.cursorText = cursorLabel(game, view.hoverHotspot);
      return;
    }
    if (key === 'enter' && view.hoverHotspot) {
      clickHotspot(game, view.hoverHotspot, false);
      return;
    }
    if (['1', '2', '3', '4', '5'].includes(key)) {
      const item = game.inventory[Number(key) - 1];
      if (item) selectItem(game, item);
    }
  }

  function onKeyUp(event) {
    const key = event.key.toLowerCase();
    keys.delete(key);
    if (key === ' ') view.revealHotspots = false;
  }

  function applyKeyboardWalk() {
    if (game.screen !== SCREEN_PLAY || game.dialogue) return;
    let dx = 0;
    let dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
    if (keys.has('arrowright') || keys.has('d')) dx += 1;
    if (keys.has('arrowup') || keys.has('w')) dy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) dy += 1;
    if (dx === 0 && dy === 0) return;
    game.pendingHotspot = null;
    walkTo(game, game.hero.x + dx * 60, game.hero.y + dy * 34, keys.has('shift'));
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return { view, refreshHover, applyKeyboardWalk, hotspotAt };
}
