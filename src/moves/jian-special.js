// Cultivadora das Espadas Voadoras — especiais, aéreos e supremo. Cada especial é uma formação das espadas de verdade: a Espada
// Voadora vai reta e crava onde termina; o Leque abre três (ou as cinco) à frente; a Linha corre rente em fila e perfura até a
// parede; a Ascensão sobe de pé numa espada; o Círculo fecha a roda que rebate. No ar, as Espadas Cadentes descem em diagonal e
// a Lâmina que Desce mergulha com ela de prancha e a deixa cravada.
// Supremo: Lótus das Dez Mil Lâminas. As cinco viram mil, o lótus de lâminas ergue o oponente, fecha quatro vezes e a espada do
// céu desce no botão.
'use strict';

const FEI_SWORD_V = 1450;
const FEI_FAN3 = [-9, 2, 10], FEI_FAN5 = [-14, -7, 1, 8, 14];

Object.assign(CHAR_DEFS.jian.poses, feiPoses({
  // espada voadora: o dedo-espada aponta e a lâmina parte do ombro
  feiCastW: { hip: [-12, -82], ln: -6, hd: 4, hF: [6, -30], hB: [-16, 34], fF: [32, 0], fB: [-44, 0], aux: 1, nk: 3, glow: 0.6 },
  feiCast: { hip: [18, -78], ln: 16, hd: -4, hF: [66, -22], hB: [-18, 30], fF: [58, 0], fB: [-44, 0], aux: 1, nk: 3, glow: 1 },
  feiCastRest: { hip: [8, -80], ln: 8, hd: 0, hF: [48, -8], hB: [-16, 32], fF: [48, 0], fB: [-42, 0], aux: 1, nk: 3 },
  // leque: as duas mãos abrem como quem abre um leque de papel
  feiFanW: { hip: [-14, -80], ln: -8, hd: 4, hF: [14, -6], hB: [16, 0], fF: [32, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 0.7 },
  feiFanGo: { hip: [18, -80], ln: 10, hd: -6, hF: [62, -40], hB: [52, 12], fF: [60, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 1 },
  feiFanRest: { hip: [10, -82], ln: 6, hd: -2, hF: [46, -16], hB: [30, 10], fF: [50, 0], fB: [-44, 0], aux: 1, nk: 1 },
  // linha: abaixa, risca o chão com o dedo-espada e as espadas saem em fila rente
  feiLineW: { hip: [-6, -60], ln: 22, hd: 8, hF: [20, 30], hB: [-22, -14], fF: [36, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 0.6 },
  feiLineGo: { hip: [16, -50], ln: 30, hd: -2, hF: [70, 30], hB: [-30, -10], fF: [58, 0], fB: [-48, 0], aux: 1, nk: 1, glow: 1 },
  feiLineRest: { hip: [8, -60], ln: 20, hd: 0, hF: [52, 26], hB: [-24, 0], fF: [50, 0], fB: [-44, 0], aux: 1, nk: 1 },
  // ascensão na lâmina: de pé numa espada que sobe inclinada, o dedo-espada para o céu
  feiRideW: { hip: [-2, -58], ln: 16, hd: 6, hF: [30, 16], hB: [-26, 14], fF: [30, 0], fB: [-30, 0], aux: 1, nk: 0, glow: 0.6 },
  feiRideUp: { hip: [0, -98], ln: -8, hd: -18, hF: [30, -62], hB: [-36, -6], fF: [18, -12], fB: [-16, -12], aux: 1, nk: 0, cl: 1, ca: -38, glow: 1 },
  feiRideTop: { hip: [0, -98], ln: -4, hd: -10, hF: [40, -40], hB: [-36, -14], fF: [18, -10], fB: [-16, -10], aux: 1, nk: 0, cl: 1, ca: -12, glow: 0.6 },
  // círculo: os braços abrem e fecham a roda; a mão de trás guarda o peito
  feiRingW: { hip: [-4, -84], ln: -4, hd: -6, hF: [56, -26], hB: [-54, -24], fF: [32, 0], fB: [-34, 0], aux: 1, nk: 1, glow: 0.8 },
  feiRingHold: { hip: [-2, -80], ln: 4, hd: 2, hF: [30, -20], hB: [22, -10], fF: [30, 0], fB: [-32, 0], aux: 1, nk: 1, glow: 1 },
  // ---- no ar ----
  feiAirJabW: { hip: [0, -90], ln: -6, hd: 4, hF: [8, -26], hB: [-24, -6], fF: [24, -30], fB: [-14, -14], aux: 1 },
  feiAirJab: { hip: [0, -88], ln: 18, hd: 6, hF: [62, 2], hB: [-30, -6], fF: [20, -36], fB: [-22, -16], aux: 1, glow: 0.6 },
  feiAirKnW: { hip: [0, -88], ln: 10, hd: 2, hF: [24, 2], hB: [-26, 4], fF: [26, -46], fB: [-6, -30], aux: 1 },
  feiAirKn: { hip: [0, -88], ln: -20, hd: 4, hF: [4, -2], hB: [-30, -8], fF: [88, -24], fB: [-8, -36], aux: 1 },
  feiAirCutW: { hip: [0, -92], ln: -14, hd: -8, hF: [10, -60], hB: [-10, -58], fF: [22, -30], fB: [-14, -16], aux: 2, nk: 1, pl: 90, pa: -110, glow: 0.5 },
  feiAirCut: { hip: [0, -86], ln: 34, hd: 10, hF: [54, 30], hB: [40, 36], fF: [10, -36], fB: [-24, -20], aux: 2, nk: 1, pl: 94, pa: 36, glow: 1 },
  feiAirRainW: { hip: [0, -90], ln: -18, hd: -14, hF: [24, -58], hB: [-24, -56], fF: [22, -30], fB: [-14, -14], aux: 1, nk: 1, glow: 0.8 },
  feiAirRain: { hip: [0, -92], ln: 14, hd: 8, hF: [56, 20], hB: [-40, 8], fF: [22, -34], fB: [-16, -18], aux: 1, nk: 1, glow: 1 },
  feiAirPalmW: { hip: [0, -92], ln: -10, hd: -4, hF: [12, -40], hB: [-22, -22], fF: [22, -32], fB: [-12, -18], aux: 3 },
  feiAirPalm: { hip: [0, -88], ln: 26, hd: 12, hF: [44, 30], hB: [-24, -10], fF: [18, -38], fB: [-14, -22], aux: 3, glow: 0.8 },
  feiAirFallW: { hip: [0, -94], ln: -8, hd: -10, hF: [14, -60], hB: [-14, -58], fF: [24, -34], fB: [-16, -28], aux: 2, nk: 1, pl: 90, pa: -96, glow: 0.6 },
  feiAirFall: { hip: [0, -92], ln: 14, hd: 14, hF: [30, 46], hB: [-14, 46], fF: [12, -30], fB: [-12, -26], aux: 2, nk: 1, pl: 96, pa: 88, glow: 1 },
  feiAirStomp: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -22], hB: [-26, -12], fF: [62, 8], fB: [-20, -40], aux: 1 },
  feiDiveW: { hip: [0, -94], ln: 20, hd: 6, hF: [40, -10], hB: [-30, -6], fF: [18, -22], fB: [-18, -16], aux: 1, cl: 1, ca: 10, glow: 0.6 },
  feiDive: { hip: [0, -92], ln: 30, hd: 12, hF: [56, 12], hB: [-40, -16], fF: [22, -8], fB: [-20, -18], aux: 1, cl: 1, ca: 38, glow: 1, gh: 0.7 },
  // ---- supremo ----
  feiXRaise: { hip: [-2, -84], ln: -6, hd: -16, hF: [26, -66], hB: [-18, 34], fF: [28, 0], fB: [-30, 0], aux: 1, nk: 3, glow: 1 },
  feiXPoint: { hip: [14, -78], ln: 14, hd: -6, hF: [66, -26], hB: [-18, 32], fF: [56, 0], fB: [-44, 0], aux: 1, nk: 3, glow: 1 },
  feiXRide: { hip: [0, -96], ln: -2, hd: -8, hF: [46, -28], hB: [-14, 34], fF: [16, -10], fB: [-16, -10], aux: 1, nk: 3, cl: 1, ca: 0, glow: 1 },
  feiXConduct: { hip: [0, -96], ln: 4, hd: -4, hF: [58, -8], hB: [-44, -30], fF: [16, -10], fB: [-16, -10], aux: 1, nk: 1, cl: 1, ca: 4, glow: 1 },
  feiXClose: { hip: [0, -94], ln: 10, hd: 4, hF: [40, 4], hB: [34, 8], fF: [16, -10], fB: [-16, -10], aux: 1, nk: 1, cl: 1, ca: 2, glow: 1 },
  feiXHeaven: { hip: [0, -98], ln: -12, hd: -24, hF: [30, -70], hB: [-30, -66], fF: [16, -10], fB: [-16, -10], aux: 1, nk: 1, cl: 1, ca: -4, glow: 1 },
  feiXCut: { hip: [6, -92], ln: 26, hd: 10, hF: [62, 28], hB: [-34, -20], fF: [16, -10], fB: [-16, -10], aux: 1, nk: 1, cl: 1, ca: 10, glow: 1 },
}));

const FEI_SP_AIR = 'feiFall';

// ---------- as espadas como projéteis ----------
// a espada enviada: reta, no ângulo da formação; depois do alcance ela mergulha e crava. A posição exata vai para o estado da
// espada todo quadro (inclusive o do fim), para ela cravar onde parou de verdade
function feiTrack(M, P) {
  const F = M.fighters[P.o.slot], s = F && F.feiSw ? F.feiSw[P.o.idx] : null;
  if (s && s.id === P.id) { s.x = P.x; s.y = P.y; if (P.vx || P.vy) s.a = Math.atan2(P.vy, P.vx); }
}
function feiSwordInit(P, F, o) {
  const a = (o.ang || 0) * DEG, v = o.v || FEI_SWORD_V;
  P.face = F.face;
  P.x = F.x + F.face * (o.dx !== undefined ? o.dx : 44); P.y = F.y + (o.dy !== undefined ? o.dy : -120);
  P.vx = F.face * Math.cos(a) * v; P.vy = Math.sin(a) * v;
  P.o.range = o.range || 640; P.o.trav = 0;
}
function feiSwordStep(M, P, dip = 2600) {
  P.x += P.vx * DT; P.y += P.vy * DT;
  P.o.trav += Math.hypot(P.vx, P.vy) * DT;
  if (P.o.trav > P.o.range) { P.vy += dip * DT; P.vx *= 0.975; }
  if (P.y >= -3) { P.y = 0; feiTrack(M, P); killProj(M, P, 'floor'); return; }
  if (Math.abs(P.x) >= FEI_WALL_X - 4) { P.x = sgn(P.x) * FEI_WALL_X; feiTrack(M, P); killProj(M, P, 'wall'); return; }
  feiTrack(M, P);
}
const feiSwordBox = P => {
  const ca = Math.cos(Math.atan2(P.vy, P.vx)), sa = Math.sin(Math.atan2(P.vy, P.vx)), L = 44;
  const x0 = P.x - ca * L, y0 = P.y - sa * L, x1 = P.x + ca * 16, y1 = P.y + sa * 16;
  return [Math.min(x0, x1) - 14, Math.min(y0, y1) - 14, Math.abs(x1 - x0) + 28, Math.abs(y1 - y0) + 28];
};

PROJ.feiSword = {
  life: 110, hits: 1, rehit: 20,
  hit: { dmg: 44, stun: 24, bstun: 12, kb: [300, 0], akb: [300, -320], stop: 6, h: 'mid', fx: 'feiSwordHit', sfx: 'feiSwordHit', chip: 3, g: 14 },
  init(M, P, F, O, o) {
    feiSwordInit(P, F, o);
    if (o.hit) P.hitOverride = Object.assign({}, projHit(P), o.hit);
  },
  step(M, P) { feiSwordStep(M, P); },
  box: feiSwordBox,
};
// a fila rente: atravessa quem estiver no caminho e só para na parede
PROJ.feiLine = {
  life: 150, hits: 99, rehit: 999, pierce: true, noClash: true,
  hit: { dmg: 20, stun: 22, bstun: 12, kb: [160, 0], akb: [160, -260], stop: 4, h: 'low', fx: 'feiSwordHit', sfx: 'feiSwordHit', chip: 3, g: 24 },
  init(M, P, F, O, o) { feiSwordInit(P, F, Object.assign({ range: 99999, v: 1550, dy: -36, dx: 30 }, o)); },
  step(M, P) { feiSwordStep(M, P, 0); },
  box(P) { return [P.x - (P.vx > 0 ? 54 : 16), P.y - 20, 70, 36]; },
};
// a volta: tira a espada de onde está e voa até ela, acelerando; atravessa e puxa quem estiver no caminho
PROJ.feiReturn = {
  life: 160, hits: 99, rehit: 999, pierce: true, noReflect: true, noClash: true,
  hit: { dmg: 18, stun: 22, bstun: 10, kb: [300, 0], akb: [240, -320], stop: 4, h: 'mid', fx: 'feiReturnHit', sfx: 'feiReturnHit', chip: 2, g: 10 },
  init(M, P, F, O, o) {
    P.x = o.x; P.y = Math.min(-14, o.y - 18);
    P.o.v = FEI_RET_V0;
    P.face = sgn(F.x - P.x) || F.face;
    P.vx = P.face * 1; P.vy = -1;
  },
  active(P) { return P.t > 5; },
  step(M, P) {
    const F = M.fighters[P.o.slot];
    const tx = F.x, ty = F.y - 112, dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1;
    P.o.v = Math.min(FEI_RET_VMAX, P.o.v + FEI_RET_ACC * DT);
    // os primeiros quadros só arrancam a espada para cima
    const lift = P.t < 6 ? 1 - P.t / 6 : 0;
    P.vx = lerp(dx / d * P.o.v, 0, lift); P.vy = lerp(dy / d * P.o.v, -260, lift);
    if (d < FEI_HOME_R + P.o.v * DT) { P.x = tx; P.y = ty; feiTrack(M, P); killProj(M, P, 'home'); return; }
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (Math.abs(P.vx) > 1) P.face = sgn(P.vx);
    feiTrack(M, P);
  },
  box(P) { return [P.x - 34, P.y - 20, 68, 40]; },
};

// ---------- formações ----------
function feiFan(M, F, O) {
  const n = feiAvail(F), five = n >= FEI_N, angs = five ? FEI_FAN5 : FEI_FAN3.slice(0, Math.min(3, n));
  const dmg = five ? 26 : 28;
  angs.forEach((a, k) => feiLaunch(M, F, O, 'feiSword', {
    ang: a, v: 1380, range: 470 + k * 50, dy: -124 + a * 0.6,
    hit: { dmg, stun: 24, bstun: 12, kb: [260, 0], akb: [260, -300], stop: 5, fx: five ? 'feiSwordHitBig' : 'feiSwordHit', big: five ? 1 : 0 },
  }));
  emit(M, 'feiFan', F, { n: angs.length, five });
}

Object.assign(MOVES.jian, {
  SN: {
    name: 'Espada Voadora', s: 12, a: 3, r: 22, special: true, swords: 1,
    desc: 'Envia uma espada reta. Ela crava onde terminar o voo (no chão ou na parede) e volta sozinha depois de 5 s, cortando quem estiver no caminho.',
    anim: [[0, 'ready'], [6, { p: 'feiCastW', gh: 0.2 }, 'o'], [10, { p: 'feiCastW', hip: [-14, -80] }], [12, { p: 'feiCast', gh: 0.8 }, 'snap'], [16, 'feiCast'], [24, 'feiCastRest', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, -100], [16, 0]],
    ev: [[6, 'feiGatherFx'], [12, 'feiCastFx']],
    script(M, F, O, f) { if (f === 12) feiLaunch(M, F, O, 'feiSword', { ang: 2, range: 700 }); },
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Leque', s: 13, a: 4, r: 22, special: true, swords: 1,
    desc: 'Três espadas abertas em leque à frente; com as cinco em órbita, o Leque Completo manda todas. Cada uma crava num ponto.',
    anim: [[0, 'ready'], [5, { p: 'feiFanW', gh: 0.2 }, 'o'], [11, { p: 'feiFanW', hip: [-16, -78] }], [13, { p: 'feiFanGo', gh: 1 }, 'snap'], [18, 'feiFanGo'], [26, { p: 'feiFanRest', gh: 0.2 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [6, -60], [11, 0], [13, 120], [17, 0]],
    ev: [[5, 'feiGatherFx'], [13, 'feiFanFx']],
    script(M, F, O, f) { if (f === 13) feiFan(M, F, O); },
    cancel: ['X'], cw: [13, 27],
  },
  SD: {
    name: 'Linha', s: 13, a: 10, r: 20, special: true, swords: 1,
    desc: 'Até três espadas em fila, rentes ao chão (golpe baixo): atravessam quem estiver no caminho, gastam a guarda e cravam na parede.',
    anim: [[0, 'ready'], [6, { p: 'feiLineW', gh: 0.2 }, 'o'], [11, { p: 'feiLineW', hF: [24, 36] }], [13, { p: 'feiLineGo', gh: 0.9 }, 'snap'], [23, 'feiLineGo'], [31, 'feiLineRest', 'o'], [43, 'ready', 'sine']],
    ev: [[6, 'feiGatherFx'], [13, 'feiLineFx']],
    script(M, F, O, f) {
      if (f === 13) F.feiLineN = Math.min(3, feiAvail(F));
      if ((f === 13 || f === 17 || f === 21) && F.feiLineN-- > 0) feiLaunch(M, F, O, 'feiLine', {});
    },
    cancel: ['X'], cw: [21, 32],
  },
  SU: {
    name: 'Ascensão na Lâmina', s: 7, a: 7, r: 24, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: sobe de pé numa espada, invulnerável no começo. Sem espada em órbita, sobe no qi e bate mais fraco.',
    anim: [[0, 'ready'], [3, { p: 'feiRideW', gh: 0.2 }, 'o'], [7, { p: 'feiRideUp', gh: 0.9 }, 'snap'], [14, { p: 'feiRideTop', gh: 0.5 }], [25, { p: 'feiFall', gh: 0 }, 'o'], [38, 'feiFall', 'sine']],
    inv: [1, 9],
    vel: [[0, 0], [3, 170], [7, 60], [9, 0]],
    impulse: [[7, -1240, 90]],
    hits: [{ f: 7, n: 7, seg: [FEI_PALM, FEI_LEG_HIP], pad: 30, dmg: 72, stun: 28, bstun: 14, kb: [60, -1040], akb: [60, -1000], stop: 8, h: 'mid', fx: 'feiCutUp', sfx: 'feiRise', big: 1, chip: 3, jp: 0 }],
    ev: [[3, 'feiGatherFx'], [7, 'feiRideFx']],
    jc: true, cancel: ['X'], cw: [7, 24],
  },
  SB: {
    name: 'Círculo', s: 6, a: 16, r: 14, special: true, swords: 1, cd: 240,
    desc: 'As espadas em órbita fecham a roda em volta dela por 2,5 s: rebate projéteis e segura golpes. Cada um custa uma espada, que é arremessada e crava longe.',
    anim: [[0, 'ready'], [4, { p: 'feiRingW', gh: 0.2 }, 'o'], [8, { p: 'feiRingW', hip: [-6, -86] }], [12, { p: 'feiRingHold', gh: 0.4 }, 'o'], [28, 'feiRingHold', 'sine'], [36, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 6) feiRingStart(M, F); },
    ev: [[4, 'feiGatherFx']],
    cancel: ['X'], cw: [8, 30], whiffCancel: true,
  },

  // ---------- no ar ----------
  JL: {
    name: 'Dedo que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, FEI_SP_AIR], [3, 'feiAirJabW', 'o'], [5, { p: 'feiAirJab', gh: 0.4 }, 'snap'], [9, 'feiAirJab'], [20, FEI_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: FEI_PALM, pad: 18, dmg: 32, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'feiQiHit', sfx: 'feiTap' }],
    ev: [[5, 'feiFingerFx']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho das Nuvens', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, FEI_SP_AIR], [4, 'feiAirKnW', 'o'], [6, { p: 'feiAirKn', gh: 0.5 }, 'snap'], [12, 'feiAirKn'], [24, FEI_SP_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: FEI_LEG_HIP, pad: 20, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'feiKickHit', sfx: 'feiKick' }],
    ev: [[6, 'feiFootArc']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Lâmina no Ar', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, FEI_SP_AIR], [4, { p: 'feiAirCutW', gh: 0.2 }, 'o'], [9, { p: 'feiAirCut', gh: 1 }, 'snap'], [17, { p: 'feiAirCut', gh: 0.3 }], [32, FEI_SP_AIR, 'sine']],
    hits: [{ f: 9, n: 8, seg: FEI_BLADE, pad: 24, dmg: 62, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'feiCutBig', sfx: 'feiSlashBig', big: 1 }],
    ev: [[4, 'feiSummon'], [9, 'feiArcDown']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  JS: {
    name: 'Espadas Cadentes', s: 9, a: 3, r: 18, air: true, special: true, landLag: 8, swords: 1,
    desc: 'No ar: até duas espadas descem em diagonal sobre o oponente e cravam no chão.',
    anim: [[0, FEI_SP_AIR], [4, { p: 'feiAirRainW', gh: 0.2 }, 'o'], [9, { p: 'feiAirRain', gh: 0.7 }, 'snap'], [12, 'feiAirRain'], [29, FEI_SP_AIR, 'sine']],
    impulse: [[9, -180, 60]],
    ev: [[4, 'feiGatherFx'], [9, 'feiCastFx']],
    script(M, F, O, f) {
      if (f !== 9) return;
      const n = Math.min(2, feiAvail(F));
      for (let k = 0; k < n; k++) feiLaunch(M, F, O, 'feiSword', { ang: 34 + k * 14, v: 1500, range: 2000, dy: -100 - k * 20, hit: { dmg: 34, stun: 22, kb: [180, -200], akb: [180, -320], h: 'high' } });
    },
  },
  JLD: {
    name: 'Palma Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, FEI_SP_AIR], [3, 'feiAirPalmW', 'o'], [5, { p: 'feiAirPalm', gh: 0.5 }, 'snap'], [9, 'feiAirPalm'], [20, FEI_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: FEI_PALM, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'feiQiHit', sfx: 'feiTap' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // a lâmina cai na frente: crava no chão, o pouso solta duas ondas de qi rentes
  JHD: {
    name: 'Queda da Lâmina', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, FEI_SP_AIR], [5, { p: 'feiAirFallW', gh: 0.3 }, 'o'], [8, { p: 'feiAirFall', gh: 1 }, 'snap'], [22, { p: 'feiAirFall', gh: 0.5 }], [34, { p: FEI_SP_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 120]],
    hits: [{ f: 8, n: 14, seg: [FEI_BLADE, FEI_LEG], pad: 22, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'feiCutBig', sfx: 'feiSlashBig', big: 1 }],
    ev: [[5, 'feiSummon']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'feiQiWave', { side: 1 }); spawnProjectile(M, F, O, 'feiQiWave', { side: -1 }); emit(M, 'mvfx', F, { name: 'feiHardLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisada da Garça', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, FEI_SP_AIR], [4, { p: 'feiTuck' }, 'o'], [6, { p: 'feiAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'feiAirStomp', gh: 0.4 }], [32, FEI_SP_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: FEI_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'feiKickHit', sfx: 'feiKick' }],
  },
  // mergulha de pé numa espada, como numa prancha; no pouso a espada fica cravada (se havia uma em órbita)
  JSD: {
    name: 'Lâmina que Desce', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'No ar: mergulha em diagonal de pé numa espada. No pouso, a espada fica cravada ali (e volta sozinha depois).',
    anim: [[0, FEI_SP_AIR], [4, { p: 'feiDiveW', gh: 0.2 }, 'o'], [8, { p: 'feiDive', gh: 1 }, 'snap'], [20, { p: 'feiDive', gh: 0.6 }], [32, FEI_SP_AIR, 'sine']],
    impulse: [[8, 1500, 820]],
    hitBounce: [260, 760],
    hits: [{ f: 8, n: 12, seg: [FEI_LEG_HIP, FEI_HEEL], pad: 26, dmg: 54, stun: 24, bstun: 13, kb: [180, -240], akb: [140, 820], gb: true, stop: 7, h: 'high', fx: 'feiSwordHit', sfx: 'feiDive', big: 1, chip: 3 }],
    ev: [[8, 'feiDiveFx']],
    onLand(M, F, O) {
      const i = feiNext(F);
      if (i >= 0) { F.feiSw[i].st = 'fly'; feiStick(M, F, i, F.x + F.face * 30, 0, F.face > 0 ? 1.0 : Math.PI - 1.0, 'ride'); }
      emit(M, 'mvfx', F, { name: 'feiDiveLand', o: {}, mv: 'JSD' });
      void O;
    },
  },

  // ---------- supremo ----------
  X: {
    name: 'Lótus das Dez Mil Lâminas', super: true, special: true, freeze: 44,
    desc: 'As cinco espadas viram mil: um lótus de lâminas ergue o oponente, fecha quatro vezes e a espada do céu desce no botão. Cada espada em órbita na hora soma dano.',
    s: 38, a: 8, r: 26,
    anim: [
      [0, 'ready'], [10, { p: 'feiXRaise' }, 'o'], [30, { p: 'feiXRaise', hd: -22, hip: [-2, -86] }, 'sine'], [34, { p: 'feiXRaise', hip: [-6, -80] }, 'o'], [38, { p: 'feiXPoint', gh: 0.8 }, 'snap'], [46, 'feiXPoint'], [72, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 38, n: 8, box: [-20, -260, 440, 260], dmg: 28, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'feiSwordHitBig', sfx: 'feiSlashBig', chip: 30, g: 60, big: 2, cine: 'feiLotus' }],
    ev: [[6, 'feiXCallFx'], [38, 'feiXPointFx']],
  },
});

// o pouso da queda da lâmina solta qi rente ao chão, para um lado
PROJ.feiQiWave = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 28, stun: 20, bstun: 10, kb: [300, -420], stop: 5, h: 'low', fx: 'feiQiHit', sfx: 'feiTap', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 15; return P.face > 0 ? [P.x, -70, r, 70] : [P.x - r, -70, r, 70]; },
};

// ---------- cinemática do supremo: Lótus das Dez Mil Lâminas ----------
const FEI_X_LEN = 336, FEI_X_FINAL = 272;
const FEI_X_DMG = [[166, 24], [186, 26], [206, 28], [226, 32]];

CHAR_DEFS.jian.anims['cine.feiLotus'] = {
  k: [
    // chama as espadas; pisa numa e sobe
    [0, { p: 'feiXRaise' }], [28, { p: 'feiXRaise', hd: -24 }, 'sine'], [50, { p: 'feiXRide' }, 'o'], [92, { p: 'feiXRide', hd: -14 }, 'sine'],
    // rege o lótus: cada fechamento é um gesto da mão
    [112, { p: 'feiXConduct' }, 'o'], [160, { p: 'feiXConduct', hF: [62, -20] }, 'sine'],
    [166, { p: 'feiXClose' }, 'o'], [176, { p: 'feiXConduct' }, 'sine'], [186, { p: 'feiXClose' }, 'o'], [196, { p: 'feiXConduct' }, 'sine'],
    [206, { p: 'feiXClose' }, 'o'], [216, { p: 'feiXConduct' }, 'sine'], [226, { p: 'feiXClose' }, 'o'],
    // silêncio, as mãos ao céu; a espada do céu desce
    [244, { p: 'feiXHeaven' }, 'o'], [266, { p: 'feiXHeaven', hd: -28 }, 'sine'], [FEI_X_FINAL, { p: 'feiXCut', gh: 1 }, 'snap'], [292, { p: 'feiXCut', gh: 0 }],
    [318, { p: 'feiFall' }, 'sine'], [FEI_X_LEN, { p: 'ready' }, 'sine'],
  ],
  blend: 2,
};

CINE.feiLotus = {
  len: FEI_X_LEN, aAnim: 'cine.feiLotus',
  vAnim: [[0, 'airHit'], [70, 'feiLotusHeld'], [FEI_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    feiInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 260, lim - 260), vx = ax + f * 270;
    // cada espada em órbita na hora entra no lótus como dano a mais; depois todas voltam para ela
    const n = feiAvail(A), extra = n * FEI_X_PER;
    for (const P of M.projectiles) if (!P.dead && P.o && P.o.slot === A.slot && (P.type === 'feiSword' || P.type === 'feiLine' || P.type === 'feiReturn')) { P.feiQuiet = true; P.dead = true; }
    for (const s of A.feiSw) { s.st = 'orbit'; s.id = 0; s.t = 0; }
    feiRingEnd(M, A, 'super');
    if (extra > 0) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
    emit(M, 'feiLotusCall', A, { target: D.slot, n, extra, ax, vx });
    return {
      a: [[0, A.x, 0], [8, ax, 0], [30, ax, 0], [56, ax, -110, 'o'], [96, ax, -200, 'sine'], [130, ax, -210, 'sine'], [244, ax, -230, 'sine'], [FEI_X_FINAL, ax, -190, 'o'], [300, ax, -120, 'sine'], [FEI_X_LEN, ax, 0, 'sine']],
      v: [[0, D.x, D.y], [24, vx, 0, 'o'], [64, vx, -30], [110, vx, -230, 'o'], [160, vx, -250, 'sine'], [FEI_X_FINAL - 1, vx, -260, 'sine']],
    };
  },
  events: [
    [2, 'feiXSky'], [18, 'feiXRise'], [44, 'feiXStep'], [70, 'feiXMultiply'], [100, 'feiXLotus'], [128, 'feiXBloom'],
    ...FEI_X_DMG.map(([f]) => [f - 3, 'feiXClose']),
    ...FEI_X_DMG.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'feiLotusCut', sfx: 'feiSlash', big: 1 }]),
    [236, 'feiXBud'], [246, 'feiXHeaven'], [262, 'feiXDescend'], [FEI_X_FINAL, 'feiXStrike'], [282, 'feiXScatter'], [312, 'feiXReturn'],
  ],
  final: { f: FEI_X_FINAL, hit: { dmg: 150, stun: 44, kb: [520, 980], akb: [520, 980], gb: true, stop: 22, h: 'high', fx: 'feiHeavenHit', sfx: 'feiHeaven', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'attacker', 1.25], [44, 'mid', 0.84], [96, 'mid', 0.66], [128, 'victim', 0.9], [166, 'mid', 0.74], [236, 'victim', 1.15], [250, 'mid', 0.62], [FEI_X_FINAL, 'victim', 1.05], [292, 'mid', 0.7], [FEI_X_LEN, 'mid', 1.0]],
};
