// Senhor do Sono — golpes por direção, o portão do Sonhar e o combo fluido neutro. Deriva sem mover os pés, a pálpebra erguida, o
// grão no tornozelo, o recuo em névoa; o varrer da capa; chutes longos de sonâmbulo. ↓ + pesado é o Portão do Sonhar: em quem
// está Pesado ou adormecido, o palco vira areia e céu. O combo fluido neutro é Mãos de Areia: cada dedo levanta uma mão do chão,
// elas seguram o oponente e ele fecha o punho no ar.
'use strict';

Object.assign(CHAR_DEFS.dream.poses, snoPoses({
  // deriva: desliza sem dar um passo, o dedo à frente
  snoDriftW: { hip: [-8, -88], ln: -4, hd: 8, hF: [14, 10], hB: [-16, 26], fF: [20, 0], fB: [-26, 0] },
  snoDrift: { hip: [20, -84], ln: 18, hd: 0, hF: [60, -14], hB: [-22, 22], fF: [50, 0], fB: [-28, -6], pl: 52, pa: -4, aux: 3, glow: 0.8 },
  // pálpebra: as costas da mão por baixo do queixo
  snoEyelidW: { hip: [-2, -68], ln: 18, hd: 6, hF: [26, 34], hB: [10, 24], fF: [32, 0], fB: [-32, 0] },
  snoEyelid: { hip: [8, -88], ln: 0, hd: -14, hF: [52, -30], hB: [2, 14], fF: [36, 0], fB: [-26, 0], pl: 30, pa: -66, aux: 1, glow: 0.8 },
  snoEyelidTop: { hip: [8, -94], ln: -8, hd: -18, hF: [32, -54], hB: [2, 18], fF: [34, 0], fB: [-24, 0], pl: 40, pa: -80, aux: 1, glow: 0.3 },
  // grão no tornozelo: abaixa inteiro, o dedo risca rente ao chão
  snoAnkleW: { hip: [-8, -66], ln: 22, hd: 4, hF: [10, 30], hB: [8, 28], fF: [32, 0], fB: [-40, 0] },
  snoAnkle: { hip: [12, -52], ln: 34, hd: -6, hF: [60, 30], hB: [-10, 36], fF: [54, 0], fB: [-46, 0], pl: 34, pa: 22, aux: 3, glow: 0.7 },
  // recuo em névoa: um tapa de manga e o corpo vai para trás sem pressa
  snoMistW: { hip: [-2, -88], ln: 2, hd: 6, hF: [18, -18], hB: [-8, 28], fF: [30, 0], fB: [-30, 0] },
  snoMist: { hip: [-4, -86], ln: 12, hd: 0, hF: [60, -14], hB: [-12, 30], fF: [30, 0], fB: [-40, 0], pl: 28, pa: -4, aux: 1, glow: 0.8 },
  snoMistHop: { hip: [-22, -90], ln: -12, hd: 8, hF: [30, 14], hB: [-14, 26], fF: [16, -12], fB: [-36, -8] },
  // varrer da capa: gira, a capa abre e a mão vem junto
  snoCapeW: { hip: [-12, -86], ln: -8, hd: 4, hF: [-16, 8], hB: [16, 14], fF: [28, 0], fB: [-44, 0], glow: 0.4 },
  snoCapeBack: { hip: [2, -84], ln: 6, hd: 0, hF: [-52, -8], hB: [10, 20], fF: [36, 0], fB: [-40, 0], glow: 0.6 },
  snoCapeHit: { hip: [14, -80], ln: 16, hd: -4, hF: [60, -18], hB: [-14, 26], fF: [52, 0], fB: [-42, 0], pl: 62, pa: -8, aux: 5, glow: 1 },
  // portão do Sonhar: ajoelha sem pressa, a mão aberta afunda no chão e o mundo vai junto
  snoGateW: { hip: [-2, -92], ln: -4, hd: -6, hF: [18, -40], hB: [-12, 36], fF: [20, 0], fB: [-22, 0], pl: 26, pa: -70, aux: 1, glow: 0.7 },
  snoGate: { hip: [10, -44], ln: 44, hd: 12, hF: [44, 50], hB: [-14, 40], fF: [38, 0], fB: [-40, 0], pl: 40, pa: 40, aux: 5, glow: 1 },
  snoGateRise: { hip: [4, -74], ln: 12, hd: 2, hF: [34, 30], hB: [-10, 40], fF: [30, 0], fB: [-28, 0], glow: 0.4 },
  // chutes
  snoChamber: { hip: [-4, -92], ln: -6, hd: 2, hF: [26, 16], hB: [-12, 30], fF: [28, -50], fB: [-10, 0] },
  snoCrane: { hip: [-6, -90], ln: -6, hd: 2, hF: [18, 28], hB: [-14, 30], fF: [24, -44], fB: [-14, 0] },
  snoSide: { hip: [10, -92], ln: -32, hd: 14, hF: [-8, 28], hB: [-24, 18], fF: [100, -74], fB: [-16, -6] },
  snoRiseKickW: { hip: [-2, -72], ln: 14, hd: 2, hF: [26, 28], hB: [-6, 34], fF: [34, 0], fB: [-34, 0] },
  snoMoonKick: { hip: [6, -94], ln: -26, hd: -10, hF: [12, 24], hB: [-16, 22], fF: [86, -88], fB: [-10, -10] },
  snoMoonTop: { hip: [6, -94], ln: -26, hd: -10, hF: [12, 24], hB: [-16, 22], fF: [40, -158], fB: [-10, -10] },
  snoMule: { hip: [6, -90], ln: 26, hd: 10, hF: [14, 30], hB: [-8, 34], fF: [24, 0], fB: [-100, -80] },
  // ---- mãos de areia: cada dedo levanta uma mão do chão, a palma as segura e o punho as fecha ----
  snoFingerA: { hip: [6, -88], ln: 8, hd: 2, hF: [60, -22], hB: [-12, 24], fF: [38, 0], fB: [-30, 0], pl: 60, pa: 34, aux: 2, glow: 0.7 },
  snoFingerB: { hip: [12, -86], ln: 12, hd: 4, hF: [62, 2], hB: [-12, 26], fF: [44, 0], fB: [-30, 0], pl: 60, pa: 26, aux: 2, glow: 0.9 },
  snoPalmHold: { hip: [8, -88], ln: 4, hd: -2, hF: [58, -30], hB: [18, -8], fF: [40, 0], fB: [-32, 0], pl: 54, pa: -14, aux: 2, glow: 1 },
  snoFistUp: { hip: [-12, -90], ln: -8, hd: 4, hF: [14, -44], hB: [24, -12], fF: [32, 0], fB: [-44, 0], glow: 1 },
  snoFistDown: { hip: [26, -76], ln: 26, hd: -6, hF: [62, -4], hB: [-20, 24], fF: [70, 0], fB: [-46, 0], pl: 66, pa: 2, aux: 2, glow: 1 },
}));

