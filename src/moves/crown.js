// Golpes da Crown (dados) — base: o dedo de sombra, o revés, o laço curto, o punho da noite, a investida do manto, a mão
// que ergue e os chutes contidos. Os outros golpes ficam em crown-special.js (especiais, aéreos, supremo), crown-plus.js
// (direções) e crown-combos.js (sequências).
//
// MECÂNICA, toda estado da simulação (determinística):
//  - CONTENÇÃO (F.crwE, 0 a 100): ela guarda a emoção. Apanhar enche mais, bater enche menos, bloquear enche um pouco. Sem
//    contato por um tempo, baixa devagar. Por faixa (F.crwE ≥ 34 tensa, ≥ 67 à flor da pele) os golpes de telecinese
//    (`tk` no acerto) batem mais forte, a pegada da Mão de Sombra dura mais e os destroços voam mais depressa.
//  - TRANSBORDAR: em 100 a alma escapa. Uma onda em volta dela arremessa quem estiver perto, e a ave de sombra (PROJ.crwSoul)
//    caça sozinha por CRW_SOUL_LIFE quadros, mergulhando a cada CRW_SOUL_EVERY. Até ela voltar, Crown fica VAZIA: sem
//    telecinese (SN, SF, SD, JS, JSD não saem) e andando mais devagar; a emoção não sobe. No fim a barra volta a zero.
//  - DEIXAR SAIR (HD): com 40 ou mais, ela solta a ave de propósito, sem ficar vazia: dura menos e gasta toda a emoção.
//  - RECOLHER (SD): baixa a emoção, enche o medidor e puxa os destroços do chão para a órbita. Apanhar nessa hora dói:
//    a emoção sobe em vez de descer.
//  - DESTROÇOS (F.crwPieces no chão, F.crwOrbit em órbita): três por round, mais um a cada derrubada. O Arremesso Mental usa
//    o da órbita ou arranca o mais perto do chão, que pode pegar pelas costas; o que erra volta a ser destroço.
//  - MÃO DE SOMBRA (O.crwHeldT): o especial agarra de longe e segura no ar à frente dela. Tudo emenda em cima disso.
'use strict';

const CRW_E_MAX = 100;
const CRW_LV1 = 34, CRW_LV2 = 67;        // faixas da emoção
const CRW_TAKE = 0.13;                   // emoção por ponto de dano recebido
const CRW_GIVE = 0.055;                  // emoção por ponto de dano causado
const CRW_BLOCK = 1.4;                   // emoção por golpe bloqueado
const CRW_DECAY_AFTER = 300;             // quadros sem contato até a emoção começar a baixar
const CRW_DECAY = 0.03;                  // emoção por quadro, depois disso
const CRW_TK_K = [1, 1.1, 1.22];         // telecinese por faixa
const CRW_SOUL_LIFE = 330;               // a alma solta sozinha ao transbordar
const CRW_SOUL_MIN = 40;                 // emoção mínima para Deixar Sair
const CRW_SOUL_BASE = 110;               // Deixar Sair: duração base
const CRW_SOUL_PER_E = 1.5;              // Deixar Sair: quadros por ponto de emoção
const CRW_SOUL_EVERY = 56;               // quadros entre mergulhos da ave
const CRW_SOUL_DIVE = 1560;              // velocidade do mergulho
const CRW_SOUL_DMG = 26;
const CRW_VOID_MOVE = 0.84;              // velocidade enquanto vazia
const CRW_MED_DRAIN = 0.92;              // Recolher: emoção por quadro
const CRW_MED_METER = 0.34;              // Recolher: medidor por quadro
const CRW_MED_HURT = 26;                 // apanhar recolhendo: emoção a mais
const CRW_MED_F0 = 8, CRW_MED_F1 = 44;
const CRW_PIECES_MAX = 5;
const CRW_ORBIT_MAX = 3;
const CRW_PULL_RANGE = 700;              // alcance do Recolher e do Arremesso sobre o chão
const CRW_HOLD_T = [38, 46, 54];         // quadros de pegada da Mão de Sombra, por faixa
const CRW_HOLD_DIST = 138;               // distância em que ela segura o preso
const CRW_HOLD_Y = -72;
const CRW_HOLD_K = 0.2;
const CRW_ROCK_V = [1180, 1300, 1440];   // velocidade dos destroços, por faixa

