// BlackHoly — especiais, aéreos com especial, o supremo e a IA.
//   especial        Jato Relativístico  (15 de Massa) um feixe fino e reto sai do polo do disco; o único golpe de longe
//   → especial      Queda Horizontal    cai de lado na direção do oponente, acelerando; dois acertos; armadura com 50+
//   ↓ especial      Acreção             segurar: junta Massa (22 por segundo); vulnerável, no mínimo 20 quadros
//   ↑ especial      Erupção do Disco    anti-aéreo: o disco vira de pé e sobe; invulnerável nos quadros 1 a 7
//   ← especial      Radiação Hawking    solta toda a Massa acima de 20 num estouro em volta; o único empurrão dele
//   no ar           Jato de Cima        (15 de Massa) o feixe em diagonal para baixo
//   no ar ↓         Queda Livre         cai acelerando; a cratera do pouso acerta dos dois lados
//   supremo         Ponto Sem Retorno   CINE.bhNoReturn
'use strict';

const BH_ACC_MAX = 150;      // Acreção: quadros a mais segurando

Object.assign(CHAR_DEFS.holy.poses, bhPoses({
  // jato: a mão da frente abre o polo do disco diante do peito; o feixe sai pelo polo
  bhJetW: { hip: [-14, -80], ln: 4, hd: 12, hF: [20, -24], hB: [12, -10], fF: [30, 0], fB: [-40, 0], aux: 4, nk: 4, pl: 24, pa: 0, glow: 0.6 },
  bhJet: { hip: [-4, -78], ln: 18, hd: 6, hF: [58, -22], hB: [24, -6], fF: [40, 0], fB: [-42, 0], aux: 4, nk: 4, pl: 30, pa: -6, glow: 1 },
  bhJetEnd: { hip: [-8, -80], ln: 14, hd: 10, hF: [46, -6], hB: [16, 14], fF: [36, 0], fB: [-42, 0], aux: 4, nk: 0, pl: 26, pa: 0, glow: 0.3 },
  // queda horizontal: tomba para a frente sem dobrar, os braços abertos, e cai deitado em cima do oponente
  bhTipW: { hip: [-8, -84], ln: -6, hd: 4, hF: [40, -20], hB: [-40, -14], fF: [28, 0], fB: [-30, 0], aux: 0, nk: 0, glow: 0.4 },
  bhTip: { hip: [20, -76], ln: 58, hd: 10, hF: [63, 4], hB: [40, 26], fF: [40, 0], fB: [-44, -6], aux: 0, nk: 0, glow: 0.8 },
  bhTipFlat: { hip: [30, -62], ln: 74, hd: 6, hF: [63, 10], hB: [54, 20], fF: [26, -8], fB: [-50, -14], aux: 1, nk: 1, glow: 1 },
  bhTipUp: { hip: [18, -66], ln: 38, hd: 18, hF: [44, 36], hB: [16, 40], fF: [56, 0], fB: [-36, 0], aux: 0, nk: 0, glow: 0.2 },
  // acreção: as mãos se fecham em concha diante do núcleo, o corpo dobra; o pó do palco espirala para ele
  bhAccreteW: { hip: [-4, -74], ln: 26, hd: 18, hF: [26, 6], hB: [22, 10], fF: [34, 0], fB: [-34, 0], aux: 3, nk: 3, glow: 0.6 },
  bhAccrete: { hip: [-4, -70], ln: 34, hd: 24, hF: [18, 4], hB: [16, 8], fF: [36, 0], fB: [-36, 0], aux: 4, nk: 4, glow: 1 },
  // erupção do disco: agacha, as duas mãos sobem juntas com o disco de pé entre elas
  bhEruptW: { hip: [-4, -56], ln: 28, hd: 18, hF: [30, 36], hB: [20, 38], fF: [36, 0], fB: [-36, 0], aux: 4, nk: 4, glow: 0.6 },
  bhErupt: { hip: [6, -94], ln: -6, hd: -18, hF: [26, -60], hB: [8, -58], fF: [30, -10], fB: [-24, 0], aux: 4, nk: 4, pl: 40, pa: -90, glow: 1 },
  bhEruptTop: { hip: [4, -96], ln: -12, hd: -22, hF: [16, -62], hB: [0, -60], fF: [28, -6], fB: [-22, 0], aux: 2, nk: 2, pl: 40, pa: -90, glow: 0.6 },
  // radiação hawking: o corpo se fecha em volta do núcleo e abre de uma vez, braços para os dois lados
  bhHawkW: { hip: [-2, -70], ln: 44, hd: 30, hF: [12, 10], hB: [8, 12], fF: [28, 0], fB: [-28, 0], aux: 1, nk: 1, glow: 1 },
  bhHawk: { hip: [0, -92], ln: -14, hd: -20, hF: [60, -26], hB: [-58, -24], fF: [40, 0], fB: [-40, 0], aux: 0, nk: 0, glow: 1 },
  bhHawkEnd: { hip: [-2, -84], ln: 4, hd: 4, hF: [50, 6], hB: [-40, 10], fF: [36, 0], fB: [-36, 0], aux: 0, nk: 0, glow: 0.3 },
  // no ar
  bhAirJetW: { hip: [0, -90], ln: 10, hd: 12, hF: [14, -20], hB: [10, -6], fF: [20, -38], fB: [-10, -24], aux: 4, nk: 4, pl: 24, pa: 40, glow: 0.6 },
  bhAirJet: { hip: [0, -88], ln: 30, hd: 16, hF: [50, 30], hB: [16, 18], fF: [22, -36], fB: [-12, -20], aux: 4, nk: 4, pl: 30, pa: 40, glow: 1 },
  bhDropW: { hip: [0, -94], ln: 40, hd: 26, hF: [16, 12], hB: [10, 16], fF: [18, -46], fB: [-2, -40], aux: 1, nk: 1, glow: 0.6 },
  bhDrop: { hip: [0, -84], ln: 10, hd: 20, hF: [40, -46], hB: [-36, -44], fF: [16, -6], fB: [-14, -8], aux: 0, nk: 0, glow: 1 },
  // supremo
  bhXOpen: { hip: [-4, -88], ln: -6, hd: -16, hF: [56, -36], hB: [-52, -34], fF: [30, 0], fB: [-30, 0], aux: 0, nk: 0, glow: 1 },
  bhXCall: { hip: [-2, -84], ln: 12, hd: 4, hF: [40, -14], hB: [-30, 0], fF: [30, 0], fB: [-30, 0], aux: 3, nk: 0, pl: 50, pa: 0, glow: 1 },
  bhXFold: { hip: [-2, -80], ln: 30, hd: 22, hF: [24, -4], hB: [20, 0], fF: [28, 0], fB: [-28, 0], aux: 4, nk: 4, glow: 1 },
  bhXHold: { hip: [0, -90], ln: 0, hd: -8, hF: [46, -30], hB: [36, -24], fF: [26, 0], fB: [-26, 0], aux: 4, nk: 4, pl: 20, pa: -20, glow: 1 },
  bhXSpin: { hip: [0, -90], ln: 6, hd: -2, hF: [50, -10], hB: [-44, -12], fF: [26, 0], fB: [-26, 0], aux: 3, nk: 3, glow: 1 },
}));

