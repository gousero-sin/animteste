// Biombo — motor de cenários. Como um biombo pintado em painéis, cada camada estática do fundo é pintada
// uma vez numa folha fora da tela e, a cada quadro, só é colada com a paralaxe. A resolução de cada folha
// segue o zoom da câmera (refeita aos poucos, uma por quadro, sem travar a luta); camadas distantes podem
// ser pintadas mais suaves, como foco de lente. Céu, névoa por profundidade, luzes e vinheta também saem
// de folhas prontas. Sem DOM (Node, testes), tudo cai no desenho direto, quadro a quadro.
// API e regras em docs/COMBOS.md §4f.
'use strict';

const BIOMBO_MAX_SIDE = 8192;    // lado máximo de uma folha (limite seguro no Safari)
const BIOMBO_MAX_PX = 5e6;       // pixels máximos de uma folha: acima disso a camada fica mais suave
const BIOMBO_HEADROOM = 1.2;     // pinta um pouco acima do pedido para o zoom de luta não pedir outra folha
const BIOMBO_UP = 1.45;          // refaz maior quando a tela pede 45% mais detalhe que a folha tem
const BIOMBO_DOWN = 3;           // e menor quando pede um terço (devolve memória)
const BIOMBO_SOFT = 0.5;         // soft = 1 pinta com metade da resolução (fundo desfocado)
const BIOMBO_BUDGET = (typeof navigator !== 'undefined' && /iPhone|iPad|Android/i.test(navigator.userAgent || '') ? 72 : 180) * 1048576;

