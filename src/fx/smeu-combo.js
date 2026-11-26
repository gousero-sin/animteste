// Peças dos combos fluidos do Smeu, cada uma do mundo dele e opaca com contorno de tinta: as marcas de mordida douradas das
// Três Mordidas, a ponte vermelha arqueada, o lodo do rio com mãos de sombra, as lanternas de lótus que erguem, a porta de
// correr de papel, o redemoinho de papel-moeda, a balsa de lanternas, a ficha de madeira da casa de banhos, a revoada de
// pássaros de papel e o vapor quente do banho. Os golpes estão em moves/smeu-plus.js e moves/smeu-combos.js.
'use strict';

const smuFoeView = F => (typeof G !== 'undefined' && G.views ? G.views[1 - F.slot] : null);
const smuMoveOn = (env, slot, id, f1) => { const M = env.M, F = M && M.fighters[slot]; return !!F && F.st === 'attack' && F.mv === id && F.mf <= f1; };

// ---------- Três Mordidas: marcas de mordida douradas que ficam no ar e estouram em moedas ----------
FXD.smuBiteMark = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, x = e.x, y = e.y, r = e.r, grow = Ease.back(Math.min(1, age / 0.12));
    if (!smuMoveOn(env, e.slot, 'LC', 33) && age > 0.15) { e.life = Math.min(e.life, age + 0.12); }
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    ctx.translate(x, y); ctx.rotate(e.rot); ctx.scale(grow, grow);
    // meia-lua de dentes: o arco de cima e o de baixo
    for (const sy of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8, a = Math.PI * (1 + u) * 0.5 + (sy > 0 ? Math.PI : 0); pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.5 + sy * 6]); }
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 7; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = '#f2c13d'; ctx.lineWidth = 4; poly(ctx, pts); ctx.stroke();
      for (let i = 1; i < 8; i += 2) { const p = pts[i]; ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.moveTo(p[0] - 3, p[1]); ctx.lineTo(p[0], p[1] - sy * 7); ctx.lineTo(p[0] + 3, p[1]); ctx.fill(); }
    }
  },
};
function smuMarkOnFoe(F, i) {
  const V = smuFoeView(F);
  if (!V || !V.S) return;
  const S = V.S, c = smuMix(S.neck, S.hip, 0.2 + i * 0.25);
  Effects.spawn('smuBiteMark', { slot: F.slot, x: c[0] + (i - 1) * 8, y: c[1], r: 22, rot: (i - 1) * 0.5, life: 0.9 });
}
Object.assign(FXP.moves, {
  smuGoldSnapA(F, view) { FXP.moves.smuSnap(F, view); smuMarkOnFoe(F, 0); },
  smuGoldSnapB(F, view) { FXP.moves.smuSnap(F, view); smuMarkOnFoe(F, 1); },
  smuGoldSnapC(F, view) { FXP.moves.smuSnap(F, view); smuMarkOnFoe(F, 2); },
});

