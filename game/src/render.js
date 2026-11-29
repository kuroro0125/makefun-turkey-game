// render.js — the scene orchestrator for Gobble & Go.
// The actual drawing lives in one-job modules: render-background.js
// (sky, parallax layers, ground), render-objects.js (obstacles, hiding
// spots, pickups, ovens, gate, knives), render-sprites.js (turkey and
// farmer) and render-hud.js (the HUD). This file only composes them
// through the zoom camera, and adds the stage-tint grade, the river,
// the feather decoy and the stage banner.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, ZOOM } from './config.js';
import { drawSky, drawFarLayer, drawMidLayer, drawGround } from './render-background.js';
import { drawObstacle, drawHideSpot, drawSlowPatch, drawPickup, drawOven, drawGate, drawKnife } from './render-objects.js';
import { drawTurkey, drawFarmer } from './render-sprites.js';
import { drawHUD } from './render-hud.js';

export { drawTurkey, drawFarmer } from './render-sprites.js';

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

// Day-progression grade: dawn gold on the farm, bruised-purple dusk in
// the orchard, warm lamplit gloom in the kitchen. One translucent wash
// over the world (never over the HUD) sells the time passing.
const STAGE_TINT = {
  farm: 'rgba(255,170,60,0.07)',
  orchard: 'rgba(90,40,140,0.13)',
  kitchen: 'rgba(30,10,0,0.16)',
};

// The stage-2 river: a band of moving water across the ground line,
// crossed on drifting logs (drawn as obstacles) or waded through slowly.
function drawRiver(ctx, stage, cam, time) {
  if (!stage.river) return;
  const sx = stage.river.x - cam;
  if (sx > VIEW_W || sx + stage.river.w < -60) return;
  ctx.save();
  ctx.translate(sx, 0);
  const gy = GROUND_Y;
  const grad = ctx.createLinearGradient(0, gy - 4, 0, gy + 60);
  grad.addColorStop(0, '#3d7ea6');
  grad.addColorStop(1, '#274b63');
  ctx.fillStyle = grad;
  ctx.fillRect(0, gy - 2, stage.river.w, 62);
  ctx.strokeStyle = 'rgba(220,245,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wx = ((i * 83 + time * 46) % (stage.river.w + 40)) - 20;
    const wy = gy + 8 + (i % 3) * 14;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 10, wy - 4, wx + 20, wy);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RIVER — ride the logs, or wade slowly!', stage.river.w / 2, gy - 10);
  ctx.restore();
}

// The feather decoy: a rustling pile of tail feathers with a cheeky
// fake head bobbing on a stick. To the farmer, for a few seconds,
// this IS the turkey.
export function drawDecoy(ctx, decoy, cam, time) {
  if (!decoy || decoy.life <= 0) return;
  const sx = decoy.x - cam;
  if (sx < -80 || sx > VIEW_W + 40) return;
  const blink = decoy.life < 1 ? Math.floor(time * 10) % 2 === 0 : false;
  ctx.save();
  ctx.translate(sx + 23, GROUND_Y);
  if (blink) ctx.globalAlpha = 0.35;
  // Feather pile.
  ctx.fillStyle = '#a35a2c';
  ctx.beginPath(); ctx.ellipse(0, -8, 24, 11, 0, 0, 6.29); ctx.fill();
  for (let i = -2; i <= 2; i++) {
    const ang = i * 0.34;
    ctx.strokeStyle = i % 2 === 0 ? '#8a4b2a' : '#c96f2e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.lineTo(-8 - Math.sin(ang) * 6 - 16, -26 - Math.cos(ang) * 12);
    ctx.stroke();
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath(); ctx.arc(-24 - Math.sin(ang) * 6, -26 - Math.cos(ang) * 12, 3.2, 0, 6.29); ctx.fill();
  }
  // Fake head on a stick, bobbing like the real thing pecking.
  const bob = Math.sin(time * 6) * 3;
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(14, -30 + bob); ctx.stroke();
  ctx.fillStyle = '#8fa8bc';
  ctx.beginPath(); ctx.arc(16, -36 + bob, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.moveTo(23, -38 + bob); ctx.lineTo(33, -35 + bob); ctx.lineTo(23, -32 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DECOY!', 0, -64 + bob);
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
  drawRiver(ctx, stage, cam, g.time);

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

  drawDecoy(ctx, g.decoy, cam, g.time);
  if (g.cook) drawFarmer(ctx, { ...g.cook, x: g.cook.x - cam }, g.time);
  drawFarmer(ctx, { ...g.farmer, x: g.farmer.x - cam }, g.time);
  drawTurkey(ctx, { ...g.turkey, x: g.turkey.x - cam }, g.time, g.farmer.mode === 'chase');
  for (const k of g.knives) drawKnife(ctx, k, cam);
  g.particles.draw(ctx, cam);
  // Stage tint grade over the world only.
  ctx.fillStyle = STAGE_TINT[stage.theme] || 'rgba(0,0,0,0)';
  ctx.fillRect(cam, -60, VIEW_W, VIEW_H + 120);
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