const CRW_REACH = ['sh', 'hF', 'sigil'];   // do ombro à energia (acerta mesmo colado)
const CRW_FAR = ['hF', 'sigil'];
const CRW_DOT = ['sigil'];
const CRW_LEG = ['hip', 'kF', 'fF'];
const CRW_SHIN = ['kF', 'fF'];
const CRW_HEEL = ['hip', 'kB', 'fB'];
const CRW_BODY = ['hip', 'sh', 'hF'];
const CRW_HELD_ST = new Set(['hitstun', 'juggle']);
const CRW_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block']);
const CRW_TK_MOVES = new Set(['SN', 'SF', 'SD', 'JS', 'JSD']);

const crwLim = () => ARENA.half - ARENA.wallPad;
const crwLevel = F => (F.crwE >= CRW_LV2 ? 2 : F.crwE >= CRW_LV1 ? 1 : 0);

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function crwInit(M, F, O) {
  if (F.crwRound === M.round) return;
  F.crwRound = M.round;
  F.crwE = 0; F.crwQuiet = 0; F.crwSoulT = 0; F.crwVoidT = 0; F.crwOrbit = 0;
  const side = M.round % 2 ? 1 : -1;
  F.crwPieces = [{ x: -440 * side, k: 0 }, { x: 70 * side, k: 1 }, { x: 460 * side, k: 2 }];
  O.crwHeldT = 0; O.crwGripF = -9;
}

// a emoção sobe; em 100, transborda
function crwFeel(M, F, O, n) {
  if (F.crwSoulT > 0 || F.crwVoidT > 0 || n <= 0) return;
  F.crwQuiet = 0;
  const before = crwLevel(F);
  F.crwE = Math.min(CRW_E_MAX, F.crwE + n);
  if (crwLevel(F) !== before) emit(M, 'crwLevel', F, { lv: crwLevel(F) });
  if (F.crwE >= CRW_E_MAX) crwOverflow(M, F, O);
}
function crwSoulOut(M, F, O, life, forced) {
  F.crwSoulT = life;
  F.crwVoidT = forced ? life : 0;
  F.crwE = 0;
  spawnProjectile(M, F, O, 'crwSoul', {});
  emit(M, 'crwSoul', F, { forced: !!forced, life });
}
function crwOverflow(M, F, O) {
  crwSoulOut(M, F, O, CRW_SOUL_LIFE, true);
  spawnProjectile(M, F, O, 'crwBurst', {});
}

// ---------- a pegada ----------
function crwHoldStart(M, F, O) {
  O.crwHeldT = CRW_HOLD_T[crwLevel(F)];
  O.noPush = 1;
  emit(M, 'crwHold', F, { target: O.slot });
}
function crwHoldEnd(M, F, O, why) {
  if (!(O.crwHeldT > 0)) return;
  O.crwHeldT = 0; O.noPush = 0;
  emit(M, 'crwHoldEnd', F, { target: O.slot, why });
}
function crwHoldStep(M, F, O) {
  if (!(O.crwHeldT > 0)) return;
  if (!CRW_HELD_ST.has(O.st) || O.hp <= 0 || F.hp <= 0 || M.cine) { crwHoldEnd(M, F, O, 'lost'); return; }
  O.crwHeldT--;
  const lim = crwLim(), tx = clamp(F.x + F.face * CRW_HOLD_DIST, -lim, lim);
  O.x = lerp(O.x, tx, CRW_HOLD_K); O.y = lerp(O.y, F.y + CRW_HOLD_Y, CRW_HOLD_K);
  O.vx = 0; O.vy = 0; O.grav = 1;
  O.stunT = Math.max(O.stunT, O.sf + 6);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  if (O.anim !== 'crwHeld') playAnim(O, 'crwHeld');
  if (O.crwHeldT === 0) { O.noPush = 0; O.vy = -160; O.vx = F.face * 220; emit(M, 'crwHoldEnd', F, { target: O.slot, why: 'time' }); }
}

