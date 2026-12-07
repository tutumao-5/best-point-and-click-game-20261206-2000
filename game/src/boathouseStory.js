// The Last Lighthouse — the boathouse: story data for the fourth scene.
// Old Tomas keeps his rowboat and his sea chest down the stone steps from
// the cliff. Wren comes here for two things the lamp cannot do without:
// the spare flask of lamp oil in the sea chest, and the signal flare in
// the boat's stern locker, which the ship needs to see while she climbs.
//
// The chain, in story order: talk to Tomas, pull the tangled net aside to
// reach the chest key, open the sea chest for the spare oil — and lash the
// rowboat's loose oar down with the coiled rope, so Tomas trusts Wren with
// the flare. Nothing here is solved by combining everything with
// everything: the net wants hands, the chest wants its key, the oar wants
// the rope, the cliff post wants the flare.
import { SCENES } from './state.js';

export const BOATHOUSE_SCENE = SCENES.BOATHOUSE;

// The way down: stone steps at the foot of the cliff path, on the cliff
// scene. The glint and the verb are the signpost; the painting shows the
// steps cut into the rock at the bottom-left of the cliff.
export const BOATHOUSE_ENTRY = {
  id: 'steps',
  rect: [40, 520, 100, 76],
  verb: 'Climb down to the boathouse',
  when: () => true,
};

// Four new things to carry: the rope that lashes the oar, the key that
// opens the sea chest, the spare oil the lamp is thirsty for, and the
// flare that warns the ship while Wren climbs to the lamp room.
export const BOATHOUSE_ITEMS = {
  rope: { name: 'Tarred Rope', blurb: 'A short coil, sticky with tar. Strong enough to hold an oar in a gale.' },
  chestKey: { name: 'Sea-Chest Key', blurb: 'Small, brass, green with salt. It fits the padlock on Tomas’s sea chest.' },
  spareOil: { name: 'Spare Oil Flask', blurb: 'A squat tin flask, full to the brim. Enough to finish filling the lamp.' },
  flare: { name: 'Signal Flare', blurb: 'Red, fat, and dry in its waxed paper. One pull, and it burns bright red.' },
};

// A hotspot is { id, rect:[x,y,w,h], verb, when(state) } — `when` hides it
// once its job is done, so the scene only ever shows what still matters.
// The stern locker sits inside the boat's own rectangle on purpose: it is
// listed after the boat, so it answers the click first once it appears.
export const BOATHOUSE_HOTSPOTS = [
  { id: 'exitBoat', rect: [36, 300, 100, 170], verb: 'Climb back up to the cliff', when: () => true },
  { id: 'buoys', rect: [56, 500, 100, 90], verb: 'Look at the painted buoys', when: () => true },
  { id: 'tomas', rect: [240, 330, 130, 260], verb: 'Talk to Old Tomas', when: () => true },
  { id: 'lantern', rect: [430, 170, 80, 100], verb: 'Look at the hanging lantern', when: () => true },
  { id: 'net', rect: [520, 370, 180, 130], verb: 'Pull the tangled net aside', when: (s) => !s.flags.netCleared },
  { id: 'hook', rect: [690, 300, 60, 70], verb: 'Take the sea-chest key', when: (s) => s.flags.netCleared && !s.flags.chestKeyTaken },
  { id: 'ropeCoil', rect: [880, 290, 90, 90], verb: 'Take the coiled rope', when: (s) => !s.flags.ropeTaken },
  { id: 'boat', rect: [700, 430, 340, 160], verb: 'Look at the rowboat', when: () => true },
  { id: 'locker', rect: [990, 460, 60, 60], verb: 'Take the signal flare', when: (s) => s.flags.boatLashed && !s.flags.flareTaken },
  { id: 'chest', rect: [1070, 470, 140, 120], verb: 'Open the sea chest', when: () => true },
];

export const BOATHOUSE_NAME = 'The Boathouse';

