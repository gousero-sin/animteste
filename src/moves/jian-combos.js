// Cultivadora das Espadas Voadoras — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido
// tem uma formação das espadas própria, desenhada em fx/jian-combo.js:
// Leve: → Rio de Espadas (ela sobe numa espada e desliza; as outras furam em fila à frente dela e a última atravessa);
// ↓ Gaiola de Lâminas (as espadas descem do alto e cravam em volta das canelas; a última vem na mão dela, de cima);
// ↑ Escada de Lâminas (as espadas viram degraus no ar, ela sobe por eles atrás do oponente e o lança);
// ← Troca com a Lâmina (atira uma espada atrás dele e troca de lugar com ela; corta do outro lado).
// Chute: parado Roda de Lâminas (as espadas giram em roda com os chutes de giro); → Andorinha sobre a Lâmina (pisa numa espada
// em voo rasante e chuta de cima dela); ↓ Lótus Cravado (cada pisão crava uma espada em volta dos pés dele, em pétalas);
// ↑ Grou que Sobe (uma espada vira degrau sob o pé a cada chute; no alto, o calcanhar desce); ← Ponte de Espadas (as espadas
// fazem um arco sobre ele, ela desliza por baixo e sai do outro lado).
'use strict';

Object.assign(CHAR_DEFS.jian.poses, feiPoses({
  // etapas 2
  feiBreeze2W: { hip: [-6, -74], ln: 4, hd: 6, hF: [8, 2], hB: [-20, -14], fF: [38, 0], fB: [-44, 0], aux: 1, nk: 0 },
  feiBreeze2: { hip: [22, -68], ln: 28, hd: -2, hF: [-10, 8], hB: [62, -14], fF: [66, 0], fB: [-42, 0], aux: 1, nk: 3 },
  feiLow2W: { hip: [-6, -58], ln: 26, hd: 6, hF: [14, 16], hB: [-14, 6], fF: [40, 0], fB: [-46, 0], aux: 1, nk: 0 },
  feiLow2: { hip: [14, -48], ln: 34, hd: -6, hF: [-6, 24], hB: [62, 24], fF: [60, 0], fB: [-52, 0], aux: 1, nk: 0 },
  feiUp2: { hip: [0, -92], ln: -8, hd: -18, hF: [36, -46], hB: [-22, 8], fF: [24, -34], fB: [-14, -16], aux: 1, nk: 1, glow: 0.8 },
  feiThread2W: { hip: [-6, -82], ln: -2, hd: 4, hF: [26, -12], hB: [-14, 12], fF: [30, 0], fB: [-44, 0], aux: 2, pl: 84, pa: 0, nk: 1 },
  feiThread2: { hip: [-4, -80], ln: 10, hd: 0, hF: [60, -14], hB: [-22, 18], fF: [36, 0], fB: [-46, 0], aux: 2, pl: 94, pa: -4, nk: 1, glow: 0.8 },
  feiReel: { hip: [-18, -80], ln: -8, hd: 6, hF: [24, 2], hB: [-20, 18], fF: [28, 0], fB: [-50, 0], aux: 2, pl: 88, pa: 20, nk: 1, glow: 0.6 },
  feiSwitch: { hip: [8, -86], ln: -26, hd: 10, hF: [8, 8], hB: [-30, 4], fF: [10, 0], fB: [98, -70], aux: 1 },
  feiFly2W: { hip: [8, -72], ln: 22, hd: -4, hF: [24, 0], hB: [-30, 8], fF: [36, 0], fB: [-40, -10], aux: 1 },
  feiFly2: { hip: [22, -104], ln: -36, hd: 14, hF: [-14, 0], hB: [-30, -14], fF: [108, -92], fB: [82, -78], aux: 1 },
  feiScoopW: { hip: [-2, -54], ln: 24, hd: 2, hF: [30, 18], hB: [-18, 20], fF: [30, 0], fB: [-36, 0], aux: 1 },
  feiScoop: { hip: [6, -62], ln: 20, hd: -12, hF: [32, 18], hB: [-22, 14], fF: [82, -56], fB: [-42, 0], aux: 1 },
  feiAirUp: { hip: [0, -90], ln: -28, hd: -14, hF: [12, -32], hB: [-22, -24], fF: [54, -152], fB: [-8, -40], aux: 1 },
  feiHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [22, 0], fB: [-104, -92], aux: 1 },

  // ---------- leve →: Rio de Espadas ----------
  feiRiverOn: { hip: [14, -96], ln: 16, hd: -4, hF: [62, -18], hB: [-30, -6], fF: [16, -10], fB: [-20, -10], aux: 1, nk: 0, cl: 1, ca: 2, glow: 1 },
  feiRiverA: { hip: [20, -94], ln: 24, hd: -8, hF: [66, -10], hB: [-36, -16], fF: [18, -10], fB: [-22, -10], aux: 1, nk: 0, cl: 1, ca: 4, glow: 1 },
  feiRiverB: { hip: [18, -96], ln: 12, hd: -2, hF: [60, -30], hB: [-26, 2], fF: [16, -10], fB: [-20, -10], aux: 1, nk: 1, cl: 1, ca: 0, glow: 1 },
  feiRiverJumpW: { hip: [0, -90], ln: -10, hd: 6, hF: [12, -10], hB: [-14, 0], fF: [18, -10], fB: [-20, -10], aux: 3, nk: 1, cl: 1, ca: -6, glow: 1 },
  feiRiverPalm: { hip: [32, -70], ln: 26, hd: -8, hF: [66, -16], hB: [56, -2], fF: [72, 0], fB: [-54, 0], aux: 3, nk: 3, glow: 1 },

  // ---------- leve ↓: Gaiola de Lâminas ----------
  feiCageOn: { hip: [10, -62], ln: 30, hd: 6, hF: [56, 26], hB: [-24, 8], fF: [48, 0], fB: [-42, 0], aux: 1, nk: 1, glow: 0.8 },
  feiCageA: { hip: [6, -78], ln: 6, hd: -10, hF: [38, -60], hB: [-30, 10], fF: [44, 0], fB: [-42, 0], aux: 1, nk: 1, glow: 1 },
  feiCageB: { hip: [10, -66], ln: 24, hd: 4, hF: [60, 20], hB: [-24, 14], fF: [48, 0], fB: [-42, 0], aux: 1, nk: 1, glow: 1 },
  feiCageLeap: { hip: [0, -98], ln: -10, hd: -6, hF: [8, -66], hB: [-6, -62], fF: [30, -24], fB: [-20, -10], aux: 2, nk: 1, pl: 92, pa: -94, glow: 1 },
  feiCageDrive: { hip: [16, -44], ln: 48, hd: 14, hF: [56, 40], hB: [36, 44], fF: [46, 0], fB: [-46, 0], aux: 2, nk: 1, pl: 96, pa: 80, glow: 1 },

  // ---------- leve ↑: Escada de Lâminas ----------
  feiStairOn: { hip: [0, -92], ln: -6, hd: -14, hF: [40, -46], hB: [-22, -8], fF: [24, -36], fB: [-12, -16], aux: 1, nk: 1, glow: 0.8 },
  feiStairA: { hip: [0, -94], ln: 4, hd: -12, hF: [54, -28], hB: [-28, -14], fF: [16, -10], fB: [-18, -10], aux: 1, nk: 1, cl: 1, ca: -14, glow: 0.9 },
  feiStairB: { hip: [0, -94], ln: -8, hd: -18, hF: [-6, -18], hB: [54, -36], fF: [16, -10], fB: [-18, -10], aux: 1, nk: 1, cl: 1, ca: -10, glow: 0.9 },
  feiStairW: { hip: [0, -96], ln: -16, hd: -6, hF: [8, -18], hB: [-4, -12], fF: [16, -10], fB: [-18, -10], aux: 2, pl: 88, pa: 150, nk: 1, cl: 1, ca: -4, glow: 1 },
  feiStairGo: { hip: [0, -94], ln: 2, hd: -18, hF: [46, -62], hB: [-30, -8], fF: [24, -36], fB: [-18, -20], aux: 2, pl: 94, pa: -80, nk: 1, glow: 1 },

  // ---------- leve ←: Troca com a Lâmina ----------
  feiSwapThrow: { hip: [-6, -82], ln: 4, hd: 4, hF: [60, -10], hB: [-26, -30], fF: [34, 0], fB: [-44, 0], aux: 1, nk: 1, glow: 1 },
  feiSwapDuck: { hip: [8, -62], ln: 32, hd: 10, hF: [46, 10], hB: [-16, 24], fF: [38, 0], fB: [-38, 0], aux: 1, nk: 3, glow: 0.8, gh: 0.3 },
  feiSwapGone: { hip: [10, -70], ln: 40, hd: 16, hF: [40, 20], hB: [-20, 30], fF: [34, -8], fB: [-40, -6], aux: 1, nk: 3, gh: 0.9, vis: 0.15 },
  feiSwapOut: { hip: [-2, -76], ln: -8, hd: 4, hF: [14, -24], hB: [-22, 12], fF: [30, 0], fB: [-40, 0], aux: 2, pl: 86, pa: 190, nk: 1, glow: 0.8 },
  feiSwapCut: { hip: [18, -76], ln: 22, hd: 6, hF: [60, -16], hB: [-16, 18], fF: [54, 0], fB: [-38, 0], aux: 2, pl: 94, pa: 10, nk: 1, glow: 1 },
  feiSwapShoveW: { hip: [-12, -78], ln: -10, hd: 6, hF: [6, -12], hB: [2, -2], fF: [30, 0], fB: [-48, 0], aux: 2, pl: 88, pa: -2, nk: 1, glow: 1 },
  feiSwapShove: { hip: [30, -70], ln: 28, hd: -6, hF: [66, -16], hB: [58, 0], fF: [74, 0], fB: [-52, 0], aux: 2, pl: 100, pa: -4, nk: 1, glow: 1 },

  // ---------- chute parado: Roda de Lâminas ----------
  feiWheelA: { hip: [2, -86], ln: -8, hd: 8, hF: [34, -14], hB: [-34, -14], fF: [84, -30], fB: [-20, 0], aux: 1, nk: 0, glow: 0.6 },
  feiWheelB: { hip: [6, -84], ln: -18, hd: 6, hF: [-24, -6], hB: [30, -16], fF: [4, 0], fB: [92, -48], aux: 1, nk: 0, glow: 0.8 },
  feiWheelC: { hip: [12, -86], ln: -10, hd: 8, hF: [36, -10], hB: [-32, -10], fF: [90, -62], fB: [-10, 0], aux: 1, nk: 0, glow: 0.9 },
  feiWheelD: { hip: [8, -88], ln: -24, hd: 6, hF: [-18, 0], hB: [26, -14], fF: [8, 0], fB: [94, -84], aux: 1, nk: 0, glow: 1 },
  feiWheelOutW: { hip: [-10, -88], ln: -12, hd: 6, hF: [24, -14], hB: [-22, -6], fF: [24, -56], fB: [-20, 0], aux: 1, nk: 1, glow: 1 },
  feiWheelOut: { hip: [14, -90], ln: -34, hd: 12, hF: [-8, 10], hB: [-30, 0], fF: [108, -84], fB: [-16, -2], aux: 1, nk: 1, glow: 1 },

  // ---------- chute →: Andorinha sobre a Lâmina ----------
  feiSurfOn: { hip: [12, -96], ln: 8, hd: -2, hF: [40, -20], hB: [-36, -14], fF: [18, -10], fB: [-20, -10], aux: 1, nk: 0, cl: 1, ca: 4, glow: 0.5 },
  feiSurfKick: { hip: [16, -96], ln: -18, hd: 6, hF: [14, -12], hB: [-36, -16], fF: [104, -56], fB: [-20, -10], aux: 1, nk: 0, cl: 1, ca: 6 },
  feiSurfKnee: { hip: [18, -96], ln: 10, hd: 2, hF: [50, -20], hB: [-30, -16], fF: [58, -60], fB: [-20, -10], aux: 1, nk: 0, cl: 1, ca: 4 },
  feiSurfScissor: { hip: [22, -100], ln: -26, hd: 8, hF: [10, -16], hB: [-40, -10], fF: [96, -48], fB: [70, -86], aux: 1, nk: 0, cl: 1, ca: 8 },
  feiSurfCrouch: { hip: [6, -80], ln: 26, hd: -4, hF: [-20, 6], hB: [-34, 12], fF: [16, -10], fB: [-20, -10], aux: 1, nk: 0, cl: 1, ca: 0, glow: 0.7 },
  feiSurfFly: { hip: [20, -112], ln: -44, hd: 16, hF: [-22, 0], hB: [-34, -12], fF: [112, -96], fB: [90, -80], aux: 1, nk: 0, glow: 1 },
  feiSurfLand: { hip: [10, -48], ln: 24, hd: 6, hF: [32, 30], hB: [-22, 26], fF: [42, 0], fB: [-44, 0], aux: 1, nk: 1 },

  // ---------- chute ↓: Lótus Cravado ----------
  feiStakeOn: { hip: [8, -62], ln: 26, hd: 10, hF: [40, 30], hB: [-22, 14], fF: [52, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 0.8 },
  feiStakeA: { hip: [-2, -70], ln: 6, hd: 8, hF: [26, 6], hB: [-30, 4], fF: [86, -4], fB: [-30, 0], aux: 1, nk: 1 },
  feiStakeB: { hip: [-2, -66], ln: 8, hd: 8, hF: [26, 6], hB: [-30, 4], fF: [20, 0], fB: [86, -6], aux: 1, nk: 1 },
  feiAxeUp: { hip: [-4, -94], ln: -24, hd: -6, hF: [30, -20], hB: [-36, -18], fF: [70, -146], fB: [-14, 0], aux: 1, nk: 0, glow: 1 },
  feiAxeDown: { hip: [10, -70], ln: 26, hd: 12, hF: [14, 6], hB: [-18, 10], fF: [92, -14], fB: [-30, 0], aux: 1, nk: 0, glow: 1 },

  // ---------- chute ↑: Grou que Sobe ----------
  feiCraneOn: { hip: [2, -88], ln: 2, hd: -10, hF: [46, -36], hB: [-24, -18], fF: [28, -24], fB: [-16, -6], aux: 1, nk: 1, glow: 0.8 },
  feiCraneA: { hip: [0, -90], ln: -18, hd: -6, hF: [14, -24], hB: [-30, -20], fF: [84, -82], fB: [-14, -10], aux: 1, nk: 0, cl: 1, ca: -8, glow: 0.9 },
  feiCraneB: { hip: [0, -90], ln: -22, hd: -8, hF: [12, -26], hB: [-30, -16], fF: [16, -10], fB: [84, -96], aux: 1, nk: 0, cl: 1, ca: -4, glow: 0.9 },
  feiCraneAxeW: { hip: [0, -94], ln: -26, hd: -14, hF: [30, -32], hB: [-34, -28], fF: [56, -156], fB: [-8, -36], aux: 1, nk: 0, glow: 1 },
  feiCraneAxe: { hip: [4, -86], ln: 24, hd: 12, hF: [22, -6], hB: [-20, 0], fF: [86, -26], fB: [-14, -30], aux: 1, nk: 0, glow: 1 },

  // ---------- chute ←: Ponte de Espadas ----------
  feiSlideW: { hip: [-4, -48], ln: 30, hd: 0, hF: [22, 30], hB: [-30, 36], fF: [50, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 0.8 },
  feiSlide: { hip: [10, -26], ln: -60, hd: 22, hF: [-20, 34], hB: [-34, 38], fF: [98, -12], fB: [40, -2], aux: 1, nk: 1 },
  feiSlideUp: { hip: [0, -62], ln: 14, hd: 10, hF: [24, 8], hB: [-14, 22], fF: [30, 0], fB: [-44, 0], aux: 1, nk: 1 },
  feiBridgeKick: { hip: [2, -84], ln: -6, hd: 8, hF: [24, 4], hB: [-20, 12], fF: [84, -24], fB: [-20, 0], aux: 1, nk: 0 },
  feiBackKick: { hip: [6, -88], ln: 26, hd: 10, hF: [18, 16], hB: [-6, 22], fF: [22, 0], fB: [-100, -80], aux: 1, nk: 0, glow: 0.9 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function feiPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = feiLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.feiPass = { x0: F.x, x1 };
  }
  const V = F.feiPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.feiPass = null;
}
const feiFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

Object.assign(MOVES.jian, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segunda Brisa', s: 6, a: 3, r: 15,
    anim: [[0, 'feiBreeze'], [2, { p: 'feiBreeze2W', gh: 0.3 }, 'o'], [6, { p: 'feiBreeze2', gh: 0.8 }, 'snap'], [9, { p: 'feiBreeze2', gh: 0.3 }], [16, { p: 'feiBreeze2', hB: [46, 6], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: FEI_BACK, pad: 19, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'feiSleeveHit', sfx: 'feiSleeve' }],
    ev: [[2, 'feiBreezeFx']],
  },
  // rio de espadas: pisa numa espada que desliza rasante; as outras furam em fila à frente da mão; no fim ela salta e a palma
  // empurra a última espada através dele, até a parede
  LCF: {
    name: 'Rio de Espadas', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'feiBreeze2'], [1, { p: 'feiRiverOn', gh: 0.3 }, 'o'], [3, { p: 'feiRiverA', gh: 0.7 }, 'snap'], [7, 'feiRiverB', 'sine'], [10, { p: 'feiRiverA', gh: 0.6 }, 'snap'],
      [14, 'feiRiverB', 'sine'], [17, { p: 'feiRiverA', gh: 0.6 }, 'snap'], [21, 'feiRiverB', 'sine'], [24, { p: 'feiRiverA', gh: 0.6 }, 'snap'], [28, { p: 'feiRiverJumpW', gh: 0.3 }, 'o'], [31, { p: 'feiRiverJumpW', hip: [-6, -88] }],
      [33, { p: 'feiRiverPalm', gh: 1 }, 'snap'], [38, 'feiRiverPalm'], [46, { p: 'feiCastRest', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [4, 300], [24, 300], [28, 0], [31, 0], [32, 460], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: FEI_PALM, pad: 30, dmg: 16, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'feiSwordHit', sfx: 'feiStab' },
      { f: 10, n: 2, seg: FEI_PALM, pad: 30, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'feiSwordHit', sfx: 'feiStab' },
      { f: 17, n: 2, seg: FEI_PALM, pad: 30, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'feiSwordHit', sfx: 'feiStab' },
      { f: 24, n: 2, seg: FEI_PALM, pad: 30, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'feiSwordHit', sfx: 'feiStab' },
      { f: 33, n: 4, seg: FEI_PALM, pad: 32, dmg: 54, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'feiConvergeHit', sfx: 'feiThrust', big: 2 },
    ],
    ev: [[1, 'feiRiverFx'], [3, 'feiRiverStab'], [10, 'feiRiverStab'], [17, 'feiRiverStab'], [24, 'feiRiverStab'], [33, 'feiRiverBurst']],
    script(M, F, O, f) { feiGrip(M, F, O, f, 3, 28, { joint: 'hF', dx: 30, k: 0.55, ground: true }); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outra Manga Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'feiLow'], [3, { p: 'feiLow2W', gh: 0.3 }, 'o'], [6, { p: 'feiLow2', gh: 0.8 }, 'snap'], [9, { p: 'feiLow2', gh: 0.3 }], [16, { p: 'feiLow2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: FEI_BACK, pad: 19, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'feiSleeveHit', sfx: 'feiSleeve' }],
  },
  // gaiola de lâminas: o dedo-espada aponta para o alto e as espadas descem em volta das canelas dele, uma de cada lado; a última
  // vem na mão: ela salta e crava de cima
  LCD: {
    name: 'Gaiola de Lâminas', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'feiLow2'], [1, { p: 'feiLowW', gh: 0.2 }, 'o'], [3, { p: 'feiCageOn', gh: 0.7 }, 'snap'], [8, { p: 'feiCageA', gh: 0.2 }, 'o'],
      [12, { p: 'feiCageB', gh: 0.7 }, 'snap'], [15, 'feiCageA', 'o'], [18, { p: 'feiCageB', gh: 0.7 }, 'snap'], [22, 'feiCageA', 'sine'],
      [27, { p: 'feiCageLeap', gh: 0.3 }, 'o'], [31, { p: 'feiCageLeap', hip: [0, -102] }], [33, { p: 'feiCageDrive', gh: 1 }, 'snap'], [39, 'feiCageDrive'], [50, { p: 'feiCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: FEI_PALM, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'feiQiHit', sfx: 'feiTap' },
      { f: 12, n: 2, box: [20, -150, 170, 150], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'feiSwordHit', sfx: 'feiStake' },
      { f: 18, n: 2, box: [20, -150, 170, 150], dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'feiSwordHit', sfx: 'feiStake' },
      { f: 33, n: 4, box: [10, -190, 200, 190], dmg: 62, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'feiConvergeHit', sfx: 'feiSlashBig', big: 2 },
    ],
    ev: [[3, 'feiCageFx'], [12, 'feiCageDrop'], [18, 'feiCageDrop'], [27, 'feiSummon'], [33, 'feiCageSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 70, 720);
      feiGrip(M, F, O, f, 4, 32, { joint: 'hF', dx: 40, k: 0.36, ground: true });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Dedo Atrás', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'feiFlickTop'], [2, { p: 'feiCrouch', gh: 0.2 }, 'o'], [4, { p: 'feiTuck', gh: 0.6 }, 'o'], [7, { p: 'feiUp2', gh: 0.8 }, 'snap'], [11, { p: 'feiUp2', gh: 0.3 }], [20, { p: 'feiFall', gh: 0 }, 'sine'], [30, 'feiFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: FEI_PALM, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'feiQiHit', sfx: 'feiTap' }],
    ev: [[3, 'feiBreezeFx']],
  },
  // escada de lâminas: cada espada vira um degrau no ar; ela pisa, corta de um lado e do outro e sobe; a última lança alto
  LCU: {
    name: 'Escada de Lâminas', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'feiUp2'], [1, { p: 'feiStairOn', gh: 0.2 }, 'o'], [3, { p: 'feiStairOn', gh: 0.7 }, 'snap'], [7, 'feiStairA'],
      [9, { p: 'feiStairA', gh: 0.7 }, 'snap'], [12, 'feiStairA'], [14, { p: 'feiStairB', gh: 0.7 }, 'snap'], [18, 'feiStairB'],
      [20, { p: 'feiStairW', gh: 0.2 }, 'o'], [23, { p: 'feiStairGo', gh: 1 }, 'snap'], [28, 'feiStairGo'], [36, { p: 'feiFall', gh: 0 }, 'o'], [51, 'feiFall', 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -420, 30], [28, 1000, 40]],
    hits: [
      { f: 3, n: 3, seg: FEI_PALM, pad: 30, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'feiQiHit', sfx: 'feiTap' },
      { f: 9, n: 2, seg: [FEI_PALM, FEI_BACK], pad: 26, dmg: 20, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'feiSwordHit', sfx: 'feiSlash' },
      { f: 14, n: 2, seg: [FEI_PALM, FEI_BACK], pad: 26, dmg: 22, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'feiSwordHit', sfx: 'feiSlash' },
      { f: 23, n: 4, seg: [FEI_BLADE, FEI_BACK], pad: 30, dmg: 60, stun: 40, kb: [160, -1150], akb: [160, -1150], stop: 10, h: 'mid', fx: 'feiConvergeHit', sfx: 'feiSlashBig', big: 2 },
    ],
    ev: [[3, 'feiStairFx'], [9, 'feiStairStep'], [14, 'feiStairStep'], [23, 'feiStairBurst']],
    script(M, F, O, f) { feiGrip(M, F, O, f, 4, 22, { joint: 'hF', dy: 40, dx: 24, k: 0.42 }); },
    cancel: ['X'], cw: [24, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Fio da Lâmina', s: 8, a: 4, r: 17,
    anim: [[0, 'feiEbbHop'], [3, { p: 'feiThread2W', gh: 0.2 }, 'o'], [8, { p: 'feiThread2', gh: 0.8 }, 'snap'], [11, { p: 'feiThread2', gh: 0.3 }], [16, { p: 'feiReel', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: FEI_BLADE, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'feiCut', sfx: 'feiSlash' }],
    ev: [[3, 'feiSummon']],
  },
  // troca com a lâmina: atira uma espada que crava atrás dele; some e reaparece no lugar dela, com a espada na mão; corta e empurra
  // de volta para o lado de onde ela veio
  LCB: {
    name: 'Troca com a Lâmina', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'feiReel'], [1, { p: 'feiEbbW', gh: 0.2 }, 'o'], [3, { p: 'feiSwapThrow', gh: 0.7 }, 'snap'], [6, { p: 'feiSwapDuck' }, 'o'], [9, { p: 'feiSwapGone' }, 'o'], [14, { p: 'feiSwapGone' }],
      [16, { p: 'feiSwapOut', vis: 1, gh: 0.5 }, 'o'], [19, { p: 'feiSwapCut', gh: 0.9 }, 'snap'], [23, 'feiSwapCut'],
      [27, { p: 'feiSwapShoveW', gh: 0.2 }, 'o'], [30, { p: 'feiSwapShoveW', hip: [-16, -76] }], [32, { p: 'feiSwapShove', gh: 1 }, 'snap'], [38, 'feiSwapShove'], [46, { p: 'feiLungeEnd', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      if (f === 14) { crossUp(M, F, O, 72); emit(M, 'mvfx', F, { name: 'feiSwapOutFx', o: {}, mv: 'LCB' }); }
      if (F.hitMask & 1) O.vx = 0;
    },
    hits: [
      { f: 3, n: 3, seg: FEI_PALM, pad: 24, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'feiSwordHit', sfx: 'feiStab' },
      { f: 19, n: 3, seg: FEI_BLADE, pad: 24, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'feiCut', sfx: 'feiSlash' },
      { f: 32, n: 4, seg: FEI_BLADE, pad: 28, dmg: 70, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'feiConvergeHit', sfx: 'feiThrust', big: 2 },
    ],
    ev: [[3, 'feiSwapThrowFx'], [9, 'feiSwapVanish'], [27, 'feiGatherFx'], [32, 'feiSwapBurst']],
    cancel: ['X'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Segunda Garça', s: 7, a: 4, r: 17,
    anim: [[0, 'feiKick'], [3, { p: 'feiKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'feiSwitch', gh: 0.7 }, 'snap'], [11, { p: 'feiSwitch', gh: 0.3 }], [18, { p: 'feiKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: FEI_HEEL, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' }],
  },
  // roda de lâminas: os chutes de giro e as espadas girando em roda em volta dela, cortando a cada volta; o último chute solta a roda
  KC: {
    name: 'Roda de Lâminas', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'feiSwitch'], [1, { p: 'feiKickW', gh: 0.2 }, 'o'], [3, { p: 'feiWheelA', gh: 0.7 }, 'snap'], [5, { p: 'feiCrane', gh: 0.2 }, 'o'],
      [8, { p: 'feiWheelB', gh: 0.7 }, 'snap'], [10, { p: 'feiCrane' }, 'o'],
      [13, { p: 'feiWheelC', gh: 0.7 }, 'snap'], [18, 'feiWheelC'], [20, { p: 'feiCrane' }, 'o'], [23, { p: 'feiWheelD', gh: 0.8 }, 'snap'], [25, 'feiWheelD'],
      [29, { p: 'feiWheelOutW', gh: 0.2 }, 'o'], [31, { p: 'feiWheelOutW', hip: [-14, -86] }], [33, { p: 'feiWheelOut', gh: 1 }, 'snap'], [38, 'feiWheelOut'], [46, { p: 'feiCrane', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, seg: FEI_LEG, pad: 22, dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'low', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 8, n: 2, seg: FEI_HEEL, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 13, n: 3, seg: FEI_LEG_HIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'feiDanceHit', sfx: 'feiSlash' },
      { f: 23, n: 2, seg: FEI_HEEL, pad: 26, dmg: 26, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'feiDanceHit', sfx: 'feiSlash' },
      { f: 33, n: 4, seg: FEI_LEG_HIP, pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'feiConvergeHit', sfx: 'feiSlashBig', big: 2 },
    ],
    ev: [[3, 'feiWheelFx'], [33, 'feiWheelOutFx']],
    script(M, F, O, f) {
      if (f >= 13 && f <= 32 && (F.hitMask & 1) && O.st === 'hitstun' && O.y >= -2) {
        O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'feiCaged') playAnim(O, 'feiCaged');
      }
    },
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Voo da Andorinha', s: 7, a: 5, r: 18,
    anim: [[0, 'feiSide'], [3, { p: 'feiFly2W', gh: 0.3 }, 'o'], [7, { p: 'feiFly2', gh: 0.8 }, 'snap'], [12, { p: 'feiFly2', gh: 0.3 }], [19, { p: 'feiLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [FEI_LEG, FEI_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' }],
    ev: [[3, 'feiBreezeFx']],
  },
  // andorinha sobre a lâmina: uma espada passa rasante sob os pés e ela pisa nela; chuta, joelha e dá a tesoura de cima da
  // lâmina; agacha e salta dela com a voadora, e a espada segue reto atrás dele
  KCF: {
    name: 'Andorinha sobre a Lâmina', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'feiFly2'], [1, { p: 'feiSurfOn', gh: 0.2 }, 'o'], [3, { p: 'feiSurfKick', gh: 0.7 }, 'snap'], [6, { p: 'feiSurfOn', gh: 0.2 }, 'o'],
      [9, { p: 'feiSurfKnee', gh: 0.7 }, 'snap'], [12, 'feiSurfKnee'], [14, { p: 'feiSurfOn', gh: 0.2 }, 'o'], [17, { p: 'feiSurfScissor', gh: 0.7 }, 'snap'],
      [21, { p: 'feiSurfCrouch', gh: 0.2 }, 'o'], [25, { p: 'feiSurfCrouch', hip: [2, -78] }], [28, { p: 'feiSurfFly', gh: 1 }, 'snap'], [34, { p: 'feiSurfFly', gh: 0.4 }], [42, { p: 'feiSurfLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 280], [14, 120], [17, 240], [20, 60], [25, 0], [27, 980], [33, 600], [37, 0]],
    impulse: [[27, -480]],
    hits: [
      { f: 3, n: 2, seg: FEI_LEG_HIP, pad: 22, dmg: 22, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 9, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 17, n: 2, seg: [FEI_LEG, FEI_HEEL], pad: 24, dmg: 24, stun: 26, bstun: 10, kb: [240, 0], stop: 4, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 28, n: 4, seg: [FEI_LEG, FEI_HEEL], pad: 26, dmg: 66, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'feiConvergeHit', sfx: 'feiKickBig', big: 2 },
    ],
    ev: [[1, 'feiSurfFx'], [28, 'feiSurfLaunch']],
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Pé de Seda', s: 5, a: 4, r: 17,
    anim: [[0, 'feiSweep'], [2, { p: 'feiScoopW', gh: 0.2 }, 'o'], [5, { p: 'feiScoop', gh: 0.8 }, 'snap'], [9, { p: 'feiScoop', gh: 0.3 }], [16, { p: 'feiScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: FEI_LEG, pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'feiKickHit', sfx: 'feiKick' }],
  },
  // lótus cravado: a palma aponta para o chão e as espadas cravam em pétalas em volta dos pés dele; os pisões o seguram ali e o
  // calcanhar de cima fecha o lótus
  KCD: {
    name: 'Lótus Cravado', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'feiScoop'], [1, { p: 'feiSweepW', gh: 0.2 }, 'o'], [3, { p: 'feiStakeOn', gh: 0.8 }, 'snap'], [8, 'feiStakeOn'],
      [11, { p: 'feiCrane' }, 'o'], [13, { p: 'feiStakeA', gh: 0.7 }, 'snap'], [16, { p: 'feiSweepW' }, 'o'], [19, { p: 'feiStakeB', gh: 0.7 }, 'snap'],
      [23, { p: 'feiCrane', gh: 0.2 }, 'o'], [27, { p: 'feiAxeUp', gh: 0.4 }, 'o'], [29, { p: 'feiAxeUp', hip: [-4, -96] }], [31, { p: 'feiAxeDown', gh: 1 }, 'snap'], [37, 'feiAxeDown'], [47, { p: 'feiCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [11, 80], [14, 0]],
    hits: [
      { f: 3, n: 4, box: [10, -190, 170, 190], dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'feiSwordHit', sfx: 'feiStake' },
      { f: 13, n: 2, seg: FEI_LEG, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 19, n: 2, seg: FEI_HEEL, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 31, n: 4, seg: FEI_LEG, pad: 28, dmg: 62, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'feiConvergeHit', sfx: 'feiKickBig', big: 2 },
    ],
    ev: [[3, 'feiStakeFx'], [13, 'feiStakeStep'], [19, 'feiStakeStep'], [31, 'feiStakeSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      feiGrip(M, F, O, f, 4, 30, { joint: 'hF', dx: 44, k: 0.34, ground: true });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Lâmina', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'feiChinTop'], [2, { p: 'feiTuck', gh: 0.3 }, 'o'], [6, { p: 'feiAirUp', gh: 0.8 }, 'snap'], [10, { p: 'feiAirUp', gh: 0.3 }], [18, { p: 'feiFall', gh: 0 }, 'o'], [28, 'feiFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: FEI_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' }],
    ev: [[2, 'feiStairStep']],
  },
  // grou que sobe: a cada chute uma espada passa sob o pé dela e vira degrau; no alto ela gira e o calcanhar desce com ele
  KCU: {
    name: 'Grou que Sobe', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'feiAirUp'], [1, { p: 'feiCraneOn', hF: [34, -12] }, 'o'], [3, { p: 'feiCraneOn', gh: 0.7 }, 'snap'], [8, 'feiCraneOn'],
      [10, { p: 'feiCraneA', gh: 0.7 }, 'snap'], [14, 'feiCraneOn', 'o'], [17, { p: 'feiCraneB', gh: 0.7 }, 'snap'], [21, { p: 'feiCraneOn', gh: 0.2 }, 'o'],
      [25, { p: 'feiCraneAxeW', gh: 0.4 }, 'o'], [28, { p: 'feiCraneAxeW', hip: [0, -98] }], [30, { p: 'feiCraneAxe', gh: 1 }, 'snap'], [36, 'feiCraneAxe'], [44, { p: 'feiFall', gh: 0 }, 'o'], [52, 'feiFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: FEI_PALM, pad: 30, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'feiQiHit', sfx: 'feiTap' },
      { f: 10, n: 2, seg: FEI_LEG, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 17, n: 2, seg: FEI_HEEL, pad: 26, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 30, n: 4, seg: [FEI_LEG, FEI_LEG_HIP], pad: 32, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'feiConvergeHit', sfx: 'feiKickBig', big: 2 },
    ],
    ev: [[3, 'feiCraneFx'], [10, 'feiStairStep'], [17, 'feiStairStep'], [30, 'feiCraneDrop']],
    script(M, F, O, f) { feiGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 104, dx: 26, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar de Nuvem', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'feiChamber', turn: 2.5 }, 'i2'], [8, { p: 'feiHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'feiHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: FEI_HEEL, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' }],
  },
  // ponte de espadas: as espadas cravam em arco sobre ele; ela desliza por baixo da ponte, levanta do outro lado, chuta e fecha
  // com o coice que manda embora
  KCB: {
    name: 'Ponte de Espadas', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'feiSlideW', gh: 0.2 }, 'o'], [5, { p: 'feiSlide', gh: 0.9 }, 'snap'], [12, { p: 'feiSlide', gh: 0.6 }],
      [15, { p: 'feiSlideUp', gh: 0.3 }, 'o'], [18, { p: 'feiBridgeKick', gh: 0.8 }, 'snap'], [21, 'feiCrane', 'o'],
      [25, { p: 'feiChamber', turn: 0.5 }, 'i2'], [31, { p: 'feiBackKick', turn: 1, gh: 1 }, 'snap'], [36, { p: 'feiBackKick', turn: 1.15, gh: 0.3 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      feiPassThrough(M, F, O, f, 4, 8, 78);
      if (f === 14) feiFaceOpp(F, O);
      if (f >= 6 && f <= 30 && (F.hitMask & 1) && FEI_HELD_ST.has(O.st) && O.hp > 0) {
        if (O.st === 'hitstun' || O.y > -44) { setState(O, 'juggle'); O.stunT = 12; }
        O.y = lerp(O.y, -44, 0.3); O.vx = 0; O.vy = 0; O.grav = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'feiLotusHeld') playAnim(O, 'feiLotusHeld');
      }
    },
    hits: [
      { f: 5, n: 4, seg: FEI_LEG_HIP, pad: 24, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 18, n: 3, seg: FEI_LEG_HIP, pad: 28, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'feiKickHit', sfx: 'feiKick' },
      { f: 31, n: 4, seg: FEI_HEEL_HIP, pad: 30, dmg: 74, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'feiConvergeHit', sfx: 'feiKickBig', big: 2 },
    ],
    ev: [[3, 'feiBridgeFx'], [31, 'feiBridgeBurst']],
    cancel: ['X'], cw: [32, 48],
  },
});