const Biombo = {
  cache: new Map(), // chave → { cv, res, box, bytes, used, o }
  queue: [],        // refações pendentes (a de maior atraso primeiro)
  frame: 0,
  bytes: 0,
  bakes: 0,
  bakeMs: 0,
  hasDom: typeof document !== 'undefined' && typeof document.createElement === 'function',

  // ---------- quadro ----------
  // chamado uma vez por quadro de cenário: avança o relógio do cache e faz no máximo uma refação
  tick() {
    this.frame++;
    const job = this.queue.shift();
    if (!job) return;
    const e = this.cache.get(job.key);
    if (e) this.paint(job.key, e.box, job.res, job.paint, e.o);
  },

  // ---------- camadas em paralaxe ----------
  // mesmo enquadramento do parallaxLayer (stage.js): p = profundidade, 0 longe e 1 no plano da luta
  frameOf(cam, V, p) {
    const sc = cam.s * (0.45 + 0.55 * p);
    return { sc, gx: V.x + V.w / 2 + cam.ox * p - cam.x * p * sc, gy: V.y + V.h / 2 + cam.oy * p + (0 - cam.y) * cam.s };
  },

  // camada estática: box = [x, y, w, h] em unidades da camada; paint(ctx) desenha nessas unidades.
  // o: { soft 0..1 (desfoque de distância), haze: [r, g, b, a] (névoa pintada por cima, só onde há tinta),
  //      alpha, op (globalCompositeOperation), res (multiplica a resolução) }
  layer(ctx, cam, V, p, key, box, paint, o = {}) {
    const f = this.frameOf(cam, V, p);
    const need = f.sc * (o.res || 1) * (1 - BIOMBO_SOFT * (o.soft || 0));
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    // vistas menores que a luta (miniaturas do carrossel) têm folhas próprias: senão as duas brigariam pela resolução
    const mini = typeof Display !== 'undefined' && Display.view && V !== Display.view;
    this.draw(ctx, mini ? key + '@mini' : key, box, need, paint, o);
  },

  // folha avulsa (nuvem, brilho, objeto que se move): desenha a folha com o transform atual do contexto,
  // em (x, y) e escala k; scale = quantos pixels de tela cada unidade da folha ocupa (para escolher a resolução)
  // o.fixed = resolução fixa (pixels por unidade), para o que é liso e não ganha nada com mais pixels
  sprite(ctx, key, box, scale, paint, x = 0, y = 0, k = 1, o = {}) {
    if (x || y || k !== 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); }
    this.draw(ctx, key, box, o.fixed || scale * k * (o.res || 1) * (1 - BIOMBO_SOFT * (o.soft || 0)), paint, o);
    if (x || y || k !== 1) ctx.restore();
  },

  draw(ctx, key, box, need, paint, o) {
    const a = o.alpha === undefined ? 1 : o.alpha;
    // a folha é pedida mesmo invisível: a luz do relâmpago já está pintada quando o clarão chega
    const e = this.want(key, box, need, paint, o);
    if (a <= 0.003) return;
    const prevA = ctx.globalAlpha, prevOp = ctx.globalCompositeOperation;
    if (a !== 1) ctx.globalAlpha = prevA * a;
    if (o.op) ctx.globalCompositeOperation = o.op;
    if (e && e.cv) ctx.drawImage(e.cv, box[0], box[1], box[2], box[3]);
    else paint(ctx); // sem DOM: desenho direto
    ctx.globalAlpha = prevA;
    ctx.globalCompositeOperation = prevOp;
  },

  // devolve a folha da chave; pinta na hora se não existe, agenda refação se a resolução ficou longe do pedido
  want(key, box, need, paint, o) {
    if (!this.hasDom) return null;
    let e = this.cache.get(key);
    if (!e) e = this.paint(key, box, need * BIOMBO_HEADROOM, paint, o);
    else if ((need > e.res * BIOMBO_UP || need < e.res / BIOMBO_DOWN) && !this.queue.some(j => j.key === key)) {
      this.queue.push({ key, res: need * BIOMBO_HEADROOM, paint });
    }
    if (e) e.used = this.frame;
    return e;
  },

  // pinta (ou repinta) a folha; a resolução encolhe se a folha passaria dos limites
  paint(key, box, res, paint, o = {}) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const fit = Math.min(res, BIOMBO_MAX_SIDE / box[2], BIOMBO_MAX_SIDE / box[3], Math.sqrt(BIOMBO_MAX_PX / (box[2] * box[3])));
    const W = Math.max(1, Math.ceil(box[2] * fit)), H = Math.max(1, Math.ceil(box[3] * fit));
    const old = this.cache.get(key);
    const cv = old ? old.cv : document.createElement('canvas');
    if (old) this.bytes -= old.bytes;
    cv.width = W; cv.height = H; // também limpa
    const c = cv.getContext('2d');
    c.setTransform(W / box[2], 0, 0, H / box[3], -box[0] * W / box[2], -box[1] * H / box[3]);
    paint(c);
    if (o.haze) {
      // névoa de profundidade: tinge só o que foi pintado
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = `rgba(${o.haze[0] | 0},${o.haze[1] | 0},${o.haze[2] | 0},${o.haze[3]})`;
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
    }
    const e = { cv, res: fit, box, bytes: W * H * 4, used: this.frame, o };
    this.cache.set(key, e);
    this.bytes += e.bytes;
    this.bakes++;
    if (t0) this.bakeMs = performance.now() - t0;
    this.evict();
    return e;
  },

  // passou do orçamento de memória: solta as folhas usadas há mais tempo (nunca as deste quadro)
  evict() {
    if (this.bytes <= BIOMBO_BUDGET) return;
    const old = [...this.cache.entries()].filter(([, e]) => e.used < this.frame).sort((a, b) => a[1].used - b[1].used);
    for (const [k, e] of old) {
      if (this.bytes <= BIOMBO_BUDGET * 0.8) break;
      this.drop(k, e);
    }
  },

  drop(key, e) {
    e.cv.width = e.cv.height = 0; // devolve a memória da GPU na hora (Safari)
    this.bytes -= e.bytes;
    this.cache.delete(key);
  },

  // apaga as folhas cujo nome começa com o prefixo (ou todas)
  clear(prefix = '') {
    for (const [k, e] of [...this.cache.entries()]) if (k.startsWith(prefix)) this.drop(k, e);
    this.queue = this.queue.filter(j => !j.key.startsWith(prefix));
  },

  // ---------- atmosfera em tela ----------
  // gradiente vertical sobre a vista inteira. A folha tem 2 px de largura e a altura da vista: esticar uma cópia
  // é bem mais barato que rasterizar o gradiente a cada quadro. stops = [[pos, [r, g, b], a], ...]
  wash(ctx, V, key, stops, alpha = 1, op) {
    if (alpha <= 0.003) return;
    const h = Math.max(2, Math.round(V.h));
    const paint = c => {
      const g = c.createLinearGradient(0, 0, 0, h);
      for (const [pos, rgb, a] of stops) g.addColorStop(pos, `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${a === undefined ? 1 : a})`);
      c.fillStyle = g;
      c.fillRect(0, 0, 2, h);
    };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const prevA = ctx.globalAlpha, prevOp = ctx.globalCompositeOperation;
    ctx.globalAlpha = prevA * alpha;
    if (op) ctx.globalCompositeOperation = op;
    const e = this.want(`ar:${key}:${h}`, [0, 0, 2, h], 1, paint, {});
    if (e && e.cv) ctx.drawImage(e.cv, V.x, V.y, V.w, V.h);
    else { ctx.setTransform(V.w / 2, 0, 0, V.h / h, V.x, V.y); paint(ctx); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    ctx.globalAlpha = prevA;
    ctx.globalCompositeOperation = prevOp;
  },

  // céu do cenário (st.skyStops ou os dois tons de st.sky) e o clarão do relâmpago por cima
  sky(ctx, st, V, flash) {
    this.wash(ctx, V, `ceu:${st.id}`, st.skyStops || [[0, st.sky[0]], [1, st.sky[1]]]);
    if (flash > 0.01) this.wash(ctx, V, 'clarao', [[0, [255, 255, 255], 0.36], [1, [255, 255, 255], 0.16]], Math.min(1, flash));
  },

  // luz macia (halo radial) pronta numa folha por cor; (x, y, r) no transform atual
  glow(ctx, x, y, r, rgb, a = 1, op) {
    if (a <= 0.003 || r <= 0) return;
    const key = `luz:${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0}`;
    this.sprite(ctx, key, [-1, -1, 2, 2], 0, c => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      const s = `${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0}`;
      g.addColorStop(0, `rgba(${s},1)`); g.addColorStop(0.35, `rgba(${s},0.42)`); g.addColorStop(1, `rgba(${s},0)`);
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
    }, x, y, r, { alpha: a, op, fixed: 80 });
  },

  // vinheta: escurece as bordas da vista (só o fundo; os lutadores vêm por cima)
  vignette(ctx, V, a, rgb = [20, 16, 24]) {
    if (a <= 0.003) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const key = `vinheta:${rgb.join(',')}`;
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * a;
    const e = this.want(key, [0, 0, 1, 1], 256, c => {
      const g = c.createRadialGradient(0.5, 0.56, 0.18, 0.5, 0.56, 0.78);
      g.addColorStop(0, `rgba(${rgb.join(',')},0)`); g.addColorStop(0.7, `rgba(${rgb.join(',')},0.35)`); g.addColorStop(1, `rgba(${rgb.join(',')},0.9)`);
      c.fillStyle = g;
      c.fillRect(0, 0, 1, 1);
    }, {});
    if (e && e.cv) ctx.drawImage(e.cv, V.x, V.y, V.w, V.h);
    ctx.globalAlpha = prev;
  },

  // linha para a sobreposição de depuração (F2)
  info() {
    return `biombo ${this.cache.size} folhas  ${(this.bytes / 1048576).toFixed(1)} MB  pinturas ${this.bakes} (última ${this.bakeMs.toFixed(1)} ms)  fila ${this.queue.length}`;
  },
};
