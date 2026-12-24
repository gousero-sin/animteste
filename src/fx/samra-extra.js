// Samra: impactos, gestos e eventos. Linguagem: AREIA ATIRADA (leque de grãos quadrados e torrões com contorno de tinta),
// POEIRA DE CARAVANA (nuvens baixas de borda desenhada), o RISCO DO PANO (turquesa, para véu e manto) e o ouro dos
// braceletes no estalo. Nada brilha à toa: a luz é a do sol na areia. A duna em si está em fx/samra.js.
'use strict';

const SMR_FXINK = '#2a160e';
Object.assign(MVFX_SFX, {
  smrStepFx: ['smrStep', 0.35], smrPalmFx: ['smrSwish', 0.35], smrLiftFx: ['smrStrain', 0.4], smrLoadFx: ['smrSwish', 0.7], smrRushFx: ['smrRush', 0.6], smrMantleFx: ['smrCloth', 0.8], smrScoopFx: ['smrScoop', 0.6],
  smrMastFx: ['smrSwish', 0.6], smrKickFx: ['smrSwish', 0.5], smrKickBigFx: ['smrRush', 0.8], smrSweepFx: ['smrScoop', 0.7], smrRakeFx: ['smrScoop', 0.5], smrLashFx: ['smrCloth', 0.7], smrDropFx: ['smrRush', 0.6], smrThudFx: ['smrThud', 1],
  smrGatherFx: ['smrOdre', 0.7], smrTwinFx: ['smrRush', 0.7], smrJetFx: ['smrPour', 0.9], smrPushFx: ['smrPlough', 0.9], smrStampFx: ['smrThud', 1], smrWhirlFx: ['smrWhirl', 0.9], smrFillFx: ['smrFillUp', 0.9], smrSinkFx: ['smrSink', 0.8],
  smrHeaveFx: ['smrStrain', 0.8], smrHeavyFx: ['smrThud', 0.7], smrVeilSpinFx: ['smrWhirl', 0.7], smrRainFx: ['smrPour', 0.8], smrVaultFx: ['smrCloth', 0.7], smrMarchFx: ['smrDrum', 0.5], smrPitFx: ['smrThud', 1], smrGeyserFx: ['smrGeyser', 0.8],
  smrLassoFx: ['smrCloth', 0.9], smrXCall: ['smrDrum', 1], smrXQuake: ['smrThud', 1],
});
Object.assign(ELEMENT_SFX, { smrWave: 'smrWaveHit', smrHeavy: 'smrHeavy', smrSandBurst: 'smrBurst', smrXFinal: 'smrXFinal' });

