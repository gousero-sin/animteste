// Vésper: Costura do Impacto, agulha no chão e placas de ar.
'use strict';

const VSP_KNOT_LIFE = 150;
const VSP_KNOT_COOLDOWN = 75;

function vspClearKnot() {
  return { mode: null, left: 0, cooldown: 0 };
}

function vspKnotTick(M, F) {
  if (M.phase !== 'fight' || F.hp <= 0) {
    if (F.vspKnot?.mode || F.vspKnot?.cooldown) F.vspKnot = vspClearKnot();
    return;
  }
  if (M.freeze || M.cine || M.hitstop) return;
  const knot = F.vspKnot;
  if (!knot) {
    F.vspKnot = vspClearKnot();
    return;
  }
  if (!knot.left && !knot.cooldown) return;
  const left = Math.max(0, knot.left - 1);
  F.vspKnot = { mode: left ? knot.mode : null, left, cooldown: Math.max(0, knot.cooldown - 1) };
}

function vspArm(M, F, mode) {
  if (M.phase !== 'fight' || F.hp <= 0 || F.vspKnot?.cooldown) return false;
  F.vspKnot = { mode, left: VSP_KNOT_LIFE, cooldown: VSP_KNOT_COOLDOWN };
  emit(M, 'vspKnotArm', F, { ...F.vspKnot });
  return true;
}

function vspSewImpact(M, A, D, hit, p, P) {
  const knot = A.vspKnot;
  if (P || !hit.vspSew || !knot?.mode || !knot.left) return hit;
  const up = knot.mode === 'up';
  // A marca viaja com o contato já encontrado, mesmo se a troca limpar A.mv.
  return {
    ...hit, vspKnotMode: knot.mode,
    kb: up ? [110, -650] : [85, -420],
    akb: up ? [105, -540] : [80, 720],
    jp: up ? 2 : 1,
    dir: hit.dir || (D.x === A.x ? (histAt(A, 0)?.face || A.face) : sgn(D.x - A.x)),
    wb: false, gb: false, kd: false, pull: 0, pullTo: undefined, floaty: 0,
  };
}

function vspConsumeKnot(M, A, D, result, hit, p) {
  if (result !== 'hit' || !hit.vspKnotMode || A.vspKnot?.mode !== hit.vspKnotMode) return;
  // A trajetória costurada substitui também o quique que aguardava o próximo pouso.
  D.gb = false;
  D.wb = false;
  A.vspKnot = { ...A.vspKnot, mode: null, left: 0 };
  emit(M, 'vspKnotHit', A, { mode: hit.vspKnotMode, px: p[0], py: p[1], target: D.slot, dir: hit.dir });
}

VSP_DEF.onTick = vspKnotTick;
VSP_DEF.modHit = vspSewImpact;
VSP_DEF.onContact = vspConsumeKnot;

function vspPoses(lib) {
  return Object.fromEntries(Object.entries(lib).map(([name, pose]) => [name, vspPose(pose)]));
}

// As marcas têm a mesma área local que a caixa que vai acertar.
function vspFormFx(event, shape, box, from, first, duration, angle = 0) {
  const [x, y, w, h] = box;
  return (M, F, O, f) => {
    if (f !== from && f !== first) return;
    const active = f === first;
    emit(M, event, F, {
      shape, x, y, w, h, angle, active, life: active ? duration : first - from,
      frame: f, mv: F.mv, anchorX: F.x, anchorY: F.y,
    });
  };
}

