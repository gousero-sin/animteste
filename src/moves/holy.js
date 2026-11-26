// Golpes do BlackHoly (dados) — a base: o dedo de maré, a palma curva, o colapso de ombro, o peso do centro, o arco
// do disco, o joelho de órbita, a rasteira de sombra e os aéreos. Os outros ficam em holy-plus.js (direções, ↓ e ←
// pesados, aéreos ↓ e o combo neutro), holy-special.js (especiais, supremo e IA) e holy-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — HORIZONTE E MASSA. Tudo é estado da simulação (determinístico):
//  - MASSA (F.bhMass, 0 a 100; o round começa com 30). Cada golpe dele que acerta dá Massa uma vez: leve, chute ou
//    combo fluido 6, pesado 12; bloqueado, 3; aparado, na armadura ou contra-atacado, nada. RADIAÇÃO HAWKING: perde
//    0,5 por ponto de dano que leva e, depois de 3 segundos sem acertar, 3 por segundo.
//  - HORIZONTE: em volta dele, raio BH_R = 110 + 1,6 × Massa. Dentro dele, o deslocamento do oponente que o AFASTA
//    perde a fração BH_K = 0,25 + 0,004 × Massa (andar, correr, dash e pulo para trás, e o empurrão dos golpes dele).
//    Aproximar e subir ou descer ficam intactos; parado, ninguém se mexe. Corrige a posição no afterState (devolve
//    parte do deslocamento do último quadro, lido do histórico: o mesmo com ele no slot 0 ou 1), nunca em
//    cinemática, nunca em atordoamento causado por outro lutador.
//  - BLOQUEIO: quem está no Horizonte não recua ao bloquear golpe dele.
//  - GASTOS: Jato Relativístico e Jato de Cima 15; Espaguetificar 40; Radiação Hawking leva tudo acima de 20. Sem
//    Massa, o golpe não sai (evento bhDry, SEM MASSA). Ele nunca puxa de longe e não mexe em peso nem gravidade.
'use strict';

const BH_MAX = 100;
const BH_START = 30;
const BH_R0 = 110, BH_RK = 1.6;          // raio do Horizonte: 110 + 1,6 por ponto de Massa (110 a 270)
const BH_K0 = 0.25, BH_KK = 0.004;       // fração do afastamento que o Horizonte devolve: 25% a 65%
const BH_GAIN_L = 6, BH_GAIN_H = 12, BH_GAIN_BLOCK = 3;
const BH_LOSS_DMG = 0.5;                 // Massa perdida por ponto de dano levado
const BH_IDLE_T = 180;                   // quadros sem acertar antes de evaporar
const BH_EVAP = 3 / 60;                  // evaporação por quadro (3 por segundo)
const BH_COST_JET = 15, BH_COST_SPAG = 40, BH_HAWK_FLOOR = 20;
const BH_ACCRETE = 22 / 60;              // Acreção: 22 por segundo
const BH_HURT_ST = new Set(['hitstun', 'juggle', 'stagger', 'gbreak']);
const BH_NO_ST = new Set(['cine', 'cineVictim', 'grabbed', 'ko', 'koDown']);
const BH_FREE_ST = new Set(['idle', 'walk', 'run', 'block', 'land', 'brake', 'air']);

const BH_PALM = ['sh', 'eF', 'hF'];
const BH_HAND = ['eF', 'hF'];
const BH_BACK = ['sh', 'eB', 'hB'];
const BH_BOTH = [BH_PALM, BH_BACK];
const BH_SIG = ['hF', 'sigil'];
const BH_ARM_SIG = ['sh', 'eF', 'hF', 'sigil'];
const BH_SHOULDER = ['neck', 'sh', 'eF'];
const BH_LEG = ['kF', 'fF'];
const BH_LEG_HIP = ['hip', 'kF', 'fF'];
const BH_HEEL = ['kB', 'fB'];
const BH_HEEL_HIP = ['hip', 'kB', 'fB'];

