// Leva das Mergies — Sanctum: as 10 peças FXD únicas dos 10 combos fluidos (refeitas em 5/12/2026: luz em camadas,
// geometria que se traça no tempo do golpe, profundidade e faíscas que esfriam; peças base em src/fx/sanctum-extra.js).
//   1. LC  sncTripleMandala   — Três mandalas concêntricas que se traçam uma a cada golpe e giram em sentidos opostos
//   2. LCF sncPortalCorridor  — Dois portais ligados por um túnel de anéis que corre para a frente
//   3. LCD sncAstralSeal      — Selo astral traçado no chão que erupciona em pilar de luz com anéis subindo
//   4. LCU sncCloakVortex     — Hélice dupla (carmesim do Manto e ouro) com profundidade e brasas subindo
//   5. LCB sncMirrorFold      — Cacos de vidro da Dimensão Espelhada com reflexo e fio de luz, em órbita
//   6. KC  sncOrbitRings      — Giroscópio de cinco anéis (metade de trás apagada) fechando sobre o alvo
//   7. KCF sncDimensionalRail — Trilho de luz no chão com portões de portal e riscos de velocidade
//   8. KCD sncGravityWell     — Anéis que despencam para o centro de um poço escuro, contas em espiral
//   9. KCU sncLevitationSpire — Torre de mandalas em perspectiva traçadas de baixo para cima e coluna de luz
//  10. KCB sncTwinRiftGate    — Portões gêmeos que se traçam de frente e de costas, ligados por contas de luz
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
const sncComboMf = (F, id) => (F.mv === id ? F.mf : 40);

// vidro da Dimensão Espelhada (ouro: azul frio; Darkhold: violeta)
const SNC_MAGIC_GLASS = { k: 0, shade: '#0a1430', core: '#ffffff', main: '#9fdcff', deep: '#4a7cff', ember: '#23407a', ink: '#0a1430', rgb: '159,220,255', hot: '235,248,255', deepRgb: '74,124,255', smoke: '10,20,48' };
const SNC_MAGIC_GLASS_DARK = { k: 0, shade: '#14051c', core: '#ffe6f0', main: '#d48cff', deep: '#8a2ad8', ember: '#4a1270', ink: '#12041c', rgb: '212,140,255', hot: '250,226,255', deepRgb: '138,42,216', smoke: '20,6,30' };

// ==================== 1. LC: MANDALA TRIPLA ====================
const SNC_LC_STARTS = [3, 11, 22];
FXD.sncTripleMandala = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LC', 0.22), dk = F.sncDarkT > 0 ? 1 : 0, m = sncMagic(dk);
    const mf = sncComboMf(F, 'LC') + (env.alpha || 0), t = env.time || age, f = F.face || 1;
    const x = lerp(F.x, D.x, 0.58), y = D.y - 108;
    for (let i = 0; i < 3; i++) {
      const p = clamp((mf - SNC_LC_STARTS[i] + 1) / 5, 0, 1);
      if (p <= 0) continue;
      sncMandalaArt(ctx, x + i * f * 7, y, 46 + i * 32, t * (i % 2 ? -3.4 : 3.4) + i, dk, k * (0.95 - i * 0.12), p);
    }
    const fl = clamp(1 - (mf - 22) / 6, 0, 1) * (mf >= 22 ? 1 : 0);
    if (fl > 0) sncLight(ctx, x, y, 210, m.hot, 0.6 * fl * k);
  },
};

// ==================== 2. LCF: CORREDOR DE PORTAIS ====================
FXD.sncPortalCorridor = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCF', 0.22), dark = F.sncDarkT > 0, m = sncMagic(dark ? 1 : 0);
    const t = env.time || age, f = F.face || 1, open = clamp(age / 0.2, 0, 1);
    const x0 = F.x + f * 36, x1 = D.x + f * 48, y = -104;
    ctx.beginPath();
    ctx.moveTo(x0, y - 54); ctx.lineTo(x1, y - 42); ctx.moveTo(x0, y + 54); ctx.lineTo(x1, y + 42);
    sncLightStroke(ctx, 1.5, m, k * 0.6 * open, { ink: 0.2, lite: true });
    ctx.beginPath();
    for (let j = 0; j < 5; j++) {
      const u = sncFrac(t * 1.8 + j / 5), cx = lerp(x0, x1, u), s = lerp(1, 0.78, u);
      ctx.moveTo(cx + 12 * s, y); ctx.ellipse(cx, y, 12 * s, 50 * s, 0, 0, TAU);
    }
    sncLightStroke(ctx, 1.6, m, k * 0.55 * open, { ink: 0, lite: true });
    for (let j = 0; j < 10; j++) {
      const u = sncFrac(t * 2.4 + j * 0.13), cx = lerp(x0, x1, u), cy = y + Math.sin(j * 2.1) * 34;
      sncSegAdd(cx - f * 14, cy, cx, cy, u < 0.4 ? 0 : 1);
    }
    sncSegFlush(ctx, m, 1.8, k * open);
    sncPortalArt(ctx, x0, y, 28, 62, t * 1.4, dark, k, open);
    sncPortalArt(ctx, x1, y, 32, 68, -t * 1.5, dark, k, clamp(open * 1.3 - 0.3, 0, 1));
  },
};

