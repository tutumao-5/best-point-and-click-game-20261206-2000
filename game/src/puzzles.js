// The Last Lighthouse — puzzles: what happens when Wren arrives at the
// thing she clicked. Every solution comes from the story, never from
// combining everything with everything: the gull wants the fish, the door
// wants the key, the beam wants the crowbar, and the lamp wants oil, then a
// clean lens, then a match — in that order.
//
// The shape of it: USES pairs a hotspot with the one item that works on it
// (each pair has its own little function); PLAIN holds what a hotspot does
// when Wren arrives empty-handed. Anything else is a polite refusal.
import { sfx } from './audio.js';
import { ITEMS, KEEPER_LINES, LOOK_LINES, WIN_LINES } from './story.js';
import { SCENES, SCREENS, giveItem, takeItem, say, note, keeperStage } from './state.js';
import { tryBoathouseArrival, pourHallOil, pourSpareOil, flareBonus } from './boathousePuzzles.js';
import { tryChapelArrival, lightLampForSignal } from './chapelPuzzles.js';

/** Pick something up: set its flag, put it in the inventory, say so. */
function pickUp(state, flag, itemId, line) {
  state.flags[flag] = true;
  giveItem(state, itemId);
  sfx.pickup();
  note(state, line);
}

/** The lamp is lit: the win state, the score, and Bram's last lines. */
function lightTheLamp(state) {
  state.flags.lampLit = true;
  state.screen = SCREENS.WIN;
  state.score = 500 + Math.round(state.timeLeft) * 10 + flareBonus(state);
  sfx.strike();
  sfx.win();
  for (const line of WIN_LINES) say(state, line.speaker, [line.text]);
}

// ---- the five real uses: hotspot + the item it wants ----

const USES = {
  gull: {
    fish(state) {
      takeItem(state, 'fish');
      state.flags.gullFed = true;
      sfx.gull();
      say(state, 'Narrator', ['The gull snatches the fish, gulps it down — and something brass drops from its nest onto the path.']);
      say(state, 'Wren', ['A key! The gull had it all along.']);
    },
  },
  door: {
    key(state) {
      if (state.flags.doorUnlocked) {
        enterHall(state);
        return;
      }
      state.flags.doorUnlocked = true;
      sfx.unlock();
      say(state, 'Narrator', ['The brass key turns with a deep, satisfied clunk. The lighthouse door swings open.']);
    },
  },
  beam: {
    crowbar(state) {
      state.flags.beamCleared = true;
      sfx.pry();
      say(state, 'Narrator', ['You wedge the crowbar under the beam and heave. With a long groan, it gives way and crashes aside.']);
      say(state, 'Wren', ['Stairs are clear. Up to the lamp room — quickly!']);
    },
  },
  lens: {
    rag(state) {
      if (state.flags.lensClean) {
        say(state, 'Wren', ['The lens is spotless. It catches every bit of light in the room.']);
        return;
      }
      state.flags.lensClean = true;
      sfx.wipe();
      say(state, 'Narrator', ['You wipe the lens until it shines. Now the light will carry for miles.']);
    },
  },
  lamp: {
    // The hall oil can only fills the tank halfway; the spare flask from
    // the boathouse finishes the job, in either order (see boathousePuzzles).
    oil(state) {
      pourHallOil(state);
    },
    spareOil(state) {
      pourSpareOil(state);
    },
    matches(state) {
      if (!state.flags.lampOiled) {
        sfx.wrong();
        say(state, 'Wren', ['The wick is dry — a match would only burn out. It needs oil first.']);
      } else if (!state.flags.lensClean) {
        sfx.wrong();
        say(state, 'Wren', ['The lamp would light, but the beam would be too dim through the soot. Clean the lens first.']);
      } else if (!state.flags.signalLit) {
        sfx.wrong();
        say(state, 'Wren', ['Not yet — the ship needs a light while I climb. Fire the signal flare at the old lantern post on the cliff first.']);
      } else if (!state.flags.signalSent) {
        // The lamp burns, but the ship still needs its word: light it now,
        // and flash SAFE from the lamp before the night is won.
        lightLampForSignal(state);
      } else {
        lightTheLamp(state);
      }
    },
  },
};

/** Does this hotspot accept this item at all? */
function acceptsUse(hotspotId, itemId) {
  return typeof USES[hotspotId]?.[itemId] === 'function';
}

/** Step through the lighthouse door into the hall. */
function enterHall(state) {
  sfx.door();
  state.scene = SCENES.HALL;
  state.x = 150;
  state.y = 596;
  say(state, 'Narrator', ['Inside: warm lamplight, the smell of oil — and Keeper Bram, waiting by the stairs.']);
}

// ---- arriving empty-handed: one function per hotspot ----

