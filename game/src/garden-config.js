// garden-config.js — every number that defines Sunny Acres: crops, seasons,
// weather, prices and the garden grid. One job: the game's tuning table.

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const DAYS_PER_SEASON = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const START_COINS = 30;

// A crop: how many watered days it needs, what its seed costs, what one
// harvested unit sells for, which season pays a bonus, and its colours.
export const CROPS = {
  carrot: {
    name: 'Carrot', key: '1', days: 3, seedCost: 2, sellPrice: 6,
    season: 'Spring', sprout: '#7ec850', leaf: '#3f9e2e', fruit: '#ff7f2a',
    blurb: 'Fast and cheap — the safe first crop.',
  },
  sunflower: {
    name: 'Sunflower', key: '2', days: 2, seedCost: 3, sellPrice: 5,
    season: 'Summer', sprout: '#8fd14f', leaf: '#4c9a2a', fruit: '#ffd23f',
    blurb: 'Two days to bloom. Summer loves it.',
  },
  tomato: {
    name: 'Tomato', key: '3', days: 4, seedCost: 4, sellPrice: 11,
    season: 'Summer', sprout: '#7ec850', leaf: '#2f7d24', fruit: '#e63b2e',
    blurb: 'Steady money, four watered days.',
  },
  strawberry: {
    name: 'Strawberry', key: '4', days: 5, seedCost: 6, sellPrice: 16,
    season: 'Spring', sprout: '#8fd14f', leaf: '#2e8b3a', fruit: '#ff4d6d',
    blurb: 'Sweet and slow. Pays best in spring.',
  },
  pumpkin: {
    name: 'Pumpkin', key: '5', days: 6, seedCost: 8, sellPrice: 22,
    season: 'Autumn', sprout: '#7ec850', leaf: '#2f7d24', fruit: '#ff8c1a',
    blurb: 'Six days, big and heavy. Autumn gold.',
  },
};

// Growth is multiplied by the season: winter is hard, summer is kind.
export const SEASON_GROWTH = { Spring: 1.0, Summer: 1.25, Autumn: 1.0, Winter: 0.5 };
// A crop harvested in its favourite season sells for 50% more.
export const SEASON_BONUS = 1.5;

// Weather rolled at each dawn: rain waters every bed for free.
export const WEATHER = [
  { id: 'sunny', label: 'Sunny', weight: 55, rain: false },
  { id: 'cloudy', label: 'Cloudy', weight: 20, rain: false },
  { id: 'rainy', label: 'Rainy', weight: 25, rain: true },
];

export const WEED_CHANCE = 0.22; // per dawn, one random plot may sprout a weed
export const PEST_CHANCE = 0.18; // per dawn, one random growing crop may get aphids
export const PEST_DAMAGE_DAYS = 1; // an aphid eats one day of growth if left overnight

export const PLOT = { w: 150, h: 104, gap: 14 };
export const CANVAS = { w: 1280, h: 720 };
