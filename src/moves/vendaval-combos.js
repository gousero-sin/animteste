// Vendaval — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é um FEITIÇO
// curto, e no fim o kit inteiro é cadastrado em CHAR_DEFS.vendaval.
// Leve: → Corrente que Leva (risca uma faixa de verdade e surfa nela levando o rival; a meia-lua arremessa); ↓ Raiz do
// Vento (dois rasantes de folhas e a rajada que brota do chão); ↑ Coluna de Bolso (uma coluna pequena ergue o rival, dois
// giros e a descida que crava); ← Vácuo do Gomo (três revezes recuando, a sucção traz o rival até 70).
// Chute: parado Ciclone de Pés (chutes girando num anel de ar que estoura); → Bala de Flauta (três chutes e o tiro da
// flauta encostado); ↓ Folhas que Varrem (o rival deitado num colchão de folhas; o bambu crava); ↑ Vara Alta (salta com
// vara levando o rival; desce com o bambu); ← Redemoinho Curto (dois giros de costas fazem um redemoinho de bolso que
// segura; o coice devolve).
'use strict';

Object.assign(VDV_DEF.poses, vdvPoses({
  // ---------- etapas 2 ----------
  vdvStep2: { hip: [32, -62], ln: 34, hd: -14, hF: [22, 16], hB: [56, -8], fF: [78, 0], fB: [-36, -8], sa: 172, sg: 120, sb: 70, aux: 0.4 },
  vdvLow2: { hip: [18, -42], ln: 46, hd: -16, hF: [18, 34], hB: [50, 36], fF: [66, 0], fB: [-46, 0], sa: 164, sg: 120, sb: 70 },
  vdvFlick2: { hip: [0, -92], ln: -12, hd: -18, hF: [30, -34], hB: [4, -14], fF: [22, -40], fB: [-14, -20], sa: -78, sg: 90, sb: 44, aux: 0.5 },
  vdvHook2: { hip: [14, -70], ln: 20, hd: -10, hF: [20, 18], hB: [52, -2], fF: [52, 0], fB: [-36, -4], sa: 168, sg: 120, sb: 72 },
  vdvKick2: { hip: [10, -84], ln: -18, hd: 2, hF: [16, 20], hB: [-34, 4], fF: [-18, 0], fB: [86, -60], sa: -140, sg: 70, sb: -1 },
  vdvFly2: { hip: [10, -94], ln: -26, hd: 4, hF: [-4, 12], hB: [-36, -2], fF: [92, -60], fB: [36, -40], sa: 170, sg: 70, sb: -1, aux: 0.5 },
  vdvScoopW: { hip: [-6, -56], ln: 22, hd: -6, hF: [30, 22], hB: [-20, 16], fF: [34, 0], fB: [-44, 0], sa: 10, sg: 96, sb: 40 },
  vdvScoop: { hip: [2, -66], ln: -12, hd: -6, hF: [12, 16], hB: [-36, 4], fF: [92, -30], fB: [-24, 0], sa: 160, sg: 80, sb: -1 },
  vdvAirKnee: { hip: [0, -92], ln: -24, hd: -12, hF: [10, -24], hB: [-30, 8], fF: [40, -66], fB: [-8, -20], sa: -110, sg: 70, sb: -1 },
  vdvMule2: { hip: [6, -86], ln: 30, hd: 12, hF: [22, 12], hB: [-14, 18], fF: [24, 0], fB: [-100, -78], sa: 120, sg: 70, sb: -1, pl: 1 },
  // ---------- combos ----------
  // corrente que leva: de pé na faixa, deitado no vento, cortando com a ponta
  vdvSurfRide: { hip: [14, -70], ln: 22, hd: -14, hF: [40, -8], hB: [4, 0], fF: [46, 0], fB: [-40, -4], sa: -14, sg: 98, sb: 46, aux: 0.6 },
  vdvSurfCutA: { hip: [20, -68], ln: 28, hd: -14, hF: [58, -16], hB: [22, -8], fF: [52, 0], fB: [-40, -4], sa: -24, sg: 98, sb: 54, aux: 0.8 },
  vdvSurfCutB: { hip: [20, -68], ln: 28, hd: -14, hF: [50, 24], hB: [18, 10], fF: [52, 0], fB: [-40, -4], sa: 30, sg: 98, sb: 54, aux: 0.8 },
  // raiz do vento: de joelho, a ponta rasante; a rajada que brota do chão
  vdvRoot: { hip: [6, -34], ln: 34, hd: -14, hF: [54, 30], hB: [16, 26], fF: [40, 0], fB: [-50, -2], sa: 14, sg: 100, sb: 54, aux: 0.5 },
  vdvRootB: { hip: [10, -32], ln: 38, hd: -16, hF: [54, 36], hB: [18, 30], fF: [42, 0], fB: [-52, -2], sa: 26, sg: 100, sb: 54, aux: 0.5 },
  vdvRootRise: { hip: [4, -84], ln: -14, hd: -18, hF: [36, -44], hB: [10, -20], fF: [50, 0], fB: [-30, -6], sa: -80, sg: 96, sb: 44, glow: 1, aux: 1 },
  // coluna de bolso: o bambu de pé girando; o rival sobe junto; a descida crava
  vdvPocket: { hip: [0, -88], ln: -8, hd: -20, hF: [14, -58], hB: [-32, -20], fF: [36, -10], fB: [-20, -8], sa: 0, sg: 88, sb: -1, glow: 0.8, aux: 1, bl: 1 },
  vdvPocketSlam: { hip: [0, -86], ln: 50, hd: -18, hF: [52, 26], hB: [20, 16], fF: [-30, -46], fB: [-44, -32], sa: 70, sg: 110, sb: 60, glow: 1, aux: 1 },
  // vácuo do gomo: o revés recuando, o corpo em diagonal
  vdvSuck: { hip: [-4, -82], ln: -8, hd: 0, hF: [56, 0], hB: [20, -6], fF: [30, 0], fB: [-46, -6], sa: 4, sg: 110, sb: 60, aux: 0.7 },
  vdvSuckB: { hip: [-4, -82], ln: -10, hd: 2, hF: [56, 18], hB: [20, 8], fF: [30, 0], fB: [-48, -6], sa: 20, sg: 110, sb: 60, aux: 0.7 },
  vdvSuckRecoil: { hip: [-18, -88], ln: -16, hd: 4, hF: [26, -20], hB: [-8, -4], fF: [18, -6], fB: [-52, -12], sa: -30, sg: 110, sb: 60 },
  // ciclone de pés: chutes em arco trocando de perna, o bambu girando nas costas
  vdvCycA: { hip: [6, -84], ln: -22, hd: 2, hF: [18, 4], hB: [-40, -6], fF: [88, -64], fB: [-26, 0], sa: -60, sg: 70, sb: -1, aux: 0.6 },
  vdvCycB: { hip: [6, -84], ln: -22, hd: 2, hF: [18, 4], hB: [-40, -6], fF: [-26, 0], fB: [88, -64], sa: 120, sg: 70, sb: -1, aux: 0.6 },
  vdvCycTop: { hip: [4, -90], ln: -20, hd: -10, hF: [14, -58], hB: [-32, -22], fF: [40, -20], fB: [-20, 0], sa: 0, sg: 88, sb: -1, glow: 1, aux: 1, bl: 1 },
  vdvCycBurst: { hip: [14, -66], ln: 28, hd: -10, hF: [56, 6], hB: [20, 10], fF: [70, 0], fB: [-40, 0], sa: 2, sg: 98, sb: 54, glow: 1, aux: 1 },
  // bala de flauta: chutes curtos e o tiro encostado
  vdvPressKick: { hip: [12, -82], ln: -14, hd: -2, hF: [34, -6], hB: [-36, 0], fF: [76, -40], fB: [-30, 0], sa: -130, sg: 70, sb: -1 },
  vdvPressW: { hip: [-6, -80], ln: 10, hd: -6, hF: [34, -8], hB: [-30, 6], fF: [20, -36], fB: [-34, 0], sa: -120, sg: 70, sb: -1 },
  vdvPointBlank: { hip: [16, -76], ln: 14, hd: -4, hF: [62, -12], hB: [40, -14], fF: [56, 0], fB: [-40, -2], sa: 2, sg: 40, sb: 18, glow: 1, aux: 1 },
  // folhas que varrem: o bambu raspa e levanta o colchão; o pisão de bambu de cima
  vdvLeafRake: { hip: [8, -40], ln: 44, hd: -12, hF: [58, 36], hB: [20, 30], fF: [60, 0], fB: [-46, 0], sa: 10, sg: 100, sb: 54, glow: 0.6, aux: 1 },
  vdvLeafSlamW: { hip: [8, -96], ln: -10, hd: 8, hF: [18, -56], hB: [2, -48], fF: [30, -52], fB: [-20, 0], sa: -110, sg: 110, sb: 60 },
  vdvLeafSlam: { hip: [12, -70], ln: 40, hd: -8, hF: [54, 24], hB: [22, 16], fF: [50, 0], fB: [-30, -10], sa: 76, sg: 110, sb: 60, glow: 1, aux: 1 },
  // vara alta: a ponta crava, o corpo sobe por cima levando o rival; o bambu desce de cima
  vdvPoleUp: { hip: [0, -92], ln: -20, hd: -16, hF: [18, 40], hB: [4, 46], fF: [40, -60], fB: [-6, -30], sa: 84, sg: 50, sb: 20, aux: 0.8 },
  vdvPoleKickA: { hip: [0, -92], ln: -24, hd: -10, hF: [16, -16], hB: [-30, 10], fF: [70, -74], fB: [-10, -20], sa: -100, sg: 70, sb: -1 },
  vdvPoleKickB: { hip: [0, -92], ln: -24, hd: -10, hF: [-34, -20], hB: [26, 10], fF: [-10, -20], fB: [70, -74], sa: -100, sg: 70, sb: -1 },
  vdvPoleSmash: { hip: [0, -84], ln: 54, hd: -20, hF: [52, 28], hB: [20, 18], fF: [-30, -50], fB: [-46, -36], sa: 74, sg: 110, sb: 60, glow: 1, aux: 1 },
  // redemoinho curto: girando de costas com o bambu aberto; as mãos no chão e o coice
  vdvWhirlSpin: { hip: [0, -78], ln: -6, hd: -8, hF: [40, -44], hB: [-40, -20], fF: [36, 0], fB: [-36, 0], sa: 0, sg: 120, sb: 40, glow: 0.6, aux: 1 },
  vdvHandsDown: { hip: [6, -70], ln: 70, hd: 10, hF: [40, 54], hB: [30, 56], fF: [-8, 0], fB: [-30, -6], sa: 100, sg: 40, sb: -1 },
  vdvDonkey: { hip: [4, -76], ln: 80, hd: 18, hF: [44, 58], hB: [34, 60], fF: [-60, -70], fB: [-90, -82], sa: 96, sg: 40, sb: -1, glow: 1, aux: 1 },
}));

