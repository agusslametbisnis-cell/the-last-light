// The game state and every rule in it: what a click does, what an item does to
// another item, and when the story moves forward. The renderer only reads this
// state; it never changes it.
import { CHEST_CODE } from './config.js';
import { LINES, TASKS } from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** Inventory item ids, in the order they first appear. */
export const ITEM_MATCHBOX = 'matchbox';
export const ITEM_NOTE = 'note';
export const ITEM_LANTERN = 'lantern';
export const ITEM_OIL = 'oil';
export const ITEM_WICK = 'wick';

export const ITEM_NAMES = {
  [ITEM_MATCHBOX]: 'Matchbox',
  [ITEM_NOTE]: 'Torn Note',
  [ITEM_LANTERN]: 'Brass Lantern',
  [ITEM_OIL]: 'Oil Can',
  [ITEM_WICK]: 'Beacon Wick',
};

/** The lantern's name changes as the player prepares it. */
export function lanternName(state) {
  const flags = state.flags ?? state;
  if (flags.lanternLit) return 'Lit Lantern';
  if (flags.lanternOiled) return 'Lantern (oiled)';
  if (flags.lanternWicked) return 'Lantern (wicked)';
  return 'Brass Lantern';
}

export function createWorld() {
  const state = {
    screen: SCREEN_TITLE,
    elapsed: 0,
    dialogue: [],
    dialogueIndex: 0,
    /** The line currently shown, or null. */
    line: null,
    flags: {
      talkedKeeper: false,
      readMap: false,
      chestOpen: false,
      hasLantern: false,
      hasOil: false,
      hasWick: false,
      lanternWicked: false,
      lanternOiled: false,
      lanternLit: false,
      beaconLit: false,
    },
    inventory: [ITEM_MATCHBOX, ITEM_NOTE],
    selected: null,
    codeOpen: false,
    codeDigits: [0, 0, 0],
    codeAttempts: 0,
    hover: null,
    focus: 0,
    winSeconds: null,
  };

  function say(lines) {
    state.dialogue = lines.slice();
    state.dialogueIndex = 0;
    state.line = state.dialogue[0] ?? null;
  }

  /** Advance a multi-line dialogue; true when a line was still showing. */
  function advanceDialogue() {
    if (state.dialogue.length === 0) return false;
    state.dialogueIndex += 1;
    if (state.dialogueIndex >= state.dialogue.length) {
      state.dialogue = [];
      state.dialogueIndex = 0;
      state.line = null;
      return false;
    }
    state.line = state.dialogue[state.dialogueIndex];
    return true;
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function tasksDone() {
    const f = state.flags;
    return {
      talk: f.talkedKeeper,
      chest: f.chestOpen,
      lantern: f.lanternLit,
      beacon: f.beaconLit,
    };
  }

  function tasks() {
    const done = tasksDone();
    return TASKS.map((task) => ({ ...task, done: done[task.id] }));
  }

  /** Combine the selected inventory item with the clicked one. */
  function combine(first, second) {
    state.selected = null;
    // Pairs are sorted alphabetically before comparing: 'lantern+oil',
    // 'lantern+matchbox', 'lantern+wick'.
    const pair = [first, second].sort().join('+');
    if (pair === `${ITEM_LANTERN}+${ITEM_OIL}`) {
      if (!state.flags.lanternWicked) { say(LINES.combineOilNoWick); return; }
      if (state.flags.lanternOiled) { say(LINES.combineNothing); return; }
      state.flags.lanternOiled = true;
      state.inventory = state.inventory.filter((item) => item !== ITEM_OIL);
      say(LINES.combineOil);
      return;
    }
    if (pair === `${ITEM_LANTERN}+${ITEM_MATCHBOX}`) {
      if (!state.flags.lanternWicked) { say(LINES.combineMatchNoWick); return; }
      if (!state.flags.lanternOiled) { say(LINES.combineMatchDry); return; }
      if (state.flags.lanternLit) { say(LINES.combineNothing); return; }
      state.flags.lanternLit = true;
      say(LINES.combineMatch);
      return;
    }
    if (pair === `${ITEM_LANTERN}+${ITEM_WICK}`) {
      if (state.flags.lanternWicked) { say(LINES.combineNothing); return; }
      state.flags.lanternWicked = true;
      state.inventory = state.inventory.filter((item) => item !== ITEM_WICK);
      say(LINES.combineWick);
      return;
    }
    if (pair === `${ITEM_MATCHBOX}+${ITEM_WICK}` || pair === `${ITEM_NOTE}+${ITEM_WICK}`) {
      say(LINES.combineWickWrong);
      return;
    }
    if (pair.includes(ITEM_OIL)) { say(LINES.combineOilWrong); return; }
    say(LINES.combineNothing);
  }

  /** Use the selected inventory item on a room hotspot. */
  function useOnHotspot(item, hotspotId) {
    state.selected = null;
    if (hotspotId === 'window' && item === ITEM_LANTERN && state.flags.lanternLit) {
      state.flags.beaconLit = true;
      state.screen = SCREEN_WIN;
      state.winSeconds = state.elapsed;
      say(LINES.useLitLantern);
      return;
    }
    if (hotspotId === 'window' && item === ITEM_MATCHBOX) {
      say(LINES.windowNeedLight);
      return;
    }
    say(LINES.useItemWrong);
  }

  /** The smart action for a hotspot click, with no item selected. */
  function activateHotspot(id) {
    const f = state.flags;
    if (id === 'keeper') {
      if (f.beaconLit) { say(LINES.keeperDone); return; }
      if (f.lanternLit) { say(LINES.keeperAfterLit); return; }
      if (f.chestOpen) { say(LINES.keeperAfterChest); return; }
      if (f.talkedKeeper) { say(LINES.keeperHint); return; }
      f.talkedKeeper = true;
      say(LINES.keeperFirst);
      return;
    }
    if (id === 'map') {
      if (!f.readMap) { f.readMap = true; say(LINES.mapFirst); return; }
      say(LINES.mapAgain);
      return;
    }
    if (id === 'chest') {
      if (f.chestOpen) { say(LINES.chestEmpty); return; }
      if (!f.readMap) { say(LINES.chestLocked); return; }
      state.codeOpen = true;
      state.codeDigits = [0, 0, 0];
      return;
    }
    if (id === 'lantern') {
      if (f.hasLantern) { say(LINES.lanternAgain); return; }
      f.hasLantern = true;
      take(ITEM_LANTERN);
      say(LINES.lanternTake);
      return;
    }
    if (id === 'oil') {
      if (f.hasOil) { say(LINES.oilAgain); return; }
      f.hasOil = true;
      take(ITEM_OIL);
      say(LINES.oilTake);
      return;
    }
    if (id === 'window') {
      if (f.lanternLit) { say(LINES.windowNeedLight); return; }
      say(LINES.windowDark);
      return;
    }
  }

  /** Try the code panel's digits against the chest code. */
  function confirmCode() {
    const digits = state.codeDigits;
    if (digits[0] === CHEST_CODE[0] && digits[1] === CHEST_CODE[1] && digits[2] === CHEST_CODE[2]) {
      state.flags.chestOpen = true;
      state.flags.hasWick = true;
      take(ITEM_WICK);
      state.codeOpen = false;
      say(LINES.chestOpen);
      return true;
    }
    state.codeAttempts += 1;
    state.codeOpen = false;
    say(LINES.chestWrong);
    return false;
  }

  function start() {
    state.screen = SCREEN_PLAY;
    state.elapsed = 0;
    say([LINES.keeperFirst[0], LINES.keeperFirst[1]]);
  }

  function reset() {
    const fresh = createWorld();
    Object.assign(state, fresh);
  }

  return {
    state,
    say,
    advanceDialogue,
    has,
    tasks,
    combine,
    useOnHotspot,
    activateHotspot,
    confirmCode,
    start,
    reset,
  };
}
