// As peças de jade dos combos fluidos de ShenHuan, uma por combo, todas desenhadas opacas com contorno de tinta:
// Três Luas (três meias-luas paradas no ar que convergem nele), Marcha da Muralha (pilares pequenos sobem atrás dele no
// avanço), Raízes nas Canelas (espinhos em volta das canelas), Dragão que Sobe (o dragão em C enrola e mergulha), Selo do
// Outro Lado (o selo de jade carimba as costas dele), Discos em Órbita (três discos bi giram e saem a cada chute), Escudo de
// Placas (placas do traje em coluna, como escudo), Mortalha de Jade (placas costuradas com ouro fecham em volta das pernas),
// Escada de Placas (degraus de placa no ar), Estandarte Giratório (o guandao girando deixa o estandarte vermelho no ar).
'use strict';

const shnFoeOf = slot => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - slot] : null);
const shnMe = slot => (typeof G !== 'undefined' && G.M ? G.M.fighters[slot] : null);
const shnViewOf = slot => (typeof G !== 'undefined' && G.views ? G.views[slot] : null);
// quadro do golpe atual do dono (para as peças acompanharem o combo); -1 se ele já saiu dele
const shnMvF = (slot, id) => { const F = shnMe(slot); return F && F.mv === id ? F.mf : -1; };

// ---------- Três Luas ----------
// cada corte deixa uma meia-lua parada no ar onde a lâmina passou; no corte da lua cheia as três voam e fecham nele
FXD.shnHangMoon = {
  life: 1,
  draw(ctx, e, age, env) {
    const f = shnMvF(e.slot, 'LC');
    if (f >= 33 || (f < 0 && age > 0.2)) return;
    const k = Math.min(1, age / 0.08), bob = Math.sin(env.time * 6 + e.i) * 3;
    shnMoon(ctx, e.x, e.y + bob, 46 * k, e.ang, 15, 0.95);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(e.x, e.y + bob, 56 * k, e.ang - 1.2, e.ang + 1.2); ctx.stroke(); ctx.restore();
  },
};
FXD.shnMoonConverge = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = Ease.i2(Math.min(1, age / 0.14));
    for (const m of e.moons) {
      const x = lerp(m.x, e.tx, k), y = lerp(m.y, e.ty, k);
      if (age < 0.14) shnMoon(ctx, x, y, 46 * (1 - k * 0.3), m.ang + k * 2, 15, 1);
    }
    if (age >= 0.12) { const rr = rng(e.seed); for (let i = 0; i < 18; i++) { const a = rr() * TAU, d = (age - 0.12) * (400 + rr() * 500); shnChip(ctx, e.tx + Math.cos(a) * d, e.ty + Math.sin(a) * d + 600 * (age - 0.12) ** 2, 5 + rr() * 5, rr() * TAU, SHN_CHIP_TONES[(rr() * 5) | 0], rr); } }
  },
};
function shnHang(F, view, i, ang, dx, dy) {
  const S = view.S, f = F.face, x = S.hip[0] + f * dx, y = S.hip[1] + dy;
  view.shnMoons = (view.shnMoons || []).filter(m => m.at > (typeof G !== 'undefined' ? G.time : 0) - 1.2);
  const m = { x, y, ang: f > 0 ? ang : Math.PI - ang, at: typeof G !== 'undefined' ? G.time : 0 };
  view.shnMoons.push(m);
  Effects.spawn('shnHangMoon', { slot: F.slot, x, y, ang: m.ang, i, life: 1 });
  shnBurst(x, y, 4, { dir: -90, speed: 260, size: 4, k3: false });
}

// ---------- Marcha da Muralha ----------
// uma fileira de pilares pequenos sobe atrás dele, um a cada passo do avanço, e estoura no fim
FXD.shnMiniPillars = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age) {
    for (let i = 0; i < 4; i++) {
      const born = i * 0.09, a = age - born;
      if (a < 0) continue;
      const up = a < 0.08 ? Ease.back(a / 0.08) : 1, burst = e.burstAt !== undefined && age > e.burstAt;
      if (burst) continue;
      const fade = age > e.life - 0.2 ? (e.life - age) / 0.2 : 1, x = e.x0 + e.face * i * 52, h = (54 + i * 10) * up * fade;
      ctx.save(); ctx.translate(x, 0); ctx.scale(0.5, 1); ctx.translate(-x, 0);
      shnCong(ctx, x, h, { face: e.face, seed: e.seed + i, t: 0 });
      ctx.restore();
    }
  },
};

