// Holy — a mecânica das TRÊS RODAS e a base dos golpes.
//
// Cada roda é UMA entidade do 3DMatrix ('bhRoda', três por Holy) que vive em volta do vão do peito o round inteiro. O aro é um
// círculo inclinado no espaço: ele só machuca onde CRUZA o plano da luta, e um círculo cruza um plano em dois pontos opostos.
// A inclinação `th` (graus, no referencial do rosto) diz onde: 0 = na frente e atrás, 90 = em cima e embaixo, 45 = na frente
// em cima e atrás embaixo. Dormindo (on = 0) a roda gira devagar e não corta; acordada, corta 16 a cada 48 quadros.
//   F.bhW[i] = { on, th, to, ord, sw }   o que o jogo sabe da roda i (0 pequena, 1 média, 2 grande)
//   E.mode   = 'orbit' (em volta dele) · 'script' (um golpe a carrega: bhPut) · 'roll' 'gyro' 'dish' 'ladder' 'bloom'
//              'choir' 'drop' 'wave' (os especiais: a própria roda é o golpe)
// Tudo é dado puro: o replay copia com structuredClone. O relógio das rodas anda no passo das entidades, depois dos dois
// lutadores, e o sono pedido por um golpe só vale no quadro seguinte: nada depende do lado.
'use strict';

const BH_R = [92, 128, 166], BH_GR = [9, 11, 13], BH_CY = 124;
const BH_FI = [66 * MG_PI / 180, -63 * MG_PI / 180, 69 * MG_PI / 180];   // quanto o aro abre para a câmera
const BH_ON = 300, BH_REHIT = 48, BH_TURN = 6, BH_DOZE = [24, 68, -34], BH_DRIFT = [0.2, -0.15, 0.11];
const BH_CUT = 16, BH_SWEEP = 22, BH_STRONG = 55, BH_GAP = 24;
const BH_ROLL_N = 50, BH_ROLL_U = 1.1, BH_ROLL_X = 220, BH_ROLL_A = 120, BH_ROLL_Z = 190, BH_ROLL_S = 0.9;
const BH_CHOIR_F = 26, BH_CHOIR_N = 6, BH_CHOIR_S = 1.06;
const bhD = d => d * MG_PI / 180;
// a roda em pé sobe o bastante para o ponto de baixo não afundar no chão
const bhCy = (i, th) => Math.max(BH_CY, BH_R[i] * Math.abs(mgSin(bhD(th))) + 5);
const bhLim = () => ARENA.half - ARENA.wallPad;
const bhFoe = O => histAt(O, 0) || O;
const bhSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
const bhNorm = a => { let b = a % 180; if (b <= -90) b += 180; else if (b > 90) b -= 180; return b; };
const bhNear = (a, ref) => a - MG_TAU * Math.round((a - ref) / MG_TAU);   // o mesmo giro, na volta mais perto de ref
const bhGuest = F => !!(F.mxHost || F.mxEcho);                          // o Roux com este corpo

// ---------- estado ----------
function bhInit(M, F) {
  if (F.bhW && F.bhRd === M.round) return;
  F.bhRd = M.round;
  F.bhW = BH_DOZE.map(d => ({ on: 0, th: d, to: d, ord: 0, sw: 0 }));
  F.bhS = [null, null, null];
  F.bhTk = 0; F.bhOrd = 0; F.bhDoze = 0; F.bhGapT = 0; F.bhPull = 0; F.bhAte = 0; F.bhTouch = 0; F.bhSwapAt = -1; F.bhAll = 0; F.bhGy = 0; F.bhCam = null;
  if (!F.bhCnt) F.bhCnt = { wake: 0, cut: 0, tilt: 0, choir: 0, sig: 0, bloom: 0, roll: 0 };
}
const bhWheel = (M, F, i) => mxAll(M).find(E => !E.dead && E.slot === F.slot && E.kind === 'bhRoda' && E.i === i) || null;
const bhIsOn = (F, i) => !!F.bhW && F.bhW[i].on > 0;
function bhAwake(F) { let n = 0; if (F.bhW) for (const w of F.bhW) if (w.on > 0) n++; return n; }
// os dois pontos em que o aro cruza o plano: o da frente e o de trás (no referencial do rosto)
function bhPoints(E) {
  const R = mxEuler(E.rx, E.ry, E.rz), c = [E.x, E.y, E.z], r = BH_R[E.i] * E.s, a = mxAt(c, R, [r * E.face, 0, 0]), b = mxAt(c, R, [-r * E.face, 0, 0]);
  return [[a[0], a[1]], [b[0], b[1]]];
}

