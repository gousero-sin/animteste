// Sargaça, a Floresta que Anda — especiais, aéreos com especial, o supremo e a IA.
//   especial        Fita Longa          chicotada reta, alcance 330: tronco (colhe com o rival emaranhado)
//   → especial      Laço de Haste       avança com a fita rente ao chão, dois acertos baixos: pernas, MESMO BLOQUEADO
//   ↓ especial      Tapete de Sargaço   um banco de sargaço desliza pelo chão, lento e baixo, e some em 90 quadros
//   ↑ especial      Bolsas de Ar        anti-aéreo: os flutuadores a erguem girando as fitas (invulnerável de 1 a 6)
//   ← especial      Recolher            recarga 240: tira todas as voltas sem dano; cada uma devolve 12 de vida e 8 de barra
//   no ar           Chuva de Esporos    três esporos em leque para baixo: braços
//   no ar ↓         Âncora de Kelp      cai com as fitas cravando e quica no chão: pernas
//   supremo         Floresta Submersa
'use strict';

const ALG_X_GRAB = 1;   // o acerto de entrada do supremo (devolvido na cena: a fita só agarra; o motor cobra no mínimo 1)

Object.assign(CHAR_DEFS.alga.poses, algPoses({
  // fita longa: o corpo inteiro recua e a fita sai reta, como uma linha de pesca
  algLongW: { hip: [-16, -80], ln: -8, hd: 2, hF: [-10, -16], hB: [-30, 16], fF: [28, 0], fB: [-46, 0], pl: 70, pa: 196, glow: 0.4 },
  algLong: { hip: [22, -70], ln: 26, hd: -14, hF: [60, -18], hB: [-34, 14], fF: [62, 0], fB: [-36, -4], pl: 256, pa: -3, glow: 1 },
  algLongEnd: { hip: [16, -72], ln: 20, hd: -10, hF: [50, -2], hB: [-30, 16], fF: [58, 0], fB: [-36, 0], pl: 150, pa: 34 },
  // laço de haste: deita na correnteza e a fita corre rente ao chão na frente dela
  algLassoW: { hip: [-8, -64], ln: 30, hd: -12, hF: [24, 26], hB: [-36, 8], fF: [30, 0], fB: [-48, 0], pl: 40, pa: 150 },
  algLasso: { hip: [18, -54], ln: 52, hd: -26, hF: [50, 34], hB: [-44, 12], fF: [56, 0], fB: [-54, -8], pl: 150, pa: 14, glow: 0.8 },
  algLasso2: { hip: [22, -56], ln: 48, hd: -22, hF: [54, 30], hB: [-40, 14], fF: [62, 0], fB: [-50, -6], pl: 170, pa: 10, glow: 1 },
  // tapete: as duas mãos varrem o chão para a frente
  algMatW: { hip: [-6, -58], ln: 30, hd: -10, hF: [-10, 34], hB: [-26, 30], fF: [34, 0], fB: [-40, 0], glow: 0.4 },
  algMat: { hip: [12, -50], ln: 48, hd: -18, hF: [60, 40], hB: [46, 44], fF: [56, 0], fB: [-40, 0], glow: 0.8 },
  // bolsas de ar: sobe girando, os braços abertos, a fita girando acima da cabeça
  algFloatW: { hip: [-4, -52], ln: 28, hd: -12, hF: [28, 34], hB: [-28, 24], fF: [34, 0], fB: [-38, 0], glow: 0.4 },
  algFloat: { hip: [4, -92], ln: -6, hd: -24, hF: [40, -48], hB: [-40, -40], fF: [16, -30], fB: [-14, -8], pl: 70, pa: -60, glow: 1 },
  algFloatTop: { hip: [0, -92], ln: 8, hd: -10, hF: [42, -34], hB: [-40, -30], fF: [20, -36], fB: [-12, -18], pl: 50, pa: -120 },
  // recolher: as mãos puxam as fitas de volta para o peito (a colheita sem dano)
  algGatherW: { hip: [-6, -78], ln: 10, hd: -8, hF: [58, -10], hB: [50, -4], fF: [30, 0], fB: [-36, 0], pl: 90, pa: -4, glow: 0.4 },
  // no ar
  algSporeW: { hip: [0, -90], ln: -10, hd: 6, hF: [14, -30], hB: [-20, -26], fF: [22, -40], fB: [-10, -24], glow: 0.5 },
  algSpore: { hip: [0, -88], ln: 30, hd: -10, hF: [50, 30], hB: [30, 36], fF: [24, -36], fB: [-12, -18], glow: 1 },
  algAnchorW: { hip: [0, -92], ln: -16, hd: 10, hF: [20, -50], hB: [-6, -48], fF: [16, -40], fB: [-16, -26], pl: 60, pa: -110, glow: 0.5 },
  algAnchor: { hip: [0, -88], ln: 26, hd: -10, hF: [36, 40], hB: [10, 46], fF: [24, -28], fB: [-14, -40], pl: 100, pa: 70, glow: 1 },
  // supremo: maestro da floresta, as duas mãos regendo as fitas; o puxão das quatro voltas
  algXCall: { hip: [-8, -82], ln: -10, hd: -16, hF: [30, -52], hB: [-30, -44], fF: [30, 0], fB: [-36, 0], pl: 120, pa: -84, glow: 1 },
  algXConduct: { hip: [0, -84], ln: 4, hd: -10, hF: [50, -30], hB: [-20, -50], fF: [32, 0], fB: [-36, 0], pl: 150, pa: -40, glow: 0.8 },
  algXWaveP: { hip: [-24, -70], ln: -30, hd: 16, hF: [-30, -40], hB: [-44, -20], fF: [40, 0], fB: [-44, 0], pl: 120, pa: -150, glow: 0.8 },
  algXWhip: { hip: [30, -64], ln: 40, hd: -18, hF: [62, -6], hB: [40, 10], fF: [74, 0], fB: [-40, -8], pl: 200, pa: -10, glow: 1 },
}));