// queda horizontal: a armadura só vale com 50 ou mais de Massa no começo do golpe
function bhTipScript(M, F, O, f) {
  if (F.bhArmor && f >= 6 && f <= 24) F.armorT = 1;
}

Object.assign(MOVES.holy, {
  SN: {
    name: 'Jato Relativístico', s: 13, a: 3, r: 24, special: true, bhCost: BH_COST_JET,
    desc: 'Gasta 15 de Massa. Um feixe fino e reto sai do polo do disco e atravessa o palco. É o único golpe de longe dele.',
    anim: [[0, 'ready'], [6, { p: 'bhJetW', gh: 0.2 }, 'o'], [11, { p: 'bhJetW', hip: [-18, -82] }, 'sine'], [13, { p: 'bhJet', gh: 0.9 }, 'snap'], [18, 'bhJet'], [27, 'bhJetEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [13, -140], [17, 0]],
    proj: [[13, 'bhJet']],
    ev: [[6, 'bhPoleOpen'], [13, 'bhJetFx']],
    cancel: ['X'], cw: [13, 28],
  },
  SF: {
    name: 'Queda Horizontal', s: 10, a: 18, r: 22, special: true,
    desc: 'Tomba de lado na direção do oponente e cai acelerando por cima dele: dois acertos. Com 50 ou mais de Massa, não se dobra a golpe no caminho.',
    anim: [[0, 'ready'], [5, { p: 'bhTipW', gh: 0.2 }, 'o'], [10, { p: 'bhTip', gh: 0.6 }, 'i2'], [12, { p: 'bhTip', gh: 0.8 }], [20, { p: 'bhTipFlat', gh: 1 }, 'i2'], [26, 'bhTipFlat'], [36, 'bhTipUp', 'o'], [50, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [12, 420], [18, 760], [24, 980], [27, 200], [30, 0]],
    hits: [
      { f: 12, n: 4, seg: [BH_PALM, BH_SHOULDER], pad: 24, dmg: 34, stun: 26, bstun: 12, kb: [120, 0], stop: 4, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' },
      { f: 22, n: 5, seg: BH_BOTH, pad: 28, dmg: 58, stun: 26, bstun: 15, kb: [360, -260], stop: 8, h: 'mid', fx: 'bhHeavy', sfx: 'bhFall', big: 1, chip: 4, g: 20 },
    ],
    script: bhTipScript,
    ev: [[5, 'bhTipFx'], [22, 'bhFallFx']],
    cancel: ['X'], cw: [22, 34],
  },
  SD: {
    name: 'Acreção', s: 30, a: 1, r: 18, special: true,
    desc: 'Segure: as mãos se fecham diante do núcleo e o pó do palco cai para dentro dele. Junta 22 de Massa por segundo, no mínimo 20 quadros, mas fica aberto a golpe.',
    anim: [[0, 'ready'], [6, { p: 'bhAccreteW', gh: 0.3 }, 'o'], [16, { p: 'bhAccrete', gh: 0.7 }, 'sine'], [26, { p: 'bhAccrete', ln: 38, gh: 0.9 }, 'sine'], [34, { p: 'bhAccreteW', gh: 0.2 }, 'o'], [49, 'ready', 'sine']],
    charge: { at: 26, min: 0, max: BH_ACC_MAX, btn: IN.SPECIAL },
    ev: [[6, 'bhAccreteFx']],
  },
  SU: {
    name: 'Erupção do Disco', s: 8, a: 6, r: 30, special: true,
    desc: 'Anti-aéreo: o disco de acreção vira de pé entre as mãos e sobe como uma roda de brasa. Invulnerável nos primeiros quadros.',
    anim: [[0, 'ready'], [3, { p: 'bhEruptW', gh: 0.2 }, 'o'], [8, { p: 'bhErupt', gh: 1 }, 'snap'], [14, { p: 'bhEruptTop', gh: 0.5 }], [24, { p: 'bhEruptTop', gh: 0 }], [38, 'ready', 'sine']],
    inv: [1, 7],
    vel: [[0, 0], [3, 140], [8, 0]],
    hits: [{ f: 8, n: 6, box: [-20, -340, 170, 290], dmg: 70, stun: 36, bstun: 14, kb: [60, -940], akb: [60, -900], stop: 8, h: 'mid', fx: 'bhUp', sfx: 'bhErupt', big: 1, chip: 3, jp: 0 }],
    ev: [[3, 'bhFloorTouch'], [8, 'bhEruptFx']],
    cancel: ['X'], cw: [8, 26],
  },
  SB: {
    name: 'Radiação Hawking', s: 12, a: 4, r: 26, special: true, bhAll: true,
    desc: 'Solta toda a Massa acima de 20 num estouro de luz em volta dele, dos dois lados. É o único empurrão dele: 30 de dano mais 0,6 por ponto gasto.',
    anim: [[0, 'ready'], [6, { p: 'bhHawkW', gh: 0.4 }, 'o'], [11, { p: 'bhHawkW', ln: 50 }, 'sine'], [12, { p: 'bhHawk', gh: 1 }, 'snap'], [18, 'bhHawk'], [28, 'bhHawkEnd', 'o'], [42, 'ready', 'sine']],
    proj: [[12, 'bhHawk']],
    ev: [[6, 'bhHawkCharge'], [12, 'bhHawkFx']],
    cancel: ['X'], cw: [12, 28],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Jato de Cima', s: 10, a: 3, r: 18, air: true, special: true, landLag: 8, bhCost: BH_COST_JET,
    desc: 'Gasta 15 de Massa. No ar, o polo do disco aponta para baixo e o feixe sai em diagonal até o chão.',
    anim: [[0, 'bhFall'], [4, { p: 'bhAirJetW', gh: 0.2 }, 'o'], [10, { p: 'bhAirJet', gh: 0.9 }, 'snap'], [13, 'bhAirJet'], [31, 'bhFall', 'sine']],
    impulse: [[10, -200, -80]],
    proj: [[10, 'bhJetDown']],
    ev: [[4, 'bhPoleOpen'], [10, 'bhJetFx']],
  },
  JSD: {
    name: 'Queda Livre', s: 8, a: 16, r: 14, air: true, special: true, landEnds: true, landLag: 14,
    desc: 'Encolhe em volta do núcleo e cai acelerando, reto. A cratera do pouso acerta dos dois lados.',
    anim: [[0, 'bhFall'], [4, { p: 'bhDropW', gh: 0.3 }, 'o'], [8, { p: 'bhDrop', gh: 1 }, 'snap'], [22, { p: 'bhDrop', gh: 0.6 }], [36, { p: 'bhFall', gh: 0 }, 'sine']],
    impulse: [[8, 1800, 40]],
    hits: [{ f: 8, n: 16, seg: [BH_PALM, BH_LEG], pad: 26, dmg: 54, stun: 24, bstun: 14, kb: [160, -240], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'bhHeavy', sfx: 'bhFall', big: 1, chip: 3 }],
    ev: [[4, 'bhDropFx']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'bhCrater', { r: 100 + F.bhMass * 0.8 });
      emit(M, 'mvfx', F, { name: 'bhCraterFx', o: { r: 100 + F.bhMass * 0.8 }, mv: 'JSD' });
    },
  },

  // ---------- supremo ----------
  X: {
    name: 'Ponto Sem Retorno', super: true, special: true, freeze: 28,
    desc: 'A auréola abre até a largura do palco e a luz dobra para dentro. Pegou: o oponente perde o chão e entra em espiral, cada volta mais esticado; cruza o anel de fótons e a Radiação Hawking o cospe de volta. A Massa soma até 40 de dano, e ele termina com 20.',
    s: 30, a: 8, r: 28,
    anim: [
      [0, 'ready'], [8, { p: 'bhXFold' }, 'o'], [22, { p: 'bhXFold', ln: 36 }, 'sine'], [28, { p: 'bhXCall', gh: 0.4 }, 'o'], [30, { p: 'bhXCall', gh: 1 }, 'snap'], [38, 'bhXCall'], [66, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 30, n: 8, box: [-20, -260, 380, 260], dmg: 10, stun: 40, bstun: 26, kb: [40, -160], stop: 10, h: 'mid', fx: 'bhHeavy', sfx: 'bhXOpen', chip: 30, g: 60, big: 2, cine: 'bhNoReturn' }],
    ev: [[6, 'bhXCallFx'], [30, 'bhXGrabFx']],
  },
});

// ---------- projéteis ----------
// jato relativístico: um feixe fixo que sai do polo e atravessa o palco (acompanha a mão por poucos quadros)
PROJ.bhJet = {
  life: 16, hits: 1, noReflect: true,
  hit: { dmg: 50, stun: 20, bstun: 11, kb: [300, -40], akb: [260, -300], stop: 6, h: 'mid', fx: 'bhJet', sfx: 'bhJet', chip: 5 },
  init(M, P, F) { P.face = F.face; P.x = F.x + F.face * 70; P.y = F.y - 128; P.vx = 0; P.len = 600; },
  step(M, P) { const F = M.fighters[P.owner]; P.x = F.x + P.face * 70; P.y = F.y - 128; },
  box(P) { return P.face > 0 ? [P.x, P.y - 16, P.len, 32] : [P.x - P.len, P.y - 16, P.len, 32]; },
  active(P) { return P.t <= 6; },
};
// jato de cima: o feixe em diagonal para baixo, rápido, morre no chão
PROJ.bhJetDown = {
  life: 34, hits: 1, w: 54, h: 54, noReflect: true,
  hit: { dmg: 46, stun: 18, bstun: 11, kb: [220, -200], akb: [200, 560], stop: 5, h: 'high', fx: 'bhJet', sfx: 'bhJet', chip: 5 },
  init(M, P, F) { P.face = F.face; P.x = F.x + F.face * 50; P.y = F.y - 70; P.x0 = P.x; P.y0 = P.y; P.vx = F.face * 1300; P.vy = 1000; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -20) { killProj(M, P, 'ground'); emit(M, 'bhJetLand', M.fighters[P.owner], { px: P.x }); }
  },
};
// radiação hawking: o estouro em volta dele, dos dois lados; o dano vem da Massa gasta no começo
PROJ.bhHawk = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 26, bstun: 14, kb: [760, -300], akb: [700, -420], stop: 8, h: 'mid', fx: 'bhHawk', sfx: 'bhHawking', chip: 6, g: 30, big: 1, bhFree: 1 },
  init(M, P, F, O) {
    const spent = F.bhSpent || 0;
    P.x = F.x; P.y = F.y - 100; P.face = sgn(O.x - F.x) || F.face; P.vx = 0; P.spent = spent;
    P.hitOverride = Object.assign({}, projHit(P), { dmg: Math.round(30 + 0.6 * spent), stop: 8 + Math.round(spent / 16) });
    emit(M, 'bhHawkBurst', F, { spent, px: F.x, py: F.y - 100 });
  },
  step(M, P) { const F = M.fighters[P.owner], D = M.fighters[1 - P.owner]; P.x = F.x; P.y = F.y - 100; P.face = sgn(D.x - F.x) || P.face; },
  box(P) { const r = 120 + P.t * 9; return [P.x - r, P.y - 130, r * 2, 230]; },
  active(P) { return P.t >= 1 && P.t <= 7; },
};
// cratera da queda livre: anel rente que acerta dos dois lados
PROJ.bhCrater = {
  life: 12, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 40, stun: 22, bstun: 12, kb: [340, -520], stop: 7, h: 'low', fx: 'bhHeavy', sfx: 'bhFall', chip: 5, big: 1 },
  init(M, P, F, O, o) { P.x = F.x; P.y = 0; P.r0 = o.r || 110; P.face = sgn(O.x - F.x) || F.face; },
  step(M, P) { const D = M.fighters[1 - P.owner]; P.face = sgn(D.x - P.x) || P.face; },
  box(P) { const r = P.r0 + P.t * 12; return [P.x - r, -90, r * 2, 90]; },
};

