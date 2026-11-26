// Leva das Mergies — Sanctum: as 10 peças FXD únicas dos 10 combos fluidos!
//   1. LC  sncTripleMandala   — Três rodas de mandalas concêntricas encaixando em sequência
//   2. LCF sncPortalCorridor  — Dois portais paralelos tunelando chicotes eldritch adiante
//   3. LCD sncAstralSeal      — Grande selo astral no solo prendendo e erupcionando em pilares
//   4. LCU sncCloakVortex     — Tornado carmesim-ouro erguido pelo Manto Vivo até o topo
//   5. LCB sncMirrorFold      — Prismas fraturados da Dimensão Espelhada refletindo golpe duplo
//   6. KC  sncOrbitRings      — Cinco anéis arcanos entrelaçados fechando sobre o alvo
//   7. KCF sncDimensionalRail — Corredor de fenda reluzente impulsionando a investida
//   8. KCD sncGravityWell     — Poço gravitacional de anéis concêntricos colapsando no piso
//   9. KCU sncLevitationSpire — Torre vertical de aros de portal empilhados no ar
//  10. KCB sncTwinRiftGate    — Portões gêmeos frente-e-verso trocando de lado com explosão traseira
'use strict';

Object.assign(MVFX_SFX, {
  sncComboLC: ['sncMandala', 0.56], sncComboLCF: ['sncPortal', 0.62], sncComboLCD: ['sncHeavy', 0.58],
  sncComboLCU: ['sncCloak', 0.65], sncComboLCB: ['sncPortal', 0.62], sncComboKC: ['sncMandala', 0.55],
  sncComboKCF: ['sncPortalStep', 0.62], sncComboKCD: ['sncHeavy', 0.58], sncComboKCU: ['sncCloak', 0.65],
  sncComboKCB: ['sncPortal', 0.65],
});

const sncComboFoe = (env, e) => (env.M && env.M.fighters ? env.M.fighters[1 - e.slot] : null);
const sncInCombo = (env, e, id) => {
  const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
  return !!(F && F.st === 'attack' && F.mv === id);
};

function sncComboFade(e, age, env, id, tail = 0.22) {
  if (e.endT === undefined && !sncInCombo(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? Math.min(1, age / 0.07) : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// ==================== 1. LC: MANDALA TRIPLA ====================
FXD.sncTripleMandala = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LC', 0.22), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const mf = F.mv === 'LC' ? F.mf : 30, t = env.time || age;
    const x = lerp(F.x, D.x, 0.58), y = D.y - 108;
    const rings = mf >= 20 ? 3 : mf >= 10 ? 2 : 1;
    for (let i = 0; i < rings; i++) {
      drawSncMandala(ctx, x, y, 46 + i * 32, t * (i % 2 ? -3.4 : 3.4) + i, pal, k * (0.95 - i * 0.14), dark ? 1 : 0);
    }
  },
};

// ==================== 2. LCF: CORREDOR DE PORTAIS ====================
FXD.sncPortalCorridor = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCF', 0.22), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const t = env.time || age, f = F.face || 1;
    const x0 = F.x + f * 36, x1 = D.x + f * 48, y = -104;
    ctx.save();
    ctx.globalAlpha = k * 0.55;
    sncFill(ctx, [[x0, y - 54], [x1, y - 42], [x1, y + 42], [x0, y + 54]], pal.lo, pal.main, 2.2);
    ctx.restore();
    sncDrawPortalRing(ctx, x0, y, 28, 62, t * 1.4, dark, k);
    sncDrawPortalRing(ctx, x1, y, 32, 68, -t * 1.5, dark, k);
  },
};

// ==================== 3. LCD: SELO ASTRAL ====================
FXD.sncAstralSeal = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCD', 0.24), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const t = env.time || age, mf = F.mv === 'LCD' ? F.mf : 30;
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.25);
    ctx.save();
    ctx.translate(x, 0); ctx.scale(1, 0.24);
    drawSncMandala(ctx, 0, 0, 136, t * 3.2, pal, k, dark ? 1 : 0);
    ctx.restore();
    if (mf >= 21) {
      const h = lerp(40, 260, Ease.o(clamp((mf - 21) / 6, 0, 1)));
      ctx.save();
      ctx.globalAlpha = k * 0.85;
      sncFill(ctx, [[x - 58, 0], [x - 42, -h], [x + 42, -h], [x + 58, 0]], pal.main, pal.ink, 2.6);
      sncFill(ctx, [[x - 26, 0], [x - 16, -h], [x + 16, -h], [x + 26, 0]], pal.hi, null);
      ctx.restore();
    }
  },
};

// ==================== 4. LCU: VÓRTICE DO MANTO ====================
FXD.sncCloakVortex = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCU', 0.24), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const t = env.time || age, cx = (F.x + D.x) / 2;
    ctx.save();
    ctx.globalAlpha = k * 0.9;
    for (let i = 0; i < 6; i++) {
      const u = i / 5, yy = -24 - u * 310, rx = 44 + u * 54;
      ctx.strokeStyle = i % 2 ? pal.cloakHi : pal.main;
      ctx.lineWidth = 6 - u * 2.5;
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(t * 9 + i) * 14, yy, rx, 14, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  },
};