// acorda a roda i na inclinação deg (vai pelo caminho mais curto: o aro não tem frente)
function bhWake(M, F, i, deg) {
  bhInit(M, F);
  const w = F.bhW[i], was = w.on > 0;
  w.on = BH_ON; w.ord = ++F.bhOrd; w.to = deg; w.th = deg + bhNorm(w.th - deg); w.sw = 0;
  F.bhCnt.wake++;
  const n = bhAwake(F);
  emit(M, 'bhWake', F, { i, deg, was: was ? 1 : 0, n });
  if (n === 3 && !was) emit(M, 'bhReady', F, {});
}
// gira a roda acordada até deg pela frente dele; a varrida corta quem estiver no caminho
function bhTilt(M, F, i, deg) {
  const w = F.bhW[i], E = bhWheel(M, F, i);
  w.on = BH_ON; w.ord = ++F.bhOrd; w.th = bhNorm(w.th); w.to = deg; w.sw = 1;
  if (E) { E.cd = 0; if (E.mode !== 'orbit') bhEnd(F, E); }
  F.bhCnt.tilt++;
  emit(M, 'bhTilt', F, { i, deg, from: w.th });
}
function bhSleep(M, F, i, why) {
  const w = F.bhW[i];
  if (!(w.on > 0)) return;
  w.on = 0; w.sw = 0;
  emit(M, 'bhSleep', F, { i, why });
}
function bhNewest(F) { let b = -1; for (let i = 0; i < 3; i++) if (F.bhW[i].on > 0 && (b < 0 || F.bhW[i].ord > F.bhW[b].ord)) b = i; return b; }
function bhNext(F) { for (let i = 0; i < 3; i++) if (!(F.bhW[i].on > 0)) return i; let b = 0; for (let i = 1; i < 3; i++) if (F.bhW[i].ord < F.bhW[b].ord) b = i; return b; }

// ---------- a entidade ----------
function bhMode(M, F, i, mode, o) {
  const E = bhWheel(M, F, i);
  if (!E) return null;
  Object.assign(E, { mode, mt: 0, hot: 0, cd: 0, n: 0, x0: F.x, y0: F.y, xs: E.x, ys: E.y, zs: E.z, ss: E.s, rs: E.rx, dir: F.face, deg: 0 }, o);
  return E;
}
// larga o golpe e volta para o peito deslizando
function bhEnd(F, E) {
  E.mode = 'orbit'; E.mt = 0; E.hot = 0;
  E.ox = E.x - F.x; E.oy = E.y - (F.y - bhCy(E.i, F.bhW[E.i].th)); E.oz = E.z;
  E.rx = bhNear(E.rx, BH_FI[E.i]); E.ry = bhNear(E.ry, 0);
}
// um golpe (script) carrega a roda: chamar a cada quadro; quando para, ela volta sozinha. k = quanto anda por quadro
function bhPut(F, i, o) { if (F.bhS) F.bhS[i] = Object.assign({ tk: F.bhTk, k: 0.4 }, o); }

