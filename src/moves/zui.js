// Golpes do Velho do Jarro (dados) — a base: a taça, a segunda taça, a cotovelada cambaleante, a cabaça no cordão (por cima, de
// lado e para o céu), o pé de palha e a rasteira bêbada. Os outros ficam em zui-special.js (especiais, aéreos, supremo),
// zui-plus.js (direções, combo neutro e IA) e zui-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — EMBRIAGUEZ. Tudo é estado da simulação (determinístico, nada é sorteado):
//  - F.jarDrunk vai de 0 a 100 e começa cada round em 30. Baixa sozinha (0,016 por quadro; acima de 90, 0,05) e baixa quando ele
//    apanha (4,5% do dano). Sobe quando ele bebe: o Brinde dos Imortais (↓ + especial) é um gole longo, sem defesa; apanhar no meio
//    do gole entorna e devolve parte do que ele bebeu. Cuspir aguardente (especial) gasta 8.
//  - SÓBRIO (< 25): golpes retos, 88% do dano. Nada de cambaleio.
//  - ALEGRE (25 a 59): o corpo balança num ciclo fixo de 56 quadros. Na parte do ciclo em que ele está inclinado para trás, os
//    golpes ALTOS passam por cima (absorbHit). O desenho mostra o mesmo ciclo, então dá para ler e evitar.
//  - BÊBADO (60 a 89): 112% do dano, alcance 22 maior (hitPortal), janela do cambaleio maior, e o fim de cada combo fluido emenda
//    no Tombo que Continua (TB): ele cai em cima de quem acabou de apanhar.
//  - PASSOU DO PONTO (90 ou mais): 120% do dano e alcance 32 maior, mas a cada três golpes de pesado ou chute ele tropeça (TR):
//    cai sozinho, fica no chão um tempo vulnerável. A queda ainda acerta quem estiver na frente.
'use strict';

const JAR_MAX = 100;
const JAR_START = 30;                    // começo de cada round: alegre
const JAR_DECAY = 0.016;                 // por quadro: cerca de 1 por segundo
const JAR_DECAY_HIGH = 0.05;             // acima de 90 o corpo cobra mais rápido
const JAR_TIPSY = 25, JAR_DRUNK = 60, JAR_GONE = 90;
const JAR_HURT = 0.045;                  // apanhar tira 4,5% do dano em embriaguez
const JAR_GULP = 2.3;                    // por quadro de gole (16 quadros: cerca de 37)
const JAR_SPILL = 12;                    // pego no meio do gole: entorna
const JAR_SPIT_COST = 8;                 // cuspir aguardente gasta
const JAR_SWAY_LEN = 56;                 // ciclo do cambaleio (quadros)
const JAR_SWAY_WIN = [0, 16, 22, 22];    // quadros do ciclo em que ele está inclinado para trás, por faixa
const JAR_DMG = [0.88, 1, 1.12, 1.2];    // dano por faixa
const JAR_REACH = [0, 0, 22, 32];        // alcance extra por faixa
const JAR_TRIP_EVERY = 3;                // passou do ponto: um tropeço a cada tantos golpes de pesado ou chute
const JAR_DIZZY_K = 0.78;                // quem respirou o bafo anda mais devagar
const JAR_BAND_NAMES = ['SÓBRIO', 'ALEGRE', 'BÊBADO', 'PASSOU DO PONTO'];

const JAR_PALM = ['sh', 'eF', 'hF'];
const JAR_FIST = ['eF', 'hF'];
const JAR_BACK = ['sh', 'eB', 'hB'];
const JAR_CORD = ['sh', 'hF', 'sigil'];
const JAR_LEG = ['kF', 'fF'];
const JAR_LEG_HIP = ['hip', 'kF', 'fF'];
const JAR_HEEL = ['kB', 'fB'];
const JAR_HEEL_HIP = ['hip', 'kB', 'fB'];
const JAR_BODY = ['hip', 'neck', 'head'];
const JAR_HELD_ST = new Set(['hitstun', 'juggle']);
const JAR_SWAY_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'backdash']);
const JAR_TRIPPABLE = new Set(['H', 'HF', 'HU', 'HB', 'K', 'KF', 'KU', 'KB']);

const jarLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function jarInit(M, F) {
  if (F.jarRound === M.round) return;
  F.jarRound = M.round;
  F.jarDrunk = JAR_START;
  F.jarBand = jarBandOf(JAR_START);
  F.jarTripN = 0; F.jarTripAt = -1;
  F.jarGulpAt = -99; F.jarGulped = 0;
  F.jarCounter = 0;
}
function jarBandOf(d) { return d >= JAR_GONE ? 3 : d >= JAR_DRUNK ? 2 : d >= JAR_TIPSY ? 1 : 0; }
const jarBand = F => (F.jarDrunk === undefined ? 1 : jarBandOf(F.jarDrunk));
// fase do cambaleio: igual para a simulação e para o desenho (quadro da luta, deslocado por lado)
const jarSwayPhase = (frame, slot) => (frame + slot * 23) % JAR_SWAY_LEN;
function jarAddDrunk(M, F, n, why) {
  const before = F.jarDrunk;
  F.jarDrunk = clamp(F.jarDrunk + n, 0, JAR_MAX);
  const b = jarBandOf(F.jarDrunk);
  if (b !== F.jarBand) { emit(M, 'jarBand', F, { band: b, from: F.jarBand, why: why || '' }); F.jarBand = b; }
  return F.jarDrunk - before;
}

// ---------- a pegada ----------
function jarJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 o oponente fica preso no ponto da pose (a mão no ombro, a cabaça, o pé), desde que o primeiro acerto tenha
// entrado. `ground`: preso rente ao chão, de pé continua de pé
function jarGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !JAR_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = jarJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = jarLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const stand = o.anim || 'jarDizzy';
    if (O.anim !== stand) playAnim(O, stand);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -14 : Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'jarTossed';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- passo por quadro ----------
