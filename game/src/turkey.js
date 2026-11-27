// Gobble Dash — the pure rules: turkey physics, farmer chase, knives, corn, scoring.
// No DOM, no rendering, no audio: Node can import this and simulate whole runs.
import {
  BASE_SPEED, CATCH_GAP, CORN_POINTS, DODGE_POINTS, ESCAPE_BONUS, FARMER_MAX_GAP,
  FARMER_START_GAP, FINISH_PX, GRAVITY, GROUND_Y, INVULN_S, JUMP_AIR_S,
  JUMP_VELOCITY, KNIFE_HIGH_Y, KNIFE_LOW_Y, KNIFE_MAX_DELAY, KNIFE_MIN_DELAY,
  KNIFE_MIN_SPAWN_GAP, KNIFE_R, KNIFE_SPEED, LEGS, MAX_HEARTS, PX_PER_M, SLOW_SPEED, SPRINT_SPEED,
  STUMBLE_GAP_LOSS, STUMBLE_SLOW_S, TURKEY_DUCK_H, TURKEY_H, TURKEY_W, TURKEY_X,
  jumpClearance,
} from './config.js';
import { mulberry32, range } from './random.js';
import { buildWorld, legAtM } from './world.js';

export function createGame(seed) {
  return {
    seed,
    rng: mulberry32(seed * 7919 + 13),
    world: buildWorld(seed),
    screen: 'title',
    time: 0,
    distancePx: 0,
    distanceM: 0,
    score: 0,
    speed: BASE_SPEED,
    turkey: {
      y: GROUND_Y, vy: 0, onGround: true, ducking: false,
      hearts: MAX_HEARTS, invuln: 0, stumble: 0, runPhase: 0,
    },
    farmerGap: FARMER_START_GAP,
    knives: [],
    knifeTimer: 4.0,
    knifeCount: 0,
    cornTaken: 0,
    dodges: 0,
    hits: 0,
    legIndex: 0,
    legBanner: null,
    legBannerT: 0,
    message: null,
    messageT: 0,
    result: null,
    muted: false,
  };
}

export function startRun(game) {
  const fresh = createGame(game.seed);
  fresh.screen = 'playing';
  return fresh;
}

export function restartRun(game) {
  const fresh = createGame(game.seed + 1);
  fresh.screen = 'playing';
  return fresh;
}

