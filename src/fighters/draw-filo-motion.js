// Filó: perfil de movimento (motor 4.5, herdado pelo 5.0). O corpo é leve e pendurado: quem tem peso são as patas. O tronco
// atrasa um pouco em relação aos quadris (balanço de quem está num balanço), a cabeça fica firme no trabalho, os tamancos
// seguem por último. Golpe de pata é seco (snap alto, pouca antecipação do corpo); golpe de tamanco é pêndulo (arco grande).
// Ganchos: `skel` leva o corpo para o centro dos apoios e o sobe a cada troca de patas (contas em draw-filo-rig.js).
'use strict';

if (typeof defineMotion === 'function') {
  const leg = { antic: 0.3, snap: 1.5, lead: 'hand' }, clog = { antic: 0.6, lead: 'hip', arc: 0.9, over: 0.4, follow: 0.8 }, air = { antic: 0.4, snap: 1.3, lead: 'chest', arc: 0.6 };
  defineMotion('filo', {
    weight: 0.75, snap: 1.25, antic: 0.45, over: 0.35, follow: 0.7, lead: 'hip', arc: 0.6, squash: 0.35, hold: 0.35,
    blend: { 'idle>walk': 6, 'walk>idle': 8, 'attack>idle': 9, '*>hitstun': 2, 'air>land': 3, 'attack>land': 6, 'land>idle': 7, 'run>brake': 3, 'idle>run': 5 },
    air: { rise: 'filRise', apex: 'filApex', fall: 'filFall', apexV: 260 },
    loco: { sway: 2.4, bob: 2, brake: 'filBrake', lean: 1 },
    idle: {
      breath: { amp: 1, period: 3.2 }, shift: { amp: 2.4, period: 5.4 }, alert: { dist: 240, lean: 3, pose: 'filAlert' },
      fidgets: [{ anim: 'fid.filGlasses', every: [260, 520] }, { anim: 'fid.filKnit', every: [320, 600] }, { anim: 'fid.filBun', every: [480, 820] }],
    },
    react: { pop: 1.1, arms: 1.1, guard: 1, splat: 1 },
    moves: {
      L1: leg, L2: leg, LF: leg, LU: leg, LD: leg, LF2: leg, LU2: leg, LD2: leg, LB: { antic: 0.5, lead: 'hip', arc: 0.8 }, LB2: { antic: 0.4, lead: 'hip', arc: 0.8 },
      H: { antic: 0.8, lead: 'chest', over: 0.4 }, HF: { antic: 0.8, lead: 'chest', over: 0.45, follow: 0.9 }, HU: { antic: 0.7, lead: 'hand', squash: 0.5 },
      K: clog, KF: clog, KU: clog, KB: clog, K2: clog, KF2: clog, KU2: clog, KB2: clog, KD: { antic: 0.4, lead: 'hip', arc: 0.8 }, KD2: { antic: 0.4, lead: 'hip', arc: 0.8 },
      JL: air, JK: clog, JH: air, JLD: air, JHD: air, JKD: clog, JS: { antic: 0.6, hold: 0.7, arc: 0.4 }, JSD: { antic: 0.7, hold: 0.6, lead: 'foot' },
      SN: { antic: 0.8, lead: 'hand', follow: 0.9 }, SF: { antic: 0.6, lead: 'chest', over: 0.5 }, SD: { antic: 0.9, lead: 'hand', over: 0.5, hold: 0.6 },
      SU: { antic: 0.8, lead: 'hand', squash: 0.5 }, SB: { antic: 0.4, lead: 'hip' }, HD: { antic: 0.5, lead: 'hip', hold: 0.5 }, HB: { antic: 0.8, lead: 'hand', arc: 1, follow: 0.9 }, X: { antic: 1, lead: 'hand', over: 0.5 },
      LC: { lead: 'chest', snap: 1.4 }, LCF: { lead: 'chest', over: 0.45 }, LCD: { lead: 'hand', arc: 0.8 }, LCU: { lead: 'hand', squash: 0.45 }, LCB: { lead: 'hip', arc: 0.9 },
      KC: clog, KCF: clog, KCD: { lead: 'foot', squash: 0.55 }, KCU: { lead: 'foot', arc: 0.9 }, KCB: clog,
    },
    hooks: { skel(view, F, S) { if (view.extra && view.extra.offset) view.extra.offset(S); } },
  });
}
