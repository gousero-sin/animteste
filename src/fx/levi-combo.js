// Tiamara: os efeitos dos golpes. A mão e o pé saem do esqueleto da vista; o peso é sempre água grossa. Cada combo tem o seu
// desenho: a bronca bate palmas de água, a escada de ondas sobe, o pião abre roda, o pisão levanta coroa, o gêiser fura.
'use strict';

Object.assign(MVFX_SFX, {
  lvtSlapFx: ['lvtSwing', 0.4], lvtRakeFx: ['lvtSwing', 0.5], lvtDustFx: ['lvtStep', 0.5], lvtPushFx: ['lvtSurge', 0.5], lvtRiseFx: ['lvtSurge', 0.45], lvtKneeFx: ['lvtSwing', 0.4], lvtTailFx: ['lvtFin', 0.5], lvtSoleFx: ['lvtSwing', 0.45],
  lvtFallFx: ['lvtSurge', 0.55], lvtPokeFx: ['lvtSwing', 0.25], lvtPinchFx: ['lvtFin', 0.25], lvtHookFx: ['lvtSwing', 0.5], lvtHemFx: ['lvtFin', 0.5], lvtStompFx: ['lvtStomp', 0.6], lvtCallFx: ['lvtCall', 0.7], lvtRideFx: ['lvtSurge', 0.8],
  lvtNestFx: ['lvtCoral', 0.7], lvtGrabFx: ['lvtSwing', 0.5], lvtTossFx: ['lvtSurge', 0.6], lvtXCallFx: ['lvtHorn', 1], lvtEarsFx: ['lvtSwing', 0.5], lvtStepFx: ['lvtStep', 0.5], lvtSpankFx: ['lvtSwing', 0.5], lvtDragFx: ['lvtFin', 0.45], lvtTwirlFx: ['lvtFin', 0.5],
  lvtHipFx: ['lvtSwing', 0.45], lvtGeyserFx: ['lvtGeyser', 0.8],
});

// as opções que o golpe deu a este efeito (o motor só passa o lutador e a vista)
function lvtEvO(F, name) {
  const mv = moveOf(F);
  if (mv && mv.ev) for (const e of mv.ev) if (e[1] === name && Math.abs(e[0] - F.mf) <= 1) return e[2] || {};
  return {};
}
const lvtFar = (F, S, a, b) => ((S[a][0] - S.hip[0]) * F.face >= (S[b][0] - S.hip[0]) * F.face ? S[a] : S[b]);
const lvtAngle = (F, c, p) => Math.atan2(p[1] - c[1], (p[0] - c[0]) * F.face) / DEG;
// arco de água que segue um membro: do ângulo atual para trás
function lvtTrail(F, c, p, back, w, o) { const r = Math.max(46, Math.hypot(p[0] - c[0], p[1] - c[1])), a = lvtAngle(F, c, p); lvtWaveAt(c[0], c[1], F.face, r, a + back, a - 8, w, o); }