// ==================== 3. LCD: SELO ASTRAL ====================
FXD.sncAstralSeal = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCD', 0.24), dk = F.sncDarkT > 0 ? 1 : 0, m = sncMagic(dk);
    const t = env.time || age, mf = sncComboMf(F, 'LCD') + (env.alpha || 0);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.25);
    sncLight(ctx, x, 0, 170, m.rgb, 0.35 * k, 0.2);
    ctx.save();
    ctx.translate(x, 0); ctx.scale(1, 0.24);
    sncMandalaArt(ctx, 0, 0, 136, t * 3.2, dk, k, clamp((mf - 1) / 11, 0.05, 1), { w: 4.4 });
    ctx.restore();
    if (mf < 21) return;
    const u = clamp((mf - 21) / 6, 0, 1), h = lerp(40, 210, Ease.o(u)), fade = k * (1 - clamp((mf - 32) / 8, 0, 1));
    if (dk) sncLight(ctx, x, -h * 0.5, 70, m.smoke, 0.55 * fade, h / 140, 'source-over');
    sncLight(ctx, x, -h * 0.5, 80, m.rgb, 0.55 * fade, h / 160);
    const op = ctx.globalCompositeOperation;
    ctx.beginPath(); ctx.moveTo(x - 50, 0); ctx.lineTo(x - 34, -h); ctx.lineTo(x + 34, -h); ctx.lineTo(x + 50, 0); ctx.closePath();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.32; ctx.fillStyle = m.main; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 16, 0); ctx.lineTo(x - 9, -h); ctx.lineTo(x + 9, -h); ctx.lineTo(x + 16, 0); ctx.closePath();
    ctx.globalAlpha = fade * 0.55; ctx.fillStyle = m.core; ctx.fill();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(x - 50, 0); ctx.lineTo(x - 34, -h); ctx.moveTo(x + 50, 0); ctx.lineTo(x + 34, -h);
    for (let j = 0; j < 3; j++) { const v = sncFrac(t * 1.6 + j / 3), yy = -v * h, rx = lerp(50, 34, v); ctx.moveTo(x + rx, yy); ctx.ellipse(x, yy, rx, rx * 0.22, 0, 0, TAU); }
    sncLightStroke(ctx, 2, m, fade, { ink: 0.25 });
  },
};

// ==================== 4. LCU: VÓRTICE DO MANTO ====================
// hélice dupla: o trecho de trás de cada fio sai apagado e o da frente aceso (profundidade)
function sncHelixPath(ctx, cx, t, strand, H, front) {
  let pen = false;
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, ang = u * TAU * 2.2 + t * 7 + strand * Math.PI, rx = 40 + u * 50;
    if ((Math.sin(ang) >= 0) !== front) { pen = false; continue; }
    const px = cx + Math.cos(ang) * rx, py = -20 - u * H;
    if (pen) ctx.lineTo(px, py); else { ctx.moveTo(px, py); pen = true; }
  }
}
FXD.sncCloakVortex = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCU', 0.24), dk = F.sncDarkT > 0 ? 1 : 0, m = sncMagic(dk);
    const t = env.time || age, cx = (F.x + D.x) / 2, H = 270 * clamp(age / 0.25, 0.2, 1);
    sncLight(ctx, cx, -H * 0.5, 90, m.rgb, 0.3 * k, H / 180);
    for (let pass = 0; pass < 2; pass++) {
      const front = pass === 1, a = k * (front ? 1 : 0.4);
      ctx.beginPath(); sncHelixPath(ctx, cx, t, 0, H, front);
      sncLightStroke(ctx, front ? 3.2 : 2.2, SNC_MAGIC_CLOAK, a, { ink: front ? 0.4 : 0, lite: !front });
      ctx.beginPath(); sncHelixPath(ctx, cx, t, 1, H, front);
      sncLightStroke(ctx, front ? 2.6 : 1.8, m, a, { ink: front ? 0.35 : 0, lite: !front });
    }
    for (let j = 0; j < 12; j++) {
      const v = sncFrac(t * 0.9 + j / 12), ang = j * 2.4 + v * 6, px = cx + Math.cos(ang) * (30 + v * 50), py = -20 - v * H;
      sncSegAdd(px, py + 8, px, py, v < 0.35 ? 0 : v < 0.7 ? 1 : 2);
    }
    sncSegFlush(ctx, m, 2, k);
  },
};

