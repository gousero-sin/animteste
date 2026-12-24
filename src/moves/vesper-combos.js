// Vésper: segundos pontos e as dez sequências de linha e de sola.
'use strict';

Object.assign(VSP_DEF.poses, vspPoses({
  vspCReach: { hip: [24, -82], ln: 35, hd: -18, hF: [70, -2], hB: [-33, 13], fF: [66, 0], fB: [-40, 0], swa: -7, gh: 0.7 },
  vspCTuck: { hip: [-9, -79], ln: -12, hd: 12, hF: [18, -31], hB: [-34, 9], fF: [39, 0], fB: [-45, 0], swa: -100, gh: 0.2 },
  vspCStoneGather: { hip: [-8, -76], ln: -18, hd: 18, hF: [27, -25], hB: [26, 6], fF: [43, -67], fB: [-34, 0], swa: -120, gh: 0.25 },
  vspCGlass: { hip: [13, -90], ln: -27, hd: 26, hF: [-14, -25], hB: [-39, 10], fF: [96, -65], fB: [-25, 0], swa: 211, gh: 0.8 },
  vspCPinch: { hip: [12, -55], ln: 36, hd: -9, hF: [32, 40], hB: [43, 21], fF: [56, 0], fB: [-36, 0], swa: 51, gh: 0.5 },
  vspCLowPull: { hip: [-2, -56], ln: 25, hd: -14, hF: [63, 49], hB: [-21, 26], fF: [60, 0], fB: [-38, 0], swa: 24, gh: 0.8 },
  vspCBrace: { hip: [4, -69], ln: 31, hd: -6, hF: [8, 19], hB: [-34, 22], fF: [39, 0], fB: [-36, 0], swa: 39, gh: 0.2 },
  vspCFollow: { hip: [13, -96], ln: 19, hd: -23, hF: [31, -58], hB: [-26, 5], fF: [51, -36], fB: [-14, -22], swa: -35, gh: 1 },
  vspCOver: { hip: [5, -90], ln: 28, hd: -12, hF: [58, -27], hB: [-28, -12], fF: [27, -40], fB: [-28, -29], swa: 21, gh: 0.65 },
  vspCReel: { hip: [-6, -82], ln: -25, hd: 22, hF: [30, 4], hB: [32, -24], fF: [48, 0], fB: [-35, 0], swa: 15, turn: 0.23, gh: 0.76 },
  vspCHaul: { hip: [-15, -80], ln: -15, hd: 20, hF: [-11, -8], hB: [32, 7], fF: [40, 0], fB: [-49, 0], swa: -40, gh: 0.4 },
  vspCKneeRun: { hip: [23, -89], ln: 21, hd: -17, hF: [-23, -15], hB: [33, -12], fF: [60, -57], fB: [-30, 0], swa: 235, gh: 0.55 },
  vspCStride: { hip: [28, -82], ln: -5, hd: 2, hF: [7, -23], hB: [-31, -1], fF: [5, 0], fB: [100, -49], swa: -29, gh: 0.85 },
  vspCSill: { hip: [12, -48], ln: 22, hd: -6, hF: [20, -10], hB: [-28, -4], fF: [79, -20], fB: [-28, 0], swa: -30, gh: 0.8 },
  vspCSuspended: { hip: [4, -89], ln: 5, hd: -18, hF: [37, -16], hB: [-24, 3], fF: [67, -87], fB: [-20, -26], swa: -49, gh: 0.85 },
  vspCInHeel: { hip: [7, -81], ln: -24, hd: 20, hF: [-30, -19], hB: [25, -10], fF: [61, -42], fB: [-33, 0], swa: -146, turn: 0.25, gh: 0.74 },

  vspCNeedle: { hip: [11, -84], ln: 20, hd: -8, hF: [60, -8], hB: [-19, 4], fF: [45, 0], fB: [-40, 0], swa: -5, gh: 0.6 },
  vspCPalmWind: { hip: [-8, -82], ln: -8, hd: 12, hF: [-8, -27], hB: [9, -24], fF: [44, 0], fB: [-46, 0], swa: -107, gh: 0.2 },
  vspCPalm: { hip: [17, -78], ln: 24, hd: -17, hF: [3, -43], hB: [59, -6], fF: [52, 0], fB: [-52, 0], swa: -109, gh: 0.75 },
  vspCPart: { hip: [4, -83], ln: 9, hd: -9, hF: [56, -39], hB: [-52, 4], fF: [49, 0], fB: [-43, 0], swa: 29, gh: 0.3 },
  vspCSeam: { hip: [20, -73], ln: 46, hd: -19, hF: [-17, 26], hB: [44, 9], fF: [67, 0], fB: [-43, 0], swa: 11, gh: 1 },

  vspCPleatLow: { hip: [20, -64], ln: 32, hd: -14, hF: [61, 21], hB: [-29, 1], fF: [69, 0], fB: [-42, 0], swa: 17, gh: 0.72 },
  vspCPleatHigh: { hip: [23, -87], ln: 30, hd: -17, hF: [62, -18], hB: [-25, 21], fF: [65, -18], fB: [-46, 0], swa: -17, gh: 0.76 },
  vspCDoorWind: { hip: [-10, -80], ln: -13, hd: 12, hF: [21, -55], hB: [25, 25], fF: [57, 0], fB: [-40, 0], swa: -80, gh: 0.35 },
  vspCDoor: { hip: [27, -70], ln: 37, hd: -16, hF: [16, 26], hB: [54, 4], fF: [73, 0], fB: [-46, 0], swa: 55, gh: 0.98 },

  vspCTongue: { hip: [0, -50], ln: 38, hd: -17, hF: [48, 52], hB: [-24, 19], fF: [56, 0], fB: [-38, 0], swa: 17, gh: 0.68 },
  vspCPaper: { hip: [-7, -74], ln: -12, hd: 14, hF: [32, -49], hB: [55, -11], fF: [48, 0], fB: [-31, 0], swa: -38, gh: 0.88 },
  vspCPin: { hip: [16, -54], ln: 42, hd: -8, hF: [28, 37], hB: [51, 22], fF: [60, 0], fB: [-34, 0], swa: 84, gh: 1 },

  vspCDiagonal: { hip: [7, -93], ln: 24, hd: -28, hF: [50, -29], hB: [-29, 6], fF: [53, -56], fB: [-31, -18], swa: -42, gh: 0.7 },
  vspCOrbit: { hip: [4, -91], ln: 6, hd: -12, hF: [44, 2], hB: [-52, -13], fF: [16, -46], fB: [-19, -16], swa: -9, rot: 12, turn: 0.1, gh: 0.85 },
  vspCColumn: { hip: [4, -98], ln: -5, hd: -18, hF: [27, -67], hB: [30, 6], fF: [44, -16], fB: [-25, -41], swa: -86, gh: 1 },

  vspCBind: { hip: [9, -83], ln: 16, hd: -14, hF: [38, -9], hB: [30, -11], fF: [47, 0], fB: [-37, 0], swa: 12, gh: 0.74 },
  vspCHemUp: { hip: [3, -89], ln: 25, hd: 6, hF: [44, -42], hB: [-26, -14], fF: [18, -54], fB: [-33, -43], rot: 17, swa: -24, gh: 0.63 },
  vspCHemStitch: { hip: [5, -85], ln: 36, hd: 8, hF: [30, 54], hB: [-10, -18], fF: [18, -45], fB: [-26, -53], rot: 10, swa: 85, gh: 0.9 },
  vspCCrossCut: { hip: [19, -78], ln: 38, hd: -22, hF: [56, 17], hB: [-42, -2], fF: [64, 0], fB: [-46, 0], swa: 7, gh: 1 },

  vspCHeel: { hip: [4, -83], ln: -18, hd: 14, hF: [28, -24], hB: [-35, -3], fF: [74, -39], fB: [-24, 0], swa: -75, gh: 0.72 },
  vspCKnee: { hip: [17, -95], ln: 18, hd: -13, hF: [23, -54], hB: [21, 1], fF: [9, 0], fB: [61, -93], swa: -82, gh: 0.82 },
  vspCSole: { hip: [25, -81], ln: -28, hd: 24, hF: [-26, -38], hB: [33, 16], fF: [105, -59], fB: [-18, 0], swa: -130, gh: 1 },

  vspCSpring: { hip: [20, -97], ln: -24, hd: 22, hF: [-32, -29], hB: [-25, 8], fF: [97, -42], fB: [36, -49], rot: -13, swa: 193, gh: 0.86 },
  vspCStreet: { hip: [16, -91], ln: -29, hd: 20, hF: [-39, -19], hB: [27, 6], fF: [25, -21], fB: [113, -56], swa: 202, gh: 1 },

  vspCFissure: { hip: [12, -54], ln: 25, hd: -4, hF: [10, -15], hB: [-21, 35], fF: [89, -4], fB: [-29, 0], swa: 58, gh: 0.74 },
  vspCLift: { hip: [13, -87], ln: 5, hd: -11, hF: [45, -19], hB: [-29, 13], fF: [-13, 0], fB: [63, -85], swa: -37, gh: 0.85 },
  vspCAxeWind: { hip: [-3, -80], ln: -20, hd: 17, hF: [22, -36], hB: [-36, 1], fF: [48, -136], fB: [-28, 0], swa: -66, gh: 0.32 },
  vspCSlab: { hip: [16, -65], ln: 24, hd: 4, hF: [-9, 13], hB: [-36, -14], fF: [78, -3], fB: [-38, 0], swa: 73, gh: 1 },

  vspCStair: { hip: [11, -95], ln: 18, hd: -18, hF: [17, -35], hB: [-27, -8], fF: [45, -78], fB: [-8, -32], swa: -61, gh: 0.73 },
  vspCApex: { hip: [5, -94], ln: -11, hd: 4, hF: [39, -31], hB: [-45, -14], fF: [28, -38], fB: [74, -68], rot: -17, swa: -104, turn: 0.15, gh: 0.84 },
  vspCDrop: { hip: [18, -81], ln: 32, hd: -12, hF: [-21, -23], hB: [-31, 0], fF: [78, 25], fB: [8, -60], swa: -158, rot: 13, gh: 1 },

  vspCInvert: { hip: [5, -83], ln: -23, hd: 15, hF: [7, -28], hB: [34, 0], fF: [63, -61], fB: [-38, 0], swa: -134, turn: 0.24, gh: 0.79 },
  vspCVault: { hip: [-1, -91], ln: 21, hd: 9, hF: [35, -21], hB: [-32, -16], fF: [45, -53], fB: [-44, -54], rot: 30, swa: -23, gh: 0.7 },
  vspCVaultOver: { hip: [8, -87], ln: 25, hd: 10, hF: [24, -23], hB: [-32, 4], fF: [42, -49], fB: [38, 16], rot: 12, swa: -50, gh: 0.89 },
  vspCHinge: { hip: [24, -81], ln: 37, hd: -21, hF: [45, 1], hB: [-29, 6], fF: [44, 0], fB: [99, -52], swa: 35, gh: 1 },
}));

