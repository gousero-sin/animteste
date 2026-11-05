// Mestre da Ginga — especiais, golpes aéreos e supremo (com cinemática).
// Especiais: o aú batido (estrela avançando que termina num chute de cima, de ponta-cabeça), o
// parafuso (giro subindo com os dois chutes, anti-aéreo), a negativa rasteira (abaixa invulnerável e
// varre derrubando) e a vingativa (esquiva por trás e derrubada: termina do outro lado). No ar:
// ponteira, chapa, martelo voador, macaco (mortal para trás chutando), ponteira descendente, martelo
// de cima, chapa mergulhante e escorpião. Supremo: a Roda da Madrugada — o berimbau toca, uma roda de
// capoeiristas-fantasma se forma, e vem a sequência: rasteira, meia-lua de frente, armada, martelo
// voador, bananeira com chute duplo e a meia-lua de compasso final que arremessa.
'use strict';

Object.assign(CHAR_DEFS.capoeira.poses, {
  // ---- especiais ----
  // aú batido: de ponta-cabeça (rot 180), mãos no chão, a perna da frente desce chutando (valores pré-giro)
  cpBatido: { hip: [0, -84], ln: 0, hd: 0, hF: [20, -30], hB: [-20, -30], fF: [-72, -28], fB: [20, 2] },
  // parafuso: torce agachado, sobe girando (turn) e as pernas chicoteiam uma de cada vez
  cpParafusoW: { hip: [-6, -60], ln: 10, hd: -4, hF: [-20, 20], hB: [30, 0], fF: [36, 0], fB: [-36, 0] },
  cpParafuso: { hip: [0, -96], ln: -30, hd: -12, hF: [-10, -20], hB: [-24, -10], fF: [-10, -40], fB: [-90, -90] },
  cpParafusoMid: { hip: [0, -98], ln: -10, hd: -8, hF: [20, -30], hB: [-20, -20], fF: [40, -60], fB: [-30, -50] },
  cpParafuso2: { hip: [0, -100], ln: -28, hd: -10, hF: [-14, -16], hB: [-26, -8], fF: [92, -104], fB: [-10, -40] },
  // negativa: cai baixo com a perna da frente esticada no chão e a mão de trás apoiada; a rasteira de
  // compasso que sai dela varre com a perna de trás (turn 1)
  cpNegativa: { hip: [-10, -34], ln: 34, hd: 0, hF: [34, 30], hB: [-26, 40], fF: [78, 0], fB: [-20, 0] },
  cpNegSweep: { hip: [4, -38], ln: 54, hd: -10, hF: [26, 50], hB: [-26, 36], fF: [40, 0], fB: [-96, -12] },
  // vingativa: esquiva inclinando para trás e, do outro lado, a perna entra atrás da perna dele e o braço empurra
  cpDodge: { hip: [-18, -74], ln: -20, hd: 6, hF: [16, 4], hB: [-30, 10], fF: [30, 0], fB: [-50, 0] },
  cpVingativa: { hip: [12, -70], ln: 20, hd: 0, hF: [56, 10], hB: [-20, 26], fF: [80, 0], fB: [-30, 0] },
  // ---- no ar ----
  cpAirPonteiraW: { hip: [0, -90], ln: 6, hd: 0, hF: [24, 8], hB: [-16, 16], fF: [22, -46], fB: [-8, -26] },
  cpAirPonteira: { hip: [0, -88], ln: -8, hd: 4, hF: [18, 12], hB: [-20, 14], fF: [88, -70], fB: [-10, -30] },
  cpAirChapaW: { hip: [0, -88], ln: -6, hd: 4, hF: [10, 16], hB: [-20, 10], fF: [30, -56], fB: [-10, -30] },
  cpAirChapa: { hip: [0, -88], ln: -26, hd: 12, hF: [-6, 20], hB: [-26, 8], fF: [100, -52], fB: [-12, -34] },
  cpAirMarteloW: { hip: [0, -88], ln: 10, hd: 0, hF: [22, 10], hB: [-20, 14], fF: [20, -56], fB: [-6, -26] },
  cpAirMartelo: { hip: [0, -90], ln: -24, hd: 8, hF: [10, 18], hB: [-24, 16], fF: [94, -110], fB: [-10, -30] },
  // macaco chutando: a perna da frente sai esticada à frente e sobe com o giro para trás (rot negativo)
  cpMacacoKick: { hip: [0, -88], ln: -30, hd: -14, hF: [-16, -50], hB: [-20, -48], fF: [84, -104], fB: [60, -58] },
  cpAirDownW: { hip: [0, -90], ln: 10, hd: 6, hF: [24, 0], hB: [-16, 10], fF: [16, -50], fB: [-10, -26] },
  cpAirDown: { hip: [0, -88], ln: 14, hd: 12, hF: [26, 10], hB: [-14, 20], fF: [70, 6], fB: [-10, -34] },
  cpAxeUp: { hip: [0, -92], ln: -14, hd: -8, hF: [22, -34], hB: [-14, -26], fF: [40, -170], fB: [-12, -28] },
  cpAxeDown: { hip: [0, -96], ln: 14, hd: 12, hF: [20, 10], hB: [-16, 20], fF: [78, -20], fB: [-14, -38] },
  cpDiveChapa: { hip: [0, -88], ln: -34, hd: 14, hF: [-10, -30], hB: [-28, -14], fF: [64, 10], fB: [-20, -40] },
  // escorpião: o tronco dobra para a frente e o calcanhar de trás passa por cima da cabeça
  cpEscorpiaoW: { hip: [0, -92], ln: 16, hd: 0, hF: [26, 10], hB: [-10, 20], fF: [14, -40], fB: [-30, -70] },
  cpEscorpiao: { hip: [0, -92], ln: 44, hd: 14, hF: [30, 26], hB: [10, 32], fF: [-16, -56], fB: [-6, -168] },
  // ---- supremo e cinemática ----
  // chamada: braços abertos, convidando para a roda
  cpChamada: { hip: [-4, -74], ln: 4, hd: -6, hF: [46, -28], hB: [-44, -24], fF: [44, 0], fB: [-44, 0] },
  // meia-lua de frente: a perna da frente sobe esticada por dentro
  cpMeiaLuaFrente: { hip: [2, -84], ln: -14, hd: -6, hF: [20, -10], hB: [-26, 10], fF: [60, -140], fB: [-12, 0] },
  // bananeira chutando: parada de mão (rot 180) com uma perna descendo à frente (valores pré-giro)
  cpBananeiraKick: { hip: [0, -96], ln: 0, hd: 0, hF: [10, -40], hB: [-10, -40], fF: [-64, -40], fB: [20, -10] },
});

