// Samael / Lúcifer — perfil de movimento do motor 4.5 "Kinesis".
// Elegância leve e régia em Samael (weight 0.96, lead 'hand', arcos largos e fluídos), modulando postura de guarda
// para a imponência predadora de Lúcifer (smlDemonReady) sempre que F.smlDemonT > 0.
'use strict';

const SML_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function smlBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function smlMotionPre(view, F, tgt) {
  if (!view.smlM) view.smlM = { demonW: 0, gest: 0, mode: 0 };
  const m = view.smlM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const mode = F.smlDemonT > 0 ? 1 : 0;
  if (view.m45Live) {
    m.demonW += (mode - m.demonW) * 0.12;
    if (mode !== m.mode) { m.gest = 14; m.mode = mode; }
    if (m.gest > 0) m.gest--;
  }
  if (SML_M45_IDLE.has(F.st) && C && C.lib && m.demonW > 0.01 && C.lib.smlDemonReady) {
    const cache = view.smlPoseCache || (view.smlPoseCache = {});
    const D = cache.smlDemonReady || (cache.smlDemonReady = poseOverlay(C.seed, C.lib.smlDemonReady));
    smlBlendPose(tgt, D, m.demonW * 0.72);
  }
  if (m.gest > 0) {
    const env = Math.sin(Math.PI * (1 - m.gest / 14));
    tgt[PX.ln] += (m.mode ? -8 : 6) * env;
    tgt[PX.hd] += (m.mode ? -10 : 6) * env;
    tgt[PX.nk] = Math.max(tgt[PX.nk], env * 0.9);
    tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.9);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('samael', {
    weight: 0.96, lead: 'hand', follow: 0.74, antic: 0.56, snap: 1.32, arc: 0.84, squash: 0.44, over: 0.42, hold: 0.34,
    blend: {
      'idle>walk': 6, 'walk>idle': 8, 'run>idle': 7, 'attack>idle': 9,
      '*>hitstun': 1.8, 'air>land': 4, 'land>idle': 7, 'idle>run': 5,
    },
    air: { rise: 'smlRise', apex: 'smlApex', fall: 'smlFall', apexV: 240 },
    loco: { sway: 3.4, bob: 2.2, brake: 'smlBrake', lean: 1.05 },
    idle: {
      breath: { amp: 1.05, period: 3.5 },
      shift: { amp: 3.2, period: 6.4 },
      alert: { dist: 240, lean: -2, pose: 'smlAlert' },
      fidgets: [
        { anim: 'fid.smlCuff', every: [290, 490] },
        { anim: 'fid.smlSnap', every: [340, 580] },
      ],
    },
    react: { pop: 1.05, arms: 0.92, guard: 1.08, splat: 1.05 },
    moves: {
      L1: { antic: 0.3, snap: 1.48, lead: 'hand', arc: 0.78 },
      L2: { antic: 0.4, snap: 1.42, lead: 'hand', over: 0.44 },
      H: { antic: 0.85, snap: 1.46, lead: 'chest', over: 0.5, hold: 0.5, squash: 0.6 },
      HF: { antic: 0.78, snap: 1.42, lead: 'chest', over: 0.48, follow: 0.82 },
      HU: { antic: 0.78, lead: 'chest', arc: 0.92, squash: 0.6 },
      HD: { antic: 0.92, weight: 1.25, lead: 'chest', squash: 0.68, hold: 0.52 },
      HB: { antic: 0.72, lead: 'hip', arc: 0.92, over: 0.48 },
      K: { antic: 0.45, lead: 'foot', over: 0.42 },
      KD: { antic: 0.55, lead: 'foot', arc: 0.82 },
      KF: { antic: 0.6, lead: 'foot', over: 0.48 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.6 },
      KB: { antic: 0.55, lead: 'hip', arc: 0.86, over: 0.48 },
      SN: { antic: 0.62, snap: 1.45, lead: 'hand', hold: 0.4 },
      SF: { antic: 0.65, snap: 1.46, lead: 'chest', follow: 0.86, over: 0.5 },
      SD: { antic: 0.66, lead: 'chest', squash: 0.55 },
      SU: { antic: 0.82, lead: 'chest', arc: 0.95, squash: 0.7 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.58 },
      JS: { antic: 0.48, lead: 'hand', squash: 0.5 },
      JSD: { antic: 0.7, weight: 1.25, lead: 'chest', squash: 0.75 },
      X: { antic: 0.9, lead: 'chest', squash: 0.7, follow: 0.85 },
      XF: { antic: 0.95, lead: 'chest', squash: 0.75, follow: 0.9 },
      LC: { follow: 0.82, snap: 1.5, lead: 'hand', over: 0.46 },
      LCF: { follow: 0.85, lead: 'chest', over: 0.48 },
      LCD: { follow: 0.84, weight: 1.22, lead: 'chest', squash: 0.65 },
      LCU: { follow: 0.9, lead: 'chest', arc: 0.9 },
      LCB: { follow: 0.88, lead: 'hip', arc: 0.95 },
      KC: { follow: 0.82, snap: 1.48, lead: 'foot' },
      KCF: { follow: 0.86, lead: 'chest', over: 0.48 },
      KCD: { follow: 0.84, lead: 'foot', hold: 0.48 },
      KCU: { follow: 0.9, lead: 'foot', arc: 0.88 },
      KCB: { follow: 0.88, lead: 'hip', arc: 0.95 },
    },
    hooks: {
      pre(view, F, tgt) { smlMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.34 + dmg / 95);
        void e;
      },
    },
  });
}
