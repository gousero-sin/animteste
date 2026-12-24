// Holy — os dez combos fluidos. Em cada um uma roda diferente entra na coreografia, no espaço de verdade: o roteiro a
// carrega (bhPut) e ela passa por trás e pela frente dos dois.
// Leve: parado Colar de Ofanim (a pequena desce no pescoço do rival, aperta e o cospe longe); → Procissão (três cálamos com
// a média rolando ao lado · parede); ↓ Mó do Abismo (a grande deita e mói os dois tornozelos · derruba); ↑ Elevador do
// Trono (a média sobe com o rival dentro · lança); ← Passagem (o rival, preso no aro da grande, passa por cima dele e desce
// atrás · troca de lado).
// Chute: parado Serra dos Olhos (o chute gira a pequena e ela serra · empurra); → Biga (entra na média e atropela ·
// parede); ↓ Degrau Quebrado (a média despenca e prega · derruba); ↑ Roda-Gigante (o aro da grande leva o rival ao topo e o
// calcanhar o manda de volta · quica); ← Eclipse (some no próprio vão e sai do outro lado · troca de lado).
'use strict';

Object.assign(BH_DEF.poses, bhPoses({
  bhCollarW: { hip: [-4, -82], ln: 8, hd: 2, hF: [36, -44], hB: [30, -40], fF: [18, 0], fB: [-26, 0], aux: 3 },
  bhCollar: { hip: [2, -80], ln: 12, hd: 0, hF: [50, -6], hB: [44, 8], fF: [22, 0], fB: [-28, 0] },
  bhSpit: { hip: [14, -78], ln: 22, hd: -12, hF: [62, 0], hB: [56, 10], fF: [34, 0], fB: [-34, 0] },
  bhGrindW: { hip: [-4, -64], ln: 26, hd: -4, hF: [34, 26], hB: [26, 30], fF: [22, 0], fB: [-28, 0] },
  bhGrind: { hip: [4, -56], ln: 36, hd: -14, hF: [20, 44], hB: [44, 34], fF: [28, 0], fB: [-34, 0] },
  bhHoist: { hip: [0, -91], ln: -10, hd: -24, hF: [32, -52], hB: [18, -58], fF: [8, 0], fB: [-11, 0] },
  bhArcA: { hip: [-2, -86], ln: -6, hd: -14, hF: [46, -32], hB: [28, -40], fF: [18, 0], fB: [-22, 0] },
  bhArcB: { hip: [0, -90], ln: -14, hd: -30, hF: [4, -63], hB: [-14, -60], fF: [10, 0], fB: [-14, 0] },
  bhArcC: { hip: [2, -86], ln: -24, hd: -24, hF: [-40, -40], hB: [-48, -28], fF: [20, 0], fB: [-18, 0] },
  bhRide: { hip: [6, -92], ln: 26, hd: -14, hF: [44, 10], hB: [-40, 2], fF: [16, -14], fB: [-28, -16] },
  bhDropW: { hip: [-2, -88], ln: -8, hd: -10, hF: [38, -48], hB: [-20, 26], fF: [15, 0], fB: [-20, 0], aux: 3 },
  bhDrop: { hip: [6, -68], ln: 30, hd: -4, hF: [48, 34], hB: [-34, 14], fF: [28, 0], fB: [-32, 0], aux: 3 },
  bhHeelDn: { hip: [4, -96], ln: 16, hd: -6, hF: [32, -14], hB: [-36, -10], fF: [74, -58], fB: [-12, -34] },
  bhFold: { hip: [0, -84], ln: 30, hd: 30, hF: [16, 20], hB: [14, 26], fF: [8, -10], fB: [-8, -10] },
}));