// Old Tomas has seen sixty winters on this coast, and he remembers what
// Wren has already done for him: his greeting changes as the net is
// cleared, the oar is lashed, and the oil and flare are in her hands.
export const TOMAS_LINES = {
  first: [
    { speaker: 'Old Tomas', text: 'Well, well. Young Wren, out in this weather? Your lamp is dark — I can see it from here.' },
    { speaker: 'Old Tomas', text: 'Spare oil? Aye, there is a flask in my sea chest. But the key hangs behind that cursed net, and these old arms cannot reach past the tangle.' },
    { speaker: 'Old Tomas', text: 'And mind the rowboat — the gale shook her oar loose. Lash it down with the rope on the peg first, or the next wave takes the boat, chest and all.' },
    { speaker: 'Wren', text: 'Net aside, key, chest — and lash the oar. Then the lamp. I have got this, Tomas.' },
  ],
  net: [
    { speaker: 'Old Tomas', text: 'There is the nail! The key hangs right there, behind where the net was. Take it, lass.' },
    { speaker: 'Old Tomas', text: 'The chest is padlocked, mind. And the oar still wants lashing before the sea takes my boat.' },
  ],
  rope: [
    { speaker: 'Old Tomas', text: 'That is the rope, aye. Tie the oar down tight — the boat will thank you, and so will I.' },
    { speaker: 'Old Tomas', text: 'Once she is fast, the flare in the stern locker is yours. The ship will want a light while you climb.' },
  ],
  lashed: [
    { speaker: 'Old Tomas', text: 'Oar is fast! Good hands, Wren. The flare is in the stern locker — take it, and mind the ship.' },
    { speaker: 'Old Tomas', text: 'Fire it at the old lantern post on the cliff. Then up to the lamp, with the spare oil. Go on!' },
  ],
  done: [
    { speaker: 'Old Tomas', text: 'Oil and flare, both in your hands. Go on, lass — light that lamp, and bring my coast home safe.' },
    { speaker: 'Wren', text: 'I will, Tomas. Keep the boat safe — I will keep the light.' },
  ],
  lit: [
    { speaker: 'Old Tomas', text: 'There she burns! I saw the flare, then the lamp — the Mary Anning is turning away from the rocks!' },
    { speaker: 'Old Tomas', text: 'You did it, Wren. The coast will be telling this one for years.' },
  ],
};

// Lines for looking, not using: the boathouse is worth re-reading.
export const BOATHOUSE_LOOK = {
  lantern: [
    { speaker: 'Wren', text: 'A storm lantern, swaying on its hook. Its flame is small and steady — it has burned through worse nights than this.' },
    { speaker: 'Wren', text: 'Tomas keeps it lit for the boats that come home late. Tonight, it lights my way to the chest.' },
  ],
  buoys: [
    { speaker: 'Wren', text: 'A stack of painted buoys — red, white, green — each one marked with a boat’s name in Tomas’s careful hand.' },
    { speaker: 'Wren', text: 'The top one reads “MARY ANNING”. The same name as the ship out in the storm.' },
  ],
  net: [
    { speaker: 'Wren', text: 'A fishing net, tangled into a knot the size of a dog, hanging over the wall. Something small and brass glints behind it.' },
    { speaker: 'Wren', text: 'If I pull the net aside, I can reach whatever is hanging on that nail.' },
  ],
  boatBefore: [
    { speaker: 'Wren', text: 'Tomas’s rowboat, beached on rollers. Her oar has shaken loose and rattles against the gunwale with every gust.' },
    { speaker: 'Wren', text: 'The stern locker is shut. Tomas said the flare is in there — but first, the oar wants lashing.' },
  ],
  boatAfter: [
    { speaker: 'Wren', text: 'The oar is lashed down tight with tarred rope. The boat sits steady now, whatever the sea throws at her.' },
    { speaker: 'Wren', text: 'The stern locker stands open, waiting. Tomas said the flare inside is mine.' },
  ],
  chestLocked: [
    { speaker: 'Wren', text: 'Tomas’s sea chest: oak, iron-banded, padlocked. The spare oil flask is inside — if I had the key.' },
    { speaker: 'Wren', text: 'Tomas said the key hangs on a nail behind the tangled net.' },
  ],
  chestOpen: [
    { speaker: 'Wren', text: 'The sea chest stands open: coils of line, a brass compass, and the spare oil flask, safe and dry.' },
    { speaker: 'Wren', text: 'Everything a sailor needs to come home. Tonight, it is everything a lighthouse needs, too.' },
  ],
};