Object.assign(MOVES.vendaval, {
  // ================= leve → =================
  LF2: {
    name: 'Corrente que Alcança', s: 6, a: 3, r: 15,
    anim: [[0, 'vdvStep'], [2, { p: 'vdvStepW', gh: 0.3 }, 'o'], [6, { p: 'vdvStep2', gh: 0.8 }, 'snap'], [9, { p: 'vdvStep2', gh: 0.3 }], [16, { p: 'vdvStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: [VDV_BUTT, ['hF', 'hB']], pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'vdvTap', sfx: 'vdvWhistle' }],
    ev: [[2, 'vdvSurfFx'], [6, 'vdvRevFx']],
  },
  // corrente que leva: risca uma faixa de verdade e surfa nela com o rival na frente; quatro cortes, o último arremessa
  LCF: {
    name: 'Corrente que Leva', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'vdvStep2'], [2, { p: 'vdvSurfRide', gh: 0.4 }, 'o'], [5, { p: 'vdvSurfCutA', gh: 0.7 }, 'snap'], [8, 'vdvSurfRide', 'o'], [11, { p: 'vdvSurfCutB', gh: 0.7 }, 'snap'],
      [14, 'vdvSurfRide', 'o'], [17, { p: 'vdvSurfCutA', gh: 0.7 }, 'snap'], [21, { p: 'vdvMoonW', gh: 0.5 }, 'o'], [25, { p: 'vdvMoonCut', gh: 1, glow: 1 }, 'snap'], [32, 'vdvMoonCut'], [40, { p: 'vdvMoonEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 560], [22, 480], [27, 0]],
    hits: [
      { f: 5, n: 3, seg: VDV_TIP, pad: 26, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'vdvTap', sfx: 'vdvKnock' },
      { f: 11, n: 3, box: [0, -170, 180, 170], dmg: 22, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vdvTap', sfx: 'vdvKnock' },
      { f: 17, n: 3, box: [0, -170, 180, 170], dmg: 22, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'vdvTap', sfx: 'vdvKnock' },
      { f: 25, n: 4, box: [-10, -190, 220, 190], dmg: 64, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'vdvBlast', sfx: 'vdvGust', big: 2 },
    ],
    ev: [[2, 'vdvSurfFx'], [5, 'vdvTipFx'], [11, 'vdvTipFx'], [17, 'vdvTipFx'], [21, 'vdvBreathFx'], [25, 'vdvMoonFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 90, 560);
      if (f === 3) vdvDrawFaixa(M, F, false);
      if (!vdvCanHold(F, O)) return;
      if (f >= 6 && f <= 24) { vdvPin(M, F, O, f, 6, 24, 'hitMid'); vdvCarryAhead(F, O, 96, 0.5); }
    },
    cancel: ['X'], cw: [29, 48],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Folha no Tornozelo', s: 6, a: 3, r: 15,
    anim: [[0, 'vdvLow'], [3, { p: 'vdvLowW', gh: 0.3 }, 'o'], [6, { p: 'vdvLow2', gh: 0.8 }, 'snap'], [9, 'vdvLow2'], [16, { p: 'vdvLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [VDV_BUTT, ['hF', 'hB']], pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' }],
    ev: [[6, 'vdvDustFx']],
  },
  // raiz do vento: desliza de joelho, dois rasantes de folhas; do fim do deslize a rajada brota do chão e derruba
  LCD: {
    name: 'Raiz do Vento', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'vdvLow2'], [1, { p: 'vdvSweepW', gh: 0.3 }, 'o'], [3, { p: 'vdvRoot', gh: 1 }, 'snap'], [8, { p: 'vdvRoot', gh: 0.7 }], [11, { p: 'vdvRootB', gh: 1 }, 'snap'],
      [16, { p: 'vdvRootB', gh: 0.6 }], [21, { p: 'vdvSpinW', gh: 0.5 }, 'o'], [25, { p: 'vdvRootRise', gh: 1 }, 'snap'], [31, 'vdvRootRise'], [40, { p: 'vdvLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 700], [12, 480], [18, 0]],
    hits: [
      { f: 3, n: 4, box: [0, -80, 190, 80], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' },
      { f: 11, n: 4, box: [-20, -80, 200, 80], dmg: 26, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' },
      { f: 25, n: 4, box: [0, -260, 190, 260], dmg: 64, stun: 36, bstun: 16, kb: [300, -660], akb: [300, -700], kd: true, stop: 10, h: 'mid', fx: 'vdvUp', sfx: 'vdvSwirl', big: 2 },
    ],
    noPush: [2, 24],
    ev: [[3, 'vdvLeafSweepFx'], [11, 'vdvLeafSweepFx'], [21, 'vdvBreathFx'], [25, 'vdvRootFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 70, 560);
      if (!vdvCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { vdvPin(M, F, O, f, 4, 24, 'hitLow'); vdvCarryAhead(F, O, 76, 0.4); }
    },
    cancel: ['X'], cw: [29, 48],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Fio que Persegue', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'vdvFlickTop'], [2, { p: 'vdvCrouch', gh: 0.2 }, 'o'], [4, { p: 'vdvTuck', gh: 0.6 }, 'o'], [7, { p: 'vdvFlick2', gh: 0.8 }, 'snap'], [11, { p: 'vdvFlick2', gh: 0.3 }], [20, { p: 'vdvFall', gh: 0 }, 'sine'], [30, 'vdvFall']],
    script(M, F, O, f) {
      if (f === 3) vdvLeap(F, O, -800, 440);
      if (f >= 3 && f <= 10) vdvChase(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: [VDV_STAFF, ['hip', 'kF', 'fF']], pad: 24, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'vdvUp', sfx: 'vdvWhistle' }],
    ev: [[3, 'vdvDustFx'], [7, 'vdvThreadFx']],
  },
  // coluna de bolso: o bambu girando de pé faz uma coluna pequena que ergue os dois; dois giros e a descida que crava
  LCU: {
    name: 'Coluna de Bolso', s: 3, a: 31, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'vdvFlick2'], [1, { p: 'vdvColW', gh: 0.3 }, 'o'], [3, { p: 'vdvPocket', ba: 0, gh: 0.8 }, 'snap'], [7, { p: 'vdvPocket', ba: 240, gh: 0.6 }, 'l'],
      [11, { p: 'vdvPocket', ba: 480, gh: 0.8 }, 'l'], [15, { p: 'vdvPocket', ba: 720, gh: 0.6 }, 'l'], [19, { p: 'vdvPocket', ba: 960, gh: 0.8 }, 'l'], [24, { p: 'vdvSmashW', ba: 1100, gh: 0.5 }, 'o'],
      [31, { p: 'vdvPocketSlam', sa: 70, gh: 1 }, 'snap'], [38, { p: 'vdvPocketSlam', sa: 70, gh: 0.4 }], [46, { p: 'vdvFall', gh: 0 }, 'sine'], [56, 'vdvFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [-10, -250, 200, 250], dmg: 22, stun: 30, kb: [20, -520], akb: [20, -520], stop: 3, h: 'mid', fx: 'vdvUp', sfx: 'vdvSwirl' },
      { f: 11, n: 3, box: [-60, -420, 260, 420], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vdvUp', sfx: 'vdvSwirl' },
      { f: 19, n: 3, box: [-60, -420, 260, 420], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vdvUp', sfx: 'vdvSwirl' },
      { f: 31, n: 4, box: [-80, -220, 260, 340], dmg: 62, stun: 36, kb: [120, 950], akb: [120, 1100], gb: true, stop: 10, h: 'high', fx: 'vdvDown', sfx: 'vdvKnockHeavy', big: 2 },
    ],
    ev: [[1, 'vdvPlantFx'], [3, 'vdvPocketFx'], [11, 'vdvSpinFx'], [19, 'vdvSpinFx'], [24, 'vdvBreathFx'], [31, 'vdvSmashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 70, 520);
      if (!vdvCanHold(F, O)) return;
      if (vdvFresh(F, f, 4, 22, 'vdvCf')) F.vdvTopY = Math.min(F.y - 240, -260);
      vdvCarryUp(F, O, f, 4, 22, F.vdvTopY || -260, 80, -40, 'sine', 'vdvLift');
      if (f >= 23 && f <= 30) { vdvGoTo(F, F.x - F.face * 2, (F.vdvTopY || -260) - 24); vdvHoldAt(O, F.x + F.face * 84, F.y + 20, 0.5, 'airHit'); }
      if (f >= 31 && f <= 36) vdvGoTo(F, F.x + F.face * 2, lerp((F.vdvTopY || -260) - 24, -10, Ease.i2((f - 30) / 6)));
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Gomo que Volta', s: 6, a: 4, r: 16,
    anim: [[0, 'vdvHookBack'], [3, { p: 'vdvWhistleW', gh: 0.3 }, 'o'], [6, { p: 'vdvHook2', gh: 0.8 }, 'snap'], [10, 'vdvHook2'], [17, { p: 'vdvHookBack', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 80], [8, 0]],
    hits: [{ f: 6, n: 4, seg: [VDV_BUTT, ['hF', 'hB']], pad: 24, dmg: 30, stun: 22, bstun: 12, kb: [-150, 0], stop: 5, h: 'mid', fx: 'vdvPull', sfx: 'vdvWhistle' }],
    ev: [[6, 'vdvPullFx']],
  },
  // vácuo do gomo: três revezes recuando; a cada um recua em diagonal e a sucção traz o rival (o último para a 70)
  LCB: {
    name: 'Vácuo do Gomo', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'vdvHook2'], [1, { p: 'vdvWhistleW', gh: 0.3 }, 'o'], [3, { p: 'vdvSuck', gh: 0.8 }, 'snap'], [7, { p: 'vdvSuckRecoil', gh: 0.4 }, 'sine'],
      [9, { p: 'vdvWhistleW', gh: 0.3 }, 'o'], [11, { p: 'vdvSuckB', gh: 0.8 }, 'snap'], [15, { p: 'vdvSuckRecoil', gh: 0.4 }, 'sine'],
      [18, { p: 'vdvVacW', gh: 0.4 }, 'o'], [22, { p: 'vdvVac', gh: 1, glow: 1 }, 'snap'], [28, 'vdvVac'], [38, { p: 'vdvHookBack', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 0], [3, 0], [4, -740], [8, -340], [10, 0], [11, 0], [12, -740], [16, -340], [19, 0], [22, 0], [23, -620], [27, -220], [30, 0]],
    hits: [
      { f: 3, n: 3, seg: VDV_STAFF, pad: 28, dmg: 28, stun: 28, bstun: 10, kb: [-300, 0], stop: 4, h: 'mid', fx: 'vdvPull', sfx: 'vdvWhistle' },
      { f: 11, n: 3, seg: VDV_STAFF, pad: 30, dmg: 28, stun: 28, bstun: 10, kb: [-320, 0], stop: 4, h: 'mid', fx: 'vdvPull', sfx: 'vdvWhistle' },
      { f: 22, n: 4, box: [10, -190, 240, 190], dmg: 62, stun: 36, bstun: 16, kb: [0, 0], pullTo: 70, kd: true, stop: 10, h: 'mid', fx: 'vdvPull', sfx: 'vdvDraw', big: 2 },
    ],
    noPush: [2, 26],
    ev: [[3, 'vdvPullFx'], [11, 'vdvPullFx'], [18, 'vdvBreathFx'], [22, 'vdvVacFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 96, 520);
      if (!vdvCanHold(F, O)) return;
      // a sucção: o rival vem junto, sempre do lado de cá, nunca mais perto que 70
      if (f >= 4 && f <= 21) {
        const ox = vdvOx(O), d = Math.max(70, Math.abs(ox - F.x)), side = sgn(ox - F.x) || F.face;
        O.x = lerp(ox, F.x + side * Math.max(70, Math.min(d, 100)), 0.35); O.vx = 0;
        O.stunT = Math.max(O.stunT, O.sf + 8 + vdvPre(O));
      }
    },
    cancel: ['X'], cw: [27, 46],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Sopro', s: 6, a: 4, r: 16,
    anim: [[0, 'vdvKick'], [3, { p: 'vdvKickW', gh: 0.3 }, 'o'], [6, { p: 'vdvKick2', gh: 0.8 }, 'snap'], [10, { p: 'vdvKick2', gh: 0.3 }], [17, { p: 'vdvKickEnd', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VDV_HEEL_HIP, pad: 24, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' }],
    ev: [[6, 'vdvKickArc']],
  },
  // ciclone de pés: quatro chutes girando num anel de ar; no quinto o bambu gira em cima e o anel estoura
  KC: {
    name: 'Ciclone de Pés', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'vdvKick2'], [1, { p: 'vdvKickW', gh: 0.2 }, 'o'], [3, { p: 'vdvCycA', gh: 0.8 }, 'snap'], [6, { p: 'vdvKickW', gh: 0.3 }, 'o'],
      [8, { p: 'vdvCycB', gh: 0.8 }, 'snap'], [11, { p: 'vdvKickW', gh: 0.3 }, 'o'], [13, { p: 'vdvCycA', gh: 0.8 }, 'snap'], [16, { p: 'vdvKickW', gh: 0.3 }, 'o'],
      [18, { p: 'vdvCycB', gh: 0.8 }, 'snap'], [22, { p: 'vdvCycTop', ba: 0, gh: 0.6 }, 'o'], [27, { p: 'vdvCycBurst', ba: 320, gh: 1 }, 'snap'], [34, 'vdvCycBurst'], [42, { p: 'vdvBandEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: VDV_LEG_HIP, pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 8, n: 3, seg: VDV_HEEL_HIP, pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 13, n: 3, seg: VDV_LEG_HIP, pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 18, n: 3, seg: VDV_HEEL_HIP, pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 27, n: 4, box: [-60, -210, 270, 210], dmg: 50, stun: 36, bstun: 16, kb: [900, -320], akb: [900, -340], wb: true, stop: 10, h: 'mid', fx: 'vdvBlast', sfx: 'vdvSwirl', big: 2 },
    ],
    noPush: [3, 30],
    ev: [[3, 'vdvCycloneFx'], [8, 'vdvCycloneFx'], [13, 'vdvCycloneFx'], [18, 'vdvCycloneFx'], [22, 'vdvSpinFx'], [27, 'vdvCycloneBurst']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 86, 560);
      if (!vdvCanHold(F, O)) return;
      vdvPin(M, F, O, f, 4, 26, 'hitMid');
      if (f >= 4 && f <= 24) vdvChase(F, O, 84, 260);
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Chute que Persegue', s: 6, a: 4, r: 18,
    anim: [[0, 'vdvFly'], [2, { p: 'vdvFlyW', gh: 0.3 }, 'o'], [6, { p: 'vdvFly2', gh: 0.8 }, 'snap'], [10, { p: 'vdvFly2', gh: 0.3 }], [18, { p: 'vdvFlyEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 4, seg: VDV_LEG_HIP, pad: 24, dmg: 40, stun: 24, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' }],
    ev: [[2, 'vdvSurfFx'], [6, 'vdvKickArc']],
  },
  // bala de flauta: três chutes avançando prendem o rival; no quarto o bocal vai à boca, encostado, e o tiro estoura
  KCF: {
    name: 'Bala de Flauta', s: 3, a: 26, r: 23, multi: true,
    anim: [
      [0, 'vdvFly2'], [1, { p: 'vdvPressW', gh: 0.2 }, 'o'], [3, { p: 'vdvPressKick', gh: 0.8 }, 'snap'], [6, { p: 'vdvPressW', gh: 0.3 }, 'o'],
      [9, { p: 'vdvPressKick', gh: 0.8 }, 'snap'], [12, { p: 'vdvPressW', gh: 0.3 }, 'o'], [15, { p: 'vdvPressKick', gh: 0.8 }, 'snap'], [19, { p: 'vdvBlowW', gh: 0.4, glow: 0.8 }, 'o'],
      [26, { p: 'vdvPointBlank', gh: 1 }, 'snap'], [33, 'vdvPointBlank'], [42, { p: 'vdvBlowEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 300], [18, 300], [20, 0], [25, 0], [26, 300], [29, 0]],
    hits: [
      { f: 3, n: 3, seg: VDV_LEG_HIP, pad: 24, dmg: 24, stun: 28, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 9, n: 3, seg: VDV_LEG_HIP, pad: 24, dmg: 24, stun: 28, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 15, n: 3, seg: VDV_LEG_HIP, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 26, n: 4, box: [0, -200, 230, 200], dmg: 64, stun: 36, bstun: 16, kb: [1000, -300], akb: [1000, -320], wb: true, stop: 10, h: 'mid', fx: 'vdvBlast', sfx: 'vdvBlow', big: 2 },
    ],
    noPush: [3, 28],
    ev: [[3, 'vdvKickArc'], [9, 'vdvKickArc'], [15, 'vdvKickArc'], [19, 'vdvBreathFx'], [26, 'vdvBlowFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 90, 560);
      if (!vdvCanHold(F, O)) return;
      if (f >= 4 && f <= 25) { vdvPin(M, F, O, f, 4, 25, 'hitMid'); vdvCarryAhead(F, O, 100, 0.4); }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Varrida que Pega', s: 6, a: 4, r: 18,
    anim: [[0, 'vdvSweep'], [3, { p: 'vdvScoopW', gh: 0.3 }, 'o'], [6, { p: 'vdvScoop', gh: 0.8 }, 'snap'], [10, { p: 'vdvScoop', gh: 0.3 }], [18, { p: 'vdvSweepW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 4, seg: VDV_LEG_HIP, pad: 22, dmg: 38, stun: 24, bstun: 13, kb: [180, 0], stop: 5, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' }],
    ev: [[6, 'vdvLeafSweepFx']],
  },
  // folhas que varrem: a rasteira e o bambu que raspa levantam um colchão de folhas; o rival fica deitado nele a 30 do
  // chão; o bambu desce de cima e o crava
  KCD: {
    name: 'Folhas que Varrem', s: 3, a: 26, r: 25, multi: true,
    anim: [
      [0, 'vdvScoop'], [1, { p: 'vdvSweepW', gh: 0.3 }, 'o'], [3, { p: 'vdvSweep', gh: 0.8 }, 'snap'], [7, { p: 'vdvSweepW', gh: 0.3 }, 'o'], [11, { p: 'vdvLeafRake', gh: 1 }, 'snap'],
      [16, 'vdvLeafRake'], [20, { p: 'vdvLeafSlamW', gh: 0.5 }, 'o'], [26, { p: 'vdvLeafSlam', gh: 1 }, 'snap'], [33, 'vdvLeafSlam'], [42, { p: 'vdvLand', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, seg: VDV_LEG, pad: 24, dmg: 28, stun: 30, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' },
      { f: 11, n: 4, box: [-20, -90, 230, 90], dmg: 26, stun: 32, bstun: 12, kb: [0, 0], akb: [0, -10], stop: 4, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' },
      { f: 26, n: 4, box: [-60, -160, 230, 160], dmg: 80, stun: 36, bstun: 16, kb: [100, 900], akb: [100, 1050], gb: true, stop: 10, h: 'high', fx: 'vdvHeavy', sfx: 'vdvKnockHeavy', big: 2 },
    ],
    noPush: [3, 30],
    ev: [[3, 'vdvLeafSweepFx'], [11, 'vdvMattressFx'], [26, 'vdvGroundFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 80, 560);
      if (!vdvCanHold(F, O)) return;
      if (f >= 4 && f <= 10) vdvPin(M, F, O, f, 4, 10, 'hitLow');
      // deitado no colchão de folhas, a 30 do chão
      if (f >= 12 && f <= 27) vdvHoldAt(O, F.x + F.face * 100, -30 - 18 * Math.sin(Math.PI * clamp((f - 11) / 10, 0, 1)), 0.5, 'vdvFloat');
      if (f >= 12 && f <= 26) F.vx = 0;
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho que Sobe', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'vdvVaultTop'], [2, { p: 'vdvCrouch', gh: 0.2 }, 'o'], [4, { p: 'vdvTuck', gh: 0.6 }, 'o'], [7, { p: 'vdvAirKnee', gh: 0.8 }, 'snap'], [11, { p: 'vdvAirKnee', gh: 0.3 }], [20, { p: 'vdvFall', gh: 0 }, 'sine'], [30, 'vdvFall']],
    script(M, F, O, f) {
      if (f === 3) vdvLeap(F, O, -820, 460);
      if (f >= 3 && f <= 10) vdvChase(F, O, 56, 520);
    },
    hits: [{ f: 7, n: 4, seg: VDV_LEG_HIP, pad: 26, dmg: 40, stun: 28, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'vdvUp', sfx: 'vdvGust' }],
    ev: [[3, 'vdvDustFx']],
  },
  // vara alta: a ponta crava e ele sobe por cima levando o rival; dois chutes no alto e o bambu desce de cima e crava
  KCU: {
    name: 'Vara Alta', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'vdvAirKnee'], [1, { p: 'vdvVaultW', gh: 0.2 }, 'o'], [3, { p: 'vdvPoleUp', gh: 0.8 }, 'snap'], [7, { p: 'vdvPoleKickA', gh: 0.7 }, 'o'], [10, { p: 'vdvPoleKickA', gh: 0.9 }, 'snap'],
      [13, { p: 'vdvPoleKickB', gh: 0.7 }, 'o'], [16, { p: 'vdvPoleKickB', gh: 0.9 }, 'snap'], [20, { p: 'vdvSmashW', gh: 0.5 }, 'o'], [25, { p: 'vdvPoleSmash', gh: 1 }, 'snap'], [32, 'vdvPoleSmash'], [42, { p: 'vdvFall', gh: 0 }, 'sine'], [52, 'vdvFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: [VDV_LEG_HIP, VDV_STAFF], pad: 26, dmg: 26, stun: 30, kb: [20, -600], akb: [20, -600], stop: 3, h: 'mid', fx: 'vdvUp', sfx: 'vdvGust' },
      { f: 10, n: 3, box: [-40, -230, 200, 260], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 16, n: 3, box: [-40, -230, 200, 260], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'vdvKick', sfx: 'vdvGust' },
      { f: 25, n: 5, box: [-60, -200, 260, 320], dmg: 68, stun: 36, kb: [140, 950], akb: [140, 1100], gb: true, stop: 10, h: 'high', fx: 'vdvDown', sfx: 'vdvKnockHeavy', big: 2 },
    ],
    ev: [[1, 'vdvPlantFx'], [3, 'vdvSpinFx'], [10, 'vdvKickArc'], [16, 'vdvKickArc'], [20, 'vdvBreathFx'], [25, 'vdvSmashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 64, 520);
      if (!vdvCanHold(F, O)) return;
      if (vdvFresh(F, f, 4, 19, 'vdvCf')) F.vdvTopY = Math.min(F.y - 280, -300);
      vdvCarryUp(F, O, f, 4, 19, F.vdvTopY || -300, 70, -24, 'sine', 'vdvLift');
      if (f >= 20 && f <= 24) { vdvGoTo(F, F.x - F.face * 4, (F.vdvTopY || -300) - 30); vdvHoldAt(O, F.x + F.face * 84, F.y + 30, 0.5, 'airHit'); }
      if (f >= 25 && f <= 31) vdvGoTo(F, F.x + F.face * 2, lerp((F.vdvTopY || -300) - 30, -10, Ease.i2((f - 24) / 7)));
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice de Volta', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'vdvMule', turn: 1 }], [3, { p: 'vdvMuleW', turn: 1.4 }, 'i2'], [8, { p: 'vdvMule2', turn: 1, gh: 0.7 }, 'snap'], [12, { p: 'vdvMule2', turn: 1, gh: 0.3 }], [20, { p: 'ready', turn: 0.4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 0 }]],
    vel: [[0, 0], [3, 280], [8, 80], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [VDV_HEEL_HIP], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [-180, 0], stop: 5, h: 'mid', fx: 'vdvPull', sfx: 'vdvGust' }],
    ev: [[8, 'vdvSwirlFx']],
  },
  // redemoinho curto: dois giros de costas com o bambu aberto sugam o rival até 70 (sem cruzar) e o prendem girando num
  // redemoinho de bolso; de costas, as mãos no chão, o coice o devolve pelo mesmo lado
  KCB: {
    name: 'Redemoinho Curto', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, { p: 'vdvMule2', turn: 1 }], [1, { p: 'vdvWhirlSpin', turn: 1.2, gh: 0.3 }, 'o'], [3, { p: 'vdvWhirlSpin', turn: 1.6, gh: 0.8 }, 'snap'], [8, { p: 'vdvWhirlSpin', turn: 2.4, gh: 0.6 }, 'l'],
      [12, { p: 'vdvWhirlSpin', turn: 2.8, gh: 0.9 }, 'snap'], [18, { p: 'vdvWhirlSpin', turn: 3.4, gh: 0.6 }, 'l'], [24, { p: 'vdvHandsDown', turn: 3, gh: 0.4 }, 'o'],
      [31, { p: 'vdvDonkey', turn: 3, gh: 1 }, 'snap'], [37, { p: 'vdvDonkey', turn: 3 }], [46, { p: 'ready', turn: 2.4, gh: 0 }, 'o'], [56, { p: 'ready', turn: 2 }, 'sine'], [57, { p: 'ready', turn: 0 }, 'h'],
    ],
    hits: [
      { f: 3, n: 4, box: [-60, -200, 230, 200], dmg: 26, stun: 32, bstun: 12, kb: [-120, 0], stop: 4, h: 'mid', fx: 'vdvPull', sfx: 'vdvSwirl' },
      { f: 12, n: 4, box: [-60, -200, 230, 200], dmg: 28, stun: 34, bstun: 12, kb: [0, 0], pullTo: 70, stop: 4, h: 'mid', fx: 'vdvPull', sfx: 'vdvSwirl' },
      { f: 31, n: 4, seg: [VDV_HEEL_HIP, VDV_LEG_HIP], pad: 30, dmg: 80, stun: 36, bstun: 16, kb: [1020, -300], akb: [1020, -320], wb: true, stop: 10, h: 'mid', fx: 'vdvHeavy', sfx: 'vdvKnockHeavy', big: 2 },
    ],
    noPush: [3, 30],
    ev: [[3, 'vdvSwirlFx'], [12, 'vdvPocketWhirlFx'], [24, 'vdvDustFx'], [31, 'vdvGroundFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) vdvChase(F, O, 96, 560);
      if (!vdvCanHold(F, O)) return;
      F.vx = 0;
      // a sucção nunca cruza: o rival fica do lado de cá, a 70 ou mais; do segundo giro em diante, preso girando
      if (f >= 4 && f <= 30) {
        const ox = vdvOx(O), side = sgn(ox - F.x) || F.face, d = Math.max(70, Math.abs(ox - F.x));
        O.x = lerp(ox, F.x + side * (f < 12 ? d : Math.max(70, Math.min(d, 74))), 0.4); O.vx = 0;
        O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8 + vdvPre(O));
        const want = f >= 13 ? 'vdvWhirl' : 'hitMid';
        if (O.anim !== want && vdvOy(O) >= -2) playAnim(O, want);
      }
    },
    cancel: ['X'], cw: [35, 54],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Vendaval entra no elenco compilado (buildRoster)
CHAR_DEFS.vendaval = VDV_DEF;
