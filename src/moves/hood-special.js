// Chapeuzinho Verde — os seis feitiços do guia (com a versão Eclipse da Herdeira e a Floração dos cinco fragmentos), o
// Florescer da Memória (↓ pesado, que com cinco fragmentos vira a Oferenda), o Sino de Veludo (← pesado), o supremo
// Eclipse da Décima Quarta Lua e a IA.
//   especial      Lâmina do Luar Verde   crescente em arco que atravessa o rival e marca · Eclipse: para no fim e volta
//   → especial    Passos Entre Folhas    vira folhas e reaparece junto do eco vivo ou da cúpula
//   ↓ especial    Raízes do Juramento    raízes de trás dela cravam à frente e prendem os pés; cada eco, mais um arco
//   ↑ especial    Maré Crescente         onda de maré LUNAR (luar, folhas e prata; nada de água) que sobe: anti-aéreo
//   ← especial    Custódia da Lua Verde  a cúpula que absorve golpes e projéteis enquanto ela está dentro
//   no ar         Chuva de Pétalas       pétalas douradas em diagonal
//   no ar ↓       Folha que Plana        desce como folha (guiável) e pousa com o calcanhar
//   supremo       Eclipse da Décima Quarta Lua (CINE.chvEclipse)
'use strict';

const CHV_BLADE_V = 880, CHV_BLADE_RANGE = 520, CHV_BLADE_ARC = 40;
const CHV_STEP_REACH = 300, CHV_STEP_DEFAULT = 200;
const CHV_DOME_HP = 80, CHV_DOME_T = 180;

Object.assign(HOOD_DEF.poses, chvPoses({
  // a lâmina: o braço risca a crescente de baixo para cima, como a lua subindo
  chvSlashW: { hip: [-10, -80], ln: -8, hd: -2, hF: [-10, 14], hB: [20, -8], fF: [24, 0], fB: [-28, 0], pl: 16, pa: 100, aux: 2, glow: 0.3 },
  chvSlash: { hip: [14, -80], ln: 16, hd: -10, hF: [56, -20], hB: [-32, 12], fF: [44, 0], fB: [-26, -2], pl: 40, pa: -30, aux: 2, glow: 1 },
  chvSlashEnd: { hip: [10, -80], ln: 10, hd: -8, hF: [44, -30], hB: [-28, 14], fF: [42, 0], fB: [-26, 0], pl: 20, pa: -60, aux: 2, glow: 0.3 },
  // os passos: o corpo se desfaz em folhas (vis) e refaz
  chvLeafGo: { hip: [10, -76], ln: 22, hd: -10, hF: [40, -10], hB: [-40, -4], fF: [36, -10], fB: [-36, -16], aux: 1, glow: 0.8 },
  // as raízes: as duas palmas descem até o chão e sobem chamando
  chvRootW: { hip: [-6, -58], ln: 28, hd: 6, hF: [30, 40], hB: [6, 42], fF: [30, 0], fB: [-34, 0], aux: 1, glow: 0.4 },
  chvRootCall: { hip: [6, -82], ln: 2, hd: -14, hF: [50, -30], hB: [36, -40], fF: [36, 0], fB: [-30, 0], aux: 1, glow: 1 },
  // a maré crescente: as mãos sobem juntas, de baixo para cima
  chvTideW: { hip: [-6, -54], ln: 24, hd: -4, hF: [34, 34], hB: [16, 38], fF: [30, 0], fB: [-34, 0], pl: 10, pa: 90, aux: 1, glow: 0.3 },
  chvTide: { hip: [4, -92], ln: -8, hd: -24, hF: [36, -54], hB: [16, -56], fF: [24, -6], fB: [-20, -12], pl: 36, pa: -84, aux: 1, glow: 1 },
  chvTideCrash: { hip: [10, -84], ln: 20, hd: -6, hF: [54, 10], hB: [40, 4], fF: [40, 0], fB: [-28, 0], pl: 40, pa: 40, aux: 1, glow: 1 },
  // a pétala e a folha que plana
  chvPetalW: { hip: [0, -90], ln: -10, hd: -4, hF: [22, -40], hB: [-20, -30], fF: [20, -36], fB: [-12, -22], pl: 14, pa: -90, aux: 4, glow: 0.3 },
  chvPetal: { hip: [0, -88], ln: 20, hd: -12, hF: [52, 22], hB: [-30, 2], fF: [22, -30], fB: [-14, -14], pl: 30, pa: 40, aux: 4, glow: 0.9 },
  chvGlide: { hip: [0, -90], ln: 8, hd: -2, hF: [46, -16], hB: [-44, -20], fF: [10, -20], fB: [-12, -10], aux: 1, glow: 0.6 },
  chvHeelDrop: { hip: [0, -86], ln: -8, hd: 4, hF: [36, -30], hB: [-38, -24], fF: [30, 4], fB: [-16, -30], aux: 1, glow: 0.6 },
  // o sino de veludo: gira de costas e a capa abre em sino
  chvBellW: { hip: [-6, -80], ln: 8, hd: -4, hF: [30, -10], hB: [-20, 12], fF: [26, 0], fB: [-30, 0] },
  chvBell: { hip: [0, -84], ln: -10, hd: -4, hF: [-46, -18], hB: [-50, 0], fF: [30, 0], fB: [-32, 0], glow: 0.5 },
  // supremo: ergue o medalhão
  chvXCall: { hip: [-4, -86], ln: -10, hd: -20, hF: [14, -54], hB: [6, -52], fF: [20, 0], fB: [-20, 0], glow: 1 },
  chvXOpen: { hip: [-4, -86], ln: -14, hd: -22, hF: [50, -30], hB: [-46, -32], fF: [22, 0], fB: [-22, 0], glow: 1 },
}));