const bhLim = () => ARENA.half - ARENA.wallPad;
const bhR = m => BH_R0 + BH_RK * m;
const bhK = m => BH_K0 + BH_KK * m;
const bhMassOf = F => (F && F.bhMass !== undefined ? F.bhMass : BH_START);

// ---------- estado ----------
// round novo: createFighter não conhece estes campos (o oponente ganha os campos de quem está no Horizonte)
function bhInit(M, F, O) {
  if (F.bhRound !== M.round) {
    F.bhRound = M.round;
    F.bhMass = BH_START; F.bhIdle = 0; F.bhHp = F.hp; F.bhDryT = 0; F.bhIn = 0; F.bhInT = 0;
    F.bhGainSeq = -1; F.bhEvap = 0; F.bhArmor = 0; F.bhSpent = 0; F.bhUnblock = 0; F.bhSpagR = 0; F.bhPullX = 0; F.bhSeen = null;
  }
  if (O && O.bhVRound !== M.round) { O.bhVRound = M.round; O.bhHitBy = -1; O.bhFreeT = 0; }
}
function bhAdd(M, F, n, why) {
  const before = F.bhMass;
  F.bhMass = clamp(F.bhMass + n, 0, BH_MAX);
  if (n > 0 && Math.floor(F.bhMass) > Math.floor(before)) emit(M, 'bhGain', F, { n, mass: F.bhMass, why });
}
function bhSpend(M, F, n, why) {
  const t = Math.min(n, F.bhMass);
  F.bhMass -= t;
  emit(M, 'bhSpend', F, { n: t, mass: F.bhMass, why });
  return t;
}
// o oponente está no Horizonte de F
function bhInside(F, O) {
  return !!O && Math.abs(O.x - F.x) < bhR(bhMassOf(F));
}

// ---------- passo por quadro ----------
function bhOnTick(M, F, O) {
  bhInit(M, F, O);
  if (F.bhDryT > 0) F.bhDryT--;
  if (O.bhFreeT > 0) O.bhFreeT--;
  bhDryCheck(M, F);
  // radiação Hawking: o dano levado evapora Massa
  if (F.hp < F.bhHp) bhAdd(M, F, -(F.bhHp - F.hp) * BH_LOSS_DMG, 'dmg');
  F.bhHp = F.hp;
  // e o tempo sem acertar também (fora da luta e em cinemática o relógio para)
  if (M.phase === 'fight' && !M.cine) {
    F.bhIdle++;
    F.bhEvap = F.bhIdle > BH_IDLE_T && F.bhMass > 0 ? 1 : 0;
    if (F.bhEvap) F.bhMass = Math.max(0, F.bhMass - BH_EVAP);
  }
  // acreção: segurando ↓ + especial, a Massa sobe
  if (F.st === 'attack' && F.mv === 'SD' && F.mf >= 6 && F.mf <= 30) bhAdd(M, F, BH_ACCRETE, 'accrete');
}

