// Vívia: perfil de movimento (4.5, herdado pelo 5.0). Leve e enraizada: golpe que nasce do chão e sobe pelo corpo como
// seiva (preparo de quadril, acompanhamento longo, a mão por último), pouso de raiz; post (a palma que respira, o
// tremor da Chuva de Seiva, o olhar para o alto no Tronco) e react (coroa de brotos e sementes de mundo).
'use strict';

const VIV_M_CALM = new Set(['idle', 'walk', 'block']);

if (typeof defineMotion === 'function') {
  defineMotion('vivia', {
    weight: 0.85, snap: 1.05, antic: 0.6, over: 0.5, follow: 0.9, lead: 'hip', arc: 1, squash: 0.22, hold: 0.35,
    blend: { 'idle>walk': 9, 'walk>idle': 9, 'attack>idle': 11, '*>hitstun': 2, 'hitstun>idle': 14, 'hitstun>walk': 12, 'dash>idle': 15, 'tech>idle': 15, 'block>idle': 10, 'air>land': 4, 'land>idle': 9, 'run>brake': 4, 'idle>run': 5 },
    air: { rise: 'vivRise', apex: 'vivApex', fall: 'vivFall', apexV: 300 },
    loco: { sway: 3, bob: 2, brake: 'vivBrake', lean: 0.45 },
    idle: {
      breath: { amp: 1.2, period: 3.8 },
      shift: { amp: 2.5, period: 8 },
      alert: { dist: 280, lean: 1, pose: 'vivAlert' },
      fidgets: [{ anim: 'fid.vivPollen', every: [260, 480] }, { anim: 'fid.vivCrown', every: [340, 620] }, { anim: 'fid.vivWorlds', every: [400, 720] }],
    },
    react: { pop: 1.1, arms: 1, guard: 0.7, splat: 0.8 },
    moves: {
      L1: { antic: 0.3, snap: 1.3, lead: 'hand', arc: 0.7 },
      L2: { antic: 0.35, lead: 'hand', arc: 1, follow: 0.9 },
      H: { antic: 0.8, lead: 'chest', over: 0.3, hold: 0.5 },
      HF: { antic: 0.7, lead: 'hand', over: 0.5, follow: 0.95 },
      HU: { antic: 0.8, lead: 'hand', arc: 1.1, squash: 0.3 },
      HD: { antic: 0.9, lead: 'hand', hold: 0.7 },
      HB: { antic: 0.6, lead: 'hand', arc: 1.1 },
      K: { antic: 0.45, lead: 'foot', over: 0.45, arc: 0.9 },
      KD: { antic: 0.5, lead: 'foot', arc: 1 },
      KF: { antic: 0.6, lead: 'hip', over: 0.5 },
      KU: { antic: 0.7, lead: 'foot', arc: 1.1, squash: 0.3 },
      KB: { antic: 0.55, lead: 'hip', arc: 1.1, over: 0.5 },
      LF: { antic: 0.45, lead: 'hand', follow: 0.95 },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.4, lead: 'hip', squash: 0.25 },
      LB: { antic: 0.5, lead: 'chest', arc: 1 },
      JL: { antic: 0.3, lead: 'hand', arc: 0.9 },
      JK: { antic: 0.35, lead: 'foot', arc: 1 },
      JH: { antic: 0.5, lead: 'hand', arc: 1.1 },
      JLD: { antic: 0.35, lead: 'hand' },
      JHD: { antic: 0.5, lead: 'hip', squash: 0.3 },
      JKD: { antic: 0.4, lead: 'foot', arc: 0.9 },
      SN: { antic: 0.9, lead: 'hand', hold: 0.6, follow: 1 },
      SF: { antic: 0.7, lead: 'hip', follow: 1, over: 0.5 },
      SD: { antic: 0.8, lead: 'hand', squash: 0.3 },
      SU: { antic: 0.9, lead: 'hip', arc: 1.2 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.8 },
      JS: { antic: 0.6, lead: 'hand', arc: 1 },
      JSD: { antic: 0.6, lead: 'hip', squash: 0.35 },
      X: { antic: 1, lead: 'hand', hold: 0.8, weight: 1.1 },
      LC: { follow: 0.9, over: 0.5, arc: 1 },
      LF2: { follow: 0.9, arc: 1 },
      LCF: { follow: 1, lead: 'hand', arc: 1.1 },
      LD2: { follow: 0.8, lead: 'hip' },
      LCD: { follow: 0.9, lead: 'hip', weight: 1 },
      LU2: { follow: 0.9, lead: 'hand', arc: 1.1 },
      LCU: { follow: 0.9, lead: 'hand', hold: 0.6 },
      LB2: { follow: 0.9, lead: 'chest', arc: 1 },
      LCB: { follow: 1, lead: 'hip', arc: 1.1 },
      K2: { follow: 0.85, lead: 'foot', snap: 1.2 },
      KC: { follow: 0.9, snap: 1.25, lead: 'foot', arc: 1 },
      KF2: { follow: 0.9, lead: 'foot', over: 0.5 },
      KCF: { follow: 1, lead: 'foot', over: 0.55, arc: 1.1 },
      KD2: { follow: 0.85, lead: 'foot', arc: 1 },
      KCD: { follow: 0.9, lead: 'foot', hold: 0.5 },
      KU2: { follow: 0.9, lead: 'foot', squash: 0.3 },
      KCU: { follow: 0.9, lead: 'foot', arc: 1.1 },
      KB2: { follow: 0.9, lead: 'hip', arc: 1 },
      KCB: { follow: 1, lead: 'hip', arc: 1.1 },
    },
    hooks: {
      post(view, F, P) {
        const t = view.t;
        // a palma da frente respira junto com as folhas
        if (VIV_M_CALM.has(F.st)) { P[PX['hF.1']] += Math.sin(t * 0.045) * 1.8; P[PX['hF.0']] += Math.cos(t * 0.045) * 0.8; }
        if (F.st !== 'attack') return;
        // a Chuva de Seiva: as mãos tremem enquanto a seiva sobe
        if (F.mv === 'HD' && F.mf >= 8 && F.mf <= 22) { const k = Math.sin(t * 1.6) * 1.3; P[PX['hF.0']] += k; P[PX['hB.0']] -= k; }
        // o Tronco que Sobe: a cabeça olha o alto enquanto o tronco a ergue
        if (F.mv === 'SU' && F.mf >= 4 && F.mf <= 20) P[PX.hd] -= 7 * Math.sin(Math.PI * (F.mf - 4) / 16);
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.crown) { ex.crown.v += (e.dir || 1) * (0.06 + dmg / 900); ex.worlds.kick(ex.S ? ex.S.head[0] : 0, ex.S ? ex.S.head[1] : 0, 30 + dmg * 0.5); }
      },
    },
  });
}