// ---------- feitiços ----------
// Passos Entre Folhas: o alvo é o eco vivo ou a cúpula mais perto (até 300, à frente ou atrás); sem nenhum, 200 à frente
function chvStepTarget(M, F) {
  let best = null, bd = CHV_STEP_REACH + 1;
  for (const E of chvEchoes(M, F)) { const d = Math.abs(E.x - F.x); if (d < bd) { bd = d; best = E.x; } }
  if (F.chvDome && F.chvDome.hp > 0) { const d = Math.abs(F.chvDome.x - F.x); if (d < bd) { bd = d; best = F.chvDome.x; } }
  return best !== null ? best : F.x + F.face * CHV_STEP_DEFAULT;
}
function chvStepScript(M, F, O, f) {
  if (f !== 8) return;
  const lim = chvLim(), x0 = F.x, x1 = clamp(chvStepTarget(M, F), -lim, lim);
  F.x = x1; F.vx = 0;
  chvFaceO(F, O);
  emit(M, 'chvStepArrive', F, { x0, x1, v: F.chvVar });
  if (F.chvVar === 'e' && Math.abs(x1 - x0) > 20) spawnProjectile(M, F, O, 'chvLeafCut', { x0, x1 });
  if (F.chvVar === 'b') { chvHeal(M, F, 20); spawnProjectile(M, F, O, 'chvLily', { dmg: [12], r: 100 }); }
}
// a Custódia: a cúpula nasce onde ela está; a Eclipse anda com ela; a Floração dura mais; o medalhão instável a enfraquece
function chvWardScript(M, F, O, f) {
  if (f !== 10) return;
  const v = F.chvVar, hp = (v === 'e' ? 120 : v === 'b' ? 140 : CHV_DOME_HP) * (F.chvUnstable > 0 ? 0.5 : 1);
  F.chvDome = { x: F.x, hp, max: hp, t: v === 'b' ? 300 : CHV_DOME_T, follow: v === 'e', paid1: false, v };
  emit(M, 'chvDomeUp', F, { px: F.x, hp, v, text: 'Luna viridis, custodia aeternum' });
}
// a Maré na Eclipse avança 200 enquanto quebra sobre o rival
function chvTideScript(M, F, O, f) { if (F.chvVar === 'e' && f >= 9 && f <= 16) F.vx = F.face * 1500; }
const chvRootHit = t => (M, A, D) => chvRoot(M, A, D, t, A.chvApproach);
const chvTideHeal = (M, A) => { if (A.chvVar === 'b') chvHeal(M, A, 40); };
// o Florescer: cura 30 em 60 quadros (45 abaixo de 35% de vida), limpa lentidão e selo, e o anel de lírios bate; com
// cinco fragmentos o mesmo ↓ pesado é a Oferenda: as raízes da Árvore levam os cinco e deixam a lua negra
function chvBloomScript(M, F, O, f) {
  if (F.chvHdMode === 'offer') {
    if (f === 40) {
      F.chvFrag = 0; F.chvLost = Math.min(CHV_LOST_MAX, F.chvLost + 1); F.chvHeir = CHV_HEIR_T; F.chvHeirs++; F.chvOffers++;
      emit(M, 'chvOffer', F, { lost: F.chvLost });
    }
    return;
  }
  if (f !== 12) return;
  const total = F.hp < F.hpMax * 0.35 ? 45 : 30, room = Math.min(CHV_HEAL_CAP - F.chvHealed, F.hpMax - F.hp);
  F.chvRegenT = 60; F.chvRegenPer = total / 60; F.chvRegenAcc = 0;
  F.moveK = 1; F.moveT = 0; F.sealT = 0;
  spawnProjectile(M, F, O, 'chvLily', { dmg: [12, 18], r: 120 });
  emit(M, 'chvBloomRing', F, { heal: total });
  if (room > 0) chvTryEcho(M, F, 'bloom');
}
// a chuva de pétalas: três (cinco na Eclipse) em leque, na diagonal para baixo
function chvPetalScript(M, F, O, f) {
  if (f !== 6) return;
  const n = F.chvVar === 'e' ? 5 : 3;
  for (let i = 0; i < n; i++) spawnProjectile(M, F, O, 'chvPetal', { i, n, v: F.chvVar });
}
// a folha que plana: desce devagar em zigue-zague, guiada pelo jogador
function chvGlideScript(M, F, O, f) {
  if (f < 6) return;
  const fwd = F.face > 0 ? IN.RIGHT : IN.LEFT, back = F.face > 0 ? IN.LEFT : IN.RIGHT;
  const steer = held(F, fwd) ? 1 : held(F, back) ? -1 : 0.4;
  F.vx = F.face * (steer * 220 + Math.sin(f * 0.5) * 120);
  F.vy = f < 30 ? 300 : 900;
}
function chvGlideLand(M, F) {
  const O = M.fighters[1 - F.slot];
  spawnProjectile(M, F, O, 'chvLily', { dmg: [12], r: 90, root: F.chvVar === 'e' ? 60 : 0 });
  if (F.chvVar === 'b') chvHeal(M, F, 30);
  emit(M, 'mvfx', F, { name: 'chvLandRing', o: { r: 90 }, mv: 'JSD' });
}

