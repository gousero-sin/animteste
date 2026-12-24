// Emiscero, a mecânica: O FURACÃO. Um por Emiscero no palco, com lugar, nível (1 a 5) e raio (60 a 190 u). Tudo aqui é
// entidade do 3DMatrix (mx-world.js), dado puro que o replay copia:
//   emsFuracao   o centro: come os acertos dele (3 de base ou 1 especial = um nível), passa fome (300 quadros sem acerto =
//                menos um), anda, aperta, guarda, puxa com o vento e leva o rival numa volta inteira (Carregar)
//   emsPedra     uma por nível, em órbita de verdade; cruza o plano da luta duas vezes por volta e só ali fere
//   emsSolta     a pedra que o Soltar manda embora em espiral
//   emsVarrida   a parede do furacão andando (Semente, Chamar de Volta): fere uma vez no caminho
//   emsTromba    a coluna debaixo do rival; emsRodopio  as pedras em volta dele no Atravessar
//   emsLeva      leva o rival por um caminho 3D em volta do próprio Emiscero (finais de combo)
// A menos de EMS_EYE do centro é o olho: nada do furacão acerta. Vento, volta e pedras rodam no projStep, depois dos dois
// lutadores, então os dois slots dão o mesmo resultado. Ninguém aqui lê o rival de dentro do onTick.
'use strict';

const EMS_MAX = 5, EMS_EYE = 34, EMS_HUNGER = 300, EMS_TIGHT = 90, EMS_GUARD = 60, EMS_LAP = 54, EMS_WALK = 260;
const EMS_R = Object.freeze([0, 60, 92, 124, 156, 190]);
const EMS_TURN = Object.freeze([0, 96, 87, 78, 69, 60]);          // quadros por volta das pedras
const EMS_PULL = 0.35;                                             // do andar do rival; menos que 1: andar sempre vence
const EMS_WIND_ST = new Set(['idle', 'walk', 'run', 'brake', 'block', 'blockstun', 'parry', 'prejump', 'air', 'land']);
const EMS_HELD_ST = new Set(['hitstun', 'juggle']);
// as pedras: raio (parte do raio do furacão), altura, fase (voltas) e tamanho
const EMS_ROCKS = Object.freeze([[0.84, -74, 0, 19], [0.96, -128, 0.42, 16], [0.7, -40, 0.71, 17], [0.9, -166, 0.2, 18], [0.78, -102, 0.9, 21]]);

const emsLim = () => ARENA.half - ARENA.wallPad;
const emsSign = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
const emsFoe = O => histAt(O, 0) || O;
const emsTor = (M, slot) => mxFirst(M, slot, 'emsFuracao');
const emsMine = P => !!P && (P.type === 'mx:emsPedra' || P.type === 'mx:emsSolta');

// ---------- nascer, crescer, encolher ----------
function emsPlant(M, F, O, x, lvl) {
  const old = emsTor(M, F.slot);
  if (old) mxKill(M, old, 'replace');
  const E = mxSpawn(M, F, O, 'emsFuracao', { x, lvl: lvl || 1 });
  emsSyncRocks(M, F, O, E);
  return E;
}
function emsSetLevel(M, F, O, E, lvl) {
  const to = Math.min(EMS_MAX, lvl), from = E.lvl;
  if (to === from) return;
  E.lvl = to; E.fed = 0;
  emit(M, 'emsNivel', F, { lvl: to, from, px: E.x, py: -60 });
  if (to <= 0) { mxKill(M, E, 'fome'); return; }
  emsSyncRocks(M, F, O, E);
}
function emsSyncRocks(M, F, O, E) {
  const own = mxOf(M, E.slot, 'emsPedra');
  for (const P of own) if (P.idx >= E.lvl) mxKill(M, P, 'nivel');
  for (let i = 0; i < E.lvl; i++) if (!own.some(P => P.idx === i)) mxSpawn(M, F, O, 'emsPedra', { idx: i, tor: E });
}
// um acerto dele alimenta: base conta um terço, especial um nível inteiro (uma vez por golpe)
function emsFeed(M, F, O, special) {
  const E = emsTor(M, F.slot);
  if (!E) return;
  E.hungry = 0;
  if (special) {
    if (E.fedAt === F.mvAt) return;
    E.fedAt = F.mvAt;
    emsSetLevel(M, F, O, E, E.lvl + 1);
    return;
  }
  E.fed++;
  if (E.fed >= 3) { E.fed = 0; emsSetLevel(M, F, O, E, E.lvl + 1); }
}
// manda andar: até tx, a no máximo v unidades por quadro
function emsSend(E, tx, v) { const l = emsLim(); E.tx = clamp(tx, -l, l); E.v = v; E.go = 1; }

