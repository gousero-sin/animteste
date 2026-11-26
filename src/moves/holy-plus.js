// BlackHoly — golpes por direção, os aéreos ↓ e o combo fluido neutro. O passo dobrado arrasta o pé e o chão vem até
// ele; a mão que sobe tira o queixo do chão; ↓ pesado (Espaguetificar) estica quem está no Horizonte e solta; ←
// pesado (Mão que Não Solta) é o gancho de costas da mão que traz o oponente de volta, de perto. O combo neutro é Três
// Marés: duas palmas e, na terceira, o peito dele afunda e o oponente é dobrado para dentro e solto de volta no lugar.
'use strict';

Object.assign(CHAR_DEFS.holy.poses, bhPoses({
  // passo dobrado: o pé da frente desliza (não pisa), o corpo chega depois e a palma entra baixa
  bhSlideW: { hip: [-12, -78], ln: 24, hd: 16, hF: [16, 24], hB: [6, 34], fF: [28, 0], fB: [-36, 0], aux: 0, nk: 0 },
  bhSlide: { hip: [26, -70], ln: 38, hd: 8, hF: [62, 2], hB: [-14, 30], fF: [74, 0], fB: [-38, 0], aux: 0, nk: 0, glow: 0.4 },
  bhSlideEnd: { hip: [20, -72], ln: 32, hd: 14, hF: [50, 16], hB: [-8, 32], fF: [70, 0], fB: [-40, 0], aux: 0, nk: 0 },
  // mão que sobe: a mão pendente sobe por baixo, curva, como quem tira algo do fundo
  bhRiseHandW: { hip: [-4, -62], ln: 32, hd: 18, hF: [28, 44], hB: [4, 38], fF: [36, 0], fB: [-34, 0], aux: 3, nk: 0 },
  bhRiseHand: { hip: [8, -86], ln: 6, hd: -10, hF: [50, -36], hB: [-16, 26], fF: [40, 0], fB: [-32, 0], aux: 0, nk: 0, glow: 0.5 },
  bhRiseHandTop: { hip: [8, -88], ln: -2, hd: -16, hF: [30, -56], hB: [-18, 28], fF: [38, 0], fB: [-30, 0], aux: 0, nk: 0 },
  // toque no chão: os dedos longos tocam o chão diante do pé do oponente
  bhGroundW: { hip: [-8, -62], ln: 34, hd: 18, hF: [10, 36], hB: [-6, 36], fF: [36, 0], fB: [-42, 0], aux: 0, nk: 0 },
  bhGround: { hip: [14, -46], ln: 50, hd: 10, hF: [63, 34], hB: [-24, 26], fF: [58, 0], fB: [-48, 0], aux: 0, nk: 0, glow: 0.3 },
  // costas da mão: o braço pendente gira e o dorso da mão bate, e ele escorrega para trás
  bhBackhandW: { hip: [-4, -80], ln: 18, hd: 14, hF: [-8, 26], hB: [-20, 30], fF: [30, 0], fB: [-32, 0], aux: 0, nk: 0 },
  bhBackhand: { hip: [-2, -78], ln: 22, hd: 8, hF: [62, -12], hB: [-28, 26], fF: [32, 0], fB: [-40, 0], aux: 1, nk: 0 },
  bhDrift: { hip: [-22, -82], ln: 10, hd: 16, hF: [40, 14], hB: [-24, 20], fF: [18, 0], fB: [-46, 0], aux: 0, nk: 0 },
  // espaguetificar: a garra estende, a maré pega, e as duas mãos puxam o espaço para o peito
  bhSpagW: { hip: [-6, -80], ln: 8, hd: 8, hF: [44, -10], hB: [-20, 10], fF: [32, 0], fB: [-34, 0], aux: 3, nk: 0, pl: 60, pa: 0, glow: 0.6 },
  bhSpagPull: { hip: [-18, -76], ln: -6, hd: 14, hF: [24, -14], hB: [20, -6], fF: [28, 0], fB: [-44, 0], aux: 3, nk: 3, pl: 90, pa: 0, glow: 1 },
  bhSpagLet: { hip: [10, -78], ln: 24, hd: 6, hF: [63, -6], hB: [40, 10], fF: [44, 0], fB: [-38, 0], aux: 0, nk: 0, pl: 40, pa: 0, glow: 0.6 },
  // mão que não solta: vira de lado, o dorso vai longe para trás e volta em gancho
  bhHookW: { hip: [-10, -80], ln: 8, hd: 10, hF: [-30, -10], hB: [16, 20], fF: [30, 0], fB: [-38, 0], aux: 3, nk: 0 },
  bhHook: { hip: [12, -78], ln: 26, hd: 6, hF: [63, -4], hB: [-20, 24], fF: [48, 0], fB: [-36, 0], aux: 3, nk: 0, pl: 40, pa: 160, glow: 0.8 },
  bhHookBack: { hip: [-8, -80], ln: 12, hd: 12, hF: [26, -6], hB: [-14, 28], fF: [34, 0], fB: [-40, 0], aux: 3, nk: 0, glow: 0.4 },
  // calcanhar pesado: o pé sobe por dentro e desce reto com o peso do peito em cima
  bhHeelW: { hip: [-6, -88], ln: 22, hd: 14, hF: [26, 20], hB: [-16, 28], fF: [30, -54], fB: [-20, 0], aux: 1, nk: 0 },
  bhHeel: { hip: [8, -86], ln: -8, hd: 18, hF: [10, 30], hB: [-30, 20], fF: [100, -52], fB: [-18, 0], aux: 1, nk: 1 },
  // joelho fundo: afunda inteiro e o joelho sobe com o núcleo atrás
  bhDeepKneeW: { hip: [-2, -64], ln: 30, hd: 18, hF: [26, 34], hB: [-10, 36], fF: [34, 0], fB: [-32, 0], aux: 1, nk: 1 },
  bhDeepKnee: { hip: [8, -98], ln: -10, hd: 4, hF: [16, -24], hB: [-28, 14], fF: [54, -64], fB: [-10, -6], aux: 1, nk: 1 },
  bhDeepKneeTop: { hip: [8, -100], ln: -16, hd: 0, hF: [6, -40], hB: [-30, 8], fF: [44, -84], fB: [-10, -10], aux: 1, nk: 1 },
  // coice curvo: vira de costas e o calcanhar sai em arco para trás
  bhCurlKickW: { hip: [-4, -88], ln: 16, hd: 10, hF: [26, 20], hB: [-24, 20], fF: [30, -48], fB: [-12, 0] },
  bhCurlKick: { hip: [6, -86], ln: 34, hd: 16, hF: [18, 32], hB: [-4, 34], fF: [24, 0], fB: [-98, -76], aux: 1, nk: 1 },
  // no ar ↓
  bhAirDownW: { hip: [0, -90], ln: 6, hd: 10, hF: [20, -30], hB: [-20, 4], fF: [20, -36], fB: [-12, -22] },
  bhAirDown: { hip: [0, -88], ln: 40, hd: 18, hF: [52, 34], hB: [-26, 18], fF: [22, -34], fB: [-14, -16], glow: 0.4 },
  bhCoreDropW: { hip: [0, -94], ln: -4, hd: -6, hF: [30, -54], hB: [-26, -52], fF: [20, -42], fB: [-10, -30], aux: 1, nk: 1, glow: 0.8 },
  bhCoreDrop: { hip: [0, -84], ln: 50, hd: 28, hF: [24, 22], hB: [18, 26], fF: [20, -4], fB: [-16, -6], aux: 1, nk: 1, glow: 1 },
  bhAirStomp: { hip: [0, -88], ln: -18, hd: 20, hF: [-6, -24], hB: [-38, -10], fF: [62, 14], fB: [-16, -36], aux: 1, nk: 1 },
  // ---- três marés ----
  bhTideA: { hip: [14, -74], ln: 30, hd: 8, hF: [63, -12], hB: [4, 30], fF: [50, 0], fB: [-32, 0], aux: 0, nk: 0, glow: 0.5 },
  bhTideB: { hip: [16, -74], ln: 32, hd: 8, hF: [10, 30], hB: [60, -10], fF: [52, 0], fB: [-34, 0], aux: 0, nk: 4, glow: 0.5 },
  bhSink: { hip: [-10, -72], ln: 50, hd: 30, hF: [40, -6], hB: [34, 0], fF: [36, 0], fB: [-36, 0], aux: 3, nk: 3, pl: 50, pa: 0, glow: 1 },
  bhSinkDeep: { hip: [-16, -68], ln: 58, hd: 36, hF: [22, -4], hB: [18, 2], fF: [34, 0], fB: [-38, 0], aux: 4, nk: 4, pl: 30, pa: 0, glow: 1 },
  bhReleaseW: { hip: [-14, -74], ln: 40, hd: 24, hF: [14, 6], hB: [12, 10], fF: [34, 0], fB: [-40, 0], aux: 4, nk: 4, glow: 1 },
  bhRelease: { hip: [22, -72], ln: 26, hd: 2, hF: [63, -10], hB: [58, 4], fF: [66, 0], fB: [-42, 0], aux: 0, nk: 0, glow: 1 },
  bhReleaseEnd: { hip: [16, -74], ln: 28, hd: 12, hF: [48, 16], hB: [40, 22], fF: [62, 0], fB: [-42, 0], aux: 0, nk: 0, glow: 0.2 },
}));

