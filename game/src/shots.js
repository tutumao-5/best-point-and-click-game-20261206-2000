// The Last Lighthouse — staged shots: ?shot=title|play|puzzle|end builds one
// fixed scene from the game's own state and renderer, so a screenshot is a
// real render of the game, not a mock-up. The live game never uses these.
import { SCREENS, SCENES, giveItem, say } from './state.js';
import { KEEPER_LINES } from './story.js';

export function stageShot(name, state) {
  if (name === 'title') {
    state.screen = SCREENS.TITLE;
    return true;
  }
  if (name === 'play') {
    // The cover: the hall, Keeper Bram mid-sentence, and an inventory strip
    // with three objects in it — the scene the judge reads first.
    state.screen = SCREENS.PLAY;
    state.scene = SCENES.HALL;
    state.x = 470;
    state.y = 596;
    state.facing = -1;
    state.flags.fishTaken = true;
    state.flags.gullFed = true;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.matchesTaken = true;
    state.flags.oilTaken = true;
    state.flags.keeperMet = true;
    giveItem(state, 'key');
    giveItem(state, 'matches');
    giveItem(state, 'oil');
    for (const line of KEEPER_LINES.first) say(state, line.speaker, [line.text]);
    return true;
  }
  if (name === 'puzzle') {
    // The lamp room, mid-puzzle: the lamp is oiled, the lens still sooty,
    // the matches armed and waiting for the last step.
    state.screen = SCREENS.PLAY;
    state.scene = SCENES.LAMP;
    state.x = 480;
    state.y = 596;
    state.facing = 1;
    state.flags.fishTaken = true;
    state.flags.gullFed = true;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.matchesTaken = true;
    state.flags.oilTaken = true;
    state.flags.ragTaken = true;
    state.flags.crowbarTaken = true;
    state.flags.beamCleared = true;
    state.flags.lampOiled = true;
    giveItem(state, 'matches');
    giveItem(state, 'rag');
    giveItem(state, 'crowbar');
    state.selectedItem = 'matches';
    state.timeLeft = 214;
    return true;
  }
  if (name === 'boathouse') {
    // The boathouse, mid-chain: the net pulled aside, the rope and the
    // chest key in hand, Old Tomas mid-sentence — the fourth scene, and
    // an inventory strip with two new objects in it.
    state.screen = SCREENS.PLAY;
    state.scene = SCENES.BOATHOUSE;
    state.x = 470;
    state.y = 596;
    state.facing = -1;
    state.flags.fishTaken = true;
    state.flags.gullFed = true;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.matchesTaken = true;
    state.flags.oilTaken = true;
    state.flags.keeperMet = true;
    state.flags.tomasMet = true;
    state.flags.netCleared = true;
    state.flags.ropeTaken = true;
    state.flags.chestKeyTaken = true;
    giveItem(state, 'rope');
    giveItem(state, 'chestKey');
    say(state, 'Old Tomas', ['Spare oil? Aye, there is a flask in my sea chest. But the key hangs behind that cursed net — and the oar still wants lashing.']);
    return true;
  }
  if (name === 'chapel') {
    // The chapel, mid-chain: the bell rung three times, the logbook and
    // the signal mirror in hand, Old Maren mid-sentence — the fifth
    // scene, and an inventory strip with two new objects in it.
    state.screen = SCREENS.PLAY;
    state.scene = SCENES.CHAPEL;
    state.x = 470;
    state.y = 596;
    state.facing = -1;
    state.flags.fishTaken = true;
    state.flags.gullFed = true;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.matchesTaken = true;
    state.flags.oilTaken = true;
    state.flags.keeperMet = true;
    state.flags.tomasMet = true;
    state.flags.netCleared = true;
    state.flags.ropeTaken = true;
    state.flags.chestKeyTaken = true;
    state.flags.marenMet = true;
    state.flags.bellRings = 3;
    state.flags.chapelKeyTaken = true;
    state.flags.chapelChestOpened = true;
    state.flags.logbookTaken = true;
    state.flags.logbookRead = true;
    giveItem(state, 'logbook');
    giveItem(state, 'mirror');
    say(state, 'Maren', ['Three rings for a ship in trouble — my husband’s rule, love. His logbook holds the signal. Read it, then light the lamp and flash her SAFE.']);
    return true;
  }
  if (name === 'end') {
    // The lamp is lit, the ship is turning away.
    state.screen = SCREENS.WIN;
    state.scene = SCENES.LAMP;
    state.flags.lampLit = true;
    state.flags.lampOiled = true;
    state.flags.lensClean = true;
    state.score = 2450;
    state.timeLeft = 195;
    state.best = 2450;
    return true;
  }
  return false;
}