// ---------- um quadro do furacão ----------
function emsTorStep(M, F, O, E) {
  if (F.st === 'down') { if (!E.dn) { E.dn = 1; emsSetLevel(M, F, O, E, E.lvl - 2); if (E.dead) return; } } else E.dn = 0;
  if (++E.hungry >= EMS_HUNGER) { E.hungry = 0; emsSetLevel(M, F, O, E, E.lvl - 1); if (E.dead) return; }
  if (E.tight > 0) E.tight--;
  E.R += (EMS_R[E.lvl] * (E.tight > 0 ? 0.5 : 1) - E.R) * 0.25;
  E.ph += MG_TAU / EMS_TURN[E.lvl] * (E.tight > 0 ? 2 : 1);
  if (E.ph > MG_TAU) E.ph -= MG_TAU;
  if (E.volta && !E.lap && !MX_HURT.has(O.st)) E.volta = 0;
  const x0 = E.x;
  if (E.lap) emsLapStep(M, F, O, E);
  else if (E.guard > 0) {
    emsSend(E, F.x, 26);
    E.x += clamp((E.tx - E.x) * 0.3, -E.v, E.v);
    if (Math.abs(F.x - E.x) < 34) E.guard--;
    if (E.guard <= 0) E.go = 0;
  } else if (E.go) {
    const d = E.tx - E.x;
    E.x += clamp(d * 0.14, -E.v, E.v);
    if (d < 1 && d > -1) { E.x = E.tx; E.go = 0; }
  }
  E.dx = E.x - x0;
  if (!E.lap) emsWind(M, F, O, E);
  if (E.lvl >= 4) emsDeflect(M, E);
}
function emsWind(M, F, O, E) {
  if (M.phase !== 'fight' || !EMS_WIND_ST.has(O.st)) return;
  const d = E.x - O.x, a = d < 0 ? -d : d;
  if (a >= E.R || a <= EMS_EYE) return;
  const v = EMS_PULL * statsOf(O).walkF * (0.5 + 0.1 * E.lvl) * (O.st === 'block' || O.st === 'blockstun' ? 0.4 : 1) * DT;
  O.x += (d > 0 ? 1 : -1) * Math.min(v, a - EMS_EYE);
}
function emsDeflect(M, E) {
  for (const P of M.projectiles) {
    if (P.dead || P.owner === E.slot || P.type === 'mxMestre' || projDef(P).solid || P.y < -460) continue;
    const d = P.x - E.x;
    if (d < E.R && d > -E.R) { if (!P.emsUp) { P.emsUp = 1; emit(M, 'emsDesvio', M.fighters[E.slot], { px: P.x, py: P.y }); } P.vy -= 42; }
  }
}

