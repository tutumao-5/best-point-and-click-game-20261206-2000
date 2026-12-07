// The Last Lighthouse — state: one plain object holds the whole game, so a
// screenshot stage, a save, or a test can build it, read it, and reset it.
import { STORM_SECONDS } from './config.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', WIN: 'win', LOSE: 'lose' };
export const SCENES = { CLIFF: 'cliff', HALL: 'hall', LAMP: 'lamp', BOATHOUSE: 'boathouse', CHAPEL: 'chapel' };

export function createState() {
  return {
    screen: SCREENS.TITLE,
    scene: SCENES.CLIFF,
    // Wren's position; walking is a tween toward walkTarget.
    x: 300,
    y: 596,
    facing: 1, // 1 right, -1 left
    walking: false,
    walkTarget: null, // {x, y, then: {kind, ...}} — what happens on arrival
    timeLeft: STORM_SECONDS,
    elapsed: 0,
    inventory: [], // item ids in the order taken
    selectedItem: null, // item id armed for use on a hotspot, or null
    flags: {
      fishTaken: false,
      gullFed: false,
      keyTaken: false,
      doorUnlocked: false,
      matchesTaken: false,
      oilTaken: false,
      ragTaken: false,
      crowbarTaken: false,
      beamCleared: false,
      lampOiled: false,
      lensClean: false,
      lampLit: false,
      keeperMet: false,
      noteRead: false,
      logRead: false,
      shipSeen: false,
      // the boathouse, down the stone steps from the cliff
      tomasMet: false,
      netCleared: false,
      ropeTaken: false,
      boatLashed: false,
      chestKeyTaken: false,
      chestOpened: false,
      spareOilTaken: false,
      flareTaken: false,
      signalLit: false,
      lampHalf: false,
      sparePoured: false,
      // the chapel, up the stone steps: Maren, the bell, the logbook
      marenMet: false,
      bellRings: 0,
      bellSwing: -10,
      chapelKeyTaken: false,
      chapelChestOpened: false,
      logbookTaken: false,
      logbookRead: false,
      mirrorTaken: false,
      mirrorPolished: false,
      // the signal: flashed from the lit lamp, SAFE in Morse
      signalSent: false,
      morseOpen: false,
      morseTapped: '',
      morseFlash: -10,
      journalOpen: false,
      journalPage: 0,
    },
    dialogue: [], // queued {speaker, text}; the first is on screen
    message: '', // one-line floating note (wrong use, hints); '' hides it
    messageUntil: 0,
    score: 0,
    best: 0,
    muted: false,
    // animation clocks, driven by the loop's now
    now: 0,
    stepClock: 0,
    thunderIn: 7 + Math.random() * 9,
  };
}

export function resetRun(state) {
  const fresh = createState();
  fresh.best = state.best;
  fresh.muted = state.muted;
  Object.assign(state, fresh);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** Push dialogue lines; the dialogue box shows the first until clicked. */
export function say(state, speaker, lines) {
  for (const text of lines) state.dialogue.push({ speaker, text });
}

/** A short floating note above the inventory strip. */
export function note(state, text) {
  state.message = text;
  state.messageUntil = state.now + 3.2;
}

/** Keeper Bram remembers what Wren has already done: his greeting changes. */
export function keeperStage(state) {
  const f = state.flags;
  if (f.lampLit) return 'lit';
  if (f.beamCleared) return 'beam';
  if (f.oilTaken) return 'oil';
  if (f.doorUnlocked) return 'inside';
  return 'first';
}
