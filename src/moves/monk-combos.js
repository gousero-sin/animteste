// Monge da Gravidade — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo é uma lição
// de peso: ele nunca sai do prumo e o rival sempre sai. No fim, o kit inteiro é cadastrado em CHAR_DEFS.monk.
// Leve: → Avanço de Pés Planos (palmas alternadas sem subir nem descer, a câmera inclina a cada passo); ↓ Tirar o Centro
// (trava o quadril, ergue dois dedos, gira 90° e larga); ↑ Saco de Arroz (lança, sobe, põe o rival no ombro e desce com
// ele); ← Volta do Daruma (deita para trás sem tirar os calcanhares, passa por baixo do braço e volta batendo as costas).
// Chute: parado Pé que Não Sai (cinco chutes sem o pé de apoio sair do lugar); → Empurrar a Carroça (dois chutes baixos,
// o ombro plantado e três saltinhos de sola até a parede); ↓ Sentar no Fardo (de joelho, o monge sobe na coxa dele e
// pisa no ombro); ↑ Erguer e Largar (sobe com dois joelhos, segura o pé no alto e larga); ← Balança de Dois Pratos (ele
// afunda num pisão e o rival sobe do outro lado, por cima dele).
'use strict';

// Saco de Arroz: a altura da raiz do rival sobre os pés do monge enquanto ele vai no ombro
const GRV_SACK_Y = 132;

// sobe ou desce no lugar, de y0 a y1 entre f0 e f1 (o primeiro quadro em que é chamado guarda a origem)
function grvVert(F, f, f0, f1, y1, ease, key) {
  if (f < f0 || f > f1) return;
  const k = key || 'v';
  if (f === f0 || F['grvVf' + k] !== f - 1) { F['grvVy' + k] = F.y; F['grvVx' + k] = F.x; }
  F['grvVf' + k] = f;
  const u = (Ease[ease || 'io'] || Ease.io)((f - f0 + 1) / (f1 - f0 + 1));
  grvGoTo(F, F['grvVx' + k], lerp(F['grvVy' + k], y1, u));
}
// o rival preso num arco em volta de um centro (a balança de dois pratos, a volta do daruma)
function grvArcHold(F, O, f, f0, f1, r, h, anim) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.grvAf !== f - 1) { F.grvAcx = F.x; F.grvAs = sgn(O.x - F.x) || F.face; F.grvAr = r; }
  F.grvAf = f;
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1)), a = Math.PI * u;
  grvHoldAt(O, F.grvAcx + F.grvAs * Math.cos(a) * F.grvAr, -16 - Math.sin(a) * h, 0.7, anim);
}

