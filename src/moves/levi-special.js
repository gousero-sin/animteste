// Tiamara: os especiais (cada um chama UMA cabeça, que ataca de um jeito e de uma profundidade), os dois golpes de segurar
// (HD, HB), os especiais do ar e o supremo com a cinemática. A cabeça em si é a entidade `lvtBoca` (levi.js); aqui ficam o
// caminho de cada uma (LVT_MODES), o acerto (LVT_SP_HIT) e os outros poderes 3D: cristal, poça e estrela de caudas.
'use strict';

const LVT_NEST = [3, 26], LVT_POOL_T = 150, LVT_POOL_R = 78, LVT_STAR_T = 18, LVT_STAR_R = 196, LVT_TAILS = 5;
const LVT_SALT_X = [150, 250, 350], LVT_SALT_Z = [-150, 128, -112], LVT_SALT_FLY = 15;
const LVT_HANG = 20, LVT_X_LEN = 262, LVT_X_FINAL = 206, LVT_X_OPEN = 18, LVT_X_FINAL_DMG = 102;
// supremo: as cinco mordidas [quadro, dano, cabeça]
const LVT_X_BITES = [[92, 32, LVT_SAL], [108, 32, LVT_ABISMO], [124, 34, LVT_VENENO], [140, 34, LVT_TROVAO], [156, 38, LVT_CORAL]];

Object.assign(LVT_DEF.poses, lvtPoses({
  lvtCallW: { hip: [-10, -80], ln: -6, hd: -4, hF: [6, 18], hB: [-22, 20], fF: [18, 0], fB: [-28, 0], aux: 1 },
  lvtCall: { hip: [6, -82], ln: 8, hd: -14, hF: [58, -30], hB: [-30, 14], fF: [32, 0], fB: [-26, 0], aux: 2 },
  lvtDownW: { hip: [-4, -84], ln: -8, hd: -8, hF: [22, -56], hB: [-20, 18], fF: [20, 0], fB: [-24, 0], aux: 2 },
  lvtDown: { hip: [0, -72], ln: 18, hd: -2, hF: [46, 36], hB: [-26, 14], fF: [28, 0], fB: [-26, 0], aux: 2 },
  lvtSnub: { hip: [-12, -84], ln: -14, hd: -16, hF: [40, -8], hB: [-14, 32], fF: [24, 0], fB: [-24, 0] },
  lvtSpinW: { hip: [0, -72], ln: 10, hd: 6, hF: [18, 30], hB: [-16, 32], fF: [18, 0], fB: [-20, 0], aux: 1 },
  lvtSpin: { hip: [2, -90], ln: -6, hd: -24, hF: [18, -60], hB: [-30, -48], fF: [16, 0], fB: [-14, 0], aux: 1 },
  lvtRideW: { hip: [-16, -72], ln: 18, hd: -4, hF: [26, -20], hB: [8, 10], fF: [16, 0], fB: [-32, 0], aux: 1 },
  lvtRide: { hip: [14, -76], ln: 34, hd: -20, hF: [44, -26], hB: [30, -14], fF: [-26, -18], fB: [-52, -30], aux: 1 },
  lvtStompW: { hip: [0, -88], ln: -12, hd: -8, hF: [44, -36], hB: [-44, -34], fF: [24, -74], fB: [-10, 0], aux: 1 },
  lvtStomp: { hip: [10, -66], ln: 24, hd: -10, hF: [46, 26], hB: [-46, 18], fF: [40, 0], fB: [-26, 0], aux: 1 },
  lvtFeast: { hip: [4, -78], ln: 6, hd: -16, hF: [58, -12], hB: [-40, 4], fF: [34, 0], fB: [-28, 0], aux: 2 },
  lvtNest: { hip: [-6, -72], ln: 10, hd: 10, hF: [22, -2], hB: [16, 6], fF: [16, 0], fB: [-20, 0] },
  lvtNestOpen: { hip: [2, -82], ln: 2, hd: -14, hF: [54, -10], hB: [-34, 8], fF: [28, 0], fB: [-24, 0], aux: 2 },
  lvtHang: { hip: [0, -92], ln: 6, hd: -4, hF: [26, 34], hB: [-14, 38], fF: [12, -14], fB: [-8, -22] },
  lvtTossed: { hip: [0, -92], ln: 38, hd: -20, hF: [56, -14], hB: [-40, 6], fF: [-24, -34], fB: [-46, -44], aux: 1 },
  lvtBirthW: { hip: [0, -92], ln: -10, hd: -16, hF: [36, -46], hB: [-38, -42], fF: [22, -46], fB: [-12, -44], aux: 1 },
  lvtBirth: { hip: [0, -92], ln: 10, hd: 8, hF: [44, -34], hB: [-46, -30], fF: [14, -8], fB: [-14, -10], aux: 1 },
  lvtXWait: { hip: [-6, -84], ln: -4, hd: -12, hF: [34, 8], hB: [-10, 34], fF: [22, 0], fB: [-24, 0] },
}));

