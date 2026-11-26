// Detetive Decker — especiais (SN Disparo de Serviço / Recarga Evasiva, SF Abordagem e Algema, SD Lanterna Tática,
// SU Bastão Ascendente, SB Recuo e Recarga, JS Tiro Aéreo, JSD Queda Tática), projéteis, supremo em 3 atos
// Caso Encerrado (CINE.dckCaseClosed, >= 285 dano) e IA (AI_DATA.decker).
'use strict';

const DCK_X_OPEN = 20;
const DCK_X_LEN = 248, DCK_X_FINAL = 186;
const DCK_X_STRIKES = [[46, 30], [74, 34], [104, 36], [134, 40]];
const DCK_X_FINAL_DMG = 140; // 300 de dano base com até 24 de bônus por Leitura do Caso.

Object.assign(CHAR_DEFS.decker.poses, dckPoses({
  // SN — Disparo de Serviço (empunhadura dupla na pistola 9mm, aux: 1)
  dckAimW: { hip: [-4, -80], ln: 8, hd: -2, hF: [36, -12], hB: [28, -10], fF: [32, 0], fB: [-34, 0], aux: 1, pl: 30, pa: -4, glow: 0.35 },
  dckShoot: { hip: [-8, -80], ln: 2, hd: -6, hF: [46, -16], hB: [36, -14], fF: [34, 0], fB: [-36, 0], aux: 1, pl: 34, pa: -10, glow: 0.95 },
  dckShootOver: { hip: [-6, -80], ln: 6, hd: -4, hF: [42, -12], hB: [32, -10], fF: [32, 0], fB: [-34, 0], aux: 1, pl: 30, pa: -4, glow: 0.3 },
  // SF — Abordagem e Algema (avanço com bastão e trava de algemas aux: 4)
  dckArrestW: { hip: [-14, -68], ln: 16, hd: -6, hF: [4, 10], hB: [-18, 18], fF: [30, 0], fB: [-46, 0], aux: 2, pl: 52, pa: 4, glow: 0.4 },
  dckArrestHit: { hip: [26, -64], ln: 34, hd: -12, hF: [58, -6], hB: [22, 6], fF: [64, 0], fB: [-38, -6], aux: 4, pl: 34, pa: -4, glow: 0.9 },
  dckArrestLock: { hip: [16, -70], ln: 18, hd: -6, hF: [44, -8], hB: [30, -4], fF: [52, 0], fB: [-34, 0], aux: 4, pl: 28, pa: -4, glow: 0.7 },
  // SD — Lanterna Tática (aux: 5)
  dckFlashW: { hip: [-8, -76], ln: 4, hd: -2, hF: [18, -10], hB: [-10, 14], fF: [32, 0], fB: [-36, 0], aux: 5, pl: 24, pa: -6 },
  dckFlash: { hip: [10, -74], ln: 18, hd: -6, hF: [54, -14], hB: [-6, 16], fF: [46, 0], fB: [-34, 0], aux: 5, pl: 30, pa: -4, glow: 0.9 },
  // SU — Bastão Ascendente + Joelho Policial
  dckRiseBatonW: { hip: [-6, -50], ln: 32, hd: -6, hF: [20, 32], hB: [-4, 34], fF: [34, 0], fB: [-40, 0], aux: 2, pl: 56, pa: 46, glow: 0.5 },
  dckRiseBaton: { hip: [8, -94], ln: -14, hd: -24, hF: [36, -54], hB: [-10, -10], fF: [24, -52], fB: [-12, -16], aux: 2, pl: 68, pa: -78, glow: 1 },
  dckRiseTop: { hip: [0, -92], ln: -8, hd: -12, hF: [24, -44], hB: [-12, 6], fF: [22, -40], fB: [-10, -28], aux: 2, pl: 60, pa: -96, glow: 0.5 },
  // SB — recua com o antebraço livre em guarda e troca o carregador.
  dckCover: { hip: [-14, -72], ln: -8, hd: -8, hF: [34, -32], hB: [0, 22], fF: [38, 0], fB: [-38, -4], nk: 1 },
  dckReloadBack: { hip: [-18, -74], ln: 4, hd: 4, hF: [24, 13], hB: [31, 4], fF: [28, 0], fB: [-44, 0], nk: 1 },
  // JS & JSD no ar
  dckAirAimW: { hip: [0, -90], ln: -6, hd: 6, hF: [28, -4], hB: [18, 0], fF: [22, -38], fB: [-12, -22], aux: 1, pl: 28, pa: 28, glow: 0.45 },
  dckAirShoot: { hip: [0, -88], ln: 16, hd: 12, hF: [44, 18], hB: [34, 14], fF: [-14, -40], fB: [-30, -28], aux: 1, pl: 34, pa: 42, glow: 1 },
  dckDiveW: { hip: [0, -94], ln: -18, hd: -8, hF: [14, -50], hB: [-12, -18], fF: [22, -44], fB: [-12, -26], aux: 2, pl: 58, pa: -110, glow: 0.6 },
  dckDive: { hip: [0, -86], ln: 40, hd: 16, hF: [38, 34], hB: [-10, 18], fF: [32, -22], fB: [-36, -28], aux: 2, pl: 68, pa: 76, glow: 1 },
  // Supremo X — Caso Encerrado (3 atos)
  dckXOpen: { hip: [22, -66], ln: 32, hd: -10, hF: [58, -10], hB: [18, 8], fF: [62, 0], fB: [-38, -6], aux: 3, pl: 32, pa: -6, glow: 1 },
  dckXComboA: { hip: [16, -70], ln: 26, hd: -8, hF: [56, -12], hB: [-8, 12], fF: [52, 0], fB: [-36, 0], aux: 2, pl: 68, pa: -12, glow: 0.9 },
  dckXComboB: { hip: [18, -66], ln: 30, hd: -6, hF: [54, 12], hB: [-12, 16], fF: [56, 0], fB: [-38, 0], aux: 2, pl: 68, pa: 22, glow: 0.95 },
  dckXCuffLock: { hip: [16, -68], ln: 20, hd: -4, hF: [48, -6], hB: [32, -2], fF: [52, 0], fB: [-34, 0], aux: 4, pl: 28, pa: -4, glow: 1 },
  dckXEscort: { hip: [5, -78], ln: 14, hd: 4, hF: [44, 5], hB: [27, 14], fF: [34, 0], fB: [-36, 0] },
  dckXTakedown: { hip: [18, -52], ln: 34, hd: 12, hF: [45, 35], hB: [32, 43], fF: [52, 0], fB: [-38, 0] },
}));

