// Desenho dos Punhos de Lava (motor 4.0). O corpo continua o traço preto e robusto de stickman; o trabalho de arte
// está no que o diferencia: as MANOPLAS de rocha vulcânica rachada (veios de lava que pulsam e acendem ao carregar
// o golpe, chamas com física que saem dos punhos e lambem o ar com o movimento, brasas e fumaça que se soltam, pedras
// em órbita no soco carregado), a couraça de basalto no peito, a ombreira, a máscara de obsidiana com a crista, o
// cinto de couro com a fivela de pedra e a corrente pendurada, e as PLACAS DE ROCHA que cobrem o corpo enquanto a
// armadura de super está ativa. Tudo opaco e com contorno de tinta por baixo do brilho (aparece em palco claro).
'use strict';

const LV_PAL = {
  ink: '#150b08', rock: '#2d231f', rockHi: '#4d3d35', rockLo: '#1c1512', ridge: '#635047',
  lavaLo: '#a8361a', lava: '#ff6f1c', lavaHi: '#ffb347', core: '#fff0b8',
  flameOut: '#7a1a08', flameRed: '#e0401a', flameOr: '#ff9426', flameY: '#ffe17a',
  leather: '#2e1b14', leatherHi: '#4a2c20', iron: '#3b3634', ironHi: '#77695f', obsidian: '#231b1f', obsHi: '#4a3a44',
};
const LV_FLAMES = { F: [[0.05, -0.5, 52], [-0.45, -0.3, 40], [0.5, -0.3, 34], [-0.2, 0.3, 28]], B: [[0, -0.45, 44], [-0.45, -0.15, 32], [0.4, 0.1, 26]] };
const LV_FLAME_N = 6;
const LV_CHIP_MAX = 48;
const LV_ORBIT_N = 5;

function lvFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa: Math.abs(S.face), ux, uy, nx: -uy * f, ny: ux * f };
}
const lvMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// geometria da manopla: o punho é um bloco no referencial do antebraço (u ao longo, n de lado)
function lvFist(S, side) {
  const e = S['e' + side], h = S['h' + side], s = S.R.s, f = Math.sign(S.face) || 1;
  let ux = h[0] - e[0], uy = h[1] - e[1];
  const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  const nx = -uy * f, ny = ux * f, r = 16.5 * s;
  const c = [h[0] + ux * r * 0.18, h[1] + uy * r * 0.18];
  const at = (a, b) => [c[0] + ux * a * r + nx * b * r, c[1] + uy * a * r + ny * b * r];
  return { e, h, ux, uy, nx, ny, L, r, c, s, at };
}

// veio de lava: contorno de tinta, lava e miolo claro; k (0..1) é o calor
function lvVein(ctx, pts, k, s) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = (3 + 1.4 * k) * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = mixHex(LV_PAL.lavaLo, LV_PAL.lava, clamp(k * 1.4, 0, 1)); ctx.lineWidth = (1.4 + 1.5 * k) * s; poly(ctx, pts); ctx.stroke();
  if (k > 0.3) { ctx.strokeStyle = mixHex(LV_PAL.lavaHi, LV_PAL.core, clamp((k - 0.3) * 1.6, 0, 1)); ctx.lineWidth = (0.5 + 0.9 * k) * s; poly(ctx, pts); ctx.stroke(); }
}