// ---------- os caminhos das cabeças ----------
const lvtAhead = (F, dx, y, z) => [F.x + F.face * dx, F.y + y, z];
const LVT_SP_MODES = {
  // SAL, paciente: sobe devagar atrás dela, passa por cima até a frente e cospe um cristal em cada profundidade
  sal(M, F, O, E) {
    const t = E.t, s = lvtSpot(F, E.c);
    E.goal = lvtAlong([[0, s], [9, lvtAhead(F, 30, -262, LVT_SALT_Z[0])], [12, lvtAhead(F, 62, -250, LVT_SALT_Z[0])], [18, lvtAhead(F, 74, -258, LVT_SALT_Z[1])], [24, lvtAhead(F, 70, -246, LVT_SALT_Z[2])], [28, lvtAhead(F, 60, -250, LVT_SALT_Z[2])], [44, s]], t);
    const i = t === 12 ? 0 : t === 18 ? 1 : t === 24 ? 2 : -1;
    E.jaw = t < 8 || t > 27 ? E.jaw * 0.8 : 0.55 + (i >= 0 ? 0.45 : 0);
    if (i >= 0) mxSpawn(M, F, O, 'lvtSal', { i, x: E.x + E.dir * 26, y: E.y + 8, z: E.z, tx: F.x + E.dir * LVT_SALT_X[i], dir: E.dir });
    if (t >= 44) mxKill(M, E, 'fim');
  },
  // ABISMO, vem de trás: afunda no chão pelo fundo do palco, corre por baixo e morde por baixo e por trás do rival
  abismo(M, F, O, E) {
    const t = E.t, s = lvtSpot(F, E.c);
    if (t <= 12) {
      const a = lvtAim(F, F.x + mgClamp(O.x - F.x, -LVT_REACH + 180, LVT_REACH - 180), -60);
      E.tx = a[0];
      if (t === 12) { E.dir = lvtSide(E.tx - F.x, F.face); emit(M, 'lvtWarn', F, { k: E.c, mode: E.mode, px: E.tx, py: 0, n: 18 }); }
      E.goal = lvtAlong([[0, s], [12, [s[0], -30, -176], 'i']], t); E.jaw = 0;
      return;
    }
    const x0 = F.x + F.face * LVT_SPOT[E.c][0], back = E.tx + E.dir * 12;
    E.goal = lvtAlong([[12, [x0, -30, -176]], [18, [mxLerp3([x0, 0, 0], [back, 0, 0], 0.45)[0], 46, -168]], [25, [back, 58, -120]], [30, [E.tx - E.dir * 8, -66, 0], 'i'], [35, [E.tx - E.dir * 14, -118, 0], 'o'], [40, [E.tx - E.dir * 20, -128, -40]], [54, s]], t);
    E.jaw = t < 24 ? 0 : t < 31 ? 1 : Math.max(0.04, E.jaw - 0.4);
    E.on = t >= 30 && t < 34;
    E.vx = E.dir * 2;
    if (t >= 54) mxKill(M, E, 'fim');
  },
  // VENENO, rancorosa: passa rente à câmera, abre o capuz e cospe a poça no chão
  veneno(M, F, O, E) {
    const t = E.t, s = lvtSpot(F, E.c);
    if (t <= 9) { const d = mgClamp((O.x - F.x) * E.dir, 130, 330); E.tx = F.x + E.dir * d; }
    E.goal = lvtAlong([[0, s], [6, lvtAhead(F, -30, -214, 178)], [11, [F.x + E.dir * 84, -206, 186]], [16, [F.x + E.dir * 104, -176, 168], 'i'], [22, [F.x + E.dir * 96, -190, 160]], [38, s]], t);
    E.jaw = t > 8 && t < 22 ? 1 : E.jaw * 0.75;
    if (t === 13) { E.spit = t; emit(M, 'lvtSpit', F, { px: E.x, py: E.y, pz: E.z, tx: E.tx, n: 8 }); }
    if (t === 20) mxSpawn(M, F, O, 'lvtPoca', { x: E.tx });
    if (t >= 38) mxKill(M, E, 'fim');
  },
  // TROVÃO, impaciente: sobe em espiral em volta dela e morde no alto, com o raio na ponta
  trovao(M, F, O, E) {
    const t = E.t;
    E.u = t <= 20 ? lvtTurn(t / 20) : t <= 27 ? 1 : Math.max(0, 1 - (t - 27) / 14);
    E.trail = 1;
    E.N = lvtHelix(F, E.dir, E.u);
    E.jaw = t < 12 ? 0.2 : t < 21 ? 1 : Math.max(0.04, E.jaw - 0.3);
    E.on = t >= 6 && t < 25; E.vx = E.dir * 2;
    E.goal = E.N[E.N.length - 1];
    if (t === 19) emit(M, 'lvtBolt', F, { px: E.goal[0], py: E.goal[1] });
    if (t >= 40) mxKill(M, E, 'fim');
  },
  // CORAL, protetora: vai na frente dela, de cabeça baixa; o golpe é o corpo dela agarrado ao pescoço
  coral(M, F, O, E) {
    const t = E.t, s = lvtSpot(F, E.c);
    E.safe = 1;
    E.goal = lvtAlong([[0, s], [8, lvtAhead(F, -36, -210, 92)], [13, lvtAhead(F, 66, -168, 40), 'i'], [26, lvtAhead(F, 78, -146, 30)], [32, lvtAhead(F, 54, -176, 60)], [46, s]], t);
    E.jaw = t < 13 ? 0.5 : t < 26 ? 0.12 : 0.05;
    if (t >= 46) mxKill(M, E, 'fim');
  },
  // o ninho: cada cabeça acordada fecha de um lado do corpo dela
  ninho(M, F, O, E) {
    const t = E.t, s = lvtSpot(F, E.c), q = LVT_COIL[E.n0 % 3], c = lvtAhead(F, q[0], q[1], q[2]), end = LVT_NEST[1] + 2;
    E.safe = 1; E.jaw = 0.08;
    E.goal = t < end ? lvtAlong([[0, s], [5, c, 'o'], [end, c]], t) : lvtAlong([[end, c], [end + 12, s]], t);
    if (t >= end + 12) mxKill(M, E, 'fim');
  },
  // a carona: segura-a pela nuca, como gata com filhote, e solta
  carona(M, F, O, E) {
    const t = E.t, s = lvtSpot(F, E.c), nape = lvtAhead(F, -26, -206, -14);
    E.safe = 1;
    E.goal = t <= LVT_HANG ? lvtAlong([[0, s], [4, nape, 'o'], [LVT_HANG, nape]], t) : lvtAlong([[LVT_HANG, nape], [LVT_HANG + 5, lvtAhead(F, 60, -230, -10), 'o'], [LVT_HANG + 20, s]], t);
    E.jaw = t < 4 ? 1 : t <= LVT_HANG ? 0.14 : 0.8 * Math.max(0, 1 - (t - LVT_HANG) / 10);
    if (t >= LVT_HANG + 20) mxKill(M, E, 'fim');
  },
};
Object.assign(LVT_MODES, LVT_SP_MODES);
const LVT_COIL = [[58, -120, 26], [-62, -150, 60], [18, -226, 44]];
const lvtTurn = u => (u < 0.2 ? u * u * 2.5 : 0.1 + (u - 0.2) * 1.125);

