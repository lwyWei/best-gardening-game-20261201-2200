// garden-shop.js — the seed shop: spend coins on seeds, with the prices the
// config sets. The shop lives in the bottom panel; buying is one click.

import { CROPS } from './garden-config.js';
import { seasonOf } from './garden-state.js';
import { gardenSound } from './garden-sound.js';

export function buySeed(state, cropId, count = 1) {
  const crop = CROPS[cropId];
  if (!crop) return false;
  const cost = crop.seedCost * count;
  if (state.coins < cost) {
    state.message = `Not enough coins for ${crop.name} seeds (${cost}c)`;
    state.messageAt = Date.now();
    gardenSound.error();
    return false;
  }
  state.coins -= cost;
  state.spent += cost;
  state.seeds[cropId] += count;
  state.seed = cropId;
  state.message = `Bought ${count} ${crop.name} seed${count > 1 ? 's' : ''} — ${cost} coins`;
  state.messageAt = Date.now();
  gardenSound.coin();
  return true;
}

export function shopList(state) {
  return Object.entries(CROPS).map(([id, crop]) => ({
    id,
    name: crop.name,
    cost: crop.seedCost,
    owned: state.seeds[id],
    afford: state.coins >= crop.seedCost,
    inSeason: crop.season === seasonOf(state),
  }));
}
