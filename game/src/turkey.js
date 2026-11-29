// turkey.js — the player: a very determined turkey.
// Handles running, jumping, crouching (which is also hiding, inside a
// hiding spot), dashing on a stamina meter, slow patches, pickups, and
// taking hits. Movement is shared with the farmer through moveActor.

import { GRAVITY, GROUND_Y, TURKEY, SCORE } from './config.js';
import { inRiver } from './world.js';

// Shared platformer physics: gravity, floor, and solid AABB obstacles
// that can be landed on, bumped into, or bonked from below.
export function moveActor(a, stage, dt) {
  a.blocked = false;
  a.x += a.vx * dt;
  for (const ob of stage.obstacles) {
    if (a.x < ob.x + ob.w && a.x + a.w > ob.x && a.y < ob.y + ob.h && a.y + a.h > ob.y) {
      if (a.vx > 0) a.x = ob.x - a.w;
      else if (a.vx < 0) a.x = ob.x + ob.w;
      a.vx = 0;
      a.blocked = true;
    }
  }
  if (a.x < -220) a.x = -220;
  if (a.x > stage.length - a.w) a.x = stage.length - a.w;

  a.vy += GRAVITY * dt;
  a.y += a.vy * dt;
  a.onGround = false;
  for (const ob of stage.obstacles) {
    if (a.x < ob.x + ob.w && a.x + a.w > ob.x && a.y < ob.y + ob.h && a.y + a.h > ob.y) {
      const fromTop = (a.y + a.h) - ob.y;
      const fromBottom = (ob.y + ob.h) - a.y;
      if (a.vy >= 0 && fromTop < fromBottom) {
        a.y = ob.y - a.h; a.vy = 0; a.onGround = true;
      } else if (a.vy < 0) {
        a.y = ob.y + ob.h; a.vy = 0;
      }
    }
  }
  if (a.y + a.h >= GROUND_Y) {
    a.y = GROUND_Y - a.h;
    a.vy = 0;
    a.onGround = true;
  }
}

export function createTurkey(x) {
  return {
    x, y: GROUND_Y - TURKEY.height, w: TURKEY.width, h: TURKEY.height,
    vx: 0, vy: 0, facing: 1, onGround: true, blocked: false,
    crouching: false, hidden: false, wasHidden: false,
    dashT: 0, stamina: TURKEY.staminaMax,
    invuln: 0, runPhase: 0, hurtFlash: 0,
    coyoteT: 0, jumpBufT: 0, jumpCut: false,   // jump-feel timers (fix: buffering/coyote/variable height)
    gobbleCd: 0,                               // seconds until the next allowed gobble
    flushT: 0,                                 // >0 after being flushed out: cannot hide or dash
    squashT: 0,                                // landing squash animation timer
  };
}

export function turkeyHeight(t) {
  return t.crouching ? TURKEY.crouchHeight : TURKEY.height;
}

// Is the turkey's centre inside any of the stage's hiding spots?
export function insideHideSpot(stage, t) {
  const cx = t.x + t.w / 2;
  return stage.hideSpots.find((s) => cx >= s.x && cx <= s.x + s.w) || null;
}

export function inSlowPatch(stage, t) {
  const cx = t.x + t.w / 2;
  return stage.slowPatches.some((s) => cx >= s.x && cx <= s.x + s.w);
}

