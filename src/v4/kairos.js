// Motor 4.0, KAIROS ("o instante decisivo"): a camada cinematográfica de todas as lutas.
//  - Diretor: tomadas de câmera como AnimationClip do Three.js, somadas por AnimationMixer em modo aditivo
//    (zoom, inclinação, deslocamento e câmera na mão), sempre sobre a câmera dinâmica de sempre.
//  - Pós-processamento WebGL: onda de choque, zoom radial, aberração, brilho, cor por momento, luz local, grão e o
//    quadro de impacto em duas cores. Só roda enquanto há efeito: fora disso o custo é zero.
//  - Peças 3D com física (debris.js).
// Tudo é apresentação: a simulação não vê nada daqui. Sem WebGL, o jogo segue normal e os efeitos viram nada.
'use strict';

const K4_WAVES = 5, K4_LIGHTS = 4;
const K4_COST_SLOW = 9, K4_COST_DROP = 18;  // ms por quadro: acima disso reduz a resolução; no último degrau, desliga o pós
const K4_SCALES = [1, 0.75, 0.55];
const K4_COPY_FREE = 2;      // ms: abaixo disso copiar a tela para a placa não pesa, e a tela pode ter mais pixels
const K4_COST_SUSTAIN = 10;  // quadros seguidos acima do limite antes de reagir
const K4_MANUAL = typeof location !== 'undefined' && /[?&]manual/.test(location.search); // capturas: GPU por software, sem adaptar
const K4_GRADES = {
  ko: { sat: 0.22, tint: [0.96, 0.9, 0.86], contrast: 1.18 },
  super: { sat: 0.55, tint: [0.92, 0.92, 1.04], contrast: 1.12 },
  counter: { sat: 1.25, tint: [1.08, 0.94, 0.9], contrast: 1.08 },
  blood: { sat: 0.85, tint: [1.08, 0.8, 0.76], contrast: 1.14 },
  gold: { sat: 1.08, tint: [1.05, 0.98, 0.82], contrast: 1.08 },
  void: { sat: 0.72, tint: [0.88, 0.8, 1.06], contrast: 1.14 },
  ash: { sat: 0.3, tint: [1, 0.98, 0.94], contrast: 1.05 },
};

