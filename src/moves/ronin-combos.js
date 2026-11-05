// Rōnin da Lâmina Longa — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada
// direção). Cada combo fluido usa os Cortes que Florescem (ronin.js) de um jeito próprio:
// Leve: → alterna pomo, lâmina, bainha e lâmina andando e fecha num passo de iai que arremessa, com o
// noto florescendo no voo; ↓ a bainha e a lâmina pegam as canelas, um corte levanta e a ōdachi desce
// de ponta, fica cravada no chão e só floresce quando ele a arranca e embainha; ↑ no ar, bainha e
// dois cortes em cruz, a lâmina volta à bainha no ar e o iai aéreo lança alto — as marcas ficam
// abertas e florescem quando ele pousa; ← embainha, atravessa o oponente num passo de iai, crava a
// lâmina para trás sem olhar, vira e ceifa do outro lado.
// Chute: parado é o ritmo quebrado — dois chutes, uma pausa com a mão no cabo, o calcanhar girando,
// o iai no fim do giro e o coice dado no exato clique da bainha; → chute, joelhada, o pomo empurrado
// e a voadora que termina num iai no ar; ↓ a ōdachi cravada vira um poste: dois chutes pendurado no
// cabo e o machado de calcanhar ainda segurando nela; ↑ tesoura, iai no ar, o clique no alto (a flor
// abre em cima dele) e o chute duplo que lança; ← desliza por baixo do oponente, chuta de costas no
// chão, levanta virando com a bainha e ceifa para o outro lado.
'use strict';

Object.assign(CHAR_DEFS.ronin.poses, rnPoses({
  // no ar: a bainha para cima
  rcAirUp: { hip: [0, -88], ln: -4, hd: -12, hF: [-8, -44], hB: [44, -30], fF: [24, -40], fB: [-12, -18], spear: 1, sa: -160, sg: 50, sbw: 0, sw: 1, swa: -60 },
  // fisgar com a bainha e puxar
  rcHook: { hip: [10, -76], ln: 12, hd: -4, hF: [-14, -36], hB: [62, -18], fF: [50, 0], fB: [-44, 0], spear: 1, sa: -166, sg: 50, sbw: 0, sw: 1, swa: 14 },
  rcPull: { hip: [-12, -76], ln: -8, hd: 4, hF: [-12, -30], hB: [-10, 24], fF: [36, 0], fB: [-46, 0], spear: 1, sa: -160, sg: 50, sbw: 0, sw: 1, swa: 160 },
  // estocada para trás sem olhar (ura-tsuki): o quadril afunda, a mão puxa o cabo junto da cintura e
  // a ponta sai reta pelas costas
  rcUra: { hip: [-6, -64], ln: 14, hd: 20, hF: [4, 34], hB: [-14, 36], fF: [44, 0], fB: [-52, 0], spear: 1, sa: 182, sg: 40, sbw: 0, glow: 1 },
  // chutes
  rcSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 18], hB: [-14, 22], fF: [10, 0], fB: [98, -74] },
  rcRoundKick: { hip: [6, -86], ln: -24, hd: 8, hF: [4, 14], hB: [-14, 20], fF: [96, -96], fB: [-10, 0] },
  rcVaultKickW: { hip: [6, -70], ln: 24, hd: -4, hF: [44, -6], hB: [-12, 22], fF: [36, 0], fB: [-40, -10] },
  rcFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-18, 8], hB: [-26, -12], fF: [112, -96], fB: [86, -82], glow: 0.6 },
  rcScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 22], hB: [4, 30], fF: [30, 0], fB: [-36, 0] },
  rcScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 24], hB: [-4, 28], fF: [82, -58], fB: [-42, 0] },
  rcAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [14, -30], hB: [-16, -20], fF: [54, -156], fB: [-8, -40] },
  rcScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [80, -132], fB: [-24, -30] },
  rcScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [18, -40], hB: [-10, -30], fF: [-10, -40], fB: [76, -140] },
  rcDoubleKick: { hip: [0, -84], ln: -40, hd: -16, hF: [24, -34], hB: [-20, -8], fF: [84, -160], fB: [66, -150], glow: 1 },
  rcHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-106, -96] },
  // joelhada com a mão no cabo (a arma embainhada balança na cintura)
  rcKnee: { hip: [12, -86], ln: 2, hd: -4, hF: [30, 44], hB: [-12, 30], fF: [30, -52], fB: [-24, 0], aux: 1 },
  // poste: a ōdachi cravada no chão à frente, as duas mãos no cabo (a mão da frente fica sempre no
  // mesmo ponto do mundo, então a lâmina não sai do lugar); o corpo balança em volta dela
  rcPoleW: { hip: [30, -50], ln: 10, hd: 4, hF: [38, 11], fF: [40, 0], fB: [-34, 0], spear: 1, sa: 86, sg: 46, sb: 10, sbw: 1, glow: 0.4 },
  rcPoleKick: { hip: [44, -74], ln: -24, hd: -10, hF: [54, 32], fF: [150, -104], fB: [136, -80], spear: 1, sa: 86, sg: 46, sb: 10, sbw: 1, glow: 0.6 },
  rcPoleKick2: { hip: [46, -80], ln: -20, hd: -8, hF: [49, 39], fF: [146, -150], fB: [60, -30], spear: 1, sa: 86, sg: 46, sb: 10, sbw: 1, glow: 0.6 },
  rcPoleAxeUp: { hip: [36, -96], ln: 10, hd: -14, hF: [32, 57], fF: [96, -196], fB: [10, -40], spear: 1, sa: 86, sg: 46, sb: 10, sbw: 1, glow: 1 },
  rcPoleAxe: { hip: [40, -84], ln: 22, hd: 10, hF: [17, 42], fF: [124, -60], fB: [0, -20], spear: 1, sa: 86, sg: 46, sb: 10, sbw: 1, glow: 1 },
  // deslize por baixo do oponente: cai para trás com a perna da frente esticada rente ao chão
  rcSlideW: { hip: [-4, -44], ln: 30, hd: 0, hF: [20, 40], hB: [-30, 50], fF: [50, 0], fB: [-40, 0], aux: 1 },
  rcSlide: { hip: [10, -24], ln: -62, hd: 22, hF: [-20, 44], hB: [-34, 48], fF: [100, -12], fB: [40, -2], aux: 1 },
  // deitado de costas, os dois pés sobem por cima da cabeça (para trás: o oponente ficou atrás dele)
  rcUpKickW: { hip: [0, -22], ln: -78, hd: 14, hF: [-10, 50], hB: [-24, 54], fF: [14, -56], fB: [-4, -48], aux: 1 },
  rcUpKick: { hip: [-2, -34], ln: -84, hd: 16, hF: [-6, 54], hB: [-22, 56], fF: [-70, -146], fB: [-50, -138], aux: 1, glow: 0.6 },
}));

