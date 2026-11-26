// The Ember Crucible — Azougue, o Alquimista Líquido: perfil de movimento do motor 4.5 (Kinesis).
// Corpo de metal líquido: squash 0.85 (amassa e estica como mercúrio vivo!), follow 1.0 puxado pelo quadril (lead 'hip'),
// arcos fluidos (arc 0.85), chicoteio rápido (snap 1.3) e passagem líquida (over 0.45).
// Fora de golpes e cinemática, hooks.pre eleva sutilmente a postura durante Transmutação e Rubedo.
'use strict';

const MRC_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function mrcBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
}

function mrcMotionPre(view, F, tgt) {
  if (!view.mrcM) view.mrcM = { trW: 0, rubW: 0, gest: 0, prevTr: 0, prevRub: 0 };
  const m = view.mrcM, C = view.C;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  const hasTr = F.mrcTransT > 0 ? 1 : 0, hasRub = F.mrcRubedoT > 0 ? 1 : 0;
  if (view.m45Live) {
    m.trW += (hasTr - m.trW) * 0.12;
    m.rubW += (hasRub - m.rubW) * 0.1;
    if ((hasRub && !m.prevRub) || (hasTr && F.mrcTrans !== m.prevTr)) m.gest = 12;
    m.prevTr = hasTr ? F.mrcTrans : 0;
    m.prevRub = hasRub;
    if (m.gest > 0) m.gest--;
  }
  if (MRC_M45_IDLE.has(F.st)) {
    const cache = view.mrcPoseCache || (view.mrcPoseCache = {});
    if (m.rubW > 0.01 && C.lib.mrcRubedo) {
      const A = cache.mrcRubedo || (cache.mrcRubedo = poseOverlay(C.seed, C.lib.mrcRubedo));
      mrcBlendPose(tgt, A, m.rubW * 0.72);
    } else if (m.trW > 0.01 && C.lib.mrcTransPose) {
      const A = cache.mrcTransPose || (cache.mrcTransPose = poseOverlay(C.seed, C.lib.mrcTransPose));
      mrcBlendPose(tgt, A, m.trW * 0.6);
    }
  }
  if (m.gest > 0) {
    const u = 1 - m.gest / 12, env = Math.sin(Math.PI * u);
    tgt[PX.ln] -= 8 * env;
    tgt[PX.hd] -= 10 * env;
    tgt[PX['hip.1']] -= 5 * env;
    tgt[PX['hF.1']] -= 12 * env;
    tgt[PX['hB.1']] -= 10 * env;
    tgt[PX.glow] = Math.max(tgt[PX.glow], env * 0.85);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('merc', {
    weight: 0.88, lead: 'hip', follow: 1.0, antic: 0.5, snap: 1.3, arc: 0.85, squash: 0.85, over: 0.45, hold: 0.35,
    blend: { 'idle>walk': 5, 'walk>idle': 7, 'run>idle': 6, 'attack>idle': 8, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 6, 'idle>run': 4 },
    air: { rise: 'mrcRise', apex: 'mrcApex', fall: 'mrcFall', apexV: 255 },
    loco: { sway: 4.5, bob: 3.0, brake: 'mrcBrake', lean: 1.25 },
    idle: {
      breath: { amp: 1.15, period: 3.0 },
      shift: { amp: 5, period: 6.0 },
      alert: { dist: 235, lean: -4, pose: 'mrcAlert' },
      fidgets: [{ anim: 'fid.mrcSpike', every: [260, 460] }, { anim: 'fid.mrcSwirl', every: [340, 600] }],
    },
    react: { pop: 1.2, arms: 1.15, guard: 1, splat: 1.2 },
    moves: {
      L1: { antic: 0.25, snap: 1.65, lead: 'hand', arc: 0.9 },
      L2: { antic: 0.35, snap: 1.5, lead: 'hand', arc: 0.95, over: 0.5 },
      H: { antic: 0.85, snap: 1.4, lead: 'chest', over: 0.58, squash: 0.9 },
      HF: { antic: 0.8, lead: 'chest', over: 0.58, follow: 1.0, squash: 0.9 },
      HU: { antic: 0.85, lead: 'hand', arc: 1.0, squash: 0.9 },
      HD: { antic: 0.9, lead: 'hip', squash: 0.95 },
      HB: { antic: 0.75, lead: 'hip', arc: 1.0, over: 0.55 },
      K: { antic: 0.45, lead: 'foot', over: 0.5 },
      KD: { antic: 0.6, lead: 'foot', arc: 0.95 },
      KF: { antic: 0.65, lead: 'hip', arc: 0.95, over: 0.55 },
      KU: { antic: 0.75, lead: 'foot', squash: 0.85 },
      KB: { antic: 0.6, lead: 'hip', arc: 1.0, over: 0.55 },
      LF: { antic: 0.35, lead: 'hand', arc: 0.95, follow: 0.95 },
      LU: { antic: 0.45, lead: 'hand', arc: 0.95 },
      LD: { antic: 0.4, lead: 'hand', squash: 0.85 },
      LB: { antic: 0.5, lead: 'hip', arc: 1.0, over: 0.55 },
      SN: { antic: 0.65, lead: 'hand', hold: 0.45, arc: 0.9 },
      SF: { antic: 0.55, snap: 1.55, lead: 'hand', follow: 1.0, over: 0.58, squash: 0.85 },
      SD: { antic: 0.65, lead: 'hip', squash: 0.9, arc: 0.9 },
      SU: { antic: 0.95, lead: 'head', squash: 0.95, hold: 0.55 },
      SB: { antic: 0.6, lead: 'chest', squash: 0.95, hold: 0.6 },
      JS: { antic: 0.5, lead: 'hand', arc: 0.9, squash: 0.8 },
      JSD: { antic: 0.6, lead: 'hip', squash: 1.0 },
      X: { antic: 0.9, lead: 'chest', squash: 0.9, follow: 1.0 },
      LC: { follow: 1.0, lead: 'hand', arc: 0.95, over: 0.5 },
      LCF: { follow: 1.0, lead: 'hand', arc: 0.95 },
      LCD: { follow: 1.0, lead: 'hip', squash: 0.9 },
      LCU: { follow: 1.0, lead: 'head', squash: 0.85 },
      LCB: { follow: 1.0, lead: 'hip', arc: 1.0 },
      KC: { follow: 0.95, snap: 1.55, lead: 'foot', arc: 1.0 },
      KCF: { follow: 0.95, lead: 'foot', over: 0.55 },
      KCD: { follow: 1.0, lead: 'hip', squash: 0.95 },
      KCU: { follow: 1.0, lead: 'foot', squash: 0.9 },
      KCB: { follow: 1.0, lead: 'hip', arc: 1.0 },
    },
    hooks: {
      pre(view, F, tgt) { mrcMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
      },
    },
  });
}
