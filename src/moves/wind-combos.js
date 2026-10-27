// Monge do Vento — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// Leve: o bastão gira na mão e estoca de novo deslizando (→), varre rente ao chão e crava o oponente
// (↓), salta no vento atrás do lançado e vira hélice no ar (↑), fisga com a ponta e passa por cima
// num redemoinho (←). Chute: garça — chutes trocados, voadoras, pá que levanta, machado do alto.
'use strict';

Object.assign(CHAR_DEFS.wind.poses, {
  // ar: estocada para cima, hélice sobre a cabeça e martelo que crava para baixo
  wpAirThrustUp: { hip: [0, -88], ln: -4, hd: -12, hF: [48, -34], fF: [24, -40], fB: [-12, -18], spear: 1, sa: -50, sg: 100, sb: 40, sbw: 1 },
  wpHeli: { hip: [0, -88], ln: 4, hd: -10, hF: [14, -54], fF: [24, -40], fB: [-12, -26], spear: 1, sg: 95, sb: 40, sbw: 0 },
  wpHeliLow: { hip: [0, -60], ln: 18, hd: -4, hF: [20, -30], fF: [40, 0], fB: [-36, 0], spear: 1, sg: 95, sb: 40, sbw: 0 },
  wpAirSmash: { hip: [0, -88], ln: 30, hd: 16, hF: [50, 30], fF: [10, -40], fB: [-20, -26], spear: 1, sa: 40, sg: 100, sb: 40, sbw: 1, glow: 0.8 },
  // fisgar e puxar
  wpHook: { hip: [10, -76], ln: 12, hd: -4, hF: [70, -8], fF: [50, 0], fB: [-44, 0], spear: 1, sg: 80, sb: 24, sbw: 1 },
  wpPullBack: { hip: [-12, -76], ln: -8, hd: 4, hF: [10, 16], fF: [36, 0], fB: [-46, 0], spear: 1, sg: 140, sb: 70, sbw: 1 },
  // chutes de garça
  wpSwitchKick: { hip: [8, -86], ln: -26, hd: 10, hF: [6, 16], fF: [10, 0], fB: [96, -74], spear: 1, sa: -110, sg: 104, sb: 40, sbw: 1 },
  wpRoundKick: { hip: [6, -86], ln: -24, hd: 8, hF: [4, 10], fF: [94, -96], fB: [-10, 0], spear: 1, sa: -110, sg: 104, sb: 40, sbw: 1 },
  wpTornadoKick: { hip: [10, -104], ln: -30, hd: 10, hF: [10, -20], fF: [104, -88], fB: [40, -40], spear: 1, sa: -150, sg: 100, sb: 40, sbw: 1, glow: 0.8 },
  wpFlyKick: { hip: [16, -110], ln: -40, hd: 14, hF: [-6, 4], fF: [112, -96], fB: [84, -84], spear: 1, sa: -150, sg: 110, sb: 40, sbw: 1 },
  wpScoopKick: { hip: [6, -60], ln: 20, hd: -12, hF: [36, 26], fF: [80, -58], fB: [-42, 0], spear: 1, sa: 30, sg: 100, sb: 40, sbw: 1 },
  wpAxeUp: { hip: [6, -92], ln: -18, hd: -8, hF: [20, -50], fF: [56, -178], fB: [-10, -30], spear: 1, sa: -60, sg: 100, sb: 40, sbw: 1 },
  wpAxeDown: { hip: [12, -86], ln: 22, hd: 10, hF: [16, -30], fF: [84, -28], fB: [-14, -36], spear: 1, sa: -40, sg: 100, sb: 40, sbw: 1, glow: 0.8 },
  wpAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [12, -40], fF: [52, -156], fB: [-8, -40], spear: 1, sa: -150, sg: 100, sb: 40, sbw: 1 },
  wpScissorA: { hip: [0, -88], ln: -20, hd: -8, hF: [14, -58], fF: [80, -132], fB: [-24, -30], spear: 1, sg: 95, sb: 40, sbw: 0 },
  wpScissorB: { hip: [0, -88], ln: -24, hd: -8, hF: [14, -58], fF: [-10, -40], fB: [76, -140], spear: 1, sg: 95, sb: 40, sbw: 0 },
  wpDoubleUp: { hip: [0, -84], ln: -40, hd: -16, hF: [10, -60], fF: [84, -160], fB: [68, -150], spear: 1, sg: 95, sb: 40, sbw: 0, glow: 0.8 },
  wpHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [10, 16], fF: [22, 0], fB: [-106, -96], spear: 1, sa: -110, sg: 100, sb: 40, sbw: 1 },
  // do alto: o bambu apontado para baixo / os dois pés pisando para baixo
  wpDownStab: { hip: [0, -88], ln: 10, hd: 20, hF: [10, 40], fF: [20, -50], fB: [-20, -40], spear: 1, sa: 90, sg: 60, sb: 20, sbw: 1, glow: 0.8 },
  wpStompDown: { hip: [0, -88], ln: 6, hd: 12, hF: [20, -40], fF: [16, 10], fB: [-12, 4], spear: 1, sa: -120, sg: 100, sb: 40, sbw: 1 },
});

