// Mei: perfil de movimento 5.0 (só apresentação). Atriz leve: a anticipação é longa e teatral (a manga recolhe antes do
// golpe), o impacto é seco e a inércia é de seda (o pano termina o gesto depois do braço). A guarda cruza as mangas, o
// andar é de passos curtos de palco (sola alta), a corrida inclina o tronco e deixa as plumas para trás.
'use strict';

if (typeof defineMotion === 'function') {
  defineMotion('bianlian', {
    weight: 0.9, snap: 1.15, antic: 0.78, over: 0.36, follow: 0.78, lead: 'chest', arc: 0.72, squash: 0.24, hold: 0.5,
    blend: { 'idle>walk': 7, 'walk>idle': 9, 'attack>idle': 11, '*>hitstun': 2, 'air>land': 4, 'land>idle': 9, 'run>brake': 4, 'idle>run': 6, '*>block': 3 },
    air: { rise: 'blnRise', apex: 'blnApex', fall: 'blnFall', apexV: 240 },
    loco: { sway: 3.2, bob: 1.6, brake: 'blnBrake', lean: 0.8 },
    idle: {
      breath: { amp: 0.8, period: 3.4 },
      shift: { amp: 2.4, period: 7 },
      alert: { dist: 230, lean: -3, pose: 'blnAlert' },
      fidgets: [{ anim: 'fid.blnFingers', every: [280, 480] }, { anim: 'fid.blnCap', every: [360, 620] }],
    },
    react: { pop: 1, arms: 1.1, guard: 0.85, splat: 0.9 },
    moves: {
      L1: { antic: 0.35, snap: 1.35, lead: 'hand' },
      L2: { antic: 0.5, arc: 0.85, lead: 'hand', follow: 0.85 },
      H: { antic: 1, lead: 'chest', over: 0.5, hold: 0.65 },
      HF: { antic: 1, lead: 'hip', over: 0.5, follow: 0.85 },
      HU: { antic: 0.85, lead: 'hand', squash: 0.42 },
      K: { antic: 0.45, lead: 'foot', over: 0.32 },
      KD: { antic: 0.55, lead: 'foot', arc: 0.8 },
      LF: { antic: 0.45, lead: 'hand', follow: 0.8 },
      LU: { antic: 0.5, lead: 'hand', arc: 0.75 },
      LD: { antic: 0.5, lead: 'hand', arc: 0.9 },
      LB: { antic: 0.6, lead: 'hip', arc: 0.85 },
      KF: { antic: 0.7, lead: 'hip', over: 0.45 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.38 },
      KB: { antic: 0.65, lead: 'hip', arc: 0.85 },
      SN: { antic: 1.1, lead: 'chest', hold: 0.8, arc: 0.45 },
      [BLN_BLUE_ID]: { antic: 1.2, lead: 'chest', hold: 0.9, over: 0.55, weight: 1.2 },
      SF: { antic: 0.9, lead: 'hip', over: 0.5, follow: 0.9, arc: 0.85 },
      SD: { antic: 0.75, lead: 'hip', arc: 0.95, squash: 0.32 },
      SU: { antic: 0.8, lead: 'hand', squash: 0.45 },
      SB: { antic: 0.7, lead: 'foot', follow: 0.9 },
      HD: { antic: 1.1, lead: 'chest', hold: 0.75, squash: 0.36 },
      HB: { antic: 0.95, lead: 'hip', arc: 1, over: 0.5 },
      JS: { antic: 0.55, lead: 'hand', arc: 0.7 },
      JSD: { antic: 0.6, lead: 'foot', squash: 0.45 },
      X: { antic: 1.2, lead: 'chest', squash: 0.4, weight: 1.5 },
      LC: { follow: 0.75, over: 0.45, lead: 'hand' },
      LCF: { follow: 0.85, lead: 'chest', over: 0.55 },
      LCD: { follow: 0.85, lead: 'foot', weight: 1.2 },
      LCU: { follow: 0.8, lead: 'hand', hold: 0.6 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.85 },
      KC: { follow: 0.75, snap: 1.25, lead: 'foot' },
      KCF: { follow: 0.85, lead: 'foot', over: 0.55 },
      KCD: { follow: 0.85, lead: 'foot', hold: 0.55 },
      KCU: { follow: 0.85, lead: 'foot', squash: 0.38 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.8 },
    },
    hooks: {
      post(view, F, pose) {
        // Flexiona o joelho no apoio para sobrar alcance ao tornozelo plantado.
        if (F.st === 'walk') pose[VI.hy] += 3;
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (!ex) return;
        for (const p of ex.pom) { p.vx += (e && e.dir ? e.dir : 1) * (1.5 + Math.min(dmg, 120) / 40); p.vy -= 1; }
      },
    },
  });
}
