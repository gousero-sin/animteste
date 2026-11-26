// Constantino — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Briga suja e demonologia na mesma
// frase. Todo combo fluido fecha com `pay`: o sangue dos outros abate a dívida dele.
// Leve: → Arrastado pela Gola (agarra a lapela, soca com a outra, testada e empurrão); ↓ Cova Rasa (soco no rim, a mão na nuca
// força para baixo, duas joelhadas e as mãos do chão puxam); ↑ Forca de Fumaça (a fumaça do cigarro laça o pescoço, ergue,
// dois ganchos por baixo e a brasa na testa lança); ← Troca com a Sombra (afunda na própria sombra, sai do outro lado,
// cotovelo na nuca e a palma manda embora).
// Chute: parado Sapateado de Bar (canela, joelho, pisa no pé, sola e pé no peito); → Até a Parede (chute, joelhada segurando
// a gola, empurra e a voadora de dois pés com o sobretudo aberto); ↓ Enterro (a mão do chão segura o tornozelo, duas canelas
// e o calcanhar de cima); ↑ Escada do Inferno (agarra pela gola e pisa numa mão de sombra que os ergue, dois chutes lá em
// cima e o calcanhar crava); ← Rasteira por Baixo (desliza entre as pernas, levanta atrás e chuta para o outro lado).
'use strict';

