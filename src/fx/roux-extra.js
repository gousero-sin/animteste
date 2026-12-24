// Roux: as peças 3D (motor 3DMatrix).
//  - O GERADOR DE MÁSCARAS: porcelana esculpida (testa, nariz, órbitas, maçãs, queixo) com a pintura, o adorno e os olhos da
//    receita do dono (ruxRecipe, em draw-roux-extra.js) e uma moldura de ouro. Uma geometria só por dono, com cor nos vértices:
//    a máscara inteira custa quatro desenhos. Não há tabela: lutador novo ganha a sua sozinho.
//  - AS MÁSCARAS EM ÓRBITA (mxBody 'roux'): giram atrás dos ombros e viram o rosto para o dono quando ele está em cena; ao
//    vestir, a máscara voa até o rosto; no Panteão, as três cercam a cabeça.
//  - OS PODERES (mxActor): Unhada de Prata, moldura do salto, corrente, martelo, máscara caída.
//  - Efeitos soltos (mxFx): cacos de porcelana, choque da fusão, vitrine, corrente esticada, coroa do Panteão.
'use strict';

const RUX_MASK_K = 17, RUX_MENU_MASKS = ['tide', 'ronin', 'destiny'];
const ruxCol = a => a.map(v => v / 255);
const ruxHexN = a => (Math.round(clamp(a[0], 0, 255)) << 16) | (Math.round(clamp(a[1], 0, 255)) << 8) | Math.round(clamp(a[2], 0, 255));
const ruxEase = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// junta peças numa malha só, com a cor nos vértices. parts: [{ g, at, rot, scale, c: [r, g, b] | (x, y, z) → cor }]
function ruxMerge(T, parts) {
  const P = [], N = [], C = [], o = new T.Object3D(), v = new T.Vector3(), nm = new T.Matrix3();
  for (const q of parts) {
    const g = q.g.index ? q.g.toNonIndexed() : q.g, pos = g.attributes.position, nrm = g.attributes.normal;
    o.position.set(...(q.at || [0, 0, 0])); o.rotation.set(...(q.rot || [0, 0, 0]));
    if (Array.isArray(q.scale)) o.scale.set(...q.scale); else o.scale.setScalar(q.scale || 1);
    o.updateMatrix(); nm.getNormalMatrix(o.matrix);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); const c = typeof q.c === 'function' ? q.c(v.x, v.y, v.z) : q.c;
      v.applyMatrix4(o.matrix); P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nrm, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c[0], c[1], c[2]);
    }
    if (g !== q.g) g.dispose(); q.g.dispose();
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); out.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return out;
}

