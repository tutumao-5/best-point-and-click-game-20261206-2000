// The Last Lighthouse — scenes: the painted world. Each scene is one
// function that fills the 1280x720 stage: the cliff path outside, the hall
// inside, and the lamp room at the top. All art is canvas code — no images,
// no fonts, no network — and the state only decides what is still there
// (a taken fish is gone, a cleared beam is gone, a lit lamp burns).
import { VIEW_W, VIEW_H, PALETTE, STORM_SECONDS } from './config.js';
import { drawGull, drawItemIcon, drawKeeper } from './actors.js';

// A fixed starfield, seeded once so the night sky is the same every run.
const STARS = (() => {
  let seed = 987654321;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 46 }, () => ({
    x: next() * VIEW_W,
    y: next() * 380,
    r: 0.6 + next() * 1.5,
    a: 0.3 + next() * 0.7,
  }));
})();

const P = PALETTE;

/** Rounded rectangle path, for panels, doors and boxes. */
export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Slanted rain, denser as the storm timer runs down. */
export function drawRain(ctx, t, heavy = false) {
  const drops = heavy ? 120 : 70;
  ctx.strokeStyle = heavy ? 'rgba(180,200,230,0.4)' : 'rgba(180,200,230,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < drops; i++) {
    const x = (i * 97.3 + t * 260) % (VIEW_W + 40) - 20;
    const y = (i * 173.7 + t * 620) % VIEW_H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 16);
  }
  ctx.stroke();
}

/** The sea band with rolling wave lines and the Mary Anning on it. */
export function drawSea(ctx, y0, y1, t, shipX) {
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

/** The lighthouse tower on the cliff: tapered stone, lamp room, and the
 *  sweeping beam once the lamp is lit. */
export function drawLighthouseTower(ctx, lit, t) {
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
  roundRectPath(ctx, 878, 470, 64, 126, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,182,76,0.5)';
  ctx.fillRect(878, 470, 3, 126);
  ctx.fillRect(939, 470, 3, 126);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(930, 536, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** Where the ship is: far out at the start, closing on the rocks as the
 *  storm timer runs down — the reason the night has a deadline. */
export function shipPosition(timeLeft) {
  const spent = 1 - timeLeft / STORM_SECONDS;
  return 1080 - spent * 380;
}

// ---- the cliff path ----

export function paintCliff(ctx, state, t) {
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
  // moon and its halo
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

  drawSea(ctx, 440, 600, t, shipPosition(state.timeLeft));
  // cliff ground, path and top edge
  ctx.fillStyle = P.cliff;
  ctx.fillRect(0, 600, VIEW_W, VIEW_H - 600);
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
  roundRectPath(ctx, 616, 372, 96, 102, 4);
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

  // broken lantern post, leaning after the gale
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

  // bucket with the smoked fish, before Wren takes it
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

  // the gull on its post, fed or still waiting
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(452, 330, 10, 60);
  ctx.fillStyle = P.wood;
  ctx.fillRect(440, 322, 34, 10);
  drawGull(ctx, 457, 312, t, state.flags.gullFed);

  // the dropped key, glinting on the path
  if (state.flags.gullFed && !state.flags.keyTaken) {
    const glint = 0.6 + 0.4 * Math.sin(t * 5);
    ctx.globalAlpha = glint;
    drawItemIcon(ctx, 'key', 418, 540, 62);
    ctx.globalAlpha = 1;
  }
  // stone steps cut into the rock, down to the boathouse below
  ctx.fillStyle = '#3c414d';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(44 + i * 8, 600 - i * 4 - 18, 92 - i * 16, 18);
  }
  ctx.fillStyle = '#565d6b';
  ctx.fillRect(48, 528, 76, 8);
  ctx.fillRect(56, 546, 68, 8);
  ctx.fillRect(64, 564, 60, 8);
  drawRain(ctx, t, state.timeLeft < 60);
}

// ---- the lighthouse hall ----

export function paintHall(ctx, state, t) {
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
  // stone wainscot, beams, and the rug
  ctx.fillStyle = P.stoneDark;
  ctx.fillRect(0, 520, VIEW_W, 76);
  ctx.fillStyle = P.stone;
  for (let x = 0; x < VIEW_W; x += 90) ctx.fillRect(x, 520, 4, 76);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(0, 46, VIEW_W, 16);
  ctx.fillRect(0, 300, VIEW_W, 12);
  ctx.fillStyle = '#6e2f26';
  ctx.beginPath();
  ctx.ellipse(640, 616, 280, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 616, 240, 16, 0, 0, Math.PI * 2);
  ctx.stroke();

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

  // fireplace glow and flame, left
  const fire = ctx.createRadialGradient(140, 480, 10, 140, 480, 190);
  fire.addColorStop(0, 'rgba(255,150,50,0.4)');
  fire.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = fire;
  ctx.fillRect(0, 280, 340, 320);
  ctx.fillStyle = '#4a4a4a';
  roundRectPath(ctx, 60, 380, 170, 216, 6);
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
  roundRectPath(ctx, 38, 478, 84, 118, 6);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(108, 538, 4, 0, Math.PI * 2);
  ctx.fill();

  // rag on its hook by the door
  if (!state.flags.ragTaken) drawItemIcon(ctx, 'rag', 148, 326, 62);
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(176, 318, 6, 12);

  // Keeper Bram, waiting by the stairs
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

  // toolbox, holding the crowbar
  if (!state.flags.crowbarTaken) {
    ctx.fillStyle = '#5d2e24';
    roundRectPath(ctx, 976, 516, 96, 74, 6);
    ctx.fill();
    ctx.fillStyle = P.brass;
    ctx.fillRect(1012, 542, 24, 12);
  }

  // stairs: a solid wedge with steps — and the fallen beam across them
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

// ---- the lamp room ----

export function paintLamp(ctx, state, t) {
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
  // floorboards
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(0, 596, VIEW_W, 124);
  ctx.fillStyle = '#3a342c';
  for (let x = 0; x < VIEW_W; x += 80) ctx.fillRect(x, 596, 3, 124);

  // window: the storm and the ship, clipped to the glass
  ctx.fillStyle = '#0d1f33';
  roundRectPath(ctx, 146, 216, 136, 168, 8);
  ctx.fill();
  ctx.save();
  roundRectPath(ctx, 146, 216, 136, 168, 8);
  ctx.clip();
  // the ship, closing on the rocks as the timer runs down
  const spent = 1 - state.timeLeft / STORM_SECONDS;
  drawSea(ctx, 250, 384, t, 245 - spent * 70);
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
  roundRectPath(ctx, 38, 498, 84, 112, 6);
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

  // the great lens, in its brass ring — sooty, clean, or burning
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
  // the lens's concentric rings
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (const r of [58, 40, 22]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // a soot smudge until the rag does its work
  if (!state.flags.lensClean && !lit) {
    ctx.fillStyle = 'rgba(40,36,28,0.35)';
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 12, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // the lamp's glow fills the room once lit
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
  // flame, or the dry wick waiting for oil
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
  drawRain(ctx, t, state.timeLeft < 60);
}
