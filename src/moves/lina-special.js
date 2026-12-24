// Lina — especiais, a Linha Esticada (corte comum e as duas rasantes), o mergulho, o supremo e a IA. A carta selada voa
// curta e ela segue a pé; o correio expresso passa baixo por quem espera o salto; dobrar o papel raspa as canelas; o
// vento de partida abre a pipa de baixo para cima (sem armar viagem); o porte devolvido salta para trás com o pé
// estendido; o selo no chão derruba quem está perto; a mala cheia gira pelas costas. A cinemática do supremo está em
// lina-extra.js.
'use strict';

const LNA_X_OPEN = 30;

Object.assign(LNA_DEF.poses, lnaPoses({
  // carta selada: tira a carta da bolsa e a lança de pulso, rente
  lnaThrowW: { hip: [-8, -76], ln: -4, hd: 2, hF: [18, 14], hB: [-4, 18], fF: [32, 0], fB: [-40, 0] },
  lnaThrowPull: { hip: [-10, -76], ln: -8, hd: 4, hF: [-16, 6], hB: [-2, 16], fF: [30, 0], fB: [-42, 0] },
  lnaThrow: { hip: [12, -74], ln: 18, hd: -8, hF: [62, -22], hB: [-22, 14], fF: [52, 0], fB: [-34, -4] },
  // correio expresso: baixa, o ombro da bolsa à frente, corre rente
  lnaExpressW: { hip: [-10, -60], ln: 28, hd: -6, hF: [12, 26], hB: [-24, 14], fF: [34, 0], fB: [-48, 0] },
  lnaExpress: { hip: [20, -56], ln: 44, hd: -16, hF: [18, 30], hB: [-20, 20], fF: [62, 0], fB: [-40, -14] },
  lnaExpressEnd: { hip: [16, -62], ln: 30, hd: -10, hF: [26, 22], hB: [-16, 18], fF: [58, 0], fB: [-36, 0] },
  // dobrar o papel: agacha, fecha a armação e a vareta raspa as canelas
  lnaFoldW: { hip: [-4, -50], ln: 22, hd: -4, hF: [-8, -30], hB: [-18, -26], fF: [34, 0], fB: [-36, 0], nk: 1 },
  lnaFoldSweep: { hip: [8, -36], ln: 34, hd: -10, hF: [62, 26], hB: [-24, 18], fF: [58, 0], fB: [-36, 0], nk: 1 },
  lnaFoldEnd: { hip: [6, -40], ln: 30, hd: -8, hF: [48, 34], hB: [-20, 20], fF: [54, 0], fB: [-36, 0], nk: 1 },
  // vento de partida: a pipa abre de baixo para cima e a palma sobe com ela
  lnaWindW: { hip: [-4, -54], ln: 20, hd: 4, hF: [20, 28], hB: [-10, 24], fF: [34, 0], fB: [-36, 0], aux: 0.3 },
  lnaWind: { hip: [6, -92], ln: -10, hd: -22, hF: [30, -58], hB: [-10, -54], fF: [36, 0], fB: [-28, -6], aux: 1 },
  lnaWindTop: { hip: [4, -94], ln: -14, hd: -24, hF: [20, -62], hB: [-14, -58], fF: [34, 0], fB: [-26, -8], aux: 1 },
  // porte devolvido: salta para trás com o pé da frente estendido
  lnaHopKickW: { hip: [-10, -70], ln: 10, hd: 2, hF: [20, -6], hB: [-24, 8], fF: [28, 0], fB: [-38, 0] },
  lnaHopKick: { hip: [-14, -92], ln: -22, hd: 6, hF: [10, -26], hB: [-34, -14], fF: [78, -58], fB: [-30, -24] },
  lnaHopKickEnd: { hip: [-12, -90], ln: -12, hd: 4, hF: [18, -18], hB: [-30, -8], fF: [40, -36], fB: [-28, -20] },
  // selo no chão: ergue o joelho até o peito e esmaga o lacre com o calcanhar
  lnaSealW: { hip: [-4, -86], ln: -10, hd: 6, hF: [22, -26], hB: [-26, -10], fF: [16, -70], fB: [-26, 0] },
  lnaSealStomp: { hip: [10, -56], ln: 30, hd: -6, hF: [36, 6], hB: [-30, 14], fF: [64, 0], fB: [-30, 0] },
  // mala cheia: gira a bolsa pelas costas pela alça e a traz de volta batendo
  lnaBagW: { hip: [-10, -76], ln: -18, hd: 10, hF: [18, -4], hB: [-48, 6], fF: [30, 0], fB: [-42, 0], turn: 0.4 },
  lnaBagSwing: { hip: [14, -72], ln: 24, hd: -8, hF: [10, 10], hB: [60, -8], fF: [54, 0], fB: [-34, -4], turn: 0 },
  lnaBagEnd: { hip: [10, -74], ln: 16, hd: -6, hF: [16, 10], hB: [46, 10], fF: [50, 0], fB: [-34, 0] },
  // linha esticada, corte comum: a pipa dobrada sai das costas e corta como lâmina de papel
  lnaKiteCutW: { hip: [0, -92], ln: -12, hd: 6, hF: [-8, -52], hB: [-24, -10], fF: [20, -38], fB: [-12, -20], pl: 1 },
  lnaKiteCut: { hip: [0, -88], ln: 26, hd: -10, hF: [56, 18], hB: [-28, 8], fF: [24, -36], fB: [-14, -14], pl: 1 },
  // a rasante: a armação abre de estalo, ela segura a barra por cima da cabeça e a perna da frente conduz rente
  lnaOpenW: { hip: [-4, -60], ln: 4, hd: -6, hF: [8, -56], hB: [-6, -58], fF: [24, -10], fB: [-20, -4], aux: 0.7 },
  lnaGlide: { hip: [-6, -46], ln: 18, hd: -16, hF: [12, -58], hB: [-4, -60], fF: [46, 24], fB: [-46, -14], aux: 1 },
  lnaGlideEnd: { hip: [-4, -58], ln: 10, hd: -8, hF: [10, -56], hB: [-6, -58], fF: [26, 2], fB: [-30, -10], aux: 0.8 },
  // entrega em mãos: fecha a pipa e mergulha com os dois pés
  lnaDiveW: { hip: [0, -96], ln: -8, hd: 8, hF: [16, -44], hB: [-20, -40], fF: [10, -56], fB: [-8, -50] },
  lnaDive: { hip: [0, -94], ln: -24, hd: 10, hF: [-10, -50], hB: [-26, -44], fF: [44, -6], fB: [30, -2] },
  // supremo: a joelhada voadora
  lnaXKneeW: { hip: [-8, -70], ln: 20, hd: -6, hF: [22, 8], hB: [-30, 10], fF: [30, 0], fB: [-46, 0] },
  lnaXKnee: { hip: [8, -96], ln: -6, hd: -6, hF: [20, -24], hB: [-34, -10], fF: [50, -58], fB: [-30, -30], aux: 0.3 },
}));

