// The Last Lighthouse — the boathouse: the fourth painted scene.
// A low wooden boathouse under the cliff, rain coming in through the wide
// sea doorway at the back, a storm lantern swaying from a roof beam, and
// Old Tomas mending his nets beside the beached rowboat. Everything here
// is drawn with the same plain Canvas calls as the other three scenes —
// no images, no network, no library — and every prop answers to the
// boathouse flags: the net bunches aside once pulled, the chest lid opens,
// the oar sits lashed once the rope is on it, and the stern locker opens
// to show the flare once Tomas trusts Wren with it.
import { VIEW_W, VIEW_H, PALETTE } from './config.js';
import { roundRectPath, drawRain, drawSea, shipPosition } from './scenes.js';

const P = PALETTE;
const SERIF = 'Georgia, serif';

// The boathouse keeps its own small palette: wet timber, tar, salt, and
// the warm circle of the hanging lantern against a cold sea doorway.
const BOAT = {
  wallTop: '#5d4a33',
  wallLow: '#423322',
  floor: '#3a2c1e',
  floorTop: '#54402c',
  beam: '#2e2115',
  timber: '#6b4a2f',
  timberDark: '#4a3220',
  doorSky: '#16233f',
  hull: '#7a3b2e',
  hullDark: '#542820',
  hullTrim: '#d9a441',
  chestOak: '#6b4a2f',
  chestIron: '#3c414d',
  netRope: '#b8a888',
  buoyRed: '#c0392b',
  buoyWhite: '#efe3c2',
  buoyGreen: '#3f6b4a',
  lanternGlow: 'rgba(232,182,76,0.28)',
  oilskin: '#4a4a3a',
  oilskinDark: '#33332a',
  beardGrey: '#c8c4b8',
  capNavy: '#24344f',
};

/** A small painted label on a wooden board, for the chest and the locker. */
function boardLabel(ctx, text, x, y, w) {
  ctx.font = `bold 13px ${SERIF}`;
  ctx.fillStyle = BOAT.timberDark;
  roundRectPath(ctx, x, y, w, 22, 4);
  ctx.fill();
  ctx.fillStyle = P.parchment;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 16);
  ctx.textAlign = 'left';
}

