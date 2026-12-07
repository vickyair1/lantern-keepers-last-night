// The engine: game state, walking, hotspot interaction, inventory and the
// dialogue runner. It knows nothing about canvases or pixels, so the whole
// puzzle chain can be played headlessly in a test, and the screenshot
// staging can drive the real rules instead of faking a frame.

import {
  ITEM_BRASS_KEY,
  ITEM_DRIED_FISH,
  ITEM_FLINT,
  ITEM_NAMES,
  ITEM_OIL_CAN,
  ITEM_SPECTACLES,
  RUN_SPEED,
  SCENE_COTTAGE,
  SCENE_EXTERIOR,
  SCENE_LAMP_ROOM,
  SCREEN_ENDING,
  SCREEN_PLAY,
  SCREEN_TITLE,
  TYPEWRITER_CHARS_PER_SECOND,
  WALK_SPEED,
} from './config.js';
import {
  ENDING_LINES,
  HEROINE_NAME,
  HINT_LINES,
  OPENING_LINES,
  SCENES,
  bramChoiceLines,
  bramGreeting,
  createFlags,
  currentObjective,
  misoLines,
  spectaclesGivenLines,
  wrongUseLine,
} from './story.js';

export function createGame() {
  const game = {
    screen: SCREEN_TITLE,
    scene: SCENE_EXTERIOR,
    flags: createFlags(),
    inventory: [],
    selectedItem: null,
    hero: { x: 560, y: 545, targetX: 560, targetY: 545, facing: 1, walking: false, running: false, walkPhase: 0 },
    pendingHotspot: null,
    dialogue: null,
    message: null,
    messageTimer: 0,
    hintsUsed: 0,
    startedAt: 0,
    elapsed: 0,
    endingTimer: 0,
    lampBeamAngle: 0,
    catScene: SCENE_COTTAGE,
    events: [],
  };
  return game;
}

function emit(game, type, data) {
  game.events.push({ type, ...data });
}

export function takeEvents(game) {
  const events = game.events;
  game.events = [];
  return events;
}

export function startGame(game) {
  game.screen = SCREEN_PLAY;
  game.elapsed = 0;
  game.hintsUsed = 0;
  beginDialogue(game, OPENING_LINES);
  emit(game, 'sound', { name: 'waves' });
}

export function beginDialogue(game, lines, onDone) {
  game.dialogue = { lines, index: 0, chars: 0, onDone: onDone ?? null, choicePending: false };
}

export function currentLine(game) {
  if (!game.dialogue) return null;
  return game.dialogue.lines[game.dialogue.index] ?? null;
}

export function visibleDialogueText(game) {
  const line = currentLine(game);
  if (!line) return '';
  return line.text.slice(0, Math.floor(game.dialogue.chars));
}

export function dialogueChoices(game) {
  const line = currentLine(game);
  if (!line || !line.choices) return null;
  if (game.dialogue.chars < line.text.length) return null;
  return line.choices;
}

export function advanceDialogue(game) {
  if (!game.dialogue) return;
  const line = currentLine(game);
  if (!line) return;
  if (game.dialogue.chars < line.text.length) {
    game.dialogue.chars = line.text.length;
    return;
  }
  if (line.choices) return;
  game.dialogue.index += 1;
  game.dialogue.chars = 0;
  if (game.dialogue.index >= game.dialogue.lines.length) {
    const done = game.dialogue.onDone;
    game.dialogue = null;
    if (done) done(game);
  }
}

export function chooseDialogue(game, choiceIndex) {
  const choices = dialogueChoices(game);
  if (!choices || !choices[choiceIndex]) return;
  const choice = choices[choiceIndex];
  game.flags.bramAskedSpectacles = true;
  emit(game, 'sound', { name: 'click' });
  beginDialogue(game, bramChoiceLines(choice.goto, game.flags));
}

export function say(game, who, text) {
  beginDialogue(game, [{ who, text }]);
}

export function showMessage(game, text) {
  game.message = text;
  game.messageTimer = 3.2;
}

