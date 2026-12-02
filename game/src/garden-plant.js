// garden-plant.js — planting seeds into beds: checks the bed is empty, the
// gardener owns a seed, and the season allows the crop to grow.

import { CROPS } from './garden-config.js';
import { seasonOf } from './garden-state.js';
import { gardenSound } from './garden-sound.js';

export function canPlant(state, bed) {
  if (!bed || bed.crop) return { ok: false, why: 'Bed is already planted' };
  if (bed.weed) return { ok: false, why: 'Pull the weed first' };
  if (state.seeds[state.seed] <= 0) return { ok: false, why: `No ${CROPS[state.seed].name} seeds — buy some!` };
  return { ok: true };
}

export function plantSeed(state, bed) {
  const check = canPlant(state, bed);
  if (!check.ok) {
    state.message = check.why;
    state.messageAt = Date.now();
    gardenSound.error();
    return false;
  }
  const crop = CROPS[state.seed];
  bed.crop = state.seed;
  bed.progress = 0;
  bed.moisture = 0;
  state.seeds[state.seed]--;
  state.plantedCount++;
  state.message = `${crop.name} planted — water it!`;
  state.messageAt = Date.now();
  gardenSound.plant();
  return true;
}

// Growth stage of a planted bed: 0 seed, 1 sprout, 2 growing, 3 ready.
export function growthStage(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS[bed.crop];
  const f = Math.min(1, bed.progress / crop.days);
  if (f >= 1) return 3;
  if (f >= 0.66) return 2;
  if (f >= 0.33) return 1;
  return 0;
}

export function seasonNote(state, cropId) {
  const crop = CROPS[cropId];
  return crop.season === seasonOf(state)
    ? `${crop.name} loves ${crop.season} — sells for 50% more!`
    : `${crop.name} grows best in ${crop.season}.`;
}
