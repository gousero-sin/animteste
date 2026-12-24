// Golpes da Vívia (dados) — os especiais (Semente Lançada e a Florada das copas, Passo da Primavera, Semear, Tronco que
// Sobe, Casca), o ↓ e o ← pesado (Chuva de Seiva, que rega; Laço da Vinha), os especiais aéreos (Pólen Caindo, Queda da
// Semente), o supremo A Primeira Manhã com a cinemática, e a IA.
'use strict';

const VIV_SN_DMG = 44, VIV_TREE_SEED_DMG = 30;
const VIV_POLEN_DMG = 22;
// o supremo: abre com 30; rocha, mar, chuva, floresta e raízes somam 160; a manhã fecha com 80 (270 sem árvores);
// cada árvore viva soma 10 (até 30) num quadro próprio da cinemática
const VIV_X_OPEN = 30, VIV_X_LEN = 250, VIV_X_FINAL = 222, VIV_X_FINAL_DMG = 80, VIV_X_BONUS_F = 204;
const VIV_X_BEATS = [[34, 30, 'vivXRock', 'vivRoot', 1], [72, 30, 'vivXSea', 'vivWood', 0], [108, 30, 'vivXRain', 'vivRustle', 0], [146, 35, 'vivXForest', 'vivWood', 1], [182, 35, 'vivXRoots', 'vivRoot', 1]];

