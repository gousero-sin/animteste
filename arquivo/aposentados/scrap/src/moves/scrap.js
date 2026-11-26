// Golpes da Sucateira (dados) — base: as batidas do ímã (cutucada, revés, marreta, aríete, alavanca) e as botas
// de ponta de aço. Os outros golpes ficam em scrap-special.js (especiais, supremo e sucata), scrap-plus.js
// (direções, aéreos, combo parado) e scrap-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — POLARIDADE. F.scPol: +1 ATRAI, −1 REPELE. Cada golpe que acerta MAGNETIZA o oponente
// (O.scMag, 0 a 3 cargas, O.scMagT quadros). Com carga, o CAMPO (onTick) move o oponente devagar para perto ou
// para longe dela enquanto ele está livre; quem usa arma de metal sente mais. INVERTER OS POLOS (SN) troca a
// polaridade e consome as cargas: indo para ATRAI é o PUXÃO (traz até SC_PULL_TO, abre combo); indo para REPELE
// é o REPELÃO (arremessa com quique na parede). A SUCATA do palco obedece à inversão (ver scrap-special.js).
//
// A PEGADA. Nos combos fluidos o oponente GRUDA na cabeça do ímã: scGrip o mantém preso no ponto `tip` da pose
// daquele quadro (a mesma pose das hitboxes), então para onde o ímã vai, ele vai. Tudo é estado da simulação.
'use strict';

const SC_MAG_MAX = 3;
const SC_MAG_T = 300;                         // quadros que a carga dura (5 s)
const SC_FIELD = [0, 110, 190, 280];          // força do campo por carga (u/s)
const SC_FIELD_R = 600;                       // além desta distância o campo some
const SC_FIELD_NEAR = 74;                     // o ATRAI não cola os corpos
const SC_METAL_K = 1.3;                       // quem empunha metal sente mais o campo
const SC_PULL_TO = 90;                        // onde o Puxão deixa o oponente
const SC_PULL_T = 11;                         // quadros que o Puxão leva para trazer o corpo
const SC_PULL_DMG = 12, SC_BLAST_DMG = 16;    // dano por carga da inversão
const SC_LINE = ['sh', 'eF', 'hF', 'tip'];    // do ombro à cabeça do ímã (acerta mesmo colado)
const SC_HEAD = ['mid', 'tip'];               // a metade de cima do cabo e a cabeça
const SC_TIP = ['tip'];
const SC_LEG = ['hip', 'kF', 'fF'];
const SC_SHIN = ['kF', 'fF'];
const SC_HEEL = ['hip', 'kB', 'fB'];
const SC_HELD_ST = new Set(['hitstun', 'juggle']);
const SC_FREE_ST = new Set(['idle', 'walk', 'run', 'air', 'block', 'blockstun', 'land', 'brake', 'prejump', 'dash', 'backdash']);
const SC_NO_DISPLACE_ST = new Set(['down', 'getup', 'tech', 'ko', 'koDown', 'cineVictim', 'cine', 'intro', 'victory', 'timeLose', 'grabbed']);
// arma de metal: a mesma lista do desarme, mais as correntes do carcereiro
const SC_METAL = new Set(['shakujo', 'ice', 'dagger', 'scythe', 'odachi', 'spear', 'clockhand', 'chains', 'gauntlet', 'magnet']);

const scLim = () => ARENA.half - ARENA.wallPad;
const scPol = F => (F.scPol === undefined ? 1 : F.scPol);
const scIsMetal = O => SC_METAL.has(charOf(O).rig.weapon);

// ---------- carga ----------
function scAddMag(M, F, O, n) {
  const q0 = O.scMag || 0, q = Math.min(SC_MAG_MAX, q0 + n);
  O.scMag = q; O.scMagT = SC_MAG_T;
  if (q !== q0) emit(M, 'scMag', F, { target: O.slot, q, px: O.x, py: O.y - 120 });
}

// o golpe entrou: a primeira pancada de cada golpe magnetiza (`mag` no acerto troca a quantidade; 0 não soma).
// Pesados que têm `drop` soltam uma peça de sucata no ponto do impacto.
function scOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit' || h.noMag) return;
  if (h.drop && !P) scDropPiece(M, A, D, p);
  const n = h.mag !== undefined ? h.mag : 1;
  if (!n) return;
  if (P) { scAddMag(M, A, D, 1); return; }
  if (h.mag !== undefined || A.scMagAt !== A.mvAt) { A.scMagAt = A.mvAt; scAddMag(M, A, D, n); }
}

