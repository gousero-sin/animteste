// Senhor do Sono — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido tem uma peça de areia
// ou de sonho própria (desenhada em fx/dream-pieces.js) e soma Sono no último golpe.
// Leve: → Onda de Dunas (surfa uma duna que cresce e arremessa); ↓ Afundar na Duna (o chão vira poço, ele afunda o oponente até
// a cintura e a areia fecha); ↑ Escada de Areia (sobe degraus que se formam no ar carregando o oponente); ← Porta Atrás de Ti
// (uma porta abre diante dele, outra atrás do oponente, e ele sai por ela).
// Chute: parado Ampulheta (cada chute inclina uma ampulheta enorme, que vira e arremessa); → Revoada (corre levado por mariposas
// que batem antes dele); ↓ Peso das Pálpebras (uma pálpebra de areia desce do alto e esmaga); ↑ Lua Crescente (uma foice de lua
// levanta o oponente, dois chutes lá em cima e o calcanhar crava); ← Sonâmbulo (ele passa por dentro do oponente e um duplo de
// areia, de olhos fechados, chuta do outro lado).
'use strict';

Object.assign(CHAR_DEFS.dream.poses, snoPoses({
  // etapas 2
  snoDrift2W: { hip: [-6, -86], ln: 2, hd: 8, hF: [10, 12], hB: [-22, -4], fF: [30, 0], fB: [-34, 0] },
  snoDrift2: { hip: [22, -82], ln: 22, hd: 0, hF: [-4, 24], hB: [60, -14], fF: [58, 0], fB: [-30, -4] },
  snoAnkle2W: { hip: [-6, -66], ln: 24, hd: 6, hF: [16, 24], hB: [-8, 12], fF: [34, 0], fB: [-40, 0] },
  snoAnkle2: { hip: [14, -54], ln: 32, hd: -4, hF: [2, 30], hB: [60, 24], fF: [52, 0], fB: [-44, 0] },
  snoClimb: { hip: [0, -74], ln: 6, hd: -14, hF: [52, 2], hB: [-14, 16], fF: [22, -34], fB: [-14, -14], pl: 44, pa: -6, aux: 3, glow: 0.8 },
  snoTug: { hip: [-4, -88], ln: 8, hd: 2, hF: [60, -10], hB: [-14, 28], fF: [28, 0], fB: [-38, 0], pl: 44, pa: 0, aux: 3, glow: 0.8 },
  snoTugEnd: { hip: [-16, -88], ln: -8, hd: 8, hF: [26, 4], hB: [-14, 28], fF: [22, 0], fB: [-44, 0], glow: 0.3 },
  snoSwitch: { hip: [8, -90], ln: -24, hd: 10, hF: [6, 22], hB: [-14, 26], fF: [10, 0], fB: [96, -70] },
  snoLong2W: { hip: [8, -76], ln: 20, hd: -2, hF: [22, 12], hB: [-14, 26], fF: [32, 0], fB: [-38, -8] },
  snoLong2: { hip: [20, -108], ln: -34, hd: 14, hF: [-14, 14], hB: [-24, 0], fF: [106, -92], fB: [78, -76] },
  snoShovelW: { hip: [-2, -58], ln: 22, hd: 4, hF: [28, 24], hB: [2, 32], fF: [28, 0], fB: [-34, 0] },
  snoShovel: { hip: [6, -66], ln: 18, hd: -10, hF: [32, 26], hB: [-6, 30], fF: [80, -56], fB: [-40, 0] },
  snoCloudUp: { hip: [0, -92], ln: -26, hd: -12, hF: [12, -24], hB: [-18, -14], fF: [52, -150], fB: [-8, -40] },
  snoHookHeel: { hip: [8, -94], ln: 26, hd: 10, hF: [12, 20], hB: [-8, 26], fF: [22, 0], fB: [-102, -90] },

  // ---------- leve →: Onda de Dunas ----------
  snoSurfA: { hip: [10, -76], ln: 18, hd: -2, hF: [50, -2], hB: [-30, -8], fF: [34, -20], fB: [-22, -14], pl: 40, pa: 8, aux: 5, glow: 0.7 },
  snoSurfB: { hip: [16, -74], ln: 22, hd: 0, hF: [-14, 6], hB: [58, -8], fF: [42, -22], fB: [-18, -14], glow: 0.7 },
  snoSurfC: { hip: [16, -80], ln: 8, hd: 4, hF: [58, -24], hB: [-30, -14], fF: [36, -26], fB: [-20, -18], pl: 44, pa: -24, aux: 5, glow: 0.8 },
  snoCrestW: { hip: [-6, -100], ln: -14, hd: -8, hF: [14, -50], hB: [-26, -26], fF: [26, -30], fB: [-24, -22], pl: 48, pa: -60, aux: 5, glow: 1 },
  snoCrest: { hip: [28, -68], ln: 32, hd: 0, hF: [60, 6], hB: [-30, 10], fF: [52, -10], fB: [-34, -6], pl: 88, pa: 6, aux: 5, glow: 1 },

  // ---------- leve ↓: Afundar na Duna ----------
  snoSinkHandW: { hip: [0, -84], ln: 10, hd: 10, hF: [46, -20], hB: [-12, 28], fF: [34, 0], fB: [-30, 0], pl: 16, pa: 20, aux: 1, glow: 0.5 },
  snoSinkPress: { hip: [14, -68], ln: 30, hd: 12, hF: [56, 26], hB: [-14, 28], fF: [46, 0], fB: [-36, 0], pl: 34, pa: 50, aux: 2, glow: 0.8 },
  snoSinkSlapA: { hip: [10, -66], ln: 28, hd: 10, hF: [56, 28], hB: [40, 6], fF: [46, 0], fB: [-36, 0], pl: 30, pa: 52, aux: 2, glow: 0.8 },
  snoSinkSlapB: { hip: [8, -62], ln: 34, hd: 12, hF: [54, 34], hB: [52, 22], fF: [46, 0], fB: [-36, 0], pl: 24, pa: 60, aux: 2, glow: 0.9 },
  snoCloseW: { hip: [0, -96], ln: -8, hd: -4, hF: [40, -26], hB: [-34, -28], fF: [34, 0], fB: [-32, 0], pl: 40, pa: -30, aux: 2, glow: 1 },
  snoCloseDown: { hip: [14, -46], ln: 48, hd: 14, hF: [50, 46], hB: [28, 50], fF: [44, 0], fB: [-44, 0], pl: 44, pa: 62, aux: 2, glow: 1 },

  // ---------- leve ↑: Escada de Areia ----------
  snoStepA: { hip: [0, -92], ln: 4, hd: -10, hF: [40, -24], hB: [-16, 12], fF: [30, -40], fB: [-16, -6], pl: 26, pa: -30, aux: 1, glow: 0.7 },
  snoStepB: { hip: [0, -92], ln: 8, hd: -8, hF: [24, 10], hB: [52, -26], fF: [-8, -8], fB: [28, -42], glow: 0.7 },
  snoStepC: { hip: [0, -94], ln: -4, hd: -14, hF: [46, -36], hB: [-14, 14], fF: [32, -44], fB: [-14, -10], pl: 32, pa: -40, aux: 3, glow: 0.8 },
  snoTopW: { hip: [0, -96], ln: -16, hd: -10, hF: [8, -48], hB: [-20, 8], fF: [18, -30], fB: [-14, -14], pl: 38, pa: -86, aux: 2, glow: 1 },
  snoTopHit: { hip: [0, -92], ln: 12, hd: -6, hF: [56, -30], hB: [-16, 18], fF: [22, -34], fB: [-18, -18], pl: 74, pa: -40, aux: 2, glow: 1 },

  // ---------- leve ←: Porta Atrás de Ti ----------
  snoKnockW: { hip: [-4, -90], ln: -4, hd: 8, hF: [40, -30], hB: [-10, 34], fF: [26, 0], fB: [-32, 0], pl: 6, pa: 0, aux: 1, glow: 0.5 },
  snoKnock: { hip: [6, -86], ln: 10, hd: 2, hF: [60, -16], hB: [-10, 34], fF: [36, 0], fB: [-32, 0], pl: 28, pa: 0, aux: 1, glow: 0.9 },
  snoEnter: { hip: [14, -88], ln: 14, hd: 10, hF: [20, 20], hB: [-12, 30], fF: [34, 0], fB: [-20, 0], vis: 0.15, gh: 0.4 },
  snoExit: { hip: [-10, -90], ln: -8, hd: 4, hF: [24, -24], hB: [-16, 24], fF: [24, 0], fB: [-36, 0], glow: 0.8 },
  snoNapeTap: { hip: [16, -86], ln: 22, hd: 4, hF: [58, -14], hB: [-14, 30], fF: [50, 0], fB: [-34, 0], pl: 30, pa: -8, aux: 3, glow: 0.8 },
  snoSendW: { hip: [-14, -86], ln: -10, hd: 6, hF: [6, -6], hB: [18, 14], fF: [28, 0], fB: [-44, 0], glow: 1 },
  snoSend: { hip: [28, -78], ln: 26, hd: -4, hF: [60, -8], hB: [-22, 26], fF: [70, 0], fB: [-46, 0], pl: 76, pa: -2, aux: 2, glow: 1 },
  snoSendEnd: { hip: [18, -80], ln: 14, hd: 2, hF: [50, 2], hB: [-20, 28], fF: [60, 0], fB: [-42, 0], pl: 24, pa: 8, aux: 2, glow: 0.2 },

  // ---------- chute parado: Ampulheta ----------
  snoTiltA: { hip: [2, -86], ln: -8, hd: 8, hF: [22, 14], hB: [-14, 28], fF: [80, -24], fB: [-20, 0] },
  snoTiltB: { hip: [6, -88], ln: -16, hd: 6, hF: [16, 14], hB: [-12, 24], fF: [6, 0], fB: [90, -50] },
  snoTiltC: { hip: [10, -88], ln: -22, hd: 8, hF: [10, 18], hB: [-14, 24], fF: [92, -66], fB: [-14, 0] },
  snoSpinKick: { hip: [8, -90], ln: -24, hd: 8, hF: [8, 18], hB: [-14, 24], fF: [10, 0], fB: [94, -84] },
  snoFlipW: { hip: [-12, -92], ln: -12, hd: 6, hF: [24, -8], hB: [-16, 6], fF: [24, -56], fB: [-20, 0], glow: 0.6 },
  snoFlipKick: { hip: [12, -92], ln: -32, hd: 12, hF: [-6, 24], hB: [-24, 12], fF: [106, -86], fB: [-16, -2], glow: 1 },

  // ---------- chute →: Revoada ----------
  snoFlyA: { hip: [18, -92], ln: -14, hd: 6, hF: [18, 8], hB: [-30, 2], fF: [100, -56], fB: [-12, -14], glow: 0.5 },
  snoFlyB: { hip: [18, -94], ln: 6, hd: 2, hF: [50, -24], hB: [-26, -4], fF: [58, -56], fB: [-20, -14], pl: 36, pa: -20, aux: 4, glow: 0.7 },
  snoFlyC: { hip: [24, -88], ln: 20, hd: 0, hF: [60, -12], hB: [-30, 0], fF: [56, -14], fB: [-22, -10], pl: 40, pa: -8, aux: 4, glow: 0.8 },
  snoSwarmW: { hip: [6, -82], ln: 14, hd: -2, hF: [-22, 8], hB: [-30, 10], fF: [30, -6], fB: [-34, -14], glow: 0.8 },
  snoSwarmKick: { hip: [22, -114], ln: -42, hd: 16, hF: [-22, 2], hB: [-30, -12], fF: [112, -96], fB: [86, -78], glow: 1 },
  snoSwarmLand: { hip: [10, -54], ln: 18, hd: 8, hF: [32, 36], hB: [-10, 38], fF: [40, 0], fB: [-42, 0] },

  // ---------- chute ↓: Peso das Pálpebras ----------
  snoPinKick: { hip: [8, -68], ln: 20, hd: 8, hF: [30, 24], hB: [-14, 28], fF: [84, -8], fB: [-34, 0] },
  snoLidA: { hip: [-2, -72], ln: 6, hd: 8, hF: [26, 16], hB: [-20, 18], fF: [92, -12], fB: [-30, 0] },
  snoLidB: { hip: [-2, -68], ln: 8, hd: 8, hF: [26, 18], hB: [-20, 20], fF: [18, 0], fB: [88, -14] },
  snoLidCallW: { hip: [-4, -98], ln: -22, hd: -14, hF: [30, -50], hB: [-30, -44], fF: [24, 0], fB: [-24, 0], glow: 1 },
  snoLidCall: { hip: [10, -56], ln: 36, hd: 18, hF: [44, 44], hB: [12, 46], fF: [46, 0], fB: [-42, 0], glow: 1 },

  // ---------- chute ↑: Lua Crescente ----------
  snoMoonGrab: { hip: [2, -92], ln: 4, hd: -10, hF: [46, -30], hB: [-18, 12], fF: [26, -24], fB: [-16, -6], pl: 20, pa: -30, aux: 1, glow: 0.7 },
  snoMoonA: { hip: [0, -92], ln: -18, hd: -6, hF: [34, -22], hB: [-24, -2], fF: [84, -82], fB: [-12, -30], glow: 0.8 },
  snoMoonB: { hip: [0, -92], ln: -22, hd: -8, hF: [34, -22], hB: [-24, -2], fF: [-6, -34], fB: [84, -96], glow: 0.8 },
  snoMoonAxeW: { hip: [0, -96], ln: -26, hd: -14, hF: [30, -26], hB: [-28, -18], fF: [56, -156], fB: [-8, -36], glow: 1 },
  snoMoonAxe: { hip: [4, -88], ln: 24, hd: 12, hF: [22, 8], hB: [-14, 14], fF: [86, -26], fB: [-14, -30], glow: 1 },

  // ---------- chute ←: Sonâmbulo ----------
  snoWalkThrough: { hip: [10, -90], ln: 4, hd: 16, hF: [34, 8], hB: [-12, 24], fF: [28, 0], fB: [-22, 0], vis: 0.2, gh: 0.7 },
  snoWalkHit: { hip: [8, -88], ln: -12, hd: 12, hF: [40, 4], hB: [-12, 28], fF: [78, -32], fB: [-20, 0], gh: 0.4 },
  snoBackTurn: { hip: [0, -84], ln: 10, hd: 12, hF: [22, 20], hB: [-10, 30], fF: [30, 0], fB: [-40, 0] },
  snoBackKick: { hip: [6, -90], ln: 26, hd: 10, hF: [14, 28], hB: [-8, 32], fF: [22, 0], fB: [-100, -78], glow: 0.7 },
}));

