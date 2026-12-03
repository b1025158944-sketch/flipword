// FLIPWORD input: mouse clicks on tiles and buttons, plus keyboard.
// Keys 1-6 flip a tile, H asks for a hint, Enter starts/continues,
// R restarts from the end screen. Every action re-renders through onChange.

import { renderGame } from './render.js';

/** Wire all controls to `game`; `onChange` runs after each action. */
export function attachInput(game, onChange) {
  const after = () => {
    renderGame(game);
    onChange();
  };

  document.getElementById('btn-start').addEventListener('click', () => {
    game.startGame();
    after();
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    game.startGame();
    after();
  });
  document.getElementById('btn-continue').addEventListener('click', () => {
    game.continueAfterBanner();
    after();
  });
  document.getElementById('btn-hint').addEventListener('click', () => {
    game.useHint();
    after();
  });
  document.getElementById('tile-row').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile === null) return;
    game.flipTile(Number(tile.dataset.index));
    after();
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      if (game.flipTile(Number(key) - 1)) after();
      return;
    }
    if (key === 'h') {
      if (game.useHint()) after();
      return;
    }
    if (key === 'enter') {
      if (game.screen === 'title') {
        game.startGame();
        after();
      } else if (game.banner !== null || game.screen === 'over') {
        game.continueAfterBanner();
        after();
      }
      return;
    }
    if (key === 'r' && game.screen === 'over') {
      game.startGame();
      after();
    }
  });
}