// o Horizonte: devolve parte do quanto o oponente se afastou por conta própria no último quadro.
// O passo do holy roda ANTES do oponente no slot 0 e DEPOIS no slot 1; por isso nada aqui lê `O.vx` nem a posição
// viva: como o Peri, lê só o histórico (`histAt`, gravado no fim de cada quadro), igual nos dois slots. A devolução
// que o próprio Horizonte fez sai da conta (`F.bhPullX`), senão ela viraria "afastamento" no quadro seguinte.
// Ficam de fora: corpo a corpo (o empurrão dos corpos vem dele andando, não de fuga), salto de mais de BH_TP num
// quadro (teleporte, portal, corte de cinemática) e a faixa junto à parede do lado de lá (BH_WALL_BAND: lá a parede
// já segura, e o limite da arena entraria antes ou depois da devolução conforme o slot).
const BH_TP = 40, BH_WALL_BAND = 60;
function bhTouching(F, O, f0, h0) {
  if (f0.y <= -130 || h0.y <= -130) return false;
  return Math.abs(h0.x - f0.x) <= 28 * charOf(F).R.s * sizeOf(F) + 28 * charOf(O).R.s * sizeOf(O) + 0.5;
}
function bhAfterState(M, F, O) {
  bhInit(M, F, O);
  const h0 = histAt(O, 0), h1 = histAt(O, 1), f0 = histAt(F, 0);
  // quadro novo no histórico (hitstop, flash do supremo e cinemática não gravam)
  const fresh = !!h0 && h0 !== F.bhSeen, pull = F.bhPullX || 0;
  if (fresh) { F.bhSeen = h0; F.bhPullX = 0; }
  const live = M.phase === 'fight' && !M.cine && !M.freeze && F.hp > 0 && O.hp > 0 && !BH_NO_ST.has(F.st) && !BH_NO_ST.has(O.st);
  const inside = live && !!h0 && !!f0 && Math.abs(h0.x - f0.x) < bhR(F.bhMass);
  // entrada e saída (para o som e o desenho), com folga para não piscar na borda
  if (inside && !F.bhIn) { F.bhIn = 1; if (M.frame - F.bhInT > 20) emit(M, 'bhHorizonIn', F, { target: O.slot, r: bhR(F.bhMass) }); F.bhInT = M.frame; }
  else if (!inside && F.bhIn) { F.bhIn = 0; if (M.frame - F.bhInT > 20) emit(M, 'bhHorizonOut', F, { target: O.slot }); F.bhInT = M.frame; }
  if (!inside || !fresh || !h1 || O.bhFreeT > 0) return;
  if (BH_HURT_ST.has(O.st) && O.bhHitBy !== F.slot) return;
  const away = sgn(h0.x - f0.x) || -F.face;
  const own = (h0.x - h1.x - pull) * away;
  if (own <= 0 || own > BH_TP || bhTouching(F, O, f0, h0) || bhLim() - away * h0.x < BH_WALL_BAND) return;
  F.bhPullX = -away * own * bhK(F.bhMass);
  O.x += F.bhPullX;
}

