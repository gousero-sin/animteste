// The Ocean Dawn · Relógio da Alvorada: cada luta começa no fim da noite e termina com o sol nascendo. Só apresentação:
// nenhuma regra e nenhum lutador lê o Relógio. O cenário pede k (0 noite, 0,5 aurora, 1 dia) e com ele cola as suas três
// folhas (noite, aurora, dia), tinge tinta, parede e água (tint) e põe o sol na altura certa (sun).
// Plano: docs/plano-ocean-dawn.md §3.2. Uso típico:
//   const k = Alvorada.smooth(G);                    // o k do quadro, sem salto entre rounds (Alvorada.k(G) é o valor exato)
//   Alvorada.sky(ctx, V, k);                         // céu em tela: três gradientes, estrelas que apagam
//   Alvorada.blend(ctx, { cam, V, p: 0.2, key: 'cnv:mar', box, paint: [noite, aurora, dia] }, k);  // três folhas do Biombo
//   Alvorada.drawSun(ctx, x, yHorizonte, raio, k, { rise: 420 });  // no transform da camada do céu, antes do mar
//   agua.k = k; agua.light = Alvorada.tint(k);
'use strict';

const ALV_ROUND = 0.34;      // k = 0,34·(round − 1) + 0,33·(1 − timer / ROUND_TIME)
const ALV_CLOCK = 0.33;
const ALV_DECISIVE = 0.66;   // no round decisivo o dia já raiou
const ALV_TRAINING = 0.5;    // treino (o relógio não anda) e telas sem luta: aurora
const ALV_RATE = 0.15;       // smooth: quanto k anda por segundo, no máximo (a virada de round vira um amanhecer de ~1,5 s)
const ALV_ROUND_FRAMES = 99 * 60;
const ALV_SUN_ZERO = 0.42;   // k em que o centro do sol cruza o horizonte
const ALV_SUN_STEPS = 16;    // degraus de cor do sol (como a faixa do horizonte): no máximo 17 + 17 folhas no Biombo

// cor da luz ao longo da manhã: lua azul, violeta de antes da aurora, laranja da aurora, ouro, luz branca morna
const ALV_TINT = [[0, [110, 132, 200]], [0.25, [176, 150, 200]], [0.5, [255, 166, 116]], [0.75, [255, 212, 162]], [1, [255, 246, 228]]];

// céus em tela (0 = alto da vista, 1 = embaixo): noite, aurora e dia
const ALV_SKIES = [
  [[0, [8, 12, 32]], [0.5, [22, 32, 70]], [0.78, [52, 64, 112]], [1, [96, 104, 150]]],
  [[0, [44, 52, 104]], [0.38, [118, 96, 152]], [0.62, [236, 150, 124]], [0.8, [255, 198, 146]], [1, [255, 228, 186]]],
  [[0, [104, 164, 224]], [0.5, [164, 204, 238]], [0.8, [226, 236, 244]], [1, [252, 242, 228]]],
];

const ALV_STAR_BOX = [0, 0, 1920, 760];

function alvLerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function alvClamp(x, a, b) { return x < a ? a : x > b ? b : x; }

// estrelas numa folha em tela; duas folhas de sementes diferentes piscam fora de fase
function alvPaintStars(seed) {
  return c => {
    let s = seed >>> 0;
    const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 150; i++) {
      const x = r() * ALV_STAR_BOX[2], y = Math.pow(r(), 1.6) * ALV_STAR_BOX[3], big = r() < 0.08, rad = big ? 1.8 + r() : 0.6 + r() * 0.9;
      c.fillStyle = `rgba(${230 + r() * 25 | 0},${232 + r() * 23 | 0},255,${0.55 + r() * 0.45})`;
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
      if (!big) continue;
      c.strokeStyle = 'rgba(235,240,255,0.45)'; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(x - rad * 4, y); c.lineTo(x + rad * 4, y); c.moveTo(x, y - rad * 4); c.lineTo(x, y + rad * 4); c.stroke();
    }
  };
}

// faixa do horizonte: gradiente vertical branco→cor→transparente; uma folha por tom (k em dezesseis passos)
function alvPaintBand(rgb) {
  return c => {
    const g = c.createLinearGradient(0, -1, 0, 1), s = `${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0}`;
    g.addColorStop(0, `rgba(${s},0)`); g.addColorStop(0.62, `rgba(${s},0.55)`); g.addColorStop(0.8, `rgba(${s},1)`); g.addColorStop(1, `rgba(${s},0.2)`);
    c.fillStyle = g; c.fillRect(0, -1, 2, 2);
  };
}