Object.assign(MOVES.alga, {
  SN: {
    name: 'Fita Longa', s: 11, a: 4, r: 20, special: true,
    desc: 'A fita sai reta como linha de pesca e estala lá na frente, até 330: põe uma volta no tronco. Com o rival emaranhado, colhe.',
    anim: [[0, 'ready'], [6, { p: 'algLongW', gh: 0.2 }, 'o'], [9, { p: 'algLongW', hip: [-18, -80] }], [11, { p: 'algLong', gh: 0.8 }, 'snap'], [15, 'algLong'], [22, 'algLongEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [8, -60], [11, 120], [14, 0]],
    hits: [{ f: 11, n: 4, seg: ALG_RIBARM, pad: 18, dmg: 46, stun: 22, bstun: 12, kb: [320, 0], stop: 6, h: 'mid', alg: 'trunk', fx: 'algWhip', sfx: 'algWhip', chip: 3 }],
    ev: [[6, 'algReelFx'], [11, 'algLongFx']],
    cancel: ['X'], cw: [11, 26],
  },
  SF: {
    name: 'Laço de Haste', s: 9, a: 12, r: 16, special: true,
    desc: 'Avança deitada na correnteza com a fita rente ao chão: dois acertos baixos que laçam as pernas. Põe a volta mesmo bloqueado.',
    anim: [[0, 'ready'], [5, { p: 'algLassoW', gh: 0.3 }, 'o'], [9, { p: 'algLasso', gh: 0.9 }, 'snap'], [14, { p: 'algLasso', gh: 0.6 }], [15, { p: 'algLasso2', gh: 1 }, 'snap'], [21, 'algLasso2'], [28, { p: 'algBrake', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [6, 420], [12, 300], [20, 120], [24, 0]],
    hits: [
      { f: 9, n: 4, seg: ALG_RIBARM, pad: 20, dmg: 30, stun: 22, bstun: 12, kb: [90, 0], stop: 4, h: 'low', algBlock: true, fx: 'algWhip', sfx: 'algWrap' },
      { f: 15, n: 5, seg: ALG_RIBARM, pad: 22, dmg: 38, stun: 26, bstun: 14, kb: [240, 0], stop: 6, h: 'low', algBlock: true, fx: 'algWhip', sfx: 'algWrap', big: 1 },
    ],
    ev: [[5, 'algRootPush'], [9, 'algLassoFx'], [15, 'algLassoFx']],
    cancel: ['X'], cw: [15, 28],
  },
  SD: {
    name: 'Tapete de Sargaço', s: 12, a: 2, r: 22, special: true,
    desc: 'As mãos varrem o chão e um banco de sargaço sai deslizando, lento e baixo; some em 90 quadros. Enrola as pernas de quem não pular.',
    anim: [[0, 'ready'], [6, { p: 'algMatW', gh: 0.2 }, 'o'], [12, { p: 'algMat', gh: 0.7 }, 'snap'], [16, 'algMat'], [26, { p: 'algCrouch', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    proj: [[12, 'algMat']],
    ev: [[6, 'algRootTouch'], [12, 'algMatFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SU: {
    name: 'Bolsas de Ar', s: 4, a: 10, r: 14, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: os flutuadores a erguem girando, com a fita rodando acima da cabeça. Invulnerável no começo; enrola os braços.',
    anim: [[0, 'ready'], [3, { p: 'algFloatW', gh: 0.2 }, 'o'], [5, { p: 'algFloat', gh: 1 }, 'snap'], [10, { p: 'algFloat', pa: -150, gh: 0.8 }, 'l'], [14, { p: 'algFloatTop', pa: -250, gh: 0.5 }, 'l'], [22, { p: 'algApex', gh: 0.2 }, 'o'], [28, 'algFall', 'sine']],
    impulse: [[4, -1500]],
    vel: [[0, 0], [3, 240], [12, 60]],
    inv: [1, 6],
    hits: [{ f: 4, n: 10, seg: [ALG_RIBARM, ALG_HEAD], pad: 36, dmg: 56, stun: 30, bstun: 14, kb: [100, -900], akb: [120, -980], stop: 7, h: 'mid', alg: 'arms', fx: 'algFloat', sfx: 'algFloat', big: 1 }],
    ev: [[3, 'algRootTouch'], [5, 'algFloatFx']],
    cancel: ['X'], cw: [8, 20],
  },
  SB: {
    name: 'Recolher', s: 10, a: 6, r: 18, special: true, cd: 240,
    desc: 'Puxa de volta todas as voltas que estão no rival, sem dano: cada uma devolve 12 de vida e 8 de barra. Recarga longa; sem voltas, não sai.',
    anim: [[0, 'ready'], [6, { p: 'algGatherW', gh: 0.3 }, 'o'], [10, { p: 'algReap', gh: 0.8 }, 'snap'], [16, 'algReap'], [24, { p: 'algSway', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 10) return;
      const n = algClearAll(M, F, O);
      F.hp = Math.min(F.hpMax, F.hp + n * ALG_GATHER_HP);
      F.meter = Math.min(100, F.meter + n * ALG_GATHER_METER);
      emit(M, 'algGather', F, { n, target: O.slot, hp: n * ALG_GATHER_HP, px: O.x, py: O.y });
    },
    ev: [[6, 'algReelFx']],
    cancel: ['X'], cw: [12, 26],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Chuva de Esporos', s: 8, a: 3, r: 18, air: true, special: true, landLag: 7,
    desc: 'No ar, as bolsas de ar se abrem e soltam três esporos em leque para baixo e à frente: enrolam os braços de quem está embaixo.',
    anim: [[0, 'algFall'], [4, { p: 'algSporeW', gh: 0.2 }, 'o'], [8, { p: 'algSpore', gh: 0.7 }, 'snap'], [11, 'algSpore'], [29, 'algFall', 'sine']],
    impulse: [[8, -200, 20]],
    proj: [[8, 'algSpore', { i: -1 }], [8, 'algSpore', { i: 0 }], [8, 'algSpore', { i: 1 }]],
    ev: [[4, 'algBladderPop'], [8, 'algSporeFx']],
  },
  JSD: {
    name: 'Âncora de Kelp', s: 7, a: 16, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Cai em diagonal com as fitas cravando à frente como âncora; se acerta, o rival quica no chão e ela volta para o ar.',
    anim: [[0, 'algFall'], [4, { p: 'algAnchorW', gh: 0.3 }, 'o'], [7, { p: 'algAnchor', gh: 1 }, 'snap'], [23, { p: 'algAnchor', gh: 0.5 }], [35, { p: 'algFall', gh: 0 }, 'sine']],
    impulse: [[7, 1300, 560]],
    hitBounce: [240, 900],
    hits: [{ f: 7, n: 16, seg: [ALG_RIBARM, ALG_LEG], pad: 26, dmg: 54, stun: 24, bstun: 13, kb: [240, -260], akb: [220, 700], gb: true, stop: 8, h: 'high', alg: 'legs', fx: 'algRoot', sfx: 'algHeavy', big: 1, chip: 4 }],
    ev: [[4, 'algRaiseFx'], [7, 'algAnchorFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'algAnchorLand', o: { r: 90 }, mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'Floresta Submersa', super: true, special: true, freeze: 20,
    desc: 'Hastes brotam por todo o palco e fecham o céu; na luz verde, cinco fitas erguem o rival pelos pulsos, tornozelos e cintura, apertam quatro vezes e a floresta inteira dobra numa onda e volta chicoteando. Cada volta que já estava nele bate mais.',
    s: 18, a: 8, r: 24,
    anim: [[0, 'ready'], [4, { p: 'algXCall', gh: 0.3 }, 'o'], [12, { p: 'algXCall', hip: [-10, -84] }, 'sine'], [18, { p: 'algLong', gh: 1 }, 'snap'], [26, 'algLong'], [36, { p: 'algLongEnd', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    script(M, F, O, f) { if (f < 8) F.vx = 0; else if (f <= 20) chaseTo(F, O, 140, 900); else F.vx *= 0.8; },
    hits: [{ f: 18, n: 8, seg: ALG_RIBARM, pad: 30, dmg: ALG_X_GRAB, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'algWhip', sfx: 'algXRise', chip: 20, g: 60, big: 2, cine: 'algForest' }],
    ev: [[2, 'algXCall'], [18, 'algLongFx']],
  },
});

// ---------- projéteis ----------
// o tapete: um banco de sargaço baixo que desliza devagar e some; acerta só quem está no chão
PROJ.algMat = {
  life: 90, hits: 1, w: 120, h: 40,
  hit: { dmg: 42, stun: 22, bstun: 12, kb: [160, 0], stop: 6, h: 'low', alg: 'legs', fx: 'algRoot', sfx: 'algMat', chip: 3 },
  init(M, P, F) { P.x = F.x + F.face * 80; P.y = -18; P.vx = F.face * 330; P.seed = 3 + (P.id % 13); },
  step(M, P) {
    P.vx *= 0.993; P.x += P.vx * DT;
    if (Math.abs(P.x) > ARENA.half - ARENA.wallPad + 30) killProj(M, P, 'wall');
  },
  active(P) { return P.t > 3 && P.t < 84; },
};
// esporos: três, em leque para baixo e à frente; a bolsa estoura no chão
PROJ.algSpore = {
  life: 50, hits: 1, w: 40, h: 40,
  hit: { dmg: 18, stun: 18, bstun: 10, kb: [140, -120], akb: [140, -260], stop: 4, h: 'high', alg: 'arms', fx: 'algSpore', sfx: 'algSpore', chip: 2 },
  init(M, P, F, O, o) {
    const i = o && o.i !== undefined ? o.i : 0;
    P.x = F.x + F.face * 30; P.y = F.y - 90;
    P.vx = F.face * (300 + i * 230); P.vy = 260 + Math.abs(i) * 60; P.seed = 5 + i * 3 + (P.id % 7); P.i = i;
    P.algGrp = M.frame * 2 + F.slot;   // a leva: os três esporos da mesma chuva (a colheita vale para a leva inteira)
  },
  step(M, P) {
    P.vy += 1500 * DT; P.vx *= 0.985;
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -12) { killProj(M, P, 'ground'); emit(M, 'algSporeLand', M.fighters[P.owner], { px: P.x }); }
  },
};

// ---------- cinemática do supremo: Floresta Submersa ----------
const ALG_X_LEN = 300, ALG_X_FINAL = 252;
const ALG_X_SQ = [[112, 22], [140, 24], [168, 26], [196, 28]];
const ALG_X_PER = 6;                         // dano a mais por volta que havia no rival

CHAR_DEFS.alga.anims['cine.algForest'] = {
  k: [
    // chama a floresta: as mãos sobem, as hastes brotam
    [0, { p: 'algLong', gh: 0.6 }], [10, { p: 'algXCall', gh: 0.4 }, 'o'], [34, { p: 'algXCall', hip: [-8, -86], hF: [26, -58] }, 'sine'], [58, { p: 'algOpen', glow: 1 }, 'sine'],
    // rege as cinco fitas
    [74, { p: 'algXConduct', gh: 0.1 }, 'o'], [92, { p: 'algXConduct', hF: [56, -40], hB: [-12, -56] }, 'sine'],
    // quatro apertos: puxa para trás e solta
    ...ALG_X_SQ.flatMap(([f]) => [[f - 6, { p: 'algXConduct', gh: 0.1 }, 'sine'], [f, { p: 'algReap', gh: 0.25, glow: 1 }, 'snap'], [f + 10, { p: 'algXConduct', gh: 0.1 }, 'o']]),
    // a onda de fundo: a floresta inteira dobra para trás com ela e volta chicoteando
    [212, { p: 'algXWaveP', gh: 0.6 }, 'o'], [238, { p: 'algXWaveP', hip: [-30, -68], ln: -38 }, 'sine'],
    [ALG_X_FINAL, { p: 'algXWhip', gh: 1, glow: 1 }, 'snap'], [266, { p: 'algXWhip', gh: 0.4 }], [280, { p: 'algSway', glow: 0 }, 'o'], [ALG_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.algForest = {
  len: ALG_X_LEN, aAnim: 'cine.algForest',
  vAnim: [[0, 'cineHit'], [20, 'algLifted'], [72, 'algBound'], [ALG_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    algInit(M, A);
    // a fita só agarra: o motor cobra no mínimo 1 por acerto (combat.js), e a cena devolve. O dano é o da ficha: quatro
    // apertos (22, 24, 26, 28) e o final 160, total 260
    D.hp = Math.min(D.hpMax, D.hp + ALG_X_GRAB); D.comboDmg = Math.max(0, D.comboDmg - ALG_X_GRAB);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const ax = clamp(A.x, -lim + 80, lim - 300), vx = clamp(ax + f * 250, -lim + 160, lim - 160), vy = -250;
    A.algXN = algTotal(A);
    emit(M, 'algXSetup', A, { target: D.slot, cx: vx, cy: vy, side: f, n: A.algXN });
    return {
      a: [[0, A.x, 0], [16, ax, 0, 'o'], [ALG_X_FINAL - 40, ax, 0], [ALG_X_FINAL - 14, ax - f * 40, 0, 'sine'], [ALG_X_FINAL, ax + f * 30, 0, 'o'], [ALG_X_LEN, ax + f * 30, 0]],
      v: [
        [0, D.x, D.y], [20, vx, -60, 'o'], [72, vx, vy, 'sine'],
        // os apertos: o corpo encolhe e sacode no lugar
        ...ALG_X_SQ.flatMap(([fr]) => [[fr, vx, vy + 14, 'snap'], [fr + 8, vx, vy - 6, 'o']]),
        // a onda: dobra para longe, sobe, e é trazida de volta no chicote
        [214, vx + f * 160, vy - 60, 'sine'], [238, vx + f * 220, vy - 110, 'sine'], [ALG_X_FINAL - 1, vx + f * 60, vy + 40, 'i2'],
      ],
    };
  },
  // a floresta cobra as voltas que já estavam nele (6 por volta) e o deixa sem nenhuma
  step(M, A, D, f) {
    if (f !== ALG_X_FINAL - 1) return;
    const n = A.algXN || 0;
    if (n > 0) {
      const dmg = n * ALG_X_PER;
      D.hp = Math.max(1, D.hp - dmg); D.comboHits++; D.comboDmg += dmg;
      emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg, fx: 'algRoot', sfx: 'algHarvest', big: 1, combo: D.comboHits, dir: M.cine.face, ls: 0 });
    }
    if (A.algT) algClearAll(M, A, D);
    A.algXN = 0;
  },
  events: [
    [2, 'algXRise'], [28, 'algXGrow'], [58, 'algXClose'], [72, 'algXBind'],
    ...ALG_X_SQ.map(([f]) => [f - 4, 'algXSqueeze']),
    ...ALG_X_SQ.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'algRoot', sfx: 'algXSqueeze', big: 1 }]),
    [210, 'algXWave'], [ALG_X_FINAL - 6, 'algXSnap'], [ALG_X_FINAL, 'algXImpact'], [262, 'algXOpen'], [292, 'algXSettle'],
  ],
  final: { f: ALG_X_FINAL, hit: { dmg: 160, stun: 44, kb: [940, -560], akb: [940, -600], stop: 20, h: 'high', wb: true, fx: 'algXHit', sfx: 'algXWave', big: 2 } },
  // a regência e os apertos em plano conjunto: ela (a maestra, na pose da colheita) e ele preso nas cinco fitas
  cam: [[0, 'mid', 1.05], [14, 'attacker', 1.1], [30, 'mid', 0.74], [72, 'mid', 0.9], [110, 'mid', 1.0], [200, 'mid', 0.84], [238, 'mid', 0.86], [ALG_X_FINAL, 'victim', 1.28], [264, 'mid', 0.8], [ALG_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// o Enrosco é o centro: cutuca para enrolar uma região de cada vez (baixo, alto e meio), e com as três presas procura
// um especial que alcance para colher. Muitas voltas e vida baixa: Recolher. De longe, o tapete e a fita longa; quem
// pula de perto leva as Bolsas de Ar; quem vem do alto, o tapete não pega, então a fita.
function algAiHook(AI, M, F, O, dist) {
  if (F.algRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), W = F.algWrap, tangled = algIsTangled(F), total = algTotal(F);
  if (F.meter >= 100 && dist < 300 && (total >= 4 || R() < 0.04) && R() < 0.08) return IN.SUPER;
  // anti-aéreo
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.16) return aiPress(AI, F, 'SU');
  // emaranhado: colhe com o que alcança
  if (tangled && O.y > -20 && !ALG_HELD_ST.has(O.st)) {
    if (dist < 330 && dist > 150 && R() < 0.22) return aiPress(AI, F, 'SN');
    if (dist <= 150 && R() < 0.22) return aiPress(AI, F, 'SF');
  }
  // muitas voltas e ela machucada: recolhe (vida e barra)
  if (total >= 5 && F.hp < F.hpMax * 0.5 && !(F.cd.SB > 0) && dist > 160 && R() < 0.05) return aiPress(AI, F, 'SB');
  // falta uma região: escolhe o golpe que a enrola
  if (!tangled && total > 0 && dist < 150 && R() < 0.07) {
    if (!W[0]) return aiPress(AI, F, aiPick(AI, ['LD', 'KD']));
    if (!W[1]) return aiPress(AI, F, aiPick(AI, ['L1', 'LU']));
    if (!W[2]) return aiPress(AI, F, aiPick(AI, ['L2', 'K']));
  }
  if (dist > 280 && dist < 600 && O.y > -10 && R() < 0.035) return aiPress(AI, F, 'SD');
  if (dist > 200 && dist < 340 && R() < 0.03) return aiPress(AI, F, 'SN');
  if (dist > 160 && dist < 300 && R() < 0.02) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.alga = {
  plan: 'zoner', range: 170, keep: 260,
  poke: ['L1', 'LD', 'LF', 'K', 'KD', 'SN'], far: ['SN', 'SD', 'SF'], mid: ['SN', 'HF', 'SF', 'SD'], approach: ['SF', 'HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SN'], ['LD', 'LD2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: algAiHook,
};
