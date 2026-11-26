// The Cosmos Upgrade — Astra, a Cartógrafa do Céu (MOTOR 4.5 "Kinesis"). Uma astrônoma que mede o céu e leva a medida para a
// luta: chapéu cônico alto de ponta dobrada e aba larga, capa curta azul-noite pontilhada de estrelas, a luneta de latão numa mão
// e o sextante pendurado no cinto. Magra, ereta, um pé à frente como quem aponta.
// A mecânica (FOCO E EXPOSIÇÃO: a distância focal, o golpe nítido ou borrado, a Exposição que paga as constelações) fica em
// moves/astra.js. No rig a arma é `bo` curto (spearLen 120): é a luneta, presa à mão da frente (sa/sg/sb/sbw).
// `aux` é a abertura da luneta: 0 recolhida, 1 os três gomos abertos (o comprimento do rig), 2 esticada até o fim (a Estocada).
// `nk` é a mão de trás: 0 livre, 1 segurando o sextante, 2 segurando a aba do chapéu.
// O desenho fica em draw-astra.js e draw-astra-rig.js, o perfil de movimento em draw-astra-motion.js; efeitos em fx/astra*.js;
// sons em audio/sfx-astra.js.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const AST_LEG_MAX = 90, AST_ARM_MAX = 63;
function astFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, AST_LEG_MAX * AST_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > AST_LEG_MAX) q[f] = [q.hip[0] + dx / d * AST_LEG_MAX, q.hip[1] + dy / d * AST_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > AST_ARM_MAX) q[h] = [q[h][0] / d * AST_ARM_MAX, q[h][1] / d * AST_ARM_MAX];
  }
  return q;
}
// toda pose declara a luneta, a mão de trás e o brilho (senão um ajuste de uma chave vaza para as seguintes)
function astPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = astFit(Object.assign({ spear: 1, sb: -1, aux: 0.5, nk: 0, glow: 0 }, lib[k]));
  return out;
}

// o que o céu faz com quem apanha: ofuscado pela estrela, preso na cruz, ferroado e arqueado, atravessado pela flecha
Object.assign(GENERIC_ANIMS, {
  // ofuscado: as mãos na frente dos olhos, a cabeça vira para o lado
  astDazzle: {
    k: [[0, { hip: [-6, -82], ln: -12, hd: -20, hF: [26, -52], hB: [18, -48], fF: [26, 0], fB: [-30, 0] }],
      [8, { hip: [-8, -80], ln: -16, hd: -26, hF: [22, -56], hB: [14, -52], fF: [26, 0], fB: [-32, 0] }, 'sine'],
      [16, { hip: [-6, -82], ln: -12, hd: -20, hF: [26, -52], hB: [18, -48], fF: [26, 0], fB: [-30, 0] }, 'sine']],
    blend: 2,
  },
  // preso no Cruzeiro do Sul: os braços abertos em cruz, a cabeça para trás, os pés soltos do chão
  astCrossPin: {
    k: [[0, { hip: [0, -92], ln: -6, hd: -14, hF: [58, -18], hB: [-58, -18], fF: [10, -6], fB: [-8, -4] }],
      [6, { hip: [0, -94], ln: -10, hd: -18, hF: [60, -24], hB: [-60, -24], fF: [12, -10], fB: [-10, -8] }, 'sine'],
      [12, { hip: [0, -92], ln: -6, hd: -14, hF: [58, -18], hB: [-58, -18], fF: [10, -6], fB: [-8, -4] }, 'sine']],
    blend: 2,
  },
  // ferroado pelo Escorpião: arqueado para trás, os braços jogados, uma perna dobrada
  astStung: {
    k: [[0, { hip: [0, -90], ln: -38, hd: -30, hF: [6, -58], hB: [-36, -46], fF: [24, -34], fB: [-14, -10], rot: -24 }],
      [10, { hip: [0, -92], ln: -44, hd: -34, hF: [0, -60], hB: [-40, -42], fF: [28, -40], fB: [-10, -18], rot: -40 }, 'sine'],
      [20, { hip: [0, -90], ln: -38, hd: -30, hF: [6, -58], hB: [-36, -46], fF: [24, -34], fB: [-14, -10], rot: -24 }, 'sine']],
    blend: 2,
  },
});

