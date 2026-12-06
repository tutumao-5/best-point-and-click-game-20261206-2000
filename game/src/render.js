// The Last Lighthouse — render: every picture the game shows is painted
// here, in plain canvas calls. No images, no fonts, no network: the art is
// the code. One renderer draws the title, the three scenes, the HUD, the
// inventory strip, the dialogue box, and the win / lose screens.
import { VIEW_W, VIEW_H, PALETTE, TITLE, SUBTITLE } from './config.js';
import { ITEMS, visibleHotspots, LOSE_TEXT, OBJECTIVE, SCENE_NAMES } from './story.js';
import { currentLine } from './dialogue.js';
import { slotRect } from './input.js';

const P = PALETTE;

// A fixed starfield, so the night sky is the same every run.
const STARS = (() => {
  let seed = 1234567;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 46 }, () => ({ x: next() * VIEW_W, y: next() * 380, r: 0.6 + next() * 1.5, a: 0.3 + next() * 0.7 }));
})();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---- characters, drawn by silhouette so they read at a glance ----

function drawWren(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t * 11) * 2.5 : Math.sin(t * 2) * 0.8;
  const yy = y + bob;
  ctx.save();
  ctx.translate(x, yy);
  ctx.scale(facing, 1);
  // cloak
  ctx.fillStyle = P.wrenCloak;
  ctx.beginPath();
  ctx.moveTo(-13, -52);
  ctx.quadraticCurveTo(-17, -20, -20, 0);
  ctx.lineTo(20, 0);
  ctx.quadraticCurveTo(17, -20, 13, -52);
  ctx.quadraticCurveTo(0, -60, -13, -52);
  ctx.closePath();
  ctx.fill();
  // cloak hem trim
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-19, -4);
  ctx.lineTo(19, -4);
  ctx.stroke();
  // hood + face shadow
  ctx.fillStyle = P.wrenHood;
  ctx.beginPath();
  ctx.arc(0, -58, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(3, -57, 7.5, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.fill();
  // little lantern in the front hand, with its glow
  const glow = ctx.createRadialGradient(24, -30, 2, 24, -30, 26);
  glow.addColorStop(0, 'rgba(232,182,76,0.55)');
  glow.addColorStop(1, 'rgba(232,182,76,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(24, -30, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(20, -38, 9, 16);
  ctx.fillStyle = P.gold;
  ctx.fillRect(21.5, -35, 6, 10);
  ctx.restore();
}

function drawKeeper(ctx, x, y, t) {
  const sway = Math.sin(t * 1.4) * 1.2;
  ctx.save();
  ctx.translate(x + sway, y);
  // coat
  ctx.fillStyle = P.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-20, -96);
  ctx.quadraticCurveTo(-26, -40, -28, 0);
  ctx.lineTo(28, 0);
  ctx.quadraticCurveTo(26, -40, 20, -96);
  ctx.quadraticCurveTo(0, -106, -20, -96);
  ctx.closePath();
  ctx.fill();
  // belt
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(-26, -42, 52, 6);
  // beard
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(-9, -78);
  ctx.lineTo(9, -78);
  ctx.lineTo(0, -58);
  ctx.closePath();
  ctx.fill();
  // head + hat
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(0, -102, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c14';
  ctx.beginPath();
  ctx.moveTo(-16, -108);
  ctx.lineTo(16, -108);
  ctx.lineTo(10, -122);
  ctx.lineTo(-10, -122);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-20, -110, 40, 4);
  // walking stick
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -96);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.restore();
}

