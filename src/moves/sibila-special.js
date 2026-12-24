// Sibila, o Oráculo dos Hábitos — especiais, as versões com Leitura ('~L', ocultas), o pesado ↓ e ←, os aéreos especiais,
// as cartas que voam e o supremo Eu Já Sabia com a cinemática. O caderno e o selo estão em moves/sibila.js.
'use strict';

// a carta cortante: 900 u/s por 29 quadros dá 430 u; com Leitura ela passa, freia, vira e volta para a mão
const SBL_CARD_V = 900, SBL_CARD_LIFE = 29, SBL_CARD_BACK = 96, SBL_CARD_TURN = 8;
const SBL_CARD_DMG = 46, SBL_CARD_DMG_L = 58, SBL_CARD_DMG_BACK = 32;

// ---------- poses dos especiais ----------
Object.assign(SBL_DEF.poses, sblPoses({
  // carta cortante: o pulso dobra atrás da orelha e o peteleco solta a carta reta
  sblFlickW: { hip: [-8, -84], ln: -10, hd: 8, hF: [-10, -30], hB: [30, 6], fF: [24, 0], fB: [-32, 0] },
  sblFlick: { hip: [16, -78], ln: 18, hd: -8, hF: [64, -10], hB: [-42, 14], fF: [52, 0], fB: [-32, 0], nk: 0, bl: 0.3 },
  sblFlickEnd: { hip: [8, -82], ln: 8, hd: 0, hF: [50, -2], hB: [-34, 24], fF: [42, 0], fB: [-30, 0], nk: 0.2 },
  // página virada: passo, o corpo gira como folha presa na lombada e o cotovelo sai com o outro pé na frente
  sblPageW: { hip: [-4, -82], ln: 4, hd: 2, hF: [22, 10], hB: [-30, 14], fF: [40, -6], fB: [-26, 0], bl: 0.4 },
  sblPageTurn: { hip: [10, -84], ln: 6, hd: 0, hF: [18, 8], hB: [-20, 4], fF: [16, 0], fB: [-14, -14], bl: 1 },
  sblPage: { hip: [26, -74], ln: 26, hd: -10, hF: [30, 8], hB: [44, -18], fF: [-36, 0], fB: [66, 0], bl: 0.7 },
  // selar: a mão aponta por cima da carta, os dedos fecham e o leque vira régua
  sblSealPoint: { hip: [-4, -87], ln: -6, hd: 0, hF: [58, -26], hB: [-28, 28], fF: [24, 0], fB: [-24, 0], cl: 0.6 },
  sblSealFist: { hip: [-6, -85], ln: -4, hd: 6, hF: [40, -18], hB: [-30, 22], fF: [26, 0], fB: [-26, 0], aux: 1, cl: 0.9, glow: 0.7 },
  // lente alta: agacha olhando para cima; a palma empurra o foco e as lentes abrem acima dela
  sblLensW: { hip: [-4, -64], ln: 4, hd: -18, hF: [24, 4], hB: [-28, 18], fF: [30, 0], fB: [-30, 0], cl: 0.5 },
  sblLens: { hip: [4, -92], ln: -10, hd: -28, hF: [22, -60], hB: [-24, 30], fF: [26, 0], fB: [-24, -4], cl: 1, glow: 0.8 },
  sblLensEnd: { hip: [0, -88], ln: -6, hd: -12, hF: [30, -40], hB: [-26, 28], fF: [24, 0], fB: [-24, 0], cl: 0.4 },
  // riscar do caderno: salta para trás com a mão cruzada no peito e risca o ar de dentro para fora
  sblEraseHop: { hip: [-10, -86], ln: -14, hd: 10, hF: [-12, 10], hB: [-30, 14], fF: [28, -16], fB: [-18, -24], bl: 0.4 },
  sblEraseW: { hip: [-14, -76], ln: -8, hd: 8, hF: [-22, 2], hB: [-26, 22], fF: [28, 0], fB: [-36, 0] },
  sblErase: { hip: [14, -74], ln: 20, hd: -6, hF: [64, -4], hB: [-44, 0], fF: [54, 0], fB: [-38, 0], bl: 0.4 },
  // rodapé: senta no calcanhar e a régua varre rente
  sblFootW: { hip: [-10, -58], ln: 12, hd: 4, hF: [-14, 34], hB: [-36, 14], fF: [32, 0], fB: [-32, 0], aux: 0.8 },
  sblFoot: { hip: [14, -46], ln: 30, hd: -4, hF: [58, 26], hB: [-46, -8], fF: [58, 0], fB: [-38, 0], aux: 1, bl: 0.4 },
  // capa dura: os dois braços abrem o casaco e o fecham à frente como as capas de um livro
  sblCoverW: { hip: [-8, -84], ln: -12, hd: 8, hF: [-6, -34], hB: [-50, -20], fF: [28, 0], fB: [-32, 0], bl: 1 },
  sblCover: { hip: [20, -76], ln: 20, hd: -6, hF: [56, -4], hB: [50, 8], fF: [56, 0], fB: [-36, 0], bl: 0.8 },
  // leque aberto: no ar, abre o leque de cima para baixo
  sblFanW: { hip: [0, -92], ln: -10, hd: 10, hF: [-8, -46], hB: [-34, -20], fF: [16, -40], fB: [-16, -36], bl: 0.5, aux: 0.5 },
  sblFan: { hip: [0, -90], ln: 24, hd: 0, hF: [52, 32], hB: [-48, -20], fF: [8, -44], fB: [-26, -40], bl: 0.9, nk: 0 },
  // ponto final: encolhe e estica um calcanhar para o chão
  sblDotW: { hip: [0, -96], ln: 0, hd: 6, hF: [28, -30], hB: [-28, -30], fF: [12, -58], fB: [-8, -54], bl: 0.5 },
  sblDot: { hip: [0, -92], ln: -4, hd: 14, hF: [30, -40], hB: [-32, -38], fF: [6, -4], fB: [-10, -58], bl: 1 },
  sblDotLand: { hip: [0, -58], ln: 14, hd: 12, hF: [36, 8], hB: [-40, 2], fF: [28, 0], fB: [-28, 0], bl: 0.3 },
  // ---- supremo ----
  sblKnowRaise: { hip: [-2, -89], ln: -8, hd: -4, hF: [20, -58], hB: [-24, 30], fF: [16, 0], fB: [-16, 0], cl: 1, glow: 1 },
  sblKnowTouch: { hip: [16, -82], ln: 12, hd: -2, hF: [62, -24], hB: [-32, 24], fF: [48, 0], fB: [-28, 0], cl: 1, glow: 1 },
  sblKnowLean: { hip: [-16, -82], ln: -22, hd: 16, hF: [54, -22], hB: [-26, 32], fF: [20, 0], fB: [-34, 0], cl: 0.6 },
  sblKnowNape: { hip: [0, -88], ln: 2, hd: 4, hF: [54, -28], hB: [-24, 30], fF: [14, 0], fB: [-14, 0], cl: 0.6 },
  sblKnowUnder: { hip: [-4, -50], ln: 8, hd: -10, hF: [54, -16], hB: [-26, 26], fF: [32, 0], fB: [-26, 0], cl: 0.6 },
  sblKnowSeat: { hip: [-4, -58], ln: -4, hd: 6, hF: [56, -22], hB: [12, 26], fF: [40, 0], fB: [24, 0], cl: 0.6 },
  sblKnowAbove: { hip: [0, -74], ln: 22, hd: 16, hF: [34, 48], hB: [-34, -10], fF: [14, -20], fB: [-12, -28], cl: 0.6, bl: 0.5 },
  sblKnowBlank: { hip: [-2, -88], ln: -4, hd: 6, hF: [36, -26], hB: [-24, 30], fF: [16, 0], fB: [-18, 0], cl: 0.2 },
  sblKnowStampW: { hip: [-10, -86], ln: -14, hd: 8, hF: [4, -60], hB: [-34, 8], fF: [24, 0], fB: [-30, 0], bl: 0.6 },
  sblKnowStamp: { hip: [22, -74], ln: 24, hd: -8, hF: [63, -10], hB: [-50, -14], fF: [62, 0], fB: [-40, 0], bl: 1, glow: 1 },
}));