// ---------- a máscara ----------
const ruxBump = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) * (x - cx)) / (sx * sx) - ((y - cy) * (y - cy)) / (sy * sy));
// casca: x de -1 a 1 (de lado a lado), y para cima; o relevo do rosto em z
function ruxShell(T, r) {
  const nx = 30, ny = 34, pos = [], idx = [], W = 0.78 * r.wide, H = 1.02 * r.long, xy = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const v = 1 - 2 * j / ny, a = (i / nx * 2 - 1) * 1.45, w = Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 2.7)) * (v < -0.2 ? 1 - 0.34 * ((-v - 0.2) / 0.8) ** 1.5 : 1);
    const x = Math.sin(a) * w, y = v; let z = Math.cos(a) * w * 0.62;
    z += 0.24 * ruxBump(x, y, 0, -0.06, 0.13, 0.26) + 0.1 * ruxBump(x, y, 0, 0.3, 0.7, 0.1) - 0.13 * (ruxBump(x, y, 0.37, 0.12, 0.2, 0.13) + ruxBump(x, y, -0.37, 0.12, 0.2, 0.13));
    z += 0.09 * (ruxBump(x, y, 0.46, -0.24, 0.24, 0.18) + ruxBump(x, y, -0.46, -0.24, 0.24, 0.18)) + 0.1 * ruxBump(x, y, 0, -0.84, 0.3, 0.16) + 0.05 * ruxBump(x, y, 0, -0.46, 0.3, 0.08);
    pos.push(x * W, y * H, z); xy.push([x, y]);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return { g, W, H };
}
function ruxPaint(r, W, H) {
  const base = ruxCol(r.base), acc = ruxCol(r.acc), deep = ruxCol(r.deep), s = r.lean;
  return (x0, y0) => {
    const x = x0 / W, y = y0 / H;
    if (r.paint === 0 && Math.abs(x - 0.38 * s) < 0.09 + 0.05 * clamp(-y, 0, 1) && y < 0.02 && y > -0.62) return acc;
    if (r.paint === 1 && x * s > 0.02) return acc;
    if (r.paint === 2 && y > -0.04 && y < 0.36) return acc;
    if (r.paint === 3 && y > 0.36 + Math.abs(x) * 0.36) return acc;
    if (r.paint === 4 && Math.abs(x) > 0.42 && y < -0.08 && y > -0.56 && ((y + 2) * 7) % 1 < 0.42) return acc;
    if (y < -0.4 && y > -0.54 && Math.abs(x) < 0.26 && r.mouth !== 3) return deep;
    return base;
  };
}
// o adorno: chifres, coroa, crista, halo, orelhas, penas, chamas
function ruxTopParts(T, r) {
  const acc = ruxCol(r.acc), hi = ruxCol(r.hi), gold = ruxCol([217, 178, 90]), out = [], both = f => { f(1); f(-1); };
  if (r.top === 0) both(s => { for (let i = 0; i < 5; i++) out.push({ g: new T.CylinderGeometry(0.15 - i * 0.03, 0.18 - i * 0.03, 0.26, 10), at: [s * (0.42 + 0.2 * Math.sin(i * 0.62)), 0.84 + i * 0.2, 0.1 - i * 0.05], rot: [0, 0, -s * (0.7 - i * 0.36)], c: i > 2 ? hi : acc }); });
  if (r.top === 1) { out.push({ g: new T.TorusGeometry(0.66, 0.09, 8, 28), at: [0, 0.76, 0.02], rot: [Math.PI / 2, 0, 0], scale: [1, 0.72, 1], c: gold }); for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.7; out.push({ g: new T.ConeGeometry(0.12, i % 2 ? 0.46 : 0.7, 5), at: [Math.sin(a) * 0.66, 1.0 + (i % 2 ? 0 : 0.12), Math.cos(a) * 0.48], c: i % 2 ? gold : acc }); } }
  if (r.top === 2) for (let i = 0; i < 6; i++) out.push({ g: new T.SphereGeometry(0.2, 10, 8), at: [0, 0.8 + 0.34 * Math.sin(i * 0.55), 0.42 - i * 0.2], scale: [0.36, 1.6, 0.8], rot: [-0.3 - i * 0.2, 0, 0], c: i % 2 ? hi : acc });
  if (r.top === 3) { out.push({ g: new T.TorusGeometry(1.06, 0.07, 10, 40), at: [0, 0.24, -0.14], c: acc }); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 3.5; out.push({ g: new T.ConeGeometry(0.08, 0.34, 4), at: [Math.sin(a) * 1.24, 0.24 + Math.cos(a) * 1.24, -0.14], rot: [0, 0, -a], c: hi }); } }
  if (r.top === 4) both(s => { out.push({ g: new T.ConeGeometry(0.28, 0.82, 4), at: [s * 0.5, 1.08, 0.05], rot: [0, 0.5, -s * 0.32], scale: [1, 1, 0.55], c: acc }); out.push({ g: new T.ConeGeometry(0.15, 0.5, 4), at: [s * 0.5, 1.02, 0.18], rot: [0, 0.5, -s * 0.32], scale: [1, 1, 0.4], c: hi }); });
  if (r.top === 5) for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.2; out.push({ g: new T.SphereGeometry(0.16, 8, 8), at: [Math.sin(a) * 1.02, 0.42 + Math.cos(a) * 0.92, -0.05 - Math.abs(a) * 0.08], scale: [0.72, 3, 0.36], rot: [0, 0, -a], c: i % 2 ? hi : acc }); }
  if (r.top === 6) for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * 1.7; out.push({ g: new T.ConeGeometry(0.2, 0.66 + (i % 2) * 0.42, 7), at: [Math.sin(a) * 0.74, 0.92 + Math.cos(a) * 0.22, 0.04], rot: [0.1, 0, -a * 0.6 + (i % 2 ? 0.2 : -0.1)], c: i % 2 ? hi : acc }); }
  return out;
}
function ruxEyeParts(T, r) {
  const ink = [0.07, 0.03, 0.06], out = [], both = f => { f(1); f(-1); }, ball = () => new T.SphereGeometry(1, 14, 10);
  if (r.eyes === 2) out.push({ g: ball(), at: [0, 0.16, 0.62], scale: [0.34, 0.24, 0.1], c: ink });
  else both(s => {
    const at = [s * 0.31 * r.wide, 0.13, 0.52], rot = [0, s * 0.42, 0];
    if (r.eyes === 0) out.push({ g: ball(), at, rot: [0, s * 0.42, s * 0.28], scale: [0.21, 0.1, 0.08], c: ink });
    if (r.eyes === 1) out.push({ g: ball(), at, rot, scale: [0.17, 0.17, 0.08], c: ink });
    if (r.eyes === 3) out.push({ g: ball(), at, rot: [0, s * 0.42, s * 0.42], scale: [0.23, 0.05, 0.09], c: ink });
    if (r.eyes === 4) out.push({ g: new T.TorusGeometry(0.15, 0.045, 8, 14, Math.PI), at: [at[0], 0.08, 0.56], rot, c: ink });
  });
  const my = -0.5 * r.long;
  if (r.mouth === 0) out.push({ g: ball(), at: [0, my, 0.56], scale: [0.18, 0.035, 0.06], c: ink });
  if (r.mouth === 1) { out.push({ g: ball(), at: [0, my, 0.54], scale: [0.27, 0.06, 0.07], c: ink }); both(s => out.push({ g: new T.ConeGeometry(0.06, 0.26, 6), at: [s * 0.15, my - 0.12, 0.6], rot: [Math.PI, 0, 0], c: [1, 1, 1] })); }
  if (r.mouth === 2) out.push({ g: new T.TorusGeometry(0.24, 0.07, 8, 16, Math.PI), at: [0, my + 0.14, 0.52], rot: [0, 0, Math.PI], c: ink });
  if (r.mouth === 3) out.push({ g: new T.ConeGeometry(0.17, 0.62, 6), at: [0, my + 0.16, 0.86], rot: [Math.PI / 2 + 0.5, 0, 0], c: ruxCol(r.acc) });
  if (r.mouth === 4) out.push({ g: ball(), at: [0, my, 0.55], scale: [0.12, 0.12, 0.07], c: ink });
  return out;
}
// moldura retangular de ouro (com cantoneiras), de lado 2w × 2h
function ruxFrameParts(T, w, h, t, o = {}) {
  const gold = ruxCol([217, 178, 90]), hi = ruxCol([255, 236, 170]), deep = ruxCol([128, 88, 34]), out = [], d = o.depth || t * 1.2, z = o.z || 0;
  const bar = (x, y, sx, sy) => { out.push({ g: new T.BoxGeometry(sx, sy, d), at: [x, y, z], c: gold }); out.push({ g: new T.BoxGeometry(sx > sy ? sx * 0.94 : sx * 0.34, sx > sy ? sy * 0.34 : sy * 0.94, d * 1.16), at: [x, y, z], c: deep }); };
  bar(0, h, 2 * w + t, t); if (!o.broken) bar(0, -h, 2 * w + t, t); else bar(-w * 0.5, -h, w, t); bar(-w, 0, t, 2 * h); bar(w, 0, t, 2 * h);
  for (const [x, y] of [[-w, h], [w, h], [-w, -h], [w, -h]]) out.push({ g: new T.OctahedronGeometry(t * 0.95), at: [x, y, z], c: hi });
  out.push({ g: new T.ConeGeometry(t * 1.5, t * 2.6, 5), at: [0, h + t * 1.2, z], c: hi });
  return out;
}
function ruxMaskGeo(K, id, framed) {
  const r = ruxRecipe(id);
  return K.geo(`ruxMask|${id}|${framed ? 1 : 0}`, T => {
    const s = ruxShell(T, r), parts = [{ g: s.g, c: ruxPaint(r, s.W, s.H) }, ...ruxTopParts(T, r), ...ruxEyeParts(T, r)];
    return ruxMerge(T, framed ? parts.concat(ruxFrameParts(T, 1.12, 1.4, 0.13, { z: -0.12 })) : parts);
  });
}
// o glifo do dono: um cartaz pequeno na testa (só com tela de verdade)
const RUX_GLYPHS = new Map();
function ruxGlyphMat(K, r) {
  if (RUX_GLYPHS.has(r.id)) return RUX_GLYPHS.get(r.id);
  let m = null;
  if (typeof document !== 'undefined' && document.createElement) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d');
    if (c && c.fillText) {
      c.font = '700 50px "Hiragino Mincho ProN", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = r.paint === 3 || r.paint === 1 ? '#ffffff' : ruxRgb(r.deep); c.fillText(r.glyph, 32, 34);
      const t = new K.T.CanvasTexture(cv); m = new K.T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
    }
  }
  RUX_GLYPHS.set(r.id, m);
  return m;
}
// a máscara pronta: grupo com raio 1 (altura ~2); use scale. eyes acende
function ruxMask3D(K, id, o = {}) {
  const T = K.T, r = ruxRecipe(id), g = K.group(o);
  const mesh = new T.Mesh(ruxMaskGeo(K, id, o.framed), K.toonVC()); g.add(mesh);
  if (o.ink !== false) { if (!mesh.geometry.attributes.inkN) rlvInkNormals(T, mesh.geometry); g.add(new T.Mesh(mesh.geometry, K.inkMat(0x130a10, o.ink || 1.7))); }
  const spots = r.eyes === 2 ? [[0, 0.16, 0.74, 0.12]] : [[0.31 * r.wide, 0.13, 0.61, 0.055], [-0.31 * r.wide, 0.13, 0.61, 0.055]];
  const eyes = new T.Mesh(K.geo(`ruxEyes|${spots.length}|${r.wide.toFixed(3)}`, T2 => ruxMerge(T2, spots.map(q => ({ g: new T2.SphereGeometry(q[3], 10, 8), at: q.slice(0, 3), c: [1, 1, 1] })))), K.flat(ruxHexN(r.hi), { fog: false }));
  g.add(eyes);
  const gm = o.glyph === false ? null : ruxGlyphMat(K, r);
  if (gm) { const q = new T.Mesh(K.geo('quad', T2 => new T2.PlaneGeometry(1, 1)), gm); q.position.set(0, 0.56 * r.long, 0.6); q.rotation.x = -0.32; q.scale.setScalar(0.42); g.add(q); }
  g.traverse(q => { q.layers.enableAll(); });
  return g;
}

