// The Last Lighthouse — input: mouse and keyboard. Click a hotspot and Wren
// walks there first; click an inventory item to arm it, then a hotspot to
// use it there. The cursor says what will answer back before you click.
import { VIEW_W, VIEW_H, INV_H } from './config.js';
import { visibleHotspots } from './story.js';
import { dialogueOpen, advanceDialogue } from './dialogue.js';
import { startWalk } from './walk.js';
import { ensureAudio, toggleMute } from './audio.js';

export const SLOT = { x: 16, y: VIEW_H - INV_H + 8, size: 62, gap: 10 };

export function slotRect(index) {
  return { x: SLOT.x + index * (SLOT.size + SLOT.gap), y: SLOT.y, w: SLOT.size, h: SLOT.size };
}

export function inventorySlotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const [hx, hy, hw, hh] = list[i].rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return list[i];
  }
  return null;
}

function inRect(x, y, rect) {
  return x >= rect[0] && x <= rect[0] + rect[2] && y >= rect[1] && y <= rect[1] + rect[3];
}

/**
 * actions: { startGame(), retry(), toTitle() } — the screen changes input
 * cannot make on its own. Everything else (walk, use, talk) lives here.
 */
export function createInput(canvas, state, actions) {
  const input = {
    hover: null, // {kind:'hotspot', hotspot} | {kind:'item', id} | null
    mouse: { x: VIEW_W / 2, y: VIEW_H / 2 },
    scale: 1,
    ox: 0,
    oy: 0,
  };

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - input.ox) / input.scale,
      y: (clientY - rect.top - input.oy) / input.scale,
    };
  }

  /** Recompute the letterbox transform the renderer uses. */
  input.layout = () => {
    const rect = canvas.getBoundingClientRect();
    input.scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    input.ox = (rect.width - VIEW_W * input.scale) / 2;
    input.oy = (rect.height - VIEW_H * input.scale) / 2;
  };

  function updateHover(clientX, clientY) {
    const p = toLogical(clientX, clientY);
    input.mouse = p;
    if (state.screen !== 'play') {
      input.hover = null;
      canvas.style.cursor = state.screen === 'title' ? 'pointer' : 'pointer';
      return;
    }
    if (dialogueOpen(state)) {
      input.hover = { kind: 'dialogue' };
      canvas.style.cursor = 'pointer';
      return;
    }
    const item = inventorySlotAt(state, p.x, p.y);
    if (item) {
      input.hover = { kind: 'item', id: item };
      canvas.style.cursor = 'pointer';
      return;
    }
    const hotspot = hotspotAt(state, p.x, p.y);
    if (hotspot) {
      input.hover = { kind: 'hotspot', hotspot };
      canvas.style.cursor = 'pointer';
      return;
    }
    input.hover = null;
    canvas.style.cursor = 'default';
  }

  function onClick(event) {
    ensureAudio();
    const p = toLogical(event.clientX, event.clientY);
    if (state.screen === 'title') {
      actions.startGame();
      return;
    }
    if (state.screen === 'win' || state.screen === 'lose') {
      actions.retry();
      return;
    }
    if (state.screen !== 'play') return;

    // A line of dialogue eats the click and advances, nothing else moves.
    if (dialogueOpen(state)) {
      advanceDialogue(state);
      return;
    }

    // Inventory: arm an item, or put it back down.
    const item = inventorySlotAt(state, p.x, p.y);
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      return;
    }

    // A hotspot: walk to its side on the ground, then do its thing (with
    // the armed item, if any). Standing beside it, never inside it.
    const hotspot = hotspotAt(state, p.x, p.y);
    if (hotspot) {
      const [hx, hy, hw, hh] = hotspot.rect;
      const standX = hx - 60 >= 60 ? hx - 60 : hx + hw + 60;
      startWalk(state, Math.max(40, Math.min(VIEW_W - 40, standX)), 596, { kind: 'hotspot', id: hotspot.id, item: state.selectedItem });
      return;
    }

    // Bare ground: just walk there.
    if (p.y > 120 && p.y < VIEW_H - INV_H) {
      startWalk(state, Math.max(40, Math.min(VIEW_W - 40, p.x)), 596, null);
    }
  }

  function onKey(event) {
    if (event.key === 'm' || event.key === 'M') {
      ensureAudio();
      state.muted = toggleMute();
    } else if (event.key === 'Escape') {
      state.selectedItem = null;
      if (dialogueOpen(state)) advanceDialogue(state);
    } else if (event.key === ' ' || event.key === 'Enter') {
      ensureAudio();
      if (state.screen === 'title') actions.startGame();
      else if (state.screen === 'win' || state.screen === 'lose') actions.retry();
      else if (dialogueOpen(state)) advanceDialogue(state);
    }
  }

  canvas.addEventListener('mousemove', (e) => updateHover(e.clientX, e.clientY));
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', input.layout);
  input.layout();
  return input;
}

export { inRect };
