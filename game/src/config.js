// Gobble Dash — tuning and stage table. One job: every number the rules use.
// Canvas 1280x720, side view, the turkey runs right and the world scrolls left.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;
export const TURKEY_X = 300;
export const TURKEY_W = 46;
export const TURKEY_H = 58;
export const TURKEY_DUCK_H = 34;
export const GRAVITY = 2300;
export const JUMP_VELOCITY = -880;
export const PX_PER_M = 12;
export const FINISH_M = 1200;
export const FINISH_PX = FINISH_M * PX_PER_M;
export const BASE_SPEED = 300;
export const SPRINT_SPEED = 365;
export const SLOW_SPEED = 225;
export const MAX_HEARTS = 3;
export const FARMER_START_GAP = 300;
export const FARMER_MAX_GAP = 340;
export const STUMBLE_GAP_LOSS = 150;
export const INVULN_S = 1.5;
export const STUMBLE_SLOW_S = 0.9;
export const CORN_POINTS = 50;
export const DODGE_POINTS = 25;
export const ESCAPE_BONUS = 1000;
export const KNIFE_SPEED = 470;
export const KNIFE_MIN_DELAY = 4.0;
export const KNIFE_MAX_DELAY = 6.0;
export const KNIFE_HIGH_Y = GROUND_Y - 48;
export const KNIFE_LOW_Y = GROUND_Y - 14;
export const KNIFE_R = 11;
export const KNIFE_MIN_SPAWN_GAP = 240;
export const CATCH_GAP = 30;

// Legs of the run: farmyard, kitchen, forest. Speed and density rise per leg.
export const LEGS = [
  { name: 'Farmyard', fromM: 0, toM: 400, speedMul: 1.0, gapMin: 380, gapMax: 560, oven: false, knifeMul: 1.0 },
  { name: 'Kitchen', fromM: 400, toM: 800, speedMul: 1.12, gapMin: 350, gapMax: 500, oven: true, knifeMul: 0.8 },
  { name: 'Forest', fromM: 800, toM: 1200, speedMul: 1.25, gapMin: 340, gapMax: 480, oven: false, knifeMul: 0.7 },
];

export const OBSTACLES = {
  fence: { w: 26, h: 62 },
  hay: { w: 64, h: 60 },
  log: { w: 74, h: 44 },
  oven: { w: 76, h: 76 },
};

// Air time of a full jump in seconds (2 * |vy| / g).
export const JUMP_AIR_S = (2 * Math.abs(JUMP_VELOCITY)) / GRAVITY;

// Latest takeoff distance (px ahead of the turkey's front) that still clears
// an obstacle of width w and height h at the given speed: the jump must both
// land past the obstacle (air distance minus its span) and stay above its top
// while the turkey's body crosses the back edge (falling side of the arc).
export function jumpClearance(speed, w, h) {
  const v = Math.abs(JUMP_VELOCITY);
  const disc = v * v - 2 * GRAVITY * h;
  if (disc < 0) return 0;
  const tFall = (v + Math.sqrt(disc)) / GRAVITY;
  const airDist = speed * JUMP_AIR_S;
  return Math.min(airDist - (w + TURKEY_W) - 6, speed * tFall - (w + TURKEY_W));
}
