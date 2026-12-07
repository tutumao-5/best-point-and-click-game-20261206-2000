# The Last Lighthouse — a point & click adventure

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tutumao-5/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tutumao-5/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
· referral code: `h0gjmsm5`

You are Wren, apprentice keeper of Grey Gull Lighthouse. The lamp has gone
dark on the night of the storm, and the ship *Mary Anning* is coming in
through the swell. Relight the lamp before she reaches the rocks — six
minutes on the storm clock, and the sea does not wait.

Pure hand-written Canvas/JavaScript — no libraries, no network requests, all
sounds synthesized with WebAudio.

## How to play

Serve `game/` with any static server (or `node serve.ts`) and open it in
desktop Chrome. Click to begin.

| Action | How |
|---|---|
| Walk | Click the ground — Wren walks there first, then the thing answers |
| Look / talk / take | Click a hotspot (gold glints mark what answers back) |
| Use an item | Click it in the inventory strip, then click something in the world |
| Advance dialogue | Click anywhere while a line is showing |
| Read the logbook | Click it in the inventory strip, or press J |
| Mute | M |

- **The puzzle chain, in story order:** feed the smoked fish to the gull to
  get the brass key → unlock the lighthouse door → take matches, oil and the
  rag in the hall, and the crowbar from the toolbox → pry the fallen beam off
  the stairs → down the stone steps to the boathouse: pull the net aside for
  the sea-chest key, open the chest for the spare oil flask, lash the
  rowboat's loose oar with the tarred rope, and take the signal flare from
  the stern locker → fire the flare at the old lantern post on the cliff →
  climb the chapel steps: ring the bell three times for Old Maren, take the
  chapel key, open the little chest for the keeper's logbook, and take the
  signal mirror from the wall (a clean rag brings its shine back) → oil the
  lamp (the hall can only fills it halfway — the spare flask finishes it),
  wipe the great lens clean, then strike a match. The lamp burns — but the
  ship still needs its word: read the logbook, then click the lamp and flash
  SAFE in Morse, and the Mary Anning turns for the light.
  A dry wick or a sooty lens will only waste your time.
- **Old Maren remembers you too:** her greeting changes as you ring the
  bell, take the key, and read the logbook — and again when the light comes on.
- **Keeper Bram remembers you:** his greeting changes as you find the key,
  take the oil, clear the beam — and again when the light comes on.
- **Old Tomas remembers you too:** his greeting changes as you clear the
  net, take the rope, lash the oar — and again when the light comes on.
- **The fail state is real:** when the storm clock runs out, the ship is
  lost. Click to try again.
- **Score:** 500 points for the light, plus 10 for every second left on the
  clock. Best score is kept in this browser.

## Layout

- `game/index.html` — the page, nothing else
- `game/src/main.js` — boot, the one loop, the four screens
- `game/src/boathouse.js` — the fourth scene: the boathouse, Old Tomas, the rowboat and the sea chest
- `game/src/boathouseStory.js` — the boathouse's hotspots, items and Tomas's lines
- `game/src/boathousePuzzles.js` — the boathouse's puzzles, and the lamp's oil (half hall, half spare flask)
- `game/src/chapel.js` — the fifth scene: the chapel, Old Maren, the bell and the little chest
- `game/src/chapelStory.js` — the chapel's hotspots, items, and the Morse word SAFE
- `game/src/chapelPuzzles.js` — the chapel's puzzles, and the lamp's signal
- `game/src/journal.js` — the keeper's logbook, opened from the inventory strip or with J
- `game/src/morse.js` — the signal lamp: flash SAFE to the Mary Anning
- `game/src/config.js` — screen size, storm timer, walk speed, palette
- `game/src/story.js` — items, hotspots, and every line of dialogue
- `game/src/state.js` — the whole game in one plain object
- `game/src/puzzles.js` — what happens when Wren arrives somewhere
- `game/src/walk.js` — click-to-walk movement
- `game/src/dialogue.js` — the dialogue queue
- `game/src/input.js` — mouse, hover cursor, inventory arming
- `game/src/render.js` — every picture: three painted scenes, characters, HUD
- `game/src/audio.js` — WebAudio-synthesised storm, footsteps and chimes
- `game/src/shots.js` — staged screenshot states (`?shot=title|play|puzzle|end`)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `buildDossier`