// ---------- Ponte Vermelha: a ponte arqueada nasce sob ele e o leva por cima ----------
function smuDrawBridge(ctx, x0, x1, h, rise, t) {
  if (rise <= 0.01) return;
  const H = h * rise, pts = [], n = 16;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(x0, x1, u), -Math.sin(u * Math.PI) * H]); }
  // o arco de madeira laqueada: tábuas, a viga de baixo e o corrimão vermelho com os pilares
  const deck = pts.map(p => [p[0], p[1] - 8]);
  smuInk(ctx, catmullPts(deck.concat(pts.slice().reverse().map(p => [p[0], p[1] + 10])), 1), '#7a2a1c', 3);
  ctx.strokeStyle = '#3a120a'; ctx.lineWidth = 1.4;
  for (let i = 1; i < n; i++) { const p = pts[i]; poly(ctx, [[p[0], p[1] - 8], [p[0], p[1] + 9]]); ctx.stroke(); }
  // o vão de baixo (o arco da ponte em meia-lua, com o reflexo)
  const under = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; under.push([lerp(x0 + (x1 - x0) * 0.18, x1 - (x1 - x0) * 0.18, u), -Math.sin(u * Math.PI) * H * 0.6 + 10]); }
  ctx.strokeStyle = '#1a0806'; ctx.lineWidth = 3; poly(ctx, under); ctx.stroke();
  // corrimão
  const rail = pts.map(p => [p[0], p[1] - 34 * rise]);
  ctx.strokeStyle = '#1a0806'; ctx.lineWidth = 7; poly(ctx, rail); ctx.stroke();
  ctx.strokeStyle = '#c8202c'; ctx.lineWidth = 4; poly(ctx, rail); ctx.stroke();
  for (let i = 0; i <= n; i += 4) {
    const p = pts[i], q = rail[i];
    ctx.strokeStyle = '#1a0806'; ctx.lineWidth = 6; poly(ctx, [[p[0], p[1] - 8], q]); ctx.stroke();
    ctx.strokeStyle = '#c8202c'; ctx.lineWidth = 3.4; poly(ctx, [[p[0], p[1] - 8], q]); ctx.stroke();
    // a lanterninha pendurada em cada pilar
    ctx.fillStyle = '#1a0806'; ctx.beginPath(); ctx.ellipse(q[0], q[1] - 7, 6, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f6c24a'; ctx.beginPath(); ctx.ellipse(q[0], q[1] - 7, 4.4, 6.4 + Math.sin(t * 6 + i) * 0.4, 0, 0, TAU); ctx.fill();
  }
}
FXD.smuBridge = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age, env) {
    const on = smuMoveOn(env, e.slot, 'LCF', 40);
    if (!on && !e.gone) { e.gone = age; }
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.3, 0, 1) : 0;
    const rise = Ease.back(Math.min(1, age / 0.25)) * (1 - out);
    const F = env.M.fighters[e.slot], x0 = e.x0, x1 = Math.max(x0 + 1, F.x + F.face * 260) ;
    smuDrawBridge(ctx, Math.min(x0, x1), Math.max(x0, x1), 46, rise, env.time);
  },
};
Object.assign(FXP.moves, {
  smuBridgeRise(F) { Effects.spawn('smuBridge', { slot: F.slot, x0: F.x - F.face * 70, life: 1.4 }); Sound.sfx('smuBridge', 0.9); },
  smuBridgeDrop(F, view) {
    Effects.spawn('smuNotes', { x: F.x + F.face * 60, y: -40, n: 10, dir: -90, spread: 3, speed: 300, life: 1.1, size: 9 });
    Particles.burst(PT.DEBRIS, F.x + F.face * 80, -30, 10, { dir: -90, spread: 160, speed: 420, size: 5, life: 1, drag: 0.5, grav: 1500, spin: 14, rgb: [200, 32, 44] });
    void view;
  },
});

