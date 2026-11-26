// Domínio da Dimensão Negra — Dormam: perfil de movimento do motor 4.5 "Kinesis".
// Postura soberana e pesada (weight 1.25), mãos e tronco conduzindo feitiços cósmicos com preparação majestosa e estalo
// seco de ruptura espacial. hooks.pre eleva a postura para `drmDominion` quando há Fendas ou Poder Dimensional alto.
'use strict';

const DRM_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function drmBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function drmMotionPre(view, F, tgt) {
  if (!view.drmM) view.drmM = { domW: 0, gest: 0, prevPw: 0 };
  const m = view.drmM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const pw = F.drmPower || 0;
  const rn = (F.drmRifts && F.drmRifts.length) || 0;
  const dom = pw >= 2 || rn >= 1 ? 1 : 0;
  if (view.m45Live) {
    m.domW += (dom - m.domW) * 0.1;
    if (pw > m.prevPw) m.gest = 12;
    m.prevPw = pw;
    if (m.gest > 0) m.gest--;
  }
  if (DRM_M45_IDLE.has(F.st) && C && C.lib && m.domW > 0.01 && C.lib.drmDominion) {
    const cache = view.drmPoseCache || (view.drmPoseCache = {});
    const A = cache.drmDominion || (cache.drmDominion = poseOverlay(C.seed, C.lib.drmDominion));
    drmBlendPose(tgt, A, m.domW * 0.65);
  }
  if (m.gest > 0) {
    const env = Math.sin(Math.PI * (1 - m.gest / 12));
    tgt[PX.ln] -= 5 * env;
    tgt[PX.hd] -= 7 * env;
    tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.85);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('dormam', {
    weight: 1.25, lead: 'chest', follow: 0.72, antic: 0.68, snap: 1.38, arc: 0.7, squash: 0.42, over: 0.45, hold: 0.42,
    blend: {
      'idle>walk': 6, 'walk>idle': 8, 'run>idle': 7, 'attack>idle': 10,
      '*>hitstun': 1.8, 'air>land': 4, 'land>idle': 7, 'idle>run': 5,
    },
    air: { rise: 'drmRise', apex: 'drmApex', fall: 'drmFall', apexV: 240 },
    loco: { sway: 3, bob: 2.5, brake: 'drmBrake', lean: 1.05 },
    idle: {
      breath: { amp: 1.2, period: 3.5 },
      shift: { amp: 3.5, period: 7.2 },
      alert: { dist: 245, lean: -2, pose: 'drmAlert' },
      fidgets: [
        { anim: 'fid.drmCrown', every: [270, 460] },
        { anim: 'fid.drmWarp', every: [350, 600] },
      ],
    },
    react: { pop: 1.1, arms: 0.95, guard: 1.15, splat: 1.1 },
    moves: {
      L1: { antic: 0.35, snap: 1.5, lead: 'hand', arc: 0.72 },
      L2: { antic: 0.42, snap: 1.48, lead: 'hand', over: 0.42 },
      H: { antic: 0.9, snap: 1.5, lead: 'chest', over: 0.5, hold: 0.52, squash: 0.55 },
      HF: { antic: 0.82, snap: 1.48, lead: 'hand', over: 0.5, follow: 0.82 },
      HU: { antic: 0.82, lead: 'chest', arc: 0.85, squash: 0.55 },
      HD: { antic: 0.96, weight: 1.45, lead: 'chest', squash: 0.7, hold: 0.58 },
      HB: { antic: 0.75, lead: 'hand', arc: 0.85, over: 0.48 },
      K: { antic: 0.48, lead: 'foot', over: 0.45 },
      KD: { antic: 0.58, lead: 'foot', arc: 0.78 },
      KF: { antic: 0.62, lead: 'foot', over: 0.48 },
      KU: { antic: 0.72, lead: 'foot', squash: 0.58 },
      KB: { antic: 0.58, lead: 'hip', arc: 0.85, over: 0.48 },
      SN: { antic: 0.68, snap: 1.52, lead: 'hand', hold: 0.46 },
      SF: { antic: 0.65, snap: 1.55, lead: 'chest', follow: 0.88, over: 0.52 },
      SD: { antic: 0.68, lead: 'hand', hold: 0.52 },
      SU: { antic: 0.86, lead: 'chest', arc: 0.92, squash: 0.68 },
      SB: { antic: 0.6, weight: 1.4, lead: 'chest', hold: 0.65 },
      JS: { antic: 0.48, lead: 'hand', squash: 0.48 },
      JSD: { antic: 0.72, weight: 1.45, lead: 'chest', squash: 0.74 },
      X: { antic: 0.92, lead: 'chest', squash: 0.7, follow: 0.88 },
      LC: { follow: 0.82, snap: 1.52, lead: 'hand', over: 0.48 },
      LCF: { follow: 0.85, lead: 'chest', over: 0.46 },
      LCD: { follow: 0.86, weight: 1.45, lead: 'chest', squash: 0.66 },
      LCU: { follow: 0.9, lead: 'chest', arc: 0.86 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.92 },
      KC: { follow: 0.82, snap: 1.5, lead: 'foot' },
      KCF: { follow: 0.85, lead: 'chest', over: 0.5 },
      KCD: { follow: 0.85, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.9, lead: 'foot', arc: 0.86 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.94 },
    },
    hooks: {
      pre(view, F, tgt) { drmMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.35 + dmg / 95);
        void e;
      },
    },
  });
}
