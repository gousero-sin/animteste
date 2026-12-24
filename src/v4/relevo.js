// RELEVO: a camada 3D dos cenários (Three.js). Peças de verdade em perspectiva, atrás da luta (z < 0) e entre a luta
// e a câmera (z > 0), com neblina de distância, clima volumétrico que os golpes empurram, luz dos impactos acendendo o
// cenário e objetos que balançam quando a luta passa perto. Só apresentação: a simulação nunca lê nada daqui e, sem
// WebGL (ou com a opção CENÁRIO 3D desligada), o cenário 2D continua inteiro.
//
// Eixos para quem escreve um cenário (src/relevo/<id>.js): x igual ao dos lutadores, y PARA CIMA (chão em 0, o
// contrário do y do jogo) e z em profundidade (negativo = atrás do plano da luta, positivo = perto da câmera).
'use strict';

const RLV_FOV = 30;                 // mesmo campo de visão do Debris: em z = 0 uma unidade cai no mesmo pixel do canvas 2D
const RLV_LIGHTS = 3;               // luzes de impacto (fixas: mudar a contagem recompilaria os shaders)
const RLV_COST_SLOW = 7, RLV_COST_DROP = 14, RLV_COST_SUSTAIN = 12; // ms por quadro (as duas passadas juntas)
const RLV_SCALE_LOW = 0.6;
const RLV_LIGHT_K = 7000;          // intensidade (candela do Three.js) por unidade de força da luz de impacto
const RLV_BACK = 1, RLV_FRONT = 2;  // camadas do Three.js
const RLV_MANUAL = typeof location !== 'undefined' && /[?&]manual/.test(location.search);
// contextos de teste (vm) podem não ter location nem URLSearchParams
const RLV_QUERY = typeof location !== 'undefined' && typeof URLSearchParams !== 'undefined' ? new URLSearchParams(location.search).get('relevo') : null;

// formas do clima volumétrico
const RLV_AIR = {
  snow: { geo: T => new T.IcosahedronGeometry(0.5, 0), size: 5, fall: 70, sway: 26, spin: 1, mat: 'basic', color: 0xffffff },
  rain: { geo: T => new T.BoxGeometry(0.06, 1, 0.06), size: 34, fall: 1500, sway: 0, spin: 0, mat: 'fade', color: 0xdfe6ff, opacity: 0.38, streak: true },
  ember: { geo: T => new T.OctahedronGeometry(0.5, 0), size: 4, fall: -70, sway: 40, spin: 4, mat: 'add', color: 0xff8a3a },
  spark: { geo: T => new T.OctahedronGeometry(0.5, 0), size: 3, fall: -30, sway: 60, spin: 6, mat: 'add', color: 0xbfe8ff },
  mote: { geo: T => new T.IcosahedronGeometry(0.5, 0), size: 3, fall: -8, sway: 18, spin: 0, mat: 'add', color: 0xfff2c8, opacity: 0.5 },
  bubble: { geo: T => new T.SphereGeometry(0.5, 8, 6), size: 6, fall: -90, sway: 22, spin: 0, mat: 'fade', color: 0xd8fbff, opacity: 0.35 },
  petal: {
    geo: T => {
      const s = new T.Shape();
      s.moveTo(0, -0.5); s.quadraticCurveTo(0.45, -0.1, 0, 0.5); s.quadraticCurveTo(-0.45, -0.1, 0, -0.5);
      return new T.ShapeGeometry(s);
    }, size: 9, fall: 55, sway: 70, spin: 3, mat: 'toon2', color: 0xf3b6c8,
  },
  leaf: {
    geo: T => {
      const s = new T.Shape();
      s.moveTo(0, -0.6); s.quadraticCurveTo(0.32, 0, 0, 0.6); s.quadraticCurveTo(-0.32, 0, 0, -0.6);
      return new T.ShapeGeometry(s);
    }, size: 12, fall: 80, sway: 60, spin: 3, mat: 'toon2', color: 0x6f8f4a,
  },
  ash: { geo: T => new T.PlaneGeometry(1, 0.7), size: 5, fall: 30, sway: 40, spin: 3, mat: 'toon2', color: 0x4a4648 },
};

// modelos feitos no Blender (tools/relevo/exportar.py → assets/relevo/modelos.js): dados crus, decodificados na 1ª vez
// Corpo texturizado (peça com tex= no exportador): traz UV (uv) e o atlas assado no Blender (tex, data URI WebP/PNG),
// sem cor nos vértices (branco); o material toon multiplica textura × cor do vértice × tint.
const RelevoModels = {
  data: {}, geos: {}, imgs: {},
  add(name, d) {
    if (this.geos[name]) this.dispose(name);
    this.data[name] = d;
    delete this.imgs[name];
    // a imagem começa a decodificar já (o script dos modelos carrega com a página): pronta antes da 1ª luta
    const src = d && d.corpo && d.corpo.tex;
    if (src && typeof Image !== 'undefined') { const img = new Image(); img.decoding = 'async'; img.src = src; this.imgs[name] = img; }
  },
  has(name) { return !!this.data[name]; },
  // { corpo, luz, box, tex }: BufferGeometry com posição, normal, cor (sRGB 0..1) e UV; tex = textura do corpo (ou
  // null). A mesma geometria e a mesma textura servem a todos os usos e cenários (descarte só em dispose)
  get(T, name) {
    if (this.geos[name]) return this.geos[name];
    const d = this.data[name];
    if (!d) return null;
    const out = { corpo: rlvDecode(T, d.corpo), luz: rlvDecode(T, d.luz), box: (d.corpo || d.luz).box, tex: null };
    if (out.corpo) rlvInkNormals(T, out.corpo);
    if (out.corpo && d.corpo.tex) out.tex = rlvModelTex(T, name, d.corpo, this.imgs[name]);
    this.geos[name] = out;
    return out;
  },
  // solta geometria, textura e materiais de um modelo (trocar o modelo em tempo de execução; o fim de cenário não chama)
  dispose(name) {
    const M = this.geos[name];
    delete this.geos[name];
    if (!M) return;
    if (M.corpo) M.corpo.dispose();
    if (M.luz) M.luz.dispose();
    if (!M.tex) return;
    M.tex.map.dispose(); M.tex.ph.dispose();
    for (const m of M.tex.mats) m.dispose();
    if (typeof Relevo !== 'undefined') for (const [k, m] of Relevo.mats) if (M.tex.mats.includes(m)) Relevo.mats.delete(k);
  },
};

