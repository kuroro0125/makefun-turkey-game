// cook.js — Mrs Bramble, the Cook: the stage-3 pincer.
// The kitchen finale is not just Farmer Bramble behind you — his wife
// guards the back door ahead of you, patrolling the last stretch in a
// teal apron with a rolling pin. She is slower than her husband but
// she starts in FRONT, so the final run to the freedom gate is a
// squeeze between the two of them. A touch costs a heart, exactly
// like being caught, and she can be fooled by a feather decoy too.

import { GROUND_Y, FARMER } from './config.js';
import { moveActor, hurtTurkey } from './turkey.js';

const COOK_SPEED_PATROL = 62;
const COOK_SPEED_CHASE = 196;   // slower than the farmer: fair, but relentless
const COOK_SIGHT = 250;

export function createCook(x, minX, maxX) {
  return {
    x, y: GROUND_Y - FARMER.height, w: FARMER.width, h: FARMER.height,
    vx: 0, vy: 0, facing: -1, onGround: true, blocked: false,
    mode: 'stalk',            // render-compatible: 'stalk' | 'chase'
    alert: 0,
    walkPhase: 0,
    pokeT: 0,
    cook: true,               // render-sprites paints her teal + chef hat
    minX, maxX,
    knifeT: 0,                // she throws no knives; the field keeps the shape uniform
  };
}

export function updateCook(g, dt) {
  const c = g.cook;
  if (!c) return;
  const t = g.turkey;
  const decoy = g.decoy && g.decoy.life > 0 ? g.decoy : null;
  const prey = decoy || t;
  const preyCx = prey.x + prey.w / 2;
  const cx = c.x + c.w / 2;
  const dist = Math.abs(preyCx - cx);
  const seesPrey = !t.hidden || decoy !== null;

  let targetX = null;
  let speed = COOK_SPEED_PATROL;
  if (seesPrey && dist < COOK_SIGHT) {
    c.mode = 'chase';
    c.alert = 1;
    targetX = prey.x;
    speed = COOK_SPEED_CHASE;
  } else {
    c.mode = 'stalk';
    c.alert = Math.max(0, c.alert - dt * 0.4);
    // Patrol between her two posts, turning at each end.
    if (c.facing < 0 && c.x <= c.minX + 4) c.facing = 1;
    if (c.facing > 0 && c.x >= c.maxX - 4) c.facing = -1;
    targetX = c.facing < 0 ? c.minX : c.maxX;
    speed = COOK_SPEED_PATROL;
  }

  if (targetX !== null) {
    const dx = targetX - c.x;
    if (Math.abs(dx) > 8) {
      c.facing = dx > 0 ? 1 : -1;
      c.vx = c.facing * speed;
    } else c.vx = 0;
  }
  c.x = Math.max(c.minX - 60, Math.min(c.maxX + 60, c.x));
  if (c.blocked && c.onGround && c.vx !== 0) c.vy = -640;
  moveActor(c, g.stage, dt);
  if (Math.abs(c.vx) > 10 && c.onGround) c.walkPhase += dt * Math.abs(c.vx) * 0.06;

  // The catch: a rolling-pin grab costs a heart, like her husband's hands.
  const overlapX = Math.abs((t.x + t.w / 2) - cx) < 40;
  const overlapY = Math.abs((t.y + t.h) - (c.y + c.h)) < 56;
  if (overlapX && overlapY && !t.hidden) hurtTurkey(g, 'caught');
}
