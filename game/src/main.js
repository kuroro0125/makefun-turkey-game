// main.js — Gobble & Go: The Great Turkey Escape.
// Wires the modules together: the state machine (title -> playing ->
// stage clear -> caught/escaped), the camera, the score, oven hits,
// pause/mute, menu clicks, and the frame loop. All art, sound and AI
// live in their own files; this one only conducts.

import { VIEW_W, VIEW_H, STAGE_COUNT, SCORE, WORLD_VIEW_W } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Particles } from './particles.js';
import { buildStage, updateHazards, flameRect, updateMovingLogs } from './world.js';
import { createTurkey, updateTurkey, hurtTurkey } from './turkey.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { dropDecoy, updateDecoy, DECOY_PER_STAGE } from './decoy.js';
import { createCook, updateCook } from './cook.js';
import { updateKnives } from './projectiles.js';
import { drawScene, BUTTONS } from './render.js';
import { drawTitle, drawHelp, drawPause, drawEnd } from './screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const g = {
  state: 'title',           // title | help | playing | paused | stageclear | game-over | win
  input: new Input(canvas),
  sound: new SoundBank(),
  particles: new Particles(),
  stage: null,
  stageIndex: 0,
  turkey: null,
  farmer: null,
  cook: null,               // stage 3 only: Mrs Bramble, the pincer chaser
  decoy: null,              // the active feather decoy, if one is rustling
  decoysLeft: DECOY_PER_STAGE,
  decoysFooled: 0,
  knives: [],
  cameraX: 0,
  score: 0,
  hearts: 3,
  elapsed: 0,
  time: 0,
  bannerT: 0,
  stageClearT: 0,
  shake: 0,
  won: false,
  endCause: null,
  progress: 0,
  cornEaten: 0,
  closeCalls: 0,
  lastTurkeyX: 0,
  best: loadBest(),         // {score, time} from localStorage, or null
  newBest: false,
  endRun: endGame,
};

// The replay hook: the best finished run (score, and its time) persists
// across sessions and is shown on the title and end screens.
function loadBest() {
  try {
    const raw = window.localStorage.getItem('gobble-go-best');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed.score === 'number' && typeof parsed.time === 'number') return parsed;
  } catch { /* storage unavailable: the game simply keeps no record */ }
  return null;
}

function saveBest() {
  g.newBest = false;
  if (g.best && g.score <= g.best.score) return;
  g.best = { score: Math.floor(g.score), time: Math.round(g.elapsed * 10) / 10 };
  g.newBest = true;
  try {
    window.localStorage.setItem('gobble-go-best', JSON.stringify(g.best));
  } catch { /* ignore: best still shows for this session */ }
}
g.stage = buildStage(0);
g.turkey = createTurkey(g.stage.turkeyStart);
g.farmer = createFarmer(g.stage.farmerStart);

function loadStage(index) {
  g.stageIndex = index;
  g.stage = buildStage(index);
  g.turkey = createTurkey(g.stage.turkeyStart);
  g.farmer = createFarmer(g.stage.farmerStart);
  // Stage 3's pincer: the Cook patrols the last stretch before the gate.
  g.cook = g.stage.cookPatrol
    ? createCook(g.stage.cookPatrol.startX, g.stage.cookPatrol.minX, g.stage.cookPatrol.maxX)
    : null;
  g.decoy = null;
  g.decoysLeft = DECOY_PER_STAGE;
  g.knives = [];
  g.cameraX = 0;
  g.lastTurkeyX = g.turkey.x;
  g.bannerT = 2.4;
}

function startRun() {
  g.score = 0;
  g.hearts = 3;
  g.elapsed = 0;
  g.newBest = false;
  g.cornEaten = 0;
  g.closeCalls = 0;
  g.decoysFooled = 0;
  loadStage(0);
  g.state = 'playing';
  g.sound.gobble();
}

// The end of a run: victory (state 'win', the YOU WIN screen) or
// defeat (state 'game-over', the GAME OVER screen). Both are drawn by
// screens.js drawEnd and both offer restart / back-to-title.
function endGame(won, cause) {
  if (g.state === 'game-over' || g.state === 'win') return;
  g.won = won;
  g.endCause = cause;
  g.progress = (g.stageIndex + Math.min(1, g.turkey.x / g.stage.gateX)) / STAGE_COUNT;
  g.state = won ? 'win' : 'game-over';
  if (won) {
    g.score += SCORE.escapeBonus;
    g.sound.escapeFanfare();
  } else {
    g.sound.caughtSting();
  }
  saveBest();   // after the escape bonus lands, so the record is honest
}
// turkey.js reaches this through g.endRun (kept as the property name).
g.endRun = endGame;

function checkOvenHits() {
  const t = g.turkey;
  for (const hz of g.stage.hazards) {
    if (hz.phase !== 'flame') continue;
    const fr = flameRect(hz);
    if (t.x < fr.x + fr.w && t.x + t.w > fr.x && t.y + t.h > fr.y && t.y < fr.y + fr.h) {
      hurtTurkey(g, 'oven');
    }
  }
}