function drawGull(ctx, x, y, t) {
  const peck = Math.max(0, Math.sin(t * 2.2)) * 4;
  ctx.save();
  ctx.translate(x, y + peck * 0.3);
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9ccd2';
  ctx.beginPath();
  ctx.ellipse(-4, -6, 16, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.arc(18, -14 + peck, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e08a2e';
  ctx.beginPath();
  ctx.moveTo(25, -15 + peck);
  ctx.lineTo(34, -12 + peck);
  ctx.lineTo(25, -10 + peck);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(20, -16 + peck, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- item icons, drawn the same in the world and in the inventory ----

export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 62;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  switch (id) {
    case 'fish': {
      ctx.fillStyle = '#9fb8c8';
      ctx.beginPath();
      ctx.ellipse(31, 32, 20, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(48, 32);
      ctx.lineTo(60, 22);
      ctx.lineTo(60, 42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath();
      ctx.arc(18, 29, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5d7d90';
      ctx.beginPath();
      ctx.moveTo(28, 24);
      ctx.quadraticCurveTo(34, 32, 28, 40);
      ctx.stroke();
      break;
    }
    case 'key': {
      ctx.strokeStyle = P.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(22, 24, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(30, 32);
      ctx.lineTo(50, 52);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(44, 46);
      ctx.lineTo(50, 40);
      ctx.moveTo(48, 50);
      ctx.lineTo(54, 44);
      ctx.stroke();
      break;
    }
    case 'matches': {
      ctx.fillStyle = '#7a3b2e';
      rr(ctx, 10, 22, 42, 26, 3);
      ctx.fill();
      ctx.fillStyle = P.parchment;
      ctx.fillRect(14, 28, 34, 14);
      ctx.strokeStyle = '#c8a86a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, 52);
      ctx.lineTo(30, 34);
      ctx.moveTo(34, 52);
      ctx.lineTo(42, 32);
      ctx.stroke();
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(30, 32, 3.4, 0, Math.PI * 2);
      ctx.arc(42, 30, 3.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'oil': {
      ctx.fillStyle = '#3f5a3a';
      rr(ctx, 14, 26, 30, 28, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(40, 32);
      ctx.lineTo(54, 20);
      ctx.lineTo(58, 24);
      ctx.lineTo(44, 38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2c4028';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(29, 24, 9, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = P.gold;
      ctx.beginPath();
      ctx.arc(29, 40, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'rag': {
      ctx.fillStyle = '#bcd3e8';
      ctx.beginPath();
      ctx.moveTo(12, 24);
      ctx.quadraticCurveTo(24, 18, 34, 24);
      ctx.quadraticCurveTo(46, 20, 50, 30);
      ctx.quadraticCurveTo(52, 42, 44, 48);
      ctx.quadraticCurveTo(30, 54, 18, 48);
      ctx.quadraticCurveTo(10, 40, 12, 24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7fa3c4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, 32);
      ctx.lineTo(46, 32);
      ctx.moveTo(18, 42);
      ctx.lineTo(44, 42);
      ctx.stroke();
      break;
    }
    case 'crowbar': {
      ctx.strokeStyle = '#4a4a52';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(14, 50);
      ctx.lineTo(46, 18);
      ctx.quadraticCurveTo(52, 12, 50, 20);
      ctx.stroke();
      ctx.strokeStyle = '#6a6a72';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, 48);
      ctx.lineTo(44, 20);
      ctx.stroke();
      break;
    }
    default: break;
  }
  ctx.restore();
}

// ---- weather and sea ----

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(180,200,230,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const x = (i * 97.3 + t * 260) % (VIEW_W + 40) - 20;
    const y = (i * 173.7 + t * 620) % VIEW_H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 16);
  }
  ctx.stroke();
}

function drawSea(ctx, y0, y1, t, shipX) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, P.seaLight);
  g.addColorStop(1, P.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, VIEW_W, y1 - y0);
  ctx.strokeStyle = 'rgba(200,220,240,0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const yy = y0 + 18 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const w = Math.sin(x * 0.02 + t * 1.6 + row * 2.1) * 5;
      if (x === 0) ctx.moveTo(x, yy + w);
      else ctx.lineTo(x, yy + w);
    }
    ctx.stroke();
  }
  // the Mary Anning, fighting the swell
  const bob = Math.sin(t * 1.1) * 4;
  const tilt = Math.sin(t * 0.9) * 0.05;
  ctx.save();
  ctx.translate(shipX, y0 + 42 + bob);
  ctx.rotate(tilt);
  ctx.fillStyle = '#10141f';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(38, 14);
  ctx.lineTo(-38, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-8, -26, 16, 26);
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(-30, -6, 3.4, 0, Math.PI * 2);
  ctx.arc(26, -6, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLighthouseTower(ctx, lit, t) {
  // tapered tower
  const g = ctx.createLinearGradient(820, 0, 1000, 0);
  g.addColorStop(0, '#7d838f');
  g.addColorStop(0.5, '#9aa0ab');
  g.addColorStop(1, '#6a707c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(848, 596);
  ctx.lineTo(872, 150);
  ctx.lineTo(948, 150);
  ctx.lineTo(972, 596);
  ctx.closePath();
  ctx.fill();
  // stone bands
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (const y of [260, 380, 500]) ctx.fillRect(856, y, 108, 8);
  // gallery + lamp room
  ctx.fillStyle = '#3c414d';
  ctx.fillRect(856, 128, 108, 24);
  ctx.fillStyle = lit ? '#ffe9a8' : '#20242e';
  ctx.fillRect(872, 92, 76, 38);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(872, 92, 76, 38);
  ctx.beginPath();
  ctx.moveTo(872, 92);
  ctx.lineTo(872, 128);
  ctx.moveTo(910, 92);
  ctx.lineTo(910, 128);
  ctx.moveTo(948, 92);
  ctx.lineTo(948, 128);
  ctx.stroke();
  // roof
  ctx.fillStyle = '#8a2f24';
  ctx.beginPath();
  ctx.moveTo(864, 92);
  ctx.lineTo(910, 58);
  ctx.lineTo(956, 92);
  ctx.closePath();
  ctx.fill();
  // the beam, sweeping when lit
  if (lit) {
    const ang = Math.sin(t * 0.7) * 0.5;
    ctx.save();
    ctx.translate(910, 110);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-560, -70);
    ctx.lineTo(-560, 70);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(910, 110, 4, 910, 110, 130);
    glow.addColorStop(0, 'rgba(255,233,168,0.65)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(910, 110, 130, 0, Math.PI * 2);
    ctx.fill();
  }
  // door at the base, warm light seeping round it
  ctx.fillStyle = '#4a3220';
  rr(ctx, 878, 470, 64, 126, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,182,76,0.5)';
  ctx.fillRect(878, 470, 3, 126);
  ctx.fillRect(939, 470, 3, 126);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(930, 536, 4, 0, Math.PI * 2);
  ctx.fill();
}

// ---- the three scenes ----

function paintCliff(ctx, state, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, P.nightTop);
  sky.addColorStop(0.7, P.nightMid);
  sky.addColorStop(1, P.nightLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 470);
  for (const s of STARS) {
    ctx.fillStyle = `rgba(240,240,255,${s.a * (0.7 + 0.3 * Math.sin(t * 2 + s.x))})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  const moonGlow = ctx.createRadialGradient(1060, 92, 8, 1060, 92, 90);
  moonGlow.addColorStop(0, 'rgba(244,234,208,0.5)');
  moonGlow.addColorStop(1, 'rgba(244,234,208,0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(1060, 92, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.moon;
  ctx.beginPath();
  ctx.arc(1060, 92, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.arc(1050, 84, 7, 0, Math.PI * 2);
  ctx.arc(1072, 100, 5, 0, Math.PI * 2);
  ctx.fill();

  drawSea(ctx, 440, 600, t, 1000);
  // cliff ground + path
  ctx.fillStyle = P.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(VIEW_W, 600);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.cliffTop;
  ctx.fillRect(0, 596, VIEW_W, 10);
  ctx.fillStyle = '#454b5a';
  ctx.beginPath();
  ctx.moveTo(700, 606);
  ctx.quadraticCurveTo(880, 640, 910, 720);
  ctx.lineTo(790, 720);
  ctx.quadraticCurveTo(760, 650, 620, 606);
  ctx.closePath();
  ctx.fill();

  drawLighthouseTower(ctx, state.flags.lampLit, t);

  // notice board
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(628, 470, 8, 60);
  ctx.fillRect(692, 470, 8, 60);
  ctx.fillStyle = P.wood;
  rr(ctx, 616, 372, 96, 102, 4);
  ctx.fill();
  ctx.fillStyle = P.parchment;
  ctx.fillRect(628, 384, 72, 78);
  ctx.strokeStyle = '#5d4a2a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(634, 394 + i * 12);
    ctx.lineTo(694, 394 + i * 12);
    ctx.stroke();
  }

  // broken lantern post, leaning
  ctx.save();
  ctx.translate(1118, 480);
  ctx.rotate(0.22);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(-7, -84, 14, 90);
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(-12, -96, 24, 18);
  ctx.fillStyle = 'rgba(232,182,76,0.25)';
  ctx.fillRect(-9, -92, 18, 10);
  ctx.restore();

  // bucket with the fish (before it is taken)
  if (!state.flags.fishTaken) {
    ctx.fillStyle = '#5d4028';
    ctx.beginPath();
    ctx.moveTo(158, 540);
    ctx.lineTo(242, 540);
    ctx.lineTo(232, 600);
    ctx.lineTo(168, 600);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2812';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(160, 560);
    ctx.lineTo(240, 560);
    ctx.stroke();
    drawItemIcon(ctx, 'fish', 168, 500, 62);
  }

  // the gull on its post
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(452, 330, 10, 60);
  ctx.fillStyle = P.wood;
  ctx.fillRect(440, 322, 34, 10);
  drawGull(ctx, 457, 312, t);

  // the dropped key, glinting
  if (state.flags.gullFed && !state.flags.keyTaken) {
    const glint = 0.6 + 0.4 * Math.sin(t * 5);
    ctx.globalAlpha = glint;
    drawItemIcon(ctx, 'key', 418, 540, 62);
    ctx.globalAlpha = 1;
  }
  drawRain(ctx, t);
}

function paintHall(ctx, state, t) {
  const wall = ctx.createLinearGradient(0, 46, 0, 596);
  wall.addColorStop(0, '#6b5b45');
  wall.addColorStop(1, '#4e4136');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 46, VIEW_W, 550);
  // wall panels, faint
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 2;
  for (let x = 240; x < VIEW_W; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x, 80);
    ctx.lineTo(x, 520);
    ctx.stroke();
  }
  // stone wainscot + beams
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(0, 520, VIEW_W, 76);
  ctx.fillStyle = P.stone;
  for (let x = 0; x < VIEW_W; x += 90) ctx.fillRect(x, 520, 4, 76);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(0, 46, VIEW_W, 16);
  ctx.fillRect(0, 300, VIEW_W, 12);
  // arched window: the storm outside
  ctx.fillStyle = '#0d1f33';
  ctx.beginPath();
  ctx.moveTo(720, 250);
  ctx.lineTo(720, 150);
  ctx.quadraticCurveTo(775, 100, 830, 150);
  ctx.lineTo(830, 250);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(720, 250);
  ctx.lineTo(720, 150);
  ctx.quadraticCurveTo(775, 100, 830, 150);
  ctx.lineTo(830, 250);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,220,240,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const yy = 190 + i * 22;
    ctx.beginPath();
    for (let x = 720; x <= 830; x += 12) ctx.lineTo(x, yy + Math.sin(x * 0.09 + t * 1.6 + i) * 4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(720, 250);
  ctx.lineTo(720, 150);
  ctx.quadraticCurveTo(775, 100, 830, 150);
  ctx.lineTo(830, 250);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(775, 110);
  ctx.lineTo(775, 250);
  ctx.stroke();
  // hanging oil lantern, warm and swaying
  const sway = Math.sin(t * 1.1) * 4;
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 62);
  ctx.lineTo(640 + sway, 128);
  ctx.stroke();
  const lg = ctx.createRadialGradient(640 + sway, 150, 4, 640 + sway, 150, 130);
  lg.addColorStop(0, 'rgba(255,190,90,0.4)');
  lg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(640 + sway, 150, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(632 + sway, 132, 16, 34);
  ctx.fillStyle = P.gold;
  ctx.fillRect(635 + sway, 138, 10, 22);
  // rug on the floor, just above the inventory strip
  ctx.fillStyle = '#6e2f26';
  ctx.beginPath();
  ctx.ellipse(640, 616, 280, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 616, 240, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  // fireplace glow, left
  const fire = ctx.createRadialGradient(140, 480, 10, 140, 480, 190);
  fire.addColorStop(0, 'rgba(255,150,50,0.4)');
  fire.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = fire;
  ctx.fillRect(0, 280, 340, 320);
  ctx.fillStyle = '#4a4a4a';
  rr(ctx, 60, 380, 170, 216, 6);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(90, 450, 110, 146);
  const flame = 0.7 + 0.3 * Math.sin(t * 9);
  ctx.fillStyle = `rgba(255,${140 + Math.floor(40 * flame)},40,${0.75 * flame})`;
  ctx.beginPath();
  ctx.moveTo(120, 540);
  ctx.quadraticCurveTo(130, 490, 145, 470);
  ctx.quadraticCurveTo(160, 500, 168, 540);
  ctx.closePath();
  ctx.fill();

  // exit door, far left
  ctx.fillStyle = P.woodDark;
  rr(ctx, 38, 478, 84, 118, 6);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(108, 538, 4, 0, Math.PI * 2);
  ctx.fill();

  // rag on its hook
  if (!state.flags.ragTaken) drawItemIcon(ctx, 'rag', 148, 326, 62);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(176, 318, 6, 12);

  // Keeper Bram, by the stairs
  drawKeeper(ctx, 327, 590, t);

  // table with the matches
  ctx.fillStyle = P.wood;
  ctx.fillRect(520, 500, 130, 12);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(530, 512, 10, 84);
  ctx.fillRect(630, 512, 10, 84);
  if (!state.flags.matchesTaken) drawItemIcon(ctx, 'matches', 536, 448, 62);

  // shelf with the oil can
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(780, 390, 120, 10);
  ctx.fillStyle = P.wood;
  ctx.fillRect(780, 330, 8, 60);
  ctx.fillRect(892, 330, 8, 60);
  if (!state.flags.oilTaken) drawItemIcon(ctx, 'oil', 798, 326, 62);

  // toolbox
  if (!state.flags.crowbarTaken) {
    ctx.fillStyle = '#5d2e24';
    rr(ctx, 976, 516, 96, 74, 6);
    ctx.fill();
    ctx.fillStyle = P.brass;
    ctx.fillRect(1012, 542, 24, 12);
  }

  // stairs: a solid wedge, with steps on top — and the fallen beam across them
  ctx.fillStyle = '#3a2c1e';
  ctx.beginPath();
  ctx.moveTo(1058, 596);
  ctx.lineTo(1178, 596);
  ctx.lineTo(1178, 296);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.woodDark;
  for (let i = 0; i < 5; i++) ctx.fillRect(1062 + i * 4, 560 - i * 52, 110 - i * 4, 12);
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(1062, 300, 8, 260);
  if (!state.flags.beamCleared) {
    ctx.save();
    ctx.translate(1114, 400);
    ctx.rotate(0.5);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-90, -12, 180, 24);
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-90, -12, 180, 6);
    ctx.restore();
  } else {
    // light from the lamp room spills down the open stairs
    const spill = ctx.createLinearGradient(1062, 296, 1062, 560);
    spill.addColorStop(0, 'rgba(255,220,140,0.35)');
    spill.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = spill;
    ctx.fillRect(1062, 296, 112, 264);
  }
}

function paintLamp(ctx, state, t) {
  const wall = ctx.createLinearGradient(0, 46, 0, 596);
  wall.addColorStop(0, '#3d4a63');
  wall.addColorStop(1, '#232c40');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 46, VIEW_W, 550);
  // round-room ribs
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 10;
  for (const x of [300, 640, 980]) {
    ctx.beginPath();
    ctx.moveTo(x, 46);
    ctx.lineTo(x, 596);
    ctx.stroke();
  }
  // floor
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(0, 596, VIEW_W, 124);
  ctx.fillStyle = '#3a342c';
  for (let x = 0; x < VIEW_W; x += 80) ctx.fillRect(x, 596, 3, 124);

  // window: the storm and the ship (the sea is clipped to the window)
  ctx.fillStyle = '#0d1f33';
  rr(ctx, 146, 216, 136, 168, 8);
  ctx.fill();
  ctx.save();
  rr(ctx, 146, 216, 136, 168, 8);
  ctx.clip();
  drawSea(ctx, 250, 384, t, 214);
  ctx.fillStyle = 'rgba(13,31,51,0.4)';
  ctx.fillRect(146, 216, 136, 40);
  ctx.restore();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(146, 216, 136, 168);
  ctx.beginPath();
  ctx.moveTo(214, 216);
  ctx.lineTo(214, 384);
  ctx.stroke();

  // stairs down, far left
  ctx.fillStyle = P.woodDark;
  rr(ctx, 38, 498, 84, 112, 6);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(108, 556, 4, 0, Math.PI * 2);
  ctx.fill();

  // logbook desk
  ctx.fillStyle = P.wood;
  ctx.fillRect(940, 540, 110, 10);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(950, 550, 9, 46);
  ctx.fillRect(1030, 550, 9, 46);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(995, 528);
  ctx.rotate(-0.06);
  ctx.fillRect(-26, -14, 52, 28);
  ctx.strokeStyle = '#5d4a2a';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-20, -7 + i * 8);
    ctx.lineTo(20, -7 + i * 8);
    ctx.stroke();
  }
  ctx.restore();

  // the great lens
  const lit = state.flags.lampLit;
  const cx = 640;
  const cy = 264;
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fill();
  const lensG = ctx.createRadialGradient(cx - 20, cy - 24, 8, cx, cy, 76);
  if (lit) {
    lensG.addColorStop(0, '#fff6cf');
    lensG.addColorStop(0.6, '#ffe9a8');
    lensG.addColorStop(1, '#d9a441');
  } else if (state.flags.lensClean) {
    lensG.addColorStop(0, '#cfe0ee');
    lensG.addColorStop(0.6, '#8fa8c0');
    lensG.addColorStop(1, '#5d7488');
  } else {
    lensG.addColorStop(0, '#7d7468');
    lensG.addColorStop(0.6, '#5d564a');
    lensG.addColorStop(1, '#3f3a32');
  }
  ctx.fillStyle = lensG;
  ctx.beginPath();
  ctx.arc(cx, cy, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (const r of [58, 40, 22]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!state.flags.lensClean && !lit) {
    ctx.fillStyle = 'rgba(40,36,28,0.35)';
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 12, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    glow.addColorStop(0, 'rgba(255,233,168,0.55)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 260, 0, Math.PI * 2);
    ctx.fill();
  }

  // the lamp itself, under the lens
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(616, 486, 48, 14);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(608, 486);
  ctx.lineTo(672, 486);
  ctx.lineTo(660, 420);
  ctx.lineTo(620, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.flags.lampOiled || lit ? '#8a6a2a' : '#3a3226';
  ctx.fillRect(622, 428, 36, 50);
  // the flame
  if (lit) {
    const fl = 0.8 + 0.2 * Math.sin(t * 10);
    const fg = ctx.createRadialGradient(640, 408, 2, 640, 408, 34);
    fg.addColorStop(0, 'rgba(255,240,180,0.95)');
    fg.addColorStop(0.5, 'rgba(255,180,60,0.7)');
    fg.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(640, 408, 34 * fl, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.flags.lampOiled) {
    ctx.fillStyle = '#c8b890';
    ctx.fillRect(638, 404, 4, 16);
  }
  drawRain(ctx, t);
}

// ---- HUD, inventory, dialogue ----

function paintHUD(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,24,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 46);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(SCENE_NAMES[state.scene], 16, 30);
  ctx.fillStyle = 'rgba(239,227,194,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(OBJECTIVE, VIEW_W / 2, 29);
  const low = state.timeLeft < 60;
  ctx.fillStyle = low ? '#ff6b5e' : P.parchment;
  ctx.font = `bold 19px Georgia, serif`;
  ctx.textAlign = 'right';
  ctx.fillText(`Ship in ${fmtTime(state.timeLeft)}`, VIEW_W - 16, 30);
  ctx.fillStyle = 'rgba(239,227,194,0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('M mute', VIEW_W - 150, 29);
}

function paintInventory(ctx, state, input) {
  ctx.fillStyle = '#241c12';
  ctx.fillRect(0, VIEW_H - 86, VIEW_W, 86);
  ctx.fillStyle = '#3a2c18';
  ctx.fillRect(0, VIEW_H - 86, VIEW_W, 3);
  text(ctx, 'Inventory', 16, VIEW_H - 52, 'italic 14px Georgia, serif', 'rgba(239,227,194,0.6)');
  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === id;
    const hovered = input?.hover?.kind === 'item' && input.hover.id === id;
    ctx.fillStyle = selected ? '#4a3a1c' : hovered ? '#33291a' : '#171208';
    rr(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : 'rgba(232,182,76,0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.stroke();
    drawItemIcon(ctx, id, r.x, r.y, 62);
  });
  // the armed item's name, so a use is never a guess — set after the slots,
  // which can hold six items and end at x 438
  const right = state.selectedItem
    ? `Using: ${ITEMS[state.selectedItem].name} — click something to use it on (Esc to put it down)`
    : state.inventory.length === 0
      ? 'Click things in the world to pick them up.'
      : 'Click an item, then click something in the world to use it.';
  text(ctx, right, 460, VIEW_H - 52, '15px Georgia, serif', 'rgba(239,227,194,0.85)');
  const count = state.inventory.length;
  text(ctx, `${count} item${count === 1 ? '' : 's'}`, VIEW_W - 16, VIEW_H - 52, '14px Georgia, serif', 'rgba(239,227,194,0.6)', 'right');
}

function paintDialogue(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  // The dialogue sits just under the HUD, so the scene — Wren, Bram, the
  // room itself — stays visible below it while someone is talking.
  ctx.fillStyle = 'rgba(10,8,4,0.72)';
  ctx.fillRect(0, 46, VIEW_W, 130);
  ctx.fillStyle = '#efe3c2';
  rr(ctx, 90, 56, 1100, 112, 10);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, 90, 56, 1100, 112, 10);
  ctx.stroke();
  text(ctx, line.speaker, 116, 86, 'bold 17px Georgia, serif', '#8a6a2a');
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = P.ink;
  const lines = wrapText(ctx, line.text, 1040);
  lines.forEach((l, i) => ctx.fillText(l, 116, 118 + i * 26));
  text(ctx, 'click to continue ▸', 1164, 156, 'italic 14px Georgia, serif', '#8a6a2a', 'right');
}

function paintMessage(ctx, state) {
  if (!state.message || state.now > state.messageUntil) return;
  ctx.font = '17px Georgia, serif';
  const w = ctx.measureText(state.message).width + 36;
  ctx.fillStyle = 'rgba(8,12,24,0.85)';
  rr(ctx, (VIEW_W - w) / 2, 600, w, 32, 16);
  ctx.fill();
  text(ctx, state.message, VIEW_W / 2, 622, '17px Georgia, serif', P.parchment, 'center');
}

function paintHotspots(ctx, state, input, t) {
  for (const h of visibleHotspots(state)) {
    const [x, y, w, hh] = h.rect;
    const cx = x + w / 2;
    const cy = y - 6;
    // a small glint, so a hotspot looks usable before you hover it
    const a = 0.45 + 0.3 * Math.sin(t * 3 + x);
    ctx.fillStyle = `rgba(232,182,76,${a})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 2.5, cy - 2.5);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx + 2.5, cy + 2.5);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx - 2.5, cy + 2.5);
    ctx.lineTo(cx - 8, cy);
    ctx.lineTo(cx - 2.5, cy - 2.5);
    ctx.closePath();
    ctx.fill();
    if (input?.hover?.kind === 'hotspot' && input.hover.hotspot.id === h.id) {
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 2.5;
      rr(ctx, x - 4, y - 4, w + 8, hh + 8, 8);
      ctx.stroke();
    }
  }
}

function paintTooltip(ctx, state, input) {
  if (!input?.hover || state.screen !== 'play') return;
  const { mouse } = input;
  let label = null;
  if (input.hover.kind === 'hotspot') {
    label = state.selectedItem
      ? `Use ${ITEMS[state.selectedItem].name} on: ${input.hover.hotspot.verb}`
      : input.hover.hotspot.verb;
  } else if (input.hover.kind === 'item') {
    label = ITEMS[input.hover.id].name;
  } else return;
  ctx.font = '15px Georgia, serif';
  const w = ctx.measureText(label).width + 22;
  const x = Math.max(8, Math.min(VIEW_W - w - 8, mouse.x + 14));
  const y = Math.max(54, mouse.y - 34);
  ctx.fillStyle = 'rgba(8,12,24,0.92)';
  rr(ctx, x, y, w, 28, 14);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1;
  rr(ctx, x, y, w, 28, 14);
  ctx.stroke();
  text(ctx, label, x + 11, y + 19, '15px Georgia, serif', P.parchment);
}

// ---- screens ----

function paintTitle(ctx, state, t) {
  paintCliff(ctx, { ...state, flags: { ...state.flags, lampLit: true } }, t);
  ctx.fillStyle = 'rgba(6,10,22,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, TITLE, VIEW_W / 2, 250, 'bold 72px Georgia, serif', P.parchment, 'center');
  ctx.fillStyle = P.gold;
  ctx.fillRect(VIEW_W / 2 - 140, 272, 280, 2);
  text(ctx, SUBTITLE, VIEW_W / 2, 312, 'italic 24px Georgia, serif', '#d8cdb2', 'center');
  text(ctx, 'The lamp has gone dark. A ship is coming in through the storm.', VIEW_W / 2, 380, '19px Georgia, serif', P.parchment, 'center');
  text(ctx, 'Find the oil. Clean the lens. Light the lamp — before the ship reaches the rocks.', VIEW_W / 2, 410, '19px Georgia, serif', P.parchment, 'center');
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  text(ctx, 'Click to begin', VIEW_W / 2, 545, `bold 26px Georgia, serif`, `rgba(232,182,76,${pulse})`, 'center');
  text(ctx, 'Click to walk and to use things · Click an item, then click the world · M mutes the storm', VIEW_W / 2, 660, '15px Georgia, serif', 'rgba(239,227,194,0.7)', 'center');
}

function paintEnd(ctx, state, won, t) {
  if (won) paintLamp(ctx, state, t);
  else {
    ctx.fillStyle = '#0a1226';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawSea(ctx, 300, 620, t, 700);
    drawRain(ctx, t);
  }
  ctx.fillStyle = 'rgba(6,10,22,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, won ? 'THE LIGHT IS LIT' : 'THE SHIP IS LOST', VIEW_W / 2, 220, 'bold 56px Georgia, serif', won ? P.gold : '#ff6b5e', 'center');
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = P.parchment;
  const lines = won
    ? wrapText(ctx, 'The lamp catches — gold light sweeps the sea. Out on the water, the Mary Anning turns away from the rocks. Grey Gull Lighthouse is lit again.', 900)
    : wrapText(ctx, LOSE_TEXT, 900);
  lines.forEach((l, i) => {
    ctx.textAlign = 'center';
    ctx.fillText(l, VIEW_W / 2, 300 + i * 30);
  });
  if (won) {
    text(ctx, `Score: ${state.score}   ·   Time to spare: ${fmtTime(state.timeLeft)}   ·   Best: ${state.best}`, VIEW_W / 2, 420, '20px Georgia, serif', P.gold, 'center');
  }
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  text(ctx, won ? 'Click to play again' : 'Click to try again', VIEW_W / 2, 560, `bold 24px Georgia, serif`, `rgba(232,182,76,${pulse})`, 'center');
}

// ---- the renderer ----

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, input) {
      const t = state.now;
      const rect = canvas.getBoundingClientRect();
      // The bitmap must match the displayed size: a canvas with no width /
      // height attributes is 300x150 and would crop the whole scene.
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H) * dpr;
      const ox = (w - VIEW_W * scale) / 2;
      const oy = (h - VIEW_H * scale) / 2;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#060a16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

      if (state.screen === 'title') {
        paintTitle(ctx, state, t);
        return;
      }
      if (state.screen === 'win') {
        paintEnd(ctx, state, true, t);
        return;
      }
      if (state.screen === 'lose') {
        paintEnd(ctx, state, false, t);
        return;
      }
      if (state.scene === 'cliff') paintCliff(ctx, state, t);
      else if (state.scene === 'hall') paintHall(ctx, state, t);
      else paintLamp(ctx, state, t);

      paintHotspots(ctx, state, input, t);
      drawWren(ctx, state.x, state.y, state.facing, state.walking, t);
      paintHUD(ctx, state);
      paintInventory(ctx, state, input);
      paintDialogue(ctx, state);
      paintMessage(ctx, state);
      paintTooltip(ctx, state, input);
    },
  };
}
