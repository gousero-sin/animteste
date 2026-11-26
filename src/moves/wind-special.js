// Monge do Vento — especiais, ↓ e ← pesado, aéreos com especial, o supremo e a IA. Cada um diz em palavras para onde
// sopra (o sopro decide se soma Força ou vira o vento):
//   especial      Lufada do Tessen      lâmina de ar larga (720; a favor até 880, contra até 432) · empurra
//   → especial    Estouro de Proa       avança 110 (a Vela soma) e abre o tessen no peito · empurra; Força 9+ a favor: quica
//   ↓ especial    Ancorar               crava o tessen e aguenta um golpe; segurou: Força +2 e ancorado (o vento não cai);
//                                       o tessen sai do chão (30; ancorado 50 e quica) · empurra, nunca vira
//   ↑ especial    Meia-Lua do Tessen    anti-aéreo sem giro e sem subir: o arco de ferro a 45° à frente · ergue
//   ← especial    Vela à Ré             abre o tessen atrás como vela, é soprado 200 para trás e solta uma Lufada curta
//   ↓ pesado      Varrida de Través     rasteira em dois tempos; Força 6+: o segundo derruba · empurra
//   ← pesado      Bordada               passo para trás e corte de revés que puxa um pouco · puxa (a Virada de meia
//                                       distância)
//   no ar         Asa de Ferro          lâmina de ar curta e recuo
//   no ar ↓       Âncora que Cai        desce reto de ponta; no chão o tessen abre e solta a rajada rasteira só no rumo
//   supremo       Cavalo do Vento       CINE.vntLungta
'use strict';

const VNT_X_LEN = 300, VNT_X_FINAL = 230, VNT_X_OPEN = 6, VNT_X_FINAL_DMG = 134, VNT_X_PER_FORCA = 4, VNT_X_AFTER = 6;
// as quatro rajadas: [quadro, dano, ponto cardeal, cor da bandeira]
const VNT_X_GUSTS = [[60, 26, 'leste', 0], [92, 30, 'sul', 2], [124, 34, 'oeste', 1], [156, 38, 'norte', 3]];
// total: 6 (o toque que abre) + 26 + 30 + 34 + 38 + 134 (o cavalo) = 268; mais 4 por ponto de Força que havia antes
const VNT_X_TOTAL = VNT_X_OPEN + VNT_X_GUSTS.reduce((s, g) => s + g[1], 0) + VNT_X_FINAL_DMG;

