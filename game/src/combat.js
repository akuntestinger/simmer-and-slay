// combat.js — the heart of SIMMER & SLAY: the simmer pot, flavor
// synergy, serving, cravings, statuses and enemy intents.
//
// Ingredients do not attack when played. They enter the simmerQueue
// inside the pot, grow +2 FLAVOR BURST per simmer tick, and only deal
// damage when you SERVE the dish — so every turn asks: serve now, or
// let it cook one more turn while the enemy's craving ticks down?

import { GameState, emitChange, logEvent, hasRelic, potCapacity } from './state.js';
import { effectiveCard, FLAVOR_PAIRS } from './data-cards.js';
import { ENEMY_BY_ID, enemiesOfTier } from './data-enemies.js';
import { playSound } from './audio.js';

export const MAX_HEAT = 3;
export const HAND_SIZE = 5;

// ---------------------------------------------------------------- deck
export function shufflePrepDeck(combat) {
  combat.prepDeck = GameState.rng.shuffle(combat.scraps);
  combat.scraps = [];
  logEvent('SCRAPS shuffled back into the PREP DECK.');
}

export function drawCards(combat, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 7) break;
    if (combat.prepDeck.length === 0) {
      if (combat.scraps.length === 0) break;
      shufflePrepDeck(combat);
    }
    combat.hand.push(combat.prepDeck.pop());
  }
}

export function discardHand(combat) {
  combat.scraps.push(...combat.hand);
  combat.hand = [];
}

export function exhaustCard(combat, instance) {
  combat.consumed.push(instance);
}

// ------------------------------------------------------------- statuses
export function applyStatus(enemy, status, stacks) {
  enemy.statuses[status] = (enemy.statuses[status] || 0) + stacks;
  logEvent(`${enemy.name} gains ${stacks} ${status}.`);
}

// -------------------------------------------------------------- the pot
// simmerQueue: [{ instance, simmered }] — ingredients currently cooking.
export function simmerQueue(combat) {
  return combat.pot;
}

export function addToPot(combat, instance) {
  const def = effectiveCard(instance);
  let bonus = 0;
  if (def.flavor === 'Spicy' && hasRelic('chili-oil') && !combat.chiliOilUsed) {
    bonus = 4;
    combat.chiliOilUsed = true;
    logEvent('Chili Oil flares: +4 simmer.');
  }
  combat.pot.push({ instance, simmered: bonus });
  logEvent(`${def.name} goes into the pot (${def.flavor}).`);
}

// At the start of your turn everything in the pot cooks a little more.
export function simmerTick(combat) {
  if (combat.pot.length === 0) return;
  const gain = 2 + (combat.powers.simmerDown ? 1 : 0) + (hasRelic('wooden-spoon') ? 1 : 0);
  for (const slot of combat.pot) slot.simmered += gain;
  logEvent(`The pot simmers: every ingredient +${gain}.`);
}

export function potFlavors(combat) {
  return combat.pot.map((slot) => effectiveCard(slot.instance).flavor);
}

// Flavor synergy: named pairs, triples, and the rainbow feast.
export function calculateFlavorSynergy(flavors) {
  const present = new Set(flavors);
  const labels = [];
  let bonus = 0;
  for (const entry of FLAVOR_PAIRS) {
    if (present.has(entry.pair[0]) && present.has(entry.pair[1])) {
      bonus += entry.bonus;
      labels.push(`${entry.name} +${entry.bonus}`);
    }
  }
  const counts = {};
  for (const f of flavors) counts[f] = (counts[f] || 0) + 1;
  for (const [flavor, n] of Object.entries(counts)) {
    if (n >= 3) {
      bonus += 10;
      labels.push(`Triple ${flavor} +10`);
    }
  }
  if (present.size >= 4) {
    bonus += 14;
    labels.push('Rainbow Feast +14');
  }
  return { bonus, labels };
}