Object.assign(CHAR_DEFS.constantino.poses, ctnPoses({
  // etapas 2
  ctnStep2W: { hip: [-6, -74], ln: 4, hd: 6, hF: [8, 8], hB: [-14, -8], fF: [38, 0], fB: [-44, 0], aux: 1, nk: 1 },
  ctnStep2: { hip: [22, -68], ln: 28, hd: -2, hF: [-2, 18], hB: [62, -16], fF: [66, 0], fB: [-42, 0], aux: 1, nk: 1 },
  ctnLow2W: { hip: [-6, -60], ln: 26, hd: 6, hF: [14, 20], hB: [-8, 8], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 1 },
  ctnLow2: { hip: [14, -50], ln: 34, hd: -6, hF: [0, 28], hB: [60, 22], fF: [60, 0], fB: [-52, 0], aux: 1, nk: 1 },
  ctnUp2: { hip: [0, -90], ln: -8, hd: -18, hF: [34, -44], hB: [-12, 14], fF: [24, -34], fB: [-14, -16], aux: 1, nk: 1 },
  ctnBack2W: { hip: [-6, -80], ln: -2, hd: 4, hF: [26, -10], hB: [-6, 18], fF: [30, 0], fB: [-44, 0], aux: 3 },
  ctnBack2: { hip: [-4, -78], ln: 10, hd: 0, hF: [62, -8], hB: [-14, 24], fF: [36, 0], fB: [-46, 0], aux: 3, pl: 40, pa: 0 },
  ctnPull2: { hip: [-16, -78], ln: -8, hd: 6, hF: [26, 2], hB: [-14, 24], fF: [28, 0], fB: [-50, 0], aux: 3 },
  ctnSwitch: { hip: [8, -86], ln: -26, hd: 10, hF: [8, 16], hB: [-14, 20], fF: [10, 0], fB: [98, -70], aux: 1 },
  ctnFly2W: { hip: [8, -70], ln: 22, hd: -4, hF: [24, 6], hB: [-12, 20], fF: [36, 0], fB: [-40, -10], aux: 1 },
  ctnFly2: { hip: [22, -104], ln: -36, hd: 14, hF: [-14, 8], hB: [-24, -8], fF: [108, -92], fB: [82, -78], aux: 1 },
  ctnScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [28, 22], hB: [4, 30], fF: [30, 0], fB: [-36, 0], aux: 1 },
  ctnScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [32, 24], hB: [-4, 28], fF: [82, -56], fB: [-42, 0], aux: 1 },
  ctnAirUp: { hip: [0, -88], ln: -28, hd: -14, hF: [14, -28], hB: [-16, -18], fF: [54, -152], fB: [-8, -40], aux: 1 },
  ctnHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 18], hB: [-8, 22], fF: [22, 0], fB: [-104, -92], aux: 1 },

  // ---------- leve →: Arrastado pela Gola ----------
  ctnCollar: { hip: [14, -76], ln: 16, hd: -2, hF: [60, -16], hB: [-12, 6], fF: [52, 0], fB: [-36, 0], aux: 3, nk: 1, glow: 0.2 },
  ctnCollarA: { hip: [18, -74], ln: 20, hd: -2, hF: [56, -14], hB: [50, -22], fF: [20, 0], fB: [-34, 0], aux: 3, nk: 1 },
  ctnCollarW: { hip: [18, -78], ln: 8, hd: 4, hF: [58, -16], hB: [-18, -10], fF: [62, 0], fB: [-26, 0], aux: 3, nk: 1 },
  ctnCollarB: { hip: [22, -72], ln: 24, hd: 0, hF: [54, -12], hB: [52, -6], fF: [56, 0], fB: [-14, 0], aux: 3, nk: 1 },
  ctnCollarHead: { hip: [26, -70], ln: 34, hd: 22, hF: [50, 6], hB: [44, 14], fF: [64, 0], fB: [-30, 0], aux: 3, nk: 3 },
  ctnShoveW: { hip: [-6, -74], ln: -6, hd: 6, hF: [12, 2], hB: [8, 8], fF: [30, 0], fB: [-48, 0], aux: 3, nk: 3 },
  ctnShove: { hip: [30, -68], ln: 32, hd: -6, hF: [62, -8], hB: [58, 4], fF: [78, 0], fB: [-54, 0], aux: 3, nk: 3, glow: 0.8 },

  // ---------- leve ↓: Cova Rasa ----------
  ctnNape: { hip: [12, -66], ln: 32, hd: 8, hF: [56, 20], hB: [-12, 20], fF: [50, 0], fB: [-40, 0], aux: 3, nk: 1 },
  ctnKneeA: { hip: [14, -76], ln: 22, hd: 10, hF: [50, 34], hB: [-16, 12], fF: [50, -44], fB: [-30, 0], aux: 3, nk: 1 },
  ctnKneeB: { hip: [12, -72], ln: 24, hd: 8, hF: [50, 36], hB: [-18, 8], fF: [28, 0], fB: [46, -42], aux: 3, nk: 1 },
  ctnPressW: { hip: [0, -90], ln: -6, hd: -2, hF: [44, -6], hB: [-8, -46], fF: [36, 0], fB: [-34, 0], aux: 3, nk: 1, glow: 0.8 },
  ctnPress: { hip: [14, -46], ln: 50, hd: 12, hF: [50, 44], hB: [30, 52], fF: [46, 0], fB: [-46, 0], aux: 3, nk: 3, glow: 1 },

  // ---------- leve ↑: Forca de Fumaça ----------
  ctnNoose: { hip: [0, -88], ln: -6, hd: -14, hF: [34, -50], hB: [-12, 8], fF: [24, -36], fB: [-12, -16], aux: 2, pl: 66, pa: -70, glow: 0.6 },
  ctnNooseA: { hip: [0, -88], ln: 2, hd: -12, hF: [32, -40], hB: [44, -32], fF: [20, -40], fB: [-16, -18], aux: 2, nk: 1, pl: 60, pa: -60, glow: 0.8 },
  ctnNooseB: { hip: [0, -88], ln: -8, hd: -18, hF: [44, -38], hB: [-6, 6], fF: [28, -34], fB: [-12, -24], aux: 1, nk: 1, pl: 54, pa: -56, glow: 0.8 },
  ctnBrand: { hip: [0, -90], ln: 8, hd: -8, hF: [58, -30], hB: [-16, 16], fF: [24, -36], fB: [-18, -20], aux: 2, glow: 1 },
  ctnBrandW: { hip: [0, -90], ln: -14, hd: -6, hF: [12, -30], hB: [-12, 8], fF: [20, -30], fB: [-14, -12], aux: 2, glow: 1 },

  // ---------- leve ←: Troca com a Sombra ----------
  ctnSinkW: { hip: [6, -60], ln: 24, hd: 10, hF: [40, 20], hB: [-12, 34], fF: [36, 0], fB: [-36, 0], aux: 2, glow: 0.8, gh: 0.3 },
  ctnSink: { hip: [4, -30], ln: 34, hd: 16, hF: [26, 40], hB: [-12, 40], fF: [30, 0], fB: [-30, 0], aux: 2, glow: 1, vis: 0.08 },
  ctnEmerge: { hip: [-4, -60], ln: -8, hd: 4, hF: [12, -24], hB: [-14, 20], fF: [30, 0], fB: [-40, 0], aux: 1, glow: 0.8 },
  ctnElbow: { hip: [18, -76], ln: 26, hd: 6, hF: [26, 2], hB: [-12, 24], fF: [54, 0], fB: [-38, 0], aux: 1 },
  ctnBanish: { hip: [28, -68], ln: 28, hd: -6, hF: [60, -12], hB: [-22, 24], fF: [74, 0], fB: [-52, 0], aux: 3, pl: 72, pa: -4, glow: 1 },

  // ---------- chute parado: Sapateado de Bar ----------
  ctnShin: { hip: [2, -82], ln: -6, hd: 8, hF: [22, 12], hB: [-14, 22], fF: [80, -20], fB: [-20, 0], aux: 1 },
  ctnKneeKick: { hip: [6, -82], ln: -16, hd: 6, hF: [18, 12], hB: [-12, 18], fF: [4, 0], fB: [92, -46], aux: 1 },
  ctnToeStomp: { hip: [18, -80], ln: 16, hd: 14, hF: [30, 10], hB: [-12, 22], fF: [72, -2], fB: [-14, 0], aux: 1 },
  ctnSole: { hip: [8, -86], ln: -22, hd: 6, hF: [12, 16], hB: [-14, 20], fF: [8, 0], fB: [94, -84], aux: 1 },
  ctnPushKickW: { hip: [-10, -86], ln: -12, hd: 6, hF: [24, -2], hB: [-14, 8], fF: [24, -56], fB: [-20, 0], aux: 1, glow: 0.5 },
  ctnPushKick: { hip: [12, -88], ln: -32, hd: 12, hF: [-4, 20], hB: [-24, 8], fF: [106, -84], fB: [-16, -2], aux: 1, glow: 0.9 },

  // ---------- chute →: Até a Parede ----------
  ctnRunKick: { hip: [16, -84], ln: -18, hd: 6, hF: [22, 6], hB: [-22, 16], fF: [102, -52], fB: [-10, 0], aux: 1 },
  ctnCollarKnee: { hip: [18, -84], ln: 8, hd: 2, hF: [50, -12], hB: [46, -2], fF: [56, -54], fB: [-26, 0], aux: 3, nk: 3 },
  ctnThrust: { hip: [28, -70], ln: 26, hd: -4, hF: [60, -6], hB: [54, 6], fF: [72, 0], fB: [-46, 0], aux: 3, nk: 3 },
  ctnDropW: { hip: [6, -66], ln: 18, hd: -4, hF: [-16, 14], hB: [-26, 20], fF: [34, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 0.6 },
  ctnDropKick: { hip: [20, -112], ln: -44, hd: 16, hF: [-22, 6], hB: [-30, -10], fF: [112, -96], fB: [90, -80], aux: 1, nk: 1, glow: 1 },
  ctnDropLand: { hip: [10, -46], ln: 24, hd: 6, hF: [30, 38], hB: [-8, 36], fF: [42, 0], fB: [-44, 0] },

  // ---------- chute ↓: Enterro ----------
  ctnPin: { hip: [8, -62], ln: 26, hd: 10, hF: [36, 44], hB: [-14, 22], fF: [52, 0], fB: [-40, 0], aux: 3, glow: 0.8 },
  ctnLowA: { hip: [-2, -66], ln: 6, hd: 8, hF: [26, 18], hB: [-20, 14], fF: [94, -12], fB: [-30, 0], aux: 1 },
  ctnLowB: { hip: [-2, -62], ln: 8, hd: 8, hF: [26, 18], hB: [-20, 14], fF: [20, 0], fB: [90, -14], aux: 1 },
  ctnAxeUp: { hip: [-4, -92], ln: -24, hd: -6, hF: [28, -12], hB: [-30, -10], fF: [70, -146], fB: [-14, 0], aux: 1, glow: 1 },
  ctnAxeDown: { hip: [10, -68], ln: 26, hd: 12, hF: [16, 14], hB: [-12, 18], fF: [92, -14], fB: [-30, 0], aux: 1, glow: 1 },

  // ---------- chute ↑: Escada do Inferno ----------
  ctnLadderGrab: { hip: [2, -86], ln: 2, hd: -10, hF: [46, -30], hB: [-18, 8], fF: [28, -24], fB: [-16, -6], aux: 3, nk: 1 },
  ctnLadderA: { hip: [0, -88], ln: -18, hd: -6, hF: [44, -28], hB: [-24, -6], fF: [84, -82], fB: [-12, -30], aux: 3, nk: 1, glow: 0.8 },
  ctnLadderB: { hip: [0, -88], ln: -22, hd: -8, hF: [44, -28], hB: [-24, -6], fF: [-6, -34], fB: [84, -96], aux: 3, nk: 1, glow: 0.8 },
  ctnLadderAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [32, -24], hB: [-28, -18], fF: [56, -156], fB: [-8, -36], aux: 1, nk: 1, glow: 1 },
  ctnLadderAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [22, 4], hB: [-14, 10], fF: [86, -26], fB: [-14, -30], aux: 1, nk: 1, glow: 1 },

  // ---------- chute ←: Rasteira por Baixo ----------
  ctnSlideW: { hip: [-4, -46], ln: 30, hd: 0, hF: [20, 36], hB: [-28, 44], fF: [50, 0], fB: [-40, 0], aux: 1 },
  ctnSlide: { hip: [10, -24], ln: -60, hd: 22, hF: [-18, 40], hB: [-32, 44], fF: [98, -12], fB: [40, -2], aux: 1 },
  ctnRiseBack: { hip: [0, -60], ln: 14, hd: 10, hF: [22, 16], hB: [-10, 28], fF: [30, 0], fB: [-44, 0], aux: 1 },
  ctnBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [16, 24], hB: [-8, 28], fF: [22, 0], fB: [-100, -80], aux: 1, glow: 0.7 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function ctnPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ctnLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.ctnPass = { x0: F.x, x1 };
  }
  const V = F.ctnPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.ctnPass = null;
}
const ctnFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