// ponto da energia na pose do quadro f do golpe atual, em relação à âncora de F (x à frente)
function crwSigilAt(F, f) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S.sigil || null;
}
// entre f0 e f1 o oponente vai para onde a energia vai, desde que o primeiro acerto do golpe tenha entrado
function crwGrip(M, F, O, f, f0, f1, k = 0.42) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !CRW_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = crwSigilAt(F, f);
  if (!p) return false;
  const lim = crwLim();
  const tx = clamp(F.x + F.face * p[0], -lim, lim), ty = Math.min(-2, F.y + p[1] + 100);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.crwHeldT = 0; O.crwGripF = M.frame;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.anim !== 'crwHeld') playAnim(O, 'crwHeld');
  if (f === f1) O.noPush = 0;
  return true;
}
// passa para o outro lado do oponente preso e o deixa suspenso até o próximo golpe
function crwCrossHeld(M, F, O, f, at, gap, y) {
  if (f === at && (F.hitMask & 1) && CRW_HELD_ST.has(O.st)) {
    const x0 = F.x;
    crossUp(M, F, O, gap);
    O.noPush = 1;
    O.y = Math.min(O.y, y);
    emit(M, 'crwCross', F, { x0, x1: F.x });
  }
}
function crwSuspend(M, O, f, f0, f1, y) {
  if (f > f0 && f < f1 && CRW_HELD_ST.has(O.st)) { O.vx = 0; O.vy = 0; O.y = Math.min(O.y, y); O.stunT = Math.max(O.stunT, O.sf + 8); O.crwGripF = M.frame; }
  if (f === f1) O.noPush = 0;
}

// ---------- destroços ----------
function crwPieceNear(F, range) {
  let best = -1, bd = range;
  F.crwPieces.forEach((Q, i) => { const d = Math.abs(Q.x - F.x); if (d < bd) { bd = d; best = i; } });
  return best;
}
function crwPieceAdd(M, F, x, k) {
  if (F.crwPieces.length >= CRW_PIECES_MAX) return;
  const lim = crwLim();
  F.crwPieces.push({ x: clamp(x, -lim, lim), k: k % 5 });
  emit(M, 'crwPiece', F, { x: clamp(x, -lim, lim) });
}
// o Recolher puxa do chão o que estiver ao alcance, enquanto houver lugar na órbita
function crwCollect(M, F) {
  for (let i = F.crwPieces.length - 1; i >= 0 && F.crwOrbit < CRW_ORBIT_MAX; i--) {
    const Q = F.crwPieces[i];
    if (Math.abs(Q.x - F.x) > CRW_PULL_RANGE) continue;
    F.crwPieces.splice(i, 1);
    F.crwOrbit++;
    emit(M, 'crwCollect', F, { x0: Q.x, k: Q.k });
  }
}

// ---------- passo por quadro ----------
function crwOnTick(M, F, O) {
  crwInit(M, F, O);
  crwHoldStep(M, F, O);
  if (F.crwSoulT > 0 && M.phase === 'fight' && !M.cine && --F.crwSoulT === 0) {
    F.crwVoidT = 0; F.crwE = 0;
    emit(M, 'crwSoulEnd', F, {});
  }
  if (F.crwVoidT > 0) { F.moveK = CRW_VOID_MOVE; F.moveT = Math.max(F.moveT, 2); }
  if (F.st === 'attack' && F.mv === 'SD' && F.mf <= CRW_MED_F1) F.crwMedF = M.frame;
  if (F.st === 'attack' && F.mv === 'SD' && F.mf >= CRW_MED_F0 && F.mf <= CRW_MED_F1 && M.hitstop === 0) {
    F.crwE = Math.max(0, F.crwE - CRW_MED_DRAIN);
    F.meter = Math.min(100, F.meter + CRW_MED_METER);
  }
  if (M.phase === 'fight' && F.crwE > 0 && ++F.crwQuiet > CRW_DECAY_AFTER) F.crwE = Math.max(0, F.crwE - CRW_DECAY);
}

