// Leva das Mergies — Sanctum: perfil de movimento do motor 4.5 "Kinesis".
// Elegância de feiticeiro levitante (weight 0.94, lead 'hand', arcos amplos de conjuração 0.85, squash contido 0.35).
// hooks.pre transiciona a guarda ociosa para uma levitação sombria durante o modo Darkhold (nunca durante golpes/cenas).
'use strict';

const SNC_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function sncBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function sncMotionPre(view, F, tgt) {
  if (!view.sncM) view.sncM = { darkW: 0, gest: 0, dark: false };
  const m = view.sncM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const dark = !!(F.sncDarkT > 0);
  if (view.m45Live) {
    m.darkW += ((dark ? 1 : 0) - m.darkW) * 0.1;
    if (dark !== m.dark) { m.gest = 14; m.dark = dark; }
    if (m.gest > 0) m.gest--;
  }
  if (SNC_M45_IDLE.has(F.st) && C && C.lib && m.darkW > 0.01 && C.lib.sncDarkReady) {
    const cache = view.sncPoseCache || (view.sncPoseCache = {});
    const A = cache.sncDarkReady || (cache.sncDarkReady = poseOverlay(C.seed, C.lib.sncDarkReady));
    sncBlendPose(tgt, A, m.darkW * 0.72);
  }
  if (m.gest > 0) {
    const env = Math.sin(Math.PI * (1 - m.gest / 14));
    tgt[PX.ln] -= (m.dark ? 7 : -5) * env;
    tgt[PX.hd] -= (m.dark ? 8 : -4) * env;
    tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.85);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('sanctum', {
    weight: 0.94, lead: 'hand', follow: 0.72, antic: 0.55, snap: 1.25, arc: 0.85, squash: 0.35, over: 0.45, hold: 0.38,
    blend: {
      'idle>walk': 6, 'walk>idle': 8, 'run>idle': 7, 'attack>idle': 9,
      '*>hitstun': 1.8, 'air>land': 4, 'land>idle': 7, 'idle>run': 5,
    },
    air: { rise: 'sncRise', apex: 'sncApex', fall: 'sncFall', apexV: 220 },
    loco: { sway: 3, bob: 2.2, brake: 'sncBrake', lean: 1.05 },
    idle: {
      breath: { amp: 1.1, period: 3.4 },
      shift: { amp: 3.2, period: 6.4 },
      alert: { dist: 240, lean: -2, pose: 'sncAlert' },
      fidgets: [
        { anim: 'fid.sncTwirl', every: [260, 440] },
        { anim: 'fid.sncCloakAdjust', every: [340, 580] },
      ],
    },
    react: { pop: 1.05, arms: 1.0, guard: 1.08, splat: 1.05 },
    moves: {
      L1: { antic: 0.32, snap: 1.45, lead: 'hand', arc: 0.75 },
      L2: { antic: 0.4, snap: 1.4, lead: 'hand', over: 0.42 },
      H: { antic: 0.72, snap: 1.45, lead: 'hand', over: 0.5, hold: 0.45, arc: 0.95 },
      HF: { antic: 0.7, snap: 1.5, lead: 'hand', over: 0.52, follow: 0.82 },
      HU: { antic: 0.7, lead: 'chest', arc: 0.9, squash: 0.45 },
      HD: { antic: 0.78, lead: 'chest', squash: 0.55, hold: 0.48 },
      HB: { antic: 0.7, lead: 'hand', arc: 0.92, over: 0.48 },
      K: { antic: 0.45, lead: 'foot', over: 0.42 },
      KD: { antic: 0.52, lead: 'foot', arc: 0.78 },
      KF: { antic: 0.55, lead: 'foot', over: 0.45 },
      KU: { antic: 0.65, lead: 'foot', squash: 0.48 },
      KB: { antic: 0.55, lead: 'hip', arc: 0.85, over: 0.45 },
      SN: { antic: 0.6, snap: 1.4, lead: 'hand', hold: 0.4 },
      SF: { antic: 0.45, snap: 1.55, lead: 'hand', follow: 0.85, over: 0.5 },
      SD: { antic: 0.65, lead: 'hand', arc: 0.9, hold: 0.45 },
      SU: { antic: 0.6, lead: 'chest', arc: 0.95, squash: 0.5 },
      SB: { antic: 0.5, lead: 'chest', follow: 0.9, hold: 0.55 },
      JS: { antic: 0.45, lead: 'hand', squash: 0.35 },
      JSD: { antic: 0.65, lead: 'chest', squash: 0.6 },
      X: { antic: 0.85, lead: 'chest', squash: 0.55, follow: 0.85 },
      XF: { antic: 0.9, lead: 'chest', squash: 0.6, follow: 0.9 },
      LC: { follow: 0.85, snap: 1.48, lead: 'hand', over: 0.46 },
      LCF: { follow: 0.85, lead: 'hand', over: 0.48 },
      LCD: { follow: 0.82, lead: 'chest', squash: 0.55 },
      LCU: { follow: 0.88, lead: 'chest', arc: 0.9 },
      LCB: { follow: 0.88, lead: 'hip', arc: 0.92 },
      KC: { follow: 0.8, snap: 1.45, lead: 'foot' },
      KCF: { follow: 0.85, lead: 'hand', over: 0.48 },
      KCD: { follow: 0.82, lead: 'foot', hold: 0.48 },
      KCU: { follow: 0.88, lead: 'chest', arc: 0.9 },
      KCB: { follow: 0.88, lead: 'hip', arc: 0.92 },
    },
    hooks: {
      pre(view, F, tgt) { sncMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.32 + dmg / 95);
        void e;
      },
    },
  });
}
