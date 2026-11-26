// Chama-Maré — golpes por direção, os aéreos ↓ e o combo fluido neutro. Os leves são da garra pequena (rápidos e curtos), os
// pesados da gigante (lentos e longos), os chutes das patas. Golpes retos e secos, como pinça: pouco arco.
// ↓ pesado (Martelo de Garra) crava a garra no chão e solta uma onda curta e baixa, com quique. ← pesado (Passo de Banda)
// passa de lado pelo rival e belisca do outro lado. O combo neutro é Castanholas: três beliscões da pequena no ritmo, e a
// grande fecha como castanhola.
'use strict';

Object.assign(CHAR_DEFS.crab.poses, crbPoses({
  // passo lateral: as patas cruzam de banda e a pequena belisca na chegada
  crbSideStepW: { hip: [-10, -62], ln: 4, hd: 4, hF: [36, -20], pa: -30, hB: [10, 6], fF: [20, -12], fB: [-40, 0], aux: 0.2, nk: 1 },
  crbSideStep: { hip: [22, -58], ln: 24, hd: -2, hF: [30, -20], pa: -36, hB: [62, -8], fF: [70, 0], fB: [-30, 0], aux: 0.2, nk: 0 },
  crbSideStepEnd: { hip: [18, -58], ln: 20, hd: 2, hF: [32, -18], pa: -30, hB: [50, 2], fF: [66, 0], fB: [-36, 0], aux: 0.2, nk: 0.3 },
  // cutucão para cima: desce e a pequena sobe por baixo do queixo
  crbPokeUpW: { hip: [-4, -52], ln: 24, hd: 8, hF: [34, -6], pa: -20, hB: [22, 26], fF: [44, 0], fB: [-42, 0], nk: 1 },
  crbPokeUp: { hip: [14, -74], ln: 2, hd: -14, hF: [30, -26], pa: -50, hB: [46, -40], fF: [48, 0], fB: [-36, 0], nk: 0 },
  crbPokeUpTop: { hip: [10, -80], ln: -8, hd: -18, hF: [28, -24], pa: -50, hB: [30, -56], fF: [44, 0], fB: [-34, 0], nk: 0.3 },
  // beliscão no pé: agacha de banda e a pequena pega o tornozelo
  crbAnkleW: { hip: [-8, -46], ln: 30, hd: 10, hF: [34, 4], pa: -10, hB: [20, 30], fF: [44, 0], fB: [-44, 0], nk: 1 },
  crbAnkle: { hip: [10, -40], ln: 40, hd: 6, hF: [36, 6], pa: -6, hB: [60, 40], fF: [58, 0], fB: [-46, 0], nk: 0 },
  // recuo de banda: costas da pequena e escorrega de lado para trás
  crbBackW: { hip: [-4, -66], ln: 4, hd: 4, hF: [36, -16], pa: -26, hB: [-6, -20], fF: [40, 0], fB: [-40, 0], nk: 0.6 },
  crbBackhand: { hip: [-2, -64], ln: 16, hd: 0, hF: [30, -24], pa: -40, hB: [62, -14], fF: [40, 0], fB: [-46, 0], nk: 0 },
  crbSlideBack: { hip: [-22, -58], ln: -8, hd: 8, hF: [40, -24], pa: -40, hB: [-30, -10], fF: [26, 0], fB: [-52, 0], nk: 0.5 },
  // martelo de garra: a gigante sobe por cima e crava no chão
  crbMalletW: { hip: [-6, -80], ln: -14, hd: -10, hF: [14, -60], pa: -110, hB: [0, -20], fF: [36, 0], fB: [-42, 0], aux: 0.9 },
  crbMallet: { hip: [18, -46], ln: 42, hd: 10, hF: [56, 30], pa: 54, hB: [20, 30], fF: [60, 0], fB: [-50, 0], aux: 0 },
  crbMalletEnd: { hip: [14, -44], ln: 38, hd: 14, hF: [52, 36], pa: 60, hB: [16, 36], fF: [60, 0], fB: [-50, 0], aux: 0.3 },
  // passo de banda: de lado, as patas cruzando rápido; do outro lado a garra fecha
  crbSidePass: { hip: [0, -56], ln: 10, hd: -4, hF: [30, -10], pa: -16, hB: [14, 10], fF: [24, -10], fB: [-24, 0], aux: 0.8, nk: 0.4, turn: 0.5 },
  crbSidePinch: { hip: [16, -58], ln: 24, hd: -2, hF: [58, -16], pa: -10, hB: [-12, 14], fF: [62, 0], fB: [-46, 0], aux: 0, nk: 0.3 },
  // patada dupla: as duas patas da frente juntas
  crbDoubleW: { hip: [-8, -78], ln: -10, hd: 6, hF: [30, -24], pa: -40, hB: [-10, 0], fF: [30, -46], fB: [10, -38] },
  crbDouble: { hip: [-6, -80], ln: -30, hd: 14, hF: [20, -30], pa: -50, hB: [-26, 2], fF: [92, -50], fB: [84, -34] },
  // pulo de pata: o joelho sobe e o corpo vai junto
  crbHopKW: { hip: [-2, -58], ln: 16, hd: 0, hF: [32, -2], pa: -10, hB: [-10, 20], fF: [36, 0], fB: [-36, 0] },
  crbHopK: { hip: [8, -88], ln: -20, hd: -10, hF: [26, -40], pa: -60, hB: [-24, 0], fF: [54, -62], fB: [-10, -6], aux: 0.6 },
  crbHopKTop: { hip: [8, -92], ln: -26, hd: -14, hF: [20, -48], pa: -70, hB: [-26, -4], fF: [46, -82], fB: [-10, -10], aux: 0.6 },
  // coice de carapaça: vira de costas e a casca vai junto com as patas de trás
  crbMuleW: { hip: [-4, -74], ln: -6, hd: 0, hF: [30, -14], pa: -26, hB: [-10, 4], fF: [30, -40], fB: [-10, 0] },
  crbMule: { hip: [6, -72], ln: 30, hd: 12, hF: [22, 18], pa: 30, hB: [-6, 24], fF: [24, 0], fB: [-96, -64] },
  // no ar ↓
  crbAirDownW: { hip: [0, -88], ln: -10, hd: 0, hF: [30, -40], pa: -60, hB: [10, -20], fF: [20, -34], fB: [-12, -22], nk: 1 },
  crbAirDown: { hip: [0, -84], ln: 26, hd: 10, hF: [30, -10], pa: -20, hB: [52, 30], fF: [22, -34], fB: [-14, -16], nk: 0 },
  crbDiveW: { hip: [0, -92], ln: -6, hd: -10, hF: [20, -60], pa: -96, hB: [-20, -40], fF: [20, -42], fB: [-10, -30], aux: 1 },
  crbDive: { hip: [0, -84], ln: 30, hd: 16, hF: [46, 40], pa: 70, hB: [-14, 20], fF: [18, -10], fB: [-16, -12], aux: 0.2 },
  crbStompSide: { hip: [0, -86], ln: -26, hd: 14, hF: [10, -30], pa: -60, hB: [-40, -14], fF: [64, 18], fB: [-16, -36] },
  // ---- castanholas ----
  crbCastA: { hip: [12, -60], ln: 18, hd: -4, hF: [28, -30], pa: -54, hB: [62, -14], fF: [60, 0], fB: [-44, 0], aux: 0.9, nk: 0 },
  crbCastB: { hip: [12, -60], ln: 20, hd: 2, hF: [28, -28], pa: -50, hB: [60, 2], fF: [60, 0], fB: [-44, 0], aux: 0.9, nk: 0 },
  crbCastOpen: { hip: [10, -60], ln: 16, hd: 0, hF: [30, -30], pa: -54, hB: [44, -4], fF: [58, 0], fB: [-44, 0], aux: 1, nk: 1 },
  crbCastW: { hip: [-10, -62], ln: -8, hd: 6, hF: [12, -44], pa: -100, hB: [36, 4], fF: [50, 0], fB: [-48, 0], aux: 1, nk: 0.5 },
  crbCastClap: { hip: [22, -56], ln: 30, hd: -4, hF: [60, -14], pa: -10, hB: [52, -4], fF: [68, 0], fB: [-48, 0], aux: 0, nk: 0 },
}));