const BH_MODES = {
  // Roda dos Olhos: um laço em pé pelo palco, do fundo para a frente. Cruza o plano longe e, na volta, perto
  roll(M, F, O, E) {
    const u = E.mt / BH_ROLL_N * BH_ROLL_U, a = u * MG_TAU, s = mgSin(a), c = mgCos(a), k = Math.min(1, E.mt / 9);
    E.s = 1 + (BH_ROLL_S - 1) * k;
    const x = E.x0 + E.dir * (BH_ROLL_X - BH_ROLL_A * c), y = E.y0 - BH_R[E.i] * E.s;
    E.x = E.xs + (x - E.xs) * k; E.y = E.ys + (y - E.ys) * k; E.z = -BH_ROLL_Z * s;
    let ry = mgAtan2(BH_ROLL_Z * c, BH_ROLL_A * s); if (u > 0.75) ry -= MG_TAU; else if (u < 0.25 && ry < 0) ry += MG_TAU;
    ry = E.dir > 0 ? ry : MG_PI - ry;
    E.rx *= 0.7; E.rz *= 0.7; E.ry = E.mt < 2 ? ry : E.ry + (bhNear(ry, E.ry) - E.ry) * 0.6;
    E.hot = u > 0.3 && u < 1.08 ? 1 : 0;
    F.bhCam = E.x;
    if (E.mt >= BH_ROLL_N) { F.bhCam = null; return true; }
    return false;
  },
  // Carro de Fogo: o giroscópio em volta dele
  gyro(M, F, O, E) {
    const q = E.i === 1 ? -1 : 1, k = Math.min(1, E.mt / 6);
    E.x += (F.x + F.face * 12 - E.x) * 0.6; E.y += (F.y - 112 - E.y) * 0.5; E.z *= 0.5;
    E.s += ([0.84, 0.82, 0.74][E.i] - E.s) * 0.3;
    E.rx += 0.26 * q * k * E.dir; E.ry += 0.19 * k * E.dir; E.rz += 0.07 * q * E.dir;
    E.hot = E.mt >= 3 && E.mt <= E.len && F.bhGy < 3 ? 1 : 0;
    return E.mt >= E.len + 4 || F.st !== 'attack';
  },
  // Prato do Abismo e a onda da Estrela Morta: o aro deitado abre rente ao chão; os dois pontos correm para os lados
  dish(M, F, O, E) {
    const d = E.lay, k = Math.min(1, E.mt / d), q = k * k * (3 - 2 * k), v = mgClamp((E.mt - d) / E.n1, 0, 1), flat = (E.i === 1 ? -88 : 88) * MG_PI / 180;
    E.x = E.xs + (E.x0 - E.xs) * q; E.y = E.ys + (E.y0 - 15 - E.ys) * q; E.z = E.zs * (1 - q);
    E.rx = E.rs + (flat - E.rs) * q; E.ry *= 0.6; E.rz *= 0.75;
    E.s = E.mt <= d ? E.ss + (E.s0 - E.ss) * q : E.s0 + (E.s1 - E.s0) * (1 - (1 - v) * (1 - v));
    E.hot = E.mt > d && v < 1 ? 1 : 0;
    return E.mt >= d + E.n1 + 4;
  },
  // Escada do Trono: em pé, sobe com ele dentro
  ladder(M, F, O, E) {
    E.x += (F.x - E.x) * 0.7; E.y += (F.y - 132 - E.y) * 0.8; E.z *= 0.6;
    E.rx += (-74 * MG_PI / 180 - E.rx) * 0.4; E.ry *= 0.6; E.rz += (bhNear(-E.dir * MG_PI / 2, E.rz) - E.rz) * 0.45;
    E.s += ((E.mt < 5 ? 0.7 : 1.02) - E.s) * 0.4;
    E.hot = E.mt >= 5 && E.mt <= E.len ? 1 : 0;
    return E.mt >= E.len + 3;
  },
  // Seis Asas: a esfera fechada (mt negativo de propósito: espera) e a abertura
  bloom(M, F, O, E) {
    E.x += (F.x - E.x) * 0.7; E.y += (F.y - 112 - E.y) * 0.7; E.z *= 0.5;
    const out = E.go ? mgClamp((E.mt - E.go) / 9, 0, 1) : 0, ang = [0, 60, -60][E.i], want = E.go ? [1.15, 1.1, 1.02][E.i] : [0.86, 0.66, 0.54][E.i];
    E.s += (want - E.s) * (E.go ? 0.35 : 0.3);
    E.rx += (bhD([50, -50, 50][E.i]) + (E.go ? 0.5 * out : 0) - E.rx) * 0.35; E.ry *= 0.6; E.rz += (bhNear(-E.dir * bhD(ang), E.rz) - E.rz) * 0.35;
    E.hot = E.go && E.i === 2 && E.mt >= E.go && E.mt < E.go + 9 && E.n === 0 ? 1 : 0;
    return E.go ? E.mt >= E.go + 16 : F.mv !== 'SB' || F.st !== 'attack';
  },
  // Coro: as três se alinham de frente; o disco corta o círculo inteiro
  choir(M, F, O, E) {
    const k = mgClamp(E.mt / BH_CHOIR_F, 0, 1), q = k * k * (3 - 2 * k), on = E.mt >= BH_CHOIR_F && E.mt < BH_CHOIR_F + BH_CHOIR_N;
    E.x += (F.x - E.x) * 0.6; E.y += (F.y - BH_CY - E.y) * 0.6; E.z *= 0.6;
    E.rx = E.rs * (1 - q); E.ry *= 0.8; E.rz *= 0.9;
    const s = E.mt < BH_CHOIR_F ? 1 - 0.12 * q : BH_CHOIR_S;
    E.s += (s - E.s) * 0.6;
    E.hot = on && E.i === 2 && E.n === 0 ? 1 : 0;
    return E.mt >= BH_CHOIR_F + BH_CHOIR_N + 14;
  },
  // Queda do Trono: em pé, despenca na frente dele
  drop(M, F, O, E) {
    const s = 0.92, floor = pisoY(F) - BH_R[E.i] * s;
    E.s += (s - E.s) * 0.4; E.rx += (-58 * MG_PI / 180 - E.rx) * 0.4; E.ry *= 0.6; E.rz += (bhNear(-E.dir * MG_PI / 2, E.rz) - E.rz) * 0.5; E.z *= 0.6;
    if (E.mt <= 5) { const k = E.mt / 5; E.x = E.xs + (E.x0 + E.dir * 116 - E.xs) * k; E.y = E.ys + (E.y0 - 236 - E.ys) * k; E.v = 0; return false; }
    if (!E.fell) {
      E.v = Math.min(1500, E.v + 130); E.y += E.v * DT; E.hot = 1;
      if (E.y >= floor) { E.y = floor; E.fell = E.mt; emit(M, 'bhThud', F, { px: E.x, i: E.i }); }
    } else E.hot = E.mt < E.fell + 3 ? 1 : 0;
    return (E.fell && E.mt >= E.fell + 9) || E.mt > 80;
  },
};
BH_MODES.wave = BH_MODES.dish;

