// Chama-Maré — especiais, aéreos com especial, o supremo e a IA.
//   especial        Bolha               cospe uma bolha lenta que sobe em arco (até duas na tela)
//   → especial      Tesourada           avanço de lado com a garra gigante aberta, que fecha: dois acertos
//   ↓ especial      Enterrar            some na areia (não é atingido), anda até 120 enterrado e sai com a garra para cima
//   ↑ especial      Garra ao Céu        anti-aéreo, invulnerável nos quadros 1 a 5
//   ← especial      Largar a Casa       chuta a própria casca como projétil pesado (40 + 0,4 por ponto de vida dela)
//   no ar           Bolhas em Fila      três bolhas pequenas para baixo
//   no ar ↓         Queda de Casca      cai de costas, a casca para baixo (capacete pesa mais; sem casca, pisão fraco)
//   supremo         Casa Grande
'use strict';

const CRB_DIG_MAX = 120;            // quanto ele anda enterrado
const CRB_DIG_V = 240;              // velocidade enterrado
const CRB_DIG_IN = 8, CRB_DIG_OUT = 46;

Object.assign(CHAR_DEFS.crab.poses, crbPoses({
  // bolha: incha as bochechas (a boca entre as garras) e cospe
  crbSpitW: { hip: [-6, -64], ln: -4, hd: -10, hF: [34, -30], pa: -60, hB: [20, -4], fF: [44, 0], fB: [-48, 0], aux: 0.5, nk: 0.5 },
  crbSpit: { hip: [8, -62], ln: 18, hd: 8, hF: [40, -6], pa: -10, hB: [26, 8], fF: [52, 0], fB: [-46, 0], aux: 0.8, nk: 0.6 },
  // tesourada: de banda, a garra aberta na frente, e fecha
  crbSlideW: { hip: [-14, -56], ln: 14, hd: 6, hF: [24, -8], pa: -14, hB: [-10, 12], fF: [38, 0], fB: [-52, 0], aux: 1, nk: 0 },
  crbSlide: { hip: [24, -54], ln: 26, hd: -4, hF: [60, -10], pa: -6, hB: [-24, 12], fF: [70, -4], fB: [-40, -6], aux: 1, nk: 0 },
  crbSlideCut: { hip: [26, -54], ln: 28, hd: -2, hF: [58, -14], pa: -14, hB: [-24, 12], fF: [72, 0], fB: [-44, 0], aux: 0, nk: 0 },
  // enterrar e sair: a garra rompe a areia para cima
  crbDig: { hip: [-2, -36], ln: 40, hd: 18, hF: [44, 24], pa: 70, hB: [28, 30], fF: [40, 0], fB: [-40, 0], aux: 0.6, nk: 0.6 },
  crbEmerge: { hip: [10, -76], ln: -8, hd: -14, hF: [34, -54], pa: -86, hB: [-14, -6], fF: [42, -6], fB: [-34, 0], aux: 0.9, nk: 0.4 },
  crbEmergeTop: { hip: [8, -82], ln: -14, hd: -20, hF: [20, -60], pa: -96, hB: [-18, -2], fF: [40, -10], fB: [-30, 0], aux: 0.1, nk: 0.2 },
  // garra ao céu: encolhe e a garra sobe reta, o corpo atrás
  crbSkyW: { hip: [-2, -48], ln: 22, hd: 10, hF: [36, 10], pa: -60, hB: [18, 24], fF: [42, 0], fB: [-42, 0], aux: 0.9 },
  crbSky: { hip: [4, -92], ln: -10, hd: -20, hF: [24, -60], pa: -90, hB: [-14, -30], fF: [16, -16], fB: [-14, -8], aux: 0.1 },
  crbSkyTop: { hip: [2, -92], ln: -4, hd: -14, hF: [28, -54], pa: -84, hB: [-24, -24], fF: [18, -28], fB: [-16, -16], aux: 0.6 },
  // largar a casa: vira de lado e a pata de trás chuta a casca para a frente
  crbHouseW: { hip: [-6, -66], ln: 30, hd: 12, hF: [34, 10], pa: 10, hB: [20, 18], fF: [36, 0], fB: [-30, -40], aux: 0.3, turn: 0.4 },
  crbHouseKick: { hip: [6, -70], ln: 34, hd: 14, hF: [30, 14], pa: 20, hB: [18, 22], fF: [30, 0], fB: [-96, -60], aux: 0.3, turn: 0.9 },
  // no ar: cospe para baixo; cai de costas com a casca para baixo
  crbAirSpit: { hip: [0, -88], ln: 30, hd: 26, hF: [36, -20], pa: -40, hB: [24, -8], fF: [22, -34], fB: [-14, -22], aux: 0.6, nk: 0.6 },
  crbShellDropW: { hip: [0, -90], ln: -20, hd: -10, hF: [30, -40], pa: -60, hB: [-20, -36], fF: [20, -36], fB: [-12, -28], aux: 0.8 },
  crbShellDrop: { hip: [0, -86], ln: -60, hd: -20, hF: [44, -20], pa: -30, hB: [30, -30], fF: [40, -40], fB: [20, -52], aux: 0.8, nk: 0.8 },
  // supremo
  crbXCall: { hip: [-4, -70], ln: -8, hd: -14, hF: [8, -62], pa: -94, hB: [26, 2], fF: [42, 0], fB: [-44, 0], aux: 1 },
  crbXSnap: { hip: [14, -60], ln: 20, hd: -2, hF: [58, -16], pa: -12, hB: [10, 10], fF: [58, 0], fB: [-44, 0], aux: 0 },
  crbXHide: { hip: [-4, -42], ln: 34, hd: 16, hF: [36, 18], pa: 20, hB: [20, 24], fF: [40, 0], fB: [-40, 0], aux: 0.2, nk: 0.2 },
  crbXGrab: { hip: [6, -66], ln: -10, hd: -16, hF: [44, -50], pa: -60, hB: [-10, 6], fF: [50, 0], fB: [-44, 0], aux: 0 },
  crbXHurl: { hip: [24, -60], ln: 34, hd: 0, hF: [60, -4], pa: 0, hB: [-30, 10], fF: [70, 0], fB: [-46, 0], aux: 1 },
}));

