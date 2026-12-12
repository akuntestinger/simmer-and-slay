// render.js — draws every screen from GameState: title, kitchen map,
// combat (pot, hand, intent), rewards, market, rest, event, endings.
// Pure presentation: buttons carry data-action attributes that input.js
// and main.js interpret.

import { GameState, potCapacity } from './state.js';
import { FLAVORS, effectiveCard } from './data-cards.js';
import { STATUS_INFO } from './data-enemies.js';
import { RELIC_BY_ID } from './data-relics.js';
import { ROOM_TYPES, MAP_FLOORS, availableNodeIds, nodeById } from './kitchen-map.js';
import { flavorBurstDamage, telegraphIntent, canPlayCard, checkEnemyCraving, MAX_HEAT } from './combat.js';
import { drawEnemyArt, drawChefArt, drawPotArt, cardIconSvg } from './art.js';
import { isMuted } from './audio.js';

let overlay = null; // null | 'deck' | 'map' | 'help'
export function setOverlay(value) {
  overlay = value;
}
export function getOverlay() {
  return overlay;
}

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function hpBar(hp, maxHp, cls) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls || ''}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${hp} / ${maxHp} HP</span></div>`;
}

// ------------------------------------------------------------- relic bar
export function renderRelicBar() {
  if (GameState.relics.length === 0) {
    return '<div class="relic-bar empty" title="Relics you find will appear here">no relics yet</div>';
  }
  const shortLabel = { 'silver-tasting-spoon': 'Silver Spoon', 'grandmas-recipe-book': 'Recipe Book' };
  const icons = GameState.relics
    .map((id) => {
      const r = RELIC_BY_ID[id];
      const label = shortLabel[id] || r.name;
      return `<span class="relic-item" title="${esc(r.name)} — ${esc(r.text)}">
        <span class="relic-icon" style="background:${r.color}">${r.glyph}</span>
        <span class="relic-label">${esc(label)}</span>
      </span>`;
    })
    .join('');
  const many = GameState.relics.length > 4 ? ' many' : '';
  return `<div class="relic-bar${many}">${icons}</div>`;
}

function renderMiniMap() {
  if (!GameState.map) return '';
  const current = GameState.currentNodeId !== null ? nodeById(GameState.map, GameState.currentNodeId) : null;
  const dots = [];
  for (let row = 0; row < MAP_FLOORS; row++) {
    const isBoss = row === MAP_FLOORS - 1;
    const done = current ? row < current.row || (row === current.row && current.cleared) : false;
    const here = current && row === current.row && !current.cleared;
    dots.push(
      `<span class="mini-dot ${isBoss ? 'boss' : ''} ${done ? 'done' : ''} ${here ? 'here' : ''}" title="Floor ${row + 1}${isBoss ? ' — The Hollow King' : ''}">${isBoss ? 'K' : row + 1}</span>`
    );
  }
  return `<div class="mini-map" title="Kitchen floors">${dots.join('<span class="mini-link"></span>')}</div>`;
}

export function renderTopBar() {
  const p = GameState.player;
  return `<header class="topbar">
    <div class="logo">SIMMER <span>&amp;</span> SLAY</div>
    <div class="top-stat">${hpBar(p.hp, p.maxHp, 'player-hp')}</div>
    <div class="top-stat salt" title="SALT — spend it at the Night Market">SALT <b>${GameState.salt}</b></div>
    <div class="top-stat floor">FLOOR <b>${Math.min(GameState.floor + 1, MAP_FLOORS)} / ${MAP_FLOORS}</b></div>
    ${renderRelicBar()}
    ${renderMiniMap()}
    <div class="top-buttons">
      <button data-action="open-map" title="View kitchen map (M)">MAP</button>
      <button data-action="open-deck" title="View your PREP DECK (D)">DECK ${GameState.deck.length}</button>
      <button data-action="toggle-sound" title="Toggle sound">${isMuted() ? 'SOUND OFF' : 'SOUND ON'}</button>
    </div>
  </header>`;
}

// ------------------------------------------------------------------ cards
export function renderCard(instance, opts) {
  const options = opts || {};
  const def = effectiveCard(instance);
  const flavor = def.flavor ? FLAVORS[def.flavor] : null;
  const tag = def.flavor
    ? `<span class="card-tag" style="background:${flavor.color}">${def.flavor.toUpperCase()} · ${def.type.toUpperCase()}</span>`
    : `<span class="card-tag action-tag">${def.type.toUpperCase()}</span>`;
  const keyHint = options.keyHint ? `<span class="card-key">${options.keyHint}</span>` : '';
  const price = options.price !== undefined ? `<span class="card-price">${options.price} SALT</span>` : '';
  const disabled = options.disabled ? 'disabled' : '';
  const cls = [
    'card',
    `rarity-${def.rarity}`,
    instance.golden ? 'golden' : '',
    options.big ? 'card-big' : '',
    options.playable === false ? 'unplayable' : '',
    options.selected ? 'selected' : '',
  ].join(' ');
  const action = options.action || 'play-card';
  return `<button class="${cls}" ${disabled} data-action="${action}" data-uid="${instance.uid}"
      ${options.index !== undefined ? `data-index="${options.index}"` : ''}
      ${options.cardId ? `data-card-id="${options.cardId}"` : ''}
      title="${esc(def.name)} — ${esc(def.text)}">
    <span class="card-cost" title="HEAT cost">${def.cost}</span>
    ${keyHint}
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art" style="background:${flavor ? flavor.soft : '#f3ead8'}">${cardIconSvg(def.id)}</span>
    ${tag}
    <span class="card-text">${esc(def.text)}</span>
    ${price}
  </button>`;
}

export function renderHand(combat) {
  const cards = combat.hand
    .map((instance, i) =>
      renderCard(instance, { keyHint: i + 1, playable: canPlayCard(combat, instance) && !combat.over })
    )
    .join('');
  return `<div class="hand">${cards || '<div class="hand-empty">hand empty — end your turn (E)</div>'}</div>`;
}

// -------------------------------------------------------------------- pot
export function renderPot(combat) {
  const capacity = potCapacity();
  const slots = [];
  for (let i = 0; i < capacity; i++) {
    const slot = combat.pot[i];
    if (slot) {
      const def = effectiveCard(slot.instance);
      const flavor = FLAVORS[def.flavor];
      slots.push(`<div class="pot-slot filled" style="border-color:${flavor.color}">
        <span class="slot-dot" style="background:${flavor.color}">${flavor.glyph}</span>
        <span class="slot-name">${esc(def.name)}</span>
        <span class="slot-value">${def.base + slot.simmered}</span>
        ${slot.simmered > 0 ? `<span class="slot-simmer">simmered +${slot.simmered}</span>` : ''}
      </div>`);
    } else {
      slots.push('<div class="pot-slot empty">empty slot</div>');
    }
  }
  const preview = combat.pot.length > 0 ? flavorBurstDamage(combat) : null;
  const craving = checkEnemyCraving(combat);
  const cravingNote =
    craving && combat.pot.length > 0
      ? combat.pot.some((s) => effectiveCard(s.instance).flavor === craving)
        ? `<div class="craving-note good">Dish contains ${craving.toUpperCase()} — SERVE to satisfy the craving!</div>`
        : `<div class="craving-note bad">Craving wants ${craving.toUpperCase()} — not in the pot yet.</div>`
      : '';
  const synergyNote = preview && preview.synergy.labels.length
    ? `<div class="synergy-note">${preview.synergy.labels.join(' · ')}</div>`
    : '<div class="synergy-note dim">Add flavor pairs for synergy bonuses</div>';
  return `<div class="pot-zone">
    <div class="steam"><span></span><span></span><span></span></div>
    ${drawPotArt()}
    <div class="pot-slots">${slots.join('')}</div>
    <div class="pot-preview">
      ${preview
        ? `<div class="burst-preview">SERVE = <b>FLAVOR BURST ${preview.total}</b></div>${synergyNote}`
        : '<div class="burst-preview dim">Pot is empty — play ingredients to start simmering</div>'}
      ${cravingNote}
    </div>
  </div>`;
}

// ------------------------------------------------------------------ enemy
export function renderEnemyIntent(enemy) {
  const intent = enemy.intent;
  if (!intent) return '';
  const kindClass = `intent-${intent.kind}`;
  const flavorChip =
    intent.kind === 'craving'
      ? `<span class="intent-flavor" style="background:${FLAVORS[intent.flavor].color}">${intent.flavor.toUpperCase()}</span>`
      : '';
  return `<div class="intent-bubble ${kindClass}">
    <div class="intent-main">${esc(telegraphIntent(enemy))} ${flavorChip}</div>
    ${intent.kind === 'craving' ? '<div class="intent-sub">Serve a dish with this flavor to cancel the devouring</div>' : ''}
  </div>`;
}

function renderStatusChips(enemy) {
  const chips = Object.entries(enemy.statuses)
    .filter(([, n]) => n > 0)
    .map(([name, n]) => {
      const info = STATUS_INFO[name];
      return `<span class="status-chip" style="background:${info.color}" title="${name}: ${info.blurb}">${name} ${n}</span>`;
    })
    .join('');
  const strength = enemy.strength > 0 ? `<span class="status-chip strength" title="Strength: attacks deal more">Strength +${enemy.strength}</span>` : '';
  const lid = enemy.lid > 0 ? `<span class="status-chip guard" title="Guard: blocks damage">Guard ${enemy.lid}</span>` : '';
  return `<div class="status-row">${chips}${strength}${lid}</div>`;
}

export function floatDamageNumber(floater) {
  return `<div class="floater floater-${floater.kind} floater-${floater.target}">${esc(floater.text)}</div>`;
}

export function animateServe() {
  const pot = document.querySelector('.pot-zone');
  if (pot) {
    pot.classList.remove('serve-anim');
    void pot.offsetWidth;
    pot.classList.add('serve-anim');
  }
}

export function showTooltip(text) {
  const el = document.querySelector('.log-ticker');
  if (el) el.textContent = text;
}

// ----------------------------------------------------------------- combat
function renderCombat() {
  const combat = GameState.combat;
  const enemy = combat.enemy;
  const p = GameState.player;
  const heatPips = Array.from({ length: MAX_HEAT }, (_, i) =>
    `<span class="heat-pip ${i < combat.heat ? 'lit' : ''}"></span>`).join('');
  const floaters = combat.floaters.map(floatDamageNumber).join('');
  combat.floaters = [];
  const lastLog = GameState.log[GameState.log.length - 1] || '';
  const victoryBanner =
    combat.over && combat.result === 'victory'
      ? `<div class="combat-banner victory-banner">
           <div class="banner-title">VICTORY</div>
           <div class="banner-sub">${esc(enemy.name)} is finally full.</div>
           <button class="big-btn" data-action="claim-reward">Claim reward</button>
         </div>`
      : '';
  return `<div class="screen combat-screen">
    ${renderTopBar()}
    <div class="arena">
      <div class="chef-zone">
        ${drawChefArt()}
        <div class="chef-plate">
          <div class="chef-name">The Midnight Chef</div>
          ${hpBar(p.hp, p.maxHp, 'chef-hp')}
          <div class="lid-plate ${p.lid > 0 ? 'active' : ''}" title="LID blocks enemy damage">LID <b>${p.lid}</b></div>
        </div>
      </div>
      ${renderPot(combat)}
      <div class="enemy-zone">
        ${renderEnemyIntent(enemy)}
        <div class="enemy-figure">${drawEnemyArt(enemy)}</div>
        <div class="enemy-plate">
          <div class="enemy-name">${esc(enemy.name)} <span class="enemy-title">${esc(enemy.title)}</span></div>
          ${hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')}
          ${renderStatusChips(enemy)}
        </div>
      </div>
      ${floaters}
      ${victoryBanner}
      <div class="log-ticker">${esc(lastLog)}</div>
    </div>
    <div class="bottombar">
      <div class="heat-counter" title="HEAT — energy for playing cards, refills each turn">
        <div class="heat-label">HEAT</div>
        <div class="heat-number">${combat.heat}<span>/${MAX_HEAT}</span></div>
        <div class="heat-pips">${heatPips}</div>
      </div>
      <div class="pile prep-pile" title="PREP DECK — draw pile">
        <div class="pile-count">${combat.prepDeck.length}</div>
        <div class="pile-label">PREP<br>DECK</div>
      </div>
      ${renderHand(combat)}
      <div class="pile scraps-pile" title="SCRAPS — discard pile (reshuffled when PREP runs out)">
        <div class="pile-count">${combat.scraps.length}</div>
        <div class="pile-label">SCRAPS</div>
        <div class="pile-sub" title="CONSUMED — exhausted cards, gone this fight">CONSUMED ${combat.consumed.length}</div>
      </div>
      <div class="turn-buttons">
        <button class="serve-btn" data-action="serve" ${combat.pot.length === 0 || combat.over ? 'disabled' : ''}
          title="Serve the dish: FLAVOR BURST damage (Space)">SERVE<span>Space</span></button>
        <button class="end-btn" data-action="end-turn" ${combat.over ? 'disabled' : ''}
          title="End turn: hand is discarded, enemy acts, pot simmers (E)">END TURN<span>E</span></button>
      </div>
    </div>
    <div class="controls-hint">Click a card or press 1–7 to play it · Space = SERVE · E = End turn · M = Map · D = Deck</div>
  </div>`;
}

// -------------------------------------------------------------------- map
function mapNodePosition(node) {
  const x = node.colsInRow === 1 ? 50 : 25 + (node.col / (node.colsInRow - 1)) * 50;
  const y = 92 - node.row * (84 / (MAP_FLOORS - 1));
  return { x, y };
}

export function renderMap(overlayMode) {
  const map = GameState.map;
  const available = new Set(availableNodeIds(GameState));
  const paths = [];
  for (const node of map.nodes) {
    const from = mapNodePosition(node);
    for (const edgeId of node.edges) {
      const to = mapNodePosition(nodeById(map, edgeId));
      const walked = node.cleared && nodeById(map, edgeId).visited;
      paths.push(`<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" class="map-path ${walked ? 'walked' : ''}"/>`);
    }
  }
  const nodes = map.nodes
    .map((node) => {
      const pos = mapNodePosition(node);
      const type = ROOM_TYPES[node.type];
      const isAvailable = available.has(node.id) && !overlayMode;
      const isCurrent = GameState.currentNodeId === node.id;
      const cls = [
        'map-node',
        `node-${node.type}`,
        node.cleared ? 'cleared' : '',
        isAvailable ? 'available' : '',
        isCurrent ? 'current' : '',
      ].join(' ');
      return `<button class="${cls}" style="left:${pos.x}%;top:${pos.y}%;--node-color:${type.color}"
        ${isAvailable ? `data-action="enter-room" data-node-id="${node.id}"` : 'disabled'}
        title="${esc(node.name)} — ${type.label}: ${type.blurb}">
        <span class="node-glyph">${type.glyph}</span>
        <span class="node-name">${esc(node.name)}</span>
      </button>`;
    })
    .join('');
  const legend = Object.values(ROOM_TYPES)
    .map((t) => `<div class="legend-row"><span class="legend-dot" style="background:${t.color}">${t.glyph}</span>
      <span><b>${t.label}</b> — ${t.blurb}</span></div>`)
    .join('');
  return `<div class="map-layout">
    <div class="map-side">
      <h2>The Palace Kitchen</h2>
      <p class="map-blurb">Climb eight floors of hungry rooms. At the top table waits
      <b>The Hollow King</b>, who has never been full. Serve him his last supper —
      or become it.</p>
      <div class="legend">${legend}</div>
      <p class="map-hint">${overlayMode ? 'Press M or click outside to return.' : 'Choose a glowing room to enter.'}</p>
    </div>
    <div class="map-board">
      <svg class="map-paths" viewBox="0 0 100 100" preserveAspectRatio="none">${paths.join('')}</svg>
      ${Array.from({ length: MAP_FLOORS }, (_, row) =>
        `<span class="floor-label" style="top:${92 - row * (84 / (MAP_FLOORS - 1))}%">FLOOR ${row + 1}</span>`).join('')}
      ${nodes}
    </div>
  </div>`;
}

