// Especiais refinados, Bomba Shakudama Tripla (SN carregado), projéteis, Supremo Cinematográfico em 3 Atos
// (Grande Festival de Verão) e IA de Hanabi, a Artífice da Pólvora.
'use strict';

const PAV_STAR_V = 1080, PAV_STAR_RANGE = 490;
const PAV_GRAND_V = 1020, PAV_GRAND_RANGE = 720;
const PAV_X_OPEN = 15, PAV_X_LEN = 330, PAV_X_FINAL = 244;
// Ato 1 (f=28, rojão-dragão: 20) + Ato 2 (3 aberturas gigantes f=88, 134, 180: 45 cada) + Ato 3 (f=244: 110) + abertura 15 = 280
const PAV_X_BURSTS = [
  [28, 20, 'pavSpark', 'pavXLaunch'],
  [88, 45, 'pavBloom0', 'pavXSky'],
  [134, 45, 'pavBloom1', 'pavXSky'],
  [180, 45, 'pavBloom2', 'pavXSky'],
];
const PAV_X_FINAL_DMG = 110;

Object.assign(PAV_DEF.poses, pavPoses({
  // SN: Bacamarte de Festa — soca carga no bocal, firma a base e sofre coice real do morteiro
  pavSnPre: { hip: [-6, -70], ln: 12, hd: 4, hF: [24, 12], hB: [6, -14], fF: [36, 0], fB: [-40, 0], sa: -28, sg: 38, glow: 0.35 },
  pavSnW: { hip: [-14, -66], ln: -6, hd: -2, hF: [18, 4], hB: [-6, 16], fF: [34, 0], fB: [-46, 0], sa: -10, sg: 40, sb: 14, glow: 0.75, aux: 0.5 },
  pavSnFire: { hip: [16, -68], ln: 22, hd: -12, hF: [52, -8], hB: [20, 6], fF: [54, 0], fB: [-38, -4], sa: -8, sg: 28, sb: 10, glow: 1, aux: 1 },
  pavSnKick: { hip: [-14, -72], ln: -20, hd: 10, hF: [26, -26], hB: [4, -10], fF: [44, -6], fB: [-48, 0], sa: -34, sg: 36, sb: 12, aux: 0.8 },
  // SF: Foguete de Mão — vira o bocal para trás e voa impulsionada pelo jato listrado
  pavSfPre: { hip: [-8, -64], ln: 16, hd: -4, hF: [18, 12], hB: [-14, 14], fF: [32, 0], fB: [-44, 0], sa: 152, sg: 30, sb: 54, glow: 0.4 },
  pavSfW: { hip: [-18, -56], ln: 30, hd: -12, hF: [10, 20], hB: [-24, 12], fF: [28, 0], fB: [-54, 0], sa: 170, sg: 26, sb: 62, glow: 0.7 },
  pavSfFly: { hip: [22, -64], ln: 54, hd: -26, hF: [-10, 22], hB: [-34, 14], fF: [52, -12], fB: [-58, -20], sa: 174, sg: 22, glow: 1, aux: 1 },
  // SD: Riscar Pederneira — agacha fundo batendo pederneira na mecha junto ao chão
  pavSdW: { hip: [-8, -50], ln: 32, hd: 8, hF: [18, -8], hB: [-14, -12], fF: [34, 0], fB: [-42, 0], sa: 146, sg: 34 },
  pavSdSpark: { hip: [10, -44], ln: 46, hd: 10, hF: [46, 40], hB: [36, 36], fF: [54, 0], fB: [-44, 0], sa: 160, sg: 32, glow: 1, aux: 0.95 },
  // SU: Subida de Rojão — crava o disparo para baixo e decola girando em hélice
  pavSuW: { hip: [-2, -48], ln: 32, hd: -6, hF: [24, 28], hB: [8, 32], fF: [36, 0], fB: [-40, 0], sa: 86, sg: 32, sb: 10, glow: 0.6 },
  pavSuRise: { hip: [2, -96], ln: -10, hd: -24, hF: [22, -50], hB: [6, -36], fF: [14, -32], fB: [-12, -18], sa: 92, sg: 56, sb: 22, glow: 1, aux: 1 },
  // SB: Cortar o Pavio / Girar Tambor de Sal
  pavSbW: { hip: [-8, -70], ln: 8, hd: 6, hF: [18, 10], hB: [12, 14], fF: [34, 0], fB: [-40, 0], sa: 140, sg: 34, aux: 0.5 },
  pavSbAct: { hip: [-16, -74], ln: -12, hd: -4, hF: [50, -12], hB: [20, 12], fF: [28, 0], fB: [-50, -6], sa: 154, sg: 34, glow: 0.8, aux: 0.95 },
  // JS & JSD no ar
  pavJsW: { hip: [0, -90], ln: 10, hd: -4, hF: [20, -8], hB: [0, 8], fF: [22, -40], fB: [-12, -22], sa: 30, sg: 38, sb: 12, glow: 0.5 },
  pavJsFire: { hip: [-10, -90], ln: -20, hd: 8, hF: [36, 4], hB: [14, 12], fF: [26, -28], fB: [-18, -38], sa: 38, sg: 28, sb: 10, glow: 1, aux: 1 },
  pavJsdDive: { hip: [4, -86], ln: 60, hd: -20, hF: [38, 28], hB: [18, 20], fF: [-32, -46], fB: [-48, -34], sa: 70, sg: 26, sb: 8, glow: 1, aux: 1 },
  // Supremo em 3 atos
  pavXFlint: { hip: [8, -46], ln: 42, hd: 8, hF: [48, 36], hB: [34, 32], fF: [50, 0], fB: [-42, 0], sa: 154, sg: 32, glow: 1, aux: 1 },
  pavXAim: { hip: [-8, -68], ln: -16, hd: -30, hF: [30, -36], hB: [10, -20], fF: [44, 0], fB: [-44, 0], sa: -70, sg: 30, sb: 10, glow: 1, aux: 1 },
  pavXMoon: { hip: [0, -92], ln: -18, hd: -14, hF: [26, -54], hB: [-22, -42], fF: [24, -44], fB: [-14, -30], sa: -96, sg: 38, glow: 1, aux: 1 },
  pavXDrop: { hip: [0, -88], ln: 46, hd: 14, hF: [34, 26], hB: [14, 20], fF: [-24, -42], fB: [-40, -30], sa: 86, sg: 26, sb: 8, glow: 1, aux: 1 },
}));

