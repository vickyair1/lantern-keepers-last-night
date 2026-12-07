// Painted backgrounds for the three rooms of Gull Rock. Every scene is drawn
// with code: layered gradients, hundreds of seeded brush strokes, soft
// shadows and a warm vignette, so the stills read as paintings rather than
// diagrams. The same seed always paints the same scene.

import { PALETTE, SCENE_HEIGHT, STAGE_WIDTH } from './config.js';

export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function brushStrokes(ctx, random, region, colors, count, minLength, maxLength) {
  for (let i = 0; i < count; i += 1) {
    const x = region.x + random() * region.width;
    const y = region.y + random() * region.height;
    const length = minLength + random() * (maxLength - minLength);
    const angle = (random() - 0.5) * 0.5;
    ctx.strokeStyle = colors[Math.floor(random() * colors.length)];
    ctx.globalAlpha = 0.05 + random() * 0.1;
    ctx.lineWidth = 2 + random() * 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function vignette(ctx, strength) {
  const gradient = ctx.createRadialGradient(640, 300, 320, 640, 320, 860);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, `rgba(8,8,20,${strength})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE_WIDTH, SCENE_HEIGHT);
}

function paintDuskSky(ctx, random, dawn) {
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  if (dawn) {
    sky.addColorStop(0, '#5a6ea8');
    sky.addColorStop(0.5, '#c98a94');
    sky.addColorStop(1, '#ffc98a');
  } else {
    sky.addColorStop(0, PALETTE.duskSkyTop);
    sky.addColorStop(0.5, PALETTE.duskSkyMid);
    sky.addColorStop(0.82, PALETTE.duskSkyLow);
    sky.addColorStop(1, '#e8a35c');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, 370);
  brushStrokes(ctx, random, { x: 0, y: 0, width: 1280, height: 330 }, ['#ffffff', '#ffd9a0', '#8a7ab8', '#3a4470'], 150, 30, 130);
  // Early stars in the upper sky.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i += 1) {
    ctx.globalAlpha = 0.25 + random() * 0.6;
    ctx.fillRect(random() * 1280, random() * 150, 2, 2);
  }
  ctx.globalAlpha = 1;
  // A low moon.
  ctx.fillStyle = dawn ? '#f7e3c0' : '#f4ead0';
  ctx.beginPath();
  ctx.arc(150, 84, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dawn ? '#3a4a7d' : PALETTE.duskSkyTop;
  ctx.beginPath();
  ctx.arc(162, 76, 22, 0, Math.PI * 2);
  ctx.fill();
  // Cloud bands.
  for (let band = 0; band < 4; band += 1) {
    const y = 56 + band * 58 + random() * 16;
    ctx.fillStyle = dawn ? 'rgba(120,90,120,0.22)' : 'rgba(52,48,96,0.24)';
    for (let puff = 0; puff < 5; puff += 1) {
      const x = random() * 1280;
      ctx.beginPath();
      ctx.ellipse(x, y, 110 + random() * 150, 9 + random() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintSea(ctx, random, dawn) {
  const sea = ctx.createLinearGradient(0, 330, 0, 600);
  sea.addColorStop(0, dawn ? '#5a7fa8' : PALETTE.seaLight);
  sea.addColorStop(0.35, PALETTE.seaDeep);
  sea.addColorStop(1, '#12233d');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, STAGE_WIDTH, 270);
  // Sunset light path on the water.
  const path = ctx.createLinearGradient(560, 330, 760, 600);
  path.addColorStop(0, 'rgba(255,190,110,0.5)');
  path.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = path;
  ctx.beginPath();
  ctx.moveTo(590, 330);
  ctx.lineTo(720, 330);
  ctx.lineTo(820, 600);
  ctx.lineTo(480, 600);
  ctx.closePath();
  ctx.fill();
  brushStrokes(ctx, random, { x: 0, y: 335, width: 1280, height: 260 }, ['#ffffff', '#ffd9a0', '#7fb2d9', '#2c4a73'], 420, 14, 60);
  // Gull Rock teeth in the channel.
  ctx.fillStyle = '#1a2233';
  for (const rock of [{ x: 610, y: 420, w: 60, h: 26 }, { x: 700, y: 452, w: 84, h: 34 }, { x: 560, y: 470, w: 48, h: 20 }]) {
    ctx.beginPath();
    ctx.moveTo(rock.x, rock.y + rock.h);
    ctx.lineTo(rock.x + rock.w * 0.3, rock.y);
    ctx.lineTo(rock.x + rock.w * 0.62, rock.y + rock.h * 0.3);
    ctx.lineTo(rock.x + rock.w, rock.y + rock.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(rock.x - 6, rock.y + rock.h - 3, rock.w + 12, 3);
    ctx.fillStyle = '#1a2233';
  }
}

function paintLighthouseTower(ctx, lampLit, dawn) {
  // Rocky point the tower stands on.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(830, 600);
  ctx.lineTo(900, 470);
  ctx.lineTo(1010, 430);
  ctx.lineTo(1160, 452);
  ctx.lineTo(1280, 520);
  ctx.lineTo(1280, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.moveTo(900, 470);
  ctx.lineTo(1010, 430);
  ctx.lineTo(1160, 452);
  ctx.lineTo(1090, 486);
  ctx.lineTo(960, 500);
  ctx.closePath();
  ctx.fill();
  // Tower: tapered, banded, weathered.
  const tower = ctx.createLinearGradient(985, 0, 1115, 0);
  tower.addColorStop(0, '#8d8578');
  tower.addColorStop(0.35, '#e9e2d2');
  tower.addColorStop(0.7, '#cfc4ae');
  tower.addColorStop(1, '#6f675a');
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(1000, 500);
  ctx.lineTo(1018, 210);
  ctx.lineTo(1082, 210);
  ctx.lineTo(1100, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33d2c';
  ctx.beginPath();
  ctx.moveTo(1012, 320);
  ctx.lineTo(1088, 320);
  ctx.lineTo(1092, 392);
  ctx.lineTo(1008, 392);
  ctx.closePath();
  ctx.fill();
  // Gallery and lamp room.
  ctx.fillStyle = '#23262e';
  ctx.fillRect(1006, 196, 88, 10);
  ctx.fillRect(1014, 150, 72, 48);
  ctx.fillStyle = lampLit ? PALETTE.lampGlass : '#3a4356';
  ctx.fillRect(1022, 158, 56, 32);
  if (lampLit) {
    const glow = ctx.createRadialGradient(1050, 174, 4, 1050, 174, 150);
    glow.addColorStop(0, 'rgba(255,230,160,0.85)');
    glow.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(880, 20, 340, 310);
  }
  ctx.fillStyle = '#23262e';
  ctx.beginPath();
  ctx.moveTo(1008, 150);
  ctx.lineTo(1050, 118);
  ctx.lineTo(1092, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1047, 102, 5, 18);
  // Tower door (the lamp-room door hotspot).
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(1018, 404, 64, 100);
  ctx.strokeStyle = '#191008';
  ctx.lineWidth = 3;
  ctx.strokeRect(1018, 404, 64, 100);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1070, 456, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(1040, 420, 20, 10);
  // Small tower windows.
  ctx.fillStyle = lampLit || dawn ? '#ffd97a' : '#2e3a4d';
  ctx.fillRect(1040, 262, 18, 26);
  ctx.fillRect(1042, 420 - 84, 16, 22);
}

function paintCottageOutside(ctx) {
  // Cottage body.
  const wall = ctx.createLinearGradient(120, 0, 470, 0);
  wall.addColorStop(0, '#c9b896');
  wall.addColorStop(0.5, PALETTE.cottageWall);
  wall.addColorStop(1, '#a8946f');
  ctx.fillStyle = wall;
  ctx.fillRect(130, 350, 330, 160);
  // Roof.
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(104, 356);
  ctx.lineTo(295, 252);
  ctx.lineTo(486, 356);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(104, 356);
  ctx.lineTo(295, 252);
  ctx.lineTo(486, 356);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(40,18,10,0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    ctx.beginPath();
    ctx.moveTo(100, 344 - row * 20);
    ctx.lineTo(490, 344 - row * 20);
    ctx.stroke();
  }
  ctx.restore();
  // Chimney.
  ctx.fillStyle = '#6d5a4a';
  ctx.fillRect(392, 238, 34, 62);
  // Door.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(244, 356, 62, 154);
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.strokeRect(244, 356, 62, 154);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(294, 436, 5, 0, Math.PI * 2);
  ctx.fill();
  // Lit window with curtains.
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(146, 386, 66, 62);
  ctx.fillStyle = 'rgba(255,170,80,0.35)';
  ctx.fillRect(136, 376, 86, 82);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.strokeRect(146, 386, 66, 62);
  ctx.beginPath();
  ctx.moveTo(179, 386);
  ctx.lineTo(179, 448);
  ctx.moveTo(146, 417);
  ctx.lineTo(212, 417);
  ctx.stroke();
  ctx.fillStyle = '#8a3b2e';
  ctx.fillRect(146, 386, 14, 62);
  ctx.fillRect(198, 386, 14, 62);
  // Second window, dark.
  ctx.fillStyle = '#2e3a4d';
  ctx.fillRect(356, 386, 56, 56);
  ctx.strokeStyle = '#4a3220';
  ctx.strokeRect(356, 386, 56, 56);
  // Path of pale stones to the door.
  ctx.fillStyle = 'rgba(230,220,195,0.5)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(278 + (i % 2) * 14 - 7, 516 + i * 14, 26 - i, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintRainBarrelAndGarden(ctx, random) {
  // Garden bed with cabbages.
  ctx.fillStyle = '#2f4a2c';
  ctx.fillRect(86, 486, 170, 60);
  for (let i = 0; i < 8; i += 1) {
    const x = 104 + i * 20 + random() * 6;
    const y = 500 + (i % 2) * 22;
    ctx.fillStyle = '#5d8a4a';
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae62';
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(90 + i * 33, 478);
    ctx.lineTo(90 + i * 33, 512);
    ctx.stroke();
  }
  // Rain barrel under the cottage eave.
  const barrel = ctx.createLinearGradient(376, 0, 464, 0);
  barrel.addColorStop(0, '#4a3626');
  barrel.addColorStop(0.5, '#7a5a3c');
  barrel.addColorStop(1, '#3a2a1c');
  ctx.fillStyle = barrel;
  ctx.beginPath();
  ctx.moveTo(382, 438);
  ctx.lineTo(458, 438);
  ctx.lineTo(450, 528);
  ctx.lineTo(390, 528);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#5a7fa8';
  ctx.beginPath();
  ctx.ellipse(420, 440, 38, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(408, 438, 14, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(380, 466);
  ctx.lineTo(460, 466);
  ctx.moveTo(386, 506);
  ctx.lineTo(454, 506);
  ctx.stroke();
}

function paintForegroundRock(ctx, random) {
  ctx.fillStyle = '#232733';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 520);
  ctx.lineTo(180, 492);
  ctx.lineTo(470, 506);
  ctx.lineTo(760, 492);
  ctx.lineTo(1280, 536);
  ctx.lineTo(1280, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#39415a';
  ctx.beginPath();
  ctx.moveTo(0, 528);
  ctx.lineTo(180, 500);
  ctx.lineTo(470, 514);
  ctx.lineTo(760, 500);
  ctx.lineTo(1280, 544);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 556);
  ctx.closePath();
  ctx.fill();
  brushStrokes(ctx, random, { x: 0, y: 490, width: 1280, height: 110 }, ['#5a6480', '#1c2030', '#8a7a5a'], 200, 12, 46);
  // Grass tufts.
  ctx.strokeStyle = '#4a6a3e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i += 1) {
    const x = random() * 1280;
    const y = 505 + random() * 70;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 9);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 11);
    ctx.stroke();
  }
}

// Channel buoys with red and green lights: the mail boat's road through
// the teeth of Gull Rock, so the channel hotspot reads as a place.
function paintChannelMarkers(ctx, lampLit) {
  ctx.strokeStyle = 'rgba(255,240,200,0.35)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([10, 9]);
  ctx.beginPath();
  ctx.moveTo(600, 470);
  ctx.quadraticCurveTo(700, 428, 812, 462);
  ctx.stroke();
  ctx.setLineDash([]);
  const buoys = [
    { x: 612, y: 462, light: '#ff6e5e' },
    { x: 798, y: 454, light: '#7fe0a0' },
  ];
  for (const buoy of buoys) {
    ctx.fillStyle = '#23262e';
    ctx.beginPath();
    ctx.moveTo(buoy.x - 13, buoy.y + 8);
    ctx.lineTo(buoy.x + 13, buoy.y + 8);
    ctx.lineTo(buoy.x + 7, buoy.y - 8);
    ctx.lineTo(buoy.x - 7, buoy.y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = buoy.light;
    ctx.beginPath();
    ctx.arc(buoy.x, buoy.y - 14, 4.4, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(buoy.x, buoy.y - 14, 2, buoy.x, buoy.y - 14, 22);
    glow.addColorStop(0, lampLit ? 'rgba(255,240,190,0.5)' : 'rgba(255,255,255,0.28)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(buoy.x - 22, buoy.y - 36, 44, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(buoy.x - 10, buoy.y + 11, 20, 2.4);
  }
}

export function paintExteriorScene(ctx, options) {
  const random = createSeededRandom(20261207);
  paintDuskSky(ctx, random, options.dawn);
  paintSea(ctx, random, options.dawn);
  paintChannelMarkers(ctx, options.lampLit);
  paintLighthouseTower(ctx, options.lampLit, options.dawn);
  paintCottageOutside(ctx);
  paintRainBarrelAndGarden(ctx, random);
  paintForegroundRock(ctx, random);
  vignette(ctx, 0.32);
}

function paintCottageWalls(ctx, random) {
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#7d5c3e');
  wall.addColorStop(0.6, PALETTE.interiorWall);
  wall.addColorStop(1, '#43301f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, SCENE_HEIGHT);
  brushStrokes(ctx, random, { x: 0, y: 0, width: 1280, height: 470 }, ['#8a6a4a', '#3a2a1c', '#a87f52'], 240, 24, 90);
  // Floorboards.
  ctx.fillStyle = '#4d3826';
  ctx.fillRect(0, 470, STAGE_WIDTH, 130);
  ctx.strokeStyle = 'rgba(20,12,6,0.6)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 30, 600);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(1280, 470);
  ctx.stroke();
  // Rug.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(560, 545, 300, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(560, 545, 268, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintFireplace(ctx) {
  ctx.fillStyle = '#5d5148';
  ctx.fillRect(430, 300, 210, 180);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(462, 356, 146, 124);
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(414, 284, 242, 20);
  // Fire: layered tongues over the logs, warm light on the hearth.
  const fire = ctx.createRadialGradient(535, 452, 6, 535, 446, 84);
  fire.addColorStop(0, 'rgba(255,233,168,0.85)');
  fire.addColorStop(0.45, 'rgba(255,154,60,0.5)');
  fire.addColorStop(1, 'rgba(180,60,20,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.ellipse(535, 446, 58, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8a3c';
  ctx.beginPath();
  ctx.moveTo(492, 478);
  ctx.quadraticCurveTo(502, 396, 518, 478);
  ctx.quadraticCurveTo(530, 382, 544, 478);
  ctx.quadraticCurveTo(556, 402, 578, 478);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.moveTo(510, 478);
  ctx.quadraticCurveTo(522, 408, 534, 478);
  ctx.quadraticCurveTo(544, 414, 556, 478);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.moveTo(524, 478);
  ctx.quadraticCurveTo(532, 446, 540, 478);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c1a0e';
  ctx.fillRect(488, 472, 96, 12);
  ctx.fillRect(496, 462, 80, 9);
  // Mantel dressing: clock, candle, and the glinting spectacles.
  ctx.fillStyle = '#2c1f14';
  ctx.fillRect(500, 238, 58, 46);
  ctx.fillStyle = '#f4e8cf';
  ctx.beginPath();
  ctx.arc(529, 261, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1f14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(529, 261);
  ctx.lineTo(529, 248);
  ctx.moveTo(529, 261);
  ctx.lineTo(540, 266);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(584, 256, 10, 28);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.ellipse(589, 248, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function paintSpectaclesOnMantel(ctx) {
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(466, 276, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(488, 276, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(475, 274);
  ctx.lineTo(479, 274);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,190,0.9)';
  ctx.fillRect(460, 266, 4, 4);
}

function paintCottageFurniture(ctx) {
  // Bram's armchair.
  ctx.fillStyle = '#5d3a4a';
  ctx.beginPath();
  ctx.roundRect(806, 318, 170, 170, 26);
  ctx.fill();
  ctx.fillStyle = '#6d4658';
  ctx.beginPath();
  ctx.roundRect(826, 338, 130, 120, 20);
  ctx.fill();
  ctx.fillStyle = '#4a2e3c';
  ctx.fillRect(796, 430, 34, 62);
  ctx.fillRect(952, 430, 34, 62);
  // Table with the dried fish and the logbook.
  ctx.fillStyle = PALETTE.interiorWood;
  ctx.fillRect(580, 428, 230, 16);
  ctx.fillRect(598, 444, 16, 56);
  ctx.fillRect(776, 444, 16, 56);
  // Logbook.
  ctx.fillStyle = '#31456b';
  ctx.fillRect(712, 406, 66, 24);
  ctx.fillStyle = '#f4e8cf';
  ctx.fillRect(716, 410, 58, 16);
  // Oil shelf with can, wicks and twine.
  ctx.fillStyle = PALETTE.interiorWood;
  ctx.fillRect(1000, 330, 170, 12);
  ctx.fillRect(1000, 262, 170, 12);
  ctx.fillStyle = '#8a3b2e';
  ctx.fillRect(1024, 286, 30, 44);
  ctx.fillStyle = '#c9a35c';
  ctx.fillRect(1070, 296, 22, 34);
  ctx.fillStyle = '#31456b';
  ctx.fillRect(1106, 290, 26, 40);
  // Storm window.
  ctx.fillStyle = '#232a4d';
  ctx.fillRect(1012, 96, 150, 140);
  ctx.strokeStyle = PALETTE.interiorWood;
  ctx.lineWidth = 6;
  ctx.strokeRect(1012, 96, 150, 140);
  ctx.beginPath();
  ctx.moveTo(1087, 96);
  ctx.lineTo(1087, 236);
  ctx.moveTo(1012, 166);
  ctx.lineTo(1162, 166);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,215,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1022 + i * 16, 106 + (i % 3) * 22);
    ctx.lineTo(1016 + i * 16, 140 + (i % 3) * 22);
    ctx.stroke();
  }
  // Door to the rock.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(128, 306, 78, 184);
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.strokeRect(128, 306, 78, 184);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(192, 402, 5, 0, Math.PI * 2);
  ctx.fill();
  // Hanging oil lamp glow.
  const glow = ctx.createRadialGradient(640, 130, 10, 640, 160, 420);
  glow.addColorStop(0, 'rgba(255,200,110,0.28)');
  glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(180, 0, 920, 480);
}

export function paintOilCanOnShelf(ctx) {
  ctx.fillStyle = '#7d6224';
  ctx.beginPath();
  ctx.roundRect(1036, 292, 40, 38, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(1050, 282, 12, 12);
  ctx.strokeStyle = '#5d4a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1056, 304, 16, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
}

export function paintDriedFishOnTable(ctx) {
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.ellipse(648, 422, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(678, 422);
  ctx.lineTo(700, 410);
  ctx.lineTo(700, 434);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31456b';
  ctx.beginPath();
  ctx.arc(626, 420, 3, 0, Math.PI * 2);
  ctx.fill();
}

// The cottage's upper walls: beams, a sea chart, jars, a hanging lamp and
// the small furniture of a keeper's life, so the room reads warm and lived
// in at any size instead of empty brown.
function paintCottageWallDressing(ctx) {
  // Ceiling beams.
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(0, 26, STAGE_WIDTH, 26);
  ctx.fillRect(0, 92, STAGE_WIDTH, 12);
  for (const x of [210, 640, 1070]) ctx.fillRect(x, 26, 22, 78);
  // Wainscot rail.
  ctx.fillStyle = '#3d2c20';
  ctx.fillRect(0, 296, STAGE_WIDTH, 8);
  // Framed sea chart of the channel, left wall.
  ctx.fillStyle = '#4a3a12';
  ctx.fillRect(236, 128, 196, 140);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(246, 138, 176, 120);
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.moveTo(246, 210);
  ctx.quadraticCurveTo(310, 188, 360, 216);
  ctx.quadraticCurveTo(396, 234, 422, 224);
  ctx.lineTo(422, 258);
  ctx.lineTo(246, 258);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5a3c';
  ctx.beginPath();
  ctx.moveTo(330, 196);
  ctx.lineTo(356, 178);
  ctx.lineTo(372, 196);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a3b2e';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(258, 240);
  ctx.quadraticCurveTo(330, 220, 408, 238);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath();
  ctx.arc(352, 188, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Shelf of jars and tins, centre-left.
  ctx.fillStyle = PALETTE.interiorWood;
  ctx.fillRect(492, 168, 210, 10);
  const jars = [
    { x: 506, w: 26, h: 34, c: '#8a3b2e' },
    { x: 542, w: 20, h: 26, c: '#c9a35c' },
    { x: 572, w: 30, h: 38, c: '#457b9d' },
    { x: 612, w: 22, h: 28, c: '#5d8a4a' },
    { x: 644, w: 26, h: 32, c: '#7a5a8c' },
  ];
  for (const jar of jars) {
    ctx.fillStyle = jar.c;
    ctx.beginPath();
    ctx.roundRect(jar.x, 168 - jar.h, jar.w, jar.h, 4);
    ctx.fill();
    ctx.fillStyle = '#2c1f14';
    ctx.fillRect(jar.x + 3, 164 - jar.h, jar.w - 6, 5);
  }
  // Hanging oil lamp: chain, brass font, warm pool over the table.
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 52);
  ctx.lineTo(640, 96);
  ctx.stroke();
  ctx.fillStyle = '#7d6224';
  ctx.beginPath();
  ctx.roundRect(622, 96, 36, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(640, 108, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  const pool = ctx.createRadialGradient(640, 120, 8, 640, 190, 330);
  pool.addColorStop(0, 'rgba(255,210,130,0.34)');
  pool.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(300, 60, 680, 420);
  // Kettle by the hearth and a log pile.
  ctx.fillStyle = '#23262e';
  ctx.beginPath();
  ctx.ellipse(676, 470, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#23262e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(676, 458, 14, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#5a4232';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(372, 462 - i * 13, 52, 11);
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.arc(424, 467, 5, 0, Math.PI * 2);
  ctx.fill();
  // Miso's basket by the door.
  ctx.fillStyle = '#7a5a3c';
  ctx.beginPath();
  ctx.ellipse(300, 540, 42, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath();
  ctx.ellipse(300, 534, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function paintCottageScene(ctx, flags) {
  const random = createSeededRandom(4451);
  paintCottageWalls(ctx, random);
  paintCottageWallDressing(ctx);
  paintFireplace(ctx);
  if (!flags.hasSpectacles && !flags.bramCanSee) paintSpectaclesOnMantel(ctx);
  paintCottageFurniture(ctx);
  if (!flags.hasOil) paintOilCanOnShelf(ctx);
  if (!flags.hasFish && !flags.catFed) paintDriedFishOnTable(ctx);
  vignette(ctx, 0.4);
}

function paintLampRoomWalls(ctx, random) {
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#2c3247');
  wall.addColorStop(0.6, '#3d435c');
  wall.addColorStop(1, '#232838');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, SCENE_HEIGHT);
  brushStrokes(ctx, random, { x: 0, y: 0, width: 1280, height: 460 }, ['#4d5672', '#1c2130', '#5f6a88'], 200, 24, 90);
  // Iron floor plates.
  ctx.fillStyle = '#262c3d';
  ctx.fillRect(0, 470, STAGE_WIDTH, 130);
  ctx.strokeStyle = 'rgba(10,12,20,0.7)';
  ctx.lineWidth = 2;
  for (let x = 60; x < 1280; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 44, 600);
    ctx.stroke();
  }
  ctx.fillStyle = '#39415a';
  for (let x = 90; x < 1280; x += 150) {
    ctx.beginPath();
    ctx.arc(x, 486, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Curved gallery windows behind the lens.
  ctx.fillStyle = '#1a2238';
  ctx.fillRect(470, 60, 340, 300);
  ctx.strokeStyle = '#11141f';
  ctx.lineWidth = 6;
  ctx.strokeRect(470, 60, 340, 300);
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(470 + i * 85, 60);
    ctx.lineTo(470 + i * 85, 360);
    ctx.stroke();
  }
  const storm = ctx.createLinearGradient(0, 60, 0, 360);
  storm.addColorStop(0, 'rgba(90,74,122,0.55)');
  storm.addColorStop(1, 'rgba(29,53,87,0.55)');
  ctx.fillStyle = storm;
  ctx.fillRect(473, 63, 334, 294);
}

function paintGreatLens(ctx, lampLit, oilPoured) {
  // Pedestal and reservoir.
  ctx.fillStyle = '#1c1f28';
  ctx.fillRect(600, 470, 80, 30);
  const reservoir = ctx.createLinearGradient(560, 0, 720, 0);
  reservoir.addColorStop(0, PALETTE.brassDark);
  reservoir.addColorStop(0.5, PALETTE.brass);
  reservoir.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = reservoir;
  ctx.beginPath();
  ctx.roundRect(562, 404, 156, 74, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a3a12';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Oil sight glass.
  ctx.fillStyle = '#141a26';
  ctx.fillRect(628, 416, 24, 50);
  if (oilPoured) {
    ctx.fillStyle = '#e8a33c';
    ctx.fillRect(631, 422, 18, 41);
  }
  ctx.fillStyle = '#4a3a12';
  ctx.fillRect(618, 388, 44, 18);
  // Fresnel lens: glass rings with vertical prism divisions around a
  // visible central burner, so the great lamp reads as optics, not bars.
  ctx.fillStyle = '#2a2f3d';
  ctx.fillRect(588, 384, 104, 14);
  ctx.fillStyle = '#191d28';
  ctx.fillRect(632, 206, 16, 180);
  for (let ring = 0; ring < 6; ring += 1) {
    const y = 372 - ring * 30;
    const width = 158 - Math.abs(ring - 2.5) * 13;
    const x = 640 - width / 2;
    const glass = ctx.createLinearGradient(x, 0, x + width, 0);
    if (lampLit) {
      glass.addColorStop(0, '#c98f2e');
      glass.addColorStop(0.5, '#ffe9a8');
      glass.addColorStop(1, '#c98f2e');
    } else {
      glass.addColorStop(0, '#7d8aa0');
      glass.addColorStop(0.5, '#e6eef6');
      glass.addColorStop(1, '#7d8aa0');
    }
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.roundRect(x, y - 25, width, 27, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,24,36,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20,24,36,0.35)';
    ctx.lineWidth = 1.4;
    for (let division = 1; division < 6; division += 1) {
      const dx = x + (width / 6) * division;
      ctx.beginPath();
      ctx.moveTo(dx, y - 23);
      ctx.lineTo(dx, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(x + width * 0.32, y - 22, width * 0.1, 20);
  }
  // Burner and flame.
  ctx.fillStyle = '#0f1219';
  ctx.fillRect(626, 344, 28, 42);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(622, 338, 36, 8);
  if (lampLit) {
    const flame = ctx.createRadialGradient(640, 330, 4, 640, 330, 120);
    flame.addColorStop(0, 'rgba(255,244,190,0.95)');
    flame.addColorStop(0.35, 'rgba(255,200,90,0.55)');
    flame.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = flame;
    ctx.fillRect(500, 200, 280, 280);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(640, 332, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass frame: uprights and rings that hold the optics, so the lens
  // reads as a lamp's glass heart rather than stacked bars.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  for (const x of [566, 640, 714]) {
    ctx.beginPath();
    ctx.moveTo(x, 196);
    ctx.lineTo(x, 392);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(640, 196, 82, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 392, 82, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Cap and the striking plate, mounted on the pedestal where the flint
  // strikes, with old spark scars to prove it.
  ctx.fillStyle = '#1c1f28';
  ctx.beginPath();
  ctx.moveTo(576, 190);
  ctx.lineTo(640, 158);
  ctx.lineTo(704, 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8d99b0';
  ctx.beginPath();
  ctx.roundRect(686, 398, 26, 44, 4);
  ctx.fill();
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(692, 412);
  ctx.lineTo(700, 420);
  ctx.moveTo(698, 428);
  ctx.lineTo(706, 422);
  ctx.stroke();
}

function paintLampRoomDressing(ctx) {
  // Portrait of the first keeper.
  ctx.fillStyle = '#4a3a12';
  ctx.fillRect(244, 194, 122, 152);
  ctx.fillStyle = '#31456b';
  ctx.fillRect(254, 204, 102, 132);
  // Shoulders and keeper's coat.
  ctx.fillStyle = '#1f2a44';
  ctx.beginPath();
  ctx.moveTo(268, 336);
  ctx.quadraticCurveTo(272, 292, 305, 288);
  ctx.quadraticCurveTo(338, 292, 342, 336);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(296, 292);
  ctx.lineTo(314, 292);
  ctx.lineTo(305, 312);
  ctx.closePath();
  ctx.fill();
  // Face, grey beard, flat cap.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(305, 256, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(288, 264);
  ctx.quadraticCurveTo(305, 300, 322, 264);
  ctx.quadraticCurveTo(305, 276, 288, 264);
  ctx.fill();
  ctx.fillStyle = '#26304a';
  ctx.beginPath();
  ctx.arc(298, 254, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(312, 254, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#23262e';
  ctx.beginPath();
  ctx.ellipse(305, 238, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(288, 222, 34, 16, 5);
  ctx.fill();
  // Storm window with the boat's lights.
  ctx.fillStyle = '#141d30';
  ctx.fillRect(924, 174, 202, 222);
  ctx.strokeStyle = '#11141f';
  ctx.lineWidth = 6;
  ctx.strokeRect(924, 174, 202, 222);
  ctx.beginPath();
  ctx.moveTo(1025, 174);
  ctx.lineTo(1025, 396);
  ctx.moveTo(924, 285);
  ctx.lineTo(1126, 285);
  ctx.stroke();
  // The mail boat herself, small and lit, feeling for the channel.
  ctx.fillStyle = '#0d1322';
  ctx.beginPath();
  ctx.moveTo(1006, 344);
  ctx.lineTo(1086, 344);
  ctx.lineTo(1072, 358);
  ctx.lineTo(1018, 358);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1026, 328, 38, 16);
  ctx.fillRect(1052, 316, 7, 14);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(1032, 333, 6, 6);
  ctx.fillRect(1043, 333, 6, 6);
  ctx.beginPath();
  ctx.arc(1058, 330, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff6e5e';
  ctx.beginPath();
  ctx.arc(1012, 340, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,190,0.4)';
  ctx.fillRect(1024, 362, 44, 2.6);
  ctx.strokeStyle = 'rgba(190,215,255,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    ctx.beginPath();
    ctx.moveTo(936 + i * 19, 186 + (i % 4) * 30);
    ctx.lineTo(928 + i * 19, 224 + (i % 4) * 30);
    ctx.stroke();
  }
  // Stairs down.
  ctx.fillStyle = '#1c2130';
  ctx.fillRect(150, 420, 112, 120);
  ctx.strokeStyle = '#39415a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(158, 452 + i * 24);
    ctx.lineTo(254 - i * 8, 452 + i * 24);
    ctx.stroke();
  }
  // Tools on the wall: wrench, spare wick tin with its lid, a rope coil.
  ctx.strokeStyle = '#8d99b0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(830, 250);
  ctx.lineTo(852, 292);
  ctx.stroke();
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.roundRect(824, 306, 34, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#c9a35c';
  ctx.fillRect(824, 306, 34, 6);
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(852, 384, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(852, 384, 12, 0, Math.PI * 2);
  ctx.stroke();
}

export function paintLampRoomScene(ctx, flags) {
  const random = createSeededRandom(977);
  paintLampRoomWalls(ctx, random);
  paintLampRoomDressing(ctx);
  paintGreatLens(ctx, flags.lampLit, flags.oilPoured);
  if (flags.lampLit) {
    const glow = ctx.createRadialGradient(640, 310, 30, 640, 310, 520);
    glow.addColorStop(0, 'rgba(255,220,140,0.3)');
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(80, 0, 1120, 600);
  }
  vignette(ctx, 0.42);
}
