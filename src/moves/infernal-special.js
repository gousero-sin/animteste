// Carcereiro do Inferno — especiais, as cinco variantes com preso (ocultas: trocam no quadro 1 do roteiro), Trancar,
// Bafo da Lanterna, os aéreos com especial, o supremo e a IA.
//   especial      Gancho do Carcereiro   lança o gancho reto; se fisgar, traz e fecha o grilhão      · com preso: Recolher
//   → especial    Portão que Bate        um passo e a bola vem de lado, larga                        · com preso: Vem Buscar
//   ↓ especial    Varredura de Ferro     a corrente da bola varre o chão, longe (baixo)              · com preso: Âncora
//   ↑ especial    Gancho ao Alto         anti-aéreo; no ar, fisga e prende                           · com preso: Içar
//   ← especial    Giro do Gancho         gira o gancho baixo em volta do corpo e traz quem está perto · com preso: Puxão do Grilhão
//   ↓ pesado      Trancar                pisa a corrente e larga a bola; com preso, gira uma chave
//   ← pesado      Bafo da Lanterna       três tiques de cinza; o terceiro quebra a guarda
//   no ar         Fisga do Alto · no ar ↓ Pião de Chumbo · supremo Prisão Perpétua (CINE.crcPerpetua)
// Os LANCES (Vem Buscar, Âncora, Içar, Puxão) só passam da guarda se o preso puxou; aí saem 6 quadros mais cedo.
'use strict';

const CRC_LANCE_SLOW = 6;                              // o lance comum (o preso não puxou) é 6 quadros mais lento
const CRC_CHAIN_BOX = [-30, -430, 400, 440];           // onde a corrente alcança o preso (Âncora, Içar, Puxão)
const CRC_X_OPEN = 20, CRC_X_LEN = 300, CRC_X_FINAL = 250, CRC_X_FINAL_DMG = 60, CRC_X_ANO = 10;
const CRC_X_HAUL = [[26, 10], [38, 10], [50, 10], [62, 10]];
const CRC_X_GATE = [94, 44];
const CRC_X_TALLY = [[170, 18], [185, 20], [200, 22], [215, 24], [230, 26]];
const CRC_X_HIDE = [158, 248];
const CRC_X_HOOK_V = 1680;                             // o gancho do supremo: 28 por quadro, 26 quadros (cruza 730)                         // o rival dentro da lanterna

