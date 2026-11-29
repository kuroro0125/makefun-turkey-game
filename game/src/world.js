// world.js — the three stages of the escape, laid out as data.
// Each stage is a side-scrolling run from the turkey's start to a freedom
// gate: solid obstacles to jump on or over, slow patches, hiding spots
// that break the farmer's line of sight, pickups, and (in the kitchen)
// ovens that belch flame on a timer. The farmyard teaches, the orchard
// presses, the kitchen threatens.

// Obstacle kinds: 'fence' and 'crate' (farm), 'barrel' and 'stump'
// (orchard), 'counter' and 'shelf' (kitchen). All are solid AABBs the
// actors can stand on; heights stay jumpable so no run can soft-lock.
function obstacle(kind, x, w, h) { return { kind, x, y: 452 - h, w, h }; }
// A drifting river log: a solid platform that slides back and forth
// over the water (baseX is home; updateMovingLogs animates x).
function logObstacle(x, range, speed, phase) {
  return { kind: 'log', x, y: 452 - 16, w: 116, h: 16, baseX: x, range, speed, phase };
}
function hideSpot(kind, x, w) { return { kind, x, w }; }        // stand + crouch inside to vanish
function slowPatch(kind, x, w) { return { kind, x, w }; }       // pumpkin patch / flour spill
function pickup(kind, x, y) { return { kind, x, y, taken: false }; }
function oven(x) { return { kind: 'oven', x, w: 92, timer: Math.random() * 2, phase: 'idle', phaseT: 0 }; }

export const STAGES = [
  {
    name: 'Stage 1 — Pumpkin Hollow Farm',
    sub: 'Dawn. Hop the hay-bale maze, hide in the hay, RUN.',
    theme: 'farm',
    length: 2650,
    farmerSpeedScale: 0.94,
    farmerKnifeScale: 1.25,           // longer cooldown: a gentler teacher
    turkeyStart: 90,
    farmerStart: -140,
    obstacles: [
      obstacle('fence', 420, 16, 52),
      obstacle('crate', 760, 56, 54),
      obstacle('crate', 816, 56, 108),
      obstacle('fence', 1180, 16, 52),
      obstacle('crate', 1560, 56, 54),
      obstacle('haybale', 1660, 64, 46),
      obstacle('haybale', 1748, 64, 46),
      obstacle('fence', 1900, 16, 62),
      obstacle('crate', 2180, 56, 54),
      obstacle('crate', 2236, 56, 54),
    ],
    slowPatches: [slowPatch('pumpkins', 980, 190), slowPatch('pumpkins', 1980, 150)],
    hideSpots: [hideSpot('hay', 620, 96), hideSpot('hay', 1360, 96), hideSpot('hay', 2050, 96)],
    pickups: [
      pickup('corn', 500, 400), pickup('corn', 830, 320), pickup('corn', 1090, 416),
      pickup('corn', 1470, 416), pickup('corn', 1700, 416), pickup('pie', 2236, 300),
      pickup('corn', 2400, 416),
    ],
    hazards: [],
  },
  {
    name: 'Stage 2 — The Orchard at Dusk',
    sub: 'A river to cross: ride the drifting logs, or wade and lose time.',
    theme: 'orchard',
    river: { x: 1520, w: 330 },
    length: 3250,
    farmerSpeedScale: 1.0,
    farmerKnifeScale: 1.0,
    turkeyStart: 90,
    farmerStart: -160,
    obstacles: [
      obstacle('stump', 380, 62, 44),
      obstacle('barrel', 700, 52, 62),
      obstacle('fence', 1040, 16, 58),
      obstacle('barrel', 1330, 52, 62),
      obstacle('barrel', 1382, 52, 124),
      logObstacle(1545, 55, 0.9, 0),
      logObstacle(1700, 55, 0.9, 2.4),
      obstacle('stump', 1760, 62, 44),
      obstacle('fence', 2080, 16, 58),
      obstacle('barrel', 2400, 52, 62),
      obstacle('stump', 2720, 62, 44),
      obstacle('fence', 2960, 16, 58),
    ],
    slowPatches: [slowPatch('pumpkins', 860, 170), slowPatch('pumpkins', 2200, 190), slowPatch('mud', 1560, 170)],
    hideSpots: [hideSpot('barrelhide', 560, 92), hideSpot('hay', 1180, 96), hideSpot('barrelhide', 1900, 92), hideSpot('hay', 2580, 96)],
    pickups: [
      pickup('corn', 460, 380), pickup('corn', 760, 340), pickup('corn', 1210, 416),
      pickup('pie', 1382, 280), pickup('corn', 1660, 416), pickup('corn', 1980, 416),
      pickup('corn', 2300, 416), pickup('corn', 2620, 416), pickup('pie', 2860, 380),
    ],
    hazards: [],
  },
  {
    name: 'Stage 3 — The Kitchen of Doom',
    sub: 'The oven is lit — and Mrs Bramble guards the door. A pincer!',
    cookPatrol: { minX: 1980, maxX: 2720, startX: 2620 },
    theme: 'kitchen',
    length: 3050,
    farmerSpeedScale: 1.06,
    farmerKnifeScale: 0.85,           // knives come faster in here
    turkeyStart: 90,
    farmerStart: -170,
    obstacles: [
      obstacle('counter', 430, 120, 84),
      obstacle('shelf', 760, 90, 120),
      obstacle('counter', 1150, 120, 84),
      obstacle('shelf', 1620, 90, 120),
      obstacle('counter', 2050, 120, 84),
      obstacle('counter', 2480, 120, 84),
      obstacle('shelf', 2760, 90, 120),
    ],
    slowPatches: [slowPatch('flour', 950, 170), slowPatch('flour', 1850, 170), slowPatch('flour', 2280, 150)],
    hideSpots: [hideSpot('cupboard', 620, 92), hideSpot('cupboard', 1420, 92), hideSpot('cupboard', 2220, 92), hideSpot('cupboard', 2620, 92)],
    pickups: [
      pickup('corn', 500, 330), pickup('corn', 830, 290), pickup('corn', 1230, 330),
      pickup('pie', 1670, 290), pickup('corn', 1960, 416), pickup('corn', 2130, 330),
      pickup('corn', 2560, 330), pickup('corn', 2850, 416),
    ],
    hazards: [oven(980), oven(1900)],
  },
];

