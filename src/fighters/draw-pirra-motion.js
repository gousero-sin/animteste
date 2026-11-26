// The Ember Crucible — Pirra, a Ferreira da Têmpera: perfil de movimento do motor 4.5 "Kinesis".
// Peso plantado de cuteleira (weight 1.35), peito conduzindo o golpe (lead 'chest'), preparo carregado como martelo
// (antic 0.75) e batida seca na bigorna (snap 1.35, over 0.4, hold 0.4).
// hooks.pre ajusta a guarda em Aço Temperado (lâmina erguida e firme) e em Escória (ombros pesados), nunca durante golpes.
'use strict';

const PIR_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function pirBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) {
    if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
  }
}

function pirMotionPre(view, F, tgt) {
  if (!view.pirM) view.pirM = { tempW: 0, slagW: 0, gest: 0, mode: 0 };
  const m = view.pirM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const mode = F.pirTemp > 0 ? 1 : F.pirSlag > 0 ? -1 : 0;
  if (view.m45Live) {
    m.tempW += ((mode === 1 ? 1 : 0) - m.tempW) * 0.12;
    m.slagW += ((mode === -1 ? 1 : 0) - m.slagW) * 0.12;
    if (mode !== m.mode) { m.gest = 12; m.mode = mode; }
    if (m.gest > 0) m.gest--;
  }
  if (PIR_M45_IDLE.has(F.st) && C && C.lib) {
    const cache = view.pirPoseCache || (view.pirPoseCache = {});
    if (m.tempW > 0.01 && C.lib.pirTemper) {
      const A = cache.pirTemper || (cache.pirTemper = poseOverlay(C.seed, C.lib.pirTemper));
      pirBlendPose(tgt, A, m.tempW * 0.72);
    }
    if (m.slagW > 0.01 && C.lib.pirSlagPose) {
      const B = cache.pirSlagPose || (cache.pirSlagPose = poseOverlay(C.seed, C.lib.pirSlagPose));
      pirBlendPose(tgt, B, m.slagW * 0.78);
    }
  }
  if (m.gest > 0 && m.mode !== 0) {
    const env = Math.sin(Math.PI * (1 - m.gest / 12));
    if (m.mode > 0) {
      tgt[PX.ln] -= 6 * env;
      tgt[PX.hd] -= 8 * env;
      tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.8);
    } else {
      tgt[PX.ln] += 10 * env;
      tgt[PX.hd] += 10 * env;
      tgt[PX['hip.1']] += 6 * env;
    }
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('pirra', {
    weight: 1.35, lead: 'chest', follow: 0.65, antic: 0.75, snap: 1.35, arc: 0.65, squash: 0.5, over: 0.4, hold: 0.4,
    blend: {
      'idle>walk': 6, 'walk>idle': 8, 'run>idle': 7, 'attack>idle': 10,
      '*>hitstun': 1.8, 'air>land': 4, 'land>idle': 7, 'idle>run': 5,
    },
    air: { rise: 'pirRise', apex: 'pirApex', fall: 'pirFall', apexV: 250 },
    loco: { sway: 4, bob: 3, brake: 'pirBrake', lean: 1.15 },
    idle: {
      breath: { amp: 1.15, period: 3.3 },
      shift: { amp: 4, period: 6.8 },
      alert: { dist: 230, lean: -3, pose: 'pirAlert' },
      fidgets: [
        { anim: 'fid.pirTap', every: [280, 480] },
        { anim: 'fid.pirWipe', every: [360, 620] },
      ],
    },
    react: { pop: 1.15, arms: 0.9, guard: 1.1, splat: 1.15 },
    moves: {
      L1: { antic: 0.35, snap: 1.55, lead: 'hand', arc: 0.7 },
      L2: { antic: 0.45, snap: 1.45, lead: 'hand', over: 0.4 },
      H: { antic: 0.95, snap: 1.5, lead: 'chest', over: 0.52, hold: 0.55, squash: 0.65 },
      HF: { antic: 0.85, snap: 1.45, lead: 'chest', over: 0.5, follow: 0.8 },
      HU: { antic: 0.85, lead: 'chest', arc: 0.85, squash: 0.65 },
      HD: { antic: 1.0, weight: 1.55, lead: 'chest', squash: 0.75, hold: 0.55 },
      HB: { antic: 0.8, lead: 'hip', arc: 0.9, over: 0.5 },
      K: { antic: 0.5, lead: 'foot', over: 0.45 },
      KD: { antic: 0.6, lead: 'foot', arc: 0.8 },
      KF: { antic: 0.65, lead: 'foot', over: 0.5 },
      KU: { antic: 0.75, lead: 'foot', squash: 0.65 },
      KB: { antic: 0.6, lead: 'hip', arc: 0.85, over: 0.5 },
      SN: { antic: 0.75, snap: 1.5, lead: 'hand', hold: 0.45 },
      SF: { antic: 0.7, snap: 1.45, lead: 'chest', follow: 0.85, over: 0.52 },
      SD: { antic: 0.7, lead: 'chest', squash: 0.6 },
      SU: { antic: 0.9, lead: 'chest', arc: 0.9, squash: 0.75 },
      SB: { antic: 0.75, weight: 1.45, lead: 'chest', hold: 0.65 },
      JS: { antic: 0.5, lead: 'hand', squash: 0.55 },
      JSD: { antic: 0.75, weight: 1.5, lead: 'chest', squash: 0.8 },
      X: { antic: 0.9, lead: 'chest', squash: 0.75, follow: 0.85 },
      LC: { follow: 0.8, snap: 1.55, lead: 'chest', over: 0.48 },
      LCF: { follow: 0.85, lead: 'chest', over: 0.45 },
      LCD: { follow: 0.85, weight: 1.5, lead: 'chest', squash: 0.7 },
      LCU: { follow: 0.9, lead: 'chest', arc: 0.85 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.95 },
      KC: { follow: 0.8, snap: 1.5, lead: 'foot' },
      KCF: { follow: 0.85, lead: 'chest', over: 0.5 },
      KCD: { follow: 0.85, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.9, lead: 'foot', arc: 0.85 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.95 },
    },
    hooks: {
      pre(view, F, tgt) { pirMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.35 + dmg / 95);
        void e;
      },
    },
  });
}
