// garden-water.js — watering with the can: moisture carries between days,
// dry soil stalls growth, and rain waters every bed for free.

import { gardenSound } from './garden-sound.js';

export function waterBed(state, bed) {
  if (!bed) return false;
  if (!bed.crop) {
    state.message = 'Nothing planted here to water';
    state.messageAt = Date.now();
    gardenSound.error();
    return false;
  }
  if (bed.moisture >= 2) {
    state.message = 'This bed is already soaked';
    state.messageAt = Date.now();
    gardenSound.error();
    return false;
  }
  bed.moisture = 2;
  state.wateredCount++;
  state.message = 'Watered! It will grow overnight.';
  state.messageAt = Date.now();
  gardenSound.water();
  return true;
}

// At dawn each planted bed drinks: moisture 2 -> 1, 1 -> 0, and a damp or wet
// bed banks one day of growth. Returns how many beds grew.
export function drinkOvernight(state) {
  let grew = 0;
  for (const bed of state.beds) {
    if (!bed.crop) { bed.moisture = 0; continue; }
    if (bed.moisture > 0) {
      bed.progress += 1;
      grew++;
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
  }
  return grew;
}

// Rain soaks every planted bed before the night's growth.
export function rainSoaksGarden(state) {
  for (const bed of state.beds) {
    if (bed.crop) bed.moisture = 2;
  }
}

export function moistureLabel(bed) {
  if (!bed.crop) return 'empty';
  if (bed.moisture >= 2) return 'wet';
  if (bed.moisture === 1) return 'damp';
  return 'dry';
}
