// FLIPWORD renderer: draws the game state into the page's DOM.
// Every screen (title, play, over) is plain HTML in index.html; this file
// only shows the right one and fills in the numbers, tiles and messages.

import { flipLetter } from './words.js';

const $ = (id) => document.getElementById(id);

function showScreen(name) {
  for (const screen of ['title', 'play', 'over']) {
    $(`screen-${screen}`).hidden = screen !== name;
  }
  $('hud').hidden = name !== 'play';
}

/** Rebuild the tile buttons for the current round's word. */
function renderTiles(game) {
  const row = $('tile-row');
  row.replaceChildren();
  const matches = game.matches();
  game.tiles.forEach((tile, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `tile ${matches[i] ? 'match' : 'miss'}`;
    if (game.hintTile === i) button.classList.add('hint-glow');
    button.dataset.index = String(i);
    button.setAttribute('aria-label', `Tile ${i + 1}, shows ${tile.pair[tile.face]}, flips to ${flipLetter(tile.pair[tile.face])}`);
    const key = document.createElement('span');
    key.className = 'key-hint';
    key.textContent = String(i + 1);
    const face = document.createElement('span');
    face.className = 'face';
    face.textContent = tile.pair[tile.face];
    const side = document.createElement('span');
    side.className = 'flip-side';
    side.textContent = `flips to ${flipLetter(tile.pair[tile.face])}`;
    button.append(key, face, side);
    row.append(button);
  });
}

function renderHud(game) {
  $('hud-round').textContent = `${game.round}/6`;
  $('hud-score').textContent = String(game.score);
  $('hud-lives').textContent = '♥'.repeat(game.lives) + '♡'.repeat(3 - game.lives);
  $('hud-time').textContent = String(game.timeLeft);
}

function renderPlay(game) {
  $('target-word').textContent = game.word;
  renderTiles(game);
  $('flips-used').textContent = String(game.flipsUsed);
  $('flips-limit').textContent = String(game.flipLimit);
  $('flips-par').textContent = String(game.par);
  $('btn-hint').disabled = game.banner !== null;
  const feedback = $('feedback');
  feedback.textContent = game.feedback;
  feedback.className = `feedback ${game.feedbackKind}`;
  const log = $('log');
  log.replaceChildren();
  for (const line of game.log) {
    const item = document.createElement('li');
    item.textContent = line;
    log.append(item);
  }
  const banner = $('round-banner');
  if (game.banner !== null) {
    $('banner-text').textContent = game.banner.text;
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }
}

function renderOver(game) {
  $('over-title').textContent = game.won ? '🏆 You win!' : 'Game over';
  $('over-line').textContent = game.overLine();
  $('over-score').textContent = String(game.score);
  $('over-words').textContent = `${game.wordsCleared} / 6`;
  $('over-best-round').textContent = `+${game.bestRoundBonus}`;
  $('over-hints').textContent = String(game.hintsUsed);
  $('over-flips').textContent = String(game.totalFlips);
}

/** Draw the whole game state. Call after every move. */
export function renderGame(game) {
  showScreen(game.screen);
  if (game.bestScore > 0) {
    $('title-best').hidden = false;
    $('title-best-score').textContent = String(game.bestScore);
  }
  if (game.screen === 'play') {
    renderHud(game);
    renderPlay(game);
  } else if (game.screen === 'over') {
    renderOver(game);
  }
}
