// Monge Feiticeiro da Névoa — especiais, Incensar o Chão (↓ pesado), A Mão que Puxa (← pesado), os especiais no ar e o
// supremo. Os feitiços nascem da névoa do palco, não da mão dele.
//   especial      Mão da Cerração        a mão sobe do ponto de névoa mais perto do rival (nas costas dele, se ele está num
//                                        banco): 40; sem névoa, do turíbulo: 30
//   → especial    Serpente de Névoa      nasce da névoa e corre rente; nadou 40 na névoa: +14
//   ↓ especial    Exalar a Cerração      banco a 210 à frente (+65, meia-largura 120); a onda baixa acerta (14)
//   ↑ especial    Voo da Garça           sobe com a garça (intangível 1–6): 28 + 36; rival sobre banco: outra garça sai
//                                        dele (24)
//   ← especial    Desfazer na Cerração   dentro de um banco: some e reaparece nas costas do rival (se ele está na névoa)
//                                        ou na ponta do banco mais longe; rasga o banco que deixou (−25); emenda golpe do
//                                        14 ao 26. Fora da névoa: Passo de Bruma, recuo que deixa um banco ralo (30)
//   ↓ pesado      Incensar o Chão        roda o turíbulo: banco em volta dele (+55, 150) e o estouro (30)
//   ← pesado      A Mão que Puxa         rival na névoa: a mão o agarra e puxa (36); fora: a corrente fisga (34)
//   no ar         Garça que Mergulha     a garça sai em diagonal para baixo (32)
//   no ar ↓       Cair em Névoa          vira névoa e cai intangível; no pouso, banco (+45, 110) e o sopro (22)
//   supremo       Cerração Total         CINE.crrShroud
'use strict';

const CRR_SD_AT = 210, CRR_SD_D = 65, CRR_SD_W = 120, CRR_SD_F = 12;
const CRR_HD_D = 55, CRR_HD_W = 150, CRR_HD_F = 12;
const CRR_JSD_D = 45, CRR_JSD_W = 110, CRR_JSD_V = 1700;
const CRR_SB_IN = 14, CRR_SB_TEAR = 25, CRR_SB_BACK = 72, CRR_SB_MIST_D = 30, CRR_SB_MIST_W = 80, CRR_SB_STEP_V = 760;
const CRR_X_LEN = 300, CRR_X_FINAL = 250, CRR_X_OPEN = 20, CRR_X_LAST = 100, CRR_X_FOG_DIV = 15, CRR_X_FOG_MAX = 20;
const CRR_X_HANDS = [[70, 14], [84, 16], [98, 18]];
const CRR_X_SNAKES = [[124, 24], [150, 28]];
const CRR_X_HERONS = [[178, 10], [184, 10], [190, 10], [196, 10], [202, 10]];
const CRR_X_AFTER_D = 60, CRR_X_AFTER_W = 160;

