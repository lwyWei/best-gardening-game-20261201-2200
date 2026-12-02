// garden-state.js — the whole game state in one plain object, plus the
// helpers that create a fresh year and snapshot a season summary.

import { GRID_COLS, GRID_ROWS, START_COINS, CROPS, SEASONS, DAYS_PER_SEASON } from './garden-config.js';

export function newGardenState() {
  const beds = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      beds.push({
        col, row,
        crop: null,      // crop id or null
        progress: 0,     // watered days banked toward maturity
        moisture: 0,     // 0 dry, 1 damp, 2 wet
        weed: false,
        pest: false,
      });
    }
  }
  const seeds = {};
  const harvest = {};
  for (const id of Object.keys(CROPS)) { seeds[id] = 0; harvest[id] = 0; }
  seeds.carrot = 3;
  seeds.sunflower = 2;
  return {
    screen: 'title', // title | play | summary
    day: 1,          // 1..40
    coins: START_COINS,
    earned: 0,
    spent: 0,
    beds,
    seeds,
    harvest,
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    tool: 'plant',   // plant | water | harvest | tend
    seed: 'carrot',  // selected crop to plant
    weather: 'sunny',
    message: '',
    messageAt: 0,
    muted: false,
    dayLog: [],      // short lines for the end-of-day toast
    bestCrop: null,
    grade: '',
  };
}

export function seasonOf(state) {
  return SEASONS[Math.floor((state.day - 1) / DAYS_PER_SEASON) % 4];
}

export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

export function isYearOver(state) {
  return state.day > DAYS_PER_SEASON * SEASONS.length;
}

export function seasonSummary(state) {
  const lines = [];
  let best = null;
  let bestCount = 0;
  for (const [id, count] of Object.entries(state.harvest)) {
    if (count > bestCount) { bestCount = count; best = id; }
  }
  state.bestCrop = best ? CROPS[best].name : '—';
  const profit = state.earned - state.spent;
  if (profit >= 200) state.grade = 'S — Master Gardener!';
  else if (profit >= 140) state.grade = 'A — Green Thumb!';
  else if (profit >= 90) state.grade = 'B — Fine Gardener';
  else if (profit >= 40) state.grade = 'C — Sprouting Talent';
  else state.grade = 'D — Keep Digging!';
  lines.push(`Harvested ${state.harvestedCount} crops`);
  lines.push(`Planted ${state.plantedCount} seeds`);
  lines.push(`Watered ${state.wateredCount} times`);
  return lines;
}