// ---------- as máscaras presas a ele ----------
const RUX_BODY = { fly: 0.26, wear: 0.11, bob: 5 };
const ruxShow = (st, K, key, c, framed = true) => {
  let q = st.m.get(key);
  if (q && q.c === c) return q;
  if (q) st.root.remove(q.obj);
  q = { c, obj: ruxMask3D(K, c, { parent: st.root, framed }), age: 0, from: null, x: 0, y: 0, z: 0, k: 0, seen: true };
  st.m.set(key, q);
  return q;
};
// para onde vai a máscara i de n, no referencial do esqueleto (x, y do mundo; y para baixo)
function ruxOrbit(S, i, n, t, pan) {
  const f = Math.sign(S.face) || 1, k = S.R.s / 1.03, cx = S.neck[0] - f * 26 * k, cy = Math.min(S.neck[1], S.head[1] + 24) - 26 * k;
  if (pan) { const a = t * 1.5 + i * TAU / Math.max(1, n); return [S.head[0] + Math.cos(a) * 70 * k, S.head[1] - 14 * k + Math.sin(a * 2) * 7, Math.sin(a) * 62 * k, 1.18]; }
  const a = t * 0.42 + i * TAU / 3;
  // elipse deitada atrás das costas: nunca passa na frente do perfil dele
  return [cx - f * 62 * k + Math.cos(a) * 42 * k, cy + 10 * k - Math.sin(a) * 46 * k + Math.sin(t * 1.7 + i) * RUX_BODY.bob, (-62 + Math.sin(a * 1 + 1) * 26) * k, 1];
}
function ruxBodyStep(st, F, c) {
  const G2 = c.G, M = c.M, S0 = G2 && G2.views && G2.views[1 - F.slot] && G2.views[1 - F.slot].S;
  st.t += c.dt; st.flash = Math.max(0, st.flash - c.dt * 3);
  const list = F.ruxM && M ? F.ruxM.map(m => [m.id, m.c]) : M ? [] : RUX_MENU_MASKS.filter(id => CHARS[id]).map((id, i) => [i + 1, id]);
  const wearing = !!(F.mxHost && F.ruxUse && F.ruxM), pan = M && F.ruxPan > 0;
  st.order = list.map(q => q[0]); st.pan = pan ? 1 : 0;
  for (const q of st.m.values()) q.seen = false;
  list.forEach(([id, ch]) => {
    const isNew = !st.m.has(id), q = ruxShow(st, c.K, id, ch); q.seen = true; q.age += c.dt;
    // recém-roubada: sai do rosto do rival
    if (isNew && M && M.frame - F.ruxEye < 4 && S0) q.from = [S0.head[0], S0.head[1], 20];
  });
  for (const [id, q] of st.m) if (!q.seen && id !== 'face') { st.root.remove(q.obj); st.m.delete(id); }
  if (wearing) {
    if (!st.worn || st.worn.f !== F.ruxUse.f) {
      const old = st.worn; st.worn = { f: F.ruxUse.f, c: F.ruxUse.c, age: 0, from: null };
      if (old && old.pos) MatrixView.fx('ruxCacos', { x: old.pos[0], y: old.pos[1], z: old.pos[2], c: old.c, n: 12 });
      ruxShow(st, c.K, 'face', st.worn.c, false).seen = true;
      const src = list.findIndex(q => q[1] === st.worn.c); st.worn.src = src;
    }
    st.worn.age += c.dt;
  } else if (st.worn) {
    const w = st.worn; st.worn = null;
    const q = st.m.get('face'); if (q) { st.root.remove(q.obj); st.m.delete('face'); }
    if (w.pos) { MatrixView.fx('ruxCacos', { x: w.pos[0], y: w.pos[1], z: w.pos[2], c: w.c, n: 16 }); if (typeof Sound !== 'undefined') Sound.sfx('ruxCrack', 0.7); }
  }
}
function ruxBodyPose(st, F, S, c) {
  const f = Math.sign(S.face) || 1, k = S.R.s / 1.03, G2 = c.G, view = G2 && G2.views ? G2.views[F.slot] : null, foe = G2 && G2.M ? G2.M.fighters[1 - F.slot] : null, foeC = foe ? mxBaseChar(foe) : '';
  if (view && F.mxHost) view.outline = 'rgba(214,24,56,0.85)';
  const n = st.order.length, t = st.t;
  st.order.forEach((id, i) => {
    const q = st.m.get(id); if (!q) return;
    const p = ruxOrbit(S, i, n, t, st.pan), u = ruxEase(q.age / RUX_BODY.fly), a = q.from || [p[0], p[1], p[2]];
    const x = lerp(a[0], p[0], u), y = lerp(a[1], p[1], u) - Math.sin(u * Math.PI) * (q.from ? 46 : 0), z = lerp(a[2], p[2], u);
    q.obj.position.set(x, -y, z);
    // olha para o dono do rosto, se ele está em cena; senão, para onde Roux olha, com um giro preguiçoso
    const look = foe && foeC === q.c ? Math.sign(foe.x - F.x) || f : 0;
    q.obj.rotation.set(Math.sin(t * 1.1 + i * 2) * 0.12, look ? look * 0.95 : f * 0.32 + Math.sin(t * 0.7 + i * 2.1) * 0.42, look ? 0 : Math.sin(t * 0.9 + i) * 0.1);
    // a que está no rosto some da órbita enquanto ele a veste
    const hid = st.worn && st.worn.src === i && !st.pan;
    q.obj.scale.setScalar(RUX_MASK_K * k * p[3] * (0.4 + 0.6 * u) * (q.from ? 1 + Math.sin(u * Math.PI) * 0.9 : 1));
    q.obj.visible = !hid;
  });
  const w = st.worn, q = w && st.m.get('face');
  if (!q) return;
  // no rosto do dono: três quartos, um palmo à frente da pele
  const hr = S.R.hr, o = ruxOrbit(S, Math.max(0, w.src), n || 1, t, 0), u = ruxEase(w.age / RUX_BODY.wear);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const tx = S.head[0] - uy * f * hr * 0.5, ty = S.head[1] + ux * f * hr * 0.5, x = lerp(o[0], tx, u), y = lerp(o[1], ty, u);
  w.pos = [x, y, 24];
  q.obj.position.set(x, -y, lerp(o[2], hr * 0.7, u)); q.obj.rotation.set(0, f * (0.95 - (1 - u) * 3), Math.atan2(-ux, -uy)); q.obj.scale.setScalar(hr * 1.02 * (1 + 0.7 * Math.sin(u * Math.PI)));
}
// sem WebGL: as mesmas máscaras em traço, na mesma órbita (no corpo dele) e no rosto do dono (efeito ruxWorn2D)
const ruxNo3D = () => typeof MatrixView === 'undefined' || !MatrixView.active();
function ruxFlat(ctx, x, y, r, id, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(r, r); ruxFace2D(ctx, ruxRecipe(id), 1); ctx.restore();
}
function ruxOrbit2D(ctx, S, view) {
  const F = view.extra && view.extra.F;
  if (!ruxNo3D() || !F || !F.ruxM) return;
  F.ruxM.forEach((m, i) => { const p = ruxOrbit(S, i, F.ruxM.length, view.t / 60, F.ruxPan > 0); ruxFlat(ctx, p[0], p[1], RUX_MASK_K * p[3], m.c, Math.sin(view.t / 60 + i) * 0.1); });
}
FXD.ruxWorn2D = {
  layer: 'front', life: 9,
  draw(ctx, e, age, env) {
    const F = env.M && env.M.fighters[e.slot], S = env.skels && env.skels[e.slot];
    if (!F || !F.mxHost || !S) { e.life = age; return; }
    if (!ruxNo3D()) return;
    ruxFlat(ctx, S.head[0] + S.face * S.R.hr * 0.4, S.head[1], S.R.hr * 0.95, e.c, 0);
  },
};
mxBody('roux', {
  build(K) { const root = K.group(); return { root, m: new Map(), t: 0, order: [], worn: null, pan: 0, flash: 0 }; },
  step: ruxBodyStep, pose: ruxBodyPose,
});

