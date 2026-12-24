// Mei, a Atriz das Cem Faces (bianlian, prefixo bln) · Travessia · motor 5.0 — a mecânica e os golpes de base.
// CEM FACES: o SN prepara uma palma de 14 quadros atrás da manga. Segurar ou tocar uma vez: o sorriso vermelho surge no
// quadro 9 e a palma sai no 14. Soltar e tocar especial de novo nos quadros 3 a 8 (inclusive) gasta a troca: no 9 surge
// o rosto azul, a mão fica escondida mais dez quadros e a palma sai no 24 (derruba, recuperação maior). A troca recarrega
// em 150 quadros vivos contados da escolha (congela no impacto, no clarão e na cinemática); ser interrompida mantém o
// gasto. As bordas vêm do histórico de entrada do próprio jogador, inclusive as que caíram numa pausa, sem repetir ao
// retomar; um toque no preparo nunca enfileira outro especial. A partir do primeiro ativo vale o fluxo comum do motor.
// Nada aqui lê o rival: a escolha depende só da segunda entrada de quem controla Mei.
'use strict';

const BLN_BLUE_ID = 'SN~Azul';
const BLN_RECHARGE = 150;
const BLN_MASK_REVEAL = 9;
const BLN_EARLY_ACTIVE = 14;
const BLN_LATE_ACTIVE = 24;
const BLN_EDGE_FIRST = 3, BLN_EDGE_LAST = 8;
const BLN_FAN_PARTS = 4;

// ---------- estado da máscara (só números e textos: o replay copia com structuredClone) ----------
function blnInitialMask(M) {
  return { round: M ? M.round : 0, ready: 0, action: -1, choice: 'red', face: 'red', revealed: false, inputFrame: M ? M.frame : 0, uses: 0 };
}
// a máscara do round atual (round novo, prévia da seleção e o primeiro quadro antes do onTick leem o sorriso pronto)
function blnMaskOf(F, M) {
  const m = F && F.blnMask;
  return m && M && m.round === M.round ? m : blnInitialMask(M);
}
// quantas das quatro partes do leque estão abertas (4 = troca pronta, 0 = acabou de gastar)
function blnFanOpen(m) {
  if (!m || m.ready <= 0) return BLN_FAN_PARTS;
  return Math.floor((BLN_RECHARGE - m.ready) * BLN_FAN_PARTS / BLN_RECHARGE);
}
// o rosto do supremo em cada quadro da cena (o gongo muda a face)
function blnCineFace(f) {
  return f < BLN_ACT_TURN[0] ? 'red' : f < BLN_ACT_TURN[1] ? 'blue' : f < BLN_ACT_TURN[2] ? 'jade' : 'ivory';
}
const BLN_ACT_TURN = [35, 68, 139];
// o rosto que se vê agora: no supremo o da cena; no SN, antes do quadro 9, o anterior (a manga ainda cobre)
function blnFaceOf(F, M) {
  if (F && M && M.cine && M.cine.id === 'blnAplauso' && (F.st === 'cine' || F.slot === M.cine.a)) return blnCineFace(M.cine.f);
  return blnMaskOf(F, M).face;
}

function blnOnStart(M, F, O, id) {
  const m = blnMaskOf(F, M);
  F.blnMask = id === 'SN' ? { ...m, action: F.mvAt, choice: 'red', revealed: false, inputFrame: M.frame } : m;
}

