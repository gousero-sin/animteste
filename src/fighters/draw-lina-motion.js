// Lina: perfil de movimento (motor 4.5, herdado pelo 5.0). Leve (weight 0,84 na simulação; aqui 0,8): o golpe sai do
// quadril e do pé, com arco longo e passagem curta, como quem corre por telhados e pula valas. No ar ela flutua um
// instante no ápice (apexV alto) com os braços abertos; no chão, gingado curto e balanço de bolsa.
// Ganchos próprios:
//  - pre: em viagem com a pipa aberta (rasante), o tronco se deita na direção do voo; nas faixas de queda antes do
//    estalo, a cabeça olha para baixo, medindo o chão (só nos quadros fora da janela ativa).
//  - post: parada, a mão livre ajusta a alça da bolsa de vez em quando (dois quadros de sobe-desce na mão de trás).
//  - react: o golpe recebido chuta as varetas e a bolsa (além do que extra.hit já faz).
'use strict';

const LNA_LOOK_DOWN = 9;

if (typeof defineMotion === 'function') {
  defineMotion('lina', {
    weight: 0.8, snap: 1.2, antic: 0.45, over: 0.3, follow: 0.6, lead: 'hip', arc: 0.65, squash: 0.45, hold: 0.3,
    blend: { 'idle>walk': 6, 'walk>idle': 7, 'attack>idle': 9, '*>hitstun': 2, 'air>land': 4, 'attack>land': 7, 'land>idle': 6, 'run>brake': 3, 'idle>run': 4 },
    air: { rise: 'lnaRise', apex: 'lnaApex', fall: 'lnaFall', apexV: 320 },
    loco: { sway: 3, bob: 4, brake: 'lnaBrake', lean: 1.2 },
    idle: {
      breath: { amp: 1.1, period: 2.8 },
      shift: { amp: 3, period: 6 },
      alert: { dist: 260, lean: -3, pose: 'lnaAlert' },
      fidgets: [{ anim: 'fid.lnaBraid', every: [280, 520] }, { anim: 'fid.lnaLetter', every: [360, 640] }, { anim: 'fid.lnaKite', every: [420, 760] }],
    },
    react: { pop: 1.15, arms: 1.1, guard: 0.9, splat: 1 },
    moves: {
      L1: { antic: 0.2, snap: 1.5, lead: 'hand' },
      L2: { antic: 0.3, snap: 1.4, lead: 'hand' },
      H: { antic: 0.8, lead: 'hand', over: 0.4, follow: 0.7 },
      HF: { antic: 0.7, lead: 'chest', over: 0.45, follow: 0.8 },
      HU: { antic: 0.6, lead: 'hand', squash: 0.55 },
      K: { antic: 0.4, lead: 'foot', arc: 0.7 },
      KD: { antic: 0.4, lead: 'foot', arc: 0.8, hold: 0.4 },
      LF: { antic: 0.4, lead: 'hand', follow: 0.7 },
      LU: { antic: 0.4, lead: 'hand', squash: 0.5 },
      LD: { antic: 0.3, lead: 'hand', hold: 0.4 },
      LB: { antic: 0.5, lead: 'hip', arc: 0.8 },
      KF: { antic: 0.6, lead: 'foot', over: 0.4 },
      KU: { antic: 0.6, lead: 'foot', squash: 0.5 },
      KB: { antic: 0.6, lead: 'hip', arc: 0.9, over: 0.45 },
      LF2: { antic: 0.3, snap: 1.4 }, LU2: { antic: 0.3, snap: 1.3 }, LD2: { antic: 0.3, lead: 'hip' }, LB2: { antic: 0.4, lead: 'hip', arc: 0.8 },
      K2: { antic: 0.4, lead: 'foot' }, KF2: { antic: 0.4, lead: 'foot', over: 0.4 }, KD2: { antic: 0.4, lead: 'foot', hold: 0.4 },
      KU2: { antic: 0.4, lead: 'foot', squash: 0.5 }, KB2: { antic: 0.5, lead: 'hip', arc: 0.8 },
      JL: { antic: 0.2, snap: 1.4, lead: 'hand' },
      JK: { antic: 0.3, lead: 'foot', arc: 0.6 },
      JH: { antic: 0.5, lead: 'hand', arc: 0.8 },
      JLD: { antic: 0.3, lead: 'hand', hold: 0.5 },
      JHD: { antic: 0.6, lead: 'foot', squash: 0.6 },
      JKD: { antic: 0.4, lead: 'foot', arc: 0.6 },
      SN: { antic: 0.8, lead: 'hand', follow: 0.8, hold: 0.5 },
      SF: { antic: 0.6, lead: 'chest', follow: 0.9, over: 0.5 },
      SD: { antic: 0.6, lead: 'hip', arc: 0.9 },
      SU: { antic: 0.7, lead: 'hand', squash: 0.55, arc: 0.8 },
      SB: { antic: 0.6, lead: 'foot', squash: 0.6 },
      HD: { antic: 0.8, lead: 'foot', hold: 0.6, weight: 1.2 },
      HB: { antic: 0.7, lead: 'hip', arc: 0.9, follow: 0.8 },
      JS: { antic: 0.7, lead: 'chest', hold: 0.5, arc: 0.4 },
      'JS~C': { antic: 0.2, lead: 'hip', hold: 0.7, follow: 0.9 },
      'JS~L': { antic: 0.2, lead: 'hip', hold: 0.8, follow: 1 },
      JSD: { antic: 0.5, lead: 'foot', squash: 0.5, hold: 0.4 },
      X: { antic: 1, lead: 'chest', squash: 0.5, weight: 1.2 },
      LC: { follow: 0.7, over: 0.4, lead: 'hand' },
      LCF: { follow: 0.8, lead: 'chest', over: 0.45 },
      LCD: { follow: 0.8, lead: 'hip', hold: 0.4 },
      LCU: { follow: 0.7, lead: 'hand', squash: 0.5 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.9 },
      KC: { follow: 0.7, snap: 1.3, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.8, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.8, lead: 'foot', squash: 0.5 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.9 },
    },
    hooks: {
      pre(view, F, P) {
        if (F.lnaTrip !== 1 || F.st !== 'air' || F.mv || typeof lnaTier !== 'function') return;
        // ainda sem a pipa aberta: a cabeça mede a queda (mais baixa a cada faixa)
        P[PX.hd] += LNA_LOOK_DOWN * (1 + lnaTier(F)) * 0.5;
      },
      post(view, F, P) {
        // a rasante em curso: o tronco deita na direção do voo
        if (F.st === 'attack' && (F.mv === 'JS~C' || F.mv === 'JS~L')) P[PX.ln] += 6;
        // parada, ajeita a alça da bolsa
        if (F.st === 'idle' && F.anim === 'idle') {
          const k = Math.max(0, Math.sin(view.t * 0.021) - 0.92) * 12;
          P[PX['hB.1']] -= k * 16; P[PX['hB.0']] += k * 6;
        }
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.ribV !== undefined) { ex.ribV += 0.3 + dmg / 160; ex.bagV += (e.dir || 1) * 0.06; }
      },
    },
  });
}