function vspComboHit(f, shape, box, dmg, extras = {}) {
  return {
    f, shape, box, dmg, n: 3, stun: 27, bstun: 10, kb: [24, 0], akb: [22, -160],
    stop: 5, h: 'mid', fx: 'vspFold', sfx: 'vspWeave', ...extras,
  };
}

// A faixa pontilhada abre no mesmo referencial, quadro e extensão da caixa de contato.
function vspComboMove(move, motion) {
  return {
    ...move,
    script(M, F, O, f) {
      if (motion) motion(M, F, O, f);
      for (const [i, h] of move.hits.entries()) {
        const tell = Math.max(1, h.f - 4);
        if (f !== tell && f !== h.f) continue;
        const [x, y, w, height] = h.box;
        const arc = F.vspComboArc?.mvAt === F.mvAt ? F.vspComboArc : null;
        const step = i + 1, phase = f === tell ? 'tell' : 'open';
        emit(M, 'vspCombo', F, {
          move: F.mv, shape: h.shape, phase, step, frame: f, x, y, w, h: height,
          angle: h.angle || 0, life: phase === 'tell' ? h.f - tell : h.n,
          crossed: arc?.crossed || false, travel: arc ? arc.to - arc.from : 0, peak: arc?.peak || 0,
        });
      }
    },
  };
}

