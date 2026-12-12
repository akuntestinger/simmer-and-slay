// rewards.js — what happens between fights: card drafts, relic choices,
// the night market, the tasting room, and deck surgery (Golden upgrades,
// removals). This is where the deck actually gets built.

import { GameState, emitChange, logEvent, hasRelic } from './state.js';
import { CARD_LIBRARY, RARITY_WEIGHTS, makeCardInstance, effectiveCard } from './data-cards.js';
import { RELIC_LIBRARY, RELIC_BY_ID } from './data-relics.js';

export function randomDraftCard(rng) {
  const rarity = rng.weighted(RARITY_WEIGHTS).rarity;
  const pool = CARD_LIBRARY.filter((c) => c.rarity === rarity);
  return rng.pick(pool).id;
}

export function offerCardRewards(count) {
  const offers = [];
  let guard = 0;
  while (offers.length < count && guard++ < 60) {
    const id = randomDraftCard(GameState.rng);
    if (!offers.includes(id)) offers.push(id);
  }
  return offers;
}

export function addCardToDeck(id, golden) {
  const instance = makeCardInstance(id, golden);
  GameState.deck.push(instance);
  GameState.stats.cardsDrafted += 1;
  logEvent(`${effectiveCard(instance).name} joins your PREP DECK.`);
  return instance;
}

export function removeCardFromDeck(uid) {
  const index = GameState.deck.findIndex((c) => c.uid === uid);
  if (index < 0) return false;
  const [gone] = GameState.deck.splice(index, 1);
  logEvent(`${effectiveCard(gone).name} is composted for good.`);
  return true;
}

export function upgradeCardToGolden(uid) {
  const instance = GameState.deck.find((c) => c.uid === uid);
  if (!instance || instance.golden) return false;
  instance.golden = true;
  logEvent(`${effectiveCard(instance).name}! It gleams in the candlelight.`);
  return true;
}

export function skipReward() {
  GameState.salt += 5;
  logEvent('You skip the draft and pocket 5 SALT instead.');
}

// ---------------------------------------------------------------- relics
export function unownedRelics() {
  return RELIC_LIBRARY.filter((r) => !GameState.relics.includes(r.id));
}

export function offerRelicChoice(count) {
  return GameState.rng.shuffle(unownedRelics()).slice(0, count).map((r) => r.id);
}

export function gainRelic(id) {
  if (GameState.relics.includes(id)) return false;
  GameState.relics.push(id);
  const relic = RELIC_BY_ID[id];
  logEvent(`Relic gained: ${relic.name}. ${relic.text}`);
  triggerRelics('gain', id);
  return true;
}

// Central hook table so relic behaviour lives in exactly one place.
export function triggerRelics(event, payload) {
  if (event === 'gain' && payload === 'lucky-apron') {
    GameState.player.maxHp += 12;
    GameState.player.hp = Math.min(GameState.player.maxHp, GameState.player.hp + 12);
  }
  if (event === 'victory' && hasRelic('salt-cellar')) {
    GameState.salt += 6;
    logEvent('Salt Cellar: +6 SALT.');
  }
}

// ---------------------------------------------------------------- market
export const MARKET_PRICES = { card: 45, relic: 110, removal: 60 };

export function openMarket() {
  const relicOffers = offerRelicChoice(1);
  GameState.shop = {
    cards: offerCardRewards(3).map((id) => ({ id, price: MARKET_PRICES.card, sold: false })),
    relic: relicOffers.length ? { id: relicOffers[0], price: MARKET_PRICES.relic, sold: false } : null,
    removalPrice: MARKET_PRICES.removal,
    removalUsed: false,
  };
  return GameState.shop;
}

export function buyCardWithSalt(index) {
  const shop = GameState.shop;
  const offer = shop.cards[index];
  if (!offer || offer.sold || GameState.salt < offer.price) return false;
  GameState.salt -= offer.price;
  offer.sold = true;
  addCardToDeck(offer.id, false);
  emitChange();
  return true;
}

export function buyRelicWithSalt() {
  const shop = GameState.shop;
  if (!shop.relic || shop.relic.sold || GameState.salt < shop.relic.price) return false;
  GameState.salt -= shop.relic.price;
  shop.relic.sold = true;
  gainRelic(shop.relic.id);
  emitChange();
  return true;
}

// ------------------------------------------------------------- rest room
export function restAtTastingRoom(choice, uid) {
  if (choice === 'heal') {
    const amount = Math.round(GameState.player.maxHp * 0.3);
    GameState.player.hp = Math.min(GameState.player.maxHp, GameState.player.hp + amount);
    logEvent(`You taste, adjust, breathe. Healed ${amount} HP.`);
    return true;
  }
  if (choice === 'upgrade') {
    return upgradeCardToGolden(uid);
  }
  return false;
}

// ------------------------------------------------------------ event room
export const EVENT_CHOICES = [
  {
    id: 'taste-blind',
    title: 'Taste it blindfolded',
    text: 'Heal 14 HP, but gain a random card you did not choose.',
  },
  {
    id: 'sell-recipe',
    title: 'Sell the recipe',
    text: 'Lose 6 HP to the effort. Gain 70 SALT.',
  },
  {
    id: 'walk-away',
    title: 'Walk away',
    text: 'Some dishes are not meant to be opened. Nothing happens.',
  },
];

export function resolveEventChoice(choiceId) {
  if (choiceId === 'taste-blind') {
    GameState.player.hp = Math.min(GameState.player.maxHp, GameState.player.hp + 14);
    addCardToDeck(randomDraftCard(GameState.rng), false);
  } else if (choiceId === 'sell-recipe') {
    GameState.player.hp = Math.max(1, GameState.player.hp - 6);
    GameState.salt += 70;
    logEvent('The merchant pays in shining SALT.');
  } else {
    logEvent('You leave the covered dish covered.');
  }
  emitChange();
}