export function addItem(game, itemId) {
  if (!game.inventory.includes(itemId)) game.inventory.push(itemId);
  emit(game, 'sound', { name: 'pickup' });
  showMessage(game, `Taken: ${ITEM_NAMES[itemId]}`);
}

export function removeItem(game, itemId) {
  game.inventory = game.inventory.filter((id) => id !== itemId);
  if (game.selectedItem === itemId) game.selectedItem = null;
}

export function selectItem(game, itemId) {
  game.selectedItem = game.selectedItem === itemId ? null : itemId;
  emit(game, 'sound', { name: 'click' });
}

export function walkTo(game, x, y, running) {
  const walk = SCENES[game.scene].walk;
  game.hero.targetX = Math.min(walk.maxX, Math.max(walk.minX, x));
  game.hero.targetY = Math.min(walk.maxY, Math.max(walk.minY, y));
  game.hero.running = Boolean(running);
}

export function clickGround(game, x, y, running) {
  if (game.dialogue) {
    advanceDialogue(game);
    return;
  }
  game.pendingHotspot = null;
  walkTo(game, x, y, running);
}

export function clickHotspot(game, hotspotId, running) {
  if (game.dialogue) {
    advanceDialogue(game);
    return;
  }
  const scene = SCENES[game.scene];
  const hotspot = scene.hotspots.find((h) => h.id === hotspotId);
  if (!hotspot) return;
  game.pendingHotspot = hotspotId;
  walkTo(game, hotspot.stand.x, hotspot.stand.y, running);
  emit(game, 'sound', { name: 'click' });
}

export function goToScene(game, sceneId, entry) {
  game.scene = sceneId;
  const spot = entry ?? SCENES[sceneId].entry;
  game.hero.x = spot.x;
  game.hero.y = spot.y;
  game.hero.targetX = spot.x;
  game.hero.targetY = spot.y;
  game.hero.walking = false;
  game.pendingHotspot = null;
  if (game.flags.catFollowed) game.catScene = sceneId;
  emit(game, 'scene', { scene: sceneId });
}

function interactExterior(game, hotspotId) {
  const flags = game.flags;
  if (hotspotId === 'cottageDoor') {
    emit(game, 'sound', { name: 'door' });
    goToScene(game, SCENE_COTTAGE);
    return;
  }
  if (hotspotId === 'lampDoor') {
    if (flags.doorUnlocked) {
      emit(game, 'sound', { name: 'door' });
      goToScene(game, SCENE_LAMP_ROOM);
      return;
    }
    if (game.selectedItem === ITEM_BRASS_KEY) {
      flags.doorUnlocked = true;
      game.selectedItem = null;
      emit(game, 'sound', { name: 'unlock' });
      say(game, HEROINE_NAME, 'The key turns like it remembers the way. Forty years of Bram\u2019s hand in this lock.');
      return;
    }
    if (flags.hasKey) {
      say(game, HEROINE_NAME, 'Locked. The brass key in my pocket fits this door \u2014 use it on the lock.');
      return;
    }
    say(game, HEROINE_NAME, 'Locked fast. The lamp room keeps its secrets until Bram\u2019s key says otherwise.');
    return;
  }
  if (hotspotId === 'rainBarrel') {
    if (flags.hasFlint) {
      say(game, HEROINE_NAME, 'Rainwater and one very relieved flint. Nothing else down there but Bram\u2019s dignity.');
      return;
    }
    if (flags.bramToldFlint) {
      flags.hasFlint = true;
      addItem(game, ITEM_FLINT);
      say(game, HEROINE_NAME, 'There \u2014 cold, wet, and exactly where a blind man\u2019s memory said it would be. Flint striker, found.');
      return;
    }
    flags.barrelSearchedEarly = true;
    say(game, HEROINE_NAME, 'Cold rainwater, a drowned leaf, and my own reflection looking unimpressed. Nothing worth soaking a sleeve for.');
    return;
  }
  if (hotspotId === 'garden') {
    say(game, HEROINE_NAME, 'Bram\u2019s cabbages. He talks to them more than to me, some days. They never talk back, which he calls loyalty.');
    return;
  }
  if (hotspotId === 'seaView') {
    if (flags.lampLit) {
      say(game, HEROINE_NAME, 'She\u2019s through. Nine o\u2019clock, and the channel is hers.');
      return;
    }
    say(game, HEROINE_NAME, 'Gull Rock channel. At nine the mail boat threads those teeth in the dark \u2014 unless my light shows her the way.');
  }
}

