// particles.js — feather bursts, dust puffs, drifting autumn leaves and
// floating score popups ("+50", "Close call!"). Pure decoration and
// feedback: nothing here touches gameplay state.

export class Particles {
  constructor() {
    this.items = [];    // {x,y,vx,vy,life,maxLife,size,color,kind,spin}
    this.popups = [];   // {x,y,life,text,color}
    this.leafTimer = 0;
  }

  burst(x, y, count, colors, speed = 190, kind = 'feather') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.35 + Math.random() * 0.75);
      this.items.push({
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        life: 0, maxLife: 0.55 + Math.random() * 0.5,
        size: 3 + Math.random() * 4,
        color: colors[(Math.random() * colors.length) | 0],
        kind, spin: Math.random() * 6.28,
      });
    }
  }

  feathers(x, y, count = 10) {
    this.burst(x, y, count, ['#f5e6c8', '#e8d5a8', '#c96f2e', '#a34d1f']);
  }

  dust(x, y, count = 6) {
    this.burst(x, y, count, ['#cbb590', '#b39b72'], 90, 'dust');
  }

  spark(x, y, count = 8) {
    this.burst(x, y, count, ['#ffd23e', '#ff9f1c', '#fff3d6'], 240, 'spark');
  }

  popup(x, y, text, color = '#fff3d6') {
    // Queue with a vertical slot: simultaneous popups (a decoy drop, the
    // farmer's shout and the FOOLED bonus often land in the same second)
    // used to stack on the exact same pixels and read as one smudge.
    // Each new popup takes the next free slot above the previous one and
    // starts a few frames later, so the stack reads top-to-bottom in the
    // order the events happened.
    const active = this.popups.filter((p) => p.life >= 0);
    const slot = active.length % 4;
    this.popups.push({
      x, y: y - slot * 24, life: -slot * 0.12, text, color, slot,
    });
    // Never let a long chain bury the screen: drop the oldest beyond six.
    if (this.popups.length > 6) this.popups.splice(0, this.popups.length - 6);
  }

  update(dt, cameraX, viewW) {
    // Ambient falling leaves keep the autumn mood moving even at rest.
    this.leafTimer -= dt;
    if (this.leafTimer <= 0) {
      this.leafTimer = 0.5 + Math.random() * 0.7;
      this.items.push({
        x: cameraX + Math.random() * viewW, y: -10,
        vx: -24 - Math.random() * 30, vy: 26 + Math.random() * 30,
        life: 0, maxLife: 7,
        size: 4 + Math.random() * 4,
        color: ['#c0392b', '#e67e22', '#f1c40f', '#d35400'][(Math.random() * 4) | 0],
        kind: 'leaf', spin: Math.random() * 6.28,
      });
    }
    for (const p of this.items) {
      p.life += dt;
      p.spin += dt * 3;
      if (p.kind === 'leaf') {
        p.x += (p.vx + Math.sin(p.spin) * 18) * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'dust') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 40 * dt;
      } else {
        p.vy += 420 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
    }
    this.items = this.items.filter((p) => p.life < p.maxLife);
    for (const p of this.popups) { p.life += dt; if (p.life > 0) p.y -= 34 * dt; }
    this.popups = this.popups.filter((p) => p.life < 1.15);
  }

  draw(ctx, cameraX) {
    for (const p of this.items) {
      const fade = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.4));
      ctx.translate(p.x - cameraX, p.y);
      ctx.rotate(p.spin);
      ctx.fillStyle = p.color;
      if (p.kind === 'dust') {
        ctx.beginPath(); ctx.arc(0, 0, p.size * (0.6 + p.life), 0, 6.29); ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, 6.29); ctx.fill();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    for (const p of this.popups) {
      if (p.life < 0) continue;   // queued: waiting for its slot to clear
      ctx.globalAlpha = Math.max(0, 1 - p.life / 1.15);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = 'rgba(60,30,5,0.85)';
      ctx.lineWidth = 3;
      ctx.strokeText(p.text, p.x - cameraX, p.y);
      ctx.fillText(p.text, p.x - cameraX, p.y);
    }
    ctx.restore();
  }
}