// pedra: preenchimento, faceta clara e contorno
function lvRock(ctx, pts, facet, s, lo) {
  ctx.lineJoin = 'round';
  ctx.fillStyle = lo ? LV_PAL.rockLo : LV_PAL.rock; poly(ctx, pts); ctx.closePath(); ctx.fill();
  if (facet) { ctx.fillStyle = lo ? LV_PAL.rock : LV_PAL.rockHi; poly(ctx, facet); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = 2.2 * s; poly(ctx, pts); ctx.closePath(); ctx.stroke();
}

// placa ao longo de um osso (a → b), de u0 a u1, meia largura hw; sc faz a placa nascer
function lvPlate(ctx, a, b, u0, u1, hw, k, s, seed, sc = 1, lo = false) {
  if (sc <= 0.02) return;
  const rr = rng(seed);
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const um = (u0 + u1) / 2, uh = (u1 - u0) / 2 * sc, w = hw * sc;
  const P = (u, v) => { const q = lvMix(a, b, um + u * uh); return [q[0] + nx * v * w, q[1] + ny * v * w]; };
  const pts = [P(-1, -0.7), P(-0.35, -1.05 - rr() * 0.12), P(0.4, -1 - rr() * 0.15), P(1, -0.62), P(1.05, 0.5), P(0.3, 1.05 + rr() * 0.1), P(-0.5, 0.96), P(-1.05, 0.55)];
  lvRock(ctx, pts, [P(-0.85, -0.6), P(-0.3, -0.92), P(0.35, -0.88), P(0.85, -0.5), P(0.1, -0.3)], s, lo);
  // rachadura com galho: cada placa tem a sua (semente fixa, não pisca de um quadro para outro)
  const crack = [-0.82, -0.38, 0.06, 0.5, 0.86].map(u => P(u, (rr() - 0.5) * 0.9));
  lvVein(ctx, crack, k, s);
  lvVein(ctx, [crack[2], P(0.2 + rr() * 0.2, rr() < 0.5 ? -0.85 : 0.85)], k * 0.8, s);
  void ux; void uy;
}

// cor do corpo, igual à de drawFighter (o traço é refeito por cima da manopla de trás)
function lvBodyColor(view, S) {
  const P = S.P, base = BODY_COLORS[view.slot] || '#111', look = view.C.look;
  let col = base;
  if (P[PX.tint] > 0.01) col = mixHex(base, look.tint, clamp(P[PX.tint], 0, 1));
  if (view.flash > 0) col = mixHex(base, '#ffffff', view.flash);
  return col;
}
function lvRestroke(ctx, S, view) {
  const R = S.R, col = lvBodyColor(view, S);
  ctx.save();
  ctx.globalAlpha = S.P[PX.vis];
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  strokeLine(ctx, [S.hip, S.neck], R.tw);
  strokeLine(ctx, [S.hip, S.kF, S.fF], R.lw);
  circle(ctx, S.head[0], S.head[1], R.hr); ctx.fill();
  ctx.restore();
}

// ---------- a manopla ----------
function lvGauntlet(ctx, S, side, X, t) {
  const G0 = lvFist(S, side), s = G0.s, r = G0.r, k = X ? X.heat[side] : 0.3;
  const { e, h, ux, uy, nx, ny, at } = G0;
  const back = side === 'B';
  // calor: halo largo (opaco o bastante para tingir palco claro) e brilho somado só no miolo
  if (k > 0.08) {
    ctx.save();
    const R0 = r * (1.6 + 1.2 * k);
    const g = ctx.createRadialGradient(G0.c[0], G0.c[1], r * 0.4, G0.c[0], G0.c[1], R0);
    g.addColorStop(0, `rgba(255,120,30,${0.34 * k})`); g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g; circle(ctx, G0.c[0], G0.c[1], R0); ctx.fill();
    ctx.restore();
  }
  // bracelete em duas placas encaixadas, do meio do antebraço ao pulso
  const B = (u, v, w) => { const q = lvMix(e, h, u); return [q[0] + nx * v * w, q[1] + ny * v * w]; };
  const w0 = S.R.lw * 0.66, w1 = S.R.lw * 0.86, uw = 1 - (r * 0.55) / Math.max(1, G0.L);
  const plate = (u0, u1, wa, wb) => [B(u0, -1, wa), B((u0 + u1) / 2, -1.12, (wa + wb) / 2), B(u1, -1, wb), B(u1, 1, wb), B((u0 + u1) / 2, 1.08, (wa + wb) / 2), B(u0, 1, wa)];
  const p1 = plate(0.16, 0.6, w0, w0 * 1.08), p2 = plate(0.52, uw, w0 * 1.12, w1);
  lvRock(ctx, p1, [B(0.18, -0.92, w0), B(0.58, -0.95, w0 * 1.08), B(0.58, -0.3, w0), B(0.18, -0.35, w0)], s, back);
  lvVein(ctx, [B(0.2, 0.1, w0), B(0.3, -0.3, w0), B(0.42, -0.12, w0), B(0.56, -0.5, w0)], k * 0.8, s);
  lvVein(ctx, [B(0.3, -0.3, w0), B(0.38, 0.4, w0)], k * 0.65, s);
  lvRock(ctx, p2, [B(0.54, -0.95, w0 * 1.1), B(uw, -0.95, w1), B(uw, -0.25, w1), B(0.54, -0.3, w0)], s, back);
  lvVein(ctx, [B(0.56, 0.5, w1), B(0.64, 0.05, w1), B(0.72, 0.18, w1), B(uw - 0.03, -0.42, w1)], k, s);
  lvVein(ctx, [B(0.64, 0.05, w1), B(0.6, -0.55, w1)], k * 0.75, s);
  // nós dos dedos: saliências atrás do bloco do punho
  ctx.lineWidth = 1.6 * s; ctx.strokeStyle = LV_PAL.ink;
  for (let i = 0; i < 4; i++) {
    const q = at(0.98, -0.62 + i * 0.41);
    ctx.fillStyle = back ? LV_PAL.rock : LV_PAL.ridge;
    circle(ctx, q[0], q[1], r * 0.25); ctx.fill(); ctx.stroke();
  }
  // o punho: bloco de basalto facetado
  const fist = [at(-0.78, -0.86), at(0.52, -0.98), at(1.02, -0.62), at(1.1, 0.3), at(0.82, 0.92), at(-0.38, 0.98), at(-0.92, 0.56), at(-1.02, -0.22)];
  lvRock(ctx, fist, [at(-0.62, -0.78), at(0.5, -0.88), at(0.92, -0.56), at(0.3, -0.34), at(-0.55, -0.4)], s, back);
  // dedão de pedra dobrado por cima
  ctx.fillStyle = back ? LV_PAL.rockLo : LV_PAL.rock;
  poly(ctx, [at(-0.2, 0.62), at(0.55, 0.58), at(0.72, 0.9), at(-0.1, 1.02)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = 1.6 * s; ctx.stroke();
  // rachaduras do punho (acendem com o calor) e lava entre os dedos
  const kk = clamp(k * (0.88 + 0.12 * Math.sin(t * 0.21 + (back ? 2 : 0))), 0, 1);
  lvVein(ctx, [at(-0.66, -0.06), at(-0.24, 0.08), at(0.08, -0.24), at(0.46, -0.06), at(0.86, -0.34)], kk, s);
  lvVein(ctx, [at(-0.24, 0.08), at(-0.06, 0.42), at(0.3, 0.5)], kk * 0.9, s);
  lvVein(ctx, [at(0.08, -0.24), at(0.0, -0.66)], kk * 0.85, s);
  if (kk > 0.45) {
    ctx.strokeStyle = mixHex(LV_PAL.lavaHi, LV_PAL.core, (kk - 0.45) * 1.8); ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { poly(ctx, [at(0.82, -0.42 + i * 0.41), at(1.02, -0.42 + i * 0.41)]); ctx.stroke(); }
  }
  void ux; void uy;
}

// língua de fogo: barriga larga perto do punho, ponta fina que enrola (perfil próprio, não um triângulo)
function lvTongue(ctx, pts, w) {
  const n = pts.length;
  if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const u = i / (n - 1), hw = w * Math.pow(1 - u, 0.85) * (0.72 + 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.4))) / 2;
    L.push([pts[i][0] - dy * hw, pts[i][1] + dx * hw]);
    R.push([pts[i][0] + dy * hw, pts[i][1] - dx * hw]);
  }
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath();
  ctx.fill();
  circle(ctx, pts[0][0], pts[0][1], w * 0.36); ctx.fill();
}
// chama com física: a corda sobe (gravidade negativa) e fica para trás quando o punho anda
function lvFlame(ctx, rope, w, s, k) {
  if (!rope.ready || w < 0.5) return;
  const pts = catmullPts(rope.pts, 3), n = pts.length;
  const part = (u) => pts.slice(0, Math.max(2, Math.round(n * u)));
  ctx.fillStyle = LV_PAL.flameOut; lvTongue(ctx, pts, w + 3.6 * s);
  ctx.fillStyle = LV_PAL.flameRed; lvTongue(ctx, pts, w);
  ctx.fillStyle = LV_PAL.flameOr; lvTongue(ctx, part(0.8), w * 0.7);
  if (k > 0.2) { ctx.fillStyle = LV_PAL.flameY; lvTongue(ctx, part(0.52), w * 0.4); }
}
function lvDrawFlames(ctx, S, X, side) {
  if (!X || !X.flames) return;
  const k = X.heat[side], s = S.R.s;
  X.flames[side].forEach((rope, i) => lvFlame(ctx, rope, (9 + 9 * k) * s * (1 - i * 0.1) * X.flameK[side], s, k));
}

