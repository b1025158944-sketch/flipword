// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a seeded random source, so the frame is
// what a short game really looks like and the same seed always gives the same
// frame. The timer never runs in a shot, so the frame does not move.

import { FlipwordGame, seededRandom } from './game.js';
import { solveLightsOut } from './solver.js';

/** Clear the current round by playing the solver's minimal solution. */
function clearRoundWithSolver(game) {
  const solution = solveLightsOut(game.wrongFlags());
  if (solution === null) return false;
  for (const index of solution) game.flipTile(index);
  return game.banner !== null || game.screen === 'over';
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start).
 * Returns the game, ready to render.
 */
export function stageShot(name) {
  const game = new FlipwordGame();
  game.random = seededRandom(20261203);
  if (name !== 'play' && name !== 'end') {
    return game; // title screen, fresh game
  }
  game.startGame();
  if (name === 'end') {
    // Win all six rounds for real, then the end screen shows the result.
    while (game.screen === 'play') {
      if (!clearRoundWithSolver(game)) break;
      if (game.banner !== null) game.continueAfterBanner();
    }
    return game;
  }
  // Play scene: clear the first two rounds, then stop mid-way through round 3
  // with two solver flips played, some tiles green, some amber, and feedback
  // on screen — a round in progress, as a player would see it.
  for (let round = 1; round <= 2; round += 1) {
    clearRoundWithSolver(game);
    if (game.banner !== null) game.continueAfterBanner();
  }
  const solution = solveLightsOut(game.wrongFlags());
  if (solution !== null) {
    game.flipTile(solution[0]);
    if (solution.length > 1) game.flipTile(solution[1]);
  }
  game.timeLeft = 41;
  return game;
}
