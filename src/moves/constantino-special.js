// Constantino — as sete palavras (IGNIS, SAL, FUMUS e AQUA; VADE, SURGE e RETRO), Cadê o Fogo? (os dois ocultos), Outro
// Cigarro (↓ pesado), Os Que Ficaram (← pesado), os tiros das palavras, o supremo Recibo Trocado (CINE.trqRecibo) e a IA
// (AI_PLUS.constantino + trqAiHook).
'use strict';

const TRQ_X_LEN = 300, TRQ_X_FINAL = 250, TRQ_X_OPEN = 20, TRQ_X_PER_FRASE = 2;
const TRQ_HD_BITUCA = 8, TRQ_HD_ACENDE = 34, TRQ_HB_AT = 16;

Object.assign(TRQ_DEF.poses, trqPoses({
  // IGNIS: a tampa estala na mão da frente e a chama salta para o rival
  trqIgnisW: { hip: [-8, -84], ln: 8, hd: 12, hF: [24, -16], hB: [4, 54], fF: [22, 0], fB: [-22, 0], aux: 3, nk: 7 },
  trqIgnis: { hip: [6, -82], ln: 16, hd: 6, hF: [56, -24], hB: [-4, 44], fF: [30, 0], fB: [-22, 0], aux: 3, nk: 7, glow: 1 },
  // a brasa risca no ar (VADE: o aro com a seta; RETRO: a seta em gancho)
  trqRiscaW: { hip: [-6, -84], ln: 6, hd: 6, hF: [10, -34], hB: [4, 54], fF: [22, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 16, pa: -110 },
  trqRisca: { hip: [2, -84], ln: 10, hd: 4, hF: [44, -30], hB: [4, 54], fF: [26, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 18, pa: -20, glow: 0.7 },
  trqVade: { hip: [12, -80], ln: 20, hd: 6, hF: [58, -16], hB: [-6, 40], fF: [34, 0], fB: [-24, 0], aux: 2, nk: 7, pl: 18, pa: 0, glow: 1 },
  trqRetroW: { hip: [-6, -84], ln: 4, hd: 10, hF: [-8, -24], hB: [4, 54], fF: [22, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 16, pa: -150 },
  trqRetro: { hip: [8, -80], ln: 16, hd: 6, hF: [52, -22], hB: [0, 46], fF: [30, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 18, pa: 150, glow: 1 },
  // SURGE: agacha e bate a palma no chão; o braço do demônio sobe do anel de giz
  trqSurgeW: { hip: [-4, -62], ln: 30, hd: 24, hF: [40, 40], hB: [8, 30], fF: [26, 0], fB: [-26, 0], aux: 6, nk: 7 },
  trqSurge: { hip: [2, -86], ln: -8, hd: -8, hF: [40, -40], hB: [12, -20], fF: [24, 0], fB: [-22, 0], aux: 6, nk: 6, glow: 1 },
  // SAL: a mão de trás pega a pitada no bolso e joga na cara
  trqSalW: { hip: [-6, -82], ln: 10, hd: 14, hF: [16, -22], hB: [6, 46], fF: [22, 0], fB: [-22, 0], aux: 2, nk: 4, pl: 10, pa: -70 },
  trqSal: { hip: [10, -82], ln: 14, hd: 6, hF: [10, -20], hB: [58, -28], fF: [30, 0], fB: [-22, 0], aux: 2, nk: 6, pl: 10, pa: -70 },
  // no ar: FUMUS sopra o anel para baixo; AQUA mergulha com o frasco
  trqFumusAr: { hip: [0, -90], ln: 20, hd: 22, hF: [14, -26], hB: [-12, 20], fF: [18, -36], fB: [-12, -22], aux: 2, nk: 0, pl: 10, pa: -40 },
  trqAquaW: { hip: [0, -90], ln: -10, hd: 6, hF: [20, -42], hB: [-10, -30], fF: [16, -36], fB: [-12, -22], aux: 5, nk: 0 },
  trqAqua: { hip: [0, -88], ln: 30, hd: 24, hF: [36, 40], hB: [-6, 20], fF: [16, -30], fB: [-16, -20], aux: 5, nk: 0, glow: 0.6 },
  // Outro Cigarro: joga a bituca, as mãos em concha acendem outro
  trqBitucaW: { hip: [-6, -84], ln: 10, hd: 12, hF: [-14, -20], hB: [4, 54], fF: [22, 0], fB: [-22, 0], aux: 2, nk: 7, pl: 10, pa: -120 },
  trqBituca: { hip: [6, -82], ln: 14, hd: 8, hF: [56, -20], hB: [4, 50], fF: [28, 0], fB: [-22, 0], aux: 0, nk: 7 },
  // Os Que Ficaram: o braço aberto de lado, como quem dá passagem
  trqFantW: { hip: [-8, -84], ln: 4, hd: 4, hF: [-20, -10], hB: [-24, 20], fF: [22, 0], fB: [-22, 0], aux: 6, nk: 6 },
  trqFant: { hip: [-10, -84], ln: -6, hd: -6, hF: [50, -8], hB: [-30, -6], fF: [26, 0], fB: [-24, 0], aux: 6, nk: 6, glow: 0.4 },
  // Cadê o Fogo?: apalpa os bolsos do sobretudo, do paletó, da calça
  trqBolsos1: { hip: [-4, -84], ln: 18, hd: 30, hF: [14, 40], hB: [-4, 50], fF: [18, 0], fB: [-20, 0], aux: 6, nk: 6 },
  trqBolsos2: { hip: [-4, -84], ln: 10, hd: 20, hF: [8, 6], hB: [2, 8], fF: [18, 0], fB: [-20, 0], aux: 6, nk: 6 },
  trqBolsos3: { hip: [-4, -84], ln: 4, hd: -8, hF: [26, -6], hB: [-24, 20], fF: [18, 0], fB: [-20, 0], aux: 6, nk: 6 },
  // supremo: a mão estendida (o aperto de mão), o cigarro jogado, o caderninho aberto e o isqueiro
  trqMao: { hip: [6, -84], ln: 8, hd: 6, hF: [56, -4], hB: [2, 54], fF: [28, 0], fB: [-20, 0], aux: 6, nk: 7 },
  trqJogaCig: { hip: [-2, -84], ln: 20, hd: 26, hF: [36, 30], hB: [2, 54], fF: [22, 0], fB: [-20, 0], aux: 0, nk: 7 },
  trqCaderno: { hip: [-2, -86], ln: 4, hd: 2, hF: [40, -10], hB: [30, -14], fF: [20, 0], fB: [-20, 0], aux: 0, nk: 8 },
  trqDaOmbro: { hip: [-4, -86], ln: 2, hd: 10, hF: [30, 10], hB: [-20, 14], fF: [18, 0], fB: [-18, 0], aux: 6, nk: 6 },
  trqQueima: { hip: [-2, -86], ln: 10, hd: 18, hF: [26, -10], hB: [24, -4], fF: [18, 0], fB: [-18, 0], aux: 3, nk: 8, glow: 0.8 },
}));

// ---------- roteiros ----------
// Outro Cigarro: no 8 a bituca voa e o cigarro vai a 0; no 34 o outro acende (inteiro). Apanhou antes, fica apagado
function trqHdScript(M, F, O, f) {
  if (f === TRQ_HD_BITUCA) {
    spawnProjectile(M, F, O, 'trqBituca', { apagada: F.trqLit ? 0 : 1 });
    F.trqCig = 0; F.trqLit = 0; F.trqCigT = 0;
    emit(M, 'trqApaga', F, { why: 'bituca' });
  }
  if (f === TRQ_HD_ACENDE) {
    F.trqCig = TRQ_CIG_MAX; F.trqLit = 1; F.trqCigT = 0; F.trqHdN++;
    emit(M, 'trqAcende', F, {});
  }
}
// Os Que Ficaram: os fantasmas repetem a última matéria que ele disse (ela volta a pairar, de graça)
function trqHbScript(M, F, O, f) {
  if (f !== TRQ_HB_AT) return;
  emit(M, 'trqFantasmas', F, { word: F.trqLast || '' });
  if (F.trqLast) trqSay(M, F, F.trqLast, TRQ_WORD_T, true);
}
// Frasco Bento: o frasco quebra no pouso e o vapor empurra dos dois lados
function trqAquaLand(M, F, O) {
  spawnProjectile(M, F, O, 'trqFrasco', {});
  emit(M, 'mvfx', F, { name: 'trqFrascoFx', o: {}, mv: 'JSD' });
}

// ---------- os tiros das palavras ----------
// VADE: o sigilo de giz que voa reto
PROJ.trqSigilo = {
  life: 44, hits: 1, w: 56, h: 56, noReflect: true,
  hit: { dmg: 44, stun: 22, bstun: 12, kb: [300, -40], stop: 6, h: 'mid', fx: 'trqGiz', sfx: 'trqGizHit' },
  active(P) { return !P.dead; },
  init(M, P, F) { P.x = F.x + F.face * 66; P.y = F.y - 118; P.vx = F.face * 840; P.vy = 0; P.trqCast = F.trqCast; },
};
// FUMUS no ar: o anel de fumaça cai a 45°; morre no chão
PROJ.trqAnelAr = {
  life: 30, hits: 1, w: 52, h: 40, noReflect: true,
  hit: { dmg: 28, stun: 26, bstun: 12, kb: [240, -120], akb: [220, -300], stop: 6, h: 'high', fx: 'trqFumo', sfx: 'trqAnel' },
  active(P) { return !P.dead; },
  init(M, P, F) { P.x = F.x + F.face * 40; P.y = Math.min(-40, F.y - 92); P.vx = F.face * 368; P.vy = 368; P.trqCast = F.trqCast; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -12) killProj(M, P, 'chao'); },
};
// a bituca jogada (Outro Cigarro): voa em arco; apagada faz menos
const TRQ_BITUCA_APAGADA = trqHitDef({ dmg: 12, stun: 14, bstun: 8, kb: [100, 0], stop: 3, h: 'high', fx: 'trqBrasa', sfx: 'trqBituca' });
PROJ.trqBituca = {
  life: 30, hits: 1, w: 26, h: 26, noReflect: true,
  hit: { dmg: 18, stun: 16, bstun: 9, kb: [120, 0], stop: 4, h: 'high', fx: 'trqBrasa', sfx: 'trqBituca' },
  active(P) { return !P.dead; },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 54; P.y = F.y - 132; P.vx = F.face * 900; P.vy = -120; P.apagada = o.apagada ? 1 : 0;
    if (P.apagada) P.hitOverride = TRQ_BITUCA_APAGADA;
  },
  step(M, P) { P.vy += 900 * DT; P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -4) killProj(M, P, 'chao'); },
};
// AQUA: o vapor do frasco quebrado no pouso, dos dois lados (empurra para longe dele: a direção sai do passo do vapor)
const TRQ_FRASCO_H = trqHitDef({ dmg: 24, stun: 20, bstun: 10, kb: [360, -120], stop: 5, h: 'low', fx: 'trqBento', sfx: 'trqVidro' });
PROJ.trqFrasco = {
  life: 8, hits: 1, w: 260, h: 60, noReflect: true, noClash: true,
  hit: TRQ_FRASCO_H,
  init(M, P, F) { P.x = F.x; P.y = -28; P.vx = 0; P.vy = 0; P.face = F.face; P.trqCast = F.trqCast; },
  step(M, P) { const O = M.fighters[1 - P.owner]; P.hitOverride = Object.assign({}, TRQ_FRASCO_H, { dir: trqLado(O.x, P.x, P.face) }); },
};

Object.assign(MOVES.constantino, {
  SN: {
    name: 'Chama na Mão', s: 7, a: 6, r: 16, special: true,
    desc: 'IGNIS. A tampa estala e a chama salta da mão. Fica no ar: a ordem seguinte manda o fogo.',
    anim: [[0, 'ready'], [3, { p: 'trqIgnisW', gh: 0.2 }, 'o'], [7, { p: 'trqIgnis', gh: 0.6 }, 'snap'], [13, 'trqIgnis'], [20, { p: 'trqIgnisW', glow: 0 }, 'o'], [29, 'ready', 'sine']],
    hits: [
      { f: 7, n: 3, box: [30, -160, 120, 80], dmg: 16, stun: 24, bstun: 12, kb: [80, 0], stop: 4, h: 'mid', fx: 'trqChama', sfx: 'trqChama' },
      { f: 10, n: 3, box: [30, -160, 120, 80], dmg: 22, stun: 24, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'trqChama', sfx: 'trqChama' },
    ],
    script: trqWordScript,
    ev: [[3, 'trqTampaFx'], [7, 'trqIgnisFx']],
    cancel: ['S', 'X'], cw: [7, 22],
  },
  SF: {
    name: 'Sigilo que Vai', s: 12, a: 2, r: 20, special: true,
    desc: 'VADE: sigilo que voa. Após IGNIS, fogo no chão; SAL, linha contra tiros; FUMUS, anel que derruba; AQUA, onda benta.',
    anim: [[0, 'ready'], [4, { p: 'trqRiscaW', gh: 0.2 }, 'o'], [9, { p: 'trqRisca', gh: 0.4 }, 'o'], [12, { p: 'trqVade', gh: 0.7 }, 'snap'], [16, 'trqVade'], [24, { p: 'trqRisca', glow: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 120], [15, 0]],
    proj: [[12, 'trqSigilo']],
    hits: [],
    script: trqWordScript,
    ev: [[4, 'trqRiscaFx'], [12, 'trqVadeFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SU: {
    name: 'Sobe, Coisa Ruim', s: 6, a: 8, r: 26, special: true, inv: [1, 6],
    desc: 'SURGE: braço de demônio. Após IGNIS, fogo por baixo; SAL, sal nos joelhos; FUMUS, anel na gola; AQUA, gêiser.',
    anim: [[0, 'ready'], [3, { p: 'trqSurgeW', gh: 0.3 }, 'o'], [6, { p: 'trqSurgeW', hF: [44, 44] }, 'snap'], [10, { p: 'trqSurge', gh: 0.6 }, 'o'], [16, 'trqSurge'], [26, { p: 'trqSurge', glow: 0 }, 'o'], [40, 'ready', 'sine']],
    hits: [
      { f: 6, n: 4, box: [18, -150, 76, 150], dmg: 26, stun: 28, bstun: 12, kb: [40, -520], akb: [40, -560], stop: 5, h: 'high', fx: 'trqGarra', sfx: 'trqBraco' },
      { f: 10, n: 4, box: [14, -250, 84, 250], dmg: 40, stun: 32, bstun: 14, kb: [80, -1000], akb: [80, -1000], stop: 8, h: 'high', fx: 'trqGarra', sfx: 'trqBraco', big: 1, jp: 0 },
    ],
    script: trqWordScript,
    ev: [[3, 'trqSurgeFx'], [6, 'trqBracoFx']],
    cancel: ['X'], cw: [10, 30],
  },
  SB: {
    name: 'Quem Bate, Leva', s: 8, a: 3, r: 18, special: true,
    desc: 'RETRO: o 1º golpe do rival volta nele. Após IGNIS, roda; SAL, sem volta; FUMUS, laço; AQUA, respingo; VADE, vade retro.',
    anim: [[0, 'ready'], [3, { p: 'trqRetroW', gh: 0.2 }, 'o'], [8, { p: 'trqRetro', gh: 0.7 }, 'snap'], [11, 'trqRetro'], [18, { p: 'trqRiscaW', glow: 0 }, 'o'], [29, 'ready', 'sine']],
    hits: [{ f: 8, n: 3, box: [40, -175, 120, 115], dmg: 10, stun: 16, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'trqGiz', sfx: 'trqMarca', trqMarca: true }],
    script: trqWordScript,
    ev: [[3, 'trqRiscaFx'], [8, 'trqRetroFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  SD: {
    name: 'Sal nos Olhos', s: 9, a: 4, r: 18, special: true,
    desc: 'SAL. Uma pitada de sal na cara: o rival esfrega os olhos. Fica no ar para a ordem seguinte.',
    anim: [[0, 'ready'], [4, { p: 'trqSalW', gh: 0.2 }, 'o'], [9, { p: 'trqSal', gh: 0.5 }, 'snap'], [13, 'trqSal'], [21, { p: 'trqSalW', nk: 6 }, 'o'], [31, 'ready', 'sine']],
    hits: [{ f: 9, n: 4, box: [40, -180, 150, 70], dmg: 22, stun: 30, bstun: 12, kb: [60, 0], stop: 5, h: 'high', fx: 'trqSal', sfx: 'trqSalPitada', trqAnim: 'trqCego' }],
    script: trqWordScript,
    ev: [[4, 'trqBolsoFx'], [9, 'trqSalFx']],
    cancel: ['S', 'X'], cw: [9, 24],
  },
  JS: {
    name: 'Anel Cadente', s: 6, a: 2, r: 14, air: true, special: true, landLag: 6,
    desc: 'FUMUS. No ar, sopra um anel de fumaça para baixo. A palavra espera ele pousar.',
    anim: [[0, 'trqFall'], [3, { p: 'trqFumusAr', hd: 10, gh: 0.2 }, 'o'], [6, { p: 'trqFumusAr', gh: 0.5 }, 'snap'], [10, 'trqFumusAr'], [22, 'trqFall', 'sine']],
    proj: [[6, 'trqAnelAr']],
    hits: [],
    script: trqWordScript,
    ev: [[6, 'trqSoproFx']],
  },
  JSD: {
    name: 'Frasco Bento', s: 6, a: 20, r: 10, air: true, special: true, landEnds: true, landLag: 10,
    desc: 'AQUA. Mergulha e quebra o frasco de água benta no chão: o vapor empurra dos dois lados.',
    anim: [[0, 'trqFall'], [3, { p: 'trqAquaW', gh: 0.3 }, 'o'], [6, { p: 'trqAqua', gh: 1 }, 'snap'], [26, { p: 'trqAqua', gh: 0.6 }], [36, 'trqFall', 'sine']],
    impulse: [[6, 1400, 120]],
    hits: [{ f: 6, n: 20, seg: TRQ_FIST_F, pad: 26, dmg: 34, stun: 22, bstun: 12, kb: [200, -200], akb: [160, 700], gb: true, stop: 6, h: 'high', fx: 'trqBento', sfx: 'trqVidro' }],
    script: trqWordScript,
    ev: [[3, 'trqFrascoTira']],
    onLand: trqAquaLand,
  },
  HD: {
    // ativo só o arremesso (8 a 14): as mãos em concha ficam na recuperação, em cadeia (com 26 ativos o corpo mirava no mundo
    // e o tronco caía 40° para trás). As chaves depois do 14 estão no tempo espaçado da recuperação: a concha chega no 20,
    // a chama no 34 (quando acende) e a tragada no 40
    name: 'Outro Cigarro', s: 8, a: 6, r: 34,
    desc: 'Joga a bituca no rival e acende outro: o cigarro volta inteiro, mas o isqueiro demora.',
    anim: [[0, 'ready'], [4, { p: 'trqBitucaW', gh: 0.2 }, 'o'], [8, { p: 'trqBituca', gh: 0.4 }, 'snap'], [14, 'trqBituca'], [23, 'trqConcha', 'o'], [36, { p: 'trqConcha', hd: 30 }, 'sine'],
      [40, { p: 'trqConcha', hF: [16, -30] }, 'snap'], [45, { p: 'trqTraga', hd: -6 }, 'o'], [48, 'ready', 'sine']],
    hits: [],
    script: trqHdScript,
    ev: [[8, 'trqBitucaFx'], [22, 'trqPederneira'], [34, 'trqAcendeFx']],
  },
  HB: {
    name: 'Os Que Ficaram', s: 16, a: 4, r: 22, cd: 360,
    desc: 'Os fantasmas atravessam o rival e repetem a última matéria que ele disse: ela volta a pairar.',
    anim: [[0, 'ready'], [6, { p: 'trqFantW', gh: 0.1 }, 'o'], [14, { p: 'trqFantW', hd: -4 }, 'sine'], [16, { p: 'trqFant', gh: 0.5 }, 'snap'], [24, 'trqFant'], [32, { p: 'trqFant', glow: 0 }, 'o'], [42, 'ready', 'sine']],
    hits: [{ f: 16, n: 4, box: [60, -190, 240, 190], dmg: 20, stun: 28, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'trqFantasma', sfx: 'trqFantasma' }],
    script: trqHbScript,
    ev: [[6, 'trqChamaMortos'], [16, 'trqFantasmasFx']],
    cancel: ['S', 'X'], cw: [16, 30],
  },
  // ---------- ocultos: Cadê o Fogo? (especial sem cigarro para pagar; só saem trocados no quadro 1) ----------
  SNF: {
    name: 'Cadê o Fogo?', hidden: true, special: true, s: 10, a: 0, r: 18,
    anim: [[0, 'ready'], [4, 'trqBolsos1', 'o'], [9, { p: 'trqBolsos1', hF: [8, 46] }, 'snap'], [13, 'trqBolsos2', 'o'], [17, { p: 'trqBolsos2', hB: [6, 4] }, 'snap'], [21, 'trqBolsos3', 'o'], [28, 'ready', 'sine']],
    hits: [],
    ev: [[4, 'trqApalpaFx'], [13, 'trqApalpaFx'], [21, 'trqDeOmbrosFx']],
  },
  JSNF: {
    name: 'Bolsos Vazios', hidden: true, special: true, air: true, landEnds: true, landLag: 6, s: 8, a: 0, r: 20,
    anim: [[0, 'trqFall'], [4, { p: 'trqBolsos1', fF: [18, -30], fB: [-12, -20], hip: [0, -88] }, 'o'], [12, { p: 'trqBolsos2', fF: [18, -30], fB: [-12, -20], hip: [0, -88] }, 'o'], [20, { p: 'trqBolsos3', fF: [18, -30], fB: [-12, -20], hip: [0, -88] }, 'o'], [28, 'trqFall', 'sine']],
    hits: [],
    ev: [[4, 'trqApalpaFx'], [20, 'trqDeOmbrosFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Recibo Trocado', super: true, special: true, freeze: 8, s: 10, a: 4, r: 30,
    desc: 'Três demônios vêm cobrar a alma dele. Ele abre o caderninho: quem assinou o recibo foi o rival.',
    anim: [[0, 'ready'], [5, { p: 'trqMao', hF: [30, -4], gh: 0.3 }, 'o'], [10, { p: 'trqMao', gh: 0.8 }, 'snap'], [16, 'trqMao'], [28, { p: 'trqMao', hF: [40, 0] }, 'o'], [44, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 10) chaseTo(F, trqPast(O), 100, 640);
      else F.vx *= 0.8;
    },
    hits: [{ f: 10, n: 4, box: [20, -165, 115, 95], dmg: TRQ_X_OPEN, stun: 40, bstun: 24, kb: [60, -120], stop: 10, h: 'mid', fx: 'trqAperto', sfx: 'trqAperto', chip: 20, g: 60, big: 2, cine: 'trqRecibo' }],
    ev: [[2, 'trqXCall'], [10, 'trqApertoFx']],
  },
});

// ---------- cinemática do supremo: Recibo Trocado ----------
TRQ_DEF.anims['cine.trqRecibo'] = {
  k: [
    [0, 'trqMao'], [14, { p: 'trqMao', hF: [52, -2] }, 'sine'],
    // joga o cigarro no chão: a brasa risca os três círculos
    [18, 'trqJogaCig', 'o'], [24, { p: 'trqJogaCig', hF: [40, 36] }, 'snap'], [40, { p: 'trqStand', aux: 0, nk: 7 }, 'o'],
    // os três sobem e apontam para ele; ele abre o caderninho e mostra a última linha
    [56, { p: 'trqStand', hd: -6, ln: 0 }, 'o'], [66, 'trqCaderno', 'o'], [74, { p: 'trqCaderno', hF: [46, -16] }, 'snap'], [86, { p: 'trqCaderno', hF: [40, -6], hd: 6 }, 'o'],
    // os credores brigam entre si: ele assiste e dá de ombros
    [100, 'trqDaOmbro', 'o'], [112, { p: 'trqDaOmbro', hB: [-24, 4], hF: [34, 2] }, 'snap'], [124, 'trqDaOmbro', 'o'], [150, { p: 'trqStand', aux: 0, nk: 7 }, 'sine'],
    // sai de lado e acende outro cigarro (a tampa estala)
    [172, { p: 'trqConcha', aux: 3 }, 'o'], [180, { p: 'trqConcha', hF: [16, -30] }, 'snap'], [192, { p: 'trqTraga', aux: 2 }, 'o'], [214, { p: 'trqTraga', hd: -14 }, 'sine'], [232, 'ready', 'sine'],
    [TRQ_X_FINAL, { p: 'ready', hd: 2 }], [268, { p: 'trqQueima', aux: 3 }, 'o'], [280, { p: 'trqQueima', hF: [30, -14] }, 'snap'], [292, { p: 'trqTraga', aux: 2 }, 'o'], [TRQ_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.trqRecibo = {
  len: TRQ_X_LEN, aAnim: 'cine.trqRecibo',
  vAnim: [[0, 'cineHit'], [16, 'trqXPreso'], [88, 'cineHitLoop'], [160, 'trqXPreso'], [196, 'trqSalgado']],
  setup(M, A, D) {
    trqInit(M, A);
    A.trqXGrim = A.trqGrim;
    const f = A.face, lim = trqLim() - 40;
    const vx = clamp(D.x, -lim + 220, lim - 220), mx = clamp(vx - f * 150, -lim, lim), side = clamp(vx - f * 290, -lim, lim);
    emit(M, 'trqXSetup', A, { target: D.slot, vx, mx, side: f, frases: trqBits(A.trqGrim) });
    return {
      a: [[0, A.x, 0], [16, mx, 0, 'o'], [160, mx, 0], [182, side, 0, 'o'], [TRQ_X_LEN, side, 0]],
      v: [[0, D.x, D.y], [16, vx, 0, 'o'], [86, vx, 0], [100, vx, -30, 'o'], [150, vx, -40], [196, vx, -40], [204, vx, -90, 'o'], [236, vx, -70, 'o'], [TRQ_X_FINAL - 1, vx, -30, 'o']],
    };
  },
  events: [
    [12, 'trqXAperto'], [20, 'trqXGiz'], [50, 'trqXTres'], [70, 'trqXCaderno'], [86, 'trqXBriga'],
    [90, 'dmg', { dmg: 22, fx: 'trqXGarra', sfx: 'trqXGarra', big: 1 }],
    [110, 'dmg', { dmg: 22, fx: 'trqXLivro', sfx: 'trqXLivro', big: 1 }],
    [130, 'dmg', { dmg: 26, fx: 'trqXBocas', sfx: 'trqXBocas', big: 1 }],
    [150, 'dmg', { dmg: 30, fx: 'trqXCinza', sfx: 'trqXCinza', big: 2 }],
    [170, 'trqXIsqueiro'], [196, 'trqXLetra'], [200, 'dmg', { dmg: 60, fx: 'trqXAgarra', sfx: 'trqXAgarra', big: 2 }],
    [244, 'trqXFinal'], [280, 'trqXQueima'],
  ],
  // o +2 por frase distinta que acertou no round e o "depois" (cigarro inteiro, palavra apagada; as marcas de sal ficam),
  // antes do golpe final e com piso de 1 de vida
  step(M, A, D, f) {
    if (f === 1 && A.trqWord) { A.trqWord = ''; A.trqWordT = 0; }
    if (f !== TRQ_X_FINAL - 1) return;
    const n = trqBits(A.trqXGrim);
    if (n > 0 && D.hp > 1) {
      const b = Math.min(n * TRQ_X_PER_FRASE, D.hp - 1);
      D.hp -= b; D.comboDmg += b;
      emit(M, 'trqXBonus', A, { target: D.slot, dmg: b, n, px: D.x, py: D.y - 120 });
    }
    A.trqCig = TRQ_CIG_MAX; A.trqLit = 1; A.trqCigT = 0; A.trqWord = ''; A.trqWordT = 0; A.trqXGrim = 0;
  },
  final: { f: TRQ_X_FINAL, semFenda: true, impact: { ink: [21, 17, 12], paper: [243, 210, 123] }, hit: { dmg: 110, stun: 44, kb: [760, -420], akb: [760, -460], wb: true, stop: 18, h: 'mid', fx: 'trqXFinalHit', sfx: 'trqXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [16, 'mid', 0.95], [44, 'victim', 1.15], [66, 'attacker', 1.35], [86, 'mid', 1.0], [90, 'victim', 1.2], [150, 'victim', 1.25], [168, 'attacker', 1.4],
    [196, 'mid', 1.05], [236, 'victim', 1.2], [TRQ_X_FINAL, 'victim', 1.35], [262, 'mid', 0.9], [276, 'attacker', 1.3], [TRQ_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Plano 'poke' com o alcance real dos punhos (range 130). O gancho fala palavra a palavra com AI.plan, nunca diz o que não
// pode pagar e lê o rival com o atraso do nível (AI.seen): palavras DE LONGE (≥ 320 u) ou com o rival caído, a frase fora do
// alcance de punição (VADE longe ou vindo, SURGE parado/caído, RETRO recuando; SAL › VADE contra tiros), VADE RETRO em quem
// bloqueia perto, a marca em quem vem, Outro Cigarro com o cigarro baixo e o rival longe. Medida: equilibrio.mjs.
const TRQ_AI_P = { word: 0.06, far: 0.03, ar: 0.6, frase: 0.4, fraseLonge: 0.75, hd: 0.25, hdCig: 44, hdCigAlto: 40, hb: 0.03, down: 0.12, marca: 0.05 };
const TRQ_AI_LONGE = 320, TRQ_AI_PERTO = 150;
function trqAiSeen(AI, O, back = 0) { return AI.seen[Math.max(0, AI.seen.length - 1 - Math.max(0, AI.cfg.react) - back)] || O; }
function trqAiSuper(AI, F, O, dist, Od) {
  if (F.meter < 100) return false;
  const C = charOf(F), cfg = AI.cfg;
  if (cfg.iq) return aiSmartSuper(AI, F, O, C, dist, Od);
  const good = oppRecovering(O) || (dist < moveReach(C, 'X') * 0.8 && aiRand(AI) < 0.05);
  return good && aiRand(AI) < cfg.superUse * 0.5;
}
// a ordem que fecha a frase com a matéria no ar (ou nada: sem cigarro, frase em recarga, rival perto demais)
function trqAiOrder(AI, M, F, O, Od, dist, R) {
  const w = F.trqWord, ok = ord => { const pid = TRQ_FRASES[w] && TRQ_FRASES[w][ord]; return pid && !(F.cd[pid] > 0) && F.trqCig >= TRQ_COST_FRASE && !(ord === 'RETRO' && F.cd.SB > 0); };
  const prev = trqAiSeen(AI, O, 4), vx = (Od.x - prev.x) * Math.sign(F.x - Od.x);
  const vin = vx > 2, foge = vx < -2, caido = Od.st === 'down' || Od.st === 'getup';
  const shots = M.projectiles.some(P => P.owner === O.slot && !P.dead && !PROJ[P.type].solid);
  if (dist < TRQ_AI_PERTO && !caido) return undefined;
  // FUMUS e AQUA de longe (320 a 560 u): o anel rasteiro e a onda benta vão até ele
  const longe = (w === 'FUMUS' || w === 'AQUA') && dist >= TRQ_AI_LONGE - 20 && ok('VADE');
  let pick = null;
  if (longe) pick = 'VADE';
  else if (w === 'SAL' && shots && ok('VADE')) pick = 'VADE';
  else if (foge && ok('RETRO')) pick = 'RETRO';
  else if ((caido || Od.st === 'block' || Od.st === 'idle') && ok('SURGE')) pick = 'SURGE';
  else if ((dist > 360 || vin) && ok('VADE')) pick = 'VADE';
  else if (ok('SURGE')) pick = 'SURGE';
  else if (ok('VADE')) pick = 'VADE';
  if (!pick || R() > (longe ? TRQ_AI_P.fraseLonge : TRQ_AI_P.frase)) return undefined;
  return aiPress(AI, F, pick === 'VADE' ? 'SF' : pick === 'SURGE' ? 'SU' : 'SB');
}
// diz uma matéria (no chão IGNIS ou SAL; no ar FUMUS ou AQUA, pulando antes)
function trqAiMateria(AI, F, R, air) {
  if (!air) return aiPress(AI, F, R() < 0.5 ? 'SN' : 'SD');
  const down = R() < 0.5 && F.trqCig >= TRQ_COST.AQUA + TRQ_COST_FRASE;
  AI.plan = [{ bits: IN.UP, n: 3 }, { bits: 0, n: 7 }, { bits: IN.SPECIAL | (down ? IN.DOWN : 0), n: 2 }, { bits: 0, n: 6 }];
  return IN.UP;
}
function trqAiHook(AI, M, F, O, dist) {
  if (F.trqRound !== M.round || !aiFree(F)) return undefined;
  const Od = trqAiSeen(AI, O), R = () => aiRand(AI);
  if (trqAiSuper(AI, F, O, dist, Od)) return IN.SUPER;
  if (Od.st === 'attack' && O.st === 'attack' && dist < 240) return undefined;
  const caido = Od.st === 'down' || Od.st === 'getup';
  const longe = dist > 300 || caido || oppRecovering(O);
  // nos níveis altos ele fala mais e queima mais: acende outro mais tarde (o Outro Cigarro fica de 0,2 a 0,5 por round)
  if ((!F.trqLit || F.trqCig < (AI.cfg.level >= 7 ? TRQ_AI_P.hdCigAlto : TRQ_AI_P.hdCig)) && longe && R() < TRQ_AI_P.hd) return aiPress(AI, F, 'HD');
  if (!F.trqLit) return undefined;
  const w = F.trqWordT > 0 ? F.trqWord : '';
  if (TRQ_IS_MATERIA[w]) {
    if (Od.y < -60 && dist < 240 && R() < 0.4) { AI.blockUntil = M.frame + TRQ_BLOCK_DROP + 2; return IN.BLOCK; }
    return trqAiOrder(AI, M, F, O, Od, dist, R);
  }
  // VADE no ar: vai buscar o VADE RETRO (o agarrão) em quem não ataca
  if (w === 'VADE' && dist < 240 && Od.st !== 'attack' && Od.y > -40 && !(F.cd.SVR > 0) && !(F.cd.SB > 0) && F.trqCig >= TRQ_COST_VR) return dist < 110 ? aiPress(AI, F, 'SB') : R() < 0.7 ? (O.x > F.x ? IN.RIGHT : IN.LEFT) : undefined;
  if (F.trqCig < TRQ_COST.IGNIS + TRQ_COST_FRASE) return undefined;
  if (caido && dist < 460 && R() < TRQ_AI_P.down) {
    AI.plan = [{ bits: IN.SPECIAL | IN.DOWN, n: 2 }, { bits: 0, n: 26 }, { bits: IN.SPECIAL | IN.UP, n: 2 }, { bits: 0, n: 8 }];
    return 0;
  }
  // o rival que ataca muito e vem de perto leva a marca (a volta o pune)
  const prev = trqAiSeen(AI, O, 4), vem = (Od.x - prev.x) * Math.sign(F.x - Od.x) > 2;
  if (vem && dist > 100 && dist < 170 && !(F.cd.SB > 0) && R() < TRQ_AI_P.marca) return aiPress(AI, F, 'SB');
  if (F.trqLast && !(F.cd.HB > 0) && dist > 120 && dist < 300 && R() < TRQ_AI_P.hb) return aiPress(AI, F, 'HB');
  if (dist >= TRQ_AI_LONGE && dist <= 560 && R() < TRQ_AI_P.word) return trqAiMateria(AI, F, R, R() < TRQ_AI_P.ar);
  if (dist > 560 && R() < TRQ_AI_P.far) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.constantino = {
  plan: 'poke', range: 130, keep: 260,
  poke: ['L1', 'LF', 'LD', 'K', 'KD'], far: ['SF'], mid: ['SD', 'HF'], approach: ['HF', 'KF', 'LF'], antiAir: ['HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'SN', 'SF'], ['LD', 'SD', 'SU'], ['L1', 'L2', 'SD', 'SB'], ['L1', 'L2', 'H'], ['K', 'HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  // a punição não usa palavra (sem cigarro ela vira Cadê o Fogo? no meio da rota)
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'H'], ['LD', 'LD2', 'LCD']],
  aiHook: trqAiHook,
};