const K4_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const K4_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tex;
uniform vec2 res;
uniform vec4 waves[${K4_WAVES}];   // x, y (pixels), raio, força
uniform vec4 lights[${K4_LIGHTS}]; // x, y (pixels), raio, força
uniform vec3 lightRGB[${K4_LIGHTS}];
uniform vec3 blurC;     // x, y (pixels), força
uniform float chroma, bloom, grain, time, impact, sat, contrast, flashScale;
uniform vec3 tint, inkC, paperC;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 uv = vUv, px = vec2(vUv.x, 1.0 - vUv.y) * res;
  vec2 shift = vec2(0.0);
  for (int i = 0; i < ${K4_WAVES}; i++) {
    vec4 w = waves[i];
    if (w.w <= 0.001) continue;
    vec2 d = px - w.xy; float L = length(d) + 0.001;
    float band = clamp(1.0 - abs(L - w.z) / (w.z * 0.3 + 26.0), 0.0, 1.0);
    shift += (d / L) * band * band * w.w;
  }
  uv += vec2(shift.x, -shift.y) / res;
  // zoom radial e aberração na mesma amostragem: 12 toques com sorteio, sem fantasmas em degrau
  vec3 col = vec3(0.0);
  vec2 dir = blurC.z > 0.001 ? (blurC.xy - px) / res * vec2(1.0, -1.0) * blurC.z * 0.09 : vec2(0.0);
  vec2 ab = (uv - 0.5) * chroma * 0.011;
  if (blurC.z > 0.001) {
    float jit = rnd(px + time);
    for (int i = 0; i < 12; i++) {
      vec2 q = uv + dir * (float(i) + jit) / 12.0;
      col += vec3(texture2D(tex, q + ab).r, texture2D(tex, q).g, texture2D(tex, q - ab).b);
    }
    col /= 12.0;
  } else col = vec3(texture2D(tex, uv + ab).r, texture2D(tex, uv).g, texture2D(tex, uv - ab).b);
  if (bloom > 0.001) {
    vec3 g = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7854;
      vec3 s = texture2D(tex, uv + vec2(cos(a), sin(a)) * 14.0 / res).rgb;
      g += max(s - 0.86, 0.0);
    }
    col += g * 0.55 * bloom;
  }
  for (int i = 0; i < ${K4_LIGHTS}; i++) {
    vec4 l = lights[i];
    if (l.w <= 0.001) continue;
    float f = clamp(1.0 - length(px - l.xy) / l.z, 0.0, 1.0);
    vec3 add = lightRGB[i] * f * f * l.w;
    col = 1.0 - (1.0 - col) * (1.0 - clamp(add, 0.0, 1.0));
  }
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, sat) * tint;
  col = (col - 0.5) * contrast + 0.5;
  if (grain > 0.001) col += (rnd(px + time) - 0.5) * grain;
  if (impact > 0.5) col = lum > 0.5 ? paperC : inkC;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const Kairos = {
  gl: false, renderer: null, canvas: null, tex: null, mat: null, quadScene: null, quadCam: null,
  W: 0, H: 0, scale: 1, best: 1, sized: 0, slowN: 0, postOff: false,
  waves: [], lights: [], blurs: [], chromas: [], blooms: [], grades: [], impactT: 0, ink: null, paper: null, grainK: 0,
  rig: null, mixer: null, clips: {}, handheld: null, time: 0,

  init() {
    this.buildDirector();
    try {
      if (typeof THREE === 'undefined') return;
      const T = THREE;
      T.ColorManagement.enabled = false; // o jogo fala em sRGB direto: sem conversão, a cor pedida é a cor na tela
      this.canvas = document.createElement('canvas');
      this.canvas.addEventListener('webglcontextlost', () => { this.gl = false; });
      const r = new T.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
      r.outputColorSpace = T.LinearSRGBColorSpace;
      r.setClearColor(0x000000, 0);
      this.renderer = r;
      this.tex = new T.CanvasTexture(Display.canvas);
      this.tex.minFilter = this.tex.magFilter = T.LinearFilter;
      this.tex.generateMipmaps = false;
      this.tex.colorSpace = T.NoColorSpace;
      this.tex.premultiplyAlpha = true;   // a tela é opaca: a imagem é a mesma, e o Safari pula a conversão (16 ms viram 9)
      this.shrunk = document.createElement('canvas');
      this.shrunkCtx = this.shrunk.getContext('2d', { alpha: false });
      const waves = Array.from({ length: K4_WAVES }, () => new T.Vector4());
      const lights = Array.from({ length: K4_LIGHTS }, () => new T.Vector4());
      this.mat = new T.ShaderMaterial({
        vertexShader: K4_VERT, fragmentShader: K4_FRAG, depthTest: false, depthWrite: false, toneMapped: false,
        uniforms: {
          tex: { value: this.tex }, res: { value: new T.Vector2(1, 1) }, waves: { value: waves }, lights: { value: lights },
          lightRGB: { value: Array.from({ length: K4_LIGHTS }, () => new T.Vector3()) }, blurC: { value: new T.Vector3() },
          chroma: { value: 0 }, bloom: { value: 0 }, grain: { value: 0 }, time: { value: 0 }, impact: { value: 0 },
          sat: { value: 1 }, contrast: { value: 1 }, flashScale: { value: 1 }, tint: { value: new T.Vector3(1, 1, 1) },
          inkC: { value: new T.Vector3(0.03, 0.03, 0.05) }, paperC: { value: new T.Vector3(0.96, 0.95, 0.92) },
        },
      });
      this.quadScene = new T.Scene();
      this.quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.quadScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.mat));
      Debris.init(T);
      if (typeof Relevo !== 'undefined') Relevo.init();
      if (typeof MatrixView !== 'undefined') MatrixView.init();
      // compila agora: sem esse aquecimento o primeiro impacto da luta engasgaria
      r.compile(this.quadScene, this.quadCam);
      r.compile(Debris.scene, Debris.camera);
      this.gl = true;
      // cópia de graça: tela mais nítida. Cópia cara (Safari): o pós, que só dura os instantes de impacto, já começa um
      // degrau abaixo, para a cópia e o jogo caberem juntos nos 16,7 ms
      if (!K4_MANUAL) { if (this.copyCost() < K4_COPY_FREE) Display.sharpen(); else this.scale = this.best = K4_SCALES[1]; }
    } catch (err) {
      console.warn('Kairos: WebGL indisponível, seguindo sem pós-processamento', err);
      this.gl = false;
    }
  },

  // ---------- diretor: tomadas como AnimationClip, somadas em modo aditivo ----------
  buildDirector() {
    if (typeof THREE === 'undefined') return;
    const T = THREE;
    this.rig = new T.Object3D();
    this.rig.zoom = 0; this.rig.dutch = 0; this.rig.panX = 0; this.rig.panY = 0;
    this.mixer = new T.AnimationMixer(this.rig);
    this.clips = {};
    // o uncache fica para depois do update: dentro do laço do mixer ele tira a ação da lista e a próxima ativa vira undefined
    this.doneActions = [];
    this.mixer.addEventListener('finished', e => { e.action.stop(); this.doneActions.push(e.action); });
  },

  // def: { dur, zoom: [[t, v]...], dutch: [...], panX: [...], panY: [...] } (t em segundos; v somado à câmera)
  buildClip(name, def) {
    const T = THREE, tracks = [];
    for (const key of ['zoom', 'dutch', 'panX', 'panY']) {
      const K = def[key];
      if (!K) continue;
      const tr = new T.NumberKeyframeTrack('.' + key, K.map(k => k[0]), K.map(k => k[1]), T.InterpolateSmooth);
      tracks.push(tr);
    }
    return new T.AnimationClip(name, def.dur, tracks, T.AdditiveAnimationBlendMode);
  },

  // toca uma tomada: Kairos.shot('slam', { dir: 1 }) ou Kairos.shot({ dur, zoom, dutch })
  shot(which, o = {}) {
    if (!this.mixer) return;
    const dir = o.dir === -1 ? -1 : 1;
    let def = typeof which === 'string' ? K4_SHOTS[which] : which;
    if (!def) return;
    if (dir === -1 && def.dutch) def = Object.assign({}, def, { dutch: def.dutch.map(([t, v]) => [t, -v]) });
    const name = typeof which === 'string' ? `${which}:${dir}` : null;
    const clip = (name && this.clips[name]) || this.buildClip(name || `k${Math.random()}`, def);
    if (name) this.clips[name] = clip;
    const action = this.mixer.clipAction(clip);
    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = false;
    action.setEffectiveWeight(o.weight !== undefined ? o.weight : 1);
    action.play();
  },

  // câmera na mão durante a cinemática: clipe em laço que entra e sai por fade
  setHandheld(on) {
    if (!this.mixer) return;
    if (!this.handheld) {
      const def = { dur: 2.4, dutch: [[0, 0], [0.6, 0.5], [1.2, -0.25], [1.8, 0.4], [2.4, 0]], panX: [[0, 0], [0.8, 5], [1.6, -5], [2.4, 0]], panY: [[0, 0], [0.5, -3.5], [1.3, 3], [2.4, 0]], zoom: [[0, 0], [1.2, 0.012], [2.4, 0]] };
      this.handheld = this.mixer.clipAction(this.buildClip('handheld', def));
      this.handheld.setLoop(THREE.LoopRepeat, Infinity);
    }
    const A = this.handheld;
    if (on) { if (!A.isRunning() || A.getEffectiveWeight() < 1) { A.enabled = true; A.reset(); A.play(); A.fadeIn(0.3); } }
    else if (A.isRunning()) A.fadeOut(0.4);
  },

  applyCamera(c) {
    const R = this.rig;
    if (!R) return;
    c.s *= 1 + R.zoom;
    c.rot += R.dutch * DEG;
    c.x += R.panX; c.y += R.panY;
    this.lastCam = c;
  },

  // ---------- efeitos pedidos pelos lutadores e cenários ----------
  // onda de choque no mundo: distorce a imagem ao redor de (x, y). amp em pixels de 1080p, r em unidades do mundo
  wave(x, y, o = {}) {
    if (this.waves.length >= K4_WAVES) this.waves.shift();
    this.waves.push({ x, y, r: o.r || 420, amp: o.amp !== undefined ? o.amp : 22, age: 0, life: o.life || 0.5 });
  },
  blur(x, y, amount = 0.6, life = 0.3) { this.blurs.push({ x, y, a: amount, age: 0, life }); },
  chroma(a = 0.5, life = 0.3) { this.chromas.push({ a, age: 0, life }); },
  bloom(a = 0.6, life = 0.4) { this.blooms.push({ a, age: 0, life }); },
  light(x, y, rgb, r = 340, life = 0.4, a = 0.8) {
    if (this.lights.length >= K4_LIGHTS) this.lights.shift();
    this.lights.push({ x, y, rgb: rgb.map(v => v / 255), r, a, age: 0, life });
  },
  // cor do momento: nome de K4_GRADES ou { sat, tint, contrast }; entra e sai suave
  grade(which, life = 1, w = 1) {
    const g = typeof which === 'string' ? K4_GRADES[which] : which;
    if (g) this.grades.push({ g, w, age: 0, life });
  },
  // quadro de impacto em duas cores; sem WebGL (ou com o pós desligado por lentidão) vira a imagem invertida antiga
  impactFrame(frames = 2, o = {}) {
    if (typeof Settings !== 'undefined' && Settings.data.flashes === false) return true;
    if (!this.gl || this.postOff) { ScreenFX.doInvert(frames); return false; }
    this.impactT = Math.max(this.impactT, frames / 60);
    this.ink = o.ink || null; this.paper = o.paper || null;
    return true;
  },
  // peças 3D: Kairos.debris('rock', x, y, 12, { speed, spread, dir, size, life, color, colors, z, vz, grav, floats })
  debris(kind, x, y, n, o) { if (this.gl) Debris.burst(kind, x, y, n, o); },
  defineKind(name, build) { Debris.defineKind(name, build); },
  gust(x, power, radius = 500) {
    if (typeof G === 'undefined') return;
    for (const v of G.views) {
      if (!v.cloths || !v.S) continue;
      const k = clamp(1 - Math.abs(v.S.hip[0] - x) / radius, 0, 1);
      if (k > 0) for (const cl of v.cloths) clothGust(cl, Math.sign(v.S.hip[0] - x || 1) * power * k, -power * 0.3 * k);
    }
  },
  ramp(scale, secs) { if (typeof Present !== 'undefined' && typeof G !== 'undefined') Present.slow(G, scale, secs); },

  // ---------- respostas automáticas aos eventos da luta (valem para o elenco inteiro) ----------
  onEvent(e, G) {
    if (G.stage && G.stage.onEvent) G.stage.onEvent(e, G);
    if (typeof Relevo !== 'undefined') Relevo.onEvent(e, G);
    switch (e.type) {
      case 'hit': this.onHit(e, G); break;
      case 'wallBounce':
        this.wave(e.side * (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 900), e.y - 100, { amp: 20, r: 340 });
        this.debris('rock', e.side * (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 900), e.y - 100, 9, { dir: e.side > 0 ? 180 : 0, spread: 80, speed: 520, size: 12, color: this.stoneOf(G) });
        this.shot('bump', { dir: e.side });
        break;
      case 'groundBounce':
        this.wave(e.x, -6, { amp: 16, r: 300 });
        this.debris('rock', e.x, -4, 8, { speed: 480, size: 11, color: this.stoneOf(G) });
        this.shot('bump');
        break;
      case 'guardBreak': this.chroma(0.8, 0.35); this.wave(e.px, e.py, { amp: 24, r: 360 }); this.shot('slam'); this.debris('shard', e.px, e.py, 10, { spread: 360, speed: 520, size: 12, color: 0xf2f2f2 }); break;
      case 'parry': this.wave(e.px, e.py, { amp: 12, r: 240, life: 0.3 }); this.blur(e.px, e.py, 0.35, 0.2); break;
      case 'superFlash': {
        const F = G.M.fighters[e.slot];
        this.grade('super', 1.3, 0.85); this.bloom(0.7, 1.2); this.wave(F.x, F.y - 110, { amp: 26, r: 620, life: 0.7 });
        this.shot('push');
        break;
      }
      case 'cineStart': this.setHandheld(true); break;
      case 'cineHit': this.wave(e.px, e.py, { amp: 8 + (e.big || 0) * 6, r: 260, life: 0.3 }); this.chroma(0.3 + (e.big || 0) * 0.12, 0.2); break;
      case 'cineFinal':
        // a cinemática pode escolher as duas cores do quadro final (`final.impact: { ink, paper }`)
        this.impactFrame(4, (G.M.cine && CINE[G.M.cine.id] && CINE[G.M.cine.id].final.impact) || {}); this.wave(e.px, e.py, { amp: 44, r: 760, life: 0.8 }); this.blur(e.px, e.py, 1, 0.5); this.chroma(1, 0.6);
        this.debris('rock', e.px, Math.min(-6, e.py), 16, { spread: 300, speed: 760, size: 14, color: this.stoneOf(G) });
        this.shot('final', { dir: e.dir || 1 });
        break;
      case 'cineEnd': this.setHandheld(false); break;
      case 'roundStart': this.setHandheld(false); break;
      default: break;
    }
  },

  onHit(e, G) {
    const big = e.big || 0;
    if (e.ko) {
      this.impactFrame(3); this.wave(e.px, e.py, { amp: 40, r: 700, life: 0.8 }); this.blur(e.px, e.py, 0.9, 0.5); this.chroma(1, 0.7);
      this.grade('ko', 2.2, 0.9); this.shot('ko', { dir: e.dir || 1 });
      return;
    }
    if (big >= 2) {
      this.impactFrame(2); this.wave(e.px, e.py, { amp: 26, r: 460 }); this.chroma(0.5, 0.25); this.blur(e.px, e.py, 0.45, 0.2);
      this.shot('slam', { dir: e.dir || 1 }); this.ramp(0.5, 0.18);
      if (!e.proj) this.gust(e.px, 700);
    } else if (big === 1) {
      this.wave(e.px, e.py, { amp: 11, r: 240, life: 0.32 }); this.shot('tap', { dir: e.dir || 1 });
    }
    if (e.counter) this.grade('counter', 0.3, 1);
  },

  // cor de pedra que combina com o cenário atual
  stoneOf(G) {
    const ink = G.stage && G.stage.ink;
    return ink ? (ink[0] << 16) | (ink[1] << 8) | ink[2] : 0x8a8a90;
  },

  // ---------- laço ----------
  reset() {
    this.waves.length = this.lights.length = this.blurs.length = this.chromas.length = this.blooms.length = this.grades.length = 0;
    this.impactT = 0;
    this.postOff = false; this.slowN = 0; // nova partida, nova chance (a resolução reduzida continua)
    if (this.mixer) {
      this.mixer.stopAllAction();
      this.rig.zoom = this.rig.dutch = this.rig.panX = this.rig.panY = 0;
    }
    if (this.gl) Debris.reset();
    if (typeof Relevo !== 'undefined') Relevo.reset();
    if (typeof MatrixView !== 'undefined') MatrixView.reset();
  },

  step(dt) { if (this.gl) Debris.step(dt); if (typeof Relevo !== 'undefined') Relevo.step(dt); if (typeof MatrixView !== 'undefined') MatrixView.step(dt, G); },

  // efeitos em tempo real: não desaceleram na câmera lenta
  tickReal(dt) {
    this.ticked = true;
    this.time += dt;
    const age = L => { for (let i = L.length - 1; i >= 0; i--) { L[i].age += dt; if (L[i].age >= L[i].life) L.splice(i, 1); } };
    age(this.waves); age(this.lights); age(this.blurs); age(this.chromas); age(this.blooms); age(this.grades);
    this.impactT = Math.max(0, this.impactT - dt);
    if (this.mixer) {
      this.mixer.update(dt);
      for (const A of this.doneActions) this.mixer.uncacheAction(A.getClip(), this.rig);
      this.doneActions.length = 0;
    }
  },

  // pausa e menus por cima não rodam a luta: sem isto um efeito ficaria congelado na tela
  frameEnd(dtReal) {
    if (!this.ticked) this.tickReal(dtReal);
    this.ticked = false;
  },

  postActive() {
    return !this.postOff && (this.waves.length || this.lights.length || this.blurs.length || this.chromas.length || this.blooms.length || this.grades.length || this.impactT > 0);
  },

  sizeTo(W, H) {
    const w = Math.max(2, Math.round(W * this.scale)), h = Math.max(2, Math.round(H * this.scale));
    if (w === this.W && h === this.H && this.scale === this.sized) return;
    this.W = w; this.H = h; this.sized = this.scale;
    this.shrunk.width = this.scale === 1 ? 1 : w; this.shrunk.height = this.scale === 1 ? 1 : h;
    this.tex.image = this.scale === 1 ? Display.canvas : this.shrunk;
    this.tex.dispose();
    this.renderer.setSize(w, h, false);
  },

  // a tela do quadro vai para a textura já no tamanho em que o pós é desenhado
  copyScreen() {
    if (this.scale !== 1) this.shrunkCtx.drawImage(Display.canvas, 0, 0, this.W, this.H);
    this.tex.needsUpdate = true;
  },

  // ms para levar a tela à placa de vídeo. No Chromium é quase zero; no Safari o navegador para e espera a placa terminar
  // o quadro, e o custo cresce com os pixels
  copyCost() {
    const ctx = Display.ctx, times = [];
    this.sizeTo(Display.W, Display.H);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#141418' : '#15151a';   // sem desenho novo o navegador reaproveita a cópia anterior
      ctx.fillRect(0, 0, Display.W, Display.H);
      const t0 = performance.now();
      this.copyScreen();
      this.renderer.initTexture(this.tex);
      times.push(performance.now() - t0);
    }
    return Math.min(...times.slice(1));   // a primeira inclui criar a textura
  },

  loadUniforms(V, cam) {
    const u = this.mat.uniforms, K = V.h / 1080, D = Display;
    // mesma conta do Camera.apply: com a câmera inclinada o centro do efeito precisa acompanhar
    const ca = Math.cos(cam.rot) * cam.s, sa = Math.sin(cam.rot) * cam.s, mx = V.x + V.w / 2 + cam.ox, my = V.y + V.h / 2 + cam.oy;
    const toPx = (x, y) => [mx + ca * (x - cam.x) - sa * (y - cam.y), my + sa * (x - cam.x) + ca * (y - cam.y)];
    const env = q => { const k = q.age / q.life; return Math.min(1, q.age / 0.05) * Math.pow(1 - k, 1.5); };
    u.res.value.set(D.W, D.H);
    for (let i = 0; i < K4_WAVES; i++) {
      const q = this.waves[i], v = u.waves.value[i];
      if (!q) { v.set(0, 0, 0, 0); continue; }
      const [px, py] = toPx(q.x, q.y), k = q.age / q.life;
      v.set(px, py, (1 - Math.pow(1 - k, 2.4)) * q.r * cam.s, q.amp * K * Math.pow(1 - k, 1.6));
    }
    for (let i = 0; i < K4_LIGHTS; i++) {
      const q = this.lights[i], v = u.lights.value[i];
      if (!q) { v.set(0, 0, 1, 0); continue; }
      const [px, py] = toPx(q.x, q.y);
      v.set(px, py, q.r * cam.s, q.a * env(q));
      u.lightRGB.value[i].set(q.rgb[0], q.rgb[1], q.rgb[2]);
    }
    let blur = null, blurA = 0;
    for (const q of this.blurs) { const a = q.a * env(q); if (a > blurA) { blurA = a; blur = q; } }
    if (blur) { const [px, py] = toPx(blur.x, blur.y); u.blurC.value.set(px, py, blurA); } else u.blurC.value.set(0, 0, 0);
    const sum = L => L.reduce((a, q) => Math.max(a, q.a * env(q)), 0);
    u.chroma.value = sum(this.chromas);
    u.bloom.value = sum(this.blooms);
    let sat = 1, con = 1, tr = 1, tg = 1, tb = 1, gw = 0;
    for (const q of this.grades) {
      const inn = Math.min(1, q.age / 0.12), out = Math.min(1, (q.life - q.age) / 0.35), w = q.w * inn * out;
      sat = lerp(sat, q.g.sat !== undefined ? q.g.sat : 1, w);
      con = lerp(con, q.g.contrast !== undefined ? q.g.contrast : 1, w);
      const t = q.g.tint || [1, 1, 1];
      tr = lerp(tr, t[0], w); tg = lerp(tg, t[1], w); tb = lerp(tb, t[2], w);
      gw = Math.max(gw, w);
    }
    u.sat.value = sat; u.contrast.value = con; u.tint.value.set(tr, tg, tb);
    u.grain.value = gw * 0.05;
    u.time.value = this.time % 10;
    u.impact.value = this.impactT > 0 ? 1 : 0;
    const col = (rgb, d) => (rgb ? [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255] : d);
    u.inkC.value.fromArray(col(this.ink, [0.03, 0.03, 0.05]));
    u.paperC.value.fromArray(col(this.paper, [0.96, 0.95, 0.92]));
  },

  // fim do quadro do mundo: aplica o pós sobre o canvas e desenha as peças 3D por cima
  composite(ctx, V) {
    if (!this.gl) return;
    const post = this.postActive(), pieces = Debris.total > 0;
    if (!post && !pieces) return;
    const t0 = performance.now();
    const D = Display, r = this.renderer, cam = this.lastCam;
    if (!cam) return;
    this.sizeTo(D.W, D.H);
    const k = this.scale;
    r.setViewport(0, 0, this.W, this.H);
    r.setScissorTest(false);
    r.autoClear = true;
    if (post) {
      this.copyScreen();
      this.loadUniforms(V, cam);
      r.render(this.quadScene, this.quadCam);
    } else r.clear();
    if (pieces) {
      r.autoClear = false;
      r.clearDepth();
      Debris.aim(cam, V);
      r.setViewport(V.x * k, (D.H - V.y - V.h) * k, V.w * k, V.h * k);
      r.setScissor(V.x * k, (D.H - V.y - V.h) * k, V.w * k, V.h * k);
      r.setScissorTest(true);
      r.render(Debris.scene, Debris.camera);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.canvas, V.x * k, V.y * k, V.w * k, V.h * k, V.x, V.y, V.w, V.h);
    ctx.restore();
    if (post) this.watchCost(performance.now() - t0);
  },

  // O custo real no aparelho de quem joga só se mede aqui: lentidão sustentada reduz a resolução do pós; se não
  // bastar, desliga o pós até a próxima partida. Um quadro lento isolado (a primeira textura, por exemplo) não conta.
  watchCost(ms) {
    if (K4_MANUAL) return;
    this.slowN = ms > (this.scale === 1 ? K4_COST_SLOW : K4_COST_DROP) ? this.slowN + 1 : 0;
    if (this.slowN < K4_COST_SUSTAIN) return;
    this.slowN = 0;
    const next = K4_SCALES[K4_SCALES.indexOf(this.scale) + 1];
    if (next) this.scale = next;
    else this.postOff = true;
  },
};