// ↓ especial: some na areia, anda enterrado, sai com a garra (apertar um botão sai antes)
function crbSdScript(M, F, O, f) {
  if (f === 1) F.crbDig = 0;
  if (f < CRB_DIG_IN || f >= CRB_DIG_OUT) return;
  const dir = F.ib ? (held(F, fwdBit(F)) ? 1 : held(F, backBit(F)) ? -1 : 0) : 0;
  const lim = crbLim();
  if (dir && F.crbDig < CRB_DIG_MAX) {
    const step = Math.min(CRB_DIG_V * DT, CRB_DIG_MAX - F.crbDig);
    F.vx = dir * F.face * step / DT;
    if (Math.abs(F.x + F.vx * DT) > lim) F.vx = 0;
    F.crbDig += Math.abs(F.vx * DT);
  } else F.vx = 0;
  if (f >= 14 && f < CRB_DIG_OUT - 1 && pressed(M, F, IN.LIGHT | IN.KICK | IN.HEAVY | IN.SPECIAL, 2)) {
    consume(M, F, IN.LIGHT | IN.KICK | IN.HEAVY | IN.SPECIAL);
    F.mf = CRB_DIG_OUT - 1; F.af = F.mf;
    emit(M, 'crbDigOut', F, { early: 1 });
  }
  if (f === CRB_DIG_OUT - 1) faceOpponent(F, O);
}
// ← especial: a casca sai como projétil e ele fica sem casca
function crbSbScript(M, F, O, f) {
  if (f !== 10 || !F.crbShell) return;
  const kind = F.crbShell, hp = F.crbShellHp;
  spawnProjectile(M, F, O, 'crbShellShot', { kind, hp });
  F.crbShell = 0; F.crbShellHp = 0;
  if (!F.crbDrop) F.crbNext = Math.min(F.crbNext, CRB_DROP_AFTER_BREAK);
  emit(M, 'crbKickShell', F, { kind, hp, dmg: Math.round(40 + 0.4 * hp) });
}

