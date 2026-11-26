// Magnus — perfil de movimento do motor 4.5 "Kinesis".
// Porte majestoso e levitante (weight 1.15, lead 'hand', follow 0.72), antecipação calculada e disparo
// magnético seco (snap 1.38). hooks.pre modula a postura quando Magnus carrega 3 estilhaços ou levita
// um objeto de cenário (ergue a mão e acende a aura), nunca interferindo em ataques ou cinemática.
'use strict';

const MGN_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function mgnBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function mgnMotionPre(view, F, tgt) {
  if (!view.mgnM) view.mgnM = { chargeW: 0, prevShards: 1, pulse: 0 };
  const m = view.mgnM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const shards = F.mgnShards || 0;
  const empowered = shards >= 3 || (F.mgnHeldCount || 0) > 0 ? 1 : 0;
  if (view.m45Live) {
    m.chargeW += (empowered - m.chargeW) * 0.12;
    if (shards > m.prevShards) m.pulse = 10;
    m.prevShards = shards;
    if (m.pulse > 0) m.pulse--;
  }
  if (MGN_M45_IDLE.has(F.st) && C && C.lib) {
    const cache = view.mgnPoseCache || (view.mgnPoseCache = {});
    if (m.chargeW > 0.01 && C.lib.mgnChargedPose) {
      const A = cache.mgnChargedPose || (cache.mgnChargedPose = poseOverlay(C.seed, C.lib.mgnChargedPose));
      mgnBlendPose(tgt, A, m.chargeW * 0.75);
    }
  }
  if (m.pulse > 0) {
    const env = Math.sin(Math.PI * (1 - m.pulse / 10));
    tgt[PX.ln] -= 4 * env;
    tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.75);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('magnus', {
    weight: 1.15, lead: 'hand', follow: 0.72, antic: 0.62, snap: 1.38, arc: 0.68, squash: 0.42, over: 0.44, hold: 0.36,
    blend: {
      'idle>walk': 6, 'walk>idle': 7, 'run>idle': 7, 'attack>idle': 9,
      '*>hitstun': 1.8, 'air>land': 4, 'land>idle': 6, 'idle>run': 5,
    },
    air: { rise: 'mgnRise', apex: 'mgnApex', fall: 'mgnFall', apexV: 240 },
    loco: { sway: 3, bob: 2.2, brake: 'mgnBrake', lean: 1.05 },
    idle: {
      breath: { amp: 1.0, period: 3.4 },
      shift: { amp: 3.2, period: 6.4 },
      alert: { dist: 245, lean: -2, pose: 'mgnAlert' },
      fidgets: [
        { anim: 'fid.mgnOrbit', every: [260, 440] },
        { anim: 'fid.mgnHelm', every: [340, 580] },
      ],
    },
    react: { pop: 1.08, arms: 0.95, guard: 1.05, splat: 1.1 },
    moves: {
      L1: { antic: 0.35, snap: 1.5, lead: 'hand', arc: 0.65 },
      L2: { antic: 0.42, snap: 1.48, lead: 'hand', over: 0.42 },
      H: { antic: 0.88, snap: 1.52, lead: 'hand', over: 0.5, hold: 0.52, squash: 0.55 },
      HF: { antic: 0.82, snap: 1.48, lead: 'chest', over: 0.48, follow: 0.82 },
      HU: { antic: 0.78, lead: 'hand', arc: 0.85, squash: 0.55 },
      HD: { antic: 0.94, weight: 1.4, lead: 'hand', squash: 0.68, hold: 0.5 },
      HB: { antic: 0.75, lead: 'hand', arc: 0.88, over: 0.46 },
      K: { antic: 0.48, lead: 'foot', over: 0.42 },
      KD: { antic: 0.58, lead: 'foot', arc: 0.76 },
      KF: { antic: 0.62, lead: 'foot', over: 0.46 },
      KU: { antic: 0.72, lead: 'foot', squash: 0.58 },
      KB: { antic: 0.58, lead: 'hip', arc: 0.82, over: 0.48 },
      SN: { antic: 0.65, snap: 1.58, lead: 'hand', hold: 0.42 },
      SF: { antic: 0.68, snap: 1.5, lead: 'chest', follow: 0.86, over: 0.5 },
      SD: { antic: 0.72, lead: 'hand', hold: 0.52 },
      SU: { antic: 0.82, lead: 'chest', arc: 0.9, squash: 0.62 },
      SB: { antic: 0.58, lead: 'hand', hold: 0.64 },
      JS: { antic: 0.48, lead: 'hand', squash: 0.48 },
      JSD: { antic: 0.74, weight: 1.42, lead: 'chest', squash: 0.76 },
      X: { antic: 0.88, lead: 'hand', squash: 0.68, follow: 0.85 },
      LC: { follow: 0.82, snap: 1.52, lead: 'hand', over: 0.46 },
      LCF: { follow: 0.85, lead: 'chest', over: 0.46 },
      LCD: { follow: 0.84, weight: 1.38, lead: 'hand', squash: 0.64 },
      LCU: { follow: 0.88, lead: 'hand', arc: 0.85 },
      LCB: { follow: 0.88, lead: 'hip', arc: 0.92 },
      KC: { follow: 0.8, snap: 1.48, lead: 'foot' },
      KCF: { follow: 0.84, lead: 'chest', over: 0.48 },
      KCD: { follow: 0.84, lead: 'foot', hold: 0.48 },
      KCU: { follow: 0.88, lead: 'foot', arc: 0.84 },
      KCB: { follow: 0.88, lead: 'hip', arc: 0.92 },
    },
    hooks: {
      pre(view, F, tgt) { mgnMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.35 + dmg / 95);
        void e;
      },
    },
  });
}
