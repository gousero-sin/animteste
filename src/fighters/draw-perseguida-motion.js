// Perseguida: perfil de movimento (motor 4.5 por cima do corpo MoveGo do 5.0). Leve e de passo curto: pouco peso, preparo
// legível mas rápido, muito acompanhamento (o véu e as mãos chegam depois do corpo), arcos largos nos braços e na
// perna que sai pela fenda; o quadril conduz os chutes e o peito conduz os golpes de véu. Parada, respira devagar e
// troca o peso de um pé para o outro como quem espera um freguês; em alerta recolhe o véu junto ao corpo.
'use strict';

const PSG_MOTION = {
  weight: 0.8, snap: 1.15, antic: 0.55, over: 0.3, follow: 0.85, lead: 'chest', arc: 0.75, squash: 0.3, hold: 0.35,
  blend: { 'idle>walk': 7, 'walk>idle': 8, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 4, 'land>idle': 7, 'run>brake': 4, 'idle>run': 5 },
  air: { rise: 'psgRise', apex: 'psgApex', fall: 'psgFall', apexV: 240 },
  loco: { sway: 3, bob: 2, brake: 'psgBrake', lean: 0.8 },
  idle: {
    breath: { amp: 0.9, period: 3.6 },
    shift: { amp: 3.5, period: 8 },
    alert: { dist: 260, lean: -2, pose: 'psgAlert' },
    fidgets: [{ anim: 'fid.psgVeil', every: [280, 520] }, { anim: 'fid.psgScent', every: [340, 620] }, { anim: 'fid.psgBeads', every: [400, 700] }],
  },
  react: { pop: 1.1, arms: 1.2, guard: 0.9, splat: 1 },
  moves: {
    L1: { antic: 0.3, snap: 1.4, lead: 'hand' },
    L2: { antic: 0.35, lead: 'hand', follow: 0.9 },
    H: { antic: 0.8, lead: 'chest', over: 0.45, follow: 1 },
    HF: { antic: 0.8, lead: 'chest', arc: 0.9, follow: 1 },
    HU: { antic: 0.8, lead: 'hand', arc: 0.9, squash: 0.4 },
    HD: { antic: 0.6, lead: 'hip', arc: 0.9 },
    HB: { antic: 0.6, lead: 'hand', hold: 0.6, snap: 1.3 },
    K: { antic: 0.5, lead: 'foot', over: 0.4 },
    KD: { antic: 0.5, lead: 'foot', arc: 0.8 },
    KF: { antic: 0.7, lead: 'hip', over: 0.5, arc: 0.8 },
    KU: { antic: 0.7, lead: 'foot', squash: 0.4, arc: 0.9 },
    KB: { antic: 0.6, lead: 'hip', arc: 0.8 },
    LF: { antic: 0.5, follow: 0.9 },
    LU: { antic: 0.5, lead: 'hand', arc: 0.8 },
    LD: { antic: 0.4, lead: 'hip' },
    LB: { antic: 0.4, lead: 'hip', follow: 0.9 },
    SN: { antic: 0.7, lead: 'head', hold: 0.6 },
    SF: { antic: 0.6, lead: 'hand', follow: 1, arc: 0.6 },
    SD: { antic: 0.8, lead: 'chest', hold: 0.7 },
    'SD~P': { antic: 1, lead: 'chest', hold: 0.8, squash: 0.35 },
    SU: { antic: 0.8, lead: 'hand', arc: 1 },
    SB: { antic: 0.5, lead: 'hip', follow: 1 },
    JS: { antic: 0.6, arc: 0.9 },
    JSD: { antic: 0.6, lead: 'foot' },
    JL: { antic: 0.3, lead: 'hand' },
    JK: { antic: 0.4, lead: 'foot' },
    JH: { antic: 0.6, lead: 'chest', arc: 0.9 },
    X: { antic: 1, lead: 'chest', arc: 1, follow: 1 },
    LC: { follow: 0.8, lead: 'hand' },
    LCF: { follow: 0.9, lead: 'chest', over: 0.45 },
    LCD: { follow: 0.8, lead: 'hip', arc: 0.9 },
    LCU: { follow: 0.8, lead: 'hand', arc: 0.9 },
    LCB: { follow: 0.9, lead: 'head', hold: 0.6 },
    KC: { follow: 0.8, snap: 1.3, lead: 'foot' },
    KCF: { follow: 0.9, lead: 'foot', over: 0.5 },
    KCD: { follow: 0.8, lead: 'foot', arc: 0.9 },
    KCU: { follow: 0.8, lead: 'foot', squash: 0.4, arc: 1 },
    KCB: { follow: 0.9, lead: 'hip', arc: 0.8 },
  },
  hooks: {
    // o golpe recebido sacode as contas e o véu um pouco mais que o corpo (o tecido continua depois de o corpo parar)
    react(view, e, dmg) {
      const ex = view.extra;
      if (!ex || !ex.beads) return;
      const d = e.dir || 1;
      for (const b of ex.beads) b.kick(d * (160 + dmg * 3), -120);
    },
  },
};

if (typeof defineMotion === 'function') {
  defineMotion('perseguida', {
    weight: PSG_MOTION.weight, snap: PSG_MOTION.snap, antic: PSG_MOTION.antic, over: PSG_MOTION.over, follow: PSG_MOTION.follow,
    lead: PSG_MOTION.lead, arc: PSG_MOTION.arc, squash: PSG_MOTION.squash, hold: PSG_MOTION.hold,
    blend: PSG_MOTION.blend, air: PSG_MOTION.air, loco: PSG_MOTION.loco, idle: PSG_MOTION.idle, react: PSG_MOTION.react,
    moves: PSG_MOTION.moves, hooks: PSG_MOTION.hooks,
  });
}
