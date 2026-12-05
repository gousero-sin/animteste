// Ninja da Sombra (MOTOR 4.5) — um homem só, com um corpo de pé e outro deitado. A sombra dele não obedece à luz: aponta
// para o rival, cresce com o Breu e escorrega para longe quando ele sai do chão. Ele ataca do ponto onde ela cai,
// mergulha nela e sai na outra ponta; quem cai de pé em cima dela, pisa nela.
// O menor dos Marciais (escala 0,92), sempre dobrado: joelhos fundos, o pé de trás na ponta, a kunai invertida no queixo
// e a mão de trás pousada na segunda kunai da faixa. Zukin fechado (só a faixa dos olhos, um olho em risco jade) com o
// nó atrás, colete curto, ataduras, perneiras e tabi de dedo separado; o cachecol de 170 u é a peça principal.
// Mecânica (moves/ninja.js): SOMBRA COMPRIDA — a sombra é uma CONTA (kgePoint). Desenho em draw-ninja.js e
// draw-ninja-rig.js; perfil de movimento em draw-ninja-motion.js; efeitos em fx/ninja*.js; sons em audio/sfx-ninja.js.
// A KUNAI fica em empunhadura invertida: `swa` entre 100 e 180 com o braço à frente (a lâmina corre junto ao antebraço);
// nas estocadas ela gira na mão e vira para a frente (swa perto de 0). `aux` é a segunda kunai (0 na faixa, 1 sacada),
// `glow` o selo de mão aceso e `vis` some com ele dentro da sombra (a caixa de dano é a da pose achatada).
'use strict';

// toda pose declara kunai, segunda kunai, selo, giro, amassar, visibilidade e rastro: senão o ajuste de uma chave vaza
// para as seguintes. Membros no alcance (ppFitLimbs, src/fighters/limb-fit.js)
const KGE_POSE0 = { sw: 1, swa: 124, aux: 0, glow: 0, rot: 0, sq: 1, vis: 1, gh: 0, turn: 0 };
function kgePoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({}, KGE_POSE0, lib[k]));
  return out;
}

