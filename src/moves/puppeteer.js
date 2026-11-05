// Golpes do Mestre das Marionetes (dados) — base: o boneco soca curto num puxão de fio, roda numa
// pirueta, abre em estrela de madeira, desce do alto como um martelo (segure para carregar), voa
// reto até o fim dos fios e sobe levantando o oponente; o titereiro mesmo só chuta (curto) e manda o
// boneco varrer o chão. A marionete lançada é um projétil preso aos fios que volta para a mão.
// Os outros golpes ficam em puppeteer-special.js (especiais, aéreos e supremo), puppeteer-plus.js
// (direções e combo fluido) e puppeteer-combos.js (sequências).
'use strict';

const PP_DOLL = ['hF', 'puppet'];              // os fios esticados da mão até o boneco
const PP_REACH = ['sh', 'hF', 'puppet'];       // do ombro ao boneco (acerta mesmo colado)
const PP_LEG = ['kF', 'fF'];
const PP_HEEL = ['kB', 'fB'];
const PP_THROW_OUT = 11;                       // quadros que a marionete lançada voa antes de voltar (~330 de alcance)

MOVES.puppeteer = {
  // puxão de fio: o pulso estala a cruz e o boneco soca curto à frente
  L1: {
    name: 'Puxão de Fio', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'ppJabW', 'o'], [5, { p: 'ppJab', gh: 0.4 }, 'snap'], [8, 'ppJab'], [13, { p: 'ppJab', hF: [36, -14], pl: 70, pa: 40, aux: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PP_DOLL, pad: 24, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // pirueta: a cruz gira no pulso e o boneco roda de braços abertos na altura do peito
  L2: {
    name: 'Pirueta', s: 6, a: 4, r: 12,
    anim: [[0, 'ppJab'], [3, { p: 'ppTwirlW', gh: 0.3 }, 'o'], [6, { p: 'ppTwirl', gh: 0.6 }, 'snap'], [10, { p: 'ppTwirl', pa: -14 }], [15, { p: 'ppTwirl', hF: [34, -16], pl: 72, pa: 50, aux: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PP_DOLL, pad: 26, dmg: 38, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[6, 'ppTwirl']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // estrela de madeira: giro completo do boneco, de braços e pernas abertos, bem longe da mão
  L3: {
    name: 'Estrela de Madeira', s: 8, a: 5, r: 16,
    anim: [[0, 'ppTwirl'], [4, { p: 'ppStarW', gh: 0.3 }, 'o'], [8, { p: 'ppStar', gh: 0.8 }, 'snap'], [13, { p: 'ppStar', pa: -26, gh: 0.3 }], [20, { p: 'ppStar', hF: [36, -18], pl: 80, pa: 50, aux: 0, glow: 0.1 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 60], [12, 0]],
    hits: [{ f: 8, n: 5, seg: PP_DOLL, pad: 28, dmg: 50, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    ev: [[6, 'ppTrail']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // marionete martelo: a cruz sobe acima da cabeça, o boneco vai ao alto e desce cravando (segure para carregar)
  H: {
    name: 'Marionete Martelo', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [6, 'ppHammerW', 'o'], [10, 'ppHammerUp'], [14, { p: 'ppHammer', gh: 0.8 }, 'snap'], [18, 'ppHammer'], [28, { p: 'ppHammer', hip: [8, -70], pl: 90, aux: 0, glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [14, 200], [17, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: PP_DOLL, pad: 26, dmg: 84, stun: 24, bstun: 17, kb: [360, 0], stop: 7, h: 'high', fx: 'puppetBig', sfx: 'woodHit', g: 34, big: 1,
      ch: { dmg: 120, gbreak: true, kb: [600, -500], stop: 11, g: 100, big: 2, fx: 'puppetHuge' },
    }],
    ev: [[14, 'ppStageQuake']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // investida da marionete: passo longo e o boneco voa reto até o fim dos fios (quica na parede)
  HF: {
    name: 'Investida da Marionete', s: 12, a: 5, r: 22,
    anim: [[0, 'ready'], [7, { p: 'ppChargeW', glow: 0.6 }, 'o'], [12, { p: 'ppCharge', gh: 1 }, 'snap'], [17, 'ppCharge'], [27, { p: 'ppCharge', hip: [18, -70], pl: 140, pa: 30, aux: 0, gh: 0, glow: 0.2 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [10, 680], [16, 360], [20, 0]],
    hits: [{ f: 12, n: 5, seg: PP_REACH, pad: 24, dmg: 78, stun: 26, bstun: 16, kb: [860, -150], stop: 8, wb: true, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    ev: [[10, 'ppTrail']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // ascensão da marionete: o boneco sobe em arco pela frente e leva o oponente ao alto (pule para perseguir)
  HU: {
    name: 'Ascensão da Marionete', s: 9, a: 6, r: 22,
    anim: [[0, 'ready'], [5, 'ppRiseW', 'o'], [9, { p: 'ppRise1', gh: 0.8 }, 'snap'], [12, { p: 'ppRise2', pa: -40, pl: 170, gh: 0.8 }], [15, { p: 'ppRise2', gh: 0.5 }], [26, { p: 'ppFall', gh: 0, glow: 0 }, 'o'], [37, 'ready', 'sine']],
    hits: [{ f: 9, n: 6, seg: PP_DOLL, pad: 26, dmg: 64, stun: 30, bstun: 14, kb: [70, -1180], stop: 7, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1, jp: 0 }],
    ev: [[9, 'ppRiseThreads']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  // chute do titereiro: o próprio, um chute lateral curto com a casaca aberta
  K: {
    name: 'Chute do Titereiro', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'ppKickW', 'o'], [7, { p: 'ppKick', gh: 0.5 }, 'snap'], [11, 'ppKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 52, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // rasteira de fio: agachado, o boneco varre rente ao chão enquanto a perna acompanha
  KD: {
    name: 'Rasteira de Fio', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'ppSweepW', 'o'], [8, { p: 'ppSweep', gh: 0.6 }, 'snap'], [13, { p: 'ppSweep', pa: 18, pl: 180 }], [22, { p: 'ppSweepW', pl: 70, pa: 100, aux: 0 }, 'o'], [31, 'ready', 'sine']],
    hits: [{ f: 8, n: 5, seg: [PP_DOLL, PP_LEG], pad: 16, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'puppet', sfx: 'wood' }],
    ev: [[8, 'ppSweepDust']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  // marionete lançada: o boneco voa preso aos fios e volta para a mão
  SN: {
    name: 'Marionete Lançada', s: 11, a: 2, r: 24, special: true,
    anim: [[0, 'ready'], [5, { p: 'ppThrowW', gh: 0.3 }, 'o'], [11, { p: 'ppThrow', gh: 0.8 }, 'snap'], [15, 'ppThrow'], [26, { p: 'ppThrow', hF: [40, -4] }, 'o'], [37, 'ready', 'sine']],
    proj: [[11, 'puppetThrow']],
    ev: [[5, 'ppCrossSnap']],
    cancel: ['SB', 'X'], cw: [11, 32],
  },
};

// marionete lançada: voa reta presa aos fios e volta chacoalhando para a mão (acertando, volta na hora:
// um acerto só, as "vidas" extras só impedem que ela suma no contato)
PROJ.puppetThrow = {
  life: 32, hits: 2, rehit: 60, noReflect: true,
  hit: { dmg: 36, stun: 28, bstun: 12, kb: [90, 0], stop: 6, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', chip: 3, g: 12 },
  init(M, P, F) { P.x = F.x + F.face * 64; P.y = F.y - 118; P.vx = F.face * 1500; },
  onContact(M, P) { P.t = Math.max(P.t, PP_THROW_OUT + 1); },
  step(M, P) {
    if (P.t <= PP_THROW_OUT) { P.x += P.vx * DT; P.y -= 60 * DT; return; }
    // errou (ou acertou): os fios recolhem o boneco para a mão
    const F = M.fighters[P.owner];
    P.vx = 0;
    P.x += (F.x + F.face * 40 - P.x) * 0.3;
    P.y += (F.y - 116 - P.y) * 0.3;
    if (Math.abs(P.x - F.x - F.face * 40) < 24) killProj(M, P, 'back');
  },
  active(P) { return P.t <= PP_THROW_OUT; },
  box(P) { return [P.x - 30, P.y - 32, 60, 64]; },
};

AI_DATA.puppeteer = {
  plan: 'zoner', range: 300, keep: 360, poke: ['HF', 'L1', 'LF', 'KD', 'SN'], far: ['SN', 'SD'], mid: ['HF', 'SN', 'SD'], approach: ['HF'], wall: 'SB',
  antiAir: ['SU', 'HU', 'LU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
