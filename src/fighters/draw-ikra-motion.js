// Ikra: perfil de movimento (motor 4.5, herdado pelo 5.0). Leve e exata (weight 0,9): o corpo quase não antecipa, a
// lâmina sai do ombro e da mão (lead 'hand'), o arco é limpo (gume em meia-lua) e a sobra pára seco, como reflexo que
// assenta. No ar ela flutua um pouco no ápice (apexV alto); no pouso, quase sem amasso.
// Ganchos próprios:
//  - post: no Espelho Líquido, as duas mãos ficam juntas sustentando o oval.
//  - react: o golpe recebido sacode o manto e o crescente (além do ex.hit da vista).
// AS MÃOS (ikrHandGoal, lido a cada quadro pela vista em draw-ikra-rig.js e desenhado em draw-ikra.js): cada mão tem
// dedos que dobram, abrem em leque e um polegar, em cinco estados. A palma da frente abre na preparação dos golpes
// espelháveis (o gesto de "traçar o espelho") e assume no ativo o gesto do golpe: lâmina nos cortes (o SF é "a mão em
// lâmina"), palma aberta nos toques e no JSD ("de mão aberta"), punho no HD ("fecha a mão estendida") e no fim do
// supremo ("Ikra fecha a mão"); na guarda a palma fica de frente, no golpe recebido os dedos abrem.
'use strict';

// [dobra de cada falange (rad), abertura do leque (rad), polegar (1 aberto, 0 colado, negativo por cima dos dedos)]
const IKR_HAND = {
  relax: [0.5, 0.1, 0.45], open: [0.06, 0.3, 1], blade: [0, 0.02, 0.1], fist: [1.5, 0, -0.4], splay: [0.2, 0.44, 1],
};
// por golpe: [mão da frente na preparação, no ativo em diante, mão de trás] (sem o terceiro, a de trás fica relaxada)
const IKR_HAND_MV = {
  L1: ['relax', 'open'], L2: ['relax', 'blade'], H: ['open', 'blade'], HF: ['open', 'blade'], HU: ['open', 'open'],
  JL: ['blade', 'blade'], JH: ['open', 'open'], SN: ['open', 'open'], SF: ['open', 'blade'], SD: ['open', 'blade'],
  SU: ['open', 'blade'], SB: ['open', 'open', 'open'], HD: ['open', 'fist'], HB: ['open', 'open', 'open'], JS: ['blade', 'blade'],
  JSD: ['open', 'open', 'open'], X: ['open', 'open', 'open'], LF: ['relax', 'open'], LU: ['open', 'open'], LD: ['blade', 'blade'],
  LB: ['relax', 'blade'], JLD: ['open', 'open'], JHD: ['blade', 'blade'], LF2: ['open', 'open'], LD2: ['blade', 'blade'],
  LU2: ['open', 'open'], LB2: ['blade', 'blade'], LC: ['blade', 'blade'], LCF: ['blade', 'blade'], LCD: ['blade', 'blade'],
  LCU: ['open', 'blade'], LCB: ['blade', 'blade', 'open'],
};
// o supremo (a cinemática): palma aberta ao chamar, lâmina nos cortes de espelho em espelho, punho quando fecha a mão
const IKR_HAND_CINE = [[0, 'open'], [78, 'blade'], [IKR_X_FINAL - 14, 'fist'], [IKR_X_LEN - 24, 'relax']];
const IKR_HAND_ST = { block: 'open', blockstun: 'open', hitstun: 'splay', juggle: 'splay', launch: 'splay', victory: 'open', intro: 'open' };
// o estado de cada mão neste quadro: [frente, trás]
function ikrHandGoal(F) {
  if (F.anim === 'cine.ikrGaleria') {
    let k = IKR_HAND_CINE[0][1];
    for (const [f, h] of IKR_HAND_CINE) if (F.af >= f) k = h;
    return [k, k === 'fist' ? 'fist' : 'relax'];
  }
  if (F.st === 'attack' && F.mv) {
    const e = IKR_HAND_MV[F.mv], mv = typeof moveOf === 'function' ? moveOf(F) : null;
    if (!e || !mv) return ['relax', 'relax'];
    return [F.mf >= Math.max(1, mv.s - 4) ? e[1] : e[0], e[2] || 'relax'];
  }
  const h = IKR_HAND_ST[F.st] || IKR_HAND_ST[F.anim] || 'relax';
  return [h, h === 'open' ? 'relax' : h];
}