// ---------- Carregar: a volta inteira, por trás e pela frente ----------
const EMS_LAP_ROCK = Object.assign({}, HIT_DEFAULTS, { idx: 0, g: 0, dmg: 14, stun: 60, bstun: 10, kb: [0, -40], akb: [0, -40], stop: 3, h: 'mid', fx: 'emsRock', sfx: 'emsRock', unblock: true });
const EMS_LAP_OUT = Object.assign({}, HIT_DEFAULTS, { idx: 0, g: 0, dmg: 34, stun: 40, bstun: 16, kb: [560, -560], akb: [560, -560], stop: 9, h: 'mid', fx: 'emsGale', sfx: 'emsGale', big: 1, wb: true, unblock: true });
const emsGhost = (M, E, O, type, x, y) => ({ id: ++M.pid, type, owner: E.slot, x, y, vx: 1e-3 * E.dir, vy: 0, face: E.dir, t: 0, life: 1, hits: 1, hitCD: 0, dead: false, hp: 0, o: {}, mx: true, mxk: E.k });
const emsCanLap = (M, F) => { const E = emsTor(M, F.slot); return !!E && !E.volta && !E.lap; };
function emsStartLap(M, F, O) {
  const E = emsTor(M, F.slot);
  if (!E || E.volta || E.lap || O.hp <= 0 || !EMS_HELD_ST.has(O.st)) return false;
  // o furacão vem buscar: o centro fica logo atrás de quem foi agarrado, a um raio dele
  const r = clamp(E.R * 0.75, 74, 132), l = emsLim() - 20, side = F.face;
  const cx = clamp(O.x + side * r, -l, l);
  E.lap = { t: 0, x0: O.x, y0: Math.min(O.y, -4), r, cx, c0: E.x, a0: cx > O.x ? MG_PI : 0, n: 0 };
  E.volta = 1; E.guard = 0; E.go = 0;
  setState(O, 'grabbed'); playAnim(O, 'emsCarried'); O.vx = O.vy = 0; O.mv = null;
  emit(M, 'emsVolta', F, { px: O.x, py: O.y - 90, lvl: E.lvl });
  return true;
}
function emsLapStep(M, F, O, E) {
  const L = E.lap;
  if (O.st !== 'grabbed') { E.lap = null; return; }
  if (F.st !== 'attack' || F.mv !== 'HB~V') {      // apanhou ou saiu do golpe: o rival cai solto, sem o golpe da saída
    E.lap = null; O.stunT = 18; setState(O, 'juggle'); playAnim(O, 'airHit'); O.vx = 0; O.vy = -200;
    return;
  }
  const t = ++L.t, u = t / EMS_LAP, k = mgClamp(t / 10, 0, 1), w = k * k * (3 - 2 * k);
  E.x = L.c0 + (L.cx - L.c0) * w;
  const a = L.a0 + E.dir * MG_TAU * u, l = emsLim();
  const x = E.x + L.r * mgCos(a), y = -34 - 92 * mgSin(MG_PI * mgClamp(u * 1.15, 0, 1)), z = L.r * mgSin(a);
  O.x = clamp(L.x0 + (x - L.x0) * w, -l, l); O.y = L.y0 + (y - L.y0) * w; O.mxZ = z * w; O.vx = O.vy = 0;
  if (O.mxZ === 0) O.mxZ = 0;
  if ((t === 14 || t === 27 || t === 41) && L.n < E.lvl) {
    L.n++;
    applyContact(M, F, O, EMS_LAP_ROCK, [O.x, O.y - 96], emsGhost(M, E, O, 'mx:emsPedra', O.x, O.y - 96));
    emit(M, 'emsPedrada', F, { px: O.x, py: O.y - 96, pz: O.mxZ });
    if (O.hp > 0) { setState(O, 'grabbed'); O.vx = O.vy = 0; if (O.anim !== 'emsCarried') playAnim(O, 'emsCarried'); } else { E.lap = null; return; }
  }
  if (t < EMS_LAP) return;
  const dir = held(F, IN.RIGHT) ? 1 : held(F, IN.LEFT) ? -1 : F.face;
  E.lap = null;
  setState(O, 'juggle'); O.stunT = 30;
  applyContact(M, F, O, Object.assign({}, EMS_LAP_OUT, { dir }), [O.x, O.y - 96], emsGhost(M, E, O, 'mx:emsFuracao', O.x, O.y - 96));
  emit(M, 'emsLargar', F, { dir, px: O.x, py: O.y - 96, rocks: L.n });
}

mxDefine('emsFuracao', {
  life: 1e9, limit: 1,
  init(M, F, O, E, o) {
    const l = emsLim();
    Object.assign(E, { x: clamp(o.x, -l, l), y: 0, z: 0, lvl: o.lvl, R: 20, dir: F.face, ph: 0, hungry: 0, fed: 0, fedAt: -1, tight: 0, guard: 0, volta: 0, lap: null, dn: 0, go: 0, tx: 0, v: 9, dx: 0 });
  },
  step: emsTorStep,
  onEnd(M, F, O, E, why) {
    if (E.lap && O.st === 'grabbed') { O.stunT = 18; setState(O, 'juggle'); playAnim(O, 'airHit'); O.vy = -200; }
    for (const P of mxOf(M, E.slot, 'emsPedra')) mxKill(M, P, why);
  },
});