Object.assign(CRC_DEF.poses, crcPoses({
  // gancho do carcereiro: gira o gancho atrás da cabeça e solta reto
  crcThrowW: { hip: [-10, -78], ln: -6, hd: 4, hF: [-14, -28], hB: [-18, 36], fF: [36, 0], fB: [-42, 0], cl: 62, ca: -160 },
  crcThrow: { hip: [14, -72], ln: 20, hd: 0, hF: [62, -10], hB: [-22, 34], fF: [52, 0], fB: [-42, 0], glow: 0.5 },
  crcThrowEnd: { hip: [10, -74], ln: 16, hd: 2, hF: [46, 6], hB: [-20, 34], fF: [50, 0], fB: [-42, 0] },
  // mão sobre mão na corrente (Recolher, supremo)
  crcHaulA: { hip: [-6, -72], ln: 2, hd: 4, hF: [50, 4], hB: [14, 18], fF: [40, 0], fB: [-42, 0] },
  crcHaulB: { hip: [-14, -70], ln: -10, hd: 6, hF: [12, 16], hB: [46, 2], fF: [40, 0], fB: [-44, 0] },
  // portão que bate: a bola vem de lado, larga, na altura do peito
  crcGateW: { hip: [-14, -76], ln: -10, hd: 8, hF: [30, 8], hB: [-44, 0], fF: [34, 0], fB: [-44, 0], bl: 96, ba: 178 },
  crcGate: { hip: [18, -70], ln: 22, hd: 0, hF: [6, 26], hB: [52, 6], fF: [60, 0], fB: [-44, 0], bl: 80, ba: 0, glow: 0.5 },
  crcGateEnd: { hip: [16, -72], ln: 18, hd: 2, hF: [10, 26], hB: [40, 22], fF: [58, 0], fB: [-44, 0], bl: 84, ba: 70 },
  // vem buscar: puxa-se pela corrente, de ombro (a mão de trás na corrente do cinturão)
  crcChargeW: { hip: [-10, -68], ln: 10, hd: 6, hF: [40, 14], hB: [20, 30], fF: [34, 0], fB: [-48, 0] },
  crcCharge: { hip: [20, -62], ln: 44, hd: -14, hF: [10, 34], hB: [-30, 26], fF: [58, 0], fB: [-54, -6], glow: 0.4 },
  crcChargeEnd: { hip: [14, -68], ln: 26, hd: -4, hF: [24, 28], hB: [-26, 30], fF: [54, 0], fB: [-46, 0] },
  // varredura de ferro: agacha e a corrente da bola corre rente ao chão
  crcSweepW: { hip: [-8, -54], ln: 24, hd: 6, hF: [28, 30], hB: [-36, 30], fF: [36, 0], fB: [-42, 0], bl: 90, ba: 150 },
  crcSweep: { hip: [6, -46], ln: 38, hd: -2, hF: [20, 40], hB: [52, 44], fF: [58, 0], fB: [-40, 0], bl: 150, ba: 6 },
  // âncora: a mão de trás crava a corrente no chão, o joelho desce junto
  crcAnchorW: { hip: [-6, -82], ln: -6, hd: -2, hF: [34, 0], hB: [10, -52], fF: [34, 0], fB: [-38, 0] },
  crcAnchor: { hip: [4, -50], ln: 34, hd: 8, hF: [36, 30], hB: [34, 56], fF: [44, 0], fB: [-44, 0], glow: 0.5 },
  // gancho ao alto: o gancho sobe em diagonal
  crcSkyW: { hip: [-4, -60], ln: 20, hd: 4, hF: [16, 30], hB: [-18, 38], fF: [36, 0], fB: [-38, 0], cl: 50, ca: 120 },
  crcSky: { hip: [12, -84], ln: 2, hd: -12, hF: [46, -34], hB: [-24, 30], fF: [34, 0], fB: [-30, 0], cl: 110, ca: -54, glow: 0.4 },
  crcSkyEnd: { hip: [4, -80], ln: 4, hd: -6, hF: [44, -20], hB: [-22, 34], fF: [34, 0], fB: [-32, 0], cl: 90, ca: 10 },
  // içar: a corrente passa por uma argola no alto e ele puxa para baixo com as duas mãos
  crcHoistW: { hip: [-6, -84], ln: -8, hd: -10, hF: [30, -50], hB: [14, -44], fF: [34, 0], fB: [-38, 0] },
  crcHoist: { hip: [-10, -60], ln: 12, hd: 6, hF: [28, 30], hB: [12, 20], fF: [38, 0], fB: [-44, 0], glow: 0.4 },
  // giro do gancho: gira o gancho baixo em volta do corpo
  crcWhirlW: { hip: [-4, -70], ln: 6, hd: 4, hF: [-30, 20], hB: [-20, 34], fF: [34, 0], fB: [-38, 0], cl: 80, ca: 170 },
  crcWhirl: { hip: [0, -62], ln: 14, hd: 0, hF: [44, 30], hB: [-26, 30], fF: [40, 0], fB: [-42, 0], cl: 100, ca: 8 },
  // puxão do grilhão: as duas mãos na corrente do cinturão, o corpo inteiro para trás
  crcYankW: { hip: [4, -74], ln: 16, hd: 2, hF: [48, 16], hB: [30, 26], fF: [42, 0], fB: [-38, 0] },
  crcYank: { hip: [-22, -66], ln: -18, hd: 10, hF: [8, 20], hB: [-14, 28], fF: [44, 0], fB: [-46, 0], glow: 0.5 },
  // trancar: pisa a corrente (a bota sobe e desce) e larga a bola à frente
  crcStompW: { hip: [-6, -84], ln: 4, hd: 6, hF: [30, 14], hB: [-10, -30], fF: [40, -44], fB: [-14, 0], bl: 70, ba: -120 },
  crcStomp: { hip: [8, -70], ln: 18, hd: 10, hF: [26, 34], hB: [-4, -20], fF: [46, 0], fB: [-36, 0], bl: 80, ba: -100 },
  crcDrop: { hip: [10, -64], ln: 28, hd: 6, hF: [20, 40], hB: [54, 24], fF: [48, 0], fB: [-40, 0], bl: 96, ba: 62, glow: 0.4 },
  // bafo da lanterna: tira a lanterna do gancho com a mão de trás e abre a portinhola na cara do rival
  crcBlowW: { hip: [-8, -80], ln: 4, hd: 2, hF: [30, 10], hB: [-8, -48], fF: [36, 0], fB: [-38, 0], aux: 0.3 },
  crcBlow: { hip: [8, -76], ln: 16, hd: -2, hF: [22, 26], hB: [44, -34], fF: [48, 0], fB: [-38, 0], aux: 1, glow: 0.8 },
  // no ar
  crcAirThrowW: { hip: [0, -90], ln: -10, hd: 6, hF: [-6, -40], hB: [-24, 20], fF: [18, -36], fB: [-14, -20], cl: 50, ca: -140 },
  crcAirThrow: { hip: [0, -88], ln: 26, hd: -4, hF: [50, 30], hB: [-28, 6], fF: [-10, -40], fB: [-30, -26], glow: 0.4 },
  crcTopA: { hip: [0, -90], ln: 8, hd: 6, hF: [28, -6], hB: [0, 54], fF: [20, -44], fB: [-18, -40], bl: 80, ba: 50 },
  crcTopB: { hip: [0, -90], ln: 8, hd: 6, hF: [28, -6], hB: [0, 54], fF: [20, -44], fB: [-18, -40], bl: 80, ba: 130 },
  // supremo: o gancho gira (ca anda pelas chaves da animação) e a lanterna erguida
  crcXSpin: { hip: [-8, -80], ln: -6, hd: -4, hF: [10, -50], hB: [-20, 34], fF: [36, 0], fB: [-42, 0], cl: 90, ca: 0, glow: 0.7 },
  crcXLamp: { hip: [-4, -82], ln: 2, hd: -6, hF: [34, 10], hB: [-12, -50], fF: [34, 0], fB: [-36, 0], aux: 1, glow: 1 },
  crcXKey: { hip: [-2, -82], ln: -2, hd: -12, hF: [-2, -52], hB: [-12, -48], fF: [34, 0], fB: [-36, 0], aux: 0.5, glow: 0.6 },
}));

// troca para a variante com preso no quadro 1 (o golpe de base nem chega a sair)
function crcSwap(id) {
  return (M, F, O, f) => { if (f === 1 && crcBound(F, O)) startMove(M, F, id, 0); };
}
// começo de um lance: trava se o preso puxou (sem defesa) e, nesse caso, o lance sai 6 quadros mais cedo
function crcLanceStart(F) {
  F.crcOpen = F.crcPuxouT > 0 ? 1 : 0;
  if (F.crcOpen) { F.mf = CRC_LANCE_SLOW + 1; F.af = F.mf; }
}
// Trancar: gira uma chave na argola do cinturão (uma vez por prisão)
function crcTryLock(M, F, O) {
  if (!crcBound(F, O) || F.crcLock || F.crcKeys < 1) return false;
  F.crcLock = 1; F.crcKeys--;
  F.crcPrazo = crcPrazoFor(F.crcPena) + CRC_PRAZO_LOCK;
  crcSay(F, '');
  emit(M, 'crcLock', F, { target: O.slot, pena: F.crcPena, keys: F.crcKeys });
  return true;
}
// a volta do gancho do supremo: três voltas (doze quartos) entre os quadros 4 e 16
const CRC_X_SPIN = [];
for (let k = 0; k <= 12; k++) CRC_X_SPIN.push([4 + k, { p: 'crcXSpin', ca: -90 * k, gh: 0.6 }, 'l']);

