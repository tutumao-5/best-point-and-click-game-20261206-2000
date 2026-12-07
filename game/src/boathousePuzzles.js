// The Last Lighthouse — the boathouse: what happens when Wren arrives.
// The hook `tryBoathouseArrival` is the only thing the old puzzle table
// needs to know: it answers every boathouse hotspot, and the cliff post
// when a flare is armed on it, and returns false for anything else so the
// old table carries on. The lamp's oil logic lives here too, because the
// lamp cannot fill without the boathouse: the hall oil can only fills it
// halfway, and the spare flask from Tomas's sea chest finishes the job,
// in either order.
//
// The shape of it: USES pairs a hotspot with the one item that works on
// it; PLAIN holds what a hotspot does when Wren arrives empty-handed.
// Anything else is a polite refusal, handled by the caller.
import { sfx } from './audio.js';
import { ITEMS } from './story.js';
import { BOATHOUSE_LOOK, TOMAS_LINES } from './boathouseStory.js';
import { SCENES, giveItem, takeItem, hasItem, say, note } from './state.js';

/** Pick something up: set its flag, put it in the inventory, say so. */
function pickUp(state, flag, itemId, line) {
  state.flags[flag] = true;
  giveItem(state, itemId);
  sfx.pickup();
  note(state, line);
}

/** Old Tomas remembers what Wren has already done for him. */
export function tomasStage(state) {
  const f = state.flags;
  if (f.lampLit) return 'lit';
  if (f.spareOilTaken && f.flareTaken) return 'done';
  if (f.boatLashed) return 'lashed';
  if (f.ropeTaken) return 'rope';
  if (f.netCleared) return 'net';
  return 'first';
}

// ---- the three real uses: hotspot + the one item it wants ----

const BOATHOUSE_USES = {
  boat: {
    rope(state) {
      takeItem(state, 'rope');
      state.flags.boatLashed = true;
      sfx.pry();
      say(state, 'Narrator', ['You loop the tarred rope round the oar and the thwart, and pull it tight twice over. The oar sits steady — the boat is safe.']);
      say(state, 'Old Tomas', ['Good hands! The flare in the stern locker is yours now, Wren. The ship will want a light while you climb.']);
    },
  },
  chest: {
    chestKey(state) {
      if (state.flags.chestOpened) {
        say(state, 'Wren', ['The sea chest stands open already. The spare oil flask is inside.']);
        return;
      }
      takeItem(state, 'chestKey');
      state.flags.chestOpened = true;
      sfx.unlock();
      say(state, 'Narrator', ['The little brass key turns, and the padlock springs open. Inside: coils of line, a brass compass — and the spare oil flask, full to the brim.']);
    },
  },
  post: {
    flare(state) {
      takeItem(state, 'flare');
      state.flags.signalLit = true;
      sfx.strike();
      say(state, 'Narrator', ['You pull the flare’s cord and hold it high on the old lantern post. Red light blooms over the cliff path — out on the water, the ship will see it.']);
      say(state, 'Wren', ['That buys the Mary Anning time. Now up to the lamp — quickly!']);
    },
  },
};

/** Does this hotspot accept this item at all? */
function acceptsBoathouseUse(hotspotId, itemId) {
  return typeof BOATHOUSE_USES[hotspotId]?.[itemId] === 'function';
}

// ---- arriving empty-handed: one function per hotspot ----

