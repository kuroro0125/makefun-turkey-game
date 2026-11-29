// decoy.js — the signature move of Gobble & Go: the FEATHER DECOY.
// Press F and the turkey shakes loose a pile of its own tail feathers,
// sticks a fake head on a twig, and leaves the whole rustling bundle
// behind. For a few seconds the farmer chases, searches and throws at
// the decoy instead of the bird — steering, knives and all. If he
// reaches it and pounces, the run scores a FOOLED bonus and he stands
// there stunned, holding nothing but feathers, while the real turkey
// gets a head start. Two decoys per stage: feathers do not grow back
// mid-chase.

import { GROUND_Y, SCORE } from './config.js';

export const DECOY_PER_STAGE = 2;
export const DECOY_LIFE = 3.8;      // seconds the farmer stays fooled

// Drops a decoy at the turkey's feet. Returns false when none are left
// or one is already rustling (no stacking decoys on the same spot).
export function dropDecoy(g) {
  if (g.decoysLeft <= 0 || (g.decoy && g.decoy.life > 0)) return false;
  const t = g.turkey;
  g.decoysLeft -= 1;
  g.decoy = {
    x: t.x, y: GROUND_Y - 54, w: 46, h: 54,
    vx: 0, vy: 0,
    life: DECOY_LIFE,
    fooled: false,
  };
  g.sound.dashWhoosh();
  g.particles.feathers(t.x + t.w / 2, t.y + t.h / 2, 12);
  g.particles.popup(t.x + t.w / 2, t.y - 30, 'Feather decoy dropped!', '#ffd23e');
  return true;
}

// Ages the decoy and resolves the farmer's pounce: close enough for
// long enough and he grabs it — feathers everywhere, bonus points,
// and a stunned farmer whose alert collapses.
export function updateDecoy(g, dt) {
  const d = g.decoy;
  if (!d || d.life <= 0) return;
  d.life -= dt;
  if (Math.random() < 0.25) {
    g.particles.dust(d.x + 20, GROUND_Y - 6, 1);
  }
  const f = g.farmer;
  const near = Math.abs((f.x + f.w / 2) - (d.x + d.w / 2)) < 34 &&
               Math.abs((f.y + f.h) - GROUND_Y) < 60;
  if (near && !d.fooled) {
    d.fooled = true;
    d.life = 0;
    f.stunT = 1.1;
    f.vx = 0;
    f.alert = 0.25;
    f.mode = 'search';
    f.modeT = 0;
    f.lastSeenX = d.x;
    g.score += SCORE.decoyFool;
    g.decoysFooled = (g.decoysFooled || 0) + 1;
    g.sound.squawk();
    g.particles.feathers(d.x + d.w / 2, d.y + 20, 18);
    g.particles.popup(d.x + d.w / 2, d.y - 34, `FOOLED HIM! +${SCORE.decoyFool}`, '#b7f0a8');
  }
  if (d.life <= 0 && !d.fooled) {
    // It simply stopped rustling; he loses interest on his own.
    g.particles.popup(d.x + d.w / 2, d.y - 20, 'The decoy went still…', '#d9c9a8');
  }
}
