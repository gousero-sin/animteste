// Rōnin da Lâmina Guiada — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é
// uma frase de cortes cujo arco desenha o fim: o Ímpeto que ela deixa decide para onde o rival vai (partindo do
// Silêncio, os vetores da ficha; com embalo anterior, o mesmo combo termina diferente). No fim, o cadastro em CHAR_DEFS.
// Leve: → Arauto (quatro cortes adiante, em procissão: parede) · ↓ Fio sob o Chão (a lâmina corre por baixo do piso, sai
// sob o rival e desce duas vezes: derruba e quica) · ↑ Escada de Lâmina (ele sobe pisando na lâmina, ela trava no alto e
// despenca com ele) · ← Volta pela Sombra (puxa duas vezes, ele passa por baixo do braço do rival e corta para fora).
// Chute: parado Bainha e Contrabainha (cinco chutes e a lâmina em sanduíche: os cortes se anulam) · → Aríete (a bainha
// vazia arremessada e a lâmina atrás: parede) · ↓ Estaca (a lâmina de pé atravessa duas vezes: quica) · ↑ Órbita (a
// lâmina dá a volta inteira no rival: ele fica pendurado) · ← Cordão (o sageo laça o rival por cima do ombro).
'use strict';

// corre rente ao chão até `gap` do outro lado do rival (atravessa por baixo do braço dele)
function rlnThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.rlnThF !== f - 1 && F.rlnThF !== f);
  F.rlnThF = f;
  if (fresh) { const side = sgn(O.x - F.x) || F.face, lim = rlnLim(); F.rlnPx0 = F.x; F.rlnPx1 = clamp(O.x + side * gap, -lim, lim); }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  rlnGoTo(F, lerp(F.rlnPx0, F.rlnPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
}
// sobe (ou desce) com o rival à frente: o Rōnin vai da altura em que está até y1, o rival fica a dx à frente
function rlnCarry(F, O, f, f0, f1, y1, dx, dy, ease) {
  if (f < f0 || f > f1) return;
  if (f === f0 || (F.rlnCf !== f - 1 && F.rlnCf !== f)) { F.rlnCy0 = F.y; F.rlnCx0 = F.x; }
  F.rlnCf = f;
  const u = (Ease[ease || 'o'])((f - f0 + 1) / (f1 - f0 + 1));
  rlnGoTo(F, F.rlnCx0, lerp(F.rlnCy0, y1, u));
  rlnHold(O, F.x + F.face * dx, F.y + dy, 0.6, 'rlnLevado');
}

// ---------- cortes dos combos (centro e ângulo da lâmina no começo e no fim de cada acerto) ----------
const RLN_C = {
  LF2: rlnCut(184, 0, 70, -96, -100, -134),
  LD2: rlnCut(206, 20, 32, 10, 12, -38),
  LU2: rlnCut(150, -80, 50, -20, -36, -84, { air: true }),
  LB2: rlnCut(200, 180, 50, -80, -96, -126),
  LCF: [rlnCut(190, 0, 40, -88, -84, -118), rlnCut(200, 0, 40, -92, -96, -138), rlnCut(210, 0, 40, -86, -82, -120), rlnCut(220, 0, 48, -94, -98, -132)],
  LCD: [rlnCut(196, 60, 40, 30, 34, -164), rlnCut(190, 90, 40, 20, 24, -150), rlnCut(196, 90, 56, 16, 20, -122)],
  LCB: [rlnCut(190, 180, 40, -96, -90, -124), rlnCut(196, 180, 40, -84, -92, -136), rlnCut(196, 0, 40, -88, -84, -126), rlnCut(206, 0, 40, -94, -98, -136), rlnCut(214, 0, 48, -86, -82, -126)],
  KC: [rlnCut(172, 0, 40, -90, -86, -124), rlnCut(172, 180, 40, -90, -94, -128)],
  KCF: [rlnCut(196, 0, 40, -88, -84, -122), rlnCut(206, 0, 40, -94, -98, -134), rlnCut(220, 0, 48, -86, -82, -124)],
  KCD: [rlnCut(116, 90, 50, 90, 90, -196), rlnCut(116, 90, 60, 90, 90, -164)],
};
// as cinco passagens da Órbita em volta do rival (que fica a 84 à frente, com os pés a 150 de altura): frente, baixo, trás, cima, baixo
const RLN_ORB = [
  { A: [62, -236, -90], Z: [98, -236, -90] }, { A: [84, -164, 180], Z: [84, -200, 180] }, { A: [112, -240, -88], Z: [72, -240, -88] },
  { A: [84, -322, 0], Z: [84, -284, 0] }, { A: [84, -170, 178], Z: [84, -222, 178] },
];
// a Escada: a lâmina deitada sob os pés dele (sobe e desce em relação ao corpo enquanto o roteiro o carrega)
const RLN_STAIR = [
  { A: [84, -84, -4], Z: [84, -112, -4] }, { A: [70, -22, -2], Z: [70, -46, -2] }, { A: [76, -44, 6], Z: [76, -14, 6] },
  { A: [78, -40, 4], Z: [78, -8, 4] }, { A: [84, -118, 30], Z: [102, -84, 30] },
];
const rlnAZ = (o, prefix, body, c) => { o[prefix + 'A'] = Object.assign({}, body, { bl: c.A }); o[prefix + 'Z'] = Object.assign({}, body, { bl: c.Z }); return o; };

Object.assign(RLN_DEF.poses, rlnPoses(Object.assign(
  rlnCutPoses('rlnLF2', rlnBody({ hip: [10, -82], ln: 8, hd: -2, fF: [36, 0], fB: [-28, -4] }), RLN_C.LF2),
  rlnCutPoses('rlnLD2', rlnBody({ hip: [4, -66], ln: 20, hd: 10, fF: [36, 0], fB: [-32, 0] }), RLN_C.LD2),
  rlnCutPoses('rlnLU2', { hip: [0, -90], ln: -6, hd: -10, hB: [16, 30], fF: [22, -44], fB: [-6, -26] }, RLN_C.LU2),
  rlnCutPoses('rlnLB2', rlnBody({ hip: [-8, -84], ln: -6, hd: 4 }), RLN_C.LB2),
  // arauto: o passo de procissão (os pés alternam, o tronco reto)
  ...RLN_C.LCF.map((c, i) => rlnCutPoses('rlnLCF' + i, rlnBody({ hip: [6, -84], ln: 4, hd: 2, fF: i % 2 ? [20, 0] : [38, 0], fB: i % 2 ? [-36, 0] : [-18, 0] }), c)),
  // fio sob o chão: ele se agacha (a lâmina corre por baixo do piso)
  ...RLN_C.LCD.map((c, i) => rlnCutPoses('rlnLCD' + i, rlnBody({ hip: [-4, -58 + i * 2], ln: 18, hd: 12, fF: [34, 0], fB: [-32, 0] }), c)),
  ...RLN_C.LCB.map((c, i) => rlnCutPoses('rlnLCB' + i, rlnBody({ hip: [i < 2 ? -8 : 6, -82], ln: i < 2 ? -6 : 6, hd: i < 2 ? 4 : -2, fF: [30, 0], fB: [-28, 0] }), c)),
  rlnCutPoses('rlnKC0', rlnBody({ hip: [0, -84], ln: -8, hd: 4, fF: [70, -66], fB: [-18, 0] }), RLN_C.KC[0]),
  rlnCutPoses('rlnKC1', rlnBody({ hip: [0, -84], ln: -8, hd: 4, fF: [16, 0], fB: [70, -64] }), RLN_C.KC[1]),
  ...RLN_C.KCF.map((c, i) => rlnCutPoses('rlnKCF' + i, rlnBody({ hip: [8, -82], ln: 8, hd: 0, fF: [34, 0], fB: [-30, -2] }), c)),
  ...RLN_C.KCD.map((c, i) => rlnCutPoses('rlnKCD' + i, rlnBody({ hip: [-6, -80], ln: 2, hd: 12, fF: [26, 0], fB: [-30, 0] }), c)),
  RLN_ORB.reduce((o, c, i) => rlnAZ(o, 'rlnOrb' + i, rlnBody({ hip: [-6, -85], ln: -4, hd: -16, hF: [14, 42], fF: [20, 0], fB: [-20, 0] }), c), {}),
  RLN_STAIR.reduce((o, c, i) => rlnAZ(o, 'rlnStair' + i, { hip: [0, -86], ln: i < 2 ? -4 : 8, hd: i < 2 ? -10 : 10, hB: [16, 36], fF: [22, -2], fB: [-20, -2] }, c), {}),
  {
    // etapas 2 de chute
    rlnKick2: { hip: [12, -84], ln: -14, hd: 6, hF: [12, 34], hB: [20, 30], fF: [-14, 0], fB: [98, -76] },
    rlnRam2: { hip: [10, -80], ln: 12, hd: 4, hF: [14, 42], hB: [30, -6], fF: [42, 0], fB: [-30, 0], sw: 1, swa: -6 },
    rlnSweep2: { hip: [30, -44], ln: 30, hd: -4, hF: [16, 30], hB: [-20, 20], fF: [-30, 0], fB: [108, -10] },
    rlnKneeAir: { hip: [0, -92], ln: -10, hd: -8, hF: [10, 32], hB: [18, 28], fF: [36, -70], fB: [-12, -24] },
    rlnHookW: { hip: [-4, -84], ln: -2, hd: 4, hF: [14, 42], hB: [20, -30], fF: [26, 0], fB: [-24, 0], sw: 1, swa: 10 },
    rlnHook: { hip: [-10, -84], ln: -8, hd: 6, hF: [14, 42], hB: [-10, 10], fF: [24, 0], fB: [-30, 0], sw: 1, swa: 140 },
    // bainha e contrabainha: a sandália alta que manda embora
    rlnKickHi: { hip: [10, -86], ln: -24, hd: 10, hF: [8, 34], hB: [20, 28], fF: [92, -100], fB: [-16, 0] },
    // aríete: o chute que avança e a mão que arremessa a bainha vazia
    rlnThrowSaya: { hip: [4, -84], ln: 6, hd: 0, hF: [14, 42], hB: [50, -16], fF: [32, 0], fB: [-28, 0], glow: 0.6 },
    // estaca: pisa a borda do hakama
    rlnTread: { hip: [-6, -82], ln: 2, hd: 14, hF: [14, 42], hB: [18, 40], fF: [30, -16], fB: [-28, 0] },
    // cordão: a mão de trás puxa o sageo por cima do ombro
    rlnLasso: { hip: [-6, -84], ln: -10, hd: -8, hF: [14, 42], hB: [-18, -50], fF: [24, 0], fB: [-30, 0], glow: 0.5 },
    rlnLassoPull: { hip: [6, -78], ln: 22, hd: 8, hF: [14, 42], hB: [-36, 4], fF: [36, 0], fB: [-34, 0], glow: 0.6 },
  },
)));

Object.assign(MOVES.ronin, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Fio', s: 7, a: 3, r: 16, rlnBlade: true,
    anim: [[0, 'rlnLFF'], [3, 'rlnLF2W', 'o'], [7, 'rlnLF2A', 'snap'], [9, 'rlnLF2Z', 'l'], [14, 'rlnLF2F', 'o'], [26, 'rlnReady', 'sine']],
    // o segundo fio passa mais perto: ele recua meio passo e a lâmina varre da altura do rival para fora
    vel: [[0, 0], [2, -160], [7, 0]],
    hits: [{ f: 7, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 34, stun: 21, bstun: 12, kb: [100, 0], stop: 5, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 }],
  },
  // arauto: passo de procissão; a lâmina corta à frente quatro vezes, sempre um passo adiante (latão a partir do 3º)
  LCF: {
    name: 'Arauto', s: 3, a: 25, r: 24, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnLF2F'], [1, 'rlnLCF0W', 'o'], [3, 'rlnLCF0A', 'snap'], [4, 'rlnLCF0Z', 'l'], [7, 'rlnLCF1W', 'o'], [9, 'rlnLCF1A', 'snap'], [10, 'rlnLCF1Z', 'l'],
      [13, 'rlnLCF2W', 'o'], [15, { p: 'rlnLCF2A', glow: 0.6 }, 'snap'], [16, 'rlnLCF2Z', 'l'], [19, 'rlnLCF3W', 'o'], [22, { p: 'rlnLCF3A', glow: 1 }, 'snap'], [24, 'rlnLCF3Z', 'l'],
      [30, 'rlnLCF3F', 'o'], [40, 'rlnZanshin', 'sine'], [52, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 30, stun: 28, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFluxo', rlnArc: 0 },
      { f: 9, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 32, stun: 28, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFluxo', rlnArc: 0 },
      { f: 15, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 34, stun: 28, bstun: 10, kb: [20, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFluxo', rlnArc: 0 },
      { f: 22, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 48, stun: 36, bstun: 16, kb: [120, 0], akb: [120, -200], stop: 10, h: 'mid', fx: 'rlnFinish', sfx: 'rlnFluxo', big: 2, rlnArc: 0 },
    ],
    noPush: [4, 24],
    ev: [[1, 'rlnProcessionFx'], [3, 'rlnStepFx'], [9, 'rlnStepFx'], [15, 'rlnStepFx'], [22, 'rlnStepFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 150, 520);
      if (!rlnCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { rlnShove(F, O, 2.6); rlnPin(M, F, O, f, 4, 21, 'hitMid'); chaseTo(F, O, 150, 260); }
      if (f >= 22) F.vx = 0;
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Fio nas Canelas', s: 6, a: 3, r: 16, rlnBlade: true,
    anim: [[0, 'rlnLDF'], [3, 'rlnLD2W', 'o'], [6, 'rlnLD2A', 'snap'], [8, 'rlnLD2Z', 'l'], [13, 'rlnLD2F', 'o'], [25, 'rlnReady', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 32, stun: 21, bstun: 11, kb: [80, 0], stop: 4, h: 'low', fx: 'rlnLow', sfx: 'rlnFio', rlnArc: 20 }],
    ev: [[6, 'rlnFloorLineFx']],
  },
  // fio sob o chão: a lâmina entra no chão (só uma linha de luz corre no piso), sai sob o rival e desce duas vezes
  LCD: {
    name: 'Fio sob o Chão', s: 3, a: 22, r: 26, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnLD2F'], [2, { p: 'rlnLCD0W', spear: 0, hF: [30, 30] }, 'o'], [6, { p: 'rlnLCD0W', spear: 1 }, 'snap'], [8, 'rlnLCD0A', 'snap'], [9, 'rlnLCD0Z', 'l'],
      [12, 'rlnLCD1W', 'o'], [15, 'rlnLCD1A', 'snap'], [16, 'rlnLCD1Z', 'l'], [19, 'rlnLCD2W', 'o'], [22, { p: 'rlnLCD2A', glow: 1 }, 'snap'], [24, 'rlnLCD2Z', 'l'],
      [30, 'rlnLCD2F', 'o'], [40, 'rlnCrouch', 'sine'], [51, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 8, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 36, stun: 30, bstun: 10, kb: [20, 0], akb: [20, -60], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 60 },
      { f: 15, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 40, stun: 30, bstun: 10, kb: [10, 0], akb: [10, -60], stop: 4, h: 'high', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 90 },
      { f: 22, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 60, stun: 36, bstun: 16, kb: [60, 0], akb: [60, 300], stop: 10, h: 'high', fx: 'rlnFinish', sfx: 'rlnIai', big: 2, rlnArc: 90 },
    ],
    noPush: [2, 26],
    ev: [[2, 'rlnUnderFx'], [6, 'rlnEmergeFx'], [22, 'rlnStakeFx']],
    script(M, F, O, f) {
      if (f <= 7 && !(F.hitMask & 1)) chaseTo(F, O, 120, 420);
      if (!rlnCanHold(F, O)) return;
      rlnPin(M, F, O, f, 9, 21, 'hitLow');
      if (f >= 9 && f <= 21) chaseTo(F, O, 120, 160);
    },
    cancel: ['X'], cw: [30, 48],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Fio que Persegue', s: 7, a: 4, r: 19, landEnds: true, landLag: 6, rlnBlade: true,
    anim: [[0, 'rlnLUF'], [2, 'rlnCrouch', 'o'], [4, 'rlnLU2W', 'o'], [7, 'rlnLU2A', 'snap'], [10, 'rlnLU2Z', 'l'], [16, 'rlnLU2F', 'o'], [30, 'rlnFall', 'sine']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -820, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 70, 480);
    },
    hits: [{ f: 7, n: 4, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 32, stun: 26, bstun: 12, kb: [60, -640], akb: [50, -640], stop: 4, h: 'mid', fx: 'rlnRise', sfx: 'rlnFio', rlnArc: -80 }],
    ev: [[3, 'rlnFloorFx']],
  },
  // escada de lâmina: a lâmina sobe deitada, ele pisa nela e sobe junto; no alto ela trava e despenca com ele
  LCU: {
    name: 'Escada de Lâmina', s: 3, a: 30, r: 22, multi: true, landEnds: true, landLag: 10, rlnBlade: true,
    anim: [
      [0, 'rlnLU2F'], [1, { p: 'rlnStair0A', glow: 0.3 }, 'o'], [3, 'rlnStair0A', 'snap'], [4, 'rlnStair0Z', 'l'], [6, 'rlnStair1A', 'o'], [8, 'rlnStair1A', 'snap'], [9, 'rlnStair1Z', 'l'],
      [14, { p: 'rlnStair1Z', glow: 0.8 }, 'sine'], [16, { p: 'rlnStair2A', glow: 1 }, 'snap'], [18, 'rlnStair2A', 'snap'], [19, 'rlnStair2Z', 'l'], [21, 'rlnStair3A', 'o'], [23, 'rlnStair3A', 'snap'], [24, 'rlnStair3Z', 'l'],
      [28, 'rlnStair4A', 'o'], [30, { p: 'rlnStair4A', glow: 1 }, 'snap'], [32, 'rlnStair4Z', 'l'], [40, 'rlnFall', 'o'], [55, 'rlnFall'],
    ],
    hits: [
      { f: 3, n: 2, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 26, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'rlnRise', sfx: 'rlnFio', rlnArc: -90 },
      { f: 8, n: 2, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 26, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'rlnRise', sfx: 'rlnFio', rlnArc: -90 },
      { f: 18, n: 2, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 28, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnFreio', rlnArc: 90 },
      { f: 23, n: 2, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 30, stun: 30, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 90 },
      { f: 30, n: 3, seg: RLN_SEG, pad: RLN_PAD + 6, dmg: 40, stun: 36, kb: [60, 120], akb: [60, 120], stop: 10, h: 'high', fx: 'rlnFinish', sfx: 'rlnIai', big: 2, rlnArc: 60 },
    ],
    ev: [[3, 'rlnStairFx'], [16, 'rlnLockFx'], [30, 'rlnStakeFx']],
    script(M, F, O, f) {
      if (f <= 3 && !(F.hitMask & 1)) { chaseTo(F, O, 76, 480); if (O.y < F.y - 40) rlnGoTo(F, F.x + F.vx * DT, lerp(F.y, O.y + 30, 0.5)); }
      if (!rlnCanHold(F, O)) return;
      if (f === 4 || (f > 4 && F.rlnTopY === undefined)) F.rlnTopY = Math.min(F.y - 240, -260);
      rlnCarry(F, O, f, 4, 14, F.rlnTopY, 78, -6, 'o');
      if (f >= 15 && f <= 17) { rlnGoTo(F, F.x, F.rlnTopY); rlnHold(O, F.x + F.face * 78, F.y - 6, 0.5, 'rlnLevado'); }
      if (f >= 18 && f <= 29) {
        const u = Ease.i2((f - 17) / 12);
        rlnGoTo(F, F.x + F.face * 2, lerp(F.rlnTopY, -24, u));
        rlnHold(O, F.x + F.face * 82, Math.min(-2, F.y - 6), 0.5, 'airHit');
      }
      if (f === 31) F.rlnTopY = undefined;
    },
    cancel: ['X'], cw: [34, 50],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Fio que Recolhe', s: 8, a: 4, r: 17, rlnBlade: true,
    anim: [[0, 'rlnLBF'], [4, 'rlnLB2W', 'o'], [8, 'rlnLB2A', 'snap'], [11, 'rlnLB2Z', 'l'], [16, 'rlnLB2F', 'o'], [29, 'rlnReady', 'sine']],
    hits: [{ f: 8, n: 4, seg: RLN_SEG, pad: RLN_PAD, dmg: 34, stun: 26, bstun: 12, kb: [-100, 0], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', rlnArc: 180 }],
  },
  // volta pela sombra: a lâmina dá a volta e o puxa duas vezes; ele passa por baixo do braço do rival e corta para fora
  LCB: {
    name: 'Volta pela Sombra', s: 3, a: 30, r: 24, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnLB2F'], [1, 'rlnLCB0W', 'o'], [3, 'rlnLCB0A', 'snap'], [4, 'rlnLCB0Z', 'l'], [7, 'rlnLCB1W', 'o'], [9, 'rlnLCB1A', 'snap'], [10, 'rlnLCB1Z', 'l'],
      [12, { p: 'rlnDash', spear: 0, hd: 10 }, 'o'], [15, { p: 'rlnCrouch', hip: [4, -62] }, 'sine'], [17, 'rlnLCB2W', 'o'], [19, 'rlnLCB2A', 'snap'], [20, 'rlnLCB2Z', 'l'],
      [22, 'rlnLCB3W', 'o'], [24, 'rlnLCB3A', 'snap'], [25, 'rlnLCB3Z', 'l'], [28, 'rlnLCB4W', 'o'], [30, { p: 'rlnLCB4A', glow: 1 }, 'snap'], [32, 'rlnLCB4Z', 'l'],
      [38, 'rlnLCB4F', 'o'], [46, 'rlnZanshin', 'sine'], [57, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 26, stun: 30, bstun: 10, kb: [-20, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', rlnArc: 180 },
      { f: 9, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 28, stun: 30, bstun: 10, kb: [-20, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', rlnArc: 180 },
      { f: 19, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 30, stun: 30, bstun: 10, kb: [10, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFreio', rlnArc: 0 },
      { f: 24, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 32, stun: 30, bstun: 10, kb: [10, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 },
      { f: 30, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 44, stun: 36, bstun: 16, kb: [200, 0], akb: [200, -260], stop: 10, h: 'mid', fx: 'rlnFinish', sfx: 'rlnIai', big: 2, rlnArc: 0 },
    ],
    noPush: [4, 29],
    ev: [[1, 'rlnShadowFx'], [12, 'rlnUnderArmFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 130, 520);
      if (!rlnCanHold(F, O)) return;
      rlnPin(M, F, O, f, 4, 29, 'hitMid');
      if (f >= 4 && f <= 10) chaseTo(F, O, 130, 200);
      rlnThrough(M, F, O, f, 11, 16, 120);
      if (f >= 17 && f <= 18) rlnFaceO(F, O);
      if (f >= 17 && f <= 29) chaseTo(F, O, 130, 200);
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= chute parado =================
  K2: {
    name: 'Sandália de Volta', s: 7, a: 4, r: 17,
    anim: [[0, 'rlnKick'], [3, { p: 'rlnKickW', fF: [16, 0], fB: [10, -40] }, 'o'], [7, 'rlnKick2', 'snap'], [11, 'rlnKick2'], [17, 'rlnKickEnd', 'o'], [28, 'rlnReady', 'sine']],
    vel: [[0, 0], [3, 260], [8, 0]],
    hits: [{ f: 7, n: 4, seg: [['hip', 'kB', 'fB']], pad: 18, dmg: 42, stun: 22, bstun: 12, kb: [200, 0], stop: 5, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[7, 'rlnKickFx']],
  },
  // bainha e contrabainha: cinco chutes; entre eles a lâmina corta pelo lado oposto (0°, 180°, 0°, 180°): os cortes se
  // anulam e a lâmina para; o 5º chute, alto, manda embora
  KC: {
    name: 'Bainha e Contrabainha', s: 3, a: 30, r: 22, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnKick2'], [1, 'rlnKickW', 'o'], [3, { p: 'rlnKick', fF: [96, -74] }, 'snap'], [5, 'rlnKC0W', 'o'], [6, 'rlnKC0A', 'snap'], [7, 'rlnKC0Z', 'l'],
      [9, { p: 'rlnKick2', fB: [96, -70] }, 'snap'], [11, 'rlnKC1W', 'o'], [12, 'rlnKC1A', 'snap'], [13, 'rlnKC1Z', 'l'],
      [15, { p: 'rlnKick', fF: [96, -80] }, 'snap'], [17, 'rlnKC0W', 'o'], [18, 'rlnKC0A', 'snap'], [19, 'rlnKC0Z', 'l'],
      [21, { p: 'rlnKick2', fB: [96, -76] }, 'snap'], [23, 'rlnKC1W', 'o'], [24, 'rlnKC1A', 'snap'], [25, 'rlnKC1Z', 'l'],
      [27, { p: 'rlnKickW', fF: [30, -60] }, 'o'], [30, 'rlnKickHi', 'snap'], [33, 'rlnKickHi'], [42, 'rlnKickEnd', 'o'], [55, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: RLN_SANDAL_HIP, pad: 22, dmg: 18, stun: 26, bstun: 10, kb: [30, 0], stop: 3, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 6, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 14, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 },
      { f: 9, n: 2, seg: [['hip', 'kB', 'fB']], pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 12, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 14, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', rlnArc: 180 },
      { f: 15, n: 2, seg: RLN_SANDAL_HIP, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 18, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 14, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 },
      { f: 21, n: 2, seg: [['hip', 'kB', 'fB']], pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 24, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 14, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', rlnArc: 180 },
      { f: 30, n: 3, seg: RLN_SANDAL_HIP, pad: 26, dmg: 30, stun: 36, bstun: 16, kb: [720, -320], akb: [720, -340], wb: true, stop: 10, h: 'high', fx: 'rlnFinishKick', sfx: 'rlnBainha', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[3, 'rlnKickFx'], [6, 'rlnSandwichFx'], [12, 'rlnSandwichFx'], [18, 'rlnSandwichFx'], [24, 'rlnSandwichFx'], [27, 'rlnStillFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!rlnCanHold(F, O)) return;
      rlnPin(M, F, O, f, 4, 29, 'hitMid');
      if (f >= 4 && f <= 28) chaseTo(F, O, 96, 220);
      if (f >= 29 && f <= 31) F.vx = F.face * 200;
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute → =================
  KF2: {
    name: 'Bainha no Peito', s: 7, a: 4, r: 18,
    anim: [[0, 'rlnRam'], [3, { p: 'rlnRamW', sw: 1 }, 'o'], [7, 'rlnRam2', 'snap'], [11, 'rlnRam2'], [17, { p: 'rlnRamW', sw: 0.6 }, 'o'], [29, 'rlnReady', 'sine']],
    vel: [[0, 0], [3, 520], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 4, seg: RLN_SAYA_SEG, pad: 16, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'rlnBlunt', sfx: 'rlnBainha' }],
    ev: [[7, 'rlnRamFx']],
  },
  // aríete: chute que avança; a bainha vazia é arremessada pela mente (duas pancadas rombudas, sem arco); a lâmina vem
  // atrás e corta três vezes para a frente
  KCF: {
    name: 'Aríete', s: 3, a: 28, r: 24, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnRam2'], [1, 'rlnKickW', 'o'], [3, 'rlnKick', 'snap'], [5, 'rlnKickEnd', 'o'], [7, 'rlnThrowSaya', 'snap'], [12, { p: 'rlnThrowSaya', hB: [56, -10] }, 'sine'],
      [15, 'rlnKCF0W', 'o'], [17, 'rlnKCF0A', 'snap'], [18, 'rlnKCF0Z', 'l'], [20, 'rlnKCF1W', 'o'], [22, 'rlnKCF1A', 'snap'], [23, 'rlnKCF1Z', 'l'],
      [26, 'rlnKCF2W', 'o'], [28, { p: 'rlnKCF2A', glow: 1 }, 'snap'], [30, 'rlnKCF2Z', 'l'], [36, 'rlnKCF2F', 'o'], [44, 'rlnZanshin', 'sine'], [55, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: RLN_SANDAL_HIP, pad: 22, dmg: 26, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 8, n: 2, box: [40, -180, 150, 160], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnBlunt', sfx: 'rlnBainha' },
      { f: 12, n: 2, box: [40, -180, 150, 160], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'rlnBlunt', sfx: 'rlnBainha' },
      { f: 17, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 30, stun: 30, bstun: 10, kb: [10, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFluxo', rlnArc: 0 },
      { f: 22, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 32, stun: 30, bstun: 10, kb: [10, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFluxo', rlnArc: 0 },
      { f: 28, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 42, stun: 36, bstun: 16, kb: [120, 0], akb: [120, -220], stop: 10, h: 'mid', fx: 'rlnFinish', sfx: 'rlnFluxo', big: 2, rlnArc: 0 },
    ],
    noPush: [4, 30],
    ev: [[3, 'rlnKickFx'], [7, 'rlnSayaThrowFx'], [15, 'rlnMindFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!rlnCanHold(F, O)) return;
      if (f >= 4 && f <= 27) { rlnShove(F, O, 1.6); rlnPin(M, F, O, f, 4, 27, 'hitMid'); chaseTo(F, O, f < 14 ? 110 : 150, 240); }
      if (f >= 28) F.vx = 0;
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Varredura Dupla', s: 6, a: 4, r: 18,
    anim: [[0, 'rlnSweep'], [2, 'rlnSweepW', 'o'], [6, 'rlnSweep2', 'snap'], [10, 'rlnSweep2'], [17, 'rlnSweepW', 'o'], [28, 'rlnReady', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 4, seg: RLN_HEEL, pad: 20, dmg: 38, stun: 24, bstun: 12, kb: [120, 0], kd: true, stop: 5, h: 'low', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[6, 'rlnSweepFx']],
  },
  // estaca: a rasteira ergue o rival um palmo; a lâmina desce de pé e o atravessa duas vezes; ele pisa a borda do hakama
  KCD: {
    name: 'Estaca', s: 3, a: 22, r: 26, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnSweep2'], [1, 'rlnSweepW', 'o'], [3, 'rlnSweep', 'snap'], [6, 'rlnSweepW', 'o'], [9, 'rlnKCD0W', 'o'], [12, { p: 'rlnKCD0A', glow: 0.6 }, 'snap'], [14, 'rlnKCD0Z', 'l'],
      [17, 'rlnKCD1W', 'o'], [20, { p: 'rlnKCD1A', glow: 1 }, 'snap'], [22, 'rlnKCD1Z', 'l'], [26, 'rlnTread', 'snap'], [34, 'rlnTread'], [48, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: RLN_SANDAL, pad: 22, dmg: 34, stun: 32, bstun: 10, kb: [0, -320], akb: [0, -340], stop: 4, h: 'low', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 12, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 50, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'high', fx: 'rlnStake', sfx: 'rlnFio', rlnArc: 90 },
      { f: 20, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 62, stun: 36, bstun: 16, kb: [40, 0], akb: [40, 150], stop: 10, h: 'high', fx: 'rlnFinish', sfx: 'rlnIai', big: 2, rlnArc: 90 },
    ],
    noPush: [4, 24],
    ev: [[3, 'rlnSweepFx'], [9, 'rlnMindFx'], [12, 'rlnStakeFx'], [20, 'rlnStakeFx'], [26, 'rlnTreadFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!rlnCanHold(F, O)) return;
      if (f >= 4 && f <= 21) { rlnHold(O, F.x + F.face * 100, -56, 0.5, 'airHit'); F.vx = 0; }
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho de Hakama', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'rlnKnee'], [2, 'rlnApex', 'o'], [6, 'rlnKneeAir', 'snap'], [10, 'rlnKneeAir'], [18, 'rlnFall', 'o'], [28, 'rlnFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1120, 260); },
    hits: [{ f: 6, n: 4, seg: RLN_KNEE, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[6, 'rlnKickFx']],
  },
  // órbita: o joelho lança; a lâmina dá uma volta inteira em torno do rival (frente, cima, trás, baixo, cima) enquanto
  // ele espera embaixo, de mãos nas mangas. A volta se anula: o rival fica pendurado e cai na frente dele
  KCU: {
    name: 'Órbita', s: 3, a: 31, r: 22, multi: true, rlnBlade: true,
    anim: [
      [0, 'rlnKneeAir'], [1, 'rlnKneeW', 'o'], [3, 'rlnKnee', 'snap'], [6, { p: 'rlnKneeW', fF: [24, 0] }, 'o'],
      [8, 'rlnOrb0A', 'o'], [10, 'rlnOrb0A', 'snap'], [11, 'rlnOrb0Z', 'l'], [13, 'rlnOrb1A', 'sine'], [15, 'rlnOrb1A', 'snap'], [16, 'rlnOrb1Z', 'l'],
      [18, 'rlnOrb2A', 'sine'], [20, 'rlnOrb2A', 'snap'], [21, 'rlnOrb2Z', 'l'], [23, 'rlnOrb3A', 'sine'], [25, 'rlnOrb3A', 'snap'], [26, 'rlnOrb3Z', 'l'],
      [29, 'rlnOrb4A', 'sine'], [31, { p: 'rlnOrb4A', glow: 1 }, 'snap'], [33, 'rlnOrb4Z', 'l'], [42, 'rlnNoto', 'o'], [56, 'rlnReady', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: RLN_KNEE, pad: 24, dmg: 26, stun: 32, kb: [20, -700], akb: [20, -700], stop: 4, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 10, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 20, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 },
      { f: 15, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 20, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: -90 },
      { f: 20, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 20, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnVolta', rlnArc: 180 },
      { f: 25, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 20, stun: 32, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 90 },
      { f: 31, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 40, stun: 36, kb: [30, -80], akb: [30, -80], stop: 10, h: 'mid', fx: 'rlnFinish', sfx: 'rlnIai', big: 2, rlnArc: -90 },
    ],
    ev: [[3, 'rlnKickFx'], [8, 'rlnOrbitFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 480);
      if (!rlnCanHold(F, O)) return;
      if (f >= 4 && f <= 30) { rlnHold(O, F.x + F.face * 84, lerp(-100, -150, Ease.o(clamp((f - 3) / 6, 0, 1))), 0.45, 'rlnLevado'); F.vx = 0; }
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Gancho da Bainha', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [4, { p: 'rlnHookW', turn: 2 }, 'o'], [8, { p: 'rlnHook', turn: 2 }, 'snap'], [12, { p: 'rlnHook', turn: 2 }], [18, { p: 'rlnHookW', turn: 2, sw: 0.4 }, 'o'], [30, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 360], [8, 0]],
    hits: [{ f: 8, n: 4, box: [20, -170, 150, 150], dmg: 36, stun: 24, bstun: 14, kb: [0, 0], pullTo: RLN_PULL_TO, stop: 5, h: 'mid', fx: 'rlnBlunt', sfx: 'rlnBainha' }],
    ev: [[8, 'rlnHookFx']],
  },
  // cordão: o coice de costas; a mão de trás puxa o sageo, que laça o rival e o passa por cima do ombro; dois cortes
  // para fora (sem parede)
  KCB: {
    name: 'Cordão', s: 3, a: 32, r: 24, multi: true, rlnBlade: true,
    anim: [
      [0, { p: 'ready', turn: 2 }], [1, { p: 'rlnMuleW', turn: 2.5 }, 'o'], [3, { p: 'rlnMule', turn: 3 }, 'snap'], [6, { p: 'rlnMule', turn: 3.1 }],
      [8, { p: 'rlnLasso', turn: 3 }, 'o'], [13, { p: 'rlnLassoPull', turn: 3 }, 'sine'], [17, { p: 'rlnLassoPull', turn: 3 }, 'snap'],
      [20, { p: 'ready', turn: 4 }, 'o'], [22, { p: 'rlnKCF0W', turn: 4 }, 'o'], [24, { p: 'rlnKCF0A', turn: 4 }, 'snap'], [25, { p: 'rlnKCF0Z', turn: 4 }, 'l'],
      [28, { p: 'rlnKCF2W', turn: 4 }, 'o'], [30, { p: 'rlnKCF2A', turn: 4, glow: 1 }, 'snap'], [32, { p: 'rlnKCF2Z', turn: 4 }, 'l'], [40, { p: 'rlnKCF2F', turn: 4 }, 'o'],
      [48, { p: 'rlnZanshin', turn: 4 }, 'sine'], [59, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [['hip', 'kB', 'fB']], pad: 24, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' },
      { f: 17, n: 2, box: [-60, -200, 220, 220], dmg: 30, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 6, h: 'mid', fx: 'rlnBlunt', sfx: 'rlnBainha', big: 1 },
      { f: 24, n: 2, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 36, stun: 34, bstun: 10, kb: [10, 0], stop: 3, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 },
      { f: 30, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 46, stun: 36, bstun: 16, kb: [120, 0], akb: [120, -240], stop: 10, h: 'mid', fx: 'rlnFinish', sfx: 'rlnIai', big: 2, rlnArc: 0 },
    ],
    noPush: [6, 30],
    ev: [[3, 'rlnKickFx'], [8, 'rlnLassoFx'], [17, 'rlnLassoDropFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!rlnCanHold(F, O)) return;
      if (f >= 4 && f <= 7) rlnPin(M, F, O, f, 4, 7, 'hitMid');
      // o laço: o rival sobe em arco por cima do ombro dele e cai do outro lado
      if (f === 8) { F.rlnLx0 = O.x; F.rlnLs = sgn(O.x - F.x) || F.face; }
      if (f >= 8 && f <= 17 && F.rlnLs) {
        const u = Ease.io((f - 7) / 10), a = Math.PI * u;
        rlnHold(O, F.x + F.rlnLs * Math.cos(a) * 96, -40 - Math.sin(a) * 170, 0.7, 'cineSpin');
        F.vx = 0; F.noPush = 1;
      }
      if (f >= 18 && f <= 29) { rlnFaceO(F, O); rlnPin(M, F, O, f, 18, 29, 'hitMid'); chaseTo(F, O, 140, 200); }
    },
    cancel: ['X'], cw: [36, 54],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Rōnin entra no elenco compilado (buildRoster)
CHAR_DEFS.ronin = RLN_DEF;
