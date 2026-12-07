// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one sets the
// real world state to a moment a player can actually reach, then the main loop
// paints it twice and sets window.__shotReady — so every screenshot is a
// frame of the game itself, never a mock-up.
import { INTRO, LINES } from './story.js';
import { SCREEN_PLAY, SCREEN_WIN } from './world.js';

function midGame(world) {
  world.start();
  const state = world.state;
  state.flags.talkedKeeper = true;
  state.flags.readMap = true;
  state.flags.hasLantern = true;
  state.flags.hasOil = true;
  if (!state.inventory.includes('lantern')) state.inventory.push('lantern');
  if (!state.inventory.includes('oil')) state.inventory.push('oil');
}

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'play') {
    midGame(world);
    state.codeOpen = true;
    state.codeDigits = [2, 4, 7];
    world.say([{ speaker: 'Mira', text: 'Gull — 2. Star — 4. Wave — 7. The lock is waiting for its numbers.' }]);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'puzzle') {
    midGame(world);
    state.flags.chestOpen = true;
    state.flags.lanternWicked = true;
    state.flags.lanternOiled = true;
    state.flags.lanternLit = true;
    state.inventory = state.inventory.filter((item) => item !== 'oil' && item !== 'wick');
    world.say(LINES.combineMatch);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    midGame(world);
    state.flags.chestOpen = true;
    state.flags.lanternWicked = true;
    state.flags.lanternOiled = true;
    state.flags.lanternLit = true;
    state.flags.beaconLit = true;
    state.inventory = state.inventory.filter((item) => item !== 'oil' && item !== 'wick');
    state.screen = SCREEN_WIN;
    state.winSeconds = 214;
    world.say(LINES.win);
    return { screen: SCREEN_WIN, best: 214 };
  }
  // start (and any other name): the opening moment.
  world.start();
  world.say([INTRO]);
  return { screen: SCREEN_PLAY, best: 0 };
}
