// Ikra — especiais, ↓ e ← pesado, aéreos com especial, o supremo e a IA:
//   especial      Lâmina de Meia-Lua       lança a meia-lua de prata que gira; com o Eixo, o Reflexo lança a gêmea
//   → especial    Corte Refratado          estocada veloz que atravessa ~220 u com a mão em lâmina (espelhável)
//   ↓ especial    Traçar o Espelho         a mão traça a linha a ~170 u: nasce o Eixo (360 q) e o Reflexo; os Cacos voltam
//   ↑ especial    Crescente Ascendente     sobe girando num arco lunar antiaéreo; os Cacos voltam para o crescente
//   ← especial    Travessia pelo Vidro     troca de lugar com o Reflexo; o rastro de mercúrio corta (sem Eixo: recuo + 1 Caco)
//   ↓ pesado      Estilhaçar o Espelho     o Eixo explode em 4 Cacos (sem Eixo: o espelho da palma, 40 + 2 Cacos)
//   ← pesado      Espelho Líquido          o espelho oval devolve projétil e engole um golpe corpo a corpo
//   no ar         Foice de Prata           corta em arco e solta a meia-lua em diagonal para baixo
//   no ar ↓       Queda Espelhada          despenca de mão aberta; no chão, 2 Cacos saltam para os lados
//   supremo       Galeria do Infinito Solar-Lunar (CINE.ikrGaleria)
'use strict';

const IKR_SN_DMG = 52, IKR_JS_DMG = 48;
// o supremo: [quadro, dano] — os cortes da Ikra (prata) e da Flux (ouro) cruzam a galeria em ziguezague
const IKR_X_LEN = 300, IKR_X_OPEN = 12, IKR_X_FINAL = 252, IKR_X_FINAL_DMG = 70;
const IKR_X_CUTS = [[84, 22, 0], [100, 22, 1], [116, 22, 0], [132, 22, 1], [148, 22, 0], [164, 22, 1], [180, 22, 0], [196, 22, 1]];
const IKR_X_CROSS = [[216, 30]];
const IKR_X_TOTAL = IKR_X_OPEN + [...IKR_X_CUTS, ...IKR_X_CROSS].reduce((s, e) => s + e[1], 0) + IKR_X_FINAL_DMG;

