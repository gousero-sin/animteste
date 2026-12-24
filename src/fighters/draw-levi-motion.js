// Tiamara: perfil de movimento (motor 4.5, herdado pelo 5.0). Matriarca: pesa, não corre atrás de ninguém. O quadril manda
// e o resto chega depois; antecipação curta e mão pesada; para como quem pisa fundo. Os combos são de bofetada e pisão, e o
// corpo quase não gira: quem faz volta no ar são as cabeças. O gancho `skel` aplica o peso do rig (ex.offset).
'use strict';

if (typeof defineMotion === 'function') {
  const hand = { antic: 0.6, snap: 1.35, lead: 'hip', over: 0.45, follow: 0.9 }, foot = { antic: 0.6, snap: 1.2, lead: 'hip', arc: 0.7, squash: 0.4 }, call = { antic: 1, lead: 'chest', over: 0.5, hold: 0.7, follow: 0.9 }, air = { antic: 0.4, lead: 'chest', arc: 0.6 };
  defineMotion('levi', {
    weight: 1.15, snap: 1.1, antic: 0.6, over: 0.4, follow: 0.85, lead: 'hip', arc: 0.6, squash: 0.4, hold: 0.5,
    blend: { 'idle>walk': 8, 'walk>idle': 10, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 3, 'attack>land': 6, 'land>idle': 9, 'run>brake': 3, 'idle>run': 6 },
    air: { rise: 'lvtRise', apex: 'lvtApex', fall: 'lvtFall', apexV: 260 },
    loco: { sway: 3, bob: 1.6, brake: 'lvtBrake', lean: 0.7 },
    idle: {
      breath: { amp: 1.5, period: 4 }, shift: { amp: 2.2, period: 7 }, alert: { dist: 230, lean: 3, pose: 'lvtAlert' },
      fidgets: [{ anim: 'fid.lvtHush', every: [300, 560] }, { anim: 'fid.lvtCount', every: [380, 640] }, { anim: 'fid.lvtHair', every: [420, 760] }, { anim: 'fid.lvtPet', every: [340, 620] }],
    },
    react: { pop: 0.9, arms: 0.85, guard: 1.1, splat: 1.1 },
    moves: {
      L1: hand, L2: hand, LF: hand, LF2: hand, LB: hand, LB2: hand, LU: hand, LU2: hand, LD: hand, LD2: hand,
      H: { antic: 0.9, lead: 'hip', over: 0.5, follow: 1 }, HF: { antic: 0.9, lead: 'chest', over: 0.5 }, HU: { antic: 0.8, lead: 'hip', squash: 0.5 },
      K: foot, KF: foot, KU: foot, KB: foot, KD: foot, K2: foot, KF2: foot, KU2: foot, KB2: foot, KD2: foot,
      JL: air, JK: air, JH: air, JLD: air, JHD: air, JKD: foot, JS: call, JSD: call,
      SN: call, SF: call, SD: call, SU: call, SB: call, HD: call, HB: call, X: call,
      LC: hand, LCF: hand, LCD: hand, LCU: hand, LCB: hand, KC: foot, KCF: foot, KCD: foot, KCU: foot, KCB: foot,
    },
    hooks: { skel(view, F, S) { if (view.extra && view.extra.offset) view.extra.offset(S); } },
  });
}