// ---------- Lodo do Rio: a lama preta corre até ele e mãos de lama seguram as canelas ----------
// a poça: lama preta lustrosa, de borda irregular, com ondas que abrem em volta
FXD.smuMudPool = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[1 - e.slot], on = smuMoveOn(env, e.slot, 'LCD', 34);
    if (!on && e.gone === undefined) e.gone = age;
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.4, 0, 1) : 0, spread = Ease.o(Math.min(1, age / 0.3)) * (1 - out);
    if (spread <= 0.01) return;
    const x = D.x, w = 120 * spread, t = env.time, rr = rng(e.seed);
    // ondas que saem da poça
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.9 + i / 3) % 1, rw = w * (1 + ph * 0.9);
      ctx.strokeStyle = `rgba(20,26,46,${0.45 * (1 - ph) * spread})`; ctx.beginPath(); ctx.ellipse(x, 1, rw, 6 + ph * 5, 0, 0, TAU); ctx.stroke();
    }
    const pts = [];
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, k = 0.82 + rr() * 0.3 + Math.sin(t * 2 + i) * 0.04; pts.push([x + Math.cos(a) * w * k, 1 + Math.sin(a) * 9 * k]); }
    smuInk(ctx, catmullPts(pts.concat([pts[0]]), 2), '#10141f', 2.4, '#05070f');
    // o brilho molhado em cima da poça
    ctx.fillStyle = 'rgba(150,175,225,0.55)'; ctx.beginPath(); ctx.ellipse(x - w * 0.3, -2, w * 0.28, 2.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(220,232,255,0.6)'; ctx.beginPath(); ctx.ellipse(x - w * 0.35, -2.5, w * 0.08, 1.2, 0, 0, TAU); ctx.fill();
  },
};
// uma mão de lama: o braço sai da poça em curva, a palma aberta e quatro dedos compridos que fecham em volta da canela, o
// polegar do outro lado, brilho molhado no dorso e a lama escorrendo em gotas
function smuMudHand(ctx, base, tip, side, grip, t, seed) {
  const mid = [lerp(base[0], tip[0], 0.45) - side * 10 + Math.sin(t * 3 + seed) * 4, lerp(base[1], tip[1], 0.55)];
  const arm = catmullPts([base, mid, tip], 4);
  ctx.fillStyle = '#05070f'; taper(ctx, arm, 30, 17); ctx.fill();
  ctx.fillStyle = '#161c30'; taper(ctx, arm, 24, 12.5); ctx.fill();
  // lama que escorre pelo braço (gotas grossas descendo)
  for (let d = 0; d < 3; d++) {
    const u = ((t * 0.7 + d * 0.33 + seed * 0.1) % 1), p = arm[Math.min(arm.length - 1, Math.floor((1 - u) * (arm.length - 1)))];
    ctx.fillStyle = '#0b0f1a'; ctx.beginPath(); ctx.ellipse(p[0] + side * 9, p[1], 4.5, 7, 0, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(160,185,235,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  poly(ctx, arm.slice(1, -2).map(p => [p[0] - side * 6, p[1]])); ctx.stroke();
  const dir = Math.atan2(tip[1] - mid[1], tip[0] - mid[0]);
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(dir);
  // a palma
  ctx.fillStyle = '#05070f'; ctx.beginPath(); ctx.ellipse(8, 0, 15, 13, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#161c30'; ctx.beginPath(); ctx.ellipse(8, 0, 12.5, 10.5, 0, 0, TAU); ctx.fill();
  // quatro dedos compridos, curvando para fechar (side: para que lado eles dobram)
  for (let j = 0; j < 4; j++) {
    const a = (j - 1.5) * 0.24, L = j === 1 || j === 2 ? 34 : 28;
    const p0 = [17, (j - 1.5) * 6], c1 = a + side * grip * 0.9, c2 = a + side * grip * 1.9;
    const p1 = [p0[0] + Math.cos(a) * L * 0.45, p0[1] + Math.sin(a) * L * 0.45];
    const p2 = [p1[0] + Math.cos(c1) * L * 0.33, p1[1] + Math.sin(c1) * L * 0.33];
    const p3 = [p2[0] + Math.cos(c2) * L * 0.25, p2[1] + Math.sin(c2) * L * 0.25];
    const fp = catmullPts([p0, p1, p2, p3], 3);
    ctx.fillStyle = '#05070f'; taper(ctx, fp, 9, 3.4); ctx.fill();
    ctx.fillStyle = '#1b2440'; taper(ctx, fp, 6, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(170,195,245,0.7)'; ctx.lineWidth = 1.4; poly(ctx, fp.slice(1, -2).map(p => [p[0], p[1] - 2])); ctx.stroke();
  }
  // o polegar, do outro lado
  const th = catmullPts([[6, -side * 9], [16, -side * 20], [26, -side * 20 + side * grip * 10]], 3);
  ctx.fillStyle = '#05070f'; taper(ctx, th, 9, 3.4); ctx.fill();
  ctx.fillStyle = '#1b2440'; taper(ctx, th, 6, 2); ctx.fill();
  // o lustro da lama no dorso
  ctx.fillStyle = 'rgba(200,218,255,0.75)'; ctx.beginPath(); ctx.ellipse(5, -side * 4, 6, 2.2, -0.3 * side, 0, TAU); ctx.fill();
  ctx.restore();
  // pingos que caem da mão
  for (let d = 0; d < 2; d++) {
    const ph = (t * 1.4 + d * 0.5 + seed * 0.37) % 1, x = tip[0] + (d - 0.5) * 10, y = tip[1] + 8 + ph * ph * 70;
    ctx.fillStyle = '#0b0f1a'; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.quadraticCurveTo(x + 4, y + 1, x, y + 4); ctx.quadraticCurveTo(x - 4, y + 1, x, y - 6); ctx.fill();
  }
}
FXD.smuMudHands = {
  life: 1.3,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[1 - e.slot], V = smuFoeView({ slot: e.slot }), on = smuMoveOn(env, e.slot, 'LCD', 33);
    if (!on && e.gone === undefined) e.gone = age;
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.25, 0, 1) : 0, rise = Ease.back(Math.min(1, Math.max(0, age - 0.08) / 0.22)) * (1 - out);
    if (rise < 0.02) return;
    const t = env.time, grip = clamp((age - 0.2) / 0.2, 0, 1);
    // duas mãos de cada lado das pernas: as de fora maiores, cada uma fecha numa canela (o joelho do esqueleto dele)
    const legs = V && V.S ? [V.S.kF, V.S.kB] : [[D.x + 10, -60], [D.x - 10, -60]];
    for (let i = 0; i < 4; i++) {
      const leg = legs[i % 2], side = i < 2 ? -1 : 1, bx = D.x + side * (34 + (i % 2) * 22);
      const target = [lerp(leg[0], (leg[0] + legs[(i + 1) % 2][0]) / 2, 0.2) + side * 6, lerp(leg[1], -10, 0.35)];
      const tip = [lerp(bx, target[0], rise), lerp(-2, target[1], rise)];
      ctx.save(); ctx.scale(1, 1);
      smuMudHand(ctx, [bx, 2], tip, -side, grip * rise, t, i * 2.3 + 1);
      ctx.restore();
    }
  },
};
Object.assign(FXP.moves, {
  smuMudHands(F) { Effects.spawn('smuMudPool', { slot: F.slot, life: 1.4 }); Effects.spawn('smuMudHands', { slot: F.slot, life: 1.3 }); Sound.sfx('smuMudHit', 0.8); },
  smuMudSlamFx(F) {
    const D = smuFoeOf(F);
    if (!D) return;
    for (let i = 0; i < 6; i++) Effects.spawn('smuMudSplat', { x: D.x + (i - 2.5) * 26, y: -12 - (i % 2) * 18, r: 14 + (i % 3) * 4, life: 0.6 });
    Effects.spawn('smuRing', { x: D.x, r1: 220, w: 9 });
    Kairos.wave(D.x, -20, { amp: 16, r: 300, life: 0.34 });
  },
});

// ---------- Lanternas que Sobem: lanternas de lótus acendem sob ele e o erguem ----------
FXD.smuLiftLanterns = {
  layer: 'mid1', life: 1.2,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[1 - e.slot], on = smuMoveOn(env, e.slot, 'LCU', 30);
    if (!on && e.gone === undefined) e.gone = age;
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.2, 0, 1) : 0, t = env.time;
    if (out >= 1) return;
    for (let i = 0; i < 5; i++) {
      const born = clamp((age - i * 0.04) / 0.18, 0, 1);
      const x = D.x + (i - 2) * 22, y = D.y - 6 + Math.abs(i - 2) * 10 + Math.sin(t * 4 + i) * 4;
      ctx.save(); ctx.globalAlpha = born * (1 - out);
      smuLotus(ctx, x, y, 11, t, i * 3 + 1, 0.9, CHARS.smeu.look);
      ctx.restore();
    }
  },
};
Object.assign(FXP.moves, {
  smuLanternsRise(F) {
    const e = Effects.spawn('smuLiftLanterns', { slot: F.slot, life: 1.2 });
    if (e) e.layer = 'mid' + (1 - F.slot);
    Sound.sfx('smuChime', 0.8);
  },
  smuLanternsBurst(F) {
    const D = smuFoeOf(F);
    if (!D) return;
    Particles.burst(PT.SPARK, D.x, D.y - 20, 20, { dir: -90, spread: 360, speed: 420, size: 4, life: 0.7, drag: 1.2, grav: 400, rgb: [245, 207, 198] });
    smuGoldMotes(D.x, D.y - 20, 14, -90, 380, 360, 3.6);
  },
});

// ---------- Porta de Papel: a porta de correr sobe entre os dois; ele a atravessa ----------
function smuDrawShoji(ctx, x, h, open, rise, t) {
  if (rise <= 0.01) return;
  const W = 52, H = h * rise, top = -H;
  // as duas folhas: moldura de madeira escura, grade fina e papel claro; abrem para os lados
  for (const side of [-1, 1]) {
    const cx = x + side * (W * 0.5 + open * W * 0.9);
    ctx.fillStyle = '#2a1608'; ctx.fillRect(cx - W / 2 - 3, top - 3, W + 6, H + 3);
    ctx.fillStyle = '#efe4c8'; ctx.fillRect(cx - W / 2, top, W, H);
    ctx.strokeStyle = '#4a2a12'; ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - W / 2 + W * i / 3, top); ctx.lineTo(cx - W / 2 + W * i / 3, 0); ctx.stroke(); }
    for (let j = 1; j < 6; j++) { ctx.beginPath(); ctx.moveTo(cx - W / 2, top + H * j / 6); ctx.lineTo(cx + W / 2, top + H * j / 6); ctx.stroke(); }
    // a luz quente atrás do papel
    ctx.fillStyle = `rgba(255,200,110,${0.25 + 0.1 * Math.sin(t * 3 + side)})`; ctx.fillRect(cx - W / 2 + 4, top + H * 0.2, W - 8, H * 0.5);
  }
  // o trilho
  ctx.fillStyle = '#2a1608'; ctx.fillRect(x - W * 2.2, -6, W * 4.4, 6); ctx.fillRect(x - W * 2.2, top - 10, W * 4.4, 7);
}
FXD.smuDoor = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], on = F.st === 'attack' && F.mv === 'LCB';
    if (!on && e.gone === undefined) e.gone = age;
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.3, 0, 1) : 0, f = on ? F.mf : 40;
    const open = f < 8 ? 0 : f < 12 ? (f - 8) / 4 : f < 18 ? 1 : f < 24 ? 1 - (f - 18) / 6 : 0;
    smuDrawShoji(ctx, e.x, 230, open, Ease.back(Math.min(1, age / 0.18)) * (1 - out), env.time);
  },
};
Object.assign(FXP.moves, {
  smuDoorRise(F) { const D = smuFoeOf(F); Effects.spawn('smuDoor', { slot: F.slot, x: D ? (F.x + D.x) / 2 + F.face * 10 : F.x + F.face * 60, life: 1.4 }); Sound.sfx('smuDoor', 1); },
  smuDoorOut(F, view) { Particles.burst(PT.SMOKE, F.x, -100, 12, { spread: 360, speed: 200, size: 26, life: 0.6, alpha: 0.26, grow: 2, drag: 3, rgb: SMU_SMOKE_RGB }); void view; },
  smuDoorBreak(F) {
    const D = smuFoeOf(F);
    if (!D) return;
    Effects.spawn('smuNotes', { x: D.x, y: -120, n: 12, dir: F.face > 0 ? -30 : -150, spread: 1.6, speed: 520, life: 1.1, size: 10 });
    Particles.burst(PT.DEBRIS, D.x, -110, 12, { dir: F.face > 0 ? -20 : 200, spread: 80, speed: 600, size: 5, life: 1, drag: 0.5, grav: 1500, spin: 16, rgb: [74, 42, 18] });
  },
});

