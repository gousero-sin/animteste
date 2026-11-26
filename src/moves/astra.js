// Golpes de Astra, a Cartógrafa do Céu (dados) — a base: a ponta de latão, o cabo, o arco meridiano, a linha de visada, a
// ascensão reta, o passo de compasso, a rasteira de capa e os aéreos. Os outros ficam em astra-plus.js (direções, aéreos com
// ↓ e o combo neutro), astra-special.js (especiais, constelações, supremo e IA) e astra-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — FOCO E EXPOSIÇÃO. Tudo é estado da simulação (determinístico, igual dos dois lados):
//  - FOCO (F.astFocus: 0 perto = 140, 1 médio = 300, 2 longe = 520; o round começa no médio). ↓ + especial (Ajustar o Foco)
//    passa para o seguinte; com → segurado vai para o mais longe, com ← para o mais perto. A lente troca no quadro 10.
//  - NÍTIDO: golpe dela que acerta com o oponente a até 45 da distância focal (|A.x − D.x| no quadro do contato) sai ×1,3,
//    com 4 quadros a mais de atordoamento, evento astSharp e 1 de Exposição. Fora disso sai BORRADO: ×0,85.
//    Bloqueado nítido rende meia Exposição (a cada dois, um ponto). Vale para golpe, luneta e projétil.
//    O último golpe de cada combo fluido (`focal`) fecha a figura: sai sempre nítido.
//  - EXPOSIÇÃO (F.astExpo, 0 a 3): ← + especial gasta tudo numa constelação (1 Cruzeiro do Sul, 2 Escorpião, 3 Órion; sem
//    nada, a Estrela Solta). As constelações e o supremo não rendem Exposição. Sem acerto nítido por 480 quadros, perde 1.
'use strict';

const AST_FOCUS_D = [140, 300, 520];   // distâncias focais
const AST_FOCUS_START = 1;
const AST_TOL = 45;                     // faixa nítida, para cada lado
const AST_SHARP_K = 1.3, AST_BLUR_K = 0.85;
const AST_SHARP_STUN = 4;
const AST_EXPO_MAX = 3;
const AST_DECAY = 480;                  // quadros sem acerto nítido para perder 1 de Exposição
const AST_FOCUS_F = 10;                 // quadro do Ajustar o Foco em que a lente troca
const AST_HELD_ST = new Set(['hitstun', 'juggle']);

const AST_THRUST = ['sh', 'eF', 'hF', 'tip'];
const AST_TUBE = ['hF', 'mid', 'tip'];
const AST_ARM_TUBE = ['sh', 'eF', 'hF', 'mid', 'tip'];
const AST_BUTT = ['eF', 'hF', 'butt'];
const AST_BACK = ['sh', 'eB', 'hB'];
const AST_LEG = ['kF', 'fF'];
const AST_LEG_HIP = ['hip', 'kF', 'fF'];
const AST_HEEL = ['kB', 'fB'];
const AST_HEEL_HIP = ['hip', 'kB', 'fB'];

const astLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function astInit(M, F) {
  if (F.astRound === M.round) return;
  F.astRound = M.round;
  F.astFocus = AST_FOCUS_START; F.astFocusTo = AST_FOCUS_START;
  F.astExpo = 0; F.astHalf = 0; F.astDecay = 0; F.astLevel = 0; F.astSharpT = 0;
}
const astFocusOf = F => (F && F.astFocus !== undefined ? F.astFocus : AST_FOCUS_START);
const astFocusDist = F => AST_FOCUS_D[astFocusOf(F)];
// a lente seguinte: neutro gira (perto → médio → longe → perto); → afasta, ← aproxima (sem passar do fim)
function astNextFocus(f, dir) {
  if (dir > 0) return Math.min(2, f + 1);
  if (dir < 0) return Math.max(0, f - 1);
  return (f + 1) % 3;
}
function astGain(M, F, n, D) {
  const before = F.astExpo;
  F.astExpo = Math.min(AST_EXPO_MAX, F.astExpo + n);
  F.astDecay = 0;
  if (F.astExpo > before) emit(M, 'astExpoUp', F, { n: F.astExpo, target: D ? D.slot : 1 - F.slot });
}