// ---------- os poderes ----------
const ruxOpacity = (obj, v) => obj.traverse(q => { if (q.material && q.material.uniforms && q.material.uniforms.opacity) q.material.uniforms.opacity.value = v; });
const ruxToon = (K, parts, key, ink = 2.2) => K.solid(K.geo(key, T => ruxMerge(T, parts(T))), 0xffffff, { mat: K.toonVC(), ink });
// uma lua de prata: lâmina curva que afina nas pontas
function ruxMoonGeo(T) {
  const pos = [], idx = [], n = 22;
  for (let i = 0; i <= n; i++) { const a = -1.15 + 2.3 * i / n, w = Math.sin(Math.PI * i / n) ** 0.8, c = Math.cos(a), s = Math.sin(a); for (const [r, z] of [[1 - 0.3 * w, 0], [0.96, 0.07 * w], [1.05 + 0.06 * w, 0], [0.96, -0.07 * w]]) pos.push(c * r, s * r, z); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, b, a + 4, b, b + 4, a + 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const q = g.toNonIndexed(); q.computeVertexNormals(); return q;
}
mxActor('ruxOnda', {
  mark: '255,92,116', end: 0.14,
  build(K, E) {
    const moons = [-1, 0, 1].map(i => { const g = K.group(); K.solid(K.geo('ruxMoon', ruxMoonGeo), i ? 0xdfe7f0 : 0xff5a74, { parent: g, ink: 2.6, scale: [E.r * E.face, E.r, E.r] }); K.solid(K.geo('ruxMoon', ruxMoonGeo), 0xff2f4e, { parent: g, ink: false, scale: [E.r * 1.16 * E.face, E.r * 1.16, E.r * 1.1], mat: K.energy(0xff2f4e, { bands: 4, opacity: 0.8 }) }); return g; });
    return { moons };
  },
  pose(st, E) { st.moons.forEach((g, j) => { const i = j - 1, a = E.rx + i * 2.1; g.position.set(i * 13 * E.face, -mgCos(a) * 20, mgSin(a) * 46); g.rotation.set(0, mgSin(a) * 0.7, a * 0.3 * E.face); }); st.moons[0].parent.rotation.set(0, 0, 0); },
  wire: E => [-1, 0, 1].map(i => { const o = [], a0 = E.face > 0 ? 0 : MG_PI, a = E.rx + i * 2.1; for (let k = 0; k <= 8; k++) { const b = a0 - 1.1 + 2.2 * k / 8; o.push([E.x + i * 13 * E.face + Math.cos(b) * E.r * E.s, E.y + Math.cos(a) * 20 + Math.sin(b) * E.r * E.s, Math.sin(a) * 46]); } return o; }),
});
const ruxBigFrame = (K, w, h, t, key) => ruxToon(K, T => ruxFrameParts(T, w, h, t, { depth: t * 1.3 }), `ruxFrame|${key}`, 3);
mxActor('ruxQuadro', {
  mark: '255,214,120', end: 0.18,
  build(K, E) { ruxBigFrame(K, E.w, E.h, 11, 'salto'); K.solid(K.geo('quad', T => new T.PlaneGeometry(1, 1)), 0xffffff, { ink: false, scale: [E.w * 2, E.h * 2, 1], mat: K.energy(0xff5a74, { bands: 9, opacity: 0.4, side: 2 }) }); return {}; },
  wire: E => { const R = mxRotY(E.ry), w = E.w * E.s, h = E.h * E.s; return [[[-w, -h, 0], [w, -h, 0], [w, h, 0], [-w, h, 0], [-w, -h, 0]].map(p => mxAt([E.x, E.y, 0], R, p))]; },
});
// elos de corrente ao longo de pontos three
function ruxLinks(K, n, color = 0xd9b25a) {
  const T = K.T, geo = K.geo('ruxLink', T2 => { const g = new T2.TorusGeometry(8, 2.5, 8, 14); g.scale(1.45, 1, 1); return g; });
  if (!geo.attributes.inkN) rlvInkNormals(T, geo);
  const a = new T.InstancedMesh(geo, K.toon(color), n), b = new T.InstancedMesh(geo, K.inkMat(0x130a10, 2), n), d = new T.Object3D();
  a.frustumCulled = b.frustumCulled = false; const g = K.group(); g.add(a, b);
  return { obj: g, set(P) {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(u)), r = u - k, p = P[k], q = P[k + 1], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
      d.position.set(p[0] + dx * r, p[1] + dy * r, p[2] + dz * r); d.rotation.set(0, 0, 0); d.rotation.order = 'YZX'; d.rotation.y = -Math.atan2(dz, dx); d.rotation.z = Math.atan2(dy, Math.hypot(dx, dz)); d.rotation.x = i % 2 ? Math.PI / 2 : 0.25; d.updateMatrix();
      a.setMatrixAt(i, d.matrix); b.setMatrixAt(i, d.matrix);
    }
    a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true;
  } };
}
mxActor('ruxCorrente', {
  mark: '255,214,120', free: true, end: 0.12,
  build(K) { return { links: ruxLinks(K, 15), tip: ruxToon(K, T => ruxFrameParts(T, 15, 19, 5, { depth: 7 }), 'ruxFrame|elo', 2.4), trail: K.ribbon(16, 0xff3a58, { opacity: 0.75 }), h: [] }; },
  pose(st, E) {
    const P = MXK.ruxCorrente.pts(E).map(p => [p[0], -p[1], p[2]]), t = P[P.length - 1];
    st.links.set(P); st.tip.position.set(...t); st.tip.rotation.set(0.3, E.a, E.a * 0.6);
    st.h.push(t); if (st.h.length > 9) st.h.shift(); if (st.h.length > 1) st.trail.set(st.h, [2, 8, 15], [0, 0.4, 0.8]);
  },
  wire: E => [MXK.ruxCorrente.pts(E)],
});
mxActor('ruxMartelo', {
  mark: '255,214,120', free: true, end: 0.25, shadow: 80,
  build(K, E) {
    const wood = [0.42, 0.09, 0.14], gold = ruxCol([217, 178, 90]), bone = ruxCol([233, 220, 192]);
    const g = ruxToon(K, T => [{ g: new T.CylinderGeometry(42, 42, 116, 24), c: wood }, { g: new T.CylinderGeometry(56, 56, 24, 24), at: [0, -48, 0], c: gold }, { g: new T.CylinderGeometry(56, 56, 24, 24), at: [0, 48, 0], c: gold }, { g: new T.CylinderGeometry(50, 50, 8, 24), at: [0, -62, 0], c: wood }, { g: new T.CylinderGeometry(50, 50, 8, 24), at: [0, 62, 0], c: wood }, { g: new T.TorusGeometry(43, 6, 8, 26), rot: [Math.PI / 2, 0, 0], c: gold },
      { g: new T.CylinderGeometry(9, 13, 210, 12), at: [-118 * E.face, 26, -52], rot: [0.42, 0, 1.32 * E.face], c: bone }, { g: new T.SphereGeometry(18, 12, 10), at: [-220 * E.face, 52, -96], c: gold }], 'ruxGavel|' + E.face, 3.4);
    const ring = K.solid(K.torus(1, 0.05, 56, 8), 0xffffff, { ink: false, mat: K.energy(0xffc65a, { bands: 20, core: 0xffffff }), rot: [Math.PI / 2, 0, 0] });
    return { g, ring };
  },
  pose(st, E) { st.g.position.set(E.x, -E.y, E.z); st.g.rotation.set(-E.rx, 0, 0); st.g.visible = E.t < 34; st.ring.visible = E.r > 4; st.ring.position.set(E.x, -E.gy + 8, 0); st.ring.scale.setScalar(Math.max(1, E.r)); },
  fade(st, k) { st.g.visible = false; ruxOpacity(st.ring, k); st.ring.scale.multiplyScalar(1.02); },
  wire: E => [E.t <= RUX_GAVEL_T + 2 ? mxRingPts([E.x, E.y, E.z], MX_ID, 58) : mxRingPts([E.x, E.gy - 12, 0], mxRotX(MG_PI / 2), E.r), [[E.x, E.y, E.z], [E.x - E.face * 220, E.y - 52, E.z - 96]]],
});
mxActor('ruxCaida', {
  free: true, end: 0.05, shadow: 24,
  build(K, E) { return { g: ruxMask3D(K, E.c, { framed: true }), ring: K.solid(K.torus(1, 0.07, 40, 8), 0xffffff, { ink: false, mat: K.energy(0xffc65a, { bands: 8 }), rot: [Math.PI / 2, 0, 0] }), t: 0 }; },
  step(st) { st.t++; },
  pose(st, E) {
    const land = E.vy === 0, left = RUX_DROP_T - E.t, blink = left < 60 && left % 12 < 5;
    st.g.position.set(E.x, -E.y + (land ? 8 + Math.sin(st.t * 0.1) * 4 : 0), 6); st.g.rotation.set(land ? -0.35 : 0, land ? Math.sin(st.t * 0.05) * 0.5 : 0, -E.rz); st.g.scale.setScalar(20); st.g.visible = !blink;
    st.ring.position.set(E.x, -E.y - 10, 0); st.ring.scale.setScalar(land ? 24 + 26 * (left / RUX_DROP_T) : 1);
  },
  wire: E => [mxRingPts([E.x, E.y, 4], MX_ID, 19), [[E.x - 7, E.y - 4, 4], [E.x - 3, E.y - 4, 4]], [[E.x + 3, E.y - 4, 4], [E.x + 7, E.y - 4, 4]]],
});