function renderMapScreen() {
  return `<div class="screen">${renderTopBar()}${renderMap(false)}</div>`;
}

// ----------------------------------------------------------------- reward
function renderReward() {
  const reward = GameState.reward;
  if (reward.stage === 'relic') {
    const choices = reward.relicOffers
      .map((id) => {
        const r = RELIC_BY_ID[id];
        return `<button class="relic-choice" data-action="choose-relic" data-relic-id="${id}">
          <span class="relic-big" style="background:${r.color}">${r.glyph}</span>
          <span class="relic-choice-name">${esc(r.name)}</span>
          <span class="relic-choice-text">${esc(r.text)}</span>
        </button>`;
      })
      .join('');
    return `<div class="screen">${renderTopBar()}
      <div class="choice-screen">
        <h1 class="choice-title">A relic from the pantry shelf</h1>
        <p class="choice-sub">Choose one heirloom. It bends the rules for the rest of the run.</p>
        <div class="relic-choices">${choices}</div>
      </div></div>`;
  }
  const cards = reward.cardOffers
    .map((id, i) => renderCard({ uid: -1 - i, id, golden: false }, { big: true, action: 'choose-card', index: i, cardId: id }))
    .join('');
  return `<div class="screen">${renderTopBar()}
    <div class="choice-screen">
      <h1 class="choice-title">Victory — the dish is praised</h1>
      <p class="choice-sub">You gained <b>${reward.saltGained} SALT</b>. Draft 1 card into your PREP DECK, or skip for +5 SALT.</p>
      <div class="reward-cards">${cards}</div>
      <button class="big-btn secondary" data-action="skip-reward">Skip draft (+5 SALT)</button>
    </div></div>`;
}