// ---------- ganchos do lutador ----------
function crwModHit(M, A, D, h) {
  crwInit(M, A, D);
  const lv = crwLevel(A);
  if (!h.tk || !lv) return h;
  return Object.assign({}, h, { dmg: Math.round(h.dmg * CRW_TK_K[lv]) });
}
function crwOnContact(M, A, D, r, h) {
  crwInit(M, A, D);
  if (r !== 'hit') return;
  crwFeel(M, A, D, (h.dmg || 0) * CRW_GIVE);
  // golpe forte tira o preso da mão; derrubada solta um destroço
  if ((h.big || 0) >= 1 && !h.keepHold) crwHoldEnd(M, A, D, 'hit');
  if (h.gb || h.kd) crwPieceAdd(M, A, D.x, M.frame);
}
function crwOnDefend(M, D, A, r, h) {
  crwInit(M, D, A);
  if (r === 'block') { crwFeel(M, D, A, CRW_BLOCK); return; }
  if (r !== 'hit') return;
  crwHoldEnd(M, D, A, 'hurt');
  const meditating = M.frame - (D.crwMedF === undefined ? -9 : D.crwMedF) <= 1;
  crwFeel(M, D, A, (h.dmg || 0) * CRW_TAKE + (meditating ? CRW_MED_HURT : 0));
}

Object.assign(CHAR_DEFS.crown, {
  onTick: crwOnTick,
  modHit: crwModHit,
  onContact: crwOnContact,
  onDefend: crwOnDefend,
  // sem alma não há telecinese: a ave precisa voltar
  canStart(M, F, id) {
    crwInit(M, F, M.fighters[1 - F.slot]);
    return !(F.crwVoidT > 0 && CRW_TK_MOVES.has(id));
  },
  // o supremo chama a alma de volta na hora
  onStart(M, F, O, id) {
    crwInit(M, F, O);
    if (id === 'X' && F.crwSoulT > 0) { F.crwSoulT = 0; F.crwVoidT = 0; emit(M, 'crwSoulEnd', F, {}); }
  },
});

