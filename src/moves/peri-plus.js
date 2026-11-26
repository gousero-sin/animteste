// Peri, o Cometa — golpes por direção, Impacto (↓ pesado), Chicote de Poeira (← pesado), aéreos de ↓ e o combo neutro.
//   → leve   Passo de Periélio   passo longo em curva, a palma chega por fora
//   ↑ leve   Mão em Arco         a mão sobe em arco da frente do peito até acima da cabeça: lança
//   ↓ leve   Risco no Chão       deita na frente e a mão risca o chão até a canela dele
//   ← leve   Volta Curta         o dorso da mão bate e ele já sai em curva para trás
//   ↓ pesado Impacto             pulinho curto e cai como meteoro: a cratera quica quem está na frente
//   ← pesado Chicote de Poeira   meia volta: a cauda larga varre por cima e traz o oponente
//   → chute  Voadora Rasante     desliza de lado com a perna da frente esticada
//   ↑ chute  Joelho de Subida    o joelho sobe com o corpo todo: lança
//   ← chute  Calcanhar em Elipse gira de costas e o calcanhar fecha a elipse
//   no ar ↓  Lasca que Desce · Núcleo (mergulho de cabeça, cratera) · Pé de Cauda (pisão em diagonal que quica)
//   LC       Três Passagens      bate pela frente, passa por cima, bate pelas costas e volta rente ao chão para a frente
'use strict';