const BH_CBOX = [0, -170, 152, 144], BH_CLOW = [0, -58, 162, 58], BH_CFIN = [-10, -180, 182, 160], BH_CHIGH = [-10, -290, 168, 260];
const bhCutH = (f, box, dmg, o) => Object.assign({ f, n: 3, box, dmg, stun: 30, bstun: 14, kb: [40, 0], stop: 6, h: 'mid', fx: 'bhQuill', sfx: 'bhQuill' }, o);
const bhEndH = (f, box, dmg, kb, o) => Object.assign({ f, n: 4, box, dmg, stun: 32, bstun: 18, kb, stop: 11, h: 'mid', fx: 'bhRim', sfx: 'bhRim', big: 2 }, o);
// a roda i num lugar relativo a ele: dx à frente, dy da altura dos pés, giro em graus (espelhado pelo rosto)
function bhBring(F, i, dx, dy, o) {
  const f = F.face;
  bhPut(F, i, { x: F.x + f * dx, y: F.y + dy, z: o.z || 0, s: o.s === undefined ? 1 : o.s, rx: bhD(o.rx || 0), ry: bhD(o.ry || 0) * f, rz: -bhD(o.rz || 0) * f, k: o.k || 0.4 });
}
const bhU = (f, a, b) => mgClamp((f - a) / (b - a), 0, 1);
const bhS3 = u => u * u * (3 - 2 * u);

