// 3DMatrix: o desenho dos poderes 3D (Three.js, contexto WebGL próprio). Os bonecos são 2D e vivem em z = 0; a cena 3D é
// desenhada em duas passadas na mesma câmera: a metade de TRÁS (z < 0) antes dos lutadores e a da FRENTE (z > 0) depois.
// O corte é o próprio alcance da câmera, então um aro passa de verdade por trás e pela frente do corpo.
// Só apresentação: lê a simulação e nunca escreve nela. Sem WebGL, cada poder sai em traço 2D projetado (def.wire).
//
//   mxActor('serafimAro', { build(K, E, F) → st, step(st, E, c), pose(st, E, c), end: 0.3, fade(st, k), free, shadow, mark, wire })
//       desenho de uma entidade da simulação. O grupo raiz segue E sozinho (posição, giro, escala), já interpolado.
//   mxBody('roux', { build(K, F, view) → st, step(st, F, c), pose(st, F, S, c) })
//       peça 3D presa a um lutador (hidra nas costas, máscaras em órbita). pose recebe o esqueleto S já interpolado e
//       também roda no boneco dos menus (c.M nulo, sem estado de luta).
//   mxFx('estilhaco', { life, build(K, o) → st, step(st, u, c) }) e MatrixView.fx('estilhaco', { x, y, z, ... })
//       efeito 3D solto (u de 0 a 1), em coordenadas da simulação.
//   c = { K, dt, t, M, G, alpha }
'use strict';

const MXV_FOV = 30;
const MXV_COST_SLOW = 8, MXV_COST_DROP = 15, MXV_COST_SUSTAIN = 14, MXV_SCALE_LOW = 0.6, MXV_FX_MAX = 48, MXV_CINE_FADE = 0.2;
const MXV_MANUAL = typeof location !== 'undefined' && /[?&]manual/.test(location.search);
const MXV_ACTORS = {}, MXV_BODIES = {}, MXV_FX = {};
function mxActor(kind, def) { MXV_ACTORS[kind] = def; }
function mxBody(id, def) { MXV_BODIES[id] = def; }
function mxFx(name, def) { MXV_FX[name] = def; }

