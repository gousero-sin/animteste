// Sanctum — golpes por direção (LF, LU, LD, LB, HD, HB, KF, KU, KB), aéreos ↓ (JLD, JHD, JKD) e o 1º combo fluido (LC: Mandala Tripla).
'use strict';

Object.assign(CHAR_DEFS.sanctum.poses, sncPoses({
  // LF: estocada mística avançando com sigilo em punho
  sncStepSigilW: { hip: [-10, -82], ln: 6, hd: -4, hF: [4, -20], hB: [-22, 10], fF: [30, 0], fB: [-42, 0], pl: 34, pa: -150, aux: 2 },
  sncStepSigil: { hip: [22, -74], ln: 24, hd: -10, hF: [60, -14], hB: [-34, 14], fF: [62, 0], fB: [-38, -6], pl: 74, pa: -2, aux: 2, glow: 0.6 },
  sncStepSigilOver: { hip: [26, -72], ln: 28, hd: -8, hF: [58, -4], hB: [-36, 10], fF: [64, 0], fB: [-40, -4], pl: 58, pa: 14, aux: 2, glow: 0.25 },
  // LU: arco ascendente de mandala
  sncArcUpW: { hip: [-6, -60], ln: 22, hd: -4, hF: [20, 28], hB: [-8, 30], fF: [34, 0], fB: [-40, 0], pl: 42, pa: 54, aux: 2 },
  sncArcUp: { hip: [10, -88], ln: -2, hd: -16, hF: [50, -34], hB: [-22, 6], fF: [44, 0], fB: [-32, -4], pl: 78, pa: -56, aux: 2, glow: 0.6 },
  sncArcUpTop: { hip: [4, -96], ln: -14, hd: -22, hF: [30, -64], hB: [-28, -4], fF: [38, 0], fB: [-28, -8], pl: 62, pa: -92, aux: 2, glow: 0.25 },
  // LD: varrida rasa de chicote arcano
  sncLowWhipW: { hip: [-8, -60], ln: 24, hd: -4, hF: [12, 20], hB: [-14, 26], fF: [34, 0], fB: [-42, 0], pl: 46, pa: 40, aux: 1 },
  sncLowWhip: { hip: [18, -50], ln: 38, hd: -10, hF: [54, 24], hB: [-24, 26], fF: [62, 0], fB: [-42, 0], pl: 94, pa: 22, aux: 1, glow: 0.55 },
  // LB: corte recuando sob proteção do escudo
  sncBackWardW: { hip: [-8, -82], ln: 2, hd: -4, hF: [12, -12], hB: [-18, 12], fF: [34, 0], fB: [-40, 0], pl: 36, pa: -40, aux: 3 },
  sncBackWard: { hip: [12, -80], ln: 14, hd: -6, hF: [56, -16], hB: [-24, 12], fF: [48, 0], fB: [-34, -2], pl: 64, pa: -6, aux: 3, glow: 0.55 },
  sncRetreat: { hip: [-18, -84], ln: -8, hd: 4, hF: [36, -14], hB: [-18, 14], fF: [24, 0], fB: [-48, -6], pl: 38, pa: -8, aux: 3 },
  // HD: Selo do Abismo (golpe pesado no chão que ergue coluna arcana!)
  sncAbyssW: { hip: [-10, -90], ln: -14, hd: -14, hF: [20, -64], hB: [-18, -58], fF: [30, -2], fB: [-42, 0], pl: 52, pa: -94, aux: 3, glow: 0.7 },
  sncAbyssSlam: { hip: [16, -50], ln: 44, hd: 12, hF: [54, 34], hB: [18, 36], fF: [58, 0], fB: [-42, 0], pl: 86, pa: 50, aux: 3, glow: 1 },
  // HB: Laço Dimensional (gira puxando o alvo com o chicote eldritch)
  sncLashSpinW: { hip: [-8, -82], ln: 8, hd: -4, hF: [24, -12], hB: [-16, 10], fF: [34, 0], fB: [-40, 0], pl: 74, pa: -20, aux: 1, glow: 0.55 },
  sncLashSpin: { hip: [8, -80], ln: -14, hd: -4, hF: [-42, -14], hB: [18, 8], fF: [40, 0], fB: [-42, 0], pl: 126, pa: 176, aux: 1, glow: 0.9 },
  // KF, KU, KB (chutes levitados)
  sncFrontKickW: { hip: [-10, -84], ln: 6, hd: -4, hF: [28, -10], hB: [-22, 12], fF: [24, -34], fB: [-26, 0] },
  sncFrontKick: { hip: [12, -84], ln: -18, hd: 4, hF: [24, -12], hB: [-34, 8], fF: [92, -46], fB: [-26, 0], glow: 0.4 },
  sncKneeLiftW: { hip: [-6, -58], ln: 24, hd: -6, hF: [30, 18], hB: [-12, 24], fF: [34, 0], fB: [-40, 0] },
  sncKneeLift: { hip: [10, -96], ln: -8, hd: -18, hF: [40, -34], hB: [-26, -12], fF: [36, -60], fB: [-12, -8], pl: 36, pa: -76, aux: 0, glow: 0.55 },
  sncSpinHeelW: { hip: [-6, -86], ln: 18, hd: 4, hF: [26, -6], hB: [-22, 14], fF: [28, 0], fB: [-20, -32] },
  sncSpinHeel: { hip: [8, -88], ln: 34, hd: 12, hF: [24, 16], hB: [-14, 22], fF: [24, 0], fB: [-98, -58], glow: 0.45 },
  // Aéreos ↓ (JLD, JHD, JKD)
  sncAirDownW: { hip: [0, -92], ln: -8, hd: 0, hF: [20, -38], hB: [-18, -12], fF: [20, -38], fB: [-12, -22], pl: 38, pa: -72, aux: 2 },
  sncAirDown: { hip: [0, -90], ln: 28, hd: 8, hF: [50, 26], hB: [-16, 20], fF: [22, -34], fB: [-14, -16], pl: 74, pa: 48, aux: 2, glow: 0.6 },
  sncAirDrop: { hip: [0, -84], ln: 44, hd: 14, hF: [48, 34], hB: [-12, 28], fF: [-24, -38], fB: [-40, -28], pl: 102, pa: 72, aux: 4, glow: 1 },
  sncAirStompW: { hip: [0, -94], ln: 6, hd: -4, hF: [30, -18], hB: [-22, 4], fF: [20, -54], fB: [-12, -34] },
  sncAirStomp: { hip: [0, -92], ln: -12, hd: 6, hF: [26, -12], hB: [-26, 6], fF: [58, -4], fB: [-14, -38], glow: 0.4 },
  // LC: Mandala Tripla (3 selos girando em sequência até a explosão)
  sncTri1: { hip: [12, -84], ln: 14, hd: -4, hF: [56, -24], hB: [-28, 12], fF: [46, 0], fB: [-34, 0], pl: 62, pa: -14, aux: 0, glow: 0.75 },
  sncTri2: { hip: [16, -80], ln: 18, hd: -8, hF: [58, -6], hB: [24, -36], fF: [52, 0], fB: [-36, 0], pl: 86, pa: 4, aux: 2, glow: 0.9 },
  sncTri3W: { hip: [-10, -92], ln: -14, hd: -14, hF: [26, -54], hB: [-26, -50], fF: [36, -2], fB: [-40, 0], pl: 58, pa: -90, aux: 3, glow: 1 },
  sncTri3: { hip: [22, -74], ln: 24, hd: -6, hF: [62, -16], hB: [-42, -14], fF: [60, 0], fB: [-40, -4], pl: 132, pa: -4, aux: 4, glow: 1 },
}));