// ---------- Redemoinho de Notas: o manto vira um redemoinho de papel-moeda ----------
FXD.smuWhirl = {
  life: 1,
  draw(ctx, e, age, env) {
    const V = smuViewOf(e.slot), S = V && V.S, on = smuMoveOn(env, e.slot, 'KC', 33);
    if (!S) return;
    if (!on && e.gone === undefined) e.gone = age;
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.3, 0, 1) : 0, t = env.time, c = smuMix(S.hip, S.neck, 0.4), k = S.k || 1;
    for (let i = 0; i < 18; i++) {
      const u = i / 18, a = t * 9 + u * TAU * 2, r = (70 + 40 * u + out * 220) * k, y = c[1] + (u - 0.5) * 160 * k;
      const x = c[0] + Math.cos(a) * r, z = Math.sin(a);
      ctx.save(); ctx.globalAlpha = (1 - out) * (z < 0 ? 0.55 : 1);
      smuNote2D(ctx, x, y + z * 10, 9 * k, a, Math.cos(a * 1.3));
      ctx.restore();
    }
  },
};
Object.assign(FXP.moves, {
  smuWhirlOn(F) { Effects.spawn('smuWhirl', { slot: F.slot, life: 1 }); Sound.sfx('smuPaperSweep', 1); },
  smuWhirlBurst(F, view) { Effects.spawn('smuNotes', { x: view.S.hip[0], y: view.S.hip[1] - 60, n: 16, dir: -90, spread: 6, speed: 520, life: 1.2, size: 9 }); smuNotesKairos(view.S.hip[0], view.S.hip[1] - 60, 10, { spread: 360 }); },
});