function vspComboFollow(F, O, gap, maxV) {
  const previous = histAt(O, 0);
  if (previous) chaseTo(F, previous, gap, maxV);
}

function vspClimbStep(M, F, O, f) {
  if (f === 2) {
    const previous = histAt(O, 0);
    if (previous) leapAfter(F, previous, F.mv === 'KU2' ? -550 : -440, 490);
  }
  if (f >= 2 && f <= 9) vspComboFollow(F, O, 73, 490);
}

// Registra a saída pela posição do rival no fim do quadro anterior. Na parede,
// a costura fecha em arco curto do mesmo lado; bloquear o toque inicial também impede a passagem.
function vspComboVault(start, end, gap, peak) {
  return (M, F, O, f) => {
    if (f < start || f > end) return;
    if (f === start && F.confirmed) {
      const target = histAt(O, 0);
      if (target) {
        const dir = target.x === F.x ? F.face : sgn(target.x - F.x);
        const lim = ARENA.half - ARENA.wallPad;
        const out = target.x + dir * gap;
        const crossed = Math.abs(out) <= lim;
        const to = crossed ? out : target.x - dir * gap;
        F.vspComboArc = {
          mvAt: F.mvAt, from: F.x, fromY: F.y, to: clamp(to, -lim, lim),
          peak: crossed ? peak : 26, crossed, dir,
        };
      }
    }
    const arc = F.vspComboArc;
    if (arc?.mvAt !== F.mvAt) return;
    const u = (f - start) / (end - start);
    F.noPush = 1;
    F.x = lerp(arc.from, arc.to, Ease.sine(u));
    F.y = arc.fromY * (1 - u) - arc.peak * 4 * u * (1 - u);
    F.vx = 0;
    F.vy = F.y < 0 ? -statsOf(F).gravity * F.grav * DT : 0;
    if (f === end) F.face = arc.crossed ? -arc.dir : arc.dir;
  };
}