function interactCottage(game, hotspotId) {
  const flags = game.flags;
  if (hotspotId === 'exitDoor') {
    emit(game, 'sound', { name: 'door' });
    goToScene(game, SCENE_EXTERIOR, { x: 330, y: 525 });
    return;
  }
  if (hotspotId === 'bram') {
    if (game.selectedItem === ITEM_SPECTACLES && flags.hasSpectacles) {
      flags.hasSpectacles = false;
      flags.bramCanSee = true;
      flags.bramToldFlint = true;
      flags.hasKey = true;
      removeItem(game, ITEM_SPECTACLES);
      addItem(game, ITEM_BRASS_KEY);
      beginDialogue(game, spectaclesGivenLines());
      return;
    }
    if (game.selectedItem && game.selectedItem !== ITEM_SPECTACLES) {
      say(game, HEROINE_NAME, wrongUseLine(game.selectedItem, 'bram', flags));
      return;
    }
    const first = !flags.metBram;
    flags.metBram = true;
    beginDialogue(game, bramGreeting(flags));
    if (first) flags.bramAskedSpectacles = true;
    return;
  }
  if (hotspotId === 'mantel') {
    if (flags.bramCanSee) {
      say(game, HEROINE_NAME, 'The mantel clock ticks on. Behind it, the clean outline where the spectacles waited all day.');
      return;
    }
    if (flags.hasSpectacles) {
      say(game, HEROINE_NAME, 'Clock, candle stub, and the logbook\u2019s shadow. The spectacles are already in my hand.');
      return;
    }
    if (flags.metBram) {
      flags.hasSpectacles = true;
      addItem(game, ITEM_SPECTACLES);
      say(game, HEROINE_NAME, 'Behind the clock \u2014 Bram\u2019s spectacles, glinting like they knew. Miso, your crime is forgiven. Almost.');
      return;
    }
    say(game, HEROINE_NAME, 'A clock, a candle, and something small glinting behind them. Bram should tell me what he\u2019s lost before I go pocketing his mantel.');
    return;
  }
  if (hotspotId === 'oilShelf') {
    if (flags.hasOil) {
      say(game, HEROINE_NAME, 'The shelf holds twine, a spare wick, and Bram\u2019s emergency biscuits. The oil rides with me now.');
      return;
    }
    if (flags.bramCanSee) {
      flags.hasOil = true;
      addItem(game, ITEM_OIL_CAN);
      say(game, HEROINE_NAME, 'The oil can, heavy as a promise. Enough to fill her belly and then some.');
      return;
    }
    say(game, HEROINE_NAME, 'Lamp oil, wicks, twine. Bram\u2019s shelf, Bram\u2019s say-so. He\u2019ll want his eyes back before I go taking things.');
    return;
  }
  if (hotspotId === 'tableFish') {
    if (flags.hasFish || flags.catFed) {
      say(game, HEROINE_NAME, 'The table keeps its crumbs. The fish has gone to a worthier cause.');
      return;
    }
    flags.hasFish = true;
    addItem(game, ITEM_DRIED_FISH);
    say(game, HEROINE_NAME, 'One dried fish. On this rock, that\u2019s currency, and I know exactly who accepts it.');
    return;
  }
  if (hotspotId === 'miso') {
    if (game.selectedItem === ITEM_DRIED_FISH && flags.hasFish) {
      flags.hasFish = false;
      flags.catFed = true;
      flags.catFollowed = true;
      removeItem(game, ITEM_DRIED_FISH);
      emit(game, 'sound', { name: 'meow' });
      say(game, HEROINE_NAME, 'There. Payment rendered. \u2026You\u2019re coming with me, aren\u2019t you. Fine. Supervise away, Miso.');
      return;
    }
    emit(game, 'sound', { name: 'meow' });
    beginDialogue(game, misoLines(flags));
    return;
  }
  if (hotspotId === 'logbook') {
    flags.examinedLogbook = true;
    say(game, HEROINE_NAME, 'Forty years of Bram\u2019s hand: \u201cWind NE. Lamp lit 18:04. Boat through safe.\u201d Tonight\u2019s page is blank. It won\u2019t stay that way.');
  }
}

