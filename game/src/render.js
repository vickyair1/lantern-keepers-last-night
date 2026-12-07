// The renderer: paints the current room, its people, the dialogue box and
// the inventory strip. Backgrounds are pre-painted once per story state;
// the living details (sea light, chimney smoke, storm rain, the sweeping
// beam) are drawn fresh each frame over them.

import {
  DIALOGUE_BOX,
  FONT_BODY,
  FONT_DISPLAY,
  INVENTORY_LEFT,
  INVENTORY_SLOT_GAP,
  INVENTORY_SLOT_SIZE,
  INVENTORY_SLOTS,
  INVENTORY_TOP,
  ITEM_BRASS_KEY,
  ITEM_DRIED_FISH,
  ITEM_FLINT,
  ITEM_NAMES,
  ITEM_OIL_CAN,
  ITEM_SHORT_NAMES,
  ITEM_SPECTACLES,
  PALETTE,
  SCENE_COTTAGE,
  SCENE_EXTERIOR,
  SCENE_HEIGHT,
  SCENE_LAMP_ROOM,
  SCREEN_ENDING,
  SCREEN_PAUSED,
  SCREEN_TITLE,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  STRIP_TOP,
} from './config.js';
import { paintCottageScene, paintExteriorScene, paintLampRoomScene } from './art.js';
import { drawBram, drawBramAtDoor, drawMailBoat, drawMiso, drawWren } from './characters.js';
import { boatClockText, currentLine, dialogueChoices, formatElapsed, heroScale, visibleDialogueText } from './engine.js';
import { SCENES, bramRemembersDeeds, currentObjective } from './story.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const backgrounds = new Map();

  function backgroundFor(game) {
    const flags = game.flags;
    const key = [
      game.scene,
      flags.lampLit ? 'lit' : 'dark',
      flags.oilPoured ? 'oil' : 'dry',
      flags.hasSpectacles || flags.bramCanSee ? 'nospecs' : 'specs',
      flags.hasOil ? 'nooil' : 'oilcan',
      flags.hasFish || flags.catFed ? 'nofish' : 'fish',
      game.screen === SCREEN_ENDING ? 'dawn' : 'dusk',
    ].join(':');
    if (backgrounds.has(key)) return backgrounds.get(key);
    const off = document.createElement('canvas');
    off.width = STAGE_WIDTH;
    off.height = SCENE_HEIGHT;
    const offCtx = off.getContext('2d');
    if (game.scene === SCENE_EXTERIOR) {
      paintExteriorScene(offCtx, { lampLit: flags.lampLit, dawn: game.screen === SCREEN_ENDING });
    } else if (game.scene === SCENE_COTTAGE) {
      paintCottageScene(offCtx, flags);
    } else {
      paintLampRoomScene(offCtx, flags);
    }
    backgrounds.set(key, off);
    return off;
  }

  function drawSeaShimmer(time) {
    ctx.strokeStyle = 'rgba(255,220,160,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i += 1) {
      const y = 348 + i * 16;
      const x = 560 + ((i * 67 + Math.floor(time * 22)) % 180);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 26 + (i % 3) * 8, y);
      ctx.stroke();
    }
  }

  function drawChimneySmoke(time) {
    for (let i = 0; i < 6; i += 1) {
      const t = (time * 0.24 + i / 6) % 1;
      const x = 409 + t * 46 + Math.sin(time + i) * 4;
      const y = 236 - t * 86;
      ctx.fillStyle = `rgba(220,220,235,${0.32 * (1 - t)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 9 + t * 20, 6 + t * 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLampBeam(game, time) {
    if (!game.flags.lampLit) return;
    const angle = game.screen === SCREEN_ENDING ? game.lampBeamAngle : time * 0.35;
    ctx.save();
    ctx.translate(1050, 174);
    for (const offset of [0, Math.PI]) {
      ctx.save();
      ctx.rotate(angle + offset);
      const beam = ctx.createLinearGradient(0, 0, 620, 0);
      beam.addColorStop(0, 'rgba(255,236,170,0.5)');
      beam.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(620, -52);
      ctx.lineTo(620, 52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBoat(game, time) {
    if (game.scene !== SCENE_EXTERIOR) return;
    const progress = game.flags.lampLit ? 0.72 : 0.46 + Math.min(0.14, game.elapsed / 1200);
    const x = 240 + progress * 620;
    const y = 404 + Math.sin(time * 1.3) * 3;
    drawMailBoat(ctx, x, y, 1.35, game.flags.lampLit);
  }

  function drawStormRain(time) {
    ctx.strokeStyle = 'rgba(190,215,255,0.4)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 60; i += 1) {
      const x = ((i * 137 + Math.floor(time * 340)) % 1280);
      const y = ((i * 89 + Math.floor(time * 520)) % 600);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 16);
      ctx.stroke();
    }
  }

  // Hotspot markers that sit ON the usable thing: a soft lantern-glow pool
  // over the object and a verb chip ("Search · Rain barrel"), so what
  // answers a click reads as an object, never as an empty outline. The
  // hovered hotspot also gets its full outline.
  function drawHotspotMarkers(game, view, time) {
    const scene = SCENES[game.scene];
    const placedChips = game.dialogue
      ? [{ x: DIALOGUE_BOX.x, y: DIALOGUE_BOX.y, width: DIALOGUE_BOX.width, height: DIALOGUE_BOX.height }]
      : [];
    for (const hotspot of scene.hotspots) {
      const hovered = view.hoverHotspot === hotspot.id;
      const revealed = view.revealHotspots;
      if (!hovered && !revealed) continue;
      const rect = hotspot.rect;
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      const pulse = 0.5 + Math.sin(time * 3.2 + cx * 0.01) * 0.16;
      ctx.save();
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rect.width, rect.height) * 0.62);
      glow.addColorStop(0, hovered ? 'rgba(255,217,122,0.34)' : `rgba(255,217,122,${0.2 + pulse * 0.12})`);
      glow.addColorStop(1, 'rgba(255,217,122,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rect.width * 0.62, rect.height * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hovered ? PALETTE.goldBright : `rgba(255,217,122,${0.55 + pulse * 0.3})`;
      ctx.lineWidth = hovered ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 7 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();
      if (hovered) {
        ctx.strokeStyle = PALETTE.goldBright;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(rect.x, rect.y, rect.width, rect.height, 12);
        ctx.stroke();
      }
      ctx.font = `600 16.5px ${FONT_BODY}`;
      const chipText = `${hotspot.verb} \u00b7 ${hotspot.label}`;
      const width = ctx.measureText(chipText).width + 22;
      const chipX = Math.min(1280 - width - 8, Math.max(8, cx - width / 2));
      let chipY = Math.max(8, rect.y - 36);
      for (const placed of placedChips) {
        const placedHeight = placed.height ?? 30;
        if (chipX < placed.x + placed.width && chipX + width > placed.x && chipY < placed.y + placedHeight && chipY + 30 > placed.y) {
          chipY = Math.max(8, placed.y - 33);
        }
      }
      placedChips.push({ x: chipX, y: chipY, width, height: 30 });
      ctx.fillStyle = 'rgba(20,16,10,0.86)';
      ctx.beginPath();
      ctx.roundRect(chipX, chipY, width, 28, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232,179,75,0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = PALETTE.paper;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(chipText, chipX + width / 2, chipY + 15);
      ctx.restore();
    }
  }

  function drawScene(game, view, time) {
    ctx.drawImage(backgroundFor(game), 0, 0);
    if (game.scene === SCENE_EXTERIOR) {
      drawSeaShimmer(time);
      drawBoat(game, time);
      drawLampBeam(game, time);
      drawChimneySmoke(time);
      if (game.screen === SCREEN_ENDING) drawStormRain(time * 0.4);
    }
    if (game.scene === SCENE_LAMP_ROOM && !game.flags.lampLit) drawStormRain(time * 0.5);
    drawHotspotMarkers(game, view, time);
    if (game.scene === SCENE_EXTERIOR && game.screen === SCREEN_ENDING) drawBramAtDoor(ctx, time);
    if (game.scene === SCENE_COTTAGE) {
      drawBram(ctx, game.flags, time);
      if (game.catScene === SCENE_COTTAGE) drawMiso(ctx, 122, 548, 1, time, game.flags.catFollowed);
    }
    if (game.catScene === game.scene && game.scene !== SCENE_COTTAGE) {
      drawMiso(ctx, game.hero.x - 58 * game.hero.facing, game.hero.y + 2, heroScale(game.hero) * 0.9, time, true);
    }
    drawWren(ctx, game.hero, heroScale(game.hero), time);
  }

  function wrapText(text, maxWidth, font) {
    ctx.font = font;
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(trial).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = trial;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function drawDialogue(game, view) {
    const line = currentLine(game);
    if (!line) return;
    const box = DIALOGUE_BOX;
    ctx.fillStyle = 'rgba(18,14,24,0.88)';
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.width, box.height, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 21px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(line.who, box.x + 26, box.y + 34);
    const choices = dialogueChoices(game);
    const textLines = wrapText(visibleDialogueText(game), box.width - 52, `22px ${FONT_BODY}`);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `22px ${FONT_BODY}`;
    textLines.slice(0, choices ? 2 : 3).forEach((textLine, i) => {
      ctx.fillText(textLine, box.x + 26, box.y + 66 + i * 27);
    });
    if (choices) {
      choices.forEach((choice, i) => {
        const chipX = box.x + 26 + i * 292;
        const chipY = box.y + box.height - 42;
        const hovered = view.hoverChoice === i;
        ctx.fillStyle = hovered ? 'rgba(232,179,75,0.95)' : 'rgba(244,232,207,0.16)';
        ctx.beginPath();
        ctx.roundRect(chipX, chipY, 278, 32, 8);
        ctx.fill();
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = hovered ? '#241708' : PALETTE.paper;
        ctx.font = `600 16px ${FONT_BODY}`;
        ctx.textAlign = 'center';
        ctx.fillText(`${i + 1}. ${choice.label}`, chipX + 139, chipY + 21);
        ctx.textAlign = 'left';
      });
    } else {
      const done = game.dialogue.chars >= line.text.length;
      ctx.fillStyle = done ? PALETTE.goldBright : 'rgba(244,232,207,0.5)';
      ctx.font = `16px ${FONT_BODY}`;
      ctx.textAlign = 'right';
      ctx.fillText(done ? 'Click to continue \u25b8' : '\u2026', box.x + box.width - 22, box.y + box.height - 16);
      ctx.textAlign = 'left';
    }
  }

  function drawItemIcon(itemId, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    if (itemId === ITEM_SPECTACLES) {
      ctx.strokeStyle = '#d9c9a3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-14, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, -2);
      ctx.lineTo(3, -2);
      ctx.stroke();
    } else if (itemId === ITEM_DRIED_FISH) {
      ctx.fillStyle = '#b8c4cc';
      ctx.beginPath();
      ctx.ellipse(-4, 0, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(30, -10);
      ctx.lineTo(30, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#31456b';
      ctx.beginPath();
      ctx.arc(-16, -2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === ITEM_BRASS_KEY) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-14, -8, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(20, 20);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(12, 12);
      ctx.lineTo(22, 6);
      ctx.moveTo(18, 18);
      ctx.lineTo(28, 12);
      ctx.stroke();
    } else if (itemId === ITEM_OIL_CAN) {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.roundRect(-16, -8, 32, 30, 5);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(-5, -18, 10, 10);
      ctx.strokeStyle = '#5d4a1a';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(0, 4, 13, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(0, 10, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === ITEM_FLINT) {
      ctx.fillStyle = '#8d99b0';
      ctx.beginPath();
      ctx.moveTo(-16, 14);
      ctx.lineTo(-6, -14);
      ctx.lineTo(10, -16);
      ctx.lineTo(18, 8);
      ctx.lineTo(4, 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffd97a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(14, -12);
      ctx.lineTo(24, -22);
      ctx.moveTo(18, -6);
      ctx.lineTo(30, -10);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInventoryStrip(game, view) {
    const strip = ctx.createLinearGradient(0, STRIP_TOP, 0, STAGE_HEIGHT);
    strip.addColorStop(0, '#2a2118');
    strip.addColorStop(1, '#171208');
    ctx.fillStyle = strip;
    ctx.fillRect(0, STRIP_TOP, STAGE_WIDTH, STAGE_HEIGHT - STRIP_TOP);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, STRIP_TOP + 1);
    ctx.lineTo(STAGE_WIDTH, STRIP_TOP + 1);
    ctx.stroke();
    // Left: the cursor's sentence and the current objective.
    ctx.fillStyle = PALETTE.paperDim;
    ctx.font = `600 14px ${FONT_BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText('WHAT WREN WILL DO', 24, STRIP_TOP + 26);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `700 21px ${FONT_DISPLAY}`;
    const labelLines = wrapText(view.cursorText, 420, `700 21px ${FONT_DISPLAY}`);
    labelLines.slice(0, 2).forEach((textLine, i) => {
      ctx.fillText(textLine, 24, STRIP_TOP + 54 + i * 24);
    });
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `15px ${FONT_BODY}`;
    ctx.fillText(`Objective: ${currentObjective(game.flags).text}`, 24, STRIP_TOP + 104);
    // Centre: inventory slots.
    for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
      const x = INVENTORY_LEFT + i * (INVENTORY_SLOT_SIZE + INVENTORY_SLOT_GAP);
      const itemId = game.inventory[i];
      const selected = itemId && game.selectedItem === itemId;
      const hovered = view.hoverSlot === i;
      ctx.fillStyle = selected ? 'rgba(232,179,75,0.32)' : 'rgba(244,232,207,0.08)';
      ctx.beginPath();
      ctx.roundRect(x, INVENTORY_TOP, INVENTORY_SLOT_SIZE, INVENTORY_SLOT_SIZE, 12);
      ctx.fill();
      ctx.strokeStyle = selected || hovered ? PALETTE.goldBright : 'rgba(217,201,163,0.5)';
      ctx.lineWidth = selected ? 3 : 1.6;
      ctx.stroke();
      if (itemId) {
        drawItemIcon(itemId, x + INVENTORY_SLOT_SIZE / 2, INVENTORY_TOP + 34);
        ctx.fillStyle = PALETTE.paper;
        ctx.font = `600 12px ${FONT_BODY}`;
        ctx.textAlign = 'center';
        ctx.fillText(ITEM_SHORT_NAMES[itemId], x + INVENTORY_SLOT_SIZE / 2, INVENTORY_TOP + INVENTORY_SLOT_SIZE - 8);
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = 'rgba(217,201,163,0.35)';
        ctx.font = `13px ${FONT_BODY}`;
        ctx.textAlign = 'center';
        ctx.fillText(`${i + 1}`, x + INVENTORY_SLOT_SIZE / 2, INVENTORY_TOP + INVENTORY_SLOT_SIZE / 2 + 5);
        ctx.textAlign = 'left';
      }
    }
    // Right: clock, scene name, controls.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 19px ${FONT_DISPLAY}`;
    ctx.fillText(boatClockText(game), STAGE_WIDTH - 24, STRIP_TOP + 34);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `16px ${FONT_BODY}`;
    ctx.fillText(SCENES[game.scene].name, STAGE_WIDTH - 24, STRIP_TOP + 60);
    ctx.fillStyle = PALETTE.paperDim;
    ctx.font = `13.5px ${FONT_BODY}`;
    ctx.fillText('Click: walk & use \u00b7 Double-click: hurry', STAGE_WIDTH - 24, STRIP_TOP + 84);
    ctx.fillText('Space: show hotspots \u00b7 H: hint \u00b7 M: sound', STAGE_WIDTH - 24, STRIP_TOP + 104);
    ctx.textAlign = 'left';
    if (game.message) {
      ctx.fillStyle = 'rgba(20,16,10,0.9)';
      ctx.font = `600 17px ${FONT_BODY}`;
      const width = ctx.measureText(game.message).width + 30;
      ctx.beginPath();
      ctx.roundRect(STAGE_WIDTH / 2 - width / 2, STRIP_TOP - 46, width, 32, 9);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = PALETTE.paper;
      ctx.textAlign = 'center';
      ctx.fillText(game.message, STAGE_WIDTH / 2, STRIP_TOP - 24);
      ctx.textAlign = 'left';
    }
  }

  function drawTitle(game, time) {
    drawScene(game, { hoverHotspot: null, hoverSlot: -1, hoverChoice: -1, revealHotspots: false, shotMode: false }, time);
    ctx.fillStyle = 'rgba(10,10,22,0.42)';
    ctx.fillRect(0, 0, STAGE_WIDTH, SCENE_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `700 62px ${FONT_DISPLAY}`;
    ctx.fillText('The Lantern Keeper\u2019s', 640, 168);
    ctx.fillText('Last Night', 640, 236);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `italic 23px ${FONT_BODY}`;
    ctx.fillText('One storm. One mail boat. One lamp that has to burn.', 640, 286);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `20px ${FONT_BODY}`;
    ctx.fillText('A point-and-click tale of Gull Rock \u2014 click, or press Enter, to begin', 640, 348);
    ctx.font = `16px ${FONT_BODY}`;
    ctx.fillStyle = PALETTE.paperDim;
    ctx.fillText('Mouse: walk, talk, take and use \u00b7 Keyboard: arrows, Tab, Enter, 1\u20135, H for a hint', 640, 382);
    ctx.textAlign = 'left';
  }

  function drawEndingCard(game) {
    ctx.fillStyle = 'rgba(10,10,22,0.55)';
    ctx.fillRect(0, 0, STAGE_WIDTH, SCENE_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `700 54px ${FONT_DISPLAY}`;
    ctx.fillText('The Light Burns', 640, 178);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `italic 22px ${FONT_BODY}`;
    ctx.fillText('The mail boat rounds Gull Rock safe, and every letter goes home.', 640, 224);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `20px ${FONT_BODY}`;
    ctx.fillText(`Kept in ${formatElapsed(game.elapsed)} \u00b7 Hints asked: ${game.hintsUsed} \u00b7 Miso: ${game.flags.catFed ? 'fed, following, smug' : 'unfed and judging'}`, 640, 276);
    ctx.font = `italic 18px ${FONT_BODY}`;
    ctx.fillStyle = PALETTE.paperDim;
    ctx.fillText(`Bram remembers: ${bramRemembersDeeds(game.flags).join(' \u00b7 ')}`, 640, 308);
    ctx.font = `20px ${FONT_BODY}`;
    ctx.fillStyle = PALETTE.paper;
    ctx.fillText('Click, or press Enter, to keep the light again', 640, 350);
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10,10,22,0.6)';
    ctx.fillRect(0, 0, STAGE_WIDTH, SCENE_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `700 44px ${FONT_DISPLAY}`;
    ctx.fillText('Paused', 640, 280);
    ctx.font = `19px ${FONT_BODY}`;
    ctx.fillText('The storm waits with you. Press Esc or click to go on.', 640, 322);
    ctx.textAlign = 'left';
  }

  function draw(game, view, time) {
    ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    if (game.screen === SCREEN_TITLE) {
      drawTitle(game, time);
      drawInventoryStrip(game, view);
      return;
    }
    drawScene(game, view, time);
    drawDialogue(game, view);
    drawInventoryStrip(game, view);
    if (game.screen === SCREEN_PAUSED) drawPaused();
    if (game.screen === SCREEN_ENDING && !game.dialogue) drawEndingCard(game);
  }

  return { draw };
}