const BH_HITS = {
  orbit: { dmg: BH_CUT, stun: 14, bstun: 9, kb: [90, 0], akb: [90, -240], stop: 3, h: 'mid', fx: 'bhCut', sfx: 'bhCut', big: 0, g: 5 },
  roll: { dmg: 40, stun: 25, bstun: 14, kb: [110, 0], akb: [90, -360], stop: 7, h: 'mid', fx: 'bhRim', sfx: 'bhRim', big: 1 },
  gyro: { dmg: 20, stun: 24, bstun: 12, kb: [260, 0], akb: [260, -240], stop: 3, h: 'mid', fx: 'bhCut', sfx: 'bhCut', big: 0 },
  dish: { dmg: 62, stun: 26, bstun: 16, kb: [260, 0], akb: [220, -420], kd: true, stop: 8, h: 'low', fx: 'bhRim', sfx: 'bhRim', big: 1 },
  wave: { dmg: 30, stun: 22, bstun: 13, kb: [280, -260], akb: [240, -380], stop: 6, h: 'low', fx: 'bhRim', sfx: 'bhRim', big: 1 },
  ladder: { dmg: 40, stun: 30, bstun: 14, kb: [90, -760], akb: [90, -720], stop: 7, h: 'mid', fx: 'bhRim', sfx: 'bhRim', big: 1 },
  bloom: { dmg: 64, stun: 28, bstun: 16, kb: [460, -240], akb: [420, -420], stop: 9, h: 'mid', fx: 'bhWing', sfx: 'bhWing', big: 1 },
  choir: { dmg: 84, stun: 34, bstun: 20, kb: [560, -460], akb: [520, -520], stop: 14, h: 'mid', gbreak: true, g: 100, fx: 'bhChoir', sfx: 'bhChoirHit', big: 2 },
  drop: { dmg: 58, stun: 25, bstun: 15, kb: [180, 0], akb: [120, 820], gb: true, stop: 8, h: 'high', fx: 'bhRim', sfx: 'bhRim', big: 1 },
};
const BH_RECUT = { orbit: BH_REHIT, roll: 16, gyro: 9, dish: 90, wave: 90, ladder: 90, bloom: 90, choir: 90, drop: 90 };

mxDefine('bhRoda', {
  life: 1e9, hits: 999, hit: BH_HITS.orbit,
  init(M, F, O, E, o) {
    const i = o.i, w = F.bhW[i];
    Object.assign(E, { i, mode: 'orbit', mt: 0, hot: 0, calm: 1, ox: 0, oy: 0, oz: 0, x: F.x, y: F.y - bhCy(i, w.th), z: 0, rx: BH_FI[i], ry: 0, rz: -bhD(w.th) * F.face, s: 1, guest: bhGuest(F) ? 1 : 0 });
  },
  step(M, F, O, E) {
    const i = E.i, w = F.bhW && F.bhW[i];
    if (!w) { mxKill(M, E, 'end'); return; }
    E.face = F.face; E.hits = 999; E.mt++;
    if (E.guest && !F.mxHost && E.mode === 'orbit' && !(w.on > 0)) { mxKill(M, E, 'end'); return; }
    const S = F.bhS[i], carried = S && S.tk === F.bhTk;
    if (E.mode !== 'orbit' && E.mode !== 'script' && MX_HURT.has(F.st)) { bhEnd(F, E); F.bhCam = null; w.on = 0; }
    if (carried && (E.mode === 'orbit' || E.mode === 'script')) {
      E.mode = 'script'; E.calm = 0;
      const k = S.k;
      E.x += (S.x - E.x) * k; E.y += (S.y - E.y) * k; E.z += ((S.z || 0) - E.z) * k; E.s += ((S.s === undefined ? 1 : S.s) - E.s) * k;
      E.rx += (S.rx - E.rx) * k; E.ry += ((S.ry || 0) - E.ry) * k; E.rz += (S.rz - E.rz) * k;
      return;
    }
    if (E.mode === 'script') { bhEnd(F, E); E.rz = bhNear(E.rz, -bhD(w.th) * F.face); }
    if (E.mode !== 'orbit') {
      if (BH_MODES[E.mode](M, F, O, E)) {
        const deg = E.deg, sleep = E.sleep;
        bhEnd(F, E);
        if (sleep) bhSleep(M, F, i, 'choir'); else if (w.on > 0) { E.oy += bhCy(i, deg) - bhCy(i, w.th); w.to = deg; w.th = deg; }
      }
      return;
    }
    // em volta do peito
    if (w.on > 0) {
      if (--w.on === 0) emit(M, 'bhSleep', F, { i, why: 'time' });
      const d = w.to - w.th;
      if (Math.abs(d) <= BH_TURN) { w.th = w.to; w.sw = 0; } else w.th += d > 0 ? BH_TURN : -BH_TURN;
    } else { w.th = bhNorm(w.th + BH_DRIFT[i]); w.to = w.th; }
    const near = 0.8;
    E.ox *= near; E.oy *= near; E.oz *= near;
    if (Math.abs(E.ox) + Math.abs(E.oy) + Math.abs(E.oz) < 0.4) E.ox = E.oy = E.oz = 0;
    E.x = F.x + E.ox; E.y = F.y - bhCy(i, w.th) + E.oy; E.z = E.oz;
    const dx = BH_FI[i] - E.rx; E.rx = Math.abs(dx) < 0.004 ? BH_FI[i] : E.rx + dx * 0.22;
    E.ry = Math.abs(E.ry) < 0.004 ? 0 : E.ry * 0.78; E.s = Math.abs(1 - E.s) < 0.004 ? 1 : E.s + (1 - E.s) * 0.22;
    const goal = bhNear(-bhD(w.th) * F.face, E.rz), dz = goal - E.rz;
    E.rz = Math.abs(dz) < 0.12 ? goal : E.rz + dz * 0.35;
    E.calm = Math.abs(E.ox) + Math.abs(E.oy) + Math.abs(E.oz) < 6 && Math.abs(dx) < 0.15 && Math.abs(E.ry) < 0.15 && Math.abs(dz) < 0.2 ? 1 : 0;
  },
  active(E, M) {
    if (E.mode === 'script') return false;
    if (E.mode !== 'orbit') return E.hot > 0;
    const F = M.fighters[E.slot];
    return E.calm > 0 && bhIsOn(F, E.i) && !MX_HURT.has(F.st) && M.phase === 'fight';
  },
  slice(E) {
    const r = BH_R[E.i] * E.s;
    if (E.mode === 'choir') return [[E.x, E.y, E.x, E.y, r + 6]];
    if (E.mode === 'bloom') return [[E.x, E.y, E.x, E.y, r * 0.8]];
    return mxSliceRing([E.x, E.y, E.z], mxEuler(E.rx, E.ry, E.rz), r, BH_GR[E.i]);
  },
  hitOf(M, F, O, E) {
    const h = BH_HITS[E.mode] || BH_HITS.orbit, base = { kd: false, gb: false, gbreak: false, g: null };
    if (E.mode === 'orbit' && F.bhW[E.i].sw) return Object.assign(base, h, { dmg: BH_SWEEP, stun: 20, kb: [160, 0] });
    return Object.assign(base, h);
  },
  onContact(M, F, O, E, r, p) {
    const m = E.mode;
    E.cd = BH_RECUT[m] || BH_REHIT;
    if (r === 'parry' && (m === 'orbit' || m === 'roll')) { bhSleep(M, F, E.i, 'parry'); return; }
    if (m === 'gyro') { F.bhGy++; for (let i = 0; i < 3; i++) { const Q = bhWheel(M, F, i); if (Q) Q.cd = Math.max(Q.cd, BH_RECUT.gyro); } }
    if (r !== 'hit') return;
    if (m === 'roll') F.bhCnt.roll++;
    if (m !== 'orbit') return;
    F.bhCnt.cut++;
    emit(M, 'bhCutAt', F, { i: E.i, px: p[0], py: p[1] });
    if (F.bhPull > 0) { F.bhPull = 0; F.bhCnt.sig++; emit(M, 'bhSig', F, { i: E.i, target: O.slot, px: p[0], py: p[1] }); }
  },
});