function interactLampRoom(game, hotspotId) {
  const flags = game.flags;
  if (hotspotId === 'stairsDown') {
    emit(game, 'sound', { name: 'door' });
    goToScene(game, SCENE_EXTERIOR, { x: 975, y: 535 });
    return;
  }
  if (hotspotId === 'reservoir') {
    if (game.selectedItem === ITEM_OIL_CAN && flags.hasOil && !flags.oilPoured) {
      flags.oilPoured = true;
      game.selectedItem = null;
      emit(game, 'sound', { name: 'pour' });
      say(game, HEROINE_NAME, 'Slow and steady, the way he taught me. Hear that? She\u2019s drinking. Full to the mark.');
      return;
    }
    if (flags.oilPoured) {
      say(game, HEROINE_NAME, 'Full and gleaming. All she wants now is a spark.');
      return;
    }
    say(game, HEROINE_NAME, 'Bone dry. A lamp without oil is just a glass monument. The can, Wren. Use the can.');
    return;
  }
  if (hotspotId === 'lamp') {
    if (game.selectedItem === ITEM_FLINT && flags.hasFlint) {
      if (!flags.oilPoured) {
        say(game, HEROINE_NAME, 'Sparks on a dry wick buy nothing but a smell. Oil first \u2014 then fire.');
        return;
      }
      flags.lampLit = true;
      flags.boatSafe = true;
      game.selectedItem = null;
      emit(game, 'sound', { name: 'strike' });
      emit(game, 'sound', { name: 'lampHum' });
      game.screen = SCREEN_ENDING;
      game.endingTimer = 0;
      beginDialogue(game, ENDING_LINES, (finished) => {
        goToScene(finished, SCENE_EXTERIOR, { x: 700, y: 545 });
      });
      return;
    }
    if (flags.lampLit) {
      say(game, HEROINE_NAME, 'She burns. Forty years of light, and tonight it answers to my hand.');
      return;
    }
    flags.examinedLens = true;
    say(game, HEROINE_NAME, 'The great lens. A thousand glass teeth waiting to bite one small flame into a road across the sea. It wants oil below and a spark at the plate.');
    return;
  }
  if (hotspotId === 'lensWindow') {
    if (flags.lampLit) {
      say(game, HEROINE_NAME, 'There she goes \u2014 hull, lights, and every letter aboard, sliding safe past the rock.');
      return;
    }
    say(game, HEROINE_NAME, 'Rain on the glass, and out there a boat feeling for a light that isn\u2019t lit. Not for long. Not tonight.');
    return;
  }
  if (hotspotId === 'portrait') {
    flags.examinedPortrait = true;
    say(game, HEROINE_NAME, 'Elias Gull, first keeper, 1889. He looks like the rock owes him money. Bram says he lit the lamp with a candle and spite.');
  }
}

export function interact(game, hotspotId) {
  if (game.selectedItem) {
    const useful =
      (game.selectedItem === ITEM_BRASS_KEY && hotspotId === 'lampDoor') ||
      (game.selectedItem === ITEM_SPECTACLES && hotspotId === 'bram') ||
      (game.selectedItem === ITEM_DRIED_FISH && hotspotId === 'miso') ||
      (game.selectedItem === ITEM_OIL_CAN && hotspotId === 'reservoir') ||
      (game.selectedItem === ITEM_FLINT && hotspotId === 'lamp');
    if (!useful) {
      say(game, HEROINE_NAME, wrongUseLine(game.selectedItem, hotspotId, game.flags));
      game.selectedItem = null;
      return;
    }
  }
  if (game.scene === SCENE_EXTERIOR) interactExterior(game, hotspotId);
  else if (game.scene === SCENE_COTTAGE) interactCottage(game, hotspotId);
  else if (game.scene === SCENE_LAMP_ROOM) interactLampRoom(game, hotspotId);
}