// a borda (soltou e tocou) do especial no histórico do próprio jogador, do quadro mais velho ao atual
function blnScanEdges(M, F, m, ready) {
  let choice = m.choice;
  const active = choice === 'blue' ? BLN_LATE_ACTIVE : BLN_EARLY_ACTIVE;
  // a história entra mesmo durante uma pausa: uma borda anterior ao passo atual pertence à idade que ficou congelada;
  // o cursor (inputFrame) impede repetir bordas antigas
  const n = Math.min(IB_LEN - 2, M.frame - m.inputFrame - 1);
  for (let k = n; k >= 0; k--) {
    const age = F.mf + (k === 0 ? 1 : 0);
    if (age >= active) continue;
    const edge = (inAt(F, k) & ~inAt(F, k + 1) & IN.SPECIAL) !== 0;
    const frame = M.frame - k;
    if (!edge || frame <= F.used[BIT_IDX(IN.SPECIAL)]) continue;
    consumeAt(F, IN.SPECIAL, frame);
    // a carga só termina neste passo vivo; uma borda durante a pausa vê a carga congelada
    if (age >= BLN_EDGE_FIRST && age <= BLN_EDGE_LAST && choice === 'red' && (k === 0 ? ready : m.ready) === 0) choice = 'blue';
  }
  return choice;
}

function blnOnTick(M, F) {
  const m = blnMaskOf(F, M);
  F.blnMask = m;
  // a vítima ainda é integrada depois do final da cinemática: nenhuma recarga anda ali, no clarão nem fora da luta
  if (M.phase !== 'fight' || M.cine || M.freeze) return;
  const ready = Math.max(0, m.ready - 1);
  if (F.st !== 'attack' || (F.mv !== 'SN' && F.mv !== BLN_BLUE_ID) || m.action !== F.mvAt) {
    if (ready !== m.ready) {
      // a troca voltou: a manga passa pelo rosto e o sorriso volta
      F.blnMask = ready === 0 ? { ...m, ready, face: 'red' } : { ...m, ready };
      if (ready === 0) emit(M, 'blnReady', F, { face: m.face });
    }
    return;
  }
  const choice = blnScanEdges(M, F, m, ready);
  const chosen = choice !== m.choice;
  F.blnMask = { ...m, ready: chosen ? BLN_RECHARGE : ready, choice, inputFrame: M.frame, uses: m.uses + Number(chosen) };
  if (chosen) emit(M, 'blnChoice', F, { blue: true, age: F.mf + 1 });
}

// o quadro 9 do SN: troca para a versão azul se a escolha foi feita, preservando a idade do golpe e da animação
function blnReveal(M, F, O, f) {
  if (f !== BLN_MASK_REVEAL) return;
  const m = F.blnMask;
  if (!m || m.action !== F.mvAt || m.revealed) return;
  const blue = m.choice === 'blue';
  if (blue) {
    F.mv = BLN_BLUE_ID;
    // as duas animações são idênticas até aqui: só o nome muda, o cursor (af) e a sequência (aseq) continuam vivos
    F.anim = charOf(F).moves[BLN_BLUE_ID].animId;
  }
  F.blnMask = { ...m, face: m.choice, revealed: true };
  emit(M, 'blnReveal', F, { blue, face: m.choice });
}

Object.assign(BLN_DEF, { onTick: blnOnTick, onStart: blnOnStart });

// ---------- peças de golpe ----------
const BLN_ARM = ['sh', 'eF', 'hF', 'fistF'];
const BLN_BACK_ARM = ['sh', 'eB', 'hB', 'fistB'];
const BLN_DUET = [BLN_ARM, BLN_BACK_ARM];
const BLN_ELBOW = ['sh', 'eF', 'hF'];
const BLN_LEG = ['kF', 'fF', 'toeF'];
const BLN_BACK_LEG = ['kB', 'fB', 'toeB'];
const BLN_SHOULDER = ['chest', 'sh', 'eF'];
// o som de cada estilo de toque (o impacto de mesmo nome mora em fx/bianlian.js)
const BLN_SOUND = { hand: 'blnTap', sleeve: 'blnSilk', foot: 'blnHeel', heavy: 'blnGong', blue: 'blnWood', gold: 'blnChord' };

