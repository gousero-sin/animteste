// Constantino — golpes por direção (leve e chute com → ↑ ↓ ←) e os aéreos para baixo. Briga de bar: costas da mão,
// palma no queixo, soco baixo, puxão pela gravata, joelhada, chute de tampa de lixeira, coice com o sobretudo.
'use strict';

Object.assign(TRQ_DEF.poses, trqPoses({
  // Passo e Tapa: um passo e as costas da mão (a do cigarro) na cara
  trqTapaW: { hip: [-10, -82], ln: 2, hd: 12, hF: [-18, -10], hB: [4, 50], fF: [24, -2], fB: [-26, 0], aux: 2, nk: 7, pl: 10, pa: -150 },
  trqTapa: { hip: [12, -78], ln: 18, hd: 8, hF: [56, -18], hB: [2, 46], fF: [44, 0], fB: [-28, 0], aux: 2, nk: 7, pl: 10, pa: 10 },
  trqTapaEnd: { hip: [8, -80], ln: 12, hd: 10, hF: [40, -10], hB: [2, 48], fF: [40, 0], fB: [-28, 0], aux: 2, nk: 7, pl: 10, pa: -20 },
  // Palma no Queixo: a mão de trás sai do bolso aberta e empurra o queixo para cima
  trqPalmaW: { hip: [-6, -72], ln: 16, hd: 14, hF: [18, -22], hB: [20, 26], fF: [26, 0], fB: [-26, 0], aux: 2, nk: 6, pl: 10, pa: -70 },
  trqPalma: { hip: [10, -86], ln: -6, hd: -10, hF: [14, -26], hB: [48, -40], fF: [26, 0], fB: [-24, 0], aux: 2, nk: 6, pl: 10, pa: -70 },
  // Soco Baixo de Briga: curva o corpo e o punho de trás vai na barriga
  trqBaixoW: { hip: [-8, -70], ln: 24, hd: 20, hF: [18, -10], hB: [-6, 30], fF: [24, 0], fB: [-26, 0], aux: 2, nk: 1, pl: 10, pa: -40 },
  trqBaixo: { hip: [6, -62], ln: 34, hd: 22, hF: [14, -4], hB: [56, 30], fF: [36, 0], fB: [-28, 0], aux: 2, nk: 1, pl: 10, pa: -30 },
  // Puxa pela Gravata: a mão de trás agarra a gravata do rival e puxa
  trqGravataW: { hip: [-8, -82], ln: 4, hd: 12, hF: [18, -22], hB: [20, 4], fF: [24, 0], fB: [-24, 0], aux: 2, nk: 6, pl: 10, pa: -70 },
  trqGravata: { hip: [10, -80], ln: 14, hd: 6, hF: [16, -20], hB: [58, -16], fF: [34, 0], fB: [-24, 0], aux: 2, nk: 1, pl: 10, pa: -70 },
  trqGravataPuxa: { hip: [-10, -82], ln: -8, hd: 6, hF: [16, -22], hB: [-4, -6], fF: [30, 0], fB: [-30, 0], aux: 2, nk: 1, pl: 10, pa: -70 },
  // Joelhada de Porta: agarra a gola do rival com as duas mãos e sobe o joelho
  trqJoelhoW: { hip: [-4, -84], ln: 6, hd: 12, hF: [40, -24], hB: [36, -18], fF: [24, -10], fB: [-22, 0], aux: 1, nk: 1 },
  trqJoelho: { hip: [6, -88], ln: 14, hd: 14, hF: [36, -8], hB: [30, -2], fF: [42, -64], fB: [-18, 0], aux: 1, nk: 1 },
  // Chute de Tampa: como quem chuta a tampa da lixeira, de baixo para cima
  trqTampaW: { hip: [-6, -84], ln: 4, hd: 10, hF: [18, -22], hB: [-14, 24], fF: [20, -24], fB: [-24, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqTampaK: { hip: [-6, -86], ln: -22, hd: 18, hF: [16, -24], hB: [-24, 12], fF: [70, -118], fB: [-20, 0], aux: 2, nk: 0, pl: 10, pa: -70 },
  // Coice de Sobretudo: meia volta e o calcanhar de trás, o sobretudo abrindo em leque
  trqCoiceW: { hip: [-4, -82], ln: 8, hd: 12, hF: [18, -22], hB: [10, 30], fF: [20, 0], fB: [-26, 0], aux: 2, nk: 7, pl: 10, pa: -70 },
  trqCoice: { hip: [6, -82], ln: 28, hd: 18, hF: [18, 20], hB: [10, 26], fF: [14, 0], fB: [-86, -50], aux: 2, nk: 7, pl: 10, pa: -40 },
  // Joelhada de Porta e o Chute de Tampa usam o chão; no ar ↓: o murro de cima, o mergulho e o pisão no capô
  trqMurroW: { hip: [0, -90], ln: -10, hd: 4, hF: [10, -50], hB: [-12, -10], fF: [16, -34], fB: [-12, -22], aux: 1, nk: 0 },
  trqMurro: { hip: [0, -88], ln: 22, hd: 18, hF: [22, 58], hB: [-10, 14], fF: [14, -36], fB: [-12, -22], aux: 1, nk: 0 },
  trqMergW: { hip: [0, -92], ln: -18, hd: 0, hF: [16, -54], hB: [-8, -50], fF: [16, -30], fB: [-14, -18], aux: 1, nk: 1 },
  trqMerg: { hip: [0, -88], ln: 40, hd: 24, hF: [40, 26], hB: [30, 30], fF: [12, -40], fB: [-18, -30], aux: 1, nk: 1, glow: 0.4 },
  trqCapoW: { hip: [0, -90], ln: 0, hd: 10, hF: [20, -20], hB: [-10, -24], fF: [18, -54], fB: [-12, -30], aux: 2, nk: 0, pl: 10, pa: -70 },
  trqCapo: { hip: [0, -88], ln: -10, hd: 16, hF: [18, -26], hB: [-14, -30], fF: [24, 6], fB: [-10, -40], aux: 2, nk: 0, pl: 10, pa: -70 },
}));

Object.assign(MOVES.constantino, {
  LF: {
    name: 'Passo e Tapa', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'trqTapaW', 'o'], [7, { p: 'trqTapa', gh: 0.4 }, 'snap'], [10, 'trqTapa'], [16, 'trqTapaEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [8, 120], [10, 0]],
    hits: [{ f: 7, n: 3, seg: TRQ_FIST_F, pad: 20, dmg: 36, stun: 20, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'trqSoco', sfx: 'trqTapa' }],
    ev: [[3, 'trqPassoFx'], [7, 'trqCinzaFx']],
    cancel: ['K', 'HF', 'HU', 'S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Palma no Queixo', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'trqPalmaW', 'o'], [6, { p: 'trqPalma', gh: 0.5 }, 'snap'], [10, 'trqPalma'], [16, 'trqJabEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 4, seg: TRQ_FIST_B, pad: 24, dmg: 34, stun: 30, bstun: 12, kb: [40, -600], akb: [40, -620], stop: 5, h: 'high', fx: 'trqSoco', sfx: 'trqTapa', jp: 0 }],
    ev: [[6, 'trqSobeFx']],
    jc: true, cancel: ['K', 'H', 'HU', 'S', 'X'], cw: [6, 20],
  },
  LD: {
    name: 'Soco Baixo de Briga', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'trqBaixoW', 'o'], [6, { p: 'trqBaixo', gh: 0.4 }, 'snap'], [9, 'trqBaixo'], [15, { p: 'trqBaixoW', hip: [0, -72] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: TRQ_FIST_B, pad: 18, dmg: 30, stun: 20, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'trqSoco', sfx: 'trqSoco' }],
    cancel: ['K', 'KD', 'HF', 'S', 'X'], cw: [6, 18],
  },
  LB: {
    name: 'Puxa pela Gravata', s: 8, a: 3, r: 15,
    anim: [[0, 'ready'], [4, { p: 'trqGravataW', gh: 0.2 }, 'o'], [8, { p: 'trqGravata', gh: 0.5 }, 'snap'], [11, 'trqGravata'], [16, 'trqGravataPuxa', 'snap'], [26, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [9, 0]],
    hits: [{ f: 8, n: 3, seg: TRQ_FIST_B, pad: 22, dmg: 32, stun: 22, bstun: 12, kb: [0, 0], pullTo: 70, stop: 6, h: 'mid', fx: 'trqSoco', sfx: 'trqPano' }],
    ev: [[16, 'trqPuxaFx']],
    cancel: ['K', 'HB', 'HF', 'S', 'X'], cw: [8, 20],
  },
  KF: {
    name: 'Joelhada de Porta', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'trqJoelhoW', 'o'], [8, { p: 'trqJoelho', gh: 0.5 }, 'snap'], [13, 'trqJoelho'], [20, 'trqKickEnd', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 420], [9, 120], [12, 0]],
    hits: [{ f: 8, n: 5, seg: ['hip', 'kF'], pad: 24, dmg: 54, stun: 20, bstun: 13, kb: [280, 0], stop: 6, h: 'mid', fx: 'trqSapato', sfx: 'trqJoelho', big: 1 }],
    ev: [[4, 'trqPassoFx'], [8, 'trqChuteFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [8, 22],
  },
  KU: {
    name: 'Chute de Tampa', s: 8, a: 5, r: 22,
    anim: [[0, 'ready'], [4, 'trqTampaW', 'o'], [8, { p: 'trqTampaK', gh: 0.5 }, 'snap'], [13, 'trqTampaK'], [22, 'trqKickEnd', 'o'], [35, 'ready', 'sine']],
    hits: [{ f: 8, n: 5, seg: TRQ_SHIN, pad: 22, dmg: 52, stun: 32, bstun: 13, kb: [60, -900], akb: [60, -900], stop: 6, h: 'high', fx: 'trqSapato', sfx: 'trqLata', big: 1, jp: 0 }],
    ev: [[8, 'trqChuteFx']],
    jc: true, cancel: ['H', 'HU', 'S', 'X'], cw: [8, 26],
  },
  KB: {
    name: 'Coice de Sobretudo', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [4, { p: 'trqCoiceW', turn: 0.5 }, 'o'], [9, { p: 'trqCoice', turn: 1, gh: 0.6 }, 'snap'], [14, { p: 'trqCoice', turn: 1 }], [21, { p: 'trqCoiceW', turn: 1.5 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [4, 160], [10, 0]],
    hits: [{ f: 9, n: 5, seg: TRQ_HEEL_HIP, pad: 22, dmg: 56, stun: 22, bstun: 14, kb: [320, 0], stop: 7, h: 'mid', fx: 'trqSapato', sfx: 'trqChute', big: 1 }],
    ev: [[4, 'trqGiroFx'], [9, 'trqChuteFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [9, 24],
  },
  // ---------- no ar, para baixo ----------
  JLD: {
    name: 'Murro de Cima', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'trqFall'], [3, 'trqMurroW', 'o'], [5, { p: 'trqMurro', gh: 0.5 }, 'snap'], [9, 'trqMurro'], [21, 'trqFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: TRQ_FIST_F, pad: 20, dmg: 32, stun: 18, kb: [160, -120], akb: [100, 600], stop: 4, h: 'high', fx: 'trqSoco', sfx: 'trqSoco' }],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  // o sobretudo todo vem junto: pano pesado fechando para baixo (nada de asa)
  JHD: {
    name: 'Mergulho de Sobretudo', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 9,
    anim: [[0, 'trqFall'], [4, { p: 'trqMergW', gh: 0.3 }, 'o'], [9, { p: 'trqMerg', gh: 1 }, 'snap'], [23, { p: 'trqMerg', gh: 0.6 }], [35, 'trqFall', 'sine']],
    impulse: [[9, 1300, 160]],
    hits: [{ f: 9, n: 14, seg: [TRQ_FIST_F, TRQ_FIST_B], pad: 26, dmg: 58, stun: 24, bstun: 13, kb: [200, -240], akb: [160, 700], gb: true, stop: 7, h: 'high', fx: 'trqSapato', sfx: 'trqOmbrada', big: 1 }],
    ev: [[4, 'trqArmaFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'trqPoeiraFx', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Salto no Capô', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, 'trqFall'], [3, 'trqCapoW', 'o'], [6, { p: 'trqCapo', gh: 0.8 }, 'snap'], [22, { p: 'trqCapo', gh: 0.5 }], [32, 'trqFall', 'sine']],
    impulse: [[6, 1400, 260]],
    hits: [{ f: 6, n: 16, seg: TRQ_SHIN, pad: 22, dmg: 46, stun: 22, bstun: 12, kb: [200, -200], akb: [160, 700], gb: true, stop: 6, h: 'high', fx: 'trqSapato', sfx: 'trqLata', big: 1 }],
    ev: [[6, 'trqChuteFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'trqPoeiraFx', o: {}, mv: 'JKD' }); },
  },
});
