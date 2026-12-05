// Monge Exorcista — especiais (o talismã, o laço do mala, o selo aos pés, o céu de argolas, o estouro), o Corpo de Luz
// (↓ pesado, com os dois golpes ocultos que ele troca no quadro 1), o Arrancar (← pesado), os dois especiais aéreos, o
// supremo O Selo dos Seis Caminhos (CINE.xrcSeis) e a IA (AI_PLUS.exorcist + aiHook).
'use strict';

const XRC_X_LEN = 300, XRC_X_FINAL = 240, XRC_X_OPEN = 20, XRC_X_RING = 16, XRC_X_PULL = 60, XRC_X_SEAL = 110, XRC_X_PER_RING = 6, XRC_X_AFTER_SEAL = 180;
const XRC_X_RINGS_AT = [70, 85, 100, 115, 130, 145];
const XRC_SF_REACH = 300, XRC_SF_REACH_LUZ = 380;

Object.assign(XRC_DEF.poses, xrcPoses({
  // Talismã: a mão de trás tira um papel da fieira, sobe atrás da orelha e o lança reto
  xrcDraw: { hip: [-8, -80], ln: 4, hd: 18, hF: [30, 4], hB: [-4, 38], fF: [24, -2], fB: [-26, 0], sa: -90, sg: 128, aux: 1 },
  xrcThrowW: { hip: [-12, -82], ln: -6, hd: 8, hF: [28, 2], hB: [-20, -30], fF: [26, 0], fB: [-28, 0], sa: -92, sg: 128, aux: 1 },
  xrcThrow: { hip: [8, -78], ln: 14, hd: 4, hF: [24, 8], hB: [60, -18], fF: [34, 0], fB: [-24, 0], sa: -86, sg: 128, aux: 0 },
  xrcThrowEnd: { hip: [2, -80], ln: 8, hd: 8, hF: [26, 6], hB: [44, -8], fF: [30, 0], fB: [-24, 0], sa: -88, sg: 128 },
  // Laço do Mala: o pulso de trás gira o mala e o atira; o bastão fica plantado
  xrcLassoW: { hip: [-10, -80], ln: -6, hd: 10, hF: [28, 4], hB: [-14, -44], fF: [26, -2], fB: [-26, 0], sa: -90, sg: 126 },
  xrcLasso: { hip: [10, -78], ln: 14, hd: 6, hF: [26, 8], hB: [62, -12], fF: [36, 0], fB: [-24, 0], sa: -86, sg: 126 },
  xrcLassoHold: { hip: [4, -80], ln: 6, hd: 8, hF: [28, 6], hB: [56, -6], fF: [32, 0], fB: [-26, 0], sa: -88, sg: 126 },
  // Selo aos Pés: desce no bastão e a palma cola o papel no chão, à frente
  xrcFloorW: { hip: [-6, -66], ln: 20, hd: 22, hF: [32, 14], hB: [10, 20], fF: [26, 0], fB: [-30, 0], sa: -86, sg: 104, aux: 1 },
  xrcFloor: { hip: [-4, -42], ln: 48, hd: 24, hF: [26, 34], hB: [42, 50], fF: [30, 0], fB: [-38, 0], sa: -78, sg: 76, aux: 1 },
  // Céu de Argolas: o bastão gira inteiro acima da cabeça, as duas mãos no meio dele
  xrcSkyW: { hip: [-6, -72], ln: 10, hd: 10, hF: [24, -10], hB: [14, -4], fF: [26, 0], fB: [-28, 0], sa: -60, sg: 96, sb: 70 },
  xrcSky: { hip: [0, -88], ln: -6, hd: -12, hF: [12, -58], hB: [-8, -56], fF: [20, 0], fB: [-22, 0], sa: -90, sg: 88, sb: 68, glow: 0.8 },
  // Estouro de Talismãs: ergue o vajra e o crava no chão, de joelho
  xrcVajraW: { hip: [-8, -84], ln: -8, hd: 4, hF: [26, 0], hB: [-10, -50], fF: [26, 0], fB: [-28, 0], sa: -90, sg: 128, aux: 2, glow: 0.4 },
  xrcVajra: { hip: [-6, -46], ln: 30, hd: 20, hF: [34, 10], hB: [36, 56], fF: [34, 0], fB: [-44, 0], sa: -88, sg: 90, aux: 2, glow: 1 },
  // Corpo de Luz: ergue o bastão de pé à frente com as duas mãos; no 14 as argolas sobem para o halo
  xrcAbrirW: { hip: [-8, -80], ln: 0, hd: 14, hF: [28, -8], hB: [22, -4], fF: [24, -2], fB: [-26, 0], sa: -90, sg: 134, sb: 110 },
  xrcAbrir: { hip: [-6, -88], ln: -8, hd: -16, hF: [26, -46], hB: [22, -40], fF: [20, 0], fB: [-22, 0], sa: -90, sg: 150, sb: 130, glow: 1 },
  xrcAbrirEnd: { hip: [-6, -82], ln: -2, hd: 6, hF: [-24, 10], hB: [42, -20], fF: [24, 0], fB: [-28, 0], sa: 200, sg: 40, glow: 0.7 },
  // Bater o Cajado: as duas mãos erguem o bastão de ponta-cabeça e a ponteira bate no chão à frente
  xrcPilaoW: { hip: [-10, -86], ln: -10, hd: 6, hF: [20, -50], hB: [4, -46], fF: [26, 0], fB: [-28, 0], sa: 100, sg: 50, sb: 30 },
  xrcPilao: { hip: [8, -60], ln: 34, hd: 18, hF: [50, 14], hB: [30, 10], fF: [40, 0], fB: [-36, 0], sa: 70, sg: 40, sb: 20 },
  // Recolher a Luz: a haste volta para a frente, as argolas descem do halo
  xrcRecolhe: { hip: [-8, -82], ln: 2, hd: 10, hF: [28, -8], hB: [18, -8], fF: [24, -2], fB: [-26, 0], sa: -90, sg: 134 },
  // Arrancar: o braço de trás esticado com a palma no peito, a mão da frente no próprio pulso
  xrcArrancarW: { hip: [-12, -82], ln: -8, hd: 10, hF: [20, -2], hB: [-16, -6], fF: [26, 0], fB: [-30, 0], sa: -96, sg: 120 },
  xrcArrancar: { hip: [16, -74], ln: 20, hd: 6, hF: [40, -8], hB: [62, -14], fF: [52, 0], fB: [-34, 0], sa: -100, sg: 96, glow: 0.8 },
  xrcArrancarPuxa: { hip: [0, -80], ln: -4, hd: 4, hF: [26, -4], hB: [24, -26], fF: [40, 0], fB: [-32, 0], sa: -94, sg: 116 },
  // no ar: o Talismã Cadente e a Estaca de Vajra
  xrcAirThrowW: { hip: [0, -90], ln: -10, hd: 6, hF: [22, 14], hB: [-14, -36], fF: [16, -36], fB: [-12, -22], sa: -70, sg: 110, aux: 1 },
  xrcAirThrow: { hip: [0, -88], ln: 24, hd: 18, hF: [20, 22], hB: [52, 26], fF: [14, -38], fB: [-14, -24], sa: -64, sg: 110 },
  xrcStake: { hip: [0, -90], ln: 20, hd: 20, hF: [24, 6], hB: [24, 56], fF: [16, -18], fB: [-16, -24], sa: -100, sg: 120, aux: 2, glow: 0.8 },
  // supremo: a ponteira no peito, os papéis, as argolas que saem do bastão erguido, a mão que puxa e o selo do tamanho de
  // uma porta
  xrcXRaise: { hip: [-4, -86], ln: -4, hd: -6, hF: [24, -44], hB: [20, -10], fF: [26, 0], fB: [-28, 0], sa: -90, sg: 156, glow: 0.6 },
  xrcXFan: { hip: [-6, -82], ln: 0, hd: 4, hF: [26, 2], hB: [58, -28], fF: [26, 0], fB: [-28, 0], sa: -90, sg: 128, aux: 1 },
  xrcXPull: { hip: [10, -78], ln: 16, hd: 6, hF: [20, 6], hB: [62, -14], fF: [34, 0], fB: [-28, 0], sa: -94, sg: 122, glow: 0.8 },
  xrcXPullBack: { hip: [-12, -82], ln: -12, hd: -4, hF: [22, 4], hB: [-24, -34], fF: [30, 0], fB: [-30, 0], sa: -90, sg: 126, glow: 1 },
  xrcXSlap: { hip: [6, -56], ln: 30, hd: 14, hF: [30, 18], hB: [60, -30], fF: [40, 0], fB: [-44, 0], sa: -88, sg: 96, aux: 2, glow: 1 },
}));