const MatrixView = {
  T: null, gl: false, renderer: null, canvas: null, scene: null, camera: null, kit: null, mats: new Map(), glowTex: new Map(), gradTex: null,
  clocked: new Set(), actors: new Map(), bodies: new Map(), list: [], lights: [], cur: null, time: 0, scale: 1, slowN: 0, off: false, W: 0, H: 0,
  hasBack: false, lastCam: null, ms: 0, costT: 0, warned: new Set(),

  // ---------- começo ----------
  init() {
    try {
      if (typeof THREE === 'undefined' || typeof document === 'undefined') return;
      this.canvas = document.createElement('canvas');
      this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = false; });
      const r = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
      r.outputColorSpace = THREE.LinearSRGBColorSpace;
      r.setClearColor(0x000000, 0);
      this.renderer = r;
      this.buildScene(THREE);
      this.gl = true;
    } catch (err) { console.warn('3DMatrix: WebGL indisponível, os poderes saem em traço', err); this.gl = false; }
  },
  // cena sem WebGL (os testes montam os atores no Node)
  buildScene(T) {
    this.T = T;
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(MXV_FOV, 16 / 9, 10, 9000);
    const amb = new T.AmbientLight(0xffffff, 1.35), sun = new T.DirectionalLight(0xffffff, 1.9);
    sun.position.set(-0.45, 1, 0.9);
    this.scene.add(amb, sun);
    this.lights = [0, 1].map(() => { const L = new T.PointLight(0xffffff, 0, 1100, 1.6); this.scene.add(L); return { L, age: 1, life: 1, peak: 0 }; });
    this.gradTex = new T.DataTexture(new Uint8Array([98, 98, 98, 255, 182, 182, 182, 255, 255, 255, 255, 255]), 3, 1, T.RGBAFormat);
    this.gradTex.magFilter = this.gradTex.minFilter = T.NearestFilter; this.gradTex.needsUpdate = true;
    this.kit = mxKit(this);
  },

  reset() {
    if (!this.scene) return;
    for (const A of this.actors.values()) this.drop(A);
    for (const B of this.bodies.values()) this.drop(B);
    for (const X of this.list) this.drop(X);
    this.actors.clear(); this.bodies.clear(); this.list.length = 0; this.clocked.clear();
    for (const l of this.lights) { l.age = l.life = 1; l.L.intensity = 0; }
    this.off = false; this.slowN = 0; this.warned.clear();
  },
  active() { return this.gl && !this.off; },
  warn(what, err) { if (!this.warned.has(what)) { this.warned.add(what); console.warn(`3DMatrix: ${what} falhou`, err); } },

  // monta um ator com a raiz própria; falha de um não derruba os outros
  make(what, build) {
    const root = new this.T.Group(), A = { root, st: null, dead: false, age: 0 };
    root.rotation.order = 'ZYX';
    this.scene.add(root);
    this.cur = { root, swings: [] };
    try { A.st = build(this.kit) || {}; } catch (err) { this.warn(what, err); A.bad = true; }
    this.cur = null;
    root.traverse(o => { o.layers.enableAll(); });
    return A;
  },
  drop(A) {
    this.scene.remove(A.root);
    A.root.traverse(o => {
      if (o.geometry && !o.geometry.userData.rlvShared) o.geometry.dispose();
      const m = o.material;
      if (m && this.clocked.delete(m)) m.dispose();
      if (o.isInstancedMesh) o.dispose();
    });
  },

  ctx(G) { return { K: this.kit, dt: DT, t: this.time, M: G ? G.M : null, G, alpha: 1 }; },

  // ---------- um passo de 60 Hz ----------
  step(dt, G) {
    if (!this.scene || !G || !G.M) return;
    this.time += dt;
    const c = this.ctx(G), M = G.M, seen = new Set();
    for (const E of mxAll(M)) {
      const def = MXV_ACTORS[E.kind];
      if (!def || E.dead) continue;   // a morta fica na lista até o mundo andar (na cinemática ele não anda)
      seen.add(E.id);
      let A = this.actors.get(E.id);
      if (!A) {
        A = this.make(E.kind, K => def.build(K, E, M.fighters[E.slot]));
        A.def = def; A.E = E; A.now = this.poseOf(E); A.was = A.now;
        if (def.shadow) A.shade = this.shade(def.shadow);
        this.actors.set(E.id, A);
      }
      A.show = clamp((A.show === undefined ? 1 : A.show) + (this.offCine(M, E) ? -dt : dt) / MXV_CINE_FADE, 0, 1);
      A.E = E; A.was = A.now; A.now = this.poseOf(E);
      this.run(E.kind, A, () => { if (def.step) def.step(A.st, E, c); });
    }
    for (const [id, A] of this.actors) {
      if (seen.has(id)) continue;
      A.age += dt; A.was = A.now;
      const life = A.def.end !== undefined ? A.def.end : 0.25;
      if (A.age >= life || A.bad) { this.drop(A); if (A.shade) this.scene.remove(A.shade); this.actors.delete(id); continue; }
      const k = 1 - A.age / life;
      this.run(A.E.kind, A, () => { if (A.def.fade) A.def.fade(A.st, k, A.E, c); else A.fadeK = k; });
    }
    for (let i = 0; i < 2; i++) this.stepBody(G.views[i], M.fighters[i], c);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const X = this.list[i];
      X.age += dt;
      if (X.age >= X.life || X.bad) { this.drop(X); this.list.splice(i, 1); continue; }
      this.run(X.name, X, () => { if (X.def.step) X.def.step(X.st, X.age / X.life, c, X.o); });
    }
    for (const l of this.lights) { l.age += dt; l.L.intensity = l.age < l.life ? l.peak * (1 - l.age / l.life) * 7000 : 0; }
  },
  // durante um supremo, o poder que o OUTRO deixou no palco não pode tapar a cena: recolhe e volta quando ela acaba
  offCine(M, E) { return !!M.cine && M.cine.a !== E.slot; },
  run(what, A, f) { if (A.bad) return; try { f(); } catch (err) { this.warn(what, err); A.bad = true; A.root.visible = false; } },

  // peça presa a um lutador: vale para o id de verdade (o Roux possuído continua com as máscaras dele)
  bodyOf(view, F) {
    const id = mxBaseChar(F), def = MXV_BODIES[id];
    if (!def || !this.scene) return null;
    const key = view.mxBase || view;
    let B = this.bodies.get(key);
    if (B && B.id !== id) { this.drop(B); this.bodies.delete(key); B = null; }
    if (!B) { B = this.make('corpo de ' + id, K => def.build(K, F, view)); B.def = def; B.id = id; B.root.visible = false; this.bodies.set(key, B); }
    return B;
  },
  stepBody(view, F, c) {
    const B = view && this.bodyOf(view, F);
    if (B && B.def.step) this.run(B.id, B, () => B.def.step(B.st, F, c));
  },

  poseOf(E) {
    const R = mxEuler(E.rx, E.ry, E.rz), T = this.T, m = new T.Matrix4();
    // y da simulação é para baixo: espelha o eixo dos dois lados da matriz
    m.set(R[0], -R[1], R[2], 0, -R[3], R[4], -R[5], 0, R[6], -R[7], R[8], 0, 0, 0, 0, 1);
    return { p: new T.Vector3(E.x, -E.y, E.z), q: new T.Quaternion().setFromRotationMatrix(m), s: E.s === undefined ? 1 : E.s };
  },
  shade(r) {
    const K = this.kit, m = new this.T.Mesh(K.geo('quad', T => new T.PlaneGeometry(1, 1)), new this.T.MeshBasicMaterial({ map: rlvGlowTex(this), color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1); m.position.y = 1.5;
    this.scene.add(m);
    return m;
  },

  // ---------- efeitos soltos e luz ----------
  fx(name, o = {}) {
    const def = MXV_FX[name];
    if (!def || !this.active()) return null;
    if (this.list.length >= MXV_FX_MAX) this.drop(this.list.shift());
    const X = this.make(name, K => def.build(K, o));
    X.root.position.set(o.x || 0, -(o.y || 0), o.z || 0);
    Object.assign(X, { name, def, o, life: o.life || def.life || 0.5 });
    this.list.push(X);
    return X;
  },
  flash(x, y, z, rgb, peak = 1, life = 0.3) {
    const l = this.lights.reduce((a, b) => (a.age / a.life > b.age / b.life ? a : b));
    if (!l) return;
    l.L.position.set(x, -y, z); l.L.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255); l.age = 0; l.life = life; l.peak = peak;
  },

  // ---------- quadro ----------
  aim(cam, V) {
    const C = this.camera, half = (V.h / cam.s) / 2, d = half / Math.tan((MXV_FOV / 2) * DEG);
    C.aspect = V.w / V.h;
    C.position.set(cam.x - (cam.ox || 0) / cam.s, -(cam.y - (cam.oy || 0) / cam.s), d);
    C.rotation.set(0, 0, cam.rot || 0);
    this.lastCam = { x: C.position.x, y: C.position.y, d };
  },
  // interpola as raízes e chama os pose (uma vez por quadro, na passada de trás)
  place(G, alpha, skels) {
    const c = this.ctx(G); c.alpha = alpha;
    for (const m of this.clocked) m.uniforms.time.value = this.time;
    for (const A of this.actors.values()) {
      if (A.bad) continue;
      const show = A.show === undefined ? 1 : A.show;
      A.root.visible = show > 0;
      if (A.shade) A.shade.visible = show > 0;
      if (!show) continue;
      if (!A.def.free) {
        A.root.position.lerpVectors(A.was.p, A.now.p, alpha);
        A.root.quaternion.slerpQuaternions(A.was.q, A.now.q, alpha);
        A.root.scale.setScalar(lerp(A.was.s, A.now.s, alpha) * show * (A.fadeK === undefined ? 1 : A.fadeK) || 1e-4);
      }
      if (A.shade) {
        const p = A.root.position, k = clamp(1 - p.y / 520, 0.15, 1);
        A.shade.position.x = p.x; A.shade.position.z = p.z; A.shade.material.opacity = 0.4 * k * (A.fadeK === undefined ? 1 : A.fadeK);
      }
      this.run(A.E.kind, A, () => { if (A.def.pose) A.def.pose(A.st, A.E, c, skels); });
    }
    for (const B of this.bodies.values()) B.root.visible = false;
    for (let i = 0; i < 2; i++) {
      const v = G.views[i], F = G.M.fighters[i], B = v && this.bodyOf(v, F);
      if (!B || B.bad) continue;
      const S = skels[i], hide = S.P && S.P[PX.vis] < 0.05;
      B.root.visible = !hide;
      if (!hide) this.run(B.id, B, () => { if (B.def.pose) B.def.pose(B.st, F, S, c); });
    }
  },
  anything() {
    if (this.actors.size || this.list.length) return true;
    for (const B of this.bodies.values()) if (B.root.visible) return true;
    return false;
  },
  sizeTo(W, H) {
    const w = Math.max(2, Math.round(W * this.scale)), h = Math.max(2, Math.round(H * this.scale));
    if (w === this.W && h === this.H) return;
    this.W = w; this.H = h; this.renderer.setSize(w, h, false);
  },
  // uma passada: o plano da luta (distância d) separa as duas pelo near/far
  pass(ctx, V, layer) {
    const r = this.renderer, C = this.camera, k = this.scale, H = Display.H, d = this.lastCam.d;
    C.near = layer === 'back' ? d : Math.max(8, d * 0.06); C.far = layer === 'back' ? d + 6000 : d;
    C.updateProjectionMatrix();
    r.setViewport(V.x * k, (H - V.y - V.h) * k, V.w * k, V.h * k);
    r.setScissor(V.x * k, (H - V.y - V.h) * k, V.w * k, V.h * k);
    r.setScissorTest(true); r.autoClear = true;
    r.render(this.scene, C);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.canvas, V.x * k, V.y * k, V.w * k, V.h * k, V.x, V.y, V.w, V.h);
    ctx.restore();
  },
  // chamado pelo renderWorld com o ctx na câmera do mundo; skels = esqueletos interpolados
  draw(ctx, V, cam, layer, G, alpha, skels) {
    if (!G || !G.M || !G.M.fighters) return;
    if (!this.active()) { this.drawWire(ctx, G, cam, V, layer); return; }
    const t0 = performance.now();
    try {
      if (layer === 'back') { this.aim(cam, V); this.place(G, alpha, skels); this.hasBack = this.anything(); this.costT = 0; }
      if (!this.hasBack) return;
      if (layer === 'back') this.sizeTo(Display.W, Display.H);
      this.pass(ctx, V, layer);
      if (layer === 'front') this.drawMarks(ctx, G);
    } catch (err) { console.warn('3DMatrix desligado depois de um erro', err); this.gl = false; return; }
    this.costT += performance.now() - t0;
    if (layer === 'front') this.watchCost(this.costT);
  },
  watchCost(ms) {
    this.ms = this.ms * 0.9 + ms * 0.1;
    if (MXV_MANUAL) return;
    this.slowN = ms > (this.scale === 1 ? MXV_COST_SLOW : MXV_COST_DROP) ? this.slowN + 1 : 0;
    if (this.slowN < MXV_COST_SUSTAIN) return;
    this.slowN = 0;
    if (this.scale === 1) this.scale = MXV_SCALE_LOW; else this.off = true;
  },

  // onde o poder corta o plano da luta: brasa na cor dele (def.mark), para o perigo ser lido de relance
  drawMarks(ctx, G) {
    for (const A of this.actors.values()) {
      const E = A.E, sim = MXK[E.kind];
      if (!A.def.mark || E.dead || A.age > 0 || this.offCine(G.M, E) || !sim.slice || (sim.active && !sim.active(E, G.M))) continue;
      this.marks(ctx, sim.slice(E, G.M.fighters[E.slot], G.M), A.def.mark);
    }
  },
  marks(ctx, slice, rgb) {
    if (!slice.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const [w, a, c] of [[3.2, 0.16, rgb], [1.5, 0.38, rgb], [0.5, 0.85, '255,255,255']]) {
      ctx.strokeStyle = `rgba(${c},${a})`;
      for (const q of slice) { ctx.lineWidth = Math.max(1.5, q[4] * w); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2] + 0.01, q[3]); ctx.stroke(); }
    }
    ctx.restore();
  },
  // sem WebGL: linhas 3D (def.wire(E, M) → [[ponto da simulação, ...], ...]) em perspectiva, cada metade na sua passada
  drawWire(ctx, G, cam, V, layer) {
    const list = mxAll(G.M);
    if (!list.length) return;
    const d = (V.h / cam.s) / 2 / Math.tan((MXV_FOV / 2) * DEG), cx = cam.x - cam.ox / cam.s, cy = cam.y - cam.oy / cam.s, front = layer === 'front';
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    for (const E of list) {
      const def = MXV_ACTORS[E.kind];
      if (E.dead || !def || !def.wire || this.offCine(G.M, E)) continue;
      const seg = [];
      for (const line of def.wire(E, G.M)) for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1], z = (a[2] + b[2]) / 2;
        if ((z > 0) !== front) continue;
        const pa = d / Math.max(60, d - a[2]), pb = d / Math.max(60, d - b[2]);
        seg.push([cx + (a[0] - cx) * pa, cy + (a[1] - cy) * pa, cx + (b[0] - cx) * pb, cy + (b[1] - cy) * pb, pa]);
      }
      // primeiro todo o contorno, depois toda a cor: a ponta preta de um pedaço não corta a cor do vizinho
      for (const [w, style] of [[9, '#0b0b10'], [5, `rgb(${def.mark || '255,255,255'})`]]) {
        ctx.strokeStyle = style;
        for (const q of seg) { ctx.lineWidth = w * q[4]; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke(); }
      }
      if (front && def.mark && MXK[E.kind].slice) this.marks(ctx, MXK[E.kind].slice(E, G.M.fighters[E.slot], G.M), def.mark);
    }
    ctx.restore();
  },

  // boneco dos menus: a peça 3D do lutador na escala do cartão. Chamar com 'back' antes do corpo e 'front' depois
  drawPuppet(ctx, view, F, S, x, y, k, layer) {
    if (!this.active() || !MXV_BODIES[mxBaseChar(F)]) return;
    try {
      const B = this.bodyOf(view, F), W = Display.W, H = Display.H, V = { x: 0, y: 0, w: W, h: H };
      if (!B || B.bad) return;
      if (layer === 'back') {
        this.time += DT;
        this.sizeTo(W, H);
        for (const m of this.clocked) m.uniforms.time.value = this.time;
        const c = this.ctx(null);
        this.run(B.id, B, () => { if (B.def.step) B.def.step(B.st, F, c); if (B.def.pose) B.def.pose(B.st, F, S, c); });
      }
      this.aim({ x: (W / 2 - x) / k, y: (H / 2 - y) / k, s: k, ox: 0, oy: 0, rot: 0 }, V);
      const shown = this.scene.children.filter(o => o.isGroup && o.visible);
      for (const o of shown) o.visible = false;
      B.root.visible = true;
      this.pass(ctx, V, layer);
      B.root.visible = false;
      for (const o of shown) o.visible = o !== B.root;
    } catch (err) { console.warn('3DMatrix desligado depois de um erro', err); this.gl = false; }
  },
  info() { return `3DMatrix ${this.gl ? (this.off ? 'desligado (lento)' : 'ligado') : 'em traço'} ${this.actors.size} poderes ${this.list.length} efeitos ${this.ms.toFixed(1)} ms`; },
};

