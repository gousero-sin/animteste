// The Cosmos Upgrade — Pulsara, a Estrela Giratória: a mecânica (O FAROL) e os golpes de base (a ponta de dedo, o cotovelo
// em volta, o grand battement, o jeté, o relevé que lança, o fouetté, a varrida em plié e os aéreos). Os outros ficam em
// pulsar-plus.js (direções, aéreos ↓ e o Arabesque de Costas), pulsar-special.js (especiais, Magnetar, supremo e IA) e
// pulsar-combos.js (etapas 2 e os dez combos fluidos).
//
// MECÂNICA DE ASSINATURA — O FAROL. Tudo é estado da simulação (determinístico):
//  - ÂNGULO (F.plsAng, graus, cresce todo quadro) e GIRO (F.plsGiro, 0 a 5; o round começa com 1). A volta inteira leva
//    150 − 18 × giro quadros. São dois feixes opostos; o da frente é o que fica na metade da frente dela (−90° a 90°, com
//    0° reto para a frente e 90° para cima). O ângulo é medido no referencial dela (vira junto quando ela vira).
//  - O ângulo é calculado por âncora: { f0, a0, rate } e M.frame. Nada de somar a cada onTick (o onTick pode rodar zero ou
//    duas vezes no mesmo quadro): mudou a velocidade, a âncora é refeita no ângulo atual. Mundo parado (hitstop,
//    cinemática, super flash do outro) não gira o feixe: só quadro vivo conta (plsSkipPause, pelo histórico).
//  - O FEIXE É SÓ LUZ. O Pulso (SN e JS) sai na direção do feixe da frente no quadro do disparo: reto, para cima, ou para
//    baixo (bate no chão e ricocheteia uma vez).
//  - GIRO SOBE 1 por especial que acerta (golpes com `giro`) e 1 por combo fluido fechado (o último golpe tem `giro`).
//    CAI 1 quando ela leva golpe pesado ou é derrubada (uma vez por sequência apanhando) e 1 a cada 360 quadros sem acertar.
//  - RECOLHER OS BRAÇOS (SD, segurar): enquanto segura e por mais 60 quadros, a volta roda no dobro da velocidade.
//  - GLITCH (SB, 2 de Giro): o feixe salta para o oponente e o acompanha por 30 quadros. Recarga 90.
//  - MAGNETAR (HD, só com Giro 5): por uma volta inteira os dois feixes acertam (40 por passagem, no máximo duas no mesmo
//    alvo). Depois o Giro volta para 1.
'use strict';

const PLS_GIRO_MAX = 5;
const PLS_GIRO_START = 1;
const PLS_TURN_BASE = 150, PLS_TURN_K = 18;   // quadros por volta: 150 − 18 × giro
const PLS_FAST_TAIL = 60;                      // Recolher os Braços: quadros de volta dobrada depois de soltar
const PLS_DECAY = 360;                         // quadros sem acertar até o giro cair 1
const PLS_GLITCH_T = 30, PLS_GLITCH_COST = 2;
const PLS_A0 = 90;                             // o round começa com o feixe em pé
const PLS_FREE_ST = new Set(['idle', 'walk', 'run', 'block', 'land', 'brake', 'dash', 'backdash', 'prejump', 'air', 'airdash', 'wall', 'attack']);
const PLS_HELD_ST = new Set(['hitstun', 'juggle']);
const PLS_DRY_ST = new Set(['idle', 'walk', 'run', 'block', 'land', 'brake', 'air']);

const PLS_ARM = ['sh', 'eF', 'hF'];
const PLS_HAND = ['eF', 'hF'];
const PLS_BACK = ['sh', 'eB', 'hB'];
const PLS_ARMS = [PLS_ARM, PLS_BACK];
const PLS_LEG = ['kF', 'fF'];
const PLS_LEG_HIP = ['hip', 'kF', 'fF'];
const PLS_HEEL = ['kB', 'fB'];
const PLS_HEEL_HIP = ['hip', 'kB', 'fB'];
const PLS_LEGS = [PLS_LEG_HIP, PLS_HEEL_HIP];