// passa pelo rival de lado (no chão, h = 0) ou num arco (h > 0) até `gap` do outro lado; vira para ele no meio do caminho
function crbVault(M, F, O, f, f0, n, gap, h) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = crbLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = O.x - side * gap;
    F.crbArc = { x0: F.x, x1, flipped: false, y0: F.y };
  }
  const V = F.crbArc;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n;
  const tx = lerp(V.x0, V.x1, Ease.sine(u)), ty = h > 0 ? -Math.sin(u * Math.PI) * h : V.y0;
  F.vx = (tx - F.x) / DT; F.vy = h > 0 ? (ty - F.y) / DT : 0;
  if (!V.flipped && u >= 0.5) { V.flipped = true; F.face = sgn(O.x - V.x1) || F.face; }
  if (f === f0 + n - 1) { F.crbArc = null; F.vy = 0; F.vx = 0; }
}
// passo de banda: perto, passa para o outro lado; longe, só dá o passo
function crbHbScript(M, F, O, f) {
  if (f === 2) F.crbPassOk = Math.abs(O.x - F.x) < 260 && O.y > -60;
  if (F.crbPassOk) {
    crbVault(M, F, O, f, 2, 9, 74, 0);
    if (f === 7) emit(M, 'crbSidestep', F, { x0: F.crbArc ? F.crbArc.x0 : F.x });
  } else if (f >= 2 && f <= 9) F.vx = F.face * 300;
}
// martelo de garra: no quadro em que a garra crava, a onda curta sai rente
function crbHdScript(M, F, O, f) { if (f === 14) spawnProjectile(M, F, O, 'crbSandWave', {}); }

