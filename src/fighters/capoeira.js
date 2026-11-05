// 10. Mestre da Ginga — MOTOR 3.0. Capoeirista: corpo a corpo puro, sem arma. A ginga nunca para
// (a postura balança o peso de uma perna para a outra, os braços cruzam na frente do rosto), o dash e
// o dash para trás são aús (estrelas), o pulo duplo é um macaco (mortal para trás) e muitos golpes
// nascem de uma esquiva. O corpo em cadeia do 3.0 faz as pernas chicotearem nas meias-luas e o corpo
// desabar e se recompor nos movimentos invertidos.
'use strict';

CHAR_DEFS.capoeira = {
  id: 'capoeira',
  name: 'Mestre da Ginga',
  short: 'GINGA',
  glyph: '舞',
  engine: 3,
  desc: 'Motor 3.0: capoeira e malícia. Fintas que leem a guarda (o golpe de verdade não se bloqueia), esquivas que contam e três contas de malícia que tornam o próximo especial malicioso. Sem arma: o corpo é a arma.',
  stats: {
    hp: 960, walkF: 310, walkB: 262, run: 740,
    dashV: 1220, dashF: 14, dashInv: [2, 12], bdashV: 1020, bdashF: 17, bdashInv: [1, 14],
    jumpV: 1420, jump2V: 1130, jumpX: 420, airAccel: 3200, airMax: 430, jumpPre: 3,
    gravity: 3400, fallMax: 1500, maxJumps: 2, weight: 0.95,
    airDashes: 1, airDashV: 1120, airDashF: 14, airDashInv: [1, 6], wallJumpX: 700,
  },
  rig: { scale: 1, weapon: null, lw: 15, tw: 17, hr: 22 },
  look: {
    accent: '#ffcf3d', ghost: '#fff1c2', tint: '#2f9e5b', glowRGB: '255,215,90', smearRGB: '255,220,120', smear: 1,
    pumpArms: true,
    // cordão verde na cintura, com as pontas soltas (o amarelo é desenhado por cima)
    acc: { type: 'sash', color: '#2f9e5b', tails: [{ n: 8, len: 54, w0: 7, w1: 3 }, { n: 7, len: 44, w0: 6, w1: 2.5, off: 4 }] },
    // calça de capoeira: pano branco; cordão verde e amarelo; faixa amarela na cabeça; contas nos pulsos
    pants: '#f3efe4', pantsShade: '#d9d2c2', pantsFold: 'rgba(70,62,48,0.34)', cord: ['#2f9e5b', '#ffcf3d'],
    band: '#ffcf3d', bandDark: '#c99a16', wristBeads: ['#2f9e5b', '#ffcf3d', '#f3efe4'], skin: '#0d0d10', dreads: '#2a1a12',
    // barra da calça: dois panos presos nas canelas que esvoaçam nos chutes (motor 3.0)
    cloth: [
      { type: 'strip', bone: ['kB', 'fB'], at: 0.08, cols: 2, rows: 4, w: 20, len: 30, color: '#e8e2d2', edge: '#c9c1ae', line: 'rgba(70,62,48,0.3)', grav: 1300, wind: 90, lift: 0.3, flare: 0.2, layer: 'back', seed: 5 },
      { type: 'strip', bone: ['kF', 'fF'], at: 0.08, cols: 2, rows: 4, w: 20, len: 30, color: '#f3efe4', edge: '#cfc8b8', line: 'rgba(70,62,48,0.3)', grav: 1300, wind: 90, lift: 0.3, flare: 0.2, layer: 'front', seed: 9 },
    ],
  },
  poses: {
    // ginga: base larga, joelhos dobrados, a mão da frente protege o rosto e a de trás fica solta
    ready: { hip: [-4, -72], ln: 8, hd: -4, hF: [24, -8], hB: [-6, 24], fF: [46, 0], fB: [-44, 0] },
    // bloqueio: os dois antebraços cruzados na frente do rosto (a "cocorinha" de pé)
    guard: { hip: [-8, -70], ln: 2, hd: 2, hF: [28, -26], hB: [24, -10], fF: [40, 0], fB: [-44, 0] },
    // correndo: inclinado, braços bombeando
    run: { hip: [8, -80], ln: 22, hd: -6, hF: [22, 22], hB: [-18, 18], fF: [18, 0], fB: [-18, 0] },
    // ---- locomoção ----
    cpCrouch: { hip: [-2, -54], ln: 20, hd: 2, hF: [34, 26], hB: [8, 36], fF: [36, 0], fB: [-34, 0] },
    cpRise: { hip: [0, -92], ln: 2, hd: -8, hF: [28, -30], hB: [-24, -8], fF: [24, -28], fB: [-10, -10] },
    cpFall: { hip: [0, -92], ln: 4, hd: 4, hF: [32, 0], hB: [-26, 10], fF: [20, -10], fB: [-16, -2] },
    // macaco: ponte para trás, as mãos passando por cima da cabeça, pernas recolhidas
    cpMacaco: { hip: [0, -88], ln: -22, hd: -18, hF: [-12, -56], hB: [-18, -54], fF: [26, -42], fB: [6, -40] },
    cpLand: { hip: [-4, -54], ln: 24, hd: 4, hF: [38, 30], hB: [6, 40], fF: [38, 0], fB: [-42, 0] },
    // aú: entra inclinado com as mãos indo ao chão e vira uma estrela girando (rot) com os membros abertos
    cpAuW: { hip: [4, -62], ln: 44, hd: -6, hF: [40, 50], hB: [26, 54], fF: [30, 0], fB: [-40, 0] },
    cpAu: { hip: [0, -84], ln: 0, hd: 0, hF: [24, -34], hB: [-24, -34], fF: [36, -24], fB: [-36, -24] },
    cpHop: { hip: [-10, -86], ln: -14, hd: 6, hF: [32, -2], hB: [-20, 18], fF: [26, -16], fB: [-22, -24] },
    cpAirDash: { hip: [0, -88], ln: 30, hd: -12, hF: [-24, 22], hB: [-40, 12], fF: [22, -34], fB: [-44, -20] },
    cpWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 6], hB: [-36, -30], fF: [12, -34], fB: [-34, -8] },
    cpWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-30, 20], hB: [-46, 6], fF: [16, -44], fB: [-44, -10] },
    // bananeira: parada de mão, corpo reto, pernas abertas (usada com rot 180)
    cpBananeira: { hip: [0, -96], ln: 0, hd: 0, hF: [10, -40], hB: [-10, -40], fF: [30, -14], fB: [-30, -14] },
    // ao pé do berimbau: agachado, uma mão no chão, cabeça baixa (entrada e vitória)
    cpBerimbau: { hip: [-6, -44], ln: 30, hd: 20, hF: [40, 46], hB: [-14, 48], fF: [44, 0], fB: [-36, 0] },
    // ---- golpes de base (os demais ficam nos arquivos de golpes) ----
    // ginga cruzada: a palma da mão da frente sai curta do balanço da ginga
    cpPalmW: { hip: [-12, -72], ln: -4, hd: 0, hF: [2, 10], hB: [-8, 20], fF: [40, 0], fB: [-48, 0] },
    cpPalm: { hip: [14, -70], ln: 16, hd: -2, hF: [68, -8], hB: [-20, 26], fF: [58, 0], fB: [-42, 0] },
    // galopante: a mão de trás vem de fora, aberta, na orelha
    cpSlapW: { hip: [-6, -72], ln: 6, hd: 0, hF: [26, 8], hB: [-32, -12], fF: [42, 0], fB: [-46, 0] },
    cpSlap: { hip: [12, -70], ln: 18, hd: -4, hF: [18, 16], hB: [62, -16], fF: [56, 0], fB: [-40, 0] },
    // cabeçada: o tronco inteiro mergulha com a testa
    cpHeadW: { hip: [-8, -74], ln: -10, hd: -14, hF: [16, 12], hB: [-14, 20], fF: [38, 0], fB: [-46, 0] },
    cpHead: { hip: [22, -66], ln: 44, hd: 12, hF: [-6, 40], hB: [-16, 42], fF: [62, 0], fB: [-40, 0] },
    // meia-lua de compasso: as mãos vão ao chão, o corpo vira (turn) e a perna de trás varre na altura da cabeça
    cpCompassW: { hip: [-12, -60], ln: 40, hd: 6, hF: [34, 48], hB: [18, 52], fF: [34, 0], fB: [-46, 0] },
    cpCompassDown: { hip: [-14, -52], ln: 58, hd: 10, hF: [26, 62], hB: [12, 64], fF: [38, 0], fB: [-44, 0] },
    cpCompass: { hip: [-10, -58], ln: 62, hd: 14, hF: [24, 60], hB: [10, 62], fF: [36, 0], fB: [-98, -76] },
    cpCompassEnd: { hip: [-8, -66], ln: 36, hd: 4, hF: [30, 40], hB: [10, 44], fF: [36, 0], fB: [-62, -8] },
    // bênção: chute frontal empurrando com a sola
    cpBencaoW: { hip: [-6, -80], ln: -6, hd: 2, hF: [22, 16], hB: [-14, 24], fF: [30, -48], fB: [-10, 0] },
    cpBencao: { hip: [6, -82], ln: -22, hd: 10, hF: [8, 22], hB: [-24, 18], fF: [98, -54], fB: [-12, 0] },
    // armada: giro do corpo inteiro e a perna de trás sobe por fora (turn 1 = de costas: fB negativo vira à frente)
    cpArmadaW: { hip: [-6, -78], ln: 8, hd: -4, hF: [30, 0], hB: [-10, 20], fF: [40, 0], fB: [-40, 0] },
    cpArmadaMid: { hip: [0, -84], ln: -6, hd: -8, hF: [20, -16], hB: [-24, 10], fF: [26, 0], fB: [-20, -30] },
    cpArmada: { hip: [-4, -86], ln: -24, hd: -10, hF: [-12, 14], hB: [-30, 2], fF: [20, 0], fB: [-88, -96] },
    // martelo: chute semicircular com a perna da frente
    cpMarteloW: { hip: [-8, -82], ln: -4, hd: 2, hF: [26, 10], hB: [-14, 22], fF: [30, -50], fB: [-12, 0] },
    cpMartelo: { hip: [-2, -84], ln: -22, hd: 8, hF: [14, 18], hB: [-22, 22], fF: [94, -92], fB: [-12, 0] },
    // rasteira: agachado, uma mão no chão, a perna da frente varre rente ao chão
    cpRasteiraW: { hip: [-6, -50], ln: 30, hd: 0, hF: [30, 36], hB: [-10, 40], fF: [40, 0], fB: [-40, 0] },
    cpRasteira: { hip: [-2, -36], ln: 46, hd: -8, hF: [40, 44], hB: [-20, 52], fF: [86, -6], fB: [-30, 0] },
    // queixada: o corpo se esquiva para trás e a perna da frente vem de fora para dentro, alta
    cpQueixadaW: { hip: [-14, -74], ln: -10, hd: 4, hF: [10, 6], hB: [-26, 10], fF: [34, 0], fB: [-48, 0] },
    cpQueixada: { hip: [2, -84], ln: -18, hd: 6, hF: [-10, 18], hB: [-30, 14], fF: [96, -110], fB: [-14, 0] },
  },
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'cpCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'cpCrouch'], [4, 'cpRise', 'o'], [20, 'cpFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'cpCrouch'], [4, { p: 'cpRise', ln: -14 }, 'o'], [20, 'cpFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'cpFall'], [14, { p: 'cpFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    // macaco: mortal para trás com as mãos passando por cima da cabeça
    jump2: { k: [[0, { p: 'cpMacaco', rot: 0, gh: 0.5 }], [4, { p: 'cpMacaco', rot: -110 }, 'i2'], [12, { p: 'cpMacaco', rot: -330 }, 'o2'], [19, { p: 'cpFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'cpMacaco', rot: 0, gh: 0.5 }], [4, { p: 'cpMacaco', rot: -100, ln: -30 }, 'i2'], [12, { p: 'cpMacaco', rot: -320 }, 'o2'], [19, { p: 'cpFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'cpLand', sq: 0.9 }], [4, { p: 'cpLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    // aú para a frente: estrela girando por cima das mãos
    dash: { k: [[0, 'ready'], [3, { p: 'cpAuW', gh: 0.6 }, 'o'], [6, { p: 'cpAu', rot: 100, gh: 1 }, 'o'], [10, { p: 'cpAu', rot: 270, gh: 0.9 }, 'l'], [14, { p: 'cpLand', rot: 360, gh: 0.4 }, 'o'], [20, { p: 'ready', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    // aú para trás
    backdash: { k: [[0, 'ready'], [3, { p: 'cpAu', rot: -70, gh: 0.8 }, 'o'], [9, { p: 'cpAu', rot: -250, gh: 0.9 }, 'l'], [14, { p: 'cpLand', rot: -360, gh: 0.3 }, 'o'], [20, { p: 'ready', rot: -360, gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'cpAirDash', gh: 1 }], [3, { p: 'cpAirDash', gh: 1 }, 'o'], [11, { p: 'cpAirDash', gh: 0.6 }], [16, { p: 'cpFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'cpWall', sq: 0.94 }], [4, { p: 'cpWall', sq: 1 }, 'o'], [30, { p: 'cpWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'cpWall'], [2, 'cpWallKick', 'snap'], [7, { p: 'cpMacaco', rot: -130 }, 'o'], [14, { p: 'cpMacaco', rot: -320 }], [20, { p: 'cpFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 24], hB: [-20, 30] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: agachado ao pé do berimbau, bate palma, levanta num aú e cai na ginga
    intro: {
      k: [
        [0, { p: 'cpBerimbau', hd: 26 }], [24, { p: 'cpBerimbau', hd: 18, hF: [36, 40] }, 'sine'], [34, { p: 'cpBerimbau', hF: [22, -10], hB: [18, -8], hd: -4 }, 'o'],
        [40, { p: 'cpBerimbau', hF: [26, -8], hB: [22, -6] }], [50, { p: 'cpAuW', gh: 0.4 }, 'o'], [56, { p: 'cpAu', rot: 110, gh: 1 }, 'o'],
        [66, { p: 'cpAu', rot: 290, gh: 0.9 }, 'l'], [72, { p: 'cpLand', rot: 360, gh: 0.3 }, 'o'], [84, { p: 'ready', rot: 360, hip: [-14, -72], gh: 0 }, 'sine'],
        [96, { p: 'ready', rot: 360, hip: [6, -72], hF: [-4, 22], hB: [24, -8] }, 'sine'], [108, { p: 'ready', rot: 360 }, 'sine'],
      ],
      blend: 2,
    },
    // vitória: bananeira (parada de mão) segurada, pernas abrindo, e volta para a ginga de braços abertos
    victory: {
      k: [
        [0, 'ready'], [8, { p: 'cpAuW', gh: 0.4 }, 'o'], [16, { p: 'cpBananeira', rot: 180, gh: 0.8 }, 'o'], [30, { p: 'cpBananeira', rot: 180, fF: [46, -26], fB: [-46, -26], gh: 0 }, 'sine'],
        [44, { p: 'cpBananeira', rot: 180, fF: [12, -12], fB: [-12, -12] }, 'sine'], [58, { p: 'cpBananeira', rot: 180, fF: [46, -26], fB: [-46, -26] }, 'sine'],
        [72, { p: 'cpAu', rot: 300, gh: 0.6 }, 'o'], [80, { p: 'cpLand', rot: 360, gh: 0 }, 'o'], [92, { p: 'ready', rot: 360, hF: [44, -40], hB: [-40, -36], hd: -10 }, 'sine'], [120, { p: 'ready', rot: 360, hF: [46, -42], hB: [-42, -38], hd: -12 }],
      ],
      blend: 3,
    },
  },
};

// ginga: o peso troca de perna, o quadril balança de lado, o tronco inclina e os braços cruzam na frente
// do rosto (a mão da frente sobe enquanto a de trás desce, e vice-versa)
const CP_GINGA_W = TAU / 1.25;
CHAR_DEFS.capoeira.look.idleFn = (out, t) => {
  const s = Math.sin(t * CP_GINGA_W), c = Math.cos(t * CP_GINGA_W);
  out[PX['hip.0']] += s * 11;
  out[PX['hip.1']] += -Math.abs(c) * 3 + 2;
  out[PX.ln] += s * 7;
  out[PX.hd] -= s * 4;
  out[PX['hF.0']] += c * 9 - s * 5;
  out[PX['hF.1']] += -s * 12;
  out[PX['hB.0']] += c * 8 + s * 6;
  out[PX['hB.1']] += s * 11;
};
// andando: a ginga continua (o tronco balança e os braços cruzam)
CHAR_DEFS.capoeira.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 1.5), c = Math.cos(ph * TAU * 1.5);
      out[PX.ln] += s * 5 * dir;
      out[PX['hF.0']] += c * 7; out[PX['hF.1']] += -s * 9;
      out[PX['hB.0']] += c * 6; out[PX['hB.1']] += s * 8;
      out[PX.hd] -= s * 3;
    },
  },
};
