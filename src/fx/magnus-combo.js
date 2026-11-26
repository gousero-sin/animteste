// Magnus — as 10 peças FXD sólidas e únicas dos combos fluidos (todas em aço, carmesim e brilho polar #d64dff).
//   1. LC  mgnIronVise     — Duas vigas I maciças esmagando o rival em 3 tempos
//   2. LCF mgnRailTrack    — Trilho eletromagnético acelerando estacas de aço até o disparo final
//   3. LCD mgnRebarCage    — Jaula de vergalhões de aço brotando do solo e comprimindo o alvo
//   4. LCU mgnCoilTower    — Bobina de Tesla erguendo coluna espiral de anéis polares
//   5. LCB mgnPolarityLoop — Anéis polares girando 180° ao trocar de lado
//   6. KC  mgnSteelTurbine — Engrenagens/turbinas de aço giratórias sob os chutes rápidos
//   7. KCF mgnMaglevRam    — Aríete blindado Maglev avançando sobre faíscas violeta
//   8. KCD mgnAnchorDrop   — Bloco/âncora de aço colossal caindo sob o pisão
//   9. KCU mgnOrbitalLift  — Elevador orbital de placas metálicas subindo e cravando
//  10. KCB mgnCompassShear — Duas placas-tesoura polares cruzando 180° no arremesso
'use strict';

Object.assign(MVFX_SFX, {
  mgnComboLC: ['mgnPull', 0.55], mgnLCBeat: ['mgnSteel', 0.66],
  mgnComboLCF: ['mgnRail', 0.56], mgnRailStepFx: ['mgnSteel', 0.5], mgnLCFFireFx: ['mgnPolarBurst', 0.85],
  mgnComboLCD: ['mgnSteel', 0.62], mgnLCDStep: ['mgnSteel', 0.58], mgnLCDCrushFx: ['mgnPolarBurst', 0.85],
  mgnComboLCU: ['mgnVortex', 0.72], mgnLCUDropFx: ['mgnPolarBurst', 0.85],
  mgnComboLCB: ['mgnPull', 0.64], mgnHurlFx: ['mgnPolarBurst', 0.82],
  mgnComboKC: ['mgnVortex', 0.58], mgnKCSpin: ['mgnSteel', 0.54],
  mgnComboKCF: ['mgnRail', 0.62], mgnComboKCD: ['mgnCrush', 0.6],
  mgnComboKCU: ['mgnVortex', 0.68], mgnComboKCB: ['mgnPull', 0.62],
});

const mgnComboFoe = (env, e) => (env.M && env.M.fighters ? env.M.fighters[1 - e.slot] : null);
const mgnInCombo = (env, e, id) => {
  const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
  return !!(F && F.st === 'attack' && F.mv === id);
};

function mgnComboFade(e, age, env, id, tail = 0.22) {
  if (e.endT === undefined && !mgnInCombo(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? Math.min(1, age / 0.07) : clamp(1 - (age - e.endT) / tail, 0, 1);
}

function mgnGirder(ctx, x, y, w, h, ang) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  mgnInkFill(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], MGN_STEEL_SH, 2.8);
  mgnFill(ctx, [[-w / 2 + 4, -h / 2 + 4], [w / 2 - 4, -h / 2 + 4], [w / 2 - 4, -h / 2 + 10], [-w / 2 + 4, -h / 2 + 10]], MGN_STEEL_HI, null);
  ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 1.6;
  poly(ctx, [[-w * 0.42, 0], [w * 0.42, 0]]); ctx.stroke();
  ctx.restore();
}

// 1. LC: Prensa de Vigas I
FXD.mgnIronVise = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'LC', 0.22);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.25);
    const mf = F.mv === 'LC' ? F.mf : 30;
    const clampK = mf >= 22 ? 1 : mf >= 11 ? 0.65 : 0.35;
    const gap = lerp(115, 28, clampK);
    ctx.save();
    ctx.globalAlpha = k;
    mgnGlow(ctx, x, -104, 108, MGN_MAG_RGB, 0.42 * k);
    mgnGirder(ctx, x - gap, -104, 24, 146, 0.08);
    mgnGirder(ctx, x + gap, -104, 24, 146, -0.08);
    ctx.restore();
  },
};

// 2. LCF: Trilho Eletromagnético
FXD.mgnRailTrack = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'LCF', 0.22), f = F.face || 1;
    ctx.save();
    ctx.globalAlpha = k;
    const x0 = F.x - f * 20, x1 = D.x + f * 95;
    for (const ry of [-44, -126]) {
      ctx.strokeStyle = MGN_INK; ctx.lineWidth = 10;
      poly(ctx, [[x0, ry], [x1, ry]]); ctx.stroke();
      ctx.strokeStyle = MGN_STEEL_HI; ctx.lineWidth = 5;
      poly(ctx, [[x0, ry], [x1, ry]]); ctx.stroke();
      ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 2;
      poly(ctx, [[x0, ry], [x1, ry]]); ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const tx = lerp(x0, x1, i / 4);
      mgnInkFill(ctx, [[tx - 5, -134], [tx + 5, -134], [tx + 5, -36], [tx - 5, -36]], MGN_PLUM_HI, 2.0);
    }
    ctx.restore();
  },
};