Object.assign(VSP_DEF.poses, vspPoses({
  vspL1Draw: { hip: [-9, -78], ln: 8, hd: -8, hF: [18, 8], hB: [-21, 19], fF: [32, 0], fB: [-35, 0], swa: -35, glow: .22 },
  vspL1: { hip: [3, -76], ln: 13, hd: -6, hF: [49, 2], hB: [-20, 20], fF: [43, 0], fB: [-34, 0], swa: -5, glow: .64, gh: .42 },
  vspL1End: { hip: [7, -75], ln: 19, hd: -8, hF: [39, 10], hB: [-13, 18], fF: [43, 0], fB: [-34, 0], swa: 18 },
  vspL2Draw: { hip: [4, -73], ln: 17, hd: -11, hF: [26, -38], hB: [20, 25], fF: [40, 0], fB: [-38, 0], swa: -51, glow: .29 },
  vspL2: { hip: [14, -72], ln: 20, hd: -9, hF: [20, -39], hB: [56, 0], fF: [55, 0], fB: [-34, 0], swa: -68, glow: .69, gh: .42 },
  vspL2End: { hip: [11, -73], ln: 14, hd: -4, hF: [24, -30], hB: [37, 11], fF: [55, 0], fB: [-32, 0], swa: -58 },
  vspHDraw: { hip: [-15, -69], ln: -12, hd: 8, hF: [9, -55], hB: [-24, 44], fF: [35, 0], fB: [-53, 0], swa: -74, glow: .34 },
  vspH: { hip: [9, -70], ln: 18, hd: -13, hF: [49, 9], hB: [40, -23], fF: [60, 0], fB: [-42, 0], swa: 5, glow: .96, gh: .76 },
  vspHEnd: { hip: [13, -68], ln: 25, hd: -15, hF: [43, 34], hB: [15, -23], fF: [60, 0], fB: [-42, 0], swa: 46, glow: .18 },
  vspHFDraw: { hip: [-10, -66], ln: 25, hd: -15, hF: [-15, 34], hB: [8, 46], fF: [38, 0], fB: [-50, 0], swa: 146, glow: .48 },
  vspHFStride: { hip: [9, -73], ln: 30, hd: -18, hF: [4, 31], hB: [-19, 28], fF: [51, -17], fB: [-37, -4], swa: 54, glow: .62, gh: .35 },
  vspHF: { hip: [19, -66], ln: 28, hd: -16, hF: [58, 4], hB: [-37, 17], fF: [69, 0], fB: [-37, -8], swa: 0, glow: 1, gh: .85 },
  vspHFEnd: { hip: [20, -66], ln: 35, hd: -13, hF: [45, 18], hB: [-29, 25], fF: [66, 0], fB: [-35, 0], swa: 15, glow: .25 },
  vspHUDraw: { hip: [-8, -57], ln: 19, hd: -11, hF: [19, 34], hB: [18, -20], fF: [42, 0], fB: [-43, 0], swa: 78, glow: .38 },
  vspHU: { hip: [5, -86], ln: 7, hd: -18, hF: [35, -43], hB: [12, 20], fF: [34, 0], fB: [-25, -5], swa: -91, glow: .93, gh: .6 },
  vspHUEnd: { hip: [6, -80], ln: -7, hd: -18, hF: [18, -55], hB: [-12, 19], fF: [36, 0], fB: [-30, 0], swa: -104, glow: .18 },
  vspKDraw: { hip: [-12, -79], ln: -8, hd: 8, hF: [30, -27], hB: [-26, 23], fF: [26, -55], fB: [-30, 0], swa: -54, glow: .23 },
  vspK: { hip: [3, -77], ln: -20, hd: 9, hF: [29, -27], hB: [-36, 14], fF: [84, -67], fB: [-28, 0], swa: -83, glow: .58, gh: .38 },
  vspKEnd: { hip: [6, -77], ln: -12, hd: 3, hF: [26, -25], hB: [-28, 17], fF: [53, -35], fB: [-27, 0], swa: -69 },
  vspKDDraw: { hip: [-9, -53], ln: 25, hd: -13, hF: [24, 25], hB: [-29, 25], fF: [30, -15], fB: [-40, 0], swa: 43, glow: .31 },
  vspKD: { hip: [10, -47], ln: 34, hd: -15, hF: [25, 17], hB: [-33, 14], fF: [89, -12], fB: [-42, 0], swa: 20, glow: .67, gh: .45 },
  vspKDEnd: { hip: [11, -55], ln: 28, hd: -12, hF: [32, 24], hB: [-18, 21], fF: [64, 0], fB: [-38, 0], swa: 37 },
}));

const VSP_L1_BOX = [32, -121, 74, 30];
const VSP_L2_BOX = [19, -147, 116, 64];
const VSP_H_BOX = [19, -143, 125, 75];
const VSP_HF_BOX = [9, -119, 135, 34];
const VSP_HU_BOX = [25, -214, 77, 132];
const VSP_K_BOX = [35, -92, 93, 49];
const VSP_KD_BOX = [26, -69, 104, 55];