export function flavorBurstDamage(combat) {
  let total = 0;
  for (const slot of combat.pot) {
    total += effectiveCard(slot.instance).base + slot.simmered;
  }
  const synergy = calculateFlavorSynergy(potFlavors(combat));
  total += synergy.bonus;
  if (hasRelic('iron-ladle')) total += 3;
  const seasoned = combat.enemy.statuses.Seasoned || 0;
  if (seasoned > 0) total = Math.round(total * (1 + 0.25 * seasoned));
  return { total, synergy };
}

// ------------------------------------------------------------- cravings
export function checkEnemyCraving(combat) {
  const intent = combat.enemy.intent;
  if (!intent || intent.kind !== 'craving') return null;
  return intent.flavor;
}

export function satisfyCraving(combat) {
  const enemy = combat.enemy;
  logEvent(`${enemy.name} is satisfied! The devouring is cancelled.`);
  applyStatus(enemy, 'Stuffed', 2);
  GameState.stats.cravingsSatisfied += 1;
  if (hasRelic('silver-tasting-spoon')) {
    GameState.salt += 12;
    logEvent('Silver Tasting Spoon: +12 SALT.');
  }
  enemy.intent = { kind: 'sated', name: 'Sated', amount: 0 };
  combat.floaters.push({ text: 'CRAVING SATISFIED!', kind: 'good', target: 'enemy' });
}

// --------------------------------------------------------------- damage
export function dealDamage(combat, amount, source) {
  const enemy = combat.enemy;
  let remaining = amount;
  if (enemy.lid > 0) {
    const blocked = Math.min(enemy.lid, remaining);
    enemy.lid -= blocked;
    remaining -= blocked;
    if (blocked > 0) logEvent(`${enemy.name}'s guard absorbs ${blocked}.`);
  }
  enemy.hp = Math.max(0, enemy.hp - remaining);
  combat.floaters.push({ text: `-${remaining}`, kind: 'damage', target: 'enemy' });
  if (source) logEvent(`${source} hits ${enemy.name} for ${remaining}.`);
  return remaining;
}

export function gainLid(amount) {
  GameState.player.lid += amount;
  logEvent(`You raise your LID: +${amount} block.`);
}

export function spendHeat(combat, amount) {
  combat.heat -= amount;
}

// ------------------------------------------------------------ serve dish
export function serveDish(combat) {
  if (combat.pot.length === 0 || combat.over) return false;
  const flavors = potFlavors(combat);
  const craving = checkEnemyCraving(combat);
  const { total, synergy } = flavorBurstDamage(combat);
  combat.lastServe = { total, synergy, flavors: flavors.slice() };
  combat.floaters.push({ text: `FLAVOR BURST ${total}!`, kind: 'burst', target: 'enemy' });
  playSound('serve');
  dealDamage(combat, total, 'FLAVOR BURST');
  // Riders from every ingredient in the dish.
  for (const slot of combat.pot) {
    const def = effectiveCard(slot.instance);
    applyRiders(combat, def.riders, def.name);
    exhaustCard(combat, slot.instance);
  }
  combat.pot = [];
  GameState.stats.dishesServed += 1;
  if (combat.powers.blessing) {
    GameState.player.hp = Math.min(GameState.player.maxHp, GameState.player.hp + 2);
    logEvent("Grandma's Blessing heals 2 HP.");
  }
  if (craving && flavors.includes(craving) && combat.enemy.hp > 0) {
    satisfyCraving(combat);
  }
  checkCombatEnd(combat);
  emitChange();
  return true;
}

function applyRiders(combat, riders, sourceName) {
  const enemy = combat.enemy;
  if (riders.burn) applyStatus(enemy, 'Burn', riders.burn);
  if (riders.seasoned) applyStatus(enemy, 'Seasoned', riders.seasoned);
  if (riders.stuffed) applyStatus(enemy, 'Stuffed', riders.stuffed);
  if (riders.chilled) applyStatus(enemy, 'Chilled', riders.chilled);
  if (riders.lid) gainLid(riders.lid);
  if (riders.heal) {
    GameState.player.hp = Math.min(GameState.player.maxHp, GameState.player.hp + riders.heal);
    logEvent(`${sourceName} heals ${riders.heal} HP.`);
  }
  if (riders.draw) drawCards(combat, riders.draw);
  if (riders.heat) combat.heat += riders.heat;
  if (riders.strike) dealDamage(combat, riders.strike, sourceName);
}

