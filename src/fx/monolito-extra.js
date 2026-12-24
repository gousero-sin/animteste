// Monge Feiticeiro da Gravidade: o desenho das entidades dos feitiços (só apresentação) e as peças de pedra.
//  - a LAJE (PROJ.mltLaje): placa de pedra do assoalho do templo em 2,5D (face de cima clara, face da frente, rachaduras
//    pela semente), com a conta-mestra cravada no meio, acesa; o buraco que ela deixou no chão; pairando, o anel de peso
//    embaixo e a sombra no chão; caindo, os riscos; no chão, assentada, e esfarelando nos últimos quadros;
//  - o POÇO (PROJ.mltPoco): lente escura com borda amaranto, braços de poeira em espiral e seixos caindo para o centro;
//  - a COLUNA da Mão que Pesa: o aviso no chão (anel que fecha, o glifo 重 que desce) e a coluna de pressão;
//  - as PEDRAS da chuva, a CONTA atirada do ar e a ÓRBITA do mala;
//  - peças: as mós do pesado, a laje em pé, a mó nas mãos, a coluna leve, as lajes da prensa, a lápide na sola.
'use strict';

// a laje: centro (x, y), largura w, espessura h; ang gira (0 = deitada); lit acende a conta; a = opacidade
function mltDrawSlab(ctx, x, y, w, h, ang, seed, lit, a = 1, bead = true) {
  const G = MLT_DEF.look.mlt, d = h * 0.55, sk = h * 0.18;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= a;
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  // a face de cima (clara) e a da frente (a pedra), contorno de tinta
  mltFill(ctx, [[x0, y0], [x1, y0], [x1 + sk, y0 - d], [x0 + sk, y0 - d]], G.stoneHi, MLT_INK, 2);
  mltFill(ctx, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], G.stone, MLT_INK, 2.2);
  mltFill(ctx, [[x1, y0], [x1 + sk, y0 - d], [x1 + sk, y1 - d], [x1, y1]], G.stoneShade, MLT_INK, 1.6);
  // a pedra: veios escuros na face da frente, pintas, cantos gastos, as rachaduras da semente e o fio de luz da borda
  const r = rng(seed * 31 + 7);
  ctx.save(); poly(ctx, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(70,64,56,0.55)'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 2; i++) { const yy = lerp(y0 + 4, y1 - 4, r()); ctx.beginPath(); ctx.moveTo(x0, yy); ctx.bezierCurveTo(x0 + w * 0.3, yy + (r() - 0.5) * h, x0 + w * 0.6, yy + (r() - 0.5) * h, x1, yy + (r() - 0.5) * 6); ctx.stroke(); }
  ctx.fillStyle = 'rgba(52,47,42,0.5)';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(lerp(x0 + 4, x1 - 4, r()), lerp(y0 + 3, y1 - 3, r()), 0.8 + r() * 1.4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(226,218,200,0.35)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(lerp(x0 + 4, x1 - 4, r()), lerp(y0 + 3, y1 - 3, r()), 0.7 + r(), 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,36,32,0.8)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    const cx = lerp(x0 + 8, x1 - 8, r()), L = 6 + r() * 12;
    poly(ctx, [[cx, y0], [cx + (r() - 0.5) * 8, y0 + L * 0.5], [cx + (r() - 0.5) * 12, Math.min(y1 - 2, y0 + L)]]); ctx.stroke();
  }
  // cantos gastos: lascas tiradas dos quatro cantos da face da frente
  ctx.fillStyle = G.stoneShade;
  for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { const k = 3 + r() * 4; mltFill(ctx, [[cx, cy], [cx + sx * k, cy], [cx, cy + sy * k * 0.8]], G.stoneShade, MLT_INK, 1); }
  ctx.strokeStyle = 'rgba(255,250,240,0.4)'; ctx.lineWidth = 1; poly(ctx, [[x0 + 4, y0 + 2], [x1 - 4, y0 + 2]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,64,56,0.5)'; ctx.lineWidth = 1;
  for (let i = 0; i < 2; i++) { const tx = lerp(x0 + 10, x1 - 10, r()); poly(ctx, [[tx, y0], [tx + sk * 0.6, y0 - d * 0.6]]); ctx.stroke(); }
  // o anel lavrado na face de cima e a conta-mestra cravada no meio
  const cy = y0 - d / 2;
  ctx.strokeStyle = lit > 0.15 ? `rgba(255,150,210,${0.55 + 0.45 * lit})` : 'rgba(92,85,76,0.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(sk / 2, cy, w * 0.3, d * 0.34, 0, 0, TAU); ctx.stroke();
  if (bead) {
    ctx.save(); ctx.scale(1, 0.7); mltMaster(ctx, sk / 2, cy / 0.7, h * 0.36, G, lit, 0); ctx.restore();
  }
  ctx.restore();
}
// o buraco que a laje deixou no chão
function mltDrawHole(ctx, x, w, a) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(24,20,18,0.85)'; ctx.beginPath(); ctx.ellipse(x, -1, w * 0.5, 6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(141,132,120,0.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, -1, w * 0.52, 6.6, 0, Math.PI, TAU); ctx.stroke();
  ctx.restore();
}
// uma pedra de moinho (disco com o furo no meio), de perfil levemente inclinado
function mltDrawMill(ctx, x, y, r, ang, a = 1) {
  const G = MLT_DEF.look.mlt;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.86, 0, 0, TAU); ctx.fillStyle = G.stone; ctx.fill(); ctx.strokeStyle = MLT_INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.66, r * 0.56, 0, 0, TAU); ctx.strokeStyle = G.stoneShade; ctx.lineWidth = 1.4; ctx.stroke();
  for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; poly(ctx, [[Math.cos(t) * r * 0.3, Math.sin(t) * r * 0.26], [Math.cos(t) * r * 0.62, Math.sin(t) * r * 0.53]]); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.2, r * 0.18, 0, 0, TAU); ctx.fillStyle = MLT_INK; ctx.fill();
  ctx.strokeStyle = G.stoneHi; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, -2.6, -1.2); ctx.stroke();
  ctx.restore();
}

