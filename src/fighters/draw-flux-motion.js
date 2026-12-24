// Flux: perfil de movimento (4.5, herdado pelo 5.0). Serena: golpe em ARCO largo pela mão, preparo curto, acompanhamento
// longo, pouso macio; post (mão do Sol, tremor na Convergência, cabeça no Clarão) e react (coroa e halo).
'use strict';

const FLX_M_CALM = new Set(['idle', 'walk', 'block']);

if (typeof defineMotion === 'function') {
  defineMotion('flux', {
    weight: 0.8, snap: 1.05, antic: 0.55, over: 0.45, follow: 0.85, lead: 'hand', arc: 0.95, squash: 0.2, hold: 0.35,
    // a saída da pancada, do dash, do rolamento e da defesa volta à guarda devagar (sem salto de pé e joelho)
    blend: { 'idle>walk': 9, 'walk>idle': 9, 'attack>idle': 11, '*>hitstun': 2, 'hitstun>idle': 14, 'hitstun>walk': 12, 'dash>idle': 15, 'tech>idle': 15, 'block>idle': 10, 'air>land': 4, 'land>idle': 9, 'run>brake': 4, 'idle>run': 5 },
    air: { rise: 'flxRise', apex: 'flxApex', fall: 'flxFall', apexV: 300 },
    loco: { sway: 3, bob: 2, brake: 'flxBrake', lean: 0.45 },
    idle: {
      breath: { amp: 1.1, period: 3.6 },
      shift: { amp: 2.5, period: 8 },
      alert: { dist: 280, lean: 1, pose: 'flxAlert' },
      fidgets: [{ anim: 'fid.flxSpin', every: [260, 480] }, { anim: 'fid.flxCrown', every: [340, 620] }, { anim: 'fid.flxHalo', every: [400, 720] }],
    },
    react: { pop: 1.1, arms: 1, guard: 0.7, splat: 0.8 },
    moves: {
      L1: { antic: 0.3, snap: 1.3, arc: 0.7 },
      L2: { antic: 0.35, arc: 1, follow: 0.9 },
      H: { antic: 0.8, lead: 'hand', over: 0.55, hold: 0.5 },
      HF: { antic: 0.7, lead: 'chest', over: 0.5, follow: 0.95 },
      HU: { antic: 0.8, lead: 'hand', arc: 1.1, squash: 0.3 },
      HD: { antic: 0.9, lead: 'hand', hold: 0.7 },
      HB: { antic: 0.6, lead: 'hip', arc: 1.1 },
      HBX: { antic: 0.6, lead: 'hip', arc: 1.1, follow: 1 },
      K: { antic: 0.45, lead: 'foot', over: 0.45, arc: 0.9 },
      KD: { antic: 0.5, lead: 'foot', arc: 1 },
      KF: { antic: 0.6, lead: 'hip', over: 0.5 },
      KU: { antic: 0.7, lead: 'foot', arc: 1.1, squash: 0.3 },
      KB: { antic: 0.55, lead: 'hip', arc: 1.1, over: 0.5 },
      LF: { antic: 0.45, follow: 0.95 },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.4, lead: 'hip', squash: 0.25 },
      LB: { antic: 0.5, lead: 'hip', arc: 1 },
      JL: { antic: 0.3, arc: 0.9 },
      JK: { antic: 0.35, lead: 'foot', arc: 1 },
      JH: { antic: 0.5, lead: 'hand', arc: 1.1 },
      JLD: { antic: 0.35, lead: 'hand' },
      JHD: { antic: 0.5, lead: 'hand', squash: 0.3 },
      JKD: { antic: 0.4, lead: 'foot', arc: 0.9 },
      SN: { antic: 0.9, lead: 'hand', hold: 0.6, follow: 1 },
      SF: { antic: 0.7, lead: 'hand', follow: 1, over: 0.5 },
      SD: { antic: 0.8, lead: 'hand', squash: 0.3 },
      SU: { antic: 0.9, lead: 'hand', arc: 1.2 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.8 },
      JS: { antic: 0.6, lead: 'hand', arc: 1 },
      JSD: { antic: 0.6, lead: 'hand', squash: 0.35 },
      X: { antic: 1, lead: 'hand', hold: 0.8, weight: 1.1 },
      LC: { follow: 0.9, over: 0.5, arc: 1 },
      LF2: { follow: 0.9, arc: 1 },
      LCF: { follow: 1, lead: 'hand', arc: 1.1 },
      LD2: { follow: 0.8, lead: 'hip' },
      LCD: { follow: 0.9, lead: 'hip', weight: 1 },
      LU2: { follow: 0.9, lead: 'hand', arc: 1.1 },
      LCU: { follow: 0.9, lead: 'hand', hold: 0.6 },
      LB2: { follow: 0.9, lead: 'hip', arc: 1 },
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
        // a respiração do astro: o Sol em miniatura sobe e desce com a mão da frente
        if (FLX_M_CALM.has(F.st)) { P[PX['hF.1']] += Math.sin(t * 0.05) * 2; P[PX['hF.0']] += Math.cos(t * 0.05) * 0.8; }
        if (F.st !== 'attack') return;
        // a Convergência: as mãos tremem de força enquanto os Sóis são puxados
        if (F.mv === 'SB' && F.mf >= 6 && F.mf <= 30) {
          const k = Math.sin(t * 1.7) * 1.4;
          P[PX['hF.0']] += k; P[PX['hB.0']] -= k; P[PX['hF.1']] += Math.cos(t * 1.3) * 1.2;
        }
        // o Clarão da Alvorada: a cabeça se ergue para o alto enquanto a coroa se acende
        if (F.mv === 'HD' && F.mf >= 4 && F.mf <= 16) P[PX.hd] -= 6 * Math.sin(Math.PI * (F.mf - 4) / 12);
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.halo) { ex.halo.v += (e.dir || 1) * (0.06 + dmg / 900); ex.crown.v += (e.dir || 1) * 0.04; }
      },
    },
  });
}
