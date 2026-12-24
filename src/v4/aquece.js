// Aquece: tudo que a luta vai desenhar em WebGL é compilado e enviado à placa de vídeo atrás da cortina de nanquim, antes
// de a luta aparecer. Sem isto, o primeiro impacto, a primeira lasca ou uma peça do cenário que entra na câmera travavam
// a luta de 40 a 200 ms cada. Só apresentação.
'use strict';

const AQUECE_FRAME_MS = 22;     // um quadro abaixo disso já corre liso
const AQUECE_CALM = 2;          // quadros lisos seguidos antes de abrir a cortina
const AQUECE_MAX = 14;          // no máximo tantos quadros atrás da cortina

const AQUECE_TRIES = 3;
const AQUECE_3D = new Set(['holy', 'levi', 'roux', 'emiscero']);  // quem usa o 3DMatrix

const Aquece = {
  palette: null, done2d: false,
  // depois de tudo montado (fim do startMatch); demo = luta de fundo do título, que não gasta tentativa de nitidez
  match(demo) {
    if (!this.done2d) { this.done2d = true; this.canvas2d(Display.ctx); }
    if (typeof Kairos === 'undefined') return;
    // cada camada tem o seu contexto: perder um não deixa as outras sem aquecer
    const back = typeof Relevo !== 'undefined' ? Relevo : null, powers = typeof MatrixView !== 'undefined' ? MatrixView : null;
    if (!demo) for (const L of [Kairos, back, powers]) if (L) this.sharpen(L);
    if (Kairos.gl) { this.debris(); Kairos.sizeTo(Display.W, Display.H); Kairos.copyScreen(); this.scene(Kairos.renderer, Kairos.quadScene, Kairos.quadCam); }
    if (back && back.active()) this.scene(back.renderer, back.scene, back.camera, [RLV_BACK, RLV_FRONT]);
    if (powers && powers.gl && this.powers()) this.scene(powers.renderer, powers.scene, powers.camera);
  },

  // o navegador também compila um programa na GPU na primeira vez de cada combinação de mistura, preenchimento e forma do
  // canvas 2D (até 240 ms no Chromium). As que a luta usa, medidas com o elenco inteiro, saem aqui num canto que o quadro
  // seguinte cobre
  canvas2d(ctx) {
    if (!ctx || typeof document === 'undefined') return;
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = 32;
    sheet.getContext('2d').fillRect(4, 4, 24, 24);
    const stops = g => { g.addColorStop(0, 'rgba(255,240,200,0.9)'); g.addColorStop(0.4, 'rgba(200,80,40,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); return g; };
    const paints = ['rgba(40,30,20,0.5)', '#403020', stops(ctx.createLinearGradient(0, 0, 60, 40)), stops(ctx.createRadialGradient(30, 20, 2, 30, 20, 40))];
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, 260, 160); ctx.clip();
    for (const op of ['source-over', 'lighter', 'screen', 'multiply']) for (const paint of paints) {
      ctx.globalCompositeOperation = op;
      ctx.setTransform(1.1, 0.1, -0.1, 1.1, 12, 4);
      ctx.fillStyle = ctx.strokeStyle = paint;
      this.shapes(ctx, sheet);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8;
    this.shapes(ctx, sheet);
    ctx.restore();
  },
  shapes(ctx, sheet) {
    ctx.fillRect(4, 4, 50, 30);
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.quadraticCurveTo(60, 0, 50, 40); ctx.lineTo(30, 18); ctx.lineTo(12, 44); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(90, 30, 22, 12, 0.3, 0, TAU); ctx.fill();
    for (const cap of ['round', 'butt']) for (const join of ['round', 'miter']) {
      ctx.lineCap = cap; ctx.lineJoin = join; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(10, 60); ctx.lineTo(60, 80); ctx.lineTo(100, 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 90); ctx.quadraticCurveTo(60, 70, 110, 100); ctx.stroke();
      ctx.strokeRect(120, 60, 30, 20);
    }
    for (const px of [18, 90]) { ctx.font = `800 ${px}px ${FONT_UI}`; ctx.fillText('連8', 120, 40); ctx.strokeText('連8', 120, 40); }
    ctx.drawImage(sheet, 160, 10, 40, 40);
  },

  // a camada 3D que perdeu resolução num aperto ganha outra chance na luta seguinte; numa máquina que não aguenta mesmo,
  // depois de AQUECE_TRIES tentativas ela fica como está
  sharpen(L) {
    const best = L.best || 1;
    if (L.scale === best || (L.tries || 0) >= AQUECE_TRIES) return;
    L.tries = (L.tries || 0) + 1;
    L.scale = best; L.W = 0;
  },

  // poderes 3D: uma peça de cada material do 3DMatrix fica guardada (escondida) na cena. O Three.js apaga o shader quando o
  // último material que o usa some: sem a guardada, cada poder novo compilaria tudo outra vez no meio da luta
  powers() {
    if (!G.M.fighters.some(F => MXV_BODIES[F.char] || AQUECE_3D.has(F.char))) return false;
    if (this.palette) return true;
    const V = MatrixView, K = V.kit, T = V.T, root = this.palette = new T.Group();
    const quad = K.geo('quad', X => new X.PlaneGeometry(1, 1)), at = { parent: root };
    V.cur = { root, swings: [] };
    try {
      for (const o of [{}, { side: 2 }, { solid: true }, { side: 2, solid: true }]) K.solid(quad, 0xffffff, { ink: false, mat: K.energy(0xffffff, o), parent: root });
      K.ribbon(2, 0xffffff, at); K.ribbon(2, 0xffffff, { parent: root, add: false });
      K.hole(1, 0xffffff, at); K.vortex(0xffffff, { parent: root, shells: 1 }); K.eyes([{ at: [0, 0, 0] }], at);
      K.tube(2, 0xffffff, at); K.tube(2, 0xffffff, { parent: root, colors: () => [1, 1, 1] });
      for (const o of [{}, { side: 2 }, { opacity: 0.5 }]) { K.solid(quad, 0xffffff, Object.assign({ parent: root }, o)); K.many(quad, 0xffffff, [{}], Object.assign({ parent: root }, o)); }
      for (const o of [{}, { add: true }, { side: 2 }]) K.solid(quad, 0xffffff, { ink: false, mat: K.flat(0xffffff, o), parent: root });
      K.glow(0xffffff, 1, at);
      // o que os poderes montam por fora da caixa de peças: sombra de contato, disco liso, casca de contorno em série, tempestade
      const plain = o => K.solid(quad, 0xffffff, { ink: false, mat: new T.MeshBasicMaterial(o), parent: root });
      for (const fog of [true, false]) { plain({ fog }); plain({ fog, transparent: true }); }
      plain({ map: rlvGlowTex(V), transparent: true, depthWrite: false });
      for (const it of [{}, { color: 0xffffff }]) { K.many(quad, 0xffffff, [it], { ink: false, mat: new T.MeshBasicMaterial({ side: T.BackSide }), parent: root }); K.many(quad, 0xffffff, [it], at); }
      for (const m of [K.toonVC(), K.toon(0xffffff, { flat: true })]) K.solid(quad, 0xffffff, { mat: m, parent: root });
      if (typeof emsShell === 'function') emsShell(K, at);
    } catch (err) { console.warn('Aquece: paleta 3D incompleta', err); }
    V.cur = null;
    root.visible = false;
    root.traverse(o => { o.layers.enableAll(); });
    V.scene.add(root);
    return true;
  },

  // desenha a cena inteira num quadro de 2 px: nada fica fora por estar longe da câmera, escondido ou vazio
  scene(renderer, scene, camera, layers = [0]) {
    const undo = [];
    const set = (o, k, v) => { if (o[k] !== v) { const was = o[k]; undo.push(() => { o[k] = was; }); o[k] = v; } };
    scene.traverse(o => {
      if (o.isLight) return;            // a contagem de luzes faz parte do shader: não mexe
      if (!this.holdsLight(o)) set(o, 'visible', true);
      if (o.isMesh || o.isSprite || o.isPoints || o.isLine) set(o, 'frustumCulled', false);
    });
    const mask = camera.layers.mask;
    try {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, 2, 2);
      for (const l of layers) { camera.layers.set(l); renderer.render(scene, camera); }
    } catch (err) { console.warn('Aquece: cena não aquecida', err); }
    camera.layers.mask = mask;
    for (let i = undo.length - 1; i >= 0; i--) undo[i]();
  },
  // grupo escondido com luz dentro: acendê-lo mudaria a contagem de luzes de todos os shaders
  holdsLight(o) {
    if (o.visible) return false;
    let has = false;
    o.traverse(c => { if (c.isLight) has = true; });
    return has;
  },

  // cada forma de lasca com uma peça de tamanho zero
  debris() {
    const D = Debris, m = new D.T.Matrix4().makeScale(0, 0, 0);
    for (const k in D.kinds) {
      const K = D.kinds[k];
      K.mesh.setMatrixAt(0, m); K.hull.setMatrixAt(0, m);
      K.mesh.instanceMatrix.needsUpdate = K.hull.instanceMatrix.needsUpdate = true;
      K.mesh.count = K.hull.count = 1;
    }
    this.scene(Kairos.renderer, D.scene, D.camera);
    for (const k in D.kinds) { const K = D.kinds[k]; K.mesh.count = K.hull.count = K.items.length; }
  },

  // o pós inteiro, com o quadro real da luta: no Safari a primeira passada de verdade custa uns 60 ms
  post() {
    if (typeof Kairos === 'undefined' || !Kairos.gl) return;
    const r = Kairos.renderer;
    try {
      Kairos.sizeTo(Display.W, Display.H);
      Kairos.copyScreen();
      r.setScissorTest(false);
      r.setViewport(0, 0, Kairos.W, Kairos.H);
      r.render(Kairos.quadScene, Kairos.quadCam);
      Display.ctx.drawImage(Kairos.canvas, 0, 0, 1, 1, 0, 0, 1, 1);
    } catch (err) { console.warn('Aquece: pós não aquecido', err); }
  },

  // ---------- cortina ----------
  // a transição fica coberta até a luta correr lisa: gap = intervalo real do último quadro
  curtain() { return { left: AQUECE_MAX, calm: 0 }; },
  covered(c, gap) {
    c.left--;
    this.post();
    c.calm = gap < AQUECE_FRAME_MS ? c.calm + 1 : 0;
    return c.left > 0 && c.calm < AQUECE_CALM;
  },
};