// ------------------------------------------------------- pantry/rest/shop
function renderPantry() {
  const choices = GameState.reward.relicOffers
    .map((id) => {
      const r = RELIC_BY_ID[id];
      return `<button class="relic-choice" data-action="choose-relic" data-relic-id="${id}">
        <span class="relic-big" style="background:${r.color}">${r.glyph}</span>
        <span class="relic-choice-name">${esc(r.name)}</span>
        <span class="relic-choice-text">${esc(r.text)}</span>
      </button>`;
    })
    .join('');
  return `<div class="screen">${renderTopBar()}
    <div class="choice-screen">
      <h1 class="choice-title">The Relic Pantry</h1>
      <p class="choice-sub">Dust, candlelight, and one heirloom with your name on it.</p>
      <div class="relic-choices">${choices}</div>
    </div></div>`;
}

function deckGrid(action, filterFn) {
  const cards = GameState.deck
    .filter(filterFn || (() => true))
    .map((instance) => renderCard(instance, { action }))
    .join('');
  return `<div class="deck-grid">${cards}</div>`;
}

function renderRest() {
  const p = GameState.player;
  const healAmount = Math.round(p.maxHp * 0.3);
  if (GameState.reward && GameState.reward.stage === 'upgrade') {
    return `<div class="screen">${renderTopBar()}
      <div class="choice-screen">
        <h1 class="choice-title">Gild a card</h1>
        <p class="choice-sub">Choose one card to upgrade to <b>Golden</b>: +4 simmer, stronger riders, forever.</p>
        ${deckGrid('upgrade-card', (c) => !c.golden)}
      </div></div>`;
  }
  return `<div class="screen">${renderTopBar()}
    <div class="choice-screen">
      <h1 class="choice-title">The Tasting Room</h1>
      <p class="choice-sub">A quiet corner. Taste, adjust, breathe. HP ${p.hp} / ${p.maxHp}.</p>
      <div class="rest-choices">
        <button class="rest-choice" data-action="rest-heal">
          <span class="rest-choice-name">Taste &amp; Recover</span>
          <span>Heal ${healAmount} HP</span>
        </button>
        <button class="rest-choice" data-action="rest-upgrade">
          <span class="rest-choice-name">Gild a Card</span>
          <span>Upgrade 1 card to Golden</span>
        </button>
      </div>
    </div></div>`;
}

