// The Last Lighthouse — the chapel: the fifth scene, painted by hand.
// Candlelit stone against the storm: an arched window with the rain
// coming sideways, the bell and its rope, Maren by the altar, the little
// chest under the window, and the brass signal mirror on the wall.
import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';

function archPath(ctx, x, y, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function candleFlame(ctx, x, y, t, seed) {
  const flick = Math.sin(t * 9 + seed) * 1.6 + Math.sin(t * 23 + seed * 2) * 0.8;
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath();
  ctx.ellipse(x + flick * 0.4, y - 8, 3.4, 7 + flick * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath();
  ctx.ellipse(x + flick * 0.4, y - 6, 1.6, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintRain(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(180, 200, 230, 0.55)';
  ctx.lineWidth = 1.4;
  const off = (t * 46) % 26;
  for (let i = -1; i < 10; i++) {
    const rx = x + 14 + i * 22 + off * 0.4;
    const ry = y + i * 24 + off;
    ctx.beginPath();
    ctx.moveTo(rx, ry - 16);
    ctx.lineTo(rx - 5, ry + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function paintMaren(ctx, state, t) {
  const x = 860;
  const sway = Math.sin(t * 1.1) * 1.5;
  // warm lantern glow at her feet
  const glow = ctx.createRadialGradient(x + 132, 556, 6, x + 132, 556, 74);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.34)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + 50, 470, 170, 170);
  // long skirt
  ctx.fillStyle = '#4a3a52';
  ctx.beginPath();
  ctx.moveTo(x + 34 + sway, 470);
  ctx.lineTo(x + 86 - sway, 470);
  ctx.lineTo(x + 98, 592);
  ctx.lineTo(x + 22, 592);
  ctx.closePath();
  ctx.fill();
  // shawl over her shoulders
  ctx.fillStyle = '#2e2a38';
  ctx.beginPath();
  ctx.moveTo(x + 30 + sway, 462);
  ctx.lineTo(x + 90 - sway, 462);
  ctx.lineTo(x + 96, 520);
  ctx.lineTo(x + 24, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a5e';
  ctx.fillRect(x + 28, 516, 64, 7);
  // head and grey bun
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(x + 60 + sway, 438, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath();
  ctx.arc(x + 60 + sway, 424, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath();
  ctx.arc(x + 60 + sway, 410, 8, 0, Math.PI * 2);
  ctx.fill();
  // her face, turned toward the sea window
  ctx.fillStyle = '#2c2416';
  ctx.beginPath();
  ctx.arc(x + 50 + sway, 436, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // arm reaching toward the bell rope
  ctx.strokeStyle = '#2e2a38';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 84, 478);
  ctx.lineTo(x + 108, 452);
  ctx.stroke();
  // the lantern in her other hand
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(x + 122, 528, 20, 30);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + 126, 534, 12, 18);
  ctx.strokeStyle = '#3a2f22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 132, 528, 8, Math.PI, 0);
  ctx.stroke();
}

function paintBell(ctx, state, t) {
  const f = state.flags;
  const since = state.now - (f.bellSwing || -10);
  const swing = since < 1.6 ? Math.sin(since * 9) * 0.22 * (1 - since / 1.6) : 0;
  ctx.save();
  ctx.translate(835, 96);
  ctx.rotate(swing);
  // bell: bronze, flared at the mouth
  const bronze = ctx.createLinearGradient(-34, 0, 34, 0);
  bronze.addColorStop(0, '#8a6a2f');
  bronze.addColorStop(0.5, '#d9b45e');
  bronze.addColorStop(1, '#8a6a2f');
  ctx.fillStyle = bronze;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(14, 52);
  ctx.quadraticCurveTo(30, 66, 34, 74);
  ctx.lineTo(-34, 74);
  ctx.quadraticCurveTo(-30, 66, -14, 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e5324';
  ctx.fillRect(-36, 72, 72, 7);
  // clapper
  ctx.fillStyle = '#4a3a1a';
  ctx.beginPath();
  ctx.arc(0, 84, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // rope, hanging from the bell down to Maren's hand height
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(835 + Math.sin(swing) * 40, 170);
  ctx.quadraticCurveTo(838, 300, 832, 398);
  ctx.stroke();
  ctx.fillStyle = '#a8895a';
  ctx.beginPath();
  ctx.arc(832, 402, 7, 0, Math.PI * 2);
  ctx.fill();
}

function paintChest(ctx, state) {
  const f = state.flags;
  const x = 170;
  const y = 480;
  // open lid leans back against the wall when the chest is open
  ctx.fillStyle = '#4a3220';
  if (f.chapelChestOpened) {
    ctx.save();
    ctx.translate(x + 95, y + 8);
    ctx.rotate(-0.5);
    ctx.fillRect(-95, -14, 190, 14);
    ctx.restore();
    if (!f.logbookTaken) {
      const glow = ctx.createRadialGradient(x + 95, y + 40, 4, x + 95, y + 40, 90);
      glow.addColorStop(0, 'rgba(255, 220, 140, 0.4)');
      glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x, y - 30, 190, 130);
    }
  } else {
    ctx.fillRect(x, y - 6, 190, 18);
  }
  // body, iron bands, and the keyhole
  const wood = ctx.createLinearGradient(x, y, x, y + 108);
  wood.addColorStop(0, '#6b4a2c');
  wood.addColorStop(1, '#4a3220');
  ctx.fillStyle = wood;
  ctx.fillRect(x, y + 8, 190, 100);
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(x + 26, y + 8, 10, 100);
  ctx.fillRect(x + 154, y + 8, 10, 100);
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(x + 95, y + 52, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.arc(x + 95, y + 52, 3, 0, Math.PI * 2);
  ctx.fill();
  if (!f.chapelChestOpened && !f.logbookTaken) {
    // the logbook waits inside: a leather corner shows through the gap
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(x + 60, y + 2, 70, 6);
  }
}

export function paintChapel(ctx, state, t) {
  const f = state.flags;
  // stone walls and wooden floor
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  wall.addColorStop(0, '#2a3348');
  wall.addColorStop(0.62, '#232c40');
  wall.addColorStop(0.63, '#3a2f26');
  wall.addColorStop(1, '#241d16');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // stone courses on the walls
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 460; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // floor planks
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  for (let y = GROUND_Y + 18; y < VIEW_H; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // a worn rug down the middle of the floor
  ctx.fillStyle = '#5e2f2f';
  ctx.fillRect(480, GROUND_Y + 8, 320, 104);
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 3;
  ctx.strokeRect(492, GROUND_Y + 16, 296, 88);
  // the arched window: storm light and sideways rain
  const flash = (t % 7) < 0.18 ? 0.16 : 0;
  const sky = ctx.createLinearGradient(280, 140, 490, 350);
  sky.addColorStop(0, '#5a6a88');
  sky.addColorStop(1, '#232c40');
  archPath(ctx, 280, 140, 210, 210);
  ctx.fillStyle = sky;
  ctx.fill();
  paintRain(ctx, 280, 140, 210, 210, t);
  if (flash > 0) {
    ctx.fillStyle = `rgba(230, 238, 255, ${flash})`;
    archPath(ctx, 280, 140, 210, 210);
    ctx.fill();
  }
  // window leading: one bar across, one down
  ctx.strokeStyle = '#1a2233';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(280, 245);
  ctx.lineTo(490, 245);
  ctx.moveTo(385, 140);
  ctx.lineTo(385, 350);
  ctx.stroke();
  archPath(ctx, 280, 140, 210, 210);
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 10;
  ctx.stroke();
  // the signal mirror on the wall, brass-framed
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.ellipse(605, 285, 68, 78, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!f.mirrorTaken) {
    const glass = ctx.createLinearGradient(545, 215, 665, 355);
    glass.addColorStop(0, '#7d8478');
    glass.addColorStop(0.5, '#5d6358');
    glass.addColorStop(1, '#3f443c');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(605, 285, 58, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 230, 220, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(575, 250);
    ctx.lineTo(600, 320);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#232c40';
    ctx.beginPath();
    ctx.ellipse(605, 285, 58, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath();
    ctx.arc(605, 285, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // the altar, right: cloth, candles, and a brass bowl
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(1060, 480, 150, 116);
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(1052, 480);
  ctx.lineTo(1218, 480);
  ctx.lineTo(1218, 540);
  ctx.lineTo(1052, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.ellipse(1135, 470, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2ead2';
  ctx.fillRect(1088, 432, 9, 40);
  ctx.fillRect(1172, 432, 9, 40);
  candleFlame(ctx, 1092, 432, t, 1);
  candleFlame(ctx, 1176, 432, t, 4);
  // wall sconces, left and right of the mirror
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(498, 330, 8, 26);
  ctx.fillRect(704, 330, 8, 26);
  candleFlame(ctx, 502, 330, t, 2);
  candleFlame(ctx, 708, 330, t, 6);
  // the bell and its rope
  paintBell(ctx, state, t);
  // the little chest under the window
  paintChest(ctx, state);
  // the door back down to the cliff, bottom-left
  ctx.fillStyle = '#3a2a1a';
  archPath(ctx, 36, 470, 92, 126);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(82, 480);
  ctx.lineTo(82, 596);
  ctx.stroke();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(112, 540, 5, 0, Math.PI * 2);
  ctx.fill();
  // Old Maren, by the bell rope
  paintMaren(ctx, state, t);
}

/** Draw one chapel item's icon in a size×size box at (x, y). True when drawn. */
export function drawChapelItemIcon(ctx, id, x, y, size) {
  const s = size / 62;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'chapelKey') {
    ctx.strokeStyle = '#c9a44a';
    ctx.fillStyle = '#c9a44a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(20, 20, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(27, 27);
    ctx.lineTo(48, 48);
    ctx.stroke();
    ctx.fillRect(42, 42, 4, 10);
    ctx.fillRect(48, 46, 8, 4);
    ctx.restore();
    return true;
  }
  if (id === 'logbook') {
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(12, 8, 38, 46);
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(16, 12, 30, 38);
    ctx.strokeStyle = '#5e2f2f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 8);
    ctx.lineTo(12, 54);
    ctx.stroke();
    ctx.strokeStyle = '#8a8a7a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(20, 20 + i * 7);
      ctx.lineTo(42, 20 + i * 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9a44a';
    ctx.fillRect(46, 26, 6, 10);
    ctx.restore();
    return true;
  }
  if (id === 'mirror') {
    ctx.strokeStyle = '#c9a44a';
    ctx.fillStyle = '#c9a44a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(31, 24, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#aab4ac';
    ctx.beginPath();
    ctx.arc(31, 24, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(25, 18);
    ctx.lineTo(30, 30);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(28, 39, 6, 16);
    ctx.restore();
    return true;
  }
  ctx.restore();
  return false;
}
