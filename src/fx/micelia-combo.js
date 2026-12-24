// Micélia: os efeitos dos golpes (mvfx) e o som que sai junto de cada um. A mão e o pé que batem vêm do esqueleto da vista.
// Cada golpe tem um desenho próprio de cogumelo, fio, renda ou esporo; nenhum cobre os pés de quem luta.
'use strict';

Object.assign(MVFX_SFX, {
  mclPalmFx: ['mclAir', 0.2], mclShelfGrowFx: ['mclSproutIn', 0.5], mclShelfFx: ['mclAir', 0.35], mclGlideFx: ['mclRustle', 0.3], mclSkirtFx: ['mclRustle', 0.35],
  mclPushFx: ['mclStep', 0.18], mclStemFx: ['mclSproutIn', 0.6], mclFootFx: ['mclAir', 0.28], mclSweepFx: ['mclRustle', 0.35], mclBrimFx: ['mclAir', 0.35],
  mclDiveFx: ['mclDig', 0.35], mclShutFx: ['mclShut', 0.5], mclPluckFx: ['mclPluck', 0.4], mclSowFx: ['mclPluck', 0.5], mclDigFx: ['mclDig', 0.7],
  mclCloseHandFx: ['mclSwell', 0.3], mclSnapFx: ['mclPluck', 0.7], mclStipeFx: ['mclGrow', 0.8], mclStipeTallFx: ['mclGrow', 1], mclFeedFx: ['mclRustle', 0.6],
  mclNetFx: ['mclThread', 0.6], mclHatOffFx: ['mclShut', 0.4], mclHatFx: ['mclSpin', 0.7], mclRainFx: ['mclPuff', 0.5], mclTwistFx: ['mclDig', 0.3], mclXPlungeFx: ['mclDig', 1],
  mclHyphaFx: ['mclThread', 0.4], mclBudFx: ['mclSproutIn', 0.5], mclCrawlFx: ['mclDig', 0.3], mclVeilFx: ['mclRustle', 0.45], mclRingFx: ['mclSproutIn', 0.6],
  mclTwinFx: ['mclPuff', 0.5], mclFanFx: ['mclSpin', 0.5], mclRotFx: ['mclPuff', 0.5], mclUprootFx: ['mclGrow', 0.8], mclWrapFx: ['mclThread', 0.6],
  mclUnveilFx: ['mclRustle', 0.6], mclFairyFx: ['mclGrow', 0.6], mclStompFx: ['mclStomp', 0.5], mclTrailFx: ['mclDig', 0.4], mclFloatFx: ['mclRustle', 0.35], mclRoundFx: ['mclRustle', 0.5],
});

const mclLeadHand = (F, S) => ((S.hF[0] - S.hB[0]) * F.face >= 0 ? S.hF : S.hB);
function mclLeadFoot(S) {
  const dF = Math.hypot(S.fF[0] - S.hip[0], S.fF[1] - S.hip[1]), dB = Math.hypot(S.fB[0] - S.hip[0], S.fB[1] - S.hip[1]);
  return dF >= dB ? S.fF : S.fB;
}
const mclPlantFoot = S => (S.fF[1] >= S.fB[1] ? S.fF : S.fB);
const mclHatAt = (view, S, x = 0.8) => (view.extra && view.extra.hat ? mclHatPt(view.extra.hat, x, 0) : S.head);
const mclKick = (c, ...a) => { if (c && c.ready) c.kick(...a); };

