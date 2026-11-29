// screens.js — the non-gameplay screens: title, how-to-play, pause and
// the two end screens (caught / escaped). Each draws over the autumn
// scene so the menus feel like part of the same Thanksgiving world.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE } from './config.js';
import { BUTTONS, drawTurkey, drawFarmer } from './render.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawButton(ctx, b, input) {
  const hover = input.hovering(b.x, b.y, b.w, b.h);
  ctx.save();
  ctx.fillStyle = hover ? '#e2703a' : '#b3541e';
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

function backdrop(ctx, g) {
  // The farm at dawn, with the chase frozen mid-stride behind the menu.
  const fakeStage = { theme: 'farm', obstacles: [], slowPatches: [], hideSpots: [], pickups: [], hazards: [], gateX: 10 ** 9, name: '', length: 10 ** 9 };
  g.stageBackup = g.stage;
  g.stage = fakeStage;
  const cam = 0;
  // Drawn through a tiny local scene so screens stay self-contained.
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, PALETTE.skyDawnTop);
  grad.addColorStop(1, PALETTE.skyDawnBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(800, 92, 42, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#9c3d2e';
  ctx.fillRect(60, 322, 130, 92);
  ctx.beginPath();
  ctx.moveTo(48, 322); ctx.lineTo(125, 278); ctx.lineTo(202, 322); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7d4c22';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#96622c';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 7);
  const turkey = {
    x: 742 + Math.sin(g.time * 2.2) * 22, y: GROUND_Y - 54, w: 46, h: 54,
    vx: 120, vy: 0, facing: 1, onGround: true, crouching: false,
    dashT: 0, stamina: 100, invuln: 0, runPhase: g.time * 12, hurtFlash: 0,
  };
  const farmer = {
    x: 196 + Math.sin(g.time * 2.2) * 22, y: GROUND_Y - 78, w: 44, h: 78,
    vx: 90, vy: 0, facing: 1, onGround: true, mode: 'stalk', alert: 0,
    walkPhase: g.time * 9,
  };
  drawFarmer(ctx, farmer, g.time);
  drawTurkey(ctx, turkey, g.time, false);
  void cam;
  g.stage = g.stageBackup;
}

export function drawTitle(ctx, g) {
  backdrop(ctx, g);
  ctx.save();
  ctx.textAlign = 'center';
  // Hand-lettered style logo with a crust-brown shadow, bobbing gently
  // so the title screen breathes (the chase behind it is animated too).
  const bobY = Math.sin(g.time * 2) * 4;
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#5d2c0d';
  ctx.fillText('GOBBLE & GO!', VIEW_W / 2 + 4, 128 + 4 + bobY);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('GOBBLE & GO!', VIEW_W / 2, 128 + bobY);
  ctx.font = 'bold 25px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#7a1f14';
  ctx.fillText('— The Great Turkey Escape —', VIEW_W / 2, 172);
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#4a2408';
  ctx.fillText('Thanksgiving is coming, and YOU are the main course.', VIEW_W / 2, 214);
  ctx.fillText('Outrun Farmer Bramble — through his farm, his orchard, and his KITCHEN —', VIEW_W / 2, 240);
  ctx.fillText('dodge the carving knives, hide in the hay, and reach the woods a free bird!', VIEW_W / 2, 266);

  // A crossed carving knife and fork "warning sign".
  ctx.save();
  ctx.translate(848, 300);
  ctx.rotate(0.6);
  ctx.fillStyle = '#dfe6ec';
  ctx.fillRect(-3, -34, 6, 44);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-3, 10, 6, 22);
  ctx.restore();
  ctx.save();
  ctx.translate(848, 300);
  ctx.rotate(-0.6);
  ctx.strokeStyle = '#dfe6ec';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -20); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-7, -34); ctx.lineTo(-7, -18);
  ctx.moveTo(0, -34); ctx.lineTo(0, -18);
  ctx.moveTo(7, -34); ctx.lineTo(7, -18);
  ctx.stroke();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-3, 12, 6, 20);
  ctx.restore();

  drawButton(ctx, BUTTONS.start, g.input);
  drawButton(ctx, BUTTONS.help, g.input);
  if (g.best) {
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#7a1f14';
    ctx.fillText(`BEST ESCAPE SO FAR: ${g.best.score} points in ${g.best.time.toFixed(1)}s — beat it!`, VIEW_W / 2, 330);
  }
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('← → run · ↑ jump · ↓ crouch & hide · SHIFT dash · F feather decoy · G gobble · P pause', VIEW_W / 2, 506);
  ctx.restore();
}

