// The cast, drawn to read by silhouette: Wren in her teal oilskin coat and
// red scarf, Old Bram in his armchair with a white beard like weather, and
// Miso the cat, who supervises. Each is painted from simple shapes with a
// soft shadow, a walking cycle for Wren, and small idle motions so a still
// frame still feels alive.

import { PALETTE } from './config.js';

function groundShadow(ctx, x, y, width) {
  ctx.fillStyle = 'rgba(5,8,16,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, width, width * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWren(ctx, hero, scale, time) {
  const { x, y, facing, walking, walkPhase } = hero;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(time * 1.6) * 1.2;
  const legSwing = walking ? Math.sin(walkPhase) * 13 : 0;
  groundShadow(ctx, x, y, 34 * scale);
  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(facing * scale, scale);
  // Boots and legs.
  ctx.strokeStyle = '#26304a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + legSwing, -6);
  ctx.moveTo(7, -52);
  ctx.lineTo(7 - legSwing, -6);
  ctx.stroke();
  ctx.fillStyle = '#191d28';
  ctx.fillRect(-14 + legSwing, -10, 16, 7);
  ctx.fillRect(0 - legSwing, -10, 16, 7);
  // Oilskin coat: a teal bell with a darker hem and brass buttons.
  const coat = ctx.createLinearGradient(-24, 0, 24, 0);
  coat.addColorStop(0, PALETTE.tealDark);
  coat.addColorStop(0.45, PALETTE.teal);
  coat.addColorStop(1, '#123a3d');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-13, -108);
  ctx.lineTo(13, -108);
  ctx.lineTo(24, -48);
  ctx.lineTo(-24, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(-13, -108, 7, 60);
  ctx.fillStyle = PALETTE.gold;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(2, -96 + i * 14, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Belt.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-17, -66, 34, 6);
  // Arms: the front arm carries her lantern.
  const armSwing = walking ? Math.sin(walkPhase) * 7 : Math.sin(time * 1.6) * 1.5;
  ctx.strokeStyle = PALETTE.tealDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-11, -102);
  ctx.lineTo(-18 - armSwing, -64);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, -102);
  ctx.lineTo(22, -70);
  ctx.stroke();
  // Lantern with a warm heart.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -70);
  ctx.lineTo(24, -62);
  ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(16, -62, 16, 20);
  ctx.fillStyle = PALETTE.lampGlass;
  ctx.fillRect(19, -58, 10, 12);
  const glow = ctx.createRadialGradient(24, -52, 2, 24, -52, 44);
  glow.addColorStop(0, 'rgba(255,220,140,0.5)');
  glow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-22, -98, 92, 92);
  // Head: bobbed hair, a determined profile.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(2, -122, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2e1e';
  ctx.beginPath();
  ctx.arc(0, -126, 14, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-14, -126, 8, 22);
  ctx.fillStyle = '#26304a';
  ctx.beginPath();
  ctx.arc(9, -121, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // The red scarf, fluttering in the sea wind.
  const flutter = Math.sin(time * 5.2) * 3 + (walking ? Math.sin(walkPhase * 0.5) * 2 : 0);
  ctx.fillStyle = PALETTE.scarfRed;
  ctx.beginPath();
  ctx.moveTo(-10, -110);
  ctx.lineTo(12, -110);
  ctx.lineTo(10, -102);
  ctx.lineTo(-8, -102);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -106);
  ctx.quadraticCurveTo(-26, -100 + flutter, -34, -88 + flutter * 1.6);
  ctx.lineTo(-24, -84 + flutter);
  ctx.quadraticCurveTo(-16, -94, -6, -98);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBram(ctx, flags, time) {
  const x = 891;
  const y = 486;
  groundShadow(ctx, x, y, 74);
  // Blanket over his knees.
  ctx.fillStyle = '#31456b';
  ctx.beginPath();
  ctx.roundRect(x - 62, y - 64, 124, 66, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 62, y - 48);
  ctx.lineTo(x + 62, y - 48);
  ctx.stroke();
  // Cardigan and shoulders.
  const breathe = Math.sin(time * 1.1) * 1.6;
  ctx.fillStyle = '#5d4a36';
  ctx.beginPath();
  ctx.roundRect(x - 44, y - 138 + breathe * 0.3, 88, 84, 20);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 136);
  ctx.lineTo(x + 12, y - 136);
  ctx.lineTo(x, y - 104);
  ctx.closePath();
  ctx.fill();
  // Hands on the blanket.
  ctx.fillStyle = '#e0b48c';
  ctx.beginPath();
  ctx.ellipse(x - 26, y - 56, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 26, y - 56, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head, beard and spectacles (once he can see).
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(x, y - 158, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 150);
  ctx.quadraticCurveTo(x, y - 96, x + 22, y - 150);
  ctx.quadraticCurveTo(x, y - 134, x - 22, y - 150);
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.arc(x - 20, y - 172, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 20, y - 172, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#26304a';
  ctx.beginPath();
  ctx.arc(x - 8, y - 160, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 8, y - 160, 2.2, 0, Math.PI * 2);
  ctx.fill();
  if (flags.bramCanSee) {
    ctx.strokeStyle = '#d9c9a3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 9, y - 160, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 9, y - 160, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 161);
    ctx.lineTo(x + 2, y - 161);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 168);
    ctx.lineTo(x - 3, y - 165);
    ctx.moveTo(x + 15, y - 168);
    ctx.lineTo(x + 3, y - 165);
    ctx.stroke();
  }
  // The swollen knee, elevated on a stool with a cloth.
  ctx.fillStyle = '#3d2c20';
  ctx.fillRect(x - 92, y - 34, 44, 10);
  ctx.fillRect(x - 86, y - 24, 8, 24);
  ctx.fillRect(x - 62, y - 24, 8, 24);
  ctx.fillStyle = '#c9d4e2';
  ctx.beginPath();
  ctx.roundRect(x - 88, y - 46, 38, 14, 6);
  ctx.fill();
}