// ==================== 5. LCB: DOBRA DO ESPELHO ====================
FXD.sncMirrorFold = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'LCB', 0.24), dark = F.sncDarkT > 0, g = dark ? SNC_MAGIC_GLASS_DARK : SNC_MAGIC_GLASS;
    const t = env.time || age, cx = D.x, cy = D.y - 115, op = ctx.globalCompositeOperation;
    sncLight(ctx, cx, cy, 150, g.rgb, 0.22 * k);
    for (let i = 0; i < 5; i++) {
      const a = t * 1.4 + i * TAU / 5, r = 108 * clamp(age / 0.2, 0.5, 1);
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.65, rot = a + 0.4, c = Math.cos(rot), s = Math.sin(rot);
      const P = (u, v) => [px + u * c - v * s, py + u * s + v * c];
      const q0 = P(-26, -34), q1 = P(24, -18), q2 = P(18, 32), q3 = P(-20, 22);
      ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.lineTo(q3[0], q3[1]); ctx.closePath();
      ctx.globalAlpha = k * 0.4; ctx.fillStyle = g.shade; ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.16; ctx.fillStyle = g.main; ctx.fill();
      ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
      sncLightStroke(ctx, 1.4, g, k, { ink: 0.3, lite: true });
      const s0 = P(-14, -22), s1 = P(10, 16);
      ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]);
      sncLightStroke(ctx, 1.1, g, k * (0.5 + 0.5 * Math.sin(t * 4 + i * 1.7)), { ink: 0, lite: true });
    }
  },
};

// ==================== 6. KC: ÓRBITA DE ANÉIS ====================
FXD.sncOrbitRings = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KC', 0.22), dk = F.sncDarkT > 0 ? 1 : 0, m = sncMagic(dk);
    const t = env.time || age, cx = D.x, cy = D.y - 102, sc = lerp(1.3, 0.92, clamp(sncComboMf(F, 'KC') / 22, 0, 1));
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const tilt = (i - 2) * 0.36 + Math.sin(t * 6 + i) * 0.14, rx = (72 - i * 6) * sc, ry = 20 * sc;
        const a0 = pass ? 0 : Math.PI;
        ctx.moveTo(cx + Math.cos(tilt) * Math.cos(a0) * rx - Math.sin(tilt) * Math.sin(a0) * ry, cy + Math.sin(tilt) * Math.cos(a0) * rx + Math.cos(tilt) * Math.sin(a0) * ry);
        ctx.ellipse(cx, cy, rx, ry, tilt, a0, a0 + Math.PI);
      }
      sncLightStroke(ctx, pass ? 2.4 : 1.6, m, k * (pass ? 1 : 0.38), { ink: pass ? 0.4 : 0, lite: !pass });
    }
    for (let i = 0; i < 5; i++) {
      const tilt = (i - 2) * 0.36 + Math.sin(t * 6 + i) * 0.14, rx = (72 - i * 6) * sc, ry = 20 * sc, a = t * 5 + i * 1.3;
      const bx = Math.cos(a) * rx, by = Math.sin(a) * ry;
      sncLight(ctx, cx + bx * Math.cos(tilt) - by * Math.sin(tilt), cy + bx * Math.sin(tilt) + by * Math.cos(tilt), 10, m.hot, k * (Math.sin(a) > 0 ? 0.95 : 0.35));
    }
  },
};

// ==================== 7. KCF: TRILHO DIMENSIONAL ====================
FXD.sncDimensionalRail = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCF', 0.22), dark = F.sncDarkT > 0, m = sncMagic(dark ? 1 : 0);
    const f = F.face || 1, x0 = F.x - f * 40, x1 = D.x + f * 120, t = env.time || age, op = ctx.globalCompositeOperation;
    sncLight(ctx, (x0 + x1) / 2, -16, Math.abs(x1 - x0) * 0.55, m.rgb, 0.3 * k, 0.12);
    ctx.beginPath(); ctx.moveTo(x0, -8); ctx.lineTo(x1, -8); ctx.lineTo(x1 + f * 30, -34); ctx.lineTo(x0 - f * 16, -34); ctx.closePath();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * 0.28; ctx.fillStyle = m.main; ctx.fill();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(x0 - f * 16, -34); ctx.lineTo(x1 + f * 30, -34); ctx.moveTo(x0, -8); ctx.lineTo(x1, -8);
    sncLightStroke(ctx, 2, m, k, { ink: 0.3 });
    for (let j = 0; j < 12; j++) {
      const u = sncFrac(t * 2.2 + j * 0.083), px = lerp(x0, x1, u), py = -12 - (j % 3) * 8;
      sncSegAdd(px - f * 22, py, px, py, u > 0.7 ? 0 : 1);
    }
    sncSegFlush(ctx, m, 1.6, k);
    for (let i = 0; i < 4; i++) {
      const gx = lerp(x0, x1, (i + 0.5) / 4);
      sncPortalArt(ctx, gx, -104, 18, 56, age * 6 + i, dark, k * 0.85, clamp(age / 0.12 - i * 0.6, 0, 1));
    }
  },
};

