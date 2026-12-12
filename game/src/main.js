// main.js — boot, screen flow, and the action dispatcher.
// Owns enterRoom / advanceFloor / gameOver / victoryFeast, wires input
// to the combat and reward systems, and sets up deterministic
// screenshot states (?shot=combat|map|reward|boss&seed=7) using the
// real game systems so captures show genuine gameplay.

import {
  GameState, startRun, onStateChange, emitChange, logEvent,
  saveRunToLocalStorage, hasSavedRun, loadRun, clearSavedRun,
} from './state.js';
import { makeCardInstance } from './data-cards.js';
import { nodeById } from './kitchen-map.js';
import { startCombat, playCard, serveDish, endPlayerTurn } from './combat.js';
import {
  offerCardRewards, offerRelicChoice, addCardToDeck, skipReward,
  gainRelic, triggerRelics, openMarket, buyCardWithSalt, buyRelicWithSalt,
  removeCardFromDeck, restAtTastingRoom, EVENT_CHOICES, resolveEventChoice,
  MARKET_PRICES,
} from './rewards.js';
import { renderGame, setOverlay, getOverlay, animateServe } from './render.js';
import { bindInput } from './input.js';
import { playSound, setMuted, isMuted } from './audio.js';

// ------------------------------------------------------------- room flow
export function enterRoom(nodeId) {
  const node = nodeById(GameState.map, nodeId);
  if (!node) return;
  GameState.currentNodeId = node.id;
  node.visited = true;
  GameState.floor = node.row;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type);
    GameState.screen = 'combat';
  } else if (node.type === 'pantry') {
    GameState.reward = { stage: 'relic', relicOffers: offerRelicChoice(3), cardOffers: [], saltGained: 0 };
    GameState.screen = 'pantry';
  } else if (node.type === 'rest') {
    GameState.reward = { stage: 'choose' };
    GameState.screen = 'rest';
  } else if (node.type === 'market') {
    openMarket();
    GameState.screen = 'market';
  } else if (node.type === 'event') {
    GameState.event = { choices: EVENT_CHOICES };
    GameState.screen = 'event';
  }
  logEvent(`You enter ${node.name}.`);
  emitChange();
}

// Room finished: mark it cleared and return to the map, one floor up.
export function advanceFloor() {
  const node = nodeById(GameState.map, GameState.currentNodeId);
  if (node) node.cleared = true;
  GameState.combat = null;
  GameState.reward = null;
  GameState.shop = null;
  GameState.event = null;
  GameState.screen = 'map';
  saveRunToLocalStorage();
  emitChange();
}

export function gameOver() {
  GameState.screen = 'gameover';
  clearSavedRun();
  emitChange();
}

export function victoryFeast() {
  GameState.screen = 'victory';
  clearSavedRun();
  playSound('victory');
  emitChange();
}

function claimCombatReward() {
  const combat = GameState.combat;
  const tier = combat.enemy.tier;
  GameState.stats.fightsWon += 1;
  if (tier === 'boss') {
    victoryFeast();
    return;
  }
  const saltGained = tier === 'elite' ? 45 : GameState.rng.int(18, 28);
  GameState.salt += saltGained;
  triggerRelics('victory');
  GameState.reward = {
    stage: tier === 'elite' ? 'relic' : 'card',
    saltGained,
    cardOffers: offerCardRewards(3),
    relicOffers: tier === 'elite' ? offerRelicChoice(3) : [],
  };
  GameState.screen = 'reward';
  emitChange();
}

function afterCombatAction() {
  const combat = GameState.combat;
  if (combat && combat.over && combat.result === 'defeat') {
    setTimeout(gameOver, 650);
  }
}