Object.assign(CRR_DEF.poses, crrPoses({
  // mão da cerração: a palma de trás desce aberta para o chão e sobe chamando; o turíbulo erguido solta a fumaça
  crrSummonW: { hip: [-4, -70], ln: 14, hd: 10, hF: [18, -6], hB: [34, 40], fF: [32, 0], fB: [-30, 0], pl: 26, pa: -100, aux: 0.8, glow: 0.6 },
  crrSummon: { hip: [6, -78], ln: -4, hd: 4, hF: [20, -16], hB: [50, -20], fF: [36, 0], fB: [-30, 0], pl: 26, pa: -90, aux: 1, glow: 1 },
  // serpente: o turíbulo risca um S no chão e aponta
  crrSnakeW: { hip: [-6, -66], ln: 16, hd: 10, hF: [14, 34], hB: [18, 6], fF: [32, 0], fB: [-32, 0], pl: 50, pa: 120, aux: 0.7, glow: 0.4 },
  crrSnake: { hip: [16, -70], ln: 14, hd: 2, hF: [46, 22], hB: [-18, 10], fF: [50, 0], fB: [-30, 0], pl: 60, pa: 30, aux: 1, glow: 1 },
  // exalar: inclina para trás com o turíbulo erguido e o despeja à frente, baixo, num arco
  crrExhaleW: { hip: [-10, -80], ln: -16, hd: 4, hF: [-4, -46], hB: [16, 2], fF: [32, 0], fB: [-32, 0], pl: 54, pa: -140, aux: 0.7, glow: 0.4 },
  crrExhale: { hip: [16, -66], ln: 22, hd: 6, hF: [48, 20], hB: [6, 16], fF: [52, 0], fB: [-34, 0], pl: 72, pa: 44, aux: 1, glow: 1 },
  crrExhaleEnd: { hip: [12, -70], ln: 14, hd: 8, hF: [40, 26], hB: [8, 18], fF: [50, 0], fB: [-34, 0], pl: 54, pa: 70, aux: 1, glow: 0.5 },
  // voo da garça: o corpo sobe reto, o turíbulo de ponta para cima e o braço de trás aberto como asa
  crrHeronW: { hip: [0, -56], ln: 16, hd: 10, hF: [20, 26], hB: [-6, 20], fF: [28, 0], fB: [-30, 0], pl: 30, pa: -60, aux: 0.6 },
  crrHeron: { hip: [2, -96], ln: -4, hd: -12, hF: [16, -54], hB: [-44, -24], fF: [8, -4], fB: [-6, -2], pl: 50, pa: -88, aux: 1, glow: 0.8 },
  crrHeronTop: { hip: [0, -94], ln: 8, hd: -4, hF: [24, -40], hB: [-46, -10], fF: [12, -24], fB: [-8, -12], pl: 40, pa: -70, aux: 0.6 },
  // incensar o chão: o turíbulo roda acima da cabeça na corrente longa
  crrSpinA: { hip: [0, -78], ln: -6, hd: -4, hF: [10, -52], hB: [24, 0], fF: [34, 0], fB: [-30, 0], pl: 70, pa: -170, aux: 1, glow: 0.6 },
  crrSpinB: { hip: [0, -78], ln: -6, hd: -6, hF: [12, -54], hB: [24, 0], fF: [34, 0], fB: [-30, 0], pl: 70, pa: -80, aux: 1, glow: 0.8 },
  crrSpinC: { hip: [0, -78], ln: -6, hd: -4, hF: [14, -52], hB: [24, 0], fF: [34, 0], fB: [-30, 0], pl: 70, pa: 10, aux: 1, glow: 1 },
  crrSpinD: { hip: [0, -78], ln: -6, hd: -2, hF: [10, -50], hB: [24, 0], fF: [34, 0], fB: [-30, 0], pl: 70, pa: 100, aux: 1, glow: 1 },
  crrIncenseBurst: { hip: [0, -60], ln: 18, hd: 10, hF: [36, 32], hB: [-34, 26], fF: [40, 0], fB: [-40, 0], pl: 40, pa: 90, aux: 1, glow: 1 },
  // a mão que puxa: a corrente sai reta e volta; a palma de trás faz a garra
  crrPullW: { hip: [-10, -76], ln: -10, hd: 8, hF: [-4, 12], hB: [26, -10], fF: [30, 0], fB: [-34, 0], pl: 26, pa: 170, glow: 0.4 },
  crrPull: { hip: [20, -70], ln: 16, hd: 2, hF: [56, -6], hB: [44, -16], fF: [62, 0], fB: [-34, 0], pl: 150, pa: -2, aux: 0.6, glow: 1 },
  crrPullBack: { hip: [-16, -74], ln: -14, hd: 10, hF: [6, 6], hB: [-16, 4], fF: [28, 0], fB: [-46, -6], pl: 60, pa: 20, aux: 0.4, glow: 0.5 },
  // desfazer: o corpo some num sopro e reaparece já virado
  crrReform: { hip: [6, -76], ln: 4, hd: 8, hF: [30, 10], hB: [20, 0], fF: [36, 0], fB: [-28, 0], pl: 30, pa: 60, aux: 1, glow: 0.6 },
  // no ar
  crrDiveCallW: { hip: [0, -94], ln: -6, hd: 6, hF: [12, -24], hB: [-30, -30], fF: [16, -40], fB: [-12, -24], pl: 30, pa: -110, aux: 0.7, glow: 0.5 },
  crrDiveCall: { hip: [0, -90], ln: 20, hd: 12, hF: [22, 6], hB: [52, 22], fF: [18, -38], fB: [-12, -22], pl: 40, pa: 60, aux: 1, glow: 1 },
  crrFogFall: { hip: [0, -96], ln: 20, hd: 22, hF: [14, 24], hB: [8, 22], fF: [10, -40], fB: [-6, -30], aux: 1, glow: 0.6 },
  // supremo
  crrXWhirlW: { hip: [-6, -74], ln: -8, hd: 8, hF: [-6, 16], hB: [22, -6], fF: [32, 0], fB: [-32, 0], pl: 70, pa: 170, aux: 1, glow: 1 },
  crrXWhirl: { hip: [20, -66], ln: 16, hd: 2, hF: [52, 0], hB: [20, -10], fF: [60, 0], fB: [-34, 0], pl: 100, pa: 10, aux: 1, glow: 1 },
  crrXPalm: { hip: [24, -68], ln: 16, hd: 0, hF: [40, -30], hB: [60, -14], fF: [56, 0], fB: [-34, 0], pl: 40, pa: -60, aux: 1, glow: 1 },
}));