const plsLim = () => ARENA.half - ARENA.wallPad;

// ---------- o farol: ângulo por âncora ----------
const plsPeriod = g => PLS_TURN_BASE - PLS_TURN_K * clamp(g, 0, PLS_GIRO_MAX);
function plsFastAt(F, frame) { return (F.st === 'attack' && F.mv === 'SD') || F.plsFastEnd >= frame; }
function plsRateOf(F, frame) {
  const g = F.plsMagEnd >= 0 ? PLS_GIRO_MAX : F.plsGiro;
  return 360 / plsPeriod(g) * (plsFastAt(F, frame) ? 2 : 1);
}
function plsAngAt(F, frame) {
  const s = F.plsSeg;
  if (!s) return PLS_A0;
  return s.a0 + (frame - s.f0) * s.rate;
}
// o ângulo valendo agora para quem lê fora do passo dela (HUD, NA MIRA, projéteis, IA): o mesmo F.plsAng do desenho.
// Ele só muda no passo dela; entre dois passos (mundo parado, ou o tempo lento pulando o passo) fica onde estava, como o
// corpo dela. O relógio continua contando os quadros vivos, e o passo seguinte chega ao valor certo (plsSkipPause).
function plsBeamAng(F, M) {
  return F.plsAng !== undefined ? F.plsAng : PLS_A0;
}
// o feixe da frente: o dos dois que fica na metade da frente dela (−90 … 90)
function plsFront(a) {
  const x = ((a % 360) + 360) % 360;
  return x <= 90 ? x : x < 270 ? x - 180 : x - 360;
}
// ângulo (no referencial dela) do peito dela até o peito do oponente
function plsAimAt(F, O) {
  const dx = (O.x - F.x) * F.face, dy = (F.y - 100) - (O.y - 90);
  return Math.atan2(dy, dx) / DEG;
}
// refaz a âncora no ângulo atual (mudou a velocidade, ou o feixe saltou)
function plsAnchor(M, F, a, rate) {
  F.plsSeg = { f0: M.frame, a0: ((a % 360) + 360) % 360, rate };
}
// refaz a âncora fora do passo dela (o supremo): no ângulo e no quadro do último passo, com a velocidade nova
function plsAnchorAtTick(F, rate) {
  F.plsSeg = { f0: F.plsTickFr, a0: (((F.plsAng !== undefined ? F.plsAng : PLS_A0) % 360) + 360) % 360, rate };
}

// ---------- estado ----------
function plsInit(M, F) {
  if (F.plsRound === M.round) return;
  F.plsRound = M.round;
  F.plsGiro = PLS_GIRO_START;
  F.plsFastEnd = -1; F.plsGlitchEnd = -1; F.plsMagEnd = -1;
  F.plsLastHit = M.frame; F.plsDryT = 0; F.plsHurtLock = false;
  F.plsMvN = 0; F.plsUpKey = '';
  F.plsSeg = null;
  plsAnchor(M, F, PLS_A0, plsRateOf(F, M.frame));
  F.plsAng = PLS_A0;
  plsMarkTick(M, F);
}
// RELÓGIO EFETIVO. O M.frame anda no hitstop, na cinemática e no super flash do outro, mas ali o mundo não anda e o passo
// dela não roda: o feixe conta só os quadros vivos. O motor grava uma entrada nova em F.hist a cada quadro vivo (para os
// dois lutadores, depois dos passos) e nenhuma nos parados; então os quadros vivos entre dois passos dela são as
// entradas gravadas depois da que estava no fim do histórico no passo anterior, menos a do próprio quadro daquele passo
// (se ele gravou). O tempo lento (slowT/slowK) não é pausa: o passo pula quadros vivos e o feixe segue o quadro da luta.
// No super flash dela o passo roda e o quadro não grava. Conta uma vez por quadro (o passo pode rodar duas vezes).
function plsMarkTick(M, F) {
  const h = F.hist;
  F.plsTickFr = M.frame;
  F.plsHistRef = h && h.length ? h[h.length - 1] : null;
  F.plsTickPush = !(M.freeze && M.freeze.slot === F.slot);
}
// quadros vivos depois do quadro do último passo dela, até o último quadro gravado
function plsLiveAfterTick(F) {
  const h = F.hist || [], ref = F.plsHistRef;
  let n = h.length;
  if (ref) { const i = h.lastIndexOf(ref); if (i >= 0) n = h.length - 1 - i; }
  return Math.max(0, n - (F.plsTickPush ? 1 : 0));
}
function plsSkipPause(M, F) {
  if (F.plsTickFr === M.frame) return;
  const gap = M.frame - F.plsTickFr, live = Math.min(gap, 1 + plsLiveAfterTick(F));
  if (gap > live && F.plsSeg) F.plsSeg = { f0: F.plsSeg.f0 + gap - live, a0: F.plsSeg.a0, rate: F.plsSeg.rate };
  plsMarkTick(M, F);
}
const plsGiroOf = F => (F && F.plsGiro !== undefined ? F.plsGiro : PLS_GIRO_START);