// ---------- passo do lutador ----------
function bhOnTick(M, F, O) {
  bhInit(M, F);
  F.bhTk++;
  if (!bhGuest(F) || F.mxHost) for (let i = 0; i < 3; i++) if (!bhWheel(M, F, i)) mxSpawn(M, F, O, 'bhRoda', { i });
  if (F.bhGapT > 0) F.bhGapT--;
  if (F.bhPull > 0) F.bhPull--;
  if (F.bhDoze) { F.bhDoze = 0; const i = bhNewest(F); if (i >= 0) { bhSleep(M, F, i, 'hurt'); F.bhGapT = BH_GAP; } }
  if (F.bhTouch) {
    F.bhTouch = 0;
    if (F.st === 'attack' && F.mv === 'SB') { startMove(M, F, 'SB~A', 0); F.inv = Math.max(F.inv, 10); F.bhCnt.bloom++; emit(M, 'bhBloom', F, {}); }
  }
}
function bhOnStart(M, F, O, id) {
  bhInit(M, F);
  if (id === 'SF') { F.bhAte = 0; F.bhGy = 0; }
  if (id === 'HD') F.bhAll = bhAwake(F) === 3 ? 1 : 0;
}
// de que roda é cada especial, para a reinclinação (segurar o botão)
const BH_OWNER = { SN: 0, SU: 1, SD: 2 };
function bhStickDeg(F) {
  const up = held(F, IN.UP), dn = held(F, IN.DOWN), fw = held(F, fwdBit(F));
  return up ? (fw ? 45 : 90) : dn ? (fw ? -45 : -20) : 0;
}
function bhAfter(M, F) {
  if (F.st !== 'attack' || !F.mv || F.bhSwapAt === F.mvAt) return;
  if (F.mv === 'HD') { F.bhSwapAt = F.mvAt; if (!F.bhAll) { F.mv = 'HD~P'; playAnim(F, moveOf(F).animId); } return; }
  const i = BH_OWNER[F.mv];
  if (i === undefined) { F.bhSwapAt = F.mvAt; return; }
  if (!bhIsOn(F, i) || !held(F, IN.SPECIAL)) { F.bhSwapAt = F.mvAt; return; }
  if (F.mf < 6) return;
  F.bhSwapAt = F.mvAt;
  F.mv = 'SN~R'; F.mf = 0; playAnim(F, moveOf(F).animId);
  F.bhTurn = i;
}
function bhOnDefend(M, D, A, r, h) {
  if (r !== 'hit' || !D.bhW || D.bhGapT > 0) return;
  if (h.dmg >= BH_STRONG || h.kd || h.kb[1] < -200) D.bhDoze = 1;
}
function bhAbsorb(M, D, A, h, p, P) {
  if (D.st !== 'attack' || h.grab || h.unblock || h.cine) return false;
  if (D.mv === 'SB' && D.mf >= 4 && D.mf <= 26) { D.bhTouch = 1; return true; }
  if (D.mv === 'SF' && P && !P.mx && !D.bhAte && D.mf >= 5 && D.mf <= 36) { D.bhAte = 1; emit(M, 'bhAte', D, { px: p[0], py: p[1] }); return true; }
  return false;
}
Object.assign(BH_DEF, {
  onTick: bhOnTick, onStart: bhOnStart, afterState: bhAfter, onDefend: bhOnDefend, absorbHit: bhAbsorb,
  cameraPoints(F) { return F.bhCam === null || F.bhCam === undefined ? null : [[F.bhCam, F.y - 100]]; },
});