// ---------- roteiros ----------
// o Selo aos Pés cola o papel à frente dos pés no quadro da palma
function xrcFloorScript(M, F, O, f) { if (f === 9) xrcStick(M, F, F.x + F.face * 40, 0, 'pes'); }
// o ↓ pesado: na luz vira Recolher; sem como abrir (menos de duas argolas, Bastão Nu ou sem a própria alma) vira Bater o
// Cajado; aberto, no 14 a luz acende
function xrcLuzScript(M, F, O, f) {
  if (f === 1) {
    if (F.xrcLuz) { startMove(M, F, 'XRL', 0); return; }
    if (!xrcCanLight(M, F) || F.y < -1) { startMove(M, F, 'XBC', 0); return; }
  }
  if (f === XRC_LUZ_ON && !F.xrcLuz) xrcLuzOn(M, F);
}
function xrcRecolheScript(M, F, O, f) { if (f === 6) xrcLuzOff(M, F, 'recolhe'); }
// a Estaca de Vajra ao pousar: a onda rasteira dos dois lados e o papel onde pousou (fora da luz)
function xrcStakeLand(M, F, O) {
  spawnProjectile(M, F, O, 'xrcOnda', {});
  xrcStick(M, F, F.x, 0, 'estaca');
  emit(M, 'mvfx', F, { name: 'xrcCravaFx', o: {}, mv: 'JSD' });
}
// a onda rasteira da Estaca: vive 8 quadros, larga, rente ao chão, dos dois lados de onde ele pousou
PROJ.xrcOnda = {
  life: 8, hits: 1, w: 280, h: 40, noReflect: true, noClash: true,
  hit: { dmg: 20, stun: 18, bstun: 10, kb: [160, -120], stop: 4, h: 'low', fx: 'xrcPapelada', sfx: 'xrcPilao' },
  init(M, P, F) { P.x = F.x; P.y = -20; P.vx = 0; P.vy = 0; P.face = F.face; },
  step() {},
};

