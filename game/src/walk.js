// The Last Lighthouse — walking: click a spot and Wren walks there first;
// the thing you clicked on only answers when she arrives. That is what
// makes a click feel like a walk, not a teleport.
import { WALK_SPEED } from './config.js';

/** Begin walking toward (x, y); `then` runs on arrival (see puzzles.js). */
export function startWalk(state, x, y, then) {
  state.walkTarget = { x, y, then: then ?? null };
  state.walking = true;
  state.facing = x >= state.x ? 1 : -1;
}

export function stopWalk(state) {
  state.walkTarget = null;
  state.walking = false;
}

/** Advance the walk by dt seconds; returns the arrival action, if any. */
export function stepWalk(state, dt) {
  if (!state.walkTarget) {
    state.walking = false;
    return null;
  }
  const dx = state.walkTarget.x - state.x;
  const dy = state.walkTarget.y - state.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (dist <= step) {
    state.x = state.walkTarget.x;
    state.y = state.walkTarget.y;
    const then = state.walkTarget.then;
    stopWalk(state);
    return then;
  }
  state.x += (dx / dist) * step;
  state.y += (dy / dist) * step;
  state.facing = dx >= 0 ? 1 : -1;
  // footstep tick about every 0.32 s of walking
  state.stepClock += dt;
  if (state.stepClock > 0.32) {
    state.stepClock = 0;
    return { kind: 'step' };
  }
  return null;
}
