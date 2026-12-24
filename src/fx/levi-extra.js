// Tiamara: A HIDRA em 3D. Cinco cabeças ESCULPIDAS uma a uma (nada de molde repetido em cinco cores), cada uma com crânio,
// mandíbula que abre, dentes, olhos e crista próprios, e o pescoço em tubo vivo, com barriga clara, dorso escuro e espinhos:
//   Sal      garça de sal: focinho comprido e fino, coroa e barba de cristais, olho pesado de quem espera
//   Abismo   peixe das profundezas: mandíbula maior que o crânio, dentes de agulha, a isca acesa na ponta de uma haste
//   Veneno   naja: capuz que abre, duas presas compridas, língua em forquilha, olho em fenda
//   Trovão   moreia: testa alta e estreita, boca rasgada, olho redondo e arregalado, barbas que soltam faísca
//   Coral    dragão: focinho largo, sobrancelha de placa, chifres em galho de coral, barba de recife
// Eixo local da cabeça: +x frente, +y cima, ±z lados. Quem diz onde cada uma está é a LvtHydra (draw-levi-extra.js); a
// mesma fábrica serve ao corpo (`mxBody`), às cabeças emprestadas ao Roux (`mxActor`) e às gigantes do supremo.
'use strict';

const LVT_HEADS = [
  { name: 'Sal', main: '#E9EDE6', dark: '#9FC3D6', belly: '#FFFFFF', hot: '#BFE9FF', rgb: '191,233,255', ink: '#182630', eye: { white: '#f7fbff', iris: '#5FB2DE', skin: '#C4D6DC' } },
  { name: 'Abismo', main: '#1D3868', dark: '#101E40', belly: '#4A73A8', hot: '#4FF0F0', rgb: '79,240,240', ink: '#05070f', eye: { white: '#A8FBFF', iris: '#22C7E0', skin: '#16294F' } },
  { name: 'Veneno', main: '#4F9A3A', dark: '#2C5E2A', belly: '#D8E07A', hot: '#B45CFF', rgb: '170,92,240', ink: '#0d1a0c', eye: { white: '#F4E04A', iris: '#8B2FC9', skin: '#3B7A2E' } },
  { name: 'Trovão', main: '#EDBE33', dark: '#2A2320', belly: '#FFF0A8', hot: '#FFF27A', rgb: '255,240,120', ink: '#17110a', eye: { white: '#FFFDF0', iris: '#D8451E', skin: '#A87A16' } },
  { name: 'Coral', main: '#E4573D', dark: '#9C2F2A', belly: '#FBE3BE', hot: '#FFB08E', rgb: '255,150,110', ink: '#220a0c', eye: { white: '#FFF6DC', iris: '#E09A1C', skin: '#B53F30' } },
];

// o kit do motor só entende cor em número; aqui elas são texto, como no resto do desenho. Mesmas peças, cores traduzidas.
let LVT_KIT = null;
const lvtNum = c => (typeof c === 'string' ? parseInt(c.slice(1), 16) : c);
function lvtKit(K) {
  if (LVT_KIT && LVT_KIT.base === K) return LVT_KIT;
  const tint = (o, ...keys) => { const q = Object.assign({}, o); for (const k of keys) if (q[k] !== undefined) q[k] = lvtNum(q[k]); return q; };
  LVT_KIT = Object.assign(Object.create(K), {
    base: K,
    solid: (g, c, o = {}) => K.solid(g, lvtNum(c), tint(o, 'inkColor', 'emissive')),
    flat: (c, o) => K.flat(lvtNum(c), o), toon: (c, o = {}) => K.toon(lvtNum(c), tint(o, 'emissive')), inkMat: (c, w) => K.inkMat(lvtNum(c), w),
    glow: (c, r, o) => K.glow(lvtNum(c), r, o), tube: (n, c, o = {}) => K.tube(n, lvtNum(c), tint(o, 'inkColor', 'emissive')),
    ribbon: (n, c, o = {}) => K.ribbon(n, lvtNum(c), tint(o, 'core')), eyes: (l, o = {}) => K.eyes(l, tint(o, 'white', 'iris', 'skin', 'pupil')),
    many: (g, c, list, o = {}) => K.many(g, lvtNum(c), list.map(e => tint(e, 'color')), tint(o, 'inkColor')),
  });
  return LVT_KIT;
}
// a tinta tem espessura de mundo: cabeça pequena pede traço fino, gigante pede traço grosso
function lvtHulls(K, obj, color) { const L = []; obj.traverse(q => { if (q.isMesh && q.material && q.material.uniforms && q.material.uniforms.thick) L.push(q); }); return { L, color, w: 0, set(w) { if (this.w === w) return; this.w = w; const m = K.inkMat(color, w); for (const q of L) q.material = m; } }; }

// ---------- argila: formas fundidas numa malha só, com a cor em cada vértice ----------
const lvtRgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const lvtMixRgb = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
class LvtClay {
  constructor() { this.pos = []; this.nrm = []; this.col = []; }

