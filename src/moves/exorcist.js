// Golpes do Monge Exorcista (dados) — base: o shakujō estoca com as argolas, bate com a ponteira,
// gira, desce como martelo sagrado e sobe numa coluna de luz; chutes de peregrino e o talismã de
// selamento (o oponente fica sem especiais nem supremo por um tempo). A mecânica (selar, expulsar,
// aprisionar) está em exorcist-spirit.js. Os outros golpes ficam em exorcist-special.js (especiais,
// aéreos e supremo), exorcist-plus.js (direções e combo fluido) e exorcist-combos.js (sequências).
'use strict';

const EX_TIP = ['hF', 'tip'];          // da mão da frente às argolas
const EX_BUTT = ['hB', 'butt'];        // da mão de trás à ponteira de metal
const EX_STAFF = ['butt', 'tip'];      // o bastão inteiro
const EX_LINE = ['sh', 'eF', 'hF', 'tip']; // estocada que avança: do ombro às argolas (acerta colado)
const EX_LEG = ['kF', 'fF'];
const EX_SEAL = 210;                   // quadros de selo de um talismã (3,5 s)

MOVES.exorcist = {
  // estocada com a ponta das argolas
  L1: {
    name: 'Golpe das Argolas', s: 6, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'eJabW', 'o'], [6, { p: 'eJab', gh: 0.4 }, 'snap'], [9, 'eJab'], [14, { p: 'eJab', hip: [6, -74] }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [4, 190], [7, 0]],
    hits: [{ f: 6, n: 3, seg: EX_LINE, pad: 14, dmg: 36, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'holy', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  // o bastão gira na mão e a ponteira de metal sobe por baixo
  L2: {
    name: 'Ponteira Reversa', s: 7, a: 3, r: 13,
    anim: [[0, 'eJab'], [4, { p: 'eButtW', gh: 0.3 }, 'o'], [7, { p: 'eButt', gh: 0.6 }, 'snap'], [10, 'eButt'], [17, { p: 'eButt', sa: 130, hip: [6, -74] }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 7, n: 3, seg: EX_BUTT, pad: 18, dmg: 40, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'holy', sfx: 'K' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 18],
  },
  // giro do corpo inteiro com o bastão aberto: as argolas tilintam em volta
  L3: {
    name: 'Giro do Peregrino', s: 8, a: 6, r: 16,
    anim: [[0, 'eButt'], [4, { p: 'eSwingW', turn: 0.3 }, 'o'], [8, { p: 'eSwing', turn: 1, sa: 150, gh: 0.8 }, 'i2'], [12, { p: 'eSwing', turn: 1.7, sa: 330, gh: 0.8 }], [14, { p: 'eSwing', turn: 2, sa: 372, gh: 0.4 }, 'o'], [24, { p: 'ready', turn: 2, sa: 270, gh: 0 }, 'sine'], [30, { p: 'ready', turn: 2, sa: 270 }]],
    vel: [[0, 0], [5, 200], [12, 80], [14, 0]],
    hits: [{ f: 8, n: 6, seg: EX_STAFF, pad: 16, dmg: 52, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'mid', fx: 'holyBig', sfx: 'H', big: 1, expel: true }],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // martelo sagrado: o bastão desce brilhando e o chão responde com um anel de luz (segure para carregar)
  H: {
    name: 'Martelo Sagrado', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [6, { p: 'eOverW', glow: 0.5 }, 'o'], [10, { p: 'eOverW', hip: [-10, -88], glow: 1 }], [14, { p: 'eOver', gh: 0.8 }, 'snap'], [18, 'eOver'], [28, { p: 'eOver', hip: [8, -64], glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [14, 220], [17, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: EX_STAFF, pad: 18, dmg: 84, stun: 24, bstun: 17, kb: [360, 0], stop: 7, h: 'high', fx: 'holyBig', sfx: 'H', g: 34, big: 1,
      ch: { dmg: 120, gbreak: true, kb: [600, -500], stop: 11, g: 100, big: 2, fx: 'holyHuge', seal: 120 },
    }],
    ev: [[14, 'ringSlam']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // investida do sutra: o monge vira uma lança de luz (quica na parede)
  HF: {
    name: 'Investida do Sutra', s: 13, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'eLungeW', glow: 0.8 }, 'o'], [13, { p: 'eLunge', gh: 1 }, 'snap'], [18, 'eLunge'], [28, { p: 'eLunge', hip: [18, -64], gh: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 840], [17, 500], [21, 0]],
    hits: [{ f: 13, n: 5, seg: EX_LINE, pad: 16, dmg: 84, stun: 26, bstun: 16, kb: [860, -150], stop: 8, wb: true, h: 'mid', fx: 'holyBig', sfx: 'H', big: 1 }],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // coluna de luz: o bastão sobe de baixo para cima e levanta o oponente (pule para perseguir)
  HU: {
    name: 'Coluna de Luz', s: 9, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'eRiseW', glow: 0.6 }, 'o'], [9, { p: 'eRise', hip: [8, -80], hF: [56, -8], sa: -8, gh: 0.8 }, 'snap'], [12, { p: 'eRise', sa: -50, gh: 0.8 }], [15, { p: 'eRise', gh: 0.4 }], [26, { p: 'eFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    hits: [{ f: 9, n: 6, seg: EX_STAFF, pad: 18, dmg: 66, stun: 30, bstun: 14, kb: [70, -1180], stop: 7, h: 'mid', fx: 'holyBig', sfx: 'H', big: 1, jp: 0 }],
    ev: [[9, 'lightPillar']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  // chute frontal com o bastão em pé na mão, sem soltar o selo da outra
  K: {
    name: 'Chute do Peregrino', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'eKickW', 'o'], [8, { p: 'eKick', gh: 0.5 }, 'snap'], [12, 'eKick'], [26, 'ready', 'sine']],
    vel: [[0, 0], [6, 100], [9, 0]],
    hits: [{ f: 8, n: 4, seg: EX_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'holy', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  // varredura: o bastão passa rente ao chão junto com a perna
  KD: {
    name: 'Varredura do Bastão', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'eSweepW', 'o'], [9, { p: 'eSweep', gh: 0.6 }, 'snap'], [14, 'eSweep'], [23, 'eSweepW', 'o'], [33, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: [EX_STAFF, EX_LEG], pad: 16, dmg: 56, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'holy', sfx: 'slash' }],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // talismã de selamento: o papel voa reto e, se acertar, sela o oponente (sem especiais nem supremo); com uma
  // argola saem três papéis em leque
  SN: {
    name: 'Talismã de Selamento', s: 11, a: 2, r: 18, special: true,
    desc: 'Papel reto que sela por 3,5 s: sem especiais nem supremo. Pega a alma solta.',
    script(M, F, O, f) {
      if (f === 11 && exBoosted(F, 'SN')) { spawnProjectile(M, F, O, 'ofudaSide', { k: -1 }); spawnProjectile(M, F, O, 'ofudaSide', { k: 1 }); }
    },
    anim: [[0, 'ready'], [5, { p: 'eCastW', glow: 0.6 }, 'o'], [11, { p: 'eCast', gh: 0.6 }, 'snap'], [15, 'eCast'], [29, 'ready', 'sine']],
    proj: [[11, 'ofuda']],
  },
};

// talismã de papel (ofuda): voa reto girando de leve; no acerto sela o oponente
PROJ.ofuda = {
  life: 52, hits: 1, limit: 1,
  hit: { dmg: 30, stun: 22, bstun: 12, kb: [180, 0], stop: 6, h: 'mid', fx: 'holy', sfx: 'paper', chip: 4, g: 10, seal: EX_SEAL },
  init(M, P, F) { P.x = F.x + F.face * 76; P.y = F.y - 124; P.vx = F.face * 1040; },
  box(P) { return [P.x - 24, P.y - 32, 48, 64]; },
};

// os dois papéis a mais do talismã reforçado: um sobe e o outro desce um pouco
PROJ.ofudaSide = {
  life: 46, hits: 1,
  hit: { dmg: 22, stun: 20, bstun: 10, kb: [170, 0], stop: 5, h: 'mid', fx: 'holy', sfx: 'paper', chip: 3, g: 8, seal: EX_SEAL },
  init(M, P, F, O, o) { P.x = F.x + F.face * 76; P.y = F.y - 124; P.vx = F.face * 980; P.vy = (o.k || 0) * 190; },
  step(M, P) { P.x += P.vx * DT; P.y = Math.min(P.y + P.vy * DT, -30); },
  box(P) { return [P.x - 24, P.y - 32, 48, 64]; },
};

AI_DATA.exorcist = {
  aiHook: exAiHook, plan: 'zoner', range: 190, keep: 300, poke: ['L1', 'K', 'KD'], far: ['SN'], mid: ['SN', 'HF'], approach: ['HF'],
  antiAir: ['HU', 'SU', 'LU'], reflect: 'SD',
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
