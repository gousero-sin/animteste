// Azougue, o Alquimista Líquido — especiais (SN carregável, SF, SD, SU, SB), aéreos especiais (JS, JSD),
// supremo em 3 atos Opus Magnum (CINE.mrcMagnum), projéteis (mrcGlob, mrcGrandGlob, mrcDrop) e IA (AI_PLUS.merc).
'use strict';

const MRC_GLOB_V = 820, MRC_GRAND_GLOB_V = 640, MRC_DROP_V = 780, MRC_SILVER_PROJ_K = 1.35;
const MRC_X_OPEN = 15, MRC_X_LEN = 312, MRC_X_FINAL = 236, MRC_X_FINAL_DMG = 156;
const MRC_X_STAGES = [[54, 32, 'mrcHeavy'], [98, 34, 'mrcNeedle'], [154, 38, 'mrcChem']];

Object.assign(MRC_DEF.poses, mrcPoses({
  // SN: Gota de Enxofre / Esfera de Homúnculo Volátil (carregável!)
  mrcGlobPre: { hip: [-2, -76], ln: 6, hd: -4, hF: [22, -14], hB: [16, -10], fF: [34, 0], fB: [-38, 0], pl: 10, pa: -8, aux: 0.5, glow: 0.35 },
  mrcGlobW: { hip: [-12, -74], ln: -4, hd: 2, hF: [4, -12], hB: [22, -16], fF: [32, 0], fB: [-44, 0], pl: 18, pa: -6, aux: 0.5, glow: 0.65 },
  mrcGlob: { hip: [18, -70], ln: 22, hd: -10, hF: [60, -14], hB: [-28, 12], fF: [54, 0], fB: [-36, -4], pl: 46, pa: -6, aux: 0.5, glow: 0.9 },
  mrcGlobOver: { hip: [20, -70], ln: 26, hd: -12, hF: [58, -4], hB: [-34, 16], fF: [56, 0], fB: [-36, -4], pl: 52, pa: 4, aux: 0.4, glow: 0.45 },
  mrcGlobEnd: { hip: [10, -72], ln: 14, hd: -8, hF: [40, 2], hB: [-22, 14], fF: [48, 0], fB: [-36, 0], pl: 14, pa: 10, aux: 0.3 },
  // SF: Agulha de Azougue (lança-agulha multi-facetada de longo alcance)
  mrcNeedlePre: { hip: [-6, -70], ln: 10, hd: -6, hF: [18, -10], hB: [14, -4], fF: [32, 0], fB: [-42, 0], pl: 16, pa: -4, aux: 0.6, glow: 0.35 },
  mrcNeedleW: { hip: [-18, -62], ln: 18, hd: -8, hF: [-14, -6], hB: [26, -12], fF: [26, 0], fB: [-54, 0], pl: 30, pa: 0, aux: 0.6, glow: 0.55 },
  mrcNeedle: { hip: [30, -58], ln: 40, hd: -18, hF: [62, -10], hB: [-42, 12], fF: [74, 0], fB: [-40, -8], pl: 92, pa: -2, aux: 0.6, glow: 0.95 },
  mrcNeedleOver: { hip: [32, -60], ln: 42, hd: -18, hF: [60, -2], hB: [-44, 16], fF: [76, 0], fB: [-40, -6], pl: 98, pa: 2, aux: 0.6, glow: 0.5 },
  mrcNeedleEnd: { hip: [18, -66], ln: 22, hd: -10, hF: [44, 6], hB: [-30, 14], fF: [62, 0], fB: [-38, 0], pl: 28, pa: 8, aux: 0.55 },
  // SD: Selo de Sal (lâmina cromada + cristais cúbicos de sal)
  mrcSaltPre: { hip: [-2, -62], ln: 20, hd: -6, hF: [14, 18], hB: [18, 12], fF: [34, 0], fB: [-40, 0], pl: 14, pa: 26, aux: 0.25, glow: 0.3 },
  mrcSaltW: { hip: [-10, -52], ln: 30, hd: -8, hF: [-14, 28], hB: [24, 14], fF: [36, 0], fB: [-46, 0], pl: 22, pa: 38, aux: 0.25, glow: 0.5, sq: 0.94 },
  mrcSalt: { hip: [16, -42], ln: 46, hd: -14, hF: [56, 36], hB: [-34, 10], fF: [68, 0], fB: [-44, 0], pl: 78, pa: 14, aux: 0.25, glow: 0.9 },
  mrcSaltOver: { hip: [20, -44], ln: 48, hd: -16, hF: [58, 28], hB: [-38, 14], fF: [70, 0], fB: [-44, 0], pl: 82, pa: 6, aux: 0.25, glow: 0.45 },
  // SU: Coluna de Mercúrio (gêiser catedralício espiralado)
  mrcGeyserW: { hip: [-6, -48], ln: 30, hd: -10, hF: [24, 34], hB: [12, 34], fF: [36, 0], fB: [-40, 0], glow: 0.5, sq: 0.9 },
  mrcGeyser: { hip: [4, -96], ln: -10, hd: -26, hF: [28, -60], hB: [-18, -50], fF: [10, -28], fB: [-10, -16], pl: 76, pa: -86, aux: 0.6, glow: 1 },
  mrcGeyserTop: { hip: [0, -94], ln: 12, hd: 2, hF: [34, -26], hB: [-26, -28], fF: [20, -44], fB: [-8, -38], pl: 34, pa: -62, aux: 0.5, glow: 0.4 },
  // SB: Purgar Alambique (válvulas de vapor prateado em 360°)
  mrcPurgeW: { hip: [-6, -62], ln: 22, hd: 10, hF: [16, -8], hB: [12, -4], fF: [38, 0], fB: [-42, 0], glow: 0.5, sq: 0.9 },
  mrcPurge: { hip: [0, -80], ln: -18, hd: -22, hF: [50, -30], hB: [-48, -26], fF: [46, 0], fB: [-46, 0], pl: 42, pa: -28, aux: 0.2, glow: 1, sq: 1.07 },
  mrcPurgeOver: { hip: [0, -78], ln: -10, hd: -14, hF: [44, -18], hB: [-42, -16], fF: [44, 0], fB: [-44, 0], pl: 24, pa: -18, aux: 0.2, glow: 0.45 },
  // JS: Chuva de Azougue
  mrcRainW: { hip: [0, -90], ln: -14, hd: 6, hF: [16, -36], hB: [-24, -20], fF: [22, -40], fB: [-12, -24], glow: 0.45 },
  mrcRain: { hip: [0, -88], ln: 28, hd: -10, hF: [54, 18], hB: [-36, -12], fF: [20, -34], fB: [-18, -16], pl: 44, pa: 38, aux: 0.55, glow: 0.9 },
  mrcRainOver: { hip: [0, -88], ln: 20, hd: -6, hF: [44, 26], hB: [-32, -6], fF: [22, -30], fB: [-16, -14], pl: 22, pa: 44, aux: 0.4 },
  // poses da cinemática Opus Magnum em 3 atos
  mrcXCast: { hip: [0, -86], ln: -8, hd: -18, hF: [48, -40], hB: [-44, -36], fF: [28, 0], fB: [-28, 0], pl: 48, pa: -45, aux: 0.6, glow: 1 },
  mrcXRise: { hip: [0, -94], ln: -14, hd: -26, hF: [36, -58], hB: [-34, -56], fF: [14, -26], fB: [-14, -18], pl: 62, pa: -85, aux: 0.6, glow: 1 },
  mrcXRebisPose: { hip: [0, -96], ln: -6, hd: -22, hF: [52, -34], hB: [-50, -34], fF: [12, -20], fB: [-12, -20], pl: 56, pa: -35, aux: 0.2, glow: 1 },
  mrcXStrike: { hip: [18, -62], ln: 38, hd: -14, hF: [60, 10], hB: [-38, 16], fF: [64, 0], fB: [-44, -6], pl: 86, pa: 18, aux: 1, glow: 1 },
}));