export function updateTurkey(g, dt) {
  const t = g.turkey;
  const input = g.input;
  const stage = g.stage;

  t.invuln = Math.max(0, t.invuln - dt);
  t.hurtFlash = Math.max(0, t.hurtFlash - dt);
  t.gobbleCd = Math.max(0, t.gobbleCd - dt);
  t.flushT = Math.max(0, t.flushT - dt);
  t.squashT = Math.max(0, t.squashT - dt);
  t.jumpBufT = Math.max(0, t.jumpBufT - dt);
  if (t.onGround) t.coyoteT = 0.1; else t.coyoteT = Math.max(0, t.coyoteT - dt);

  // Crouching swaps the hitbox to the shorter crouch height.
  const wantCrouch = input.crouch && t.onGround;
  if (wantCrouch !== t.crouching) {
    t.crouching = wantCrouch;
    const newH = turkeyHeight(t);
    t.y += t.h - newH;
    t.h = newH;
  }

  // Hiding: crouched, on the ground, inside a hiding spot — and not in
  // the stunned seconds after the farmer has flushed you out of one.
  t.hidden = t.crouching && t.onGround && t.flushT <= 0 && !!insideHideSpot(stage, t);
  if (t.hidden && !t.wasHidden) {
    g.sound.hiddenChime();
    g.particles.popup(t.x + t.w / 2, t.y - 14, 'Hidden!', '#b7f0a8');
  }
  t.wasHidden = t.hidden;

  // Horizontal movement.
  let dir = 0;
  if (input.left) dir -= 1;
  if (input.right) dir += 1;
  if (dir !== 0) t.facing = dir;

  const slowed = t.onGround && inSlowPatch(stage, t) ? 0.55 : 1;
  // Wading the stage-2 river (on the riverbed, not up on a log) is the
  // slowest ground in the game — the logs exist for a reason. Splashes
  // sell it and warn the player they are losing time.
  const wading = t.onGround && inRiver(stage, t) && (t.y + t.h) >= GROUND_Y - 2;
  if (wading && Math.abs(t.vx) > 30 && Math.random() < 0.3) {
    g.particles.dust(t.x + t.w / 2, t.y + t.h, 1);
  }
  let top = (t.crouching ? TURKEY.walkSpeed : TURKEY.runSpeed) * slowed * (wading ? 0.38 : 1);

  // Dash: a burst in the facing direction, paid from the stamina meter.
  // Locked briefly after being flushed out of a hiding spot.
  if (input.wasPressed('ShiftLeft', 'ShiftRight') && t.dashT <= 0 &&
      t.stamina >= TURKEY.dashCost && !t.crouching && t.flushT <= 0) {
    t.dashT = TURKEY.dashTime;
    t.stamina -= TURKEY.dashCost;
    g.sound.dashWhoosh();
    g.particles.dust(t.x + t.w / 2, t.y + t.h, 7);
  }
  if (t.dashT > 0) {
    t.dashT -= dt;
    top = TURKEY.dashSpeed;
    if (Math.random() < 0.5) g.particles.dust(t.x + t.w / 2, t.y + t.h, 1);
  } else {
    t.stamina = Math.min(TURKEY.staminaMax, t.stamina + TURKEY.staminaRegen * dt);
  }

  // Horizontal movement with weight: velocity ramps toward the target
  // instead of snapping, snappier while dashing, softer in the air.
  let targetVx = dir * top;
  if (dir === 0 && t.dashT > 0) targetVx = t.facing * TURKEY.dashSpeed;
  const accel = t.dashT > 0 ? 4200 : t.onGround ? 2000 : 1250;
  const decel = t.onGround ? 2400 : 500;
  const rate = (Math.abs(targetVx) > Math.abs(t.vx) ? accel : decel) * dt;
  t.vx += Math.max(-rate, Math.min(rate, targetVx - t.vx));

  // Jumping with feel: a press just before landing still counts (buffer),
  // a press just after leaving a ledge still counts (coyote time), and
  // letting go of jump early cuts the rise short (variable height).
  if (input.jumpPressed()) t.jumpBufT = 0.12;
  if (t.jumpBufT > 0 && (t.onGround || t.coyoteT > 0) && !t.crouching) {
    t.jumpBufT = 0;
    t.coyoteT = 0;
    t.vy = -TURKEY.jumpVelocity;
    t.onGround = false;
    t.jumpCut = false;
    g.sound.jump();
    g.particles.dust(t.x + t.w / 2, t.y + t.h, 4);
  }
  const jumpHeld = input.held.has('ArrowUp') || input.held.has('KeyW') || input.held.has('Space');
  if (!jumpHeld && !t.jumpCut && t.vy < -190) {
    t.vy *= 0.45;
    t.jumpCut = true;
  }

  const wasGround = t.onGround;
  const fallSpeed = t.vy;
  moveActor(t, stage, dt);
  // Landing: a squash and a puff of dust, scaled by how hard we came down.
  if (!wasGround && t.onGround && fallSpeed > 260) {
    t.squashT = 0.13;
    g.particles.dust(t.x + t.w / 2, t.y + t.h, fallSpeed > 620 ? 9 : 5);
  }
  if (Math.abs(t.vx) > 10 && t.onGround) t.runPhase += dt * Math.abs(t.vx) * 0.055;
  if (t.blocked && dir !== 0) t.vx = 0;

  // Gobble taunt: +25 and real risk. A one-second cooldown stops it
  // being farmed, and gobbling from inside a hiding spot is suicide —
  // the noise gives you away completely (full alert, chase, last-seen).
  if (input.wasPressed('KeyG') && t.gobbleCd <= 0) {
    t.gobbleCd = 1.0;
    g.sound.gobble();
    g.score += 25;
    g.particles.popup(t.x + t.w / 2, t.y - 16, 'Gobble gobble! +25', '#ffd23e');
    const f = g.farmer;
    if (t.hidden) {
      t.hidden = false;
      t.flushT = Math.max(t.flushT, 0.5);
      f.alert = 1;
      f.mode = 'chase';
      f.modeT = 0;
      f.lastSeenX = t.x;
      g.sound.spotted();
      g.particles.popup(t.x + t.w / 2, t.y - 40, 'Too loud! He heard that!', '#ff8a7a');
    } else if (Math.abs((f.x + f.w / 2) - (t.x + t.w / 2)) < 430) {
      f.alert = Math.max(f.alert, 0.75);
      f.lastSeenX = t.x;
    }
  }

  collectPickups(g);
}

