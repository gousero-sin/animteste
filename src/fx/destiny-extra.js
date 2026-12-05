// Destiny — a luz dos efeitos (modernização de 5/12/2026). Só apresentação: nada aqui é lido pela simulação.
// A linguagem continua a mesma peça em duas cores (ouro limpo e sangue com peso), agora em camadas: tinta fina por fora
// para ler em palco claro, o metal com reflexo que corre pela peça, e a luz por cima (miolo quase branco, halo dourado
// ou carmesim, brilho aditivo suave) que cai no corpo e no chão.
// Custo: nenhum gradiente nem canvas novo por quadro. Os brilhos são sprites suaves em cache (SpriteCache.soft, de
// particles.js), a coroa do sol e o brilho de quatro pontas são canvas pintados uma vez, e os gradientes do metal, do
// disco e do feixe são criados uma vez no espaço da unidade e reaproveitados com translate/scale.
// Também ficam aqui as peças novas: o fio de sangue que cura (dtnSiphon), a centelha do instante (dtnFlash), os sinais
// que convergem para a mão (dtnGatherGlyphs), a rachadura de luz da transformação (dtnTurnBurst), o triângulo da Oferenda
// (dtnTriangle) e a cúpula de luz do disco solar caindo (dtnSunDome).
'use strict';

// cores da luz: miolo quase branco, halo e fundo
const DTN_LIT = {
  gold: { core: [255, 249, 226], halo: [255, 202, 78], deep: [255, 136, 26], hot: '#fffbe6', ink: '#3a2203' },
  red: { core: [255, 218, 208], halo: [238, 36, 54], deep: [128, 0, 18], hot: '#ffd9cf', ink: '#1a0205' },
};
const dtnLitOf = red => (red ? DTN_LIT.red : DTN_LIT.gold);

// ---------- sprites pintados uma vez ----------
const DTN_SPR = {};
function dtnSprite(key, size, paint) {
  let c = DTN_SPR[key];
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  if (x) paint(x, size);
  DTN_SPR[key] = c;
  return c;
}
// brilho de quatro pontas (o reflexo do metal, a centelha do impacto)
function dtnGlintSprite(red) {
  return dtnSprite(red ? 'glintR' : 'glintG', 128, (x, S) => {
    const h = S / 2, L = dtnLitOf(red);
    x.translate(h, h);
    x.globalCompositeOperation = 'lighter';
    const g = x.createRadialGradient(0, 0, 0, 0, 0, h);
    g.addColorStop(0, `rgba(${L.core},1)`); g.addColorStop(0.14, `rgba(${L.core},0.85)`); g.addColorStop(0.4, `rgba(${L.halo},0.45)`); g.addColorStop(1, `rgba(${L.halo},0)`);
    x.fillStyle = g;
    for (const [a, q, w] of [[0, 1, 0.03], [Math.PI / 2, 1, 0.03], [Math.PI / 4, 0.5, 0.022], [-Math.PI / 4, 0.5, 0.022]]) {
      x.save(); x.rotate(a); x.scale(q, 1);
      x.beginPath(); x.moveTo(-h, 0); x.quadraticCurveTo(0, -S * w, h, 0); x.quadraticCurveTo(0, S * w, -h, 0); x.fill();
      x.restore();
    }
    const c = x.createRadialGradient(0, 0, 0, 0, 0, h * 0.34);
    c.addColorStop(0, `rgba(${L.core},1)`); c.addColorStop(1, `rgba(${L.halo},0)`);
    x.fillStyle = c; x.beginPath(); x.arc(0, 0, h * 0.34, 0, TAU); x.fill();
  });
}
// a coroa do sol: raios afinando, alternando o comprimento
function dtnRaysSprite(red) {
  return dtnSprite(red ? 'raysR' : 'raysG', 320, (x, S) => {
    const h = S / 2, L = dtnLitOf(red);
    x.translate(h, h);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, h);
    g.addColorStop(0, `rgba(${L.core},0.95)`); g.addColorStop(0.22, `rgba(${L.halo},0.85)`); g.addColorStop(0.5, `rgba(${L.halo},0.42)`); g.addColorStop(0.8, `rgba(${L.deep},0.12)`); g.addColorStop(1, `rgba(${L.deep},0)`);
    x.fillStyle = g;
    x.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU, len = h * (i % 2 ? 0.6 : 1), w = i % 2 ? 0.045 : 0.07;
      x.moveTo(Math.cos(a - w) * h * 0.12, Math.sin(a - w) * h * 0.12); x.lineTo(Math.cos(a) * len, Math.sin(a) * len); x.lineTo(Math.cos(a + w) * h * 0.12, Math.sin(a + w) * h * 0.12);
    }
    x.fill();
  });
}

