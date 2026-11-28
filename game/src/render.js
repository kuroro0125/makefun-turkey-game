// render.js — every pixel of Gobble & Go is drawn here with canvas
// shapes: the turkey with its fanned tail, Farmer Bramble with his fork,
// the dawn farmyard, the dusk orchard and the lamplit kitchen, plus the
// HUD and all menu/end screens. Autumn palette throughout, no images.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, TURKEY, ZOOM } from './config.js';

// Vertical shift for the zoomed camera: the ground line sits at y≈478 on
// screen and the top of the sky is cropped, so frames carry far less
// empty sky than the unzoomed layout did.
const CAM_TY = 478 - GROUND_Y * ZOOM;

export const BUTTONS = {
  start: { x: 355, y: 356, w: 250, h: 56, label: 'START THE ESCAPE' },
  help: { x: 385, y: 426, w: 190, h: 44, label: 'HOW TO PLAY' },
  back: { x: 385, y: 452, w: 190, h: 44, label: 'BACK' },
  again: { x: 340, y: 392, w: 280, h: 56, label: 'RUN AGAIN' },
  menu: { x: 395, y: 460, w: 170, h: 42, label: 'TITLE SCREEN' },
  resume: { x: 365, y: 300, w: 230, h: 52, label: 'KEEP RUNNING' },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawButton(ctx, b, input, hot = '#e2703a') {
  const hover = input.hovering(b.x, b.y, b.w, b.h);
  ctx.save();
  ctx.fillStyle = hover ? hot : '#b3541e';
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

// ---------------------------------------------------------------- turkey
export function drawTurkey(ctx, t, time, chased) {
  const cx = t.x + t.w / 2;
  const feetY = t.y + t.h;
  const crouch = t.crouching;
  const bodyY = feetY - (crouch ? 20 : 30);
  const blink = Math.sin(time * 2.1) > 0.96;
  const invulnBlink = t.invuln > 0 && Math.floor(time * 14) % 2 === 0;

  ctx.save();
  // Landing squash: a brief wide-and-flat settle after a hard landing.
  if (t.squashT > 0) {
    const k = Math.sin((t.squashT / 0.13) * Math.PI) * 0.16;
    ctx.translate(cx, feetY);
    ctx.scale(1 + k, 1 - k);
    ctx.translate(-cx, -feetY);
  }
  if (invulnBlink) ctx.globalAlpha = 0.35;
  if (t.hurtFlash > 0) ctx.globalAlpha = 0.75;

  // Legs: two little orange drumsticks scissoring as it runs.
  ctx.strokeStyle = '#e07b26';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const stride = t.onGround && Math.abs(t.vx) > 10 ? Math.sin(t.runPhase) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(cx - 4, feetY - 12); ctx.lineTo(cx - 4 + stride, feetY);
  ctx.moveTo(cx + 6, feetY - 12); ctx.lineTo(cx + 6 - stride, feetY);
  ctx.stroke();

  // Tail fan: five feathers fanned behind, drooping when crouched.
  const tailBaseX = cx - t.facing * 14;
  for (let i = -2; i <= 2; i++) {
    const ang = (-t.facing * 0.5) + i * 0.34 + (crouch ? 0.5 : 0);
    const len = 30 - Math.abs(i) * 3;
    const ex = tailBaseX + Math.sin(ang) * len * -t.facing;
    const ey = bodyY - 6 - Math.cos(ang) * len * 0.7;
    ctx.strokeStyle = i % 2 === 0 ? '#8a4b2a' : '#c96f2e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(tailBaseX, bodyY - 2);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, 6.29); ctx.fill();
  }

  // Plump body.
  ctx.fillStyle = t.hurtFlash > 0 ? '#e88a7a' : '#a35a2c';
  ctx.beginPath();
  ctx.ellipse(cx, bodyY, 24, crouch ? 15 : 19, 0, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#c47a3d';
  ctx.beginPath();
  ctx.ellipse(cx + t.facing * 4, bodyY + 3, 16, crouch ? 10 : 13, 0, 0, 6.29);
  ctx.fill();

  // Wing: flaps hard while airborne.
  const wingLift = !t.onGround ? Math.sin(time * 26) * 7 : Math.sin(t.runPhase * 0.5) * 2;
  ctx.fillStyle = '#8a4b2a';
  ctx.beginPath();
  ctx.ellipse(cx - t.facing * 2, bodyY + 1 - wingLift * 0.3, 13, 7, -0.4 * t.facing - wingLift * 0.04, 0, 6.29);
  ctx.fill();

  // Neck and head, stretched forward at a dash.
  const headX = cx + t.facing * (crouch ? 20 : 24);
  const headY = bodyY - (crouch ? 8 : 16);
  ctx.strokeStyle = '#7a94a8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx + t.facing * 12, bodyY - 6);
  ctx.lineTo(headX, headY + 4);
  ctx.stroke();
  ctx.fillStyle = '#8fa8bc';
  ctx.beginPath(); ctx.arc(headX, headY, 10, 0, 6.29); ctx.fill();

  // Beak, wattle and snood: unmistakably a turkey.
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.moveTo(headX + t.facing * 8, headY - 2);
  ctx.lineTo(headX + t.facing * 19, headY + 1);
  ctx.lineTo(headX + t.facing * 8, headY + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.ellipse(headX + t.facing * 6, headY + 8, 3.4, 5.5, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX + t.facing * 11, headY - 5, 2.4, 4.4, 0.5 * t.facing, 0, 6.29); ctx.fill();

  // Eye: wide with panic while chased.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(headX + t.facing * 3, headY - 2, chased ? 4.6 : 3.8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#241407';
  ctx.beginPath();
  ctx.arc(headX + t.facing * 4, headY - 2, blink ? 0.6 : 2, 0, 6.29);
  ctx.fill();

  // Comic sweat drops while the farmer is on the chase.
  if (chased && !crouch) {
    ctx.fillStyle = 'rgba(150,210,255,0.9)';
    for (let i = 0; i < 2; i++) {
      const sx = headX - t.facing * (12 + i * 9) + Math.sin(time * 9 + i * 2) * 2;
      const sy = headY - 8 + ((time * 40 + i * 17) % 16);
      ctx.beginPath(); ctx.ellipse(sx, sy, 2.4, 3.6, 0, 0, 6.29); ctx.fill();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- farmer
export function drawFarmer(ctx, f, time) {
  const cx = f.x + f.w / 2;
  const feetY = f.y + f.h;
  const ch = f.mode === 'chase';
  const stride = f.onGround && Math.abs(f.vx) > 10 ? Math.sin(f.walkPhase) * 9 : 0;

  ctx.save();
  // Boots and legs.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 6, feetY - 30); ctx.lineTo(cx - 6 + stride, feetY - 2);
  ctx.moveTo(cx + 7, feetY - 30); ctx.lineTo(cx + 7 - stride, feetY - 2);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#33526e';
  rr(ctx, cx - 15, feetY - 52, 30, 26, 4); ctx.fill();
  // Plaid shirt torso.
  ctx.fillStyle = ch ? '#b03024' : '#c94f30';
  rr(ctx, cx - 17, feetY - 76, 34, 28, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 17, feetY - 62); ctx.lineTo(cx + 17, feetY - 62);
  ctx.moveTo(cx, feetY - 76); ctx.lineTo(cx, feetY - 48);
  ctx.stroke();
  // Arm swinging a carving fork toward the turkey.
  const armAng = ch ? Math.sin(time * 10) * 0.25 : Math.sin(f.walkPhase * 0.5) * 0.14;
  const handX = cx + f.facing * (24 + Math.cos(armAng) * 4);
  const handY = feetY - 58 + Math.sin(armAng) * 6;
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx + f.facing * 12, feetY - 68); ctx.lineTo(handX, handY); ctx.stroke();
  // The fork.
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.lineTo(handX + f.facing * 13, handY - 3);
  ctx.moveTo(handX + f.facing * 13, handY - 6); ctx.lineTo(handX + f.facing * 18, handY - 6);
  ctx.moveTo(handX + f.facing * 13, handY); ctx.lineTo(handX + f.facing * 18, handY);
  ctx.stroke();
  // Head, beard and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(cx, feetY - 88, 12, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ddd6c8';
  ctx.beginPath(); ctx.ellipse(cx, feetY - 79, 9, 6, 0, 0, 3.15); ctx.fill();
  ctx.fillStyle = '#e8b93e';
  ctx.beginPath(); ctx.ellipse(cx, feetY - 97, 19, 4.6, 0, 0, 6.29); ctx.fill();
  rr(ctx, cx - 10, feetY - 110, 20, 10, 3); ctx.fill();
  // Eyes: squinting suspicion or chase fury.
  ctx.fillStyle = '#241407';
  const eyeY = feetY - 89;
  ctx.beginPath(); ctx.arc(cx + f.facing * 4 - 4, eyeY, 1.7, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + f.facing * 4 + 4, eyeY, 1.7, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ch) { // angled angry brows
    ctx.moveTo(cx + f.facing * 4 - 7, eyeY - 6); ctx.lineTo(cx + f.facing * 4 - 1, eyeY - 3);
    ctx.moveTo(cx + f.facing * 4 + 7, eyeY - 6); ctx.lineTo(cx + f.facing * 4 + 1, eyeY - 3);
  } else {
    ctx.moveTo(cx + f.facing * 4, eyeY + 6);
    ctx.lineTo(cx + f.facing * 4 + 4, eyeY + 6);
  }
  ctx.stroke();

  // Daydream bubble while stalking: he is thinking about roast turkey.
  if (f.mode === 'stalk' && Math.sin(time * 0.7) > 0.2) {
    const bx = cx + 34, by = feetY - 138;
    ctx.fillStyle = 'rgba(255,250,238,0.92)';
    ctx.beginPath(); ctx.arc(cx + 16, feetY - 116, 4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by, 17, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#c47a3d';
    ctx.beginPath(); ctx.ellipse(bx, by + 2, 10, 6.5, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#e07b26'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx - 8, by); ctx.lineTo(bx - 15, by - 5); ctx.stroke();
  }

  // Poke wind-up tell: a growing "!" and a filling bar while he prods a
  // hiding spot — the hidden player gets 0.6s of warning to bolt.
  if (f.pokeT > 0) {
    const grow = 0.5 + f.pokeT;
    ctx.fillStyle = '#ffd23e';
    ctx.font = `bold ${Math.round(22 * grow)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('!', cx + 26, feetY - 108);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    rr(ctx, cx + 14, feetY - 100, 26, 5, 2); ctx.fill();
    ctx.fillStyle = '#ff5a3c';
    rr(ctx, cx + 14, feetY - 100, 26 * Math.min(1, f.pokeT / 0.6), 5, 2); ctx.fill();
  }

  // Alert punctuation: ? while suspicion builds, ! while chasing.
  if (f.mode === 'chase') {
    ctx.fillStyle = '#ff3b1f';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', cx, feetY - 124 + Math.sin(time * 8) * 2);
  } else if (f.alert > 0.12) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', cx, feetY - 122);
    // Alert meter.
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    rr(ctx, cx - 20, feetY - 118, 40, 6, 3); ctx.fill();
    ctx.fillStyle = f.alert > 0.7 ? '#ff5a3c' : '#ffd23e';
    rr(ctx, cx - 20, feetY - 118, 40 * Math.min(1, f.alert), 6, 3); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- scenes
function drawSky(ctx, theme, cam) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (theme === 'farm') { grad.addColorStop(0, PALETTE.skyDawnTop); grad.addColorStop(1, PALETTE.skyDawnBottom); }
  else if (theme === 'orchard') { grad.addColorStop(0, PALETTE.skyDuskTop); grad.addColorStop(1, PALETTE.skyDuskBottom); }
  else { grad.addColorStop(0, '#4a3226'); grad.addColorStop(1, '#6e4630'); }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (theme === 'kitchen') return;
  // Low autumn sun and drifting clouds.
  ctx.fillStyle = theme === 'farm' ? '#ffe9a8' : '#ffb26b';
  ctx.beginPath(); ctx.arc(790 - (cam * 0.05) % 60, theme === 'farm' ? 96 : 130, 40, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,244,220,0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 300 + 90 - cam * 0.12) % (VIEW_W + 240)) - 120;
    const cy = 52 + (i % 3) * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 13, 0, 0, 6.29);
    ctx.ellipse(cx + 26, cy + 3, 30, 10, 0, 0, 6.29);
    ctx.fill();
  }
}

function drawFarLayer(ctx, theme, cam) {
  ctx.save();
  ctx.translate(-((cam * 0.3) % 480), 0);
  for (let base = -480; base < VIEW_W + 480; base += 480) {
    const x = base;
    if (theme === 'farm') {
      // Rolling hill, a red barn and a windmill silhouette.
      ctx.fillStyle = '#b85c33';
      ctx.beginPath(); ctx.ellipse(x + 240, 500, 330, 90, 0, 3.15, 0); ctx.fill();
      ctx.fillStyle = '#9c3d2e';
      ctx.fillRect(x + 60, 330, 120, 84);
      ctx.beginPath();
      ctx.moveTo(x + 48, 330); ctx.lineTo(x + 120, 288); ctx.lineTo(x + 192, 330); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f3e2c7';
      ctx.fillRect(x + 104, 366, 32, 48);
      ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + 330, 414); ctx.lineTo(x + 330, 316); ctx.stroke();
      ctx.beginPath();
      for (let b = 0; b < 4; b++) {
        const a = b * 1.57 + 0.4;
        ctx.moveTo(x + 330, 316);
        ctx.lineTo(x + 330 + Math.cos(a) * 30, 316 + Math.sin(a) * 30);
      }
      ctx.stroke();
    } else if (theme === 'orchard') {
      ctx.fillStyle = '#5d2f4e';
      ctx.beginPath(); ctx.ellipse(x + 240, 505, 340, 95, 0, 3.15, 0); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const tx = x + 90 + i * 150;
        ctx.fillStyle = '#3f2418';
        ctx.fillRect(tx - 6, 330, 12, 84);
        ctx.fillStyle = i % 2 ? '#a34d1f' : '#8a5a20';
        ctx.beginPath(); ctx.arc(tx, 306, 42, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#d63c2a';
        for (let a = 0; a < 5; a++) {
          ctx.beginPath();
          ctx.arc(tx + Math.sin(a * 2.4) * 26, 296 + Math.cos(a * 1.9) * 22, 4.4, 0, 6.29);
          ctx.fill();
        }
      }
    } else {
      // Kitchen back wall: tiles, a window onto the night, hanging pans.
      ctx.fillStyle = '#7d5a3c';
      ctx.fillRect(x, 60, 480, 330);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
      for (let gx = 0; gx <= 480; gx += 48) { ctx.beginPath(); ctx.moveTo(x + gx, 60); ctx.lineTo(x + gx, 390); ctx.stroke(); }
      for (let gy = 60; gy <= 390; gy += 44) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + 480, gy); ctx.stroke(); }
      ctx.fillStyle = '#1d2b45';
      ctx.fillRect(x + 300, 96, 120, 110);
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 8; ctx.strokeRect(x + 300, 96, 120, 110);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(x + 384, 124, 13, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#cfd6dd';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(x + 60 + i * 52, 128, 15, 0, 6.29); ctx.fill();
        ctx.fillRect(x + 56 + i * 52, 92, 7, 24);
      }
    }
  }
  ctx.restore();
}

function drawGround(ctx, theme, cam) {
  ctx.fillStyle = theme === 'kitchen' ? '#8a5a34' : theme === 'orchard' ? '#6e4520' : '#7d4c22';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = theme === 'kitchen' ? '#a06a3a' : '#96622c';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 7);
  ctx.save();
  ctx.translate(-(cam % 64), 0);
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W + 64; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 26); ctx.lineTo(x + 34, GROUND_Y + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 18, GROUND_Y + 58); ctx.lineTo(x + 52, GROUND_Y + 58); ctx.stroke();
  }
  ctx.restore();
  if (theme !== 'kitchen') {
    // Grass tufts scrolling with the world.
    ctx.strokeStyle = '#5f7d2c';
    ctx.lineWidth = 2;
    const off = -(cam % 90);
    for (let x = off; x < VIEW_W + 90; x += 90) {
      const gx = x + 30;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 2); ctx.lineTo(gx - 4, GROUND_Y - 8);
      ctx.moveTo(gx + 5, GROUND_Y + 2); ctx.lineTo(gx + 6, GROUND_Y - 10);
      ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------- objects
function drawObstacle(ctx, ob, sx) {
  ctx.save();
  ctx.translate(sx, 0);
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#9a6a38';
    ctx.fillRect(0, ob.y, ob.w, ob.h);
    ctx.fillRect(-7, ob.y + 8, ob.w + 14, 7);
    ctx.fillRect(-7, ob.y + ob.h - 16, ob.w + 14, 7);
  } else if (ob.kind === 'crate' || ob.kind === 'shelf') {
    ctx.fillStyle = ob.kind === 'crate' ? '#b3813f' : '#8a5a34';
    ctx.fillRect(0, ob.y, ob.w, ob.h);
    ctx.strokeStyle = 'rgba(70,40,10,0.6)'; ctx.lineWidth = 3;
    ctx.strokeRect(2, ob.y + 2, ob.w - 4, ob.h - 4);
    ctx.beginPath();
    ctx.moveTo(0, ob.y); ctx.lineTo(ob.w, ob.y + ob.h);
    ctx.moveTo(ob.w, ob.y); ctx.lineTo(0, ob.y + ob.h);
    ctx.stroke();
    if (ob.kind === 'crate') { // a pumpkin resting on the farm crates
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath(); ctx.ellipse(ob.w / 2, ob.y - 8, 13, 9, 0, 0, 6.29); ctx.fill();
    }
  } else if (ob.kind === 'barrel') {
    ctx.fillStyle = '#8a5a34';
    rr(ctx, 0, ob.y, ob.w, ob.h, 9); ctx.fill();
    ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, ob.y + 12); ctx.lineTo(ob.w, ob.y + 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, ob.y + ob.h - 12); ctx.lineTo(ob.w, ob.y + ob.h - 12); ctx.stroke();
  } else if (ob.kind === 'stump') {
    ctx.fillStyle = '#7a4a26';
    rr(ctx, 0, ob.y, ob.w, ob.h, 6); ctx.fill();
    ctx.fillStyle = '#c9a061';
    ctx.beginPath(); ctx.ellipse(ob.w / 2, ob.y + 4, ob.w / 2 - 4, 6, 0, 0, 6.29); ctx.fill();
  } else if (ob.kind === 'counter') {
    ctx.fillStyle = '#a8b6a0';
    ctx.fillRect(0, ob.y, ob.w, ob.h);
    ctx.fillStyle = '#e8e2d2';
    ctx.fillRect(-4, ob.y, ob.w + 8, 12);
    ctx.fillStyle = '#7d8a76';
    ctx.fillRect(12, ob.y + 26, ob.w - 24, 20);
  }
  ctx.restore();
}

function drawHideSpot(ctx, spot, sx, theme) {
  ctx.save();
  ctx.translate(sx, 0);
  const gy = GROUND_Y;
  if (spot.kind === 'hay') {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath(); ctx.ellipse(spot.w / 2, gy - 24, spot.w / 2, 26, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c9932b'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(8 + i * 13, gy - 34 + (i % 3) * 7);
      ctx.lineTo(18 + i * 13, gy - 16 + (i % 2) * 6);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(43,22,8,0.78)';
    rr(ctx, spot.w / 2 - 30, gy - 70, 60, 17, 5); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE ↓', spot.w / 2, gy - 58);
  } else if (spot.kind === 'barrelhide') {
    ctx.fillStyle = '#8a5a34';
    rr(ctx, 6, gy - 66, spot.w - 12, 66, 10); ctx.fill();
    rr(ctx, spot.w - 42, gy - 52, 34, 52, 9); ctx.fill();
    ctx.fillStyle = 'rgba(43,22,8,0.78)';
    rr(ctx, spot.w / 2 - 30, gy - 88, 60, 17, 5); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE ↓', spot.w / 2, gy - 76);
  } else { // cupboard: an open kitchen cupboard with dangling doors
    ctx.fillStyle = '#6e4630';
    ctx.fillRect(2, gy - 96, spot.w - 4, 96);
    ctx.fillStyle = '#54341f';
    ctx.fillRect(10, gy - 88, spot.w - 20, 80);
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(-8, gy - 96, 12, 96);
    ctx.fillRect(spot.w - 4, gy - 96, 12, 96);
    ctx.fillStyle = 'rgba(43,22,8,0.78)';
    rr(ctx, spot.w / 2 - 30, gy - 118, 60, 17, 5); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE ↓', spot.w / 2, gy - 106);
  }
  ctx.restore();
}

function drawSlowPatch(ctx, patch, sx) {
  ctx.save();
  ctx.translate(sx, 0);
  const gy = GROUND_Y;
  if (patch.kind === 'pumpkins') {
    for (let i = 0; i < patch.w; i += 34) {
      ctx.fillStyle = i % 68 === 0 ? '#c96a1e' : PALETTE.pumpkin;
      ctx.beginPath(); ctx.ellipse(i + 16, gy + 8, 15, 9, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#5f7d2c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(i + 16, gy); ctx.lineTo(i + 19, gy - 5); ctx.stroke();
    }
  } else if (patch.kind === 'mud') {
    ctx.fillStyle = 'rgba(70,45,25,0.85)';
    ctx.beginPath(); ctx.ellipse(patch.w / 2, gy + 9, patch.w / 2, 8, 0, 0, 6.29); ctx.fill();
  } else { // flour spill in the kitchen
    ctx.fillStyle = 'rgba(245,240,225,0.9)';
    ctx.beginPath(); ctx.ellipse(patch.w / 2, gy + 7, patch.w / 2, 7, 0, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

function drawPickup(ctx, p, time) {
  if (p.taken) return;
  const bob = Math.sin(time * 3 + p.x) * 4;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  if (p.kind === 'corn') {
    ctx.rotate(0.5);
    ctx.fillStyle = '#f1c40f';
    rr(ctx, -6, -16, 12, 32, 6); ctx.fill();
    ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 1.6;
    for (let i = -10; i < 16; i += 7) { ctx.beginPath(); ctx.moveTo(-6, i); ctx.lineTo(6, i); ctx.stroke(); }
    ctx.fillStyle = '#5f7d2c';
    ctx.beginPath(); ctx.ellipse(0, 18, 5, 9, 0, 0, 6.29); ctx.fill();
  } else { // a slice of pumpkin pie: restores a heart
    ctx.fillStyle = '#e07b26';
    ctx.beginPath();
    ctx.moveTo(-16, 8); ctx.lineTo(16, 8); ctx.lineTo(0, -13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7e3b0';
    ctx.beginPath(); ctx.ellipse(0, 9, 16, 4, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.arc(0, -2, 5.4, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

function drawOven(ctx, hz, sx, time) {
  ctx.save();
  ctx.translate(sx, 0);
  const gy = GROUND_Y;
  // Body and stovetop.
  ctx.fillStyle = '#3d3d44';
  rr(ctx, 0, gy - 118, hz.w, 118, 6); ctx.fill();
  ctx.fillStyle = '#55555e';
  ctx.fillRect(0, gy - 118, hz.w, 14);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#22222a';
    ctx.beginPath(); ctx.arc(18 + i * 28, gy - 111, 8, 0, 6.29); ctx.fill();
  }
  // Door window: glows as the oven heats up.
  const heat = hz.phase === 'idle' ? 0.25 : hz.phase === 'warn' ? 0.55 + Math.sin(time * 18) * 0.2 : 1;
  ctx.fillStyle = `rgba(255,${Math.floor(110 + heat * 90)},40,${0.35 + heat * 0.6})`;
  rr(ctx, 12, gy - 92, hz.w - 24, 56, 6); ctx.fill();
  ctx.strokeStyle = '#22222a'; ctx.lineWidth = 4;
  rr(ctx, 12, gy - 92, hz.w - 24, 56, 6); ctx.stroke();
  ctx.fillStyle = '#cfd6dd';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROAST-O-MATIC', hz.w / 2, gy - 14);
  // Flame jet while firing: drawn in oven-local coordinates, reaching
  // 150px to the left of the door along the floor (matching flameRect).
  if (hz.phase === 'flame') {
    const top = GROUND_Y - 46;
    const flick = Math.sin(time * 40) * 6;
    const grad = ctx.createLinearGradient(-150, 0, 10, 0);
    grad.addColorStop(0, 'rgba(255,80,20,0)');
    grad.addColorStop(1, 'rgba(255,140,30,0.95)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-150, top + 6);
    ctx.lineTo(6, top + 16 + flick * 0.2);
    ctx.lineTo(6, top + 46 - 8);
    ctx.lineTo(-150, top + 46 - 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,80,0.9)';
    ctx.beginPath();
    ctx.moveTo(-116, top + 14);
    ctx.lineTo(6, top + 20);
    ctx.lineTo(6, top + 46 - 14);
    ctx.lineTo(-116, top + 46 - 10);
    ctx.closePath(); ctx.fill();
  } else if (hz.phase === 'warn') {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('!', -18, gy - 66 + Math.sin(time * 14) * 3);
  }
  ctx.restore();
}

function drawGate(ctx, stage, cam, time) {
  const sx = stage.gateX - cam;
  if (sx < -160 || sx > VIEW_W + 60) return;
  ctx.save();
  ctx.translate(sx, 0);
  const gy = GROUND_Y;
  if (stage.theme === 'kitchen') {
    // The back door, standing open onto bright freedom.
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(6, gy - 128, 66, 128);
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(0, gy - 134, 8, 134);
    ctx.fillRect(70, gy - 134, 8, 134);
    ctx.fillRect(0, gy - 134, 78, 8);
    ctx.fillStyle = '#7ec850';
    ctx.fillRect(6, gy - 20, 66, 20);
  } else {
    // An open farm gate with a hand-painted sign.
    ctx.fillStyle = '#9a6a38';
    ctx.fillRect(0, gy - 104, 10, 104);
    ctx.fillRect(84, gy - 104, 10, 104);
    ctx.save();
    ctx.translate(6, gy - 96);
    ctx.rotate(0.5);
    ctx.fillRect(0, 0, 62, 8);
    ctx.fillRect(0, 22, 62, 8);
    ctx.restore();
    ctx.fillStyle = '#f3e2c7';
    rr(ctx, 2, gy - 148, 92, 30, 5); ctx.fill();
    ctx.fillStyle = '#8a4b2a';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM →', 48, gy - 128);
  }
  // Sparkles beckon.
  ctx.fillStyle = 'rgba(255,240,180,0.95)';
  for (let i = 0; i < 3; i++) {
    const px = 16 + i * 26, py = gy - 60 - Math.sin(time * 3 + i * 2) * 12;
    ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

function drawKnife(ctx, k, cam) {
  ctx.save();
  ctx.translate(k.x - cam, k.y);
  ctx.rotate(k.stuck > 0 ? 2.4 : k.angle);
  // Blade and handle of a carving knife.
  ctx.fillStyle = '#dfe6ec';
  ctx.beginPath();
  ctx.moveTo(0, -3); ctx.lineTo(20, -1); ctx.lineTo(22, 2); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  rr(ctx, -11, -2.6, 11, 5.4, 2); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------- HUD
export function drawHUD(ctx, g) {
  const t = g.turkey;
  ctx.save();
  ctx.fillStyle = 'rgba(43,22,8,0.55)';
  rr(ctx, 10, 10, VIEW_W - 20, 56, 12); ctx.fill();

  // Hearts.
  for (let i = 0; i < TURKEY.startHearts; i++) {
    const hx = 36 + i * 30, hy = 38;
    ctx.fillStyle = i < g.hearts ? '#e8433c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 9);
    ctx.bezierCurveTo(hx - 13, hy - 3, hx - 6, hy - 13, hx, hy - 5);
    ctx.bezierCurveTo(hx + 6, hy - 13, hx + 13, hy - 3, hx, hy + 9);
    ctx.fill();
  }

  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${Math.floor(g.score)}`, 140, 30);
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(g.stage.name, 140, 52);

  // Distance progress: a track, a turkey dot and the freedom flag.
  const trackX = 470, trackW = 330;
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  rr(ctx, trackX, 24, trackW, 9, 4); ctx.fill();
  const prog = Math.min(1, (t.x + t.w / 2) / g.stage.gateX);
  ctx.fillStyle = '#7ec850';
  rr(ctx, trackX, 24, trackW * prog, 9, 4); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(trackX + trackW * prog, 28.5, 6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(trackX + trackW, 16); ctx.lineTo(trackX + trackW + 13, 20); ctx.lineTo(trackX + trackW, 25);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillText(`${Math.max(0, Math.round((g.stage.gateX - t.x) / 10))}m to freedom`, trackX + 6, 50);

  // Stamina bar for dashing.
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  rr(ctx, 838, 22, 100, 10, 4); ctx.fill();
  ctx.fillStyle = t.stamina >= TURKEY.dashCost ? '#ffd23e' : '#c9853e';
  rr(ctx, 838, 22, 100 * (t.stamina / TURKEY.staminaMax), 10, 4); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillText('DASH', 838, 46);

  // Chase alarm banner: white-hot text on a dark pill, pulsing but never
  // dipping below 0.8 alpha, so it reads on bright sky and brown tiles.
  if (g.farmer.mode === 'chase') {
    const pulse = 0.8 + Math.sin(g.time * 10) * 0.2;
    ctx.globalAlpha = Math.max(0.8, pulse);
    ctx.fillStyle = 'rgba(43,10,4,0.88)';
    rr(ctx, VIEW_W / 2 - 148, 74, 296, 34, 17); ctx.fill();
    ctx.fillStyle = '#ff6a4d';
    ctx.font = 'bold 23px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('— SPOTTED! RUN! —', VIEW_W / 2, 92);
    ctx.globalAlpha = 1;
  } else if (t.hidden) {
    ctx.fillStyle = '#b7f0a8';
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hidden… hold still…', VIEW_W / 2, 90);
  }
  ctx.restore();
}

// Mid-ground props at half parallax: a split-rail fence and scarecrow
// country on the farm, apple bushes in the orchard, cabinet silhouettes
// in the kitchen — they fill the frame the zoomed camera now shows.
function drawMidLayer(ctx, theme, cam) {
  ctx.save();
  ctx.translate(-((cam * 0.55) % 300), 0);
  for (let base = -300; base < VIEW_W + 300; base += 300) {
    const x = base;
    if (theme === 'kitchen') {
      ctx.fillStyle = 'rgba(60,36,18,0.55)';
      ctx.fillRect(x + 30, 250, 120, 130);
      ctx.fillRect(x + 196, 286, 84, 94);
      ctx.fillStyle = 'rgba(255,220,150,0.25)';
      ctx.fillRect(x + 42, 262, 44, 40);
      ctx.fillRect(x + 100, 262, 38, 40);
    } else {
      // Split-rail fence running the length of the run.
      ctx.strokeStyle = theme === 'farm' ? 'rgba(110,66,30,0.85)' : 'rgba(70,40,50,0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x, 404); ctx.lineTo(x + 300, 398);
      ctx.moveTo(x, 430); ctx.lineTo(x + 300, 424);
      ctx.stroke();
      ctx.fillStyle = theme === 'farm' ? '#7d4c22' : '#4c2c3c';
      for (let px = 6; px < 300; px += 74) ctx.fillRect(x + px, 388, 9, 58);
      if (theme === 'orchard') {
        ctx.fillStyle = 'rgba(90,50,60,0.8)';
        ctx.beginPath(); ctx.arc(x + 240, 396, 30, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#d63c2a';
        ctx.beginPath(); ctx.arc(x + 228, 388, 4.4, 0, 6.29); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 252, 402, 4.4, 0, 6.29); ctx.fill();
      } else {
        // A scarecrow keeping watch over the pumpkin rows.
        ctx.strokeStyle = '#6e4520';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x + 246, 446); ctx.lineTo(x + 246, 372); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 218, 392); ctx.lineTo(x + 274, 384); ctx.stroke();
        ctx.fillStyle = '#c9a061';
        ctx.beginPath(); ctx.arc(x + 246, 362, 11, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#e8b93e';
        ctx.beginPath(); ctx.ellipse(x + 246, 352, 17, 4, 0, 0, 6.29); ctx.fill();
      }
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------- whole frame
export function drawScene(ctx, g) {
  const cam = g.cameraX;
  const stage = g.stage;
  // The world is drawn through the zoom camera; HUD and banners are not.
  ctx.save();
  ctx.translate(0, CAM_TY);
  ctx.scale(ZOOM, ZOOM);
  drawSky(ctx, stage.theme, cam);
  drawFarLayer(ctx, stage.theme, cam);
  drawMidLayer(ctx, stage.theme, cam);
  drawGround(ctx, stage.theme, cam);

  for (const p of stage.slowPatches) {
    const sx = p.x - cam;
    if (sx > -260 && sx < VIEW_W + 60) drawSlowPatch(ctx, p, sx);
  }
  for (const s of stage.hideSpots) {
    const sx = s.x - cam;
    if (sx > -160 && sx < VIEW_W + 60) drawHideSpot(ctx, s, sx, stage.theme);
  }
  for (const ob of stage.obstacles) {
    const sx = ob.x - cam;
    if (sx > -200 && sx < VIEW_W + 60) drawObstacle(ctx, ob, sx);
  }
  for (const hz of stage.hazards) {
    const sx = hz.x - cam;
    if (sx > -300 && sx < VIEW_W + 60) drawOven(ctx, hz, sx, g.time);
  }
  drawGate(ctx, stage, cam, g.time);
  for (const p of stage.pickups) {
    const sx = p.x - cam;
    if (sx > -60 && sx < VIEW_W + 60) drawPickup(ctx, { ...p, x: sx }, g.time);
  }

  drawFarmer(ctx, { ...g.farmer, x: g.farmer.x - cam }, g.time);
  drawTurkey(ctx, { ...g.turkey, x: g.turkey.x - cam }, g.time, g.farmer.mode === 'chase');
  for (const k of g.knives) drawKnife(ctx, k, cam);
  g.particles.draw(ctx, cam);
  ctx.restore();
  drawHUD(ctx, g);

  // Stage intro banner.
  if (g.bannerT > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, g.bannerT);
    ctx.fillStyle = 'rgba(43,22,8,0.72)';
    rr(ctx, 190, 196, 580, 104, 16); ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.fillText(stage.name, VIEW_W / 2, 238);
    ctx.font = '17px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText(stage.sub, VIEW_W / 2, 272);
    ctx.restore();
  }
}
