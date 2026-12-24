// Holy: os efeitos dos golpes. A pena risca crescente fino, a asa varre um crescente largo que solta penas, o calcanhar de
// mármore racha o chão, e o vão respira: disco que gira para dentro. O ponto vem da mão, do pé ou da ponta da asa REAL.
'use strict';

Object.assign(MVFX_SFX, {
  bhSlashFx: ['bhSwish', 0.4], bhWingFx: ['bhFlap', 0.6], bhDustFx: ['bhStep', 0.5], bhThrustFx: ['bhSwish', 0.5], bhHeelFx: ['bhSwish', 0.45], bhLowFx: ['bhSwish', 0.4], bhDiveFx: ['bhFlap', 0.7],
  bhCallFx: ['bhGlass', 0.5], bhRollFx: ['bhSpin', 0.8], bhGyroFx: ['bhSpin', 0.9], bhGyroEndFx: ['bhFlap', 0.8], bhDishFx: ['bhSpin', 0.8], bhLadderFx: ['bhSpin', 0.7], bhShellFx: ['bhFlap', 0.7], bhBurstFx: ['bhSpin', 0.8],
  bhChoirFx: ['bhGather', 0.9], bhChoirGoFx: ['bhFlap', 0.9], bhInhaleFx: ['bhInhale', 0.7], bhPulseFx: ['bhPulseS', 0.9], bhHorizonFx: ['bhPulseS', 1], bhDropFx: ['bhSwish', 0.7],
  bhCollarFx: ['bhSpin', 0.5], bhSpitFx: ['bhPulseS', 0.6], bhGrindFx: ['bhGrind', 0.7], bhMillFx: ['bhSpin', 0.7], bhLiftFx: ['bhSpin', 0.5], bhArcFx: ['bhSpin', 0.5], bhSawFx: ['bhGrind', 0.7], bhRideFx: ['bhGrind', 0.6], bhThudFx: ['bhToll', 0.4], bhEclipseFx: ['bhInhale', 0.9],
});

// as opções que o golpe deu a este efeito (o motor só passa o lutador e a vista)
function bhEvO(F, name) {
  const mv = moveOf(F);
  if (mv && mv.ev) for (const e of mv.ev) if (e[1] === name && Math.abs(e[0] - F.mf) <= 1) return e[2] || {};
  return {};
}
const bhMidOf = v => [(v.S.neck[0] + v.S.hip[0]) / 2, (v.S.neck[1] + v.S.hip[1]) / 2];
const bhVoidAt = v => { const S = v.S; return bhHoleAt(S, bhFrameOf(S)); };
const bhHot = (F, v, o = {}) => Effects.spawn('bhWell', Object.assign({ follow: () => bhVoidAt(v), r0: 110, r1: 10, life: 0.3 }, o));

