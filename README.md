# SIMMER & SLAY — The Midnight Soup Kitchen

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akuntestinger/simmer-and-slay/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akuntestinger/simmer-and-slay/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Cook. Simmer. Serve. Slay the Hollow King.**

A roguelike deckbuilder set in a palace kitchen at midnight. You are the
Midnight Chef; at the top of eight hungry floors waits **The Hollow King**,
who has never been full. Your cards are ingredients — and ingredients do not
attack. They go into the pot.

## The idea

- **Simmer, don't strike.** Ingredient cards enter the simmer pot (4 slots)
  and gain **+2 FLAVOR BURST** every turn they cook. Press **SERVE** to deal
  the whole dish as one devastating hit. Serve early for tempo, or let it
  cook while the enemy's intent ticks closer.
- **Flavor synergy.** Every ingredient has a flavor — Spicy, Fresh, Rich,
  Sour, Umami. Pairs sing together: Spicy+Fresh is *Salsa Verde* (+6),
  Rich+Umami is *Deep Broth* (+8). Three of a kind and four different
  flavors pay even more.
- **Cravings.** Monsters telegraph a craving: *"CRAVES SPICY — Devour 15 if
  ignored."* Serve a dish containing that flavor and the devouring is
  cancelled; ignore it and take the full bite.
- **A real run.** A branching map of eight kitchen floors — battles, an elite
  Sous-Chef, relic pantries, a night market, tasting rooms where cards are
  gilded **Golden**, mystery tastings — ending at the King's table. Draft 1
  of 3 cards after every fight, collect 8 rule-bending relics, and build a
  deck of 26 cards against 6 monsters, 1 elite, and 1 boss.
- **Statuses that cook:** Burn (damage over time), Seasoned (+25% FLAVOR
  BURST per stack), Stuffed (weaker attacks), Chilled (blunted next hit).

## Glossary

| Term | Meaning |
|---|---|
| HEAT | Energy — 3 per turn |
| PREP DECK | Draw pile |
| SCRAPS | Discard pile (reshuffled when PREP runs out) |
| CONSUMED | Exhausted cards, gone for the fight |
| LID | Block |
| SALT | Gold, spent at the Night Market |
| FLAVOR BURST | Damage dealt by a served dish |

## Controls

Keyboard + mouse, desktop browser, no network needed.

- **Click a card** or press **1–7** to play it
- **Space** — SERVE the dish
- **E** — end turn (hand is discarded, the enemy acts, the pot simmers)
- **M** — kitchen map · **D** — view your deck · **Esc** — close overlay

Runs are seeded and saved to localStorage, so a run survives a closed tab.

## Running it

Open `game/index.html` through any static file server (ES modules need
`http://`, not `file://`), e.g. `python3 -m http.server` in this folder,
then visit the `game/` path. Everything is hand-drawn inline SVG and CSS —
no image files, no fonts, no network requests.

Deterministic showcase states: `game/index.html?shot=combat|map|reward|boss&seed=7`.

## Layout

- `game/index.html`, `game/style.css` — shell and the cream/tomato/basil look
- `game/src/data-cards.js` — `CARD_LIBRARY` (26 cards), flavors, synergy pairs
- `game/src/data-enemies.js` — `ENEMY_LIBRARY` (6 monsters, elite, boss), cravings
- `game/src/data-relics.js` — `RELIC_LIBRARY` (8 heirlooms)
- `game/src/combat.js` — simmer queue, `serveDish`, `calculateFlavorSynergy`, intents
- `game/src/kitchen-map.js` — `generateKitchenMap`, room types
- `game/src/rewards.js` — drafts, market, Golden upgrades, relic hooks
- `game/src/state.js` — `GameState`, seeded runs, save/load
- `game/src/render.js`, `game/src/art.js` — screens and hand-drawn SVG art
- `game/src/input.js`, `game/src/audio.js`, `game/src/rng.js`, `game/src/main.js`
- `main.ts` — packaging entry point (Node 22); `vendor/makefun-game.ts` — kit
- `screenshots/` — 1280×480 captures rendered from the game itself

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
