// Motor 4.0 (Kairos): peças 3D com física (Three.js, InstancedMesh). Lascas, pedras, gotas, ankhs: giram de verdade,
// quicam no chão e nas paredes e vêm para cima da câmera. Sombreado em dois tons com contorno de tinta (casca
// invertida) para combinar com o traço do jogo. Só apresentação.
'use strict';

const K4_DEBRIS_CAP = 140;
const K4_DEBRIS_GRAV = 1900;
const K4_DEBRIS_REST = 0.38;
const K4_DEBRIS_SLIDE = 0.72;
const K4_DEBRIS_FADE = 0.22;    // último trecho da vida em que a peça encolhe
const K4_OUTLINE = 1.2;         // tamanho da casca de tinta
const K4_FOV = 30;
const K4_CLICK_PER_STEP = 2;    // cliques de lasca por passo, no máximo (uma chuva de peças não metralha)
const K4_CLICK_MIN_VY = 140;    // velocidade de queda mínima para o primeiro pouso soar

const DEBRIS_SHAPES = {
  shard: T => { const g = new T.OctahedronGeometry(0.62, 0); g.scale(0.5, 1.15, 0.28); return g; },
  rock: T => new T.IcosahedronGeometry(0.58, 0),
  plank: T => new T.BoxGeometry(1.5, 0.26, 0.5),
  tile: T => new T.BoxGeometry(1, 1, 0.16),
  drop: T => { const g = new T.SphereGeometry(0.42, 7, 6); g.scale(0.8, 1.3, 0.8); return g; },
  feather: T => {
    const s = new T.Shape();
    s.moveTo(0, -0.9); s.quadraticCurveTo(0.42, -0.2, 0.2, 0.55); s.quadraticCurveTo(0.05, 0.9, 0, 0.95);
    s.quadraticCurveTo(-0.28, 0.45, -0.3, -0.05); s.quadraticCurveTo(-0.28, -0.5, 0, -0.9);
    return new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
  },
  ankh: T => {
    const s = new T.Shape();
    s.moveTo(-0.13, -1); s.lineTo(0.13, -1); s.lineTo(0.13, -0.05); s.lineTo(0.62, -0.05); s.lineTo(0.62, 0.17); s.lineTo(0.2, 0.17);
    s.absellipse(0, 0.62, 0.34, 0.5, -1.0, Math.PI + 1.0, false, 0);
    s.lineTo(-0.2, 0.17); s.lineTo(-0.62, 0.17); s.lineTo(-0.62, -0.05); s.lineTo(-0.13, -0.05); s.closePath();
    const hole = new T.Path();
    hole.absellipse(0, 0.62, 0.17, 0.3, 0, TAU, true, 0);
    s.holes.push(hole);
    return new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 8 });
  },
};