MOVES.vesper = {
  L1: {
    name: 'Ponto de Agulha', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'vspL1Draw', 'o'], [5, 'vspL1', 'snap'], [8, { p: 'vspL1', glow: .36, gh: .12 }], [12, 'vspL1End', 'o'], [20, 'ready', 'sine']],
    hits: [{ f: 5, n: 3, box: VSP_L1_BOX, dmg: 34, stun: 20, bstun: 11, kb: [175, 0], stop: 5, fx: 'vspStitch', sfx: 'vspNeedle' }],
    script: vspFormFx('vspThread', 'needle', VSP_L1_BOX, 2, 5, 3),
    cancel: ['L2', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Costura de Retorno', s: 6, a: 4, r: 14,
    anim: [[0, 'vspL1'], [4, 'vspL2Draw', 'o'], [6, 'vspL2', 'snap'], [10, { p: 'vspL2', glow: .27, gh: .12 }], [15, 'vspL2End', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [6, 145], [10, 0]],
    hits: [{ f: 6, n: 4, box: VSP_L2_BOX, dmg: 30, stun: 22, bstun: 12, kb: [205, 0], stop: 5, fx: 'vspFold', sfx: 'vspWeave' }],
    script: vspFormFx('vspPlane', 'seam', VSP_L2_BOX, 3, 6, 4, -.14),
    cancel: ['S', 'X'], cw: [6, 20],
  },
  H: {
    name: 'Tesoura de Sombra', s: 13, a: 5, r: 25,
    anim: [[0, 'ready'], [7, 'vspHDraw', 'o'], [11, { p: 'vspHDraw', swa: -59, glow: .59 }, 'sine'], [13, 'vspH', 'snap'], [18, { p: 'vspH', glow: .48, gh: .23 }], [27, 'vspHEnd', 'o'], [43, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [12, 190], [15, 125], [19, 0]],
    hits: [{ f: 13, n: 5, box: VSP_H_BOX, dmg: 74, stun: 30, bstun: 17, kb: [420, 0], akb: [330, -340], stop: 8, chip: 4, fx: 'vspCut', sfx: 'vspTear', vspSew: true }],
    script: vspFormFx('vspPlane', 'shears', VSP_H_BOX, 7, 13, 5),
    jc: true, cancel: ['S', 'X'], cw: [13, 31],
  },
  HF: {
    name: 'Colapso da Distância', s: 16, a: 5, r: 25,
    anim: [[0, 'ready'], [6, 'vspHFDraw', 'o'], [12, 'vspHFStride', 'o'], [16, 'vspHF', 'snap'], [21, { p: 'vspHF', glow: .54, gh: .25 }], [30, 'vspHFEnd', 'o'], [46, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [8, 300], [12, 595], [16, 695], [20, 280], [24, 0]],
    hits: [{ f: 16, n: 5, box: VSP_HF_BOX, dmg: 81, stun: 29, bstun: 17, kb: [680, 0], akb: [630, -335], wb: true, stop: 9, chip: 5, fx: 'vspSpace', sfx: 'vspNeedle', vspSew: true }],
    script: vspFormFx('vspThread', 'prong', VSP_HF_BOX, 8, 16, 5),
    cancel: ['S', 'X'], cw: [16, 35],
  },
  HU: {
    name: 'Fio de Prumo', s: 12, a: 5, r: 22,
    anim: [[0, 'ready'], [6, 'vspHUDraw', 'o'], [10, { p: 'vspHUDraw', swa: 26, glow: .58 }, 'sine'], [12, 'vspHU', 'snap'], [17, { p: 'vspHU', glow: .45, gh: .18 }], [25, 'vspHUEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [6, 140], [10, 95], [14, 0]],
    hits: [{ f: 12, n: 5, box: VSP_HU_BOX, dmg: 70, stun: 33, bstun: 15, kb: [90, -860], akb: [80, -800], stop: 8, fx: 'vspStitch', sfx: 'vspWeave', vspSew: true }],
    script: vspFormFx('vspThread', 'pillar', VSP_HU_BOX, 6, 12, 5, -Math.PI / 2),
    jc: true, cancel: ['S', 'X'], cw: [12, 28],
  },
  K: {
    name: 'Sola de Pedra', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'vspKDraw', 'o'], [8, 'vspK', 'snap'], [12, { p: 'vspK', glow: .31, gh: .16 }], [17, 'vspKEnd', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 180], [8, 110], [11, 0]],
    hits: [{ f: 8, n: 4, box: VSP_K_BOX, dmg: 51, stun: 23, bstun: 13, kb: [365, 0], stop: 6, fx: 'vspStone', sfx: 'vspWeight' }],
    script: vspFormFx('vspPlane', 'slab', VSP_K_BOX, 4, 8, 4, .08),
    cancel: ['S', 'X'], cw: [8, 21],
  },
  KD: {
    name: 'Vinco Rasteiro', s: 10, a: 5, r: 17,
    anim: [[0, 'ready'], [5, 'vspKDDraw', 'o'], [10, 'vspKD', 'snap'], [15, { p: 'vspKD', glow: .38, gh: .12 }], [22, 'vspKDEnd', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [4, 145], [9, 90], [14, 0]],
    hits: [{ f: 10, n: 5, box: VSP_KD_BOX, dmg: 48, stun: 22, bstun: 13, kb: [155, -390], akb: [140, -420], stop: 6, h: 'low', fx: 'vspStone', sfx: 'vspWeight' }],
    script: vspFormFx('vspPlane', 'crease', VSP_KD_BOX, 5, 10, 5, -.15),
    cancel: ['S', 'X'], cw: [10, 23],
  },
};