Object.assign(MOVES.crab, {
  SN: {
    name: 'Bolha', s: 12, a: 4, r: 22, special: true,
    desc: 'Cospe uma bolha lenta que sobe em arco e estoura em quem tocar (30). Até duas na tela.',
    anim: [[0, 'ready'], [6, { p: 'crbSpitW', gh: 0.2 }, 'o'], [12, { p: 'crbSpit', gh: 0.5 }, 'snap'], [16, 'crbSpit'], [24, { p: 'crbSpit', aux: 0.3 }, 'o'], [38, 'ready', 'sine']],
    proj: [[12, 'crbBubble']],
    ev: [[6, 'crbPuff']],
    cancel: ['X'], cw: [12, 28],
  },
  SF: {
    name: 'Tesourada', s: 12, a: 12, r: 18, special: true,
    desc: 'Avança de lado com a garra gigante aberta, que fecha no fim: dois acertos, o segundo arremessa.',
    anim: [[0, 'ready'], [6, { p: 'crbSlideW', gh: 0.2 }, 'o'], [12, { p: 'crbSlide', gh: 1 }, 'snap'], [18, { p: 'crbSlide', gh: 0.8 }], [20, { p: 'crbSlideCut', gh: 1 }, 'snap'], [26, 'crbSlideCut'], [34, 'crbBigEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [11, 980], [20, 720], [24, 120], [26, 0]],
    noPush: [11, 19],
    hits: [
      { f: 12, n: 5, seg: CRB_CLAW_SH, pad: 26, dmg: 38, stun: 30, bstun: 12, kb: [60, 0], stop: 4, h: 'mid', fx: 'crbClaw', sfx: 'crbClaw', chip: 2 },
      { f: 20, n: 4, seg: CRB_CLAW_SH, pad: 28, dmg: 56, stun: 26, bstun: 16, kb: [760, -180], wb: true, stop: 8, h: 'mid', fx: 'crbClawBig', sfx: 'crbPinch', big: 1, chip: 4 },
    ],
    ev: [[6, 'crbClawOpen'], [12, 'crbSlideFx'], [20, 'crbSnapFx']],
    script(M, F, O, f) { crbPin(F, O, f, 12, 19); },
    cancel: ['X'], cw: [20, 32],
  },
  SD: {
    name: 'Enterrar', s: CRB_DIG_OUT + 2, a: 6, r: 20, special: true,
    desc: 'Some na areia por até 40 quadros sem poder ser atingido; segurando → ou ← anda até 120 enterrado, e sai com a garra para cima (um botão sai antes).',
    anim: [
      [0, 'ready'], [4, { p: 'crbCrouch', sq: 0.9 }, 'o'], [CRB_DIG_IN, { p: 'crbDig', vis: 0.5 }, 'o'], [CRB_DIG_IN + 2, { p: 'crbBurrow', vis: 0 }, 'o'],
      [CRB_DIG_OUT - 1, { p: 'crbBurrow', vis: 0 }], [CRB_DIG_OUT, { p: 'crbDig', vis: 1 }, 'o'], [CRB_DIG_OUT + 2, { p: 'crbEmerge', gh: 1 }, 'snap'],
      [CRB_DIG_OUT + 6, { p: 'crbEmergeTop', gh: 0.4 }], [CRB_DIG_OUT + 16, { p: 'crbEmergeTop', gh: 0 }, 'o'], [CRB_DIG_OUT + 28, 'ready', 'sine'],
    ],
    inv: [CRB_DIG_IN, CRB_DIG_OUT + 1],
    noPush: [CRB_DIG_IN, CRB_DIG_OUT],
    hits: [{ f: CRB_DIG_OUT + 2, n: 6, seg: CRB_CLAW_SH, pad: 28, dmg: 68, stun: 34, bstun: 14, kb: [80, -980], stop: 7, h: 'low', fx: 'crbSand', sfx: 'crbEmerge', big: 1, chip: 3 }],
    ev: [[4, 'crbDigFx'], [CRB_DIG_OUT, 'crbEmergeFx']],
    script: crbSdScript,
    cancel: ['X'], cw: [CRB_DIG_OUT + 2, CRB_DIG_OUT + 16],
  },
  SU: {
    name: 'Garra ao Céu', s: 6, a: 8, r: 24, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: a garra gigante sobe reta, invulnerável nos quadros 1 a 5, e joga quem pega para o alto.',
    anim: [[0, 'ready'], [3, { p: 'crbSkyW', gh: 0.2 }, 'o'], [6, { p: 'crbSky', gh: 1 }, 'snap'], [14, { p: 'crbSkyTop', gh: 0.4 }], [24, { p: 'crbApex', gh: 0 }, 'o'], [38, 'crbFall', 'sine']],
    inv: [1, 5],
    vel: [[0, 0], [4, 0], [5, 180], [20, 60], [26, 0]],
    impulse: [[5, -1250]],
    hits: [{ f: 6, n: 8, seg: CRB_CLAW_SH, pad: 30, dmg: 66, stun: 34, bstun: 13, kb: [60, -940], akb: [60, -940], stop: 6, h: 'mid', fx: 'crbClawBig', sfx: 'crbClaw', big: 1, chip: 3 }],
    ev: [[3, 'crbClawOpen'], [6, 'crbSkyFx']],
    cancel: ['X'], cw: [6, 22],
  },
  SB: {
    name: 'Largar a Casa', s: 10, a: 4, r: 20, special: true,
    desc: 'Chuta a própria casca para a frente como um projétil pesado: 40 mais 0,4 por ponto de vida que ela tinha. Ele fica sem casca até pegar outra. Sem casca, não sai.',
    anim: [[0, 'ready'], [5, { p: 'crbHouseW', gh: 0.2 }, 'o'], [10, { p: 'crbHouseKick', gh: 0.9 }, 'snap'], [14, 'crbHouseKick'], [22, { p: 'crbNaked', turn: 0.4 }, 'o'], [34, { p: 'crbNaked', turn: 0 }, 'sine']],
    ev: [[5, 'crbHouseWind']],
    script: crbSbScript,
    cancel: ['X'], cw: [10, 28], whiffCancel: false,
  },
  // ---------- no ar ----------
  JS: {
    name: 'Bolhas em Fila', s: 4, a: 12, r: 14, air: true, special: true, landLag: 6,
    desc: 'No ar, cospe três bolhas pequenas em fila, para baixo e para a frente.',
    anim: [[0, 'crbFall'], [2, { p: 'crbAirSpit', gh: 0.2 }, 'o'], [5, { p: 'crbAirSpit', hd: 32 }, 'snap'], [9, { p: 'crbAirSpit', hd: 22 }, 'snap'], [13, { p: 'crbAirSpit', hd: 32 }, 'snap'], [24, { p: 'crbFall', gh: 0 }, 'o']],
    proj: [[5, 'crbBubbleS'], [9, 'crbBubbleS'], [13, 'crbBubbleS']],
  },
  JSD: {
    name: 'Queda de Casca', s: 6, a: 16, r: 14, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Cai de costas com a casca para baixo; ao bater no chão, a casca sacode o chão dos dois lados. Com o capacete pesa 30% a mais; sem casca vira um pisão fraco.',
    anim: [[0, 'crbFall'], [3, { p: 'crbShellDropW', gh: 0.3 }, 'o'], [6, { p: 'crbShellDrop', gh: 1, rot: 150 }, 'snap'], [20, { p: 'crbShellDrop', gh: 0.6, rot: 165 }], [34, { p: 'crbFall', gh: 0, rot: 360 }, 'sine']],
    impulse: [[6, 1700, 0]],
    hits: [{ f: 6, n: 16, box: [-70, -110, 140, 110], dmg: 58, stun: 24, bstun: 14, kb: [160, -240], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'crbShell', sfx: 'crbShellHit', big: 1, chip: 3 }],
    ev: [[3, 'crbTurnOver']],
    onLand(M, F, O) {
      if (F.crbShell) spawnProjectile(M, F, O, 'crbQuake', { r: 100, k: F.crbShell === 2 ? 1.3 : 1 });
      emit(M, 'mvfx', F, { name: 'crbShellLand', o: {}, mv: 'JSD' });
    },
  },

  // ---------- supremo ----------
  X: {
    name: 'Casa Grande', super: true, special: true, freeze: 32,
    desc: 'O aceno chama a maré: uma onda traz uma casca do tamanho do palco, que cai sobre os dois. No escuro, só os olhos nas hastes: três beliscões que não se vê vir. A casca levanta, a garra sai do tamanho dela, sacode duas vezes e arremessa. Termina com a casca que ele tinha, cheia (sem casca, sai de búzio).',
    s: 30, a: 8, r: 28,
    anim: [
      [0, 'ready'], [8, { p: 'crbXCall' }, 'o'], [16, { p: 'crbWaveLo', gh: 0.2 }, 'sine'], [24, { p: 'crbXCall' }, 'o'], [28, { p: 'crbSlideW', gh: 0.3 }, 'o'], [30, { p: 'crbXSnap', gh: 1 }, 'snap'], [38, 'crbXSnap'], [66, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 30, n: 8, box: [0, -220, 320, 220], dmg: 10, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'crbClaw', sfx: 'crbPinch', chip: 30, g: 60, big: 2, cine: 'crbHouse' }],
    ev: [[6, 'crbXCallFx'], [30, 'crbXSnapFx']],
  },
});

// ---------- projéteis ----------
// a bolha: lenta, sobe em arco, balança; estoura em quem tocar
PROJ.crbBubble = {
  life: 120, hits: 1, w: 58, h: 58, limit: 2,
  hit: { dmg: 30, stun: 24, bstun: 12, kb: [180, -140], akb: [160, -380], stop: 5, h: 'mid', fx: 'crbPop', sfx: 'crbPop', chip: 2 },
  init(M, P, F) { P.x = F.x + F.face * 74; P.y = F.y - 118; P.vx = F.face * 330; P.vy = -30; },
  step(M, P) {
    P.vx *= 0.992; P.vy = -30 - P.t * 2.2;
    P.x += P.vx * DT; P.y += P.vy * DT + Math.sin(P.t * 0.21) * 0.9;
  },
};
// bolhas em fila: pequenas, para baixo e para a frente; estouram no chão
PROJ.crbBubbleS = {
  life: 44, hits: 1, w: 36, h: 36, noReflect: true,
  hit: { dmg: 16, stun: 18, bstun: 8, kb: [140, -100], akb: [120, 200], stop: 3, h: 'high', fx: 'crbPop', sfx: 'crbPop', chip: 1 },
  init(M, P, F) { P.x = F.x + F.face * 56; P.y = F.y - 120; P.vx = F.face * 300; P.vy = 560; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -12) killProj(M, P, 'floor');
  },
};
// a casca chutada: pesada, em arco curto, gira e escorrega no chão
PROJ.crbShellShot = {
  life: 70, hits: 1, w: 74, h: 64, noReflect: true,
  hit: { dmg: 40, stun: 30, bstun: 18, kb: [760, -300], akb: [700, -420], wb: true, stop: 9, h: 'mid', fx: 'crbShell', sfx: 'crbKickShell', big: 1, chip: 6 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 50; P.y = F.y - 70; P.vx = F.face * 1050; P.vy = -260; P.kind = o.kind || 1;
    const base = projHit(P);
    P.hitOverride = Object.assign({}, base, { dmg: Math.round(40 + 0.4 * (o.hp || 0)) });
  },
  step(M, P) {
    P.vy = Math.min(1600, P.vy + 2200 * DT);
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -30) { P.y = -30; P.vy = 0; P.vx *= 0.97; }
  },
};
// a casca bate no chão (Queda de Casca): o tremor sai rente, para os dois lados
PROJ.crbQuake = {
  life: 10, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 20, bstun: 10, kb: [320, -480], stop: 5, h: 'low', fx: 'crbSand', sfx: 'crbShellHit', chip: 3 },
  init(M, P, F, O, o) {
    P.x = F.x; P.y = 0; P.r0 = o.r || 100;
    if (o.k && o.k !== 1) P.hitOverride = Object.assign({}, projHit(P), { dmg: Math.round(30 * o.k) });
  },
  box(P) { const r = P.r0 + P.t * 10; return [P.x - r, -70, r * 2, 70]; },
};

