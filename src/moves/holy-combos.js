// BlackHoly — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Em todos, o oponente termina PERTO:
// o último golpe crava no chão (gb) ou dá um quique curto; só o Passo que Dobra o Chão joga longe, na parede.
// Leve: → Passo que Dobra o Chão (três passos arrastados, o chão encolhe sob o oponente a cada um e o ombro fecha);
// ↓ Poeira de Estrela (a mão no chão levanta o pó em espiral nos tornozelos dele e a palma crava); ↑ Disco de Pé (a
// auréola vira roda de pé e leva o oponente para cima; ele sobe por dentro dela e desce martelando); ← Volta pelo Lado
// Escuro (encolhe até virar um ponto, reaparece atrás e estica o oponente de volta por onde passou).
// Chute: parado Auréola Girante (cinco chutes baixos com a auréola na cintura, como um bambolê de brasa); → Lente (o
// chute empurra, a imagem do oponente dobra em arco e os três chutes pegam "os três"); ↓ Maré Baixa (rasteira, o
// oponente fica esticado no chão em direção a ele e o calcanhar desce); ↑ Fora do Plano (joelho, os dois sobem na
// coluna do jato polar e ele desce com os dois pés); ← Órbita Capturada (giro: o oponente dá meia volta em torno dele,
// rente ao corpo, e sai do outro lado com o coice).
'use strict';