let rlvTexGen = 0;
// textura do corpo: enquanto a imagem não decodifica (ou sem DOM, nos testes) o material usa um pixel da cor média
// do atlas; quando ela chega, troca o map de todos os materiais do modelo (mesmo programa, sem recompilar).
// Cor sem conversão (NoColorSpace): o byte da textura vale como a cor dos vértices (o jogo não usa ColorManagement).
function rlvModelTex(T, name, d, pre) {
  const a = d.avg || [200, 200, 200];
  const ph = new T.DataTexture(new Uint8Array([a[0], a[1], a[2], 255]), 1, 1, T.RGBAFormat);
  ph.needsUpdate = true;
  const map = new T.Texture();
  map.colorSpace = T.NoColorSpace;
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;   // atlas em potência de 2: mipmaps evitam o chuvisco ao longe
  map.generateMipmaps = true;
  const R = typeof Relevo !== 'undefined' ? Relevo.renderer : null;
  map.anisotropy = R ? Math.min(4, R.capabilities.getMaxAnisotropy()) : 1;
  map.name = name;
  const t = { map, ph, ready: false, mats: [], gen: ++rlvTexGen };
  const img = pre || (typeof Image !== 'undefined' ? new Image() : null);
  if (!img) return t;
  const done = () => {
    if (t.ready || !img.naturalWidth) return;
    map.image = img; map.needsUpdate = true; t.ready = true;
    for (const m of t.mats) m.map = map;
  };
  if (img.complete && img.naturalWidth) done();
  else {
    img.onload = done;
    img.onerror = () => console.warn(`Relevo: textura de ${name} não decodificou; fica a cor média`);
    if (!img.src) img.src = d.tex;
  }
  return t;
}

