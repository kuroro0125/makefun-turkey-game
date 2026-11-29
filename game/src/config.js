// config.js — every tuning number for Gobble & Go in one place.
// The turkey, the farmer and the hazards all read their speeds, sizes and
// timings from here so the chase can be rebalanced without hunting through
// the gameplay files.

export const VIEW_W = 960;          // canvas width in CSS pixels
export const VIEW_H = 540;          // canvas height in CSS pixels
export const ZOOM = 1.3;            // world camera zoom: actors read bigger
export const WORLD_VIEW_W = VIEW_W / ZOOM; // world pixels visible across
export const GROUND_Y = 452;        // y of the floor the actors run on
export const GRAVITY = 1700;        // px per second squared

export const TURKEY = {
  width: 46,
  height: 54,
  crouchHeight: 34,
  walkSpeed: 128,                   // sneaking pace while crouched
  runSpeed: 238,                    // normal top speed on foot
  dashSpeed: 392,                   // burst speed while dashing
  dashTime: 0.34,                   // seconds one dash lasts
  dashCost: 34,                     // stamina spent per dash
  staminaMax: 100,
  staminaRegen: 20,                 // per second, while not dashing
  jumpVelocity: 660,
  startHearts: 3,
  invulnerableTime: 1.7,            // mercy seconds after a hit
};

export const FARMER = {
  width: 44,
  height: 78,
  patrolSpeed: 86,
  searchSpeed: 132,
  chaseSpeed: 252,                  // a hair faster than the turkey's run:
                                    // standing still and running in a straight
                                    // line both lose, dashing and hiding win
  giveUpTime: 2.6,                  // seconds without sight before searching
  searchTime: 3.4,                  // seconds spent poking around a last-seen spot
  sightRange: 360,                  // how far he can spot the turkey
  sightBuildTime: 0.38,             // seconds of exposure to raise the alarm
  knifeCooldown: 2.3,               // seconds between thrown carving knives
  knifeMinRange: 170,
  knifeMaxRange: 460,
  catchRange: 42,
};

export const KNIFE = {
  gravity: 980,
  speed: 520,
  spinRate: 11,                     // radians per second of tumble
  nearMissRadius: 52,
  nearMissScore: 25,
};

export const SCORE = {
  perPixel: 0.06,                   // distance trickle while a run lasts
  corn: 50,
  cornStamina: 26,
  pie: 300,
  stageClear: 500,
  escapeBonus: 1000,
  decoyFool: 150,                   // the farmer pounces on a feather decoy
};

export const STAGE_COUNT = 3;

// Autumn palette shared by every scene so the farm, orchard and kitchen
// read as one Thanksgiving world.
export const PALETTE = {
  skyDawnTop: '#f7b267', skyDawnBottom: '#f4845f',
  skyDuskTop: '#7b4b94', skyDuskBottom: '#e2703a',
  cream: '#fff3d6', crust: '#8a4b2a', bark: '#5d3a1a',
  leafRed: '#c0392b', leafOrange: '#e67e22', leafGold: '#f1c40f',
  hay: '#e8b93e', mud: '#6b4226', pumpkin: '#e07b26',
};