// 3. LCD: Jaula de Vergalhões
FXD.mgnRebarCage = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'LCD', 0.22);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.25);
    const rise = Ease.o(Math.min(1, age / 0.14));
    ctx.save();
    ctx.globalAlpha = k;
    for (let i = -2; i <= 2; i++) {
      const bx = x + i * 26;
      const h = (140 - Math.abs(i) * 14) * rise;
      mgnInkFill(ctx, [[bx - 5, 2], [bx + 5, 2], [bx + 3, -h], [bx - 3, -h]], MGN_STEEL, 2.2);
    }
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(x, -80 * rise, 72, 16, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  },
};

// 4. LCU: Torre de Bobina de Tesla
FXD.mgnCoilTower = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'LCU', 0.24);
    const cx = (F.x + D.x) * 0.5, topY = Math.min(F.y, D.y) - 120;
    ctx.save();
    ctx.globalAlpha = k;
    mgnGlow(ctx, cx, topY * 0.5, 130, MGN_MAG_RGB, 0.45 * k);
    for (let i = 0; i < 6; i++) {
      const y = lerp(-12, topY, i / 5);
      const rw = 82 - i * 6;
      ctx.strokeStyle = MGN_INK; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.ellipse(cx, y, rw, rw * 0.22, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = i % 2 ? MGN_CRIMSON_HI : MGN_MAG_HI; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.ellipse(cx, y, rw, rw * 0.22, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  },
};

// 5. LCB: Anel de Inversão Polar 180°
FXD.mgnPolarityLoop = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'LCB', 0.24);
    const cx = (F.x + D.x) * 0.5, cy = -98;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(cx, cy);
    ctx.rotate(env.time * 6.5);
    ctx.strokeStyle = MGN_INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, 108, 42, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 108, 42, 0, 0, TAU); ctx.stroke();
    for (const sgnX of [-1, 1]) {
      mgnInkFill(ctx, [[sgnX * 92, -12], [sgnX * 124, 0], [sgnX * 92, 12]], MGN_CRIMSON_HI, 2.2);
    }
    ctx.restore();
  },
};

// 6. KC: Turbina de Engrenagens de Aço
FXD.mgnSteelTurbine = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'KC', 0.22);
    const cx = D.x, cy = -96;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(cx, cy);
    ctx.rotate(env.time * 9.5);
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a0 = i / 8 * TAU, da = TAU / 8;
      pts.push([Math.cos(a0) * 62, Math.sin(a0) * 62], [Math.cos(a0 + da * 0.25) * 84, Math.sin(a0 + da * 0.25) * 84], [Math.cos(a0 + da * 0.6) * 84, Math.sin(a0 + da * 0.6) * 84]);
    }
    mgnInkFill(ctx, pts, MGN_STEEL_SH, 3.0);
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 3.2;
    circle(ctx, 0, 0, 44); ctx.stroke();
    ctx.restore();
  },
};

// 7. KCF: Aríete Maglev Blindado
FXD.mgnMaglevRam = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = mgnComboFade(e, age, env, 'KCF', 0.22), f = F.face || 1;
    ctx.save();
    ctx.globalAlpha = k * 0.92;
    ctx.translate(F.x + f * 52, F.y - 96);
    ctx.scale(f, 1);
    mgnGlow(ctx, 20, 0, 96, MGN_CRIM_RGB, 0.55 * k);
    mgnInkFill(ctx, [[-26, -54], [38, -42], [72, 0], [38, 42], [-26, 54], [-10, 0]], MGN_PLUM_HI, 3.2);
    mgnInkFill(ctx, [[0, -34], [52, 0], [0, 34]], MGN_CRIMSON_HI, 2.4);
    ctx.restore();
  },
};

// 8. KCD: Âncora/Bloco de Aço Colossal
FXD.mgnAnchorDrop = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'KCD', 0.24);
    const mf = F.mv === 'KCD' ? F.mf : 28;
    const drop = Ease.i2(clamp((mf - 16) / 7, 0, 1));
    const y = lerp(-240, -56, drop);
    ctx.save();
    ctx.globalAlpha = k;
    mgnInkFill(ctx, [[D.x - 56, y - 42], [D.x + 56, y - 42], [D.x + 68, y + 36], [D.x - 68, y + 36]], MGN_STEEL_SH, 3.4);
    mgnInkFill(ctx, [[D.x - 42, y - 24], [D.x + 42, y - 24], [D.x + 48, y + 20], [D.x - 48, y + 20]], MGN_CRIMSON, 2.2);
    ctx.strokeStyle = MGN_MAG_HI; ctx.lineWidth = 3;
    poly(ctx, [[D.x - 36, y], [D.x + 36, y]]); ctx.stroke();
    ctx.restore();
  },
};

