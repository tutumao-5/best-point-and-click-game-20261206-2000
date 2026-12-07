// The Last Lighthouse — boot and the one loop: input is read every frame,
// the storm timer only runs while playing, Wren walks in fixed steps, and
// the renderer paints what is there. The game moves between four screens:
// title, play, win and lose.
//
// ?shot=title|play|puzzle|end stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { VIEW_W, VIEW_H, STORM_SECONDS, TITLE } from './config.js';
import { createState, resetRun, SCREENS, say } from './state.js';
import { createRenderer } from './render.js';
import { createInput, slotRect } from './input.js';
import { stepWalk } from './walk.js';
import { resolveArrival, loseGame } from './puzzles.js';
import { INTRO_LINES, visibleHotspots } from './story.js';
import { ensureAudio, sfx } from './audio.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'last-lighthouse-best';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);

/** Best score, kept in localStorage; 0 when storage is off. */
function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

state.best = readBest();

// What the playtest driver (and a curious player) can read: the whole
// observable game, in logical 1280x720 coordinates.
function exposeGame() {
  window.__game = {
    screen: state.screen,
    scene: state.scene,
    flags: { ...state.flags },
    inventory: [...state.inventory],
    selectedItem: state.selectedItem,
    dialogueOpen: state.dialogue.length > 0,
    dialogue: state.dialogue[0] ?? null,
    walking: state.walking,
    timeLeft: state.timeLeft,
    score: state.score,
    best: state.best,
    x: state.x,
    y: state.y,
    hotspots: visibleHotspots(state).map((h) => ({
      id: h.id,
      verb: h.verb,
      x: h.rect[0] + h.rect[2] / 2,
      y: h.rect[1] + h.rect[3] / 2,
    })),
    invSlots: state.inventory.map((id, i) => {
      const r = slotRect(i);
      return { id, x: r.x + r.w / 2, y: r.y + r.h / 2 };
    }),
  };
}

function announce(message) {
  status.textContent = message;
}

/** Begin a fresh run from the title screen. */
function startGame() {
  resetRun(state);
  state.best = readBest();
  state.screen = SCREENS.PLAY;
  state.x = 300;
  state.y = 596;
  say(state, INTRO_LINES[0].speaker, [INTRO_LINES[0].text]);
  say(state, INTRO_LINES[1].speaker, [INTRO_LINES[1].text]);
  ensureAudio();
  sfx.click();
  announce('Playing. Relight the lamp before the ship reaches the rocks.');
}

function retry() {
  startGame();
}

/** Stage one fixed scene and paint it twice, for a screenshot. */
function runShot(name) {
  const staged = stageShot(name, state);
  if (!staged) {
    document.title = `${TITLE} — unknown shot`;
    return;
  }
  let painted = 0;
  function paint() {
    renderer.draw(state, { hover: null, mouse: { x: VIEW_W / 2, y: VIEW_H / 2 } });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      exposeGame();
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
}

/** The live game: one frame at a time, forever. */
function runGame() {
  const input = createInput(canvas, state, {
    startGame,
    retry,
    toTitle: () => { state.screen = SCREENS.TITLE; },
  });

  function frame(nowMs) {
    requestAnimationFrame(frame);
    const now = nowMs / 1000;
    const dt = Math.min(0.05, Math.max(0, now - (state.now || now)));
    state.now = now;

    if (state.screen === SCREENS.PLAY) {
      // the storm timer only runs while playing, never on the title screen
      state.elapsed += dt;
      state.timeLeft = Math.max(0, STORM_SECONDS - state.elapsed);
      if (state.timeLeft <= 0) {
        loseGame(state);
        if (state.best < state.score) state.best = state.score;
        announce('The ship is lost. Click to try again.');
      } else {
        // thunder, now and then, from somewhere out at sea
        state.thunderIn -= dt;
        if (state.thunderIn <= 0) {
          state.thunderIn = 9 + Math.random() * 12;
          sfx.thunder();
        }
        const arrival = stepWalk(state, dt);
        if (arrival) {
          if (arrival.kind === 'step') sfx.step();
          else resolveArrival(state, arrival);
        }
      }
    } else if (state.screen === SCREENS.WIN) {
      if (state.score > state.best) {
        state.best = state.score;
        saveBest(state.best);
      }
    }

    renderer.draw(state, input);
    exposeGame();
  }

  announce(`${TITLE}. Click to begin.`);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
