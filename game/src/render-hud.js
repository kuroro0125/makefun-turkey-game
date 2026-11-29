// render-hud.js — the in-play heads-up display: hearts, score, the
// distance-to-freedom track, the dash stamina bar and chase banners.

import { VIEW_W, PALETTE, TURKEY } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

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

  // Feather-decoy stock: the signature move, always visible so players
  // remember it exists at the exact moment the farmer closes in.
  ctx.fillStyle = 'rgba(43,22,8,0.55)';
  rr(ctx, 10, 74, 216, 26, 10); ctx.fill();
  ctx.fillStyle = (g.decoysLeft || 0) > 0 ? '#ffd23e' : 'rgba(255,243,214,0.4)';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`F — FEATHER DECOY × ${g.decoysLeft || 0}`, 20, 88);
  if (g.decoy && g.decoy.life > 0) {
    ctx.fillStyle = '#b7f0a8';
    ctx.fillText('HE IS CHASING THE DECOY!', 20, 88 + 0); // overlays count while active
    ctx.fillStyle = 'rgba(43,22,8,0.55)';
    rr(ctx, 10, 74, 216, 26, 10); ctx.fill();
    ctx.fillStyle = '#b7f0a8';
    ctx.fillText(`DECOY LIVE ${g.decoy.life.toFixed(1)}s — RUN!`, 20, 88);
  }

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
