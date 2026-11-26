// Mestre do Traço — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido tem coreografia
// própria e deixa UMA PEÇA NA FOLHA, que fica no mundo e mancha como qualquer traço. Os de leve também escrevem na fila.
// Leve: → Onda do Escriba (a ponta faz uma onda enquanto ele anda: a peça é o caminho real, uma onda larga);
//       ↓ Leque de Manchas (crava três vezes em leque e esmaga: cinco manchas abertas no chão);
//       ↑ Jato ao Contrário (sobe com o oponente na ponta das cerdas: um jato vertical do chão até lá em cima);
//       ← Ensō (um círculo inteiro de uma pincelada, em volta do oponente, e ele sai do outro lado).
// Chute: parado Compasso do Velho (finca o pincel como um poste e gira em volta dele: um anel de respingos);
//        → Pegadas na Folha (corre chutando, a sandália molhada deixa pegadas e o último salto leva os dois pés);
//        ↓ Pedra de Tinta (duas caneladas, arranca a pedra do cinto e bate: o kanji 石 surge no chão);
//        ↑ Manga ao Céu (sobe chutando com as mangas abertas, chove tinta das mangas);
//        ← Folha Virada (estrela por baixo do oponente como quem vira a página: fica o carimbo vermelho no chão).
'use strict';

