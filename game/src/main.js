// Boot and the one loop for The Lantern Keeper's Last Night: fixed-step
// engine updates, one painted frame per animation tick, engine events
// turned into sound and screen-reader announcements.
//
// ?shot=cover|cottage|lamproom|ending stages that moment of real play,
// paints it twice and sets window.__shotReady for a screenshot.

import { FIXED_STEP, MAX_FRAME, SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './config.js';
import { createGame, stepGame, takeEvents } from './engine.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { SHOT_TIME, stageShot } from './shots.js';
import { createSound } from './sound.js';
import { currentObjective } from './story.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const { game, view } = stageShot(name);
  let painted = 0;
  function paint() {
    renderer.draw(game, view, SHOT_TIME);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const game = createGame();
  const sound = createSound();
  let soundReady = false;
  const input = createInput(canvas, game, {
    onFirstGesture() {
      if (!soundReady) {
        soundReady = true;
        sound.ensureContext();
        sound.play('waves');
      }
    },
    toggleSound() {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    },
    announce,
    restart() {
      const fresh = createGame();
      Object.assign(game, fresh);
      game.screen = SCREEN_TITLE;
      announce('A new night on Gull Rock. Click to begin.');
    },
  });
  let accumulator = 0;
  let last = performance.now();
  let lastObjective = '';
  let lastScene = game.scene;

  function handleEvents() {
    for (const event of takeEvents(game)) {
      if (event.type === 'sound') sound.play(event.name);
      if (event.type === 'scene') {
        announce(game.scene === 'cottage' ? 'Inside the keeper\u2019s cottage.' : game.scene === 'lampRoom' ? 'The lamp room, high in the tower.' : 'Gull Rock at dusk.');
      }
    }
    const objective = currentObjective(game.flags).text;
    if ((game.screen === SCREEN_PLAY || game.screen === SCREEN_ENDING) && objective !== lastObjective) {
      lastObjective = objective;
      announce(`Objective: ${objective}`);
    }
    if (game.scene !== lastScene) lastScene = game.scene;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    input.applyKeyboardWalk();
    while (accumulator >= FIXED_STEP) {
      stepGame(game, FIXED_STEP);
      accumulator -= FIXED_STEP;
    }
    handleEvents();
    input.refreshHover();
    renderer.draw(game, input.view, now / 1000);
  }

  announce('The Lantern Keeper\u2019s Last Night. Click or press Enter to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
