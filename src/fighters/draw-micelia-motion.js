// Micélia: perfil de movimento (motor 4.5, herdado pelo 5.0). Peso médio e pressa nenhuma: ela pisa com o pé inteiro, o
// golpe nasce no quadril, passa pelo ombro e chega tarde na mão, e o chapéu chega depois de tudo. As pausas são longas
// (hold alto) e a volta à guarda é macia, como algo que cresce em vez de saltar.
// Ganchos próprios:
//  - post: sobre a própria colônia, parada, o peso desce um pouco e a cabeça escuta o chão; ao Alimentar, o corpo pulsa.
//  - react: o golpe recebido sacode a aba e solta as lamelas (além do que extra.hit já faz).
'use strict';

if (typeof defineMotion === 'function') {
  defineMotion('micelia', {
    weight: 1, snap: 1.05, antic: 0.55, over: 0.35, follow: 0.75, lead: 'hip', arc: 0.7, squash: 0.45, hold: 0.42,
    blend: { 'idle>walk': 8, 'walk>idle': 9, 'attack>idle': 11, '*>hitstun': 2, 'air>land': 4, 'attack>land': 7, 'land>idle': 8, 'run>brake': 4, 'idle>run': 5 },
    air: { rise: 'mclRise', apex: 'mclApex', fall: 'mclFall', apexV: 280 },
    loco: { sway: 4, bob: 3, brake: 'mclBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1.4, period: 3.4 },
      shift: { amp: 3.5, period: 7 },
      alert: { dist: 250, lean: -2, pose: 'mclAlert' },
      fidgets: [{ anim: 'fid.mclListen', every: [300, 560] }, { anim: 'fid.mclSpore', every: [380, 680] }, { anim: 'fid.mclBrim', every: [440, 780] }],
    },
    react: { pop: 1.05, arms: 1, guard: 1, splat: 1 },
    moves: {
      L1: { antic: 0.2, snap: 1.4, lead: 'hand' },
      L2: { antic: 0.3, snap: 1.3, lead: 'hand' },
      H: { antic: 0.8, lead: 'chest', over: 0.4, follow: 0.8 },
      HF: { antic: 0.7, lead: 'hip', over: 0.45, follow: 0.8 },
      HU: { antic: 0.6, lead: 'hand', squash: 0.55 },
      K: { antic: 0.4, lead: 'foot', arc: 0.7 },
      KD: { antic: 0.4, lead: 'foot', arc: 0.8, hold: 0.45 },
      LF: { antic: 0.4, lead: 'hand', follow: 0.8 },
      LU: { antic: 0.4, lead: 'hand', squash: 0.5 },
      LD: { antic: 0.3, lead: 'hand', hold: 0.5 },
      LB: { antic: 0.5, lead: 'hip', arc: 0.8 },
      KF: { antic: 0.6, lead: 'foot', over: 0.4 },
      KU: { antic: 0.6, lead: 'foot', squash: 0.5 },
      KB: { antic: 0.6, lead: 'hip', arc: 0.9, over: 0.45 },
      LF2: { antic: 0.3, snap: 1.3 }, LU2: { antic: 0.3, snap: 1.2 }, LD2: { antic: 0.3, lead: 'hip' }, LB2: { antic: 0.4, lead: 'hip', arc: 0.8 },
      K2: { antic: 0.4, lead: 'foot' }, KF2: { antic: 0.4, lead: 'foot', over: 0.4 }, KD2: { antic: 0.4, lead: 'foot', hold: 0.45 },
      KU2: { antic: 0.4, lead: 'foot', squash: 0.5 }, KB2: { antic: 0.5, lead: 'hip', arc: 0.8 },
      JL: { antic: 0.2, snap: 1.3, lead: 'hand' },
      JK: { antic: 0.3, lead: 'foot', arc: 0.6 },
      JH: { antic: 0.5, lead: 'chest', arc: 0.8 },
      JLD: { antic: 0.3, lead: 'hand', hold: 0.5 },
      JHD: { antic: 0.6, lead: 'foot', squash: 0.6 },
      JKD: { antic: 0.4, lead: 'foot', arc: 0.6 },
      SN: { antic: 0.7, lead: 'hand', follow: 0.9, hold: 0.5 },
      SF: { antic: 0.7, lead: 'hand', follow: 0.8, hold: 0.5 },
      SD: { antic: 0.7, lead: 'hand', squash: 0.5, hold: 0.6 },
      SU: { antic: 0.7, lead: 'hip', squash: 0.6 },
      SB: { antic: 0.5, lead: 'chest', hold: 0.7 },
      HD: { antic: 0.8, lead: 'hand', hold: 0.6, weight: 1.2 },
      HB: { antic: 0.7, lead: 'hip', arc: 0.9, follow: 0.8 },
      JS: { antic: 0.5, lead: 'chest', hold: 0.6, arc: 0.4 },
      JSD: { antic: 0.5, lead: 'foot', squash: 0.55, hold: 0.4 },
      X: { antic: 1, lead: 'chest', squash: 0.5, weight: 1.2 },
      LC: { follow: 0.7, over: 0.4, lead: 'hand' },
      LCF: { follow: 0.8, lead: 'hand', over: 0.4 },
      LCD: { follow: 0.8, lead: 'hip', hold: 0.45 },
      LCU: { follow: 0.7, lead: 'hand', squash: 0.5 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.9 },
      KC: { follow: 0.7, snap: 1.2, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.8, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.8, lead: 'foot', squash: 0.5 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.9 },
    },
    hooks: {
      post(view, F, P) {
        // de pé sobre a própria colônia, parada: o peso desce e a cabeça escuta o chão
        if (F.st === 'idle' && F.anim === 'idle' && F.mclStand > 0) { P[PX['hip.1']] += 2.5; P[PX.hd] += 5; }
        // Alimentar: o corpo pulsa devagar enquanto a colônia come
        if (F.mclFeed > 0 && F.st === 'idle') P[PX['hip.1']] += Math.sin(view.t * 0.2) * 1.6;
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.rimV !== undefined) { ex.rimV += 0.04 + dmg / 1600; ex.gillV -= 0.08; }
      },
    },
  });
}
