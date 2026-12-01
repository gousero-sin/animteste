// Mestre das Marionetes — golpes por direção, aéreos de ↓ e o combo neutro. Leve é do boneco (na mão sai da cruzeta; no
// palco, do lugar dele); chute é do mestre.
//   → leve   Passo do Boneco     um passo de marionete e o joelho · no palco anda 70 para o rival
//   ↑ leve   Braços ao Alto      o Lasca sobe de braços erguidos: lança curto
//   ↓ leve   Tamanco no Pé       o tamanco no peito do pé do rival (baixo)
//   ← leve   Passo Atrás         bate e recua · no palco recua 70 e leva o rival junto
//   → chute  Chute de Fraque     chute de lado avançando, as caudas abrem
//   ↑ chute  Joelho de Salão     joelho de dança que lança
//   ← chute  Calcanhar de Cauda  vira de costas e o calcanhar sai por baixo das caudas
//   no ar ↓  Prumo (o boneco desce a pique) · Âncora (pesado, quica) · Salto de Verniz (o mestre mergulha de sola)
//   LC       Três Pancadas       as três pancadas que abrem um espetáculo, o silêncio, a cortina e os dois tamancos
'use strict';

// ---------- ajudas dos roteiros dos combos ----------
// o primeiro acerto entrou e o rival ainda está atordoado (os acertos do boneco entram pela entidade, então a máscara
// de acertos do motor não serve de sinal: vale a confirmação do combo)
const MRN_HELD_ST = new Set(['hitstun', 'juggle']);
const mrnHeld = (F, O) => F.connected && F.confirmed && MRN_HELD_ST.has(O.st) && O.hp > 0;
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function mrnHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -mrnLim(), mrnLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o rival de pé onde está enquanto os dois corpos trabalham em volta dele
function mrnPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !mrnHeld(F, O)) return false;
  if (O.y < -2) { mrnHoldAt(O, O.x, O.y, 0.4, 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// nas pancadas dos combos o Lasca fica esta folga a mais do centro do rival: o golpe dele se lê fora do corpo do outro
const MRN_CLEAR = 24;
// põe o boneco do roteiro num ponto (k < 1: vai chegando), virado para `face`, na pose `pose`
function mrnPut(P, x, y, face, pose, k = 1) {
  const lim = mrnLim();
  P.x = lerp(P.x, clamp(x, -lim, lim), k); P.y = Math.min(0, lerp(P.y, y, k));
  if (face) P.face = face;
  if (pose) P.pose = pose;
}
// o boneco do roteiro deste combo (null fora do roteiro: o combo foi interrompido)
function mrnActor(M, F) { const P = mrnDollOf(M, F); return P && P.mode === 'script' ? P : null; }
const mrnSideOf = (F, O) => mrnLado(O.x, F.x, F.face);
// traz o rival `dist` para perto de quem bateu (o boneco no palco; o mestre na mão) e, com `step`, o boneco recua junto
function mrnBring(M, A, D, dist, step) {
  const P = A.mrnRem && A.mvAt === A.mrnRem ? mrnDollOf(M, A) : null;
  const from = P ? P.x : A.x, s = mrnLado(from, D.x, -A.face);
  if (P && step) mrnFly(P, P.x + s * step, 0, 8, { arc: 8, pose: 'mrnDWalk2', ease: 'o' });
  if (D.st === 'hitstun') D.vx = s * Math.sqrt(2 * GROUND_FRICTION * 0.75 * dist);
  else if (D.st === 'juggle') D.vx = s * dist * 3;
}

Object.assign(MRN_DEF.poses, mrnPoses({
  // Passo do Boneco: um passo curto do mestre e o Lasca dá o passo de marionete, joelho alto
  mrnStepW: { hip: [-6, -85], ln: -4, hd: 2, hF: [18, -36], hB: [-18, 26], fF: [14, 0], fB: [-18, 0], pl: 50, pa: 80, aux: 10 },
  mrnStep: { hip: [14, -80], ln: 12, hd: -4, hF: [50, -8], hB: [-24, 24], fF: [34, 0], fB: [-24, 0], pl: 92, pa: 34, aux: 10 },
  // Braços ao Alto: a cruzeta sobe reta, o boneco vai de braços erguidos
  mrnArmsW: { hip: [-2, -74], ln: 10, hd: 2, hF: [36, 0], hB: [-16, 30], fF: [16, 0], fB: [-16, 0], pl: 64, pa: 60, aux: 5 },
  mrnArms: { hip: [4, -88], ln: -4, hd: -8, hF: [42, -26], hB: [-20, 22], fF: [16, 0], fB: [-14, 0], pl: 84, pa: -30, aux: 5 },
  // Tamanco no Pé: dobra o joelho e baixa a cruzeta; o tamanco desce no peito do pé
  mrnLowW: { hip: [-2, -72], ln: 12, hd: 2, hF: [34, -6], hB: [-16, 30], fF: [18, 0], fB: [-18, 0], pl: 50, pa: 70, aux: 6 },
  mrnLow: { hip: [8, -62], ln: 22, hd: -2, hF: [48, 22], hB: [-18, 32], fF: [28, 0], fB: [-22, 0], pl: 82, pa: 56, aux: 6 },
  // Passo Atrás: bate e já sai de costas, o braço fica
  mrnBackW: { hip: [-2, -85], ln: 0, hd: 0, hF: [22, -34], hB: [-18, 26], fF: [16, 0], fB: [-14, 0], pl: 44, pa: 90, aux: 7 },
  mrnBack: { hip: [8, -82], ln: 12, hd: -4, hF: [50, -4], hB: [-24, 24], fF: [26, 0], fB: [-18, 0], pl: 92, pa: 26, aux: 7 },
  mrnBackOut: { hip: [-18, -84], ln: -10, hd: 4, hF: [44, -20], hB: [-28, 10], fF: [10, 0], fB: [-30, -6], pl: 60, pa: 50 },
  // Chute de Fraque: de lado, o corpo deita para trás e as caudas abrem
  mrnFrockW: { hip: [-6, -86], ln: 6, hd: 0, hF: [22, -50], hB: [-20, 14], fF: [20, -36], fB: [-12, 0] },
  mrnFrock: { hip: [4, -84], ln: -30, hd: 12, hF: [8, -56], hB: [-34, 0], fF: [88, -56], fB: [-14, 0] },
  mrnFrockEnd: { hip: [8, -84], ln: -8, hd: 2, hF: [24, -48], hB: [-22, 20], fF: [50, -14], fB: [-14, 0] },
  // Joelho de Salão: sobe num passo de dança, o joelho na frente
  mrnKneeW: { hip: [-2, -68], ln: 12, hd: 2, hF: [26, -36], hB: [-14, 34], fF: [16, 0], fB: [-18, 0] },
  mrnKnee: { hip: [8, -94], ln: -6, hd: -10, hF: [20, -58], hB: [-26, 12], fF: [34, -58], fB: [-8, -4] },
  mrnKneeTop: { hip: [4, -96], ln: -12, hd: -14, hF: [16, -60], hB: [-28, 4], fF: [26, -60], fB: [-12, -22] },
  // Calcanhar de Cauda (de costas sob turn 1: o pé de trás aponta para o rival)
  mrnHeelW: { hip: [-4, -84], ln: 16, hd: 4, hF: [20, -44], hB: [-24, 8], fF: [20, 0], fB: [-16, -30] },
  mrnHeel: { hip: [6, -84], ln: 36, hd: 14, hF: [30, -30], hB: [-4, 30], fF: [18, 0], fB: [-86, -60] },
  // no ar ↓
  mrnPlumbW: { hip: [0, -90], ln: -6, hd: -2, hF: [22, -40], hB: [-22, 6], fF: [16, -36], fB: [-10, -22], pl: 50, pa: 100, aux: 12 },
  mrnPlumb: { hip: [0, -88], ln: 16, hd: 4, hF: [40, 16], hB: [-24, 8], fF: [14, -36], fB: [-12, -18], pl: 110, pa: 78, aux: 12 },
  mrnAnchorW: { hip: [0, -92], ln: -16, hd: -8, hF: [10, -62], hB: [-20, 4], fF: [16, -36], fB: [-10, -24], pl: 100, pa: -90, aux: 12, glow: 0.5 },
  mrnAnchor: { hip: [0, -86], ln: 30, hd: 8, hF: [36, 30], hB: [-22, 14], fF: [14, -40], fB: [-12, -22], pl: 130, pa: 82, aux: 12, glow: 1 },
  mrnDiveW: { hip: [0, -92], ln: 8, hd: -4, hF: [20, -52], hB: [-24, 0], fF: [18, -50], fB: [-12, -34] },
  mrnDive: { hip: [0, -90], ln: -14, hd: 6, hF: [14, -56], hB: [-30, -4], fF: [56, -8], fB: [-12, -40] },
  // regência do combo: a cruzeta marca o compasso (alto, baixo) e o braço abre para a caixa-teatro
  mrnBeatUp: { hip: [-4, -87], ln: -6, hd: -6, hF: [34, -54], hB: [-24, 14], fF: [14, 0], fB: [-16, 0], glow: 0.4 },
  mrnBeat: { hip: [2, -84], ln: 8, hd: 2, hF: [48, -22], hB: [-24, 22], fF: [18, 0], fB: [-16, 0], glow: 0.8 },
  mrnCurtain: { hip: [-6, -84], ln: -12, hd: -4, hF: [30, -40], hB: [-34, -36], fF: [16, 0], fB: [-18, 0], glow: 0.6 },
  mrnPresent: { hip: [12, -80], ln: 18, hd: -4, hF: [60, -10], hB: [-36, -10], fF: [32, 0], fB: [-26, 0], glow: 1 },
}));

Object.assign(MOVES.puppeteer, {
  LF: {
    name: 'Passo do Boneco', s: 8, a: 3, r: 14, mrnDoll: true,
    anim: [[0, 'ready'], [4, 'mrnStepW', 'o'], [8, { p: 'mrnStep', gh: 0.4 }, 'snap'], [11, 'mrnStep'], [17, 'mrnTocEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 520], [8, 200], [11, 0]],
    hits: [{ f: 8, n: 3, seg: MRN_LINE, pad: 22, dmg: 34, stun: 19, bstun: 11, kb: [220, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDKnee', dj: ['kF', 'fF'] }],
    mrnGo: [{ f: 2, to: 'foe', max: 70, gap: 30, n: 6, arc: 10, pose: 'mrnDWalk1' }],
    ev: [[8, 'mrnPulso']],
  },
  LU: {
    name: 'Braços ao Alto', s: 7, a: 4, r: 16, mrnDoll: true,
    anim: [[0, 'ready'], [4, 'mrnArmsW', 'o'], [7, { p: 'mrnArms', gh: 0.5 }, 'snap'], [11, 'mrnArms'], [18, 'mrnTocEnd', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [8, 0]],
    hits: [{ f: 7, n: 4, seg: MRN_LINE, pad: 22, dmg: 34, stun: 22, bstun: 11, kb: [40, -620], akb: [40, -640], stop: 4, h: 'high', fx: 'mrnToc', sfx: 'mrnGuizo', dp: 'mrnDUp', dj: ['hF', 'hB'] }],
    mrnGo: [{ f: 4, to: 'rel', dx: 10, n: 7, arc: 36, pose: 'mrnDUp' }],
    ev: [[7, 'mrnPulso']],
  },
  LD: {
    name: 'Tamanco no Pé', s: 6, a: 3, r: 12, mrnDoll: true,
    anim: [[0, 'ready'], [3, 'mrnLowW', 'o'], [6, { p: 'mrnLow', gh: 0.4 }, 'snap'], [9, 'mrnLow'], [14, 'mrnLowW', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MRN_LINE, pad: 22, dmg: 30, stun: 18, bstun: 11, kb: [160, 0], stop: 4, h: 'low', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDLow', dj: ['fF'] }],
    ev: [[6, 'mrnPulso']],
  },
  LB: {
    name: 'Passo Atrás', s: 8, a: 3, r: 16, mrnDoll: true,
    anim: [[0, 'ready'], [4, 'mrnBackW', 'o'], [8, { p: 'mrnBack', gh: 0.5 }, 'snap'], [11, 'mrnBack'], [16, 'mrnBackOut', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 100], [9, -80], [12, -420], [17, -100], [20, 0]],
    hits: [{ f: 8, n: 3, seg: MRN_LINE, pad: 22, dmg: 32, stun: 20, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDHug', dj: ['hF', 'hB'], onHit(M, A, D) { mrnBring(M, A, D, 70, 70); } }],
    ev: [[8, 'mrnPulso']],
  },
  KF: {
    name: 'Chute de Fraque', s: 11, a: 4, r: 18,
    anim: [[0, 'ready'], [6, 'mrnFrockW', 'o'], [11, { p: 'mrnFrock', gh: 0.7 }, 'snap'], [15, 'mrnFrock'], [23, 'mrnFrockEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [9, 620], [14, 200], [17, 0]],
    hits: [{ f: 11, n: 4, seg: MRN_LEG_HIP, pad: 22, dmg: 54, stun: 22, bstun: 14, kb: [480, 0], stop: 6, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato', big: 1 }],
    ev: [[11, 'mrnChute']],
  },
  KU: {
    name: 'Joelho de Salão', s: 8, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [4, 'mrnKneeW', 'o'], [8, { p: 'mrnKnee', gh: 0.7 }, 'snap'], [12, 'mrnKneeTop'], [20, 'mrnFall', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [8, 60]],
    impulse: [[8, -680, 60]],
    hits: [{ f: 8, n: 4, seg: MRN_LEG_HIP, pad: 24, dmg: 50, stun: 30, bstun: 13, kb: [60, -1080], akb: [60, -1020], stop: 6, h: 'high', fx: 'mrnSapato', sfx: 'mrnSapato', big: 1 }],
    ev: [[8, 'mrnSalto']],
    jc: true, cw: [8, 24],
  },
  KB: {
    name: 'Calcanhar de Cauda', s: 11, a: 3, r: 20,
    anim: [[0, 'ready'], [6, { p: 'mrnHeelW', turn: 0.5 }, 'i2'], [11, { p: 'mrnHeel', turn: 1, gh: 0.7 }, 'snap'], [14, { p: 'mrnHeel', turn: 1.1, gh: 0.3 }], [22, { p: 'ready', turn: 2, gh: 0 }, 'o'], [34, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 180], [11, 60], [13, 0]],
    hits: [{ f: 11, n: 3, seg: MRN_HEEL_HIP, pad: 22, dmg: 54, stun: 24, bstun: 15, kb: [540, 0], stop: 6, h: 'mid', fx: 'mrnSapato', sfx: 'mrnSapato', big: 1 }],
    ev: [[11, 'mrnChute']],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Prumo', s: 7, a: 3, r: 11, air: true, landLag: 5, mrnDoll: true,
    anim: [[0, 'mrnFall'], [4, 'mrnPlumbW', 'o'], [7, { p: 'mrnPlumb', gh: 0.6 }, 'snap'], [10, 'mrnPlumb'], [21, 'mrnFall', 'sine']],
    hits: [{ f: 7, n: 3, seg: MRN_LINE, pad: 24, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'mrnToc', sfx: 'mrnToc', dp: 'mrnDDrop', dj: ['fF', 'fB'] }],
    mrnGo: [{ f: 2, to: 'rel', dx: 0, n: 6, arc: 54, pose: 'mrnDDrop' }],
    ev: [[7, 'mrnPulso']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [7, 17],
  },
  JHD: {
    name: 'Âncora', s: 12, a: 4, r: 12, air: true, landLag: 10, mrnDoll: true,
    anim: [[0, 'mrnFall'], [6, 'mrnAnchorW', 'o'], [12, { p: 'mrnAnchor', gh: 1 }, 'snap'], [16, 'mrnAnchor'], [28, 'mrnFall', 'sine']],
    hits: [{ f: 12, n: 4, seg: MRN_LINE, pad: 26, dmg: 60, stun: 24, bstun: 15, kb: [200, -280], akb: [120, 1000], gb: true, stop: 8, h: 'high', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 1, mrnHeavy: true, dp: 'mrnDDrop', dj: ['fF', 'fB'], dpad: 24 }],
    mrnGo: [{ f: 3, to: 'rel', dx: 8, n: 10, arc: 110, pose: 'mrnDDrop' }],
    ev: [[6, 'mrnPuxao']],
  },
  JKD: {
    name: 'Salto de Verniz', s: 9, a: 4, r: 10, air: true, landEnds: true, landLag: 8, lateHits: 10,
    anim: [[0, 'mrnFall'], [5, 'mrnDiveW', 'o'], [9, { p: 'mrnDive', gh: 0.7 }, 'snap'], [20, { p: 'mrnDive', gh: 0.4 }], [23, 'mrnFall', 'sine']],
    impulse: [[9, 1100, 760]],
    hitBounce: [220, 720],
    hits: [{ f: 9, n: 12, seg: MRN_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'mrnSapato', sfx: 'mrnSapato' }],
    ev: [[9, 'mrnChute']],
  },
  // ---------- combo fluido neutro: Três Pancadas ----------
  // as três pancadas que abrem um espetáculo: o Lasca bate três vezes com o bastão de contrarregra na testa do rival
  // (toc, toc, toc, cada uma mais lenta); no silêncio, a cortina da caixa-teatro abre sozinha e ele sai de lá com os dois
  // tamancos no peito
  LC: {
    name: 'Três Pancadas', s: 3, a: 38, r: 24, multi: true, mrnFin: true, mrnEnd: 'hand',
    anim: [
      [0, 'mrnToc2'], [1, 'mrnBeatUp', 'o'], [3, { p: 'mrnBeat', gh: 0.4 }, 'snap'], [7, 'mrnBeatUp', 'o'], [10, { p: 'mrnBeat', gh: 0.4 }, 'snap'], [15, 'mrnBeatUp', 'o'], [19, { p: 'mrnBeat', gh: 0.5 }, 'snap'],
      [25, { p: 'mrnBeat', hd: 8 }, 'sine'], [30, 'mrnCurtain', 'o'], [35, { p: 'mrnCurtain', hd: -10 }, 'sine'], [38, { p: 'mrnPresent', gh: 0.9 }, 'snap'], [46, 'mrnPresent'], [56, 'mrnTocEnd', 'o'], [65, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, dmg: 20, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'mrnToc', sfx: 'mrnPancada', dp: 'mrnDBaton', dj: ['hF'], dpad: 22 },
      { f: 10, n: 3, dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'mrnToc', sfx: 'mrnPancada', dp: 'mrnDBaton', dj: ['hF'], dpad: 22 },
      { f: 19, n: 3, dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 6, h: 'high', fx: 'mrnToc', sfx: 'mrnPancada', dp: 'mrnDBaton', dj: ['hF'], dpad: 22 },
      { f: 38, n: 4, dmg: 58, stun: 36, bstun: 16, kb: [860, -320], akb: [860, -340], wb: true, stop: 10, h: 'mid', fx: 'mrnTamanco', sfx: 'mrnTamanco', big: 2, dp: 'mrnDStomp', dj: ['fF', 'fB'], dpad: 26 },
    ],
    ev: [[26, 'mrnSilencio'], [30, 'mrnCortinaFx'], [36, 'mrnSaiDaCaixa']],
    script(M, F, O, f) {
      const P = mrnActor(M, F);
      if (!P) return;
      const s = mrnSideOf(F, O), beat = f === 3 || f === 4 || f === 10 || f === 11 || f === 19 || f === 20 || f === 21;
      if (f <= 24) mrnPut(P, O.x - s * (40 + MRN_CLEAR), -66 - (beat ? 0 : 10), s, beat ? 'mrnDBaton' : 'mrnDWind', f <= 2 ? 0.6 : 0.5);
      else if (f <= 35) mrnPut(P, F.x - F.face * 26, F.y - 128, s, 'mrnDBall', f <= 31 ? 0.45 : 1);
      else if (f <= 42) mrnPut(P, O.x - s * (52 + MRN_CLEAR), -62, s, 'mrnDStomp', 0.6);
      else mrnPut(P, P.x - s * 6, P.y * 0.8, s, 'mrnDStar');
      mrnPin(M, F, O, f, 4, 37, 'hitHigh');
    },
    cancel: ['X'], cw: [42, 60],
  },
});