// ---------- Raízes nas Canelas ----------
// espinhos de jade brotam do chão em volta das canelas dele e seguram; o golpe de cima os parte
FXD.shnShinSpikes = {
  layer: 'mid1', life: 0.9,
  draw(ctx, e, age, env) {
    const f = shnMvF(e.slot, e.mv), O = shnFoeOf(e.slot);
    if (!O || (f < 0 && age > 0.2) || f >= e.until) return;
    const up = Ease.back(Math.min(1, age / 0.12)), rr = rng(e.seed);
    for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; shnSpike(ctx, O.x + u * 76, (44 + (0.5 - Math.abs(u)) * 46) * up, 8, u * 26, SHN_CHIP_TONES[1 + ((rr() * 3) | 0)]); }
    void env;
  },
};

// ---------- Dragão que Sobe ----------
FXD.shnDragonCoil = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const A = shnMe(e.slot), O = shnFoeOf(e.slot);
    if (!A || !O) return;
    const f = shnMvF(e.slot, 'LCU'), k = age / e.life;
    if (f < 0 && age > 0.2) return;
    const cx = (A.x + O.x) / 2, cy = Math.min(A.y, O.y) - 90;
    shnDragonC(ctx, cx, cy, 110 + 20 * Math.sin(age * 8), -Math.PI * 0.2 - age * 7, Math.min(1, 0.3 + k * 2.5), A.face, env.time, k > 0.75 ? (1 - k) / 0.25 : 1);
  },
};
FXD.shnDragonDiveFx = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, x = e.x, y0 = e.y - 260, y = lerp(y0, e.y, Ease.i2(Math.min(1, k * 2)));
    const P = (px, py) => [x + px * 1.6 * e.face, y + py * 1.6];
    ctx.save(); ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    const body = []; for (let i = 0; i <= 10; i++) body.push([x - e.face * Math.sin(i * 0.6) * 30, y - i * 24]);
    ctx.fillStyle = SHN_PAL.ink; taper(ctx, body, 26, 6); ctx.fill();
    ctx.fillStyle = SHN_PAL.jade; taper(ctx, body, 20, 3); ctx.fill();
    shnDragonHead(ctx, (px, py) => { const p = P(py, px); return [p[0], p[1]]; }, 1.6, env.time, 1);
    ctx.restore();
  },
};

// ---------- Selo do Outro Lado ----------
// o selo quadrado de jade desce sobre as costas dele e carimba 玉; no empurrão final ele parte
FXD.shnSealDrop = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const O = shnFoeOf(e.slot);
    if (!O) return;
    const k = age / e.life, drop = Ease.i2(Math.min(1, age / 0.1)), y = O.y - 120 - (1 - drop) * 160;
    ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    shnImperialSeal(ctx, O.x, y, 34, 0, drop >= 1 ? 1 : 0);
    ctx.restore();
  },
};
// o selo imperial de jade: bloco quadrado com o dragão enrolado no alto e a face de baixo com o carimbo vermelho
function shnImperialSeal(ctx, x, y, s, rot, stamp = 0, ch = '玉') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  // o bloco
  shnInk(ctx, [[-s, -s * 0.2], [s, -s * 0.2], [s, s], [-s, s]], SHN_PAL.jadeLt, Math.max(2, s * 0.08));
  ctx.fillStyle = SHN_PAL.jadeMd; ctx.fillRect(-s, -s * 0.2, s * 0.3, s * 1.2);
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = Math.max(1.4, s * 0.06); ctx.strokeRect(-s * 0.86, -s * 0.06, s * 1.72, s * 0.92);
  // o dragão no alto (a alça do selo): um C enrolado de jade com a cabeça
  const knob = [];
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.05 + i / 14 * 1.3); knob.push([Math.cos(a) * s * 0.6, -s * 0.2 + Math.sin(a) * s * 0.6]); }
  ctx.fillStyle = SHN_PAL.ink; taper(ctx, knob, s * 0.34, s * 0.2); ctx.fill();
  ctx.fillStyle = SHN_PAL.jade; taper(ctx, knob, s * 0.24, s * 0.12); ctx.fill();
  const hd = knob[knob.length - 1];
  ctx.fillStyle = SHN_PAL.jadeLt; ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = Math.max(1.4, s * 0.05); circle(ctx, hd[0], hd[1], s * 0.2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SHN_PAL.goldHi; circle(ctx, hd[0] + s * 0.06, hd[1] - s * 0.04, s * 0.05); ctx.fill();
  // a face de baixo: o carimbo vermelho aparece quando ele bate
  if (stamp > 0) { ctx.globalAlpha *= stamp; shnSeal(ctx, 0, s * 1.36, s * 0.4, 0, ch); }
  ctx.restore();
}

