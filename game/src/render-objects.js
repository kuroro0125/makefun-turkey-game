// render-objects.js — the world's furniture: obstacles, hiding spots,
// slow patches, pickups, ovens, the freedom gate and thrown knives.

import { VIEW_W, GROUND_Y, PALETTE } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawObstacle(ctx, ob, sx) {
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
  } else if (ob.kind === 'log') {
    // A drifting river log: rounded, ringed, slightly bobbing is faked
    // by its slow horizontal drift (see world.js updateMovingLogs).
    ctx.fillStyle = '#7a4a26';
    rr(ctx, 0, ob.y, ob.w, ob.h, 9); ctx.fill();
    ctx.fillStyle = '#c9a061';
    ctx.beginPath(); ctx.ellipse(6, ob.y + ob.h / 2, 5, ob.h / 2 - 3, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ob.w - 6, ob.y + ob.h / 2, 5, ob.h / 2 - 3, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(70,40,10,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, ob.y + 4); ctx.lineTo(14, ob.y + ob.h - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ob.w - 14, ob.y + 4); ctx.lineTo(ob.w - 14, ob.y + ob.h - 4); ctx.stroke();
  } else if (ob.kind === 'haybale') {
    // A round hay bale: part of the stage-1 bale maze.
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath(); ctx.ellipse(ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c9932b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(ob.w / 2, ob.y + ob.h / 2, ob.w / 2 - 8, ob.h / 2 - 8, 0, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ob.w / 2, ob.y + ob.h / 2, ob.w / 4, ob.h / 4, 0, 0, 6.29); ctx.stroke();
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

export function drawHideSpot(ctx, spot, sx, theme) {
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

export function drawSlowPatch(ctx, patch, sx) {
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

export function drawPickup(ctx, p, time) {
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

export function drawOven(ctx, hz, sx, time) {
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

export function drawGate(ctx, stage, cam, time) {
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

export function drawKnife(ctx, k, cam) {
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

