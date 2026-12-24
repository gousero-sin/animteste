// Pujithy, o Eremita: perfil de movimento (motor 4.5, herdado pelo 5.0). Um velho alto que conhece o caminho de memória:
// nada sobra no corpo. O golpe nasce no cajado (lead 'hand': a ponta vai na frente e o corpo segue), o preparo é legível
// (ele recolhe o cedro antes de soltar), o manto e a barba acompanham com atraso (follow alto) e o pouso é de quem pesa
// pouco mas carrega um cajado denso (squash curto, pausa longa no fim do golpe).
// Ganchos:
//  - post: a mão do cajado aperta o cedro durante a janela da Vigília (o tremor curto de quem segura firme); fora da
//    própria luz no chão ele olha de lado para a lanterna enquanto anda devagar; recolhendo a luz, a cabeça acompanha o
//    gesto de chamar.
//  - react: a estrela da lanterna se fecha no tranco (abre de novo sozinha quando ele firma).
'use strict';

const PJT_M_CALM = new Set(['idle', 'walk', 'block']);
const PJT_M_WATCH = { SB: [5, 7], 'SB~L': [5, 12] };

if (typeof defineMotion === 'function') {
  defineMotion('pujithy', {
    weight: 1.05, snap: 1.05, antic: 0.75, over: 0.35, follow: 0.8, lead: 'hand', arc: 0.75, squash: 0.24, hold: 0.5,
    blend: {
      'idle>walk': 10, 'walk>idle': 10, 'attack>idle': 12, '*>hitstun': 2, 'hitstun>idle': 14, 'hitstun>walk': 12, 'dash>idle': 14,
      'tech>idle': 14, 'block>idle': 10, 'air>land': 4, 'land>idle': 10, 'run>brake': 4, 'idle>run': 6,
    },
    air: { rise: 'pjtRise', apex: 'pjtApex', fall: 'pjtFall', apexV: 280 },
    loco: { sway: 2.2, bob: 2.4, brake: 'pjtBrake', lean: 0.55 },
    idle: {
      breath: { amp: 1, period: 4.6 },
      shift: { amp: 2.2, period: 10 },
      alert: { dist: 260, lean: -1.5, pose: 'pjtAlert' },
      fidgets: [{ anim: 'fid.pjtBeard', every: [300, 560] }, { anim: 'fid.pjtLantern', every: [380, 660] }, { anim: 'fid.pjtStaff', every: [440, 760] }],
    },
    react: { pop: 0.9, arms: 0.8, guard: 0.85, splat: 0.9 },
    moves: {
      L1: { antic: 0.35, snap: 1.35, lead: 'hand', arc: 0.5 },
      L2: { antic: 0.45, lead: 'hand', arc: 0.9, follow: 0.85 },
      H: { antic: 1, lead: 'hand', over: 0.45, hold: 0.7, weight: 1.6, arc: 1.1 },
      HF: { antic: 0.9, lead: 'hand', over: 0.5, follow: 0.9, arc: 0.3 },
      HU: { antic: 0.85, lead: 'hand', arc: 1.15, squash: 0.32 },
      HD: { antic: 0.9, lead: 'hand', hold: 0.75, arc: 0.6 },
      HB: { antic: 0.6, lead: 'chest', hold: 0.6, over: 0.45 },
      K: { antic: 0.5, lead: 'foot', over: 0.4, arc: 0.7 },
      KD: { antic: 0.55, lead: 'foot', arc: 0.9, squash: 0.3 },
      KF: { antic: 0.7, lead: 'hip', over: 0.5 },
      KU: { antic: 0.75, lead: 'foot', arc: 1, squash: 0.35 },
      KB: { antic: 0.65, lead: 'hip', arc: 0.85, over: 0.5 },
      LF: { antic: 0.5, lead: 'hand', follow: 0.9 },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.45, lead: 'hip', squash: 0.28 },
      LB: { antic: 0.5, lead: 'chest', arc: 0.9 },
      JL: { antic: 0.3, lead: 'hand', arc: 0.8 },
      JK: { antic: 0.35, lead: 'foot', arc: 0.8 },
      JH: { antic: 0.6, lead: 'hand', arc: 1.15, over: 0.5 },
      JLD: { antic: 0.35, lead: 'hand' },
      JHD: { antic: 0.55, lead: 'hand', squash: 0.35 },
      JKD: { antic: 0.4, lead: 'foot', squash: 0.3 },
      SN: { antic: 0.95, lead: 'hand', hold: 0.65, follow: 0.95, arc: 0.3 },
      SF: { antic: 0.7, lead: 'hip', follow: 1, over: 0.5 },
      SD: { antic: 0.8, lead: 'chest', squash: 0.32, hold: 0.6 },
      SU: { antic: 0.9, lead: 'hand', arc: 1.2, squash: 0.3 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.9, weight: 1.3 },
      JS: { antic: 0.6, lead: 'hand', arc: 1.2 },
      JSD: { antic: 0.6, lead: 'hand', squash: 0.4 },
      X: { antic: 1, lead: 'hand', hold: 0.8, weight: 1.3 },
      LC: { follow: 0.85, over: 0.45, lead: 'hand' },
      LF2: { follow: 0.85, lead: 'hand', arc: 0.8 },
      LCF: { follow: 0.95, lead: 'hand', arc: 0.4 },
      LD2: { follow: 0.8, lead: 'hip', squash: 0.3 },
      LCD: { follow: 0.9, lead: 'hip', weight: 1.2 },
      LU2: { follow: 0.85, lead: 'chest', arc: 1.1 },
      LCU: { follow: 0.9, lead: 'hand', hold: 0.6, arc: 1.15 },
      LB2: { follow: 0.9, lead: 'hip', arc: 0.8 },
      LCB: { follow: 1, lead: 'hip', arc: 1.1 },
      K2: { follow: 0.85, lead: 'foot', snap: 1.2 },
      KC: { follow: 0.8, snap: 1.25, lead: 'foot' },
      KF2: { follow: 0.9, lead: 'hip', over: 0.5 },
      KCF: { follow: 0.95, lead: 'foot', over: 0.55, arc: 1 },
      KD2: { follow: 0.85, lead: 'foot', arc: 0.9 },
      KCD: { follow: 0.9, lead: 'foot', hold: 0.5, arc: 1.1 },
      KU2: { follow: 0.9, lead: 'foot', squash: 0.32 },
      KCU: { follow: 0.9, lead: 'foot', arc: 1.15 },
      KB2: { follow: 0.9, lead: 'hip', arc: 0.9 },
      KCB: { follow: 1, lead: 'hip', arc: 1 },
    },
    hooks: {
      post(view, F, P) {
        const t = view.t || 0;
        // a mão de trás, livre da lanterna no chão, descansa um pouco mais perto do corpo
        if (PJT_M_CALM.has(F.st) && F.pjtMode === PJT_FLOOR) { P[PX['hB.0']] -= 3; P[PX['hB.1']] += 2; }
        // andando devagar fora da própria luz: olha de lado para a lanterna
        if (F.st === 'walk' && F.pjtMode === PJT_FLOOR && Number.isFinite(F.pjtCx) && Math.abs(F.x - F.pjtCx) > PJT_R_FIXED) P[PX.hd] += 4;
        if (F.st !== 'attack') return;
        // a Vigília: a mão aperta o cedro durante a janela (tremor curto, só na apresentação)
        const w = PJT_M_WATCH[F.mv];
        if (w && F.mf >= w[0] && F.mf <= w[1]) { const k = Math.sin(t * 1.7) * 0.7; P[PX['hF.0']] += k; P[PX['hF.1']] += Math.cos(t * 1.7) * 0.5; }
        // chamando a luz de volta: a cabeça acompanha a mão que chama
        if (F.mv === 'SD~R' && F.mf >= 4 && F.mf <= 16) P[PX.hd] -= 5 * Math.sin(Math.PI * (F.mf - 4) / 12);
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && Number.isFinite(ex.star)) ex.star *= dmg >= 40 ? 0.2 : 0.5;
      },
    },
  });
}
