// The Last Lighthouse — dialogue: a queue of {speaker, text}. The box shows
// the first line; a click anywhere advances it. While a line is on screen
// the world waits — clicks go to the dialogue, never to the scene.
export function dialogueOpen(state) {
  return state.dialogue.length > 0;
}

export function currentLine(state) {
  return state.dialogue[0] ?? null;
}

/** Advance one line; returns true when a line was showing. */
export function advanceDialogue(state) {
  if (state.dialogue.length === 0) return false;
  state.dialogue.shift();
  return true;
}
