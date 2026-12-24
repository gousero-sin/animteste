// Lentera: perfil de movimento 5.0 (só apresentação). Velho manipulador: o corpo é econômico e a mão manda. A
// antecipação recolhe o boneco para junto do ombro, o golpe sai seco pela mão, e quem termina o gesto é o couro. Anda
// arrastando o calcanhar, com as costas curvadas; parado, a respiração sobe pelo boneco antes de chegar ao peito.
'use strict';

if (typeof defineMotion === 'function') {
  defineMotion('lentera', {
    weight: 0.98, snap: 1.1, antic: 0.82, over: 0.34, follow: 0.82, lead: 'hand', arc: 0.7, squash: 0.2, hold: 0.52,
    blend: { 'idle>walk': 7, 'walk>idle': 9, 'attack>idle': 11, '*>hitstun': 2, 'air>land': 4, 'land>idle': 9, 'run>brake': 4, 'idle>run': 6, '*>block': 3 },
    air: { rise: 'ltrRise', apex: 'ltrApex', fall: 'ltrFall', apexV: 230 },
    loco: { sway: 2.6, bob: 1.8, brake: 'ltrBrake', lean: 0.9 },
    idle: {
      breath: { amp: 1, period: 3.8 }, shift: { amp: 2, period: 8 },
      alert: { dist: 230, lean: -2, pose: 'ltrAlert' },
      fidgets: [{ anim: 'fid.ltrTalk', every: [260, 460] }, { anim: 'fid.ltrWick', every: [380, 640] }],
    },
    react: { pop: 1, arms: 1.05, guard: 0.85, splat: 0.9 },
    moves: {
      L1: { antic: 0.35, snap: 1.35 }, L2: { antic: 0.5, arc: 0.9, follow: 0.9 },
      H: { antic: 1.05, lead: 'chest', over: 0.5, hold: 0.7 }, HF: { antic: 1, lead: 'hip', over: 0.5, follow: 0.85 },
      HU: { antic: 0.85, squash: 0.4, follow: 0.9 },
      K: { antic: 0.45, lead: 'foot' }, KD: { antic: 0.55, lead: 'foot', arc: 0.85 },
      LF: { antic: 0.45, follow: 0.9 }, LU: { antic: 0.5, arc: 0.8 }, LD: { antic: 0.5, arc: 0.9 }, LB: { antic: 0.6, lead: 'hip', arc: 0.95 },
      KF: { antic: 0.7, lead: 'hip', over: 0.42 }, KU: { antic: 0.7, lead: 'foot', squash: 0.36 }, KB: { antic: 0.65, lead: 'hip', arc: 0.85 },
      SN: { antic: 1.05, hold: 0.75, follow: 0.95 }, SF: { antic: 0.95, lead: 'chest', hold: 0.7 }, SD: { antic: 0.75, lead: 'hip', arc: 0.95, squash: 0.32 },
      SU: { antic: 0.8, squash: 0.45, follow: 0.9 }, SB: { antic: 0.6, lead: 'foot', follow: 0.9 },
      HD: { antic: 1.1, lead: 'foot', hold: 0.75, squash: 0.36 }, HB: { antic: 0.95, lead: 'hand', over: 0.45, hold: 0.8 },
      JS: { antic: 0.6, arc: 0.6, follow: 0.95 }, JSD: { antic: 0.6, lead: 'foot', squash: 0.45 },
      X: { antic: 1.2, squash: 0.36, weight: 1.4 },
      LC: { follow: 0.8, over: 0.45 }, LCF: { follow: 0.9, lead: 'chest', over: 0.55 }, LCD: { follow: 0.85, lead: 'foot', weight: 1.15 },
      LCU: { follow: 0.9, hold: 0.6 }, LCB: { follow: 0.9, lead: 'hip', arc: 0.9 },
      KC: { follow: 0.75, snap: 1.25, lead: 'foot' }, KCF: { follow: 0.85, lead: 'foot', over: 0.55 }, KCD: { follow: 0.85, lead: 'foot', hold: 0.55 },
      KCU: { follow: 0.85, lead: 'foot', squash: 0.38 }, KCB: { follow: 0.9, lead: 'hip', arc: 0.8 },
    },
    hooks: {
      // o joelho cede no apoio: sobra alcance para o tornozelo plantado
      post(view, F, pose) { if (F.st === 'walk') pose[VI.hy] += 3; },
      react(view, e, dmg) { const ex = view.extra; if (ex) ex.pup.v += (e && e.dir ? e.dir : 1) * Math.min(0.16, 0.03 + dmg / 800); },
    },
  });
}
