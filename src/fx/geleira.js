// Geleira, o Monge Feiticeiro do Gelo: impactos, projéteis, os ESPELHOS no palco, o CRISTAL e os eventos da mecânica.
// Linguagem: GELO ESPELHADO (lâminas de vidro de gelo de pé, com a face polida e a runa 鏡; lascas que giram e
// relampejam), FEIXE DE FRIO (o raio que dobra nos espelhos e esfria: ciano, depois azul, depois branco-violeta com
// flocos) e GEADA (o chão que estala em cristais, flocos hexagonais). Nunca usa os efeitos genéricos de gelo
// (ice/iceBig/encase): tudo aqui tem prefixo glr. Combos em fx/geleira-combo.js; o supremo em fx/geleira-cine.js.
'use strict';

const glrK4 = () => typeof Kairos !== 'undefined';
const GLR_ICE_ARR = [159, 230, 255], GLR_SNOW_ARR = [242, 248, 252];
// a cor do feixe por Frio (0 a 3) e o brilho
const GLR_FRIO_RGB = ['159,230,255', '110,200,255', '150,170,255', '236,240,255'];
// a lasca de espelho no Kairos: triângulo fino e comprido
if (glrK4()) {
  Kairos.defineKind('glrCaco', T => {
    const sh = new T.Shape();
    sh.moveTo(0, 1.1); sh.lineTo(0.32, -0.2); sh.lineTo(0.12, -0.9); sh.lineTo(-0.28, -0.4); sh.lineTo(0, 1.1);
    return new T.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false });
  });
}

Object.assign(PROJ_SFX, { glrRaio: 'glrRaio', glrLanca: 'glrLanca', glrEstalactite: 'glrEstalactite', glrEspinhos: 'glrLanca' });
Object.assign(MVFX_SFX, {
  glrToqueFx: ['glrTilin', 0.25], glrLascaFx: ['glrTilin', 0.4], glrCarregaFx: ['glrCarrega', 0.45], glrLaminaFx: ['glrLamina', 0.5], glrLancaFx: ['glrLanca', 0.5],
  glrPingenteFx: ['glrLanca', 0.4], glrChuteFx: ['glrSandalia', 0.2], glrRasteiraFx: ['glrRaspa', 0.5], glrChuvaLascasFx: ['glrTilin', 0.5], glrDisparoFx: ['glrRaio', 0.4],
  glrGeadaCorreFx: ['glrRaspa', 0.6], glrApontaFx: ['glrTilin', 0.4], glrFlorFx: ['glrLanca', 0.6], glrCeuFx: ['glrCarrega', 0.5], glrNevascaFx: ['glrNevasca', 0.6],
  glrIcebergFx: ['glrRacha', 0.5], glrTremorFx: ['glrRacha', 0.7], glrPassoFx: ['glrRaspa', 0.15], glrAgulhaFx: ['glrTilin', 0.5], glrGeadaChaoFx: ['glrRaspa', 0.5],
  glrCouracaFx: ['glrRacha', 0.35], glrGranizoFx: ['glrTilin', 0.3], glrRastroPingenteFx: ['glrTilin', 0.4], glrMarteloFx: ['glrRacha', 0.4], glrClaraoFx: ['glrReflexo', 0.4],
  glrRaioCurtoFx: ['glrRaio', 0.6],
});
Object.assign(ELEMENT_SFX, { glrRaioFrio: 'glrTilin', glrLamina: 'glrTilin', glrBlocoHit: 'glrRacha', glrEstilhacoHit: 'glrEstilhaca', glrCristalHit: 'glrCristal', glrXHit: 'glrXEstouro', glrAvalancheHit: 'glrRacha' });

