// The Ember Crucible — Hanabi, a Artífice da Pólvora: perfil de movimento do motor 4.5 "Kinesis".
// Elétrica, leve e saltitante (weight: 0.82, lead: 'foot', snap: 1.55, arc: 0.9, squash: 0.6).
// Quando o pavio está aceso, sua guarda fica mais baixa, pronta e brilhante.
'use strict';

const PAV_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function pavBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
}

function pavMotionPre(view, F, tgt) {
  if (!view.pavM) view.pavM = { litW: 0, gest: 0, wasLit: F && F.pavLit ? 1 : 0 };
  const m = view.pavM, C = view.C, lit = F && F.pavLit === 1 ? 1 : 0;
  if (F.st === 'attack' || F.st === 'cine') return;
  if (view.m45Live) {
    m.litW += (lit - m.litW) * 0.14;
    if (lit !== m.wasLit) { m.gest = 10; m.wasLit = lit; }
    if (m.gest > 0) m.gest--;
  }
  if (PAV_M45_IDLE.has(F.st) && m.litW > 0.01 && C.lib.pavLitIdle) {
    const cache = view.pavPoseCache || (view.pavPoseCache = {});
    const A = cache.pavLitIdle || (cache.pavLitIdle = poseOverlay(C.seed, C.lib.pavLitIdle));
    pavBlendPose(tgt, A, m.litW * 0.8);
  }
  if (m.gest > 0) {
    const env = Math.sin(Math.PI * (1 - m.gest / 10));
    tgt[PX['hip.1']] -= 5 * env;
    tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.7);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('pavio', {
    weight: 0.82, lead: 'foot', follow: 0.75, antic: 0.55, snap: 1.55, arc: 0.9, squash: 0.6, over: 0.35, hold: 0.35,
    blend: {
      'idle>walk': 4, 'walk>idle': 6, 'run>idle': 5, 'attack>idle': 8,
      '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 5, 'idle>run': 4,
    },
    air: { rise: 'pavRise', apex: 'pavApex', fall: 'pavFall', apexV: 260 },
    loco: { sway: 5.5, bob: 4, brake: 'pavBrake', lean: 1.35 },
    idle: {
      breath: { amp: 1.15, period: 2.5 },
      shift: { amp: 5.5, period: 5.0 },
      alert: { dist: 240, lean: -4, pose: 'pavAlert' },
      fidgets: [
        { anim: 'fid.pavCheck', every: [260, 460] },
        { anim: 'fid.pavTwirl', every: [320, 580] },
      ],
    },
    react: { pop: 1.2, arms: 1.15, guard: 1.0, splat: 1.1 },
    moves: {
      L1: { antic: 0.25, snap: 1.75, lead: 'hand', arc: 0.9 },
      L2: { antic: 0.35, snap: 1.65, lead: 'hand', arc: 1, over: 0.45 },
      H: { antic: 0.85, snap: 1.6, lead: 'chest', over: 0.55, squash: 0.75 },
      HF: { antic: 0.8, snap: 1.65, lead: 'chest', over: 0.55, squash: 0.75 },
      HU: { antic: 0.85, snap: 1.6, lead: 'hand', arc: 1, squash: 0.8 },
      HD: { antic: 0.9, lead: 'hip', arc: 1, squash: 0.8 },
      HB: { antic: 0.75, lead: 'hand', arc: 1, over: 0.55 },
      K: { antic: 0.4, snap: 1.65, lead: 'foot', over: 0.5 },
      KD: { antic: 0.55, lead: 'foot', arc: 1 },
      KF: { antic: 0.65, lead: 'foot', arc: 1, over: 0.55 },
      KU: { antic: 0.75, lead: 'foot', squash: 0.8 },
      KB: { antic: 0.6, lead: 'hip', arc: 1, over: 0.55 },
      LF: { antic: 0.35, lead: 'hand', arc: 0.9 },
      LU: { antic: 0.45, lead: 'hand', arc: 1 },
      LD: { antic: 0.4, lead: 'hand', weight: 0.7 },
      LB: { antic: 0.45, lead: 'hip', over: 0.5 },
      SN: { antic: 0.7, snap: 1.7, lead: 'chest', hold: 0.5, squash: 0.7 },
      SF: { antic: 0.65, snap: 1.7, lead: 'head', follow: 0.95, squash: 0.8 },
      SD: { antic: 0.5, snap: 1.6, lead: 'hand', squash: 0.65 },
      SU: { antic: 0.85, snap: 1.7, lead: 'head', squash: 0.85 },
      SB: { antic: 0.45, snap: 1.6, lead: 'hip', arc: 0.9 },
      JS: { antic: 0.45, snap: 1.65, lead: 'chest', squash: 0.7 },
      JSD: { antic: 0.6, snap: 1.65, lead: 'head', squash: 0.85 },
      X: { antic: 0.9, snap: 1.7, lead: 'chest', squash: 0.85, follow: 0.95 },
      LC: { follow: 0.85, lead: 'chest', over: 0.5 },
      LCF: { follow: 0.9, lead: 'hand', arc: 0.95 },
      LCD: { follow: 0.95, lead: 'hand', weight: 0.75 },
      LCU: { follow: 0.95, lead: 'head', squash: 0.75 },
      LCB: { follow: 0.95, lead: 'hip', arc: 1 },
      KC: { follow: 0.9, snap: 1.7, lead: 'foot', arc: 1 },
      KCF: { follow: 0.9, lead: 'foot', over: 0.55 },
      KCD: { follow: 0.95, lead: 'foot', hold: 0.45 },
      KCU: { follow: 0.95, lead: 'foot', squash: 0.8 },
      KCB: { follow: 0.95, lead: 'hip', arc: 1 },
    },
    hooks: {
      pre(view, F, tgt) { pavMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
      },
    },
  });
}