function renderMarket() {
  const shop = GameState.shop;
  if (shop.stage === 'remove') {
    return `<div class="screen">${renderTopBar()}
      <div class="choice-screen">
        <h1 class="choice-title">Compost a card</h1>
        <p class="choice-sub">Pay ${shop.removalPrice} SALT to remove one card from your PREP DECK forever.</p>
        ${deckGrid('remove-card')}
        <button class="big-btn secondary" data-action="market-back">Back to market</button>
      </div></div>`;
  }
  const cards = shop.cards
    .map((offer, i) =>
      renderCard({ uid: -50 - i, id: offer.id, golden: false }, {
        big: true, action: 'buy-card', index: i, price: offer.sold ? 'SOLD' : offer.price,
        disabled: offer.sold || GameState.salt < offer.price,
      })
    )
    .join('');
  const relic = shop.relic
    ? `<button class="relic-choice market-relic" data-action="buy-relic"
        ${shop.relic.sold || GameState.salt < shop.relic.price ? 'disabled' : ''}>
        <span class="relic-big" style="background:${RELIC_BY_ID[shop.relic.id].color}">${RELIC_BY_ID[shop.relic.id].glyph}</span>
        <span class="relic-choice-name">${esc(RELIC_BY_ID[shop.relic.id].name)}</span>
        <span class="relic-choice-text">${esc(RELIC_BY_ID[shop.relic.id].text)}</span>
        <span class="card-price">${shop.relic.sold ? 'SOLD' : shop.relic.price + ' SALT'}</span>
      </button>`
    : '';
  return `<div class="screen">${renderTopBar()}
    <div class="choice-screen">
      <h1 class="choice-title">The Night Market</h1>
      <p class="choice-sub">The salt merchant never sleeps. You hold <b>${GameState.salt} SALT</b>.</p>
      <div class="market-row">${cards}${relic}</div>
      <div class="market-actions">
        <button class="big-btn secondary" data-action="market-remove" ${shop.removalUsed || GameState.salt < shop.removalPrice ? 'disabled' : ''}>
          Compost a card (${shop.removalPrice} SALT)</button>
        <button class="big-btn" data-action="leave-room">Leave market</button>
      </div>
    </div></div>`;
}