const BOATHOUSE_PLAIN = {
  // the way down, and the way back up
  steps(state) {
    sfx.door();
    state.scene = SCENES.BOATHOUSE;
    state.x = 120;
    state.y = 596;
    say(state, 'Narrator', ['Down the stone steps: the boathouse, rain coming in through the sea doorway — and Old Tomas, mending his nets by lamplight.']);
  },
  exitBoat(state) {
    sfx.door();
    state.scene = SCENES.CLIFF;
    state.x = 150;
    state.y = 596;
  },

  // the people and things of the boathouse
  tomas(state) {
    const stage = tomasStage(state);
    state.flags.tomasMet = true;
    sfx.talk();
    for (const line of TOMAS_LINES[stage]) say(state, line.speaker, [line.text]);
  },
  lantern(state) {
    say(state, 'Wren', BOATHOUSE_LOOK.lantern.map((l) => l.text));
  },
  buoys(state) {
    say(state, 'Wren', BOATHOUSE_LOOK.buoys.map((l) => l.text));
  },
  net(state) {
    state.flags.netCleared = true;
    sfx.wipe();
    say(state, 'Narrator', ['You haul the tangled net aside and bunch it against the wall. Behind it, on a nail: a small brass key, green with salt.']);
    say(state, 'Wren', ['The sea-chest key. Tomas said it would be here.']);
  },
  hook(state) {
    pickUp(state, 'chestKeyTaken', 'chestKey', `Took the ${ITEMS.chestKey.name}.`);
  },
  ropeCoil(state) {
    pickUp(state, 'ropeTaken', 'rope', `Took the ${ITEMS.rope.name}.`);
    say(state, 'Wren', ['Tarred rope, still sticky. Strong enough to hold an oar in a gale — and the boat’s oar has shaken loose.']);
  },
  boat(state) {
    const f = state.flags;
    if (f.boatLashed) say(state, 'Wren', BOATHOUSE_LOOK.boatAfter.map((l) => l.text));
    else say(state, 'Wren', BOATHOUSE_LOOK.boatBefore.map((l) => l.text));
  },
  locker(state) {
    pickUp(state, 'flareTaken', 'flare', `Took the ${ITEMS.flare.name}.`);
    say(state, 'Old Tomas', ['Mind how you carry it, lass. Fire it at the old lantern post on the cliff — the ship needs to see it.']);
  },
  chest(state) {
    const f = state.flags;
    if (!f.chestOpened) {
      sfx.wrong();
      say(state, 'Wren', BOATHOUSE_LOOK.chestLocked.map((l) => l.text));
    } else if (!f.spareOilTaken) {
      pickUp(state, 'spareOilTaken', 'spareOil', `Took the ${ITEMS.spareOil.name}.`);
      say(state, 'Narrator', ['The spare oil flask, full to the brim. With the hall oil can, the lamp will finally have enough.']);
    } else {
      say(state, 'Wren', BOATHOUSE_LOOK.chestOpen.map((l) => l.text));
    }
  },
};

/**
 * Answer a boathouse arrival (or the flare on the cliff post). Returns
 * true when this module handled the action, false when the caller should
 * run its own table instead. A wrong item on a boathouse hotspot is
 * handled here too — a polite refusal, not a fall-through.
 */
export function tryBoathouseArrival(state, action) {
  if (!action || action.kind !== 'hotspot') return false;
  const id = action.id;
  const item = action.item ?? null;
  if (!BOATHOUSE_PLAIN[id] && !BOATHOUSE_USES[id]) return false;

  if (item) {
    if (!acceptsBoathouseUse(id, item)) {
      sfx.wrong();
      note(state, `The ${ITEMS[item].name} doesn't work there.`);
    } else {
      BOATHOUSE_USES[id][item](state);
    }
    state.selectedItem = null;
    return true;
  }

  BOATHOUSE_PLAIN[id](state);
  return true;
}

// ---- the lamp's oil: half from the hall, half from the boathouse ----

/**
 * Pour the hall oil can into the lamp. On its own it only fills the tank
 * halfway: the lamp needs the spare flask from the boathouse too. When
 * Wren already carries the spare flask, both go in at once.
 */
export function pourHallOil(state) {
  if (state.flags.lampOiled) {
    say(state, 'Wren', ['The lamp is already full of oil.']);
    return;
  }
  if (hasItem(state, 'spareOil') || state.flags.sparePoured) {
    takeItem(state, 'oil');
    takeItem(state, 'spareOil');
    state.flags.lampOiled = true;
    sfx.pour();
    say(state, 'Narrator', ['You pour in the hall oil, then the spare flask from the boathouse. The tank fills to the brim at last — the wick drinks it up, dark and ready.']);
    return;
  }
  takeItem(state, 'oil');
  state.flags.lampHalf = true;
  sfx.pour();
  say(state, 'Narrator', ['You pour the oil in — and it only fills the tank halfway. This lamp is thirstier than one can.']);
  say(state, 'Wren', ['Half full. Tomas keeps a spare flask in his sea chest, down in the boathouse.']);
}

/**
 * Pour the spare flask into the lamp. Before the hall oil it is only a
 * good start; after it, the tank is full and the lamp is ready.
 */
export function pourSpareOil(state) {
  if (state.flags.lampOiled) {
    say(state, 'Wren', ['The lamp is already full of oil.']);
    return;
  }
  takeItem(state, 'spareOil');
  if (state.flags.lampHalf) {
    state.flags.lampOiled = true;
    sfx.pour();
    say(state, 'Narrator', ['You pour the spare flask in after the hall oil. The tank fills to the brim at last — the wick drinks it up, dark and ready.']);
  } else {
    state.flags.sparePoured = true;
    sfx.pour();
    say(state, 'Narrator', ['You pour the spare flask in. Good oil — but the tank still wants the oil can from the hall shelf to fill it.']);
  }
}

/** The lamp is lit: the score now counts the signal flare, when fired. */
export function flareBonus(state) {
  return state.flags.signalLit ? 100 : 0;
}
