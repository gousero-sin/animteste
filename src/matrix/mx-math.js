// 3DMatrix (motor de habilidades): matemática 3D determinística da simulação. Matrizes de rotação 3×3 em listas planas
// de 9 números (linha a linha), pontos [x, y, z] e as FATIAS: o que uma forma 3D ocupa no plano da luta.
//
// Eixos da simulação: x igual ao dos lutadores, y para BAIXO (chão em 0, no ar negativo, como todo o jogo) e z em
// profundidade: z > 0 vem para perto da câmera, z < 0 vai para o fundo. Os lutadores vivem em z = 0.
// Um poder só acerta onde cruza o plano: |z| ≤ espessura (MX_SLAB por padrão). Atrás ou na frente disso ele passa.
//
// Seno, cosseno e raiz vêm do MoveGo (mg-math.js): Safari, Chrome e Node dão o mesmo resultado bit a bit.
'use strict';

const MX_SLAB = 26;          // meia espessura do plano da luta: a profundidade do corpo de um lutador
const MX_RING_N = 28;        // pedaços de um anel ao fatiar
const MX_ID = Object.freeze([1, 0, 0, 0, 1, 0, 0, 0, 1]);

// ---------- matrizes ----------
function mxRotX(a) { const s = mgSin(a), c = mgCos(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function mxRotY(a) { const s = mgSin(a), c = mgCos(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function mxRotZ(a) { const s = mgSin(a), c = mgCos(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function mxMul(A, B) {
  const R = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return R;
}
// Euler na ordem Z·Y·X (gira em x, depois em y, depois em z); a vista usa a mesma ordem
function mxEuler(rx, ry, rz) { return mxMul(mxRotZ(rz || 0), mxMul(mxRotY(ry || 0), mxRotX(rx || 0))); }
// ponto local → mundo: centro c, rotação R, escala k
function mxAt(c, R, p, k = 1) {
  const x = p[0] * k, y = p[1] * k, z = p[2] * k;
  return [c[0] + R[0] * x + R[1] * y + R[2] * z, c[1] + R[3] * x + R[4] * y + R[5] * z, c[2] + R[6] * x + R[7] * y + R[8] * z];
}

// ---------- vetores ----------
const mxLerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mxDist3 = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return MG_SQRT(x * x + y * y + z * z); };

// ---------- curvas ----------
// ponto de uma Catmull-Rom que passa por todos os pontos de P (u de 0 a 1); serve de pescoço, corrente, rastro
function mxSpline(P, u) {
  const n = P.length - 1;
  if (n < 1) return P[0].slice();
  const t = mgClamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i, f2 = f * f, f3 = f2 * f;
  const a = P[i > 0 ? i - 1 : 0], b = P[i], c = P[i + 1], d = P[i + 2 <= n ? i + 2 : n];
  const out = [0, 0, 0];
  for (let k = 0; k < 3; k++) out[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f3);
  return out;
}
function mxSplinePts(P, n) { const out = []; for (let i = 0; i <= n; i++) out.push(mxSpline(P, i / n)); return out; }
// n + 1 pontos de um anel (ou de um arco dele, de a0 a a1) de raio r no plano XY local, girado por R em volta de c
function mxRingPts(c, R, r, n = MX_RING_N, a0 = 0, a1 = MG_TAU) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push(mxAt(c, R, [r * mgCos(a), r * mgSin(a), 0])); }
  return out;
}
// cadeia que persegue um alvo sem esticar (FABRIK): pontos novos, raiz presa em P[0], elos de comprimento len
function mxReach(P, target, len, iters = 6) {
  const Q = P.map(p => p.slice()), n = Q.length - 1, root = P[0];
  const pull = (a, b) => { // põe b a `len` de a, na direção em que estava
    const d = mxDist3(a, b);
    return d < 1e-6 ? [a[0], a[1] - len, a[2]] : mxLerp3(a, b, len / d);
  };
  for (let k = 0; k < iters; k++) {
    Q[n] = target.slice();
    for (let i = n - 1; i >= 0; i--) Q[i] = pull(Q[i + 1], Q[i]);
    Q[0] = root.slice();
    for (let i = 1; i <= n; i++) Q[i] = pull(Q[i - 1], Q[i]);
  }
  return Q;
}

// ---------- fatias (o que a forma ocupa no plano da luta) ----------
// Cada fatia é uma lista de cápsulas 2D [x0, y0, x1, y1, raio]. Vazia = a forma não toca o plano agora.
// linha grossa por pontos 3D; r = raio (número ou lista por ponto); slab = meia espessura do plano
function mxSlicePath(pts, r, slab = MX_SLAB) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    let t0 = 0, t1 = 1;
    const dz = b[2] - a[2];
    if (dz > -1e-9 && dz < 1e-9) { if (a[2] > slab || a[2] < -slab) continue; }
    else {
      const u = (-slab - a[2]) / dz, v = (slab - a[2]) / dz;
      t0 = Math.max(0, Math.min(u, v)); t1 = Math.min(1, Math.max(u, v));
      if (t0 >= t1) continue;
    }
    const ra = typeof r === 'number' ? r : r[i], rb = typeof r === 'number' ? r : r[i + 1];
    out.push([a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, ra + (rb - ra) * (t0 + t1) / 2]);
  }
  return out;
}
// anel (aro de raio R0 e grossura r) girado por R em volta de c
function mxSliceRing(c, R, R0, r, slab = MX_SLAB, a0, a1) { return mxSlicePath(mxRingPts(c, R, R0, MX_RING_N, a0, a1), r, slab); }
// bola: a fatia é um disco, menor quanto mais longe do plano
function mxSliceSphere(c, r, slab = MX_SLAB) {
  const z = Math.max(0, (c[2] < 0 ? -c[2] : c[2]) - slab);
  return z >= r ? [] : [[c[0], c[1], c[0], c[1], MG_SQRT(r * r - z * z)]];
}

// ponto de contato de uma cápsula com uma caixa [x, y, w, h], ou null. Busca ternária no eixo da cápsula: a distância
// de um ponto à caixa é convexa, então o mínimo é único
function mxCapsuleBox(q, b) {
  const x1 = b[0] + b[2], y1 = b[1] + b[3];
  const d2 = t => {
    const x = q[0] + (q[2] - q[0]) * t, y = q[1] + (q[3] - q[1]) * t;
    const dx = x < b[0] ? b[0] - x : x > x1 ? x - x1 : 0, dy = y < b[1] ? b[1] - y : y > y1 ? y - y1 : 0;
    return dx * dx + dy * dy;
  };
  let lo = 0, hi = 1;
  for (let i = 0; i < 18; i++) { const m = (hi - lo) / 3; if (d2(lo + m) <= d2(hi - m)) hi -= m; else lo += m; }
  let t = (lo + hi) / 2;
  if (d2(0) <= d2(t)) t = 0; else if (d2(1) < d2(t)) t = 1;
  if (d2(t) >= q[4] * q[4]) return null;
  return [mgClamp(q[0] + (q[2] - q[0]) * t, b[0], x1), mgClamp(q[1] + (q[3] - q[1]) * t, b[1], y1)];
}
// primeiro contato de uma fatia com uma lista de caixas (hurtboxes), ou null
function mxSliceHit(slice, boxes) {
  for (const b of boxes) for (const q of slice) { const p = mxCapsuleBox(q, b); if (p) return p; }
  return null;
}
// quanto falta para (x, y) encostar na fatia: a distância do ponto ao eixo da cápsula mais próxima (menos o raio)
function mxSliceDist(slice, x, y) {
  let best = Infinity;
  for (const q of slice) {
    const dx = q[2] - q[0], dy = q[3] - q[1], L = dx * dx + dy * dy;
    const t = L > 0 ? mgClamp(((x - q[0]) * dx + (y - q[1]) * dy) / L, 0, 1) : 0;
    best = Math.min(best, mgHypot(x - q[0] - dx * t, y - q[1] - dy * t) - q[4]);
  }
  return best;
}