Object.assign(FXP.moves, {
  // ---- mãos ----
  lvtSlapFx(F, view) { const o = lvtEvO(F, 'lvtSlapFx'), S = view.S; lvtTrail(F, S.sh, lvtFar(F, S, 'hF', 'hB'), o.back ? 84 : -84, o.big ? 21 : 14, { life: o.big ? 0.27 : 0.2 }); if (o.big) lvtDustAt(F.x, 4, -F.face); },
  lvtRakeFx(F, view) { const o = lvtEvO(F, 'lvtRakeFx'), h = lvtFar(F, view.S, 'hF', 'hB'); Effects.spawn('lvtRake', { p: [h[0] + F.face * 14, h[1]], face: F.face, r: o.big ? 66 : 46, rot: o.air ? 38 : -26, life: 0.22 }); },
  lvtPushFx(F, view) { const o = lvtEvO(F, 'lvtPushFx'), h = view.S.hF, k = o.big ? 1.45 : 1; for (let i = 0; i < 3; i++) lvtWaveAt(h[0] - F.face * (30 - i * 30), h[1], F.face, (34 + i * 15) * k, 62, -62, (13 + i * 3) * k, { life: 0.2 + i * 0.05 }); Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 4, alpha: 0.18 }); },
  lvtRiseFx(F) { const o = lvtEvO(F, 'lvtRiseFx'), k = o.small ? 0.7 : 1; lvtWaveAt(F.x + F.face * 6, F.y - 110 * k, F.face, 104 * k, 64, -88, 24 * k, { life: 0.3 }); lvtCrownAt(F.x + F.face * 70, 60 * k, 90 * k); },
  lvtPokeFx(F) { const o = lvtEvO(F, 'lvtPokeFx'); lvtDropsAt(F.x + F.face * (o.x || 90), F.y + (o.y || -130), 2, F.face > 0 ? 0 : 180, 240, 40, { size: 3.6, life: 0.3 }); },
  lvtPinchFx(F, view) { const o = lvtEvO(F, 'lvtPinchFx'), h = view.S.hF; if (o.twist) lvtWaveAt(h[0], h[1], F.face, 24, 200, -120, 8, { life: 0.24 }); else lvtDropsAt(h[0], h[1], 3, -90, 180, 160, { size: 3.6, life: 0.34 }); },
  lvtHookFx(F, view) { const h = lvtFar(F, view.S, 'hF', 'hB'); lvtWaveAt(F.x + F.face * 56, F.y - 96, F.face, 62, -70, 78, 17); lvtDropsAt(h[0], h[1], 4, F.face > 0 ? 180 : 0, 300, 70); },
  lvtEarsFx(F) { const x = F.x + F.face * 92, y = F.y - 146; for (const s of [-1, 1]) lvtWaveAt(x + s * 44, y, -s, 34, 70, -70, 12, { life: 0.2 }); Effects.spawn('lvtHiss', { p: [x, y], r: 34, rot: F.face > 0 ? 0 : Math.PI, color: LVT_FX_FOAM, life: 0.26 }); },
  lvtSpankFx(F) { lvtWaveAt(F.x + F.face * 40, F.y - 120, F.face, 84, -100, 40, 17); lvtDustAt(F.x + F.face * 40, 3); },
  lvtGrabFx(F, view) { const h = view.S.hF; Effects.spawn('lvtRake', { p: [h[0] + F.face * 8, h[1]], face: F.face, r: 38, rot: 8, life: 0.2 }); },
  lvtTossFx(F) { lvtWaveAt(F.x, F.y - 100, F.face, 120, 90, -110, 22, { life: 0.32 }); lvtDustAt(F.x, 7, -F.face); },
  // ---- pés e cauda ----
  lvtKneeFx(F, view) { const o = lvtEvO(F, 'lvtKneeFx'), S = view.S, k = lvtFar(F, S, 'kF', 'kB'); lvtTrail(F, S.hip, k, 80, o.low ? 11 : 15); if (!o.low) lvtDropsAt(k[0], k[1], 3, F.face > 0 ? -40 : -140, 280, 60); },
  lvtTailFx(F, view) { const o = lvtEvO(F, 'lvtTailFx'), f = o.back ? -F.face : F.face, x = F.x + f * (o.x || 110) * 0.35; lvtWaveAt(x, F.y - 16, f, (o.x || 110) * 0.72, 150, -14, 18, { sq: 0.3, life: 0.26 }); lvtCrownAt(F.x + f * (o.x || 110), 46, 40); if (view.extra) for (const p of view.extra.tail.p) p[2] -= f * 9; },
  lvtSoleFx(F, view) { const o = lvtEvO(F, 'lvtSoleFx'), S = view.S, p = lvtFar(F, S, 'fF', 'fB'); if (o.down) { lvtWaveAt(p[0], p[1] - 60, F.face, 56, -90, 70, 15); return; } if (o.back) { lvtWaveAt(S.hip[0], S.hip[1], -F.face, 84, 70, -40, 16); return; } lvtTrail(F, S.hip, p, 82, o.big ? 22 : 15, { life: o.big ? 0.27 : 0.2 }); if (o.big) lvtDustAt(F.x, 5, -F.face); },
  lvtHemFx(F, view) { const o = lvtEvO(F, 'lvtHemFx'); lvtWaveAt(F.x, F.y - (o.down ? 40 : 70), F.face, 96, o.down ? -60 : 110, o.down ? 90 : -50, 19, { color: LVT_FX_CORAL, hi: '255,176,142', life: 0.28 }); if (view.extra) for (const c of [view.extra.tail, view.extra.front]) for (const p of c.p) { p[2] -= F.face * 8; p[3] += 5; } },
  lvtHipFx(F, view) { const h = view.S.hip; lvtWaveAt(h[0] - F.face * 10, h[1], F.face, 54, 80, -80, 16); lvtDropsAt(h[0] + F.face * 40, h[1], 4, F.face > 0 ? -20 : -160, 320, 60); },
  lvtStompFx(F, view) { const o = lvtEvO(F, 'lvtStompFx'), x = F.x + F.face * 52; lvtCrownAt(x, o.big ? 118 : 78, o.big ? 120 : 78, { n: o.big ? 9 : 7 }); Effects.spawn('ring', { p: [x, -3], r0: 16, r1: o.big ? 210 : 130, squash: 0.2, w: 6, color: LVT_FX_HI, life: 0.28 }); lvtDustAt(x, o.big ? 10 : 6); Decals.skid(x, o.big ? 80 : 50, F.face); Camera.shake(o.big ? 9 : 5, 0.18); void view; },
  lvtFallFx(F, view) { const o = lvtEvO(F, 'lvtFallFx'), h = view.S.hip; lvtWaveAt(h[0], h[1] - 30, F.face, o.big ? 90 : 66, -110, 80, o.big ? 26 : 17, { life: 0.26 }); lvtDropsAt(h[0], h[1] - 60, 6, -90, 340, 70); },
  lvtTwirlFx(F) { const k = lvtEvO(F, 'lvtTwirlFx').k || 0; lvtWaveAt(F.x, F.y - 40 - k * 32, k % 2 ? -F.face : F.face, 92 + k * 14, 190, -20, 16 + k * 3, { sq: 0.32, life: 0.3, color: k % 2 ? LVT_FX_CORAL : LVT_FX_SEA, hi: k % 2 ? '255,176,142' : LVT_FX_HI }); },
  lvtDragFx(F) { lvtWaveAt(F.x + F.face * 60, F.y - 12, -F.face, 92, 170, 10, 14, { sq: 0.28, life: 0.3 }); lvtDustAt(F.x + F.face * 100, 6, -F.face); },
  lvtDustFx(F) { lvtDustAt(F.x - F.face * 30, 5, -F.face); lvtDropsAt(F.x - F.face * 20, -6, 3, F.face > 0 ? -150 : -30, 240, 50, { size: 4 }); },
  lvtStepFx(F) { lvtDustAt(F.x + F.face * 20, 4); lvtCrownAt(F.x + F.face * 30, 40, 30, { n: 5, life: 0.3 }); },
  lvtGeyserFx(F) {
    const x = F.x + F.face * 100;
    lvtCrownAt(x, 90, 250, { n: 5, life: 0.5 }); lvtCrownAt(x, 130, 90, { n: 9, life: 0.42 }); lvtDropsAt(x, -160, 14, -90, 760, 70, { size: 7, life: 0.8 }); Camera.shake(7, 0.24);
    if (typeof MatrixView !== 'undefined') MatrixView.fx('lvtGeyser', { x, y: 0, z: 0, life: 0.55 });
  },
  // ---- a ninhada ----
  // o chamado: ela ergue a voz, e a cabeça responde na cor dela
  lvtCallFx(F, view) { const k = lvtEvO(F, 'lvtCallFx').k || 0, S = view.S; Effects.spawn('lvtHiss', { follow: () => [view.S.head[0], view.S.head[1] + 10], r: 46, rot: F.face > 0 ? 0 : Math.PI, color: LVT_FX_HEAD[k][1] }); Effects.spawn('ring', { p: [S.hip[0] - F.face * 20, S.hip[1] - 40], r0: 12, r1: 104, w: 6, color: LVT_FX_HEAD[k][0], life: 0.26 }); lvtDustAt(F.x, 4); },
  lvtRideFx(F) { lvtCrownAt(F.x - F.face * 20, 84, 120, { color: '246,200,50', hi: '255,250,190' }); Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 6, alpha: 0.2 }); },
  lvtNestFx(F, view) { Effects.spawn('ring', { p: [F.x + F.face * 30, F.y - 84], r0: 150, r1: 60, w: 9, color: LVT_FX_CORAL, life: 0.24 }); lvtDustAt(F.x, 5); void view; },
  lvtXCallFx(F, view) { Effects.spawn('lvtHiss', { follow: () => [view.S.head[0], view.S.head[1]], r: 110, rot: -Math.PI / 2, life: 0.5, color: '255,240,176' }); lvtCrownAt(F.x, 140, 120, { n: 11, life: 0.6 }); Camera.shake(6, 0.4); },

  // ---------- ganchos do lutador ----------
  // o passo dela é molhado e pesa
  'frame.levi'(F, view) {
    const ex = view.extra, S = view.S;
    if (!ex || !S) return;
    for (const [j, i] of [['fF', 0], ['fB', 1]]) { const on = S[j][1] > pisoY(F) - 5, was = ex['on' + i]; ex['on' + i] = on; if (on && was === false && (F.st === 'walk' || F.st === 'run')) { Sound.sfx('lvtStep', F.st === 'run' ? 0.4 : 0.24, { pitch: 0.95 + i * 0.1 }); if (F.st === 'run') lvtDropsAt(S[j][0], -4, 3, F.vx > 0 ? -140 : -40, 220, 60, { size: 3.8, life: 0.36 }); } }
    if (ex.t % 47 === 0 && ex.hair.L[1]) { const p = ex.hair.L[1][LVT_LOCK_N]; lvtDropsAt(p[0], p[1], 1, 90, 30, 10, { size: 3.4, life: 0.4 }); }   // o cabelo pinga
  },
  'land.levi'(F, view, e) { const v = (e && e.v) || 600; if (view.extra) view.extra.land(v); Sound.sfx('lvtStomp', clamp(v / 2200, 0.2, 0.55)); if (v > 700) lvtCrownAt(F.x, 60, 34, { n: 7, life: 0.32, y: F.y - 2 }); },
  'jump.levi'(F, view) { if (view.extra) view.extra.sinkV += 1.6; Sound.sfx('lvtFin', 0.3); lvtDropsAt(F.x, F.y - 4, 4, -90, 240, 160, { size: 4 }); },
  'dash.levi'(F) { lvtWaveAt(F.x, F.y - 14, Math.sign(F.vx) || F.face, 74, 176, 60, 13, { sq: 0.34, life: 0.26 }); Sound.sfx('lvtSurge', 0.3, { pitch: 1.2 }); },
});

