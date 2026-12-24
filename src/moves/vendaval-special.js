// Vendaval — especiais, ↓ e ← pesado, aéreos com especial, o supremo e a IA. Os quatro verbos da mecânica riscam as
// correntes (vendaval-extra.js):
//   especial      Meia-Lua de Vento     lâmina de ar em meia-lua (640); acelera na faixa, sobe na coluna
//   → especial    Faixa de Través       varre o bambu e risca uma FAIXA para a frente (400 u); quem está nela vai
//   ↓ especial    Coluna que Sobe       gira o bambu de pé e ergue uma COLUNA a 150; quem está nela é lançado
//   ↑ especial    Rajada que Desce      aponta o céu e puxa uma DESCIDA a 120: anti-aéreo que crava no chão
//   ← especial    Vácuo                 risca uma FAIXA de volta, para ele: o rival vem
//   ↓ pesado      Tornado que Anda      crava o bambu e solta um tornado pequeno que anda (três toques, ergue)
//   ← pesado      Assobio de Bambu      gira o bambu atrás; o oco assobia e o vácuo puxa
//   no ar         Bala de Ar            sopra pelo bambu: bala de ar em diagonal para baixo
//   no ar ↓       Pouso de Redemoinho   desce girando o bambu; no chão a rajada sai para os dois lados
//   supremo       Olho do Vendaval      CINE.vdvOlho
'use strict';

const VDV_X_LEN = 300, VDV_X_FINAL = 234, VDV_X_OPEN = 8, VDV_X_FINAL_DMG = 150, VDV_X_PER_CUR = 12;
// as cinco rajadas de folhas: [quadro, dano]
const VDV_X_CUTS = [[72, 22], [94, 22], [116, 22], [138, 22], [160, 22]];
// total: 8 (o toque) + 5 × 22 + 150 (a queda do olho) = 268; mais 12 por corrente viva na ativação
const VDV_X_TOTAL = VDV_X_OPEN + VDV_X_CUTS.reduce((s, c) => s + c[1], 0) + VDV_X_FINAL_DMG;

