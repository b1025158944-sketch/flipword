// The puzzle solver: FLIPWORD's row is a one-dimensional Lights-Out board.
// Flipping tile i toggles tiles i-1, i and i+1. `wrong[i]` is true when tile i
// still shows the wrong face. solve() returns the smallest set of flips that
// fixes the row, as an array of tile indexes, or null when it cannot be fixed
// (a row scrambled from the solved word is always fixable).

/**
 * Apply a flip at `index` to a boolean array (toggles index and neighbours).
 */
export function applyFlip(state, index) {
  const next = state.slice();
  for (const j of [index - 1, index, index + 1]) {
    if (j >= 0 && j < next.length) next[j] = !next[j];
  }
  return next;
}

/**
 * The minimal flips that clear `wrong`. Tries both choices for the first tile,
 * then each later tile is forced by the one before it. Returns null if neither
 * choice clears the last tile.
 */
export function solveLightsOut(wrong) {
  const n = wrong.length;
  let best = null;
  for (const first of [false, true]) {
    const flips = new Array(n).fill(false);
    flips[0] = first;
    for (let i = 0; i < n - 1; i += 1) {
      const before = i > 0 ? flips[i - 1] : false;
      flips[i + 1] = (wrong[i] !== flips[i]) !== before;
    }
    const lastBefore = n > 1 ? flips[n - 2] : false;
    if (wrong[n - 1] === (flips[n - 1] !== lastBefore)) {
      const picked = flips.map((f, i) => (f ? i : -1)).filter((i) => i >= 0);
      if (best === null || picked.length < best.length) best = picked;
    }
  }
  return best;
}

/** The first flip of the minimal solution: what the hint button shows. */
export function nextHintMove(wrong) {
  const solution = solveLightsOut(wrong);
  return solution === null || solution.length === 0 ? -1 : solution[0];
}