Object.assign(IKR_DEF.poses, ikrPoses({
  // lâmina de meia-lua: a palma recua até o ombro, a meia-lua cresce e sai girando
  ikrThrowW: { hip: [-12, -82], ln: -6, hd: 2, hF: [-8, -30], hB: [24, -10], fF: [32, 0], fB: [-46, 0], glow: 1 },
  ikrThrow: { hip: [14, -80], ln: 18, hd: -8, hF: [64, -20], hB: [-20, -4], fF: [50, 0], fB: [-34, -2], glow: 1 },
  ikrThrowEnd: { hip: [10, -82], ln: 12, hd: -6, hF: [50, -10], hB: [-14, -6], fF: [46, 0], fB: [-34, 0], glow: 0.5 },
  // corte refratado: a mão em lâmina recua junto ao quadril e a estocada atravessa
  ikrThrustW: { hip: [-12, -74], ln: 10, hd: -2, hF: [4, -6], hB: [20, -12], fF: [30, 0], fB: [-46, 0], glow: 0.8 },
  ikrThrust: { hip: [26, -68], ln: 30, hd: -12, hF: [66, -6], hB: [-34, -10], fF: [70, 0], fB: [-40, -10], glow: 1 },
  ikrThrustEnd: { hip: [20, -72], ln: 20, hd: -8, hF: [52, 4], hB: [-28, -4], fF: [64, 0], fB: [-40, 0], glow: 0.6 },
  // traçar o espelho: a mão sobe alto e desce traçando a linha vertical
  ikrTraceW: { hip: [-6, -84], ln: -4, hd: -6, hF: [36, -56], hB: [14, -18], fF: [30, 0], fB: [-34, 0], glow: 1 },
  ikrTrace: { hip: [6, -80], ln: 12, hd: 4, hF: [58, 24], hB: [14, -18], fF: [40, 0], fB: [-32, 0], glow: 1 },
  // crescente ascendente: agacha e sobe girando com a palma estendida
  ikrAscW: { hip: [-4, -58], ln: 24, hd: -6, hF: [16, 36], hB: [-20, 20], fF: [36, 0], fB: [-36, 0], glow: 0.8 },
  ikrAsc: { hip: [6, -92], ln: -10, hd: -18, hF: [40, -52], hB: [-24, 6], fF: [24, -36], fB: [-18, -12], glow: 1 },
  // travessia pelo vidro: as duas palmas encostam no espelho e ela some nele; do outro lado, sai dele
  ikrGlassW: { hip: [-6, -80], ln: 6, hd: 0, hF: [40, -30], hB: [30, -24], fF: [30, 0], fB: [-30, 0], glow: 1 },
  ikrGlass: { hip: [4, -82], ln: -4, hd: -6, hF: [50, -12], hB: [-20, -10], fF: [34, 0], fB: [-30, 0], glow: 0.8 },
  // estilhaçar: a mão aberta estendida fecha de um golpe
  ikrFistW: { hip: [-6, -82], ln: 2, hd: -4, hF: [50, -30], hB: [16, -16], fF: [32, 0], fB: [-34, 0], glow: 1 },
  ikrFist: { hip: [8, -80], ln: 14, hd: -8, hF: [56, -20], hB: [-10, -8], fF: [44, 0], fB: [-30, 0], glow: 1 },
  ikrFistEnd: { hip: [4, -82], ln: 8, hd: -4, hF: [36, -4], hB: [-6, -6], fF: [40, 0], fB: [-32, 0], glow: 0.4 },
  // espelho líquido: as duas mãos erguem o oval à frente
  ikrMirrorW: { hip: [-6, -80], ln: 0, hd: 2, hF: [30, -24], hB: [26, -20], fF: [30, 0], fB: [-36, 0], glow: 0.6, aux: 0.4 },
  ikrMirror: { hip: [-8, -80], ln: -4, hd: 4, hF: [44, -30], hB: [38, -22], fF: [30, 0], fB: [-38, 0], glow: 1, aux: 1 },
  // no ar: a foice e a queda
  ikrAirThrowW: { hip: [0, -90], ln: -10, hd: 2, hF: [-12, -40], hB: [24, -8], fF: [20, -40], fB: [-12, -22], glow: 1 },
  ikrAirThrow: { hip: [0, -88], ln: 26, hd: -10, hF: [58, 26], hB: [-30, 4], fF: [24, -36], fB: [-14, -16], glow: 1 },
  ikrDropW: { hip: [0, -92], ln: -8, hd: 4, hF: [20, -50], hB: [8, -46], fF: [20, -38], fB: [-12, -24], glow: 0.8 },
  ikrDrop: { hip: [0, -90], ln: 20, hd: 12, hF: [40, 40], hB: [10, 44], fF: [-10, -40], fB: [-26, -28], glow: 1 },
  // supremo: a ponta do pé no chão, os braços abrem a galeria, os cortes, a mão que fecha
  ikrXToe: { hip: [0, -88], ln: -4, hd: -8, hF: [30, -40], hB: [-20, -30], fF: [34, -6], fB: [-30, 0], glow: 1 },
  ikrXOpen: { hip: [0, -88], ln: -2, hd: -10, hF: [56, -34], hB: [-50, -30], fF: [30, 0], fB: [-30, 0], glow: 1 },
  ikrXCut: { hip: [16, -76], ln: 22, hd: -10, hF: [64, 6], hB: [-28, -16], fF: [54, 0], fB: [-32, -4], glow: 1 },
  ikrXCutUp: { hip: [8, -86], ln: -6, hd: -14, hF: [50, -50], hB: [-30, -6], fF: [44, 0], fB: [-30, 0], glow: 1 },
  ikrXClose: { hip: [0, -90], ln: -6, hd: -14, hF: [36, -58], hB: [-14, -20], fF: [26, 0], fB: [-26, 0], glow: 1 },
  ikrXFist: { hip: [6, -84], ln: 8, hd: -6, hF: [40, -40], hB: [-16, -14], fF: [34, 0], fB: [-28, 0], glow: 1 },
}));