Object.assign(VDV_DEF.poses, vdvPoses({
  // meia-lua: o bambu armado por cima do ombro e a varrida que desenha a meia-lua
  vdvMoonW: { hip: [-10, -76], ln: -4, hd: -2, hF: [-6, -50], hB: [-24, -10], fF: [36, 0], fB: [-46, 0], sa: -150, sg: 98, sb: 40, glow: 0.3 },
  vdvMoonCut: { hip: [16, -72], ln: 20, hd: -10, hF: [54, 2], hB: [20, -2], fF: [52, 0], fB: [-38, -4], sa: 8, sg: 98, sb: 50, glow: 0.8, aux: 1 },
  vdvMoonEnd: { hip: [12, -72], ln: 14, hd: -8, hF: [48, -12], hB: [10, 14], fF: [50, 0], fB: [-38, 0], sa: 40, sg: 98, sb: 46 },
  // faixa de través: o bambu baixo atrás e a varrida rente que risca a faixa
  vdvBandW: { hip: [-14, -66], ln: 16, hd: -6, hF: [-8, 20], hB: [-30, 26], fF: [36, 0], fB: [-48, 0], sa: 172, sg: 98, sb: 40, glow: 0.3, pl: 1 },
  vdvBandCut: { hip: [26, -66], ln: 26, hd: -12, hF: [58, -6], hB: [24, 0], fF: [64, 0], fB: [-40, -6], sa: -2, sg: 98, sb: 56, glow: 0.9, aux: 1 },
  vdvBandEnd: { hip: [22, -68], ln: 20, hd: -10, hF: [50, 4], hB: [16, 10], fF: [62, 0], fB: [-40, 0], sa: 10, sg: 98, sb: 52, aux: 0.4 },
  // coluna que sobe: a ponta no chão à frente, e o bambu gira de pé até apontar o céu
  vdvColW: { hip: [-4, -58], ln: 22, hd: -8, hF: [34, 26], hB: [16, -10], fF: [40, 0], fB: [-40, 0], sa: 96, sg: 120, sb: 40, glow: 0.3 },
  vdvCol: { hip: [8, -90], ln: -6, hd: -18, hF: [16, -58], hB: [-34, -20], fF: [44, 0], fB: [-30, -8], sa: 0, sg: 88, sb: -1, glow: 1, aux: 1, bl: 1 },
  vdvColEnd: { hip: [4, -86], ln: -2, hd: -12, hF: [18, -54], hB: [-30, -10], fF: [42, 0], fB: [-32, -4], sa: 0, sg: 88, sb: -1, glow: 0.4, bl: 1 },
  // rajada que desce: o bambu de pé acima da cabeça e o puxão para baixo, à frente
  vdvSkyW: { hip: [-2, -84], ln: -8, hd: -26, hF: [20, -56], hB: [10, -30], fF: [40, 0], fB: [-40, 0], sa: -94, sg: 70, sb: 30, glow: 0.6 },
  vdvSkyPull: { hip: [12, -70], ln: 24, hd: -8, hF: [50, 10], hB: [20, 2], fF: [52, 0], fB: [-40, -4], sa: 60, sg: 70, sb: 30, glow: 1, aux: 1 },
  vdvSkyEnd: { hip: [8, -72], ln: 18, hd: -6, hF: [44, 14], hB: [14, 8], fF: [50, 0], fB: [-40, 0], sa: 70, sg: 70, sb: 30, glow: 0.3 },
  // vácuo: o bambu estendido numa mão volta por dentro das mãos, como quem puxa a corda de um arco
  vdvVacW: { hip: [10, -72], ln: 18, hd: -10, hF: [58, -6], hB: [-20, 16], fF: [54, 0], fB: [-40, 0], sa: -4, sg: 40, sb: -1, glow: 0.3 },
  vdvVac: { hip: [-16, -76], ln: -10, hd: 2, hF: [20, -2], hB: [-10, 10], fF: [34, 0], fB: [-50, -4], sa: -6, sg: 120, sb: 74, glow: 0.9, aux: 1 },
  // tornado que anda: a ponta crava ao lado; o bambu gira deitado acima da cabeça
  vdvTwistW: { hip: [-4, -56], ln: 20, hd: -6, hF: [30, 10], hB: [-14, 26], fF: [40, 0], fB: [-40, 0], sa: 100, sg: 70, sb: -1 },
  vdvTwist: { hip: [6, -86], ln: -6, hd: -14, hF: [16, -58], hB: [-34, -22], fF: [44, 0], fB: [-34, -4], sa: 0, sg: 88, sb: -1, glow: 0.8, aux: 1, bl: 1 },
  // assobio: o bambu gira atrás das costas e volta na frente puxando
  vdvWhistleW: { hip: [-14, -78], ln: -8, hd: 4, hF: [-10, -6], hB: [-30, 8], fF: [32, 0], fB: [-48, 0], sa: 175, sg: 98, sb: 40, pl: 1 },
  vdvWhistle: { hip: [10, -74], ln: 14, hd: -8, hF: [48, -10], hB: [10, -4], fF: [48, 0], fB: [-40, -2], sa: -20, sg: 98, sb: 50, glow: 0.6, aux: 1 },
  // bala de ar: no ar, o bocal na boca e o bambu apontado para baixo e à frente
  vdvAirBlowW: { hip: [0, -90], ln: 6, hd: 10, hF: [56, 4], hB: [37, -5], fF: [22, -40], fB: [-10, -22], sa: 30, sg: 40, sb: 18, glow: 0.4 },
  vdvAirBlow: { hip: [0, -90], ln: -2, hd: 8, hF: [56, 2], hB: [37, -6], fF: [24, -36], fB: [-12, -20], sa: 28, sg: 40, sb: 18, glow: 1, aux: 1 },
  // pouso de redemoinho: cai girando o bambu de pé na frente; pousa com ele cravado
  vdvSpinDrop: { hip: [0, -90], ln: 10, hd: 6, hF: [24, 26], hB: [-30, 0], fF: [12, -30], fB: [-12, -22], sa: 0, sg: 88, sb: -1, glow: 0.6, bl: 1 },
  vdvSpinLand: { hip: [0, -50], ln: 26, hd: -6, hF: [40, 20], hB: [-10, 30], fF: [40, 0], fB: [-42, 0], sa: 88, sg: 40, sb: -1, glow: 0.8, aux: 1 },
  // supremo: crava, toca, salta com vara pela parede do tornado e cai do olho
  vdvXPlant: { hip: [0, -78], ln: 14, hd: 4, hF: [30, -10], hB: [16, 30], fF: [34, 0], fB: [-36, 0], sa: 90, sg: 30, sb: -1, glow: 0.5 },
  vdvXVault: { hip: [0, -88], ln: 70, hd: -30, hF: [36, 30], hB: [16, 40], fF: [-40, -40], fB: [-60, -20], sa: 90, sg: 40, sb: 20, glow: 1 },
  vdvXHigh: { hip: [0, -92], ln: -20, hd: 12, hF: [10, -60], hB: [-6, -54], fF: [20, -40], fB: [-14, -24], sa: -100, sg: 110, sb: 60, glow: 1, aux: 1 },
  vdvXDive: { hip: [0, -84], ln: 56, hd: -20, hF: [52, 28], hB: [20, 18], fF: [-30, -50], fB: [-46, -36], sa: 76, sg: 110, sb: 60, glow: 1, aux: 1 },
}));