const KGE_DEF = {
  id: 'ninja',
  name: 'Ninja da Sombra',
  short: 'SOMBRA',
  glyph: '影',
  engine: 4.5,
  desc: 'A sombra dele não obedece à luz: aponta para o rival, cresce com o Breu e escorrega para longe quando ele sai do chão. Ele ataca do ponto onde a sombra cai, mergulha nela e sai na outra ponta. Quem cai de pé em cima dela, pisa nela.',
  stats: {
    hp: 1000, walkF: 340, walkB: 290, run: 820,
    dashV: 1320, dashF: 13, dashInv: [1, 9], bdashV: 1080, bdashF: 16, bdashInv: [1, 11],
    jumpV: 1420, jump2V: 1200, jumpX: 390, airAccel: 3220, airMax: 450, jumpPre: 2,
    gravity: 3450, fallMax: 1700, maxJumps: 3, weight: 0.88,
    airDashes: 2, airDashV: 1260, airDashF: 12, airDashInv: [1, 7], wallJumpX: 720,
  },
  rig: { scale: 0.92, lw: 13, tw: 14, hr: 20, weapon: 'dagger', swordLen: 46 },
  look: {
    accent: '#16c79a', ghost: '#0d3b33', tint: '#16c79a', glowRGB: '40,230,180',
    pumpArms: false,
    smear: 0.8, smearRGB: '40,230,180',
    // pano com física: as duas pontas do nó do zukin (em oposição ao cachecol, que é corda) e a faixa da cintura
    cloth: [
      { type: 'strip', kge: 'no1', bone: ['neck', 'head'], at: 0.92, cols: 2, rows: 6, w: 8, len: 46, color: '#0f2b27', edge: '#050908', line: 'rgba(22,199,154,0.35)', sheen: 'rgba(120,255,210,0.18)', tatter: 0.1, wind: 220, lift: 0.12, grav: 1100, layer: 'back', seed: 11 },
      { type: 'strip', kge: 'no2', bone: ['neck', 'head'], at: 0.86, cols: 2, rows: 6, w: 6, len: 46, color: '#0b1f1c', edge: '#050908', line: 'rgba(22,199,154,0.3)', tatter: 0.12, wind: 240, lift: 0.16, grav: 1050, layer: 'back', seed: 19 },
      { type: 'strip', kge: 'faixa', bone: ['hip', 'neck'], at: 0.1, cols: 2, rows: 5, w: 12, len: 50, color: '#16584b', edge: '#050908', line: 'rgba(5,9,8,0.4)', sheen: 'rgba(120,255,210,0.16)', tatter: 0.08, flare: 0.2, wind: 320, lift: 0.25, grav: 900, layer: 'back', seed: 5 },
    ],
  },
  poses: kgePoses({
    // ---- guarda ----
    // baixo e dobrado: a kunai invertida no queixo (a lâmina descendo pelo antebraço), a mão de trás na segunda kunai da
    // faixa, o pé de trás na ponta. A caixa de pé sai daqui (o menor dos Marciais)
    ready: { hip: [-8, -62], ln: 20, hd: -6, hF: [30, -16], hB: [-6, 44], fF: [40, 0], fB: [-44, -3], swa: 124 },
    // defesa: os dois antebraços cruzados na frente do rosto, a kunai de pé
    guard: { hip: [-12, -58], ln: 8, hd: 10, hF: [22, -34], hB: [26, -14], fF: [42, 0], fB: [-46, -3], swa: 96 },
    // corrida: o tronco deitado a 52°, a cabeça erguida olhando à frente, os dois braços para trás
    run: { hip: [14, -64], ln: 52, hd: -40, hF: [-46, 22], hB: [-56, 8], fF: [30, -6], fB: [-40, -14], swa: 170 },
    // ---- poses assinatura ----
    // alerta: desce um palmo e saca a segunda kunai até a metade
    kgeAlert: { hip: [-10, -54], ln: 24, hd: -8, hF: [32, -22], hB: [-12, 34], fF: [44, 0], fB: [-48, -3], swa: 118, aux: 0.5 },
    // selo de uma mão (a de trás): a sombra bate e o corpo não; os olhos no ponto
    kgeSeal1: { hip: [-6, -60], ln: 12, hd: 10, hF: [26, 22], hB: [18, -6], fF: [40, 0], fB: [-44, -3], swa: 100, glow: 1 },
    // selo de duas mãos (o supremo): as mãos juntas na frente do peito, a kunai para cima atrás delas
    kgeSeal2: { hip: [-4, -64], ln: 8, hd: 6, hF: [18, -8], hB: [16, -6], fF: [36, 0], fB: [-40, -3], swa: -96, glow: 1 },
    // dentro da sombra: deitado rente ao chão, meio corpo abaixo da linha (a caixa de dano tem uns 24 u de altura)
    kgeFlat: { hip: [0, -4], ln: 90, hd: 4, hF: [24, 8], hB: [8, 10], fF: [-44, -4], fB: [-60, -4], sw: 0, vis: 0.02 },
    // afundando (e voltando): dobrado sobre os joelhos, o tronco descendo
    kgeSink: { hip: [-2, -34], ln: 50, hd: 10, hF: [30, 20], hB: [10, 24], fF: [24, 0], fB: [-30, -2], swa: 140 },
    // saindo do chão com o corte que sobe
    kgeEmerge: { hip: [4, -70], ln: 6, hd: -12, hF: [30, -52], hB: [-30, 18], fF: [32, 0], fB: [-34, -3], swa: -40 },
    // fica na pose depois do golpe
    kgeZanshin: { hip: [12, -54], ln: 28, hd: -2, hF: [58, 8], hB: [-36, 4], fF: [56, 0], fB: [-50, -3], swa: 150 },
    // ---- locomoção e ar ----
    kgeAgacha: { hip: [-4, -46], ln: 26, hd: -4, hF: [30, 8], hB: [-14, 34], fF: [32, 0], fB: [-34, -3], swa: 130 },
    // subindo: esticado em flecha, os braços colados
    kgeRise: { hip: [0, -90], ln: 2, hd: -8, hF: [8, 46], hB: [-6, 48], fF: [6, -6], fB: [-4, -5], swa: 100 },
    // ápice: o corpo abre deitado, de barriga para baixo, a cabeça virada para a sombra lá no chão
    kgeApex: { hip: [0, -92], ln: 78, hd: 34, hF: [36, 26], hB: [-26, 30], fF: [-58, -86], fB: [-70, -76], swa: 130 },
    // caindo: os pés juntos em ponta, os braços atrás
    kgeFall: { hip: [0, -90], ln: 8, hd: 6, hF: [-28, 34], hB: [-40, 26], fF: [8, -8], fB: [0, -5], swa: 150 },
    // pouso na ponta dos dois pés, as mãos fora do piso
    kgeLand: { hip: [-2, -56], ln: 30, hd: -6, hF: [34, 6], hB: [-22, 30], fF: [22, -2], fB: [-20, -3], swa: 128 },
    // freada: trava nas pontas dos dois pés, os braços ainda atrás, sem mão no piso
    // (os dois pés à frente do quadril, ao alcance da perna: os pés que a corrida deixou na frente ficam plantados)
    kgeBrake: { hip: [14, -42], ln: -14, hd: 10, hF: [-30, 30], hB: [-44, 20], fF: [70, -1], fB: [40, -1], swa: 200 },
    kgeDash: { hip: [16, -56], ln: 46, hd: -30, hF: [-40, 24], hB: [-54, 12], fF: [52, -4], fB: [-56, -10], swa: 170 },
    kgeRecuo: { hip: [-14, -78], ln: -14, hd: 6, hF: [26, -8], hB: [-20, 24], fF: [24, -16], fB: [-30, -26], swa: 120 },
    kgeArDash: { hip: [0, -88], ln: 60, hd: -30, hF: [-34, 30], hB: [-50, 20], fF: [-30, -50], fB: [-50, -34], swa: 170 },
    kgeParede: { hip: [-14, -70], ln: -10, hd: 8, hF: [30, 4], hB: [-40, -30], fF: [10, -36], fB: [-30, -10], swa: 130 },
    kgeRola: { hip: [0, -84], ln: 30, hd: 14, hF: [24, 30], hB: [10, 36], fF: [26, -50], fB: [4, -40], swa: 140 },
    // ---- apanhando ----
    kgeHitAlto: { hip: [-14, -66], ln: -30, hd: -26, hF: [-18, -26], hB: [-8, -30], fF: [30, 0], fB: [-44, -3], swa: 220 },
    kgeHitMeio: { hip: [4, -60], ln: 44, hd: 24, hF: [14, 30], hB: [-4, 34], fF: [30, 0], fB: [-36, -3], swa: 150 },
    kgeHitBaixo: { hip: [-8, -50], ln: 30, hd: 18, hF: [30, 28], hB: [2, 40], fF: [32, 0], fB: [-30, -4], swa: 120 },
    kgeVoa: { hip: [0, -88], ln: -32, hd: -24, hF: [40, -44], hB: [20, -54], fF: [36, -24], fB: [12, -44], swa: 200 },
    kgeDeitado: { hip: [0, -16], ln: -88, hd: -6, hF: [36, -20], hB: [-24, 4], fF: [70, -10], fB: [50, -26], swa: 160 },
    kgeAjoelha: { hip: [-4, -44], ln: 22, hd: 8, hF: [36, 10], hB: [16, 40], fF: [30, 0], fB: [-36, -2], swa: 130 },
    kgeTonto: { hip: [-2, -66], ln: -6, hd: 18, hF: [26, 26], hB: [-8, 46], fF: [18, 0], fB: [-20, 0], swa: 150 },
    kgeCambaleia: { hip: [-14, -66], ln: -20, hd: -10, hF: [-18, 10], hB: [-40, -8], fF: [20, 0], fB: [-36, -3], swa: 190 },
    // ---- cenas ----
    // de braços cruzados (a entrada: ele sobe da sombra assim)
    kgeBracos: { hip: [0, -84], ln: 2, hd: 4, hF: [16, 14], hB: [20, 8], fF: [12, 0], fB: [-14, -2], swa: 200 },
    // embainha nas costas: a kunai passa por cima do ombro
    kgeEmbainha: { hip: [-4, -80], ln: 0, hd: 6, hF: [-6, -40], hB: [-20, 34], fF: [16, 0], fB: [-18, -2], swa: 60 },
    kgeDePe: { hip: [0, -82], ln: 6, hd: 4, hF: [6, 50], hB: [-6, 50], fF: [12, 0], fB: [-14, -2], sw: 0 },
  }),
  anims: {
    // o impulso: quase nada (o corpo é o que menos se mexe do elenco)
    prejump: { k: [[0, 'ready'], [2, 'kgeAgacha', 'o']], blend: 1 },
    jump: { k: [[0, 'kgeAgacha'], [3, 'kgeRise', 'o'], [20, 'kgeRise', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'kgeAgacha'], [3, { p: 'kgeRise', ln: -10 }, 'o'], [20, { p: 'kgeRise', ln: -6 }, 'sine']], blend: 1 },
    fall: { k: [[0, 'kgeApex'], [12, 'kgeFall', 'sine']], blend: 5 },
    // segundo e terceiro pulos: uma cambalhota curta e seca, os braços colados
    jump2: { k: [[0, { p: 'kgeRola', rot: 0 }], [3, { p: 'kgeRola', rot: 60 }, 'i2'], [14, { p: 'kgeRola', rot: 360 }, 'o2'], [24, { p: 'kgeFall', rot: 360 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'kgeRola', rot: 0 }], [3, { p: 'kgeRola', rot: -60 }, 'i2'], [14, { p: 'kgeRola', rot: -360 }, 'o2'], [24, { p: 'kgeFall', rot: -360 }, 'sine']], blend: 1 },
    // pouso sem quique: na ponta dos dois pés e três quadros imóvel (quem mostra o impacto é o cachecol)
    land: { k: [[0, { p: 'kgeLand', sq: 0.96 }], [3, 'kgeLand'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'kgeDash', gh: 0.6 }, 'o'], [10, { p: 'kgeDash', gh: 0.4, hip: [18, -54] }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'kgeRecuo', gh: 0.6 }, 'o'], [11, { p: 'kgeRecuo', gh: 0.3 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'kgeArDash', gh: 0.9 }], [3, { p: 'kgeArDash', gh: 0.9, ln: 66 }, 'o'], [10, { p: 'kgeArDash', gh: 0.4 }], [14, { p: 'kgeFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'kgeRecuo', gh: 0.8 }], [3, { p: 'kgeRecuo', gh: 0.8, ln: -24 }, 'o'], [10, { p: 'kgeRecuo', gh: 0.4 }], [14, { p: 'kgeFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'kgeParede', sq: 0.95 }], [4, { p: 'kgeParede', sq: 1 }, 'o'], [30, { p: 'kgeParede', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'kgeParede'], [3, { p: 'kgeRise', ln: 24 }, 'snap'], [8, { p: 'kgeRola', rot: -140 }, 'o'], [14, { p: 'kgeRola', rot: -330 }], [20, { p: 'kgeFall', rot: -360 }, 'sine']], blend: 1 },
    // freada (10 quadros): trava nas pontas e segura
    brake: { k: [[0, { p: 'kgeBrake', sq: 0.96 }], [3, 'kgeBrake', 'o'], [7, 'kgeBrake'], [10, 'ready', 'sine']], blend: 1 },
    block: { k: [[0, 'guard']], blend: 3 },
    blockHit: { k: [[0, { p: 'guard', hip: [-20, -54], ln: -6, hd: 14 }], [3, { p: 'guard', hip: [-16, -56] }, 'o'], [12, 'guard', 'sine']], blend: 1 },
    parry: { k: [[0, { p: 'guard', ln: 6, hip: [4, -58], swa: 60 }], [3, { p: 'kgeAlert', ln: 26, hip: [6, -56] }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'kgeHitAlto', ln: -14, hd: -8 }], [4, { p: 'kgeHitAlto', ln: -34, hd: -30 }, 'o'], [9, 'kgeHitAlto'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'kgeHitMeio', ln: 24 }], [4, { p: 'kgeHitMeio', ln: 46, hd: 28 }, 'o'], [9, 'kgeHitMeio'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'kgeHitBaixo'], [4, { p: 'kgeHitBaixo', hip: [-8, -44], ln: 38 }, 'o'], [9, 'kgeHitBaixo'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    launch: { k: [[0, { p: 'kgeVoa', ln: -12 }], [6, 'kgeVoa', 'o'], [26, { p: 'kgeVoa', rot: -55 }], [60, { p: 'kgeVoa', rot: -110 }]], blend: 1 },
    airHit: { k: [[0, { p: 'kgeVoa', ln: -44, hd: -30 }], [5, 'kgeVoa', 'o'], [24, { p: 'kgeVoa', rot: -40 }], [60, { p: 'kgeVoa', rot: -90 }]], blend: 1 },
    wallSplat: { k: [[0, { p: 'kgeHitMeio', sq: 0.9, ln: 50 }], [4, { p: 'kgeVoa', rot: 20 }, 'o'], [30, { p: 'kgeVoa', rot: -60 }]], blend: 1 },
    knockdown: { k: [[0, { p: 'kgeDeitado', sq: 0.84 }], [4, { p: 'kgeDeitado', sq: 1.02 }, 'o'], [9, 'kgeDeitado', 'sine']], blend: 2 },
    // levanta de um salto, sem apoio das mãos (mão no chão é da Ginga)
    getup: { k: [[0, 'kgeDeitado'], [8, { p: 'kgeRola', rot: -40 }, 'o'], [15, { p: 'kgeAgacha', rot: 0 }, 'o'], [24, 'ready', 'sine']], blend: 1 },
    tech: { k: [[0, { p: 'kgeRola', rot: 0 }], [14, { p: 'kgeRola', rot: -360 }, 'l'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'kgeRola', rot: 0 }], [14, { p: 'kgeRola', rot: 360 }, 'l'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'kgeRola', rot: 0 }], [12, { p: 'kgeRola', rot: -360 }, 'o2'], [20, { p: 'kgeFall', rot: -360 }, 'sine']], blend: 1 },
    dizzy: { k: [[0, 'kgeTonto'], [22, { p: 'kgeTonto', ln: -16, hd: 26, hip: [-8, -64] }], [44, 'kgeTonto']], loop: true, len: 44, blend: 4 },
    stagger: { k: [[0, { p: 'kgeCambaleia', ln: -10 }], [5, { p: 'kgeCambaleia', ln: -30, hd: -20 }, 'o'], [24, 'kgeCambaleia'], [34, 'ready', 'sine']], blend: 1 },
    ko: { k: [[0, { p: 'kgeVoa', ln: -20 }], [8, 'kgeVoa', 'o'], [30, { p: 'kgeVoa', rot: -60 }], [70, { p: 'kgeVoa', rot: -120 }]], blend: 1 },
    koDown: { k: [[0, { p: 'kgeDeitado', sq: 0.82 }], [5, { p: 'kgeDeitado', sq: 1.03 }, 'o'], [12, 'kgeDeitado', 'sine'], [80, { p: 'kgeDeitado', hd: -12 }]], blend: 2 },
    timeLose: { k: [[0, 'ready'], [20, { p: 'kgeAjoelha', ln: 28, hd: 22 }, 'sine']], blend: 4 },
    // ---- gestos soltos (camada aditiva sobre a guarda; o giro da kunai entra pelo hooks.pre do perfil) ----
    // a kunai dá uma volta no dedo pela argola
    'fid.kgeGiro': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [34, -10], swa: 124 }, 'o'], [12, { p: 'ready', hF: [34, -12], swa: 304 }, 'l'], [18, { p: 'ready', hF: [34, -10], swa: 484 }, 'l'],
        [22, { p: 'ready', hF: [32, -14], swa: 484 }, 'snap'], [34, { p: 'ready', swa: 484 }, 'sine']],
      blend: 3,
    },
    // meio selo: a mão de trás sobe até o peito, dois dedos em pé (a sombra ondula em resposta, no aparelho)
    'fid.kgeSelo': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [16, -4], hd: 8, glow: 0.6 }, 'o'], [30, { p: 'ready', hB: [18, -6], hd: 10, glow: 0.8 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // puxa o zukin sobre o nariz com a mão de trás
    'fid.kgePano': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [22, -30], hd: -4 }, 'o'], [16, { p: 'ready', hB: [24, -26], hd: 2 }, 'snap'], [22, { p: 'ready', hB: [18, -30], hd: -2 }, 'o'], [36, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: palco vazio; a sombra chega sozinha e abre os olhos (aparelho); ele sobe dela de braços cruzados
    intro: {
      k: [
        [0, 'kgeFlat'], [60, 'kgeFlat'], [64, { p: 'kgeSink', vis: 1, hF: [16, 14], hB: [20, 8], swa: 200 }, 'o'], [84, { p: 'kgeBracos', hip: [0, -70] }, 'o'],
        [96, 'kgeBracos', 'o'], [118, { p: 'kgeBracos', hd: 10 }, 'sine'], [130, { p: 'kgeAlert', aux: 0 }, 'snap'], [150, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: embainha nas costas e vai embora; a sombra fica olhando o rival caído (aparelho) e só então corre atrás
    victory: {
      k: [
        [0, 'ready'], [12, { p: 'kgeEmbainha', swa: 90 }, 'o'], [20, { p: 'kgeEmbainha', swa: 40, hF: [-10, -44] }, 'snap'], [28, { p: 'kgeDePe', hF: [4, 46] }, 'o'], [44, 'kgeDePe', 'sine'],
        [60, { p: 'kgeDePe', hip: [-40, -82], fF: [-26, 0], fB: [-64, -2] }, 'l'], [76, { p: 'kgeDePe', hip: [-90, -82], fF: [-70, 0], fB: [-110, -2] }, 'l'],
        [92, { p: 'kgeDePe', hip: [-140, -82], fF: [-130, 0], fB: [-156, -2], vis: 0.6 }, 'l'], [110, { p: 'kgeDePe', hip: [-190, -82], fF: [-176, 0], fB: [-206, -2], vis: 0.02 }, 'l'],
        [200, { p: 'kgeDePe', hip: [-190, -82], fF: [-176, 0], fB: [-206, -2], vis: 0.02 }],
      ],
      blend: 3,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // Mão no Tornozelo: a mão plana da sombra segura o tornozelo; ele olha para baixo (10 quadros)
  kgePreso: {
    k: [[0, { p: 'hit', ln: 20, hd: 34, hF: [20, 40], hB: [-10, 44], fF: [24, 0], fB: [-26, 0] }], [3, { p: 'hitLow', hd: 38, ln: 30, fF: [20, 0] }, 'o'], [10, { p: 'hitLow', hd: 30, ln: 34 }], [18, 'ready', 'sine']],
    blend: 1, hold: 10,
  },
  // Poço: afunda até os joelhos (o quadril cai, as pernas dobram por baixo do piso de breu), os braços abrem (12 quadros)
  kgeAfunda: {
    k: [[0, { p: 'hit', hip: [0, -60], ln: -10, hd: 10, hF: [40, -20], hB: [-36, -16], fF: [16, 0], fB: [-16, 0] }], [4, { p: 'kneel', hip: [0, -40], ln: 4, hd: 20, hF: [44, -10], hB: [-40, -6] }, 'o'],
      [12, { p: 'kneel', hip: [0, -38], ln: 8, hd: 26, hF: [40, 0], hB: [-36, 4] }], [20, 'ready', 'sine']],
    blend: 1, hold: 12,
  },
  // Noite Fechada: preso até a cintura no breu, se debatendo devagar. O quadril fica rente ao piso e as pernas descem por
  // baixo dele (o piso de breu do supremo as cobre na frente: nada de monte em volta do corpo)
  kgeAfundaX: {
    k: [[0, { p: 'kneel', hip: [0, -8], ln: 6, hd: 20, hF: [44, -24], hB: [-40, -20], fF: [12, 62], fB: [-12, 62] }], [20, { p: 'kneel', hip: [0, -6], ln: -4, hd: 14, hF: [36, -36], hB: [-44, -6], fF: [12, 62], fB: [-12, 62] }, 'sine'],
      [40, { p: 'kneel', hip: [0, -8], ln: 6, hd: 20, hF: [44, -24], hB: [-40, -20], fF: [12, 62], fB: [-12, 62] }, 'sine']],
    loop: true, len: 40, blend: 2,
  },
});

// parado: o corpo é o que menos se mexe do elenco (a respiração do perfil é curta); a kunai mal oscila no queixo
KGE_DEF.look.idleFn = (out, t) => {
  out[PX.swa] += Math.sin(t * 1.3) * 0.8;
  out[PX['hF.1']] += Math.sin(t * 0.9 + 0.7) * 0.6;
};

CHAR_DEFS.ninja = KGE_DEF;