// ==================== 8. KCD: POÇO GRAVITACIONAL ====================
FXD.sncGravityWell = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCD', 0.24), dk = F.sncDarkT > 0 ? 1 : 0, m = sncMagic(dk);
    const t = env.time || age, x = D.x;
    sncLight(ctx, x, 0, 120, m.smoke, 0.75 * k, 0.24, 'source-over');
    sncLight(ctx, x, 0, 150, m.rgb, 0.3 * k, 0.18);
    ctx.save();
    ctx.translate(x, -4); ctx.scale(1, 0.22);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const u = sncFrac(t * 0.9 + i / 4), r = 140 * (1 - Ease.i2(u));
      ctx.moveTo(r, 0); ctx.arc(0, 0, Math.max(1, r), 0, TAU);
      for (let j = 0; j < 8 && i === 0; j++) { const a = j * TAU / 8 - t * 2; ctx.moveTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); ctx.lineTo(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16); }
    }
    sncLightStroke(ctx, 3.4, m, k, { ink: 0.35 });
    ctx.restore();
    for (let j = 0; j < 12; j++) {
      const u = sncFrac(t * 1.1 + j / 12), a = j * 0.63 + t * 4 + u * 3, rad = 130 * (1 - u);
      const px = x + Math.cos(a) * rad, py = -4 + Math.sin(a) * rad * 0.22 - u * 24;
      sncSegAdd(px - Math.sin(a) * 8, py + Math.cos(a) * 2, px, py, u > 0.6 ? 0 : 1);
    }
    sncSegFlush(ctx, m, 1.8, k);
  },
};

// ==================== 9. KCU: TORRE DE LEVITAÇÃO ====================
FXD.sncLevitationSpire = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCU', 0.24), dk = F.sncDarkT > 0 ? 1 : 0, m = sncMagic(dk);
    const t = env.time || age, cx = D.x, top = 36 + 4 * 74;
    sncLight(ctx, cx, -top * 0.5, 70, m.rgb, 0.35 * k, top / 140);
    ctx.beginPath(); ctx.moveTo(cx, -4); ctx.lineTo(cx, -top * clamp(age / 0.4, 0, 1));
    sncLightStroke(ctx, 2.2, m, k * 0.7, { ink: 0 });
    for (let i = 0; i < 5; i++) {
      const p = clamp(age * 4.5 - i * 0.45, 0, 1);
      if (p <= 0) continue;
      ctx.save();
      ctx.translate(cx, -36 - i * 74); ctx.scale(1, 0.28);
      sncMandalaArt(ctx, 0, 0, 74 - i * 6, t * (i % 2 ? -4 : 4), dk, k, p, { w: 3.6 });
      ctx.restore();
    }
  },
};

// ==================== 10. KCB: PORTÃO GÊMEO ====================
FXD.sncTwinRiftGate = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = sncComboFoe(env, e);
    if (!F || !D) return;
    const k = sncComboFade(e, age, env, 'KCB', 0.24), dark = F.sncDarkT > 0, m = sncMagic(dark ? 1 : 0);
    const t = env.time || age, xa = D.x - 108, xb = D.x + 108;
    sncPortalArt(ctx, xa, -112, 34, 72, t * 1.6, dark, k, clamp(age / 0.2, 0, 1));
    sncPortalArt(ctx, xb, -112, 34, 72, -t * 1.6, dark, k, clamp(age / 0.2 - 0.4, 0, 1));
    for (let j = 0; j < 6; j++) {
      const u = sncFrac(t * 1.2 + j / 6), arc = Math.sin(u * Math.PI);
      sncLight(ctx, lerp(xa, xb, u), -112 - arc * 46 * (j % 2 ? 1 : -1), 8, j % 2 ? m.rgb : m.hot, 0.7 * arc * k);
    }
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