// ---------- a Lâmina de Meia-Lua (e a gêmea do Reflexo, e a da Foice de Prata) ----------
PROJ.ikrLamina = {
  life: 70, hits: 1, w: 70, h: 46, worldOut: true,
  hit: { dmg: IKR_SN_DMG, stun: 22, bstun: 14, kb: [380, 0], akb: [320, -360], stop: 6, h: 'mid', fx: 'ikrLunar', sfx: 'ikrBlade', chip: 5 },
  init(M, P, F, O, o) {
    const s = charOf(F).R.s;
    P.face = o.twin ? -F.face : F.face;
    P.x = (o.twin ? ikrRefX(F) : F.x) + P.face * 56 * s;
    if (o.air) { P.y = F.y - 86 * s; P.vx = P.face * 620; P.vy = 640; } else { P.y = F.y - 112 * s; P.vx = P.face * 900; P.vy = 0; }
    o.slot = F.slot;
    if (o.dmg) { const b = projHit(P); P.hitOverride = Object.assign({}, b, { dmg: o.dmg, chip: Math.max(1, Math.round(b.chip * o.dmg / IKR_SN_DMG)), g: Math.round(o.dmg * 0.4) }); }
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.o.air && P.y > -14) killProj(M, P, 'ground');
  },
};
function ikrLaminaCast(M, F, O) {
  const pair = ikrAxOn(F) ? 1 : 0, key = F.mvAt;
  spawnProjectile(M, F, O, 'ikrLamina', { pair, key, base: IKR_SN_DMG });
  if (pair) spawnProjectile(M, F, O, 'ikrLamina', { pair, key, base: IKR_SN_DMG, twin: 1, dmg: Math.round(IKR_SN_DMG * IKR_REF_K) });
}
// a Travessia: com o Eixo, marca a troca de lugar com o Reflexo; quem troca é o gerente, depois dos dois slots
// (ikrSwapRun em ikra-extra.js), e lá ela vira para o rival e o rastro corta: o mesmo resultado em qualquer slot
function ikrSwapCast(M, F, O) {
  if (!ikrAxOn(F)) { F.ikrSbMode = 0; ikrCacoPlant(M, F, F.x + F.face * 10, F.face); emit(M, 'ikrRetreat', F, { x: F.x }); return; }
  F.ikrSbMode = 1;
  F.ikrSwapPend = 1; F.ikrSwapMv = F.mvAt;
}
// o recuo de mercúrio sem Eixo (do quadro 6 ao 13): para trás, perdendo velocidade
const ikrRetreatV = f => (f < 6 || f > 13 ? 0 : -820 * (1 - (f - 6) / 9));

