// Golpes do Carcereiro do Inferno (dados) — base: o gancho açoita reto, a bola de ferro sobe curta,
// as duas correntes cruzam em X, a bola desce do alto (segure para carregar), o chicote estica até o
// fim da corrente e a bola sobe levantando o oponente; bota pesada e a rasteira com a corrente. O
// gancho infernal prende o oponente no grilhão. Os outros golpes ficam em infernal-special.js
// (especiais, aéreos e supremo), infernal-plus.js (direções e combo fluido) e infernal-combos.js
// (sequências).
'use strict';

const IF_HOOK = ['sh', 'eF', 'hF', 'hook'];   // do ombro ao gancho (acerta mesmo colado)
const IF_HOOKC = ['hF', 'hook'];              // só a corrente do gancho
const IF_BALL = ['sh', 'eB', 'hB', 'ball'];   // do ombro à bola de ferro
const IF_BALLC = ['hB', 'ball'];              // só a corrente da bola
const IF_LEG = ['kF', 'fF'];
const IF_BIND = 180;                          // quadros presos no grilhão (3 s)
const IF_HOOK_OUT = 11;                       // quadros que o gancho infernal voa antes de voltar (~360 de alcance)

MOVES.infernal = {
  // açoite: o gancho sobe atrás da cabeça e estala reto à frente
  L1: {
    name: 'Açoite', s: 6, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'jLashW', 'o'], [6, { p: 'jLash', gh: 0.4 }, 'snap'], [9, 'jLash'], [14, { p: 'jLash', hF: [52, 14], cl: 112, ca: 36 }, 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IF_HOOK, pad: 14, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'hellChain', sfx: 'chainHit' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  // a bola de ferro vem de baixo, curta, na altura do peito
  L2: {
    name: 'Bola Curta', s: 7, a: 3, r: 13,
    anim: [[0, 'jLash'], [4, { p: 'jBallW', gh: 0.3 }, 'o'], [7, { p: 'jBall', gh: 0.6 }, 'snap'], [10, 'jBall'], [17, { p: 'jBall', hB: [42, 8], bl: 84, ba: 44 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [4, 150], [8, 0]],
    hits: [{ f: 7, n: 3, seg: IF_BALL, pad: 18, dmg: 40, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'hell', sfx: 'K' }],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 18],
  },
  // laço duplo: gancho e bola cruzam à frente em X
  L3: {
    name: 'Laço Duplo', s: 8, a: 5, r: 16,
    anim: [[0, 'jBall'], [4, { p: 'jCrossW', gh: 0.3 }, 'o'], [8, { p: 'jCross', gh: 0.8 }, 'snap'], [13, { p: 'jCross', gh: 0.3 }], [20, { p: 'jCross', cl: 92, ca: 62, bl: 74, ba: 52, glow: 0.2 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 60], [12, 0]],
    hits: [{ f: 8, n: 5, seg: [IF_HOOK, IF_BALL], pad: 16, dmg: 50, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'mid', fx: 'hellBig', sfx: 'H', big: 1 }],
    ev: [[6, 'chainTrail']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // a bola de ferro sobe atrás da cabeça e desce cravada no chão (segure para carregar)
  H: {
    name: 'Bola de Ferro', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [6, { p: 'jSlamW', glow: 0.5 }, 'o'], [10, { p: 'jSlamW', hip: [-10, -88], glow: 1 }], [14, { p: 'jSlam', gh: 0.8 }, 'snap'], [18, 'jSlam'], [28, { p: 'jSlam', hip: [8, -64], glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [14, 200], [17, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: IF_BALL, pad: 20, dmg: 84, stun: 24, bstun: 17, kb: [360, 0], stop: 7, h: 'high', fx: 'hellBig', sfx: 'H', g: 34, big: 1,
      ch: { dmg: 120, gbreak: true, kb: [600, -500], stop: 11, g: 100, big: 2, fx: 'hellHuge' },
    }],
    ev: [[14, 'ballQuake']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // chicote infernal: um passo longo e o gancho estica até o fim da corrente (quica na parede)
  HF: {
    name: 'Chicote Infernal', s: 13, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'jWhipW', glow: 0.8 }, 'o'], [13, { p: 'jWhip', gh: 1 }, 'snap'], [18, 'jWhip'], [28, { p: 'jWhip', hip: [18, -64], cl: 160, ca: 40, gh: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 700], [17, 380], [21, 0]],
    hits: [{ f: 13, n: 5, seg: IF_HOOK, pad: 16, dmg: 80, stun: 26, bstun: 16, kb: [860, -150], stop: 8, wb: true, h: 'mid', fx: 'hellBig', sfx: 'H', big: 1 }],
    ev: [[11, 'chainTrail']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // a bola de ferro sai rente ao chão e sobe por cima da cabeça, levantando o oponente (pule para perseguir)
  HU: {
    name: 'Bola Ascendente', s: 9, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'jRiseW', glow: 0.6 }, 'o'], [9, { p: 'jRise2', hip: [8, -80], hB: [56, -10], ba: -10, gh: 0.8 }, 'snap'], [12, { p: 'jRise2', ba: -50, gh: 0.8 }], [15, { p: 'jRise2', gh: 0.4 }], [26, { p: 'jFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    hits: [{ f: 9, n: 6, seg: IF_BALL, pad: 18, dmg: 64, stun: 30, bstun: 14, kb: [70, -1180], stop: 7, h: 'mid', fx: 'hellBig', sfx: 'H', big: 1, jp: 0 }],
    ev: [[9, 'fireRise']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  // chute frontal com a bota pesada
  K: {
    name: 'Bota do Carcereiro', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'jKickW', 'o'], [8, { p: 'jKick', gh: 0.5 }, 'snap'], [12, 'jKick'], [27, 'ready', 'sine']],
    vel: [[0, 0], [6, 100], [9, 0]],
    hits: [{ f: 8, n: 4, seg: IF_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'hell', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  // rasteira: a perna e a corrente do gancho varrem rente ao chão
  KD: {
    name: 'Rasteira de Brasa', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'jSweepW', 'o'], [9, { p: 'jSweep', gh: 0.6 }, 'snap'], [14, 'jSweep'], [23, 'jSweepW', 'o'], [33, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: [IF_HOOKC, IF_LEG], pad: 16, dmg: 56, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'hell', sfx: 'slash' }],
    ev: [[9, 'emberSweep']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // gancho infernal: o gancho voa preso à corrente; se fisgar, arrasta o oponente e o prende no grilhão
  SN: {
    name: 'Gancho Infernal', s: 12, a: 2, r: 25, special: true,
    desc: 'Lança o gancho longe; se fisgar, arrasta o oponente e o prende no grilhão.',
    anim: [[0, 'ready'], [6, { p: 'jThrowW', gh: 0.3 }, 'o'], [12, { p: 'jThrow', gh: 0.8 }, 'snap'], [16, 'jThrow'], [27, { p: 'jThrow', hF: [44, 8] }, 'o'], [39, 'ready', 'sine']],
    proj: [[12, 'hellHook']],
    ev: [[6, 'hookSpin']],
    // fisgou: puxa de novo com o ← especial antes que o oponente se recupere
    cancel: ['SB', 'X'], cw: [12, 34],
  },
};

// gancho infernal: voa reto preso à corrente e volta para a mão; se fisgar, arrasta e prende no grilhão
PROJ.hellHook = {
  life: 30, hits: 1, noReflect: true,
  hit: { dmg: 32, stun: 34, bstun: 12, kb: [0, 0], pullTo: 120, stop: 6, h: 'mid', fx: 'hellChain', sfx: 'chainHit', chip: 3, g: 10, bind: IF_BIND },
  init(M, P, F) { P.x = F.x + F.face * 70; P.y = F.y - 118; P.vx = F.face * 1600; },
  step(M, P) {
    if (P.t <= IF_HOOK_OUT) { P.x += P.vx * DT; return; }
    // errou: o gancho volta chacoalhando para a mão
    const F = M.fighters[P.owner];
    P.vx = 0;
    P.x += (F.x + F.face * 40 - P.x) * 0.32;
    P.y += (F.y - 116 - P.y) * 0.32;
    if (Math.abs(P.x - F.x - F.face * 40) < 24) killProj(M, P, 'back');
  },
  active(P) { return P.t <= IF_HOOK_OUT; },
  box(P) { return [P.x - 26, P.y - 34, 52, 68]; },
};

AI_DATA.infernal = {
  plan: 'poke', range: 200, keep: 280, poke: ['L1', 'K', 'KD', 'HF'], far: ['SN'], mid: ['SN', 'HF'], approach: ['HF'],
  antiAir: ['HU', 'LU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