function objectNameForSentence(label) {
  if (label.startsWith('The ')) return `the ${label.slice(4)}`;
  if (label === 'Old Bram' || label === 'Miso the cat') return label;
  return label.charAt(0).toLowerCase() + label.slice(1);
}

export function cursorLabel(game, hotspotId) {
  const scene = SCENES[game.scene];
  const hotspot = scene.hotspots.find((h) => h.id === hotspotId);
  if (!hotspot) return 'Walk here';
  const name = objectNameForSentence(hotspot.label);
  if (game.selectedItem) {
    return `Use ${ITEM_NAMES[game.selectedItem]} on ${name}`;
  }
  return `${hotspot.verb} ${name}`;
}

export function requestHint(game) {
  const step = currentObjective(game.flags);
  game.hintsUsed += 1;
  say(game, HEROINE_NAME, HINT_LINES[step.id]);
}

export function stepGame(game, dt) {
  if (game.screen === SCREEN_PLAY || game.screen === SCREEN_ENDING) {
    game.elapsed += dt;
  }
  if (game.dialogue) {
    const line = currentLine(game);
    if (line && game.dialogue.chars < line.text.length) {
      game.dialogue.chars = Math.min(line.text.length, game.dialogue.chars + TYPEWRITER_CHARS_PER_SECOND * dt);
    }
  }
  if (game.messageTimer > 0) {
    game.messageTimer -= dt;
    if (game.messageTimer <= 0) game.message = null;
  }
  if (game.screen === SCREEN_ENDING) {
    game.endingTimer += dt;
    game.lampBeamAngle += dt * 0.5;
  }
  const hero = game.hero;
  const dx = hero.targetX - hero.x;
  const dy = hero.targetY - hero.y;
  const distance = Math.hypot(dx, dy);
  if (distance > 4 && !game.dialogue) {
    const speed = hero.running ? RUN_SPEED : WALK_SPEED;
    const move = Math.min(distance, speed * dt);
    hero.x += (dx / distance) * move;
    hero.y += (dy / distance) * move;
    hero.facing = dx < -2 ? -1 : dx > 2 ? 1 : hero.facing;
    hero.walking = true;
    hero.walkPhase += dt * (hero.running ? 13 : 9);
    if (Math.hypot(hero.targetX - hero.x, hero.targetY - hero.y) <= 4) {
      hero.x = hero.targetX;
      hero.y = hero.targetY;
      hero.walking = false;
      if (game.pendingHotspot) {
        const id = game.pendingHotspot;
        game.pendingHotspot = null;
        interact(game, id);
      }
    }
  } else {
    hero.walking = false;
    if (game.pendingHotspot && !game.dialogue && distance <= 4) {
      const id = game.pendingHotspot;
      game.pendingHotspot = null;
      interact(game, id);
    }
  }
}

export function heroScale(hero) {
  const t = (hero.y - 430) / (585 - 430);
  return 1.02 + Math.min(1, Math.max(0, t)) * 0.42;
}

export function formatElapsed(seconds) {
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

export function boatClockText(game) {
  if (game.flags.lampLit) return 'Boat safe \u00b7 21:00';
  const step = currentObjective(game.flags);
  const times = {
    meetBram: 'Boat at 21:00',
    spectacles: 'Boat at 21:00',
    oil: 'Boat at 21:00',
    flint: 'Storm rising \u00b7 boat 21:00',
    unlock: 'Storm rising \u00b7 boat 21:00',
    pour: 'Boat nearing \u00b7 21:00',
    light: 'Boat nearing \u00b7 21:00',
    done: 'Boat safe \u00b7 21:00',
  };
  return times[step.id] ?? 'Boat at 21:00';
}