// segura o oponente de pé onde está (atordoado e sem deslizar) enquanto Peri dá a volta nele
function cmtPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !cmtCanHold(F, O)) return false;
  if (O.y < -2) { cmtHoldAt(O, O.x, O.y, 0.4, anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// corre rente ao chão de onde está até `gap` do outro lado do oponente (atravessa: é uma passagem, não um salto)
function cmtSkimThrough(M, F, O, f, f0, f1, gap) {
  if (f < f0 || f > f1) return;
  if (f === f0) {
    const side = sgn(O.x - F.x) || F.face, lim = cmtLim();
    F.cmtPx0 = F.x; F.cmtPx1 = clamp(O.x + side * gap, -lim, lim);
    F.face = side;
  }
  const u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  cmtGoTo(F, lerp(F.cmtPx0, F.cmtPx1, u), 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.noPush = 0; }
}

Object.assign(CHAR_DEFS.peri.poses, cmtPoses({
  // passo de periélio
  cmtStepW: { hip: [-10, -66], ln: 14, hd: -8, hF: [-4, 14], hB: [20, -6], fF: [30, 0], fB: [-44, 0] },
  cmtStep: { hip: [30, -60], ln: 36, hd: -18, hF: [58, -4], hB: [-40, 8], fF: [74, 0], fB: [-36, -8], glow: 0.5 },
  cmtStepEnd: { hip: [24, -64], ln: 28, hd: -14, hF: [44, 10], hB: [-34, 12], fF: [70, 0], fB: [-36, 0] },
  // mão em arco
  cmtArcW: { hip: [-4, -58], ln: 26, hd: -8, hF: [10, 40], hB: [-30, 20], fF: [36, 0], fB: [-40, 0] },
  cmtArc: { hip: [10, -80], ln: 8, hd: -16, hF: [54, -22], hB: [-30, 12], fF: [42, 0], fB: [-32, -6], glow: 0.6 },
  cmtArcTop: { hip: [6, -90], ln: -10, hd: -24, hF: [26, -58], hB: [-32, 4], fF: [40, 0], fB: [-26, -14], glow: 0.3 },
  // risco no chão
  cmtScratchW: { hip: [-6, -56], ln: 28, hd: -8, hF: [-10, 30], hB: [24, 10], fF: [36, 0], fB: [-42, 0] },
  cmtScratch: { hip: [16, -46], ln: 44, hd: -16, hF: [40, 44], hB: [-30, 8], fF: [64, 0], fB: [-46, 0], glow: 0.3 },
  // volta curta
  cmtLoopW: { hip: [-6, -70], ln: 4, hd: -6, hF: [-14, -6], hB: [24, 4], fF: [34, 0], fB: [-40, 0] },
  cmtLoop: { hip: [14, -70], ln: 18, hd: -10, hF: [58, -14], hB: [-30, 12], fF: [50, 0], fB: [-34, -4], glow: 0.4 },
  cmtLoopBack: { hip: [-18, -72], ln: -8, hd: 2, hF: [30, -2], hB: [-36, -12], fF: [24, 0], fB: [-50, -8] },
  // impacto
  cmtImpactW: { hip: [-4, -52], ln: 30, hd: -10, hF: [24, -30], hB: [-10, -34], fF: [34, 0], fB: [-36, 0], glow: 0.5 },
  cmtImpactAir: { hip: [0, -92], ln: 22, hd: -4, hF: [30, -40], hB: [-18, -44], fF: [34, -46], fB: [-12, -30], glow: 0.8 },
  cmtImpact: { hip: [12, -46], ln: 38, hd: 6, hF: [44, 44], hB: [-26, 34], fF: [52, 0], fB: [-40, 0], glow: 1 },
  // chicote de poeira (meia volta: x invertido sob turn 1)
  cmtWhipW: { hip: [-6, -72], ln: 8, hd: -6, hF: [30, -12], hB: [-20, 10], fF: [34, 0], fB: [-40, 0], glow: 0.3 },
  cmtWhip: { hip: [4, -78], ln: -18, hd: -6, hF: [-30, -34], hB: [-42, -10], fF: [38, 0], fB: [-42, 0], glow: 0.8 },
  cmtWhipEnd: { hip: [8, -74], ln: 10, hd: -8, hF: [36, -6], hB: [-28, 10], fF: [40, 0], fB: [-40, 0] },
  // voadora rasante
  cmtSlideW: { hip: [-10, -62], ln: 24, hd: -10, hF: [20, 20], hB: [-30, 10], fF: [30, 0], fB: [-46, 0] },
  cmtSlide: { hip: [8, -62], ln: -26, hd: 0, hF: [14, 10], hB: [-40, -6], fF: [88, -46], fB: [-34, 0], glow: 0.5 },
  cmtSlideEnd: { hip: [14, -64], ln: -6, hd: -6, hF: [24, 10], hB: [-34, 8], fF: [60, -14], fB: [-34, 0] },
  // joelho de subida
  cmtKneeW: { hip: [-4, -60], ln: 24, hd: -8, hF: [30, 20], hB: [-30, 16], fF: [34, 0], fB: [-40, 0] },
  cmtKnee: { hip: [10, -96], ln: -4, hd: -20, hF: [40, -30], hB: [-30, -6], fF: [32, -58], fB: [-10, -4], glow: 0.7 },
  cmtKneeTop: { hip: [4, -98], ln: -14, hd: -24, hF: [24, -50], hB: [-30, -14], fF: [24, -62], fB: [-14, -24] },
  // calcanhar em elipse (de costas sob turn 1: o pé de trás aponta para o oponente)
  cmtHeelW: { hip: [-4, -84], ln: -4, hd: -4, hF: [24, -6], hB: [-30, 6], fF: [30, -40], fB: [-30, 0] },
  cmtHeel: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 22], hB: [-6, 26], fF: [24, 0], fB: [-98, -72], glow: 0.5 },
  // no ar ↓
  cmtAirDownW: { hip: [0, -90], ln: -6, hd: -2, hF: [20, -40], hB: [-28, 0], fF: [22, -40], fB: [-12, -22] },
  cmtAirDown: { hip: [0, -88], ln: 30, hd: -14, hF: [50, 34], hB: [-30, 0], fF: [24, -36], fB: [-14, -16], glow: 0.5 },
  cmtCoreW: { hip: [0, -92], ln: -20, hd: 18, hF: [20, -50], hB: [0, -46], fF: [18, -44], fB: [-14, -30], glow: 0.7 },
  cmtStompW: { hip: [0, -92], ln: 6, hd: -6, hF: [28, -24], hB: [-26, -6], fF: [20, -54], fB: [-12, -36] },
  cmtStomp: { hip: [0, -90], ln: -10, hd: 4, hF: [24, -20], hB: [-30, -6], fF: [56, -6], fB: [-14, -40], glow: 0.5 },
  // três passagens: a bola apertada do arco por cima e a mão que desce do alto
  cmtVault: { hip: [0, -86], ln: 30, hd: 10, hF: [26, 20], hB: [10, 26], fF: [20, -46], fB: [0, -38], glow: 0.6 },
  cmtVaultHit: { hip: [0, -86], ln: 40, hd: -10, hF: [40, 40], hB: [-20, 24], fF: [14, -42], fB: [-6, -34], glow: 1 },
}));