  // malha por anéis: rings[i][j] = [x, y, z]; paint(i, j, p) → [r, g, b]
  skin(rings, paint, o = {}) {
    const n = rings.length, m = rings[0].length, N = rings.map(r => r.map(() => [0, 0, 0])), faces = [];
    const mid = r => r.reduce((a, p) => [a[0] + p[0] / m, a[1] + p[1] / m, a[2] + p[2] / m], [0, 0, 0]);
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < m; j++) { const k = (j + 1) % m; faces.push([[i, j], [i + 1, j], [i, k]], [[i, k], [i + 1, j], [i + 1, k]]); }
    const at = q => rings[q[0]][q[1]];
    const face = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
    // o lado de fora: aponta para longe do miolo do anel
    const c0 = mid(rings[0]), c1 = mid(rings[1]), f0 = face(at(faces[0][0]), at(faces[0][1]), at(faces[0][2])), p0 = at(faces[0][0]);
    const flip = f0[0] * (p0[0] - (c0[0] + c1[0]) / 2) + f0[1] * (p0[1] - (c0[1] + c1[1]) / 2) + f0[2] * (p0[2] - (c0[2] + c1[2]) / 2) < 0;
    const tri = faces.map(f => (flip ? [f[0], f[2], f[1]] : f));
    for (const f of tri) { const v = face(at(f[0]), at(f[1]), at(f[2])); for (const q of f) { const t = N[q[0]][q[1]]; t[0] += v[0]; t[1] += v[1]; t[2] += v[2]; } }
    const put = (p, v, c) => { const d = Math.hypot(v[0], v[1], v[2]) || 1; this.pos.push(p[0], p[1], p[2]); this.nrm.push(v[0] / d, v[1] / d, v[2] / d); this.col.push(c[0], c[1], c[2]); };
    for (const f of tri) {
      const v = o.flat ? face(at(f[0]), at(f[1]), at(f[2])) : null;
      for (const q of f) put(at(q), v || N[q[0]][q[1]], paint(q[0], q[1], at(q)));
    }
    // tampas
    for (const [i, s] of [[0, -1], [n - 1, 1]]) {
      const c = mid(rings[i]), o2 = mid(rings[i === 0 ? 1 : n - 2]), d = [(c[0] - o2[0]), (c[1] - o2[1]), (c[2] - o2[2])];
      for (let j = 0; j < m; j++) {
        const a = rings[i][j], b = rings[i][(j + 1) % m], v = face(c, a, b), ok = v[0] * d[0] + v[1] * d[1] + v[2] * d[2] > 0;
        for (const p of ok ? [c, a, b] : [c, b, a]) put(p, d, paint(i, j, p));
      }
      void s;
    }
    return this;
  }

  // corpo por seções ao longo de x: [x, centro y, meia largura, altura em cima, altura embaixo, quadratura]
  loft(S, seg, paint, o) {
    const sp = (v, e) => (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e);
    return this.skin(S.map(([x, cy, w, up, dn, e = 0.86]) => Array.from({ length: seg }, (_, j) => {
      const a = j / seg * TAU, s = Math.sin(a), c = Math.cos(a);
      return [x, cy + sp(s, e) * (s > 0 ? up : dn), sp(c, e) * w];
    })), (i, j, p) => paint(i / (S.length - 1), Math.sin(j / seg * TAU), p, j), o);
  }

  // chifre, dente, galho, barba: tubo por pontos com raios; ponta fina com raio pequeno
  horn(P, R, col, seg = 6, o = {}) {
    let u = [0, 0, 1];
    const rings = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = Math.hypot(...t) || 1;
      t[0] /= d; t[1] /= d; t[2] /= d;
      let k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      let L = Math.hypot(...u); if (L < 0.05) { k = t[0]; u = [1 - t[0] * k, -t[1] * k, -t[2] * k]; L = Math.hypot(...u) || 1; } u = u.map(q => q / L);
      const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], r = Array.isArray(R) ? R[i] : R * (1 - i / (P.length - 1)) + 0.3;
      return Array.from({ length: seg }, (_, j) => { const w = j / seg * TAU, c = Math.cos(w) * r, s = Math.sin(w) * r * (o.thin || 1); return [p[0] + u[0] * c + v[0] * s, p[1] + u[1] * c + v[1] * s, p[2] + u[2] * c + v[2] * s]; });
    });
    const A = typeof col === 'string' ? lvtRgb(col) : col, B = o.tip ? lvtRgb(o.tip) : A;
    return this.skin(rings, i => lvtMixRgb(A, B, i / (P.length - 1)), o);
  }

  // o mesmo dos dois lados
  pair(P, R, col, seg, o) { this.horn(P, R, col, seg, o); return this.horn(P.map(p => [p[0], p[1], -p[2]]), R, col, seg, o); }

  // cristal: prisma de seis lados com ponta, facetado
  shard(p, d, len, r, col, tip) {
    const L = Math.hypot(...d) || 1, at = u => [p[0] + d[0] / L * len * u, p[1] + d[1] / L * len * u, p[2] + d[2] / L * len * u];
    return this.horn([at(0), at(0.62), at(1)], [r * 0.8, r, 0.3], col, 6, { flat: true, tip });
  }

  geo(T) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.nrm), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.col), 3));
    return g;
  }
}

// ---------- as cinco caras ----------
// cada uma devolve { up: LvtClay, jaw: LvtClay, pivot, eyes: [x, y, z, raio, giro], open (rad), extra(K, g, st) }
const lvtSkinOf = H => { const m = lvtRgb(H.main), d = lvtRgb(H.dark), b = lvtRgb(H.belly); return { m, d, b, in: lvtRgb('#7E1F33') }; };
function lvtTeeth(C, list, col) { for (const [x, y, z, len, r, lean] of list) C.pair([[x, y, z], [x + (lean || 0) * 0.5, y - len * 0.6, z * 0.98], [x + (lean || 0), y - len, z * 0.94]], [r, r * 0.62, 0.25], col, 5); }

function lvtFaceSal(H) {
  const { m, d, b, in: mouth } = lvtSkinOf(H), up = new LvtClay(), jaw = new LvtClay();
  const paint = (u, s, p) => (s < -0.75 && p[0] > 6 ? mouth : s > 0.82 ? lvtMixRgb(m, d, 0.75) : s > 0.35 ? lvtMixRgb(m, d, 0.22) : m);
  up.loft([[-34, 0, 14, 14, 14], [-20, 4, 19, 17, 13], [-6, 6, 20, 17, 11], [6, 4, 17, 13, 8], [20, 0, 11, 8, 6], [42, -2, 8, 6, 4.5], [62, -4, 7, 5.5, 4], [72, -7, 4.5, 3.6, 3], [77, -9, 1.6, 1.4, 1.4]], 16, paint);
  // narinas de fresta e as pálpebras pesadas
  up.pair([[56, 1.5, 3.4], [62, 1, 5], [66, -1.4, 4.6]], [1.2, 2, 0.6], H.dark, 5);
  up.pair([[-10, 17, 15], [2, 17.5, 19], [16, 10, 16]], [2.4, 4, 1.2], H.main, 6);
  // coroa: cristais que crescem do focinho para a nuca, cada vez maiores
  const ice = '#8FD3F2', tip = '#FFFFFF';
  for (const [x, y, z, dx, dy, dz, l, r] of [[34, 4, 0, -0.5, 1, 0, 13, 3.6], [22, 7, 0, -0.55, 1, 0.15, 20, 4.8], [8, 15, 4, -0.5, 1, 0.3, 28, 6], [8, 15, -4, -0.6, 1, -0.4, 22, 5], [-8, 20, 0, -0.75, 1, 0, 40, 7.6], [-14, 17, 9, -0.9, 0.85, 0.65, 30, 6], [-14, 17, -9, -0.9, 0.85, -0.65, 30, 6], [-26, 14, 0, -1, 0.62, 0, 30, 6.4], [-22, 6, 15, -1, 0.3, 0.9, 20, 4.8], [-22, 6, -15, -1, 0.3, -0.9, 20, 4.8]]) up.shard([x, y, z], [dx, dy, dz], l, r, ice, tip);
  lvtTeeth(up, [[66, -8, 3.4, 7, 1.5], [54, -6, 5.4, 6, 1.5], [42, -5.6, 6.6, 7, 1.7], [30, -5.6, 7.6, 6, 1.6]], '#DFF4FF');
  jaw.loft([[-6, -1, 15, 5, 9], [8, -2, 13, 4, 8], [26, -3, 8, 3, 6], [48, -4, 6, 2.6, 5], [64, -6, 4.6, 2.4, 3.6], [70, -7, 2, 1.4, 1.6]], 14, (u, s, p) => (s > 0.6 && p[0] > 4 ? mouth : s < -0.4 ? b : m));
  // a barba de estalactites
  for (const [x, z, l] of [[4, 5, 18], [4, -5, 16], [16, 0, 24], [28, 2, 17], [38, -1, 11]]) jaw.shard([x, -8, z], [-0.25, -1, z * 0.02], l, 3.6, ice, tip);
  lvtTeeth(jaw, [[60, -2, 3.6, -5, 1.2], [48, -1, 4.8, -5, 1.3], [36, 0, 6, -5, 1.4]], '#DFF4FF');
  return { up, jaw, pivot: [-8, -8, 0], eyes: [6, 9, 15.6, 7.4, 0.5], open: 0.62, slit: 1.7 };
}