// ---------- as cartas que voam ----------
const sblCardInit = (P, F, dy) => {
  P.x = F.x + F.face * 74; P.y = F.y + dy; P.vx = F.face * SBL_CARD_V; P.vy = 0;
};
PROJ.sblCarta = {
  w: 46, h: 26, life: SBL_CARD_LIFE, hits: 1,
  hit: { dmg: SBL_CARD_DMG, stun: 22, bstun: 15, kb: [300, 0], akb: [260, -300], stop: 6, h: 'mid', fx: 'sblCardHit', sfx: 'sblCard', chip: 4 },
  init(M, P, F) { sblCardInit(P, F, -122); },
};
// a versão da Leitura: atravessa, freia, vira e volta para a mão dela, acertando de novo pelas costas
PROJ.sblCartaVolta = {
  w: 50, h: 30, life: SBL_CARD_BACK, hits: 2, rehit: 12, pierce: true,
  hit: { dmg: SBL_CARD_DMG_L, stun: 34, bstun: 17, kb: [140, 0], akb: [120, -340], stop: 7, h: 'mid', fx: 'sblCardHit', sfx: 'sblCard', big: 1, chip: 5 },
  init(M, P, F) { sblCardInit(P, F, -122); P.o.dir = F.face; P.o.at = SBL_CARD_LIFE - SBL_CARD_TURN; P.o.home = 0; },
  step(M, P) {
    const F = M.fighters[P.owner], k = P.t - P.o.at;
    if (k <= 0) P.vx = P.o.dir * SBL_CARD_V;
    else if (k <= SBL_CARD_TURN * 2) P.vx = P.o.dir * SBL_CARD_V * (1 - k / SBL_CARD_TURN);
    if (k === SBL_CARD_TURN && !P.o.home) {
      P.o.home = 1; P.hits = 1; P.hitCD = 0;
      P.hitOverride = Object.assign({}, projHit(P), { dmg: SBL_CARD_DMG_BACK, stun: 26, kb: [260, 0], akb: [220, -320], big: 0 });
    }
    P.x += P.vx * DT; P.y += P.vy * DT;
    // de volta na mão
    if (P.o.home && k > SBL_CARD_TURN + 2 && (F.x - P.x) * P.o.dir > -40) { killProj(M, P, 'home'); emit(M, 'sblCatch', F, { px: P.x, py: P.y }); }
  },
  onContact(M, P, r) {
    // acertou na ida: mais alguns quadros e já freia; defendida: só cai
    if (!P.o.home && r === 'hit') P.o.at = Math.min(P.o.at, P.t + 5);
  },
};
// leque aberto: três cartas que descem em ângulos diferentes, um acerto cada
const SBL_FAN_VX = [250, 520, 800], SBL_FAN_VY = [1020, 940, 800];
PROJ.sblLeque = {
  w: 40, h: 40, life: 44, hits: 1,
  hit: { dmg: 22, stun: 18, bstun: 11, kb: [160, 0], akb: [140, -240], stop: 4, h: 'high', fx: 'sblCardHit', sfx: 'sblCard', chip: 2 },
  init(M, P, F, O, o) { P.x = F.x + F.face * 46; P.y = F.y - 92; P.vx = F.face * SBL_FAN_VX[o.k]; P.vy = SBL_FAN_VY[o.k]; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -8) { P.y = -8; killProj(M, P, 'floor'); }
  },
};