// ---------- Balsa de Lanternas: uma balsa pequena de lanternas sob os pés dele ----------
FXD.smuRaft = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], on = smuMoveOn(env, e.slot, 'KCF', 30);
    if (!on && e.gone === undefined) { e.gone = age; e.gx = F.x; }
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.35, 0, 1) : 0, t = env.time;
    const x = e.gone !== undefined ? e.gx + F.face * out * 300 : F.x, rise = Ease.back(Math.min(1, age / 0.2));
    ctx.save(); ctx.globalAlpha = 1 - out;
    // a água escura que a balsa leva junto, as tábuas de bambu e as lanternas da borda
    ctx.fillStyle = 'rgba(16,24,44,0.7)'; ctx.beginPath(); ctx.ellipse(x, 0, 90 * rise, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(111,134,192,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const r = 40 + ((t * 80 + i * 30) % 90); ctx.beginPath(); ctx.ellipse(x - F.face * 20, 2, r, r * 0.08, 0, 0, TAU); ctx.stroke(); }
    smuInk(ctx, [[x - 60 * rise, -6], [x + 60 * rise, -6], [x + 52 * rise, 4], [x - 52 * rise, 4]], '#8a6534', 2.4);
    ctx.strokeStyle = '#5a3f1c'; ctx.lineWidth = 1.4;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 22 * rise, -6); ctx.lineTo(x + i * 20 * rise, 4); ctx.stroke(); }
    for (let i = -1; i <= 1; i += 2) smuLotus(ctx, x + i * 50 * rise, -10, 9, t, i + 5, 0.8, CHARS.smeu.look);
    ctx.restore();
  },
};
Object.assign(FXP.moves, {
  smuRaftOn(F) { Effects.spawn('smuRaft', { slot: F.slot, life: 1.2 }); Sound.sfx('smuRiver', 0.9); },
  smuRaftRam(F) { const D = smuFoeOf(F); if (D) { Particles.burst(PT.BLOOD, D.x, -10, 16, { dir: -90, spread: 140, speed: 420, size: 3.6, life: 0.7, drag: 0.4, grav: 1300, rgb: [40, 60, 90] }); } },
});

