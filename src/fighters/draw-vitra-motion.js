// The Ember Crucible — Vitra, a Sopradora de Vidro: perfil de movimento do motor 4.5 (Kinesis).
// Leve, ereta e precisa como flautista e esgrimista (weight 0.78, lead 'head', snap 1.4, arc 0.95). Quando alcança o
// Vitral Completo (3 ampolas), a guarda se ergue em postura de maestrina (vtrFull) fora dos golpes.
'use strict';

const VTR_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function vtrBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function vtrMotionPre(view, F, tgt) {
  if (!view.vtrM) view.vtrM = { fullW: 0, gest: 0, cnt: 0 };
  const m = view.vtrM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const cnt = Array.isArray(F.vtrAmp) ? F.vtrAmp.length : 0;
  if (view.m45Live) {
    m.fullW += ((cnt >= 3 ? 1 : 0) - m.fullW) * 0.12;
    if (cnt > m.cnt && cnt === 3) m.gest = 12;
    m.cnt = cnt;
    if (m.gest > 0) m.gest--;
  }
  if (VTR_M45_IDLE.has(F.st) && m.fullW > 0.01 && C.lib.vtrFull) {
    const cache = view.vtrPoseCache || (view.vtrPoseCache = {});
    const A = cache.vtrFull || (cache.vtrFull = poseOverlay(C.seed, C.lib.vtrFull));
    vtrBlendPose(tgt, A, m.fullW * 0.72);
  }
  if (m.gest > 0) {
    const env = Math.sin(Math.PI * (1 - m.gest / 12));
    tgt[PX.ln] -= 7 * env;
    tgt[PX.hd] -= 9 * env;
    tgt[PX.aux] = Math.max(tgt[PX.aux], env);
    tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.8);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('vitra', {
    weight: 0.78, lead: 'head', follow: 0.85, antic: 0.45, snap: 1.4, arc: 0.95, squash: 0.35, over: 0.3, hold: 0.35,
    blend: { 'idle>walk': 5, 'walk>idle': 7, 'run>idle': 6, 'attack>idle': 9, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 6, 'idle>run': 4 },
    air: { rise: 'vtrRise', apex: 'vtrApex', fall: 'vtrFall', apexV: 250 },
    loco: { sway: 4, bob: 3, brake: 'vtrBrake', lean: 1.15 },
    idle: {
      breath: { amp: 1.0, period: 3.1 },
      shift: { amp: 4.5, period: 6.2 },
      alert: { dist: 250, lean: -3.5, pose: 'vtrAlert' },
      fidgets: [
        { anim: 'fid.vtrSpin', every: [260, 450] },
        { anim: 'fid.vtrBreath', every: [340, 580] },
      ],
    },
    react: { pop: 1.15, arms: 1.05, guard: 1.0, splat: 1.05 },
    moves: {
      L1: { antic: 0.25, snap: 1.65, lead: 'hand', arc: 0.8 },
      L2: { antic: 0.35, snap: 1.5, lead: 'hand', arc: 1.0, over: 0.4 },
      H: { antic: 0.75, snap: 1.45, lead: 'chest', arc: 1.0, over: 0.45 },
      HF: { antic: 0.7, snap: 1.55, lead: 'head', over: 0.5, squash: 0.5 },
      HU: { antic: 0.8, lead: 'hand', arc: 1.0, squash: 0.55 },
      HD: { antic: 0.85, lead: 'head', squash: 0.65 },
      HB: { antic: 0.7, lead: 'hand', arc: 1.0, over: 0.45 },
      K: { antic: 0.4, lead: 'foot', over: 0.45 },
      KD: { antic: 0.55, lead: 'foot', arc: 1.0 },
      KF: { antic: 0.6, lead: 'foot', arc: 0.95, over: 0.5 },
      KU: { antic: 0.75, lead: 'foot', squash: 0.6 },
      KB: { antic: 0.55, lead: 'hip', arc: 1.0, over: 0.5 },
      LF: { antic: 0.35, lead: 'hand', follow: 0.9 },
      LU: { antic: 0.45, lead: 'hand', arc: 1.0 },
      LD: { antic: 0.35, lead: 'hand' },
      LB: { antic: 0.45, lead: 'head', arc: 0.95 },
      SN: { antic: 0.6, lead: 'head', hold: 0.5 },
      SF: { antic: 0.65, snap: 1.6, lead: 'head', over: 0.55, squash: 0.55 },
      SD: { antic: 0.65, lead: 'chest', hold: 0.5 },
      SU: { antic: 0.9, lead: 'head', arc: 1.0, squash: 0.65, hold: 0.55 },
      SB: { antic: 0.75, lead: 'chest', squash: 0.6, hold: 0.7 },
      JS: { antic: 0.45, lead: 'head', arc: 0.95 },
      JSD: { antic: 0.55, lead: 'head', squash: 0.7 },
      X: { antic: 0.85, lead: 'head', squash: 0.65, follow: 1.0 },
      LC: { follow: 0.9, lead: 'hand', arc: 1.0, over: 0.45 },
      LCF: { follow: 0.9, lead: 'head', arc: 0.95 },
      LCD: { follow: 0.95, lead: 'hand' },
      LCU: { follow: 0.95, lead: 'head', squash: 0.55 },
      LCB: { follow: 0.95, lead: 'hip', arc: 1.0 },
      KC: { follow: 0.9, snap: 1.55, lead: 'hip', arc: 1.0 },
      KCF: { follow: 0.9, lead: 'head', over: 0.5 },
      KCD: { follow: 0.95, lead: 'foot', hold: 0.45 },
      KCU: { follow: 0.95, lead: 'foot', squash: 0.6 },
      KCB: { follow: 0.95, lead: 'hip', arc: 1.0 },
    },
    hooks: {
      pre(view, F, tgt) { vtrMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.38 + dmg / 95);
        void e;
      },
    },
  });
}