// ---------- as pedras ----------
// no olho, enquanto ele apanha (sem a calma dele o vento só gira) e durante a volta (que tem as pedradas contadas dela),
// as pedras em órbita não ferem. O sf > 0 deixa valer a pedrada trocada no mesmo quadro: os dois lados dão o mesmo resultado
const emsQuiet = (E, M) => { const T = emsTor(M, E.slot); const W = M.fighters[E.slot]; if (!T || T.lap || (MX_HURT.has(W.st) && W.sf > 0)) return true; const d = T.x - M.fighters[1 - E.slot].x; return d <= EMS_EYE && d >= -EMS_EYE; };
const emsRockAt = (E, T) => {
  const Q = EMS_ROCKS[E.idx], a = T.ph + Q[2] * MG_TAU, r = Math.max(30, T.R * Q[0]);
  E.x = T.x + T.dir * r * mgCos(a); E.z = r * mgSin(a); E.y = Q[1] - 12 * mgSin(a + 0.8);
};
mxDefine('emsPedra', {
  life: 1e9, hits: 9999, rehit: 40, slab: MX_SLAB,
  hit: { dmg: 14, stun: 13, bstun: 7, kb: [70, 0], akb: [50, -260], g: 5, stop: 3, h: 'mid', fx: 'emsRock', sfx: 'emsRock', push: 0.4 },
  init(M, F, O, E, o) { Object.assign(E, { idx: o.idx, wx: 1.6 + o.idx * 0.4, wy: 2.1 - o.idx * 0.3, wz: 0.8, sz: EMS_ROCKS[o.idx][3], cd: 12 }); emsRockAt(E, o.tor); },
  step(M, F, O, E) {
    const T = emsTor(M, E.slot);
    if (!T) { mxKill(M, E, 'fome'); return; }
    E.rx += E.wx * DT; E.ry += E.wy * DT; E.rz += E.wz * DT;
    emsRockAt(E, T);
  },
  slice: E => mxSliceSphere([E.x, E.y, E.z], E.sz + 4, MX_SLAB),
  active: (E, M) => E.z <= MX_SLAB && E.z >= -MX_SLAB && !emsQuiet(E, M),
  // no meio de um combo a pedrada não estraga: não encurta o atordoamento nem empurra para longe
  hitOf(M, F, O) { return O.st === 'hitstun' || O.st === 'juggle' ? { stun: Math.max(13, O.stunT - O.sf + 6), kb: [0, 0], akb: [0, -300] } : null; },
});
mxDefine('emsSolta', {
  life: 46, hits: 1, slab: MX_SLAB,
  hit: { dmg: 14, stun: 24, bstun: 11, kb: [240, -200], akb: [200, -340], g: 6, stop: 4, h: 'mid', fx: 'emsRock', sfx: 'emsRock' },
  init(M, F, O, E, o) { Object.assign(E, { idx: o.idx, cx: o.cx, a: o.a, r: o.r, y0: o.y, dir: o.dir, sz: EMS_ROCKS[o.idx][3], wx: 5, wy: 7, wz: 3 }); this.step(M, F, O, E); },
  step(M, F, O, E) {
    E.a += 0.17; E.r += 7.5;
    E.x = E.cx + E.dir * E.r * mgCos(E.a); E.z = E.r * mgSin(E.a) * 0.8; E.y = E.y0 - E.t * 0.9;
    E.rx += E.wx * DT; E.ry += E.wy * DT; E.rz += E.wz * DT;
  },
  slice: E => mxSliceSphere([E.x, E.y, E.z], E.sz + 10, MX_SLAB),
  active: E => E.z <= MX_SLAB && E.z >= -MX_SLAB,
});

// ---------- a parede andando, a coluna, o rodopio ----------
mxDefine('emsVarrida', {
  life: 54, hits: 1, limit: 1,
  hit: { dmg: 40, stun: 20, bstun: 12, kb: [260, 0], akb: [220, -360], stop: 7, h: 'mid', fx: 'emsGale', sfx: 'emsGale', chip: 4 },
  init(M, F, O, E, o) { Object.assign(E, { dmg: o.dmg || 40, x: o.x, y: 0, sd: o.sd || F.face }); },
  step(M, F, O, E) {
    const T = emsTor(M, E.slot);
    if (!T || (E.t > 6 && T.dx < 1.5 && T.dx > -1.5)) { mxKill(M, E, 'parou'); return; }
    if (T.dx > 0.5) E.sd = 1; else if (T.dx < -0.5) E.sd = -1;
    E.x = T.x + E.sd * T.R * 0.55; E.vx = E.sd * 100;
  },
  hitOf: (M, F, O, E) => ({ dmg: E.dmg }),
  slice: E => [[E.x, -26, E.x, -150, 30]],
});
mxDefine('emsTromba', {
  life: 40, hits: 1, limit: 1,
  hit: { dmg: 60, stun: 40, bstun: 16, kb: [30, -980], akb: [30, -900], stop: 8, h: 'mid', fx: 'emsGale', sfx: 'emsGale', big: 1, chip: 5 },
  init(M, F, O, E, o) { Object.assign(E, { x: o.x, y: 0, top: 0 }); },
  step(M, F, O, E) { E.top = 380 * mgClamp((E.t - 6) / 8, 0, 1); },
  active: E => E.t >= 9 && E.t <= 20,
  slice: E => [[E.x, -16, E.x, -Math.max(20, E.top - 30), 36]],
});
mxDefine('emsRodopio', {
  life: 20, hits: 1, limit: 1, hurtKills: true,
  hit: { dmg: 34, stun: 30, bstun: 14, kb: [300, -420], akb: [260, -420], stop: 7, h: 'mid', fx: 'emsRock', sfx: 'emsRock', big: 1 },
  init(M, F, O, E) { Object.assign(E, { x: F.x, y: F.y - 104, z: 0, rx: MG_PI / 2 + 0.24, ry: 0, wy: 0, dir: F.face }); },
  step(M, F, O, E) { E.x = F.x; E.y = F.y - 104; E.rz += 0.42 * E.dir; },
  active: E => E.t >= 2,
  slice: E => mxSliceRing([E.x, E.y, E.z], mxEuler(E.rx, 0, 0), 84, 24),
});