Object.assign(VIV_DEF.poses, vivPoses({
  // a semente lançada: por baixo, a mão de trás para trás e a palma solta a semente à frente
  vivSeedThrowW: { hip: [-8, -80], ln: -4, hd: 2, hF: [-28, 30], hB: [22, -10], fF: [34, 0], fB: [-46, 0], glow: 0.3 },
  vivSeedThrow: { hip: [12, -76], ln: 16, hd: -8, hF: [62, -12], hB: [-20, 16], fF: [60, 0], fB: [-40, -4], glow: 0.7, aux: 1 },
  vivSeedThrowEnd: { hip: [10, -78], ln: 10, hd: -8, hF: [50, -2], hB: [-14, 18], fF: [58, 0], fB: [-40, 0], aux: 0.5 },
  // o passo da primavera: o deslize baixo e a palma que sobe
  vivSpringW: { hip: [-10, -74], ln: 10, hd: 0, hF: [10, -10], hB: [-20, 10], fF: [30, 0], fB: [-50, 0], glow: 0.3 },
  vivSpring: { hip: [24, -70], ln: 30, hd: -10, hF: [64, -10], hB: [-40, -8], fF: [74, 0], fB: [-50, -16], glow: 0.8, aux: 1 },
  vivSpring2: { hip: [20, -84], ln: 6, hd: -14, hF: [40, -56], hB: [54, -20], fF: [56, -26], fB: [-40, 0], glow: 1, aux: 1 },
  // semear: ajoelha e enterra a semente com a palma
  vivSowW: { hip: [-4, -62], ln: 22, hd: 6, hF: [30, 0], hB: [-10, 20], fF: [40, 0], fB: [-40, 0], glow: 0.3 },
  vivSow: { hip: [6, -40], ln: 40, hd: 14, hF: [56, 48], hB: [-6, 26], fF: [46, 0], fB: [-36, 0], glow: 0.9, aux: 1 },
  // o tronco que sobe: junta a força embaixo e os braços sobem com o tronco
  vivTrunkW: { hip: [-2, -64], ln: 18, hd: 4, hF: [24, 20], hB: [10, 24], fF: [36, 0], fB: [-40, 0], glow: 0.3 },
  vivTrunk: { hip: [4, -96], ln: -12, hd: -22, hF: [30, -62], hB: [8, -60], fF: [30, -6], fB: [-30, 0], glow: 1, aux: 1 },
  vivTrunk2: { hip: [6, -96], ln: -14, hd: -24, hF: [44, -56], hB: [-20, -58], fF: [30, -6], fB: [-30, 0], glow: 1, aux: 1 },
  // a casca: braços cruzados diante do rosto e o estouro para a frente
  vivBarkW: { hip: [-6, -80], ln: -6, hd: 8, hF: [20, -30], hB: [24, -20], fF: [30, 0], fB: [-46, 0], glow: 0.2 },
  vivBarkUp: { hip: [-4, -78], ln: 4, hd: 10, hF: [26, -40], hB: [30, -26], fF: [32, 0], fB: [-46, 0], glow: 0.6, aux: 0.4 },
  vivBarkBurst: { hip: [16, -76], ln: 18, hd: -8, hF: [64, -24], hB: [54, -6], fF: [60, 0], fB: [-40, -2], glow: 1, aux: 1 },
  // a chuva de seiva: as mãos sobem abertas
  vivRainW: { hip: [-2, -82], ln: 6, hd: 6, hF: [20, 10], hB: [10, 14], fF: [34, 0], fB: [-40, 0] },
  vivRain: { hip: [0, -88], ln: -8, hd: -20, hF: [34, -60], hB: [-20, -60], fF: [34, 0], fB: [-36, 0], glow: 1, aux: 1 },
  // o laço: junta atrás, manda a vinha à frente e puxa
  vivLassoW: { hip: [-12, -80], ln: -10, hd: 12, hF: [-10, -30], hB: [-20, -10], fF: [26, 0], fB: [-52, 0], aux: 0.5 },
  vivLasso: { hip: [14, -76], ln: 22, hd: -18, hF: [64, -30], hB: [-30, 0], fF: [60, 0], fB: [-44, -4], glow: 0.8, aux: 1 },
  vivLassoPull: { hip: [-10, -80], ln: -10, hd: 6, hF: [40, -6], hB: [-20, 10], fF: [36, 0], fB: [-56, 0], glow: 0.5, aux: 1 },
  // no ar: o sopro de pólen e a queda da semente
  vivPollenW: { hip: [0, -92], ln: -8, hd: 6, hF: [6, -30], hB: [-6, -28], fF: [14, -34], fB: [-12, -22] },
  vivPollen: { hip: [0, -90], ln: 22, hd: -12, hF: [56, 10], hB: [40, 20], fF: [20, -38], fB: [-14, -24], glow: 0.8, aux: 1 },
  vivSeedDiveW: { hip: [0, -94], ln: -14, hd: 8, hF: [14, -50], hB: [-10, -48], fF: [10, -40], fB: [-14, -30] },
  vivSeedDive: { hip: [0, -88], ln: 36, hd: -10, hF: [46, 40], hB: [40, 44], fF: [16, -30], fB: [-20, -46], glow: 1, aux: 1 },
  // o supremo
  vivXW: { hip: [-4, -56], ln: 22, hd: 10, hF: [20, 20], hB: [14, 24], fF: [36, 0], fB: [-40, 0], glow: 0.6 },
  vivXPalm: { hip: [12, -44], ln: 40, hd: 4, hF: [70, 44], hB: [-10, 20], fF: [50, 0], fB: [-36, 0], glow: 1, aux: 1 },
  vivXOffer: { hip: [0, -88], ln: 0, hd: -12, hF: [38, -30], hB: [30, -26], fF: [30, 0], fB: [-36, 0], glow: 1, aux: 1 },
  vivXRise: { hip: [0, -94], ln: -10, hd: -24, hF: [44, -56], hB: [-40, -56], fF: [26, 0], fB: [-30, 0], glow: 1, aux: 1 },
  vivXPush: { hip: [16, -78], ln: 18, hd: -6, hF: [66, -30], hB: [58, -14], fF: [60, 0], fB: [-40, -4], glow: 1, aux: 1 },
}));