Object.assign(MOVES.hood, {
  SN: {
    name: 'Lâmina do Luar Verde', s: 10, a: 3, r: 20, special: true, cd: 72,
    desc: 'A crescente prata-verde sobe e desce em arco como a lua no céu, atravessa o rival e marca. Eclipse: para no fim e volta. Floração: explode em esmeralda e consome as marcas.',
    anim: [[0, 'ready'], [5, { p: 'chvSlashW', gh: 0.2 }, 'o'], [8, { p: 'chvSlashW', hip: [-12, -80] }], [10, { p: 'chvSlash', gh: 0.6 }, 'snap'], [14, 'chvSlash'], [21, 'chvSlashEnd', 'o'], [33, 'ready', 'sine']],
    proj: [[10, 'chvBlade']],
    ev: [[5, 'chvMoonGather'], [10, 'chvBladeFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Passos Entre Folhas', s: 6, a: 8, r: 14, special: true, cd: 170, inv: [2, 14],
    desc: 'Vira folhas luminosas (invulnerável) e reaparece junto do eco vivo ou da cúpula mais perto; sem nenhum, 200 à frente. Eclipse: as folhas cortam na passagem. Floração: cura 20 e um anel de lírios na chegada.',
    anim: [[0, 'ready'], [3, { p: 'chvLeafGo', gh: 0.6 }, 'o'], [6, { p: 'chvLeafGo', vis: 0.15, gh: 1 }, 'o'], [8, { p: 'chvLeafGo', vis: 0, gh: 0 }, 'h'], [11, { p: 'chvLand', vis: 0.6 }, 'o'], [16, { p: 'chvReady', vis: 1 }, 'o'], [28, 'ready', 'sine']],
    hits: [],
    script: chvStepScript,
    ev: [[3, 'chvLeafStepFx']],
  },
  SD: {
    name: 'Raízes do Juramento', s: 14, a: 20, r: 16, special: true, cd: 250,
    desc: 'Raízes saem do chão atrás dela, passam em arco por cima da cabeça e cravam à frente: acertam baixo e prendem os pés (pular arranca). Cada eco vivo lança mais um arco. Eclipse: três arcos e preso por mais tempo. Floração: maior alcance e duração.',
    anim: [[0, 'ready'], [6, { p: 'chvRootW', gh: 0.2 }, 'o'], [12, { p: 'chvRootW', hip: [-6, -54] }, 'sine'], [16, { p: 'chvRootCall', gh: 0.5 }, 'snap'], [30, 'chvRootCall', 'sine'], [40, 'chvReady', 'o'], [50, 'ready', 'sine']],
    hits: [
      { f: 16, n: 4, box: [150, -74, 120, 74], dmg: 14, stun: 26, bstun: 12, kb: [30, 0], stop: 4, h: 'low', fx: 'chvRoot', sfx: 'chvRoot', chvV: 'n' },
      { f: 22, n: 4, box: [150, -74, 120, 74], dmg: 22, stun: 30, bstun: 14, kb: [20, 0], stop: 7, h: 'low', fx: 'chvRoot', sfx: 'chvRoot', big: 1, chvV: 'n', chvRoot: true, onHit: chvRootHit(90) },
      { f: 16, n: 4, box: [110, -74, 200, 74], dmg: 14, stun: 26, bstun: 12, kb: [30, 0], stop: 4, h: 'low', fx: 'chvRoot', sfx: 'chvRoot', chvV: 'b' },
      { f: 22, n: 4, box: [110, -74, 200, 74], dmg: 22, stun: 30, bstun: 14, kb: [20, 0], stop: 7, h: 'low', fx: 'chvRoot', sfx: 'chvRoot', big: 1, chvV: 'b', chvRoot: true, onHit: chvRootHit(150) },
      { f: 16, n: 3, box: [140, -74, 140, 74], dmg: 12, stun: 26, bstun: 12, kb: [20, 0], stop: 4, h: 'low', fx: 'chvEclipse', sfx: 'chvRoot', chvV: 'e' },
      { f: 21, n: 3, box: [140, -74, 140, 74], dmg: 12, stun: 26, bstun: 12, kb: [20, 0], stop: 4, h: 'low', fx: 'chvEclipse', sfx: 'chvRoot', chvV: 'e' },
      { f: 26, n: 4, box: [140, -74, 140, 74], dmg: 26, stun: 30, bstun: 14, kb: [20, 0], stop: 7, h: 'low', fx: 'chvEclipse', sfx: 'chvRoot', big: 1, chvV: 'e', chvRoot: true, onHit: chvRootHit(120) },
      { f: 27, n: 3, box: [100, -130, 220, 130], dmg: 12, stun: 26, bstun: 10, kb: [20, 0], stop: 4, h: 'mid', fx: 'chvRoot', sfx: 'chvRoot', chvEcho: 1 },
      { f: 30, n: 3, box: [100, -130, 220, 130], dmg: 12, stun: 26, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'chvRoot', sfx: 'chvRoot', chvEcho: 2 },
    ],
    ev: [[12, 'chvRootRise'], [16, 'chvRootArc'], [21, 'chvRootArc'], [26, 'chvRootArc']],
  },
  SU: {
    name: 'Maré Crescente', s: 4, a: 16, r: 18, special: true, cd: 220, inv: [1, 8],
    desc: 'Uma onda de maré lunar (luar, folhas e prata) se curva para cima à frente dela, invulnerável no alto do começo: pega quem pula e lança. Eclipse: a onda sobe e quebra sobre o rival e avança. Floração: cura 40 se acertar.',
    anim: [[0, 'ready'], [3, { p: 'chvTideW', gh: 0.2 }, 'o'], [5, { p: 'chvTide', gh: 0.8 }, 'snap'], [12, 'chvTide'], [16, { p: 'chvTideCrash', gh: 0.5 }, 'o'], [24, { p: 'chvTideCrash', gh: 0.2 }], [38, 'ready', 'sine']],
    hits: [
      { f: 5, n: 4, box: [0, -210, 130, 210], dmg: 18, stun: 26, bstun: 12, kb: [40, -460], akb: [40, -520], stop: 5, h: 'mid', fx: 'chvMoon', sfx: 'chvTide' },
      { f: 10, n: 4, box: [10, -270, 150, 250], dmg: 30, stun: 32, bstun: 14, kb: [60, -1000], akb: [60, -980], stop: 7, h: 'mid', fx: 'chvMoon', sfx: 'chvTide', big: 1, chvV: 'nb', onHit: chvTideHeal },
      { f: 15, n: 5, box: [30, -230, 230, 230], dmg: 34, stun: 30, bstun: 14, kb: [140, 900], akb: [120, 1000], gb: true, stop: 8, h: 'high', fx: 'chvEclipse', sfx: 'chvTide', big: 1, chvV: 'e' },
    ],
    script: chvTideScript,
    ev: [[3, 'chvGroundTouch'], [5, 'chvTideFx'], [15, 'chvTideCrashFx']],
  },
  SB: {
    name: 'Custódia da Lua Verde', s: 10, a: 6, r: 16, special: true, cd: 360,
    desc: 'Recita "Luna viridis, custodia aeternum" e ergue uma cúpula de vidro verde onde está, por 3 s: com ela dentro e fora de golpe de corpo, absorve golpes e projéteis (não agarrões) e protege os ecos. Eclipse: anda com ela. Floração: dura 5 s e aguenta mais.',
    anim: [[0, 'ready'], [4, { p: 'chvRuneW', gh: 0.2 }, 'o'], [10, { p: 'chvWard', gh: 0.4 }, 'snap'], [18, 'chvWard', 'sine'], [26, 'chvReady', 'o'], [32, 'ready', 'sine']],
    hits: [],
    script: chvWardScript,
    ev: [[3, 'chvWardChant'], [10, 'chvWardFx']],
  },
  JS: {
    name: 'Chuva de Pétalas', s: 6, a: 6, r: 14, air: true, special: true, cd: 70, landEnds: true, landLag: 6,
    desc: 'No ar, três pétalas douradas caem em diagonal. Eclipse: cinco pétalas negras de aro verde, cada uma põe uma marca. Floração: as pétalas estouram.',
    anim: [[0, 'chvFall'], [3, { p: 'chvPetalW', gh: 0.2 }, 'o'], [6, { p: 'chvPetal', gh: 0.6 }, 'snap'], [12, 'chvPetal'], [26, { p: 'chvFall', gh: 0 }, 'sine']],
    hits: [],
    script: chvPetalScript,
    ev: [[3, 'chvPetalGather'], [6, 'chvPetalFx']],
  },
  JSD: {
    name: 'Folha que Plana', s: 6, a: 30, r: 8, air: true, special: true, cd: 130, landEnds: true, landLag: 8,
    desc: 'Vira folha e desce em zigue-zague (dá para guiar) e pousa com o calcanhar num anel de lírios. Eclipse: o pouso prende os pés. Floração: cura 30 no pouso.',
    anim: [[0, 'chvFall'], [4, { p: 'chvGlide', gh: 0.3 }, 'o'], [10, { p: 'chvGlide', ln: 14 }, 'sine'], [18, { p: 'chvGlide', ln: -4 }, 'sine'], [26, { p: 'chvHeelDrop', gh: 0.4 }, 'o'], [44, 'chvHeelDrop']],
    hits: [{ f: 8, n: 28, box: [-30, -70, 110, 80], dmg: 34, stun: 24, bstun: 13, kb: [180, -200], akb: [160, 640], gb: true, stop: 7, h: 'high', fx: 'chvLeaf', sfx: 'chvBoot', big: 1 }],
    script: chvGlideScript,
    onLand: chvGlideLand,
    ev: [[4, 'chvLeafPuff']],
  },
  // ---------- Florescer e Sino ----------
  HD: {
    name: 'Florescer da Memória', s: 12, a: 30, r: 10, cd: 420,
    desc: 'Ajoelha e lírios ancestrais brotam em volta: cura 30 aos poucos (45 com pouca vida), limpa lentidão e selo e o anel acerta baixo. Com cinco fragmentos vira a Oferenda à Árvore: 40 quadros vulnerável, uma lua negra e a Herdeira do Eclipse por 8 s.',
    anim: [[0, 'ready'], [6, { p: 'chvStand', hd: 10, gh: 0.2 }, 'o'], [12, { p: 'chvKneel', gh: 0.4 }, 'o'], [30, { p: 'chvKneel', hd: 14 }, 'sine'], [40, 'chvKneel', 'sine'], [52, 'ready', 'o']],
    hits: [],
    script: chvBloomScript,
    ev: [[6, 'chvKneelFx'], [12, 'chvBloomFx']],
  },
  HB: {
    name: 'Sino de Veludo', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'chvBellW', turn: 0.3 }, 'o'], [9, { p: 'chvBell', turn: 1, gh: 0.6 }, 'snap'], [13, { p: 'chvBell', turn: 1.4, gh: 0.3 }], [22, { p: 'chvReady', turn: 2 }, 'o'], [32, { p: 'ready', turn: 2 }, 'sine']],
    hits: [{ f: 9, n: 5, box: [0, -180, 180, 180], dmg: 30, stun: 26, bstun: 14, kb: [0, 0], pullTo: 90, stop: 8, h: 'mid', fx: 'chvLeaf', sfx: 'chvBell', big: 1 }],
    ev: [[5, 'chvBellFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Eclipse da Décima Quarta Lua', super: true, special: true, freeze: 20,
    desc: 'O céu escurece, a ampulheta de Néria para o tempo, treze luas se apagam e sobe a décima quarta, negra de anel esmeralda: plantas impossíveis, os espíritos esquecidos de guarda e o anel que aperta e estoura. Depois, a Herdeira do Eclipse.',
    s: 18, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'chvXCall', gh: 0.3 }, 'o'], [16, { p: 'chvXCall', glow: 1 }, 'sine'], [18, { p: 'chvXOpen', gh: 0.8 }, 'snap'], [28, 'chvXOpen'], [38, 'chvReady', 'o'], [50, 'ready', 'sine']],
    hits: [{ f: 18, n: 8, box: [10, -240, 280, 240], dmg: 10, stun: 40, bstun: 26, kb: [40, -160], stop: 10, h: 'mid', fx: 'chvEclipse', sfx: 'chvXMoon', chip: 20, g: 60, big: 2, cine: 'chvEclipse' }],
    ev: [[2, 'chvXCall'], [18, 'chvXFlash']],
  },
});