function lvtFaceAbismo(H) {
  const { m, d, b, in: mouth } = lvtSkinOf(H), up = new LvtClay(), jaw = new LvtClay(), glow = lvtRgb(H.hot), dead = lvtRgb('#0C4E6E');
  const spots = p => { const q = Math.sin(p[0] * 0.42) * Math.cos(p[2] * 0.5 + p[1] * 0.3); return q > 0.72; };
  const paint = (u, s, p) => (s < -0.7 && p[0] > -6 ? dead : spots(p) && s > -0.2 ? glow : s > 0.55 ? d : m);
  up.loft([[-34, 0, 17, 15, 15], [-22, 5, 25, 21, 15], [-8, 9, 29, 24, 13], [8, 10, 27, 21, 10], [22, 9, 21, 15, 8], [34, 9, 15, 10, 6], [42, 9, 8, 6, 4]], 18, paint);
  // lábio de cima, espinhos do dorso, nadadeiras rasgadas atrás do maxilar
  up.pair([[-10, -2, 28], [10, 0, 28.6], [28, 3, 20], [40, 5, 9]], [3, 4, 3.6, 2], H.dark, 6);
  for (const [x, l] of [[-24, 17], [-13, 24], [-1, 18]]) up.horn([[x, 24, 0], [x - 8, 24 + l * 0.6, 0], [x - 17, 24 + l, 0]], [4.4, 2.8, 0.4], H.dark, 5, { tip: H.belly });
  for (const [y, l, a] of [[10, 30, 0.35], [1, 36, 0.05], [-9, 28, -0.3]]) up.pair([[-18, y, 22], [-32, y + a * 16, 22 + l * 0.42], [-44, y + a * l, 22 + l * 0.72]], [4.6, 3, 0.5], H.dark, 5, { tip: H.belly });
  lvtTeeth(up, [[39, 4, 5, 20, 2], [31, 2, 13, 27, 2.3, 2], [19, 0, 20, 19, 2.1], [7, -2, 25, 25, 2.2, 2], [-4, -4, 26, 14, 1.9]], '#D6FBF6');
  // mandíbula de baixo maior que a cabeça
  jaw.loft([[-10, -2, 26, 6, 14], [6, -4, 31, 6, 19], [24, -4, 30, 7, 21], [40, -1, 24, 7, 19], [51, 4, 15, 6, 14], [57, 7, 6, 4, 7]], 18, (u, s, p) => (s > 0.55 ? dead : s < -0.55 ? b : spots(p) ? glow : m));
  lvtTeeth(jaw, [[55, 8, 5, -24, 2.2, -2], [48, 6, 14, -31, 2.5, -3], [36, 4, 23, -20, 2.2], [24, 3, 27, -28, 2.4, -2], [11, 2, 28, -16, 2]], '#D6FBF6');
  return {
    up, jaw, pivot: [-14, -6, 0], eyes: [17, 19, 19, 6.4, 0.4], open: 0.95, slit: 1,
    extra(K, g, st) {
      // a isca: haste que balança e a bola de luz
      st.rod = K.tube(8, H.dark, { rad: 6, ink: 2, parent: g });
      st.lure = K.solid(K.ball(7.5, 12, 9), H.hot, { ink: 2.4, mat: K.flat('#C8FFFF'), parent: g });
      st.halo = K.glow(H.hot, 78, { opacity: 0.75, parent: g });
    },
    live(st, t, jawK) {
      const w = Math.sin(t * 3.1) * 5, L = [64 + jawK * 8 + Math.sin(t * 2.3) * 3, 40 + w + jawK * 6, Math.sin(t * 1.9) * 7], P = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([2 + (L[0] - 2) * u, 29 + (L[1] - 29) * u + Math.sin(u * Math.PI) * 32, L[2] * u * u]); }
      st.rod.set(P, [3.4, 3, 2.6, 2.2, 2, 1.8, 1.6, 1.5, 1.4]);
      st.lure.position.set(L[0], L[1] - 5, L[2]); st.halo.position.set(L[0], L[1] - 5, L[2]);
      st.halo.scale.setScalar(74 + Math.sin(t * 5) * 9 + jawK * 60);
    },
  };
}

