// Perseguida — especiais, o beijo (projétil), o Convite e a variante oculta do pulso, os aéreos especiais e o supremo
// Jardim ao Luar. A resolução do pulso (quem pode ser puxado, a troca simétrica, o aviso desenhado) fica no gerente
// (perseguida-extra.js); aqui só os dados dos golpes e o beijo.
'use strict';

const PSG_KISS_V = 400, PSG_KISS_LIFE = 110;

// ---------- o beijo ao vento: a pétala de perfume que voa reta, em onda curta ----------
PROJ.psgBeijo = {
  life: PSG_KISS_LIFE, hits: 1, limit: 2, w: 46, h: 38, rehit: 20,
  hit: { dmg: 38, stun: 22, bstun: 12, kb: [180, 0], akb: [160, -360], stop: 6, h: 'mid', fx: 'psgKissHit', sfx: 'psgKissHit', chip: 3, g: 14 },
  // a ação e a dona vão num objeto novo (o `{}` do golpe é compartilhado entre execuções)
  init(M, P, F) {
    P.x = F.x + F.face * 62; P.y = F.y - 128; P.vx = F.face * PSG_KISS_V; P.vy = 0;
    P.o = { act: F.mvAt, from: F.slot, y0: P.y };
  },
  // onda pequena e determinística (P.t): o beijo flutua, mas a caixa nunca sai da altura do peito
  step(M, P) {
    P.x += P.vx * DT;
    P.y = P.o.y0 + Math.sin(P.t * 0.21) * 7;
  },
  // pétala só na confirmação positiva: acerto no rival original (refletido, ele já não é da dona)
  onContact(M, P, r, A, D) {
    if (r !== 'hit' || P.owner !== P.o.from || !psgIs(A) || !A.psgActs) return;
    if (psgAddPetal(M, A, P.o.act, D)) A.psgKissHits++;
  },
};