const RC_FEET = [RN_LEG, RN_HEEL];

// atravessa o oponente rente ao chão (quadros f0..f0+n-1, acelerando: o golpe pega na entrada) até
// ficar a `gap` do outro lado, sem virar
// (encurralado na parede, fica do lado de cá); quem vira é o golpe, quando quiser
function rnPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.rnPass = { x0: F.x, x1 };
  }
  const V = F.rnPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.rnPass = null;
}
// vira para o oponente (o desenho gira sozinho, achatando no meio do giro)
function rnFaceOpp(F, O) { F.face = sgn(O.x - F.x) || F.face; }

// fecho comum dos combos: chiburi (sacode o sangue), a lâmina deslizando para a bainha e o clique
// no quadro f (o clique é o `bloom` do golpe); devolve as chaves de animação
function rnNotoKeys(f, extra = {}) {
  return [
    [f - 12, Object.assign({ p: 'rVicFlick', gh: 0.4 }, extra), 'snap'],
    [f - 5, Object.assign({ p: 'rVicNoto', sa: -205, hF: [26, 30], hd: 10, glow: 0.3 }, extra), 'o'],
    [f, Object.assign({ p: 'rsXClick', hd: 14, glow: 0.7 }, extra), 'snap'],
    [f + 4, Object.assign({ p: 'rsXClick', hd: 20 }, extra)],
  ];
}