const CP_AIR = 'cpFall';

Object.assign(MOVES.capoeira, {
  // aú batido: estrela avançando (invulnerável no giro) que termina de ponta-cabeça com um chute de cima
  SF: {
    name: 'Aú Batido', s: 12, a: 5, r: 23, special: true,
    anim: [
      [0, 'ready'], [4, { p: 'cpAuW', gh: 0.4 }, 'o'], [8, { p: 'cpAu', rot: 100, gh: 1 }, 'o'], [12, { p: 'cpBatido', rot: 180, gh: 1, glow: 0.7 }, 'snap'],
      [16, { p: 'cpBatido', rot: 180, fF: [-40, -60], gh: 0.6 }], [22, { p: 'cpAu', rot: 300, gh: 0.5, glow: 0 }, 'l'], [28, { p: 'cpLand', rot: 360, gh: 0 }, 'o'], [40, { p: 'ready', rot: 360 }, 'sine'],
    ],
    vel: [[0, 0], [3, 1100], [11, 700], [15, 0]],
    inv: [3, 9],
    hits: [{ f: 12, n: 5, seg: CP_LEGF, pad: 22, dmg: 70, stun: 28, bstun: 14, kb: [260, -640], stop: 7, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[4, 'cpSand'], [8, 'cpStar'], [12, 'cpArc']],
    cancel: ['X'], cw: [12, 26],
  },
  // parafuso: sobe girando e as duas pernas chicoteiam, uma de cada lado (anti-aéreo)
  SU: {
    name: 'Parafuso', s: 5, a: 12, r: 22, special: true, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'cpParafusoW'], [5, { p: 'cpParafuso', turn: 1, gh: 1, glow: 0.6 }, 'snap'], [8, { p: 'cpParafusoMid', turn: 1.5, gh: 0.8 }, 'l'],
      [11, { p: 'cpParafuso2', turn: 2, gh: 1, glow: 0.8 }, 'snap'], [16, { p: 'cpParafuso2', turn: 2.1, fF: [40, -150], gh: 0.5 }],
      [24, { p: CP_AIR, turn: 2, gh: 0, glow: 0 }, 'o'], [39, { p: CP_AIR, turn: 2 }],
    ],
    impulse: [[4, -1000, 140]],
    inv: [1, 5],
    hits: [
      { f: 5, n: 4, seg: CP_LEGB, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [60, -860], akb: [60, -900], stop: 4, h: 'mid', fx: 'ginga', sfx: 'K', jp: 0 },
      { f: 11, n: 6, seg: CP_LEGF, pad: 24, dmg: 44, stun: 34, bstun: 14, kb: [120, -1150], akb: [120, -1150], stop: 8, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 },
    ],
    ev: [[4, 'cpSpin'], [5, 'cpArcB'], [11, 'cpArc']],
    cancel: ['X'], cw: [11, 26],
  },
  // negativa rasteira: cai na negativa (invulnerável) e a perna de trás varre em compasso, derrubando
  SD: {
    name: 'Negativa Rasteira', s: 12, a: 5, r: 21, special: true,
    anim: [
      [0, 'ready'], [3, { p: 'cpNegativa', gh: 0.5 }, 'o'], [9, { p: 'cpNegativa', hip: [-14, -30], turn: 0.2 }], [12, { p: 'cpNegSweep', turn: 1, gh: 0.9, glow: 0.5 }, 'snap'],
      [17, { p: 'cpNegSweep', turn: 1, fB: [-70, -44], gh: 0.5 }], [24, { p: 'cpRasteiraW', turn: 1.6, gh: 0, glow: 0 }, 'o'], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, -90], [8, 0], [11, 200], [16, 0]],
    inv: [2, 11],
    hits: [{ f: 12, n: 5, seg: CP_LEGB, pad: 20, dmg: 62, stun: 24, bstun: 14, kb: [260, 0], kd: true, stop: 7, h: 'low', fx: 'rasteira', sfx: 'K', big: 1 }],
    ev: [[3, 'cpDodge'], [12, 'cpSweep']],
    cancel: ['X'], cw: [12, 26],
  },
  // vingativa: esquiva inclinando para trás, passa para as costas do oponente e derruba com a perna
  // atrás da dele e o braço no peito (termina do outro lado)
  SB: {
    name: 'Vingativa', s: 10, a: 4, r: 20, special: true,
    anim: [
      [0, 'ready'], [4, { p: 'cpDodge', gh: 0.6 }, 'o'], [8, { p: 'cpAuW', gh: 1 }, 'o'], [10, { p: 'cpVingativa', gh: 0.8 }, 'snap'],
      [14, { p: 'cpVingativa', hip: [20, -66], fF: [94, 0], hF: [64, 4], gh: 0.3 }], [20, { p: 'cpVingativa', hip: [4, -74], gh: 0 }, 'o'], [34, 'ready', 'sine'],
    ],
    inv: [2, 9],
    noPush: [8, 12],
    script(M, F, O, f) { if (f === 8) crossUp(M, F, O, 72, 'cpCross'); },
    hits: [{ f: 10, n: 4, seg: [CP_LEGF, CP_HAND], pad: 20, dmg: 58, stun: 26, bstun: 14, kb: [360, -260], kd: true, stop: 7, h: 'mid', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[3, 'cpDodge']],
    cancel: ['X'], cw: [10, 24],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Ponteira', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, CP_AIR], [3, 'cpAirPonteiraW', 'o'], [5, { p: 'cpAirPonteira', gh: 0.5 }, 'snap'], [9, 'cpAirPonteira'], [19, CP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CP_LEGF, pad: 17, dmg: 32, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 15],
  },
  JK: {
    name: 'Chapa', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, CP_AIR], [4, 'cpAirChapaW', 'o'], [6, { p: 'cpAirChapa', gh: 0.6 }, 'snap'], [12, 'cpAirChapa'], [24, CP_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: CP_LEGF, pad: 20, dmg: 46, stun: 20, kb: [330, -120], akb: [290, -340], stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // martelo voador: o chute semicircular no ar e a perna que desce como martelo, cravando
  JH: {
    name: 'Martelo Voador', s: 8, a: 9, r: 15, air: true, multi: true, landLag: 9,
    anim: [
      [0, CP_AIR], [5, { p: 'cpAirMarteloW', gh: 0.3 }, 'o'], [8, { p: 'cpAirMartelo', gh: 0.9 }, 'snap'], [12, { p: 'cpAirMartelo', fF: [72, -34], ln: -4, gh: 0.9 }, 'snap'],
      [17, { p: 'cpAirMartelo', fF: [50, -10], ln: 10, gh: 0.3 }], [32, { p: CP_AIR, gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 8, n: 3, seg: CP_LEGF, pad: 20, dmg: 28, stun: 20, kb: [200, -240], akb: [200, -300], stop: 4, h: 'high', fx: 'ginga', sfx: 'K' },
      { f: 12, n: 5, seg: CP_LEGF, pad: 22, dmg: 42, stun: 22, kb: [240, -200], akb: [160, 950], gb: true, stop: 8, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 },
    ],
    ev: [[8, 'cpArc']],
    cancel: ['JS', 'JSD'], cw: [12, 22],
  },
  // macaco: mortal para trás no ar com a perna esticada varrendo de baixo para cima
  JS: {
    name: 'Macaco', s: 6, a: 5, r: 23, air: true, special: true, landLag: 8,
    anim: [
      [0, CP_AIR], [3, { p: 'cpMacaco', rot: 0, gh: 0.4 }, 'o'], [6, { p: 'cpMacacoKick', rot: -60, gh: 1, glow: 0.6 }, 'snap'], [10, { p: 'cpMacacoKick', rot: -200, gh: 0.9 }, 'l'],
      [15, { p: 'cpMacaco', rot: -330, gh: 0.4, glow: 0 }], [22, { p: CP_AIR, rot: -360, gh: 0 }, 'sine'], [34, { p: CP_AIR, rot: -360 }],
    ],
    impulse: [[5, -640, -60]],
    hits: [{ f: 6, n: 5, seg: CP_FEET, pad: 22, dmg: 56, stun: 30, bstun: 14, kb: [160, -760], akb: [120, -880], stop: 7, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[5, 'cpSpin'], [6, 'cpArc']],
  },
  JLD: {
    name: 'Ponteira Descendente', s: 5, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, CP_AIR], [3, 'cpAirDownW', 'o'], [5, { p: 'cpAirDown', gh: 0.5 }, 'snap'], [9, 'cpAirDown'], [19, CP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CP_LEGF, pad: 17, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 360], stop: 4, h: 'high', fx: 'ginga', sfx: 'L' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 15],
  },
  // martelo de cima: a perna sobe esticada e desce como um machado enquanto ele mergulha
  JHD: {
    name: 'Martelo de Cima', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, CP_AIR], [6, { p: 'cpAxeUp', gh: 0.4 }, 'o'], [9, { p: 'cpAxeDown', gh: 1 }, 'snap'], [23, { p: 'cpAxeDown', gh: 0.5 }], [35, { p: CP_AIR, gh: 0 }, 'sine']],
    impulse: [[9, 1600, 120]],
    hits: [{ f: 9, n: 14, seg: CP_LEGF, pad: 22, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[9, 'cpArc']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cpStomp', o: {}, mv: 'JHD' }); },
  },
  // chapa mergulhante: mergulho em diagonal com a sola que quica no alvo e devolve ao ar
  JKD: {
    name: 'Chapa Mergulhante', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, CP_AIR], [4, { p: 'cpAirChapaW' }, 'o'], [6, { p: 'cpDiveChapa', gh: 0.7 }, 'snap'], [22, { p: 'cpDiveChapa', gh: 0.4 }], [32, CP_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: CP_LEGF, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'ginga', sfx: 'K' }],
  },
  // escorpião: o calcanhar passa por cima da cabeça e crava o oponente no chão (invulnerável ao armar)
  JSD: {
    name: 'Escorpião', s: 8, a: 14, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    anim: [[0, CP_AIR], [4, { p: 'cpEscorpiaoW', gh: 0.4 }, 'o'], [8, { p: 'cpEscorpiao', gh: 1, glow: 0.7 }, 'snap'], [22, { p: 'cpEscorpiao', fB: [40, -120], gh: 0.5 }], [34, { p: CP_AIR, gh: 0, glow: 0 }, 'sine']],
    impulse: [[8, 1500, 260]],
    inv: [2, 7],
    hits: [{ f: 8, n: 14, seg: CP_LEGB, pad: 24, dmg: 58, stun: 26, bstun: 16, kb: [200, -300], akb: [120, 1200], gb: true, stop: 8, h: 'high', fx: 'gingaBig', sfx: 'H', big: 1 }],
    ev: [[8, 'cpArcB']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cpStomp', o: {}, mv: 'JSD' }); },
  },

  // ---------- supremo ----------
  // a chamada: ginga de braços abertos enquanto o berimbau toca; então um aú longo e a meia-lua de compasso
  X: {
    name: 'Roda da Madrugada', super: true, special: true, freeze: 44,
    s: 50, a: 6, r: 34,
    anim: [
      [0, 'ready'], [8, { p: 'cpChamada', hip: [-12, -74] }, 'sine'], [16, { p: 'cpChamada', hip: [6, -74], hF: [40, -32], hB: [-48, -20] }, 'sine'],
      [24, { p: 'cpChamada', hip: [-12, -74] }, 'sine'], [32, { p: 'cpChamada', hip: [4, -74], glow: 0.5 }, 'sine'],
      [36, { p: 'cpAuW', gh: 0.5, glow: 0.8 }, 'o'], [40, { p: 'cpAu', rot: 110, gh: 1, glow: 1 }, 'o'], [45, { p: 'cpAu', rot: 300, gh: 1 }, 'l'],
      [47, { p: 'cpCompassDown', rot: 360, turn: 0.5, gh: 1 }, 'o'], [50, { p: 'cpCompass', rot: 360, turn: 1, gh: 1, glow: 1 }, 'snap'],
      [56, { p: 'cpCompass', rot: 360, turn: 1, fB: [-70, -130] }], [64, { p: 'cpCompassEnd', rot: 360, turn: 1.6, gh: 0.3 }, 'o'], [90, { p: 'ready', rot: 360, turn: 2, glow: 0, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [36, 0], [38, 1100], [48, 800], [52, 0]],
    // o aú procura o oponente (o tempo está parado): a meia-lua chega onde ele está, até ~330 de distância
    script(M, F, O, f) { if (f >= 37 && f <= 49) chaseTo(F, O, 70, 1500); },
    hits: [{ f: 50, n: 6, seg: CP_LEGB, pad: 30, dmg: 30, stun: 40, bstun: 26, kb: [120, -200], stop: 10, h: 'high', fx: 'gingaHuge', sfx: 'H', chip: 24, g: 60, big: 2, cine: 'rodaMadrugada' }],
    ev: [[6, 'cpX'], [36, 'cpSand'], [40, 'cpStar'], [50, 'cpArcB']],
  },
});

// ---------- cinemática do supremo ----------
Object.assign(GENERIC_ANIMS, {
  // derrubado pela rasteira: cai de costas e fica no chão
  cineSwept: { k: [[0, { p: 'hit', ln: -30, hd: -20 }], [6, { p: 'lie', sq: 0.9 }, 'o'], [10, 'lie', 'sine'], [40, { p: 'lie', hd: -10 }]], blend: 2 },
  // no ar, sem rumo, depois de um chute
  cineFloat: { k: [[0, { p: 'flyBack', ln: -40, hd: -30 }], [6, 'flyBack', 'o'], [30, { p: 'flyBack', rot: -30 }]], blend: 1 },
});

CHAR_DEFS.capoeira.anims['cine.rodaMadrugada'] = {
  k: [
    // a meia-lua que abriu a roda termina e vira rasteira
    [0, { p: 'cpCompass', turn: 1, glow: 1 }], [6, { p: 'cpCompassEnd', turn: 1.6 }, 'o'], [10, { p: 'cpRasteiraW', turn: 2 }, 'o'], [14, { p: 'cpRasteira', turn: 2, gh: 1 }, 'snap'], [20, 'cpRasteira'],
    // meia-lua de frente levanta o oponente do chão
    [26, { p: 'cpMarteloW', turn: 2 }, 'o'], [34, { p: 'cpMeiaLuaFrente', turn: 2, gh: 1, glow: 0.6 }, 'snap'], [40, { p: 'cpMeiaLuaFrente', fF: [20, -160] }],
    // armada
    [44, { p: 'cpArmadaW', turn: 2.15, glow: 0.4 }, 'o'], [48, { p: 'cpArmadaMid', turn: 2.6 }, 'i2'], [52, { p: 'cpArmada', turn: 3, gh: 1, glow: 0.8 }, 'snap'], [58, { p: 'cpArmada', turn: 3, fB: [-50, -150] }],
    [64, { p: 'cpArmadaW', turn: 4, fB: [-30, -30] }, 'o'],
    // martelo voador
    [68, { p: 'cpCrouch', turn: 4 }, 'o'], [70, { p: 'cpAirMarteloW', turn: 4 }, 'o'], [74, { p: 'cpAirMartelo', turn: 4, gh: 1, glow: 0.8 }, 'snap'], [80, { p: 'cpAirMartelo', fF: [70, -30] }], [86, { p: 'cpLand', turn: 4 }, 'o'],
    // bananeira com chute duplo
    [90, { p: 'cpAuW', glow: 0.6 }, 'o'], [96, { p: 'cpBananeira', rot: 180, gh: 0.6 }, 'o'], [100, { p: 'cpBananeiraKick', rot: 180, gh: 1, glow: 1 }, 'snap'],
    [106, { p: 'cpBananeira', rot: 180, gh: 0.4 }], [112, { p: 'cpBananeiraKick', rot: 180, fF: [20, -10], fB: [-64, -40], gh: 1, glow: 1 }, 'snap'],
    [118, { p: 'cpBananeira', rot: 180, fF: [40, -26], fB: [-40, -26] }], [124, { p: 'cpAu', rot: 300, gh: 0.5 }, 'o'], [128, { p: 'cpLand', rot: 360, gh: 0 }, 'o'],
    // chamada: a roda fecha, o berimbau chama
    [134, { p: 'cpChamada', rot: 360, hip: [-10, -74], glow: 0.3 }, 'sine'], [142, { p: 'cpChamada', rot: 360, hip: [6, -74], hF: [40, -32], hB: [-48, -20] }, 'sine'],
    // a meia-lua de compasso final
    [150, { p: 'cpCompassW', rot: 360, turn: 4.1, glow: 0.6 }, 'o'], [156, { p: 'cpCompassDown', rot: 360, turn: 4.55, glow: 1 }, 'i2'],
    [162, { p: 'cpCompass', rot: 360, turn: 5, gh: 1, glow: 1, fB: [-100, -90] }, 'snap'], [168, { p: 'cpCompass', turn: 5, fB: [-70, -134] }],
    [176, { p: 'cpCompassEnd', turn: 5.6, gh: 0.3, glow: 0.3 }, 'o'], [186, { p: 'cpBerimbau', turn: 6, glow: 0, gh: 0 }, 'o'], [196, { p: 'cpBerimbau', turn: 6, hd: 22 }],
  ],
  blend: 2,
};

CINE.rodaMadrugada = {
  len: 196, aAnim: 'cine.rodaMadrugada',
  vAnim: [[0, 'cineHit'], [8, 'cineSwept'], [30, 'cineHitLoop'], [34, 'airHit'], [52, 'cineSpin'], [74, 'airHit'], [100, 'cineFloat'], [112, 'cineFloat'], [124, 'cineFall'], [134, 'cineSwept'], [150, 'cineHitLoop'], [158, 'cineHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const ax = clamp(A.x, -lim + 180, lim - 180);
    const near = ax + f * 96, far = ax + f * 150, ban = ax + f * 72;
    return {
      // derrubado pela rasteira, levantado pela meia-lua de frente, jogado pela armada, martelado no ar,
      // chutado duas vezes de ponta-cabeça, cai, e a meia-lua final o arremessa
      v: [[0, D.x, D.y], [8, near + f * 10, -40, 'o'], [14, near + f * 20, -4, 'i2'], [30, near + f * 20, -4], [34, near + f * 10, -60, 'o'],
        [42, near + f * 8, -150, 'o'], [52, near + f * 10, -130, 'sine'], [56, far, -110, 'o'], [66, far + f * 10, -140, 'sine'],
        [74, far, -120, 'sine'], [80, far + f * 6, -150, 'o'], [92, ban, -120, 'sine'], [100, ban, -130, 'sine'], [106, ban, -190, 'o'],
        [112, ban, -150, 'sine'], [118, ban, -210, 'o'], [128, near, -10, 'i2'], [150, near, -10], [156, near, -70, 'o'], [162, near + f * 10, -90]],
      // o mestre fica plantado; salta para o martelo voador e recua um passo na chamada
      a: [[0, ax, 0], [64, ax, 0], [70, ax + f * 16, -110, 'o'], [80, ax + f * 16, -60, 'sine'], [86, ax, 0, 'i2'], [128, ax, 0],
        [134, ax - f * 20, 0, 'o'], [142, ax - f * 20, 0], [150, ax - f * 10, 0], [156, ax, 0, 'o'], [196, ax, 0]],
    };
  },
  events: [
    [2, 'cpRodaCall'], [14, 'dmg', { dmg: 16, fx: 'rasteira', sfx: 'K' }], [14, 'cpRasteiraX'],
    [34, 'dmg', { dmg: 24, fx: 'gingaBig', sfx: 'K', big: 1 }], [52, 'dmg', { dmg: 26, fx: 'gingaBig', sfx: 'H', big: 1 }],
    [74, 'dmg', { dmg: 30, fx: 'gingaBig', sfx: 'H', big: 1 }], [96, 'cpBananeiraX'],
    [100, 'dmg', { dmg: 26, fx: 'ginga', sfx: 'K' }], [112, 'dmg', { dmg: 28, fx: 'gingaBig', sfx: 'K', big: 1 }],
    [128, 'cpQuedaX'], [134, 'cpChamadaX'], [150, 'cpFinalCallX'],
  ],
  final: { f: 162, hit: { dmg: 96, stun: 44, kb: [600, -900], wb: true, stop: 18, h: 'mid', fx: 'gingaHuge', sfx: 'H', big: 2 } },
  cam: [[0, 'mid', 1.15], [8, 'victim', 1.25], [26, 'mid', 1.1], [64, 'mid', 1.0], [90, 'attacker', 1.15], [124, 'mid', 0.9], [134, 'mid', 0.95], [150, 'victim', 1.2], [166, 'mid', 0.9]],
};

// a IA usa o parafuso como anti-aéreo, a negativa e a vingativa para sair da pressão e o aú batido para chegar
Object.assign(AI_DATA.capoeira, {
  mid: ['SF'], antiAir: ['SU', 'HU', 'KU'], counter: 'SB',
  combos: AI_DATA.capoeira.combos.concat([['L1', 'L2', 'SU'], ['K', 'SF'], ['L1', 'L2', 'SF'], ['KD', 'SD'], ['L1', 'L2', 'HU', 'J', 'JK', 'JS']]),
  punish: AI_DATA.capoeira.punish.concat([['L1', 'L2', 'SF'], ['SB', 'L1', 'L2', 'L3']]),
});