Object.assign(MOVES.crab, {
  LF: {
    name: 'Passo Lateral', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'crbSideStepW', 'o'], [7, { p: 'crbSideStep', gh: 0.6, sq: 0.92 }, 'snap'], [10, { p: 'crbSideStep', gh: 0.3 }], [16, { p: 'crbSideStepEnd', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [8, 180], [11, 0]],
    hits: [{ f: 7, n: 3, seg: CRB_SMALL, pad: 20, dmg: 36, stun: 19, bstun: 11, kb: [230, 0], stop: 4, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[3, 'crbScuttle'], [7, 'crbPinchFx']],
  },
  LU: {
    name: 'Cutucão para Cima', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'crbPokeUpW', 'o'], [6, { p: 'crbPokeUp', gh: 0.6 }, 'snap'], [9, { p: 'crbPokeUpTop', gh: 0.5 }], [14, { p: 'crbPokeUpTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 40], [9, 0]],
    hits: [{ f: 6, n: 4, seg: CRB_SMALL, pad: 21, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[6, 'crbPinchFx']],
  },
  LD: {
    name: 'Beliscão no Pé', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'crbAnkleW', 'o'], [6, { p: 'crbAnkle', gh: 0.5 }, 'snap'], [9, 'crbAnkle'], [15, 'crbAnkleW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRB_PINCH, pad: 22, dmg: 34, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[6, 'crbPinchFx']],
  },
  LB: {
    name: 'Recuo de Banda', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'crbBackW', 'o'], [5, { p: 'crbBackhand', gh: 0.7 }, 'snap'], [9, { p: 'crbBackhand', gh: 0.3 }], [14, { p: 'crbSlideBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [5, 120], [6, -80], [9, -380], [14, -100], [17, 0]],
    hits: [{ f: 5, n: 4, seg: CRB_SMALL, pad: 21, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'crbPinch', sfx: 'crbPinch' }],
    ev: [[9, 'crbScuttle']],
  },
  // martelo de garra: a gigante crava no chão; a onda curta sai rente e derruba com quique
  HD: {
    name: 'Martelo de Garra', s: 14, a: 5, r: 22,
    desc: 'A garra gigante sobe por cima e crava no chão: derruba quem está perto, e uma onda curta e baixa de areia corre rente e faz quicar quem estiver um pouco mais longe.',
    anim: [[0, 'ready'], [7, { p: 'crbMalletW', gh: 0.2 }, 'o'], [11, { p: 'crbMalletW', hip: [-4, -84] }], [14, { p: 'crbMallet', gh: 1 }, 'snap'], [19, { p: 'crbMallet', gh: 0.3 }], [28, 'crbMalletEnd', 'o'], [41, 'ready', 'sine']],
    hits: [{ f: 14, n: 5, box: [20, -110, 150, 110], dmg: 64, stun: 24, bstun: 14, kb: [240, 600], akb: [200, 900], kd: true, gb: true, stop: 8, h: 'low', fx: 'crbClawBig', sfx: 'crbClaw', big: 1, g: 28, chip: 4 }],
    ev: [[7, 'crbClawOpen'], [14, 'crbMalletFx']],
    script: crbHdScript,
  },
  HB: {
    name: 'Passo de Banda', s: 12, a: 5, r: 20,
    desc: 'Corre de banda e passa pelo rival por baixo da guarda; do outro lado, a garra gigante belisca e o empurra para onde ele veio.',
    anim: [
      [0, 'ready'], [2, { p: 'crbSidePass', gh: 0.6 }, 'o'], [8, { p: 'crbSidePass', turn: 0.5, gh: 0.6 }], [10, { p: 'crbSlideW', gh: 0.3 }, 'o'],
      [12, { p: 'crbSidePinch', gh: 1 }, 'snap'], [17, { p: 'crbSidePinch', gh: 0.4 }], [26, 'crbBigEnd', 'o'], [37, 'ready', 'sine'],
    ],
    noPush: [2, 11],
    hits: [{ f: 12, n: 5, seg: CRB_CLAW_SH, pad: 26, dmg: 82, stun: 26, bstun: 16, kb: [700, -220], wb: true, stop: 9, h: 'mid', fx: 'crbClawBig', sfx: 'crbPinch', big: 1, chip: 3 }],
    ev: [[2, 'crbScuttle'], [12, 'crbSnapFx']],
    script: crbHbScript,
  },
  KF: {
    name: 'Patada Dupla', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [3, 'crbDoubleW', 'o'], [8, { p: 'crbDouble', gh: 0.7 }, 'snap'], [13, { p: 'crbDouble', gh: 0.3 }], [21, { p: 'crbDoubleW', gh: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 380], [12, 140], [16, 0]],
    hits: [{ f: 8, n: 5, seg: CRB_FEET, pad: 20, dmg: 58, stun: 24, bstun: 14, kb: [560, 0], stop: 6, h: 'mid', fx: 'crbLeg', sfx: 'crbStep', big: 1 }],
    ev: [[8, 'crbLegArc']],
  },
  KU: {
    name: 'Pulo de Pata', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'crbHopKW', 'o'], [8, { p: 'crbHopK', gh: 0.7 }, 'snap'], [12, { p: 'crbHopKTop', gh: 0.4 }], [20, { p: 'crbFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -720, 60]],
    hits: [{ f: 8, n: 5, seg: CRB_LEG_HIP, pad: 22, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'crbLeg', sfx: 'crbStep', big: 1 }],
    ev: [[8, 'crbLegArc']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Carapaça', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'crbMuleW', turn: 0.5 }, 'i2'], [9, { p: 'crbMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'crbMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: CRB_HEEL_HIP, pad: 24, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'crbShell', sfx: 'crbShellHit', big: 1 }],
    ev: [[9, 'crbLegArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Beliscão que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'crbFall'], [3, 'crbAirDownW', 'o'], [5, { p: 'crbAirDown', gh: 0.5 }, 'snap'], [9, 'crbAirDown'], [20, 'crbFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: CRB_SMALL, pad: 22, dmg: 32, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'crbPinch', sfx: 'crbPinch' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JHD: {
    name: 'Queda de Garra', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'crbFall'], [5, { p: 'crbDiveW', gh: 0.3 }, 'o'], [8, { p: 'crbDive', gh: 1 }, 'snap'], [22, { p: 'crbDive', gh: 0.5 }], [34, { p: 'crbFall', gh: 0 }, 'sine']],
    impulse: [[8, 1600, 60]],
    hits: [{ f: 8, n: 14, seg: CRB_CLAW_SH, pad: 24, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1050], gb: true, stop: 8, h: 'high', fx: 'crbClawBig', sfx: 'crbClaw', big: 1 }],
    ev: [[5, 'crbClawOpen']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'crbQuake', { r: 80 }); emit(M, 'mvfx', F, { name: 'crbClawLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Lado', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'crbFall'], [4, { p: 'crbTuck' }, 'o'], [6, { p: 'crbStompSide', gh: 0.7 }, 'snap'], [22, { p: 'crbStompSide', gh: 0.4 }], [32, 'crbFall', 'sine']],
    impulse: [[6, 1100, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: CRB_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'crbLeg', sfx: 'crbStep' }],
  },
  // ---------- combo fluido neutro: Castanholas ----------
  LC: {
    name: 'Castanholas', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'crbPinch2'], [1, { p: 'crbCastOpen', gh: 0.2 }, 'o'], [3, { p: 'crbCastA', gh: 0.6 }, 'snap'], [6, 'crbCastOpen', 'o'],
      [8, { p: 'crbCastB', gh: 0.6 }, 'snap'], [11, 'crbCastOpen', 'o'], [13, { p: 'crbCastA', gh: 0.6 }, 'snap'],
      [17, { p: 'crbCastW', gh: 0.3 }, 'o'], [20, { p: 'crbCastW', hip: [-12, -60], aux: 1 }], [22, { p: 'crbCastClap', gh: 1, sq: 0.92 }, 'snap'], [28, 'crbCastClap'], [38, { p: 'crbBigEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 140], [4, 40], [8, 60], [13, 40], [17, 0], [21, 0], [22, 420], [25, 80], [27, 0]],
    hits: [
      { f: 3, n: 2, seg: CRB_SMALL, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' },
      { f: 8, n: 2, seg: CRB_SMALL, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' },
      { f: 13, n: 2, seg: CRB_SMALL, pad: 22, dmg: 18, stun: 28, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'crbPinch', sfx: 'crbPinch' },
      { f: 22, n: 4, seg: CRB_CLAW_SH, pad: 30, dmg: 70, stun: 36, bstun: 16, kb: [920, -260], akb: [920, -280], wb: true, stop: 10, h: 'mid', fx: 'crbHuge', sfx: 'crbClaw', big: 2 },
    ],
    ev: [[3, 'crbCastFx'], [8, 'crbCastFx'], [13, 'crbCastFx'], [17, 'crbClawOpen'], [22, 'crbClapFx']],
    script(M, F, O, f) { crbHoldRel(M, F, O, f, 3, 21, 96, 0, 0.5, 'hitMid'); },
    cancel: ['X'], cw: [23, 40],
  },
});

// a onda curta de areia do Martelo de Garra: rente, corre um pouco e some; quem pega quica
PROJ.crbSandWave = {
  life: 22, hits: 1, noReflect: true, w: 70, h: 60,
  hit: { dmg: 30, stun: 22, bstun: 10, kb: [200, 520], akb: [200, 700], kd: true, gb: true, stop: 5, h: 'low', fx: 'crbSand', sfx: 'crbBurrow', chip: 2 },
  init(M, P, F) { P.x = F.x + F.face * 150; P.y = -30; P.vx = F.face * 700; },
  step(M, P) { P.x += P.vx * DT; P.vx *= 0.96; },
  box(P) { return [P.x - 36, -64, 72, 64]; },
};