// ---------- Discos em Órbita ----------
// três discos bi giram em volta dele e saem um a cada chute (f3, f13) e todos no chute final
FXD.shnOrbitDiscs = {
  layer: 'front', life: 0.75,
  draw(ctx, e, age, env) {
    const V = shnViewOf(e.slot), O = shnFoeOf(e.slot), f = shnMvF(e.slot, 'KC');
    if (!V || !V.S || !O || (f < 0 && age > 0.2)) return;
    const S = V.S, cx = S.hip[0], cy = S.hip[1] - 40, t = env.time;
    const out = [3, 13, 33];
    for (let i = 0; i < 3; i++) {
      const a = t * 7 + i / 3 * TAU, ox = cx + Math.cos(a) * 64, oy = cy + Math.sin(a) * 26;
      const go = f >= out[i] ? Math.min(1, (f - out[i]) / 4) : 0, back = i < 2 && f >= out[i] + 6 ? Math.min(1, (f - out[i] - 6) / 5) : 0;
      const tx = O.x, ty = O.y - 110, u = go * (1 - back);
      const x = lerp(ox, tx, u), y = lerp(oy, ty, u);
      shnBiSpin(ctx, x, y, 15, t * 9 + i, f >= 33, Math.sin(a) < 0 && u < 0.1 ? 0.6 : 1);
    }
  },
};

// ---------- Escudo de Placas ----------
// as placas do traje voam para a frente dele e ficam em coluna como escudo; batem no golpe do escudo e se espalham no fim
FXD.shnShieldWall = {
  layer: 'front', life: 0.75,
  draw(ctx, e, age, env) {
    const V = shnViewOf(e.slot), F = shnMe(e.slot), f = shnMvF(e.slot, 'KCF');
    if (!V || !V.S || !F || (f < 0 && age > 0.2) || f >= 33) return;
    const S = V.S, bash = f >= 17 && f < 23 ? Math.sin((f - 17) / 6 * Math.PI) : 0, gather = Math.min(1, age / 0.1);
    const x = S.hip[0] + F.face * (58 + bash * 46), t = env.time;
    for (let i = 0; i < 5; i++) {
      const y = S.hip[1] + 20 - i * 30, wob = Math.sin(t * 7 + i) * 3;
      const px = lerp(S.hip[0], x + wob, gather), py = lerp(S.hip[1] - 60, y, gather);
      shnFlyPlate(ctx, px, py, 13, F.face * 0.12 + Math.sin(t * 5 + i) * 0.06, i % 2 ? SHN_PAL.jadeLt : SHN_PAL.jade);
    }
  },
};

// ---------- Mortalha de Jade ----------
// as placas do traje funerário fecham em volta das pernas dele, costuradas por fio de ouro; o calcanhar de cima parte tudo
FXD.shnShroud = {
  layer: 'mid1', life: 0.7,
  draw(ctx, e, age, env) {
    const O = shnFoeOf(e.slot), f = shnMvF(e.slot, 'KCD');
    if (!O || (f < 0 && age > 0.2) || f >= 31) return;
    const close = Ease.o(Math.min(1, age / 0.14)), t = env.time;
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + row * 0.4 + t * 0.6, r = lerp(110, 30, close);
        const x = O.x + Math.cos(a) * r, y = O.y - 14 - row * 22 + Math.sin(a) * 6 * (1 - close);
        if (Math.sin(a) < -0.3) ctx.globalAlpha = 0.6; else ctx.globalAlpha = 1;
        shnFlyPlate(ctx, x, y, 10, Math.cos(a) * 0.3, SHN_CHIP_TONES[(row + i) % 4]);
      }
    }
    ctx.globalAlpha = 1;
    // o fio de ouro que costura as placas
    if (close > 0.6) { ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.4; for (let row = 0; row < 4; row++) { const y = O.y - 14 - row * 22; ctx.beginPath(); ctx.ellipse(O.x, y, 30, 6, 0, 0, TAU); ctx.stroke(); } }
  },
};

