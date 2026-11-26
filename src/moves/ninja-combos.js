// Ninja da Sombra — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// → investidas com pós-imagens e "mil cortes"; ↓ cortes rasantes e adaga cravada no chão;
// ↑ salto lunar atrás do oponente e mergulho; ← corrente de sombra que puxa e mortal por cima dele.
// Nos chutes: chute trocado, clones de sombra chutando junto, rasteira em pá e eclipse no ar.
'use strict';

Object.assign(CHAR_DEFS.ninja.poses, njPoses({
  // ---- cortes ----
  // ↑ corte lunar (subida): a kunai já virou para a frente e o punho sobe à altura do queixo do oponente
  nRiseCut: { hip: [12, -70], ln: 10, hd: -20, hF: [66, -30], hB: [-30, 14], fF: [56, 0], fB: [-46, -8], swa: -44 },
  // corte fantasma: sai da sombra agachado, cabeça baixa, a mão de trás em selo no peito e a lâmina passando rente
  nDashCutW: { hip: [-10, -58], ln: 20, hd: -6, hF: [-24, -4], hB: [20, -24], fF: [48, 0], fB: [-54, -4], swa: 40 },
  nDashCut: { hip: [24, -50], ln: 46, hd: -18, hF: [62, 16], hB: [16, -20], fF: [70, 0], fB: [-62, -6], swa: 160 },
  // estocada a duas mãos: a kunai gira para a frente, a mão de trás empurra o cabo
  nStabW: { hip: [-6, -58], ln: 14, hd: -4, hF: [-20, 10], hB: [20, -20], fF: [52, 0], fB: [-52, -3], swa: 0 },
  nStab: { hip: [24, -58], ln: 34, hd: -12, hF: [64, -10], hB: [52, -4], fF: [70, 0], fB: [-56, -4], swa: -6 },
  // presa da serpente: enrolado rente ao chão e o revés que sobe pelo tornozelo
  nLowCutW: { hip: [-14, -36], ln: 46, hd: -12, hF: [-14, 34], hB: [24, 40], fF: [42, 0], fB: [-48, -4], swa: 175 },
  nLowCut2: { hip: [16, -30], ln: 54, hd: -24, hF: [62, 40], hB: [-24, 46], fF: [66, 0], fB: [-60, -4], swa: 168 },
  // no ar: corte subindo (kunai para a frente), corte descendo (invertida), mergulho com a lâmina e o corte de cabeça
  // para baixo do mortal por cima
  nAirCutUp: { hip: [0, -90], ln: -14, hd: -22, hF: [56, -44], hB: [-34, 18], fF: [20, -30], fB: [-24, -52], swa: -50 },
  nAirCutDown: { hip: [0, -88], ln: 40, hd: 14, hF: [60, 36], hB: [-30, -30], fF: [30, -34], fB: [-28, -50], swa: 76 },
  nDiveCut: { hip: [0, -92], ln: 56, hd: 20, hF: [52, 56], hB: [-44, -30], fF: [-10, -48], fB: [-36, -30], swa: 84 },
  nOverCut: { hip: [0, -86], ln: 20, hd: 10, hF: [30, -72], hB: [-30, 24], fF: [24, -50], fB: [0, -44], swa: -100 },
  // corrente de sombra: gira a corrente por cima da cabeça, lança e puxa com as duas mãos, deitado para trás
  nChainW: { hip: [-18, -64], ln: -20, hd: 4, hF: [-26, -30], hB: [30, -6], fF: [42, 0], fB: [-52, -3], swa: -30 },
  nChainThrow: { hip: [10, -68], ln: 24, hd: -12, hF: [62, -30], hB: [-30, 10], fF: [56, 0], fB: [-48, -3], swa: -20 },
  nChainPull: { hip: [-22, -62], ln: -24, hd: 8, hF: [-16, 4], hB: [-34, 12], fF: [44, 0], fB: [-54, -3], swa: 160 },
  // as duas mãos erguem a kunai antes de cravar (no ar)
  nGroundStabW: { hip: [0, -98], ln: 10, hd: -6, hF: [16, -58], hB: [8, -54], fF: [20, -50], fB: [-10, -36], swa: 100 },
  // ---- chutes ----
  nSwitchW: { hip: [-16, -76], ln: -30, hd: 8, hF: [16, -26], hB: [-40, -6], fF: [8, -2], fB: [22, -50], swa: 110 },
  nSwitchKick: { hip: [-4, -84], ln: -26, hd: 8, hF: [20, -30], hB: [-30, 0], fF: [-14, -2], fB: [86, -64], swa: 110 },
  nSideKick: { hip: [-12, -82], ln: -42, hd: 18, hF: [10, -26], hB: [-40, -6], fF: [92, -64], fB: [-14, -2], swa: 110 },
  nLowKick: { hip: [-12, -56], ln: 4, hd: 6, hF: [24, -20], hB: [-30, 20], fF: [88, -14], fB: [-30, -2], swa: 110 },
  nScoopW: { hip: [-10, -46], ln: 14, hd: 0, hF: [20, 10], hB: [-36, 34], fF: [70, -2], fB: [-36, -2], swa: 140 },
  nScoop: { hip: [-6, -56], ln: -34, hd: -10, hF: [14, 30], hB: [-40, 34], fF: [62, -92], fB: [-40, -2], swa: 150 },
  nSpinKick: { hip: [-4, -52], ln: 36, hd: 8, hF: [36, 48], hB: [14, 52], fF: [92, -38], fB: [-26, -2], swa: 120 },
  nSpinKickHi: { hip: [-4, -70], ln: 22, hd: 6, hF: [30, 36], hB: [8, 44], fF: [92, -98], fB: [-24, -2], swa: 120 },
  nAxeUp: { hip: [0, -92], ln: -24, hd: -14, hF: [24, -10], hB: [-34, 10], fF: [34, -176], fB: [-10, -30], swa: 130 },
  nAxeDown: { hip: [6, -84], ln: 32, hd: 14, hF: [16, 30], hB: [-34, -24], fF: [78, -6], fB: [-16, -30], swa: 140 },
  nAirKickB: { hip: [0, -88], ln: -24, hd: 6, hF: [20, -28], hB: [-36, 6], fF: [-6, -40], fB: [78, -26], swa: 110 },
  nDoubleKick: { hip: [0, -92], ln: -54, hd: 22, hF: [-14, -34], hB: [-30, -22], fF: [96, -70], fB: [86, -50], swa: 200 },
  nHeelHook: { hip: [-4, -84], ln: -34, hd: 12, hF: [12, -30], hB: [-30, 8], fF: [14, -2], fB: [96, -86], swa: 110 },
  nCartwheel: { hip: [0, -86], ln: 0, hd: 4, hF: [14, 68], hB: [-12, 70], fF: [48, -150], fB: [-50, -146], swa: 150 },
  // chute em pulo girando (estrela negra): a perna de trás sai do chão, os braços sobem
  nTornado: { hip: [-4, -90], ln: -30, hd: 14, hF: [-20, -36], hB: [-40, 10], fF: [90, -82], fB: [-10, -24], swa: 210 },
}));
// o corte por cima (LCB) passa de cabeça para baixo em quatro quadros: aqui o braço vai esticado até o fim, sem o limite
// de njFit (que existe para as pausas longas), para a lâmina descer até onde descia antes
CHAR_DEFS.ninja.poses.nOverCut.hF = [30, -72];