// 9. KCU: Elevador Orbital de Lâminas
FXD.mgnOrbitalLift = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'KCU', 0.24);
    const cx = D.x, cy = D.y - 88;
    ctx.save();
    ctx.globalAlpha = k;
    for (let i = 0; i < 4; i++) {
      const a = env.time * 5.2 + i * Math.PI * 0.5;
      const px = cx + Math.cos(a) * 86, py = cy + Math.sin(a) * 46;
      mgnGirder(ctx, px, py, 44, 14, a + Math.PI * 0.5);
    }
    ctx.restore();
  },
};

// 10. KCB: Tesoura Polar de Placas 180°
FXD.mgnCompassShear = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = mgnComboFoe(env, e);
    if (!F || !D) return;
    const k = mgnComboFade(e, age, env, 'KCB', 0.24);
    const cx = D.x, cy = -102, mf = F.mv === 'KCB' ? F.mf : 28;
    const snap = Ease.i2(clamp((mf - 18) / 7, 0, 1));
    ctx.save();
    ctx.globalAlpha = k;
    for (const sgnA of [-1, 1]) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sgnA * lerp(0.95, 0.14, snap));
      mgnInkFill(ctx, [[-110, -14], [110, -6], [122, 0], [110, 6], [-110, 14]], sgnA > 0 ? MGN_STEEL_HI : MGN_CRIMSON_HI, 2.8);
      ctx.restore();
    }
    ctx.restore();
  },
};

// ---------- disparos dos eventos de combo ----------
Object.assign(FXP.moves, {
  mgnComboLC(F) { Effects.spawn('mgnIronVise', { slot: F.slot }); },
  mgnLCBeat(F, view, e) {
    const step = (e && e.o && e.o.step) || 1;
    Effects.spawn('ring', { p: [F.x + F.face * 84, F.y - 100], r0: 14, r1: 96 + step * 28, w: 5, color: step === 3 ? MGN_CRIM_RGB : MGN_MAG_RGB, life: 0.24 });
    mgnSparks(F.x + F.face * 84, F.y - 100, 10 + step * 4, { spread: 360, speed: 440 + step * 80, rgb: MGN_MAG_RGB });
    void view;
  },
  mgnComboLCF(F) { Effects.spawn('mgnRailTrack', { slot: F.slot }); },
  mgnRailStepFx(F) { mgnSparks(F.x + F.face * 88, F.y - 96, 9, { dir: F.face > 0 ? -15 : -165, spread: 60, speed: 480, rgb: MGN_MAG_RGB }); },
  mgnLCFFireFx(F) {
    Effects.spawn('mgnFloorRing', { x: F.x + F.face * 100, r1: 185, w: 8, rgb: MGN_CRIM_RGB, life: 0.36 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 16, alpha: 0.42 });
  },
  mgnComboLCD(F) { Effects.spawn('mgnRebarCage', { slot: F.slot }); },
  mgnLCDStep(F) { mgnSparks(F.x + F.face * 78, -42, 10, { dir: -90, spread: 140, speed: 420, rgb: MGN_STEEL_RGB }); },
  mgnLCDCrushFx(F) {
    Effects.spawn('mgnFloorRing', { x: F.x + F.face * 78, r1: 210, w: 9, rgb: MGN_MAG_RGB, life: 0.44 });
    Decals.crack(F.x + F.face * 78, 70, 6, 2);
  },
  mgnComboLCU(F) { Effects.spawn('mgnCoilTower', { slot: F.slot }); },
  mgnLCUDropFx(F) {
    Effects.spawn('mgnFloorRing', { x: F.x + F.face * 64, r1: 220, w: 9.5, rgb: MGN_CRIM_RGB, life: 0.44 });
    Decals.crack(F.x + F.face * 64, 78, 6, 3);
  },
  mgnComboLCB(F) { Effects.spawn('mgnPolarityLoop', { slot: F.slot }); },
  mgnHurlFx(F) {
    Effects.spawn('ring', { p: [F.x + F.face * 86, F.y - 102], r0: 14, r1: 175, w: 7, color: MGN_CRIM_RGB, life: 0.28 });
    mgnSparks(F.x + F.face * 86, F.y - 102, 18, { dir: F.face > 0 ? -10 : -170, spread: 90, speed: 620, rgb: MGN_MAG_RGB });
  },
  mgnComboKC(F) { Effects.spawn('mgnSteelTurbine', { slot: F.slot }); },
  mgnKCSpin(F) { mgnSparks(F.x + F.face * 78, F.y - 96, 8, { spread: 240, speed: 380, rgb: MGN_STEEL_RGB }); },
  mgnComboKCF(F) { Effects.spawn('mgnMaglevRam', { slot: F.slot }); },
  mgnComboKCD(F) { Effects.spawn('mgnAnchorDrop', { slot: F.slot }); },
  mgnComboKCU(F) { Effects.spawn('mgnOrbitalLift', { slot: F.slot }); },
  mgnComboKCB(F) { Effects.spawn('mgnCompassShear', { slot: F.slot }); },
});
