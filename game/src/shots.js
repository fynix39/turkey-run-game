// Gobble Dash — deterministic scenes for screenshots: the autopilot plays the
// real rules forward a fixed number of steps, then the frame is frozen.
// ?shot=start|cover|play|end & seed=N picks the scene.
import { GROUND_Y, KNIFE_HIGH_Y } from './config.js';
import { autopilotInput, createGame, step } from './turkey.js';

const DT = 1 / 60;

export function runAutopilot(seed, maxTicks = 60 * 400) {
  let game = createGame(seed);
  game.screen = 'playing';
  let ticks = 0;
  while (game.screen === 'playing' && ticks < maxTicks) {
    const events = step(game, autopilotInput(game), DT);
    void events;
    ticks += 1;
  }
  return { game, ticks };
}

function advanceUntil(game, predicate, maxTicks = 60 * 400) {
  let ticks = 0;
  while (game.screen === 'playing' && ticks < maxTicks && !predicate(game)) {
    step(game, autopilotInput(game), DT);
    ticks += 1;
  }
  return ticks;
}

export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name === 'start') {
    game.screen = 'title';
    game.time = 1.2;
    return game;
  }
  game.screen = 'playing';
  if (name === 'cover') {
    // Mid-run in the Kitchen leg: farmer breathing down the turkey's neck,
    // a carving knife in the air, an oven ahead.
    advanceUntil(game, (g) => g.distanceM >= 500);
    game.farmerGap = 95;
    // The knife hangs in open sky between the turkey and the oven: knives
    // are drawn before the farmer, so staging it at the farmer's position
    // would hide it behind him.
    game.knives.push({
      x: 470, y: KNIFE_HIGH_Y, high: true, spin: 0.7, counted: false,
    });
    game.time += 0.4;
    return game;
  }
  if (name === 'play') {
    // Farmyard: freeze the turkey near the top of a jump over a fence, corn
    // overhead. Freezing at the first airborne tick would catch it only a
    // few pixels off the ground, which reads as standing still.
    advanceUntil(game, (g) => !g.turkey.onGround && g.turkey.y < GROUND_Y - 100 && g.distanceM > 100);
    return game;
  }
  if (name === 'end') {
    // A full autopilot escape: the ESCAPED screen with its stars.
    const { game: done } = runAutopilot(seed);
    return done;
  }
  game.screen = 'title';
  return game;
}

export const SHOT_NAMES = ['start', 'cover', 'play', 'end'];