Object.assign(VNT_DEF.poses, vntPoses({
  // a Lufada: o tessen aberto recolhe no ombro de trás e corta horizontal
  vntGustW: { hip: [-10, -76], ln: -4, hd: -2, hF: [-10, -24], hB: [24, 6], fF: [36, 0], fB: [-46, 0], pa: -170, aux: 1, glow: 0.3 },
  vntGustCut: { hip: [16, -72], ln: 20, hd: -10, hF: [62, -16], hB: [-30, 12], fF: [52, 0], fB: [-38, -4], pa: 10, aux: 1, glow: 0.8 },
  vntGustEnd: { hip: [12, -72], ln: 14, hd: -8, hF: [48, 6], hB: [-26, 14], fF: [50, 0], fB: [-38, 0], pa: 40, aux: 0.6 },
  // estouro de proa: de ponta, rente, o corpo atrás; no peito do rival o leque estoura aberto
  vntBowW: { hip: [-16, -64], ln: 24, hd: -10, hF: [10, 10], hB: [-30, 2], fF: [30, 0], fB: [-56, 0], pa: 0 },
  vntBowRam: { hip: [24, -60], ln: 44, hd: -20, hF: [62, -2], hB: [-44, -8], fF: [64, 0], fB: [-58, -12], pa: 0, glow: 0.6 },
  vntBowBurst: { hip: [24, -62], ln: 36, hd: -16, hF: [62, -12], hB: [-40, -14], fF: [66, 0], fB: [-54, -8], pa: -14, aux: 1, glow: 1 },
  // ancorar: o tessen cravado, o peso todo na base
  vntAnchorW: { hip: [-4, -70], ln: 4, hd: -4, hF: [20, -46], hB: [16, -20], fF: [44, 0], fB: [-48, 0], pa: -90, glow: 0.2 },
  vntAnchorUp: { hip: [14, -80], ln: 2, hd: -12, hF: [56, -32], hB: [-24, 12], fF: [56, 0], fB: [-44, 0], pa: -50, aux: 1, glow: 1 },
  // meia-lua do tessen: o arco de ferro do pé da frente até acima da cabeça, a 45° à frente (sem girar, sem subir)
  vntMoonW: { hip: [-8, -64], ln: 22, hd: -6, hF: [22, 44], hB: [-26, 18], fF: [42, 0], fB: [-44, 0], pa: 120, aux: 1 },
  vntMoonA: { hip: [4, -72], ln: 12, hd: -14, hF: [52, 14], hB: [-30, 12], fF: [46, 0], fB: [-42, 0], pa: 20, aux: 1, glow: 0.6 },
  vntMoonB: { hip: [8, -80], ln: -6, hd: -24, hF: [42, -46], hB: [-32, 4], fF: [46, 0], fB: [-40, 0], pa: -48, aux: 1, glow: 1 },
  vntMoonEnd: { hip: [4, -80], ln: -10, hd: -18, hF: [18, -60], hB: [-30, 6], fF: [44, 0], fB: [-40, 0], pa: -96, aux: 0.6 },
  // vela à ré: o tessen aberto atrás como vela, o corpo tomba para a frente e desliza para trás
  vntSternW: { hip: [-4, -74], ln: 10, hd: -6, hF: [8, -30], hB: [16, 8], fF: [40, 0], fB: [-44, 0], pa: -120, aux: 0.6 },
  vntStern: { hip: [-14, -70], ln: 24, hd: -12, hF: [-40, -36], hB: [26, 6], fF: [44, 0], fB: [-30, -6], pa: -160, aux: 1, glow: 0.4 },
  vntSternCut: { hip: [6, -72], ln: 14, hd: -10, hF: [60, -14], hB: [-26, 12], fF: [46, 0], fB: [-40, 0], pa: 8, aux: 1, glow: 0.7 },
  // varrida de través: baixo, o tessen fechado raspando o chão em dois tempos
  vntRakeW: { hip: [-6, -50], ln: 30, hd: -6, hF: [-12, 40], hB: [26, 20], fF: [40, 0], fB: [-44, 0], pa: 170 },
  vntRakeA: { hip: [12, -42], ln: 40, hd: -12, hF: [56, 48], hB: [-26, 18], fF: [60, 0], fB: [-42, 0], pa: 10, glow: 0.4 },
  vntRakeB: { hip: [18, -38], ln: 44, hd: -14, hF: [10, 52], hB: [-30, 16], fF: [104, -4], fB: [-36, 0], pa: 150, glow: 0.6 },
  // bordada: o passo para trás e o revés aberto
  vntTackW: { hip: [-18, -76], ln: -10, hd: 4, hF: [-22, -6], hB: [24, 10], fF: [26, 0], fB: [-52, 0], pa: -170, aux: 0.6 },
  vntTack: { hip: [10, -72], ln: 16, hd: -10, hF: [62, -4], hB: [-30, 10], fF: [50, 0], fB: [-40, -2], pa: 30, aux: 1, glow: 0.6 },
  vntTackEnd: { hip: [6, -74], ln: 10, hd: -8, hF: [40, 16], hB: [-26, 14], fF: [46, 0], fB: [-40, 0], pa: 70, aux: 0.6 },
  // asa de ferro: no ar, o corte horizontal
  vntWingW: { hip: [0, -90], ln: -10, hd: 0, hF: [-12, -20], hB: [26, 0], fF: [20, -40], fB: [-10, -22], pa: -170, aux: 1 },
  vntWing: { hip: [0, -88], ln: 18, hd: -10, hF: [62, -6], hB: [-30, 6], fF: [26, -38], fB: [-14, -16], pa: 6, aux: 1, glow: 0.7 },
  // âncora que cai: de ponta para baixo, o tessen fechado como a pata da âncora
  vntDropW: { hip: [0, -92], ln: -16, hd: 10, hF: [18, -52], hB: [-4, -40], fF: [18, -42], fB: [-14, -28], pa: -90 },
  vntDrop: { hip: [0, -90], ln: 8, hd: 10, hF: [18, 46], hB: [-18, -30], fF: [12, -10], fB: [-10, -18], pa: 90, glow: 0.8 },
  vntDropLand: { hip: [0, -48], ln: 30, hd: -6, hF: [56, 30], hB: [-34, 10], fF: [40, 0], fB: [-42, 0], pa: 0, aux: 1, glow: 0.6 },
  // supremo: crava o tessen e junta as mãos; abre os braços quando o cavalo passa
  vntXPlant: { hip: [0, -78], ln: 14, hd: 4, hF: [26, 50], hB: [18, 32], fF: [34, 0], fB: [-36, 0], pa: 90, glow: 0.5 },
  vntXPray: { hip: [0, -86], ln: 2, hd: 4, hF: [14, -18], hB: [12, -16], fF: [30, 0], fB: [-30, 0], pa: -90, glow: 0.7 },
  vntXPoint: { hip: [-4, -84], ln: -4, hd: -12, hF: [56, -30], hB: [-8, -20], fF: [34, 0], fB: [-34, 0], pa: -40, aux: 1, glow: 1 },
  vntXWide: { hip: [0, -90], ln: -10, hd: -20, hF: [40, -52], hB: [-40, -50], fF: [30, 0], fB: [-30, 0], pa: -80, aux: 1, glow: 1 },
}));

