// Filó: os efeitos dos golpes. O furo sai da ponta da pata que está batendo (lida do aparelho da vista, não de um número
// solto), o tamanco risca um arco de madeira, as varridas levantam pó no chão, e cada combo tem a sua costura: ponto
// atrás, linha reta de alinhavo, cruz, laço que sobe, roda, trem, pé de valsa.
'use strict';

Object.assign(MVFX_SFX, {
  filPokeFx: ['filWhip', 0.3], filDustFx: ['filStep', 0.4], filRiseFx: ['filWhip', 0.45], filClogFx: ['filSwish', 0.4], filSweepFx: ['filScrape', 0.35], filDiveFx: ['filSwish', 0.6],
  filThrowFx: ['filWhip', 0.5], filLineUpFx: ['filStep', 0.6], filLineGoFx: ['filSwish', 0.6], filNetWarnFx: ['filGather', 0.8], filNetPullFx: ['filWhip', 0.8], filUndoFx: ['filSwish', 0.5],
  filLassoFx: ['filSwish', 0.45], filLassoGoFx: ['filWhip', 0.6], filHangFx: ['filReel', 0.6], filStitchFx: ['filWhip', 0.35], filSeamFx: ['filReel', 0.4], filCrossFx: ['filWhip', 0.4],
  filLaceUpFx: ['filCinch', 0.6], filSwingFx: ['filSwish', 0.5], filWheelFx: ['filSwish', 0.5], filStompFx: ['filClogBig', 0.4],
});

// as opções que o golpe deu a este efeito (o motor só passa o lutador e a vista)
function filEvO(F, name) {
  const mv = moveOf(F);
  if (mv && mv.ev) for (const e of mv.ev) if (e[1] === name && Math.abs(e[0] - F.mf) <= 1) return e[2] || {};
  return {};
}
// a ponta da pata que bate mais longe agora; sem pata batendo, o ponto do golpe
function filTip(F, view, o) {
  let best = null, bd = -1e9;
  const L = view.extra && view.extra.legs ? view.extra.legs.L : [];
  for (const l of L) if (l.mode === 'strike' && l.c) { const d = o.x === undefined ? (l.c.t[0] - F.x) * F.face : -Math.hypot(l.c.t[0] - F.x - F.face * o.x, l.c.t[1] - F.y - o.y); if (d > bd) { bd = d; best = l; } }
  return best ? { t: best.c.t, e: best.c.e } : { t: [F.x + F.face * (o.x || 110), F.y + (o.y || -90)], e: [F.x + F.face * 50, F.y + (o.y || -90) - 10] };
}
function filFoot(F, S) { const a = (S.fF[0] - S.hip[0]) * F.face, b = (S.fB[0] - S.hip[0]) * F.face; return a >= b ? S.fF : S.fB; }
// o alinhavo: linha de pontos de um lugar a outro, que se costura e some
FXD.filStitch = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 2.4)), dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], d = Math.hypot(dx, dy) || 1, n = Math.max(2, Math.round(d / 17)), nx = -dy / d, ny = dx / d;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.lineCap = 'round';
    for (const [c, w] of [[FIL_FX_INK, 5.6], [`rgba(${e.color || FIL_FX_LINEN},1)`, 2.8]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
      for (let i = 0; i < n * u; i++) {
        const q = i / n, r = (i + 0.62) / n, z = e.zig ? (i % 2 ? e.zig : -e.zig) : 0;
        ctx.moveTo(e.a[0] + dx * q + nx * z, e.a[1] + dy * q + ny * z); ctx.lineTo(e.a[0] + dx * r + nx * (e.zig ? -z : 0), e.a[1] + dy * r + ny * (e.zig ? -z : 0));
      }
      ctx.stroke();
    }
  },
};
const filStitchLine = (a, b, zig = 0, color, life = 0.36) => Effects.spawn('filStitch', { a: a.slice(), b: b.slice(), zig, color, life });

