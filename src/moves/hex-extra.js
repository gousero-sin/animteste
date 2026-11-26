// Feiticeira do Caos — o que os dados fazem na mesa (o resultado do lance de Jogar os Dados). Cada par é uma
// ferramenta de outro tipo, com valor parecido; nenhum é "o mais forte". O resultado NÃO conta no Rubro (os projéteis
// daqui não levam fcxAt).
//   sem dupla quente nem Sete   Lance Simples    os dois dados batem (8 + 4 × face cada; em hex-special.js)
//   soma 7                      Sete da Sorte    sete fagulhas caçam em linha (7 × 7); os dados voltam em 20
//   1·1                         Olho de Cobra    olho negro no chão, batida leve (20 + 20); ela ganha o Azar
//   2·2                         Par de Duques    quatro dadinhos ricocheteiam no chão e na parede (4 × 18)
//   3·3                         Par de Ternos    gaiola de fios que prende (20 + 20 + 24, stun 50)
//   4·4                         Par de Quadras   dois blocos caem de cima; o segundo quica no chão (30 + 40)
//   5·5                         Par de Quinas    dez pintas viram agulhas: oito acertos de 9; a última leva à parede
//   6·6                         Par de Senas     o dado gigante rola por cima dele duas vezes (24 + 30); +20 de barra
'use strict';

const FCX_SPARK_N = 7, FCX_DEUCE_N = 4, FCX_NEEDLE_N = 8;

// põe o resultado na mesa: `x` é onde o Negro parou
function fcxResult(M, F, O, kind, x) {
  const lim = fcxLim(), near = (dx, r) => clamp(Math.abs(O.x - dx) < r ? O.x : dx, -lim, lim);
  emit(M, 'fcxTable', F, { kind, px: x, target: O.slot, name: FCX_LANCE_NAME[kind] });
  if (kind === 'seven') { for (let k = 0; k < FCX_SPARK_N; k++) spawnProjectile(M, F, O, 'fcxSpark', { k, x }); return; }
  if (kind === 'snake') { spawnProjectile(M, F, O, 'fcxSnake', { x: near(x, 260) }); return; }
  if (kind === 'deuce') { for (let k = 0; k < FCX_DEUCE_N; k++) spawnProjectile(M, F, O, 'fcxDeuce', { k, x }); return; }
  if (kind === 'cage') { spawnProjectile(M, F, O, 'fcxCage', { x: near(x, 320) }); return; }
  if (kind === 'block') { for (let k = 0; k < 2; k++) spawnProjectile(M, F, O, 'fcxBlock', { k, x: near(x, 360) }); return; }
  if (kind === 'needle') { spawnProjectile(M, F, O, 'fcxNeedles', { x }); return; }
  if (kind === 'big') { F.meter = Math.min(100, F.meter + 20); spawnProjectile(M, F, O, 'fcxBigDie', { x }); }
}
const fcxFoeOf = (M, P) => M.fighters[1 - P.owner];