Object.assign(MOVES.wind, {
  SN: {
    name: 'Lufada do Tessen', s: 10, a: 3, r: 20, special: true,
    desc: 'Um corte horizontal do tessen solta uma lâmina de ar larga que empurra. A favor do vento voa até 880; contra, emperra até 432.',
    anim: [[0, 'ready'], [5, { p: 'vntGustW', gh: 0.2 }, 'o'], [8, { p: 'vntGustW', hip: [-12, -76] }], [10, { p: 'vntGustCut', gh: 0.8 }, 'snap'], [14, 'vntGustCut'], [21, 'vntGustEnd', 'o'], [33, 'ready', 'sine']],
    proj: [[11, 'vntGust']],
    ev: [[5, 'vntFanOpenFx'], [10, 'vntGustFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Estouro de Proa', s: 8, a: 8, r: 18, special: true,
    desc: 'Avança como a proa (a Vela soma) com o tessen fechado de ponta e o abre no peito do rival: empurra longe. Com Força 9 ou mais e a favor do vento, ele quica na parede.',
    anim: [[0, 'ready'], [4, { p: 'vntBowW', gh: 0.3 }, 'o'], [8, { p: 'vntBowRam', gh: 1 }, 'snap'], [11, { p: 'vntBowRam', gh: 0.9 }], [13, { p: 'vntBowBurst', gh: 0.8 }, 'snap'], [18, 'vntBowBurst'], [24, { p: 'vntThrustEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [7, 0], [8, 1000], [14, 700], [19, 0]],
    hits: [{ f: 9, n: 7, seg: VNT_ARM, pad: 26, dmg: 58, stun: 26, bstun: 14, kb: [600, -120], stop: 8, h: 'mid', fx: 'vntBurst', sfx: 'vntHeavy', big: 1, chip: 4 }],
    ev: [[4, 'vntSailFx'], [8, 'vntRushFx'], [13, 'vntFanOpenFx']],
    cancel: ['X'], cw: [12, 28],
  },
  SD: {
    name: 'Ancorar', s: 22, a: 4, r: 16, special: true, cd: 150,
    desc: 'Crava o tessen no chão e firma o corpo como mastro: aguenta um golpe sem reagir. Se aguentar, Força +2 e o vento não cai por três segundos; no fim o tessen sai do chão num golpe curto que empurra (mais forte e quica se ancorou). Nunca vira o vento.',
    anim: [[0, 'ready'], [3, { p: 'vntAnchorW', gh: 0.2 }, 'o'], [6, { p: 'vntAnchor', sq: 0.92 }, 'snap'], [10, { p: 'vntAnchor', sq: 1 }, 'o'], [20, { p: 'vntAnchor', hd: 6 }, 'sine'],
      [22, { p: 'vntAnchorUp', gh: 0.8 }, 'snap'], [26, 'vntAnchorUp'], [32, { p: 'vntGustEnd', gh: 0 }, 'o'], [42, 'ready', 'sine']],
    armor: [3, 20],
    hits: [{ f: 22, n: 4, box: [0, -170, 140, 170], dmg: 30, stun: 24, bstun: 13, kb: [420, -160], stop: 7, h: 'mid', fx: 'vntHeavy', sfx: 'vntAnchor', big: 1, vnt: 'out', vntNoTurn: true }],
    ev: [[6, 'vntAnchorFx'], [22, 'vntAnchorPull']],
    cancel: ['X'], cw: [22, 34],
  },
  SU: {
    name: 'Meia-Lua do Tessen', s: 5, a: 9, r: 18, special: true,
    desc: 'Anti-aéreo sem giro e sem subir: o tessen aberto corta uma meia-lua de ferro do pé da frente até acima da cabeça, a 45° à frente, invulnerável no começo. Ergue.',
    anim: [[0, 'ready'], [3, { p: 'vntMoonW', gh: 0.2 }, 'o'], [5, { p: 'vntMoonA', gh: 0.9 }, 'snap'], [8, { p: 'vntMoonA', gh: 0.9, pa: -10 }, 'l'], [10, { p: 'vntMoonB', gh: 1 }, 'snap'],
      [14, { p: 'vntMoonB', pa: -60 }], [22, { p: 'vntMoonEnd', gh: 0.2 }, 'o'], [32, 'ready', 'sine']],
    inv: [1, 5],
    hits: [
      { f: 5, n: 4, seg: [['eF', 'hF', 'sigil']], pad: 30, dmg: 24, stun: 26, bstun: 12, kb: [80, -620], akb: [100, -700], stop: 5, h: 'mid', fx: 'vntUp', sfx: 'vntSnap', vnt: 'up' },
      { f: 10, n: 4, seg: [['eF', 'hF', 'sigil']], pad: 30, dmg: 30, stun: 30, bstun: 13, kb: [160, -820], akb: [180, -860], stop: 7, h: 'mid', fx: 'vntUp', sfx: 'vntSweep', big: 1, vnt: 'up' },
    ],
    ev: [[5, 'vntCrescentFx'], [10, 'vntCrescentFx']],
    cancel: ['X'], cw: [10, 26],
  },
  SB: {
    name: 'Vela à Ré', s: 4, a: 15, r: 16, special: true, cd: 120,
    desc: 'Abre o tessen atrás como uma vela e é soprado 200 para trás (a Vela soma se o vento sopra para trás), quase intocável; no fim o leque volta e solta uma Lufada curta que empurra.',
    anim: [[0, 'ready'], [2, { p: 'vntSternW', gh: 0.2 }, 'o'], [4, { p: 'vntStern', gh: 0.8 }, 'snap'], [14, { p: 'vntStern', gh: 0.6, hip: [-16, -68] }], [16, { p: 'vntSternW', gh: 0.4 }, 'o'],
      [18, { p: 'vntSternCut', gh: 0.8 }, 'snap'], [24, 'vntSternCut'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, -1000], [12, -800], [17, 0]],
    pinv: [4, 14],
    proj: [[18, 'vntGustShort']],
    hits: [],
    ev: [[4, 'vntSailFx'], [18, 'vntGustFx']],
    cancel: ['X'], cw: [18, 30],
  },
  // varrida de través: dois tempos rasteiros com o tessen fechado; Força 6+: o segundo derruba (vntModHit)
  HD: {
    name: 'Varrida de Través', s: 9, a: 12, r: 18,
    desc: 'Rasteira em dois tempos com o tessen fechado raspando o chão, as duas baixas, que empurram. Com Força 6 ou mais o segundo tempo derruba.',
    anim: [[0, 'ready'], [5, { p: 'vntRakeW', gh: 0.2 }, 'o'], [9, { p: 'vntRakeA', gh: 0.8 }, 'snap'], [13, 'vntRakeA'], [15, { p: 'vntRakeW', hip: [6, -46], gh: 0.4 }, 'o'], [17, { p: 'vntRakeB', gh: 1 }, 'snap'],
      [22, 'vntRakeB'], [30, 'vntSweepW', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [6, 220], [10, 80], [15, 260], [19, 0]],
    hits: [
      { f: 9, n: 3, seg: VNT_FAN, pad: 24, dmg: 28, stun: 22, bstun: 12, kb: [140, 0], stop: 4, h: 'low', fx: 'vntKick', sfx: 'vntSweep' },
      { f: 17, n: 4, seg: [VNT_LEG, VNT_FAN], pad: 22, dmg: 32, stun: 24, bstun: 13, kb: [260, 0], stop: 7, h: 'low', fx: 'vntHeavy', sfx: 'vntSweep', big: 1 },
    ],
    ev: [[9, 'vntSweepFx'], [17, 'vntSweepFx']],
    cancel: ['S', 'X'], cw: [17, 30],
  },
  // bordada: o passo de 90 para trás e o revés de tessen aberto que puxa um pouco (sem pullTo)
  HB: {
    name: 'Bordada', s: 13, a: 4, r: 18,
    desc: 'Passo largo para trás e corte de revés com o tessen aberto, que puxa o rival um pouco: vira o vento para o lado do monge.',
    anim: [[0, 'ready'], [3, { p: 'vntTackW', gh: 0.3 }, 'o'], [10, { p: 'vntTackW', hip: [-20, -74] }, 'sine'], [13, { p: 'vntTack', gh: 1 }, 'snap'], [17, 'vntTack'], [24, 'vntTackEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [2, -700], [9, -500], [11, 0], [12, 420], [15, 200], [17, 0]],
    hits: [{ f: 13, n: 4, seg: VNT_ARM, pad: 28, dmg: 42, stun: 26, bstun: 14, kb: [-140, 0], stop: 7, h: 'mid', fx: 'vntPull', sfx: 'vntTurn', big: 1 }],
    ev: [[3, 'vntSailFx'], [13, 'vntPullFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Asa de Ferro', s: 6, a: 4, r: 16, air: true, special: true, landLag: 6,
    desc: 'No ar, um corte horizontal do tessen solta uma lâmina de ar curta que empurra, e o tranco o leva um pouco para trás.',
    anim: [[0, 'vntFall'], [3, { p: 'vntWingW', gh: 0.2 }, 'o'], [6, { p: 'vntWing', gh: 0.8 }, 'snap'], [12, { p: 'vntWing', gh: 0.4 }], [26, { p: 'vntFall', gh: 0 }, 'sine']],
    impulse: [[7, -180, -360]],
    proj: [[7, 'vntGustAir']],
    ev: [[6, 'vntGustFx']],
  },
  JSD: {
    name: 'Âncora que Cai', s: 7, a: 30, r: 10, air: true, special: true, landEnds: true, landLag: 8,
    desc: 'Desce reto com o tessen fechado de ponta, como âncora. No chão o leque abre de lado e solta uma rajada rasteira que empurra só para o lado em que o vento sopra (sempre a favor).',
    anim: [[0, 'vntFall'], [4, { p: 'vntDropW', gh: 0.3 }, 'o'], [7, { p: 'vntDrop', gh: 1 }, 'snap'], [30, { p: 'vntDrop', gh: 0.7 }], [40, { p: 'vntFall', gh: 0 }, 'sine']],
    impulse: [[7, 1400, 0]],
    hits: [{ f: 7, n: 30, seg: VNT_ARM, pad: 24, dmg: 34, stun: 22, bstun: 13, kb: [220, -200], akb: [160, 700], gb: true, stop: 7, h: 'high', fx: 'vntPierce', sfx: 'vntHeavy', big: 1, chip: 3 }],
    ev: [[4, 'vntCoilFx'], [7, 'vntDropFx']],
    onLand(M, F) {
      const O = M.fighters[1 - F.slot];
      spawnProjectile(M, F, O, 'vntFloorGust', {});
      emit(M, 'mvfx', F, { name: 'vntFloorGustFx', o: { rumo: F.vntRumo || F.face }, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Cavalo do Vento', super: true, special: true, freeze: 20,
    desc: 'Crava o tessen e junta as mãos: o cordão se multiplica em cinco cordões de bandeiras, o céu vira céu de altitude, o vento ergue o rival, quatro rajadas dos quatro pontos cardeais o enrolam nas cores das bandeiras e o Cavalo do Vento passa por dentro dele. Mais forte quanto mais Força havia.',
    s: 16, a: 8, r: 24,
    anim: [[0, 'ready'], [4, { p: 'vntGustW', gh: 0.3 }, 'o'], [10, { p: 'vntDash', gh: 0.6, glow: 1 }, 'o'], [16, { p: 'vntBowRam', gh: 1, glow: 1 }, 'snap'], [22, { p: 'vntBowBurst', gh: 0.8 }], [32, { p: 'vntBrake', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    // agacha no flash e dispara ainda com o tempo parado; para rente ao rival
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) chaseTo(F, O, 46, 1500);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 8, seg: [VNT_ARM, VNT_LEG_HIP], pad: 30, dmg: VNT_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'vntBurst', sfx: 'vntHeavy', chip: 24, g: 60, big: 2, cine: 'vntLungta', vnt: 'up' }],
    ev: [[2, 'vntXCall'], [8, 'vntSailFx'], [16, 'vntFanOpenFx']],
  },
});

// a rajada rasteira da Âncora que Cai: de 0 a 160 só para o lado do rumo, baixa, sempre a favor (o vx do projétil é o rumo)
PROJ.vntFloorGust = {
  life: 6, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 24, stun: 22, bstun: 12, kb: [360, -60], akb: [300, -300], stop: 6, h: 'low', fx: 'vntGust', sfx: 'vntGust', vnt: 'out' },
  init(M, P, F) { P.rumo = F.vntRumo || F.face || 1; P.x = F.x; P.y = -24; P.vx = P.rumo; P.face = P.rumo; },
  step() {},
  box(P) { return [P.rumo > 0 ? P.x : P.x - 160, -60, 160, 60]; },
};

// ---------- cinemática do supremo: Cavalo do Vento ----------
VNT_DEF.anims['cine.vntLungta'] = {
  k: [
    // crava o tessen e junta as mãos
    [0, { p: 'vntBowBurst', gh: 0.6 }], [8, { p: 'vntXPlant', sq: 0.94, gh: 0.3 }, 'o'], [14, { p: 'vntXPlant', sq: 1 }, 'o'], [26, 'vntXPray', 'sine'],
    // cada rajada: o braço aponta o ponto cardeal de onde ela vem e volta à prece
    ...VNT_X_GUSTS.flatMap(([f], i) => [[f - 10, { p: 'vntXPoint', hF: i % 2 ? [-20, -56] : [56, -30], pa: i % 2 ? -120 : -40 }, 'o'], [f + 4, { p: 'vntXPray', glow: 1 }, 'sine']]),
    // o cavalo se forma e vem do fundo: os braços se abrem
    [172, { p: 'vntXPray', glow: 1 }, 'sine'], [190, { p: 'vntXWide', gh: 0.5 }, 'o'], [VNT_X_FINAL - 4, { p: 'vntXWide', hd: -26 }, 'sine'], [VNT_X_FINAL, { p: 'vntXPoint', gh: 1 }, 'snap'],
    [250, { p: 'vntOpen', gh: 0.2 }, 'o'], [270, { p: 'vntBow', aux: 0 }, 'sine'], [VNT_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.vntLungta = {
  len: VNT_X_LEN, aAnim: 'cine.vntLungta',
  vAnim: [[0, 'cineHit'], [24, 'airHit'], [56, 'cineSpin'], [164, 'cineHeld'], [VNT_X_FINAL - 6, 'airHit']],
  setup(M, A, D) {
    vntInit(M, A, D);
    A.vntXForca = A.vntForca;
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 260, lim - 260), ax = vx - f * 190;
    emit(M, 'vntXSetup', A, { target: D.slot, cx: vx, side: f, forca: A.vntForca });
    const sway = (k, s) => vx + f * s * (k % 2 ? -26 : 26);
    return {
      a: [[0, A.x, 0], [10, ax, 0, 'o'], [VNT_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [24, vx, -90, 'o'], [52, vx, -210, 'sine'],
        // cada rajada torce o rival de um lado
        ...VNT_X_GUSTS.flatMap(([g], k) => [[g, sway(k, 1), -230 - k * 14, 'o'], [g + 14, vx, -220 - k * 14, 'sine']]),
        [200, vx, -250, 'sine'], [VNT_X_FINAL - 1, vx, -220, 'sine']],
    };
  },
  events: [
    [2, 'vntXFlags'], [14, 'vntXSky'],
    ...VNT_X_GUSTS.map(([f, , dir, c]) => [f - 6, 'vntXGust', { dir, c }]),
    ...VNT_X_GUSTS.map(([f, dmg, , c]) => [f, 'dmg', { dmg, fx: 'vntWrap', sfx: 'vntXGust', big: 1, c }]),
    [170, 'vntXHorse'], [VNT_X_FINAL - 8, 'vntXCharge'], [VNT_X_FINAL + 30, 'vntXSettle'],
  ],
  // mais 4 por ponto de Força que havia antes (no quadro do cavalo, antes do golpe final; o nocaute fica com ele)
  // e, no fim, o rumo do monge para o rival com Força 6
  step(M, A, D, f) {
    // o bônus entra pelo mesmo caminho das rajadas (evento cineHit): o contador de dano do HUD soma; como todo dano de
    // cinemática, não passa pelo escalonamento de combo nem tira o último ponto de vida (o nocaute é do golpe final)
    if (f === VNT_X_FINAL) {
      const bonus = VNT_X_PER_FORCA * (A.vntXForca || 0);
      if (bonus > 0 && D.hp > 1) {
        const d = Math.min(bonus, D.hp - 1);
        D.hp -= d; D.comboDmg += d;
        emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg: d, fx: 'vntXBonusHit', sfx: 'vntBell', big: 0, combo: D.comboHits, dir: M.cine.face, ls: 0 });
        emit(M, 'vntXBonus', A, { target: D.slot, dmg: d, px: D.x, py: D.y - 110 });
      }
    }
    if (f === VNT_X_LEN - 2) {
      A.vntRumo = sgn(D.x - A.x) || A.face;
      vntSetForca(M, A, VNT_X_AFTER, 'super');
      A.vntIdleT = 0;
      emit(M, 'vntTurn', A, { rumo: A.vntRumo, forca: A.vntForca, from: A.vntXForca || 0, px: A.x, py: A.y - 120 });
    }
  },
  final: { f: VNT_X_FINAL, hit: { dmg: VNT_X_FINAL_DMG, stun: 44, kb: [900, -520], akb: [900, -560], wb: true, stop: 20, h: 'high', fx: 'vntXHit', sfx: 'vntXHit', big: 2 } },
  // nas rajadas, plano conjunto (o monge inteiro embaixo, o rival torcido em cima)
  cam: [[0, 'mid', 1.05], [20, 'victim', 0.95], [48, 'mid', 0.9], [150, 'mid', 0.9], [172, 'mid', 0.72], [212, 'mid', 0.8], [VNT_X_FINAL, 'victim', 1.22],
    [252, 'mid', 0.85], [VNT_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Contra quem atira: põe o rumo para o rival (qualquer 'out' que acerte) e entra de dash. Contra quem pressiona: a Bordada
// ou o Barlavento viram o rumo para ele, recua com a Vela à Ré e solta Lufadas lentas. Força 5+ com o rumo para ele:
// Esteira de Popa ou Bordada de perto (o Vento Cruzado). Ancora contra pesado lido. Em Calmaria joga seguro.
function vntAiHook(AI, M, F, O, dist) {
  if (F.vntRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), toFoe = sgn(O.x - F.x) || F.face, rumoFoe = F.vntRumo === toFoe;
  if (F.meter >= 100 && dist < 240 && F.vntForca >= 4 && R() < 0.06) return IN.SUPER;
  // anti-aéreo: a meia-lua
  if (O.y < -90 && O.vy < 300 && dist < 210 && R() < 0.14) return aiPress(AI, F, 'SU');
  // pesado lido de perto: ancora
  const omv = O.st === 'attack' ? moveOf(O) : null;
  if (omv && !omv.air && omv.tier >= 3 && O.mf < omv.s && dist < 200 && !(F.cd.SD > 0) && R() < 0.18) return aiPress(AI, F, 'SD');
  // o Vento Cruzado: Força 5+, o rumo para o monge e o rival perto (o sopro que vira é o que empurra)
  if (F.vntForca >= VNT_CROSS_MIN && !rumoFoe && F.vntCrossT <= 0 && dist < 150 && R() < 0.1) return aiStartCombo(AI, M, F, O, R() < 0.6 ? ['KB', 'KB2', 'KCB'] : ['K', 'K2', 'KC']);
  if (F.vntForca >= VNT_CROSS_MIN && !rumoFoe && F.vntCrossT <= 0 && dist < 190 && R() < 0.06) return aiPress(AI, F, 'SF');
  // rival que atira: o vento para cima dele (os tiros dele emperram) e entra
  const shooter = M.projectiles.some(P => !P.dead && P.owner === O.slot);
  if (shooter && rumoFoe && dist > 220 && R() < 0.08) { const fw = fwdBit(F); AI.plan = [{ bits: fw, n: 2 }, { bits: 0, n: 2 }, { bits: fw, n: 2 }]; return 0; }
  if (shooter && !rumoFoe && dist > 260 && dist < 700 && R() < 0.05) return aiPress(AI, F, 'SN');
  // rival que pressiona: vira o rumo para o monge com a Bordada; recua com a Vela à Ré
  if (rumoFoe && dist < 180 && O.st === 'attack' && R() < 0.06) return aiPress(AI, F, 'HB');
  if (!rumoFoe && dist < 170 && !(F.cd.SB > 0) && F.hp < O.hp && R() < 0.03) return aiPress(AI, F, 'SB');
  // meia distância: Lufada com o vento a favor
  if (rumoFoe && dist > 320 && dist < 820 && F.vntForca > 0 && R() < 0.035) return aiPress(AI, F, 'SN');
  // calmaria: joga seguro (guarda e cutucada)
  if (F.vntForca === 0 && dist < 180 && R() < 0.05) return aiPress(AI, F, 'L1');
  return undefined;
}

AI_PLUS.wind = {
  plan: 'poke', range: 160, keep: 230,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['SF', 'HF', 'SN', 'HD', 'HB'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: vntAiHook,
};