function renderEvent() {
  const choices = GameState.event.choices
    .map((c) => `<button class="rest-choice event-choice" data-action="event-choice" data-choice-id="${c.id}">
        <span class="rest-choice-name">${esc(c.title)}</span>
        <span>${esc(c.text)}</span>
      </button>`)
    .join('');
  return `<div class="screen">${renderTopBar()}
    <div class="choice-screen">
      <h1 class="choice-title">A Covered Dish</h1>
      <p class="choice-sub">Something under the silver dome is breathing slowly. Steam curls from the rim.</p>
      <div class="rest-choices">${choices}</div>
    </div></div>`;
}

// ------------------------------------------------------------------ title
function renderTitle(hasSave) {
  return `<div class="screen title-screen">
    <div class="title-left">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER IN ONE MIDNIGHT KITCHEN</div>
      <h1 class="game-title">SIMMER<br><span>&amp;</span> SLAY</h1>
      <div class="title-tagline">Cook. Simmer. Serve. Slay the Hollow King.</div>
      <p class="title-blurb">Your cards are ingredients. They do not attack — they
      <b>simmer</b> in the pot, growing stronger every turn, until you
      <b>SERVE</b> one devastating dish. Feed each monster the flavor it
      <b>craves</b>, or be devoured. Climb eight floors. End the hunger.</p>
      <div class="title-buttons">
        <button class="big-btn" data-action="start-run">Start the run</button>
        ${hasSave ? '<button class="big-btn secondary" data-action="continue-run">Continue saved run</button>' : ''}
        <button class="big-btn secondary" data-action="open-help">How to play</button>
      </div>
      <div class="title-controls">Mouse + keyboard · 1–7 play card · Space SERVE · E end turn · M map · D deck</div>
    </div>
    <div class="title-right">
      <div class="title-pot">${drawPotArt()}
        <div class="title-pot-caption">The pot: 4 slots, +2 per simmer tick</div>
      </div>
      <div class="title-king">${drawEnemyArt({ art: 'king', name: 'The Hollow King', palette: { body: '#4a3b5c', dark: '#2c2138', accent: '#e8b93c' } })}
        <div class="title-king-caption">The Hollow King craves SPICY</div>
      </div>
    </div>
  </div>`;
}

