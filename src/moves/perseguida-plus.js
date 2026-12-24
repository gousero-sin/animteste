// Perseguida — golpes por direção, aéreos de ↓ e a IA. Dança de salão nos telhados: passos longos e leves, a palma
// aberta, a ponta da sapatilha, o véu que acompanha cada giro.
//   → leve   Passo de Leque      passo cruzado e a palma da frente em leque
//   ↑ leve   Pulso Erguido       o pulso de âmbar sobe na frente do rosto · contra quem pula
//   ↓ leve   Mão Rasteira        agachada, a palma rente ao chão · baixo
//   ← leve   Recuo de Seda       recua meio passo e a palma de trás estala
//   → chute  Passo Longo         passo de valsa e a ponta da sapatilha avança
//   ↑ chute  Chute em Leque      a perna sobe em arco pela fenda do vestido · ergue
//   ← chute  Coice de Seda       de costas, o calcanhar de trás · empurra
//   no ar ↓  Gota de Essência · Salto de Pluma · Cascata de Cetim (crava)
'use strict';

Object.assign(PSG_DEF.poses, psgPoses({
  psgFanStepW: { hip: [-8, -78], ln: 4, hd: -4, hF: [16, -14], hB: [-10, 20], fF: [20, 0], fB: [-44, 0] },
  psgFanStep: { hip: [24, -74], ln: 18, hd: -8, hF: [62, -20], hB: [-24, 18], fF: [66, 0], fB: [-30, -6], glow: 0.3, aux: 0.4 },
  psgRaiseW: { hip: [-4, -70], ln: 12, hd: -4, hF: [30, 8], hB: [-14, 22], fF: [34, 0], fB: [-36, 0] },
  psgRaise: { hip: [18, -84], ln: 0, hd: -14, hF: [78, -40], hB: [-24, 20], fF: [38, 0], fB: [-32, -4], glow: 0.4 },
  psgLowPalmW: { hip: [-4, -56], ln: 20, hd: -4, hF: [24, 20], hB: [-16, 24], fF: [36, 0], fB: [-40, 0] },
  psgLowPalm: { hip: [12, -44], ln: 36, hd: -12, hF: [60, 40], hB: [-26, 18], fF: [58, 0], fB: [-42, 0] },
  psgRecoilW: { hip: [-14, -78], ln: -8, hd: 6, hF: [26, -8], hB: [-30, -6], fF: [26, 0], fB: [-48, 0] },
  psgRecoil: { hip: [4, -78], ln: 12, hd: -6, hF: [12, 16], hB: [62, -16], fF: [38, 0], fB: [-46, 0], glow: 0.3 },
  psgLongW: { hip: [-6, -82], ln: 2, hd: -4, hF: [28, -20], hB: [-28, 4], fF: [20, -30], fB: [-34, 0] },
  psgLong: { hip: [24, -84], ln: -14, hd: 2, hF: [26, -28], hB: [-38, -4], fF: [104, -40], fB: [-26, 0] },
  psgFanKickW: { hip: [-6, -64], ln: 18, hd: -6, hF: [30, 10], hB: [-26, 12], fF: [36, 0], fB: [-38, 0] },
  psgFanKick: { hip: [0, -90], ln: -20, hd: -6, hF: [20, -30], hB: [-40, -8], fF: [56, -110], fB: [-22, 0], aux: 0.3 },
  psgFanKickEnd: { hip: [2, -88], ln: -10, hd: -4, hF: [26, -24], hB: [-34, 0], fF: [44, -60], fB: [-24, 0] },
  psgMuleW: { hip: [-4, -82], ln: 20, hd: 4, hF: [24, 8], hB: [-30, 6], fF: [30, 0], fB: [-18, -30], turn: 0.6 },
  psgMule: { hip: [6, -84], ln: 40, hd: 14, hF: [22, 26], hB: [-6, 32], fF: [26, 0], fB: [-100, -60], turn: 1 },
  // aéreos de ↓
  psgDropW: { hip: [0, -92], ln: -6, hd: 4, hF: [10, -40], hB: [-24, -10], fF: [20, -40], fB: [-14, -24] },
  psgDrop: { hip: [0, -88], ln: 30, hd: -12, hF: [36, 44], hB: [-26, 0], fF: [18, -36], fB: [-16, -20], glow: 0.4 },
  psgFeatherW: { hip: [0, -94], ln: 12, hd: 2, hF: [26, -20], hB: [-26, -10], fF: [6, -50], fB: [-14, -32] },
  psgFeather: { hip: [0, -86], ln: 8, hd: 0, hF: [30, -26], hB: [-36, -16], fF: [36, 10], fB: [-14, -30] },
  psgCascadeW: { hip: [0, -94], ln: -22, hd: 14, hF: [-12, -60], hB: [-30, -52], fF: [16, -38], fB: [-16, -24], aux: 0.4 },
  psgCascade: { hip: [0, -86], ln: 42, hd: -16, hF: [44, 40], hB: [30, 44], fF: [-18, -44], fB: [-36, -30], glow: 0.7, aux: 1 },
}));