// ---------- peças ----------
// leque de areia: grãos que voam e caem, com alguns torrões de contorno
FXD.smrGrit = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const r = rng(e.seed), n = e.n || 16, k = age / e.life;
    ctx.globalAlpha = 1 - k * k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir === undefined ? -90 : e.dir) + (r() - 0.5) * (e.spread || 90)) * DEG, v = (e.speed || 420) * (0.3 + r() * 0.8), s = (e.size || 3) * (0.6 + r() * 0.9), drag = (1 - Math.exp(-3 * age)) / 3;
      const x = e.x + Math.cos(a) * v * drag, y = Math.min(-2, e.y + Math.sin(a) * v * drag + 620 * age * age), big = i % 5 === 0;
      if (big) { const z = s * 1.25; ctx.fillStyle = '#d9ac68'; ctx.strokeStyle = SMR_FXINK; ctx.lineWidth = 1.5; poly(ctx, [[x - z, y], [x - z * 0.3, y - z], [x + z * 0.9, y - z * 0.4], [x + z * 0.5, y + z * 0.8]]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else { ctx.fillStyle = i % 3 ? '#f7e2b4' : '#b98a4c'; ctx.fillRect(x - s / 2, y - s / 2, s, s); }
    }
  },
};
// nuvem de poeira desenhada: bolas que crescem, com a borda de tinta só por baixo
FXD.smrPuff = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const r = rng(e.seed), n = e.n || 6, k = age / e.life, D = e.dir || 0, S = e.size || 15, u = Ease.o(k);
    const list = []; for (let i = 0; i < n; i++) { const s = D || (i % 2 ? 1 : -1); list.push([e.x + s * (10 + r() * 34 + u * (e.reach || 70) * (0.35 + r() * 0.65)), (e.y === undefined ? -7 : e.y) - r() * 14 - u * 12 * r(), S * (0.55 + r() * 0.6) * (0.6 + u * 0.75) * (1 - k * 0.35)]); }
    ctx.globalAlpha = Math.min(1, (1 - k) * 1.5) * 0.92;
    // (um caminho só por camada: as bolas se fundem numa nuvem, sem aparecer o cruzamento)
    const blob = (w, m, ox, oy, c) => { ctx.beginPath(); for (const p of list) { const q = Math.max(0, p[2] * m + w), x = p[0] + p[2] * ox, y = p[1] + p[2] * oy; ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, TAU); } ctx.fillStyle = c; ctx.fill(); };
    blob(S > 14 ? 1.9 : 1.2, 1, 0, 0, S > 14 ? '#8a5430' : '#b98a58'); blob(0, 1, 0, 0, '#dcb074'); blob(0, 0.6, -0.16, -0.26, '#f8e4b8');
  },
};
// o arco do gesto: crescente de areia (ou de pano) com contorno, que alcança a ponta e se desfaz
FXD.smrArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 70, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.4)), a0 = e.a0 * DEG, a1 = e.a1 * DEG, head = lerp(a0, a1, u), tail = lerp(a0, a1, Math.max(0, u - 0.7 - k * 0.3)), W = (e.w || 16) * (1 - k * 0.5), I = [], O = [];
    if (!e.cloth) {
      // areia: um feixe de grãos no caminho do golpe, denso na ponta e desfeito na cauda
      const r = rng(e.seed), L = [], n = Math.round(R * 0.75 + W * 1.6), sg = Math.sign(a1 - a0) || 1;
      ctx.globalAlpha = 1 - k * k;
      for (let i = 0; i < n; i++) {
        const v = 1 - r() * r(), a = lerp(tail, head, v), q = R + (r() + r() - 1) * W * (1.25 - v * 0.55) + (1 - v) * k * 14, len = (0.1 + r() * 0.24) * (0.5 + v), b = a - sg * len, wd = 1.3 + r() * r() * W * 0.24 * v;
        L.push([x + Math.cos(b) * q * f, y + Math.sin(b) * q, x + Math.cos(a) * q * f, y + Math.sin(a) * q, wd, SMR_STRAND[i % 5], 0.35 + v * 0.65]);
      }
      smrStreaks(ctx, L); return;
    }
    for (let i = 0; i <= 14; i++) { const v = i / 14, a = lerp(tail, head, v), w = W * Math.pow(v, 0.8) * (v > 0.92 ? 0.6 : 1); I.push([x + Math.cos(a) * (R - w * 0.6) * f, y + Math.sin(a) * (R - w * 0.6)]); O.push([x + Math.cos(a) * (R + w * 0.4) * f, y + Math.sin(a) * (R + w * 0.4)]); }
    ctx.globalAlpha = 1 - k * k; poly(ctx, I.concat(O.slice().reverse())); ctx.closePath();
    ctx.fillStyle = 'rgba(61,140,135,0.88)'; ctx.fill(); ctx.strokeStyle = SMR_FXINK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = '#a8e4da'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; poly(ctx, O.slice(4)); ctx.stroke();
    const r = rng(e.seed), t = O[14]; ctx.fillStyle = '#f7e2b4'; for (let i = 0; i < 9; i++) { const d = r() * 26 * u, s = 1.6 + r() * 2; ctx.fillRect(t[0] - Math.sin(head) * d * f * -1 + (r() - 0.5) * 16, t[1] + Math.cos(head) * d + (r() - 0.5) * 16, s, s); }
  },
};
// feixes de grãos: traços curtos em duas passadas (tinta larga por baixo, areia por cima), para ler como areia em voo
function smrStreaks(ctx, L, ink = 1.7) {
  ctx.lineCap = 'round'; const base = ctx.globalAlpha;
  ctx.strokeStyle = '#6e3c20'; for (const q of L) { ctx.globalAlpha = base * q[6] * 0.8; ctx.lineWidth = q[4] + ink; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke(); }
  for (const q of L) { ctx.globalAlpha = base * q[6]; ctx.strokeStyle = q[5]; ctx.lineWidth = q[4]; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke(); }
  ctx.globalAlpha = base;
}
const SMR_STRAND = ['#fbe9bd', '#eec07a', '#d99a52', '#fbe9bd', '#e2bc7d'];
// jorro: os grãos saem de p e caem em q pela mesma curva, cada um com o seu desvio; abre no caminho
FXD.smrJet = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, r = rng(e.seed), n = 90 + (e.w || 12) * 5, w = e.w || 12, m = [(e.p[0] + e.q[0]) / 2, Math.min(e.p[1], e.q[1]) - (e.lift || 30)], L = [];
    const at = (u, o) => { const v = 1 - u; return [v * v * e.p[0] + 2 * v * u * m[0] + u * u * e.q[0] + o[0] * u, v * v * e.p[1] + 2 * v * u * m[1] + u * u * e.q[1] + o[1] * u * v * 2]; };
    for (let i = 0; i < n; i++) {
      const born = r() * 0.6, u = (k - born) / 0.4 * (0.85 + r() * 0.3), o = [(r() - 0.5) * w * 3, (r() - 0.5) * w * 2.6], wd = 1.3 + r() * r() * w * 0.2, c = SMR_STRAND[i % 5];
      if (u <= 0.02 || u >= 1) continue;
      const a = at(Math.max(0, u - 0.09 - r() * 0.1), o), b = at(u, o); L.push([a[0], a[1], b[0], b[1], wd, c, 1]);
    }
    smrStreaks(ctx, L);
  },
};
// redemoinho: traços curtos girando em espiral que sobe; half 'back' passa atrás do corpo, 'front' na frente
FXD.smrWhirl = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const k = age / e.life, F = env.M && env.M.fighters[e.slot], x = e.fixed || !F ? e.x : F.x + (e.dx || 0), H = e.h || 220, r = rng(1000 + e.slot), base = !e.fixed && F ? F.y : 0, back = e.half === 'back', L = [];
    ctx.globalAlpha = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.4);
    for (let i = 0; i < 130; i++) {
      const u = (r() + age * (0.7 + r() * 0.5)) % 1, R = (e.r || 46) * (0.42 + u * 0.95) * (0.82 + r() * 0.36), a = age * (11 + r() * 7) + r() * TAU, len = 0.35 + r() * 0.8, wd = 1.3 + r() * r() * 3.6 * (1 - u * 0.5), y = base - 4 - u * H, rise = 9, c = SMR_STRAND[i % 5];
      if ((Math.sin(a) < 0) !== back) continue;
      const P = q => [x + Math.cos(q) * R, y + Math.sin(q) * R * 0.27 - (q - a) * rise], p0 = P(a - len), p1 = P(a - len / 2), p2 = P(a), al = back ? 0.75 : 0.95;
      L.push([p0[0], p0[1], p1[0], p1[1], wd * 0.6, c, al], [p1[0], p1[1], p2[0], p2[1], wd, c, al]);
    }
    smrStreaks(ctx, L, 1.5);
  },
};
// fonte que sobe do chão: cada grão numa parábola; os do meio sobem mais e os da borda caem antes
FXD.smrColumn = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const r = rng(e.seed), k = age / e.life, H = e.h || 180, W = e.w || 34, g = 2600, L = [], n = Math.round(110 + W * 1.2);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.6);
    for (let i = 0; i < n; i++) {
      const c = (r() + r() + r()) / 1.5 - 1, vy = Math.sqrt(2 * g * H * 1.15) * (1 - Math.abs(c) * 0.42) * (0.72 + r() * 0.3), vx = c * W * 5.2, t = age * 1.5 - r() * e.life * 0.55, x0 = e.x + c * W * 0.5, wd = 1.4 + r() * r() * Math.min(9, W * 0.16), col = SMR_STRAND[i % 5];
      if (t <= 0) continue;
      const at = q => [x0 + vx * q, -(vy * q - g * q * q / 2)], a = at(Math.max(0, t - 0.034)), b = at(t); if (b[1] > 0) continue;
      L.push([a[0], a[1], b[0], b[1], wd, col, 1]);
    }
    smrStreaks(ctx, L);
  },
};
// a cova: um anel de areia que afunda no chão em volta de x
FXD.smrPit = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, R = (e.r || 74) * Ease.o(Math.min(1, k * 4)); ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < 4; i++) { const u = (i / 4 + age * 0.9) % 1, q = R * (1 - u * 0.8); ctx.strokeStyle = i % 2 ? '#8c5a2a' : SMR_FXINK; ctx.lineWidth = 3.4 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(e.x, -2 + u * 3, q, q * 0.17, 0, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = '#f7e2b4'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(e.x, -3, R, R * 0.17, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
  },
};
FXD.smrTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 5.5; ctx.strokeStyle = SMR_FXINK; ctx.strokeText(e.text, x, y - k * 20); ctx.fillStyle = e.color || '#fbe9bd'; ctx.fillText(e.text, x, y - k * 20);
  },
};
function smrTag(x, y, text, size, color, life = 0.95) {
  if (Effects.list.some(e => e.type === 'smrTag' && e.text === text && Effects.time - e.t0 < 0.7)) return;
  Effects.spawn('smrTag', { p: [clamp(x, -880, 880), y], text, size, color, life });
}
const smrGrit = (x, y, n, dir, o = {}) => Effects.spawn('smrGrit', Object.assign({ x, y, n, dir }, o));
const smrPuff = (x, n = 6, dir = 0, o = {}) => Effects.spawn('smrPuff', Object.assign({ x, n, dir }, o));
const smrArcAt = (x, y, face, r, a0, a1, w, o = {}) => Effects.spawn('smrArc', Object.assign({ p: [x, y], r, face, a0, a1, w }, o));
const smrFwd = (d, up = 0) => (d > 0 ? -up : 180 + up);