// ---------- cinemática do supremo: Ponto Sem Retorno ----------
const BH_X_LEN = 320, BH_X_FINAL = 256;
const BH_X_DMG = [[104, 24], [140, 26], [176, 28], [212, 30]];
const BH_X_PER_MASS = 0.4, BH_X_MASS_MAX = 40, BH_X_END_MASS = 20;

CHAR_DEFS.holy.anims['cine.bhNoReturn'] = {
  k: [
    // abre a auréola: os braços se abrem devagar, a cabeça sobe
    [0, { p: 'bhXCall' }], [16, { p: 'bhXOpen' }, 'o'], [52, { p: 'bhXOpen', hd: -22 }, 'sine'],
    // chama: as mãos fecham em volta do núcleo e o oponente gira em volta dele
    [70, { p: 'bhXHold' }, 'o'], [100, { p: 'bhXSpin' }, 'sine'], [104, { p: 'bhXFold' }, 'o'], [118, { p: 'bhXHold' }, 'sine'],
    [136, { p: 'bhXSpin' }, 'sine'], [140, { p: 'bhXFold' }, 'o'], [154, { p: 'bhXHold' }, 'sine'],
    [172, { p: 'bhXSpin' }, 'sine'], [176, { p: 'bhXFold' }, 'o'], [190, { p: 'bhXHold' }, 'sine'],
    [208, { p: 'bhXSpin' }, 'sine'], [212, { p: 'bhXFold', ln: 44 }, 'o'],
    // cruzou o anel: tudo para; depois o estouro abre o corpo inteiro
    [228, { p: 'bhXFold', ln: 48, hd: 32 }, 'sine'], [252, { p: 'bhHawkW' }, 'sine'], [BH_X_FINAL, { p: 'bhHawk', gh: 1 }, 'snap'], [274, { p: 'bhHawk', gh: 0.3 }], [296, 'bhHawkEnd', 'o'], [320, 'ready', 'sine'],
  ],
  blend: 2,
};