Object.assign(MOVES.vendaval, {
  SN: {
    name: 'Meia-Lua de Vento', s: 11, a: 3, r: 20, special: true,
    desc: 'O bambu desenha uma meia-lua por cima do ombro e solta uma lâmina de ar que empurra. Numa faixa dele ela acelera; numa coluna, sobe; numa descida, rasa o chão.',
    anim: [[0, 'ready'], [5, { p: 'vdvMoonW', gh: 0.2 }, 'o'], [9, { p: 'vdvMoonW', hip: [-12, -76] }], [11, { p: 'vdvMoonCut', gh: 0.8 }, 'snap'], [15, 'vdvMoonCut'], [22, 'vdvMoonEnd', 'o'], [34, 'ready', 'sine']],
    proj: [[12, 'vdvMoon']],
    ev: [[5, 'vdvBreathFx'], [11, 'vdvMoonFx']],
    cancel: ['X'], cw: [11, 25],
  },
  SF: {
    name: 'Faixa de Través', s: 9, a: 5, r: 19, special: true,
    desc: 'Varre o bambu rente ao chão e risca uma FAIXA de vento de 400 u para a frente, que fica no palco por seis segundos. Quem entra nela é levado para longe; ele surfa nela. O varrido empurra.',
    anim: [[0, 'ready'], [4, { p: 'vdvBandW', gh: 0.2 }, 'o'], [8, { p: 'vdvBandW', hip: [-16, -64] }], [9, { p: 'vdvBandCut', gh: 1 }, 'snap'], [14, 'vdvBandCut'], [22, { p: 'vdvBandEnd', gh: 0 }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [9, 520], [13, 200], [16, 0]],
    script(M, F, O, f) { if (f === 9) vdvDrawFaixa(M, F, false); },
    hits: [{ f: 9, n: 5, box: [0, -170, 190, 150], dmg: 46, stun: 24, bstun: 13, kb: [420, 0], stop: 7, h: 'mid', fx: 'vdvGust', sfx: 'vdvDraw', big: 1, chip: 4 }],
    ev: [[4, 'vdvBreathFx'], [9, 'vdvBandFx']],
    cancel: ['X'], cw: [9, 26],
  },
  SD: {
    name: 'Coluna que Sobe', s: 12, a: 5, r: 20, special: true,
    desc: 'Crava a ponta no chão, ergue o bambu e o gira deitado acima da cabeça, como hélice: ergue uma COLUNA de ar a 150 u, que fica no palco. Quem está nela é lançado; no ar, a coluna o leva para cima (e o leva mais alto).',
    anim: [[0, 'ready'], [4, { p: 'vdvColW', gh: 0.2 }, 'o'], [8, 'vdvColW'], [12, { p: 'vdvCol', ba: 0, gh: 0.8 }, 'snap'], [15, { p: 'vdvCol', ba: 220, gh: 0.6 }, 'l'], [18, { p: 'vdvCol', ba: 440, gh: 0.3 }, 'l'],
      [26, { p: 'vdvColEnd', ba: 700, gh: 0 }, 'o'], [37, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 12) vdvDraw(M, F, 'sobe', { x: F.x + F.face * 150 }); },
    hits: [{ f: 12, n: 5, box: [86, -300, 128, 300], dmg: 40, stun: 30, bstun: 13, kb: [40, -900], akb: [30, -900], stop: 6, h: 'mid', fx: 'vdvUp', sfx: 'vdvDraw', big: 1 }],
    ev: [[4, 'vdvPlantFx'], [12, 'vdvColFx']],
    cancel: ['X'], cw: [12, 28],
  },
  SU: {
    name: 'Rajada que Desce', s: 8, a: 8, r: 20, special: true,
    desc: 'Anti-aéreo: aponta o bambu para o céu e puxa uma DESCIDA de ar a 120 u, invulnerável nos primeiros quadros. Quem está no ar dentro dela despenca e quica no chão; a descida fica no palco e derruba os tiros do rival.',
    anim: [[0, 'ready'], [4, { p: 'vdvSkyW', gh: 0.2 }, 'o'], [8, { p: 'vdvSkyW', glow: 1 }], [10, { p: 'vdvSkyPull', gh: 1 }, 'snap'], [16, 'vdvSkyPull'], [24, { p: 'vdvSkyEnd', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    inv: [1, 4],
    script(M, F, O, f) { if (f === 8) vdvDraw(M, F, 'desce', { x: F.x + F.face * 120 }); },
    hits: [{ f: 8, n: 8, box: [54, -380, 140, 380], dmg: 40, stun: 26, bstun: 12, kb: [160, 0], akb: [40, 1100], gb: true, stop: 7, h: 'mid', fx: 'vdvDown', sfx: 'vdvDraw', big: 1 }],
    ev: [[4, 'vdvBreathFx'], [8, 'vdvSkyFx']],
    cancel: ['X'], cw: [10, 30],
  },
  SB: {
    name: 'Vácuo', s: 8, a: 5, r: 18, special: true,
    desc: 'Puxa o bambu por dentro das mãos como a corda de um arco: risca uma FAIXA de volta, de 40 a 440 u à frente, que corre para ele. O ar que volta puxa o rival; a faixa fica no palco e o traz.',
    anim: [[0, 'ready'], [3, { p: 'vdvVacW', gh: 0.3 }, 'o'], [7, { p: 'vdvVacW', hip: [12, -72] }], [8, { p: 'vdvVac', gh: 0.8 }, 'snap'], [13, 'vdvVac'], [21, { p: 'vdvHookBack', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [9, -260], [13, 0]],
    script(M, F, O, f) { if (f === 8) vdvDrawFaixa(M, F, true); },
    hits: [{ f: 8, n: 5, box: [70, -170, 330, 150], dmg: 24, stun: 22, bstun: 12, kb: [-260, 0], stop: 5, h: 'mid', fx: 'vdvPull', sfx: 'vdvDraw' }],
    ev: [[3, 'vdvBreathFx'], [8, 'vdvVacFx']],
    cancel: ['X'], cw: [8, 26],
  },
  // tornado que anda: um tornado pequeno sai do chão à frente e anda; três toques que erguem
  HD: {
    name: 'Tornado que Anda', s: 12, a: 6, r: 22,
    desc: 'Crava a ponta e gira o bambu deitado acima da cabeça: um tornado pequeno nasce à frente e anda a 220 u/s, três toques que erguem. Uma faixa dele o leva junto.',
    anim: [[0, 'ready'], [5, { p: 'vdvTwistW', gh: 0.2 }, 'o'], [10, { p: 'vdvTwist', ba: 0, gh: 0.6 }, 'o'], [13, { p: 'vdvTwist', ba: 200, gh: 0.8 }, 'l'], [16, { p: 'vdvTwist', ba: 400, gh: 0.5 }, 'l'],
      [20, { p: 'vdvTwist', ba: 580 }, 'l'], [26, { p: 'vdvBandEnd', ba: 680, gh: 0 }, 'o'], [40, 'ready', 'sine']],
    proj: [[12, 'vdvTornado']],
    ev: [[5, 'vdvPlantFx'], [12, 'vdvTwistFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // assobio de bambu: o oco assobia e o vácuo puxa (a ponta de trás passa por trás das costas)
  HB: {
    name: 'Assobio de Bambu', s: 12, a: 5, r: 18,
    desc: 'Gira o bambu por trás das costas; o ar que passa pelos furos assobia e o vácuo na frente puxa o rival até ele.',
    anim: [[0, 'ready'], [4, { p: 'vdvWhistleW', gh: 0.3 }, 'o'], [9, { p: 'vdvWhistleW', sa: 265 }, 'l'], [12, { p: 'vdvWhistle', sa: 340, gh: 1 }, 'snap'], [17, { p: 'vdvWhistle', sa: 340 }], [24, { p: 'vdvHookBack', sa: 374, gh: 0 }, 'o'], [35, { p: 'ready', sa: 336 }, 'sine']],
    vel: [[0, 0], [2, -400], [9, -200], [11, 0], [12, 300], [15, 0]],
    hits: [{ f: 12, n: 5, box: [-10, -190, 210, 190], dmg: 40, stun: 26, bstun: 14, kb: [-220, 0], stop: 7, h: 'mid', fx: 'vdvPull', sfx: 'vdvWhistle', big: 1 }],
    ev: [[4, 'vdvBreathFx'], [12, 'vdvWhistleFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Bala de Ar', s: 7, a: 4, r: 16, air: true, special: true, landLag: 6,
    desc: 'No ar, leva o bocal à boca e sopra pelo bambu: uma bala de ar densa sai em diagonal para baixo e empurra; o sopro o leva um pouco para trás.',
    anim: [[0, 'vdvFall'], [3, { p: 'vdvAirBlowW', gh: 0.2 }, 'o'], [7, { p: 'vdvAirBlow', gh: 0.6 }, 'snap'], [12, { p: 'vdvAirBlow', gh: 0.3 }], [27, { p: 'vdvFall', gh: 0 }, 'sine']],
    impulse: [[8, -160, -260]],
    proj: [[8, 'vdvBullet']],
    ev: [[3, 'vdvBreathFx'], [7, 'vdvAirBlowFx']],
  },
  JSD: {
    name: 'Pouso de Redemoinho', s: 7, a: 30, r: 10, air: true, special: true, landEnds: true, landLag: 8,
    desc: 'Desce reto girando o bambu deitado em volta da cintura, como hélice, e o crava no chão: a rajada sai rente para os dois lados e empurra quem estiver perto.',
    anim: [[0, 'vdvFall'], [4, { p: 'vdvSpinDrop', gh: 0.3 }, 'o'], [7, { p: 'vdvSpinDrop', ba: 0, gh: 1 }, 'l'], [12, { p: 'vdvSpinDrop', ba: 260, gh: 0.8 }, 'l'], [17, { p: 'vdvSpinDrop', ba: 520, gh: 0.8 }, 'l'],
      [22, { p: 'vdvSpinDrop', ba: 780, gh: 0.8 }, 'l'], [37, { p: 'vdvSpinDrop', ba: 1500, gh: 0.6 }, 'l'], [47, { p: 'vdvFall', ba: 1600, gh: 0 }, 'sine']],
    impulse: [[7, 1350, 0]],
    hits: [{ f: 7, n: 30, seg: VDV_STAFF, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [220, -200], akb: [160, 700], gb: true, stop: 7, h: 'high', fx: 'vdvHeavy', sfx: 'vdvSwirl', big: 1, chip: 3 }],
    ev: [[4, 'vdvBreathFx'], [7, 'vdvDropFx']],
    onLand(M, F) {
      const O = M.fighters[1 - F.slot];
      spawnProjectile(M, F, O, 'vdvGroundGust', { side: 1 });
      spawnProjectile(M, F, O, 'vdvGroundGust', { side: -1 });
      emit(M, 'mvfx', F, { name: 'vdvLandGustFx', o: { r: 150 }, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Olho do Vendaval', super: true, special: true, freeze: 20,
    desc: 'Crava o bambu e toca: as correntes do palco correm para ele e se torcem num tornado gigante; o rival sobe ao olho, cinco rajadas de folhas cortam e ele salta com vara pela parede do vento para cair do olho com o bambu. Mais forte quanto mais correntes havia.',
    s: 16, a: 8, r: 24,
    anim: [[0, 'ready'], [4, { p: 'vdvMoonW', gh: 0.3 }, 'o'], [10, { p: 'vdvDash', gh: 0.6, glow: 1 }, 'o'], [16, { p: 'vdvBandCut', gh: 1, glow: 1 }, 'snap'], [22, { p: 'vdvBandEnd', gh: 0.8 }], [32, { p: 'vdvBrake', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    // agacha no flash e dispara ainda com o tempo parado; para rente ao rival
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) vdvChase(F, O, 60, 1500);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 8, seg: [VDV_STAFF, VDV_LEG_HIP], pad: 30, dmg: VDV_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'vdvGust', sfx: 'vdvDraw', chip: 24, g: 60, big: 2, cine: 'vdvOlho' }],
    ev: [[2, 'vdvXCall'], [8, 'vdvSurfFx'], [16, 'vdvBandFx']],
  },
});

// ---------- projéteis dos especiais ----------
// o tornado que anda: passo próprio (anda no chão), a faixa do monge o leva junto (vdvRide)
PROJ.vdvTornado = {
  life: 110, hits: 3, rehit: 15, w: 80, h: 200, vdvRide: true,
  hit: { dmg: 18, stun: 22, bstun: 9, kb: [60, -520], akb: [60, -560], stop: 4, h: 'mid', fx: 'vdvUp', sfx: 'vdvSwirl', chip: 2 },
  init(M, P, F) { P.x = F.x + F.face * 110; P.y = -100; P.vx = F.face * 220; P.face = F.face; },
  step(M, P) { P.x += P.vx * DT; P.y = -100; P.vy = 0; },
};
// a rajada rasteira do Pouso de Redemoinho: de 0 a 170 para cada lado, baixa
PROJ.vdvGroundGust = {
  life: 6, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 24, stun: 22, bstun: 12, kb: [360, -60], akb: [300, -300], stop: 6, h: 'low', fx: 'vdvLeaf', sfx: 'vdvSweep' },
  init(M, P, F, O, o) { P.side = (o && o.side) || 1; P.x = F.x; P.y = -24; P.vx = P.side; P.face = P.side; },
  step() {},
  box(P) { return [P.side > 0 ? P.x : P.x - 170, -60, 170, 60]; },
};

// ---------- cinemática do supremo: Olho do Vendaval ----------
VDV_DEF.anims['cine.vdvOlho'] = {
  k: [
    // crava o bambu e toca a flauta
    [0, { p: 'vdvBandEnd', gh: 0.6 }], [8, { p: 'vdvXPlant', sq: 0.94, gh: 0.3 }, 'o'], [14, { p: 'vdvXPlant', sq: 1 }, 'o'], [24, 'vdvFlute', 'sine'],
    // cada rajada de folhas: a nota sobe e o corpo acompanha
    ...VDV_X_CUTS.flatMap(([f], i) => [[f - 8, { p: i % 2 ? 'vdvFlute2' : 'vdvFlute', glow: 1 }, 'sine'], [f + 4, { p: 'vdvFlute', glow: 0.6 }, 'sine']]),
    // o salto com vara pela parede do tornado e a queda do olho
    [176, { p: 'vdvFlute', glow: 1 }, 'sine'], [186, { p: 'vdvVaultW', gh: 0.5 }, 'o'], [196, { p: 'vdvXVault', gh: 1 }, 'o'], [212, { p: 'vdvXHigh', gh: 0.8 }, 'o'],
    [VDV_X_FINAL - 6, { p: 'vdvXHigh', gh: 1 }, 'sine'], [VDV_X_FINAL, { p: 'vdvXDive', gh: 1 }, 'snap'], [256, { p: 'vdvSpinLand', gh: 0.2 }, 'o'], [276, { p: 'vdvBow', glow: 0 }, 'sine'], [VDV_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.vdvOlho = {
  len: VDV_X_LEN, aAnim: 'cine.vdvOlho',
  vAnim: [[0, 'cineHit'], [24, 'vdvLift'], [60, 'vdvWhirl'], [VDV_X_FINAL - 6, 'airHit']],
  setup(M, A, D) {
    vdvInit(M, A);
    // as correntes do palco viram o tornado: contam no bônus e somem
    const cur = vdvCurrents(M, A.slot);
    A.vdvXN = cur.length;
    for (const P of cur) vdvKill(M, P, 'super');
    for (const W of M.projectiles) if (!W.dead && W.type === 'vdvRedemoinho' && W.vdv === A.slot) killProj(M, W, 'super');
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 260, lim - 260), ax = vx - f * 200;
    emit(M, 'vdvXSetup', A, { target: D.slot, cx: vx, side: f, n: A.vdvXN });
    // o rival gira no olho e sobe a cada rajada; o monge fica cravado até o salto
    const sway = k => vx + f * (k % 2 ? -22 : 22);
    return {
      a: [[0, A.x, 0], [10, ax, 0, 'o'], [186, ax, 0], [200, lerp(ax, vx, 0.35), -220, 'o'], [214, lerp(ax, vx, 0.75), -470, 'o'], [VDV_X_FINAL - 2, vx - f * 40, -440, 'sine'],
        [VDV_X_FINAL, vx - f * 30, -300, 'i2'], [256, vx - f * 110, 0, 'o'], [VDV_X_LEN, vx - f * 110, 0]],
      v: [[0, D.x, D.y], [24, vx, -100, 'o'], [56, vx, -200, 'sine'],
        ...VDV_X_CUTS.flatMap(([c], k) => [[c, sway(k), -220 - k * 16, 'o'], [c + 12, vx, -214 - k * 16, 'sine']]),
        [200, vx, -300, 'sine'], [VDV_X_FINAL - 1, vx, -280, 'sine']],
    };
  },
  events: [
    [2, 'vdvXFlute'], [14, 'vdvXSky'], [36, 'vdvXFunnel'],
    ...VDV_X_CUTS.map(([f], k) => [f - 6, 'vdvXCutFx', { k }]),
    ...VDV_X_CUTS.map(([f, dmg], k) => [f, 'dmg', { dmg, fx: 'vdvXCut', sfx: 'vdvXCut', big: 1, k }]),
    [186, 'vdvXVault'], [VDV_X_FINAL - 8, 'vdvXDrop'], [VDV_X_FINAL + 30, 'vdvXSettle'],
  ],
  // mais 12 por corrente viva na ativação (no quadro da queda, antes do golpe final; o nocaute fica com ele)
  step(M, A, D, f) {
    if (f === VDV_X_FINAL) {
      const bonus = VDV_X_PER_CUR * (A.vdvXN || 0);
      if (bonus > 0 && D.hp > 1) {
        const d = Math.min(bonus, D.hp - 1);
        D.hp -= d; D.comboDmg += d;
        emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg: d, fx: 'vdvXBonusHit', sfx: 'vdvTalisman', big: 0, combo: D.comboHits, dir: M.cine.face, ls: 0 });
        emit(M, 'vdvXBonus', A, { target: D.slot, dmg: d, n: A.vdvXN, px: D.x, py: D.y - 110 });
      }
    }
  },
  final: { f: VDV_X_FINAL, hit: { dmg: VDV_X_FINAL_DMG, stun: 44, kb: [900, -520], akb: [900, -560], wb: true, stop: 20, h: 'high', fx: 'vdvXHit', sfx: 'vdvXHit', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'victim', 0.95], [44, 'mid', 0.82], [170, 'mid', 0.8], [190, 'mid', 0.72], [214, 'mid', 0.74], [VDV_X_FINAL, 'victim', 1.2],
    [256, 'mid', 0.86], [VDV_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Faixa e Meia-Lua na meia distância (a lâmina acelera na faixa); a Descida contra quem pula; a Coluna de perto; com dois
// tipos no palco, risca o terceiro (o Redemoinho) e entra batendo no rival preso; a faixa contra o tiro que vem. Nos
// níveis altos (cfg.iq: 0 até o 4, 0,85 no 8) ele monta a roda de propósito: com uma corrente perto do rival risca a
// segunda de outro tipo e fecha o redemoinho com mais vontade (a IA do nível 8 fechava 1,3 por partida contra 2,0 no 4).
const VDV_AI_FOR = { faixa: 'SF', sobe: 'SD', desce: 'SU' };
const VDV_AI_WHIRL_IQ = 0.5, VDV_AI_SETUP_IQ = 0.1;
const VDV_AI_TRAP = [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['LF', 'LF2', 'LCF'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'H']];
function vdvAiHook(AI, M, F, O, dist) {
  if (F.vdvRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), cur = vdvCurrents(M, F.slot), has = k => cur.some(P => P.kind === k), iq = AI.cfg.iq || 0;
  // o rival preso no olho: entra e bate
  if (O.vdvTrapT > 0) {
    if (dist > 150) { const fw = fwdBit(F); AI.plan = [{ bits: fw, n: 2 }, { bits: 0, n: 1 }, { bits: fw, n: 3 }]; return 0; }
    return aiStartCombo(AI, M, F, O, VDV_AI_TRAP[Math.floor(R() * VDV_AI_TRAP.length) % VDV_AI_TRAP.length]);
  }
  if (F.meter >= 100 && dist < 260 && R() < 0.05 + cur.length * 0.03) return IN.SUPER;
  // anti-aéreo: a descida
  if (O.y < -80 && O.vy < 300 && dist < 260 && R() < 0.1) return aiPress(AI, F, 'SU');
  // o redemoinho: dois tipos no palco, falta um, e o rival perto
  if (cur.length >= 2 && dist < 340) {
    const miss = VDV_KINDS.filter(k => !has(k));
    if (miss.length === 1 && R() < 0.14 + VDV_AI_WHIRL_IQ * iq) return aiPress(AI, F, miss[0] === 'faixa' && dist > 200 ? 'SB' : VDV_AI_FOR[miss[0]]);
  }
  // nível alto: uma corrente no palco e o rival perto, a segunda de outro tipo (a roda começa a fechar)
  if (iq && cur.length === 1 && dist < 300 && O.y >= -2 && R() < VDV_AI_SETUP_IQ * iq) {
    if (!has('sobe') && dist < 220) return aiPress(AI, F, 'SD');
    if (!has('desce')) return aiPress(AI, F, 'SU');
    if (!has('faixa')) return aiPress(AI, F, 'SF');
  }
  // o tiro livre do rival vindo: a faixa o devolve (o de passo próprio ela só desloca: não vale o especial)
  const shot = M.projectiles.find(P => !P.dead && P.owner === O.slot && vdvRideKind(P) === 1 && Math.abs(P.x - F.x) < 520 && sgn(F.x - P.x) === sgn(P.vx));
  if (shot && !has('faixa') && dist > 200 && R() < 0.3) return aiPress(AI, F, 'SF');
  // meia distância: a faixa, a meia-lua (que acelera nela), o vácuo e o tornado
  if (dist > 260 && dist < 720) {
    if (!has('faixa') && R() < 0.05) return aiPress(AI, F, R() < 0.6 ? 'SF' : 'SB');
    if (R() < 0.035) return aiPress(AI, F, 'SN');
    if (dist < 460 && R() < 0.015) return aiPress(AI, F, 'HD');
  }
  // perto: a coluna (lança e prepara o redemoinho) e a descida
  if (dist < 210 && O.y >= -2) {
    if (!has('sobe') && R() < 0.05) return aiPress(AI, F, 'SD');
    if (!has('desce') && R() < 0.02) return aiPress(AI, F, 'SU');
    if (O.st === 'attack' && R() < 0.04) return aiPress(AI, F, 'HB');
  }
  return undefined;
}

AI_PLUS.vendaval = {
  plan: 'poke', range: 170, keep: 240,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['SF', 'HF', 'SN', 'H', 'HD'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: vdvAiHook,
};