function lvtFaceVeneno(H) {
  const { m, d, b } = lvtSkinOf(H), up = new LvtClay(), jaw = new LvtClay(), pink = lvtRgb('#C9628A');
  const paint = (u, s, p) => (s < -0.75 && p[0] > 2 ? pink : s < -0.3 ? b : (Math.sin(p[0] * 0.36 + Math.abs(p[2]) * 0.24) > 0.5 && s > 0.1) || s > 0.93 ? d : m);
  up.loft([[-32, -2, 14, 12, 12], [-18, 2, 22, 13, 11], [-4, 4, 26, 14, 10], [10, 4, 24, 13, 8], [26, 2, 18, 10, 7], [42, 0, 14, 8, 6], [54, -2, 9, 6, 5], [59, -3, 4, 3, 3]], 18, paint);
  // a sobrancelha em gume (rancor), narinas
  up.pair([[-10, 13, 18], [6, 17, 22], [24, 9, 19]], [2.4, 4.4, 0.8], H.dark, 6, { thin: 0.7 });
  up.pair([[50, 3, 6], [54, 2, 7.4]], [1.8, 0.8], H.dark, 5);
  // duas presas compridas e curvas
  up.pair([[40, -4, 9], [41, -16, 9.4], [36, -31, 8.6]], [3.6, 2.6, 0.3], '#FFF7DC', 7);
  lvtTeeth(up, [[28, -4, 14, 6, 1.4], [18, -4, 18, 5, 1.3]], '#FFF7DC');
  jaw.loft([[-6, -1, 20, 4, 8], [10, -2, 20, 4, 8], [28, -2, 15, 3.6, 7], [44, -3, 11, 3, 5], [54, -3, 5, 2, 3]], 16, (u, s) => (s > 0.5 ? pink : s < -0.2 ? b : m));
  lvtTeeth(jaw, [[46, 0, 8, -8, 1.6], [34, 1, 12, -5, 1.3]], '#FFF7DC');
  return {
    up, jaw, pivot: [-10, -7, 0], eyes: [15, 10, 19.6, 6.8, 0.42], open: 1.02, slit: 2.6,
    extra(K, g, st) {
      // o capuz: escudo largo de costelas, preso à nuca; abre e fecha em z
      const C = new LvtClay(), R = [], n = 11;
      for (let i = 0; i <= n; i++) {
        const u = i / n, w = 12 + 47 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.94 + 0.05)), 0.75), y = 26 - u * 118, x = -20 - 16 * Math.sin(u * Math.PI) - u * 10;
        R.push(Array.from({ length: 18 }, (_, j) => { const a = j / 18 * TAU, c = Math.cos(a), s = Math.sin(a); return [x + s * 6.5 + Math.abs(c) ** 2 * 13, y, c * w]; }));
      }
      C.skin(R, (i, j, p) => {
        const front = Math.sin(j / 18 * TAU) > 0, z = Math.abs(p[2]), eye = Math.hypot((z - 27) / 12, (p[1] - 0) / 15);
        if (front) return eye < 0.45 ? lvtRgb('#F4E04A') : eye < 1 ? lvtRgb(H.hot) : z < 13 ? (i % 2 ? b : lvtMixRgb(b, d, 0.35)) : lvtMixRgb(m, b, 0.15);
        return eye < 1 ? d : i % 3 === 0 ? d : m;
      });
      st.hood = K.solid(K.geo('lvtHood', T => C.geo(T)), H.main, { ink: 3, inkColor: H.ink, mat: K.toonVC(), parent: st.host || undefined });
      // a língua
      const L = new LvtClay();
      L.horn([[0, 0, 0], [20, -2, 0], [34, -1, 0]], [2.4, 2, 1.8], '#5B1E7A', 5); L.pair([[33, -1, 0], [42, 1, 4], [50, -1, 8]], [1.8, 1.3, 0.3], '#5B1E7A', 5);
      st.tongue = K.solid(K.geo('lvtTongue', T => L.geo(T)), H.hot, { ink: 1.6, inkColor: H.ink, mat: K.toonVC(), parent: g, at: [32, -8, 0] });
    },
    live(st, t, jawK, h) {
      const o = 0.34 + 0.66 * (h ? h.hood : 0.6);
      st.open = o;
      const f = (t * 0.7) % 1, k = f < 0.24 ? Math.sin(f / 0.24 * Math.PI) : 0, s = Math.max(k, jawK > 0.5 ? 0.9 : 0);
      st.tongue.visible = s > 0.05; st.tongue.scale.setScalar(Math.max(0.05, s)); st.tongue.rotation.z = Math.sin(t * 26) * 0.2 - 0.12 - jawK * 0.3;
    },
  };
}

function lvtFaceTrovao(H) {
  const { m, d, b, in: mouth } = lvtSkinOf(H), up = new LvtClay(), jaw = new LvtClay();
  const blot = p => Math.sin(p[0] * 0.23 + 1.4) * Math.sin(p[1] * 0.26 + 0.5) + 0.35 * Math.sin(p[2] * 0.4 + p[0] * 0.1) > 0.42;
  const paint = (u, s, p) => (s < -0.78 && p[0] > -4 ? mouth : blot(p) || s > 0.9 ? d : m);
  // alto e estreito: a testa empinada, o bico curto
  up.loft([[-34, 2, 13, 18, 16], [-22, 9, 16, 25, 17], [-8, 13, 17, 30, 17], [6, 11, 16, 26, 14], [20, 6, 13, 17, 10], [36, 1, 11, 10, 6.5], [52, -1, 9, 7, 5], [62, -2, 6, 5, 4], [66, -3, 2, 2, 2]], 18, paint);
  // crista contínua, recortada, da testa à nuca
  for (const [x, y, l] of [[12, 34, 12], [2, 41, 19], [-9, 43, 24], [-20, 38, 24], [-30, 28, 20]]) up.horn([[x + 5, y - 9, 0], [x - 3, y + l * 0.5, 0], [x - 15, y + l, 0]], [7, 4.6, 0.4], H.dark, 6, { thin: 0.36, tip: H.main });
  up.pair([[57, 4, 5], [64, 8, 7]], [2.6, 1.6], H.dark, 5);
  up.pair([[-2, 30, 11], [12, 27, 18], [30, 17, 17]], [2.6, 5, 1], H.dark, 6, { thin: 0.7 });   // sobrancelha: a pressa
  // a boca rasgada quase até a nuca, cheia de agulhas tortas
  lvtTeeth(up, [[61, -4, 4.4, 10, 1.6, -2], [53, -4, 7, 15, 1.9, 1], [43, -4, 9, 10, 1.6, -2], [33, -4, 10.4, 15, 1.9, 2], [22, -4, 11.6, 9, 1.6, -2], [11, -4, 13, 12, 1.7, 1]], '#FFFBE6');
  jaw.loft([[-12, 0, 14, 4, 12], [4, -2, 14, 4, 12], [22, -3, 12, 3.4, 9], [42, -3, 9.6, 3, 7], [56, -2, 7, 3, 5], [62, -1, 3, 2, 2.4]], 16, (u, s, p) => (s > 0.5 ? mouth : s < -0.5 ? b : blot(p) ? d : m));
  lvtTeeth(jaw, [[57, 0, 4.6, -12, 1.7, 2], [48, 0, 7, -9, 1.6, -2], [38, 0, 8.6, -14, 1.8, 1], [27, 0, 10, -8, 1.5, -1], [16, 0, 11, -11, 1.6, 1]], '#FFFBE6');
  return {
    up, jaw, pivot: [-14, -7, 0], eyes: [16, 17, 13.2, 7.8, 0.3], open: 0.8, slit: 3,
    extra(K, g, st) {
      st.barb = [1, -1].map(s => ({ s, rib: K.tube(9, H.dark, { rad: 6, ink: 2, parent: g }), tip: K.glow('#FFF27A', 34, { opacity: 0.9, parent: g }) }));
      st.arc = K.ribbon(8, '#FFF27A', { core: '#FFFFFF', parent: g });
    },
    live(st, t, jawK, h) {
      const E = [];
      for (const q of st.barb) {
        const P = [], a = t * 5.2 + q.s;
        for (let i = 0; i <= 9; i++) { const u = i / 9; P.push([50 - u * 26 + Math.sin(a - u * 4) * 5 * u, -3 - u * 34 + Math.cos(a * 0.8 - u * 3) * 6 * u, q.s * (8 + u * 24 + Math.sin(a * 1.2 - u * 5) * 6 * u)]); }
        q.rib.set(P, [2.8, 2.6, 2.4, 2.1, 1.9, 1.7, 1.5, 1.3, 1.2, 1.4]);
        const e = P[9]; q.tip.position.set(...e); q.tip.scale.setScalar(26 + 20 * Math.abs(Math.sin(t * 31 + q.s * 2))); E.push(e);
      }
      // de vez em quando uma faísca pula de uma barba à outra
      const on = (h && h.spark > 0) || jawK > 0.5 || Math.sin(t * 7.3) * Math.sin(t * 3.1) > 0.72, Z = [];
      st.arc.obj.visible = on;
      if (!on) return;
      for (let i = 0; i <= 8; i++) { const u = i / 8, j = Math.sin(Math.PI * u) * 9; Z.push([lerp(E[0][0], E[1][0], u) + Math.sin(i * 12.9 + Math.floor(t * 30) * 7.7) * j, lerp(E[0][1], E[1][1], u) + Math.sin(i * 7.1 + Math.floor(t * 30) * 3.3) * j, lerp(E[0][2], E[1][2], u)]); }
      st.arc.set(Z, 3.6, 1);
    },
  };
}