function blnHit(f, n, dmg, seg, pad, options = {}) {
  const { style = 'hand', ...more } = options;
  return { f, n, dmg, seg, pad, stun: 18, bstun: 11, stop: 5, kb: [180, 0],
    fx: 'bln' + style[0].toUpperCase() + style.slice(1), sfx: BLN_SOUND[style], ...more };
}

// O padrão de todo golpe: origem → preparo ('o', o corpo recolhe) → impacto ('snap') → inércia (o corpo passa do
// ponto) → recuperação → guarda ('sine'). As poses de preparo e soltura são completas e próprias de cada gesto.
function blnMove({ name, desc, time: [s, a, r], dmg, poses: [origin, wind, strike, linger, release], seg, pad, hit, style = 'hand',
  vel, cancel, ev, end, ...rules }) {
  const far = s + a, total = far + r;
  return {
    name, desc, s, a, r,
    anim: [[0, origin], [Math.ceil(s * 0.57), wind, 'o'], [s, strike, 'snap'], [far - 1, linger, 'o'],
      [far + Math.floor(r * 0.52), release, 'o'], [total, end || (rules.air ? 'blnFall' : 'ready'), 'sine']],
    hits: [blnHit(s, a, dmg, seg, pad, { style, ...hit })],
    ev: ev || [[s, 'blnGesture', { style }]],
    ...(vel ? { vel } : {}), ...(cancel ? { cancel } : {}), ...rules,
  };
}

// o passo de cada gesto cresce antes do contato e cede quando a seda termina de passar
function blnStep(wind, strike, linger, speed, settle = 0) {
  return [[0, 0], [wind, 0], [strike, speed], [linger, settle], [linger + 4, 0]];
}

