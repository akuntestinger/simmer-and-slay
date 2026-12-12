// kitchen-map.js — generateKitchenMap: a branching climb through the
// palace kitchen, from the cellar pantry to the Hollow King's table.
// Eight floors; every path ends at the boss, and the run ends there too.

export const ROOM_TYPES = {
  combat: { label: 'Battle', glyph: 'X', color: '#d9381e', blurb: 'Something hungry blocks the way.' },
  elite: { label: 'Elite', glyph: 'E', color: '#8e1f0e', blurb: 'Sous-Chef Brutus guards this room.' },
  pantry: { label: 'Pantry', glyph: 'P', color: '#7b4ba8', blurb: 'A relic sleeps on the shelf.' },
  market: { label: 'Market', glyph: 'S', color: '#c98a12', blurb: 'Spend SALT on cards and relics.' },
  rest: { label: 'Tasting Room', glyph: 'R', color: '#3f9e4d', blurb: 'Heal, or upgrade a card to Golden.' },
  event: { label: 'Mystery Tasting', glyph: '?', color: '#2e7fa8', blurb: 'A covered dish. Who knows?' },
  boss: { label: 'The Hollow King', glyph: 'K', color: '#2c2138', blurb: 'Serve him his last supper.' },
};

const ROOM_NAMES = {
  combat: ['Cellar Pantry', 'Grease Corridor', 'Knife Drawer', 'Steam Hall', 'Moldy Alcove', 'Scullery'],
  elite: ["Brutus's Station"],
  pantry: ['Relic Pantry', 'Grandma\'s Shelf'],
  market: ['Night Market Stall', 'Salt Merchant'],
  rest: ['Tasting Room', 'Quiet Corner'],
  event: ['Covered Dish', 'Whispering Shelf'],
  boss: ["The King's Table"],
};

export const MAP_FLOORS = 8;

// Row plan: fixed beats at the start, middle and top; weighted rooms between.
function roomTypeFor(rng, row, col, colsInRow) {
  if (row === 0) return 'combat';
  if (row === MAP_FLOORS - 1) return 'boss';
  if (row === MAP_FLOORS - 2) return col === 0 ? 'rest' : 'elite';
  if (row === 3 && col === Math.floor(colsInRow / 2)) return 'pantry';
  return rng.weighted([
    { type: 'combat', weight: 46 },
    { type: 'market', weight: 14 },
    { type: 'rest', weight: 13 },
    { type: 'event', weight: 13 },
    { type: 'pantry', weight: 7 },
    { type: 'elite', weight: 7 },
  ]).type;
}

export function generateKitchenMap(rng) {
  const rows = [];
  const nodes = [];
  let id = 0;
  for (let row = 0; row < MAP_FLOORS; row++) {
    const cols = row === 0 || row === MAP_FLOORS - 1 ? 1 : rng.int(2, 3);
    const rowNodes = [];
    for (let col = 0; col < cols; col++) {
      const type = roomTypeFor(rng, row, col, cols);
      const node = {
        id: id++,
        row,
        col,
        colsInRow: cols,
        type,
        name: rng.pick(ROOM_NAMES[type]),
        edges: [],
        visited: false,
        cleared: false,
      };
      rowNodes.push(node);
      nodes.push(node);
    }
    rows.push(rowNodes);
  }
  // Connect each node to 1-2 nodes on the next floor, guaranteeing that
  // every node above is reachable from somewhere below.
  for (let row = 0; row < MAP_FLOORS - 1; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = above
        .slice()
        .sort((a, b) => Math.abs(a.col / Math.max(1, a.colsInRow - 1) - node.col / Math.max(1, node.colsInRow - 1)) -
                        Math.abs(b.col / Math.max(1, b.colsInRow - 1) - node.col / Math.max(1, node.colsInRow - 1)));
      node.edges.push(sorted[0].id);
      if (above.length > 1 && rng.chance(0.55)) {
        const second = sorted[1];
        if (!node.edges.includes(second.id)) node.edges.push(second.id);
      }
    }
    for (const up of above) {
      const reachable = here.some((n) => n.edges.includes(up.id));
      if (!reachable) {
        const donor = rng.pick(here);
        donor.edges.push(up.id);
      }
    }
  }
  return { rows: rows.map((r) => r.map((n) => n.id)), nodes };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

// Which nodes may the chef enter right now?
export function availableNodeIds(state) {
  if (state.currentNodeId === null) {
    return [state.map.rows[0][0]];
  }
  const current = nodeById(state.map, state.currentNodeId);
  if (!current) return [state.map.rows[0][0]];
  if (!current.cleared) return [current.id]; // re-enter after a reload
  return current.edges.slice();
}