// ---------- ajudas dos roteiros ----------
const BH_HELD = new Set(['hitstun', 'juggle']);
const bhCanHold = (F, O) => (F.hitMask & 1) && BH_HELD.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
const bhFloat = O => (O.slot === 1 ? -statsOf(O).gravity * O.grav * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0);
// segura o rival numa posição relativa a ele (dx à frente, y do mundo ou null para deixar a altura)
function bhHold(F, O, dx, y, k) {
  if (!bhCanHold(F, O)) return false;
  const Q = bhFoe(O), lim = bhLim();
  O.x = Q.x + (clamp(F.x + F.face * dx, -lim, lim) - Q.x) * k; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (y !== null && O.st === 'juggle') { O.y = Math.min(pisoY(O) - 3, Q.y + (y - Q.y) * k); O.vy = bhFloat(O); }
  return true;
}
const bhFree = O => { O.noPush = 0; };
function bhGo(F, x, y) {
  F.vx = (x - F.x) / DT;
  F.vy = (Math.min(0, y) - F.y) / DT - (y < 0 || F.y < 0 ? statsOf(F).gravity * F.grav * DT : 0);
}
function bhKeep(F, O, f, f0, f1, gap, k) { if (f < f0 || f > f1) return; bhHold(F, O, gap, -24, k || 0.35); if (f === f1) bhFree(O); }

// ---------- poses e base ----------
// `wg`: o que as seis asas fazem no golpe (só a vista lê): [quadro, pose de BH_WINGS em draw-holy-rig.js]
const BH_LEG_F = ['hip', 'kF', 'fF'], BH_LEG_B = ['hip', 'kB', 'fB'];

Object.assign(BH_DEF.poses, bhPoses({
  bhCutW: { hip: [-8, -84], ln: -4, hd: 6, hF: [-2, -34], hB: [-14, 40], fF: [14, 0], fB: [-24, 0], aux: 1 },
  bhCut: { hip: [8, -82], ln: 14, hd: -4, hF: [58, 4], hB: [-26, 34], fF: [26, 0], fB: [-28, 0], aux: 1 },
  bhCut2W: { hip: [-4, -84], ln: 10, hd: 2, hF: [30, 26], hB: [-22, -22], fF: [16, 0], fB: [-24, 0], aux: 2 },
  bhCut2: { hip: [10, -82], ln: 16, hd: -8, hF: [2, 40], hB: [58, -8], fF: [24, 0], fB: [-32, 0], aux: 2 },
  bhWingW: { hip: [-18, -82], ln: -14, hd: 12, hF: [18, -14], hB: [-30, 22], fF: [10, 0], fB: [-34, 0] },
  bhWing: { hip: [16, -78], ln: 24, hd: -14, hF: [36, 24], hB: [-40, 10], fF: [34, 0], fB: [-32, 0] },
  bhSpearW: { hip: [-18, -70], ln: 16, hd: 0, hF: [20, 10], hB: [-22, 26], fF: [14, 0], fB: [-40, 0] },
  bhSpear: { hip: [26, -78], ln: 46, hd: -28, hF: [48, 26], hB: [-34, 26], fF: [-20, -14], fB: [-46, -20] },
  bhLiftW: { hip: [-4, -60], ln: 26, hd: -8, hF: [22, 36], hB: [-16, 38], fF: [18, 0], fB: [-22, 0] },
  bhLift: { hip: [6, -88], ln: -12, hd: -20, hF: [24, -56], hB: [-30, 26], fF: [14, 0], fB: [-18, 0] },
  bhKickW: { hip: [-10, -86], ln: -2, hd: 4, hF: [28, 0], hB: [-22, 34], fF: [14, -46], fB: [-16, 0] },
  bhKick: { hip: [12, -86], ln: -20, hd: 12, hF: [14, 28], hB: [-36, 24], fF: [92, -88], fB: [-6, 0] },
  bhHemW: { hip: [-8, -66], ln: 16, hd: -2, hF: [30, 18], hB: [-24, 24], fF: [18, 0], fB: [-28, 0] },
  bhHem: { hip: [2, -58], ln: 30, hd: -12, hF: [40, 24], hB: [-36, 14], fF: [30, 0], fB: [-34, 0] },
  bhAirCutW: { hip: [0, -92], ln: -8, hd: 6, hF: [0, -40], hB: [-26, 24], fF: [10, -22], fB: [-10, -14], aux: 1 },
  bhAirCut: { hip: [0, -92], ln: 26, hd: -8, hF: [56, 16], hB: [-28, 18], fF: [-6, -26], fB: [-26, -26], aux: 1 },
  bhAirKickW: { hip: [0, -92], ln: 12, hd: 0, hF: [30, 10], hB: [-24, 26], fF: [16, -46], fB: [-18, -28] },
  bhAirKick: { hip: [0, -92], ln: -18, hd: 10, hF: [16, 24], hB: [-36, 14], fF: [74, -52], fB: [-4, -40] },
  bhAirWingW: { hip: [0, -94], ln: -18, hd: 12, hF: [22, -30], hB: [-32, -20], fF: [14, -34], fB: [-6, -26] },
  bhAirWing: { hip: [0, -90], ln: 36, hd: -14, hF: [38, 30], hB: [-20, 36], fF: [-20, -30], fB: [-36, -34] },
  bhAirLow: { hip: [0, -92], ln: 50, hd: -14, hF: [38, 50], hB: [-32, 10], fF: [-28, -46], fB: [-42, -52], aux: 1 },
  bhAirStep: { hip: [0, -94], ln: -6, hd: 14, hF: [38, -14], hB: [-38, -12], fF: [10, -8], fB: [-10, -44] },
}));