// ---------- Escada de Placas ----------
// a cada chute uma placa para no ar sob os pés dele, como degrau; no fim elas caem e partem
FXD.shnStairs = {
  layer: 'back', life: 0.95,
  draw(ctx, e, age, env) {
    const F = shnMe(e.slot), f = shnMvF(e.slot, 'KCU');
    if (!F) return;
    if (f >= 0 && f <= 26) { e.steps = e.steps || []; const last = e.steps[e.steps.length - 1]; if (!last || Math.abs(last[1] - F.y) > 30) e.steps.push([F.x, F.y + 4]); }
    const drop = f < 0 || f >= 30 ? Math.min(1, (age - (e.dropAt || age)) / 0.25) : 0;
    if ((f < 0 || f >= 30) && e.dropAt === undefined) e.dropAt = age;
    for (const [x, y] of e.steps || []) {
      const yy = y + drop * drop * 300;
      ctx.save(); ctx.globalAlpha = 1 - drop * 0.8;
      shnFlyPlate(ctx, x, yy, 13, Math.PI / 2 + drop * 1.4, SHN_PAL.jadeLt);
      ctx.restore();
    }
    void env;
  },
};

// ---------- Estandarte Giratório ----------
// o guandao girando acima da cabeça deixa um estandarte: a roda vermelha da borla e das fitas, com a franja de ouro
FXD.shnBanner = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const V = shnViewOf(e.slot), f = shnMvF(e.slot, 'KCB');
    if (!V || !V.S || (f < 0 && age > 0.2)) return;
    const S = V.S, A = shnAxis(S);
    if (!A) return;
    const c = A.P(A.L * 0.5), r = A.L * 0.5, t = env.time, k = age / e.life;
    ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 0.85;
    for (let i = 0; i < 2; i++) {
      const a0 = Math.atan2(A.uy, A.ux) + i * Math.PI, pts = [];
      for (let j = 0; j <= 14; j++) { const a = a0 - j / 14 * 1.6; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.42]); }
      ctx.fillStyle = SHN_PAL.ink; taper(ctx, pts, 16, 2); ctx.fill();
      ctx.fillStyle = i ? SHN_PAL.crimson : SHN_PAL.tassel; taper(ctx, pts, 12, 1); ctx.fill();
      ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.4; poly(ctx, pts.slice(0, 10)); ctx.stroke();
    }
    ctx.restore();
    void t;
  },
};