// golpe que acerta dá Massa uma vez por golpe; os do Espaguetificar e da Radiação ganham o próprio dano
function bhModHit(M, A, D, h, p, P) {
  bhInit(M, A, D);
  if (P && P.type === 'bhTide' && A.bhUnblock) return Object.assign({}, h, { unblock: true });
  return h;
}
function bhGainFor(A, P) {
  if (P) return 0;
  const mv = moveOf(A);
  if (!mv || mv.special || mv.super) return 0;
  return mv.tier === 3 ? BH_GAIN_H : BH_GAIN_L;
}
// Resultados que chegam aqui: 'hit' (inclui o acerto de punição), 'block', 'parry', 'armor' e 'counter'. 'counter'
// é o golpe DELE contra-atacado pela postura do oponente: não é acerto. Só 'hit' dá Massa, zera o relógio da
// evaporação e marca o oponente; 'block' dá os 3 da ficha; 'parry', 'armor' e 'counter' não dão nada.
function bhOnContact(M, A, D, r, h, p, P) {
  bhInit(M, A, D);
  if (r === 'hit') {
    A.bhIdle = 0;
    D.bhHitBy = A.slot;
    // arremesso de propósito (parede, fim de combo): o Horizonte larga por um instante
    D.bhFreeT = h.wb || h.bhFree ? 24 : 0;
    if (h.react && D.hp > 0 && (D.st === 'hitstun' || D.st === 'juggle')) playAnim(D, h.react);
    const g = bhGainFor(A, P);
    if (g && A.bhGainSeq !== A.aseq) { A.bhGainSeq = A.aseq; bhAdd(M, A, g, 'hit'); }
  } else if (r === 'block') {
    // quem está no Horizonte não recua ao bloquear: a pressão continua
    if (bhInside(A, D) && !P) { D.vx = 0; emit(M, 'bhHold', A, { target: D.slot, px: D.x }); }
    const g = bhGainFor(A, P) ? BH_GAIN_BLOCK : 0;
    if (g && A.bhGainSeq !== A.aseq) { A.bhGainSeq = A.aseq; bhAdd(M, A, g, 'block'); }
  }
}
// custo de Massa: `bhCost` fixo; `bhAll` (Radiação) precisa de mais que 20. canStart não emite nada (é consultado)
function bhCanStart(M, F, id, mv) {
  bhInit(M, F, null);
  if (mv.bhCost) return F.bhMass >= mv.bhCost;
  if (mv.bhAll) return F.bhMass > BH_HAWK_FLOOR;
  return true;
}
function bhOnStart(M, F, O, id, mv) {
  bhInit(M, F, O);
  F.bhArmor = 0;
  // o Espaguetificar pega quem estava no Horizonte quando a mão abriu (antes de a Massa ser gasta)
  if (id === 'HD') F.bhSpagR = bhR(F.bhMass);
  if (mv.bhCost) bhSpend(M, F, mv.bhCost, id);
  if (mv.bhAll) F.bhSpent = bhSpend(M, F, F.bhMass - BH_HAWK_FLOOR, id);
  if (id === 'SF') F.bhArmor = F.bhMass >= 50 ? 1 : 0;
  if (id === 'HD') F.bhUnblock = F.bhMass + BH_COST_SPAG >= 80 ? 1 : 0;
}
// a recusa: especial que pede Massa sem Massa bastante
function bhDryCheck(M, F) {
  if (F.bhDryT > 0 || M.phase !== 'fight' || !BH_FREE_ST.has(F.st)) return;
  const sp = pressed(M, F, IN.SPECIAL, 1), hv = pressed(M, F, IN.HEAVY, 1);
  if (!sp && !hv) return;
  const air = F.y < -2, f = held(F, fwdBit(F)), b = held(F, backBit(F)), d = held(F, IN.DOWN), u = held(F, IN.UP);
  let need = 0, ok = true;
  if (sp && air && !d) { need = BH_COST_JET; ok = F.bhMass >= need; }
  else if (sp && !air && !f && !b && !d && !u) { need = BH_COST_JET; ok = F.bhMass >= need; }
  else if (sp && !air && b) { need = BH_HAWK_FLOOR + 1; ok = F.bhMass > BH_HAWK_FLOOR; }
  else if (hv && !sp && !air && d) { need = BH_COST_SPAG; ok = F.bhMass >= need; }
  if (!need || ok) return;
  F.bhDryT = 26;
  emit(M, 'bhDry', F, { need, have: Math.floor(F.bhMass) });
}
Object.assign(CHAR_DEFS.holy, { onTick: bhOnTick, afterState: bhAfterState, modHit: bhModHit, onContact: bhOnContact, canStart: bhCanStart, onStart: bhOnStart });

