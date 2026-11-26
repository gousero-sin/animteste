// The Cosmos Upgrade — Pulsara, a Estrela Giratória: perfil do motor 4.5 (defineMotion('pulsar', ...)). Só apresentação.
// Leve (weight 0.7) e de estalo (snap 1.5): o golpe sai de uma vez depois de um preparo curto, e tudo passa do ponto
// (over 0.55): braços, fitas e saiote continuam e voltam. Quem puxa é o quadril (lead 'hip'), em arco inteiro (arc 1).
// Amassa e estica bastante (squash 0.6): plié antes de todo pulo, ponta esticada na subida.
// MOMENTO ANGULAR: braço aberto, giro lento; braço fechado, giro rápido (as piruetas das poses fecham os braços no meio).
// CABEÇA QUE MARCA (spotting): durante a pirueta a cabeça fica nivelada olhando o oponente e só solta quando a volta
// acaba, num estalo. Parado, o corpo pulsa no ritmo do farol (duas batidas por volta, uma por feixe).
'use strict';

// sem o motor 4.5 carregado (pacotes de teste antigos), o perfil fica de fora
if (typeof defineMotion === 'function') {
  defineMotion('pulsar', {
    weight: 0.7, snap: 1.5, antic: 0.6, over: 0.55, follow: 0.7, lead: 'hip', arc: 1, squash: 0.6, hold: 0.35,
    blend: { 'idle>walk': 5, 'walk>idle': 7, 'attack>idle': 9, '*>hitstun': 2, 'air>land': 3, 'land>idle': 6, 'dash>*': 5 },
    air: { rise: 'plsRise', apex: 'plsApex', fall: 'plsFall', apexV: 260 },
    loco: { sway: 4, bob: 2.5, brake: 'plsBrake', lean: 1.3 },
    idle: {
      breath: { amp: 0.9, period: 2.6 },
      shift: { amp: 5, period: 6 },
      alert: { dist: 260, lean: -4, pose: 'plsAlert' },
      fidgets: [{ anim: 'fid.plsTurn', every: [280, 460] }, { anim: 'fid.plsRibbon', every: [380, 640] }],
    },
    react: { pop: 1.3, arms: 1.2, guard: 0.9, splat: 1.1 },
    moves: {
      // a ponta de dedo é um estalo: quase sem preparo
      L1: { antic: 0.2, snap: 1.9 },
      L2: { antic: 0.3, follow: 0.9, arc: 1 },
      // o grand battement: a perna puxa, sobe inteira e passa do ponto
      H: { antic: 0.9, over: 0.6, lead: 'foot', arc: 1, hold: 0.5 },
      HF: { antic: 0.7, squash: 0.8, weight: 0.6 },
      HU: { antic: 1, squash: 0.9, lead: 'chest' },
      HB: { antic: 0.8, over: 0.6, lead: 'foot', arc: 1 },
      K: { antic: 0.5, lead: 'foot', over: 0.6, follow: 0.9 },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      // o tiro: a mão que aponta chega antes, o corpo vem atrás
      SN: { antic: 0.4, lead: 'hand', over: 0.3, hold: 0.5 },
      JS: { antic: 0.3, lead: 'hand', over: 0.3 },
      SF: { follow: 1, over: 0.6, arc: 1 },
      SD: { hold: 0.8, antic: 0.5 },
      SU: { antic: 1, lead: 'chest', squash: 0.9 },
      SB: { antic: 0.3, snap: 2.2 },
      HD: { antic: 1, hold: 0.6, lead: 'chest', weight: 0.9 },
      JSD: { lead: 'foot', squash: 0.8, antic: 0.6 },
      LC: { follow: 1, over: 0.6 },
      KC: { follow: 1, snap: 1.8 },
      KCF: { squash: 0.8, over: 0.6, lead: 'foot' },
      LCU: { lead: 'hand', squash: 0.7 },
      KCB: { follow: 1, arc: 1 },
    },
    hooks: {
      post(view, F, P) {
        const ex = view.extra;
        if (!ex) return;
        // cabeça que marca: na pirueta segura o `hd` nivelado para o oponente; quando a volta acaba, solta num estalo
        const spinning = ex.spin > 0.18 && F.st !== 'cine';
        const O = view.m45Foe ? view.m45Foe(F) : null;
        const want = O ? clamp(((O.y || 0) - (F.y || 0)) * 0.08, -24, 10) : 0;
        // só anda com o relógio vivo: no hitstop a cabeça fica onde estava
        if (view.m45Live) view.plsSpot = spinning ? lerp(view.plsSpot || 0, 1, 0.5) : (view.plsSpot || 0) * 0.55;
        if (view.plsSpot > 0.01) P[PX.hd] = lerp(P[PX.hd], want, view.plsSpot * 0.85);
        // parado: o corpo pulsa no ritmo do farol (uma batida por feixe que passa)
        if (F.st === 'idle' && F.anim === 'idle' && F.plsAng !== undefined) {
          const b = Math.sin(F.plsAng * DEG * 2);
          P[PX['hip.1']] += b * 1.1;
          P[PX['hF.1']] -= b * 1.6;
          P[PX['hB.1']] -= b * 1.2;
        }
      },
      // apanhou forte: o saiote abre e as fitas voam (a volta dela é desmanchada)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && dmg >= 40) ex.spin = Math.max(ex.spin, Math.min(1.2, dmg / 80));
      },
    },
  });
}