function plsGiroAdd(M, F, n, why) {
  const before = F.plsGiro;
  F.plsGiro = clamp(F.plsGiro + n, 0, PLS_GIRO_MAX);
  if (F.plsGiro > before) emit(M, 'plsGiroUp', F, { giro: F.plsGiro, why });
  else if (F.plsGiro < before) emit(M, 'plsGiroDown', F, { giro: F.plsGiro, why });
}

// ---------- passo por quadro ----------
function plsOnTick(M, F, O) {
  plsInit(M, F);
  plsSkipPause(M, F);
  if (F.plsDryT > 0) F.plsDryT--;
  plsDryCheck(M, F);
  // Recolher os Braços: enquanto o golpe dura, o rabo de 60 quadros vai sendo empurrado
  if (F.st === 'attack' && F.mv === 'SD') F.plsFastEnd = M.frame + PLS_FAST_TAIL;
  const rate = plsRateOf(F, M.frame);
  if (F.plsGlitchEnd >= M.frame) plsAnchor(M, F, plsAimAt(F, O), rate);
  else if (!F.plsSeg || F.plsSeg.rate !== rate) plsAnchor(M, F, plsAngAt(F, M.frame), rate);
  F.plsAng = plsAngAt(F, M.frame);
  // o Magnetar acaba pela volta (no projétil); se o projétil sumiu antes, o prazo encerra
  if (F.plsMagEnd >= 0 && M.frame > F.plsMagEnd) plsMagStop(M, F);
  // sem acertar, o giro cai (o Magnetar segura o giro até a volta acabar)
  if (M.phase === 'fight' && F.plsMagEnd < 0 && M.frame - F.plsLastHit >= PLS_DECAY) {
    F.plsLastHit = M.frame;
    if (F.plsGiro > 0) plsGiroAdd(M, F, -1, 'idle');
  }
  // derrubada: perde 1 de giro (uma vez por sequência apanhando)
  if ((F.st === 'down' || F.st === 'koDown') && !F.plsHurtLock) { F.plsHurtLock = true; if (F.plsGiro > 0) plsGiroAdd(M, F, -1, 'down'); }
  else if (PLS_FREE_ST.has(F.st)) F.plsHurtLock = false;
}
// golpe pesado levado: perde 1 de giro (uma vez por sequência apanhando)
function plsOnDefend(M, D, A, r, h) {
  plsInit(M, D);
  if (r !== 'hit' || D.plsHurtLock) return;
  if (h.big || h.kd || h.gb || h.wb || h.dmg >= 70) {
    D.plsHurtLock = true;
    if (D.plsGiro > 0) plsGiroAdd(M, D, -1, 'hit');
  }
}
// acerto dela: zera a contagem do giro que cai; golpe com `giro` (especial, último golpe do combo fluido) sobe 1, uma vez
// por golpe (ou por projétil)
function plsOnContact(M, A, D, r, h, p, P) {
  plsInit(M, A);
  if (r !== 'hit') return;
  A.plsLastHit = M.frame;
  if (!h.giro) return;
  const key = P ? 'p' + P.id : 'm' + A.plsMvN;
  if (A.plsUpKey === key) return;
  A.plsUpKey = key;
  if (A.plsMagEnd < 0) plsGiroAdd(M, A, 1, P ? P.type : A.mv);
}
// recursos: Glitch pede 2 de giro, Magnetar pede 5; sem recurso a direção não cai no golpe parado
function plsCanStart(M, F, id, mv) {
  plsInit(M, F);
  if (mv.giroCost && F.plsGiro < mv.giroCost) return false;
  if (mv.giroFull && F.plsGiro < PLS_GIRO_MAX) return false;
  if (id === 'SN' && relDir(F) === 'B' && F.plsGiro < PLS_GLITCH_COST) return false;
  if (id === 'H' && relDir(F) === 'D' && F.plsGiro < PLS_GIRO_MAX) return false;
  return true;
}
function plsOnStart(M, F, O, id, mv) {
  plsInit(M, F);
  F.plsMvN++;
  if (mv.giroCost) {
    plsGiroAdd(M, F, -mv.giroCost, id);
    if (id === 'SB') {
      F.plsGlitchEnd = M.frame + PLS_GLITCH_T;
      plsAnchor(M, F, plsAimAt(F, O), plsRateOf(F, M.frame));
      F.plsAng = F.plsSeg.a0;
      emit(M, 'plsGlitch', F, { target: O.slot, ang: F.plsAng });
    }
  }
}
// a recusa: Glitch sem 2 de giro, Magnetar sem giro cheio
function plsDryCheck(M, F) {
  if (F.plsDryT > 0 || M.phase !== 'fight' || !PLS_DRY_ST.has(F.st) || F.y < -2) return;
  const b = held(F, backBit(F)), d = held(F, IN.DOWN);
  let need = 0, what = '';
  if (b && pressed(M, F, IN.SPECIAL, 1) && F.plsGiro < PLS_GLITCH_COST) { need = PLS_GLITCH_COST; what = 'SB'; }
  else if (d && pressed(M, F, IN.HEAVY, 1) && F.plsGiro < PLS_GIRO_MAX) { need = PLS_GIRO_MAX; what = 'HD'; }
  if (!need) return;
  F.plsDryT = 26;
  // o aperto recusado é gasto: senão o buffer solta o golpe parado (Pulso, pesado) assim que a direção solta
  consume(M, F, what === 'SB' ? IN.SPECIAL : IN.HEAVY);
  emit(M, 'plsDry', F, { need, have: F.plsGiro, what });
}
Object.assign(CHAR_DEFS.pulsar, { onTick: plsOnTick, onDefend: plsOnDefend, onContact: plsOnContact, canStart: plsCanStart, onStart: plsOnStart });