// ==================== 5. LCB: DOBRA DO ESPELHO ====================
FXD.sncMirrorFold = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCB', 0.24), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const t = env.time || age, cx = D.x, cy = D.y - 115;
    ctx.save();
    ctx.globalAlpha = k * 0.82;
    for (let i = 0; i < 5; i++) {
      const a = t * 1.4 + i * TAU / 5, r = 108;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.65;
      ctx.save();
      ctx.translate(px, py); ctx.rotate(a + 0.4);
      sncFill(ctx, [[-26, -34], [24, -18], [18, 32], [-20, 22]], dark ? 'rgba(84,18,64,0.68)' : 'rgba(42,74,142,0.62)', pal.hi, 2.2);
      ctx.restore();
    }
    ctx.restore();
  },
};

// ==================== 6. KC: ÓRBITA DE ANÉIS ====================
FXD.sncOrbitRings = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KC', 0.22), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const t = env.time || age, cx = D.x, cy = D.y - 102;
    ctx.save();
    ctx.globalAlpha = k * 0.92;
    for (let i = 0; i < 5; i++) {
      const tilt = (i - 2) * 0.36 + Math.sin(t * 6 + i) * 0.14;
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(tilt);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 5.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 72 - i * 6, 20, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = i % 2 ? pal.hi : pal.main; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 72 - i * 6, 20, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ==================== 7. KCF: TRILHO DIMENSIONAL ====================
FXD.sncDimensionalRail = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCF', 0.22), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const f = F.face || 1, x0 = F.x - f * 40, x1 = D.x + f * 120;
    ctx.save();
    ctx.globalAlpha = k * 0.9;
    sncFill(ctx, [[x0, -8], [x1, -8], [x1 + f * 30, -34], [x0 - f * 16, -34]], pal.main, pal.ink, 2.4);
    for (let i = 0; i < 4; i++) {
      const gx = lerp(x0, x1, (i + 0.5) / 4);
      sncDrawPortalRing(ctx, gx, -104, 18, 56, age * 6 + i, dark, k * 0.85);
    }
    ctx.restore();
  },
};

// ==================== 8. KCD: POÇO GRAVITACIONAL ====================
FXD.sncGravityWell = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCD', 0.24), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const t = env.time || age, x = D.x;
    ctx.save();
    ctx.globalAlpha = k * 0.9;
    for (let i = 0; i < 4; i++) {
      const r = 130 - ((t * 95 + i * 32) % 120);
      ctx.save();
      ctx.translate(x, -4); ctx.scale(1, 0.22);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 6;
      circle(ctx, 0, 0, r); ctx.stroke();
      ctx.strokeStyle = i % 2 ? pal.hi : pal.main; ctx.lineWidth = 3;
      circle(ctx, 0, 0, r); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ==================== 9. KCU: TORRE DE LEVITAÇÃO ====================
FXD.sncLevitationSpire = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCU', 0.24), dark = F.sncDarkT > 0, pal = sncFxPal(dark);
    const t = env.time || age, cx = D.x;
    ctx.save();
    ctx.globalAlpha = k * 0.9;
    for (let i = 0; i < 5; i++) {
      const yy = -36 - i * 74;
      ctx.save();
      ctx.translate(cx, yy); ctx.scale(1, 0.28);
      drawSncMandala(ctx, 0, 0, 74 - i * 6, t * (i % 2 ? -4 : 4), pal, k, dark ? 1 : 0);
      ctx.restore();
    }
    ctx.restore();
  },
};

// ==================== 10. KCB: PORTÃO GÊMEO ====================
FXD.sncTwinRiftGate = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCB', 0.24), dark = F.sncDarkT > 0;
    const t = env.time || age;
    sncDrawPortalRing(ctx, D.x - 108, -112, 34, 72, t * 1.6, dark, k);
    sncDrawPortalRing(ctx, D.x + 108, -112, 34, 72, -t * 1.6, dark, k);
  },
};

Object.assign(FXP.moves, {
  sncComboLC(F) { Effects.spawn('sncTripleMandala', { slot: F.slot, life: 1.1 }); },
  sncComboLCF(F) { Effects.spawn('sncPortalCorridor', { slot: F.slot, life: 1.1 }); },
  sncComboLCD(F) { Effects.spawn('sncAstralSeal', { slot: F.slot, life: 1.1 }); },
  sncComboLCU(F) { Effects.spawn('sncCloakVortex', { slot: F.slot, life: 1.2 }); },
  sncComboLCB(F) { Effects.spawn('sncMirrorFold', { slot: F.slot, life: 1.15 }); },
  sncComboKC(F) { Effects.spawn('sncOrbitRings', { slot: F.slot, life: 1.1 }); },
  sncComboKCF(F) { Effects.spawn('sncDimensionalRail', { slot: F.slot, life: 1.1 }); },
  sncComboKCD(F) { Effects.spawn('sncGravityWell', { slot: F.slot, life: 1.1 }); },
  sncComboKCU(F) { Effects.spawn('sncLevitationSpire', { slot: F.slot, life: 1.2 }); },
  sncComboKCB(F) { Effects.spawn('sncTwinRiftGate', { slot: F.slot, life: 1.2 }); },
});