// ---------- levar o rival por um caminho 3D em volta dele (finais) ----------
// o: { f0, f1, path: [[x para a frente, y, z], ...] } em quadros do golpe; o rival já tem de estar preso pelo golpe
mxDefine('emsLeva', {
  life: 90, limit: 1,
  init(M, F, O, E, o) { Object.assign(E, { mv: F.mv, at: F.mvAt, f0: o.f0, f1: o.f1, path: o.path, sg: F.face, on: 0, x0: 0, y0: 0, x: F.x }); },
  step(M, F, O, E) {
    if (F.mv !== E.mv || F.mvAt !== E.at || F.mf > E.f1 || !EMS_HELD_ST.has(O.st) || O.hp <= 0) { O.noPush = 0; mxKill(M, E, 'solta'); return; }
    if (!E.on) { E.on = 1; E.x0 = O.x; E.y0 = O.y; }      // lido aqui, depois dos dois passos: igual nos dois slots
    if (O.st !== 'juggle') { const s = O.stunT; setState(O, 'juggle'); O.stunT = s; }
    const u = mgClamp((F.mf - E.f0) / (E.f1 - E.f0), 0, 1), k = mgClamp((F.mf - E.f0) / 5, 0, 1), q = mxSpline(E.path, u), l = emsLim();
    O.x = clamp(E.x0 + (F.x + E.sg * q[0] - E.x0) * k, -l, l);
    O.y = Math.min(-3, E.y0 + (Math.min(-3, F.y + q[1]) - E.y0) * k);
    O.mxZ = q[2] * k; O.vx = 0; O.vy = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 14);
    if (O.anim !== 'emsCarried') playAnim(O, 'emsCarried');
    E.x = O.x; E.y = O.y - 90; E.z = O.mxZ;
  },
});
const emsLeva = (M, F, O, f0, f1, path) => { if (F.confirmed) mxSpawn(M, F, O, 'emsLeva', { f0, f1, path }); };

// ---------- ganchos do lutador ----------
Object.assign(EMS_DEF, {
  onStart(M, F, O, id) { F.emsRide = 0; F.emsPass = 0; void M; void O; void id; },
  // com o furacão pronto, o Arrancar é só o agarrão (o dano vem da volta); sem ele, um puxão curto e mais pesado
  modHit(M, A, D, h, p, P) {
    if (P) return null;
    if (A.mv === 'HB' && !emsCanLap(M, A)) return Object.assign({}, h, { dmg: 58, stun: 30, pullTo: 96 });
    if (A.mv === 'HD' && !emsTor(M, A.slot)) return Object.assign({}, h, { dmg: 46 });
    if (A.mv === 'SU' && emsTor(M, A.slot)) return Object.assign({}, h, { dmg: 44 });
    void D; void p; return null;
  },
  onContact(M, A, D, r, h, p, P) {
    if (r !== 'hit' || emsMine(P)) return;
    const mv = moveOf(A);
    if (A.mv === 'HD') { const E = emsTor(M, A.slot); if (E) E.hungry = 0; return; }
    emsFeed(M, A, D, !!(mv && mv.special) || !!P);
    void h; void p;
  },
});