MOVES.holy = {
  L1: {
    name: 'Pena Lisa', s: 5, a: 3, r: 9,
    anim: [[0, 'ready'], [2, 'bhCutW', 'o'], [5, 'bhCut', 'snap'], [8, 'bhCut'], [17, 'ready', 'sine']],
    vel: [[0, 0], [2, 90], [6, 0]], wg: [[0, 'half']],
    hits: [{ f: 5, n: 3, box: [10, -156, 116, 74], dmg: 28, stun: 17, bstun: 11, kb: [190, 0], stop: 5, h: 'mid', fx: 'bhQuill', sfx: 'bhQuill' }],
    ev: [[4, 'bhSlashFx', { a0: -120, a1: 22, r: 92 }]], cancel: ['S', 'X'], cw: [5, 14],
  },
  L2: {
    name: 'Contrapena', s: 5, a: 3, r: 11,
    anim: [[0, 'bhCut'], [2, 'bhCut2W', 'o'], [5, 'bhCut2', 'snap'], [8, 'bhCut2'], [19, 'ready', 'sine']],
    vel: [[0, 0], [2, 120], [6, 0]], wg: [[0, 'half']],
    hits: [{ f: 5, n: 3, box: [10, -166, 122, 84], dmg: 30, stun: 20, bstun: 12, kb: [220, 0], stop: 5, h: 'mid', fx: 'bhQuill', sfx: 'bhQuill' }],
    ev: [[4, 'bhSlashFx', { a0: 60, a1: -60, r: 96 }]], cancel: ['S', 'X'], cw: [5, 15],
  },
  H: {
    name: 'Bofetada de Asa', s: 10, a: 4, r: 18,
    anim: [[0, 'ready'], [6, 'bhWingW', 'o'], [10, { p: 'bhWing', gh: 0.3 }, 'snap'], [14, 'bhWing'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, -40], [9, 220], [12, 0]], wg: [[0, 'slamW'], [8, 'slam'], [19, 'half']],
    hits: [{ f: 10, n: 4, box: [6, -178, 166, 134], dmg: 70, stun: 26, bstun: 17, kb: [480, 0], stop: 9, h: 'mid', fx: 'bhWing', sfx: 'bhWing', big: 1, chip: 5 }],
    ev: [[9, 'bhWingFx', { a0: -110, a1: 40, r: 150 }]], cancel: ['S', 'X'], cw: [10, 26],
  },
  HF: {
    name: 'Voo Raso', s: 11, a: 5, r: 18,
    anim: [[0, 'ready'], [7, 'bhSpearW', 'o'], [11, { p: 'bhSpear', gh: 0.8 }, 'snap'], [16, 'bhSpear'], [34, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 0], [7, 820], [12, 640], [16, 0]], wg: [[0, 'slamW'], [8, 'spear'], [20, 'half']],
    hits: [{ f: 11, n: 5, box: [6, -156, 146, 116], dmg: 64, stun: 26, bstun: 16, kb: [600, 0], stop: 9, h: 'mid', fx: 'bhWing', sfx: 'bhWing', big: 1, chip: 5 }],
    ev: [[7, 'bhDustFx'], [10, 'bhThrustFx', { x: 150, y: -104, big: 1 }]], cancel: ['S', 'X'], cw: [11, 27],
  },
  HU: {
    name: 'Asa que Ergue', s: 7, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'bhLiftW', 'o'], [7, { p: 'bhLift', gh: 0.4 }, 'snap'], [13, 'bhLift'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 280], [8, 0]], wg: [[0, 'sweepW'], [5, 'lift'], [16, 'half']],
    hits: [{ f: 7, n: 5, box: [0, -246, 124, 194], dmg: 56, stun: 34, bstun: 14, kb: [70, -1030], akb: [60, -980], stop: 8, h: 'mid', fx: 'bhWing', sfx: 'bhWing', big: 1 }],
    ev: [[6, 'bhWingFx', { a0: 70, a1: -100, r: 140 }]], jc: true, cancel: ['S', 'X'], cw: [7, 22],
  },
  K: {
    name: 'Pé de Mármore', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'bhKickW', 'o'], [7, { p: 'bhKick', gh: 0.3 }, 'snap'], [11, 'bhKick'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 260], [8, 60], [10, 0]], wg: [[0, 'skirtUp']],
    hits: [{ f: 7, n: 4, seg: BH_LEG_F, pad: 24, dmg: 45, stun: 19, bstun: 13, kb: [370, 0], stop: 6, h: 'mid', fx: 'bhHeel', sfx: 'bhHeel' }],
    ev: [[7, 'bhHeelFx']], cancel: ['S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Saia de Penas', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'bhHemW', 'o'], [8, { p: 'bhHem', gh: 0.3 }, 'snap'], [12, 'bhHem'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 300], [8, 0]], wg: [[0, 'sweepW'], [6, 'sweep'], [15, 'half']],
    hits: [{ f: 8, n: 4, box: [2, -50, 156, 50], dmg: 43, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'bhQuill', sfx: 'bhSweep' }],
    ev: [[7, 'bhLowFx', { x: 150 }]], cancel: ['S', 'X'], cw: [8, 20],
  },
  // ---- aéreos ----
  JL: {
    name: 'Pluma Solta', s: 4, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'bhFall'], [2, 'bhAirCutW', 'o'], [4, 'bhAirCut', 'snap'], [8, 'bhAirCut'], [18, 'bhFall', 'sine']], wg: [[0, 'glide']],
    hits: [{ f: 4, n: 4, box: [2, -142, 116, 98], dmg: 34, stun: 18, kb: [220, -160], akb: [200, -330], stop: 5, h: 'high', fx: 'bhQuill', sfx: 'bhQuill' }],
    ev: [[3, 'bhSlashFx', { a0: -100, a1: 50, r: 88 }]], cancel: ['S', 'X'], cw: [4, 12],
  },
  JK: {
    name: 'Pé de Estátua', s: 5, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'bhFall'], [3, 'bhAirKickW', 'o'], [5, { p: 'bhAirKick', gh: 0.4 }, 'snap'], [10, 'bhAirKick'], [22, { p: 'bhFall', gh: 0 }, 'sine']], wg: [[0, 'glide']],
    hits: [{ f: 5, n: 5, seg: BH_LEG_F, pad: 25, dmg: 46, stun: 20, kb: [320, -120], akb: [300, -320], stop: 6, h: 'high', fx: 'bhHeel', sfx: 'bhHeel' }],
    ev: [[5, 'bhHeelFx']], cancel: ['S', 'X'], cw: [5, 14],
  },
  JH: {
    name: 'Tesoura de Asas', s: 7, a: 4, r: 14, air: true, landLag: 8,
    anim: [[0, 'bhFall'], [4, 'bhAirWingW', 'o'], [7, { p: 'bhAirWing', gh: 0.5 }, 'snap'], [11, 'bhAirWing'], [25, { p: 'bhFall', gh: 0 }, 'sine']], wg: [[0, 'slamW'], [5, 'slam'], [14, 'glide']],
    hits: [{ f: 7, n: 4, box: [0, -168, 142, 150], dmg: 58, stun: 22, kb: [300, -160], akb: [260, -300], stop: 8, h: 'high', fx: 'bhWing', sfx: 'bhWing', big: 1 }],
    ev: [[6, 'bhWingFx', { a0: -120, a1: 60, r: 134 }]], cancel: ['S', 'X'], cw: [7, 16],
  },
  JLD: {
    name: 'Pena Caída', s: 6, a: 14, r: 4, air: true, landLag: 8,
    anim: [[0, 'bhFall'], [4, 'bhAirCutW', 'o'], [6, { p: 'bhAirLow', gh: 0.5 }, 'snap'], [20, 'bhAirLow'], [24, { p: 'bhAirLow', gh: 0 }]], wg: [[0, 'slamW'], [5, 'dive']],
    impulse: [[6, 860, 170]],
    hits: [{ f: 6, n: 14, box: [-4, -90, 96, 124], dmg: 44, stun: 18, kb: [200, 0], akb: [160, 300], stop: 5, h: 'high', fx: 'bhQuill', sfx: 'bhQuill' }],
    ev: [[6, 'bhDiveFx']],
  },
  JHD: {
    name: 'Martelo de Asas', s: 8, a: 6, r: 14, air: true, landLag: 9,
    anim: [[0, 'bhFall'], [5, { p: 'bhAirWingW', ln: -24 }, 'o'], [8, { p: 'bhAirWing', gh: 0.7, ln: 46 }, 'snap'], [14, 'bhAirWing'], [28, { p: 'bhFall', gh: 0 }, 'sine']], wg: [[0, 'wide'], [6, 'hammer'], [17, 'glide']],
    impulse: [[8, 620, 110]],
    hits: [{ f: 8, n: 6, box: [-14, -140, 134, 170], dmg: 60, stun: 22, kb: [240, -200], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'bhWing', sfx: 'bhWing', big: 1 }],
    ev: [[7, 'bhWingFx', { a0: -130, a1: 90, r: 126 }]],
  },
  JKD: {
    name: 'Pisa-Nuvem', s: 6, a: 6, r: 14, air: true, landLag: 6, hitBounce: [200, 760],
    anim: [[0, 'bhFall'], [3, 'bhAirKickW', 'o'], [6, { p: 'bhAirStep', gh: 0.5 }, 'snap'], [12, 'bhAirStep'], [26, { p: 'bhFall', gh: 0 }, 'sine']], wg: [[0, 'wide'], [16, 'glide']],
    impulse: [[6, 540, 60]],
    hits: [{ f: 6, n: 6, seg: BH_LEG_F, pad: 28, dmg: 48, stun: 20, kb: [160, -120], akb: [140, 380], stop: 6, h: 'high', fx: 'bhHeel', sfx: 'bhHeel' }],
    ev: [[6, 'bhHeelFx']],
  },
};
