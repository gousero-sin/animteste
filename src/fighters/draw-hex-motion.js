// Feiticeira do Caos (versão final) — perfil de movimento do motor 4.5.
// Mão rápida (as cartas estalam: lead 'hand', snap 1,5), corpo elegante que vem atrás (follow 0,6); nada de flutuar:
// ela pisa no chão e o salto agulha estala. Passarela no andar (sway 6), troca de quadril marcada no parado (amp 7).
// Gancho pre: com DUPLA QUENTE na mesa a guarda troca para fcxSure (queixo erguido, maço baixo: ela sabe). Fora disso,
// nada entra num golpe (os ativos são a pose exata das hitboxes) nem na cinemática.
'use strict';

const FCX_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function fcxBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
}
function fcxMotionPre(view, F, tgt) {
  if (!view.fcxM) view.fcxM = { sure: 0 };
  const m = view.fcxM, C = view.C;
  if (F.st === 'attack' || F.st === 'cine') return;
  // a mesa lida com guarda (o Puppet da seleção não tem dados)
  const hot = F.fcxDie && F.fcxDie[0] === F.fcxDie[1] && F.fcxBet >= 2 && !(F.fcxAway > 0) ? 1 : 0;
  if (view.m45Live) m.sure += (hot - m.sure) * 0.08;
  if (FCX_M45_IDLE.has(F.st) && m.sure > 0.01 && C.lib.fcxSure) {
    const cache = view.fcxPoseCache || (view.fcxPoseCache = {});
    const A = cache.fcxSure || (cache.fcxSure = poseOverlay(C.seed, C.lib.fcxSure));
    fcxBlendPose(tgt, A, m.sure * 0.8);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('hex', {
    weight: 0.85, snap: 1.5, antic: 0.35, over: 0.35, follow: 0.6, lead: 'hand', arc: 0.75, squash: 0.25, hold: 0.5,
    blend: { 'idle>walk': 6, 'attack>idle': 9, '*>hitstun': 2, 'air>land': 4, 'walk>idle': 7, 'run>idle': 6 },
    air: { rise: 'fcxRise', apex: 'fcxApex', fall: 'fcxFall', apexV: 260 },
    loco: { sway: 6, bob: 2.5, brake: 'fcxBrake', lean: 1 },
    idle: {
      breath: { amp: 1, period: 3.4 },
      shift: { amp: 7, period: 6 },
      alert: { dist: 230, lean: -3, pose: 'fcxAlert' },
      fidgets: [{ anim: 'fid.fcxRiffle', every: [300, 560] }, { anim: 'fid.fcxCut', every: [340, 560] }, { anim: 'fid.fcxTap', every: [380, 560] }],
    },
    react: { pop: 1.1, arms: 1, guard: 1, splat: 1 },
    moves: {
      // o arremesso por baixo, agachada: o gesto que todos têm de reconhecer
      SD: { antic: 0.9, lead: 'hand', hold: 0.7 },
      H: { antic: 0.8, over: 0.5, lead: 'chest' },
      L1: { antic: 0.15, snap: 1.8 },
      L2: { antic: 0.3, lead: 'hand', arc: 1 },
      HF: { antic: 0.7, lead: 'hand', over: 0.5, follow: 0.8 },
      HU: { antic: 0.7, lead: 'hand', arc: 1 },
      HD: { antic: 0.9, lead: 'foot', squash: 0.5 },
      HB: { antic: 0.6, lead: 'hand', arc: 1, over: 0.5 },
      K: { antic: 0.4, lead: 'foot', snap: 1.7 },
      KD: { antic: 0.5, lead: 'foot', arc: 1 },
      KF: { antic: 0.6, lead: 'foot', over: 0.5 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.5 },
      KB: { antic: 0.5, lead: 'hip', arc: 1, over: 0.5 },
      SN: { antic: 0.5, lead: 'hand', snap: 1.8 },
      SF: { antic: 0.5, lead: 'hand', follow: 0.9 },
      SU: { antic: 0.6, lead: 'hip', squash: 0.5 },
      SB: { antic: 0.7, lead: 'hand', hold: 0.6 },
      X: { antic: 0.8, lead: 'hand', hold: 0.7 },
      LC: { follow: 0.8, lead: 'hand', snap: 1.8 },
      LCF: { follow: 0.8, lead: 'hand', arc: 1 },
      LCD: { follow: 0.9, lead: 'hand', weight: 0.8 },
      LCU: { follow: 0.9, lead: 'hand', squash: 0.4 },
      LCB: { follow: 0.8, lead: 'hand', hold: 0.6 },
      KC: { follow: 0.8, snap: 1.8, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.9, lead: 'foot', arc: 1 },
      KCU: { follow: 0.9, lead: 'foot', squash: 0.5 },
      KCB: { follow: 0.9, lead: 'hip', arc: 1 },
    },
    hooks: {
      pre(view, F, tgt) { fcxMotionPre(view, F, tgt); },
      // apanhou: as pontas da venda chicoteiam e cartas caem do maço (aparelho)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 120);
      },
    },
  });
}