if (typeof defineMotion === 'function') {
  defineMotion('ikra', {
    weight: 0.9, snap: 1.25, antic: 0.55, over: 0.32, follow: 0.6, lead: 'hand', arc: 0.85, squash: 0.18, hold: 0.4,
    blend: { 'idle>walk': 7, 'walk>idle': 8, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 4, 'land>idle': 7, 'run>brake': 4, 'idle>run': 5 },
    air: { rise: 'ikrRise', apex: 'ikrApex', fall: 'ikrFall', apexV: 320 },
    loco: { sway: 1.5, bob: 2, brake: 'ikrBrake', lean: 0.55 },
    idle: {
      breath: { amp: 0.6, period: 4.6 },
      shift: { amp: 2, period: 10 },
      alert: { dist: 260, lean: -1.5, pose: 'ikrAlert' },
      fidgets: [{ anim: 'fid.ikrSpin', every: [320, 560] }, { anim: 'fid.ikrCloak', every: [380, 660] }, { anim: 'fid.ikrGaze', every: [440, 780] }],
    },
    react: { pop: 0.7, arms: 0.8, guard: 0.7, splat: 0.8 },
    moves: {
      L1: { antic: 0.25, snap: 1.5 },
      L2: { antic: 0.3, arc: 0.9 },
      H: { antic: 0.8, over: 0.4, hold: 0.55, arc: 1 },
      HF: { antic: 0.7, lead: 'hand', over: 0.4, follow: 0.75 },
      HU: { antic: 0.7, lead: 'hand', arc: 1, squash: 0.3 },
      HB: { antic: 0.4, lead: 'chest', hold: 0.8 },
      HD: { antic: 0.8, lead: 'hand', hold: 0.6, squash: 0.3 },
      K: { antic: 0.45, lead: 'foot', over: 0.35 },
      KD: { antic: 0.5, lead: 'foot', arc: 0.8 },
      KF: { antic: 0.6, lead: 'foot', over: 0.45 },
      KU: { antic: 0.7, lead: 'foot', arc: 1, squash: 0.3 },
      KB: { antic: 0.5, lead: 'hip', arc: 0.9, over: 0.45 },
      LF: { antic: 0.4, follow: 0.8 },
      LU: { antic: 0.5, lead: 'hand', arc: 0.9 },
      LD: { antic: 0.4, lead: 'hand', arc: 0.7 },
      LB: { antic: 0.4, lead: 'hip', arc: 0.9 },
      SN: { antic: 0.9, lead: 'hand', hold: 0.6, arc: 1 },
      SF: { antic: 0.6, follow: 0.9, over: 0.45 },
      SD: { antic: 0.8, lead: 'hand', hold: 0.7 },
      SU: { antic: 0.8, lead: 'hand', arc: 1, squash: 0.3 },
      SB: { antic: 0.5, lead: 'chest', squash: 0.25 },
      JS: { antic: 0.5, arc: 1 },
      JSD: { antic: 0.5, lead: 'foot' },
      JHD: { antic: 0.6, lead: 'hand', squash: 0.3 },
      X: { antic: 1, lead: 'hand', hold: 0.7 },
      LC: { follow: 0.7, over: 0.4 },
      LCF: { follow: 0.8, lead: 'hand' },
      LCD: { follow: 0.75, lead: 'hand', arc: 0.9 },
      LCU: { follow: 0.7, lead: 'hand', arc: 1 },
      LCB: { follow: 0.85, lead: 'chest', arc: 0.8 },
      KC: { follow: 0.7, snap: 1.35, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.45 },
      KCD: { follow: 0.8, lead: 'foot', arc: 0.9 },
      KCU: { follow: 0.75, lead: 'foot', arc: 1 },
      KCB: { follow: 0.85, lead: 'hip', arc: 0.9 },
    },
    hooks: {
      post(view, F, P) {
        if (F.st !== 'attack') return;
        // Espelho Líquido: as mãos sobem juntas e sustentam o oval (oscilam de leve, como quem segura água)
        if (F.mv === 'HB' && F.mf >= 3 && F.mf <= 18) {
          const t = view.t * 0.2;
          P[PX['hF.1']] += Math.sin(t) * 1.6; P[PX['hB.1']] += Math.sin(t + 1.2) * 1.6;
        }
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.cloak) ex.cloak.flare(Math.min(0.1, dmg / 900));
      },
    },
  });
}