// ---------- peças ----------
// flocos: pó de neve e flocos de seis braços que voam e caem devagar
FXD.glrFlocos = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, g = e.grav !== undefined ? e.grav : 600, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 120) * DEG;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 360) * (0.3 + rr() * 0.7), sz = (e.size || 4) * (0.5 + rr() * 0.9), spin = rr() * 6;
      const t = age - rr() * (e.stagger || 0);
      if (t <= 0) continue;
      const k = (1 - Math.exp(-2.4 * t)) / 2.4, x = e.x + Math.cos(a) * sp * k + Math.sin(t * 5 + i) * 4, y = Math.min(-1, e.y + Math.sin(a) * sp * k + 0.3 * g * t * t);
      ctx.globalAlpha = Math.max(0, Math.min(1, (e.life - age) / 0.25));
      if (i % 3 === 0) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(spin + t * 3);
        for (const [w, c] of [[2.6, 'rgba(42,74,102,0.85)'], [1.2, '#ffffff']]) {
          ctx.strokeStyle = c; ctx.lineWidth = w;
          for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3; poly(ctx, [[-Math.cos(b) * sz, -Math.sin(b) * sz], [Math.cos(b) * sz, Math.sin(b) * sz]]); ctx.stroke(); }
        }
        ctx.restore();
      } else { ctx.fillStyle = `rgba(${e.rgb || '242,248,252'},0.95)`; circle(ctx, x, y, sz * 0.45); ctx.fill(); }
    }
  },
};
// lascas de espelho: triângulos finos que giram, relampejam e caem
FXD.glrLascas = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 12;
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * (e.spread || 300) * DEG, sp = (e.speed || 560) * (0.35 + rr() * 0.65);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1000 * age * age);
      const r = (6 + rr() * 9) * (e.size || 1), rot = rr() * 6 + age * (rr() - 0.5) * 20, glint = Math.sin(rot * 2 + i);
      ctx.globalAlpha = Math.max(0, Math.min(1, (e.life - age) / 0.3));
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      glrFill(ctx, [[0, -r], [r * 0.32, r * 0.2], [r * 0.1, r * 0.9], [-r * 0.28, r * 0.4]], glint > 0.6 ? '#ffffff' : 'rgba(205,240,252,0.9)', '#2a4a66', 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.9; poly(ctx, [[0, -r * 0.8], [r * 0.12, r * 0.4]]); ctx.stroke();
      ctx.restore();
    }
  },
};
// o brilho de estrela (a reflexão no espelho, o toque do disco)
FXD.glrEstrela = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 40) * (0.6 + 0.6 * Ease.o(Math.min(1, k * 3)));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
    const col = e.rgb || '220,246,255';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 0.7);
    g.addColorStop(0, `rgba(255,255,255,0.95)`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, R * 0.7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (const [a, l, w] of [[0, R, R * 0.07], [Math.PI / 2, R, R * 0.07], [Math.PI / 4, R * 0.55, R * 0.05], [-Math.PI / 4, R * 0.55, R * 0.05]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + (e.rot || 0));
      ctx.beginPath(); ctx.moveTo(-l, 0); ctx.lineTo(0, -w); ctx.lineTo(l, 0); ctx.lineTo(0, w); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  },
};
// anel hexagonal que abre (o feitiço que pega, a reflexão, o cristal que fecha com r1 < r0)
FXD.glrHexAnel = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = lerp(e.r0 || 10, e.r1 || 90, Ease.o(k));
    ctx.save(); ctx.translate(x, y); ctx.scale(1, e.squash || 1); ctx.rotate(e.rot || 0);
    ctx.globalAlpha = 0.85 * (1 - k);
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + Math.PI / 6; if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.strokeStyle = 'rgba(22,44,76,0.8)'; ctx.lineWidth = (e.w || 4) + 1.6; ctx.stroke();
    ctx.strokeStyle = `rgba(${e.rgb || GLR_ICE_RGB},1)`; ctx.lineWidth = e.w || 4; ctx.stroke();
    ctx.restore();
  },
};
// texto no mundo (ESPELHO, GEADA, CRISTAL, ESTILHAÇO, DEGELO)
FXD.glrTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = GLR_INK; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#eaf6ff'; ctx.fillText(e.text, x, y - k * 22);
  },
};
// a geada que corre no chão (de x0 a x1), em cristais que estalam
FXD.glrGeadaChao = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / (e.tempo || 0.16))), x1 = lerp(e.x0, e.x1, grow), rr = rng(e.seed);
    ctx.globalAlpha = Math.min(1, (1 - k) * 1.6);
    ctx.fillStyle = 'rgba(214,240,252,0.7)'; ctx.fillRect(Math.min(e.x0, x1), -3, Math.abs(x1 - e.x0), 4);
    const n = Math.round(Math.abs(x1 - e.x0) / 16);
    for (let i = 0; i < n; i++) {
      const x = lerp(e.x0, x1, (i + rr()) / Math.max(1, n)), h = 6 + rr() * 12;
      glrFill(ctx, [[x - 3, -1], [x - 1, -h], [x + 1.5, -h * 0.6], [x + 3, -1]], 'rgba(220,246,255,0.92)', '#2a4a66', 0.9);
    }
  },
};
// espinhos de gelo que nascem do chão em x (h de altura; n espinhos em leque), seguram e estilhaçam
FXD.glrPicos = {
  layer: 'mid0', life: 0.6,
  draw(ctx, e, age) {
    const t = age - (e.delay || 0);
    if (t < 0) return;
    const k = t / (e.life - (e.delay || 0)), up = Ease.back ? Ease.back(Math.min(1, t / 0.07)) : Ease.o(Math.min(1, t / 0.07)), rr = rng(e.seed), n = e.n || 3;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * (e.gap || 22), ang = off * 0.006 * (e.leque || 1) + (rr() - 0.5) * 0.12, h = (e.h || 140) * (i === (n - 1) >> 1 ? 1 : 0.55 + rr() * 0.3) * up, w = (e.w || 16) * (0.7 + rr() * 0.4);
      ctx.save(); ctx.translate(e.x + off * (e.face || 1), 0); ctx.rotate(ang * (e.face || 1));
      glrFill(ctx, [[-w, 0], [-w * 0.4, -h * 0.6], [0, -h], [w * 0.45, -h * 0.55], [w, 0]], 'rgba(205,240,252,0.92)', GLR_INK, 1.8);
      glrFill(ctx, [[-w * 0.4, -h * 0.6], [0, -h], [w * 0.05, -h * 0.2], [-w * 0.6, -2]], 'rgba(255,255,255,0.65)', null);
      ctx.strokeStyle = 'rgba(42,74,102,0.6)'; ctx.lineWidth = 1; poly(ctx, [[0, -h], [w * 0.1, -2]]); ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  },
};
// a meia-lua de gelo da Lâmina de Geada: cresce do disco e corta
FXD.glrMeiaLua = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, R = e.r || 110, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.4));
    const a0 = (e.a0 !== undefined ? e.a0 : -110) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.7 - k * 0.3));
    const W = (e.w || 26) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.08));
      inner.push([e.x + Math.cos(a) * (R - w * 0.3) * f, e.y + Math.sin(a) * (R - w * 0.3)]);
      outer.push([e.x + Math.cos(a) * (R + w * 0.7) * f, e.y + Math.sin(a) * (R + w * 0.7)]);
    }
    ctx.globalAlpha = 1 - k * k;
    glrFill(ctx, inner.concat(outer.slice().reverse()), 'rgba(214,244,255,0.88)', GLR_INK, 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, outer.slice(4)); ctx.stroke();
    ctx.strokeStyle = 'rgba(47,111,208,0.7)'; ctx.lineWidth = 1.2; poly(ctx, inner.slice(3)); ctx.stroke();
  },
};
// a lança de gelo que sai do disco (de x0 até x0 + len), segura e estilhaça
FXD.glrLancaGelo = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, out = Ease.o(Math.min(1, age / 0.06)), f = e.face || 1, len = (e.len || 200) * out, y = e.y, x0 = e.x;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    const tip = x0 + f * len, hw = (e.w || 12);
    glrFill(ctx, [[x0, y - hw * 0.6], [tip - f * hw * 2, y - hw], [tip, y], [tip - f * hw * 2, y + hw], [x0, y + hw * 0.6]], 'rgba(214,244,255,0.92)', GLR_INK, 2);
    glrFill(ctx, [[x0, y - hw * 0.6], [tip - f * hw * 2, y - hw], [tip, y], [x0, y - 1]], 'rgba(255,255,255,0.7)', null);
    ctx.strokeStyle = 'rgba(47,111,208,0.6)'; ctx.lineWidth = 1.2; poly(ctx, [[x0, y + 2], [tip - f * 6, y + 1]]); ctx.stroke();
    for (let i = 1; i < 4; i++) { const x = x0 + f * len * i / 4; glrFill(ctx, [[x, y - hw * 0.7], [x + f * 10, y - hw * 1.8], [x + f * 14, y - hw * 0.6]], 'rgba(205,240,252,0.9)', GLR_INK, 1.1); }
  },
};
// o redemoinho de nevasca em volta de um ponto (que pode seguir alguém)
FXD.glrRedemoinho = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 110) * (0.7 + 0.4 * k), rr = rng(e.seed);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2) * 0.9; ctx.lineCap = 'round';
    for (let i = 0; i < (e.n || 14); i++) {
      const a0 = rr() * TAU + age * (6 + rr() * 4) * (e.dir || 1), h = (rr() - 0.5) * (e.h || 180), r = R * (0.5 + rr() * 0.5);
      const pts = [];
      for (let j = 0; j < 6; j++) { const a = a0 - j * 0.22 * (e.dir || 1); pts.push([x + Math.cos(a) * r, y + h + Math.sin(a) * r * 0.28]); }
      ctx.strokeStyle = i % 3 ? 'rgba(242,248,252,0.85)' : 'rgba(159,230,255,0.85)'; ctx.lineWidth = 2 + rr() * 2.5;
      poly(ctx, pts); ctx.stroke();
    }
  },
};