function lvtFaceCoral(H) {
  const { m, d, b, in: mouth } = lvtSkinOf(H), up = new LvtClay(), jaw = new LvtClay();
  const paint = (u, s, p) => (s < -0.78 && p[0] > 2 ? mouth : s < -0.45 ? b : s > 0.72 ? d : m);
  up.loft([[-34, 0, 17, 16, 15], [-20, 5, 24, 20, 14], [-5, 8, 27, 21, 12], [8, 7, 24, 17, 9], [22, 3, 18, 12, 7], [38, 2, 17, 11, 7], [50, 3, 18, 12, 7], [60, 1, 14, 9, 6], [66, -1, 7, 5, 4]], 18, paint);
  // focinho: chifre do nariz, narinas de dragão, placas do lombo
  up.horn([[48, 12, 0], [51, 22, 0], [47, 31, 0]], [6, 4, 0.4], '#FBE3BE', 6);
  up.pair([[54, 9, 7], [61, 10, 11], [63, 5, 12]], [2.6, 4, 2.4], H.dark, 6);
  for (const [x, y, l] of [[32, 12, 9], [18, 17, 12], [4, 26, 14]]) up.horn([[x + 4, y - 3, 0], [x - 2, y + l * 0.5, 0], [x - 10, y + l, 0]], [6, 4, 0.5], H.dark, 5, { thin: 0.6 });
  // sobrancelha de placa: severa, mas de guarda, não de raiva
  up.pair([[-10, 21, 18], [6, 24, 24], [26, 13, 20]], [4, 6.6, 1.4], '#F7C08E', 6, { thin: 0.7 });
  // galhadas de coral: tronco e três ramos de cada lado
  const cor = '#FF7B5C', tip = '#FFE7C8';
  up.pair([[-12, 22, 13], [-24, 38, 20], [-34, 58, 23], [-36, 80, 30]], [6.4, 5.4, 4.2, 2.4], cor, 7, { tip });
  up.pair([[-23, 37, 20], [-10, 52, 27], [-6, 66, 27]], [4.6, 3.6, 2], cor, 6, { tip });
  up.pair([[-31, 52, 22], [-48, 62, 27], [-55, 77, 26]], [4.2, 3.2, 1.8], cor, 6, { tip });
  up.pair([[-34, 63, 24], [-25, 76, 34], [-24, 88, 37]], [3.6, 2.8, 1.6], cor, 6, { tip });
  // barbatanas do maxilar
  for (const [y, l, a] of [[8, 30, 0.5], [-1, 34, 0.12], [-10, 26, -0.3]]) up.pair([[-18, y, 21], [-34, y + a * 14, 28 + l * 0.2], [-48, y + a * l, 24 + l * 0.42]], [5, 3.4, 0.5], H.dark, 5, { tip: '#FFB08E' });
  lvtTeeth(up, [[61, -4, 7, 9, 2.2], [52, -4, 14, 14, 3], [40, -4, 14.6, 8, 2.2], [30, -4, 15, 10, 2.4], [20, -3, 16, 7, 2]], '#FFF7E4');
  jaw.loft([[-8, -1, 21, 5, 12], [8, -2, 20, 5, 12], [26, -3, 16, 4, 10], [44, -3, 15, 4, 9], [56, -2, 11, 4, 7], [62, -2, 4, 2, 3]], 18, (u, s) => (s > 0.55 ? mouth : s < -0.15 ? b : m));
  lvtTeeth(jaw, [[56, 1, 9, -11, 2.6], [46, 1, 12.6, -7, 2], [35, 1, 13.4, -8, 2.1], [24, 1, 14.6, -6, 1.8]], '#FFF7E4');
  // barba de recife
  for (const [x, z, l] of [[2, 7, 20], [2, -7, 20], [14, 0, 27], [26, 5, 18], [26, -5, 18], [38, 0, 14]]) jaw.horn([[x, -11, z], [x - 5, -11 - l * 0.6, z * 1.2], [x - 3, -11 - l, z * 1.4]], [3.8, 2.8, 1.5], cor, 5, { tip });
  return { up, jaw, pivot: [-12, -7, 0], eyes: [12, 13.5, 20, 7.6, 0.46], open: 0.7, slit: 1.8 };
}
const LVT_FACES = [lvtFaceSal, lvtFaceAbismo, lvtFaceVeneno, lvtFaceTrovao, lvtFaceCoral];
const LVT_FACE_BUILT = [];
const lvtFaceOf = k => LVT_FACE_BUILT[k] || (LVT_FACE_BUILT[k] = LVT_FACES[k](LVT_HEADS[k]));