Object.assign(MOVES.merc, {
  SN: {
    name: 'Gota de Enxofre', s: 10, a: 3, r: 20, special: true,
    desc: 'Dispara do alambique um glóbulo volátil de cinábrio e mercúrio (36 de dano) e pinga Enxofre no frasco; segure para destilar a Esfera de Homúnculo!',
    charge: { at: 7, min: 14, max: 34, btn: IN.SPECIAL },
    anim: [
      [0, 'ready'], [3, 'mrcGlobPre', 'o'], [7, { p: 'mrcGlobW', gh: 0.3 }, 'sine'],
      [10, { p: 'mrcGlob', gh: 0.75 }, 'snap'], [14, { p: 'mrcGlobOver', gh: 0.3 }, 'o'],
      [22, 'mrcGlobEnd', 'sine'], [33, 'ready', 'sine'],
    ],
    hits: [],
    script(M, F, O, f) {
      if (f === 10) {
        if (F.chargeLv === 2) spawnProjectile(M, F, O, 'mrcGrandGlob', {});
        else {
          const P = spawnProjectile(M, F, O, 'mrcGlob', {});
          if (F.chargeLv === 1) {
            const base = projHit(P);
            P.hitOverride = Object.assign({}, base, { dmg: Math.round(base.dmg * 1.2), stop: base.stop + 1 });
          }
        }
      }
    },
    ev: [[4, 'mrcBrewFx'], [10, 'mrcGlobCastFx'], [10, 'mrcChargeSlamFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Agulha de Azougue', s: 9, a: 7, r: 17, special: true,
    desc: 'O braço inteiro se alonga como agulha cromada perfurante de longo alcance (44 de dano) e pinga Mercúrio no frasco.',
    anim: [
      [0, 'ready'], [2, 'mrcNeedlePre', 'o'], [5, { p: 'mrcNeedleW', gh: 0.3 }, 'o'],
      [9, { p: 'mrcNeedle', gh: 1 }, 'snap'], [16, { p: 'mrcNeedleOver', gh: 0.65 }, 'o'],
      [23, { p: 'mrcNeedleEnd', gh: 0.2 }, 'sine'], [33, 'ready', 'sine'],
    ],
    vel: [[0, 0], [7, 0], [9, 860], [15, 400], [18, 0]],
    hits: [{ f: 9, n: 7, seg: MRC_BLADE, pad: 22, dmg: 44, stun: 25, bstun: 14, kb: [520, 0], stop: 7, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip', big: 1, chip: 4 }],
    ev: [[4, 'mrcMorphFx'], [9, 'mrcNeedleSculptFx']],
    cancel: ['X'], cw: [11, 26],
  },
  SD: {
    name: 'Selo de Sal', s: 9, a: 5, r: 19, special: true,
    desc: 'Espalha uma lâmina salina de mercúrio rente ao chão que derruba o rival (34 de dano) e pinga Sal no frasco.',
    anim: [
      [0, 'ready'], [2, 'mrcSaltPre', 'o'], [5, { p: 'mrcSaltW', gh: 0.25 }, 'o'],
      [9, { p: 'mrcSalt', gh: 0.85 }, 'snap'], [14, { p: 'mrcSaltOver', gh: 0.35 }, 'o'],
      [22, { p: 'mrcSaltPre', gh: 0 }, 'sine'], [33, 'ready', 'sine'],
    ],
    vel: [[0, 0], [5, 220], [10, 0]],
    hits: [{ f: 9, n: 5, seg: MRC_BLADE, pad: 24, dmg: 34, stun: 24, bstun: 13, kb: [240, 0], kd: true, stop: 7, h: 'low', fx: 'mrcSalt', sfx: 'mrcBrew', big: 1, chip: 3 }],
    ev: [[4, 'mrcBrewFx'], [9, 'mrcSaltSculptFx']],
    cancel: ['X'], cw: [9, 24],
  },
  SU: {
    name: 'Coluna de Mercúrio', s: 4, a: 16, r: 14, special: true, landEnds: true, landLag: 9,
    desc: 'O sobretudo explode para o alto como gêiser metálico pontiagudo antiaéreo, invulnerável nos primeiros quadros.',
    anim: [
      [0, 'ready'], [2, { p: 'mrcGeyserW', gh: 0.3 }, 'o'], [4, { p: 'mrcGeyser', gh: 1 }, 'snap'],
      [13, { p: 'mrcGeyser', gh: 0.8 }], [20, { p: 'mrcGeyserTop', gh: 0.4 }, 'o'], [28, { p: 'mrcFall', gh: 0 }, 'sine'], [34, 'mrcFall'],
    ],
    inv: [1, 6],
    impulse: [[4, -1380, 90]],
    hits: [{ f: 4, n: 12, seg: [MRC_BLADE, MRC_HEAD], pad: 32, dmg: 54, stun: 30, bstun: 14, kb: [90, -960], akb: [110, -980], stop: 7, h: 'mid', fx: 'mrcNeedle', sfx: 'mrcWhip', big: 1 }],
    ev: [[4, 'mrcGeyserSculptFx']],
    cancel: ['X'], cw: [8, 24],
  },
  SB: {
    name: 'Purgar Alambique', s: 6, a: 5, r: 16, special: true, cd: MRC_PURGE_CD,
    desc: 'Libera vapor metálico pressurizado ao redor do corpo, afastando quem cola e convertendo reagentes do frasco em barra.',
    anim: [
      [0, 'ready'], [3, { p: 'mrcPurgeW', gh: 0.2 }, 'o'], [6, { p: 'mrcPurge', gh: 0.85 }, 'snap'],
      [12, { p: 'mrcPurgeOver', gh: 0.35 }, 'o'], [20, { p: 'mrcReady', gh: 0 }, 'sine'], [27, 'ready', 'sine'],
    ],
    hits: [{ f: 6, n: 5, box: [-130, -195, 260, 195], dmg: MRC_PURGE_WEAK, mrcPurgeHit: true, stun: 22, bstun: 12, kb: [540, -160], akb: [500, -240], stop: 6, h: 'mid', fx: 'mrcVaporHit', sfx: 'mrcPurge', big: 1 }],
    ev: [[6, 'mrcPurgeSculptFx']],
    cancel: ['X'], cw: [6, 20],
  },
  // ---------- especiais aéreos ----------
  JS: {
    name: 'Chuva de Azougue', s: 7, a: 5, r: 12, air: true, special: true, landLag: 6,
    desc: 'Dispara no ar três gotas pesadas de mercúrio espelhado em leque diagonal, impulsionando o corpo em recuo suave.',
    anim: [[0, 'mrcFall'], [4, { p: 'mrcRainW', gh: 0.25 }, 'o'], [7, { p: 'mrcRain', gh: 0.85 }, 'snap'], [13, { p: 'mrcRainOver', gh: 0.3 }, 'o'], [24, { p: 'mrcFall', gh: 0 }, 'sine']],
    impulse: [[7, -260, -140]],
    hits: [],
    script(M, F, O, f) {
      if (f === 7) {
        for (const ang of [26, 43, 60]) spawnProjectile(M, F, O, 'mrcDrop', { ang });
      }
    },
    ev: [[7, 'mrcRainSculptFx']],
  },
  JSD: {
    name: 'Peso de Chumbo', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 6,
    desc: 'Transforma o corpo numa esfera cromada maciça que despenca em diagonal sobre o rival e quica ao tocar o chão.',
    anim: [[0, 'mrcFall'], [4, { p: 'mrcTuck', gh: 0.3 }, 'o'], [7, { p: 'mrcSphere', rot: 90, gh: 1, glow: 0.95 }, 'snap'], [16, { p: 'mrcSphere', rot: 240, gh: 0.85 }], [25, { p: 'mrcSphere', rot: 340, gh: 0.65 }], [37, { p: 'mrcFall', rot: 360, gh: 0 }, 'sine']],
    impulse: [[7, 1720, 90]],
    hits: [{ f: 7, n: 18, box: [-48, -130, 108, 134], dmg: 52, stun: 24, bstun: 14, kb: [220, -260], akb: [200, 760], gb: true, stop: 8, h: 'high', fx: 'mrcHeavy', sfx: 'mrcHeavy', big: 1, chip: 4 }],
    ev: [[4, 'mrcMorphFx'], [7, 'mrcSphereSculptFx']],
    onLand(M, F) {
      F.vy = -740; F.y = -1; F.vx = F.face * 120;
      F.jumps = Math.max(1, statsOf(F).maxJumps - 1);
      go(F, 'air', 'jump2');
      emit(M, 'mvfx', F, { name: 'mrcBounceFx', o: { r: 86 }, mv: 'JSD' });
    },
  },
  // ---------- supremo em 3 atos ----------
  X: {
    name: 'Opus Magnum', super: true, special: true, freeze: 20,
    desc: 'Abre o Planetário Hermético e submete o rival aos três atos da Grande Obra até a supernova da Pedra Filosofal.',
    s: 16, a: 8, r: 22,
    anim: [
      [0, 'ready'], [4, { p: 'mrcNeedleW', gh: 0.3, glow: 0.8 }, 'o'], [10, { p: 'mrcCrouch', gh: 0.6, glow: 1 }, 'o'],
      [16, { p: 'mrcNeedle', gh: 1, glow: 1 }, 'snap'], [24, { p: 'mrcNeedleOver', gh: 0.7 }],
      [34, { p: 'mrcBrake', gh: 0 }, 'o'], [46, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) chaseTo(F, O, 44, 1550);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 8, seg: [MRC_BLADE, MRC_HEAD, MRC_LEG_HIP], pad: 28, dmg: MRC_X_OPEN, noScale: true, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'mrcHeavy', sfx: 'mrcHeavy', chip: 24, g: 60, big: 2, cine: 'mrcMagnum' }],
    ev: [[2, 'mrcXCall'], [16, 'mrcNeedleSculptFx']],
  },
});

// ---------- projéteis ----------
PROJ.mrcGlob = {
  life: 58, hits: 1, w: 48, h: 42, noReflect: false,
  hit: { dmg: 36, stun: 20, bstun: 11, kb: [270, 0], akb: [250, -300], stop: 5, h: 'mid', fx: 'mrcChem', sfx: 'mrcDrop', chip: 3 },
  init(M, P, F) {
    const fast = F.mrcTrans === 2 && F.mrcTransT > 0 ? MRC_SILVER_PROJ_K : 1;
    P.x = F.x + F.face * 58; P.y = F.y - 110; P.y0 = P.y;
    P.vx = F.face * MRC_GLOB_V * fast; P.vy = 0; P.fast = fast > 1 ? 1 : 0;
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y = P.y0 + Math.sin(P.t * 0.28) * 8;
    void M;
  },
};

// Esfera de Homúnculo Volátil (SN carregado em chargeLv === 2: enorme, 2 acertos!)
PROJ.mrcGrandGlob = {
  life: 78, hits: 2, rehit: 5, pierce: true, w: 96, h: 92, noReflect: false,
  hit: { dmg: 34, stun: 24, bstun: 13, kb: [180, 0], akb: [220, -280], stop: 6, h: 'mid', fx: 'mrcChem', sfx: 'mrcHeavy', big: 1, chip: 5 },
  init(M, P, F) {
    const fast = F.mrcTrans === 2 && F.mrcTransT > 0 ? MRC_SILVER_PROJ_K : 1;
    P.x = F.x + F.face * 68; P.y = F.y - 110; P.y0 = P.y;
    P.vx = F.face * MRC_GRAND_GLOB_V * fast; P.vy = 0; P.fast = fast > 1 ? 1 : 0;
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y = P.y0 + Math.sin(P.t * 0.22) * 6;
    void M;
  },
  onContact(M, P, r, A, D) {
    if (P.hits > 0) { P.vx = P.face * 240; if (D) P.x = lerp(P.x, D.x, 0.4); }
    void M; void r; void A;
  },
};

PROJ.mrcDrop = {
  life: 44, hits: 1, w: 34, h: 34, noReflect: false,
  hit: { dmg: 16, stun: 17, bstun: 9, kb: [200, -140], akb: [200, -240], stop: 4, h: 'high', fx: 'mrcSlash', sfx: 'mrcDrop', chip: 2 },
  init(M, P, F, O, o) {
    const fast = F.mrcTrans === 2 && F.mrcTransT > 0 ? MRC_SILVER_PROJ_K : 1;
    const a = ((o && o.ang) || 42) * DEG, sp = MRC_DROP_V * fast;
    P.x = F.x + F.face * 44; P.y = F.y - 96;
    P.vx = F.face * Math.cos(a) * sp; P.vy = Math.sin(a) * sp;
    void M; void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) {
      killProj(M, P, 'floor');
      emit(M, 'mrcDropEnd', M.fighters[P.owner], { px: P.x, py: -2 });
    }
  },
};

// ---------- cinemática do supremo em 3 atos: Opus Magnum ----------
MRC_DEF.anims['cine.mrcMagnum'] = {
  k: [
    [0, { p: 'mrcNeedle', gh: 1, glow: 1 }],
    [14, { p: 'mrcHop', gh: 0.7, glow: 0.9 }, 'o'],
    [28, { p: 'mrcXCast', gh: 0.4, glow: 1 }, 'sine'],
    [54, { p: 'mrcXCast', hF: [56, -24], pl: 66, pa: -18, aux: 0.2, glow: 1 }, 'snap'],
    [80, { p: 'mrcXRise', glow: 1 }, 'o'],
    [98, { p: 'mrcXRise', pl: 78, pa: -88, aux: 0.6, gh: 0.85, glow: 1 }, 'snap'],
    [128, { p: 'mrcXRebisPose', glow: 1 }, 'sine'],
    [154, { p: 'mrcOpus', hF: [38, -62], pl: 74, pa: -80, aux: 1, glow: 1 }, 'snap'],
    [198, { p: 'mrcAirMaceW', glow: 1, gh: 0.85 }, 'o'],
    [MRC_X_FINAL - 2, { p: 'mrcXStrike', gh: 1, glow: 1 }, 'snap'],
    [MRC_X_FINAL + 20, { p: 'mrcXStrike', gh: 0.35, glow: 1 }],
    [276, { p: 'mrcRubedo', gh: 0, glow: 0.9 }, 'o'],
    [MRC_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.mrcMagnum = {
  len: MRC_X_LEN, aAnim: 'cine.mrcMagnum',
  vAnim: [[0, 'cineHit'], [24, 'mrcAmalgam'], [54, 'cineHit'], [92, 'mrcSuspended'], [154, 'cineSpin'], [MRC_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    mrcInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 240, lim - 240);
    emit(M, 'mrcXSetup', A, { target: D.slot, cx: vx, side: f, bonus: A.mrcXBonus || 0 });
    return {
      a: [
        [0, A.x, 0], [18, vx - f * 175, 0, 'o'], [74, vx - f * 175, 0],
        [98, vx - f * 155, -95, 'o'], [154, vx - f * 135, -185, 'sine'],
        [204, vx - f * 92, -300, 'o'], [MRC_X_FINAL, vx - f * 52, 0, 'i2'],
        [MRC_X_FINAL + 22, vx - f * 145, 0, 'o'], [MRC_X_LEN, vx - f * 145, 0],
      ],
      v: [
        [0, D.x, D.y], [20, vx, 0, 'o'], [38, vx, -165, 'o'],
        [98, vx, -185, 'sine'], [154, vx, -235, 'sine'], [208, vx, -250, 'sine'],
        [MRC_X_FINAL - 1, vx, -110, 'i2'],
      ],
    };
  },
  events: [
    [4, 'mrcXCircle'],
    [36, 'mrcXRetortLock'],
    [50, 'mrcXNigredo'],
    [MRC_X_STAGES[0][0], 'dmg', { dmg: MRC_X_STAGES[0][1], fx: MRC_X_STAGES[0][2], sfx: 'mrcHeavy', big: 1 }],
    [92, 'mrcXAlbedo'],
    [MRC_X_STAGES[1][0], 'dmg', { dmg: MRC_X_STAGES[1][1], fx: MRC_X_STAGES[1][2], sfx: 'mrcWhip', big: 1 }],
    [128, 'mrcXRebisRise'],
    [150, 'mrcXCitrinitas'],
    [MRC_X_STAGES[2][0], 'dmg', { dmg: MRC_X_STAGES[2][1], fx: MRC_X_STAGES[2][2], sfx: 'mrcXBoil', big: 1 }],
    [206, 'mrcXStone'],
    [MRC_X_FINAL + 2, 'mrcXRubedo'],
    [282, 'mrcXSettle'],
  ],
  step(M, A, D, f) {
    // aplica o bônus exato (+25 em Transmutação ou +40 em Rubedo) antes do impacto final
    if (f === MRC_X_FINAL - 1 && A.mrcXBonus > 0 && D.hp > 1) {
      const extra = Math.min(D.hp - 1, A.mrcXBonus);
      D.hp -= extra;
      D.comboDmg += extra;
      emit(M, 'mrcXBonusDmg', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 });
    }
    if (f === MRC_X_LEN - 2) { A.mrcXBonus = 0; A.mrcHp = A.hp; }
  },
  final: { f: MRC_X_FINAL, hit: { dmg: MRC_X_FINAL_DMG, stun: 44, kb: [0, 920], akb: [0, 1150], gb: true, stop: 20, h: 'high', fx: 'mrcXHit', sfx: 'mrcXGold', big: 2 } },
  cam: [
    [0, 'mid', 1.05], [20, 'victim', 0.92], [54, 'victim', 1.02], [98, 'victim', 0.88],
    [134, 'victim', 0.72], [198, 'victim', 0.76], [MRC_X_FINAL, 'victim', 1.3], [268, 'mid', 0.88], [MRC_X_LEN, 'mid', 1.0],
  ],
};

// ---------- IA ----------
function mrcPickBrewMove(F, dist) {
  const mask = F.mrcMask || 0;
  if (F.mrcFlask.length === 1) {
    const a = F.mrcFlask[0];
    for (const [b, mv] of [[2, 'SF'], [1, 'SN'], [3, 'SD']]) {
      const tr = mrcPairId(a, b);
      if (!(mask & (1 << (tr - 1)))) {
        if (mv === 'SD' && dist > 230) continue;
        if (mv === 'SF' && dist > 300) continue;
        return mv;
      }
    }
  }
  if (dist > 250) return 'SN';
  if (dist > 165) return 'SF';
  return 'SD';
}

function mrcAiHook(AI, M, F, O, dist) {
  if (F.mrcRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 250 && R() < 0.06) return IN.SUPER;
  if (O.y < -85 && O.vy < 280 && dist < 195 && R() < 0.15) return aiPress(AI, F, 'SU');
  const omv = O.st === 'attack' ? moveOf(O) : null;
  if (!(F.cd.SB > 0) && dist < 165 && omv && O.mf < omv.s && R() < 0.14) return aiPress(AI, F, 'SB');
  if (!(F.cd.SB > 0) && F.mrcFlask.length > 0 && F.meter >= 85 && F.meter < 100 && dist < 210 && R() < 0.08) return aiPress(AI, F, 'SB');
  if ((!F.mrcDidRubedo || F.mrcTransT === 0) && R() < 0.055) {
    const mv = mrcPickBrewMove(F, dist);
    return aiPress(AI, F, mv);
  }
  return undefined;
}

AI_PLUS.merc = {
  plan: 'rush', range: 145, keep: 195,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SF'],
  mid: ['SF', 'HF', 'SN', 'SD', 'HB'],
  approach: ['SF', 'LF', 'KF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF']],
  aiHook: mrcAiHook,
};
