// Golpes do Telecinético (dados) — base: os toques da mão espectral a distância, o punho que desce do alto,
// o soco de longe que voa até a parede, a garra que sobe, e os chutes do próprio corpo, empurrados por força.
// Os outros golpes ficam em telekinetic-special.js (especiais, aéreos ↓ do especial, supremo e entrada),
// telekinetic-plus.js (direções, aéreos e combo fluido parado) e telekinetic-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — PEGAR E DEVOLVER. A Pinça (S) segura no ar o projétil do oponente que vem na
// direção dele (TK_CATCH) por TK_PIN_T quadros; o próximo golpe de leve, chute ou pesado o devolve com dano
// ×1,5 (um toque, um projétil). O Desarme (← S) arranca a arma de empunhar do oponente (TK_DISARMABLE): ela
// fica presa na mão por TK_BLADE_T quadros e sai como projétil pelo mesmo gatilho, e o oponente passa
// TK_LOCK_ARMED quadros sem golpes de mão nem especiais (lockHandT). Sem arma, a trava é de TK_LOCK_BARE.
//
// A PEGADA. Nos combos fluidos a mão segura o oponente de verdade: tkGrip o mantém preso no ponto da mão da
// pose daquele quadro (a mesma pose de onde saem as hitboxes), então para onde a mão vai, ele vai. Tudo é
// estado da simulação (determinístico).
'use strict';

const TK_REACH = ['sh', 'hF', 'puppet'];     // do ombro à mão espectral (acerta mesmo colado)
const TK_FAR = ['hF', 'puppet'];             // da mão real à espectral
const TK_PALM = ['puppet'];                  // só a mão espectral
const TK_LEG = ['hip', 'kF', 'fF'];
const TK_SHIN = ['kF', 'fF'];
const TK_HEEL = ['hip', 'kB', 'fB'];
const TK_CATCH = new Set(['kunai', 'ofuda', 'ofudaAir', 'iceLance', 'runeBolt', 'rewindBolt', 'hexOrb', 'scrapRail']); // o que a pinça prende
const TK_PIN_T = 72;                         // quadros que a pinça segura um projétil (1,2 s)
const TK_BLADE_T = 120;                      // quadros que a arma roubada flutua (2 s)
const TK_LOCK_ARMED = 120;                   // trava da mão quando a arma foi roubada (2 s)
const TK_LOCK_BARE = 60;                     // trava do braço quando não há arma (1 s)
const TK_HOLD_DX = 112, TK_HOLD_DY = -138;   // onde o que está preso flutua (à frente, na altura do ombro)
const TK_CHEST = 100;                        // a mão segura pelo peito: altura do peito em relação aos pés
// armas que a mão arranca (as de empunhar); manopla, marionete e correntes fazem parte do corpo
const TK_DISARMABLE = new Set(['shakujo', 'ice', 'dagger', 'scythe', 'odachi', 'spear', 'bo', 'clockhand', 'bachi', 'magnet']);
const TK_HELD_ST = new Set(['hitstun', 'juggle']);

// ---------- pegar e devolver ----------
// o projétil do oponente mais perto, à frente, que dá para pegar
function tkCatchable(M, F, O) {
  let best = null, bd = Infinity;
  for (const P of M.projectiles) {
    if (P.dead || P.hold || P.owner !== O.slot || !TK_CATCH.has(P.type)) continue;
    const d = (P.x - F.x) * F.face;
    if (d < -20 || d > 340 || Math.abs(P.y - (F.y - 110)) > 170) continue;
    if (d < bd) { bd = d; best = P; }
  }
  return best;
}
// o que a mão está segurando (projétil ou arma), do mais antigo ao mais novo
function tkHeldObj(M, F) { return M.projectiles.find(P => !P.dead && P.hold && P.hold.by === F.slot) || null; }
// devolve o que a mão segura contra o oponente: ×1,5 para o projétil dele; a arma tem o próprio dano
function tkRelease(M, F, O) {
  const P = tkHeldObj(M, F);
  if (!P) return false;
  releaseHold(M, P, F, O, { speed: 1120, mult: P.type === 'telekineticBlade' ? 1 : 1.5 });
  emit(M, 'tkRelease', F, { ptype: P.type, px: P.x, py: P.y });
  return true;
}
// gancho do personagem: todo início de leve, chute ou pesado solta o que a mão segura
function tkOnStart(M, F, O, id) { if (/^(J?[LKH])/.test(id)) tkRelease(M, F, O); }
CHAR_DEFS.telekinetic.onStart = tkOnStart;

