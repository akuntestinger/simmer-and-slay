// data-relics.js — the RELIC_LIBRARY: eight kitchen heirlooms that bend
// the rules of simmering, serving and craving for the whole run.

export const RELIC_LIBRARY = [
  { id: 'iron-ladle', name: 'Iron Ladle', glyph: 'IL', color: '#5d5347',
    text: 'Every SERVE deals +3 FLAVOR BURST.', hook: 'serveBonus', value: 3 },
  { id: 'copper-pot', name: 'Copper Pot', glyph: 'CP', color: '#b0662a',
    text: 'Your pot holds 5 ingredients instead of 4.', hook: 'potSlots', value: 1 },
  { id: 'wooden-spoon', name: 'Wooden Spoon', glyph: 'WS', color: '#8a6a4d',
    text: 'Ingredients gain +1 extra per simmer tick.', hook: 'simmerBonus', value: 1 },
  { id: 'grandmas-recipe-book', name: "Grandma's Recipe Book", glyph: 'GR', color: '#7b4ba8',
    text: 'Draw 1 extra card on the first turn of each fight.', hook: 'openingDraw', value: 1 },
  { id: 'salt-cellar', name: 'Salt Cellar', glyph: 'SC', color: '#a8a00c',
    text: 'Gain +6 SALT after every victory.', hook: 'saltBonus', value: 6 },
  { id: 'chili-oil', name: 'Chili Oil', glyph: 'CO', color: '#d9381e',
    text: 'The first Spicy ingredient each fight simmers at +4.', hook: 'chiliOil', value: 4 },
  { id: 'lucky-apron', name: 'Lucky Apron', glyph: 'LA', color: '#3f9e4d',
    text: '+12 max HP. Heal 12 when picked up.', hook: 'maxHp', value: 12 },
  { id: 'silver-tasting-spoon', name: 'Silver Tasting Spoon', glyph: 'ST', color: '#8fa3ad',
    text: 'Satisfying a craving earns +12 SALT.', hook: 'cravingSalt', value: 12 },
];

export const RELIC_BY_ID = Object.fromEntries(RELIC_LIBRARY.map((r) => [r.id, r]));
