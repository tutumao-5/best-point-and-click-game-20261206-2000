// The Last Lighthouse — the signal lamp: flash the word SAFE to the Mary
// Anning in Morse, from the lit lamp. Two buttons, one short flash and one
// long; ten flashes in all. A wrong flash starts the pattern again. When
// the word is complete, the ship turns — and the night is won.
import { SCREENS, say, note } from './state.js';
import { WIN_LINES } from './story.js';
import { flareBonus } from './boathousePuzzles.js';
import { sfx } from './audio.js';
import { MORSE_LETTERS, MORSE_TARGET } from './chapelStory.js';

const DOT = { x: 440, y: 500, w: 150, h: 84 };
const DASH = { x: 690, y: 500, w: 150, h: 84 };
const CLOSE = { x: 1050, y: 620, w: 150, h: 44 };

export function openMorse(state) {
  state.flags.morseOpen = true;
  state.flags.morseTapped = '';
  sfx.click();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function paintLampGlyph(ctx, state, t) {
  const f = state.flags;
  const lit = state.now - (f.morseFlash || -10) < 0.35;
  const cx = 640;
  const cy = 200;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 190);
    glow.addColorStop(0, 'rgba(255, 230, 150, 0.75)');
    glow.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 190, cy - 190, 380, 380);
  }
  // the lamp's brass cage and glass
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 46, cy);
  ctx.lineTo(cx + 46, cy);
  ctx.moveTo(cx, cy - 46);
  ctx.lineTo(cx, cy + 46);
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffe896' : '#8a7a4a';
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
  // the beam, reaching out to sea when the lamp flashes
  if (lit) {
    const beam = ctx.createLinearGradient(cx, cy, 1280, cy - 60);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.4)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 18);
    ctx.lineTo(1280, cy - 110);
    ctx.lineTo(1280, cy + 30);
    ctx.lineTo(cx + 20, cy + 18);
    ctx.closePath();
    ctx.fill();
  }
  // a small ship, waiting out in the dark
  ctx.fillStyle = '#9ab';
  ctx.fillRect(1120, cy - 96, 66, 10);
  ctx.fillRect(1148, cy - 118, 8, 22);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1152, cy - 122, 4, 0, Math.PI * 2);
  ctx.fill();
}

function paintPattern(ctx, state) {
  const tapped = state.flags.morseTapped || '';
  let idx = 0;
  // the four letters, centred as a group
  const widths = MORSE_LETTERS.map((g) => g.code.length * 34 + 26);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = 640 - total / 2;
  const y = 330;
  ctx.textAlign = 'center';
  for (let g = 0; g < MORSE_LETTERS.length; g++) {
    const group = MORSE_LETTERS[g];
    const gw = widths[g];
    for (let i = 0; i < group.code.length; i++) {
      const cx = x + 26 + i * 34;
      const done = idx < tapped.length;
      const isDash = group.code[i] === '-';
      ctx.fillStyle = done ? '#ffd98a' : 'rgba(233, 220, 189, 0.25)';
      ctx.strokeStyle = done ? '#c9a44a' : 'rgba(233, 220, 189, 0.45)';
      ctx.lineWidth = 2;
      if (isDash) {
        ctx.beginPath();
        ctx.ellipse(cx, y, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      idx += 1;
    }
    ctx.fillStyle = '#e9dcbd';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(group.letter, x + gw / 2, y + 52);
    x += gw;
  }
  ctx.textAlign = 'left';
}

export function paintMorse(ctx, state, t) {
  const f = state.flags;
  ctx.fillStyle = 'rgba(3, 6, 14, 0.86)';
  ctx.fillRect(0, 0, 1280, 720);
  paintLampGlyph(ctx, state, t);
  ctx.fillStyle = '#e9dcbd';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Signal the Mary Anning', 640, 92);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#c9b896';
  ctx.fillText('Flash the word SAFE — tap · for a short flash, – for a long one.', 640, 128);
  ctx.fillStyle = '#e9dcbd';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('S A F E', 640, 288);
  paintPattern(ctx, state);
  const done = (f.morseTapped || '').length;
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#c9b896';
  ctx.fillText(`${done} of ${MORSE_TARGET.length} flashes`, 640, 420);
  // the two flash buttons
  ctx.fillStyle = '#6b4a2c';
  roundRect(ctx, DOT.x, DOT.y, DOT.w, DOT.h, 12);
  ctx.fill();
  ctx.fillStyle = '#6b4a2c';
  roundRect(ctx, DASH.x, DASH.y, DASH.w, DASH.h, 12);
  ctx.fill();
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('·  SHORT', DOT.x + DOT.w / 2, DOT.y + 52);
  ctx.fillText('–  LONG', DASH.x + DASH.w / 2, DASH.y + 52);
  ctx.fillStyle = '#3a2f22';
  roundRect(ctx, CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h, 10);
  ctx.fill();
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Close', CLOSE.x + CLOSE.w / 2, CLOSE.y + 29);
  ctx.textAlign = 'left';
}

function tap(state, symbol) {
  const f = state.flags;
  const next = (f.morseTapped || '') + symbol;
  if (!MORSE_TARGET.startsWith(next)) {
    f.morseTapped = '';
    sfx.wrong();
    note(state, 'Wrong flash — the pattern starts again.');
    return;
  }
  f.morseTapped = next;
  f.morseFlash = state.now;
  if (symbol === '.') sfx.click();
  else sfx.pickup();
  if (next === MORSE_TARGET) completeSignal(state);
}

/** The word is complete: the ship turns, and the night is won. */
function completeSignal(state) {
  const f = state.flags;
  f.signalSent = true;
  f.morseOpen = false;
  state.screen = SCREENS.WIN;
  state.score = 500 + Math.round(state.timeLeft) * 10 + flareBonus(state) + (f.mirrorPolished ? 100 : 0);
  sfx.win();
  for (const line of WIN_LINES) say(state, line.speaker, [line.text]);
  say(state, 'Wren', ['S-A-F-E, flashing through the storm — and there, out in the dark, the Mary Anning turns for the light.']);
}

export function morseClick(state, x, y) {
  const inRect = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  if (inRect(CLOSE)) {
    state.flags.morseOpen = false;
    sfx.click();
    return;
  }
  if (inRect(DOT)) {
    tap(state, '.');
    return;
  }
  if (inRect(DASH)) {
    tap(state, '-');
  }
}