// ---------- a pegada ----------
// ponto da mão espectral na pose do quadro f do golpe atual, em relação à âncora de F (x à frente)
function tkHandAt(F, f) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S.puppet || null;
}
// entre f0 e f1 o oponente fica preso na mão, desde que o primeiro acerto do golpe tenha entrado de verdade.
// k: quanto ele anda até a mão por quadro (1 = colado); pendurado pelo peito, sem encostar no chão
function tkGrip(M, F, O, f, f0, f1, k = 0.42) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !TK_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = tkHandAt(F, f);
  if (!p) return false;
  const lim = ARENA.half - ARENA.wallPad;
  const tx = clamp(F.x + F.face * p[0], -lim, lim), ty = Math.min(-2, F.y + p[1] + TK_CHEST);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.anim !== 'tkHeld') playAnim(O, 'tkHeld');
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.telekinetic.poses, tkPoses({
  // toque: o pulso recua e a palma espectral salta à frente
  tkJabW: { hip: [-8, -84], ln: -8, hd: -4, hF: [18, -32], hB: [-12, 8], fF: [24, 0], fB: [-28, 0], pl: 40, pa: -50, aux: 4 },
  tkJab: { hip: [6, -82], ln: 10, hd: -4, hF: [50, -18], hB: [-16, 12], fF: [34, 0], fB: [-30, 0], pl: 92, pa: 6, aux: 4, glow: 0.3 },
  // revés: a mão cruza o peito e o punho espectral volta fechado
  tkJab2W: { hip: [-4, -82], ln: 2, hd: -2, hF: [-8, -22], hB: [18, -8], fF: [28, 0], fB: [-28, 0], pl: 54, pa: 150, aux: 1 },
  tkJab2: { hip: [10, -80], ln: 16, hd: -6, hF: [52, -8], hB: [-20, 16], fF: [44, 0], fB: [-32, 0], pl: 104, pa: -8, aux: 1, glow: 0.4 },
  // punho suspenso: a mão real sobe e o punho espectral vai ao alto; desce esmagando
  tkHammerW: { hip: [-8, -88], ln: -12, hd: -12, hF: [22, -56], hB: [-20, 14], fF: [28, 0], fB: [-34, 0], pl: 126, pa: -84, aux: 1, glow: 0.5 },
  tkHammer: { hip: [12, -64], ln: 28, hd: 6, hF: [50, 4], hB: [-12, 26], fF: [52, 0], fB: [-42, 0], pl: 118, pa: 28, aux: 1, glow: 1 },
  tkHammerEnd: { hip: [8, -68], ln: 22, hd: 8, hF: [46, 14], hB: [-8, 28], fF: [52, 0], fB: [-42, 0], pl: 100, pa: 46, aux: 4, glow: 0.3 },
  // soco de longe: o braço vai para trás, o corpo inteiro empurra e o punho voa até o fim do fio de força
  tkLongW: { hip: [-16, -78], ln: -10, hd: 2, hF: [-16, -26], hB: [10, 6], fF: [34, 0], fB: [-46, 0], pl: 52, pa: 168, aux: 1, glow: 0.5 },
  tkLong: { hip: [22, -70], ln: 24, hd: -8, hF: [58, -14], hB: [-26, 22], fF: [74, 0], fB: [-52, 0], pl: 236, pa: 0, aux: 1, glow: 1 },
  // garra que sobe
  tkClawW: { hip: [-4, -60], ln: 18, hd: 2, hF: [26, 26], hB: [-8, 26], fF: [38, 0], fB: [-38, 0], pl: 72, pa: 66, aux: 2, glow: 0.3 },
  tkClaw1: { hip: [6, -80], ln: 4, hd: -10, hF: [44, -22], hB: [-14, 22], fF: [34, 0], fB: [-30, 0], pl: 104, pa: -30, aux: 2, glow: 0.7 },
  tkClaw2: { hip: [6, -90], ln: -8, hd: -18, hF: [28, -56], hB: [-18, 16], fF: [30, -6], fB: [-20, 0], pl: 146, pa: -82, aux: 2, glow: 1 },
  // chutes do corpo: a mão de trás empurra o ar e a perna sai com força
  tkKickW: { hip: [-6, -86], ln: -6, hd: 0, hF: [38, -18], hB: [-14, 8], fF: [30, -46], fB: [-12, 0] },
  tkKick: { hip: [-8, -86], ln: -24, hd: 10, hF: [36, -24], hB: [-30, 2], fF: [92, -66], fB: [-12, 0], glow: 0.3 },
  tkKickEnd: { hip: [-4, -86], ln: -10, hd: 4, hF: [40, -20], hB: [-16, 8], fF: [40, -36], fB: [-14, 0] },
  // rasteira: agacha, a perna varre e a mão raspa o chão à frente
  tkSweepW: { hip: [-4, -56], ln: 22, hd: 2, hF: [30, 24], hB: [2, 34], fF: [38, 0], fB: [-38, 0], pl: 44, pa: 60, aux: 4 },
  tkSweep: { hip: [4, -46], ln: 32, hd: -8, hF: [50, 30], hB: [-4, 36], fF: [92, -4], fB: [-28, 0], pl: 66, pa: 18, aux: 4, glow: 0.5 },
  // no ar
  tkAirTouchW: { hip: [0, -88], ln: -6, hd: 0, hF: [16, -26], hB: [-16, 12], fF: [18, -30], fB: [-18, -18], pl: 40, pa: -30, aux: 4 },
  tkAirTouch: { hip: [0, -88], ln: 10, hd: 0, hF: [52, 0], hB: [-18, 12], fF: [20, -28], fB: [-20, -14], pl: 84, pa: 22, aux: 4, glow: 0.3 },
  tkAirKickW: { hip: [0, -88], ln: 6, hd: 2, hF: [26, -14], hB: [-18, 6], fF: [20, -52], fB: [-16, -18] },
  tkAirKick: { hip: [0, -88], ln: -22, hd: 12, hF: [18, -20], hB: [-26, 4], fF: [92, -36], fB: [-22, -20], glow: 0.3 },
  tkAirHamW: { hip: [0, -88], ln: -14, hd: -8, hF: [22, -54], hB: [-20, 8], fF: [14, -30], fB: [-16, -14], pl: 112, pa: -96, aux: 1, glow: 0.5 },
  tkAirHam: { hip: [0, -86], ln: 24, hd: 8, hF: [46, 18], hB: [-16, 14], fF: [20, -40], fB: [-24, -8], pl: 124, pa: 56, aux: 1, glow: 1 },
}));