// a espiral do Trovão: uma volta e meia, da lombar até acima da cabeça, terminando na frente e no plano da luta
function lvtHelixAt(F, d, u) {
  const a = MG_PI + u * 3 * MG_PI, r = 94 * Math.min(1, u * 5) * (1 - 0.35 * u * u);
  return [F.x + F.face * LVT_ROOT_X * (1 - u) + d * mgCos(a) * r, F.y + LVT_ROOT_Y + 14 * mgSin(Math.min(1, u * 2) * MG_PI) - 212 * u * (0.7 + 0.3 * u), mgSin(a) * r];
}
function lvtHelix(F, d, u) {
  const Q = [], root = lvtRoot(F), n = Math.max(3, Math.ceil(u * 44));
  for (let i = n; i > 0; i--) Q.push(lvtHelixAt(F, d, u * i / n));
  return lvtBeads(Q.concat([root]), root);
}

// ---------- o acerto de cada especial ----------
Object.assign(LVT_SP_HIT, {
  abismo: { dmg: 64, stun: 32, bstun: 18, kb: [-70, -640], akb: [-60, -600], h: 'low', stop: 10, big: 1, chip: 6 },
  trovao: { dmg: 72, stun: 40, bstun: 18, kb: [170, -820], akb: [160, -760], stop: 10, big: 1, chip: 6 },
});
const lvtBocaSlice = MXK.lvtBoca.slice;
MXK.lvtBoca.slice = (E, F, M) => {
  const S = lvtBocaSlice(E, F, M);
  // o raio da ponta: só no alto da espiral
  if (E.mode === 'trovao' && E.u > 0.9 && S.length) S.push([E.x, E.y, E.x + E.dir * 46, E.y - 70, 20]);
  return S;
};