// ---------- a maré de perto ----------
// segura o oponente atordoado num ponto à frente dele (os combos usam para a coreografia; sempre de perto)
function bhHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun' && y < -4) { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -bhLim(), bhLim()), k);
  if (O.st === 'juggle' || y < -4) O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; if (O.st === 'juggle') O.vy = 0;
  O.grav = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const bhHeld = (F, O) => (F.hitMask & 1) && (O.st === 'hitstun' || O.st === 'juggle') && O.hp > 0;

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.holy.poses, bhPoses({
  // dedo de maré: a mão pendente sobe devagar e o dedo longo entra reto, o peito vai junto
  bhTapW: { hip: [-10, -80], ln: 22, hd: 16, hF: [12, 20], hB: [10, 36], fF: [30, 0], fB: [-30, 0], aux: 0, nk: 0 },
  bhTap: { hip: [10, -76], ln: 30, hd: 10, hF: [63, -10], hB: [6, 34], fF: [44, 0], fB: [-30, 0], aux: 0, nk: 0, glow: 0.3 },
  bhTapEnd: { hip: [6, -78], ln: 26, hd: 12, hF: [50, 6], hB: [8, 36], fF: [42, 0], fB: [-30, 0], aux: 0, nk: 0 },
  // palma curva: a palma de trás faz um arco por fora e fecha para dentro, na direção do peito dele
  bhCurveW: { hip: [-6, -80], ln: 10, hd: 12, hF: [30, 16], hB: [-30, -16], fF: [32, 0], fB: [-32, 0], aux: 0, nk: 4 },
  bhCurve: { hip: [14, -74], ln: 32, hd: 8, hF: [12, 30], hB: [60, -14], fF: [48, 0], fB: [-32, 0], aux: 0, nk: 4, glow: 0.5 },
  bhCurveEnd: { hip: [10, -76], ln: 28, hd: 12, hF: [16, 32], hB: [44, 8], fF: [46, 0], fB: [-32, 0], aux: 0, nk: 0 },
  // colapso de ombro: o corpo inteiro se dobra no núcleo (1 quadro antes) e solta de uma vez, de ombro
  bhCollapseW: { hip: [-14, -84], ln: -8, hd: -4, hF: [40, -30], hB: [-40, -24], fF: [32, 0], fB: [-36, 0], aux: 0, nk: 0, glow: 0.3 },
  bhCollapse: { hip: [-6, -70], ln: 48, hd: 30, hF: [14, 16], hB: [10, 20], fF: [32, 0], fB: [-36, 0], aux: 1, nk: 1, glow: 1 },
  bhShoulder: { hip: [28, -68], ln: 40, hd: 8, hF: [30, 24], hB: [-30, 22], fF: [72, 0], fB: [-40, 0], aux: 1, nk: 1, glow: 1 },
  bhShoulderEnd: { hip: [20, -70], ln: 36, hd: 16, hF: [36, 34], hB: [-16, 34], fF: [66, 0], fB: [-40, 0], aux: 0, nk: 0, glow: 0.2 },
  // peso do centro: recua o núcleo, as duas palmas no peito, e empurra o centro inteiro para a frente
  bhCenterW: { hip: [-18, -78], ln: 6, hd: 12, hF: [16, -4], hB: [12, 0], fF: [30, 0], fB: [-44, 0], aux: 4, nk: 4, glow: 0.5 },
  bhCenter: { hip: [26, -72], ln: 34, hd: 4, hF: [63, -6], hB: [58, 6], fF: [72, 0], fB: [-40, 0], aux: 4, nk: 4, glow: 1 },
  bhCenterEnd: { hip: [18, -74], ln: 30, hd: 10, hF: [48, 14], hB: [40, 22], fF: [66, 0], fB: [-42, 0], aux: 0, nk: 0 },
  // arco do disco: agacha, a mão de baixo traça o disco de pé e sobe com ele
  bhArcW: { hip: [-6, -58], ln: 30, hd: 16, hF: [36, 40], hB: [6, 40], fF: [36, 0], fB: [-34, 0], aux: 4, nk: 0, glow: 0.5 },
  bhArc: { hip: [8, -88], ln: -2, hd: -10, hF: [44, -46], hB: [-20, 10], fF: [38, 0], fB: [-30, 0], aux: 4, nk: 0, pl: 30, pa: -90, glow: 1 },
  bhArcTop: { hip: [6, -92], ln: -8, hd: -14, hF: [20, -60], hB: [-24, 14], fF: [36, 0], fB: [-28, 0], aux: 2, nk: 0, pl: 30, pa: -90, glow: 0.6 },
  // joelho de órbita: o joelho sobe curvo, por dentro, como um satélite passando pela frente
  bhKneeW: { hip: [-8, -84], ln: 20, hd: 14, hF: [24, 24], hB: [-12, 30], fF: [26, -30], fB: [-24, 0], aux: 1, nk: 0 },
  bhKnee: { hip: [6, -88], ln: 10, hd: 10, hF: [-4, 30], hB: [-24, 24], fF: [70, -56], fB: [-22, 0], aux: 1, nk: 1 },
  bhKneeEnd: { hip: [4, -86], ln: 16, hd: 12, hF: [8, 30], hB: [-18, 28], fF: [50, -40], fB: [-22, 0], aux: 0, nk: 0 },
  // rasteira de sombra: senta baixo e a perna longa varre rente
  bhSweepW: { hip: [-6, -60], ln: 30, hd: 14, hF: [30, 30], hB: [-18, 30], fF: [32, 0], fB: [-36, 0] },
  bhSweep: { hip: [6, -40], ln: 44, hd: 10, hF: [40, 40], hB: [-24, 24], fF: [104, -4], fB: [-28, 0], aux: 0, nk: 0, glow: 0.3 },
  // no ar
  bhAirPalmW: { hip: [0, -90], ln: 20, hd: 16, hF: [10, 10], hB: [-20, 14], fF: [20, -36], fB: [-10, -22] },
  bhAirPalm: { hip: [0, -88], ln: 36, hd: 12, hF: [60, 18], hB: [-26, 18], fF: [24, -36], fB: [-14, -16], glow: 0.4 },
  bhAirArcW: { hip: [0, -90], ln: 0, hd: 10, hF: [30, 0], hB: [-30, 6], fF: [-10, -40], fB: [-30, -20], aux: 1, nk: 1 },
  bhAirArc: { hip: [0, -88], ln: -24, hd: 16, hF: [24, 10], hB: [-36, 2], fF: [80, -24], fB: [-12, -36], aux: 1, nk: 1 },
  bhHammerW: { hip: [0, -94], ln: -14, hd: -6, hF: [16, -60], hB: [0, -58], fF: [18, -40], fB: [-12, -24], aux: 1, nk: 1, glow: 0.7 },
  bhHammer: { hip: [0, -86], ln: 46, hd: 22, hF: [50, 40], hB: [36, 46], fF: [12, -30], fB: [-14, -18], aux: 1, nk: 1, glow: 1 },
}));

