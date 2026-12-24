// Yǒng — especiais, ↓ e ← pesado, aéreos com especial, o supremo e a IA. As peças voam de verdade (yong-extra.js):
//   especial      Punho do Exército     dispara o braço da frente reto (14 u/q); sem ele o de trás; sem os dois, a cabeça
//   → especial    Falange               avança de ombro atrás das placas, armadura de um golpe
//   ↓ especial    Cabeça Rolante        tira a cabeça e a rola rente ao chão (11 u/q); acima de 9 u/q derruba
//   ↑ especial    Morteiro              o braço de trás num arco alto que cai sobre o rival (mira no rival)
//   ← especial    Chamado do Barro      bate o pé: todas as peças soltas voltam pelo cordão e acertam quem está no caminho
//   ↓ pesado      Moldar                ajoelha e amassa barro enquanto segura: −1 rachadura em todas as peças a cada 40
//   ← pesado      Muralha de Placas     a saia de placas sobe como escudo (devolve projétil) e bate; puxa
//   no ar         Braço de Funda        atira um braço em diagonal para baixo
//   no ar ↓       Cabeça que Despenca   larga a cabeça reto para baixo; ela quica
//   supremo       O Exército Enterrado  CINE.yngExercito
'use strict';

const YNG_X_LEN = 300, YNG_X_FINAL = 262, YNG_X_OPEN = 10, YNG_X_FINAL_DMG = 72;
// [quadro, dano]: três saraivadas de bestas, duas estocadas da falange, o carro e as cinco passadas das peças
const YNG_X_VOLLEY = [[56, 20], [70, 20], [84, 20]];
const YNG_X_SPEARS = [[110, 24], [128, 24]];
const YNG_X_CHARIOT = [[156, 46]];
const YNG_X_PASSES = [[196, 12], [206, 12], [216, 12], [226, 12], [236, 12]];
const YNG_X_PIECES_AT = 180, YNG_X_PIECES_END = 246;
const YNG_X_TOTAL = YNG_X_OPEN + [...YNG_X_VOLLEY, ...YNG_X_SPEARS, ...YNG_X_CHARIOT, ...YNG_X_PASSES].reduce((s, e) => s + e[1], 0) + YNG_X_FINAL_DMG;