// ---------- os golpes ----------
const SBL_SN = {
  name: 'Carta Cortante', special: true, s: 13, a: 3, r: 18,
  desc: 'Dá um peteleco e a carta sai reta, cortando o que estiver a meia tela. Com uma Leitura ela atravessa o rival, faz a curva no ar e volta para a mão dela, acertando pelas costas.',
  anim: [[0, 'ready'], [6, { p: 'sblFlickW', gh: 0.1 }, 'o'], [11, { p: 'sblFlickW', hip: [-12, -83] }, 'sine'], [13, { p: 'sblFlick', gh: 0.8 }, 'snap'], [17, 'sblFlick'], [26, 'sblFlickEnd', 'o'], [34, 'ready', 'sine']],
  vel: [[0, 0], [12, 90], [16, 0]],
  hits: [], proj: [[13, 'sblCarta', {}]],
  ev: [[6, 'sblFlickW'], [13, 'sblFlickFx']],
  cancel: ['X'], cw: [15, 30],
};
const SBL_SF = {
  name: 'Página Virada', special: true, s: 14, a: 4, r: 19,
  desc: 'Avança e troca de pé no meio do passo, virando o corpo como uma folha, e acerta com o cotovelo do outro lado. Com uma Leitura, os projéteis passam por ela do começo do giro até o golpe.',
  anim: [[0, 'ready'], [4, { p: 'sblPageW', gh: 0.2 }, 'o'], [8, { p: 'sblPageTurn', turn: 0.9, gh: 0.7 }, 'sine'], [12, { p: 'sblPageTurn', turn: 1.8, gh: 0.7 }, 'sine'], [14, { p: 'sblPage', turn: 2, gh: 1 }, 'snap'], [15, { p: 'sblPage', turn: 0 }, 'h'],
    [18, 'sblPage'], [28, { p: 'sblJabEnd' }, 'o'], [37, 'ready', 'sine']],
  vel: [[0, 0], [3, 420], [6, 720], [14, 460], [18, 60], [21, 0]],
  hits: [{ f: 14, n: 4, box: [0, -172, 104, 110], dmg: 62, stun: 26, bstun: 18, kb: [480, 0], akb: [420, -320], stop: 8, h: 'mid', fx: 'sblPage', sfx: 'sblPageHit', big: 1, chip: 5 }],
  ev: [[4, 'sblPageFx'], [14, 'sblElbowFx']],
  cancel: ['X'], cw: [14, 32],
};
const SBL_SU = {
  name: 'Lente Alta', special: true, s: 9, a: 6, r: 23,
  desc: 'As três lentes da máscara crescem acima dela e focam a luz num ponto só: tira do ar quem vem por cima. Com uma Leitura, o foco sai três quadros mais cedo.',
  anim: [[0, 'ready'], [5, { p: 'sblLensW', gh: 0.2 }, 'o'], [9, { p: 'sblLens', gh: 0.8 }, 'snap'], [15, 'sblLens'], [26, 'sblLensEnd', 'o'], [38, 'ready', 'sine']],
  vel: [[0, 0], [8, 120], [12, 0]],
  hits: [{ f: 9, n: 6, box: [-34, -330, 150, 270], dmg: 62, stun: 34, bstun: 15, kb: [130, -1020], akb: [130, -980], stop: 9, h: 'mid', fx: 'sblLens', sfx: 'sblLensHit', big: 1, chip: 5 }],
  ev: [[2, 'sblGearFx'], [9, 'sblLensFx']],
  cancel: ['X'], cw: [14, 32],
};
const SBL_HB = {
  name: 'Capa Dura', s: 11, a: 5, r: 21,
  desc: 'Abre o casaco, mostra as páginas do forro e o fecha no rival como as capas de um livro: empurra para longe quem colou nela. Com uma Leitura, o empurrão joga na parede e quica.',
  anim: [[0, 'ready'], [6, { p: 'sblCoverW', gh: 0.2 }, 'o'], [9, { p: 'sblCoverW', hip: [-12, -83] }, 'sine'], [11, { p: 'sblCover', gh: 1 }, 'snap'], [16, 'sblCover'], [26, { p: 'sblStampEnd', bl: 0.2 }, 'o'], [37, 'ready', 'sine']],
  vel: [[0, 0], [9, 0], [10, 420], [14, 40], [16, 0]],
  hits: [{ f: 11, n: 5, box: [0, -180, 130, 180], dmg: 54, stun: 26, bstun: 16, kb: [760, -40], akb: [700, -320], stop: 9, h: 'mid', fx: 'sblCover', sfx: 'sblBook', big: 1, chip: 5, react: 'sblPressed' }],
  ev: [[6, 'sblOpenFx'], [11, 'sblCoverFx']],
  cancel: ['S', 'X'], cw: [11, 30],
};
// a versão com Leitura de um golpe: +25% de dano e o traço extra, num objeto novo
function sblReadOf(mv, o) {
  const out = Object.assign({}, mv, { name: mv.name + ' (Leitura)', hidden: true }, o);
  delete out.desc;
  return out;
}
const sblReadHits = (mv, o) => mv.hits.map(h => Object.assign({}, h, { dmg: Math.round(h.dmg * 1.25) }, o));
// adianta em d quadros tudo o que vem depois do preparo
const sblSooner = (list, d, from) => list.map(k => (k[0] >= from ? [k[0] - d, ...k.slice(1)] : k));