function collectPickups(g) {
  const t = g.turkey;
  for (const p of g.stage.pickups) {
    if (p.taken) continue;
    if (Math.abs(p.x - (t.x + t.w / 2)) < 40 && Math.abs(p.y - (t.y + t.h / 2)) < 52) {
      p.taken = true;
      if (p.kind === 'corn') {
        g.cornEaten += 1;
        g.score += SCORE.corn;
        t.stamina = Math.min(TURKEY.staminaMax, t.stamina + SCORE.cornStamina);
        g.particles.popup(p.x, p.y - 18, `+${SCORE.corn}`, '#ffd23e');
      } else {
        g.score += SCORE.pie;
        if (g.hearts < TURKEY.startHearts) g.hearts += 1;
        g.particles.popup(p.x, p.y - 18, 'Pie! +1 heart', '#ff9fb2');
      }
      g.sound.pickup();
      g.particles.spark(p.x, p.y, 7);
    }
  }
}

// One hit: a knife, a flame jet, or the farmer's hands. Costs a heart,
// knocks the turkey back, bursts feathers, and grants mercy invulnerability.
// Losing the last heart ends the run as caught/cooked.
export function hurtTurkey(g, cause) {
  const t = g.turkey;
  if (t.invuln > 0 || g.state !== 'playing') return;
  g.hearts -= 1;
  t.invuln = TURKEY.invulnerableTime;
  t.hurtFlash = 0.35;
  t.vy = -330;
  t.vx = (t.x < g.farmer.x ? -1 : 1) * 190;
  g.shake = 0.35;
  g.sound.squawk();
  g.particles.feathers(t.x + t.w / 2, t.y + t.h / 2, 14);
  if (cause === 'caught') {
    // The farmer grabs a handful of tail feathers and loses his grip:
    // he stumbles back, which is what makes a narrow escape fair.
    g.farmer.x -= 250;
    g.farmer.alert = 0.2;
    g.farmer.mode = 'search';
    g.farmer.modeT = 0;
    g.farmer.lastSeenX = t.x;
    g.particles.popup(t.x + t.w / 2, t.y - 20, 'He grabbed my tail!', '#ff8a7a');
  }
  if (g.hearts <= 0) g.endRun(false, cause);
}