Object.assign(MOVES.sanctum, {
  LF: {
    name: 'Passo Arcano', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'sncStepSigilW', 'o'], [6, { p: 'sncStepSigil', gh: 0.65 }, 'snap'], [9, { p: 'sncStepSigilOver', gh: 0.2 }, 'o'], [15, 'sncPalmEnd', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 180], [11, 0]],
    hits: [{ f: 6, n: 3, seg: SNC_REACH, pad: 22, dmg: 34, stun: 19, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[6, 'sncArcFx']],
    cancel: ['LF2', 'H', 'HF', 'S', 'X'], cw: [6, 16],
  },
  LU: {
    name: 'Sigilo Ascendente', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'sncArcUpW', 'o'], [6, { p: 'sncArcUp', gh: 0.65 }, 'snap'], [10, { p: 'sncArcUpTop', gh: 0.25 }, 'o'], [16, 'sncArcUpTop'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SNC_REACH, pad: 22, dmg: 33, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[6, 'sncLiftFx']],
    cancel: ['LU2', 'S', 'X'], cw: [6, 16],
  },
  LD: {
    name: 'Varrida de Faíscas', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'sncLowWhipW', 'o'], [6, { p: 'sncLowWhip', gh: 0.6 }, 'snap'], [9, { p: 'sncLowWhip', gh: 0.2 }], [15, 'sncLowWhipW', 'sine'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SNC_REACH, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'sncGold', sfx: 'sncWhip', spell: 1 }],
    ev: [[6, 'sncWhipFx']],
    cancel: ['LD2', 'S', 'X'], cw: [6, 16],
  },
  LB: {
    name: 'Recuo de Escudo', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'sncBackWardW', 'o'], [5, { p: 'sncBackWard', gh: 0.65 }, 'snap'], [9, { p: 'sncBackWard', gh: 0.25 }, 'o'], [14, 'sncRetreat', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [5, 80], [6, -90], [10, -400], [15, -100], [18, 0]],
    hits: [{ f: 5, n: 4, seg: SNC_REACH, pad: 22, dmg: 32, stun: 19, bstun: 12, kb: [250, 0], stop: 4, h: 'high', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[5, 'sncShieldFx']],
    cancel: ['LB2', 'S', 'X'], cw: [5, 16],
  },
  HD: {
    name: 'Selo do Abismo', s: 12, a: 5, r: 20,
    desc: 'Crava uma mandala pesada no solo erguendo uma ruptura arcana que derruba o oponente pelos pés e atravessa portais.',
    anim: [[0, 'ready'], [5, 'sncAbyssW', 'o'], [12, { p: 'sncAbyssSlam', gh: 0.95 }, 'snap'], [17, { p: 'sncAbyssSlam', gh: 0.35 }], [27, 'sncPalmEnd', 'sine'], [37, 'ready', 'sine']],
    vel: [[0, 0], [7, 200], [13, 0]],
    hits: [{ f: 12, n: 5, box: [8, -94, 215, 94], dmg: 66, stun: 25, bstun: 15, kb: [240, -160], kd: true, stop: 8, h: 'low', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 1, chip: 4, spell: 2 }],
    ev: [[6, 'sncGlintFx'], [12, 'sncAbyssFx']],
    cancel: ['S', 'X'], cw: [12, 26],
  },
  HB: {
    name: 'Laço Dimensional', s: 13, a: 5, r: 18,
    anim: [
      [0, 'ready'], [5, { p: 'sncLashSpinW', turn: 0, gh: 0.25 }, 'o'], [9, { p: 'sncLashSpin', turn: 0.7, gh: 0.7 }, 'i2'],
      [13, { p: 'sncLashSpin', turn: 1, gh: 1 }, 'snap'], [18, { p: 'sncLashSpin', turn: 1.25, gh: 0.35 }, 'o'],
      [26, { p: 'sncPalmEnd', turn: 2 }, 'sine'], [36, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [7, 150], [14, 0]],
    hits: [{ f: 13, n: 5, box: [10, -190, 230, 175], dmg: 66, stun: 28, bstun: 16, kb: [0, 0], pullTo: 92, stop: 9, h: 'mid', fx: 'sncGoldBig', sfx: 'sncWhip', big: 1, chip: 3, spell: 2 }],
    ev: [[13, 'sncWhipFx']],
    cancel: ['S', 'X'], cw: [13, 25],
  },
  KF: {
    name: 'Chute em Avanço', s: 7, a: 5, r: 16,
    anim: [[0, 'ready'], [3, 'sncFrontKickW', 'o'], [7, { p: 'sncFrontKick', gh: 0.65 }, 'snap'], [12, { p: 'sncKickOver', gh: 0.2 }, 'o'], [19, 'sncKickEnd', 'sine'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [6, 540], [11, 180], [15, 0]],
    hits: [{ f: 7, n: 5, seg: SNC_LEG, pad: 22, dmg: 50, stun: 23, bstun: 14, kb: [470, 0], stop: 6, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak', big: 1 }],
    ev: [[7, 'sncCloakSnapFx']],
    cancel: ['KF2', 'S', 'X'], cw: [7, 19],
  },
  KU: {
    name: 'Joelhada Levitada', s: 8, a: 5, r: 21, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'sncKneeLiftW', 'o'], [8, { p: 'sncKneeLift', gh: 0.75 }, 'snap'], [13, { p: 'sncApex', gh: 0.3 }, 'o'], [21, 'sncFall', 'sine'], [34, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -780, 65]],
    hits: [{ f: 8, n: 5, seg: SNC_LEG, pad: 24, dmg: 50, stun: 30, kb: [70, -1080], akb: [70, -1040], stop: 6, h: 'mid', fx: 'sncCloak', sfx: 'sncCloak', big: 1 }],
    ev: [[8, 'sncLiftFx']],
    jc: true, cancel: ['KU2', 'S', 'X'], cw: [8, 24],
  },
  KB: {
    name: 'Calcanhar Giratório', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, { p: 'sncSpinHeelW', turn: 0.5 }, 'i2'], [8, { p: 'sncSpinHeel', turn: 1, gh: 0.75 }, 'snap'], [13, { p: 'sncSpinHeel', turn: 1.2, gh: 0.25 }, 'o'], [20, { p: 'ready', turn: 2, gh: 0 }, 'sine'], [31, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 200], [8, 50], [11, 0]],
    hits: [{ f: 8, n: 5, seg: SNC_HEEL, pad: 24, dmg: 52, stun: 24, bstun: 15, kb: [500, 0], stop: 6, h: 'high', fx: 'sncCloak', sfx: 'sncCloak', big: 1 }],
    ev: [[8, 'sncCloakSnapFx']],
    cancel: ['KB2', 'S', 'X'], cw: [8, 20],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Sigilo Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'sncFall'], [3, 'sncAirDownW', 'o'], [5, { p: 'sncAirDown', gh: 0.55 }, 'snap'], [9, { p: 'sncAirDown', gh: 0.2 }], [20, 'sncFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: SNC_REACH, pad: 22, dmg: 32, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'sncGold', sfx: 'sncMandala', spell: 1 }],
    ev: [[5, 'sncArcFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Raio de Queda', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 10,
    anim: [[0, 'sncFall'], [4, 'sncAirWhipW', 'o'], [8, { p: 'sncAirDrop', gh: 1 }, 'snap'], [22, { p: 'sncAirDrop', gh: 0.5 }], [34, 'sncFall', 'sine']],
    impulse: [[8, 1460, 120]],
    hits: [{ f: 8, n: 14, seg: SNC_REACH, pad: 26, dmg: 60, stun: 24, bstun: 16, kb: [200, -260], akb: [140, 1060], gb: true, stop: 8, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 1, spell: 2 }],
    ev: [[4, 'sncGlintFx'], [8, 'sncWhipFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'sncAbyssFx', o: { r: 90 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão Levitado', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'sncFall'], [4, 'sncAirStompW', 'o'], [6, { p: 'sncAirStomp', gh: 0.75 }, 'snap'], [22, { p: 'sncAirStomp', gh: 0.35 }], [32, 'sncFall', 'sine']],
    impulse: [[6, 1120, 820]],
    hitBounce: [220, 760],
    hits: [{ f: 6, n: 16, seg: SNC_SHIN, pad: 22, dmg: 44, stun: 22, bstun: 14, kb: [280, -160], akb: [250, 580], stop: 5, h: 'high', fx: 'sncCloak', sfx: 'sncCloak' }],
    ev: [[6, 'sncCloakSnapFx']],
  },
  // ---------- 1º combo fluido (neutro): Mandala Tripla (FXD.sncTripleMandala) ----------
  LC: {
    name: 'Mandala Tripla', s: 3, a: 23, r: 22, multi: true,
    anim: [
      [0, 'sncFan'], [1, 'sncPalmW', 'o'], [3, { p: 'sncTri1', gh: 0.75 }, 'snap'], [6, 'sncTri1'],
      [8, 'sncFanW', 'o'], [11, { p: 'sncTri2', gh: 0.85 }, 'snap'], [14, 'sncTri2'],
      [17, 'sncTri3W', 'o'], [22, { p: 'sncTri3', gh: 1 }, 'snap'], [27, { p: 'sncTri3', gh: 0.3 }],
      [37, 'sncPalmEnd', 'sine'], [48, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: SNC_REACH, pad: 26, dmg: 26, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 11, n: 3, box: [0, -180, 190, 180], dmg: 28, stun: 28, bstun: 11, kb: [0, 0], stop: 5, h: 'mid', fx: 'sncGold', sfx: 'sncMandala', spell: 1 },
      { f: 22, n: 4, box: [0, -195, 215, 195], dmg: 60, stun: 36, bstun: 16, kb: [480, -240], akb: [480, -280], kd: true, stop: 10, h: 'high', fx: 'sncGoldBig', sfx: 'sncHeavy', big: 2, spell: 2 },
    ],
    ev: [[1, 'sncComboLC'], [3, 'sncArcFx'], [11, 'sncWhipFx'], [22, 'sncShieldFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 86, 560);
      if (!sncCanHold(F, O)) return;
      sncPin(M, F, O, f, 4, 21, 'sncHeld', 98);
      if (f >= 4 && f <= 19) chaseTo(F, O, 90, 260);
      if (f >= 20 && f <= 23) F.vx = F.face * 180;
    },
    cancel: ['X'], cw: [26, 44],
  },
});
