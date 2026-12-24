// Roux: os dez combos fluidos. Cada um é uma cena de leilão, com três ou quatro tempos e desenho próprio:
// Leve: parado Último Lance (tapa, garra e o final morde o pescoço: ROUBA · empurra); → Leilão Relâmpago (cinco estocadas da
// bengala correndo · parede); ↓ Tapete Vermelho (garra no chão, puxa o tapete, crava a bengala · derruba); ↑ Lustre de Cristal
// (gancho da bengala, dois talhos girando no ar · lança); ← Troca de Par (enlaça, valsa em volta do rival e o corta pelas costas
// · troca de lado).
// Chute: parado Valsa dos Falidos (três chutes de compasso, o último girando baixo e alto · empurra); → Corredor de Espelhos
// (atravessa em três cópias · parede); ↓ Prego e Parede (pisão, bengala de gancho, calcanhar · derruba); ↑ Escada em Caracol
// (sobe chutando em parafuso · lança e quica); ← Porta Giratória (passa rente, coice, volta com os dois pés · troca de lado).
'use strict';

Object.assign(RUX_DEF.poses, ruxPoses({
  // Último Lance
  ruxBidA: { hip: [10, -86], ln: 10, hd: -14, hF: [56, -26], hB: [-28, 24], fF: [30, 0], fB: [-22, 0], aux: 0 },
  ruxBidB: { hip: [12, -84], ln: 26, hd: -14, hF: [20, 34], hB: [56, 14], fF: [32, 0], fB: [-26, 0], aux: 1 },
  ruxNeckW: { hip: [-6, -86], ln: -14, hd: -14, hF: [34, -36], hB: [30, -40], fF: [22, 0], fB: [-28, 0], aux: 1, glow: 1 },
  ruxNeck: { hip: [28, -84], ln: 40, hd: 4, hF: [44, 0], hB: [36, -20], fF: [48, 0], fB: [-30, 0], aux: 1, glow: 1 },
  // Leilão Relâmpago
  ruxFlashA: { hip: [22, -78], ln: 22, hd: -14, hF: [62, -14], hB: [-46, -6], fF: [50, 0], fB: [-34, 0], aux: 2 },
  ruxFlashB: { hip: [14, -82], ln: 14, hd: -10, hF: [16, 4], hB: [-34, 8], fF: [-20, -12], fB: [30, 0], aux: 2 },
  ruxFlashC: { hip: [24, -76], ln: 30, hd: -18, hF: [60, 18], hB: [-48, -16], fF: [54, 0], fB: [-32, 0], aux: 2 },
  ruxFlashEnd: { hip: [36, -64], ln: 32, hd: -20, hF: [63, -10], hB: [-58, -18], fF: [72, 0], fB: [-40, 0], aux: 2, glow: 0.4 },
  // Tapete Vermelho
  ruxRugA: { hip: [14, -46], ln: 52, hd: -26, hF: [50, 40], hB: [-40, -10], fF: [42, 0], fB: [-32, 0], aux: 1 },
  ruxRugPull: { hip: [-22, -62], ln: -8, hd: 2, hF: [10, 30], hB: [20, 26], fF: [16, 0], fB: [-48, 0], aux: 1 },
  ruxNailW: { hip: [-2, -96], ln: -16, hd: 6, hF: [6, -60], hB: [-6, -58], fF: [18, -16], fB: [-14, 0], aux: 2 },
  ruxNailDown: { hip: [16, -58], ln: 44, hd: -14, hF: [40, 44], hB: [28, 50], fF: [38, 0], fB: [-26, 0], aux: 2 },
  // Lustre de Cristal
  ruxChandA: { hip: [10, -94], ln: -14, hd: -22, hF: [24, -58], hB: [-36, 10], fF: [26, 0], fB: [-16, 0], aux: 2 },
  ruxChandB: { hip: [0, -96], ln: 14, hd: -12, hF: [54, -24], hB: [-46, -14], fF: [16, -44], fB: [-18, -30], aux: 2 },
  ruxChandC: { hip: [0, -96], ln: -24, hd: -8, hF: [-34, -44], hB: [44, -10], fF: [22, -30], fB: [-10, -48], aux: 2 },
  ruxChandUp: { hip: [2, -100], ln: -18, hd: -26, hF: [26, -58], hB: [18, -60], fF: [14, -56], fB: [-14, -20], aux: 2, glow: 0.5 },
  // Troca de Par
  ruxWaltzA: { hip: [12, -88], ln: 4, hd: -10, hF: [54, -14], hB: [40, 10], fF: [30, 0], fB: [-18, 0], aux: 0 },
  ruxWaltzB: { hip: [0, -92], ln: -8, hd: -14, hF: [44, -30], hB: [-44, -10], fF: [18, -6], fB: [-16, -2], aux: 0 },
  ruxWaltzC: { hip: [-2, -90], ln: 8, hd: 6, hF: [30, 8], hB: [-50, 0], fF: [-14, -8], fB: [16, -2], aux: 0 },
  ruxBackCut: { hip: [18, -80], ln: 26, hd: -12, hF: [48, 34], hB: [-46, -18], fF: [42, 0], fB: [-32, 0], aux: 1, glow: 0.4 },
  // Valsa dos Falidos
  ruxOneKick: { hip: [12, -86], ln: -10, hd: 4, hF: [28, 6], hB: [-38, 10], fF: [86, -58], fB: [-12, 0], aux: 0 },
  ruxTwoKick: { hip: [10, -88], ln: 28, hd: -16, hF: [36, 20], hB: [-24, 22], fF: [0, 0], fB: [86, -104], aux: 0 },
  ruxThreeW: { hip: [-4, -62], ln: 30, hd: -10, hF: [30, 30], hB: [-28, 26], fF: [10, 0], fB: [-20, 0], aux: 0 },
  ruxThree: { hip: [10, -88], ln: -40, hd: 24, hF: [-4, 26], hB: [-50, 0], fF: [88, -112], fB: [-8, 0], aux: 0, glow: 0.4 },
  // Corredor de Espelhos
  ruxMirrorA: { hip: [26, -80], ln: 34, hd: -20, hF: [44, 12], hB: [-40, 12], fF: [80, -40], fB: [-34, -14], aux: 0 },
  ruxMirrorB: { hip: [26, -84], ln: 8, hd: -8, hF: [30, -20], hB: [-44, 0], fF: [36, -62], fB: [-34, -6], aux: 0 },
  ruxMirrorC: { hip: [18, -100], ln: -44, hd: 26, hF: [-14, 18], hB: [-50, -6], fF: [100, -92], fB: [84, -72], aux: 0, glow: 0.4 },
  // Prego e Parede
  ruxStompW: { hip: [0, -96], ln: -10, hd: 6, hF: [28, -14], hB: [-34, -8], fF: [32, -78], fB: [-12, 0], aux: 2 },
  ruxStomp: { hip: [18, -78], ln: 16, hd: -8, hF: [30, 10], hB: [-38, 0], fF: [60, -4], fB: [-22, 0], aux: 2 },
  ruxCrook: { hip: [-12, -72], ln: 10, hd: -8, hF: [40, 40], hB: [-32, 10], fF: [20, 0], fB: [-36, 0], aux: 2 },
  ruxAxeW: { hip: [2, -92], ln: -28, hd: 16, hF: [16, 10], hB: [-44, 4], fF: [44, -158], fB: [-8, 0], aux: 0 },
  ruxAxe: { hip: [14, -72], ln: 28, hd: -8, hF: [34, 14], hB: [-38, -6], fF: [72, -6], fB: [-20, 0], aux: 0 },
  // Escada em Caracol
  ruxStairA: { hip: [6, -92], ln: -30, hd: 18, hF: [6, 22], hB: [-46, 6], fF: [60, -146], fB: [-6, 0], aux: 0 },
  ruxStairB: { hip: [0, -96], ln: 20, hd: -10, hF: [40, 0], hB: [-40, -10], fF: [-6, -44], fB: [80, -100], aux: 0 },
  ruxStairC: { hip: [0, -96], ln: -26, hd: 14, hF: [12, 20], hB: [-48, -10], fF: [82, -110], fB: [-10, -40], aux: 0 },
  ruxStairEnd: { hip: [4, -92], ln: 36, hd: -10, hF: [30, -14], hB: [-44, -16], fF: [66, -22], fB: [-24, -56], aux: 0, glow: 0.4 },
  // Porta Giratória
  ruxDoorA: { hip: [8, -70], ln: 38, hd: -14, hF: [44, 14], hB: [-30, 20], fF: [34, 0], fB: [-34, 0], aux: 0 },
  ruxDoorB: { hip: [6, -88], ln: 40, hd: -22, hF: [32, 28], hB: [-16, 28], fF: [4, 0], fB: [88, -66], aux: 0 },
  ruxDoorC: { hip: [4, -72], ln: -14, hd: 0, hF: [-26, 14], hB: [-46, 12], fF: [30, 0], fB: [-22, 0], aux: 0 },
  ruxDoorEnd: { hip: [10, -100], ln: -52, hd: 28, hF: [-10, 26], hB: [-46, 8], fF: [94, -96], fB: [90, -78], aux: 0, glow: 0.4 },
}));