// tomadas prontas (valores somados à câmera: zoom em fração, dutch em graus)
const K4_SHOTS = {
  tap: { dur: 0.2, zoom: [[0, 0], [0.04, 0.018], [0.2, 0]], dutch: [[0, 0], [0.04, 0.35], [0.2, 0]] },
  bump: { dur: 0.32, zoom: [[0, 0], [0.05, 0.03], [0.32, 0]], dutch: [[0, 0], [0.05, 0.9], [0.32, 0]] },
  slam: { dur: 0.48, zoom: [[0, 0], [0.05, 0.07], [0.2, 0.03], [0.48, 0]], dutch: [[0, 0], [0.05, 1.6], [0.2, -0.5], [0.48, 0]] },
  push: { dur: 1.1, zoom: [[0, 0], [0.5, 0.05], [1.1, 0]], dutch: [[0, 0], [0.5, -0.8], [1.1, 0]] },
  final: { dur: 1.2, zoom: [[0, 0], [0.06, 0.12], [0.5, 0.05], [1.2, 0]], dutch: [[0, 0], [0.06, 3.2], [0.5, 1.1], [1.2, 0]] },
  ko: { dur: 1.7, zoom: [[0, 0], [0.08, 0.09], [1.1, 0.04], [1.7, 0]], dutch: [[0, 0], [0.08, 4.2], [1.1, 2.2], [1.7, 0]] },
};
