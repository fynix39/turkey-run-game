# turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/fynix39/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/fynix39/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash — The Great Turkey Escape** — a turkey-escape runner, built for the make.fun turkey-run-game bounty. Thanksgiving is coming and the farmer is after you: sprint 1,200 metres through the farmyard, the kitchen and the forest, jump the fences, hay bales and logs, duck the carving knives, dodge the oven, grab the corn — and don't let the farmer catch you.

## How to play

- **Space / ↑ / W / click** — jump
- **↓ / S** — duck (under a high knife)
- **→ / D** — sprint · **← / A** — slow down
- **P / Esc** — pause · **M** — mute · **R** — restart · **Enter** — start

Jump the fences, hay bales, logs and the kitchen oven; duck under a high carving knife or jump a low one — the farmer only throws when the road ahead is clear, so every knife is dodgeable. Corn is +50 points, a knife dodged clean is +25, and reaching the forest gate is +1,000. A hit costs a heart and a stumble — the farmer gains ground while you recover. Lose all 3 hearts, or let the farmer close to arm's reach, and you are caught. Stars: escape (1), half the corn (2), escape with all 3 hearts (3).

Three legs, each faster and tighter than the last: the Farmyard (0–400 m, fences and hay), the Kitchen (400–800 m, ovens join in and the knives come faster), the Forest (800–1,200 m, logs at full speed and the farmer at his closest).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests — the game is plain static files under `game/`.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/makefun-game.ts`.

## Screenshots

The four images in `screenshots/` are real renders of the game's own code, taken in a browser from deterministic scenes (`shots.json`): a mid-run kitchen chase with the farmer close and a knife in the air (the cover), the title screen, a farmyard jump over a fence with corn overhead, and the escape screen with its stars. Each scene plays the real rules forward from a seeded world with an autopilot turkey (`game/src/shots.js`).

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — tuning: legs, obstacles, jump physics, knives, scoring
- `game/src/random.js` — seeded random numbers
- `game/src/world.js` — the deterministic 1,200 m course: obstacles and corn
- `game/src/turkey.js` — the rules: physics, farmer chase, knives, collisions, scoring, autopilot
- `game/src/particles.js` — feathers, sparks and dust
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sound effects (WebAudio, no files)
- `game/src/render.js` — all the drawing: three legs' scenery, turkey, farmer, oven, knives, HUD, screens
- `game/src/shots.js` — deterministic screenshot scenes and the autopilot
- `game/src/main.js` — the game loop and screens
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes the dossier)
- `serve.ts` — a tiny static server for local play
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=jvcw07av&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
