// Sprites dos props de cenário, pré-renderizados no Blender (tools/props/, ver tools/props/LEIA.md). Só vista: nada
// aqui lê ou muda a simulação. Cada prop vem como imagem em data URL dentro de script
// (assets/props/<cenário>/<kind>.webp.js → PropSprites.add), porque por file:// imagem lida de arquivo suja o canvas e
// derruba o pós WebGL do motor 4.0 (tools/props/teste-mancha.mjs prova isso no Chromium e no WebKit).
// Carrega sob demanda: o primeiro desenho de um prop pede assets/props/indice.js e depois os scripts do cenário dele.
// Enquanto não chega (ou se faltar o arquivo), drawPropSprite devolve false e o jogo desenha o PRP_ART de src/fx/props.js.
//
// Cada sprite tem ANGULOS quadros girados no plano da tela com a luz parada (0°, 90°, 180°, 270°): o prop deitado no
// chão continua iluminado de cima. Entre dois quadros o desenho mistura os dois, para a luz não pular quando ele gira.
//
// Desenhar (mesmo sistema do PRP_ART): origem no pé do prop, centro em x, y negativo para cima, unidades do mundo.
//   drawPropSprite(ctx, kind, { rot, t, stage, scale, flip, glow }) → true se desenhou
//   rot: rotação que quem chama JÁ aplicou no ctx (escolhe o quadro com a luz certa; não gira de novo)
//   t: tempo em segundos para o brilho pulsar; scale: escala extra em volta do pé; flip: espelha (item na outra mão)
// Item na mão: ctx.translate(mão); ctx.rotate(rot); const g = PropSprites.meta(kind).grip; ctx.translate(-g[0], -g[1]);
//   drawPropSprite(ctx, kind, { rot }). grip é o ponto de pegada em unidades do mundo a partir do pé.
'use strict';

const PSP_DIR = 'assets/props/';
const PSP_KEEP = 3;          // cenários com imagens decodificadas guardadas (o atual e os dois anteriores)
const PSP_MIX_MIN = 0.03;    // abaixo disso não desenha o segundo quadro da mistura

const PropSprites = {
  sprites: {},       // kind → { meta, url, img, ready, failed }
  files: null,       // índice: cenário → arquivos (null enquanto não chegou)
  indexState: 'idle',
  stages: {},        // cenário → 'wait' | 'done'
  recent: [],        // cenários usados, do mais recente ao mais antigo
  off: typeof location !== 'undefined' && /[?&]propsprites=0/.test(location.search),
  // pontos de troca para os testes (Node não tem script nem imagem)
  io: {
    script(src, ok, fail) {
      if (typeof document === 'undefined' || !document.head) { fail(new Error('sem DOM')); return; }
      try {
        const el = document.createElement('script');
        el.src = src;
        el.async = true;
        el.onload = () => ok();
        el.onerror = () => fail(new Error('script não carregou: ' + src));
        document.head.appendChild(el);
      } catch (err) {
        fail(err);
      }
    },
    image(url, ok, fail) {
      if (typeof Image === 'undefined') { fail(new Error('sem Image')); return; }
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => fail(new Error('imagem não decodificou'));
      img.src = url;
    },
  },

  // chamado por assets/props/indice.js
  index(map) {
    this.files = map && typeof map === 'object' ? map : {};
    this.indexState = 'ready';
    for (const st of Object.keys(this.stages)) if (this.stages[st] === 'wait') this.loadStage(st);
  },

  // chamado por assets/props/<cenário>/<kind>.webp.js
  add(kind, meta, url) {
    if (typeof kind !== 'string' || !meta || !Array.isArray(meta.frames) || !meta.frames.length || typeof url !== 'string') {
      console.warn('PropSprites: sprite inválido', kind);
      return;
    }
    const e = { meta, url, img: null, ready: false, failed: false, decoding: false };
    this.sprites[kind] = e;
    this.decode(e);
  },

  decode(e) {
    if (e.decoding || e.ready || e.failed) return;
    e.decoding = true;
    this.io.image(e.url, img => { e.img = img; e.ready = true; e.decoding = false; }, () => { e.failed = true; e.decoding = false; });
  },

  // cenário dono de um kind (o catálogo da simulação diz)
  stageOf(kind) {
    if (typeof STAGE_PROPS === 'undefined') return null;
    for (const st of Object.keys(STAGE_PROPS)) if (STAGE_PROPS[st].some(p => p.kind === kind)) return st;
    return null;
  },

  // pasta onde mora o sprite: a do cenário da luta ou, se o kind for emprestado de outro cenário, a do dono
  folderOf(kind, stage) {
    const has = st => ((this.files && this.files[st]) || []).some(f => f.split('.')[0] === kind);
    if (!this.files || has(stage)) return stage;
    return Object.keys(this.files).find(has) || stage;
  },

  // pede os sprites de um cenário (índice primeiro, depois um script por prop)
  need(stage) {
    if (this.off || !stage) return;
    this.touch(stage);
    if (this.stages[stage]) return;
    this.stages[stage] = 'wait';
    if (this.indexState === 'ready') { this.loadStage(stage); return; }
    if (this.indexState !== 'idle') return;
    this.indexState = 'loading';
    this.io.script(PSP_DIR + 'indice.js', () => {
      if (this.indexState !== 'ready') this.index({});
    }, () => { this.indexState = 'failed'; });
  },

  loadStage(stage) {
    this.stages[stage] = 'done';
    for (const f of (this.files && this.files[stage]) || []) {
      const kind = f.split('.')[0];
      if (this.sprites[kind]) continue;
      this.io.script(PSP_DIR + stage + '/' + f, () => {
        if (!this.sprites[kind]) this.sprites[kind] = { meta: null, url: null, img: null, ready: false, failed: true };
      }, () => { this.sprites[kind] = { meta: null, url: null, img: null, ready: false, failed: true }; });
    }
  },

  // marca o cenário como em uso e solta as imagens decodificadas dos que ficaram para trás (o data URL fica: volta rápido)
  touch(stage) {
    if (this.recent[0] === stage) return;
    this.recent = [stage, ...this.recent.filter(s => s !== stage)];
    const keep = new Set(this.recent.slice(0, PSP_KEEP));
    for (const e of Object.values(this.sprites)) {
      if (!e.meta || keep.has(e.meta.stage)) {
        if (e.meta && !e.ready && !e.failed) this.decode(e);
        continue;
      }
      e.img = null;
      e.ready = false;
    }
  },

  // sprite pronto para desenhar, ou null (e pede o carregamento)
  get(kind, stage) {
    if (this.off) return null;
    const e = this.sprites[kind];
    if (e && e.ready) return e;
    if (e && e.failed) return null;
    const st = this.folderOf(kind, stage || (e && e.meta && e.meta.stage) || this.stageOf(kind));
    if (e && e.meta && !e.decoding) this.touch(st);
    else this.need(st);
    // carregou na hora (já estava em cache)? desenha neste mesmo quadro
    const e2 = this.sprites[kind];
    return e2 && e2.ready ? e2 : null;
  },

  meta(kind) {
    const e = this.sprites[kind];
    return e && e.meta ? e.meta : null;
  },

  // todos os sprites listados para o cenário já decodificados? (capturas e testes)
  ready(stage) {
    const files = this.files && this.files[stage];
    if (!files) return false;
    return files.every(f => { const e = this.sprites[f.split('.')[0]]; return e && (e.ready || e.failed); });
  },
};

