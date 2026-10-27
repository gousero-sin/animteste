// Monge da Gravidade — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// → empurrões de gravidade que avançam e arremessam; ↓ varreduras e esmagamento no chão; ↑ levita junto
// com o oponente e o crava de volta; ← a repulsão vira atração e a gravidade inverte de lado.
'use strict';

Object.assign(CHAR_DEFS.monk.poses, {
  // palmas
  mPalmBW: { hip: [-6, -74], ln: -4, hd: 2, hF: [40, -22], hB: [-14, 12], fF: [42, 0], fB: [-40, 0], glow: 0.6 },
  mPalmB: { hip: [14, -72], ln: 18, hd: 0, hF: [12, 12], hB: [80, -14], fF: [56, 0], fB: [-42, 0], glow: 0.9 },
  mLowPalmB: { hip: [2, -46], ln: 42, hd: -6, hF: [16, 36], hB: [76, 42], fF: [52, 0], fB: [-50, 0], glow: 0.8 },
  mRiseTwin: { hip: [6, -90], ln: -12, hd: -16, hF: [54, -60], hB: [44, -52], fF: [26, -22], fB: [-30, -8], glow: 1 },
  mAirTwin: { hip: [0, -92], ln: 14, hd: 0, hF: [76, -4], hB: [68, 10], fF: [20, -40], fB: [-16, -24], glow: 1 },
  mAirHammer: { hip: [0, -94], ln: -22, hd: -12, hF: [16, -72], hB: [4, -68], fF: [18, -34], fB: [-18, -22], glow: 1 },
  mHoldUp: { hip: [-2, -82], ln: -8, hd: -20, hF: [36, -72], hB: [22, -74], fF: [42, 0], fB: [-42, 0], glow: 1 },
  mThrowBack: { hip: [-10, -80], ln: -26, hd: -22, hF: [-30, -66], hB: [-50, -46], fF: [42, 0], fB: [-44, 0], glow: 1 },
  mGroundPalms: { hip: [8, -42], ln: 58, hd: 12, hF: [66, 72], hB: [52, 76], fF: [44, 0], fB: [-50, 0], glow: 1 },
  // chutes
  mKickB: { hip: [-8, -86], ln: -30, hd: 10, hF: [14, 16], hB: [-36, 6], fF: [-16, 0], fB: [94, -68], glow: 0.4 },
  mHeelUp: { hip: [-4, -94], ln: -18, hd: 4, hF: [26, 6], hB: [-34, 8], fF: [50, -152], fB: [-12, 0], glow: 0.7 },
  mHeelDown: { hip: [10, -78], ln: 22, hd: 10, hF: [30, 24], hB: [-30, 14], fF: [86, -30], fB: [-16, 0], glow: 0.9 },
  mLowSpin: { hip: [-4, -36], ln: 40, hd: -10, hF: [30, 52], hB: [-12, 58], fF: [30, 0], fB: [112, -14], glow: 0.6 },
  mShinSpin: { hip: [-4, -48], ln: 30, hd: -8, hF: [30, 46], hB: [-12, 52], fF: [28, 0], fB: [108, -46], glow: 0.7 },
  mKneeSpin: { hip: [-4, -60], ln: 22, hd: -6, hF: [30, 40], hB: [-14, 44], fF: [26, 0], fB: [104, -76], glow: 0.8 },
  mScoop: { hip: [-6, -72], ln: -26, hd: 8, hF: [20, 24], hB: [-32, 10], fF: [78, -80], fB: [-14, 0], glow: 0.6 },
  mLevKick1: { hip: [0, -110], ln: -26, hd: 6, hF: [12, -8], hB: [-30, -18], fF: [96, -86], fB: [-18, -44], glow: 0.8 },
  mLevKick2: { hip: [0, -110], ln: -26, hd: 6, hF: [12, -8], hB: [-30, -18], fF: [-8, -46], fB: [96, -98], glow: 0.8 },
  mDropKick: { hip: [0, -100], ln: -46, hd: 12, hF: [-14, -30], hB: [-32, -12], fF: [104, -78], fB: [96, -60], glow: 0.9 },
  mAirKickUp: { hip: [0, -100], ln: -42, hd: 14, hF: [-10, -20], hB: [-30, 0], fF: [56, -172], fB: [-20, -52], glow: 0.8 },
  mAirAxe: { hip: [0, -100], ln: 22, hd: 16, hF: [22, 10], hB: [-30, -10], fF: [72, -24], fB: [-20, -58], glow: 1 },
  mMule: { hip: [10, -64], ln: 64, hd: 22, hF: [44, 64], hB: [32, 68], fF: [-74, -92], fB: [-98, -72], glow: 0.8 },
});