// ---------- passo por quadro ----------
function astOnTick(M, F, O) {
  astInit(M, F);
  if (F.astSharpT > 0) F.astSharpT--;
  if (F.astExpo > 0) {
    if (++F.astDecay >= AST_DECAY) {
      F.astDecay = 0; F.astExpo--;
      emit(M, 'astFade', F, { n: F.astExpo });
    }
  } else F.astDecay = 0;
  void O;
}
// nítido ou borrado: medido no quadro do contato, pela distância entre os centros
function astModHit(M, A, D, h, p, P) {
  astInit(M, A);
  if (h.astNoFocus || (P && P.o && P.o.noFocus)) return h;
  const dist = Math.abs(A.x - D.x), aim = astFocusDist(A);
  const sharp = !!h.focal || Math.abs(dist - aim) <= AST_TOL;
  if (sharp) return Object.assign({}, h, { dmg: Math.round(h.dmg * AST_SHARP_K), stun: h.stun + AST_SHARP_STUN, astSharp: 1, astDist: dist });
  return Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * AST_BLUR_K)), astBlur: 1, astDist: dist });
}
function astOnContact(M, A, D, r, h, p, P) {
  const px = p ? p[0] : D.x, py = p ? p[1] : D.y - 100;
  if (h.astSharp) {
    if (r === 'hit') {
      A.astSharpT = 40;
      emit(M, 'astSharp', A, { target: D.slot, px, py, dist: h.astDist, focus: A.astFocus });
      astGain(M, A, 1, D);
    } else if (r === 'block') {
      emit(M, 'astSharp', A, { target: D.slot, px, py, dist: h.astDist, focus: A.astFocus, block: 1 });
      if (++A.astHalf >= 2) { A.astHalf = 0; astGain(M, A, 1, D); }
    }
  } else if (h.astBlur && r === 'hit') emit(M, 'astBlur', A, { target: D.slot, px, py, dist: h.astDist });
  void P;
}
function astCanStart(M, F, id, mv) {
  astInit(M, F);
  void id; void mv;
  return true;
}
function astOnStart(M, F, O, id, mv) {
  astInit(M, F);
  if (id === 'SD') {
    const dir = held(F, fwdBit(F)) ? 1 : held(F, backBit(F)) ? -1 : 0;
    F.astFocusTo = astNextFocus(F.astFocus, dir);
  } else if (id === 'SB') {
    F.astLevel = F.astExpo;
    if (F.astExpo > 0) emit(M, 'astSpend', F, { n: F.astExpo });
    F.astExpo = 0; F.astHalf = 0; F.astDecay = 0;
  }
  void O; void mv;
}
Object.assign(CHAR_DEFS.astra, { onTick: astOnTick, modHit: astModHit, onContact: astOnContact, canStart: astCanStart, onStart: astOnStart });