// ---------- projéteis ----------
// a semente lançada: arco baixo; a das copas sai do alto de cada árvore e mira onde o rival estava
PROJ.vivSemente = {
  life: 90, hits: 1, w: 26, h: 26, worldOut: true,
  hit: { dmg: VIV_SN_DMG, stun: 22, bstun: 14, kb: [340, 0], akb: [300, -380], stop: 6, h: 'mid', fx: 'vivSeedHit', sfx: 'vivSeed', chip: 5 },
  init(M, P, F, O, o) {
    if (o.tree) {
      const tx = vivFoe(O).x;
      P.face = vivSide(tx - o.x, F.face);
      P.x = o.x + P.face * 30; P.y = o.y;
      P.vx = P.face * clamp(Math.abs(tx - P.x) * 1.25, 320, 900); P.vy = -240;
      const b = projHit(P);
      P.hitOverride = Object.assign({}, b, { dmg: VIV_TREE_SEED_DMG, g: Math.round(VIV_TREE_SEED_DMG * 0.4), chip: 3 });
    } else {
      P.face = F.face;
      P.x = F.x + F.face * 60; P.y = F.y - 112;
      P.vx = F.face * 780; P.vy = -300;
    }
  },
  step(M, P) {
    P.vy += 1500 * DT;
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y > -10) killProj(M, P, 'ground');
  },
};
// o pólen: três grãos em leque, para baixo e para a frente
PROJ.vivPolen = {
  life: 46, hits: 1, w: 22, h: 22, worldOut: true,
  hit: { dmg: VIV_POLEN_DMG, stun: 16, bstun: 10, kb: [160, 120], akb: [160, 260], stop: 4, h: 'high', fx: 'vivPollen', sfx: 'vivRustle', chip: 3 },
  init(M, P, F, O, o) {
    const a = [0.5, 0.85, 1.2][o.k || 0];
    P.face = F.face;
    P.x = F.x + F.face * 40; P.y = F.y - 80;
    P.vx = F.face * 640 * mgCos(a); P.vy = 640 * mgSin(a);
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y > -8) killProj(M, P, 'ground');
  },
};

// ---------- o que os especiais fazem ----------
// a Florada: a mão solta uma semente e cada copa solta a dela
function vivFlorada(M, F, O) {
  spawnProjectile(M, F, O, 'vivSemente', {});
  let n = 0;
  for (const p of F.vivPl || []) {
    if (vivTraveling(p) || p.st !== VIV_TREE) continue;
    spawnProjectile(M, F, O, 'vivSemente', { tree: 1, x: p.x, y: -196 });
    n++;
  }
  if (n) { F.vivFlorada++; emit(M, 'vivFlorada', F, { n }); }
}
// a distância do Semear pela direção segurada no quadro de plantar: ↓ perto, neutro no meio, → longe
function vivSowDist(F) {
  if (held(F, IN.DOWN)) return VIV_SOW[0];
  if (held(F, F.face > 0 ? IN.RIGHT : IN.LEFT)) return VIV_SOW[2];
  return VIV_SOW[1];
}
// a rega: toda planta a até 300 u ganha 120 de idade (o gerente sobe o estágio no mesmo quadro)
function vivRega(M, F) {
  if (F.vivRegaCd > 0 || !F.vivPl) return 0;
  let n = 0;
  for (const p of F.vivPl) {
    if (vivTraveling(p) || Math.abs(p.x - F.x) > VIV_REGA_R) continue;
    p.age += VIV_REGA_AGE; n++;
  }
  if (n) F.vivRegaCd = VIV_REGA_CD;
  emit(M, 'vivRega', F, { n, px: F.x });
  return n;
}

