// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred. Everything is
// painted with canvas gradients and shapes — no image is ever loaded.
import { CHARACTERS, DIALOGUE, FIELD, FONT, FONT_UI, HOTSPOTS, INVENTORY, PALETTE } from './config.js';
import { HINT_CODE, HINT_IDLE, SUBTITLE, TITLE } from './story.js';
import { ITEM_NAMES, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, lanternName } from './world.js';

export const SCREEN_PAUSED = 'paused';

/** Panel used by the title and win screens. */
const PANEL = { width: 640, top: 150, line: 32, bottom: 76 };

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  let pointer = null;
  let time = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'left', font = FONT_UI) {
    ctx.font = `${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  // ---- the painted room -------------------------------------------------

  function drawWall() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 520);
    gradient.addColorStop(0, PALETTE.wallLight);
    gradient.addColorStop(1, PALETTE.wallDark);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, 520);
    // Vertical planks, each a slightly different shade, with a dark seam.
    for (let index = 0; index < 16; index += 1) {
      const x = index * 80;
      const shade = Math.sin(index * 2.7) * 8;
      ctx.fillStyle = `rgba(0,0,0,${0.05 + Math.abs(shade) / 160})`;
      ctx.fillRect(x, 0, 80, 520);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x, 0, 2, 520);
      // A knot in every third plank.
      if (index % 3 === 1) {
        ctx.fillStyle = 'rgba(20,10,4,0.5)';
        ctx.beginPath();
        ctx.ellipse(x + 40, 120 + (index % 5) * 60, 7, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Wainscot rail.
    ctx.fillStyle = PALETTE.wallDark;
    ctx.fillRect(0, 508, FIELD.width, 12);
    ctx.fillStyle = 'rgba(255,220,150,0.12)';
    ctx.fillRect(0, 508, FIELD.width, 2);
  }

  function drawWindow(beaconLit) {
    const cx = 810;
    const cy = 160;
    const r = 100;
    // Glow spilling from the glass.
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
    halo.addColorStop(0, beaconLit ? 'rgba(255,210,122,0.55)' : 'rgba(232,130,63,0.22)');
    halo.addColorStop(1, 'rgba(232,130,63,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 200, cy - 200, 400, 400);
    // Dusk sky inside the round glass.
    const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    sky.addColorStop(0, '#3a2f6e');
    sky.addColorStop(0.55, '#7a4a6e');
    sky.addColorStop(1, PALETTE.skyGlow);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sky;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Stars.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const stars = [[760, 95], [800, 80], [845, 105], [775, 130], [860, 140], [735, 150]];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moon and sea.
    ctx.fillStyle = '#f4e6c0';
    ctx.beginPath();
    ctx.arc(855, 105, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(cx - r, cy + 42, r * 2, r);
    ctx.fillStyle = 'rgba(255,210,122,0.5)';
    ctx.fillRect(cx - 30, cy + 42, 60, 3);
    ctx.fillRect(cx - 18, cy + 58, 36, 2);
    // Two fishing boats, far out, waiting for the light.
    ctx.fillStyle = '#14101c';
    ctx.fillRect(745, cy + 52, 26, 6);
    ctx.fillRect(756, cy + 38, 3, 16);
    ctx.fillRect(845, cy + 62, 22, 5);
    ctx.fillRect(854, cy + 50, 3, 13);
    ctx.restore();
    if (beaconLit) {
      // The beam sweeps out of the window, across the room and out to sea.
      ctx.fillStyle = 'rgba(255,220,130,0.20)';
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy + 20);
      ctx.lineTo(0, cy + 190);
      ctx.lineTo(0, cy + 290);
      ctx.lineTo(cx + 20, cy + 60);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,130,0.35)';
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy + 30);
      ctx.lineTo(0, cy + 215);
      ctx.lineTo(0, cy + 255);
      ctx.lineTo(cx + 10, cy + 50);
      ctx.closePath();
      ctx.fill();
    }
    // Frame and crossbars.
    ctx.strokeStyle = PALETTE.windowFrame;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }

  function drawFloorAndRug() {
    const gradient = ctx.createLinearGradient(0, 520, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.floorLight);
    gradient.addColorStop(1, PALETTE.floorDark);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 520, FIELD.width, FIELD.height - 520);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let index = 0; index < 12; index += 1) ctx.fillRect(0, 520 + index * 17, FIELD.width, 2);
    // The rug under the desk.
    ctx.fillStyle = PALETTE.rug;
    ctx.beginPath();
    ctx.ellipse(640, 640, 300, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugTrim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(640, 640, 272, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(640, 640, 150, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawShelf(state) {
    // A wooden shelf, high on the left wall, holding jars and the two takeables.
    ctx.fillStyle = '#2a1c12';
    ctx.fillRect(70, 320, 240, 12);
    ctx.fillStyle = PALETTE.chestWood;
    ctx.fillRect(70, 316, 240, 8);
    // Clay jars.
    ctx.fillStyle = '#6e5138';
    ctx.beginPath();
    ctx.ellipse(285, 300, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d5c40';
    ctx.beginPath();
    ctx.ellipse(255, 306, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!state.flags.hasLantern) drawLanternIcon(142, 296, 1, false);
    if (!state.flags.hasOil) drawOilIcon(232, 300, 1);
    // Two small wall lanterns, unlit, for depth.
    drawWallLantern(420, 150);
    drawWallLantern(470, 150);
  }

  function drawWallLantern(x, y) {
    // A cord from the picture rail holds the lantern on the wall.
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x, y - 80);
    ctx.stroke();
    ctx.fillStyle = PALETTE.chestIron;
    ctx.fillRect(x - 3, y - 26, 6, 8);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2f22';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDesk(state) {
    // The keeper's desk, centre of the room, with the chart unrolled on it.
    ctx.fillStyle = '#241608';
    ctx.fillRect(500, 440, 240, 14);
    ctx.fillStyle = PALETTE.chestWood;
    ctx.fillRect(500, 436, 240, 10);
    ctx.fillStyle = '#2e1e10';
    ctx.fillRect(516, 450, 12, 70);
    ctx.fillRect(712, 450, 12, 70);
    // The chart.
    ctx.save();
    ctx.translate(615, 400);
    ctx.rotate(-0.04);
    ctx.fillStyle = PALETTE.mapPaper;
    ctx.fillRect(-95, -38, 190, 76);
    ctx.strokeStyle = PALETTE.mapInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(-95, -38, 190, 76);
    ctx.beginPath();
    ctx.moveTo(-80, 10);
    ctx.quadraticCurveTo(-20, -18, 30, 4);
    ctx.quadraticCurveTo(60, 18, 85, -6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.mapInk;
    ctx.beginPath();
    ctx.arc(-52, -14, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8, -8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(58, 8, 3, 0, Math.PI * 2);
    ctx.fill();
    text('2', -58, -2, 13, PALETTE.mapInk, 'center');
    text('4', 2, 4, 13, PALETTE.mapInk, 'center');
    text('7', 52, 20, 13, PALETTE.mapInk, 'center');
    ctx.restore();
    // Ink pot and quill.
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(700, 428, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8e2d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(706, 424);
    ctx.lineTo(724, 400);
    ctx.stroke();
    // A candle, burning low.
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(528, 408, 10, 26);
    const flicker = 3 + Math.sin(time * 6) * 1.5;
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.ellipse(533, 402, flicker, flicker * 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChest(state) {
    const x = 1010;
    const y = 408;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 105, y + 118, 110, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.flags.chestOpen) {
      // Lid thrown back on its hinge, leaning against the wall.
      ctx.fillStyle = PALETTE.chestWood;
      ctx.save();
      ctx.translate(x + 105, y + 20);
      ctx.rotate(-0.55);
      roundRect(ctx, -95, -32, 190, 30, 12);
      ctx.fill();
      ctx.fillStyle = '#6b4526';
      ctx.fillRect(-95, -32, 190, 8);
      ctx.restore();
      ctx.fillStyle = '#241608';
      ctx.fillRect(x, y + 30, 210, 88);
    } else {
      ctx.fillStyle = PALETTE.chestWood;
      roundRect(ctx, x, y + 18, 210, 100, 10);
      ctx.fill();
      ctx.fillStyle = '#6b4526';
      roundRect(ctx, x, y + 18, 210, 34, 10);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.chestIron;
    ctx.fillRect(x + 96, y + 18, 18, 100);
    ctx.fillRect(x, y + 60, 210, 10);
    if (!state.flags.chestOpen) {
      // The brass lock with three dials.
      ctx.fillStyle = PALETTE.brass;
      roundRect(ctx, x + 88, y + 44, 34, 40, 6);
      ctx.fill();
      ctx.fillStyle = '#241608';
      ctx.beginPath();
      ctx.arc(x + 105, y + 64, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = PALETTE.brass;
      roundRect(ctx, x + 88, y + 96, 34, 22, 6);
      ctx.fill();
    }
  }

  // ---- characters ---------------------------------------------------------

  function drawMira(state) {
    const { x, y } = CHARACTERS.mira;
    const bob = Math.sin(time * 1.6) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 52, 42, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dress.
    ctx.fillStyle = PALETTE.miraDress;
    ctx.beginPath();
    ctx.moveTo(-16, -58);
    ctx.lineTo(16, -58);
    ctx.lineTo(30, 46);
    ctx.lineTo(-30, 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(-16, -58);
    ctx.lineTo(-6, -58);
    ctx.lineTo(-14, 46);
    ctx.lineTo(-30, 46);
    ctx.closePath();
    ctx.fill();
    // Apron and belt.
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-12, -30, 24, 34);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-16, -2, 32, 5);
    // Arms; the right one holds a lantern when she carries it.
    ctx.strokeStyle = PALETTE.miraSkin;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -48);
    ctx.lineTo(-26, -18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -48);
    ctx.lineTo(30, -20);
    ctx.stroke();
    if (state.flags.hasLantern) {
      drawLanternIcon(34, -8, 0.7, state.flags.lanternLit);
    }
    // Head, hair and red scarf.
    ctx.fillStyle = PALETTE.miraSkin;
    ctx.beginPath();
    ctx.arc(0, -76, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.miraHair;
    ctx.beginPath();
    ctx.arc(0, -80, 17, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -92, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.miraHair;
    ctx.fillRect(-17, -82, 6, 26);
    // Eyes and a determined mouth.
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(-6, -76, 1.8, 0, Math.PI * 2);
    ctx.arc(6, -76, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3, -68);
    ctx.lineTo(3, -68);
    ctx.stroke();
    // Scarf, flowing behind.
    ctx.fillStyle = PALETTE.miraScarf;
    ctx.beginPath();
    ctx.moveTo(-12, -60);
    ctx.quadraticCurveTo(-34, -52, -40, -38 + Math.sin(time * 2.2) * 3);
    ctx.quadraticCurveTo(-26, -44, -10, -50);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-14, -62, 28, 8);
    // Boots.
    ctx.fillStyle = '#2e1f16';
    ctx.fillRect(-16, 42, 12, 10);
    ctx.fillRect(6, 42, 12, 10);
    ctx.restore();
  }

  function drawKeeper(state) {
    const { x, y } = CHARACTERS.keeper;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 52, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stool.
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(-26, 18, 52, 10);
    ctx.fillRect(-20, 28, 8, 24);
    ctx.fillRect(12, 28, 8, 24);
    // Seated coat.
    ctx.fillStyle = PALETTE.keeperCoat;
    ctx.beginPath();
    ctx.moveTo(-24, -52);
    ctx.lineTo(24, -52);
    ctx.lineTo(30, 22);
    ctx.lineTo(-30, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(-24, -52, 10, 74);
    // Arms resting, one on a walking cane.
    ctx.strokeStyle = PALETTE.keeperSkin;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -44);
    ctx.lineTo(-30, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -44);
    ctx.lineTo(34, -6);
    ctx.stroke();
    ctx.strokeStyle = '#6b4526';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(36, -30);
    ctx.lineTo(38, 50);
    ctx.stroke();
    // Head, white beard, cap.
    ctx.fillStyle = PALETTE.keeperSkin;
    ctx.beginPath();
    ctx.arc(0, -70, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.keeperBeard;
    ctx.beginPath();
    ctx.moveTo(-15, -64);
    ctx.quadraticCurveTo(0, -34, 15, -64);
    ctx.quadraticCurveTo(8, -52, 0, -52);
    ctx.quadraticCurveTo(-8, -52, -15, -64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3d5a3a';
    ctx.beginPath();
    ctx.arc(0, -80, 17, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-18, -84, 36, 6);
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(-6, -70, 1.8, 0, Math.PI * 2);
    ctx.arc(6, -70, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // A warm smile when the beacon is lit.
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (state.flags.beaconLit) ctx.arc(0, -62, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    else ctx.moveTo(-4, -60), ctx.lineTo(4, -60);
    ctx.stroke();
    ctx.restore();
  }

  // ---- inventory icons ----------------------------------------------------

  function drawLanternIcon(x, y, scale, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (lit) {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      glow.addColorStop(0, 'rgba(255,210,122,0.85)');
      glow.addColorStop(1, 'rgba(255,210,122,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(-3, -26, 6, 6);
    ctx.beginPath();
    ctx.arc(0, -24, 8, Math.PI, Math.PI * 2);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-14, -18, 28, 5);
    ctx.fillStyle = lit ? PALETTE.lanternGlow : '#4a3a22';
    ctx.fillRect(-11, -13, 22, 22);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(-11, -13, 22, 22);
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.lineTo(11, -2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-14, 9, 28, 5);
    ctx.restore();
  }

  function drawOilIcon(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#7a7d84';
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.lineTo(10, -12);
    ctx.lineTo(14, 12);
    ctx.lineTo(-14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a5d64';
    ctx.fillRect(-14, -12, 24, 5);
    ctx.strokeStyle = '#3a3d44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -10);
    ctx.lineTo(22, -20);
    ctx.lineTo(26, -14);
    ctx.lineTo(14, -4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawItemIcon(item, x, y, state) {
    ctx.save();
    ctx.translate(x, y);
    if (item === 'matchbox') {
      ctx.fillStyle = '#a33327';
      roundRect(ctx, -16, -11, 32, 22, 3);
      ctx.fill();
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-16, -3, 32, 6);
      ctx.fillStyle = '#1c1410';
      ctx.fillRect(8, -11, 8, 22);
    } else if (item === 'note') {
      ctx.fillStyle = PALETTE.mapPaper;
      ctx.save();
      ctx.rotate(-0.12);
      ctx.fillRect(-13, -16, 26, 32);
      ctx.strokeStyle = PALETTE.mapInk;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(8, -8);
      ctx.moveTo(-8, -1);
      ctx.lineTo(8, -1);
      ctx.moveTo(-8, 6);
      ctx.lineTo(2, 6);
      ctx.stroke();
      ctx.restore();
    } else if (item === 'lantern') {
      drawLanternIcon(0, 2, 0.85, state.flags.lanternLit);
    } else if (item === 'oil') {
      drawOilIcon(0, 2, 0.9);
    } else if (item === 'wick') {
      ctx.strokeStyle = '#d9c48a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, -8);
      ctx.quadraticCurveTo(18, -16, 14, -22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- hotspots, HUD, dialogue, inventory ---------------------------------

  function drawHotspots(state) {
    const pulse = 0.55 + Math.sin(time * 2.4) * 0.25;
    for (const spot of HOTSPOTS) {
      const taken =
        (spot.id === 'lantern' && state.flags.hasLantern) ||
        (spot.id === 'oil' && state.flags.hasOil);
      if (taken) continue;
      const hovered = state.hover === spot.id;
      const focused = HOTSPOTS[state.focus]?.id === spot.id;
      const cx = spot.x + spot.width / 2;
      const cy = spot.y + spot.height / 2;
      ctx.save();
      ctx.strokeStyle = hovered || focused ? `rgba(242,201,76,${0.95})` : `rgba(242,201,76,${pulse})`;
      ctx.lineWidth = hovered || focused ? 3 : 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 12;
      roundRect(ctx, spot.x - 4, spot.y - 4, spot.width + 8, spot.height + 8, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      // A small golden dot marks the exact point to click.
      ctx.fillStyle = `rgba(242,201,76,${hovered || focused ? 1 : pulse})`;
      ctx.beginPath();
      ctx.arc(cx, cy, hovered ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (hovered || focused) {
        ctx.font = `600 15px ${FONT_UI}`;
        const labelWidth = ctx.measureText(spot.label).width + 20;
        const lx = Math.min(Math.max(cx - labelWidth / 2, 8), FIELD.width - labelWidth - 8);
        const ly = spot.y - 30 < 8 ? spot.y + spot.height + 8 : spot.y - 30;
        ctx.fillStyle = 'rgba(20,12,6,0.9)';
        roundRect(ctx, lx, ly, labelWidth, 24, 12);
        ctx.fill();
        text(spot.label, lx + labelWidth / 2, ly + 17, 15, PALETTE.gold, 'center');
      }
    }
  }

  function drawTasks(state, tasks) {
    ctx.fillStyle = 'rgba(20,12,6,0.72)';
    roundRect(ctx, 24, 16, 300, 24 + tasks.length * 24, 10);
    ctx.fill();
    text('Tonight’s work', 40, 38, 15, PALETTE.gold, 'left');
    tasks.forEach((task, index) => {
      const y = 62 + index * 24;
      ctx.strokeStyle = task.done ? PALETTE.good : PALETTE.muted;
      ctx.lineWidth = 2;
      ctx.strokeRect(40, y - 11, 13, 13);
      if (task.done) {
        ctx.strokeStyle = PALETTE.good;
        ctx.beginPath();
        ctx.moveTo(42, y - 5);
        ctx.lineTo(46, y - 1);
        ctx.lineTo(52, y - 10);
        ctx.stroke();
      }
      text(task.label, 60, y, 14, task.done ? PALETTE.good : PALETTE.text, 'left');
    });
    const minutes = Math.floor(state.elapsed / 60);
    const seconds = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
    text(`Night ${minutes}:${seconds}`, FIELD.width - 24, 38, 15, PALETTE.muted, 'right');
  }

  function drawDialogue(state) {
    const line = state.line;
    ctx.fillStyle = 'rgba(20,12,6,0.88)';
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
    ctx.stroke();
    if (!line) {
      text(HINT_IDLE, DIALOGUE.x + 22, DIALOGUE.y + 42, 17, PALETTE.muted, 'left', FONT);
      text('Click a hotspot, or press Tab + Enter', DIALOGUE.x + 22, DIALOGUE.y + 72, 14, PALETTE.muted, 'left');
      return;
    }
    text(line.speaker, DIALOGUE.x + 22, DIALOGUE.y + 30, 16, PALETTE.gold, 'left');
    ctx.font = `italic 19px ${FONT}`;
    const lines = wrapText(ctx, `“${line.text}”`, DIALOGUE.width - 44);
    lines.slice(0, 2).forEach((wrapped, index) => {
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(wrapped, DIALOGUE.x + 22, DIALOGUE.y + 60 + index * 24);
    });
    if (state.dialogue.length > 1) text('click to continue ▸', DIALOGUE.x + DIALOGUE.width - 22, DIALOGUE.y + DIALOGUE.height - 12, 13, PALETTE.muted, 'right');
  }

  function drawInventory(state) {
    ctx.fillStyle = 'rgba(20,12,6,0.88)';
    roundRect(ctx, INVENTORY.x, INVENTORY.y, FIELD.width - 48, INVENTORY.height, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, INVENTORY.x, INVENTORY.y, FIELD.width - 48, INVENTORY.height, 12);
    ctx.stroke();
    text('Pack', INVENTORY.x + 14, INVENTORY.y + 38, 15, PALETTE.muted, 'left');
    state.inventory.forEach((item, index) => {
      const slotX = INVENTORY.x + 70 + index * (INVENTORY.slot + INVENTORY.gap);
      const selected = state.selected === item;
      ctx.fillStyle = selected ? 'rgba(242,201,76,0.28)' : 'rgba(255,255,255,0.06)';
      roundRect(ctx, slotX, INVENTORY.y + 8, INVENTORY.slot, INVENTORY.slot - 16, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(ctx, slotX, INVENTORY.y + 8, INVENTORY.slot, INVENTORY.slot - 16, 8);
      ctx.stroke();
      drawItemIcon(item, slotX + INVENTORY.slot / 2, INVENTORY.y + 31, state);
      const name = item === 'lantern' ? lanternName(state) : ITEM_NAMES[item];
      ctx.font = `11px ${FONT_UI}`;
      const nameWidth = ctx.measureText(name).width;
      if (selected || state.hover === `item:${item}`) {
        ctx.fillStyle = 'rgba(20,12,6,0.9)';
        roundRect(ctx, slotX + INVENTORY.slot / 2 - nameWidth / 2 - 6, INVENTORY.y - 26, nameWidth + 12, 20, 10);
        ctx.fill();
        text(name, slotX + INVENTORY.slot / 2, INVENTORY.y - 12, 11, PALETTE.gold, 'center');
      }
      text(`${index + 1}`, slotX + 6, INVENTORY.y + 20, 10, PALETTE.muted, 'left');
    });
    const hint = state.selected
      ? `Holding ${state.selected === 'lantern' ? lanternName(state) : ITEM_NAMES[state.selected]} — click a hotspot, or another item, to use it.`
      : 'Click an item to hold it, then click a hotspot — or another item — to use it.';
    text(hint, FIELD.width - 40, INVENTORY.y + 38, 13, PALETTE.muted, 'right');
  }

  function drawPanel(title, lines, prompt) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    ctx.fillStyle = 'rgba(20,12,6,0.92)';
    roundRect(ctx, x, y, PANEL.width, height, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, PANEL.width, height, 16);
    ctx.stroke();
    text(title, FIELD.width / 2, y + 78, 46, PALETTE.text, 'center', FONT);
    lines.forEach((line, index) => {
      text(line, FIELD.width / 2, y + PANEL.top + index * PANEL.line, 19, PALETTE.muted, 'center', FONT);
    });
    text(prompt, FIELD.width / 2, y + height - 36, 20, PALETTE.gold, 'center');
  }

  function drawCodePanel(state) {
    ctx.fillStyle = 'rgba(10,6,3,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const x = 400;
    const y = 190;
    const width = 480;
    const height = 340;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, width, height, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, width, height, 16);
    ctx.stroke();
    text('The Brass Lock', 640, y + 52, 30, PALETTE.text, 'center', FONT);
    text('Three numbers. Gull, star, wave.', 640, y + 84, 16, PALETTE.muted, 'center', FONT);
    state.codeDigits.forEach((digit, index) => {
      const dx = 490 + index * 105;
      ctx.fillStyle = '#14101c';
      roundRect(ctx, dx, 300, 90, 110, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 2;
      roundRect(ctx, dx, 300, 90, 110, 10);
      ctx.stroke();
      text(String(digit), dx + 45, 372, 56, PALETTE.gold, 'center');
      text('▲', dx + 45, 322, 14, PALETTE.muted, 'center');
      text('▼', dx + 45, 398, 14, PALETTE.muted, 'center');
    });
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, 540, 440, 200, 50, 10);
    ctx.fill();
    text('Open the chest', 640, 472, 19, '#241608', 'center');
    text(HINT_CODE, 640, y + height - 14, 13, PALETTE.muted, 'center');
  }

  function drawTitle(state, best) {
    drawPanel(TITLE, [SUBTITLE, '', 'The beacon is dark. The boats are out.', 'Talk, search, and light the way home.'], 'Press Space or click to begin');
    text('Click a glowing hotspot to look, take, and use.', FIELD.width / 2, 560, 16, PALETTE.muted, 'center');
    if (best) {
      const minutes = Math.floor(best / 60);
      const seconds = Math.floor(best % 60).toString().padStart(2, '0');
      text(`Fastest light so far: ${minutes}:${seconds}`, FIELD.width / 2, 592, 15, PALETTE.gold, 'center');
    }
  }

  function drawWin(state) {
    const seconds = state.winSeconds ?? 0;
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    drawPanel('Dawn over Tanjung Bay', ['The beacon burns, and every boat turns home.', `The light was lit in ${minutes}:${secs}.`, ''], 'Press Space or click to play again');
  }

  // ---- the frame ------------------------------------------------------------

  function draw(state, screen, tasks, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawWall();
    drawWindow(state.flags.beaconLit);
    drawFloorAndRug();
    drawShelf(state);
    drawDesk(state);
    drawChest(state);
    drawKeeper(state);
    drawMira(state);
    if (screen === SCREEN_PLAY) {
      drawHotspots(state);
      drawTasks(state, tasks);
      drawDialogue(state);
      drawInventory(state);
      if (state.codeOpen) drawCodePanel(state);
    } else if (screen === SCREEN_TITLE) {
      drawTasks(state, tasks);
      drawTitle(state, best);
    } else if (screen === SCREEN_WIN) {
      drawTasks(state, tasks);
      drawDialogue(state);
      drawInventory(state);
      drawWin(state);
    }
    // Cursor label follows the pointer over a hotspot.
    if (pointer && screen === SCREEN_PLAY && !state.codeOpen) {
      const spot = HOTSPOTS.find((item) => pointer.x >= item.x && pointer.x < item.x + item.width && pointer.y >= item.y && pointer.y < item.y + item.height);
      if (spot) {
        ctx.font = `600 14px ${FONT_UI}`;
        const label = `${spot.label} — click`;
        const width = ctx.measureText(label).width + 16;
        ctx.fillStyle = 'rgba(20,12,6,0.92)';
        roundRect(ctx, Math.min(pointer.x + 14, FIELD.width - width - 8), pointer.y + 14, width, 24, 12);
        ctx.fill();
        text(label, Math.min(pointer.x + 22, FIELD.width - width), pointer.y + 31, 14, PALETTE.gold, 'left');
      }
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return {
    draw,
    setPointer(point) {
      pointer = point;
    },
    setTime(next) {
      time = next;
    },
  };
}