// ---------- poses dos especiais ----------
Object.assign(PSG_DEF.poses, psgPoses({
  // fio de seda: o braço da frente chicoteia e o véu estica como um fio até 250 u
  psgThreadW: { hip: [-10, -80], ln: -6, hd: 4, hF: [-18, -30], hB: [-30, 10], fF: [32, 0], fB: [-40, 0], aux: 0.3 },
  psgThread: { hip: [14, -76], ln: 18, hd: -8, hF: [62, -6], hB: [-36, 10], fF: [56, 0], fB: [-38, -2], glow: 0.5, aux: 1 },
  psgThreadEnd: { hip: [10, -78], ln: 10, hd: -6, hF: [50, 8], hB: [-30, 14], fF: [52, 0], fB: [-38, 0], aux: 0.5 },
  // a nuvem do Convite: agacha e a palma varre rente ao chão soltando o perfume
  psgCloudW: { hip: [-6, -66], ln: 16, hd: -4, hF: [20, 4], hB: [-20, 18], fF: [34, 0], fB: [-38, 0], glow: 0.3 },
  psgCloud: { hip: [10, -50], ln: 34, hd: -10, hF: [58, 32], hB: [-24, 20], fF: [54, 0], fB: [-36, 0], glow: 0.8 },
  // o Convite com as três notas: abre os braços e inspira (preparo, o perfume se junta), depois as duas mãos chamam
  psgInviteW: { hip: [-8, -84], ln: -12, hd: -10, hF: [44, -40], hB: [-44, -36], fF: [30, 0], fB: [-36, 0], glow: 0.6, aux: 0.8 },
  psgInviteDeep: { hip: [-10, -86], ln: -18, hd: -16, hF: [48, -46], hB: [-48, -42], fF: [30, 0], fB: [-36, 0], glow: 1, aux: 1 },
  psgInvite: { hip: [6, -80], ln: 14, hd: 4, hF: [20, -8], hB: [16, -2], fF: [34, 0], fB: [-36, 0], glow: 1, aux: 0.4 },
  psgInviteEnd: { hip: [2, -82], ln: 8, hd: 2, hF: [28, -12], hB: [8, 12], fF: [32, 0], fB: [-34, 0], glow: 0.4 },
  // véu ascendente: gira subindo com o véu acima da cabeça
  psgRiseW: { hip: [-4, -60], ln: 20, hd: -6, hF: [24, 24], hB: [-24, 20], fF: [34, 0], fB: [-36, 0], aux: 0.2 },
  psgRise: { hip: [4, -96], ln: -10, hd: -20, hF: [26, -60], hB: [-22, -58], fF: [20, -12], fB: [-20, 0], glow: 0.9, aux: 1 },
  psgRiseTop: { hip: [2, -96], ln: -6, hd: -16, hF: [30, -54], hB: [-28, -50], fF: [16, -8], fB: [-18, 0], glow: 0.5, aux: 0.6 },
  // passo velado: recua de lado e o véu sai como lâmina larga
  psgVeilBack: { hip: [-20, -78], ln: -18, hd: 8, hF: [26, -20], hB: [-34, -10], fF: [24, 0], fB: [-52, 0], aux: 0.4 },
  psgVeilLash: { hip: [8, -78], ln: 16, hd: -8, hF: [60, -20], hB: [52, -6], fF: [50, 0], fB: [-40, -4], glow: 0.7, aux: 1 },
  // barra de cetim: o giro baixo e a barra do vestido varre o chão
  psgHemW: { hip: [-6, -60], ln: 20, hd: -6, hF: [34, 6], hB: [-20, 14], fF: [30, 0], fB: [-40, 0], aux: 0.3 },
  psgHem: { hip: [4, -40], ln: 30, hd: -8, hF: [40, 26], hB: [-40, 6], fF: [100, -6], fB: [-28, 0], aux: 0.8 },
  // fecho de âmbar: meia-volta e o pulso de trás com o fecho de âmbar bate com tudo
  // (o giro fecha antes do impacto: no turn 2 ela está de frente de novo e o pulso de trás chega na frente)
  psgClaspW: { hip: [-10, -80], ln: -8, hd: 8, hF: [16, -10], hB: [-40, -24], fF: [30, 0], fB: [-42, 0], turn: 0.7 },
  psgClasp: { hip: [18, -74], ln: 24, hd: -10, hF: [-10, 18], hB: [62, -14], fF: [58, 0], fB: [-38, -4], glow: 0.8, turn: 2 },
  psgClaspEnd: { hip: [14, -76], ln: 16, hd: -8, hF: [-6, 16], hB: [46, -2], fF: [56, 0], fB: [-38, 0], turn: 2 },
  // pétala de papel: no ar, gira com o véu em roda
  psgAirSpinW: { hip: [0, -92], ln: 14, hd: 4, hF: [20, -10], hB: [-20, -8], fF: [12, -40], fB: [-10, -30], aux: 0.3 },
  psgAirSpin: { hip: [0, -90], ln: 6, hd: -6, hF: [58, -24], hB: [-56, -18], fF: [16, -36], fB: [-18, -24], glow: 0.7, aux: 1 },
  // chuva de essência: mergulha na diagonal com o véu atrás
  psgDiveW: { hip: [0, -92], ln: -16, hd: 8, hF: [-16, -50], hB: [-30, -40], fF: [10, -40], fB: [-16, -26], aux: 0.3 },
  psgDive: { hip: [0, -86], ln: 40, hd: -16, hF: [54, 30], hB: [40, 36], fF: [-24, -40], fB: [-40, -30], glow: 1, aux: 1 },
  // o jardim ao luar: o giro de abertura, os braços em flor e o sopro final
  psgXTwirl: { hip: [0, -88], ln: 0, hd: -8, hF: [56, -26], hB: [-54, -20], fF: [16, 0], fB: [-16, -4], glow: 0.6, aux: 0.8 },
  psgXOpen: { hip: [10, -82], ln: 14, hd: -8, hF: [62, -18], hB: [-40, -30], fF: [44, 0], fB: [-36, 0], glow: 1, aux: 1 },
  psgXGarden: { hip: [0, -90], ln: -10, hd: -18, hF: [26, -58], hB: [-26, -56], fF: [16, 0], fB: [-16, 0], glow: 1, aux: 0.7 },
  psgXArc: { hip: [12, -80], ln: 18, hd: -10, hF: [62, 0], hB: [-38, -30], fF: [46, 0], fB: [-36, 0], glow: 1, aux: 1 },
  psgXArcB: { hip: [-6, -82], ln: -10, hd: 0, hF: [-30, -40], hB: [58, -12], fF: [36, 0], fB: [-42, 0], glow: 1, aux: 1 },
  // o passo de procissão entre os portões (os pés alternam, o véu aberto atrás)
  psgXGlide: { hip: [6, -88], ln: 6, hd: -10, hF: [40, -30], hB: [-40, -26], fF: [34, 0], fB: [-38, -14], glow: 0.8, aux: 0.8 },
  psgXGlideB: { hip: [6, -88], ln: 6, hd: -10, hF: [36, -34], hB: [-44, -22], fF: [-6, -14], fB: [10, 0], glow: 0.8, aux: 0.8 },
  psgXBlow: { hip: [6, -84], ln: 8, hd: -12, hF: [58, -36], hB: [-28, 10], fF: [34, 0], fB: [-32, 0], glow: 1, aux: 0.5 },
}));

