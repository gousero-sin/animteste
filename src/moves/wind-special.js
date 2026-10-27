// Monge do Vento — especiais, golpes aéreos e supremo (com cinemática).
// Especiais: rajada girando o bastão, redemoinho que sobe, muralha de vento que rebate projéteis e
// sopro reverso que puxa. No ar: estocada, chute, roda de bambu, lâmina, mergulhos e rajada para
// baixo. Supremo: o Furacão do Monge prende o oponente num tornado, sobe atrás dele e o crava.
'use strict';

Object.assign(CHAR_DEFS.wind.poses, {
  // ---- especiais ----
  wsRushW: { hip: [-14, -62], ln: 20, hd: 0, hF: [-12, 24], fF: [40, 0], fB: [-50, 0], spear: 1, sa: 190, sg: 95, sb: 40, sbw: 0, glow: 0.8 },
  wsRush: { hip: [20, -66], ln: 34, hd: -10, hF: [64, -8], fF: [70, 0], fB: [-56, 0], spear: 1, sa: 0, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wsRushEnd: { hip: [26, -62], ln: 30, hd: -8, hF: [84, 0], fF: [80, 0], fB: [-54, 0], spear: 1, sa: -2, sg: 82, sb: 20, sbw: 1, glow: 1 },
  wsWhirlW: { hip: [-2, -50], ln: 18, hd: 4, hF: [30, 20], fF: [36, 0], fB: [-36, 0], spear: 1, sa: 0, sg: 95, sb: 40, sbw: 0, glow: 0.8 },
  wsWhirl: { hip: [0, -94], ln: -4, hd: -12, hF: [20, -60], fF: [10, -8], fB: [-12, -16], spear: 1, sa: 0, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wsWallSpin: { hip: [-4, -80], ln: 4, hd: 0, hF: [44, -22], fF: [38, 0], fB: [-38, 0], spear: 1, sa: 0, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wsWallPush: { hip: [10, -74], ln: 14, hd: -4, hF: [70, -12], fF: [52, 0], fB: [-44, 0], spear: 1, sa: -90, sg: 95, sb: 40, sbw: 1, glow: 1 },
  wsPullW: { hip: [8, -70], ln: 16, hd: -4, hF: [66, -10], fF: [50, 0], fB: [-44, 0], spear: 1, sa: -4, sg: 60, sb: 20, sbw: 1, glow: 1 },
  wsPull: { hip: [-16, -80], ln: -18, hd: -8, hF: [-16, -50], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 210, sg: 100, sb: 40, sbw: 1, glow: 1 },
  // ---- no ar ----
  wsAirThrustW: { hip: [0, -90], ln: -6, hd: 2, hF: [6, 6], fF: [24, -30], fB: [-14, -14], spear: 1, sa: 6, sg: 130, sb: 60, sbw: 1 },
  wsAirThrust: { hip: [0, -88], ln: 22, hd: 6, hF: [62, 10], fF: [20, -36], fB: [-22, -16], spear: 1, sa: 8, sg: 90, sb: 26, sbw: 1 },
  wsAirKickW: { hip: [0, -88], ln: 10, hd: 2, hF: [16, 6], fF: [26, -46], fB: [-6, -30], spear: 1, sa: -110, sg: 104, sb: 40, sbw: 1 },
  wsAirKick: { hip: [0, -88], ln: -18, hd: 4, hF: [10, 4], fF: [82, -24], fB: [-8, -36], spear: 1, sa: -122, sg: 104, sb: 40, sbw: 1 },
  wsWheel: { hip: [0, -90], ln: 10, hd: 2, hF: [44, -12], fF: [20, -36], fB: [-12, -20], spear: 1, sa: -90, sg: 95, sb: 40, sbw: 0, glow: 0.6 },
  wsWheelEnd: { hip: [0, -90], ln: 28, hd: 8, hF: [50, 22], fF: [22, -40], fB: [-16, -22], spear: 1, sa: 70, sg: 95, sb: 40, sbw: 0, glow: 0.8 },
  wsCastAir: { hip: [0, -88], ln: 16, hd: 4, hF: [56, 16], fF: [22, -36], fB: [-10, -20], spear: 1, sa: 30, sg: 70, sb: 24, sbw: 1, glow: 1 },
  wsCastAirW: { hip: [0, -90], ln: -10, hd: -4, hF: [-14, -24], fF: [22, -30], fB: [-14, -16], spear: 1, sa: 220, sg: 100, sb: 40, sbw: 1, glow: 1 },
  wsStabDownW: { hip: [0, -90], ln: -4, hd: -2, hF: [24, -30], fF: [20, -30], fB: [-12, -16], spear: 1, sa: -60, sg: 120, sb: 50, sbw: 1 },
  wsStabDown: { hip: [0, -88], ln: 18, hd: 10, hF: [34, 36], fF: [18, -38], fB: [-14, -22], spear: 1, sa: 80, sg: 80, sb: 24, sbw: 1 },
  wsPillar: { hip: [0, -96], ln: 2, hd: 10, hF: [12, 10], fF: [12, -30], fB: [-12, -26], spear: 1, sa: 92, sg: 60, sb: 26, sbw: 1, glow: 0.8 },
  wsDiveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [-6, -40], fF: [62, 10], fB: [-20, -40], spear: 1, sa: -150, sg: 100, sb: 40, sbw: 1 },
  wsBlastW: { hip: [0, -92], ln: -4, hd: -8, hF: [20, -50], fF: [24, -34], fB: [-16, -28], spear: 1, sa: -90, sg: 100, sb: 40, sbw: 1, glow: 1 },
  wsBlast: { hip: [0, -96], ln: 6, hd: 12, hF: [16, 24], fF: [26, -44], fB: [-18, -40], spear: 1, sa: 90, sg: 60, sb: 24, sbw: 1, glow: 1 },
  // ---- supremo ----
  wsGather: { hip: [0, -86], ln: -4, hd: -14, hF: [16, -70], fF: [30, 0], fB: [-30, 0], spear: 1, sa: 0, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wsCastW: { hip: [-14, -68], ln: -10, hd: 0, hF: [-30, 4], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 200, sg: 95, sb: 40, sbw: 1, glow: 1 },
  wsLeap: { hip: [0, -92], ln: 14, hd: -10, hF: [36, -36], fF: [24, -40], fB: [-20, -10], spear: 1, sa: -60, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wsAirStrikeA: { hip: [0, -90], ln: 20, hd: 4, hF: [56, -6], fF: [24, -30], fB: [-18, -20], spear: 1, sa: 30, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wsAirStrikeB: { hip: [0, -90], ln: -10, hd: -4, hF: [40, -40], fF: [20, -24], fB: [-20, -30], spear: 1, sa: -140, sg: 95, sb: 40, sbw: 0, glow: 1 },
  wsOverhead: { hip: [0, -94], ln: -16, hd: -10, hF: [6, -74], fF: [18, -24], fB: [-16, -30], spear: 1, sa: -160, sg: 110, sb: 40, sbw: 1, glow: 1 },
  wsVictory: { hip: [0, -88], ln: 2, hd: -6, hF: [20, -4], fF: [12, 0], fB: [-12, 0], spear: 1, sa: -90, sg: 150, sb: 60, sbw: 0, glow: 0.4 },
});

const WS_AIR = 'wFall';
const WS_ARM_STAFF = ['eF', 'hF', 'tip'];

Object.assign(MOVES.wind, {
  // rajada: dispara no vento com o bastão girando à frente (vários acertos) e fecha com uma estocada
  SF: {
    name: 'Rajada do Bambu', s: 9, a: 16, r: 18, special: true, multi: true,
    anim: [
      [0, 'ready'], [6, { p: 'wsRushW', gh: 0.4 }, 'o'], [9, { p: 'wsRush', sa: -40, gh: 1 }, 'snap'], [12, { p: 'wsRush', sa: 140, gh: 1 }, 'l'],
      [15, { p: 'wsRush', sa: 320, gh: 1 }, 'l'], [18, { p: 'wsRush', sa: 500, gh: 1 }, 'l'], [21, { p: 'wsRushEnd', sa: 718, gh: 1 }, 'snap'],
      [26, { p: 'wsRushEnd', sa: 718, gh: 0.4 }], [43, { p: 'ready', sa: 695, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [8, 0], [9, 1250], [18, 1050], [21, 420], [25, 0]],
    inv: [7, 12],
    hits: [
      { f: 10, n: 3, box: [-30, -200, 200, 200], dmg: 22, stun: 20, bstun: 12, kb: [90, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L', chip: 3 },
      { f: 14, n: 3, box: [-30, -200, 200, 200], dmg: 22, stun: 20, bstun: 12, kb: [90, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L', chip: 3 },
      { f: 18, n: 3, box: [-30, -200, 200, 200], dmg: 22, stun: 22, bstun: 12, kb: [90, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L', chip: 3 },
      { f: 21, n: 4, seg: WD_LINE, pad: 18, dmg: 46, stun: 26, bstun: 14, kb: [560, -260], stop: 7, h: 'mid', fx: 'windBig', sfx: 'H', chip: 5, big: 1 },
    ],
    ev: [[9, 'gustTrail'], [9, 'wsRush']],
    cancel: ['X'], cw: [21, 32],
  },
  // redemoinho: sobe girando dentro de um tornado (anti-aéreo, invencível no começo)
  SU: {
    name: 'Redemoinho Celeste', s: 4, a: 18, r: 14, special: true, multi: true, landEnds: true, landLag: 12, keepMomentum: true,
    anim: [
      [0, 'ready'], [3, 'wsWhirlW', 'o'], [5, { p: 'wsWhirl', turn: 0.5, gh: 1 }, 'snap'], [9, { p: 'wsWhirl', turn: 1.5, gh: 1 }, 'l'],
      [13, { p: 'wsWhirl', turn: 2.5, gh: 1 }, 'l'], [17, { p: 'wsWhirl', turn: 3.5, gh: 0.8 }, 'l'], [22, { p: 'wsWheelEnd', turn: 4, gh: 0.4 }, 'o'],
      [36, { p: WS_AIR, turn: 4, gh: 0 }, 'sine'],
    ],
    impulse: [[4, -1250, 0]],
    vel: [[0, 0], [3, 0], [4, 300], [16, 200], [22, 0]],
    inv: [1, 9],
    hits: [
      { f: 5, n: 7, box: [-60, -300, 210, 300], dmg: 30, stun: 26, bstun: 12, kb: [60, -900], akb: [60, -900], stop: 4, h: 'mid', fx: 'wind', sfx: 'L', chip: 3, jp: 0 },
      { f: 14, n: 7, box: [-60, -320, 210, 320], dmg: 44, stun: 28, bstun: 14, kb: [240, -720], akb: [240, -720], stop: 6, h: 'mid', fx: 'windBig', sfx: 'H', chip: 4, big: 1 },
    ],
    ev: [[4, 'wsWhirl']],
  },
  // muralha de vento: o bastão gira tão rápido à frente que vira parede e rebate projéteis
  SD: {
    name: 'Muralha de Vento', s: 4, a: 26, r: 16, special: true, multi: true,
    anim: [
      [0, 'ready'], [4, { p: 'wsWallSpin', sa: 0 }, 'o'], [10, { sa: 360, hF: [46, -28] }, 'l'], [16, { sa: 720, hF: [44, -18] }, 'l'],
      [22, { sa: 1080, hF: [46, -26] }, 'l'], [27, { p: 'wsWallSpin', sa: 1380 }, 'l'], [31, { p: 'wsWallPush', sa: 1350, gh: 0.6 }, 'snap'],
      [46, { p: 'ready', sa: 1415, gh: 0 }, 'sine'],
    ],
    reflect: [4, 30], reflectBox: [-30, -240, 220, 240], pinv: [4, 30],
    hits: [
      { f: 7, n: 3, seg: WD_STAFF, pad: 14, dmg: 16, stun: 14, bstun: 9, kb: [120, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L', chip: 2 },
      { f: 14, n: 3, seg: WD_STAFF, pad: 14, dmg: 16, stun: 14, bstun: 9, kb: [120, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L', chip: 2 },
      { f: 21, n: 3, seg: WD_STAFF, pad: 14, dmg: 16, stun: 14, bstun: 9, kb: [120, 0], stop: 3, h: 'mid', fx: 'wind', sfx: 'L', chip: 2 },
      { f: 31, n: 4, box: [0, -220, 210, 220], dmg: 30, stun: 22, bstun: 14, kb: [760, -140], stop: 6, h: 'mid', fx: 'windBig', sfx: 'H', chip: 4, big: 1, push: 2 },
    ],
    ev: [[4, 'wsWall'], [31, 'gustTrail']],
  },
  // sopro reverso: aponta o bastão e gira para trás; o vácuo puxa o oponente para perto
  SB: {
    name: 'Sopro Reverso', s: 12, a: 2, r: 20, special: true,
    anim: [[0, 'ready'], [6, { p: 'wsPullW', gh: 0.3 }, 'o'], [12, { p: 'wsPull', gh: 0.8 }, 'snap'], [18, 'wsPull'], [34, 'ready', 'sine']],
    proj: [[12, 'windPull']],
    ev: [[12, 'wsPull']],
  },

  // ---------- no ar ----------
  // estocada aérea com as duas mãos
  JL: {
    name: 'Estocada Aérea', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, WS_AIR], [3, 'wsAirThrustW', 'o'], [5, { p: 'wsAirThrust', gh: 0.4 }, 'snap'], [9, 'wsAirThrust'], [20, WS_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: WS_ARM_STAFF, pad: 16, dmg: 38, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'wind', sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  // chute no ar com o bastão erguido atrás
  JK: {
    name: 'Chute Aéreo do Vento', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, WS_AIR], [4, 'wsAirKickW', 'o'], [6, { p: 'wsAirKick', gh: 0.5 }, 'snap'], [12, 'wsAirKick'], [24, WS_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: WD_LEG, pad: 20, dmg: 50, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'wind', sfx: 'K' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // roda de bambu: uma volta inteira do bastão numa mão; o segundo acerto crava para baixo
  JH: {
    name: 'Roda de Bambu', s: 8, a: 12, r: 14, air: true, multi: true, landLag: 9,
    anim: [
      [0, WS_AIR], [5, { p: 'wsWheel', sa: -150 }, 'o'], [8, { p: 'wsWheel', sa: -60, gh: 0.8 }, 'snap'], [12, { p: 'wsWheel', sa: 60, gh: 0.8 }, 'l'],
      [16, { p: 'wsWheelEnd', sa: 150, gh: 0.8 }, 'l'], [20, { p: 'wsWheelEnd', sa: 210, gh: 0.3 }, 'o'], [34, { p: WS_AIR, sa: 346, gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 8, n: 4, seg: WD_STAFF, pad: 16, dmg: 32, stun: 20, kb: [200, -240], akb: [200, -300], stop: 4, h: 'high', fx: 'wind', sfx: 'L' },
      { f: 14, n: 5, seg: WD_STAFF, pad: 18, dmg: 46, stun: 22, kb: [220, -200], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'windBig', sfx: 'H', big: 1 },
    ],
    cancel: ['JS'], cw: [14, 24],
  },
  // lâmina de vento no ar: sai em diagonal para baixo
  JS: {
    name: 'Lâmina Cadente', s: 8, a: 2, r: 18, air: true, special: true, landLag: 8,
    anim: [[0, WS_AIR], [5, { p: 'wsCastAirW', gh: 0.3 }, 'o'], [8, { p: 'wsCastAir', gh: 0.8 }, 'snap'], [12, 'wsCastAir'], [28, WS_AIR, 'sine']],
    proj: [[8, 'windBladeAir']],
  },
  // estocada para baixo
  JLD: {
    name: 'Estocada Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, WS_AIR], [3, 'wsStabDownW', 'o'], [5, { p: 'wsStabDown', gh: 0.5 }, 'snap'], [9, 'wsStabDown'], [20, WS_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: WS_ARM_STAFF, pad: 16, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'wind', sfx: 'L' }],
  },
  // pilar do céu: desce reto com o bastão cravado; ao pousar, onda de vento para os dois lados
  JHD: {
    name: 'Pilar do Céu', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, WS_AIR], [6, { p: 'wsBlastW', glow: 0.8 }, 'o'], [9, { p: 'wsPillar', gh: 0.8 }, 'snap'], [23, { p: 'wsPillar', gh: 0.5 }], [35, WS_AIR, 'sine']],
    impulse: [[9, 1650, 60]],
    hits: [{ f: 9, n: 14, seg: [WD_STAFF, WD_LEG], pad: 22, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'windBig', sfx: 'H', big: 1 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'windShock', { side: 1 }); spawnProjectile(M, F, O, 'windShock', { side: -1 }); },
  },
  // mergulho do vento: chute em diagonal que quica no alvo e devolve o monge ao ar
  JKD: {
    name: 'Mergulho do Vento', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, WS_AIR], [4, { p: 'wTuck', sa: -60 }, 'o'], [6, { p: 'wsDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'wsDiveKick', gh: 0.4 }], [32, WS_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: WD_LEG, pad: 22, dmg: 50, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'wind', sfx: 'K' }],
  },
  // rajada para baixo: o bastão bate no ar embaixo e o vento empurra o monge para cima
  JSD: {
    name: 'Rajada Descendente', s: 8, a: 2, r: 18, air: true, special: true, landLag: 8,
    anim: [[0, WS_AIR], [5, { p: 'wsBlastW', gh: 0.3 }, 'o'], [8, { p: 'wsBlast', gh: 0.8 }, 'snap'], [14, 'wsBlast'], [28, WS_AIR, 'sine']],
    impulse: [[8, -900, 0]],
    proj: [[8, 'windDown']],
  },

  // ---------- supremo ----------
  // o vento se junta no bastão girando sobre a cabeça; a estocada solta um furacão que prende o oponente
  X: {
    name: 'Furacão do Monge', super: true, special: true, freeze: 44,
    s: 50, a: 2, r: 34,
    anim: [
      [0, 'ready'], [8, { p: 'wsGather', sa: 0 }, 'o'], [18, { p: 'wsGather', sa: 540 }, 'l'], [28, { p: 'wsGather', sa: 1080 }, 'l'],
      [38, { p: 'wsGather', sa: 1620 }, 'l'], [46, { p: 'wsCastW', sa: 1640 }, 'o'], [50, { p: 'wCast', sa: 1786, gh: 1 }, 'snap'],
      [66, { p: 'wCast', sa: 1786, gh: 0.3 }], [86, { p: 'ready', sa: 1775, gh: 0 }, 'sine'],
    ],
    proj: [[50, 'hurricane']],
    ev: [[8, 'wsGather']],
  },
});

// ---------- projéteis ----------
// lâmina de vento do ar: diagonal para baixo, some ao tocar o chão
PROJ.windBladeAir = {
  life: 50, hits: 1, w: 70, h: 70,
  hit: { dmg: 44, stun: 18, bstun: 11, kb: [240, -200], akb: [200, 600], stop: 5, h: 'high', fx: 'wind', sfx: 'slash', chip: 5, g: 16 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 80; P.vx = F.face * 860; P.vy = 640; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) killProj(M, P, 'ground'); },
};
// vácuo do sopro reverso: viaja e puxa quem pegar para perto do monge
PROJ.windPull = {
  life: 24, hits: 1, noClash: true,
  hit: { dmg: 30, stun: 30, bstun: 14, kb: [0, 0], pullTo: 96, stop: 5, h: 'mid', fx: 'wind', sfx: 'whoosh', chip: 3, g: 10 },
  init(M, P, F) { P.x = F.x + F.face * 80; P.y = F.y; P.vx = F.face * 1000; },
  box(P) { return [P.x - 50, P.y - 190, 100, 190]; },
};
// onda de vento no chão quando o pilar crava (uma para cada lado)
PROJ.windShock = {
  life: 14, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 28, stun: 18, bstun: 10, kb: [320, -420], stop: 4, h: 'low', fx: 'wind', sfx: 'whoosh', chip: 3 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 14; return P.face > 0 ? [P.x, -70, r, 70] : [P.x - r, -70, r, 70]; },
};
// coluna de vento embaixo do monge (rajada descendente): acompanha o dono por alguns quadros
PROJ.windDown = {
  life: 14, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 40, stun: 20, bstun: 12, kb: [160, -220], akb: [100, 900], gb: true, stop: 5, h: 'high', fx: 'windBig', sfx: 'whoosh', chip: 4 },
  init(M, P, F) { P.x = F.x; P.y = F.y; },
  step(M, P) { const F = M.fighters[P.owner]; P.x = F.x; P.y = F.y; },
  box(P) { return [P.x - 56, P.y - 30, 112, Math.max(40, -P.y + 30)]; },
};
// furacão do supremo: tornado que corre pelo chão e prende quem tocar
PROJ.hurricane = {
  life: 52, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 40, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'windHuge', sfx: 'H', chip: 35, g: 60, big: 2, cine: 'windHurricane' },
  init(M, P, F) { P.x = F.x + F.face * 90; P.y = 0; P.vx = F.face * 760; },
  box(P) { return [P.x - 70, -260, 140, 260]; },
};

// ---------- cinemática do supremo ----------
CHAR_DEFS.wind.anims['cine.hurricane'] = {
  k: [
    [0, { p: 'wCast', glow: 1 }], [26, { p: 'wCast', glow: 1, hd: -10 }], [36, { p: 'wCrouch', glow: 1 }, 'o'], [42, { p: 'wsLeap', glow: 1, gh: 1, rot: -40 }, 'o'],
    [52, { p: 'wsAirStrikeB', glow: 1, gh: 0.8, rot: -360 }, 'i2'],
    [58, { p: 'wsAirStrikeA', gh: 1, rot: -360 }, 'snap'], [62, { p: 'wsAirStrikeB', rot: -360 }, 'o'],
    [66, { p: 'wsAirStrikeA', gh: 1, rot: -360 }, 'snap'], [70, { p: 'wsAirStrikeB', rot: -360 }, 'o'],
    [74, { p: 'wsAirStrikeA', gh: 1, rot: -360 }, 'snap'], [78, { p: 'wsAirStrikeB', rot: -360 }, 'o'],
    [82, { p: 'wsAirStrikeA', gh: 1, rot: -360 }, 'snap'], [86, { p: 'wsAirStrikeB', rot: -360 }, 'o'],
    [90, { p: 'wsAirStrikeA', gh: 1, rot: -360 }, 'snap'], [100, { p: 'wsOverhead', gh: 0.4, rot: -360 }, 'o'],
    [112, { p: 'wsOverhead', gh: 1, rot: -360 }], [116, { p: 'wOver', gh: 1, rot: -360 }, 'snap'], [132, { p: 'wOver', gh: 0.3, rot: -360 }],
    [170, { p: 'ready', rot: -360, glow: 0.2 }, 'sine'],
  ],
  blend: 2,
};

CINE.windHurricane = {
  len: 170, aAnim: 'cine.hurricane',
  vAnim: [[0, 'cineHit'], [10, 'cineSpin'], [56, 'cineHitLoop'], [100, 'cineSpin'], [112, 'cineFall']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const vx = clamp(D.x, -lim, lim), dx = clamp(vx + f * 40, -lim, lim);
    const ax = clamp(vx - f * 100, -lim, lim), bx = clamp(vx - f * 40, -lim, lim);
    return {
      // o oponente sobe em espiral dentro do tornado
      v: [[0, D.x, D.y], [16, vx + f * 34, -130, 'o'], [30, vx - f * 34, -250], [44, vx + f * 24, -360], [56, vx, -420],
        [100, vx, -440], [112, dx, -40, 'i'], [116, dx, 0, 'l'], [170, dx, 0]],
      // o monge salta atrás dele, golpeia no ar e o crava no chão
      a: [[0, A.x, 0], [40, A.x, 0], [52, ax, -400, 'o'], [100, ax, -430], [110, bx, -200, 'i'], [116, bx, 0, 'l'], [170, bx, 0]],
    };
  },
  events: [
    [6, 'windRise'],
    [20, 'dmg', { dmg: 16, fx: 'wind', sfx: 'L' }], [32, 'dmg', { dmg: 16, fx: 'wind', sfx: 'L' }], [44, 'dmg', { dmg: 16, fx: 'wind', sfx: 'L' }],
    [58, 'dmg', { dmg: 20, fx: 'wind', sfx: 'L' }], [66, 'dmg', { dmg: 20, fx: 'wind', sfx: 'K' }], [74, 'dmg', { dmg: 20, fx: 'wind', sfx: 'L' }],
    [82, 'dmg', { dmg: 22, fx: 'wind', sfx: 'K' }], [90, 'dmg', { dmg: 26, fx: 'windBig', sfx: 'H', big: 1 }],
    [100, 'windCharge'], [110, 'windDive'], [116, 'dmg', { dmg: 30, fx: 'windHuge', sfx: 'H', big: 2 }], [116, 'windSlam'],
  ],
  final: { f: 118, hit: { dmg: 120, stun: 44, kb: [520, -720], stop: 16, h: 'mid', fx: 'windHuge', sfx: 'H', big: 2 } },
  cam: [[0, 'victim', 1.0], [30, 'victim', 0.86], [56, 'mid', 1.1], [100, 'mid', 1.05], [110, 'victim', 1.2], [118, 'victim', 1.4], [140, 'mid', 1.0]],
};

// ---------- entrada e vitória ----------
CHAR_DEFS.wind.anims.intro = {
  k: [
    [0, { p: 'wGlide', hip: [0, -110] }], [30, { p: 'wGlide', hip: [0, -96] }, 'sine'], [44, { p: 'wLand', sq: 0.92 }, 'i2'],
    [52, { p: 'wLand', sq: 1 }, 'o'], [64, { p: 'wsGather', sa: 0 }, 'o'], [80, { p: 'wsGather', sa: 720 }, 'l'], [92, { p: 'wsGather', sa: 1080 }, 'o'],
    [110, { p: 'ready', sa: 1055 }, 'sine'],
  ],
  blend: 2,
};
CHAR_DEFS.wind.anims.victory = {
  k: [[0, 'ready'], [10, { p: 'wsGather', sa: 0 }, 'o'], [22, { p: 'wsGather', sa: 540 }, 'l'], [34, { p: 'wsVictory', sa: 630 }, 'back'], [90, { p: 'wsVictory', sa: 630, hd: -10 }]],
  blend: 3,
};

// a IA sabe usar o redemoinho como anti-aéreo, a muralha contra projéteis e a rajada para chegar
Object.assign(AI_DATA.wind, {
  antiAir: ['HU', 'SU', 'LU'], reflect: 'SD', approach: ['SF', 'HF'], far: ['SN', 'SB'], mid: ['SN', 'HF', 'SF', 'SB'],
});
