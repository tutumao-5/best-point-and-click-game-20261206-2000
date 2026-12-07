// The Last Lighthouse — render: the frame around the painted scenes.
// This module owns the canvas setup, the title / win / lose screens, and
// the chrome every play screen wears: the HUD with the storm timer, the
// inventory strip, the dialogue box, the floating note, the hotspot glints
// and the hover tooltip. The scenes themselves live in scenes.js, the
// people and items in actors.js.
import { VIEW_W, VIEW_H, PALETTE, TITLE, SUBTITLE } from './config.js';
import { ITEMS, visibleHotspots, LOSE_TEXT, OBJECTIVE, SCENE_NAMES } from './story.js';
import { currentLine } from './dialogue.js';
import { slotRect } from './input.js';
import { drawWren, drawItemIcon } from './actors.js';
import { paintCliff, paintHall, paintLamp, drawSea, drawRain, roundRectPath } from './scenes.js';
import { paintBoathouse } from './boathouse.js';
import { paintChapel } from './chapel.js';
import { paintJournal } from './journal.js';
import { paintMorse } from './morse.js';

const P = PALETTE;
const SERIF = 'Georgia, serif';

/** One line of text, with font, colour and alignment in one call. */
function label(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

/** Split a line into lines that fit maxWidth, word by word. */
function wrapLines(ctx, str, maxWidth) {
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

/** Seconds left as M:SS, never negative. */
function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---- the frame: HUD, inventory, dialogue, notes, hotspots ----

function paintHUD(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,24,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 46);
  label(ctx, SCENE_NAMES[state.scene], 16, 30, `bold 19px ${SERIF}`, P.gold);
  label(ctx, OBJECTIVE, VIEW_W / 2, 29, `15px ${SERIF}`, 'rgba(239,227,194,0.75)', 'center');
  const low = state.timeLeft < 60;
  label(ctx, `Ship in ${fmtTime(state.timeLeft)}`, VIEW_W - 16, 30, `bold 19px ${SERIF}`, low ? '#ff6b5e' : P.parchment, 'right');
  label(ctx, 'M mute', VIEW_W - 150, 29, `13px ${SERIF}`, 'rgba(239,227,194,0.55)', 'right');
}

function paintInventory(ctx, state, input) {
  ctx.fillStyle = '#241c12';
  ctx.fillRect(0, VIEW_H - 86, VIEW_W, 86);
  ctx.fillStyle = '#3a2c18';
  ctx.fillRect(0, VIEW_H - 86, VIEW_W, 3);
  label(ctx, 'Inventory', 16, VIEW_H - 52, `italic 14px ${SERIF}`, 'rgba(239,227,194,0.6)');
  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === id;
    const hovered = input?.hover?.kind === 'item' && input.hover.id === id;
    ctx.fillStyle = selected ? '#4a3a1c' : hovered ? '#33291a' : '#171208';
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : 'rgba(232,182,76,0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.stroke();
    drawItemIcon(ctx, id, r.x, r.y, 62);
  });
  // what the armed item is for — never a guess. Slots can hold six items
  // and end at x 438, so the hint starts at 460.
  const hint = state.selectedItem
    ? `Using: ${ITEMS[state.selectedItem].name} — click something to use it on (Esc to put it down)`
    : state.inventory.length === 0
      ? 'Click things in the world to pick them up.'
      : 'Click an item, then click something in the world to use it.';
  label(ctx, hint, 460, VIEW_H - 52, `15px ${SERIF}`, 'rgba(239,227,194,0.85)');
  const count = state.inventory.length;
  label(ctx, `${count} item${count === 1 ? '' : 's'}`, VIEW_W - 16, VIEW_H - 52, `14px ${SERIF}`, 'rgba(239,227,194,0.6)', 'right');
}

function paintDialogue(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  // The box sits just under the HUD, so the scene — Wren, Bram, the room —
  // stays visible below it while someone is talking.
  ctx.fillStyle = 'rgba(10,8,4,0.72)';
  ctx.fillRect(0, 46, VIEW_W, 130);
  ctx.fillStyle = '#efe3c2';
  roundRectPath(ctx, 90, 56, 1100, 112, 10);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  roundRectPath(ctx, 90, 56, 1100, 112, 10);
  ctx.stroke();
  label(ctx, line.speaker, 116, 86, `bold 17px ${SERIF}`, '#8a6a2a');
  ctx.font = `20px ${SERIF}`;
  ctx.fillStyle = P.ink;
  const lines = wrapLines(ctx, line.text, 1040);
  lines.forEach((l, i) => ctx.fillText(l, 116, 118 + i * 26));
  label(ctx, 'click to continue ▸', 1164, 156, `italic 14px ${SERIF}`, '#8a6a2a', 'right');
}

function paintMessage(ctx, state) {
  if (!state.message || state.now > state.messageUntil) return;
  ctx.font = `17px ${SERIF}`;
  const w = ctx.measureText(state.message).width + 36;
  ctx.fillStyle = 'rgba(8,12,24,0.85)';
  roundRectPath(ctx, (VIEW_W - w) / 2, 600, w, 32, 16);
  ctx.fill();
  label(ctx, state.message, VIEW_W / 2, 622, `17px ${SERIF}`, P.parchment, 'center');
}