// pedras em órbita (soco carregado e preparo do supremo); front escolhe as da frente do punho
function lvDrawPebbles(ctx, S, X, side, front) {
  if (!X || X.orbK[side] < 0.05) return;
  const sw = X.swarm[side], s = S.R.s, k = X.orbK[side];
  for (const q of sw.items) {
    if ((q.depth >= 0) !== front) continue;
    const r = (4.2 + (q.i % 3)) * s * k * (0.85 + q.depth * 0.2);
    const pts = [];
    for (let j = 0; j < 5; j++) { const a = q.a + j * TAU / 5, rj = r * (0.75 + ((q.i * 7 + j * 3) % 5) * 0.08); pts.push([q.x + Math.cos(a) * rj, q.y + Math.sin(a) * rj]); }
    ctx.fillStyle = LV_PAL.rock; ctx.strokeStyle = LV_PAL.lava; ctx.lineWidth = 2.2 * s;
    poly(ctx, pts); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = 1 * s; ctx.stroke();
  }
}

// brasas soltas: lascas opacas que sobem, giram, esfriam e encolhem
function lvDrawChips(ctx, X, s) {
  if (!X || !X.chips.length) return;
  ctx.lineWidth = 1 * s; ctx.strokeStyle = LV_PAL.ink;
  for (const c of X.chips) {
    const u = c.age / c.life, sz = c.size * (1 - u * 0.7) * s;
    if (sz < 0.4) continue;
    const a = c.rot, ca = Math.cos(a) * sz, sa = Math.sin(a) * sz;
    ctx.fillStyle = u < 0.35 ? LV_PAL.flameY : u < 0.7 ? LV_PAL.lava : LV_PAL.lavaLo;
    poly(ctx, [[c.x + ca, c.y + sa], [c.x - sa * 0.6, c.y + ca * 0.6], [c.x - ca, c.y - sa], [c.x + sa * 0.6, c.y - ca * 0.6]]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

// ---------- tronco, cinto, corrente, ombreira e máscara ----------
function lvChest(ctx, S, X, t) {
  const F = lvFrame(S), s = S.R.s, hip = S.hip, neck = S.neck;
  const p = (u, v) => [lerp(hip[0], neck[0], u) + F.nx * v * s, lerp(hip[1], neck[1], u) + F.ny * v * s];
  const k = 0.45 + 0.25 * Math.sin(t * 0.13) + (X ? X.armorK * 0.3 : 0);
  // abdômen e peitoral em duas placas; a fresta entre elas é lava
  lvRock(ctx, [p(0.12, -11), p(0.13, 11), p(0.42, 13), p(0.46, -12)], [p(0.14, 4), p(0.14, 10), p(0.42, 12), p(0.43, 4)], s);
  lvRock(ctx, [p(0.5, -13), p(0.52, 13), p(0.78, 14), p(0.94, 7), p(0.92, -8), p(0.72, -14)], [p(0.53, 5), p(0.54, 12), p(0.77, 13), p(0.9, 6), p(0.75, 4)], s);
  lvVein(ctx, [p(0.47, -12), p(0.48, -4), p(0.46, 3), p(0.49, 12)], k, s);
  lvVein(ctx, [p(0.56, 3), p(0.66, -2), p(0.74, 4), p(0.86, 1)], k * 0.85, s);
  lvVein(ctx, [p(0.2, -4), p(0.3, 2), p(0.38, -2)], k * 0.7, s);
}

function lvBelt(ctx, S, X, t) {
  const F = lvFrame(S), s = S.R.s, R = S.R, hip = S.hip, w = R.tw * 0.62;
  const cx = hip[0] + F.ux * 6 * s, cy = hip[1] + F.uy * 6 * s;
  const a = [cx - F.nx * w, cy - F.ny * w], b = [cx + F.nx * w, cy + F.ny * w];
  ctx.lineCap = 'butt';
  ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = 12.5 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = LV_PAL.leather; ctx.lineWidth = 9.5 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = LV_PAL.leatherHi; ctx.lineWidth = 1.6 * s;
  poly(ctx, [[a[0] + F.ux * 3 * s, a[1] + F.uy * 3 * s], [b[0] + F.ux * 3 * s, b[1] + F.uy * 3 * s]]); ctx.stroke();
  // fivela: pedra de obsidiana com o miolo em brasa
  const q = [cx + F.nx * w * 0.42, cy + F.ny * w * 0.42], r = 7.5 * s;
  const hex = [];
  for (let i = 0; i < 6; i++) { const ang = i * TAU / 6 + 0.3; hex.push([q[0] + Math.cos(ang) * r, q[1] + Math.sin(ang) * r * 0.86]); }
  ctx.fillStyle = LV_PAL.obsidian; poly(ctx, hex); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = 2 * s; ctx.stroke();
  const kk = 0.6 + 0.3 * Math.sin(t * 0.17) + (X ? X.armorK * 0.3 : 0);
  ctx.fillStyle = mixHex(LV_PAL.lava, LV_PAL.core, clamp(kk - 0.4, 0, 1));
  circle(ctx, q[0], q[1], r * 0.42); ctx.fill(); ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = 1.2 * s; ctx.stroke();
}

// corrente pesada pendurada no cinto: elos alternados (de frente e de lado)
function lvDrawChain(ctx, S, X) {
  if (!X || !X.chain || !X.chain.ready) return;
  const s = S.R.s, pts = catmullPts(X.chain.pts, 3);
  let acc = 0, flip = 0;
  ctx.lineWidth = 1.4 * s;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    acc += d;
    if (acc < 6.5 * s) continue;
    acc = 0; flip ^= 1;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    ctx.fillStyle = flip ? LV_PAL.iron : LV_PAL.ironHi; ctx.strokeStyle = LV_PAL.ink;
    ctx.beginPath(); ctx.ellipse(b[0], b[1], 5.2 * s, flip ? 3.2 * s : 1.6 * s, ang, 0, TAU); ctx.fill(); ctx.stroke();
  }
}

function lvPauldron(ctx, S, X, t) {
  const F = lvFrame(S), s = S.R.s, sh = S.sh, a = 1 + (X ? X.armorK * 0.25 : 0);
  const c = [sh[0] + F.nx * 3 * s + F.ux * 2 * s, sh[1] + F.ny * 3 * s + F.uy * 2 * s];
  const P = (u, v) => [c[0] + F.ux * u * s * a + F.nx * v * s * a, c[1] + F.uy * u * s * a + F.ny * v * s * a];
  lvRock(ctx, [P(-9, -15), P(6, -15), P(15, -6), P(17, 6), P(9, 15), P(-4, 17), P(-10, 8)], [P(-6, -12), P(6, -12), P(13, -4), P(14, 4), P(2, 0)], s);
  // espigão de basalto no alto do ombro
  lvRock(ctx, [P(8, -8), P(25, -12), P(12, 2)], null, s);
  lvVein(ctx, [P(-6, 6), P(2, 1), P(6, 9), P(12, 5)], 0.4 + 0.2 * Math.sin(t * 0.15) + (X ? X.armorK * 0.4 : 0), s);
}

function lvMask(ctx, S, X, t) {
  const F = lvFrame(S), s = S.R.s, hr = S.R.hr, H = S.head, f = F.f, k = Math.max(0.3, F.fa);
  const P = (u, v) => [H[0] + F.ux * u * hr + F.nx * v * hr * k, H[1] + F.uy * u * hr + F.ny * v * hr * k];
  // crista de basalto atrás da cabeça
  for (const [u, v, l] of [[0.75, -0.55, 0.7], [0.92, -0.15, 0.85], [0.8, 0.25, 0.6]]) {
    const base = P(u * 0.85, v), tip = P(u + l * 0.6, v - 0.35 * l);
    const side = [F.nx * 0.18 * hr, F.ny * 0.18 * hr];
    lvRock(ctx, [[base[0] - side[0], base[1] - side[1]], tip, [base[0] + side[0], base[1] + side[1]]], null, s);
  }
  // máscara angulosa de obsidiana, espelhada ao virar
  const mask = [P(0.3, -0.42), P(0.24, 0.86), P(-0.12, 0.98), P(-0.5, 0.66), P(-0.48, -0.32)];
  ctx.fillStyle = LV_PAL.obsidian; poly(ctx, mask); ctx.closePath(); ctx.fill();
  ctx.fillStyle = LV_PAL.obsHi; poly(ctx, [P(0.26, -0.3), P(0.2, 0.72), P(0.05, 0.6), P(0.1, -0.25)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = LV_PAL.ink; ctx.lineWidth = 2 * s; poly(ctx, mask); ctx.closePath(); ctx.stroke();
  // visor em brasa (pisca raro) e a rachadura da bochecha
  const glow = clamp(0.75 + 0.2 * Math.sin(t * 0.11) + (X ? X.armorK * 0.25 : 0), 0, 1) * (Math.sin(t * 0.05 + 2) > 0.985 ? 0.2 : 1);
  lvVein(ctx, [P(0.08, -0.1), P(0.04, 0.42), P(0.0, 0.84)], glow, s);
  lvVein(ctx, [P(-0.2, 0.62), P(-0.34, 0.4), P(-0.44, 0.48)], glow * 0.55, s);
  void f;
}

// placas de rocha. O corpo INTEIRO só vira pedra no supremo de verdade (preparo e cinemática da Erupção, fullK);
// nos golpes pesados com armadura (armorK) sobe só uma crosta no peito e no braço da frente, para não transformar a
// lava num golem várias vezes por luta e ainda assim avisar que o golpe não será interrompido.
function lvArmorBack(ctx, S, X) {
  const a = X ? Ease.back(clamp(X.fullK, 0, 1)) : 0;
  if (a <= 0.02) return;
  const s = S.R.s, lw = S.R.lw, k = 0.75 + X.armorFlash * 0.25;
  lvPlate(ctx, S.sh, S.eB, 0.15, 0.85, lw * 0.72, k, s, 31, a, true);
  lvPlate(ctx, S.hip, S.kB, 0.18, 0.88, lw * 0.78, k, s, 37, a, true);
  lvPlate(ctx, S.kB, S.fB, 0.12, 0.7, lw * 0.66, k, s, 41, a, true);
}
function lvArmorFront(ctx, S, X) {
  if (!X) return;
  const a = Ease.back(clamp(X.fullK, 0, 1)), c = Ease.back(clamp(Math.max(X.fullK, X.armorK * 0.85), 0, 1));
  const s = S.R.s, lw = S.R.lw, k = 0.75 + X.armorFlash * 0.25;
  if (a > 0.02) {
    lvPlate(ctx, S.hip, S.kF, 0.18, 0.88, lw * 0.8, k, s, 43, a);
    lvPlate(ctx, S.kF, S.fF, 0.12, 0.7, lw * 0.68, k, s, 47, a);
  }
  if (c > 0.02) lvPlate(ctx, S.hip, S.neck, 0.08, 0.5, S.R.tw * 0.66, k, s, 53, c);
}
function lvArmorArm(ctx, S, X) {
  const a = X ? Ease.back(clamp(Math.max(X.fullK, X.armorK * 0.8), 0, 1)) : 0;
  if (a <= 0.02) return;
  lvPlate(ctx, S.sh, S.eF, 0.15, 0.85, S.R.lw * 0.76, 0.75 + X.armorFlash * 0.25, S.R.s, 59, a);
}

// ---------- aparelho: chamas, brasas, órbita, corrente e o estado da armadura ----------
function lvAttach(view) {
  const flames = {}, swarm = {};
  for (const side of ['F', 'B']) {
    flames[side] = LV_FLAMES[side].map(([, , len]) => new PhysRope(LV_FLAME_N, len, { grav: -1600, damp: 0.8, floor: 0 }));
    swarm[side] = new OrbitSwarm(LV_ORBIT_N, { radius: 30, flat: 0.55, speed: 6.5, hz: 4.5, zeta: 0.5 });
  }
  const chain = new PhysRope(10, 64, { grav: 1700, damp: 0.95, floor: -1 });
  const rnd = rng(view.slot * 97 + 13);
  const X = {
    flames, swarm, chain, chips: [], heat: { F: 0.3, B: 0.3 }, flameK: { F: 1, B: 1 }, orbK: { F: 0, B: 0 },
    armorK: 0, fullK: 0, armorFlash: 0, lastFlash: 0, time: 0, prevH: { F: null, B: null }, smokeT: 0,
    step(F, T, S, live) {
      // a armadura agora são placas de rocha (draw-lava): o contorno genérico sai
      view.outline = null;
      if (live) X.time += DT;
      const t = X.time, s = S.R.s, P = S.P;
      const charging = F.st === 'attack' && F.chargeT > 0;
      const superPrep = F.st === 'attack' && F.mv === 'X' && F.mf < 46;
      // armadura: as placas nascem rápido e assentam; golpe absorvido acende as frestas
      const armor = F.armorT ? 1 : 0;
      X.armorK = armor ? Math.min(1, X.armorK + 0.22) : Math.max(0, X.armorK - 0.07);
      // o corpo todo de pedra: só no supremo (preparo do golpe e a cinemática da Erupção)
      const full = (F.st === 'attack' && F.mv === 'X') || F.anim === 'cine.eruption' ? 1 : 0;
      X.fullK = full ? Math.min(1, X.fullK + 0.12) : Math.max(0, X.fullK - 0.05);
      const fl = view.flash || 0;
      if ((armor || full) && fl > X.lastFlash + 0.3) { X.armorFlash = 1; lvBurst(X, S.hip[0], lerp(S.hip[1], S.neck[1], 0.5), 8, rnd, 1.2); }
      X.lastFlash = fl;
      if (live) X.armorFlash = Math.max(0, X.armorFlash - 0.06);
      for (const side of ['F', 'B']) {
        const G0 = lvFist(S, side), rel = [S['h' + side][0] - S.hip[0], S['h' + side][1] - S.hip[1]];
        const prev = X.prevH[side];
        const spd = prev && live ? Math.hypot(rel[0] - prev[0], rel[1] - prev[1]) * 60 : 0;
        X.prevH[side] = rel;
        // calor: a pose (glow), a velocidade do soco, a carga e a armadura
        const base = clamp(P[PX.glow] || 0, 0, 1) * (side === 'F' ? 1 : 0.8);
        let target = clamp(0.22 + base * 0.7 + clamp((spd - 400) / 1600, 0, 0.5) + Math.max(X.armorK * 0.15, X.fullK * 0.3), 0, 1);
        if (charging || superPrep) target = 1;
        if (live) X.heat[side] = approach(X.heat[side], target, target > X.heat[side] ? 0.25 : 0.05);
        const k = X.heat[side];
        X.flameK[side] = approach(X.flameK[side], 1, 0.1);
        // chamas: presas em volta do punho; o comprimento respira com o calor
        flames[side].forEach((rope, i) => {
          const [a, b, len] = LV_FLAMES[side][i];
          const anchor = G0.at(a, b);
          const L = len * s * (0.5 + 0.75 * k) * (1 + 0.22 * Math.sin(t * (9 + i * 2.3) + i * 1.7));
          rope.seg = L / (LV_FLAME_N - 1);
          rope.step(anchor, null, live);
          if (live) {
            const tip = rope.pts[LV_FLAME_N - 1];
            rope.kick(tip[0], tip[1], Math.sin(t * (7 + i) + i * 2) * 260, -120, 70 * s);
          }
        });
        // pedras em órbita no soco carregado
        X.orbK[side] = approach(X.orbK[side], (charging && side === 'B') || (superPrep) ? 1 : 0, 0.08);
        swarm[side].step(G0.c[0], G0.c[1], t, live);
        // brasas e fumaça soltando das rachaduras
        if (live && rnd() < 0.03 + k * 0.2) lvChip(X, G0.at((rnd() - 0.5) * 1.4, (rnd() - 0.5) * 1.4), rnd, k);
        if (live && k > 0.55 && typeof Particles !== 'undefined' && typeof PT !== 'undefined' && rnd() < 0.06 + (charging ? 0.2 : 0)) {
          Particles.spawn(PT.SMOKE, G0.c[0], G0.c[1] - G0.r * 0.6, (rnd() - 0.5) * 40, -70 - rnd() * 60, { life: 0.9 + rnd() * 0.5, size: (9 + rnd() * 8) * s, grow: 1.8, drag: 1.2, alpha: 0.22, rgb: [62, 50, 46] });
        }
      }
      // brasas: sobem devagar, derivam e esfriam
      if (live) {
        for (const c of X.chips) { c.age += DT; c.vy -= 60 * DT; c.vx *= 0.97; c.vy *= 0.985; c.x += c.vx * DT; c.y += c.vy * DT; c.rot += c.spin * DT; }
        X.chips = X.chips.filter(c => c.age < c.life);
      }
      // corrente do cinto: presa atrás e na frente da cintura, pende e balança
      const Fr = lvFrame(S), w = S.R.tw * 0.6, cx = S.hip[0] + Fr.ux * 4 * s, cy = S.hip[1] + Fr.uy * 4 * s;
      chain.step([cx - Fr.nx * w, cy - Fr.ny * w], [cx + Fr.nx * w * 0.3, cy + Fr.ny * w * 0.3], live);
    },
    hit(e, dmg) {
      for (const side of ['F', 'B']) for (const r of flames[side]) r.kick(e.px, e.py, (e.dir || 1) * dmg * 10, -dmg * 4, 160);
      chain.kick(e.px, e.py, (e.dir || 1) * dmg * 14, -dmg * 6, 200);
      lvBurst(X, e.px, e.py, 4 + Math.round(dmg / 20), rnd, 1);
    },
    // o próprio soco acertou: as chamas estouram para a frente e soltam brasas
    recoil(e) {
      const side = 'F';
      X.heat[side] = 1; X.heat.B = Math.max(X.heat.B, 0.8);
      for (const r of flames.F) r.kick(e.px, e.py, (e.dir || 1) * 700, -300, 200);
      lvBurst(X, e.px, e.py, 6, rnd, 1.2);
    },
  };
  return X;
}
function lvChip(X, p, rnd, k) {
  if (X.chips.length >= LV_CHIP_MAX) X.chips.shift();
  X.chips.push({ x: p[0], y: p[1], vx: (rnd() - 0.5) * 90, vy: -60 - rnd() * 120 * (0.5 + k), life: 0.45 + rnd() * 0.5, age: 0, size: 2 + rnd() * 2.6, rot: rnd() * TAU, spin: (rnd() - 0.5) * 14 });
}
function lvBurst(X, x, y, n, rnd, sp) {
  for (let i = 0; i < n; i++) {
    if (X.chips.length >= LV_CHIP_MAX) X.chips.shift();
    const a = rnd() * TAU, v = (90 + rnd() * 200) * sp;
    X.chips.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.4 + rnd() * 0.45, age: 0, size: 2.4 + rnd() * 2.8, rot: rnd() * TAU, spin: (rnd() - 0.5) * 20 });
  }
}

// a manopla genérica de draw.js fica de fora: este lutador desenha a dele (rig.weaponCfg.lvOwn)
const lvBaseGauntlet = drawGauntlet;
drawGauntlet = function (ctx, e, h, R, glow, t, back) {
  if (R && R.weaponCfg && R.weaponCfg.lvOwn) return;
  lvBaseGauntlet(ctx, e, h, R, glow, t, back);
};

Object.assign(CHAR_DEFS.lava.look, {
  attach: lvAttach,
  drawBody(ctx, S, view) {
    const X = view.extra, t = view.t;
    if (S.P[PX.vis] < 0.01) return;
    // camada de trás: placas do braço e da perna de trás, chamas e a manopla de trás, por baixo do tronco
    lvArmorBack(ctx, S, X);
    lvDrawPebbles(ctx, S, X, 'B', false);
    lvDrawFlames(ctx, S, X, 'B');
    lvGauntlet(ctx, S, 'B', X, t);
    lvDrawPebbles(ctx, S, X, 'B', true);
    lvRestroke(ctx, S, view);
    lvArmorFront(ctx, S, X);
    lvChest(ctx, S, X, t);
    lvBelt(ctx, S, X, t);
    lvDrawChain(ctx, S, X);
    lvMask(ctx, S, X, t);
  },
  drawFront(ctx, S, view) {
    const X = view.extra, t = view.t;
    if (S.P[PX.vis] < 0.01) return;
    lvArmorArm(ctx, S, X);
    lvPauldron(ctx, S, X, t);
    lvDrawPebbles(ctx, S, X, 'F', false);
    lvDrawFlames(ctx, S, X, 'F');
    lvGauntlet(ctx, S, 'F', X, t + 30);
    lvDrawPebbles(ctx, S, X, 'F', true);
    lvDrawChips(ctx, X, S.R.s);
  },
});