// a espiral: a vítima gira em volta dele, cada volta mais perto e mais esticada (y negativo é para cima)
function bhXSpiralKeys(cx, f0, f1, face) {
  const out = [];
  for (let f = f0; f <= f1; f += 6) {
    const u = (f - f0) / (f1 - f0), th = u * 4 * TAU, r = lerp(260, 40, Ease.io(u));
    out.push([f, cx + face * Math.cos(th) * r, -150 + Math.sin(th) * r * 0.36 - (1 - u) * 20, 'l']);
  }
  return out;
}

CINE.bhNoReturn = {
  len: BH_X_LEN, aAnim: 'cine.bhNoReturn',
  vAnim: [[0, 'cineHit'], [30, 'bhSpag'], [60, 'bhSpiral'], [230, 'bhSpag'], [BH_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    bhInit(M, A, D);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const ax = clamp(A.x, -lim + 280, lim - 280), sx = ax + f * 260;
    // a Massa vira dano (0,4 por ponto, até 40) e ele termina com 20
    const mass = A.bhMass, extra = Math.min(BH_X_MASS_MAX, Math.round(mass * BH_X_PER_MASS));
    A.bhMass = BH_X_END_MASS; A.bhIdle = 0;
    if (extra > 0) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
    emit(M, 'bhXMass', A, { target: D.slot, mass, extra, ax, sx });
    return {
      a: [[0, A.x, 0], [12, ax, 0], [60, ax, -20, 'sine'], [228, ax, -30, 'sine'], [BH_X_FINAL, ax, 0, 'o'], [BH_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [30, sx, -40, 'o'], [60, sx, -110, 'sine'], ...bhXSpiralKeys(ax, 66, 222, f), [228, ax + f * 20, -150, 'i2'], [BH_X_FINAL - 1, ax + f * 30, -150, 'l']],
    };
  },
  events: [
    [2, 'bhXOpen'], [18, 'bhXHalo'], [40, 'bhXBend'], [60, 'bhXLift'],
    ...BH_X_DMG.map(([f]) => [f - 4, 'bhXSpiral']),
    ...BH_X_DMG.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'bhSpiral', sfx: 'bhSpag', big: 1 }]),
    [228, 'bhXCross'], [232, 'bhXSilence'], [252, 'bhXSpit'], [262, 'bhXGlow'], [300, 'bhXSettle'],
  ],
  final: { f: BH_X_FINAL, hit: { dmg: 152, stun: 44, kb: [260, -480], akb: [260, 1100], gb: true, stop: 20, h: 'high', fx: 'bhHawk', sfx: 'bhXSpit', big: 2 } },
  cam: [[0, 'mid', 1.05], [16, 'attacker', 1.25], [50, 'mid', 0.72], [100, 'mid', 0.82], [180, 'attacker', 1.0], [222, 'attacker', 1.4], [234, 'attacker', 1.5], [BH_X_FINAL, 'mid', 0.9], [286, 'mid', 0.75], [BH_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// brigão de perto: fecha distância, junta Massa quando o oponente está longe e parado, joga o jato só com Massa
// sobrando, espaguetifica quem fica no Horizonte, estoura a Radiação quando está cheio e encurralado, e guarda o
// supremo para quando a Massa rende dano
function bhAiHook(AI, M, F, O, dist) {
  if (F.bhRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), m = F.bhMass, inside = bhInside(F, O);
  if (F.meter >= 100 && m >= 50 && dist < 300 && R() < 0.06) return IN.SUPER;
  // quem está no Horizonte e perto: maré
  if (inside && m >= BH_COST_SPAG && dist < 200 && O.st !== 'attack' && R() < 0.15) return aiPress(AI, F, 'HD');
  // cheio e apertado: estoura
  if (m >= 70 && dist < 170 && R() < 0.05) return aiPress(AI, F, 'SB');
  // quem pula perto leva a erupção
  if (O.y < -90 && O.vy < 400 && dist < 230 && R() < 0.12) return aiPress(AI, F, 'SU');
  // oponente caído: a janela segura para juntar Massa (o mínimo da Acreção é 20 quadros)
  if (O.st === 'down' && m < 70 && R() < 0.25) {
    AI.plan = [{ bits: IN.SPECIAL | IN.DOWN, n: 26 }];
    return IN.SPECIAL | IN.DOWN;
  }
  // longe e sem pressa: junta Massa; com sobra, jato
  if (dist > 520 && m < 40 && O.st !== 'attack' && R() < 0.04) {
    AI.plan = [{ bits: IN.SPECIAL | IN.DOWN, n: 40 }];
    return IN.SPECIAL | IN.DOWN;
  }
  if (dist > 340 && m >= 30 && R() < 0.04) return aiPress(AI, F, 'SN');
  if (dist > 220 && dist < 420 && R() < 0.02) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.holy = {
  plan: 'poke', range: 110, keep: 110,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SF', 'SN'], mid: ['HF', 'SF', 'KF', 'LF'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB'], ['HD']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: bhAiHook,
};