// ---------- desenho da luz ----------
// brilho aditivo: sprite suave em cache, respeitando o alfa de quem chama
function dtnGlow(ctx, x, y, r, red, a = 1, tone = 'halo') {
  if (!(a > 0.01) || !(r > 0.5)) return;
  const c = dtnLitOf(red)[tone], op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = ga * Math.min(1, a);
  ctx.drawImage(SpriteCache.soft(c[0], c[1], c[2]), x - r, y - r, r * 2, r * 2);
  ctx.globalCompositeOperation = op; ctx.globalAlpha = ga;
}
// luz em camadas: fundo largo, halo e miolo quase branco
function dtnLight(ctx, x, y, r, red, a = 1) {
  dtnGlow(ctx, x, y, r, red, a * 0.5, 'deep');
  dtnGlow(ctx, x, y, r * 0.56, red, a * 0.75, 'halo');
  dtnGlow(ctx, x, y, r * 0.22, red, a, 'core');
}
// a poça de luz no chão, achatada em perspectiva
function dtnPool(ctx, x, w, red, a = 1) {
  if (!(a > 0.01) || !(w > 1)) return;
  const L = dtnLitOf(red), op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = ga * Math.min(1, a) * 0.7;
  ctx.drawImage(SpriteCache.soft(L.halo[0], L.halo[1], L.halo[2]), x - w, -2 - w * 0.13, w * 2, w * 0.26);
  ctx.globalAlpha = ga * Math.min(1, a);
  ctx.drawImage(SpriteCache.soft(L.core[0], L.core[1], L.core[2]), x - w * 0.42, -2 - w * 0.05, w * 0.84, w * 0.1);
  ctx.globalCompositeOperation = op; ctx.globalAlpha = ga;
}
function dtnGlint(ctx, x, y, r, red, a = 1, rot = 0) {
  if (!(a > 0.01) || !(r > 0.5)) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= Math.min(1, a);
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.drawImage(dtnGlintSprite(red), -r, -r, r * 2, r * 2);
  ctx.restore();
}
function dtnRaysAt(ctx, x, y, r, rot, red, a = 1) {
  if (!(a > 0.01) || !(r > 0.5)) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= Math.min(1, a);
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.drawImage(dtnRaysSprite(red), -r, -r, r * 2, r * 2);
  ctx.restore();
}
// o ar que treme de calor (faixas onduladas claras subindo)
function dtnHeat(ctx, x, y, w, h, t, a, red) {
  if (!(a > 0.02)) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, a) * 0.32;
  ctx.strokeStyle = red ? '#ffb4a4' : '#fff0c4'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x0 = x + (i - 1.5) * w / 3.4, rise = (t * 46 + i * 19) % (h / 3);
    ctx.beginPath();
    for (let j = 0; j <= 7; j++) {
      const yy = y - rise - j * h / 9, xx = x0 + Math.sin(j * 1.25 + t * 8 + i * 1.7) * w * 0.05;
      if (j) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- gradientes criados uma vez, no espaço da unidade ----------
const DTN_GRADS = new Map();
function dtnGrad(ctx, key, make) {
  let g = DTN_GRADS.get(key);
  if (!g) { g = make(ctx); DTN_GRADS.set(key, g); }
  return g;
}
// metal da magia (ouro ou vidro de sangue): uma faixa de reflexo estreita e quase branca no meio
function dtnMetal(ctx, pal) {
  return dtnGrad(ctx, 'metal' + pal.u, c => {
    const g = c.createLinearGradient(-1, -0.45, 1, 0.45), red = pal.u > 0.5;
    g.addColorStop(0, pal.ankhLo); g.addColorStop(0.3, pal.ankh); g.addColorStop(0.46, pal.ankhHi); g.addColorStop(0.5, red ? '#ffe2da' : '#fffdf2');
    g.addColorStop(0.55, pal.ankhHi); g.addColorStop(0.7, pal.ankh); g.addColorStop(1, pal.ankhLo);
    return g;
  });
}
// pedra dourada das colunas, no eixo x de -1 a 1
function dtnColumnGrad(ctx, pal) {
  return dtnGrad(ctx, 'col' + pal.u, c => {
    const g = c.createLinearGradient(-1, 0, 1, 0);
    g.addColorStop(0, pal.metalLo); g.addColorStop(0.28, pal.metal); g.addColorStop(0.5, pal.metalHi); g.addColorStop(0.56, pal.metal); g.addColorStop(1, pal.metalLo);
    return g;
  });
}
// o disco solar: miolo quase branco fora do centro, ouro e borda âmbar
function dtnSunGrad(ctx, pal) {
  return dtnGrad(ctx, 'sun' + pal.u, c => {
    const g = c.createRadialGradient(-0.28, -0.32, 0.04, 0, 0, 1), red = pal.u > 0.5;
    g.addColorStop(0, red ? '#ffe4da' : '#fffef4'); g.addColorStop(0.24, pal.ankhHi); g.addColorStop(0.58, pal.ankh); g.addColorStop(0.88, pal.ankhLo); g.addColorStop(1, mixHex(pal.ankhLo, '#000000', 0.35));
    return g;
  });
}
// o feixe de luz através da largura (y de -1 a 1), para desenhar com 'lighter'
function dtnBeamGrad(ctx, red) {
  return dtnGrad(ctx, red ? 'beamR' : 'beamG', c => {
    const L = dtnLitOf(red), g = c.createLinearGradient(0, -1, 0, 1);
    g.addColorStop(0, `rgba(${L.deep},0)`); g.addColorStop(0.26, `rgba(${L.halo},0.35)`); g.addColorStop(0.44, `rgba(${L.core},0.85)`); g.addColorStop(0.5, 'rgba(255,255,255,1)');
    g.addColorStop(0.56, `rgba(${L.core},0.85)`); g.addColorStop(0.74, `rgba(${L.halo},0.35)`); g.addColorStop(1, `rgba(${L.deep},0)`);
    return g;
  });
}

// ---------- a ankh da magia: metal de verdade, tinta fina e luz ----------
// o reflexo fica preso ao mundo: quando a peça gira, a faixa clara corre por ela. `sweep` empurra a faixa (o brilho que passa)
function drawDtnAnkhLit(ctx, x, y, s, rot, pal, glow = 0, sweep = 0) {
  if (!(s > 0.6)) return;
  const red = pal.u > 0.5;
  if (glow > 0.02) dtnGlow(ctx, x, y, s * (s > 40 ? 1.25 : 1.7), red, glow * (s > 40 ? 0.35 : 0.6), 'halo');
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.beginPath(); dtnAnkhPath(ctx, 1, 0.15);
  ctx.moveTo(0.17, -0.53); ctx.ellipse(0, -0.53, 0.17, 0.27, 0, 0, TAU, true);
  ctx.rotate(-rot);
  if (sweep) ctx.translate(sweep, 0);
  ctx.fillStyle = dtnMetal(ctx, pal); ctx.fill('evenodd');
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1.2, s * 0.085) / s; ctx.stroke();
  if (glow > 0.45) {
    // a borda acende: um fio de luz por dentro da tinta
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= Math.min(1, (glow - 0.45) * 1.8);
    ctx.strokeStyle = red ? '#ff9a88' : '#fff0b0'; ctx.lineWidth = Math.max(0.7, s * 0.035) / s; ctx.stroke();
  }
  ctx.restore();
}

