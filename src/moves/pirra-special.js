// Pirra, a Ferreira da Têmpera — especiais (incluindo SN carregável em Lâmina-Cometa pirGrandSpark),
// projéteis, supremo Bigorna Primordial em 3 atos e IA.
'use strict';

const PIR_X_OPEN = 15;
const PIR_X_LEN = 260, PIR_X_FINAL = 198;
const PIR_X_STRIKES = [[54, 34], [90, 38], [126, 42]];
const PIR_X_FINAL_DMG = 141; // 15 + 34 + 38 + 42 + 141 = 270 base (+ até 35 por Calor/Têmpera = 305)

Object.assign(PIR_DEF.poses, pirPoses({
  // SN — Fagulha de Bigorna (carregável: segura o lingote à frente e bate nele 2x com o martelo na mão de trás, nk: 1)
  pirSparkPre: { hip: [-4, -76], ln: 6, hd: -2, hF: [36, 6], hB: [16, -18], fF: [36, 0], fB: [-36, 0], sa: -12, sg: 38, sb: -1, sbw: 0, nk: 1, glow: 0.3 },
  pirSparkW: { hip: [-10, -76], ln: -4, hd: -2, hF: [34, 4], hB: [4, -46], fF: [36, 0], fB: [-40, 0], sa: -6, sg: 38, sb: -1, sbw: 0, nk: 1, glow: 0.5 },
  pirSparkHit: { hip: [12, -71], ln: 18, hd: -6, hF: [44, 6], hB: [46, 2], fF: [48, 0], fB: [-36, 0], sa: -2, sg: 34, sb: -1, sbw: 0, nk: 1, glow: 0.95 },
  pirSparkOver: { hip: [14, -70], ln: 22, hd: -4, hF: [46, 10], hB: [42, 16], fF: [48, 0], fB: [-38, 0], sa: 6, sg: 34, sb: -1, sbw: 0, nk: 1, glow: 0.4 },
  // SF — Estocada de Tenaz: Pre → LungeW fundo → Lunge → Over → RipBack
  pirLungePre: { hip: [-10, -70], ln: 10, hd: -4, hF: [8, 12], hB: [-16, 20], fF: [30, 0], fB: [-44, 0], sa: -2, sg: 42, sb: 14, sbw: 1, aux: 0.5, glow: 0.3 },
  pirLungeW: { hip: [-18, -64], ln: 20, hd: -8, hF: [-8, 16], hB: [-30, 24], fF: [26, 0], fB: [-52, 0], sa: -4, sg: 46, sb: 15, sbw: 1, aux: 0.9, glow: 0.55 },
  pirLunge: { hip: [28, -58], ln: 40, hd: -16, hF: [61, -2], hB: [26, 10], fF: [70, 0], fB: [-42, -8], sa: -2, sg: 26, sb: 6, sbw: 1, glow: 1 },
  pirLungeOver: { hip: [32, -57], ln: 42, hd: -14, hF: [62, 2], hB: [28, 12], fF: [72, 0], fB: [-44, -6], sa: 2, sg: 26, sb: 6, sbw: 1, glow: 0.65 },
  pirRipBack: { hip: [-12, -68], ln: -10, hd: 6, hF: [16, -16], hB: [-20, 8], fF: [44, 0], fB: [-46, 0], sa: -36, sg: 42, sb: 14, sbw: 1, aux: 0.9, glow: 0.95 },
  // SD — Sopro do Fole: agacha firme acionando o fole e soprando brasa viva pelo lingote
  pirBellowsW: { hip: [-12, -60], ln: 16, hd: 6, hF: [18, 20], hB: [-14, 28], fF: [38, 0], fB: [-44, 0], sa: 12, sg: 42, sb: 14, sbw: 1, glow: 0.35 },
  pirBellows: { hip: [14, -60], ln: 30, hd: -12, hF: [50, 4], hB: [20, 16], fF: [54, 0], fB: [-38, 0], sa: -6, sg: 32, sb: 10, sbw: 1, glow: 1 },
  pirBellowsOver: { hip: [16, -62], ln: 26, hd: -8, hF: [52, -2], hB: [22, 12], fF: [54, 0], fB: [-38, 0], sa: -12, sg: 34, sb: 10, sbw: 1, glow: 0.6 },
  // SU — Gancho de Fornalha: rasga de baixo para o alto em arco ardente
  pirHookW: { hip: [-6, -48], ln: 34, hd: -6, hF: [22, 36], hB: [0, 40], fF: [36, 0], fB: [-42, 0], sa: 48, sg: 42, sb: 14, sbw: 1, glow: 0.55 },
  pirHookUp: { hip: [8, -94], ln: -16, hd: -26, hF: [38, -56], hB: [12, -36], fF: [18, -34], fB: [-12, -16], sa: -78, sg: 28, sb: 8, sbw: 1, glow: 1 },
  pirHookTop: { hip: [0, -92], ln: -10, hd: -14, hF: [26, -46], hB: [2, -26], fF: [22, -40], fB: [-10, -28], sa: -102, sg: 36, sb: 12, sbw: 1, glow: 0.5 },
  // SB — Banho de Têmpera: crava no tanque de têmpera e ergue a lâmina ciano no gêiser de vapor
  pirQuenchW: { hip: [-6, -58], ln: 24, hd: 12, hF: [28, 30], hB: [8, 34], fF: [42, 0], fB: [-42, 0], sa: 84, sg: 34, sb: 12, sbw: 1, glow: 0.85 },
  pirQuench: { hip: [0, -86], ln: -10, hd: -18, hF: [32, -40], hB: [10, -20], fF: [40, 0], fB: [-40, 0], sa: -78, sg: 32, sb: 10, sbw: 1, glow: 1 },
  pirQuenchOver: { hip: [2, -88], ln: -14, hd: -22, hF: [28, -48], hB: [6, -28], fF: [40, 0], fB: [-40, 0], sa: -88, sg: 34, sb: 10, sbw: 1, glow: 0.8 },
  // JS & JSD no ar
  pirAirSparkW: { hip: [0, -90], ln: -8, hd: 4, hF: [28, -14], hB: [2, -44], fF: [22, -38], fB: [-12, -22], sa: 22, sg: 38, sb: -1, sbw: 0, nk: 1, glow: 0.55 },
  pirAirSpark: { hip: [0, -88], ln: 20, hd: 10, hF: [44, 12], hB: [40, 6], fF: [-14, -40], fB: [-32, -28], sa: 40, sg: 34, sb: -1, sbw: 0, nk: 1, glow: 0.95 },
  pirPlungeW: { hip: [0, -94], ln: -22, hd: -10, hF: [12, -56], hB: [-6, -44], fF: [22, -42], fB: [-12, -26], sa: -114, sg: 38, sb: 12, sbw: 1, glow: 0.65 },
  pirPlunge: { hip: [0, -86], ln: 42, hd: 18, hF: [36, 36], hB: [16, 26], fF: [-22, -40], fB: [-40, -28], sa: 84, sg: 32, sb: 10, sbw: 1, glow: 1 },
  // Supremo X em 3 atos
  pirXClamp: { hip: [22, -64], ln: 34, hd: -12, hF: [59, -4], hB: [26, 8], fF: [64, 0], fB: [-40, -6], sa: -4, sg: 28, sb: 8, sbw: 1, aux: 1, glow: 1 },
  pirXRaise: { hip: [-10, -88], ln: -24, hd: -26, hF: [2, -58], hB: [-16, -48], fF: [30, 0], fB: [-40, 0], sa: -132, sg: 36, sb: 12, sbw: 1, nk: 1, glow: 1 },
  pirXBeat: { hip: [18, -56], ln: 42, hd: 10, hF: [52, 24], hB: [46, 20], fF: [56, 0], fB: [-40, 0], sa: 26, sg: 30, sb: 10, sbw: 1, nk: 1, glow: 1 },
  pirXMoonLeap: { hip: [0, -96], ln: -26, hd: -22, hF: [8, -60], hB: [-10, -48], fF: [20, -42], fB: [-16, -26], sa: -116, sg: 34, sb: 12, sbw: 1, glow: 1 },
  pirXCleave: { hip: [20, -50], ln: 48, hd: 12, hF: [56, 32], hB: [28, 34], fF: [62, 0], fB: [-46, 0], sa: 44, sg: 26, sb: 8, sbw: 1, glow: 1 },
}));

