// Holy — os especiais. Em quase todos quem acerta é a RODA (as fatias e os números estão em src/moves/holy.js); aqui ficam
// os corpos, os avisos, a cinemática e a IA. Cada especial acorda uma roda: SN a pequena, SU a média, SD a grande, SF e SB a
// próxima que dorme, JS a média e JSD a grande.
'use strict';

const BH_X_LEN = 292, BH_X_FINAL = 230, BH_X_CY = -365;
// as três rodas atravessam o rival enquanto crescem: [quadro, dano]
const BH_X_CUTS = [[46, 22], [60, 24], [74, 26]];
const BH_X_OPEN = 104, BH_X_SEE = 134, BH_X_PULL = 158, BH_X_DARK = 196, BH_X_SHUT = 214;

Object.assign(BH_DEF.poses, bhPoses({
  bhCallW: { hip: [-8, -84], ln: -6, hd: 10, hF: [12, -26], hB: [18, 22], fF: [14, 0], fB: [-24, 0], aux: 3 },
  bhCall: { hip: [6, -84], ln: 8, hd: -6, hF: [58, -18], hB: [-34, 26], fF: [24, 0], fB: [-26, 0], aux: 3 },
  bhBeckon: { hip: [-2, -86], ln: -4, hd: 4, hF: [32, -34], hB: [-24, 36], fF: [16, 0], fB: [-22, 0], aux: 3 },
  bhCarW: { hip: [-12, -72], ln: 12, hd: 4, hF: [16, 4], hB: [12, 12], fF: [16, 0], fB: [-32, 0] },
  bhCar: { hip: [10, -88], ln: 34, hd: -18, hF: [52, -4], hB: [-46, 0], fF: [-18, -16], fB: [-42, -22] },
  bhPalmW: { hip: [-4, -78], ln: 6, hd: -2, hF: [16, -46], hB: [20, -34], fF: [18, 0], fB: [-24, 0] },
  bhPalm: { hip: [-2, -52], ln: 40, hd: -10, hF: [30, 50], hB: [12, 54], fF: [24, 0], fB: [-32, 0] },
  bhAscend: { hip: [0, -92], ln: -4, hd: -22, hF: [18, -58], hB: [-16, -56], fF: [4, -4], fB: [-7, -8] },
  bhShut: { hip: [-6, -76], ln: 14, hd: 22, hF: [18, 6], hB: [20, 14], fF: [12, 0], fB: [-18, 0] },
  bhOpen: { hip: [4, -86], ln: -10, hd: -16, hF: [54, -10], hB: [-50, -12], fF: [20, 0], fB: [-24, 0] },
  bhChoirW: { hip: [-2, -84], ln: 4, hd: 18, hF: [22, 6], hB: [18, 12], fF: [12, 0], fB: [-16, 0], aux: 3 },
  bhChoirUp: { hip: [0, -91], ln: -10, hd: -20, hF: [40, -44], hB: [-38, -44], fF: [9, 0], fB: [-11, 0] },
  bhChoirHit: { hip: [0, -84], ln: -4, hd: -12, hF: [62, 4], hB: [-60, 4], fF: [16, 0], fB: [-18, 0] },
  bhPullW: { hip: [6, -84], ln: 12, hd: -2, hF: [58, -6], hB: [30, 10], fF: [22, 0], fB: [-24, 0] },
  bhPull: { hip: [-16, -80], ln: -12, hd: 8, hF: [20, 12], hB: [-34, 18], fF: [20, 0], fB: [-32, 0] },
  bhThroneW: { hip: [0, -94], ln: -14, hd: -10, hF: [26, -56], hB: [-12, -58], fF: [10, -28], fB: [-10, -22], aux: 3 },
  bhThrone: { hip: [0, -92], ln: 20, hd: 12, hF: [48, 26], hB: [-30, 14], fF: [4, -18], fB: [-18, -26], aux: 3 },
  bhStar: { hip: [0, -92], ln: 8, hd: 16, hF: [24, 30], hB: [-20, 32], fF: [10, -4], fB: [6, -34] },
  bhXW: { hip: [-10, -80], ln: -10, hd: 14, hF: [20, 14], hB: [16, 20], fF: [16, 0], fB: [-28, 0] },
  bhX: { hip: [16, -80], ln: 24, hd: -14, hF: [62, -8], hB: [-44, 14], fF: [30, 0], fB: [-34, 0] },
  bhXFloat: { hip: [0, -92], ln: -8, hd: -18, hF: [50, -20], hB: [-48, -20], fF: [5, -4], fB: [-6, -8] },
  bhXPoint: { hip: [0, -92], ln: -2, hd: -24, hF: [26, -58], hB: [-44, 10], fF: [5, -4], fB: [-6, -8], aux: 3 },
  bhXShut: { hip: [0, -92], ln: 10, hd: 22, hF: [30, 24], hB: [26, 28], fF: [5, -4], fB: [-6, -8] },
}));