// ---------- os ESPELHOS no palco ----------
// uma camada por monge (atrás dos lutadores), recriada no 'frame.geleira'; o estado vem da simulação (F.glrEsp) e o que é
// só desenho (nascimento, clarão da reflexão) mora em GLR_ESP_VIS, pela id do espelho
const GLR_ESP_FX = [null, null], GLR_ESP_VIS = [{}, {}];
const GLR_PANE = [[-20, 0], [-19, -116], [-13, -148], [-4, -166], [5, -156], [12, -140], [18, -114], [20, 0]];
const GLR_RACHAS_DESENHO = [[[-11, -40], [-3, -62], [-12, -84], [-4, -104]], [[8, -70], [1, -96], [11, -120], [3, -140]], [[-16, -126], [0, -110], [14, -96]]];
function glrEspVis(slot, id) { const V = GLR_ESP_VIS[slot]; return V[id] || (V[id] = { t0: Effects.time, ft: -9 }); }
function glrDrawPane(ctx, m, v, now) {
  // a lâmina sobe em 12 quadros pela idade da simulação (m.t): igual com ou sem desenho a cada quadro
  const rise = Math.min(1, (m.t + 1) / 12), sc = rise < 1 ? Ease.o(rise) * (1 + 0.12 * Math.sin(rise * Math.PI)) : 1;
  const melt = m.t > GLR_ESP_VIDA - 60 ? clamp((GLR_ESP_VIDA - m.t) / 60, 0, 1) : 1, fl = clamp(1 - (now - v.ft) / 0.3, 0, 1);
  const tilt = m.kind === 1 ? -m.face * 0.39 : m.kind === 2 ? m.face * 0.39 : 0, f = m.face;
  ctx.save(); ctx.translate(m.x, 0); ctx.globalAlpha *= 0.35 + 0.65 * melt;
  // a crosta de geada na base
  ctx.fillStyle = 'rgba(234,248,255,0.95)'; ctx.beginPath(); ctx.ellipse(0, -2, 30, 7, 0, Math.PI, TAU); ctx.fill();
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.rotate(tilt); ctx.scale(1, sc);
  if (m.lente) { glrDrawLente(ctx, m, fl); ctx.restore(); return; }
  // a lâmina: vidro de gelo, a face polida do lado do monge, o verso fosco
  const g = ctx.createLinearGradient(-20 * f, 0, 20 * f, 0);
  g.addColorStop(0, 'rgba(120,180,215,0.55)'); g.addColorStop(0.55, 'rgba(196,236,250,0.72)'); g.addColorStop(0.8, 'rgba(240,252,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0.95)');
  glrFill(ctx, GLR_PANE, g, null);
  ctx.save(); poly(ctx, GLR_PANE); ctx.closePath(); ctx.clip();
  // o reflexo do céu na face e a runa 鏡 gravada no meio
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(5 * f, 0); ctx.lineTo(15 * f, 0); ctx.lineTo(5 * f, -160); ctx.lineTo(-3 * f, -160); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(150,200,235,0.35)'; ctx.fillRect(-20, -40, 40, 40);
  ctx.strokeStyle = 'rgba(47,111,208,0.35)'; ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; poly(ctx, [[0, -88], [Math.cos(a) * 12, -88 + Math.sin(a) * 18]]); ctx.stroke(); }
  ctx.font = '700 15px "Noto Serif SC", "Hiragino Mincho ProN", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(47,111,208,0.45)'; ctx.fillText('鏡', 0, -58);
  // o que ele segurou: a mancha escura do projétil preso no gelo
  for (let i = 0; i < Math.min(3, m.seg); i++) { ctx.fillStyle = 'rgba(30,40,60,0.45)'; ctx.beginPath(); ctx.ellipse((i - 1) * 4, -50 - i * 30, 6, 9, 0.3, 0, TAU); ctx.fill(); }
  // as rachas
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
  for (let i = 0; i < Math.min(m.r, 3); i++) { poly(ctx, GLR_RACHAS_DESENHO[i]); ctx.stroke(); }
  ctx.strokeStyle = '#2a4a66'; ctx.lineWidth = 0.9;
  for (let i = 0; i < Math.min(m.r, 3); i++) { poly(ctx, GLR_RACHAS_DESENHO[i]); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = GLR_INK; ctx.lineWidth = 2.4; poly(ctx, GLR_PANE); ctx.closePath(); ctx.stroke();
  // o fio de luz na face polida
  ctx.strokeStyle = `rgba(255,255,255,${0.7 + fl * 0.3})`; ctx.lineWidth = 1.6; poly(ctx, GLR_PANE.slice(f > 0 ? 4 : 0, f > 0 ? 8 : 4)); ctx.stroke();
  if (fl > 0.02) {
    ctx.globalCompositeOperation = 'lighter';
    const h = ctx.createLinearGradient(0, 0, 0, -164);
    h.addColorStop(0, `rgba(${GLR_GLOW_RGB},0)`); h.addColorStop(0.5, `rgba(${GLR_GLOW_RGB},${0.7 * fl})`); h.addColorStop(1, `rgba(255,255,255,${0.4 * fl})`);
    glrFill(ctx, GLR_PANE, h, null);
  }
  ctx.restore();
  // gotas do degelo nos últimos quadros
  if (melt < 1 && (m.t % 7) === 0 && typeof Particles !== 'undefined') Particles.burst(PT.DUST, m.x + (m.t % 13) - 6, -60 - (m.t % 50), 1, { dir: 90, spread: 10, speed: 80, size: 3, life: 0.5, alpha: 0.8, grow: 0.6, drag: 0.4, grav: 1400, rgb: GLR_ICE_ARR });
}
// a lente (Espelho Diante) não é lâmina: um aro oco de cobalto num pé de gelo; o raio dele passa pelo vão
function glrDrawLente(ctx, m, fl) {
  const aro = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, -100, 21, 36, 0, 0, TAU); ctx.stroke(); };
  glrFill(ctx, [[-6, 0], [-2, -64], [2, -64], [6, 0]], 'rgba(214,242,255,0.92)', GLR_INK, 2);
  ctx.fillStyle = 'rgba(140,200,255,0.13)'; ctx.beginPath(); ctx.ellipse(0, -100, 21, 36, 0, 0, TAU); ctx.fill();
  aro(11, GLR_INK); aro(6.5, '#2f6fd0'); aro(1.8, `rgba(255,255,255,${0.55 + 0.45 * fl})`);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
  for (let i = 0; i < Math.min(m.r, 3); i++) { const a = 0.7 + i * 2.1, c = Math.cos(a), n = Math.sin(a); poly(ctx, [[c * 16, -100 + n * 30], [c * 27, -100 + n * 43]]); ctx.stroke(); }
  if (fl > 0.02) { ctx.globalCompositeOperation = 'lighter'; aro(14, `rgba(${GLR_GLOW_RGB},${0.7 * fl})`); }
}
FXD.glrEspelhos = {
  layer: 'back', life: 1e6,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters ? M.fighters[e.slot] : null;
    if (!F || F.char !== 'geleira' || !F.glrEsp) return;
    const now = Effects.time;
    for (const m of F.glrEsp) glrDrawPane(ctx, m, glrEspVis(e.slot, m.id), now);
  },
};
// os efeitos que duram (os espelhos, o cristal, a cena do supremo) vão para o fim da lista a cada quadro: com o teto de
// efeitos cheio (muitos flocos e lascas), o mais velho sai da lista e eles sumiam por um instante
function glrMantem(e) {
  const L = Effects.list, i = L.indexOf(e);
  if (i === L.length - 1) return;
  if (i >= 0) L.splice(i, 1);
  L.push(e);
}
const glrVivo = e => e && Effects.time - e.t0 <= e.life;
function glrEnsureEspelhos(slot) {
  const r = GLR_ESP_FX[slot];
  if (glrVivo(r)) { glrMantem(r); return; }
  GLR_ESP_FX[slot] = Effects.spawn('glrEspelhos', { slot, life: 1e6 });
}