const MKC_F = ['eF', 'hF'], MKC_B = ['eB', 'hB'], MKC_LF = ['kF', 'fF'], MKC_LB = ['kB', 'fB'];
const MKC_LIM = () => ARENA.half - ARENA.wallPad;

// segura o monge no ar perto do oponente (levitação): anda até `gap` dele e acompanha a altura com folga `dy`
function mkHover(F, O, gap, dy, maxV) {
  chaseTo(F, O, gap, maxV);
  F.vy = clamp((O.y + dy - F.y) * 8, -720, 480);
}

Object.assign(MOVES.monk, {
  // ---------- leve: etapa 2 ----------
  // → leve › → leve: a outra palma, deslizando atrás do empurrão
  LF2: {
    name: 'Palma Gêmea', s: 6, a: 3, r: 14,
    anim: [[0, 'mGlidePalm'], [3, { p: 'mPalmBW', hip: [-2, -80] }, 'o'], [6, { p: 'mPalmB', gh: 0.6 }, 'snap'], [9, { p: 'mPalmB', gh: 0.2 }], [15, { p: 'mPalmB', hip: [12, -78], gh: 0 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [7, 140], [10, 0]],
    hits: [{ f: 6, n: 3, seg: MKC_B, pad: 24, dmg: 30, stun: 21, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'gravity', sfx: 'L' }],
  },
  // ↓ leve › ↓ leve: palma rasante com a mão de trás
  LD2: {
    name: 'Palma Rasante', s: 6, a: 3, r: 15,
    anim: [[0, 'mLowPalm'], [3, { p: 'mLiftW', hB: [26, 30] }, 'o'], [6, { p: 'mLowPalmB', gh: 0.5 }, 'snap'], [9, 'mLowPalmB'], [16, 'mLiftW', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MKC_B, pad: 20, dmg: 30, stun: 21, bstun: 11, kb: [170, 0], stop: 4, h: 'low', fx: 'gravity', sfx: 'L' }],
  },
  // ↑ leve › ↑ leve: sobe flutuando atrás de quem foi erguido e empurra com as duas palmas
  LU2: {
    name: 'Ascensão Gêmea', s: 6, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'mLift'], [2, { p: 'mGather', hip: [0, -70] }, 'o'], [6, { p: 'mRiseTwin', gh: 0.6 }, 'snap'], [10, { p: 'mRiseTwin', gh: 0.2 }], [18, { p: 'mFloat', gh: 0 }, 'o'], [28, 'mFloat', 'sine']],
    script(M, F, O, f) { if (f === 3) leapAfter(F, O, -860, 320); },
    hits: [{ f: 6, n: 4, seg: [MKC_F, MKC_B], pad: 26, dmg: 30, stun: 26, bstun: 11, kb: [60, -520], akb: [60, -560], floaty: 0.7, stop: 4, h: 'high', fx: 'gravityUp', sfx: 'L', jp: 0 }],
  },
  // ← leve › ← leve: a repulsão vira atração — a mão estica e o puxa de volta
  LB2: {
    name: 'Atração', s: 7, a: 4, r: 17,
    anim: [[0, 'mRepel'], [3, { p: 'mPushW', hip: [-10, -76] }, 'o'], [7, { p: 'mReach', gh: 0.4, glow: 1 }, 'snap'], [11, { p: 'mClench', glow: 1 }, 'o'], [18, { p: 'mClench', hip: [-12, -74] }], [28, 'ready', 'sine']],
    hits: [{ f: 7, n: 4, box: [36, -210, 300, 210], dmg: 30, stun: 28, bstun: 12, kb: [0, 0], pullTo: 84, stop: 5, h: 'mid', fx: 'gravity', sfx: 'gravHit' }],
    ev: [[7, 'gravPull']],
  },

  // ---------- leve: combos fluidos por direção ----------
  // → leve ×3: avalanche de palmas avançando; a última é uma onda que arremessa na horizontal
  LCF: {
    name: 'Avalanche Gravitacional', s: 3, a: 31, r: 18, multi: true,
    anim: [
      [0, 'ready'], [1, 'mPalmW', 'o'], [3, { p: 'mPalm', gh: 0.6 }, 'snap'], [6, { p: 'mPalmBW', gh: 0.2 }, 'o'], [8, { p: 'mPalmB', gh: 0.6 }, 'snap'],
      [11, { p: 'mElbowW', gh: 0.2 }, 'o'], [13, { p: 'mElbow', gh: 0.6 }, 'snap'], [17, { p: 'mPushW', gh: 0.1 }, 'o'], [20, { p: 'mPush', gh: 0.6 }, 'snap'],
      [24, { p: 'mPushW', hip: [-16, -70], gh: 0, glow: 1 }, 'o'], [28, { p: 'mSpread', glow: 1 }, 'o'],
      [30, { p: 'mPush', hip: [26, -66], ln: 28, gh: 1, glow: 1 }, 'snap'], [36, { p: 'mPush', hip: [22, -68], gh: 0.4 }], [52, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 240], [22, 200], [26, 40], [29, 420], [33, 0]],
    script(M, F, O, f) { if (f < 28) chaseTo(F, O, 88, 520); },
    hits: [
      { f: 3, n: 2, seg: MKC_F, pad: 24, dmg: 20, stun: 18, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'gravity', sfx: 'L' },
      { f: 8, n: 2, seg: MKC_B, pad: 24, dmg: 20, stun: 18, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'gravity', sfx: 'L' },
      { f: 13, n: 3, seg: ['sh', 'eF', 'hF'], pad: 24, dmg: 22, stun: 20, bstun: 10, kb: [50, 0], stop: 4, h: 'high', fx: 'rock', sfx: 'rock' },
      { f: 20, n: 3, seg: [MKC_F, MKC_B], pad: 26, dmg: 24, stun: 24, bstun: 12, kb: [40, 0], stop: 4, h: 'mid', fx: 'gravity', sfx: 'gravHit' },
      { f: 30, n: 4, seg: [MKC_F, MKC_B], pad: 30, dmg: 46, stun: 34, bstun: 16, kb: [980, -260], akb: [980, -300], wb: true, stop: 10, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[12, 'rockSpin'], [30, 'gravPulse']],
    cancel: ['X'], cw: [32, 44],
  },
  // ↓ leve ×3: palmas baixas, varredura que tira do chão e a gravidade esmaga de volta (quica no chão)
  LCD: {
    name: 'Gravidade Esmagadora', s: 3, a: 25, r: 20, multi: true,
    anim: [
      [0, 'mLowPalm'], [1, { p: 'mLiftW', hF: [30, 30] }, 'o'], [3, { p: 'mLowPalm', gh: 0.6 }, 'snap'], [6, { p: 'mLiftW', gh: 0.2 }, 'o'], [8, { p: 'mLowPalmB', gh: 0.6 }, 'snap'],
      [11, { p: 'crouch', gh: 0.1, glow: 0.6 }, 'o'], [14, { p: 'mSweep', gh: 0.7 }, 'snap'], [17, { p: 'mSweep', gh: 0.2 }],
      [19, { p: 'mHoldUp', hip: [0, -86], glow: 1, gh: 0 }, 'o'], [22, { p: 'mHoldUp', hip: [0, -92] }], [24, { p: 'mGroundPalms', gh: 0.8 }, 'snap'], [30, 'mGroundPalms'], [48, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [12, 160], [16, 0]],
    script(M, F, O, f) { if (f < 18) chaseTo(F, O, 84, 460); },
    hits: [
      { f: 3, n: 2, seg: MKC_F, pad: 20, dmg: 20, stun: 18, bstun: 10, kb: [50, 0], stop: 3, h: 'low', fx: 'gravity', sfx: 'L' },
      { f: 8, n: 2, seg: MKC_B, pad: 20, dmg: 20, stun: 20, bstun: 10, kb: [50, 0], stop: 3, h: 'low', fx: 'gravity', sfx: 'L' },
      { f: 14, n: 3, seg: MKC_LF, pad: 22, dmg: 24, stun: 30, bstun: 12, kb: [60, -600], akb: [60, -600], kd: true, floaty: 0.7, stop: 4, h: 'low', fx: 'gravity', sfx: 'K' },
      { f: 24, n: 4, box: [10, -250, 190, 250], dmg: 52, stun: 30, bstun: 16, kb: [120, -300], akb: [120, 1150], gb: true, stop: 10, h: 'high', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[19, 'gravPulse'], [24, 'gravStomp']],
    cancel: ['X'], cw: [28, 40],
  },
  // ↑ leve ×3: levita junto com o oponente, palmas no ar e as duas mãos o cravam no chão (quica)
  LCU: {
    name: 'Ascensão e Queda', s: 3, a: 26, r: 16, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mFloat'], [1, { p: 'mPalmW', hip: [0, -90], fF: [22, -40], fB: [-10, -20] }, 'o'], [3, { p: 'mAirPalm', gh: 0.6 }, 'snap'],
      [6, { p: 'mPalmBW', hip: [0, -90], fF: [22, -40], fB: [-10, -20], gh: 0.2 }, 'o'], [8, { p: 'mAirTwin', gh: 0.6 }, 'snap'],
      [11, { p: 'tuck', glow: 0.8, gh: 0.1 }, 'o'], [14, { p: 'mKnee', gh: 0.6 }, 'snap'], [17, { p: 'mKnee', gh: 0.2 }],
      [20, { p: 'mAirHammer', gh: 0 }, 'o'], [24, { p: 'mAirHammer', hip: [0, -98] }], [26, { p: 'mDivePalms', gh: 1 }, 'snap'], [32, { p: 'mDivePalms', gh: 0.4 }], [45, 'mFloat', 'sine'],
    ],
    script(M, F, O, f) {
      if (f < 21) mkHover(F, O, 66, 18, 520);
      else if (f < 26) { chaseTo(F, O, 50, 400); F.vy = clamp((O.y - 70 - F.y) * 8, -720, 200); }
      else if (f === 26) F.vy = 900;
    },
    hits: [
      { f: 3, n: 2, seg: MKC_F, pad: 24, dmg: 22, stun: 30, kb: [40, -320], akb: [40, -300], floaty: 0.45, stop: 3, h: 'high', fx: 'gravity', sfx: 'L', jp: 0 },
      { f: 8, n: 2, seg: [MKC_F, MKC_B], pad: 26, dmg: 22, stun: 30, kb: [40, -300], akb: [40, -280], stop: 3, h: 'high', fx: 'gravity', sfx: 'L', jp: 0 },
      { f: 14, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 24, stun: 32, kb: [30, -360], akb: [30, -340], stop: 4, h: 'mid', fx: 'gravityUp', sfx: 'K', jp: 0 },
      { f: 26, n: 4, seg: [MKC_F, MKC_B], pad: 30, dmg: 54, stun: 30, kb: [100, -300], akb: [100, 1250], gb: true, stop: 10, h: 'high', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[12, 'rockSpin'], [26, 'gravPulse']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'gravLand', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [28, 40],
  },
  // ← leve ×3: ergue o oponente, a gravidade inverte e ele passa por cima do monge para o outro lado
  LCB: {
    name: 'Inversão Gravitacional', s: 4, a: 30, r: 18, multi: true, noPush: [4, 26],
    anim: [
      [0, 'mClench'], [2, { p: 'mLiftW', glow: 1 }, 'o'], [4, { p: 'mLiftMid', gh: 0.5 }, 'snap'], [8, { p: 'mHoldUp', gh: 0.2 }, 'o'],
      [13, { p: 'mHoldUp', hip: [-4, -88], hd: -26 }, 'sine'], [18, { p: 'mThrowBack', gh: 0 }, 'o'], [21, { p: 'mPalmW', glow: 1 }, 'o'],
      [24, { p: 'mPalm', gh: 0.6 }, 'snap'], [27, { p: 'mPushW', gh: 0.1 }, 'o'], [31, { p: 'mPush', hip: [24, -66], ln: 26, gh: 1 }, 'snap'], [36, { p: 'mPush', gh: 0.3 }], [52, { p: 'ready', gh: 0 }, 'sine'],
    ],
    script(M, F, O, f) {
      const lim = MKC_LIM();
      if (f === 6) F.arc = { x0: O.x, y0: O.y, x1: clamp(F.x - F.face * 96, -lim, lim), face: F.face };
      const a = F.arc;
      if (!a || f < 6 || f > 20) return;
      const u = Ease.sine((f - 6) / 14);
      O.x = lerp(a.x0, a.x1, u);
      O.y = Math.min(-2, lerp(a.y0, -30, u) - Math.sin(u * Math.PI) * 250);
      O.vx = 0; O.vy = 0;
      if (f === 13) F.face = -a.face;
      if (f === 20) { O.face = sgn(F.x - O.x) || -F.face; F.arc = null; }
    },
    hits: [
      { f: 4, n: 3, box: [20, -230, 190, 230], dmg: 22, stun: 60, kb: [0, -360], akb: [0, -360], floaty: 0.35, stop: 4, h: 'mid', fx: 'gravityUp', sfx: 'gravHit', jp: 0 },
      { f: 13, n: 2, box: [-90, -380, 180, 200], dmg: 20, stun: 40, kb: [0, 0], akb: [0, -100], stop: 5, h: 'mid', fx: 'gravityBig', sfx: 'gravHit', jp: 0 },
      { f: 24, n: 2, seg: MKC_F, pad: 26, dmg: 24, stun: 28, kb: [60, -200], akb: [60, -220], stop: 4, h: 'high', fx: 'gravity', sfx: 'L', jp: 0 },
      { f: 31, n: 4, seg: [MKC_F, MKC_B], pad: 30, dmg: 52, stun: 34, bstun: 16, kb: [860, -520], akb: [860, -520], stop: 10, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[4, 'gravPulse'], [13, 'gravFlip'], [31, 'gravPulse']],
    cancel: ['X'], cw: [33, 44],
  },

  // ---------- chute: etapa 2 ----------
  // chute › chute: desliza e gira o outro pé
  K2: {
    name: 'Chute Gêmeo', s: 7, a: 4, r: 16,
    anim: [[0, 'mKick'], [3, { p: 'kickChamber', hip: [0, -92], glow: 0.4 }, 'o'], [7, { p: 'mKickB', gh: 0.6 }, 'snap'], [11, { p: 'mKickB', gh: 0.2 }], [18, { p: 'mGlide', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 140], [11, 0]],
    script(M, F, O, f) { if (f < 6) chaseTo(F, O, 96, 620); },
    hits: [{ f: 7, n: 4, seg: MKC_LB, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [280, 0], stop: 5, h: 'mid', fx: 'gravity', sfx: 'K' }],
  },
  // → chute › → chute: voa atrás do empurrão com a joelhada
  KF2: {
    name: 'Joelho Cometa', s: 7, a: 4, r: 17,
    anim: [[0, 'mFloatKick'], [3, { p: 'mGlide', glow: 0.8 }, 'o'], [7, { p: 'mKnee', hip: [14, -96], gh: 0.8 }, 'snap'], [11, { p: 'mKnee', gh: 0.3 }], [19, { p: 'mGlide', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 820], [8, 220], [11, 0]],
    script(M, F, O, f) { if (f < 7) chaseTo(F, O, 80, 900); },
    hits: [{ f: 7, n: 4, seg: ['hip', 'kF'], pad: 26, dmg: 40, stun: 22, bstun: 13, kb: [300, 0], stop: 5, h: 'mid', fx: 'gravity', sfx: 'K' }],
  },
  // ↓ chute › ↓ chute: rasteira giratória que pega quem ainda está caindo
  KD2: {
    name: 'Rasteira em Espiral', s: 5, a: 4, r: 17,
    anim: [[0, 'mSweep'], [2, { p: 'crouch', glow: 0.5 }, 'o'], [5, { p: 'mLowSpin', gh: 0.7 }, 'snap'], [9, { p: 'mLowSpin', gh: 0.2 }], [17, { p: 'crouch', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 0]],
    script(M, F, O, f) { if (f < 5) chaseTo(F, O, 92, 500); },
    hits: [{ f: 5, n: 4, seg: MKC_LB, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [120, -380], akb: [100, -420], stop: 5, h: 'low', fx: 'gravity', sfx: 'K' }],
  },
  // ↑ chute › ↑ chute: dispara para cima atrás do lançado com a joelhada
  KU2: {
    name: 'Joelhada Lunar', s: 6, a: 5, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'mRiseSpread'], [2, { p: 'tuck', glow: 1 }, 'o'], [6, { p: 'mKnee', gh: 0.8 }, 'snap'], [11, { p: 'mKnee', hip: [8, -104], gh: 0.3 }], [19, { p: 'mFloat', gh: 0 }, 'o'], [29, 'mFloat', 'sine']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1240, 520); },
    hits: [{ f: 6, n: 5, seg: ['hip', 'kF', 'fF'], pad: 28, dmg: 40, stun: 30, kb: [40, -520], akb: [40, -520], floaty: 0.6, stop: 5, h: 'mid', fx: 'gravityUp', sfx: 'K', jp: 0 }],
  },
  // ← chute › ← chute: gira o calcanhar e a gravidade o puxa de volta
  KB2: {
    name: 'Gancho Gravitacional', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'mBackKick', turn: 2 }], [2, { p: 'kickChamber', turn: 2.4, glow: 1 }, 'o'], [6, { p: 'mBackKick', turn: 3, gh: 0.6, glow: 1 }, 'snap'], [10, { p: 'mBackKick', turn: 3.15, gh: 0.2 }], [17, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }]],
    hits: [{ f: 6, n: 4, box: [30, -200, 280, 200], dmg: 40, stun: 28, bstun: 13, kb: [0, 0], pullTo: 88, stop: 5, h: 'mid', fx: 'gravity', sfx: 'K' }],
    ev: [[6, 'gravPull']],
  },

  // ---------- chute: combos fluidos ----------
  // chute ×3: tufão de chutes levitando com pedras em órbita e uma voadora dupla
  KC: {
    name: 'Tufão de Pedras', s: 4, a: 30, r: 20, multi: true,
    anim: [
      [0, 'mKickB'], [2, { p: 'kickChamber', hip: [0, -100], glow: 0.8 }, 'o'], [4, { p: 'mLevKick1', gh: 0.6 }, 'snap'],
      [7, { p: 'kickChamber', hip: [0, -104], turn: 0.5, gh: 0.2 }, 'i2'], [10, { p: 'mBackKick', hip: [6, -100], turn: 1, gh: 0.6 }, 'snap'],
      [13, { p: 'kickChamber', hip: [0, -104], turn: 1.5, gh: 0.2 }, 'i2'], [16, { p: 'mLevKick2', turn: 2, gh: 0.6 }, 'snap'],
      [19, { p: 'kickChamber', hip: [0, -104], turn: 2.5, gh: 0.2 }, 'i2'], [22, { p: 'mBackKick', hip: [6, -100], turn: 3, gh: 0.6 }, 'snap'],
      [26, { p: 'tuck', hip: [0, -104], turn: 4, glow: 1, gh: 0 }, 'o'], [30, { p: 'mDropKick', turn: 4, gh: 1 }, 'snap'], [36, { p: 'mDropKick', turn: 4, gh: 0.4 }], [54, { p: 'ready', turn: 4, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 200], [26, 200], [29, 460], [34, 0]],
    script(M, F, O, f) { if (f < 26) chaseTo(F, O, 92, 520); },
    hits: [
      { f: 4, n: 3, seg: MKC_LF, pad: 22, dmg: 22, stun: 20, bstun: 10, kb: [50, 0], stop: 3, h: 'mid', fx: 'gravity', sfx: 'K' },
      { f: 10, n: 3, seg: MKC_LB, pad: 22, dmg: 22, stun: 20, bstun: 10, kb: [50, 0], stop: 3, h: 'mid', fx: 'rock', sfx: 'rock' },
      { f: 16, n: 3, seg: MKC_LB, pad: 22, dmg: 22, stun: 20, bstun: 10, kb: [50, 0], stop: 3, h: 'high', fx: 'gravity', sfx: 'K' },
      { f: 22, n: 3, seg: MKC_LB, pad: 22, dmg: 24, stun: 24, bstun: 12, kb: [40, 0], stop: 4, h: 'mid', fx: 'rock', sfx: 'rock' },
      { f: 30, n: 4, seg: [MKC_LF, MKC_LB], pad: 26, dmg: 52, stun: 34, bstun: 16, kb: [820, -380], akb: [820, -380], stop: 10, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[4, 'rockSpin'], [16, 'rockSpin'], [30, 'gravPulse']],
    cancel: ['X'], cw: [32, 46],
  },
  // → chute ×3: chutes avançando e uma voadora carregada de gravidade que arremessa (quica na parede)
  KCF: {
    name: 'Cometa Gravitacional', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'mKnee'], [1, { p: 'kickChamber', glow: 0.5 }, 'o'], [3, { p: 'mKick', gh: 0.6 }, 'snap'], [6, { p: 'kickChamber', gh: 0.2 }, 'o'], [9, { p: 'mKickB', gh: 0.6 }, 'snap'],
      [12, { p: 'mGlide', gh: 0.2 }, 'o'], [15, { p: 'mKnee', gh: 0.6 }, 'snap'], [18, { p: 'mKnee', gh: 0.2 }],
      [21, { p: 'kickChamber', hip: [-8, -90], glow: 1, gh: 0 }, 'o'], [25, { p: 'tuck', glow: 1 }, 'o'], [27, { p: 'mFloatKick', glow: 1, gh: 1 }, 'snap'], [33, { p: 'mFloatKick', gh: 0.4 }], [54, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 260], [20, 220], [24, 0], [26, 760], [32, 120], [36, 0]],
    impulse: [[25, -320]],
    script(M, F, O, f) { if (f < 21) chaseTo(F, O, 88, 560); },
    hits: [
      { f: 3, n: 3, seg: MKC_LF, pad: 22, dmg: 26, stun: 20, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'gravity', sfx: 'K' },
      { f: 9, n: 3, seg: MKC_LB, pad: 22, dmg: 26, stun: 20, bstun: 10, kb: [70, 0], stop: 3, h: 'mid', fx: 'gravity', sfx: 'K' },
      { f: 15, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 26, stun: 24, bstun: 12, kb: [50, 0], stop: 4, h: 'mid', fx: 'gravity', sfx: 'K' },
      { f: 27, n: 5, seg: MKC_LF, pad: 26, dmg: 56, stun: 34, bstun: 16, kb: [1000, -260], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[21, 'gravPulse'], [27, 'rockSpin']],
    cancel: ['X'], cw: [32, 46],
  },
  // ↓ chute ×3: rasteiras em espiral, chute que tira do chão e o calcanhar o crava de volta (quica)
  KCD: {
    name: 'Calcanhar Gravitacional', s: 3, a: 30, r: 18, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'mLowSpin'], [1, { p: 'crouch', glow: 0.5 }, 'o'], [3, { p: 'mShinSpin', gh: 0.6 }, 'snap'],
      [6, { p: 'crouch', turn: 1, gh: 0.3 }, 'i2'], [10, { p: 'mKneeSpin', turn: 2, gh: 0.6 }, 'snap'], [13, { p: 'crouch', turn: 2 }, 'o'],
      [17, { p: 'mScoop', turn: 2, gh: 0.6 }, 'snap'], [20, { p: 'mGather', turn: 2, glow: 1, gh: 0 }, 'o'], [24, { p: 'mHeelUp', turn: 2, hip: [0, -98] }, 'o'],
      [29, { p: 'mAirAxe', turn: 2, gh: 1 }, 'snap'], [35, { p: 'mAirAxe', turn: 2, gh: 0.4 }], [48, { p: 'mFloat', turn: 2, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [2, 220], [16, 160], [19, 0]],
    script(M, F, O, f) {
      if (f < 19) chaseTo(F, O, 90, 460);
      else if (f >= 21 && f < 29) { chaseTo(F, O, 52, 360); F.vy = clamp((O.y - 60 - F.y) * 8, -760, 240); }
      else if (f === 29) F.vy = 600;
    },
    hits: [
      { f: 3, n: 3, seg: MKC_LB, pad: 26, dmg: 24, stun: 28, kb: [70, -380], akb: [70, -380], stop: 3, h: 'low', fx: 'gravity', sfx: 'K', jp: 0 },
      { f: 10, n: 3, seg: MKC_LB, pad: 26, dmg: 24, stun: 28, kb: [70, -400], akb: [70, -400], stop: 3, h: 'low', fx: 'gravity', sfx: 'K', jp: 0 },
      { f: 17, n: 3, seg: MKC_LF, pad: 24, dmg: 26, stun: 32, kb: [40, -640], akb: [40, -640], stop: 4, h: 'mid', fx: 'gravityUp', sfx: 'K', jp: 0 },
      { f: 29, n: 5, seg: [MKC_LF, ['hip', 'kF']], pad: 28, dmg: 56, stun: 30, kb: [120, -300], akb: [120, 1150], gb: true, stop: 10, h: 'high', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[3, 'rockSpin'], [22, 'gravPulse']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'gravLand', o: {}, mv: 'KCD' }); },
    cancel: ['X'], cw: [31, 44],
  },
  // ↑ chute ×3: dança lunar — chutes flutuando ao lado do oponente e um chute lunar que o manda às estrelas
  KCU: {
    name: 'Dança Lunar', s: 3, a: 28, r: 18, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'mKnee'], [1, { p: 'tuck', glow: 0.8 }, 'o'], [3, { p: 'mLevKick1', hip: [0, -96], gh: 0.6 }, 'snap'],
      [6, { p: 'tuck', gh: 0.2 }, 'o'], [9, { p: 'mLevKick2', hip: [0, -96], gh: 0.6 }, 'snap'], [12, { p: 'tuck', gh: 0.2 }, 'o'],
      [15, { p: 'mAirKickUp', gh: 0.6 }, 'snap'], [19, { p: 'tuck', rot: -120, glow: 1, gh: 0.3 }, 'o'], [24, { p: 'tuck', rot: -300, gh: 0.3 }],
      [27, { p: 'mFlipKick', rot: -360, gh: 1, glow: 1 }, 'snap'], [33, { p: 'mFlipKick', rot: -380, gh: 0.4 }], [46, { p: 'mFloat', rot: -360, gh: 0 }, 'sine'],
    ],
    script(M, F, O, f) {
      if (f < 19) mkHover(F, O, 70, 30, 520);
      else if (f < 27) { chaseTo(F, O, 60, 420); F.vy = clamp((O.y + 70 - F.y) * 8, -720, 480); }
    },
    hits: [
      { f: 3, n: 3, seg: MKC_LF, pad: 24, dmg: 24, stun: 30, kb: [40, -320], akb: [40, -300], floaty: 0.5, stop: 3, h: 'high', fx: 'gravity', sfx: 'K', jp: 0 },
      { f: 9, n: 3, seg: MKC_LB, pad: 24, dmg: 24, stun: 30, kb: [40, -320], akb: [40, -300], stop: 3, h: 'high', fx: 'gravity', sfx: 'K', jp: 0 },
      { f: 15, n: 3, seg: MKC_LF, pad: 26, dmg: 26, stun: 32, kb: [30, -360], akb: [30, -360], stop: 4, h: 'high', fx: 'gravityUp', sfx: 'K', jp: 0 },
      { f: 27, n: 5, seg: MKC_LF, pad: 28, dmg: 56, stun: 36, kb: [220, -1150], akb: [220, -1150], stop: 10, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[3, 'rockSpin'], [27, 'gravPulse']],
    cancel: ['X'], cw: [29, 42],
  },
  // ← chute ×3: crava o oponente, salta por cima dele e acerta um coice duplo do outro lado
  KCB: {
    name: 'Órbita Invertida', s: 3, a: 31, r: 18, multi: true, noPush: [5, 24],
    anim: [
      [0, 'ready'], [1, { p: 'kickChamber', glow: 0.6 }, 'o'], [3, { p: 'mKick', gh: 0.6 }, 'snap'], [6, { p: 'mGather', glow: 1, gh: 0 }, 'o'],
      [9, { p: 'tuck', rot: 60, glow: 1, gh: 0.4 }, 'o'], [14, { p: 'tuck', rot: 180, gh: 0.5 }], [19, { p: 'tuck', rot: 320, gh: 0.4 }], [22, { p: 'mLandSoft', rot: 360, gh: 0 }, 'o'],
      [25, { p: 'mGather', rot: 360, glow: 1 }, 'o'], [29, { p: 'mMule', rot: 360, gh: 1, glow: 1 }, 'snap'], [35, { p: 'mMule', rot: 360, gh: 0.3 }], [52, { p: 'ready', rot: 360, gh: 0 }, 'sine'],
    ],
    script(M, F, O, f) {
      const lim = MKC_LIM();
      if (f === 8) {
        const side = O.x >= F.x ? 1 : -1;
        let x1 = O.x + side * 84;
        if (Math.abs(x1) > lim) x1 = F.x; // encostado na parede: só salta no lugar
        F.arc = { x0: F.x, x1 };
      }
      const a = F.arc;
      if (!a || f < 8 || f > 21) return;
      const u = (f - 8) / 13;
      F.x = lerp(a.x0, a.x1, Ease.sine(u));
      F.y = Math.min(0, -Math.sin(u * Math.PI) * 210);
      F.vx = 0; F.vy = 0;
      if (f === 21) { F.y = 0; F.arc = null; }
      if (f === 36) F.face = sgn(O.x - F.x) || F.face; // depois do coice vira para o oponente
    },
    hits: [
      { f: 3, n: 3, seg: MKC_LF, pad: 24, dmg: 30, stun: 44, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'gravityBig', sfx: 'gravHit' },
      { f: 14, n: 3, box: [-70, 0, 140, 190], dmg: 32, stun: 34, kb: [0, 0], stop: 4, h: 'high', fx: 'gravity', sfx: 'K' },
      { f: 29, n: 5, seg: [['kF', 'fF'], ['kB', 'fB']], pad: 28, dmg: 66, stun: 34, bstun: 16, kb: [900, -420], akb: [900, -420], stop: 10, h: 'mid', fx: 'gravityHuge', sfx: 'gravHit', big: 2 },
    ],
    ev: [[3, 'gravPulse'], [9, 'gravFlip'], [29, 'rockSpin']],
    cancel: ['X'], cw: [31, 44],
  },
});