// um quadro do atlas, girado de volta para o ângulo dele e centrado no meio do prop
function pspFrame(ctx, e, k, alpha) {
  const m = e.meta, F = m.frames[k], inv = 1 / m.ppu;
  const ga = ctx.globalAlpha;
  ctx.save();
  ctx.globalAlpha = ga * alpha;
  ctx.translate(0, -m.h / 2);
  if (F.a) ctx.rotate(-F.a);
  ctx.drawImage(e.img, F.x, F.y, F.w, F.h, -F.cx * inv, -F.cy * inv, F.w * inv, F.h * inv);
  ctx.restore();
}

// brilho que pulsa por cima (janela da lanterna, brasa, cristal): o sprite é parado, a chama não
function pspGlow(ctx, m, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const g of m.glow) {
    const a = g.a * (0.72 + 0.28 * Math.sin(t * (g.f || 5) + g.x * 0.13));
    if (a <= 0.01) continue;
    const [r, gg, b] = g.rgb;
    const grd = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
    grd.addColorStop(0, `rgba(${r},${gg},${b},${a.toFixed(3)})`);
    grd.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPropSprite(ctx, kind, opts) {
  const o = opts || {};
  const e = PropSprites.get(kind, o.stage);
  if (!e) return false;
  const m = e.meta, n = m.frames.length;
  const s = o.scale || 1;
  const turn = Math.PI * 2;
  // espelhado, a luz vira para a direita; escolher pelo ângulo oposto mantém a luz parada enquanto gira
  const rot = (o.flip ? -1 : 1) * (o.rot || 0);
  const f = ((((rot % turn) + turn) % turn) / turn) * n;
  const k0 = Math.floor(f) % n, k1 = (k0 + 1) % n, w = f - Math.floor(f);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
  if (s !== 1 || o.flip) ctx.scale(o.flip ? -s : s, s);
  // mistura linear entre os dois quadros vizinhos: o de baixo inteiro, o de cima com o peso dele
  if (w < 1 - PSP_MIX_MIN) pspFrame(ctx, e, k0, 1);
  if (w > PSP_MIX_MIN) pspFrame(ctx, e, k1, w < 1 - PSP_MIX_MIN ? w : 1);
  if (o.glow !== false && m.glow && m.glow.length) pspGlow(ctx, m, o.t || 0);
  ctx.restore();
  return true;
}