Object.assign(YNG_DEF.poses, yngPoses({
  // punho do exército: o punho recua até o ombro e sai reto; no estalo o braço se solta do encaixe
  yngFistW: { hip: [-12, -76], ln: -4, hd: 0, hF: [-6, -8], hB: [26, -4], fF: [34, 0], fB: [-50, 0], glow: 0.4 },
  yngFistOut: { hip: [18, -72], ln: 22, hd: -10, hF: [64, -14], hB: [-24, 18], fF: [58, 0], fB: [-40, -4], glow: 1 },
  yngFistEnd: { hip: [14, -74], ln: 16, hd: -8, hF: [40, 0], hB: [-20, 20], fF: [56, 0], fB: [-40, 0] },
  yngFistBW: { hip: [-12, -76], ln: -4, hd: 0, hF: [26, -6], hB: [-16, -10], fF: [34, 0], fB: [-50, 0], glow: 0.4 },
  yngFistBOut: { hip: [18, -72], ln: 24, hd: -10, hF: [-10, 14], hB: [64, -12], fF: [58, 0], fB: [-40, -4], glow: 1 },
  // a cabeça como projétil: o pescoço recua e estala para a frente
  yngHeadW: { hip: [-10, -80], ln: -24, hd: 20, hF: [10, 20], hB: [-10, 22], fF: [36, 0], fB: [-46, 0], glow: 0.4 },
  yngHeadOut: { hip: [20, -70], ln: 40, hd: -14, hF: [20, 26], hB: [-16, 24], fF: [58, 0], fB: [-40, -4], glow: 1 },
  // morteiro: o braço de trás vai para trás e baixo e sobe por cima do ombro
  yngMortarW: { hip: [-10, -74], ln: -12, hd: 6, hF: [30, -6], hB: [-40, 20], fF: [40, 0], fB: [-46, 0], glow: 0.4 },
  yngMortarOut: { hip: [8, -84], ln: -6, hd: -20, hF: [24, 4], hB: [26, -62], fF: [44, 0], fB: [-36, -6], glow: 1 },
  yngMortarFW: { hip: [-10, -74], ln: -12, hd: 6, hF: [-40, 20], hB: [22, 0], fF: [40, 0], fB: [-46, 0], glow: 0.4 },
  yngMortarFOut: { hip: [8, -84], ln: -6, hd: -20, hF: [26, -62], hB: [-24, 10], fF: [44, 0], fB: [-36, -6], glow: 1 },
  yngHeadUpW: { hip: [-4, -60], ln: 24, hd: 30, hF: [24, 30], hB: [-10, 30], fF: [40, 0], fB: [-42, 0], glow: 0.4 },
  yngHeadUp: { hip: [4, -90], ln: -14, hd: -30, hF: [26, 10], hB: [-24, 12], fF: [42, 0], fB: [-34, -8], glow: 1 },
  // cabeça rolante: as duas mãos tiram a cabeça e ele a rola como bola de pedra, rente ao chão
  yngBowlW: { hip: [-6, -72], ln: 8, hd: 0, hF: [16, -44], hB: [10, -42], fF: [40, 0], fB: [-44, 0], glow: 0.3 },
  yngBowl: { hip: [10, -40], ln: 54, hd: 30, hF: [62, 40], hB: [-30, 10], fF: [56, 0], fB: [-46, 0], glow: 0.6 },
  yngBowlEnd: { hip: [8, -46], ln: 40, hd: 10, hF: [50, 30], hB: [-28, 12], fF: [54, 0], fB: [-46, 0] },
  // falange: o ombro de placas na frente, os dois punhos juntos atrás dele, a saia meio erguida
  yngPhalanxW: { hip: [-14, -70], ln: 14, hd: -4, hF: [10, -10], hB: [20, -6], fF: [32, 0], fB: [-56, 0], aux: 0.3 },
  yngPhalanx: { hip: [28, -66], ln: 30, hd: -12, hF: [22, -6], hB: [28, 2], fF: [72, 0], fB: [-38, -10], glow: 0.6, aux: 0.6 },
  // chamado do barro: ergue o pé, os braços abertos; bate o pé e puxa os cordões para o peito
  yngCallW: { hip: [-4, -78], ln: -4, hd: -6, hF: [44, -30], hB: [-30, -24], fF: [34, -30], fB: [-44, 0], glow: 0.5 },
  yngCallStomp: { hip: [0, -66], ln: 8, hd: 4, hF: [34, -10], hB: [-22, -8], fF: [44, 0], fB: [-46, 0], glow: 1 },
  yngCallHaul: { hip: [-6, -70], ln: -6, hd: -4, hF: [14, -16], hB: [-22, -10], fF: [44, 0], fB: [-50, 0], glow: 0.8 },
  // moldar: ajoelhado, as mãos no barro molhado
  yngMoldW: { hip: [0, -60], ln: 24, hd: 6, hF: [40, 30], hB: [20, 36], fF: [34, 0], fB: [-40, 0] },
  // muralha de placas: as mãos agarram a saia e a erguem como escudo; o golpe com a borda das placas
  yngWallW: { hip: [-8, -70], ln: 6, hd: 4, hF: [20, 30], hB: [10, 34], fF: [38, 0], fB: [-46, 0], aux: 0.4 },
  yngWallUp: { hip: [-6, -74], ln: -4, hd: 6, hF: [34, -30], hB: [26, -24], fF: [36, 0], fB: [-46, 0], aux: 1, glow: 0.4 },
  yngWallSlam: { hip: [16, -68], ln: 22, hd: -8, hF: [52, 10], hB: [40, 14], fF: [56, 0], fB: [-40, -4], aux: 0.6, glow: 0.6 },
  // no ar: a funda e a cabeça que despenca
  yngSlingW: { hip: [0, -90], ln: -8, hd: 0, hF: [-10, -40], hB: [24, -6], fF: [20, -40], fB: [-12, -22], glow: 0.4 },
  yngSling: { hip: [0, -88], ln: 30, hd: -12, hF: [58, 28], hB: [-30, 6], fF: [24, -36], fB: [-14, -16], glow: 1 },
  yngSlingBW: { hip: [0, -90], ln: -8, hd: 0, hF: [24, -6], hB: [-10, -40], fF: [20, -40], fB: [-12, -22], glow: 0.4 },
  yngSlingB: { hip: [0, -88], ln: 30, hd: -12, hF: [-30, 6], hB: [58, 28], fF: [24, -36], fB: [-14, -16], glow: 1 },
  yngDropW: { hip: [0, -92], ln: -10, hd: 0, hF: [16, -44], hB: [10, -40], fF: [20, -38], fB: [-12, -24], glow: 0.3 },
  yngDrop: { hip: [0, -90], ln: 30, hd: 24, hF: [30, 40], hB: [16, 44], fF: [-16, -40], fB: [-30, -26], glow: 0.8 },
  // supremo: bate o pé, o punho erguido comanda a cova; aponta; recebe as peças de volta e dá a cabeçada
  yngXStomp: { hip: [-4, -80], ln: -6, hd: -4, hF: [30, -20], hB: [-24, -10], fF: [30, -40], fB: [-44, 0], glow: 0.6 },
  yngXStompDown: { hip: [0, -64], ln: 10, hd: 6, hF: [36, 4], hB: [-24, 6], fF: [46, 0], fB: [-48, 0], glow: 1 },
  yngXCommand: { hip: [-6, -84], ln: -4, hd: -10, hF: [18, -62], hB: [-20, 20], fF: [36, 0], fB: [-40, 0], glow: 1 },
  yngXPoint: { hip: [4, -82], ln: 8, hd: -8, hF: [62, -24], hB: [-24, 18], fF: [42, 0], fB: [-40, 0], glow: 1 },
  yngXThrowW: { hip: [-12, -78], ln: -10, hd: 6, hF: [-10, -10], hB: [-24, -6], fF: [36, 0], fB: [-48, 0], glow: 1 },
  yngXThrow: { hip: [16, -72], ln: 24, hd: -10, hF: [62, -10], hB: [58, -2], fF: [56, 0], fB: [-42, -4], glow: 1 },
  yngXHeadW: { hip: [-10, -80], ln: -22, hd: 18, hF: [16, 4], hB: [-12, 10], fF: [38, 0], fB: [-46, 0], glow: 1 },
  yngXHeadbutt: { hip: [22, -70], ln: 40, hd: -18, hF: [18, 20], hB: [-18, 18], fF: [60, 0], fB: [-40, -4], glow: 1 },
}));

