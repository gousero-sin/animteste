// Ikra — golpes por direção, aéreos de ↓ e o combo neutro. Lâmina de luz na palma: passos que deslizam como mercúrio,
// cortes curtos de meia-lua, chutes limpos e longos de bailarina.
//   → leve   Passo Refletido         desliza meio passo e toca com a palma · empurra
//   ↑ leve   Brilho Ascendente       a palma sobe com a meia-lua · ergue
//   ↓ leve   Corte Rasante           agachada, a meia-lua corta rente ao chão · baixo
//   ← leve   Revés de Recuo          corta com o dorso da mão de trás e já desliza para trás
//   → chute  Chute do Gume           passo e chute reto com o peito do pé · empurra
//   ↑ chute  Lua Crescente           salto mortal para trás com o chute que sobe · lança
//   ← chute  Giro de Mercúrio        meia-volta e o coice de costas · empurra
//   no ar ↓  Gota de Mercúrio · Lâmina Descendente (crava: quique) · Pisada de Espelho (quica no rival)
//   LC       Sete Reflexos           três cortes de palma, quatro lascas de luz em leque e a palma que estoura o espelho
'use strict';

Object.assign(IKR_DEF.poses, ikrPoses({
  // passo refletido: o pé da frente desliza e a palma toca no fim do passo
  ikrGlideW: { hip: [-10, -80], ln: 4, hd: 0, hF: [16, -18], hB: [20, -12], fF: [26, 0], fB: [-40, 0], glow: 0.6 },
  ikrGlide: { hip: [22, -76], ln: 18, hd: -8, hF: [70, -10], hB: [-14, -6], fF: [64, 0], fB: [-30, -2], glow: 1 },
  ikrGlideEnd: { hip: [18, -80], ln: 12, hd: -6, hF: [56, -4], hB: [-8, -6], fF: [58, 0], fB: [-28, 0], glow: 0.5 },
  // brilho ascendente: agacha um palmo e a palma sobe reta
  ikrGleamW: { hip: [-4, -70], ln: 16, hd: -4, hF: [20, 16], hB: [-10, 4], fF: [34, 0], fB: [-34, 0], glow: 0.6 },
  ikrGleam: { hip: [8, -90], ln: -6, hd: -16, hF: [42, -58], hB: [-24, -6], fF: [38, 0], fB: [-26, -6], glow: 1 },
  // corte rasante: base larga, o tronco desce e a meia-lua passa rente
  ikrSkimW: { hip: [-6, -50], ln: 24, hd: -4, hF: [10, 20], hB: [-12, 22], fF: [40, 0], fB: [-44, 0], glow: 0.5 },
  ikrSkim: { hip: [10, -44], ln: 34, hd: -10, hF: [76, 40], hB: [-20, 24], fF: [58, 0], fB: [-40, 0], glow: 1 },
  // revés de recuo: a mão de trás cruza o peito e volta pelo dorso; o pé de trás já recua
  ikrRetW: { hip: [-2, -82], ln: 6, hd: -2, hF: [30, -16], hB: [-4, -32], fF: [30, 0], fB: [-34, 0], glow: 0.5 },
  ikrRet: { hip: [-12, -80], ln: 4, hd: -6, hF: [14, -6], hB: [64, -22], fF: [26, 0], fB: [-46, 0], glow: 0.8 },
  ikrRetEnd: { hip: [-20, -82], ln: -2, hd: -2, hF: [30, -14], hB: [40, -6], fF: [20, 0], fB: [-48, 0], glow: 0.3 },
  // chute do gume: o joelho sobe dobrado e o peito do pé estende reto
  ikrEdgeW: { hip: [-4, -86], ln: -4, hd: -4, hF: [36, -20], hB: [-14, -14], fF: [44, -46], fB: [-28, 0], glow: 0.4 },
  ikrEdge: { hip: [10, -86], ln: -20, hd: 4, hF: [24, -28], hB: [-34, -4], fF: [106, -54], fB: [-22, 0], glow: 0.8 },
  ikrEdgeEnd: { hip: [8, -84], ln: -8, hd: 0, hF: [36, -16], hB: [-24, -8], fF: [60, -20], fB: [-26, 0], glow: 0.3 },
  // lua crescente: agacha e o salto mortal para trás sai com o pé da frente cortando para cima
  ikrFlipW: { hip: [-4, -60], ln: 16, hd: -4, hF: [20, 20], hB: [-20, 14], fF: [34, 0], fB: [-34, 0], glow: 0.4 },
  ikrFlip: { hip: [0, -92], ln: -26, hd: -20, hF: [-10, -40], hB: [-30, -30], fF: [58, -120], fB: [-14, -30], glow: 1 },
  // giro de mercúrio: de costas (turn 1) o pé de trás aponta para o rival
  ikrMuleW: { hip: [-2, -84], ln: 8, hd: 4, hF: [30, -20], hB: [10, -20], fF: [26, 0], fB: [-30, -10], glow: 0.3 },
  ikrMule: { hip: [6, -86], ln: 30, hd: 12, hF: [16, 10], hB: [-14, 14], fF: [24, 0], fB: [-104, -74], glow: 0.8 },
  // no ar ↓: a gota (a palma desce reta), a lâmina que desce do alto, a pisada em diagonal
  ikrAirPalmW: { hip: [0, -92], ln: -6, hd: -4, hF: [30, -40], hB: [-24, -20], fF: [18, -30], fB: [-14, -12], glow: 0.5 },
  ikrAirPalm: { hip: [0, -90], ln: 18, hd: 10, hF: [40, 40], hB: [-28, -8], fF: [16, -36], fB: [-16, -18], glow: 1 },
  ikrAirChopW: { hip: [0, -92], ln: -14, hd: -8, hF: [20, -72], hB: [-30, -20], fF: [20, -34], fB: [-14, -16], glow: 0.6 },
  ikrAirChop: { hip: [0, -88], ln: 26, hd: 8, hF: [56, 30], hB: [-26, 0], fF: [16, -40], fB: [-18, -22], glow: 1 },
  ikrHeelDiveW: { hip: [0, -90], ln: -10, hd: 2, hF: [20, -40], hB: [-24, -30], fF: [30, -60], fB: [-14, -28], glow: 0.4 },
  ikrHeelDive: { hip: [0, -90], ln: -24, hd: 8, hF: [0, -30], hB: [-36, -14], fF: [76, 12], fB: [-16, -40], glow: 0.8 },
  // sete reflexos: a palma abre o leque de lascas e estoura o espelho com o passo inteiro
  ikrFanW: { hip: [-6, -82], ln: 0, hd: -2, hF: [10, -30], hB: [16, -20], fF: [30, 0], fB: [-34, 0], glow: 0.8 },
  ikrFan: { hip: [10, -80], ln: 12, hd: -6, hF: [66, -26], hB: [-16, -10], fF: [44, 0], fB: [-30, 0], glow: 1 },
  ikrBurstW: { hip: [-10, -80], ln: -2, hd: 0, hF: [6, -6], hB: [24, -16], fF: [30, 0], fB: [-40, 0], glow: 0.9 },
  ikrBurst: { hip: [22, -76], ln: 20, hd: -8, hF: [78, -18], hB: [-24, -6], fF: [62, 0], fB: [-32, 0], glow: 1 },
}));