Object.assign(MOVES.ronin, {
  // ---------- leve → : avanço ----------
  // o pomo estala de novo, deslizando atrás do empurrão
  LF2: {
    name: 'Segunda Estocada', s: 6, a: 3, r: 15,
    anim: [[0, 'rpStep'], [2, { p: 'rpStepW', gh: 0.3 }, 'o'], [6, { p: 'rpStep', hip: [26, -62], hF: [74, 0], gh: 0.8 }, 'snap'], [9, { p: 'rpStep', gh: 0.3 }], [16, { p: 'rpStep', hip: [14, -68], hF: [50, 22], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: RN_FIST_ARM, pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'tsuka', sfx: 'L' }],
    ev: [[2, 'rnStep']],
  },
  // caminho do pomo e da lâmina: cada passo é uma arma diferente — o pomo, um iai (marca), a bainha
  // de revés, um corte em diagonal (marca); ele embainha andando e o passo de iai final arremessa
  // (duas marcas); o noto floresce tudo com o oponente ainda voando para a parede
  LCF: {
    name: 'Caminho do Pomo e da Lâmina', s: 4, a: 24, r: 28, multi: true,
    anim: [
      [0, 'rpStep'], [2, { p: 'rTsukaW', gh: 0.2 }, 'o'], [4, { p: 'rTsuka', hip: [16, -72], gh: 0.6 }, 'snap'],
      [6, { p: 'rIaiW', gh: 0.2 }, 'o'], [8, { p: 'rIai', gh: 1 }, 'snap'],
      [10, { p: 'rSayaW', gh: 0.2 }, 'o'], [12, { p: 'rSaya', gh: 0.7 }, 'snap'],
      [14, { p: 'rpDiagW', gh: 0.2 }, 'o'], [16, { p: 'rpDiag', gh: 0.8 }, 'snap'],
      [18, { p: 'rsLunaW', gh: 0.2 }, 'o'], [21, { p: 'rsLunaW', hip: [-24, -60], glow: 1 }],
      [23, { p: 'rsLunaDash', gh: 1 }, 'snap'], [30, { p: 'rsLunaDash', gh: 0.4 }],
      ...rnNotoKeys(45), [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 230], [16, 200], [18, 0], [21, 0], [22, 1250], [27, 760], [30, 100], [32, 0]],
    hits: [
      { f: 4, n: 2, seg: RN_FIST_ARM, pad: 16, dmg: 14, stun: 20, bstun: 9, kb: [140, 0], stop: 3, h: 'mid', fx: 'tsuka', sfx: 'L' },
      { f: 8, n: 2, seg: RN_LINE, pad: 16, dmg: 18, stun: 20, bstun: 9, kb: [140, 0], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 12, n: 2, seg: RN_SAYA_ARM, pad: 17, dmg: 16, stun: 20, bstun: 9, kb: [140, 0], stop: 3, h: 'mid', fx: 'saya', sfx: 'K' },
      { f: 16, n: 2, seg: RN_LINE, pad: 16, dmg: 18, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 23, n: 5, seg: RN_LINE, pad: 20, dmg: 52, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, mk: 2 },
    ],
    ev: [[6, 'iaiDraw'], [8, 'iaiFlash'], [18, 'rnStill'], [22, 'rnDash'], [23, 'iaiFlash']],
    bloom: 45,
    cancel: ['X'], cw: [24, 48],
  },

  // ---------- leve ↓ : rasteira ----------
  // a bainha sobe por cima e desce estalando nas canelas de novo
  LD2: {
    name: 'Bainha Baixa Dupla', s: 6, a: 3, r: 15,
    anim: [[0, 'rpSayaLow'], [3, { p: 'rpSayaLowW', swa: -120, hB: [20, -10], gh: 0.3 }, 'o'], [6, { p: 'rpSayaLow', swa: 24, gh: 0.8 }, 'snap'], [9, { p: 'rpSayaLow', gh: 0.3 }], [16, { p: 'rpSayaLow', hip: [0, -52], swa: 60, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: RN_SAYA_ARM, pad: 16, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'saya', sfx: 'K' }],
  },
  // lâmina sepultada: a bainha e a lâmina pegam as canelas (uma marca), um corte curto levanta o
  // oponente (uma marca), o rōnin salta e a ōdachi desce de ponta (duas marcas) cravando-o no chão; a
  // lâmina fica sepultada até ele arrancá-la e embainhar — o clique floresce tudo no quique
  LCD: {
    name: 'Lâmina Sepultada', s: 4, a: 23, r: 29, multi: true,
    anim: [
      [0, 'rpSayaLow'], [2, { p: 'rpSayaLowW', gh: 0.2 }, 'o'], [4, { p: 'rpSayaLow', gh: 0.8 }, 'snap'],
      [6, { p: 'rpLowCutW', sa: 190, gh: 0.2 }, 'o'], [9, { p: 'rpLowCut', gh: 0.8 }, 'snap'],
      [11, { p: 'rRiseW', hip: [-2, -52] }, 'o'], [13, { p: 'rRiseHit', gh: 0.8 }, 'snap'],
      [16, { p: 'rsPlungeW', gh: 0.3 }, 'o'], [20, { p: 'rsPlungeW', hip: [0, -98], glow: 1 }],
      [22, { p: 'rsPlunge', gh: 1 }, 'snap'], [26, { p: 'rsStab', gh: 0.4 }, 'o'], [32, { p: 'rsStab', hip: [2, -56], glow: 0.6 }],
      [36, { p: 'rsStabW', gh: 0.3 }, 'o'], ...rnNotoKeys(47).slice(1), [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [10, 160], [12, 0], [26, 0]],
    impulse: [[13, -900, 330], [22, 1500, 60]],
    hits: [
      { f: 4, n: 2, seg: RN_SAYA_ARM, pad: 16, dmg: 16, stun: 20, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'saya', sfx: 'K' },
      { f: 9, n: 2, seg: RN_LINE, pad: 18, dmg: 20, stun: 22, bstun: 10, kb: [60, 0], stop: 3, h: 'low', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 13, n: 3, seg: RN_LINE, pad: 18, dmg: 22, stun: 26, bstun: 10, kb: [40, -480], akb: [40, -480], stop: 4, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 22, n: 5, seg: [RN_LINE, RN_LEG], pad: 22, dmg: 56, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1000], kd: true, gb: true, stop: 10, h: 'high', fx: 'cutHuge', sfx: 'H', big: 2, mk: 2 },
    ],
    ev: [[6, 'iaiDraw'], [13, 'bladeArc'], [22, 'bladeArc'], [26, 'bladeQuake'], [36, 'rnPull']],
    bloom: 47,
    cancel: ['X'], cw: [27, 50],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e a bainha estala para cima
  LU2: {
    name: 'Salto da Bainha', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'rpSayaUp'], [2, { p: 'rCrouch', gh: 0.2 }, 'o'], [4, { p: 'rcAirUp', gh: 0.6 }, 'o'], [7, { p: 'rcAirUp', hB: [48, -50], swa: -74, gh: 0.8 }, 'snap'], [11, { p: 'rcAirUp', gh: 0.3 }], [20, { p: 'rFall', gh: 0 }, 'sine'], [30, 'rFall']],
    // salto curto atrás do lançado; no ar o rōnin alcança o oponente (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: RN_SAYA_ARM, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'saya', sfx: 'K' }],
    ev: [[3, 'rnStep']],
  },
  // pétalas ao céu: no ar a bainha estala para cima, dois cortes em cruz (uma marca cada), a lâmina
  // volta à bainha no ar e o iai aéreo lança alto (duas marcas); ele cai rápido e embainha ao pousar
  // — as marcas florescem lá em cima, no oponente que ainda sobe
  LCU: {
    name: 'Pétalas ao Céu', s: 3, a: 23, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'rcAirUp'], [1, { p: 'rsAirSayaW', gh: 0.2 }, 'o'], [3, { p: 'rsAirSaya', gh: 0.7 }, 'snap'],
      [5, { p: 'rsAirCutW', gh: 0.2 }, 'o'], [7, { p: 'rsAirDiag', gh: 0.9 }, 'snap'],
      [9, { p: 'rsAirDiag', sa: 120, gh: 0.3 }, 'o'], [11, { p: 'rsMoonHit', hip: [0, -90], gh: 0.9 }, 'snap'],
      [14, { p: 'rsAirNoto', gh: 0.2 }, 'o'], [16, { p: 'rsAirIaiW', glow: 1 }, 'snap'], [18, { p: 'rsAirIaiW', hip: [0, -94], glow: 1 }],
      [20, { p: 'rsAirIai', sa: -30, hF: [64, -24], gh: 1 }, 'snap'], [25, { p: 'rsAirIaiEnd', gh: 0.4 }], [30, { p: 'rsAirNoto', gh: 0 }, 'o'], [36, { p: 'rsAirIaiW' }, 'o'], [50, RS_AIR, 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -460, 30], [27, 1100, 40]],
    hits: [
      { f: 3, n: 2, seg: RN_SAYA, pad: 18, dmg: 18, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'saya', sfx: 'K' },
      { f: 7, n: 2, seg: RN_LINE, pad: 18, dmg: 20, stun: 26, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 11, n: 2, seg: RN_LINE, pad: 18, dmg: 20, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 20, n: 5, seg: RN_LINE, pad: 20, dmg: 56, stun: 40, kb: [160, -1150], akb: [160, -1150], stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, mk: 2 },
    ],
    ev: [[5, 'iaiDraw'], [11, 'bladeArc'], [16, 'rnStill'], [20, 'iaiFlash']],
    onLand(M, F, O) { emit(M, 'mvfx', F, { name: 'rnLandNoto', o: {}, mv: 'LCU' }); rnBloom(M, F, O); },
    cancel: ['X'], cw: [21, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo e a bainha fisga o pescoço do oponente, puxando-o de volta
  LB2: {
    name: 'Gancho da Bainha', s: 8, a: 4, r: 17,
    anim: [[0, 'rpHopBack'], [2, { p: 'rpSayaUpW', turn: 0.15, swa: 140 }, 'o'], [5, { p: 'rpSayaUp', turn: 0.85, swa: 40, gh: 0.6 }, 'i2'], [8, { p: 'rcHook', turn: 2, gh: 0.8 }, 'o'], [11, { p: 'rcHook', turn: 2, gh: 0.3 }], [15, { p: 'rcPull', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: RN_SAYA_ARM, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'saya', sfx: 'K' }],
    ev: [[3, 'iaiDraw']],
  },
  // travessia do noto: a lâmina volta à bainha, o passo de iai atravessa o oponente (uma marca), do
  // outro lado ele crava a ponta para trás sem olhar (uma marca), vira e a ceifa (duas marcas) manda o
  // oponente embora do novo lado; o noto floresce tudo
  LCB: {
    name: 'Travessia do Noto', s: 3, a: 22, r: 27, multi: true,
    anim: [
      [0, 'rcPull'], [2, { p: 'rsLunaW', gh: 0.2 }, 'o'], [4, { p: 'rsLunaDash', gh: 1 }, 'snap'], [8, { p: 'rsLunaDash', gh: 0.8 }],
      [10, { p: 'rsLunaPass', gh: 0.5 }, 'o'], [12, { p: 'rcUra', gh: 0.8 }, 'snap'], [15, { p: 'rcUra', gh: 0.2 }],
      [17, { p: 'rSweepW', glow: 1, gh: 0.2 }, 'o'], [19, { p: 'rSweepW', hip: [-20, -70], glow: 1 }], [21, { p: 'rSweep', gh: 1 }, 'snap'], [27, { p: 'rSweepEnd', gh: 0.3 }],
      ...rnNotoKeys(42), [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [20, 0], [21, 260], [25, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      rnPassThrough(M, F, O, f, 4, 6, 96);
      if (f === 15) rnFaceOpp(F, O);
    },
    hits: [
      { f: 5, n: 3, seg: RN_LINE, pad: 18, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 12, n: 3, seg: RN_LINE, pad: 18, dmg: 26, stun: 40, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'cutBig', sfx: 'slash', mk: 1 },
      { f: 21, n: 4, seg: RN_LINE, pad: 20, dmg: 60, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, mk: 2 },
    ],
    ev: [[2, 'rnStill'], [4, 'iaiFlash'], [4, 'rnDash'], [12, 'bladeArc'], [21, 'bladeArc']],
    bloom: 42,
    cancel: ['X'], cw: [22, 44],
  },

  // ---------- chute parado ----------
  // troca a perna e solta o chute de trás, entrando
  K2: {
    name: 'Chute Trocado', s: 7, a: 4, r: 17,
    anim: [[0, 'rKick'], [3, { p: 'rKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'rcSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'rcSwitchKick', gh: 0.3 }], [18, { p: 'rKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: RN_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
  },
  // clique e coice: o ritmo quebrado — dois chutes rápidos, uma pausa com a mão no cabo, o calcanhar
  // girando, o iai no fim do giro (duas marcas) e, de costas, o coice dado no exato clique da bainha:
  // o oponente leva o coice e a flor no mesmo instante
  KC: {
    name: 'Clique e Coice', s: 3, a: 31, r: 18, multi: true,
    anim: [
      [0, 'rcSwitchKick'], [1, { p: 'rKickW', gh: 0.2 }, 'o'], [3, { p: 'rKick', gh: 0.7 }, 'snap'],
      [5, { p: 'rpChamber', gh: 0.2 }, 'o'], [7, { p: 'rcRoundKick', gh: 0.7 }, 'snap'],
      [9, { p: 'rpChamber', aux: 1, gh: 0 }, 'o'], [14, { p: 'rpChamber', aux: 1, hd: 8, glow: 0.8 }, 'sine'],
      [15, { p: 'rpChamber', turn: 0.5 }, 'i2'], [17, { p: 'rpBackKick', turn: 1, gh: 0.8 }, 'snap'],
      [18, { p: 'rIaiW', turn: 1.6, gh: 0.3 }, 'i2'], [20, { p: 'rIai', turn: 2, gh: 1 }, 'snap'], [22, { p: 'rIaiEnd', turn: 2, gh: 0.3 }],
      [25, { p: 'rVicNoto', turn: 2, sa: -205, hF: [26, 30], glow: 0.4 }, 'o'], [28, { p: 'rpChamber', turn: 2.6, glow: 1 }, 'i2'],
      [30, { p: 'rpBackKick', turn: 3, glow: 1, gh: 1 }, 'snap'], [35, { p: 'rpBackKick', turn: 3.1, gh: 0.3 }],
      [43, { p: 'ready', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [1, 220], [8, 120], [9, 0], [15, 0], [16, 160], [21, 120], [23, 0], [28, 0], [29, 220], [32, 0]],
    hits: [
      { f: 3, n: 2, seg: RN_LEG, pad: 20, dmg: 22, stun: 22, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 7, n: 2, seg: RN_LEG, pad: 20, dmg: 22, stun: 30, bstun: 10, kb: [90, 0], stop: 4, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 17, n: 2, seg: RN_HEEL, pad: 22, dmg: 22, stun: 26, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 20, n: 3, seg: RN_LINE, pad: 18, dmg: 26, stun: 26, bstun: 10, kb: [60, -460], akb: [60, -480], stop: 4, h: 'mid', fx: 'cut', sfx: 'slash', mk: 2 },
      { f: 30, n: 4, seg: RN_HEEL, pad: 24, dmg: 44, stun: 36, bstun: 16, kb: [780, -420], akb: [780, -440], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[9, 'rnStill'], [18, 'iaiDraw'], [20, 'iaiFlash']],
    bloom: 31,
    cancel: ['X'], cw: [31, 46],
  },

  // ---------- chute → : avanço ----------
  // segunda voadora, correndo atrás de quem foi empurrado
  KF2: {
    name: 'Chute Voador', s: 7, a: 5, r: 18,
    anim: [[0, 'rpSideKick'], [3, { p: 'rcVaultKickW', gh: 0.3 }, 'o'], [7, { p: 'rcFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'rcFlyKick', gh: 0.3 }], [19, { p: 'rLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: RC_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[3, 'rnStep']],
  },
  // avanço do pomo: chute lateral, joelhada, o pomo empurrado à frente pelo quadril e a voadora; no
  // ar, depois do chute, sai o iai que arremessa (duas marcas); pousa, sacode o sangue e o noto
  // floresce tudo
  KCF: {
    name: 'Avanço do Pomo', s: 3, a: 23, r: 30, multi: true,
    anim: [
      [0, 'rcFlyKick'], [1, { p: 'rpCraneW', gh: 0.2 }, 'o'], [3, { p: 'rpSideKick', gh: 0.7 }, 'snap'],
      [5, { p: 'rKickW', aux: 1, gh: 0.2 }, 'o'], [7, { p: 'rcKnee', gh: 0.7 }, 'snap'],
      [9, { p: 'rTsukaW', gh: 0.2 }, 'o'], [11, { p: 'rTsuka', gh: 0.7 }, 'snap'],
      [13, { p: 'rcVaultKickW', gh: 0.2 }, 'o'], [17, { p: 'rcFlyKick', gh: 1 }, 'snap'],
      [19, { p: 'rsAirIaiW', glow: 1 }, 'o'], [22, { p: 'rsAirIai', gh: 1 }, 'snap'], [28, { p: 'rsAirIaiEnd', gh: 0.3 }],
      [33, { p: 'rLand', spear: 1, sa: -150, sg: 54, sbw: 0, gh: 0 }, 'o'], ...rnNotoKeys(47), [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [12, 220], [13, 0], [15, 620], [22, 380], [26, 0]],
    impulse: [[14, -480]],
    hits: [
      { f: 3, n: 2, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 22, stun: 20, bstun: 10, kb: [140, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 7, n: 2, seg: ['hip', 'kF'], pad: 22, dmg: 20, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 11, n: 2, seg: RN_FIST_ARM, pad: 17, dmg: 18, stun: 24, bstun: 10, kb: [130, 0], stop: 4, h: 'high', fx: 'tsuka', sfx: 'L' },
      { f: 17, n: 3, seg: RC_FEET, pad: 22, dmg: 24, stun: 26, bstun: 10, kb: [110, 0], akb: [110, -300], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 22, n: 4, seg: RN_LINE, pad: 20, dmg: 48, stun: 36, bstun: 16, kb: [1050, -260], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, mk: 2 },
    ],
    ev: [[13, 'rnStep'], [19, 'iaiDraw'], [22, 'iaiFlash']],
    bloom: 47,
    cancel: ['X'], cw: [23, 50],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, o pé sobe como pá e levanta de novo quem a rasteira derrubou
  KD2: {
    name: 'Pá do Rōnin', s: 5, a: 4, r: 17,
    anim: [[0, 'rSweepLow'], [2, { p: 'rcScoopW', gh: 0.2 }, 'o'], [5, { p: 'rcScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'rcScoopKick', gh: 0.3 }], [16, { p: 'rcScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: RN_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'hit', sfx: 'K' }],
  },
  // pivô da ōdachi: a lâmina é cravada no chão à frente (uma marca) e vira um poste — pendurado no
  // cabo, dois chutes balançando em volta dela e o machado de calcanhar, ainda segurando, que crava o
  // oponente no chão; ele arranca a lâmina, embainha e o clique floresce tudo no quique
  KCD: {
    name: 'Pivô da Ōdachi', s: 3, a: 23, r: 30, multi: true,
    anim: [
      [0, 'rcScoopKick'], [1, { p: 'rsStabW', gh: 0.2 }, 'o'], [3, { p: 'rsStab', gh: 1 }, 'snap'],
      [6, { p: 'rcPoleW', gh: 0.2 }, 'o'], [9, { p: 'rcPoleKick', gh: 0.9 }, 'snap'],
      [12, { p: 'rcPoleW', gh: 0.2 }, 'o'], [15, { p: 'rcPoleKick2', gh: 0.9 }, 'snap'],
      [19, { p: 'rcPoleAxeUp', gh: 0.3 }, 'o'], [22, { p: 'rcPoleAxe', gh: 1 }, 'snap'], [27, { p: 'rcPoleAxe', gh: 0.2 }],
      [31, { p: 'rcPoleW' }, 'o'], [35, { p: 'rsStabW', gh: 0.3 }, 'o'], ...rnNotoKeys(46).slice(1), [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [4, 0]],
    hits: [
      { f: 3, n: 3, seg: RN_LINE, pad: 20, dmg: 24, stun: 26, bstun: 10, kb: [30, -300], akb: [30, -280], stop: 4, h: 'low', fx: 'cut', sfx: 'slash', mk: 1 },
      { f: 9, n: 3, seg: RC_FEET, pad: 22, dmg: 30, stun: 26, bstun: 10, kb: [40, -320], akb: [40, -320], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 15, n: 3, seg: RN_LEG, pad: 24, dmg: 28, stun: 28, bstun: 10, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 22, n: 4, seg: [RN_LEG, RN_HEEL], pad: 26, dmg: 50, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1000], kd: true, gb: true, stop: 10, h: 'high', fx: 'cutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[1, 'iaiDraw'], [3, 'bladeQuake'], [22, 'rnStomp'], [35, 'rnPull']],
    bloom: 46,
    cancel: ['X'], cw: [23, 50],
  },

  // ---------- chute ↑ : lançador ----------
  // pula e sobe atrás do lançado com o pé para cima
  KU2: {
    name: 'Subida do Rōnin', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'rpCrescent'], [2, { p: 'rTuck', gh: 0.3 }, 'o'], [6, { p: 'rcAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'rcAirKickUp', gh: 0.3 }], [18, { p: 'rFall', gh: 0 }, 'o'], [28, 'rFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: RN_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'rnStep']],
  },
  // florada no céu: tesoura no ar, o iai aéreo (duas marcas), a lâmina volta à bainha no alto e o
  // clique faz a flor abrir em cima dele; o chute duplo lança o oponente ainda florescendo
  KCU: {
    name: 'Florada no Céu', s: 3, a: 23, r: 20, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'rcAirKickUp'], [1, { p: 'rTuck', gh: 0.3 }, 'o'], [3, { p: 'rcScissorA', gh: 0.8 }, 'snap'],
      [5, { p: 'rTuck' }, 'o'], [7, { p: 'rcScissorB', gh: 0.8 }, 'snap'],
      [9, { p: 'rsAirIaiW', gh: 0.2 }, 'o'], [11, { p: 'rsAirIai', sa: -20, gh: 1 }, 'snap'],
      [14, { p: 'rsAirNoto', gh: 0.3 }, 'o'], [17, { p: 'rsAirIaiW', glow: 1 }, 'snap'],
      [19, { p: 'rTuck', glow: 1 }, 'o'], [22, { p: 'rcDoubleKick', gh: 1, rot: 4 }, 'snap'], [28, { p: 'rcDoubleKick', gh: 0.5, rot: -24 }],
      [46, { p: 'rFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[1, -680, 40], [18, -520, 20]],
    hits: [
      { f: 3, n: 2, seg: RC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 7, n: 2, seg: RC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 11, n: 3, seg: RN_LINE, pad: 18, dmg: 26, stun: 30, kb: [30, -520], akb: [30, -520], stop: 4, h: 'mid', fx: 'cut', sfx: 'slash', mk: 2 },
      { f: 22, n: 4, seg: RC_FEET, pad: 24, dmg: 56, stun: 36, kb: [240, -1200], akb: [240, -1200], stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'K', big: 2 },
    ],
    ev: [[9, 'iaiDraw'], [11, 'iaiFlash'], [22, 'rnStep']],
    bloom: 17,
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Calcanhar do Rōnin', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'rpBackKick', turn: 2 }], [3, { p: 'rpChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'rcHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'rcHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: RN_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    ev: [[2, 'rnDash']],
  },
  // deslize sob a lâmina: escorrega por baixo do oponente (levanta-o pelas canelas) e fica do outro
  // lado, de costas; deitado, os dois pés sobem por cima da cabeça; levanta virando com a bainha de
  // revés e a ceifa (duas marcas) o manda embora do novo lado; o noto floresce tudo
  KCB: {
    name: 'Deslize sob a Lâmina', s: 3, a: 29, r: 24, multi: true,
    anim: [
      [0, 'rcHookKick'], [2, { p: 'rcSlideW', gh: 0.3 }, 'o'], [4, { p: 'rcSlide', gh: 1 }, 'snap'], [10, { p: 'rcSlide', gh: 0.5 }],
      [12, { p: 'rcUpKickW', gh: 0.2 }, 'o'], [14, { p: 'rcUpKick', gh: 0.9 }, 'snap'], [16, { p: 'rcUpKick', gh: 0.3 }],
      [19, { p: 'rIaiW', gh: 0 }, 'o'], [20, { p: 'rSayaW', gh: 0.2 }, 'o'], [22, { p: 'rSaya', gh: 0.8 }, 'snap'],
      [24, { p: 'rSweepW', glow: 1, gh: 0.2 }, 'o'], [28, { p: 'rSweep', gh: 1 }, 'snap'], [33, { p: 'rSweepEnd', gh: 0.3 }],
      ...rnNotoKeys(47), [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [4, 0], [27, 0], [28, 240], [31, 0]],
    noPush: [2, 18],
    script(M, F, O, f) {
      rnPassThrough(M, F, O, f, 4, 7, 100);
      if (f === 18) rnFaceOpp(F, O);
    },
    hits: [
      { f: 5, n: 4, seg: RN_LEG, pad: 22, dmg: 26, stun: 40, bstun: 12, kb: [0, -440], akb: [0, -460], stop: 4, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 14, n: 3, seg: RC_FEET, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [0, -460], akb: [10, -460], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 22, n: 2, seg: RN_SAYA_ARM, pad: 18, dmg: 22, stun: 26, bstun: 10, kb: [20, -420], akb: [20, -420], stop: 4, h: 'mid', fx: 'saya', sfx: 'K' },
      { f: 28, n: 4, seg: RN_LINE, pad: 20, dmg: 54, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'cutHuge', sfx: 'H', big: 2, mk: 2 },
    ],
    ev: [[2, 'rnStep'], [4, 'rnSlide'], [20, 'iaiDraw'], [28, 'bladeArc']],
    bloom: 47,
    cancel: ['X'], cw: [29, 50],
  },
});

// todo golpe do rōnin passa pelo roteiro das marcas (rnTrack, em ronin.js) antes do roteiro próprio
for (const id in MOVES.ronin) {
  const d = MOVES.ronin[id], own = d.script;
  d.script = own ? (M, F, O, f) => { rnTrack(M, F, O, f, d); own(M, F, O, f); } : (M, F, O, f) => rnTrack(M, F, O, f, d);
}