Object.assign(MOVES.lina, {
  SN: {
    name: 'Carta Selada', special: true, s: 10, a: 2, r: 20,
    desc: 'Tira uma carta lacrada da bolsa e a lança de pulso, rente, a 760 u/s por 24 quadros (cerca de 290 u). Bloqueável; uma carta por vez, e Lina segue a pé atrás dela para pressionar.',
    anim: [[0, 'ready'], [4, { p: 'lnaThrowW', gh: 0.1 }, 'o'], [8, 'lnaThrowPull', 'sine'], [10, { p: 'lnaThrow', gh: 0.6 }, 'snap'], [14, 'lnaThrow'], [22, 'lnaJabEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [18, 0], [22, 300], [30, 0]],
    proj: [[10, 'lnaCarta']],
    ev: [[4, 'lnaBagOpenFx'], [10, 'lnaThrowFx']],
    cancel: ['X'], cw: [10, 28], whiffCancel: false,
  },
  SF: {
    name: 'Correio Expresso', special: true, s: 8, a: 8, r: 18,
    desc: 'Passada baixa e longa com o ombro da bolsa na frente, a 820 u/s: passa por baixo de golpes altos e alcança quem espera o salto. Defendida, para colada no rival.',
    anim: [[0, 'ready'], [4, { p: 'lnaExpressW', gh: 0.2 }, 'o'], [8, { p: 'lnaExpress', gh: 1 }, 'snap'], [16, { p: 'lnaExpress', gh: 0.8 }], [22, 'lnaExpressEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [8, 820], [15, 820], [18, 200], [20, 0]],
    hits: [{ f: 8, n: 8, seg: LNA_BODY, pad: 30, dmg: 70, stun: 26, bstun: 15, kb: [520, 0], stop: 8, h: 'mid', fx: 'lnaShoulder', sfx: 'lnaBag', big: 1, chip: 5 }],
    ev: [[6, 'lnaRushFx'], [8, 'lnaExpressFx']],
    cancel: ['X'], cw: [8, 26],
  },
  SD: {
    name: 'Dobrar o Papel', special: true, s: 9, a: 4, r: 20,
    desc: 'Agacha, fecha a armação da pipa num estalo e raspa as canelas do rival com uma vareta: golpe baixo que derruba. Erra feio contra quem salta.',
    anim: [[0, 'ready'], [4, { p: 'lnaFoldW', gh: 0.2 }, 'o'], [9, { p: 'lnaFoldSweep', gh: 0.9 }, 'snap'], [13, 'lnaFoldSweep'], [21, 'lnaFoldEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [9, 120], [11, 0]],
    hits: [{ f: 9, n: 4, box: [18, -48, 134, 48], dmg: 60, stun: 24, bstun: 14, kb: [240, 0], kd: true, stop: 7, h: 'low', fx: 'lnaRod', sfx: 'lnaRodLow', big: 1, chip: 4 }],
    ev: [[4, 'lnaFoldFx'], [9, 'lnaRodLowFx']],
    cancel: ['X'], cw: [9, 26],
  },
  SU: {
    name: 'Vento de Partida', special: true, s: 6, a: 6, r: 22,
    desc: 'Abre a pipa de baixo para cima e a palma sobe junto: intercepta saltos e lança. Lina continua no chão e o golpe não arma viagem.',
    anim: [[0, 'ready'], [3, { p: 'lnaWindW', gh: 0.3 }, 'o'], [6, { p: 'lnaWind', gh: 1 }, 'snap'], [12, 'lnaWindTop'], [20, { p: 'lnaWindTop', aux: 0.5, gh: 0.2 }, 'sine'], [34, { p: 'ready', aux: 0 }, 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 6, box: [-12, -262, 128, 222], dmg: 72, stun: 30, bstun: 15, kb: [90, -980], akb: [90, -980], stop: 9, h: 'mid', fx: 'lnaWind', sfx: 'lnaWindHit', big: 1, chip: 5 }],
    ev: [[3, 'lnaWindUpFx'], [6, 'lnaWindFx']],
    cancel: ['X'], cw: [6, 26],
  },
  SB: {
    name: 'Porte Devolvido', special: true, s: 5, a: 5, r: 16, cd: 40, landEnds: true, landLag: 6,
    desc: 'Salta um passo curto para trás (cerca de 150 u) enquanto estende o pé da frente: devolve quem vem correndo. Recarga de 40 quadros; não arma nem renova viagem.',
    anim: [[0, 'ready'], [2, { p: 'lnaHopKickW', gh: 0.2 }, 'o'], [5, { p: 'lnaHopKick', gh: 0.7 }, 'snap'], [10, 'lnaHopKick'], [16, 'lnaHopKickEnd', 'o'], [26, { p: 'lnaFall', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, -120], [6, -620], [18, -520], [21, 0]],
    impulse: [[1, -560]],
    hits: [{ f: 5, n: 5, seg: LNA_LEG_HIP_F, pad: 22, dmg: 56, stun: 22, bstun: 14, kb: [460, 0], stop: 7, h: 'mid', fx: 'lnaKick', sfx: 'lnaKick' }],
    ev: [[1, 'lnaHopFx'], [5, 'lnaKickFx']],
    cancel: ['X'], cw: [5, 18],
  },
  HD: {
    name: 'Selo no Chão', special: true, s: 14, a: 4, r: 22,
    desc: 'Ergue o joelho até o peito e esmaga o lacre no chão com o calcanhar: o tremor baixo derruba quem está perto. Lento; erra em quem já saltou.',
    anim: [[0, 'ready'], [6, { p: 'lnaSealW', gh: 0.1 }, 'o'], [12, { p: 'lnaSealW', hip: [-4, -88] }, 'sine'], [14, { p: 'lnaSealStomp', gh: 1, sq: 0.94 }, 'snap'], [18, { p: 'lnaSealStomp', sq: 1 }], [27, 'lnaLand', 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 240], [16, 0]],
    hits: [{ f: 14, n: 4, box: [6, -62, 112, 62], dmg: 80, stun: 26, bstun: 16, kb: [200, 0], kd: true, stop: 10, h: 'low', fx: 'lnaSeal', sfx: 'lnaStampHeavy', big: 2, chip: 6 }],
    ev: [[6, 'lnaKneeUpFx'], [14, 'lnaSealGroundFx']],
    cancel: ['X'], cw: [14, 30],
  },
  HB: {
    name: 'Mala Cheia', special: true, s: 10, a: 5, r: 20,
    desc: 'Gira a bolsa de cartas pelas costas pela alça e a traz de volta batendo: empurrão longo que afasta o rival e abre espaço para subir.',
    anim: [[0, 'ready'], [5, { p: 'lnaBagW', gh: 0.2 }, 'o'], [10, { p: 'lnaBagSwing', gh: 1 }, 'snap'], [15, 'lnaBagSwing'], [23, 'lnaBagEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, -60], [9, 60], [13, 0]],
    hits: [{ f: 10, n: 5, box: [0, -156, 152, 118], dmg: 76, stun: 26, bstun: 16, kb: [780, -160], akb: [780, -300], stop: 9, h: 'mid', fx: 'lnaBag', sfx: 'lnaBagHeavy', big: 1, chip: 5 }],
    ev: [[5, 'lnaBagSpinFx'], [10, 'lnaBagFx']],
    cancel: ['X'], cw: [10, 28],
  },
  // ---- a Linha Esticada ----
  JS: {
    name: 'Linha Esticada', special: true, s: 5, a: 4, r: 14, air: true, landLag: 6, cancel: [], tierCancel: false,
    desc: 'Na queda de um salto do chão, abre a pipa: entre 48 e 112 u perdidas desde o ápice sai a rasante curta (98 u), dali em diante a longa (168 u), sempre com 40 u de altura ou mais. Antes disso, sem viagem ou baixa demais, corta com a pipa dobrada.',
    anim: [[0, 'lnaFall'], [2, { p: 'lnaKiteCutW', gh: 0.2 }, 'o'], [5, { p: 'lnaKiteCut', gh: 0.8 }, 'snap'], [9, { p: 'lnaKiteCut', gh: 0.3 }], [18, { p: 'lnaFall', pl: 0, gh: 0 }, 'sine'], [23, 'lnaFall', 'sine']],
    hits: [{ f: 5, n: 4, box: [0, -150, 122, 150], dmg: 42, stun: 20, kb: [260, -120], akb: [240, -300], stop: 6, h: 'mid', fx: 'lnaEdge', sfx: 'lnaPaperCut' }],
    ev: [[2, 'lnaKiteOutFx'], [5, 'lnaKiteCutFx']],
  },
  'JS~C': {
    name: 'Linha Esticada — rasante curta', special: true, hidden: true, tier: 4, lnaPass: 1, s: 4, a: 7, r: 24, air: true, landLag: LNA_LAND_MISS,
    cancel: [], tierCancel: false, onLand: lnaPassLand,
    anim: [[0, 'lnaFallReach'], [2, { p: 'lnaOpenW', gh: 0.3 }, 'o'], [4, { p: 'lnaGlide', gh: 0.8 }, 'snap'], [11, { p: 'lnaGlide', gh: 0.5 }], [18, { p: 'lnaGlideEnd', gh: 0 }, 'o'], [35, { p: 'lnaFall', aux: 0 }, 'sine']],
    hits: [{ f: 4, n: 7, seg: LNA_LEG_HIP_F, pad: 22, dmg: 44, stun: 30, bstun: 14, kb: [380, 0], akb: [360, -360], stop: 7, h: 'mid', fx: 'lnaGlide', sfx: 'lnaGlideHit' }],
    ev: [[0, 'lnaSnapOpenFx'], [4, 'lnaGlideFx']],
  },
  'JS~L': {
    name: 'Linha Esticada — rasante longa', special: true, hidden: true, tier: 4, lnaPass: 2, s: 4, a: 12, r: 24, air: true, landLag: LNA_LAND_MISS,
    cancel: [], tierCancel: false, onLand: lnaPassLand,
    anim: [[0, 'lnaFallReach'], [2, { p: 'lnaOpenW', gh: 0.3 }, 'o'], [4, { p: 'lnaGlide', gh: 1 }, 'snap'], [16, { p: 'lnaGlide', gh: 0.6 }], [23, { p: 'lnaGlideEnd', gh: 0 }, 'o'], [40, { p: 'lnaFall', aux: 0 }, 'sine']],
    hits: [{ f: 4, n: 12, seg: LNA_LEG_HIP_F, pad: 22, dmg: 54, stun: 32, bstun: 15, kb: [420, 0], akb: [420, -380], stop: 8, h: 'mid', fx: 'lnaGlide', sfx: 'lnaGlideHit', big: 1 }],
    ev: [[0, 'lnaSnapOpenFx'], [4, 'lnaGlideFx']],
  },
  JSD: {
    name: 'Entrega em Mãos', special: true, s: 6, a: 20, r: 4, air: true, landLag: 12, cancel: [], tierCancel: false,
    desc: 'Desiste da passagem: fecha a pipa e mergulha em linha reta (cerca de 64°) com os dois pés. Sai em qualquer ponto do salto, gasta a viagem e tem pouso lento.',
    anim: [[0, 'lnaFall'], [3, { p: 'lnaDiveW', gh: 0.3 }, 'o'], [6, { p: 'lnaDive', gh: 1 }, 'snap'], [26, { p: 'lnaDive', gh: 0.6 }], [30, 'lnaDive']],
    hits: [{ f: 6, n: 20, seg: [LNA_LEG_HIP_F, LNA_LEG_HIP_B], pad: 22, dmg: 64, stun: 24, kb: [320, -200], akb: [300, -340], stop: 8, h: 'high', fx: 'lnaKick', sfx: 'lnaDiveHit', big: 1 }],
    ev: [[0, 'lnaKiteCloseFx'], [6, 'lnaDiveFx']],
    // a mesma linha do começo ao fim (a velocidade cresce ao longo dela): reta de verdade
    script(M, F, O, f) {
      const k = f < 6 ? 0.3 + 0.7 * f / 6 : 1;
      F.vx = F.face * 560 * k;
      F.vy = 1150 * k - statsOf(F).gravity * F.grav * DT;
    },
  },
  // ---- supremo ----
  X: {
    name: 'Correio das Nuvens', super: true, special: true, freeze: 6,
    desc: 'Joelhada voadora que solta um envelope de lacre vermelho. Confirmada, Lina sobe por baixo de três pipas gigantes, toca cada uma com um pé, volta em diagonal com a carta e fecha o envelope contra o chão, carimbando a cena com um losango.',
    s: 8, a: 4, r: 34,
    anim: [[0, 'ready'], [3, { p: 'lnaXKneeW', gh: 0.4 }, 'o'], [8, { p: 'lnaXKnee', gh: 1 }, 'snap'], [12, 'lnaXKnee'], [22, { p: 'lnaFall', gh: 0.2 }, 'o'], [34, { p: 'lnaLand', gh: 0 }, 'o'], [46, 'ready', 'sine']],
    vel: [[0, 200], [2, 1200], [9, 1000], [11, 300], [14, 0]],
    hits: [{ f: 8, n: 4, seg: LNA_KNEE_F, pad: 30, dmg: LNA_X_OPEN, stun: 40, bstun: 24, kb: [80, -200], stop: 10, h: 'mid', fx: 'lnaXKnee', sfx: 'lnaXKnee', chip: 20, g: 60, big: 2, cine: 'lnaNuvens' }],
    ev: [[1, 'lnaXCall'], [8, 'lnaXKneeFx']],
  },
});

// ---------- a carta selada (projétil) ----------
PROJ.lnaCarta = {
  life: 24, hits: 1, limit: 1,
  hit: { dmg: 52, stun: 20, bstun: 14, kb: [300, 0], akb: [280, -300], stop: 6, h: 'mid', fx: 'lnaLetter', sfx: 'lnaLetterHit', chip: 4 },
  init(M, P, F) { P.x = F.x + F.face * 46; P.y = F.y - 112; P.vx = F.face * 760; P.vy = 0; P.face = F.face; },
  box(P) { return [P.x - 21, P.y - 13, 42, 26]; },
};

// ---------- IA ----------
// a vontade de subir para a rasante e dos outros usos, por quadro livre (medida no equilíbrio: out/travessia/lina/)
const LNA_AI = { trip: 0.12, tripMestre: 0.15, sn: 0.12, sb: 0.4, hb: 0.4, su: 0.45, every: 10, near: 230, far: 470 };
// quanto falta (s) para a queda desde o ápice chegar a `drop`, pela mesma conta do integrate (null se a altura que
// sobra fica abaixo do mínimo da rasante)
function lnaAiTimeTo(F, drop) {
  const g = statsOf(F).gravity * (F.grav === undefined ? 1 : F.grav), h = -F.y, vy = F.vy;
  const top = vy < 0 ? h + vy * vy / (2 * g) : Math.max(F.lnaApex || 0, h), hT = top - drop;
  if (hT < LNA_H_MIN || g <= 0) return null;
  return (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (h - hT)))) / g;
}
// no ar, depois do salto: dirige o voo para chegar à faixa longa a uma distância que ela alcança (ou abre a curta se
// a longa passaria do ponto); o rival por baixo, mergulha
function lnaAiGlide() {
  let done = 0, j2 = 0;
  return (F, O) => {
    if (done) return 0;
    if (F.st === 'prejump') return 0;
    if (F.st !== 'air' || F.lnaTrip !== 1) { done = 1; return 0; }
    const dx = (O.x - F.x) * F.face, under = O.y - F.y, t = lnaTier(F), rel = (F.vx - (O.vx || 0)) * F.face;
    if (Math.abs(dx) < 46 && under > 110) { done = 1; return IN.SPECIAL | IN.DOWN; }
    if (t === 2 && dx > -12 && dx < 232) { done = 1; return IN.SPECIAL; }
    const t2 = lnaAiTimeTo(F, LNA_DROP_L), pdx = t2 === null ? -1 : dx - rel * t2;
    if (t === 1 && dx > -12 && dx < 128 && pdx < 40) { done = 1; return IN.SPECIAL; }
    // o segundo pulo: caindo e ainda longe demais para a longa chegar, pula de novo para a frente e ganha voo
    // (a viagem continua; a queda segue contada do primeiro ápice)
    if (!j2 && F.vy > 0 && t < 2 && -F.y > 130 && pdx > 200 && F.jumps < statsOf(F).maxJumps) { j2 = 1; return IN.UP | fwdBit(F); }
    if (F.vy > 0 && -F.y < 56) { done = 1; return 0; }
    if (t2 !== null) { if (pdx < 70) return backBit(F); if (pdx > 190) return fwdBit(F); }
    return 0;
  };
}
// Sobe a uma distância em que a rasante alcança o rival no chão; contra quem pula, o vento de partida; perto e com a
// recarga pronta, o porte devolvido; longe, a carta
function lnaAiHook(AI, M, F, O, dist) {
  if (!F.lnaCnt || !aiFree(F) || F.st === 'land') return undefined;
  const R = () => aiRand(AI), lv = AI.cfg && AI.cfg.iq ? LNA_AI.tripMestre : LNA_AI.trip;
  // o supremo fica com o cérebro comum (aiSmartSuper): a joelhada tem 115 u e 34 quadros de recuperação
  // a assinatura: o salto com a rasante na mira (o rival no chão, a uma distância que a linha alcança)
  if (O.y >= -2 && dist > LNA_AI.near && dist < LNA_AI.far && O.st !== 'attack' && R() < lv) {
    const fwd = fwdBit(F);
    AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: lnaAiGlide(), n: 70 }];
    return IN.UP | fwd;
  }
  // os especiais e a mala: uma decisão a cada LNA_AI.every quadros (não um sorteio por quadro), nunca com o rival
  // atacando (a defesa do cérebro comum vem depois deste gancho) e só em janelas certas
  if (O.st === 'attack' && !oppRecovering(O)) return undefined;
  if ((AI.lnaNext || 0) > M.frame) return undefined;
  AI.lnaNext = M.frame + LNA_AI.every;
  if (O.y < -70 && O.vy < 500 && dist > 60 && dist < 220 && R() < LNA_AI.su) return aiPress(AI, F, 'SU');
  if (dist < 130 && !(F.cd.SB > 0) && (O.st === 'run' || O.st === 'dash') && R() < LNA_AI.sb) return aiPress(AI, F, 'SB');
  if (dist > 300 && dist < 560 && O.y >= -2 && R() < LNA_AI.sn) return aiPress(AI, F, 'SN');
  if (dist < 150 && oppRecovering(O) && R() < LNA_AI.hb) return aiPress(AI, F, 'HB');
  return undefined;
}

AI_PLUS.lina = {
  plan: 'rush', range: 150, keep: 220,
  poke: ['K', 'KB', 'KF', 'L1', 'LF'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'HF', 'KF'], approach: ['HF', 'SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: lnaAiHook,
};
