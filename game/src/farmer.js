// farmer.js — Farmer Bramble, the antagonist.
// A small state machine with an alert meter: he stalks the farm at a walk,
// his suspicion builds while the turkey is in sight, and at full alert he
// chases — faster than the turkey's run, throwing carving knives — until
// he loses the trail, when he searches the last-seen spot, poking the hay
// with his fork, before giving up and stalking again. Hiding where he
// cannot see you is how the meter drains.

import { GROUND_Y, FARMER } from './config.js';
import { moveActor, hurtTurkey } from './turkey.js';
import { spawnKnife } from './projectiles.js';
import { inRiver } from './world.js';

export function createFarmer(x) {
  return {
    x, y: GROUND_Y - FARMER.height, w: FARMER.width, h: FARMER.height,
    vx: 0, vy: 0, facing: 1, onGround: true, blocked: false,
    mode: 'stalk',            // 'stalk' | 'chase' | 'search'
    alert: 0,                 // 0 calm .. 1 fully alarmed
    modeT: 0,                 // time in the current mode
    loseSightT: 0,            // chase time without seeing the turkey
    lastSeenX: x,
    knifeT: 1.4,              // seconds until the next thrown knife
    walkPhase: 0,
    searchLookT: 0,           // timer for flipping his gaze while searching
    pokeT: 0,                 // wind-up timer while poking a hiding spot
    pokeWarned: false,        // the "he's poking…" tell shows once per poke
    stunT: 0,                 // >0 while stunned (he pounced on a decoy)
  };
}

// The search threat: standing at the last-seen spot, the farmer pokes
// the nearest hiding spot with his fork. A 0.6s wind-up (with a popup
// tell and a growing "!" in the render) flushes a turkey hidden there:
// hidden is cancelled, alert goes full, and dash/hide are locked for a
// second — hiding near a searching farmer is a timed gamble.
function pokeHidingSpot(g, dt) {
  const f = g.farmer;
  const t = g.turkey;
  const fx = f.x + f.w / 2;
  let nearest = null;
  let nearestDist = Infinity;
  for (const s of g.stage.hideSpots) {
    const d = Math.abs((s.x + s.w / 2) - fx);
    if (d < nearestDist) { nearestDist = d; nearest = s; }
  }
  const turkeyInSpot = t.hidden && nearest &&
    (t.x + t.w / 2) >= nearest.x && (t.x + t.w / 2) <= nearest.x + nearest.w;
  if (!turkeyInSpot || nearestDist > 120) {
    f.pokeT = 0;
    f.pokeWarned = false;
    return;
  }
  if (!f.pokeWarned) {
    f.pokeWarned = true;
    g.particles.popup(fx, f.y - 20, "He's poking your hiding spot…!", '#ffd23e');
    g.sound.knifeStick();
  }
  f.pokeT += dt;
  if (f.pokeT >= 0.6) {
    f.pokeT = 0;
    f.pokeWarned = false;
    t.hidden = false;
    t.flushT = 1.0;
    f.alert = 1;
    f.mode = 'chase';
    f.modeT = 0;
    f.lastSeenX = t.x;
    g.sound.squawk();
    g.sound.spotted();
    g.particles.feathers(t.x + t.w / 2, t.y + t.h / 2, 10);
    g.particles.popup(t.x + t.w / 2, t.y - 22, 'FLUSHED OUT!', '#ff8a7a');
  }
}

// Line of sight: near enough, roughly level, facing the turkey (or very
// close behind him), and the turkey is not hidden in a spot.
export function farmerCanSee(g) {
  const f = g.farmer;
  const t = g.turkey;
  if (t.hidden) return false;
  const fx = f.x + f.w / 2, fy = f.y + f.h / 2;
  const tx = t.x + t.w / 2, ty = t.y + t.h / 2;
  const dx = tx - fx;
  const dist = Math.hypot(dx, ty - fy);
  if (dist > FARMER.sightRange) return false;
  if (Math.abs(ty - fy) > 130) return false;
  if (dist > 120 && Math.sign(dx) !== f.facing && dx !== 0) return false;
  return true;
}