// ---------- posse: o corpo do dono do golpe ----------
// enquanto F.char é outro, a vista daquele lutador desenha (F.mxHost); cada vista emprestada fica guardada na de casa
function mxViewOf(F, view) {
  const home = view.mxBase || view;
  if (F.char === home.mxChar || (!home.mxChar && !F.mxHost)) return home;
  if (!F.mxHost) return home;
  if (!home.mxChar) home.mxChar = F.mxHost.base;
  home.mxGuests = home.mxGuests || {};
  let v = home.mxGuests[F.char];
  if (!v) { v = home.mxGuests[F.char] = makeFighterView(F, home.slot); v.mxBase = home; }
  return v;
}
// antes da apresentação do quadro: troca a vista do slot quando a posse começa ou acaba
function mxSyncViews(G) {
  for (let i = 0; i < 2; i++) {
    const F = G.M.fighters[i], old = G.views[i], v = mxViewOf(F, old);
    if (v === old) continue;
    v.face = F.face; v.lastX = F.x; v.prevVx = F.vx;
    if (v.S) v.setChar(F);           // recomeça no lugar certo: a vista guardada parou onde o último golpe acabou
    v.flash = 0.8; v.hurt = old.hurt; v.wounds = old.wounds;
    G.views[i] = v;
  }
}

// ---------- corpo fora do plano ----------
// F.mxZ (unidades, > 0 perto da câmera): um poder que carrega alguém em volta de si escreve a cada quadro (o furacão do
// Emiscero). Só muda o desenho: a perspectiva encolhe ou aumenta o corpo 2D e a ordem passa para trás ou para a frente
function mxDepthOf(F) { const z = (F && F.mxZ) || 0; return z < -MX_SLAB ? -1 : z > MX_SLAB ? 1 : 0; }
function mxAtDepth(ctx, V, cam, F, draw) {
  const z = (F && F.mxZ) || 0;
  if (!z) { draw(); return; }
  const d = V.h / cam.s / 2 / Math.tan((MXV_FOV / 2) * DEG), p = d / Math.max(d * 0.3, d - z);
  const cx = cam.x - cam.ox / cam.s, cy = cam.y - cam.oy / cam.s;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(p, p); ctx.translate(-cx, -cy);
  draw();
  ctx.restore();
}