// ---------- projéteis ----------
// a crescente: arco de 40 de altura ao longo de 470, atravessa o rival (acerta e segue) e projéteis pequenos
PROJ.chvBlade = {
  life: 160, hits: 2, rehit: 99, w: 70, h: 44, noClash: true, chvSpell: true,
  hit: { dmg: 32, stun: 22, bstun: 12, kb: [220, 0], akb: [220, -320], stop: 6, h: 'mid', fx: 'chvMoon', sfx: 'chvBlade', chip: 3 },
  init(M, P, F) {
    P.v = F.chvVar || 'n'; P.x0 = F.x + F.face * 50; P.y0 = F.y - 112; P.x = P.x0; P.y = P.y0; P.face = F.face;
    P.vx = F.face * CHV_BLADE_V; P.phase = 'go'; P.marks = 1;
    if (P.v === 'e') { P.hits = 3; P.hitOverride = Object.assign({}, projHit(P), { dmg: 26, fx: 'chvEclipse', sfx: 'chvBladeEcl' }); }
  },
  step(M, P) {
    const F = M.fighters[P.owner];
    if (P.phase === 'go') {
      P.x += P.vx * DT;
      let u = Math.abs(P.x - P.x0) / CHV_BLADE_RANGE;
      if (u >= 1) { u = 1; P.x = P.x0 + Math.sign(P.vx) * CHV_BLADE_RANGE; P.phase = P.v === 'e' ? 'stop' : 'end'; P.holdT = 20; }
      P.y = P.y0 - Math.sin(Math.PI * u) * CHV_BLADE_ARC;
    } else if (P.phase === 'stop') {
      if (--P.holdT <= 0) { P.phase = 'back'; P.hitCD = 0; P.hitOverride = Object.assign({}, P.hitOverride, { dmg: 22, kb: [-220, 0] }); P.face = -P.face; }
    } else if (P.phase === 'back') {
      const dx = F.x - P.x;
      P.x += Math.sign(dx) * CHV_BLADE_V * DT; P.y = lerp(P.y, F.y - 112, 0.1); P.vx = Math.sign(dx) * CHV_BLADE_V;
      if (Math.abs(dx) < 40) { killProj(M, P, 'return'); return; }
    } else { killProj(M, P, 'range'); emit(M, 'chvBladeEnd', F, { px: P.x, py: P.y }); return; }
    // projétil grande do rival (mais de 30) para a crescente; os pequenos ela atravessa
    for (const Q of M.projectiles) {
      if (Q.dead || Q.owner === P.owner || PROJ[Q.type].noClash || PROJ[Q.type].solid || projHit(Q).dmg <= 30) continue;
      const p = overlapBox(projBox(P), projBox(Q));
      if (!p) continue;
      killProj(M, P, 'clash'); killProj(M, Q, 'clash');
      emit(M, 'clash', F, { px: p[0], py: p[1] });
      return;
    }
  },
  onContact(M, P, r, A, D) {
    if (r !== 'hit') return;
    chvAddMarks(M, A, P.marks);
    if (P.v === 'b' && !P.burst) {
      P.burst = 1;
      const marks = chvSpendMarks(M, A);
      spawnProjectile(M, A, D, 'chvBurst', { dmg: 30 + CHV_MARK_DMG * marks, r: 90, marks });
    }
  },
};
// anel de lírios em volta de um ponto (Florescer, pousos, Passos com Floração): acertos baixos em sequência
PROJ.chvLily = {
  life: 44, hits: 1, rehit: 12, noClash: true, noReflect: true, chvSpell: true,
  hit: { dmg: 12, stun: 22, bstun: 12, kb: [80, 0], stop: 4, h: 'low', fx: 'chvLily', sfx: 'chvLily' },
  active(P) { return P.t >= 5; },
  init(M, P, F, O, o) {
    P.x = o.x !== undefined ? o.x : F.x; P.y = -36; P.r = o.r || 120; P.dmgs = o.dmg || [12]; P.k = 0; P.hits = P.dmgs.length;
    P.root = o.root || 0; P.face = F.face; P.vx = 0;
    P.hitOverride = Object.assign({}, projHit(P), { dmg: P.dmgs[0] });
  },
  step() {},
  box(P) { return [P.x - P.r, -72, P.r * 2, 72]; },
  onContact(M, P, r, A, D) {
    P.k++;
    if (P.k < P.dmgs.length) P.hitOverride = Object.assign({}, P.hitOverride, { dmg: P.dmgs[P.k] });
    if (r === 'hit' && P.root) chvRoot(M, A, D, P.root, false);
  },
};
// as pétalas: caem em diagonal; na Eclipse cada uma marca; na Floração estouram
PROJ.chvPetal = {
  life: 40, hits: 1, w: 34, h: 30, chvSpell: true,
  hit: { dmg: 12, stun: 18, bstun: 10, kb: [140, -60], akb: [140, 300], stop: 3, h: 'high', fx: 'chvLily', sfx: 'chvLily' },
  init(M, P, F, O, o) {
    const k = o.n > 1 ? o.i / (o.n - 1) : 0.5, a = (24 + k * 34) * DEG;
    P.x = F.x + F.face * (30 + k * 10); P.y = F.y - 100 - k * 20; P.face = F.face; P.v = o.v || 'n';
    P.vx = F.face * Math.cos(a) * 640; P.vy = Math.sin(a) * 640; P.spin = o.i;
    if (P.v === 'e') P.hitOverride = Object.assign({}, projHit(P), { fx: 'chvEclipse' });
  },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; if (P.y >= -6) { killProj(M, P, 'ground'); emit(M, 'chvPetalLand', M.fighters[P.owner], { px: P.x, v: P.v }); } },
  onContact(M, P, r, A, D) {
    if (r !== 'hit') return;
    if (P.v === 'e') chvAddMarks(M, A, 1);
    if (P.v === 'b') spawnProjectile(M, A, D, 'chvBurst', { dmg: 8, r: 50 });
  },
};
// as folhas dos Passos na Eclipse: cortam o caminho por onde ela passou
PROJ.chvLeafCut = {
  life: 14, hits: 3, rehit: 4, noClash: true, noReflect: true, chvSpell: true,
  hit: { dmg: 10, stun: 18, bstun: 8, kb: [60, 0], stop: 3, h: 'mid', fx: 'chvLeaf', sfx: 'chvLeafStep' },
  init(M, P, F, O, o) { P.x0 = Math.min(o.x0, o.x1); P.x1 = Math.max(o.x0, o.x1); P.x = (P.x0 + P.x1) / 2; P.y = -90; P.face = F.face; P.vx = F.face; },
  step() {},
  box(P) { return [P.x0, -170, Math.max(1, P.x1 - P.x0), 160]; },
};

