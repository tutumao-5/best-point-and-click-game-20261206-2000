// The Last Lighthouse — story: every item, hotspot and line of dialogue.
// Puzzles are solved from the story, not by combining everything with
// everything: the gull wants the fish, the door wants the key, the beam wants
// the crowbar, the lamp wants oil, a clean lens, and a match — in that order.
// The boathouse, down the stone steps, holds the rest of the night: the
// spare oil the lamp is thirsty for, and the flare the ship needs to see.

import { BOATHOUSE_ITEMS, BOATHOUSE_HOTSPOTS, BOATHOUSE_ENTRY, BOATHOUSE_NAME } from './boathouseStory.js';
import { CHAPEL_ITEMS, CHAPEL_HOTSPOTS, CHAPEL_ENTRY, CHAPEL_NAME } from './chapelStory.js';

export const ITEMS = {
  fish: { name: 'Smoked Fish', blurb: 'Still warm from the smokehouse. The gull can smell it from here.' },
  key: { name: 'Brass Key', blurb: 'Heavy, green at the edges. It fits the lighthouse door.' },
  matches: { name: 'Matches', blurb: 'A waxed box, dry inside. Strike one on the lamp.' },
  oil: { name: 'Oil Can', blurb: 'Lamp oil, half full. Enough for one long night.' },
  rag: { name: 'Clean Rag', blurb: 'Keeper Bram keeps it by the door for the lens.' },
  crowbar: { name: 'Crowbar', blurb: 'Short, iron, stubborn. Made for beams that fell in a gale.' },
  ...BOATHOUSE_ITEMS,
  ...CHAPEL_ITEMS,
};

// A hotspot is { id, rect:[x,y,w,h], verb, when(state) } — `when` hides it
// once its job is done, so the scene only ever shows what still matters.
export const HOTSPOTS = {
  cliff: [
    { id: 'bucket', rect: [150, 512, 100, 96], verb: 'Take the fish', when: (s) => !s.flags.fishTaken },
    { id: 'gull', rect: [398, 246, 116, 118], verb: 'Talk to the gull', when: () => true },
    { id: 'keySpot', rect: [418, 556, 64, 44], verb: 'Take the brass key', when: (s) => s.flags.gullFed && !s.flags.keyTaken },
    { id: 'door', rect: [842, 296, 136, 264], verb: 'Open the lighthouse door', when: () => true },
    { id: 'notice', rect: [616, 372, 96, 118], verb: 'Read the notice board', when: () => true },
    { id: 'post', rect: [1082, 396, 72, 158], verb: 'Look at the broken lantern post', when: () => true },
    BOATHOUSE_ENTRY,
    CHAPEL_ENTRY,
  ],
  hall: [
    { id: 'keeper', rect: [268, 372, 118, 218], verb: 'Talk to Keeper Bram', when: () => true },
    { id: 'matches', rect: [536, 448, 76, 56], verb: 'Take the matches', when: (s) => !s.flags.matchesTaken },
    { id: 'oil', rect: [798, 326, 76, 64], verb: 'Take the oil can', when: (s) => !s.flags.oilTaken },
    { id: 'rag', rect: [148, 326, 62, 84], verb: 'Take the clean rag', when: (s) => !s.flags.ragTaken },
    { id: 'toolbox', rect: [976, 516, 96, 74], verb: 'Open the toolbox', when: (s) => !s.flags.crowbarTaken },
    { id: 'beam', rect: [1052, 276, 124, 244], verb: 'Look at the fallen beam', when: (s) => !s.flags.beamCleared },
    { id: 'stairs', rect: [1062, 296, 112, 224], verb: 'Climb to the lamp room', when: (s) => s.flags.beamCleared },
    { id: 'exit', rect: [38, 478, 84, 112], verb: 'Step back outside', when: () => true },
  ],
  lamp: [
    { id: 'lens', rect: [556, 196, 168, 136], verb: 'Look at the great lens', when: () => true },
    { id: 'lamp', rect: [588, 330, 104, 156], verb: 'Look at the lamp', when: () => true },
    { id: 'logbook', rect: [948, 496, 96, 64], verb: 'Read the logbook', when: () => true },
    { id: 'window', rect: [146, 216, 136, 168], verb: 'Look out at the storm', when: () => true },
    { id: 'stairsDown', rect: [38, 498, 84, 112], verb: 'Go back downstairs', when: () => true },
  ],
  boathouse: BOATHOUSE_HOTSPOTS,
  chapel: CHAPEL_HOTSPOTS,
};