MOVES.telekinetic = {
  // toque da mão: a palma espectral estala a distância
  L1: {
    name: 'Toque Distante', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'tkJabW', 'o'], [5, { p: 'tkJab', gh: 0.4 }, 'snap'], [8, 'tkJab'], [13, { p: 'tkJab', pl: 60, pa: -10, aux: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [6, 0]],
    hits: [{ f: 5, n: 3, seg: TK_REACH, pad: 20, dmg: 36, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'tele', sfx: 'tele' }],
    ev: [[5, 'tkTouch']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // revés: o punho espectral volta fechado
  L2: {
    name: 'Revés Telecinético', s: 6, a: 3, r: 13,
    anim: [[0, 'tkJab'], [3, 'tkJab2W', 'o'], [6, { p: 'tkJab2', gh: 0.6 }, 'snap'], [9, 'tkJab2'], [15, { p: 'tkJab2', pl: 62, aux: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 210], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TK_REACH, pad: 22, dmg: 40, stun: 20, bstun: 12, kb: [210, 0], stop: 5, h: 'mid', fx: 'tele', sfx: 'tele' }],
    ev: [[6, 'tkTouch']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // punho suspenso: sobe devagar e desce esmagando na frente dele
  H: {
    name: 'Punho Suspenso', s: 13, a: 4, r: 20,
    anim: [[0, 'ready'], [7, 'tkHammerW', 'o'], [13, { p: 'tkHammer', gh: 0.7 }, 'snap'], [17, 'tkHammer'], [26, 'tkHammerEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, 170], [15, 0]],
    hits: [{ f: 13, n: 4, seg: TK_REACH, pad: 26, dmg: 80, stun: 25, bstun: 16, kb: [380, 0], stop: 7, h: 'mid', fx: 'teleBig', sfx: 'teleHit', big: 1, g: 34 }],
    ev: [[4, 'tkGather'], [13, 'tkSlamDust']],
    cancel: ['S', 'X'], cw: [13, 27],
  },
  // soco de longe: atravessa o palco e arremessa até a parede
  HF: {
    name: 'Soco de Longe', s: 15, a: 4, r: 22,
    anim: [[0, 'ready'], [9, 'tkLongW', 'o'], [15, { p: 'tkLong', gh: 1 }, 'snap'], [19, 'tkLong'], [28, { p: 'tkLong', pl: 110, aux: 0, gh: 0 }, 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [11, 280], [17, 60], [21, 0]],
    hits: [{ f: 15, n: 4, seg: TK_REACH, pad: 26, dmg: 78, stun: 26, bstun: 16, kb: [860, -140], wb: true, stop: 8, h: 'mid', fx: 'teleBig', sfx: 'teleHit', big: 1, g: 30 }],
    ev: [[9, 'tkGather'], [15, 'tkShove']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  // ascensão: a garra sobe pela frente dele e levanta quem estiver ali
  HU: {
    name: 'Garra Ascendente', s: 9, a: 4, r: 20,
    anim: [[0, 'ready'], [5, 'tkClawW', 'o'], [9, { p: 'tkClaw1', gh: 0.7 }, 'snap'], [12, { p: 'tkClaw2', gh: 0.7 }], [18, { p: 'tkClaw2', gh: 0.2 }], [33, 'ready', 'sine']],
    vel: [[0, 0], [5, 150], [10, 0]],
    jc: true,
    hits: [{ f: 9, n: 4, seg: TK_REACH, pad: 30, dmg: 66, stun: 30, bstun: 14, kb: [90, -1160], akb: [90, -1000], stop: 7, h: 'mid', fx: 'teleLift', sfx: 'teleLift', big: 1 }],
    cancel: ['S', 'X'], cw: [9, 26],
  },
  // chute empurrado: a perna sai com a força do corpo inteiro
  K: {
    name: 'Chute Empurrado', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'tkKickW', 'o'], [7, { p: 'tkKick', gh: 0.4 }, 'snap'], [11, 'tkKick'], [17, 'tkKickEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 0]],
    hits: [{ f: 7, n: 4, seg: TK_SHIN, pad: 22, dmg: 58, stun: 20, bstun: 13, kb: [300, 0], stop: 6, h: 'mid', fx: 'teleKick', sfx: 'K' }],
    ev: [[7, 'tkKickWave']],
    cancel: ['L1', 'HF', 'S', 'X'], cw: [7, 19],
  },
  // rasteira: a perna varre e a mão raspa o chão; o oponente sobe um palmo e a mão ainda o alcança
  KD: {
    name: 'Rasteira Invisível', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'tkSweepW', 'o'], [8, { p: 'tkSweep', gh: 0.6 }, 'snap'], [13, { p: 'tkSweep', gh: 0.2 }], [22, { p: 'tkSweepW', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 8, n: 5, seg: [['hip', 'kF', 'fF'], TK_FAR], pad: 20, dmg: 56, stun: 26, bstun: 12, kb: [130, 0], kd: true, stop: 6, h: 'low', fx: 'teleKick', sfx: 'K' }],
    ev: [[8, 'tkDust']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  // toque no ar: a palma espectral varre à frente e para baixo
  JL: {
    name: 'Toque no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'tkFallAir'], [3, 'tkAirTouchW', 'o'], [5, { p: 'tkAirTouch', gh: 0.5 }, 'snap'], [9, 'tkAirTouch'], [20, 'tkFallAir', 'sine']],
    hits: [{ f: 5, n: 4, seg: TK_REACH, pad: 22, dmg: 34, stun: 18, kb: [150, -80], akb: [150, -120], stop: 4, h: 'high', fx: 'tele', sfx: 'tele' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  // chute no ar, empurrado pela mão de trás
  JK: {
    name: 'Chute no Ar', s: 6, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'tkFallAir'], [3, 'tkAirKickW', 'o'], [6, { p: 'tkAirKick', gh: 0.5 }, 'snap'], [11, 'tkAirKick'], [23, 'tkFallAir', 'sine']],
    hits: [{ f: 6, n: 5, seg: TK_LEG, pad: 20, dmg: 50, stun: 20, kb: [240, -100], akb: [240, -160], stop: 5, h: 'high', fx: 'teleKick', sfx: 'K' }],
    cancel: ['JH', 'JS', 'JSD'], cw: [6, 18],
  },
  // punho aéreo: o punho sobe atrás da cabeça e desce em diagonal
  JH: {
    name: 'Punho Cadente', s: 9, a: 5, r: 15, air: true, landLag: 8,
    anim: [[0, 'tkFallAir'], [5, 'tkAirHamW', 'o'], [9, { p: 'tkAirHam', gh: 0.7 }, 'snap'], [14, 'tkAirHam'], [29, 'tkFallAir', 'sine']],
    hits: [{ f: 9, n: 5, seg: TK_REACH, pad: 26, dmg: 74, stun: 24, kb: [240, 260], akb: [220, 520], stop: 7, h: 'high', fx: 'teleBig', sfx: 'teleHit', big: 1 }],
    ev: [[4, 'tkGather']],
    cancel: ['JS', 'JSD'], cw: [9, 22],
  },
};

// IA: de perto emenda toques e chutes; à média distância usa o soco de longe e o empurrão; de longe, a
// mão fantasma e o peso; usa a pinça como resposta e o desarme quando tem chance
AI_DATA.telekinetic = {
  plan: 'poke', range: 170, keep: 260,
  poke: ['L1', 'LF', 'K', 'L1', 'KD', 'HF'], far: ['HF', 'SD', 'SN'], mid: ['HF', 'SF', 'SD', 'SB'], approach: ['SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU'], counter: 'SN', wall: 'SD',
  // a Pinça é a resposta dele ao que voa na sua direção (só ao que a mão consegue prender)
  reflect: 'SN', reflectK: 0.7, reflectIf: P => TK_CATCH.has(P.type),
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'SF'], ['K', 'SF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['KD', 'KD2', 'KCD'], ['LB', 'LB2', 'LCB'], ['KU', 'KU2', 'KCU'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