const WP_FEET = [WD_LEG, ['kB', 'fB']];
const WP_HEEL = ['kB', 'fB'];

// arco roteirizado por cima do oponente (quadros f0..f0+n-1, altura h): aterrissa do outro lado, a
// `gap` dele, e vira para ele; encurralado na parede, volta do mesmo lado
function windVault(M, F, O, f, f0, n, h, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = ARENA.half - ARENA.wallPad;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.windArc = { x0: F.x, x1 };
  }
  const V = F.windArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (lerp(V.x0, V.x1, Ease.sine(u)) - F.x) / DT;
  F.vy = (-h * 4 * u * (1 - u) - F.y) / DT - g * DT;
  if (f === f0 + n - 1) { F.face = sgn(O.x - V.x1) || F.face; F.windArc = null; }
}

Object.assign(MOVES.wind, {
  // ---------- leve → : avanço ----------
  // o bastão dá uma volta na mão enquanto desliza e estoca de novo
  LF2: {
    name: 'Passo Giratório', s: 6, a: 3, r: 15,
    anim: [[0, 'wpGlide'], [2, { p: 'wpTwirl', sa: 120, gh: 0.3 }, 'o'], [4, { p: 'wpTwirl', sa: 260, gh: 0.4 }], [6, { p: 'wpGlide', hF: [80, -6], sa: 356, gh: 0.8 }, 'snap'], [9, { p: 'wpGlide', sa: 356, gh: 0.3 }], [16, { p: 'wpGlide', hip: [12, -70], sa: 356, gh: 0 }, 'o'], [24, { p: 'ready', sa: 335 }, 'sine']],
    vel: [[0, 0], [2, 640], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: WD_LINE, pad: 15, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'L' }],
    ev: [[2, 'gustTrail']],
  },
  // quatro estocadas andando e a estocada de rajada que arremessa na horizontal
  LCF: {
    name: 'Vendaval de Estocadas', s: 4, a: 27, r: 19, multi: true,
    anim: [
      [0, 'wpGlide'], [2, { p: 'wThrustW', gh: 0.2 }, 'o'], [4, { p: 'wThrust', gh: 0.7 }, 'snap'],
      [6, { p: 'wThrustW', gh: 0.2 }, 'o'], [8, { p: 'wThrust', hF: [66, -16], sa: -14, gh: 0.7 }, 'snap'],
      [10, { p: 'wpLowW', gh: 0.2 }, 'o'], [12, { p: 'wpLowThrust', gh: 0.7 }, 'snap'],
      [14, { p: 'wThrustW', gh: 0.2 }, 'o'], [16, { p: 'wThrust', gh: 0.7 }, 'snap'],
      [19, { p: 'wpTwirl', sa: 160, glow: 1, gh: 0.3 }, 'o'], [22, { p: 'wLungeW', sa: 356, glow: 1, gh: 0 }, 'o'],
      [25, { p: 'wLunge', sa: 358, gh: 1, glow: 1 }, 'snap'], [31, { p: 'wLunge', sa: 358, gh: 0.6 }], [37, { p: 'wLunge', hip: [20, -62], sa: 358, gh: 0 }, 'o'], [50, { p: 'ready', sa: 335 }, 'sine'],
    ],
    vel: [[0, 0], [2, 240], [17, 220], [19, 0], [23, 0], [24, 1100], [29, 700], [32, 100], [34, 0]],
    hits: [
      { f: 4, n: 2, seg: WD_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L' },
      { f: 8, n: 2, seg: WD_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'high', fx: 'wind', sfx: 'L' },
      { f: 12, n: 2, seg: WD_LINE, pad: 16, dmg: 17, stun: 16, bstun: 9, kb: [110, 0], stop: 3, h: 'low', fx: 'wind', sfx: 'L' },
      { f: 16, n: 2, seg: WD_LINE, pad: 16, dmg: 17, stun: 24, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L' },
      { f: 25, n: 6, seg: WD_LINE, pad: 18, dmg: 56, stun: 34, bstun: 16, kb: [1050, -220], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'windHuge', sfx: 'H', big: 2 },
    ],
    ev: [[19, 'twister'], [23, 'gustTrail']],
    cancel: ['X'], cw: [26, 40],
  },

  // ---------- leve ↓ : rasteira ----------
  // o bastão volta varrendo rente ao chão
  LD2: {
    name: 'Varrida Rasteira', s: 6, a: 3, r: 15,
    anim: [[0, 'wpLowThrust'], [3, { p: 'wpLowW', sa: 150, gh: 0.2 }, 'o'], [6, { p: 'wpLowSweep', sa: 8, gh: 0.8 }, 'snap'], [9, { p: 'wpLowSweep', sa: 0, gh: 0.3 }], [16, { p: 'wpLowW', sa: 14, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: WD_STAFF, pad: 15, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'wind', sfx: 'slash' }],
  },
  // estocada baixa, varrida que levanta, bambu subindo e o martelo que crava no chão (quica)
  LCD: {
    name: 'Raízes do Vento', s: 4, a: 26, r: 22, multi: true,
    anim: [
      [0, 'wpLowSweep'], [2, { p: 'wpLowW', gh: 0.2 }, 'o'], [4, { p: 'wpLowThrust', gh: 0.7 }, 'snap'],
      [7, { p: 'wpLowW', sa: 150 }, 'o'], [9, { p: 'wpLowSweep', sa: 6, gh: 0.8 }, 'snap'],
      [12, { p: 'wpRiseLow', sa: 30 }, 'o'], [15, { p: 'wpRiseMid', sa: -30, gh: 0.7 }, 'snap'],
      [19, { p: 'wOverW', hip: [-4, -90], sa: -150, glow: 1, gh: 0.2 }, 'o'], [23, { p: 'wOverW', hip: [0, -96], sa: -150, glow: 1 }],
      [26, { p: 'wOver', sa: 26, gh: 0.9, glow: 1 }, 'snap'], [34, { p: 'wOver', sa: 26, gh: 0 }], [40, { p: 'wOver', hip: [10, -60], sa: 26 }], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [16, 160], [18, 0], [24, 0], [26, 220], [28, 0]],
    impulse: [[19, -380]],
    hits: [
      { f: 4, n: 2, seg: WD_LINE, pad: 15, dmg: 20, stun: 18, bstun: 9, kb: [70, 0], stop: 3, h: 'low', fx: 'wind', sfx: 'L' },
      { f: 9, n: 3, seg: WD_STAFF, pad: 16, dmg: 22, stun: 24, bstun: 10, kb: [50, -440], akb: [50, -420], stop: 4, h: 'low', fx: 'wind', sfx: 'slash' },
      { f: 15, n: 3, seg: ['eF', 'hF', 'tip'], pad: 18, dmg: 20, stun: 26, bstun: 10, kb: [40, -600], akb: [40, -600], stop: 4, h: 'mid', fx: 'wind', sfx: 'L' },
      { f: 26, n: 4, seg: WD_STAFF, pad: 20, dmg: 52, stun: 34, bstun: 16, kb: [120, 950], akb: [120, 950], kd: true, gb: true, stop: 10, h: 'high', fx: 'windHuge', sfx: 'H', big: 2 },
    ],
    ev: [[12, 'twister'], [26, 'boSlam']],
    cancel: ['X'], cw: [27, 40],
  },

  // ---------- leve ↑ : lançador ----------
  // salta no vento atrás do lançado e estoca para cima
  LU2: {
    name: 'Salto do Vento', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'wpRiseHigh'], [2, { p: 'wCrouch', sa: -60, gh: 0.2 }, 'o'], [4, { p: 'wpAirThrustUp', gh: 0.6 }, 'o'], [7, { p: 'wpAirThrustUp', hF: [52, -30], sa: -48, gh: 0.8 }, 'snap'], [11, { p: 'wpAirThrustUp', gh: 0.3 }], [20, { p: 'wFall', gh: 0 }, 'sine'], [30, 'wFall']],
    // salto curto atrás do lançado; no ar o vento leva o monge até ele (golpe de chão sofre atrito)
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: ['eF', 'hF', 'tip'], pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'wind', sfx: 'L' }],
    ev: [[3, 'windStep']],
  },
  // no ar o bambu vira hélice (três golpes subindo junto) e desce o martelo que crava o oponente (quica)
  LCU: {
    name: 'Ciclone do Bambu', s: 3, a: 24, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'wpAirThrustUp'], [2, { p: 'wpHeli', sa: 0, gh: 0.4 }, 'o'],
      [5, { sa: 180 }, 'l'], [9, { sa: 360, fF: [30, -40] }, 'l'], [13, { sa: 540 }, 'l'], [17, { sa: 720 }, 'l'],
      [19, { p: 'wOverW', sa: 570, hip: [0, -96], glow: 1, gh: 0.2 }, 'o'], [21, { p: 'wpAirSmash', sa: 760, gh: 1, rot: 12 }, 'snap'],
      [27, { p: 'wpAirSmash', sa: 760, gh: 0.6, rot: 20 }], [43, { p: 'wFall', sa: 706, rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -760, 60], [21, 1300, 100]],
    hits: [
      { f: 5, n: 2, seg: WD_STAFF, pad: 16, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'wind', sfx: 'slash' },
      { f: 9, n: 2, seg: WD_STAFF, pad: 16, dmg: 20, stun: 26, kb: [30, -420], akb: [30, -460], stop: 3, h: 'mid', fx: 'wind', sfx: 'slash' },
      { f: 13, n: 2, seg: WD_STAFF, pad: 16, dmg: 20, stun: 28, kb: [30, -420], akb: [30, -420], stop: 3, h: 'mid', fx: 'wind', sfx: 'slash' },
      { f: 21, n: 6, seg: WD_STAFF, pad: 20, dmg: 58, stun: 34, kb: [140, 1000], akb: [140, 1050], gb: true, stop: 10, h: 'high', fx: 'windHuge', sfx: 'H', big: 2 },
    ],
    ev: [[2, 'twister'], [21, 'gustTrail']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'boSlam', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- leve ← : contra-giro ----------
  // gira o corpo, fisga o oponente com a ponta do bambu e puxa de volta
  LB2: {
    name: 'Gancho do Bambu', s: 8, a: 4, r: 17,
    anim: [[0, 'wpSnapDown'], [2, { p: 'wpTwirl', turn: 0.15, sa: -40 }, 'o'], [5, { p: 'wSpinB', turn: 0.85, sa: 160, gh: 0.6 }, 'i2'], [8, { p: 'wpHook', turn: 2, sa: 354, gh: 0.8 }, 'o'], [11, { p: 'wpHook', turn: 2, sa: 360, gh: 0.3 }], [15, { p: 'wpPullBack', turn: 2, sa: 362, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, sa: 335, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 320], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: WD_LINE, pad: 18, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'wind', sfx: 'slash' }],
    ev: [[3, 'gustTrail']],
  },
  // sobe num redemoinho com o bambu girando como hélice, passa por cima, crava pelas costas e,
  // do outro lado, a rajada arremessa o oponente para o lado oposto
  LCB: {
    name: 'Vento Cruzado', s: 3, a: 31, r: 14, multi: true,
    anim: [
      [0, { p: 'wpPullBack', sa: 2 }], [3, { p: 'wpHeliLow', sa: 0, gh: 0.5 }, 'snap'], [6, { p: 'wpHeli', sa: 240, gh: 0.4 }, 'o'],
      [10, { p: 'wpHeli', sa: 400, fF: [10, -50], fB: [-20, -40] }],
      // no alto, bem em cima do oponente: o bambu desce apontado para baixo
      [13, { p: 'wpDownStab', sa: 450, gh: 1 }, 'snap'], [16, { p: 'wpDownStab', sa: 450, gh: 0.5 }],
      [20, { p: 'wTuck', sa: 520, gh: 0.2 }, 'o'], [22, { p: 'wLand', sa: 394, gh: 0 }, 'o'],
      [25, { p: 'wSwingW', sa: 560, glow: 1, gh: 0.2 }, 'o'], [28, { p: 'wSwing', sa: 734, gh: 1 }, 'snap'],
      [34, { p: 'wSwing', sa: 734, gh: 0.5 }], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [24, 0], [26, 200], [30, 0]],
    noPush: [4, 22],
    script(M, F, O, f) { windVault(M, F, O, f, 6, 16, 180, 92); },
    hits: [
      { f: 3, n: 2, seg: WD_STAFF, pad: 16, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'slash' },
      { f: 13, n: 4, seg: WD_STAFF, pad: 18, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -300], stop: 4, h: 'high', fx: 'windBig', sfx: 'H' },
      { f: 28, n: 4, seg: WD_STAFF, pad: 18, dmg: 62, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'windHuge', sfx: 'H', big: 2 },
    ],
    ev: [[3, 'twister'], [26, 'gustTrail']],
    cancel: ['X'], cw: [29, 42],
  },

  // ---------- chute parado ----------
  // troca a perna e solta o chute com a de trás, entrando
  K2: {
    name: 'Garça Dupla', s: 7, a: 4, r: 17,
    anim: [[0, 'wKick'], [3, { p: 'wKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'wpSwitchKick', gh: 0.7 }, 'snap'], [11, { p: 'wpSwitchKick', gh: 0.3 }], [18, { p: 'wKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: WP_HEEL, pad: 20, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'wind', sfx: 'K' }],
  },
  // três chutes girando com o bambu de pé e o tornado que arremessa (quica na parede)
  KC: {
    name: 'Tornado de Bambu', s: 4, a: 28, r: 20, multi: true,
    anim: [
      [0, 'wpSwitchKick'], [3, { p: 'kickChamber', turn: 0 }, 'o'], [6, { p: 'wpRoundKick', turn: 0, gh: 0.7 }, 'snap'], [9, { p: 'kickChamber', turn: 0.5, gh: 0.3 }, 'i2'],
      [12, { p: 'wpBackKick', turn: 1, gh: 0.7 }, 'snap'], [15, { p: 'kickChamber', turn: 1.5 }, 'i2'], [18, { p: 'wpRoundKick', turn: 2, gh: 0.7 }, 'snap'],
      [22, { p: 'wTuck', turn: 2.7, hip: [0, -110], glow: 1 }, 'o'], [26, { p: 'wpTornadoKick', turn: 4, gh: 1 }, 'snap'], [32, { p: 'wpTornadoKick', turn: 4, gh: 0.4 }],
      [40, { p: 'wLand', turn: 4 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    vel: [[0, 0], [2, 380], [8, 200], [20, 120], [22, 0], [25, 260], [30, 0]],
    impulse: [[22, -520]],
    hits: [
      { f: 6, n: 3, seg: WD_LEG, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 12, n: 3, seg: WP_HEEL, pad: 20, dmg: 25, stun: 22, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 18, n: 3, seg: WD_LEG, pad: 20, dmg: 25, stun: 26, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 26, n: 5, seg: WP_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [900, -560], akb: [900, -560], wb: true, stop: 10, h: 'mid', fx: 'windHuge', sfx: 'K', big: 2 },
    ],
    ev: [[22, 'twister']],
    cancel: ['X'], cw: [27, 44],
  },

  // ---------- chute → : avanço ----------
  // segunda voadora, correndo atrás de quem foi empurrado
  KF2: {
    name: 'Voo da Garça', s: 7, a: 5, r: 18,
    anim: [[0, 'wpSideKick'], [3, { p: 'wpCraneW', gh: 0.3 }, 'o'], [7, { p: 'wpFlyKick', gh: 0.8 }, 'snap'], [12, { p: 'wpFlyKick', gh: 0.3 }], [19, { p: 'wLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: WP_FEET, pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'wind', sfx: 'K' }],
    ev: [[3, 'gustTrail']],
  },
  // chute frontal, chute lateral, calcanhar girando e voadora de dois pés que arremessa
  KCF: {
    name: 'Rajada da Garça', s: 4, a: 30, r: 18, multi: true,
    anim: [
      [0, 'wpFlyKick'], [2, { p: 'wKickW', gh: 0.2 }, 'o'], [5, { p: 'wKick', gh: 0.7 }, 'snap'],
      [8, { p: 'wpCraneW', gh: 0.2 }, 'o'], [11, { p: 'wpSideKick', gh: 0.7 }, 'snap'],
      [14, { p: 'kickChamber', turn: 0.5, gh: 0.3 }, 'i2'], [17, { p: 'wpBackKick', turn: 1, gh: 0.8 }, 'snap'], [20, { p: 'ready', turn: 2, gh: 0.2 }, 'o'],
      [23, { p: 'wpCraneW', turn: 2, glow: 1 }, 'o'], [27, { p: 'wpFlyKick', turn: 2, glow: 1, gh: 1 }, 'snap'],
      [33, { p: 'wpFlyKick', turn: 2, gh: 0.6 }], [40, { p: 'wLand', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 300], [20, 260], [22, 0], [25, 0], [26, 1200], [31, 800], [34, 100], [37, 0]],
    impulse: [[26, -380]],
    hits: [
      { f: 5, n: 3, seg: WD_LEG, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 11, n: 3, seg: WD_LEG, pad: 20, dmg: 26, stun: 20, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 17, n: 3, seg: WP_HEEL, pad: 20, dmg: 26, stun: 26, bstun: 10, kb: [110, 0], stop: 4, h: 'high', fx: 'wind', sfx: 'K' },
      { f: 27, n: 6, seg: WP_FEET, pad: 22, dmg: 60, stun: 34, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'windHuge', sfx: 'K', big: 2 },
    ],
    ev: [[24, 'gustTrail']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↓ : rasteira ----------
  // agachado, o pé sobe como pá e levanta de novo quem a varredura derrubou
  KD2: {
    name: 'Folha Levantada', s: 5, a: 4, r: 17,
    anim: [[0, 'wSweep'], [2, { p: 'wSweepW', gh: 0.2 }, 'o'], [5, { p: 'wpScoopKick', gh: 0.8 }, 'snap'], [9, { p: 'wpScoopKick', gh: 0.3 }], [16, { p: 'wSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: WD_LEG, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'wind', sfx: 'K' }],
  },
  // três chutes baixos mantendo o oponente no ar e o machado de calcanhar que crava (quica)
  KCD: {
    name: 'Queda do Vento', s: 4, a: 26, r: 20, multi: true,
    anim: [
      [0, 'wpScoopKick'], [2, { p: 'wSweepW', gh: 0.2 }, 'o'], [4, { p: 'wpScoopKick', fF: [96, -54], gh: 0.8 }, 'snap'],
      [7, 'wSweepW', 'o'], [10, { p: 'wpScoopKick', fF: [92, -84], gh: 0.8 }, 'snap'],
      [13, 'wSweepW', 'o'], [16, { p: 'wpScoopKick', hip: [8, -70], fF: [80, -118], gh: 0.8 }, 'snap'],
      [19, 'wCrouch', 'o'], [22, { p: 'wpAxeUp', glow: 1, gh: 0.3 }, 'o'],
      [27, { p: 'wpAxeDown', glow: 1, gh: 1 }, 'snap'], [33, { p: 'wpAxeDown', gh: 0.5 }], [40, { p: 'wLand', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [17, 180], [19, 0], [21, 160], [27, 60], [30, 0]],
    impulse: [[21, -780]],
    hits: [
      { f: 4, n: 3, seg: WD_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -440], stop: 4, h: 'low', fx: 'wind', sfx: 'K' },
      { f: 10, n: 3, seg: WD_LEG, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [60, -420], akb: [50, -460], stop: 4, h: 'low', fx: 'wind', sfx: 'K' },
      { f: 16, n: 3, seg: WD_LEG, pad: 22, dmg: 24, stun: 28, bstun: 10, kb: [50, -520], akb: [40, -620], stop: 4, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 27, n: 6, seg: WD_LEG, pad: 24, dmg: 60, stun: 34, bstun: 16, kb: [120, 1000], akb: [120, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'windHuge', sfx: 'K', big: 2 },
    ],
    ev: [[22, 'twister'], [27, 'windStomp']],
    cancel: ['X'], cw: [28, 42],
  },

  // ---------- chute ↑ : lançador ----------
  // pisa no vento e sobe atrás do lançado com um chute para cima
  KU2: {
    name: 'Subida da Garça', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'wpCrescent'], [2, { p: 'wTuck', gh: 0.3 }, 'o'], [6, { p: 'wpAirKickUp', gh: 0.8 }, 'snap'], [10, { p: 'wpAirKickUp', gh: 0.3 }], [18, { p: 'wFall', gh: 0 }, 'o'], [28, 'wFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: WD_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'wind', sfx: 'K' }],
    ev: [[2, 'windStep']],
  },
  // o bambu gira sobre a cabeça e segura o voo: três chutes em tesoura e o chute duplo que lança alto
  KCU: {
    name: 'Dança Celeste', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'wpAirKickUp'], [2, { p: 'wpHeli', sa: 0, gh: 0.3 }, 'o'],
      [4, { p: 'wpScissorA', sa: 160, gh: 0.8 }, 'snap'], [7, { p: 'wpHeli', sa: 300 }, 'o'],
      [9, { p: 'wpScissorB', sa: 460, gh: 0.8 }, 'snap'], [12, { p: 'wpHeli', sa: 600 }, 'o'],
      [14, { p: 'wpScissorA', sa: 760, gh: 0.8 }, 'snap'], [17, { p: 'wTuck', sa: 860, glow: 1, gh: 0.2 }, 'o'],
      [22, { p: 'wpDoubleUp', sa: 900, gh: 1, rot: 4 }, 'snap'], [28, { p: 'wpDoubleUp', sa: 900, gh: 0.5, rot: -24 }],
      [45, { p: 'wFall', sa: 1066, rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[2, -700, 40], [12, -560, 20]],
    hits: [
      { f: 4, n: 3, seg: WP_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 9, n: 3, seg: WP_FEET, pad: 22, dmg: 24, stun: 26, kb: [30, -480], akb: [30, -500], stop: 3, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 14, n: 3, seg: WP_FEET, pad: 22, dmg: 24, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 22, n: 5, seg: WP_FEET, pad: 24, dmg: 58, stun: 36, kb: [260, -1200], akb: [260, -1200], stop: 10, h: 'mid', fx: 'windHuge', sfx: 'K', big: 2 },
    ],
    ev: [[2, 'twister'], [22, 'twister']],
    cancel: ['X'], cw: [23, 36],
  },

  // ---------- chute ← : contra-giro ----------
  // dispara girando e fisga o oponente com o calcanhar, trazendo-o de volta
  KB2: {
    name: 'Gancho de Calcanhar', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'wpBackKick', turn: 2 }], [3, { p: 'kickChamber', turn: 2.5, gh: 0.4 }, 'i2'], [6, { p: 'wpHookKick', turn: 3, gh: 0.9 }, 'snap'], [10, { p: 'wpHookKick', turn: 3.15, gh: 0.3 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }, 'sine']],
    vel: [[0, 0], [2, 960], [7, 360], [10, 0]],
    hits: [{ f: 6, n: 4, seg: WP_HEEL, pad: 22, dmg: 40, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 80, stop: 5, h: 'high', fx: 'wind', sfx: 'K' }],
    ev: [[2, 'gustTrail']],
  },
  // chute que prende, mortal por cima da cabeça dele (calcanhar no alto), coice do outro lado e o
  // tornado que arremessa para o lado oposto
  KCB: {
    name: 'Passo Cruzado do Vento', s: 3, a: 38, r: 14, multi: true,
    anim: [
      [0, 'wpHookKick'], [3, { p: 'wKick', gh: 0.7 }, 'snap'], [6, { p: 'wCrouch', gh: 0.2 }, 'o'],
      // sobe por cima, pisa com os dois pés na cabeça dele no ápice e só então dá o mortal para pousar
      [9, { p: 'wTuck', gh: 0.5 }, 'o'], [13, { p: 'wpStompDown', gh: 1 }, 'snap'], [16, { p: 'wpStompDown', gh: 0.4 }],
      [18, { p: 'wTuck', rot: 180 }, 'o'], [21, { p: 'wTuck', rot: 330 }], [23, { p: 'wLand', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'kickChamber', rot: 360, turn: 0.5 }, 'i2'], [27, { p: 'wpBackKick', rot: 360, turn: 1, gh: 0.8 }, 'snap'], [30, { p: 'ready', rot: 360, turn: 2 }, 'o'],
      [33, { p: 'wpCraneW', rot: 360, turn: 2, glow: 1 }, 'o'], [36, { p: 'wpTornadoKick', rot: 360, turn: 2, gh: 1 }, 'snap'],
      [42, { p: 'wpTornadoKick', rot: 360, turn: 2, gh: 0.4 }], [55, { p: 'ready', rot: 360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 140], [5, 0], [25, 0], [27, 100], [32, 0], [35, 900], [40, 300], [43, 0]],
    impulse: [[35, -380]],
    noPush: [6, 24],
    script(M, F, O, f) { windVault(M, F, O, f, 7, 15, 190, 86); },
    hits: [
      { f: 3, n: 3, seg: WD_LEG, pad: 20, dmg: 24, stun: 46, bstun: 12, kb: [0, 0], akb: [0, -560], stop: 4, h: 'mid', fx: 'wind', sfx: 'K' },
      { f: 13, n: 4, seg: WP_FEET, pad: 22, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -320], stop: 4, h: 'high', fx: 'wind', sfx: 'K' },
      { f: 27, n: 3, seg: WP_HEEL, pad: 22, dmg: 26, stun: 26, bstun: 10, kb: [120, 0], akb: [120, -520], stop: 4, h: 'high', fx: 'wind', sfx: 'K' },
      { f: 36, n: 5, seg: WP_FEET, pad: 22, dmg: 58, stun: 34, bstun: 16, kb: [1000, -240], akb: [1000, -260], wb: true, stop: 10, h: 'mid', fx: 'windHuge', sfx: 'K', big: 2 },
    ],
    ev: [[6, 'twister'], [13, 'windStomp'], [34, 'gustTrail']],
    cancel: ['X'], cw: [37, 50],
  },
});
