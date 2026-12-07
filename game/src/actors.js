// The Last Lighthouse — actors: the people, the gull and the things Wren
// carries. Every figure is drawn by silhouette so it reads at a glance,
// and every item icon is drawn the same way in the world and in the
// inventory strip, so a player recognises what they picked up.
//
// All drawing is plain canvas calls: no images, no fonts, no network.
import { PALETTE } from './config.js';
import { drawBoathouseItemIcon } from './boathouse.js';
import { drawChapelItemIcon } from './chapel.js';

const P = PALETTE;

/** A walking-bob offset: gentle idle sway, quicker bounce while walking. */
function bobAmount(walking, t) {
  return walking ? Math.sin(t * 11) * 2.5 : Math.sin(t * 2) * 0.8;
}

/**
 * Wren, the lighthouse keeper's apprentice: blue hooded cloak, a red scarf
 * that marks her in every scene, and a little hand lantern. Drawn facing
 * `facing` (1 right, -1 left), feet at (x, y).
 */
export function drawWren(ctx, x, y, facing, walking, t) {
  const yy = y + bobAmount(walking, t);
  const swing = walking ? Math.sin(t * 11) * 3 : 0;
  ctx.save();
  ctx.translate(x, yy);
  ctx.scale(facing, 1);
  // cloak, flaring to the ground
  ctx.fillStyle = P.wrenCloak;
  ctx.beginPath();
  ctx.moveTo(-12, -54);
  ctx.quadraticCurveTo(-18, -22, -21, 0);
  ctx.lineTo(21, 0);
  ctx.quadraticCurveTo(18, -22, 12, -54);
  ctx.quadraticCurveTo(0, -62, -12, -54);
  ctx.closePath();
  ctx.fill();
  // cloak hem, stitched gold
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-19, -5);
  ctx.lineTo(19, -5);
  ctx.stroke();
  // red scarf: a band at the neck and a tail that swings as she walks
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-11, -56, 22, 7);
  ctx.beginPath();
  ctx.moveTo(-8, -50);
  ctx.quadraticCurveTo(-14 + swing, -38, -10 + swing, -28);
  ctx.lineTo(-2 + swing, -30);
  ctx.quadraticCurveTo(-6, -40, -2, -50);
  ctx.closePath();
  ctx.fill();
  // hood and the face inside it
  ctx.fillStyle = P.wrenHood;
  ctx.beginPath();
  ctx.arc(0, -60, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(3, -59, 7.5, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.fill();
  // her hand lantern, glowing ahead of her
  const glow = ctx.createRadialGradient(25, -32, 2, 25, -32, 27);
  glow.addColorStop(0, 'rgba(232,182,76,0.55)');
  glow.addColorStop(1, 'rgba(232,182,76,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(25, -32, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(21, -40, 9, 17);
  ctx.fillStyle = P.gold;
  ctx.fillRect(22.5, -37, 6, 11);
  ctx.restore();
}

/**
 * Keeper Bram: broad brown coat, white beard, wide-brimmed hat, and a
 * walking stick he leans on. He stands by the hall stairs and never walks.
 */
export function drawKeeper(ctx, x, y, t) {
  const sway = Math.sin(t * 1.4) * 1.2;
  ctx.save();
  ctx.translate(x + sway, y);
  // coat
  ctx.fillStyle = P.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-21, -98);
  ctx.quadraticCurveTo(-27, -42, -29, 0);
  ctx.lineTo(29, 0);
  ctx.quadraticCurveTo(27, -42, 21, -98);
  ctx.quadraticCurveTo(0, -108, -21, -98);
  ctx.closePath();
  ctx.fill();
  // belt and buckle
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(-27, -44, 54, 6);
  ctx.fillStyle = P.brass;
  ctx.fillRect(-4, -46, 9, 10);
  // white beard
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(-9, -80);
  ctx.lineTo(9, -80);
  ctx.lineTo(0, -58);
  ctx.closePath();
  ctx.fill();
  // head, then the hat over it
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(0, -104, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c14';
  ctx.beginPath();
  ctx.moveTo(-16, -110);
  ctx.lineTo(16, -110);
  ctx.lineTo(10, -124);
  ctx.lineTo(-10, -124);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-21, -112, 42, 4);
  // walking stick
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(31, -98);
  ctx.lineTo(35, 0);
  ctx.stroke();
  ctx.restore();
}

/**
 * The grey gull on its post: it pecks at the air, and when it has been fed
 * (`fed`) it flaps its wing once in a while, pleased with itself.
 */
export function drawGull(ctx, x, y, t, fed = false) {
  const peck = Math.max(0, Math.sin(t * 2.2)) * 4;
  const flap = fed ? Math.max(0, Math.sin(t * 1.3)) * 14 : 0;
  ctx.save();
  ctx.translate(x, y + peck * 0.3);
  // body
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing, raised when it flaps
  ctx.fillStyle = '#c9ccd2';
  ctx.beginPath();
  ctx.ellipse(-4, -8 - flap, 16, 7, -0.3 - flap * 0.02, 0, Math.PI * 2);
  ctx.fill();
  // head, beak, eye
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

// ---- item icons ----

/** One icon per item, drawn in a 62x62 box at (x, y), scaled to `size`. */
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 62;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  if (id === 'fish') drawFishIcon(ctx);
  else if (id === 'key') drawKeyIcon(ctx);
  else if (id === 'matches') drawMatchesIcon(ctx);
  else if (id === 'oil') drawOilIcon(ctx);
  else if (id === 'rag') drawRagIcon(ctx);
  else if (id === 'crowbar') drawCrowbarIcon(ctx);
  else if (!drawChapelItemIcon(ctx, id, 0, 0, 62)) drawBoathouseItemIcon(ctx, id, 0, 0, 62);
  ctx.restore();
}

function drawFishIcon(ctx) {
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
}

function drawKeyIcon(ctx) {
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
}

function drawMatchesIcon(ctx) {
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.roundRect(10, 22, 42, 26, 3);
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
}

function drawOilIcon(ctx) {
  ctx.fillStyle = '#3f5a3a';
  ctx.beginPath();
  ctx.roundRect(14, 26, 30, 28, 5);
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
}

function drawRagIcon(ctx) {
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
}

function drawCrowbarIcon(ctx) {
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
}
