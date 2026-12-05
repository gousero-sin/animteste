// Punhos de Lava — golpes por direção, aéreos de ↓ e o combo neutro. A escolha do braço está nos comandos: os leves
// são quase todos do punho DA FRENTE (jabear mantém a frente em brasa enquanto o de trás encrosta).
//   → leve   Jab que Empurra       um passo e o punho da frente, reto
//   ↑ leve   Gancho Curto          o da frente sobe curto por baixo do queixo: lança pouco
//   ↓ leve   Murro Rasteiro        o da frente rente ao chão, no peito do pé
//   ← leve   Cotovelo de Volta     o cotovelo gira para trás: pega quem está atrás
//   → chute  Pisão de Frente       a sola no peito, empurra
//   ↑ chute  Joelho que Sobe       o joelho lança
//   ← chute  Patada de Trás        meia-volta e o calcanhar de trás
//   no ar ↓  Martelinho · Malho do Céu (os dois punhos, o pouso faz jorrar) · Pisão de Cratera (diagonal, jorro no pouso)
//   LC       Pedreira              quatro socos curtos plantados e os dois punhos no esterno: a crosta estoura em anel
'use strict';

Object.assign(BRS_DEF.poses, brsPoses({
  brsRasteiro: { hip: [18, -44], ln: 50, hd: 10, hF: [50, 42], hB: [0, 40], fF: [66, 0], fB: [-42, 0], glow: 0.5 },
  // cotovelo de volta: gira o tronco, o cotovelo de trás varre
  brsCotoveloW: { hip: [-4, -68], ln: 8, hd: 6, hF: [30, 24], hB: [26, -6], fF: [48, 0], fB: [-54, 0] },
  brsCotovelo: { hip: [0, -68], ln: 10, hd: 0, hF: [40, 26], hB: [-30, -14], fF: [48, 0], fB: [-54, 0], glow: 0.3 },
  // pisão de frente: a sola no peito, o tronco para trás de contrapeso
  brsPisaoFW: { hip: [-8, -80], ln: -6, hd: 10, hF: [40, 14], hB: [-8, 30], fF: [30, -46], fB: [-14, 0] },
  brsPisaoF: { hip: [2, -84], ln: -18, hd: 8, hF: [40, 10], hB: [-20, 20], fF: [88, -50], fB: [-6, 0], glow: 0.2 },
  // joelho que sobe: o corpo todo vai junto
  brsJoelhoSobe: { hip: [8, -92], ln: -10, hd: -10, hF: [40, -10], hB: [24, 0], fF: [38, -66], fB: [-6, 0] },
  // patada de trás (de costas sob turn 1: o calcanhar de trás vai no rival)
  brsPatadaW: { hip: [-4, -80], ln: 20, hd: 4, hF: [24, 20], hB: [-30, 10], fF: [30, 0], fB: [-20, -30] },
  brsPatada: { hip: [6, -82], ln: 40, hd: 14, hF: [20, 30], hB: [-4, 34], fF: [26, 0], fB: [-96, -60], glow: 0.2 },
  // no ar ↓: martelinho de cima; malho do céu com os dois punhos
  brsArMartelo: { hip: [0, -88], ln: 36, hd: 14, hF: [40, 44], hB: [16, 30], fF: [20, -40], fB: [-18, -20], glow: 0.6 },
  brsArPisao: { hip: [0, -90], ln: -12, hd: 6, hF: [16, -6], hB: [-30, -4], fF: [56, -6], fB: [-14, -40] },
  // pedreira (LC): os socos curtos no tronco e os dois punhos subindo no esterno
  brsCurtoF: { hip: [6, -62], ln: 20, hd: 10, hF: [52, 10], hB: [16, 30], fF: [52, 0], fB: [-56, 0], glow: 0.5 },
  brsCurtoT: { hip: [6, -62], ln: 22, hd: 10, hF: [16, 24], hB: [52, 14], fF: [52, 0], fB: [-56, 0], glow: 0.5 },
  brsEsterno: { hip: [8, -72], ln: 4, hd: -10, hF: [44, -26], hB: [40, -20], fF: [52, 0], fB: [-52, 0], glow: 1 },
}));