export function drawMiso(ctx, x, y, scale, time, following) {
  groundShadow(ctx, x, y, 30 * scale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const tailSway = Math.sin(time * 2.4) * 6;
  // Tail.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.quadraticCurveTo(-30, -22, -26 + tailSway, -38);
  ctx.stroke();
  // Body, sitting.
  ctx.fillStyle = '#34343e';
  ctx.beginPath();
  ctx.ellipse(0, -16, 20, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.ellipse(4, -10, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head and ears.
  ctx.fillStyle = '#34343e';
  ctx.beginPath();
  ctx.arc(8, -36, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-1, -44);
  ctx.lineTo(2, -54);
  ctx.lineTo(7, -45);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(13, -45);
  ctx.lineTo(18, -54);
  ctx.lineTo(20, -44);
  ctx.closePath();
  ctx.fill();
  // Eyes: slow, unimpressed blink.
  const blink = Math.sin(time * 0.7) > 0.96;
  ctx.fillStyle = '#ffd97a';
  if (blink) {
    ctx.fillRect(6, -37, 5, 1.6);
    ctx.fillRect(14, -37, 5, 1.6);
  } else {
    ctx.beginPath();
    ctx.arc(8, -36, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(16, -36, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (following) {
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.ellipse(16, -4, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawMailBoat(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#141a26';
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(46, 0);
  ctx.lineTo(34, 14);
  ctx.lineTo(-32, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-26, -16, 44, 16);
  ctx.fillRect(6, -30, 8, 16);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(-20, -12, 7, 7);
  ctx.fillRect(-8, -12, 7, 7);
  ctx.fillRect(4, -12, 7, 7);
  ctx.fillStyle = '#ff6e5e';
  ctx.beginPath();
  ctx.arc(-42, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(255,240,190,0.35)';
    ctx.fillRect(-30, 16, 62, 3);
  }
  ctx.restore();
}