// ---------- golpes de base: palmas em círculo ----------
Object.assign(EMS_DEF.poses, emsPoses({
  emsPalmW: { hip: [-12, -78], ln: -4, hd: 6, hF: [14, 10], hB: [28, 24], fF: [34, 0], fB: [-44, 0] },
  emsPalm: { hip: [14, -76], ln: 14, hd: -2, hF: [66, -8], hB: [4, 34], fF: [50, 0], fB: [-46, 0] },
  emsTurnW: { hip: [2, -78], ln: 4, hd: 4, hF: [40, 24], hB: [-20, 6], fF: [46, 0], fB: [-46, 0] },
  emsTurn: { hip: [18, -74], ln: 18, hd: -4, hF: [-8, 32], hB: [66, -4], fF: [48, 0], fB: [-50, 0] },
  // o peso do barômetro: o antebraço sobe devagar e desce inteiro
  emsPressW: { hip: [-14, -84], ln: -14, hd: 6, hF: [4, -62], hB: [30, 14], fF: [30, 0], fB: [-46, 0], zap: 0.6, glow: 0.3 },
  emsPress: { hip: [18, -66], ln: 34, hd: -10, hF: [56, 20], hB: [-20, 26], fF: [54, 0], fB: [-50, 0], zap: 0.6, glow: 0.7 },
  emsShouldW: { hip: [-18, -72], ln: 6, hd: 4, hF: [12, 38], hB: [-24, 30], fF: [30, 0], fB: [-54, 0], zap: 1 },
  emsShould: { hip: [30, -70], ln: 32, hd: -14, hF: [-6, 44], hB: [-36, 26], fF: [64, 0], fB: [-46, 0], zap: 1, glow: 0.6 },
  emsTearW: { hip: [-6, -62], ln: 28, hd: -8, hF: [30, 44], hB: [22, 48], fF: [44, 0], fB: [-42, 0], glow: 0.3 },
  emsTear: { hip: [4, -94], ln: -12, hd: -14, hF: [36, -56], hB: [-22, -62], fF: [30, 0], fB: [-28, 0], glow: 0.9, aux: 0.6 },
  // chutes: a sola inteira, o quadril atrás
  emsSoleW: { hip: [-10, -86], ln: -6, hd: 6, hF: [36, 8], hB: [-20, 22], fF: [26, -44], fB: [-18, 0] },
  emsSole: { hip: [8, -86], ln: -22, hd: 12, hF: [30, 18], hB: [-38, 10], fF: [94, -78], fB: [-16, 0] },
  emsArcW: { hip: [-8, -60], ln: 26, hd: -6, hF: [34, 30], hB: [-24, 26], fF: [-20, -8], fB: [-34, 0] },
  emsArc: { hip: [-6, -56], ln: -14, hd: 14, hF: [28, 24], hB: [-46, 30], fF: [82, -4], fB: [-26, 0] },
  // aéreos
  emsAPalmW: { hip: [0, -90], ln: -6, hd: 4, hF: [10, 6], hB: [30, 10], fF: [18, -30], fB: [-20, -20] },
  emsAPalm: { hip: [0, -90], ln: 22, hd: -4, hF: [64, 12], hB: [-26, 16], fF: [12, -34], fB: [-34, -20] },
  emsAKnee: { hip: [4, -88], ln: -14, hd: 6, hF: [36, 2], hB: [-36, 2], fF: [52, -58], fB: [-22, -14] },
  emsAWheelW: { hip: [0, -90], ln: -20, hd: 6, hF: [-20, -52], hB: [-52, -20], fF: [22, -36], fB: [-18, -28] },
  emsAWheel: { hip: [0, -90], ln: 26, hd: -8, hF: [62, 18], hB: [-58, -20], fF: [-4, -40], fB: [-36, -26], glow: 0.5 },
  emsALow: { hip: [0, -90], ln: 34, hd: -4, hF: [44, 48], hB: [-30, 0], fF: [10, -40], fB: [-30, -34] },
  emsADropW: { hip: [0, -92], ln: -24, hd: 4, hF: [2, -64], hB: [-14, -62], fF: [20, -40], fB: [-10, -34], glow: 0.4 },
  emsADrop: { hip: [0, -90], ln: 46, hd: -10, hF: [40, 46], hB: [28, 54], fF: [-10, -42], fB: [-38, -34], glow: 0.8 },
  emsAStepW: { hip: [0, -92], ln: 8, hd: 6, hF: [38, -4], hB: [-38, -4], fF: [14, -58], fB: [-14, -40] },
  emsAStep: { hip: [0, -92], ln: -4, hd: 10, hF: [44, -20], hB: [-44, -20], fF: [12, 2], fB: [-20, -44] },
}));