Object.assign(MOVES.vivia, {
  SN: {
    name: 'Semente Lançada', s: 12, a: 2, r: 22, special: true,
    desc: 'Solta por baixo uma semente dura num arco baixo. Com árvores no palco é a Florada: cada copa dispara a sua semente contra o rival, de vários pontos ao mesmo tempo.',
    anim: [[0, 'ready'], [5, { p: 'vivSeedThrowW' }, 'o'], [10, { p: 'vivSeedThrowW', hip: [-12, -78] }, 'sine'], [12, { p: 'vivSeedThrow' }, 'snap'], [16, 'vivSeedThrow'], [22, 'vivSeedThrowEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 160], [15, 0]],
    ev: [[5, 'vivSeedFx'], [12, 'vivSowFx']],
    script(M, F, O, f) { if (f === 12) vivFlorada(M, F, O); },
    cancel: ['X'], cw: [13, 26],
  },
  SF: {
    name: 'Passo da Primavera', s: 8, a: 16, r: 20, special: true, pinv: [4, 18],
    desc: 'Desliza rente ao chão deixando flores no rastro (passa por projéteis do quadro 4 ao 18): a palma entra baixa e a outra sobe abrindo a guarda do rival.',
    anim: [[0, 'ready'], [4, { p: 'vivSpringW' }, 'o'], [8, { p: 'vivSpring' }, 'snap'], [14, 'vivSpring'], [17, { p: 'vivSpring2' }, 'snap'], [23, 'vivSpring2'], [30, { p: 'vivPalmEnd' }, 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [4, 940], [14, 760], [17, 200], [22, 0]],
    hits: [
      { f: 8, n: 6, seg: VIV_ARM_F, pad: 24, dmg: 30, stun: 24, bstun: 12, kb: [140, 0], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivSnap' },
      { f: 17, n: 7, seg: VIV_ARM_B, pad: 26, dmg: 34, stun: 30, bstun: 14, kb: [180, -820], akb: [180, -820], stop: 7, h: 'mid', fx: 'vivBloom', sfx: 'vivRustle', jp: 0 },
    ],
    noPush: [8, 18],
    ev: [[4, 'vivSpringFx'], [17, 'vivBloomFx']],
    cancel: ['X'], cw: [17, 32],
  },
  SD: {
    name: 'Semear', s: 12, a: 6, r: 22, special: true,
    desc: 'Ajoelha e enterra a semente com a palma: ela corre por baixo da terra e brota a 90 u (↓), 180 u (neutro) ou 270 u (→). No máximo três plantas; a quarta substitui a mais velha.',
    anim: [[0, 'ready'], [5, { p: 'vivSowW' }, 'o'], [12, { p: 'vivSow' }, 'snap'], [20, 'vivSow'], [28, { p: 'vivSowW' }, 'o'], [40, 'ready', 'sine']],
    hits: [{ f: 12, n: 6, box: [10, -70, 90, 70], dmg: 30, stun: 20, bstun: 12, kb: [180, 0], stop: 5, h: 'low', fx: 'vivRoot', sfx: 'vivSprout' }],
    ev: [[12, 'vivSowFx']],
    script(M, F, O, f) { if (f === 12) vivPlant(M, F, F.x + F.face * vivSowDist(F), F.x + F.face * 30, 'sd'); },
    cancel: ['X'], cw: [14, 28],
  },
  SU: {
    name: 'Tronco que Sobe', s: 6, a: 16, r: 24, special: true, inv: [1, 12],
    desc: 'Um tronco rompe o chão à frente e sobe levando quem estiver em cima (intocável do quadro 1 ao 12); no alto a copa se abre e joga o rival para longe.',
    anim: [[0, 'ready'], [3, { p: 'vivTrunkW' }, 'o'], [6, { p: 'vivTrunk' }, 'snap'], [14, { p: 'vivTrunk2' }, 'sine'], [22, 'vivTrunk2'], [32, { p: 'vivRainW' }, 'o'], [46, 'ready', 'sine']],
    hits: [
      { f: 6, n: 8, box: [0, -200, 110, 200], dmg: 40, stun: 30, bstun: 12, kb: [60, -980], akb: [60, -980], stop: 6, h: 'mid', fx: 'vivBark', sfx: 'vivWood', jp: 0 },
      { f: 14, n: 8, box: [-10, -290, 140, 160], dmg: 46, stun: 32, bstun: 14, kb: [380, -620], akb: [380, -640], stop: 8, h: 'high', fx: 'vivBloom', sfx: 'vivRustle', big: 1 },
    ],
    ev: [[6, 'vivTrunkFx'], [14, 'vivBloomFx']],
    cancel: ['X'], cw: [14, 30],
  },
  SB: {
    name: 'Casca', s: 8, a: 14, r: 18, special: true, armor: [2, 20],
    desc: 'A pele vira casca de árvore: aguenta um golpe sem recuar (o segundo já entra) e a casca estoura para a frente empurrando o rival.',
    anim: [[0, 'ready'], [2, { p: 'vivBarkW' }, 'o'], [6, { p: 'vivBarkUp' }, 'snap'], [14, 'vivBarkUp'], [16, { p: 'vivBarkBurst' }, 'snap'], [24, 'vivBarkBurst'], [30, { p: 'vivPalmEnd' }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [15, 0], [16, 360], [20, 0]],
    hits: [{ f: 16, n: 6, box: [0, -170, 140, 170], dmg: 48, stun: 24, bstun: 14, kb: [620, 0], stop: 7, h: 'mid', fx: 'vivBark', sfx: 'vivWood', big: 1 }],
    ev: [[2, 'vivShellFx'], [16, 'vivBarkFx']],
    cancel: ['X'], cw: [16, 30],
  },
  HD: {
    name: 'Chuva de Seiva', s: 14, a: 8, r: 22,
    desc: 'Ergue as mãos e uma chuva de seiva cai à volta: acerta de perto e rega toda planta a até 300 u, que ganha 120 de idade (recarga de 360 quadros).',
    anim: [[0, 'ready'], [6, { p: 'vivRainW' }, 'o'], [14, { p: 'vivRain' }, 'snap'], [24, 'vivRain'], [32, { p: 'vivRainW' }, 'o'], [44, 'ready', 'sine']],
    hits: [{ f: 14, n: 8, box: [-60, -210, 200, 210], dmg: 30, stun: 22, bstun: 12, kb: [200, -200], akb: [200, -420], stop: 5, h: 'mid', fx: 'vivLeaf', sfx: 'vivRustle' }],
    ev: [[8, 'vivSapFx']],
    script(M, F, O, f) { if (f === 14) vivRega(M, F); },
    cancel: ['S', 'X'], cw: [16, 32],
  },
  HB: {
    name: 'Laço da Vinha', s: 12, a: 10, r: 20,
    desc: 'Com muda ou árvore a até 260 u do rival, a vinha da planta voa, laça e prende: o rival fica amarrado e é puxado para a planta (pular solta). Sem planta, a ramagem do cabelo laça de perto.',
    anim: [[0, 'ready'], [5, { p: 'vivLassoW' }, 'o'], [12, { p: 'vivLasso' }, 'snap'], [18, 'vivLasso'], [24, { p: 'vivLassoPull' }, 'o'], [32, 'vivLassoPull'], [42, 'ready', 'sine']],
    vel: [[0, 0], [5, -120], [10, 0], [12, 160], [15, 0]],
    hits: [{ f: 12, n: 10, box: VIV_HAIR_BOX, dmg: 40, stun: 30, bstun: 12, kb: [-160, 0], stop: 6, h: 'mid', fx: 'vivVine', sfx: 'vivWhip' }],
    ev: [[5, 'vivHairFx']],
    script(M, F, O, f) {
      if (f !== 12) return;
      // com planta ao alcance a vinha da planta também voa (o gerente). O cabelo continua valendo de perto: se a vinha
      // prende primeiro, ela anula o cabelo; se o cabelo acerta primeiro, a vinha só amarra, sem dano (vivVineStrike)
      if (typeof vivLacoCast === 'function') vivLacoCast(M, F, O);
    },
    cancel: ['S', 'X'], cw: [22, 34],
  },
  JS: {
    name: 'Pólen Caindo', s: 10, a: 10, r: 18, air: true, special: true, landLag: 8,
    desc: 'No ar, sopra pólen dourado das palmas: três grãos em leque descem à frente, cada um de 22, e ela freia no ar.',
    anim: [[0, 'vivFall'], [4, { p: 'vivPollenW' }, 'o'], [10, { p: 'vivPollen' }, 'snap'], [18, 'vivPollen'], [32, { p: 'vivFall' }, 'sine']],
    impulse: [[10, -240, -40]],
    ev: [[4, 'vivPollenFx']],
    script(M, F, O, f) { if (f === 10) for (let k = 0; k < 3; k++) spawnProjectile(M, F, O, 'vivPolen', { k }); },
  },
  JSD: {
    name: 'Queda da Semente', s: 10, a: 16, r: 18, air: true, special: true, landLag: 10,
    desc: 'Mergulha em diagonal com as palmas à frente como uma semente que cai; ao tocar o chão, planta uma semente nos pés.',
    anim: [[0, 'vivFall'], [5, { p: 'vivSeedDiveW' }, 'o'], [10, { p: 'vivSeedDive' }, 'snap'], [26, 'vivSeedDive'], [40, { p: 'vivLand' }, 'sine']],
    impulse: [[10, 1300, 420]],
    hits: [{ f: 10, n: 16, seg: [VIV_ARM_F, VIV_ARM_B], pad: 26, dmg: 64, stun: 24, kb: [260, 260], akb: [220, 420], stop: 8, h: 'high', fx: 'vivSeedHit', sfx: 'vivThud', big: 1 }],
    ev: [[10, 'vivDiveFx']],
    onLand(M, F) { vivPlant(M, F, F.x, null, 'jsd'); },
  },
  // ---------- supremo ----------
  X: {
    name: 'A Primeira Manhã', super: true, special: true, freeze: 18,
    desc: 'A palma na terra e o chão floresce numa linha até o rival: o mundo-semente nasce da mão dela e o prende, e rocha, mar, chuva, floresta e raízes passam por ele antes que o sol nasça. Cada árvore viva soma 10 ao golpe (até 30).',
    s: 16, a: 8, r: 28,
    anim: [[0, 'ready'], [6, { p: 'vivXW' }, 'o'], [16, { p: 'vivXPalm' }, 'snap'], [24, 'vivXPalm'], [36, { p: 'vivXW' }, 'o'], [52, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [16, 420], [20, 0]],
    hits: [{ f: 16, n: 8, box: [-40, -200, 310, 200], dmg: VIV_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'low', fx: 'vivRoot', sfx: 'vivChoir', chip: 24, g: 60, big: 2, cine: 'vivManha' }],
    ev: [[2, 'vivXCall'], [16, 'vivXBloom']],
  },
});

// ---------- cinemática do supremo: A Primeira Manhã ----------
VIV_DEF.anims['cine.vivManha'] = {
  k: [
    [0, { p: 'vivXPalm' }], [14, { p: 'vivXW' }, 'o'], [26, { p: 'vivXOffer' }, 'sine'],
    ...VIV_X_BEATS.flatMap(([f]) => [[f - 8, { p: 'vivXRise' }, 'o'], [f + 4, { p: 'vivXOffer' }, 'sine']]),
    [VIV_X_FINAL - 14, { p: 'vivXRise', hd: -30 }, 'sine'], [VIV_X_FINAL, { p: 'vivXPush' }, 'snap'], [VIV_X_FINAL + 12, 'vivXPush'],
    [VIV_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.vivManha = {
  len: VIV_X_LEN, aAnim: 'cine.vivManha',
  vAnim: [[0, 'cineHit'], [20, 'vivPlanted'], [VIV_X_BEATS[1][0], 'cineHitLoop'], [VIV_X_BEATS[3][0], 'vivPlanted'], [VIV_X_FINAL - 6, 'airHit']],
  setup(M, A, D) {
    vivInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 260, lim - 260), ax = vx - f * 200;
    A.vivManhaBonus = Math.min(VIV_X_TREE_MAX, VIV_X_TREE * vivTrees(A));
    emit(M, 'vivXSetup', A, { target: D.slot, cx: vx, side: f, ax, trees: vivTrees(A) });
    return {
      a: [[0, A.x, 0], [14, ax, 0, 'o'], [VIV_X_FINAL - 10, ax, 0], [VIV_X_FINAL, ax + f * 40, 0, 'o'], [VIV_X_LEN, ax + f * 40, 0]],
      v: [[0, D.x, D.y], [20, vx, -20, 'o'], [VIV_X_BEATS[0][0], vx, -90, 'o'], [VIV_X_BEATS[1][0], vx + f * 12, -140, 'sine'],
        [VIV_X_BEATS[2][0], vx, -120, 'sine'], [VIV_X_BEATS[3][0], vx - f * 8, -170, 'o'], [VIV_X_BEATS[4][0], vx, -60, 'o'],
        [VIV_X_FINAL - 1, vx, -70, 'sine']],
    };
  },
  events: [
    [4, 'vivXSeed'], [20, 'vivXBind'],
    ...VIV_X_BEATS.map(([f], k) => [f - 10, 'vivXBeat', { k }]),
    ...VIV_X_BEATS.map(([f, dmg, fx, sfx, big]) => [f, 'dmg', { dmg, fx, sfx, big }]),
    [VIV_X_FINAL - 16, 'vivXSunrise'], [VIV_X_FINAL + 20, 'vivXSettle'],
  ],
  // as árvores vivas somam num quadro próprio (a conta veio do setup)
  step(M, A, D, f) {
    if (f !== VIV_X_BONUS_F || !(A.vivManhaBonus > 0)) return;
    const dmg = A.vivManhaBonus;
    D.hp = Math.max(1, D.hp - dmg);
    D.comboHits++; D.comboDmg += dmg;
    emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg, fx: 'vivBloom', sfx: 'vivBell', big: 1, combo: D.comboHits, dir: A.face, ls: 0 });
  },
  final: { f: VIV_X_FINAL, hit: { dmg: VIV_X_FINAL_DMG, stun: 44, kb: [860, -560], akb: [860, -600], wb: true, stop: 20, h: 'high', fx: 'vivManha', sfx: 'vivChoir', big: 2 } },
  cam: [[0, 'mid', 1.05], [14, 'mid', 0.84], [30, 'victim', 0.96], [70, 'mid', 0.86], [108, 'victim', 1.0], [146, 'mid', 0.78], [182, 'victim', 1.0],
    [VIV_X_FINAL - 16, 'mid', 0.9], [VIV_X_FINAL, 'victim', 1.2], [VIV_X_FINAL + 16, 'mid', 0.88], [VIV_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// a vontade de usar o jardim (probabilidade por quadro livre), medida no equilíbrio (out/multigods/vivia/equilibrio.mjs)
const VIV_AI = { sd: 0.06, hd: 0.05, hb: 0.16, sn: 0.02, su: 0.1, chase: 0.5 };
// Semeia de longe (no meio, perto do rival), rega as plantas novas, laça quem passa perto de muda ou árvore e corre para o
// combo com o rival preso, solta a Florada de longe com árvores, Tronco contra quem pula
function vivAiHook(AI, M, F, O, dist) {
  if (!F.vivPl || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), n = F.vivPl.length, toward = O.x > F.x ? IN.RIGHT : IN.LEFT;
  if (F.meter >= 100 && dist < 250 && R() < 0.06) return IN.SUPER;
  // o rival preso: encosta e entra o combo
  if (F.vivBs >= 0) {
    if (dist < 150) return aiStartCombo(AI, M, F, O, R() < 0.5 ? ['L1', 'L2', 'LC'] : ['K', 'K2', 'KC']);
    if (R() < VIV_AI.chase) { AI.plan = [{ bits: toward, n: 4 }]; return toward; }
  }
  if (O.y < -80 && O.vy < 400 && dist < 220 && R() < VIV_AI.su) return aiPress(AI, F, 'SU');
  // o laço: o rival no chão perto de uma muda ou árvore
  if (O.y > -40 && F.vivBs < 0 && vivNearestPlant(F, O.x, VIV_SAPLING, VIV_LACO_R - 30) && R() < VIV_AI.hb) return aiPress(AI, F, 'HB');
  // semeia: poucas plantas e o rival a alguma distância
  if (n < VIV_MAX_PL && dist > 190 && R() < VIV_AI.sd * (n ? 0.6 : 1.6)) return aiPress(AI, F, 'SD');
  // rega as plantas novas
  if (F.vivRegaCd <= 0 && dist > 260 && F.vivPl.some(p => !vivTraveling(p) && p.st < VIV_TREE && Math.abs(p.x - F.x) < VIV_REGA_R) && R() < VIV_AI.hd) return aiPress(AI, F, 'HD');
  // a Florada de longe
  if (dist > 280 && R() < VIV_AI.sn * (1 + 2 * vivTrees(F))) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.vivia = {
  plan: 'zoner', range: 150, keep: 250,
  poke: ['L1', 'LF', 'K', 'KD', 'LD', 'LB'], far: ['SN', 'SD'], mid: ['SN', 'HF', 'SF', 'HB'], approach: ['HF', 'SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: vivAiHook,
};