// golpes com variação por polo: `repel` no acerto vale enquanto ela está em REPELE (cópia, nunca muta o dado)
function scModHit(M, A, D, h) {
  if (h.repel && scPol(A) < 0) return Object.assign({}, h, h.repel);
  return h;
}

// ---------- o campo ----------
function scFieldStep(M, F, O) {
  if (O.scPullT > 0) {
    O.scPullT--;
    if (SC_HELD_ST.has(O.st) || O.st === 'blockstun') {
      const side = sgn(O.x - F.x) || F.face, lim = scLim();
      O.x = clamp(lerp(O.x, F.x + side * SC_PULL_TO, 0.3), -lim, lim);
      O.vx = 0;
      if (O.stunT < O.sf + 6) O.stunT = O.sf + 6;
    }
  }
  if (O.scMag > 0 && --O.scMagT <= 0) { O.scMag = 0; emit(M, 'scMagEnd', F, { target: O.slot }); }
  if (!(O.scMag > 0) || M.phase !== 'fight' || M.cine || !SC_FREE_ST.has(O.st)) return;
  if (F.st === 'attack' && F.connected) return;
  if (F.hp <= 0 || O.hp <= 0) return;
  const d = Math.abs(O.x - F.x);
  if (d > SC_FIELD_R) return;
  const side = sgn(F.x - O.x) || 1, pol = scPol(F);
  if (pol > 0 && d <= SC_FIELD_NEAR) return;
  // a força cai um pouco com a distância; o metal sente mais
  const k = (1 - 0.35 * d / SC_FIELD_R) * (scIsMetal(O) ? SC_METAL_K : 1);
  const lim = scLim();
  O.x = clamp(O.x + side * pol * SC_FIELD[O.scMag] * k * DT, -lim, lim);
}

function scOnTick(M, F, O) {
  if (F.scPol === undefined) F.scPol = 1;
  scFieldStep(M, F, O);
}

// ---------- a inversão ----------
// troca a polaridade, comanda a sucata e, se o alvo tem carga, consome tudo: puxão ou repelão. Devolve o novo polo
function scFlip(M, F, O) {
  const to = -scPol(F);
  F.scPol = to;
  const q = O.scMag || 0, targeted = q > 0 && !isInvulnerable(O) && !SC_NO_DISPLACE_ST.has(O.st);
  emit(M, 'scFlip', F, { to, q: targeted ? q : 0, target: O.slot, px: F.x, py: F.y - 110 });
  scCommandScrap(M, F, O, to, targeted);
  if (targeted) {
    O.scMag = 0; O.scMagT = 0;
    if (to > 0) scYank(M, F, O, q); else scBlast(M, F, O, q);
  }
  return to;
}

// Puxão: dano por carga, atordoa e traz o alvo até a frente dela (bloqueado, o deslocamento acontece igual)
function scYank(M, F, O, q) {
  const hit = Object.assign({}, HIT_DEFAULTS, {
    idx: 20, dmg: SC_PULL_DMG * q, stun: 30 + q * 3, bstun: 18, kb: [0, 0], akb: [0, -300], stop: 5 + q, h: 'mid', g: 8 * q, fx: 'scPull', sfx: 'scPull', big: q >= 3 ? 1 : 0, noMag: true,
  });
  const r = applyContact(M, F, O, hit, [O.x, O.y - 100], null);
  // o puxão é o campo arrastando o corpo (acertado ou bloqueando): dura SC_PULL_T quadros, em scFieldStep
  if (r === 'hit' || r === 'block') { O.scPullT = SC_PULL_T; O.vx = 0; }
  emit(M, 'scYankFx', F, { target: O.slot, q, px: O.x, py: O.y - 100 });
}