// espaguetificar: a maré só pega quem está no Horizonte; senão a garra fecha no vazio
function bhSpagStart(M, F, O, f) {
  if (f !== 13) return;
  if (Math.abs(O.x - F.x) < (F.bhSpagR || bhR(F.bhMass)) && O.hp > 0 && !BH_NO_ST.has(O.st)) spawnProjectile(M, F, O, 'bhTide', {});
  else emit(M, 'bhSpagMiss', F, { px: F.x + F.face * 120 });
}
// três marés: o oponente é dobrado para dentro do peito dele e volta para o mesmo lugar
function bhSinkHold(M, F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !bhHeld(F, O)) return;
  const u = (f - f0) / (f1 - f0), dip = Math.sin(u * Math.PI);
  bhHoldAt(O, F.x + F.face * (88 - dip * 26), -2 - dip * 26, 0.5, 'bhSpag');
}

Object.assign(MOVES.holy, {
  LF: {
    name: 'Passo Dobrado', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'bhSlideW', 'o'], [6, { p: 'bhSlide', gh: 0.6 }, 'snap'], [9, { p: 'bhSlide', gh: 0.3 }], [15, { p: 'bhSlideEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: BH_PALM, pad: 18, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'bhTap', sfx: 'bhTap' }],
    ev: [[3, 'bhSlideDust'], [6, 'bhTapFx']],
  },
  LU: {
    name: 'Mão que Sobe', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'bhRiseHandW', 'o'], [6, { p: 'bhRiseHand', gh: 0.6 }, 'snap'], [9, { p: 'bhRiseHandTop', gh: 0.5 }], [14, { p: 'bhRiseHandTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 4, seg: BH_PALM, pad: 20, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'bhUp', sfx: 'bhTap' }],
    ev: [[6, 'bhArcFx']],
  },
  LD: {
    name: 'Toque no Chão', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'bhGroundW', 'o'], [6, { p: 'bhGround', gh: 0.6 }, 'snap'], [9, 'bhGround'], [15, 'bhGroundW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: BH_PALM, pad: 18, dmg: 32, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'bhTap', sfx: 'bhTap' }],
    ev: [[6, 'bhSweepFx']],
  },
  LB: {
    name: 'Costas da Mão', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'bhBackhandW', 'o'], [5, { p: 'bhBackhand', gh: 0.7 }, 'snap'], [9, { p: 'bhBackhand', gh: 0.3 }], [14, { p: 'bhDrift', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 100], [6, -80], [9, -380], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: BH_PALM, pad: 20, dmg: 30, stun: 18, bstun: 12, kb: [260, 0], stop: 4, h: 'high', fx: 'bhTap', sfx: 'bhTap' }],
    ev: [[9, 'bhDriftFx']],
  },
  // a maré: com o oponente no Horizonte, o espaço entre os dois estica e solta
  HD: {
    name: 'Espaguetificar', s: 14, a: 8, r: 26, bhCost: BH_COST_SPAG,
    desc: 'Gasta 40 de Massa e só pega quem está dentro do Horizonte: a maré estica o oponente em direção a ele e solta, 96 de dano. Com 80 ou mais de Massa, não se bloqueia.',
    anim: [[0, 'ready'], [6, { p: 'bhSpagW', gh: 0.2 }, 'o'], [12, { p: 'bhSpagW', hF: [50, -12] }, 'sine'], [14, { p: 'bhSpagPull', gh: 1 }, 'snap'], [26, { p: 'bhSpagPull', hip: [-22, -76] }, 'sine'], [32, { p: 'bhSpagLet', gh: 0.6 }, 'o'], [48, 'ready', 'sine']],
    ev: [[6, 'bhGather'], [14, 'bhSpagFx']],
    script: bhSpagStart,
  },
  HB: {
    name: 'Mão que Não Solta', s: 13, a: 4, r: 22,
    anim: [[0, 'ready'], [6, { p: 'bhHookW', gh: 0.2 }, 'o'], [11, { p: 'bhHookW', hF: [-36, -14] }, 'sine'], [13, { p: 'bhHook', gh: 0.9 }, 'snap'], [17, 'bhHook'], [25, { p: 'bhHookBack', gh: 0.2 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [8, 140], [15, 40], [18, 0]],
    hits: [{ f: 13, n: 4, seg: BH_ARM_SIG, pad: 26, dmg: 70, stun: 30, bstun: 16, kb: [0, 0], pullTo: 90, stop: 8, h: 'mid', fx: 'bhHeavy', sfx: 'bhHeavy', big: 1, chip: 3 }],
    ev: [[11, 'bhHookArc']],
  },
  KF: {
    name: 'Calcanhar Pesado', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'bhHeelW', 'o'], [8, { p: 'bhHeel', gh: 0.7 }, 'snap'], [13, { p: 'bhHeel', gh: 0.3 }], [21, { p: 'bhHeelW', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [7, 360], [12, 140], [16, 0]],
    hits: [{ f: 8, n: 5, seg: BH_LEG_HIP, pad: 20, dmg: 56, stun: 24, bstun: 14, kb: [520, 0], stop: 6, h: 'mid', fx: 'bhKick', sfx: 'bhHeavy', big: 1 }],
    ev: [[8, 'bhOrbitArc']],
  },
  KU: {
    name: 'Joelho Fundo', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'bhDeepKneeW', 'o'], [8, { p: 'bhDeepKnee', gh: 0.7 }, 'snap'], [12, { p: 'bhDeepKneeTop', gh: 0.4 }], [20, { p: 'bhFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [8, 60]],
    impulse: [[8, -720, 60]],
    hits: [{ f: 8, n: 5, seg: BH_LEG_HIP, pad: 22, dmg: 52, stun: 30, kb: [70, -1100], akb: [70, -1040], stop: 6, h: 'mid', fx: 'bhKick', sfx: 'bhPalm', big: 1 }],
    ev: [[8, 'bhOrbitArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice Curvo', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'bhCurlKickW', turn: 0.5 }, 'i2'], [9, { p: 'bhCurlKick', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'bhCurlKick', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: BH_HEEL, pad: 20, dmg: 56, stun: 24, bstun: 15, kb: [520, 0], stop: 6, h: 'high', fx: 'bhKick', sfx: 'bhHeavy', big: 1 }],
    ev: [[9, 'bhOrbitArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Dedo que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'bhFall'], [3, 'bhAirDownW', 'o'], [5, { p: 'bhAirDown', gh: 0.5 }, 'snap'], [9, 'bhAirDown'], [20, 'bhFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: BH_PALM, pad: 20, dmg: 32, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'bhTap', sfx: 'bhTap' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Queda de Núcleo', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'bhFall'], [5, { p: 'bhCoreDropW', gh: 0.3 }, 'o'], [8, { p: 'bhCoreDrop', gh: 1 }, 'snap'], [22, { p: 'bhCoreDrop', gh: 0.5 }], [34, { p: 'bhFall', gh: 0 }, 'sine']],
    impulse: [[8, 1700, 50]],
    hits: [{ f: 8, n: 14, seg: [BH_PALM, BH_LEG], pad: 22, dmg: 60, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1080], gb: true, stop: 8, h: 'high', fx: 'bhHeavy', sfx: 'bhFall', big: 1 }],
    onLand(M, F, O) { emit(M, 'mvfx', F, { name: 'bhHardLand', o: {}, mv: 'JHD' }); void O; },
  },
  JKD: {
    name: 'Pisão Curvo', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'bhFall'], [4, { p: 'bhTuck' }, 'o'], [6, { p: 'bhAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'bhAirStomp', gh: 0.4 }], [32, 'bhFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: BH_LEG, pad: 22, dmg: 44, stun: 22, bstun: 14, kb: [280, -160], akb: [240, 600], stop: 5, h: 'high', fx: 'bhKick', sfx: 'bhPalm' }],
  },
  // ---------- combo fluido neutro: Três Marés ----------
  LC: {
    name: 'Três Marés', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'bhCurve'], [1, { p: 'bhTapW', gh: 0.2 }, 'o'], [3, { p: 'bhTideA', gh: 0.7 }, 'snap'], [6, 'bhTideA'],
      [8, { p: 'bhCurveW', gh: 0.2 }, 'o'], [10, { p: 'bhTideB', gh: 0.7 }, 'snap'], [13, 'bhTideB'],
      [15, { p: 'bhSink', gh: 0.6 }, 'o'], [18, { p: 'bhSink', gh: 0.9 }], [24, { p: 'bhSinkDeep', gh: 1 }, 'sine'], [29, { p: 'bhReleaseW', gh: 0.8 }, 'sine'],
      [33, { p: 'bhRelease', gh: 1 }, 'snap'], [38, 'bhRelease'], [45, { p: 'bhReleaseEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 120], [4, 40], [8, 110], [11, 30], [15, 0], [31, 0], [32, 260], [36, 80], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: BH_PALM, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'bhTap', sfx: 'bhTap' },
      { f: 10, n: 3, seg: BH_BACK, pad: 20, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' },
      { f: 17, n: 3, seg: BH_ARM_SIG, pad: 26, dmg: 22, stun: 36, bstun: 10, kb: [10, 0], stop: 4, h: 'mid', fx: 'bhSpiral', sfx: 'bhSpag', react: 'bhSpag' },
      { f: 33, n: 4, seg: BH_BOTH, pad: 30, dmg: 64, stun: 34, bstun: 16, kb: [300, -380], akb: [300, -420], gb: true, stop: 10, h: 'mid', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[3, 'bhTapFx'], [17, 'bhSinkFx'], [29, 'bhGather'], [33, 'bhReleaseFx']],
    script(M, F, O, f) { bhSinkHold(M, F, O, f, 18, 31); },
    cancel: ['X'], cw: [34, 50],
  },
});

// a maré do espaguetificar: nasce no oponente, estica (bhSpag) e solta
PROJ.bhTide = {
  life: 22, hits: 1, noClash: true, noReflect: true, limit: 1,
  hit: { dmg: 96, stun: 34, bstun: 18, kb: [260, -320], akb: [240, -420], stop: 12, h: 'mid', fx: 'bhSpiral', sfx: 'bhSpag', chip: 8, g: 30, big: 1, kd: true, react: 'bhSpag', bhFree: 1 },
  init(M, P, F, O) { P.target = O.slot; P.x = O.x; P.y = O.y - 100; P.face = sgn(O.x - F.x) || F.face; P.vx = 0; emit(M, 'bhTideOn', F, { target: O.slot, px: O.x, py: O.y - 100 }); },
  step(M, P) { const D = M.fighters[P.target]; P.x = D.x; P.y = D.y - 100; },
  box(P) { return [P.x - 70, P.y - 100, 140, 200]; },
  active(P) { return P.t >= 2 && P.t <= 8; },
};