function jarOnTick(M, F, O) {
  jarInit(M, F);
  if (M.phase === 'fight' && !M.cine) jarAddDrunk(M, F, -(F.jarDrunk > JAR_GONE ? JAR_DECAY_HIGH : JAR_DECAY), 'decay');
  // passou do ponto: o golpe marcado vira tropeço logo no começo, antes do primeiro quadro ativo
  if (F.st === 'attack' && F.jarTripAt === F.mvAt && F.mf >= 2 && JAR_TRIPPABLE.has(F.mv)) {
    F.jarTripAt = -1;
    const from = F.mv;
    startMove(M, F, 'TR', 0);
    emit(M, 'jarTrip', F, { from });
  }
  // o bafo deixa o oponente com as pernas bambas
  if (O.jarDizzyT > 0) {
    O.jarDizzyT--;
    if (O.moveT <= 2) { O.moveK = Math.min(O.moveK || 1, JAR_DIZZY_K); O.moveT = 2; }
  }
}
function jarModHit(M, A, D, h, p, P) {
  jarInit(M, A);
  const k = JAR_DMG[jarBand(A)] * (h.jarK || 1);
  if (k === 1) return h;
  return Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * k)) });
}
// o cambaleio: na parte do ciclo em que ele vai para trás, o golpe alto passa por cima da cabeça
function jarSwayDodges(M, D, h, P) {
  if (P || h.unblock || h.cine || h.grab || h.h !== 'high' || D.y < -2) return false;
  const band = jarBand(D);
  if (band === 0) return false;
  let ok = JAR_SWAY_ST.has(D.st);
  if (!ok && D.st === 'attack' && D.mv) {
    const mv = moveOf(D);
    ok = mv && !mv.super && !mv.air && D.mf < mv.s;
  }
  return ok && jarSwayPhase(M.frame, D.slot) < JAR_SWAY_WIN[band];
}
function jarAbsorbHit(M, D, A, h, p, P) {
  jarInit(M, D);
  if (!jarSwayDodges(M, D, h, P)) return false;
  A.hitMask |= 1 << h.idx;
  emit(M, 'jarSway', D, { px: p[0], py: p[1], attacker: A.slot });
  return true;
}
// bêbado: o golpe chega mais longe do que parecia (a caixa do golpe esticada para a frente)
function jarHitPortal(M, A, D, h, box) {
  const r = JAR_REACH[jarBand(A)];
  if (!r) return null;
  const b = A.face > 0 ? [box[0], box[1], box[2] + r, box[3]] : [box[0] - r, box[1], box[2] + r, box[3]];
  return [{ box: b, dir: sgn(D.x - A.x) || A.face }];
}
function jarOnContact(M, A, D, r, h, p, P) {
  if (r === 'hit' && h.dizzy) D.jarDizzyT = Math.max(D.jarDizzyT || 0, h.dizzy);
  void P;
}
function jarOnDefend(M, D, A, r, h) {
  jarInit(M, D);
  if (r !== 'hit') return;
  // pego bebendo: entorna
  if (M.frame - D.jarGulpAt <= 1) {
    const lost = Math.min(D.jarGulped, JAR_SPILL);
    jarAddDrunk(M, D, -lost, 'spill');
    D.jarGulped = 0; D.jarGulpAt = -99;
    emit(M, 'jarSpill', D, { n: lost });
  }
  jarAddDrunk(M, D, -h.dmg * JAR_HURT, 'hurt');
}
function jarCanStart(M, F, id, mv) {
  jarInit(M, F);
  if (mv.jarMin && F.jarDrunk < mv.jarMin) return false;
  if (mv.groundOnly && F.y < -4) return false;
  return true;
}
function jarOnStart(M, F, O, id) {
  jarInit(M, F);
  // passou do ponto: um golpe a cada três tropeça (a contagem é a única fonte da escolha: determinística)
  if (F.jarDrunk >= JAR_GONE && JAR_TRIPPABLE.has(id)) {
    F.jarTripN++;
    if (F.jarTripN % JAR_TRIP_EVERY === 0) F.jarTripAt = M.frame;
  }
  void O;
}
Object.assign(CHAR_DEFS.zui, { onTick: jarOnTick, modHit: jarModHit, absorbHit: jarAbsorbHit, hitPortal: jarHitPortal, onContact: jarOnContact, onDefend: jarOnDefend, canStart: jarCanStart, onStart: jarOnStart });

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.zui.poses, jarPoses({
  // a taça: o punho em concha sai da boca e estala na cara
  jarCupW: { hip: [-10, -80], ln: 6, hd: 10, hF: [12, -22], hB: [10, 20], fF: [30, -3], fB: [-32, 0], aux: 1, nk: 1 },
  jarCup: { hip: [12, -76], ln: 22, hd: 2, hF: [62, -22], hB: [-16, 18], fF: [50, 0], fB: [-38, 0], aux: 1, nk: 1 },
  // segunda taça: o quadril gira e a outra mão vem de fora, em gancho
  jarCup2W: { hip: [-6, -78], ln: 6, hd: 8, hF: [12, 8], hB: [-34, -22], fF: [38, 0], fB: [-38, 0], aux: 2, nk: 1 },
  jarCup2: { hip: [16, -74], ln: 24, hd: 0, hF: [-18, 10], hB: [62, -18], fF: [56, 0], fB: [-40, 0], aux: 2, nk: 1 },
  // cotovelada cambaleante: o corpo cai para a frente e o cotovelo vai junto
  jarElbowW: { hip: [-12, -80], ln: -14, hd: 2, hF: [12, -16], hB: [-20, 10], fF: [30, -6], fB: [-36, 0], aux: 1, nk: 1 },
  jarElbow: { hip: [22, -70], ln: 36, hd: 10, hF: [26, -6], hB: [-8, 22], fF: [62, 0], fB: [-40, 0], aux: 2, nk: 1 },
  // a cabaça no cordão: sobe girando atrás da cabeça e desce na frente
  jarSwingW: { hip: [-8, -80], ln: -6, hd: -6, hF: [10, -48], hB: [-20, 14], fF: [32, 0], fB: [-38, 0], aux: 4, pl: 104, pa: -160, nk: 1, glow: 0.3 },
  jarSwingUp: { hip: [-12, -84], ln: -14, hd: -12, hF: [4, -58], hB: [-24, 10], fF: [32, 0], fB: [-40, 0], aux: 4, pl: 126, pa: -104, nk: 5, glow: 0.6 },
  jarSwingHit: { hip: [20, -66], ln: 34, hd: 10, hF: [58, -8], hB: [-26, 24], fF: [60, 0], fB: [-46, 0], aux: 4, pl: 132, pa: 20, nk: 5, glow: 1 },
  jarSwingEnd: { hip: [12, -70], ln: 22, hd: 8, hF: [44, 14], hB: [-22, 24], fF: [54, 0], fB: [-44, 0], aux: 4, pl: 84, pa: 84, nk: 5, glow: 0.2 },
  // varrida da cabaça: vai até atrás das costas e volta na horizontal, na altura da cintura
  jarSweepW: { hip: [-14, -76], ln: -4, hd: 6, hF: [-30, -8], hB: [20, 10], fF: [34, 0], fB: [-50, 0], aux: 4, pl: 96, pa: 196, nk: 1, glow: 0.4 },
  jarSweepHit: { hip: [26, -70], ln: 24, hd: -4, hF: [60, -14], hB: [-34, 12], fF: [70, 0], fB: [-50, 0], aux: 4, pl: 146, pa: -4, nk: 5, glow: 1 },
  jarSweepEnd: { hip: [16, -72], ln: 14, hd: 2, hF: [40, 4], hB: [-26, 14], fF: [60, 0], fB: [-46, 0], aux: 4, pl: 104, pa: -76, nk: 5, glow: 0.3 },
  // cabaça para o céu: de baixo para cima, rente ao corpo
  jarUpW: { hip: [-4, -58], ln: 32, hd: 10, hF: [30, 40], hB: [-14, 24], fF: [40, 0], fB: [-44, 0], aux: 4, pl: 66, pa: 124, nk: 1, glow: 0.5 },
  jarUpHit: { hip: [8, -86], ln: -4, hd: -16, hF: [44, -40], hB: [-26, 6], fF: [40, 0], fB: [-32, 0], aux: 4, pl: 104, pa: -58, nk: 5, glow: 1 },
  jarUpTop: { hip: [4, -92], ln: -14, hd: -22, hF: [20, -60], hB: [-24, 8], fF: [30, -6], fB: [-24, 0], aux: 4, pl: 116, pa: -100, nk: 5, glow: 0.6 },
  // pé de palha: pulinho e a sola da sandália na barriga
  jarKickW: { hip: [-10, -84], ln: -12, hd: 8, hF: [22, -24], hB: [-26, 8], fF: [30, -40], fB: [-16, 0], aux: 1, nk: 1 },
  jarKick: { hip: [-6, -84], ln: -26, hd: 14, hF: [10, -30], hB: [-34, 4], fF: [92, -50], fB: [-16, 0], aux: 1, nk: 1 },
  // rasteira bêbada: deita de lado apoiado numa mão e a perna varre
  jarLowW: { hip: [-6, -54], ln: 30, hd: 6, hF: [34, 26], hB: [-20, 24], fF: [38, 0], fB: [-40, 0], aux: 5, nk: 1 },
  jarLow: { hip: [4, -34], ln: 50, hd: -4, hF: [30, 44], hB: [-32, 32], fF: [104, -6], fB: [-22, 0], aux: 5, nk: 5 },
  // o tropeço: o pé enrosca, os braços procuram ar, ele cai de cara e levanta devagar
  jarTripA: { hip: [20, -72], ln: 42, hd: -12, hF: [50, -34], hB: [-40, -40], fF: [40, -12], fB: [-50, 0], aux: 5, nk: 5 },
  jarTripB: { hip: [44, -42], ln: 68, hd: -22, hF: [66, -2], hB: [50, -16], fF: [10, -8], fB: [-40, -22], aux: 5, nk: 5 },
  jarFlat: { hip: [44, -16], ln: 84, hd: -18, hF: [62, 16], hB: [50, 16], fF: [-4, 0], fB: [-18, -10], aux: 5, nk: 5 },
  jarPushUp: { hip: [30, -36], ln: 60, hd: -6, hF: [48, 28], hB: [38, 28], fF: [2, 0], fB: [-24, 0], aux: 5, nk: 5 },
}));

