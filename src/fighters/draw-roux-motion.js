// Roux: perfil de movimento (motor 4.5, herdado pelo 5.0). Anda como quem atravessa um salão: tronco parado, quadril macio, a
// casaca chega depois. O golpe de garra é um tapa com o pulso (a mão puxa o corpo); o de bengala é esgrima (o peito vai na
// frente); o de sapato é valsa (o quadril gira e a perna segue). Antecipação curta, seguimento longo: tudo nele é pose.
'use strict';

if (typeof defineMotion === 'function') {
  const claw = { antic: 0.5, snap: 1.4, lead: 'hand', follow: 0.9 }, cane = { antic: 0.7, snap: 1.3, lead: 'chest', over: 0.35, follow: 0.8 }, shoe = { antic: 0.6, lead: 'hip', arc: 0.9, over: 0.4, follow: 0.9 }, air = { antic: 0.45, snap: 1.3, lead: 'chest', arc: 0.6 };
  const pick = (ids, o) => ids.split(' ').reduce((a, id) => Object.assign(a, { [id]: o }), {});
  defineMotion('roux', {
    weight: 0.92, snap: 1.2, antic: 0.55, over: 0.32, follow: 0.85, lead: 'hip', arc: 0.6, squash: 0.35, hold: 0.45,
    blend: { 'idle>walk': 7, 'walk>idle': 9, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 3, 'attack>land': 6, 'land>idle': 8, 'run>brake': 3, 'idle>run': 5 },
    air: { rise: 'ruxRise', apex: 'ruxApex', fall: 'ruxFall', apexV: 260 },
    loco: { sway: 1.6, bob: 1.6, brake: 'ruxBrake', lean: 1 },
    idle: {
      breath: { amp: 1, period: 3.6 }, shift: { amp: 2.2, period: 6.2 }, alert: { dist: 230, lean: 4, pose: 'ruxAlert' },
      fidgets: [{ anim: 'fid.ruxNails', every: [240, 460] }, { anim: 'fid.ruxLens', every: [320, 600] }, { anim: 'fid.ruxYawn', every: [460, 820] }],
    },
    react: { pop: 1.05, arms: 1.1, guard: 1, splat: 1 },
    moves: Object.assign({},
      pick('L1 L2 LF LF2 LD LD2 LC SN JL JLD', claw), pick('H HF HU LU LU2 LCF LCU JH JHD JSD', cane), pick('K K2 KF KF2 KU KU2 KB KB2 KC KCF KCB JK JKD', shoe),
      { LB: { antic: 0.5, lead: 'hip', arc: 0.8 }, LB2: { antic: 0.4, lead: 'hip', arc: 0.8 }, KD: { antic: 0.4, lead: 'hip', arc: 0.8 }, KD2: { antic: 0.4, lead: 'hip', arc: 0.8 }, JS: Object.assign({}, air, { hold: 0.6 }),
        SF: { antic: 1, lead: 'chest', over: 0.5, hold: 0.5 }, SD: { antic: 0.8, lead: 'hip', arc: 1, over: 0.4 }, SU: { antic: 0.8, lead: 'hand', squash: 0.5 }, SB: { antic: 0.6, lead: 'hand', hold: 0.7 }, HD: { antic: 1, lead: 'hand', over: 0.5, hold: 0.6 }, 'HD~P': { antic: 1, lead: 'chest', over: 0.5, hold: 0.7 },
        HB: { antic: 0.8, lead: 'hand', arc: 1, follow: 1 }, X: { antic: 1, lead: 'chest', over: 0.5 }, LCD: { lead: 'hand', arc: 0.8 }, LCB: { lead: 'hip', arc: 0.9, follow: 1 }, KCD: { lead: 'foot', squash: 0.5 }, KCU: { lead: 'foot', arc: 0.9 } }),
  });
}