CHAR_DEFS.decker.anims.dckEmptyReload = {
  k: [[0, 'ready'], [3, 'dckCover', 'o'], [7, { p: 'dckReloadBack', hF: [23, 8] }, 'snap'],
    [14, 'dckReloadBack', 'o'], [26, 'ready', 'sine']],
  blend: 2,
};

Object.assign(MOVES.decker, {
  SN: {
    name: 'Disparo de Serviço', s: 7, a: 4, r: 15, special: true,
    desc: 'Disparo rápido com a pistola de serviço. Consome uma bala e rende 14 pontos de leitura no acerto. Sem munição, recua e recarrega.',
    anim: [
      [0, 'ready'], [3, 'dckAimW', 'o'], [7, { p: 'dckShoot', gh: 0.55 }, 'snap'],
      [11, { p: 'dckShootOver', gh: 0.2 }, 'o'], [18, 'ready', 'sine'], [26, 'ready'],
    ],
    script(M, F, O, f) {
      if (F.dckReloadMode) {
        if (f >= 2 && f <= 8) F.inv = Math.max(F.inv || 0, 2);
        if (f === 2) {
          F.vx = -F.face * 520;
          playAnim(F, 'dckEmptyReload');
        }
        if (f === 7) {
          F.vx = 0;
          dckReloadAmmo(M, F, 'SN');
        }
        return;
      }
      if (f === 7) {
        F.dckAmmo = Math.max(0, (F.dckAmmo || 0) - 1);
        spawnProjectile(M, F, O, 'dckBullet', {});
        emit(M, 'dckShot', F, { ammo: F.dckAmmo, air: 0 });
      }
      if (f === 8) F.vx = -F.face * 120;
      if (f === 11) F.vx = 0;
    },
    cancel: ['X'], cw: [8, 20],
  },
  SF: {
    name: 'Abordagem e Algema', s: 8, a: 8, r: 16, special: true,
    desc: 'Avança para algemar o suspeito. Ao conectar, aproxima o alvo, impede golpes de mão por um instante e rende 18 pontos de leitura.',
    anim: [
      [0, 'ready'], [3, 'dckArrestW', 'o'], [8, { p: 'dckArrestHit', gh: 0.95 }, 'snap'],
      [14, { p: 'dckArrestLock', gh: 0.5 }, 'o'], [23, 'ready', 'sine'], [32, 'ready'],
    ],
    vel: [[0, 0], [5, 0], [7, 860], [13, 280], [16, 0]],
    hits: [{
      f: 8, n: 8, seg: DCK_BATON, pad: 24, dmg: 52, stun: 28, bstun: 15, kb: [120, 0], akb: [120, -240],
      pullTo: 86, stop: 8, h: 'mid', fx: 'dckCuff', sfx: 'dckCuffSnap', big: 1, chip: 4, dckVuln: 18,
      onHit(M, A, D, p) {
        D.lockHandT = Math.max(D.lockHandT || 0, 48);
        if (D.y >= -4) playAnim(D, 'dckCuffed');
        emit(M, 'dckCuffLock', A, { px: p[0], py: p[1], target: D.slot });
      },
    }],
    ev: [[4, 'dckStepDust'], [8, 'dckSFArrestFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SD: {
    name: 'Lanterna Tática', s: 8, a: 6, r: 16, special: true, cd: 80,
    desc: 'Ofusca o suspeito à frente com a lanterna, reduz seu deslocamento por um instante e rende 24 pontos de leitura.',
    anim: [
      [0, 'ready'], [4, 'dckFlashW', 'o'], [8, { p: 'dckFlash', gh: 0.7 }, 'snap'],
      [14, { p: 'dckFlash', glow: 0.4 }, 'o'], [22, 'ready', 'sine'], [30, 'ready'],
    ],
    vel: [[0, 0], [4, 140], [9, 0]],
    hits: [{
      f: 8, n: 6, box: [10, -172, 235, 158], dmg: 32, stun: 28, bstun: 14, kb: [240, 0], akb: [220, -260],
      stop: 7, h: 'mid', fx: 'dckFlashHit', sfx: 'dckFlashbang', chip: 3, dckVuln: 24, dckVulnBlock: 9,
      onHit(M, A, D, p) {
        D.moveK = Math.min(D.moveK, 0.7);
        D.moveT = Math.max(D.moveT, 65);
        if (D.y >= -4) playAnim(D, 'dckBlind');
        emit(M, 'dckFlashDazzle', A, { px: p[0], py: p[1], target: D.slot });
      },
    }],
    ev: [[4, 'dckGlintFx'], [8, 'dckFlashConeFx']],
    cancel: ['X'], cw: [10, 23],
  },
  SU: {
    name: 'Bastão Ascendente', s: 5, a: 11, r: 17, special: true, landEnds: true, landLag: 9,
    desc: 'Antiaéreo de bastão retrátil acompanhado de joelhada policial ascendente; invulnerável nos quadros iniciais contra investidas pelo alto.',
    anim: [
      [0, 'ready'], [3, 'dckRiseBatonW', 'o'], [5, { p: 'dckRiseBaton', gh: 1 }, 'snap'],
      [12, { p: 'dckRiseTop', gh: 0.55 }, 'o'], [21, { p: 'dckFall', gh: 0 }, 'sine'], [33, 'dckFall'],
    ],
    inv: [1, 6],
    impulse: [[5, -1180, 140]],
    hits: [{ f: 5, n: 11, seg: DCK_BATON, pad: 26, dmg: 56, stun: 30, bstun: 14, kb: [90, -960], akb: [100, -980], stop: 8, h: 'mid', fx: 'dckBaton', sfx: 'dckBatonHeavy', big: 1, chip: 4, dckVuln: 16 }],
    ev: [[5, 'dckSUPillarFx']],
    cancel: ['X'], cw: [8, 22],
  },
  SB: {
    name: 'Recuo e Recarga', s: 4, a: 10, r: 13, special: true,
    desc: 'Recua protegendo o rosto com o antebraço. Apara um golpe corpo a corpo alto ou médio e rende 18 pontos de leitura. Se completar a troca do carregador, recarrega os seis tiros.',
    anim: [
      [0, 'ready'], [3, { p: 'dckCover', gh: 0.35 }, 'snap'], [10, 'dckCover'],
      [16, 'dckReloadBack', 'o'], [20, { p: 'dckReloadBack', hF: [22, 5] }, 'snap'], [27, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, -620], [9, -220], [14, 0]],
    script(M, F, O, f) {
      if (f === 16) dckReloadAmmo(M, F, 'SB');
    },
    cancel: ['X'], cw: [16, 24],
  },
  JS: {
    name: 'Tiro Aéreo', s: 6, a: 5, r: 14, air: true, special: true, landLag: 5,
    desc: 'Golpe de coronha a curta distância. Com munição, também dispara na diagonal para baixo e rende 14 pontos de leitura se o disparo acertar.',
    anim: [
      [0, 'dckFall'], [3, 'dckAirAimW', 'o'], [6, { p: 'dckAirShoot', gh: 0.7 }, 'snap'],
      [11, { p: 'dckAirShoot', glow: 0.25 }, 'o'], [25, 'dckFall', 'sine'],
    ],
    impulse: [[6, -340, -140]],
    script(M, F, O, f) {
      if (f === 6 && F.dckAmmo > 0) {
        F.dckAmmo = Math.max(0, F.dckAmmo - 1);
        spawnProjectile(M, F, O, 'dckAirBullet', { ang: 34 });
        emit(M, 'dckShot', F, { ammo: F.dckAmmo, air: 1 });
      }
    },
    hits: [{ f: 6, n: 5, seg: DCK_HAND, pad: 22, dmg: 30, stun: 20, kb: [200, -160], akb: [180, -240], stop: 5, h: 'high', fx: 'dckCqc', sfx: 'dckPunch', dckVuln: 12 }],
    ev: [[3, 'dckAimFx']],
  },
  JSD: {
    name: 'Queda Tática', s: 7, a: 17, r: 12, air: true, special: true, landEnds: true, landLag: 9,
    desc: 'Mergulho policial com bastão e joelho em diagonal rumo ao solo; quica para trás ao acertar e abre onda de impacto ao tocar o chão.',
    anim: [
      [0, 'dckFall'], [4, 'dckDiveW', 'o'], [7, { p: 'dckDive', gh: 1 }, 'snap'],
      [24, { p: 'dckDive', gh: 0.45 }], [36, 'dckFall', 'sine'],
    ],
    impulse: [[7, 1520, 220]],
    hitBounce: [220, 800],
    hits: [{ f: 7, n: 17, seg: DCK_BATON, pad: 25, dmg: 56, stun: 24, bstun: 14, kb: [220, -240], akb: [200, 780], gb: true, stop: 8, h: 'high', fx: 'dckHeavy', sfx: 'dckBatonHeavy', big: 1, chip: 4, dckVuln: 16 }],
    ev: [[4, 'dckGlintFx'], [7, 'dckDiveTrailFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'dckFloorSlamFx', o: { r: 92 }, mv: 'JSD' }); },
  },
  X: {
    name: 'Caso Encerrado', super: true, special: true, freeze: 20,
    desc: 'Avança sob o holofote da viatura. Ao acertar, encurrala o suspeito com o bastão, algema e derruba. A Leitura do Caso aumenta o dano.',
    s: 14, a: 8, r: 22,
    anim: [
      [0, 'ready'], [4, { p: 'dckArrestW', glow: 1, gh: 0.4 }, 'o'], [10, { p: 'dckArrestW', hip: [-18, -64], glow: 1, gh: 0.8 }],
      [14, { p: 'dckXOpen', gh: 1, glow: 1 }, 'snap'], [22, { p: 'dckXOpen', gh: 0.7 }], [34, 'dckBrake', 'o'], [44, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f < 7) F.vx = 0;
      else if (f <= 21) chaseTo(F, O, 58, 1520);
      else F.vx *= 0.8;
    },
    hits: [{
      f: 14, n: 8, seg: DCK_BATON, pad: 30, dmg: DCK_X_OPEN, stun: 40, bstun: 26, kb: [60, -180],
      stop: 10, h: 'mid', fx: 'dckHeavy', sfx: 'dckBadgeChime', chip: 22, g: 58, big: 2, cine: 'dckCaseClosed',
    }],
    ev: [[2, 'dckXCall'], [14, 'dckBadgeFlashFx']],
  },
});

// ---------- projéteis da pistola de serviço ----------
PROJ.dckBullet = {
  life: 32, hits: 1, w: 54, h: 18, noReflect: false,
  hit: { dmg: 36, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -280], stop: 5, h: 'mid', fx: 'dckBulletHit', sfx: 'dckBulletImpact', chip: 3, dckVuln: 14 },
  init(M, P, F) {
    P.x = F.x + F.face * 64;
    P.y = F.y - 112;
    P.vx = F.face * 1380;
    P.vy = 0;
    P.seed = 17 + (P.id % 19);
  },
  step(M, P) {
    P.x += P.vx * DT;
    void M;
  },
};

PROJ.dckAirBullet = {
  life: 32, hits: 1, w: 46, h: 24, noReflect: false,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [240, 0], akb: [220, -260], stop: 5, h: 'mid', fx: 'dckBulletHit', sfx: 'dckBulletImpact', chip: 3, dckVuln: 14 },
  init(M, P, F, O, o) {
    const ang = ((o && o.ang) || 34) * DEG;
    const speed = 1280;
    P.x = F.x + F.face * 56;
    P.y = F.y - 94;
    P.vx = F.face * Math.cos(ang) * speed;
    P.vy = Math.sin(ang) * speed;
    P.ang = ang;
    void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) {
      emit(M, 'dckBulletFloor', M.fighters[P.owner], { px: P.x, py: -2 });
      killProj(M, P, 'floor');
    }
  },
};

// ---------- cinemática do supremo em 3 atos: Caso Encerrado ----------
CHAR_DEFS.decker.anims['cine.dckCaseClosed'] = {
  k: [
    [0, { p: 'dckXOpen', gh: 1, glow: 1 }],
    [18, { p: 'dckBadgeShow', gh: 0.4, glow: 1 }, 'o'],
    [38, 'dckClubW', 'o'], [46, { p: 'dckXComboA', gh: 1 }, 'snap'], [58, 'dckXComboA'],
    [66, 'dckDriveW', 'o'], [74, { p: 'dckXComboB', gh: 1 }, 'snap'], [86, 'dckXComboB'],
    [94, 'dckUpperW', 'o'], [104, { p: 'dckUpper', gh: 1 }, 'snap'], [118, 'dckUpperTop'],
    [126, 'dckArrestW', 'o'], [134, { p: 'dckXCuffLock', gh: 1, glow: 1 }, 'snap'], [152, 'dckXCuffLock'],
    [164, 'dckXEscort', 'o'],
    [DCK_X_FINAL, { p: 'dckXTakedown', gh: 0.55, sq: 0.9 }, 'snap'],
    [DCK_X_FINAL + 14, { p: 'dckXTakedown', sq: 1, gh: 0.1 }, 'o'],
    [220, 'dckBadgeShow', 'io'],
    [DCK_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.dckCaseClosed = {
  len: DCK_X_LEN,
  aAnim: 'cine.dckCaseClosed',
  vAnim: [[0, 'cineHit'], [16, 'dckBlind'], [46, 'hitHigh'], [74, 'hitMid'], [104, 'airHit'], [134, 'dckCuffed'], [DCK_X_FINAL - 2, 'dckPinned']],
  setup(M, A, D) {
    dckInit(M, A);
    A.dckXBonus = A.dckExposed > 0 ? 24 : A.dckVuln >= DCK_OPENING ? 14 : 0;
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const vx = clamp(D.x, -lim + 240, lim - 240);
    emit(M, 'dckXSetup', A, { target: D.slot, cx: vx, side: f, bonus: A.dckXBonus });
    return {
      a: [
        [0, A.x, 0], [18, vx - f * 124, 0, 'o'], [42, vx - f * 96, 0, 'o'],
        [72, vx - f * 86, 0, 'o'], [102, vx - f * 78, 0, 'o'], [132, vx - f * 72, 0, 'o'],
        [156, vx - f * 66, 0, 'o'], [DCK_X_FINAL, vx - f * 56, 0, 'snap'],
        [218, vx - f * 104, 0, 'o'], [DCK_X_LEN, vx - f * 104, 0],
      ],
      v: [
        [0, D.x, D.y], [16, vx, 0, 'o'],
        [46, vx + f * 8, 0, 'snap'], [74, vx + f * 12, 0, 'snap'],
        [104, vx + f * 6, -42, 'o'], [128, vx, 0, 'i2'],
        [DCK_X_FINAL - 1, vx, 0],
      ],
    };
  },
  events: [
    [6, 'dckXSpotlight'],
    [36, 'dckXSirenBeat'],
    ...DCK_X_STRIKES.map(([f], idx) => [f - 2, 'dckXStrikeFx', { step: idx + 1 }]),
    ...DCK_X_STRIKES.map(([f, dmg], idx) => [f, 'dmg', { dmg, fx: idx === 3 ? 'dckCuff' : 'dckHeavy', sfx: idx === 3 ? 'dckCuffSnap' : 'dckBatonHeavy', big: 1 }]),
    [156, 'dckXRestrain'],
    [214, 'dckXStamp'],
    [232, 'dckXSettle'],
  ],
  step(M, A, D, f) {
    if (f === DCK_X_FINAL - 1 && A.dckXBonus > 0 && D.hp > 1) {
      const extra = Math.min(A.dckXBonus, D.hp - 1);
      D.hp -= extra;
      D.comboDmg += extra;
      emit(M, 'dckXBonusDmg', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 108 });
    }
    if (f === DCK_X_LEN - 2) {
      A.dckExposed = 0;
      A.dckVuln = 25;
      A.dckTier = 0;
      A.dckXBonus = 0;
    }
  },
  final: {
    f: DCK_X_FINAL,
    hit: { dmg: DCK_X_FINAL_DMG, stun: 44, kb: [240, 720], akb: [240, 720], stop: 20, h: 'mid', fx: 'dckXFinal', sfx: 'dckTakedown', big: 2 },
  },
  cam: [
    [0, 'mid', 1.05], [16, 'victim', 1.14], [46, 'mid', 1.12], [74, 'victim', 1.18], [104, 'mid', 1.08],
    [134, 'victim', 1.24], [160, 'attacker', 1.18], [DCK_X_FINAL, 'victim', 1.34], [214, 'mid', 0.96], [DCK_X_LEN, 'mid', 1.0],
  ],
};

// ---------- IA ----------
function dckAiHook(AI, M, F, O, dist) {
  if (F.dckRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 260 && R() < (F.dckExposed > 0 ? 0.08 : 0.045)) return IN.SUPER;
  if (O.y < -85 && O.vy < 320 && dist < 195 && R() < 0.16) return aiPress(AI, F, 'SU');
  if (F.dckAmmo === 0 && dist > 180 && R() < 0.22) return aiPress(AI, F, 'SB');
  if (O.st === 'attack' && dist < 140 && R() < 0.08) return aiPress(AI, F, 'SB');
  if (!(F.cd.SD > 0) && dist > 95 && dist < 250 && F.dckExposed === 0 && R() < 0.075) return aiPress(AI, F, 'SD');
  if (F.dckAmmo > 0 && dist > 230 && dist < 560 && R() < 0.065) return aiPress(AI, F, 'SN');
  if (dist > 145 && dist < 305 && R() < 0.055) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_DATA.decker = {
  plan: 'poke', range: 155, keep: 225,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SB', 'SF'],
  mid: ['SD', 'SF', 'SN', 'HF', 'HB'],
  approach: ['LF', 'KF', 'SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SD'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['HD'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['SF'], ['L1', 'L2', 'SF'], ['HF']],
  aiHook: dckAiHook,
};
