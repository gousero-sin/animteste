// Holy — a reinclinação e o cadastro. Com a roda daquele especial já acordada, segurar o botão troca o golpe por este gesto
// curto: a roda gira pela frente dele até a direção do manche e corta quem estiver no caminho (a troca está em bhAfter).
'use strict';

Object.assign(BH_DEF.poses, bhPoses({
  bhTiltW: { hip: [-4, -85], ln: -2, hd: 4, hF: [28, -30], hB: [-18, 36], fF: [15, 0], fB: [-21, 0], aux: 3 },
  bhTilt: { hip: [2, -84], ln: 6, hd: -2, hF: [54, 0], hB: [-30, 30], fF: [18, 0], fB: [-22, 0], aux: 3 },
}));

MOVES.holy['SN~R'] = {
  name: 'Reinclinar', special: true, hidden: true, s: 5, a: 16, r: 7,
  anim: [[0, 'bhTiltW'], [5, 'bhTilt', 'snap'], [12, { p: 'bhTilt', hF: [46, -28] }, 'sine'], [21, { p: 'bhTilt', hF: [50, 6] }, 'sine'], [28, 'ready', 'sine']],
  vel: [[0, 0]], wg: [[0, 'half'], [4, 'wide'], [18, 'half']], hits: [], cancel: ['X'], cw: [5, 24],
  script(M, F, O, f) { if (f === 1) { F.bhDeg = bhStickDeg(F); bhTilt(M, F, F.bhTurn || 0, F.bhDeg); } },
};

CHAR_DEFS.holy = BH_DEF;