Object.assign(MOVES.pavio, {
  SN: {
    name: 'Bacamarte de Festa', s: 10, a: 3, r: 19, special: true,
    charge: { at: 6, min: 14, max: 34, btn: IN.SPECIAL },
    desc: 'Dispara uma bomba-estrela do Sal Metálico atual (acende o pavio no acerto); segurando o botão, dispara a Bomba Shakudama Tripla tricolor!',
    anim: [[0, 'ready'], [3, 'pavSnPre', 'o'], [6, 'pavSnW', 'sine'], [10, { p: 'pavSnFire', gh: 0.75 }, 'snap'], [14, 'pavSnKick', 'o'], [22, 'pavJabEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [10, -180], [15, 0]],
    script(M, F, O, f) {
      if (f === 7 && F.chargeLv) pavChargeRelease(M, F, O, 'SN', false);
      if (f === 10) {
        if (F.chargeLv === 2) {
          F.vx = -F.face * 340;
          spawnProjectile(M, F, O, 'pavGrandStar', {});
        } else {
          spawnProjectile(M, F, O, 'pavStar', { lv: F.chargeLv || 0 });
        }
      }
    },
    ev: [[3, 'pavPrimeFx'], [10, 'pavSnBlastFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Foguete de Mão', s: 9, a: 11, r: 16, special: true,
    desc: 'Aponta o morteiro para trás e usa o recuo da pólvora para voar rasante à frente envolta numa cauda de foguete; acende o pavio no acerto.',
    anim: [[0, 'ready'], [3, 'pavSfPre', 'o'], [6, { p: 'pavSfW', gh: 0.3 }, 'o'], [9, { p: 'pavSfFly', gh: 1 }, 'snap'], [19, { p: 'pavSfFly', gh: 0.7 }], [25, { p: 'pavBrake', gh: 0.2 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [9, 960], [18, 520], [22, 0]],
    hits: [{ f: 9, n: 11, seg: [PAV_HAND, ['hip', 'neck', 'head'], PAV_LEG_HIP], pad: 26, dmg: 46, stun: 25, bstun: 14, kb: [560, 0], akb: [520, -280], stop: 7, h: 'mid', fx: 'pavBlast', sfx: 'pavWhistle', big: 1, chip: 4 }],
    ev: [[4, 'pavPrimeFx'], [9, 'pavSfBoosterFx'], [14, 'pavRocketJetFx']],
    cancel: ['X'], cw: [11, 28],
  },
  SD: {
    name: 'Riscar Pederneira', s: 7, a: 4, r: 16, special: true,
    desc: 'Risca pederneira no chão soltando um leque de faíscas baixas e acende o pavio na hora mesmo sem acertar (se já aceso, adianta 45 quadros).',
    anim: [[0, 'ready'], [4, 'pavSdW', 'o'], [7, { p: 'pavSdSpark', gh: 0.65 }, 'snap'], [11, 'pavSdSpark'], [18, 'pavCrouch', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [8, 0]],
    hits: [{ f: 7, n: 4, box: [8, -82, 185, 82], dmg: 28, stun: 20, bstun: 11, kb: [220, 0], stop: 5, h: 'low', fx: 'pavSpark', sfx: 'pavLight', chip: 2 }],
    ev: [[7, 'pavSdFlintFx']],
    cancel: ['X'], cw: [7, 21],
  },
  SU: {
    name: 'Subida de Rojão', s: 4, a: 16, r: 15, special: true, landEnds: true, landLag: 9,
    desc: 'Dispara o morteiro contra o chão e sobe girando numa espiral de rojão antiaéreo, invulnerável nos primeiros quadros; acende o pavio no acerto.',
    anim: [
      [0, 'ready'], [3, { p: 'pavSuW', gh: 0.3 }, 'o'], [5, { p: 'pavSuRise', gh: 1 }, 'snap'],
      [11, { p: 'pavSuRise', turn: 1, gh: 0.9 }, 'l'], [17, { p: 'pavSuRise', turn: 2, gh: 0.7 }, 'l'],
      [24, { p: 'pavApex', turn: 2, gh: 0.3 }, 'o'], [35, { p: 'pavFall', turn: 2, gh: 0 }, 'sine'],
    ],
    inv: [1, 6],
    script(M, F, O, f) { if (f === 4) { F.vy = -1520; F.vx = F.face * 110; } void O; },
    hits: [{ f: 4, n: 14, box: [-44, -210, 175, 220], dmg: 48, stun: 30, bstun: 14, kb: [90, -920], akb: [110, -960], stop: 7, h: 'mid', fx: 'pavBlast', sfx: 'pavWhistle', big: 1 }],
    ev: [[4, 'pavSuHelixFx'], [10, 'pavRocketTrailFx']],
    cancel: ['X'], cw: [6, 26],
  },
  SB: {
    name: 'Cortar o Pavio', s: 6, a: 5, r: 14, special: true, cd: PAV_SB_CD,
    desc: 'Apagado: gira o tambor trocando o Sal Metálico (Estrôncio, Cobre, Potássio) com estalinhos. Aceso: corta o pavio com tesoura por +15 de barra.',
    anim: [[0, 'ready'], [3, 'pavSbW', 'o'], [6, { p: 'pavSbAct', gh: 0.65 }, 'snap'], [11, 'pavSbAct'], [18, 'pavHop', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, -280], [8, -100], [11, 0]],
    hits: [
      { f: 6, n: 5, box: [0, -155, 200, 145], dmg: 22, stun: 18, bstun: 11, kb: [240, 0], stop: 4, h: 'mid', fx: 'pavPop', sfx: 'pavPop' },
      { f: 6, n: 5, box: [0, -165, 250, 155], dmg: 28, stun: 21, bstun: 12, kb: [320, -180], akb: [300, -260], stop: 5, h: 'mid', fx: 'pavSpark', sfx: 'pavSnip' },
    ],
    ev: [[6, 'pavSbToolFx']],
    cancel: ['X'], cw: [6, 20],
  },
  JS: {
    name: 'Salva Aérea', s: 7, a: 4, r: 13, air: true, special: true, landLag: 5,
    desc: 'No ar, dispara uma bomba-estrela em diagonal para baixo enquanto o coice do morteiro a impulsiona para trás e para cima.',
    anim: [[0, 'pavFall'], [4, 'pavJsW', 'o'], [7, { p: 'pavJsFire', gh: 0.85 }, 'snap'], [12, 'pavJsFire'], [24, 'pavFall', 'sine']],
    impulse: [[7, -360, -260]],
    proj: [[7, 'pavAirStar']],
    ev: [[7, 'pavJsSalvoFx']],
  },
  JSD: {
    name: 'Morteiro Invertido', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 7,
    desc: 'Mergulha cravando a boca do morteiro no chão num estouro vulcânico que a faz quicar de volta para o ar; acende o pavio se acertar.',
    anim: [[0, 'pavFall'], [4, { p: 'pavAirSlamW', gh: 0.3 }, 'o'], [7, { p: 'pavJsdDive', gh: 1 }, 'snap'], [25, { p: 'pavJsdDive', gh: 0.6 }], [37, 'pavFall', 'sine']],
    impulse: [[7, 1620, 280]],
    hitBounce: [210, 760],
    hits: [{ f: 7, n: 18, seg: [PAV_TUBE, PAV_LEG], pad: 26, dmg: 50, stun: 24, bstun: 13, kb: [220, -260], akb: [200, 760], gb: true, stop: 8, h: 'high', fx: 'pavBlast', sfx: 'pavMortar', big: 1, chip: 4 }],
    ev: [[7, 'pavJsdDiveFx']],
    onLand(M, F) {
      F.vy = -720; F.y = -1; F.vx = -F.face * 130;
      F.jumps = Math.max(1, statsOf(F).maxJumps - 1);
      go(F, 'air', 'jump2b');
      emit(M, 'mvfx', F, { name: 'pavInvertLandFx', o: { r: 80 }, mv: 'JSD' });
    },
  },
  X: {
    name: 'Grande Festival de Verão', super: true, special: true, freeze: 20,
    desc: 'Prende o rival num Rojão-Dragão rumo à noite de festival, detona Peônia, Saturno e Crossette no céu e encerra na Coroa Imperial Kamuro!',
    s: 16, a: 8, r: 24,
    anim: [[0, 'ready'], [5, { p: 'pavChargeW', gh: 0.4, glow: 0.8 }, 'o'], [12, { p: 'pavCrouch', gh: 0.7, glow: 1 }, 'o'], [16, { p: 'pavCharge', gh: 1, glow: 1 }, 'snap'], [24, { p: 'pavCharge', gh: 0.7 }], [35, 'pavBrake', 'o'], [48, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) chaseTo(F, O, 48, 1520);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 8, seg: [PAV_TUBE, PAV_LEG_HIP], pad: 30, dmg: PAV_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'pavBlast', sfx: 'pavMortar', chip: 24, g: 60, big: 2, cine: 'pavFestival' }],
    ev: [[2, 'pavXCall'], [16, 'pavMuzzleFx']],
  },
});

// ---------- Projéteis ----------
PROJ.pavStar = {
  life: 44, hits: 1, w: 62, h: 46, noReflect: false,
  hit: { dmg: 36, stun: 20, bstun: 12, kb: [280, 0], akb: [260, -300], stop: 5, h: 'mid', fx: 'pavSpark', sfx: 'pavMortar', chip: 3 },
  init(M, P, F, O, o) {
    P.salt = F.pavSalt || 0;
    P.lv = (o && o.lv) || 0;
    P.x0 = F.x + F.face * 56; P.y0 = F.y - 102;
    P.x = P.x0; P.y = P.y0;
    P.vx = F.face * PAV_STAR_V; P.vy = -40;
    const dmg = P.lv === 1 ? 44 : 36;
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, PROJ.pavStar.hit, { dmg, fx: 'pavBloom' + P.salt });
    void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    const u = Math.abs(P.x - P.x0) / PAV_STAR_RANGE;
    P.y = P.y0 - Math.sin(Math.PI * Math.min(1, u)) * 22;
    if (u >= 1) killProj(M, P, 'range');
  },
};

// Bomba Shakudama Tripla (SN em chargeLv === 2): cruza a arena soltando estrelas das 3 cores e abre crisântemo duplo!
PROJ.pavGrandStar = {
  life: 54, hits: 3, rehit: 4, w: 96, h: 86, pierce: true, noClash: true, noReflect: true,
  hit: { dmg: 24, stun: 24, bstun: 18, kb: [120, 0], akb: [140, -200], stop: 4, h: 'mid', fx: 'pavBloom0', sfx: 'pavMortar', big: 1, chip: 4, g: 24 },
  init(M, P, F) {
    P.salt = F.pavSalt || 0;
    P.x0 = F.x + F.face * 60; P.y0 = F.y - 98;
    P.x = P.x0; P.y = P.y0;
    P.vx = F.face * PAV_GRAND_V; P.vy = 0; P.stuck = 0;
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, PROJ.pavGrandStar.hit);
  },
  step(M, P) {
    if (P.stuck) {
      const D = M.fighters[1 - P.owner];
      if (D && D.hp > 0) { P.x = lerp(P.x, D.x, 0.55); P.y = lerp(P.y, Math.min(-88, D.y - 90), 0.55); }
      return;
    }
    P.x += P.vx * DT;
    const u = Math.abs(P.x - P.x0) / PAV_GRAND_RANGE;
    P.y = P.y0 - Math.sin(Math.PI * Math.min(1, u)) * 28;
    if (P.t % 3 === 1) emit(M, 'pavGrandTrail', M.fighters[P.owner], { px: P.x, py: P.y, t: P.t });
    if (u >= 1) {
      emit(M, 'pavGrandDouble', M.fighters[P.owner], { px: P.x, py: P.y });
      killProj(M, P, 'range');
    }
  },
  onContact(M, P) {
    P.stuck = 1;
    if (P.hits === 2) {
      P.hitOverride = Object.assign({}, P.hitOverride, { dmg: 24, fx: 'pavBloom1', sfx: 'pavCrackle' });
    } else if (P.hits === 1) {
      P.hitOverride = Object.assign({}, P.hitOverride, { dmg: 32, stun: 32, bstun: 22, kb: [520, -380], akb: [520, -400], stop: 9, fx: 'pavChargeBoom', sfx: 'pavBloom', big: 2, g: 28 });
    } else if (P.hits <= 0) {
      emit(M, 'pavGrandDouble', M.fighters[P.owner], { px: P.x, py: P.y });
    }
  },
};

PROJ.pavAirStar = {
  life: 38, hits: 1, w: 58, h: 48, noReflect: false,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [260, -180], akb: [250, -300], stop: 5, h: 'high', fx: 'pavSpark', sfx: 'pavMortar', chip: 3 },
  init(M, P, F) {
    P.salt = F.pavSalt || 0;
    P.x = F.x + F.face * 48; P.y = F.y - 82;
    P.vx = F.face * 920; P.vy = 620;
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, PROJ.pavAirStar.hit, { fx: 'pavBloom' + P.salt });
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -6) {
      emit(M, 'pavStarGround', M.fighters[P.owner], { px: P.x, py: -6, salt: P.salt });
      killProj(M, P, 'floor');
    }
  },
};

// Crisântemo Real — explosão do Pavio no Zero nas 3 cores de Sal Metálico
PROJ.pavBloom = {
  life: 16, hits: 1, rehit: 4, worldOut: true, noReflect: true, noClash: true, pierce: true,
  hit: { dmg: 30, noScale: true, stun: 26, bstun: 12, kb: [180, -420], stop: 6, h: 'mid', fx: 'pavBloom0', sfx: 'pavBloom', big: 1 },
  init(M, P, F, O, o) {
    const salt = o && o.salt !== undefined ? o.salt : (F.pavSalt || 0);
    const lim = pavLim(), dist = O ? Math.abs(O.x - F.x) : 999;
    P.salt = salt;
    P.track = O && dist <= PAV_BLOOM_NEAR ? 1 : 0;
    P.x = P.track ? O.x : clamp(F.x + F.face * PAV_BLOOM_FWD, -lim, lim);
    P.y = P.track ? Math.min(-88, O.y - 90) : -95;
    P.face = O ? (sgn(O.x - F.x) || F.face) : F.face;
    P.vx = P.face;
    if (salt === 0) {
      P.life = 12; P.hits = 1; P.bw = 190; P.bh = 200;
      P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: 30, noScale: true, stun: 28, bstun: 12, kb: [180, -420], akb: [180, -440], stop: 7, h: 'mid', fx: 'pavBloom0', sfx: 'pavBloom', big: 1, g: 14, push: 1 });
    } else if (salt === 1) {
      P.life = 12; P.hits = 1; P.bw = 260; P.bh = 300;
      P.y = P.track ? Math.min(-115, O.y - 110) : -125;
      P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: 24, noScale: true, stun: 24, bstun: 12, kb: [580, 0], akb: [540, -340], stop: 6, h: 'mid', fx: 'pavBloom1', sfx: 'pavBloom', big: 1, g: 14, push: 1.4 });
    } else {
      P.life = 16; P.hits = 3; P.bw = 200; P.bh = 210;
      P.hitOverride = Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: 9, noScale: true, stun: 17, bstun: 20, kb: [110, 0], akb: [110, -240], stop: 3, h: 'mid', fx: 'pavBloom2', sfx: 'pavCrackle', big: 0, g: 8, push: 0.7 });
    }
  },
  box(P) { return [P.x - P.bw / 2, P.y - P.bh / 2, P.bw, P.bh]; },
  step(M, P) {
    if (P.salt === 2 && P.track) {
      const D = M.fighters[1 - P.owner];
      if (D && D.hp > 0) { P.x = lerp(P.x, D.x, 0.55); P.y = Math.min(-80, lerp(P.y, D.y - 90, 0.55)); }
    }
  },
  onContact(M, P) {
    if (P.salt === 2 && P.hits === 1) {
      P.hitOverride = Object.assign({}, P.hitOverride, { dmg: 10, stun: 20, bstun: 20, kb: [240, 0], stop: 5, big: 1 });
    }
  },
};