Object.assign(MOVES.constantino, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Passo Torto', s: 6, a: 3, r: 15,
    anim: [[0, 'ctnStep'], [2, { p: 'ctnStep2W', gh: 0.3 }, 'o'], [6, { p: 'ctnStep2', gh: 0.8 }, 'snap'], [9, { p: 'ctnStep2', gh: 0.3 }], [16, { p: 'ctnStep2', hB: [46, 8], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: CTN_CROSS_ARM, pad: 18, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'ctnPunch', sfx: 'ctnPunch' }],
    ev: [[2, 'ctnScuff']],
  },
  // agarra a lapela e não solta: soca com a outra andando, testada e o empurrão com as duas mãos
  LCF: {
    name: 'Arrastado pela Gola', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'ctnStep2'], [1, { p: 'ctnCollar', hF: [40, -8] }, 'o'], [3, { p: 'ctnCollar', gh: 0.7 }, 'snap'], [6, 'ctnCollar'],
      [9, { p: 'ctnCollarW', gh: 0.2 }, 'o'], [11, { p: 'ctnCollarA', gh: 0.7 }, 'snap'], [14, 'ctnCollarA'],
      [16, { p: 'ctnCollarW', fF: [28, 0], fB: [-54, 0] }, 'o'], [18, { p: 'ctnCollarB', gh: 0.7 }, 'snap'], [21, 'ctnCollarB'],
      [23, { p: 'ctnButtW', hF: [52, -14], gh: 0.2 }, 'o'], [25, { p: 'ctnCollarHead', gh: 0.8 }, 'snap'], [28, 'ctnCollarHead'],
      [30, { p: 'ctnShoveW', gh: 0.2 }, 'o'], [33, { p: 'ctnShove', gh: 1 }, 'snap'], [38, 'ctnShove'], [46, { p: 'ctnShove', hip: [20, -72], hF: [50, 4], hB: [44, 12], gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [4, 60], [9, 300], [14, 300], [20, 320], [24, 200], [30, 0], [32, 460], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: CTN_ARM, pad: 20, dmg: 14, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'ctnPunch', sfx: 'ctnGrab' },
      { f: 11, n: 2, seg: CTN_CROSS_ARM, pad: 20, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 4, h: 'high', fx: 'ctnPunch', sfx: 'ctnPunch' },
      { f: 18, n: 2, seg: CTN_CROSS_ARM, pad: 20, dmg: 20, stun: 24, bstun: 9, kb: [60, 0], stop: 4, h: 'high', fx: 'ctnPunch', sfx: 'ctnPunch' },
      { f: 25, n: 2, seg: [CTN_HEAD, CTN_ARM], pad: 24, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 5, h: 'high', fx: 'ctnPunchBig', sfx: 'ctnHeadbutt' },
      { f: 33, n: 4, seg: CTN_ARM, pad: 24, dmg: 52, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'ctnHuge', sfx: 'ctnPunchBig', big: 2, pay: 12 },
    ],
    ev: [[3, 'ctnCollarFx'], [33, 'ctnCoatSnap']],
    script(M, F, O, f) { ctnGrip(M, F, O, f, 3, 29, { joint: 'hF', dx: 8, k: 0.55, ground: true }); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outro no Rim', s: 6, a: 3, r: 15,
    anim: [[0, 'ctnRib'], [3, { p: 'ctnLow2W', gh: 0.3 }, 'o'], [6, { p: 'ctnLow2', gh: 0.8 }, 'snap'], [9, { p: 'ctnLow2', gh: 0.3 }], [16, { p: 'ctnLow2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CTN_CROSS_ARM, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'ctnPunch', sfx: 'ctnPunch' }],
  },
  // soco no rim, a mão na nuca força para baixo, duas joelhadas, e as mãos do chão puxam o resto
  LCD: {
    name: 'Cova Rasa', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'ctnLow2'], [1, { p: 'ctnRibW', gh: 0.2 }, 'o'], [3, { p: 'ctnRib', gh: 0.7 }, 'snap'], [7, { p: 'ctnNape', gh: 0.2 }, 'o'],
      [10, { p: 'ctnNape', hF: [50, 30] }], [12, { p: 'ctnKneeA', gh: 0.8 }, 'snap'], [15, 'ctnNape', 'o'], [18, { p: 'ctnKneeB', gh: 0.8 }, 'snap'], [21, 'ctnNape', 'o'],
      [26, { p: 'ctnPressW', gh: 0.3 }, 'o'], [30, { p: 'ctnPressW', hip: [0, -94], hB: [-6, -52] }], [33, { p: 'ctnPress', gh: 1 }, 'snap'], [39, 'ctnPress'], [50, { p: 'ctnCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: CTN_ARM, pad: 20, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'ctnPunch', sfx: 'ctnPunch' },
      { f: 12, n: 2, seg: ['hip', 'kF'], pad: 30, dmg: 22, stun: 26, bstun: 9, kb: [20, 0], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 18, n: 2, seg: ['hip', 'kB'], pad: 30, dmg: 24, stun: 28, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 33, n: 4, seg: [CTN_ARM, CTN_CROSS_ARM], pad: 28, dmg: 64, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'ctnHuge', sfx: 'ctnClaim', big: 2, pay: 12 },
    ],
    ev: [[7, 'ctnNapeFx'], [26, 'ctnSignCast'], [33, 'ctnFloorHands'], [33, 'ctnFloorCrack']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 66, 720);
      ctnGrip(M, F, O, f, 7, 32, { joint: 'hF', dx: 12, k: 0.42, ground: true });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Gancho Atrás', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'ctnHookTop'], [2, { p: 'ctnCrouch', gh: 0.2 }, 'o'], [4, { p: 'ctnTuck', gh: 0.6 }, 'o'], [7, { p: 'ctnUp2', gh: 0.8 }, 'snap'], [11, { p: 'ctnUp2', gh: 0.3 }], [20, { p: 'ctnFall', gh: 0 }, 'sine'], [30, 'ctnFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: CTN_ARM, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'ctnPunch', sfx: 'ctnPunch' }],
    ev: [[3, 'ctnScuff']],
  },
  // a fumaça laça o pescoço e ergue; dois ganchos por baixo; a brasa do cigarro na testa lança lá para cima
  LCU: {
    name: 'Forca de Fumaça', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ctnUp2'], [1, { p: 'ctnNoose', pl: 20 }, 'o'], [3, { p: 'ctnNoose', gh: 0.7 }, 'snap'], [7, 'ctnNoose'],
      [9, { p: 'ctnNooseA', gh: 0.7 }, 'snap'], [12, 'ctnNooseA'], [14, { p: 'ctnNooseB', gh: 0.7 }, 'snap'], [18, 'ctnNooseB'],
      [20, { p: 'ctnBrandW', gh: 0.2 }, 'o'], [23, { p: 'ctnBrand', gh: 1 }, 'snap'], [28, 'ctnBrand'], [36, { p: 'ctnFall', gh: 0 }, 'o'], [51, 'ctnFall', 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -420, 30], [28, 1000, 40]],
    hits: [
      { f: 3, n: 3, seg: CTN_SIGN, pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'ctnInk', sfx: 'ctnInk' },
      { f: 9, n: 2, seg: [CTN_CROSS_ARM, CTN_ARM], pad: 24, dmg: 20, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'ctnPunch', sfx: 'ctnPunch' },
      { f: 14, n: 2, seg: CTN_ARM, pad: 24, dmg: 22, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'ctnPunch', sfx: 'ctnPunch' },
      { f: 23, n: 4, seg: CTN_ARM, pad: 26, dmg: 62, stun: 40, kb: [160, -1150], akb: [160, -1150], stop: 10, h: 'mid', fx: 'ctnHuge', sfx: 'ctnBurn', big: 2, pay: 12 },
    ],
    ev: [[3, 'ctnNooseFx'], [23, 'ctnAshFx']],
    script(M, F, O, f) { ctnGrip(M, F, O, f, 4, 22, { joint: 'hF', dy: 40, dx: 22, k: 0.42 }); },
    cancel: ['X'], cw: [24, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Mão na Gravata', s: 8, a: 4, r: 17,
    anim: [[0, 'ctnAshHop'], [3, { p: 'ctnBack2W', gh: 0.2 }, 'o'], [8, { p: 'ctnBack2', gh: 0.8 }, 'snap'], [11, { p: 'ctnBack2', gh: 0.3 }], [16, { p: 'ctnPull2', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: CTN_SIGN, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'ctnInk', sfx: 'ctnGrab' }],
  },
  // afunda na própria sombra, sai do outro lado, cotovelo na nuca e a palma manda embora do novo lado
  LCB: {
    name: 'Troca com a Sombra', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'ctnPull2'], [1, { p: 'ctnAshW', gh: 0.2 }, 'o'], [3, { p: 'ctnAsh', gh: 0.7 }, 'snap'], [6, { p: 'ctnSinkW' }, 'o'], [9, { p: 'ctnSink' }, 'o'], [14, { p: 'ctnSink' }],
      [16, { p: 'ctnEmerge', vis: 1, gh: 0.5 }, 'o'], [19, { p: 'ctnElbow', gh: 0.9 }, 'snap'], [23, 'ctnElbow'],
      [27, { p: 'ctnPalmW', gh: 0.2 }, 'o'], [30, { p: 'ctnPalmW', hip: [-18, -72], glow: 1 }], [32, { p: 'ctnBanish', gh: 1 }, 'snap'], [38, 'ctnBanish'], [46, { p: 'ctnPalmEnd', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      if (f === 14) { crossUp(M, F, O, 72); emit(M, 'mvfx', F, { name: 'ctnShadowOut', o: {}, mv: 'LCB' }); }
      if (F.hitMask & 1) { O.vx = 0; }
    },
    hits: [
      { f: 3, n: 3, seg: CTN_ARM, pad: 20, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'ctnBurn', sfx: 'ctnPunch' },
      { f: 19, n: 3, seg: CTN_ARM, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'ctnPunchBig', sfx: 'ctnPunchBig' },
      { f: 32, n: 4, seg: CTN_SIGN, pad: 26, dmg: 72, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'ctnHuge', sfx: 'ctnInk', big: 2, pay: 12 },
    ],
    ev: [[6, 'ctnShadowIn'], [27, 'ctnSignCast'], [32, 'ctnAirSign']],
    cancel: ['X'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Sola na Coxa', s: 7, a: 4, r: 17,
    anim: [[0, 'ctnKick'], [3, { p: 'ctnKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'ctnSwitch', gh: 0.7 }, 'snap'], [11, { p: 'ctnSwitch', gh: 0.3 }], [18, { p: 'ctnKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CTN_HEEL, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' }],
  },
  // canela, joelho, pisa no pé (ele fica preso), sola no peito, recolhe a perna e o pé no peito que manda longe
  KC: {
    name: 'Sapateado de Bar', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'ctnSwitch'], [1, { p: 'ctnKickW', gh: 0.2 }, 'o'], [3, { p: 'ctnShin', gh: 0.7 }, 'snap'], [5, { p: 'ctnCrane', gh: 0.2 }, 'o'],
      [8, { p: 'ctnKneeKick', gh: 0.7 }, 'snap'], [10, { p: 'ctnCrane' }, 'o'],
      [13, { p: 'ctnToeStomp', gh: 0.7 }, 'snap'], [18, 'ctnToeStomp'], [20, { p: 'ctnCrane' }, 'o'], [23, { p: 'ctnSole', gh: 0.8 }, 'snap'], [25, 'ctnSole'],
      [29, { p: 'ctnPushKickW', gh: 0.2 }, 'o'], [31, { p: 'ctnPushKickW', hip: [-14, -84] }], [33, { p: 'ctnPushKick', gh: 1 }, 'snap'], [38, 'ctnPushKick'], [46, { p: 'ctnCrane', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, seg: CTN_LEG, pad: 22, dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'low', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 8, n: 2, seg: CTN_HEEL, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 13, n: 3, seg: CTN_LEG_HIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'low', fx: 'ctnPunchBig', sfx: 'ctnStomp' },
      { f: 23, n: 2, seg: CTN_HEEL, pad: 26, dmg: 26, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 33, n: 4, seg: CTN_LEG_HIP, pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'ctnHuge', sfx: 'ctnKick', big: 2, pay: 12 },
    ],
    ev: [[13, 'ctnStompFx'], [33, 'ctnCoatSnap']],
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Porta Arrombada', s: 7, a: 5, r: 18,
    anim: [[0, 'ctnSide'], [3, { p: 'ctnFly2W', gh: 0.3 }, 'o'], [7, { p: 'ctnFly2', gh: 0.8 }, 'snap'], [12, { p: 'ctnFly2', gh: 0.3 }], [19, { p: 'ctnLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [CTN_LEG, CTN_HEEL], pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' }],
    ev: [[3, 'ctnScuff'], [7, 'ctnCoatSnap']],
  },
  // chute andando, joelhada segurando a gola, empurra com as duas mãos e a voadora de dois pés com o sobretudo aberto
  KCF: {
    name: 'Até a Parede', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'ctnFly2'], [1, { p: 'ctnCrane', gh: 0.2 }, 'o'], [3, { p: 'ctnRunKick', gh: 0.7 }, 'snap'], [6, { p: 'ctnCollarW', gh: 0.2 }, 'o'],
      [9, { p: 'ctnCollarKnee', gh: 0.7 }, 'snap'], [12, { p: 'ctnCollarKnee' }], [14, { p: 'ctnShoveW', gh: 0.2 }, 'o'], [17, { p: 'ctnThrust', gh: 0.7 }, 'snap'],
      [21, { p: 'ctnDropW', gh: 0.2 }, 'o'], [25, { p: 'ctnDropW', hip: [2, -60] }], [28, { p: 'ctnDropKick', gh: 1 }, 'snap'], [34, { p: 'ctnDropKick', gh: 0.4 }], [42, { p: 'ctnDropLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 240], [14, 0], [17, 200], [20, 0], [25, 0], [27, 980], [33, 600], [37, 0]],
    impulse: [[27, -480]],
    hits: [
      { f: 3, n: 2, seg: CTN_LEG_HIP, pad: 22, dmg: 22, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 9, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 17, n: 2, seg: CTN_ARM, pad: 22, dmg: 22, stun: 26, bstun: 10, kb: [240, 0], stop: 4, h: 'mid', fx: 'ctnPunch', sfx: 'ctnPunch' },
      { f: 28, n: 4, seg: [CTN_LEG, CTN_HEEL], pad: 26, dmg: 70, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'ctnHuge', sfx: 'ctnKick', big: 2, pay: 12 },
    ],
    ev: [[9, 'ctnCollarFx'], [21, 'ctnScuff'], [27, 'ctnCoatSnap']],
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Pá de Sapato', s: 5, a: 4, r: 17,
    anim: [[0, 'ctnStomp'], [2, { p: 'ctnScoopW', gh: 0.2 }, 'o'], [5, { p: 'ctnScoop', gh: 0.8 }, 'snap'], [9, { p: 'ctnScoop', gh: 0.3 }], [16, { p: 'ctnScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: CTN_LEG, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'ctnKick', sfx: 'ctnKick' }],
  },
  // a palma no chão e a mão de sombra segura o tornozelo; duas canelas; o calcanhar de cima crava no chão
  KCD: {
    name: 'Enterro', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'ctnScoop'], [1, { p: 'ctnStompW', gh: 0.2 }, 'o'], [3, { p: 'ctnPin', gh: 0.8 }, 'snap'], [8, 'ctnPin'],
      [11, { p: 'ctnCrane' }, 'o'], [13, { p: 'ctnLowA', gh: 0.7 }, 'snap'], [16, { p: 'ctnStompW' }, 'o'], [19, { p: 'ctnLowB', gh: 0.7 }, 'snap'],
      [23, { p: 'ctnCrane', gh: 0.2 }, 'o'], [27, { p: 'ctnAxeUp', gh: 0.4 }, 'o'], [29, { p: 'ctnAxeUp', hip: [-4, -94] }], [31, { p: 'ctnAxeDown', gh: 1 }, 'snap'], [37, 'ctnAxeDown'], [47, { p: 'ctnCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [11, 80], [14, 0]],
    hits: [
      { f: 3, n: 4, box: [10, -190, 170, 190], dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'ctnHands', sfx: 'ctnClaim' },
      { f: 13, n: 2, seg: CTN_LEG, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 19, n: 2, seg: CTN_HEEL, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 31, n: 4, seg: CTN_LEG, pad: 28, dmg: 66, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'ctnHuge', sfx: 'ctnStomp', big: 2, pay: 12 },
    ],
    ev: [[3, 'ctnFloorHands'], [31, 'ctnFloorCrack']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      ctnGrip(M, F, O, f, 4, 30, { joint: 'hF', dx: 44, k: 0.34, ground: true });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Sombra', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'ctnChinTop'], [2, { p: 'ctnTuck', gh: 0.3 }, 'o'], [6, { p: 'ctnAirUp', gh: 0.8 }, 'snap'], [10, { p: 'ctnAirUp', gh: 0.3 }], [18, { p: 'ctnFall', gh: 0 }, 'o'], [28, 'ctnFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: CTN_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' }],
    ev: [[2, 'ctnStepHand']],
  },
  // agarra pela gola e pisa numa mão de sombra que os ergue; dois chutes lá em cima; solta, e o calcanhar crava
  KCU: {
    name: 'Escada do Inferno', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'ctnAirUp'], [1, { p: 'ctnLadderGrab', hF: [34, -12] }, 'o'], [3, { p: 'ctnLadderGrab', gh: 0.7 }, 'snap'], [8, 'ctnLadderGrab'],
      [10, { p: 'ctnLadderA', gh: 0.7 }, 'snap'], [14, 'ctnLadderGrab', 'o'], [17, { p: 'ctnLadderB', gh: 0.7 }, 'snap'], [21, { p: 'ctnLadderGrab', gh: 0.2 }, 'o'],
      [25, { p: 'ctnLadderAxeW', gh: 0.4 }, 'o'], [28, { p: 'ctnLadderAxeW', hip: [0, -96] }], [30, { p: 'ctnLadderAxe', gh: 1 }, 'snap'], [36, 'ctnLadderAxe'], [44, { p: 'ctnFall', gh: 0 }, 'o'], [52, 'ctnFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: CTN_ARM, pad: 28, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'ctnPunch', sfx: 'ctnGrab' },
      { f: 10, n: 2, seg: CTN_LEG, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 17, n: 2, seg: CTN_HEEL, pad: 26, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 30, n: 4, seg: CTN_LEG, pad: 28, dmg: 64, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'ctnHuge', sfx: 'ctnStomp', big: 2, pay: 12 },
    ],
    ev: [[3, 'ctnCollarFx'], [4, 'ctnStepHand'], [24, 'ctnSignCast']],
    script(M, F, O, f) { ctnGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 62, dx: 26, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar no Joelho', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'ctnChamber', turn: 2.5 }, 'i2'], [8, { p: 'ctnHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'ctnHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: CTN_HEEL, pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' }],
    ev: [[8, 'ctnCoatSnap']],
  },
  // desliza entre as pernas chutando a canela, levanta do outro lado, a mão de sombra segura e o coice manda embora
  KCB: {
    name: 'Rasteira por Baixo', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'ctnSlideW', gh: 0.2 }, 'o'], [5, { p: 'ctnSlide', gh: 0.9 }, 'snap'], [12, { p: 'ctnSlide', gh: 0.6 }],
      [15, { p: 'ctnRiseBack', gh: 0.3 }, 'o'], [18, { p: 'ctnShin', gh: 0.8 }, 'snap'], [21, 'ctnCrane', 'o'],
      [25, { p: 'ctnChamber', turn: 0.5 }, 'i2'], [31, { p: 'ctnBackKick', turn: 1, gh: 1 }, 'snap'], [36, { p: 'ctnBackKick', turn: 1.15, gh: 0.3 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      ctnPassThrough(M, F, O, f, 4, 8, 78);
      if (f === 14) ctnFaceOpp(F, O);
    },
    hits: [
      { f: 5, n: 4, seg: CTN_LEG_HIP, pad: 24, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 18, n: 3, seg: CTN_LEG_HIP, pad: 26, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'ctnKick', sfx: 'ctnKick' },
      { f: 31, n: 4, seg: CTN_HEEL_HIP, pad: 28, dmg: 76, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'ctnHuge', sfx: 'ctnKick', big: 2, pay: 12 },
    ],
    ev: [[4, 'ctnSlideFx'], [18, 'ctnFloorHands'], [31, 'ctnCoatSnap']],
    cancel: ['X'], cw: [32, 48],
  },
});