MOVES.zui = {
  L1: {
    name: 'Taça na Mão', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'jarCupW', 'o'], [5, { p: 'jarCup', gh: 0.4 }, 'snap'], [8, 'jarCup'], [13, { p: 'jarCup', hip: [6, -78], hF: [44, -4] }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [6, 0]],
    hits: [{ f: 5, n: 3, seg: JAR_PALM, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'jarCupHit', sfx: 'jarSlap' }],
    ev: [[5, 'jarFlick']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Segunda Taça', s: 6, a: 3, r: 13,
    anim: [[0, 'jarCup'], [3, { p: 'jarCup2W', gh: 0.2 }, 'o'], [6, { p: 'jarCup2', gh: 0.5 }, 'snap'], [9, 'jarCup2'], [15, { p: 'jarCup2', hB: [46, 2] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: JAR_BACK, pad: 18, dmg: 38, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'jarCupHit', sfx: 'jarSlap' }],
    ev: [[6, 'jarFlickB']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  L3: {
    name: 'Cotovelada Cambaleante', s: 8, a: 4, r: 15,
    anim: [[0, 'jarCup2'], [4, { p: 'jarElbowW', gh: 0.2 }, 'o'], [8, { p: 'jarElbow', gh: 0.8 }, 'snap'], [12, { p: 'jarElbow', gh: 0.2 }], [18, { p: 'jarElbow', hip: [14, -74], ln: 24 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 300], [9, 80], [11, 0]],
    hits: [{ f: 8, n: 4, seg: JAR_PALM, pad: 22, dmg: 50, stun: 22, bstun: 13, kb: [420, -60], stop: 6, h: 'mid', fx: 'jarThud', sfx: 'jarThud', big: 1 }],
    ev: [[4, 'jarStagger']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // a cabaça sobe girando atrás da cabeça e desce na frente, com o cordão esticado
  H: {
    name: 'Cabaça no Cordão', s: 14, a: 4, r: 24,
    anim: [
      [0, 'ready'], [5, { p: 'jarSwingW' }, 'o'], [10, { p: 'jarSwingUp', gh: 0.2 }, 'o'], [12, { p: 'jarSwingUp', pa: -70 }],
      [14, { p: 'jarSwingHit', gh: 1 }, 'snap'], [18, 'jarSwingHit'], [28, 'jarSwingEnd', 'o'], [42, 'ready', 'sine'],
    ],
    vel: [[0, 0], [10, 0], [14, 240], [17, 0]],
    hits: [{ f: 14, n: 4, seg: JAR_CORD, pad: 26, dmg: 92, stun: 26, bstun: 18, kb: [380, 0], stop: 9, h: 'high', fx: 'jarGourdHit', sfx: 'jarGourdBonk', g: 40, big: 1, chip: 2 }],
    ev: [[5, 'jarWhirl'], [14, 'jarCordArc']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HF: {
    name: 'Varrida da Cabaça', s: 13, a: 5, r: 23,
    anim: [[0, 'ready'], [6, { p: 'jarSweepW', gh: 0.2 }, 'o'], [10, { p: 'jarSweepW', hip: [-18, -74], pa: 210 }], [13, { p: 'jarSweepHit', gh: 1 }, 'snap'], [18, 'jarSweepHit'], [25, { p: 'jarSweepEnd', gh: 0.3 }, 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 560], [17, 300], [21, 0]],
    hits: [{ f: 13, n: 5, seg: JAR_CORD, pad: 24, dmg: 88, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'jarGourdHit', sfx: 'jarGourdBonk', big: 1, chip: 4 }],
    ev: [[6, 'jarWhirl'], [13, 'jarCordArc']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HU: {
    name: 'Cabaça para o Céu', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'jarUpW', gh: 0.2 }, 'o'], [10, { p: 'jarUpHit', gh: 0.9 }, 'snap'], [13, { p: 'jarUpTop', gh: 0.7 }], [16, { p: 'jarUpTop', gh: 0.3 }], [27, { p: 'jarFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [6, 180], [11, 40], [13, 0]],
    hits: [{ f: 10, n: 6, seg: JAR_CORD, pad: 24, dmg: 70, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'jarGourdHit', sfx: 'jarGourdBonk', big: 1, jp: 0, chip: 2 }],
    ev: [[5, 'jarWhirl'], [10, 'jarCordUp']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Pé de Palha', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'jarKickW', 'o'], [7, { p: 'jarKick', gh: 0.5 }, 'snap'], [11, 'jarKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: JAR_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal' }],
    ev: [[7, 'jarFootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira Bêbada', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'jarLowW', 'o'], [9, { p: 'jarLow', gh: 0.6 }, 'snap'], [14, 'jarLow'], [23, 'jarLowW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: JAR_LEG, pad: 20, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'jarSandal', sfx: 'jarSandal' }],
    ev: [[9, 'jarDustSweep']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // passou do ponto: o golpe vira tropeço. A queda acerta quem está na frente e ele fica no chão
  TR: {
    name: 'Tropeço', s: 10, a: 6, r: 36, hidden: true,
    anim: [[0, { p: 'jarTripA', gh: 0.3 }, 'o'], [6, { p: 'jarTripB', gh: 0.6 }, 'i2'], [10, { p: 'jarFlat', gh: 0.2 }, 'snap'], [16, 'jarFlat'], [36, { p: 'jarFlat', hd: -26 }, 'sine'], [44, 'jarPushUp', 'o'], [52, 'ready', 'sine']],
    vel: [[0, 200], [6, 380], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 6, seg: [JAR_BODY, JAR_PALM], pad: 26, dmg: 58, stun: 30, bstun: 14, kb: [260, -320], kd: true, stop: 8, h: 'mid', fx: 'jarThud', sfx: 'jarFlop', big: 1, chip: 3 }],
    ev: [[0, 'jarTripFx'], [10, 'jarFlopFx']],
    cancel: ['X'], cw: [10, 18],
  },
};