const RUX_CBOX = [0, -160, 140, 134], RUX_CLOW = [0, -60, 152, 60], RUX_CHIGH = [-10, -250, 150, 220], RUX_CFIN = [-10, -170, 170, 150];
const ruxCut = (f, box, dmg, o) => Object.assign({ f, n: 3, box, dmg, stun: 30, bstun: 14, kb: [40, 0], stop: 6, h: 'mid', fx: 'ruxClaw', sfx: 'ruxClaw' }, o);
const ruxEnd = (f, box, dmg, kb, o) => Object.assign({ f, n: 4, box, dmg, stun: 32, bstun: 18, kb, stop: 11, h: 'mid', fx: 'ruxCane', sfx: 'ruxCane', big: 2 }, o);
const RUX_OF_CANE = { fx: 'ruxCane', sfx: 'ruxCane' }, RUX_OF_SHOE = { fx: 'ruxShoe', sfx: 'ruxShoe' };
const ruxNeckSteal = (M, A, D, p) => { A.ruxSip = 11; ruxStealLast(M, A, D, 'mordida', p); };

Object.assign(MOVES.roux, {
  LC: {
    name: 'Último Lance', multi: true, s: 6, a: 27, r: 19,
    anim: [[0, 'ruxRake'], [3, 'ruxSlapW', 'o'], [6, { p: 'ruxBidA', gh: 0.4 }, 'snap'], [12, 'ruxRakeW', 'o'], [16, { p: 'ruxBidB', gh: 0.5 }, 'snap'], [23, 'ruxNeckW', 'o'], [29, { p: 'ruxNeck', gh: 0.9 }, 'snap'], [37, 'ruxNeck'], [52, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [7, 0], [25, 0], [26, 460], [30, 0]],
    hits: [ruxCut(6, RUX_CBOX, 32, { fx: 'ruxGlove', sfx: 'ruxSlap' }), ruxCut(16, RUX_CBOX, 34), ruxEnd(29, RUX_CFIN, 56, [520, 0], { fx: 'ruxBite', sfx: 'ruxBite', onHit: ruxNeckSteal })],
    ev: [[6, 'ruxSwipeFx', { a: 'hF', k: 1 }], [16, 'ruxSwipeFx', { a: 'hB', k: 1.2 }], [22, 'ruxEyesFx']], cancel: ['X'], cw: [29, 41],
    script(M, F, O, f) { ruxKeep(F, O, f, 7, 28, 96); },
  },
  LCF: {
    name: 'Leilão Relâmpago', multi: true, s: 6, a: 34, r: 19,
    anim: [[0, 'ruxRake'], [3, 'ruxFlashB', 'o'], [6, { p: 'ruxFlashA', gh: 0.7 }, 'snap'], [10, 'ruxFlashB', 'o'], [14, { p: 'ruxFlashC', gh: 0.7 }, 'snap'], [18, 'ruxFlashB', 'o'], [22, { p: 'ruxFlashA', gh: 0.7, hF: [62, -24] }, 'snap'], [29, { p: 'ruxFenceW', glow: 0.5 }, 'o'], [36, { p: 'ruxFlashEnd', gh: 1 }, 'snap'], [42, 'ruxFlashEnd'], [59, { p: 'ready', gh: 0 }, 'sine']],
    hits: [ruxCut(6, RUX_CBOX, 21, RUX_OF_CANE), ruxCut(14, RUX_CBOX, 21, RUX_OF_CANE), ruxCut(22, RUX_CBOX, 22, RUX_OF_CANE), ruxEnd(36, RUX_CFIN, 58, [860, -120], { wb: true })],
    ev: [[6, 'ruxLungeFx', { k: 0 }], [14, 'ruxLungeFx', { k: 1 }], [22, 'ruxLungeFx', { k: 2 }], [36, 'ruxLungeFx', { k: 3 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) {
      F.vx = F.face * (f < 3 ? 0 : f < 30 ? (f % 8 < 3 ? 160 : 420) : f < 33 ? 0 : f < 38 ? 760 : 0);
      ruxKeep(F, O, f, 7, 35, 104, 0.6);
    },
  },
  LCD: {
    name: 'Tapete Vermelho', multi: true, s: 7, a: 29, r: 20,
    anim: [[0, 'ruxFloor2'], [4, 'ruxFloorW', 'o'], [7, { p: 'ruxRugA', gh: 0.5 }, 'snap'], [12, 'ruxRugA'], [18, { p: 'ruxRugPull', gh: 0.5 }, 'snap'], [25, { p: 'ruxNailW', glow: 0.4 }, 'o'], [32, { p: 'ruxNailDown', gh: 1 }, 'snap'], [40, 'ruxNailDown'], [56, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [8, 0], [24, 0], [25, 220], [31, 0]],
    hits: [ruxCut(7, RUX_CLOW, 31, { h: 'low' }), ruxCut(18, RUX_CLOW, 30, { h: 'low', fx: 'ruxRug', sfx: 'ruxRug' }), ruxEnd(32, [-4, -150, 156, 150], 58, [180, 0], { kd: true })],
    ev: [[7, 'ruxSwipeFx', { a: 'hF', k: 1.2, low: 1 }], [18, 'ruxRugFx'], [32, 'ruxNailFx']], cancel: ['X'], cw: [32, 43],
    script(M, F, O, f) { ruxKeep(F, O, f, 8, 31, 96); },
  },
  LCU: {
    name: 'Lustre de Cristal', multi: true, s: 7, a: 40, r: 22,
    anim: [[0, 'ruxChin'], [4, 'ruxHookW', 'o'], [7, { p: 'ruxChandA', gh: 0.6 }, 'snap'], [15, { p: 'ruxChandC', gh: 0.3 }, 'o'], [20, { p: 'ruxChandB', gh: 0.7 }, 'snap'], [26, { p: 'ruxChandC', gh: 0.3 }, 'o'], [31, { p: 'ruxChandB', gh: 0.7, ln: 22 }, 'snap'], [37, 'ruxChandC', 'o'], [43, { p: 'ruxChandUp', gh: 1 }, 'snap'], [49, 'ruxChandUp'], [58, { p: 'ruxLand', gh: 0 }, 'o'], [69, 'ready', 'sine']],
    hits: [ruxCut(7, [0, -230, 134, 200], 28, Object.assign({ kb: [40, -460], akb: [40, -420], stun: 46 }, RUX_OF_CANE)), ruxCut(20, RUX_CHIGH, 21, Object.assign({ kb: [20, -240], akb: [20, -240], stun: 46 }, RUX_OF_CANE)), ruxCut(31, RUX_CHIGH, 21, Object.assign({ kb: [20, -240], akb: [20, -240], stun: 46 }, RUX_OF_CANE)), ruxEnd(43, [-20, -300, 180, 280], 52, [120, -1060], { akb: [110, -1020] })],
    ev: [[7, 'ruxCaneFx', { k: 1, up: 1 }], [20, 'ruxPrismFx', { k: 0 }], [31, 'ruxPrismFx', { k: 1 }], [43, 'ruxPrismFx', { k: 2 }]], cancel: ['X'], cw: [43, 55], jc: true,
    // sobe rodopiando com o rival na altura da bengala
    script(M, F, O, f) {
      if (f < 8) { F.vx = F.face * (f >= 3 ? 280 : 0); return; }
      if (f > 45 || !ruxCanHold(F, O)) { F.vx *= 0.6; return; }
      const y = -74 * Ease.sine(clamp((f - 9) / 26, 0, 1));
      ruxGo(F, F.x, y);
      if (f <= 42) { ruxHold(F, O, 74, y - 62, 0.4); if (f === 42) ruxFree(O); }
    },
  },
  LCB: {
    name: 'Troca de Par', multi: true, s: 7, a: 38, r: 19,
    anim: [[0, 'ruxLapel'], [4, 'ruxShooW', 'o'], [7, { p: 'ruxWaltzA', gh: 0.4 }, 'snap'], [14, 'ruxWaltzB', 'sine'], [20, { p: 'ruxWaltzC', gh: 0.3 }, 'sine'], [25, { p: 'ruxWaltzA', gh: 0.4 }, 'snap'], [30, 'ruxWaltzB', 'sine'], [36, { p: 'ruxTearW', aux: 1 }, 'o'], [42, { p: 'ruxBackCut', gh: 1 }, 'snap'], [48, 'ruxBackCut'], [64, { p: 'ready', gh: 0 }, 'sine']],
    hits: [ruxCut(7, RUX_CBOX, 31, { fx: 'ruxGlove', sfx: 'ruxGrab', stun: 40 }), ruxCut(25, [-130, -170, 260, 150], 30, { stun: 34 }), ruxEnd(42, RUX_CFIN, 60, [520, 0], { fx: 'ruxClaw', sfx: 'ruxClaw' })],
    ev: [[9, 'ruxWaltzFx'], [25, 'ruxSwipeFx', { a: 'hF', k: 1 }], [42, 'ruxSwipeFx', { a: 'hF', k: 1.7, big: 1 }]], cancel: ['X'], cw: [42, 53], noPush: [9, 34],
    // a valsa: dá a volta por trás dele rente ao chão e fecha o passo do outro lado
    script(M, F, O, f) {
      F.vx = f >= 2 && f < 7 ? F.face * 200 : 0;
      if (ruxCanHold(F, O)) ruxPass(F, O, f, 10, 30, 98, 0);
      ruxPin(F, O, f, 8, 41);
    },
  },
  KC: {
    name: 'Valsa dos Falidos', multi: true, s: 7, a: 33, r: 18,
    anim: [[0, 'ruxSole'], [3, 'ruxKickW', 'o'], [7, { p: 'ruxOneKick', gh: 0.5 }, 'snap'], [13, 'ruxTurnW', 'o'], [19, { p: 'ruxTwoKick', gh: 0.6 }, 'snap'], [28, { p: 'ruxThreeW', glow: 0.3 }, 'o'], [36, { p: 'ruxThree', gh: 1 }, 'snap'], [42, 'ruxThree'], [58, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [8, 40], [32, 40], [33, 380], [38, 0]],
    hits: [ruxCut(7, RUX_CBOX, 38, RUX_OF_SHOE), ruxCut(19, RUX_CBOX, 38, RUX_OF_SHOE), ruxEnd(36, RUX_CFIN, 64, [620, -160], { fx: 'ruxShoe', sfx: 'ruxShoeBig' })],
    ev: [[7, 'ruxShoeFx', { a: 'fF' }], [19, 'ruxShoeFx', { a: 'fB' }], [36, 'ruxShoeFx', { a: 'fF', big: 1 }]], cancel: ['X'], cw: [36, 48],
    script(M, F, O, f) { ruxKeep(F, O, f, 8, 35, 92); },
  },
  KCF: {
    name: 'Corredor de Espelhos', multi: true, s: 8, a: 36, r: 21,
    anim: [[0, 'ruxTrip'], [4, 'ruxStrideW', 'o'], [8, { p: 'ruxMirrorA', gh: 0.9 }, 'snap'], [14, { p: 'ruxDash', gh: 1 }, 'o'], [20, { p: 'ruxMirrorB', gh: 0.9 }, 'snap'], [27, { p: 'ruxMirrorB', gh: 0.6 }], [34, { p: 'ruxCrouch', hip: [-14, -64], glow: 0.4 }, 'o'], [40, { p: 'ruxMirrorC', gh: 1 }, 'snap'], [47, 'ruxMirrorC'], [65, { p: 'ready', gh: 0 }, 'sine']],
    hits: [ruxCut(8, RUX_CBOX, 38, RUX_OF_SHOE), ruxCut(20, RUX_CBOX, 38, RUX_OF_SHOE), ruxEnd(40, RUX_CFIN, 66, [920, -140], { wb: true, fx: 'ruxShoe', sfx: 'ruxShoeBig' })],
    ev: [[5, 'ruxMirrorFx', { k: 0 }], [8, 'ruxShoeFx', { a: 'fF' }], [15, 'ruxMirrorFx', { k: 1 }], [20, 'ruxShoeFx', { a: 'fF' }], [36, 'ruxMirrorFx', { k: 2 }], [40, 'ruxShoeFx', { a: 'fF', big: 1 }]], cancel: ['X'], cw: [40, 51],
    script(M, F, O, f) {
      F.vx = F.face * (f < 4 ? 0 : f < 10 ? 500 : f < 16 ? 160 : f < 22 ? 520 : f < 35 ? 60 : f < 43 ? 800 : 0);
      ruxKeep(F, O, f, 9, 39, 90, 0.6);
    },
  },
  KCD: {
    name: 'Prego e Parede', multi: true, s: 7, a: 35, r: 20,
    anim: [[0, 'ruxLowTwo'], [3, 'ruxStompW', 'o'], [7, { p: 'ruxStomp', gh: 0.5 }, 'snap'], [14, { p: 'ruxStomp', hF: [54, 22] }, 'o'], [20, { p: 'ruxCrook', gh: 0.6 }, 'snap'], [30, { p: 'ruxAxeW', glow: 0.4 }, 'o'], [34, 'ruxAxeW'], [38, { p: 'ruxAxe', gh: 1 }, 'snap'], [45, 'ruxAxe'], [62, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 320], [8, 0], [31, 0], [33, 260], [38, 0]],
    hits: [ruxCut(7, RUX_CBOX, 38, RUX_OF_SHOE), ruxCut(20, RUX_CLOW, 34, Object.assign({ h: 'low' }, RUX_OF_CANE)), ruxEnd(38, [-6, -150, 150, 150], 62, [200, 0], { kd: true, fx: 'ruxShoe', sfx: 'ruxShoeBig' })],
    ev: [[7, 'ruxShoeFx', { a: 'fF', low: 1 }], [20, 'ruxCaneFx', { k: 0.9, low: 1 }], [38, 'ruxStompFx']], cancel: ['X'], cw: [38, 50],
    script(M, F, O, f) { ruxKeep(F, O, f, 8, 37, f < 16 ? 98 : 84); },
  },
  KCU: {
    name: 'Escada em Caracol', multi: true, s: 7, a: 42, r: 22,
    anim: [[0, 'ruxHat2'], [3, 'ruxHatW', 'o'], [7, { p: 'ruxStairA', gh: 0.7 }, 'snap'], [14, 'ruxAirKickW', 'o'], [19, { p: 'ruxStairB', gh: 0.7 }, 'snap'], [25, 'ruxAirKickW', 'o'], [30, { p: 'ruxStairC', gh: 0.7 }, 'snap'], [39, { p: 'ruxAirCaneW', aux: 0, gh: 0.4 }, 'o'], [45, { p: 'ruxStairEnd', gh: 1 }, 'snap'], [52, { p: 'ruxLand', gh: 0 }, 'o'], [71, 'ready', 'sine']],
    hits: [ruxCut(7, RUX_CHIGH, 30, Object.assign({ kb: [40, -520], akb: [40, -480], stun: 50 }, RUX_OF_SHOE)), ruxCut(19, RUX_CHIGH, 24, Object.assign({ kb: [20, -240], akb: [20, -240], stun: 50 }, RUX_OF_SHOE)), ruxCut(30, RUX_CHIGH, 24, Object.assign({ kb: [20, -240], akb: [20, -240], stun: 50 }, RUX_OF_SHOE)), ruxEnd(45, [-20, -200, 180, 230], 60, [180, 900], { akb: [180, 900], gb: true, fx: 'ruxShoe', sfx: 'ruxShoeBig' })],
    ev: [[7, 'ruxShoeFx', { a: 'fF' }], [14, 'ruxStairFx'], [19, 'ruxShoeFx', { a: 'fB' }], [30, 'ruxShoeFx', { a: 'fF' }], [45, 'ruxShoeFx', { a: 'fF', big: 1 }]], cancel: ['X'], cw: [45, 57],
    script(M, F, O, f) {
      if (f < 7) { F.vx = F.face * (f >= 3 ? 280 : 0); return; }
      if (f > 48 || !ruxCanHold(F, O)) { F.vx = 0; return; }
      const y = -104 * Ease.sine(clamp((f - 8) / 26, 0, 1)) * (1 - 0.5 * clamp((f - 42) / 6, 0, 1));
      ruxGo(F, F.x, y);
      if (f >= 9 && f <= 44) { ruxHold(F, O, 72, y - 62, 0.4); if (f === 44) ruxFree(O); }
    },
  },
  KCB: {
    name: 'Porta Giratória', multi: true, s: 7, a: 38, r: 19,
    anim: [[0, 'ruxHeel'], [3, 'ruxTurnW', 'o'], [7, { p: 'ruxOneKick', gh: 0.4, fF: [84, -36] }, 'snap'], [12, 'ruxDoorA', 'o'], [19, { p: 'ruxDoorA', gh: 0.6, hip: [14, -66] }], [24, { p: 'ruxDoorB', gh: 0.8 }, 'snap'], [34, { p: 'ruxDoorC', glow: 0.3 }, 'o'], [42, { p: 'ruxDoorEnd', gh: 1 }, 'snap'], [49, 'ruxDoorEnd'], [64, { p: 'ready', gh: 0 }, 'sine']],
    hits: [ruxCut(7, RUX_CBOX, 36, Object.assign({ stun: 40 }, RUX_OF_SHOE)), ruxCut(24, [-130, -160, 260, 150], 36, Object.assign({ stun: 36 }, RUX_OF_SHOE)), ruxEnd(42, RUX_CFIN, 66, [660, -160], { fx: 'ruxShoe', sfx: 'ruxShoeBig' })],
    ev: [[7, 'ruxShoeFx', { a: 'fF' }], [12, 'ruxDoorFx'], [24, 'ruxShoeFx', { a: 'fB' }], [42, 'ruxShoeFx', { a: 'fF', big: 1 }]], cancel: ['X'], cw: [42, 53], noPush: [10, 34],
    script(M, F, O, f) {
      F.vx = f >= 3 && f < 8 ? F.face * 240 : 0;
      if (ruxCanHold(F, O)) ruxPass(F, O, f, 11, 21, 92, 26);
      ruxPin(F, O, f, 8, 41);
    },
  },
});
