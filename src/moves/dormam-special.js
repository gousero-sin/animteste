// Dormam, o Soberano da Dimensão Negra — especiais (SN, SF, SD, SU, SB, JS, JSD), projéteis `PROJ.drm*`,
// supremo em 3 atos Domínio da Dimensão Negra (`CINE.drmDomain`, 320+ dano) e IA (`AI_DATA.dormam`).
'use strict';

const DRM_X_OPEN = 20;
const DRM_X_LEN = 264, DRM_X_FINAL = 204;
const DRM_X_STRIKES = [[44, 38], [84, 42], [118, 46], [152, 52]];
const DRM_X_FINAL_DMG = 122; // 20 + 38 + 42 + 46 + 52 + 122 = 320 base (≥ 305 garantido!)

Object.assign(DRM_DEF.poses, drmPoses({
  // SN — Chama Faltine
  drmCastW: { hip: [-10, -86], ln: -8, hd: -4, hF: [14, -26], hB: [-28, -8], fF: [30, 0], fB: [-38, 0], pl: 24, pa: -60, aux: 0, glow: 0.7 },
  drmCast: { hip: [16, -82], ln: 18, hd: -10, hF: [60, -14], hB: [-34, 12], fF: [48, 0], fB: [-34, -2], pl: 46, pa: -6, aux: 4, glow: 1 },
  drmCastOver: { hip: [18, -80], ln: 20, hd: -6, hF: [56, -8], hB: [-36, 16], fF: [50, 0], fB: [-34, -2], pl: 32, pa: 2, aux: 0, glow: 0.5 },
  // SF — Dobra Espacial
  drmWarpW: { hip: [-8, -82], ln: 12, hd: 6, hF: [24, -4], hB: [-24, -4], fF: [24, 0], fB: [-26, 0], pl: 28, pa: -40, aux: 2, glow: 0.9 },
  drmWarpClaw: { hip: [26, -74], ln: 34, hd: -12, hF: [62, -10], hB: [-32, 12], fF: [64, 0], fB: [-40, -6], pl: 66, pa: -8, aux: 2, glow: 1 },
  // SD — Fenda da Dimensão Negra
  drmRiftW: { hip: [-8, -88], ln: -10, hd: -8, hF: [28, -42], hB: [-24, -24], fF: [30, 0], fB: [-36, 0], pl: 32, pa: -84, aux: 0, glow: 0.8 },
  drmRiftTear: { hip: [10, -86], ln: 12, hd: -6, hF: [54, -24], hB: [-44, -18], fF: [44, 0], fB: [-34, 0], pl: 48, pa: -20, aux: 4, glow: 1 },
  // SU — Pilar do Abismo
  drmPillarW: { hip: [-6, -58], ln: 28, hd: -6, hF: [22, 24], hB: [-18, 28], fF: [36, 0], fB: [-42, 0], pl: 28, pa: 40, aux: 2, glow: 0.7 },
  drmPillarUp: { hip: [8, -96], ln: -18, hd: -24, hF: [40, -56], hB: [-34, -36], fF: [18, -36], fB: [-14, -18], pl: 68, pa: -84, aux: 4, glow: 1 },
  // SB — Compressão Planar
  drmShieldW: { hip: [-6, -82], ln: 8, hd: 4, hF: [22, -6], hB: [18, 8], fF: [32, 0], fB: [-34, 0], pl: 24, pa: -18, aux: 3, glow: 0.7 },
  drmShield: { hip: [-4, -88], ln: -8, hd: -6, hF: [48, -24], hB: [-44, -20], fF: [34, 0], fB: [-34, 0], pl: 44, pa: -10, aux: 3, glow: 1 },
  // JS & JSD no ar
  drmAirOrbW: { hip: [0, -92], ln: -10, hd: 4, hF: [22, -32], hB: [-26, -14], fF: [20, -38], fB: [-14, -22], pl: 24, pa: -40, aux: 0, glow: 0.7 },
  drmAirOrb: { hip: [0, -90], ln: 18, hd: 10, hF: [52, 14], hB: [-32, -8], fF: [-12, -38], fB: [-30, -26], pl: 42, pa: 38, aux: 0, glow: 1 },
  drmDiveW: { hip: [0, -96], ln: -22, hd: -10, hF: [14, -56], hB: [-18, -42], fF: [20, -40], fB: [-12, -24], pl: 38, pa: -100, aux: 2, glow: 0.8 },
  drmDive: { hip: [0, -86], ln: 42, hd: 16, hF: [44, 34], hB: [-26, -16], fF: [-22, -40], fB: [-40, -28], pl: 58, pa: 68, aux: 2, glow: 1 },
  // Supremo X — Domínio da Dimensão Negra
  drmXCall: { hip: [-4, -92], ln: -12, hd: -18, hF: [48, -44], hB: [-48, -42], fF: [30, 0], fB: [-34, 0], pl: 36, pa: -86, aux: 4, glow: 1 },
  drmXWave: { hip: [20, -80], ln: 24, hd: -10, hF: [62, -16], hB: [42, -6], fF: [58, 0], fB: [-40, -4], pl: 74, pa: -8, aux: 4, glow: 1 },
  drmXLevitate: { hip: [0, -96], ln: -10, hd: -14, hF: [56, -42], hB: [-54, -40], fF: [12, -24], fB: [-12, -16], pl: 38, pa: -82, aux: 2, glow: 1 },
  drmXClap: { hip: [6, -92], ln: 14, hd: -6, hF: [48, -14], hB: [40, -10], fF: [16, -20], fB: [-16, -14], pl: 52, pa: -6, aux: 2, glow: 1 },
  drmXDisint: { hip: [10, -94], ln: -16, hd: -22, hF: [62, -32], hB: [-58, -30], fF: [24, -14], fB: [-24, -10], pl: 76, pa: -26, aux: 4, glow: 1 },
}));

