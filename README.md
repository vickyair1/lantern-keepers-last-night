# lantern-keepers-last-night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/vickyair1/lantern-keepers-last-night/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/vickyair1/lantern-keepers-last-night/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lantern Keeper's Last Night** — a complete point-and-click adventure. Old Bram's knee gave out on the tower steps this morning; tonight his apprentice Wren must light the Gull Rock lamp before the mail boat rounds the rock at nine. Find Bram's spectacles so the old keeper can see to hand over his key, fish his dropped flint from the rain barrel, carry the oil up the tower, and strike one good spark — with Miso the cat supervising, for a price of one dried fish.

Three painted rooms (the rock at dusk, the keeper's cottage, the lamp room), an NPC who remembers every deed, story-driven puzzles, dialogue with choices, an inventory of five usable objects, generated sound, and a dawn ending. Everything is drawn and sounded in code: no assets, no network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` in any desktop browser. Mouse: click to walk, talk, take and use; double-click to hurry. Keyboard: arrows/WASD walk, Tab cycles hotspots, Enter interacts, 1–5 picks inventory, Space shows hotspots, H asks Wren for a hint, M toggles sound, Esc pauses.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