Object.assign(FXP.moves, {
  // ---- patas ----
  filPokeFx(F, view) { const o = filEvO(F, 'filPokeFx'), p = filTip(F, view, o), k = o.big ? 1.5 : 1; Effects.spawn('filPierce', { a: [lerp(p.t[0], p.e[0], 1.7 * k), lerp(p.t[1], p.e[1], 1.7 * k)], b: [lerp(p.e[0], p.t[0], 1.3 * k), lerp(p.e[1], p.t[1], 1.3 * k)], w: 4 + 3 * k }); if (o.big) filBits(p.t[0], p.t[1], 3, F.face > 0 ? 180 : 0, 200, 60); },
  filRiseFx(F, view) { const o = filEvO(F, 'filRiseFx'), p = filTip(F, view, { x: 60, y: -220 }); Effects.spawn('filPierce', { a: [p.t[0] - F.face * 24, p.t[1] + 130], b: [p.t[0] + F.face * 6, p.t[1] - 26], w: o.big ? 10 : 7, life: 0.18 }); filArcAt(F.x + F.face * 20, F.y - 120, F.face, 96, 40, -80, o.big ? 15 : 11); filDustAt(F.x, 4); },
  filSweepFx(F) { const o = filEvO(F, 'filSweepFx'), x = F.x + F.face * (o.x || 120); Effects.spawn('filPierce', { a: [F.x + F.face * 10, pisoY(F) - 8], b: [x + F.face * 14, pisoY(F) - 5], w: o.big ? 9 : 6, life: 0.17 }); filDustAt(x, o.big ? 8 : 5, F.face, pisoY(F) - 3); if (o.big) Decals.skid(x - F.face * 40, 60, F.face); },
  filDiveFx(F, view) { const o = filEvO(F, 'filDiveFx'), S = view.S; Effects.spawn('filPierce', { a: [S.hip[0], S.hip[1] - 110], b: [S.hip[0] + (F.vx || 0) * 0.03, S.hip[1] + 60], w: o.big ? 15 : 10, life: 0.18, layer: 'back' }); if (o.big) Effects.spawn('ring', { p: [S.hip[0], S.hip[1] - 20], r0: 14, r1: 90, squash: 0.35, w: 4, color: FIL_FX_LINEN, life: 0.22 }); },
  // ---- tamancos ----
  filClogFx(F, view) { const o = filEvO(F, 'filClogFx'), h = view.S.hip, p = filFoot(F, view.S), r = Math.max(48, Math.hypot(p[0] - h[0], p[1] - h[1])), a = Math.atan2(p[1] - h[1], (p[0] - h[0]) * F.face) / DEG; filArcAt(h[0], h[1], F.face, r, a + 78, a - 10, o.big ? 19 : 13, o.big ? 0.24 : 0.19); if (o.big) filDustAt(F.x, 5, -F.face); },
  filStompFx(F) { const o = filEvO(F, 'filStompFx'), x = F.x + F.face * 40; if (o.air) { Effects.spawn('ring', { p: [x, F.y - 60], r0: 10, r1: 80, squash: 0.4, w: 4, color: FIL_FX_LINEN, life: 0.2 }); return; } filDustAt(x, 9); Effects.spawn('ring', { p: [x, -3], r0: 16, r1: 130, squash: 0.2, w: 5, color: FIL_FX_BRASS, life: 0.26 }); filChips(x, -8, 4, F.face, 260); Camera.shake(4, 0.14); },
  filWheelFx(F, view) { const k = filEvO(F, 'filWheelFx').k || 0, h = view.S.hip; filArcAt(h[0], h[1], F.face, 66 + k * 9, -200 + k * 40, 60, 12 + k * 4, 0.26); },
  filDustFx(F) { const o = filEvO(F, 'filDustFx'); filDustAt(F.x - F.face * 60, o.big ? 9 : 5, -F.face); if (o.big) { filDustAt(F.x + F.face * 60, 5, -F.face); Effects.spawn('speedlines', { dir: F.face, life: 0.13, n: 5, alpha: 0.18 }); } },
  // ---- a renda ----
  filThrowFx(F, view) { const h = view.S.hF; Effects.spawn('filPierce', { a: [h[0] - F.face * 30, h[1] - 8], b: [h[0] + F.face * 50, h[1] + 4], w: 6 }); },
  filLineUpFx(F) { filDustAt(F.x, 5); },
  filLineGoFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 7, alpha: 0.24 }); if (F.filRun >= 0) Effects.spawn('filFxTrail', { slot: F.slot, life: 0.5 }); },
  // o aviso: o aro encolhe até o peito e cada fio pisca do alfinete para ela
  filNetWarnFx(F, view) { Effects.spawn('filGatherRing', { follow: () => [view.S.neck[0], view.S.neck[1] + 20], r0: 190, life: 0.27 }); if (filCount(F)) { Effects.spawn('filFxWarn', { slot: F.slot, life: 0.27 }); filTag(F.x, F.y - 236, 'FECHA!', '#ffe3a0', 22); } },
  filNetPullFx(F, view) { const c = view.S.neck; for (const s of [-1, 1]) filStitchLine([c[0] + F.face * 60, c[1] + s * 24], [c[0] - F.face * 40, c[1] + s * 6]); Effects.spawn('ring', { p: [c[0], c[1] + 20], r0: 20, r1: 120, w: 4, color: FIL_FX_LINEN, life: 0.22 }); Camera.shake(4, 0.14); },
  filUndoFx(F) { filDustAt(F.x + F.face * 50, 7, F.face); },
  filLassoFx(F, view) { Effects.spawn('filFxLasso', { follow: () => [view.S.hF[0], view.S.hF[1] - 26], life: 0.16 }); },
  filLassoGoFx(F, view) { const h = view.S.hF; filStitchLine(h, [F.x + F.face * 172, F.y - 98], 0, undefined, 0.22); Effects.spawn('filFxLasso', { p: [F.x + F.face * 160, F.y - 98], life: 0.2, big: 1 }); },
  filHangFx(F) { filDustAt(F.x, 2, 0, F.y - 4); filMedal(F.x, F.y - 96 - FIL_HANG_L, 22, { n: 6, w: 2.2, life: 0.4 }); },
  // ---- combos: cada um com a sua costura ----
  filStitchFx(F, view) { const o = filEvO(F, 'filStitchFx'), p = filTip(F, view, o), k = o.k || 0, q = [F.x + F.face * o.x, F.y + o.y]; Effects.spawn('filPierce', { a: [lerp(p.t[0], p.e[0], 2), lerp(p.t[1], p.e[1], 2)], b: [q[0] + F.face * 26, q[1]], w: 6 + k * 2 }); filStitchLine([q[0] - F.face * 34, q[1] + 26], [q[0] + F.face * 24, q[1] - 26], 5 + k, k === 2 ? FIL_FX_BRASS : undefined); },
  filSeamFx(F) { const k = filEvO(F, 'filSeamFx').k || 0, y = F.y - 96 + (k - 1) * 14; filStitchLine([F.x - F.face * (60 + k * 40), y], [F.x + F.face * (110 + k * 26), y], 0, k === 2 ? FIL_FX_BRASS : undefined, 0.4); Effects.spawn('speedlines', { dir: F.face, life: 0.12, n: 3 + k, alpha: 0.16 }); },
  filCrossFx(F) { const k = filEvO(F, 'filCrossFx').k || 0, x = F.x + F.face * 108, y = F.y - 84, r = 40 + k * 10; if (k !== 1) filStitchLine([x - r, y - r], [x + r, y + r], 0, undefined, 0.42); if (k) filStitchLine([x + r, y - r], [x - r, y + r], 0, k === 2 ? FIL_FX_BRASS : undefined, 0.42); },
  filLaceUpFx(F) { for (let i = 0; i < 3; i++) filMedal(F.x + F.face * (74 + i * 8), F.y - 110 - i * 66, 22 + i * 8, { n: 8 + i, w: 2.4, squash: 0.62, life: 0.3 + i * 0.07 }); filStitchLine([F.x + F.face * 66, F.y - 60], [F.x + F.face * 96, F.y - 280], 6); },
  filSwingFx(F, view) { const h = view.S.hip; filArcAt(h[0], h[1] - 70, F.face, 104, 150, 20, 10, 0.3); },
});
