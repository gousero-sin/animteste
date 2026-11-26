// Iara das Marés — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido tem uma peça d'água
// própria e todo fim devolve água ao chão (`spill`): água aqui nunca congela, só corre, sobe e cai.
// Leve: → Tromba Deitada (uma tromba horizontal nas duas mãos empurra e broca até a parede); ↓ Poço sem Fundo (a água fecha nos
// joelhos, gira e puxa para baixo); ↑ Coluna que Lança (uma coluna sobe sob o oponente, ela sobe junto e a coluna explode);
// ← Parede que Atravessa (uma parede d'água sobe entre os dois, ela passa por dentro e empurra a parede com ele junto).
// Chute: parado Redemoinho (gira o oponente no eixo, chute a cada volta); → Surfe na Crista (uma onda pequena sob os pés, voadora
// quando ela quebra); ↓ Correnteza (o chão corre e leva as canelas, e o calcanhar de cima); ↑ Cachoeira ao Contrário (a água cai
// para cima carregando os dois, e no topo despenca); ← Bolha Presa (a bolha fecha nele, ela escorrega por baixo e estoura do outro lado).
'use strict';

Object.assign(CHAR_DEFS.tide.poses, tdePoses({
  // etapas 2
  tdeSkim2W: { hip: [-6, -72], ln: 4, hd: 6, hF: [8, 2], hB: [-20, -14], fF: [38, 0], fB: [-44, 0], nk: 1 },
  tdeSkim2: { hip: [22, -66], ln: 28, hd: -2, hF: [-10, 8], hB: [62, -14], fF: [66, 0], fB: [-42, 0], nk: 5 },
  tdeShin2W: { hip: [-6, -58], ln: 26, hd: 6, hF: [14, 16], hB: [-14, 6], fF: [40, 0], fB: [-46, 0], nk: 1 },
  tdeShin2: { hip: [14, -48], ln: 34, hd: -6, hF: [-6, 24], hB: [62, 24], fF: [60, 0], fB: [-52, 0], nk: 5 },
  tdeUp2: { hip: [0, -90], ln: -8, hd: -18, hF: [34, -44], hB: [-20, 8], fF: [24, -34], fB: [-14, -16], aux: 2, pl: 40, pa: -80 },
  tdeEbb2W: { hip: [-6, -80], ln: -2, hd: 4, hF: [26, -12], hB: [-14, 12], fF: [30, 0], fB: [-44, 0], aux: 3, pl: 30, pa: 0 },
  tdeEbb2: { hip: [-4, -78], ln: 10, hd: 0, hF: [60, -14], hB: [-22, 18], fF: [36, 0], fB: [-46, 0], aux: 3, pl: 80, pa: -4, glow: 0.8 },
  tdeReel: { hip: [-18, -78], ln: -8, hd: 6, hF: [24, 2], hB: [-20, 18], fF: [28, 0], fB: [-50, 0], aux: 3, pl: 64, pa: 0, glow: 0.6 },
  tdeSwitch: { hip: [8, -86], ln: -26, hd: 10, hF: [8, 8], hB: [-30, 4], fF: [10, 0], fB: [98, -70] },
  tdeFly2W: { hip: [8, -70], ln: 22, hd: -4, hF: [24, 0], hB: [-30, 8], fF: [36, 0], fB: [-40, -10] },
  tdeFly2: { hip: [22, -104], ln: -36, hd: 14, hF: [-14, 0], hB: [-30, -14], fF: [108, -92], fB: [82, -78] },
  tdeScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 18], hB: [-18, 20], fF: [30, 0], fB: [-36, 0] },
  tdeScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [32, 18], hB: [-22, 14], fF: [82, -56], fB: [-42, 0] },
  tdeAirUp: { hip: [0, -88], ln: -28, hd: -14, hF: [12, -32], hB: [-22, -24], fF: [54, -152], fB: [-8, -40] },
  tdeHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [14, 12], hB: [-14, 18], fF: [22, 0], fB: [-104, -92] },

  // ---------- leve →: Tromba Deitada ----------
  tdeDrillOn: { hip: [14, -72], ln: 24, hd: -4, hF: [60, -16], hB: [50, -6], fF: [52, 0], fB: [-40, 0], aux: 2, nk: 2, pl: 86, pa: -4, glow: 1 },
  tdeDrillA: { hip: [24, -64], ln: 36, hd: -10, hF: [64, -12], hB: [54, -2], fF: [60, -4], fB: [-52, -6], aux: 2, nk: 2, pl: 96, pa: -2, glow: 1 },
  tdeDrillB: { hip: [24, -68], ln: 32, hd: -8, hF: [62, -20], hB: [58, -10], fF: [34, -10], fB: [-40, 0], aux: 2, nk: 2, pl: 100, pa: -6, glow: 1 },
  tdeDrillBack: { hip: [-4, -74], ln: -8, hd: 6, hF: [14, -8], hB: [8, -2], fF: [30, 0], fB: [-50, 0], aux: 1, nk: 1, pl: 40, pa: 0, glow: 1 },
  tdeDrillBlast: { hip: [32, -66], ln: 30, hd: -8, hF: [64, -14], hB: [60, -4], fF: [80, 0], fB: [-56, 0], aux: 6, nk: 6, pl: 120, pa: -4, glow: 1 },

  // ---------- leve ↓: Poço sem Fundo ----------
  tdeWellOn: { hip: [10, -60], ln: 34, hd: 6, hF: [58, 24], hB: [-24, 8], fF: [48, 0], fB: [-42, 0], aux: 5, glow: 0.8 },
  tdeWellRing: { hip: [6, -56], ln: 30, hd: 8, hF: [46, 40], hB: [-30, 24], fF: [46, 0], fB: [-44, 0], aux: 5, nk: 1, glow: 1 },
  tdeWellRingB: { hip: [10, -54], ln: 34, hd: 10, hF: [58, 30], hB: [-16, 36], fF: [48, 0], fB: [-42, 0], aux: 5, nk: 5, glow: 1 },
  tdeWellLift: { hip: [0, -94], ln: -8, hd: -4, hF: [44, -10], hB: [-8, -50], fF: [36, 0], fB: [-34, 0], aux: 1, nk: 1, glow: 0.9 },
  tdeWellDrop: { hip: [14, -44], ln: 52, hd: 14, hF: [58, 44], hB: [36, 50], fF: [46, 0], fB: [-46, 0], aux: 5, nk: 5, glow: 1 },

  // ---------- leve ↑: Coluna que Lança ----------
  tdeColOn: { hip: [0, -90], ln: -6, hd: -14, hF: [38, -46], hB: [-22, -8], fF: [24, -36], fB: [-12, -16], aux: 2, pl: 52, pa: -60, glow: 0.8 },
  tdeColA: { hip: [0, -88], ln: 4, hd: -12, hF: [52, -30], hB: [-26, -14], fF: [20, -40], fB: [-16, -18], aux: 5, glow: 0.9 },
  tdeColB: { hip: [0, -88], ln: -8, hd: -18, hF: [-8, -14], hB: [52, -36], fF: [28, -34], fB: [-12, -24], nk: 5, glow: 0.9 },
  tdeColW: { hip: [0, -90], ln: -16, hd: -6, hF: [8, -18], hB: [-4, -12], fF: [20, -30], fB: [-14, -12], aux: 1, nk: 1, glow: 1 },
  tdeColGo: { hip: [0, -92], ln: 2, hd: -18, hF: [46, -62], hB: [34, -62], fF: [24, -36], fB: [-18, -20], aux: 5, nk: 5, glow: 1 },

  // ---------- leve ←: Parede que Atravessa ----------
  tdeWallCall: { hip: [-6, -80], ln: 4, hd: 4, hF: [58, -8], hB: [-26, -30], fF: [34, 0], fB: [-44, 0], aux: 5, glow: 1 },
  tdeWallDuck: { hip: [8, -60], ln: 32, hd: 10, hF: [46, 12], hB: [-16, 24], fF: [38, 0], fB: [-38, 0], aux: 1, glow: 0.8, gh: 0.3 },
  tdeWallPass: { hip: [10, -66], ln: 40, hd: 16, hF: [40, 22], hB: [-20, 32], fF: [34, -8], fB: [-40, -6], aux: 1, gh: 0.8, vis: 0.45 },
  tdeWallOut: { hip: [-2, -68], ln: -8, hd: 4, hF: [14, -24], hB: [-22, 12], fF: [30, 0], fB: [-40, 0], aux: 1, glow: 0.8 },
  tdeElbow: { hip: [18, -76], ln: 26, hd: 6, hF: [28, -2], hB: [-16, 18], fF: [54, 0], fB: [-38, 0], aux: 1 },
  tdeWallShoveW: { hip: [-12, -74], ln: -10, hd: 6, hF: [6, -12], hB: [2, -2], fF: [30, 0], fB: [-48, 0], aux: 5, nk: 5, glow: 1 },
  tdeWallShove: { hip: [30, -68], ln: 28, hd: -6, hF: [64, -16], hB: [58, 0], fF: [74, 0], fB: [-52, 0], aux: 5, nk: 5, pl: 66, pa: -4, glow: 1 },

  // ---------- chute parado: Redemoinho ----------
  tdeSpinKickA: { hip: [2, -84], ln: -8, hd: 8, hF: [30, -6], hB: [-30, -10], fF: [84, -30], fB: [-20, 0], aux: 5, nk: 5, glow: 0.6 },
  tdeSpinKickB: { hip: [6, -82], ln: -18, hd: 6, hF: [-20, 4], hB: [28, -12], fF: [4, 0], fB: [92, -48], aux: 5, nk: 5, glow: 0.8 },
  tdeSpinKickC: { hip: [12, -84], ln: -10, hd: 8, hF: [34, -2], hB: [-30, -4], fF: [90, -62], fB: [-10, 0], aux: 5, nk: 5, glow: 0.9 },
  tdeSpinKickD: { hip: [8, -86], ln: -24, hd: 6, hF: [-14, 8], hB: [22, -10], fF: [8, 0], fB: [94, -84], aux: 5, nk: 5, glow: 1 },
  tdeExpelW: { hip: [-10, -86], ln: -12, hd: 6, hF: [24, -12], hB: [-22, -4], fF: [24, -56], fB: [-20, 0], aux: 1, nk: 1, glow: 1 },
  tdeExpel: { hip: [14, -88], ln: -34, hd: 12, hF: [-8, 12], hB: [-30, 2], fF: [108, -84], fB: [-16, -2], glow: 1 },

  // ---------- chute →: Surfe na Crista ----------
  tdeSurfOn: { hip: [12, -92], ln: 8, hd: -2, hF: [40, -18], hB: [-36, -12], fF: [34, -22], fB: [-30, -18], glow: 0.5 },
  tdeSurfKick: { hip: [16, -92], ln: -18, hd: 6, hF: [14, -10], hB: [-36, -14], fF: [104, -56], fB: [-28, -18] },
  tdeSurfKnee: { hip: [18, -92], ln: 10, hd: 2, hF: [50, -18], hB: [-30, -14], fF: [58, -60], fB: [-26, -20], aux: 5 },
  tdeSurfPush: { hip: [28, -86], ln: 24, hd: -4, hF: [62, -14], hB: [52, -4], fF: [66, -18], fB: [-40, -16], aux: 5, nk: 5 },
  tdeSurfCrouch: { hip: [6, -70], ln: 26, hd: -4, hF: [-20, 10], hB: [-34, 14], fF: [34, -20], fB: [-40, -18], glow: 0.7 },
  tdeSurfFly: { hip: [20, -112], ln: -44, hd: 16, hF: [-22, 0], hB: [-34, -12], fF: [112, -96], fB: [90, -80], glow: 1 },
  tdeSurfLand: { hip: [10, -46], ln: 24, hd: 6, hF: [32, 34], hB: [-22, 28], fF: [42, 0], fB: [-44, 0], aux: 5, nk: 5 },

  // ---------- chute ↓: Correnteza ----------
  tdeRiverOn: { hip: [8, -60], ln: 26, hd: 10, hF: [40, 40], hB: [-22, 14], fF: [52, 0], fB: [-40, 0], aux: 5, glow: 0.8 },
  tdeRiverA: { hip: [-2, -66], ln: 6, hd: 8, hF: [26, 12], hB: [-30, 6], fF: [96, -10], fB: [-30, 0] },
  tdeRiverB: { hip: [-2, -62], ln: 8, hd: 8, hF: [26, 12], hB: [-30, 6], fF: [20, 0], fB: [92, -12] },
  tdeAxeUp: { hip: [-4, -92], ln: -24, hd: -6, hF: [30, -18], hB: [-36, -16], fF: [70, -146], fB: [-14, 0], glow: 1 },
  tdeAxeDown: { hip: [10, -68], ln: 26, hd: 12, hF: [14, 8], hB: [-18, 12], fF: [92, -14], fB: [-30, 0], glow: 1 },

  // ---------- chute ↑: Cachoeira ao Contrário ----------
  tdeFallOn: { hip: [2, -86], ln: 2, hd: -10, hF: [46, -34], hB: [-24, -16], fF: [28, -24], fB: [-16, -6], aux: 5, glow: 0.8 },
  tdeFallA: { hip: [0, -88], ln: -18, hd: -6, hF: [14, -22], hB: [-30, -18], fF: [84, -82], fB: [-12, -30], glow: 0.9 },
  tdeFallB: { hip: [0, -88], ln: -22, hd: -8, hF: [12, -24], hB: [-30, -14], fF: [-6, -34], fB: [84, -96], glow: 0.9 },
  tdeFallAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [30, -30], hB: [-34, -26], fF: [56, -156], fB: [-8, -36], glow: 1 },
  tdeFallAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [22, -4], hB: [-20, 2], fF: [86, -26], fB: [-14, -30], glow: 1 },

  // ---------- chute ←: Bolha Presa ----------
  tdeSlideW: { hip: [-4, -46], ln: 30, hd: 0, hF: [22, 32], hB: [-30, 38], fF: [50, 0], fB: [-40, 0], aux: 1 },
  tdeSlide: { hip: [10, -24], ln: -60, hd: 22, hF: [-20, 36], hB: [-34, 40], fF: [98, -12], fB: [40, -2] },
  tdeSlideUp: { hip: [0, -60], ln: 14, hd: 10, hF: [24, 10], hB: [-14, 24], fF: [30, 0], fB: [-44, 0], aux: 1 },
  tdeBubbleKick: { hip: [2, -82], ln: -6, hd: 8, hF: [24, 6], hB: [-20, 14], fF: [84, -24], fB: [-20, 0] },
  tdeBackKick: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 18], hB: [-6, 24], fF: [22, 0], fB: [-100, -80], glow: 0.9 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function tdePassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = tdeLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.tdePass = { x0: F.x, x1 };
  }
  const V = F.tdePass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.tdePass = null;
}
const tdeFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

