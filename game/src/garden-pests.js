// garden-pests.js — weeds and aphids: the garden's trouble. Weeds choke an
// empty or planted bed, aphids sit on a crop and stall its growth until the
// gardener tends the bed with the glove tool.

import { WEED_CHANCE, PEST_CHANCE, CROPS } from './garden-config.js';
import { growthStage } from './garden-plant.js';
import { gardenSound } from './garden-sound.js';

export function spawnWeedAndPest(state, rng, lines) {
  if (rng() < WEED_CHANCE) {
    const free = state.beds.filter((b) => !b.weed);
    if (free.length) {
      const bed = free[Math.floor(rng() * free.length)];
      bed.weed = true;
      lines.push('A weed sprouted somewhere — pull it!');
    }
  }
  if (rng() < PEST_CHANCE) {
    const growing = state.beds.filter((b) => b.crop && !b.pest && growthStage(b) >= 1);
    if (growing.length) {
      const bed = growing[Math.floor(rng() * growing.length)];
      bed.pest = true;
      lines.push(`Aphids on a ${CROPS[bed.crop].name}! Tend the bed.`);
    }
  }
}

export function tendBed(state, bed) {
  if (!bed) return false;
  if (bed.weed) {
    bed.weed = false;
    state.message = 'Weed pulled — the bed breathes again.';
    state.messageAt = Date.now();
    gardenSound.weed();
    return true;
  }
  if (bed.pest) {
    bed.pest = false;
    state.message = 'Aphids shooed away!';
    state.messageAt = Date.now();
    gardenSound.pest();
    return true;
  }
  if (bed.crop) {
    state.message = 'This bed is healthy — nothing to tend.';
    state.messageAt = Date.now();
    gardenSound.error();
    return false;
  }
  state.message = 'An empty bed needs no tending.';
  state.messageAt = Date.now();
  gardenSound.error();
  return false;
}