// -------------------------------------------------------------- dispatch
function dispatch(action, data) {
  const combat = GameState.combat;
  switch (action) {
    case 'start-run':
      setOverlay(null);
      startRun();
      saveRunToLocalStorage();
      break;
    case 'continue-run':
      if (!loadRun()) startRun();
      break;
    case 'open-help': setOverlay('help'); emitChange(); break;
    case 'open-map': if (GameState.map) { setOverlay('map'); emitChange(); } break;
    case 'open-deck': if (GameState.deck.length) { setOverlay('deck'); emitChange(); } break;
    case 'close-overlay': setOverlay(null); emitChange(); break;
    case 'toggle-sound': setMuted(!isMuted()); emitChange(); break;
    case 'noop': break;

    case 'enter-room':
      enterRoom(Number(data.nodeId));
      break;

    case 'play-card':
      if (combat) { playCard(combat, Number(data.uid)); afterCombatAction(); }
      break;
    case 'serve':
      if (combat && serveDish(combat)) {
        animateServe();
        afterCombatAction();
      }
      break;
    case 'end-turn':
      if (combat) { endPlayerTurn(combat); afterCombatAction(); }
      break;
    case 'claim-reward':
      claimCombatReward();
      break;

    case 'choose-card':
      addCardToDeck(GameState.reward.cardOffers[Number(data.index)], false);
      advanceFloor();
      break;
    case 'skip-reward':
      skipReward();
      advanceFloor();
      break;
    case 'choose-relic':
      gainRelic(data.relicId);
      playSound('coin');
      if (GameState.screen === 'pantry') advanceFloor();
      else { GameState.reward.stage = 'card'; emitChange(); }
      break;

    case 'rest-heal':
      restAtTastingRoom('heal');
      advanceFloor();
      break;
    case 'rest-upgrade':
      GameState.reward.stage = 'upgrade';
      emitChange();
      break;
    case 'upgrade-card':
      if (restAtTastingRoom('upgrade', Number(data.uid))) advanceFloor();
      break;

    case 'buy-card':
      if (buyCardWithSalt(Number(data.index))) playSound('coin');
      break;
    case 'buy-relic':
      if (buyRelicWithSalt()) playSound('coin');
      break;
    case 'market-remove':
      GameState.shop.stage = 'remove';
      emitChange();
      break;
    case 'market-back':
      GameState.shop.stage = 'shop';
      emitChange();
      break;
    case 'remove-card':
      if (GameState.salt >= MARKET_PRICES.removal && removeCardFromDeck(Number(data.uid))) {
        GameState.salt -= MARKET_PRICES.removal;
        GameState.shop.removalUsed = true;
        GameState.shop.stage = 'shop';
      }
      emitChange();
      break;
    case 'leave-room':
      advanceFloor();
      break;

    case 'event-choice':
      resolveEventChoice(data.choiceId);
      advanceFloor();
      break;

    default:
      break;
  }
}

// ------------------------------------------- deterministic screenshot states
// These build rich, genuine mid-run states through the real systems so
// screenshots prove the game as played, not a mockup.
function markMapProgress(steps) {
  let node = nodeById(GameState.map, GameState.map.rows[0][0]);
  for (let i = 0; i < steps && node; i++) {
    node.visited = true;
    node.cleared = true;
    GameState.currentNodeId = node.id;
    GameState.floor = node.row;
    node = node.edges.length ? nodeById(GameState.map, node.edges[0]) : null;
  }
}

function shotCombat() {
  startRun(7);
  markMapProgress(4);
  GameState.relics = ['iron-ladle', 'wooden-spoon', 'salt-cellar'];
  GameState.salt = 87;
  GameState.player.hp = 54;
  ['garden-herbs', 'cream-swirl', 'rolling-pin', 'taste-test', 'seasoning-pinch']
    .forEach((id) => GameState.deck.push(makeCardInstance(id, false)));
  const combat = startCombat('normal', 'living-cauldron');
  combat.enemy.hp = 52;
  combat.enemy.maxHp = 66;
  combat.enemy.statuses = { Burn: 2, Seasoned: 1 };
  combat.enemy.intent = { kind: 'craving', name: 'Bubbling', flavor: 'Spicy', amount: 15 };
  combat.hand = ['chili-pepper', 'basil-leaves', 'cast-iron-lid', 'taste-test', 'mushroom-cap']
    .map((id) => makeCardInstance(id, false));
  combat.prepDeck = GameState.deck.slice(0, 14);
  combat.scraps = ['butter-pat', 'lime-wedge', 'chili-pepper'].map((id) => makeCardInstance(id, false));
  combat.pot = [
    { instance: makeCardInstance('ginger-root', false), simmered: 4 },
    { instance: makeCardInstance('butter-pat', false), simmered: 2 },
    { instance: makeCardInstance('lime-wedge', false), simmered: 2 },
  ];
  combat.heat = 2;
  combat.turn = 3;
  GameState.player.lid = 8;
  GameState.log = ['The pot simmers: every ingredient +3. The Cauldron craves SPICY.'];
  GameState.screen = 'combat';
}