// Repelão: arremessa com quique na parede; bloqueado, ainda escorrega para longe
function scBlast(M, F, O, q) {
  const hit = Object.assign({}, HIT_DEFAULTS, {
    idx: 21, dmg: SC_BLAST_DMG * q, stun: 30, bstun: 16, kb: [760 + 200 * q, -380], akb: [760 + 200 * q, -400], wb: true, stop: 6 + q * 2, h: 'mid', g: 14 * q, fx: q >= 2 ? 'scRepelBig' : 'scRepel', sfx: 'scRepel', big: q >= 3 ? 2 : 1, noMag: true,
  });
  const dir = sgn(O.x - F.x) || F.face;
  const r = applyContact(M, F, O, hit, [O.x, O.y - 100], null);
  if (r === 'block') O.vx = dir * (420 + 150 * q);
  emit(M, 'scBlastFx', F, { target: O.slot, q, px: O.x, py: O.y - 100 });
}

// ---------- a pegada ----------
// ponto da cabeça do ímã na pose do quadro f do golpe atual, em relação à âncora de F (x à frente)
function scTipAt(F, f) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S.tip || null;
}
const SC_CHEST = 100;   // o ímã segura pelo peito: altura do peito em relação aos pés

function scPin(M, F, O, tx, ty, k) {
  const lim = scLim();
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(tx, -lim, lim), k); O.y = lerp(O.y, Math.min(-2, ty), k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.anim !== 'scStuck') playAnim(O, 'scStuck');
}
// entre f0 e f1 o oponente fica grudado no ímã, desde que o primeiro acerto do golpe tenha entrado de verdade
function scGrip(M, F, O, f, f0, f1, k = 0.46) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !SC_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = scTipAt(F, f);
  if (!p) return false;
  scPin(M, F, O, F.x + F.face * p[0], F.y + p[1] + SC_CHEST, k);
  if (f === f1) O.noPush = 0;
  return true;
}
// o campo prende o oponente num ponto fixo à frente dela (para os chutes, que não usam a cabeça do ímã)
function scHold(M, F, O, f, f0, f1, dx, y, k = 0.42) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !SC_HELD_ST.has(O.st) || O.hp <= 0) return false;
  scPin(M, F, O, F.x + F.face * dx, F.y + y, k);
  if (f === f1) O.noPush = 0;
  return true;
}