/** The hanging storm lantern, swaying a little, throwing warm light. */
function drawHangingLantern(ctx, x, y, t) {
  const sway = Math.sin(t * 0.9) * 4;
  const lx = x + sway;
  const glow = ctx.createRadialGradient(lx, y + 60, 6, lx, y + 60, 120);
  glow.addColorStop(0, BOAT.lanternGlow);
  glow.addColorStop(1, 'rgba(232,182,76,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, y + 60, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BOAT.beam;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 40);
  ctx.lineTo(lx, y);
  ctx.stroke();
  ctx.fillStyle = BOAT.chestIron;
  ctx.beginPath();
  ctx.arc(lx, y + 6, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(lx - 14, y + 4, 28, 6);
  ctx.fillStyle = 'rgba(244,220,150,0.9)';
  roundRectPath(ctx, lx - 16, y + 10, 32, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#ffdf7a';
  ctx.beginPath();
  ctx.arc(lx, y + 32, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BOAT.chestIron;
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, lx - 16, y + 10, 32, 44, 6);
  ctx.stroke();
  ctx.fillStyle = BOAT.chestIron;
  ctx.fillRect(lx - 18, y + 54, 36, 6);
}

/** A stack of painted buoys, each marked with its boat's name. */
function drawBuoyStack(ctx, x, y) {
  const rows = [
    { color: BOAT.buoyRed, name: 'MARY' },
    { color: BOAT.buoyWhite, name: 'GULL' },
    { color: BOAT.buoyGreen, name: 'TIDE' },
  ];
  rows.forEach((row, i) => {
    const by = y - i * 30;
    ctx.fillStyle = row.color;
    ctx.beginPath();
    ctx.ellipse(x + 50, by, 46, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + 50, by, 46, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = row.color === BOAT.buoyWhite ? '#6b5d49' : P.parchment;
    ctx.font = `bold 11px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText(row.name, x + 50, by + 4);
    ctx.textAlign = 'left';
  });
  ctx.strokeStyle = BOAT.netRope;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 50, y - 62);
  ctx.lineTo(x + 50, y - 78);
  ctx.stroke();
}

/** The tangled net on the wall — or bunched aside once Wren pulls it. */
function drawTangledNet(ctx, state, t) {
  const cleared = state.flags.netCleared;
  ctx.strokeStyle = BOAT.netRope;
  ctx.lineWidth = 2;
  if (!cleared) {
    // a knot the size of a dog, sagging over the nail that holds the key
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(530 + i * 34, 380);
      ctx.quadraticCurveTo(545 + i * 34, 430 + (i % 2) * 14, 530 + i * 34, 492);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(530, 400 + i * 26);
      ctx.lineTo(700, 392 + i * 26);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a7a5f';
    ctx.beginPath();
    ctx.arc(560, 420, 12, 0, Math.PI * 2);
    ctx.arc(640, 460, 10, 0, Math.PI * 2);
    ctx.arc(600, 400, 8, 0, Math.PI * 2);
    ctx.fill();
    // the key's glint, half-hidden behind the tangle
    const glint = 0.4 + 0.3 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(232,182,76,${glint})`;
    ctx.beginPath();
    ctx.arc(712, 330, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // bunched to one side, the nail bare behind it
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(528 + i * 10, 380);
      ctx.quadraticCurveTo(520 + i * 10, 440, 536 + i * 10, 494);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a7a5f';
    ctx.beginPath();
    ctx.arc(540, 430, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // the nail, and the sea-chest key while it still hangs there
  ctx.fillStyle = BOAT.chestIron;
  ctx.fillRect(716, 322, 5, 16);
  if (cleared && !state.flags.chestKeyTaken) {
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(718, 348, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(724, 354);
    ctx.lineTo(738, 368);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(733, 363);
    ctx.lineTo(738, 358);
    ctx.moveTo(736, 366);
    ctx.lineTo(741, 361);
    ctx.stroke();
  }
}

/** The coiled rope on its wall peg, while Wren has not taken it. */
function drawRopeCoil(ctx, state) {
  if (state.flags.ropeTaken) {
    // the bare peg, and a few strands of tarred rope left behind
    ctx.fillStyle = BOAT.timberDark;
    ctx.fillRect(918, 326, 8, 22);
    ctx.strokeStyle = BOAT.netRope;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(918, 348);
    ctx.quadraticCurveTo(930, 360, 922, 372);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = BOAT.timberDark;
  ctx.fillRect(918, 326, 8, 22);
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 7;
  for (let r = 26; r >= 10; r -= 8) {
    ctx.beginPath();
    ctx.arc(922, 332, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5d4a2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(922, 332, 26, 0, Math.PI * 2);
  ctx.stroke();
}

/** The rowboat on her rollers, oar loose until Wren lashes it down. */
function drawRowboat(ctx, state, t) {
  const lashed = state.flags.boatLashed;
  // rollers under the hull
  ctx.fillStyle = BOAT.timberDark;
  ctx.fillRect(730, 566, 280, 10);
  ctx.fillRect(760, 576, 14, 14);
  ctx.fillRect(960, 576, 14, 14);
  // the hull, red below the waterline, brass-trimmed above
  ctx.fillStyle = BOAT.hull;
  ctx.beginPath();
  ctx.moveTo(700, 470);
  ctx.quadraticCurveTo(720, 560, 800, 566);
  ctx.lineTo(980, 566);
  ctx.quadraticCurveTo(1040, 540, 1040, 470);
  ctx.lineTo(1010, 470);
  ctx.quadraticCurveTo(1000, 520, 950, 528);
  ctx.lineTo(810, 528);
  ctx.quadraticCurveTo(740, 520, 730, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = BOAT.hullTrim;
  ctx.fillRect(700, 466, 340, 8);
  ctx.fillStyle = BOAT.hullDark;
  ctx.fillRect(730, 528, 280, 10);
  // thwarts to sit on, and the loose oar across them
  ctx.fillStyle = BOAT.timber;
  ctx.fillRect(760, 500, 220, 12);
  ctx.fillRect(830, 478, 120, 12);
  const wobble = lashed ? 0 : Math.sin(t * 2.2) * 3;
  ctx.save();
  ctx.translate(870, 486 + wobble);
  ctx.rotate(lashed ? 0.02 : 0.1 + Math.sin(t * 1.4) * 0.04);
  ctx.fillStyle = BOAT.timberDark;
  ctx.fillRect(-110, -5, 220, 10);
  ctx.beginPath();
  ctx.ellipse(118, 0, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (lashed) {
    // the tarred rope, wrapped twice round oar and thwart
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(870, 488, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(900, 488, 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  // the stern locker: shut until the oar is lashed, then open
  ctx.fillStyle = BOAT.chestOak;
  ctx.fillRect(988, 452, 52, 40);
  ctx.strokeStyle = BOAT.chestIron;
  ctx.lineWidth = 2;
  ctx.strokeRect(988, 452, 52, 40);
  if (!lashed) {
    ctx.fillStyle = BOAT.chestIron;
    ctx.fillRect(1010, 468, 8, 10);
  } else if (!state.flags.flareTaken) {
    ctx.fillStyle = BOAT.buoyRed;
    ctx.beginPath();
    ctx.roundRect(1000, 456, 28, 30, 4);
    ctx.fill();
    ctx.fillStyle = P.parchment;
    ctx.fillRect(1000, 462, 28, 8);
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath();
    ctx.arc(1014, 456, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The sea chest: padlocked until its key turns, then open and glowing. */
function drawSeaChest(ctx, state) {
  const opened = state.flags.chestOpened;
  ctx.fillStyle = BOAT.chestOak;
  roundRectPath(ctx, 1070, 500, 140, 90, 8);
  ctx.fill();
  ctx.fillStyle = BOAT.chestIron;
  ctx.fillRect(1070, 540, 140, 8);
  ctx.fillRect(1100, 500, 10, 90);
  ctx.fillRect(1170, 500, 10, 90);
  if (!opened) {
    ctx.fillStyle = '#c8a86a';
    ctx.beginPath();
    ctx.arc(1140, 536, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = BOAT.chestIron;
    ctx.beginPath();
    ctx.arc(1140, 536, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1137, 540, 6, 12);
    boardLabel(ctx, 'TOMAS', 1100, 566, 80);
  } else {
    // lid thrown back, lamplight on the brass compass and the oil flask
    ctx.fillStyle = BOAT.chestOak;
    ctx.save();
    ctx.translate(1070, 500);
    ctx.rotate(-0.5);
    ctx.fillRect(0, -46, 140, 46);
    ctx.restore();
    const glow = ctx.createRadialGradient(1140, 510, 4, 1140, 510, 60);
    glow.addColorStop(0, 'rgba(232,182,76,0.4)');
    glow.addColorStop(1, 'rgba(232,182,76,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(1140, 510, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8a86a';
    ctx.beginPath();
    ctx.arc(1112, 516, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e2115';
    ctx.beginPath();
    ctx.moveTo(1112, 516);
    ctx.lineTo(1120, 508);
    ctx.moveTo(1112, 516);
    ctx.lineTo(1106, 522);
    ctx.stroke();
    if (!state.flags.spareOilTaken) {
      ctx.fillStyle = '#3f5a3a';
      ctx.beginPath();
      ctx.roundRect(1152, 496, 26, 30, 5);
      ctx.fill();
      ctx.fillStyle = P.gold;
      ctx.beginPath();
      ctx.arc(1165, 508, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Old Tomas: oilskin coat, grey beard, flat cap, mending a net. */
export function drawTomas(ctx, x, y, t) {
  const sway = Math.sin(t * 1.1) * 1.5;
  // boots and oilskin coat, down to the floor
  ctx.fillStyle = '#241d12';
  ctx.fillRect(x - 26, y - 16, 20, 16);
  ctx.fillRect(x + 8, y - 16, 20, 16);
  ctx.fillStyle = BOAT.oilskin;
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 16);
  ctx.quadraticCurveTo(x - 40, y - 110, x - 22, y - 128);
  ctx.lineTo(x + 22, y - 128);
  ctx.quadraticCurveTo(x + 40, y - 110, x + 34, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = BOAT.oilskinDark;
  ctx.fillRect(x - 34, y - 60, 68, 8);
  ctx.fillRect(x - 30, y - 100, 60, 6);
  // arms, holding a stretch of net across his lap
  ctx.strokeStyle = BOAT.oilskin;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 116);
  ctx.quadraticCurveTo(x - 44, y - 88, x - 30 + sway, y - 66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 116);
  ctx.quadraticCurveTo(x + 44, y - 88, x + 30 - sway, y - 66);
  ctx.stroke();
  ctx.strokeStyle = BOAT.netRope;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 32 + i * 6, y - 66);
    ctx.lineTo(x - 26 + i * 6, y - 44);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 56);
  ctx.lineTo(x + 30, y - 56);
  ctx.stroke();
  // head: weathered face, grey beard, flat navy cap
  ctx.fillStyle = '#c8a586';
  ctx.beginPath();
  ctx.arc(x, y - 148, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BOAT.beardGrey;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 140);
  ctx.quadraticCurveTo(x - 18, y - 108, x, y - 106);
  ctx.quadraticCurveTo(x + 18, y - 108, x + 20, y - 140);
  ctx.quadraticCurveTo(x + 10, y - 132, x, y - 132);
  ctx.quadraticCurveTo(x - 10, y - 132, x - 20, y - 140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(x - 8, y - 152, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 8, y - 152, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BOAT.capNavy;
  ctx.beginPath();
  ctx.ellipse(x, y - 164, 26, 10, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 26, y - 168, 52, 8);
  ctx.fillRect(x - 30, y - 162, 14, 5);
}

/** The whole boathouse, painted in one pass from the state. */
export function paintBoathouse(ctx, state, t) {
  // back wall: wet timber planks, darker toward the floor
  const wall = ctx.createLinearGradient(0, 46, 0, 596);
  wall.addColorStop(0, BOAT.wallTop);
  wall.addColorStop(1, BOAT.wallLow);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 46, VIEW_W, 550);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 120; y < 596; y += 74) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = 160; x < VIEW_W; x += 320) {
    ctx.beginPath();
    ctx.moveTo(x, 46);
    ctx.lineTo(x, 596);
    ctx.stroke();
  }
  // roof beams
  ctx.fillStyle = BOAT.beam;
  ctx.fillRect(0, 46, VIEW_W, 22);
  ctx.fillRect(300, 46, 18, 90);
  ctx.fillRect(820, 46, 18, 90);

  // the wide sea doorway: rain and the ship beyond it
  ctx.save();
  ctx.beginPath();
  ctx.rect(760, 120, 330, 350);
  ctx.clip();
  const seaTop = ctx.createLinearGradient(0, 120, 0, 470);
  seaTop.addColorStop(0, BOAT.doorSky);
  seaTop.addColorStop(1, '#0d1f33');
  ctx.fillStyle = seaTop;
  ctx.fillRect(760, 120, 330, 350);
  drawSea(ctx, 380, 470, t, shipPosition(state.timeLeft));
  drawRain(ctx, t, state.timeLeft < 60);
  ctx.restore();
  ctx.strokeStyle = BOAT.timberDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(760, 120, 330, 350);
  ctx.fillStyle = BOAT.timberDark;
  ctx.fillRect(750, 110, 350, 14);

  // stone steps up to the cliff, through the side doorway
  ctx.fillStyle = '#565d6b';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(40 + i * 6, 470 - i * 42, 92 - i * 12, 42);
  }
  ctx.fillStyle = '#3c414d';
  ctx.fillRect(36, 300, 8, 170);
  ctx.fillRect(128, 300, 8, 170);
  ctx.fillStyle = 'rgba(244,234,208,0.12)';
  ctx.fillRect(48, 306, 80, 160);

  drawHangingLantern(ctx, 470, 200, t);
  drawBuoyStack(ctx, 56, 586);
  drawTomas(ctx, 305, 590, t);
  drawTangledNet(ctx, state, t);
  drawRopeCoil(ctx, state);
  drawRowboat(ctx, state, t);
  drawSeaChest(ctx, state);

  // floor: wet stone, lamplight pooled under the lantern
  ctx.fillStyle = BOAT.floor;
  ctx.fillRect(0, 596, VIEW_W, VIEW_H - 596);
  ctx.fillStyle = BOAT.floorTop;
  ctx.fillRect(0, 596, VIEW_W, 8);
  const pool = ctx.createRadialGradient(470, 620, 8, 470, 620, 190);
  pool.addColorStop(0, 'rgba(232,182,76,0.16)');
  pool.addColorStop(1, 'rgba(232,182,76,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(280, 596, 380, 124);
  ctx.fillStyle = 'rgba(180,200,230,0.08)';
  ctx.beginPath();
  ctx.ellipse(880, 640, 120, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1140, 660, 90, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Inventory icons for the four boathouse items, drawn at 62px. */
export function drawBoathouseItemIcon(ctx, id, x, y, size) {
  const s = size / 62;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  if (id === 'rope') {
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 6;
    for (let r = 22; r >= 8; r -= 7) {
      ctx.beginPath();
      ctx.arc(31, 32, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5d4a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(31, 32, 22, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'chestKey') {
    ctx.strokeStyle = P.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(24, 24, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 32);
    ctx.lineTo(50, 50);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(44, 44);
    ctx.lineTo(50, 38);
    ctx.moveTo(48, 48);
    ctx.lineTo(54, 42);
    ctx.stroke();
    ctx.fillStyle = '#5d7d90';
    ctx.beginPath();
    ctx.arc(24, 24, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'spareOil') {
    ctx.fillStyle = '#3f5a3a';
    ctx.beginPath();
    ctx.roundRect(16, 28, 28, 26, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(40, 34);
    ctx.lineTo(52, 22);
    ctx.lineTo(56, 26);
    ctx.lineTo(44, 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2c4028';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(30, 26, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(30, 41, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.parchment;
    ctx.font = `bold 9px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 30, 52);
    ctx.textAlign = 'left';
  } else if (id === 'flare') {
    ctx.fillStyle = BOAT.buoyRed;
    ctx.beginPath();
    ctx.roundRect(22, 14, 18, 38, 5);
    ctx.fill();
    ctx.fillStyle = P.parchment;
    ctx.fillRect(22, 24, 18, 8);
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath();
    ctx.arc(31, 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff6b5e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(31 + Math.cos(a) * 7, 12 + Math.sin(a) * 7);
      ctx.lineTo(31 + Math.cos(a) * 11, 12 + Math.sin(a) * 11);
      ctx.stroke();
    }
  }
  ctx.restore();
}
