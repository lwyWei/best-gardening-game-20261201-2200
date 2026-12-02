// garden-random.js — a small seeded RNG so screenshot poses (?shot=...&seed=N)
// are deterministic: the same seed always grows the same garden.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWeighted(rng, table) {
  const total = table.reduce((sum, row) => sum + row.weight, 0);
  let roll = rng() * total;
  for (const row of table) {
    roll -= row.weight;
    if (roll <= 0) return row;
  }
  return table[table.length - 1];
}

export function pickOne(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