// ---------- a ave (alma solta) e a onda de transbordar ----------
// modo 0 paira acima do oponente, 1 mergulha (só aí acerta), 2 sobe de volta, 3 volta para o peito dela e some
function crwSoulStep(M, P) {
  const F = M.fighters[P.owner], D = M.fighters[1 - P.owner];
  P.m = (P.m || 0) + 1;
  if (F.crwSoulT <= 0 && P.mode !== 3) { P.mode = 3; P.m = 0; }
  if (P.mode === 0 || P.mode === 3) {
    const back = P.mode === 3;
    const dir = sgn(D.x - F.x) || F.face;
    const tx = back ? F.x : clamp(D.x - dir * 150, -crwLim(), crwLim()), ty = back ? F.y - 120 : clamp(D.y - 250, -340, -190);
    const k = back ? 0.16 : 0.07;
    P.vx += (tx - P.x) * k * 60 * DT * 60 * 0.1 - P.vx * 0.12;
    P.vy += (ty - P.y) * k * 60 * DT * 60 * 0.1 - P.vy * 0.12;
    if (back && Math.hypot(tx - P.x, ty - P.y) < 46) { killProj(M, P, 'home'); return; }
    if (!back && P.m >= CRW_SOUL_EVERY) {
      const ax = D.x - P.x, ay = D.y - 90 - P.y, d = Math.hypot(ax, ay) || 1;
      P.mode = 1; P.m = 0; P.vx = ax / d * CRW_SOUL_DIVE; P.vy = ay / d * CRW_SOUL_DIVE;
      P.dive = d / CRW_SOUL_DIVE / DT + 4;
      emit(M, 'crwDive', F, { px: P.x, py: P.y });
    }
  } else if (P.mode === 1) {
    if (P.m >= P.dive || P.hitCD > 0 || P.y > -30) { P.mode = 2; P.m = 0; P.vy = -640; P.vx *= 0.4; }
  } else if (P.mode === 2) {
    P.vy += 20; P.vx *= 0.97;
    if (P.m >= 22) { P.mode = 0; P.m = 0; }
  }
  P.x = clamp(P.x + P.vx * DT, -ARENA.half + 30, ARENA.half - 30);
  P.y = Math.min(-24, P.y + P.vy * DT);
  if (Math.abs(P.vx) > 30) P.face = sgn(P.vx);
}
PROJ.crwSoul = {
  life: 100000, hits: 100000, rehit: 30, noClash: true, noReflect: true, pierce: true,
  hit: { dmg: CRW_SOUL_DMG, stun: 20, bstun: 10, kb: [260, -280], akb: [220, -340], stop: 5, h: 'high', fx: 'crwWing', sfx: 'crwPeck', chip: 2, g: 10, tk: true },
  init(M, P, F) { P.x = F.x; P.y = F.y - 120; P.vy = -420; P.vx = -F.face * 120; P.mode = 0; P.m = 0; P.face = F.face; },
  step: crwSoulStep,
  active(P) { return P.mode === 1; },
  box(P) { return [P.x - 48, P.y - 40, 96, 80]; },
};
PROJ.crwBurst = {
  life: 11, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 42, stun: 30, bstun: 0, kb: [780, -520], akb: [780, -560], stop: 8, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', unblock: true, big: 2, noScale: true, g: 0, chip: 0 },
  init(M, P, F) { P.x = F.x; P.y = F.y - 100; },
  step(M, P) { const F = M.fighters[P.owner]; P.x = F.x; P.y = F.y - 100; },
  box(P) { const r = 70 + P.t * 18; return [P.x - r, P.y - 130, r * 2, 240]; },
};

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.crown.poses, crwPoses({
  // dedo de sombra: o gesto curto, o tentáculo sai da ponta dos dedos
  crwFlickW: { hip: [-6, -84], ln: -6, hd: 4, hF: [18, -18], hB: [-14, 16], fF: [24, 0], fB: [-28, 0], pl: 26, pa: 150, aux: 1 },
  crwFlick: { hip: [10, -80], ln: 14, hd: -2, hF: [56, -12], hB: [-22, 14], fF: [38, 0], fB: [-30, 0], pl: 86, pa: 2, aux: 1, glow: 0.5 },
  crwFlickEnd: { hip: [6, -82], ln: 8, hd: 0, hF: [46, 0], hB: [-18, 16], fF: [34, 0], fB: [-28, 0], pl: 44, pa: 40, aux: 1 },
  // revés: a mão cruza o peito e a asa cortante volta
  crwBackW: { hip: [-8, -82], ln: 8, hd: 2, hF: [-14, -10], hB: [22, -18], fF: [28, 0], fB: [-30, 0], pl: 54, pa: 160, aux: 2 },
  crwBack: { hip: [14, -78], ln: 18, hd: -6, hF: [56, -12], hB: [-28, 12], fF: [46, 0], fB: [-32, 0], pl: 92, pa: -16, aux: 2, glow: 0.7 },
  crwBackOver: { hip: [12, -80], ln: 12, hd: -8, hF: [44, -36], hB: [-30, 12], fF: [44, 0], fB: [-32, 0], pl: 72, pa: -62, aux: 2, glow: 0.3 },
  // laço curto: o tentáculo pega à frente e o corpo recua um palmo
  crwLoopW: { hip: [-4, -84], ln: -4, hd: 2, hF: [30, -34], hB: [6, 4], fF: [32, 0], fB: [-32, 0], pl: 40, pa: -40, aux: 1 },
  crwLoop: { hip: [12, -78], ln: 16, hd: -6, hF: [58, -14], hB: [-24, 10], fF: [46, 0], fB: [-36, 0], pl: 108, pa: -2, aux: 1, glow: 0.7 },
  crwLoopPull: { hip: [-6, -82], ln: -6, hd: 0, hF: [34, -8], hB: [-18, 8], fF: [30, 0], fB: [-36, 0], pl: 62, pa: 8, aux: 1, glow: 0.3 },
  // punho da noite: a mão grande de sombra sobe atrás, junta peso e cai à frente
  crwFistPre: { hip: [-12, -70], ln: 12, hd: 8, hF: [14, 0], hB: [4, 10], fF: [24, 0], fB: [-36, 0], pl: 46, pa: 150, aux: 3, glow: 0.4, sq: 0.96 },
  crwFistW: { hip: [-10, -94], ln: -16, hd: -10, hF: [10, -66], hB: [-14, 6], fF: [22, -3], fB: [-34, -5], pl: 106, pa: -112, aux: 3, glow: 0.9, sq: 1.03 },
  crwFist: { hip: [18, -66], ln: 26, hd: -4, hF: [60, 6], hB: [-26, 10], fF: [58, 0], fB: [-46, 0], pl: 124, pa: 8, aux: 3, glow: 1, sq: 0.98 },
  crwFistSink: { hip: [20, -58], ln: 32, hd: 4, hF: [52, 26], hB: [-18, 18], fF: [60, 0], fB: [-46, 0], pl: 100, pa: 34, aux: 3, glow: 0.5 },
  // investida do manto: junta a capa e cruza o palco de corpo inteiro, a asa à frente
  crwRamW: { hip: [-22, -68], ln: -8, hd: 6, hF: [-6, 8], hB: [-20, 12], fF: [30, 0], fB: [-48, 0], pl: 46, pa: 170, aux: 2, glow: 0.8, sq: 0.96 },
  crwRam: { hip: [26, -80], ln: 30, hd: -12, hF: [62, -10], hB: [-44, 8], fF: [28, -18], fB: [-56, -30], pl: 90, pa: -2, aux: 2, glow: 1 },
  crwRamEnd: { hip: [16, -80], ln: 14, hd: -4, hF: [44, -30], hB: [-34, 10], fF: [40, 0], fB: [-34, 0], pl: 64, pa: -56, aux: 2, glow: 0.3 },
  // mão que ergue: a palma sobe, e a mão de sombra sai do chão até o alto
  crwRaiseW: { hip: [-6, -52], ln: 26, hd: 8, hF: [30, 34], hB: [-14, 24], fF: [38, 0], fB: [-40, 0], pl: 64, pa: 66, aux: 3, glow: 0.5, sq: 0.95 },
  crwRaise: { hip: [8, -82], ln: 2, hd: -12, hF: [52, -18], hB: [-16, 16], fF: [36, 0], fB: [-30, 0], pl: 92, pa: -28, aux: 3, glow: 0.9 },
  crwRaiseTop: { hip: [6, -94], ln: -12, hd: -22, hF: [30, -64], hB: [-26, 8], fF: [28, -6], fB: [-20, -4], pl: 128, pa: -82, aux: 3, glow: 1 },
  // chute contido: a mão de trás abre a capa e a perna sai reta
  crwKickW: { hip: [-8, -86], ln: -12, hd: 2, hF: [34, -20], hB: [-28, -6], fF: [38, -58], fB: [-14, 0] },
  crwKick: { hip: [-10, -88], ln: -28, hd: 12, hF: [30, -30], hB: [-46, -18], fF: [100, -70], fB: [-14, 0], glow: 0.3 },
  crwKickEnd: { hip: [-4, -85], ln: -10, hd: 4, hF: [38, -16], hB: [-20, -2], fF: [38, -32], fB: [-14, 0] },
  // rasteira: abaixa e a perna varre, a barra da capa arrasta no chão
  crwSweepW: { hip: [-6, -52], ln: 26, hd: 2, hF: [30, 22], hB: [-4, 34], fF: [40, 0], fB: [-40, 0], sq: 0.96 },
  crwSweep: { hip: [2, -42], ln: 36, hd: -8, hF: [26, 38], hB: [-26, 30], fF: [106, -4], fB: [-30, 0], glow: 0.4 },
  // mão de sombra (especial): as duas mãos juntas, a direita dispara o tentáculo; depois segura de braço esticado
  crwCastW: { hip: [-12, -80], ln: -8, hd: 4, hF: [8, -14], hB: [14, -8], fF: [28, 0], fB: [-38, 0], pl: 30, pa: 170, aux: 3, glow: 0.7 },
  crwCast: { hip: [14, -78], ln: 16, hd: -6, hF: [62, -18], hB: [-30, 8], fF: [46, 0], fB: [-36, 0], pl: 60, pa: -4, aux: 3, glow: 1 },
  crwCastHold: { hip: [8, -82], ln: 6, hd: -4, hF: [60, -22], hB: [-24, 10], fF: [42, 0], fB: [-34, 0], pl: 44, pa: -6, aux: 3, glow: 0.7 },
}));

