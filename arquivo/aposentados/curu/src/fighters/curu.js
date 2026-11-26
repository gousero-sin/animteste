// 37. Curupira, o Guardião da Mata — MOTOR 4.0 (Kairos). O menino da mata do folclore brasileiro: cabelo de fogo vivo, pés virados
// para trás, pequeno, arisco e rápido. Luta agachado como bicho, chuta de calcanhar (o calcanhar dele aponta para a frente), dá
// cabeçada de brasa e estala um cipó que carrega enrolado no ombro. Planta a própria mata no palco e se balança nela.
// No rig a arma é `sigil`: `pl` e `pa` colocam a junta `sigil`, a ponta do cipó, em relação à mão da frente (pl 0 = cipó enrolado).
// `aux` é a mão da frente e `nk` a de trás:
//   0 aberta, 1 punho, 2 segura o cipó, 3 semente entre os dedos, 4 dois dedos na boca (assobio), 5 garra.
// `glow` é o quanto o cabelo de fogo cresce (0 brasa calma, 1 labareda).
// A mecânica (A Mata Viva) está em moves/curu.js; o desenho, em draw-curu.js e draw-curu-rig.js.
'use strict';

// toda pose declara as mãos e o cipó e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function curPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  return out;
}

// o que a mata faz com quem ela pega: cipó nos tornozelos, pendurado de cabeça para baixo, olhando em volta sem achar o caminho
Object.assign(GENERIC_ANIMS, {
  // enraizado: os pés não saem do chão, o corpo puxa e não vai
  curRooted: {
    k: [[0, { hip: [-6, -78], ln: -10, hd: 8, hF: [30, -20], hB: [-30, -14], fF: [18, 0], fB: [-18, 0] }],
      [9, { hip: [8, -72], ln: 22, hd: 14, hF: [40, 16], hB: [-24, 20], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [18, { hip: [-8, -80], ln: -16, hd: -2, hF: [22, -30], hB: [-36, -6], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [28, { hip: [4, -74], ln: 16, hd: 10, hF: [36, 8], hB: [-28, 14], fF: [18, 0], fB: [-18, 0] }, 'sine']],
    blend: 2,
  },
  // pendurado pelo tornozelo: de cabeça para baixo, braços soltos
  curHung: {
    k: [[0, { hip: [0, -96], ln: 6, hd: 10, rot: 180, hF: [20, -40], hB: [-22, -44], fF: [6, -30], fB: [-18, -4] }],
      [16, { hip: [0, -96], ln: -8, hd: -6, rot: 172, hF: [28, -30], hB: [-12, -50], fF: [6, -30], fB: [-24, -10] }, 'sine'],
      [32, { hip: [0, -96], ln: 6, hd: 10, rot: 188, hF: [14, -48], hB: [-28, -36], fF: [6, -30], fB: [-12, 2] }, 'sine'],
      [48, { hip: [0, -96], ln: 6, hd: 10, rot: 180, hF: [20, -40], hB: [-22, -44], fF: [6, -30], fB: [-18, -4] }, 'sine']],
    blend: 3,
  },
  // perdido: olha para um lado, para o outro, a mão na testa
  curLostLook: {
    k: [[0, { hip: [-2, -84], ln: 4, hd: -14, hF: [22, -44], hB: [-24, 18], fF: [20, 0], fB: [-22, 0] }],
      [16, { hip: [2, -82], ln: -6, hd: 18, hF: [16, -40], hB: [-28, 10], fF: [20, 0], fB: [-22, 0] }, 'sine'],
      [34, { hip: [-4, -84], ln: 8, hd: -20, hF: [26, -42], hB: [-20, 22], fF: [20, 0], fB: [-22, 0] }, 'sine'],
      [52, { hip: [-2, -84], ln: 4, hd: -14, hF: [22, -44], hB: [-24, 18], fF: [20, 0], fB: [-22, 0] }, 'sine']],
    blend: 4,
  },
  // a mata fecha em volta: encolhe, olhando para cima
  curCower: {
    k: [[0, { hip: [-4, -74], ln: -8, hd: -24, hF: [26, -28], hB: [-22, -20], fF: [22, 0], fB: [-26, 0] }],
      [26, { hip: [-8, -64], ln: 10, hd: -30, hF: [24, -40], hB: [-8, -44], fF: [22, 0], fB: [-30, 0] }, 'sine'],
      [60, { hip: [-10, -56], ln: 20, hd: -18, hF: [18, -48], hB: [-4, -50], fF: [20, 0], fB: [-32, 0] }, 'sine']],
    blend: 4,
  },
});

CHAR_DEFS.curu = {
  id: 'curu',
  name: 'Curupira, o Guardião da Mata',
  short: 'CURUPIRA',
  glyph: '森',
  engine: 4,
  desc: 'A mata é dele: plante sementes (↓ + especial) e elas crescem sozinhas, de broto a cipoal e a pé florido. O Assobio (← + especial) manda cada planta crescida chicotear, e quem leva o assobio fica PERDIDO: não se vira mais sozinho. Os pés virados enganam: ele recua mais rápido do que avança, e o Rastro Trocado (→ + especial) atravessa o oponente. Golpe pelas costas de quem está perdido dói mais.',
  stats: {
    // pés para trás: anda e dá dash mais rápido de costas do que de frente
    hp: 980, walkF: 250, walkB: 306, run: 660,
    dashV: 1040, dashF: 14, dashInv: [2, 8], bdashV: 1120, bdashF: 16, bdashInv: [1, 11],
    jumpV: 1380, jump2V: 1100, jumpX: 370, airAccel: 2700, airMax: 400, jumpPre: 3,
    gravity: 3350, fallMax: 1560, maxJumps: 2, weight: 0.93,
    airDashes: 1, airDashV: 1020, airDashF: 13, airDashInv: [1, 6], wallJumpX: 660,
  },
  rig: { scale: 0.9, weapon: 'sigil', lw: 13, tw: 15, hr: 22 },
  look: {
    accent: '#d9541e', ghost: '#ffd9a0', tint: '#ff8a2a', glowRGB: '255,138,40',
    smear: 1, smearRGB: '214,92,26',
    // tanga de folhas e palha: barra de trás mais comprida, tira da frente curta
    cloth: [
      { type: 'waist', cols: 6, rows: 3, w: 44, len: 34, color: '#3f7a2c', edge: '#12260c', line: 'rgba(14,34,10,0.55)', sheen: 'rgba(190,230,120,0.3)', tatter: 0.7, wind: 110, lift: 0.26, flare: 0.42, grav: 1900, seed: 23 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.02, cols: 3, rows: 3, w: 24, len: 30, color: '#5a9a38', edge: '#12260c', line: 'rgba(14,34,10,0.5)', tatter: 0.75, wind: 100, lift: 0.24, flare: 0.36, grav: 1900, layer: 'front', seed: 9 },
    ],
    skin: { base: '#a8693c', shade: '#74421f', hi: '#cf8f5c', line: '#24120a', paint: '#c2311c', ink: '#161210' },
    fire: { core: '#fff3b0', hot: '#ffc23a', mid: '#ff7a1c', deep: '#c9300f', ember: '#7a1608', smoke: '#2a1a14' },
    leaf: { dark: '#1f4a1a', base: '#3f7a2c', hi: '#8fc24a', dry: '#b08a3a', line: '#12260c' },
    vine: { base: '#4a6a24', shade: '#2c4416', hi: '#93b84c', line: '#14200a', flower: '#f2c12e', petal: '#e8502a' },
    seed: { base: '#7a4a22', hi: '#c98c4a', tooth: '#efe6cf', cord: '#2a180c', red: '#b3241a' },
    glowfly: { core: '#f6ffb0', halo: '190,255,90' },
  },
  poses: curPoses({
    // guarda de bicho: agachado, peso nos calcanhares (que apontam para a frente), a mão da frente em garra perto do chão
    ready: { hip: [-4, -66], ln: 22, hd: -16, hF: [36, 12], hB: [-18, 20], fF: [32, 0], fB: [-32, 0], aux: 5 },
    guard: { hip: [-10, -62], ln: 10, hd: -4, hF: [30, -22], hB: [22, -2], fF: [34, 0], fB: [-36, 0], aux: 1, nk: 1 },
    run: { hip: [10, -64], ln: 40, hd: -26, hF: [-30, 18], hB: [-44, 6], fF: [20, 0], fB: [-20, 0], aux: 5, nk: 5 },
    // ---- locomoção ----
    curCrouch: { hip: [-2, -44], ln: 30, hd: -14, hF: [30, 30], hB: [-12, 32], fF: [32, 0], fB: [-30, 0], aux: 5, nk: 5 },
    curRise: { hip: [0, -92], ln: -6, hd: -12, hF: [26, -34], hB: [-28, -20], fF: [18, -34], fB: [-12, -14], aux: 5 },
    curFall: { hip: [0, -90], ln: 10, hd: 0, hF: [34, -18], hB: [-32, -22], fF: [22, -16], fB: [-16, -4], aux: 5, nk: 5 },
    curTuck: { hip: [0, -86], ln: 30, hd: 12, hF: [26, 20], hB: [12, 22], fF: [24, -46], fB: [4, -40] },
    curLand: { hip: [-4, -42], ln: 34, hd: -10, hF: [36, 34], hB: [-18, 36], fF: [38, 0], fB: [-40, 0], aux: 5, nk: 5 },
    curDash: { hip: [14, -52], ln: 46, hd: -24, hF: [-34, 22], hB: [-50, 10], fF: [50, -4], fB: [-48, -8], aux: 5, nk: 5 },
    // o recuo é a corrida "de frente" dele: vira as costas e os pés virados o levam
    curHop: { hip: [-12, -70], ln: 26, hd: -8, hF: [-26, 14], hB: [-40, 6], fF: [-36, -10], fB: [30, -18], turn: 1 },
    curAirDash: { hip: [0, -86], ln: 40, hd: -18, hF: [-30, 16], hB: [-48, 4], fF: [22, -36], fB: [-46, -18], aux: 5 },
    curWall: { hip: [-14, -70], ln: -8, hd: 6, hF: [30, -6], hB: [-34, -30], fF: [12, -36], fB: [-34, -10], aux: 5, nk: 5 },
    curWallKick: { hip: [8, -84], ln: 32, hd: -14, hF: [-28, 14], hB: [-44, 4], fF: [16, -44], fB: [-44, -10] },
    // ---- cenas ----
    // entrada: desce pendurado no cipó, solta, cai de cócoras, sacode o cabelo e assobia
    curHangIn: { hip: [0, -104], ln: -4, hd: -8, hF: [8, -62], hB: [-6, -60], fF: [16, -30], fB: [-8, -20], aux: 2, nk: 2, pl: 60, pa: -90 },
    curDropIn: { hip: [0, -96], ln: 12, hd: 4, hF: [30, -24], hB: [-30, -26], fF: [20, -28], fB: [-14, -16], aux: 5, nk: 5 },
    curShake: { hip: [-2, -58], ln: 16, hd: 20, hF: [28, 24], hB: [-22, 24], fF: [30, 0], fB: [-30, 0], aux: 1, nk: 1, glow: 1 },
    curShakeB: { hip: [2, -60], ln: 20, hd: -26, hF: [30, 20], hB: [-20, 28], fF: [30, 0], fB: [-30, 0], aux: 1, nk: 1, glow: 1 },
    curWhistleUp: { hip: [-4, -82], ln: -8, hd: -18, hF: [10, -40], hB: [-26, 16], fF: [22, 0], fB: [-24, 0], aux: 4, glow: 0.6 },
    // vitória: senta de cócoras em cima dos calcanhares, apoia o queixo na mão e assobia para os vaga-lumes
    curSquat: { hip: [-2, -34], ln: 20, hd: -18, hF: [26, 6], hB: [-6, 30], fF: [26, 0], fB: [-22, 0], aux: 1 },
    curSquatW: { hip: [-2, -36], ln: 14, hd: -26, hF: [14, -14], hB: [-8, 30], fF: [26, 0], fB: [-22, 0], aux: 4, glow: 0.7 },
    curSquatOpen: { hip: [-2, -36], ln: 10, hd: -30, hF: [40, -36], hB: [-10, 30], fF: [26, 0], fB: [-22, 0], aux: 0, glow: 0.4 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'curCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'curCrouch'], [4, 'curRise', 'o'], [20, 'curFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'curCrouch'], [4, { p: 'curRise', ln: -18 }, 'o'], [20, 'curFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'curFall'], [14, { p: 'curFall', hd: 6, fB: [-18, -6] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'curTuck', rot: 0, gh: 0.4 }], [4, { p: 'curTuck', rot: 130 }, 'i2'], [11, { p: 'curTuck', rot: 330 }, 'o2'], [18, { p: 'curFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'curTuck', rot: 0, gh: 0.4 }], [4, { p: 'curTuck', rot: -130 }, 'i2'], [11, { p: 'curTuck', rot: -330 }, 'o2'], [18, { p: 'curFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'curLand', sq: 0.88 }], [4, { p: 'curLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'curDash', gh: 0.9 }, 'o'], [10, { p: 'curDash', gh: 0.7 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'curHop', gh: 0.9 }, 'o'], [11, { p: 'curHop', gh: 0.5 }], [17, { p: 'ready', gh: 0, turn: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'curAirDash', gh: 1 }], [3, { p: 'curAirDash', gh: 1 }, 'o'], [10, { p: 'curAirDash', gh: 0.6 }], [15, { p: 'curFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'curWall', sq: 0.94 }], [4, { p: 'curWall', sq: 1 }, 'o'], [30, { p: 'curWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'curWall'], [2, 'curWallKick', 'snap'], [7, { p: 'curTuck', rot: -130 }, 'o'], [14, { p: 'curTuck', rot: -320 }], [20, { p: 'curFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 14], hB: [-30, 14], aux: 5, nk: 5 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: o cipó desce do alto com ele pendurado; solta, cai de cócoras, sacode o fogo do cabelo e assobia
    intro: {
      k: [
        [0, { p: 'curHangIn', hip: [0, -560] }], [34, { p: 'curHangIn', hip: [0, -250] }, 'o'], [52, { p: 'curHangIn', hip: [0, -232], hd: 10 }, 'sine'],
        [60, { p: 'curDropIn', hip: [0, -150] }, 'i2'], [66, { p: 'curLand', sq: 0.86 }, 'i2'], [72, { p: 'curLand', sq: 1 }, 'o'],
        [84, 'curShake', 'o'], [92, 'curShakeB', 'sine'], [100, 'curShake', 'sine'], [108, 'curShakeB', 'sine'],
        [120, 'curWhistleUp', 'o'], [138, { p: 'curWhistleUp', hd: -24 }, 'sine'], [148, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: de cócoras nos calcanhares, assobia, e os vaga-lumes vêm pousar na mão
    victory: {
      k: [
        [0, 'ready'], [16, 'curSquat', 'o'], [40, 'curSquatW', 'sine'], [70, { p: 'curSquatW', hd: -32 }, 'sine'], [92, 'curSquatOpen', 'o'], [130, { p: 'curSquatOpen', hd: -22, hF: [42, -30] }, 'sine'], [160, 'curSquatOpen', 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração de bicho: o tronco sobe e desce rápido, a cabeça procura, a mão da frente tamborila perto do chão
CHAR_DEFS.curu.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 3.1) * 1.8;
  out[PX['hip.0']] += Math.sin(t * 1.3) * 1.6;
  out[PX.ln] += Math.sin(t * 3.1 + 0.6) * 1.8;
  out[PX.hd] += Math.sin(t * 0.9) * 5 + Math.sin(t * 2.3) * 1.5;
  out[PX['hF.1']] += Math.sin(t * 6.2) * 2.2;
  out[PX['hF.0']] += Math.cos(t * 1.7) * 2.5;
  out[PX['hB.1']] += Math.sin(t * 2.1 + 1.2) * 3;
};