Object.assign(MOVES.holy, {
  LC: {
    name: 'Colar de Ofanim', multi: true, s: 6, a: 30, r: 18,
    anim: [[0, 'bhCut2'], [3, 'bhCutW', 'o'], [6, { p: 'bhCut', gh: 0.4 }, 'snap'], [11, 'bhCollarW', 'o'], [17, { p: 'bhCollar', gh: 0.5 }, 'snap'], [28, { p: 'bhCollarW', hF: [30, 0], hB: [26, 8], glow: 0.5 }, 'sine'], [32, { p: 'bhSpit', gh: 1 }, 'snap'], [38, 'bhSpit'], [54, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [7, 0]], wg: [[0, 'half'], [29, 'burst'], [42, 'half']],
    hits: [bhCutH(6, BH_CBOX, 26), bhCutH(17, BH_CBOX, 28, { fx: 'bhRim', sfx: 'bhRim' }), bhEndH(32, BH_CFIN, 58, [760, -160])],
    ev: [[5, 'bhSlashFx', { a0: -110, a1: 30, r: 98 }], [17, 'bhCollarFx'], [32, 'bhSpitFx']], cancel: ['X'], cw: [32, 44],
    script(M, F, O, f) {
      bhKeep(F, O, f, 7, 31, 108);
      // desce por cima da cabeça, aperta no peito e estoura para a frente
      if (f >= 4 && f <= 36) { const u = bhU(f, 7, 17), t = bhU(f, 17, 30), g = bhU(f, 31, 36); bhBring(F, 0, 108 + 150 * g, -250 + 130 * bhS3(u) - 10 * g, { rx: 78 - 10 * t, rz: 10 * mgSin(f * 0.6), s: 0.62 - 0.26 * t + 0.6 * g, k: 0.6 }); }
    },
  },
  LCF: {
    name: 'Procissão', multi: true, s: 7, a: 33, r: 19,
    anim: [[0, 'bhQuill2'], [4, 'bhQuillW', 'o'], [7, { p: 'bhQuill', gh: 0.6 }, 'snap'], [14, 'bhQuill'], [20, { p: 'bhQuill2', gh: 0.6 }, 'snap'], [27, 'bhQuill2'], [31, { p: 'bhSpearW', glow: 0.5 }, 'o'], [36, { p: 'bhQuill', gh: 1, hip: [28, -76] }, 'snap'], [42, 'bhQuill'], [59, { p: 'ready', gh: 0 }, 'sine']],
    wg: [[0, 'half'], [30, 'spear'], [46, 'half']],
    hits: [bhCutH(7, BH_CBOX, 26), bhCutH(20, BH_CBOX, 28), bhEndH(36, BH_CFIN, 60, [860, -120], { wb: true })],
    ev: [[7, 'bhThrustFx', { x: 150, y: -110 }], [20, 'bhThrustFx', { x: 156, y: -118 }], [36, 'bhThrustFx', { x: 176, y: -104, big: 1 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 9 ? 520 : f < 16 ? 210 : f < 22 ? 520 : f < 32 ? 150 : f < 38 ? 640 : 0);
      bhKeep(F, O, f, 8, 35, 108, 0.6);
      // a média anda ao lado, no fundo, e cruza para a frente no último cálamo
      if (f >= 3 && f <= 44) { const u = bhS3(bhU(f, 30, 38)); bhBring(F, 1, -30 + 170 * u, -118, { z: -150 + 190 * u, ry: 12 + 70 * u, s: 0.86, k: 0.35 }); }
    },
  },
  LCD: {
    name: 'Mó do Abismo', multi: true, s: 7, a: 32, r: 20,
    anim: [[0, 'bhLowCut2'], [4, 'bhLowCutW', 'o'], [7, { p: 'bhLowCut', gh: 0.5 }, 'snap'], [13, 'bhLowCutW', 'o'], [18, { p: 'bhLowCut2', gh: 0.5 }, 'snap'], [26, { p: 'bhGrindW', glow: 0.4 }, 'o'], [34, { p: 'bhGrind', gh: 1 }, 'snap'], [41, 'bhGrind'], [59, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 0]], wg: [[0, 'half'], [24, 'sweepW'], [33, 'sweep'], [46, 'half']],
    hits: [bhCutH(7, BH_CLOW, 26, { h: 'low' }), bhCutH(18, BH_CLOW, 26, { h: 'low' }), bhEndH(34, [-20, -96, 196, 96], 58, [240, -200], { kd: true, h: 'low' })],
    ev: [[6, 'bhLowFx', { x: 132 }], [17, 'bhLowFx', { x: 138, back: 1 }], [22, 'bhGrindFx'], [34, 'bhMillFx']], cancel: ['X'], cw: [34, 46],
    script(M, F, O, f) {
      bhKeep(F, O, f, 8, 33, 104);
      if (f >= 5 && f <= 42) { const u = bhS3(bhU(f, 6, 22)), g = bhU(f, 30, 36); bhBring(F, 2, 60, -118 + 98 * u - 22 * g, { rx: 69 + 17 * u, rz: 7 * mgSin(f * 0.45), s: 0.9 - 0.25 * u + 0.3 * g, k: 0.5 }); }
    },
  },
  LCU: {
    name: 'Elevador do Trono', multi: true, s: 7, a: 38, r: 22, jc: true,
    anim: [[0, 'bhUpCut2'], [4, 'bhLiftW', 'o'], [7, { p: 'bhLift', gh: 0.5 }, 'snap'], [15, 'bhHoist', 'o'], [23, { p: 'bhHoist', gh: 0.4, hF: [26, -56] }, 'snap'], [34, 'bhLiftW', 'o'], [41, { p: 'bhLift', gh: 1, glow: 0.5 }, 'snap'], [48, 'bhLift'], [67, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 300], [8, 0]], wg: [[0, 'sweepW'], [5, 'lift'], [30, 'sweepW'], [39, 'lift'], [54, 'half']],
    hits: [bhCutH(7, [0, -230, 142, 200], 26, { kb: [40, -460], akb: [40, -420], stun: 46 }), bhCutH(23, BH_CHIGH, 26, { kb: [20, -260], akb: [20, -260], stun: 46, fx: 'bhRim', sfx: 'bhRim' }), bhEndH(41, [-20, -320, 190, 290], 60, [120, -1080], { akb: [110, -1040] })],
    ev: [[6, 'bhWingFx', { a0: 70, a1: -90, r: 130 }], [12, 'bhLiftFx'], [41, 'bhWingFx', { a0: 80, a1: -110, r: 160 }]], cancel: ['X'], cw: [41, 54],
    script(M, F, O, f) {
      if (f < 4 || f > 44) return;
      const u = bhS3(bhU(f, 9, 34));
      if (f >= 9 && f <= 40) { bhHold(F, O, 88, -70 - 92 * u, 0.4); if (f === 40) bhFree(O); }
      bhBring(F, 1, 88, -150 - 92 * u - 60 * bhU(f, 40, 44), { rx: -74 + 10 * u, rz: 90, s: 0.8, k: 0.5 });
    },
  },
  LCB: {
    name: 'Passagem', multi: true, s: 7, a: 39, r: 19, noPush: [10, 42],
    anim: [[0, 'bhHook2'], [4, 'bhHookW', 'o'], [7, { p: 'bhHook', gh: 0.5 }, 'snap'], [14, 'bhArcA', 'o'], [24, { p: 'bhArcB', gh: 0.4 }, 'sine'], [35, { p: 'bhArcC', gh: 0.4 }, 'sine'], [38, { p: 'bhWingW', glow: 0.4 }, 'snap'], [43, { p: 'bhWing', gh: 1 }, 'snap'], [49, 'bhWing'], [65, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], wg: [[0, 'slamW'], [5, 'hook'], [14, 'wide'], [36, 'slamW'], [42, 'slam'], [54, 'half']],
    hits: [bhCutH(7, BH_CBOX, 26, { fx: 'bhWing', stun: 40, kb: [20, -340], akb: [20, -340] }), bhCutH(22, [-190, -330, 380, 330], 26, { fx: 'bhRim', sfx: 'bhRim', stun: 40, kb: [0, -200], akb: [0, -200] }), bhEndH(43, BH_CFIN, 60, [560, -200], { fx: 'bhWing', sfx: 'bhWing' })],
    ev: [[6, 'bhWingFx', { a0: -40, a1: 60, r: 126, back: 1 }], [13, 'bhArcFx'], [42, 'bhWingFx', { a0: -110, a1: 40, r: 150 }]], cancel: ['X'], cw: [43, 54],
    script(M, F, O, f) {
      F.vx = 0;
      if (f === 1) F.bhSide0 = F.face;
      const s0 = F.bhSide0 || F.face;
      if (f >= 9 && f <= 42) {
        const lim = bhLim(), u = bhS3(bhU(f, 10, 37)), a = 180 * u, c = mgCos(bhD(a)), h = mgSin(bhD(a));
        // perto da parede de trás ele abre espaço
        if (f > 12 && Math.abs(F.x - s0 * 120) > lim) F.vx = s0 * 260;
        if (F.face === s0) bhHold(F, O, 112 * c, F.y - 66 - 150 * h, 0.6);
        else bhHold(F, O, 112, F.y - 40, 0.6);
        if (f === 38 && bhCanHold(F, O)) F.face = -s0;
        if (f === 42) bhFree(O);
      }
      if (f >= 5 && f <= 45) { const g = F.face === s0 ? 1 : -1, u = bhS3(bhU(f, 10, 37)); bhBring(F, 2, 0, -128, { rx: 58, rz: g * (180 * u - (g < 0 ? 180 : 0)), s: 0.88, k: 0.5 }); }
    },
  },
  KC: {
    name: 'Serra dos Olhos', multi: true, s: 8, a: 34, r: 18,
    anim: [[0, 'bhKnee'], [4, 'bhKickW', 'o'], [8, { p: 'bhKick', gh: 0.5 }, 'snap'], [15, 'bhTurnW', 'o'], [21, { p: 'bhTurn', gh: 0.6 }, 'snap'], [29, 'bhKickW', 'o'], [34, { p: 'bhStrideW', glow: 0.4 }, 'sine'], [38, { p: 'bhStride', gh: 1 }, 'snap'], [44, 'bhStride'], [60, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [9, 40], [34, 40], [35, 380], [40, 0]], wg: [[0, 'skirtUp'], [50, 'half']],
    hits: [bhCutH(8, BH_CBOX, 32, { fx: 'bhHeel', sfx: 'bhHeel' }), bhCutH(21, BH_CBOX, 32, { fx: 'bhRim', sfx: 'bhSaw' }), bhEndH(38, BH_CFIN, 64, [660, -160], { sfx: 'bhSaw' })],
    ev: [[8, 'bhHeelFx'], [14, 'bhSawFx'], [21, 'bhHeelFx', { b: 1 }], [38, 'bhHeelFx', { big: 1 }]], cancel: ['X'], cw: [38, 50],
    script(M, F, O, f) {
      bhKeep(F, O, f, 9, 37, 104);
      // de perfil, girando como serra entre os dois
      if (f >= 6 && f <= 44) { const u = bhU(f, 8, 21), g = bhU(f, 36, 42); bhBring(F, 0, 60 + 44 * u + 120 * g, -112 + 10 * mgSin(f * 0.7), { rx: 0, ry: 20 + 18 * mgSin(f * 0.35), s: 0.58 + 0.14 * g, k: 0.55, z: 30 }); }
    },
  },
  KCF: {
    name: 'Biga', multi: true, s: 8, a: 35, r: 21,
    anim: [[0, 'bhStep2'], [4, 'bhStrideW', 'o'], [8, { p: 'bhStride', gh: 0.6 }, 'snap'], [14, { p: 'bhRide', gh: 0.4 }, 'o'], [20, { p: 'bhRide', gh: 0.8, ln: 32 }, 'snap'], [32, { p: 'bhRide', ln: 14, glow: 0.5 }, 'sine'], [39, { p: 'bhRide', gh: 1, ln: 40 }, 'snap'], [46, { p: 'bhBrake', gh: 0.4 }, 'o'], [64, { p: 'ready', gh: 0 }, 'sine']],
    wg: [[0, 'skirtUp'], [12, 'spear'], [46, 'half']],
    hits: [bhCutH(8, BH_CBOX, 32, { fx: 'bhHeel', sfx: 'bhHeel' }), bhCutH(20, BH_CFIN, 32, { fx: 'bhRim', sfx: 'bhRim' }), bhEndH(39, BH_CFIN, 68, [920, -140], { wb: true })],
    ev: [[8, 'bhHeelFx'], [13, 'bhRideFx'], [36, 'bhDustFx', { big: 1 }], [39, 'bhSpitFx']], cancel: ['X'], cw: [39, 50],
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 10 ? 460 : f < 15 ? 160 : f < 24 ? 560 : f < 34 ? 260 : f < 42 ? 780 : 0);
      bhKeep(F, O, f, 9, 38, 116, 0.6);
      // ele dentro da roda em pé, um pouco virada para se ver o corpo lá dentro
      if (f >= 5 && f <= 45) bhBring(F, 1, 6, -122, { ry: 26 + 8 * mgSin(f * 0.4), s: 0.96, k: 0.5 });
    },
  },
  KCD: {
    name: 'Degrau Quebrado', multi: true, s: 7, a: 35, r: 20,
    anim: [[0, 'bhHem2'], [4, 'bhHemW', 'o'], [7, { p: 'bhHem', gh: 0.5 }, 'snap'], [13, 'bhStampW', 'o'], [20, { p: 'bhStamp', gh: 0.5 }, 'snap'], [27, { p: 'bhDropW', glow: 0.5 }, 'o'], [34, { p: 'bhDropW', hF: [34, -52], glow: 0.7 }, 'sine'], [38, { p: 'bhDrop', gh: 1 }, 'snap'], [45, 'bhDrop'], [62, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 240], [8, 0]], wg: [[0, 'sweepW'], [6, 'sweep'], [15, 'skirtUp'], [26, 'wide'], [36, 'hammer'], [50, 'half']],
    hits: [bhCutH(7, BH_CLOW, 32, { h: 'low', sfx: 'bhSweep' }), bhCutH(20, BH_CLOW, 30, { h: 'low', fx: 'bhHeel', sfx: 'bhHeel' }), bhEndH(38, [-10, -210, 186, 210], 64, [160, -220], { kd: true })],
    ev: [[6, 'bhLowFx', { x: 146 }], [20, 'bhDustFx'], [38, 'bhThudFx', { x: 108 }]], cancel: ['X'], cw: [38, 50],
    script(M, F, O, f) {
      bhKeep(F, O, f, 8, 37, 106);
      if (f >= 8 && f <= 46) { const u = bhS3(bhU(f, 8, 26)), g = bhU(f, 33, 38); bhBring(F, 1, 106, -118 - 210 * u + 218 * g * g, { rx: -63 + 12 * u, rz: 90 * u, s: 0.86, k: g > 0 ? 0.85 : 0.45 }); }
    },
  },
  KCU: {
    name: 'Roda-Gigante', multi: true, s: 8, a: 42, r: 22,
    anim: [[0, 'bhBell2'], [4, 'bhBellW', 'o'], [8, { p: 'bhBell', gh: 0.5 }, 'snap'], [16, 'bhHoist', 'o'], [23, { p: 'bhRise', gh: 0.5 }, 'o'], [36, { p: 'bhStampW', hip: [0, -96], fB: [-6, -26], glow: 0.4 }, 'sine'], [45, { p: 'bhHeelDn', gh: 1 }, 'snap'], [52, 'bhHeelDn'], [72, { p: 'ready', gh: 0 }, 'sine']],
    wg: [[0, 'skirtUp'], [14, 'lift'], [34, 'wide'], [44, 'hammer'], [56, 'glide']],
    hits: [bhCutH(8, [0, -250, 146, 220], 32, { kb: [30, -460], akb: [30, -430], stun: 50, fx: 'bhHeel', sfx: 'bhHeel' }), bhCutH(23, [-30, -400, 230, 380], 30, { kb: [10, -220], akb: [10, -220], stun: 50, fx: 'bhRim', sfx: 'bhRim' }), bhEndH(45, [-60, -230, 240, 250], 64, [200, 700], { akb: [200, 900], gb: true, fx: 'bhHeel', sfx: 'bhHeel' })],
    ev: [[8, 'bhHeelFx', { up: 1 }], [13, 'bhArcFx'], [45, 'bhHeelFx', { big: 1 }]], cancel: ['X'], cw: [45, 56],
    script(M, F, O, f) {
      const a = 82 * bhS3(bhU(f, 10, 40)), c = mgCos(bhD(a)), h = mgSin(bhD(a));
      F.vx = f >= 3 && f < 9 ? F.face * 300 : 0;
      // ele sobe pelo eixo e encontra o rival no alto
      if (f >= 24 && f <= 45 && bhCanHold(F, O)) { const u = bhS3(bhU(f, 23, 42)); bhGo(F, F.x, -168 * u); }
      if (f >= 10 && f <= 44) { bhHold(F, O, 40 + 72 * c, -66 - 214 * h, 0.5); if (f === 44) bhFree(O); }
      if (f >= 6 && f <= 48) bhPut(F, 2, { x: F.x + F.face * 30, y: -140, z: 0, s: 0.92, rx: bhD(56), ry: 0, rz: -bhD(a) * F.face, k: 0.5 });
    },
  },
  KCB: {
    name: 'Eclipse', multi: true, s: 7, a: 39, r: 19, noPush: [14, 36],
    anim: [[0, 'bhStamp'], [3, 'bhStampW', 'o'], [7, { p: 'bhStamp', gh: 0.5 }, 'snap'], [13, 'bhFold', 'o'], [19, { p: 'bhFold', sq: 0.7, vis: 0.06 }, 'i2'], [34, { p: 'bhFold', sq: 0.7, vis: 0.06 }], [35, { p: 'bhOpen', gh: 0.5, sq: 1, vis: 1 }, 'snap'], [39, { p: 'bhTurnW', glow: 0.4 }, 'o'], [43, { p: 'bhTurn', gh: 1 }, 'snap'], [49, 'bhTurn'], [65, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], wg: [[0, 'skirtUp'], [12, 'cocoon'], [33, 'burst'], [44, 'half']],
    hits: [bhCutH(7, BH_CBOX, 32, { stun: 44, fx: 'bhHeel', sfx: 'bhHeel' }), bhCutH(24, [-190, -190, 380, 180], 30, { stun: 40, fx: 'bhVoid', sfx: 'bhVoid' }), bhEndH(43, BH_CFIN, 66, [660, -160], { fx: 'bhHeel', sfx: 'bhHeel' })],
    ev: [[7, 'bhHeelFx'], [14, 'bhEclipseFx'], [33, 'bhEclipseFx', { out: 1 }], [43, 'bhHeelFx', { b: 1, big: 1 }]], cancel: ['X'], cw: [43, 54],
    script(M, F, O, f) {
      F.vx = f >= 3 && f < 8 ? F.face * 260 : 0;
      const ok = bhCanHold(F, O);
      if (ok && f >= 8 && f <= 42) { O.vx = 0; O.x = bhFoe(O).x; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8); if (f === 42) bhFree(O); }
      if (ok && f === 20) {
        const Q = bhFoe(O), side = bhSide(Q.x - F.x, F.face), lim = bhLim();
        F.bhTo = clamp(Math.abs(Q.x + side * 104) > lim ? Q.x - side * 104 : Q.x + side * 104, -lim, lim);
        F.bhFrom = F.x;
      }
      if (ok && f >= 20 && f <= 32 && F.bhTo !== undefined) { bhGo(F, F.bhFrom + (F.bhTo - F.bhFrom) * bhS3(bhU(f, 19, 32)), 0); if (f === 32) F.face = bhSide(bhFoe(O).x - F.x, -F.face); }
      // a pequena de frente: a porta por onde ele entra e sai
      if (f >= 9 && f <= 40) bhBring(F, 0, 0, -112, { rx: 0, ry: 0, s: f < 20 ? 1.05 - 0.75 * bhU(f, 12, 20) : f < 32 ? 0.3 : 0.3 + 0.8 * bhU(f, 32, 37), k: 0.5, z: 26 });
    },
  },
});