// ---------- uma cabeça pronta ----------
function lvtMakeHead(K0, k, o = {}) {
  const K = lvtKit(K0), H = LVT_HEADS[k], A = lvtFaceOf(k), g = K.group(o), st = { g, k, A, H, host: o.parent }, ink = o.ink || 3;
  g.rotation.order = 'YZX';
  K.solid(K.geo('lvtUp' + k, T => A.up.geo(T)), H.main, { ink, inkColor: H.ink, mat: K.toonVC(), parent: g });
  st.jaw = K.group({ parent: g, at: A.pivot });
  K.solid(K.geo('lvtJaw' + k, T => { const q = A.jaw.geo(T); return q; }), H.main, { ink, inkColor: H.ink, mat: K.toonVC(), parent: st.jaw });
  const [x, y, z, r, a] = A.eyes;
  st.eyes = K.eyes([{ at: [x, y, z], rot: [0, a, 0], scale: r }, { at: [x, y, -z], rot: [0, Math.PI - a, 0], scale: r }], Object.assign({ slit: A.slit, parent: g }, H.eye));
  if (A.extra) A.extra(K, g, st);
  st.ink = lvtHulls(K, g, H.ink); if (st.hood) { const q = lvtHulls(K, st.hood, H.ink); st.ink.L.push(...q.L); }
  return st;
}
// jaw 0..1, lid 0 (aberto) a 1 (fechado), t em segundos
function lvtPoseHead(st, jaw, lid, look, t, h) {
  st.jaw.rotation.z = -jaw * st.A.open;
  st.eyes.lid(0, lid); st.eyes.lid(1, lid); st.eyes.look(look[0], look[1]);
  if (st.A.live) st.A.live(st, t, jaw, h);
}
// orienta o grupo: +x para f (vetor three), +y o mais para cima possível, com giro `roll` no próprio eixo
function lvtAimHead(st, T, p, f, scale, roll) {
  const X = lvtAimHead.X || (lvtAimHead.X = { x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(), m: new T.Matrix4() });
  X.x.set(f[0], f[1], f[2]).normalize(); X.y.set(0, 1, 0);
  if (Math.abs(X.x.y) > 0.97) X.y.set(X.x.x < 0 ? 1 : -1, 0.2, 0);
  X.z.crossVectors(X.x, X.y).normalize(); X.y.crossVectors(X.z, X.x);
  X.m.makeBasis(X.x, X.y, X.z);
  st.g.quaternion.setFromRotationMatrix(X.m);
  if (roll) st.g.rotateX(roll);
  st.g.position.set(p[0], p[1], p[2]); st.g.scale.setScalar(scale);
}

// o capuz da naja mora no PESCOÇO, logo abaixo do crânio: segue a curva e se abre meio de lado, para a plateia ver
function lvtHoodOn(st, T, P, f, scale) {
  if (!st.hood) return;
  const n = P.length - 1, a = P[n - 1], b = P[n - 9], X = lvtHoodOn.X || (lvtHoodOn.X = { x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(), m: new T.Matrix4() });
  X.y.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(); X.x.set(f[0] * 0.6, f[1] * 0.6, f[2] * 0.6 + 0.8); X.x.addScaledVector(X.y, -X.x.dot(X.y)).normalize(); X.z.crossVectors(X.x, X.y);
  X.m.makeBasis(X.x, X.y, X.z); st.hood.quaternion.setFromRotationMatrix(X.m);
  st.hood.position.set(a[0] + X.x.x * 14 * scale, a[1] + X.x.y * 14 * scale, a[2] + X.x.z * 14 * scale); st.hood.scale.set(scale, scale * (0.8 + 0.2 * st.open), scale * st.open);
}

// ---------- o pescoço ----------
const LVT_NECK_N = 26;
function lvtNeckColors(k, flip) {
  const H = LVT_HEADS[k], { m, d, b } = lvtSkinOf(H), glow = lvtRgb(H.hot);
  return (u, a) => {
    const c = Math.sin(a * TAU) * (flip ? -1 : 1), i = Math.round(u * LVT_NECK_N), z = Math.abs(Math.cos(a * TAU));   // c = 1 é a barriga
    if (c > 0.55) return i % 2 ? b : lvtMixRgb(b, d, 0.3);
    if (k === LVT_ABISMO && i % 4 === 1 && z > 0.8) return glow;
    if (k === LVT_VENENO && i % 4 < 2 && c < 0.1) return d;
    if (k === LVT_TROVAO && (i * 7 + Math.round(a * 10) * 5) % 9 < 3) return d;
    if (k === LVT_CORAL && i % 3 === 0 && c < 0.2) return lvtMixRgb(m, d, 0.55);
    return c < -0.6 ? d : m;
  };
}
function lvtMakeNeck(K0, k, o = {}) {
  const K = lvtKit(K0), H = LVT_HEADS[k], tube = K.tube(LVT_NECK_N, H.main, Object.assign({ rad: 10, ink: 3, inkColor: H.ink, colors: lvtNeckColors(k, false) }, o));
  const cl = tube.geo.attributes.color, A = cl.array.slice(), B = new Float32Array(A.length), f = lvtNeckColors(k, true);
  for (let i = 0; i <= LVT_NECK_N; i++) for (let j = 0; j <= 10; j++) B.set(f(i / LVT_NECK_N, j / 10), (i * 11 + j) * 3);
  B.set(f(0, 0), B.length - 6); B.set(f(1, 0), B.length - 3);
  let flip = false;
  return { tube, k, ink: lvtHulls(K, tube.obj, H.ink), set(P, R, face) {
    if ((face < 0) !== flip) { flip = face < 0; cl.array.set(flip ? B : A); cl.needsUpdate = true; }
    tube.set(P, R);
  } };
}
// grossura ao longo do pescoço: sai fino das costas, engrossa e afina na nuca
const LVT_NECK_R = Array.from({ length: LVT_NECK_N + 1 }, (_, i) => { const u = i / LVT_NECK_N; return 13 + 8 * Math.sin(Math.min(1, u * 1.7) * Math.PI / 2) - 5.5 * u * u; });