// ---------- impactos ----------
function smrHitCore(x, y, dir, dmg, s, big, gold) {
  Effects.spawn('impact', { p: [x, y], size: (24 + dmg * 0.17) * s, color: gold ? '240,207,122' : SMR_SAND_RGB, spikeColor: '255,246,214', spikes: 7 + big, dir: smrFwd(dir), spread: 160 });
  smrGrit(x, y, Math.round(9 + dmg / 8), smrFwd(dir, 25), { spread: 100, speed: 420 + dmg * 3, size: 2.6 + s });
  if (big) { Effects.spawn('ring', { p: [x, y], r0: 12, r1: 90 + big * 45, w: 5, color: SMR_SAND_RGB, life: 0.24 }); Camera.shake(4 + big * 3, 0.18); }
  if (big >= 2) { if (smrK4()) { Kairos.impactFrame(2, { ink: [42, 22, 14], paper: [251, 233, 189] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 }); } smrPuff(x, 10, 0, { size: 20, reach: 150 }); }
}
Object.assign(FXP.hitTypes, {
  smrPalmHit: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 0.95, big); smrArcAt(x - dir * 40, y, dir, 44, 50, -40, 12, { life: 0.18 }); },
  // o bracelete: o estalo de ouro em cruz
  smrBangle: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1, big, true); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 46, w: 3, color: '240,207,122', life: 0.16 }); },
  smrHeavy: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1.35, big); smrArcAt(x - dir * 44, y + 26, dir, 80, -125, 24, 24, { life: 0.26 }); if (smrK4()) Kairos.debris('smrClod', x, y, 4, { speed: 520, size: 6, spread: 150, color: 0xd9ac68, life: 1 }); },
  smrShove: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1.3, big); Effects.spawn('speedlines', { dir, life: 0.16, n: 6, alpha: 0.24 }); smrPuff(x - dir * 20, 6, dir, { size: 17, reach: 110 }); },
  smrUp: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1.1, big); smrArcAt(x - dir * 30, y + 40, dir, 72, 105, -70, 18, { life: 0.24 }); smrGrit(x, y, 12, -90, { spread: 50, speed: 620 }); },
  smrSole: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1.05, big); smrPuff(x, 4, dir, { y: y + 6, size: 12, reach: 50, life: 0.4 }); },
  smrLash: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 0.95, big); smrArcAt(x - dir * 60, y + 4, dir, 66, -70, 50, 14, { cloth: true }); },
  smrSandHit: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1.1, big); smrGrit(x, y, 14, smrFwd(dir, 40), { spread: 140, speed: 380, size: 3.6 }); },
  smrSandBurst: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1.45, big); smrGrit(x, y, 30, smrFwd(dir, 30), { spread: 210, speed: 760, size: 4.4, life: 0.9 }); if (smrK4()) Kairos.debris('smrClod', x, y, 8, { speed: 700, size: 7, spread: 200, color: 0xd9ac68, life: 1.2 }); },
  smrWave: (x, y, dir, big, dmg) => { smrHitCore(x, y, dir, dmg, 1.35, Math.max(1, big)); smrGrit(x, y, 22, smrFwd(dir, 55), { spread: 90, speed: 620, size: 4 }); smrPuff(x, 10, dir, { size: 20, reach: 160 }); },
});

