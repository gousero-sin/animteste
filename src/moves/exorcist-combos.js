// Monge Exorcista — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// Cada combo fluido tem uma coreografia própria e termina num golpe de expulsar (`expel`): quem já estava selado
// perde a alma; quem não estava, fica selado. Três combos de leve e um de chute trazem o tapa do talismã no meio, então
// abrem e fecham o rito sozinhos.
// Leve (o bastão): → a roda de argolas anda (cada estocada é uma ponta do bastão, sem parar de girar) até a muralha de
// luz; ↓ varre as canelas, sobe, cola o talismã com a mão e o martelo crava o corpo, deixando a alma lá em cima; ↑ a roda
// de argolas no ar e o martelo; ← a ponteira, o salto com vara em cima da cabeça dele (talismã na testa) e o giro do
// outro lado.
// Chute (o peregrino): parado, a mandala em volta do bastão fincado; → o caminho a pé, batendo o bastão como cajado, até o
// voo com os dois pés; ↓ rasteira, pá e machado; ↑ tesoura, a pausa em lótus e o chute duplo; ← a roda por cima dele, os
// pés na cabeça, e o chute em parafuso do outro lado.
'use strict';

Object.assign(CHAR_DEFS.exorcist.poses, {
  // a ponteira de metal na frente: estocada longa com a mão de trás empurrando
  epFerruleW: { hip: [-10, -72], ln: 2, hd: 2, hF: [12, 10], fF: [34, 0], fB: [-48, 0], spear: 1, sa: 178, sg: 58, sb: 118, sbw: 1 },
  epFerruleLunge: { hip: [26, -60], ln: 30, hd: -8, hF: [74, -4], fF: [72, 0], fB: [-50, 0], spear: 1, sa: 174, sg: 44, sb: 104, sbw: 1 },
  // a roda: o bastão gira na frente do corpo numa mão, o corpo acompanha de lado
  epWheelStep: { hip: [8, -70], ln: 14, hd: -2, hF: [44, -14], hB: [18, -22], fF: [46, 0], fB: [-40, 0], spear: 1, sg: 93, sb: 40, sbw: 0 },
  // muralha do sutra: o bastão em pé empurrado com as duas mãos, como uma barreira de luz
  epWallW: { hip: [-12, -78], ln: -8, hd: 2, hF: [16, -18], fF: [36, 0], fB: [-48, 0], spear: 1, sa: -92, sg: 128, sb: 60, sbw: 1, glow: 1 },
  epWall: { hip: [26, -66], ln: 24, hd: -6, hF: [64, -22], fF: [70, 0], fB: [-54, 0], spear: 1, sa: -86, sg: 122, sb: 56, sbw: 1, glow: 1 },
  // argolas erguidas para descer nas canelas
  epChopW: { hip: [-6, -64], ln: 14, hd: 0, hF: [26, -6], fF: [40, 0], fB: [-46, 0], spear: 1, sa: -100, sg: 96, sb: 36, sbw: 1 },
  // talismã colado de baixo para cima: a mão do selo sobe espalmada, o bastão fica baixo atrás
  epPalmUpW: { hip: [-6, -60], ln: 18, hd: 4, hF: [20, 30], hB: [18, 18], fF: [40, 0], fB: [-44, 0], spear: 1, sa: 150, sg: 88, sb: 40, sbw: 0, glow: 0.6 },
  epPalmUp: { hip: [12, -86], ln: -8, hd: -14, hF: [12, 30], hB: [62, -62], fF: [44, -2], fB: [-30, 0], spear: 1, sa: 150, sg: 88, sb: 40, sbw: 0, glow: 1 },
  // ar: argolas para cima, roda de argolas na frente do peito e o martelo que crava
  epAirThrustUp: { hip: [0, -88], ln: -4, hd: -12, hF: [46, -36], hB: [20, -20], fF: [24, -40], fB: [-12, -18], spear: 1, sa: -54, sg: 96, sb: 40, sbw: 1 },
  epAirWheel: { hip: [0, -88], ln: 6, hd: -6, hF: [44, -14], hB: [14, -24], fF: [26, -42], fB: [-14, -24], spear: 1, sg: 93, sb: 40, sbw: 0 },
  epAirWheelB: { hip: [0, -92], ln: -8, hd: -10, hF: [46, -30], hB: [10, -30], fF: [-8, -30], fB: [30, -52], spear: 1, sg: 93, sb: 40, sbw: 0 },
  epAirSmash: { hip: [0, -88], ln: 30, hd: 16, hF: [52, 28], fF: [10, -40], fB: [-20, -26], spear: 1, sa: 46, sg: 100, sb: 40, sbw: 1, glow: 0.8 },
  // fisgar o pescoço com as argolas (por cima) e puxar de volta
  epHook: { hip: [10, -76], ln: 14, hd: -4, hF: [62, -30], fF: [52, 0], fB: [-44, 0], spear: 1, sg: 84, sb: 28, sbw: 1 },
  epPullBack: { hip: [-14, -76], ln: -8, hd: 4, hF: [8, 12], fF: [36, 0], fB: [-48, 0], spear: 1, sg: 140, sb: 70, sbw: 1 },
  // salto com vara: a ponteira apoia à frente e, no alto, na cabeça do oponente; a outra mão cola o talismã
  epPoleW: { hip: [8, -70], ln: 26, hd: -4, hF: [40, -40], hB: [30, -10], fF: [44, 0], fB: [-40, 0], spear: 1, sa: -120, sg: 140, sb: 100, sbw: 1 },
  epPoleTop: { hip: [-24, -92], ln: 34, hd: 16, hF: [-10, 44], hB: [40, 46], fF: [-34, -44], fB: [-52, -24], spear: 1, sa: -90, sg: 150, sb: 112, sbw: 0, glow: 1 },
  // mandala: o bastão fincado e o corpo orbitando em volta dele, pendurado nas mãos
  epOrbFront: { hip: [-6, -98], ln: -30, hd: 8, hF: [58, -62], hB: [50, -38], fF: [112, -112], fB: [8, -22], spear: 1, sa: -90, sg: 130, sb: 96, sbw: 1 },
  epOrbSide: { hip: [18, -82], ln: 2, hd: 0, hF: [30, -46], hB: [24, -26], fF: [52, -30], fB: [-18, -14], spear: 1, sa: -90, sg: 118, sb: 84, sbw: 1 },
  epOrbBack: { hip: [-46, -92], ln: 18, hd: 8, hF: [-24, -38], hB: [-18, -20], fF: [-30, -8], fB: [-126, -94], spear: 1, sa: -90, sg: 124, sb: 90, sbw: 1 },
  epOrbTop: { hip: [2, -128], ln: -38, hd: 12, hF: [52, -30], hB: [48, -14], fF: [136, -112], fB: [114, -88], spear: 1, sa: -90, sg: 150, sb: 118, sbw: 1, glow: 1 },
  // chutes com o bastão em pé numa mão (a outra em selo diante do peito)
  epSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 16], hB: [16, -22], fF: [10, 0], fB: [98, -74], spear: 1, sa: -106, sg: 88, sb: 40, sbw: 0 },
  // caminho a pé: o cajado bate no chão à frente enquanto a perna empurra
  epCaneStep: { hip: [10, -82], ln: 6, hd: -2, hF: [46, 10], hB: [20, -22], fF: [30, -4], fB: [-30, 0], spear: 1, sa: -84, sg: 96, sb: 40, sbw: 0 },
  epCaneKick: { hip: [16, -88], ln: -24, hd: 8, hF: [48, 16], hB: [14, -22], fF: [112, -82], fB: [-14, 0], spear: 1, sa: -82, sg: 96, sb: 40, sbw: 0 },
  epVaultW: { hip: [6, -70], ln: 24, hd: -4, hF: [44, -6], hB: [36, 4], fF: [36, 0], fB: [-40, -10], spear: 1, sa: -120, sg: 120, sb: 80, sbw: 1 },
  epVaultKick: { hip: [8, -92], ln: -14, hd: 0, hF: [40, -40], hB: [30, -18], fF: [84, -130], fB: [-20, -6], spear: 1, sa: -96, sg: 140, sb: 100, sbw: 1 },
  epFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-18, 8], hB: [-26, -12], fF: [112, -96], fB: [86, -82], spear: 1, sa: 164, sg: 90, sb: 40, sbw: 1 },
  epScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 20], hB: [20, -4], fF: [30, 0], fB: [-36, 0], spear: 1, sa: -80, sg: 88, sb: 40, sbw: 0 },
  epScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 24], hB: [22, -8], fF: [82, -58], fB: [-42, 0], spear: 1, sa: -72, sg: 88, sb: 40, sbw: 0 },
  epAxeUp: { hip: [6, -92], ln: -18, hd: -8, hF: [20, -46], hB: [12, -30], fF: [56, -178], fB: [-10, -30], spear: 1, sa: -90, sg: 140, sb: 100, sbw: 1 },
  epAxeDown: { hip: [12, -86], ln: 22, hd: 10, hF: [20, -24], hB: [14, -10], fF: [84, -28], fB: [-14, -36], spear: 1, sa: -70, sg: 120, sb: 80, sbw: 1, glow: 0.8 },
  epAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [10, -30], hB: [16, -40], fF: [54, -156], fB: [-8, -40], spear: 1, sa: -150, sg: 96, sb: 40, sbw: 0 },
  epScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [16, -50], hB: [10, -30], fF: [80, -132], fB: [-24, -30], spear: 1, sa: -100, sg: 93, sb: 40, sbw: 0 },
  epScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [16, -50], hB: [10, -30], fF: [-10, -40], fB: [76, -140], spear: 1, sa: -100, sg: 93, sb: 40, sbw: 0 },
  // lótus no ar: pernas cruzadas e mãos juntas por um instante, e o chute duplo que abre a flor
  epLotus: { hip: [0, -86], ln: 2, hd: 8, hF: [18, 6], hB: [20, 4], fF: [18, -34], fB: [-14, -36], spear: 1, sa: -90, sg: 92, sb: 40, sbw: 0, glow: 1 },
  epLotusKick: { hip: [0, -84], ln: -40, hd: -16, hF: [24, -34], hB: [-20, -8], fF: [84, -160], fB: [66, -150], spear: 1, sa: -124, sg: 96, sb: 40, sbw: 0, glow: 1 },
  epHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [10, 16], hB: [20, -10], fF: [22, 0], fB: [-106, -96], spear: 1, sa: -110, sg: 96, sb: 40, sbw: 0 },
  // a roda por cima: encolhido, e os dois pés descendo na cabeça dele
  epStompDown: { hip: [0, -88], ln: 6, hd: 12, hF: [22, -36], hB: [14, -20], fF: [16, 10], fB: [-12, 4], spear: 1, sa: -120, sg: 96, sb: 40, sbw: 0 },
  epTornadoW: { hip: [-4, -62], ln: 22, hd: 2, hF: [10, 14], hB: [4, 6], fF: [40, 0], fB: [-36, 0], spear: 1, sa: -150, sg: 96, sb: 40, sbw: 0 },
  epTornadoKick: { hip: [10, -104], ln: -30, hd: 10, hF: [10, -20], hB: [4, -30], fF: [104, -88], fB: [40, -40], spear: 1, sa: -150, sg: 96, sb: 40, sbw: 0, glow: 0.8 },
});