CHAR_DEFS.astra = {
  id: 'astra',
  name: 'Astra, a Cartógrafa do Céu',
  short: 'ASTRA',
  glyph: '星',
  engine: 4.5,
  desc: 'Escolhe a distância focal (↓ + especial). Golpe nessa distância sai NÍTIDO: mais dano e Exposição. ← + especial gasta a Exposição numa constelação.',
  stats: {
    hp: 980, walkF: 245, walkB: 225, run: 590,
    dashV: 960, dashF: 15, dashInv: [2, 8], bdashV: 880, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1270, jump2V: 1010, jumpX: 330, airAccel: 2300, airMax: 360, jumpPre: 4,
    gravity: 3350, fallMax: 1560, maxJumps: 2, weight: 0.95,
    airDashes: 1, wallJumpX: 640,
  },
  rig: { scale: 1, weapon: 'bo', spearLen: 120, staffMass: 0.45, lw: 14, tw: 17, hr: 21 },
  look: {
    accent: '#c79a3b', ghost: '#cfd8ff', tint: '#5a78ff', glowRGB: '255,236,170',
    pumpArms: false,
    smear: 0.9, smearRGB: '90,120,255',
    // a capa curta azul-noite (a barra clara e o contorno fazem ela aparecer no fundo claro) e a faixa vinho do cinto
    cloth: [
      { type: 'cape', cols: 4, rows: 6, w: 54, len: 84, color: '#1b2450', edge: '#fff6d8', line: 'rgba(255,246,216,0.16)', sheen: 'rgba(150,170,255,0.3)', tatter: 0, wind: 120, lift: 0.14, flare: 0.55, grav: 2100, back: 20, seed: 61 },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.06, cols: 2, rows: 4, w: 12, len: 40, color: '#7a2740', edge: '#2a0c16', line: 'rgba(20,4,10,0.4)', tatter: 0, wind: 90, lift: 0.1, flare: 0.2, grav: 2300, layer: 'front', seed: 19 },
    ],
    // a luneta desenhada pelo motor sai em latão; os gomos, as lentes e o brilho vêm em draw-astra.js
    bo: { color: '#c79a3b', node: '#8a6420', ring: '#fff6d8' },
    night: '#1b2450', brass: '#c79a3b', star: '#fff6d8', wine: '#7a2740', ink: '#0d1230',
    skin: { base: '#e8c9a8', shade: '#bf9c7a', line: '#2a1a14' },
  },
  poses: astPoses({
    // guarda (foco médio): ereta, um pé à frente, a luneta pesando na mão, apontada para o chão à frente
    ready: { hip: [-2, -84], ln: -2, hd: -4, hF: [28, 10], hB: [-12, 28], fF: [32, 0], fB: [-26, 0], sa: 26, sg: 34, aux: 0.5 },
    guard: { hip: [-6, -80], ln: 0, hd: 2, hF: [30, -14], hB: [26, -4], fF: [36, 0], fB: [-34, 0], sa: -82, sg: 60, sb: 30, sbw: 1, aux: 0.3 },
    run: { hip: [10, -82], ln: 20, hd: -6, hF: [-16, 24], hB: [30, 6], fF: [18, 0], fB: [-18, 0], sa: 160, sg: 30, aux: 0.2 },
    // ---- as três lentes: o jogador lê o foco pela silhueta ----
    // perto: encolhida e baixa, a luneta recolhida junto do peito
    astFocus0: { hip: [-6, -64], ln: 16, hd: 6, hF: [26, 2], hB: [-6, 24], fF: [42, 0], fB: [-38, 0], sa: 6, sg: 40, aux: 0 },
    // médio: ereta (é a guarda)
    astFocus1: { hip: [-2, -84], ln: -2, hd: -4, hF: [28, 10], hB: [-12, 28], fF: [32, 0], fB: [-26, 0], sa: 26, sg: 34, aux: 0.5 },
    // longe: esticada na ponta do pé, a luneta toda aberta apontando para longe
    astFocus2: { hip: [2, -94], ln: -8, hd: -10, hF: [36, -22], hB: [-22, 14], fF: [28, -5], fB: [-20, -3], sa: -10, sg: 20, aux: 1 },
    // ---- assinatura ----
    astReady: { hip: [-4, -82], ln: -4, hd: -6, hF: [30, -6], hB: [-16, 24], fF: [36, 0], fB: [-28, 0], sa: 4, sg: 30, aux: 0.7 },
    // luneta no olho: a mão de trás segura o tubo, o queixo baixa, o corpo para
    astSight: { hip: [-6, -84], ln: -4, hd: 4, hF: [22, -40], hB: [36, -36], fF: [34, 0], fB: [-30, 0], sa: -4, sg: 14, sb: 50, sbw: 1, aux: 1 },
    // braço esticado para o céu, a luneta na outra mão
    astPoint: { hip: [-2, -88], ln: -10, hd: -20, hF: [24, 14], hB: [20, -60], fF: [30, 0], fB: [-28, 0], sa: 40, sg: 30, aux: 0.3 },
    // vitória: o chapéu no peito, a luneta de pé
    astBow: { hip: [-2, -80], ln: 22, hd: 22, hF: [28, 14], hB: [20, -10], fF: [24, 0], fB: [-26, 0], sa: -88, sg: 70, nk: 2, aux: 0.3 },
    // ---- locomoção ----
    astCrouch: { hip: [-4, -58], ln: 18, hd: 4, hF: [30, 20], hB: [-18, 24], fF: [36, 0], fB: [-34, 0], sa: 20, sg: 34, aux: 0.3 },
    astRise: { hip: [0, -96], ln: -6, hd: -12, hF: [30, -30], hB: [-28, -22], fF: [20, -34], fB: [-10, -14], sa: -60, sg: 40, aux: 0.4 },
    astApex: { hip: [0, -92], ln: 8, hd: 0, hF: [40, -8], hB: [-36, -12], fF: [26, -44], fB: [-16, -30], sa: -14, sg: 36, aux: 0.6 },
    astFall: { hip: [0, -92], ln: -2, hd: 6, hF: [34, -18], hB: [-38, -30], fF: [22, -8], fB: [-18, -2], sa: 30, sg: 36, aux: 0.4 },
    astTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [26, 12], hB: [14, 18], fF: [24, -46], fB: [4, -40], sa: 60, sg: 50, aux: 0 },
    astLand: { hip: [-6, -56], ln: 20, hd: 6, hF: [36, 20], hB: [-22, 26], fF: [40, 0], fB: [-42, 0], sa: 40, sg: 34, aux: 0.2 },
    astDash: { hip: [12, -70], ln: 26, hd: -8, hF: [20, 26], hB: [-34, 14], fF: [44, -6], fB: [-50, -8], sa: 170, sg: 30, aux: 0 },
    astHop: { hip: [-10, -88], ln: -16, hd: 6, hF: [30, -2], hB: [-30, -4], fF: [26, -16], fB: [-22, -24], sa: 20, sg: 36, aux: 0.4 },
    astAirDash: { hip: [0, -88], ln: 30, hd: -12, hF: [44, -6], hB: [-38, 4], fF: [22, -34], fB: [-46, -20], sa: -4, sg: 20, aux: 1 },
    astWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 4], hB: [-30, -24], fF: [12, -34], fB: [-34, -8], sa: -100, sg: 50, aux: 0.2 },
    astWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [36, 10], hB: [-36, 2], fF: [18, -44], fB: [-44, -10], sa: 10, sg: 30, aux: 0.5 },
    // freada: o pé da frente escorrega, a luneta vira contrapeso
    astBrake: { hip: [-14, -70], ln: -14, hd: 8, hF: [36, -16], hB: [-34, 4], fF: [48, 0], fB: [-30, 0], sa: -30, sg: 40, aux: 0.2 },
    // alerta: o oponente ataca perto; a luneta vira escudo atravessada na frente do peito
    astAlert: { hip: [-8, -78], ln: 4, hd: 4, hF: [30, -20], hB: [22, -14], fF: [38, 0], fB: [-36, 0], sa: -70, sg: 60, sb: 34, sbw: 1, aux: 0.2 },
    // ---- cenas ----
    // olhando para cima com a luneta no olho, apontada para o céu
    astStargaze: { hip: [-4, -86], ln: -16, hd: -30, hF: [16, -44], hB: [26, -40], fF: [30, 0], fB: [-30, 0], sa: -60, sg: 16, sb: 46, sbw: 1, aux: 1 },
    astHatTip: { hip: [-2, -84], ln: 4, hd: 6, hF: [28, 12], hB: [10, -52], fF: [32, 0], fB: [-26, 0], sa: 30, sg: 34, nk: 2, aux: 0.4 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'astCrouch', 'o']], blend: 2 },
    // pulo: a luneta sobe com o braço e recolhe no ar; o chapéu fica para trás
    jump: { k: [[0, 'astCrouch'], [4, { p: 'astRise', gh: 0.2 }, 'o'], [14, 'astApex', 'sine'], [24, 'astFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'astCrouch'], [4, { p: 'astRise', ln: -16 }, 'o'], [14, { p: 'astApex', ln: -6 }, 'sine'], [24, 'astFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'astFall'], [16, { p: 'astFall', hd: 8, fB: [-20, -4] }, 'sine']], blend: 5 },
    // segundo pulo: gira encolhida como um planeta em volta do próprio eixo, a capa abre
    jump2: { k: [[0, { p: 'astTuck', gh: 0.4 }], [4, { p: 'astTuck', rot: 130 }, 'i2'], [12, { p: 'astTuck', rot: 330 }, 'o2'], [20, { p: 'astApex', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'astTuck', gh: 0.4 }], [4, { p: 'astTuck', rot: -130 }, 'i2'], [12, { p: 'astTuck', rot: -330 }, 'o2'], [20, { p: 'astFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'astLand', sq: 0.9 }], [4, { p: 'astLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'astDash', gh: 0.9 }, 'o'], [11, { p: 'astDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'astHop', gh: 0.7 }, 'o'], [12, { p: 'astHop', gh: 0.3 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'astAirDash', gh: 1 }], [3, { p: 'astAirDash', gh: 0.9 }, 'o'], [11, { p: 'astAirDash', gh: 0.5 }], [16, { p: 'astFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'astHop', gh: 0.9 }], [3, { p: 'astHop', ln: -30, gh: 0.9 }, 'o'], [11, { gh: 0.5 }], [16, { p: 'astFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'astWall', sq: 0.94 }], [4, { p: 'astWall', sq: 1 }, 'o'], [30, { p: 'astWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'astWall'], [2, 'astWallKick', 'snap'], [7, { p: 'astTuck', rot: -130 }, 'o'], [14, { p: 'astTuck', rot: -320 }], [20, { p: 'astFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, 'astBrake'], [7, { p: 'astBrake', hip: [-10, -74] }, 'o'], [13, 'ready', 'sine']], blend: 3 },
    // entrada: de costas olhando o céu pela luneta, vira, mede o oponente com o sextante e tira o chapéu
    intro: {
      k: [
        [0, { p: 'astStargaze', turn: 1 }], [40, { p: 'astStargaze', turn: 1, hd: -36 }, 'sine'], [56, { p: 'astReady', turn: 0 }, 'io'],
        [74, { p: 'astReady', hB: [34, -30], nk: 1 }, 'o'], [100, { p: 'astReady', hB: [40, -34], nk: 1, hd: -2 }, 'sine'],
        [116, 'astHatTip', 'o'], [136, { p: 'astHatTip', hd: 14, ln: 12 }, 'sine'], [160, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: aponta uma estrela, olha pela luneta e se curva com o chapéu no peito
    victory: {
      k: [[0, 'ready'], [16, 'astPoint', 'o'], [44, { p: 'astPoint', hB: [26, -62] }, 'sine'], [60, 'astSight', 'io'], [90, { p: 'astSight', hd: 0 }, 'sine'], [110, 'astBow', 'io'], [150, { p: 'astBow', hd: 26 }, 'sine']],
      blend: 4,
    },
    // ---- gestos soltos (camada aditiva do motor 4.5: partem da guarda e voltam para ela) ----
    // mede o oponente com o sextante: a mão de trás ergue o arco até o olho, para, e devolve ao cinto
    'fid.astMeasure': { k: [[0, 'ready'], [12, { p: 'ready', hB: [30, -46], nk: 1, hd: -2 }, 'o'], [30, { p: 'ready', hB: [32, -48], nk: 1, hd: 0 }, 'sine'], [52, { p: 'ready', hB: [31, -47], nk: 1, hd: 2 }, 'sine'], [66, 'ready', 'sine']] },
    // ajeita o chapéu: a mão de trás sobe até a aba e puxa para baixo
    'fid.astHat': { k: [[0, 'ready'], [10, { p: 'ready', hB: [10, -58], nk: 2, hd: 6 }, 'o'], [20, { p: 'ready', hB: [12, -54], nk: 2, hd: 10 }, 'sine'], [34, { p: 'ready', hB: [12, -55], nk: 2, hd: 8 }, 'sine'], [46, 'ready', 'sine']] },
    // gira o gomo do foco: a luneta sobe na frente do peito e a mão de trás torce o anel
    'fid.astLens': { k: [[0, 'ready'], [12, { p: 'ready', hF: [26, -10], hB: [34, -6], sa: -6, aux: 0.8, hd: 6 }, 'o'], [24, { p: 'ready', hF: [26, -10], hB: [36, -10], sa: -6, aux: 0.3, hd: 6 }, 'sine'], [38, { p: 'ready', hF: [26, -10], hB: [34, -6], sa: -6, aux: 0.7, hd: 6 }, 'sine'], [58, 'ready', 'sine']] },
  },
};