MOVES.bianlian = {
  L1: blnMove({ name: 'Primeira Palma', time: [4, 3, 9], dmg: 29,
    poses: ['ready',
      blnPose([-11, -83], -6, 1, [13, -12], [-21, 28], [34, 0], [-39, 0]),
      blnPose([4, -79], 13, -6, [58, -13], [-22, 17], [41, 0], [-39, 0], { gh: 0.27 }),
      blnPose([6, -78], 16, -4, [56, -8], [-22, 20], [43, 0], [-38, 0]),
      blnPose([1, -81], 8, -5, [39, -10], [-19, 22], [40, 0], [-36, 0])],
    seg: BLN_ARM, pad: 20, hit: { kb: [115, 0] }, cancel: ['L2'], vel: blnStep(1, 4, 6, 120) }),
  L2: blnMove({ name: 'Abrir a Manga', time: [5, 3, 10], dmg: 32,
    poses: [
      blnPose([5, -79], 14, -5, [54, -10], [-23, 22], [42, 0], [-37, 0]),
      blnPose([-6, -80], -5, 3, [25, -2], [3, -22], [38, 0], [-38, 0], { turn: 0.24 }),
      blnPose([11, -76], 22, -9, [-18, -14], [61, -5], [47, 0], [-40, 0], { turn: 0.06, gh: 0.42 }),
      blnPose([13, -77], 17, -7, [-25, -18], [56, 10], [46, 0], [-38, 0], { turn: 0.06 }),
      blnPose([4, -81], 9, -2, [27, -12], [12, 24], [42, 0], [-35, 0])],
    seg: BLN_BACK_ARM, pad: 21, style: 'sleeve', hit: { kb: [140, 0], stun: 21 }, cancel: ['LC'], vel: blnStep(2, 5, 8, 150) }),
  H: blnMove({ name: 'Gongo Central', time: [11, 4, 19], dmg: 78,
    poses: ['ready',
      blnPose([-15, -78], -12, 6, [-8, -49], [-38, -22], [34, 0], [-50, 0], { turn: 0.27 }),
      blnPose([19, -67], 36, -13, [63, 14], [55, 5], [56, 0], [-48, -5], { sq: 0.97, gh: 0.58 }),
      blnPose([20, -67], 40, -11, [53, 27], [48, 22], [58, 0], [-46, -3]),
      blnPose([10, -73], 22, -8, [37, 25], [-12, 18], [49, 0], [-36, 0])],
    seg: BLN_DUET, pad: 24, style: 'heavy', hit: { kb: [355, 0], stun: 25, stop: 8 }, vel: blnStep(5, 11, 14, 150), cancel: ['S'] }),
  HF: blnMove({ name: 'Trono de Laca', time: [14, 4, 20], dmg: 71,
    poses: ['ready',
      blnPose([-19, -65], 22, -14, [4, -21], [-27, 11], [21, 0], [-52, 0], { turn: 0.61 }),
      blnPose([31, -69], 40, -17, [44, 22], [-34, -2], [68, 0], [-46, -10], { turn: 0.04, gh: 0.62 }),
      blnPose([28, -70], 34, -15, [42, 20], [-33, 3], [64, 0], [-45, -6], { turn: 0.06 }),
      blnPose([7, -75], 19, 0, [25, -2], [-17, 25], [46, 0], [-37, 0])],
    seg: [BLN_SHOULDER, BLN_ARM], pad: 24, style: 'heavy', hit: { kb: [410, 0], stun: 28, stop: 8 }, vel: blnStep(5, 13, 18, 260, 60), cancel: ['X'] }),
  HU: blnMove({ name: 'Pluma Alta', time: [10, 4, 19], dmg: 58,
    poses: ['ready',
      blnPose([-11, -59], 29, -9, [27, 34], [-26, 18], [35, 0], [-44, 0]),
      blnPose([9, -91], -6, -19, [58, -30], [-27, 23], [37, 0], [-36, -9], { sq: 1.05, gh: 0.6 }),
      blnPose([6, -89], -12, -16, [40, -50], [-27, 15], [38, 0], [-37, -4]),
      blnPose([2, -80], 3, 0, [24, -30], [-15, 25], [36, 0], [-35, 0])],
    seg: BLN_ARM, pad: 26, style: 'sleeve', hit: { h: 'high', kb: [215, -620], stun: 33, stop: 7 }, vel: blnStep(5, 10, 12, 160), cancel: ['S'] }),
  K: blnMove({ name: 'Ponta de Seda', time: [6, 3, 11], dmg: 36,
    poses: ['ready',
      blnPose([-8, -83], 8, -8, [30, -17], [-37, 12], [29, -39], [-32, 0]),
      blnPose([7, -82], -15, 6, [37, -19], [-36, 0], [87, -54], [-27, 0], { turn: 0.06, gh: 0.22 }),
      blnPose([8, -81], -10, 4, [34, -16], [-36, 2], [84, -46], [-28, 0]),
      blnPose([1, -80], 1, -4, [29, -19], [-27, 12], [49, -13], [-31, 0])],
    seg: BLN_LEG, pad: 19, style: 'foot', hit: { kb: [156, 0], stun: 21 }, vel: blnStep(2, 6, 8, 120), cancel: ['K2'] }),
  KD: blnMove({ name: 'Toque de Chão', time: [7, 3, 12], dmg: 32,
    poses: ['ready',
      blnPose([-12, -64], 24, -6, [34, 5], [-31, 24], [28, -13], [-45, 0], { turn: 0.18 }),
      blnPose([2, -50], 30, -16, [23, 29], [-45, -5], [88, -8], [-40, 0], { turn: 0.04, gh: 0.38 }),
      blnPose([4, -51], 23, -11, [15, 30], [-35, 6], [84, -6], [-35, 0], { turn: 0.06 }),
      blnPose([3, -65], 17, -3, [33, 11], [-28, 15], [48, 0], [-33, 0])],
    seg: BLN_LEG, pad: 20, style: 'foot', hit: { h: 'low', kb: [155, 0], stun: 22 }, vel: blnStep(3, 7, 9, 110), cancel: ['KD2'] }),
};
