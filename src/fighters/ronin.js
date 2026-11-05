// 10. Rōnin da Lâmina Longa — MOTOR 3.0. Samurai sem mestre com uma ōdachi mais alta que ele,
// pendurada na cintura como uma tachi (o cabo na frente, a lâmina subindo pelas costas), e o haori
// rasgado esvoaçando no vento (tecido com física). A lâmina tem dois estados: embainhada (`spear: 0`,
// desenhada dentro da bainha) e desembainhada (`spear: 1`). Os golpes de iai saem de um estado para o
// outro em um ou dois quadros, com um rastro branco enorme. A bainha (saya) sai da mão de trás como
// arma curta (`sw: 1`). `aux: 1` = a mão da frente está no cabo (a bainha gira com a mão).
'use strict';

// toda pose do rōnin declara o estado da lâmina (embainhada por padrão) e a pegada da ōdachi:
// mão da frente a 56 da ponta do cabo (junto da tsuba), mão de trás no pomo (14), as duas na arma.
// `sa` -110 em repouso (para trás e para o alto): ao embainhar, a lâmina volta por cima da cabeça e
// não por baixo (por baixo a ponta da ōdachi atravessaria o chão); ao desembainhar, sai das costas.
function rnPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = Object.assign({ spear: 0, sw: 0, aux: 0, sa: -110, sg: 56, sb: 14, sbw: 1, swa: -60 }, lib[k]);
  return out;
}