Object.assign(FXP.moves, {
  // ---- mãos ----
  mclPalmFx(F, view) { const h = mclLeadHand(F, view.S); mclMotes(h[0], h[1], 3, F.face > 0 ? 0 : 180, 200, 2.4, 60); },
  // dedos que se alongam em fio: três traços que se ramificam na ponta
  mclHyphaFx(F, view) { const h = mclLeadHand(F, view.S); mclHyph(h[0] + F.face * 14, h[1], 58, F.face > 0 ? 0 : Math.PI, 0.9, 4, 0.26); },
  // ---- a prateleira do antebraço ----
  mclShelfGrowFx(F, view) { const h = view.S.eF; mclPuffAt(h[0], h[1], 14, 5, 0.34); if (view.extra) view.extra.gillV += 0.1; },
  mclShelfFx(F, view) { const h = view.S.hF; mclArcAt(h[0] - F.face * 44, h[1] + 6, F.face, 74, -80, 40, 18, 0.24, '122,48,64'); },
  // ---- corpo ----
  mclGlideFx(F, view) { mclDirt(mclPlantFoot(view.S)[0], 3, -F.face); mclMotes(view.S.hip[0], view.S.hip[1], 4, F.face > 0 ? 180 : 0, 160, 2.4, 60); },
  mclPushFx(F, view) { mclDirt(mclPlantFoot(view.S)[0], 3, -F.face); },
  mclSkirtFx(F, view) { const p = view.S.hip; mclArcAt(p[0], p[1] + 26, F.face, 56, 100, -20, 13, 0.24, MCL_FX_WINE); if (view.extra) mclKick(view.extra.back, F.face * 500, -200); },
  mclTwistFx(F, view) { const p = view.S.hip; mclArcAt(p[0], p[1] + 20, F.face, 40, 160, -20, 9, 0.2); mclArcAt(p[0], p[1] + 34, -F.face, 34, 160, -20, 8, 0.22, MCL_FX_IVORY); },
  // ---- pernas ----
  mclFootFx(F, view) { const p = mclLeadFoot(view.S), h = view.S.hip; mclArcAt(h[0], h[1], F.face, Math.max(46, Math.hypot(p[0] - h[0], p[1] - h[1]) - 4), 60, clamp(Math.atan2(p[1] - h[1], (p[0] - h[0]) * F.face) / DEG - 12, -100, 50), 12, 0.2); },
  mclSweepFx(F, view) { const p = mclLeadFoot(view.S); Effects.spawn('mclArc', { p: [p[0] - F.face * 64, -12], face: F.face, r: 78, a0: 120, a1: -20, w: 13, sq: 0.28, life: 0.26 }); mclDirt(p[0], 5, F.face); },
  mclStompFx(F, view) { const p = mclLeadFoot(view.S); mclDirt(p[0], 7); Effects.spawn('mclFairyRing', { p: [p[0], 0], r: 54, n: 7, life: 0.6 }); Camera.shake(3, 0.12); },
  mclDiveFx(F, view) { Effects.spawn('mclTapRoot', { F, view, life: 0.5, p: [F.x, F.y] }); Effects.spawn('speedlines', { dir: F.face, life: 0.12, n: 4, alpha: 0.14 }); },
  mclCrawlFx(F, view) { const p = mclPlantFoot(view.S); mclHyph(p[0], -2, 70, F.face > 0 ? 0 : Math.PI, 0.7, 4, 0.34, 0.25); mclDirt(p[0], 3, F.face); },
  mclTrailFx(F) { for (let i = 0; i < 4; i++) mclSproutAt(F.x - F.face * (10 + i * 34), 16 + i * 5, i % 3, -F.face * 0.2, 0.6, i * 0.03); },
  // ---- o chapéu ----
  mclBrimFx(F, view) { const p = mclHatAt(view, view.S); mclArcAt(p[0] - F.face * 50, p[1] + 20, F.face, 60, -80, 20, 14, 0.22, '122,48,64'); if (view.extra) view.extra.rimV += 0.1; },
  mclShutFx(F, view) { if (view.extra) { view.extra.gillV -= 0.3; view.extra.rimV -= 0.12; } const p = mclHatAt(view, view.S, 0); mclPuffAt(p[0], p[1] + 14, 18, 5, 0.34); },
  mclHatOffFx(F, view) { mclMotes(view.S.head[0], view.S.head[1] - 10, 6, -90, 180, 2.6, 120); },
  mclHatFx(F, view) {
    const h = view.S.hip;
    for (const [d, w] of [[1, 0], [-1, 0.05]]) Effects.spawn('mclArc', { p: [h[0] + F.face * 14, h[1] - 14], face: F.face * d, r: 104, a0: -140, a1: 60, w: 20, sq: 0.55, life: 0.3 + w });
    Effects.spawn('ring', { p: [h[0], h[1] - 10], r0: 30, r1: 150, w: 5, squash: 0.5, color: MCL_FX_SPORE, life: 0.3 }); mclMotes(h[0], h[1], 16, -90, 420, 3, 360);
  },
  mclFanFx(F, view) { const h = mclLeadHand(F, view.S); Effects.spawn('mclGillFan', { p: h.slice(), r: 60, n: 9, rot: F.face > 0 ? 0 : Math.PI, arc: 1.9, life: 0.26 }); mclPuffAt(h[0] + F.face * 40, h[1], 26, 7, 0.5, F.face * 160); },
  mclFloatFx(F, view) { if (view.extra) { view.extra.gillV += 0.2; mclKick(view.extra.veil, 0, -500); } mclMotes(view.S.head[0], view.S.head[1], 5, 90, 120, 2.4, 160); },
  // ---- o véu ----
  mclVeilFx(F, view) { const p = view.S.neck; mclArcAt(p[0], p[1] + 20, F.face, 78, 130, -40, 20, 0.28, MCL_FX_IVORY); if (view.extra) mclKick(view.extra.veil, F.face * 1100, -300); },
  mclWrapFx(F, view) { const p = mclLeadHand(F, view.S); for (const d of [1, -1]) Effects.spawn('mclLace', { p: [p[0] + F.face * 24, p[1] + d * 14], r: 46, dir: d, life: 0.4 }); },
  mclUnveilFx(F, view) { const p = view.S.neck; Effects.spawn('mclLace', { p: [p[0] + F.face * 40, p[1]], r: 74, dir: F.face, life: 0.42 }); mclMotes(p[0] + F.face * 40, p[1], 14, -90, 360, 3, 300); if (view.extra) mclKick(view.extra.veil, F.face * 1300, -700); },
  // ---- cogumelos que saltam ----
  mclStemFx(F, view) { const h = mclLeadHand(F, view.S); mclSproutAt(h[0] + F.face * 16, clamp(-h[1] + 6, 60, 190), 0, F.face * 0.05, 0.45); mclDirt(h[0], 5); },
  mclBudFx(F, view) { const h = mclLeadHand(F, view.S); mclPuffAt(h[0], h[1], 16, 5, 0.35); mclSproutAt(h[0] + F.face * 12, 30, 2, F.face * 0.2, 0.5); },
  mclTwinFx(F) { mclSproutAt(F.x + F.face * 54, 62, 0, F.face * 0.18, 0.5); mclSproutAt(F.x + F.face * 88, 46, 1, F.face * 0.3, 0.5, 0.04); mclPuffAt(F.x + F.face * 70, -50, 26, 6, 0.45); },
  mclRotFx(F) { for (let i = 0; i < 3; i++) mclPuffAt(F.x + F.face * (46 + i * 34), -14, 18, 5, 0.5 + i * 0.05); mclSproutAt(F.x + F.face * 96, 34, 1, F.face * 0.2, 0.5); },
  mclUprootFx(F, view) { const h = mclLeadHand(F, view.S); mclHyph(h[0], h[1], 96, Math.PI / 2, 1.3, 6, 0.42); mclSproutAt(h[0] + F.face * 24, 96, 0, F.face * 0.12, 0.5); mclDirt(h[0], 10); Camera.shake(4, 0.16); },
  mclRingFx(F) { Effects.spawn('mclFairyRing', { p: [F.x, 0], r: 92, n: 12, life: 0.8 }); mclDirt(F.x, 5); },
  mclFairyFx(F) { Effects.spawn('mclFairyRing', { p: [F.x + F.face * 40, 0], r: 130, n: 16, life: 1 }); for (let i = -2; i <= 2; i++) mclSproutAt(F.x + F.face * 40 + i * 50, 58 - Math.abs(i) * 10, (i + 3) % 3, i * 0.1, 0.55); mclDirt(F.x, 8); Camera.shake(4, 0.16); },
  mclRoundFx(F) { mclDirt(F.x, 5); mclMotes(F.x, -60, 8, -90, 160, 2.6, 180); },
  // ---- especiais ----
  // colhe o esporo da aba: um ponto de luz na ponta dos dedos
  mclPluckFx(F, view) { const h = view.S.hF; Effects.spawn('mclGlow', { p: [h[0], h[1]], r: 20, color: MCL_FX_SPORE, life: 0.25 }); mclMotes(h[0], h[1], 3, -90, 90, 2.4, 90); if (view.extra) view.extra.rimV += 0.05; },
  mclSowFx(F, view) { const h = view.S.hF; mclMotes(h[0], h[1], 7, F.face > 0 ? 25 : 155, 260, 3, 40); mclArcAt(h[0] - F.face * 34, h[1] - 20, F.face, 48, -90, 30, 8, 0.2, MCL_FX_SPORE); },
  mclDigFx(F, view) { const h = view.S.hF; mclDirt(h[0], 9); mclHyph(h[0], -1, 80, F.face > 0 ? 0 : Math.PI, 0.5, 4, 0.36, 0.2); Camera.shake(3, 0.12); },
  mclCloseHandFx(F, view) { const h = view.S.hF; Effects.spawn('mclGlow', { p: [h[0], h[1]], r: 26, color: MCL_FX_SPORE, life: 0.3 }); if (view.extra) view.extra.gillV -= 0.15; },
  mclSnapFx(F, view) { const h = view.S.hF; Effects.spawn('mclGillFan', { p: h.slice(), r: 26, n: 6, rot: -Math.PI / 2, arc: 2.2, life: 0.2, color: MCL_FX_SPORE }); mclMotes(h[0], h[1], 8, -90, 260, 2.8, 140); if (view.extra) view.extra.gillV += 0.3; },
  mclStipeFx(F) { Effects.spawn('mclStipe', { p: [F.x + F.face * 58, 2], h: 222, dir: F.face, life: 0.62 }); mclDirt(F.x + F.face * 58, 10); Camera.shake(4, 0.16); },
  mclStipeTallFx(F) { Effects.spawn('mclStipe', { p: [F.x + F.face * 58, 2], h: 312, dir: F.face, tall: 1, life: 0.72 }); mclDirt(F.x + F.face * 58, 14); mclMotes(F.x + F.face * 58, -40, 16, -90, 520, 3.2, 80); Camera.shake(6, 0.2); },
  mclFeedFx(F, view) { const p = mclHatAt(view, view.S, 0); mclMotes(p[0], p[1], 20, 90, 220, 3.2, 200); mclPuffAt(p[0], p[1] + 24, 34, 7, 0.6); if (view.extra) mclKick(view.extra.veil, 0, -700); },
  mclNetFx(F) { Effects.spawn('mclNetCast', { slot: F.slot, x: F.x + F.face * 20, dir: F.face, life: 0.42 }); mclDirt(F.x + F.face * 60, 5, F.face); },
  mclRainFx(F, view) { const p = mclHatAt(view, view.S, 0.6); mclPuffAt(p[0], p[1] + 10, 22, 6, 0.4, F.face * 90); if (view.extra) view.extra.rimV += 0.16; },
  // ---- supremo (a entrada) ----
  mclXCall(F, view) { Sound.sfx('mclHum', 1, { pitch: 0.8 }); if (view.extra) view.extra.gillV += 0.4; mclMotes(view.S.head[0], view.S.head[1], 16, -90, 240, 3.4, 300); Camera.shake(3, 0.2); },
  mclXPlungeFx(F, view) { const h = view.S.hF; mclDirt(h[0], 16); mclHyph(h[0], -2, 190, F.face > 0 ? 0 : Math.PI, 0.6, 6, 0.5, 0.22); Camera.shake(8, 0.25); },
});