function updatePlaying(dt) {
  g.elapsed += dt;
  g.bannerT = Math.max(0, g.bannerT - dt);
  // The signature move: F drops a feather decoy (see decoy.js).
  if (g.input.wasPressed('KeyF')) dropDecoy(g);
  updateTurkey(g, dt);
  updateDecoy(g, dt);
  updateFarmer(g, dt);
  if (g.cook) updateCook(g, dt);
  updateMovingLogs(g.stage, dt);
  updateKnives(g, dt);
  updateHazards(g.stage, dt, g.sound);
  checkOvenHits();

  // Distance trickle: every metre of escape is worth a little.
  const dx = Math.max(0, g.turkey.x - g.lastTurkeyX);
  g.score += dx * SCORE.perPixel;
  g.lastTurkeyX = g.turkey.x;

  // Camera trails the turkey, biased toward where it is heading. The
  // view is zoomed (see render.js), so it spans WORLD_VIEW_W world px.
  const target = g.turkey.x + g.turkey.w / 2 - WORLD_VIEW_W * 0.36;
  g.cameraX += (target - g.cameraX) * Math.min(1, dt * 7);
  g.cameraX = Math.max(0, Math.min(g.stage.length - WORLD_VIEW_W, g.cameraX));

  g.sound.chasing = g.farmer.mode === 'chase';
  g.sound.updateMusic(dt, true);

  // Reached the freedom gate?
  if (g.turkey.x + g.turkey.w >= g.stage.gateX) {
    g.score += SCORE.stageClear;
    if (g.stageIndex >= STAGE_COUNT - 1) {
      endGame(true, null);
    } else {
      g.state = 'stageclear';
      g.stageClearT = 1.9;
      g.sound.stageClear();
      g.particles.popup(g.turkey.x, g.turkey.y - 24, 'STAGE CLEAR!', '#b7f0a8');
    }
  }
}

function update(dt) {
  g.time += dt;
  g.shake = Math.max(0, g.shake - dt);
  const input = g.input;

  if (input.wasPressed('KeyM')) g.sound.toggleMute();

  switch (g.state) {
    case 'title':
      g.particles.update(dt, 0, VIEW_W);
      if (input.clickIn(BUTTONS.start.x, BUTTONS.start.y, BUTTONS.start.w, BUTTONS.start.h)) {
        g.sound.ensure(); g.sound.click(); startRun();
      } else if (input.clickIn(BUTTONS.help.x, BUTTONS.help.y, BUTTONS.help.w, BUTTONS.help.h)) {
        g.sound.ensure(); g.sound.click(); g.state = 'help';
      } else if (input.confirmPressed()) {
        g.sound.ensure(); startRun();
      }
      break;
    case 'help':
      if (input.clickIn(BUTTONS.back.x, BUTTONS.back.y, BUTTONS.back.w, BUTTONS.back.h) || input.confirmPressed()) {
        g.sound.click();
        g.state = 'title';
      }
      break;
    case 'playing':
      if (input.wasPressed('KeyP', 'Escape')) { g.state = 'paused'; break; }
      updatePlaying(dt);
      g.particles.update(dt, g.cameraX, VIEW_W);
      break;
    case 'stageclear':
      g.stageClearT -= dt;
      g.particles.update(dt, g.cameraX, VIEW_W);
      if (g.stageClearT <= 0) {
        loadStage(g.stageIndex + 1);
        g.state = 'playing';
      }
      break;
    case 'paused':
      if (input.wasPressed('KeyP', 'Escape') ||
          input.clickIn(BUTTONS.resume.x, BUTTONS.resume.y, BUTTONS.resume.w, BUTTONS.resume.h)) {
        g.sound.click();
        g.state = 'playing';
      }
      break;
    case 'game-over':
    case 'win':
      g.particles.update(dt, g.cameraX, VIEW_W);
      if (input.clickIn(BUTTONS.again.x, BUTTONS.again.y, BUTTONS.again.w, BUTTONS.again.h)) {
        g.sound.ensure(); g.sound.click(); startRun();
      } else if (input.clickIn(BUTTONS.menu.x, BUTTONS.menu.y, BUTTONS.menu.w, BUTTONS.menu.h)) {
        g.sound.click();
        g.state = 'title';
      } else if (input.wasPressed('KeyR', 'Enter')) {
        startRun();
      }
      break;
  }
  input.endFrame();
}

function draw() {
  ctx.save();
  if (g.shake > 0) {
    const s = g.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  switch (g.state) {
    case 'title': drawTitle(ctx, g); break;
    case 'help': drawHelp(ctx, g); break;
    case 'playing':
    case 'stageclear':
      drawScene(ctx, g);
      if (g.state === 'stageclear') {
        ctx.fillStyle = 'rgba(43,60,20,0.35)';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.fillStyle = '#eaffd0';
        ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STAGE CLEAR!', VIEW_W / 2, 250);
        ctx.font = '19px "Trebuchet MS", sans-serif';
        ctx.fillText('…but the farmer is right behind you. Keep going!', VIEW_W / 2, 286);
      }
      break;
    case 'paused':
      drawScene(ctx, g);
      drawPause(ctx, g);
      break;
    case 'game-over':
    case 'win':
      drawScene(ctx, g);
      drawEnd(ctx, g);
      break;
  }
  ctx.restore();
}

// Debug/testing hook: lets a headless play-test driver read live state
// and start runs / load stages, so screenshots and smoke plays always
// come from the real game state rather than a staged mock-up.
window.__gobble = { g, startRun, loadStage };

let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.033, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