Object.assign(GRV_DEF.poses, grvPoses({
  // ---------- etapas 2 ----------
  grvStep2: { hip: [26, -66], ln: 4, hd: 4, hF: [-8, 30], hB: [62, 2], fF: [70, 0], fB: [-30, 0] },
  grvKneeTap2: { hip: [18, -46], ln: 16, hd: 12, hF: [-8, 34], hB: [58, 44], fF: [60, 0], fB: [-40, 0] },
  grvRoof2: { hip: [0, -92], ln: -10, hd: -20, hF: [-12, 20], hB: [36, -54], fF: [24, -36], fB: [-12, -22] },
  grvWind: { hip: [-18, -66], ln: -4, hd: 8, hF: [28, 4], hB: [40, -6], fF: [36, 0], fB: [-54, 0] },
  grvShin2: { hip: [8, -76], ln: -8, hd: 6, hF: [-28, 12], hB: [34, 4], fF: [-30, 0], fB: [86, -38] },
  grvHook: { hip: [6, -44], ln: 12, hd: 8, hF: [44, 34], hB: [-28, 30], fF: [80, -26], fB: [-32, 0] },
  grvKneeHigh: { hip: [0, -100], ln: -10, hd: -16, hF: [30, 0], hB: [-26, 12], fF: [30, -92], fB: [-10, -24] },
  // ---------- combos ----------
  // avanço de pés planos
  grvFlatA: { hip: [22, -64], ln: 4, hd: 4, hF: [60, -2], hB: [8, 28], fF: [62, 0], fB: [-34, 0] },
  grvFlatB: { hip: [22, -64], ln: 4, hd: 4, hF: [8, 28], hB: [58, 0], fF: [62, 0], fB: [-34, 0] },
  grvFlatW: { hip: [14, -66], ln: 2, hd: 6, hF: [28, 18], hB: [24, 22], fF: [56, 0], fB: [-38, 0] },
  // tirar o centro: as duas palmas no quadril do rival; ergue; gira
  grvLock: { hip: [12, -62], ln: 6, hd: 8, hF: [56, 26], hB: [52, 30], fF: [54, 0], fB: [-40, 0] },
  grvHeft: { hip: [10, -70], ln: 0, hd: 2, hF: [54, 14], hB: [50, 18], fF: [54, 0], fB: [-40, 0], glow: 0.3 },
  grvTwist: { hip: [8, -68], ln: -4, hd: 0, hF: [48, -4], hB: [56, 30], fF: [54, 0], fB: [-40, 0], glow: 0.6 },
  grvDrop: { hip: [12, -60], ln: 8, hd: 12, hF: [58, 40], hB: [48, 42], fF: [54, 0], fB: [-42, 0], glow: 1 },
  // saco de arroz
  grvChin: { hip: [10, -80], ln: -4, hd: -12, hF: [44, -40], hB: [36, -36], fF: [44, 0], fB: [-30, -6] },
  grvClimb: { hip: [0, -94], ln: 2, hd: -14, hF: [34, -30], hB: [20, -10], fF: [22, -40], fB: [-12, -26] },
  grvShoulderSack: { hip: [0, -90], ln: 6, hd: 12, hF: [8, -46], hB: [18, -40], fF: [22, -30], fB: [-14, -20] },
  grvSackLand: { hip: [0, -52], ln: 4, hd: 12, hF: [12, -44], hB: [20, -40], fF: [46, 0], fB: [-46, 0] },
  grvSackThrow: { hip: [8, -58], ln: 12, hd: 14, hF: [56, 30], hB: [46, 34], fF: [48, 0], fB: [-44, 0], glow: 1 },
  // volta do daruma: o joão-bobo deita sem tirar os calcanhares e volta de uma vez
  grvTipPass: { hip: [-10, -48], ln: -62, hd: 18, hF: [36, -6], hB: [10, -24], fF: [42, 0], fB: [-28, 0] },
  grvBackBump: { hip: [-6, -68], ln: -18, hd: 10, hF: [-20, 20], hB: [-30, 16], fF: [40, 0], fB: [-40, 0], glow: 0.6 },
  grvTwinFinal: { hip: [22, -62], ln: 6, hd: 4, hF: [62, -4], hB: [58, 6], fF: [66, 0], fB: [-36, 0], glow: 1 },
  // pé que não sai: o pé de trás plantado, o corpo em volta dele; cada chute mais alto
  grvPivotW: { hip: [-6, -76], ln: -4, hd: 6, hF: [30, 10], hB: [-22, 18], fF: [20, -24], fB: [-40, 0] },
  grvPivot1: { hip: [4, -78], ln: -8, hd: 6, hF: [32, 6], hB: [-28, 14], fF: [84, -20], fB: [-40, 0] },
  grvPivot2: { hip: [0, -80], ln: -12, hd: 4, hF: [30, 2], hB: [-30, 12], fF: [82, -42], fB: [-40, 0] },
  grvPivot3: { hip: [-4, -82], ln: -16, hd: 2, hF: [28, -2], hB: [-30, 10], fF: [76, -64], fB: [-40, 0] },
  grvPivot4: { hip: [-8, -84], ln: -18, hd: 0, hF: [26, -6], hB: [-30, 6], fF: [66, -84], fB: [-40, 0] },
  grvPivotUp: { hip: [-6, -86], ln: -8, hd: -14, hF: [30, -10], hB: [-28, 8], fF: [34, -128], fB: [-40, 0], glow: 1 },
  // empurrar a carroça
  grvLowKick: { hip: [4, -64], ln: 4, hd: 8, hF: [34, 14], hB: [-24, 22], fF: [86, -8], fB: [-38, 0] },
  grvCart: { hip: [20, -60], ln: 10, hd: 8, hF: [10, 30], hB: [-24, 26], fF: [52, 0], fB: [-40, 0] },
  grvCartHop: { hip: [22, -70], ln: 10, hd: 8, hF: [10, 30], hB: [-24, 26], fF: [46, -10], fB: [-36, -8] },
  // sentar no fardo: de pé na coxa dele, depois no ombro
  grvMount: { hip: [-4, -86], ln: 4, hd: 12, hF: [30, -6], hB: [-24, 8], fF: [16, -12], fB: [-22, 0] },
  grvPerch: { hip: [0, -84], ln: 8, hd: 16, hF: [34, -16], hB: [-30, -10], fF: [12, -30], fB: [-16, 0] },
  grvPerchStomp: { hip: [0, -76], ln: 6, hd: 18, hF: [36, -26], hB: [-34, -22], fF: [14, 0], fB: [-18, -30], glow: 1 },
  // erguer e largar
  grvKneeA: { hip: [0, -96], ln: -6, hd: -12, hF: [32, 18], hB: [-24, 20], fF: [36, -66], fB: [-12, -18] },
  grvKneeB: { hip: [0, -96], ln: -6, hd: -12, hF: [-20, 18], hB: [30, 20], fF: [-12, -18], fB: [36, -66] },
  grvHoldFoot: { hip: [0, -92], ln: 0, hd: -20, hF: [34, -50], hB: [-20, 10], fF: [20, -40], fB: [-12, -24] },
  grvUpPalmA: { hip: [0, -90], ln: 4, hd: -16, hF: [40, -46], hB: [-20, 14], fF: [22, -30], fB: [-12, -14] },
  grvUpPalmB: { hip: [0, -90], ln: 4, hd: -16, hF: [-10, 18], hB: [38, -46], fF: [22, -30], fB: [-12, -14] },
  // balança de dois pratos
  grvPlate: { hip: [2, -52], ln: 2, hd: 10, hF: [34, 30], hB: [-30, 30], fF: [44, 0], fB: [-44, 0], glow: 0.6 },
  grvBackKick: { hip: [8, -74], ln: 26, hd: 12, hF: [30, 30], hB: [10, 34], fF: [36, 0], fB: [-96, -56], glow: 1 },
}));

