// The Last Lighthouse — the chapel's puzzles: what happens when Wren
// arrives somewhere up the chapel steps. Old Maren remembers what the
// player has done: the bell, the key, the chest, the logbook, and the
// mirror. The lamp answers for the signal, and the logbook hotspot in the
// lamp room answers for the journal, once the book is in hand.
import { SCENES, hasItem, giveItem, say, note } from './state.js';
import { ITEMS } from './story.js';
import { sfx } from './audio.js';
import { openMorse } from './morse.js';
import { openJournal } from './journal.js';

const CHAPEL_PLAIN = {
  maren(state) {
    const f = state.flags;
    sfx.talk();
    if (!f.marenMet) {
      f.marenMet = true;
      say(state, 'Maren', [
        'Well now — Wren, is it? I keep the chapel bell for ships in trouble.',
        'Your lamp is dark, and the Mary Anning is out there in the swell. She will never see a plain light through this storm — she watches for a word, flashed in Morse.',
        "My husband's logbook holds the word. But first, the bell: three rings for a ship in trouble. Pull the rope, slow and steady.",
      ]);
      return;
    }
    if (f.lampLit) {
      say(state, 'Maren', ['The light! Now flash her the word, love — SAFE, the way his book says.']);
      return;
    }
    if (f.logbookTaken && !f.logbookRead) {
      say(state, 'Maren', ['Read the book, love — the signal is on the first page, in his own hand.']);
      return;
    }
    if (f.chapelKeyTaken && !f.chapelChestOpened) {
      say(state, 'Maren', ['The little chest under the window, love. The key fits it.']);
      return;
    }
    if (f.bellRings < 3) {
      say(state, 'Maren', ['A ship in trouble gets three rings, love. Pull the rope — three times, slow.']);
      return;
    }
    say(state, 'Maren', ['The storm will not wait, love. Ring the bell, take the key, read his book.']);
  },

  bellRope(state) {
    const f = state.flags;
    if (f.bellRings >= 3) {
      say(state, 'Maren', ['Three rings is the rule, love. The ship will hear the lamp now.']);
      return;
    }
    f.bellRings += 1;
    f.bellSwing = state.now;
    sfx.unlock();
    if (f.bellRings === 1) {
      say(state, 'Narrator', ['The bell tolls once, low and deep, and the gulls lift off the roof.']);
    } else if (f.bellRings === 2) {
      say(state, 'Narrator', ['The bell tolls twice. Somewhere below, the sea answers against the rocks.']);
    } else {
      giveItem(state, 'chapelKey');
      f.chapelKeyTaken = true;
      say(state, 'Maren', [
        'Three rings for a ship in trouble — my husband’s rule.',
        'Take the key, love. His logbook sleeps in the little chest under the window.',
      ]);
    }
  },

  chest(state) {
    const f = state.flags;
    if (f.chapelChestOpened) {
      say(state, 'Wren', [f.logbookTaken ? 'The chest stands open and empty.' : 'The chest stands open.']);
      return;
    }
    if (hasItem(state, 'chapelKey')) {
      say(state, 'Wren', ['Locked fast — but the chapel key Maren gave me should fit.']);
      return;
    }
    say(state, 'Wren', ['A little sea chest, locked fast. Maren will know where the key is kept.']);
  },

  mirror(state) {
    const f = state.flags;
    if (!f.mirrorTaken) {
      f.mirrorTaken = true;
      giveItem(state, 'mirror');
      sfx.pickup();
      say(state, 'Wren', [`Took the ${ITEMS.mirror.name}.`]);
      return;
    }
    if (f.mirrorPolished) {
      say(state, 'Wren', ['The mirror shines like a struck coin. The beam will carry true.']);
      return;
    }
    say(state, 'Wren', ['A brass signal mirror, dull with age. A clean rag would bring the shine back.']);
  },

  window(state) {
    say(state, 'Wren', ['Through the chapel window: rain like thrown gravel, and far out, the Mary Anning’s riding lights, still coming.']);
  },

  altar(state) {
    say(state, 'Wren', ['Two candles burn on the altar, steady against the draught. Somebody still prays for ships here.']);
  },

  chapelExit(state) {
    sfx.door();
    state.scene = SCENES.CLIFF;
    state.x = 1150;
    state.y = 596;
    state.facing = -1;
  },
};

// ---- the two real uses: hotspot + the item it wants ----

const CHAPEL_USES = {
  chest: {
    chapelKey(state) {
      const f = state.flags;
      f.chapelChestOpened = true;
      f.logbookTaken = true;
      giveItem(state, 'logbook');
      sfx.unlock();
      say(state, 'Narrator', ['The key turns on oiled hinges. Inside, wrapped in oilcloth: a leather logbook, the keeper’s own hand on every page.']);
    },
  },
  mirror: {
    rag(state) {
      state.flags.mirrorPolished = true;
      sfx.wipe();
      say(state, 'Wren', ['The rag takes the tarnish off in long strokes. The mirror throws the candlelight back, sharp as a star.']);
    },
  },
};

/** The lamp is lit without winning yet: the ship still needs its signal. */
export function lightLampForSignal(state) {
  state.flags.lampLit = true;
  sfx.strike();
  say(state, 'Wren', [
    'The lamp catches — steady and bright, the lens throwing it far out to sea.',
    'Now the signal. The Mary Anning watches for Maren’s word — click the lamp and flash her SAFE.',
  ]);
  note(state, 'The lamp burns. Click the lamp to signal the ship.');
}

/** Run the arrival action after Wren walks to a hotspot. */
export function tryChapelArrival(state, action) {
  if (!action || action.kind !== 'hotspot') return false;
  const id = action.id;

  // The way up: the stone steps at the top-right of the cliff path.
  if (id === 'chapelPath') {
    sfx.door();
    state.scene = SCENES.CHAPEL;
    state.x = 200;
    state.y = 596;
    state.facing = 1;
    say(state, 'Narrator', ['Up worn stone steps: a little chapel, candlelit against the storm — and an old woman by the bell rope, watching the sea.']);
    return true;
  }

  // The lit lamp answers for the signal, once the logbook has been read.
  if (id === 'lamp' && state.flags.lampLit && !state.flags.signalSent) {
    if (!state.flags.logbookRead) {
      say(state, 'Wren', ['The lamp burns — but the Mary Anning will never pick it out of this storm. Maren’s logbook holds the signal she watches for.']);
      return true;
    }
    openMorse(state);
    return true;
  }

  // The logbook in the lamp room opens the journal, once it is in hand.
  if (id === 'logbook' && hasItem(state, 'logbook')) {
    openJournal(state);
    return true;
  }

  // The chapel's own hotspots only answer in the chapel: the same id can
  // mean another room's thing elsewhere (the boathouse has its own chest).
  if (state.scene !== SCENES.CHAPEL) return false;

  if (!CHAPEL_PLAIN[id] && !CHAPEL_USES[id]) return false;
  const item = action.item ?? null;

  if (item) {
    const use = CHAPEL_USES[id] && CHAPEL_USES[id][item];
    if (!use) {
      sfx.wrong();
      note(state, `The ${(ITEMS[item] && ITEMS[item].name) || item} doesn't work there.`);
    } else {
      use(state);
    }
    // Using an item spends the arming, whether it worked or not.
    state.selectedItem = null;
    return true;
  }

  CHAPEL_PLAIN[id](state);
  return true;
}
