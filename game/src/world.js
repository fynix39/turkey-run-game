// Gobble Dash — the run's world: obstacles and corn, laid out once from a seed.
// Pure data: no DOM, no rendering. Deterministic for a given seed.
import {
  FINISH_PX, GROUND_Y, LEGS, OBSTACLES, PX_PER_M,
} from './config.js';
import { mulberry32, range, pick } from './random.js';

export function legAtM(m) {
  for (let i = 0; i < LEGS.length; i++) {
    if (m < LEGS[i].toM) return { leg: LEGS[i], index: i };
  }
  return { leg: LEGS[LEGS.length - 1], index: LEGS.length - 1 };
}

export function buildWorld(seed) {
  const rng = mulberry32(seed);
  const obstacles = [];
  const corns = [];
  let x = 900;
  while (x < FINISH_PX - 420) {
    const m = x / PX_PER_M;
    const { leg } = legAtM(m);
    const types = leg.oven
      ? ['fence', 'fence', 'hay', 'log', 'oven', 'oven']
      : ['fence', 'fence', 'hay', 'hay', 'log', 'log'];
    const type = pick(rng, types);
    const def = OBSTACLES[type];
    obstacles.push({ type, x, w: def.w, h: def.h, passed: false, hit: false });
    // Corn: half the time an arc over the obstacle (jump reward), else a ground row.
    if (rng() < 0.55) {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const cx = x - 30 + (i * (def.w + 60)) / (n - 1);
        const cy = GROUND_Y - def.h - 46 - Math.sin((i / (n - 1)) * Math.PI) * 34;
        corns.push({ x: cx, y: cy, taken: false });
      }
    } else if (rng() < 0.6) {
      for (let i = 0; i < 3; i++) {
        corns.push({ x: x + def.w + 34 + i * 32, y: GROUND_Y - 18, taken: false });
      }
    }
    x += def.w + range(rng, leg.gapMin, leg.gapMax);
  }
  return { seed, obstacles, corns, totalCorn: corns.length, finishPx: FINISH_PX };
}