export function updateFarmer(g, dt) {
  const f = g.farmer;
  const t = g.turkey;
  const stage = g.stage;
  f.modeT += dt;

  // Stunned: he pounced on a feather decoy and is standing in a pile of
  // feathers wondering where dinner went. He does nothing at all.
  if (f.stunT > 0) {
    f.stunT -= dt;
    f.vx = 0;
    moveActor(f, stage, dt);
    return;
  }

  // The feather decoy hijacks his brain: while one is rustling, every
  // steering decision below aims at the decoy instead of the turkey.
  const decoy = g.decoy && g.decoy.life > 0 ? g.decoy : null;
  const prey = decoy || t;
  if (decoy) {
    f.lastSeenX = decoy.x;
    if (f.mode === 'stalk') { f.mode = 'search'; f.modeT = 0; }
    f.alert = Math.max(f.alert, 0.6);
  }
  const sees = decoy ? true : farmerCanSee(g);

  // --- Alert meter and mode transitions ---------------------------------
  if (sees) {
    f.lastSeenX = prey.x;
    f.loseSightT = 0;
    if (f.mode !== 'chase') {
      f.alert += dt / FARMER.sightBuildTime * (stage.farmerSpeedScale > 1 ? 1.15 : 1);
      if (f.alert >= 1) {
        f.alert = 1;
        f.mode = 'chase';
        f.modeT = 0;
        g.sound.spotted();
        g.particles.popup(f.x + f.w / 2, f.y - 18, 'THERE YOU ARE!', '#ff5a3c');
      }
    }
  } else {
    f.loseSightT += dt;
    if (f.mode === 'chase' && f.loseSightT > FARMER.giveUpTime) {
      f.mode = 'search';
      f.modeT = 0;
      f.alert = 0.45;
      g.particles.popup(f.x + f.w / 2, f.y - 18, 'Where did it go…?', '#fff3d6');
    } else if (f.mode !== 'chase') {
      f.alert = Math.max(0, f.alert - dt * 0.22);
      if (f.mode === 'search' && f.modeT > FARMER.searchTime) {
        f.mode = 'stalk';
        f.modeT = 0;
      }
    }
  }

  // --- Movement per mode --------------------------------------------------
  // Wading the stage-2 river slows his boots down just like the turkey's.
  const speedScale = stage.farmerSpeedScale * (inRiver(stage, f) ? 0.55 : 1);
  let targetX = null;
  let speed = FARMER.patrolSpeed;
  if (f.mode === 'chase') {
    // Cornering: he runs at an intercept point — where the prey will
    // be, led by its velocity — not at the tail feathers it already left.
    // (The prey is the turkey, or the feather decoy while one rustles.)
    const dist = Math.abs((prey.x + prey.w / 2) - (f.x + f.w / 2));
    const lead = Math.min(0.45, dist / 620) * (prey.vx || 0);
    targetX = prey.x + Math.max(-190, Math.min(190, lead));
    speed = FARMER.chaseSpeed * speedScale;
  } else if (f.mode === 'search') {
    targetX = f.lastSeenX;
    speed = FARMER.searchSpeed;
    if (Math.abs(f.x - f.lastSeenX) < 30) {
      // Arrived: stand and sweep his gaze left and right, fork raised.
      f.searchLookT -= dt;
      if (f.searchLookT <= 0) { f.searchLookT = 0.8; f.facing = -f.facing; }
      targetX = null;
      pokeHidingSpot(g, dt);
    } else {
      f.pokeT = 0;
      f.pokeWarned = false;
    }
  } else {
    // Stalk: always shambling toward the prey's side of the world.
    targetX = prey.x - 60;
    speed = FARMER.patrolSpeed * (f.alert > 0.25 ? 1.45 : 1) * (inRiver(stage, f) ? 0.55 : 1);
  }

  if (targetX !== null) {
    const dx = targetX - f.x;
    if (Math.abs(dx) > 8) {
      f.facing = dx > 0 ? 1 : -1;
      f.vx = f.facing * speed;
    } else {
      f.vx = 0;
    }
  } else {
    f.vx = 0;
  }

  // Blocked by a fence or counter while moving? Hop it, farmer-style.
  if (f.blocked && f.onGround && f.vx !== 0) f.vy = -640;
  moveActor(f, stage, dt);
  if (Math.abs(f.vx) > 10 && f.onGround) f.walkPhase += dt * Math.abs(f.vx) * 0.06;

  // --- Knife throwing -----------------------------------------------------
  if (f.mode === 'chase') {
    f.knifeT -= dt;
    const dist = Math.abs((t.x + t.w / 2) - (f.x + f.w / 2));
    if (f.knifeT <= 0 && dist > FARMER.knifeMinRange && dist < FARMER.knifeMaxRange) {
      f.knifeT = FARMER.knifeCooldown * stage.farmerKnifeScale;
      spawnKnife(g, f.x + f.w / 2 + f.facing * 20, f.y + 26, prey);
      g.sound.knifeThrow();
    }
  } else {
    f.knifeT = Math.max(f.knifeT, 0.8);
  }

  // --- The catch ------------------------------------------------------------
  const overlapX = Math.abs((t.x + t.w / 2) - (f.x + f.w / 2)) < FARMER.catchRange;
  const overlapY = Math.abs((t.y + t.h) - (f.y + f.h)) < 56;
  if (overlapX && overlapY && !t.hidden) hurtTurkey(g, 'caught');
}
