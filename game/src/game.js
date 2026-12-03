// FLIPWORD game state: rounds, lives, score, timer, flips and hints.
// Pure logic — no DOM here. render.js draws this state; input.js feeds it.

import { flipLetter, pairOf, pickWord } from './words.js';
import { applyFlip, nextHintMove, solveLightsOut } from './solver.js';

export const TOTAL_ROUNDS = 6;
export const START_LIVES = 3;
export const ROUND_SECONDS = 60;
export const HINT_COST = 20;
export const ROUND_BASE_POINTS = 100;
export const UNUSED_FLIP_POINTS = 20;

/** Word length for a round: 4 letters, then 5, then 6. */
export function wordLengthForRound(round) {
  return round <= 2 ? 4 : round <= 4 ? 5 : 6;
}

/** A small seeded random source (mulberry32) for deterministic screenshots. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class FlipwordGame {
  constructor() {
    this.screen = 'title'; // title | play | over
    this.round = 1;
    this.lives = START_LIVES;
    this.score = 0;
    this.bestScore = 0;
    this.word = '';
    this.tiles = []; // { pair: [a, b], face: 0 | 1 } — face shows pair[face]
    this.flipsUsed = 0;
    this.flipLimit = 0;
    this.par = 0;
    this.timeLeft = ROUND_SECONDS;
    this.hintsUsed = 0;
    this.totalFlips = 0;
    this.wordsCleared = 0;
    this.bestRoundBonus = 0;
    this.banner = null; // { text, kind } shown over the play screen
    this.won = false;
    this.feedback = 'Flip a tile to begin.';
    this.feedbackKind = '';
    this.log = [];
    this.hintTile = -1;
    this.lastWord = '';
    this.random = Math.random;
  }

  /** The letters the tiles currently show, as a string. */
  currentSpelling() {
    return this.tiles.map((t) => t.pair[t.face]).join('');
  }

  /** True for each tile whose face matches the target word's letter. */
  matches() {
    return this.tiles.map((t, i) => t.pair[t.face] === this.word[i]);
  }

  /** True for each tile whose face is wrong. */
  wrongFlags() {
    return this.matches().map((m) => !m);
  }

  startGame() {
    this.round = 1;
    this.lives = START_LIVES;
    this.score = 0;
    this.hintsUsed = 0;
    this.totalFlips = 0;
    this.wordsCleared = 0;
    this.bestRoundBonus = 0;
    this.won = false;
    this.banner = null;
    this.log = [];
    this.startRound();
  }

  /** Set up a fresh round: pick a word, build solved tiles, scramble them. */
  startRound() {
    const length = wordLengthForRound(this.round);
    this.word = pickWord(length, this.lastWord, this.random);
    this.lastWord = this.word;
    // Tiles start solved: face 0 shows pair[0], face 1 shows pair[1].
    this.tiles = [...this.word].map((letter) => {
      const pair = pairOf(letter);
      return { pair, face: pair[0] === letter ? 0 : 1 };
    });
    // Scramble by flipping from the solved state, so the round is always
    // solvable: a few more flips than the round number.
    const scrambleCount = 2 + this.round;
    let wrong = this.tiles.map(() => false);
    for (let k = 0; k < scrambleCount; k += 1) {
      const at = Math.floor(this.random() * this.tiles.length);
      wrong = applyFlip(wrong, at);
    }
    if (!wrong.some(Boolean)) wrong = applyFlip(wrong, 0);
    this.tiles.forEach((tile, i) => {
      if (wrong[i]) tile.face = 1 - tile.face;
    });
    const solution = solveLightsOut(wrong);
    this.par = solution === null ? scrambleCount : solution.length;
    this.flipLimit = this.par + 6;
    this.flipsUsed = 0;
    this.timeLeft = ROUND_SECONDS;
    this.banner = null;
    this.hintTile = -1;
    this.screen = 'play';
    this.feedback = `Round ${this.round}: spell ${this.word} — par is ${this.par} flips.`;
    this.feedbackKind = '';
    this.pushLog(`Round ${this.round} — target ${this.word}, ${this.flipLimit} flips allowed.`);
  }

  pushLog(line) {
    this.log.unshift(line);
    if (this.log.length > 3) this.log.length = 3;
  }

  /** Flip tile `index` (and its neighbours). Returns false when not allowed. */
  flipTile(index) {
    if (this.screen !== 'play' || this.banner !== null) return false;
    if (index < 0 || index >= this.tiles.length) return false;
    this.hintTile = -1;
    for (const j of [index - 1, index, index + 1]) {
      if (j >= 0 && j < this.tiles.length) this.tiles[j].face = 1 - this.tiles[j].face;
    }
    this.flipsUsed += 1;
    this.totalFlips += 1;
    const matched = this.matches().filter(Boolean).length;
    const spelling = this.currentSpelling();
    this.pushLog(`Flipped tile ${index + 1} — tiles now read ${spelling}.`);
    if (spelling === this.word) {
      this.clearRound();
      return true;
    }
    if (this.flipsUsed >= this.flipLimit) {
      this.failRound('Out of flips!');
      return true;
    }
    this.feedback = matched === this.tiles.length - 1
      ? `So close — ${matched} of ${this.tiles.length} letters match. One tile to go!`
      : `${matched} of ${this.tiles.length} letters match — ${this.flipLimit - this.flipsUsed} flips left.`;
    this.feedbackKind = matched > 0 ? 'good' : '';
    return true;
  }

  /** The round is solved: score it and show the banner. */
  clearRound() {
    const timeBonus = this.timeLeft;
    const flipBonus = (this.flipLimit - this.flipsUsed) * UNUSED_FLIP_POINTS;
    const gained = ROUND_BASE_POINTS + flipBonus + timeBonus;
    this.score += gained;
    this.bestRoundBonus = Math.max(this.bestRoundBonus, gained);
    this.wordsCleared += 1;
    this.feedback = `✓ ${this.word} spelled! +${gained} points.`;
    this.feedbackKind = 'good';
    this.pushLog(`${this.word} cleared in ${this.flipsUsed} flips (+${gained}).`);
    if (this.round >= TOTAL_ROUNDS) {
      this.endGame(true);
      return;
    }
    this.banner = { text: `${this.word} spelled! +${gained} points`, kind: 'good' };
  }

  /** The round is lost: a life goes, or the game ends. */
  failRound(reason) {
    this.lives -= 1;
    this.feedback = `${reason} The word was ${this.word}.`;
    this.feedbackKind = 'bad';
    this.pushLog(`${reason} Lost a life — ${this.lives} left.`);
    if (this.lives <= 0) {
      this.endGame(false);
      return;
    }
    this.banner = { text: `${reason} The word was ${this.word} — a life lost.`, kind: 'bad' };
  }

  /** One second of the round timer. */
  tick() {
    if (this.screen !== 'play' || this.banner !== null) return;
    this.timeLeft -= 1;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.failRound("Time's up!");
    }
  }

  /** Spend points to highlight the solver's next best flip. */
  useHint() {
    if (this.screen !== 'play' || this.banner !== null) return false;
    const move = nextHintMove(this.wrongFlags());
    if (move < 0) return false;
    this.hintTile = move;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - HINT_COST);
    this.feedback = `Hint: flip tile ${move + 1} next (−${HINT_COST} pts).`;
    this.feedbackKind = '';
    this.pushLog(`Hint used — flip tile ${move + 1}.`);
    return true;
  }

  /** Move on after a round banner: next round, or back to the title. */
  continueAfterBanner() {
    if (this.screen === 'over') {
      this.screen = 'title';
      return;
    }
    if (this.banner === null) return;
    this.banner = null;
    this.round += 1;
    this.startRound();
  }

  endGame(won) {
    this.won = won;
    this.screen = 'over';
    this.banner = null;
    this.bestScore = Math.max(this.bestScore, this.score);
  }

  /** Text for the end screen. */
  overLine() {
    if (this.won) {
      return `You spelled all six words — the tiles are yours. Final score ${this.score}.`;
    }
    return `Out of lives after ${this.wordsCleared} of ${TOTAL_ROUNDS} words. Final score ${this.score}.`;
  }
}