// ---------- cristal de sal ----------
mxDefine('lvtSal', {
  life: 40, hits: 1, wall: true,
  hit: { dmg: 24, stun: 26, bstun: 13, kb: [120, 0], akb: [110, -340], stop: 5, h: 'mid', fx: 'lvtSalt', sfx: 'lvtSaltHit', chip: 2 },
  init(M, F, O, E, o) {
    const n = LVT_SALT_FLY;
    Object.assign(E, { x: o.x, y: o.y, z: o.z, tx: o.tx, i: o.i, r: 30, rx: 0.6 * o.i, wz: o.dir * 9, wx: 5 });
    E.from = [o.x, o.y, o.z]; E.vx = o.dir * 60; E.vy = (-88 - o.y) / (n * DT); E.vz = -o.z / (n * DT);
    emit(M, 'lvtWarn', F, { k: LVT_SAL, mode: 'sal', px: o.tx, py: -88, pz: o.z, n });
  },
  step(M, F, O, E) {
    // o x corre na frente e o cristal desce quase a prumo no x do aviso; depois do plano ele segue até o chão
    const u = E.t / LVT_SALT_FLY;
    mxDrift(E);
    if (u <= 1) E.x = E.from[0] + (E.tx - E.from[0]) * (1 - (1 - u) * (1 - u));
    if (E.y > -8) { E.y = -8; mxKill(M, E, 'chao'); }
  },
  active: E => E.z <= MX_SLAB + 6 && E.z >= -MX_SLAB - 6,
  slice: E => mxSliceSphere([E.x, E.y, E.z], E.r),
  onContact(M, F, O, E, r) { if (r === 'hit') lvtEffect(M, F, O, LVT_SAL); },
});
// ---------- poça de veneno ----------
mxDefine('lvtPoca', {
  life: LVT_POOL_T, hits: 2, rehit: 46, limit: 1,
  hit: { dmg: 12, stun: 13, bstun: 9, kb: [30, 0], akb: [20, -200], stop: 3, h: 'mid', fx: 'lvtBite2', sfx: 'lvtSizzle', chip: 1 },
  init(M, F, O, E, o) { E.x = mgClamp(o.x, -lvtLim(), lvtLim()); E.y = 0; E.z = 0; E.r = LVT_POOL_R; },
  step() {},
  active: (E, M) => E.t > 5 && M.fighters[1 - E.slot].y > -14,
  slice: E => [[E.x - E.r + 10, -8, E.x + E.r - 10, -8, 10]],
  onContact(M, F, O, E, r) { if (r === 'hit') lvtEffect(M, F, O, LVT_VENENO); },
});
// ---------- estrela de caudas (Parto) ----------
const lvtTailPts = (E, i) => {
  const a = E.ry + i * MG_TAU / LVT_TAILS, g = Math.min(1, E.t / 4), P = [];
  for (let j = 0; j <= 4; j++) { const u = j / 4, b = a - u * u * 0.5 * (1 - E.t / LVT_STAR_T), r = 34 + (LVT_STAR_R - 34) * u * g; P.push([E.x + mgCos(b) * r, -14 - 18 * u * (1 - g), mgSin(b) * r]); }
  return P;
};
mxDefine('lvtEstrela', {
  life: LVT_STAR_T, hits: 2, rehit: LVT_STAR_T + 1,   // acerta uma vez e as caudas terminam o giro
  hit: { dmg: 24, stun: 24, bstun: 15, kb: [260, -420], akb: [240, -420], stop: 6, h: 'low', fx: 'lvtKick', sfx: 'lvtTailHit', chip: 2 },
  init(M, F, O, E) { E.x = F.x; E.y = 0; E.z = 0; E.ry = F.face > 0 ? 0.5 : MG_PI - 0.5; E.wy = F.face; },
  step(M, F, O, E) { E.x = F.x; const u = E.t / LVT_STAR_T; E.ry += E.wy * (MG_TAU / LVT_TAILS) * 1.15 * (2 * (1 - u)) / LVT_STAR_T; },
  slice(E) { let S = []; for (let i = 0; i < LVT_TAILS; i++) S = S.concat(mxSlicePath(lvtTailPts(E, i), [15, 14, 12, 10, 7])); return S; },
});