// ---------- segurar o oponente (combos) ----------
function plsJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
function plsHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -plsLim(), plsLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// entre f0 e f1 o oponente fica preso a `dx` da junta (no chão continua de pé), desde que o primeiro acerto tenha entrado
function plsHold(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !PLS_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = plsJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const k = o.k || 0.5, tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -plsLim(), plsLim());
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (o.anim && O.anim !== o.anim) playAnim(O, o.anim);
    if (f === f1) O.noPush = 0;
    return true;
  }
  plsHoldAt(O, tx, Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100)), k, o.anim || 'airHit');
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.pulsar.poses, plsPoses({
  // ponta de dedo: a mão recolhe no peito e sai reta, a ponta dos dedos na frente; o pé da frente desliza junto
  plsJabW: { hip: [-6, -84], ln: -4, hd: 2, hF: [10, -8], hB: [-30, 10], fF: [16, 0], fB: [-14, 0] },
  plsJab: { hip: [10, -82], ln: 12, hd: -6, hF: [62, -20], hB: [-44, -4], fF: [42, 0], fB: [-26, 0], glow: 0.4 },
  plsJabEnd: { hip: [6, -84], ln: 8, hd: -4, hF: [50, -12], hB: [-42, 0], fF: [38, 0], fB: [-24, 0] },
  // cotovelo em volta: meia volta no lugar; de costas, o cotovelo de trás entra fechado
  plsElbowW: { hip: [0, -86], ln: 2, hd: 0, hF: [14, 0], hB: [12, -4], fF: [20, 0], fB: [-14, 0], aux: 1 },
  plsElbowT: { hip: [-10, -80], ln: -14, hd: 8, hF: [16, 4], hB: [-34, -16], fF: [-34, 0], fB: [22, 0], aux: 1, glow: 0.4 },
  // grand battement: a perna da frente varre reta até o alto, os braços abrem em segunda
  plsBattW: { hip: [-8, -84], ln: -6, hd: 4, hF: [34, -36], hB: [-40, -20], fF: [26, -6], fB: [-16, 0] },
  plsBatt: { hip: [-6, -88], ln: -18, hd: 8, hF: [40, -46], hB: [-50, -24], fF: [60, -158], fB: [-14, 0], glow: 0.6 },
  plsBattEnd: { hip: [4, -80], ln: 6, hd: -2, hF: [44, -20], hB: [-44, -6], fF: [42, 0], fB: [-24, 0] },
  // jeté: o espacate no ar, a perna da frente na frente do peito, os braços longos
  plsJeteW: { hip: [-10, -66], ln: 10, hd: 2, hF: [26, 10], hB: [-30, 16], fF: [28, 0], fB: [-30, 0] },
  plsJete: { hip: [0, -100], ln: 8, hd: -8, hF: [52, -40], hB: [-50, -34], fF: [80, -62], fB: [-80, -72], glow: 0.6 },
  plsJeteEnd: { hip: [4, -64], ln: 16, hd: 2, hF: [48, -4], hB: [-46, 4], fF: [36, 0], fB: [-30, 0] },
  // relevé que lança: desce em plié com as mãos baixas e sobe de ponta, os dois braços abrindo para cima
  plsReleveW: { hip: [-2, -62], ln: 10, hd: 6, hF: [24, 24], hB: [-20, 26], fF: [26, 0], fB: [-24, 0] },
  plsReleve: { hip: [8, -98], ln: -6, hd: -14, hF: [48, -40], hB: [-16, -60], fF: [10, 0], fB: [-6, -4], glow: 0.8 },
  plsReleveTop: { hip: [4, -100], ln: -12, hd: -18, hF: [24, -62], hB: [-12, -62], fF: [8, 0], fB: [-4, -6], glow: 0.4 },
  // fouetté: o passé recolhe e a perna chicoteia para a frente na altura do peito
  plsFouetW: { hip: [-4, -88], ln: -4, hd: 2, hF: [30, -30], hB: [-40, -20], fF: [30, -50], fB: [-6, 0] },
  plsFouet: { hip: [0, -88], ln: -14, hd: 6, hF: [40, -40], hB: [-50, -14], fF: [88, -80], fB: [-8, 0], glow: 0.4 },
  // varrida em plié: senta fundo e a perna risca o chão
  plsSweepW: { hip: [-4, -60], ln: 16, hd: 4, hF: [36, -6], hB: [-36, -4], fF: [30, 0], fB: [-28, 0] },
  plsSweep: { hip: [2, -48], ln: 24, hd: -6, hF: [44, 10], hB: [-50, -10], fF: [96, -4], fB: [-26, 0] },
  // no ar
  plsAirJabW: { hip: [0, -90], ln: -4, hd: 2, hF: [8, -8], hB: [-30, -20], fF: [14, -30], fB: [-10, -14] },
  plsAirJab: { hip: [0, -90], ln: 12, hd: -4, hF: [62, -6], hB: [-46, -24], fF: [18, -32], fB: [-14, -12], glow: 0.4 },
  plsAirScissorW: { hip: [0, -90], ln: 4, hd: 2, hF: [30, -40], hB: [-40, -30], fF: [-10, -40], fB: [30, -44] },
  plsAirScissor: { hip: [0, -90], ln: -14, hd: 6, hF: [30, -40], hB: [-44, -30], fF: [84, -42], fB: [-50, -50], glow: 0.4 },
  plsSpiral: { hip: [0, -90], ln: 22, hd: 6, hF: [44, -10], hB: [-44, -12], fF: [72, -8], fB: [-20, -40], glow: 0.7 },
}));