// ---------- cinemática do supremo: Casa Grande ----------
// Total 270 com o acerto de abertura da pinça (10): 24 + 26 + 28 (beliscões no escuro), 30 + 30 (sacudidas) e o
// arremesso 122 (a ficha dava 132 ao arremesso e não contava a abertura).
const CRB_X_LEN = 310, CRB_X_FINAL = 270;
const CRB_X_PINCH = [[84, 24], [116, 26], [148, 28]];
const CRB_X_SHAKE = [[214, 30], [236, 30]];

CHAR_DEFS.crab.anims['cine.crbHouse'] = {
  k: [
    // a pinça segura; ele acena e a maré vem
    [0, { p: 'crbXSnap' }], [10, { p: 'crbXCall' }, 'o'], [22, { p: 'crbWaveLo' }, 'sine'], [32, { p: 'crbXCall' }, 'o'],
    // a casca cai: ele se encolhe embaixo dela
    [46, { p: 'crbXHide' }, 'o'], [64, 'crbXHide', 'sine'],
    // no escuro: três beliscões, cada um num clarão
    ...CRB_X_PINCH.flatMap(([f]) => [[f - 6, { p: 'crbPinchW' }, 'o'], [f, { p: 'crbPinch', gh: 0.8 }, 'snap'], [f + 10, { p: 'crbXHide' }, 'sine']]),
    // a casca levanta e a garra sai do tamanho dela, pega, sacode duas vezes e arremessa
    [176, { p: 'crbScoopW' }, 'o'], [190, { p: 'crbXGrab', gh: 1 }, 'snap'], [204, 'crbXGrab', 'sine'],
    [210, { p: 'crbXGrab', ln: -24, hF: [20, -56], pa: -100 }, 'o'], [214, { p: 'crbXGrab', ln: 10, hF: [56, -30], pa: -30 }, 'snap'], [222, 'crbXGrab', 'sine'],
    [232, { p: 'crbXGrab', ln: -24, hF: [20, -56], pa: -100 }, 'o'], [236, { p: 'crbXGrab', ln: 10, hF: [56, -30], pa: -30 }, 'snap'], [246, 'crbXGrab', 'sine'],
    [258, { p: 'crbBigW', aux: 0 }, 'o'], [CRB_X_FINAL, { p: 'crbXHurl', gh: 1 }, 'snap'], [282, 'crbBigEnd', 'o'],
    // a casca volta para as costas, cheia; o aceno de quem chamou a maré
    [292, 'crbWaveHi', 'o'], [302, 'crbWaveLo', 'sine'], [CRB_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.crbHouse = {
  len: CRB_X_LEN, aAnim: 'cine.crbHouse',
  vAnim: [[0, 'cineHit'], [44, 'crbSunk'], [186, 'crbPinched'], [208, 'crbShaken'], [250, 'crbPinched'], [CRB_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    crbInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const ax = clamp(A.x, -lim + 200, lim - 200), vx = ax + f * 120;
    // termina com a casca que ele tinha, cheia; sem casca, de búzio
    const kind = A.crbShell || 1;
    A.crbShell = kind; A.crbShellHp = CRB_SHELLS[kind].hp; A.crbReflected = false; A.crbHelmCd = 0;
    emit(M, 'crbXStart', A, { target: D.slot, ax, vx, kind });
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [CRB_X_FINAL, ax, 0], [CRB_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [12, vx, 0, 'o'], [186, vx, 0], [192, ax + f * 150, -150, 'o'], [208, ax + f * 150, -160, 'sine'],
        [214, ax + f * 190, -120, 'o'], [224, ax + f * 140, -170, 'o'], [236, ax + f * 190, -120, 'o'], [248, ax + f * 150, -170, 'o'], [CRB_X_FINAL - 1, ax + f * 170, -150, 'o']],
    };
  },
  events: [
    [2, 'crbXCinch'], [10, 'crbXWave'], [40, 'crbXFall'], [56, 'crbXDark'],
    ...CRB_X_PINCH.map(([fr]) => [fr - 6, 'crbXEyes']),
    ...CRB_X_PINCH.map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'crbClawBig', sfx: 'crbXPinch', big: 1 }]),
    [170, 'crbXLift'], [190, 'crbXGrab'],
    ...CRB_X_SHAKE.map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'crbClawBig', sfx: 'crbClaw', big: 1 }]),
    [258, 'crbXWind'], [CRB_X_FINAL, 'crbXThrow'], [286, 'crbXReturn'], [298, 'crbXWaveEnd'],
  ],
  final: { f: CRB_X_FINAL, hit: { dmg: 122, stun: 44, kb: [1150, -360], akb: [1100, -420], wb: true, stop: 20, h: 'mid', fx: 'crbXHit', sfx: 'crbXThrow', big: 2 } },
  cam: [[0, 'mid', 1.1], [10, 'attacker', 1.3], [22, 'mid', 0.72], [40, 'mid', 0.7], [56, 'mid', 1.2], [84, 'victim', 1.35], [150, 'mid', 1.15], [170, 'mid', 0.85], [190, 'mid', 1.0], [214, 'victim', 1.2], [258, 'attacker', 1.25], [CRB_X_FINAL, 'mid', 1.0], [CRB_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// a casca nova: sem casca vai quase sempre; com a casca abaixo da metade, troca. Já sai andando no fim do aviso,
// e de longe vai correndo (toque duplo e segura), porque a casca cai do lado mais longe do rival
const CRB_AI_EARLY = 50, CRB_AI_RUN = 200;
function crbAiWant(F) {
  if (!F.crbShell) return 0.9;
  return F.crbShellHp < CRB_SHELLS[F.crbShell].hp * 0.5 ? 0.5 : 0;
}
function crbAiFetch(AI, M, F) {
  const D = F.crbDrop;
  if (!D || D.warn > CRB_AI_EARLY) return undefined;
  const dx = D.x - F.x;
  if (Math.abs(dx) < 24) return undefined;
  const dir = dx > 0 ? IN.RIGHT : IN.LEFT;
  const n = Math.min(40, Math.ceil(Math.abs(dx) / 12));
  AI.plan = Math.abs(dx) > CRB_AI_RUN && F.st !== 'run'
    ? [{ bits: dir, n: 2 }, { bits: 0, n: 2 }, { bits: dir, n: n }]
    : [{ bits: dir, n: n }];
  return 0;
}
function crbAiHook(AI, M, F, O, dist) {
  if (F.crbRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 300 && R() < 0.06) return IN.SUPER;
  const want = crbAiWant(F);
  if (want && F.crbDrop && R() < want) {
    const bits = crbAiFetch(AI, M, F);
    if (bits !== undefined) return bits;
  }
  if (O.y < -90 && O.vy < 400 && dist < 220 && R() < 0.12) return aiPress(AI, F, 'SU');
  // a casca vai quebrar: melhor que vire projétil
  if (F.crbShell && F.crbShellHp <= 34 && dist > 130 && dist < 520 && R() < 0.1) return aiPress(AI, F, 'SB');
  // longe: bolha; meio: tesourada; de vez em quando some na areia e sai embaixo do rival
  if (dist > 280 && dist < 600 && R() < 0.03) return aiPress(AI, F, 'SN');
  if (dist > 180 && dist < 340 && R() < 0.022) return aiPress(AI, F, 'SF');
  if (dist > 160 && dist < 300 && R() < 0.012) {
    AI.plan = [{ bits: IN.SPECIAL | IN.DOWN, n: 2 }, { bits: (F2) => (F2.mv === 'SD' && F2.mf < CRB_DIG_OUT - 2 ? fwdBit(F2) : 0), n: 34 }];
    return 0;
  }
  return undefined;
}

AI_PLUS.crab = {
  plan: 'poke', range: 150, keep: 220,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['SN', 'HF', 'SF'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: crbAiHook,
};