function rlvBytes(b64) {
  if (typeof atob === 'function') { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  // sem atob (contexto de teste): decodificação direta
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', map = new Uint8Array(128);
  for (let i = 0; i < 64; i++) map[A.charCodeAt(i)] = i;
  const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0, out = new Uint8Array((b64.length / 4) * 3 - pad);
  for (let i = 0, j = 0; i < b64.length; i += 4) {
    const n = (map[b64.charCodeAt(i)] << 18) | (map[b64.charCodeAt(i + 1)] << 12) | (map[b64.charCodeAt(i + 2)] << 6) | map[b64.charCodeAt(i + 3)];
    if (j < out.length) out[j++] = (n >> 16) & 255;
    if (j < out.length) out[j++] = (n >> 8) & 255;
    if (j < out.length) out[j++] = n & 255;
  }
  return out;
}

// DEFLATE cru (RFC 1951), síncrono: o bundle comprime os buffers dos modelos (exportar.py, bundle) e o jogo abre por
// file:// sem fetch nem DecompressionStream síncrono. Huffman canônico decodificado bit a bit (como o puff.c do zlib);
// `size` (tamanho esperado) só reserva memória.
const RLV_LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const RLV_LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const RLV_DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const RLV_DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const RLV_CLORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function rlvHuff(len, n) {
  const count = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(n);
  for (let i = 0; i < n; i++) count[len[i]]++;
  count[0] = 0;
  for (let i = 1; i < 15; i++) offs[i + 1] = offs[i] + count[i];
  for (let i = 0; i < n; i++) if (len[i]) sym[offs[len[i]]++] = i;
  return { count, sym };
}
function rlvInflate(src, size) {
  let out = new Uint8Array(size || src.length * 4), n = 0, pos = 0, bb = 0, bc = 0;
  const room = k => { if (n + k <= out.length) return; let L = out.length * 2; while (L < n + k) L *= 2; const o = new Uint8Array(L); o.set(out); out = o; };
  const bits = k => {
    while (bc < k) { if (pos >= src.length) throw new Error('Relevo: dado comprimido truncado'); bb |= src[pos++] << bc; bc += 8; }
    const v = bb & ((1 << k) - 1); bb >>>= k; bc -= k; return v;
  };
  const dec = h => {
    let code = 0, first = 0, idx = 0;
    for (let len = 1; len < 16; len++) {
      code |= bits(1);
      const c = h.count[len];
      if (code - c < first) return h.sym[idx + code - first];
      idx += c; first += c; first <<= 1; code <<= 1;
    }
    throw new Error('Relevo: código Huffman inválido');
  };
  let fixL = null, fixD = null, last = 0;
  while (!last) {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      bb = 0; bc = 0;
      const L = src[pos] | (src[pos + 1] << 8); pos += 4;
      room(L); out.set(src.subarray(pos, pos + L), n); n += L; pos += L;
      continue;
    }
    let hl, hd;
    if (type === 1) {
      if (!fixL) {
        const l = new Uint8Array(288);
        for (let i = 0; i < 288; i++) l[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
        fixL = rlvHuff(l, 288); fixD = rlvHuff(new Uint8Array(30).fill(5), 30);
      }
      hl = fixL; hd = fixD;
    } else if (type === 2) {
      const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Uint8Array(19), ln = new Uint8Array(nl + nd);
      for (let i = 0; i < nc; i++) cl[RLV_CLORD[i]] = bits(3);
      const hc = rlvHuff(cl, 19);
      for (let i = 0; i < nl + nd;) {
        const s = dec(hc);
        if (s < 16) { ln[i++] = s; continue; }
        let rep = 0, v = 0;
        if (s === 16) { v = ln[i - 1]; rep = 3 + bits(2); } else if (s === 17) rep = 3 + bits(3); else rep = 11 + bits(7);
        while (rep--) ln[i++] = v;
      }
      hl = rlvHuff(ln.subarray(0, nl), nl); hd = rlvHuff(ln.subarray(nl), nd);
    } else throw new Error('Relevo: bloco deflate inválido');
    for (;;) {
      const s = dec(hl);
      if (s < 256) { room(1); out[n++] = s; continue; }
      if (s === 256) break;
      const L = RLV_LBASE[s - 257] + bits(RLV_LEXT[s - 257]), ds = dec(hd), D = RLV_DBASE[ds] + bits(RLV_DEXT[ds]);
      room(L);
      for (let k = 0; k < L; k++, n++) out[n] = out[n - D];
    }
  }
  return n === out.length ? out : out.slice(0, n);
}

function rlvDecode(T, d) {
  if (!d) return null;
  // d.z: buffers comprimidos (deflate cru) pelo bundle; tamanhos esperados vêm de v e t
  const B = (b64, size) => (d.z ? rlvInflate(rlvBytes(b64), size) : rlvBytes(b64));
  // corpo texturizado não grava cor (é toda branca): sem "c", a cor é 1
  const pb = B(d.p, d.v * 6), nb = B(d.n, d.v * 3), cb = d.c ? B(d.c, d.v * 3) : null, ib = B(d.i, d.t * 3 * (d.i32 ? 4 : 2));
  const pv = new DataView(pb.buffer), n = d.v, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) {
    pos[i] = pv.getInt16(i * 2, true) * d.s;
    nrm[i] = ((nb[i] << 24) >> 24) / 127;
    col[i] = cb ? cb[i] / 255 : 1;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.BufferAttribute(nrm, 3));
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  if (d.uv) {
    // UV quantizado em Uint16 (0..65535 → 0..1), origem embaixo à esquerda como no Blender (flipY da textura)
    const ub = B(d.uv, d.v * 4), uv16 = new DataView(ub.buffer), uv = new Float32Array(n * 2);
    for (let i = 0; i < n * 2; i++) uv[i] = uv16.getUint16(i * 2, true) / 65535;
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  }
  const iv = new DataView(ib.buffer), m = d.t * 3;
  const idx = d.i32 ? new Uint32Array(m) : new Uint16Array(m);
  for (let i = 0; i < m; i++) idx[i] = d.i32 ? iv.getUint32(i * 4, true) : iv.getUint16(i * 2, true);
  geo.setIndex(new T.BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  geo.userData.rlvShared = true; // cache entre cenários: trocar de cenário não descarta
  return geo;
}

const Relevo = {
  T: null, gl: false, renderer: null, canvas: null, scene: null, camera: null,
  defs: {}, cur: null, kit: null, scale: 1, slowN: 0, off: false, W: 0, H: 0,
  hitLights: [], sun: null, amb: null, gradTex: null, mats: new Map(), glowTex: new Map(),
  costT: 0, lastCam: null, time: 0, stats: { ms: 0, objs: 0, air: 0 },

  // ---------- registro ----------
  // def: { fog, light, air: [...], build(R) → estado, step(R, st, dt, t, G), onEvent(R, st, e, G), hitLight: [r, g, b] }
  define(id, def) { this.defs[id] = def; },

  enabled() {
    if (RLV_QUERY === '0') return false;
    if (RLV_QUERY === '1') return true;
    return typeof Settings === 'undefined' || Settings.data.relevo !== false;
  },

  // ---------- WebGL próprio (contexto separado do pós do Kairos, para não redimensionar o mesmo buffer duas vezes) ----------
  init() {
    try {
      if (typeof THREE === 'undefined' || typeof document === 'undefined') return;
      const T = THREE;
      this.T = T;
      this.canvas = document.createElement('canvas');
      this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = false; });
      const r = new T.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
      r.outputColorSpace = T.LinearSRGBColorSpace;
      r.setClearColor(0x000000, 0);
      this.renderer = r;
      this.buildScene(T);
      this.gl = true;
    } catch (err) {
      console.warn('Relevo: WebGL indisponível, cenários seguem em 2D', err);
      this.gl = false;
    }
  },

  // cena, câmera e luzes; separado do init para os testes montarem cenários no Node sem WebGL
  buildScene(T) {
    this.T = T;
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(RLV_FOV, 16 / 9, 10, 9000);
    this.amb = new T.AmbientLight(0xffffff, 1.3);
    this.sun = new T.DirectionalLight(0xffffff, 2.0);
    this.sun.position.set(-0.5, 1, 0.8);
    this.scene.add(this.amb, this.sun);
    this.hitLights = [];
    for (let i = 0; i < RLV_LIGHTS; i++) {
      const L = new T.PointLight(0xffffff, 0, 900, 1.6);
      L.layers.enableAll();
      this.scene.add(L);
      this.hitLights.push({ L, age: 1, life: 1, peak: 0 });
    }
    this.amb.layers.enableAll(); this.sun.layers.enableAll();
    const ramp = new Uint8Array([105, 105, 105, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
    this.gradTex = new T.DataTexture(ramp, 3, 1, T.RGBAFormat);
    this.gradTex.magFilter = this.gradTex.minFilter = T.NearestFilter;
    this.gradTex.needsUpdate = true;
    this.kit = rlvKit(this);
  },

  // ---------- ciclo da partida ----------
  // monta o cenário atual (G.stage) do zero; chamado pelo Kairos.reset no começo de cada partida
  reset() {
    if (!this.scene) return;
    this.off = false; this.slowN = 0;
    const stage = typeof G !== 'undefined' ? G.stage : null;
    const id = stage && stage.id;
    if (this.cur && this.cur.id === id) { this.restart(); return; }
    this.clear();
    const def = id && this.defs[id];
    if (!def) return;
    this.start(id, def, stage);
  },

  start(id, def, stage) {
    const T = this.T, K = this.kit;
    const root = new T.Group();
    this.scene.add(root);
    this.cur = { id, def, root, st: null, air: [], swings: [], t: 0, stage };
    this.applyLook(def, stage);
    try {
      this.cur.st = def.build ? def.build(K) || {} : {};
      for (const a of def.air || []) this.cur.air.push(rlvAir(this, a));
    } catch (err) {
      console.warn(`Relevo: cenário ${id} falhou ao montar`, err);
      this.clear();
      return;
    }
    this.restart();
    this.survey();
  },

  // quais camadas têm algo para desenhar: camada vazia não gasta render nem cópia
  survey() {
    const C = this.cur;
    if (!C) return;
    C.has = [false, false];
    C.root.traverse(o => {
      // peça presa a um grupo depois do place (g.add direto) nasce na camada 0, que nenhum passe desenha: herda do pai
      if (o.layers.mask === 1 && o.parent && o.parent !== C.root && !o.isLight) o.layers.mask = o.parent.layers.mask;
      if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine) || (o.isInstancedMesh && o.count === 0)) return;
      if (o.layers.isEnabled(RLV_BACK)) C.has[0] = true;
      if (o.layers.isEnabled(RLV_FRONT)) C.has[1] = true;
    });
  },

  // nova luta no mesmo cenário: só zera o que se mexe
  restart() {
    const C = this.cur;
    if (!C) return;
    for (const L of this.hitLights) { L.L.intensity = 0; L.age = L.life = 1; }
    for (const s of C.swings) { s.a = 0; s.w = 0; }
    for (const A of C.air) A.reset();
    if (C.def.reset) { try { C.def.reset(this.kit, C.st); } catch (err) { console.warn('Relevo: reset falhou', err); } }
  },

  clear() {
    const C = this.cur;
    this.cur = null;
    if (!C) return;
    this.scene.remove(C.root);
    C.root.traverse(o => { if (o.geometry && !o.geometry.userData.rlvShared) o.geometry.dispose(); });
  },

  applyLook(def, stage) {
    const T = this.T, L = def.light || {};
    const sky = stage && stage.sky ? stage.sky[1] : [200, 200, 210];
    const fogC = def.fog === null ? null : (def.fog || sky);
    this.scene.fog = fogC ? new T.Fog(rlvHex(fogC), 1, 2) : null; // distâncias reais no aim (dependem da câmera)
    this.fogNear = def.fogNear !== undefined ? def.fogNear : 500;   // além do plano da luta, em unidades
    this.fogFar = def.fogFar !== undefined ? def.fogFar : 5200;
    this.amb.color.set(rlvHex(L.amb || [255, 255, 255])); this.amb.intensity = L.ambI !== undefined ? L.ambI : 1.3;
    this.sun.color.set(rlvHex(L.sun || [255, 250, 240])); this.sun.intensity = L.sunI !== undefined ? L.sunI : 2.0;
    const d = L.dir || [-0.5, 1, 0.8];
    this.sun.position.set(d[0], d[1], d[2]);
  },

  // um passo de 60 Hz (desacelera junto com a câmera lenta)
  step(dt) {
    const C = this.cur;
    if (!C) return;
    C.t += dt;
    this.time = C.t;
    for (const s of C.swings) rlvSwingStep(s, dt);
    for (const A of C.air) A.step(dt, this.lastCam);
    for (const H of this.hitLights) {
      if (H.age >= H.life) continue;
      H.age += dt;
      const k = Math.min(1, H.age / H.life);
      H.L.intensity = H.age >= H.life ? 0 : H.peak * Math.pow(1 - k, 2);
    }
    if (C.def.step) { try { C.def.step(this.kit, C.st, dt, C.t, typeof G !== 'undefined' ? G : null); } catch (err) { this.fail(err); } }
  },

  fail(err) {
    console.warn('Relevo: cenário 3D desligado depois de um erro', err);
    this.clear();
  },

  // ---------- respostas aos eventos da luta ----------
  onEvent(e, Gx) {
    const C = this.cur;
    if (!C) return;
    switch (e.type) {
      case 'hit': {
        if (e.px === undefined) break;
        const big = e.ko ? 3 : (e.big || 0);
        this.flashAt(e.px, -e.py, C.def.hitLight || [255, 226, 190], 1.4 + big * 1.6, 0.18 + big * 0.12);
        this.push(e.px, -e.py, 220 + big * 160, 260 + big * 320);
        break;
      }
      case 'wallBounce': {
        const x = e.side * (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 900);
        this.push(x, 100 - (e.y || 0), 380, 520);
        break;
      }
      case 'groundBounce': case 'hardKnockdown': this.push(e.x || 0, 10, 320, 380); break;
      case 'guardBreak': if (e.px !== undefined) { this.flashAt(e.px, -e.py, [220, 235, 255], 2.6, 0.35); this.push(e.px, -e.py, 420, 600); } break;
      case 'superFlash': {
        const F = Gx && Gx.M && Gx.M.fighters[e.slot];
        if (F) { this.flashAt(F.x, 110 - F.y, [255, 240, 205], 3, 0.8); this.push(F.x, 110 - F.y, 520, 500); }
        break;
      }
      case 'cineFinal': if (e.px !== undefined) { this.flashAt(e.px, -e.py, [255, 236, 210], 5, 0.9); this.push(e.px, -e.py, 900, 1100); } break;
      default: break;
    }
    if (C.def.onEvent) { try { C.def.onEvent(this.kit, C.st, e, Gx); } catch (err) { this.fail(err); } }
  },

  // luz de impacto (y para cima)
  flashAt(x, y, rgb, peak, life) {
    let H = this.hitLights[0];
    for (const h of this.hitLights) if (h.age >= h.life || h.age / h.life > H.age / H.life) H = h;
    H.L.position.set(x, y, 160);
    H.L.color.set(rlvHex(rgb));
    H.L.distance = 700 + peak * 160;
    H.peak = peak * RLV_LIGHT_K; H.age = 0; H.life = life;
    H.L.intensity = H.peak;
  },

  // empurrão radial em (x, y): clima e objetos que balançam
  push(x, y, radius, power) {
    const C = this.cur;
    if (!C) return;
    for (const A of C.air) A.push(x, y, radius, power);
    for (const s of C.swings) {
      const dx = s.wx - x, dy = s.wy - y;
      const d = Math.hypot(dx, dy * 0.7);
      const reach = radius * 1.8 + 120;
      if (d > reach) continue;
      const k = 1 - d / reach;
      const kick = (Math.sign(dx || 1) * power * k * k) / (s.mass * 260);
      s.w += kick;
      if (s.onKick && Math.abs(kick) > 0.35) s.onKick(Math.abs(kick), s);
    }
  },

  // ---------- desenho ----------
  active() { return this.gl && !this.off && !!this.cur && this.enabled(); },

  aim(cam, V) {
    const C = this.camera, half = (V.h / cam.s) / 2;
    const d = half / Math.tan((RLV_FOV / 2) * DEG);
    C.aspect = V.w / V.h;
    C.position.set(cam.x - cam.ox / cam.s, -(cam.y - cam.oy / cam.s), d);
    C.rotation.set(0, 0, cam.rot);
    C.near = Math.max(20, d * 0.12); C.far = d + 9000;
    C.updateProjectionMatrix();
    if (this.scene.fog) { this.scene.fog.near = d + this.fogNear; this.scene.fog.far = d + this.fogFar; }
    this.lastCam = { x: C.position.x, y: C.position.y, d, halfW: half * C.aspect, half };
  },

  // layer: 'back' (logo depois do fundo, antes das paredes e dos lutadores) ou 'front' (depois do clima 2D)
  draw(ctx, V, cam, layer) {
    if (!this.active() || !cam) return;
    const t0 = performance.now();
    const D = Display, r = this.renderer;
    if (layer === 'back') {
      this.sizeTo(D.W, D.H);
      this.aim(cam, V);
    }
    if (this.cur.has && !this.cur.has[layer === 'back' ? 0 : 1]) { if (layer !== 'back') this.watchCost(this.costT); return; }
    const k = this.scale;
    this.camera.layers.set(layer === 'back' ? RLV_BACK : RLV_FRONT);
    r.setViewport(V.x * k, (D.H - V.y - V.h) * k, V.w * k, V.h * k);
    r.setScissor(V.x * k, (D.H - V.y - V.h) * k, V.w * k, V.h * k);
    r.setScissorTest(true);
    r.autoClear = true;
    try { r.render(this.scene, this.camera); } catch (err) { this.fail(err); return; }
    if (layer === 'back') this.callsBack = r.info.render.calls; else this.calls = this.callsBack + r.info.render.calls;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.canvas, V.x * k, V.y * k, V.w * k, V.h * k, V.x, V.y, V.w, V.h);
    ctx.restore();
    const ms = performance.now() - t0;
    if (layer === 'back') this.costT = ms;
    else this.watchCost(this.costT + ms);
  },

  // linha do painel de depuração (F2 / MOSTRAR FPS)
  info() {
    if (!this.gl) return '3D sem WebGL';
    if (!this.cur) return '3D -';
    if (!this.enabled()) return '3D desligado';
    return `3D ${this.cur.id} ${this.stats.ms.toFixed(1)} ms ${this.calls || 0} desenhos${this.scale < 1 ? ' resolução ' + this.scale : ''}${this.off ? ' (desligado por custo)' : ''}`;
  },

  sizeTo(W, H) {
    const w = Math.max(2, Math.round(W * this.scale)), h = Math.max(2, Math.round(H * this.scale));
    if (w === this.W && h === this.H) return;
    this.W = w; this.H = h;
    this.renderer.setSize(w, h, false);
  },

  // como no Kairos: lentidão sustentada reduz a resolução; se não bastar, desliga até a próxima partida
  watchCost(ms) {
    this.stats.ms = this.stats.ms * 0.9 + ms * 0.1;
    if (RLV_MANUAL) return;
    this.slowN = ms > (this.scale === 1 ? RLV_COST_SLOW : RLV_COST_DROP) ? this.slowN + 1 : 0;
    if (this.slowN < RLV_COST_SUSTAIN) return;
    this.slowN = 0;
    if (this.scale === 1) { this.scale = RLV_SCALE_LOW; this.W = 0; }
    else this.off = true;
  },
};

