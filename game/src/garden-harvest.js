// garden-harvest.js — harvesting ripe crops into the harvest inventory and
// selling the produce for coins, with the season bonus applied.

import { CROPS, SEASON_BONUS } from './garden-config.js';
import { seasonOf } from './garden-state.js';
import { growthStage } from './garden-plant.js';
import { gardenSound } from './garden-sound.js';

export function isReady(bed) {
  return bed.crop && growthStage(bed) === 3;
}

export function harvestBed(state, bed) {
  if (!bed) return false;
  if (!bed.crop) {
    state.message = 'Nothing to harvest here';
    state.messageAt = Date.now();
    gardenSound.error();
    return false;
  }
  if (!isReady(bed)) {
    state.message = `${CROPS[bed.crop].name} is not ripe yet — keep watering`;
    state.messageAt = Date.now();
    gardenSound.error();
    return false;
  }
  const crop = CROPS[bed.crop];
  state.harvest[bed.crop]++;
  state.harvestedCount++;
  state.message = `Harvested a ${crop.name}! Sell it with Enter.`;
  state.messageAt = Date.now();
  bed.crop = null;
  bed.progress = 0;
  bed.moisture = 0;
  bed.pest = false;
  gardenSound.harvest();
  return true;
}

export function sellPrice(state, cropId) {
  const crop = CROPS[cropId];
  const bonus = crop.season === seasonOf(state) ? SEASON_BONUS : 1;
  return Math.round(crop.sellPrice * bonus);
}

export function sellAllProduce(state) {
  let units = 0;
  let total = 0;
  for (const id of Object.keys(state.harvest)) {
    if (state.harvest[id] > 0) {
      total += state.harvest[id] * sellPrice(state, id);
      units += state.harvest[id];
      state.harvest[id] = 0;
    }
  }
  if (units === 0) {
    state.message = 'Nothing harvested to sell yet';
    state.messageAt = Date.now();
    gardenSound.error();
    return 0;
  }
  state.coins += total;
  state.earned += total;
  state.message = `Sold ${units} produce for ${total} coins!`;
  state.messageAt = Date.now();
  gardenSound.coin();
  return total;
}

export function harvestCount(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}
