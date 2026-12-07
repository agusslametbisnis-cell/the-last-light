// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and win.
//
// ?seed=N fixes the scene's deterministic details. ?shot=start|play|puzzle|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, DIALOGUE, HOTSPOTS } from './config.js';
import { createWorld, ITEM_NAMES, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, lanternName } from './world.js';
import { ACTION_CANCEL, ACTION_CONFIRM, codeConfirmAt, codeDialAt, createInput, hotspotAt, inventorySlotAt } from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
void seed;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const sound = createSound();

// A read-only handle for automated play-testing; it carries no secret.
window.__world = world;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

/** The dialogue box's logical rectangle, for click-to-continue. */
function inDialogue(x, y) {
  return x >= DIALOGUE.x && x < DIALOGUE.x + DIALOGUE.width && y >= DIALOGUE.y && y < DIALOGUE.y + DIALOGUE.height;
}

function handleClick(point) {
  const state = world.state;
  sound.unlock();
  if (state.screen === SCREEN_TITLE) {
    sound.click();
    world.start();
    announce('Playing. Talk to Keeper Bram.');
    return;
  }
  if (state.screen === SCREEN_WIN) {
    sound.click();
    world.reset();
    announce('The Last Light. Press Space or click to start.');
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;

  // A multi-line dialogue advances only when the dialogue box itself is
  // clicked: any other click must still reach its hotspot or inventory slot,
  // or the opening lines would swallow the player's first move.
  if (state.codeOpen) {
    const dial = codeDialAt(point.x, point.y);
    if (dial !== -1) {
      state.codeDigits[dial] = (state.codeDigits[dial] + 1) % 10;
      sound.click();
      return;
    }
    if (codeConfirmAt(point.x, point.y)) {
      const opened = world.confirmCode();
      if (opened) sound.success();
      else sound.error();
      return;
    }
    state.codeOpen = false;
    return;
  }

  const slot = inventorySlotAt(point.x, point.y, state.inventory.length);
  if (slot !== -1) {
    const item = state.inventory[slot];
    if (state.selected === item) {
      state.selected = null;
    } else if (state.selected) {
      const first = state.selected;
      const wasLit = state.flags.lanternLit;
      const wasOpen = state.flags.chestOpen;
      world.combine(first, item);
      if (state.flags.lanternLit && !wasLit) sound.success();
      else if (state.flags.chestOpen !== wasOpen) sound.success();
      else sound.click();
    } else {
      state.selected = item;
      const name = item === 'lantern' ? lanternName(state) : ITEM_NAMES[item];
      world.say([{
        speaker: 'Mira',
        text: `Holding: ${name}. Click something in the room to use it — or click it again to put it away.`,
      }]);
      sound.click();
    }
    return;
  }

  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    const wasLit = state.flags.lanternLit;
    const wasOpen = state.flags.chestOpen;
    if (state.selected) {
      world.useOnHotspot(state.selected, spot.id);
      if (state.screen === SCREEN_WIN) sound.win();
      else sound.click();
    } else {
      const before = state.inventory.length;
      world.activateHotspot(spot.id);
      if (state.inventory.length > before) sound.pickUp();
      else if ((state.flags.lanternLit && !wasLit) || (state.flags.chestOpen && !wasOpen)) sound.success();
      else if (state.codeOpen) sound.click();
      else sound.click();
    }
    return;
  }

  if (inDialogue(point.x, point.y)) {
    world.advanceDialogue();
    sound.click();
    return;
  }

  // Clicking empty floor puts the held item away.
  state.selected = null;
}

function handleHover(point) {
  const state = world.state;
  renderer.setPointer(point);
  if (!point || state.screen !== SCREEN_PLAY) {
    state.hover = null;
    return;
  }
  if (state.codeOpen) {
    state.hover = null;
    return;
  }
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    state.hover = spot.id;
    canvas.style.cursor = 'pointer';
    return;
  }
  const slot = inventorySlotAt(point.x, point.y, state.inventory.length);
  if (slot !== -1) {
    state.hover = `item:${state.inventory[slot]}`;
    canvas.style.cursor = 'pointer';
    return;
  }
  state.hover = null;
  canvas.style.cursor = 'default';
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.setTime(1.25);
    renderer.draw(world.state, scene.screen, world.tasks(), scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (point) => {
    if (point && point.click) handleClick(point);
    else handleHover(point);
  });
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Number keys select an inventory slot; M toggles sound.
  window.addEventListener('keydown', (event) => {
    const state = world.state;
    if (state.screen !== SCREEN_PLAY) return;
    if (event.code === 'KeyM') {
      const on = sound.toggle();
      announce(on ? 'Sound on.' : 'Sound off.');
      return;
    }
    const digit = Number.parseInt(event.code.replace('Digit', ''), 10);
    if (Number.isInteger(digit) && digit >= 1 && digit <= state.inventory.length) {
      const item = state.inventory[digit - 1];
      state.selected = state.selected === item ? null : item;
      sound.click();
    }
  });

  function handleActions() {
    const pressed = input.takeActions();
    const actions = pressed.actions;
    const state = world.state;
    for (let count = 0; count < pressed.next; count += 1) {
      state.focus = (state.focus + 1) % HOTSPOTS.length;
    }
    for (let count = 0; count < pressed.prev; count += 1) {
      state.focus = (state.focus - 1 + HOTSPOTS.length) % HOTSPOTS.length;
    }
    if (pressed.next > 0 || pressed.prev > 0) state.hover = HOTSPOTS[state.focus].id;
    if (actions & ACTION_CANCEL) {
      if (state.codeOpen) state.codeOpen = false;
      else state.selected = null;
      return;
    }
    if (!(actions & ACTION_CONFIRM)) return;
    sound.unlock();
    if (state.screen === SCREEN_TITLE) {
      world.start();
      announce('Playing. Talk to Keeper Bram.');
      return;
    }
    if (state.screen === SCREEN_WIN) {
      world.reset();
      announce('The Last Light. Press Space or click to start.');
      return;
    }
    if (state.codeOpen) {
      const opened = world.confirmCode();
      if (opened) sound.success();
      else sound.error();
      return;
    }
    if (state.dialogue.length > 1 && state.dialogueIndex < state.dialogue.length - 1) {
      world.advanceDialogue();
      return;
    }
    const spot = HOTSPOTS[state.focus];
    if (state.selected) world.useOnHotspot(state.selected, spot.id);
    else world.activateHotspot(spot.id);
    if (state.screen === SCREEN_WIN) sound.win();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const state = world.state;
    renderer.setTime(now / 1000);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (state.screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        state.elapsed += STEP;
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    if (state.screen === SCREEN_WIN && state.winSeconds !== null && state.winSeconds > 0 && best !== state.winSeconds) {
      if (best === 0 || state.winSeconds < best) {
        best = state.winSeconds;
        saveBest(best);
      }
    }
    renderer.draw(state, state.screen, world.tasks(), best);
  }

  announce('The Last Light. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
