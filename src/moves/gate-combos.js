// Mestre dos Portais — sequências de leve e de chute (etapa 2 e combo fluido de cada direção) e o cadastro em
// CHAR_DEFS.gate. Os combos fluidos usam PORTAS DE BOLSO: o roteiro abre um par efêmero (vida 40, fora de F.prtDoor,
// as mesmas regras de distância) e só o rival atravessa, pela mesma função da travessia (prtPass). A velocidade só
// cresce quando um golpe empurra; cada travessia rende Momento, e os finais (prtBat) cobram a Rebatida.
// Leve: → Porta Giratória (quatro folhas batem em volta dele e cospem na parede); ↓ Rolha (afunda num alçapão e sobe do
// outro como rolha, direto na Rebatida); ↑ Elevador (três voltas de alçapão e escotilha, um tapa de chave por volta);
// ← Porta dos Fundos (sai voando contra as costas dele, que faz meia-volta e rebate).
// Chute: parado Címbalo de Folhas (cinco chutes, cada um com uma folha que bate; a última porta cai em cima); → Corredor
// (dois pares de pé em fila, sai contra a parede); ↓ Alçapão do Palco (cai no alçapão e despenca da escotilha no
// calcanhar dele); ↑ Céu Aberto (pisa para dentro do alçapão e sobe em tesoura ao encontro); ← Porta na Cara (vai por uma
// porta atrás dele e volta pela outra direto na folha que bate).
'use strict';

// ---------- portas de bolso ----------
// abre o par efêmero do combo: a e b = { surf, x, n }
function prtPocket(M, F, a, b) {
  const lim = prtLim();
  const mk = (o, kind) => {
    let x = o.x, n = o.n;
    if (o.surf === 'wall') { const s = sgn(x) || F.face; x = s * prtWallX(); n = -s; }
    else if (o.surf === 'stand') x = clamp(x, -lim + 40, lim - 40);
    else { x = clamp(x, -lim + PRT_MOUTH, lim - PRT_MOUTH); n = o.surf === 'floor' ? -1 : 1; }
    return { id: ++F.prtSeq, surf: o.surf, x, n: n || 1, life: PRT_POCKET_LIFE, warm: 0, lockT: 0, standT: 0, kind, pocket: true };
  };
  const d1 = mk(a, 0), d2 = mk(b, 1);
  if (prtDist(d1, d2) > PRT_PAIR_MAX) return null;
  F.prtPocket = [d1, d2];
  const info = d => ({ id: d.id, surf: d.surf, px: prtCenter(d)[0], py: prtCenter(d)[1], n: d.n, kind: d.kind });
  emit(M, 'prtPocket', F, { a: info(d1), b: info(d2), mv: F.mv });
  return F.prtPocket;
}
// o rival atravessa a porta de bolso i (e sai pela outra) com a velocidade dada
function prtPocketPass(M, F, O, i, vx, vy) {
  const P = F.prtPocket;
  if (!P || P.length !== 2) return false;
  O.noPush = 0;
  return prtPass(M, F, O, P[i], P[1 - i], vx, vy, {});
}
// tranca o par de bolso (fim da volta)
function prtPocketLock(M, F) {
  const P = F.prtPocket;
  if (!P || !P.length) return;
  for (const d of P) prtLock(M, F, d, 'pocket', 30);
}

