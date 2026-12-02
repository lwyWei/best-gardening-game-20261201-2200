// garden-input.js — mouse + keyboard: clicks land on beds, tools, shop cards
// and buttons; keys switch tools, pick seeds, end the day and sell produce.

import { GRID_COLS, GRID_ROWS, PLOT } from './garden-config.js';
import { plantSeed } from './garden-plant.js';
import { waterBed } from './garden-water.js';
import { harvestBed, sellAllProduce } from './garden-harvest.js';
import { tendBed } from './garden-pests.js';
import { buySeed } from './garden-shop.js';
import { endDay, makeDayRng } from './garden-seasons.js';
import { CROPS } from './garden-config.js';
import { gardenSound, setMuted } from './garden-sound.js';

export const GRID_ORIGIN = { x: 150, y: 88 };

export function bedRect(col, row) {
  return {
    x: GRID_ORIGIN.x + col * (PLOT.w + PLOT.gap),
    y: GRID_ORIGIN.y + row * (PLOT.h + PLOT.gap),
    w: PLOT.w,
    h: PLOT.h,
  };
}

export function bedAt(x, y) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const r = bedRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return { col, row };
      }
    }
  }
  return null;
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export function applyTool(state, bed) {
  if (!bed) return;
  if (state.tool === 'plant') plantSeed(state, bed);
  else if (state.tool === 'water') waterBed(state, bed);
  else if (state.tool === 'harvest') harvestBed(state, bed);
  else if (state.tool === 'tend') tendBed(state, bed);
}

// Panels the HUD draws; input shares their rectangles so clicks line up.
export function toolButtonRect(i) {
  return { x: 18, y: 92 + i * 86, w: 112, h: 74 };
}
export function seedCardRect(i) {
  return { x: 150 + i * 168, y: 578, w: 156, h: 82 };
}
export const SELL_BUTTON = { x: 1024, y: 626, w: 118, h: 34 };
export const END_DAY_BUTTON = { x: 1150, y: 626, w: 118, h: 34 };
export const START_BUTTON = { x: 490, y: 520, w: 300, h: 64 };
export const RESTART_BUTTON = { x: 490, y: 560, w: 300, h: 64 };

export function handleClick(state, x, y, onRestart) {
  if (state.screen === 'title') {
    if (inRect(x, y, START_BUTTON)) {
      state.screen = 'play';
      gardenSound.click();
      return true;
    }
    return false;
  }
  if (state.screen === 'summary') {
    if (inRect(x, y, RESTART_BUTTON)) {
      onRestart();
      gardenSound.click();
      return true;
    }
    return false;
  }
  // Tool buttons on the left rail.
  const tools = ['plant', 'water', 'harvest', 'tend'];
  for (let i = 0; i < tools.length; i++) {
    if (inRect(x, y, toolButtonRect(i))) {
      state.tool = tools[i];
      gardenSound.click();
      return true;
    }
  }
  // Seed shop cards: click selects the seed, shift-click / second click buys.
  const cropIds = Object.keys(CROPS);
  for (let i = 0; i < cropIds.length; i++) {
    if (inRect(x, y, seedCardRect(i))) {
      const id = cropIds[i];
      if (state.seed === id) buySeed(state, id, 1);
      else { state.seed = id; state.tool = 'plant'; gardenSound.click(); }
      return true;
    }
  }
  if (inRect(x, y, SELL_BUTTON)) { sellAllProduce(state); return true; }
  if (inRect(x, y, END_DAY_BUTTON)) { endDay(state, makeDayRng(state)); return true; }
  // Garden beds.
  const cell = bedAt(x, y);
  if (cell) {
    const bed = state.beds[cell.row * GRID_COLS + cell.col];
    applyTool(state, bed);
    return true;
  }
  return false;
}

export function handleKey(state, key, onRestart) {
  const k = key.toLowerCase();
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) {
    state.screen = 'play';
    gardenSound.click();
    return;
  }
  if (state.screen === 'summary' && (k === 'r' || k === 'enter' || k === ' ')) {
    onRestart();
    return;
  }
  if (state.screen !== 'play') return;
  if (k === '1') { state.tool = 'plant'; gardenSound.click(); }
  else if (k === '2') { state.tool = 'water'; gardenSound.click(); }
  else if (k === '3') { state.tool = 'harvest'; gardenSound.click(); }
  else if (k === '4') { state.tool = 'tend'; gardenSound.click(); }
  else if (k === ' ') { endDay(state, makeDayRng(state)); }
  else if (k === 'enter') { sellAllProduce(state); }
  else if (k === 'm') { state.muted = !state.muted; setMuted(state.muted); }
  else if (['5', '6', '7', '8', '9'].includes(k)) {
    const ids = Object.keys(CROPS);
    const id = ids[Number(k) - 5];
    if (id) { state.seed = id; state.tool = 'plant'; gardenSound.click(); }
  }
}