// passa pelo oponente até ficar a `gap` do outro lado (encurralado na parede, fica do lado de cá)
function snoPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = snoLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.snoPass = { x0: F.x, x1 };
  }
  const V = F.snoPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.snoPass = null;
}
const snoFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

Object.assign(MOVES.dream, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segunda Deriva', s: 6, a: 3, r: 15,
    anim: [[0, 'snoDrift'], [2, { p: 'snoDrift2W', gh: 0.3 }, 'o'], [6, { p: 'snoDrift2', gh: 0.8 }, 'snap'], [9, { p: 'snoDrift2', gh: 0.3 }], [16, { p: 'snoDrift2', hB: [46, 8], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: SNO_ARM_B, pad: 19, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSleeve', sleep: 3 }],
    ev: [[2, 'snoSandDrag']],
  },
  // a duna cresce embaixo dele; ele surfa batendo e, no alto da crista, joga tudo para a frente
  LCF: {
    name: 'Onda de Dunas', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'snoDrift2'], [1, { p: 'snoSurfA', pl: 14 }, 'o'], [3, { p: 'snoSurfA', gh: 0.7 }, 'snap'], [7, 'snoSurfA'],
      [9, { p: 'snoSurfB', gh: 0.2 }, 'o'], [11, { p: 'snoSurfB', gh: 0.7 }, 'snap'], [15, 'snoSurfB'],
      [17, { p: 'snoSurfC', gh: 0.2 }, 'o'], [19, { p: 'snoSurfC', gh: 0.7 }, 'snap'], [23, 'snoSurfC'],
      [26, { p: 'snoCrestW', gh: 0.3 }, 'sine'], [31, { p: 'snoCrestW', hip: [-8, -104] }], [33, { p: 'snoCrest', gh: 1 }, 'snap'], [38, 'snoCrest'], [46, { p: 'snoCrest', hip: [20, -72], pl: 30, gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [4, 140], [8, 300], [14, 300], [20, 320], [24, 200], [30, 0], [32, 480], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: SNO_SAND, pad: 19, dmg: 14, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 11, n: 2, seg: SNO_ARM_B, pad: 20, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSleeve', sleep: 2 },
      { f: 19, n: 2, seg: SNO_SAND, pad: 20, dmg: 20, stun: 26, bstun: 9, kb: [50, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 33, n: 4, seg: SNO_SAND, pad: 26, dmg: 66, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'snoHuge', sfx: 'snoSweep', big: 2, sleep: 8 },
    ],
    ev: [[1, 'snoDuneOn'], [33, 'snoDuneBreak']],
    script(M, F, O, f) { snoGrip(M, F, O, f, 3, 29, { joint: 'sigil', dx: 18, k: 0.55, ground: true }); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outro Grão', s: 6, a: 3, r: 15,
    anim: [[0, 'snoAnkle'], [3, { p: 'snoAnkle2W', gh: 0.3 }, 'o'], [6, { p: 'snoAnkle2', gh: 0.8 }, 'snap'], [9, { p: 'snoAnkle2', gh: 0.3 }], [16, { p: 'snoAnkle2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SNO_ARM_B, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'snoGrit', sfx: 'snoSleeve', sleep: 3 }],
  },
  // a mão aberta abre um poço; duas palmadas na areia afundam o oponente; as duas mãos descem e a areia fecha sobre ele
  LCD: {
    name: 'Afundar na Duna', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'snoAnkle2'], [1, { p: 'snoSinkHandW', gh: 0.2 }, 'o'], [3, { p: 'snoSinkPress', gh: 0.7 }, 'snap'], [8, 'snoSinkPress'],
      [10, { p: 'snoSinkHandW', hF: [46, 4] }, 'o'], [12, { p: 'snoSinkSlapA', gh: 0.8 }, 'snap'], [15, 'snoSinkPress', 'o'], [18, { p: 'snoSinkSlapB', gh: 0.8 }, 'snap'], [21, 'snoSinkSlapB'],
      [26, { p: 'snoCloseW', gh: 0.3 }, 'sine'], [31, { p: 'snoCloseW', hip: [0, -100] }], [33, { p: 'snoCloseDown', gh: 1 }, 'snap'], [39, 'snoCloseDown'], [50, { p: 'snoCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: SNO_SAND, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 12, n: 2, seg: SNO_SAND, pad: 28, dmg: 20, stun: 26, bstun: 9, kb: [20, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 18, n: 2, seg: SNO_SAND, pad: 28, dmg: 22, stun: 28, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 33, n: 4, seg: SNO_SAND, pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'snoHuge', sfx: 'snoSlam', big: 2, sleep: 8 },
    ],
    ev: [[3, 'snoPitOpen'], [33, 'snoPitClose']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 70, 720);
      snoGrip(M, F, O, f, 4, 32, { joint: 'sigil', dx: 6, k: 0.42, ground: true });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Subir sem Pressa', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'snoEyelidTop'], [2, { p: 'snoCrouch', gh: 0.2 }, 'o'], [4, { p: 'snoTuck', gh: 0.6 }, 'o'], [7, { p: 'snoClimb', gh: 0.8 }, 'snap'], [11, { p: 'snoClimb', gh: 0.3 }], [20, { p: 'snoHang', gh: 0 }, 'sine'], [30, 'snoHang']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: SNO_SAND, pad: 21, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 3 }],
  },
  // cada degrau se forma embaixo do pé; ele sobe carregando o oponente na areia e, no último, a mão enorme lança
  LCU: {
    name: 'Escada de Areia', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'snoClimb'], [1, { p: 'snoStepA', pl: 12 }, 'o'], [3, { p: 'snoStepA', gh: 0.7 }, 'snap'], [7, 'snoStepA'],
      [9, { p: 'snoStepB', gh: 0.7 }, 'snap'], [12, 'snoStepB'], [14, { p: 'snoStepC', gh: 0.7 }, 'snap'], [18, 'snoStepC'],
      [20, { p: 'snoTopW', gh: 0.2 }, 'o'], [23, { p: 'snoTopHit', gh: 1 }, 'snap'], [28, 'snoTopHit'], [36, { p: 'snoHang', gh: 0 }, 'o'], [51, 'snoHang', 'sine'],
    ],
    impulse: [[1, -640, 40], [9, -500, 20], [14, -420, 30], [28, 1000, 40]],
    hits: [
      { f: 3, n: 3, seg: SNO_SAND, pad: 26, dmg: 17, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 9, n: 2, seg: [SNO_ARM_B, SNO_ARM], pad: 24, dmg: 19, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoSleeve', sleep: 2 },
      { f: 14, n: 2, seg: SNO_SAND, pad: 24, dmg: 21, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 23, n: 4, seg: SNO_SAND, pad: 28, dmg: 60, stun: 40, kb: [160, -1150], akb: [160, -1150], stop: 10, h: 'mid', fx: 'snoHuge', sfx: 'snoSlam', big: 2, sleep: 8 },
    ],
    ev: [[1, 'snoStairStep'], [9, 'snoStairStep'], [14, 'snoStairStep'], [23, 'snoStairTop']],
    script(M, F, O, f) { snoGrip(M, F, O, f, 4, 22, { joint: 'hF', dy: 40, dx: 26, k: 0.42 }); },
    cancel: ['X'], cw: [24, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Puxão de Névoa', s: 8, a: 4, r: 17,
    anim: [[0, 'snoMistHop'], [3, { p: 'snoMistW', gh: 0.2 }, 'o'], [8, { p: 'snoTug', gh: 0.8 }, 'snap'], [11, { p: 'snoTug', gh: 0.3 }], [16, { p: 'snoTugEnd', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: SNO_SAND, pad: 20, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 92, stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 3 }],
  },
  // bate à porta no ar: ela abre e ele entra; uma segunda porta abre atrás do oponente e ele sai por ela, dá dois toques na nuca e manda embora
  LCB: {
    name: 'Porta Atrás de Ti', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'snoTugEnd'], [1, { p: 'snoKnockW', gh: 0.2 }, 'o'], [3, { p: 'snoKnock', gh: 0.7 }, 'snap'], [6, { p: 'snoKnockW' }, 'o'], [9, { p: 'snoEnter' }, 'o'], [14, { p: 'snoEnter', vis: 0.04 }],
      [16, { p: 'snoExit', vis: 1, gh: 0.5 }, 'o'], [19, { p: 'snoNapeTap', gh: 0.9 }, 'snap'], [23, 'snoNapeTap'],
      [27, { p: 'snoSendW', gh: 0.2 }, 'sine'], [30, { p: 'snoSendW', hip: [-18, -84] }], [32, { p: 'snoSend', gh: 1 }, 'snap'], [38, 'snoSend'], [46, { p: 'snoSendEnd', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      if (f === 14) { crossUp(M, F, O, 80); emit(M, 'mvfx', F, { name: 'snoDoorOut', o: {}, mv: 'LCB' }); }
      if (F.hitMask & 1) { O.vx = 0; }
    },
    hits: [
      { f: 3, n: 3, seg: SNO_SAND, pad: 20, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'snoGrit', sfx: 'snoDoorKnock', sleep: 2 },
      { f: 19, n: 3, seg: SNO_SAND, pad: 24, dmg: 26, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 3 },
      { f: 32, n: 4, seg: SNO_SAND, pad: 26, dmg: 70, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'snoHuge', sfx: 'snoDoorSlam', big: 2, sleep: 8 },
    ],
    ev: [[3, 'snoDoorIn'], [32, 'snoDoorSlamFx']],
    cancel: ['X'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Passo Seguinte', s: 7, a: 4, r: 17,
    anim: [[0, 'snoKick'], [3, { p: 'snoKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'snoSwitch', gh: 0.7 }, 'snap'], [11, { p: 'snoSwitch', gh: 0.3 }], [18, { p: 'snoKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: SNO_HEEL, pad: 21, dmg: 38, stun: 23, bstun: 13, kb: [330, 0], stop: 5, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
  },
  // a ampulheta enorme aparece entre os dois: cada chute a inclina; no último ela vira inteira e a areia arremessa
  KC: {
    name: 'Ampulheta', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'snoSwitch'], [1, { p: 'snoKickW', gh: 0.2 }, 'o'], [3, { p: 'snoTiltA', gh: 0.7 }, 'snap'], [5, { p: 'snoCrane', gh: 0.2 }, 'o'],
      [8, { p: 'snoTiltB', gh: 0.7 }, 'snap'], [10, { p: 'snoCrane' }, 'o'],
      [13, { p: 'snoTiltC', gh: 0.7 }, 'snap'], [18, 'snoTiltC'], [20, { p: 'snoCrane' }, 'o'], [23, { p: 'snoSpinKick', gh: 0.8 }, 'snap'], [25, 'snoSpinKick'],
      [29, { p: 'snoFlipW', gh: 0.2 }, 'sine'], [31, { p: 'snoFlipW', hip: [-14, -92] }], [33, { p: 'snoFlipKick', gh: 1 }, 'snap'], [38, 'snoFlipKick'], [46, { p: 'snoCrane', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, seg: SNO_LEG, pad: 21, dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'low', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 8, n: 2, seg: SNO_HEEL, pad: 23, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 13, n: 3, seg: SNO_LEG_HIP, pad: 25, dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 23, n: 2, seg: SNO_HEEL, pad: 25, dmg: 26, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 33, n: 4, seg: SNO_LEG_HIP, pad: 25, dmg: 52, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'snoHuge', sfx: 'snoGlassTurn', big: 2, sleep: 8 },
    ],
    ev: [[1, 'snoHourOn'], [3, 'snoHourTilt'], [8, 'snoHourTilt'], [13, 'snoHourTilt'], [23, 'snoHourTilt'], [33, 'snoHourFlip']],
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Passo Largo', s: 7, a: 5, r: 18,
    anim: [[0, 'snoSide'], [3, { p: 'snoLong2W', gh: 0.3 }, 'o'], [7, { p: 'snoLong2', gh: 0.8 }, 'snap'], [12, { p: 'snoLong2', gh: 0.3 }], [19, { p: 'snoLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [SNO_LEG, SNO_HEEL], pad: 21, dmg: 40, stun: 22, bstun: 13, kb: [370, 0], akb: [370, -200], stop: 5, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
    ev: [[3, 'snoSandDrag'], [7, 'snoCapeSnap']],
  },
  // as mariposas o levantam do chão: um chute em voo, a nuvem delas bate no rosto, e de dois pés com a revoada inteira até a parede
  KCF: {
    name: 'Revoada', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'snoLong2'], [1, { p: 'snoCrane', gh: 0.2 }, 'o'], [3, { p: 'snoFlyA', gh: 0.7 }, 'snap'], [6, { p: 'snoFlyB', gh: 0.2 }, 'o'],
      [9, { p: 'snoFlyB', gh: 0.7 }, 'snap'], [12, { p: 'snoFlyB' }], [14, { p: 'snoFlyC', gh: 0.2 }, 'o'], [17, { p: 'snoFlyC', gh: 0.7 }, 'snap'],
      [21, { p: 'snoSwarmW', gh: 0.2 }, 'o'], [25, { p: 'snoSwarmW', hip: [2, -78] }], [28, { p: 'snoSwarmKick', gh: 1 }, 'snap'], [34, { p: 'snoSwarmKick', gh: 0.4 }], [42, { p: 'snoSwarmLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 240], [14, 0], [17, 200], [20, 0], [25, 0], [27, 980], [33, 600], [37, 0]],
    impulse: [[1, -260], [27, -480]],
    hits: [
      { f: 3, n: 2, seg: SNO_LEG_HIP, pad: 21, dmg: 22, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 9, n: 3, seg: SNO_SAND, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'snoMothHit', sfx: 'snoMothHit', sleep: 3 },
      { f: 17, n: 2, seg: SNO_SAND, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [230, 0], stop: 4, h: 'mid', fx: 'snoMothHit', sfx: 'snoMothHit', sleep: 3 },
      { f: 28, n: 4, seg: [SNO_LEG, SNO_HEEL], pad: 25, dmg: 68, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'snoHuge', sfx: 'snoKick', big: 2, sleep: 8 },
    ],
    ev: [[1, 'snoSwarmOn'], [9, 'snoSwarmHit'], [17, 'snoSwarmHit'], [27, 'snoSwarmCharge']],
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Pá de Areia', s: 5, a: 4, r: 17,
    anim: [[0, 'snoSweep'], [2, { p: 'snoShovelW', gh: 0.2 }, 'o'], [5, { p: 'snoShovel', gh: 0.8 }, 'snap'], [9, { p: 'snoShovel', gh: 0.3 }], [16, { p: 'snoShovelW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: SNO_LEG, pad: 23, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
    ev: [[5, 'snoSandDrag']],
  },
  // canela segura, duas canelas baixas; ele olha para cima e chama: uma pálpebra de areia do tamanho do palco desce e esmaga
  KCD: {
    name: 'Peso das Pálpebras', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'snoShovel'], [1, { p: 'snoSweepW', gh: 0.2 }, 'o'], [3, { p: 'snoPinKick', gh: 0.8 }, 'snap'], [8, 'snoPinKick'],
      [11, { p: 'snoCrane' }, 'o'], [13, { p: 'snoLidA', gh: 0.7 }, 'snap'], [16, { p: 'snoSweepW' }, 'o'], [19, { p: 'snoLidB', gh: 0.7 }, 'snap'],
      [23, { p: 'snoCrane', gh: 0.2 }, 'o'], [27, { p: 'snoLidCallW', gh: 0.3 }, 'sine'], [29, { p: 'snoLidCallW', hip: [-4, -100] }], [31, { p: 'snoLidCall', gh: 1 }, 'snap'], [37, 'snoLidCall'], [47, { p: 'snoCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [11, 80], [14, 0]],
    hits: [
      { f: 3, n: 4, seg: SNO_LEG, pad: 26, dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 13, n: 2, seg: SNO_LEG, pad: 23, dmg: 26, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 19, n: 2, seg: SNO_HEEL, pad: 23, dmg: 26, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 31, n: 4, box: [-30, -250, 240, 250], dmg: 64, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'snoHuge', sfx: 'snoSlam', big: 2, sleep: 10 },
    ],
    ev: [[21, 'snoLidOn'], [31, 'snoLidCrush']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 78, 720);
      snoGrip(M, F, O, f, 4, 30, { joint: 'fF', dx: 8, k: 0.34, ground: true });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Nuvem', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'snoMoonTop'], [2, { p: 'snoTuck', gh: 0.3 }, 'o'], [6, { p: 'snoCloudUp', gh: 0.8 }, 'snap'], [10, { p: 'snoCloudUp', gh: 0.3 }], [18, { p: 'snoHang', gh: 0 }, 'o'], [28, 'snoHang']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: SNO_LEG, pad: 23, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
    ev: [[2, 'snoCloudStep']],
  },
  // uma foice de lua de areia sobe com ele e leva o oponente; dois chutes em cima dela; a lua some e o calcanhar crava
  KCU: {
    name: 'Lua Crescente', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'snoCloudUp'], [1, { p: 'snoMoonGrab', hF: [34, -12] }, 'o'], [3, { p: 'snoMoonGrab', gh: 0.7 }, 'snap'], [8, 'snoMoonGrab'],
      [10, { p: 'snoMoonA', gh: 0.7 }, 'snap'], [14, 'snoMoonGrab', 'o'], [17, { p: 'snoMoonB', gh: 0.7 }, 'snap'], [21, { p: 'snoMoonGrab', gh: 0.2 }, 'o'],
      [25, { p: 'snoMoonAxeW', gh: 0.4 }, 'o'], [28, { p: 'snoMoonAxeW', hip: [0, -100] }], [30, { p: 'snoMoonAxe', gh: 1 }, 'snap'], [36, 'snoMoonAxe'], [44, { p: 'snoHang', gh: 0 }, 'o'], [52, 'snoHang', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: SNO_SAND, pad: 28, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 10, n: 2, seg: SNO_LEG, pad: 25, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 17, n: 2, seg: SNO_HEEL, pad: 25, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 30, n: 4, seg: SNO_LEG, pad: 27, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'snoHuge', sfx: 'snoKick', big: 2, sleep: 8 },
    ],
    ev: [[1, 'snoMoonOn'], [24, 'snoMoonOff']],
    script(M, F, O, f) { snoGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 62, dx: 26, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar Sonâmbulo', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'snoChamber', turn: 2.5 }, 'i2'], [8, { p: 'snoHookHeel', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'snoHookHeel', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: SNO_HEEL, pad: 25, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 92, stop: 5, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
    ev: [[8, 'snoCapeSnap']],
  },
  // ele anda através do oponente de olhos fechados, a areia do corpo dele chuta na passagem; do outro lado, um duplo de areia segura
  // o oponente e o coice manda embora
  KCB: {
    name: 'Sonâmbulo', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'snoWalkThrough', gh: 0.4 }, 'o'], [5, { p: 'snoWalkHit', gh: 0.9, vis: 0.5 }, 'snap'], [12, { p: 'snoWalkThrough', gh: 0.6 }],
      [15, { p: 'snoBackTurn', gh: 0.3 }, 'o'], [18, { p: 'snoTiltA', gh: 0.8 }, 'snap'], [21, 'snoCrane', 'o'],
      [25, { p: 'snoChamber', turn: 0.5 }, 'i2'], [31, { p: 'snoBackKick', turn: 1, gh: 1 }, 'snap'], [36, { p: 'snoBackKick', turn: 1.15, gh: 0.3 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      snoPassThrough(M, F, O, f, 4, 8, 82);
      if (f === 14) snoFaceOpp(F, O);
    },
    hits: [
      { f: 5, n: 4, seg: SNO_LEG_HIP, pad: 25, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 3 },
      { f: 18, n: 3, seg: SNO_LEG_HIP, pad: 25, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'snoThud', sfx: 'snoKick', sleep: 2 },
      { f: 31, n: 4, seg: SNO_HEEL_HIP, pad: 27, dmg: 74, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'snoHuge', sfx: 'snoKick', big: 2, sleep: 8 },
    ],
    ev: [[4, 'snoWalkerOn'], [18, 'snoDoubleHold'], [31, 'snoCapeSnap']],
    cancel: ['X'], cw: [32, 48],
  },
});
