// projectiles.js — the farmer's thrown carving knives.
// Each knife tumbles toward where the turkey is heading, sticks in the
// ground for a beat, and pays out a "Close call!" bonus if it whistles
// past without landing. Knives are the mid-range threat: jumping and
// crouching both change the turkey's profile enough to dodge them.

import { GROUND_Y, KNIFE, SCORE } from './config.js';
import { hurtTurkey } from './turkey.js';

// Throws a knife from the farmer's hand, aimed at the turkey's position
// a fraction of a second from now (he leads his target, a little).
export function spawnKnife(g, fromX, fromY, turkey) {
  const tx = turkey.x + turkey.w / 2 + turkey.vx * 0.22;
  const ty = turkey.y + turkey.h / 2;
  const dx = tx - fromX;
  const dy = ty - fromY;
  const flight = Math.min(0.85, Math.max(0.3, Math.abs(dx) / KNIFE.speed));
  const vx = dx / flight;
  const vy = dy / flight - 0.5 * KNIFE.gravity * flight;
  g.knives.push({
    x: fromX, y: fromY, vx, vy,
    angle: 0, stuck: 0, minDist: Infinity, scored: false,
  });
}

export function updateKnives(g, dt) {
  const t = g.turkey;
  const tcx = t.x + t.w / 2, tcy = t.y + t.h / 2;
  for (const k of g.knives) {
    if (k.stuck > 0) { k.stuck += dt; continue; }
    k.vy += KNIFE.gravity * dt;
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.angle += KNIFE.spinRate * dt * Math.sign(k.vx || 1);

    const dist = Math.hypot(k.x - tcx, k.y - tcy);
    if (dist < k.minDist) k.minDist = dist;

    // Hit: the blade reaches the turkey's body box. A hidden turkey is
    // under the hay / inside the cupboard: knives thunk into the cover
    // and never reach it, exactly as the how-to-play screen promises.
    if (!t.hidden && k.x > t.x + 4 && k.x < t.x + t.w - 4 && k.y > t.y + 4 && k.y < t.y + t.h) {
      k.stuck = 0.001;
      hurtTurkey(g, 'knife');
      continue;
    }

    // Near miss: passed close and kept going.
    if (!k.scored && k.minDist < KNIFE.nearMissRadius && dist > KNIFE.nearMissRadius + 26) {
      k.scored = true;
      if (t.invuln <= 0) {
        g.closeCalls += 1;
        g.score += KNIFE.nearMissScore;
        g.particles.popup(tcx, t.y - 14, 'Close call! +25', '#ffd23e');
      }
    }

    if (k.y >= GROUND_Y - 2) {
      k.y = GROUND_Y - 2;
      k.stuck = 0.001;
      g.sound.knifeStick();
      g.particles.dust(k.x, GROUND_Y, 3);
    }
  }
  // Stuck knives linger briefly as a warning, then fade out of the list.
  g.knives = g.knives.filter((k) => k.stuck < 0.7 && k.x > -80 && k.x < g.stage.length + 80);
}