CHAR_DEFS.ronin = {
  id: 'ronin',
  name: 'Rōnin da Lâmina Longa',
  short: 'RŌNIN',
  glyph: '刃',
  engine: 3,
  desc: 'Motor 3.0: ōdachi mais alta que ele, haori rasgado ao vento. Cortes de desembainhe instantâneos, arcos enormes, sangue — lento para começar, devastador quando acerta.',
  stats: {
    hp: 990, walkF: 276, walkB: 226, run: 640,
    dashV: 1100, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1320, jump2V: 1040, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3350, fallMax: 1600, maxJumps: 2, weight: 1.05,
    airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: [1, 6], wallJumpX: 640,
  },
  rig: { scale: 1, weapon: 'odachi', spearLen: 210, staffMass: 0.9, swordLen: 92, lw: 15, tw: 17, hr: 21 },
  look: {
    accent: '#c9303c', ghost: '#f1d2d6', tint: '#3a3d5c', glowRGB: '255,90,100',
    pumpArms: false,
    // rastros largos vermelho-sangue nos cortes
    smear: 1.3, smearRGB: '255,70,80',
    // haori rasgado: pano preso nos ombros, com franjas, aberto para baixo
    cloth: [{ type: 'cape', cols: 4, rows: 10, w: 44, len: 150, color: '#1a1c33', edge: '#0b0c18', sheen: 'rgba(120,130,200,0.25)', tatter: 0.8, wind: 480, flare: 0.8, seed: 23 }],
    // rabo de cavalo do chonmage
    acc: { type: 'ponytail', color: '#15131a', tails: [{ n: 9, len: 74, w0: 8, w1: 2.5 }, { n: 7, len: 50, w0: 5, w1: 1.5, off: 5 }] },
    // paleta própria: lâmina, cabo, bainha, hakama
    blade: { edge: '#eef2ff', flat: '#9aa3b8', dark: '#4a5066', hi: '#ffffff' },
    tsuka: { wrap: '#c9303c', wrap2: '#111016', tsuba: '#6b5a30', kashira: '#2a2420' },
    saya: { lacquer: '#0d0d12', hi: '#3c3c4a', cord: '#c9303c' },
    hakama: { base: '#23243a', fold: '#141527', hem: '#0b0c18', obi: '#5a1a22', obi2: '#c9303c' },
    skin: '#e8c8a8', scar: '#8c2a30',
  },
  poses: rnPoses({
    // guarda: baixo, de lado, a mão da frente pousada no cabo da ōdachi, a de trás aberta à frente
    ready: { hip: [-6, -76], ln: 8, hd: -2, hF: [26, 54], hB: [16, 20], fF: [42, 0], fB: [-40, 0], aux: 1 },
    // bloqueio: a lâmina desembainhada de pé à frente, as duas mãos no cabo
    guard: { hip: [-8, -74], ln: -2, hd: 4, hF: [32, -8], fF: [40, 0], fB: [-42, 0], spear: 1, sa: -98, sg: 50, sb: 14, sbw: 1 },
    // correndo: inclinado, a mão segura o cabo para a arma não bater nas pernas
    run: { hip: [8, -80], ln: 26, hd: -8, hF: [10, 48], hB: [-22, 30], fF: [18, 0], fB: [-18, 0], aux: 1 },
    // ---- locomoção ----
    rCrouch: { hip: [-4, -54], ln: 22, hd: 4, hF: [30, 40], hB: [10, 38], fF: [38, 0], fB: [-36, 0], aux: 1 },
    rRise: { hip: [0, -92], ln: 2, hd: -8, hF: [26, 30], hB: [-20, -10], fF: [22, -30], fB: [-10, -12], aux: 1 },
    rFall: { hip: [0, -92], ln: 6, hd: 4, hF: [30, 24], hB: [-22, 12], fF: [20, -10], fB: [-16, -2], aux: 1 },
    rTuck: { hip: [0, -88], ln: 26, hd: 10, hF: [26, 26], hB: [18, 24], fF: [24, -46], fB: [4, -40], aux: 1 },
    rLand: { hip: [-6, -52], ln: 26, hd: 6, hF: [36, 40], hB: [8, 42], fF: [40, 0], fB: [-44, 0], aux: 1 },
    // dash: passo rasteiro de iai, a mão já no cabo e a de trás na bainha
    rDash: { hip: [14, -62], ln: 34, hd: -10, hF: [34, 46], hB: [-30, 26], fF: [52, -6], fB: [-50, -8], aux: 1 },
    rHop: { hip: [-10, -86], ln: -16, hd: 6, hF: [34, 18], hB: [-20, 20], fF: [26, -16], fB: [-22, -24], aux: 1 },
    rAirDash: { hip: [0, -88], ln: 32, hd: -12, hF: [36, 20], hB: [-44, 14], fF: [24, -34], fB: [-44, -20], aux: 1 },
    rWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 10], hB: [-34, -30], fF: [12, -34], fB: [-34, -8], aux: 1 },
    rWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-30, 20], hB: [-46, 6], fF: [16, -44], fB: [-44, -10] },
    // ---- golpes de base (os demais ficam nos arquivos de golpes) ----
    // punho da tsuka: a mão empurra o cabo da arma embainhada à frente (pancada com o pomo)
    rTsukaW: { hip: [-10, -76], ln: -2, hd: 2, hF: [12, 44], hB: [20, 18], fF: [36, 0], fB: [-42, 0], aux: 1 },
    rTsuka: { hip: [12, -74], ln: 16, hd: -2, hF: [62, 10], hB: [-14, 28], fF: [52, 0], fB: [-44, 0], aux: 1 },
    // bainha reversa: desembainha (a lâmina vai para trás) e a bainha chicoteia de revés na mão de trás
    rSayaW: { hip: [-8, -76], ln: 4, hd: 2, hF: [-6, 20], hB: [-30, 2], fF: [36, 0], fB: [-42, 0], spear: 1, sa: -160, sg: 50, sbw: 0, sw: 1, swa: 200 },
    rSaya: { hip: [12, -72], ln: 18, hd: -2, hF: [-12, -34], hB: [56, -10], fF: [54, 0], fB: [-44, 0], spear: 1, sa: -170, sg: 50, sbw: 0, sw: 1, swa: -6 },
    // corte curto: a lâmina desce de cima com as duas mãos
    rShortW: { hip: [-8, -80], ln: -6, hd: 0, hF: [6, -52], fF: [36, 0], fB: [-42, 0], spear: 1, sa: -140, sg: 54, sb: 14, sbw: 1 },
    rShort: { hip: [14, -70], ln: 20, hd: -2, hF: [64, 4], fF: [56, 0], fB: [-46, 0], spear: 1, sa: 24, sg: 56, sb: 14, sbw: 1, glow: 0.4 },
    // corte do céu à terra: a ōdachi sobe atrás das costas e desce inteira com o corpo
    rOverW: { hip: [-10, -84], ln: -14, hd: -6, hF: [-4, -62], fF: [36, 0], fB: [-40, 0], spear: 1, sa: -170, sg: 54, sb: 12, sbw: 1, glow: 0.4 },
    rOverTop: { hip: [-6, -90], ln: -10, hd: -10, hF: [10, -70], fF: [34, 0], fB: [-38, 0], spear: 1, sa: -112, sg: 54, sb: 12, sbw: 1, glow: 0.8 },
    rOver: { hip: [16, -58], ln: 38, hd: 2, hF: [60, 22], fF: [62, 0], fB: [-50, 0], spear: 1, sa: 34, sg: 56, sb: 14, sbw: 1, glow: 1 },
    // ceifa horizontal: a lâmina vai para trás na altura da cintura e varre reta à frente
    rSweepW: { hip: [-14, -74], ln: -8, hd: 2, hF: [-24, 6], fF: [34, 0], fB: [-50, 0], spear: 1, sa: 186, sg: 54, sb: 12, sbw: 1, glow: 0.4 },
    rSweep: { hip: [22, -68], ln: 24, hd: -6, hF: [66, -4], fF: [76, 0], fB: [-52, 0], spear: 1, sa: -4, sg: 56, sb: 14, sbw: 1, glow: 1 },
    rSweepEnd: { hip: [20, -70], ln: 18, hd: -4, hF: [50, -18], fF: [70, 0], fB: [-50, 0], spear: 1, sa: -56, sg: 56, sb: 14, sbw: 1, glow: 0.3 },
    // lâmina nascente: a ponta sai rente ao chão e sobe por cima da cabeça
    rRiseW: { hip: [-4, -54], ln: 26, hd: 4, hF: [34, 34], fF: [42, 0], fB: [-42, 0], spear: 1, sa: 24, sg: 54, sb: 14, sbw: 1, glow: 0.5 },
    rRiseHit: { hip: [8, -82], ln: -4, hd: -12, hF: [48, -14], fF: [40, -4], fB: [-20, 0], spear: 1, sa: -62, sg: 56, sb: 14, sbw: 1, glow: 1 },
    rRiseTop: { hip: [6, -90], ln: -8, hd: -18, hF: [26, -62], fF: [30, -8], fB: [-16, 0], spear: 1, sa: -118, sg: 56, sb: 14, sbw: 1, glow: 0.8 },
    // chutes (a ōdachi fica pendurada na cintura)
    rKickW: { hip: [-8, -84], ln: -6, hd: 2, hF: [24, 22], hB: [-10, 26], fF: [34, -48], fB: [-12, 0] },
    rKick: { hip: [-10, -84], ln: -24, hd: 8, hF: [18, 18], hB: [-16, 24], fF: [90, -66], fB: [-12, 0] },
    rSweepLowW: { hip: [-4, -56], ln: 24, hd: 0, hF: [32, 30], hB: [4, 38], fF: [40, 0], fB: [-40, 0] },
    rSweepLow: { hip: [4, -42], ln: 36, hd: -10, hF: [58, 34], hB: [0, 40], fF: [98, -4], fB: [-24, 0] },
    // iai: vento cortante — agachado, a mão no cabo, a bainha puxada para trás; o corte sai reto
    rIaiW: { hip: [-16, -70], ln: 10, hd: 0, hF: [20, 46], hB: [-18, 36], fF: [36, 0], fB: [-54, 0], aux: 1 },
    rIai: { hip: [26, -66], ln: 26, hd: -8, hF: [70, -6], hB: [-36, 26], fF: [80, 0], fB: [-54, 0], spear: 1, sa: -2, sg: 52, sbw: 0, sw: 1, swa: 190, glow: 1 },
    rIaiEnd: { hip: [22, -68], ln: 20, hd: -6, hF: [34, -40], hB: [-30, 30], fF: [74, 0], fB: [-52, 0], spear: 1, sa: -78, sg: 52, sbw: 0, sw: 1, swa: 170, glow: 0.3 },
    // embainhar: a lâmina volta para a bainha (quadro de transição)
    rSheath: { hip: [-6, -76], ln: 6, hd: 6, hF: [22, 48], hB: [-10, 40], fF: [40, 0], fB: [-40, 0], aux: 1 },
    // vitória: chiburi (sacode o sangue) e noto (embainha devagar), depois a mão no cabo, cabeça baixa
    rVicFlick: { hip: [-2, -80], ln: 6, hd: -4, hF: [66, 10], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 30, sg: 56, sb: 14, sbw: 0, hB: [-12, 36], glow: 0.3 },
    rVicNoto: { hip: [-4, -78], ln: 4, hd: 8, hF: [30, 34], hB: [-14, 40], fF: [40, 0], fB: [-40, 0], spear: 1, sa: 150, sg: 56, sbw: 0 },
    rVicStand: { hip: [-2, -84], ln: 2, hd: 14, hF: [24, 58], hB: [-8, 60], fF: [16, 0], fB: [-16, 0], aux: 1 },
    // entrada: de costas, a ōdachi apoiada no ombro; vira, encara e embainha
    rIntroBack: { hip: [0, -84], ln: -4, hd: 10, hF: [18, -30], hB: [-14, 58], fF: [16, 0], fB: [-18, 0], spear: 1, sa: -150, sg: 60, sb: 20, sbw: 0 },
    rIntroFace: { hip: [-4, -80], ln: 6, hd: -6, hF: [54, -10], hB: [-14, 44], fF: [36, 0], fB: [-36, 0], spear: 1, sa: -10, sg: 56, sb: 14, sbw: 0, glow: 0.6 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'rCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'rCrouch'], [4, 'rRise', 'o'], [20, 'rFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'rCrouch'], [4, { p: 'rRise', ln: -14 }, 'o'], [20, 'rFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'rFall'], [14, { p: 'rFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    // pulo duplo: mortal com o haori abrindo
    jump2: { k: [[0, { p: 'rTuck', rot: 0, gh: 0.5 }], [4, { p: 'rTuck', rot: 120 }, 'i2'], [12, { p: 'rTuck', rot: 330 }, 'o2'], [19, { p: 'rFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'rTuck', rot: 0, gh: 0.5 }], [4, { p: 'rTuck', rot: -120 }, 'i2'], [12, { p: 'rTuck', rot: -330 }, 'o2'], [19, { p: 'rFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'rLand', sq: 0.9 }], [4, { p: 'rLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    // dash: passo rasteiro com a mão no cabo (como quem vai sacar)
    dash: { k: [[0, 'ready'], [2, { p: 'rDash', gh: 1 }, 'o'], [11, { p: 'rDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'rHop', gh: 0.9 }, 'o'], [12, { p: 'rHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'rAirDash', gh: 1 }], [3, { p: 'rAirDash', gh: 1 }, 'o'], [11, { p: 'rAirDash', gh: 0.6 }], [16, { p: 'rFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'rWall', sq: 0.94 }], [4, { p: 'rWall', sq: 1 }, 'o'], [30, { p: 'rWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'rWall'], [2, 'rWallKick', 'snap'], [7, { p: 'rTuck', rot: -130 }, 'o'], [14, { p: 'rTuck', rot: -320 }], [20, { p: 'rFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 30], hB: [-20, 30], aux: 1 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: de costas com a lâmina no ombro; vira num giro, encara com a ponta na cara do oponente,
    // um corte de aviso no ar e embainha
    intro: {
      k: [
        [0, { p: 'rIntroBack', turn: 1 }], [34, { p: 'rIntroBack', turn: 1, hd: 14 }, 'sine'], [46, { p: 'rIntroBack', turn: 1.5, sa: -120 }, 'i2'],
        [56, { p: 'rIntroFace', turn: 2, gh: 0.8 }, 'o'], [84, { p: 'rIntroFace', turn: 2, hd: -2 }, 'sine'],
        [90, { p: 'rSweepW', turn: 2, glow: 0.4 }, 'o'], [94, { p: 'rSweep', turn: 2, gh: 1 }, 'snap'], [104, { p: 'rSweepEnd', turn: 2, gh: 0.2 }],
        [116, { p: 'rVicNoto', turn: 2 }, 'o'], [128, { p: 'rSheath', turn: 2 }, 'o'], [146, { p: 'ready', turn: 2 }, 'sine'],
      ],
      blend: 1,
    },
    // vitória: chiburi, noto lento e a mão no cabo com a cabeça baixa
    victory: {
      k: [
        [0, 'ready'], [8, { p: 'rShortW', glow: 0.2 }, 'o'], [12, { p: 'rVicFlick', gh: 0.8 }, 'snap'], [30, { p: 'rVicFlick', sa: 36, gh: 0 }],
        [44, { p: 'rVicNoto', hF: [34, 24], sa: -205 }, 'o'], [74, { p: 'rVicNoto', hF: [22, 44], sa: -200 }, 'sine'], [78, 'rSheath', 'o'], [100, 'rVicStand', 'sine'], [130, { p: 'rVicStand', hd: 18 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração do rōnin: ombros baixos subindo devagar, a mão de trás aberta balançando e os dedos
// apertando o cabo de vez em quando (a mão da frente afunda um pouco)
CHAR_DEFS.ronin.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 2.1) * 1.4;
  out[PX['hB.0']] += Math.sin(t * 1.6) * 2.6;
  out[PX['hB.1']] += Math.sin(t * 1.6 + 0.9) * 1.8;
  out[PX['hF.1']] += Math.max(0, Math.sin(t * 0.9)) * 2.2;
  out[PX.hd] += Math.sin(t * 1.3) * 1.2;
  out[PX.ln] += Math.sin(t * 2.1 + 0.4) * 0.6;
};