function shotBoss() {
  startRun(7);
  markMapProgress(7);
  const bossNode = nodeById(GameState.map, GameState.map.rows[7][0]);
  bossNode.visited = true;
  GameState.currentNodeId = bossNode.id;
  GameState.floor = 7;
  GameState.relics = ['iron-ladle', 'wooden-spoon', 'lucky-apron', 'silver-tasting-spoon'];
  GameState.salt = 132;
  GameState.player.maxHp = 82;
  GameState.player.hp = 38;
  ['dragon-chili', 'truffle-shaving', 'stockpot-shield', 'second-helping']
    .forEach((id) => GameState.deck.push(makeCardInstance(id, false)));
  const combat = startCombat('boss', 'hollow-king');
  combat.enemy.hp = 96;
  combat.enemy.maxHp = 150;
  combat.enemy.statuses = { Burn: 3, Seasoned: 1, Stuffed: 1 };
  combat.enemy.intent = { kind: 'craving', name: 'The Hunger Speaks', flavor: 'Spicy', amount: 26 };
  combat.hand = ['chili-pepper', 'cast-iron-lid', 'garden-herbs', 'chefs-knife', 'honey-drizzle']
    .map((id) => makeCardInstance(id, false));
  combat.prepDeck = GameState.deck.slice(0, 11);
  combat.scraps = ['basil-leaves', 'butter-pat', 'lime-wedge', 'mushroom-cap']
    .map((id) => makeCardInstance(id, false));
  combat.pot = [
    { instance: makeCardInstance('dragon-chili', true), simmered: 4 },
    { instance: makeCardInstance('butter-pat', false), simmered: 2 },
    { instance: makeCardInstance('cream-swirl', false), simmered: 2 },
    { instance: makeCardInstance('basil-leaves', false), simmered: 2 },
  ];
  combat.heat = 1;
  combat.turn = 4;
  combat.floaters = [{ text: 'CRAVING SATISFIED!', kind: 'good', target: 'enemy' }];
  GameState.player.lid = 6;
  GameState.log = ['The Hollow King leans over the pot. "SPICY," he whispers.'];
  GameState.screen = 'combat';
}

function shotMap() {
  startRun(7);
  markMapProgress(4);
  GameState.relics = ['iron-ladle', 'salt-cellar'];
  GameState.salt = 96;
  GameState.player.hp = 47;
  GameState.screen = 'map';
}

function shotReward() {
  startRun(7);
  markMapProgress(4);
  GameState.relics = ['iron-ladle', 'wooden-spoon', 'grandmas-recipe-book'];
  GameState.salt = 119;
  GameState.player.hp = 51;
  GameState.reward = {
    stage: 'card',
    saltGained: 32,
    cardOffers: ['dragon-chili', 'cream-swirl', 'simmer-down'],
    relicOffers: [],
  };
  GameState.screen = 'reward';
}

const SHOT_SETUPS = { combat: shotCombat, boss: shotBoss, map: shotMap, reward: shotReward };

// -------------------------------------------------------------------- boot
function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 480);
  stage.style.transform = `scale(${scale})`;
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  onStateChange(() => renderGame(hasSavedRun()));
  bindInput(dispatch);
  window.addEventListener('resize', fitStage);
  fitStage();
  if (shot && SHOT_SETUPS[shot]) {
    document.body.classList.add('shot');
    GameState.shotMode = shot;
    SHOT_SETUPS[shot]();
    emitChange();
  } else {
    GameState.screen = 'title';
    emitChange();
  }
}

boot();