const IKR_BOX = [0, -170, 170, 170];
const IKR_BOX_FIN = [-10, -190, 210, 190];
const IKR_BOX_FAN = [0, -190, 230, 190];

Object.assign(MOVES.ikra, {
  LF: {
    name: 'Passo Refletido', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [2, { p: 'ikrGlideW', gh: 0.2 }, 'o'], [6, { p: 'ikrGlide', gh: 0.6 }, 'snap'], [9, { p: 'ikrGlide', gh: 0.2 }], [14, { p: 'ikrGlideEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [6, 180], [9, 0]],
    hits: [{ f: 6, n: 3, seg: IKR_ARM_F, pad: 18, dmg: 36, stun: 19, bstun: 11, kb: [240, 0], stop: 5, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[2, 'ikrSlideFx'], [6, 'ikrPalmFx']],
  },
  LU: {
    name: 'Brilho Ascendente', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, { p: 'ikrGleamW', gh: 0.2 }, 'o'], [6, { p: 'ikrGleam', gh: 0.7 }, 'snap'], [10, { p: 'ikrGleam', gh: 0.4 }], [14, { p: 'ikrGleam', gh: 0 }], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 120], [8, 0]],
    hits: [{ f: 6, n: 4, seg: IKR_ARM_F, pad: 24, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 5, h: 'mid', fx: 'ikrRise', sfx: 'ikrChime' }],
    ev: [[6, 'ikrRiseFx']],
  },
  LD: {
    name: 'Corte Rasante', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, { p: 'ikrSkimW', gh: 0.2 }, 'o'], [6, { p: 'ikrSkim', gh: 0.7 }, 'snap'], [9, 'ikrSkim'], [15, { p: 'ikrSkimW', gh: 0 }, 'sine'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: IKR_ARM_F, pad: 20, dmg: 30, stun: 18, bstun: 11, kb: [170, 0], stop: 5, h: 'low', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[6, 'ikrSkimFx']],
  },
  // revés de recuo: o dorso corta e ela já desliza para trás, fora do alcance
  LB: {
    name: 'Revés de Recuo', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, { p: 'ikrRetW', gh: 0.2 }, 'o'], [6, { p: 'ikrRet', gh: 0.7 }, 'snap'], [10, { p: 'ikrRet', gh: 0.2 }], [16, { p: 'ikrRetEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 60], [8, -380], [14, -120], [18, 0]],
    hits: [{ f: 6, n: 4, seg: IKR_ARM_B, pad: 24, dmg: 34, stun: 20, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[6, 'ikrBackFx'], [8, 'ikrSlideFx']],
  },
  KF: {
    name: 'Chute do Gume', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, { p: 'ikrEdgeW', gh: 0.2 }, 'o'], [9, { p: 'ikrEdge', gh: 0.6 }, 'snap'], [14, { p: 'ikrEdge', gh: 0.2 }], [21, { p: 'ikrEdgeEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 540], [12, 180], [16, 0]],
    hits: [{ f: 9, n: 5, seg: IKR_LEG_HIP, pad: 22, dmg: 54, stun: 24, bstun: 14, kb: [540, 0], stop: 7, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick', big: 1 }],
    ev: [[4, 'ikrSlideFx'], [9, 'ikrKickFx']],
  },
  // lua crescente: o salto mortal para trás; o pé da frente desenha a meia-lua subindo
  KU: {
    name: 'Lua Crescente', s: 9, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, { p: 'ikrFlipW', gh: 0.2 }, 'o'], [9, { p: 'ikrFlip', gh: 0.9 }, 'snap'], [13, { p: 'ikrFlip', rot: -90, gh: 0.6 }, 'o'], [18, { p: 'ikrTuck', rot: -230, gh: 0.3 }, 'o'],
      [24, { p: 'ikrTuck', rot: -330 }, 'o'], [30, { p: 'ikrFall', rot: -360, gh: 0 }, 'sine'], [36, { p: 'ikrFall', rot: -360 }, 'sine']],
    vel: [[0, 0], [3, 160], [9, -60]],
    impulse: [[9, -780, -60]],
    hits: [{ f: 9, n: 5, seg: [IKR_LEG_HIP], pad: 24, dmg: 56, stun: 30, kb: [70, -1080], akb: [70, -1040], stop: 7, h: 'mid', fx: 'ikrRise', sfx: 'ikrKick', big: 1 }],
    ev: [[4, 'ikrGatherFx'], [9, 'ikrFlipFx']],
    jc: true, cw: [9, 27],
  },
  KB: {
    name: 'Giro de Mercúrio', s: 10, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'ikrMuleW', turn: 0.5, gh: 0.2 }, 'i2'], [10, { p: 'ikrMule', turn: 1, gh: 0.7 }, 'snap'], [15, { p: 'ikrMule', turn: 1.1, gh: 0.2 }], [22, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [34, { p: 'ready', turn: 0 }, 'sine']],
    vel: [[0, 0], [4, 160], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, seg: IKR_HEEL_HIP, pad: 22, dmg: 56, stun: 24, bstun: 15, kb: [560, 0], stop: 7, h: 'mid', fx: 'ikrShin', sfx: 'ikrKick', big: 1 }],
    ev: [[5, 'ikrSpinFx'], [10, 'ikrKickFx']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Gota de Mercúrio', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'ikrFall'], [2, { p: 'ikrAirPalmW', gh: 0.2 }, 'o'], [5, { p: 'ikrAirPalm', gh: 0.7 }, 'snap'], [9, { p: 'ikrAirPalm', gh: 0.3 }], [20, { p: 'ikrFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: IKR_ARM_F, pad: 22, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 5, h: 'high', fx: 'ikrSilver', sfx: 'ikrChime' }],
    ev: [[5, 'ikrPalmFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // lâmina descendente: a meia-lua sobe acima da cabeça e desce reta; crava (quique)
  JHD: {
    name: 'Lâmina Descendente', s: 9, a: 5, r: 14, air: true, landLag: 9,
    anim: [[0, 'ikrFall'], [4, { p: 'ikrAirChopW', gh: 0.3 }, 'o'], [9, { p: 'ikrAirChop', gh: 1 }, 'snap'], [14, { p: 'ikrAirChop', gh: 0.4 }], [28, { p: 'ikrFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: IKR_ARM_F, pad: 28, dmg: 62, stun: 22, bstun: 14, kb: [180, 0], akb: [140, 760], gb: true, stop: 8, h: 'high', fx: 'ikrLunar', sfx: 'ikrBlade', big: 1, chip: 4 }],
    ev: [[4, 'ikrGatherFx'], [9, 'ikrChopFx']],
  },
  JKD: {
    name: 'Pisada de Espelho', s: 6, a: 14, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'ikrFall'], [3, { p: 'ikrHeelDiveW', gh: 0.2 }, 'o'], [6, { p: 'ikrHeelDive', gh: 0.7 }, 'snap'], [20, { p: 'ikrHeelDive', gh: 0.4 }], [30, { p: 'ikrFall', gh: 0 }, 'sine']],
    impulse: [[6, 900, 520]],
    hitBounce: [220, 700],
    hits: [{ f: 6, n: 14, seg: IKR_LEG_HIP, pad: 24, dmg: 48, stun: 22, kb: [300, 0], akb: [260, 380], stop: 6, h: 'high', fx: 'ikrShin', sfx: 'ikrKick' }],
    ev: [[6, 'ikrDiveFx']],
  },
  // ---------- combo neutro ----------
  // sete reflexos: palma, dorso, palma; a mão abre o leque e quatro lascas de luz cortam; a palma estoura o espelho
  LC: {
    name: 'Sete Reflexos', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'ikrBackhand'], [1, { p: 'ikrTouchW', gh: 0.2 }, 'o'], [3, { p: 'ikrTouch', gh: 0.7 }, 'snap'], [5, { p: 'ikrBackhandW', gh: 0.2 }, 'o'], [7, { p: 'ikrBackhand', gh: 0.7 }, 'snap'],
      [9, { p: 'ikrTouchW', gh: 0.2 }, 'o'], [11, { p: 'ikrTouch', hF: [66, -22], gh: 0.8 }, 'snap'], [13, { p: 'ikrFanW', gh: 0.6 }, 'o'], [15, { p: 'ikrFan', gh: 1 }, 'snap'],
      [21, { p: 'ikrFan', hF: [62, -40], gh: 1 }, 'sine'], [23, { p: 'ikrBurstW', gh: 0.8 }, 'o'], [26, { p: 'ikrBurst', gh: 1 }, 'snap'], [33, 'ikrBurst'],
      [41, { p: 'ikrGlideEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [14, 240], [20, 0], [25, 360], [28, 0]],
    hits: [
      { f: 3, n: 3, box: IKR_BOX, dmg: 16, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 7, n: 3, box: IKR_BOX, dmg: 16, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 11, n: 3, box: IKR_BOX, dmg: 16, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'ikrSilver', sfx: 'ikrChime' },
      { f: 15, n: 2, box: IKR_BOX_FAN, dmg: 9, stun: 28, bstun: 8, kb: [0, 0], stop: 2, h: 'mid', fx: 'ikrShard', sfx: 'ikrShard' },
      { f: 17, n: 2, box: IKR_BOX_FAN, dmg: 9, stun: 28, bstun: 8, kb: [0, 0], stop: 2, h: 'mid', fx: 'ikrShard', sfx: 'ikrShard' },
      { f: 19, n: 2, box: IKR_BOX_FAN, dmg: 9, stun: 28, bstun: 8, kb: [0, 0], stop: 2, h: 'mid', fx: 'ikrShard', sfx: 'ikrShard' },
      { f: 21, n: 2, box: IKR_BOX_FAN, dmg: 9, stun: 28, bstun: 8, kb: [0, 0], stop: 2, h: 'mid', fx: 'ikrShard', sfx: 'ikrShard' },
      { f: 26, n: 3, box: IKR_BOX_FIN, dmg: 36, stun: 36, bstun: 16, kb: [760, -280], akb: [760, -300], stop: 10, h: 'mid', fx: 'ikrBurst', sfx: 'ikrShatter', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'ikrPalmFx'], [7, 'ikrBackFx'], [11, 'ikrPalmFx'], [15, 'ikrFanFx'], [26, 'ikrBurstFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, ikrFoe(O), 84, 520);
      if (!ikrCanHold(F, O)) return;
      if (f >= 4 && f <= 25) { ikrPin(M, F, O, f, 4, 25, 'hitMid'); ikrCarryAhead(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [30, 48],
  },
});
