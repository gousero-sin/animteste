// 24. Mestre do Traço — MOTOR 4.0 (Kairos). Velho calígrafo de sumi-ê que luta com um pincel maior que ele. Túnica larga de
// erudito com mangas enormes manchadas de nanquim (pano físico), coque alto, barba longa em corda, pedra de tinta pendurada
// no cinto, carimbo vermelho na mão de trás. O corpo dele não é um traço uniforme: é desenhado a pinceladas de largura
// variável, com as falhas do pincel seco (draw-ink.js). As mecânicas (Traço Vivo) estão em moves/ink.js.
//
// A arma do rig é `brush`, uma arma longa própria (parâmetros sa/sg/sb/sbw/spear): `tip` é a ponta das cerdas, `butt` a ponta
// do cabo. Pegada: `sg` alto = mão perto das cerdas (cabo sobrando atrás); `sg` baixo = segura pela ponta do cabo, alcance longo.
// `nk` é a mão de trás: 0 aberta, 1 segurando o carimbo, 2 os dois na haste. O cabo não pinta: L1 e L2 batem com ele.
'use strict';

// entra pelo próprio arquivo: o motor conhece a arma sem precisar ser editado
LONG_WEAPONS.add('brush');

// toda pose declara a pegada e o estado da mão de trás, e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function trcPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ spear: 1, sa: -96, sg: 104, sb: 40, sbw: 0, nk: 1 }, lib[k]));
  return out;
}