// caixas (relativas à raiz, para a frente)
const PSG_THREAD_BOX = [26, -146, 216, 64];
const PSG_CLOUD_BOX = [18, -54, 88, 54];
const PSG_RISE_BOX = [-20, -236, 120, 236];
const PSG_LASH_BOX = [56, -158, 136, 120];
const PSG_HEM_BOX = [18, -44, 156, 44];
const PSG_PETAL_BOX = [-52, -176, 196, 176];
const PSG_DIVE_BOX = [-10, -110, 120, 130];

// ---------- supremo: Jardim ao Luar ----------
// 14 de preparo, 6 ativos e 24 de volta; no acerto a cena: o telhado vira um jardim noturno, o rival flutua encantado,
// três arcos de perfume (44 cada) e a flor que fecha (120). 12 + 132 + 120 = 264
const PSG_X_LEN = 240, PSG_X_OPEN = 12, PSG_X_FINAL = 214, PSG_X_FINAL_DMG = 120;
const PSG_X_ARCS = [[70, 44], [112, 44], [154, 44]];
// os três portões de lua, em relação ao rival (no sentido da face): o primeiro do lado dela, o do meio sob o rival
// flutuando e o último do outro lado. Ela atravessa os três, um arco em cada, e volta pelo do meio para o frasco.
const PSG_X_GATES = [-250, 0, 250];

