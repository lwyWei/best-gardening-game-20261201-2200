// garden-seasons.js — the calendar: days roll into seasons, the year ends
// after winter, and each dawn rolls weather, grows crops, and stirs trouble.

import { WEATHER, DAYS_PER_SEASON, SEASONS, PEST_DAMAGE_DAYS } from './garden-config.js';
import { seasonOf, isYearOver, seasonSummary } from './garden-state.js';
import { drinkOvernight, rainSoaksGarden } from './garden-water.js';
import { spawnWeedAndPest } from './garden-pests.js';
import { makeRng, pickWeighted } from './garden-random.js';
import { gardenSound } from './garden-sound.js';

export function rollWeather(rng) {
  return pickWeighted(rng, WEATHER).id;
}

export function weatherLabel(id) {
  const found = WEATHER.find((w) => w.id === id);
  return found ? found.label : id;
}

// End the day: advance the calendar, roll weather, grow crops, spawn weeds
// and pests, and end the year with a summary when winter is over.
export function endDay(state, rng) {
  const lines = [];
  state.day++;
  if (isYearOver(state)) {
    state.screen = 'summary';
    state.dayLog = seasonSummary(state);
    gardenSound.dawn();
    return { yearOver: true, lines: state.dayLog };
  }
  const season = seasonOf(state);
  state.weather = rollWeather(rng);
  const rainy = state.weather === 'rainy';
  if (rainy) {
    rainSoaksGarden(state);
    lines.push('Rain fell — every bed is watered!');
  }
  const grew = drinkOvernight(state);
  lines.push(`${grew} crop${grew === 1 ? '' : 's'} grew overnight.`);
  // Aphids left overnight nibble a day of growth off their crop.
  for (const bed of state.beds) {
    if (bed.pest && bed.crop) {
      bed.progress = Math.max(0, bed.progress - PEST_DAMAGE_DAYS);
      lines.push(`Aphids nibbled a ${bed.crop} — shoo them!`);
    }
  }
  spawnWeedAndPest(state, rng, lines);
  state.dayLog = lines;
  state.message = `Day ${state.day} — ${season}, ${weatherLabel(state.weather)}`;
  state.messageAt = Date.now();
  gardenSound.dawn();
  return { yearOver: false, lines };
}

export function seasonProgress(state) {
  const dayIn = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  return { season: seasonOf(state), dayIn, total: DAYS_PER_SEASON };
}

export function makeDayRng(state) {
  return makeRng(0x9e3779b9 ^ (state.day * 2654435761));
}

export { SEASONS };
