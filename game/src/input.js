// input.js — mouse and keyboard. Clicks are delegated from the stage;
// every button carries a data-action that main.js dispatches.
// Keyboard: 1-7 play a card, Space SERVE, E end turn, M map, D deck.

import { GameState } from './state.js';
import { getOverlay } from './render.js';

export function bindInput(dispatch) {
  const stage = document.getElementById('stage');
  stage.addEventListener('click', (event) => {
    const overlayEl = event.target.closest('.overlay');
    if (overlayEl && event.target === overlayEl) {
      dispatch('close-overlay', {});
      return;
    }
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    dispatch(button.dataset.action, button.dataset, event);
  });
  document.addEventListener('keydown', (event) => handleKeyboard(event, dispatch));
}

export function handleKeyboard(event, dispatch) {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    dispatch('close-overlay', {});
    return;
  }
  if (key === 'm') {
    dispatch(getOverlay() === 'map' ? 'close-overlay' : 'open-map', {});
    return;
  }
  if (key === 'd') {
    dispatch(getOverlay() === 'deck' ? 'close-overlay' : 'open-deck', {});
    return;
  }
  if (getOverlay()) return;
  if (GameState.screen !== 'combat' || !GameState.combat) return;
  if (key >= '1' && key <= '7') {
    const instance = GameState.combat.hand[Number(key) - 1];
    if (instance) dispatch('play-card', { uid: String(instance.uid) });
  } else if (key === ' ' || key === 'enter') {
    event.preventDefault();
    dispatch('serve', {});
  } else if (key === 'e') {
    dispatch('end-turn', {});
  }
}
