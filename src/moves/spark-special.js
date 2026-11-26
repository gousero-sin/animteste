// Faísca — especiais, golpes aéreos e o supremo. Especiais: Disco de Faísca (o chute atira um disco rente ao chão), Powerslide
// (investida deitada que passa por baixo de golpes altos), Grind (desliza riscando o chão e derruba), Ollie (anti-aéreo com o
// patim) e Contra-Curva (derrapa 180°, passa para trás do oponente e mantém a velocidade). Supremo: Última Volta. O tempo
// quase para, ela dá três voltas no palco inteiro, sobe as duas paredes, atravessa o oponente congelado e freia de costas. O
// tempo volta de uma vez e tudo bate junto.
'use strict';

const FSC_DISC_V = 980;
const FSC_CURVE_GAP = 96;        // a que distância ela sai do outro lado na Contra-Curva
const FSC_CURVE_EXIT = 680;      // sai pelo menos nesta velocidade

Object.assign(CHAR_DEFS.spark.poses, fscPoses({
  // disco de faísca: a perna arma de lado e o patim chicoteia o chão
  fscDiscW: { hip: [-8, -60], ln: 16, hd: -6, hF: [32, 6], hB: [-34, 12], fF: [18, -26], fB: [-30, 0] },
  fscDiscKick: { hip: [6, -56], ln: -14, hd: 4, hF: [8, 24], hB: [-40, 2], fF: [92, -14], fB: [-34, 0] },
  fscDiscEnd: { hip: [4, -60], ln: 10, hd: -4, hF: [24, 20], hB: [-32, 12], fF: [60, -6], fB: [-36, 0] },
  // powerslide: deita de costas, um patim à frente, a mão de trás riscando o chão
  fscSlideW: { hip: [-6, -46], ln: 26, hd: -10, hF: [22, 30], hB: [-20, 34], fF: [44, 0], fB: [-42, 0] },
  fscSlide: { hip: [8, -26], ln: -62, hd: 26, hF: [34, 8], hB: [-14, 36], fF: [94, -8], fB: [52, -2] },
  fscSlideKick: { hip: [12, -26], ln: -66, hd: 28, hF: [38, 2], hB: [-16, 36], fF: [100, -22], fB: [48, -2] },
  fscSlideUp: { hip: [0, -50], ln: 6, hd: 2, hF: [26, 26], hB: [-28, 28], fF: [40, 0], fB: [-42, 0] },
  // grind: agacha sobre o patim da frente, a mão desce e a outra sobe para o equilíbrio
  fscGrindW: { hip: [-8, -56], ln: 20, hd: -8, hF: [28, 12], hB: [-30, 2], fF: [40, 0], fB: [-44, 0] },
  fscGrind: { hip: [14, -38], ln: 34, hd: -22, hF: [40, 50], hB: [-50, -22], fF: [60, 0], fB: [-44, -10] },
  fscGrindEnd: { hip: [8, -52], ln: 22, hd: -10, hF: [30, 28], hB: [-36, 4], fF: [50, 0], fB: [-40, 0] },
  // ollie: agacha fundo e os dois patins sobem na frente do corpo
  fscOllieW: { hip: [-4, -40], ln: 30, hd: -14, hF: [14, 40], hB: [-24, 34], fF: [32, 0], fB: [-32, 0] },
  fscOllie: { hip: [0, -96], ln: -24, hd: -10, hF: [36, -8], hB: [-36, -12], fF: [70, -74], fB: [30, -44] },
  fscOllieTop: { hip: [0, -98], ln: -8, hd: -6, hF: [40, -22], hB: [-38, -24], fF: [42, -72], fB: [12, -40] },
  // contra-curva: deita para dentro da curva, o corpo vira, e os patins soltam faísca de lado
  fscCurveW: { hip: [-14, -50], ln: -14, hd: 8, hF: [30, 0], hB: [-46, -6], fF: [40, 0], fB: [-36, 0] },
  fscCurve: { hip: [2, -44], ln: 22, hd: -10, hF: [50, 16], hB: [-42, -24], fF: [36, 0], fB: [-48, -6], gh: 0.8 },
  fscCurveKick: { hip: [8, -60], ln: -12, hd: 4, hF: [14, 22], hB: [-40, 8], fF: [84, -30], fB: [-40, 0] },
  fscCurveOut: { hip: [-8, -60], ln: 2, hd: -2, hF: [28, 22], hB: [-30, 16], fF: [34, 0], fB: [-44, 0] },
  // ---- no ar ----
  fscAirJabW: { hip: [0, -84], ln: 4, hd: 2, hF: [10, -14], hB: [-24, 8], fF: [28, -36], fB: [-14, -24] },
  fscAirJab: { hip: [0, -82], ln: 24, hd: 2, hF: [62, 4], hB: [-30, 4], fF: [20, -40], fB: [-24, -20] },
  fscAirKnW: { hip: [0, -82], ln: 16, hd: 0, hF: [22, 14], hB: [-22, 16], fF: [24, -48], fB: [-8, -30] },
  fscAirKn: { hip: [0, -82], ln: -14, hd: 4, hF: [18, 12], hB: [-24, 16], fF: [84, -30], fB: [-8, -36] },
  fscAirSoleW: { hip: [0, -86], ln: 18, hd: 8, hF: [20, 20], hB: [-6, 24], fF: [26, -52], fB: [2, -46] },
  fscAirSole: { hip: [0, -80], ln: -26, hd: 10, hF: [-8, -4], hB: [-30, -12], fF: [82, -20], fB: [62, -6] },
  fscAirElbW: { hip: [0, -86], ln: -6, hd: -2, hF: [12, -40], hB: [-22, -16], fF: [24, -34], fB: [-12, -18] },
  fscAirElb: { hip: [0, -82], ln: 30, hd: 12, hF: [42, 28], hB: [-20, 8], fF: [18, -38], fB: [-14, -24] },
  fscIndyW: { hip: [0, -84], ln: 30, hd: 12, hF: [38, 34], hB: [-26, -10], fF: [34, -44], fB: [-8, -32] },
  fscIndy: { hip: [0, -86], ln: 8, hd: 16, hF: [24, 44], hB: [-30, 4], fF: [34, 18], fB: [-30, 6] },
  fscRakeW: { hip: [0, -86], ln: 2, hd: 2, hF: [24, -8], hB: [-30, -8], fF: [34, -46], fB: [-12, -36] },
  fscRake: { hip: [0, -80], ln: -34, hd: 14, hF: [-8, -22], hB: [-28, -8], fF: [66, 14], fB: [-20, -40] },
  fscAirDiscW: { hip: [0, -84], ln: -8, hd: 4, hF: [24, -4], hB: [-30, 4], fF: [12, -48], fB: [-20, -22] },
  fscAirDisc: { hip: [0, -82], ln: 10, hd: 6, hF: [14, 18], hB: [-36, -2], fF: [78, 2], fB: [-24, -30] },
  fscStompW: { hip: [0, -92], ln: -4, hd: -14, hF: [36, -30], hB: [-36, -30], fF: [30, -56], fB: [-6, -48] },
  fscStomp: { hip: [0, -84], ln: 22, hd: 20, hF: [38, 8], hB: [-40, 2], fF: [20, 12], fB: [-20, 12] },
  // ---- supremo ----
  fscXCrouch: { hip: [-12, -44], ln: 44, hd: -30, hF: [-6, 40], hB: [-34, 26], fF: [36, 0], fB: [-56, 0], gh: 0.2 },
  fscXGo: { hip: [36, -52], ln: 50, hd: -32, hF: [-16, 22], hB: [-44, 6], fF: [76, 0], fB: [-54, -6], gh: 1 },
  fscXBall: { hip: [0, -62], ln: 40, hd: -22, hF: [-14, 26], hB: [-34, 14], fF: [24, 0], fB: [-30, 0], gh: 0.9 },
  fscXBrake: { hip: [-24, -48], ln: -26, hd: 14, hF: [26, -4], hB: [-48, -22], fF: [40, 0], fB: [-28, 0] },
  fscXStand: { hip: [-4, -70], ln: 6, hd: -4, hF: [22, 26], hB: [-22, 28], fF: [24, 0], fB: [-28, 0] },
  fscXHand: { hip: [-2, -72], ln: 4, hd: 12, hF: [30, -40], hB: [-22, 28], fF: [24, 0], fB: [-28, 0] },
}));