function paintHotspots(ctx, state, input, t) {
  for (const h of visibleHotspots(state)) {
    const [x, y, w, hh] = h.rect;
    const cx = x + w / 2;
    const cy = y - 6;
    // a small pulsing glint above each hotspot, so it looks usable before
    // the player ever hovers it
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
      roundRectPath(ctx, x - 4, y - 4, w + 8, hh + 8, 8);
      ctx.stroke();
    }
  }
}

function paintTooltip(ctx, state, input) {
  if (!input?.hover || state.screen !== 'play') return;
  const { mouse } = input;
  let text = null;
  if (input.hover.kind === 'hotspot') {
    text = state.selectedItem
      ? `Use ${ITEMS[state.selectedItem].name} on: ${input.hover.hotspot.verb}`
      : input.hover.hotspot.verb;
  } else if (input.hover.kind === 'item') {
    text = ITEMS[input.hover.id].name;
  } else return;
  ctx.font = `15px ${SERIF}`;
  const w = ctx.measureText(text).width + 22;
  const x = Math.max(8, Math.min(VIEW_W - w - 8, mouse.x + 14));
  const y = Math.max(54, mouse.y - 34);
  ctx.fillStyle = 'rgba(8,12,24,0.92)';
  roundRectPath(ctx, x, y, w, 28, 14);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1;
  roundRectPath(ctx, x, y, w, 28, 14);
  ctx.stroke();
  label(ctx, text, x + 11, y + 19, `15px ${SERIF}`, P.parchment);
}

/** A closing vignette in the last minute: the storm is winning. */
function paintStormEdge(ctx, state) {
  if (state.timeLeft >= 60 || state.screen !== 'play') return;
  const pulse = 0.12 + 0.06 * Math.sin(state.now * 4);
  const edge = ctx.createRadialGradient(640, 360, 260, 640, 360, 720);
  edge.addColorStop(0, 'rgba(120,20,10,0)');
  edge.addColorStop(1, `rgba(120,20,10,${pulse})`);
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

// ---- title and end screens ----

function paintTitle(ctx, state, t) {
  // the cliff at night, lamp lit, dimmed behind the title
  paintCliff(ctx, { ...state, flags: { ...state.flags, lampLit: true } }, t);
  ctx.fillStyle = 'rgba(6,10,22,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  label(ctx, TITLE, VIEW_W / 2, 250, `bold 72px ${SERIF}`, P.parchment, 'center');
  ctx.fillStyle = P.gold;
  ctx.fillRect(VIEW_W / 2 - 140, 272, 280, 2);
  label(ctx, SUBTITLE, VIEW_W / 2, 312, `italic 24px ${SERIF}`, '#d8cdb2', 'center');
  label(ctx, 'The lamp has gone dark. A ship is coming in through the storm.', VIEW_W / 2, 380, `19px ${SERIF}`, P.parchment, 'center');
  label(ctx, 'Find the oil. Clean the lens. Light the lamp — before the ship reaches the rocks.', VIEW_W / 2, 410, `19px ${SERIF}`, P.parchment, 'center');
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  label(ctx, 'Click to begin', VIEW_W / 2, 545, `bold 26px ${SERIF}`, `rgba(232,182,76,${pulse})`, 'center');
  label(ctx, 'Click to walk and to use things · Click an item, then click the world · M mutes the storm', VIEW_W / 2, 660, `15px ${SERIF}`, 'rgba(239,227,194,0.7)', 'center');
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
  label(ctx, won ? 'THE LIGHT IS LIT' : 'THE SHIP IS LOST', VIEW_W / 2, 220, `bold 56px ${SERIF}`, won ? P.gold : '#ff6b5e', 'center');
  ctx.font = `21px ${SERIF}`;
  ctx.fillStyle = P.parchment;
  const body = won
    ? 'The lamp catches — gold light sweeps the sea. Out on the water, the Mary Anning turns away from the rocks. Grey Gull Lighthouse is lit again.'
    : LOSE_TEXT;
  const lines = wrapLines(ctx, body, 900);
  lines.forEach((l, i) => {
    ctx.textAlign = 'center';
    ctx.fillText(l, VIEW_W / 2, 300 + i * 30);
  });
  if (won) {
    label(ctx, `Score: ${state.score}   ·   Time to spare: ${fmtTime(state.timeLeft)}   ·   Best: ${state.best}`, VIEW_W / 2, 420, `20px ${SERIF}`, P.gold, 'center');
  }
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  label(ctx, won ? 'Click to play again' : 'Click to try again', VIEW_W / 2, 560, `bold 24px ${SERIF}`, `rgba(232,182,76,${pulse})`, 'center');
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
      else if (state.scene === 'boathouse') paintBoathouse(ctx, state, t);
      else if (state.scene === 'chapel') paintChapel(ctx, state, t);
      else paintLamp(ctx, state, t);

      paintHotspots(ctx, state, input, t);
      drawWren(ctx, state.x, state.y, state.facing, state.walking, t);
      paintStormEdge(ctx, state);
      paintHUD(ctx, state);
      paintInventory(ctx, state, input);
      paintDialogue(ctx, state);
      paintMessage(ctx, state);
      if (!state.flags.journalOpen && !state.flags.morseOpen) paintTooltip(ctx, state, input);
      if (state.flags.journalOpen) paintJournal(ctx, state, t);
      if (state.flags.morseOpen) paintMorse(ctx, state, t);
    },
  };
}
