// Ann: perfil de movimento (4.5, herdado pelo 5.0). Régia e fria: quase não balança, a mão conduz o golpe (lead
// 'hand'), arcos largos nas garras, pouso macio. Ganchos: post (no Mausoléu o corpo fica rígido; no Trono e na Catedral
// as garras ficam abertas) e react (o golpe sacode a trança, as faixas e a saia).
'use strict';

const ANV_V_STILL = new Set(['HD']);
if (typeof defineMotion === 'function') {
  defineMotion('ann', {
    weight: 1.05, snap: 1.2, antic: 0.65, over: 0.35, follow: 0.6, lead: 'hand', arc: 0.55, squash: 0.2, hold: 0.5,
    blend: { 'idle>walk': 10, 'walk>idle': 10, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 5, 'land>idle': 8, 'run>brake': 4, 'idle>run': 6 },
    air: { rise: 'anvRise', apex: 'anvApex', fall: 'anvFall', apexV: 260 },
    loco: { sway: 0.8, bob: 1.2, brake: 'anvBrake', lean: 0.55 },
    idle: {
      breath: { amp: 0.6, period: 4.8 },
      shift: { amp: 2, period: 10 },
      alert: { dist: 260, lean: -1, pose: 'anvAlert' },
      fidgets: [{ anim: 'fid.anvClaw', every: [300, 520] }, { anim: 'fid.anvPalm', every: [360, 640] }, { anim: 'fid.anvListen', every: [420, 760] }],
    },
    react: { pop: 0.7, arms: 0.8, guard: 0.7, splat: 1 },
    moves: {
      L1: { antic: 0.3, snap: 1.4, lead: 'hand' },
      L2: { antic: 0.4, arc: 0.8 },
      H: { antic: 1, over: 0.5, hold: 0.7, lead: 'hand', arc: 0.7 },
      HF: { antic: 0.8, lead: 'hand', over: 0.45, follow: 0.8 },
      HU: { antic: 0.8, lead: 'hand', squash: 0.3 },
      HB: { antic: 0.6, lead: 'hand', hold: 0.7 },
      HD: { antic: 0.3, lead: 'chest', hold: 1, squash: 0.1 },
      K: { antic: 0.5, lead: 'foot', over: 0.4, arc: 0.8 },
      KD: { antic: 0.6, lead: 'foot' },
      KF: { antic: 0.6, lead: 'hip', over: 0.5 },
      KU: { antic: 0.7, lead: 'foot', arc: 0.9 },
      KB: { antic: 0.6, lead: 'hip', arc: 0.9, over: 0.5 },
      LF: { antic: 0.5, follow: 0.8 },
      LB: { antic: 0.5, lead: 'hip', arc: 0.8 },
      SN: { antic: 0.9, lead: 'hand', hold: 0.6 },
      SU: { antic: 0.8, lead: 'hand', arc: 0.6 },
      SD: { antic: 0.9, lead: 'hand', squash: 0.3 },
      SF: { antic: 0.8, lead: 'hand', hold: 0.6 },
      SB: { antic: 0.6, lead: 'hip' },
      JS: { antic: 0.6, arc: 0.8 },
      JSD: { antic: 0.6, lead: 'hand', squash: 0.3 },
      JHD: { antic: 0.7, squash: 0.3 },
      X: { antic: 1, hold: 0.8, weight: 1.6 },
      LC: { follow: 0.7, over: 0.45, arc: 0.8 },
      LCF: { follow: 0.8, lead: 'hand' },
      LCD: { follow: 0.8, lead: 'hand', weight: 1.3 },
      LCU: { follow: 0.7, lead: 'hand', hold: 0.6 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.7 },
      KC: { follow: 0.7, snap: 1.3, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.8, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.8, lead: 'foot', squash: 0.3 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.7 },
    },
    hooks: {
      post(view, F, P) {
        // dentro do monólito: rígida (os ruídos de respiração e de balanço da camada de vida somem)
        if (F.st === 'attack' && ANV_V_STILL.has(F.mv) && F.mf >= 6 && F.mf <= 34) {
          const t = view.t * 0.6;
          P[PX.hd] += Math.sin(t) * 0.3;
          P[PX.glow] = Math.max(P[PX.glow], 0.9);
        }
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.shake !== undefined) ex.shake = Math.min(1.5, ex.shake + 0.5 + dmg / 80);
      },
    },
  });
}