export function visibleHotspots(state) {
  return HOTSPOTS[state.scene].filter((h) => h.when(state));
}

export const SCENE_NAMES = {
  cliff: 'The Cliff Path',
  hall: 'The Lighthouse Hall',
  lamp: 'The Lamp Room',
  boathouse: BOATHOUSE_NAME,
  chapel: CHAPEL_NAME,
};

export const OBJECTIVE = 'Relight the lamp before the ship reaches the rocks.';

export const INTRO_LINES = [
  { speaker: 'Narrator', text: 'Grey Gull Lighthouse. The lamp has gone dark, and a ship is coming in through the storm.' },
  { speaker: 'Wren', text: 'One night. One lamp. I can do this — I just need oil, a clean lens, and a match.' },
];

export const KEEPER_LINES = {
  first: [
    { speaker: 'Keeper Bram', text: 'Wren! Thank the tide you came. The lamp is out, and my knees will not climb those stairs tonight.' },
    { speaker: 'Keeper Bram', text: 'Oil is on the shelf, matches on the table. The gale brought the stair beam down — the crowbar is in the toolbox.' },
    { speaker: 'Wren', text: 'Oil, matches, crowbar. And the lens rag by the door. I have got this, Bram.' },
  ],
  inside: [
    { speaker: 'Keeper Bram', text: 'The door was locked, was it? A gull stole the spare key years ago. Clever birds. Cruel birds.' },
    { speaker: 'Keeper Bram', text: 'Oil, matches, crowbar — and mind the lens rag. A dirty lens throws no light at all.' },
  ],
  oil: [
    { speaker: 'Keeper Bram', text: 'Good — you have the oil. Now the lens: wipe it with the rag till it shines, or the light will not carry.' },
    { speaker: 'Keeper Bram', text: 'Then a match, and only then. A dry wick and a dirty lens will only waste your matches.' },
  ],
  beam: [
    { speaker: 'Keeper Bram', text: 'The stairs are clear! Up you go, Wren. Oil, clean lens, then the match. In that order.' },
    { speaker: 'Keeper Bram', text: 'I will watch from here. If the light comes on, I will know. The whole coast will know.' },
  ],
  lit: [
    { speaker: 'Keeper Bram', text: 'There she burns! Look at her go — the Mary Anning is turning away from the rocks!' },
    { speaker: 'Keeper Bram', text: 'You did it, Wren. Keeper of the light, tonight. Keeper of the light, for good.' },
  ],
};

export const LOOK_LINES = {
  notice: [
    { speaker: 'Notice board', text: 'NOTICE — Lamp oil is kept on the hall shelf. Matches on the table. The spare key hangs by the—' },
    { speaker: 'Notice board', text: 'Someone tore the bottom of the notice off. Underneath, in pencil: “the gull took it. — B.”' },
  ],
  post: [
    { speaker: 'Wren', text: 'The old lantern post, snapped clean in the gale. It used to guide the path up the cliff.' },
    { speaker: 'Wren', text: 'Nothing to fix it with tonight. The lighthouse lamp matters more.' },
  ],
  logbook: [
    { speaker: 'Logbook', text: '“Third night of the gale. If the lamp fails, Grey Gull cannot warn the ships. God keep the Mary Anning.”' },
    { speaker: 'Wren', text: 'The Mary Anning. That is the ship out there tonight.' },
  ],
  window: [
    { speaker: 'Wren', text: 'Through the glass: a ship’s lights, fighting the swell. It is closer than I would like.' },
    { speaker: 'Wren', text: 'It needs the light. Soon.' },
  ],
  beam: [
    { speaker: 'Wren', text: 'The stair beam came down in the gale and wedged itself across the steps. I cannot climb past it.' },
    { speaker: 'Wren', text: 'Something iron could pry it loose. The toolbox, maybe.' },
  ],
};

export const WIN_LINES = [
  { speaker: 'Narrator', text: 'The lamp catches — gold light sweeps the sea. Out on the water, the Mary Anning turns away from the rocks.' },
  { speaker: 'Wren', text: 'Grey Gull Lighthouse is lit again. And so am I.' },
];

export const LOSE_TEXT = 'The storm timer runs out. Far below, wood breaks on stone. The Mary Anning never saw the light.';
