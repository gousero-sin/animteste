// Holy: perfil de movimento (motor 5.0). Ereto e econômico: o corpo quase não oscila, o peso está nas asas. Pena é seca
// (estala e para); asa é grande (antecipa no peito, passa do ponto); perna é estátua (sai reta do quadril, volta devagar).
'use strict';

if (typeof defineMotion === 'function') {
  const pen = { antic: 0.35, snap: 1.5, lead: 'hand' }, wing = { antic: 0.9, lead: 'chest', over: 0.45, follow: 0.9 }, leg = { antic: 0.55, lead: 'hip', arc: 0.7, over: 0.3, follow: 0.7 }, air = { antic: 0.4, snap: 1.25, lead: 'chest', arc: 0.6 };
  defineMotion('holy', {
    weight: 1, snap: 1.2, antic: 0.5, over: 0.3, follow: 0.7, lead: 'chest', arc: 0.6, squash: 0.25, hold: 0.45,
    blend: { 'idle>walk': 7, 'walk>idle': 9, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 3, 'attack>land': 6, 'land>idle': 8, 'run>brake': 3, 'idle>run': 5 },
    air: { rise: 'bhRise', apex: 'bhApex', fall: 'bhFall', apexV: 260 },
    loco: { sway: 1.2, bob: 1.4, brake: 'bhBrake', lean: 0.8 },
    idle: {
      breath: { amp: 0.8, period: 4.4 }, shift: { amp: 1.4, period: 7 }, alert: { dist: 240, lean: 2, pose: 'bhAlert' },
      fidgets: [{ anim: 'fid.bhPray', every: [300, 560] }, { anim: 'fid.bhCrack', every: [380, 680] }, { anim: 'fid.bhHeart', every: [460, 820] }],
    },
    react: { pop: 1, arms: 1, guard: 1, splat: 1 },
    moves: {
      L1: pen, L2: pen, LF: pen, LU: pen, LD: pen, LF2: pen, LU2: pen, LD2: pen, LB: { antic: 0.5, lead: 'chest', arc: 0.8 }, LB2: { antic: 0.4, lead: 'chest', arc: 0.8 },
      H: wing, HF: wing, HU: { antic: 0.8, lead: 'chest', squash: 0.45 },
      K: leg, KF: leg, KU: leg, KB: leg, K2: leg, KF2: leg, KU2: leg, KB2: leg, KD: { antic: 0.4, lead: 'hip', arc: 0.8 }, KD2: { antic: 0.4, lead: 'hip', arc: 0.8 },
      JL: air, JK: leg, JH: wing, JLD: air, JHD: wing, JKD: leg, JS: { antic: 0.7, hold: 0.6 }, JSD: { antic: 0.7, hold: 0.6, lead: 'foot' },
      SN: { antic: 0.8, lead: 'hand', follow: 0.9 }, SF: { antic: 0.7, lead: 'chest', over: 0.4 }, SD: { antic: 0.9, lead: 'hand', hold: 0.6 }, SU: { antic: 0.7, lead: 'chest', squash: 0.4 },
      SB: { antic: 0.2, lead: 'chest', hold: 0.8 }, HD: { antic: 1, lead: 'chest', hold: 0.8, over: 0.4 }, HB: { antic: 0.8, lead: 'chest', follow: 0.9 }, X: { antic: 1, lead: 'chest', over: 0.4 },
      LC: { lead: 'hand', snap: 1.3 }, LCF: { lead: 'hand', over: 0.4 }, LCD: { lead: 'hand', arc: 0.8 }, LCU: { lead: 'hand', squash: 0.4 }, LCB: { lead: 'chest', arc: 0.9 },
      KC: leg, KCF: leg, KCD: { lead: 'foot', squash: 0.5 }, KCU: { lead: 'foot', arc: 0.9 }, KCB: leg,
    },
  });
}