// espinhos do dorso de todos os pescoços numa chamada só
const LVT_SPINES = 9;
function lvtMakeSpines(K0, n) {
  const K = lvtKit(K0);
  const list = [];
  for (let k = 0; k < n; k++) for (let i = 0; i < LVT_SPINES; i++) list.push({ at: [0, 0, 0], scale: 0.001, color: [LVT_HEADS[k % 5].hot, '#4FE0E8', '#B8D84A', '#2A2320', '#FF9A78'][k % 5] });
  const g = K.many(K.geo('lvtSpine', T => { const q = new T.ConeGeometry(4.6, 22, 5); q.translate(0, 9, 0); return q; }), 0xffffff, list, { ink: 2.2, inkColor: '#0b1118' });
  g.traverse(q => { q.frustumCulled = false; });
  const d = new K.T.Object3D(), up = new K.T.Vector3(0, 1, 0), v = new K.T.Vector3();
  return {
    obj: g,
    put(k, i, p, dir, s) {
      d.position.set(p[0], p[1], p[2]); v.set(dir[0], dir[1], dir[2]).normalize(); d.quaternion.setFromUnitVectors(up, v); d.scale.setScalar(Math.max(0.001, s)); d.updateMatrix();
      g.userData.mesh.setMatrixAt(k * LVT_SPINES + i, d.matrix); g.userData.hull.setMatrixAt(k * LVT_SPINES + i, d.matrix);
    },
    done() { g.userData.mesh.instanceMatrix.needsUpdate = g.userData.hull.instanceMatrix.needsUpdate = true; },
  };
}
// espinhos ao longo de um pescoço já posto (P em coordenadas three), do lado de fora do arco
function lvtSpinesOn(S, k, P, R, scale, face) {
  for (let i = 0; i < LVT_SPINES; i++) {
    const u = 0.2 + i / LVT_SPINES * 0.74, q = Math.round(u * (P.length - 1)), a = P[q - 1], b = P[q + 1], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L * face, ny = tx / L * face, r = R[Math.round(u * (R.length - 1))] * scale * 0.86;
    S.put(k, i, [P[q][0] + nx * r, P[q][1] + ny * r, P[q][2]], [nx - tx / L * 0.5, ny - ty / L * 0.5, 0], scale * (0.7 + 0.5 * Math.sin(u * Math.PI)));
  }
}

// ---------- as cinco nas costas dela ----------
if (typeof mxBody === 'function') {
  mxBody('levi', {
    build(K, F, view) {
      const st = { view, heads: [], necks: [], root: K.group({}) };
      for (let k = 0; k < 5; k++) { st.necks.push(lvtMakeNeck(K, k)); st.heads.push(lvtMakeHead(K, k, {})); }
      st.spines = lvtMakeSpines(K, 5);
      return st;
    },
    step(st, F, c) { const ex = st.view.extra; if (ex && ex.hydra) ex.hydra.tick(F, c.M, st.view); },
    pose(st, F, S, c) {
      const ex = st.view.extra, hy = ex && ex.hydra;
      if (typeof lvtXGiants === 'function') { const x = lvtXGiants(c.M); if (x && x.a === F.slot) { lvtGiantsPose(st, c); return; } }
      if (!hy || !hy.ready) return;
      const t = hy.t + c.alpha * DT, T = c.K.T;
      for (const h of hy.H) {
        const Q = hy.at(h, c.alpha, S), f = Q.f, P = Q.P, hd = st.heads[h.k], nk = st.necks[h.k];
        const R = LVT_NECK_R.map(r => r * Q.scale);
        hd.g.visible = nk.tube.obj.visible = Q.scale > 0.02;
        nk.set(P, R, Q.face);
        lvtAimHead(hd, T, Q.head, f, Q.scale, Q.roll);
        lvtPoseHead(hd, Q.jaw, Q.lid, h.look, t + h.k * 1.7, h); lvtHoodOn(hd, T, P, f, Q.scale);
        const w = Q.scale < 0.55 ? 1.5 : Q.scale < 0.8 ? 2.2 : 3; hd.ink.set(w); nk.ink.set(w); if (hd.hood) hd.hood.visible = Q.scale > 0.02;
        lvtSpinesOn(st.spines, h.k, P, LVT_NECK_R, Q.scale, Q.face);
      }
      st.spines.done();
    },
  });
}

