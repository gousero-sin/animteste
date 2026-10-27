// Golpes do Monge do Vento (dados) — base: estocadas e giros do bo, martelo, investida, tornado
// ascendente, chutes e a lâmina de vento. Os outros golpes ficam em wind-special.js (especiais,
// aéreos e supremo), wind-plus.js (direções e combo fluido) e wind-combos.js (sequências).
'use strict';

const WD_TIP = ['hF', 'tip'];       // da mão da frente à ponta do bastão
const WD_LINE = ['sh', 'eF', 'hF', 'tip']; // estocada que avança: do ombro à ponta (acerta colado)
const WD_BUTT = ['hB', 'butt'];     // da mão de trás à outra ponta
const WD_STAFF = ['butt', 'tip'];   // o bastão inteiro
const WD_LEG = ['kF', 'fF'];

Object.assign(CHAR_DEFS.wind.poses, {
  wSpinA: { hip: [0, -76], ln: 6, hd: -2, hF: [40, -4], fF: [42, 0], fB: [-40, 0], spear: 1, sa: 0, sg: 95, sb: 40, sbw: 0 },
  wSpinB: { hip: [8, -74], ln: 12, hd: -2, hF: [60, 0], fF: [50, 0], fB: [-44, 0], spear: 1, sa: 10, sg: 95, sb: 40, sbw: 0, glow: 0.6 },
  wLungeW: { hip: [-16, -70], ln: -6, hd: 2, hF: [-6, 16], fF: [36, 0], fB: [-50, 0], spear: 1, sa: -4, sg: 150, sb: 70, sbw: 1, glow: 0.6 },
  wLunge: { hip: [28, -60], ln: 32, hd: -8, hF: [86, 2], fF: [84, 0], fB: [-56, 0], spear: 1, sa: -2, sg: 82, sb: 20, sbw: 1, glow: 1 },
  wRiseW: { hip: [-4, -50], ln: 28, hd: 4, hF: [40, 30], fF: [42, 0], fB: [-42, 0], spear: 1, sa: 40, sg: 95, sb: 40, sbw: 0, glow: 0.6 },
  wRise2: { hip: [4, -90], ln: -6, hd: -16, hF: [28, -60], fF: [24, -8], fB: [-14, 0], spear: 1, sa: -90, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wKickW: { hip: [-8, -84], ln: -6, hd: 2, hF: [6, 10], fF: [34, -48], fB: [-12, 0], spear: 1, sa: -116, sg: 104, sb: 40, sbw: 1 },
  wSweepW: { hip: [-4, -56], ln: 24, hd: 0, hF: [30, 30], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 160, sg: 110, sb: 40, sbw: 1 },
  wSweep: { hip: [4, -42], ln: 36, hd: -10, hF: [56, 40], fF: [100, -4], fB: [-24, 0], spear: 1, sa: 6, sg: 70, sb: 20, sbw: 1 },
  wCast: { hip: [10, -72], ln: 14, hd: -4, hF: [70, -16], fF: [52, 0], fB: [-44, 0], spear: 1, sa: -14, sg: 60, sb: 20, sbw: 1, glow: 1 },
});

MOVES.wind = {
  // estocada rápida com a ponta da frente
  L1: {
    name: 'Estocada do Bambu', s: 6, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'wThrustW', 'o'], [6, { p: 'wThrust', gh: 0.4 }, 'snap'], [9, 'wThrust'], [14, { p: 'wThrust', hip: [6, -72] }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: WD_TIP, pad: 14, dmg: 36, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'wind', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  // o bastão gira na mão e a outra ponta sobe de baixo para cima
  L2: {
    name: 'Ponta Reversa', s: 7, a: 3, r: 13,
    anim: [[0, 'wThrust'], [4, { p: 'wButtW', gh: 0.3 }, 'o'], [7, { p: 'wButt', gh: 0.6 }, 'snap'], [10, 'wButt'], [17, { p: 'wButt', sa: 130, hip: [6, -74] }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    hits: [{ f: 7, n: 3, seg: WD_BUTT, pad: 18, dmg: 40, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'wind', sfx: 'K' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 18],
  },
  // giro inteiro do corpo com o bastão estendido
  L3: {
    name: 'Giro do Bambu', s: 8, a: 6, r: 16,
    anim: [[0, 'wButt'], [4, { p: 'wSpinA', turn: 0.3, sa: -40 }, 'o'], [8, { p: 'wSpinB', turn: 1, sa: 150, gh: 0.8 }, 'i2'], [12, { p: 'wSpinB', turn: 1.7, sa: 330, gh: 0.8 }], [14, { p: 'wSpinB', turn: 2, sa: 370, gh: 0.4 }, 'o'], [24, { p: 'ready', turn: 2, sa: 335, gh: 0 }, 'sine'], [30, { p: 'ready', turn: 2, sa: 335 }]],
    vel: [[0, 0], [5, 220], [12, 80], [14, 0]],
    hits: [{ f: 8, n: 6, seg: WD_STAFF, pad: 16, dmg: 52, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'mid', fx: 'windBig', sfx: 'H', big: 1 }],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // martelo: o bastão sobe por trás e desce com tudo (segure para carregar)
  H: {
    name: 'Martelo do Vento', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [6, { p: 'wOverW', glow: 0.5 }, 'o'], [10, { p: 'wOverW', hip: [-10, -86], glow: 1 }], [14, { p: 'wOver', gh: 0.8, glow: 1 }, 'snap'], [18, 'wOver'], [28, { p: 'wOver', hip: [8, -64], glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [14, 240], [17, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: WD_STAFF, pad: 18, dmg: 84, stun: 24, bstun: 17, kb: [360, 0], stop: 7, h: 'high', fx: 'windBig', sfx: 'H', g: 34, big: 1,
      ch: { dmg: 122, gbreak: true, kb: [620, -500], stop: 11, g: 100, big: 2, fx: 'windHuge' },
    }],
    ev: [[14, 'boSlam']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // investida: o corpo vira lança e o vento empurra junto (quica na parede)
  HF: {
    name: 'Lança de Vento', s: 13, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'wLungeW', glow: 0.8 }, 'o'], [13, { p: 'wLunge', gh: 1 }, 'snap'], [18, 'wLunge'], [28, { p: 'wLunge', hip: [18, -64], gh: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 860], [17, 520], [21, 0]],
    hits: [{ f: 13, n: 5, seg: WD_LINE, pad: 16, dmg: 84, stun: 26, bstun: 16, kb: [880, -150], stop: 8, wb: true, h: 'mid', fx: 'windBig', sfx: 'H', big: 1 }],
    ev: [[11, 'gustTrail']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // tornado ascendente: o bastão gira na vertical e levanta o oponente (pule para perseguir)
  HU: {
    name: 'Tornado Ascendente', s: 9, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'wRiseW', sa: 60 }, 'o'], [9, { p: 'wRise2', sa: -90, gh: 0.8 }, 'snap'], [12, { p: 'wRise2', sa: -270 }], [15, { p: 'wRise2', sa: -450, gh: 0.5 }], [26, { p: 'wFall', sa: -540, gh: 0 }, 'o'], [37, { p: 'ready', sa: -385 }, 'sine']],
    hits: [{ f: 9, n: 6, seg: WD_STAFF, pad: 18, dmg: 66, stun: 30, bstun: 14, kb: [70, -1180], stop: 7, h: 'mid', fx: 'windBig', sfx: 'H', big: 1, jp: 0 }],
    ev: [[9, 'twister']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  // chute frontal com o bastão erguido atrás, como cauda de garça
  K: {
    name: 'Chute de Vento', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'wKickW', 'o'], [8, { p: 'wKick', gh: 0.5 }, 'snap'], [12, 'wKick'], [26, 'ready', 'sine']],
    vel: [[0, 0], [6, 110], [9, 0]],
    hits: [{ f: 8, n: 4, seg: WD_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'wind', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  // rasteira: o bastão varre rente ao chão junto com a perna
  KD: {
    name: 'Varredura de Bambu', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'wSweepW', 'o'], [9, { p: 'wSweep', gh: 0.6 }, 'snap'], [14, 'wSweep'], [23, 'wSweepW', 'o'], [33, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: [WD_STAFF, WD_LEG], pad: 16, dmg: 56, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'wind', sfx: 'slash' }],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // lâmina de vento: o giro do bastão solta uma meia-lua de ar cortante
  SN: {
    name: 'Lâmina de Vento', s: 12, a: 2, r: 18, special: true,
    anim: [[0, 'ready'], [6, { p: 'wSwingW', glow: 0.8 }, 'o'], [12, { p: 'wSwing', gh: 0.8 }, 'snap'], [16, 'wSwing'], [30, 'ready', 'sine']],
    proj: [[12, 'windBlade']],
  },
};

// meia-lua de vento: atravessa a tela, empurra e corta
PROJ.windBlade = {
  life: 60, hits: 1, speed: 980, limit: 1,
  hit: { dmg: 46, stun: 20, bstun: 12, kb: [320, -80], stop: 5, h: 'mid', fx: 'wind', sfx: 'slash', chip: 6, g: 18 },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = F.y - 100; P.vx = F.face * this.speed; },
  box(P) { return [P.x - 40, P.y - 56, 80, 112]; },
};

AI_DATA.wind = {
  plan: 'poke', range: 210, keep: 280, poke: ['L1', 'L1', 'K', 'KD', 'HF'], far: ['SN'], mid: ['SN', 'HF', 'SF'], approach: ['SF', 'HF'],
  antiAir: ['HU', 'SU', 'LU'], reflect: 'SD',
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SF'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