// ---------- Ficha de Madeira: a ficha da casa de banhos gira nas canelas e desce de cima ----------
function smuDrawToken(ctx, x, y, s, rot, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // a placa de madeira de topo arredondado, o furo do cordão, o ideograma 浴 pintado e a borla vermelha
  const w = 30, h = 54;
  ctx.fillStyle = '#1a0e06'; ctx.beginPath(); ctx.roundRect(-w / 2 - 2.4, -h / 2 - 2.4, w + 4.8, h + 4.8, [14, 14, 4, 4]); ctx.fill();
  ctx.fillStyle = '#c98f52'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, [12, 12, 3, 3]); ctx.fill();
  ctx.strokeStyle = '#a06a34'; ctx.lineWidth = 1.2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 3, i * 9 + 4); ctx.quadraticCurveTo(0, i * 9 + 6 + Math.sin(i) * 2, w / 2 - 3, i * 9 + 4); ctx.stroke(); }
  ctx.fillStyle = '#1a0e06'; circle(ctx, 0, -h / 2 + 8, 3); ctx.fill();
  ctx.fillStyle = '#2a0c08'; ctx.font = `700 22px ${typeof GLYPH_FONT !== 'undefined' ? GLYPH_FONT : 'serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('浴', 0, 6);
  ctx.strokeStyle = '#c0262e'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(0, -h / 2 + 8); ctx.quadraticCurveTo(i * 6, -h / 2 - 10, i * 8 + Math.sin(t * 5 + i) * 3, -h / 2 - 22); ctx.stroke(); }
  ctx.restore();
}
FXD.smuToken = {
  life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = env.M.fighters[1 - e.slot], on = F.st === 'attack' && F.mv === 'KCD';
    if (!on && e.gone === undefined) e.gone = age;
    const f = on ? F.mf : 40, out = e.gone !== undefined ? clamp((age - e.gone) / 0.25, 0, 1) : 0;
    if (out >= 1) return;
    // sobe girando rente às canelas, para no alto e desce em cima dele no fim
    let y, rot;
    if (f < 26) { y = -40 - Math.min(1, f / 8) * 30; rot = env.time * 14; }
    else if (f < 31) { y = lerp(-70, -300, (f - 26) / 5); rot = env.time * 6; }
    else { y = lerp(-300, -90, Math.min(1, (f - 31) / 3)); rot = 0; }
    ctx.globalAlpha = 1 - out;
    smuDrawToken(ctx, D.x + F.face * 6, y, 1.3, rot, env.time);
  },
};
Object.assign(FXP.moves, {
  smuTokenRise(F) { Effects.spawn('smuToken', { slot: F.slot, life: 1.2 }); Sound.sfx('smuToken', 0.9); },
  smuTokenSlam(F) {
    const D = smuFoeOf(F);
    if (!D) return;
    Particles.burst(PT.DEBRIS, D.x, -60, 14, { dir: -90, spread: 170, speed: 520, size: 5, life: 1.1, drag: 0.5, grav: 1500, spin: 16, rgb: [201, 143, 82] });
    Effects.spawn('smuRing', { x: D.x, r1: 220, w: 9 });
    Kairos.wave(D.x, -40, { amp: 16, r: 300, life: 0.34 });
  },
});

// ---------- Revoada que Bica: pássaros de papel giram em volta dele bicando ----------
FXD.smuPeck = {
  life: 1.1,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[1 - e.slot], F = env.M.fighters[e.slot], on = smuMoveOn(env, e.slot, 'KCU', 32);
    if (!on && e.gone === undefined) e.gone = age;
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.35, 0, 1) : 0, t = env.time, cx = D.x, cy = D.y - 100;
    for (let i = 0; i < 7; i++) {
      const a = t * 5 + i / 7 * TAU, r = 70 + Math.sin(t * 3 + i) * 10, peck = Math.max(0, Math.sin(t * 14 + i * 2)) * 24;
      let x = cx + Math.cos(a) * (r - peck), y = cy + Math.sin(a) * (r - peck) * 0.6;
      if (out > 0) { x = lerp(x, cx + Math.cos(a) * 30, out); y = lerp(y, cy + 200 * out, out); }
      ctx.save(); ctx.globalAlpha = 1 - out * 0.7;
      smuBird2D(ctx, x, y, 11, Math.atan2(cy - y, cx - x), Math.sin(t * 24 + i), i % 3 === 0);
      ctx.restore();
    }
    void F;
  },
};
Object.assign(FXP.moves, {
  smuPeckFlock(F) { Effects.spawn('smuPeck', { slot: F.slot, life: 1.1 }); Sound.sfx('smuBirds', 1); },
  smuPeckDrop(F) { const D = smuFoeOf(F); if (D) Effects.spawn('smuBirds', { x: D.x, y: D.y - 80, n: 8, dir: 90, spread: 2.4, speed: 420, life: 0.8, size: 10 }); },
});

// ---------- Vapor do Banho: o vapor quente sobe e ele some dentro ----------
// vapor de banho: plumas macias (manchas de gradiente com uma sombra azul-acinzentada atrás, para ler no palco claro) que sobem,
// crescem e se desfazem, e fitas que sobem enroladas e terminam num cacho
const smuSteamSprites = () => ({ hi: SpriteCache.soft(246, 248, 252), lo: SpriteCache.soft(118, 134, 168) });
function smuSteamPlume(ctx, x, y, r, a, sp) {
  if (a <= 0.01) return;
  ctx.globalAlpha = a * 0.55; ctx.drawImage(sp.lo, x - r * 1.15 + r * 0.12, y - r * 1.15 + r * 0.16, r * 2.3, r * 2.3);
  ctx.globalAlpha = a * 0.95; ctx.drawImage(sp.hi, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = a * 0.7; ctx.drawImage(sp.hi, x - r * 0.55 - r * 0.2, y - r * 0.55 - r * 0.25, r * 1.1, r * 1.1);
}
// a fita como um polígono só (sem emendas que dobram a transparência), de largura variável: nasce fina, engorda subindo,
// afina de novo no cacho da ponta
function smuWispPath(ctx, pts, wMax, dx0 = 0, dy0 = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const u = i / (n - 1), w = wMax * (0.3 + 0.7 * u) * Math.pow(Math.sin(Math.PI * Math.min(0.999, u * 1.06)), 0.6) / 2;
    L.push([pts[i][0] - dy * w + dx0, pts[i][1] + dx * w + dy0]);
    R.push([pts[i][0] + dy * w + dx0, pts[i][1] - dx * w + dy0]);
  }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath();
}
// fita de vapor: sobe ondulando, abre e se desfaz no alto num cacho macio; um gradiente vertical faz ela nascer do nada e
// sumir no ar, e três passadas (sombra azulada, halo largo e fraco, miolo) fazem a borda macia
function smuSteamRibbon(ctx, x, y, h, t, seed, a, w, sp) {
  if (a <= 0.01) return;
  const raw = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10, curl = u > 0.68 ? (u - 0.68) / 0.32 : 0;
    const ang = t * 1.5 + seed + u * 4.4, sx = Math.sin(ang) * (5 + u * 24);
    // a ponta enrola para dentro (o cacho) e vai abrindo
    raw.push([x + sx + Math.cos(seed + curl * 4.6) * curl * 20, y - u * h + Math.sin(seed + curl * 4.6) * curl * 15]);
  }
  const pts = catmullPts(raw, 3), tip = pts[pts.length - 1];
  const fade = (rgb, k) => {
    const g = ctx.createLinearGradient(0, y, 0, y - h - 20);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.16, `rgba(${rgb},${k})`); g.addColorStop(0.55, `rgba(${rgb},${k * 0.75})`); g.addColorStop(1, `rgba(${rgb},0)`);
    return g;
  };
  ctx.globalAlpha = a * 0.5; ctx.fillStyle = fade('112,128,162', 0.55); smuWispPath(ctx, pts, w * 1.7, 2, 3); ctx.fill();
  ctx.globalAlpha = a * 0.45; ctx.fillStyle = fade('247,249,252', 0.8); smuWispPath(ctx, pts, w * 2.6); ctx.fill();
  ctx.globalAlpha = a * 0.9; ctx.fillStyle = fade('250,251,253', 1); smuWispPath(ctx, pts, w * 1.15); ctx.fill();
  // o cacho se desfaz numa pluminha
  if (sp) smuSteamPlume(ctx, tip[0], tip[1] - 4, w * 2.2, a * 0.35, sp);
}
FXD.smuSteam = {
  layer: 'front', life: 1.3,
  draw(ctx, e, age, env) {
    const on = smuMoveOn(env, e.slot, 'KCB', 30);
    if (!on && e.gone === undefined) e.gone = age;
    const out = e.gone !== undefined ? clamp((age - e.gone) / 0.5, 0, 1) : 0, rr = rng(e.seed), t = env.time, sp = smuSteamSprites();
    const grow = Ease.o(Math.min(1, age / 0.35));
    // plumas: sobem em colunas, crescem e se desfazem no alto
    for (let i = 0; i < 14; i++) {
      const col = rr() - 0.5, sp0 = rr(), ph = (age * (0.55 + sp0 * 0.35) + rr()) % 1;
      const x = e.x + col * 200 + Math.sin(t * 1.4 + i) * 16, y = -20 - ph * 230 - out * 60;
      const r = (26 + ph * 46) * grow * (1 + out * 0.5), a = (1 - ph) * Math.min(1, ph * 6) * (1 - out);
      smuSteamPlume(ctx, x, y, r, a, sp);
    }
    // fitas que sobem enroladas: cada uma nasce no chão, sobe, abre e some, e nasce de novo noutro ponto
    for (let j = 0; j < 5; j++) {
      const o = rr(), ph = (age * (0.5 + o * 0.3) + o) % 1, cyc = Math.floor(age * (0.5 + o * 0.3) + o);
      const x = e.x + (((o * 7.3 + cyc * 0.37) % 1) - 0.5) * 190 + Math.sin(t * 0.9 + j) * 10;
      const h = (100 + o * 90) * grow * (0.75 + ph * 0.5), y0 = -16 - ph * 70 - out * 50;
      smuSteamRibbon(ctx, x, y0, h, t, j * 1.7 + o * 3, Math.sin(ph * Math.PI) * (1 - out) * 0.95, 6 + o * 4, sp);
    }
    ctx.globalAlpha = 1;
  },
};
Object.assign(FXP.moves, {
  smuSteamOn(F) { const D = smuFoeOf(F); Effects.spawn('smuSteam', { slot: F.slot, x: D ? (F.x + D.x) / 2 : F.x, life: 1.2 }); Sound.sfx('smuSteam', 1); },
  smuSteamBurst(F, view) { Effects.spawn('smuSteamPuff', { x: view.S.hip[0] - F.face * 40, y: -60, n: 10, life: 0.9 }); },
});