// ---------- o CRISTAL no rival ----------
// prisma de gelo espelhado em volta do corpo congelado (por cima dele, camada 'mid'+alvo); some quando o cristal acaba
const GLR_CRISTAL_FX = [null, null];
FXD.glrCristalFX = {
  life: 4,
  draw(ctx, e, age, env) {
    const M = env.M, D = M ? M.fighters[e.target] : null;
    if (!D || !D.glrCristal || D.st !== 'frozen') { e.life = Math.min(e.life, age); return; }
    const x = D.x, y = D.y, k = Ease.o(Math.min(1, age / 0.15)), W = 62 * k, H = 214;
    const pts = [[x - W * 0.8, y], [x - W, y - 70], [x - W * 0.8, y - H * 0.88], [x, y - H], [x + W * 0.8, y - H * 0.88], [x + W, y - 70], [x + W * 0.8, y]];
    const g = ctx.createLinearGradient(x - W, y - H, x + W, y);
    g.addColorStop(0, 'rgba(240,252,255,0.55)'); g.addColorStop(0.5, 'rgba(170,220,245,0.35)'); g.addColorStop(1, 'rgba(110,170,215,0.5)');
    glrFill(ctx, pts, g, GLR_INK, 3);
    // as faces do prisma e o brilho que corre nelas
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4;
    poly(ctx, [[x, y - H], [x - W * 0.2, y]]); ctx.stroke(); poly(ctx, [[x - W, y - 70], [x - W * 0.2, y - 90], [x + W, y - 70]]); ctx.stroke();
    const s = (age * 0.9) % 1.4 - 0.2;
    ctx.save(); poly(ctx, pts); ctx.closePath(); ctx.clip();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(x - W + s * 2 * W, y - H); ctx.lineTo(x - W + s * 2 * W + 18, y - H); ctx.lineTo(x - W + s * 2 * W - 30, y); ctx.lineTo(x - W + s * 2 * W - 48, y); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = `rgba(${GLR_ICE_RGB},0.95)`; ctx.lineWidth = 1.6; poly(ctx, pts); ctx.closePath(); ctx.stroke();
    // a geada no chão em volta
    ctx.fillStyle = 'rgba(234,248,255,0.9)'; ctx.beginPath(); ctx.ellipse(x, -2, W * 1.2, 8, 0, Math.PI, TAU); ctx.fill();
  },
};
function glrEnsureCristal(target) {
  const r = GLR_CRISTAL_FX[target];
  if (glrVivo(r)) { glrMantem(r); return; }
  GLR_CRISTAL_FX[target] = Effects.spawn('glrCristalFX', { target, layer: 'mid' + target, life: 4 });
}

// ---------- ajudas ----------
// sons que podem vir em rajada (a reflexão, a lente): no máximo um a cada 0,12 s por monge
const GLR_SOM_T = [-9, -9];
function glrSom(slot, n, g, pitch) { if (Effects.time - GLR_SOM_T[slot] < 0.12) return; GLR_SOM_T[slot] = Effects.time; Sound.sfx(n, g, { pitch }); }
const glrFlocos = (x, y, n, o = {}) => Effects.spawn('glrFlocos', Object.assign({ x, y, n, life: 0.9 }, o));
const glrLascas = (x, y, n, o = {}) => Effects.spawn('glrLascas', Object.assign({ x, y, n, life: 1 }, o));
const glrEstrela = (x, y, r, o = {}) => Effects.spawn('glrEstrela', Object.assign({ p: [x, y], r, life: 0.3 }, o));
const glrTag = (x, y, text, color, size = 24) => Effects.spawn('glrTag', { p: [x, y], text, color, size, life: 1 });
function glrPo(x, y, n = 5, speed = 200, dir = -90, spread = 160) {
  Particles.burst(PT.DUST, x, y, n, { dir, spread, speed, size: 14, flat: 0.4, rise: 4, life: 0.6, alpha: 0.4, grow: 1.7, drag: 3.2, rgb: GLR_SNOW_ARR });
}
const glrDiscoOf = view => { const B = view && view.S ? glrMirrorFrame(view.S) : null; return B ? B.c.slice() : view && view.S ? view.S.hF.slice() : [0, -100]; };
const glrMaoOf = view => (view && view.S ? view.S.hF.slice() : [0, -100]);
const glrPeOf = view => (view && view.S && view.S.fF ? view.S.fF.slice() : [0, -10]);
const glrViewOf = (G, slot) => (G && G.views ? G.views[slot] : null);

// ---------- impactos ----------
function glrHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 32 * s, color: '159,230,255', spikeColor: '255,255,255', spikes: 6 });
  if (dmg > 30) bloodSpray(x, y, Math.max(1, Math.round(dmg / 30)), dir);
  glrFlocos(x, y, Math.round(6 + s * 6), { dir: dir > 0 ? -40 : -140, spread: 120, speed: 420 * s, size: 3.6 + s });
  if (big >= 2) {
    if (glrK4()) { Kairos.impactFrame(2, { ink: [18, 14, 11], paper: [226, 246, 255] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); }
    Effects.spawn('glrHexAnel', { p: [x, y], r0: 20, r1: 150, w: 5, life: 0.34 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // o toque do disco: o estalo seco da geada
  glrToque: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big); glrEstrela(x, y, 30); },
  // a lasca do espelho: lascas que voam em leque
  glrLasca: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 0.9, big); glrLascas(x, y, 7 + big * 4, { dir: dir > 0 ? -40 : -140, spread: 110, speed: 520, size: 0.8 }); },
  // a meia-lua de gelo: estoura em lascas e o anel achatado corre no chão
  glrLamina: (x, y, dir, big, dmg) => {
    glrHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    glrLascas(x, y, 10 + big * 3, { dir: dir > 0 ? -30 : -150, spread: 120, speed: 640, size: 1 });
    Effects.spawn('ring', { p: [x, -2], r0: 14, r1: 120 + big * 40, w: 6, squash: 0.22, color: '234,248,255', life: 0.32 });
    if (glrK4()) { Kairos.light(x, y, [170, 225, 250], 240, 0.22, 0.5); if (big) Kairos.debris('glrCaco', x, y, 3 + big * 2, { speed: 520, size: 7, spread: 220, color: 0xdff4ff, life: 1 }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // a lança: estilhaça no corpo e as lascas seguem a direção dela
  glrLancaHit: (x, y, dir, big, dmg) => {
    glrHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    glrLascas(x, y, 12, { dir: dir > 0 ? -10 : -170, spread: 70, speed: 760, size: 1 });
    if (glrK4()) Kairos.debris('glrCaco', x, y, 4, { speed: 640, size: 7, spread: 120, color: 0xdff4ff, life: 1, dir: dir > 0 ? 0 : 180 });
    Camera.shake(6 + big * 2, 0.22);
  },
  // o pingente que nasce do chão: lascas para cima
  glrPingente: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 1, big); glrLascas(x, y, 9, { dir: -90, spread: 70, speed: 680, size: 0.9 }); },
  glrChute: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 50, w: 3, color: '242,248,252', life: 0.16 }); },
  glrGranizo: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big); glrFlocos(x, y, 12, { dir: dir > 0 ? -20 : -160, spread: 60, speed: 640, size: 3.2, grav: 1200 }); },
  // o raio de frio: o clarão ciano e o anel hexagonal; com Frio alto, a luz e a lasca
  glrRaioHit: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 1, big); Effects.spawn('glrHexAnel', { p: [x, y], r0: 8, r1: 70, w: 3, life: 0.24 }); },
  glrRaioFrio: (x, y, dir, big, dmg) => {
    glrHitCore(x, y, dir, dmg, 1.3, big);
    Effects.spawn('glrHexAnel', { p: [x, y], r0: 10, r1: 110, w: 5, life: 0.3, rgb: '236,240,255' });
    glrLascas(x, y, 8, { spread: 360, speed: 420, size: 0.7 });
    if (glrK4()) { Kairos.light(x, y, [200, 220, 255], 300, 0.3, 0.7); Kairos.chroma(0.12, 0.12); }
  },
  glrFlorHit: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 1.2, big); glrLascas(x, y, 14, { dir: -90, spread: 120, speed: 760, size: 1 }); },
  glrNevascaHit: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 1.2, big); Effects.spawn('glrRedemoinho', { p: [x, y], r: 90, life: 0.6, n: 12 }); },
  glrEstalactiteHit: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 1, big); glrLascas(x, y, 8, { dir: 90, spread: 200, speed: 420, size: 0.8 }); },
  glrClarao: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 0.8, big); glrEstrela(x, y, 54, { rot: 0.4 }); },
  glrBlocoHit: (x, y, dir, big, dmg) => {
    glrHitCore(x, y, dir, dmg, 1.6, big);
    glrLascas(x, y, 18, { spread: 300, speed: 700, size: 1.3 });
    if (glrK4()) Kairos.debris('glrCaco', x, y, 8, { speed: 700, size: 9, spread: 360, color: 0xcfeefc, life: 1.2 });
  },
  glrEstilhacoHit: (x, y, dir, big, dmg) => {
    glrHitCore(x, y, dir, dmg, 1.5, big);
    glrLascas(x, y, 22, { spread: 360, speed: 760, size: 1.2 });
    if (glrK4()) { Kairos.debris('glrCaco', x, y, 10, { speed: 760, size: 9, spread: 360, color: 0xe6f8ff, life: 1.3 }); Kairos.chroma(0.2, 0.15); }
  },
  glrAvalancheHit: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 1.5, big); glrFlocos(x, y, 30, { dir: dir > 0 ? -30 : -150, spread: 100, speed: 820, size: 4.5, grav: 900 }); glrPo(x, -6, 8, 380); },
  glrCristalHit: (x, y, dir, big, dmg) => { glrHitCore(x, y, dir, dmg, 1.4, big); Effects.spawn('glrHexAnel', { p: [x, y], r0: 160, r1: 30, w: 6, life: 0.3 }); },
});