// corte que pega o oponente colado (ombro, braço e adaga)
const NJ_CUT = [['sh', 'eF', 'hF', 'swTip']];

// arco roteirizado por cima do oponente: sai de onde está (no chão ou no ar), passa sobre a cabeça
// dele com altura `h` e pousa do outro lado em `n` quadros, virando para ele ao pousar
function njVault(M, F, O, f, f0, n, h) {
  if (f === f0) { F.njVault = [F.x, F.y]; emit(M, 'mvfx', F, { name: 'shadowVault', o: {}, mv: F.mv }); }
  if (f < f0 || f > f0 + n || !F.njVault) return;
  const lim = ARENA.half - ARENA.wallPad;
  const u = (f - f0) / n, x0 = F.njVault[0], y0 = F.njVault[1];
  F.x = lerp(x0, clamp(O.x + F.face * 76, -lim, lim), Ease.sine(u));
  F.y = Math.min(0, lerp(y0, 0, u) - 4 * h * u * (1 - u));
  F.vx = 0; F.vy = 0;
  if (f === f0 + n && sgn(O.x - F.x) === -F.face) F.face = -F.face;
}

Object.assign(MOVES.ninja, {
  // → ×2: some na sombra e reaparece com um corte de revés
  LF2: {
    name: 'Corte Fantasma', s: 4, a: 3, r: 12,
    anim: [[0, { p: 'nDart', gh: 0.3 }], [2, { p: 'nDashCutW', gh: 0.8 }, 'o'], [4, { p: 'nDashCut', gh: 1 }, 'snap'], [7, { p: 'nDashCut', gh: 0.4 }], [12, { p: 'nSlash1F', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [1, 900], [5, 300], [8, 0]],
    hits: [{ f: 4, n: 3, seg: NJ_CUT, pad: 17, dmg: 30, stun: 19, bstun: 11, kb: [190, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' }],
  },
  // → ×3: quatro cortes andando para a frente e a investida que arremessa para a parede
  LCF: {
    name: 'Mil Cortes', s: 3, a: 26, r: 17, multi: true,
    anim: [
      [0, 'nDashCut'], [2, { p: 'nSlash1W', gh: 0.8 }, 'o'], [3, { p: 'nSlash1', gh: 1 }, 'snap'],
      [6, { p: 'nSlash2W', gh: 0.8 }, 'o'], [8, { p: 'nSlash2', gh: 1 }, 'snap'],
      [11, { p: 'nStabW', gh: 0.8 }, 'o'], [13, { p: 'nStab', gh: 1 }, 'snap'],
      [16, { p: 'nDashCutW', gh: 0.8 }, 'o'], [18, { p: 'nDashCut', gh: 1 }, 'snap'],
      [21, { p: 'nLungeW', gh: 0.3 }, 'o'], [25, { p: 'nLunge', gh: 1 }, 'snap'], [30, { p: 'nLunge', gh: 0.5 }], [38, { p: 'nZanshin', gh: 0 }, 'o'], [46, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 380], [19, 380], [21, 0], [24, 0], [25, 1250], [29, 200], [31, 0]],
    hits: [
      { f: 3, n: 2, seg: NJ_CUT, pad: 16, dmg: 16, stun: 18, bstun: 10, kb: [60, 0], stop: 2, h: 'mid', fx: 'shadow', sfx: 'swish' },
      { f: 8, n: 2, seg: NJ_CUT, pad: 16, dmg: 16, stun: 18, bstun: 10, kb: [60, 0], stop: 2, h: 'mid', fx: 'shadow', sfx: 'swish' },
      { f: 13, n: 2, seg: NJ_CUT, pad: 16, dmg: 18, stun: 18, bstun: 10, kb: [60, 0], stop: 2, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 18, n: 2, seg: NJ_CUT, pad: 16, dmg: 18, stun: 22, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 25, n: 4, seg: [['hip', 'sh', 'eF', 'hF', 'swTip']], pad: 24, dmg: 50, stun: 34, bstun: 16, kb: [760, -260], akb: [760, -300], wb: true, stop: 10, h: 'mid', fx: 'shadowHuge', sfx: 'slash', big: 2 },
    ],
    ev: [[24, 'shadowDash']],
    cancel: ['X'], cw: [28, 38],
  },
  // ↓ ×2: corte de revés rente ao chão
  LD2: {
    name: 'Presa da Serpente', s: 4, a: 3, r: 12,
    anim: [[0, 'nLowSlash'], [2, { p: 'nLowCutW', gh: 0.4 }, 'o'], [4, { p: 'nLowCut2', gh: 0.8 }, 'snap'], [7, { p: 'nLowCut2', gh: 0.2 }], [11, { p: 'nCrouchJ', gh: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 60], [7, 0]],
    hits: [{ f: 4, n: 3, seg: NJ_CUT, pad: 16, dmg: 28, stun: 20, bstun: 10, kb: [150, 0], stop: 3, h: 'low', fx: 'shadow', sfx: 'slash' }],
  },
  // ↓ ×3: dois cortes rasantes girando, rasteira deslizando e a adaga cravada no chão (quica)
  LCD: {
    name: 'Garra do Chão Sombrio', s: 3, a: 31, r: 16, multi: true,
    anim: [
      [0, 'nLowCut2'], [1, { p: 'nLowCutW', gh: 0.6 }, 'o'], [3, { p: 'nLowSlash', gh: 1 }, 'snap'],
      [6, { p: 'nLowCutW', turn: 0.4, gh: 0.6 }, 'o'], [8, { p: 'nLowCut2', turn: 1, gh: 1 }, 'snap'], [11, { p: 'nLowCut2', turn: 2, gh: 0.5 }, 'o'],
      [13, { p: 'nDrop', turn: 2, gh: 0.2 }, 'o'], [15, { p: 'nSlide', turn: 2, gh: 0.8 }, 'snap'], [19, { p: 'nSlide', turn: 2, gh: 0.5 }],
      [21, { p: 'nCrouchJ', turn: 2, gh: 0 }, 'o'], [24, { p: 'nGroundStabW', turn: 2, gh: 0.4 }, 'o'], [27, { p: 'nDiveCut', turn: 2, gh: 1 }, 'snap'],
      [32, { p: 'nGroundStab', turn: 2, gh: 0.6 }, 'snap'], [36, { p: 'nGroundStab', turn: 2, gh: 0 }], [50, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [1, 220], [11, 220], [13, 0], [14, 760], [19, 300], [21, 0], [23, 140], [30, 0]],
    impulse: [[22, -460, 0]],
    hits: [
      { f: 3, n: 2, seg: NJ_CUT, pad: 16, dmg: 18, stun: 20, bstun: 10, kb: [50, 0], stop: 2, h: 'low', fx: 'shadow', sfx: 'swish' },
      { f: 8, n: 3, seg: NJ_CUT, pad: 16, dmg: 18, stun: 20, bstun: 10, kb: [50, 0], stop: 2, h: 'low', fx: 'shadow', sfx: 'slash' },
      { f: 15, n: 4, seg: ['kF', 'fF'], pad: 18, dmg: 22, stun: 24, bstun: 11, kb: [40, 0], stop: 3, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 27, n: 6, seg: [['sh', 'eF', 'hF', 'swTip']], pad: 22, dmg: 54, stun: 30, bstun: 14, kb: [120, -380], akb: [100, 700], gb: true, stop: 10, h: 'high', fx: 'shadowHuge', sfx: 'slash', big: 2 },
    ],
    ev: [[32, 'shadowStab']],
    cancel: ['X'], cw: [33, 42],
  },
  // ↑ ×2: salto lunar atrás do oponente lançado, corte subindo
  LU2: {
    name: 'Salto Lunar', s: 5, a: 5, r: 14, landEnds: true, landLag: 4,
    anim: [[0, 'nRiseSlash'], [2, 'nCrouchJ', 'o'], [3, { p: 'nAirSlashW', gh: 0.6 }, 'o'], [5, { p: 'nAirSlash', gh: 1 }, 'snap'], [8, { p: 'nAirCutUp', gh: 0.8 }, 'o'], [11, { p: 'nAirCutUp', gh: 0.3 }], [15, { p: NJ_AIR, gh: 0 }, 'o'], [24, NJ_AIR, 'sine']],
    script(M, F, O, f) {
      if (f === 2) leapAfter(F, O, -720, 720);
      if (f > 2 && f <= 12) F.vx = clamp((O.x - F.x - F.face * 42) * 12, -720, 720);
    },
    hits: [{ f: 5, n: 5, seg: NJ_CUT, pad: 20, dmg: 30, stun: 22, bstun: 10, kb: [60, -520], akb: [50, -600], stop: 3, h: 'high', fx: 'shadow', sfx: 'slash' }],
  },
  // ↑ ×3: corte, mortal cortando, chute no ar e mergulho com a adaga que crava o oponente no chão
  LCU: {
    name: 'Lua Sangrenta', s: 3, a: 29, r: 14, multi: true, landEnds: true, landLag: 6,
    anim: [
      [0, NJ_AIR], [1, { p: 'nAirCutUp', gh: 0.6 }, 'o'], [3, { p: 'nAirSlash', gh: 1 }, 'snap'],
      [6, { p: 'nFlipT', rot: 120, gh: 0.8 }, 'i2'], [9, { p: 'nAirCutDown', rot: 300, gh: 1 }, 'l'], [11, { p: 'nAirCutDown', rot: 360, gh: 0.6 }, 'o'],
      [13, { p: 'nTuck', rot: 360 }, 'o'], [15, { p: 'nAirKick', rot: 360, gh: 0.8 }, 'snap'], [18, { p: 'nAirKick', rot: 360 }],
      [21, { p: 'nGroundStabW', rot: 360, gh: 0.3 }, 'o'], [24, { p: 'nDiveCut', rot: 360, gh: 1 }, 'snap'], [32, { p: 'nDiveCut', rot: 360, gh: 0.6 }], [46, { p: 'nFall', rot: 360, gh: 0 }, 'sine'],
    ],
    impulse: [[1, -560, 0], [12, -460, 0], [23, 1500, 0]],
    script(M, F, O, f) { if (f < 23) F.vx = clamp((O.x - F.x - F.face * 46) * 6, -420, 420); else if (f < 32) F.vx = F.face * 160; },
    hits: [
      { f: 3, n: 3, seg: NJ_BLADE, pad: 18, dmg: 20, stun: 22, bstun: 10, kb: [60, -420], akb: [40, -460], stop: 3, h: 'high', fx: 'shadow', sfx: 'slash' },
      { f: 9, n: 3, seg: NJ_BLADE, pad: 18, dmg: 20, stun: 22, bstun: 10, kb: [60, -420], akb: [40, -420], stop: 3, h: 'high', fx: 'shadow', sfx: 'slash' },
      { f: 15, n: 4, seg: ['kF', 'fF'], pad: 20, dmg: 24, stun: 24, bstun: 11, kb: [80, -400], akb: [60, -380], stop: 4, h: 'high', fx: 'shadowBig', sfx: 'K' },
      { f: 24, n: 9, seg: [['sh', 'eF', 'hF', 'swTip']], pad: 24, dmg: 52, stun: 30, bstun: 14, kb: [100, 900], akb: [100, 1100], gb: true, stop: 10, h: 'high', fx: 'shadowHuge', sfx: 'slash', big: 2 },
    ],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'shadowStab', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [26, 36],
  },
  // ← ×2: corrente de sombra presa na kunai: engancha e puxa o oponente de volta
  LB2: {
    name: 'Corrente de Sombra', s: 6, a: 3, r: 16,
    anim: [[0, { p: 'nFlipT', rot: -360 }], [2, { p: 'nChainW', rot: -360 }, 'o'], [6, { p: 'nChainThrow', rot: -360, gh: 0.5 }, 'snap'], [9, { p: 'nChainThrow', rot: -360 }], [13, { p: 'nChainPull', rot: -360, gh: 0.3 }, 'o'], [17, { p: 'nChainPull', rot: -360, gh: 0 }], [25, { p: 'ready', rot: -360 }, 'sine']],
    hits: [{ f: 6, n: 3, box: [20, -190, 330, 150], dmg: 26, stun: 28, bstun: 12, kb: [0, 0], pullTo: 66, stop: 4, h: 'mid', fx: 'shadow', sfx: 'kunaiHit' }],
    ev: [[5, 'shadowChain']],
  },
  // ← ×3: mortal por cima do oponente cortando a cabeça, pousa do outro lado, corte e chute de costas
  LCB: {
    name: 'Mortal da Lua Negra', s: 8, a: 27, r: 17, multi: true,
    anim: [
      [0, 'nChainPull'], [2, { p: 'nCrouchJ', gh: 0.4 }, 'o'],
      [4, { p: 'nFlipT', rot: 40, gh: 0.8 }, 'o'], [9, { p: 'nOverCut', rot: 165, gh: 1 }, 'l'], [13, { p: 'nOverCut', rot: 205, gh: 0.8 }], [16, { p: 'nAirCutDown', rot: 290, gh: 0.6 }, 'l'], [19, { p: 'nFlipT', rot: 345, gh: 0.3 }],
      [20, { p: 'nLandLow', rot: 360, gh: 0 }, 'o'], [22, { p: 'nSlash2W', rot: 360 }, 'o'], [24, { p: 'nSlash2', rot: 360, gh: 1 }, 'snap'], [26, { p: 'nStabW', rot: 360, gh: 0.3 }, 'o'], [27, { p: 'nStab', rot: 360, gh: 1 }, 'snap'],
      [29, { p: 'nKickW', rot: 360, turn: 0.5, gh: 0.3 }, 'i2'], [31, { p: 'nBackKick', rot: 360, turn: 1, gh: 0.8 }, 'snap'], [35, { p: 'nBackKick', rot: 360, turn: 1.1, gh: 0.3 }], [43, { p: 'ready', rot: 360, turn: 2, gh: 0 }, 'sine'], [51, { p: 'ready', rot: 360, turn: 2 }],
    ],
    noPush: [3, 21],
    script(M, F, O, f) { njVault(M, F, O, f, 4, 16, 128); },
    hits: [
      { f: 10, n: 4, seg: NJ_BLADE, pad: 24, dmg: 26, stun: 28, bstun: 12, kb: [0, 0], stop: 3, h: 'high', fx: 'shadow', sfx: 'slash' },
      { f: 24, n: 2, seg: NJ_CUT, pad: 18, dmg: 22, stun: 22, bstun: 12, kb: [40, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 27, n: 2, seg: NJ_CUT, pad: 18, dmg: 18, stun: 22, bstun: 12, kb: [40, 0], stop: 3, h: 'mid', fx: 'shadow', sfx: 'slash' },
      { f: 31, n: 4, seg: ['kB', 'fB'], pad: 24, dmg: 54, stun: 32, bstun: 16, kb: [720, -260], akb: [720, -300], wb: true, stop: 10, h: 'mid', fx: 'shadowHuge', sfx: 'K', big: 2 },
    ],
    cancel: ['X'], cw: [33, 42],
  },

  // chute ×2: entra trocando a perna e chuta com a de trás
  K2: {
    name: 'Chute Trocado', s: 5, a: 3, r: 13,
    anim: [[0, 'nQuickKick'], [2, 'nSwitchW', 'o'], [5, { p: 'nSwitchKick', gh: 0.7 }, 'snap'], [8, { p: 'nSwitchKick', gh: 0.2 }], [13, { p: 'nKickF', gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 3, seg: ['kB', 'fB'], pad: 20, dmg: 38, stun: 20, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'hit', sfx: 'K' }],
  },
  // chute ×3: três chutes rápidos e um giro no ar com dois clones de sombra chutando junto
  KC: {
    name: 'Vendaval de Sombras', s: 3, a: 29, r: 19, multi: true,
    anim: [
      [0, 'nSwitchKick'], [2, { p: 'nKickW', gh: 0.5 }, 'o'], [3, { p: 'nQuickKick', gh: 1 }, 'snap'],
      [6, { p: 'nSwitchW', gh: 0.5 }, 'o'], [8, { p: 'nSwitchKick', fB: [80, -100], gh: 1 }, 'snap'],
      [11, 'nDrop', 'o'], [13, { p: 'nLowKick', gh: 1 }, 'snap'],
      [16, 'nCrouchJ', 'o'], [18, { p: 'nFlipT', turn: 0.8, rot: -20, gh: 0.5 }, 'o'], [21, { p: 'nRoundhouse', turn: 2, hip: [-8, -100], gh: 1 }, 'snap'], [24, { p: 'nRoundhouse', turn: 2, gh: 0.8 }],
      [27, { p: 'nFlyKick', turn: 2, gh: 1 }, 'snap'], [32, { p: 'nFlyKick', turn: 2, gh: 0.4 }], [38, { p: 'nFall', turn: 2, gh: 0 }, 'o'], [51, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [14, 200], [16, 0], [26, 0], [27, 520], [32, 0]],
    impulse: [[17, -640, 0]],
    hits: [
      { f: 3, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 20, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 8, n: 3, seg: ['kB', 'fB'], pad: 20, dmg: 20, stun: 20, bstun: 10, kb: [60, 0], stop: 3, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 13, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 22, stun: 26, bstun: 10, kb: [50, -560], akb: [40, -560], stop: 3, h: 'low', fx: 'shadow', sfx: 'K' },
      { f: 21, n: 4, seg: ['kF', 'fF'], pad: 22, dmg: 26, stun: 24, bstun: 12, kb: [80, -380], akb: [50, -420], stop: 4, h: 'high', fx: 'shadowBig', sfx: 'K' },
      { f: 27, n: 5, seg: ['kF', 'fF'], pad: 24, dmg: 48, stun: 32, bstun: 16, kb: [660, -300], akb: [660, -320], wb: true, stop: 10, h: 'high', fx: 'shadowHuge', sfx: 'K', big: 2 },
    ],
    ev: [[19, 'cloneKicks']],
    cancel: ['X'], cw: [30, 40],
  },
  // → chute ×2: dispara pela sombra atrás do voo e acerta um chute lateral
  KF2: {
    name: 'Chute Rasante da Sombra', s: 5, a: 4, r: 15,
    anim: [[0, { p: 'nFlyKick', gh: 0.4 }], [2, { p: 'nVanish', gh: 1 }, 'o'], [5, { p: 'nSideKick', gh: 1 }, 'snap'], [9, { p: 'nSideKick', gh: 0.4 }], [14, { p: 'nKickF', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [1, 1150], [7, 700], [10, 0]],
    hits: [{ f: 5, n: 4, seg: ['kF', 'fF'], pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [300, -300], akb: [300, -340], stop: 5, h: 'mid', fx: 'shadow', sfx: 'K' }],
    ev: [[1, 'shadowDash']],
  },
  // → chute ×3: três chutes avançando e uma voadora com os dois pés que arremessa para a parede
  KCF: {
    name: 'Trovão de Sombras', s: 3, a: 25, r: 19, multi: true,
    anim: [
      [0, 'nSideKick'], [2, { p: 'nKickW', gh: 0.6 }, 'o'], [3, { p: 'nQuickKick', gh: 1 }, 'snap'],
      [6, { p: 'nSwitchW', gh: 0.6 }, 'o'], [8, { p: 'nSwitchKick', gh: 1 }, 'snap'],
      [11, { p: 'nKickW', gh: 0.6 }, 'o'], [13, { p: 'nSideKick', gh: 1 }, 'snap'],
      [16, 'nCrouchJ', 'o'], [19, { p: 'nTuck', gh: 0.6 }, 'o'], [22, { p: 'nDoubleKick', gh: 1 }, 'snap'], [28, { p: 'nDoubleKick', gh: 0.6 }],
      [34, { p: 'nFall', gh: 0 }, 'o'], [47, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 360], [14, 360], [16, 0], [19, 0], [20, 760], [28, 300], [32, 0]],
    impulse: [[18, -560, 0]],
    hits: [
      { f: 3, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 22, stun: 20, bstun: 10, kb: [80, 0], stop: 3, h: 'mid', fx: 'hit', sfx: 'K' },
      { f: 8, n: 3, seg: ['kB', 'fB'], pad: 20, dmg: 22, stun: 20, bstun: 10, kb: [80, 0], stop: 3, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 13, n: 3, seg: ['kF', 'fF'], pad: 20, dmg: 24, stun: 24, bstun: 11, kb: [90, 0], stop: 4, h: 'mid', fx: 'shadow', sfx: 'K' },
      { f: 22, n: 6, seg: [['kF', 'fF'], ['kB', 'fB']], pad: 24, dmg: 58, stun: 34, bstun: 16, kb: [820, -240], akb: [820, -280], wb: true, stop: 10, h: 'mid', fx: 'shadowHuge', sfx: 'K', big: 2 },
    ],
    ev: [[20, 'shadowDash']],
    cancel: ['X'], cw: [26, 36],
  },
  // ↓ chute ×2: da rasteira, chuta para cima como uma pá e levanta o oponente que caía
  KD2: {
    name: 'Chute da Pá', s: 5, a: 4, r: 16,
    anim: [[0, 'nSlide'], [2, { p: 'nScoopW', gh: 0.4 }, 'o'], [5, { p: 'nScoop', gh: 0.9 }, 'snap'], [9, { p: 'nScoop', gh: 0.3 }], [15, { p: 'nDrop', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 360], [5, 220], [8, 0]],
    hits: [{ f: 5, n: 4, seg: ['kF', 'fF'], pad: 22, dmg: 38, stun: 24, bstun: 12, kb: [60, -460], akb: [40, -480], stop: 4, h: 'low', fx: 'shadow', sfx: 'K' }],
  },
  // ↓ chute ×3: dois giros rasteiros, rasteira no chão e a machadada que crava o oponente (quica)
  KCD: {
    name: 'Foice Rasteira', s: 3, a: 30, r: 18, multi: true,
    anim: [
      [0, 'nScoop'], [1, { p: 'nCrouchJ', turn: 0.3 }, 'o'], [3, { p: 'nSpinKick', turn: 1, gh: 1 }, 'snap'], [6, { p: 'nSpinKick', turn: 1.6, gh: 0.7 }], [8, { p: 'nCrouchJ', turn: 2, gh: 0.3 }, 'o'],
      [10, { p: 'nSpinKickHi', turn: 2.6, gh: 0.8 }, 'i2'], [11, { p: 'nSpinKickHi', turn: 3, gh: 1 }, 'snap'], [14, { p: 'nSpinKickHi', turn: 3.6, gh: 0.7 }], [16, { p: 'nCrouchJ', turn: 4, gh: 0.3 }, 'o'],
      [19, { p: 'nAxeUp', turn: 4, gh: 0.6 }, 'o'], [23, { p: 'nAxeDown', turn: 4, gh: 1 }, 'snap'], [28, { p: 'nAxeDown', turn: 4, gh: 0.5 }], [35, { p: 'nLandLow', turn: 4, gh: 0 }, 'o'], [51, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [1, 260], [14, 200], [16, 0], [18, 160], [26, 0]],
    impulse: [[17, -620, 0]],
    hits: [
      { f: 3, n: 4, seg: ['kF', 'fF'], pad: 24, dmg: 28, stun: 24, bstun: 11, kb: [30, -300], akb: [30, -280], stop: 3, h: 'low', fx: 'hit', sfx: 'K' },
      { f: 11, n: 4, seg: ['kF', 'fF'], pad: 24, dmg: 28, stun: 24, bstun: 11, kb: [30, -300], akb: [30, -320], stop: 3, h: 'mid', fx: 'shadow', sfx: 'K' },
      { f: 23, n: 6, seg: ['kF', 'fF'], pad: 26, dmg: 70, stun: 30, bstun: 14, kb: [80, -380], akb: [80, 900], gb: true, stop: 10, h: 'high', fx: 'shadowHuge', sfx: 'K', big: 2 },
    ],
    ev: [[28, 'shadowStab']],
    cancel: ['X'], cw: [30, 42],
  },
  // ↑ chute ×2: salta atrás do oponente lançado e chuta para cima num mortal
  KU2: {
    name: 'Perseguição da Lua', s: 6, a: 5, r: 16, landEnds: true, landLag: 5,
    anim: [[0, 'nCrescent'], [2, 'nCrouchJ', 'o'], [4, { p: 'nFlipT', rot: -40, gh: 0.8 }, 'o'], [6, { p: 'nFlipKick', rot: -20, gh: 1 }, 'snap'], [11, { p: 'nFlipKick', rot: -60, gh: 0.5 }], [17, { p: NJ_AIR, rot: 0, gh: 0 }, 'o'], [27, NJ_AIR, 'sine']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -1450, 700);
      if (f > 3 && f <= 12) F.vx = clamp((O.x - F.x - F.face * 40) * 12, -720, 720);
    },
    hits: [{ f: 6, n: 5, seg: ['kF', 'fF'], pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [60, -700], akb: [40, -760], stop: 5, h: 'high', fx: 'shadowBig', sfx: 'K' }],
  },
  // ↑ chute ×3: dois chutes no ar, lua crescente girando e machadada que derruba o oponente
  KCU: {
    name: 'Eclipse Lunar', s: 3, a: 33, r: 14, multi: true, landEnds: true, landLag: 6,
    anim: [
      [0, NJ_AIR], [1, { p: 'nTuck', gh: 0.6 }, 'o'], [3, { p: 'nAirKick', gh: 1 }, 'snap'],
      [6, 'nTuck', 'o'], [8, { p: 'nAirKickB', gh: 1 }, 'snap'],
      [11, { p: 'nFlipT', rot: 120, gh: 0.8 }, 'i2'], [14, { p: 'nCrescent', rot: 300, gh: 1 }, 'l'], [17, { p: 'nCrescent', rot: 360, gh: 0.6 }, 'o'],
      [20, { p: 'nAxeUp', hip: [0, -92], fB: [-10, -40], rot: 360, gh: 0.3 }, 'o'], [24, { p: 'nAxeUp', hip: [0, -94], fF: [44, -184], fB: [-10, -40], rot: 360 }],
      [26, { p: 'nAxeDown', hip: [0, -90], fB: [-20, -50], rot: 360, gh: 1 }, 'snap'], [32, { p: 'nAxeDown', rot: 360, gh: 0.5 }], [50, { p: 'nFall', rot: 360, gh: 0 }, 'sine'],
    ],
    impulse: [[1, -560, 0], [10, -500, 0], [18, -600, 0], [25, 1300, 0]],
    script(M, F, O, f) { if (f < 25) F.vx = clamp((O.x - F.x - F.face * 42) * 6, -420, 420); else if (f < 33) F.vx = F.face * 120; },
    hits: [
      { f: 3, n: 3, seg: ['kF', 'fF'], pad: 22, dmg: 24, stun: 24, bstun: 11, kb: [60, -420], akb: [50, -420], stop: 3, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 8, n: 3, seg: ['kB', 'fB'], pad: 22, dmg: 24, stun: 24, bstun: 11, kb: [60, -420], akb: [50, -400], stop: 3, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 14, n: 4, seg: ['kF', 'fF'], pad: 24, dmg: 28, stun: 28, bstun: 12, kb: [60, -200], akb: [40, -200], stop: 4, h: 'high', fx: 'shadowBig', sfx: 'K' },
      { f: 26, n: 9, seg: ['kF', 'fF'], pad: 26, dmg: 56, stun: 30, bstun: 14, kb: [100, 900], akb: [100, 1150], gb: true, stop: 10, h: 'high', fx: 'shadowHuge', sfx: 'K', big: 2 },
    ],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'shadowStab', o: {}, mv: 'KCU' }); },
    cancel: ['X'], cw: [28, 38],
  },
  // ← chute ×2: avança girando e engancha com o calcanhar, puxando o oponente de volta
  KB2: {
    name: 'Calcanhar Sombrio', s: 4, a: 5, r: 15,
    anim: [[0, { p: 'nBackKick', turn: 1 }], [2, { p: 'nVanish', turn: 1.5, gh: 1 }, 'o'], [4, { p: 'nHeelHook', turn: 2, gh: 1 }, 'snap'], [9, { p: 'nHeelHook', turn: 2, gh: 0.4 }], [15, { p: 'nKickF', turn: 2, gh: 0 }, 'o'], [24, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [1, 1250], [5, 500], [8, 0]],
    hits: [{ f: 4, n: 5, seg: [['kB', 'fB'], ['kF', 'fF']], pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [-240, -380], akb: [-260, -420], stop: 5, h: 'high', fx: 'shadow', sfx: 'K' }],
    ev: [[1, 'shadowDash']],
  },
  // ← chute ×3: estrela por cima do oponente, chute de costas e coice girando do outro lado
  KCB: {
    name: 'Estrela Negra', s: 8, a: 28, r: 16, multi: true,
    anim: [
      [0, 'nHeelHook'], [2, { p: 'nCrouchJ', gh: 0.3 }, 'o'],
      [4, { p: 'nCartwheel', rot: 40, gh: 0.8 }, 'o'], [8, { p: 'nCartwheel', rot: 130, gh: 1 }, 'l'], [12, { p: 'nCartwheel', rot: 200, gh: 1 }, 'l'], [17, { p: 'nFlipT', rot: 330, gh: 0.5 }, 'l'],
      [20, { p: 'nLandLow', rot: 360, gh: 0 }, 'o'], [23, { p: 'nKickW', rot: 360 }, 'o'], [25, { p: 'nTornado', rot: 360, gh: 1 }, 'snap'],
      [28, { p: 'nKickW', rot: 360, turn: 0.5, gh: 0.3 }, 'i2'], [32, { p: 'nBackKick', fB: [-98, -90], rot: 360, turn: 1, gh: 1 }, 'snap'], [36, { p: 'nBackKick', fB: [-98, -86], rot: 360, turn: 1.1, gh: 0.3 }],
      [44, { p: 'ready', rot: 360, turn: 2, gh: 0 }, 'sine'], [52, { p: 'ready', rot: 360, turn: 2 }],
    ],
    vel: [[0, 0], [21, 0], [23, 220], [31, 160], [34, 0]],
    noPush: [3, 21],
    script(M, F, O, f) { njVault(M, F, O, f, 4, 16, 128); },
    hits: [
      { f: 9, n: 5, seg: [['kF', 'fF'], ['kB', 'fB']], pad: 24, dmg: 26, stun: 28, bstun: 12, kb: [0, -480], akb: [0, -520], stop: 3, h: 'high', fx: 'hit', sfx: 'K' },
      { f: 25, n: 3, seg: ['kF', 'fF'], pad: 24, dmg: 30, stun: 26, bstun: 12, kb: [60, 0], akb: [50, -340], stop: 4, h: 'high', fx: 'shadow', sfx: 'K' },
      { f: 32, n: 4, seg: ['kB', 'fB'], pad: 24, dmg: 64, stun: 34, bstun: 16, kb: [760, -280], akb: [760, -300], wb: true, stop: 10, h: 'mid', fx: 'shadowHuge', sfx: 'K', big: 2 },
    ],
    cancel: ['X'], cw: [34, 42],
  },
});