const EC_FEET = [EX_LEG, ['kB', 'fB']];
const EC_HEEL = ['kB', 'fB'];
const EC_FERRULE = ['sh', 'eF', 'hF', 'butt']; // estocada de ponteira que avança: do ombro à ponteira
const EC_PALM = ['sh', 'eB', 'hB'];            // a mão do selo, com o talismã
const EC_SEAL = 120;                           // selo do tapa no meio do combo

// arco roteirizado por cima do oponente (quadros f0..f0+n-1, altura h): aterrissa do outro lado, a
// `gap` dele, e vira para ele; encurralado na parede, volta do mesmo lado
function pilgrimVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.pilgrimArc = { x0: F.x, x1 };
  }
  const V = F.pilgrimArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.pilgrimArc = null; }
}

Object.assign(MOVES.exorcist, {
  // ---------- leve → : avanço ----------
  // o bastão vira por cima da cabeça e a ponteira de metal estoca, deslizando atrás do empurrão
  LF2: {
    name: 'Ponteira do Caminho', s: 6, a: 3, r: 15,
    anim: [[0, 'epSlide'], [2, { p: 'epFerruleW', gh: 0.3 }, 'o'], [6, { p: 'epFerruleLunge', gh: 0.8 }, 'snap'], [9, { p: 'epFerruleLunge', gh: 0.3 }], [16, { p: 'epFerruleLunge', hip: [14, -68], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: EC_FERRULE, pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' }],
    ev: [[2, 'sutraStep']],
  },
  // procissão: o bastão nunca para de girar, e cada estocada é a ponta que chegou na frente (ponteira, argolas,
  // ponteira, argolas); na última volta ele para em pé e o monge empurra a muralha de luz
  LCF: {
    name: 'Procissão de Argolas', s: 4, a: 27, r: 19, multi: true,
    anim: [
      [0, 'epFerruleLunge'], [2, { p: 'epFerruleW', sa: 186, gh: 0.2 }, 'o'], [4, { p: 'epFerruleLunge', sa: 174, gh: 0.7 }, 'snap'],
      [6, { p: 'epWheelStep', sa: 80, hip: [10, -64], gh: 0.4 }, 'l'], [8, { p: 'eJab', sa: 0, hip: [16, -66], gh: 0.7 }, 'snap'],
      [10, { p: 'epWheelStep', sa: -90, gh: 0.4 }, 'l'], [12, { p: 'epFerruleLunge', sa: -186, hip: [18, -64], gh: 0.7 }, 'snap'],
      [14, { p: 'epWheelStep', sa: -280, gh: 0.4 }, 'l'], [16, { p: 'eJab', sa: -368, hF: [64, -18], gh: 0.8 }, 'snap'],
      [19, { p: 'epWallW', sa: -452, gh: 0.3 }, 'o'], [23, { p: 'epWallW', sa: -452, hip: [-16, -80] }],
      [25, { p: 'epWall', sa: -446, gh: 1 }, 'snap'], [31, { p: 'epWall', sa: -446, gh: 0.6 }], [37, { p: 'epWall', sa: -446, hip: [18, -68], gh: 0 }, 'o'], [50, { p: 'ready', sa: -450 }, 'sine'],
    ],
    vel: [[0, 0], [2, 150], [17, 140], [19, 0], [23, 0], [24, 1100], [29, 700], [32, 100], [34, 0]],
    hits: [
      { f: 4, n: 2, seg: EC_FERRULE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 8, n: 2, seg: EX_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'holy', sfx: 'L' },
      { f: 12, n: 2, seg: EC_FERRULE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 16, n: 2, seg: EX_LINE, pad: 16, dmg: 17, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'high', fx: 'holy', sfx: 'L' },
      { f: 25, n: 6, seg: [['sh', 'eF', 'hF'], EX_STAFF], pad: 20, dmg: 56, stun: 34, bstun: 16, kb: [1050, -220], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'H', big: 2, expel: true },
    ],
    ev: [[6, 'holyTrail'], [14, 'holyTrail'], [19, 'exWallRise'], [24, 'sutraStep']],
    cancel: ['X'], cw: [26, 40],
  },

  // ---------- leve ↓ : rasteira ----------
  // as argolas sobem por cima e descem nas canelas
  LD2: {
    name: 'Argolas nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, { p: 'epLowThrust', sa: 194 }], [3, { p: 'epChopW', sa: 262, gh: 0.3 }, 'o'], [6, { p: 'epLowSweep', sa: 378, gh: 0.8 }, 'snap'], [9, { p: 'epLowSweep', sa: 370, gh: 0.3 }], [16, { p: 'epLowSweep', hip: [0, -52], sa: 372, gh: 0 }, 'o'], [24, { p: 'ready', sa: 270 }, 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: EX_STAFF, pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'holy', sfx: 'slash' }],
    ev: [[4, 'holyTrail']],
  },
  // varre as canelas, o bastão sobe levantando o oponente, a mão cola o talismã no peito dele lá em cima e o martelo
  // desce: o corpo vai para o chão e a alma fica no ar
  LCD: {
    name: 'Selo no Chão', s: 4, a: 26, r: 22, multi: true,
    anim: [
      [0, { p: 'epLowSweep', sa: 12 }], [2, { p: 'epChopW', sa: -96, gh: 0.2 }, 'o'], [4, { p: 'epLowSweep', sa: 18, gh: 0.8 }, 'snap'],
      [7, { p: 'epPalmUpW', sa: 30 }, 'o'], [9, { p: 'epRiseMid', sa: -30, gh: 0.8 }, 'snap'],
      [12, { p: 'epPalmUpW', sa: -80, hip: [2, -70] }, 'o'], [15, { p: 'epPalmUp', sa: -94, gh: 0.9 }, 'snap'],
      [19, { p: 'eOverW', hip: [-4, -90], sa: -150, glow: 1, gh: 0.2 }, 'o'], [23, { p: 'eOverW', hip: [0, -96], sa: -156, glow: 1 }],
      [26, { p: 'eOver', sa: 26, gh: 0.9, glow: 1 }, 'snap'], [34, { p: 'eOver', sa: 30, gh: 0 }], [40, { p: 'eOver', hip: [10, -60], sa: 26 }], [52, { p: 'ready', sa: -90 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [16, 160], [18, 0], [24, 0], [26, 220], [28, 0]],
    impulse: [[19, -380]],
    hits: [
      { f: 4, n: 2, seg: EX_STAFF, pad: 15, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'holy', sfx: 'slash' },
      { f: 9, n: 3, seg: EX_STAFF, pad: 16, dmg: 22, stun: 24, bstun: 10, kb: [50, -440], akb: [50, -420], stop: 4, h: 'mid', fx: 'holy', sfx: 'slash' },
      { f: 15, n: 3, seg: EC_PALM, pad: 34, dmg: 20, stun: 26, bstun: 10, kb: [40, -600], akb: [40, -600], stop: 5, h: 'mid', fx: 'holy', sfx: 'paper', seal: EC_SEAL },
      { f: 26, n: 4, seg: EX_STAFF, pad: 20, dmg: 52, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], gb: true, stop: 10, h: 'high', fx: 'holyHuge', sfx: 'H', big: 2, expel: true },
    ],
    ev: [[12, 'holyTrail'], [15, 'sealStampUp'], [26, 'earthSeal']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↑ : lançador ----------
  // salta atrás do lançado e estoca para cima com as argolas
  LU2: {
    name: 'Salto do Sino', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'epRiseHigh'], [2, { p: 'eCrouch', sa: -70, gh: 0.2 }, 'o'], [4, { p: 'epAirThrustUp', gh: 0.6 }, 'o'], [7, { p: 'epAirThrustUp', hF: [50, -32], sa: -50, gh: 0.8 }, 'snap'], [11, { p: 'epAirThrustUp', gh: 0.3 }], [20, { p: 'eFall', gh: 0 }, 'sine'], [30, 'eFall']],
    // salto curto atrás do lançado; no ar o monge alcança o oponente (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: ['eF', 'hF', 'tip'], pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'holy', sfx: 'L' }],
    ev: [[3, 'sutraStep']],
  },
  // no ar o bastão vira uma roda de argolas diante do peito e as pernas pedalam (três golpes subindo junto); o corpo dá
  // uma volta para trás, juntando força, e o martelo crava o oponente (quica)
  LCU: {
    name: 'Ascensão Sagrada', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'epAirThrustUp'], [2, { p: 'epAirWheel', sa: -170, gh: 0.4 }, 'o'],
      [5, { p: 'epAirWheel', sa: -360, gh: 0.6 }, 'l'], [9, { p: 'epAirWheelB', sa: -540, gh: 0.6 }, 'l'], [13, { p: 'epAirWheel', sa: -720, gh: 0.6 }, 'l'], [17, { p: 'epAirWheelB', sa: -900, rot: -30, gh: 0.4 }, 'l'],
      [19, { p: 'eOverW', sa: -870, hip: [0, -96], glow: 1, rot: -46, gh: 0.2 }, 'o'], [21, { p: 'epAirSmash', sa: -674, gh: 1, rot: 12 }, 'snap'],
      [27, { p: 'epAirSmash', sa: -674, gh: 0.6, rot: 20 }], [43, { p: 'eFall', sa: -804, rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -760, 60], [21, 1300, 100]],
    hits: [
      { f: 5, n: 2, seg: EX_STAFF, pad: 16, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'holy', sfx: 'slash' },
      { f: 9, n: 2, seg: EX_STAFF, pad: 16, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'holy', sfx: 'slash' },
      { f: 13, n: 2, seg: EX_STAFF, pad: 16, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'holy', sfx: 'slash' },
      { f: 21, n: 6, seg: EX_STAFF, pad: 20, dmg: 58, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'holyHuge', sfx: 'H', big: 2, expel: true },
    ],
    ev: [[2, 'holyTrail'], [21, 'holyTrail']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'earthSeal', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo e as argolas descem por cima do pescoço do oponente, puxando-o de volta
  LB2: {
    name: 'Gancho das Argolas', s: 8, a: 4, r: 17,
    anim: [[0, 'epHopBack'], [2, { p: 'epTwirl', turn: 0.15, sa: -60 }, 'o'], [5, { p: 'epSpinBack', turn: 0.85, sa: 160, gh: 0.6 }, 'i2'], [8, { p: 'epHook', turn: 2, sa: 384, gh: 0.8 }, 'o'], [11, { p: 'epHook', turn: 2, sa: 388, gh: 0.3 }], [15, { p: 'epPullBack', turn: 2, sa: 362, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, sa: 270, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: EX_LINE, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'holy', sfx: 'slash' }],
    ev: [[3, 'holyTrail']],
  },
  // ponteira no estômago, salto com vara apoiado na cabeça dele (a outra mão cola o talismã na testa), pouso do outro
  // lado e o giro de argolas que arremessa para o lado oposto
  LCB: {
    name: 'Passagem do Peregrino', s: 3, a: 31, r: 14, multi: true,
    anim: [
      [0, { p: 'epPullBack', sa: 0 }], [3, { p: 'eButt', sa: -190, gh: 0.8 }, 'snap'],
      [6, { p: 'epPoleW', sa: -120, gh: 0.3 }, 'o'], [12, { p: 'epPoleTop', sa: -90, gh: 0.8 }, 'o'], [16, { p: 'epPoleTop', sa: -88, gh: 0.4 }],
      [20, { p: 'eTuck', sa: -70, gh: 0.2 }, 'o'], [22, { p: 'eLand', sa: -76, gh: 0 }, 'o'],
      [25, { p: 'eSwingW', sa: -160, glow: 1, gh: 0.2 }, 'o'], [28, { p: 'eSwing', sa: 12, gh: 1 }, 'snap'],
      [34, { p: 'eSwing', sa: 18, gh: 0.5 }], [48, { p: 'ready', sa: -90 }, 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [26, 200], [30, 0]],
    noPush: [4, 22],
    script(M, F, O, f) { pilgrimVault(M, F, O, f, 6, 16, 180, 92); },
    hits: [
      { f: 3, n: 2, seg: EX_BUTT, pad: 18, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 12, n: 4, seg: [EX_STAFF, EC_PALM], pad: 18, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -300], stop: 5, h: 'high', fx: 'holyBig', sfx: 'paper', seal: EC_SEAL },
      { f: 28, n: 4, seg: EX_STAFF, pad: 18, dmg: 62, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'H', big: 2, expel: true },
    ],
    ev: [[6, 'poleVault'], [12, 'sealStampUp'], [26, 'holyTrail']],
    cancel: ['X'], cw: [29, 42],
  },

  // ---------- chute parado ----------
  // troca a perna e solta o chute com a de trás, entrando
  K2: {
    name: 'Chute Trocado', s: 7, a: 4, r: 17,
    anim: [[0, 'eKick'], [3, { p: 'eKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'epSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'epSwitchKick', gh: 0.3 }], [18, { p: 'eKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: EC_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'holy', sfx: 'K' }],
  },
  // mandala: o bastão fica fincado e o corpo roda em volta dele, pendurado nas mãos: chute pela frente, passa de lado,
  // calcanhar por trás, volta, e na última volta sobe pelo bastão e solta os dois pés
  KC: {
    name: 'Mandala de Chutes', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'epSwitchKick'], [3, { p: 'epOrbSide', gh: 0.2 }, 'o'], [6, { p: 'epOrbFront', gh: 0.7 }, 'snap'],
      [9, { p: 'epOrbSide', turn: 0.5, gh: 0.4 }, 'i2'], [12, { p: 'epOrbBack', turn: 1, gh: 0.8 }, 'snap'],
      [15, { p: 'epOrbSide', turn: 1.5, gh: 0.4 }, 'i2'], [18, { p: 'epOrbFront', turn: 2, gh: 0.8 }, 'snap'],
      [22, { p: 'epOrbSide', turn: 2.6, hip: [14, -104], glow: 1, gh: 0.3 }, 'o'], [26, { p: 'epOrbTop', turn: 4, gh: 1 }, 'snap'], [32, { p: 'epOrbTop', turn: 4, gh: 0.4 }],
      [40, { p: 'eLand', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [8, 120], [20, 80], [22, 0], [25, 260], [30, 0]],
    impulse: [[22, -520]],
    hits: [
      { f: 6, n: 3, seg: EX_LEG, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 12, n: 3, seg: EC_HEEL, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 18, n: 3, seg: EX_LEG, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 26, n: 5, seg: EC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'K', big: 2, expel: true },
    ],
    ev: [[3, 'poleVault'], [22, 'holyTrail']],
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute → : avanço ----------
  // finca o bastão, toma impulso nele e voa com os dois pés atrás de quem foi empurrado
  KF2: {
    name: 'Voo do Bastão', s: 7, a: 5, r: 18,
    anim: [[0, 'epSideKick'], [3, { p: 'epVaultW', gh: 0.3 }, 'o'], [7, { p: 'epFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'epFlyKick', gh: 0.3 }], [19, { p: 'eLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: EC_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'holy', sfx: 'K' }],
    ev: [[3, 'sutraStep']],
  },
  // o peregrino anda: o cajado bate no chão a cada passo e o pé entra junto (frente, lado, alto apoiado no cajado), sem
  // parar de avançar; no último passo o cajado vira alavanca e ele voa com os dois pés
  KCF: {
    name: 'Peregrinação', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'epFlyKick'], [2, { p: 'epCaneStep', gh: 0.2 }, 'o'], [5, { p: 'epCaneKick', gh: 0.7 }, 'snap'],
      [8, { p: 'epCaneStep', hip: [12, -78], gh: 0.2 }, 'o'], [11, { p: 'epSideKick', hF: [50, 12], sa: -78, gh: 0.7 }, 'snap'],
      [14, { p: 'epVaultW', gh: 0.3 }, 'o'], [17, { p: 'epVaultKick', gh: 0.8 }, 'snap'], [20, { p: 'epCaneStep', gh: 0.2 }, 'o'],
      [23, { p: 'epVaultW', glow: 1 }, 'o'], [27, { p: 'epFlyKick', glow: 1, gh: 1 }, 'snap'],
      [33, { p: 'epFlyKick', gh: 0.6 }], [40, { p: 'eLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [20, 170], [22, 0], [25, 0], [26, 1200], [31, 800], [34, 100], [37, 0]],
    impulse: [[26, -380]],
    hits: [
      { f: 5, n: 3, seg: EX_LEG, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 11, n: 3, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 17, n: 3, seg: EX_LEG, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'holy', sfx: 'K' },
      { f: 27, n: 6, seg: EC_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'K', big: 2, expel: true },
    ],
    ev: [[2, 'caneTap'], [8, 'caneTap'], [14, 'caneTap'], [24, 'sutraStep']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, o pé sobe como pá e levanta de novo quem a varredura derrubou
  KD2: {
    name: 'Pá do Templo', s: 5, a: 4, r: 17,
    anim: [[0, 'eSweep'], [2, { p: 'epScoopW', gh: 0.2 }, 'o'], [5, { p: 'epScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'epScoopKick', gh: 0.3 }], [16, { p: 'epScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: EX_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'holy', sfx: 'K' }],
  },
  // rasteira rente ao chão, a pá levanta, o calcanhar sobe atrás dele; o salto apoiado no bastão e o machado de
  // calcanhar que crava (o corpo desce e a perna vem de cima)
  KCD: {
    name: 'Machado do Monge', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'epScoopKick'], [2, { p: 'epScoopW', gh: 0.2 }, 'o'], [4, { p: 'eSweep', sa: -60, sbw: 0, hB: [20, 4], gh: 0.8 }, 'snap'],
      [7, { p: 'epScoopW', hip: [2, -48] }, 'o'], [10, { p: 'epScoopKick', fF: [92, -84], gh: 0.8 }, 'snap'],
      [13, { p: 'epScoopW', hip: [6, -62] }, 'o'], [16, { p: 'epVaultKick', hip: [10, -84], gh: 0.8 }, 'snap'],
      [19, { p: 'eCrouch', gh: 0 }, 'o'], [22, { p: 'epAxeUp', glow: 1, gh: 0.3 }, 'o'],
      [27, { p: 'epAxeDown', glow: 1, gh: 1 }, 'snap'], [33, { p: 'epAxeDown', gh: 0.5 }], [40, { p: 'eLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [17, 180], [19, 0], [21, 160], [27, 60], [30, 0]],
    impulse: [[21, -780]],
    hits: [
      { f: 4, n: 3, seg: EX_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'low', fx: 'holy', sfx: 'K' },
      { f: 10, n: 3, seg: EX_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -460], stop: 4, h: 'low', fx: 'holy', sfx: 'K' },
      { f: 16, n: 3, seg: EX_LEG, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [50, -520], akb: [40, -620], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 27, n: 6, seg: EX_LEG, pad: 24, dmg: 60, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], gb: true, stop: 10, h: 'high', fx: 'holyHuge', sfx: 'K', big: 2, expel: true },
    ],
    ev: [[21, 'poleVault'], [27, 'earthSeal']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // pisa no ar e sobe atrás do lançado com um chute para cima
  KU2: {
    name: 'Subida do Monge', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'epCrescent'], [2, { p: 'eTuck', gh: 0.3 }, 'o'], [6, { p: 'epAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'epAirKickUp', gh: 0.3 }], [18, { p: 'eFall', gh: 0 }, 'o'], [28, 'eFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: EX_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'holy', sfx: 'K' }],
    ev: [[2, 'sutraStep']],
  },
  // três chutes em tesoura subindo (o último cola um talismã com o pé), um instante em lótus no ar e o chute duplo que
  // lança alto e arranca a alma
  KCU: {
    name: 'Lótus Celeste', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'epAirKickUp'], [2, { p: 'eTuck', gh: 0.3 }, 'o'],
      [4, { p: 'epScissorA', gh: 0.8 }, 'snap'], [7, { p: 'eTuck', sa: -96 }, 'o'],
      [9, { p: 'epScissorB', gh: 0.8 }, 'snap'], [12, { p: 'eTuck', sa: -96 }, 'o'],
      [14, { p: 'epScissorA', gh: 0.8 }, 'snap'], [17, { p: 'epLotus', gh: 0.2 }, 'o'], [20, { p: 'epLotus', hd: 12 }],
      [22, { p: 'epLotusKick', gh: 1, rot: 4 }, 'snap'], [28, { p: 'epLotusKick', gh: 0.5, rot: -24 }],
      [45, { p: 'eFall', rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -560, 20]],
    hits: [
      { f: 4, n: 3, seg: EC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 9, n: 3, seg: EC_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 14, n: 3, seg: EC_FEET, pad: 22, dmg: 24, stun: 30, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'holy', sfx: 'paper', seal: EC_SEAL },
      { f: 22, n: 5, seg: EC_FEET, pad: 24, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'K', big: 2, expel: true },
    ],
    ev: [[17, 'lotusGlow'], [22, 'holyTrail']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Fisgada do Calcanhar', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'epBackKick', turn: 2 }], [3, { p: 'epChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'epHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'epHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: EC_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'holy', sfx: 'K' }],
    ev: [[2, 'holyTrail']],
  },
  // a roda: chute que prende, uma volta inteira subindo por cima dele e os dois pés na cabeça no alto; mais uma volta
  // descendo do outro lado, coice de costas e o chute em parafuso que arremessa para o lado oposto
  KCB: {
    name: 'Roda Sagrada', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'epHookKick'], [3, { p: 'eKick', gh: 0.7 }, 'snap'], [6, { p: 'eCrouch', gh: 0.2 }, 'o'],
      [9, { p: 'eTuck', rot: 150, gh: 0.5 }, 'i2'], [13, { p: 'epStompDown', rot: 360, gh: 1 }, 'o'], [16, { p: 'epStompDown', rot: 360, gh: 0.4 }],
      [19, { p: 'eTuck', rot: 540 }, 'i2'], [21, { p: 'eTuck', rot: 660 }], [23, { p: 'eLand', rot: 720, gh: 0 }, 'o'],
      [25, { p: 'epChamber', rot: 720, turn: 0.5 }, 'i2'], [27, { p: 'epBackKick', rot: 720, turn: 1, gh: 0.8 }, 'snap'], [30, { p: 'epTornadoW', rot: 720, turn: 1.5 }, 'o'],
      [33, { p: 'epChamber', rot: 720, turn: 2.2, hip: [0, -96], glow: 1, gh: 0.4 }, 'i2'], [36, { p: 'epTornadoKick', rot: 720, turn: 4, gh: 1 }, 'snap'],
      [42, { p: 'epTornadoKick', rot: 720, turn: 4, gh: 0.4 }], [55, { p: 'ready', rot: 720, turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [27, 100], [32, 0], [35, 900], [40, 300], [43, 0]],
    impulse: [[35, -380]],
    noPush: [6, 24],
    script(M, F, O, f) { pilgrimVault(M, F, O, f, 7, 15, 190, 86); },
    hits: [
      { f: 3, n: 3, seg: EX_LEG, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'holy', sfx: 'K' },
      { f: 13, n: 4, seg: EC_FEET, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'holy', sfx: 'K' },
      { f: 27, n: 3, seg: EC_HEEL, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'holy', sfx: 'K' },
      { f: 36, n: 5, seg: EC_FEET, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'holyHuge', sfx: 'K', big: 2, expel: true },
    ],
    ev: [[6, 'sutraStep'], [13, 'sutraStep'], [34, 'holyTrail']],
    cancel: ['X'], cw: [37, 50],
  },
});

// todo golpe termina sem brilho e sem rastro (a pose seguinte herda o que a anterior deixou)
for (const id in MOVES.exorcist) {
  const mv = MOVES.exorcist[id], last = mv.anim[mv.anim.length - 1];
  const pose = typeof last[1] === 'string' ? { p: last[1] } : last[1];
  mv.anim = mv.anim.slice(0, -1).concat([[last[0], Object.assign({}, pose, { glow: 0, gh: 0 }), last[2]]]);
}