Object.assign(CHAR_DEFS.holy.poses, bhPoses({
  // ---------- etapas 2 ----------
  bhStep2W: { hip: [-10, -76], ln: 26, hd: 16, hF: [30, 20], hB: [-8, 28], fF: [34, 0], fB: [-40, 0], aux: 0, nk: 0 },
  bhStep2: { hip: [26, -70], ln: 36, hd: 8, hF: [14, 30], hB: [62, -10], fF: [76, 0], fB: [-40, 0], aux: 0, nk: 4, glow: 0.4 },
  bhLow2W: { hip: [-8, -58], ln: 34, hd: 18, hF: [20, 38], hB: [-4, 34], fF: [38, 0], fB: [-44, 0], aux: 0, nk: 0 },
  bhLow2: { hip: [12, -46], ln: 48, hd: 10, hF: [-14, 30], hB: [62, 30], fF: [58, 0], fB: [-50, 0], aux: 0, nk: 0, glow: 0.3 },
  bhLift2: { hip: [4, -94], ln: -10, hd: -14, hF: [44, -44], hB: [-22, 14], fF: [24, -40], fB: [-14, -22], aux: 4, nk: 0, glow: 0.6 },
  bhReel2W: { hip: [-4, -80], ln: 14, hd: 12, hF: [52, -14], hB: [-20, 24], fF: [38, 0], fB: [-38, 0], aux: 3, nk: 0, pl: 40, pa: 0 },
  bhReel2: { hip: [-16, -78], ln: -4, hd: 14, hF: [30, -4], hB: [-24, 20], fF: [30, 0], fB: [-46, 0], aux: 3, nk: 3, pl: 70, pa: 0, glow: 0.8 },
  bhKnee2W: { hip: [-8, -84], ln: 18, hd: 14, hF: [20, 26], hB: [-14, 30], fF: [30, 0], fB: [-20, -34], aux: 1, nk: 0 },
  bhKnee2: { hip: [10, -88], ln: 8, hd: 10, hF: [-8, 30], hB: [-22, 26], fF: [-14, 0], fB: [72, -58], aux: 1, nk: 1 },
  bhHeel2W: { hip: [-8, -88], ln: 20, hd: 14, hF: [24, 22], hB: [-16, 30], fF: [26, -50], fB: [-22, 0], aux: 1, nk: 0 },
  bhHeel2: { hip: [14, -86], ln: -12, hd: 18, hF: [6, 30], hB: [-30, 18], fF: [102, -40], fB: [-16, 0], aux: 1, nk: 1, glow: 0.3 },
  bhSweep2W: { hip: [-4, -54], ln: 34, hd: 16, hF: [30, 36], hB: [-16, 30], fF: [34, 0], fB: [-36, 0] },
  bhSweep2: { hip: [4, -38], ln: 46, hd: 10, hF: [36, 42], hB: [-30, 22], fF: [-30, 0], fB: [102, -6], aux: 0, nk: 0, glow: 0.3 },
  bhAirKnee2: { hip: [4, -96], ln: -8, hd: 4, hF: [14, -26], hB: [-30, 12], fF: [56, -66], fB: [-12, -10], aux: 1, nk: 1, glow: 0.4 },
  bhBackKick2W: { hip: [-4, -86], ln: 18, hd: 12, hF: [24, 22], hB: [-24, 22], fF: [30, -44], fB: [-14, 0] },
  bhBackKick2: { hip: [6, -84], ln: 36, hd: 16, hF: [14, 32], hB: [-6, 34], fF: [22, 0], fB: [-100, -64], aux: 1, nk: 1 },

  // ---------- leve →: Passo que Dobra o Chão ----------
  bhFoldDrag: { hip: [8, -74], ln: 30, hd: 16, hF: [34, 22], hB: [-6, 32], fF: [54, 0], fB: [-36, 0], aux: 0, nk: 0 },
  bhFoldA: { hip: [24, -70], ln: 36, hd: 8, hF: [63, -4], hB: [-10, 30], fF: [72, 0], fB: [-38, 0], aux: 0, nk: 0, glow: 0.5 },
  bhFoldB: { hip: [24, -70], ln: 36, hd: 8, hF: [10, 30], hB: [62, -6], fF: [72, 0], fB: [-38, 0], aux: 0, nk: 4, glow: 0.5 },
  bhCloseW: { hip: [-12, -74], ln: 52, hd: 30, hF: [16, 12], hB: [12, 16], fF: [40, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 1 },
  bhClose: { hip: [30, -66], ln: 42, hd: 6, hF: [26, 22], hB: [-30, 20], fF: [76, 0], fB: [-42, 0], aux: 1, nk: 1, glow: 1 },
  bhCloseEnd: { hip: [22, -70], ln: 36, hd: 16, hF: [34, 34], hB: [-14, 34], fF: [70, 0], fB: [-42, 0], aux: 0, nk: 0, glow: 0.2 },

  // ---------- leve ↓: Poeira de Estrela ----------
  bhDustOn: { hip: [10, -44], ln: 52, hd: 12, hF: [62, 32], hB: [-20, 26], fF: [56, 0], fB: [-48, 0], aux: 4, nk: 0, glow: 0.8 },
  bhDustSwirl: { hip: [6, -50], ln: 44, hd: 14, hF: [56, 28], hB: [30, 36], fF: [52, 0], fB: [-46, 0], aux: 3, nk: 3, pl: 40, pa: 60, glow: 0.7 },
  bhDustSwirlB: { hip: [8, -48], ln: 46, hd: 12, hF: [40, 38], hB: [54, 24], fF: [52, 0], fB: [-46, 0], aux: 3, nk: 3, pl: 40, pa: 120, glow: 0.7 },
  bhStarW: { hip: [-6, -92], ln: -10, hd: -14, hF: [22, -60], hB: [6, -60], fF: [40, 0], fB: [-40, 0], aux: 4, nk: 4, glow: 1 },
  bhStarPalm: { hip: [20, -46], ln: 50, hd: 14, hF: [62, 34], hB: [50, 40], fF: [60, 0], fB: [-52, 0], aux: 4, nk: 4, glow: 1 },
  bhStarEnd: { hip: [12, -52], ln: 44, hd: 18, hF: [46, 40], hB: [36, 44], fF: [56, 0], fB: [-50, 0], aux: 0, nk: 0, glow: 0.2 },

  // ---------- leve ↑: Disco de Pé ----------
  bhWheelOn: { hip: [6, -88], ln: -6, hd: -12, hF: [40, -46], hB: [-20, 10], fF: [28, -30], fB: [-16, -14], aux: 4, nk: 0, pl: 40, pa: -90, glow: 1 },
  bhWheelA: { hip: [4, -90], ln: 4, hd: -8, hF: [56, -24], hB: [-26, 6], fF: [24, -36], fB: [-18, -16], aux: 4, nk: 0, pl: 50, pa: -30, glow: 0.8 },
  bhWheelB: { hip: [4, -90], ln: 6, hd: -6, hF: [20, -56], hB: [44, -30], fF: [26, -34], fB: [-18, -18], aux: 4, nk: 4, pl: 50, pa: -150, glow: 0.8 },
  bhWheelTop: { hip: [0, -96], ln: -14, hd: -16, hF: [18, -60], hB: [0, -60], fF: [18, -44], fB: [-12, -30], aux: 4, nk: 4, glow: 1 },
  bhWheelHammer: { hip: [0, -84], ln: 48, hd: 24, hF: [50, 40], hB: [36, 46], fF: [14, -30], fB: [-14, -16], aux: 1, nk: 1, glow: 1 },

  // ---------- leve ←: Volta pelo Lado Escuro ----------
  bhShrinkW: { hip: [-4, -74], ln: 40, hd: 26, hF: [20, 6], hB: [16, 10], fF: [24, 0], fB: [-26, 0], aux: 3, nk: 3, glow: 0.8 },
  bhShrink: { hip: [0, -40], ln: 60, hd: 36, hF: [12, 6], hB: [10, 8], fF: [12, 0], fB: [-12, 0], aux: 4, nk: 4, glow: 1, vis: 0.4 },
  bhPoint: { hip: [0, -30], ln: 64, hd: 40, hF: [6, 4], hB: [6, 4], fF: [6, 0], fB: [-6, 0], aux: 4, nk: 4, glow: 1, vis: 0 },
  bhEmerge: { hip: [-6, -76], ln: 30, hd: 20, hF: [36, -6], hB: [18, 4], fF: [32, 0], fB: [-36, 0], aux: 3, nk: 3, glow: 1, vis: 1 },
  bhStretch: { hip: [-16, -78], ln: -8, hd: 14, hF: [56, -10], hB: [-18, 14], fF: [30, 0], fB: [-46, 0], aux: 3, nk: 0, pl: 80, pa: 0, glow: 1 },
  bhDarkPushW: { hip: [-14, -74], ln: 34, hd: 22, hF: [14, 4], hB: [10, 8], fF: [34, 0], fB: [-44, 0], aux: 4, nk: 4, glow: 1 },
  bhDarkPush: { hip: [24, -70], ln: 28, hd: 2, hF: [63, -8], hB: [58, 6], fF: [70, 0], fB: [-42, 0], aux: 4, nk: 4, glow: 1 },

  // ---------- chute parado: Auréola Girante ----------
  bhHulaA: { hip: [6, -80], ln: 16, hd: 14, hF: [30, 20], hB: [-24, 22], fF: [78, -16], fB: [-22, 0], aux: 0, nk: 0, glow: 0.5 },
  bhHulaB: { hip: [6, -80], ln: 16, hd: 14, hF: [-20, 24], hB: [28, 20], fF: [-20, 0], fB: [80, -18], aux: 0, nk: 0, glow: 0.5 },
  bhHulaMid: { hip: [2, -84], ln: 12, hd: 12, hF: [40, 6], hB: [-36, 8], fF: [30, 0], fB: [-30, 0], aux: 0, nk: 0, glow: 0.8 },
  bhHulaFinW: { hip: [-10, -86], ln: 30, hd: 22, hF: [18, 14], hB: [14, 18], fF: [28, -36], fB: [-24, 0], aux: 1, nk: 1, glow: 1 },
  bhHulaFin: { hip: [12, -82], ln: -6, hd: 16, hF: [-4, 28], hB: [-34, 14], fF: [100, -24], fB: [-20, 0], aux: 1, nk: 1, glow: 1 },

  // ---------- chute →: Lente ----------
  bhLensPush: { hip: [12, -84], ln: 2, hd: 14, hF: [16, 26], hB: [-26, 22], fF: [96, -40], fB: [-22, 0], aux: 0, nk: 0, glow: 0.4 },
  bhLensA: { hip: [10, -86], ln: -6, hd: 12, hF: [10, 28], hB: [-30, 18], fF: [98, -58], fB: [-18, 0], aux: 1, nk: 1, glow: 0.6 },
  bhLensB: { hip: [10, -86], ln: -4, hd: 12, hF: [20, 22], hB: [-28, 20], fF: [-12, 0], fB: [96, -30], aux: 1, nk: 1, glow: 0.6 },
  bhLensW: { hip: [-12, -88], ln: 34, hd: 24, hF: [16, 14], hB: [12, 18], fF: [26, -44], fB: [-26, 0], aux: 1, nk: 1, glow: 1 },
  bhLensFin: { hip: [16, -84], ln: -14, hd: 18, hF: [4, 30], hB: [-34, 14], fF: [104, -46], fB: [-16, 0], aux: 1, nk: 1, glow: 1 },

  // ---------- chute ↓: Maré Baixa ----------
  bhLowSweep: { hip: [4, -38], ln: 48, hd: 10, hF: [40, 40], hB: [-26, 24], fF: [104, -2], fB: [-28, 0], aux: 3, nk: 0, glow: 0.5 },
  bhLowPull: { hip: [-10, -50], ln: 40, hd: 16, hF: [56, 26], hB: [-20, 30], fF: [44, 0], fB: [-48, 0], aux: 3, nk: 3, pl: 70, pa: 20, glow: 1 },
  bhLowPullB: { hip: [-14, -52], ln: 36, hd: 18, hF: [38, 24], hB: [-24, 28], fF: [42, 0], fB: [-50, 0], aux: 3, nk: 3, pl: 90, pa: 20, glow: 1 },
  bhLowHeelUp: { hip: [-4, -94], ln: -12, hd: -2, hF: [26, -16], hB: [-30, -4], fF: [40, -146], fB: [-16, 0], aux: 1, nk: 1, glow: 0.8 },
  bhLowHeel: { hip: [12, -66], ln: 30, hd: 16, hF: [38, 24], hB: [-26, 22], fF: [84, -4], fB: [-36, 0], aux: 1, nk: 1, glow: 1 },

  // ---------- chute ↑: Fora do Plano ----------
  bhPolarKnee: { hip: [6, -98], ln: -10, hd: 2, hF: [14, -26], hB: [-28, 12], fF: [52, -70], fB: [-10, -8], aux: 1, nk: 1, glow: 0.7 },
  bhPolarRise: { hip: [0, -96], ln: -16, hd: -14, hF: [10, -60], hB: [-6, -60], fF: [16, -40], fB: [-12, -24], aux: 4, nk: 4, glow: 1 },
  bhPolarKickA: { hip: [4, -92], ln: -24, hd: -4, hF: [16, -12], hB: [-30, 6], fF: [72, -78], fB: [-10, -14], aux: 1, nk: 1, glow: 0.8 },
  bhPolarKickB: { hip: [4, -92], ln: -22, hd: -4, hF: [18, -10], hB: [-30, 4], fF: [10, -16], fB: [70, -76], aux: 1, nk: 1, glow: 0.8 },
  bhPolarW: { hip: [0, -98], ln: 20, hd: 16, hF: [24, 10], hB: [-20, 14], fF: [16, -50], fB: [-12, -46], aux: 1, nk: 1, glow: 1 },
  bhPolarStomp: { hip: [0, -88], ln: 10, hd: 14, hF: [34, 26], hB: [-26, 28], fF: [16, 4], fB: [-6, 2], aux: 1, nk: 1, glow: 1 },

  // ---------- chute ←: Órbita Capturada ----------
  bhOrbitSpin: { hip: [2, -82], ln: 14, hd: 12, hF: [44, 4], hB: [-40, 6], fF: [-10, 0], fB: [86, -26], aux: 3, nk: 3, glow: 0.6 },
  bhOrbitCarry: { hip: [0, -80], ln: 20, hd: 18, hF: [50, -10], hB: [-30, 14], fF: [30, 0], fB: [-34, 0], aux: 3, nk: 3, pl: 60, pa: 90, glow: 1 },
  bhOrbitCarryB: { hip: [0, -80], ln: 22, hd: 20, hF: [-20, 4], hB: [-48, -10], fF: [30, 0], fB: [-34, 0], aux: 3, nk: 3, pl: 60, pa: 180, glow: 1 },
  bhCoiceW: { hip: [8, -84], ln: 40, hd: 24, hF: [28, 24], hB: [16, 28], fF: [34, 0], fB: [-14, -40], aux: 1, nk: 1, glow: 1 },
  bhCoice: { hip: [-2, -84], ln: 44, hd: 20, hF: [24, 32], hB: [4, 34], fF: [30, 0], fB: [-104, -40], aux: 1, nk: 1, glow: 1 },
}));

// segura o oponente atordoado à frente dele (ou acima), sempre de perto; no chão ele só fica no lugar
function bhGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !bhHeld(F, O)) return false;
  const tx = F.x + F.face * (o.dx !== undefined ? o.dx : 80);
  const ty = o.ground ? -2 : Math.min(-2, F.y + (o.dy !== undefined ? o.dy : -40));
  bhHoldAt(O, tx, ty, o.k || 0.5, o.anim || null);
  return true;
}
// órbita capturada: o oponente dá meia volta em torno dele, rente ao corpo, da frente até as costas
function bhOrbitSwing(M, F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !bhHeld(F, O)) return;
  const u = Ease.io(clamp((f - f0) / (f1 - f0), 0, 1)), phi = u * Math.PI;
  bhHoldAt(O, F.x + F.face * Math.cos(phi) * 92, -6 - Math.sin(phi) * 46, 0.6, 'bhSpiral');
}