const CRW_AIR = 'crwFallAir';

MOVES.crown = {
  L1: {
    name: 'Dedo de Sombra', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'crwFlickW', 'o'], [5, { p: 'crwFlick', gh: 0.4 }, 'snap'], [8, 'crwFlick'], [13, 'crwFlickEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CRW_REACH, pad: 20, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'crwClaw', sfx: 'crwFlick', tk: true }],
    ev: [[3, 'crwWhisk']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Revés da Asa', s: 6, a: 3, r: 13,
    anim: [[0, 'crwFlick'], [3, 'crwBackW', 'o'], [6, { p: 'crwBack', gh: 0.7 }, 'snap'], [9, 'crwBack'], [15, 'crwBackOver', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CRW_REACH, pad: 20, dmg: 38, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'crwWing', sfx: 'crwWingS', tk: true }],
    ev: [[3, 'crwWingFx']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  L3: {
    name: 'Laço Curto', s: 7, a: 4, r: 15,
    anim: [[0, 'crwBack'], [3, 'crwLoopW', 'o'], [7, { p: 'crwLoop', gh: 0.8 }, 'snap'], [11, { p: 'crwLoop', gh: 0.2 }], [18, 'crwLoopPull', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [9, 40], [11, 0]],
    hits: [{ f: 7, n: 4, seg: CRW_REACH, pad: 22, dmg: 48, stun: 24, bstun: 13, kb: [340, -60], stop: 6, h: 'high', fx: 'crwClaw', sfx: 'crwSnare', big: 1, tk: true }],
    ev: [[4, 'crwWhisk']],
    cancel: ['S', 'X'], cw: [7, 21],
  },
  // a mão grande sobe atrás dela, junta peso e cai (segure para carregar; carregado quebra a guarda)
  H: {
    name: 'Punho da Noite', s: 16, a: 4, r: 24,
    anim: [[0, 'ready'], [5, { p: 'crwFistPre', gh: 0.2 }, 'o'], [11, { p: 'crwFistW', gh: 0.3 }, 'sine'], [16, { p: 'crwFist', gh: 1 }, 'snap'], [20, 'crwFist'], [30, 'crwFistSink', 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [16, 220], [19, 0]],
    charge: { at: 11, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 16, n: 4, seg: CRW_REACH, pad: 30, dmg: 100, stun: 26, bstun: 18, kb: [400, 0], stop: 8, h: 'high', fx: 'crwClawBig', sfx: 'crwFist', g: 40, big: 1, chip: 4, tk: true,
      ch: { dmg: 134, gbreak: true, kb: [640, -520], stop: 12, g: 100, big: 2, fx: 'crwHuge' },
    }],
    ev: [[6, 'crwGather'], [16, 'crwFistFx']],
    cancel: ['S', 'X'], cw: [16, 32],
  },
  HF: {
    name: 'Investida do Manto', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'crwRamW', gh: 0.2 }, 'o'], [11, { p: 'crwRamW', hip: [-26, -66] }], [14, { p: 'crwRam', gh: 1 }, 'snap'], [19, 'crwRam'], [26, { p: 'crwRamEnd', gh: 0.3 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 900], [18, 400], [22, 0]],
    hits: [{ f: 14, n: 5, seg: CRW_REACH, pad: 26, dmg: 92, stun: 28, bstun: 17, kb: [820, -160], stop: 9, wb: true, h: 'mid', fx: 'crwWingBig', sfx: 'crwWingB', big: 1, chip: 4 }],
    ev: [[7, 'crwCapeFlare'], [12, 'crwDashFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HU: {
    name: 'Mão que Ergue', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'crwRaiseW', gh: 0.2 }, 'o'], [10, { p: 'crwRaise', gh: 0.9 }, 'snap'], [13, { p: 'crwRaiseTop', gh: 0.8 }], [16, { p: 'crwRaiseTop', gh: 0.4 }], [27, { p: 'crwFallAir', hip: [0, -90], gh: 0 }, 'o'], [38, 'ready', 'sine']],
    hits: [{ f: 10, n: 6, seg: CRW_REACH, pad: 28, dmg: 70, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'crwClawBig', sfx: 'crwFist', big: 1, jp: 0, chip: 3, tk: true }],
    ev: [[5, 'crwGather'], [10, 'crwHandUp']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  K: {
    name: 'Chute Contido', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'crwKickW', 'o'], [7, { p: 'crwKick', gh: 0.5 }, 'snap'], [11, 'crwKick'], [18, 'crwKickEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CRW_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[7, 'crwCapeSnap']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira do Manto', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'crwSweepW', 'o'], [9, { p: 'crwSweep', gh: 0.6 }, 'snap'], [14, 'crwSweep'], [23, 'crwSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: CRW_LEG, pad: 18, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[9, 'crwCapeSnap']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // o tentáculo cruza a tela e agarra: o preso fica no ar à frente dela e tudo emenda em cima
  SN: {
    name: 'Mão de Sombra', desc: 'Agarra de longe e segura o oponente no ar à sua frente. Tudo emenda em cima.', s: 11, a: 3, r: 24, special: true,
    anim: [[0, 'ready'], [6, { p: 'crwCastW', gh: 0.2 }, 'o'], [11, { p: 'crwCast', gh: 0.9 }, 'snap'], [15, 'crwCast'], [22, 'crwCastHold', 'sine'], [38, 'ready', 'sine']],
    proj: [[12, 'crwClaw']],
    script(M, F, O) { if (O.crwHeldT > 0) { F.connected = true; F.confirmed = true; } },
    ev: [[5, 'crwGather']],
    cancel: ['L1', 'K', 'H', 'HF', 'HU', 'SF', 'X'], cw: [12, 36],
  },
};

// o tentáculo da Mão de Sombra: corre reto até onde o oponente estava, na altura dele
PROJ.crwClaw = {
  life: 26, hits: 1, limit: 1,
  hit: { dmg: 34, stun: 30, bstun: 12, kb: [0, 0], stop: 6, h: 'mid', fx: 'crwClawBig', sfx: 'crwSnare', chip: 3, g: 14, tk: true },
  init(M, P, F, O) {
    P.x = F.x + F.face * 90; P.y = F.y - 110; P.face = F.face; P.vx = F.face * 1620;
    P.vy = clamp((O.y - 100 - P.y) * 3, -560, 300);
  },
  box(P) { return [P.x - 44, P.y - 44, 88, 88]; },
  // só quem o lançou segura: rebatido ou roubado, é um golpe comum
  onContact(M, P, r, A, D) { if (r === 'hit' && A.char === 'crown') crwHoldStart(M, A, D); },
};

// plano: fica a meia distância com a Mão de Sombra, os destroços e o Recolher; as rotas são preenchidas em crown-plus.js
AI_DATA.crown = {
  plan: 'poke', range: 190, keep: 290, poke: ['L1', 'K', 'KD', 'HF'], far: ['SN'], mid: ['SN', 'HF', 'SF'], approach: ['SB', 'HF'],
  antiAir: ['HU', 'LU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