// ---------- os outros poderes ----------
if (typeof mxActor === 'function') {
  // cabeça emprestada (o Roux com um golpe dela): sem o corpo de levi por baixo, a entidade desenha a si mesma
  mxActor('lvtBoca', {
    free: true, end: 0.12,
    build(K, E, F) {
      if (mxBaseChar(F) === 'levi') return { off: true };
      return { head: lvtMakeHead(K, E.c, {}), neck: lvtMakeNeck(K, E.c), P: null, W: null };
    },
    step(st, E) { if (st.off) return; st.W = st.P; st.P = lvtResample(E.N, LVT_NECK_N); if (!st.W) st.W = st.P; },
    pose(st, E, c) {
      if (st.off || !st.P) return;
      const P = st.P.map((p, i) => { const q = mxLerp3(st.W[i], p, c.alpha); return [q[0], -q[1], q[2]]; }), n = P.length - 1, d = E.dir || E.face;
      const v = [P[n][0] - P[n - 3][0] + d * 60, P[n][1] - P[n - 3][1], (P[n][2] - P[n - 3][2]) * 0.5];
      st.neck.set(P, LVT_NECK_R, d); lvtAimHead(st.head, c.K.T, P[n], v, 1, 0); lvtPoseHead(st.head, E.jaw, 0, [0, 0], c.t, null); lvtHoodOn(st.head, c.K.T, P, lvtNorm(v), 1);
    },
    fade(st, k) { if (st.off) return; st.head.g.scale.setScalar(Math.max(0.01, k)); },
    mark: '255,240,210',
    wire(E) { return [E.N]; },
  });

  mxActor('lvtSal', {
    mark: '191,233,255', shadow: 24, end: 0.2,
    build(K, E) {
      K = lvtKit(K); const g = K.group({}), C = new LvtClay(), a = '#8FD3F2', b = '#FFFFFF';
      C.shard([-6, -26, 0], [0.16, 1, 0], 64, 12, a, b); C.shard([8, -20, 4], [0.5, 1, 0.3], 38, 8, a, b); C.shard([-10, -16, -5], [-0.7, 1, -0.3], 34, 7, a, b); C.shard([2, 6, 6], [0.2, -1, 0.4], 34, 7.5, a, b); C.shard([-2, 8, -6], [-0.4, -1, -0.5], 30, 6.5, a, b);
      K.solid(K.geo('lvtSaltGeo', T => C.geo(T)), a, { ink: 3, inkColor: '#1D4F6E', mat: K.toonVC(), parent: g });
      return { g, halo: K.glow('#9FE2FF', 120, { opacity: 0.55, parent: g }) };
    },
    pose(st, E) { st.halo.scale.setScalar(100 + (Math.abs(E.z) < 34 ? 70 : 0)); },
    wire(E) { return [[[E.x - 14, E.y + 22, E.z], [E.x, E.y - 30, E.z], [E.x + 14, E.y + 18, E.z], [E.x - 14, E.y + 22, E.z]]]; },
  });

  // a poça: disco irregular que cobre x e z, com bolhas de várias profundidades que incham e estouram
  mxActor('lvtPoca', {
    mark: '150,220,70', end: 0.45,
    build(K) {
      K = lvtKit(K); const g = K.group({}), n = 26, C = new LvtClay(), ring = (r, y) => Array.from({ length: n }, (_, j) => { const a = j / n * TAU, w = r * (1 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + 2)); return [Math.cos(a) * w, y, Math.sin(a) * w * 1.15]; });
      const deep = lvtRgb('#3D7A22'), mid = lvtRgb('#7FC234'), hi = lvtRgb('#D6F06A'), rim = lvtRgb('#7A35B8');
      C.skin([ring(LVT_POOL_R + 6, 0.5), ring(LVT_POOL_R + 2, 5), ring(LVT_POOL_R - 10, 7), ring(LVT_POOL_R - 34, 6), ring(18, 5)], (i, j) => [rim, rim, mid, (j % 7) < 2 ? hi : mid, deep][i]);
      K.solid(K.geo('lvtPool', T => C.geo(T)), '#7FC234', { ink: 3, inkColor: '#1C1030', mat: K.toonVC(), parent: g });
      const list = Array.from({ length: 11 }, (_, i) => ({ at: [Math.sin(i * 2.4) * 54, 5, Math.cos(i * 1.7) * 60], scale: 1, color: i % 3 === 0 ? '#B45CFF' : '#C4EE58' }));
      const bub = K.many(K.ball(9, 12, 9), 0xffffff, list, { ink: 2.2, inkColor: '#1C1030', parent: g });
      bub.traverse(q => { q.frustumCulled = false; });
      return { g, bub, list, d: new K.T.Object3D(), halo: K.glow('#9BE83A', 260, { opacity: 0.28, at: [0, 22, 0], parent: g }) };
    },
    pose(st, E, c) {
      const t = E.t + c.alpha, k = Math.min(1, t / 7), out = Math.min(1, (LVT_POOL_T - E.t) / 16);
      st.g.scale.set(Math.max(0.01, k * out), Math.max(0.01, 0.4 + 0.6 * k), Math.max(0.01, k * out));
      st.list.forEach((b, i) => {
        const u = ((t * 0.022 + i * 0.37) % 1), s = u < 0.8 ? 0.25 + u * 1.25 : Math.max(0.02, (1 - u) * 1.5);
        st.d.position.set(b.at[0], 3 + u * 12, b.at[2]); st.d.scale.set(s, s * (u < 0.8 ? 1 : 0.4), s); st.d.updateMatrix();
        st.bub.userData.mesh.setMatrixAt(i, st.d.matrix); st.bub.userData.hull.setMatrixAt(i, st.d.matrix);
      });
      st.bub.userData.mesh.instanceMatrix.needsUpdate = st.bub.userData.hull.instanceMatrix.needsUpdate = true;
    },
    fade(st, k) { st.g.scale.set(Math.max(0.01, k), 0.6, Math.max(0.01, k)); },
    wire(E) { const P = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; P.push([E.x + Math.cos(a) * LVT_POOL_R, -4, Math.sin(a) * LVT_POOL_R]); } return [P]; },
  });

  // Parto: cinco caudas em estrela, uma da cor de cada cabeça
  mxActor('lvtEstrela', {
    mark: '255,240,210', free: true, end: 0.22,
    build(K) {
      K = lvtKit(K); return { T: Array.from({ length: LVT_TAILS }, (_, i) => ({ tube: K.tube(12, LVT_HEADS[i].main, { rad: 8, ink: 3, inkColor: LVT_HEADS[i].ink, colors: (u, a) => { const s = lvtSkinOf(LVT_HEADS[i]); return Math.sin(a * TAU) > 0.4 ? s.b : Math.round(u * 12) % 3 === 0 ? s.d : s.m; } }), fin: K.solid(K.geo('lvtFluke', T => { const C = new LvtClay(); C.pair([[-4, 0, 0], [14, 3, 12], [34, 6, 30]], [7, 8, 0.8], '#ffffff', 6, { thin: 0.36 }); return C.geo(T); }), LVT_HEADS[i].dark, { ink: 2.6, inkColor: LVT_HEADS[i].ink }) })) };
    },
    pose(st, E, c) { lvtStarPose(st, E, c.alpha, 1); },
    fade(st, k, E) { lvtStarPose(st, E, 0, k); },
    wire(E) { return Array.from({ length: LVT_TAILS }, (_, i) => lvtTailPts(E, i)); },
  });
}
function lvtStarPose(st, E, alpha, k) {
  const e = Object.assign({}, E, { ry: E.ry + E.wy * 0.05 * alpha });
  st.T.forEach((q, i) => {
    const P = mxSplinePts(lvtTailPts(e, i).map(p => [E.x + (p[0] - E.x) * k, p[1], p[2] * k]), 12).map((p, j) => [p[0], -p[1] + Math.sin(j / 12 * Math.PI) * 10 * k, p[2]]), a = P[12], b = P[10];
    q.tube.set(P, [17, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 6, 4].map(r => r * (0.3 + 0.7 * k)));
    q.fin.position.set(a[0], a[1], a[2]); q.fin.rotation.set(0, Math.atan2(-(a[2] - b[2]), a[0] - b[0]), 0); q.fin.scale.setScalar(Math.max(0.01, k));
  });
}