function turkeyBox(game) {
  const t = game.turkey;
  const h = t.ducking ? TURKEY_DUCK_H : TURKEY_H;
  return { x: TURKEY_X - TURKEY_W / 2 + 5, y: t.y - h, w: TURKEY_W - 10, h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function finishRun(game, screen, reason) {
  game.screen = screen;
  const cornTotal = game.world.totalCorn || 1;
  const stars = screen === 'escaped'
    ? 1 + (game.cornTaken >= cornTotal * 0.5 ? 1 : 0) + (game.turkey.hearts === MAX_HEARTS ? 1 : 0)
    : 0;
  game.result = {
    screen, reason, stars,
    score: game.score, distanceM: Math.floor(game.distanceM),
    cornTaken: game.cornTaken, cornTotal, dodges: game.dodges, hits: game.hits,
    time: Math.round(game.time * 10) / 10,
  };
}

function hitTurkey(game, cause) {
  const t = game.turkey;
  if (t.invuln > 0 || game.screen !== 'playing') return;
  t.hearts -= 1;
  t.invuln = INVULN_S;
  t.stumble = STUMBLE_SLOW_S;
  game.hits += 1;
  game.farmerGap = Math.max(-10, game.farmerGap - STUMBLE_GAP_LOSS);
  game.message = cause === 'knife' ? 'OUCH! KNIFE!' : 'OUCH!';
  game.messageT = 1.1;
  if (t.hearts <= 0) finishRun(game, 'caught', 'hearts');
  else if (game.farmerGap <= CATCH_GAP) finishRun(game, 'caught', 'farmer');
}

// One fixed step of the rules. `input` is { jump, duck, sprint, slow }.
// Returns the list of sound events this step produced.
export function step(game, input, dt) {
  const events = [];
  if (game.screen !== 'playing') return events;
  const t = game.turkey;
  game.time += dt;

  // Leg: speed, banner, farmer pressure.
  const { leg, index } = legAtM(game.distanceM);
  if (index !== game.legIndex) {
    game.legIndex = index;
    game.legBanner = leg.name.toUpperCase();
    game.legBannerT = 2.0;
    events.push('leg');
  }
  let targetSpeed = BASE_SPEED * leg.speedMul;
  if (input.sprint) targetSpeed = SPRINT_SPEED * leg.speedMul;
  if (input.slow) targetSpeed = SLOW_SPEED * leg.speedMul;
  if (t.stumble > 0) targetSpeed *= 0.45;
  game.speed = targetSpeed;

  // Turkey vertical physics.
  if (input.jump && t.onGround) {
    t.vy = JUMP_VELOCITY;
    t.onGround = false;
    t.ducking = false;
    events.push('jump');
  }
  t.ducking = Boolean(input.duck) && t.onGround;
  if (!t.onGround) {
    // Exact constant-acceleration update: y += vy*dt + 0.5*g*dt^2, so the
    // arc matches the continuous parabola the jump windows are computed from.
    t.y += t.vy * dt + 0.5 * GRAVITY * dt * dt;
    t.vy += GRAVITY * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.onGround = true;
    }
  }
  t.runPhase += (game.speed / 300) * dt * 11;
  if (t.invuln > 0) t.invuln -= dt;
  if (t.stumble > 0) t.stumble -= dt;

  // Scroll the world.
  game.distancePx += game.speed * dt;
  game.distanceM = game.distancePx / PX_PER_M;

  // The farmer: gains on every stumble, drifts back while the turkey runs clean.
  // Inside his reach (CATCH_GAP) the run is over.
  if (game.farmerGap <= CATCH_GAP) {
    finishRun(game, 'caught', 'farmer');
    events.push('caught');
    return events;
  }
  const pressure = [0, 4, 8][game.legIndex];
  game.farmerGap = Math.min(FARMER_MAX_GAP, game.farmerGap + (18 - pressure) * dt);

  // The farmer throws carving knives — but only when the road ahead is clear.
  // A knife on top of an obstacle would be an unfair combo the turkey cannot
  // answer, so he waits half a second and tries again.
  game.knifeTimer -= dt;
  if (game.knifeTimer <= 0) {
    let clear = true;
    for (const o of game.world.obstacles) {
      const d = (o.x - game.distancePx + TURKEY_X) - (TURKEY_X + TURKEY_W / 2);
      if (d > -10 && d < 420) { clear = false; break; }
    }
    if (!clear) {
      game.knifeTimer = 0.5;
    } else {
      const high = game.rng() < 0.5;
      game.knives.push({
        x: TURKEY_X - Math.max(game.farmerGap, KNIFE_MIN_SPAWN_GAP) + 12,
        y: high ? KNIFE_HIGH_Y : KNIFE_LOW_Y,
        high, spin: 0, counted: false,
      });
      game.knifeCount += 1;
      game.knifeTimer = range(game.rng, KNIFE_MIN_DELAY, KNIFE_MAX_DELAY) * leg.knifeMul;
      events.push('throw');
    }
  }

  // Knives fly, spin, and either hit or get dodged.
  const box = turkeyBox(game);
  for (const k of game.knives) {
    k.x += KNIFE_SPEED * dt;
    k.spin += dt * 11;
    if (k.x > TURKEY_X + 280) {
      k.gone = true;
      continue;
    }
    if (!k.counted && k.x > TURKEY_X + 34) {
      k.counted = true;
      if (t.invuln <= 0) {
        game.dodges += 1;
        game.score += DODGE_POINTS;
        events.push('dodge');
      }
    }
    if (t.invuln <= 0) {
      const cx = Math.max(box.x, Math.min(k.x, box.x + box.w));
      const cy = Math.max(box.y, Math.min(k.y, box.y + box.h));
      const dx = k.x - cx;
      const dy = k.y - cy;
      if (dx * dx + dy * dy < KNIFE_R * KNIFE_R) {
        k.gone = true;
        hitTurkey(game, 'knife');
        events.push('hit');
        if (game.screen !== 'playing') return events;
      }
    }
  }
  game.knives = game.knives.filter((k) => !k.gone);

  // Obstacles: collision with a 4px forgiveness shrink.
  const relX = game.distancePx;
  for (const o of game.world.obstacles) {
    const sx = o.x - relX + TURKEY_X;
    if (sx + o.w < TURKEY_X - 80 || sx > TURKEY_X + 320) continue;
    if (sx + o.w < TURKEY_X - TURKEY_W / 2) {
      if (!o.passed) o.passed = true;
      continue;
    }
    const ob = { x: sx + 4, y: GROUND_Y - o.h, w: o.w - 8, h: o.h };
    if (t.invuln <= 0 && overlaps(box, ob)) {
      o.hit = true;
      hitTurkey(game, o.type);
      events.push('hit');
      if (game.screen !== 'playing') return events;
    }
  }

  // Corn: a generous pickup box.
  for (const c of game.world.corns) {
    if (c.taken) continue;
    const sx = c.x - relX + TURKEY_X;
    if (sx < TURKEY_X - 90 || sx > TURKEY_X + 90) continue;
    const cb = { x: sx - 13, y: c.y - 13, w: 26, h: 26 };
    if (overlaps(box, cb)) {
      c.taken = true;
      game.cornTaken += 1;
      game.score += CORN_POINTS;
      events.push('corn');
    }
  }

  // Score follows the run; win at the forest gate.
  game.score = Math.floor(game.distanceM) + game.cornTaken * CORN_POINTS + game.dodges * DODGE_POINTS;
  if (game.legBannerT > 0) game.legBannerT -= dt;
  if (game.messageT > 0) game.messageT -= dt;
  if (game.distancePx >= FINISH_PX) {
    game.score += ESCAPE_BONUS;
    finishRun(game, 'escaped', 'gate');
    events.push('escaped');
  }
  return events;
}

// The autopilot: plays the real rules. Jumps obstacles and knives with a
// width-aware takeoff window (air distance minus obstacle span, minus margin),
// ducks a high knife only when no obstacle is near.
export function autopilotInput(game) {
  const input = { jump: false, duck: false, sprint: false, slow: false };
  if (game.screen !== 'playing') return input;
  const t = game.turkey;
  const relX = game.distancePx;

  let nearObstacle = null;
  let nearD = Infinity;
  for (const o of game.world.obstacles) {
    const sx = o.x - relX + TURKEY_X;
    const d = sx - (TURKEY_X + TURKEY_W / 2);
    if (d < -10 || d > 320) continue;
    if (d < nearD) {
      nearD = d;
      nearObstacle = o;
    }
  }
  // Knives approach from the left (negative d): the most urgent is the one
  // closest to the turkey, i.e. the LARGEST d still left of it.
  let nearKnife = null;
  let nearK = -Infinity;
  for (const k of game.knives) {
    const d = k.x - TURKEY_X;
    if (d < -300 || d > 40) continue;
    if (d > nearK) {
      nearK = d;
      nearKnife = k;
    }
  }

  // Obstacle jump first: it is the only move that must land past the obstacle.
  // Take off a little before the latest safe moment: the turkey is airborne
  // sooner, which leaves margin for a knife arriving mid-jump.
  if (nearObstacle && t.onGround) {
    const maxSafe = jumpClearance(game.speed, nearObstacle.w, nearObstacle.h);
    if (nearD <= Math.max(30, maxSafe - 25)) {
      input.jump = true;
      return input;
    }
  }
  // No jump due: handle the knife. Ducking a high knife is always safe (a
  // jump overrides the duck), so it is allowed even near an obstacle. A low
  // knife is jumped over in three cases: no obstacle near (a clean landing),
  // the obstacle is inside its own jump window (take off now for the obstacle
  // — the jump clears the knife too), or the obstacle is far enough that the
  // jump lands clear of it with room to take off again. Between the window
  // and the clear landing, jumping would land on the obstacle, so the turkey
  // takes the knife hit and jumps the obstacle cleanly afterwards.
  if (nearKnife) {
    if (nearKnife.high) {
      if (nearK > -230) input.duck = true;
    } else if (t.onGround && nearK > -175) {
      const airDist = game.speed * JUMP_AIR_S;
      if (!nearObstacle) {
        input.jump = true;
      } else {
        const maxSafe = jumpClearance(game.speed, nearObstacle.w, nearObstacle.h);
        if (nearD <= maxSafe || nearD > airDist + 60) input.jump = true;
      }
    }
  }
  return input;
}