Object.assign(MOVES.dream, {
  LF: {
    name: 'Deriva', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'snoDriftW', 'o'], [6, { p: 'snoDrift', gh: 0.8 }, 'snap'], [9, { p: 'snoDrift', gh: 0.3 }], [15, { p: 'snoDrift', hip: [12, -86], hF: [50, 6], pl: 20, gh: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 560], [8, 200], [11, 0]],
    hits: [{ f: 6, n: 3, seg: SNO_SAND, pad: 13, dmg: 36, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoFlick', sleep: 3 }],
    ev: [[3, 'snoSandDrag']],
  },
  LU: {
    name: 'Pálpebra Erguida', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'snoEyelidW', 'o'], [6, { p: 'snoEyelid', gh: 0.7 }, 'snap'], [9, { p: 'snoEyelidTop', gh: 0.6 }], [14, { p: 'snoEyelidTop', gh: 0 }], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 4, seg: SNO_SAND, pad: 17, dmg: 36, stun: 22, bstun: 11, kb: [60, -560], akb: [60, -640], stop: 4, h: 'high', fx: 'snoGrit', sfx: 'snoFlick', sleep: 3 }],
  },
  LD: {
    name: 'Grão no Tornozelo', s: 6, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'snoAnkleW', 'o'], [6, { p: 'snoAnkle', gh: 0.7 }, 'snap'], [9, 'snoAnkle'], [15, 'snoAnkleW', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SNO_SAND, pad: 16, dmg: 34, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'snoGrit', sfx: 'snoFlick', sleep: 3 }],
    ev: [[6, 'snoSandDrag']],
  },
  // um tapa de manga e só depois o corpo recua, sem pressa, deixando areia no ar
  LB: {
    name: 'Recuo em Névoa', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [2, 'snoMistW', 'o'], [5, { p: 'snoMist', gh: 0.8 }, 'snap'], [9, { p: 'snoMist', gh: 0.3 }], [14, { p: 'snoMistHop', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [5, 120], [6, -80], [9, -420], [14, -120], [17, 0]],
    hits: [{ f: 5, n: 4, seg: SNO_SAND, pad: 18, dmg: 32, stun: 18, bstun: 12, kb: [270, 0], stop: 4, h: 'high', fx: 'snoGrit', sfx: 'snoSleeve', sleep: 4 }],
    ev: [[9, 'snoMistFx']],
  },
  // o portão do Sonhar: em quem está Pesado ou adormecido, o palco vira areia e céu. Se não, é só uma varrida baixa
  HD: {
    name: 'Portão do Sonhar', s: 16, a: 4, r: 22,
    desc: 'Em quem está Pesado ou dormindo abre O Sonhar: gravidade menor, especiais pesadelo e seu dano vai para a reserva, paga ao acordar. Se te acertarem antes, o sonho quebra e só metade é paga. Fora disso, varre embaixo.',
    anim: [[0, 'ready'], [7, { p: 'snoGateW', gh: 0.2 }, 'sine'], [13, { p: 'snoGateW', hip: [-2, -96], glow: 1 }], [16, { p: 'snoGate', gh: 1 }, 'snap'], [20, { p: 'snoGate', gh: 0.3 }], [30, { p: 'snoGate', hip: [8, -50] }], [38, 'snoGateRise', 'o'], [42, 'ready', 'sine']],
    hits: [{ f: 16, n: 4, box: [0, -96, 160, 96], dmg: 74, stun: 24, bstun: 14, kb: [240, -300], kd: true, stop: 8, h: 'low', fx: 'snoBurst', sfx: 'snoSlam', big: 1, g: 30, chip: 3, sleep: 7 }],
    ev: [[7, 'snoPouchDip'], [16, 'snoGateFx']],
    script(M, F, O, f) { if (f === 15) snoRealmEnter(M, F, O); },
    cancel: ['S', 'X'], cw: [16, 34],
  },
  // varrer da capa: gira, a capa abre e a onda de areia joga na parede
  HB: {
    name: 'Varrer da Capa', s: 15, a: 5, r: 18,
    anim: [
      [0, 'ready'], [6, { p: 'snoCapeW', turn: 0, gh: 0.2 }, 'sine'], [10, { p: 'snoCapeBack', turn: 0.6, gh: 0.4 }, 'i2'], [13, { p: 'snoCapeHit', turn: 1.3, gh: 0.8 }],
      [15, { p: 'snoCapeHit', turn: 2, gh: 1 }, 'o'], [20, { p: 'snoCapeHit', turn: 2, gh: 0.4 }], [38, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 160], [17, 80], [21, 0]],
    hits: [{ f: 15, n: 5, seg: SNO_SAND, pad: 22, dmg: 88, stun: 26, bstun: 16, kb: [740, -260], wb: true, stop: 9, h: 'mid', fx: 'snoBurst', sfx: 'snoSweep', big: 1, chip: 3, sleep: 6 }],
    ev: [[10, 'snoCapeSnap'], [15, 'snoWaveFx']],
  },
  KF: {
    name: 'Empurrão sem Pressa', s: 7, a: 6, r: 17,
    anim: [[0, 'ready'], [3, 'snoCrane', 'o'], [7, { p: 'snoSide', gh: 0.8 }, 'snap'], [13, { p: 'snoSide', gh: 0.3 }], [21, { p: 'snoCrane', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 100], [6, 380], [12, 160], [16, 0]],
    hits: [{ f: 7, n: 6, seg: SNO_LEG_HIP, pad: 19, dmg: 58, stun: 24, bstun: 14, kb: [550, 0], stop: 6, h: 'mid', fx: 'snoThud', sfx: 'snoKick', big: 1, sleep: 3 }],
    ev: [[7, 'snoCapeSnap']],
  },
  KU: {
    name: 'Chute à Lua', s: 8, a: 5, r: 22, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'snoRiseKickW', 'o'], [8, { p: 'snoMoonKick', gh: 0.8 }, 'snap'], [12, { p: 'snoMoonTop', gh: 0.4 }], [20, { p: 'snoHang', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -700, 60]],
    hits: [{ f: 8, n: 5, seg: SNO_LEG, pad: 21, dmg: 54, stun: 30, kb: [70, -1120], akb: [70, -1060], stop: 6, h: 'mid', fx: 'snoThud', sfx: 'snoKick', big: 1, sleep: 3 }],
    jc: true, cw: [8, 26],
  },
  KB: {
    name: 'Coice de Sonâmbulo', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, { p: 'snoChamber', turn: 0.5 }, 'i2'], [9, { p: 'snoMule', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'snoMule', turn: 1.15, gh: 0.3 }], [21, { p: 'ready', turn: 2, gh: 0 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: SNO_HEEL, pad: 19, dmg: 58, stun: 24, bstun: 15, kb: [550, 0], stop: 6, h: 'high', fx: 'snoThud', sfx: 'snoKick', big: 1, sleep: 3 }],
    ev: [[9, 'snoCapeSnap']],
  },
  // mãos de areia: dois dedos, duas mãos sobem do chão e seguram; a palma prende; o punho fecha tudo e arremessa
  LC: {
    name: 'Mãos de Areia', s: 3, a: 31, r: 22, multi: true,
    anim: [
      [0, 'snoWave'], [1, { p: 'snoFingerA', pl: 20 }, 'o'], [3, { p: 'snoFingerA', gh: 0.7 }, 'snap'], [7, { p: 'snoFingerA', hF: [52, -16] }],
      [10, { p: 'snoFingerB', gh: 0.7 }, 'snap'], [14, { p: 'snoFingerB', hF: [54, 8] }],
      [17, { p: 'snoPalmHold', gh: 0.7 }, 'snap'], [24, { p: 'snoPalmHold', hip: [4, -90] }],
      [28, { p: 'snoFistUp', gh: 0.3 }, 'sine'], [31, { p: 'snoFistUp', hip: [-16, -92] }], [33, { p: 'snoFistDown', gh: 1 }, 'snap'], [38, 'snoFistDown'], [45, { p: 'snoDrift', gh: 0.2 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 110], [4, 30], [8, 100], [11, 30], [15, 80], [18, 0], [31, 0], [32, 620], [36, 200], [38, 0]],
    hits: [
      { f: 3, n: 3, seg: SNO_SAND, pad: 20, dmg: 17, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 10, n: 3, seg: SNO_SAND, pad: 20, dmg: 17, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 17, n: 3, seg: SNO_SAND, pad: 20, dmg: 21, stun: 34, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoSandHit', sleep: 2 },
      { f: 33, n: 4, seg: SNO_SAND, pad: 24, dmg: 62, stun: 36, bstun: 16, kb: [840, -360], akb: [840, -380], wb: true, stop: 10, h: 'mid', fx: 'snoHuge', sfx: 'snoSlam', big: 2, sleep: 8 },
    ],
    ev: [[3, 'snoHandRiseA'], [10, 'snoHandRiseB'], [17, 'snoHandsHold'], [28, 'snoPouchDip'], [33, 'snoHandsCrush']],
    script(M, F, O, f) { snoGrip(M, F, O, f, 17, 27, { joint: 'sigil', dx: 10, k: 0.35, ground: true }); },
    cancel: ['X'], cw: [34, 50],
  },
});

// rotas novas da IA (as sequências entram sozinhas); o plano e o alcance continuam os da base
AI_PLUS.dream = {
  plan: 'zoner', range: 170, keep: 300, aiHook: snoAiHook,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF', 'HF', 'SN'], far: ['SN', 'SF', 'SD', 'SF'], mid: ['SN', 'HF', 'SF', 'SD'], approach: ['HF', 'LF'], antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'L2', 'LC'], ['L1', 'L2', 'L3', 'SN'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'SU'], ['K', 'KU', 'J', 'JL', 'JK'], ['LB', 'SF'], ['HB'], ['L1', 'K', 'H'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']],
  punish: [['L1', 'L2', 'LC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['H'], ['L1', 'L2', 'L3']],
};