const PLAIN = {
  // the cliff
  bucket(state) {
    pickUp(state, 'fishTaken', 'fish', `Took the ${ITEMS.fish.name}.`);
    say(state, 'Wren', ['Smoked fish, still warm. Something up here will want this.']);
  },
  gull(state) {
    const f = state.flags;
    if (!f.gullFed) {
      sfx.gull();
      say(state, 'Narrator', ['The gull eyes you, then the bucket, then you again. It is very interested in the bucket.']);
    } else if (!f.keyTaken) {
      say(state, 'Narrator', ['The gull hops aside, pleased with itself. Something brass glints on the path below its nest.']);
    } else {
      sfx.gull();
      say(state, 'Narrator', ['The gull has had its fish. It has no more keys to give, and it knows it.']);
    }
  },
  keySpot(state) {
    pickUp(state, 'keyTaken', 'key', `Took the ${ITEMS.key.name}.`);
  },
  door(state) {
    const f = state.flags;
    if (!f.doorUnlocked) {
      sfx.wrong();
      say(state, 'Wren', ['Locked. The spare key is somewhere out here — Bram’s note said the gull took it.']);
      return;
    }
    enterHall(state);
  },
  notice(state) {
    state.flags.noteRead = true;
    say(state, 'Notice board', LOOK_LINES.notice.map((l) => l.text));
  },
  post(state) {
    say(state, 'Wren', LOOK_LINES.post.map((l) => l.text));
  },

  // the hall
  keeper(state) {
    const stage = keeperStage(state);
    state.flags.keeperMet = true;
    sfx.talk();
    for (const line of KEEPER_LINES[stage]) say(state, line.speaker, [line.text]);
  },
  matches(state) {
    pickUp(state, 'matchesTaken', 'matches', `Took the ${ITEMS.matches.name}.`);
  },
  oil(state) {
    pickUp(state, 'oilTaken', 'oil', `Took the ${ITEMS.oil.name}.`);
  },
  rag(state) {
    pickUp(state, 'ragTaken', 'rag', `Took the ${ITEMS.rag.name}.`);
  },
  toolbox(state) {
    pickUp(state, 'crowbarTaken', 'crowbar', `Took the ${ITEMS.crowbar.name}.`);
    say(state, 'Narrator', ['The toolbox creaks open. Inside, under a coil of rope: a short iron crowbar.']);
  },
  beam(state) {
    say(state, 'Wren', LOOK_LINES.beam.map((l) => l.text));
  },
  stairs(state) {
    sfx.door();
    state.scene = SCENES.LAMP;
    state.x = 140;
    state.y = 596;
    say(state, 'Narrator', ['The lamp room: the great lens, grey with soot — and the lamp beneath it, dark and dry.']);
  },
  exit(state) {
    sfx.door();
    state.scene = SCENES.CLIFF;
    state.x = 880;
    state.y = 596;
  },

  // the lamp room
  lens(state) {
    const f = state.flags;
    if (f.lensClean) say(state, 'Wren', ['The lens is spotless. It catches every bit of light in the room.']);
    else say(state, 'Wren', ['The great lens is grey with soot. No light could shine through that.']);
  },
  lamp(state) {
    const f = state.flags;
    if (f.lampLit) say(state, 'Wren', ['She burns bright and steady.']);
    else if (!f.lampOiled && f.lampHalf) say(state, 'Wren', ['The lamp is only half full of oil. It needs the spare flask from the boathouse chest.']);
    else if (!f.lampOiled && f.sparePoured) say(state, 'Wren', ['The spare flask is in, but the tank still wants the oil can from the hall shelf.']);
    else if (!f.lampOiled) say(state, 'Wren', ['The lamp is dark and dry. It needs oil before any match will do.']);
    else if (!f.lensClean) say(state, 'Wren', ['The lamp is oiled, but the lens above it is still grey with soot.']);
    else if (!f.signalLit) say(state, 'Wren', ['Oil in, lens clean. But the ship needs a light first — the signal flare, at the lantern post on the cliff.']);
    else say(state, 'Wren', ['Oil in, lens clean, flare fired. One match — that is all it needs now.']);
  },
  logbook(state) {
    state.flags.logRead = true;
    say(state, 'Logbook', LOOK_LINES.logbook.map((l) => l.text));
  },
  window(state) {
    state.flags.shipSeen = true;
    say(state, 'Wren', LOOK_LINES.window.map((l) => l.text));
  },
  stairsDown(state) {
    sfx.door();
    state.scene = SCENES.HALL;
    state.x = 1100;
    state.y = 596;
  },
};

/** Run the arrival action after Wren walks to a hotspot. */
export function resolveArrival(state, action) {
  if (!action || action.kind !== 'hotspot') return;
  // The chapel answers its own hotspots, the lamp's signal, and the
  // logbook — before the boathouse and the tables below get their turn.
  if (tryChapelArrival(state, action)) return;
  // The boathouse answers its own hotspots (and the flare on the cliff
  // post); anything it does not know falls through to the tables below.
  if (tryBoathouseArrival(state, action)) return;
  const id = action.id;
  const item = action.item ?? null; // item armed when the hotspot was clicked

  if (item) {
    // An armed item that this hotspot does not want: say so, plainly.
    if (!acceptsUse(id, item)) {
      sfx.wrong();
      note(state, `The ${ITEMS[item].name} doesn't work there.`);
    } else {
      USES[id][item](state);
    }
    // Using an item spends the arming, whether it worked or not.
    state.selectedItem = null;
    return;
  }

  const plain = PLAIN[id];
  if (plain) plain(state);
}

/** The storm timer hit zero: the fail state. */
export function loseGame(state) {
  if (state.screen !== SCREENS.PLAY) return;
  state.screen = SCREENS.LOSE;
  state.dialogue = [];
  sfx.lose();
}

export { hasItem } from './state.js';