// ---------- gestos ----------
const smrHand = (view, back) => (view && view.S ? (back ? view.S.fistB || view.S.hB : view.S.fistF || view.S.hF).slice() : [0, -100]);
const smrFootP = (view, back) => (view && view.S ? (back ? view.S.fB : view.S.fF).slice() : [0, 0]);
const SMR_BACK_HAND = /^(L2|LF2|LD2|LB2|LCB)$/, SMR_BACK_FOOT = /^(K2|KD2|KB2|KB|KCB)$/;
Object.assign(FXP.moves, {
  'frame.samra'(F, view) {
    smrDuneFrame(F);
    if (!view || !view.S) return;
    const V = SMR_VIEWS[F.slot], S = F.smrS, t = view.extra ? view.extra.t : 0;
    if (!S || !V) return;
    if (F.st === 'run' && t % 10 === 0) smrPuff(F.x - F.face * 20, 3, -F.face, { size: 11, reach: 50, life: 0.45 });
    // o chão cede sob o rival que anda na duna
    const O = typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null;
    if (O && O.y >= -2 && Math.abs(O.vx) > 60 && t % 8 === 0 && S.h[smrCol(O.x, 1)] >= 10) { smrPuff(O.x, 4, -Math.sign(O.vx), { size: 11, reach: 40, y: -10, life: 0.45 }); Sound.sfx('smrSift', 0.25); }
    if (F.anim === 'intro' && F.af === 30) { smrPuff(F.x + F.face * 30, 5, 0, { size: 10 }); Sound.sfx('smrSift', 0.5); }
  },
  'land.samra'(F, view, e) { const v = (e && e.v) || 0; if (v > 500) { smrPuff(F.x, 7, 0, { size: 15, reach: 90 }); if (view && view.extra) view.extra.land(v); Sound.sfx('smrThud', clamp(v / 3000, 0.15, 0.5)); } },
  'jump.samra'(F) { smrPuff(F.x, 5, 0, { size: 13 }); if (F.smrS && smrRamp(F) > 1.06) { smrGrit(F.x, -10, 16, -90, { spread: 70, speed: 460 }); Sound.sfx('smrSift', 0.6); } },
  'dash.samra'(F) { smrPuff(F.x - F.face * 16, 5, -F.face, { size: 14, reach: 90 }); },
  smrStepFx(F, view) { const p = smrFootP(view, true); smrPuff(p[0], 3, -F.face, { size: 10, reach: 40, life: 0.4, y: Math.min(-5, p[1] - 4) }); },
  smrPalmFx(F, view) { const b = SMR_BACK_HAND.test(F.mv), h = smrHand(view, b); smrArcAt(h[0] - F.face * 48, h[1] + 4, F.face, 48, b ? -60 : 46, b ? 30 : -22, 9, { life: 0.16 }); },
  smrLiftFx(F, view) { for (const b of [false, true]) { const h = smrHand(view, b); smrGrit(h[0], h[1], 5, 90, { spread: 40, speed: 80, size: 2.4, life: 0.45 }); } },
  smrLoadFx(F, view) { smrArcAt(F.x + F.face * 20, F.y - 92, F.face, 92, -118, 34, 26, { life: 0.26 }); smrPuff(F.x + F.face * 80, 7, 0, { size: 15, reach: 80, y: F.y < -20 ? F.y - 20 : -7 }); },
  smrRushFx(F) { smrPuff(F.x - F.face * 26, 7, -F.face, { size: 16, reach: 120 }); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.22 }); },
  smrMantleFx(F, view) { smrArcAt(F.x - F.face * 10, F.y - 86, F.face, 74, 70, -50, 18, { cloth: false, life: 0.24 }); if (view && view.extra) view.extra.mantle.puff(0.12); },
  smrScoopFx(F, view) { const h = smrHand(view); smrGrit(h[0], Math.min(-6, h[1]), 12, -90, { spread: 90, speed: 300 }); smrPuff(h[0], 4, 0, { size: 11 }); },
  smrMastFx(F, view) { smrArcAt(F.x + F.face * 10, F.y - 104, F.face, 92, 62, -88, 20, { life: 0.24 }); const h = smrHand(view); smrGrit(h[0], h[1], 9, -90, { spread: 60, speed: 420 }); },
  smrKickFx(F, view) { const p = smrFootP(view, SMR_BACK_FOOT.test(F.mv)); smrArcAt(F.x, F.y - 66, Math.sign(p[0] - F.x) || F.face, Math.max(50, Math.abs(p[0] - F.x)), 66, -16, 13, { life: 0.18 }); smrGrit(p[0], p[1], 6, smrFwd(F.face, 30), { spread: 70, speed: 240 }); },
  smrKickBigFx(F, view) { const p = smrFootP(view, SMR_BACK_FOOT.test(F.mv)), d = Math.sign(p[0] - F.x) || F.face; smrArcAt(F.x, F.y - 74, d, Math.max(70, Math.abs(p[0] - F.x)), 96, -34, 24, { life: 0.28 }); smrGrit(p[0], p[1], 16, smrFwd(d, 20), { spread: 90, speed: 520, size: 4 }); Effects.spawn('speedlines', { dir: d, life: 0.18, n: 7, alpha: 0.26 }); },
  smrSweepFx(F) { smrPuff(F.x + F.face * 50, 8, F.face, { size: 14, reach: 90 }); smrGrit(F.x + F.face * 60, -8, 14, smrFwd(F.face, 35), { spread: 50, speed: 460 }); },
  smrRakeFx(F, view) { const h = smrHand(view, SMR_BACK_HAND.test(F.mv)); smrGrit(h[0], Math.min(-5, h[1]), 13, smrFwd(F.face, 42), { spread: 60, speed: 420 }); smrPuff(h[0], 4, F.face, { size: 11, reach: 60 }); },
  smrLashFx(F, view) { const y = view && view.S ? view.S.sh[1] : F.y - 110; smrArcAt(F.x, y, F.face, 96, -52, 40, 17, { cloth: true, life: 0.24 }); if (view && view.extra) for (const v of view.extra.veils) v.kick(F.face * 900, -80); },
  smrDropFx(F) { Effects.spawn('speedlines', { dir: 1, life: 0.2, n: 5, alpha: 0.2 }); smrGrit(F.x, F.y - 60, 8, -90, { spread: 60, speed: 200 }); },
  smrThudFx(F) { smrPuff(F.x, 14, 0, { size: 21, reach: 170 }); smrGrit(F.x, -8, 26, -90, { spread: 130, speed: 620, size: 4 }); Camera.shake(7, 0.24); if (smrK4()) Kairos.wave(F.x, -14, { amp: 12, r: 220, life: 0.28 }); },
  smrGatherFx(F, view) { const od = view && view.extra && view.extra.od.at, h = smrHand(view, false); if (od) Effects.spawn('smrJet', { p: od.slice(), q: h, lift: 26, w: 7, life: 0.2 }); },
  smrTwinFx(F, view) { const h = smrHand(view); smrArcAt(F.x, F.y - 96, F.face, 90, -100, 10, 22, { life: 0.26 }); smrGrit(h[0], h[1], 20, smrFwd(F.face, 15), { spread: 60, speed: 640, size: 3.8 }); },
  smrJetFx(F, view) { const h = smrHand(view); Effects.spawn('smrJet', { p: h, q: [F.x + F.face * 122, -8], lift: 34, w: 18, life: 0.36 }); smrGrit(h[0], h[1], 12, smrFwd(F.face, 10), { spread: 50, speed: 420 }); },
  smrPushFx(F) { smrPuff(F.x + F.face * 40, 9, F.face, { size: 18, reach: 130 }); Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 6, alpha: 0.22 }); },
  smrStampFx(F, view) { const p = smrFootP(view); smrPuff(p[0], 12, 0, { size: 18, reach: 140 }); Effects.spawn('smrPit', { x: p[0], r: 90, life: 0.5 }); smrGrit(p[0], -6, 18, -90, { spread: 110, speed: 480 }); Camera.shake(8, 0.24); if (smrK4()) Kairos.wave(p[0], -8, { amp: 14, r: 260, life: 0.3 }); },
  smrWhirlFx(F) { for (const half of ['back', 'front']) Effects.spawn('smrWhirl', { slot: F.slot, half, layer: half, h: 230 + (F.smrS ? smrUnder(F.smrS, F.x) * 3 : 0), r: 50, life: F.mv === 'KCU' ? 0.75 : 0.5, dx: F.face * 20 }); smrPuff(F.x, 8, 0, { size: 16 }); },
  smrFillFx(F, view) { const od = view && view.extra && view.extra.od.at; if (od) for (const d of [-1, 1]) Effects.spawn('smrJet', { p: [F.x + d * 140, -5], q: od.slice(), lift: 40, w: 9, life: 0.45 }); },
  smrSinkFx(F) { Effects.spawn('smrPit', { x: F.x + F.face * 62, r: 62 }); },
  smrHeaveFx(F) { smrArcAt(F.x, F.y - 80, F.face, 100, 60, -150, 24, { life: 0.3 }); smrGrit(F.x + F.face * 50, -8, 20, -90, { spread: 80, speed: 560, size: 4 }); },
  smrHeavyFx(F) { smrPuff(F.x + F.face * 40, 9, 0, { size: 16, reach: 110 }); Camera.shake(5, 0.18); },
  smrVeilSpinFx(F, view) { for (const [r, a] of [[88, -160], [74, 20]]) smrArcAt(F.x, F.y - 104, F.face, r, a, a + 190, 18, { cloth: true, life: 0.32 }); if (view && view.extra) for (const v of view.extra.veils) v.kick(F.face * 700, -260); },
  smrRainFx(F, view) { const od = view && view.extra && view.extra.od.at; if (od) for (const d of [-70, 0, 70]) Effects.spawn('smrJet', { p: od.slice(), q: [F.x + d, -4], lift: 10, w: 12, life: 0.4 }); },
  smrVaultFx(F, view, e) { const o = (e && e.o) || {}; smrPuff(o.x0 === undefined ? F.x : o.x0, 7, 0, { size: 14 }); if (o.peak && o.x1 !== undefined) Effects.spawn('smrJet', { p: [o.x0, -8], q: [o.x1, -8], lift: o.peak * 1.7, w: 8, life: 0.4 }); },
  smrXCall(F) { smrPuff(F.x, 8, 0, { size: 14 }); if (typeof Music !== 'undefined' && Music.duck) Music.duck(0.3, 1.4); },
  smrXQuake(F) { smrPuff(F.x + F.face * 60, 16, 0, { size: 24, reach: 220 }); smrGrit(F.x + F.face * 60, -8, 30, -90, { spread: 130, speed: 720, size: 4.4 }); Camera.shake(12, 0.4); },
});

