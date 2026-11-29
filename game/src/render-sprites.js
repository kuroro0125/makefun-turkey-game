// render-sprites.js — the two actors of Gobble & Go, drawn with canvas
// shapes: the turkey with its fanned tail and Farmer Bramble with his
// carving fork, alert punctuation and poke wind-up tell.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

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
  // Overalls. (The Cook — stage 3's second chaser — wears a teal apron.)
  ctx.fillStyle = f.cook ? '#e8e2d2' : '#33526e';
  rr(ctx, cx - 15, feetY - 52, 30, 26, 4); ctx.fill();
  // Plaid shirt torso.
  ctx.fillStyle = f.cook ? '#2e7d6b' : ch ? '#b03024' : '#c94f30';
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
  ctx.fillStyle = f.cook ? '#f5f0e2' : '#e8b93e';
  ctx.beginPath(); ctx.ellipse(cx, feetY - 97, 19, 4.6, 0, 0, 6.29); ctx.fill();
  rr(ctx, cx - 10, feetY - 110, 20, 10, 3); ctx.fill();
  if (f.cook) { // a tall chef's hat instead of the straw crown
    ctx.fillStyle = '#f5f0e2';
    rr(ctx, cx - 9, feetY - 124, 18, 16, 5); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, feetY - 122, 10, 0, 6.29); ctx.fill();
  }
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