Object.assign(MOVES.infernal, {
  SN: {
    name: 'Gancho do Carcereiro', s: 13, a: 2, r: 26, special: true,
    desc: 'Lança o gancho reto. Se fisgar, traz e fecha o grilhão: mais um ano.',
    anim: [[0, 'ready'], [7, { p: 'crcThrowW', gh: 0.2 }, 'o'], [11, { p: 'crcThrowW', ca: -260 }], [13, { p: 'crcThrow', gh: 0.7 }, 'snap'], [18, 'crcThrow'], [29, 'crcThrowEnd', 'o'], [41, 'ready', 'sine']],
    proj: [[13, 'crcHook']],
    script: crcSwap('SNR'),
    ev: [[7, 'crcSpinFx'], [13, 'crcThrowFx']],
    cancel: ['X'], cw: [13, 34],
  },
  SNR: {
    name: 'Recolher', s: 10, a: 4, r: 16, special: true, hidden: true,
    desc: 'Recolhe corrente no braço: o grilhão encurta.',
    anim: [[0, 'ready'], [5, 'crcHaulA', 'o'], [10, { p: 'crcHaulB', gh: 0.3 }, 'snap'], [15, 'crcHaulA', 'sine'], [20, 'crcHaulB', 'snap'], [30, 'ready', 'sine']],
    // puxão de mão: só acerta se o preso estiver na ponta da corrente (o gerente crcWard decide no quadro do acerto)
    hits: [{ f: CRC_REEL_HIT, n: 4, box: CRC_CHAIN_BOX, dmg: 16, stun: 14, bstun: 8, kb: [0, 0], akb: [0, -200], pull: 220, stop: 4, h: 'mid', fx: 'crcIron', sfx: 'crcRattle' }],
    script(M, F, O, f) {
      if (f === 1 && !crcBound(F, O)) F.hitMask |= 1;
      if (f === CRC_REEL_HIT && crcBound(F, O)) { F.crcLen = Math.max(CRC_LEN_MIN, F.crcLen - CRC_REEL_STEP); emit(M, 'crcReel', F, { target: O.slot, len: F.crcLen }); }
    },
    ev: [[5, 'crcHaulFx'], [15, 'crcHaulFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Portão que Bate', s: 16, a: 5, r: 24, special: true,
    desc: 'Um passo e a bola vem de lado, larga, como portão de cela.',
    anim: [[0, 'ready'], [8, { p: 'crcGateW', gh: 0.2 }, 'o'], [14, { p: 'crcGateW', hip: [-16, -76] }], [15, { p: 'crcGateW', hip: [-4, -73], ba: 94, gh: 0.6 }, 'l'], [16, { p: 'crcGate', gh: 0.9 }, 'l'], [21, 'crcGate'], [31, 'crcGateEnd', 'o'], [45, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [13, 420], [18, 160], [22, 0]],
    hits: [{ f: 16, n: 5, seg: CRC_BALL, pad: 24, dmg: 78, stun: 28, bstun: 16, kb: [780, -120], stop: 9, wb: true, h: 'mid', fx: 'crcBall', sfx: 'crcGate', big: 1, chip: 4, g: 30 }],
    script: crcSwap('SFR'),
    ev: [[13, 'crcStepFx'], [16, 'crcGateFx']],
    cancel: ['X'], cw: [16, 32],
  },
  SFR: {
    name: 'Vem Buscar', s: 18, a: 6, r: 22, special: true, hidden: true,
    desc: 'Puxa-se pela corrente até o preso, de ombro.',
    anim: [[0, 'ready'], [7, 'crcChargeW', 'o'], [12, { p: 'crcCharge', gh: 0.8 }, 'o'], [18, { p: 'crcCharge', gh: 1 }], [24, { p: 'crcCharge', gh: 0.5 }], [32, 'crcChargeEnd', 'o'], [46, 'ready', 'sine']],
    hits: [{ f: 18, n: 6, seg: [['neck', 'head'], ['neck', 'sh', 'eF']], pad: 28, dmg: 48, stun: 30, bstun: 16, kb: [520, -80], akb: [460, -300], stop: 9, h: 'mid', fx: 'crcBoot', sfx: 'crcBall', big: 1, crcLance: true, crcAno: 8, crcOpenGb: true }],
    // lento e inevitável: anda pela corrente até 70 do preso
    script(M, F, O, f) {
      if (f === 1) crcLanceStart(F);
      if (F.mf >= 8 && F.mf <= 23) { crcFaceO(F, O); chaseTo(F, O, 70, 1250); } else F.vx *= 0.7;
    },
    ev: [[8, 'crcHaulFx'], [12, 'crcStepFx'], [16, 'crcStepFx']],
    cancel: ['X'], cw: [18, 34],
  },
  SD: {
    name: 'Varredura de Ferro', s: 14, a: 4, r: 24, special: true,
    desc: 'A corrente da bola varre o chão, longe.',
    anim: [[0, 'ready'], [8, { p: 'crcSweepW', gh: 0.2 }, 'o'], [14, { p: 'crcSweep', gh: 0.8 }, 'snap'], [18, 'crcSweep'], [28, { p: 'crcSweep', hB: [40, 46], bl: 120, ba: 40 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [9, 120], [15, 0]],
    hits: [{ f: 14, n: 4, box: [30, -64, 232, 64], dmg: 56, stun: 24, bstun: 13, kb: [240, 0], kd: true, stop: 7, h: 'low', fx: 'crcIron', sfx: 'crcChain', big: 1, chip: 3 }],
    script: crcSwap('SDR'),
    ev: [[14, 'crcSweepFx']],
    cancel: ['X'], cw: [14, 28],
  },
  SDR: {
    name: 'Âncora', s: 20, a: 4, r: 22, special: true, hidden: true,
    desc: 'Crava a corrente no chão: o preso desce junto.',
    anim: [[0, 'ready'], [8, 'crcAnchorW', 'o'], [16, { p: 'crcAnchorW', hip: [-6, -86] }, 'sine'], [20, { p: 'crcAnchor', gh: 0.6, sq: 0.92 }, 'snap'], [24, { p: 'crcAnchor', sq: 1 }], [34, { p: 'crcAnchor', hip: [2, -56] }, 'o'], [46, 'ready', 'sine']],
    // no chão lança; no ar crava e quica
    hits: [{ f: 20, n: 4, box: CRC_CHAIN_BOX, dmg: 30, stun: 36, bstun: 14, kb: [40, -900], akb: [40, 1300], gb: true, stop: 10, h: 'mid', fx: 'crcIron', sfx: 'crcAnchor', big: 1, crcLance: true, crcAno: 9 }],
    script(M, F, O, f) { if (f === 1) crcLanceStart(F); },
    ev: [[20, 'crcAnchorFx']],
    cancel: ['X'], cw: [20, 34],
  },
  SU: {
    name: 'Gancho ao Alto', s: 8, a: 8, r: 26, special: true,
    desc: 'O gancho sobe em diagonal; no ar, fisga e prende.',
    anim: [[0, 'ready'], [5, { p: 'crcSkyW', gh: 0.2 }, 'o'], [8, { p: 'crcSky', gh: 0.9 }, 'snap'], [16, { p: 'crcSky', gh: 0.4 }], [26, 'crcSkyEnd', 'o'], [42, 'ready', 'sine']],
    inv: [1, 5],
    vel: [[0, 0], [4, 300], [9, 0]],
    hits: [{ f: 8, n: 8, seg: CRC_HOOK, pad: 26, dmg: 52, stun: 32, bstun: 14, kb: [60, -980], akb: [-140, 520], stop: 7, h: 'mid', fx: 'crcIron', sfx: 'crcHook', big: 1, bind: CRC_BIND_T, crcBind: true, crcBindAir: true }],
    script: crcSwap('SUR'),
    ev: [[8, 'crcSkyFx']],
    jc: true, cancel: ['X'], cw: [8, 26],
  },
  SUR: {
    name: 'Içar', s: 18, a: 4, r: 14, special: true, hidden: true,
    desc: 'Uma argola de ferro abre no ar e o preso sobe pendurado pelo pulso.',
    anim: [[0, 'ready'], [8, 'crcHoistW', 'o'], [15, { p: 'crcHoistW', hip: [-6, -88] }, 'sine'], [18, { p: 'crcHoist', gh: 0.6 }, 'snap'], [24, 'crcHoist'], [36, 'ready', 'sine']],
    hits: [{ f: 18, n: 4, box: CRC_CHAIN_BOX, dmg: 26, stun: 34, bstun: 14, kb: [0, -420], akb: [0, -260], stop: 8, h: 'mid', fx: 'crcIron', sfx: 'crcHang', big: 1, crcLance: true, crcAno: 6, crcHang: true }],
    script(M, F, O, f) { if (f === 1) crcLanceStart(F); },
    ev: [[8, 'crcRingFx']],
    cancel: ['X'], cw: [20, 35],
  },
  SB: {
    name: 'Giro do Gancho', s: 9, a: 8, r: 20, special: true,
    desc: 'Gira o gancho baixo em volta do corpo e traz quem está perto.',
    anim: [[0, 'ready'], [5, { p: 'crcWhirlW', gh: 0.2 }, 'o'], [9, { p: 'crcWhirl', gh: 0.8, turn: 0.2 }, 'snap'], [13, { p: 'crcWhirl', turn: 1, ca: 172 }, 'l'], [17, { p: 'crcWhirl', turn: 1.8, ca: 352, gh: 0.3 }, 'l'], [24, { p: 'crcWhirlW', turn: 2, ca: 360 + 170 }, 'o'], [37, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 8, box: [-150, -116, 300, 116], dmg: 44, stun: 26, bstun: 13, kb: [0, 0], akb: [0, -300], pullTo: 70, stop: 6, h: 'mid', fx: 'crcIron', sfx: 'crcChain', big: 1 }],
    script: crcSwap('SBR'),
    ev: [[9, 'crcWhirlFx']],
    cancel: ['X'], cw: [11, 30],
  },
  SBR: {
    name: 'Puxão do Grilhão', s: 16, a: 4, r: 20, special: true, hidden: true,
    desc: 'Traz o preso de qualquer distância.',
    anim: [[0, 'ready'], [8, 'crcYankW', 'o'], [14, { p: 'crcYankW', hip: [8, -74] }, 'sine'], [16, { p: 'crcYank', gh: 0.8 }, 'snap'], [21, 'crcYank'], [30, { p: 'crcYank', hip: [-14, -70], ln: -6 }, 'o'], [40, 'ready', 'sine']],
    hits: [{ f: 16, n: 4, box: CRC_CHAIN_BOX, dmg: 26, stun: 32, bstun: 14, kb: [0, 0], akb: [0, -320], pullTo: 88, stop: 8, h: 'mid', fx: 'crcIron', sfx: 'crcPull', big: 1, crcLance: true, crcAno: 8 }],
    script(M, F, O, f) { if (f === 1) crcLanceStart(F); },
    ev: [[16, 'crcYankFx']],
    cancel: ['X'], cw: [18, 34],
  },
  // ---------- ↓ pesado e ← pesado ----------
  HD: {
    name: 'Trancar', s: 10, a: 12, r: 22, cd: 90,
    desc: 'Pisa a corrente e larga a bola. Com alguém preso, gira uma chave: o prazo recomeça e o ano não sai.',
    anim: [[0, 'ready'], [6, { p: 'crcStompW', gh: 0.2 }, 'o'], [10, { p: 'crcStomp', sq: 0.94, gh: 0.5 }, 'snap'], [12, { p: 'crcTurnKey', hB: [-4, -20], bl: 80, ba: -100, sq: 1 }, 'o'], [16, { p: 'crcTurnKey', hB: [-4, -30], bl: 80, ba: -110 }], [18, { p: 'crcDrop', gh: 0.8 }, 'snap'],
      [22, 'crcDrop'], [32, { p: 'crcDrop', hip: [8, -68] }, 'o'], [44, 'ready', 'sine']],
    hits: [
      { f: 10, n: 3, box: [6, -54, 84, 54], dmg: 28, stun: 22, bstun: 11, kb: [120, 0], stop: 5, h: 'low', fx: 'crcBoot', sfx: 'crcBoot' },
      { f: 18, n: 4, seg: CRC_BALLC, pad: 24, dmg: 52, stun: 26, bstun: 15, kb: [320, -240], akb: [260, 700], gb: true, stop: 8, h: 'mid', fx: 'crcBall', sfx: 'crcBall', big: 1, g: 26 },
    ],
    script(M, F, O, f) { if (f === 12) crcTryLock(M, F, O); },
    ev: [[10, 'crcStompFx'], [12, 'crcKeyFx'], [19, 'crcBallDrop']],
    cancel: ['S', 'X'], cw: [18, 32],
  },
  HB: {
    name: 'Bafo da Lanterna', s: 16, a: 14, r: 24,
    desc: 'Abre a portinhola da lanterna na cara do rival.',
    anim: [[0, 'ready'], [8, 'crcBlowW', 'o'], [14, { p: 'crcBlowW', aux: 0.5 }], [16, { p: 'crcBlow', gh: 0.3 }, 'snap'], [30, { p: 'crcBlow', hB: [46, -30] }, 'sine'], [40, { p: 'crcBlowW', aux: 0 }, 'o'], [54, 'ready', 'sine']],
    hits: [
      { f: 16, n: 3, box: [16, -200, 136, 160], dmg: 24, stun: 16, bstun: 10, kb: [60, 0], akb: [80, -260], stop: 3, h: 'mid', fx: 'crcLamp', sfx: 'crcLamp', g: 14 },
      { f: 21, n: 3, box: [16, -200, 136, 160], dmg: 24, stun: 16, bstun: 10, kb: [60, 0], akb: [80, -260], stop: 3, h: 'mid', fx: 'crcLamp', sfx: 'crcLamp', g: 14 },
      { f: 26, n: 4, box: [16, -200, 136, 160], dmg: 24, stun: 26, bstun: 12, kb: [300, 0], akb: [260, -300], stop: 7, h: 'mid', fx: 'crcLamp', sfx: 'crcLamp', g: 14, gbreak: true, big: 1 },
    ],
    ev: [[14, 'crcLampOpen'], [16, 'crcLampFx'], [21, 'crcLampFx'], [26, 'crcLampFx']],
    cancel: ['S', 'X'], cw: [26, 40],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Fisga do Alto', s: 8, a: 3, r: 18, air: true, special: true, landLag: 8,
    desc: 'O gancho desce em diagonal e prende.',
    anim: [[0, 'crcApex'], [5, { p: 'crcAirThrowW', gh: 0.2 }, 'o'], [8, { p: 'crcAirThrow', gh: 0.7 }, 'snap'], [13, 'crcAirThrow'], [29, { p: 'crcFall', gh: 0 }, 'sine']],
    proj: [[8, 'crcAirHook']],
    ev: [[8, 'crcThrowFx']],
  },
  JSD: {
    name: 'Pião de Chumbo', s: 6, a: 14, r: 12, air: true, special: true, landLag: 10,
    desc: 'Gira a bola em roda por baixo do corpo e segura a queda.',
    anim: [[0, 'crcApex'], [4, { p: 'crcTopA', gh: 0.3 }, 'o'], [8, { p: 'crcTopB', gh: 0.7 }, 'l'], [11, { p: 'crcTopA', ba: 410, gh: 0.7 }, 'l'], [14, { p: 'crcTopB', ba: 490, gh: 0.7 }, 'l'], [17, { p: 'crcTopA', ba: 770, gh: 0.7 }, 'l'], [20, { p: 'crcTopB', ba: 850, gh: 0.4 }, 'l'], [32, { p: 'crcFall', gh: 0 }, 'sine']],
    hits: [
      { f: 6, n: 4, box: [-84, -70, 168, 120], dmg: 22, stun: 16, bstun: 9, kb: [120, -160], akb: [100, -260], stop: 3, h: 'high', fx: 'crcBall', sfx: 'crcBall' },
      { f: 11, n: 4, box: [-84, -70, 168, 120], dmg: 22, stun: 16, bstun: 9, kb: [120, -160], akb: [100, -260], stop: 3, h: 'high', fx: 'crcBall', sfx: 'crcBall' },
      { f: 16, n: 4, box: [-84, -70, 168, 120], dmg: 22, stun: 22, bstun: 11, kb: [300, -200], akb: [260, 620], gb: true, stop: 6, h: 'high', fx: 'crcBall', sfx: 'crcBall', big: 1 },
    ],
    script(M, F, O, f) { if (f >= 6 && f <= 16) F.vy = Math.min(F.vy, 200); },
    ev: [[6, 'crcTopFx'], [11, 'crcTopFx'], [16, 'crcTopFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Prisão Perpétua', super: true, special: true, freeze: 20,
    desc: 'O gancho cruza a arena e a lanterna vira cela. A Pena inteira entra na conta.',
    s: 20, a: 4, r: 30,
    anim: [[0, 'ready'], [4, { p: 'crcXSpin', ca: 0, gh: 0.3 }, 'o'], ...CRC_X_SPIN.slice(1), [18, { p: 'crcThrowW', ca: -1160, glow: 1 }, 'o'], [20, { p: 'crcThrow', gh: 1, glow: 1 }, 'snap'], [30, 'crcThrow'], [42, 'crcThrowEnd', 'o'], [54, 'ready', 'sine']],
    proj: [[20, 'crcXHook']],
    script(M, F, O, f) { if (f === 1) F.crcOpen = crcBound(F, O) && F.crcPuxouT > 0 ? 1 : 0; },
    ev: [[2, 'crcXCall'], [20, 'crcThrowFx']],
  },
});

// ---------- projéteis ----------
// o gancho do carcereiro: anda 460 em 14 quadros e volta chacoalhando para a mão; bloqueado não prende
PROJ.crcHook = {
  life: 44, hits: 1, noReflect: true,
  hit: { dmg: 30, stun: 28, bstun: 12, kb: [0, 0], akb: [0, -200], pullTo: 150, stop: 6, h: 'mid', fx: 'crcIron', sfx: 'crcHook', chip: 3, g: 10, bind: CRC_BIND_T, crcBind: true },
  init(M, P, F) { P.face = F.face; P.d = 0; P.x = F.x; P.y = F.y - 124; P.vx = F.face * CRC_HOOK_STEP / DT; },
  step(M, P) {
    const F = M.fighters[P.owner];
    if (P.t <= CRC_HOOK_OUT) { P.d = CRC_HOOK_STEP * P.t; P.x = clamp(F.x + P.face * P.d, -ARENA.half - 30, ARENA.half + 30); P.y = F.y - 124; return; }
    P.vx = 0;
    P.x += (F.x + F.face * 44 - P.x) * 0.3; P.y += (F.y - 118 - P.y) * 0.3;
    if (Math.abs(P.x - F.x - F.face * 44) < 26) killProj(M, P, 'back');
  },
  active(P) { return P.t <= CRC_HOOK_OUT; },
  box(P) { return [P.x - 22, P.y - 30, 44, 60]; },
};
// a fisga do alto: o gancho desce em diagonal até o chão
PROJ.crcAirHook = {
  life: 30, hits: 1, noReflect: true,
  hit: { dmg: 30, stun: 32, bstun: 12, kb: [0, 0], akb: [0, 300], pullTo: 110, stop: 6, h: 'mid', fx: 'crcIron', sfx: 'crcHook', chip: 3, g: 10, bind: CRC_BIND_T, crcBind: true },
  init(M, P, F) { P.face = F.face; P.x = F.x + F.face * 50; P.y = F.y - 96; P.vx = F.face * 1200; P.vy = 1150; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -18) { P.y = -18; killProj(M, P, 'floor'); }
  },
  box(P) { return [P.x - 26, P.y - 30, 52, 60]; },
};
// o gancho do supremo: cruza a arena; com alguém preso corre pelo grilhão (segue o rival) e não erra
PROJ.crcXHook = {
  life: 26, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: CRC_X_OPEN, stun: 40, bstun: 26, kb: [60, -120], stop: 10, h: 'mid', fx: 'crcIron', sfx: 'crcHook', chip: 20, g: 60, big: 2, cine: 'crcPerpetua' },
  init(M, P, F, O) { P.face = F.face; P.x = F.x + F.face * 60; P.y = F.y - 124; P.vx = F.face * CRC_X_HOOK_V; P.home = crcBound(F, O) ? 1 : 0; },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    if (P.home && crcBound(F, O)) {
      const dx = O.x - P.x, dy = O.y - 110 - P.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, CRC_X_HOOK_V * DT);
      P.x += dx / d * v; P.y += dy / d * v; P.vx = sgn(dx || P.face) * CRC_X_HOOK_V;
      return;
    }
    P.x += P.vx * DT;
  },
  box(P) { return [P.x - 30, P.y - 40, 60, 80]; },
};

// ---------- cinemática do supremo: Prisão Perpétua ----------
const crcXKeys = (list, pre, fx) => list.map(([f]) => [f - pre, fx]);
CRC_DEF.anims['cine.crcPerpetua'] = {
  k: [
    // fisgou: recolhe mão sobre mão, quatro puxadas (o rival vem pelo chão)
    [0, { p: 'crcThrow', glow: 1 }], [14, 'crcHaulA', 'o'],
    [22, 'crcHaulB', 'snap'], [28, 'crcHaulA', 'sine'], [34, 'crcHaulB', 'snap'], [40, 'crcHaulA', 'sine'], [46, 'crcHaulB', 'snap'], [52, 'crcHaulA', 'sine'], [58, 'crcHaulB', 'snap'], [70, 'crcHold', 'sine'],
    // a grade sobe atrás do rival: ele o bate nela com o portão da bola
    [80, 'crcGateW', 'o'], [88, { p: 'crcGateW', hip: [-16, -76] }], [92, { p: 'crcGate', gh: 1 }, 'snap'], [104, 'crcGateEnd', 'o'],
    // tira a lanterna e abre a portinhola: a cela é lá dentro
    [122, 'crcLampUp', 'sine'], [132, { p: 'crcXLamp', gh: 0.4 }, 'snap'], [164, { p: 'crcXLamp', hd: -10 }, 'sine'],
    // cinco palitos: a cada um, um aceno seco da gaiola
    [168, { p: 'crcXLamp', hd: 4 }, 'snap'], [180, 'crcXLamp', 'sine'], [183, { p: 'crcXLamp', hd: 4 }, 'snap'], [195, 'crcXLamp', 'sine'], [198, { p: 'crcXLamp', hd: 4 }, 'snap'],
    [210, 'crcXLamp', 'sine'], [213, { p: 'crcXLamp', hd: 4 }, 'snap'], [225, 'crcXLamp', 'sine'], [228, { p: 'crcXLamp', hd: 6 }, 'snap'],
    // gira a chave na portinhola e ela bate
    [240, 'crcXKey', 'o'], [246, { p: 'crcXKey', hF: [4, -48], glow: 1 }, 'snap'], [250, { p: 'crcXLamp', aux: 0, glow: 0.4, gh: 0.6 }, 'snap'],
    [264, { p: 'crcLampUp', aux: 0, glow: 0 }, 'o'], [280, 'crcCount', 'sine'], [CRC_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};
// onde fica a lanterna (o rival é sugado para lá) em relação ao carcereiro
const crcXLampAt = (ax, f) => [ax - f * 36, -236];

CINE.crcPerpetua = {
  len: CRC_X_LEN, aAnim: 'cine.crcPerpetua',
  vAnim: [[0, 'cineHit'], [16, 'crcDragged'], [72, 'cineHit'], [88, 'airHit'], [CRC_X_GATE[0], 'wallSplat'], [112, 'dizzy'], [134, 'cineSpin'], [CRC_X_FINAL - 1, 'airHit']],
  setup(M, A, D) {
    crcInit(M, A, D);
    // a prisão acaba aqui (a chave volta ao aro); os anos entram na conta no fim e a Pena zera
    A.crcXPena = A.crcPena;
    if (A.crcAct || crcBound(A, D)) crcRelease(M, A, D, 'supremo');
    A.crcHang = 0; D.noPush = 0;
    const f = A.face, lim = crcLim() - 300, ax = clamp(A.x, -lim, lim), L = crcXLampAt(ax, f);
    A.crcXAt = ax;
    emit(M, 'crcXSetup', A, { target: D.slot, ax, side: f, pena: A.crcXPena });
    return {
      a: [[0, A.x, 0], [16, ax, 0, 'sine'], [CRC_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [16, ax + f * 250, -8, 'o'], [CRC_X_HAUL[0][0], ax + f * 206, -8, 'o'], [CRC_X_HAUL[1][0], ax + f * 162, -8, 'o'], [CRC_X_HAUL[2][0], ax + f * 118, -8, 'o'], [CRC_X_HAUL[3][0], ax + f * 78, -8, 'o'],
        [80, ax + f * 78, -20], [88, ax + f * 110, -60, 'o'], [CRC_X_GATE[0], ax + f * 176, -70, 'i2'], [112, ax + f * 150, -6, 'sine'], [134, ax + f * 140, -20],
        // dentro da lanterna o rival está escondido: a trilha fica 120 abaixo do vidro para a câmera (que mira 120 acima
        // dos pés da vítima) centrar na cela
        [CRC_X_HIDE[0] - 4, L[0] + f * 20, L[1] + 40, 'i2'], [CRC_X_HIDE[0], L[0], L[1] + 186, 'l'], [CRC_X_FINAL - 2, L[0], L[1] + 186], [CRC_X_FINAL - 1, ax - f * 60, -170]],
    };
  },
  events: [
    [2, 'crcXHooked'],
    ...crcXKeys(CRC_X_HAUL, 4, 'crcXHaul'),
    ...CRC_X_HAUL.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'crcIron', sfx: 'crcXHaul', big: 0 }]),
    [80, 'crcXGate'],
    [CRC_X_GATE[0], 'dmg', { dmg: CRC_X_GATE[1], fx: 'crcXBars', sfx: 'crcGate', big: 1 }],
    [130, 'crcXLamp'], [150, 'crcXSuck'],
    ...crcXKeys(CRC_X_TALLY, 3, 'crcXTally'),
    ...CRC_X_TALLY.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'crcXMark', sfx: 'crcTally', big: 1 }]),
    [244, 'crcXLock'], [CRC_X_FINAL + 2, 'crcXSpit'], [282, 'crcXSettle'],
  ],
  // o rival some dentro da lanterna; os anos (10 cada) entram no quadro 249 e a Pena zera
  step(M, A, D, f) {
    D.hideT = f >= CRC_X_HIDE[0] && f <= CRC_X_HIDE[1] ? 1 : 0;
    if (f === CRC_X_FINAL - 1) {
      const extra = CRC_X_ANO * (A.crcXPena || 0);
      if (extra > 0 && D.hp > 1) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
      emit(M, 'crcXPena', A, { target: D.slot, pena: A.crcXPena || 0, dmg: extra, px: D.x, py: D.y - 110 });
      A.crcPena = 0; A.crcXPena = 0; A.crcTens = 0; A.crcPuxouT = 0; A.crcOpen = 0;
      A.crcXSide = sgn(D.x - A.x) || -A.face; A.crcXDx = D.x;
    }
    // a direção do golpe final vem das posições: se o motor ainda não a calcula, o rival sai para o lado certo
    if (f === CRC_X_FINAL + 1 && !(Number.isFinite(D.vx) && D.vx * A.crcXSide > 0)) { D.vx = A.crcXSide * 760; if (!Number.isFinite(D.x)) D.x = A.crcXDx; }
  },
  final: { f: CRC_X_FINAL, hit: { dmg: CRC_X_FINAL_DMG, stun: 44, kb: [900, -320], akb: [900, -320], wb: true, stop: 18, h: 'mid', fx: 'crcXHit', sfx: 'crcXLock', big: 2 } },
  cam: [[0, 'mid', 1.0], [16, 'mid', 1.05], [70, 'victim', 1.15], [80, 'mid', 1.0], [CRC_X_GATE[0], 'victim', 1.3], [112, 'mid', 1.0], [134, 'attacker', 1.3], [160, 'victim', 2.6], [236, 'victim', 2.9],
    [246, 'attacker', 1.5], [CRC_X_FINAL, 'mid', 1.0], [CRC_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// solto, prende (gancho de longe, gancho ao alto contra quem pula). Com alguém preso, o lance só sai quando o preso não
// tem como se defender: puxou, está no ar, atordoado, aparado, de guarda quebrada ou no fim de um golpe que errou (o
// lance bloqueado gasta o ano). Contra quem defende: Bafo de perto, Trancar de longe. A chave caída é buscada.
const CRC_AI_STUN = new Set(['hitstun', 'juggle', 'parried', 'gbreak', 'frozen']);
// quadros até o preso pousar (no ar ele não bloqueia nem apara: combat.js, y < −2)
function crcAiAirT(O) {
  if (!(O.y < -2)) return 0;
  const g = statsOf(O).gravity * (O.grav || 1), vy = O.vy;
  return (vy + Math.sqrt(vy * vy + 2 * g * -O.y)) / g * 60;
}
// o lance que sai agora (s quadros de preparo) pega o preso sem defesa? devolve o golpe a apertar ou null
function crcAiLance(F, O, dist) {
  if (dist > 360) return null;
  const s = F.crcPuxouT > 0 ? 10 : 16;                 // o Puxão; com o preso que puxou, 6 quadros mais cedo
  if (crcAiAirT(O) > s + 6) return 'SD';               // no ar: a Âncora crava
  if (crcAiAirT(O) > s + 1) return 'SB';
  if (O.y < -2) return null;
  if (CRC_AI_STUN.has(O.st) && O.stunT - O.sf > s + 1) return 'SB';
  if (O.st === 'attack' && O.mv) {
    const m = moveOf(O);
    if (m && O.mf > m.s + m.a && m.total - O.mf > s + 1) return 'SB';
  }
  return null;
}
function crcAiBound(AI, M, F, O, dist, R, lk) {
  if (F.crcPuxouT > 0 && R() < 0.5 * lk) return aiPress(AI, F, O.y < -40 ? 'SD' : dist > 150 ? 'SB' : 'SF');
  const lance = crcAiLance(F, O, dist);
  if (lance && R() < 0.6 * lk) return aiPress(AI, F, lance);
  const guard = O.st === 'block' || O.st === 'blockstun';
  const canLock = F.crcKeys >= 1 && !F.crcLock && !(F.cd.HD > 0) && F.crcPena >= 1;
  if (guard && dist < 150 && R() < 0.25) return aiPress(AI, F, 'HB');
  if (canLock && O.st !== 'attack' && (guard || (F.crcPena >= 2 && F.crcKeys >= 2 && dist > 220)) && R() < 0.1) return aiPress(AI, F, 'HD');
  if (dist > 190 && F.crcLen > 180 && O.st !== 'attack' && R() < 0.03) return aiPress(AI, F, 'SN');
  return undefined;
}
// a CPU fácil (níveis 1 a 3) lê o rival e lança menos: as chances caem com os multiplicadores do nível (punição,
// mobilidade, anti-aéreo), que valem 1 do nível 4 em diante (lá nada muda)
function crcAiLevel(AI) {
  const L = typeof AI_LEVELS !== 'undefined' && AI.cfg ? AI_LEVELS[AI.cfg.level] : null;
  return L ? { lk: Math.min(1, L.punish), nk: Math.min(1, L.mob), ak: Math.min(1, L.antiAir) } : { lk: 1, nk: 1, ak: 1 };
}
function crcAiHook(AI, M, F, O, dist) {
  if (F.crcRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), bound = crcBound(F, O), { lk, nk, ak } = crcAiLevel(AI);
  if (F.meter >= 100 && bound && dist < 520 && R() < 0.022) return IN.SUPER;
  if (F.meter >= 100 && F.crcPena >= 3 && dist < 360 && R() < 0.03) return IN.SUPER;
  if (F.meter >= 100 && dist < 260 && R() < 0.012) return IN.SUPER;
  if (bound) return crcAiBound(AI, M, F, O, dist, R, lk);
  // chave caída: vai buscá-la se o rival não estiver no caminho
  const key = M.projectiles.find(P => !P.dead && P.owner === F.slot && P.type === 'crcKey');
  if (key && F.y >= 0) {
    const to = key.gx - F.x, between = (O.x - F.x) * to > 0 && Math.abs(O.x - F.x) < Math.abs(to);
    if (!between && Math.abs(to) > 20 && Math.abs(to) < 520 && R() < 0.25) {
      const bits = to > 0 ? IN.RIGHT : IN.LEFT;
      AI.plan = [{ bits, n: clamp(Math.round(Math.abs(to) / 4), 6, 40) }];
      return bits;
    }
  }
  const guard = O.st === 'block' || O.st === 'blockstun';
  if (O.y < -90 && O.y > -320 && O.vy > -500 && dist < 210 && R() < 0.1 * ak) return aiPress(AI, F, 'SU');
  if (O.y >= -2 && dist > 170 && dist < CRC_HOOK_REACH + 10 && !guard && R() < 0.2 * nk) return aiPress(AI, F, 'SN');
  if (dist > 150 && dist < 260 && R() < 0.03) return aiPress(AI, F, 'SD');
  if (dist > 110 && dist < 190 && R() < 0.025) return aiPress(AI, F, 'SF');
  if (dist < 150 && guard && R() < 0.12) return aiPress(AI, F, 'HB');
  return undefined;
}

// o ramo genérico de preso (ai.js, `yank`) dispara o Puxão a 12% por quadro com o preso a mais de 130, bloqueável: fica
// de fora, e o lance é decidido no crcAiHook
AI_PLUS.infernal = {
  plan: 'poke', range: 190, keep: 250,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF'], far: ['SN'], mid: ['SN', 'HF', 'SD', 'SF'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: crcAiHook,
};
