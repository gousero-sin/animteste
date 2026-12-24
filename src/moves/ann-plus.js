// Ann — golpes por direção (leve e chute → ↑ ↓ ←), os aéreos de ↓ e os projéteis: a Agulha e o cone de estilhaços, a
// Garra Errante, a Vigia Gélida, a Lança Abissal e a onda do monólito.
'use strict';

Object.assign(ANV_DEF.poses, anvPoses({
  // estocada glacial: o passo largo e a estocada funda
  anvStabW: { hip: [-8, -86], ln: -4, hd: -2, hF: [10, -14], hB: [14, 30], fF: [20, 0], fB: [-28, 0], aux: 0.8 },
  anvStab: { hip: [18, -80], ln: 20, hd: -10, hF: [64, -10], hB: [-20, 30], fF: [50, 0], fB: [-26, -4], aux: 1, glow: 0.4 },
  // pingente erguido: a palma sobe com o pingente
  anvIcicleW: { hip: [-2, -72], ln: 14, hd: 0, hF: [30, 24], hB: [-16, 26], fF: [24, 0], fB: [-28, 0], aux: 0.5 },
  anvIcicle: { hip: [4, -92], ln: -8, hd: -18, hF: [30, -60], hB: [-24, 14], fF: [24, 0], fB: [-22, -4], aux: 0.2, glow: 0.8 },
  // corte no tornozelo: abaixa e a garra corta rente ao chão
  anvLowClawW: { hip: [-4, -66], ln: 22, hd: -2, hF: [22, 16], hB: [-10, 30], fF: [26, 0], fB: [-30, 0], aux: 0.8 },
  anvLowClaw: { hip: [12, -50], ln: 40, hd: -10, hF: [62, 44], hB: [-14, 26], fF: [44, 0], fB: [-34, 0], aux: 1, glow: 0.4 },
  // revés cristalino: recua meio passo e as costas da mão batem
  anvBackhandW: { hip: [-14, -86], ln: -6, hd: 2, hF: [-10, -16], hB: [22, 20], fF: [14, 0], fB: [-36, 0], aux: 0.3 },
  anvBackhand: { hip: [4, -84], ln: 8, hd: -6, hF: [60, -24], hB: [-20, 26], fF: [30, 0], fB: [-30, 0], aux: 0.6, glow: 0.3 },
  // passo do glaciar: desliza e chuta reto
  anvGlideKickW: { hip: [-10, -84], ln: -4, hd: -2, hF: [30, -10], hB: [-24, 14], fF: [18, -26], fB: [-30, 0], glow: 0.3 },
  anvGlideKick: { hip: [12, -86], ln: -16, hd: 4, hF: [20, -24], hB: [-32, 2], fF: [88, -36], fB: [-24, 0], glow: 0.6 },
  // lua de gelo: a meia-lua que sobe
  anvMoonW: { hip: [-6, -80], ln: 6, hd: -2, hF: [28, -10], hB: [-24, 10], fF: [10, -20], fB: [-28, 0], glow: 0.3 },
  anvMoon: { hip: [4, -92], ln: -26, hd: 8, hF: [16, -30], hB: [-34, -6], fF: [40, -110], fB: [-20, 0], glow: 1 },
  // calcanhar reverso: o calcanhar de trás varre por cima
  anvRevW: { hip: [-6, -84], ln: 8, hd: 4, hF: [24, -4], hB: [-22, 8], fF: [22, 0], fB: [-20, -30], glow: 0.2 },
  anvRev: { hip: [6, -86], ln: -20, hd: 8, hF: [20, -20], hB: [-36, 0], fF: [-20, 0], fB: [92, -52], glow: 0.6 },
  // no ar, para baixo
  anvAirDropW: { hip: [0, -92], ln: -8, hd: 2, hF: [20, -50], hB: [-24, -4], fF: [18, -36], fB: [-10, -22], aux: 0.6 },
  anvAirDrop: { hip: [0, -90], ln: 26, hd: -6, hF: [44, 40], hB: [-26, 6], fF: [16, -30], fB: [-12, -18], aux: 1, glow: 0.5 },
  anvAirHammerW: { hip: [0, -92], ln: -18, hd: 12, hF: [12, -60], hB: [4, -58], fF: [18, -36], fB: [-14, -22], glow: 0.4 },
  anvAirHammer: { hip: [0, -88], ln: 38, hd: -14, hF: [50, 32], hB: [44, 36], fF: [-18, -44], fB: [-34, -30], glow: 1 },
  anvStakeW: { hip: [0, -92], ln: 10, hd: -2, hF: [28, -20], hB: [-28, -10], fF: [6, -44], fB: [-16, -30] },
  anvStake: { hip: [0, -88], ln: -18, hd: 6, hF: [16, -30], hB: [-34, -16], fF: [58, 24], fB: [-22, -34], glow: 0.7 },
}));

