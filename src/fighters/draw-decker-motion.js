// Leva das Mergies — Detetive Decker: perfil de movimento do motor 4.5 "Kinesis".
// Agilidade tática de detetive (weight 0.96, lead 'hand', snap 1.42): golpes rápidos e secos de bastão e CQC,
// postura firme de tiro e leitura constante do alvo.
// hooks.pre ajusta a guarda quando Caso Exposto está ativo (dckExposed > 0), jamais alterando quadros de ataque.
'use strict';

const DCK_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function dckBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function dckMotionPre(view, F, tgt) {
  if (!view.dckM) view.dckM = { expW: 0, gest: 0, mode: 0 };
  const m = view.dckM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const mode = F.dckExposed > 0 ? 1 : 0;
  if (view.m45Live) {
    m.expW += (mode - m.expW) * 0.14;
    if (mode !== m.mode) { m.gest = 12; m.mode = mode; }
    if (m.gest > 0) m.gest--;
  }
  if (DCK_M45_IDLE.has(F.st) && C && C.lib) {
    const cache = view.dckPoseCache || (view.dckPoseCache = {});
    if (m.expW > 0.02 && C.lib.dckExposedReady) {
      const A = cache.dckExposedReady || (cache.dckExposedReady = poseOverlay(C.seed, C.lib.dckExposedReady));
      dckBlendPose(tgt, A, m.expW * 0.72);
    }
  }
  if (m.gest > 0 && m.mode > 0) {
    const env = Math.sin(Math.PI * (1 - m.gest / 12));
    tgt[PX.ln] -= 5 * env;
    tgt[PX.hd] -= 6 * env;
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('decker', {
    weight: 0.96, lead: 'hand', follow: 0.54, antic: 0.52, snap: 1.42, arc: 0.62, squash: 0.42, over: 0.35, hold: 0.32,
    blend: {
      'idle>walk': 5, 'walk>idle': 7, 'run>idle': 6, 'attack>idle': 8,
      '*>hitstun': 1.6, 'air>land': 4, 'land>idle': 6, 'idle>run': 4,
    },
    air: { rise: 'dckRise', apex: 'dckApex', fall: 'dckFall', apexV: 245 },
    loco: { sway: 3, bob: 2.6, brake: 'dckBrake', lean: 1.1 },
    idle: {
      breath: { amp: 1.0, period: 3.0 },
      shift: { amp: 3.5, period: 6.2 },
      alert: { dist: 240, lean: -2, pose: 'dckAlert' },
      fidgets: [
        { anim: 'fid.dckBadge', every: [260, 440] },
        { anim: 'fid.dckCheckMag', every: [340, 580] },
      ],
    },
    react: { pop: 1.05, arms: 0.95, guard: 1.05, splat: 1.05 },
    moves: {
      L1: { antic: 0.3, snap: 1.6, lead: 'hand', arc: 0.55 },
      L2: { antic: 0.38, snap: 1.55, lead: 'hand', over: 0.35 },
      H: { antic: 0.72, snap: 1.5, lead: 'chest', over: 0.48, hold: 0.42, squash: 0.52 },
      HF: { antic: 0.68, snap: 1.48, lead: 'chest', over: 0.46, follow: 0.72 },
      HU: { antic: 0.7, lead: 'hand', arc: 0.82, squash: 0.55 },
      HD: { antic: 0.78, weight: 1.15, lead: 'chest', squash: 0.62, hold: 0.45 },
      HB: { antic: 0.65, lead: 'hip', arc: 0.85, over: 0.45 },
      K: { antic: 0.42, lead: 'foot', over: 0.4 },
      KD: { antic: 0.5, lead: 'foot', arc: 0.75 },
      KF: { antic: 0.55, lead: 'foot', over: 0.48 },
      KU: { antic: 0.65, lead: 'foot', squash: 0.58 },
      KB: { antic: 0.55, lead: 'hip', arc: 0.82, over: 0.48 },
      SN: { antic: 0.35, snap: 1.65, lead: 'hand', hold: 0.35 },
      SF: { antic: 0.58, snap: 1.55, lead: 'chest', follow: 0.78, over: 0.48 },
      SD: { antic: 0.48, snap: 1.5, lead: 'hand', hold: 0.4 },
      SU: { antic: 0.68, lead: 'hand', arc: 0.88, squash: 0.65 },
      SB: { antic: 0.42, lead: 'hip', follow: 0.7, hold: 0.45 },
      JS: { antic: 0.35, lead: 'hand', snap: 1.55 },
      JSD: { antic: 0.65, weight: 1.18, lead: 'foot', squash: 0.7 },
      X: { antic: 0.78, lead: 'chest', squash: 0.65, follow: 0.8 },
      LC: { follow: 0.75, snap: 1.58, lead: 'hand', over: 0.42 },
      LCF: { follow: 0.8, lead: 'chest', over: 0.45 },
      LCD: { follow: 0.8, lead: 'chest', squash: 0.62 },
      LCU: { follow: 0.85, lead: 'hand', arc: 0.82 },
      LCB: { follow: 0.85, lead: 'hip', arc: 0.88 },
      KC: { follow: 0.75, snap: 1.55, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'chest', over: 0.46 },
      KCD: { follow: 0.8, lead: 'foot', hold: 0.45 },
      KCU: { follow: 0.85, lead: 'foot', arc: 0.82 },
      KCB: { follow: 0.85, lead: 'hip', arc: 0.9 },
    },
    hooks: {
      pre(view, F, tgt) { dckMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.32 + dmg / 100);
        void e;
      },
    },
  });
}