// ---------- eventos ----------
const smrView = slot => SMR_VIEWS[slot];
Object.assign(FXP.events, {
  smrPour(e) { const V = smrView(e.slot); if (V) V.rain(e.px, Math.min(34, 6 + e.n * 2), 40, 40 + e.wide * 40); Sound.sfx('smrPour', clamp(0.25 + e.n / 40, 0.25, 0.8), { pitch: 1.1 - e.n / 120 }); },
  smrDry(e) { smrGrit(e.px, -30, 4, 90, { speed: 60, size: 2 }); Sound.sfx('smrDry', 0.5); },
  // a duna canta: o aviso
  smrSong(e) {
    const V = smrView(e.slot), top = V ? Math.max(40, V.max) : 60, R = e.r >= SMR_AVAL, L = e.l >= SMR_AVAL;
    smrTag(e.px, -top - 58, R && L ? '«  A DUNA CANTA  »' : R ? 'A DUNA CANTA  »' : '«  A DUNA CANTA', 22, undefined, 0.6);
    Effects.spawn('ring', { p: [e.px, -top], r0: 20, r1: 90, w: 4, squash: 0.45, color: SMR_SAND_RGB, life: 0.3 });
    Sound.sfx('smrSong', clamp(0.5 + Math.max(e.r, e.l) / 160, 0.5, 1), { pitch: 1.15 - Math.min(0.35, Math.max(e.r, e.l) / 260) });
  },
  smrFall(e) { smrPuff(e.px, 14, e.dir, { size: 24, reach: 240, life: 0.9 }); smrGrit(e.px, -40, 24, smrFwd(e.dir, 20), { spread: 60, speed: 620, size: 4 }); Camera.shake(5 + Math.min(8, e.n / 10), 0.35); Sound.sfx('smrFall', clamp(0.5 + e.n / 120, 0.5, 1)); },
  smrSelf(e) { smrPuff(e.px, 8, e.dir, { size: 17, reach: 110 }); smrTag(e.px, -190, 'A DUNA A EMPURROU', 18, '#a8e4da'); },
  smrWaveHit(e) { if (e.r === 'block') smrPuff(e.px, 8, e.dir, { size: 16, reach: 100 }); },
  smrSig(e) { smrTag(e.px, -220, 'AVALANCHE  ' + e.n, 28, '#ffe7a6'); if (smrK4()) { Kairos.impactFrame(2, { ink: [42, 22, 14], paper: [251, 233, 189] }); Kairos.shot('bump', { dir: 1 }); } },
  smrEat(e) { smrGrit(e.px, e.py, 14, smrFwd(-e.dir, 40), { speed: 360 }); smrPuff(e.px, 5, 0, { y: e.py, size: 13 }); Sound.sfx('smrSandHit', 0.6, { pitch: 0.8 }); },
  smrFoeShove(e) { smrPuff(e.px, 7, e.dir, { size: 15, reach: 100 }); smrGrit(e.px, -20, 12, smrFwd(e.dir, 30), { speed: 420 }); Sound.sfx('smrPlough', 0.6); },
  smrPlough(e) { smrGrit(e.px, -16, 8, smrFwd(e.dir, 45), { speed: 380 }); Sound.sfx('smrPlough', 0.35); },
  smrFill(e) { Sound.sfx('smrFillUp', 0.4, { pitch: 1 + Math.min(0.4, e.n / 40) }); },
  smrBury(e) { Effects.spawn('smrPit', { x: e.px, r: 90, life: 1 }); Effects.spawn('smrColumn', { x: e.px, h: 70, w: 44, layer: 'back' }); smrTag(e.px, -210, 'ENTERRADO', 24); Sound.sfx('smrSink', 1); },
  smrTrap(e) { Effects.spawn('smrPit', { x: e.px, r: 66 }); smrPuff(e.px, 6, 0, { size: 13 }); Sound.sfx('smrSink', 0.7); },
  smrWipe(e) { const x = e.px === undefined ? 0 : e.px, y = e.py === undefined ? -90 : e.py; smrGrit(x, y, 18, -90, { spread: 300, speed: 380 }); smrPuff(x, 6, 0, { y, size: 14 }); Sound.sfx('smrCloth', 1); },
  smrStone(e, G) { const F = G.M.fighters[e.slot]; smrPuff(F.x, 16, 0, { size: 22, reach: 200 }); for (const d of [-1, 1]) Effects.spawn('smrColumn', { x: F.x + d * 46, h: 90, w: 20 }); Camera.shake(10, 0.3); Sound.sfx('smrBurst', 0.9); },
});