Object.assign(MOVES.exorcist, {
  SN: {
    name: 'Talismã', s: 11, a: 2, r: 18, special: true,
    desc: 'Papel reto. Acertou, sela; errou, cola onde cair; na alma pregada, ata.',
    anim: [[0, 'ready'], [4, { p: 'xrcDraw', gh: 0.2 }, 'o'], [8, { p: 'xrcThrowW', gh: 0.3 }, 'o'], [11, { p: 'xrcThrow', gh: 0.7 }, 'snap'], [16, 'xrcThrow'], [23, 'xrcThrowEnd', 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 160], [14, 0]],
    proj: [[11, 'xrcOfuda']],
    hits: [],
    ev: [[4, 'xrcTiraPapel'], [11, 'xrcLancaFx']],
    cancel: ['X'], cw: [11, 24],
  },
  SF: {
    name: 'Laço do Mala', s: 12, a: 4, r: 18, special: true,
    desc: 'As contas do pulso laçam e seguram o rival onde ele está, selado por pouco tempo.',
    anim: [[0, 'ready'], [6, { p: 'xrcLassoW', gh: 0.2 }, 'o'], [12, { p: 'xrcLasso', gh: 0.7 }, 'snap'], [16, 'xrcLasso'], [24, 'xrcLassoHold', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 120], [15, 0]],
    // o acerto 0 é o de 300 (fora da luz), o 1 o de 380 (na luz); o onStart mascara o outro
    hits: [
      { f: 12, n: 4, box: [30, -150, XRC_SF_REACH - 30, 74], dmg: 34, stun: 26, bstun: 14, kb: [0, 0], stop: 6, h: 'mid', fx: 'xrcLaco', sfx: 'xrcContas', seal: XRC_SEAL_SF },
      { f: 12, n: 4, box: [30, -150, XRC_SF_REACH_LUZ - 30, 74], dmg: 34, stun: 26, bstun: 14, kb: [0, 0], stop: 6, h: 'mid', fx: 'xrcLaco', sfx: 'xrcContas', seal: XRC_SEAL_SF },
    ],
    ev: [[6, 'xrcMalaGira'], [12, 'xrcLacoFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SD: {
    name: 'Selo aos Pés', s: 9, a: 4, r: 18, special: true,
    desc: 'Cola um papel no chão onde pisa. A alma arrancada vai para o papel mais perto.',
    anim: [[0, 'ready'], [4, { p: 'xrcFloorW', gh: 0.2 }, 'o'], [9, { p: 'xrcFloor', gh: 0.5 }, 'snap'], [13, 'xrcFloor'], [21, 'xrcFloorW', 'o'], [31, 'ready', 'sine']],
    hits: [{ f: 9, n: 4, seg: XRC_PALM, pad: 22, dmg: 30, stun: 20, bstun: 12, kb: [160, 0], stop: 5, h: 'low', fx: 'xrcPapelada', sfx: 'xrcSlap' }],
    script: xrcFloorScript,
    ev: [[4, 'xrcTiraPapel'], [9, 'xrcPalmaChao']],
    cancel: ['X'], cw: [9, 24], whiffCancel: true,
  },
  SU: {
    name: 'Céu de Argolas', s: 5, a: 14, r: 18, special: true, xrcRing: true, inv: [1, 5],
    desc: 'Gira o bastão inteiro por cima da cabeça.',
    anim: [[0, 'ready'], [3, { p: 'xrcSkyW', gh: 0.3 }, 'o'], [5, { p: 'xrcSky', sa: -90, gh: 0.8 }, 'snap'], [9, { p: 'xrcSky', sa: -180 }, 'l'], [13, { p: 'xrcSky', sa: -270 }, 'l'], [17, { p: 'xrcSky', sa: -360 }, 'l'],
      [20, { p: 'xrcSky', sa: -430, gh: 0.4 }, 'o'], [28, { p: 'xrcTapEnd', sa: -410 }, 'o'], [37, { p: 'ready', sa: -450 }, 'sine']],
    hits: [
      { f: 5, n: 5, box: [-90, -260, 220, 160], dmg: 34, stun: 28, bstun: 12, kb: [60, -520], akb: [60, -540], stop: 5, h: 'high', fx: 'xrcTinir', sfx: 'xrcRing' },
      { f: 12, n: 6, box: [-100, -280, 240, 170], dmg: 50, stun: 32, bstun: 14, kb: [220, -900], akb: [220, -900], stop: 8, h: 'high', fx: 'xrcTinir', sfx: 'xrcRingBig', big: 1, jp: 0 },
    ],
    ev: [[5, 'xrcCeuFx']],
    cancel: ['X'], cw: [12, 30],
  },
  SB: {
    name: 'Estouro de Talismãs', s: 14, a: 4, r: 22, special: true, cd: 90, xrcAtarAt: 14,
    desc: 'Crava o vajra e os papéis estouram em volta. Arranca a alma do selado e ata a que estiver perto.',
    anim: [[0, 'ready'], [6, { p: 'xrcVajraW', gh: 0.2 }, 'o'], [11, { p: 'xrcVajraW', hip: [-10, -86] }], [14, { p: 'xrcVajra', gh: 0.8 }, 'snap'], [19, 'xrcVajra'], [28, { p: 'xrcFloorW', aux: 2 }, 'o'], [40, 'ready', 'sine']],
    hits: [{ f: 14, n: 4, box: [-150, -170, 300, 170], dmg: 46, stun: 26, bstun: 14, kb: [420, -160], stop: 8, h: 'mid', fx: 'xrcEstouro', sfx: 'xrcEstouro', big: 1, xrcExpel: true }],
    ev: [[6, 'xrcVajraFx'], [14, 'xrcEstouroFx']],
    cancel: ['X'], cw: [14, 30],
  },
  HD: {
    name: 'Corpo de Luz', s: 14, a: 4, r: 4,
    desc: 'Gasta as argolas acesas: sem papel, arranca a alma com qualquer golpe forte e a carrega no halo. Sem duas argolas, bate o cajado; aceso, recolhe a luz.',
    anim: [[0, 'ready'], [5, { p: 'xrcAbrirW', gh: 0.1 }, 'o'], [12, { p: 'xrcAbrir', glow: 0.6 }, 'sine'], [14, { p: 'xrcAbrir', glow: 1, gh: 0.6 }, 'snap'], [18, 'xrcAbrir'], [22, 'xrcAbrirEnd', 'o']],
    hits: [{ f: 14, n: 4, box: [-110, -220, 240, 220], dmg: 30, stun: 16, bstun: 10, kb: [460, -60], stop: 5, h: 'mid', fx: 'xrcClarao', sfx: 'xrcClarao' }],
    script: xrcLuzScript,
    ev: [[5, 'xrcAbrirFx'], [14, 'xrcAcendeFx']],
    cancel: ['X'], cw: [18, 22],
  },
  // ---------- ocultos (fora da contagem dos 49: só saem trocados pelo ↓ pesado no quadro 1) ----------
  XBC: {
    name: 'Bater o Cajado', hidden: true, s: 16, a: 4, r: 22,
    anim: [[0, 'xrcAbrirW'], [6, { p: 'xrcPilaoW', gh: 0.2 }, 'o'], [13, { p: 'xrcPilaoW', hip: [-12, -88] }], [16, { p: 'xrcPilao', gh: 0.9 }, 'snap'], [20, 'xrcPilao'], [30, { p: 'xrcPilao', hip: [4, -64] }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [15, 200], [18, 0]],
    hits: [{ f: 16, n: 4, box: [30, -90, 170, 92], dmg: 64, stun: 30, bstun: 16, kb: [160, -480], akb: [160, -480], gb: true, stop: 8, h: 'low', fx: 'xrcPonteira', sfx: 'xrcPilao', big: 1 }],
    ev: [[16, 'xrcPilaoFx']],
    cancel: ['S', 'X'], cw: [16, 30],
  },
  XRL: {
    name: 'Recolher a Luz', hidden: true, s: 6, a: 4, r: 8,
    anim: [[0, 'xrcAbrirEnd'], [6, { p: 'xrcAbrir', glow: 0.8 }, 'o'], [10, { p: 'xrcRecolhe', glow: 0.2 }, 'o'], [18, 'ready', 'sine']],
    hits: [],
    script: xrcRecolheScript,
    ev: [[6, 'xrcRecolheFx']],
  },
  HB: {
    name: 'Arrancar', s: 14, a: 4, r: 22,
    desc: 'A palma entra no peito e sai com a alma de quem está selado. Sem selo, cola um papel.',
    anim: [[0, 'ready'], [6, { p: 'xrcArrancarW', gh: 0.2 }, 'o'], [12, { p: 'xrcArrancarW', hip: [-14, -82] }], [14, { p: 'xrcArrancar', gh: 0.9 }, 'snap'], [19, 'xrcArrancar'], [27, 'xrcArrancarPuxa', 'snap'], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 500], [18, 0]],
    hits: [{ f: 14, n: 4, seg: XRC_PALM, pad: 24, dmg: 62, stun: 30, bstun: 16, kb: [220, 0], stop: 9, h: 'mid', fx: 'xrcArranco', sfx: 'xrcArranco', big: 1, xrcExpel: true }],
    ev: [[6, 'xrcArrancarW'], [14, 'xrcArrancarFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Talismã Cadente', s: 6, a: 2, r: 14, air: true, special: true, landLag: 6,
    desc: 'Papel em diagonal para baixo: sela, ou cola no chão.',
    anim: [[0, 'xrcFall'], [3, { p: 'xrcAirThrowW', gh: 0.2 }, 'o'], [6, { p: 'xrcAirThrow', gh: 0.6 }, 'snap'], [10, 'xrcAirThrow'], [22, 'xrcFall', 'sine']],
    proj: [[6, 'xrcOfudaAr']],
    hits: [],
    ev: [[6, 'xrcLancaFx']],
  },
  JSD: {
    name: 'Estaca de Vajra', s: 7, a: 30, r: 10, air: true, special: true, landEnds: true, landLag: 10,
    desc: 'Desce cravando o vajra e deixa um papel onde pousa.',
    anim: [[0, 'xrcFall'], [4, { p: 'xrcVajraW', gh: 0.3, fF: [16, -30], fB: [-14, -20] }, 'o'], [7, { p: 'xrcStake', gh: 1 }, 'snap'], [37, { p: 'xrcStake', gh: 0.6 }], [47, 'xrcFall', 'sine']],
    impulse: [[7, 1500, 0]],
    hits: [{ f: 7, n: 30, seg: [XRC_PALM, XRC_LEG], pad: 26, dmg: 56, stun: 24, bstun: 13, kb: [200, -260], akb: [160, 700], gb: true, stop: 7, h: 'high', fx: 'xrcEstouro', sfx: 'xrcPilao', big: 1 }],
    ev: [[4, 'xrcVajraFx']],
    onLand: xrcStakeLand,
  },
  // ---------- supremo ----------
  X: {
    name: 'O Selo dos Seis Caminhos', super: true, special: true, freeze: 20, s: 16, a: 6, r: 26,
    desc: 'As seis argolas fecham no rival e o 封 lacra a alma dele.',
    anim: [[0, 'ready'], [6, { p: 'xrcThrustW', gh: 0.4 }, 'o'], [13, { p: 'xrcThrustW', hip: [-16, -82] }], [16, { p: 'xrcThrust', gh: 1, glow: 1 }, 'snap'], [22, 'xrcThrust'], [34, 'xrcThrustEnd', 'o'], [48, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 10) F.vx = 0;
      else if (f <= 21) chaseTo(F, xrcPast(O), 120, 1200);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 6, seg: XRC_FERRULE, pad: 30, dmg: XRC_X_OPEN, stun: 40, bstun: 24, kb: [60, -120], stop: 10, h: 'mid', fx: 'xrcPonteira', sfx: 'xrcXAbre', chip: 20, g: 60, big: 2, cine: 'xrcSeis' }],
    ev: [[2, 'xrcXCall'], [16, 'xrcPonteiraFx']],
  },
});

// ---------- cinemática do supremo: O Selo dos Seis Caminhos ----------
XRC_DEF.anims['cine.xrcSeis'] = {
  k: [
    [0, { p: 'xrcThrust', glow: 1 }], [16, 'xrcThrustEnd', 'o'],
    // quatro papéis saem da fieira para os pulsos e tornozelos dele
    [18, 'xrcXFan', 'o'], [22, { p: 'xrcXFan', hB: [62, -40] }, 'snap'], [28, { p: 'xrcXFan', hB: [60, -6] }, 'snap'], [34, { p: 'xrcXFan', hB: [62, -40] }, 'snap'], [40, { p: 'xrcXFan', hB: [58, 4] }, 'snap'],
    // as seis argolas saem do bastão erguido, uma a cada 15
    [56, 'xrcXRaise', 'o'], [68, { p: 'xrcXRaise', hF: [22, -48] }], [70, { p: 'xrcXRaise', hF: [26, -40] }, 'snap'], [85, { p: 'xrcXRaise', hF: [26, -40] }, 'snap'], [100, { p: 'xrcXRaise', hF: [26, -40] }, 'snap'],
    [115, { p: 'xrcXRaise', hF: [26, -40] }, 'snap'], [130, { p: 'xrcXRaise', hF: [26, -40] }, 'snap'], [145, { p: 'xrcXRaise', hF: [28, -36], glow: 1 }, 'snap'],
    // o cesto acende; a mão entra no peito e puxa a alma
    [160, { p: 'xrcAbrir', glow: 1 }, 'o'], [176, { p: 'xrcAbrir', glow: 1, hd: -24 }, 'sine'], [184, 'xrcXPull', 'o'], [190, { p: 'xrcXPull', gh: 0.8 }, 'snap'], [198, 'xrcXPullBack', 'o'],
    // crava o vajra e bate o selo do tamanho de uma porta
    [222, { p: 'xrcVajraW', glow: 1 }, 'o'], [232, { p: 'xrcXSlap', gh: 0.6 }, 'snap'], [XRC_X_FINAL, { p: 'xrcXSlap', hB: [62, -24] }, 'snap'], [262, { p: 'xrcXSlap', glow: 0.6 }], [282, 'xrcBow', 'o'], [XRC_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.xrcSeis = {
  len: XRC_X_LEN, aAnim: 'cine.xrcSeis',
  vAnim: [[0, 'cineHit'], [20, 'xrcBound'], [186, 'xrcOco'], [204, 'xrcBound']],
  setup(M, A, D) {
    xrcInit(M, A);
    A.xrcXRings = A.xrcRings;
    const f = A.face, lim = xrcLim() - 40;
    const vx = clamp(D.x, -lim + 200, lim - 200), mx = clamp(vx - f * 160, -lim, lim);
    emit(M, 'xrcXSetup', A, { target: D.slot, vx, mx, side: f, rings: A.xrcRings });
    return {
      a: [[0, A.x, 0], [20, mx, 0, 'o'], [XRC_X_LEN, mx, 0]],
      v: [[0, D.x, D.y], [20, vx, 0, 'o'], [60, vx, -18, 'o'], [180, vx, -24], [196, vx - f * 26, -30, 'o'], [XRC_X_FINAL - 1, vx, -20]],
    };
  },
  events: [
    [2, 'xrcXFolha'], [20, 'xrcXPapel'],
    ...XRC_X_RINGS_AT.map((fr, i) => [fr - 4, 'xrcXArgola', { i }]),
    ...XRC_X_RINGS_AT.map(fr => [fr, 'dmg', { dmg: XRC_X_RING, fx: 'xrcTinir', sfx: 'xrcRing', big: 1 }]),
    [170, 'xrcXLuz'], [186, 'xrcXPuxar'], [190, 'dmg', { dmg: XRC_X_PULL, fx: 'xrcArranco', sfx: 'xrcArranco', big: 2 }], [204, 'xrcXEmbrulha'],
    [226, 'xrcXCrava'], [232, 'xrcXSelo'], [280, 'xrcXFim'],
  ],
  // o +6 por argola acesa (lidas na abertura) e o "depois": argolas em 1, luz fechada, papéis e alma zerados e o rival
  // selado se viver. Papéis e alma são entidades sem corpo (sólidas): o startCine não as apaga, quem apaga é este roteiro
  step(M, A, D, f) {
    if (f === 1) {
      for (const P of M.projectiles) if (!P.dead && (P.type === 'xrcPapel' || P.type === 'xrcAlma') && P.xrc === A.slot) killProj(M, P, 'cine');
      A.xrcHold = 'nada'; A.xrcToll = 0;
      if (A.xrcLuz) xrcLuzOff(M, A, 'cine');
    }
    if (f === XRC_X_FINAL - 1 && A.xrcXRings > 0 && D.hp > 1) {
      const b = Math.min(A.xrcXRings * XRC_X_PER_RING, D.hp - 1);
      D.hp -= b; D.comboDmg += b;
      emit(M, 'xrcXBonus', A, { target: D.slot, dmg: b, rings: A.xrcXRings, px: D.x, py: D.y - 120 });
    }
    if (f === XRC_X_LEN - 2) {
      A.xrcRings = XRC_RINGS_START; A.xrcXRings = 0; A.xrcLuz = 0; A.xrcDarkT = 0; A.xrcHold = 'nada'; A.xrcToll = 0;
      if (D.hp > 0) D.sealT = Math.max(D.sealT, XRC_X_AFTER_SEAL);
    }
  },
  final: { f: XRC_X_FINAL, hit: { dmg: XRC_X_SEAL, stun: 44, kb: [700, -420], akb: [700, -460], wb: true, stop: 18, h: 'mid', fx: 'xrcXSeloHit', sfx: 'xrcXSelo', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.95], [56, 'victim', 1.2], [70, 'victim', 1.3], [150, 'mid', 1.0], [168, 'attacker', 1.4], [186, 'mid', 1.15], [210, 'victim', 1.2], [226, 'mid', 1.0], [XRC_X_FINAL, 'victim', 1.35], [262, 'mid', 0.9], [XRC_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// O plano comum (aiNeutral) joga o neutro com a tabela de golpes; este gancho decide antes dele o que é do rito:
//  1. barra cheia: o supremo (o mesmo critério do plano comum);
//  2. o rival atacando ao alcance: cala e deixa a defesa do plano comum agir;
//  3. Corpo de Luz: recolhe com uma argola e sem alma; com a alma no halo, bate perto (cada acerto a toca);
//  4. alma pregada: atrás dele, guarda a passagem e ata com o Estouro quando o rival chega perto dela (ou com dois toques,
//     ou com o relógio no fim); à frente, ata com o Talismã se ela estiver mais perto que o rival, ou a toca com as argolas;
//  5. sem alma: rival selado e perto, Arrancar ou um combo fluido (o último golpe arranca); prepara o chão (Selo aos Pés)
//     com menos de dois papéis e o rival longe; sela de meia distância; três argolas e o rival selado ou caído: a luz.
// (o rito tem de aparecer em mais da metade das partidas dos níveis 4 e 8: out/porte45/exorcist/equilibrio.mjs)
const XRC_AI_P = { prep: 0.05, seal: 0.06, expel: 0.4, luz: 0.06, atar: 0.5, guard: 0.3 };
const XRC_AI_FIN = [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KB', 'KB2', 'KCB']];
const XRC_AI_RING = [['L1', 'L2', 'H'], ['L1', 'L2', 'HU'], ['LU', 'LU2']];
function xrcAiSuper(AI, F, O, dist) {
  if (F.meter < 100) return false;
  const C = charOf(F), cfg = AI.cfg;
  if (cfg.iq) return aiSmartSuper(AI, F, O, C, dist, AI.seen[Math.max(0, AI.seen.length - 1 - Math.max(0, cfg.react))] || O);
  const good = oppRecovering(O) || (dist < moveReach(C, 'X') * 0.8 && aiRand(AI) < 0.05);
  return good && aiRand(AI) < cfg.superUse * 0.5;
}
function xrcAiLuz(AI, M, F, O, dist, S, R, route) {
  if (F.xrcRings <= 1 && !S && R() < 0.1) return aiPress(AI, F, 'HD');
  if (dist < 150 && R() < 0.35) return route(S ? XRC_AI_RING.concat(XRC_AI_FIN) : [['L1', 'L2', 'H'], ['K', 'HF'], ['HB']]);
  if (dist >= 150 && dist < 300 && R() < 0.06) return aiPress(AI, F, 'SF');
  return undefined;
}
function xrcAiSoul(AI, M, F, O, dist, S, R, walk, route) {
  const behind = (F.x - S.px) * (O.x - F.x) > 0, dS = Math.abs(F.x - S.px), oS = Math.abs(O.x - S.px);
  const toSoul = S.px > F.x ? IN.RIGHT : IN.LEFT;
  // o Estouro ata de qualquer lado, a até 260: o prêmio vale mais que esperar os toques
  if (dS <= XRC_SB_REACH - 30 && !(F.cd.SB > 0) && (F.xrcToll >= 1 || oS < 260 || F.xrcSoulT < 200 || R() < 0.35)) return aiPress(AI, F, 'SB');
  // à frente e mais perto que o rival: o Talismã chega nela antes dele
  if (!behind && dS < dist - 40 && dS < 360 && R() < XRC_AI_P.atar) return aiPress(AI, F, 'SN');
  if (!behind && dS < 150 && F.xrcToll < XRC_TOUCH_MAX && R() < 0.3) return aiPress(AI, F, R() < 0.5 ? 'H' : 'L2');
  // atrás dele: guarda a passagem; o rival chegando perto, recua para a alma (o Estouro alcança)
  if (behind && dist < 150 && oS > 200 && R() < XRC_AI_P.guard) return route(R() < 0.5 ? [['L1', 'L2', 'H']] : [['K', 'K2', 'KC']]);
  if (dS > XRC_SB_REACH - 60 && R() < 0.4) return walk(toSoul, 8);
  return undefined;
}
function xrcAiPrep(AI, M, F, O, dist, R, route) {
  const sealed = O.sealT > 0, list = xrcPapers(M, F), papers = list.length;
  // há papel onde a alma pode ficar pregada (a até 700 u do rival)?
  const pinable = list.some(Q => Math.abs(Q.px - O.x) <= XRC_SOUL_REACH);
  if (sealed && F.xrcCd <= 0) {
    // rival selado: arranca de perto, com menos pressa se não há papel onde pregar a alma (metade dos arrancos vai ao papel;
    // parar para colar papel com o rival já selado custava mais do que valia)
    if (dist < 120 && R() < (pinable ? XRC_AI_P.expel : XRC_AI_P.expel * 0.7)) return R() < 0.45 ? aiPress(AI, F, 'HB') : route(XRC_AI_FIN);
    if (dist < 160 && !(F.cd.SB > 0) && R() < (pinable ? 0.12 : 0.04)) return aiPress(AI, F, 'SB');
  }
  if (F.xrcRings >= 3 && (sealed || O.st === 'down' || O.st === 'getup') && dist > 150 && dist < 350 && xrcCanLight(M, F) && R() < XRC_AI_P.luz) return aiPress(AI, F, 'HD');
  if (papers === 0 && dist > 320 && R() < XRC_AI_P.prep * 1.5) return aiPress(AI, F, 'SD');
  if (papers < XRC_PAPER_MAX && dist > 320 && R() < XRC_AI_P.prep) return aiPress(AI, F, 'SD');
  if (!sealed && dist > 250 && dist < 420 && R() < XRC_AI_P.seal) return aiPress(AI, F, 'SN');
  if (!sealed && dist > 180 && dist < 300 && R() < XRC_AI_P.seal * 0.5) return aiPress(AI, F, 'SF');
  return undefined;
}
function xrcAiHook(AI, M, F, O, dist) {
  if (F.xrcRound !== M.round || !aiFree(F)) return undefined;
  if (xrcAiSuper(AI, F, O, dist)) return IN.SUPER;
  if (O.st === 'attack' && O.mv && dist < moveReach(charOf(O), O.mv) + 60) return undefined;
  const R = () => aiRand(AI), S = xrcSoulOf(M, F);
  const walk = (bits, n) => { AI.plan = [{ bits, n }]; return bits; };
  const route = list => aiStartCombo(AI, M, F, O, list[Math.floor(R() * list.length) % list.length]);
  if (F.xrcLuz) return xrcAiLuz(AI, M, F, O, dist, S, R, route);
  if (S && S.mode !== 'voo' && S.where === 'papel') return xrcAiSoul(AI, M, F, O, dist, S, R, walk, route);
  if (S) return dist < 140 && R() < 0.2 ? route(XRC_AI_RING) : undefined;
  return xrcAiPrep(AI, M, F, O, dist, R, route);
}

AI_PLUS.exorcist = {
  plan: 'poke', range: 150, keep: 300,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'LB'], far: ['SN'], mid: ['SN', 'SF', 'HF'], approach: ['HF', 'KF', 'LF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'HF'], ['K', 'HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['LB', 'HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'H'], ['HF']],
  aiHook: xrcAiHook,
};
