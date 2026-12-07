// Keyboard and pointer input. Clicks are translated into logical coordinates
// (the 1280x720 playfield) and handed to the game as named actions, so the
// main loop never reads the DOM itself.
import { FIELD, HOTSPOTS, INVENTORY } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_CANCEL = 2;
export const ACTION_NEXT_HOTSPOT = 4;
export const ACTION_PREV_HOTSPOT = 8;

/**
 * Find the hotspot whose rectangle holds point (x, y) in logical coordinates,
 * or null. Hotspots are tested last-drawn first, so a small one on top of a
 * big one wins.
 */
export function hotspotAt(x, y) {
  for (let index = HOTSPOTS.length - 1; index >= 0; index -= 1) {
    const spot = HOTSPOTS[index];
    if (x >= spot.x && x < spot.x + spot.width && y >= spot.y && y < spot.y + spot.height) return spot;
  }
  return null;
}

/** Inventory slot index at logical point (x, y), or -1. Slots start after the
 * "Pack" label, exactly where render.js draws them. */
export function inventorySlotAt(x, y, count) {
  if (y < INVENTORY.y || y >= INVENTORY.y + INVENTORY.height) return -1;
  for (let index = 0; index < count; index += 1) {
    const slotX = INVENTORY.x + 70 + index * (INVENTORY.slot + INVENTORY.gap);
    if (x >= slotX && x < slotX + INVENTORY.slot) return index;
  }
  return -1;
}

/** Code-panel dial index at logical point (x, y), or -1; geometry lives in render.js. */
export function codeDialAt(x, y) {
  const dials = [
    { x: 490, y: 300, width: 90, height: 110 },
    { x: 595, y: 300, width: 90, height: 110 },
    { x: 700, y: 300, width: 90, height: 110 },
  ];
  for (let index = 0; index < dials.length; index += 1) {
    const dial = dials[index];
    if (x >= dial.x && x < dial.x + dial.width && y >= dial.y && y < dial.y + dial.height) return index;
  }
  return -1;
}

export function codeConfirmAt(x, y) {
  return x >= 540 && x < 740 && y >= 440 && y < 490;
}

export function createInput(canvas, onPointer) {
  let actions = 0;
  // Tab presses are counted, not flagged: three quick Tabs must move the
  // focus three hotspots, even when they land between two frames.
  let nextPresses = 0;
  let prevPresses = 0;
  let pointer = { x: -1, y: -1, inside: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event);
    pointer = { x: point.x, y: point.y, inside: true };
    if (onPointer) onPointer(point);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = { x: -1, y: -1, inside: false };
    if (onPointer) onPointer(null);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    pointer = { x: point.x, y: point.y, inside: true };
    if (onPointer) onPointer({ ...point, click: true });
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_CANCEL;
    } else if (event.code === 'Tab') {
      if (!event.repeat) {
        if (event.shiftKey) prevPresses += 1;
        else nextPresses += 1;
      }
      event.preventDefault();
    } else {
      return;
    }
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    pointer = { x: -1, y: -1, inside: false };
  });

  return {
    /**
     * One-shot presses since the last call: ACTION_* flags, plus how many
     * times Tab / Shift+Tab was pressed (each press moves the focus once).
     */
    takeActions() {
      const taken = actions;
      const next = nextPresses;
      const prev = prevPresses;
      actions = 0;
      nextPresses = 0;
      prevPresses = 0;
      return { actions: taken, next, prev };
    },
    pointer() {
      return pointer;
    },
  };
}