function renderEnding(won) {
  const s = GameState.stats;
  return `<div class="screen ending-screen">
    <h1 class="ending-title ${won ? 'won' : 'lost'}">${won ? 'THE KING IS FULL' : 'THE KITCHEN GOES DARK'}</h1>
    <p class="ending-blurb">${won
      ? 'For the first time in a hundred years, the Hollow King pushes back his chair, sighs, and sleeps. The palace kitchen is yours.'
      : 'The pot cools. Somewhere above, a stomach growls on, unanswered. Another chef will come at midnight.'}</p>
    <div class="ending-stats">
      <div><b>${s.fightsWon}</b><span>fights won</span></div>
      <div><b>${s.dishesServed}</b><span>dishes served</span></div>
      <div><b>${s.cravingsSatisfied}</b><span>cravings satisfied</span></div>
      <div><b>${GameState.deck.length}</b><span>cards in deck</span></div>
      <div><b>${GameState.relics.length}</b><span>relics held</span></div>
      <div><b>${GameState.seed}</b><span>run seed</span></div>
    </div>
    <button class="big-btn" data-action="start-run">Cook again — new run</button>
  </div>`;
}

// ---------------------------------------------------------------- overlays
function renderOverlay() {
  if (!overlay) return '';
  if (overlay === 'deck') {
    const sorted = GameState.deck.slice().sort((a, b) => effectiveCard(a).name.localeCompare(effectiveCard(b).name));
    const cards = sorted.map((instance) => renderCard(instance, { action: 'noop' })).join('');
    return `<div class="overlay" data-action="close-overlay">
      <div class="overlay-panel">
        <h2>Your PREP DECK — ${GameState.deck.length} cards</h2>
        <div class="deck-grid">${cards}</div>
        <button class="big-btn secondary" data-action="close-overlay">Close (D)</button>
      </div></div>`;
  }
  if (overlay === 'map') {
    return `<div class="overlay" data-action="close-overlay">
      <div class="overlay-panel map-panel">${renderMap(true)}
      <button class="big-btn secondary" data-action="close-overlay">Close (M)</button></div></div>`;
  }
  if (overlay === 'help') {
    return `<div class="overlay" data-action="close-overlay">
      <div class="overlay-panel help-panel">
        <h2>How to play</h2>
        <div class="help-columns">
          <div>
            <h3>The pot is your weapon</h3>
            <p>Ingredient cards go into the <b>simmer pot</b> (4 slots) instead of
            attacking. Each turn they simmer: <b>+2 FLAVOR BURST</b> apiece.
            Press <b>SERVE</b> (Space) to deal the whole dish as one hit.
            Serve early for tempo, or let it cook while danger grows.</p>
            <h3>Flavor synergy</h3>
            <p>Pairs like Spicy+Fresh (Salsa Verde) and Rich+Umami (Deep Broth)
            add bonus damage. Three of a kind and four different flavors pay more.</p>
            <h3>Cravings</h3>
            <p>Enemies telegraph a <b>CRAVING</b>: serve a dish containing that
            flavor and their devouring attack is cancelled. Ignore it and take
            the full bite.</p>
          </div>
          <div>
            <h3>Glossary</h3>
            <p><b>HEAT</b> energy (3/turn) · <b>PREP DECK</b> draw pile ·
            <b>SCRAPS</b> discard · <b>CONSUMED</b> exhausted ·
            <b>LID</b> block · <b>SALT</b> gold · <b>FLAVOR BURST</b> dish damage.</p>
            <h3>Statuses</h3>
            <p><b>Burn</b> damage over time · <b>Seasoned</b> +25% burst per stack ·
            <b>Stuffed</b> weaker attacks · <b>Chilled</b> next attack blunted.</p>
            <h3>Controls</h3>
            <p>Click cards, or keys <b>1–7</b>. <b>Space</b> serve, <b>E</b> end turn,
            <b>M</b> map, <b>D</b> deck. Draft cards, gild them Golden, buy relics,
            and climb to the King's table on floor 8.</p>
          </div>
        </div>
        <button class="big-btn" data-action="close-overlay">Back to the kitchen</button>
      </div></div>`;
  }
  return '';
}

// -------------------------------------------------------------------- root
export function renderGame(hasSave) {
  const stage = document.getElementById('stage');
  if (!stage) return;
  let html = '';
  switch (GameState.screen) {
    case 'title': html = renderTitle(hasSave); break;
    case 'map': html = renderMapScreen(); break;
    case 'combat': html = renderCombat(); break;
    case 'reward': html = renderReward(); break;
    case 'pantry': html = renderPantry(); break;
    case 'rest': html = renderRest(); break;
    case 'market': html = renderMarket(); break;
    case 'event': html = renderEvent(); break;
    case 'gameover': html = renderEnding(false); break;
    case 'victory': html = renderEnding(true); break;
    default: html = renderTitle(hasSave);
  }
  stage.innerHTML = html + renderOverlay();
}