Object.assign(MOVES.lava, {
  LF: {
    name: 'Jab que Empurra', s: 8, a: 3, r: 14,
    anim: [[0, 'ready'], [4, { p: 'brsJabW', hip: [-4, -66] }, 'o'], [8, { p: 'brsJab', hip: [14, -64], ln: 26, hF: [60, 0], gh: 0.4 }, 'snap'], [11, { p: 'brsJab', hip: [14, -64], ln: 26, hF: [60, 0] }],
      [16, { p: 'brsJab', hip: [6, -66], ln: 18, hF: [44, 10], gh: 0, glow: 0.2 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [8, 320], [10, 0]],
    hits: [{ f: 8, n: 3, seg: BRS_PUNHO_F, pad: 24, dmg: 36, stun: 19, bstun: 11, kb: [260, 0], stop: 5, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 0 }],
    ev: [[2, 'brsPassoFx']],
  },
  LU: {
    name: 'Gancho Curto', s: 7, a: 4, r: 16,
    anim: [[0, 'ready'], [4, { p: 'brsGanchoW', hip: [-6, -58], ln: 24 }, 'o'], [7, { p: 'brsGanchoM', gh: 0.5 }, 'snap'], [11, { p: 'brsGanchoM', hF: [48, -36] }], [17, { p: 'brsGanchoM', hF: [40, -10], gh: 0, glow: 0.2 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [8, 0]],
    hits: [{ f: 7, n: 4, seg: BRS_PUNHO_F, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [50, -560], akb: [50, -640], stop: 4, h: 'high', fx: 'brsGanchoHit', sfx: 'brsKnuckle', brsArm: 0 }],
  },
  LD: {
    name: 'Murro Rasteiro', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [4, { p: 'brsGanchoW', hip: [-8, -52] }, 'o'], [7, { p: 'brsRasteiro', gh: 0.4 }, 'snap'], [10, 'brsRasteiro'], [16, { p: 'brsGanchoW', gh: 0, glow: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [8, 0]],
    hits: [{ f: 7, n: 3, seg: BRS_PUNHO_F, pad: 24, dmg: 30, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 0 }],
    ev: [[7, 'brsRasteiroFx']],
  },
  // o cotovelo não tem braço de punho (não quebra); a caixa pega dos dois lados
  LB: {
    name: 'Cotovelo de Volta', s: 9, a: 4, r: 15,
    anim: [[0, 'ready'], [5, { p: 'brsCotoveloW', turn: 0.3 }, 'o'], [9, { p: 'brsCotovelo', turn: 0.8, gh: 0.5 }, 'snap'], [13, { p: 'brsCotovelo', turn: 0.9 }], [20, { p: 'brsCotoveloW', turn: 0.2, gh: 0 }, 'o'], [28, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 120], [9, 0]],
    hits: [{ f: 9, n: 4, box: [-80, -150, 175, 120], dmg: 38, stun: 20, bstun: 12, kb: [300, 0], stop: 5, h: 'mid', fx: 'brsPedraHit', sfx: 'brsKnuckle' }],
    ev: [[9, 'brsVarridaFx']],
  },
  KF: {
    name: 'Pisão de Frente', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [5, 'brsPisaoFW', 'o'], [10, { p: 'brsPisaoF', gh: 0.5 }, 'snap'], [15, 'brsPisaoF'], [23, { p: 'brsPisaoFW', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [4, 380], [10, 80], [12, 0]],
    hits: [{ f: 10, n: 5, seg: BRS_PERNA_F, pad: 26, dmg: 46, stun: 20, bstun: 13, kb: [420, 0], stop: 6, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep', big: 1 }],
  },
  KU: {
    name: 'Joelho que Sobe', s: 9, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'brsJoelhoW', hip: [-4, -62] }, 'o'], [9, { p: 'brsJoelhoSobe', gh: 0.6 }, 'snap'], [14, { p: 'brsJoelhoSobe', hip: [8, -94] }], [23, { p: 'brsJoelhoW', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: ['hip', 'kF'], pad: 28, dmg: 44, stun: 28, bstun: 14, kb: [60, -1020], akb: [60, -980], stop: 6, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep', big: 1 }],
    jc: true, cw: [9, 26],
  },
  KB: {
    name: 'Patada de Trás', s: 10, a: 5, r: 20,
    anim: [[0, 'ready'], [5, { p: 'brsPatadaW', turn: 0.5 }, 'i2'], [10, { p: 'brsPatada', turn: 1, gh: 0.6 }, 'snap'], [15, { p: 'brsPatada', turn: 1.1, gh: 0.3 }], [22, { p: 'ready', turn: 2, gh: 0 }, 'o'], [35, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: BRS_PERNA_T, pad: 26, dmg: 48, stun: 24, bstun: 15, kb: [380, 0], stop: 6, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep', big: 1 }],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Martelinho', s: 7, a: 4, r: 11, air: true, landLag: 7,
    anim: [[0, 'brsFall'], [4, { p: 'brsArBigornaW', hF: [24, -30] }, 'o'], [7, { p: 'brsArMartelo', gh: 0.4 }, 'snap'], [11, 'brsArMartelo'], [22, { p: 'brsFall', gh: 0 }, 'sine']],
    hits: [{ f: 7, n: 4, seg: BRS_ANTE_F, pad: 24, dmg: 36, stun: 18, kb: [160, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 0 }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [7, 18],
  },
  JHD: {
    name: 'Malho do Céu', s: 10, a: 14, r: 12, air: true, landEnds: true, landLag: 13,
    anim: [[0, 'brsFall'], [5, { p: 'brsArBigornaW', hF: [24, -50], hB: [12, -54] }, 'o'], [10, { p: 'brsArQueda', gh: 0.5 }, 'snap'], [24, { p: 'brsArQueda', gh: 0.4 }], [36, { p: 'brsFall', gh: 0 }, 'sine']],
    impulse: [[10, 1350, 140]],
    hits: [{ f: 10, n: 14, seg: [BRS_ANTE_F, BRS_ANTE_T], pad: 26, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1000], gb: true, stop: 8, h: 'high', fx: 'brsSocoGrande', sfx: 'brsKnuckle', big: 1, brsArm: 2 }],
    onLand(M, F, O) { const j = brsLandQuake(M, F, O, -40, 160); emit(M, 'mvfx', F, { name: 'brsPousoFx', o: { jorro: j ? 1 : 0, w: 1.1 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Cratera', s: 7, a: 16, r: 10, air: true, landEnds: true, landLag: 10,
    anim: [[0, 'brsFall'], [4, { p: 'brsArPisao', fF: [24, -46] }, 'o'], [7, { p: 'brsArPisao', gh: 0.6 }, 'snap'], [23, { p: 'brsArPisao', gh: 0.3 }], [33, { p: 'brsFall', gh: 0 }, 'sine']],
    impulse: [[7, 1150, 700]],
    hitBounce: [240, 760],
    hits: [{ f: 7, n: 16, seg: BRS_PERNA_F, pad: 24, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'brsPedraHit', sfx: 'brsStomp' }],
    onLand(M, F, O) { const j = brsLandQuake(M, F, O, -40, 160); emit(M, 'mvfx', F, { name: 'brsPousoFx', o: { jorro: j ? 1 : 0, w: 0.9 }, mv: 'JKD' }); },
  },
  // ---------- combo fluido neutro: Pedreira ----------
  // pés plantados: quatro socos curtos no tronco (frente, trás, frente, trás), a cada um o quadril afunda um dedo; o
  // quinto são os dois punhos juntos de baixo para cima no esterno e a crosta estoura num anel de lascas (fx)
  LC: {
    name: 'Pedreira', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'brsJab'], [1, { p: 'brsCurtoT', hip: [2, -64] }, 'o'], [3, { p: 'brsCurtoF', gh: 0.3 }, 'snap'], [6, { p: 'brsCurtoF', hip: [4, -62], hF: [30, 20] }, 'o'],
      [8, { p: 'brsCurtoT', hip: [6, -60], gh: 0.3 }, 'snap'], [11, { p: 'brsCurtoT', hip: [4, -60], hB: [30, 24] }, 'o'], [13, { p: 'brsCurtoF', hip: [6, -58], gh: 0.3 }, 'snap'],
      [16, { p: 'brsCurtoF', hip: [4, -58], hF: [30, 22] }, 'o'], [18, { p: 'brsCurtoT', hip: [6, -56], gh: 0.3 }, 'snap'], [21, { p: 'brsGanchoW', hip: [-2, -52], hF: [30, 40], hB: [26, 44] }, 'o'],
      [24, { p: 'brsEsterno', gh: 0.7 }, 'snap'], [30, { p: 'brsEsterno', gh: 0.3 }], [38, { p: 'brsEsterno', hip: [6, -70], gh: 0, glow: 0.3 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: BRS_PUNHO_F, pad: 24, dmg: 18, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 8, n: 2, seg: BRS_PUNHO_T, pad: 24, dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 13, n: 2, seg: BRS_PUNHO_F, pad: 24, dmg: 20, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 18, n: 2, seg: BRS_PUNHO_T, pad: 24, dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 24, n: 4, seg: [BRS_PUNHO_F, BRS_PUNHO_T], pad: 30, dmg: 56, stun: 36, bstun: 16, kb: [560, -420], akb: [560, -440], stop: 10, h: 'mid', fx: 'brsEsternoHit', sfx: 'brsCrunch', big: 2, brsArm: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'brsDedoFx', { i: 0 }], [8, 'brsDedoFx', { i: 1 }], [13, 'brsDedoFx', { i: 2 }], [18, 'brsDedoFx', { i: 3 }], [24, 'brsAnelFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 100, 520);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      brsPin(M, F, O, f, 4, 23, 'hitMid');
    },
    cancel: ['X'], cw: [28, 46],
  },
});