MOVES.holy = {
  L1: {
    name: 'Dedo de Maré', s: 5, a: 3, r: 13,
    anim: [[0, 'ready'], [3, 'bhTapW', 'o'], [5, { p: 'bhTap', gh: 0.4 }, 'snap'], [8, 'bhTap'], [13, 'bhTapEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: BH_PALM, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'bhTap', sfx: 'bhTap' }],
    ev: [[5, 'bhTapFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Palma Curva', s: 6, a: 3, r: 15,
    anim: [[0, 'bhTap'], [3, { p: 'bhCurveW', gh: 0.2 }, 'o'], [6, { p: 'bhCurve', gh: 0.5 }, 'snap'], [9, 'bhCurve'], [15, 'bhCurveEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: BH_BACK, pad: 20, dmg: 34, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'bhPalm', sfx: 'bhPalm' }],
    ev: [[6, 'bhCurveFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // o corpo todo dobra no núcleo um quadro antes e solta de uma vez
  H: {
    name: 'Colapso de Ombro', s: 16, a: 4, r: 24,
    anim: [
      [0, 'ready'], [8, { p: 'bhCollapseW', gh: 0.2 }, 'o'], [13, { p: 'bhCollapseW', hip: [-16, -86], ln: -12 }, 'sine'], [15, { p: 'bhCollapse', gh: 0.6 }, 'i2'],
      [16, { p: 'bhShoulder', gh: 1 }, 'snap'], [20, 'bhShoulder'], [31, 'bhShoulderEnd', 'o'], [44, 'ready', 'sine'],
    ],
    vel: [[0, 0], [14, -60], [15, 0], [16, 520], [19, 120], [22, 0]],
    hits: [{ f: 16, n: 4, seg: [BH_SHOULDER, BH_PALM], pad: 28, dmg: 88, stun: 26, bstun: 18, kb: [420, 0], stop: 9, h: 'mid', fx: 'bhHeavy', sfx: 'bhHeavy', g: 34, big: 1 }],
    ev: [[8, 'bhGather'], [15, 'bhCollapseFx']],
    cancel: ['S', 'X'], cw: [16, 32],
  },
  HF: {
    name: 'Peso do Centro', s: 15, a: 5, r: 24,
    anim: [[0, 'ready'], [7, { p: 'bhCenterW', gh: 0.2 }, 'o'], [12, { p: 'bhCenterW', hip: [-22, -76] }, 'sine'], [15, { p: 'bhCenter', gh: 1 }, 'snap'], [20, 'bhCenter'], [28, 'bhCenterEnd', 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 620], [19, 260], [23, 0]],
    hits: [{ f: 15, n: 5, seg: BH_BOTH, pad: 26, dmg: 84, stun: 28, bstun: 17, kb: [520, -100], stop: 9, h: 'mid', fx: 'bhHeavy', sfx: 'bhHeavy', big: 1, chip: 4 }],
    ev: [[7, 'bhGather'], [15, 'bhCenterFx']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  HU: {
    name: 'Arco do Disco', s: 10, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'bhArcW', gh: 0.2 }, 'o'], [10, { p: 'bhArc', gh: 0.9 }, 'snap'], [13, 'bhArcTop'], [16, { p: 'bhArcTop', gh: 0.3 }], [27, { p: 'bhFall', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 150], [10, 0]],
    hits: [{ f: 10, n: 5, seg: [BH_PALM, BH_SIG], pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [60, -1040], stop: 7, h: 'mid', fx: 'bhUp', sfx: 'bhErupt', big: 1, jp: 0 }],
    ev: [[5, 'bhFloorTouch'], [10, 'bhArcFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Joelho de Órbita', s: 7, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'bhKneeW', 'o'], [7, { p: 'bhKnee', gh: 0.5 }, 'snap'], [11, 'bhKnee'], [17, { p: 'bhKneeEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 160], [8, 0]],
    hits: [{ f: 7, n: 4, seg: BH_LEG_HIP, pad: 22, dmg: 52, stun: 19, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'bhKick', sfx: 'bhPalm' }],
    ev: [[7, 'bhOrbitArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Sombra', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'bhSweepW', 'o'], [9, { p: 'bhSweep', gh: 0.6 }, 'snap'], [14, 'bhSweep'], [23, 'bhSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: BH_LEG, pad: 20, dmg: 52, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'bhKick', sfx: 'bhPalm' }],
    ev: [[9, 'bhSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Palma Caída', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'bhRise'], [3, 'bhAirPalmW', 'o'], [6, { p: 'bhAirPalm', gh: 0.6 }, 'snap'], [10, { p: 'bhAirPalm', gh: 0.3 }], [22, { p: 'bhFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: BH_PALM, pad: 22, dmg: 38, stun: 18, kb: [210, -160], akb: [180, -340], stop: 4, h: 'high', fx: 'bhTap', sfx: 'bhTap' }],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Pé em Arco', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'bhRise'], [3, { p: 'bhAirArcW' }, 'o'], [6, { p: 'bhAirArc', gh: 0.7 }, 'snap'], [12, { p: 'bhAirArc', gh: 0.3 }], [24, { p: 'bhFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: BH_LEG_HIP, pad: 22, dmg: 48, stun: 20, kb: [300, -120], akb: [260, -320], stop: 5, h: 'high', fx: 'bhKick', sfx: 'bhPalm' }],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Martelo de Massa', s: 10, a: 12, r: 14, air: true, landLag: 12,
    anim: [[0, 'bhRise'], [5, { p: 'bhHammerW', gh: 0.2 }, 'o'], [10, { p: 'bhHammer', gh: 0.9 }, 'snap'], [22, { p: 'bhHammer', gh: 0.4 }], [36, { p: 'bhFall', gh: 0 }, 'sine']],
    impulse: [[10, 1400, 40]],
    hits: [{ f: 10, n: 12, seg: BH_BOTH, pad: 26, dmg: 72, stun: 22, kb: [220, -220], akb: [140, 1000], gb: true, stop: 8, h: 'high', fx: 'bhHeavy', sfx: 'bhHeavy', big: 1 }],
    ev: [[5, 'bhGather']],
  },
};
