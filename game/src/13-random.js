// 13-random.js — one job: a small seeded RNG so races and shots are
// reproducible from a seed. Mulberry32; every random draw in the game
// (puddles, huts, rain, rival offsets) flows from one of these.

/** Make a seeded random-number generator. */
export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick a value in [min, max) from a seeded generator. */
export function randomRange(random, min, max) {
  return min + random() * (max - min);
}

/** Pick one item from an array with a seeded generator. */
export function randomPick(random, items) {
  return items[Math.floor(random() * items.length)];
}