Object.assign(MOVES.perseguida, {
  // ---------- especiais ----------
  SN: {
    name: 'Beijo ao Vento', special: true, s: 14, a: 2, r: 18,
    desc: 'Leva a mão aos lábios e sopra um beijo de perfume que voa reto a 400 u/s. No acerto no rival, uma pétala nasce no ombro dele (até três); dois beijos podem voar ao mesmo tempo.',
    anim: [[0, 'ready'], [6, { p: 'psgKissLips', gh: 0.1 }, 'o'], [12, 'psgKissLips', 'sine'], [14, { p: 'psgKissOut', gh: 0.6 }, 'snap'], [18, 'psgKissOut'], [26, { p: 'psgKissOut', hF: [44, -16], gh: 0 }, 'o'], [34, 'ready', 'sine']],
    proj: [[14, 'psgBeijo', {}]],
    ev: [[6, 'psgLipsFx'], [14, 'psgKissFx']],
    cancel: ['X'], cw: [16, 26], whiffCancel: false,
  },
  SF: {
    name: 'Fio de Seda', special: true, s: 12, a: 4, r: 18,
    desc: 'O véu estica como um fio de seda até 250 u à frente e estala no rival. Alcança longe, mas a volta é longa se errar.',
    anim: [[0, 'ready'], [6, { p: 'psgThreadW', gh: 0.2 }, 'o'], [12, { p: 'psgThread', gh: 0.9 }, 'snap'], [16, 'psgThread'], [24, 'psgThreadEnd', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 180], [15, 0]],
    hits: [{ f: 12, n: 4, box: PSG_THREAD_BOX, dmg: 58, stun: 24, bstun: 14, kb: [300, 0], stop: 7, h: 'mid', fx: 'psgThreadHit', sfx: 'psgThread', big: 1, chip: 5 }],
    ev: [[6, 'psgVeilUpFx'], [12, 'psgThreadFx']],
    cancel: ['X'], cw: [12, 26],
  },
  // o Convite: com menos de três pétalas, a nuvem rasteira; com três, o onStart troca pela variante do pulso
  SD: {
    name: 'Convite', special: true, s: 12, a: 4, r: 16,
    desc: 'Com menos de três pétalas, uma nuvem baixa de perfume rente ao chão (105 u). Com três, gasta todas: inspira 16 quadros e solta um pulso de 360 u que traz o rival no chão até 110 u dela.',
    anim: [[0, 'ready'], [5, { p: 'psgCloudW', gh: 0.2 }, 'o'], [12, { p: 'psgCloud', gh: 0.8 }, 'snap'], [16, 'psgCloud'], [22, 'psgCloudW', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [4, 0], [9, 130], [13, 0]],
    hits: [{ f: 12, n: 4, box: PSG_CLOUD_BOX, dmg: 24, stun: 16, bstun: 10, kb: [120, 0], stop: 5, h: 'low', fx: 'psgCloudHit', sfx: 'psgCloud', chip: 2 }],
    ev: [[5, 'psgScentFx'], [12, 'psgCloudFx']],
    cancel: ['X'], cw: [12, 24],
  },
  // a variante do pulso: sem caixa própria (o gerente resolve com as regras do Convite); 16 de preparo, 2 ativos
  'SD~P': {
    name: 'Convite (pulso)', hidden: true, special: true, s: PSG_PREP, a: PSG_PULSE_A, r: 14,
    anim: [[0, { p: 'psgInviteW', gh: 0.2 }], [6, { p: 'psgInviteW', hip: [-10, -86] }, 'o'], [14, { p: 'psgInviteDeep', gh: 0.4 }, 'sine'], [16, { p: 'psgInvite', gh: 1 }, 'snap'], [19, 'psgInvite'], [26, 'psgInviteEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0]],
    ev: [[0, 'psgConviteFx'], [8, 'psgInhaleFx'], [16, 'psgPulseFx']],
    cancel: ['L1', 'LF', 'K', 'KF', 'H', 'HF'], cw: [PSG_PREP, PSG_PREP + 12],
  },
  SU: {
    name: 'Véu Ascendente', special: true, s: 8, a: 6, r: 20, inv: [1, 9],
    desc: 'Gira subindo com o véu aberto acima da cabeça: corta quem pula e lança. Os primeiros quadros passam por baixo de golpes.',
    anim: [[0, 'ready'], [4, { p: 'psgRiseW', gh: 0.2 }, 'o'], [8, { p: 'psgRise', gh: 1, turn: 0.5 }, 'snap'], [12, { p: 'psgRiseTop', turn: 1 }], [14, { p: 'psgRiseTop', turn: 1.4 }],
      [24, { p: 'psgFall', turn: 2 }, 'o'], [25, { p: 'psgFall', turn: 0 }, 'h'], [34, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [12, 0]],
    hits: [{ f: 8, n: 6, box: PSG_RISE_BOX, dmg: 64, stun: 34, bstun: 16, kb: [80, -1100], akb: [80, -1060], stop: 8, h: 'mid', fx: 'psgScentUp', sfx: 'psgRise', big: 1, jp: 0, chip: 5 }],
    ev: [[4, 'psgScentFx'], [8, 'psgRiseFx']],
    jc: true, cancel: ['X'], cw: [8, 22],
  },
  SB: {
    name: 'Passo Velado', special: true, s: 12, a: 4, r: 16,
    desc: 'Recua 90 u de lado, escondida no véu, e o véu sai como lâmina larga de 60 a 190 u à frente. Castiga quem avança.',
    anim: [[0, 'ready'], [3, { p: 'psgVeilBack', gh: 0.4 }, 'o'], [10, { p: 'psgVeilBack', hip: [-22, -76], gh: 0.2 }, 'sine'], [12, { p: 'psgVeilLash', gh: 0.9 }, 'snap'], [16, 'psgVeilLash'], [24, 'psgFanEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [1, -560], [9, -560], [10, 0]],
    hits: [{ f: 12, n: 4, box: PSG_LASH_BOX, dmg: 54, stun: 24, bstun: 14, kb: [380, 0], stop: 7, h: 'mid', fx: 'psgVeilHit', sfx: 'psgVeilCrack', big: 1, chip: 4 }],
    ev: [[1, 'psgBackFx'], [12, 'psgVeilFx']],
    cancel: ['X'], cw: [12, 24],
  },
  HD: {
    name: 'Barra de Cetim', special: true, s: 12, a: 6, r: 20,
    desc: 'Gira baixo e a barra recortada do vestido varre o chão até 190 u: golpe baixo que derruba.',
    anim: [[0, 'ready'], [5, { p: 'psgHemW', gh: 0.2 }, 'o'], [12, { p: 'psgHem', gh: 0.8, turn: 0.2 }, 'snap'], [18, { p: 'psgHem', turn: 0 }], [28, 'psgHemW', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [5, 140], [12, 40], [14, 0]],
    hits: [{ f: 12, n: 6, box: PSG_HEM_BOX, dmg: 62, stun: 24, bstun: 14, kb: [260, 0], kd: true, stop: 7, h: 'low', fx: 'psgHemHit', sfx: 'psgSweep', big: 1, chip: 4 }],
    ev: [[5, 'psgStepFx'], [12, 'psgHemFx']],
    cancel: ['X'], cw: [12, 26],
  },
  HB: {
    name: 'Fecho de Âmbar', special: true, s: 10, a: 4, r: 18,
    desc: 'Meia-volta e o fecho de âmbar do pulso bate com tudo: empurra 820 u/s e quica o rival na parede.',
    anim: [[0, 'ready'], [5, { p: 'psgClaspW', gh: 0.2 }, 'o'], [10, { p: 'psgClasp', gh: 0.9 }, 'snap'], [14, 'psgClasp'], [22, 'psgClaspEnd', 'o'], [31, { p: 'ready', turn: 2 }, 'sine'], [32, { p: 'ready', turn: 0 }, 'h']],
    vel: [[0, 0], [5, 60], [10, 0]],
    hits: [{ f: 10, n: 4, seg: [PSG_ARM_B, PSG_BODY], pad: 14, dmg: 66, stun: 28, bstun: 16, kb: [820, 0], akb: [760, -300], wb: true, stop: 9, h: 'mid', fx: 'psgAmberBurst', sfx: 'psgClasp', big: 1, chip: 5 }],
    ev: [[5, 'psgStepFx'], [10, 'psgAmberFx']],
    cancel: ['X'], cw: [10, 24],
  },
  JS: {
    name: 'Pétala de Papel', special: true, s: 6, a: 8, r: 12, air: true, landLag: 7,
    desc: 'No ar, gira e o véu abre em roda à sua volta: acerta na frente e em cima, e a queda fica mais lenta.',
    anim: [[0, 'psgFall'], [3, { p: 'psgAirSpinW', gh: 0.3 }, 'o'], [6, { p: 'psgAirSpin', gh: 0.9, turn: 0.5 }, 'snap'], [10, { p: 'psgAirSpin', turn: 1.2 }], [14, { p: 'psgAirSpin', turn: 1.8 }], [25, { p: 'psgFall', turn: 2, gh: 0 }, 'o'], [26, { p: 'psgFall', turn: 0 }, 'h']],
    impulse: [[6, -260, 140]],
    hits: [{ f: 6, n: 8, box: PSG_PETAL_BOX, dmg: 46, stun: 20, kb: [300, -160], akb: [260, -420], stop: 6, h: 'high', fx: 'psgVeilHit', sfx: 'psgVeilCrack', chip: 3 }],
    ev: [[6, 'psgSpinFx']],
  },
  JSD: {
    name: 'Chuva de Essência', special: true, s: 8, a: 14, r: 10, air: true, landLag: 10,
    desc: 'Mergulha na diagonal com o véu atrás como uma chuva de perfume; crava quem está no ar e termina no pouso.',
    anim: [[0, 'psgFall'], [4, { p: 'psgDiveW', gh: 0.3 }, 'o'], [8, { p: 'psgDive', gh: 1 }, 'snap'], [20, 'psgDive'], [32, { p: 'psgLand', gh: 0 }, 'o']],
    impulse: [[8, 980, 380]],
    hits: [{ f: 8, n: 14, box: PSG_DIVE_BOX, dmg: 58, stun: 22, kb: [240, -180], akb: [200, 860], gb: true, stop: 7, h: 'high', fx: 'psgScentDown', sfx: 'psgDive', big: 1, chip: 4 }],
    ev: [[4, 'psgVeilUpFx'], [8, 'psgDiveFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Jardim ao Luar', super: true, special: true, freeze: 18,
    desc: 'Gira e abre o véu: no acerto, o telhado vira um jardim de flores de perfume sob a lua. Ela atravessa três portões de jardim, uma nota de vidro em cada um, e no fim o jardim inteiro vira um frasco que se fecha com estalo. Não exige nem gasta pétalas.',
    s: 14, a: 6, r: 24,
    anim: [[0, 'ready'], [6, { p: 'psgXTwirl', gh: 0.4, turn: 0.6 }, 'o'], [12, { p: 'psgXTwirl', turn: 1.6 }, 'sine'], [13, { p: 'psgXTwirl', turn: 0 }, 'h'], [14, { p: 'psgXOpen', gh: 1 }, 'snap'], [20, 'psgXOpen'], [32, 'psgFanEnd', 'o'], [44, 'ready', 'sine']],
    hits: [{ f: 14, n: 6, box: [-30, -200, 230, 200], dmg: PSG_X_OPEN, stun: 40, bstun: 24, kb: [60, -200], stop: 10, h: 'mid', fx: 'psgXOpenHit', sfx: 'psgXOpen', chip: 20, g: 60, big: 2, cine: 'psgJardim' }],
    ev: [[2, 'psgXCall'], [14, 'psgXBloomFx']],
  },
});

// ---------- cinemática do supremo: Jardim ao Luar ----------
PSG_DEF.anims['cine.psgJardim'] = {
  k: [
    [0, { p: 'psgXOpen', gh: 0.4 }], [14, { p: 'psgXGarden', sq: 0.97 }, 'o'], [30, { p: 'psgXGarden', sq: 1 }, 'sine'], [44, { p: 'psgXGlide', gh: 0.3 }, 'sine'], [51, 'psgXGlideB', 'sine'],
    // cada portão: o passo de procissão até ele, o preparo e o arco que varre enquanto ela o atravessa; o terceiro
    // portão fica do outro lado do rival, e ali ela vira o corpo (meia-volta) para varrer para trás
    ...PSG_X_ARCS.flatMap(([f], k) => {
      const t = k === 2 ? 1 : 0;
      return [[f - 12, { p: k % 2 ? 'psgXArc' : 'psgXArcB', gh: 0.3, turn: t }, 'o'], [f, { p: k % 2 ? 'psgXArcB' : 'psgXArc', gh: 1, turn: t }, 'snap'], [f + 10, { p: 'psgXGarden', turn: t }, 'sine'],
        ...(k < 2 ? [[f + 18, { p: 'psgXGlide', turn: k === 1 ? 0.5 : 0 }, 'sine'], [f + 24, { p: 'psgXGlideB', turn: k === 1 ? 1 : 0 }, 'sine']] : [])];
    }),
    // a volta pelo portão do meio: anda de frente para onde vai e gira no fim para encarar o rival
    [PSG_X_ARCS[2][0] + 20, { p: 'psgXGlide', turn: 1 }, 'sine'], [PSG_X_ARCS[2][0] + 28, { p: 'psgXGlideB', turn: 1 }, 'sine'], [PSG_X_ARCS[2][0] + 34, { p: 'psgXGlide', turn: 1.2 }, 'sine'],
    [PSG_X_FINAL - 20, { p: 'psgSpinA', turn: 2 }, 'o'], [PSG_X_FINAL - 19, { p: 'psgSpinA', turn: 0 }, 'h'],
    [PSG_X_FINAL - 14, { p: 'psgKissLips', glow: 1 }, 'o'], [PSG_X_FINAL - 4, 'psgKissLips', 'sine'], [PSG_X_FINAL, { p: 'psgXBlow', gh: 1 }, 'snap'], [PSG_X_FINAL + 12, 'psgXBlow'],
    [PSG_X_LEN - 4, { p: 'psgCurtsy', glow: 0.3 }, 'sine'], [PSG_X_LEN, 'psgCurtsy'],
  ],
  blend: 2,
};

CINE.psgJardim = {
  len: PSG_X_LEN, aAnim: 'cine.psgJardim',
  vAnim: [[0, 'cineHit'], [18, 'psgCharmed'], [PSG_X_FINAL - 8, 'airHit']],
  setup(M, A, D) {
    psgInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 280, lim - 280), G = PSG_X_GATES.map(g => vx + f * g), [a0, a1, a2] = PSG_X_ARCS.map(([g]) => g);
    emit(M, 'psgXSetup', A, { target: D.slot, cx: vx, side: f, ax: G[0] });
    return {
      // ela atravessa os três portões (um arco em cada) e volta pelo do meio, por baixo do rival, para o sopro final
      a: [[0, A.x, 0], [12, G[0] - f * 90, 0, 'o'], [a0 - 12, G[0] - f * 40, 0, 'sine'], [a0 + 4, G[0] + f * 20, 0, 'o'],
        [a1 - 12, G[1] - f * 40, 0, 'sine'], [a1 + 4, G[1] + f * 20, 0, 'o'], [a2 - 12, G[2] - f * 40, 0, 'sine'], [a2 + 4, G[2] + f * 10, 0, 'o'],
        [a2 + 16, G[2], 0, 'sine'], [PSG_X_FINAL - 20, vx - f * 120, 0, 'sine'], [PSG_X_FINAL - 14, vx - f * 120, 0],
        [PSG_X_FINAL, vx - f * 90, 0, 'o'], [PSG_X_LEN, vx - f * 90, 0]],
      // o rival flutua no portão do meio e sobe quando ela passa por baixo dele
      v: [[0, D.x, D.y], [18, vx, -60, 'o'], [44, vx, -120, 'sine'], [a0, vx + f * 12, -140, 'o'], [a1 - 14, vx, -210, 'sine'], [a1, vx + f * 14, -220, 'o'],
        [a2, vx - f * 14, -190, 'o'], [a2 + 16, vx, -210, 'sine'], [PSG_X_FINAL - 14, vx, -200, 'sine'], [PSG_X_FINAL - 1, vx - f * 10, -170, 'sine']],
    };
  },
  events: [
    [2, 'psgXGarden'], [20, 'psgXMoon'],
    ...PSG_X_ARCS.map(([f], k) => [f - 10, 'psgXArcFx', { k }]),
    ...PSG_X_ARCS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'psgXArcHit', sfx: 'psgXArc', big: 1 }]),
    [PSG_X_FINAL - 18, 'psgXClose'], [PSG_X_FINAL + 26, 'psgXFade'],
  ],
  final: { f: PSG_X_FINAL, hit: { dmg: PSG_X_FINAL_DMG, stun: 44, kb: [760, -560], akb: [760, -600], wb: true, stop: 20, h: 'high', fx: 'psgXFinal', sfx: 'psgXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [14, 'mid', 0.8], [46, 'victim', 0.94], [PSG_X_ARCS[1][0], 'mid', 0.86], [PSG_X_ARCS[2][0], 'victim', 1.02], [PSG_X_FINAL - 12, 'mid', 1.0], [PSG_X_FINAL, 'victim', 1.22],
    [PSG_X_FINAL + 16, 'mid', 0.9], [PSG_X_LEN, 'mid', 1.0]],
};
