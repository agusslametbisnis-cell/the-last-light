// Every tuning number, colour and layout rect in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** The chest's three-number code, taught by the chart on the desk. */
export const CHEST_CODE = [2, 4, 7];

/** Inventory strip geometry (logical coordinates). */
export const INVENTORY = { x: 24, y: 640, slot: 62, gap: 10, height: 62 };

/** Dialogue box geometry (logical coordinates). */
export const DIALOGUE = { x: 24, y: 528, width: 1232, height: 100 };

export const PALETTE = {
  backdrop: '#14101c',
  wallDark: '#3a2a1e',
  wall: '#4a3626',
  wallLight: '#5d4630',
  floorDark: '#2c1e14',
  floor: '#3d2b1c',
  floorLight: '#4d3823',
  rug: '#7a2e35',
  rugTrim: '#c98a3d',
  skyDusk: '#2b2350',
  skyGlow: '#e8823f',
  sea: '#1d2f4a',
  windowFrame: '#2a1c12',
  brass: '#d9a441',
  brassDark: '#9a6f24',
  lanternGlow: '#ffd27a',
  flame: '#ff9d2e',
  text: '#f4ead8',
  muted: '#c9b797',
  panel: '#241a12',
  panelEdge: '#6b4f2a',
  keeperCoat: '#5b6b7a',
  miraDress: '#b8433f',
  miraScarf: '#d94f3d',
  miraSkin: '#e8b98d',
  miraHair: '#2e1f16',
  keeperSkin: '#d9a87c',
  keeperBeard: '#e8e2d4',
  chestWood: '#5a3a22',
  chestIron: '#3a3a40',
  mapPaper: '#e8d5a8',
  mapInk: '#4a3421',
  good: '#8fce6a',
  bad: '#e5534b',
  gold: '#f2c94c',
};

/** System font stack only: no webfont is ever fetched. */
export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * Hotspots, in draw order, as logical rectangles. `id` is the world action,
 * `label` is what the cursor tooltip and the keyboard focus ring show.
 */
export const HOTSPOTS = [
  { id: 'lantern', label: 'Brass Lantern', x: 96, y: 210, width: 92, height: 118 },
  { id: 'oil', label: 'Oil Can', x: 200, y: 258, width: 76, height: 70 },
  { id: 'map', label: 'Old Chart', x: 520, y: 330, width: 190, height: 110 },
  { id: 'keeper', label: 'Keeper Bram', x: 825, y: 290, width: 130, height: 210 },
  { id: 'window', label: 'Beacon Window', x: 700, y: 60, width: 220, height: 190 },
  { id: 'chest', label: 'Locked Chest', x: 1010, y: 400, width: 210, height: 120 },
];

/** Where the two characters stand, in logical coordinates. */
export const CHARACTERS = {
  mira: { x: 330, y: 470 },
  keeper: { x: 890, y: 470 },
};

/** Local-storage key for the best (fastest) finish. */
export const BEST_KEY = 'last-light.best-seconds';