// a haste gigante da Estipe: sobe de uma vez, o chapéu abre no alto; atrás dos lutadores
FXD.mclStipe = {
  layer: 'back', life: 0.62,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), up = Ease.back(Math.min(1, age / 0.1)), out = k > 0.62 ? (1 - k) / 0.38 : 1, h = e.h * Math.min(1.08, up) * (0.25 + 0.75 * Ease.o(out));
    ctx.globalAlpha = Math.min(1, out * 2);
    for (const [dx, q, t] of [[-34, 0.22, 1], [36, 0.28, 2], [58, 0.15, 1]]) mclShroom(ctx, x + dx * e.dir, y, e.h * q * Math.min(1, up) * out, { tone: t, lean: dx * 0.004 * e.dir, plain: true });
    mclShroom(ctx, x, y, h, { w: e.tall ? 74 : 60, ch: e.tall ? 62 : 52, sw: 13, open: clamp(age * 9 - 0.3, 0, 1), lean: e.dir * 0.02 + Math.sin(age * 26) * 0.02 * Math.exp(-age * 7), glow: e.tall ? 0.4 * (1 - k) : 0 });
  },
};
// a rede de hifas: sai em leque rente ao chão e volta para a mão dela
FXD.mclNetCast = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, L = 172 * (k < 0.35 ? Ease.o(k / 0.35) : 1 - Ease.i((k - 0.35) / 0.65) * 0.72), d = e.dir, H = 46, C = 7, R = 3;
    const at = (i, j) => { const u = i / C, v = j / R - 0.5; return [e.x + d * L * u, -20 + v * H * Math.sqrt(u) + Math.sin(u * 7 + age * 20) * 2.5]; };
    ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const a = at(i, j), b = at(i + 1, j + 1), c = at(i, j + 1), q = at(i + 1, j); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(q[0], q[1]); }
    ctx.strokeStyle = 'rgba(27,15,20,0.9)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#FFF6E4'; ctx.lineWidth = 1.9; ctx.stroke();
    ctx.fillStyle = MCL_C.spore; ctx.strokeStyle = MCL_INK; ctx.lineWidth = 1.2;
    for (let j = 0; j <= R; j++) { const p = at(C, j); ctx.beginPath(); ctx.arc(p[0], p[1], 3.6, 0, TAU); ctx.fill(); ctx.stroke(); }
  },
};

// ---- a raiz-mestra: uma raiz trançada sob os pés, que desce com ela e some no pouso ----
FXD.mclTapRoot = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const S = e.view && e.view.S;
    if (!S || e.F.st !== 'attack') return;
    const x = (S.fF[0] + S.fB[0]) / 2, y = Math.max(S.fF[1], S.fB[1]) - 6, k = clamp(age / 0.1, 0, 1), len = 62 * k, turn = age * 26;
    const strand = (ph, w, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath();
      for (let i = 0; i <= 10; i++) { const u = i / 10, px = x + Math.sin(u * 9 - turn + ph) * 13 * (1 - u), py = y + u * len; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke();
    };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const ph of [0, 2.1, 4.2]) strand(ph, 10, '#1d0f16');
    for (const [ph, c] of [[0, '#c9ae88'], [2.1, '#E58A74'], [4.2, '#F1E4CB']]) strand(ph, 5.5, c);
    ctx.restore();
  },
};