Object.assign(MOVES.ann, {
  LF: {
    name: 'Estocada Glacial', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'anvStabW', 'o'], [7, { p: 'anvStab', gh: 0.5 }, 'snap'], [10, 'anvStab'], [15, 'anvJabEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [8, 60], [10, 0]],
    hits: [{ f: 7, n: 3, seg: ANV_ARM_F, pad: 31, dmg: 32, stun: 19, bstun: 11, kb: [240, 0], stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[3, 'anvGlideFx'], [7, 'anvClawFx']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [7, 17],
  },
  LU: {
    name: 'Pingente Erguido', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'anvIcicleW', 'o'], [6, { p: 'anvIcicle', gh: 0.5 }, 'snap'], [10, 'anvIcicle'], [16, { p: 'anvCrownTop', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    hits: [{ f: 6, n: 4, box: [-10, -250, 110, 160], dmg: 32, stun: 22, bstun: 11, kb: [60, -620], akb: [60, -680], stop: 5, h: 'mid', fx: 'anvSpike', sfx: 'anvSpike' }],
    ev: [[6, 'anvIcicleFx']],
    cancel: ['HU', 'S', 'X'], cw: [6, 18],
  },
  LD: {
    name: 'Corte no Tornozelo', s: 6, a: 3, r: 14,
    anim: [[0, 'ready'], [3, 'anvLowClawW', 'o'], [6, { p: 'anvLowClaw', gh: 0.4 }, 'snap'], [9, 'anvLowClaw'], [15, 'anvLowClawW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: ANV_ARM_F, pad: 31, dmg: 28, stun: 19, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[6, 'anvClawFx']],
    cancel: ['K', 'KD', 'S', 'X'], cw: [6, 17],
  },
  LB: {
    name: 'Revés Cristalino', s: 6, a: 4, r: 15,
    anim: [[0, 'ready'], [3, { p: 'anvBackhandW', gh: 0.2 }, 'o'], [6, { p: 'anvBackhand', gh: 0.5 }, 'snap'], [10, 'anvBackhand'], [16, 'anvSlashEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, -260], [5, 260], [8, 0]],
    hits: [{ f: 6, n: 4, seg: ANV_ARM_F, pad: 32, dmg: 30, stun: 20, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[6, 'anvSlashFx']],
    cancel: ['K', 'HF', 'S', 'X'], cw: [6, 18],
  },
  KF: {
    name: 'Passo do Glaciar', s: 9, a: 5, r: 16, anvRam: true,
    anim: [[0, 'ready'], [4, { p: 'anvGlideKickW', gh: 0.3 }, 'o'], [9, { p: 'anvGlideKick', gh: 0.8 }, 'snap'], [14, 'anvGlideKick'], [20, { p: 'anvKickEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [10, 200], [13, 0]],
    hits: [{ f: 9, n: 5, seg: ANV_LEG_HIP, pad: 22, dmg: 52, stun: 21, bstun: 13, kb: [440, 0], stop: 6, h: 'mid', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[3, 'anvSkateFx'], [9, 'anvKickFx']],
    cancel: ['H', 'HU', 'S', 'X'], cw: [9, 22],
  },
  KU: {
    name: 'Lua de Gelo', s: 9, a: 5, r: 22, anvRam: 'up',
    anim: [[0, 'ready'], [4, { p: 'anvMoonW', gh: 0.2 }, 'o'], [9, { p: 'anvMoon', gh: 0.9 }, 'snap'], [14, 'anvMoon'], [22, { p: 'anvKickEnd', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 0]],
    hits: [{ f: 9, n: 5, seg: ANV_LEG_HIP, pad: 24, dmg: 50, stun: 32, bstun: 13, kb: [50, -980], akb: [50, -960], stop: 7, h: 'mid', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[9, 'anvMoonFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  KB: {
    name: 'Calcanhar Reverso', s: 10, a: 5, r: 19, anvRam: true,
    anim: [[0, 'ready'], [5, { p: 'anvRevW', gh: 0.3 }, 'o'], [10, { p: 'anvRev', gh: 0.9 }, 'snap'], [15, 'anvRev'], [22, { p: 'anvKickEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [5, 240], [10, 0]],
    hits: [{ f: 10, n: 5, seg: ANV_HEEL_HIP, pad: 24, dmg: 56, stun: 24, bstun: 14, kb: [520, 0], stop: 7, h: 'mid', fx: 'anvKick', sfx: 'anvKick', big: 1 }],
    ev: [[5, 'anvGlideFx'], [10, 'anvKickFx']],
    cancel: ['S', 'X'], cw: [10, 26],
  },
  JLD: {
    name: 'Gota de Geada', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'anvFall'], [3, 'anvAirDropW', 'o'], [5, { p: 'anvAirDrop', gh: 0.5 }, 'snap'], [9, { p: 'anvAirDrop', gh: 0.2 }], [20, { p: 'anvFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: ANV_ARM_F, pad: 32, dmg: 32, stun: 19, kb: [160, 120], akb: [140, 380], stop: 5, h: 'high', fx: 'anvIce', sfx: 'anvCut' }],
    ev: [[5, 'anvClawFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JHD: {
    name: 'Martelo Abissal', s: 10, a: 6, r: 14, air: true, landLag: 9,
    anim: [[0, 'anvFall'], [4, { p: 'anvAirHammerW', gh: 0.2 }, 'o'], [10, { p: 'anvAirHammer', gh: 0.9 }, 'snap'], [16, { p: 'anvAirHammer', gh: 0.4 }], [30, { p: 'anvFall', gh: 0 }, 'sine']],
    impulse: [[10, 620, 120]],
    hits: [{ f: 10, n: 6, seg: [ANV_ARM_F, ANV_ARM_B], pad: 28, dmg: 74, stun: 22, kb: [240, -200], akb: [180, 840], gb: true, stop: 8, h: 'high', fx: 'anvHeavy', sfx: 'anvHeavy', big: 1 }],
    ev: [[4, 'anvFrostFx'], [10, 'anvBlockFx']],
  },
  JKD: {
    name: 'Estaca de Gelo', s: 7, a: 12, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'anvFall'], [3, 'anvStakeW', 'o'], [7, { p: 'anvStake', gh: 0.7 }, 'snap'], [19, { p: 'anvStake', gh: 0.4 }], [29, { p: 'anvFall', gh: 0 }, 'sine']],
    impulse: [[7, 900, 520]],
    hits: [{ f: 7, n: 12, seg: [ANV_LEG], pad: 22, dmg: 50, stun: 20, bstun: 12, kb: [300, 0], akb: [240, -300], stop: 6, h: 'high', fx: 'anvKick', sfx: 'anvKick' }],
    ev: [[7, 'anvStakeFx']],
  },
});

// ---------- projéteis ----------
// a Agulha do Abismo: reta e rápida; no rival (acerto ou defesa) estoura num cone de estilhaços atrás do impacto
PROJ.anvAgulha = {
  life: 40, hits: 1,
  hit: { dmg: 52, stun: 22, bstun: 14, kb: [380, 0], akb: [320, -360], stop: 7, h: 'mid', fx: 'anvNeedle', sfx: 'anvNeedle', chip: 6 },
  // com um Fragmento à frente (até 620 u) a Agulha mergulha nele: o Gelo Verdadeiro chama o Gelo Verdadeiro
  init(M, P, F) {
    P.x = F.x + F.face * 62; P.y = F.y - 118; P.vx = F.face * 1100; P.vy = 0; P.face = F.face;
    const q = typeof anvNeedleAim === 'function' ? anvNeedleAim(F, P.x) : null;
    if (q) { P.vy = clamp((q[1] - P.y) * 1100 / Math.max(60, Math.abs(q[0] - P.x)), 0, 1400); P.o.dive = 1; }
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y > -12) { P.y = -12; P.vy = 0; }
  },
  box(P) { return [P.x - 34, P.y - 10, 68, 20]; },
  onContact(M, P, r, A, D) {
    if (r !== 'hit' && r !== 'block') return;
    const dir = sgn(P.vx) || P.face;
    anvConeAt(M, A, D, P.x + dir * 34, P.y, dir, 0);
  },
};
// o cone: abre atrás do impacto em 6 quadros; detona os Fragmentos que tocar (gerente). Só fere o rival quando nasce de
// um Fragmento (alcance estendido); nascido do próprio rival, é a lasca que voa por ele
PROJ.anvCone = {
  life: 14, hits: 1, noClash: true, noReflect: true, pierce: true, worldOut: true,
  hit: { dmg: 30, stun: 22, bstun: 12, kb: [300, -160], akb: [280, -440], stop: 6, h: 'mid', fx: 'anvShatter', sfx: 'anvShatter', chip: 4 },
  init(M, P, F, O, o) { P.x = o.x; P.y = o.y; P.face = o.dir; P.vx = 0; P.vy = 0; },
  step() {},
  active(P) { return !!P.o.hurt && P.t <= 9; },
  box(P) {
    const k = Math.min(1, P.t / 6), len = 60 + 200 * k, h = 30 + 110 * k;
    return [P.face > 0 ? P.x : P.x - len, P.y - h / 2, len, h];
  },
};
function anvConeAt(M, F, O, x, y, dir, hurt) {
  spawnProjectile(M, F, O, 'anvCone', { x, y, dir, hurt });
  if (F.anvFs) F.anvCones++;
}
// a Garra Errante: rasga o chão devagar e atravessa tudo (um acerto só); no fim do caminho vira um Fragmento
PROJ.anvGarra = {
  life: ANV_GARRA_LIFE, hits: 99, pierce: true, noClash: true, noReflect: true, rehit: 99,
  hit: { dmg: 44, stun: 24, bstun: 14, kb: [280, -200], akb: [240, -520], stop: 7, h: 'mid', fx: 'anvClaw', sfx: 'anvClaw', chip: 5, big: 1 },
  init(M, P, F) {
    P.x = F.x + F.face * 72; P.y = -10; P.vx = F.face * ANV_GARRA_V; P.vy = 0; P.face = F.face; P.o.by = F.slot; P.o.hit = 0;
    F.anvGarras = (F.anvGarras || 0) + 1;
  },
  step(M, P) {
    const lim = ARENA.half - ARENA.wallPad;
    P.x += P.vx * DT;
    if (Math.abs(P.x) > lim) { P.x = clamp(P.x, -lim, lim); P.vx = 0; }
    if (P.t === ANV_GARRA_LIFE - 1 && P.owner === P.o.by) {
      const F = M.fighters[P.o.by];
      if (F.anvFs) anvFragSpawn(M, F, P.x, -40, P.face * 120, -460, P.face * 6, 'garra');
    }
  },
  active(P) { return !P.o.hit; },
  box(P) { return [P.x - 36, -100, 72, 100]; },
  onContact(M, P) { P.o.hit = 1; },
};
// a Vigia Gélida: dá um passo à frente e fica; estoura quando o rival a toca
PROJ.anvVigia = {
  life: 150, hits: 1, limit: 1,
  hit: { dmg: 50, stun: 28, bstun: 14, kb: [420, -300], akb: [380, -520], stop: 8, h: 'mid', fx: 'anvShatter', sfx: 'anvShatter', chip: 5, big: 1 },
  init(M, P, F) { P.x = F.x + F.face * 46; P.y = 0; P.vx = 0; P.vy = 0; P.face = F.face; P.o.x0 = P.x; },
  step(M, P) {
    const lim = ARENA.half - ARENA.wallPad;
    P.x = clamp(P.o.x0 + P.face * 64 * Math.min(1, P.t / 14), -lim, lim);
  },
  active(P) { return P.t >= 6; },
  box(P) { return [P.x - 26, -150, 52, 150]; },
};
// a Lança Abissal: diagonal para baixo; crava no chão
PROJ.anvLanca = {
  life: 40, hits: 1,
  hit: { dmg: 50, stun: 22, bstun: 13, kb: [320, 0], akb: [260, -320], stop: 7, h: 'high', fx: 'anvNeedle', sfx: 'anvNeedle', chip: 5 },
  init(M, P, F) { P.x = F.x + F.face * 30; P.y = F.y - 96; P.vx = F.face * 780; P.vy = 640; P.face = F.face; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -6) { P.y = -6; emit(M, 'anvLancaChao', M.fighters[P.owner], { px: P.x, py: P.y }); killProj(M, P, 'ground'); }
  },
  box(P) { return [P.x - 26, P.y - 14, 52, 28]; },
};
// a onda do monólito: o chão racha em volta do pouso
PROJ.anvOnda = {
  life: 6, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 24, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -300], stop: 5, h: 'low', fx: 'anvSpike', sfx: 'anvSpike' },
  init(M, P, F) { P.x = F.x; P.y = -24; P.vx = F.face; P.face = F.face; },
  step() {},
  box(P) { return [P.x - 150, -56, 300, 56]; },
};
