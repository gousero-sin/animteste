// The Ember Crucible — Kane, o Fundidor de Sinos: perfil de movimento do motor 4.5 ("Kinesis").
// O mais pesado e imponente da atualização (weight 1.65, lead 'chest', follow 0.85, antic 0.85, snap 1.15,
// arc 0.6, squash 0.55, over 0.5, hold 0.5). O chão sente cada pouso e o Grande Sino atrasa e passa do ponto.
// Em Ressonância (>= 30) e Sino Dobrado (>= 65), a postura em guarda se abre pronta para descarregar o bronze.
'use strict';

const KNB_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function knbBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function knbMotionPre(view, F, tgt) {
  if (!view.knbM) view.knbM = { resW: 0, dblW: 0 };
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const m = view.knbM, C = view.C, vib = F.knbVib || 0;
  if (view.m45Live) {
    m.resW += ((vib >= 30 && vib < 65 ? 1 : 0) - m.resW) * 0.12;
    m.dblW += ((vib >= 65 ? 1 : 0) - m.dblW) * 0.12;
  }
  if (!KNB_M45_IDLE.has(F.st) || !C || !C.lib) return;
  const cache = view.knbPoseCache || (view.knbPoseCache = {});
  if (m.resW > 0.01 && C.lib.knbResPose) {
    const A = cache.knbResPose || (cache.knbResPose = poseOverlay(C.seed, C.lib.knbResPose));
    knbBlendPose(tgt, A, m.resW * 0.72);
  }
  if (m.dblW > 0.01 && C.lib.knbDoublePose) {
    const B = cache.knbDoublePose || (cache.knbDoublePose = poseOverlay(C.seed, C.lib.knbDoublePose));
    knbBlendPose(tgt, B, m.dblW * 0.8);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('kane', {
    weight: 1.65, lead: 'chest', follow: 0.85, antic: 0.85, snap: 1.15, arc: 0.6, squash: 0.55, over: 0.5, hold: 0.5,
    blend: { 'idle>walk': 8, 'walk>idle': 9, 'run>idle': 8, 'attack>idle': 11, '*>hitstun': 2, 'air>land': 4, 'land>idle': 8, 'idle>run': 6 },
    air: { rise: 'knbRise', apex: 'knbApex', fall: 'knbFall', apexV: 250 },
    loco: { sway: 4.5, bob: 3.5, brake: 'knbBrake', lean: 1.15 },
    idle: {
      breath: { amp: 1.25, period: 3.6 },
      shift: { amp: 4.5, period: 7.5 },
      alert: { dist: 230, lean: -3, pose: 'knbAlert' },
      fidgets: [{ anim: 'fid.knbSettle', every: [280, 500] }, { anim: 'fid.knbHum', every: [340, 620] }],
    },
    react: { pop: 1.1, arms: 0.85, guard: 1.2, splat: 1.2 },
    moves: {
      L1: { antic: 0.4, snap: 1.35, lead: 'hand', over: 0.35 },
      L2: { antic: 0.5, snap: 1.3, lead: 'hand', over: 0.4 },
      H: { antic: 1, snap: 1.35, lead: 'chest', over: 0.58, squash: 0.7, hold: 0.65 },
      HF: { antic: 0.95, lead: 'chest', over: 0.58, follow: 0.95, squash: 0.7 },
      HU: { antic: 0.9, lead: 'hand', arc: 0.85, squash: 0.75 },
      HD: { antic: 1, weight: 1.85, lead: 'chest', squash: 0.85, hold: 0.65 },
      HB: { antic: 0.85, lead: 'hand', arc: 0.8, over: 0.5 },
      K: { antic: 0.6, lead: 'foot', over: 0.45 },
      KD: { antic: 0.7, lead: 'foot', arc: 0.75 },
      KF: { antic: 0.75, lead: 'foot', over: 0.55 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.75 },
      KB: { antic: 0.75, lead: 'hip', arc: 0.8, over: 0.55 },
      LF: { antic: 0.5, lead: 'hand', follow: 0.8 },
      LU: { antic: 0.55, lead: 'hand', arc: 0.8 },
      LD: { antic: 0.5, lead: 'hand' },
      LB: { antic: 0.5, lead: 'chest', over: 0.45 },
      SN: { antic: 0.85, lead: 'chest', hold: 0.6 },
      SF: { antic: 0.9, weight: 1.8, lead: 'chest', follow: 0.95, over: 0.58, squash: 0.7 },
      SD: { antic: 0.8, lead: 'hand', squash: 0.65, hold: 0.6 },
      SU: { antic: 0.95, lead: 'chest', squash: 0.85, hold: 0.6 },
      SB: { antic: 0.75, weight: 1.8, lead: 'chest', squash: 0.6, hold: 0.8 },
      JS: { antic: 0.6, lead: 'hand', arc: 0.75 },
      JSD: { antic: 0.85, weight: 1.9, lead: 'chest', squash: 0.9 },
      X: { antic: 1, weight: 1.9, lead: 'chest', squash: 0.85, follow: 1 },
      LC: { follow: 0.9, lead: 'chest', over: 0.55 },
      LCF: { follow: 0.9, lead: 'chest', over: 0.55 },
      LCD: { follow: 0.95, lead: 'chest', squash: 0.8 },
      LCU: { follow: 0.95, lead: 'hand', squash: 0.75 },
      LCB: { follow: 0.95, lead: 'hip', arc: 0.85 },
      KC: { follow: 0.9, lead: 'foot', over: 0.55 },
      KCF: { follow: 0.95, lead: 'chest', over: 0.6 },
      KCD: { follow: 0.95, lead: 'foot', squash: 0.85 },
      KCU: { follow: 0.95, lead: 'foot', squash: 0.8 },
      KCB: { follow: 0.95, lead: 'hip', arc: 0.9 },
    },
    hooks: {
      pre(view, F, tgt) { knbMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 85);
        void e;
      },
    },
  });
}