Object.assign(MOVES.peri, {
  LF: {
    name: 'Passo de Periélio', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'cmtStepW', 'o'], [6, { p: 'cmtStep', gh: 0.6 }, 'snap'], [9, { p: 'cmtStep', gh: 0.3 }], [15, { p: 'cmtStepEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 600], [8, 220], [11, 0]],
    hits: [{ f: 6, n: 3, seg: CMT_HAND, pad: 20, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[3, 'cmtRunStart'], [6, 'cmtArcFx']],
  },
  LU: {
    name: 'Mão em Arco', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'cmtArcW', 'o'], [6, { p: 'cmtArc', gh: 0.6 }, 'snap'], [9, { p: 'cmtArcTop', gh: 0.5 }], [14, { p: 'cmtArcTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 4, seg: CMT_HAND, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[6, 'cmtArcFx']],
  },
  LD: {
    name: 'Risco no Chão', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'cmtScratchW', 'o'], [6, { p: 'cmtScratch', gh: 0.6 }, 'snap'], [9, 'cmtScratch'], [15, 'cmtScratchW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CMT_HAND, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'cmtDust', sfx: 'cmtDust' }],
    ev: [[6, 'cmtSweepFx']],
  },
  LB: {
    name: 'Volta Curta', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'cmtLoopW', 'o'], [5, { p: 'cmtLoop', gh: 0.7 }, 'snap'], [9, { p: 'cmtLoop', gh: 0.3 }], [14, { p: 'cmtLoopBack', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -440], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: CMT_HAND, pad: 20, dmg: 32, stun: 18, bstun: 12, kb: [280, 0], stop: 4, h: 'high', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[9, 'cmtArcFx']],
  },
  // impacto: pulinho curto para a frente e cai como meteoro; a cratera quica quem está na frente
  HD: {
    name: 'Impacto', s: 14, a: 5, r: 22,
    desc: 'Pulinho curto para a frente e cai com os dois pés como um meteoro: a cratera de gelo quica o oponente da frente para o alto.',
    anim: [[0, 'ready'], [4, { p: 'cmtImpactW', gh: 0.2 }, 'o'], [7, { p: 'cmtImpactAir', gh: 0.6 }, 'o'], [11, { p: 'cmtImpactAir', hip: [0, -96], gh: 0.8 }, 'sine'], [14, { p: 'cmtImpact', gh: 1, sq: 0.86 }, 'snap'], [19, { p: 'cmtImpact', gh: 0.3, sq: 1 }, 'o'], [28, 'cmtLand', 'o'], [41, 'ready', 'sine']],
    hits: [{ f: 14, n: 5, box: [-10, -110, 170, 110], dmg: 68, stun: 26, bstun: 14, kb: [220, -480], akb: [160, 900], gb: true, stop: 8, h: 'low', fx: 'cmtIce', sfx: 'cmtImpact', big: 1, chip: 4 }],
    ev: [[4, 'cmtFloorTouch'], [14, 'cmtCraterFx']],
    script(M, F, O, f) {
      if (f === 6) { F.cmtPx0 = F.x; F.cmtPx1 = F.x + F.face * 80; }
      if (f >= 6 && f <= 13) {
        const u = (f - 5) / 8;
        cmtGoTo(F, lerp(F.cmtPx0, F.cmtPx1, Ease.sine(u)), -Math.sin(Math.PI * u) * 110);
      }
      if (f === 14) { F.vx = 0; F.vy = 0; }
    },
  },
  // chicote de poeira: meia volta, a cauda larga passa por cima e traz o oponente para perto
  HB: {
    name: 'Chicote de Poeira', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'cmtWhipW', turn: 0, gh: 0.2 }, 'o'], [11, { p: 'cmtWhip', turn: 0.7, gh: 0.5 }, 'i2'], [15, { p: 'cmtWhip', turn: 1, gh: 1 }, 'snap'],
      [20, { p: 'cmtWhip', turn: 1.2, gh: 0.4 }], [27, { p: 'cmtWhipEnd', turn: 2 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 140], [16, 60], [20, 0]],
    hits: [{ f: 15, n: 5, box: [10, -200, 230, 170], dmg: 72, stun: 28, bstun: 16, kb: [0, 0], pullTo: 100, stop: 9, h: 'mid', fx: 'cmtDust', sfx: 'cmtDust', big: 1, chip: 3 }],
    ev: [[11, 'cmtTailWhip']],
  },
  KF: {
    name: 'Voadora Rasante', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'cmtSlideW', 'o'], [7, { p: 'cmtSlide', gh: 0.7 }, 'snap'], [13, { p: 'cmtSlide', gh: 0.3 }], [21, { p: 'cmtSlideEnd', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 120], [6, 620], [12, 220], [16, 0]],
    hits: [{ f: 7, n: 6, seg: CMT_LEG_HIP, pad: 22, dmg: 56, stun: 24, bstun: 14, kb: [540, 0], stop: 6, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh', big: 1 }],
    ev: [[3, 'cmtRunStart'], [7, 'cmtFootArc']],
  },
  KU: {
    name: 'Joelho de Subida', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'cmtKneeW', 'o'], [8, { p: 'cmtKnee', gh: 0.7 }, 'snap'], [12, { p: 'cmtKneeTop', gh: 0.4 }], [20, { p: 'cmtFall', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 60]],
    impulse: [[8, -760, 60]],
    hits: [{ f: 8, n: 5, seg: CMT_LEG_HIP, pad: 24, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'cmtKick', sfx: 'cmtWhoosh', big: 1 }],
    ev: [[4, 'cmtFloorTouch'], [8, 'cmtTailUpFx']],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Calcanhar em Elipse', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'cmtHeelW', turn: 0.5 }, 'i2'], [9, { p: 'cmtHeel', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'cmtHeel', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: CMT_HEEL_HIP, pad: 22, dmg: 58, stun: 24, bstun: 15, kb: [560, 0], stop: 6, h: 'high', fx: 'cmtKick', sfx: 'cmtWhoosh', big: 1 }],
    ev: [[9, 'cmtFootArc']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Lasca que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'cmtFall'], [3, 'cmtAirDownW', 'o'], [5, { p: 'cmtAirDown', gh: 0.5 }, 'snap'], [9, 'cmtAirDown'], [20, 'cmtFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: CMT_HAND, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'cmtChip', sfx: 'cmtTap' }],
    ev: [[5, 'cmtChipFx']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // núcleo: mergulha de cabeça, reto para baixo; a cratera fica no pouso
  JHD: {
    name: 'Núcleo', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, 'cmtFall'], [5, { p: 'cmtCoreW', gh: 0.3 }, 'o'], [8, { p: 'cmtDive', rot: 64, gh: 1, glow: 1 }, 'snap'], [22, { p: 'cmtDive', rot: 64, gh: 0.5, glow: 0.7 }], [34, { p: 'cmtFall', gh: 0, glow: 0 }, 'sine']],
    impulse: [[8, 1650, 80]],
    hits: [{ f: 8, n: 14, seg: [CMT_HEAD, CMT_HAND], pad: 26, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'cmtIce', sfx: 'cmtImpact', big: 1 }],
    ev: [[5, 'cmtGlowFx'], [8, 'cmtCometFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cmtCraterFx', o: { r: 80 }, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pé de Cauda', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'cmtFall'], [4, { p: 'cmtStompW' }, 'o'], [6, { p: 'cmtStomp', gh: 0.7 }, 'snap'], [22, { p: 'cmtStomp', gh: 0.4 }], [32, 'cmtFall', 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: CMT_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'cmtKick', sfx: 'cmtWhoosh' }],
    ev: [[6, 'cmtFootArc']],
  },
  // ---------- combo fluido neutro: Três Passagens ----------
  // bate pela frente, passa por cima (a mão desce do alto), bate pelas costas e volta rente ao chão para a frente
  LC: {
    name: 'Três Passagens', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'cmtElbow'], [1, { p: 'cmtJabW', gh: 0.2 }, 'o'], [3, { p: 'cmtJab', gh: 0.7 }, 'snap'], [5, 'cmtJab'],
      [7, { p: 'cmtCrouch', gh: 0.3 }, 'o'], [9, { p: 'cmtVault', rot: 70, gh: 0.6 }, 'o'], [12, { p: 'cmtVaultHit', rot: 150, gh: 1 }, 'sine'], [14, { p: 'cmtVault', rot: 90 }, 'sine'],
      [17, { p: 'cmtLand', rot: 0, sq: 0.9 }, 'o'], [19, { p: 'cmtElbowW', gh: 0.2 }, 'o'], [20, { p: 'cmtElbow', gh: 0.8 }, 'snap'], [22, 'cmtElbow'],
      [24, { p: 'cmtSkimW', gh: 0.3 }, 'o'], [26, { p: 'cmtSkim', gh: 1 }, 'snap'], [30, { p: 'cmtBrake', gh: 0.4 }, 'o'], [32, { p: 'cmtHeadW', gh: 0.5 }, 'o'],
      [34, { p: 'cmtHead', gh: 1 }, 'snap'], [39, 'cmtHead'], [46, { p: 'cmtHeadEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: CMT_HAND, pad: 22, dmg: 18, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' },
      { f: 11, n: 3, box: [-70, -30, 140, 200], dmg: 20, stun: 26, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'cmtIce', sfx: 'cmtIce' },
      { f: 20, n: 3, seg: CMT_ELB, pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cmtChip', sfx: 'cmtTap' },
      { f: 34, n: 4, seg: [CMT_HEAD, CMT_HAND], pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [880, -360], akb: [880, -380], wb: true, stop: 10, h: 'high', fx: 'cmtIce', sfx: 'cmtIce', big: 2 },
    ],
    noPush: [6, 33],
    ev: [[3, 'cmtChipFx'], [7, 'cmtFloorTouch'], [11, 'cmtHeadFx'], [26, 'cmtSkimFx'], [34, 'cmtHeadFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 560);
      if (!cmtCanHold(F, O)) return;
      cmtPin(M, F, O, f, 4, 33, 'hitMid');
      cmtArc(M, F, O, f, 7, 17, 0, Math.PI, 70, 200, 'io');
      cmtSkimThrough(M, F, O, f, 24, 30, 92);
      if (f === 31 || f === 32) F.face = sgn(O.x - F.x) || F.face;
      if (f >= 32 && f <= 35) F.vx = F.face * 260;
    },
    cancel: ['X'], cw: [35, 50],
  },
});