// ---------- projéteis ----------
// o raio de frio: o rastro guarda as últimas posições (mostra a dobra da reflexão), largo e mais branco a cada Frio
const GLR_TRILHA = new Map();
PROJ.glrRaio.draw = (ctx, P, x, y) => {
  const f = clamp(P.glrFrio || 0, 0, 3), col = GLR_FRIO_RGB[f];
  let tr = GLR_TRILHA.get(P.id);
  if (!tr) { tr = []; GLR_TRILHA.set(P.id, tr); }
  const last = tr[tr.length - 1];
  if (!last || Math.hypot(last[0] - x, last[1] - y) > 3) tr.push([x, y]);
  while (tr.length > 7 + f * 2) tr.shift();
  const pts = tr.slice(), d = Math.hypot(P.vx, P.vy) || 1, cauda = 92 + f * 20;
  // o feixe nunca é mais curto que a cauda (no nascimento e logo depois da dobra)
  const ini = pts[0], tam = Math.hypot(x - ini[0], y - ini[1]);
  if (pts.length < 2 || (tam < cauda && pts.length < 4)) pts.unshift([x - P.vx / d * cauda, y - P.vy / d * cauda]);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${col},0.35)`; ctx.lineWidth = 20 + f * 6; poly(ctx, pts); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  // a borda de tinta azul-escura lê o feixe claro no palco de neve
  ctx.strokeStyle = 'rgba(22,44,76,0.95)'; ctx.lineWidth = f ? 12 + f * 2.5 : 15; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 8 + f * 2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 + f * 0.7; poly(ctx, pts); ctx.stroke();
  // a ponta: um floco que gira; com Frio alto, flocos soltos no rastro
  ctx.translate(x, y); ctx.rotate((P.t || 0) * 0.3);
  for (const [w, c] of [[4.4, GLR_INK], [2.2, '#ffffff']]) {
    ctx.strokeStyle = c; ctx.lineWidth = w;
    for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3, r = 9 + f * 3; poly(ctx, [[-Math.cos(b) * r, -Math.sin(b) * r], [Math.cos(b) * r, Math.sin(b) * r]]); ctx.stroke(); }
  }
  ctx.restore();
  if (f >= 2 && (P.t || 0) % 3 === 0 && typeof Particles !== 'undefined') Particles.burst(PT.DUST, x, y, 1, { spread: 360, speed: 60, size: 4, life: 0.4, alpha: 0.8, grow: 0.5, drag: 2, rgb: [236, 240, 255] });
};
// a lança do chão: a racha de geada brilha, a lança sobe, segura e estilhaça
PROJ.glrLanca.draw = (ctx, P, x) => {
  const t = P.t || 0, a = P.glrAtraso || 0, f = clamp(P.glrFrio || 0, 0, 3);
  ctx.save();
  if (t < a) {
    const k = t / Math.max(1, a);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${GLR_FRIO_RGB[f]},${0.4 + k * 0.5})`; ctx.beginPath(); ctx.ellipse(x, -2, 30 + k * 10, 5, 0, 0, TAU); ctx.fill();
    ctx.restore(); return;
  }
  const u = t - a, up = Math.min(1, u / 3), out = u > 9 ? Math.max(0, 1 - (u - 9) / 7) : 1, h = (130 + f * 14) * up;
  ctx.globalAlpha = out;
  glrFill(ctx, [[x - 20, 0], [x - 9, -h * 0.55], [x - 2, -h], [x + 10, -h * 0.5], [x + 20, 0]], 'rgba(214,244,255,0.94)', GLR_INK, 2.2);
  glrFill(ctx, [[x - 9, -h * 0.55], [x - 2, -h], [x - 1, -6], [x - 14, -2]], 'rgba(255,255,255,0.7)', null);
  glrFill(ctx, [[x - 30, 0], [x - 22, -h * 0.35], [x - 14, 0]], 'rgba(205,240,252,0.9)', GLR_INK, 1.4);
  glrFill(ctx, [[x + 14, 0], [x + 24, -h * 0.3], [x + 30, 0]], 'rgba(205,240,252,0.9)', GLR_INK, 1.4);
  if (f) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${GLR_FRIO_RGB[f]},0.8)`; ctx.lineWidth = 3; poly(ctx, [[x - 2, -h], [x - 1, -4]]); ctx.stroke(); }
  ctx.restore();
};
PROJ.glrGerente.draw = () => {};
// a estalactite: o pingente que cai, com o alvo marcado no chão
PROJ.glrEstalactite.draw = (ctx, P, x, y) => {
  ctx.save();
  ctx.strokeStyle = 'rgba(159,230,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, -2, 26, 5, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(234,246,255,0.5)'; ctx.lineWidth = 2;
  for (const dx of [-8, 0, 8]) poly(ctx, [[x + dx, y - 60], [x + dx, y - 150]]), ctx.stroke();
  glrFill(ctx, [[x - 14, y - 40], [x + 14, y - 40], [x + 4, y + 10], [x, y + 36], [x - 4, y + 10]], 'rgba(214,244,255,0.95)', GLR_INK, 2);
  glrFill(ctx, [[x - 14, y - 40], [x - 2, y - 40], [x - 1, y + 30], [x - 4, y + 10]], 'rgba(255,255,255,0.7)', null);
  ctx.fillStyle = '#f2f8fc'; ctx.beginPath(); ctx.ellipse(x, y - 42, 17, 6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = GLR_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
};
// o anel de espinhos do Iceberg
PROJ.glrEspinhos.draw = (ctx, P, x) => {
  const k = clamp((P.t || 0) / 5, 0, 1);
  ctx.save();
  for (let i = -4; i <= 4; i++) {
    const px = x + i * 26, h = (34 - Math.abs(i) * 4) * Math.sin(Math.PI * Math.min(1, k * 1.2 + 0.1));
    glrFill(ctx, [[px - 7, 0], [px, -h], [px + 7, 0]], 'rgba(214,244,255,0.92)', GLR_INK, 1.4);
  }
  ctx.restore();
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: os espelhos dele no palco, o cristal no rival, a geada nos passos, a limpeza do rastro dos raios, o
  // espelho que não suja de sangue, entrada e vitória
  'frame.geleira'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0, G0 = typeof G !== 'undefined' ? G : null, M = G0 && G0.M, O = M ? M.fighters[1 - F.slot] : null;
    view.weaponBlood = 0;
    glrEnsureEspelhos(F.slot);
    if (O && O.glrCristal && O.st === 'frozen') glrEnsureCristal(O.slot);
    if (M && M.cine && M.cine.id === 'glrFlor' && M.cine.a === F.slot && typeof GLR_X_FX !== 'undefined') for (const e of GLR_X_FX) if (glrVivo(e)) glrMantem(e);
    if (F.st === 'walk' && t % 14 === 0) Decals.frost(F.x - F.face * 8, 26);
    if (F.st === 'run' && t % 6 === 0) glrPo(F.x - F.face * 20, -6, 2, 160);
    if (t % 30 === 0 && M) {
      for (const id of GLR_TRILHA.keys()) if (!M.projectiles.some(P => P.id === id && !P.dead)) GLR_TRILHA.delete(id);
      const V = GLR_ESP_VIS[F.slot];
      for (const id in V) if (!F.glrEsp || !F.glrEsp.some(m => String(m.id) === id)) delete V[id];
    }
    if (typeof glrComboFrame === 'function') glrComboFrame(F, view);
    if (F.anim === 'intro') {
      if (F.af === 84) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 90); glrFlocos(c[0], c[1], 20, { spread: 360, speed: 300, size: 4 }); if (ex) ex.aura.kick(view.S.hip[0], view.S.hip[1] - 40, 500); Sound.sfx('glrEspelho', 0.7); }
      if (F.af === 20) { const h = view.S.head; Effects.spawn('glrFlocos', { x: h[0] + F.face * 20, y: h[1] + 6, n: 6, speed: 60, size: 3, life: 0.8 }); }
    }
    if (F.anim === 'victory' && F.af === 56) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 80); Sound.sfx('glrTilin', 0.6, { pitch: 1.3 }); }
  },
  'land.geleira'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) { glrPo(F.x, -4, 5, 220); Effects.spawn('glrHexAnel', { p: [F.x, -2], r0: 10, r1: 70, w: 3, squash: 0.22, life: 0.3 }); }
  },
  'jump.geleira'(F) { glrPo(F.x, -4, 4, 200); glrFlocos(F.x, -10, 6, { speed: 160, size: 3 }); },
  'dash.geleira'(F) { glrPo(F.x - F.face * 20, -6, 4, 260, F.face > 0 ? 180 : 0, 40); Effects.spawn('glrGeadaChao', { x0: F.x, x1: F.x - F.face * 90, life: 0.8 }); },

  glrToqueFx(F, view) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 26); glrFlocos(c[0], c[1], 5, { dir: F.face > 0 ? -20 : -160, spread: 60, speed: 260, size: 3 }); },
  glrLascaFx(F, view) { const c = glrDiscoOf(view); glrLascas(c[0], c[1], 6, { dir: F.face > 0 ? -50 : -130, spread: 60, speed: 480, size: 0.6 }); },
  // junta o feitiço: flocos convergem para o disco e o calor sobe
  glrCarregaFx(F, view) {
    const c = glrDiscoOf(view);
    Effects.spawn('glrHexAnel', { p: c, r0: 60, r1: 10, w: 2, life: 0.2 });
    if (view.extra) view.extra.heat = Math.max(view.extra.heat, 0.7);
  },
  glrLaminaFx(F, view) {
    const S = view.S, c = glrDiscoOf(view);
    Effects.spawn('glrMeiaLua', { x: S.sh[0], y: S.sh[1] + 10, r: Math.max(90, Math.hypot(c[0] - S.sh[0], c[1] - S.sh[1]) + 50), face: F.face, a0: -120, a1: 50, w: 30, life: 0.26 });
    if (glrK4()) Kairos.shot('push', { dir: F.face });
  },
  glrLancaFx(F, view) { const c = glrDiscoOf(view); Effects.spawn('glrLancaGelo', { x: c[0], y: c[1], face: F.face, len: 200, w: 13, life: 0.34 }); glrEstrela(c[0], c[1], 40); },
  glrPingenteFx(F) { Effects.spawn('glrPicos', { x: F.x + F.face * 82, h: 200, n: 3, gap: 20, face: F.face, life: 0.55, layer: 'mid' + F.slot }); glrPo(F.x + F.face * 82, -4, 5, 240); },
  glrChuteFx(F, view) { const p = glrPeOf(view); glrFlocos(p[0], p[1], 6, { speed: 220, size: 3 }); },
  glrRasteiraFx(F) { Effects.spawn('glrGeadaChao', { x0: F.x, x1: F.x + F.face * 130, life: 1 }); glrPo(F.x + F.face * 60, -6, 5, 260); },
  glrChuvaLascasFx(F, view) { const c = glrDiscoOf(view); glrLascas(c[0], c[1], 10, { dir: 90, spread: 80, speed: 380, size: 0.8 }); },
  // o raio sai do disco: o clarão e o anel
  glrDisparoFx(F, view) {
    const c = glrDiscoOf(view);
    glrEstrela(c[0], c[1], 24, { life: 0.14 });
    Effects.spawn('glrHexAnel', { p: c, r0: 6, r1: 40, w: 2, life: 0.14 });
    if (view.extra) view.extra.flash = 1;
    if (glrK4()) Kairos.light(c[0], c[1], [170, 230, 255], 140, 0.2, 0.4);
  },
  glrGeadaCorreFx(F) { Effects.spawn('glrGeadaChao', { x0: F.x + F.face * 40, x1: F.x + F.face * 290, life: 1.4, tempo: 0.28 }); },
  glrApontaFx(F, view) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 50); if (view.extra) view.extra.flash = 0.8; },
  // a flor de gelo: pétalas de espinho em volta dele
  glrFlorFx(F) {
    for (const [dx, h, d] of [[-50, 170, 0], [0, 250, 0.03], [56, 210, 0.02], [-90, 110, 0.05], [96, 130, 0.05]]) Effects.spawn('glrPicos', { x: F.x + F.face * dx, h, n: 1, w: 18, face: F.face, delay: d, life: 0.6, layer: 'mid' + F.slot });
    glrFlocos(F.x, -100, 24, { dir: -90, spread: 70, speed: 820, size: 4.5, grav: 1000 });
  },
  glrCeuFx(F, view) { const c = glrDiscoOf(view); Effects.spawn('glrHexAnel', { p: [c[0], c[1] - 40], r0: 20, r1: 120, w: 4, life: 0.4 }); glrFlocos(c[0], c[1] - 40, 14, { dir: -90, spread: 50, speed: 700, size: 3.6 }); },
  glrNevascaFx(F) { Effects.spawn('glrRedemoinho', { p: [F.x, -110], r: 120, life: 0.8, n: 18, dir: F.face }); },
  glrIcebergFx(F) { Effects.spawn('glrIcebergFX', { slot: F.slot, life: 0.9 }); },
  glrTremorFx(F, view, e) {
    const r = (e && e.o && e.o.r) || 100;
    Effects.spawn('ring', { p: [F.x, -2], r0: 10, r1: r + 30, w: 6, squash: 0.2, color: '234,248,255', life: 0.3 });
    Effects.spawn('glrPicos', { x: F.x, h: 60, n: 7, gap: 30, leque: 3, face: F.face, life: 0.5, layer: 'front' });
    glrPo(F.x, -4, 8, 360); Decals.frost(F.x, r + 20); Camera.shake(7, 0.2);
  },
  glrPassoFx(F) { glrPo(F.x - F.face * 10, -4, 2, 120); },
  glrAgulhaFx(F, view) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 34); Effects.spawn('glrPicos', { x: F.x + F.face * 60, h: 230, n: 1, w: 12, face: F.face, life: 0.45, layer: 'mid' + F.slot }); },
  glrGeadaChaoFx(F) { Effects.spawn('glrGeadaChao', { x0: F.x + F.face * 40, x1: F.x + F.face * 170, life: 1 }); glrFlocos(F.x + F.face * 100, -8, 8, { dir: F.face > 0 ? -50 : -130, spread: 60, speed: 300, size: 3 }); },
  // a couraça: placas de geada cobrem o braço (o clarão do braço e o anel na mão)
  glrCouracaFx(F, view) { const h = glrMaoOf(view); Effects.spawn('glrHexAnel', { p: h, r0: 50, r1: 16, w: 3, life: 0.18 }); glrLascas(h[0], h[1], 5, { spread: 360, speed: 160, size: 0.5 }); if (view.extra) view.extra.flash = 0.7; },
  glrGranizoFx(F, view) { const p = view.S.kF ? view.S.kF.slice() : glrPeOf(view); glrFlocos(p[0], p[1], 10, { dir: F.face > 0 ? -30 : -150, spread: 80, speed: 420, size: 3 }); },
  glrRastroPingenteFx(F, view) { const p = glrPeOf(view); glrLascas(p[0], p[1], 6, { dir: 90, spread: 40, speed: 220, size: 0.6 }); },
  glrMarteloFx(F, view) { const c = glrDiscoOf(view); Effects.spawn('glrMarteloFX', { slot: F.slot, life: 0.5 }); glrEstrela(c[0], c[1], 40); },
  glrClaraoFx(F, view) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 70, { rot: 0.3 }); if (view.extra) view.extra.flash = 1; },
  glrRaioCurtoFx(F, view) {
    const c = glrDiscoOf(view);
    Effects.spawn('glrFeixeCurto', { x: c[0], y: c[1], face: F.face, len: 240, life: 0.3 });
    if (glrK4()) Kairos.shot('push', { dir: F.face });
  },
  // o supremo: o tempo para, o espelho acende e os talismãs flamejam
  glrXChama(F, view) { const c = glrDiscoOf(view); glrEstrela(c[0], c[1], 120); if (view.extra) { view.extra.heat = 1; view.extra.flash = 1; } Sound.sfx('glrCarrega', 1, { pitch: 0.7 }); },
  glrXTalisma(F, view) {
    const h = view.S.head;
    Effects.spawn('glrHexAnel', { p: [F.x, -2], r0: 20, r1: 260, w: 5, squash: 0.2, life: 0.6 });
    glrFlocos(h[0] - F.face * 20, h[1] - 10, 12, { spread: 360, speed: 200, size: 3 });
    if (glrK4()) Kairos.grade({ sat: 0.7, tint: [0.88, 0.98, 1.16], contrast: 1.08 }, 1.2, 0.8);
  },
});

// peças maiores de golpes: o feixe curto do Três Reflexos, a laje do Iceberg, a cabeça do martelo
FXD.glrFeixeCurto = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, len = e.len * Ease.o(Math.min(1, age / 0.05)), f = e.face, w = 26 * (1 - k);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
    const g = ctx.createLinearGradient(e.x, 0, e.x + f * len, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(150,170,255,0.2)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(e.x, e.y - w * 0.4); ctx.lineTo(e.x + f * len, e.y - w); ctx.lineTo(e.x + f * len, e.y + w); ctx.lineTo(e.x, e.y + w * 0.4); ctx.closePath(); ctx.fill();
  },
};
FXD.glrIcebergFX = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const M = typeof G !== 'undefined' && G ? G.M : null, F = M ? M.fighters[e.slot] : null;
    if (!F || F.mv !== 'JSD') { e.life = Math.min(e.life, age + 0.05); }
    if (!F) return;
    const x = F.x, y = F.y, k = Math.min(1, age / 0.08);
    ctx.globalAlpha = Math.min(1, (e.life - age) / 0.1);
    glrFill(ctx, [[x - 62 * k, y + 4], [x - 50 * k, y + 26], [x + 6, y + 40 * k], [x + 56 * k, y + 24], [x + 66 * k, y + 2], [x + 10, y - 6]], 'rgba(205,240,252,0.95)', GLR_INK, 2.2);
    glrFill(ctx, [[x - 62 * k, y + 4], [x + 10, y - 6], [x + 66 * k, y + 2], [x + 4, y + 10]], 'rgba(255,255,255,0.8)', null);
  },
};
FXD.glrMarteloFX = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const G0 = typeof G !== 'undefined' ? G : null, v = G0 && G0.views ? G0.views[e.slot] : null;
    if (!v || !v.S) return;
    const c = glrDiscoOf(v), B = glrMirrorFrame(v.S);
    if (!B) return;
    ctx.globalAlpha = Math.min(1, (e.life - age) / 0.15);
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(Math.atan2(B.uy, B.ux) + Math.PI / 2);
    glrFill(ctx, [[-30, -16], [30, -16], [36, 0], [30, 16], [-30, 16], [-36, 0]], 'rgba(214,244,255,0.9)', GLR_INK, 2.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6; poly(ctx, [[-26, -10], [26, -10]]); ctx.stroke();
    ctx.restore();
  },
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // um espelho nasce: a geada sobe do chão e a lâmina abre
  glrErgue(e, G) {
    glrEnsureEspelhos(e.slot);
    const v = glrEspVis(e.slot, e.id); v.t0 = Effects.time;
    Effects.spawn('glrPicos', { x: e.px, h: 90, n: 4, gap: 14, face: e.face, life: 0.35, layer: 'back' });
    glrFlocos(e.px, -80, 14, { dir: -90, spread: 50, speed: 520, size: 3.6 });
    Effects.spawn('ring', { p: [e.px, -2], r0: 8, r1: 80, w: 4, squash: 0.22, color: '234,248,255', life: 0.3 });
    if (e.kind || e.lente) glrTag(e.px, -200, e.lente ? 'LENTE' : e.kind === 1 ? 'ALTO' : 'BAIXO', '#bff4ff', 20);
    if (glrK4()) Kairos.light(e.px, -90, [180, 230, 255], 200, 0.3, 0.5);
    Sound.sfx('glrEspelho', 0.9);
    void G;
  },
  // o espelho sai: estilhaça (golpe, tiro, o mais velho) ou derrete
  glrEstilhaca(e, G) {
    delete GLR_ESP_VIS[e.slot][e.id];
    if (e.why === 'derrete' || e.why === 'refaz') { glrFlocos(e.px, -60, 10, { dir: 90, spread: 120, speed: 120, size: 3 }); Sound.sfx('glrDegelo', 0.5); return; }
    glrLascas(e.px, -90, 18, { spread: 360, speed: 560, size: 1.1 });
    if (glrK4()) Kairos.debris('glrCaco', e.px, -90, 6, { speed: 560, size: 8, spread: 360, color: 0xe6f8ff, life: 1.2 });
    Camera.shake(5, 0.2);
    Sound.sfx('glrEstilhaca', 0.8);
    void G;
  },
  glrRacha(e) { glrLascas(e.px, e.py || -80, 4, { spread: 200, speed: 300, size: 0.6 }); const v = GLR_ESP_VIS[e.slot][e.id]; if (v) v.ft = Effects.time; Sound.sfx('glrRacha', 0.5, { pitch: 1 + e.r * 0.12 }); },
  // a reflexão: a estrela no ponto, o anel e o tom que sobe com o Frio
  glrReflexo(e) {
    const v = GLR_ESP_VIS[e.slot][e.id];
    if (v) v.ft = Effects.time;
    glrEstrela(e.px, e.py, 34 + e.frio * 10, { rgb: GLR_FRIO_RGB[e.frio] });
    Effects.spawn('glrHexAnel', { p: [e.px, e.py], r0: 6, r1: 34 + e.frio * 12, w: 2.4, life: 0.2, rgb: GLR_FRIO_RGB[e.frio] });
    if (e.frio >= 2) glrTag(e.px, e.py - 50, 'FRIO ' + e.frio, e.frio >= 3 ? '#ffffff' : '#bff4ff', 18 + e.frio * 2);
    if (glrK4()) Kairos.light(e.px, e.py, [180, 220, 255], 160 + e.frio * 40, 0.15, 0.5);
    glrSom(e.slot, 'glrReflexo', 0.7, 1 + e.frio * 0.18);
  },
  // o raio atravessa a lente e sai mais frio
  glrLente(e) {
    const v = GLR_ESP_VIS[e.slot][e.id];
    if (v) v.ft = Effects.time;
    Effects.spawn('glrHexAnel', { p: [e.px, e.py], r0: 40, r1: 8, w: 2.4, life: 0.18, rgb: GLR_FRIO_RGB[e.frio] });
    if (e.frio >= 2) glrTag(e.px, e.py - 50, 'FRIO ' + e.frio, e.frio >= 3 ? '#ffffff' : '#bff4ff', 18 + e.frio * 2);
    glrSom(e.slot, 'glrTilin', 0.6, 1.2 + e.frio * 0.15);
  },
  // a quinta lâmina estilhaça o raio gasto
  glrRaioGasto(e) { glrLascas(e.px, e.py, 8, { spread: 360, speed: 300, size: 0.6 }); glrSom(e.slot, 'glrTilin', 0.5, 0.8); },
  // o espelho segurou o projétil do rival
  glrSegura(e) { glrEstrela(e.px, e.py, 40); glrFlocos(e.px, e.py, 10, { spread: 360, speed: 220, size: 3 }); Sound.sfx('glrSegura', 0.8); },
  glrToca(e) { if (e.r === 'block' && e.frio >= 2) glrFlocos(e.px, e.py, 8, { spread: 200, speed: 260, size: 3 }); },
  // as pernas pesadas de geada
  glrLento(e, G) {
    const D = G.M.fighters[e.target];
    glrFlocos(D.x, -30, 10, { dir: -90, spread: 160, speed: 120, size: 3, life: 0.8 });
    Effects.spawn('glrGeadaChao', { x0: D.x - 40, x1: D.x + 40, life: 1.2 });
    glrTag(D.x, D.y - 230, 'GEADA', '#9fe6ff', 20 + e.frio * 2);
  },
  // o cristal fecha no rival
  glrCristal(e, G) {
    const D = G.M.fighters[e.target];
    glrEnsureCristal(e.target);
    Effects.spawn('glrHexAnel', { p: [D.x, D.y - 100], r0: 180, r1: 40, w: 6, life: 0.22 });
    glrLascas(D.x, D.y - 100, 12, { spread: 360, speed: 300, size: 0.8 });
    glrTag(D.x, D.y - 260, 'CRISTAL', '#ffffff', 32);
    if (glrK4()) { Kairos.light(D.x, D.y - 100, [200, 235, 255], 320, 0.4, 0.8); Kairos.impactFrame(2, { ink: [18, 14, 11], paper: [230, 246, 255] }); Kairos.shot('bump', { dir: -D.face }); }
    ScreenFX.doFlash(0.2, '226,244,255');
    Sound.sfx('glrCristal', 1);
  },
  // o golpe quebra o cristal
  glrQuebra(e) {
    glrLascas(e.px, e.py, 26, { spread: 360, speed: 760, size: 1.3, life: 1.2 });
    glrTag(e.px, e.py - 150, 'ESTILHAÇO', '#ffffff', 30);
    if (glrK4()) { Kairos.debris('glrCaco', e.px, e.py, 12, { speed: 760, size: 9, spread: 360, color: 0xe6f8ff, life: 1.4 }); Kairos.wave(e.px, e.py, { amp: 20, r: 320, life: 0.3 }); }
    Camera.shake(12, 0.3); Sound.sfx('glrEstilhaca', 1, { pitch: 0.85 });
  },
  glrDegelo(e) { glrFlocos(e.px, e.py, 16, { dir: 90, spread: 220, speed: 160, size: 4, life: 0.8 }); glrTag(e.px, e.py - 140, 'DEGELO', '#cfe9f5', 24); Sound.sfx('glrDegelo', 0.9); },
  glrNevasca(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('glrRedemoinho', { follow: () => [D.x, D.y - 90], r: 110, life: 0.7, n: 16 });
    Sound.sfx('glrNevasca', 0.8);
  },
  glrEstalactiteChao(e) { glrLascas(e.px, -20, 10, { dir: -90, spread: 160, speed: 380, size: 0.8 }); glrPo(e.px, -4, 4, 200); Sound.sfx('glrEstilhaca', 0.45, { pitch: 1.3 }); },
});