// ---------- cinemática do supremo: Eclipse da Décima Quarta Lua ----------
// 300 quadros. f0 ergue o medalhão; f20 a ampulheta de Néria para a areia; f40 as treze luas se apagam e sobe a
// décima quarta; f80 plantas impossíveis (3×16); f120 os espíritos esquecidos em roda de guarda, as arqueiras disparam
// (4×12); f170 a segunda íris; f190 a Primeira Bruxa abre os olhos na lua negra; f210 o anel esmeralda desce e aperta
// (2×32); f250 a explosão final (104). Total 10 + 48 + 48 + 64 + 104 = 274, mais 12 por fragmento e 14 por marca.
const CHV_X_LEN = 300, CHV_X_FINAL = 250, CHV_X_FINAL_DMG = 104;
const CHV_X_LILY = [80, 88, 96], CHV_X_ARROW = [124, 130, 136, 142], CHV_X_RING = [214, 232];
HOOD_DEF.anims['cine.chvEclipse'] = {
  k: [
    [0, { p: 'chvXOpen', glow: 1 }], [12, { p: 'chvXCall', glow: 1 }, 'o'], [36, { p: 'chvXCall', hd: -26 }, 'sine'],
    [60, { p: 'chvXOpen', glow: 1 }, 'o'], [100, { p: 'chvXOpen', hd: -18, hF: [52, -36] }, 'sine'], [118, { p: 'chvWard', glow: 1 }, 'o'],
    [160, { p: 'chvWard', hd: -10 }, 'sine'], [176, { p: 'chvXCall', glow: 1 }, 'o'], [206, { p: 'chvXCall', hd: -28 }, 'sine'],
    [214, { p: 'chvXOpen', hF: [56, -20], glow: 1 }, 'snap'], [244, { p: 'chvXOpen', hF: [58, -10] }, 'sine'], [CHV_X_FINAL, { p: 'chvRune', glow: 1 }, 'snap'],
    [272, { p: 'chvRuneEnd', glow: 0.6 }, 'o'], [CHV_X_LEN, 'chvReady', 'sine'],
  ],
  blend: 2,
};
CINE.chvEclipse = {
  len: CHV_X_LEN, aAnim: 'cine.chvEclipse',
  vAnim: [[0, 'cineHit'], [20, 'airHit'], [76, 'cineHeld'], [204, 'cineSpin'], [CHV_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    chvInit(M, A);
    const f = A.face, lim = chvLim() - 60;
    const ax = clamp(A.x, -lim + 220, lim - 220), vx = ax + f * 210;
    emit(M, 'chvXSetup', A, { target: D.slot, cx: (ax + vx) / 2, side: f });
    return {
      a: [[0, A.x, 0], [30, ax, 0, 'io'], [CHV_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [20, vx, -60, 'o'], [76, vx, -40, 'sine'], [120, vx, -90, 'sine'], [200, vx, -120, 'sine'], [230, vx, -150, 'sine'], [CHV_X_FINAL - 1, vx, -170, 'o']],
    };
  },
  events: [
    [1, 'chvXRaise'], [20, 'chvXGlass'], [40, 'chvXMoons'], [76, 'chvXBloom'],
    ...CHV_X_LILY.map(f => [f, 'dmg', { dmg: 16, fx: 'chvLily', sfx: 'chvLily', big: 1 }]),
    [116, 'chvXSpirits'], ...CHV_X_ARROW.map(f => [f, 'dmg', { dmg: 12, fx: 'chvMoon', sfx: 'chvXSpirit' }]),
    [170, 'chvXIris'], [190, 'chvXEyes'], [206, 'chvXRing'],
    ...CHV_X_RING.map(f => [f, 'dmg', { dmg: 32, fx: 'chvEclipse', sfx: 'chvWardCrack', big: 1 }]),
    [CHV_X_FINAL - 6, 'chvXBurst'], [270, 'chvXHeir'],
  ],
  // os fragmentos dourados e as marcas viram dano extra logo antes do final; no fim, a Herdeira e a lua negra
  step(M, A, D, f) {
    if (f === CHV_X_FINAL - 1) {
      const bonus = 12 * (A.chvFrag || 0) + 14 * chvMarkVal(A);
      if (bonus && D.hp > 1) {
        const dmg = Math.min(bonus, D.hp - 1);
        D.hp -= dmg; D.comboDmg += dmg;
        emit(M, 'chvXBonus', A, { target: D.slot, dmg, frag: A.chvFrag, marks: A.chvMarks, px: D.x, py: D.y - 110 });
      }
      A.chvFrag = 0; chvSpendMarks(M, A);
    }
    if (f === CHV_X_LEN - 2) {
      A.chvHeir = CHV_HEIR_T; A.chvHeirs++; A.chvUnstable = 0;
      if (A.chvLost < CHV_LOST_MAX) A.chvLost++;
      emit(M, 'chvHeirStart', A, { lost: A.chvLost, by: 'X' });
    }
  },
  final: { f: CHV_X_FINAL, hit: { dmg: CHV_X_FINAL_DMG, stun: 44, kb: [300, -500], akb: [320, -620], gb: true, stop: 20, h: 'high', fx: 'chvXFinal', sfx: 'chvXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.92], [40, 'mid', 0.74], [76, 'victim', 1.05], [116, 'mid', 0.8], [170, 'attacker', 1.5], [190, 'mid', 0.7],
    [206, 'victim', 1.0], [CHV_X_FINAL, 'victim', 1.25], [262, 'mid', 0.85], [CHV_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Sem eco vivo, bloqueia mais do que o normal (é assim que os ecos nascem). Com eco vivo, fica entre o rival e ele,
// levanta a Custódia contra projétil ou quando o rival corre para o eco, e usa os Passos para voltar quando o rival dá a
// volta. Enquanto a Oferenda ainda cabe no round, guarda a barra e junta lembranças: apara de vez em quando (o eco do
// aparo firma em 60 quadros) e bloqueia mais. Com cinco fragmentos: recua até abrir 200 de distância (ou espera o rival
// cair ou voar longe), salta por cima dele se estiver encurralada, e faz a Oferenda se tiver mais de 30% de vida; senão
// gasta a Floração na Lâmina ou na Maré.
// o golpe do rival que está para bater perto dela: quadros até o próximo acerto (ou -1)
function chvAiIncoming(O, dist) {
  if (O.st !== 'attack') return -1;
  const omv = moveOf(O);
  if (!omv || omv.air || dist >= 220 || O.mf >= omv.s + 2) return -1;
  const next = omv.hits.find(h => h.f >= O.mf);
  return (next ? next.f : omv.s) - O.mf;
}
function chvAiOffer(AI, M, F, O, dist, canOffer) {
  const R = () => aiRand(AI), cd = id => F.cd[id] > 0;
  const down = O.st === 'down' || O.st === 'getup' || O.st === 'koDown';
  // 40 quadros vulnerável: com o rival no chão, voando longe, ou longe e sem vir correndo (quem vem de dash pune)
  const rush = O.st === 'dash' || O.st === 'run' || O.st === 'attack' || O.st === 'airdash';
  const flung = (O.st === 'hitstun' || O.st === 'juggle') && dist >= 140;
  if (canOffer && !cd('HD') && (down || flung || (dist >= 180 && !rush))) return aiPress(AI, F, 'HD');
  // a decisão é firme: com a Oferenda possível (ou a recarga do ↓ pesado quase pronta), ela não deixa a IA comum gastar
  // os cinco num especial qualquer
  if (canOffer && (F.cd.HD || 0) < 240) {
    if (O.st === 'attack' && dist < 220) { AI.plan = [{ bits: IN.BLOCK, n: 8 }]; return IN.BLOCK; }
    // encurralada, recuar não abre espaço: salta por cima do rival
    const wall = Math.abs(F.x) > chvLim() - 50 && sgn(O.x - F.x) === -sgn(F.x);
    if (wall && dist < 200 && O.y > -40) { const f = fwdBit(F); AI.plan = [{ bits: IN.UP | f, n: 3 }, { bits: f, n: 16 }]; return IN.UP | f; }
    const b = backBit(F); AI.plan = [{ bits: b, n: 6 + Math.floor(R() * 6) }]; return b;
  }
  if (dist > 200 && dist < 560 && !cd('SN') && R() < 0.06) return aiPress(AI, F, 'SN');
  if (dist < 200 && !cd('SU') && R() < 0.05) return aiPress(AI, F, 'SU');
  return undefined;
}
function chvAiHook(AI, M, F, O, dist) {
  if (F.chvRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), echoes = chvEchoes(M, F), cd = id => F.cd[id] > 0;
  const canOffer = F.chvLost < CHV_LOST_MAX && !F.chvHeir && !F.chvUnstable && F.hp > F.hpMax * 0.3;
  // junta lembranças para a Oferenda (com vida para pagar os 40 quadros dela)
  const farm = canOffer && F.hp > F.hpMax * 0.35;
  // guarda a barra enquanto junta lembranças (o supremo zera os fragmentos); o supremo que mata continua (a regra de
  // golpe fatal da IA comum não depende do superUse). Só mexe na configuração desta IA
  if (AI.chvSuper0 === undefined) AI.chvSuper0 = AI.cfg.superUse;
  const hold = farm && F.chvFrag >= 1;
  AI.cfg.superUse = hold ? 0 : AI.chvSuper0;
  if (!hold && F.meter >= 100 && dist < 260 && R() < 0.06) return IN.SUPER;
  // com os cinco, a escolha da Oferenda vem antes de tudo (até do anti-aéreo, que gastaria a Floração na Maré)
  if (F.chvFrag >= CHV_FRAG_MAX && !F.chvHeir && !F.chvUnstable) {
    const bits = chvAiOffer(AI, M, F, O, dist, canOffer);
    if (bits !== undefined) return bits;
  }
  if (O.y < -90 && O.vy < 300 && dist < 210 && !cd('SU') && R() < 0.12) return aiPress(AI, F, 'SU');
  const proj = M.projectiles.some(P => !P.dead && P.owner === O.slot && !PROJ[P.type].noClash && Math.abs(P.x - F.x) < 320 && sgn(F.x - P.x) === sgn(P.vx || P.face));
  const toHit = chvAiIncoming(O, dist), coming = toHit >= 0;
  // o aparo é a lembrança que firma mais rápido: apara de vez em quando o golpe que ainda vai demorar a bater
  if (farm && echoes.length < CHV_ECHO_MAX && toHit > PARRY_WIN + 1 && R() < 0.5) { AI.parryAt = M.frame + Math.max(0, toHit - 3 - Math.floor(R() * 3)); return 0; }
  if (echoes.length) {
    const E = echoes[0], foeSide = sgn(O.x - E.x), herSide = sgn(F.x - E.x);
    if ((proj || (O.st === 'run' && Math.abs(O.x - E.x) < 260)) && !cd('SB') && R() < 0.2) return aiPress(AI, F, 'SB');
    // juntando lembranças, com o rival chegando perto do eco: a cúpula cobre o eco (eco sob a Custódia não quebra)
    if (farm && Math.abs(O.x - E.x) < 240 && Math.abs(F.x - E.x) < 60 && !cd('SB') && R() < 0.15) return aiPress(AI, F, 'SB');
    if (foeSide && herSide && foeSide !== herSide && !cd('SF') && R() < 0.2) return aiPress(AI, F, 'SF');
    // com eco vivo, o golpe limpo nela racha o eco: bloqueia (mais ainda quando junta lembranças para a Oferenda)
    if (coming && R() < (farm ? 0.6 : 0.35)) { AI.plan = [{ bits: IN.BLOCK, n: 10 + Math.floor(R() * 6) }]; return IN.BLOCK; }
  } else if (coming && R() < (farm ? 0.6 : 0.42)) {
    // sem eco: bloqueia o golpe que vem perto (é assim que os ecos nascem)
    AI.plan = [{ bits: IN.BLOCK, n: 10 + Math.floor(R() * 8) }]; return IN.BLOCK;
  }
  if (proj && !cd('SB') && R() < 0.06) return aiPress(AI, F, 'SB');
  if (dist > 240 && dist < 560 && !cd('SN') && R() < 0.035) return aiPress(AI, F, 'SN');
  if (dist > 150 && dist < 300 && !cd('SD') && R() < 0.02) return aiPress(AI, F, 'SD');
  if (F.hp < F.hpMax * 0.45 && dist > 300 && !cd('HD') && F.chvHealed < CHV_HEAL_CAP && R() < 0.03) return aiPress(AI, F, 'HD');
  return undefined;
}

AI_PLUS.hood = {
  plan: 'zoner', range: 200, keep: 260,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'HF'], far: ['SN', 'SD'], mid: ['SN', 'HF', 'SD', 'H'], approach: ['HF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: chvAiHook,
};
