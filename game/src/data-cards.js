// data-cards.js — the CARD_LIBRARY: every ingredient, action and power
// the midnight chef can draft. Ingredients go into the simmer pot and
// grow stronger each turn; actions resolve immediately; powers last the
// whole fight. Flavors drive synergy and enemy cravings.

export const FLAVORS = {
  Spicy: { color: '#d9381e', soft: '#fbe3dc', glyph: 'S', blurb: 'Heat that bites back' },
  Fresh: { color: '#3f9e4d', soft: '#e2f2e4', glyph: 'F', blurb: 'Bright garden snap' },
  Rich: { color: '#c98a12', soft: '#faeed2', glyph: 'R', blurb: 'Butter, cream, gold' },
  Sour: { color: '#a8a00c', soft: '#f4f2d4', glyph: 'O', blurb: 'A waking tang' },
  Umami: { color: '#7b4ba8', soft: '#eee4f7', glyph: 'U', blurb: 'Deep savoury dark' },
};

// Pairs of flavors that sing together in one dish.
export const FLAVOR_PAIRS = [
  { pair: ['Spicy', 'Fresh'], name: 'Salsa Verde', bonus: 6 },
  { pair: ['Rich', 'Umami'], name: 'Deep Broth', bonus: 8 },
  { pair: ['Sour', 'Fresh'], name: 'Bright Zest', bonus: 5 },
  { pair: ['Spicy', 'Rich'], name: 'Slow Burn', bonus: 7 },
  { pair: ['Sour', 'Umami'], name: 'Pickled Depth', bonus: 6 },
  { pair: ['Spicy', 'Sour'], name: 'Hot & Sour', bonus: 6 },
  { pair: ['Fresh', 'Umami'], name: 'Garden Miso', bonus: 6 },
];