Object.assign(CRR_DEF.anims, {
  // reaparece: o corpo se refaz da névoa, já virado
  crrReformAnim: { k: [[0, { p: 'crrVanish', vis: 0.3, gh: 1 }], [5, { p: 'crrReform', vis: 1, gh: 0.4 }, 'o'], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
});

Object.assign(MOVES.cerracao, {
  SN: {
    name: 'Mão da Cerração', s: 12, a: 3, r: 20, special: true,
    desc: 'Uma mão de névoa sobe do ponto de névoa mais perto do rival — nas costas dele, se ele está num banco — e o agarra para o alto. Sem névoa no palco, sai do turíbulo, mais fraca.',
    anim: [[0, 'ready'], [5, { p: 'crrSummonW', gh: 0.2 }, 'o'], [10, { p: 'crrSummonW', hd: 12 }, 'sine'], [12, { p: 'crrSummon', gh: 0.6 }, 'snap'], [18, 'crrSummon'], [26, { p: 'crrSummon', glow: 0.5 }, 'sine'], [35, 'ready', 'sine']],
    proj: [[12, 'crrHand']],
    ev: [[5, 'crrSigilFx'], [12, 'crrCallFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Serpente de Névoa', s: 11, a: 3, r: 18, special: true,
    desc: 'O turíbulo risca um S e uma serpente de névoa sai do chão de névoa mais perto do rival e corre rente. Dentro da névoa ela nada mais rápido; se nadou o bastante, chega mais forte.',
    anim: [[0, 'ready'], [5, { p: 'crrSnakeW', gh: 0.3 }, 'o'], [9, { p: 'crrSnakeW', pa: 150 }, 'sine'], [11, { p: 'crrSnake', gh: 0.8 }, 'snap'], [16, 'crrSnake'], [22, { p: 'crrSnake', glow: 0.4 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 200], [14, 0]],
    proj: [[11, 'crrSerpent']],
    ev: [[5, 'crrSigilFx'], [11, 'crrCallFx']],
    cancel: ['X'], cw: [11, 24],
  },
  SD: {
    name: 'Exalar a Cerração', s: 12, a: 4, r: 20, special: true,
    desc: 'Inclina para trás e despeja o turíbulo à frente: um banco de névoa rola até uns 210 dele (ou engrossa o que já estiver lá). A onda baixa acerta quem estiver no caminho.',
    anim: [[0, 'ready'], [5, { p: 'crrExhaleW', gh: 0.2 }, 'o'], [10, { p: 'crrExhaleW', hip: [-12, -80] }, 'sine'], [12, { p: 'crrExhale', gh: 0.8 }, 'snap'], [17, 'crrExhale'], [24, 'crrExhaleEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 160], [15, 0]],
    hits: [{ f: 12, n: 4, box: [40, -64, 230, 64], dmg: 14, stun: 20, bstun: 10, kb: [240, 0], stop: 3, h: 'low', fx: 'crrSmoke', sfx: 'crrExhale' }],
    script(M, F, O, f) { if (f === CRR_SD_F) crrAddFog(M, F, F.x + F.face * CRR_SD_AT, CRR_SD_D, CRR_SD_W, 'SD'); },
    ev: [[5, 'crrSigilFx'], [12, 'crrExhaleFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SU: {
    name: 'Voo da Garça', s: 5, a: 10, r: 18, special: true, landEnds: true, landLag: 10,
    desc: 'Sobe junto com uma garça de névoa, o turíbulo de ponta para cima: intangível no começo. Se o rival está sobre um banco, outra garça levanta voo de dentro dele.',
    anim: [[0, 'ready'], [3, { p: 'crrHeronW', gh: 0.2 }, 'o'], [5, { p: 'crrHeron', gh: 1 }, 'snap'], [12, { p: 'crrHeron', gh: 0.8 }], [16, { p: 'crrHeronTop', gh: 0.4 }, 'o'], [24, { p: 'crrFall', gh: 0 }, 'sine'], [33, 'crrFall']],
    vel: [[0, 0], [2, 300], [5, 120]],
    impulse: [[5, -1460, 80]],
    inv: [1, 6],
    hits: [
      { f: 5, n: 4, seg: [CRR_CENSER, ['hip', 'neck', 'head']], pad: 30, dmg: 28, stun: 30, bstun: 13, kb: [60, -760], akb: [60, -820], stop: 6, h: 'mid', fx: 'crrFeather', sfx: 'crrWing' },
      { f: 9, n: 6, seg: [CRR_CENSER, ['neck', 'head']], pad: 32, dmg: 36, stun: 34, kb: [220, -900], akb: [240, -940], stop: 8, h: 'mid', fx: 'crrHeavy', sfx: 'crrSwing', big: 1 },
    ],
    script(M, F, O, f) {
      if (f !== 5 || !F.crrAim) return;
      if (crrBankAt(F, F.crrAim.x, CRR_DGONE) >= 0) spawnProjectile(M, F, O, 'crrHeron', { mode: 'up' });
    },
    ev: [[3, 'crrFloorFx'], [5, 'crrHeronFx']],
    cancel: ['X'], cw: [9, 24],
  },
  SB: {
    name: 'Desfazer na Cerração', s: CRR_SB_IN, a: 3, r: 11, special: true, whiffCancel: true,
    desc: 'Dentro de um banco, se desfaz na névoa e reaparece nas costas do rival (se ele está na névoa) ou na ponta do banco mais longe; rasga o banco que deixou. Dá para emendar um golpe logo ao reaparecer. Fora da névoa, recua num passo de bruma e deixa um banco ralo.',
    anim: [[0, 'ready'], [3, { p: 'crrVanish', vis: 0.5, gh: 1 }, 'o'], [6, { p: 'crrVanish', vis: 0.1, gh: 0.6 }, 'sine'], [13, { p: 'crrVanish', vis: 0.1, gh: 0.4 }],
      [16, { p: 'crrReform', vis: 1, gh: 0 }, 'o'], [22, { p: 'crrReform', gh: 0 }, 'sine'], [28, 'ready', 'sine']],
    cancel: ['L1', 'LF', 'LD', 'K', 'KF', 'KD', 'H', 'HF', 'HU', 'SN', 'SF', 'X'], cw: [CRR_SB_IN, 26],
    // ao reaparecer, a névoa que o refaz estoura em volta dele (só no teleporte; o passo de bruma não acerta)
    hits: [{ f: CRR_SB_IN, n: 3, box: [-50, -190, 150, 190], dmg: 18, stun: 24, bstun: 10, kb: [260, -120], akb: [260, -300], stop: 4, h: 'mid', fx: 'crrSmoke', sfx: 'crrExhale', crrTp: 1 }],
    script: crrStepScript,
    ev: [[1, 'crrVanishFx'], [CRR_SB_IN, 'crrReformFx']],
  },
  HD: {
    name: 'Incensar o Chão', s: 20, a: 4, r: 18,
    desc: 'Roda o turíbulo acima da cabeça: a névoa desce em volta dele e forma um banco (ou engrossa o banco em que ele está). Fecha com o estouro da fumaça.',
    anim: [[0, 'ready'], [4, { p: 'crrSpinA', gh: 0.3 }, 'o'], [8, 'crrSpinB', 'l'], [12, 'crrSpinC', 'l'], [16, 'crrSpinD', 'l'], [19, { p: 'crrSpinA', pa: 200 }, 'l'],
      [20, { p: 'crrIncenseBurst', gh: 0.8, sq: 0.94 }, 'snap'], [26, { p: 'crrIncenseBurst', sq: 1 }], [34, { p: 'crrIncenseBurst', glow: 0.3 }, 'o'], [42, 'ready', 'sine']],
    hits: [{ f: 20, n: 4, box: [-120, -190, 240, 190], dmg: 30, stun: 24, bstun: 12, kb: [380, -300], akb: [380, -420], stop: 6, h: 'mid', fx: 'crrSmoke', sfx: 'crrExhale', big: 1 }],
    script(M, F, O, f) { if (f === CRR_HD_F) crrAddFog(M, F, F.x, CRR_HD_D, CRR_HD_W, 'HD'); },
    ev: [[4, 'crrSigilFx'], [8, 'crrSpinFx'], [20, 'crrBurstFx']],
    cancel: ['S', 'X'], cw: [20, 32],
  },
  HB: {
    name: 'A Mão que Puxa', s: 10, a: 4, r: 18,
    desc: 'Se o rival está num banco, uma mão de névoa o agarra lá dentro e o arrasta até ele. Fora da névoa, a corrente do turíbulo voa e fisga.',
    anim: [[0, 'ready'], [5, { p: 'crrPullW', gh: 0.2 }, 'o'], [10, { p: 'crrPull', gh: 0.9 }, 'snap'], [14, 'crrPull'], [18, { p: 'crrPullBack', gh: 0.4 }, 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [10, 200], [13, 0], [16, -160], [20, 0]],
    hits: [
      { f: 10, n: 4, box: [50, -210, 270, 210], dmg: 36, stun: 30, bstun: 12, kb: [0, 0], pullTo: 90, stop: 6, h: 'mid', fx: 'crrGrasp', sfx: 'crrGrasp', crrFog: 1 },
      { f: 10, n: 4, seg: CRR_CENSER, pad: 22, dmg: 34, stun: 28, bstun: 12, kb: [0, 0], pullTo: 100, stop: 6, h: 'mid', fx: 'crrEmber', sfx: 'crrChain', crrChain: 1 },
    ],
    ev: [[5, 'crrChainFx'], [10, 'crrPullFx']],
    cancel: ['S', 'X'], cw: [10, 26],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Garça que Mergulha', s: 8, a: 6, r: 12, air: true, special: true, landLag: 8,
    desc: 'No ar, o braço varre para baixo e uma garça de névoa sai em diagonal, mergulhando no rival.',
    anim: [[0, 'crrFall'], [4, { p: 'crrDiveCallW', gh: 0.2 }, 'o'], [8, { p: 'crrDiveCall', gh: 0.6 }, 'snap'], [14, 'crrDiveCall'], [26, { p: 'crrFall', gh: 0 }, 'sine']],
    impulse: [[4, -240]],
    proj: [[8, 'crrHeron', { mode: 'dive' }]],
    ev: [[4, 'crrSigilFx'], [8, 'crrCallFx']],
  },
  JSD: {
    name: 'Cair em Névoa', s: 6, a: 30, r: 10, air: true, special: true, landEnds: true, landLag: 8, inv: [4, 36],
    desc: 'No ar, o corpo vira névoa e cai intangível até o chão; no pouso a névoa se espalha num banco e o sopro acerta quem estiver perto.',
    anim: [[0, 'crrFall'], [4, { p: 'crrFogFall', vis: 0.5, gh: 1 }, 'o'], [8, { p: 'crrFogFall', vis: 0.18, gh: 0.6 }, 'sine'], [36, { p: 'crrFogFall', vis: 0.18 }], [46, { p: 'crrFall', vis: 1 }, 'sine']],
    script(M, F, O, f) { if (f >= 6 && !M.cine) { F.vy = CRR_JSD_V; F.vx *= 0.8; } },
    onLand(M, F, O) {
      crrAddFog(M, F, F.x, CRR_JSD_D, CRR_JSD_W, 'JSD');
      if (O) spawnProjectile(M, F, O, 'crrPuff', {});
      playAnim(F, 'crrReformAnim');
      emit(M, 'mvfx', F, { name: 'crrLandFog', o: {}, mv: 'JSD' });
    },
    ev: [[4, 'crrVanishFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Cerração Total', super: true, special: true, freeze: 20,
    desc: 'O turíbulo em roda pega o rival e a névoa inunda o palco: três mãos o agarram, duas serpentes apertam, cinco garças mergulham, ele se desfaz e reaparece nas costas, e a névoa inteira vira uma serpente de incenso que desaba (mais forte com mais névoa no palco).',
    s: 16, a: 8, r: 22,
    anim: [[0, 'ready'], [5, { p: 'crrXWhirlW', gh: 0.3 }, 'o'], [14, { p: 'crrXWhirlW', pa: 230 }, 'l'], [16, { p: 'crrXWhirl', gh: 1 }, 'snap'], [24, 'crrXWhirl'], [32, { p: 'crrThrowEnd', gh: 0 }, 'o'], [46, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) crrChase(F, O, 90, 1200);
      else F.vx *= 0.8;
    },
    hits: [{ f: 16, n: 8, seg: CRR_CENSER_ARM, pad: 34, dmg: CRR_X_OPEN, stun: 40, bstun: 26, kb: [60, -120], stop: 10, h: 'mid', fx: 'crrHeavy', sfx: 'crrSwing', chip: 20, g: 60, big: 2, cine: 'crrShroud' }],
    ev: [[2, 'crrXCall'], [16, 'crrArcFx']],
  },
});

// ---------- desfazer na cerração ----------
// para onde ele vai: nas costas do rival (se o rival está num banco), senão na ponta do banco mais longe dele
function crrStepTarget(F, aim) {
  const lim = crrLim();
  if (aim && crrBankAt(F, aim.x, CRR_STEP_D) >= 0) {
    // nas costas dele; encostado na parede (o ponto preso cola nele), do outro lado, na frente
    const back = clamp(aim.x - (aim.face || 1) * CRR_SB_BACK, -lim, lim);
    if (Math.abs(back - aim.x) >= CRR_SB_BACK * 0.7) return back;
    return clamp(aim.x + (aim.face || 1) * CRR_SB_BACK, -lim, lim);
  }
  let best = null, bd = -1;
  F.crrBanks.forEach((b, i) => {
    if (i === F.crrIn) return;
    const d = Math.abs(b.x - F.x);
    if (d > bd) { bd = d; best = b; }
  });
  if (best) return clamp(best.x + crrLado(best.x - F.x, F.face) * best.w * 0.5, -lim, lim);
  const own = F.crrBanks[F.crrIn];
  if (!own) return F.x;
  const away = aim ? -crrLado(aim.x - own.x, F.face) : -F.face;
  return clamp(own.x + away * own.w * 0.8, -lim, lim);
}
function crrStepScript(M, F, O, f) {
  if (M.cine) return;
  if (F.crrSbMode) {
    // desfeito: parado, intangível, e reaparece no quadro 14
    F.vx = 0;
    if (f >= 1 && f < CRR_SB_IN) F.inv = Math.max(F.inv, 1);
    if (f === 1) {
      F.crrTpX = crrStepTarget(F, F.crrAim);
      const from = F.x;
      if (F.crrIn >= 0) crrCut(M, F, F.crrIn, CRR_SB_TEAR, 'SB');
      F.crrFind = 0; // o rival perdido perde a pista quando ele some (e de novo quando reaparece)
      emit(M, 'crrVanish', F, { px: from, tx: F.crrTpX });
    }
    // reaparece no gerente, depois dos dois lutadores: o rival não o vê trocar de lado no meio do quadro (com o monge no
    // slot 0 ele se viraria no mesmo quadro; no slot 1, só no seguinte)
    if (f === CRR_SB_IN) crrReq(M, F).tp = F.crrTpX;
    return;
  }
  // passo de bruma: recua num sopro e deixa um banco ralo onde estava
  if (f === 1) { crrAddFog(M, F, F.x, CRR_SB_MIST_D, CRR_SB_MIST_W, 'SB'); emit(M, 'crrMistStep', F, { px: F.x }); }
  if (f >= 2 && f <= 9) { F.vx = -F.face * CRR_SB_STEP_V * (1 - (f - 2) / 9); F.inv = Math.max(F.inv, f <= 8 ? 1 : 0); }
  else F.vx *= 0.6;
}

// ---------- cinemática do supremo: Cerração Total ----------
CRR_DEF.anims['cine.crrShroud'] = {
  k: [
    [0, { p: 'crrXWhirl', gh: 0.6 }], [10, { p: 'crrThrowEnd', gh: 0 }, 'o'],
    // 16: ergue o turíbulo; a névoa desce e inunda o palco
    [16, { p: 'crrRaise', sq: 0.96 }, 'snap'], [30, { p: 'crrRaise', hd: -10 }, 'sine'], [62, { p: 'crrCast', gh: 0.2 }, 'o'],
    // 70 a 200: ele conjura (mãos, serpentes, garças), as palmas acompanham
    [96, { p: 'crrSummon', gh: 0.2 }, 'sine'], [126, { p: 'crrSnake' }, 'sine'], [156, { p: 'crrCast' }, 'sine'], [190, { p: 'crrDiveCall', hip: [0, -84], fF: [32, 0], fB: [-30, 0] }, 'sine'],
    // 212 a 236: se desfaz; 244: reaparece nas costas; 250: a serpente de incenso desaba
    [212, { p: 'crrVanish', vis: 0.6, gh: 1 }, 'o'], [222, { p: 'crrVanish', vis: 0 }, 'sine'], [238, { p: 'crrVanish', vis: 0 }],
    [244, { p: 'crrReform', vis: 1, gh: 1 }, 'o'], [250, { p: 'crrXPalm', gh: 1 }, 'snap'], [264, 'crrXPalm'],
    [278, { p: 'crrReform', glow: 0.4, gh: 0 }, 'o'], [CRR_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.crrShroud = {
  len: CRR_X_LEN, aAnim: 'cine.crrShroud',
  vAnim: [[0, 'cineHit'], [22, 'cineHitLoop'], [CRR_X_HANDS[0][0], 'crrSeized'], [CRR_X_SNAKES[0][0], 'crrCoiled'], [CRR_X_HERONS[0][0], 'cineHit'], [CRR_X_HERONS[0][0] + 4, 'cineHitLoop'], [CRR_X_FINAL - 4, 'cineHit']],
  setup(M, A, D) {
    crrInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 240, lim - 240);
    A.crrXFog = crrFogSum(A);
    emit(M, 'crrXSetup', A, { target: D.slot, cx: vx, side: f, ux: vx - f * 170, fog: Math.round(A.crrXFog) });
    return {
      // ele fica a 170 do rival, conjurando; some; reaparece nas costas dele (do outro lado) e a palma solta tudo
      a: [[0, A.x, 0], [16, vx - f * 170, 0, 'o'], [212, vx - f * 170, 0], [240, vx + f * 90, 0, 'io'], [CRR_X_FINAL, vx + f * 64, 0, 'o'], [CRR_X_LEN, vx + f * 70, 0]],
      // o rival é erguido pelas mãos, apertado pelas serpentes e varrido pelas garças
      v: [[0, D.x, D.y], [22, vx, -10, 'o'], [CRR_X_HANDS[2][0] + 6, vx, -150, 'io'], [CRR_X_SNAKES[1][0] + 6, vx, -120, 'sine'], [CRR_X_HERONS[4][0] + 4, vx, -40, 'i2'], [CRR_X_FINAL - 1, vx, -24, 'sine']],
    };
  },
  events: [
    [20, 'crrXFlood'], [60, 'crrXGrade'],
    ...CRR_X_HANDS.map(([f]) => [f - 8, 'crrXHand']),
    ...CRR_X_HANDS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'crrGrasp', sfx: 'crrGrasp' }]),
    ...CRR_X_SNAKES.map(([f]) => [f - 10, 'crrXSnake']),
    ...CRR_X_SNAKES.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'crrCoil', sfx: 'crrHiss', big: 1 }]),
    [CRR_X_HERONS[0][0] - 10, 'crrXHerons'],
    ...CRR_X_HERONS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'crrFeather', sfx: 'crrWing' }]),
    [212, 'crrXVanish'], [CRR_X_FINAL - 8, 'crrXDragon'], [CRR_X_FINAL + 2, 'crrXCrash'], [284, 'crrXClear'],
  ],
  step(M, A, D, f) {
    // a névoa do palco engrossa o golpe final: +1 a cada 15 de densidade somada, até 20 (antes do golpe, no mesmo quadro)
    if (f === CRR_X_FINAL && D.hp > 1) {
      const extra = Math.min(CRR_X_FOG_MAX, Math.floor((A.crrXFog || 0) / CRR_X_FOG_DIV));
      if (extra > 0) {
        D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra;
        emit(M, 'crrXFogBonus', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 });
      }
    }
    // depois: a névoa que sobrou assenta num banco em volta de onde o rival caiu
    if (f === CRR_X_LEN - 2) crrAddFog(M, A, D.x, CRR_X_AFTER_D, CRR_X_AFTER_W, 'X');
  },
  final: { f: CRR_X_FINAL, hit: { dmg: CRR_X_LAST, stun: 44, kb: [1300, -320], akb: [1300, -360], wb: true, stop: 20, h: 'mid', fx: 'crrXHit', sfx: 'crrXCrash', big: 2 } },
  cam: [[0, 'mid', 1.05], [18, 'victim', 0.95], [56, 'mid', 0.78], [96, 'victim', 0.9], [150, 'victim', 0.95], [200, 'mid', 0.85], [236, 'victim', 1.1], [CRR_X_FINAL, 'victim', 1.25], [262, 'mid', 0.85], [CRR_X_LEN, 'mid', 1.0]],
};