Object.assign(MOVES.pirra, {
  SN: {
    name: 'Fagulha de Bigorna', s: 10, a: 4, r: 18, special: true,
    charge: { at: 7, min: 14, max: 34, btn: IN.SPECIAL },
    desc: 'Bate com o martelo no lingote e dispara lasca incandescente (perfura em Temperada). Segure especial para forjar uma Lâmina-Cometa de 2 acertos!',
    anim: [
      [0, 'ready'], [2, 'pirSparkPre', 'o'], [7, 'pirSparkW', 'sine'], [9, { p: 'pirSparkW', hB: [0, -52] }],
      [10, { p: 'pirSparkHit', gh: 0.65 }, 'snap'], [14, { p: 'pirSparkOver', gh: 0.25 }, 'o'], [22, 'pirTapEnd', 'sine'], [32, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f === 10) spawnProjectile(M, F, O, F.chargeLv === 2 ? 'pirGrandSpark' : 'pirSpark', { lv: F.chargeLv || 0 });
      void O;
    },
    ev: [[5, 'pirGlintFx'], [10, 'pirSNFireFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Estocada de Tenaz', s: 9, a: 13, r: 16, special: true,
    desc: 'Avança fundo cravando as mandíbulas da tenaz e o lingote em brasa. Em Calor Branco ou Aço Temperado aplica um segundo puxão rasgando ao recolher.',
    anim: [
      [0, 'ready'], [2, 'pirLungePre', 'o'], [5, { p: 'pirLungeW', gh: 0.35 }, 'o'], [9, { p: 'pirLunge', gh: 1 }, 'snap'],
      [14, { p: 'pirLungeOver', gh: 0.5 }, 'o'], [18, { p: 'pirRipBack', gh: 0.8 }, 'snap'], [23, 'pirRipBack'], [30, 'pirTapEnd', 'sine'], [38, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 0], [9, 880], [15, 420], [18, -220], [22, 0]],
    hits: [
      { f: 9, n: 6, seg: PIR_THRUST, pad: 24, dmg: 48, stun: 26, bstun: 15, kb: [440, 0], stop: 7, h: 'mid', fx: 'pirSlash', sfx: 'pirHeavy', big: 1, chip: 4, pirBlade: true },
      { f: 18, n: 4, box: [-10, -175, 235, 165], dmg: 22, stun: 26, bstun: 11, kb: [-180, -240], akb: [-180, -280], pullTo: 96, stop: 6, h: 'mid', fx: 'pirHeavy', sfx: 'pirClang', big: 1, pirBlade: true, pirHotRip: true },
    ],
    ev: [[4, 'pirStepDust'], [9, 'pirSFJawsFx'], [18, 'pirSFRipFx']],
    cancel: ['X'], cw: [11, 28],
  },
  SD: {
    name: 'Sopro do Fole', s: 8, a: 5, r: 17, special: true, cd: 90,
    desc: 'Aciona o fole sanfonado de couro e latão, soprando um cone volumétrico de fornalha à frente que afasta o rival e soma +24° de Calor na hora.',
    anim: [[0, 'ready'], [4, 'pirBellowsW', 'o'], [8, { p: 'pirBellows', gh: 0.65 }, 'snap'], [13, { p: 'pirBellowsOver', gh: 0.25 }, 'o'], [21, 'pirTapEnd', 'sine'], [30, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [10, 0]],
    hits: [{ f: 8, n: 5, box: [10, -168, 190, 150], dmg: 34, stun: 22, bstun: 13, kb: [540, -60], akb: [500, -240], stop: 6, h: 'mid', fx: 'pirFlame', sfx: 'pirBellows', chip: 3, pirBlade: false, noHeatGain: true }],
    script(M, F, O, f) {
      if (f === 8) {
        pirAddHeat(M, F, PIR_GAIN_BELLOWS, 'bellows');
        emit(M, 'pirBellows', F, { heat: Math.round(F.pirHeat) });
      }
      void O;
    },
    ev: [[3, 'pirSDBellowsOpenFx'], [8, 'pirSDBellowsBlastFx']],
    cancel: ['X'], cw: [8, 22],
  },
  SU: {
    name: 'Gancho de Fornalha', s: 5, a: 12, r: 17, special: true, landEnds: true, landLag: 9,
    desc: 'Rasga de baixo para cima num pilar espiral de forja e correntes, invulnerável nos quadros iniciais para cortar quem vem pelo alto.',
    anim: [[0, 'ready'], [3, 'pirHookW', 'o'], [5, { p: 'pirHookUp', gh: 1 }, 'snap'], [12, { p: 'pirHookTop', gh: 0.6 }, 'o'], [22, { p: 'pirFall', gh: 0 }, 'sine'], [34, 'pirFall']],
    inv: [1, 6],
    impulse: [[5, -1180, 130]],
    hits: [{ f: 5, n: 12, seg: PIR_THRUST, pad: 28, dmg: 58, stun: 30, bstun: 14, kb: [90, -960], akb: [100, -980], stop: 8, h: 'mid', fx: 'pirSlash', sfx: 'pirHeavy', big: 1, chip: 4, pirBlade: true }],
    ev: [[5, 'pirSUPillarFx']],
    cancel: ['X'], cw: [8, 24],
  },
  SB: {
    name: 'Banho de Têmpera', s: 6, a: 6, r: 15, special: true,
    desc: 'Exige ao menos 40° de Calor e não estar Temperada. Mergulha o aço no tanque de têmpera, dispara gêiser ciano com cristais e ativa Aço Temperado.',
    anim: [[0, 'ready'], [3, 'pirQuenchW', 'o'], [6, { p: 'pirQuench', gh: 0.75 }, 'snap'], [11, { p: 'pirQuenchOver', gh: 0.3 }, 'o'], [20, 'pirTemper', 'sine'], [27, 'ready', 'sine']],
    hits: [{ f: 6, n: 6, box: [-60, -180, 225, 180], dmg: 26, stun: 22, bstun: 12, kb: [580, -120], akb: [540, -260], stop: 6, h: 'mid', fx: 'pirSteam', sfx: 'pirQuench', pirBlade: false, noHeatGain: true }],
    ev: [[3, 'pirSBBarrelFx'], [6, 'pirQuenchFx']],
    cancel: ['X'], cw: [8, 22],
  },
  JS: {
    name: 'Arco de Escória', s: 7, a: 5, r: 14, air: true, special: true, landLag: 6,
    desc: 'No ar, bate o martelo na lâmina e dispara duas cunhas incandescentes de escória em leque diagonal rumo ao chão.',
    anim: [[0, 'pirFall'], [4, 'pirAirSparkW', 'o'], [7, { p: 'pirAirSpark', gh: 0.65 }, 'snap'], [12, { p: 'pirAirSpark', sa: 48, gh: 0.2 }, 'o'], [26, 'pirFall', 'sine']],
    impulse: [[7, -300, -80]],
    proj: [[7, 'pirCinder', { ang: 28 }], [7, 'pirCinder', { ang: 50 }]],
    ev: [[4, 'pirGlintFx'], [7, 'pirJSFanFx']],
  },
  JSD: {
    name: 'Queda do Malho', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 9,
    desc: 'Mergulha como meteoro de malho cravando o lingote verticalmente e rachando o solo com veios incandescentes; quica para trás ao acertar o alvo.',
    anim: [[0, 'pirFall'], [4, 'pirPlungeW', 'o'], [7, { p: 'pirPlunge', gh: 1 }, 'snap'], [25, { p: 'pirPlunge', gh: 0.5 }], [37, 'pirFall', 'sine']],
    impulse: [[7, 1580, 150]],
    hitBounce: [230, 820],
    hits: [{ f: 7, n: 18, seg: PIR_THRUST, pad: 26, dmg: 56, stun: 24, bstun: 14, kb: [220, -240], akb: [200, 780], gb: true, stop: 8, h: 'high', fx: 'pirHeavy', sfx: 'pirHeavy', big: 1, chip: 4, pirBlade: true }],
    ev: [[4, 'pirGlintFx'], [7, 'pirJSDMeteorFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'pirMagmaFloorFx', o: { r: 95 }, mv: 'JSD' }); },
  },
  X: {
    name: 'Bigorna Primordial', super: true, special: true, freeze: 20,
    desc: 'Prende o rival em correntes sobre a Bigorna Primordial na Catedral da Grande Forja, invoca o Colosso Ferreiro em 3 marteladas e parte a bigorna ao meio.',
    s: 16, a: 8, r: 24,
    anim: [[0, 'ready'], [5, { p: 'pirLungeW', glow: 1, gh: 0.4 }, 'o'], [12, { p: 'pirLungeW', hip: [-18, -62], glow: 1, gh: 0.8 }], [16, { p: 'pirXClamp', gh: 1, glow: 1 }, 'snap'], [24, { p: 'pirXClamp', gh: 0.7 }], [36, 'pirBrake', 'o'], [48, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) chaseTo(F, O, 56, 1480);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 8, seg: PIR_THRUST, pad: 30, dmg: PIR_X_OPEN, stun: 40, bstun: 26, kb: [60, -180], stop: 10, h: 'mid', fx: 'pirHeavy', sfx: 'pirHeavy', chip: 24, g: 60, big: 2, cine: 'pirAnvil', pirBlade: false, noHeatGain: true }],
    ev: [[2, 'pirXCall'], [16, 'pirSFJawsFx']],
  },
});

// ---------- projéteis ----------
PROJ.pirSpark = {
  life: 44, hits: 1, w: 58, h: 28, noReflect: false,
  hit: { dmg: 38, stun: 20, bstun: 12, kb: [290, 0], akb: [260, -300], stop: 5, h: 'mid', fx: 'pirClang', sfx: 'pirSpark', chip: 3, pirBlade: true },
  init(M, P, F, O, o) {
    pirInit(M, F);
    if (F.pirTemp > 0) {
      P.type = 'pirSparkTemp';
      P.life = PROJ.pirSparkTemp.life;
      P.hits = PROJ.pirSparkTemp.hits;
      PROJ.pirSparkTemp.init(M, P, F, O, o);
      return;
    }
    P.tempered = 0;
    P.lv = (o && o.lv) || 0;
    P.heat = F.pirHeat || 0;
    P.slag = F.pirSlag > 0 ? 1 : 0;
    if (P.lv === 1) P.hitOverride = Object.assign({}, projHit(P), { dmg: 46, g: 24, stop: 6 });
    P.x = F.x + F.face * 68;
    P.y = F.y - 104;
    P.vx = F.face * (P.lv === 1 ? 1040 : 920);
    P.vy = 0;
    P.seed = 11 + (P.id % 17);
  },
  step(M, P) {
    P.x += P.vx * DT;
    void M;
  },
};

PROJ.pirSparkTemp = {
  life: 44, hits: 1, w: 66, h: 32, noClash: true, pierce: true, noReflect: false,
  hit: { dmg: 38, stun: 22, bstun: 12, kb: [320, 0], akb: [280, -320], stop: 6, h: 'mid', fx: 'pirClang', sfx: 'pirChime', chip: 4, pirBlade: true },
  init(M, P, F, O, o) {
    P.tempered = 1;
    P.lv = (o && o.lv) || 0;
    P.heat = 100;
    P.slag = 0;
    if (P.lv === 1) P.hitOverride = Object.assign({}, projHit(P), { dmg: 46, g: 26, stop: 7 });
    P.x = F.x + F.face * 68;
    P.y = F.y - 104;
    P.vx = F.face * 1380;
    P.vy = 0;
    P.seed = 11 + (P.id % 17);
    void M; void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    const box = projBox(P);
    for (const Q of M.projectiles) {
      if (Q.dead || Q.hold || Q.owner === P.owner) continue;
      const d = projDef(Q);
      if (d.solid || d.noClash) continue;
      if (overlapBox(box, projBox(Q))) {
        killProj(M, Q, 'pierced');
        emit(M, 'pirChime', M.fighters[P.owner], { px: Q.x, py: Q.y, target: Q.owner });
      }
    }
  },
};

// SN carregado ao nível 2: Lâmina-Cometa de Escória Viva (2 acertos pesados, perfurante!)
PROJ.pirGrandSpark = {
  life: 62, hits: 2, rehit: 4, w: 120, h: 52, noClash: true, pierce: true, noReflect: false,
  hit: { dmg: 42, stun: 24, bstun: 15, g: 36, kb: [280, 0], akb: [280, -380], stop: 6, h: 'mid', fx: 'pirHeavy', sfx: 'pirGrandSpark', big: 1, chip: 5, pirBlade: true },
  init(M, P, F) {
    pirInit(M, F);
    P.tempered = F.pirTemp > 0 ? 1 : 0;
    P.heat = Math.max(F.pirHeat || 0, 85);
    P.slag = F.pirSlag > 0 ? 1 : 0;
    P.x = F.x + F.face * 74;
    P.y = F.y - 104;
    P.vx = F.face * (P.tempered ? 820 : 720);
    P.vy = 0;
    P.seed = 23 + (P.id % 19);
  },
  step(M, P) {
    P.x += P.vx * DT;
    const box = projBox(P);
    for (const Q of M.projectiles) {
      if (Q.dead || Q.hold || Q.owner === P.owner) continue;
      const d = projDef(Q);
      if (d.solid || d.noClash) continue;
      if (overlapBox(box, projBox(Q))) {
        killProj(M, Q, 'pierced');
        emit(M, P.tempered ? 'pirChime' : 'clash', M.fighters[P.owner], { px: Q.x, py: Q.y, target: Q.owner });
      }
    }
  },
};

PROJ.pirCinder = {
  life: 38, hits: 1, w: 40, h: 36, noReflect: false,
  hit: { dmg: 24, stun: 19, bstun: 10, kb: [220, 0], akb: [200, -260], stop: 4, h: 'mid', fx: 'pirClang', sfx: 'pirSpark', chip: 2, pirBlade: true },
  init(M, P, F, O, o) {
    pirInit(M, F);
    const ang = ((o && o.ang) || 38) * DEG, sp = F.pirTemp > 0 ? 1160 : 920;
    P.tempered = F.pirTemp > 0 ? 1 : 0;
    P.heat = F.pirHeat || 0;
    P.x = F.x + F.face * 54;
    P.y = F.y - 84;
    P.vx = F.face * Math.cos(ang) * sp;
    P.vy = Math.sin(ang) * sp;
    P.ang = ang;
    void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) {
      emit(M, 'pirCinderLand', M.fighters[P.owner], { px: P.x, py: -2, tempered: P.tempered });
      killProj(M, P, 'floor');
    }
  },
};

// ---------- cinemática do supremo em 3 atos: Bigorna Primordial ----------
PIR_DEF.anims['cine.pirAnvil'] = {
  k: [
    [0, { p: 'pirXClamp', gh: 1, glow: 1 }],
    [16, { p: 'pirQuenchLift', gh: 0.5, glow: 0.8 }, 'o'],
    [38, 'pirXRaise', 'o'], [52, { p: 'pirXBeat', gh: 1 }, 'snap'], [64, 'pirXBeat'],
    [76, 'pirXRaise', 'o'], [88, { p: 'pirXBeat', gh: 1 }, 'snap'], [100, 'pirXBeat'],
    [112, 'pirXRaise', 'o'], [124, { p: 'pirXBeat', gh: 1 }, 'snap'], [136, 'pirXBeat'],
    [150, { p: 'pirQuench', glow: 1 }, 'o'], [168, { p: 'pirQuenchLift', glow: 1 }, 'sine'],
    [182, { p: 'pirXMoonLeap', gh: 0.95, glow: 1 }, 'o'],
    [PIR_X_FINAL, { p: 'pirXCleave', gh: 1, glow: 1, sq: 0.84 }, 'snap'],
    [PIR_X_FINAL + 14, { p: 'pirXCleave', sq: 1, gh: 0.3 }, 'o'],
    [232, 'pirSalute', 'io'],
    [PIR_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.pirAnvil = {
  len: PIR_X_LEN,
  aAnim: 'cine.pirAnvil',
  vAnim: [[0, 'cineHit'], [14, 'pirAnvilPin'], [152, 'pirAnvilPin'], [PIR_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    pirInit(M, A);
    A.pirXBonus = A.pirTemp > 0 ? 35 : Math.round(35 * clamp(A.pirHeat, 0, 100) / 100);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim + 240, lim - 240);
    emit(M, 'pirXSetup', A, { target: D.slot, cx: vx, side: f, bonus: A.pirXBonus });
    return {
      a: [
        [0, A.x, 0], [16, vx - f * 92, 0, 'o'], [140, vx - f * 92, 0],
        [168, vx - f * 112, 0, 'sine'], [184, vx - f * 30, -276, 'o'],
        [PIR_X_FINAL, vx - f * 50, 0, 'i2'], [220, vx - f * 142, 0, 'o'], [PIR_X_LEN, vx - f * 142, 0],
      ],
      v: [
        [0, D.x, D.y], [14, vx, -54, 'o'],
        [54, vx, -44, 'snap'], [66, vx, -54, 'o'],
        [90, vx, -42, 'snap'], [102, vx, -54, 'o'],
        [126, vx, -40, 'snap'], [140, vx, -54, 'o'],
        [PIR_X_FINAL - 1, vx, -50],
      ],
    };
  },
  events: [
    [6, 'pirXAnvil'],
    [34, 'pirXColossusRise'],
    ...PIR_X_STRIKES.map(([f], idx) => [f - 2, 'pirXStrike', { step: idx + 1 }]),
    ...PIR_X_STRIKES.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'pirHeavy', sfx: 'pirXStrike', big: 1 }]),
    [152, 'pirXQuench'],
    [182, 'pirXFinalPre'],
    [232, 'pirXSettle'],
  ],
  step(M, A, D, f) {
    if (f === PIR_X_FINAL - 1 && A.pirXBonus > 0 && D.hp > 1) {
      const extra = Math.min(A.pirXBonus, D.hp - 1);
      D.hp -= extra;
      D.comboDmg += extra;
      emit(M, 'pirXBonusDmg', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 100 });
    }
    if (f === PIR_X_LEN - 2) {
      A.pirHeat = 0;
      A.pirZone = 0;
      A.pirSlag = 0;
      A.pirOverArmed = 0;
      A.pirTemp = 300;
      A.pirTempMax = 300;
      A.pirXBonus = 0;
    }
  },
  final: {
    f: PIR_X_FINAL,
    hit: { dmg: PIR_X_FINAL_DMG, stun: 44, kb: [380, 920], akb: [380, 1120], gb: true, stop: 20, h: 'high', fx: 'pirXFinal', sfx: 'pirXFinal', big: 2 },
  },
  cam: [
    [0, 'mid', 1.05], [14, 'victim', 1.12], [38, 'mid', 0.86], [54, 'victim', 1.14], [90, 'victim', 1.18], [126, 'victim', 1.24],
    [152, 'mid', 0.92], [184, 'attacker', 0.82], [PIR_X_FINAL, 'victim', 1.34], [224, 'mid', 0.9], [PIR_X_LEN, 'mid', 1.0],
  ],
};

// ---------- IA ----------
function pirAiHook(AI, M, F, O, dist) {
  if (F.pirRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 250 && R() < 0.05) return IN.SUPER;
  if (O.y < -85 && O.vy < 320 && dist < 195 && R() < 0.15) return aiPress(AI, F, 'SU');
  if (F.pirTemp === 0 && F.pirSlag === 0 && F.pirHeat >= 80 && R() < 0.24) return aiPress(AI, F, 'SB');
  if (F.pirTemp === 0 && F.pirSlag === 0 && F.pirHeat >= 48 && (dist < 150 || dist > 260) && R() < 0.06) return aiPress(AI, F, 'SB');
  if (F.pirTemp === 0 && F.pirSlag === 0 && F.pirHeat < 76 && !(F.cd.SD > 0) && dist > 110 && dist < 380 && R() < 0.06) return aiPress(AI, F, 'SD');
  if (dist > 250 && dist < 560 && R() < (F.pirTemp > 0 ? 0.06 : 0.035)) return aiPress(AI, F, 'SN');
  if (dist > 155 && dist < 310 && F.pirHeat < 99 && R() < 0.045) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.pirra = {
  plan: 'poke', range: 165, keep: 215,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SD', 'SF'],
  mid: ['SF', 'HF', 'SN', 'HB', 'SD'],
  approach: ['LF', 'KF', 'SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['K', 'HF'], ['HB'], ['HD'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'H']],
  aiHook: pirAiHook,
};
