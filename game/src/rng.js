// rng.js — deterministic seeded randomness for reproducible runs.
// Every run of SIMMER & SLAY is driven by one seed, so a run can be
// replayed, shared, or screenshotted in exactly the same state.

export function hashSeedString(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32: small, fast, good-enough PRNG for a card game.
export function seededRandom(seed) {
  let a = (typeof seed === 'string' ? hashSeedString(seed) : seed >>> 0) || 1;
  const next = function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.int = function (min, max) {
    return min + Math.floor(next() * (max - min + 1));
  };
  next.pick = function (arr) {
    return arr[Math.floor(next() * arr.length)];
  };
  next.chance = function (p) {
    return next() < p;
  };
  next.shuffle = function (arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };
  // Weighted pick from [{weight, ...}] entries.
  next.weighted = function (entries) {
    let total = 0;
    for (const e of entries) total += e.weight;
    let roll = next() * total;
    for (const e of entries) {
      roll -= e.weight;
      if (roll <= 0) return e;
    }
    return entries[entries.length - 1];
  };
  return next;
}

export function randomSeed() {
  return Math.floor(Math.random() * 900000) + 100000;
}