Object.assign(MOVES.vesper, {
  LF2: vspComboMove({
    name: 'Rebatida da Prega', s: 6, a: 3, r: 16,
    anim: [[0, 'vspLF'], [3, 'vspCTuck', 'o'], [6, 'vspCReach', 'snap'], [9, 'vspCReach'],
      [14, { p: 'vspCBrace', hF: [32, 12], gh: 0.15 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 120], [3, 610], [7, 470], [11, 0]],
    hits: [vspComboHit(6, 'pleat', [13, -151, 155, 54], 32, { kb: [165, 0], angle: -0.13, fx: 'vspCut', sfx: 'vspNeedle' })],
  }),
  LD2: vspComboMove({
    name: 'Fio de Sutura', s: 6, a: 3, r: 15,
    anim: [[0, 'vspLD'], [3, 'vspCPinch', 'o'], [6, 'vspCLowPull', 'snap'], [9, 'vspCLowPull'],
      [15, 'vspCBrace', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 100], [4, 330], [7, 200], [10, 0]],
    hits: [vspComboHit(6, 'tongue', [12, -52, 140, 52], 29, { kb: [90, 0], h: 'low', angle: -0.21, fx: 'vspStitch' })],
  }),
  LU2: vspComboMove({
    name: 'Linha de Subida', s: 6, a: 4, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'vspLU'], [2, 'vspCBrace', 'o'], [6, 'vspCFollow', 'snap'], [9, 'vspCOver', 'o'],
      [17, 'vspFall', 'o'], [28, 'ready', 'sine']],
    hits: [vspComboHit(6, 'diagonal', [13, -205, 119, 164], 31, { kb: [62, -504], akb: [60, -455], floaty: 0.9, angle: -0.89, n: 4, fx: 'vspStitch' })],
  }, vspClimbStep),
  LB2: vspComboMove({
    name: 'Nó de Retorno', s: 6, a: 3, r: 16,
    anim: [[0, 'vspLB'], [3, { p: 'vspCReel', ln: -8, turn: 0.6, hF: [-23, -4], gh: 0.25 }, 'o'],
      [6, 'vspCReel', 'snap'], [10, 'vspCHaul', 'o'], [17, 'vspCTuck', 'o'], [25, 'ready', 'sine']],
    vel: [[0, -95], [2, -115], [6, 190], [10, 0]],
    hits: [vspComboHit(6, 'bind', [0, -145, 127, 86], 31, { kb: [-152, 0], akb: [-100, -150], pullTo: 66, angle: 0.35, fx: 'vspStitch' })],
  }),
  K2: vspComboMove({
    name: 'Sola de Vidro', s: 7, a: 4, r: 17,
    anim: [[0, 'vspK'], [3, 'vspCStoneGather', 'o'], [7, 'vspCGlass', 'snap'],
      [10, { p: 'vspCGlass', ln: -20, gh: 0.45 }], [16, 'vspCStoneGather', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 540], [7, 490], [11, 0]],
    hits: [vspComboHit(7, 'sole', [11, -103, 144, 79], 41, { kb: [175, 0], n: 4, fx: 'vspStone', sfx: 'vspWeight' })],
  }),
  KF2: vspComboMove({
    name: 'Segunda Passada', s: 7, a: 4, r: 18,
    anim: [[0, 'vspKF'], [3, 'vspCKneeRun', 'o'], [7, 'vspCStride', 'snap'], [11, 'vspCStride'],
      [17, { p: 'vspCKneeRun', fF: [40, 0], fB: [-39, 0], gh: 0.2 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 140], [4, 670], [8, 590], [12, 240], [16, 0]],
    hits: [vspComboHit(7, 'step', [16, -109, 158, 69], 42, { kb: [205, 0], angle: -0.15, n: 4, fx: 'vspStone', sfx: 'vspWeight' })],
  }),
  KD2: vspComboMove({
    name: 'Meio-fio Virado', s: 6, a: 4, r: 16,
    anim: [[0, 'vspKD'], [3, { p: 'vspCBrace', fF: [36, -18], gh: 0.2 }, 'o'], [6, 'vspCSill', 'snap'],
      [9, { p: 'vspCSill', fF: [73, -15], gh: 0.48 }], [15, 'vspCBrace', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [7, 270], [11, 0]],
    hits: [vspComboHit(6, 'fissure', [7, -85, 135, 85], 39, { kb: [85, -415], akb: [70, -372], h: 'low', n: 4, angle: -0.24, fx: 'vspStone', sfx: 'vspWeight' })],
  }),
  KU2: vspComboMove({
    name: 'Degrau Suspenso', s: 6, a: 4, r: 19, landEnds: true, landLag: 7,
    anim: [[0, 'vspKU'], [2, 'vspCKneeRun', 'o'], [6, 'vspCSuspended', 'snap'],
      [10, 'vspCOver', 'o'], [20, 'vspFall', 'o'], [29, 'ready', 'sine']],
    hits: [vspComboHit(6, 'stair', [9, -164, 130, 146], 40, { kb: [70, -525], akb: [56, -510], floaty: 0.87, n: 4, angle: -0.66, fx: 'vspStone', sfx: 'vspWeight' })],
  }, vspClimbStep),
  KB2: vspComboMove({
    name: 'Contrapeso de Ar', s: 7, a: 4, r: 16,
    anim: [[0, 'vspKB'], [3, { p: 'vspCStoneGather', turn: 0.74, fF: [28, -39], gh: 0.2 }, 'o'],
      [7, 'vspCInHeel', 'snap'], [10, { p: 'vspCInHeel', turn: 0.1, fF: [52, -38] }, 'o'],
      [17, 'vspCHaul', 'o'], [27, 'ready', 'sine']],
    vel: [[0, -95], [3, -125], [7, 240], [11, 100], [14, 0]],
    hits: [vspComboHit(7, 'invert', [2, -117, 135, 98], 40, { kb: [-150, 0], akb: [-130, -135], pullTo: 70, n: 4, angle: 0.28, fx: 'vspStone', sfx: 'vspWeight' })],
  }),

  // Três costuras no mesmo lugar: a ponta marca, a mão oposta dobra a beira e o corpo tranca a emenda.
  LC: vspComboMove({
    name: 'Três Pontos Cegos', s: 3, a: 21, r: 20, multi: true, cancel: ['X'], cw: [24, 37],
    anim: [
      [0, 'vspL2'], [1, 'vspCTuck', 'o'], [3, 'vspCNeedle', 'snap'], [5, 'vspCNeedle'],
      [8, 'vspCPalmWind', 'o'], [11, 'vspCPalm', 'snap'], [13, 'vspCPalm'],
      [17, 'vspCPart', 'o'], [21, 'vspCSeam', 'snap'], [24, 'vspCSeam'],
      [33, 'vspCBrace', 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 170], [2, 350], [5, 150], [9, 200], [13, 75], [19, 0], [21, 295], [25, 0]],
    hits: [
      vspComboHit(3, 'needle', [6, -143, 125, 48], 29, { fx: 'vspCut', sfx: 'vspNeedle' }),
      vspComboHit(11, 'crease', [20, -163, 99, 115], 36, { kb: [42, 0], akb: [34, -159], angle: 1.34 }),
      vspComboHit(21, 'seam', [6, -136, 145, 87], 56, { kb: [625, 0], akb: [590, -302], stop: 9, stun: 34, bstun: 15, big: 2, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }),

  // Duas estocadas em níveis diferentes preservam o avanço. A terceira bainha vira batente.
  LCF: vspComboMove({
    name: 'Corredor de Bainhas', s: 3, a: 25, r: 22, multi: true, cancel: ['X'], cw: [28, 42],
    anim: [
      [0, 'vspCReach'], [1, 'vspCBrace', 'o'], [3, 'vspCPleatLow', 'snap'], [6, 'vspCPleatLow'],
      [9, 'vspCTuck', 'o'], [13, 'vspCPleatHigh', 'snap'], [16, 'vspCPleatHigh'],
      [21, 'vspCDoorWind', 'o'], [25, 'vspCDoor', 'snap'], [28, 'vspCDoor'],
      [36, 'vspCBrace', 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 110], [3, 520], [7, 280], [13, 555], [17, 345], [21, 110], [25, 690], [29, 20], [34, 0]],
    hits: [
      vspComboHit(3, 'pleat', [12, -106, 144, 61], 31, { kb: [245, 0], akb: [170, -150], angle: 0.24, fx: 'vspCut', sfx: 'vspNeedle' }),
      vspComboHit(13, 'pleat', [18, -163, 140, 73], 34, { kb: [226, 0], akb: [160, -187], angle: -0.23, fx: 'vspCut', sfx: 'vspNeedle' }),
      vspComboHit(25, 'door', [4, -166, 147, 136], 61, { kb: [914, -294], akb: [885, -300], wb: true, stop: 10, stun: 37, bstun: 16, big: 2, angle: 1.33, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }),

  // A lâmina do piso sobe como papel, arqueia sobre o alvo e volta para pregar a ponta.
  LCD: vspComboMove({
    name: 'Piso de Papel', s: 3, a: 24, r: 23, multi: true, cancel: ['X'], cw: [27, 41],
    anim: [
      [0, 'vspCLowPull'], [1, 'vspCPinch', 'o'], [3, 'vspCTongue', 'snap'], [6, 'vspCTongue'],
      [9, { p: 'vspCPinch', hB: [39, -18], swa: 4 }, 'o'], [12, 'vspCPaper', 'snap'], [16, 'vspCPaper'],
      [20, { p: 'vspCPaper', hF: [16, -60], swa: 63, gh: 0.42 }, 'o'], [24, 'vspCPin', 'snap'],
      [28, 'vspCPin'], [36, 'vspCBrace', 'o'], [50, 'ready', 'sine'],
    ],
    vel: [[0, 75], [3, 310], [8, 110], [12, 150], [18, 0], [24, 195], [29, 0]],
    hits: [
      vspComboHit(3, 'tongue', [4, -63, 139, 63], 30, { h: 'low', kb: [54, 0], akb: [25, -140], angle: -0.22, fx: 'vspStitch' }),
      vspComboHit(12, 'paper', [18, -169, 127, 134], 33, { kb: [82, -326], akb: [72, -295], floaty: 0.87, angle: -0.68 }),
      vspComboHit(24, 'pin', [21, -161, 112, 161], 56, { kb: [140, -376], akb: [160, 702], gb: true, floaty: 1, stop: 10, stun: 35, bstun: 15, big: 2, angle: 1.35, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }),

  // A linha diagonal acompanha a primeira subida, gira na altura do ombro e pruma o lançamento.
  LCU: vspComboMove({
    name: 'Zênite Costurado', s: 3, a: 26, r: 20, multi: true, cancel: ['X'], cw: [29, 40],
    anim: [
      [0, 'vspCFollow'], [1, { p: 'vspCOver', hF: [3, 11], swa: 42, gh: 0.2 }, 'o'],
      [3, 'vspCDiagonal', 'snap'], [6, 'vspCDiagonal'],
      [9, { p: 'vspCOrbit', rot: -11, turn: 0.48, hF: [14, -39], gh: 0.33 }, 'o'],
      [13, 'vspCOrbit', 'snap'], [17, 'vspCOrbit'],
      [21, { p: 'vspCOver', hF: [19, 35], swa: 48, gh: 0.33 }, 'o'],
      [26, 'vspCColumn', 'snap'], [29, 'vspCColumn'], [37, 'vspFall', 'o'], [49, 'ready', 'sine'],
    ],
    vel: [[0, 85], [3, 265], [7, 180], [12, 105], [18, 5], [22, 135], [29, 0]],
    impulse: [[1, -462], [11, -356]],
    hits: [
      vspComboHit(3, 'diagonal', [5, -175, 131, 160], 32, { kb: [60, -414], akb: [52, -375], floaty: 0.78, angle: -0.67, fx: 'vspStitch' }),
      vspComboHit(13, 'orbit', [4, -169, 133, 154], 33, { kb: [38, -395], akb: [28, -392], floaty: 0.8, angle: 0.45 }),
      vspComboHit(26, 'column', [21, -217, 113, 211], 59, { kb: [92, -760], akb: [85, -790], floaty: 1, stop: 10, stun: 36, bstun: 15, big: 2, angle: -1.57, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }),

  // O nó do primeiro acerto permite transpor a margem. No ápice, a agulha passa pelo avesso.
  LCB: vspComboMove({
    name: 'Margem Trocada', s: 4, a: 27, r: 21, multi: true, cancel: ['X'], cw: [31, 44],
    anim: [
      [0, 'vspCHaul'], [2, 'vspCTuck', 'o'], [4, 'vspCBind', 'snap'], [7, 'vspCBind'],
      [10, 'vspCHemUp', 'o'], [15, 'vspCHemStitch', 'snap'], [17, 'vspCHemStitch'],
      [21, { p: 'vspCHemUp', rot: -7, turn: 0.38, gh: 0.35 }, 'o'],
      [22, { p: 'vspCHemUp', rot: -12, turn: 0.5, gh: 0.27 }, 'sine'],
      [23, { p: 'vspCBrace', turn: 0.5 }, 'sine'], [25, { p: 'vspCBrace', turn: 0.12 }, 'o'],
      [28, 'vspCCrossCut', 'snap'], [31, 'vspCCrossCut'],
      [39, 'vspCTuck', 'o'], [52, 'ready', 'sine'],
    ],
    vel: [[0, -40], [3, 265], [6, 0], [24, 0], [28, 235], [32, 0]],
    hits: [
      vspComboHit(4, 'bind', [0, -145, 134, 92], 31, { kb: [-84, 0], akb: [0, -150], angle: 0.25, fx: 'vspStitch' }),
      vspComboHit(15, 'hem', [-75, -6, 163, 151], 34, { kb: [0, 0], akb: [0, -197], h: 'high', angle: 0.9, fx: 'vspStitch' }),
      vspComboHit(28, 'cross', [2, -151, 142, 108], 55, { kb: [662, 0], akb: [615, -238], stop: 10, stun: 37, bstun: 16, big: 2, angle: 0.25, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }, vspComboVault(10, 23, 70, 83)),

  // Calcanhar, joelho, sola: cada placa nasce em outra altura e endurece antes de se partir.
  KC: vspComboMove({
    name: 'Tear de Calcanhares', s: 3, a: 23, r: 21, multi: true, cancel: ['X'], cw: [26, 39],
    anim: [
      [0, 'vspCGlass'], [1, 'vspCStoneGather', 'o'], [3, 'vspCHeel', 'snap'], [6, 'vspCHeel'],
      [9, { p: 'vspCBrace', hB: [40, 4], gh: 0.3 }, 'o'], [12, 'vspCKnee', 'snap'], [16, 'vspCKnee'],
      [20, 'vspCStoneGather', 'o'], [23, 'vspCSole', 'snap'], [26, 'vspCSole'],
      [34, { p: 'vspCStoneGather', fF: [49, 0], gh: 0.13 }, 'o'], [47, 'ready', 'sine'],
    ],
    vel: [[0, 125], [3, 370], [7, 180], [12, 355], [16, 120], [20, 0], [23, 510], [27, 0]],
    hits: [
      vspComboHit(3, 'heel', [5, -103, 142, 86], 35, { kb: [115, 0], angle: 0.38, fx: 'vspStone', sfx: 'vspWeight' }),
      vspComboHit(12, 'knee', [15, -167, 120, 118], 40, { kb: [109, 0], akb: [46, -235], angle: -0.75, fx: 'vspFold', sfx: 'vspWeight' }),
      vspComboHit(23, 'sole', [6, -121, 157, 108], 62, { kb: [764, -282], akb: [744, -330], stop: 10, stun: 37, bstun: 16, big: 2, fx: 'vspStone', sfx: 'vspWeight' }),
    ],
  }),

  // Três compressões do chão: joelho entrando, voadora sustentada e ponta da bota através da última.
  KCF: vspComboMove({
    name: 'Rua em Sanfona', s: 4, a: 27, r: 22, multi: true, cancel: ['X'], cw: [31, 45],
    anim: [
      [0, 'vspCStride'], [2, 'vspCBrace', 'o'], [4, 'vspCKneeRun', 'snap'], [7, 'vspCKneeRun'],
      [11, 'vspCStoneGather', 'o'], [15, 'vspCSpring', 'snap'], [18, 'vspCSpring'],
      [23, { p: 'vspCKneeRun', fF: [27, -39], fB: [-25, -26], gh: 0.34 }, 'o'],
      [28, 'vspCStreet', 'snap'], [31, 'vspCStreet'], [38, 'vspCBrace', 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 160], [4, 470], [8, 330], [15, 610], [20, 360], [24, 280], [28, 775], [32, 70], [36, 0]],
    impulse: [[10, -310]],
    hits: [
      vspComboHit(4, 'step', [5, -127, 134, 99], 36, { kb: [222, 0], akb: [167, -185], angle: -0.31, fx: 'vspStone', sfx: 'vspWeight' }),
      vspComboHit(15, 'spring', [10, -130, 143, 113], 40, { kb: [230, 0], akb: [162, -160], angle: -0.16, fx: 'vspFold', sfx: 'vspWeight' }),
      vspComboHit(28, 'street', [10, -128, 165, 110], 66, { kb: [1055, -303], akb: [1000, -298], wb: true, stop: 10, stun: 38, bstun: 16, big: 2, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }),

  // A fissura rasteira sustenta o joelho; o calcanhar cai e fecha a laje de uma vez.
  KCD: vspComboMove({
    name: 'Laje de Sombra', s: 3, a: 27, r: 23, multi: true, cancel: ['X'], cw: [30, 44],
    anim: [
      [0, 'vspCSill'], [1, 'vspCBrace', 'o'], [3, 'vspCFissure', 'snap'], [6, 'vspCFissure'],
      [9, { p: 'vspCBrace', fB: [10, -27] }, 'o'], [12, 'vspCLift', 'snap'], [15, 'vspCLift'],
      [21, 'vspCAxeWind', 'o'], [27, 'vspCSlab', 'snap'], [30, 'vspCSlab'],
      [37, 'vspCBrace', 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 90], [3, 380], [7, 150], [12, 265], [16, 160], [21, 0], [27, 280], [31, 0]],
    hits: [
      vspComboHit(3, 'fissure', [3, -106, 143, 106], 34, { h: 'low', kb: [55, -287], akb: [40, -326], floaty: 0.86, angle: 0.09, fx: 'vspStone', sfx: 'vspWeight' }),
      vspComboHit(12, 'lift', [12, -153, 141, 132], 39, { kb: [75, -530], akb: [67, -450], floaty: 0.86, angle: -0.86, fx: 'vspFold', sfx: 'vspWeight' }),
      vspComboHit(27, 'slab', [12, -153, 149, 153], 63, { kb: [170, -463], akb: [173, 873], gb: true, floaty: 1, stop: 10, stun: 37, bstun: 16, big: 2, angle: 1.12, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }),

  // A primeira placa ergue, a segunda gira com a bota de trás e a última some no mergulho.
  KCU: vspComboMove({
    name: 'Escada sem Último Degrau', s: 4, a: 26, r: 23, multi: true, cancel: ['X'], cw: [30, 44],
    anim: [
      [0, 'vspCSuspended'], [2, 'vspCKneeRun', 'o'], [4, 'vspCStair', 'snap'], [7, 'vspCStair'],
      [10, { p: 'vspCOver', rot: 17, turn: 0.61, gh: 0.31 }, 'o'], [15, 'vspCApex', 'snap'], [18, 'vspCApex'],
      [21, { p: 'vspCOver', fF: [34, -62], rot: 32, gh: 0.36 }, 'o'], [27, 'vspCDrop', 'snap'],
      [30, 'vspCDrop'], [38, 'vspCBrace', 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 90], [4, 285], [9, 145], [15, 220], [19, 60], [24, 120], [29, 0]],
    impulse: [[1, -514], [11, -465], [26, 450]],
    hits: [
      vspComboHit(4, 'stair', [2, -154, 136, 150], 36, { kb: [70, -465], akb: [64, -397], floaty: 0.8, angle: -0.64, fx: 'vspStone', sfx: 'vspWeight' }),
      vspComboHit(15, 'apex', [-7, -158, 147, 165], 42, { kb: [55, -445], akb: [49, -356], floaty: 0.77, angle: -0.22, fx: 'vspFold', sfx: 'vspWeight' }),
      vspComboHit(27, 'drop', [8, -92, 140, 160], 67, { kb: [174, -456], akb: [152, 910], gb: true, floaty: 1, stop: 10, stun: 38, bstun: 16, big: 2, angle: 1.29, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }),

  // A dobra vira no primeiro chute. A outra perna passa por cima e o coice fecha a dobradiça.
  KCB: vspComboMove({
    name: 'Casa do Avesso', s: 4, a: 30, r: 23, multi: true, cancel: ['X'], cw: [34, 48],
    anim: [
      [0, 'vspCInHeel'], [2, { p: 'vspCStoneGather', turn: 0.58, gh: 0.27 }, 'o'],
      [4, 'vspCInvert', 'snap'], [7, 'vspCInvert'],
      [11, 'vspCVault', 'o'], [17, 'vspCVaultOver', 'snap'], [20, 'vspCVaultOver'],
      [24, { p: 'vspCVault', rot: -4, turn: 0.32, gh: 0.37 }, 'o'],
      [26, { p: 'vspCVault', rot: -7, turn: 0.5, gh: 0.26 }, 'sine'],
      [27, { p: 'vspCKneeRun', turn: 0.5, fF: [37, 0], gh: 0.33 }, 'sine'],
      [29, { p: 'vspCKneeRun', turn: 0.18, fF: [37, 0], gh: 0.35 }, 'o'],
      [31, 'vspCHinge', 'snap'], [34, 'vspCHinge'], [44, 'vspCBrace', 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, -25], [4, 330], [7, 0], [27, 0], [31, 330], [35, 0]],
    hits: [
      vspComboHit(4, 'invert', [4, -123, 140, 100], 35, { kb: [-84, 0], akb: [0, -160], angle: 1.08, fx: 'vspStone', sfx: 'vspWeight' }),
      vspComboHit(17, 'vault', [-86, -12, 182, 174], 42, { kb: [0, 0], akb: [0, -198], h: 'high', angle: -0.8, fx: 'vspFold', sfx: 'vspWeight' }),
      vspComboHit(31, 'hinge', [3, -126, 159, 114], 64, { kb: [752, -208], akb: [699, -272], stop: 10, stun: 38, bstun: 16, big: 2, angle: -0.19, fx: 'vspSpace', sfx: 'vspTear' }),
    ],
  }, vspComboVault(11, 27, 78, 98)),
});