const EMS_ARMF = ['eF', 'hF'], EMS_LEGF = ['kF', 'fF'];
const emsHand = (f, n, box, dmg, stun, kb, o) => Object.assign({ f, n, box, dmg, stun, bstun: 12, kb, stop: 5, h: 'mid', fx: 'emsPalm', sfx: 'emsPalm' }, o);
const emsFoot = (f, n, box, dmg, stun, kb, o) => Object.assign({ f, n, box, dmg, stun, bstun: 13, kb, stop: 6, h: 'mid', fx: 'emsSole', sfx: 'emsSole' }, o);

MOVES.emiscero = {
  L1: {
    name: 'Palma Aberta', s: 5, a: 3, r: 14,
    anim: [[0, 'ready'], [2, 'emsPalmW', 'o'], [5, 'emsPalm', 'snap'], [8, 'emsPalm'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 110], [6, 0]],
    hits: [emsHand(5, 3, [10, -166, 122, 82], 34, 18, [190, 0])],
    ev: [[5, 'emsPalmFx', { x: 112, y: -128 }]], cancel: ['S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Palma de Volta', s: 5, a: 3, r: 16,
    anim: [[0, 'emsPalm'], [2, 'emsTurnW', 'o'], [5, 'emsTurn', 'snap'], [8, 'emsTurn'], [20, 'ready', 'sine']],
    vel: [[0, 0], [2, 130], [6, 0]],
    hits: [emsHand(5, 3, [10, -170, 130, 88], 30, 20, [200, 0])],
    ev: [[5, 'emsPalmFx', { x: 118, y: -124, k: 1 }]], cancel: ['S', 'X'], cw: [5, 16],
  },
  H: {
    name: 'Peso do Barômetro', s: 13, a: 4, r: 24,
    anim: [[0, 'ready'], [8, 'emsPressW', 'o'], [13, { p: 'emsPress', gh: 0.5 }, 'snap'], [18, { p: 'emsPress', sq: 0.97 }], [37, { p: 'ready', gh: 0, sq: 1 }, 'sine']],
    vel: [[0, 0], [9, -20], [12, 320], [15, 0]],
    hits: [{ f: 13, n: 4, box: [2, -176, 142, 160], dmg: 88, stun: 28, bstun: 18, kb: [430, 0], stop: 10, h: 'mid', fx: 'emsGale', sfx: 'emsHeavy', big: 1, chip: 5 }],
    ev: [[13, 'emsPressFx', { x: 104 }]], cancel: ['S', 'X'], cw: [13, 30],
  },
  HF: {
    name: 'Ombro de Montanha', s: 15, a: 5, r: 24, armor: [5, 17],
    anim: [[0, 'ready'], [9, 'emsShouldW', 'o'], [15, { p: 'emsShould', gh: 0.8 }, 'snap'], [21, 'emsShould'], [40, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [9, 0], [10, 760], [17, 520], [21, 0]],
    hits: [{ f: 15, n: 5, box: [-6, -176, 124, 150], dmg: 92, stun: 28, bstun: 19, kb: [660, 0], stop: 10, h: 'mid', fx: 'emsGale', sfx: 'emsHeavy', big: 1, chip: 6, wb: true }],
    ev: [[9, 'emsStepFx'], [15, 'emsShoulderFx']], cancel: ['S', 'X'], cw: [15, 32],
  },
  HU: {
    name: 'Abrir o Céu', s: 11, a: 5, r: 26,
    anim: [[0, 'ready'], [7, 'emsTearW', 'o'], [11, { p: 'emsTear', gh: 0.4 }, 'snap'], [17, 'emsTear'], [38, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 240], [12, 0]],
    hits: [{ f: 11, n: 5, box: [-20, -254, 142, 206], dmg: 84, stun: 36, bstun: 16, kb: [60, -1020], akb: [50, -960], stop: 9, h: 'mid', fx: 'emsGale', sfx: 'emsHeavy', big: 1, chip: 4 }],
    ev: [[11, 'emsTearFx']], jc: true, cancel: ['S', 'X'], cw: [11, 26],
  },
  K: {
    name: 'Passo Pesado', s: 8, a: 4, r: 19,
    anim: [[0, 'ready'], [4, 'emsSoleW', 'o'], [8, { p: 'emsSole', gh: 0.3 }, 'snap'], [12, 'emsSole'], [27, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 200], [9, 0]],
    hits: [emsFoot(8, 4, [4, -132, 142, 92], 54, 20, [360, 0])],
    ev: [[8, 'emsSoleFx', { x: 118, y: -88 }]], cancel: ['S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Rasteira Circular', s: 9, a: 4, r: 21,
    anim: [[0, 'ready'], [5, 'emsArcW', 'o'], [9, { p: 'emsArc', gh: 0.3 }, 'snap'], [13, 'emsArc'], [30, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 260], [9, 0]],
    hits: [emsFoot(9, 4, [0, -50, 142, 50], 50, 21, [180, 0], { kd: true, h: 'low' })],
    ev: [[9, 'emsSweepFx', { x: 100 }]], cancel: ['S', 'X'], cw: [9, 21],
  },
  // ---- aéreos ----
  JL: {
    name: 'Palma Suspensa', s: 5, a: 4, r: 15, air: true, landLag: 5,
    anim: [[0, 'emsFall'], [2, 'emsAPalmW', 'o'], [5, 'emsAPalm', 'snap'], [9, 'emsAPalm'], [20, 'emsFall', 'sine']],
    hits: [emsHand(5, 4, [2, -152, 120, 100], 36, 19, [210, -160], { akb: [180, -340], h: 'high' })],
    ev: [[5, 'emsPalmFx', { x: 104, y: -100 }]], cancel: ['S', 'X'], cw: [5, 14],
  },
  JK: {
    name: 'Joelho Suspenso', s: 7, a: 5, r: 17, air: true, landLag: 6,
    anim: [[0, 'emsFall'], [4, 'emsApex', 'o'], [7, { p: 'emsAKnee', gh: 0.4 }, 'snap'], [12, 'emsAKnee'], [25, { p: 'emsFall', gh: 0 }, 'sine']],
    hits: [emsFoot(7, 5, [-4, -140, 104, 110], 50, 21, [260, -140], { akb: [220, -330], h: 'high' })],
    ev: [[7, 'emsSoleFx', { x: 74, y: -96 }]], cancel: ['S', 'X'], cw: [7, 16],
  },
  JH: {
    name: 'Virar o Tempo', s: 10, a: 5, r: 20, air: true, landLag: 9,
    anim: [[0, 'emsFall'], [6, 'emsAWheelW', 'o'], [10, { p: 'emsAWheel', gh: 0.6, turn: 1 }, 'snap'], [15, { p: 'emsAWheel', turn: 2 }, 'o'], [31, { p: 'emsFall', gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 5, box: [-90, -176, 220, 140], dmg: 78, stun: 24, bstun: 16, kb: [340, -160], akb: [300, -300], stop: 8, h: 'high', fx: 'emsGale', sfx: 'emsHeavy', big: 1 }],
    ev: [[10, 'emsWheelFx']], cancel: ['S', 'X'], cw: [10, 20],
  },
  JLD: {
    name: 'Palma que Cai', s: 7, a: 14, r: 9, air: true, landLag: 8,
    anim: [[0, 'emsFall'], [4, 'emsAPalmW', 'o'], [7, { p: 'emsALow', gh: 0.5 }, 'snap'], [26, { p: 'emsALow', gh: 0 }]],
    impulse: [[7, 860, 160]],
    hits: [emsHand(7, 14, [-10, -96, 104, 120], 40, 19, [180, 0], { akb: [150, 320], h: 'high' })],
    ev: [[7, 'emsFallFx']],
  },
  JHD: {
    name: 'Peso do Céu', s: 11, a: 7, r: 18, air: true, landLag: 10,
    anim: [[0, 'emsFall'], [7, 'emsADropW', 'o'], [11, { p: 'emsADrop', gh: 0.7 }, 'snap'], [18, 'emsADrop'], [32, { p: 'emsFall', gh: 0 }, 'sine']],
    impulse: [[6, -160, 60], [11, 680, 120]],
    hits: [{ f: 11, n: 7, box: [-16, -150, 128, 180], dmg: 80, stun: 24, bstun: 16, kb: [220, -200], akb: [180, 860], gb: true, stop: 9, h: 'high', fx: 'emsGale', sfx: 'emsHeavy', big: 1 }],
    ev: [[11, 'emsFallFx', { big: 1 }]],
  },
  JKD: {
    name: 'Pisar a Nuvem', s: 8, a: 7, r: 18, air: true, landLag: 7, hitBounce: [150, 780],
    anim: [[0, 'emsFall'], [4, 'emsAStepW', 'o'], [8, { p: 'emsAStep', gh: 0.4 }, 'snap'], [15, 'emsAStep'], [29, { p: 'emsFall', gh: 0 }, 'sine']],
    impulse: [[8, 620, 70]],
    hits: [emsFoot(8, 7, [-34, -74, 104, 96], 54, 21, [140, -120], { akb: [120, 380], h: 'high' })],
    ev: [[8, 'emsCloudStepFx']],
  },
};