Object.assign(MOVES.monk, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Passo Plano', s: 6, a: 3, r: 15,
    anim: [[0, 'grvStep'], [2, { p: 'grvStepW', hF: [24, 18], hB: [8, 24], gh: 0.2 }, 'o'], [6, { p: 'grvStep2', gh: 0.5 }, 'snap'], [9, 'grvStep2'], [16, { p: 'grvStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: GRV_ELB, pad: 22, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm' }],
    ev: [[2, 'grvStepFx'], [6, 'grvPalmFx']],
  },
  // avanço de pés planos: palmas alternadas sem subir nem descer; a câmera inclina 2° a cada passo; a palma dupla
  // final joga na parede
  LCF: {
    name: 'Avanço de Pés Planos', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'grvStep2'], [1, { p: 'grvFlatW', gh: 0.2 }, 'o'], [3, { p: 'grvFlatA', gh: 0.5 }, 'snap'], [6, 'grvFlatW', 'o'], [8, { p: 'grvFlatB', gh: 0.5 }, 'snap'],
      [11, 'grvFlatW', 'o'], [13, { p: 'grvFlatA', gh: 0.5 }, 'snap'], [16, 'grvFlatW', 'o'], [18, { p: 'grvFlatB', gh: 0.5 }, 'snap'],
      [21, { p: 'grvTwinW', gh: 0.4 }, 'o'], [24, { p: 'grvTwinFinal', gh: 1 }, 'snap'], [30, { p: 'grvTwinFinal', gh: 0.4 }], [38, { p: 'grvTwinEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -170, 150, 170], dmg: 16, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 8, n: 2, box: [0, -170, 150, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 13, n: 2, box: [0, -170, 150, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 18, n: 2, box: [0, -170, 150, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 24, n: 4, box: [-10, -180, 200, 180], dmg: 54, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 2, grv: 26 },
    ],
    noPush: [4, 26],
    ev: [[3, 'grvTiltCam', { n: 1 }], [8, 'grvTiltCam', { n: 2 }], [13, 'grvTiltCam', { n: 3 }], [18, 'grvTiltCam', { n: 3 }], [24, 'grvTwinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 520);
      if (!grvCanHold(F, O)) return;
      if (f >= 4 && f <= 22) { grvShove(F, O, 4); grvPin(M, F, O, f, 4, 22, 'hitMid'); chaseTo(F, O, 72, 400); }
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Outra Mão no Joelho', s: 6, a: 3, r: 15,
    anim: [[0, 'grvKneeTap'], [3, { p: 'grvKneeTapW', gh: 0.2 }, 'o'], [6, { p: 'grvKneeTap2', gh: 0.5 }, 'snap'], [9, 'grvKneeTap2'], [16, { p: 'grvKneeTapW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: GRV_ELB, pad: 22, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 5, h: 'low', fx: 'grvPalm', sfx: 'grvPalm' }],
    ev: [[6, 'grvPalmFx']],
  },
  // tirar o centro: as palmas travam o quadril, ergue dois dedos, gira 90° e larga — ele cai de lado pelo próprio peso
  LCD: {
    name: 'Tirar o Centro', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'grvKneeTap2'], [1, { p: 'grvLock', gh: 0.2 }, 'o'], [3, { p: 'grvLock', gh: 0.5 }, 'snap'], [6, 'grvLock'], [8, { p: 'grvHeft', gh: 0.4 }, 'o'], [12, { p: 'grvHeft', hip: [10, -72] }, 'sine'],
      [16, { p: 'grvTwist', gh: 0.6 }, 'io'], [18, { p: 'grvTwist', gh: 0.8 }, 'snap'], [21, { p: 'grvHeft', gh: 0.3 }, 'o'], [23, { p: 'grvDrop', gh: 1, sq: 0.9 }, 'snap'],
      [28, { p: 'grvDrop', sq: 1 }, 'o'], [36, { p: 'grvRoot', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -170, 145, 170], dmg: 22, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 8, n: 2, box: [-20, -200, 180, 200], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'grvBead', sfx: 'grvBead', grvNoTombo: true },
      { f: 18, n: 2, box: [-20, -200, 180, 200], dmg: 20, stun: 32, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'grvBead', sfx: 'grvTilt', grvNoTombo: true },
      { f: 23, n: 3, box: [-20, -200, 180, 200], dmg: 60, stun: 36, bstun: 16, kb: [80, 0], akb: [80, 640], gb: true, stop: 10, h: 'mid', fx: 'grvStomp', sfx: 'grvTopBack', big: 2, grv: 26 },
    ],
    noPush: [4, 24],
    ev: [[3, 'grvLockFx'], [8, 'grvBeadFx'], [18, 'grvTwistFx'], [23, 'grvDropFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (!grvCanHold(F, O)) return;
      // as palmas travam o quadril dele a ~86 (o corpo dele fica diante das mãos, fora do tronco do monge); deitado de
      // lado ele ocupa mais chão, por isso vai a 112
      if (f >= 4 && f <= 7) { grvPin(M, F, O, f, 4, 7, 'hitMid'); grvSpace(F, O, 86, 0.5); }
      if (f >= 8 && f <= 15) grvHoldAt(O, F.x + F.face * 86, -10 - Math.min(1, (f - 7) / 4) * 8, 0.6, 'hitMid');
      if (f >= 16 && f <= 22) grvHoldAt(O, F.x + F.face * lerp(86, 112, Math.min(1, (f - 15) / 3)), -22, 0.6, 'grvSideFall');
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Palma que Sobe Junto', s: 5, a: 5, r: 16, landEnds: true, landLag: 6,
    anim: [[0, 'grvRoof'], [2, { p: 'grvRoofW', gh: 0.2 }, 'o'], [5, { p: 'grvRoof2', gh: 0.6 }, 'snap'], [10, 'grvRoof2'], [16, { p: 'grvFall', gh: 0 }, 'o'], [26, 'grvFall', 'sine']],
    impulse: [[4, -760, 40]],
    hits: [{ f: 5, n: 5, seg: GRV_ELB, pad: 24, dmg: 30, stun: 26, kb: [40, -620], akb: [40, -660], stop: 5, h: 'high', fx: 'grvLift', sfx: 'grvPalm' }],
    script(M, F, O, f) { if (f === 4 && O.y < -40) leapAfter(F, O, -760, 160); },
    ev: [[2, 'grvSinkFx'], [5, 'grvPalmFx']],
    cancel: ['LC', 'LCU', 'X'], cw: [6, 20],
  },
  // saco de arroz: lança, sobe atrás, põe o rival no ombro no ápice e descem juntos; ele desaba do ombro no chão
  LCU: {
    name: 'Saco de Arroz', s: 3, a: 25, r: 22, multi: true,
    anim: [
      [0, 'grvRoof2'], [1, { p: 'grvLiftW', gh: 0.2 }, 'o'], [3, { p: 'grvChin', gh: 0.6 }, 'snap'], [6, { p: 'grvClimb', gh: 0.5 }, 'o'], [12, { p: 'grvShoulderSack', gh: 0.8 }, 'snap'],
      [18, { p: 'grvShoulderSack', gh: 0.4 }, 'sine'], [23, { p: 'grvSackLand', sq: 0.84, gh: 0.6 }, 'snap'], [25, { p: 'grvSackThrow', sq: 1, gh: 1 }, 'snap'],
      [32, { p: 'grvSackThrow', gh: 0.4 }], [40, { p: 'grvRoot', gh: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 150, 200], dmg: 26, stun: 34, kb: [20, -800], akb: [20, -800], stop: 4, h: 'mid', fx: 'grvLift', sfx: 'grvPalm', grvNoTombo: true },
      { f: 12, n: 2, box: [-60, -330, 200, 330], dmg: 20, stun: 34, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'grvBead', sfx: 'grvThrow', grvNoTombo: true },
      { f: 25, n: 4, box: [-80, -300, 220, 300], dmg: 72, stun: 36, kb: [160, 900], akb: [160, 1000], gb: true, stop: 10, h: 'high', fx: 'grvStomp', sfx: 'grvTopBack', big: 2, grv: 26 },
    ],
    ev: [[3, 'grvLiftFx'], [12, 'grvSackFx'], [23, 'grvSackLandFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (!grvCanHold(F, O)) { if (f >= 14 && F.y < 0) grvVert(F, f, 14, 23, 0, 'i2', 'd'); return; }
      grvVert(F, f, 4, 11, -230, 'o', 'u');
      if (f >= 4 && f <= 11) grvHoldAt(O, F.x + F.face * 52, F.y - 150, 0.6, 'airHit');
      if (f >= 12 && f <= 13) grvGoTo(F, F.x, F.y);
      grvVert(F, f, 14, 23, 0, 'i2', 'd');
      // no ombro: a raiz do rival sobe acima da cabeça do monge e a pose dobrada (grvSacked) pendura o tronco dele
      // pelas costas do monge; nada do rival fica no meio do tronco dele
      if (f >= 12 && f <= 24) grvHoldAt(O, F.x - F.face * 6, F.y - GRV_SACK_Y, 0.8, 'grvSacked');
      if (f >= 24 && f <= 26) grvGoTo(F, F.x, 0);
    },
    cancel: ['X'], cw: [29, 46],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Manga que Enrola', s: 7, a: 4, r: 17,
    anim: [[0, 'grvSleeveBack'], [3, { p: 'grvSleeveW', gh: 0.2 }, 'o'], [7, { p: 'grvWind', gh: 0.5 }, 'snap'], [11, 'grvWind'], [18, { p: 'grvSleeveBack', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [7, 120], [9, 0]],
    hits: [{ f: 7, n: 4, seg: [GRV_PALM, GRV_ELB], pad: 24, dmg: 30, stun: 24, bstun: 14, kb: [0, 0], pullTo: 70, stop: 5, h: 'mid', fx: 'grvPalm', sfx: 'grvCord' }],
    ev: [[7, 'grvSleeveFx']],
  },
  // volta do daruma: deita para trás até 60° sem tirar os calcanhares, passa por baixo do braço do rival e volta à
  // vertical batendo as costas nas dele; a palma dupla manda embora do lado novo
  LCB: {
    name: 'Volta do Daruma', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'grvWind'], [1, { p: 'grvPalmW', gh: 0.2 }, 'o'], [3, { p: 'grvPalm', gh: 0.5 }, 'snap'], [6, { p: 'grvTip', gh: 0.4 }, 'o'], [10, { p: 'grvTipPass', gh: 0.8 }, 'sine'],
      [13, { p: 'grvTipPass', gh: 0.8 }], [17, { p: 'grvBackBump', gh: 1 }, 'snap'], [21, { p: 'grvRoot', gh: 0.4 }, 'o'], [24, { p: 'grvTwinW', gh: 0.4 }, 'o'],
      [26, { p: 'grvTwinFinal', gh: 1 }, 'snap'], [32, { p: 'grvTwinFinal', gh: 0.4 }], [40, { p: 'grvTwinEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -170, 145, 170], dmg: 22, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 12, n: 2, box: [-90, -200, 240, 200], dmg: 18, stun: 34, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'grvBead', sfx: 'grvRock', grvNoTombo: true },
      { f: 17, n: 2, box: [-90, -200, 240, 200], dmg: 20, stun: 34, bstun: 9, kb: [-160, 0], akb: [-120, -10], stop: 5, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', grvNoTombo: true },
      { f: 26, n: 4, box: [-10, -180, 200, 180], dmg: 62, stun: 36, bstun: 16, kb: [920, -300], akb: [920, -320], wb: true, stop: 10, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 2, grv: 26 },
    ],
    noPush: [4, 26],
    ev: [[3, 'grvPalmFx'], [6, 'grvRockFx'], [12, 'grvTipFx'], [17, 'grvKaoFx'], [26, 'grvTwinFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 520);
      if (!grvCanHold(F, O)) return;
      if (f >= 4 && f <= 11) grvPin(M, F, O, f, 4, 11, 'hitMid');
      // passa por baixo do braço: o monge vai para o outro lado (na parede, fica do lado de cá)
      if (f === 12) { F.vx = 0; crossUp(M, F, O, 64, 'grvCross'); }
      if (f >= 12 && f <= 25) { grvPin(M, F, O, f, 12, 25, 'hitMid'); if (f >= 18) chaseTo(F, O, 72, 260); }
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= chute parado =================
  K2: {
    name: 'Base Outra Vez', s: 6, a: 4, r: 15,
    anim: [[0, 'grvShin'], [3, { p: 'grvShinW', gh: 0.2 }, 'o'], [6, { p: 'grvShin2', gh: 0.5 }, 'snap'], [10, 'grvShin2'], [16, { p: 'grvShinEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 60], [9, 0]],
    hits: [{ f: 6, n: 4, seg: GRV_HEEL_HIP, pad: 24, dmg: 40, stun: 22, bstun: 13, kb: [240, 0], stop: 6, h: 'mid', fx: 'grvShin', sfx: 'grvPalm' }],
    ev: [[6, 'grvKickArc']],
  },
  // pé que não sai: cinco chutes sem o pé de apoio sair do lugar, cada um mais alto; o último sobe reto
  KC: {
    name: 'Pé que Não Sai', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'grvShin2'], [1, { p: 'grvPivotW', gh: 0.2 }, 'o'], [3, { p: 'grvPivot1', gh: 0.5 }, 'snap'], [6, 'grvPivotW', 'o'], [8, { p: 'grvPivot2', gh: 0.5 }, 'snap'],
      [11, 'grvPivotW', 'o'], [13, { p: 'grvPivot3', gh: 0.6 }, 'snap'], [16, 'grvPivotW', 'o'], [18, { p: 'grvPivot4', gh: 0.7 }, 'snap'],
      [21, { p: 'grvPivotW', hip: [-10, -72], gh: 0.4 }, 'o'], [24, { p: 'grvPivotUp', gh: 1 }, 'snap'], [30, { p: 'grvPivotUp', gh: 0.4 }], [38, { p: 'grvShinEnd', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -150, 150, 150], dmg: 20, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'grvShin', sfx: 'grvPalm', grvNoTombo: true },
      { f: 8, n: 2, box: [0, -170, 150, 170], dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'grvShin', sfx: 'grvPalm', grvNoTombo: true },
      { f: 13, n: 2, box: [0, -190, 150, 190], dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'grvShin', sfx: 'grvPalm', grvNoTombo: true },
      { f: 18, n: 2, box: [0, -210, 150, 210], dmg: 24, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'grvShin', sfx: 'grvHeavy', grvNoTombo: true },
      { f: 24, n: 4, box: [-10, -260, 170, 260], dmg: 50, stun: 36, bstun: 16, kb: [80, -1000], akb: [80, -1000], stop: 10, h: 'mid', fx: 'grvLift', sfx: 'grvHeavy', big: 2, grv: 26 },
    ],
    noPush: [4, 24],
    ev: [[3, 'grvKickArc'], [8, 'grvKickArc'], [13, 'grvKickArc'], [18, 'grvKickArc'], [24, 'grvPivotFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (!grvCanHold(F, O)) return;
      grvPin(M, F, O, f, 4, 22, 'hitMid');
      if (f >= 4 && f <= 22) chaseTo(F, O, 78, 200);
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= chute → =================
  KF2: {
    name: 'Duas Solas Planas', s: 6, a: 5, r: 17,
    anim: [[0, 'grvSole'], [3, { p: 'grvSoleW', gh: 0.2 }, 'o'], [6, { p: 'grvSole', gh: 0.5, hip: [10, -80] }, 'snap'], [11, { p: 'grvSole', gh: 0.2 }], [18, { p: 'grvSoleEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 5, seg: GRV_LEG_HIP, pad: 24, dmg: 42, stun: 24, bstun: 14, kb: [260, 0], stop: 6, h: 'mid', fx: 'grvShin', sfx: 'grvHeavy' }],
    ev: [[2, 'grvStepFx'], [6, 'grvSoleFx']],
  },
  // empurrar a carroça: dois chutes baixos, o ombro plantado e três saltinhos de sola, ladeira acima; coice na parede
  KCF: {
    name: 'Empurrar a Carroça', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'grvSole'], [1, { p: 'grvPivotW', gh: 0.2 }, 'o'], [3, { p: 'grvLowKick', gh: 0.5 }, 'snap'], [6, 'grvPivotW', 'o'], [8, { p: 'grvLowKick', gh: 0.5 }, 'snap'],
      [11, { p: 'grvCart', gh: 0.3 }, 'o'], [13, { p: 'grvCartHop', gh: 0.5 }, 'snap'], [15, 'grvCart', 'o'], [17, { p: 'grvCartHop', gh: 0.5 }, 'snap'], [19, 'grvCart', 'o'],
      [21, { p: 'grvCartHop', gh: 0.6 }, 'snap'], [24, { p: 'grvMuleW', turn: 0.5, gh: 0.4 }, 'i2'], [27, { p: 'grvMule', turn: 1, gh: 1, glow: 1 }, 'snap'],
      [33, { p: 'grvMule', turn: 1.1, gh: 0.4 }], [42, { p: 'grvRoot', turn: 2, gh: 0 }, 'o'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -120, 150, 120], dmg: 18, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'low', fx: 'grvShin', sfx: 'grvPalm', grvNoTombo: true },
      { f: 8, n: 2, box: [0, -120, 150, 120], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'grvShin', sfx: 'grvPalm', grvNoTombo: true },
      { f: 13, n: 2, box: [0, -180, 140, 180], dmg: 12, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvStomp', grvNoTombo: true },
      { f: 17, n: 2, box: [0, -180, 140, 180], dmg: 12, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvStomp', grvNoTombo: true },
      { f: 21, n: 2, box: [0, -180, 140, 180], dmg: 12, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvStomp', grvNoTombo: true },
      { f: 27, n: 4, box: [-10, -180, 200, 180], dmg: 62, stun: 36, bstun: 16, kb: [1000, -300], akb: [1000, -320], wb: true, stop: 10, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 2, grv: 26 },
    ],
    noPush: [4, 28],
    ev: [[3, 'grvKickArc'], [8, 'grvKickArc'], [11, 'grvCartFx'], [13, 'grvHopFx'], [17, 'grvHopFx'], [21, 'grvHopFx'], [27, 'grvKaoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (!grvCanHold(F, O)) return;
      grvPin(M, F, O, f, 4, 26, 'hitMid');
      if (f >= 4 && f <= 10) chaseTo(F, O, 76, 260);
      // cada saltinho empurra a carroça um pouco mais (o ombro colado nela)
      if (f >= 12 && f <= 23) { grvShove(F, O, (f % 4 === 1) ? 16 : 3); chaseTo(F, O, 62, 520); }
      if (f >= 24 && f <= 26) chaseTo(F, O, 74, 300);
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute ↓ =================
  // o gancho no calcanhar pega o rival antes de ele cair do Varrer a Base
  KD2: {
    name: 'Gancho no Calcanhar', s: 6, a: 5, r: 18,
    anim: [[0, 'grvSweep'], [3, { p: 'grvSweepW', gh: 0.2 }, 'o'], [6, { p: 'grvHook', gh: 0.6 }, 'snap'], [11, 'grvHook'], [19, 'grvSweepW', 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [7, 60], [9, 0]],
    hits: [{ f: 6, n: 5, box: [10, -140, 140, 140], dmg: 38, stun: 30, bstun: 13, kb: [60, -380], akb: [80, -340], stop: 6, h: 'low', fx: 'grvShin', sfx: 'grvStomp' }],
    ev: [[6, 'grvSweepFx']],
  },
  // sentar no fardo: o chute baixo põe o rival de joelho; o monge sobe na coxa dele e pisa no ombro — cara no chão
  KCD: {
    name: 'Sentar no Fardo', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'grvHook'], [1, { p: 'grvPivotW', gh: 0.2 }, 'o'], [3, { p: 'grvLowKick', gh: 0.5 }, 'snap'], [6, { p: 'grvCrouch', gh: 0.3 }, 'o'], [10, { p: 'grvMount', gh: 0.6 }, 'snap'],
      [14, { p: 'grvPerch', gh: 0.4 }, 'sine'], [18, { p: 'grvPerchStomp', gh: 0.8 }, 'snap'], [21, { p: 'grvPerch', gh: 0.4 }, 'o'], [25, { p: 'grvPerchStomp', gh: 1, sq: 0.9 }, 'snap'],
      [30, { p: 'grvFall', gh: 0.3, sq: 1 }, 'o'], [36, { p: 'grvLand', gh: 0 }, 'snap'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -120, 150, 120], dmg: 24, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'low', fx: 'grvShin', sfx: 'grvPalm', grvNoTombo: true },
      { f: 10, n: 2, box: [-60, -220, 200, 260], dmg: 22, stun: 34, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'grvBead', sfx: 'grvHeavy', grvNoTombo: true },
      { f: 18, n: 2, box: [-60, -220, 200, 260], dmg: 28, stun: 34, bstun: 9, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'grvStomp', sfx: 'grvStomp', grvNoTombo: true },
      { f: 25, n: 3, box: [-80, -220, 220, 280], dmg: 66, stun: 36, bstun: 16, kb: [40, 0], akb: [40, 1000], gb: true, stop: 10, h: 'high', fx: 'grvStomp', sfx: 'grvTopFront', big: 2, grv: 26 },
    ],
    noPush: [4, 30],
    ev: [[3, 'grvKickArc'], [10, 'grvStepFx'], [18, 'grvStompFx'], [25, 'grvStompFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 520);
      if (!grvCanHold(F, O)) { if (f >= 26 && F.y < 0) grvVert(F, f, 26, 33, 0, 'i2', 'd'); return; }
      // ele fica de joelho; o monge sobe na coxa dobrada dele e depois no ombro
      if (f >= 4 && f <= 22) { grvPin(M, F, O, f, 4, 22, 'grvKneel'); if (O.y >= -2) { O.vx = 0; } }
      if (f >= 6 && f <= 10) { if (f === 6) F.grvSx = O.x - F.face * 34; grvGoTo(F, lerp(F.x, F.grvSx, 0.5), lerp(F.y, -46, 0.5)); F.noPush = 1; }
      if (f >= 11 && f <= 17) { grvGoTo(F, lerp(F.x, O.x - F.face * 18, 0.4), lerp(F.y, -74, 0.4)); F.noPush = 1; }
      if (f >= 18 && f <= 24) { grvGoTo(F, O.x - F.face * 16, -78); F.noPush = 1; if (f >= 21) grvHoldAt(O, O.x, -26, 0.5, 'grvTopFront'); }
      if (f >= 25) grvVert(F, f, 26, 33, 0, 'i2', 'd');
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho Acima da Cabeça', s: 5, a: 6, r: 20, landEnds: true, landLag: 8,
    anim: [[0, 'grvBarrel'], [2, { p: 'grvBarrelW', gh: 0.2 }, 'o'], [5, { p: 'grvKneeHigh', gh: 0.6 }, 'snap'], [11, 'grvKneeHigh'], [18, { p: 'grvFall', gh: 0 }, 'o'], [31, 'grvFall', 'sine']],
    impulse: [[4, -820, 60]],
    hits: [{ f: 5, n: 6, seg: GRV_LEG_HIP, pad: 26, dmg: 40, stun: 30, kb: [40, -760], akb: [40, -760], stop: 6, h: 'mid', fx: 'grvLift', sfx: 'grvHeavy' }],
    script(M, F, O, f) { if (f === 4 && O.y < -40) leapAfter(F, O, -820, 180); },
    ev: [[5, 'grvLiftFx']],
    cancel: ['KC', 'KCU', 'X'], cw: [6, 22],
  },
  // erguer e largar: joelho, outro joelho; no alto segura o pé do rival e larga — três palmas para cima no corpo que cai
  // e o pisão que crava no pouso
  KCU: {
    name: 'Erguer e Largar', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'grvKneeHigh'], [1, { p: 'grvBarrelW', gh: 0.2 }, 'o'], [3, { p: 'grvKneeA', gh: 0.6 }, 'snap'], [6, { p: 'grvRise', gh: 0.3 }, 'o'], [8, { p: 'grvKneeB', gh: 0.6 }, 'snap'],
      [11, { p: 'grvHoldFoot', gh: 0.4 }, 'o'], [15, { p: 'grvHoldFoot', hd: -24 }, 'sine'], [17, { p: 'grvUpPalmA', gh: 0.6 }, 'snap'], [20, { p: 'grvUpPalmB', gh: 0.6 }, 'snap'],
      [23, { p: 'grvUpPalmA', gh: 0.6 }, 'snap'], [26, { p: 'grvStompW', gh: 0.4 }, 'o'], [27, { p: 'grvStomp', gh: 1, sq: 0.84 }, 'snap'], [32, { p: 'grvStomp', sq: 1 }, 'o'], [40, { p: 'grvRoot', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -200, 150, 200], dmg: 22, stun: 34, kb: [20, -900], akb: [20, -900], stop: 4, h: 'mid', fx: 'grvLift', sfx: 'grvHeavy', grvNoTombo: true },
      { f: 8, n: 2, box: [-40, -320, 200, 330], dmg: 18, stun: 34, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'grvShin', sfx: 'grvHeavy', grvNoTombo: true },
      { f: 17, n: 2, box: [-60, -300, 220, 330], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 20, n: 2, box: [-60, -300, 220, 330], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 23, n: 2, box: [-60, -300, 220, 330], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'grvPalm', sfx: 'grvPalm', grvNoTombo: true },
      { f: 27, n: 3, box: [-60, -200, 220, 220], dmg: 62, stun: 36, kb: [60, 0], akb: [60, 1000], gb: true, stop: 10, h: 'high', fx: 'grvStomp', sfx: 'grvStomp', big: 2, grv: 26 },
    ],
    ev: [[3, 'grvLiftFx'], [11, 'grvHoldFx'], [16, 'grvLetGoFx'], [17, 'grvPalmFx'], [20, 'grvPalmFx'], [23, 'grvPalmFx'], [27, 'grvStompFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      if (!grvCanHold(F, O)) { if (f >= 16 && F.y < 0) grvVert(F, f, 16, 26, 0, 'i2', 'd'); return; }
      grvVert(F, f, 4, 11, -260, 'o', 'u');
      if (f >= 4 && f <= 15) grvHoldAt(O, F.x + F.face * 50, F.y - 170, 0.6, 'airHit');
      if (f >= 12 && f <= 15) grvGoTo(F, F.x, F.y);
      // larga: o rival despenca rente a ele, sempre um palmo acima
      grvVert(F, f, 16, 26, 0, 'i2', 'd');
      if (f >= 16 && f <= 26) grvHoldAt(O, F.x + F.face * 46, Math.min(-24, F.y - 60 + (f - 16) * 4), 0.7, 'airHit');
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Volta do João-Bobo', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'grvMuleW', turn: 2.5 }, 'i2'], [8, { p: 'grvMule', turn: 3, gh: 0.6 }, 'snap'], [12, { p: 'grvMule', turn: 3.1, gh: 0.2 }], [20, { p: 'grvRoot', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [GRV_LEG, GRV_HEEL], pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 6, h: 'mid', fx: 'grvShin', sfx: 'grvRock' }],
    ev: [[3, 'grvRockFx'], [8, 'grvKickArc']],
  },
  // balança de dois pratos: coice, ele afunda num pisão e o rival sobe do outro lado e passa por cima dele pelo próprio
  // impulso; ao cair atrás, o coice de volta
  KCB: {
    name: 'Balança de Dois Pratos', s: 3, a: 28, r: 24, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'grvMuleW', turn: 0.5, gh: 0.2 }, 'i2'], [3, { p: 'grvMule', turn: 1, gh: 0.6 }, 'snap'], [6, { p: 'grvRoot', turn: 2, gh: 0.2 }, 'o'],
      [8, { p: 'grvStompW', turn: 2, gh: 0.3 }, 'o'], [10, { p: 'grvPlate', turn: 2, gh: 0.8, sq: 0.86 }, 'snap'], [14, { p: 'grvPlate', turn: 2, sq: 1 }, 'o'],
      [22, { p: 'grvPlate', turn: 2, hd: -18 }, 'sine'], [26, { p: 'grvMuleW', turn: 2, gh: 0.4 }, 'o'], [29, { p: 'grvBackKick', turn: 2, gh: 1 }, 'snap'],
      [35, { p: 'grvBackKick', turn: 2, gh: 0.4 }], [44, { p: 'grvRoot', turn: 2, gh: 0 }, 'o'], [55, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -170, 150, 170], dmg: 26, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'grvShin', sfx: 'grvHeavy', grvNoTombo: true },
      { f: 10, n: 2, box: [-60, -200, 220, 200], dmg: 30, stun: 36, bstun: 9, kb: [-420, -900], akb: [-420, -900], stop: 6, h: 'mid', fx: 'grvStomp', sfx: 'grvStomp', grvNoTombo: true },
      { f: 29, n: 4, box: [-210, -200, 210, 200], dmg: 74, stun: 36, bstun: 16, kb: [1000, -300], akb: [1000, -320], wb: true, stop: 10, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 2, grv: 26 },
    ],
    noPush: [4, 30],
    ev: [[3, 'grvKickArc'], [10, 'grvStompFx'], [12, 'grvPlateFx'], [29, 'grvKaoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (!grvCanHold(F, O)) return;
      if (f >= 4 && f <= 9) { grvPin(M, F, O, f, 4, 9, 'hitMid'); chaseTo(F, O, 78, 200); }
      // o prato do outro lado sobe: o rival passa por cima dele, em arco, e desce atrás (o monge não se move)
      if (f >= 11 && f <= 26) { F.vx = 0; grvArcHold(F, O, f, 11, 26, Math.max(70, Math.abs(O.x - F.x)), 210, f < 19 ? 'airHit' : 'grvTopBack'); }
      // segura atrás até o coice (f29); dali em diante o rival voa livre para a parede
      if (f >= 27 && f <= 28) grvHoldAt(O, F.x - F.face * 78, -24, 0.6, 'airHit');
    },
    cancel: ['X'], cw: [34, 52],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o monge entra no elenco compilado (buildRoster)
CHAR_DEFS.monk = GRV_DEF;