Object.assign(MOVES.holy, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Passo Dobrado', s: 6, a: 3, r: 15,
    anim: [[0, 'bhSlide'], [2, { p: 'bhStep2W', gh: 0.2 }, 'o'], [6, { p: 'bhStep2', gh: 0.7 }, 'snap'], [9, { p: 'bhStep2', gh: 0.3 }], [16, { p: 'bhSlideEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [7, 200], [10, 0]],
    hits: [{ f: 6, n: 3, seg: BH_BACK, pad: 20, dmg: 28, stun: 21, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' }],
    ev: [[2, 'bhSlideDust']],
  },
  // passo que dobra o chão: três passos arrastados; a cada um o chão encolhe sob o oponente e ele vem junto; o ombro fecha
  LCF: {
    name: 'Passo que Dobra o Chão', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'bhStep2'], [1, { p: 'bhSlideW', gh: 0.2 }, 'o'], [3, { p: 'bhFoldA', gh: 0.7 }, 'snap'], [6, 'bhFoldDrag', 'sine'],
      [10, { p: 'bhFoldB', gh: 0.7 }, 'snap'], [13, 'bhFoldDrag', 'sine'], [17, { p: 'bhFoldA', gh: 0.7 }, 'snap'], [21, 'bhFoldDrag', 'sine'],
      [25, { p: 'bhCloseW', gh: 0.5 }, 'o'], [31, { p: 'bhCloseW', hip: [-16, -72], ln: 56 }, 'sine'], [32, { p: 'bhCollapse', gh: 0.8 }, 'i2'],
      [33, { p: 'bhClose', gh: 1 }, 'snap'], [38, 'bhClose'], [47, { p: 'bhCloseEnd', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 120], [7, 220], [11, 120], [14, 220], [18, 120], [21, 160], [25, 0], [32, 0], [33, 540], [36, 140], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: BH_PALM, pad: 22, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'bhTap', sfx: 'bhTap' },
      { f: 10, n: 3, seg: BH_BACK, pad: 22, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' },
      { f: 17, n: 3, seg: BH_PALM, pad: 24, dmg: 20, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' },
      { f: 33, n: 4, seg: [BH_SHOULDER, BH_PALM], pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[3, 'bhFoldStep'], [10, 'bhFoldStep'], [17, 'bhFoldStep'], [25, 'bhGather'], [32, 'bhCollapseFx'], [33, 'bhFoldClose']],
    script(M, F, O, f) { bhGrip(M, F, O, f, 3, 30, { dx: 84, ground: true, k: 0.5, anim: 'hitMid' }); },
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outro Toque no Chão', s: 6, a: 3, r: 15,
    anim: [[0, 'bhGround'], [3, { p: 'bhLow2W', gh: 0.2 }, 'o'], [6, { p: 'bhLow2', gh: 0.7 }, 'snap'], [9, { p: 'bhLow2', gh: 0.3 }], [16, { p: 'bhLow2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: BH_BACK, pad: 20, dmg: 26, stun: 21, bstun: 11, kb: [130, 0], stop: 4, h: 'low', fx: 'bhTap', sfx: 'bhTap' }],
    ev: [[6, 'bhSweepFx']],
  },
  // poeira de estrela: a mão no chão levanta o pó em espiral nos tornozelos dele; dois acertos baixos e a palma crava
  LCD: {
    name: 'Poeira de Estrela', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'bhLow2'], [1, { p: 'bhGroundW', gh: 0.2 }, 'o'], [3, { p: 'bhDustOn', gh: 0.7 }, 'snap'], [7, 'bhDustOn'],
      [10, { p: 'bhDustSwirl', gh: 0.6 }, 'snap'], [14, 'bhDustSwirlB', 'sine'], [17, { p: 'bhDustSwirl', gh: 0.6 }, 'snap'], [21, 'bhDustSwirlB', 'sine'],
      [26, { p: 'bhStarW', gh: 0.4 }, 'o'], [31, { p: 'bhStarW', hip: [-6, -96] }, 'sine'], [33, { p: 'bhStarPalm', gh: 1 }, 'snap'], [39, 'bhStarPalm'], [49, { p: 'bhStarEnd', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: BH_PALM, pad: 22, dmg: 18, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'bhTap', sfx: 'bhTap' },
      { f: 10, n: 3, box: [20, -80, 170, 80], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 3, h: 'low', fx: 'bhSpiral', sfx: 'bhAccrete' },
      { f: 17, n: 3, box: [20, -80, 170, 80], dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'bhSpiral', sfx: 'bhAccrete' },
      { f: 33, n: 4, box: [10, -190, 200, 190], dmg: 60, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[3, 'bhDustRise'], [10, 'bhDustSpiral'], [17, 'bhDustSpiral'], [26, 'bhGather'], [33, 'bhStarCrash']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 72, 700);
      bhGrip(M, F, O, f, 4, 32, { dx: 86, ground: true, k: 0.4, anim: 'hitLow' });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Mão que Leva', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'bhRiseHandTop'], [2, { p: 'bhCrouch', gh: 0.2 }, 'o'], [4, { p: 'bhTuck', gh: 0.5 }, 'o'], [7, { p: 'bhLift2', gh: 0.8 }, 'snap'], [11, { p: 'bhLift2', gh: 0.3 }], [20, { p: 'bhFall', gh: 0 }, 'sine'], [30, 'bhFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: BH_PALM, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'bhUp', sfx: 'bhTap' }],
    ev: [[3, 'bhArcFx']],
  },
  // disco de pé: a auréola vira roda vertical e leva o oponente para cima; ele sobe por dentro dela e desce martelando
  LCU: {
    name: 'Disco de Pé', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'bhLift2'], [1, { p: 'bhWheelOn', pl: 20 }, 'o'], [3, { p: 'bhWheelOn', gh: 0.8 }, 'snap'], [7, 'bhWheelOn'],
      [9, { p: 'bhWheelA', gh: 0.7 }, 'snap'], [12, 'bhWheelB', 'sine'], [14, { p: 'bhWheelA', gh: 0.7 }, 'snap'], [18, 'bhWheelB', 'sine'],
      [20, { p: 'bhWheelTop', gh: 0.3 }, 'o'], [22, { p: 'bhCollapse', gh: 0.8 }, 'i2'], [23, { p: 'bhWheelHammer', gh: 1 }, 'snap'], [28, 'bhWheelHammer'], [36, { p: 'bhFall', gh: 0 }, 'o'], [51, 'bhFall', 'sine'],
    ],
    impulse: [[1, -620, 40], [14, -400, 30], [26, 1100, 20]],
    hits: [
      { f: 3, n: 3, seg: [BH_PALM, BH_SIG], pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'bhUp', sfx: 'bhErupt' },
      { f: 9, n: 2, seg: [BH_PALM, BH_SIG], pad: 28, dmg: 20, stun: 28, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'bhSpiral', sfx: 'bhPalm' },
      { f: 14, n: 2, seg: [BH_PALM, BH_SIG], pad: 28, dmg: 22, stun: 28, kb: [30, -460], akb: [30, -460], stop: 3, h: 'mid', fx: 'bhSpiral', sfx: 'bhPalm' },
      { f: 23, n: 4, seg: BH_BOTH, pad: 30, dmg: 62, stun: 40, kb: [140, 1150], akb: [140, 1150], gb: true, stop: 10, h: 'high', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[3, 'bhWheelFx'], [20, 'bhGather'], [23, 'bhWheelDrop']],
    script(M, F, O, f) { bhGrip(M, F, O, f, 4, 22, { dx: 34, dy: -40, k: 0.45, anim: 'bhSpiral' }); },
    cancel: ['X'], cw: [24, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Mão que Volta', s: 8, a: 4, r: 17,
    anim: [[0, 'bhDrift'], [3, { p: 'bhReel2W', gh: 0.2 }, 'o'], [8, { p: 'bhReel2', gh: 0.8 }, 'snap'], [11, { p: 'bhReel2', gh: 0.3 }], [16, { p: 'bhHookBack', gh: 0.3 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -100], [18, 0]],
    hits: [{ f: 8, n: 4, seg: BH_ARM_SIG, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' }],
    ev: [[8, 'bhHookArc']],
  },
  // volta pelo lado escuro: encolhe até virar um ponto, reaparece atrás dele e o estica de volta por onde passou
  LCB: {
    name: 'Volta pelo Lado Escuro', s: 3, a: 35, r: 24, multi: true,
    anim: [
      [0, 'bhReel2'], [1, { p: 'bhTapW', gh: 0.2 }, 'o'], [3, { p: 'bhTap', gh: 0.6 }, 'snap'], [6, { p: 'bhShrinkW', gh: 0.6 }, 'o'],
      [9, { p: 'bhShrink', gh: 0.9 }, 'i2'], [11, 'bhPoint', 'i2'], [14, 'bhPoint'], [15, { p: 'bhShrink', vis: 0.3 }, 'o'], [17, { p: 'bhEmerge', gh: 0.8 }, 'o'],
      [20, { p: 'bhStretch', gh: 1 }, 'snap'], [25, { p: 'bhStretch', hip: [-20, -78] }, 'sine'],
      [29, { p: 'bhDarkPushW', gh: 0.4 }, 'o'], [32, { p: 'bhDarkPushW', hip: [-18, -72] }, 'sine'], [34, { p: 'bhDarkPush', gh: 1 }, 'snap'], [40, 'bhDarkPush'], [48, { p: 'bhReleaseEnd', gh: 0 }, 'o'], [62, 'ready', 'sine'],
    ],
    noPush: [6, 22],
    hits: [
      { f: 3, n: 3, seg: BH_PALM, pad: 24, dmg: 20, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'bhTap', sfx: 'bhTap' },
      { f: 20, n: 3, seg: BH_ARM_SIG, pad: 30, dmg: 22, stun: 40, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'bhSpiral', sfx: 'bhSpag', react: 'bhSpag' },
      { f: 26, n: 3, seg: BH_ARM_SIG, pad: 30, dmg: 22, stun: 36, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' },
      { f: 34, n: 4, seg: BH_BOTH, pad: 32, dmg: 60, stun: 34, bstun: 16, kb: [320, -400], akb: [320, -420], gb: true, stop: 10, h: 'mid', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[6, 'bhShrinkFx'], [17, 'bhEmergeFx'], [20, 'bhSpagFx'], [29, 'bhGather'], [34, 'bhReleaseFx']],
    script(M, F, O, f) {
      bhGrip(M, F, O, f, 4, 13, { dx: 80, ground: true, k: 0.5, anim: 'hitMid' });
      if (f === 13 && (F.hitMask & 1)) crossUp(M, F, O, 74, 'bhDarkCross');
      bhGrip(M, F, O, f, 14, 32, { dx: 82, ground: true, k: 0.35, anim: 'bhSpag' });
    },
    cancel: ['X'], cw: [35, 52],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Joelho de Volta', s: 7, a: 4, r: 17,
    anim: [[0, 'bhKnee'], [3, { p: 'bhKnee2W', gh: 0.2 }, 'o'], [7, { p: 'bhKnee2', gh: 0.7 }, 'snap'], [11, { p: 'bhKnee2', gh: 0.3 }], [18, { p: 'bhKneeEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 280], [8, 120], [11, 0]],
    hits: [{ f: 7, n: 4, seg: BH_HEEL_HIP, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [320, 0], stop: 5, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' }],
    ev: [[7, 'bhOrbitArc']],
  },
  // auréola girante: cinco chutes baixos e curtos; a auréola desce até a cintura e bate junto, como um bambolê de brasa
  KC: {
    name: 'Auréola Girante', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'bhKnee2'], [1, { p: 'bhHulaMid', gh: 0.3 }, 'o'], [3, { p: 'bhHulaA', gh: 0.7 }, 'snap'], [6, 'bhHulaMid', 'o'],
      [8, { p: 'bhHulaB', gh: 0.7 }, 'snap'], [11, 'bhHulaMid', 'o'], [13, { p: 'bhHulaA', gh: 0.7 }, 'snap'], [16, 'bhHulaMid', 'o'],
      [18, { p: 'bhHulaB', gh: 0.7 }, 'snap'], [21, 'bhHulaMid', 'o'], [26, { p: 'bhHulaFinW', gh: 0.5 }, 'o'], [31, { p: 'bhHulaFinW', hip: [-14, -88] }, 'sine'],
      [33, { p: 'bhHulaFin', gh: 1 }, 'snap'], [38, 'bhHulaFin'], [46, { p: 'bhKneeEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 160], [4, 60], [8, 120], [10, 40], [13, 120], [15, 40], [18, 100], [21, 0], [32, 0], [33, 360], [36, 80], [38, 0]],
    hits: [
      { f: 3, n: 2, seg: BH_LEG, pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'low', fx: 'bhKick', sfx: 'bhTap' },
      { f: 8, n: 2, seg: BH_HEEL, pad: 22, dmg: 18, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'low', fx: 'bhKick', sfx: 'bhTap' },
      { f: 13, n: 2, seg: BH_LEG, pad: 24, dmg: 18, stun: 26, bstun: 9, kb: [50, 0], stop: 3, h: 'low', fx: 'bhSpiral', sfx: 'bhPalm' },
      { f: 18, n: 2, seg: BH_HEEL, pad: 24, dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'bhSpiral', sfx: 'bhPalm' },
      { f: 33, n: 4, seg: BH_LEG_HIP, pad: 28, dmg: 62, stun: 36, bstun: 16, kb: [320, -420], akb: [320, -440], gb: true, stop: 10, h: 'mid', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[1, 'bhHaloDrop'], [26, 'bhGather'], [33, 'bhHaloRing']],
    script(M, F, O, f) { bhGrip(M, F, O, f, 4, 30, { dx: 82, ground: true, k: 0.45, anim: 'hitLow' }); },
    cancel: ['X'], cw: [34, 50],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Calcanhar Duplo', s: 7, a: 5, r: 18,
    anim: [[0, 'bhHeel'], [3, { p: 'bhHeel2W', gh: 0.2 }, 'o'], [7, { p: 'bhHeel2', gh: 0.7 }, 'snap'], [12, { p: 'bhHeel2', gh: 0.3 }], [19, { p: 'bhHeelW', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 480], [9, 200], [13, 0]],
    hits: [{ f: 7, n: 5, seg: BH_LEG_HIP, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [360, 0], stop: 5, h: 'mid', fx: 'bhKick', sfx: 'bhHeavy' }],
    ev: [[3, 'bhSlideDust']],
  },
  // lente: o chute empurra; a imagem dele dobra em arco em volta (dois reflexos) e os três chutes pegam "os três"
  KCF: {
    name: 'Lente', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'bhHeel2'], [1, { p: 'bhHeelW', gh: 0.2 }, 'o'], [3, { p: 'bhLensPush', gh: 0.7 }, 'snap'], [8, 'bhLensPush'],
      [11, { p: 'bhLensA', gh: 0.7 }, 'snap'], [14, 'bhHulaMid', 'o'], [17, { p: 'bhLensB', gh: 0.7 }, 'snap'], [20, 'bhHulaMid', 'o'],
      [25, { p: 'bhLensW', gh: 0.5 }, 'o'], [31, { p: 'bhLensW', hip: [-16, -90] }, 'sine'], [33, { p: 'bhLensFin', gh: 1 }, 'snap'], [38, 'bhLensFin'], [46, { p: 'bhHeelW', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [4, 80], [8, 0], [11, 160], [13, 0], [17, 140], [19, 0], [32, 0], [33, 380], [36, 80], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: BH_LEG_HIP, pad: 22, dmg: 22, stun: 28, bstun: 10, kb: [160, 0], stop: 4, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' },
      { f: 11, n: 3, seg: BH_LEG_HIP, pad: 26, dmg: 24, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' },
      { f: 17, n: 3, seg: BH_HEEL_HIP, pad: 26, dmg: 26, stun: 30, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' },
      { f: 33, n: 4, seg: BH_LEG_HIP, pad: 30, dmg: 64, stun: 36, bstun: 16, kb: [300, -420], akb: [300, -440], gb: true, stop: 10, h: 'mid', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[3, 'bhLensBend'], [25, 'bhGather'], [33, 'bhLensBreak']],
    script(M, F, O, f) { bhGrip(M, F, O, f, 9, 32, { dx: 92, ground: true, k: 0.4, anim: 'hitMid' }); },
    cancel: ['X'], cw: [34, 50],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Rasteira Funda', s: 5, a: 4, r: 17,
    anim: [[0, 'bhSweep'], [2, { p: 'bhSweep2W', gh: 0.2 }, 'o'], [5, { p: 'bhSweep2', gh: 0.7 }, 'snap'], [9, { p: 'bhSweep2', gh: 0.3 }], [16, { p: 'bhSweep2W', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: BH_HEEL, pad: 22, dmg: 36, stun: 24, bstun: 12, kb: [120, 0], stop: 5, h: 'low', fx: 'bhKick', sfx: 'bhPalm' }],
    ev: [[5, 'bhSweepFx']],
  },
  // maré baixa: rasteira; o oponente fica esticado no chão em direção a ele (bhSpag) e o calcanhar desce
  KCD: {
    name: 'Maré Baixa', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'bhSweep2'], [1, { p: 'bhSweepW', gh: 0.2 }, 'o'], [3, { p: 'bhLowSweep', gh: 0.7 }, 'snap'], [7, 'bhLowSweep'],
      [10, { p: 'bhLowPull', gh: 0.8 }, 'snap'], [14, 'bhLowPullB', 'sine'], [17, { p: 'bhLowPull', gh: 0.8 }, 'snap'], [21, 'bhLowPullB', 'sine'],
      [24, { p: 'bhLowHeelUp', gh: 0.4 }, 'o'], [29, { p: 'bhLowHeelUp', hip: [-4, -96] }, 'sine'], [31, { p: 'bhLowHeel', gh: 1 }, 'snap'], [37, 'bhLowHeel'], [47, { p: 'bhCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [10, -60], [13, 0]],
    hits: [
      { f: 3, n: 4, box: [10, -140, 170, 140], dmg: 24, stun: 34, bstun: 10, kb: [20, 0], akb: [20, -120], stop: 4, h: 'low', fx: 'bhKick', sfx: 'bhPalm' },
      { f: 10, n: 3, box: [10, -130, 190, 130], dmg: 24, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'bhSpiral', sfx: 'bhSpag', react: 'bhSpag' },
      { f: 17, n: 3, box: [10, -130, 190, 130], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -80], stop: 4, h: 'low', fx: 'bhSpiral', sfx: 'bhSpag', react: 'bhSpag' },
      { f: 31, n: 4, box: [10, -170, 190, 170], dmg: 64, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[3, 'bhSweepFx'], [10, 'bhSpagFx'], [17, 'bhSpagFx'], [24, 'bhGather'], [31, 'bhLowTideCrash']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      bhGrip(M, F, O, f, 4, 31, { dx: 92, dy: -18 - F.y, k: 0.4, anim: 'bhSpag' });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Joelho que Leva', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'bhDeepKneeTop'], [2, { p: 'bhTuck', gh: 0.3 }, 'o'], [6, { p: 'bhAirKnee2', gh: 0.8 }, 'snap'], [10, { p: 'bhAirKnee2', gh: 0.3 }], [18, { p: 'bhFall', gh: 0 }, 'o'], [28, 'bhFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: BH_LEG_HIP, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' }],
    ev: [[2, 'bhOrbitArc']],
  },
  // fora do plano: o joelho lança, os dois sobem na coluna do jato polar e ele desce com os dois pés
  KCU: {
    name: 'Fora do Plano', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'bhAirKnee2'], [1, { p: 'bhPolarRise', hF: [30, -20] }, 'o'], [3, { p: 'bhPolarKnee', gh: 0.7 }, 'snap'], [7, 'bhPolarRise', 'sine'],
      [10, { p: 'bhPolarKickA', gh: 0.7 }, 'snap'], [14, 'bhPolarRise', 'o'], [17, { p: 'bhPolarKickB', gh: 0.7 }, 'snap'], [21, { p: 'bhPolarRise', gh: 0.2 }, 'o'],
      [25, { p: 'bhPolarW', gh: 0.5 }, 'o'], [29, { p: 'bhPolarW', hip: [0, -100] }, 'sine'], [30, { p: 'bhPolarStomp', gh: 1 }, 'snap'], [36, 'bhPolarStomp'], [44, { p: 'bhFall', gh: 0 }, 'o'], [52, 'bhFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [31, 1000, 0]],
    hits: [
      { f: 3, n: 3, seg: BH_LEG_HIP, pad: 30, dmg: 24, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' },
      { f: 10, n: 2, seg: BH_LEG, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'bhJet', sfx: 'bhJet' },
      { f: 17, n: 2, seg: BH_HEEL, pad: 26, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'bhJet', sfx: 'bhPalm' },
      { f: 30, n: 4, seg: [BH_LEG, BH_HEEL], pad: 30, dmg: 64, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'bhHuge', sfx: 'bhFall', big: 2 },
    ],
    ev: [[1, 'bhPolarColumn'], [25, 'bhGather'], [30, 'bhPolarDrop']],
    script(M, F, O, f) { bhGrip(M, F, O, f, 4, 29, { dx: 28, dy: -62, k: 0.5, anim: 'bhSpiral' }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Coice de Retorno', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'bhBackKick2W', turn: 2.5 }, 'i2'], [8, { p: 'bhBackKick2', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'bhBackKick2', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 560], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: [BH_HEEL, BH_LEG], pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'bhKick', sfx: 'bhHeavy' }],
    ev: [[8, 'bhOrbitArc']],
  },
  // órbita capturada: giro; o oponente dá meia volta em torno dele, rente ao corpo, e sai do outro lado com o coice
  KCB: {
    name: 'Órbita Capturada', s: 3, a: 32, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'bhKneeW', gh: 0.2 }, 'o'], [4, { p: 'bhOrbitSpin', gh: 0.8 }, 'snap'], [7, 'bhOrbitCarry', 'o'],
      [12, { p: 'bhOrbitCarry', gh: 0.8 }, 'sine'], [17, { p: 'bhOrbitCarryB', gh: 0.8 }, 'sine'], [22, { p: 'bhOrbitCarryB', hip: [-2, -80] }],
      [26, { p: 'bhCoiceW', gh: 0.5 }, 'o'], [30, { p: 'bhCoiceW', hip: [10, -82], ln: 44 }, 'sine'], [32, { p: 'bhCoice', gh: 1 }, 'snap'], [38, 'bhCoice'],
      [46, { p: 'ready', turn: 1, gh: 0 }, 'o'], [60, { p: 'ready', turn: 1 }, 'sine'],
    ],
    vel: [[0, 0], [1, 180], [5, 0], [31, 0], [32, -200], [35, 0]],
    noPush: [3, 30],
    hits: [
      { f: 4, n: 3, seg: BH_HEEL_HIP, pad: 24, dmg: 24, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' },
      { f: 12, n: 2, box: [-140, -200, 280, 200], dmg: 24, stun: 40, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'bhSpiral', sfx: 'bhSpag' },
      { f: 18, n: 2, box: [-140, -200, 280, 200], dmg: 26, stun: 40, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'bhSpiral', sfx: 'bhSpag' },
      { f: 32, n: 4, box: [-220, -200, 210, 200], dmg: 66, stun: 34, bstun: 16, kb: [340, -420], akb: [340, -440], gb: true, stop: 10, h: 'mid', fx: 'bhHuge', sfx: 'bhHeavy', big: 2 },
    ],
    ev: [[4, 'bhOrbitArc'], [7, 'bhCaptureFx'], [26, 'bhGather'], [32, 'bhCoiceFx']],
    script(M, F, O, f) {
      bhOrbitSwing(M, F, O, f, 6, 24);
      if (f > 24 && f <= 32 && bhHeld(F, O)) bhHoldAt(O, F.x - F.face * 90, -22, 0.5, 'bhSpiral');
    },
    cancel: ['X'], cw: [33, 50],
  },
});