Object.assign(CHAR_DEFS.scrap, { onTick: scOnTick, onContact: scOnContact, modHit: scModHit });

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.scrap.poses, scPoses({
  // cutucada: tira o ímã do ombro e empurra a cabeça reta à frente
  scJabW: { hip: [-8, -80], ln: -6, hd: 0, hF: [10, -18], hB: [-10, 18], fF: [26, 0], fB: [-32, 0], sa: 172, sg: 72 },
  scJab: { hip: [10, -76], ln: 14, hd: -4, hF: [58, -14], hB: [-18, 14], fF: [42, 0], fB: [-34, 0], sa: -2, sg: 92, glow: 0.3 },
  scJabEnd: { hip: [4, -78], ln: 8, hd: -2, hF: [46, -6], hB: [-14, 18], fF: [36, 0], fB: [-32, 0], sa: 16, sg: 88 },
  // revés: arma alto e desce em diagonal
  scSwingW: { hip: [-6, -82], ln: -8, hd: -4, hF: [18, -48], hB: [-12, 10], fF: [28, 0], fB: [-32, 0], sa: -112, sg: 78 },
  scSwing: { hip: [14, -70], ln: 22, hd: -4, hF: [56, 2], hB: [-20, 18], fF: [50, 0], fB: [-38, 0], sa: 26, sg: 78, glow: 0.4 },
  // marreta: as duas mãos erguem o ímã e ele cai com o corpo inteiro
  scSlamW: { hip: [-8, -86], ln: -14, hd: -10, hF: [4, -58], fF: [32, 0], fB: [-36, 0], sa: -118, sg: 66, sb: 24, sbw: 1 },
  scSlamTop: { hip: [-10, -90], ln: -22, hd: -14, hF: [-12, -58], fF: [30, 0], fB: [-34, 0], sa: -138, sg: 66, sb: 24, sbw: 1, glow: 1 },
  scSlam: { hip: [16, -58], ln: 32, hd: 4, hF: [52, 14], fF: [58, 0], fB: [-44, 0], sa: 30, sg: 66, sb: 24, sbw: 1, glow: 1 },
  // aríete: as duas mãos e o corpo atrás, como quem arromba um portão
  scRamW: { hip: [-20, -72], ln: -10, hd: 2, hF: [-4, -6], fF: [36, 0], fB: [-50, 0], sa: 2, sg: 64, sb: 20, sbw: 1, glow: 0.6 },
  scRam: { hip: [26, -68], ln: 24, hd: -8, hF: [58, -8], fF: [78, 0], fB: [-50, 0], sa: 0, sg: 64, sb: 20, sbw: 1, glow: 1 },
  // alavanca: a cabeça sai rente ao chão e sobe levando o oponente
  scLeverW: { hip: [-4, -56], ln: 22, hd: 2, hF: [34, 30], hB: [-8, 24], fF: [40, 0], fB: [-40, 0], sa: 82, sg: 72, glow: 0.3 },
  scLever1: { hip: [8, -74], ln: 10, hd: -8, hF: [52, -6], hB: [-14, 18], fF: [42, 0], fB: [-34, 0], sa: -18, sg: 72, glow: 0.7 },
  scLever2: { hip: [4, -90], ln: -8, hd: -18, hF: [34, -52], hB: [-16, 14], fF: [34, -4], fB: [-26, 0], sa: -72, sg: 72, glow: 1 },
  // bota de aço: chute reto, o ímã fica no ombro
  scKickW: { hip: [-6, -84], ln: -6, hd: 0, hF: [28, -6], hB: [-14, 12], fF: [30, -46], fB: [-14, 0] },
  scKick: { hip: [-8, -84], ln: -24, hd: 10, hF: [30, -12], hB: [-30, 2], fF: [92, -62], fB: [-14, 0], glow: 0.2 },
  scKickEnd: { hip: [-4, -84], ln: -10, hd: 4, hF: [30, -8], hB: [-16, 8], fF: [40, -34], fB: [-14, 0] },
  // rasteira: agacha, o cabo finca de apoio e a bota varre
  scSweepW: { hip: [-4, -54], ln: 24, hd: 2, hF: [28, 18], hB: [2, 34], fF: [38, 0], fB: [-38, 0], sa: 84, sg: 100 },
  scSweep: { hip: [4, -44], ln: 34, hd: -6, hF: [36, 26], hB: [-4, 36], fF: [94, -4], fB: [-30, 0], sa: 82, sg: 100, glow: 0.2 },
  // no ar
  scAirJabW: { hip: [0, -88], ln: -8, hd: 0, hF: [12, -26], hB: [-16, 12], fF: [18, -30], fB: [-18, -18], sa: 170, sg: 72 },
  scAirJab: { hip: [0, -88], ln: 12, hd: 0, hF: [54, 2], hB: [-18, 12], fF: [20, -28], fB: [-20, -14], sa: 18, sg: 88, glow: 0.3 },
  scAirKickW: { hip: [0, -88], ln: 6, hd: 2, hF: [24, -8], hB: [-18, 6], fF: [20, -52], fB: [-16, -18] },
  scAirKick: { hip: [0, -88], ln: -22, hd: 12, hF: [20, -18], hB: [-26, 4], fF: [92, -36], fB: [-22, -20], glow: 0.2 },
  scAirHamW: { hip: [0, -88], ln: -16, hd: -8, hF: [-6, -56], fF: [14, -30], fB: [-16, -14], sa: -128, sg: 66, sb: 24, sbw: 1, glow: 0.6 },
  scAirHam: { hip: [0, -86], ln: 26, hd: 8, hF: [50, 18], fF: [20, -40], fB: [-24, -8], sa: 44, sg: 66, sb: 24, sbw: 1, glow: 1 },
}));

