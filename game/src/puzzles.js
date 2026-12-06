// The Last Lighthouse — puzzles: what happens when Wren arrives at the
// thing she clicked. Every solution comes from the story: the gull wants
// the fish, the door wants the key, the beam wants the crowbar, and the lamp
// wants oil, then a clean lens, then a match — in that order.
import { sfx } from './audio.js';
import { ITEMS, KEEPER_LINES, LOOK_LINES, WIN_LINES } from './story.js';
import { SCENES, SCREENS, giveItem, takeItem, hasItem, say, note, keeperStage } from './state.js';

function take(state, flag, itemId, line) {
  state.flags[flag] = true;
  giveItem(state, itemId);
  sfx.pickup();
  note(state, line);
}

/** Run the arrival action after Wren walks to a hotspot. */
export function resolveArrival(state, action) {
  if (!action || action.kind !== 'hotspot') return;
  const id = action.id;
  const item = action.item ?? null; // item armed when the hotspot was clicked
  const f = state.flags;

  switch (id) {
    // ---- the cliff ----
    case 'bucket': {
      take(state, 'fishTaken', 'fish', `Took the ${ITEMS.fish.name}.`);
      say(state, 'Wren', ['Smoked fish, still warm. Something up here will want this.']);
      break;
    }
    case 'gull': {
      if (item === 'fish') {
        takeItem(state, 'fish');
        f.gullFed = true;
        sfx.gull();
        say(state, 'Narrator', ['The gull snatches the fish, gulps it down — and something brass drops from its nest onto the path.']);
        say(state, 'Wren', ['A key! The gull had it all along.']);
      } else if (!f.gullFed) {
        sfx.gull();
        say(state, 'Narrator', ['The gull eyes you, then the bucket, then you again. It is very interested in the bucket.']);
      } else if (!f.keyTaken) {
        say(state, 'Narrator', ['The gull hops aside, pleased with itself. Something brass glints on the path below its nest.']);
      } else {
        sfx.gull();
        say(state, 'Narrator', ['The gull has had its fish. It has no more keys to give, and it knows it.']);
      }
      break;
    }
    case 'keySpot': {
      take(state, 'keyTaken', 'key', `Took the ${ITEMS.key.name}.`);
      break;
    }
    case 'door': {
      if (!f.doorUnlocked) {
        if (item === 'key') {
          f.doorUnlocked = true;
          sfx.unlock();
          say(state, 'Narrator', ['The brass key turns with a deep, satisfied clunk. The lighthouse door swings open.']);
        } else {
          sfx.wrong();
          say(state, 'Wren', ['Locked. The spare key is somewhere out here — Bram’s note said the gull took it.']);
        }
      } else {
        sfx.door();
        state.scene = SCENES.HALL;
        state.x = 150;
        state.y = 596;
        say(state, 'Narrator', ['Inside: warm lamplight, the smell of oil — and Keeper Bram, waiting by the stairs.']);
      }
      break;
    }
    case 'notice': {
      f.noteRead = true;
      say(state, 'Notice board', LOOK_LINES.notice.map((l) => l.text));
      break;
    }
    case 'post': {
      say(state, 'Wren', LOOK_LINES.post.map((l) => l.text));
      break;
    }

    // ---- the hall ----
    case 'keeper': {
      const stage = keeperStage(state);
      f.keeperMet = true;
      sfx.talk();
      for (const line of KEEPER_LINES[stage]) say(state, line.speaker, [line.text]);
      break;
    }
    case 'matches': take(state, 'matchesTaken', 'matches', `Took the ${ITEMS.matches.name}.`); break;
    case 'oil': take(state, 'oilTaken', 'oil', `Took the ${ITEMS.oil.name}.`); break;
    case 'rag': take(state, 'ragTaken', 'rag', `Took the ${ITEMS.rag.name}.`); break;
    case 'toolbox': {
      take(state, 'crowbarTaken', 'crowbar', `Took the ${ITEMS.crowbar.name}.`);
      say(state, 'Narrator', ['The toolbox creaks open. Inside, under a coil of rope: a short iron crowbar.']);
      break;
    }
    case 'beam': {
      if (item === 'crowbar') {
        f.beamCleared = true;
        sfx.pry();
        say(state, 'Narrator', ['You wedge the crowbar under the beam and heave. With a long groan, it gives way and crashes aside.']);
        say(state, 'Wren', ['Stairs are clear. Up to the lamp room — quickly!']);
      } else {
        say(state, 'Wren', LOOK_LINES.beam.map((l) => l.text));
      }
      break;
    }
    case 'stairs': {
      sfx.door();
      state.scene = SCENES.LAMP;
      state.x = 140;
      state.y = 596;
      say(state, 'Narrator', ['The lamp room: the great lens, grey with soot — and the lamp beneath it, dark and dry.']);
      break;
    }
    case 'exit': {
      sfx.door();
      state.scene = SCENES.CLIFF;
      state.x = 880;
      state.y = 596;
      break;
    }

    // ---- the lamp room ----
    case 'lens': {
      if (item === 'rag') {
        f.lensClean = true;
        sfx.wipe();
        say(state, 'Narrator', ['You wipe the lens until it shines. Now the light will carry for miles.']);
      } else if (f.lensClean) {
        say(state, 'Wren', ['The lens is spotless. It catches every bit of light in the room.']);
      } else {
        say(state, 'Wren', ['The great lens is grey with soot. No light could shine through that.']);
      }
      break;
    }
    case 'lamp': {
      if (item === 'oil') {
        if (!f.lampOiled) {
          f.lampOiled = true;
          takeItem(state, 'oil');
          sfx.pour();
          say(state, 'Narrator', ['You pour the oil in. The wick drinks it up, dark and ready.']);
        } else {
          say(state, 'Wren', ['The lamp is already full of oil.']);
        }
      } else if (item === 'matches') {
        if (!f.lampOiled) {
          sfx.wrong();
          say(state, 'Wren', ['The wick is dry — a match would only burn out. It needs oil first.']);
        } else if (!f.lensClean) {
          sfx.wrong();
          say(state, 'Wren', ['The lamp would light, but the beam would be too dim through the soot. Clean the lens first.']);
        } else {
          lightTheLamp(state);
        }
      } else if (f.lampLit) {
        say(state, 'Wren', ['She burns bright and steady.']);
      } else if (!f.lampOiled) {
        say(state, 'Wren', ['The lamp is dark and dry. It needs oil before any match will do.']);
      } else if (!f.lensClean) {
        say(state, 'Wren', ['The lamp is oiled, but the lens above it is still grey with soot.']);
      } else {
        say(state, 'Wren', ['Oil in, lens clean. One match — that is all it needs now.']);
      }
      break;
    }
    case 'logbook': {
      f.logRead = true;
      say(state, 'Logbook', LOOK_LINES.logbook.map((l) => l.text));
      break;
    }
    case 'window': {
      f.shipSeen = true;
      say(state, 'Wren', LOOK_LINES.window.map((l) => l.text));
      break;
    }
    case 'stairsDown': {
      sfx.door();
      state.scene = SCENES.HALL;
      state.x = 1100;
      state.y = 596;
      break;
    }
    default: break;
  }

  // An armed item that this hotspot does not want: say so, plainly.
  if (item && !handledUse(id, item)) {
    sfx.wrong();
    note(state, `The ${ITEMS[item].name} doesn't work there.`);
  }
  // Using an item spends the arming, whether it worked or not.
  if (item) state.selectedItem = null;
}

/** The uses that have a real answer; everything else is a polite no. */
function handledUse(hotspotId, itemId) {
  const good = {
    gull: ['fish'],
    door: ['key'],
    beam: ['crowbar'],
    lens: ['rag'],
    lamp: ['oil', 'matches'],
  };
  return (good[hotspotId] ?? []).includes(itemId);
}

function lightTheLamp(state) {
  state.flags.lampLit = true;
  state.screen = SCREENS.WIN;
  state.score = 500 + Math.round(state.timeLeft) * 10;
  sfx.strike();
  sfx.win();
  for (const line of WIN_LINES) say(state, line.speaker, [line.text]);
}

/** The storm timer hit zero: the fail state. */
export function loseGame(state) {
  if (state.screen !== SCREENS.PLAY) return;
  state.screen = SCREENS.LOSE;
  state.dialogue = [];
  sfx.lose();
}

export { hasItem };