// ---------- utilidades ----------
function rlvHex(c) {
  if (typeof c === 'number') return c;
  return (c[0] << 16) | (c[1] << 8) | c[2];
}

// normais suavizadas só para a casca de tinta: vértices na mesma posição empurram para o mesmo lado, então a casca
// de uma caixa fecha nos cantos (com as normais duras ela abriria em fendas)
function rlvInkNormals(T, geo) {
  const pos = geo.attributes.position, nrm = geo.attributes.normal;
  if (!nrm) geo.computeVertexNormals();
  const n = geo.attributes.normal, acc = new Map(), keys = new Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 1000)}|${Math.round(pos.getY(i) * 1000)}|${Math.round(pos.getZ(i) * 1000)}`;
    keys[i] = key;
    const a = acc.get(key) || [0, 0, 0];
    a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i);
    acc.set(key, a);
  }
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const a = acc.get(keys[i]), L = Math.hypot(a[0], a[1], a[2]) || 1;
    out[i * 3] = a[0] / L; out[i * 3 + 1] = a[1] / L; out[i * 3 + 2] = a[2] / L;
  }
  geo.setAttribute('inkN', new T.BufferAttribute(out, 3));
  return geo;
}

const RLV_INK_VERT = `
attribute vec3 inkN;
uniform float thick;
#include <common>
#include <fog_pars_vertex>
void main(){
  #ifdef USE_INSTANCING
    vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vec3 wn = normalize(mat3(modelMatrix * instanceMatrix) * inkN);
  #else
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec3 wn = normalize(mat3(modelMatrix) * inkN);
  #endif
  wp.xyz += wn * thick;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const RLV_INK_FRAG = `
uniform vec3 color;
#include <common>
#include <fog_pars_fragment>
void main(){
  gl_FragColor = vec4(color, 1.0);
  #include <fog_fragment>
}`;

// kit entregue ao build/step/onEvent de cada cenário
function rlvKit(Rv) {
  const T = Rv.T;
  const K = {
    T,
    get time() { return Rv.time; },
    get cam() { return Rv.lastCam; },
    BACK: RLV_BACK, FRONT: RLV_FRONT,

    // material de dois tons (o mesmo traço das peças do Kairos); o: { emissive, flat, side, opacity }
    toon(color, o = {}) {
      const key = `toon|${rlvHex(color)}|${o.emissive ? rlvHex(o.emissive) : 0}|${o.side || 0}|${o.opacity || 1}`;
      if (Rv.mats.has(key)) return Rv.mats.get(key);
      const m = new T.MeshToonMaterial({ color: rlvHex(color), gradientMap: Rv.gradTex });
      if (o.emissive) { m.emissive = new T.Color(rlvHex(o.emissive)); m.emissiveIntensity = o.emissiveI || 1; }
      if (o.side === 2) m.side = T.DoubleSide;
      if (o.opacity && o.opacity < 1) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
      Rv.mats.set(key, m);
      return m;
    },
    // cor chapada (não recebe luz): vidro aceso, papel de lanterna, fogo
    flat(color, o = {}) {
      const key = `flat|${rlvHex(color)}|${o.add ? 1 : 0}|${o.opacity || 1}|${o.side || 0}`;
      if (Rv.mats.has(key)) return Rv.mats.get(key);
      const m = new T.MeshBasicMaterial({ color: rlvHex(color) });
      if (o.add) { m.blending = T.AdditiveBlending; m.transparent = true; m.depthWrite = false; }
      if (o.opacity && o.opacity < 1) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
      if (o.side === 2) m.side = T.DoubleSide;
      m.fog = o.fog !== false;
      Rv.mats.set(key, m);
      return m;
    },
    inkMat(color = 0x0b0b10, thick = 2.2) {
      const key = `ink|${rlvHex(color)}|${thick}`;
      if (Rv.mats.has(key)) return Rv.mats.get(key);
      const m = new T.ShaderMaterial({
        vertexShader: RLV_INK_VERT, fragmentShader: RLV_INK_FRAG, side: T.BackSide, fog: true,
        uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { color: { value: new T.Color(rlvHex(color)) }, thick: { value: thick } }]),
      });
      Rv.mats.set(key, m);
      return m;
    },

    // peça sólida com contorno de tinta. o: { ink: false | espessura, inkColor, layer: 'back' | 'front', at: [x, y, z],
    // rot: [x, y, z], scale, mat (material pronto), emissive, parent }
    solid(geo, color, o = {}) {
      const g = new T.Group();
      const mat = o.mat || K.toon(color, o);
      const mesh = new T.Mesh(geo, mat);
      g.add(mesh);
      if (o.ink !== false) {
        if (!geo.attributes.inkN) rlvInkNormals(T, geo);
        const hull = new T.Mesh(geo, K.inkMat(o.inkColor, typeof o.ink === 'number' ? o.ink : 2.2));
        g.add(hull);
      }
      return K.place(g, o);
    },
    // modelo do Blender (assets/relevo/modelos.js): corpo em toon com as cores dos materiais e partes de luz própria.
    // o: os mesmos de solid (at, rot, scale, parent, layer, ink, inkColor) + tint (multiplica as cores), glow
    // (cor do brilho das partes acesas, ou false). Devolve o grupo (pivô na base do modelo, no centro em x e z).
    model(name, o = {}) {
      const M = RelevoModels.get(T, name);
      if (!M) { console.warn(`Relevo: modelo ${name} não existe (rode tools/relevo/exportar.py)`); return K.group(o); }
      const g = new T.Group();
      if (M.corpo) {
        g.add(new T.Mesh(M.corpo, K.toonVC(o.tint, M)));
        if (o.ink !== false) g.add(new T.Mesh(M.corpo, K.inkMat(o.inkColor, typeof o.ink === 'number' ? o.ink : 1.6)));
      }
      if (M.luz) g.add(new T.Mesh(M.luz, K.flatVC(o.lightTint)));
      g.userData.box = M.box;
      return K.place(g, o);
    },
    // muitas cópias de um modelo do Blender numa só chamada por parte: list = [{ at, rot, scale }]
    models(name, list, o = {}) {
      const M = RelevoModels.get(T, name);
      if (!M) { console.warn(`Relevo: modelo ${name} não existe (rode tools/relevo/exportar.py)`); return K.group(o); }
      const g = new T.Group();
      if (M.corpo) g.add(K.many(M.corpo, 0xffffff, list, { mat: K.toonVC(o.tint, M), ink: o.ink === false ? false : (typeof o.ink === 'number' ? o.ink : 1.6), inkColor: o.inkColor, parent: g }));
      if (M.luz) g.add(K.many(M.luz, 0xffffff, list, { mat: K.flatVC(o.lightTint), ink: false, parent: g }));
      return K.place(g, o);
    },
    // toon com cor nos vértices; M (modelo de RelevoModels.get) com textura acrescenta o map (um material por
    // modelo texturizado e tint, em cache; o modelo sem textura usa o mesmo material de sempre)
    toonVC(tint, M) {
      const tx = M && M.tex;
      const key = `toonvc|${tint ? rlvHex(tint) : 0}${tx ? `|tex${tx.gen}` : ''}`;
      if (Rv.mats.has(key)) return Rv.mats.get(key);
      const m = new T.MeshToonMaterial({ color: tint ? rlvHex(tint) : 0xffffff, gradientMap: Rv.gradTex, vertexColors: true });
      if (tx) { m.map = tx.ready ? tx.map : tx.ph; tx.mats.push(m); }
      Rv.mats.set(key, m);
      return m;
    },
    flatVC(tint) {
      const key = `flatvc|${tint ? rlvHex(tint) : 0}`;
      if (Rv.mats.has(key)) return Rv.mats.get(key);
      const m = new T.MeshBasicMaterial({ color: tint ? rlvHex(tint) : 0xffffff, vertexColors: true });
      Rv.mats.set(key, m);
      return m;
    },

    // muitas cópias da mesma forma (bambus, telhas, pedras): list = [{ at, rot, scale, color }]
    many(geo, color, list, o = {}) {
      const g = new T.Group();
      const mesh = new T.InstancedMesh(geo, o.mat || K.toon(color, o), list.length);
      const d = new T.Object3D(), c = new T.Color();
      let hull = null;
      if (o.ink !== false) {
        if (!geo.attributes.inkN) rlvInkNormals(T, geo);
        hull = new T.InstancedMesh(geo, K.inkMat(o.inkColor, typeof o.ink === 'number' ? o.ink : 2.2), list.length);
      }
      list.forEach((it, i) => {
        d.position.set(...(it.at || [0, 0, 0]));
        d.rotation.set(...(it.rot || [0, 0, 0]));
        if (Array.isArray(it.scale)) d.scale.set(...it.scale); else d.scale.setScalar(it.scale || 1);
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
        if (hull) hull.setMatrixAt(i, d.matrix);
        if (it.color !== undefined) { c.set(rlvHex(it.color)); mesh.setColorAt(i, c); }
      });
      g.add(mesh);
      if (hull) g.add(hull);
      g.userData.mesh = mesh; g.userData.hull = hull;
      return K.place(g, o);
    },
    // brilho macio (halo de lanterna, sol, olho de fogo) em sprite aditivo
    glow(color, size, o = {}) {
      const map = rlvGlowTex(Rv);
      const m = new T.SpriteMaterial({ map, color: rlvHex(color), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: o.opacity !== undefined ? o.opacity : 0.8, fog: o.fog === true });
      const s = new T.Sprite(m);
      s.scale.set(size, size, 1);
      return K.place(s, o);
    },
    // luz pontual fixa do cenário (lanterna, forno): poucas, porque cada uma pesa em todo material
    light(color, intensity, distance, o = {}) {
      const L = new T.PointLight(rlvHex(color), intensity, distance, o.decay !== undefined ? o.decay : 1.6);
      L.layers.enableAll();
      return K.place(L, o);
    },
    // grupo vazio já colocado (para montar peças compostas)
    group(o = {}) { return K.place(new T.Group(), o); },

    // coloca na cena (ou no pai), na camada certa (o.layer) e na posição; devolve o objeto
    place(obj, o = {}) {
      if (o.at) obj.position.set(o.at[0], o.at[1], o.at[2] || 0);
      if (o.rot) obj.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
      if (o.scale !== undefined) { if (Array.isArray(o.scale)) obj.scale.set(...o.scale); else obj.scale.setScalar(o.scale); }
      const parent = o.parent || (Rv.cur ? Rv.cur.root : Rv.scene);
      parent.add(obj);
      // sem camada pedida: dentro de um grupo herda a do grupo; solto na cena, frente se estiver à frente do plano
      const front = o.layer === 'front' || (o.layer === undefined && (o.parent ? o.parent.layers.isEnabled(RLV_FRONT) : obj.position.z > 0));
      if (!obj.isLight) K.layer(obj, front ? 'front' : 'back');
      return obj;
    },
    layer(obj, which) {
      const n = which === 'front' ? RLV_FRONT : RLV_BACK;
      obj.traverse(c => c.layers.set(n));
      return obj;
    },

    // pêndulo: o objeto gira em torno do próprio pivô (origem do grupo) quando a luta passa perto.
    // o: { mass, damp, stiff, axis: 'z' | 'x', onKick(força, s) } (onKick: som de sino, tilintar)
    swing(obj, o = {}) {
      const s = { obj, a: 0, w: 0, mass: o.mass || 1, damp: o.damp !== undefined ? o.damp : 1.6, stiff: o.stiff !== undefined ? o.stiff : 9,
        axis: o.axis || 'z', base: obj.rotation[o.axis || 'z'], onKick: o.onKick || null, wx: 0, wy: 0, wind: o.wind || 0 };
      const p = new T.Vector3();
      obj.updateWorldMatrix(true, false);
      obj.getWorldPosition(p);
      s.wx = p.x; s.wy = p.y;
      if (Rv.cur) Rv.cur.swings.push(s);
      return s;
    },

    // som do cenário com posição estéreo (o áudio decide se usa o x)
    sfx(name, gain = 1, x) {
      if (typeof Sound === 'undefined') return;
      Sound.sfx(name, gain, x !== undefined ? { x } : undefined);
    },
    flash(x, y, rgb, peak = 2, life = 0.3) { Rv.flashAt(x, y, rgb, peak, life); },
    push(x, y, radius, power) { Rv.push(x, y, radius, power); },
    // gerador determinístico para espalhar peças (mesmo cenário = mesma montagem)
    rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; },
  };
  return K;
}