MOVES.pulsar = {
  L1: {
    name: 'Ponta de Dedo', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'plsJabW', 'o'], [5, { p: 'plsJab', gh: 0.4 }, 'snap'], [8, 'plsJab'], [12, 'plsJabEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PLS_ARM, pad: 19, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'plsTap', sfx: 'plsSnap' }],
    ev: [[5, 'plsFingerFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // meia volta no lugar: de costas, o cotovelo de trás entra; termina de frente outra vez
  L2: {
    name: 'Cotovelo em Volta', s: 6, a: 3, r: 15,
    anim: [[0, 'plsJab'], [3, { p: 'plsElbowW', turn: 0.55, gh: 0.3 }, 'i2'], [6, { p: 'plsElbowT', turn: 1, gh: 0.6 }, 'snap'], [9, { p: 'plsElbowT', turn: 1 }], [16, { p: 'plsJabEnd', turn: 2 }, 'o'], [24, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 230], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PLS_BACK, pad: 21, dmg: 38, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'plsTap', sfx: 'plsSnap' }],
    ev: [[3, 'plsSpinFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  H: {
    name: 'Grand Battement', s: 12, a: 4, r: 22,
    anim: [[0, 'ready'], [5, { p: 'plsPlie', gh: 0.1 }, 'o'], [9, { p: 'plsBattW', gh: 0.3 }, 'o'], [12, { p: 'plsBatt', gh: 1 }, 'snap'], [16, 'plsBatt'], [25, 'plsBattEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [8, 190], [13, 40], [16, 0]],
    hits: [{ f: 12, n: 4, seg: PLS_LEG_HIP, pad: 24, dmg: 80, stun: 26, bstun: 17, kb: [420, -260], akb: [360, -420], stop: 8, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit', big: 1 }],
    ev: [[9, 'plsKickArc']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  HF: {
    name: 'Jeté', s: 12, a: 6, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'ready'], [6, { p: 'plsJeteW', sq: 0.92 }, 'o'], [10, { p: 'plsJete', sq: 1.05, gh: 0.6 }, 'o'], [12, { p: 'plsJete', gh: 1 }, 'snap'], [18, { p: 'plsJete', gh: 0.4 }], [26, { p: 'plsJeteEnd', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, 0], [9, 520], [18, 380], [22, 0]],
    impulse: [[9, -560]],
    hits: [{ f: 12, n: 6, seg: PLS_LEG_HIP, pad: 22, dmg: 72, stun: 24, bstun: 15, kb: [560, -200], stop: 8, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit', big: 1 }],
    ev: [[9, 'plsLeapFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  HU: {
    name: 'Relevé que Lança', s: 9, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'plsReleveW', sq: 0.9 }, 'o'], [9, { p: 'plsReleve', gh: 0.9, sq: 1.06 }, 'snap'], [13, 'plsReleveTop'], [18, { p: 'plsReleveTop', gh: 0.2 }], [27, { p: 'plsFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [4, 250], [9, 0]],
    hits: [{ f: 9, n: 5, seg: PLS_ARMS, pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [60, -1060], akb: [60, -1060], stop: 7, h: 'mid', fx: 'plsUp', sfx: 'plsSpinUp', big: 1 }],
    ev: [[9, 'plsRiseFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Fouetté', s: 7, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'plsFouetW', 'o'], [7, { p: 'plsFouet', gh: 0.5 }, 'snap'], [11, 'plsFouet'], [17, { p: 'plsFouetW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 150], [8, 0]],
    hits: [{ f: 7, n: 4, seg: PLS_LEG, pad: 21, dmg: 50, stun: 19, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[7, 'plsKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Varrida em Plié', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'plsSweepW', 'o'], [9, { p: 'plsSweep', gh: 0.6 }, 'snap'], [14, 'plsSweep'], [22, 'plsSweepW', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [5, 140], [9, 0]],
    hits: [{ f: 9, n: 5, seg: PLS_LEG, pad: 21, dmg: 52, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[9, 'plsFloorArc']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Mão no Eixo', s: 5, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'plsRise'], [3, 'plsAirJabW', 'o'], [5, { p: 'plsAirJab', gh: 0.6 }, 'snap'], [9, { p: 'plsAirJab', gh: 0.3 }], [21, { p: 'plsFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: PLS_ARM, pad: 22, dmg: 38, stun: 18, kb: [220, -180], akb: [190, -360], stop: 4, h: 'high', fx: 'plsTap', sfx: 'plsSnap' }],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Tesoura no Ar', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'plsRise'], [3, 'plsAirScissorW', 'o'], [6, { p: 'plsAirScissor', gh: 0.7 }, 'snap'], [12, { p: 'plsAirScissor', gh: 0.3 }], [24, { p: 'plsFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: PLS_LEG_HIP, pad: 22, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'plsKick', sfx: 'plsKickHit' }],
    ev: [[6, 'plsKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // queda em espiral: fecha os braços, uma volta inteira no ar e a perna abre no fim da volta
  JH: {
    name: 'Queda em Espiral', s: 10, a: 8, r: 16, air: true, landLag: 10,
    anim: [[0, 'plsRise'], [3, { p: 'plsClosed', turn: 0.6 }, 'i2'], [7, { p: 'plsClosed', fF: [8, -36], turn: 1.5 }, 'l'], [10, { p: 'plsSpiral', turn: 2, gh: 0.9 }, 'snap'], [18, { p: 'plsSpiral', turn: 2, gh: 0.4 }], [34, { p: 'plsFall', turn: 2, gh: 0 }, 'sine']],
    impulse: [[10, 620]],
    hits: [{ f: 10, n: 8, seg: PLS_LEGS, pad: 24, dmg: 70, stun: 22, kb: [260, -220], akb: [180, 860], gb: true, stop: 8, h: 'high', fx: 'plsHeavy', sfx: 'plsKickHit', big: 1 }],
    ev: [[3, 'plsSpinFx']],
  },
};

// ---------- o Pulso ----------
const PLS_PULSE_V = 900;
// muzzle: a mão da frente, a 44 do peito, na direção do feixe
function plsMuzzle(F, phi) {
  const r = phi * DEG;
  return [F.x + F.face * Math.cos(r) * 44, F.y - 100 - Math.sin(r) * 44];
}
// trajetória do tiro (com o ricochete) até `far`: a IA usa para saber se o feixe está na mira
function plsShotHits(F, O, phi, far = 1100) {
  const r = phi * DEG;
  let [x, y] = plsMuzzle(F, phi), vx = F.face * Math.cos(r), vy = -Math.sin(r), bounced = false;
  const tx = O.x, top = O.y - 175, bot = O.y + 4;
  for (let d = 0; d < far; d += 16) {
    x += vx * 16; y += vy * 16;
    if (y >= -8 && vy > 0) { if (bounced) return false; bounced = true; y = -8; vy = -vy; }
    if (y < -900 || Math.abs(x) > ARENA.half + 40) return false;
    if (Math.abs(x - tx) < 40 && y > top && y < bot) return true;
  }
  return false;
}
PROJ.plsPulse = {
  life: 80, hits: 1, w: 40, h: 40,
  hit: { dmg: 46, stun: 20, bstun: 12, kb: [260, -60], akb: [240, -360], stop: 6, h: 'mid', fx: 'plsBeam', sfx: 'plsBell', chip: 5, giro: 1 },
  init(M, P, F, O, o) {
    const phi = o.phi !== undefined ? o.phi : plsFront(plsBeamAng(F, M)), r = phi * DEG;
    const m = plsMuzzle(F, phi);
    P.x = m[0]; P.y = m[1]; P.phi = phi;
    P.vx = F.face * Math.cos(r) * PLS_PULSE_V; P.vy = -Math.sin(r) * PLS_PULSE_V;
    P.bounced = 0;
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -8 && P.vy > 0) {
      if (P.bounced) { killProj(M, P, 'ground'); return; }
      P.bounced = 1; P.y = -8 - (P.y + 8); P.vy = -P.vy * 0.94;
      emit(M, 'plsRicochet', M.fighters[P.owner], { px: P.x, id: P.id });
    }
    if (P.y < -1000) killProj(M, P, 'sky');
  },
};