Object.assign(MOVES.sibila, {
  SN: Object.assign({ sblRead: true }, SBL_SN),
  'SN~L': sblReadOf(SBL_SN, { proj: [[13, 'sblCartaVolta', {}]], ev: [[6, 'sblFlickW'], [6, 'sblReadFx'], [13, 'sblFlickFx']] }),
  SF: Object.assign({ sblRead: true }, SBL_SF),
  'SF~L': sblReadOf(SBL_SF, { pinv: [2, 20], hits: sblReadHits(SBL_SF), ev: [[2, 'sblReadFx'], [4, 'sblPageFx'], [14, 'sblElbowFx']] }),
  // o selo: o quadro 10 pede; o gerente fecha com a carta que está à vista (moves/sibila.js)
  SD: {
    name: 'Selar a Carta', special: true, s: SBL_SEAL_F, a: 2, r: 16, cd: SBL_SEAL_CD,
    desc: 'Fecha o punho e a carta sobre a cabeça do rival fica selada por 70 quadros. Se ele fizer o que ela mostra, rende uma Leitura e segura um golpe. Se fizer outra coisa, a carta rasga e ela fica exposta por um segundo.',
    anim: [[0, 'ready'], [6, { p: 'sblSealPoint', gh: 0.1 }, 'o'], [8, 'sblSealPoint'], [10, 'sblSealFist', 'snap'], [18, { p: 'sblSealFist', glow: 0.2 }], [28, 'ready', 'sine']],
    hits: [],
    ev: [[2, 'sblGearFx'], [10, 'sblSealFx']],
    script(M, F, O, f) { if (f === SBL_SEAL_F) F.sblAsk = 1; },
    cancel: ['X'], cw: [12, 28],
  },
  SU: Object.assign({ sblRead: true }, SBL_SU),
  'SU~L': sblReadOf(SBL_SU, {
    s: 6, hits: sblReadHits(SBL_SU, { f: 6 }), cw: [11, 29],
    anim: [[0, 'ready'], [3, { p: 'sblLensW', gh: 0.4 }, 'o'], ...sblSooner(SBL_SU.anim.slice(2), 3, 0)], vel: [[0, 0], [5, 120], [9, 0]],
    ev: [[1, 'sblReadFx'], [2, 'sblGearFx'], [6, 'sblLensFx']],
  }),
  SB: {
    name: 'Riscar do Caderno', special: true, s: 17, a: 4, r: 19,
    desc: 'Salta para trás e risca do caderno a última ação que anotou: a carta sobre o rival muda. No fim do salto a pena corta o ar à frente, num golpe comprido e fraco.',
    anim: [[0, 'ready'], [3, { p: 'sblEraseHop', gh: 0.3 }, 'o'], [9, 'sblEraseHop'], [14, { p: 'sblEraseW', gh: 0.1 }, 'o'], [17, { p: 'sblErase', gh: 1 }, 'snap'], [21, 'sblErase'], [30, 'sblFlickEnd', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [1, -660], [9, -420], [12, 0], [15, 300], [19, 0]],
    inv: [2, 8],
    hits: [{ f: 17, n: 4, box: [10, -150, 200, 56], dmg: 38, stun: 20, bstun: 13, kb: [420, 0], stop: 6, h: 'mid', fx: 'sblScratch', sfx: 'sblPencil', chip: 3 }],
    ev: [[1, 'sblHopFx'], [8, 'sblEraseFx'], [17, 'sblScratchFx']],
    script(M, F, O, f) {
      if (f !== 8 || F.sblH[1] < 0) return;
      const s = F.sblH[1];
      sblErase(F, s); sblPredict(F);
      emit(M, 'sblErased', F, { sym: s, target: O.slot });
    },
    cancel: ['X'], cw: [17, 32],
  },
  HD: {
    name: 'Rodapé', s: 14, a: 4, r: 20,
    desc: 'Senta sobre o calcanhar e varre o chão com as oito cartas alinhadas como uma régua. Derruba quem ficou parado na ponta do alcance.',
    anim: [[0, 'ready'], [7, { p: 'sblFootW', gh: 0.1 }, 'o'], [12, { p: 'sblFootW', hip: [-14, -56] }, 'sine'], [14, { p: 'sblFoot', gh: 1 }, 'snap'], [18, 'sblFoot'], [28, { p: 'sblFootW', aux: 0.2 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [13, 240], [16, 0]],
    hits: [{ f: 14, n: 4, box: [16, -62, 204, 62], dmg: 58, stun: 25, bstun: 18, kb: [240, 0], kd: true, stop: 8, h: 'low', fx: 'sblRulerLow', sfx: 'sblRuler', big: 1, chip: 5 }],
    ev: [[7, 'sblAlignFx'], [14, 'sblFootnoteFx']],
    cancel: ['S', 'X'], cw: [14, 33],
  },
  HB: Object.assign({ sblRead: true }, SBL_HB),
  'HB~L': sblReadOf(SBL_HB, { hits: sblReadHits(SBL_HB, { wb: true, kb: [980, -160], akb: [900, -340] }), ev: [[3, 'sblReadFx'], [6, 'sblOpenFx'], [11, 'sblCoverFx']] }),
  JS: {
    name: 'Leque Aberto', special: true, s: 9, a: 4, r: 16, air: true, landLag: 8,
    desc: 'No ar, abre o leque para baixo e solta três cartas em ângulos diferentes. Cada uma acerta uma vez: de perto pegam todas, de longe só a última.',
    anim: [[0, 'sblFall'], [5, { p: 'sblFanW', gh: 0.2 }, 'o'], [9, { p: 'sblFan', gh: 0.8 }, 'snap'], [14, 'sblFan'], [29, 'sblFall', 'sine']],
    impulse: [[9, -120, -260]],
    hits: [], proj: [[9, 'sblLeque', { k: 0 }], [10, 'sblLeque', { k: 1 }], [11, 'sblLeque', { k: 2 }]],
    ev: [[5, 'sblCoatFx'], [9, 'sblFanFx']],
  },
  JSD: {
    name: 'Ponto Final', special: true, s: 7, a: 26, r: 12, air: true, landEnds: true, landLag: 15,
    desc: 'Encolhe as pernas e desce reto com o calcanhar da bota, como quem crava o ponto no fim da frase. Quem estiver embaixo vai para o chão. Se errar, ela fica parada onde caiu.',
    anim: [[0, 'sblFall'], [4, { p: 'sblDotW', gh: 0.3 }, 'o'], [7, { p: 'sblDot', gh: 1 }, 'snap'], [33, { p: 'sblDot', gh: 0.7 }], [38, 'sblDotLand', 'o'], [45, 'ready', 'sine']],
    impulse: [[7, 1500, 60]],
    hits: [{ f: 7, n: 26, seg: SBL_LEG, pad: 28, dmg: 58, stun: 24, bstun: 14, kb: [200, 0], akb: [140, 760], gb: true, stop: 8, h: 'high', fx: 'sblHeelBig', sfx: 'sblHeelBig', big: 1, chip: 4 }],
    ev: [[4, 'sblCoatFx'], [7, 'sblDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'sblDotFx', mv: 'JSD' }); },
  },
});

// ---------- supremo: Eu Já Sabia ----------
// 14 da abertura + 4 toques de 32 + 126 do carimbo = 268
const SBL_X_OPEN = 14, SBL_X_TOUCH = 32, SBL_X_FINAL_DMG = 126;
const SBL_X_DEAL = 10, SBL_X_BEAT0 = 46, SBL_X_GAP = 27, SBL_X_HIT = 15, SBL_X_BEATS = 4;
const SBL_X_AT = Array.from({ length: SBL_X_BEATS }, (_, k) => SBL_X_BEAT0 + k * SBL_X_GAP);
const SBL_X_BLANK = SBL_X_AT[SBL_X_BEATS - 1] + SBL_X_GAP, SBL_X_FINAL = SBL_X_BLANK + 26, SBL_X_LEN = SBL_X_FINAL + 38;
// onde ela já está para cada ação do rival: à frente dele (+) ou atrás (−), a altura, a pose e o lado para onde olha
const SBL_X_SPOT = [
  { dx: 118, y: 0, p: 'sblKnowLean' },     // leve: o corpo já saiu da linha do golpe
  { dx: -74, y: 0, p: 'sblKnowNape' },     // pesado: já está atrás, com a carta na nuca
  { dx: 92, y: 0, p: 'sblKnowUnder' },     // chute: já está embaixo da perna
  { dx: -104, y: 0, p: 'sblKnowSeat' },    // especial: sentada atrás dele, esperando passar
  { dx: 34, y: -212, p: 'sblKnowAbove' },  // pulo: já está em cima
  { dx: -66, y: 0, p: 'sblKnowNape' },     // guarda: do lado que ele não cobre
  { dx: 96, y: 0, p: 'sblKnowNape' },      // avanço: a carta espera na altura do rosto
  { dx: -112, y: 0, p: 'sblKnowLean' },    // recuo: onde ele ia chegar
];
MOVES.sibila.X = {
  name: 'Eu Já Sabia', super: true, special: true, freeze: 18, s: 15, a: 8, r: 26,
  desc: 'Um toque de carta na testa e o tempo para. Oito cartas mostram o que o rival mais fez nesta partida; ele tenta as quatro primeiras e ela já está no lugar certo em todas. A última carta é em branco.',
  anim: [[0, 'ready'], [6, { p: 'sblKnowRaise', gh: 0.2 }, 'o'], [13, { p: 'sblKnowRaise', hF: [16, -60] }, 'sine'], [15, { p: 'sblKnowTouch', gh: 1 }, 'snap'], [23, 'sblKnowTouch'], [36, 'sblJabEnd', 'o'], [49, 'ready', 'sine']],
  vel: [[0, 0], [11, 0], [13, 700], [19, 0]],
  hits: [{ f: 15, n: 8, box: [-50, -210, 310, 210], dmg: SBL_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'sblXTouch', sfx: 'sblXTouch', chip: 24, g: 60, big: 2, cine: 'sblEuJaSabia' }],
  ev: [[2, 'sblSupremeCallFx'], [15, 'sblSupremeTouchFx']],
};

// as ações do rival, da mais usada para a menos (empate: ordem fixa)
function sblTallyOrder(F) {
  const left = [0, 1, 2, 3, 4, 5, 6, 7], out = [];
  while (left.length) {
    let b = 0;
    for (let i = 1; i < left.length; i++) if (F.sblTally[left[i]] > F.sblTally[left[b]]) b = i;
    out.push(left[b]); left.splice(b, 1);
  }
  return out;
}

// uma animação por batida possível: chega antes, espera imóvel e toca
for (let s = 0; s < SBL_SYMS; s++) {
  const p = SBL_X_SPOT[s].p;
  SBL_DEF.anims['cine.sbl' + s] = {
    k: [[0, { p: 'sblPageTurn', gh: 0.9 }], [6, { p, nk: 1, gh: 0.3 }, 'o'], [SBL_X_HIT - 3, { p, gh: 0 }], [SBL_X_HIT, { p, glow: 1, sq: 1.02 }, 'snap'], [SBL_X_GAP, { p, glow: 0.2 }, 'sine']],
    blend: 2,
  };
}
SBL_DEF.anims['cine.sblOpen'] = {
  k: [[0, 'sblKnowTouch'], [12, { p: 'sblKnowTouch', hF: [58, -20] }, 'sine'], [26, { p: 'sblStand', cl: 0.8, nk: 0 }, 'io'], [SBL_X_BEAT0, { p: 'sblStand', cl: 1, nk: 0 }, 'sine']], blend: 2,
};
SBL_DEF.anims['cine.sblEnd'] = {
  k: [[0, { p: 'sblPageTurn', gh: 0.6 }], [7, { p: 'sblKnowBlank', nk: 1 }, 'o'], [15, { p: 'sblKnowBlank', hd: 2 }, 'sine'], [22, { p: 'sblKnowStampW', gh: 0.4 }, 'o'], [26, { p: 'sblKnowStamp', gh: 1 }, 'snap'],
    [38, 'sblKnowStamp'], [50, { p: 'sblStand', nk: 0.6 }, 'io'], [SBL_X_LEN - SBL_X_BLANK, 'ready', 'sine']], blend: 2,
};

CINE.sblEuJaSabia = {
  len: SBL_X_LEN, aAnim: 'cine.sblOpen',
  vAnim: [[0, 'cineHit'], [SBL_X_DEAL, 'sblFrozen'], [SBL_X_FINAL - 1, 'cineHit']],
  setup(M, A, D) {
    sblInit(M, A);
    const f = A.face, lim = sblLim() - 190, order = sblTallyOrder(A);
    // o rival para longe das paredes: ela precisa caber dos dois lados
    const vx = clamp(A.x + f * 130, -lim, lim), aKeys = [[0, A.x, 0], [14, vx - f * 130, 0, 'o']];
    SBL_X_AT.forEach((t, k) => {
      const s = SBL_X_SPOT[order[k]], x = vx - f * s.dx;
      const prev = aKeys[aKeys.length - 1];
      aKeys.push([t, prev[1], prev[2]], [t + 5, x, s.y, 'o']);
    });
    const last = aKeys[aKeys.length - 1];
    aKeys.push([SBL_X_BLANK, last[1], last[2]], [SBL_X_BLANK + 6, vx - f * 112, 0, 'o'], [SBL_X_FINAL - 3, vx - f * 116, 0, 'sine'], [SBL_X_FINAL, vx - f * 84, 0, 'o'], [SBL_X_LEN, vx - f * 84, 0]);
    emit(M, 'sblXSetup', A, { target: D.slot, side: f, vx, order, tally: order.map(s => A.sblTally[s]) });
    A.sblXo = order; A.sblXv = vx;
    return { a: aKeys, v: [[0, D.x, D.y], [SBL_X_DEAL, vx, 0, 'o'], [SBL_X_FINAL, vx, 0]] };
  },
  // a pose de cada batida depende da carta; ela sempre olha para ele
  step(M, A, D, f) {
    const k = SBL_X_AT.indexOf(f);
    if (k >= 0) playAnim(A, 'cine.sbl' + A.sblXo[k]);
    if (f === SBL_X_BLANK) playAnim(A, 'cine.sblEnd');
    if (f < SBL_X_FINAL) A.face = sblSide(A.sblXv - A.x, M.cine.face);
  },
  events: [
    [2, 'sblXInk'], [SBL_X_DEAL, 'sblXDeal'],
    ...SBL_X_AT.map((f, k) => [f, 'sblXTry', { k }]),
    ...SBL_X_AT.map((f, k) => [f + SBL_X_HIT, 'dmg', { dmg: SBL_X_TOUCH, fx: 'sblXMark', sfx: 'sblXMark' + k, big: k === 3 ? 1 : 0 }]),
    [SBL_X_BLANK, 'sblXBlank'], [SBL_X_FINAL - 5, 'sblXHush'],
  ],
  final: { f: SBL_X_FINAL, hit: { dmg: SBL_X_FINAL_DMG, stun: 44, kb: [900, -520], akb: [900, -560], wb: true, stop: 20, h: 'mid', fx: 'sblXFinal', sfx: 'sblXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [SBL_X_DEAL, 'mid', 0.86], [SBL_X_BEAT0, 'mid', 1.0], [SBL_X_BLANK, 'mid', 1.06], [SBL_X_FINAL - 4, 'mid', 1.2], [SBL_X_FINAL, 'victim', 1.05], [SBL_X_LEN, 'mid', 1.0]],
};
// o rival parado no meio do gesto: o tempo dele não anda
Object.assign(GENERIC_ANIMS, { sblFrozen: { k: [[0, { p: 'hit', ln: -14, hd: -10 }], [200, { p: 'hit', ln: -14, hd: -10 }]], blend: 4 } });