function rlvGlowTex(Rv) {
  if (Rv.glowTex.has('g')) return Rv.glowTex.get('g');
  const T = Rv.T;
  let tex = null;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    tex = new T.CanvasTexture(c);
  } else {
    tex = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, T.RGBAFormat);
    tex.needsUpdate = true;
  }
  Rv.glowTex.set('g', tex);
  return tex;
}

function rlvSwingStep(s, dt) {
  // mola amortecida em volta do repouso + um vento leve que nunca para (a peça nunca fica dura)
  const t = Relevo.time;
  const acc = -s.stiff * s.a - s.damp * s.w + s.wind * Math.sin(t * 1.3 + s.wx * 0.01);
  s.w += acc * dt;
  s.a += s.w * dt;
  s.a = Math.max(-1.1, Math.min(1.1, s.a));
  s.obj.rotation[s.axis] = s.base + s.a;
}

// clima volumétrico: n partículas em caixa que acompanha a câmera; as de trás ficam na camada BACK, as da frente na FRONT
// a: { kind, n, color, size, fall, sway, wind, front: fração na frente (0 a 1), zMin, zMax, top, opacity }
function rlvAir(Rv, a) {
  const T = Rv.T, spec = RLV_AIR[a.kind] || RLV_AIR.mote;
  const n = a.n || 120, frontN = Math.round(n * (a.front !== undefined ? a.front : 0.18));
  const geo = spec.geo(T);
  geo.userData.rlvShared = false;
  const color = a.color !== undefined ? rlvHex(a.color) : spec.color;
  let mat;
  if (spec.mat === 'toon2') mat = Rv.kit.toon(color, { side: 2 });
  else if (spec.mat === 'add') mat = new T.MeshBasicMaterial({ color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: a.opacity || spec.opacity || 1 });
  else if (spec.mat === 'fade') mat = new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, opacity: a.opacity || spec.opacity || 0.5 });
  else mat = new T.MeshBasicMaterial({ color, transparent: (a.opacity || 1) < 1, opacity: a.opacity || 1 });
  const meshes = [n - frontN, frontN].map((count, i) => {
    const m = new T.InstancedMesh(geo, mat, Math.max(1, count));
    m.count = count; m.frustumCulled = false;
    m.layers.set(i === 0 ? RLV_BACK : RLV_FRONT);
    Rv.cur.root.add(m);
    return m;
  });
  const R = Math.random, P = [];
  const size = a.size || spec.size, fall = a.fall !== undefined ? a.fall : spec.fall, sway = a.sway !== undefined ? a.sway : spec.sway;
  const wind = a.wind !== undefined ? a.wind : ((Rv.cur.stage && Rv.cur.stage.wind) || 0);
  const zMin = a.zMin !== undefined ? a.zMin : -2400, zMax = a.zMax !== undefined ? a.zMax : 900;
  const top = a.top || 1400;
  const drag = a.drag !== undefined ? a.drag : 2.2; // quanto o empurrão dos golpes dura (1/s); poeira lunar: ~0,4
  for (let i = 0; i < n; i++) {
    const front = i >= n - frontN;
    P.push({ front, x: 0, y: 0, z: 0, vx: 0, vy: 0, ph: R() * TAU, s: size * (0.6 + R() * 0.8), rx: R() * TAU, ry: R() * TAU, rz: R() * TAU, born: false });
  }
  const d = new T.Object3D();
  const A = {
    // espalha uma partícula na caixa visível na profundidade dela
    spawn(p, cam, anywhere) {
      const cx = cam ? cam.x : 0, cy = cam ? cam.y : 400, cd = cam ? cam.d : 2000;
      p.z = p.front ? 60 + R() * Math.max(80, Math.min(zMax, cd * 0.5) - 60) : zMin + R() * (-40 - zMin);
      const k = Math.max(0.2, (cd - p.z) / cd), hw = (cam ? cam.halfW : 1800) * k * 1.15, hh = (cam ? cam.half : 600) * k * 1.15;
      p.x = cx + (R() * 2 - 1) * hw;
      if (anywhere) p.y = Math.max(-20, cy + (R() * 2 - 1) * hh);
      else p.y = fall >= 0 ? Math.min(top, cy + hh) + R() * 40 : -10 - R() * 30;
      p.vx = 0; p.vy = 0; p.born = true;
    },
    reset() { for (const p of P) p.born = false; },
    push(x, y, radius, power) {
      for (const p of P) {
        if (!p.born || p.z < -900) continue;
        const dx = p.x - x, dy = p.y - y, dd = Math.hypot(dx, dy);
        if (dd > radius * 2.2) continue;
        const k = (1 - dd / (radius * 2.2)) * power * (p.front ? 0.6 : 1) / Math.max(0.4, 1 + Math.abs(p.z) / 600);
        p.vx += (dx / (dd || 1)) * k; p.vy += (dy / (dd || 1)) * k * 0.7;
      }
    },
    step(dt, cam) {
      const t = Relevo.time, damp = Math.exp(-drag * dt);
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        if (!p.born) { A.spawn(p, cam, true); }
        p.vx *= damp; p.vy *= damp;
        p.x += (wind + p.vx + Math.sin(t * 1.1 + p.ph) * sway) * dt;
        p.y += (-fall + p.vy) * dt * (0.75 + 0.5 * ((i * 0.618) % 1));
        p.rx += spec.spin * dt; p.ry += spec.spin * 0.7 * dt;
        if (cam) {
          const k = Math.max(0.2, (cam.d - p.z) / cam.d), hw = cam.halfW * k * 1.2, hh = cam.half * k * 1.3;
          if (p.x < cam.x - hw) p.x += hw * 2; else if (p.x > cam.x + hw) p.x -= hw * 2;
          if (p.y < -30 || (fall >= 0 ? p.y < cam.y - hh : (p.y > top || p.y > cam.y + hh))) A.spawn(p, cam, false);
        }
      }
      A.sync();
    },
    sync() {
      const idx = [0, 0];
      for (const p of P) {
        const which = p.front ? 1 : 0, m = meshes[which];
        d.position.set(p.x, p.y, p.z);
        if (spec.streak) {
          const vx = wind + p.vx, vy = -fall + p.vy;
          d.rotation.set(0, 0, Math.atan2(vx, -vy) * -1);
          d.scale.set(p.s * 0.08 + 1.2, p.s, p.s * 0.08 + 1.2);
        } else {
          d.rotation.set(p.rx, p.ry, p.rz);
          d.scale.setScalar(p.s);
        }
        d.updateMatrix();
        m.setMatrixAt(idx[which]++, d.matrix);
      }
      for (const m of meshes) m.instanceMatrix.needsUpdate = true;
      Relevo.stats.air = P.length;
    },
    P, meshes,
  };
  return A;
}