// a esfera de asas se abre: as três rodas estouram para fora
function bhBloomGo(M, F) {
  for (let i = 0; i < 3; i++) {
    const E = bhWheel(M, F, i);
    if (!E) continue;
    if (E.mode !== 'bloom') bhMode(M, F, i, 'bloom', { deg: F.bhW[i].to });
    E.go = E.mt + 2; E.n = 0; E.cd = 0;
  }
  const n = bhNext(F);
  bhWake(M, F, n, 0);
  const E = bhWheel(M, F, n); if (E) E.deg = 0;
}

Object.assign(MOVES.holy, {
  SN: {
    name: 'Roda dos Olhos', special: true, s: 14, a: 54, r: 6,
    desc: 'A roda pequena sai rolando em pé: vai para o fundo do palco, corta o rival longe, dá a volta e corta de novo perto dele. No meio do laço não há corte. Fica acordada na frente e atrás. Segure o botão com ela acordada para só mudar a inclinação.',
    anim: [[0, 'ready'], [7, 'bhCallW', 'o'], [11, { p: 'bhCall', gh: 0.3 }, 'snap'], [24, 'bhCall', 'sine'], [40, 'bhBeckon', 'sine'], [58, { p: 'bhBeckon', hF: [24, -14], hd: 8 }, 'o'], [74, 'ready', 'sine']],
    vel: [[0, 0]], wg: [[0, 'half'], [9, 'wide'], [40, 'half']], hits: [], ev: [[3, 'bhCallFx', { i: 0 }], [11, 'bhRollFx']], cancel: ['X'], cw: [24, 60],
    script(M, F, O, f) { if (f === 10) { bhWake(M, F, 0, 0); bhMode(M, F, 0, 'roll', { deg: 0 }); } },
  },
  SF: {
    name: 'Carro de Fogo', special: true, s: 10, a: 26, r: 20,
    desc: 'As três rodas fecham um giroscópio em volta dele e o carro avança cortando três vezes, com um corte final que empurra. Engole um projétil no caminho. Acorda a próxima roda que dorme, na diagonal.',
    anim: [[0, 'ready'], [6, 'bhCarW', 'o'], [10, { p: 'bhCar', gh: 0.6 }, 'snap'], [32, { p: 'bhCar', gh: 0.8, hip: [12, -90] }, 'sine'], [36, { p: 'bhOpen', gh: 0.6 }, 'snap'], [56, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [8, 0], [9, 560], [30, 520], [35, 240], [38, 0]], wg: [[0, 'cocoon'], [9, 'spear'], [34, 'wide'], [46, 'half']],
    hits: [{ f: 33, n: 3, box: [-30, -190, 176, 172], dmg: 34, stun: 27, bstun: 15, kb: [480, 0], akb: [420, -380], stop: 9, h: 'mid', fx: 'bhRim', sfx: 'bhRim', big: 1 }],
    ev: [[2, 'bhGyroFx'], [9, 'bhDustFx'], [33, 'bhGyroEndFx']], cancel: ['X'], cw: [33, 44],
    script(M, F, O, f) {
      if (f === 4) for (let i = 0; i < 3; i++) bhMode(M, F, i, 'gyro', { len: 25, deg: F.bhW[i].to });
      if (f === 31) { const i = bhNext(F), E = bhWheel(M, F, i); bhWake(M, F, i, 45); if (E) E.deg = 45; }
    },
  },
  SD: {
    name: 'Prato do Abismo', special: true, s: 15, a: 16, r: 20,
    desc: 'A roda grande deita e abre rente ao chão, dos dois lados ao mesmo tempo. Acerta quem defende em pé; um pulo passa por cima. Fica acordada quase deitada, na altura das pernas.',
    anim: [[0, 'ready'], [8, 'bhPalmW', 'o'], [15, { p: 'bhPalm', gh: 0.3 }, 'snap'], [31, { p: 'bhPalm', hip: [-2, -56] }, 'sine'], [51, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], wg: [[0, 'wide'], [12, 'sweep'], [32, 'half']], hits: [], ev: [[3, 'bhCallFx', { i: 2 }], [15, 'bhDishFx']], cancel: ['X'], cw: [17, 36],
    script(M, F, O, f) { if (f === 5) { bhWake(M, F, 2, -20); bhMode(M, F, 2, 'dish', { deg: -20, lay: 10, n1: 16, s0: 0.38, s1: 1.25 }); } },
  },
  SU: {
    name: 'Escada do Trono', special: true, s: 7, a: 18, r: 26, inv: [2, 9], landEnds: true, landLag: 14,
    desc: 'A roda média fica em pé e sobe com ele dentro, cortando quem estiver em cima. É a resposta contra saltos; errar deixa ele caindo sem defesa. A roda fica acordada em cima e embaixo.',
    anim: [[0, 'ready'], [5, 'bhLiftW', 'o'], [7, { p: 'bhLift', gh: 0.7 }, 'snap'], [12, { p: 'bhAscend', gh: 0.8 }, 'o'], [26, { p: 'bhAscend', gh: 0.3 }, 'sine'], [51, { p: 'bhFall', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 120], [10, 60]], impulse: [[7, -1040, 70]], wg: [[0, 'sweepW'], [6, 'lift'], [24, 'glide']],
    hits: [{ f: 7, n: 5, box: [-26, -216, 138, 206], dmg: 30, stun: 30, bstun: 14, kb: [60, -900], akb: [60, -860], stop: 7, h: 'mid', fx: 'bhWing', sfx: 'bhWing', big: 1 }],
    ev: [[2, 'bhCallFx', { i: 1 }], [7, 'bhLadderFx']], cancel: ['X'], cw: [7, 20],
    script(M, F, O, f) { if (f === 3) { bhWake(M, F, 1, 90); bhMode(M, F, 1, 'ladder', { deg: 90, len: 22 }); } },
  },
  SB: {
    name: 'Seis Asas Fechadas', special: true, s: 4, a: 22, r: 16,
    desc: 'As rodas viram uma esfera e as seis asas fecham em volta dele. Quem tocar nela abre as asas: corta em toda a volta e acorda a próxima roda. Se ninguém tocar, ele só fica parado. Um agarrão passa.',
    anim: [[0, 'ready'], [4, 'bhShut', 'snap'], [26, { p: 'bhShut', hd: 26, hip: [-6, -74] }, 'sine'], [42, 'ready', 'sine']],
    vel: [[0, 0]], wg: [[0, 'cocoon'], [28, 'half']], hits: [], ev: [[2, 'bhShellFx']], cancel: [], tierCancel: false,
    script(M, F, O, f) { if (f === 1) for (let i = 0; i < 3; i++) bhMode(M, F, i, 'bloom', { go: 0, deg: F.bhW[i].to }); },
  },
  'SB~A': {
    name: 'Asas Abertas', special: true, hidden: true, s: 3, a: 9, r: 16,
    anim: [[0, 'bhShut'], [3, { p: 'bhOpen', gh: 0.6, glow: 0.5 }, 'snap'], [12, 'bhOpen'], [28, { p: 'ready', gh: 0, glow: 0 }, 'sine']],
    vel: [[0, 0]], wg: [[0, 'burst'], [16, 'half']], hits: [], ev: [[1, 'bhBurstFx']], cancel: ['X'], cw: [4, 16],
    script(M, F, O, f) { if (f === 1) bhBloomGo(M, F); },
  },
  HD: {
    name: 'Coro', special: true, s: 26, a: 6, r: 26,
    desc: 'Com as três rodas acordadas, elas se alinham de frente e cortam o círculo inteiro ao mesmo tempo. Quebra a guarda e o aviso é longo: saia do círculo ou acerte ele antes. Depois as três dormem. Sem as três, vira um pulso curto.',
    anim: [[0, 'ready'], [8, 'bhChoirW', 'o'], [22, { p: 'bhChoirUp', glow: 0.8 }, 'sine'], [26, { p: 'bhChoirHit', gh: 0.5, glow: 1 }, 'snap'], [34, { p: 'bhChoirHit', glow: 0.6 }], [58, { p: 'ready', gh: 0, glow: 0 }, 'sine']],
    vel: [[0, 0]], wg: [[0, 'half'], [8, 'pray'], [20, 'burst'], [42, 'half']], hits: [], ev: [[2, 'bhChoirFx'], [26, 'bhChoirGoFx']], cancel: ['X'], cw: [27, 40],
    script(M, F, O, f) {
      if (f !== 2 || !F.bhAll) return;
      for (let i = 0; i < 3; i++) bhMode(M, F, i, 'choir', { sleep: 1, deg: F.bhW[i].to, mt: 1 });
      F.bhCnt.choir++; emit(M, 'bhChoir', F, {});
    },
  },
  'HD~P': {
    name: 'Pulso do Vão', special: true, hidden: true, s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [8, 'bhHeart', 'o'], [14, { p: 'bhOpen', gh: 0.4, glow: 0.6 }, 'snap'], [18, 'bhOpen'], [40, { p: 'ready', gh: 0, glow: 0 }, 'sine']],
    vel: [[0, 0]], wg: [[0, 'pray'], [12, 'wide'], [24, 'half']],
    hits: [{ f: 14, n: 4, box: [-136, -210, 292, 196], dmg: 58, stun: 25, bstun: 15, kb: [420, 0], akb: [360, -380], stop: 8, h: 'mid', fx: 'bhVoid', sfx: 'bhVoid', big: 1 }],
    ev: [[4, 'bhInhaleFx'], [14, 'bhPulseFx']], cancel: ['X'], cw: [14, 26],
  },
  HB: {
    name: 'Horizonte', special: true, s: 17, a: 6, r: 22,
    desc: 'O vão do peito abre e puxa o rival até ficar na frente dele, bem onde uma roda acordada corta. Tem alcance longo e aviso claro; quem defende ou pula não é puxado.',
    anim: [[0, 'ready'], [8, { p: 'bhHeart', ln: -4 }, 'o'], [14, { p: 'bhPullW', glow: 0.4 }, 'sine'], [17, { p: 'bhPull', gh: 0.3, glow: 0.8 }, 'snap'], [26, { p: 'bhPull', glow: 0.4 }], [45, { p: 'ready', gh: 0, glow: 0 }, 'sine']],
    vel: [[0, 0]], wg: [[0, 'half'], [10, 'spear'], [17, 'wide'], [30, 'half']],
    hits: [{ f: 17, n: 6, box: [10, -148, 390, 104], dmg: 34, stun: 34, bstun: 14, kb: [0, 0], akb: [0, -240], stop: 5, h: 'mid', fx: 'bhVoid', sfx: 'bhVoid', pullTo: 130 }],
    ev: [[3, 'bhInhaleFx', { long: 1 }], [17, 'bhHorizonFx']], cancel: ['X'], cw: [17, 30],
    script(M, F) { if (F.confirmed && F.bhPull === 0 && F.mf < 24) F.bhPull = 60; },
  },
  JS: {
    name: 'Queda do Trono', special: true, s: 10, a: 16, r: 16, air: true, landLag: 9, cancel: [], tierCancel: false,
    desc: 'No ar, ergue a roda média em pé e a derruba na frente dele. Ela quica quem estiver no ar e fica acordada na frente e atrás.',
    anim: [[0, 'bhFall'], [6, 'bhThroneW', 'o'], [10, { p: 'bhThrone', gh: 0.5 }, 'snap'], [26, 'bhThrone'], [42, { p: 'bhFall', gh: 0 }, 'sine']], wg: [[0, 'wide'], [9, 'hammer'], [26, 'glide']],
    impulse: [[4, -260, 0]], hits: [], ev: [[2, 'bhCallFx', { i: 1 }], [10, 'bhDropFx']],
    script(M, F, O, f) { if (f === 3) { bhWake(M, F, 1, 0); bhMode(M, F, 1, 'drop', { deg: 0, v: 0, fell: 0, y0: F.y }); } },
  },
  JSD: {
    name: 'Estrela Morta', special: true, s: 10, a: 22, r: 4, air: true, landLag: 16, cancel: [], tierCancel: false,
    desc: 'Mergulha de pé como a estrela que ele vigiava. Onde cai, a roda grande vira uma onda no chão, dos dois lados. A onda é baixa: defenda agachando ou pule. A roda grande fica acordada na frente e atrás.',
    anim: [[0, 'bhFall'], [6, { p: 'bhThroneW', ln: -6 }, 'o'], [10, { p: 'bhStar', gh: 0.9 }, 'snap'], [32, { p: 'bhStar', gh: 0.6 }], [36, { p: 'bhStar', gh: 0 }]], wg: [[0, 'burst'], [9, 'dive']],
    impulse: [[2, -160, 0], [10, 1180, 80]],
    hits: [{ f: 10, n: 22, box: [-34, -110, 84, 130], dmg: 60, stun: 24, bstun: 15, kb: [220, 0], akb: [160, 640], gb: true, stop: 8, h: 'high', fx: 'bhHeel', sfx: 'bhHeel', big: 1 }],
    ev: [[2, 'bhCallFx', { i: 2 }], [10, 'bhDiveFx', { big: 1 }]],
    onLand(M, F) { if (F.mf < 10) return; bhWake(M, F, 2, 0); bhMode(M, F, 2, 'wave', { deg: 0, lay: 2, n1: 18, s0: 0.36, s1: 1.5 }); emit(M, 'bhWaveGo', F, {}); },
  },
  X: {
    name: 'O Céu Abre um Olho', super: true, special: true, freeze: 22, s: 20, a: 6, r: 32, inv: [0, 21],
    desc: 'As três rodas crescem até sair da tela, alinham, e no centro delas o céu abre uma pálpebra do tamanho do palco. O olho acha o rival, a íris vira um buraco negro e o engole. Depois a pálpebra fecha.',
    anim: [[0, 'ready'], [8, { p: 'bhXW', glow: 0.6 }, 'o'], [16, { p: 'bhXW', hip: [-13, -78], glow: 1 }, 'sine'], [20, { p: 'bhX', gh: 1, glow: 1 }, 'snap'], [28, { p: 'bhX', glow: 0.6 }], [58, { p: 'ready', gh: 0, glow: 0 }, 'sine']],
    vel: [[0, 0], [17, 0], [18, 780], [25, 200], [28, 0]], wg: [[0, 'pray'], [16, 'burst'], [40, 'half']],
    hits: [{ f: 20, n: 6, box: [0, -184, 214, 176], dmg: 23, stun: 40, bstun: 24, kb: [60, -160], stop: 10, h: 'mid', fx: 'bhVoid', sfx: 'bhVoid', chip: 18, g: 60, big: 2, cine: 'bhCeu' }],
    ev: [[1, 'bhXCallFx'], [20, 'bhXGoFx']],
  },
});

// ---------- a cinemática ----------
BH_DEF.anims['cine.bhCeu'] = {
  k: [[0, 'bhX'], [12, { p: 'bhXW', glow: 0.6 }, 'o'], [30, { p: 'bhXFloat', glow: 0.8 }, 'sine'], [96, { p: 'bhXFloat', hF: [52, -26], hB: [-50, -26], glow: 1 }, 'sine'], [BH_X_OPEN + 6, { p: 'bhXPoint', glow: 1 }, 'o'], [BH_X_PULL, { p: 'bhXPoint', hd: -28, glow: 1 }, 'sine'],
    [BH_X_DARK, { p: 'bhXPoint', hF: [30, -54], glow: 1 }, 'sine'], [BH_X_SHUT, { p: 'bhXShut', glow: 0.4 }, 'o'], [BH_X_FINAL, { p: 'bhXShut', hd: 26, glow: 0.2 }, 'sine'], [254, { p: 'bhPray', glow: 0 }, 'sine'], [276, 'bhPray'], [BH_X_LEN, 'ready', 'sine']],
  blend: 2,
};
CINE.bhCeu = {
  len: BH_X_LEN, aAnim: 'cine.bhCeu',
  vAnim: [[0, 'cineHit'], [20, 'airHit'], [42, 'cineHitLoop'], ...BH_X_CUTS.map(([f]) => [f, 'cineHit']), [90, 'cineHitLoop'], [BH_X_PULL, 'airHit'], [BH_X_FINAL - 14, 'cineHit']],
  setup(M, A, D) {
    bhInit(M, A);
    const f = A.face, lim = bhLim() - 330, cx = clamp(D.x, -lim, lim), s = f;
    A.bhX0 = cx;
    emit(M, 'bhXSetup', A, { target: D.slot, cx, cy: BH_X_CY, side: s });
    return {
      a: [[0, A.x, A.y], [14, cx - s * 196, 0, 'o'], [34, cx - s * 214, -46, 'sine'], [100, cx - s * 224, -62, 'sine'], [BH_X_PULL, cx - s * 224, -54, 'sine'], [BH_X_DARK, cx - s * 224, -64, 'sine'], [BH_X_FINAL, cx - s * 224, -40, 'sine'], [BH_X_FINAL + 26, cx - s * 224, 0, 'i2'], [BH_X_LEN, cx - s * 224, 0]],
      v: [[0, D.x, D.y], [30, cx, -96, 'o'], [BH_X_OPEN, cx, -88, 'sine'], [BH_X_PULL, cx, -96, 'sine'], [BH_X_DARK - 4, cx, BH_X_CY + 86, 'i2'], [BH_X_SHUT + 2, cx, BH_X_CY + 86], [BH_X_FINAL - 1, cx, -44, 'i2']],
    };
  },
  events: [
    [6, 'bhXRise'], ...BH_X_CUTS.map(([q], i) => [q - 12, 'bhXGrow', { i }]), ...BH_X_CUTS.map(([q, dmg], i) => [q, 'dmg', { dmg, fx: 'bhRim', sfx: 'bhRim', big: i === 2 ? 1 : 0 }]),
    [88, 'bhXAlign'], [BH_X_OPEN, 'bhXOpen'], [BH_X_SEE, 'bhXSee'], [BH_X_PULL, 'bhXPull'], [BH_X_PULL + 20, 'dmg', { dmg: 40, fx: 'bhVoid', sfx: 'bhVoid', big: 1 }], [BH_X_DARK, 'bhXDark'], [BH_X_SHUT, 'bhXShut'],
  ],
  // engolido: some para o fundo do olho e volta dele
  step(M, A, D, f) {
    D.mxZ = f >= BH_X_PULL && f < BH_X_FINAL - 2 ? -260 * (f < BH_X_DARK ? mgClamp((f - BH_X_PULL) / (BH_X_DARK - BH_X_PULL), 0, 1) : mgClamp((BH_X_FINAL - 2 - f) / 12, 0, 1)) : 0;
  },
  final: { f: BH_X_FINAL, hit: { dmg: 150, stun: 44, kb: [380, -560], akb: [380, -560], stop: 20, h: 'high', fx: 'bhXFinal', sfx: 'bhXFinal', big: 2 } },
  cam: [[0, 'mid', 0.95], [30, 'mid', 0.8], [80, 'mid', 0.62], [BH_X_PULL, 'mid', 0.62], [BH_X_DARK, 'mid', 0.7], [BH_X_FINAL, 'mid', 0.82], [254, 'attacker', 1.05], [BH_X_LEN, 'attacker', 1.05]],
};

// ---------- IA ----------
// a distância em que a roda acordada mais longe corta na frente dele (0 = nenhuma corta na altura do rival)
function bhReachNow(F) {
  let d = 0;
  for (let i = 0; i < 3; i++) if (F.bhW[i].on > 30) { const c = Math.abs(mgCos(bhD(F.bhW[i].to))) * BH_R[i]; if (c > 60) d = Math.max(d, c); }
  return d;
}
function bhAiHook(AI, M, F, O, dist) {
  if (!F.bhW || !aiFree(F) || F.y < pisoY(F) || M.phase !== 'fight') return undefined;
  const R = aiRand(AI), n = bhAwake(F), ground = O.y > pisoY(O) - 10, busy = O.st === 'down' || O.st === 'getup', safe = O.st !== 'attack', near = bhReachNow(F);
  if (n === 3 && dist < 215 && ground && R < (busy || O.st === 'blockstun' || O.st === 'block' ? 0.6 : safe ? 0.45 : 0.12)) return aiPress(AI, F, 'HD');
  if (n === 3 && dist >= 215 && dist < 420 && ground && R < 0.5) return R < 0.12 && dist < 390 ? aiPress(AI, F, 'HB') : fwdBit(F);
  if (!ground && O.vy > 0 && dist < 150 && O.y < -90 && R < 0.12) return aiPress(AI, F, 'SU');
  // a assinatura: uma roda acordada na frente e o rival longe, em pé
  if (near && ground && dist > 180 && dist < 390 && safe && R < 0.05) return aiPress(AI, F, 'HB');
  if (n === 0 && dist > 200 && R < 0.1) return aiPress(AI, F, 'SN');
  if (n < 3 && (dist > 215 || busy) && R < (n === 2 ? 0.34 : 0.16)) { const i = bhNext(F); return aiPress(AI, F, i === 0 ? 'SN' : i === 1 ? 'SF' : 'SD'); }
  if (ground && dist < 190 && dist > 120 && !(F.bhW[2].on > 60) && safe && R < 0.012) return aiPress(AI, F, 'SD');
  // rival encostado e atacando muito de perto: às vezes fecha as asas
  if (O.st === 'attack' && dist < 120 && R < 0.02) return aiPress(AI, F, 'SB');
  // roda acordada: fica na distância em que ela corta
  if (near && ground && Math.abs(dist - near) < 60 && R > 0.9 && safe) return dist > near + 12 ? fwdBit(F) : dist < near - 14 ? backBit(F) : undefined;
  return undefined;
}
AI_PLUS.holy = {
  plan: 'poke', range: 170, keep: 250,
  poke: ['L1', 'LF', 'K', 'KF', 'KD'], far: ['SN', 'HB'], mid: ['SN', 'SD', 'HF', 'KF'], approach: ['HF', 'SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: bhAiHook,
};
