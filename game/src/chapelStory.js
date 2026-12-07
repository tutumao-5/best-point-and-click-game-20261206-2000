// The Last Lighthouse — the chapel: the fifth scene, up the worn stone
// steps from the cliff path. Old Maren keeps the bell here for ships in
// trouble, and her husband's logbook sleeps in the little chest under the
// window. The logbook holds the word the Mary Anning watches for.

export const CHAPEL_NAME = 'The Old Chapel';

// The way up: stone steps at the top-right of the cliff path, cut into the
// rock beside the broken lantern post.
export const CHAPEL_ENTRY = {
  id: 'chapelPath',
  rect: [1176, 180, 96, 180],
  verb: 'Climb the chapel steps',
  when: () => true,
};

export const CHAPEL_ITEMS = {
  chapelKey: {
    name: 'Chapel Key',
    blurb: "Iron, warm from Maren's hand. It fits the little chest under the chapel window.",
  },
  logbook: {
    name: "Keeper's Logbook",
    blurb: "Maren's husband kept it in a steady hand. The first page holds the signal.",
  },
  mirror: {
    name: 'Signal Mirror',
    blurb: 'Brass, dull with age. A clean rag would bring the shine back.',
  },
};

// A hotspot is { id, rect:[x,y,w,h], verb, when(state) } — `when` hides it
// once its job is done, so the scene only ever shows what still matters.
export const CHAPEL_HOTSPOTS = [
  { id: 'maren', rect: [860, 380, 120, 216], verb: 'Talk to Old Maren', when: () => true },
  { id: 'bellRope', rect: [800, 170, 70, 230], verb: 'Pull the bell rope', when: (s) => s.flags.bellRings < 3 },
  { id: 'chest', rect: [170, 480, 190, 116], verb: 'Look at the chapel chest', when: () => true },
  { id: 'mirror', rect: [540, 210, 130, 150], verb: 'Take the signal mirror', when: (s) => !s.flags.mirrorPolished },
  { id: 'window', rect: [280, 140, 210, 210], verb: 'Look through the chapel window', when: () => true },
  { id: 'altar', rect: [1060, 400, 150, 196], verb: 'Look at the altar', when: () => true },
  { id: 'chapelExit', rect: [36, 470, 92, 126], verb: 'Step back down to the cliff', when: () => true },
];

// The word the Mary Anning watches for, flashed from the lamp in Morse:
// S is three shorts, A is short-long, F is short-short-long-short, E is
// one short. Ten flashes in all.
export const MORSE_WORD = 'SAFE';
export const MORSE_TARGET = '....-..-..';
export const MORSE_LETTERS = [
  { letter: 'S', code: '...' },
  { letter: 'A', code: '.-' },
  { letter: 'F', code: '..-.' },
  { letter: 'E', code: '.' },
];