// ---------- Colo de Mãe: a resposta ----------
function lvtNestHit(M, D, A, h, p, P) {
  if (!P) A.hitMask |= 1 << h.idx;
  else if (!P.mx) P.dead = true;
  const q = D.lvtQ.length ? lvtOldest(D, -1) : null;
  emit(M, 'lvtNest', D, { k: q ? q.k : -1, px: p[0], py: p[1] });
  M.hitstop = Math.max(M.hitstop, 7);
  if (!q || D.lvtNested) return;
  D.lvtNested = 1; D.lvtCnt.nest++;
  D.inv = Math.max(D.inv, 12);
  lvtMorde(M, D, A, q.k, 'resposta');
}

// ---------- a fome ----------
function lvtFeast(M, F, O) {
  const Q = F.lvtQ.slice(), n = Q.length;
  Q.forEach((q, i) => lvtMorde(M, F, O, q.k, 'fome', i * 9, { last: i === n - 1 }));
  for (const q of Q) lvtSleep(M, F, q.k, 'fome');
  if (n) { F.lvtCnt.feast++; emit(M, 'lvtFeast', F, { n, ks: Q.map(q => q.k), px: F.x, py: F.y - 150 }); }
}
const lvtSpecial = (k, mode, s) => (M, F, O, f) => {
  if (f === 1) lvtMorde(M, F, O, k, mode);
  if (f === s) lvtWake(M, F, k);
};

