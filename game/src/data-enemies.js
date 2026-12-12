// data-enemies.js — the ENEMY_LIBRARY: hungry things haunting the
// palace kitchen. Each enemy telegraphs an intent every turn; the
// signature intent is a CRAVING — serve a dish with that flavor and
// the big attack is cancelled, ignore it and they devour you.

export const STATUS_INFO = {
  Burn: { color: '#d9381e', blurb: 'Takes damage at turn start, then fades by 1.' },
  Seasoned: { color: '#c98a12', blurb: 'Takes +25% FLAVOR BURST per stack.' },
  Stuffed: { color: '#7b4ba8', blurb: 'Attacks deal 2 less damage per stack.' },
  Chilled: { color: '#2e7fa8', blurb: 'Next attack is weakened by 4 per stack.' },
};

// move kinds: attack | craving | block | buff | debuff
// craving moves carry a flavor; amount = devour damage if ignored.
export const ENEMY_LIBRARY = [
  {
    id: 'pantry-rat', name: 'Pantry Rat', title: 'Gnawer of Stores', hp: 48, tier: 'normal',
    art: 'rat', palette: { body: '#8a7f72', dark: '#5d5347', accent: '#d9381e' },
    moves: [
      { kind: 'attack', name: 'Gnaw', amount: 7, weight: 5 },
      { kind: 'craving', name: 'Sniffing', flavor: 'Fresh', amount: 12, weight: 3 },
      { kind: 'block', name: 'Hide in Sacks', amount: 6, weight: 2 },
    ],
  },
  {
    id: 'living-cauldron', name: 'Living Cauldron', title: 'It Boils Itself', hp: 66, tier: 'normal',
    art: 'cauldron', palette: { body: '#3c3a38', dark: '#232120', accent: '#e07b2a' },
    moves: [
      { kind: 'attack', name: 'Scalding Splash', amount: 9, weight: 5 },
      { kind: 'craving', name: 'Bubbling', flavor: 'Spicy', amount: 15, weight: 3 },
      { kind: 'buff', name: 'Stoke Itself', amount: 2, weight: 2 },
    ],
  },
  {
    id: 'grease-gremlin', name: 'Grease Gremlin', title: 'Slick and Starving', hp: 60, tier: 'normal',
    art: 'gremlin', palette: { body: '#6f9e4d', dark: '#476b2e', accent: '#f2c94c' },
    moves: [
      { kind: 'attack', name: 'Slippery Swipe', amount: 8, weight: 5 },
      { kind: 'craving', name: 'Drooling', flavor: 'Rich', amount: 13, weight: 3 },
      { kind: 'debuff', name: 'Grease the Floor', amount: 1, weight: 2 },
    ],
  },
  {
    id: 'moldy-mushroom', name: 'Moldy Mushroom', title: 'Oldest Thing in the Cellar', hp: 52, tier: 'normal',
    art: 'mushroom', palette: { body: '#b8a888', dark: '#7a6a4d', accent: '#7b4ba8' },
    moves: [
      { kind: 'attack', name: 'Spore Puff', amount: 8, weight: 4 },
      { kind: 'craving', name: 'Humming', flavor: 'Umami', amount: 14, weight: 3 },
      { kind: 'block', name: 'Thick Cap', amount: 9, weight: 3 },
    ],
  },
  {
    id: 'knife-juggler', name: 'Knife Juggler', title: 'Never Blinks', hp: 58, tier: 'normal',
    art: 'juggler', palette: { body: '#7a4a3a', dark: '#4d2c20', accent: '#cfd6da' },
    moves: [
      { kind: 'attack', name: 'Three Blades', amount: 11, weight: 5 },
      { kind: 'craving', name: 'Watching', flavor: 'Sour', amount: 15, weight: 3 },
      { kind: 'buff', name: 'Sharpen', amount: 2, weight: 2 },
    ],
  },
  {
    id: 'soup-wraith', name: 'Soup Wraith', title: 'Steam With a Grudge', hp: 64, tier: 'normal',
    art: 'wraith', palette: { body: '#cfd8d3', dark: '#8fa39a', accent: '#2e7fa8' },
    moves: [
      { kind: 'attack', name: 'Boiling Grasp', amount: 10, weight: 5 },
      { kind: 'craving', name: 'Whispering', flavor: 'Fresh', amount: 16, weight: 3 },
      { kind: 'debuff', name: 'Chilling Steam', amount: 1, weight: 2 },
    ],
  },
  {
    id: 'sous-chef-brutus', name: 'Sous-Chef Brutus', title: 'ELITE — He Tastes Everything Twice', hp: 108, tier: 'elite',
    art: 'brutus', palette: { body: '#e8ddcb', dark: '#8a6a4d', accent: '#d9381e' },
    moves: [
      { kind: 'attack', name: 'Cleaver Slam', amount: 14, weight: 5 },
      { kind: 'craving', name: 'Judging', flavor: 'Rich', amount: 22, weight: 3 },
      { kind: 'block', name: 'Apron Guard', amount: 12, weight: 2 },
      { kind: 'buff', name: 'Second Wind', amount: 3, weight: 1 },
    ],
  },
  {
    id: 'hollow-king', name: 'The Hollow King', title: 'BOSS — He Has Never Been Full', hp: 150, tier: 'boss',
    art: 'king', palette: { body: '#4a3b5c', dark: '#2c2138', accent: '#e8b93c' },
    moves: [
      { kind: 'attack', name: 'Royal Devour', amount: 16, weight: 5 },
      { kind: 'craving', name: 'The Hunger Speaks', flavor: 'Spicy', amount: 26, weight: 4 },
      { kind: 'block', name: 'Golden Cloak', amount: 14, weight: 2 },
      { kind: 'buff', name: 'Empty Stomach Roars', amount: 3, weight: 1 },
    ],
  },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMY_LIBRARY.map((e) => [e.id, e]));

export function enemiesOfTier(tier) {
  return ENEMY_LIBRARY.filter((e) => e.tier === tier);
}