// Deep-copies a stage definition so a restart gets fresh pickups and ovens.
export function buildStage(index) {
  const def = STAGES[index];
  return {
    ...def,
    obstacles: def.obstacles.map((o) => ({ ...o })),
    slowPatches: def.slowPatches.map((o) => ({ ...o })),
    hideSpots: def.hideSpots.map((o) => ({ ...o })),
    pickups: def.pickups.map((o) => ({ ...o })),
    hazards: def.hazards.map((o) => ({ ...o })),
    river: def.river ? { ...def.river } : null,
    cookPatrol: def.cookPatrol ? { ...def.cookPatrol } : null,
    time: 0,
    gateX: def.length - 130,
  };
}

// Is an actor's centre over the stage's river (stage 2 only)?
export function inRiver(stage, a) {
  if (!stage.river) return false;
  const cx = a.x + a.w / 2;
  return cx >= stage.river.x && cx <= stage.river.x + stage.river.w;
}

// Drifting logs: each log obstacle slides on a sine around its home x.
// Actors standing on one are not carried (they must hop along), which
// keeps the crossing a timing challenge rather than a free ride.
export function updateMovingLogs(stage, dt) {
  stage.time = (stage.time || 0) + dt;
  for (const ob of stage.obstacles) {
    if (ob.kind === 'log') {
      ob.x = ob.baseX + Math.sin(stage.time * ob.speed + ob.phase) * ob.range;
    }
  }
}

// Updates oven hazards: idle -> warning glow -> flame jet -> cooldown.
// Returns nothing; the render and the hit test read hazard.phase/phaseT.
export function updateHazards(stage, dt, sound) {
  for (const hz of stage.hazards) {
    hz.phaseT += dt;
    if (hz.phase === 'idle' && hz.phaseT > 2.3) { hz.phase = 'warn'; hz.phaseT = 0; }
    else if (hz.phase === 'warn' && hz.phaseT > 0.75) {
      hz.phase = 'flame'; hz.phaseT = 0;
      if (sound) sound.ovenRoar();
    } else if (hz.phase === 'flame' && hz.phaseT > 1.15) { hz.phase = 'idle'; hz.phaseT = 0; }
  }
}

// The rectangle an oven's flame jet occupies while it is firing.
export function flameRect(hz) {
  return { x: hz.x - 150, y: 452 - 46, w: 150, h: 46 };
}