Object.assign(MOVES.dormam, {
  SN: {
    name: 'Chama Faltine', s: 10, a: 4, r: 19, special: true,
    desc: 'Dispara uma chama cósmica violeta-magenta da Dimensão Negra. Se houver Fendas Espaciais abertas no palco, cada Fenda ecoa um raio espacial secundário rumo ao oponente!',
    anim: [[0, 'ready'], [5, 'drmCastW', 'o'], [10, { p: 'drmCast', gh: 0.7 }, 'snap'], [14, { p: 'drmCastOver', gh: 0.25 }, 'o'], [23, 'drmSpellEnd', 'sine'], [33, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f === 10) {
        spawnProjectile(M, F, O, 'drmFaltine', { power: F.drmPower || 0 });
        drmEchoRifts(M, F, O);
      }
    },
    ev: [[5, 'drmGlintFx'], [10, 'drmSNFireFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Dobra Espacial', s: 13, a: 6, r: 18, special: true,
    desc: 'Dissolve-se em chamas negras, atravessa uma ruptura espacial até o oponente e irrompe com uma garra colossal do vazio. Acertar o golpe rasga uma Fenda Espacial.',
    anim: [
      [0, 'ready'], [3, { p: 'drmWarpW', gh: 0.7 }, 'o'], [10, { p: 'drmWarpW', gh: 0.9 }],
      [13, { p: 'drmWarpClaw', gh: 1 }, 'snap'], [19, { p: 'drmCrushOver', gh: 0.35 }, 'o'],
      [28, 'drmSpellEnd', 'sine'], [37, 'ready', 'sine'],
    ],
    inv: [4, 11],
    script(M, F, O, f) {
      if (f === 4) {
        F.hideT = 7;
        F.vx = 0;
        emit(M, 'drmWarpOut', F, { px: F.x, py: F.y - 105 });
      }
      if (f === 10) {
        const lim = drmLim();
        const dir = sgn(O.x - F.x) || F.face;
        const dist = Math.abs(O.x - F.x);
        const tx = dist > 150 ? O.x - dir * 86 : O.x + dir * 84;
        F.x = clamp(tx, -lim, lim);
        F.face = sgn(O.x - F.x) || dir;
        F.hideT = 0;
        F.vx = F.face * 340;
        emit(M, 'drmWarpIn', F, { px: F.x, py: F.y - 105 });
      }
      if (f >= 16) F.vx *= 0.8;
    },
    hits: [{ f: 13, n: 6, seg: DRM_SPELL, pad: 28, dmg: 64, stun: 28, bstun: 15, kb: [560, -180], akb: [520, -280], wb: true, stop: 8, h: 'mid', fx: 'drmHeavy', sfx: 'drmWarpClaw', big: 1, chip: 5, drmSpell: true }],
    ev: [[3, 'drmWarpStartFx'], [13, 'drmWarpStrikeFx']],
    cancel: ['X'], cw: [13, 28],
  },
  SD: {
    name: 'Fenda da Dimensão Negra', s: 9, a: 6, r: 18, special: true, cd: 80,
    desc: 'Rasga uma Fenda Espacial flutuante (dura 420q, máx. 2) na zona do oponente, puxando-o na abertura. Fendas carregam Poder Dimensional, ampliam magias (+10% cada) e ecoam a Chama Faltine.',
    anim: [[0, 'ready'], [4, 'drmRiftW', 'o'], [9, { p: 'drmRiftTear', gh: 0.85 }, 'snap'], [15, { p: 'drmRiftTear', glow: 0.5 }, 'o'], [24, 'drmSpellEnd', 'sine'], [33, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f === 9) {
        const d = clamp((O.x - F.x) * F.face, 120, 320);
        const rx = F.x + F.face * d;
        const ry = clamp(O.y - 104, -220, -96);
        drmOpenRift(M, F, rx, ry, 'SD');
      }
    },
    hits: [{ f: 9, n: 6, box: [60, -210, 290, 200], dmg: 38, stun: 24, bstun: 12, kb: [-120, -140], akb: [-100, -220], pullTo: 135, stop: 6, h: 'mid', fx: 'drmRiftHit', sfx: 'drmRiftOpen', chip: 4, drmSpell: true }],
    ev: [[4, 'drmGlintFx'], [9, 'drmSDRiftFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SU: {
    name: 'Pilar do Abismo', s: 5, a: 12, r: 19, special: true, landEnds: true, landLag: 9,
    desc: 'Erumpir antiaéreo de pilares da Dimensão Negra e chamas cósmicas a partir de uma fenda no solo, invulnerável nos quadros iniciais.',
    anim: [[0, 'ready'], [3, 'drmPillarW', 'o'], [5, { p: 'drmPillarUp', gh: 1 }, 'snap'], [13, { p: 'drmPillarUp', glow: 0.65 }, 'o'], [24, { p: 'drmFall', gh: 0 }, 'sine'], [36, 'drmFall']],
    inv: [1, 7],
    impulse: [[5, -1120, 120]],
    hits: [{ f: 5, n: 12, seg: DRM_SPELL, pad: 30, dmg: 60, stun: 30, bstun: 14, kb: [90, -980], akb: [100, -1000], stop: 8, h: 'mid', fx: 'drmFlame', sfx: 'drmPillar', big: 1, chip: 5, drmSpell: true }],
    ev: [[5, 'drmSUPillarFx']],
    cancel: ['X'], cw: [8, 25],
  },
  SB: {
    name: 'Compressão Planar', s: 5, a: 12, r: 16, special: true, cd: 60,
    desc: 'Campo de distorção espacial que reflete e absorve projéteis, comprime o espaço puxando inimigos próximos e concede +1 de Poder Dimensional.',
    anim: [[0, 'ready'], [3, 'drmShieldW', 'o'], [5, { p: 'drmShield', gh: 0.85 }, 'snap'], [17, { p: 'drmShield', glow: 0.5 }, 'sine'], [26, 'drmSpellEnd', 'sine'], [33, 'ready', 'sine']],
    reflect: [4, 17],
    reflectBox: [-110, -210, 220, 220],
    script(M, F, O, f) {
      if (f === 4) {
        F.drmShieldF = 16;
        drmAddPower(M, F, 1, 'SB');
        // Puxão espacial suave em direção às Fendas ativas ou a Dormam
        const dx = F.x - O.x;
        if (Math.abs(dx) < 280 && Math.abs(dx) > 76 && O.st !== 'cine') {
          O.x = clamp(O.x + sgn(dx) * 34, -drmLim(), drmLim());
        }
      }
    },
    hits: [{ f: 6, n: 10, box: [-95, -195, 225, 195], dmg: 30, stun: 24, bstun: 13, kb: [-120, -100], pullTo: 92, stop: 6, h: 'mid', fx: 'drmRiftHit', sfx: 'drmCompress', chip: 3, drmSpell: true }],
    ev: [[4, 'drmSBCompressFx']],
    cancel: ['X'], cw: [9, 25],
  },
  JS: {
    name: 'Orbe Faltine Aéreo', s: 7, a: 5, r: 14, air: true, special: true, landLag: 6,
    desc: 'Em levitação, conjura um orbe flamejante da Dimensão Negra em diagonal descendente; se houver Fendas abertas, a mais antiga ecoa um raio espacial.',
    anim: [[0, 'drmFall'], [4, 'drmAirOrbW', 'o'], [7, { p: 'drmAirOrb', gh: 0.7 }, 'snap'], [12, { p: 'drmAirOrb', pl: 28, gh: 0.2 }, 'o'], [26, 'drmFall', 'sine']],
    impulse: [[7, -320, -70]],
    script(M, F, O, f) {
      if (f === 7) {
        spawnProjectile(M, F, O, 'drmAirOrb', { ang: 34 });
        if (F.drmRifts && F.drmRifts.length > 0) {
          const rf = F.drmRifts[0];
          rf.pulse = 1;
          spawnProjectile(M, F, O, 'drmRiftBolt', { rx: rf.x, ry: rf.y, tx: O.x, ty: O.y - 96 });
          emit(M, 'drmRiftEcho', F, { px: rf.x, py: rf.y, tx: O.x, ty: O.y - 96 });
        }
      }
    },
    ev: [[4, 'drmGlintFx'], [7, 'drmJSOrbFx']],
  },
  JSD: {
    name: 'Queda do Vazio', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 9,
    desc: 'Rasga o ar em mergulho envolto em fogo sombrio, liberando uma onda de choque dimensional ao tocar o chão e quicando ao atingir o rival.',
    anim: [[0, 'drmFall'], [4, 'drmDiveW', 'o'], [7, { p: 'drmDive', gh: 1 }, 'snap'], [25, { p: 'drmDive', gh: 0.5 }], [37, 'drmFall', 'sine']],
    impulse: [[7, 1520, 220]],
    hitBounce: [230, 820],
    hits: [{ f: 7, n: 18, seg: DRM_SPELL, pad: 28, dmg: 58, stun: 24, bstun: 14, kb: [240, -240], akb: [200, 800], gb: true, stop: 8, h: 'high', fx: 'drmHeavy', sfx: 'drmHeavy', big: 1, chip: 4, drmSpell: true }],
    ev: [[4, 'drmGlintFx'], [7, 'drmJSDDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'drmFloorShockFx', o: { r: 120 }, mv: 'JSD' }); },
  },
  X: {
    name: 'Domínio da Dimensão Negra', super: true, special: true, freeze: 22,
    desc: 'Libera uma onda que estilhaça a realidade. No acerto, arrasta toda a arena para a Dimensão Negra, esmagando o rival entre mãos colossais flamejantes e desintegração cósmica.',
    s: 15, a: 9, r: 24,
    anim: [[0, 'ready'], [5, { p: 'drmXCall', glow: 1, gh: 0.5 }, 'o'], [11, { p: 'drmXCall', hip: [-6, -94], glow: 1, gh: 0.85 }], [15, { p: 'drmXWave', gh: 1, glow: 1 }, 'snap'], [24, { p: 'drmXWave', gh: 0.6 }], [36, 'drmSpellEnd', 'o'], [48, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 22) chaseTo(F, O, 88, 1280);
      else F.vx *= 0.8;
    },
    hits: [{ f: 15, n: 9, box: [0, -220, 290, 210], dmg: DRM_X_OPEN, stun: 40, bstun: 26, kb: [40, -220], stop: 10, h: 'mid', fx: 'drmHeavy', sfx: 'drmXOpen', chip: 24, g: 64, big: 2, cine: 'drmDomain', drmSpell: false }],
    ev: [[2, 'drmXCallFx'], [15, 'drmXWaveFx']],
  },
});

// ---------- Projéteis da Dimensão Negra ----------
PROJ.drmFaltine = {
  life: 52, hits: 1, w: 66, h: 42, noReflect: false,
  hit: { dmg: 44, stun: 22, bstun: 13, kb: [340, 0], akb: [300, -320], stop: 6, h: 'mid', fx: 'drmFlame', sfx: 'drmFaltineHit', chip: 4, drmSpell: true },
  init(M, P, F, O, o) {
    P.power = (o && o.power) || 0;
    P.x = F.x + F.face * 74;
    P.y = F.y - 108;
    P.vx = F.face * (880 + P.power * 75);
    P.vy = 0;
    P.seed = 13 + (P.id % 19);
    if (P.power >= 2) {
      P.hits = 2;
      P.rehit = 6;
      P.hitOverride = Object.assign({}, projHit(P), { dmg: 28, stun: 22, stop: 5 });
    }
    void M; void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    void M;
  },
};

PROJ.drmRiftBolt = {
  life: 44, hits: 1, w: 46, h: 32, noClash: true, noReflect: false,
  hit: { dmg: 26, stun: 20, bstun: 10, kb: [240, -80], akb: [220, -260], stop: 4, h: 'mid', fx: 'drmRiftHit', sfx: 'drmRiftEcho', chip: 3, drmSpell: true },
  init(M, P, F, O, o) {
    const rx = o && o.rx !== undefined ? o.rx : F.x + F.face * 150;
    const ry = o && o.ry !== undefined ? o.ry : F.y - 110;
    const tx = o && o.tx !== undefined ? o.tx : O.x;
    const ty = o && o.ty !== undefined ? o.ty : O.y - 96;
    const dx = tx - rx, dy = ty - ry, d = Math.hypot(dx, dy) || 1;
    const sp = 1080;
    P.x = rx;
    P.y = ry;
    P.vx = (dx / d) * sp;
    P.vy = (dy / d) * sp;
    P.face = sgn(P.vx) || F.face;
    P.ang = Math.atan2(P.vy, P.vx);
    P.seed = 29 + (P.id % 17);
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) killProj(M, P, 'floor');
  },
};

PROJ.drmAirOrb = {
  life: 42, hits: 1, w: 50, h: 46, noReflect: false,
  hit: { dmg: 38, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -280], stop: 5, h: 'mid', fx: 'drmFlame', sfx: 'drmFaltineHit', chip: 3, drmSpell: true },
  init(M, P, F, O, o) {
    const ang = ((o && o.ang) || 34) * DEG, sp = 860;
    P.x = F.x + F.face * 58;
    P.y = F.y - 86;
    P.vx = F.face * Math.cos(ang) * sp;
    P.vy = Math.sin(ang) * sp;
    P.seed = 41 + (P.id % 13);
    void M; void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) {
      emit(M, 'drmOrbLand', M.fighters[P.owner], { px: P.x, py: -4 });
      killProj(M, P, 'floor');
    }
  },
};

// Explosão espacial gerada quando HD (Colapso das Fendas) detona cada Fenda ativa no palco!
PROJ.drmRiftBlast = {
  life: 16, hits: 1, w: 168, h: 168, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: 52, stun: 32, bstun: 16, kb: [340, -520], akb: [320, -560], stop: 8, h: 'mid', fx: 'drmHeavy', sfx: 'drmCollapse', big: 2, chip: 7, drmSpell: true },
  init(M, P, F, O, o) {
    P.x = o && o.rx !== undefined ? o.rx : F.x + F.face * 140;
    P.y = o && o.ry !== undefined ? o.ry : -110;
    P.vx = 0; P.vy = 0;
    P.power = (o && o.power) || 0;
    if (P.power > 0) {
      P.hitOverride = Object.assign({}, projHit(P), { dmg: 52 + P.power * 10 });
    }
    P.seed = 53 + (P.id % 11);
    void M; void O;
  },
  active(P) { return P.t >= 2 && P.t <= 9; },
  step() {},
};

// ---------- Cinemática do Supremo em 3 Atos: Domínio da Dimensão Negra ----------
DRM_DEF.anims['cine.drmDomain'] = {
  k: [
    [0, { p: 'drmXWave', gh: 1, glow: 1 }],
    [18, { p: 'drmXCall', gh: 0.6, glow: 1 }, 'o'],
    [40, { p: 'drmXLevitate', gh: 0.7, glow: 1 }, 'o'],
    [76, { p: 'drmXLevitate', hF: [60, -48], hB: [-58, -46], glow: 1 }, 'sine'],
    [84, { p: 'drmXClap', gh: 1, glow: 1 }, 'snap'],
    [106, { p: 'drmXLevitate', glow: 1 }, 'o'],
    [118, { p: 'drmXClap', gh: 1, glow: 1 }, 'snap'],
    [140, { p: 'drmXLevitate', glow: 1 }, 'o'],
    [152, { p: 'drmXClap', gh: 1, glow: 1 }, 'snap'],
    [176, { p: 'drmXCall', hip: [0, -98], glow: 1 }, 'o'],
    [DRM_X_FINAL, { p: 'drmXDisint', gh: 1, glow: 1 }, 'snap'],
    [DRM_X_FINAL + 18, { p: 'drmXDisint', gh: 0.35, glow: 0.85 }, 'o'],
    [240, 'drmVicThrone', 'io'],
    [DRM_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.drmDomain = {
  len: DRM_X_LEN,
  aAnim: 'cine.drmDomain',
  vAnim: [[0, 'cineHit'], [16, 'drmHeld'], [82, 'drmCrushed'], [104, 'drmHeld'], [116, 'drmCrushed'], [138, 'drmHeld'], [150, 'drmCrushed'], [DRM_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    drmInit(M, A);
    A.drmXBonus = Math.min(20, (A.drmRifts.length * 10));
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim + 230, lim - 230);
    emit(M, 'drmXSetup', A, { target: D.slot, cx: vx, side: f, bonus: A.drmXBonus });
    return {
      a: [
        [0, A.x, 0], [22, vx - f * 170, -56, 'o'], [70, vx - f * 190, -92, 'sine'],
        [165, vx - f * 190, -104, 'sine'], [DRM_X_FINAL, vx - f * 155, -72, 'o'],
        [232, vx - f * 165, 0, 'o'], [DRM_X_LEN, vx - f * 165, 0],
      ],
      v: [
        [0, D.x, D.y], [18, vx, -126, 'o'], [44, vx, -158, 'o'],
        [84, vx, -148, 'snap'], [118, vx, -156, 'snap'], [152, vx, -146, 'snap'],
        [DRM_X_FINAL - 1, vx, -162, 'sine'],
      ],
    };
  },
  events: [
    [6, 'drmXAct1Drag'],
    [42, 'drmXFracture'],
    [44, 'dmg', { dmg: DRM_X_STRIKES[0][1], fx: 'drmRiftHit', sfx: 'drmRiftOpen', big: 1 }],
    [72, 'drmXAct2Hands'],
    [82, 'drmXHandSlam', { step: 1 }],
    [84, 'dmg', { dmg: DRM_X_STRIKES[1][1], fx: 'drmHeavy', sfx: 'drmXSlam', big: 1 }],
    [116, 'drmXHandSlam', { step: 2 }],
    [118, 'dmg', { dmg: DRM_X_STRIKES[2][1], fx: 'drmHeavy', sfx: 'drmXSlam', big: 1 }],
    [150, 'drmXHandSlam', { step: 3 }],
    [152, 'dmg', { dmg: DRM_X_STRIKES[3][1], fx: 'drmHeavy', sfx: 'drmXSlam', big: 2 }],
    [174, 'drmXAct3Charge'],
    [236, 'drmXSettle'],
  ],
  step(M, A, D, f) {
    if (f === DRM_X_FINAL - 1 && A.drmXBonus > 0 && D.hp > 1) {
      const extra = Math.min(A.drmXBonus, D.hp - 1);
      D.hp -= extra;
      D.comboDmg += extra;
      emit(M, 'drmXBonusDmg', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 });
    }
    if (f === DRM_X_LEN - 2) {
      A.drmXBonus = 0;
      A.drmPower = Math.min(DRM_POWER_MAX, (A.drmPower || 0) + 1);
    }
  },
  final: {
    f: DRM_X_FINAL,
    hit: { dmg: DRM_X_FINAL_DMG, stun: 44, kb: [620, -680], akb: [620, -720], wb: true, stop: 20, h: 'high', fx: 'drmXFinal', sfx: 'drmXFinal', big: 2 },
  },
  cam: [
    [0, 'mid', 1.04], [18, 'victim', 1.12], [44, 'mid', 0.84], [84, 'victim', 1.18],
    [118, 'victim', 1.22], [152, 'victim', 1.28], [178, 'mid', 0.82],
    [DRM_X_FINAL, 'victim', 1.36], [230, 'mid', 0.92], [DRM_X_LEN, 'mid', 1.0],
  ],
};

// ---------- Inteligência Artificial (AI_DATA.dormam) ----------
function drmAiHook(AI, M, F, O, dist) {
  if (F.drmRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 270 && R() < 0.055) return IN.SUPER;
  // Reflete/absorve projéteis inimigos com SB (Compressão Planar)
  const incoming = M.projectiles.some(P => !P.dead && P.owner !== F.slot && Math.abs(P.x - F.x) < 200);
  if (incoming && !(F.cd.SB > 0) && R() < 0.34) return aiPress(AI, F, 'SB');
  // Antiaéreo com SU (Pilar do Abismo)
  if (O.y < -85 && O.vy < 320 && dist < 210 && R() < 0.16) return aiPress(AI, F, 'SU');
  // Se o rival está próximo a uma Fenda ativa, detona com HD (Colapso das Fendas)!
  const nearRift = F.drmRifts.some(rf => Math.abs(rf.x - O.x) < 115 && Math.abs(rf.y - (O.y - 95)) < 130);
  if (nearRift && R() < 0.14) return aiPress(AI, F, 'HD');
  // Abre Fenda Espacial com SD se tiver menos de 2
  if (F.drmRifts.length < DRM_RIFT_MAX && !(F.cd.SD > 0) && dist > 115 && dist < 390 && R() < 0.065) return aiPress(AI, F, 'SD');
  // Ecoa Chama Faltine com SN de meia/longa distância
  if (dist > 220 && dist < 600 && R() < (F.drmRifts.length > 0 ? 0.075 : 0.04)) return aiPress(AI, F, 'SN');
  // Dobra Espacial (SF) para surpreender a meia distância
  if (dist > 170 && dist < 360 && R() < 0.045) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_DATA.dormam = {
  plan: 'zoning', range: 175, keep: 245,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SD', 'SF', 'HD'],
  mid: ['SF', 'HF', 'SN', 'SD', 'HB', 'SB'],
  approach: ['LF', 'KF', 'SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['K', 'HF'], ['SD', 'SN'], ['HD'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'H']],
  aiHook: drmAiHook,
};
AI_PLUS.dormam = AI_DATA.dormam;
