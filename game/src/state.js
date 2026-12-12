// state.js — GameState: the single source of truth for a run, plus
// run setup, the starter deck, and localStorage save / load.

import { seededRandom, randomSeed } from './rng.js';
import { makeCardInstance } from './data-cards.js';
import { generateKitchenMap } from './kitchen-map.js';

export const SAVE_KEY = 'simmer-and-slay-save-v1';

// The live game state. Screens read from here; systems mutate it and
// then call emitChange() so the renderer redraws.
export const GameState = {
  screen: 'title', // title | map | combat | reward | pantry | rest | market | event | gameover | victory
  seed: 0,
  rng: null,
  player: null,
  deck: [], // master deck (card instances)
  relics: [], // relic ids
  salt: 0,
  map: null,
  currentNodeId: null,
  floor: 0,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  log: [],
  stats: { fightsWon: 0, dishesServed: 0, cravingsSatisfied: 0, cardsDrafted: 0 },
  shotMode: null,
};

let renderHook = null;
export function onStateChange(fn) {
  renderHook = fn;
}
export function emitChange() {
  if (renderHook) renderHook();
}

export function logEvent(text) {
  GameState.log.push(text);
  if (GameState.log.length > 40) GameState.log.shift();
}

export function buildStarterDeck() {
  const ids = [
    'chili-pepper', 'chili-pepper',
    'basil-leaves', 'basil-leaves',
    'butter-pat', 'mushroom-cap', 'lime-wedge',
    'chefs-knife', 'cast-iron-lid', 'cast-iron-lid',
  ];
  return ids.map((id) => makeCardInstance(id, false));
}

export function startRun(seed) {
  const useSeed = seed === undefined || seed === null ? randomSeed() : seed;
  GameState.seed = useSeed;
  GameState.rng = seededRandom(useSeed);
  GameState.player = { name: 'The Midnight Chef', hp: 70, maxHp: 70, lid: 0 };
  GameState.deck = buildStarterDeck();
  GameState.relics = [];
  GameState.salt = 40;
  GameState.map = generateKitchenMap(GameState.rng);
  GameState.currentNodeId = null;
  GameState.floor = 0;
  GameState.combat = null;
  GameState.reward = null;
  GameState.shop = null;
  GameState.event = null;
  GameState.log = ['The palace kitchen sleeps. The Hollow King does not.'];
  GameState.stats = { fightsWon: 0, dishesServed: 0, cravingsSatisfied: 0, cardsDrafted: 0 };
  GameState.screen = 'map';
  emitChange();
  return GameState;
}

export function hasRelic(id) {
  return GameState.relics.includes(id);
}

export function potCapacity() {
  return 4 + (hasRelic('copper-pot') ? 1 : 0);
}

// --- Persistence: a run survives a closed tab. ---
export function saveRunToLocalStorage() {
  try {
    if (!GameState.player || GameState.screen === 'gameover' || GameState.screen === 'victory') {
      localStorage.removeItem(SAVE_KEY);
      return;
    }
    const data = {
      seed: GameState.seed,
      player: GameState.player,
      deck: GameState.deck,
      relics: GameState.relics,
      salt: GameState.salt,
      map: GameState.map,
      currentNodeId: GameState.currentNodeId,
      floor: GameState.floor,
      stats: GameState.stats,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (err) {
    // Storage may be unavailable (private mode); the run just won't persist.
  }
}

export function hasSavedRun() {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch (err) {
    return false;
  }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    GameState.seed = data.seed;
    GameState.rng = seededRandom(data.seed + 7919);
    GameState.player = data.player;
    GameState.deck = data.deck;
    GameState.relics = data.relics;
    GameState.salt = data.salt;
    GameState.map = data.map;
    GameState.currentNodeId = data.currentNodeId;
    GameState.floor = data.floor;
    GameState.stats = data.stats;
    GameState.combat = null;
    GameState.log = ['You return to the cold kitchen. The pot is where you left it.'];
    GameState.screen = 'map';
    emitChange();
    return true;
  } catch (err) {
    return false;
  }
}

export function clearSavedRun() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (err) {
    // ignore
  }
}