Object.assign(MOVES.levi, {
  SN: {
    name: 'Sal, a Paciente', special: true, s: 12, a: 24, r: 14,
    desc: 'Acorda a cabeça branca. Ela cospe três cristais, cada um de uma profundidade, que cruzam o plano da luta um depois do outro: perto, no meio e longe. Quem é tocado anda mais devagar por um segundo e meio.',
    anim: [[0, 'ready'], [6, 'lvtCallW', 'o'], [12, { p: 'lvtCall', gh: 0.3 }, 'snap'], [18, { p: 'lvtCall', hF: [56, -22] }, 'snap'], [24, { p: 'lvtCall', hF: [60, -32] }, 'snap'], [34, 'lvtCall'], [50, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], hits: [], ev: [[1, 'lvtCallFx', { k: 0 }]], cancel: ['X'], cw: [26, 40], script: lvtSpecial(LVT_SAL, 'sal', 12),
  },
  SD: {
    name: 'Abismo, a que Vem de Trás', special: true, s: 14, a: 4, r: 20,
    desc: 'A cabeça azul afunda no chão pelo fundo do palco e corre por baixo. A luz da isca marca no chão onde ela vai subir; a mordida vem por baixo e por trás, levanta o rival e o puxa para perto.',
    anim: [[0, 'ready'], [7, 'lvtDownW', 'o'], [14, { p: 'lvtDown', gh: 0.3 }, 'snap'], [27, 'lvtDown'], [31, { p: 'lvtScoop', gh: 0.2 }, 'snap'], [38, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], hits: [], ev: [[1, 'lvtCallFx', { k: 1 }]], cancel: ['X'], cw: [30, 36], script: lvtSpecial(LVT_ABISMO, 'abismo', 14),
  },
  SB: {
    name: 'Veneno, a Rancorosa', special: true, s: 8, a: 4, r: 20,
    desc: 'Tiamara recua e a cabeça verde passa rente à câmera, abre o capuz e cospe uma poça que fica dois segundos e meio no chão. Pisar nela dói duas vezes e envenena; pular por cima resolve.',
    anim: [[0, 'ready'], [4, 'lvtHop', 'o'], [12, { p: 'lvtSnub', gh: 0.3 }, 'o'], [22, 'lvtSnub'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, -560], [9, -160], [12, 0]], hits: [], ev: [[1, 'lvtCallFx', { k: 2 }]], cancel: ['X'], cw: [20, 28], script: lvtSpecial(LVT_VENENO, 'veneno', 8),
  },
  SU: {
    name: 'Trovão, o Impaciente', special: true, s: 8, a: 16, r: 22, inv: [3, 8],
    desc: 'A cabeça amarela sobe em espiral em volta dela, passando pela frente e pelo fundo, e morde lá no alto com um raio na ponta. É a resposta para quem vem pelo ar.',
    anim: [[0, 'ready'], [5, 'lvtSpinW', 'o'], [12, { p: 'lvtSpin', gh: 0.4 }, 'snap'], [20, { p: 'lvtSpin', hd: -30, glow: 0.5 }, 'snap'], [28, 'lvtSpin'], [46, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], hits: [], ev: [[1, 'lvtCallFx', { k: 3 }]], cancel: ['X'], cw: [20, 32], script: lvtSpecial(LVT_TROVAO, 'trovao', 8),
  },
  SF: {
    name: 'Coral, a Protetora', special: true, s: 14, a: 8, r: 26, armor: [6, 21],
    desc: 'Tiamara se agarra ao pescoço da cabeça vermelha e as duas avançam de testa baixa. A cabeçada aguenta um golpe no caminho e, se acerta, deixa nela a casca de coral por um instante.',
    anim: [[0, 'ready'], [8, 'lvtRideW', 'o'], [14, { p: 'lvtRide', gh: 0.9 }, 'snap'], [22, { p: 'lvtRide', gh: 0.7 }], [28, { p: 'lvtBrake', gh: 0.2 }, 'o'], [48, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [10, 0], [13, 980], [22, 760], [25, 160], [30, 0]],
    hits: [{ f: 14, n: 8, box: [10, -186, 146, 150], dmg: 62, stun: 30, bstun: 16, kb: [520, -340], akb: [480, -420], stop: 11, h: 'mid', fx: 'lvtBite4', sfx: 'lvtCrash', big: 1, chip: 6, lvtCoral: 1 }],
    ev: [[1, 'lvtCallFx', { k: 4 }], [13, 'lvtRideFx']], cancel: ['X'], cw: [14, 28], script: lvtSpecial(LVT_CORAL, 'coral', 14),
  },
  HD: {
    name: 'Ninhada Faminta', s: 12, a: 4, r: 26,
    desc: 'Tiamara bate o pé e solta a coleira: todas as cabeças acordadas mordem em sequência, cada uma vinda do seu lado, e voltam a dormir. Sem nenhuma acordada, só sobra a pisada.',
    anim: [[0, 'ready'], [7, 'lvtStompW', 'o'], [12, { p: 'lvtStomp', gh: 0.7, sq: 0.95 }, 'snap'], [17, { p: 'lvtFeast', sq: 1 }, 'snap'], [28, 'lvtFeast'], [42, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 0], [8, 340], [12, 0]],
    hits: [{ f: 12, n: 4, box: [-20, -90, 170, 90], dmg: 40, stun: 34, bstun: 20, kb: [60, 0], akb: [50, -300], stop: 8, h: 'mid', fx: 'lvtKick', sfx: 'lvtStomp', big: 1, chip: 3 }],
    ev: [[12, 'lvtStompFx', { big: 1 }]], cancel: ['X'], cw: [14, 24],
    script(M, F, O, f) { if (f === 12) lvtFeast(M, F, O); },
  },
  HB: {
    name: 'Colo de Mãe', s: 3, a: 24, r: 12,
    desc: 'As cabeças acordadas se fecham em volta dela por 24 quadros e engolem o que vier. Se alguém toca, a mais nova responde na hora com uma mordida forte. Sem ninguém acordado, só protege.',
    anim: [[0, 'ready'], [3, 'lvtNest', 'o'], [15, { p: 'lvtNest', hd: 6 }, 'sine'], [27, 'lvtNest', 'sine'], [31, 'lvtNestOpen', 'snap'], [39, 'ready', 'sine']],
    vel: [[0, 0]], hits: [], ev: [[1, 'lvtNestFx']],
    script(M, F, O, f) {
      if (f !== 1) return;
      F.lvtNested = 0;
      F.lvtQ.forEach((q, i) => { const E = lvtMorde(M, F, O, q.k, 'ninho'); E.n0 = i; });
    },
  },
  JS: {
    name: 'Carona', special: true, air: true, s: 21, a: 20, r: 4, landLag: 10,
    desc: 'No ar, uma cabeça a segura pela nuca como gata com filhote e a arremessa para onde você apontar: frente, trás ou alto. Uma por salto.',
    anim: [[0, 'lvtFall'], [4, 'lvtHang', 'o'], [12, { p: 'lvtHang', ln: 10, fF: [6, -10], fB: [-14, -18] }, 'sine'], [19, { p: 'lvtHang', ln: -14 }, 'o'], [22, { p: 'lvtTossed', gh: 0.8 }, 'snap'], [40, { p: 'lvtTossed', gh: 0.4 }], [45, { p: 'lvtFall', gh: 0 }, 'sine']],
    hits: [{ f: 22, n: 19, box: [-20, -160, 130, 136], dmg: 60, stun: 26, bstun: 16, kb: [380, -240], akb: [340, -380], stop: 8, h: 'high', fx: 'lvtClaw', sfx: 'lvtClaw', big: 1, chip: 5 }],
    ev: [[1, 'lvtGrabFx'], [21, 'lvtTossFx']],
    script(M, F, O, f) {
      const g = statsOf(F).gravity * F.grav * DT;
      if (f === 1) {
        F.lvtHung = 1; F.lvtDir = 0;
        const k = F.lvtQ.length ? F.lvtQ[0].k : LVT_SAL;
        if (!F.lvtQ.length) lvtWake(M, F, k);
        lvtMorde(M, F, O, k, 'carona');
      }
      if (f <= LVT_HANG) { F.vx *= 0.6; F.vy = -g - 40 * (1 - f / LVT_HANG); return; }
      if (f === LVT_HANG + 1) {
        const h = (held(F, IN.RIGHT) ? 1 : 0) - (held(F, IN.LEFT) ? 1 : 0), up = held(F, IN.UP);
        F.lvtDir = h || (up ? 0 : F.face);
        if (h) F.face = h;
        F.vx = F.lvtDir * (up ? 520 : 860); F.vy = (up ? -1080 : -300) - g;
      }
    },
  },
  JSD: {
    name: 'Parto', special: true, air: true, s: 10, a: 22, r: 4, landLag: 17, landEnds: true,
    desc: 'Cai de pé com o peso todo e cinco caudas estouram do vestido, batendo no chão em estrela. Elas giram: cada cauda só acerta quando cruza o plano da luta.',
    anim: [[0, 'lvtFall'], [6, 'lvtBirthW', 'o'], [10, { p: 'lvtBirth', gh: 0.8 }, 'snap'], [32, { p: 'lvtBirth', gh: 0.6 }], [36, { p: 'lvtLand', gh: 0 }]],
    hits: [{ f: 10, n: 22, box: [-52, -80, 104, 104], dmg: 58, stun: 28, bstun: 16, kb: [120, -260], akb: [100, 780], gb: true, stop: 9, h: 'high', fx: 'lvtKick', sfx: 'lvtStomp', big: 1, chip: 5 }],
    ev: [[10, 'lvtFallFx', { big: 1 }]],
    script(M, F, O, f) {
      const g = statsOf(F).gravity * F.grav * DT;
      if (f < 10) { F.vx *= 0.8; F.vy = -g - 150 * (1 - f / 10); } else { F.lvtStar = 1; F.vx = F.face * 70; F.vy = 1520 - g; }
    },
  },
  X: {
    name: 'As Cinco Bocas', super: true, special: true, freeze: 18, s: 20, a: 6, r: 32, inv: [0, 21],
    desc: 'O mar sobe atrás do palco e as cinco cabeças saem dele do tamanho de navios. Cada uma morde de uma direção, com a sua luz; no fim as cinco se fecham juntas em cima do rival.',
    anim: [[0, 'ready'], [8, { p: 'lvtSpinW', glow: 0.5 }, 'o'], [16, { p: 'lvtRakeW', glow: 1 }, 'sine'], [20, { p: 'lvtPush', gh: 1, glow: 1 }, 'snap'], [28, { p: 'lvtPush', glow: 0.5 }], [58, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [17, 0], [18, 780], [25, 200], [28, 0]],
    hits: [{ f: 20, n: 6, box: [0, -176, 210, 168], dmg: LVT_X_OPEN, stun: 40, bstun: 24, kb: [60, -160], stop: 10, h: 'mid', fx: 'lvtWaveHit', sfx: 'lvtPush', chip: 18, g: 60, big: 2, cine: 'lvtBocas' }],
    ev: [[1, 'lvtXCallFx'], [20, 'lvtPushFx', { big: 1 }]],
  },
});

// a cabeçada do Coral acertou: a casca passa para ela
const lvtBaseContact = LVT_DEF.onContact;
LVT_DEF.onContact = (M, A, D, r, h, p, P) => {
  if (!P && r === 'hit' && h.lvtCoral) lvtEffect(M, A, D, LVT_CORAL);
  lvtBaseContact(M, A, D, r, h, p, P);
};

// ---------- a cinemática ----------
LVT_DEF.anims['cine.lvtBocas'] = {
  k: [[0, 'lvtPush'], [12, 'lvtXWait', 'o'], [30, { p: 'lvtOpen', glow: 0.6 }, 'o'], [60, { p: 'lvtOpen', hd: -20, glow: 1 }, 'sine'], [78, 'lvtXWait', 'o'],
    ...LVT_X_BITES.reduce((a, [f], i) => a.concat([[f - 6, i % 2 ? 'lvtDownW' : 'lvtPokeW', 'o'], [f, { p: i % 2 ? 'lvtDown' : 'lvtCall', gh: 0.5 }, 'snap']]), []),
    [174, 'lvtHush', 'o'], [192, { p: 'lvtHush', hd: -10 }, 'sine'], [LVT_X_FINAL, { p: 'lvtCrouch', ln: 10, hF: [30, -4], hB: [26, 4], aux: 0, glow: 1 }, 'snap'], [220, 'lvtXWait', 'o'], [232, 'lvtPet', 'o'], [244, { p: 'lvtPet', hB: [-38, -38] }, 'sine'], [254, 'lvtPet', 'sine'], [LVT_X_LEN, 'ready', 'sine']],
  blend: 2,
};
CINE.lvtBocas = {
  len: LVT_X_LEN, aAnim: 'cine.lvtBocas',
  vAnim: [[0, 'cineHit'], [20, 'airHit'], [50, 'cineHitLoop'], ...LVT_X_BITES.map(([f]) => [f, 'cineHit']), [172, 'cineHitLoop']],
  setup(M, A, D) {
    lvtInit(M, A);
    const f = A.face, lim = lvtLim() - 210, cx = mgClamp((A.x + D.x) / 2, -lim, lim), ax = cx - f * 170, dx = cx + f * 120;
    emit(M, 'lvtXSetup', A, { target: D.slot, cx, side: f, dx });
    const v = [[0, D.x, D.y], [26, dx, -30, 'o'], [64, dx, -96, 'sine'], [86, dx, -84, 'sine']];
    LVT_X_BITES.forEach(([q], i) => v.push([q - 1, dx, -92, 'sine'], [q + 4, dx + f * (i % 2 ? -26 : 22), -118 - 12 * (i % 3), 'o']));
    v.push([176, dx, -110, 'sine'], [LVT_X_FINAL - 1, dx, -128, 'sine']);
    return { a: [[0, A.x, A.y], [10, A.x, A.y], [28, ax, 0, 'o'], [LVT_X_LEN, ax, 0, 'sine']], v };
  },
  events: [
    [14, 'lvtXSea'], [56, 'lvtXRise'],
    ...LVT_X_BITES.map(([q, , k]) => [q - 10, 'lvtXLunge', { k }]),
    ...LVT_X_BITES.map(([q, dmg, k]) => [q, 'dmg', { dmg, fx: 'lvtBite' + k, sfx: 'lvtBiteBig', big: k === LVT_CORAL ? 1 : 0 }]),
    [178, 'lvtXMaw'], [226, 'lvtXCalm'],
  ],
  final: { f: LVT_X_FINAL, hit: { dmg: LVT_X_FINAL_DMG, stun: 44, kb: [640, -620], akb: [640, -640], wb: true, stop: 20, h: 'high', fx: 'lvtXFinal', sfx: 'lvtXFinal', big: 2 } },
  cam: [[0, 'mid', 0.95], [26, 'mid', 0.8], [60, 'mid', 0.72], [160, 'mid', 0.74], [180, 'mid', 0.84], [LVT_X_FINAL, 'mid', 0.86], [222, 'mid', 0.9], [236, 'attacker', 1.12], [LVT_X_LEN, 'attacker', 1.12]],
};