Object.assign(PRT_DEF.poses, prtPoses({
  // ---------- etapas 2 ----------
  prtStep2: { hip: [32, -68], ln: 20, hd: -8, hF: [58, 2], hB: [-26, 28], fF: [82, 0], fB: [-36, -6], sa: 8, sg: 28, aux: 0.6 },
  prtLatch2: { hip: [20, -50], ln: 32, hd: -12, hF: [54, 34], hB: [-28, 34], fF: [64, 0], fB: [-46, 0], sa: 172, sg: 30 },
  prtVisor2: { hip: [0, -94], ln: -10, hd: -16, hF: [50, -26], hB: [-28, -8], fF: [22, -40], fB: [-14, -20], sa: -30, sg: 30, aux: 0.8 },
  prtHalf2: { hip: [16, -80], ln: 16, hd: -8, hF: [56, -10], hB: [-26, 24], fF: [50, 0], fB: [-34, -2], sa: 10, sg: 30, aux: 0.6 },
  prtSole2: { hip: [-8, -86], ln: -20, hd: 6, hF: [16, 16], hB: [-14, 44], fF: [-20, 0], fB: [94, -60], aux: 0.6 },
  prtLivery2: { hip: [14, -94], ln: -22, hd: 4, hF: [12, 14], hB: [-30, 20], fF: [92, -54], fB: [-10, -30], aux: 1 },
  prtScoopW: { hip: [-6, -58], ln: 22, hd: -6, hF: [26, 24], hB: [-18, 40], fF: [34, 0], fB: [-44, 0] },
  prtScoop: { hip: [2, -72], ln: -14, hd: -6, hF: [16, 18], hB: [-30, 30], fF: [92, -36], fB: [-24, 0], aux: 0.8 },
  prtAirStair: { hip: [0, -94], ln: -24, hd: -12, hF: [18, -22], hB: [-30, 10], fF: [62, -86], fB: [-8, -22], aux: 1 },
  prtMule2: { hip: [6, -88], ln: 30, hd: 12, hF: [14, 14], hB: [-14, 20], fF: [24, 0], fB: [-100, -80], aux: 1 },
  // ---------- combos ----------
  // porta giratória: empurra a folha com a chave de través, as duas mãos
  prtPushLeaf: { hip: [20, -76], ln: 18, hd: -8, hF: [58, -16], hB: [46, 0], fF: [56, 0], fB: [-36, -4], sa: -90, sg: 50, sb: 14, sbw: 1, aux: 0.6 },
  prtPushLeaf2: { hip: [26, -74], ln: 22, hd: -10, hF: [60, -4], hB: [50, 10], fF: [60, 0], fB: [-36, -6], sa: -84, sg: 54, sb: 16, sbw: 1, aux: 0.8 },
  prtSpitKick: { hip: [-8, -86], ln: -28, hd: 8, hF: [12, 18], hB: [-30, 24], fF: [98, -64], fB: [-26, 0], glow: 1, aux: 1 },
  // rolha: a chave enfiada no chão gira; depois a Rebatida para cima
  prtCorkTurn: { hip: [-2, -70], ln: 20, hd: -10, hF: [36, 24], hB: [28, 28], fF: [36, 0], fB: [-36, 0], sa: 90, sg: 20, sb: 6, sbw: 1, glow: 0.8, aux: 1 },
  // elevador: o tapa de chave para baixo, na altura do peito
  prtSlapDownW: { hip: [0, -86], ln: -6, hd: -12, hF: [36, -40], hB: [-24, 20], fF: [40, 0], fB: [-30, 0], sa: -70, sg: 30 },
  prtSlapDown: { hip: [8, -80], ln: 16, hd: -6, hF: [50, 12], hB: [-26, 26], fF: [44, 0], fB: [-32, -2], sa: 70, sg: 30, glow: 0.6, aux: 0.6 },
  // címbalo: chutes trocando de perna, a chave no ombro
  prtCymbalA: { hip: [-6, -86], ln: -20, hd: 6, hF: [16, 18], hB: [-14, 44], fF: [92, -62], fB: [-20, 0], aux: 0.8 },
  prtCymbalB: { hip: [-6, -86], ln: -20, hd: 6, hF: [16, 18], hB: [-14, 44], fF: [-20, 0], fB: [92, -40], aux: 0.8 },
  prtCymbalW: { hip: [-4, -86], ln: 4, hd: -2, hF: [16, 18], hB: [-12, 48], fF: [20, -36], fB: [-22, 0], aux: 0.3 },
  // corredor: chute de frente, em fila
  prtCorrW: { hip: [-10, -84], ln: 14, hd: -6, hF: [18, 16], hB: [-16, 40], fF: [26, -44], fB: [-30, 0], aux: 0.4 },
  prtCorr: { hip: [-6, -86], ln: -24, hd: 6, hF: [12, 18], hB: [-28, 26], fF: [98, -54], fB: [-24, 0], aux: 1 },
  // alçapão do palco: o calcanhar que desce no ar
  prtAxeW: { hip: [0, -96], ln: -18, hd: -14, hF: [24, -30], hB: [-26, -20], fF: [30, -150], fB: [-10, -20], aux: 0.8 },
  prtAxe: { hip: [0, -88], ln: 24, hd: 6, hF: [26, 18], hB: [-26, 6], fF: [60, -10], fB: [-14, -28], glow: 1, aux: 1 },
  // céu aberto: tesoura subindo e o chute que manda para a parede
  prtRiseScissor: { hip: [0, -94], ln: -26, hd: -12, hF: [16, -20], hB: [-30, 6], fF: [72, -80], fB: [-46, -20], aux: 1 },
  prtSkyKick: { hip: [0, -90], ln: -30, hd: 6, hF: [10, 10], hB: [-34, 12], fF: [96, -40], fB: [-16, -36], glow: 1, aux: 1 },
  // porta na cara: meia-volta, chute de costas, e a mão que bate a folha
  prtFaceSlam: { hip: [18, -80], ln: 16, hd: -8, hF: [58, -20], hB: [-26, 22], fF: [52, 0], fB: [-34, -4], sa: -90, sg: 60, glow: 1, aux: 1 },
}));