const PSG_CASCADE_BOX = [-10, -60, 150, 110];

Object.assign(MOVES.perseguida, {
  LF: {
    name: 'Passo de Leque', s: 7, a: 3, r: 13,
    anim: [[0, 'ready'], [4, 'psgFanStepW', 'o'], [7, { p: 'psgFanStep', gh: 0.4 }, 'snap'], [10, 'psgFanStep'], [16, 'psgPalmEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 600], [8, 170], [10, 0]],
    hits: [{ f: 7, n: 3, seg: PSG_ARM_F, pad: 30, dmg: 34, stun: 18, bstun: 11, kb: [240, 0], stop: 5, h: 'mid', fx: 'psgSilk', sfx: 'psgSilkHit' }],
    ev: [[3, 'psgStepFx'], [7, 'psgPalmFx']],
    cancel: ['K', 'H', 'S', 'X'], cw: [7, 18],
  },
  LU: {
    name: 'Pulso Erguido', s: 6, a: 4, r: 14,
    anim: [[0, 'ready'], [3, 'psgRaiseW', 'o'], [6, { p: 'psgRaise', gh: 0.5 }, 'snap'], [10, 'psgRaise'], [16, 'psgPalmEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PSG_ARM_F, pad: 26, dmg: 32, stun: 18, bstun: 11, kb: [140, 0], akb: [120, -520], stop: 5, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }],
    ev: [[6, 'psgAmberFx']],
    cancel: ['K', 'HU', 'S', 'X'], cw: [6, 18],
  },
  LD: {
    name: 'Mão Rasteira', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'psgLowPalmW', 'o'], [6, { p: 'psgLowPalm', gh: 0.3 }, 'snap'], [9, 'psgLowPalm'], [14, 'psgLowPalmW', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PSG_ARM_F, pad: 22, dmg: 30, stun: 17, bstun: 10, kb: [180, 0], stop: 5, h: 'low', fx: 'psgSilk', sfx: 'psgSilkHit' }],
    ev: [[3, 'psgStepFx'], [6, 'psgPalmFx']],
    cancel: ['KD', 'S', 'X'], cw: [6, 16],
  },
  LB: {
    name: 'Recuo de Seda', s: 7, a: 3, r: 14,
    anim: [[0, 'ready'], [3, { p: 'psgRecoilW', gh: 0.3 }, 'o'], [7, { p: 'psgRecoil', gh: 0.5 }, 'snap'], [10, 'psgRecoil'], [16, 'psgPalmEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0], [10, -620], [16, 0]],
    hits: [{ f: 7, n: 3, seg: PSG_ARM_B, pad: 22, dmg: 32, stun: 18, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }],
    ev: [[1, 'psgBackFx'], [7, 'psgAmberFx']],
    cancel: ['K', 'S', 'X'], cw: [7, 18],
  },
  KF: {
    name: 'Passo Longo', s: 10, a: 4, r: 14,
    anim: [[0, 'ready'], [5, 'psgLongW', 'o'], [10, { p: 'psgLong', gh: 0.5 }, 'snap'], [14, 'psgLong'], [19, 'psgToeEnd', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [4, 560], [10, 200], [12, 0]],
    hits: [{ f: 10, n: 4, seg: PSG_LEG_F, pad: 44, dmg: 52, stun: 20, bstun: 13, kb: [440, 0], stop: 6, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }],
    ev: [[4, 'psgStepFx'], [10, 'psgKickFx']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [10, 20],
  },
  KU: {
    name: 'Chute em Leque', s: 9, a: 5, r: 16,
    anim: [[0, 'ready'], [4, 'psgFanKickW', 'o'], [9, { p: 'psgFanKick', gh: 0.6 }, 'snap'], [14, 'psgFanKick'], [20, 'psgFanKickEnd', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [9, 40], [11, 0]],
    hits: [{ f: 9, n: 5, seg: PSG_LEG_F, pad: 24, dmg: 50, stun: 20, bstun: 13, kb: [160, -620], akb: [140, -720], stop: 6, h: 'mid', fx: 'psgKick', sfx: 'psgKick', jp: 0 }],
    ev: [[4, 'psgScentFx'], [9, 'psgFanKickFx']],
    cancel: ['HU', 'S', 'X'], cw: [9, 22],
  },
  KB: {
    name: 'Coice de Seda', s: 10, a: 4, r: 15,
    anim: [[0, 'ready'], [5, { p: 'psgMuleW', gh: 0.2 }, 'o'], [10, { p: 'psgMule', gh: 0.6 }, 'snap'], [14, 'psgMule'], [20, { p: 'psgMuleW', turn: 1.6 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine'], [29, { p: 'ready', turn: 0 }, 'h']],
    vel: [[0, 0], [5, 300], [10, 100], [12, 0]],
    hits: [{ f: 10, n: 4, seg: PSG_LEG_B, pad: 32, dmg: 54, stun: 21, bstun: 13, kb: [540, 0], stop: 7, h: 'mid', fx: 'psgKick', sfx: 'psgKick', big: 1 }],
    ev: [[5, 'psgStepFx'], [10, 'psgKickFx']],
    cancel: ['H', 'S', 'X'], cw: [10, 20],
  },
  JLD: {
    name: 'Gota de Essência', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'psgFall'], [3, 'psgDropW', 'o'], [6, { p: 'psgDrop', gh: 0.5 }, 'snap'], [10, 'psgDrop'], [22, { p: 'psgFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: PSG_ARM_F, pad: 24, dmg: 36, stun: 18, kb: [200, -120], akb: [160, 420], stop: 5, h: 'high', fx: 'psgScentDown', sfx: 'psgSilkHit' }],
    ev: [[6, 'psgPalmFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 16],
  },
  JKD: {
    name: 'Salto de Pluma', s: 7, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'psgFall'], [3, 'psgFeatherW', 'o'], [7, { p: 'psgFeather', gh: 0.5 }, 'snap'], [13, 'psgFeather'], [25, { p: 'psgFall', gh: 0 }, 'sine']],
    impulse: [[7, 520, 160]],
    hits: [{ f: 7, n: 6, seg: PSG_LEG_F, pad: 26, dmg: 48, stun: 20, kb: [260, -160], akb: [220, -460], stop: 6, h: 'high', fx: 'psgKick', sfx: 'psgKick' }],
    hitBounce: [120, 760],
    ev: [[7, 'psgKickFx']],
    cancel: ['JH', 'JS'], cw: [7, 18],
  },
  JHD: {
    name: 'Cascata de Cetim', s: 10, a: 6, r: 14, air: true, landLag: 9,
    anim: [[0, 'psgFall'], [4, { p: 'psgCascadeW', gh: 0.3 }, 'o'], [10, { p: 'psgCascade', gh: 0.9 }, 'snap'], [16, 'psgCascade'], [30, { p: 'psgLand', gh: 0 }, 'o']],
    impulse: [[10, 760, 140]],
    hits: [{ f: 10, n: 6, box: PSG_CASCADE_BOX, dmg: 62, stun: 22, kb: [240, -180], akb: [180, 840], gb: true, stop: 8, h: 'high', fx: 'psgVeilHit', sfx: 'psgVeilCrack', big: 1 }],
    ev: [[4, 'psgVeilUpFx'], [10, 'psgVeilFx']],
  },
});

// ---------- IA ----------
// a vontade de cada jogada (probabilidade por quadro livre), medida no equilíbrio (out/travessia/perseguida/equilibrio.mjs)
const PSG_AI = { jumpChase: 0.12, jumpOver: 0.08, jumpIn: 0.012, invite: 0.34, kiss: 0.035, kissLow: 0.09, walk: 0.5, cloud: 0.02, lowCombo: 0.10, lowWalk: 0.08, lowKiss: 1.8 };
const psgKissesOf = (M, F) => M.projectiles.filter(P => !P.dead && P.type === 'psgBeijo' && P.owner === F.slot).length;
// o rival no chão, à frente e dentro do pulso (a mesma regra do gerente, vista pela IA)
function psgAiInviteOk(F, O, dist) {
  if (dist > PSG_PULSE_R - 24 || O.y < -2 || PSG_AIR_ST.has(O.st) || isInvulnerable(O)) return false;
  return psgSide(O.x - F.x, F.face) === F.face;
}
// Junta as pétalas com o beijo à meia distância (e renova as que estão para cair), solta o Convite quando as três estão
// prontas e o rival está no chão ao alcance, e anda até o alcance com as três
function psgAiHook(AI, M, F, O, dist) {
  if (!F.psgActs || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 250 && R() < 0.06) return IN.SUPER;
  if (F.psgN >= PSG_MAX) {
    if (psgAiInviteOk(F, O, dist) && O.st !== 'attack' && R() < PSG_AI.invite) return aiPress(AI, F, 'SD');
    if (dist > PSG_PULSE_R - 40 && O.y >= -2 && R() < PSG_AI.walk) { AI.plan = [{ bits: fwdBit(F), n: 8 }]; return fwdBit(F); }
    return undefined;
  }
  // o segundo pulo (pulo duplo desde 15/12/2026): persegue o rival que está no alto e, encurralada, passa por cima dele.
  // O plano solta o ↑ um quadro entre os dois pulos (o motor só aceita o segundo pulo num ↑ novo).
  const fw = fwdBit(F), lim = ARENA.half - ARENA.wallPad;
  if (O.y < -90 && dist < 320 && R() < PSG_AI.jumpChase) {
    AI.plan = [{ bits: IN.UP | fw, n: 3 }, { bits: fw, n: 9 }, { bits: IN.UP | fw, n: 3 }, { bits: fw, n: 7 }, { bits: (F2, O2) => (Math.abs(O2.x - F2.x) < 170 ? IN.KICK : fwdBit(F2)), n: 2 }];
    return IN.UP | fw;
  }
  // de meia distância, às vezes entra pelo alto: dois pulos e o chute aéreo descendo sobre o rival
  if (dist > 260 && dist < 430 && O.y >= -2 && O.st !== 'attack' && R() < PSG_AI.jumpIn) {
    AI.plan = [{ bits: IN.UP | fw, n: 3 }, { bits: fw, n: 10 }, { bits: IN.UP | fw, n: 3 }, { bits: fw, n: 8 }, { bits: (F2, O2) => (Math.abs(O2.x - F2.x) < 190 ? IN.KICK | IN.DOWN : fwdBit(F2)), n: 2 }];
    return IN.UP | fw;
  }
  if (Math.abs(F.x) > lim - 140 && Math.sign(F.x) !== Math.sign(O.x - F.x) && dist < 170 && O.y >= -2 && O.st !== 'attack' && R() < PSG_AI.jumpOver) {
    AI.plan = [{ bits: IN.UP | fw, n: 3 }, { bits: fw, n: 8 }, { bits: IN.UP | fw, n: 3 }, { bits: fw, n: 14 }];
    return IN.UP | fw;
  }
  // sem o cérebro (até o nível 4) o plano de zona do estilo recua e espera demais: ela anda até a meia distância e
  // emenda as sequências de perto (do nível 5 em diante o cérebro já faz isso)
  if (!AI.cfg.iq && O.st !== 'attack' && O.y >= -2) {
    if (dist < AI_PLUS.perseguida.range + 20 && R() < PSG_AI.lowCombo) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, AI_PLUS.perseguida.combos));
    if (dist > 240 && dist < 560 && R() < PSG_AI.lowWalk) { AI.plan = [{ bits: fwdBit(F), n: 10 }]; return fwdBit(F); }
  }
  const kisses = psgKissesOf(M, F);
  // as pétalas estão para cair: o beijo renova (e soma)
  if (F.psgN > 0 && F.psgT < 70 && kisses === 0 && dist > 150 && dist < 600 && R() < PSG_AI.kissLow) return aiPress(AI, F, 'SN');
  if (kisses < 2 && dist > 200 && dist < 620 && O.y > -160 && R() < PSG_AI.kiss * (AI.cfg.iq ? 1 : PSG_AI.lowKiss)) return aiPress(AI, F, 'SN');
  if (dist < 110 && O.y >= -2 && F.psgN < PSG_MAX && R() < PSG_AI.cloud) return aiPress(AI, F, 'SD');
  return undefined;
}

AI_PLUS.perseguida = {
  plan: 'zoner', range: 140, keep: 260,
  poke: ['L1', 'LF', 'K', 'LD', 'KD'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'HF', 'SB'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['HF'], ['L1', 'L2', 'H'], ['LB', 'LB2', 'LCB']],
  aiHook: psgAiHook,
};