Object.assign(MOVES.tide, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Deslize', s: 6, a: 3, r: 15,
    anim: [[0, 'tdeSkim'], [2, { p: 'tdeSkim2W', gh: 0.3 }, 'o'], [6, { p: 'tdeSkim2', gh: 0.8 }, 'snap'], [9, { p: 'tdeSkim2', gh: 0.3 }], [16, { p: 'tdeSkim2', hB: [46, 6], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: TDE_BACK, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    ev: [[2, 'tdeSkimFx']],
  },
  // tromba deitada: ela segura a tromba com as duas mãos e anda; a ponta broca o oponente até o último empurrão
  LCF: {
    name: 'Tromba Deitada', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'tdeSkim2'], [1, { p: 'tdeDrillOn', pl: 30 }, 'o'], [3, { p: 'tdeDrillOn', gh: 0.7 }, 'snap'], [7, 'tdeDrillA', 'sine'], [11, { p: 'tdeDrillB', gh: 0.5 }, 'sine'],
      [15, 'tdeDrillA', 'sine'], [19, { p: 'tdeDrillB', gh: 0.5 }, 'sine'], [23, 'tdeDrillA', 'sine'], [27, { p: 'tdeDrillBack', gh: 0.3 }, 'o'], [31, { p: 'tdeDrillBack', hip: [-8, -72] }], [33, { p: 'tdeDrillBlast', gh: 1 }, 'snap'], [38, 'tdeDrillBlast'], [46, { p: 'tdeLanceEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [4, 300], [24, 300], [28, 0], [31, 0], [32, 460], [36, 120], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: TDE_WHIP, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'tdeJetHit', sfx: 'tdeJetHit' },
      { f: 10, n: 2, seg: TDE_WHIP, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'tdeJetHit', sfx: 'tdeJetHit' },
      { f: 17, n: 2, seg: TDE_WHIP, pad: 22, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'tdeJetHit', sfx: 'tdeJetHit' },
      { f: 24, n: 2, seg: TDE_WHIP, pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'tdeJetHit', sfx: 'tdeJetHit' },
      { f: 33, n: 4, seg: TDE_WHIP, pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'tdeHuge', sfx: 'tdeJet', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeDrillFx'], [33, 'tdeDrillBurst']],
    script(M, F, O, f) { tdeGrip(M, F, O, f, 3, 28, { joint: 'sigil', dx: 26, k: 0.55, ground: true }); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outra na Canela', s: 6, a: 3, r: 15,
    anim: [[0, 'tdeShin'], [3, { p: 'tdeShin2W', gh: 0.3 }, 'o'], [6, { p: 'tdeShin2', gh: 0.8 }, 'snap'], [9, { p: 'tdeShin2', gh: 0.3 }], [16, { p: 'tdeShin2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TDE_BACK, pad: 18, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'tdeSlap', sfx: 'tdeSlap' }],
  },
  // poço sem fundo: a água fecha nos joelhos e gira; ela aperta o anel duas vezes, ergue as mãos, e o poço engole para baixo
  LCD: {
    name: 'Poço sem Fundo', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'tdeShin2'], [1, { p: 'tdeShinW', gh: 0.2 }, 'o'], [3, { p: 'tdeWellOn', gh: 0.7 }, 'snap'], [8, { p: 'tdeWellRing', gh: 0.2 }, 'sine'],
      [12, { p: 'tdeWellRingB', gh: 0.7 }, 'snap'], [15, 'tdeWellRing', 'sine'], [18, { p: 'tdeWellRingB', gh: 0.7 }, 'snap'], [22, 'tdeWellRing', 'sine'],
      [27, { p: 'tdeWellLift', gh: 0.3 }, 'o'], [31, { p: 'tdeWellLift', hip: [0, -98] }], [33, { p: 'tdeWellDrop', gh: 1 }, 'snap'], [39, 'tdeWellDrop'], [50, { p: 'tdeCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: TDE_PALM, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'tdeSplash', sfx: 'tdeSlap' },
      { f: 12, n: 2, box: [20, -150, 170, 150], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'tdeSplash', sfx: 'tdeWhirl' },
      { f: 18, n: 2, box: [20, -150, 170, 150], dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'tdeSplash', sfx: 'tdeWhirl' },
      { f: 33, n: 4, box: [10, -190, 200, 190], dmg: 62, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'tdeHuge', sfx: 'tdeSplashBig', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeWellFx'], [27, 'tdeGather'], [33, 'tdeWellSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 70, 720);
      tdeGrip(M, F, O, f, 4, 32, { joint: 'hF', dx: 40, k: 0.36, ground: true });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Gota Atrás', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'tdeDropTop'], [2, { p: 'tdeCrouch', gh: 0.2 }, 'o'], [4, { p: 'tdeTuck', gh: 0.6 }, 'o'], [7, { p: 'tdeUp2', gh: 0.8 }, 'snap'], [11, { p: 'tdeUp2', gh: 0.3 }], [20, { p: 'tdeFall', gh: 0 }, 'sine'], [30, 'tdeFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: TDE_WHIP, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'tdeSplash', sfx: 'tdeSlap' }],
    ev: [[3, 'tdeSkimFx']],
  },
  // coluna que lança: a coluna sobe sob o oponente e leva os dois; ela bate de cada lado e abre as duas mãos: a coluna explode
  LCU: {
    name: 'Coluna que Lança', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'tdeUp2'], [1, { p: 'tdeColOn', pl: 20 }, 'o'], [3, { p: 'tdeColOn', gh: 0.7 }, 'snap'], [7, 'tdeColOn'],
      [9, { p: 'tdeColA', gh: 0.7 }, 'snap'], [12, 'tdeColA'], [14, { p: 'tdeColB', gh: 0.7 }, 'snap'], [18, 'tdeColB'],
      [20, { p: 'tdeColW', gh: 0.2 }, 'o'], [23, { p: 'tdeColGo', gh: 1 }, 'snap'], [28, 'tdeColGo'], [36, { p: 'tdeFall', gh: 0 }, 'o'], [51, 'tdeFall', 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -420, 30], [28, 1000, 40]],
    hits: [
      { f: 3, n: 3, seg: TDE_WHIP, pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'tdeSplash', sfx: 'tdeSpout' },
      { f: 9, n: 2, seg: [TDE_PALM, TDE_BACK], pad: 24, dmg: 20, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'tdeSlap', sfx: 'tdeSlap' },
      { f: 14, n: 2, seg: [TDE_PALM, TDE_BACK], pad: 24, dmg: 22, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'tdeSlap', sfx: 'tdeSlap' },
      { f: 23, n: 4, seg: [TDE_PALM, TDE_BACK], pad: 30, dmg: 60, stun: 40, kb: [160, -1150], akb: [160, -1150], stop: 10, h: 'mid', fx: 'tdeHuge', sfx: 'tdeGeyser', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeColumnFx'], [23, 'tdeColumnBurst']],
    script(M, F, O, f) { tdeGrip(M, F, O, f, 4, 22, { joint: 'hF', dy: 40, dx: 24, k: 0.42 }); },
    cancel: ['X'], cw: [24, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Fio que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'tdeEbbHop'], [3, { p: 'tdeEbb2W', gh: 0.2 }, 'o'], [8, { p: 'tdeEbb2', gh: 0.8 }, 'snap'], [11, { p: 'tdeEbb2', gh: 0.3 }], [16, { p: 'tdeReel', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: TDE_WHIP, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'tdeWhipHit', sfx: 'tdeWhip' }],
    ev: [[8, 'tdeWhipCrack']],
  },
  // parede que atravessa: a parede d'água sobe entre os dois; ela passa por dentro, sai do outro lado e empurra a água com ele
  LCB: {
    name: 'Parede que Atravessa', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'tdeReel'], [1, { p: 'tdeEbbW', gh: 0.2 }, 'o'], [3, { p: 'tdeWallCall', gh: 0.7 }, 'snap'], [6, { p: 'tdeWallDuck' }, 'o'], [9, { p: 'tdeWallPass' }, 'o'], [14, { p: 'tdeWallPass' }],
      [16, { p: 'tdeWallOut', vis: 1, gh: 0.5 }, 'o'], [19, { p: 'tdeElbow', gh: 0.9 }, 'snap'], [23, 'tdeElbow'],
      [27, { p: 'tdeWallShoveW', gh: 0.2 }, 'o'], [30, { p: 'tdeWallShoveW', hip: [-16, -72] }], [32, { p: 'tdeWallShove', gh: 1 }, 'snap'], [38, 'tdeWallShove'], [46, { p: 'tdeVagaEnd', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      if (f === 14) { crossUp(M, F, O, 72); emit(M, 'mvfx', F, { name: 'tdeWallOut', o: {}, mv: 'LCB' }); }
      if (F.hitMask & 1) O.vx = 0;
    },
    hits: [
      { f: 3, n: 3, seg: TDE_PALM, pad: 22, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'tdeSplash', sfx: 'tdeSlap' },
      { f: 19, n: 3, seg: TDE_PALM, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 32, n: 4, seg: TDE_WHIP, pad: 28, dmg: 70, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'tdeHuge', sfx: 'tdeSplashBig', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeWallRise'], [27, 'tdeGather'], [32, 'tdeWallShove']],
    cancel: ['X'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Sola Molhada', s: 7, a: 4, r: 17,
    anim: [[0, 'tdeKick'], [3, { p: 'tdeKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'tdeSwitch', gh: 0.7 }, 'snap'], [11, { p: 'tdeSwitch', gh: 0.3 }], [18, { p: 'tdeKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: TDE_HEEL, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' }],
  },
  // redemoinho: a água sobe em espiral e gira o oponente no eixo; a cada volta, um chute; no fim ele é cuspido
  KC: {
    name: 'Redemoinho', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'tdeSwitch'], [1, { p: 'tdeKickW', gh: 0.2 }, 'o'], [3, { p: 'tdeSpinKickA', gh: 0.7 }, 'snap'], [5, { p: 'tdeCrane', gh: 0.2 }, 'o'],
      [8, { p: 'tdeSpinKickB', gh: 0.7 }, 'snap'], [10, { p: 'tdeCrane' }, 'o'],
      [13, { p: 'tdeSpinKickC', gh: 0.7 }, 'snap'], [18, 'tdeSpinKickC'], [20, { p: 'tdeCrane' }, 'o'], [23, { p: 'tdeSpinKickD', gh: 0.8 }, 'snap'], [25, 'tdeSpinKickD'],
      [29, { p: 'tdeExpelW', gh: 0.2 }, 'o'], [31, { p: 'tdeExpelW', hip: [-14, -84] }], [33, { p: 'tdeExpel', gh: 1 }, 'snap'], [38, 'tdeExpel'], [46, { p: 'tdeCrane', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, seg: TDE_LEG, pad: 22, dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'low', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 8, n: 2, seg: TDE_HEEL, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 13, n: 3, seg: TDE_LEG_HIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'tdeSplash', sfx: 'tdeWhirl' },
      { f: 23, n: 2, seg: TDE_HEEL, pad: 26, dmg: 26, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 33, n: 4, seg: TDE_LEG_HIP, pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'tdeHuge', sfx: 'tdeSplashBig', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeWhirlFx'], [33, 'tdeWhirlOut']],
    script(M, F, O, f) {
      if (f >= 13 && f <= 32 && (F.hitMask & 1) && O.st === 'hitstun' && O.y >= -2) {
        O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'tdeSpun') playAnim(O, 'tdeSpun');
      }
    },
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Canela Dupla', s: 7, a: 5, r: 18,
    anim: [[0, 'tdeSide'], [3, { p: 'tdeFly2W', gh: 0.3 }, 'o'], [7, { p: 'tdeFly2', gh: 0.8 }, 'snap'], [12, { p: 'tdeFly2', gh: 0.3 }], [19, { p: 'tdeLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [TDE_LEG, TDE_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' }],
    ev: [[3, 'tdeSkimFx']],
  },
  // surfe na crista: uma onda pequena nasce sob os pés dela e leva tudo; a voadora sai quando a onda quebra
  KCF: {
    name: 'Surfe na Crista', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'tdeFly2'], [1, { p: 'tdeSurfOn', gh: 0.2 }, 'o'], [3, { p: 'tdeSurfKick', gh: 0.7 }, 'snap'], [6, { p: 'tdeSurfOn', gh: 0.2 }, 'o'],
      [9, { p: 'tdeSurfKnee', gh: 0.7 }, 'snap'], [12, 'tdeSurfKnee'], [14, { p: 'tdeSurfOn', gh: 0.2 }, 'o'], [17, { p: 'tdeSurfPush', gh: 0.7 }, 'snap'],
      [21, { p: 'tdeSurfCrouch', gh: 0.2 }, 'o'], [25, { p: 'tdeSurfCrouch', hip: [2, -64] }], [28, { p: 'tdeSurfFly', gh: 1 }, 'snap'], [34, { p: 'tdeSurfFly', gh: 0.4 }], [42, { p: 'tdeSurfLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 280], [14, 120], [17, 240], [20, 60], [25, 0], [27, 980], [33, 600], [37, 0]],
    impulse: [[27, -480]],
    hits: [
      { f: 3, n: 2, seg: TDE_LEG_HIP, pad: 22, dmg: 22, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 9, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 17, n: 2, seg: TDE_PALM, pad: 24, dmg: 22, stun: 26, bstun: 10, kb: [240, 0], stop: 4, h: 'mid', fx: 'tdeSplash', sfx: 'tdeSlap' },
      { f: 28, n: 4, seg: [TDE_LEG, TDE_HEEL], pad: 26, dmg: 68, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'tdeHuge', sfx: 'tdeSplashBig', big: 2, spill: 10 },
    ],
    ev: [[1, 'tdeSurfFx'], [28, 'tdeSurfBreak']],
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Pé na Lama', s: 5, a: 4, r: 17,
    anim: [[0, 'tdeSweep'], [2, { p: 'tdeScoopW', gh: 0.2 }, 'o'], [5, { p: 'tdeScoop', gh: 0.8 }, 'snap'], [9, { p: 'tdeScoop', gh: 0.3 }], [16, { p: 'tdeScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: TDE_LEG, pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'tdeKick', sfx: 'tdeKick' }],
  },
  // correnteza: o chão vira rio sob o oponente e leva as canelas dele; duas varridas, e o calcanhar de cima crava na água
  KCD: {
    name: 'Correnteza', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'tdeScoop'], [1, { p: 'tdeSweepW', gh: 0.2 }, 'o'], [3, { p: 'tdeRiverOn', gh: 0.8 }, 'snap'], [8, 'tdeRiverOn'],
      [11, { p: 'tdeCrane' }, 'o'], [13, { p: 'tdeRiverA', gh: 0.7 }, 'snap'], [16, { p: 'tdeSweepW' }, 'o'], [19, { p: 'tdeRiverB', gh: 0.7 }, 'snap'],
      [23, { p: 'tdeCrane', gh: 0.2 }, 'o'], [27, { p: 'tdeAxeUp', gh: 0.4 }, 'o'], [29, { p: 'tdeAxeUp', hip: [-4, -94] }], [31, { p: 'tdeAxeDown', gh: 1 }, 'snap'], [37, 'tdeAxeDown'], [47, { p: 'tdeCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [11, 80], [14, 0]],
    hits: [
      { f: 3, n: 4, box: [10, -190, 170, 190], dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'tdeSplash', sfx: 'tdeStream' },
      { f: 13, n: 2, seg: TDE_LEG, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 19, n: 2, seg: TDE_HEEL, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 31, n: 4, seg: TDE_LEG, pad: 28, dmg: 64, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'tdeHuge', sfx: 'tdeSplashBig', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeStreamFx'], [31, 'tdeFloorSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      tdeGrip(M, F, O, f, 4, 30, { joint: 'hF', dx: 44, k: 0.34, ground: true });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Repuxo', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'tdeChinTop'], [2, { p: 'tdeTuck', gh: 0.3 }, 'o'], [6, { p: 'tdeAirUp', gh: 0.8 }, 'snap'], [10, { p: 'tdeAirUp', gh: 0.3 }], [18, { p: 'tdeFall', gh: 0 }, 'o'], [28, 'tdeFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: TDE_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' }],
    ev: [[2, 'tdeRiseArc']],
  },
  // cachoeira ao contrário: a água cai para cima e leva os dois; dois chutes dentro dela, e no topo ela solta tudo de uma vez
  KCU: {
    name: 'Cachoeira ao Contrário', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'tdeAirUp'], [1, { p: 'tdeFallOn', hF: [34, -12] }, 'o'], [3, { p: 'tdeFallOn', gh: 0.7 }, 'snap'], [8, 'tdeFallOn'],
      [10, { p: 'tdeFallA', gh: 0.7 }, 'snap'], [14, 'tdeFallOn', 'o'], [17, { p: 'tdeFallB', gh: 0.7 }, 'snap'], [21, { p: 'tdeFallOn', gh: 0.2 }, 'o'],
      [25, { p: 'tdeFallAxeW', gh: 0.4 }, 'o'], [28, { p: 'tdeFallAxeW', hip: [0, -96] }], [30, { p: 'tdeFallAxe', gh: 1 }, 'snap'], [36, 'tdeFallAxe'], [44, { p: 'tdeFall', gh: 0 }, 'o'], [52, 'tdeFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: TDE_WHIP, pad: 30, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'tdeSplash', sfx: 'tdeSpout' },
      { f: 10, n: 2, seg: TDE_LEG, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 17, n: 2, seg: TDE_HEEL, pad: 26, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 30, n: 4, seg: TDE_LEG, pad: 28, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'tdeHuge', sfx: 'tdeSplashBig', big: 2, spill: 10 },
    ],
    ev: [[3, 'tdeUpfallFx'], [30, 'tdeFallDrop']],
    script(M, F, O, f) { tdeGrip(M, F, O, f, 4, 29, { joint: 'hF', dy: 62, dx: 26, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar de Espuma', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'tdeChamber', turn: 2.5 }, 'i2'], [8, { p: 'tdeHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'tdeHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: TDE_HEEL, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' }],
  },
  // bolha presa: o chute baixo fecha a bolha em volta dele; ela escorrega por baixo, chuta a bolha do outro lado e estoura com o coice
  KCB: {
    name: 'Bolha Presa', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'tdeSlideW', gh: 0.2 }, 'o'], [5, { p: 'tdeSlide', gh: 0.9 }, 'snap'], [12, { p: 'tdeSlide', gh: 0.6 }],
      [15, { p: 'tdeSlideUp', gh: 0.3 }, 'o'], [18, { p: 'tdeBubbleKick', gh: 0.8 }, 'snap'], [21, 'tdeCrane', 'o'],
      [25, { p: 'tdeChamber', turn: 0.5 }, 'i2'], [31, { p: 'tdeBackKick', turn: 1, gh: 1 }, 'snap'], [36, { p: 'tdeBackKick', turn: 1.15, gh: 0.3 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      tdePassThrough(M, F, O, f, 4, 8, 78);
      if (f === 14) tdeFaceOpp(F, O);
      if (f >= 6 && f <= 30 && (F.hitMask & 1) && TDE_HELD_ST.has(O.st) && O.hp > 0) {
        if (O.st === 'hitstun' || O.y > -44) { setState(O, 'juggle'); O.stunT = 12; }
        O.y = lerp(O.y, -44, 0.3); O.vx = 0; O.vy = 0; O.grav = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'tdeCurled') playAnim(O, 'tdeCurled');
      }
    },
    hits: [
      { f: 5, n: 4, seg: TDE_LEG_HIP, pad: 24, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'tdeSplash', sfx: 'tdeBubble' },
      { f: 18, n: 3, seg: TDE_LEG_HIP, pad: 28, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'tdeKick', sfx: 'tdeKick' },
      { f: 31, n: 4, seg: TDE_HEEL_HIP, pad: 30, dmg: 74, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'tdeHuge', sfx: 'tdeBubblePop', big: 2, spill: 10 },
    ],
    ev: [[5, 'tdeBubbleFx'], [31, 'tdeBubbleBurst']],
    cancel: ['X'], cw: [32, 48],
  },
});