// o especial que lança (e as versões escondidas da peça que sobra): solta a peça no quadro f, com velocidade e giro
function yngThrowMove(o) {
  return Object.assign({ special: true }, o, {
    script(M, F, O, f) {
      if (o.pre) o.pre(M, F, O, f);
      if (f !== o.at) return;
      const v = typeof o.v === 'function' ? o.v(M, F, O) : o.v;
      const pc = yngThrow(M, F, v[0], v[1], o.w, o.kind);
      if (pc >= 0) emit(M, 'mvfx', F, { name: 'yngThrowFx', o: { pc }, mv: F.mv });
    },
  });
}
// o morteiro mira: o arco cai onde o rival estava no fim do quadro anterior
function yngMortarV(M, F, O) {
  const dx = Math.abs(yngFoe(O).x - F.x);
  return [clamp(dx / 1.0, 220, 640), -1320];
}

Object.assign(MOVES.yong, {
  SN: yngThrowMove({
    name: 'Punho do Exército', s: 12, a: 3, r: 18, at: 12, v: [860, -240], w: 6, kind: YNG_K_SN,
    desc: 'O punho recua até o ombro e o braço da frente sai disparado, reto e girando, puxando o cordão vermelho. Sem o braço da frente vai o de trás; sem os dois, a cabeça. O braço cai, quica e fica onde parar.',
    anim: [[0, 'ready'], [6, { p: 'yngFistW', gh: 0.2 }, 'o'], [10, { p: 'yngFistW', hip: [-14, -76] }, 'sine'], [12, { p: 'yngFistOut', gh: 0.9 }, 'snap'], [16, 'yngFistOut'], [22, 'yngFistEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 180], [15, 0]],
    ev: [[6, 'yngEmberFx'], [12, 'yngLaunchFx']],
    cancel: ['X'], cw: [13, 26],
  }),
  'SN~F': yngThrowMove({
    name: 'Punho do Exército (braço de trás)', hidden: true, s: 12, a: 3, r: 18, at: 12, v: [860, -240], w: 6, kind: YNG_K_SN,
    anim: [[0, 'ready'], [6, { p: 'yngFistBW', gh: 0.2 }, 'o'], [12, { p: 'yngFistBOut', gh: 0.9 }, 'snap'], [16, 'yngFistBOut'], [22, 'yngFistEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 180], [15, 0]],
    ev: [[6, 'yngEmberFx'], [12, 'yngLaunchFx']],
    cancel: ['X'], cw: [13, 26],
  }),
  'SN~FB': yngThrowMove({
    name: 'Punho do Exército (cabeça)', hidden: true, s: 12, a: 3, r: 18, at: 12, v: [760, -300], w: 10, kind: YNG_K_SN,
    anim: [[0, 'ready'], [6, { p: 'yngHeadW', gh: 0.2 }, 'o'], [12, { p: 'yngHeadOut', gh: 0.9 }, 'snap'], [16, 'yngHeadOut'], [22, 'yngFistEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 200], [15, 0]],
    ev: [[12, 'yngLaunchFx']],
    cancel: ['X'], cw: [13, 26],
  }),
  SU: yngThrowMove({
    name: 'Morteiro', s: 10, a: 3, r: 20, at: 10, v: yngMortarV, w: 9, kind: YNG_K_SU,
    desc: 'O braço de trás vai para trás e sobe por cima do ombro: sai num arco alto que mira onde o rival estava e cai em cima dele. Antiaéreo e ataque de cima. Sem o braço de trás vai o da frente; sem os dois, a cabeça.',
    anim: [[0, 'ready'], [5, { p: 'yngMortarW', gh: 0.2 }, 'o'], [10, { p: 'yngMortarOut', gh: 0.9 }, 'snap'], [14, 'yngMortarOut'], [22, { p: 'yngFall', hip: [0, -84] }, 'o'], [33, 'ready', 'sine']],
    ev: [[5, 'yngEmberFx'], [10, 'yngLaunchFx']],
    cancel: ['X'], cw: [11, 26],
  }),
  'SU~B': yngThrowMove({
    name: 'Morteiro (braço da frente)', hidden: true, s: 10, a: 3, r: 20, at: 10, v: yngMortarV, w: 9, kind: YNG_K_SU,
    anim: [[0, 'ready'], [5, { p: 'yngMortarFW', gh: 0.2 }, 'o'], [10, { p: 'yngMortarFOut', gh: 0.9 }, 'snap'], [14, 'yngMortarFOut'], [22, { p: 'yngFall', hip: [0, -84] }, 'o'], [33, 'ready', 'sine']],
    ev: [[10, 'yngLaunchFx']],
    cancel: ['X'], cw: [11, 26],
  }),
  'SU~FB': yngThrowMove({
    name: 'Morteiro (cabeça)', hidden: true, s: 10, a: 3, r: 20, at: 10, v: yngMortarV, w: 12, kind: YNG_K_SU,
    anim: [[0, 'ready'], [5, { p: 'yngHeadUpW', gh: 0.2 }, 'o'], [10, { p: 'yngHeadUp', gh: 0.9 }, 'snap'], [14, 'yngHeadUp'], [22, { p: 'yngFall', hip: [0, -84] }, 'o'], [33, 'ready', 'sine']],
    ev: [[10, 'yngLaunchFx']],
    cancel: ['X'], cw: [11, 26],
  }),
  SD: yngThrowMove({
    name: 'Cabeça Rolante', s: 12, a: 3, r: 20, at: 12, v: [660, 300], w: 34, kind: YNG_K_SD,
    desc: 'As duas mãos tiram a cabeça do pescoço e ele a rola rente ao chão como bola de pedra: golpe baixo, e acima de 9 u por quadro ela derruba. Sem a cabeça, rola um braço.',
    anim: [[0, 'ready'], [5, { p: 'yngBowlW', gh: 0.2 }, 'o'], [9, { p: 'yngBowlW', hip: [-8, -70] }, 'sine'], [12, { p: 'yngBowl', gh: 0.8 }, 'snap'], [16, 'yngBowl'], [24, 'yngBowlEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 200], [14, 0]],
    ev: [[5, 'yngNeckFx'], [12, 'yngLaunchFx']],
    cancel: ['X'], cw: [13, 28],
  }),
  'SD~H': yngThrowMove({
    name: 'Cabeça Rolante (braço)', hidden: true, s: 12, a: 3, r: 20, at: 12, v: [660, 300], w: 22, kind: YNG_K_SD,
    anim: [[0, 'ready'], [5, { p: 'yngSweepW', gh: 0.2 }, 'o'], [12, { p: 'yngBowl', hF: [66, 44], gh: 0.8 }, 'snap'], [16, 'yngBowl'], [24, 'yngBowlEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 200], [14, 0]],
    ev: [[12, 'yngLaunchFx']],
    cancel: ['X'], cw: [13, 28],
  }),
  SF: {
    name: 'Falange', s: 10, a: 8, r: 18, special: true,
    desc: 'Avança de ombro atrás da ombreira e da saia de placas como a primeira fileira da falange: aguenta um golpe sem reagir e empurra longe quem estiver na frente.',
    anim: [[0, 'ready'], [5, { p: 'yngPhalanxW', gh: 0.2 }, 'o'], [10, { p: 'yngPhalanx', gh: 1 }, 'snap'], [18, { p: 'yngPhalanx', gh: 0.6 }], [24, { p: 'yngShoulderEnd', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [10, 900], [16, 620], [20, 0]],
    armor: [3, 16],
    hits: [{ f: 10, n: 8, seg: YNG_BODY, pad: 32, dmg: 66, stun: 26, bstun: 15, kb: [700, 0], stop: 8, h: 'mid', fx: 'yngPlate', sfx: 'yngPlates', big: 1, chip: 6 }],
    ev: [[5, 'yngPlateUpFx'], [10, 'yngRushFx']],
    cancel: ['X'], cw: [14, 30],
  },
  SB: {
    name: 'Chamado do Barro', s: 8, a: 6, r: 16, special: true, cd: 90,
    desc: 'Bate o pé e puxa os cordões: todas as peças soltas voltam em linha reta para o encaixe e acertam o que estiver no caminho, puxando o rival para perto. Pelas costas não se defende. Sem peça solta, só o pisão.',
    anim: [[0, 'ready'], [4, { p: 'yngCallW', gh: 0.2 }, 'o'], [8, { p: 'yngCallStomp', gh: 0.6 }, 'snap'], [12, 'yngCallHaul', 'o'], [18, { p: 'yngCallHaul', hF: [8, -20] }, 'sine'], [30, 'ready', 'sine']],
    hits: [{ f: 8, n: 4, box: [-30, -70, 150, 70], dmg: 30, stun: 20, bstun: 11, kb: [160, 0], stop: 5, h: 'low', fx: 'yngStomp', sfx: 'yngStomp' }],
    ev: [[8, 'yngCallFx']],
    script(M, F, O, f) { if (f === 8) yngCallAll(M, F, 0); },
    cancel: ['X'], cw: [8, 24],
  },
  // moldar: segura o ↓ pesado. A cada 40 quadros ajoelhado, −1 rachadura em todas as peças (o roteiro segura o quadro)
  HD: {
    name: 'Moldar', s: 10, a: 1, r: 16,
    desc: 'Ajoelha e amassa barro molhado do chão enquanto o botão fica apertado: a cada 40 quadros, −1 rachadura em todas as peças presas. Vulnerável e interrompível.',
    anim: [[0, 'ready'], [5, { p: 'yngMoldW', gh: 0 }, 'o'], [10, 'yngMold', 'sine'], [16, { p: 'yngMoldW', hip: [0, -64] }, 'o'], [27, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 10 || !held(F, IN.HEAVY) || F.yngMoldT >= YNG_MOLD_MAX) return;
      F.mf = 9; F.af = 10; F.yngMoldT++;
      if (F.yngMoldT % YNG_MOLD_T) return;
      let n = 0;
      for (let pc = 0; pc < YNG_PCS; pc++) if (!yngIsOff(F, pc) && F.yngCrack[pc] > 0) { F.yngCrack[pc]--; F.yngAcc[pc] = 0; n++; }
      emit(M, 'yngMold', F, { n, cracks: F.yngCrack.slice() });
    },
    cancel: ['X'], cw: [30, 30],
  },
  // muralha de placas: a saia sobe e devolve o projétil; depois a borda das placas bate e puxa um pouco
  HB: {
    name: 'Muralha de Placas', s: 16, a: 4, r: 18,
    desc: 'As mãos agarram a saia e a erguem como um escudo de placas (do quadro 4 ao 16 devolve projétil); no fim a borda das placas bate e puxa o rival um pouco.',
    anim: [[0, 'ready'], [3, { p: 'yngWallW', gh: 0.1 }, 'o'], [5, { p: 'yngWallUp', gh: 0.3 }, 'snap'], [14, { p: 'yngWallUp', hd: 10 }, 'sine'], [16, { p: 'yngWallSlam', gh: 0.8 }, 'snap'], [20, 'yngWallSlam'], [28, { p: 'yngWallW', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    reflect: [4, 16], reflectBox: [-10, -200, 140, 200],
    hits: [{ f: 16, n: 4, box: [10, -160, 150, 160], dmg: 48, stun: 24, bstun: 13, kb: [-180, 0], stop: 6, h: 'mid', fx: 'yngPlate', sfx: 'yngPlates' }],
    ev: [[5, 'yngPlateUpFx'], [16, 'yngPlateFx']],
    cancel: ['S', 'X'], cw: [16, 30],
  },
  // ---------- no ar ----------
  JS: yngThrowMove({
    name: 'Braço de Funda', s: 7, a: 3, r: 16, air: true, landLag: 7, at: 7, v: [720, 560], w: 8, kind: YNG_K_JS,
    desc: 'No ar, o braço da frente gira como funda e sai em diagonal para baixo, contra quem está no chão. Sem ele vai o de trás; sem os dois, a cabeça.',
    anim: [[0, 'yngFall'], [3, { p: 'yngSlingW', gh: 0.2 }, 'o'], [7, { p: 'yngSling', gh: 0.8 }, 'snap'], [12, { p: 'yngSling', gh: 0.3 }], [26, { p: 'yngFall', gh: 0 }, 'sine']],
    impulse: [[7, -140, -120]],
    ev: [[7, 'yngLaunchFx']],
  }),
  'JS~F': yngThrowMove({
    name: 'Braço de Funda (braço de trás)', hidden: true, s: 7, a: 3, r: 16, air: true, landLag: 7, at: 7, v: [720, 560], w: 8, kind: YNG_K_JS,
    anim: [[0, 'yngFall'], [3, { p: 'yngSlingBW', gh: 0.2 }, 'o'], [7, { p: 'yngSlingB', gh: 0.8 }, 'snap'], [12, { p: 'yngSlingB', gh: 0.3 }], [26, { p: 'yngFall', gh: 0 }, 'sine']],
    impulse: [[7, -140, -120]],
    ev: [[7, 'yngLaunchFx']],
  }),
  'JS~FB': yngThrowMove({
    name: 'Braço de Funda (cabeça)', hidden: true, s: 7, a: 3, r: 16, air: true, landLag: 7, at: 7, v: [680, 560], w: 10, kind: YNG_K_JS,
    anim: [[0, 'yngFall'], [3, { p: 'yngHeadW', gh: 0.2 }, 'o'], [7, { p: 'yngHeadOut', gh: 0.8 }, 'snap'], [12, { p: 'yngHeadOut', gh: 0.3 }], [26, { p: 'yngFall', gh: 0 }, 'sine']],
    impulse: [[7, -140, -120]],
    ev: [[7, 'yngLaunchFx']],
  }),
  JSD: yngThrowMove({
    name: 'Cabeça que Despenca', s: 7, a: 3, r: 16, air: true, landLag: 7, at: 7, v: [90, 900], w: 6, kind: YNG_K_JSD,
    desc: 'No ar, as mãos empurram a cabeça para baixo: ela despenca reto em quem está embaixo e quica no chão. Sem a cabeça, despenca um braço.',
    anim: [[0, 'yngFall'], [3, { p: 'yngDropW', gh: 0.2 }, 'o'], [7, { p: 'yngDrop', gh: 0.8 }, 'snap'], [12, { p: 'yngDrop', gh: 0.3 }], [26, { p: 'yngFall', gh: 0 }, 'sine']],
    ev: [[7, 'yngLaunchFx']],
  }),
  'JSD~H': yngThrowMove({
    name: 'Cabeça que Despenca (braço)', hidden: true, s: 7, a: 3, r: 16, air: true, landLag: 7, at: 7, v: [90, 900], w: 6, kind: YNG_K_JSD,
    anim: [[0, 'yngFall'], [3, { p: 'yngSlingW', gh: 0.2 }, 'o'], [7, { p: 'yngDrop', hF: [30, 50], gh: 0.8 }, 'snap'], [12, { p: 'yngDrop', gh: 0.3 }], [26, { p: 'yngFall', gh: 0 }, 'sine']],
    ev: [[7, 'yngLaunchFx']],
  }),
  // ---------- supremo ----------
  X: {
    name: 'O Exército Enterrado', super: true, special: true, freeze: 18,
    desc: 'Bate o pé e o chão abre numa cova: arqueiros de terracota disparam três saraivadas de bestas, a falange avança de lanças, um carro de cavalos de barro atravessa o rival, e Yǒng lança as três peças e as chama de volta através dele cinco vezes antes da cabeçada. O exército volta para a cova.',
    s: 16, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'yngXStomp', gh: 0.3 }, 'o'], [16, { p: 'yngXStompDown', gh: 0.6 }, 'snap'], [24, 'yngXStompDown'], [34, { p: 'yngXCommand', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    hits: [{ f: 16, n: 8, box: [-60, -190, 300, 190], dmg: YNG_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'yngStomp', sfx: 'yngStomp', chip: 24, g: 60, big: 2, cine: 'yngExercito' }],
    ev: [[2, 'yngXCall'], [16, 'yngXQuake']],
  },
});

// ---------- cinemática do supremo: O Exército Enterrado ----------
YNG_DEF.anims['cine.yngExercito'] = {
  k: [
    [0, { p: 'yngXStompDown', gh: 0.4 }], [10, { p: 'yngXCommand', sq: 0.96 }, 'o'], [20, { p: 'yngXCommand', sq: 1 }, 'sine'],
    // aponta cada saraivada e cada estocada
    ...YNG_X_VOLLEY.flatMap(([f]) => [[f - 8, { p: 'yngXPoint', gh: 0.3 }, 'o'], [f + 2, { p: 'yngXCommand' }, 'sine']]),
    ...YNG_X_SPEARS.flatMap(([f]) => [[f - 8, { p: 'yngXPoint', hF: [62, -6] }, 'o'], [f + 2, 'yngXCommand', 'sine']]),
    [146, { p: 'yngXCommand', hd: -16 }, 'sine'], [164, 'yngXCommand', 'sine'],
    // lança as peças e as puxa pelos cordões
    [YNG_X_PIECES_AT - 8, { p: 'yngXThrowW', gh: 0.4 }, 'o'], [YNG_X_PIECES_AT, { p: 'yngXThrow', gh: 1 }, 'snap'], [188, { p: 'yngCallHaul' }, 'o'],
    [212, { p: 'yngCallHaul', hip: [-10, -72] }, 'sine'], [YNG_X_PIECES_END - 6, { p: 'yngCallStomp' }, 'sine'], [YNG_X_PIECES_END, 'yngReady', 'o'],
    [YNG_X_FINAL - 8, { p: 'yngXHeadW', gh: 0.3 }, 'o'], [YNG_X_FINAL, { p: 'yngXHeadbutt', gh: 1 }, 'snap'], [276, { p: 'yngXHeadbutt', gh: 0.3 }], [YNG_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.yngExercito = {
  len: YNG_X_LEN, aAnim: 'cine.yngExercito',
  vAnim: [[0, 'cineHit'], [24, 'airHit'], [50, 'cineHitLoop'], [146, 'cineSpin'], [176, 'cineHitLoop'], [YNG_X_FINAL - 10, 'airHit']],
  setup(M, A, D) {
    yngInit(M, A);
    // as peças voltam inteiras para o supremo (o exército é que se desmonta)
    yngSnapAll(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 300, lim - 300), ax = vx - f * 210;
    emit(M, 'yngXSetup', A, { target: D.slot, cx: vx, side: f, ax });
    return {
      a: [[0, A.x, 0], [10, ax, 0, 'o'], [YNG_X_FINAL - 12, ax, 0], [YNG_X_FINAL, vx - f * 70, 0, 'o'], [YNG_X_LEN, vx - f * 80, 0]],
      v: [[0, D.x, D.y], [24, vx, -40, 'o'], [48, vx, -110, 'sine'],
        ...YNG_X_VOLLEY.map(([g], k) => [g, vx + f * (10 + k * 6), -118 - k * 6, 'o']),
        ...YNG_X_SPEARS.map(([g], k) => [g, vx + f * (30 + k * 16), -130 - k * 10, 'o']),
        [YNG_X_CHARIOT[0][0], vx + f * 20, -230, 'o'], [176, vx, -190, 'sine'],
        ...YNG_X_PASSES.map(([g], k) => [g, vx + f * (k % 2 ? 14 : -14), -180 - k * 4, 'o']),
        [YNG_X_FINAL - 1, vx, -150, 'sine']],
    };
  },
  events: [
    [2, 'yngXPit'], [20, 'yngXRise'],
    ...YNG_X_VOLLEY.map(([f], k) => [f - 6, 'yngXVolley', { k }]),
    ...YNG_X_VOLLEY.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'yngBolt', sfx: 'yngBolt', big: 0 }]),
    ...YNG_X_SPEARS.map(([f], k) => [f - 8, 'yngXSpears', { k }]),
    ...YNG_X_SPEARS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'yngSpear', sfx: 'yngSpear', big: 1 }]),
    [YNG_X_CHARIOT[0][0] - 16, 'yngXChariot'],
    [YNG_X_CHARIOT[0][0], 'dmg', { dmg: YNG_X_CHARIOT[0][1], fx: 'yngChariot', sfx: 'yngChariot', big: 1 }],
    [YNG_X_PIECES_AT, 'yngXPieces'],
    ...YNG_X_PASSES.map(([f], k) => [f, 'dmg', { dmg: YNG_X_PASSES[k][1], fx: 'yngCall', sfx: 'yngCord', big: 0 }]),
    [YNG_X_PIECES_END, 'yngXRejoin'], [YNG_X_FINAL + 30, 'yngXSettle'],
  ],
  final: { f: YNG_X_FINAL, hit: { dmg: YNG_X_FINAL_DMG, stun: 44, kb: [820, -560], akb: [820, -600], wb: true, stop: 20, h: 'high', fx: 'yngXFinal', sfx: 'yngXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.78], [44, 'victim', 0.92], [100, 'mid', 0.82], [146, 'mid', 0.72], [176, 'victim', 1.0], [YNG_X_FINAL - 10, 'mid', 1.0], [YNG_X_FINAL, 'victim', 1.22],
    [282, 'mid', 0.86], [YNG_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// o rival entre uma peça solta e o Yǒng (a jogada assinatura: chamar de volta pelas costas)
function yngRivalBetween(F, O) {
  if (!F.yngW || O.y < -170) return false;
  const W = MoveGoWorld.adopt(F.yngW, YNG_NB, YNG_NJ), q = [0, 0];
  for (let pc = 0; pc < YNG_PCS; pc++) {
    const s = F.yngS[pc];
    if (s !== YNG_GROUND && s !== YNG_FLY) continue;
    yngPieceAt(W, pc, q);
    if ((q[0] - O.x) * (F.x - O.x) < 0 && Math.abs(q[0] - O.x) < 520 && Math.abs(F.x - O.x) < 620) return true;
  }
  return false;
}
// a peça caída mais perto (x) e a distância até ela
function yngNearestGround(F) {
  if (!F.yngW) return null;
  const W = MoveGoWorld.adopt(F.yngW, YNG_NB, YNG_NJ), q = [0, 0];
  let best = null;
  for (let pc = 0; pc < YNG_PCS; pc++) {
    if (F.yngS[pc] !== YNG_GROUND) continue;
    yngPieceAt(W, pc, q);
    const d = Math.abs(q[0] - F.x);
    if (!best || d < best.d) best = { pc, x: q[0], d };
  }
  return best;
}
// a vontade de usar as peças (probabilidade por quadro livre), medida no equilíbrio (out/terracota/yong/equilibrio.mjs)
const YNG_AI = { call: 0.25, su: 0.1, sn: 0.02, sd: 0.025, sn1: 0.02 };
// Lança o punho a meia distância (de preferência por cima do rival), chama de volta quando o rival está entre a peça e
// ele, morteiro contra quem pula, Moldar com rachaduras e distância, busca a peça caída perto quando o rival está longe
function yngAiHook(AI, M, F, O, dist) {
  if (!F.yngS || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), off = yngOffCount(F), sbReady = !(F.cd.SB > 0);
  if (F.meter >= 100 && dist < 240 && R() < 0.06) return IN.SUPER;
  // a assinatura: o rival entre a peça e ele
  if (off && sbReady && yngRivalBetween(F, O) && R() < YNG_AI.call) return aiPress(AI, F, 'SB');
  // morteiro contra quem pula
  if (O.y < -80 && O.vy < 400 && dist > 140 && dist < 540 && yngCanStart(M, F, 'SU') && R() < YNG_AI.su) return aiPress(AI, F, 'SU');
  // peças longe há muito tempo, ou duas fora: chama
  if (off >= 2 && sbReady && R() < 0.05) return aiPress(AI, F, 'SB');
  if (off && sbReady && Math.max(...F.yngT) > 150 && R() < 0.03) return aiPress(AI, F, 'SB');
  // moldar: rachaduras e distância
  const cracks = F.yngCrack[0] + F.yngCrack[1] + F.yngCrack[2];
  if (cracks >= 2 && dist > 380 && !(O.st === 'attack') && R() < 0.05) { AI.plan = [{ bits: IN.HEAVY | IN.DOWN, n: 82 }]; return IN.HEAVY | IN.DOWN; }
  // busca a peça caída perto quando o rival está longe
  const g = yngNearestGround(F);
  if (g && g.d < 220 && dist > 260 && R() < 0.3) { const toward = g.x > F.x ? IN.RIGHT : IN.LEFT; AI.plan = [{ bits: toward, n: 6 }]; return toward; }
  // o punho a meia distância; a cabeça rolante contra quem está no chão
  if (off === 0 && dist > 200 && dist < 540 && R() < YNG_AI.sn) return aiPress(AI, F, 'SN');
  if (!yngIsOff(F, YNG_PC_H) && off <= 1 && dist > 220 && dist < 480 && O.y >= -2 && R() < YNG_AI.sd) return aiPress(AI, F, 'SD');
  if (off === 1 && dist > 240 && dist < 520 && yngCanStart(M, F, 'SN') && R() < YNG_AI.sn1) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.yong = {
  plan: 'zoner', range: 150, keep: 280,
  poke: ['L1', 'LF', 'K', 'KD', 'LD'], far: ['SN', 'SD'], mid: ['SN', 'SU', 'HF', 'SF'], approach: ['HF', 'SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: yngAiHook,
};