Object.assign(CHAR_DEFS.ink.poses, trcPoses({
  // etapas 2
  trcLine2W: { hip: [-6, -74], ln: 6, hd: 6, hF: [-22, -2], hB: [-20, 22], fF: [38, 0], fB: [-44, 0], sa: 6, sg: 120 },
  trcLine2: { hip: [24, -66], ln: 28, hd: -2, hF: [50, -2], hB: [-20, 26], fF: [68, 0], fB: [-42, 0], sa: 4, sg: 120, glow: 0.5 },
  trcPoke2W: { hip: [-4, -60], ln: 26, hd: 6, hF: [26, 6], hB: [-8, 30], fF: [40, 0], fB: [-46, 0], sa: 68, sg: 132 },
  trcPoke2: { hip: [18, -46], ln: 40, hd: 2, hF: [50, 34], hB: [-8, 36], fF: [60, 0], fB: [-52, 0], sa: 44, sg: 132, glow: 0.5 },
  trcUp2: { hip: [0, -90], ln: -8, hd: -18, hF: [38, -40], hB: [-12, 14], fF: [24, -34], fB: [-14, -16], sa: -84, sg: 120, glow: 0.6 },
  trcBack2W: { hip: [-6, -80], ln: -2, hd: 4, hF: [28, -44], hB: [-6, 18], fF: [30, 0], fB: [-44, 0], sa: -72, sg: 124 },
  trcBack2: { hip: [-4, -74], ln: 16, hd: 0, hF: [50, -4], hB: [-14, 24], fF: [36, 0], fB: [-46, 0], sa: 38, sg: 124, glow: 0.4 },
  trcPull2: { hip: [-16, -78], ln: -8, hd: 6, hF: [22, 2], hB: [-14, 24], fF: [28, 0], fB: [-50, 0], sa: 14, sg: 124 },
  trcSwitch: { hip: [8, -86], ln: -26, hd: 10, hF: [18, 6], hB: [-14, 20], fF: [10, 0], fB: [98, -70], sa: -96, sg: 118 },
  trcFly2W: { hip: [8, -70], ln: 22, hd: -4, hF: [24, 2], hB: [-12, 20], fF: [36, 0], fB: [-40, -10], sa: 188, sg: 124 },
  trcFly2: { hip: [22, -104], ln: -36, hd: 14, hF: [-4, 2], hB: [-24, -8], fF: [108, -92], fB: [82, -78], sa: 196, sg: 124 },
  trcScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [30, 18], hB: [4, 30], fF: [30, 0], fB: [-36, 0], sa: -46, sg: 118 },
  trcScoop: { hip: [6, -60], ln: 20, hd: -12, hF: [34, 16], hB: [-4, 28], fF: [82, -56], fB: [-42, 0], sa: -50, sg: 118 },
  trcAirUp: { hip: [0, -88], ln: -28, hd: -14, hF: [20, -24], hB: [-16, -18], fF: [54, -152], fB: [-8, -40], sa: -96, sg: 118 },
  trcHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [20, 10], hB: [-8, 22], fF: [22, 0], fB: [-104, -92], sa: -40, sg: 118 },

  // ---------- leve →: Onda do Escriba ----------
  trcWaveA: { hip: [14, -72], ln: 18, hd: -2, hF: [50, -52], hB: [-16, 22], fF: [56, 0], fB: [-36, 0], sa: -28, sg: 110, glow: 0.5 },
  trcWaveB: { hip: [22, -62], ln: 26, hd: 0, hF: [50, 14], hB: [-18, 26], fF: [40, 0], fB: [-40, 0], sa: 22, sg: 110, glow: 0.6 },
  trcWaveC: { hip: [14, -80], ln: 12, hd: -6, hF: [52, -60], hB: [-16, 22], fF: [60, 0], fB: [-30, 0], sa: -34, sg: 110, glow: 0.7 },
  trcWaveD: { hip: [24, -62], ln: 28, hd: 2, hF: [50, 8], hB: [-18, 28], fF: [38, 0], fB: [-46, 0], sa: 14, sg: 110, glow: 0.8 },
  trcWaveW: { hip: [-10, -70], ln: -6, hd: 4, hF: [-30, -18], hB: [-36, -4], fF: [34, 0], fB: [-52, 0], sa: -8, sg: 60, sb: 20, sbw: 1, nk: 2, glow: 0.9 },
  trcWaveGo: { hip: [32, -64], ln: 30, hd: -8, hF: [52, -8], hB: [34, 4], fF: [86, 0], fB: [-56, 0], sa: 2, sg: 60, sb: 20, sbw: 1, nk: 2, glow: 1 },

  // ---------- leve ↓: Leque de Manchas ----------
  trcFanL: { hip: [8, -60], ln: 30, hd: 6, hF: [36, 26], hB: [-12, 30], fF: [46, 0], fB: [-44, 0], sa: 84, sg: 138, glow: 0.5 },
  trcFanM: { hip: [14, -56], ln: 34, hd: 6, hF: [50, 26], hB: [-12, 32], fF: [52, 0], fB: [-46, 0], sa: 56, sg: 138, glow: 0.6 },
  trcFanR: { hip: [22, -52], ln: 38, hd: 6, hF: [56, 26], hB: [-12, 34], fF: [60, 0], fB: [-48, 0], sa: 30, sg: 138, glow: 0.7 },
  trcFanUp: { hip: [-4, -92], ln: -12, hd: -8, hF: [18, -66], hB: [6, -52], fF: [34, 0], fB: [-38, 0], sa: -94, sg: 92, sb: 50, sbw: 1, nk: 2, glow: 0.9 },
  trcFanDown: { hip: [18, -44], ln: 48, hd: 10, hF: [50, 40], hB: [34, 46], fF: [56, 0], fB: [-50, 0], sa: 64, sg: 92, sb: 50, sbw: 1, nk: 2, glow: 1 },

  // ---------- leve ↑: Jato ao Contrário ----------
  trcJetA: { hip: [0, -88], ln: -4, hd: -10, hF: [42, -14], hB: [26, 2], fF: [24, -36], fB: [-12, -16], sa: -86, sg: 150, sb: 100, sbw: 1, nk: 2, glow: 0.6 },
  trcJetB: { hip: [0, -88], ln: -8, hd: -16, hF: [40, -44], hB: [22, -30], fF: [26, -30], fB: [-14, -22], sa: -87, sg: 126, sb: 80, sbw: 1, nk: 2, glow: 0.8 },
  trcJetC: { hip: [0, -90], ln: -12, hd: -20, hF: [34, -58], hB: [18, -46], fF: [30, -24], fB: [-16, -28], sa: -88, sg: 100, sb: 56, sbw: 1, nk: 2, glow: 1 },
  trcJetEnd: { hip: [0, -92], ln: -16, hd: -24, hF: [24, -68], hB: [10, -56], fF: [24, -34], fB: [-20, -18], sa: -92, sg: 74, sb: 34, sbw: 1, nk: 2, glow: 1 },

  // ---------- leve ←: Ensō ----------
  trcEnsoA: { hip: [10, -76], ln: 12, hd: 0, hF: [54, -14], hB: [-14, 24], fF: [46, 0], fB: [-40, 0], sa: 34, sg: 100, glow: 0.6 },
  trcEnsoB: { hip: [0, -50], ln: 40, hd: 20, hF: [26, 34], hB: [-20, 30], fF: [42, 0], fB: [-46, 0], sa: 170, sg: 100, glow: 0.8, gh: 0.6 },
  trcEnsoC: { hip: [-4, -86], ln: -10, hd: -14, hF: [-34, -40], hB: [-12, 10], fF: [40, -10], fB: [-40, 0], sa: -146, sg: 100, glow: 0.9, gh: 0.7 },
  trcEnsoD: { hip: [14, -78], ln: 16, hd: -4, hF: [46, -44], hB: [-14, 22], fF: [50, 0], fB: [-40, 0], sa: -40, sg: 100, glow: 1 },
  trcEnsoEnd: { hip: [30, -64], ln: 30, hd: -6, hF: [52, -4], hB: [-26, 22], fF: [80, 0], fB: [-54, 0], sa: 8, sg: 66, glow: 1 },

  // ---------- chute parado: Compasso do Velho ----------
  trcPolePlant: { hip: [2, -74], ln: 14, hd: 4, hF: [50, 6], hB: [34, 18], fF: [24, -6], fB: [-34, 0], sa: 86, sg: 160, sb: 110, sbw: 1, nk: 2, glow: 0.5 },
  trcPoleA: { hip: [18, -104], ln: -20, hd: 8, hF: [26, 26], hB: [12, 34], fF: [106, -68], fB: [26, -56], sa: 82, sg: 160, sb: 110, sbw: 1, nk: 2 },
  trcPoleB: { hip: [-6, -108], ln: 12, hd: -2, hF: [52, 34], hB: [38, 42], fF: [92, -56], fB: [-44, -62], sa: 86, sg: 160, sb: 110, sbw: 1, nk: 2 },
  trcPoleC: { hip: [24, -112], ln: -24, hd: 10, hF: [18, 38], hB: [6, 46], fF: [108, -48], fB: [66, -88], sa: 76, sg: 160, sb: 110, sbw: 1, nk: 2 },
  trcPoleW: { hip: [-6, -124], ln: 18, hd: 4, hF: [38, 40], hB: [24, 48], fF: [22, -100], fB: [-22, -96], sa: 88, sg: 160, sb: 110, sbw: 1, nk: 2, glow: 0.8 },
  trcPoleGo: { hip: [30, -102], ln: -40, hd: 16, hF: [-6, 18], hB: [-16, 26], fF: [118, -76], fB: [92, -64], sa: 100, sg: 160, sb: 110, sbw: 1, nk: 2, glow: 1 },

  // ---------- chute →: Pegadas na Folha ----------
  trcRunA: { hip: [16, -84], ln: -14, hd: 6, hF: [16, 8], hB: [-22, 16], fF: [98, -36], fB: [-10, 0], sa: 192, sg: 124 },
  trcRunB: { hip: [20, -82], ln: -12, hd: 6, hF: [14, 8], hB: [-22, 18], fF: [-6, 0], fB: [96, -40], sa: 192, sg: 124 },
  trcRunC: { hip: [20, -86], ln: -16, hd: 8, hF: [12, 4], hB: [-24, 14], fF: [104, -60], fB: [-14, 0], sa: 192, sg: 124 },
  trcRunW: { hip: [6, -62], ln: 22, hd: -4, hF: [14, 6], hB: [-24, 20], fF: [36, 0], fB: [-40, 0], sa: 190, sg: 124, glow: 0.6 },
  trcRunGo: { hip: [22, -116], ln: -46, hd: 18, hF: [-14, 2], hB: [-30, -8], fF: [114, -94], fB: [92, -80], sa: 200, sg: 124, glow: 1 },
  trcRunLand: { hip: [10, -46], ln: 26, hd: 6, hF: [30, 30], hB: [-8, 36], fF: [42, 0], fB: [-44, 0], sa: -30, sg: 118 },

  // ---------- chute ↓: Pedra de Tinta ----------
  trcShinA: { hip: [-2, -66], ln: 6, hd: 8, hF: [28, 10], hB: [-20, 14], fF: [94, -12], fB: [-30, 0], sa: -64, sg: 118 },
  trcShinB: { hip: [-2, -62], ln: 8, hd: 8, hF: [28, 10], hB: [-20, 14], fF: [20, 0], fB: [90, -14], sa: -64, sg: 118 },
  trcStoneGrab: { hip: [-4, -68], ln: 16, hd: 12, hF: [28, 0], hB: [8, 40], fF: [34, 0], fB: [-38, 0], sa: -70, sg: 118, nk: 3 },
  trcStoneUp: { hip: [-8, -92], ln: -18, hd: -8, hF: [22, 12], hB: [-6, -66], fF: [30, 0], fB: [-44, 0], sa: -60, sg: 118, nk: 3, glow: 0.8 },
  trcStoneHit: { hip: [20, -46], ln: 46, hd: 10, hF: [8, 22], hB: [62, 36], fF: [58, 0], fB: [-52, 0], sa: -52, sg: 118, nk: 3, glow: 1 },

  // ---------- chute ↑: Manga ao Céu ----------
  trcSkyA: { hip: [0, -88], ln: -18, hd: -6, hF: [30, -16], hB: [-40, -30], fF: [84, -82], fB: [-12, -30], sa: -110, sg: 118, glow: 0.4 },
  trcSkyB: { hip: [0, -88], ln: -22, hd: -8, hF: [30, -16], hB: [-40, -30], fF: [-6, -34], fB: [84, -96], sa: -110, sg: 118, glow: 0.4 },
  trcSkyC: { hip: [0, -92], ln: -26, hd: -14, hF: [34, -38], hB: [-44, -40], fF: [62, -142], fB: [-8, -36], sa: -120, sg: 118, glow: 0.8 },
  trcSkyAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [22, -6], hB: [-14, 10], fF: [90, -60], fB: [-14, -30], sa: -100, sg: 118, glow: 1 },
  trcSkyOpen: { hip: [0, -94], ln: -10, hd: -22, hF: [50, -50], hB: [-52, -50], fF: [20, -36], fB: [-20, -30], sa: -60, sg: 118, glow: 1 },

  // ---------- chute ←: Folha Virada ----------
  trcFlipW: { hip: [-4, -46], ln: 32, hd: 0, hF: [20, 26], hB: [-28, 44], fF: [50, 0], fB: [-40, 0], sa: 180, sg: 124 },
  trcFlipA: { hip: [10, -46], ln: 40, hd: 20, hF: [18, 56], hB: [-12, 58], fF: [40, -58], fB: [-40, -110], sa: 190, sg: 124, rot: 0, gh: 0.7 },
  trcFlipUp: { hip: [0, -56], ln: 14, hd: 10, hF: [24, 8], hB: [-10, 28], fF: [30, 0], fB: [-44, 0], sa: -60, sg: 118 },
  trcFlipKick: { hip: [6, -86], ln: 26, hd: 10, hF: [18, 14], hB: [20, 40], fF: [22, 0], fB: [-100, -80], sa: -40, sg: 118, nk: 1, glow: 0.7 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function trcPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = trcLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.trcPass = { x0: F.x, x1 };
  }
  const V = F.trcPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.io((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.trcPass = null;
}
const trcFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
// o caminho real da ponta durante o combo, para virar peça
function trcTrace(F, f, f0, f1) {
  if (f === f0) F.trcTr = [];
  if (f >= f0 && f <= f1) { const p = trcJointWorld(F, f, 'tip'); if (p) F.trcTr.push(p); }
}

Object.assign(MOVES.ink, {
  // ---------- leve → ----------
  LF2: {
    name: 'Segundo Risco', s: 6, a: 3, r: 15,
    anim: [[0, 'trcLine'], [2, { p: 'trcLine2W', gh: 0.3 }, 'o'], [6, { p: 'trcLine2', gh: 0.8 }, 'snap'], [9, { p: 'trcLine2', gh: 0.3 }], [16, { p: 'trcLine2', hF: [40, 6], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 280], [10, 0]],
    trcW: [2, 12],
    hits: [{ f: 6, n: 3, seg: TRC_TIP, pad: 18, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcWet', stain: 60 }],
  },
  // a ponta sobe e desce enquanto ele anda, e a onda vira linha que o oponente carrega no corpo
  LCF: {
    name: 'Onda do Escriba', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'trcLine2'], [1, { p: 'trcWaveA', hF: [40, -30] }, 'o'], [4, { p: 'trcWaveA', gh: 0.6 }, 'snap'], [10, { p: 'trcWaveB', gh: 0.8 }, 'sine'],
      [16, { p: 'trcWaveC', gh: 0.8 }, 'sine'], [22, { p: 'trcWaveD', gh: 0.8 }, 'sine'], [27, { p: 'trcWaveW', gh: 0.3 }, 'o'], [31, { p: 'trcWaveW', hip: [-14, -68] }],
      [34, { p: 'trcWaveGo', gh: 1 }, 'snap'], [40, 'trcWaveGo'], [48, { p: 'trcSweepEnd', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 280], [22, 300], [26, 60], [31, 0], [33, 1040], [38, 400], [40, 0]],
    hits: [
      { f: 4, n: 3, seg: TRC_TIP, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab', stain: 80 },
      { f: 11, n: 2, seg: TRC_TIP, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 17, n: 2, seg: TRC_TIP, pad: 22, dmg: 18, stun: 26, bstun: 9, kb: [90, 0], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 23, n: 2, seg: TRC_TIP, pad: 22, dmg: 18, stun: 30, bstun: 9, kb: [60, 0], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 34, n: 4, seg: TRC_TIP, pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [1060, -240], akb: [1060, -260], wb: true, stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcWetHuge', big: 2, stain: 200 },
    ],
    ev: [[1, 'trcDrag'], [27, 'trcWind'], [34, 'trcDrag']],
    script(M, F, O, f) {
      trcTrace(F, f, 3, 38);
      trcGrip(M, F, O, f, 5, 30, { joint: 'tip', dx: 40, k: 0.3, ground: true });
      if (f === 38) trcFinPiece(M, F, 'LCF', F.trcTr, 'wave', { w: 30 });
    },
    cancel: ['X'], cw: [36, 54],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Outro Ponto', s: 6, a: 3, r: 15,
    anim: [[0, 'trcPoke'], [3, { p: 'trcPoke2W', gh: 0.3 }, 'o'], [6, { p: 'trcPoke2', gh: 0.8 }, 'snap'], [9, { p: 'trcPoke2', gh: 0.3 }], [16, { p: 'trcPoke2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    trcW: [5, 10],
    hits: [{ f: 6, n: 3, seg: TRC_TIP, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'trcWet', sfx: 'trcWet', stain: 70 }],
    ev: [[6, 'trcDotFloor']],
  },
  // três estocadas abrindo em leque, o pincel sobe nas duas mãos e esmaga: cinco manchas abertas no chão
  LCD: {
    name: 'Leque de Manchas', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'trcPoke2'], [1, { p: 'trcFanL', sa: 60 }, 'o'], [3, { p: 'trcFanL', gh: 0.7 }, 'snap'], [7, { p: 'trcFanL', hF: [30, 14] }, 'o'],
      [10, { p: 'trcFanM', gh: 0.8 }, 'snap'], [14, { p: 'trcFanM', hF: [44, 14] }, 'o'], [17, { p: 'trcFanR', gh: 0.8 }, 'snap'], [21, 'trcFanR'],
      [26, { p: 'trcFanUp', gh: 0.3 }, 'o'], [31, { p: 'trcFanUp', hip: [-6, -96] }], [33, { p: 'trcFanDown', gh: 1 }, 'snap'], [39, 'trcFanDown'], [50, { p: 'trcCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: TRC_TIP, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [30, 0], stop: 3, h: 'low', fx: 'trcWet', sfx: 'trcDab', stain: 90 },
      { f: 10, n: 3, seg: TRC_TIP, pad: 24, dmg: 20, stun: 26, bstun: 9, kb: [20, 0], stop: 4, h: 'low', fx: 'trcWet', sfx: 'trcDab' },
      { f: 17, n: 3, seg: TRC_TIP, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [20, 0], stop: 4, h: 'low', fx: 'trcWet', sfx: 'trcDab' },
      { f: 33, n: 4, seg: TRC_TIP, pad: 30, dmg: 66, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'trcHuge', sfx: 'trcWetHuge', big: 2, stain: 200 },
    ],
    ev: [[3, 'trcDotFloor'], [10, 'trcDotFloor'], [17, 'trcDotFloor'], [26, 'trcWind'], [33, 'trcFloorSplash']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      trcGrip(M, F, O, f, 7, 32, { joint: 'tip', dx: 10, k: 0.36, ground: true });
      if (f === 34) {
        const ax = F.x + F.face * 104, pts = [];
        for (let i = 0; i < 5; i++) pts.push([ax + F.face * (i - 2) * 64, -3]);
        trcFinPiece(M, F, 'LCD', pts, 'fan', { w: 30 });
      }
    },
    cancel: ['X'], cw: [35, 56],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Risco que Persegue', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'trcLiftTop'], [2, { p: 'trcCrouch', gh: 0.2 }, 'o'], [4, { p: 'trcTuck', gh: 0.6 }, 'o'], [7, { p: 'trcUp2', gh: 0.8 }, 'snap'], [11, { p: 'trcUp2', gh: 0.3 }], [20, { p: 'trcFall', gh: 0 }, 'sine'], [30, 'trcFall']],
    trcW: [4, 13],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 64, 520);
    },
    hits: [{ f: 7, n: 4, seg: TRC_TIP, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcWet', stain: 60 }],
    ev: [[3, 'trcStep']],
  },
  // sobe com o oponente espetado na ponta: o jato sai do chão e vai até onde ele chegou
  LCU: {
    name: 'Jato ao Contrário', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'trcUp2'], [1, { p: 'trcJetA', sg: 180 }, 'o'], [3, { p: 'trcJetA', gh: 0.7 }, 'snap'], [8, 'trcJetA'],
      [10, { p: 'trcJetB', gh: 0.7 }, 'snap'], [14, 'trcJetB'], [16, { p: 'trcJetC', gh: 0.7 }, 'snap'], [20, 'trcJetC'],
      [23, { p: 'trcJetEnd', gh: 1 }, 'snap'], [28, 'trcJetEnd'], [36, { p: 'trcFall', gh: 0 }, 'o'], [51, 'trcFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -500, 20], [16, -420, 10], [28, 1000, 40]],
    hits: [
      { f: 3, n: 4, seg: TRC_TIP, pad: 28, dmg: 18, stun: 28, kb: [20, -500], akb: [20, -500], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab', stain: 90 },
      { f: 10, n: 2, seg: TRC_TIP, pad: 26, dmg: 20, stun: 28, kb: [20, -480], akb: [20, -480], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 16, n: 2, seg: TRC_TIP, pad: 26, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 23, n: 4, seg: TRC_TIP, pad: 28, dmg: 62, stun: 40, kb: [160, -1150], akb: [160, -1150], stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcWetHuge', big: 2, stain: 200 },
    ],
    ev: [[1, 'trcDrag'], [23, 'trcFlick']],
    script(M, F, O, f) {
      trcGrip(M, F, O, f, 4, 22, { joint: 'tip', dy: 80, dx: 8, k: 0.46 });
      if (f === 2) F.trcJetX = F.x + F.face * 66;
      if (f === 24) {
        const top = trcJointWorld(F, f, 'tip'), x = F.trcJetX, pts = [];
        for (let i = 0; i <= 8; i++) pts.push([lerp(x, top[0], i / 8) + Math.sin(i * 1.3) * 7, lerp(-3, top[1], i / 8)]);
        trcFinPiece(M, F, 'LCU', pts, 'jet', { w: 42 });
      }
    },
    cancel: ['X'], cw: [24, 38],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Diagonal que Puxa', s: 8, a: 4, r: 17,
    anim: [[0, 'trcDiagHop'], [3, { p: 'trcBack2W', gh: 0.2 }, 'o'], [8, { p: 'trcBack2', gh: 0.8 }, 'snap'], [11, { p: 'trcBack2', gh: 0.3 }], [16, { p: 'trcPull2', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0], [14, -120], [18, 0]],
    trcW: [5, 14],
    hits: [{ f: 8, n: 4, seg: TRC_TIP, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcWet', stain: 70 }],
  },
  // o círculo de uma pincelada só: abre por baixo, passa pelo outro lado do oponente, fecha por cima
  LCB: {
    name: 'Ensō', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'trcPull2'], [1, { p: 'trcEnsoA', sa: 10 }, 'o'], [3, { p: 'trcEnsoA', gh: 0.7 }, 'snap'], [7, { p: 'trcEnsoB' }, 'o'], [12, { p: 'trcEnsoB' }],
      [15, { p: 'trcEnsoC', gh: 0.8 }, 'o'], [19, { p: 'trcEnsoD', gh: 0.9 }, 'snap'], [24, 'trcEnsoD'],
      [28, { p: 'trcSweepW', gh: 0.2 }, 'o'], [31, { p: 'trcSweepW', hip: [-20, -70] }], [33, { p: 'trcEnsoEnd', gh: 1 }, 'snap'], [39, 'trcEnsoEnd'], [47, { p: 'trcSweepEnd', gh: 0 }, 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 320], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      if (f === 4) {
        const x = O.x, y = O.y - 96, pts = [];
        const lim = ARENA.half + 20;
        for (let i = 0; i <= 26; i++) {
          const a = F.face > 0 ? 2.5 - i / 26 * TAU * 0.97 : Math.PI - 2.5 + i / 26 * TAU * 0.97;
          pts.push([clamp(x + Math.cos(a) * 118, -lim, lim), Math.min(-3, y + Math.sin(a) * 104)]);
        }
        trcFinPiece(M, F, 'LCB', pts, 'enso', { w: 34, o: { reveal: 18 } });
      }
      trcPassThrough(M, F, O, f, 6, 9, 74);
      if (f === 15) trcFaceOpp(F, O);
      if (F.hitMask & 1) O.vx = 0;
    },
    hits: [
      { f: 3, n: 3, seg: TRC_TIP, pad: 22, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcDab', stain: 90 },
      { f: 19, n: 3, seg: TRC_TIP, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'trcWetBig', sfx: 'trcWetBig' },
      { f: 33, n: 4, seg: TRC_TIP, pad: 26, dmg: 72, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcWetHuge', big: 2, stain: 200 },
    ],
    ev: [[7, 'trcEnsoFx'], [28, 'trcWind'], [33, 'trcDrag']],
    cancel: ['X'], cw: [34, 52],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Sandália Trocada', s: 7, a: 4, r: 17,
    anim: [[0, 'trcKick'], [3, { p: 'trcKickW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'trcSwitch', gh: 0.7 }, 'snap'], [11, { p: 'trcSwitch', gh: 0.3 }], [18, { p: 'trcKickW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: TRC_HEEL, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'trcKick', sfx: 'trcKick' }],
    ev: [[7, 'trcHem']],
  },
  // finca as cerdas no chão, sobe pelo cabo e gira em volta do poste chutando; o fecho desce com os dois pés
  KC: {
    name: 'Compasso do Velho', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'trcSwitch'], [1, { p: 'trcPolePlant', gh: 0.3 }, 'o'], [3, { p: 'trcPoleA', gh: 0.8 }, 'o'], [8, { p: 'trcPoleA', gh: 0.4 }],
      [11, { p: 'trcPoleB', gh: 0.8 }, 'sine'], [15, { p: 'trcPoleB', gh: 0.4 }], [18, { p: 'trcPoleC', gh: 0.8 }, 'sine'], [24, { p: 'trcPoleC', gh: 0.4 }],
      [29, { p: 'trcPoleW', gh: 0.3 }, 'o'], [31, 'trcPoleW'], [33, { p: 'trcPoleGo', gh: 1 }, 'snap'], [38, 'trcPoleGo'], [46, { p: 'trcCrane', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 120], [14, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 4, n: 3, seg: TRC_LEG_HIP, pad: 24, dmg: 20, stun: 24, bstun: 10, kb: [60, 0], stop: 3, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 11, n: 3, seg: TRC_LEG_HIP, pad: 28, dmg: 22, stun: 26, bstun: 10, kb: [50, 0], stop: 4, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 18, n: 3, seg: [TRC_LEG_HIP, TRC_HEEL_HIP], pad: 28, dmg: 26, stun: 30, bstun: 10, kb: [20, 0], stop: 5, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 33, n: 4, seg: [TRC_LEG_HIP, TRC_HEEL_HIP], pad: 28, dmg: 66, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcKick', big: 2 },
    ],
    ev: [[1, 'trcPlant'], [33, 'trcSleeves']],
    script(M, F, O, f) {
      trcGrip(M, F, O, f, 12, 31, { joint: 'tip', dx: 74, k: 0.24, ground: true });
      if (f === 3) {
        const c = trcJointWorld(F, 2, 'tip') || [F.x, -3], x = c[0], pts = [];
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * TAU;
          pts.push([x + Math.cos(a) * (96 + (i % 3) * 16), Math.min(-3, -8 + Math.sin(a) * 16 - (i % 2) * 8)]);
        }
        trcFinPiece(M, F, 'KC', pts, 'ring', { w: 18, cost: 4 });
      }
    },
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Passo Longo', s: 7, a: 5, r: 18,
    anim: [[0, 'trcSide'], [3, { p: 'trcFly2W', gh: 0.3 }, 'o'], [7, { p: 'trcFly2', gh: 0.8 }, 'snap'], [12, { p: 'trcFly2', gh: 0.3 }], [19, { p: 'trcLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [TRC_LEG, TRC_HEEL], pad: 22, dmg: 42, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'trcKick', sfx: 'trcKick' }],
    ev: [[3, 'trcStep'], [7, 'trcHem']],
  },
  // corre chutando e cada passo fica no chão, em preto; o último salto vem com os dois pés
  KCF: {
    name: 'Pegadas na Folha', s: 3, a: 27, r: 28, multi: true,
    anim: [
      [0, 'trcFly2'], [1, { p: 'trcCrane', gh: 0.2 }, 'o'], [3, { p: 'trcRunA', gh: 0.7 }, 'snap'], [6, { p: 'trcCrane', gh: 0.2 }, 'o'],
      [9, { p: 'trcRunB', gh: 0.7 }, 'snap'], [12, { p: 'trcCrane' }, 'o'], [15, { p: 'trcRunC', gh: 0.7 }, 'snap'], [19, { p: 'trcCrane', gh: 0.2 }, 'o'],
      [22, { p: 'trcRunW', gh: 0.2 }, 'o'], [25, { p: 'trcRunW', hip: [2, -58] }], [28, { p: 'trcRunGo', gh: 1 }, 'snap'], [34, { p: 'trcRunGo', gh: 0.4 }], [42, { p: 'trcRunLand', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 320], [18, 300], [20, 0], [25, 0], [27, 980], [33, 600], [37, 0]],
    impulse: [[27, -480]],
    hits: [
      { f: 3, n: 2, seg: TRC_LEG_HIP, pad: 22, dmg: 22, stun: 24, bstun: 10, kb: [130, 0], stop: 4, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 9, n: 2, seg: TRC_HEEL_HIP, pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 15, n: 3, seg: TRC_LEG_HIP, pad: 24, dmg: 24, stun: 26, bstun: 10, kb: [160, 0], stop: 4, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 28, n: 4, seg: [TRC_LEG, TRC_HEEL], pad: 26, dmg: 70, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcKick', big: 2 },
    ],
    ev: [[1, 'trcStep'], [7, 'trcStep'], [13, 'trcStep'], [22, 'trcStep'], [27, 'trcSleeves']],
    script(M, F, O, f) {
      if (f === 1) F.trcTr = [];
      if (f === 2 || f === 8 || f === 14 || f === 20) F.trcTr.push([F.x + F.face * 36, -3]);
      if (f === 26) { F.trcTr.push([F.x + F.face * 36, -3]); trcFinPiece(M, F, 'KCF', F.trcTr, 'prints', { w: 20, cost: 4, o: { dir: F.face } }); }
    },
    cancel: ['X'], cw: [29, 44],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Sola Rasteira', s: 5, a: 4, r: 17,
    anim: [[0, 'trcStomp'], [2, { p: 'trcScoopW', gh: 0.2 }, 'o'], [5, { p: 'trcScoop', gh: 0.8 }, 'snap'], [9, { p: 'trcScoop', gh: 0.3 }], [16, { p: 'trcScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: TRC_LEG, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'trcKick', sfx: 'trcKick' }],
  },
  // duas caneladas, a mão arranca a pedra de tinta do cinto, sobe, e a pedra desce: o kanji 石 surge onde bateu
  KCD: {
    name: 'Pedra de Tinta', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'trcScoop'], [1, { p: 'trcStompW', gh: 0.2 }, 'o'], [3, { p: 'trcShinA', gh: 0.8 }, 'snap'], [7, { p: 'trcStompW' }, 'o'], [10, { p: 'trcShinB', gh: 0.8 }, 'snap'], [14, 'trcStoneGrab', 'o'],
      [18, 'trcStoneGrab'], [25, { p: 'trcStoneUp', gh: 0.4 }, 'o'], [29, { p: 'trcStoneUp', hip: [-10, -96] }], [31, { p: 'trcStoneHit', gh: 1 }, 'snap'], [37, 'trcStoneHit'], [47, { p: 'trcCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [8, 80], [11, 0]],
    hits: [
      { f: 3, n: 3, seg: TRC_LEG, pad: 24, dmg: 24, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'trcKick', sfx: 'trcKick' },
      { f: 10, n: 3, seg: TRC_HEEL, pad: 24, dmg: 26, stun: 34, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'trcKick', sfx: 'trcKick' },
      { f: 31, n: 4, seg: ['sh', 'eB', 'hB'], pad: 34, dmg: 78, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'trcHuge', sfx: 'trcStone', big: 2 },
    ],
    ev: [[14, 'trcStoneOff'], [31, 'trcFloorSplash']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      trcGrip(M, F, O, f, 11, 30, { joint: 'hF', dx: 60, k: 0.34, ground: true });
      if (f === 32) {
        const x = F.x + F.face * 118;
        trcFinPiece(M, F, 'KCD', [[x - 60, -5], [x - 34, -44], [x, -86], [x + 34, -44], [x + 60, -5], [x, -5]], 'kanji', { w: 26, cost: 4, o: { ch: 'stone', x, size: 92 } });
      }
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau de Manga', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'trcChinTop'], [2, { p: 'trcTuck', gh: 0.3 }, 'o'], [6, { p: 'trcAirUp', gh: 0.8 }, 'snap'], [10, { p: 'trcAirUp', gh: 0.3 }], [18, { p: 'trcFall', gh: 0 }, 'o'], [28, 'trcFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: TRC_LEG, pad: 24, dmg: 40, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'trcKick', sfx: 'trcKick' }],
    ev: [[2, 'trcSleeves']],
  },
  // sobe chutando com as mangas abertas; lá em cima sacode os braços e chove tinta sobre o palco; o calcanhar crava
  KCU: {
    name: 'Manga ao Céu', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'trcAirUp'], [1, { p: 'trcSkyA', fF: [34, -60] }, 'o'], [3, { p: 'trcSkyA', gh: 0.7 }, 'snap'], [8, 'trcSkyA'],
      [10, { p: 'trcSkyB', gh: 0.7 }, 'snap'], [14, 'trcSkyB'], [17, { p: 'trcSkyOpen', gh: 0.6 }, 'o'], [24, { p: 'trcSkyOpen', hF: [58, -38], hB: [-58, -38] }, 'sine'],
      [27, { p: 'trcSkyC', gh: 0.4 }, 'o'], [29, 'trcSkyC'], [30, { p: 'trcSkyAxe', gh: 1 }, 'snap'], [36, { p: 'trcSkyAxe', fF: [84, -30] }], [44, { p: 'trcFall', gh: 0 }, 'o'], [52, 'trcFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -440, 10], [17, -340, 10], [24, -240, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: TRC_LEG_HIP, pad: 28, dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 10, n: 2, seg: TRC_HEEL_HIP, pad: 28, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'trcKick', sfx: 'trcKick' },
      { f: 17, n: 2, seg: ['sh', 'hB'], pad: 44, dmg: 26, stun: 30, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'trcWet', sfx: 'trcDab' },
      { f: 30, n: 4, seg: TRC_LEG, pad: 28, dmg: 64, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'trcHuge', sfx: 'trcKick', big: 2 },
    ],
    ev: [[1, 'trcSleeves'], [17, 'trcRainFx']],
    script(M, F, O, f) {
      trcGrip(M, F, O, f, 4, 29, { joint: 'fF', dy: 78, dx: 24, k: 0.45 });
      if (f === 18) {
        const pts = [];
        for (let i = 0; i < 9; i++) {
          const x = F.x + (i - 4) * 62 + F.face * 20;
          pts.push([x, Math.min(-6, F.y - 130 + (i % 2) * 22)]);
          pts.push([x, -5 - (i % 3) * 12]);
        }
        trcFinPiece(M, F, 'KCU', pts, 'rain', { w: 9, cost: 6 });
      }
    },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Calcanhar da Página', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'trcChamber', turn: 2.5 }, 'i2'], [8, { p: 'trcHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'trcHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: TRC_HEEL, pad: 26, dmg: 38, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'trcKick', sfx: 'trcKick' }],
    ev: [[8, 'trcSleeves']],
  },
  // estrela por baixo do oponente, como quem vira a página; do outro lado bate o carimbo no chão e o coice manda embora
  KCB: {
    name: 'Folha Virada', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'trcFlipW', gh: 0.2 }, 'o'], [5, { p: 'trcFlipA', gh: 0.9, rot: 60 }, 'o'], [9, { p: 'trcFlipA', gh: 0.8, rot: 200 }], [12, { p: 'trcFlipA', gh: 0.6, rot: 340 }],
      [15, { p: 'trcFlipUp', rot: 360, gh: 0.3 }, 'o'], [18, { p: 'trcStamp', rot: 360, gh: 0.8 }, 'snap'], [22, { p: 'trcStampEnd', rot: 360 }, 'o'],
      [26, { p: 'trcChamber', turn: 0.5, rot: 360 }, 'i2'], [31, { p: 'trcFlipKick', turn: 1, rot: 360, gh: 1 }, 'snap'], [36, { p: 'trcFlipKick', turn: 1.15, rot: 360, gh: 0.3 }], [44, { p: 'ready', turn: 2, rot: 360, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2, rot: 360 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      trcPassThrough(M, F, O, f, 4, 9, 78);
      if (f === 14) trcFaceOpp(F, O);
      if (f === 19) {
        const p = trcJointWorld(F, 18, 'hB') || [F.x, -3], x = p[0];
        trcFinPiece(M, F, 'KCB', [[x - 40, -3], [x, -3], [x + 40, -3]], 'seal', { w: 20, cost: 4, o: { x } });
      }
    },
    hits: [
      { f: 5, n: 4, seg: TRC_LEG_HIP, pad: 26, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'trcKick', sfx: 'trcKick' },
      { f: 18, n: 3, seg: ['sh', 'hB'], pad: 28, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'trcStampHit', sfx: 'trcStamp' },
      { f: 31, n: 4, seg: TRC_HEEL_HIP, pad: 28, dmg: 76, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'trcHuge', sfx: 'trcKick', big: 2 },
    ],
    ev: [[3, 'trcSleeves'], [18, 'trcStampFx'], [31, 'trcHem']],
    cancel: ['X'], cw: [32, 48],
  },
});
