// The Last Lighthouse — the keeper's logbook: an overlay the player opens
// by clicking the logbook in the inventory strip, or with J. Three pages:
// the signal Maren's husband wrote down, the night so far, and Maren's
// own words. Click the left half to turn back, the right half to go on,
// the Close button to shut the book.
import { sfx } from './audio.js';

const PANEL = { x: 190, y: 90, w: 900, h: 540 };
const CLOSE = { x: 960, y: 108, w: 120, h: 38 };

export function openJournal(state) {
  state.flags.journalOpen = true;
  state.flags.journalPage = 0;
  state.flags.logbookRead = true;
  sfx.click();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function nightSoFar(state) {
  const f = state.flags;
  const rows = [
    ['The gull is fed, the brass key taken', f.gullFed && f.keyTaken],
    ['The lighthouse door stands open', f.doorUnlocked],
    ['Matches, oil and rag in hand', f.matchesTaken && f.oilTaken && f.ragTaken],
    ['The fallen beam is pried clear', f.beamCleared],
    ['Old Tomas and the boathouse', f.tomasMet],
    ['The spare oil flask, from the sea chest', f.spareOilTaken],
    ['The signal flare, fired at the cliff post', f.signalLit],
    ['The lamp is oiled, full to the brim', f.lampOiled],
    ['The great lens is wiped clean', f.lensClean],
    ['The signal mirror, polished bright', f.mirrorPolished],
    ['The lamp burns', f.lampLit],
  ];
  return rows.map(([text, done]) => `${done ? '✓' : '○'}  ${text}`);
}

function journalPages(state) {
  return [
    {
      title: 'The Signal',
      body: [
        "Maren's husband wrote it in a steady hand, on the first page:",
        '',
        '“When the lamp is lit, flash the word SAFE to the Mary Anning —',
        'three shorts, a short and a long, two shorts, a long and a short,',
        'one short — and she will turn for the light.”',
        '',
        'Tap the lamp’s shutter: · for a short flash, − for a long one.',
        'S ···    A ·−    F ··−·    E ·',
        '',
        'Ten flashes. Get one wrong and the pattern starts again.',
      ],
    },
    {
      title: 'The Night So Far',
      body: nightSoFar(state),
    },
    {
      title: "Maren's Words",
      body: [
        '“Ring the bell three times for a ship in trouble — my husband’s rule.',
        'Three rings, slow and steady, and the town knows to watch the sea.”',
        '',
        '“The chest holds his logbook. The mirror on the wall is for aiming',
        'the beam true — polish it with a clean rag and the light will carry',
        'twice as far through the rain.”',
        '',
        '“And when the lamp is lit, love — flash her the word. She is watching.”',
      ],
    },
  ];
}

export function paintJournal(ctx, state, t) {
  const f = state.flags;
  const pages = journalPages(state);
  const page = pages[Math.max(0, Math.min(pages.length - 1, f.journalPage))];
  // dim the chapel behind the book
  ctx.fillStyle = 'rgba(3, 6, 14, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  // the open book: parchment with a dark leather edge
  ctx.fillStyle = '#6b5433';
  ctx.fillRect(PANEL.x - 8, PANEL.y - 8, PANEL.w + 16, PANEL.h + 16);
  ctx.fillStyle = '#e9dcbd';
  ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 2;
  ctx.strokeRect(PANEL.x + 14, PANEL.y + 14, PANEL.w - 28, PANEL.h - 28);
  // title and the page's lines
  ctx.fillStyle = '#2c2416';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(page.title, PANEL.x + 48, PANEL.y + 62);
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(PANEL.x + 48, PANEL.y + 76, PANEL.w - 96, 2);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#2c2416';
  let y = PANEL.y + 118;
  for (const text of page.body) {
    if (text === '') {
      y += 14;
      continue;
    }
    const lines = wrapText(ctx, text, PANEL.w - 96);
    for (const line of lines) {
      ctx.fillText(line, PANEL.x + 48, y);
      y += 30;
    }
  }
  // page dots, the turn hints, and Close
  ctx.textAlign = 'center';
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#6b5433';
  for (let i = 0; i < pages.length; i++) {
    ctx.fillText(i === f.journalPage ? '●' : '○', PANEL.x + 420 + i * 30, PANEL.y + PANEL.h - 24);
  }
  ctx.textAlign = 'left';
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#6b5433';
  ctx.fillText('‹ click left to turn back', PANEL.x + 48, PANEL.y + PANEL.h - 20);
  ctx.fillText('click right for the next page ›', PANEL.x + PANEL.w - 268, PANEL.y + PANEL.h - 20);
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h);
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Close', CLOSE.x + CLOSE.w / 2, CLOSE.y + 25);
  ctx.textAlign = 'left';
}

export function journalClick(state, x, y) {
  const f = state.flags;
  if (x >= CLOSE.x && x <= CLOSE.x + CLOSE.w && y >= CLOSE.y && y <= CLOSE.y + CLOSE.h) {
    f.journalOpen = false;
    sfx.click();
    return;
  }
  if (x < 640) {
    f.journalPage = Math.max(0, f.journalPage - 1);
  } else {
    f.journalPage = Math.min(2, f.journalPage + 1);
  }
  sfx.click();
}