// o gêiser em 3D: coluna de energia de água que sobe girando, com anel de espuma
if (typeof mxFx === 'function') {
  mxFx('lvtGeyser', {
    life: 0.55,
    build(K0) {
      const K = lvtKit(K0), tube = K.tube(10, '#2C96A0', { rad: 12, ink: 3, inkColor: LVT_FX_INK, colors: (u, a) => (Math.sin((u * 3 + a * 2) * TAU) > 0.3 ? [0.9, 1, 0.96] : Math.sin((u * 3 + a * 2) * TAU) > -0.3 ? [0.42, 0.86, 0.8] : [0.12, 0.5, 0.56]) });
      const foam = K.many(K.ball(11, 10, 8), 0xffffff, Array.from({ length: 12 }, () => ({ at: [0, 0, 0], color: '#F0FFF8' })), { ink: 2.4, inkColor: LVT_FX_INK });
      foam.traverse(q => { q.frustumCulled = false; });
      return { tube, foam, d: new K0.T.Object3D() };
    },
    step(st, u) {
      const h = 330 * Ease.o(Math.min(1, u * 2.6)) * (u > 0.7 ? (1 - u) / 0.3 : 1), P = [], R = [];
      for (let i = 0; i <= 10; i++) { const v = i / 10; P.push([Math.sin(v * 7 + u * 16) * 9 * v, h * v, Math.cos(v * 7 + u * 16) * 9 * v]); R.push((40 - 18 * v + Math.sin(v * 12 - u * 30) * 4) * Math.min(1, (1 - u) * 4)); }
      st.tube.set(P, R);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + u * 3, r = i % 2 ? 58 + u * 60 : 30, y = i % 2 ? 8 + Math.sin(u * Math.PI) * 26 : h + Math.sin(i * 3 + u * 14) * 14; st.d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); st.d.scale.setScalar(Math.max(0.01, (i % 2 ? 1 : 1.5) * (1 - u))); st.d.updateMatrix(); st.foam.userData.mesh.setMatrixAt(i, st.d.matrix); st.foam.userData.hull.setMatrixAt(i, st.d.matrix); }
      st.foam.userData.mesh.instanceMatrix.needsUpdate = st.foam.userData.hull.instanceMatrix.needsUpdate = true;
    },
  });
}