// ------------------------------------------------------------- play card
export function canPlayCard(combat, instance) {
  const def = effectiveCard(instance);
  if (combat.over) return false;
  if (def.cost > combat.heat) return false;
  if (def.type === 'ingredient' && combat.pot.length >= potCapacity()) return false;
  return true;
}

export function playCard(combat, uid) {
  const index = combat.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return false;
  const instance = combat.hand[index];
  if (!canPlayCard(combat, instance)) {
    playSound('deny');
    return false;
  }
  const def = effectiveCard(instance);
  combat.hand.splice(index, 1);
  spendHeat(combat, def.cost);
  if (def.type === 'ingredient') {
    addToPot(combat, instance);
    playSound('plop');
  } else if (def.type === 'power') {
    combat.powers[def.riders.power] = true;
    logEvent(`${def.name} takes hold for the whole fight.`);
    exhaustCard(combat, instance);
    playSound('power');
  } else {
    logEvent(`You play ${def.name}.`);
    applyRiders(combat, def.riders, def.name);
    if (def.exhaust) exhaustCard(combat, instance);
    else combat.scraps.push(instance);
    playSound('action');
  }
  checkCombatEnd(combat);
  emitChange();
  return true;
}

// ---------------------------------------------------------- enemy turns
export function chooseEnemyIntent(combat) {
  const enemy = combat.enemy;
  const def = ENEMY_BY_ID[enemy.id];
  // A craving roughly every third turn keeps the pot honest.
  const forceCraving = combat.turn % 3 === 2 && enemy.lastIntentKind !== 'craving';
  let move;
  if (forceCraving) {
    move = def.moves.find((m) => m.kind === 'craving') || def.moves[0];
  } else {
    const options = def.moves.filter((m) => !(m.kind === 'craving' && enemy.lastIntentKind === 'craving'));
    move = GameState.rng.weighted(options);
  }
  enemy.intent = { ...move };
  enemy.lastIntentKind = move.kind;
  return enemy.intent;
}

export function telegraphIntent(enemy) {
  const intent = enemy.intent;
  if (!intent) return '';
  const strength = enemy.strength || 0;
  switch (intent.kind) {
    case 'attack':
      return `ATTACK ${intent.amount + strength} — ${intent.name}`;
    case 'craving':
      return `CRAVES ${intent.flavor.toUpperCase()} — Devour ${intent.amount + strength} if ignored`;
    case 'block':
      return `GUARD ${intent.amount} — ${intent.name}`;
    case 'buff':
      return `STRENGTHEN +${intent.amount} — ${intent.name}`;
    case 'debuff':
      return `HEX — ${intent.name}`;
    case 'sated':
      return 'SATED — licking the bowl, no attack';
    default:
      return intent.name;
  }
}