// ---------- os sinais ----------
// um sinal com a própria espessura de traço; `u` < 1 desenha só o começo do traço (o sinal se escrevendo)
function dtnGlyphW(ctx, i, x, y, s, col, lw, u = 1) {
  if (u <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (u < 1) ctx.setLineDash([s * 9 * u, s * 9]);
  const n = DTN_GLYPHS.length;
  DTN_GLYPHS[((Math.round(i) % n) + n) % n](ctx, s);
  ctx.restore();
}
// sinal aceso: tinta por baixo, traço de luz por cima e brilho aditivo atrás
function dtnGlyphLit(ctx, i, x, y, s, pal, u = 1, lit = 1) {
  if (u <= 0) return;
  const red = pal.u > 0.5;
  if (lit > 0.05) dtnGlow(ctx, x, y, s * 2.3, red, lit * 0.55 * Math.min(1, u * 2), 'halo');
  dtnGlyphW(ctx, i, x, y, s, pal.ankhInk, Math.max(2.4, s * 0.34), u);
  dtnGlyphW(ctx, i, x, y, s, lit > 0.5 ? pal.ankhHi : pal.ankh, Math.max(1.1, s * 0.15), u);
}

// ---------- peças novas ----------
// a centelha do instante: o brilho de quatro pontas e o miolo, rápido (antecipação e contato)
FXD.dtnFlash = {
  life: 0.16, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, pop = Ease.o(Math.min(1, age / 0.035)), r = e.r * pop * (1 - k * 0.5), a = 1 - k * k;
    dtnLight(ctx, e.x, e.y, r * 1.3, !!e.red, a * 0.9);
    dtnGlint(ctx, e.x, e.y, r * 1.6, !!e.red, a, (e.rot || 0) + k * 0.5);
  },
};
// os sinais que convergem em espiral para a mão e se escrevem no caminho (a antecipação do feitiço)
FXD.dtnGatherGlyphs = {
  life: 0.3, layer: 'front',
  draw(ctx, e, age) {
    const p = e.follow ? e.follow() : null;
    if (!p) return;
    const k = age / e.life, pal = dtnPal(e.red ? 1 : 0), n = e.n || 4, R0 = e.r || 90, rr = rng(e.seed);
    for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU + rr() * 0.6, u = Ease.i2(clamp(k * 1.25 - i * 0.05, 0, 1)), R = R0 * (1 - u), a = a0 + u * 2.4;
      if (u >= 1) continue;
      const x = p[0] + Math.cos(a) * R, y = p[1] + Math.sin(a) * R * 0.8;
      ctx.globalAlpha = Math.min(1, (1 - u) * 3, k * 6);
      dtnGlyphLit(ctx, i + (e.seed & 7), x, y, (e.size || 8) * (1 - u * 0.4), pal, Math.min(1, k * 3.2), u);
    }
    ctx.globalAlpha = 1;
    if (k > 0.75) dtnLight(ctx, p[0], p[1], 46 * (k - 0.75) * 4, !!e.red, (1 - k) * 4);
  },
};
// o fio de sangue que cura: do ponto do acerto até o peito dele, com gotas correndo e o peito que pulsa na chegada
FXD.dtnSiphon = {
  life: 0.56, layer: 'front',
  draw(ctx, e, age) {
    const to = e.to && e.to();
    if (!to) return;
    const rr = rng(e.seed), n = e.n || 3, fx = e.x, fy = e.y;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const bend = (rr() - 0.5) * 150, lift = 30 + rr() * 80, delay = i * 0.05;
      const head = Ease.io(clamp((age - delay) / 0.28, 0, 1)), tail = Ease.i(clamp((age - delay - 0.14) / 0.28, 0, 1));
      if (head <= tail + 0.01) continue;
      const cx = (fx + to[0]) / 2 + bend, cy = Math.min(fy, to[1]) - lift;
      const at = u => { const v = 1 - u; return [v * v * fx + 2 * v * u * cx + u * u * to[0], v * v * fy + 2 * v * u * cy + u * u * to[1]]; };
      const pts = [];
      for (let j = 0; j <= 8; j++) pts.push(at(lerp(tail, head, j / 8)));
      ctx.strokeStyle = '#2a0306'; ctx.lineWidth = 4.6; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = '#c8122c'; ctx.lineWidth = 2.6; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,170,160,0.85)'; ctx.lineWidth = 0.9; ctx.save(); ctx.translate(-0.7, -0.9); poly(ctx, pts); ctx.stroke(); ctx.restore();
      // a gota na frente do fio
      const h = pts[8], b = pts[7], ang = Math.atan2(h[1] - b[1], h[0] - b[0]);
      dtnGlow(ctx, h[0], h[1], 14, true, 0.6, 'halo');
      ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang);
      ctx.fillStyle = '#2a0306'; ctx.beginPath(); ctx.ellipse(0, 0, 6.4, 4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e01834'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd2c8'; ctx.beginPath(); ctx.arc(1.6, -1, 1, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // o peito bebe: pulso de luz quando o primeiro fio chega
    if (age > 0.26) { const q = clamp((age - 0.26) / 0.3, 0, 1); dtnLight(ctx, to[0], to[1], 70 * Ease.o(q), true, (1 - q) * 0.9); }
  },
};
// quem bebe o sangue: a Destiny no Lado Vermelho do lado de onde veio o golpe (no espelho, a mais perto)
function dtnFindRed(x, dir) {
  if (typeof G === 'undefined' || !G.M || !G.views) return null;
  let best = null, score = Infinity;
  for (const F of G.M.fighters) {
    if (F.char !== 'destiny' || !(F.dtnRedT > 0 || F.dtnEndPending)) continue;
    const s = (sgn(x - F.x) === sgn(dir || 1) ? 0 : 1e4) + Math.abs(x - F.x);
    if (s < score) { score = s; best = F; }
  }
  return best;
}
function dtnSiphonFrom(x, y, dir, n = 3) {
  const F = dtnFindRed(x, dir);
  if (!F) return;
  const v = G.views[F.slot];
  Effects.spawn('dtnSiphon', { x, y, n, to: () => (v && v.S ? dtnMid(v.S.hip, v.S.neck, 0.6) : null) });
}
// a Oferenda fecha: um triângulo de luz se desenha entre as três ankhs cravadas
FXD.dtnTriangle = {
  life: 0.46, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, k = age / e.life, pal = dtnPal(e.red ? 1 : 0), red = !!e.red, R = 76 * (1 - Ease.i(Math.max(0, (k - 0.55) / 0.45)) * 0.55), cx = O.x, cy = O.y - 96;
    const P = [0, 1, 2].map(j => { const a = j / 3 * TAU - 1.57; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
    const u = Ease.o(clamp(age / 0.14, 0, 1)), fade = Math.min(1, (1 - k) * 2.5);
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const tri = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[1][0], P[1][1]); ctx.lineTo(P[2][0], P[2][1]); ctx.closePath(); };
    ctx.setLineDash([R * 5.2 * u, R * 6]);
    tri(); ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = pal.ankh; ctx.lineWidth = 3; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = dtnLitOf(red).hot; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; ctx.setLineDash([]);
    if (u >= 1) dtnLight(ctx, cx, cy, R * 1.6, red, fade * 0.8);
  },
};
// a transformação: o ouro racha em linhas de luz que correm para fora, ficam vermelhas e o carmesim inunda em volta
FXD.dtnTurnBurst = {
  life: 0.8, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), grow = Ease.o(clamp(age / 0.18, 0, 1)), fade = 1 - clamp((k - 0.3) / 0.7, 0, 1), toRed = clamp(age / 0.12, 0, 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU + rr() * 0.45, L = (190 + rr() * 260) * grow, pts = [[e.x, e.y]];
      let px = e.x, py = e.y;
      for (let j = 1; j <= 5; j++) { const q = a + (rr() - 0.5) * 0.7; px = e.x + Math.cos(a) * L * j / 5 + Math.cos(q) * 14; py = e.y + Math.sin(a) * L * j / 5 + Math.sin(q) * 14; pts.push([px, py]); }
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#120204'; ctx.lineWidth = 6 * (1 - k * 0.5); poly(ctx, pts); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = toRed < 1 ? '#fff2c0' : '#ff5a4c'; ctx.lineWidth = 2.6 * (1 - k * 0.5); poly(ctx, pts); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      dtnGlow(ctx, px, py, 22, toRed > 0.5, fade * 0.8, 'halo');
    }
    // a inundação: anel carmesim úmido que se abre, e a poça de luz no chão
    const R = 40 + Ease.o(k) * 420;
    ctx.globalAlpha = fade * 0.9;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(236,36,54,0.4)'; ctx.lineWidth = 46 * (1 - k); ctx.beginPath(); ctx.arc(e.x, e.y, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,204,0.8)'; ctx.lineWidth = 3 * (1 - k); ctx.beginPath(); ctx.arc(e.x, e.y, R * 0.97, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    dtnPool(ctx, e.x, 140 + 420 * Ease.o(k), true, fade);
    dtnLight(ctx, e.x, e.y, 260 * (1 - k * 0.6), toRed > 0.5, fade);
  },
};
// a Fúria: o disco bate e uma cúpula de luz se abre do chão (ouro por dentro, sangue na borda)
FXD.dtnSunDome = {
  life: 1.1, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, R = 120 + Ease.o(k) * 1000, fade = Math.pow(1 - k, 1.6);
    ctx.save();
    ctx.beginPath(); ctx.rect(e.x - R * 1.2, -R * 1.2, R * 2.4, R * 1.2); ctx.clip();
    ctx.translate(e.x, -2); ctx.scale(1, 0.72);
    dtnGlow(ctx, 0, 0, R, true, fade * 0.9, 'deep');
    dtnGlow(ctx, 0, 0, R * 0.7, true, fade * 0.8, 'halo');
    dtnGlow(ctx, 0, 0, R * 0.42, false, fade, 'core');
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,120,90,${0.7 * fade})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, R * 0.98, Math.PI, TAU); ctx.stroke();
    ctx.restore();
    dtnPool(ctx, e.x, R * 1.1, true, fade);
  },
};