Object.assign(FXP.moves, {
  bhSlashFx(F, v) { const o = bhEvO(F, 'bhSlashFx'), s = v.S.sh; bhArcAt(s[0], s[1], F.face, o.r || 92, o.a0 || 0, o.a1 || 0, 13, 0.17); },
  bhWingFx(F, v) {
    const o = bhEvO(F, 'bhWingFx'), m = [v.S.neck[0], v.S.neck[1] + 18]; bhArcAt(m[0], m[1], F.face, o.r || 130, o.a0 || 0, o.a1 || 0, 26, 0.24, { layer: 'back' });
    const a = (o.a1 || 0) * DEG, r = o.r || 130; bhPlume(m[0] + Math.cos(a) * r * F.face * 0.8, m[1] + Math.sin(a) * r * 0.8, 3, F.face > 0 ? -20 : -160, 300, 90, 20); if (o.back) bhArcAt(m[0], m[1], -F.face, (o.r || 130) * 0.8, -(o.a0 || 0), -(o.a1 || 0), 18, 0.2, { layer: 'back' });
  },
  bhDustFx(F) { const o = bhEvO(F, 'bhDustFx'); bhDustAt(F.x - F.face * 10, o.big ? 11 : 5, -F.face); if (o.big) { Effects.spawn('bhCrackle', { p: [F.x + F.face * 40, -4], n: 5, r: 70, w: 6, rot: -Math.PI / 2, spread: 2.6 }); Camera.shake(5, 0.16); } },
  bhThrustFx(F, v) { const o = bhEvO(F, 'bhThrustFx'), h = v.S.hF; bhBladesAt(h[0], h[1], F.face, o.big ? 3 : 1, o.big ? 104 : 74, 0.34, o.big ? 15 : 11); if (o.big) { Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.16 }); bhPlume(h[0], h[1], 3, F.face > 0 ? 180 : 0, 260, 80, 18); } },
  bhHeelFx(F, v) {
    const o = bhEvO(F, 'bhHeelFx'), S = v.S, t = o.knee ? S.kF : o.b ? S.fB : S.fF, h = S.hip, r = Math.max(56, Math.hypot(t[0] - h[0], t[1] - h[1])), a = Math.atan2(t[1] - h[1], (t[0] - h[0]) * F.face) / DEG;
    bhArcAt(h[0], h[1], F.face, r, a + (o.up ? 74 : 62), a - (o.up ? 24 : 8), o.big ? 24 : 15, o.big ? 0.24 : 0.18); if (o.big) { Camera.shake(3, 0.12); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 5, alpha: 0.14 }); }
  },
  bhLowFx(F) { const o = bhEvO(F, 'bhLowFx'), x = F.x + F.face * (o.x || 120) * 0.45; Effects.spawn('bhArc', { p: [x, F.y - 24], flat: 0.26, face: o.back ? -F.face : F.face, r: (o.x || 120) * 0.56, a0: 170, a1: -20, w: 16, life: 0.2 }); bhDustAt(F.x + F.face * (o.x || 120) * 0.7, 4, F.face); },
  bhDiveFx(F) { const o = bhEvO(F, 'bhDiveFx'); bhPlume(F.x, F.y - 110, o.big ? 8 : 4, -90, 420, 120, 26); Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 5, alpha: 0.14 }); },
  // o aviso de todo especial: a pálpebra da roda se abre acima dela, grande, e o vão puxa o ar
  bhCallFx(F, v) { const o = bhEvO(F, 'bhCallFx'), s = F.slot; Effects.spawn('bhEye', { follow: () => [v.S.head[0] + F.face * 4, v.S.head[1] - 74], r: 24 + (o.i || 0) * 4, life: 0.34, iris: s ? '#d9493f' : BH_C.iris }); bhHot(F, v, { r0: 90, life: 0.24 }); },
  bhRollFx(F) { bhDustAt(F.x + F.face * 90, 8, -F.face); Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 8, alpha: 0.18 }); },
  bhGyroFx(F, v) { bhHot(F, v, { r0: 170, life: 0.3 }); bhRing3(F.x, F.y - 120, { r: 150, grow: -0.4, life: 0.3, th: 90 }); },
  bhGyroEndFx(F, v) { const m = bhMidOf(v); bhArcAt(m[0], m[1], F.face, 156, -110, 60, 30, 0.26); bhPlume(m[0] + F.face * 90, m[1], 6, F.face > 0 ? -20 : -160, 560, 90, 26); },
  bhDishFx(F) { bhDustAt(F.x + F.face * 120, 8, F.face); Effects.spawn('ring', { p: [F.x + F.face * 70, -30], r0: 40, r1: 220, w: 5, squash: 0.18, color: BH_FX_GOLD, life: 0.26 }); },
  bhLadderFx(F) { bhDustAt(F.x, 7); Effects.spawn('bhArc', { p: [F.x, F.y - 120], face: F.face, r: 140, a0: 60, a1: -110, w: 22, life: 0.24, layer: 'back' }); },
  bhShellFx(F, v) { Effects.spawn('ring', { follow: () => bhMidOf(v), r0: 150, r1: 74, w: 5, color: BH_FX_GOLD, life: 0.22 }); },
  bhBurstFx(F, v) { const m = bhMidOf(v); for (const s of [-1, 1]) bhArcAt(m[0], m[1], s, 132, 80, -100, 28, 0.26);  },
  // Coro: os três aros correm para dentro (aviso) e abrem
  bhChoirFx(F, v) { for (let i = 0; i < 3; i++) Effects.spawn('ring', { follow: () => bhMidOf(v), r0: 250 + i * 60, r1: 40, w: 6 - i, color: i === 1 ? BH_FX_POR : BH_FX_GOLD, life: 0.4 + i * 0.03 }); bhHot(F, v, { r0: 190, life: 0.42, squash: 0.8 }); Camera.shake(3, 0.3); },
  bhChoirGoFx(F, v) { const m = bhMidOf(v); for (let i = 0; i < 3; i++) bhRing3(m[0], m[1], { r: BH_R[i], grow: 1.5, life: 0.34 + i * 0.06, i, th: [0, 90, 45][i] }); bhPlume(m[0], m[1], 12, -90, 820, 350, 30); ScreenFX.doFlash(0.1, BH_FX_POR); },
  bhInhaleFx(F, v) { const o = bhEvO(F, 'bhInhaleFx'); bhHot(F, v, { r0: o.long ? 190 : 120, life: o.long ? 0.3 : 0.2, layer: 'front', squash: 0.7 }); if (o.long) Effects.spawn('bhStreaks', { follow: () => bhVoidAt(v), face: F.face, len: 380, h: 220, n: 16, life: 0.4 }); },
  bhPulseFx(F, v) { const m = bhVoidAt(v); Effects.spawn('bhWell', { p: m, r0: 190, r1: 20, out: 1, life: 0.34, squash: 0.86, layer: 'front' }); bhRing3(m[0], m[1], { r: 50, grow: 2.6, life: 0.32, color: 0xff8a3a }); },
  bhHorizonFx(F, v) { Effects.spawn('bhStreaks', { follow: () => bhVoidAt(v), face: F.face, len: 420, h: 250, n: 20, life: 0.46 }); bhHot(F, v, { r0: 230, life: 0.36, squash: 0.8 }); if (bhM3()) MatrixView.fx('bhMaw', { x: bhVoidAt(v)[0] + F.face * 60, y: bhVoidAt(v)[1], z: 40, life: 0.42 }); Camera.shake(4, 0.3); },
  bhDropFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 6, alpha: 0.16 }); },
  bhXCallFx(F, v) { Sound.sfx('bhGather', 1); Sound.sfx('bhVoice', 0.9, { pitch: 0.5 }); bhHot(F, v, { r0: 260, life: 0.36, squash: 0.8, layer: 'front' }); Effects.spawn('bhStreaks', { follow: () => bhVoidAt(v), face: F.face, len: 460, h: 280, n: 22, life: 0.42 }); Camera.shake(3, 0.2); },
  bhXGoFx(F, v) { const m = bhMidOf(v); Sound.sfx('bhPulseS', 1); bhArcAt(m[0], m[1], F.face, 190, -80, 80, 34, 0.28); bhPlume(m[0], m[1], 10, -90, 800, 340, 30); },
  // combos
  bhCollarFx(F, v) { const m = v.S.hF; Effects.spawn('ring', { p: [m[0] + F.face * 30, m[1]], r0: 90, r1: 30, w: 5, squash: 0.4, color: BH_FX_GOLD, life: 0.22 }); },
  bhSpitFx(F, v) { const m = bhVoidAt(v); Effects.spawn('bhWell', { p: m, r0: 130, r1: 14, out: 1, life: 0.28, layer: 'front' }); Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 7, alpha: 0.18 }); },
  bhGrindFx(F) { bhSparksLow(F.x + F.face * 120, F.face); }, bhSawFx(F) { bhSparksLow(F.x + F.face * 100, F.face, -90); }, bhRideFx(F) { bhSparksLow(F.x + F.face * 20, -F.face); bhDustAt(F.x, 7, -F.face); },
  bhMillFx(F) { bhArcAt(F.x + F.face * 40, F.y - 90, F.face, 120, 90, -90, 22, 0.24); },
  bhLiftFx(F) { bhDustAt(F.x + F.face * 90, 5); Effects.spawn('ring', { p: [F.x + F.face * 90, F.y - 60], r0: 30, r1: 110, w: 4, squash: 0.35, color: BH_FX_GOLD, life: 0.26 }); },
  bhArcFx(F) { bhArcAt(F.x, F.y - 120, F.face, 170, -150, 0, 18, 0.26, { layer: 'back' }); },
  bhThudFx(F) { const o = bhEvO(F, 'bhThudFx'); bhDustAt(F.x + F.face * (o.x || 100), 9); Camera.shake(6, 0.18); },
  bhEclipseFx(F, v) { const o = bhEvO(F, 'bhEclipseFx'), m = bhMidOf(v); Effects.spawn('bhWell', { p: m, r0: 150, r1: 8, out: o.out, life: 0.3, squash: 0.8, layer: 'front' }); if (bhM3()) MatrixView.fx('bhMaw', { x: m[0], y: m[1], z: 30, life: 0.34, s: 170 }); bhPlume(m[0], m[1], 6, -90, 360, 340, 22); },
});
function bhSparksLow(x, dir, y = -10) { Particles.burst(PT.SPARK, x, y, 12, { dir: dir > 0 ? -150 : -30, spread: 60, speed: 620, size: 3, life: 0.34, alpha: 1, grav: 900, rgb: [255, 200, 96] }); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60, w: 3, color: BH_FX_GOLD, life: 0.18 }); }