const Alvorada = {
  fixed: null,   // número = força o k (capturas); null = o relógio da luta
  ROUND_TIME: ALV_ROUND_FRAMES,
  SKIES: ALV_SKIES,
  _s: { M: null, frame: -1, v: ALV_TRAINING, forced: false },

  // k exato do quadro, de 0 (noite) a 1 (dia). G = contexto da luta ({ M }); sem luta, aurora
  k(G) {
    if (typeof this.fixed === 'number') return alvClamp(this.fixed, 0, 1);
    const M = G && G.M;
    if (!M || M.training) return ALV_TRAINING;
    const RT = typeof ROUND_TIME !== 'undefined' ? ROUND_TIME : ALV_ROUND_FRAMES;
    const round = M.round || 1, timer = M.timer !== undefined ? M.timer : RT;
    let k = ALV_ROUND * (round - 1) + ALV_CLOCK * (1 - timer / RT);
    if (this.decisive(M)) k = Math.max(k, ALV_DECISIVE);
    return alvClamp(k, 0, 1);
  },

  // round decisivo: os dois estão a uma vitória do fim (ou é o último round possível)
  decisive(M) {
    const need = M.winsNeeded || 2, w = M.wins || [0, 0];
    return (M.round || 1) >= 5 || (w[0] >= need - 1 && w[1] >= need - 1);
  },

  // k do quadro sem salto: anda no máximo ALV_RATE por segundo atrás do exato. Idempotente no mesmo quadro (G.frame);
  // partida nova, k forçado e o primeiro quadro depois de soltar o k forçado pulam direto
  smooth(G) {
    const target = this.k(G), S = this._s, M = G && G.M, frame = G && G.frame !== undefined ? G.frame : 0;
    const forced = typeof this.fixed === 'number', released = !forced && S.forced;
    S.forced = forced;
    if (forced || released || !M || M !== S.M) { S.M = M || null; S.frame = frame; S.v = target; return target; }
    if (frame !== S.frame) {
      const step = ALV_RATE * Math.max(1, frame - S.frame) / 60;
      S.v = S.v < target ? Math.min(target, S.v + step) : Math.max(target, S.v - step);
      S.frame = frame;
    }
    return S.v;
  },

  // pesos das três folhas (somam 1): noite→aurora até 0,5, aurora→dia depois
  weights(k) {
    const t = alvClamp(k, 0, 1);
    return t <= 0.5 ? [1 - t * 2, t * 2, 0] : [0, 2 - t * 2, t * 2 - 1];
  },

  // cola três folhas com alpha: a de baixo inteira e a de cima por cima com a fração (folhas opacas não ficam
  // transparentes no meio da troca). folhas = [noite, aurora, dia] como funções (alpha) => desenha, ou
  // { cam, V, p, key, box, paint: [noite, aurora, dia], o } para três camadas do Biombo (chaves key:0, key:1, key:2)
  blend(ctx, folhas, k) {
    const t = alvClamp(k, 0, 1), base = t <= 0.5 ? 0 : 1, u = t <= 0.5 ? t * 2 : t * 2 - 1;
    const draw = (i, a) => {
      if (a <= 0.003) return;
      if (Array.isArray(folhas)) { if (folhas[i]) folhas[i](a); return; }
      const f = folhas, o = Object.assign({}, f.o, { alpha: a * (f.o && f.o.alpha !== undefined ? f.o.alpha : 1) });
      if (f.paint[i]) Biombo.layer(ctx, f.cam, f.V, f.p, `${f.key}:${i}`, f.box, f.paint[i], o);
    };
    if (u >= 0.999) { draw(base + 1, 1); return; }
    draw(base, 1);
    draw(base + 1, u);
  },

  // cor da luz (r, g, b) para tingir tinta, parede e água
  tint(k) {
    const t = alvClamp(k, 0, 1);
    for (let i = 1; i < ALV_TINT.length; i++) {
      const [k1, c1] = ALV_TINT[i];
      if (t <= k1) { const [k0, c0] = ALV_TINT[i - 1]; return alvLerp3(c0, c1, (t - k0) / (k1 - k0)); }
    }
    return ALV_TINT[ALV_TINT.length - 1][1].slice();
  },
  // intensidade da luz (0,45 de noite a 1 de dia), para escurecer o que não tem cor própria
  light(k) { return 0.45 + 0.55 * alvClamp(k, 0, 1); },
  rgba(rgb, a) { return `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${alvClamp(a, 0, 1)})`; },
  // mistura uma cor do cenário com a luz do momento (amt 0 = cor própria, 1 = multiplicada pela luz)
  shade(rgb, k, amt = 0.5) {
    const L = this.tint(k), I = this.light(k);
    return [0, 1, 2].map(i => rgb[i] * (1 - amt + amt * I * L[i] / 255));
  },

  // altura do sol: 0 com o centro no horizonte (k 0,42), negativo abaixo, 1 no alto da manhã (k = 1)
  sun(k) { return (alvClamp(k, 0, 1) - ALV_SUN_ZERO) / (1 - ALV_SUN_ZERO); },

  // céu em tela: gradiente de três momentos e estrelas que apagam até a aurora. o: { stops: [3 listas], key, stars, time }
  sky(ctx, V, k, o = {}) {
    if (typeof Biombo === 'undefined') return;
    const S = o.stops || ALV_SKIES, key = o.key || 'ceu', t = alvClamp(k, 0, 1);
    const base = t <= 0.5 ? 0 : 1, u = t <= 0.5 ? t * 2 : t * 2 - 1;
    Biombo.wash(ctx, V, `alv:${key}:${base}`, S[base]);
    Biombo.wash(ctx, V, `alv:${key}:${base + 1}`, S[base + 1], u);
    this.stars(ctx, V, t, o.time || 0, o.stars !== undefined ? o.stars : 1);
  },

  stars(ctx, V, k, time, amt = 1) {
    const a = Math.pow(alvClamp(1 - k / 0.44, 0, 1), 1.3) * amt;
    if (a <= 0.003 || typeof Biombo === 'undefined') return;
    const sc = V.w / ALV_STAR_BOX[2];
    ctx.setTransform(sc, 0, 0, sc, V.x, V.y);
    Biombo.sprite(ctx, 'alv:estrelas:a', ALV_STAR_BOX, sc, alvPaintStars(7177), 0, 0, 1, { alpha: a * (0.78 + 0.22 * Math.sin(time * 1.3)) });
    Biombo.sprite(ctx, 'alv:estrelas:b', ALV_STAR_BOX, sc, alvPaintStars(9011), 0, 0, 1, { alpha: a * (0.7 + 0.3 * Math.sin(time * 1.9 + 2)) });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  },

  // brilho do horizonte em tela (y em pixels da tela): fraco de noite, forte na aurora, morno de dia
  horizon(ctx, V, y, k, h = 220) {
    if (typeof Biombo === 'undefined') return;
    const t = alvClamp(k, 0, 1), q = Math.round(t * 16) / 16, rgb = this.tint(q);
    const a = 0.18 + 0.7 * Math.sin(Math.PI * alvClamp((t - 0.08) / 0.84, 0, 1));
    ctx.setTransform(V.w / 2, 0, 0, h * (V.h / 1080), V.x, y);
    Biombo.sprite(ctx, `alv:faixa:${q}`, [0, -1, 2, 2], 1, alvPaintBand(rgb), 0, 0, 1, { fixed: 128, alpha: a, op: 'screen' });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  },

  // sol no transform atual (o do céu do cenário): x, y do horizonte, raio; o.rise = quanto ele sobe em k = 1.
  // desenhe antes do mar: a parte abaixo do horizonte fica coberta por ele
  // As cores dos dois halos andam em ALV_SUN_STEPS degraus de k: o Biombo guarda uma folha por cor, e cor contínua
  // pintaria folha nova a cada poucos quadros. Altura, tamanho e força do halo seguem o k exato
  drawSun(ctx, x, yH, r, k, o = {}) {
    const h = this.sun(k), cy = yH - h * (o.rise || 420), lowK = alvClamp(1 - h * 1.4, 0, 1);
    const q = Math.round(alvClamp(k, 0, 1) * ALV_SUN_STEPS) / ALV_SUN_STEPS, lowQ = alvClamp(1 - this.sun(q) * 1.4, 0, 1);
    const core = alvLerp3([255, 236, 200], [255, 132, 72], lowQ), halo = this.tint(q);
    if (typeof Biombo !== 'undefined') {
      Biombo.glow(ctx, x, cy, r * (5 + 3 * lowK), halo, 0.38 + 0.25 * lowK);
      Biombo.glow(ctx, x, cy, r * 1.9, core, 0.7);
    }
    ctx.fillStyle = this.rgba(alvLerp3(core, [255, 252, 240], 0.45), 1);
    ctx.beginPath(); ctx.ellipse(x, cy, r, r * (0.84 + 0.16 * alvClamp(h * 3, 0, 1)), 0, 0, Math.PI * 2); ctx.fill();
    return cy;
  },

  // lua: apaga com a aurora
  drawMoon(ctx, x, y, r, k) {
    const a = alvClamp(1 - k / 0.62, 0, 1);
    if (a <= 0.003) return;
    if (typeof Biombo !== 'undefined') Biombo.glow(ctx, x, y, r * 4.5, [190, 210, 255], 0.4 * a);
    ctx.fillStyle = this.rgba([238, 242, 255], a);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = this.rgba([180, 190, 220], 0.35 * a);
    for (const [dx, dy, s] of [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.16], [-0.05, 0.4, 0.12]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, s * r, 0, Math.PI * 2); ctx.fill(); }
  },
};