Object.assign(MOVES.gate, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'prtStep'], [2, { p: 'prtStepW', fF: [30, -10], gh: 0.3 }, 'o'], [6, { p: 'prtStep2', gh: 0.8 }, 'snap'], [9, { p: 'prtStep2', gh: 0.3 }], [16, { p: 'prtTeethEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: PRT_TEETH, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[2, 'prtStepFx'], [6, 'prtTeethFx']],
  },
  // porta giratória: uma porta de quatro folhas nasce em volta do rival; cada empurrão gira uma folha que bate nele;
  // na quarta volta ele é cuspido contra a parede
  LCF: {
    name: 'Porta Giratória', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'prtStep2'], [1, { p: 'prtRingW', gh: 0.3 }, 'o'], [3, { p: 'prtRing', gh: 0.6 }, 'snap'], [5, { p: 'prtPushLeaf', gh: 0.4 }, 'o'], [8, { p: 'prtPushLeaf2', gh: 0.7 }, 'snap'],
      [10, 'prtPushLeaf', 'o'], [13, { p: 'prtPushLeaf2', gh: 0.7 }, 'snap'], [15, 'prtPushLeaf', 'o'], [18, { p: 'prtPushLeaf2', gh: 0.7 }, 'snap'],
      [21, { p: 'prtCorrW', gh: 0.4 }, 'o'], [24, { p: 'prtSpitKick', gh: 1 }, 'snap'], [30, { p: 'prtSpitKick', gh: 0.4 }], [38, { p: 'prtLiveryW', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PRT_RING, pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'prtTap', sfx: 'prtTap' },
      { f: 8, n: 2, box: [0, -180, 170, 180], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtLeafHit', sfx: 'prtSlam' },
      { f: 13, n: 2, box: [0, -180, 170, 180], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtLeafHit', sfx: 'prtSlam' },
      { f: 18, n: 2, box: [0, -180, 170, 180], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtLeafHit', sfx: 'prtSlam' },
      { f: 24, n: 4, box: [-10, -190, 210, 190], dmg: 60, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'prtSpitHit', sfx: 'prtRam', big: 2, prtBat: true },
    ],
    noPush: [4, 26],
    ev: [[4, 'prtRevolveFx'], [8, 'prtLeafFx'], [13, 'prtLeafFx'], [18, 'prtLeafFx'], [24, 'prtSpitFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!prtCanHold(F, O)) return;
      if (f >= 4 && f <= 23) { prtPin(M, F, O, f, 4, 23, 'cineSpin'); chaseTo(F, O, 84, 300); }
      if (f === 24) prtRelease(O);
      if (f >= 22 && f <= 25) F.vx = F.face * 260;
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Trinco Duplo', s: 6, a: 3, r: 15,
    anim: [[0, 'prtLatch'], [3, { p: 'prtLatchW', gh: 0.3 }, 'o'], [6, { p: 'prtLatch2', gh: 0.8 }, 'snap'], [9, 'prtLatch2'], [16, { p: 'prtLatchW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PRT_RING, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'prtTap', sfx: 'prtPick' }],
    ev: [[6, 'prtLatchFx']],
  },
  // rolha: rasteira; o rival desliza até um alçapão de bolso e afunda; o par é um segundo alçapão 120 à frente do
  // Porteiro, e o rival sobe dele como rolha de garrafa direto na Rebatida
  LCD: {
    name: 'Rolha', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'prtLatch2'], [1, { p: 'prtBaseW', gh: 0.3 }, 'o'], [3, { p: 'prtBase', gh: 0.8 }, 'snap'], [7, { p: 'prtBase', gh: 0.4 }], [10, { p: 'prtCorkTurn', gh: 0.6 }, 'o'], [13, { p: 'prtCorkTurn', aux: 0 }, 'snap'],
      [15, { p: 'prtBatLow', gh: 0.5 }, 'o'], [18, { p: 'prtBatUp', gh: 1 }, 'snap'], [21, { p: 'prtBatTop', gh: 0.5 }], [23, { p: 'prtBat', gh: 0.6 }, 'o'], [26, { p: 'prtBatUp', gh: 1, glow: 1 }, 'snap'],
      [32, { p: 'prtBatTop', gh: 0.4 }], [42, { p: 'prtFall', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 4, box: [0, -80, 200, 80], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'prtSoleHit', sfx: 'prtSweep' },
      { f: 18, n: 3, box: [20, -260, 200, 260], dmg: 30, stun: 32, bstun: 10, kb: [0, -300], akb: [0, -300], stop: 5, h: 'mid', fx: 'prtBatHit', sfx: 'prtBat' },
      { f: 26, n: 4, box: [10, -300, 220, 300], dmg: 64, stun: 36, bstun: 16, kb: [760, -620], akb: [760, -640], wb: true, stop: 10, h: 'mid', fx: 'prtSpitHit', sfx: 'prtBat', big: 2, prtBat: true },
    ],
    noPush: [2, 28],
    ev: [[3, 'prtSweepFx'], [10, 'prtTurnFx'], [18, 'prtBatFx'], [26, 'prtBatFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 560);
      if (!prtCanHold(F, O)) return;
      F.vx = 0;
      // a rasteira o faz deslizar até onde o alçapão de bolso abre
      if (f >= 4 && f <= 8) prtHoldAt(O, F.x + F.face * lerp(90, 270, Ease.o((f - 3) / 5)), -2, 0.7, 'hitLow');
      if (f === 6) prtPocket(M, F, { surf: 'floor', x: F.x + F.face * 270 }, { surf: 'floor', x: F.x + F.face * 120 });
      if (f >= 9 && f <= 11) prtHoldAt(O, F.x + F.face * 270, -2, 0.8, 'prtDrop');
      if (f === 12) prtPocketPass(M, F, O, 0, 0, 900);
      // sobe como rolha bem na frente dele
      if (f >= 13 && f <= 25) prtHoldAt(O, F.x + F.face * 112, lerp(-40, f <= 18 ? -150 : -110, Ease.o(Math.min(1, (f - 12) / 6))), 0.5, f <= 18 ? 'prtDrop' : 'airHit');
      if (f === 26) prtRelease(O);
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Pala que Persegue', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'prtVisor'], [2, { p: 'prtCrouch', gh: 0.2 }, 'o'], [4, { p: 'prtTuck', gh: 0.6 }, 'o'], [7, { p: 'prtVisor2', gh: 0.8 }, 'snap'], [11, { p: 'prtVisor2', gh: 0.3 }], [20, { p: 'prtFall', gh: 0 }, 'sine'], [30, 'prtFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: PRT_TEETH, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[3, 'prtStepFx'], [7, 'prtTeethFx']],
  },
  // elevador: alçapão de bolso ao lado dele e escotilha de bolso em cima; a cada queda que passa à altura do peito ele
  // dá um tapa de chave para baixo; três voltas; a porta tranca e a Rebatida
  LCU: {
    name: 'Elevador', s: 3, a: 28, r: 22, multi: true,
    anim: [
      [0, 'prtVisor2'], [1, { p: 'prtBatLow', gh: 0.3 }, 'o'], [3, { p: 'prtBatUp', gh: 0.9 }, 'snap'], [6, { p: 'prtSlapDownW', gh: 0.3 }, 'o'],
      [9, { p: 'prtSlapDown', gh: 0.8 }, 'snap'], [12, 'prtSlapDownW', 'o'], [15, { p: 'prtSlapDown', gh: 0.8 }, 'snap'], [18, 'prtSlapDownW', 'o'], [21, { p: 'prtSlapDown', gh: 0.8 }, 'snap'],
      [24, { p: 'prtBat', gh: 0.5 }, 'o'], [28, { p: 'prtBatUp', gh: 1, glow: 1 }, 'snap'], [34, { p: 'prtBatTop', gh: 0.4 }], [42, { p: 'prtFall', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [PRT_TEETH, PRT_SHAFT], pad: 30, dmg: 22, stun: 30, kb: [20, -400], akb: [20, -400], stop: 3, h: 'mid', fx: 'prtBatHit', sfx: 'prtBat' },
      { f: 9, n: 2, box: [0, -200, 180, 200], dmg: 14, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'high', fx: 'prtTap', sfx: 'prtTap' },
      { f: 15, n: 2, box: [0, -200, 180, 200], dmg: 14, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'high', fx: 'prtTap', sfx: 'prtTap' },
      { f: 21, n: 2, box: [0, -200, 180, 200], dmg: 14, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'high', fx: 'prtTap', sfx: 'prtTap' },
      { f: 28, n: 4, box: [0, -260, 220, 260], dmg: 60, stun: 36, kb: [900, -420], akb: [900, -440], wb: true, stop: 10, h: 'mid', fx: 'prtSpitHit', sfx: 'prtBat', big: 2, prtBat: true },
    ],
    noPush: [3, 29],
    ev: [[3, 'prtBatFx'], [9, 'prtSlapFx'], [15, 'prtSlapFx'], [21, 'prtSlapFx'], [24, 'prtLockFx'], [28, 'prtBatFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      if (!prtCanHold(F, O)) return;
      F.vx = 0;
      const x = F.x + F.face * 96;
      if (f === 4) prtPocket(M, F, { surf: 'floor', x }, { surf: 'ceil', x });
      if (f === 4 || f === 5) prtHoldAt(O, x, -150, 0.6, 'prtDrop');
      // três voltas de 6 quadros: cai da escotilha, o tapa no peito acelera, entra no alçapão e sai lá em cima de novo
      if (f >= 6 && f <= 23) {
        const k = (f - 6) % 6, u = (k + 1) / 6;
        prtHoldAt(O, x, lerp(-150, -6, u * u), 0.9, 'prtDrop');
        if (k === 5 && f < 23) prtPocketPass(M, F, O, 0, 0, 900 + (f - 6) * 30);
      }
      if (f === 23) prtPocketLock(M, F);
      if (f >= 24 && f <= 27) prtHoldAt(O, F.x + F.face * 100, -90, 0.6, 'airHit');
      if (f === 28) prtRelease(O);
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Volta do Trinco', s: 8, a: 4, r: 17,
    anim: [[0, 'prtHalfBack'], [3, { p: 'prtHalfW', gh: 0.2 }, 'o'], [8, { p: 'prtHalf2', gh: 0.8 }, 'snap'], [11, { p: 'prtHalf2', gh: 0.3 }], [17, { p: 'prtHalfBack', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 540], [8, 160], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: PRT_TEETH, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[3, 'prtJingleFx'], [8, 'prtTeethFx']],
  },
  // porta dos fundos: o empurrão de anel joga o rival para trás numa porta de pé atrás dele; o par está 120 atrás do
  // Porteiro, virado para ele: o rival sai voando contra as costas dele, que faz meia-volta e rebate
  LCB: {
    name: 'Porta dos Fundos', s: 3, a: 23, r: 26, multi: true,
    anim: [
      [0, 'prtHalf2'], [1, { p: 'prtRingW', gh: 0.2 }, 'o'], [3, { p: 'prtRam', gh: 0.8 }, 'snap'], [7, { p: 'prtRamEnd', gh: 0.3 }], [10, { p: 'prtBat', turn: 0.5, gh: 0.4 }, 'o'],
      [12, { p: 'prtBat', turn: 1, gh: 0.6 }, 'sine'], [14, { p: 'prtBatUp', turn: 1, gh: 1 }, 'snap'], [17, { p: 'prtBat', turn: 1.5, gh: 0.4 }, 'o'], [20, { p: 'prtBat', turn: 2, gh: 0.6 }, 'sine'],
      [22, { p: 'prtBatUp', turn: 2, gh: 1, glow: 1 }, 'snap'], [28, { p: 'prtBatTop', turn: 2, gh: 0.4 }], [38, { p: 'prtFall', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [PRT_RING, PRT_ARM], pad: 26, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'prtRamHit', sfx: 'prtRam' },
      { f: 14, n: 3, box: [-30, -200, 200, 200], dmg: 30, stun: 32, kb: [0, -200], akb: [0, -200], stop: 5, h: 'mid', fx: 'prtBatHit', sfx: 'prtBat' },
      { f: 22, n: 4, box: [-20, -220, 230, 220], dmg: 66, stun: 36, bstun: 16, kb: [980, -300], akb: [980, -320], wb: true, stop: 10, h: 'mid', fx: 'prtSpitHit', sfx: 'prtBat', big: 2, prtBat: true },
    ],
    noPush: [4, 24],
    ev: [[3, 'prtRingFx'], [14, 'prtBatFx'], [22, 'prtBatFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!prtCanHold(F, O)) return;
      F.vx = 0;
      if (f === 4) { F.prtSide = F.face; prtPocket(M, F, { surf: 'stand', x: O.x + F.face * 70, n: -F.face }, { surf: 'stand', x: F.x - F.face * 120, n: F.face }); }
      const s = F.prtSide || F.face;
      // empurrado de costas para dentro da porta dele
      if (f >= 4 && f <= 7) prtHoldAt(O, O.x + s * 18, -4, 0.8, 'hitMid');
      if (f === 8) prtPocketPass(M, F, O, 0, s * 760, 0);
      // sai voando da outra porta contra as costas do Porteiro; ele faz meia-volta (vira no meio do giro)
      if (f >= 9 && f <= 21) {
        const u = Ease.o(Math.min(1, (f - 8) / 4));
        prtHoldAt(O, F.x - s * lerp(90, 74, u), lerp(-40, -90, u), 0.6, 'airHit');
      }
      if (f === 12) prtFaceO(F, O);
      if (f === 22) prtRelease(O);
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute parado =================
  K2: {
    name: 'Sola Dupla', s: 7, a: 4, r: 17,
    anim: [[0, 'prtSole'], [3, { p: 'prtSoleW', fB: [20, -30], fF: [26, 0] }, 'o'], [7, { p: 'prtSole2', gh: 0.7 }, 'snap'], [11, { p: 'prtSole2', gh: 0.3 }], [18, { p: 'prtSoleW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: PRT_HEEL_HIP, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' }],
    ev: [[7, 'prtSoleFx']],
  },
  // címbalo de folhas: cinco chutes; a cada um, uma folha de porta de pé bate junto como címbalo; o quinto chuta a
  // própria porta, que cai em cima do rival
  KC: {
    name: 'Címbalo de Folhas', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'prtSole2'], [1, { p: 'prtCymbalW', gh: 0.2 }, 'o'], [3, { p: 'prtCymbalA', gh: 0.8 }, 'snap'], [6, { p: 'prtCymbalW', gh: 0.4 }, 'o'],
      [8, { p: 'prtCymbalB', gh: 0.8 }, 'snap'], [11, { p: 'prtCymbalW', gh: 0.4 }, 'o'], [13, { p: 'prtCymbalA', gh: 0.8 }, 'snap'], [16, { p: 'prtCymbalW', gh: 0.4 }, 'o'],
      [18, { p: 'prtCymbalB', gh: 0.8 }, 'snap'], [22, { p: 'prtCorrW', gh: 0.4 }, 'o'], [25, { p: 'prtLivery', gh: 1, glow: 1 }, 'snap'], [31, 'prtLivery'], [39, { p: 'prtLiveryW', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: PRT_LEG, pad: 24, dmg: 20, stun: 24, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 8, n: 2, box: [-20, -180, 190, 180], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtLeafHit', sfx: 'prtSlam' },
      { f: 13, n: 2, box: [-20, -180, 190, 180], dmg: 18, stun: 24, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtLeafHit', sfx: 'prtSlam' },
      { f: 18, n: 2, box: [-20, -180, 190, 180], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'prtLeafHit', sfx: 'prtSlam' },
      { f: 25, n: 4, box: [-10, -220, 230, 220], dmg: 62, stun: 36, bstun: 16, kb: [260, -460], akb: [260, 900], kd: true, gb: true, stop: 10, h: 'high', fx: 'prtDoorFallHit', sfx: 'prtSlam', big: 2, prtBat: true },
    ],
    noPush: [4, 26],
    ev: [[3, 'prtCymbalFx'], [8, 'prtLeafFx'], [13, 'prtLeafFx'], [18, 'prtLeafFx'], [25, 'prtDoorFallFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!prtCanHold(F, O)) return;
      prtPin(M, F, O, f, 4, 24, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 82, 240);
      if (f === 25) prtRelease(O);
      if (f >= 24 && f <= 27) F.vx = F.face * 220;
    },
    cancel: ['X'], cw: [29, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Pontapé Avante', s: 7, a: 5, r: 18,
    anim: [[0, 'prtLivery'], [3, { p: 'prtLiveryW', gh: 0.3 }, 'o'], [7, { p: 'prtLivery2', gh: 0.8 }, 'snap'], [12, { p: 'prtLivery2', gh: 0.3 }], [19, { p: 'prtLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [10, 480], [14, 0]],
    impulse: [[4, -400]],
    hits: [{ f: 7, n: 5, seg: [PRT_LEG, PRT_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' }],
    ev: [[3, 'prtStepFx'], [7, 'prtSoleFx']],
  },
  // corredor: o chute manda o rival pelo primeiro par de pé; ele sai do segundo de frente para outro chute; o último o
  // manda pelo segundo par, e ele sai da última porta contra a parede
  KCF: {
    name: 'Corredor', s: 3, a: 26, r: 26, multi: true,
    anim: [
      [0, 'prtLivery2'], [1, { p: 'prtCorrW', gh: 0.3 }, 'o'], [3, { p: 'prtCorr', gh: 0.8 }, 'snap'], [7, { p: 'prtCorrW', gh: 0.3 }, 'o'],
      [12, { p: 'prtCorr', gh: 0.8, hip: [-2, -86] }, 'snap'], [16, { p: 'prtCorrW', gh: 0.3, hd: -14 }, 'o'], [19, { p: 'prtCorrW', hip: [-14, -82], gh: 0.6, glow: 0.8 }, 'sine'],
      [22, { p: 'prtSpitKick', gh: 1 }, 'snap'], [28, 'prtSpitKick'], [40, { p: 'prtLiveryW', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PRT_LEG_HIP, pad: 28, dmg: 26, stun: 32, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 12, n: 3, box: [0, -190, 200, 190], dmg: 28, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 22, n: 4, box: [-10, -200, 230, 200], dmg: 74, stun: 36, bstun: 16, kb: [1000, -260], akb: [1000, -280], wb: true, stop: 10, h: 'mid', fx: 'prtSpitHit', sfx: 'prtRam', big: 2, prtBat: true },
    ],
    noPush: [4, 24],
    ev: [[1, 'prtStepFx'], [3, 'prtSoleFx'], [12, 'prtSoleFx'], [22, 'prtSoleFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 620);
      if (!prtCanHold(F, O)) return;
      // o primeiro par: a porta logo atrás dele e a outra mais à frente, as duas de boca para o Porteiro
      if (f === 4) prtPocket(M, F, { surf: 'stand', x: O.x + F.face * 70, n: -F.face }, { surf: 'stand', x: F.x + F.face * 300, n: -F.face });
      if (f >= 4 && f <= 6) prtHoldAt(O, O.x + F.face * 20, -6, 0.8, 'hitMid');
      if (f === 7) prtPocketPass(M, F, O, 0, F.face * 700, 0);
      // sai do segundo de frente para o Porteiro, que avança ao encontro
      if (f >= 8 && f <= 21) { prtHoldAt(O, lerp(O.x, F.x + F.face * 92, 0.3), -6, 0.6, 'hitMid'); chaseTo(F, O, 90, 320); }
      if (f === 22) prtRelease(O);
      // o último chute o manda pelo segundo par: ele sai da última porta, virada para a parede, e bate nela
      if (f === 24 && O.st === 'juggle') {
        const lim = prtLim(), wx = clamp(O.x + F.face * 260, -lim + 60, lim - 60);
        if (prtPocket(M, F, { surf: 'stand', x: O.x + F.face * 40, n: -F.face }, { surf: 'stand', x: wx, n: F.face })) prtPocketPass(M, F, O, 0, O.vx, O.vy);
      }
    },
    cancel: ['X'], cw: [27, 50],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Rodapé que Ergue', s: 5, a: 4, r: 17,
    anim: [[0, 'prtBase'], [2, { p: 'prtScoopW', gh: 0.2 }, 'o'], [5, { p: 'prtScoop', gh: 0.8 }, 'snap'], [9, { p: 'prtScoop', gh: 0.3 }], [16, { p: 'prtScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: PRT_LEG, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'prtSoleHit', sfx: 'prtSweep' }],
    ev: [[5, 'prtSoleFx']],
  },
  // alçapão do palco: rodapé; o rival cai no alçapão de bolso e despenca da escotilha acima; o calcanhar do Porteiro, já
  // no ar, desce no meio da queda
  KCD: {
    name: 'Alçapão do Palco', s: 3, a: 25, r: 26, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'prtScoop'], [1, { p: 'prtBaseW', gh: 0.3 }, 'o'], [3, { p: 'prtBase', gh: 0.8 }, 'snap'], [6, { p: 'prtCrouch', gh: 0.4 }, 'o'], [8, { p: 'prtRise', gh: 0.6 }, 'snap'],
      [12, { p: 'prtAxeW', gh: 0.6 }, 'o'], [14, { p: 'prtAxe', gh: 1 }, 'snap'], [16, { p: 'prtAxeW', gh: 0.5 }, 'o'], [20, { p: 'prtAxe', gh: 1, glow: 1 }, 'snap'], [28, { p: 'prtAxe', gh: 0.4 }], [38, { p: 'prtFall', gh: 0 }, 'sine'], [54, 'prtFall'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -90, 200, 90], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'prtSoleHit', sfx: 'prtSweep' },
      { f: 14, n: 2, box: [-40, -150, 200, 220], dmg: 30, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 20, n: 4, box: [-60, -160, 240, 260], dmg: 72, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'prtDoorFallHit', sfx: 'prtSlam', big: 2, prtBat: true },
    ],
    noPush: [4, 26],
    ev: [[3, 'prtSweepFx'], [8, 'prtStepFx'], [14, 'prtSoleFx'], [20, 'prtStompFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 620);
      if (!prtCanHold(F, O)) return;
      if (f === 4) { F.prtCx = O.x; prtPocket(M, F, { surf: 'floor', x: O.x }, { surf: 'ceil', x: O.x }); }
      const cx = F.prtCx !== undefined ? F.prtCx : O.x;
      if (f >= 4 && f <= 6) { prtHoldAt(O, cx, -2, 0.8, 'prtDrop'); F.vx = 0; }
      if (f === 7) prtPocketPass(M, F, O, 0, 0, 900);
      // despenca da escotilha; o Porteiro sobe ao encontro e o calcanhar desce no meio da queda
      if (f >= 8 && f <= 19) prtHoldAt(O, cx, lerp(-150, -70, Ease.i2((f - 7) / 12)), 0.7, 'prtDrop');
      if (f >= 8 && f <= 13) prtGoTo(F, lerp(F.x, cx - F.face * 70, 0.3), lerp(F.y, -150, 0.35));
      if (f >= 14 && f <= 19) prtGoTo(F, cx - F.face * 66, -140 + (f - 14) * 6);
      if (f === 20) { prtRelease(O); F.vy = -300; F.vx = -F.face * 120; }
    },
    cancel: ['X'], cw: [24, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Degrau Acima', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'prtStairTop'], [2, { p: 'prtTuck', gh: 0.3 }, 'o'], [6, { p: 'prtAirStair', gh: 0.8 }, 'snap'], [10, { p: 'prtAirStair', gh: 0.3 }], [18, { p: 'prtFall', gh: 0 }, 'o'], [28, 'prtFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: PRT_LEG, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' }],
    ev: [[2, 'prtStepFx'], [6, 'prtScissorFx']],
  },
  // céu aberto: o joelho levanta; o pisão o manda para dentro de um alçapão de bolso; ele cai da escotilha bem em cima do
  // Porteiro, que sobe em tesoura de fraque ao encontro; segunda volta, e o chute final o manda para a parede
  KCU: {
    name: 'Céu Aberto', s: 3, a: 28, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'prtAirStair'], [1, { p: 'prtTuck', gh: 0.3 }, 'o'], [3, { p: 'prtStair', gh: 0.8 }, 'snap'], [6, { p: 'prtSillW', gh: 0.4 }, 'o'], [9, { p: 'prtSill', gh: 1 }, 'snap'],
      [12, { p: 'prtFall', gh: 0.3 }, 'o'], [14, { p: 'prtCrouch', gh: 0.3 }, 'o'], [17, { p: 'prtRiseScissor', gh: 1 }, 'snap'], [21, { p: 'prtScissor', gh: 0.6 }, 'o'],
      [25, { p: 'prtScissorW', gh: 0.6 }, 'o'], [28, { p: 'prtSkyKick', gh: 1 }, 'snap'], [34, { p: 'prtSkyKick', gh: 0.4 }], [44, { p: 'prtFall', gh: 0 }, 'sine'], [55, 'prtFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: PRT_LEG_HIP, pad: 30, dmg: 22, stun: 30, kb: [20, -340], akb: [20, -340], stop: 4, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 9, n: 2, box: [-40, -120, 200, 220], dmg: 24, stun: 32, kb: [0, 0], akb: [0, -10], stop: 4, h: 'high', fx: 'prtSlamHit', sfx: 'prtSlam' },
      { f: 17, n: 2, box: [-40, -260, 200, 280], dmg: 24, stun: 32, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 28, n: 4, box: [-20, -220, 240, 260], dmg: 60, stun: 36, kb: [960, -320], akb: [960, -340], wb: true, stop: 10, h: 'mid', fx: 'prtSpitHit', sfx: 'prtRam', big: 2, prtBat: true },
    ],
    noPush: [3, 29],
    ev: [[3, 'prtSoleFx'], [9, 'prtStompFx'], [17, 'prtScissorFx'], [28, 'prtSoleFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 560);
      if (!prtCanHold(F, O)) return;
      if (f === 4) { F.prtCx = clamp(F.x + F.face * 80, -prtLim() + 80, prtLim() - 80); prtPocket(M, F, { surf: 'floor', x: F.prtCx }, { surf: 'ceil', x: F.prtCx }); }
      const cx = F.prtCx !== undefined ? F.prtCx : O.x, gx = cx - F.face * 74;
      // sobe junto com o rival e pisa nele para dentro do alçapão
      if (f >= 4 && f <= 8) { prtHoldAt(O, cx, -130 - (f - 4) * 8, 0.6, 'airHit'); prtGoTo(F, lerp(F.x, gx, 0.4), -150 - (f - 4) * 10); }
      if (f >= 9 && f <= 11) { prtHoldAt(O, cx, lerp(-160, -4, (f - 8) / 3), 0.9, 'prtDrop'); prtGoTo(F, gx, lerp(-180, -40, (f - 8) / 3)); }
      if (f === 12) prtPocketPass(M, F, O, 0, 0, 1100);
      // cai da escotilha; o Porteiro sobe em tesoura ao encontro
      if (f >= 13 && f <= 16) { prtHoldAt(O, cx, lerp(-150, -110, (f - 12) / 4), 0.8, 'prtDrop'); prtGoTo(F, gx, lerp(-20, -60, (f - 12) / 4)); }
      if (f >= 17 && f <= 20) { prtHoldAt(O, cx, lerp(-110, -4, (f - 16) / 4), 0.9, 'prtDrop'); prtGoTo(F, gx, lerp(-90, -130, (f - 16) / 4)); }
      // segunda volta
      if (f === 21) prtPocketPass(M, F, O, 0, 0, 1300);
      if (f >= 22 && f <= 27) { prtHoldAt(O, cx, lerp(-150, -120, (f - 21) / 6), 0.8, 'prtDrop'); prtGoTo(F, gx, -120); }
      if (f === 28) prtRelease(O);
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice de Volta', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'prtMuleW', turn: 2.5 }, 'i2'], [8, { p: 'prtMule2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'prtMule2', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 620], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [PRT_LEG, PRT_HEEL], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'prtSlamHit', sfx: 'prtSlam' }],
    ev: [[8, 'prtSoleFx']],
  },
  // porta na cara: giro de costas; uma porta de pé abre atrás do rival, o chute o manda por ela, ele volta pela outra
  // (atrás do Porteiro) e dá com a folha batendo na cara
  KCB: {
    name: 'Porta na Cara', s: 3, a: 23, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'prtMuleW', turn: 0.5, gh: 0.2 }, 'o'], [3, { p: 'prtMule', turn: 1, gh: 0.8 }, 'snap'], [6, { p: 'prtMuleW', turn: 1.5, gh: 0.3 }, 'o'],
      [8, { p: 'prtCorr', turn: 2, gh: 0.8 }, 'snap'], [11, { p: 'prtCorrW', turn: 2, gh: 0.3 }, 'o'], [14, { p: 'prtBat', turn: 2.5, gh: 0.4 }, 'o'], [17, { p: 'prtBat', turn: 3, gh: 0.6 }, 'sine'],
      [22, { p: 'prtFaceSlam', turn: 3, gh: 1, glow: 1 }, 'snap'], [28, { p: 'prtFaceSlam', turn: 3, gh: 0.4 }], [38, { p: 'prtJambEnd', turn: 3, gh: 0 }, 'o'], [52, { p: 'ready', turn: 3 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: PRT_HEEL_HIP, pad: 24, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 8, n: 3, seg: PRT_LEG_HIP, pad: 26, dmg: 26, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' },
      { f: 22, n: 4, box: [-20, -220, 230, 220], dmg: 80, stun: 36, bstun: 16, kb: [1000, -300], akb: [1000, -320], wb: true, stop: 10, h: 'mid', fx: 'prtDoorFallHit', sfx: 'prtSlam', big: 2, prtBat: true },
    ],
    noPush: [4, 24],
    ev: [[3, 'prtSoleFx'], [8, 'prtSoleFx'], [16, 'prtStandFx'], [22, 'prtLeafFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 84, 560);
      if (!prtCanHold(F, O)) return;
      F.vx = 0;
      if (f === 4) { F.prtSide = F.face; prtPocket(M, F, { surf: 'stand', x: O.x + F.face * 66, n: -F.face }, { surf: 'stand', x: F.x - F.face * 110, n: F.face }); }
      const s = F.prtSide || F.face;
      if (f >= 4 && f <= 8) prtPin(M, F, O, f, 4, 8, 'hitMid');
      // o chute o manda para dentro da porta atrás dele
      if (f >= 9 && f <= 11) prtHoldAt(O, O.x + s * 22, -4, 0.8, 'hitMid');
      if (f === 12) prtPocketPass(M, F, O, 0, s * 820, 0);
      // volta pela outra, atrás do Porteiro, que gira e bate a folha na cara dele
      if (f >= 13 && f <= 21) prtHoldAt(O, F.x - s * lerp(100, 80, Ease.o((f - 12) / 9)), -6, 0.6, 'hitMid');
      if (f === 15) prtFaceO(F, O);
      if (f === 22) prtRelease(O);
    },
    cancel: ['X'], cw: [28, 48],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Mestre dos Portais entra no elenco compilado (buildRoster)
CHAR_DEFS.gate = PRT_DEF;