const FSC_AIR = 'fscFall';

Object.assign(MOVES.spark, {
  // disco de faísca: um chute chicoteado arranca do chão um disco que corre rente
  SN: {
    name: 'Disco de Faísca', s: 11, a: 3, r: 18, special: true,
    desc: 'O chute arranca do chão um disco de faísca que corre rente. Com Embalo, voa mais rápido.',
    anim: [[0, 'ready'], [6, { p: 'fscDiscW', gh: 0.2 }, 'o'], [11, { p: 'fscDiscKick', gh: 1 }, 'snap'], [14, 'fscDiscKick'], [22, 'fscDiscEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [8, 60], [12, 120], [16, 0]],
    proj: [[11, 'fscDisc']],
    ev: [[11, 'fscDiscFx']],
    cancel: ['X'], cw: [11, 24],
  },
  // powerslide: deita, passa por baixo de golpes altos e por baixo do próprio oponente
  SF: {
    name: 'Powerslide', s: 8, a: 18, r: 14, special: true, noPush: [8, 26],
    desc: 'Investida deitada: passa por baixo de golpes altos e do próprio oponente. Quem está de pé é lançado pelas pernas.',
    anim: [[0, 'ready'], [4, { p: 'fscSlideW', gh: 0.2 }, 'o'], [8, { p: 'fscSlide', gh: 0.9 }, 'snap'], [12, { p: 'fscSlideKick', gh: 0.8 }], [22, { p: 'fscSlide', gh: 0.5 }], [28, { p: 'fscSlideUp', gh: 0.1 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [8, 1180], [20, 860], [27, 300], [32, 0]],
    hits: [{ f: 8, n: 16, seg: [FSC_LEG, FSC_LEG_HIP], pad: 20, dmg: 62, stun: 26, bstun: 15, kb: [90, -760], akb: [120, -620], stop: 7, h: 'low', fx: 'fscGrind', sfx: 'fscGrind', big: 1, chip: 3 }],
    ev: [[6, 'fscPush'], [8, 'fscSlideFx']],
    cancel: ['X'], cw: [8, 30],
  },
  // grind: risca o chão inteiro, solta um leque de faísca à frente, derruba. O rastro fica, com ou sem Embalo
  SD: {
    name: 'Grind', s: 9, a: 16, r: 14, special: true,
    desc: 'Desliza agachada riscando o chão e lançando faísca: golpe baixo que derruba, e o risco fica no chão mesmo sem Embalo.',
    anim: [[0, 'ready'], [5, { p: 'fscGrindW', gh: 0.2 }, 'o'], [9, { p: 'fscGrind', gh: 0.8 }, 'snap'], [24, { p: 'fscGrind', hip: [12, -34], gh: 0.4 }], [30, { p: 'fscGrindEnd', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [9, 980], [20, 760], [27, 240], [31, 0]],
    proj: [[10, 'fscSpray'], [17, 'fscSpray']],
    hits: [{ f: 9, n: 16, seg: [FSC_LEG, FSC_ARM], pad: 20, dmg: 56, stun: 24, bstun: 14, kb: [240, 0], kd: true, stop: 7, h: 'low', fx: 'fscGrind', sfx: 'fscGrind', big: 1, chip: 3 }],
    ev: [[9, 'fscGrindFx'], [14, 'fscGrindFx'], [19, 'fscGrindFx']],
    script(M, F, O, f) { if (f >= 9 && f <= 26) fscLayTrail(M, F); },
    cancel: ['X'], cw: [9, 30],
  },
  // ollie: anti-aéreo. Agacha, os patins sobem na frente e levam quem estiver em cima. Invulnerável no início
  SU: {
    name: 'Ollie', s: 6, a: 7, r: 20, special: true, landEnds: true, landLag: 6,
    desc: 'Anti-aéreo: agacha e salta com os patins na frente, invulnerável no início.',
    anim: [[0, 'ready'], [3, { p: 'fscOllieW', gh: 0.2 }, 'o'], [6, { p: 'fscOllie', gh: 1 }, 'snap'], [12, { p: 'fscOllieTop', gh: 0.5 }], [22, { p: 'fscFall', gh: 0 }, 'o'], [33, 'fscFall', 'sine']],
    inv: [1, 7],
    impulse: [[6, -1020]],
    hits: [{ f: 6, n: 7, seg: [FSC_LEG, ['kB', 'fB']], pad: 24, dmg: 62, stun: 28, bstun: 14, kb: [60, -920], akb: [60, -880], stop: 7, h: 'mid', fx: 'fscKick', sfx: 'fscOllie', big: 1, chip: 2, jp: 0 }],
    ev: [[6, 'fscOllieFx']],
    jc: true, cancel: ['X'], cw: [6, 22],
  },
  // contra-curva: derrapa 180°, passa para trás do oponente e sai mantendo a velocidade
  SB: {
    name: 'Contra-Curva', s: 5, a: 13, r: 12, special: true, cd: 170, noCarry: true, noPush: [4, 20], inv: [4, 16],
    desc: 'Derrapa 180°, passa para trás do oponente sem ser tocada e sai mantendo a velocidade. O calcanhar da curva acerta quem está ali. Tem recarga.',
    anim: [[0, 'ready'], [3, { p: 'fscCurveW', gh: 0.3 }, 'o'], [8, { p: 'fscCurve', gh: 0.9 }], [13, { p: 'fscCurve', hip: [6, -44], gh: 0.9 }, 'l'], [15, { p: 'fscCurveKick', gh: 0.6 }, 'snap'], [18, { p: 'fscCurveKick', gh: 0.3 }], [30, 'fscCurveOut', 'sine']],
    hits: [{ f: 15, n: 3, seg: FSC_LEG_HIP, pad: 30, dmg: 40, stun: 24, bstun: 14, kb: [420, 0], stop: 5, h: 'mid', fx: 'fscKick', sfx: 'fscKick' }],
    ev: [[4, 'fscCurveFx'], [10, 'fscCurveFx']],
    script(M, F, O, f) {
      if (f === 1) { F.fscCurveV = Math.max(Math.abs(F.fscPrevV), FSC_CURVE_EXIT); F.fscCurveS = sgn(O.x - F.x) || F.face; }
      fscGlideTo(F, f, 4, 13, fscOtherSide(F, O, FSC_CURVE_GAP), 'sine');
      if (f === 13) { F.face = -F.fscCurveS; fscTrick(M, F, 'CONTRA-CURVA', 240, true); }
      if (f >= 17) F.vx = F.fscCurveS * F.fscCurveV;
      if (f === 17) emit(M, 'mvfx', F, { name: 'fscCurveFx', o: {}, mv: 'SB' });
    },
    cancel: ['X'], cw: [15, 26],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Soco de Salto', s: 5, a: 4, r: 10, air: true, landLag: 4,
    anim: [[0, FSC_AIR], [3, 'fscAirJabW', 'o'], [5, { p: 'fscAirJab', gh: 0.5 }, 'snap'], [9, 'fscAirJab'], [19, FSC_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: FSC_ARM, pad: 18, dmg: 26, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'fscHit', sfx: 'fscHit' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 15],
  },
  JK: {
    name: 'Joelhada de Rampa', s: 6, a: 6, r: 10, air: true, landLag: 4,
    anim: [[0, FSC_AIR], [4, 'fscAirKnW', 'o'], [6, { p: 'fscAirKn', gh: 0.6 }, 'snap'], [12, 'fscAirKn'], [22, FSC_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: FSC_LEG_HIP, pad: 20, dmg: 38, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'fscKick', sfx: 'fscKick' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 17],
  },
  // sola dupla: as duas fileiras de rodas no peito
  JH: {
    name: 'Sola Dupla', s: 8, a: 8, r: 13, air: true, landLag: 6,
    anim: [[0, FSC_AIR], [4, { p: 'fscAirSoleW', gh: 0.2 }, 'o'], [8, { p: 'fscAirSole', gh: 1 }, 'snap'], [16, { p: 'fscAirSole', gh: 0.3 }], [29, FSC_AIR, 'sine']],
    hits: [{ f: 8, n: 8, seg: [FSC_LEG, FSC_HEEL], pad: 24, dmg: 52, stun: 22, kb: [260, -220], akb: [240, 840], gb: true, stop: 8, h: 'high', fx: 'fscHitBig', sfx: 'fscWheelHit', big: 1 }],
    ev: [[8, 'fscWheelFlash']],
    cancel: ['JS', 'JSD'], cw: [8, 22],
  },
  // disco aéreo: o patim corta o ar e atira o disco em diagonal
  JS: {
    name: 'Disco Cadente', s: 8, a: 3, r: 15, air: true, special: true, landLag: 6,
    desc: 'No ar: o patim corta o ar e atira o disco de faísca em diagonal. Ela ganha um pouco de altura.',
    anim: [[0, FSC_AIR], [4, { p: 'fscAirDiscW', gh: 0.2 }, 'o'], [8, { p: 'fscAirDisc', gh: 0.9 }, 'snap'], [11, 'fscAirDisc'], [26, FSC_AIR, 'sine']],
    impulse: [[8, -160]],
    proj: [[8, 'fscDiscAir']],
    ev: [[8, 'fscDiscFx']],
  },
  JLD: {
    name: 'Cotovelada de Queda', s: 5, a: 4, r: 10, air: true, landLag: 4,
    anim: [[0, FSC_AIR], [3, 'fscAirElbW', 'o'], [5, { p: 'fscAirElb', gh: 0.6 }, 'snap'], [9, 'fscAirElb'], [19, FSC_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: FSC_ARM, pad: 20, dmg: 28, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'fscHit', sfx: 'fscHit' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 15],
  },
  // indy cravado: agarra o patim no alto, solta e crava os dois no chão
  JHD: {
    name: 'Indy Cravado', s: 8, a: 14, r: 10, air: true, landEnds: true, landLag: 9,
    anim: [[0, FSC_AIR], [5, { p: 'fscIndyW', gh: 0.3 }, 'o'], [8, { p: 'fscIndy', gh: 1 }, 'snap'], [22, { p: 'fscIndy', gh: 0.5 }], [32, { p: FSC_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1620]],
    hits: [{ f: 8, n: 14, seg: [FSC_LEG, FSC_HEEL], pad: 22, dmg: 54, stun: 24, bstun: 15, kb: [200, -300], akb: [120, 1080], gb: true, stop: 8, h: 'high', fx: 'fscHitBig', sfx: 'fscStomp', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'fscShock', { side: 1 }); spawnProjectile(M, F, O, 'fscShock', { side: -1 }); emit(M, 'mvfx', F, { name: 'fscStompFx', o: {}, mv: 'JHD' }); },
  },
  // riscada no ar: desce de lado com a roda na frente e quica no alvo
  JKD: {
    name: 'Riscada no Ar', s: 6, a: 16, r: 9, air: true, landEnds: true, landLag: 5,
    anim: [[0, FSC_AIR], [4, { p: 'fscRakeW' }, 'o'], [6, { p: 'fscRake', gh: 0.8 }, 'snap'], [22, { p: 'fscRake', gh: 0.4 }], [31, FSC_AIR, 'sine']],
    impulse: [[6, 1180, 980]],
    hitBounce: [260, 800],
    hits: [{ f: 6, n: 16, seg: FSC_LEG, pad: 22, dmg: 40, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'fscKick', sfx: 'fscWheelHit' }],
  },
  // pisada de patins: os dois patins juntos, de cima. O pouso abre faísca para os dois lados
  JSD: {
    name: 'Pisada de Patins', s: 8, a: 12, r: 10, air: true, special: true, landEnds: true, landLag: 8,
    desc: 'Cai com os dois patins juntos. O pouso abre um leque de faísca para os dois lados. Quanto mais Embalo, mais longe a faísca vai.',
    anim: [[0, FSC_AIR], [4, { p: 'fscStompW', gh: 0.2 }, 'o'], [8, { p: 'fscStomp', gh: 1 }, 'snap'], [20, { p: 'fscStomp', gh: 0.6 }], [30, FSC_AIR, 'sine']],
    impulse: [[8, 1520]],
    hits: [{ f: 8, n: 12, seg: [FSC_LEG, FSC_HEEL], pad: 24, dmg: 50, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 880], gb: true, stop: 7, h: 'high', fx: 'fscHitBig', sfx: 'fscStomp', big: 1, chip: 3 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'fscShock', { side: 1, big: true }); spawnProjectile(M, F, O, 'fscShock', { side: -1, big: true }); emit(M, 'mvfx', F, { name: 'fscStompFx', o: {}, mv: 'JSD' }); },
  },

  // ---------- supremo ----------
  // ela agacha fundo enquanto o tempo para, e sai com tudo: quem encostar entra na volta
  X: {
    name: 'Última Volta', super: true, special: true, freeze: 34, noCarry: true,
    desc: 'O tempo quase para. Três voltas no palco inteiro, pelas duas paredes, atravessando o oponente congelado. O tempo volta de uma vez e tudo bate junto. Mais Embalo, mais dano.',
    s: 36, a: 8, r: 26,
    anim: [
      [0, 'ready'], [10, { p: 'fscAdjust' }, 'o'], [20, { p: 'fscPhones' }, 'o'], [28, { p: 'fscXCrouch' }, 'o'], [35, { p: 'fscXCrouch', hip: [-16, -40] }],
      [36, { p: 'fscXGo', gh: 1 }, 'snap'], [44, 'fscXGo'], [70, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [34, 0], [36, 1700], [44, 900], [52, 0]],
    hits: [{ f: 36, n: 8, box: [-20, -220, 260, 220], dmg: 24, stun: 40, bstun: 24, kb: [60, -200], stop: 8, h: 'mid', fx: 'fscHitBig', sfx: 'fscHitBig', chip: 20, g: 50, big: 2, cine: 'fscUltima0' }],
    ev: [[20, 'fscXPhones'], [36, 'fscXLaunch']],
  },
});

// ---------- projéteis ----------
// o disco corre rente ao chão, com o Embalo de quem chutou
PROJ.fscDisc = {
  life: 72, hits: 1, rehit: 18,
  hit: { dmg: 38, stun: 22, bstun: 12, kb: [320, 0], akb: [320, -320], stop: 5, h: 'low', fx: 'fscDiscHit', sfx: 'fscDiscHit', chip: 3, g: 14 },
  init(M, P, F) { P.x = F.x + F.face * 90; P.y = -22; P.face = F.face; P.vx = F.face * (FSC_DISC_V + (F.fscRoll || 0) * 3); P.vy = 0; },
  box(P) { return [P.x - 34, P.y - 24, 68, 46]; },
};
PROJ.fscDiscAir = {
  life: 50, hits: 1,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [260, -120], akb: [220, -300], stop: 5, h: 'high', fx: 'fscDiscHit', sfx: 'fscDiscHit', chip: 3, g: 12 },
  init(M, P, F) { const a = 34 * DEG; P.x = F.x + F.face * 74; P.y = F.y - 70; P.face = F.face; P.vx = F.face * Math.cos(a) * 1060; P.vy = Math.sin(a) * 1060; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    // tocou o chão: corre rente, como o disco do chão
    if (P.y >= -22) { P.y = -22; P.vy = 0; P.vx *= 0.98; }
  },
  box(P) { return [P.x - 30, P.y - 22, 60, 44]; },
};
// o leque de faísca do Grind: curto, baixo, à frente dela
PROJ.fscSpray = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 16, stun: 16, bstun: 8, kb: [160, 0], stop: 3, h: 'low', fx: 'fscGrind', sfx: 'fscGrind', chip: 2, g: 6 },
  init(M, P, F) { P.x = F.x + F.face * 96; P.y = -14; P.face = F.face; P.vx = F.vx + F.face * 240; },
  box(P) { const r = 44 + P.t * 7; return [P.x - r, -46, r * 2, 46]; },
};
// o tremor de faísca do pouso: corre rente ao chão para um lado
PROJ.fscShock = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 20, bstun: 10, kb: [300, -420], stop: 5, h: 'low', fx: 'fscGrind', sfx: 'fscGrind', chip: 3, g: 10 },
  init(M, P, F, O, o) {
    P.face = o.side || 1; P.x = F.x; P.y = 0;
    P.o.reach = (o.big ? 20 : 14) + (F.fscRoll || 0) * 0.08;
  },
  box(P) { const r = 50 + P.t * P.o.reach; return P.face > 0 ? [P.x, -70, r, 70] : [P.x - r, -70, r, 70]; },
};

// ---------- cinemática do supremo: Última Volta ----------
// a volta é uma elipse que encosta nas duas paredes e no chão, embaixo do oponente; o corpo gira junto com a curva
const FSC_X_LAPS = [[10, 62], [62, 102], [102, 132]];     // [início, fim] de cada volta, cada vez mais rápida
const FSC_X_RY = 250;
const FSC_X_BRAKE_END = 162;
const FSC_X_FINAL = 204;
const FSC_X_LEN = 276;
const FSC_X_HIP = 62;
const FSC_X_PASS_DMG = [38, 42, 46, 52];                  // os quatro acertos congelados (uma passagem na entrada, três nas voltas)
const FSC_X_FINAL_DMG = 92;
const FSC_X_TIERS = [[100, 72], [75, 54], [50, 36], [25, 18], [0, 0]];  // Embalo mínimo → dano extra

function fscUltimaId(F) {
  const r = F.fscRoll || 0;
  const i = FSC_X_TIERS.findIndex(t => r >= t[0]);
  return 'fscUltima' + (FSC_X_TIERS.length - 1 - i);
}
function fscLapTrack(vx, f, x0) {
  const lim = ARENA.half - ARENA.wallPad - FSC_X_HIP - 4;
  const a = [[0, x0, 0], [FSC_X_LAPS[0][0], vx, 0, 'i2']];
  const Rp = lim - f * vx, Rn = lim + f * vx;   // raio para a frente dela e para trás
  for (const [f0, f1] of FSC_X_LAPS) {
    for (let k = f0 + 2; k <= f1; k += 2) {
      const u = (k - f0) / (f1 - f0), th = u * TAU;
      const c = Math.sin(th);
      a.push([k, vx + f * (c >= 0 ? Rp : Rn) * c, -FSC_X_RY * (1 - Math.cos(th)), 'l']);
    }
  }
  // freia longe, de costas para ele
  const stop = clamp(vx + f * 520, -lim, lim);
  a.push([FSC_X_LAPS[2][1] + 10, lerp(vx, stop, 0.55), 0, 'l'], [FSC_X_BRAKE_END, stop, 0, 'o2'], [FSC_X_LEN, stop, 0]);
  return a;
}

CHAR_DEFS.spark.anims['cine.fscUltima'] = {
  k: [
    [0, { p: 'fscXGo', rot: 0 }], [10, { p: 'fscXBall', rot: 0 }, 'l'], [62, { p: 'fscXBall', rot: -360 }, 'l'], [102, { p: 'fscXBall', rot: -720 }, 'l'], [132, { p: 'fscXBall', rot: -1080 }, 'l'],
    [140, { p: 'fscXBrake', rot: -1080 }, 'o'], [FSC_X_BRAKE_END, { p: 'fscXBrake', rot: -1080, hip: [-28, -44] }], [174, { p: 'fscXStand', rot: -1080 }, 'o'], [194, { p: 'fscXStand', rot: -1080, hd: 2 }, 'sine'],
    [200, { p: 'fscXHand', rot: -1080 }, 'o'], [FSC_X_FINAL, { p: 'fscXHand', rot: -1080, hF: [32, -44] }], [226, { p: 'fscXHand', rot: -1080, hd: -6 }, 'sine'], [250, { p: 'fscFist', rot: -1080 }, 'o'], [FSC_X_LEN, { p: 'ready', rot: -1080 }, 'sine'],
  ],
  blend: 1,
};

// a cena é a mesma; o Embalo só muda o quanto dói. Por isso cada faixa de Embalo tem o próprio roteiro (determinístico)
function fscBuildUltima(bonus) {
  const events = [
    [2, 'fscXStop'], [10, 'fscXLap', { n: 1 }], [62, 'fscXLap', { n: 2 }], [102, 'fscXLap', { n: 3 }],
    [10, 'fscXPass', { n: 0 }], [62, 'fscXPass', { n: 1 }], [102, 'fscXPass', { n: 2 }], [132, 'fscXPass', { n: 3 }],
    [23, 'fscXWall', { side: 1 }], [49, 'fscXWall', { side: -1 }], [72, 'fscXWall', { side: 1 }], [92, 'fscXWall', { side: -1 }], [110, 'fscXWall', { side: 1 }], [125, 'fscXWall', { side: -1 }],
    [134, 'fscXBrakeFx'], [166, 'fscXSilence'], [FSC_X_FINAL - 8, 'fscXSnap'], [FSC_X_FINAL, 'fscXBack'],
    [FSC_X_LEN - 18, 'fscXEnd'],
    ...FSC_X_PASS_DMG.map(dmg => [FSC_X_FINAL, 'dmg', { dmg, fx: 'fscHitBig', sfx: 'fscHitBig', big: 1 }]),
  ];
  if (bonus) events.push([FSC_X_FINAL, 'dmg', { dmg: bonus, fx: 'fscHitBig', sfx: 'fscHitBig', big: 1 }]);
  return {
    len: FSC_X_LEN, aAnim: 'cine.fscUltima',
    vAnim: [[0, 'fscFrozen'], [FSC_X_FINAL - 1, 'airHit']],
    setup(M, A, D) {
      const f = A.face, lim = ARENA.half - ARENA.wallPad;
      const vx = clamp(D.x, -lim + 420, lim - 420);
      return { a: fscLapTrack(vx, f, A.x), v: [[0, D.x, D.y], [10, vx, Math.min(-2, D.y) * 0.4, 'o'], [FSC_X_FINAL, vx, Math.min(-2, D.y) * 0.3]] };
    },
    events,
    final: { f: FSC_X_FINAL, impact: { ink: [20, 14, 12], paper: [255, 196, 120] }, hit: { dmg: FSC_X_FINAL_DMG, stun: 44, kb: [860, -900], akb: [860, -900], wb: true, stop: 20, h: 'high', fx: 'fscHuge', sfx: 'fscFinal', big: 2 } },
    cam: [[0, 'victim', 1.1], [10, 'victim', 0.62], [24, 'mid', 0.5], [132, 'mid', 0.5], [150, 'attacker', 0.9], [166, 'attacker', 1.5], [FSC_X_FINAL - 6, 'attacker', 1.6], [FSC_X_FINAL, 'victim', 0.8], [226, 'mid', 0.74], [FSC_X_LEN, 'mid', 1]],
  };
}
FSC_X_TIERS.slice().reverse().forEach((t, i) => { CINE['fscUltima' + i] = fscBuildUltima(t[1]); });

// ---------- IA ----------
// nunca fica parada: chega rolando, bate com golpe que ainda não usou, sai e volta. Usa a parede para ganhar Embalo, e na Zona
// só ataca. Se o oponente está golpeando por perto, deixa a defesa normal decidir
const FSC_AI_REACH = 124;        // até onde o golpe de abertura alcança, parada
const FSC_AI_PIPE_ROOM = 470;   // chão que ela precisa para pegar velocidade indo para longe
function fscAiFreshRoute(AI, F, routes) {
  const C = charOf(F);
  const fresh = routes.filter(r => !F.fscLast.includes(r[0]) && C.moves[r[0]] && !(F.cd[r[0]] > 0));
  return aiPick(AI, fresh.length ? fresh : routes);
}
function fscAiHook(AI, M, F, O, dist) {
  const R = () => aiRand(AI);
  fscInit(M, F, O);
  const lim = fscLim(), toward = O.x > F.x ? IN.RIGHT : IN.LEFT, away = toward === IN.RIGHT ? IN.LEFT : IN.RIGHT;
  const speed = Math.abs(F.vx), data = AI_DATA.spark, zone = fscInZone(F);
  // golpe vindo, projétil vindo ou oponente no ar: a defesa e o anti-aéreo do plano normal decidem antes das manobras
  const danger = (O.st === 'attack' && dist < 300) || O.y < -60 || (oppRecovering(O) && dist < 260) || M.projectiles.some(P => P.owner === O.slot && !PROJ[P.type].solid && Math.abs(P.x - F.x) < 380);
  // supremo: vale mais com Embalo, não precisa esperar a abertura perfeita
  if (F.meter >= 100 && dist < 420 && !danger && F.fscRoll >= 50 && O.y > -120 && R() < 0.06) return IN.SUPER;
  // chegou embalada: bate já, com o que ainda não repetiu (é assim que ela nunca passa direto)
  // o golpe rolando chega mais longe: quanto mais rápido, de mais longe ela começa
  const toward2 = F.vx * sgn(O.x - F.x) > 0 ? speed : 0;
  if (dist < FSC_AI_REACH + toward2 * 0.13 && O.y > -130 && !danger && !FSC_HELD.has(O.st) && O.st !== 'down' && O.st !== 'getup') {
    const go = toward2 > 300 ? 0.4 : 0.16;
    if (R() < go * AI.cfg.aggr * AI.cfg.combo + (zone ? 0.1 : 0)) return aiStartCombo(AI, M, F, O, fscAiFreshRoute(AI, F, data.combos));
  }
  if (danger) return undefined;
  // encurralada e parada é quando ela é fraca: passa por baixo ou por trás
  const cornered = Math.abs(F.x) > lim - 180 && sgn(F.x) === sgn(F.x - O.x);
  if (cornered && dist < 240 && !(F.cd.SB > 0) && R() < 0.05) return aiPress(AI, F, 'SB');
  if (cornered && dist < 300 && R() < 0.03) return aiPress(AI, F, 'SF');
  // parada por perto: sai rolando para voltar com velocidade
  if (!zone && dist < 260 && speed < 180 && R() < 0.05) {
    const dir = Math.abs(F.x - O.x) > 0 && Math.abs(F.x) < lim - 260 ? away : toward;
    AI.plan = [{ bits: dir, n: 14 + Math.floor(R() * 14) }, { bits: toward, n: 16 }];
    return dir;
  }
  // a parede: vai embalando, sobe, e o golpe da saída vem junto. Só se há chão bastante para chegar na velocidade
  if (!zone && F.fscRoll < 88 && dist > 130 && speed < 700 && R() < 0.035) {
    const side = F.x >= O.x ? IN.RIGHT : IN.LEFT, sideS = side === IN.RIGHT ? 1 : -1;
    const room = lim - F.x * sideS, along = F.vx * sideS;
    if (room > FSC_AI_PIPE_ROOM - Math.max(0, along) * 0.4 && Math.abs(sideS * lim - O.x) < ARENA.maxSep - 30) {
      const n = clamp(Math.round(room / 13), 26, 72);
      AI.plan = [{ bits: side, n }, { bits: 0, n: 24 }, { bits: aiPick(AI, [IN.KICK, IN.LIGHT, IN.HEAVY]), n: 2 }, { bits: 0, n: 3 }];
      return side;
    }
  }
  // de longe, um disco de vez em quando; rolando, investida
  if (dist > 380 && !ownProjectiles(M, F.slot) && R() < 0.012) return aiPress(AI, F, 'SN');
  if (dist > 220 && dist < 520 && speed > 500 && R() < 0.03) return aiPress(AI, F, aiPick(AI, ['SF', 'SD', 'HF']));
  // o resto (defesa de longe, anti-aéreo, punição, projéteis e a caminhada para a frente) é o plano normal, que também a mantém rolando
  return undefined;
}
Object.assign(AI_DATA.spark, {
  aiHook: fscAiHook,
  combos: AI_DATA.spark.combos.concat([['L1', 'L2', 'SD'], ['K', 'SF'], ['L1', 'L2', 'L3', 'SF'], ['HF', 'SN'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']]),
  punish: AI_DATA.spark.punish.concat([['L1', 'L2', 'SF'], ['SF'], ['L1', 'L2', 'L3', 'SF']]),
});
