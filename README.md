# flipword

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/b1025158944-sketch/flipword/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/b1025158944-sketch/flipword/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

FLIPWORD is an original browser word game: every letter tile has two faces, and flipping a tile flips its neighbours too. Spell the target word before your flips — or your time — run out.

## The twist

You never flip just one letter. Each tile flips between its two letters (B ⇅ D, F ⇅ T, …), and flipping a tile also flips the tiles beside it — a one-dimensional Lights-Out puzzle wearing a word game's clothes. The word is a little puzzle, not a spelling test: you have to plan the flips so the ripples land where you want them. Green tiles already match the target; amber tiles still need flipping.

## Rules

- Six rounds, one target word each: 4 letters, then 5, then 6.
- Each round has a flip budget (par + 6) and a 60-second timer.
- Clearing a word scores 100 points, plus 20 per unused flip, plus 1 per second left.
- A hint (−20 pts) highlights the solver's next best flip.
- Run out of flips or time and you lose one of 3 lives. Lose all 3 and the game ends.

## Controls

- Mouse: click a tile to flip it, click the buttons for start / hint / continue / play again.
- Keyboard: `1`–`6` flip a tile · `H` hint · `Enter` start / continue · `R` restart.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, just the files under `game/`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=89k0z65b&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