// ---------- segurar o oponente num ponto (constelações e combos) ----------
function astHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -astLim(), astLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura de pé, rente ao chão (sem lançar)
function astPinGround(O, x, k, anim) {
  O.x = lerp(O.x, clamp(x, -astLim(), astLim()), k); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const astHeld = (F, O) => (F.hitMask & 1) && AST_HELD_ST.has(O.st) && O.hp > 0;

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.astra.poses, astPoses({
  // ponta de latão: a luneta vem ao olho (a mira), e a ponta sai reta com o corpo atrás da mão
  astJabW: { hip: [-8, -84], ln: -4, hd: 4, hF: [20, -34], hB: [30, -30], fF: [34, 0], fB: [-30, 0], sa: -2, sg: 22, sb: 48, sbw: 1, aux: 0.7 },
  astJab: { hip: [12, -80], ln: 12, hd: -2, hF: [60, -24], hB: [-20, 14], fF: [52, 0], fB: [-34, 0], sa: 2, sg: 14, aux: 1 },
  astJabEnd: { hip: [8, -82], ln: 8, hd: 0, hF: [52, -16], hB: [-18, 18], fF: [50, 0], fB: [-34, 0], sa: 10, sg: 18, aux: 0.8 },
  // cabo de luneta: gira a luneta na mão e o cabo sobe na diagonal
  astButtW: { hip: [-6, -82], ln: -2, hd: 4, hF: [6, 6], hB: [-14, 20], fF: [36, 0], fB: [-30, 0], sa: 120, sg: 30, aux: 0.4 },
  astButt: { hip: [12, -80], ln: 14, hd: -4, hF: [54, -26], hB: [-20, 16], fF: [52, 0], fB: [-36, 0], sa: 205, sg: 34, aux: 0.4 },
  astButtEnd: { hip: [8, -82], ln: 10, hd: -2, hF: [46, -34], hB: [-18, 16], fF: [50, 0], fB: [-36, 0], sa: 225, sg: 36, aux: 0.4 },
  // arco meridiano: a luneta sobe por trás da cabeça com as duas mãos e desce num arco grande até o chão da frente
  astArcW: { hip: [-10, -88], ln: -12, hd: -8, hF: [-6, -56], hB: [-20, -50], fF: [36, 0], fB: [-34, 0], sa: -125, sg: 26, sb: 44, sbw: 1, aux: 1 },
  astArc: { hip: [16, -70], ln: 26, hd: 4, hF: [58, 0], hB: [36, -6], fF: [60, 0], fB: [-40, 0], sa: 34, sg: 22, sb: 44, sbw: 1, aux: 1, glow: 0.6 },
  astArcEnd: { hip: [12, -66], ln: 28, hd: 8, hF: [50, 14], hB: [30, 8], fF: [58, 0], fB: [-42, 0], sa: 58, sg: 24, sb: 44, sbw: 1, aux: 0.8 },
  // linha de visada: a luneta no olho, e o corpo inteiro avança atrás da ponta, os gomos abrindo
  astLunge: { hip: [26, -70], ln: 22, hd: -2, hF: [62, -28], hB: [-28, 4], fF: [76, 0], fB: [-50, 0], sa: 0, sg: 10, aux: 1.3, glow: 0.4 },
  astLungeEnd: { hip: [20, -72], ln: 18, hd: 2, hF: [54, -20], hB: [-24, 8], fF: [72, 0], fB: [-50, 0], sa: 8, sg: 16, aux: 0.9 },
  // ascensão reta: agacha com a luneta apontada para o chão e risca uma linha reta até o zênite
  astRiseW: { hip: [-6, -56], ln: 22, hd: 6, hF: [34, 22], hB: [-16, 24], fF: [42, 0], fB: [-40, 0], sa: 70, sg: 30, aux: 0.6 },
  astRiseUp: { hip: [8, -92], ln: -8, hd: -16, hF: [30, -58], hB: [-28, 4], fF: [42, 0], fB: [-34, 0], sa: -82, sg: 26, aux: 1.2, glow: 0.6 },
  astRiseTop: { hip: [6, -94], ln: -12, hd: -20, hF: [22, -60], hB: [-30, 6], fF: [40, -4], fB: [-32, 0], sa: -88, sg: 28, aux: 1 },
  // passo de compasso: a perna da frente abre reta como a ponta seca do compasso
  astCompassW: { hip: [-6, -88], ln: -8, hd: 4, hF: [30, -2], hB: [-26, 6], fF: [30, -46], fB: [-16, 0], sa: 40, sg: 30, aux: 0.4 },
  astCompass: { hip: [-4, -86], ln: -22, hd: 10, hF: [18, 10], hB: [-36, -8], fF: [98, -40], fB: [-18, 0], sa: 60, sg: 30, aux: 0.4 },
  // rasteira de capa: senta e a perna varre rente; a capa abre em leque atrás
  astSweepW: { hip: [-6, -56], ln: 24, hd: 6, hF: [36, 24], hB: [-18, 22], fF: [38, 0], fB: [-40, 0], sa: 50, sg: 30, aux: 0.3 },
  astSweep: { hip: [6, -38], ln: 34, hd: -6, hF: [40, 36], hB: [-30, 14], fF: [104, -4], fB: [-28, 0], sa: 10, sg: 30, aux: 0.3 },
  // no ar
  astAirJabW: { hip: [0, -90], ln: -4, hd: 4, hF: [18, -26], hB: [28, -22], fF: [22, -40], fB: [-10, -22], sa: 6, sg: 22, sb: 46, sbw: 1, aux: 0.7 },
  astAirJab: { hip: [0, -88], ln: 14, hd: 2, hF: [60, 0], hB: [-30, 10], fF: [26, -36], fB: [-14, -14], sa: 22, sg: 14, aux: 1 },
  astAirKick: { hip: [0, -88], ln: -18, hd: 8, hF: [24, -10], hB: [-34, 6], fF: [84, -30], fB: [-10, -40], sa: -20, sg: 30, aux: 0.4 },
  astAirArcW: { hip: [0, -94], ln: -18, hd: -10, hF: [-4, -58], hB: [-16, -52], fF: [18, -40], fB: [-12, -24], sa: -120, sg: 24, sb: 44, sbw: 1, aux: 1 },
  astAirArc: { hip: [0, -88], ln: 26, hd: 10, hF: [54, 22], hB: [34, 20], fF: [14, -30], fB: [-14, -18], sa: 62, sg: 22, sb: 44, sbw: 1, aux: 1.1, glow: 0.6 },
}));