// ---------- a laje ----------
PROJ.mltLaje.draw = (ctx, P, x0, y0, G) => {
  const o = P.o, t = (G && G.frame) || 0, W = MLT_SLAB_W, H = MLT_SLAB_T;
  // a posição de verdade (a laje parada fica fora do palco para a IA do rival; o desenho é aqui)
  const x = o.rx !== undefined ? o.rx : x0, y = o.ry !== undefined ? o.ry - (o.st === 'cai' ? (o.vy || 0) * DT * (1 - ((G && G.alpha) || 1)) : 0) : y0;
  const crumble = o.st === 'chao' ? clamp((o.tt - (MLT_REST_F - 40)) / 40, 0, 1) : 0;
  // o buraco de onde ela saiu (fica enquanto ela não volta ao chão)
  if (o.st !== 'chao' && o.ox !== undefined) mltDrawHole(ctx, o.ox, W, 0.9);
  const hgt = -y;
  if (o.st !== 'chao') {
    // a sombra no chão cresce e escurece quando ela desce
    const k = clamp(1 - hgt / 260, 0.2, 1);
    ctx.fillStyle = `rgba(12,11,16,${0.12 + 0.3 * k})`; ctx.beginPath(); ctx.ellipse(x, -2, W * 0.5 * (0.6 + 0.4 * k), 6, 0, 0, TAU); ctx.fill();
  }
  if (o.st === 'paira' || o.st === 'sobe') {
    // o anel de peso que a segura no ar e a poeira que pinga da face de baixo
    const pul = 0.6 + 0.4 * Math.sin(t * 0.15 + P.id);
    ctx.strokeStyle = `rgba(12,11,16,${0.4 * pul})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y + H, W * 0.46, 7, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.85 * pul})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + H, W * 0.46, 7, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(141,132,120,0.8)';
    for (let i = 0; i < 4; i++) { const ph = ((t * 1.4 + i * 19 + P.id * 7) % 50) / 50; circle(ctx, x - 36 + i * 24, y + H / 2 + ph * 60, 2 * (1 - ph)); ctx.fill(); }
    // os torrões de terra ainda presos embaixo, logo depois de arrancada
    if (o.st === 'sobe' || o.tt < 30) {
      const ka = o.st === 'sobe' ? 1 : 1 - o.tt / 30;
      for (let i = 0; i < 5; i++) mltRock(ctx, x - 40 + i * 20, y + H / 2 + 4 + (i % 2) * 4, 5 + (i % 3), i, `rgba(74,62,50,${ka})`, null, i + P.id);
    }
  }
  if (o.st === 'cai') {
    ctx.strokeStyle = 'rgba(242,236,224,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) poly(ctx, [[x - 40 + i * 26, y - H - 10], [x - 40 + i * 26, y - H - 60]]), ctx.stroke();
  }
  const lit = o.st === 'chao' ? 0.15 : 0.55 + 0.45 * Math.sin(t * 0.1 + P.id);
  const sink = o.st === 'chao' ? 3 : 0, a = 1 - crumble * 0.85;
  mltDrawSlab(ctx, x, y + sink + crumble * 6, W * (1 - crumble * 0.2), H, 0, o.seed || P.id, lit, a, o.st !== 'chao' || crumble < 0.5);
};
PROJ.mltLajeP.draw = PROJ.mltLaje.draw;

// ---------- o poço ----------
PROJ.mltPoco.draw = (ctx, P, x0, y0, G) => {
  const x = P.o.rx !== undefined ? P.o.rx : x0, y = P.o.ry !== undefined ? P.o.ry : y0;
  const t = (G && G.frame) || 0, end = P.life, k = clamp((P.t - 40) / 12, 0, 1) * (1 - clamp((P.t - (end - 8)) / 8, 0, 1));
  if (k <= 0.01) return;
  const R = 64 * (0.6 + 0.4 * k), rot = t * 0.09;
  ctx.save();
  // a lente: o escuro do centro, a borda amaranto e o fio claro
  const g = ctx.createRadialGradient(x, y, 2, x, y, R);
  // o miolo é escuro mas transparente: quem passa por ele continua legível
  g.addColorStop(0, `rgba(10,8,14,${0.6 * k})`); g.addColorStop(0.6, `rgba(28,20,34,${0.42 * k})`); g.addColorStop(1, `rgba(${MLT_AMA_RGB},0)`);
  ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
  ctx.strokeStyle = `rgba(12,11,16,${0.8 * k})`; ctx.lineWidth = 5; circle(ctx, x, y, R * 0.82); ctx.stroke();
  ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.95 * k})`; ctx.lineWidth = 2.4; circle(ctx, x, y, R * 0.82); ctx.stroke();
  // os braços de poeira em espiral, girando para dentro
  for (let i = 0; i < 4; i++) {
    const a0 = rot + i * Math.PI / 2;
    ctx.strokeStyle = `rgba(${i % 2 ? '242,236,224' : MLT_DUST_RGB},${0.6 * k})`; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let j = 0; j <= 10; j++) { const u = j / 10, a = a0 + u * 2.4, r = lerp(R * 1.9, R * 0.3, u); const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.62; if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
  }
  // os seixos caindo no centro
  for (let i = 0; i < 6; i++) {
    const ph = ((t * 1.2 + i * 17) % 60) / 60, a = rot * 1.6 + i, r = lerp(R * 2.2, 6, Ease.i(ph));
    mltRock(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 3.4 * (1 - ph * 0.6), a, '#38373d', '#8a8792', i + 2);
  }
  ctx.restore();
};
PROJ.mltPocoP.draw = PROJ.mltPoco.draw;
const MLT_DUST_RGB = '168,160,146';

// ---------- a coluna da Mão que Pesa ----------
// o bloco de peso: uma pedra talhada (o glifo 重 lavrado) presa por quatro cordas de luz que se soltam
function mltDrawWeight(ctx, x, y, s, lit, a) {
  const G = MLT_DEF.look.mlt, W = 96 * s, H = 74 * s;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  mltFill(ctx, [[-W / 2 + 8, -H], [W / 2 - 8, -H], [W / 2, -H + 10], [W / 2, 0], [-W / 2, 0], [-W / 2, -H + 10]], G.stone, MLT_INK, 3);
  mltFill(ctx, [[W / 2 - 14, -H], [W / 2 - 8, -H], [W / 2, -H + 10], [W / 2, 0], [W / 2 - 14, 0]], G.stoneShade, null);
  ctx.strokeStyle = 'rgba(255,250,240,0.4)'; ctx.lineWidth = 1.4; poly(ctx, [[-W / 2 + 4, -4], [-W / 2 + 4, -H + 12], [-W / 2 + 10, -H + 3]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,36,32,0.8)'; ctx.lineWidth = 1.4; poly(ctx, [[-W * 0.3, -H], [-W * 0.24, -H * 0.7], [-W * 0.32, -H * 0.5]]); ctx.stroke();
  ctx.font = `bold ${Math.round(46 * s)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = MLT_INK; ctx.fillText('重', 2, -H / 2 + 3);
  ctx.fillStyle = lit > 0.1 ? `rgba(255,${Math.round(120 + 90 * lit)},${Math.round(190 + 50 * lit)},1)` : MLT_AMA_DEEP; ctx.fillText('重', 0, -H / 2);
  if (lit > 0.1) mltGlow(ctx, [0, -H / 2], W * 0.9, lit * 0.6);
  ctx.restore();
}
PROJ.mltColuna.draw = (ctx, P, x, y, G) => {
  const t = (G && G.frame) || 0, warn = P.t <= MLT_SD_DELAY, u = clamp(P.t / MLT_SD_DELAY, 0, 1);
  ctx.save();
  // a coluna de pressão: no aviso, as bordas e as faixas que já descem; depois, cheia
  const fall = clamp((P.t - MLT_SD_DELAY) / 6, 0, 1), fade = 1 - clamp((P.t - MLT_SD_DELAY - 4) / 5, 0, 1);
  const ca = warn ? 0.4 + 0.4 * u : 0.8 * fade;
  const g = ctx.createLinearGradient(0, -480, 0, 0);
  g.addColorStop(0, `rgba(${MLT_AMA_RGB},0)`); g.addColorStop(0.55, `rgba(${MLT_AMA_RGB},${0.3 * ca})`); g.addColorStop(1, `rgba(255,214,236,${0.55 * ca})`);
  ctx.fillStyle = g; ctx.fillRect(P.x - 52, -480, 104, 480);
  ctx.strokeStyle = `rgba(12,11,16,${0.7 * ca})`; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const yy = -480 + ((i * 70 + t * (warn ? 6 : 26)) % 480); poly(ctx, [[P.x - 48, yy], [P.x + 48, yy]]); ctx.stroke(); }
  ctx.strokeStyle = `rgba(12,11,16,${0.85 * ca})`; ctx.lineWidth = 2.6; poly(ctx, [[P.x - 52, -480], [P.x - 52, 0]]); ctx.stroke(); poly(ctx, [[P.x + 52, -480], [P.x + 52, 0]]); ctx.stroke();
  // o anel no chão se fecha
  const R = lerp(90, 46, Ease.i(u));
  ctx.strokeStyle = 'rgba(12,11,16,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(P.x, -2, R, R * 0.16, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.5 + 0.5 * u})`; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(P.x, -2, R, R * 0.16, 0, 0, TAU); ctx.stroke();
  // o bloco: entra pelo alto e desce devagar no aviso, despenca nos últimos quadros dele (chega à cabeça do rival no
  // quadro do acerto) e esmigalha no chão
  const D = MLT_SD_DELAY, by = P.t <= D - 5 ? lerp(-400, -330, Ease.o(P.t / (D - 5))) : P.t <= D + 1 ? lerp(-330, -150, Ease.i2((P.t - D + 5) / 6)) : lerp(-150, 0, clamp((P.t - D - 1) / 3, 0, 1));
  ctx.fillStyle = `rgba(12,11,16,${0.2 + 0.35 * (1 + by / 470)})`; ctx.beginPath(); ctx.ellipse(P.x, -2, 52, 8, 0, 0, TAU); ctx.fill();
  if (P.t <= D - 5) { ctx.strokeStyle = 'rgba(255,214,236,0.8)'; ctx.lineWidth = 1.4; for (const dx of [-36, -12, 12, 36]) { poly(ctx, [[P.x + dx, by - 74], [P.x + dx * 0.4, -480]]); ctx.stroke(); } }
  else if (P.t <= D + 4) { ctx.strokeStyle = 'rgba(242,236,224,0.7)'; ctx.lineWidth = 2.4; for (const dx of [-30, 0, 30]) { poly(ctx, [[P.x + dx, by - 80], [P.x + dx, by - 170]]); ctx.stroke(); } }
  if (P.t <= D + 4) mltDrawWeight(ctx, P.x, by, 1, warn ? 0.4 + 0.6 * u : 1, 1);
  else mltDrawWeight(ctx, P.x, 4, 0.9, 1, fade);
  ctx.restore();
};

// ---------- as pedras da chuva ----------
PROJ.mltPedra.draw = (ctx, P, x, y) => {
  const G = MLT_DEF.look.mlt, k = clamp(1 - (-y) / 470, 0.2, 1);
  ctx.fillStyle = `rgba(12,11,16,${0.15 + 0.35 * k})`; ctx.beginPath(); ctx.ellipse(x, -2, 26 * (0.5 + 0.5 * k), 5, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(242,236,224,0.55)'; ctx.lineWidth = 2;
  for (const dx of [-12, 0, 12]) poly(ctx, [[x + dx, y - 30], [x + dx, y - 70]]), ctx.stroke();
  mltRock(ctx, x, y, 24, P.t * 0.18 + P.id, G.stone, G.stoneHi, P.id);
  ctx.strokeStyle = 'rgba(40,36,32,0.7)'; ctx.lineWidth = 1.2; poly(ctx, [[x - 8, y - 6], [x + 2, y + 2], [x + 10, y - 4]]); ctx.stroke();
};
// ---------- a conta-mestra atirada do ar ----------
PROJ.mltConta.draw = (ctx, P, x, y) => {
  const G = MLT_DEF.look.mlt, dx = sgn(P.vx) || P.face;
  ctx.strokeStyle = `rgba(${MLT_AMA_RGB},0.7)`; ctx.lineWidth = 6; ctx.lineCap = 'round';
  poly(ctx, [[x - dx * 40, y - 40], [x, y]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,236,0.8)'; ctx.lineWidth = 2; poly(ctx, [[x - dx * 30, y - 30], [x, y]]); ctx.stroke();
  mltGlow(ctx, [x, y], 34, 0.8);
  mltMaster(ctx, x, y, 11, G, 1, P.t * 0.3);
};
// ---------- a órbita do mala ----------
PROJ.mltOrbita.draw = (ctx, P, x, y, G) => {
  const Gc = MLT_DEF.look.mlt, t = (G && G.frame) || 0, k = clamp(P.t / 6, 0, 1) * clamp((P.life - P.t) / 10, 0, 1), n = 12;
  for (let i = 0; i < n; i++) {
    const a = t * 0.24 + i / n * TAU, px = x + Math.cos(a) * 98, py = y + Math.sin(a) * 40, front = Math.sin(a) > 0;
    ctx.globalAlpha = k * (front ? 1 : 0.7);
    ctx.strokeStyle = `rgba(${MLT_GLOW_RGB},0.4)`; ctx.lineWidth = 4;
    poly(ctx, [[x + Math.cos(a - 0.3) * 98, y + Math.sin(a - 0.3) * 40], [px, py]]); ctx.stroke();
    if (i % 4 === 0) mltMaster(ctx, px, py, 8, Gc, 0.8, a);
    else mltRock(ctx, px, py, 5.6, a, Gc.basalt, Gc.basaltHi, i + 1);
  }
  ctx.globalAlpha = 1;
};

// ---------- peças ----------
// as duas mós do pesado: formam-se diante das palmas e voam 150
FXD.mltMills = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 1.8)), a = 1 - Math.max(0, k - 0.6) / 0.4;
    for (const s of [-1, 1]) {
      const x = e.x + (e.down ? 0 : e.face * u * 120), y = e.y + (e.down ? u * 90 : s * 26);
      mltDrawMill(ctx, x + (e.down ? s * 22 : 0), y, 22, age * 14 * e.face, a);
    }
  },
};
// a laje em pé que sobe do chão diante dele (Laje em Pé, Avalanche)
FXD.mltStandSlab = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x] = fxPos(e, env), rise = Ease.o(Math.min(1, k * 4)), a = 1 - Math.max(0, k - 0.75) / 0.25;
    mltDrawSlab(ctx, x, -60 * rise, 120, 26, Math.PI / 2 * e.face, 77, 0.8, a);
  },
};
// a mó entre as mãos (Mó que Cai, Pedra de Moinho)
FXD.mltMo = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = Math.min(1, k * 5) * (1 - Math.max(0, k - 0.7) / 0.3);
    mltDrawMill(ctx, x, y, 26, age * 10, a);
  },
};
// a coluna leve da Pena que Sobe: faixas claras que sobem
FXD.mltColumnUp = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, a = 1 - k;
    const g = ctx.createLinearGradient(0, 0, 0, -340);
    g.addColorStop(0, `rgba(232,240,252,${0.5 * a})`); g.addColorStop(1, 'rgba(232,240,252,0)');
    ctx.fillStyle = g; ctx.fillRect(e.x - 56, -340, 112, 340);
    ctx.strokeStyle = `rgba(12,11,16,${0.4 * a})`; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const yy = -((i * 70 + k * 500) % 340); poly(ctx, [[e.x - 40, yy], [e.x + 40, yy]]); ctx.stroke(); }
  },
};
// a prensa: duas lajes em pé brotam dos lados do rival e se fecham
FXD.mltPressSlabs = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, rise = Ease.o(Math.min(1, k * 3)), close = Ease.i2(clamp((k - 0.45) / 0.25, 0, 1)), a = 1 - Math.max(0, k - 0.85) / 0.15;
    for (const s of [-1, 1]) mltDrawSlab(ctx, e.x + s * lerp(86, 40, close), -80 * rise, 150, 26, Math.PI / 2, 50 + s, 0.9, a);
  },
};
// a lápide na sola (Sola de Lápide)
FXD.mltTablet = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age) {
    const k = age / e.life, a = 1 - k;
    mltDrawSlab(ctx, e.x + e.face * 10, e.y, 50, 16, Math.PI / 2 * e.face, 13, 0.6, a, false);
  },
};
// uma laje do palco voa para a prensa
FXD.mltSlabFly = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age) {
    const k = Ease.i(age / e.life), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1 !== undefined ? e.y1 : -90, k);
    mltDrawSlab(ctx, x, y, MLT_SLAB_W, MLT_SLAB_T, k * Math.PI / 2, 9, 1, 1 - k * 0.3);
  },
};
