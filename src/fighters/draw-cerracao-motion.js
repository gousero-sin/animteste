// Monge Feiticeiro da Névoa — perfil de movimento do motor 4.5. O mesmo corpo do Monge da Névoa (leve, em S), mas o
// feiticeiro conduz pelo turíbulo: o golpe nasce da mão que segura a corrente (lead 'hand'), o corpo vem escorrendo atrás
// (follow 0,8), as mãos andam em arco largo como quem desenha um selo (arc 0,9), a pose segurada continua a fluir
// (hold 0,6). Nos feitiços (Mão, Serpente, Exalar), uma antecipação mais longa: ele junta a névoa antes de soltar.
// Ganchos:
//  - pre: parado dentro da própria névoa, ele relaxa (ombros caem, cabeça baixa, a mão do selo mais alta); com o rival
//    Perdido, a cabeça vira de lado, escutando.
//  - react: apanhou, o turíbulo chicoteia (a corrente e o rastro de fumaça abrem).
'use strict';

const CRR_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function crrMotionPre(view, F, tgt) {
  if (!CRR_M45_IDLE.has(F.st)) return;
  if (!view.crrM) view.crrM = { home: 0, lost: 0, t: 0 };
  const m = view.crrM;
  if (view.m45Live) {
    m.t++;
    m.home += ((F.crrIn >= 0 ? 1 : 0) - m.home) * 0.08;
    m.lost += ((F.crrFoeLost > 0 ? 1 : 0) - m.lost) * 0.08;
  }
  // em casa, dentro da névoa: o corpo relaxa
  if (m.home > 0.01) {
    tgt[PX.ln] += 3 * m.home; tgt[PX.hd] += 4 * m.home;
    tgt[PX['hB.1']] -= 5 * m.home;
    tgt[PX['hip.1']] += 2 * m.home;
  }
  // o rival perdido: ele escuta (a cabeça inclina e sobe um pouco)
  if (m.lost > 0.01) { tgt[PX.hd] -= 6 * m.lost + Math.sin(m.t * 0.05) * 2 * m.lost; }
}

if (typeof defineMotion === 'function') {
  defineMotion('cerracao', {
    weight: 0.85, snap: 1.1, antic: 0.5, over: 0.35, follow: 0.8, lead: 'hand', arc: 0.9, squash: 0.35, hold: 0.6,
    blend: { 'idle>walk': 8, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 3, 'walk>idle': 9, 'land>idle': 7 },
    air: { rise: 'crrRise', apex: 'crrApex', fall: 'crrFall', apexV: 260 },
    loco: { sway: 5, bob: 2, lean: 0.6, brake: 'crrBrake' },
    idle: {
      breath: { amp: 1.4, period: 4.2 },
      shift: { amp: 5, period: 8 },
      alert: { dist: 240, lean: -3, pose: 'crrAlert' },
      fidgets: [{ anim: 'fid.crrSwing', every: [260, 460] }, { anim: 'fid.crrBeads', every: [420, 700] }, { anim: 'fid.crrTalisman', every: [360, 600] }],
    },
    react: { pop: 1, arms: 1.1, guard: 1, splat: 0.8 },
    moves: {
      L1: { antic: 0.2, snap: 1.6 },
      L2: { antic: 0.3, arc: 1 },
      H: { antic: 0.8, lead: 'hand', over: 0.5 },
      HF: { antic: 0.7, lead: 'hand', follow: 1, over: 0.5 },
      HU: { antic: 0.8, lead: 'hand', squash: 0.6 },
      HD: { antic: 0.6, weight: 1.1, lead: 'hand', hold: 0.9 },
      HB: { antic: 0.6, lead: 'hand', over: 0.5 },
      K: { antic: 0.4, lead: 'foot', over: 0.45 },
      KD: { antic: 0.5, lead: 'foot', arc: 1 },
      KF: { antic: 0.6, lead: 'hip', arc: 1, over: 0.5 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.6 },
      KB: { antic: 0.6, lead: 'hip', arc: 1, over: 0.5 },
      LF: { antic: 0.4, lead: 'hip', follow: 1 },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.3, lead: 'hand', weight: 0.7 },
      LB: { antic: 0.5, lead: 'hand', arc: 1, over: 0.5 },
      SN: { antic: 0.9, lead: 'hand', hold: 0.8 },
      SF: { antic: 0.8, lead: 'hand', arc: 1 },
      SD: { antic: 1, lead: 'hand', hold: 0.8, weight: 1.1 },
      SU: { antic: 0.8, lead: 'hand', squash: 0.7 },
      SB: { antic: 0.3, lead: 'chest', hold: 0.6 },
      JS: { antic: 0.5, lead: 'hand', arc: 1 },
      JSD: { antic: 0.4, lead: 'chest' },
      X: { antic: 0.9, lead: 'hand', follow: 1 },
      LC: { follow: 0.9, lead: 'hand', arc: 1 },
      LCF: { follow: 0.9, lead: 'hand', hold: 0.7 },
      LCD: { follow: 1, lead: 'hand', weight: 0.8 },
      LCU: { follow: 1, lead: 'chest', squash: 0.6 },
      LCB: { follow: 1, lead: 'hand', arc: 1 },
      KC: { follow: 0.9, snap: 1.4, lead: 'foot' },
      KCF: { follow: 0.9, lead: 'foot', over: 0.5 },
      KCD: { follow: 1, lead: 'hand', hold: 0.7 },
      KCU: { follow: 1, lead: 'hand', hold: 0.7 },
      KCB: { follow: 1, lead: 'hip', arc: 1 },
    },
    hooks: {
      pre(view, F, tgt) { crrMotionPre(view, F, tgt); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (!ex) return;
        ex.jolt = Math.min(1.4, (ex.jolt || 0) + 0.3 + dmg / 120);
        if (ex.chain) ex.chain.kick((e && e.dir ? e.dir : 1) * (200 + dmg * 4), -160 - dmg * 2);
      },
    },
  });
}