// ---------- Cinemática do Supremo em 3 Atos: Grande Festival de Verão ----------
PAV_DEF.anims['cine.pavFestival'] = {
  k: [
    [0, { p: 'pavCharge', gh: 1, glow: 1 }],
    [14, 'pavSdW', 'o'], [22, 'pavXFlint', 'snap'],
    [28, { p: 'pavXAim', gh: 0.8, glow: 1 }, 'snap'],
    [82, { p: 'pavXAim', hd: -32 }, 'sine'],
    [88, { p: 'pavSalute', glow: 1, aux: 1 }, 'snap'],
    [126, 'pavXAim', 'o'],
    [134, { p: 'pavCheer', glow: 1, aux: 1 }, 'snap'],
    [172, 'pavXAim', 'o'],
    [180, { p: 'pavSalute', hd: -28, glow: 1, aux: 1 }, 'snap'],
    [196, 'pavCrouch', 'o'],
    [210, { p: 'pavSuRise', gh: 1, glow: 1 }, 'snap'],
    [224, { p: 'pavXMoon', gh: 0.9, glow: 1 }, 'o'],
    [235, { p: 'pavXDrop', gh: 1, glow: 1 }, 'o'],
    [PAV_X_FINAL, { p: 'pavAirSlam', gh: 1, glow: 1 }, 'snap'],
    [264, { p: 'pavLand', sq: 0.82, gh: 0.3 }, 'snap'],
    [276, { p: 'pavLand', sq: 1, gh: 0 }, 'o'],
    [296, 'pavShoulder', 'o'], [PAV_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.pavFestival = {
  len: PAV_X_LEN, aAnim: 'cine.pavFestival',
  vAnim: [[0, 'cineHit'], [26, 'pavSwept'], [86, 'cineSpin'], [132, 'cineSpin'], [178, 'cineSpin'], [PAV_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    pavInit(M, A);
    A.pavXLit = A.pavLit ? 1 : 0;
    A.pavLit = 0; A.pavFuse = 0;
    const f = A.face, lim = pavLim() - 40;
    const vx = clamp(D.x, -lim + 240, lim - 240);
    emit(M, 'pavXSetup', A, { target: D.slot, cx: vx, side: f });
    return {
      a: [
        [0, A.x, 0], [16, vx - f * 86, 0, 'o'], [26, vx - f * 130, 0, 'o'], [196, vx - f * 130, 0],
        [214, vx - f * 30, -820, 'o'], [228, vx, -890, 'sine'],
        [PAV_X_FINAL, vx - f * 22, -490, 'i2'],
        [264, vx - f * 165, 0, 'o'], [PAV_X_LEN, vx - f * 165, 0],
      ],
      v: [
        [0, D.x, D.y], [24, vx, -28, 'o'],
        [28, vx, -84, 'i2'], [84, vx, -640, 'o'], [88, vx + f * 22, -680, 'snap'],
        [130, vx - f * 20, -730, 'sine'], [134, vx - f * 26, -760, 'snap'],
        [176, vx + f * 18, -780, 'sine'], [180, vx, -800, 'snap'],
        [228, vx, -700, 'sine'], [PAV_X_FINAL - 1, vx, -145, 'i2'],
      ],
    };
  },
  events: [
    [4, 'pavXNight'],
    [20, 'pavXCloseFlint'],
    [26, 'pavXIgnite'],
    ...PAV_X_BURSTS.map(([f], idx) => [f - 2, 'pavXShell' + idx]),
    ...PAV_X_BURSTS.map(([f, dmg, fx, sfx]) => [f, 'dmg', { dmg, fx, sfx, big: 1 }]),
    [PAV_X_FINAL - 12, 'pavXFinaleAim'],
    [PAV_X_FINAL + 2, 'pavXFinaleBoom'],
    [304, 'pavXSettle'],
  ],
  step(M, A, D, f) {
    if (f === PAV_X_FINAL - 1 && A.pavXLit && D.hp > 1) {
      const extra = 20;
      D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra;
      emit(M, 'pavXBonus', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 120 });
    }
    if (f === PAV_X_LEN - 2) A.pavXLit = 0;
  },
  final: { f: PAV_X_FINAL, hit: { dmg: PAV_X_FINAL_DMG, stun: 44, kb: [0, 920], akb: [0, 1140], gb: true, stop: 20, h: 'high', fx: 'pavXHit', sfx: 'pavXGrand', big: 2 } },
  cam: [
    [0, 'mid', 1.08], [20, 'mid', 1.32], [28, 'victim', 1.05], [58, 'victim', 0.80],
    [88, 'victim', 0.62], [134, 'victim', 0.58], [180, 'victim', 0.56],
    [220, 'victim', 0.74], [PAV_X_FINAL, 'victim', 1.15], [268, 'mid', 0.78], [PAV_X_LEN, 'mid', 1.0],
  ],
};

// ---------- IA ----------
function pavAiHook(AI, M, F, O, dist) {
  if (F.pavRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 250 && R() < 0.05) return IN.SUPER;
  if (O.y < -90 && O.vy < 300 && dist < 190 && R() < 0.15) return aiPress(AI, F, 'SU');
  if (F.pavLit === 0) {
    if (dist > 140 && dist < 340 && R() < 0.055) return aiPress(AI, F, 'SD');
    if (dist >= 340 && dist < 520 && R() < 0.04) return aiPress(AI, F, 'SN');
    if (dist > 260 && !(F.cd.SB > 0) && R() < 0.02) return aiPress(AI, F, 'SB');
  } else {
    if (F.pavFuse < 34 && dist > 410 && F.meter < 85 && !(F.cd.SB > 0) && R() < 0.25) return aiPress(AI, F, 'SB');
    if (dist > 170 && dist < 370 && R() < 0.06) return aiPress(AI, F, 'SF');
  }
  return undefined;
}

AI_PLUS.pavio = {
  plan: 'rush', range: 145, keep: 195,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SD', 'SF'],
  mid: ['SF', 'HF', 'SN', 'SD'],
  approach: ['SF', 'LF', 'KF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: pavAiHook,
};
