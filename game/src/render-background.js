// render-background.js — the scrolling world behind the chase: sky,
// far and mid parallax layers and the ground, for the dawn farm, the
// dusk orchard and the lamplit kitchen.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE } from './config.js';

export function drawSky(ctx, theme, cam) {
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

export function drawFarLayer(ctx, theme, cam) {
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

export function drawGround(ctx, theme, cam) {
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


export function drawMidLayer(ctx, theme, cam) {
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