Object.assign(FXP.moves, {
  // Três Luas
  shnMoonA(F, view) { shnHang(F, view, 0, 0.5, 120, -120); },
  shnMoonB(F, view) { shnHang(F, view, 1, -0.5, 130, -90); },
  shnMoonC(F, view) { shnHang(F, view, 2, 0, 140, -150); },
  shnMoonsClose(F, view) {
    const O = shnFoeOf(F.slot);
    if (!O) return;
    Effects.spawn('shnMoonConverge', { moons: (view.shnMoons || []).slice(-3), tx: O.x, ty: O.y - 110, life: 0.36 });
    view.shnMoons = [];
    Kairos.shot('slam', { dir: F.face });
  },
  // Marcha da Muralha
  shnMarchPillars(F) { Effects.spawn('shnMiniPillars', { x0: F.x - F.face * 30, face: F.face, life: 1.1 }); Sound.sfx('shnPillarWarn', 0.5); },
  shnSweepWall(F, view) { Effects.spawn('shnArc', { p: [view.S.hip[0], view.S.hip[1] - 30], r: 170, w: 28, face: F.face, a0: -200, a1: 20, life: 0.3 }); },
  shnMarchBurst(F) {
    for (const e of Effects.list) if (e.type === 'shnMiniPillars') { if (e.burstAt === undefined) e.burstAt = Effects.time - e.t0; for (let i = 0; i < 4; i++) shnBurst(e.x0 + e.face * i * 52, -40, 6, { dir: -90, speed: 420, size: 6 }); }
    Kairos.shot('push', { dir: F.face });
  },
  // Raízes nas Canelas
  shnRootTrap(F) { Effects.spawn('shnShinSpikes', { slot: F.slot, mv: 'LCD', until: 33, life: 0.75, layer: 'mid' + (1 - F.slot) }); Sound.sfx('shnSpike', 0.8); },
  shnRootSlam(F) {
    const O = shnFoeOf(F.slot);
    if (!O) return;
    shnBurst(O.x, -30, 22, { dir: -90, speed: 720, spread: 160, size: 8 });
    Effects.spawn('shnCrack', { x: O.x, w: 200, life: 0.9 });
    Decals.crack(O.x, 90, 9, 4);
  },
  // Dragão que Sobe
  shnDragonCoil(F) { Effects.spawn('shnDragonCoil', { slot: F.slot, life: 0.62 }); Sound.sfx('shnRoar', 0.7); },
  shnDragonDive(F) { const O = shnFoeOf(F.slot); if (O) Effects.spawn('shnDragonDiveFx', { x: O.x, y: O.y - 60, face: F.face, life: 0.4 }); },
  // Selo do Outro Lado
  shnVaultFx(F, view) { shnDust(view.S.butt ? view.S.butt[0] : F.x, 8); Effects.spawn('shnArc', { p: [F.x, -120], r: 120, w: 18, face: F.face, a0: -170, a1: -10, life: 0.3 }); },
  shnSealStamp(F) { Effects.spawn('shnSealDrop', { slot: F.slot, life: 0.62 }); Sound.sfx('shnSeal', 0.9); },
  shnSealBurst(F) {
    const O = shnFoeOf(F.slot);
    if (!O) return;
    shnBurst(O.x, O.y - 120, 14, { dir: F.face > 0 ? 0 : 180, speed: 640, spread: 120, size: 8 });
    Effects.spawn('shnSealMark', { p: [O.x, O.y - 150], r: 40, life: 0.5 });
  },
  // Discos em Órbita
  shnOrbitDiscs(F) { Effects.spawn('shnOrbitDiscs', { slot: F.slot, life: 0.72 }); Sound.sfx('shnDiscThrow', 0.6); },
  shnOrbitBurst(F) { const O = shnFoeOf(F.slot); if (O) { Effects.spawn('ring', { p: [O.x, O.y - 110], r0: 10, r1: 150, w: 6, color: '217,164,65', life: 0.3 }); if (Kairos.gl) Kairos.debris('shnBi', O.x, O.y - 110, 5, { spread: 360, speed: 700, size: 9, life: 1.8, colors: SHN_COLORS, z: 50, vz: 160 }); } },
  // Escudo de Placas
  shnShieldPlates(F) { Effects.spawn('shnShieldWall', { slot: F.slot, life: 0.72 }); Sound.sfx('shnPlateThrow', 0.6); },
  shnShieldBash(F, view) { Effects.spawn('ring', { p: [view.S.hip[0] + F.face * 90, view.S.hip[1] - 50], r0: 10, r1: 110, w: 6, color: '150,235,170', life: 0.24 }); },
  shnShieldBurst(F) {
    const O = shnFoeOf(F.slot);
    if (O && Kairos.gl) Kairos.debris('shnPlate', O.x, O.y - 100, 6, { dir: F.face > 0 ? -20 : 200, spread: 120, speed: 760, size: 10, life: 1.8, colors: SHN_COLORS, z: 50, vz: 160 });
    if (O) shnBurst(O.x, O.y - 100, 12, { dir: F.face > 0 ? -20 : 200, speed: 600, size: 7, k3: false });
  },
  // Mortalha de Jade
  shnShroudWrap(F) { Effects.spawn('shnShroud', { slot: F.slot, life: 0.62, layer: 'mid' + (1 - F.slot) }); Sound.sfx('shnShroud', 0.8); },
  shnShroudBreak(F) {
    const O = shnFoeOf(F.slot);
    if (!O) return;
    shnBurst(O.x, -40, 24, { dir: -90, speed: 760, spread: 200, size: 8, kind: 'shnPlate' });
    Effects.spawn('shnCrack', { x: O.x, w: 180, life: 0.8 });
  },
  // Escada de Placas
  shnStairsFx(F) { Effects.spawn('shnStairs', { slot: F.slot, life: 0.95 }); Sound.sfx('shnStoneChime', 0.5); },
  shnStairsDrop(F) { const O = shnFoeOf(F.slot); if (O) shnBurst(O.x, O.y - 60, 10, { dir: -90, speed: 520, size: 7 }); },
  // Estandarte Giratório
  shnBannerSpin(F) { Effects.spawn('shnBanner', { slot: F.slot, life: 0.5 }); Sound.sfx('shnSwingHeavy', 0.8); },
  shnBannerBurst(F) {
    const O = shnFoeOf(F.slot);
    if (!O) return;
    Effects.spawn('ring', { p: [O.x, O.y - 110], r0: 10, r1: 170, w: 7, color: '192,36,46', life: 0.32 });
    shnBurst(O.x, O.y - 110, 12, { dir: F.face > 0 ? -20 : 200, speed: 600, size: 7 });
  },
});