// ---------- efeitos soltos ----------
// cacos de porcelana (e de moldura): nas cores do dono, com peso, giro e quique
mxFx('ruxCacos', {
  life: 0.9,
  build(K, o) {
    const T = K.T, r = ruxRecipe(o.c || 'roux'), n = o.n || 16, geo = K.geo('ruxCaco', T2 => { const g = new T2.TetrahedronGeometry(1); g.scale(1, 1.3, 0.35); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; });
    const mesh = new T.InstancedMesh(geo, K.toon(0xffffff), n), hull = new T.InstancedMesh(geo, K.inkMat(0x130a10, 1.6), n), cols = [r.base, r.acc, r.base, [217, 178, 90]], P = [];
    if (!geo.attributes.inkN) rlvInkNormals(T, geo);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (o.v || 230) * (0.4 + Math.random()); mesh.setColorAt(i, new T.Color(ruxHexN(cols[i % 4]))); P.push({ p: [Math.cos(a) * 10, Math.sin(a) * 14, (Math.random() - 0.5) * 20], v: [Math.cos(a) * v + (o.vx || 0), Math.abs(Math.sin(a)) * v + 120, (Math.random() - 0.3) * v], r: [Math.random() * 6, Math.random() * 6], w: 6 + Math.random() * 12, s: (o.s || 8) * (0.5 + Math.random() * 0.8) }); }
    mesh.frustumCulled = hull.frustumCulled = false; const g = K.group(); g.add(mesh, hull); return { mesh, hull, P, d: new T.Object3D(), y0: o.y || 0 };
  },
  step(st, u) {
    st.P.forEach((q, i) => {
      q.v[1] -= 1500 * DT; for (let j = 0; j < 3; j++) q.p[j] += q.v[j] * DT;
      const floor = st.y0 + 4; if (q.p[1] < floor && q.v[1] < 0) { q.p[1] = floor; q.v[1] *= -0.34; q.v[0] *= 0.6; q.v[2] *= 0.6; q.w *= 0.5; }
      q.r[0] += q.w * DT; q.r[1] += q.w * 0.7 * DT;
      st.d.position.set(...q.p); st.d.rotation.set(q.r[0], q.r[1], 0); st.d.scale.setScalar(q.s * (u > 0.7 ? (1 - u) / 0.3 : 1) + 0.001); st.d.updateMatrix(); st.mesh.setMatrixAt(i, st.d.matrix); st.hull.setMatrixAt(i, st.d.matrix);
    });
    st.mesh.instanceMatrix.needsUpdate = st.hull.instanceMatrix.needsUpdate = true;
  },
});
// o choque da fusão: duas máscaras gigantes vêm dos lados, batem e ficam metade de cada por um instante
mxFx('ruxChoque', {
  life: 0.5,
  build(K, o) { return { a: ruxMask3D(K, o.a, { framed: true, ink: 3 }), b: ruxMask3D(K, o.b, { framed: true, ink: 3 }), ring: K.solid(K.torus(1, 0.06, 56, 8), 0xffffff, { ink: false, mat: K.energy(0xffd98a, { bands: 14 }) }), glow: K.glow(0xffd0a0, 10, { opacity: 0.9, layer: 'front' }) }; },
  step(st, u) {
    const hit = 0.42, k = Math.min(1, u / hit), e = k * k, out = clamp((u - hit) / (1 - hit), 0, 1);
    [[st.a, -1], [st.b, 1]].forEach(([g, s]) => { g.position.set(s * (150 * (1 - e) + 17 + out * 20), 20 * Math.sin(k * Math.PI), s * 70 * (1 - e)); g.rotation.set(0, -s * (1.35 - 0.5 * out), s * (1 - e) * 0.7); g.scale.setScalar(36 * (0.5 + 0.5 * k) * (1 - out * out)+ 0.001); });
    st.ring.scale.setScalar(4 + out * 190); st.ring.visible = out > 0; st.glow.scale.setScalar(out > 0 ? 260 * (1 - out) + 1 : 1);
  },
});
// a VITRINE: a moldura em pé na frente dele, vidro aceso, que gira ao abrir e avança na pancada
mxFx('ruxVitrine', {
  life: 0.68,
  build(K) { const g = K.group(); const fr = ruxBigFrame(K, 52, 92, 13, 'vitrine'); g.add(fr); const mat = K.energy(0xff5a74, { bands: 10, opacity: 0.8, side: 2, core: 0xffe6c0 }); g.add(K.solid(K.geo('quad', T => new T.PlaneGeometry(1, 1)), 0, { ink: false, scale: [104, 184, 1], mat })); return { g, mat }; },
  step(st, u, c, o) {
    const F = o.F, open = ruxEase(u / 0.14), push = clamp((u - 0.42) / 0.08, 0, 1) * (1 - clamp((u - 0.62) / 0.2, 0, 1)), end = clamp((u - 0.82) / 0.18, 0, 1), f = F.face;
    st.g.parent.position.set(0, 0, 0); st.g.position.set(F.x + f * (64 + push * 34), -F.y + 100, 10 + push * 30);
    st.g.rotation.set(0, f * (1.05 - (1 - open) * 2.4 + Math.sin(u * 9) * 0.05), 0); st.g.scale.setScalar(Math.max(0.01, open * (1 - end) * (1 + push * 0.12))); st.mat.uniforms.opacity.value = 0.8 + (F.ruxAte ? 0.5 : 0) + push * 0.3;
  },
});
// a corrente que sai da manga, estica e volta (Trocar a Moldura)
mxFx('ruxLaco', {
  life: 0.36,
  build(K) { return { links: ruxLinks(K, 20), hook: ruxToon(K, T => ruxFrameParts(T, 20, 25, 6, { depth: 8 }), 'ruxFrame|gancho', 2.6) }; },
  step(st, u, c, o) {
    const F = o.F, v = c.G && c.G.views[F.slot], h = v && v.S ? v.S.hF : [F.x, F.y - 100], L = u < 0.34 ? Ease.o(u / 0.34) : 1 - Ease.sine((u - 0.34) / 0.66), x1 = 330 * L + 14, P = [];
    for (let i = 0; i <= 12; i++) { const q = i / 12; P.push([h[0] + F.face * x1 * q, -h[1] + Math.sin(q * Math.PI * 2 + u * 14) * 9 * (1 - L * 0.7), Math.sin(q * Math.PI * 3 + u * 20) * 26 * (1 - q) + 6]); }
    st.links.obj.parent.position.set(0, 0, 0); st.links.set(P); st.hook.position.set(...P[12]); st.hook.rotation.set(0, F.face * 0.9, u * 7);
  },
});
// o Panteão: três aros de ouro que se abrem em eixos diferentes e um clarão
mxFx('ruxCoroa', {
  life: 0.8,
  build(K) { return { r: [0, 1, 2].map(i => K.solid(K.torus(1, 0.022, 64, 8), 0xffffff, { ink: false, rot: [1.1 + i * 0.5, i * 1.05, 0], mat: K.energy(i === 1 ? 0xff3a58 : 0xffc65a, { bands: 18, core: 0xffffff }) })), glow: K.glow(0xffb060, 10, { layer: 'back' }) }; },
  step(st, u) { st.r.forEach((g, i) => { g.scale.setScalar(20 + Ease.o(Math.min(1, u * 1.4)) * (150 + i * 40)); g.rotation.y += 0.07 * (i - 1.4); ruxOpacity(g, 1 - u * u); }); st.glow.scale.setScalar(Math.max(1, 420 * (1 - u))); },
});
// a máscara nascendo do que a vitrine engoliu
mxFx('ruxNasce', {
  life: 0.36,
  build(K, o) { return { g: ruxMask3D(K, o.c, { framed: true, ink: 3 }) }; },
  step(st, u) { st.g.rotation.set(0, (1 - Ease.o(u)) * 9, 0); st.g.scale.setScalar(0.01 + 40 * Math.sin(Math.PI * Math.min(1, u * 1.1))); },
});