// type: 'ingredient' (into the pot) | 'action' (immediate) | 'power'
// base: FLAVOR BURST contribution while simmering (ingredients)
// riders: extra effects applied when the dish is served / card played.
export const CARD_LIBRARY = [
  // --- Spicy ingredients ---
  { id: 'chili-pepper', name: 'Chili Pepper', cost: 1, type: 'ingredient', flavor: 'Spicy', base: 6, rarity: 'starter',
    text: 'Simmer: 6 FLAVOR BURST.', riders: {} },
  { id: 'ginger-root', name: 'Ginger Root', cost: 1, type: 'ingredient', flavor: 'Spicy', base: 5, rarity: 'common',
    text: 'Simmer: 5. Serve: apply 2 Burn.', riders: { burn: 2 } },
  { id: 'cracked-pepper', name: 'Cracked Pepper', cost: 1, type: 'ingredient', flavor: 'Spicy', base: 7, rarity: 'common',
    text: 'Simmer: 7 FLAVOR BURST.', riders: {} },
  { id: 'dragon-chili', name: 'Dragon Chili', cost: 2, type: 'ingredient', flavor: 'Spicy', base: 11, rarity: 'rare',
    text: 'Simmer: 11. Serve: apply 3 Burn.', riders: { burn: 3 } },
  // --- Fresh ingredients ---
  { id: 'basil-leaves', name: 'Basil Leaves', cost: 1, type: 'ingredient', flavor: 'Fresh', base: 5, rarity: 'starter',
    text: 'Simmer: 5 FLAVOR BURST.', riders: {} },
  { id: 'tomato', name: 'Heirloom Tomato', cost: 0, type: 'ingredient', flavor: 'Fresh', base: 4, rarity: 'common',
    text: 'Simmer: 4. Costs no HEAT.', riders: {} },
  { id: 'mint-sprig', name: 'Mint Sprig', cost: 1, type: 'ingredient', flavor: 'Fresh', base: 4, rarity: 'common',
    text: 'Simmer: 4. Serve: apply 2 Chilled.', riders: { chilled: 2 } },
  { id: 'garden-herbs', name: 'Garden Herbs', cost: 1, type: 'ingredient', flavor: 'Fresh', base: 6, rarity: 'uncommon',
    text: 'Simmer: 6. Serve: draw 1 card.', riders: { draw: 1 } },
  // --- Rich ingredients ---
  { id: 'butter-pat', name: 'Butter Pat', cost: 1, type: 'ingredient', flavor: 'Rich', base: 6, rarity: 'starter',
    text: 'Simmer: 6 FLAVOR BURST.', riders: {} },
  { id: 'cream-swirl', name: 'Cream Swirl', cost: 1, type: 'ingredient', flavor: 'Rich', base: 5, rarity: 'common',
    text: 'Simmer: 5. Serve: gain 5 LID.', riders: { lid: 5 } },
  { id: 'honey-drizzle', name: 'Honey Drizzle', cost: 1, type: 'ingredient', flavor: 'Rich', base: 4, rarity: 'uncommon',
    text: 'Simmer: 4. Serve: heal 4 HP.', riders: { heal: 4 } },
  { id: 'saffron-threads', name: 'Saffron Threads', cost: 2, type: 'ingredient', flavor: 'Rich', base: 10, rarity: 'rare',
    text: 'Simmer: 10. Worth a fortune.', riders: {} },
  // --- Sour ingredients ---
  { id: 'lime-wedge', name: 'Lime Wedge', cost: 1, type: 'ingredient', flavor: 'Sour', base: 5, rarity: 'starter',
    text: 'Simmer: 5 FLAVOR BURST.', riders: {} },
  { id: 'vinegar-splash', name: 'Vinegar Splash', cost: 1, type: 'ingredient', flavor: 'Sour', base: 4, rarity: 'common',
    text: 'Simmer: 4. Serve: apply 2 Stuffed.', riders: { stuffed: 2 } },
  { id: 'pickled-onion', name: 'Pickled Onion', cost: 1, type: 'ingredient', flavor: 'Sour', base: 6, rarity: 'uncommon',
    text: 'Simmer: 6. Serve: apply 1 Seasoned.', riders: { seasoned: 1 } },
  // --- Umami ingredients ---
  { id: 'mushroom-cap', name: 'Mushroom Cap', cost: 1, type: 'ingredient', flavor: 'Umami', base: 6, rarity: 'starter',
    text: 'Simmer: 6 FLAVOR BURST.', riders: {} },
  { id: 'garlic-clove', name: 'Garlic Clove', cost: 1, type: 'ingredient', flavor: 'Umami', base: 4, rarity: 'common',
    text: 'Simmer: 4. Serve: apply 2 Seasoned.', riders: { seasoned: 2 } },
  { id: 'seaweed-sheet', name: 'Seaweed Sheet', cost: 1, type: 'ingredient', flavor: 'Umami', base: 5, rarity: 'common',
    text: 'Simmer: 5. Serve: gain 4 LID.', riders: { lid: 4 } },
  { id: 'truffle-shaving', name: 'Truffle Shaving', cost: 2, type: 'ingredient', flavor: 'Umami', base: 10, rarity: 'rare',
    text: 'Simmer: 10. Serve: apply 2 Seasoned.', riders: { seasoned: 2 } },
  // --- Actions (resolve at once, never enter the pot) ---
  { id: 'chefs-knife', name: "Chef's Knife", cost: 1, type: 'action', flavor: null, base: 0, rarity: 'starter',
    text: 'Deal 7 damage now. No simmering.', riders: { strike: 7 } },
  { id: 'cast-iron-lid', name: 'Cast-Iron Lid', cost: 1, type: 'action', flavor: null, base: 0, rarity: 'starter',
    text: 'Gain 8 LID (block).', riders: { lid: 8 } },
  { id: 'taste-test', name: 'Taste Test', cost: 1, type: 'action', flavor: null, base: 0, rarity: 'common',
    text: 'Draw 2 cards.', riders: { draw: 2 } },
  { id: 'seasoning-pinch', name: 'Seasoning Pinch', cost: 0, type: 'action', flavor: null, base: 0, rarity: 'common',
    text: 'Apply 2 Seasoned. Costs no HEAT.', riders: { seasoned: 2 } },
  { id: 'rolling-pin', name: 'Rolling Pin', cost: 1, type: 'action', flavor: null, base: 0, rarity: 'uncommon',
    text: 'Deal 5 damage. Apply 2 Stuffed.', riders: { strike: 5, stuffed: 2 } },
  { id: 'second-helping', name: 'Second Helping', cost: 1, type: 'action', flavor: null, base: 0, rarity: 'uncommon',
    text: 'Gain 2 HEAT. Draw 1 card.', riders: { heat: 2, draw: 1 }, exhaust: true },
  { id: 'stockpot-shield', name: 'Stockpot Shield', cost: 2, type: 'action', flavor: null, base: 0, rarity: 'uncommon',
    text: 'Gain 14 LID (block).', riders: { lid: 14 } },
  // --- Powers (last the whole fight) ---
  { id: 'simmer-down', name: 'Simmer Down', cost: 1, type: 'power', flavor: null, base: 0, rarity: 'rare',
    text: 'POWER: ingredients gain +1 extra each simmer tick.', riders: { power: 'simmerDown' } },
  { id: 'grandmas-blessing', name: "Grandma's Blessing", cost: 1, type: 'power', flavor: null, base: 0, rarity: 'rare',
    text: 'POWER: heal 2 HP whenever you SERVE.', riders: { power: 'blessing' } },
];

export const CARD_BY_ID = Object.fromEntries(CARD_LIBRARY.map((c) => [c.id, c]));

export const RARITY_WEIGHTS = [
  { rarity: 'common', weight: 62 },
  { rarity: 'uncommon', weight: 28 },
  { rarity: 'rare', weight: 10 },
];

// A card instance in a deck: library id + golden flag + unique uid.
let nextUid = 1;
export function makeCardInstance(id, golden) {
  return { uid: nextUid++, id, golden: !!golden };
}

export function cardDef(instance) {
  return CARD_BY_ID[instance.id];
}

// Golden cards: +4 simmer base, riders scaled up, name prefixed.
export function effectiveCard(instance) {
  const def = cardDef(instance);
  if (!instance.golden) return def;
  const riders = {};
  for (const [k, v] of Object.entries(def.riders)) {
    riders[k] = typeof v === 'number' ? v + Math.ceil(v / 2) : v;
  }
  return {
    ...def,
    name: 'Golden ' + def.name,
    base: def.base > 0 ? def.base + 4 : def.base,
    riders,
    text: def.text.replace(/(\d+)/g, (m) => String(Number(m) + Math.ceil(Number(m) / 2))),
  };
}