export function resolveEnemyTurn(combat) {
  const enemy = combat.enemy;
  const player = GameState.player;
  // Burn ticks before the enemy acts.
  const burn = enemy.statuses.Burn || 0;
  if (burn > 0) {
    enemy.hp = Math.max(0, enemy.hp - burn);
    combat.floaters.push({ text: `Burn -${burn}`, kind: 'burn', target: 'enemy' });
    logEvent(`${enemy.name} burns for ${burn}.`);
    enemy.statuses.Burn = burn - 1;
    if (enemy.hp <= 0) {
      checkCombatEnd(combat);
      return;
    }
  }
  const intent = enemy.intent;
  if (intent) {
    if (intent.kind === 'attack' || intent.kind === 'craving') {
      let amount = intent.amount + (enemy.strength || 0);
      amount -= 2 * (enemy.statuses.Stuffed || 0);
      amount -= 4 * (enemy.statuses.Chilled || 0);
      amount = Math.max(0, amount);
      const blocked = Math.min(player.lid, amount);
      player.lid -= blocked;
      const taken = amount - blocked;
      player.hp = Math.max(0, player.hp - taken);
      combat.floaters.push({ text: `-${taken}`, kind: 'hurt', target: 'player' });
      logEvent(
        intent.kind === 'craving'
          ? `${enemy.name} was not fed and DEVOURS you for ${taken} (LID blocked ${blocked}).`
          : `${enemy.name} uses ${intent.name}: ${taken} damage (LID blocked ${blocked}).`
      );
      playSound('hurt');
    } else if (intent.kind === 'block') {
      enemy.lid += intent.amount;
      logEvent(`${enemy.name} guards: +${intent.amount} block.`);
    } else if (intent.kind === 'buff') {
      enemy.strength = (enemy.strength || 0) + intent.amount;
      logEvent(`${enemy.name} grows stronger (+${intent.amount}).`);
    } else if (intent.kind === 'debuff') {
      combat.heatPenalty = 1;
      logEvent(`${enemy.name} hexes your stove: -1 HEAT next turn.`);
    } else if (intent.kind === 'sated') {
      logEvent(`${enemy.name} is too full to move.`);
    }
  }
  // Stuffed and Chilled fade after they have done their work.
  if (enemy.statuses.Stuffed) enemy.statuses.Stuffed = Math.max(0, enemy.statuses.Stuffed - 1);
  if (enemy.statuses.Chilled) enemy.statuses.Chilled = 0;
  if (player.hp <= 0) {
    combat.over = true;
    combat.result = 'defeat';
  }
}

export function endPlayerTurn(combat) {
  if (combat.over) return;
  discardHand(combat);
  resolveEnemyTurn(combat);
  if (combat.over) {
    emitChange();
    return;
  }
  combat.turn += 1;
  GameState.player.lid = 0;
  combat.heat = MAX_HEAT - (combat.heatPenalty || 0);
  combat.heatPenalty = 0;
  simmerTick(combat);
  chooseEnemyIntent(combat);
  drawCards(combat, HAND_SIZE);
  logEvent(`— Turn ${combat.turn}. HEAT ${combat.heat}. —`);
  emitChange();
}

function checkCombatEnd(combat) {
  if (combat.enemy.hp <= 0 && !combat.over) {
    combat.over = true;
    combat.result = 'victory';
    logEvent(`${combat.enemy.name} collapses, finally full.`);
    playSound('victory');
  }
  if (GameState.player.hp <= 0 && !combat.over) {
    combat.over = true;
    combat.result = 'defeat';
  }
}

// ------------------------------------------------------------ start fight
export function startCombat(tier, enemyId) {
  const def = enemyId
    ? ENEMY_BY_ID[enemyId]
    : GameState.rng.pick(enemiesOfTier(tier === 'elite' ? 'elite' : tier === 'boss' ? 'boss' : 'normal'));
  const hpScale = 1 + GameState.floor * 0.04;
  const enemy = {
    id: def.id,
    name: def.name,
    title: def.title,
    tier: def.tier,
    art: def.art,
    palette: def.palette,
    hp: Math.round(def.hp * (def.tier === 'boss' ? 1 : hpScale)),
    maxHp: Math.round(def.hp * (def.tier === 'boss' ? 1 : hpScale)),
    lid: 0,
    strength: 0,
    statuses: {},
    intent: null,
    lastIntentKind: null,
  };
  const combat = {
    enemy,
    prepDeck: GameState.rng.shuffle(GameState.deck.slice()),
    hand: [],
    scraps: [],
    consumed: [],
    pot: [],
    heat: MAX_HEAT,
    heatPenalty: 0,
    turn: 1,
    powers: {},
    floaters: [],
    over: false,
    result: null,
    chiliOilUsed: false,
    lastServe: null,
  };
  GameState.player.lid = 0;
  GameState.combat = combat;
  chooseEnemyIntent(combat);
  drawCards(combat, HAND_SIZE + (hasRelic('grandmas-recipe-book') ? 1 : 0));
  logEvent(`${enemy.name} — ${enemy.title}. ${telegraphIntent(enemy)}.`);
  return combat;
}