MOVES.astra = {
  L1: {
    name: 'Ponta de Latão', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'astJabW', 'o'], [5, { p: 'astJab', gh: 0.4 }, 'snap'], [8, 'astJab'], [13, 'astJabEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: AST_THRUST, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'astTip', sfx: 'astTap' }],
    ev: [[5, 'astTipFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Cabo de Luneta', s: 6, a: 3, r: 14,
    anim: [[0, 'astJab'], [3, { p: 'astButtW', gh: 0.2 }, 'o'], [6, { p: 'astButt', gh: 0.5 }, 'snap'], [9, 'astButt'], [15, 'astButtEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 200], [7, 0]],
    hits: [{ f: 6, n: 3, seg: AST_BUTT, pad: 20, dmg: 34, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'astTip', sfx: 'astBrass' }],
    ev: [[6, 'astBrassArc']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  H: {
    name: 'Arco Meridiano', s: 14, a: 4, r: 22,
    anim: [
      [0, 'ready'], [4, { p: 'astSight', gh: 0 }, 'o'], [7, { p: 'astArcW', gh: 0.2 }, 'o'], [11, { p: 'astArcW', hip: [-12, -92] }],
      [14, { p: 'astArc', gh: 1 }, 'snap'], [18, 'astArc'], [28, 'astArcEnd', 'o'], [40, 'ready', 'sine'],
    ],
    vel: [[0, 0], [11, 0], [14, 220], [17, 0]],
    hits: [{ f: 14, n: 4, seg: AST_ARM_TUBE, pad: 24, dmg: 82, stun: 26, bstun: 17, kb: [420, -60], stop: 9, h: 'high', fx: 'astHeavy', sfx: 'astBrass', big: 1 }],
    ev: [[4, 'astAim'], [14, 'astArcFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HF: {
    name: 'Luneta em Riste', s: 13, a: 5, r: 22,
    anim: [
      [0, 'ready'], [4, { p: 'astSight', gh: 0 }, 'o'], [9, { p: 'astSight', hip: [-10, -82], hd: 6 }], [13, { p: 'astLunge', gh: 1 }, 'snap'],
      [18, 'astLunge'], [26, 'astLungeEnd', 'o'], [38, 'ready', 'sine'],
    ],
    vel: [[0, 0], [10, 0], [12, 660], [17, 300], [21, 0]],
    hits: [{ f: 13, n: 5, seg: AST_THRUST, pad: 22, dmg: 80, stun: 26, bstun: 16, kb: [760, -120], wb: true, stop: 9, h: 'mid', fx: 'astHeavy', sfx: 'astExtend', big: 1, chip: 4 }],
    ev: [[4, 'astAim'], [13, 'astLungeFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HU: {
    name: 'Ascensão Reta', s: 10, a: 5, r: 22,
    anim: [[0, 'ready'], [5, { p: 'astRiseW', gh: 0.2 }, 'o'], [10, { p: 'astRiseUp', hF: [40, -44], sa: -46, aux: 1.4, gh: 0.9 }, 'snap'], [12, 'astRiseUp', 'o'], [13, 'astRiseTop'], [16, { p: 'astRiseTop', gh: 0.3 }], [27, { p: 'astRiseTop', gh: 0, sa: -60 }, 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [10, 0]],
    hits: [{ f: 10, n: 5, seg: [AST_ARM_TUBE, ['hip', 'neck']], pad: 26, dmg: 62, stun: 34, bstun: 14, kb: [60, -1060], stop: 7, h: 'mid', fx: 'astUp', sfx: 'astZenith', big: 1, jp: 0 }],
    ev: [[10, 'astRiseFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Passo de Compasso', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'astCompassW', 'o'], [7, { p: 'astCompass', gh: 0.5 }, 'snap'], [11, 'astCompass'], [17, { p: 'astCompassW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [8, 0]],
    hits: [{ f: 7, n: 4, seg: AST_LEG_HIP, pad: 20, dmg: 50, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'astKick', sfx: 'astCape' }],
    ev: [[7, 'astCompassFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Capa', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'astSweepW', 'o'], [9, { p: 'astSweep', gh: 0.6 }, 'snap'], [14, 'astSweep'], [23, 'astSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: AST_LEG_HIP, pad: 20, dmg: 52, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'astKick', sfx: 'astCape' }],
    ev: [[9, 'astCapeSweep']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Ponta no Ar', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, 'astRise'], [3, 'astAirJabW', 'o'], [6, { p: 'astAirJab', gh: 0.6 }, 'snap'], [10, { p: 'astAirJab', gh: 0.3 }], [22, { p: 'astFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: AST_THRUST, pad: 20, dmg: 38, stun: 18, kb: [220, -180], akb: [190, -340], stop: 4, h: 'high', fx: 'astTip', sfx: 'astTap' }],
    ev: [[6, 'astTipFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 17],
  },
  JK: {
    name: 'Passo no Céu', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, 'astRise'], [3, { p: 'astTuck', ln: 10 }, 'o'], [6, { p: 'astAirKick', gh: 0.7 }, 'snap'], [12, { p: 'astAirKick', gh: 0.3 }], [24, { p: 'astFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: AST_LEG_HIP, pad: 22, dmg: 48, stun: 20, kb: [300, -120], akb: [260, -340], stop: 5, h: 'high', fx: 'astKick', sfx: 'astCape' }],
    ev: [[6, 'astCompassFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Queda do Meridiano', s: 9, a: 6, r: 15, air: true, landLag: 9,
    anim: [[0, 'astRise'], [5, { p: 'astAirArcW', gh: 0.2 }, 'o'], [9, { p: 'astAirArc', gh: 0.9 }, 'snap'], [15, { p: 'astAirArc', gh: 0.4 }], [30, { p: 'astFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 6, seg: AST_ARM_TUBE, pad: 24, dmg: 66, stun: 22, kb: [260, -220], akb: [200, 760], gb: true, stop: 8, h: 'high', fx: 'astHeavy', sfx: 'astBrass', big: 1 }],
    ev: [[9, 'astArcFx']],
  },
};