// quem é preso pelas raízes: os pés não saem do lugar e o corpo tenta arrancar. E o esboço da Obra-Prima, chapado na folha
Object.assign(GENERIC_ANIMS, {
  trcRooted: {
    k: [[0, { hip: [-2, -66], ln: 18, hd: 14, hF: [24, 22], hB: [-18, 24], fF: [18, 0], fB: [-18, 0] }],
      [8, { hip: [-6, -74], ln: -10, hd: -14, hF: [34, -18], hB: [-34, -10], fF: [18, 0], fB: [-18, 0] }, 'o'],
      [20, { hip: [0, -64], ln: 24, hd: 12, hF: [22, 28], hB: [-16, 30], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [34, { hip: [-6, -74], ln: -8, hd: -12, hF: [34, -14], hB: [-34, -8], fF: [18, 0], fB: [-18, 0] }, 'sine'],
      [50, { hip: [-2, -68], ln: 14, hd: 10, hF: [24, 18], hB: [-20, 22], fF: [18, 0], fB: [-18, 0] }, 'sine']],
    blend: 2,
  },
  trcHeldInk: {
    k: [[0, { hip: [0, -86], ln: 8, hd: 16, hF: [18, 34], hB: [-12, 36], fF: [12, -6], fB: [-14, 0] }],
      [10, { hip: [0, -90], ln: -10, hd: -14, hF: [28, 18], hB: [-20, 22], fF: [16, -14], fB: [-12, -4] }, 'o'],
      [24, { hip: [0, -86], ln: 12, hd: 14, hF: [16, 36], hB: [-12, 38], fF: [10, -4], fB: [-14, -2] }, 'sine']],
    blend: 2,
  },
  // a vítima da Obra-Prima: o corpo de verdade some (vis 0) e quem aparece é o esboço a nanquim que segue estas juntas
  trcSketchPose: {
    k: [[0, { hip: [0, -84], ln: 2, hd: 6, hF: [38, -26], hB: [-40, -18], fF: [30, 0], fB: [-34, 0], vis: 0 }],
      [40, { hip: [0, -84], ln: -2, hd: -4, hF: [44, -40], hB: [-46, -34], fF: [30, 0], fB: [-34, 0], vis: 0 }, 'sine']],
    blend: 1,
  },
  trcSketchHit: {
    k: [[0, { hip: [-14, -78], ln: -16, hd: -22, hF: [10, -52], hB: [-52, 6], fF: [40, -6], fB: [-30, 0], vis: 0 }],
      [9, { hip: [8, -86], ln: 22, hd: 22, hF: [52, 8], hB: [-14, -44], fF: [20, 0], fB: [-44, -6], vis: 0 }, 'o'],
      [18, { hip: [-8, -80], ln: -12, hd: -18, hF: [16, -46], hB: [-50, 10], fF: [38, -4], fB: [-30, 0], vis: 0 }, 'sine']],
    blend: 1,
  },
});

CHAR_DEFS.ink = {
  id: 'ink',
  name: 'Mestre do Traço',
  short: 'TRAÇO',
  glyph: '墨',
  engine: 4,
  desc: 'Calígrafo de pincel gigante. Cada golpe de pincel deixa um traço no palco e entra na fila de escrita: quem encosta na tinta fica Manchado. Carimbe (↓ especial) e a fila vira um dos oito ideogramas. Molhe o pincel (especial) antes que seque.',
  stats: {
    hp: 1030, walkF: 262, walkB: 222, run: 620,
    dashV: 1060, dashF: 15, dashInv: [2, 9], bdashV: 930, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1310, jump2V: 1060, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3300, fallMax: 1560, maxJumps: 2, weight: 0.98,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
  },
  rig: { scale: 1, weapon: 'brush', spearLen: 236, staffMass: 0.62, lw: 7, tw: 9, hr: 19 },
  look: {
    accent: '#c8281e', ghost: '#e9e2d0', tint: '#55524c', glowRGB: '200,40,30',
    pumpArms: false,
    // o rastro do pincel é tinta: largo, escuro, sem o brilho branco das lâminas
    smear: 0.55, smearRGB: '26,24,26',
    // só a aba das costas é desenhada pelo motor, apagada; a saia (duas peças de pano físico) é uma massa só, em draw-ink.js
    cloth: [
      { type: 'cape', cols: 3, rows: 7, w: 34, len: 104, back: 8, color: '#c9c1ab', edge: '#7d7970', line: 'rgba(0,0,0,0)', tatter: 0, wind: 200, lift: 0.4, flare: 0.36, grav: 1700, seed: 41 },
    ],
    // nanquim, papel e um único vermelho vermelhão
    inkCol: { ink: '#0e0c0d', wash: '#3c3a3b', mid: '#6d6a66', paper: '#ece5d2', paperDim: '#c9c1ab', red: '#c8281e', redDark: '#7f140e' },
    skinCol: { base: '#e3d4b6', shade: '#b5a487', line: '#15110d' },
    hairCol: { base: '#f4f1e8', shade: '#a9a69c', hair: '#bdb9af', line: '#15110d' },
  },
  poses: trcPoses({
    // guarda de velho: curvado, peso na perna de trás, o pincel de pé à frente como um cajado, o carimbo baixo na outra mão
    ready: { hip: [-6, -80], ln: 12, hd: 6, hF: [36, 6], hB: [-8, 40], fF: [30, 0], fB: [-30, 0], sa: -84, sg: 118 },
    // bloqueio: o cabo atravessado à frente, a segunda mão na haste
    guard: { hip: [-8, -76], ln: 6, hd: 10, hF: [36, -16], hB: [20, 8], fF: [34, 0], fB: [-36, 0], sa: -58, sg: 118, sb: 64, sbw: 1, nk: 2 },
    // correndo: curvado, as cerdas arrastadas para trás e para o alto, gotejando
    run: { hip: [8, -78], ln: 28, hd: -8, hF: [18, 20], hB: [-16, 26], fF: [18, 0], fB: [-18, 0], sa: 196, sg: 124 },
    // ---- locomoção ----
    trcCrouch: { hip: [-4, -54], ln: 24, hd: 4, hF: [36, 20], hB: [6, 36], fF: [34, 0], fB: [-34, 0], sa: -70, sg: 118 },
    trcRise: { hip: [0, -92], ln: 2, hd: -8, hF: [28, -18], hB: [-22, 10], fF: [20, -30], fB: [-10, -12], sa: -80, sg: 118 },
    trcFall: { hip: [0, -92], ln: 8, hd: 6, hF: [30, -2], hB: [-26, 12], fF: [20, -10], fB: [-16, -2], sa: -64, sg: 118 },
    trcTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [28, 18], hB: [14, 24], fF: [24, -46], fB: [4, -40], sa: 150, sg: 118 },
    trcLand: { hip: [-4, -52], ln: 28, hd: 6, hF: [38, 26], hB: [4, 40], fF: [38, 0], fB: [-42, 0], sa: -36, sg: 118 },
    trcDash: { hip: [12, -62], ln: 34, hd: -8, hF: [26, 24], hB: [-28, 26], fF: [50, -6], fB: [-48, -8], sa: 190, sg: 124 },
    trcHop: { hip: [-12, -86], ln: -14, hd: 6, hF: [34, 2], hB: [-22, 22], fF: [26, -16], fB: [-22, -24], sa: -70, sg: 118 },
    trcAirDash: { hip: [0, -88], ln: 32, hd: -10, hF: [30, 10], hB: [-40, 12], fF: [24, -34], fB: [-44, -20], sa: 188, sg: 124 },
    trcWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, -4], hB: [-34, -28], fF: [12, -34], fB: [-34, -8], sa: -74, sg: 118 },
    trcWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-26, 16], hB: [-44, 6], fF: [16, -44], fB: [-44, -10], sa: 190, sg: 118 },
    // de pé sobre o próprio traço: equilibrado, o pincel fincado na linha, os braços abertos
    trcPerchA: { hip: [-2, -84], ln: 6, hd: 8, hF: [34, 12], hB: [-30, 10], fF: [20, 0], fB: [-20, 0], sa: 82, sg: 134 },
    trcPerchB: { hip: [-2, -80], ln: 10, hd: 12, hF: [34, 16], hB: [-34, 4], fF: [20, 0], fB: [-20, 0], sa: 86, sg: 134 },
    // ---- cenas ----
    // entrada: ajoelhado, mói a tinta na pedra, molha o pincel, levanta e escreve no ar
    trcIntroKneel: { hip: [-4, -38], ln: 34, hd: 16, hF: [34, 40], hB: [18, 42], fF: [34, 0], fB: [-30, -2], sa: 170, sg: 150, nk: 0 },
    trcIntroGrind: { hip: [-4, -38], ln: 38, hd: 18, hF: [30, 42], hB: [34, 46], fF: [34, 0], fB: [-30, -2], sa: 170, sg: 150, nk: 1 },
    trcIntroDip: { hip: [-2, -44], ln: 30, hd: 14, hF: [36, 22], hB: [10, 40], fF: [34, 0], fB: [-30, -2], sa: 74, sg: 150 },
    trcIntroRise: { hip: [-4, -86], ln: 4, hd: 2, hF: [40, -22], hB: [-8, 40], fF: [24, 0], fB: [-24, 0], sa: -72, sg: 118 },
    trcIntroA: { hip: [2, -84], ln: 6, hd: -4, hF: [50, -44], hB: [-6, 36], fF: [30, 0], fB: [-26, 0], sa: -24, sg: 104 },
    trcIntroB: { hip: [8, -80], ln: 12, hd: 0, hF: [58, 0], hB: [-6, 36], fF: [36, 0], fB: [-26, 0], sa: 22, sg: 104 },
    trcIntroC: { hip: [0, -84], ln: 2, hd: 6, hF: [34, 6], hB: [40, -8], fF: [28, 0], fB: [-28, 0], sa: -82, sg: 118, nk: 1 },
    // vitória: ajeita o pincel no ombro, assopra o carimbo e faz a reverência do mestre
    trcVicShoulder: { hip: [-2, -86], ln: -2, hd: 2, hF: [12, -22], hB: [14, -10], fF: [18, 0], fB: [-18, 0], sa: 204, sg: 118, nk: 1 },
    trcVicBlow: { hip: [-2, -86], ln: 4, hd: 16, hF: [12, -22], hB: [26, -24], fF: [18, 0], fB: [-18, 0], sa: 204, sg: 118, nk: 1 },
    trcVicBow: { hip: [-6, -74], ln: 36, hd: 22, hF: [20, 8], hB: [16, 18], fF: [20, 0], fB: [-20, 0], sa: 204, sg: 118, nk: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'trcCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'trcCrouch'], [4, 'trcRise', 'o'], [20, 'trcFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'trcCrouch'], [4, { p: 'trcRise', ln: -14 }, 'o'], [20, 'trcFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'trcFall'], [14, { p: 'trcFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'trcTuck', rot: 0, gh: 0.4 }], [4, { p: 'trcTuck', rot: 120 }, 'i2'], [12, { p: 'trcTuck', rot: 330 }, 'o2'], [19, { p: 'trcFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'trcTuck', rot: 0, gh: 0.4 }], [4, { p: 'trcTuck', rot: -120 }, 'i2'], [12, { p: 'trcTuck', rot: -330 }, 'o2'], [19, { p: 'trcFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'trcLand', sq: 0.9 }], [4, { p: 'trcLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'trcDash', gh: 0.9 }, 'o'], [11, { p: 'trcDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'trcHop', gh: 0.8 }, 'o'], [12, { p: 'trcHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'trcAirDash', gh: 1 }], [3, { p: 'trcAirDash', gh: 1 }, 'o'], [11, { p: 'trcAirDash', gh: 0.6 }], [16, { p: 'trcFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'trcWall', sq: 0.94 }], [4, { p: 'trcWall', sq: 1 }, 'o'], [30, { p: 'trcWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'trcWall'], [2, 'trcWallKick', 'snap'], [7, { p: 'trcTuck', rot: -130 }, 'o'], [14, { p: 'trcTuck', rot: -320 }], [20, { p: 'trcFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 20], hB: [-20, 24] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    trcPerch: { k: [[0, { p: 'trcPerchB', sq: 0.92 }], [5, 'trcPerchA', 'o'], [36, 'trcPerchB', 'sine'], [72, 'trcPerchA', 'sine']], blend: 2 },
    // entrada: mói a tinta, molha o pincel, levanta, escreve no ar e fica de guarda
    intro: {
      k: [
        [0, 'trcIntroKneel'], [14, 'trcIntroGrind', 'sine'], [28, 'trcIntroKneel', 'sine'], [42, 'trcIntroGrind', 'sine'], [56, 'trcIntroKneel', 'sine'],
        [70, 'trcIntroDip', 'o'], [84, { p: 'trcIntroDip', hd: 8 }, 'sine'], [100, 'trcIntroRise', 'o'], [112, { p: 'trcIntroA', gh: 0.4 }, 'o'], [124, { p: 'trcIntroB', gh: 0.8 }, 'snap'],
        [136, 'trcIntroC', 'o'], [150, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: o pincel vai ao ombro, ele assopra o carimbo e faz a reverência
    victory: {
      k: [
        [0, 'ready'], [14, 'trcVicShoulder', 'o'], [32, { p: 'trcVicShoulder', hd: 6 }, 'sine'], [46, 'trcVicBlow', 'o'], [70, { p: 'trcVicBlow', hd: 20 }, 'sine'],
        [86, 'trcVicBow', 'o'], [112, { p: 'trcVicBow', hd: 26 }, 'sine'], [130, 'trcVicShoulder', 'sine'], [150, { p: 'trcVicShoulder', hd: 0 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração de velho: curta, os ombros sobem um pouco, o pincel balança como um cajado apoiado
CHAR_DEFS.ink.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.5) * 1.3;
  out[PX['hB.1']] += Math.sin(t * 1.1 + 0.8) * 1.5;
  out[PX['hF.0']] += Math.sin(t * 0.8) * 1.2;
  out[PX.hd] += Math.sin(t * 0.7) * 1.4;
  out[PX.sa] += Math.sin(t * 0.8 + 0.5) * 1.4;
};
