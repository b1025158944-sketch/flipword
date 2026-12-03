// FLIPWORD bootstrap: build the game, draw it, wire input, run the clock.
// With ?shot=start|play|end the page stages one screenshot scene instead of
// starting the timer, so a headless browser captures a fixed frame.

import { FlipwordGame } from './game.js';
import { renderGame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const game = shot === null ? new FlipwordGame() : stageShot(shot);
window.__flipword = game;

renderGame(game);
attachInput(game, () => {});

if (shot === null) {
  window.setInterval(() => {
    const hadBanner = game.banner !== null;
    const screen = game.screen;
    game.tick();
    if (game.banner !== null || hadBanner || game.screen !== screen) {
      renderGame(game);
    } else {
      document.getElementById('hud-time').textContent = String(game.timeLeft);
    }
  }, 1000);
}