const Debris = {
  T: null, scene: null, camera: null, kinds: {}, total: 0, dummy: null, toon: null, ink: null, clicks: 0,

  init(T) {
    this.T = T;
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(K4_FOV, 16 / 9, 10, 6000);
    this.scene.add(new T.AmbientLight(0xffffff, 1.5));
    const sun = new T.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-0.5, 1, 0.8);
    this.scene.add(sun);
    const ramp = new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255]);
    const grad = new T.DataTexture(ramp, 2, 1, T.RGBAFormat);
    grad.magFilter = grad.minFilter = T.NearestFilter;
    grad.needsUpdate = true;
    this.toon = new T.MeshToonMaterial({ gradientMap: grad, color: 0xffffff });
    this.ink = new T.MeshBasicMaterial({ color: 0x0b0b10, side: T.BackSide });
    this.dummy = new T.Object3D();
    for (const k in DEBRIS_SHAPES) this.defineKind(k, DEBRIS_SHAPES[k]);
  },

  // lutador ou cenário registra uma forma própria: Kairos.defineKind('coroa', T => geometria)
  defineKind(name, build) {
    if (!this.T) { DEBRIS_SHAPES[name] = build; return; }
    if (this.kinds[name]) return;
    const T = this.T;
    let geo;
    try { geo = build(T); } catch (err) { console.warn(`Kairos: forma ${name} inválida`, err); return; }
    geo.center();
    const mesh = new T.InstancedMesh(geo, this.toon, K4_DEBRIS_CAP);
    const hull = new T.InstancedMesh(geo, this.ink, K4_DEBRIS_CAP);
    mesh.count = hull.count = 0;
    mesh.frustumCulled = hull.frustumCulled = false;
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(K4_DEBRIS_CAP * 3), 3);
    this.scene.add(hull); this.scene.add(mesh);
    this.kinds[name] = { mesh, hull, items: [] };
  },

  reset() {
    for (const k in this.kinds) { const K = this.kinds[k]; K.items.length = 0; K.mesh.count = K.hull.count = 0; }
    this.total = 0;
  },

  // burst em (x, y) do mundo: dir/spread em graus (como Particles), z joga para perto da câmera
  burst(kind, x, y, n, o = {}) {
    const K = this.kinds[kind] || this.kinds.rock;
    if (!K) return;
    const R = Math.random;
    const speed = o.speed !== undefined ? o.speed : 620, spread = o.spread !== undefined ? o.spread : 140;
    const dir = (o.dir !== undefined ? o.dir : -90) * DEG;
    const color = new this.T.Color();
    for (let i = 0; i < n; i++) {
      if (K.items.length >= K4_DEBRIS_CAP) K.items.shift();
      const a = dir + (R() - 0.5) * spread * DEG, v = speed * (0.45 + R() * 0.75);
      const size = (o.size || 12) * (0.6 + R() * 0.8);
      const c = Array.isArray(o.colors) ? o.colors[(R() * o.colors.length) | 0] : (o.color !== undefined ? o.color : 0x8a8a90);
      // [r, g, b] de 0 a 255 (como o Carcereiro passa) vira cor sRGB, igual ao hexadecimal; THREE.Color.set não aceita lista
      if (Array.isArray(c)) color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, this.T.SRGBColorSpace);
      else color.set(c);
      K.items.push({
        x, y: -y, z: (o.z !== undefined ? o.z : 60) * R(),
        vx: Math.cos(a) * v, vy: -Math.sin(a) * v, vz: (o.vz !== undefined ? o.vz : 340) * R(),
        rx: R() * TAU, ry: R() * TAU, rz: R() * TAU,
        wx: (R() - 0.5) * 18, wy: (R() - 0.5) * 18, wz: (R() - 0.5) * 18,
        size, age: 0, life: (o.life || 1.5) * (0.7 + R() * 0.6),
        r: color.r, g: color.g, b: color.b,
        grav: o.grav !== undefined ? o.grav : K4_DEBRIS_GRAV, floats: !!o.floats,
        onLand: o.onLand || null,
      });
    }
  },

  step(dt) {
    const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 1e9;
    let total = 0;
    this.clicks = 0;
    for (const k in this.kinds) {
      const K = this.kinds[k], L = K.items;
      for (let i = L.length - 1; i >= 0; i--) {
        const q = L[i];
        q.age += dt;
        if (q.age >= q.life) { L.splice(i, 1); continue; }
        q.vy -= q.grav * dt;
        if (q.floats) { q.vx *= 0.985; q.vy *= 0.985; q.vz *= 0.985; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        q.rx += q.wx * dt; q.ry += q.wy * dt; q.rz += q.wz * dt;
        const floor = q.size * 0.4;
        if (q.y < floor && !q.floats) {
          q.y = floor;
          if (q.onLand) { q.onLand(q.x, q); q.onLand = null; }
          if (!q.landed) { q.landed = true; this.click(q, k); }
          q.vy = Math.abs(q.vy) * K4_DEBRIS_REST;
          q.vx *= K4_DEBRIS_SLIDE; q.vz *= K4_DEBRIS_SLIDE;
          q.wx *= 0.55; q.wy *= 0.55; q.wz *= 0.55;
          if (q.vy < 60) q.vy = 0;
        }
        if (Math.abs(q.x) > wall) { q.x = Math.sign(q.x) * wall; q.vx *= -K4_DEBRIS_REST; }
      }
      total += L.length;
      this.sync(K);
    }
    this.total = total;
  },

  // som do primeiro pouso de cada peça (sfx-relevo.js, debrisClick), com o timbre da forma e o x do mundo
  click(q, kind) {
    if (this.clicks >= K4_CLICK_PER_STEP || -q.vy < K4_CLICK_MIN_VY || typeof Sound === 'undefined') return;
    this.clicks++;
    Sound.sfx('debrisClick', Math.min(0.8, 0.2 + -q.vy / 2400) * Math.min(1.2, q.size / 14), { x: q.x, kind, size: q.size });
  },

  sync(K) {
    const d = this.dummy, L = K.items;
    K.mesh.count = K.hull.count = L.length;
    if (!L.length) return;
    for (let i = 0; i < L.length; i++) {
      const q = L[i], left = 1 - q.age / q.life;
      const s = q.size * (left < K4_DEBRIS_FADE ? left / K4_DEBRIS_FADE : 1);
      d.position.set(q.x, q.y, q.z);
      d.rotation.set(q.rx, q.ry, q.rz);
      d.scale.setScalar(s);
      d.updateMatrix();
      K.mesh.setMatrixAt(i, d.matrix);
      d.scale.setScalar(s * K4_OUTLINE);
      d.updateMatrix();
      K.hull.setMatrixAt(i, d.matrix);
      K.mesh.instanceColor.setXYZ(i, q.r, q.g, q.b);
    }
    K.mesh.instanceMatrix.needsUpdate = true;
    K.hull.instanceMatrix.needsUpdate = true;
    K.mesh.instanceColor.needsUpdate = true;
  },

  // câmera 3D encaixada na do jogo: em z = 0 uma unidade do mundo cai no mesmo pixel do canvas 2D
  aim(cam, V) {
    const C = this.camera, half = (V.h / cam.s) / 2;
    const d = half / Math.tan((K4_FOV / 2) * DEG);
    C.aspect = V.w / V.h;
    C.position.set(cam.x - cam.ox / cam.s, -(cam.y - cam.oy / cam.s), d);
    C.rotation.set(0, 0, cam.rot);
    C.near = d * 0.2; C.far = d * 3;
    C.updateProjectionMatrix();
  },
};