export function drawHelp(ctx, g) {
  backdrop(ctx, g);
  ctx.save();
  ctx.fillStyle = 'rgba(43,22,8,0.86)';
  rr(ctx, 150, 50, 660, 394, 18); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('HOW TO PLAY', VIEW_W / 2, 94);
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    'RUN:  ← → or A / D. Reach the FREEDOM gate at the end of each stage.',
    'JUMP:  ↑ / W / Space — over fences, crates and knife throws.',
    'HIDE:  hold ↓ / S inside hay bales, barrels and cupboards.',
    '        Hidden turkeys cannot be seen, grabbed or knifed…',
    '        but the farmer searches where he last saw you!',
    'DASH:  SHIFT — a burst of speed that costs stamina (yellow bar).',
    '        Corn refills stamina. Pumpkin pie restores a heart.',
    'FARMER:  his ? meter fills while he sees you; at ! he chases and',
    '        throws carving knives. Break his line of sight to escape.',
    'KITCHEN:  ovens flash ! then belch flame. Do not be dinner.',
    'GOBBLE:  press G to taunt for +25… he WILL hear you. Gobbling',
    '        from a hiding spot gives you away completely!',
    'DECOY:  press F to drop a FEATHER DECOY — he chases IT instead',
    '        of you for a few seconds. Pounce = FOOLED bonus +150!',
    '        Only 2 per stage. Stage 2 has a river (ride the logs!),',
    '        and in stage 3 the COOK guards the door: a pincer!',
  ];
  ctx.font = '15.5px "Trebuchet MS", sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 196, 132 + i * 20));
  ctx.restore();
  drawButton(ctx, BUTTONS.back, g.input);
}

export function drawPause(ctx, g) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,15,4,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 220);
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillText('The farmer waits. He is patient. That is the scary part.', VIEW_W / 2, 256);
  ctx.restore();
  drawButton(ctx, BUTTONS.resume, g.input);
}

export function drawEnd(ctx, g) {
  ctx.save();
  // Fully opaque backdrop: no HUD text or labels bleed through the
  // end screen from the frozen run behind it.
  const bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (g.won) { bgGrad.addColorStop(0, '#3d641f'); bgGrad.addColorStop(1, '#223d10'); }
  else { bgGrad.addColorStop(0, '#571f10'); bgGrad.addColorStop(1, '#2e0f05'); }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (g.won) {
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#b7f0a8';
    ctx.fillText('★ YOU WIN ★', VIEW_W / 2, 84);
    ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('YOU ESCAPED!', VIEW_W / 2, 150);
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('Through the kitchen door and into the woods —', VIEW_W / 2, 196);
    ctx.fillText('a free turkey, with every feather (mostly) intact.', VIEW_W / 2, 226);
    ctx.fillText('This bird lives to see Christmas.', VIEW_W / 2, 256);
  } else {
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffb0a0';
    ctx.fillText('— GAME OVER —', VIEW_W / 2, 84);
    ctx.font = 'bold 54px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ff8a7a';
    const headline = g.endCause === 'oven' ? 'ROASTED!' : g.endCause === 'knife' ? 'CARVED!' : 'CAUGHT!';
    ctx.fillText(headline, VIEW_W / 2, 150);
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.cream;
    const story = g.endCause === 'oven'
      ? 'The Roast-O-Matic got its bird after all…'
      : g.endCause === 'knife'
        ? 'One carving knife too many. The table is set.'
        : 'Farmer Bramble finally got his hands on you.';
    ctx.fillText(story, VIEW_W / 2, 196);
    ctx.fillText(`You made it to ${g.stage.name} — ${Math.round(g.progress * 100)}% of the way out.`, VIEW_W / 2, 226);
    ctx.fillText('Shake off the feathers and run it back!', VIEW_W / 2, 256);
  }
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`FINAL SCORE  ${Math.floor(g.score)}`, VIEW_W / 2, 306);
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(`Time ${g.elapsed.toFixed(1)}s · Corn eaten ${g.cornEaten} · Close calls ${g.closeCalls} · Farmers fooled ${g.decoysFooled || 0}`, VIEW_W / 2, 338);
  if (g.best) {
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = g.newBest ? '#ffe9a8' : '#d9c9a8';
    ctx.fillText(g.newBest
      ? `★ NEW BEST! Previous runs beaten — best time ${g.best.time.toFixed(1)}s ★`
      : `Best score so far: ${g.best.score} in ${g.best.time.toFixed(1)}s`, VIEW_W / 2, 366);
  }
  ctx.restore();
  drawButton(ctx, BUTTONS.again, g.input);
  drawButton(ctx, BUTTONS.menu, g.input);
}