// Sete da Sorte: sete fagulhas que saem em fila e caçam o rival
PROJ.fcxSpark = {
  life: 80, hits: 1, w: 26, h: 26, noReflect: true, noClash: true,
  hit: { dmg: 7, noScale: true, stun: 14, bstun: 6, kb: [80, 0], akb: [80, -260], stop: 2, h: 'mid', fx: 'fcxSpark', sfx: 'fcxSeven' },
  init(M, P, F, O, o) {
    P.k = o.k; P.delay = 4 + o.k * 4; P.face = F.face;
    P.x = o.x; P.y = -40 - (o.k % 3) * 18; P.vx = F.face * 300; P.vy = -380 + o.k * 40;
  },
  active(P) { return P.t > P.delay; },
  step(M, P) {
    if (P.t <= P.delay) { P.y = Math.min(P.y, -30) - 1; return; }
    const O = fcxFoeOf(M, P), tx = O.x, ty = O.y - 100, dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1;
    P.vx = lerp(P.vx, dx / d * 980, 0.16); P.vy = lerp(P.vy, dy / d * 980, 0.16);
    P.x += P.vx * DT; P.y = Math.min(-8, P.y + P.vy * DT);
  },
};
// Olho de Cobra: o olho negro abre no chão sob o rival e bate duas vezes
PROJ.fcxSnake = {
  life: 44, hits: 2, rehit: 14, noReflect: true, noClash: true,
  hit: { dmg: 20, noScale: true, stun: 22, bstun: 12, kb: [120, -260], akb: [100, -360], stop: 5, h: 'low', fx: 'fcxSnake', sfx: 'fcxJinx' },
  init(M, P, F, O, o) { P.x = o.x; P.y = -30; P.face = sgn(O.x - F.x) || F.face; P.vx = P.face; },
  active(P) { return P.t >= 10; },
  box(P) { return [P.x - 80, -70, 160, 70]; },
};
// Par de Duques: quatro dadinhos que quicam no chão e na parede, puxando para o rival
PROJ.fcxDeuce = {
  life: 84, hits: 1, w: 24, h: 24, noReflect: true, noClash: true,
  hit: { dmg: 18, noScale: true, stun: 18, bstun: 10, kb: [180, -160], akb: [160, -300], stop: 4, h: 'mid', fx: 'fcxDieHit', sfx: 'fcxBounce' },
  init(M, P, F, O, o) {
    P.k = o.k; P.face = F.face; P.x = o.x; P.y = -30;
    P.vx = F.face * (380 + o.k * 150); P.vy = -(900 - o.k * 120); P.spin = o.k;
  },
  step(M, P) {
    const O = fcxFoeOf(M, P), lim = ARENA.half - ARENA.wallPad;
    P.vx += clamp(O.x - P.x, -1, 1) * 1400 * DT; P.vx = clamp(P.vx, -980, 980);
    P.vy += 2400 * DT; P.x += P.vx * DT; P.y += P.vy * DT; P.spin += 0.4;
    if (P.y >= -12) { P.y = -12; P.vy = -Math.max(520, Math.abs(P.vy) * 0.78); emit(M, 'fcxDieBounce', M.fighters[P.owner], { px: P.x, py: 0, small: 1 }); }
    if (Math.abs(P.x) > lim) { P.x = sgn(P.x) * lim; P.vx = -P.vx * 0.85; emit(M, 'fcxDieBounce', M.fighters[P.owner], { px: P.x, py: P.y, small: 1, wall: 1 }); }
  },
};
// Par de Ternos: a gaiola de fios fecha em volta dele; os três acertos prendem (stun 50) e o primeiro arma a gaiola
PROJ.fcxCage = {
  life: 50, hits: 3, rehit: 10, noReflect: true, noClash: true,
  hit: { dmg: 20, noScale: true, stun: 50, bstun: 14, kb: [0, 0], akb: [0, -40], stop: 5, h: 'mid', fx: 'fcxCage', sfx: 'fcxPair' },
  init(M, P, F, O, o) { P.x = o.x; P.y = O.y - 100; P.face = sgn(O.x - F.x) || F.face; P.vx = P.face; },
  active(P) { return P.t >= 6; },
  box(P) { return [P.x - 74, P.y - 130, 148, 240]; },
  onContact(M, P, r, A, D) {
    if (P.hits === 1) P.hitOverride = Object.assign({}, projHit(P), { dmg: 24, kb: [200, -300], akb: [200, -420], fx: 'fcxCageSnap', big: 1 });
    if (r !== 'hit' || A.fcxCage || A.fcxCageUsed || D.hp <= 0) return;
    A.fcxCage = { x: D.x, y: D.y, t: FCX_CAGE_T }; A.fcxCageUsed = 1;
    playAnim(D, 'fcxCaged');
    emit(M, 'fcxCaged', A, { target: D.slot, px: D.x, py: D.y });
  },
};
// Par de Quadras: dois blocos de mármore (dados de quatro) seguem o rival por cima e caem; o segundo crava e quica.
// Começam logo acima do quadro (−380) e o alvo no chão marca o ponto desde o arremesso: o primeiro cai ~20 quadros
// depois de surgir (uns 40 depois do arremesso)
const FCX_BLOCK_DELAY = 6, FCX_BLOCK_Y = -380;
PROJ.fcxBlock = {
  life: 60, hits: 1, w: 96, h: 96, noReflect: true, noClash: true,
  hit: { dmg: 30, noScale: true, stun: 26, bstun: 14, kb: [100, 0], akb: [120, -300], stop: 7, h: 'high', fx: 'fcxBlock', sfx: 'fcxBounce', big: 1 },
  init(M, P, F, O, o) {
    P.k = o.k; P.delay = FCX_BLOCK_DELAY + o.k * 12; P.face = F.face; P.x = o.x; P.y = FCX_BLOCK_Y; P.vx = 0;
    if (o.k === 1) P.hitOverride = Object.assign({}, projHit(P), { dmg: 40, kb: [140, -600], akb: [120, 900], gb: true, kd: true, fx: 'fcxBlock', big: 1 });
  },
  active(P) { return P.t > P.delay; },
  step(M, P) {
    const O = fcxFoeOf(M, P);
    if (P.t <= P.delay) { P.x += clamp(O.x - P.x, -6, 6); return; }
    P.vy = Math.min(2800, (P.vy || 0) + 6000 * DT); P.y += P.vy * DT;
    if (P.y >= -48) { P.y = -48; if (!P.landed) { P.landed = 1; P.life = P.t + 8; emit(M, 'fcxBlockLand', M.fighters[P.owner], { px: P.x, k: P.k }); } }
  },
};
// Par de Quinas: as pintas viram agulhas e voam juntas; oito acertos de 9 e a última leva à parede
PROJ.fcxNeedles = {
  life: 70, hits: FCX_NEEDLE_N, rehit: 3, w: 90, h: 70, noReflect: true, noClash: true,
  hit: { dmg: 9, noScale: true, stun: 18, bstun: 8, kb: [40, 0], akb: [40, -200], stop: 2, h: 'mid', fx: 'fcxNeedle', sfx: 'fcxFlick' },
  init(M, P, F, O, o) { P.face = sgn(O.x - o.x) || F.face; P.x = o.x; P.y = -110; P.vx = P.face * 900; },
  step(M, P) {
    const O = fcxFoeOf(M, P);
    if (P.hits < FCX_NEEDLE_N) { P.x = lerp(P.x, O.x - P.face * 20, 0.3); P.y = lerp(P.y, O.y - 110, 0.3); return; }
    P.x += P.vx * DT; P.y = lerp(P.y, O.y - 110, 0.1);
  },
  onContact(M, P) {
    if (P.hits === 1) P.hitOverride = Object.assign({}, projHit(P), { kb: [900, -320], akb: [900, -380], wb: true, stop: 8, fx: 'fcxNeedleLast', big: 1 });
  },
};
// Par de Senas: o dado gigante rola por cima dele, para, e volta rolando (dois acertos)
PROJ.fcxBigDie = {
  life: 80, hits: 2, rehit: 18, w: 150, h: 150, noReflect: true, noClash: true,
  hit: { dmg: 24, noScale: true, stun: 28, bstun: 14, kb: [140, -300], akb: [140, -360], stop: 6, h: 'mid', fx: 'fcxBigDie', sfx: 'fcxBounce', big: 1 },
  init(M, P, F, O, o) { P.face = sgn(O.x - o.x) || F.face; P.x = o.x - P.face * 60; P.y = -75; P.vx = P.face * 900; P.roll = 0; P.dir = P.face; },
  step(M, P) {
    const O = fcxFoeOf(M, P), lim = ARENA.half - ARENA.wallPad - 60;
    if (P.dir === P.face && (P.face > 0 ? P.x > O.x + 150 : P.x < O.x - 150)) { P.dir = -P.face; emit(M, 'fcxBigTurn', M.fighters[P.owner], { px: P.x }); }
    P.vx = lerp(P.vx, P.dir * 900, 0.2); P.x = clamp(P.x + P.vx * DT, -lim, lim); P.roll += P.vx * DT / 75;
    if (Math.abs(P.x) >= lim && P.dir === P.face) P.dir = -P.face;
  },
  onContact(M, P) { if (P.hits === 1) P.hitOverride = Object.assign({}, projHit(P), { dmg: 30, kd: true, kb: [200, -500], akb: [200, -520] }); },
};