Object.assign(MOVES.ikra, {
  SN: {
    name: 'Lâmina de Meia-Lua', s: 12, a: 3, r: 18, special: true,
    desc: 'A palma recua até o ombro e a meia-lua de prata sai girando, reta. Com o Eixo no palco, o Reflexo lança a gêmea do outro lado: as duas que tocam juntas fecham a Pinça de Prata.',
    anim: [[0, 'ready'], [6, { p: 'ikrThrowW', gh: 0.2 }, 'o'], [10, { p: 'ikrThrowW', hip: [-14, -84] }, 'sine'], [12, { p: 'ikrThrow', gh: 0.9 }, 'snap'], [16, 'ikrThrow'], [22, 'ikrThrowEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 160], [15, 0]],
    ev: [[6, 'ikrGatherFx'], [12, 'ikrCastFx']],
    script(M, F, O, f) { if (f === 12) ikrLaminaCast(M, F, O); },
    cancel: ['X'], cw: [13, 26],
  },
  SF: {
    name: 'Corte Refratado', s: 9, a: 7, r: 18, special: true, ikrR: true,
    desc: 'Estocada veloz de prata: a mão em lâmina atravessa uns 220 u num risco de luz. Com o Eixo, o Reflexo estoca do outro lado.',
    anim: [[0, 'ready'], [5, { p: 'ikrThrustW', gh: 0.2 }, 'o'], [9, { p: 'ikrThrust', gh: 1 }, 'snap'], [16, { p: 'ikrThrust', gh: 0.7 }], [23, { p: 'ikrThrustEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [9, 1900], [15, 1000], [17, 0]],
    hits: [{ f: 9, n: 7, seg: IKR_ARM_F, pad: 24, dmg: 64, stun: 24, bstun: 15, kb: [520, 0], stop: 7, h: 'mid', fx: 'ikrMercury', sfx: 'ikrBlade', big: 1, chip: 6 }],
    ev: [[5, 'ikrGatherFx'], [9, 'ikrSlideFx']],
    cancel: ['X'], cw: [12, 28],
  },
  SD: {
    name: 'Traçar o Espelho', s: 12, a: 4, r: 16, special: true,
    desc: 'A mão traça uma linha no ar a uns 170 u: nasce o Eixo do Espelho por 360 quadros e, do outro lado, o Reflexo, que repete cada passo dela. Antes de traçar, os Cacos soltos voltam voando e cortam.',
    anim: [[0, 'ready'], [4, { p: 'ikrTraceW', gh: 0.3 }, 'o'], [12, { p: 'ikrTraceW', hF: [52, -50] }, 'sine'], [16, { p: 'ikrTrace', gh: 0.6 }, 'o'], [24, 'ikrTrace'], [32, 'ready', 'sine']],
    ev: [[4, 'ikrGatherFx'], [12, 'ikrTraceFx']],
    script(M, F, O, f) {
      if (f === 2) ikrCallCacos(M, F);
      if (f === 12) { if (ikrAxOn(F)) ikrAxisClose(M, F, 'replace'); ikrAxisOpen(M, F, F.x + F.face * IKR_AX_DIST * charOf(F).R.s, IKR_AX_T, 1); }
    },
    cancel: ['X'], cw: [16, 28], whiffCancel: false,
  },
  SU: {
    name: 'Crescente Ascendente', s: 7, a: 8, r: 22, special: true, ikrR: true, landEnds: true, landLag: 10,
    desc: 'Antiaéreo: agacha e sobe girando num arco lunar, invulnerável no começo. Todos os Cacos soltos voltam voando para o crescente das costas e cortam quem estiver no caminho.',
    anim: [[0, 'ready'], [3, { p: 'ikrAscW', gh: 0.2 }, 'o'], [7, { p: 'ikrAsc', gh: 1 }, 'snap'], [10, { p: 'ikrAsc', rot: -120, gh: 0.9 }, 'o'], [13, { p: 'ikrAsc', rot: -260, gh: 0.7 }],
      [15, { p: 'ikrAsc', rot: -360, gh: 0.5 }, 'sine'], [26, { p: 'ikrFall', rot: -360, gh: 0 }, 'o'], [37, { p: 'ikrFall', rot: -360 }, 'sine']],
    inv: [1, 6],
    vel: [[0, 0], [3, 180], [7, 160], [15, 80], [24, 0]],
    impulse: [[7, -1180]],
    hits: [{ f: 7, n: 8, seg: IKR_ARM_F, pad: 28, dmg: 80, stun: 30, bstun: 14, kb: [80, -980], akb: [80, -940], stop: 8, h: 'mid', fx: 'ikrRise', sfx: 'ikrBlade', big: 1 }],
    ev: [[3, 'ikrGatherFx'], [7, 'ikrAscFx']],
    script(M, F, O, f) { if (f === 7) ikrCallCacos(M, F); },
  },
  SB: {
    name: 'Travessia pelo Vidro', s: 6, a: 4, r: 14, special: true, cd: 75,
    desc: 'Encosta as palmas no Eixo e troca de lugar com o Reflexo na hora: vira o lado e escapa do canto, e o rastro de mercúrio corta quem estiver no caminho. Sem Eixo, recua como mercúrio e deixa um Caco cravado.',
    anim: [[0, 'ready'], [3, { p: 'ikrGlassW', gh: 0.3 }, 'o'], [6, { p: 'ikrGlassW', vis: 0.2, gh: 1 }, 'snap'], [9, { p: 'ikrGlass', vis: 1, gh: 0.6 }, 'o'], [16, { p: 'ikrGlass', gh: 0 }, 'sine'], [24, 'ready', 'sine']],
    inv: [3, 9],
    ev: [[3, 'ikrGlassFx']],
    script(M, F, O, f) {
      if (f === 6) ikrSwapCast(M, F, O);
      if (!F.ikrSbMode) F.vx = F.face * ikrRetreatV(f);
    },
    cancel: ['X'], cw: [10, 20],
  },
  // estilhaçar o espelho: com o Eixo, o plano explode em 4 Cacos com gume; sem ele, o espelho da palma quebra à
  // queima-roupa (o golpe de 40 e 2 Cacos para a frente)
  HD: {
    name: 'Estilhaçar o Espelho', s: 14, a: 4, r: 18,
    desc: 'Fecha a mão estendida: o Eixo explode em 4 Cacos de prata que voam cortando (26 cada) e caem no chão como munição. Sem Eixo, quebra o espelho da palma à queima-roupa: 40 de dano e 2 Cacos para a frente.',
    anim: [[0, 'ready'], [6, { p: 'ikrFistW', gh: 0.2 }, 'o'], [12, { p: 'ikrFistW', hF: [54, -34] }, 'sine'], [14, { p: 'ikrFist', gh: 1 }, 'snap'], [18, 'ikrFist'], [25, 'ikrFistEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 140], [17, 0]],
    hits: [{ f: 14, n: 4, seg: IKR_ARM_F, pad: 22, dmg: 40, stun: 22, bstun: 12, kb: [320, 0], stop: 7, h: 'mid', fx: 'ikrShatter', sfx: 'ikrShatter', big: 1 }],
    ev: [[6, 'ikrGatherFx'], [14, 'ikrFistFx']],
    script(M, F, O, f) {
      if (f === 13 && ikrAxOn(F)) F.hitMask |= 1;
      if (f !== 14) return;
      if (F.hitMask & 1 && ikrAxOn(F)) ikrShatter(M, F, 'hd');
      else if (!(F.hitMask & 1)) ikrCacoBurst(M, F, F.x + F.face * 70 * charOf(F).R.s, F.y - 110, [[620, -380, 16], [480, -560, -14]]);
    },
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HB: {
    name: 'Espelho Líquido', s: 4, a: 12, r: 16,
    desc: 'Ergue um espelho oval de mercúrio à frente: do quadro 4 ao 16 devolve projétil com brilho de prata, e o golpe corpo a corpo que bater nele some — ela desliza para trás e deixa um Caco cravado no chão.',
    anim: [[0, 'ready'], [2, { p: 'ikrMirrorW', gh: 0.2 }, 'o'], [4, { p: 'ikrMirror', gh: 0.5 }, 'snap'], [14, { p: 'ikrMirror', hd: 8 }, 'sine'], [18, { p: 'ikrMirrorW', aux: 0.3 }, 'o'], [32, 'ready', 'sine']],
    reflect: [4, 16], reflectBox: [-10, -200, 150, 200],
    ev: [[3, 'ikrMirrorFx']],
    cancel: ['S', 'X'], cw: [16, 28],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Foice de Prata', s: 8, a: 3, r: 16, air: true, special: true, landLag: 7,
    desc: 'No ar, a palma corta em arco e solta a meia-lua de prata em diagonal para baixo, contra quem está no chão.',
    anim: [[0, 'ikrFall'], [4, { p: 'ikrAirThrowW', gh: 0.2 }, 'o'], [8, { p: 'ikrAirThrow', gh: 0.8 }, 'snap'], [11, { p: 'ikrAirThrow', gh: 0.3 }], [27, { p: 'ikrFall', gh: 0 }, 'sine']],
    impulse: [[8, -140, -90]],
    ev: [[4, 'ikrGatherFx'], [8, 'ikrCastFx']],
    script(M, F, O, f) { if (f === 8) spawnProjectile(M, F, O, 'ikrLamina', { air: 1, dmg: IKR_JS_DMG }); },
  },
  JSD: {
    name: 'Queda Espelhada', s: 7, a: 20, r: 12, air: true, special: true, landLag: 12,
    desc: 'No ar, despenca reto de mão aberta sobre quem está embaixo. Ao tocar o chão, dois Cacos de prata saltam cortando para os lados.',
    anim: [[0, 'ikrFall'], [3, { p: 'ikrDropW', gh: 0.2 }, 'o'], [7, { p: 'ikrDrop', gh: 0.8 }, 'snap'], [27, { p: 'ikrDrop', gh: 0.5 }], [39, { p: 'ikrFall', gh: 0 }, 'sine']],
    impulse: [[7, 1500, 0]],
    hits: [{ f: 7, n: 20, seg: IKR_ARM_F, pad: 26, dmg: 58, stun: 24, kb: [140, 0], akb: [120, 600], gb: true, stop: 8, h: 'high', fx: 'ikrDrop', sfx: 'ikrShatter', big: 1 }],
    ev: [[3, 'ikrGatherFx'], [7, 'ikrDiveFx']],
    onLand(M, F) { ikrCacoBurst(M, F, F.x, -18, [[440, -520, 14], [-440, -520, -14]]); emit(M, 'ikrDropLand', F, { x: F.x }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'Galeria do Infinito Solar-Lunar', super: true, special: true, freeze: 18,
    desc: 'Toca o chão com a ponta do pé: o palco vira um lago de espelho negro e dois espelhos cercam o rival. Num brilha Ikra, no outro acende a gêmea Flux; as duas cortam de espelho em espelho em ziguezague até Ikra fechar a mão e a galeria desabar em estilhaços.',
    s: 16, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'ikrXToe', gh: 0.3 }, 'o'], [16, { p: 'ikrXOpen', gh: 0.6 }, 'snap'], [24, 'ikrXOpen'], [34, { p: 'ikrXOpen', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    hits: [{ f: 16, n: 8, box: [-40, -200, 280, 200], dmg: IKR_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'ikrPinca', sfx: 'ikrGlass', chip: 24, g: 60, big: 2, cine: 'ikrGaleria' }],
    ev: [[2, 'ikrXCall'], [16, 'ikrXRipple']],
  },
});

// ---------- cinemática do supremo: Galeria do Infinito Solar-Lunar ----------
IKR_DEF.anims['cine.ikrGaleria'] = {
  k: [
    [0, { p: 'ikrXOpen', gh: 0.4 }], [10, { p: 'ikrXToe', sq: 0.97 }, 'o'], [24, { p: 'ikrXOpen', sq: 1 }, 'sine'], [56, { p: 'ikrXOpen', hd: -14 }, 'sine'],
    // os cortes dela (prata): o corte e a volta; nos da Flux, ela abre a mão para o espelho dourado
    ...IKR_X_CUTS.flatMap(([f, , who]) => (who ? [[f - 4, { p: 'ikrXOpen', hd: -12, gh: 0.2 }, 'o'], [f + 6, 'ikrXOpen', 'sine']]
      : [[f - 6, { p: 'ikrXCutUp', gh: 0.5 }, 'o'], [f, { p: 'ikrXCut', gh: 1 }, 'snap'], [f + 6, { p: 'ikrXCut', gh: 0.4 }]])),
    [IKR_X_CROSS[0][0] - 8, { p: 'ikrXCutUp', gh: 0.6 }, 'o'], [IKR_X_CROSS[0][0], { p: 'ikrXCut', gh: 1 }, 'snap'], [226, { p: 'ikrXCut', gh: 0.3 }],
    [IKR_X_FINAL - 14, { p: 'ikrXClose', gh: 0.6 }, 'o'], [IKR_X_FINAL, { p: 'ikrXFist', gh: 1 }, 'snap'], [268, { p: 'ikrXFist', gh: 0.3 }], [IKR_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.ikrGaleria = {
  len: IKR_X_LEN, aAnim: 'cine.ikrGaleria',
  vAnim: [[0, 'cineHit'], [24, 'airHit'], [60, 'cineHitLoop'], [IKR_X_CROSS[0][0] - 2, 'cineSpin'], [IKR_X_FINAL - 12, 'airHit']],
  setup(M, A, D) {
    ikrInit(M, A);
    // o Eixo e os Cacos somem: a galeria é a cena inteira
    ikrCalm(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 280, lim - 280), ax = vx - f * 190;
    emit(M, 'ikrXSetup', A, { target: D.slot, cx: vx, side: f, ax, mL: vx - f * 400, mR: vx + f * 230 });
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [IKR_X_FINAL - 16, ax, 0], [IKR_X_FINAL, ax + f * 30, 0, 'o'], [IKR_X_LEN, ax + f * 20, 0]],
      v: [[0, D.x, D.y], [24, vx, -60, 'o'], [56, vx, -130, 'sine'],
        ...IKR_X_CUTS.map(([g, , who], k) => [g, vx + (who ? -f : f) * 16, -136 - (k % 3) * 6, 'o']),
        [IKR_X_CROSS[0][0], vx, -160, 'o'], [IKR_X_FINAL - 1, vx, -150, 'sine']],
    };
  },
  events: [
    [2, 'ikrXLake'], [14, 'ikrXMirrors'], [36, 'ikrXIkraLight'], [58, 'ikrXFluxLight'],
    ...IKR_X_CUTS.map(([f, , who], k) => [f - 5, 'ikrXCutGo', { who, k }]),
    ...IKR_X_CUTS.map(([f, dmg, who]) => [f, 'dmg', { dmg, fx: who ? 'ikrSun' : 'ikrLunar', sfx: who ? 'ikrSunBlade' : 'ikrBlade', big: 0 }]),
    [IKR_X_CROSS[0][0] - 6, 'ikrXCross'],
    [IKR_X_CROSS[0][0], 'dmg', { dmg: IKR_X_CROSS[0][1], fx: 'ikrPinca', sfx: 'ikrDuo', big: 1 }],
    [IKR_X_FINAL - 12, 'ikrXClose'], [IKR_X_FINAL + 26, 'ikrXSettle'],
  ],
  final: { f: IKR_X_FINAL, hit: { dmg: IKR_X_FINAL_DMG, stun: 44, kb: [760, -620], akb: [760, -640], wb: true, stop: 20, h: 'high', fx: 'ikrXFinal', sfx: 'ikrXFinal', big: 2 }, impact: { ink: [12, 16, 34], paper: [255, 238, 196] } },
  cam: [[0, 'mid', 1.05], [14, 'mid', 0.8], [40, 'victim', 0.9], [80, 'mid', 0.84], [IKR_X_CROSS[0][0] - 8, 'victim', 1.0], [IKR_X_FINAL - 12, 'mid', 0.92], [IKR_X_FINAL, 'victim', 1.2],
    [280, 'mid', 0.88], [IKR_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// a vontade de usar a mecânica (probabilidade por quadro livre), medida no equilíbrio (out/multigods/ikra/equilibrio.mjs);
// o Espelho Líquido sai só por leitura (o rival atacando de perto), nunca solto como combo: no nível 4 ele era um
// contra-ataque no vazio e custava 8 pontos de vitória
const IKR_AI = { sd: 0.1, pin: 0.25, sb: 0.2, sbCorner: 0.08, sn: 0.025, hd: 0.1, su: 0.3, hb: 0.03 };
// algum caco no chão do outro lado do rival (o chamado volta através dele)
function ikrRivalBetweenCacos(F, O) {
  if (!F.ikrW || O.y < -170) return false;
  const W = ikrWorld(F), q = [0, 0];
  for (let i = 0; i < IKR_NC; i++) {
    if (F.ikrCS[i] !== IKR_C_REST && F.ikrCS[i] !== IKR_C_FLY) continue;
    ikrCacoAt(W, i, q);
    if ((q[0] - O.x) * (F.x - O.x) < 0 && Math.abs(q[0] - O.x) < 520) return true;
  }
  return false;
}
// Abre o Eixo no neutro; com ele no palco, busca o rival perto do plano para a Pinça (pesado espelhável na distância
// certa), atravessa o vidro quando o rival pisa no plano ou ela está no canto, detona os Cacos em cima do rival e chama
// os do chão de volta através dele
function ikrAiHook(AI, M, F, O, dist) {
  if (!F.ikrCS || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), lim = ARENA.half - ARENA.wallPad, sbReady = !(F.cd.SB > 0);
  if (F.meter >= 100 && dist < 240 && R() < 0.06) return IN.SUPER;
  // antiaéreo
  if (O.y < -80 && O.vy < 400 && dist < 210 && R() < 0.08) return aiPress(AI, F, 'SU');
  // cacos no chão do outro lado do rival: o chamado volta cortando através dele
  if (ikrCacoCount(F, IKR_C_REST) >= 1 && ikrRivalBetweenCacos(F, O) && R() < IKR_AI.su * 0.2) return aiPress(AI, F, ikrAxOn(F) || dist < 200 ? 'SU' : 'SD');
  if (!ikrAxOn(F)) {
    if (dist > 150 && dist < 460 && O.st !== 'attack' && R() < IKR_AI.sd) return aiPress(AI, F, 'SD');
    if (O.st === 'attack' && dist < 150 && R() < IKR_AI.hb) return aiPress(AI, F, 'HB');
    return undefined;
  }
  const ax = F.ikrAxX, near = Math.abs(O.x - ax) < 70 && O.y > -120;
  // a assinatura: o rival pisou no plano — a Travessia corta e vira o lado; ou ela está encurralada
  if (sbReady && near && R() < IKR_AI.sb) return aiPress(AI, F, 'SB');
  if (sbReady && Math.abs(F.x) > lim - 70 && sgn(F.x) !== F.face && R() < IKR_AI.sbCorner) return aiPress(AI, F, 'SB');
  // a Pinça: o rival no plano, ela a uma distância de pesado espelhável
  if (near && dist > 80 && dist < 160 && R() < IKR_AI.pin) return aiPress(AI, F, dist > 125 ? 'HF' : 'H');
  // detona o espelho em cima do rival (ou antes que ele se apague sozinho)
  if ((near && dist < 260 && R() < IKR_AI.hd) || (F.ikrAxT < 50 && Math.abs(O.x - ax) < 160 && R() < 0.08)) return aiPress(AI, F, 'HD');
  // as duas lâminas: de longe, com o rival entre ela e o plano
  if (dist > 200 && (O.x - F.x) * (ax - O.x) > 0 && R() < IKR_AI.sn) return aiPress(AI, F, 'SN');
  return undefined;
}

// rotas: as cinco sequências de leve pesam quatro vezes (o ai.js ainda junta as nove sequências de leve e chute de
// todos); a defesa lê o golpe chegando: o Espelho Líquido devolve projétil e engole o golpe de perto, e a Travessia
// sai como esquiva (troca de lugar com o Eixo, recua sem ele). Medido no equilíbrio, nível 4: de 37,9%–44,5% para
// 45,1%–52,2% nas quatro sementes (as duas do construtor e as duas do revisor), sem tocar em vida ou dano
const IKR_AI_LIGHT = [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB']];
AI_PLUS.ikra = {
  plan: 'poke', range: 165, keep: 230,
  poke: ['L1', 'LF', 'LD', 'LB', 'LF'], far: ['SN', 'SD'], mid: ['SN', 'SF'], approach: ['HF', 'SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [].concat(IKR_AI_LIGHT, IKR_AI_LIGHT, IKR_AI_LIGHT, IKR_AI_LIGHT),
  punish: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LB', 'LB2', 'LCB'], ['LD', 'LD2', 'LCD']],
  reflect: 'HB', reflectIf: P => !PROJ[P.type].noReflect, reflectK: 0.6,
  counter: 'HB', dodge: 'SB', dodgeK: 0.15,
  aiHook: ikrAiHook,
};