MOVES.scrap = {
  // cutucada: o polo vai reto e volta
  L1: {
    name: 'Cutucada de Polo', s: 5, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'scJabW', 'o'], [5, { p: 'scJab', gh: 0.4 }, 'snap'], [8, 'scJab'], [13, { p: 'scJabEnd', gh: 0 }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [6, 0]],
    hits: [{ f: 5, n: 3, seg: SC_LINE, pad: 15, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'scHit', sfx: 'scClang' }],
    ev: [[3, 'scWhoosh']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  // revés: do alto para a frente
  L2: {
    name: 'Revés de Ferro', s: 6, a: 3, r: 14,
    anim: [[0, 'scJab'], [3, { p: 'scSwingW', gh: 0.2 }, 'o'], [6, { p: 'scSwing', gh: 0.7 }, 'snap'], [9, 'scSwing'], [15, { p: 'scJabEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SC_LINE, pad: 17, dmg: 40, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'scHit', sfx: 'scClang' }],
    ev: [[3, 'scWhoosh']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [6, 17],
  },
  // marreta: sobe nas duas mãos e cai com o corpo (segure para carregar: carregada quebra a guarda). Solta sucata
  H: {
    name: 'Marreta Magnética', s: 18, a: 4, r: 25,
    anim: [[0, 'ready'], [8, { p: 'scSlamW', gh: 0.2 }, 'o'], [13, { p: 'scSlamTop', glow: 1 }], [18, { p: 'scSlam', gh: 1 }, 'snap'], [22, 'scSlam'], [32, { p: 'scSlam', hip: [12, -62], sa: 42, glow: 0.2 }], [47, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [18, 220], [21, 0]],
    charge: { at: 13, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 18, n: 4, seg: SC_LINE, pad: 22, dmg: 100, stun: 26, bstun: 18, kb: [360, 0], stop: 9, h: 'high', fx: 'scHitBig', sfx: 'scAnvil', g: 42, big: 1, chip: 4, drop: true,
      ch: { dmg: 132, gbreak: true, kb: [620, -520], stop: 13, g: 100, big: 2, fx: 'scHitHuge', drop: true, mag: 2 },
    }],
    ev: [[8, 'scWhoosh'], [18, 'scSlamFx']],
    cancel: ['S', 'X'], cw: [18, 34],
  },
  // aríete: um passo longo com as duas mãos; quica na parede. Solta sucata
  HF: {
    name: 'Aríete de Ferro', s: 15, a: 5, r: 24,
    anim: [[0, 'ready'], [8, { p: 'scRamW', gh: 0.2 }, 'o'], [12, { p: 'scRamW', hip: [-24, -70] }], [15, { p: 'scRam', gh: 1 }, 'snap'], [20, 'scRam'], [28, { p: 'scJabEnd', gh: 0.2 }, 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 720], [19, 340], [23, 0]],
    hits: [{ f: 15, n: 5, seg: SC_LINE, pad: 20, dmg: 88, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'scHitBig', sfx: 'scAnvil', big: 1, chip: 4, g: 30, drop: true }],
    ev: [[8, 'scWhoosh'], [13, 'scDust']],
    cancel: ['S', 'X'], cw: [15, 32],
  },
  // alavanca: a cabeça sai do chão e sobe levando o oponente (pule para perseguir)
  HU: {
    name: 'Alavanca', s: 10, a: 6, r: 23,
    anim: [[0, 'ready'], [5, { p: 'scLeverW', gh: 0.2 }, 'o'], [10, { p: 'scLever1', gh: 0.9 }, 'snap'], [13, { p: 'scLever2', gh: 0.8 }], [16, { p: 'scLever2', sa: -92, gh: 0.3 }], [27, { p: 'scFall', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    hits: [{ f: 10, n: 6, seg: SC_LINE, pad: 20, dmg: 68, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'scHitBig', sfx: 'scAnvil', big: 1, jp: 0, chip: 3 }],
    ev: [[5, 'scWhoosh'], [10, 'scSparkFloor']],
    jc: true, cancel: ['S', 'X'], cw: [10, 28],
  },
  // bota de aço: chute reto, a biqueira brilha
  K: {
    name: 'Bota de Aço', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'scKickW', 'o'], [7, { p: 'scKick', gh: 0.5 }, 'snap'], [11, 'scKick'], [17, 'scKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [8, 0]],
    hits: [{ f: 7, n: 4, seg: SC_SHIN, pad: 22, dmg: 54, stun: 18, bstun: 13, kb: [320, 0], stop: 6, h: 'mid', fx: 'scKick', sfx: 'scBoot' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // rasteira: o cabo vira apoio e a bota varre
  KD: {
    name: 'Rasteira de Bota', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'scSweepW', 'o'], [9, { p: 'scSweep', gh: 0.6 }, 'snap'], [14, 'scSweep'], [23, 'scSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: SC_SHIN, pad: 20, dmg: 54, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'scKick', sfx: 'scBoot' }],
    ev: [[5, 'scDust']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // no ar: cutucada que desce
  JL: {
    name: 'Polo no Ar', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'scFall'], [3, 'scAirJabW', 'o'], [5, { p: 'scAirJab', gh: 0.5 }, 'snap'], [9, 'scAirJab'], [21, 'scFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SC_LINE, pad: 18, dmg: 36, stun: 18, kb: [150, -80], akb: [150, -120], stop: 4, h: 'high', fx: 'scHit', sfx: 'scClang' }],
    cancel: ['JK', 'JH', 'JS', 'JSD'], cw: [5, 16],
  },
  // bota no ar
  JK: {
    name: 'Biqueira no Ar', s: 6, a: 5, r: 13, air: true, landLag: 6,
    anim: [[0, 'scFall'], [3, 'scAirKickW', 'o'], [6, { p: 'scAirKick', gh: 0.5 }, 'snap'], [11, 'scAirKick'], [24, 'scFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: SC_LEG, pad: 20, dmg: 50, stun: 20, kb: [240, -100], akb: [240, -160], stop: 5, h: 'high', fx: 'scKick', sfx: 'scBoot' }],
    cancel: ['JH', 'JS', 'JSD'], cw: [6, 18],
  },
  // marretada aérea nas duas mãos
  JH: {
    name: 'Marreta no Ar', s: 10, a: 5, r: 16, air: true, landLag: 9,
    anim: [[0, 'scFall'], [6, 'scAirHamW', 'o'], [10, { p: 'scAirHam', gh: 0.8 }, 'snap'], [15, 'scAirHam'], [31, 'scFall', 'sine']],
    hits: [{ f: 10, n: 5, seg: SC_LINE, pad: 22, dmg: 76, stun: 24, kb: [240, 260], akb: [220, 520], stop: 7, h: 'high', fx: 'scHitBig', sfx: 'scAnvil', big: 1 }],
    ev: [[5, 'scWhoosh']],
    cancel: ['JS', 'JSD'], cw: [10, 23],
  },
};

// IA: de perto emenda o ímã e as botas; magnetiza e inverte. O aiHook usa a mecânica: inverte com carga ≥ 2 ou
// com sucata para puxar, espalha sucata de longe, atira a órbita, e abre um combo logo depois do Puxão
AI_DATA.scrap = {
  plan: 'poke', range: 180, keep: 280,
  poke: ['L1', 'LF', 'K', 'L1', 'KD', 'HF'], far: ['SD', 'SF'], mid: ['HF', 'SF', 'SD'], approach: ['SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU'], wall: 'SD',
  reflect: 'SB', reflectK: 0.5,
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'SF'], ['K', 'SF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['KD', 'KD2', 'KCD'], ['LB', 'LB2', 'LCB'], ['KU', 'KU2', 'KCU'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook(AI, M, F, O, dist) {
    const cfg = AI.cfg, C = charOf(F), R = () => aiRand(AI);
    const q = O.scMag || 0, pol = scPol(F), pieces = scPieces(M, F);
    const ground = pieces.filter(P => P.sc === 'ground').length, orbit = pieces.filter(P => P.sc === 'orbit').length;
    // o alvo magnetizado passou do ponto: inverter
    if (!(F.cd.SN > 0) && q >= 2 && R() < 0.05 + cfg.aggr * 0.05) return aiPress(AI, F, 'SN');
    // puxar a sucata do chão quando dá para acertar (ou para encher a órbita)
    if (!(F.cd.SN > 0) && ground >= 2 && pol < 0 && R() < 0.05) return aiPress(AI, F, 'SN');
    if (!(F.cd.SN > 0) && orbit >= 2 && pol > 0 && dist > 240 && R() < 0.02) return aiPress(AI, F, 'SN');
    // com órbita, atira de longe
    if (orbit >= 1 && dist > 240 && R() < cfg.zone * 0.06) return aiPress(AI, F, 'SF');
    // sem sucata, espalha de longe
    if (ground + orbit === 0 && dist > 260 && R() < cfg.zone * 0.035) return aiPress(AI, F, 'SD');
    void C;
    return undefined;
  },
};
