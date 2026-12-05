// Feitiços de Destiny: a ankh que voa, a coluna de hieróglifos, o disco, o enxame, a areia, o olho sagrado, as peças únicas de cada
// combo fluido (ankhs cravadas, tampa de sarcófago, barca solar, garra da leoa, asas) e a cena da transformação.
'use strict';

// os sinais gravados nas colunas e no céu: desenhos deste jogo, feitos de traços simples
const DTN_GLYPHS = [
  (c, s) => { c.beginPath(); c.arc(0, -s * 0.4, s * 0.34, 0, TAU); c.moveTo(0, -s * 0.06); c.lineTo(0, s); c.moveTo(-s * 0.5, s * 0.15); c.lineTo(s * 0.5, s * 0.15); c.stroke(); },
  (c, s) => { c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.9, s, 0); c.quadraticCurveTo(0, s * 0.9, -s, 0); c.moveTo(s * 0.3, 0); c.arc(0, 0, s * 0.3, 0, TAU); c.stroke(); },
  (c, s) => { c.beginPath(); c.moveTo(-s * 0.7, s); c.lineTo(-s * 0.2, -s); c.lineTo(s * 0.2, -s); c.lineTo(s * 0.7, s); c.closePath(); c.stroke(); },
  (c, s) => { c.beginPath(); for (let i = 0; i < 5; i++) { c.lineTo(-s + i * s * 0.5, i % 2 ? -s * 0.3 : s * 0.3); } c.stroke(); c.beginPath(); c.moveTo(-s, s * 0.8); c.lineTo(s, s * 0.8); c.stroke(); },
  (c, s) => { c.beginPath(); c.arc(0, 0, s * 0.8, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, s * 0.24, 0, TAU); c.fill(); },
  (c, s) => { c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.8, -s * 0.4, 0, 0); c.quadraticCurveTo(-s * 0.8, s * 0.4, 0, s); c.stroke(); },
  (c, s) => { c.beginPath(); c.moveTo(-s, -s * 0.6); c.lineTo(s, -s * 0.6); c.moveTo(0, -s * 0.6); c.lineTo(0, s); c.moveTo(-s * 0.6, s); c.lineTo(s * 0.6, s); c.stroke(); },
];
function dtnGlyph(ctx, i, x, y, s, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(1.6, s * 0.22); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  DTN_GLYPHS[((Math.round(i) % DTN_GLYPHS.length) + DTN_GLYPHS.length) % DTN_GLYPHS.length](ctx, s);
  ctx.restore();
}

// ---------- os projéteis ----------
// a ankh que voa: cometa de luz atrás (nunca à frente), uma volta-fantasma, o metal girando com o reflexo correndo e a
// centelha na alça. No sangue o mesmo cometa em carmesim, pingando
PROJ.dtnAnkhShot.draw = (ctx, P) => {
  const pal = dtnPal(P.red ? 1 : 0), red = !!P.red, f = P.face || 1, spin = P.t * 0.24 * f, s = 44 + Math.sin(P.t * 0.6) * 2;
  const sp = Math.hypot(P.vx, P.vy) || 1, ux = P.vx / sp, uy = P.vy / sp, L = dtnLitOf(red);
  ctx.save();
  for (let i = 6; i >= 1; i--) { const d = i * 15, q = 1 - i / 7; dtnGlow(ctx, P.x - ux * d, P.y - uy * d, s * (0.3 + q * 0.55), red, q * 0.55, i < 3 ? 'halo' : 'deep'); }
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${L.halo},0.4)`; ctx.lineWidth = s * 0.3; poly(ctx, [[P.x - ux * 100, P.y - uy * 100], [P.x, P.y]]); ctx.stroke();
  ctx.strokeStyle = `rgba(${L.core},0.7)`; ctx.lineWidth = s * 0.08; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.28;
  drawDtnAnkhLit(ctx, P.x - P.vx * DT * 2.6, P.y - P.vy * DT * 2.6, s * 0.9, spin - 0.4 * f, pal, 0);
  ctx.globalAlpha = 1;
  drawDtnAnkhLit(ctx, P.x, P.y, s, spin, pal, 0.85, Math.sin(P.t * 0.3) * 0.9);
  dtnGlint(ctx, P.x, P.y - s * 0.5, s * 1.1, red, 0.5 + 0.35 * Math.sin(P.t * 0.5), P.t * 0.06);
  ctx.restore();
  if (P.t % 3 === 0) {
    if (red) Particles.burst(PT.BLOOD, P.x, P.y, 2, { dir: 90, spread: 90, speed: 80, size: 5, life: 0.5, grav: 1200, rgb: [200, 18, 40] });
    else { Particles.burst(PT.GLOW, P.x, P.y, 1, { spread: 360, speed: 60, size: 6, life: 0.5, drag: 2, grav: -60, alpha: 0.7, rgb: [255, 196, 70] }); Particles.burst(PT.STREAK, P.x, P.y, 1, { dir: Math.atan2(-uy, -ux) / DEG, spread: 50, speed: 160, size: 2, life: 0.3, drag: 2, rgb: [255, 228, 150] }); }
  }
};
// o aviso no chão: o anel se escreve, os sinais acendem um a um, a poça de luz cresce e a areia sobe em grãos esticados
PROJ.dtnColumn.draw = (ctx, P) => {
  const W = DTN_COL_WARN;
  if (P.t > W) return;
  const pal = dtnPal(P.red ? 1 : 0), red = !!P.red, k = P.t / W, r = DTN_COL_R * lerp(1.8, 1.1, k), rr = rng(P.id * 13), draw = clamp(P.t / 8, 0, 1);
  dtnPool(ctx, P.x, r * 1.3, red, 0.25 + k * 0.75);
  ctx.save();
  ctx.translate(P.x, -2); ctx.scale(1, 0.24);
  ctx.globalAlpha = Math.min(1, P.t / 4);
  ctx.lineCap = 'round';
  for (const [w, c] of [[8, pal.ankhInk], [3.6, pal.ankh]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * draw); ctx.stroke(); }
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = dtnLitOf(red).hot; ctx.lineWidth = 1.4; ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + P.t * 0.09; dtnGlyphLit(ctx, i, Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 11, pal, clamp(P.t / 6 - i * 0.12, 0, 1), clamp(k * 9 - i, 0, 1)); }
  ctx.restore();
  ctx.save();
  ctx.lineCap = 'round'; ctx.strokeStyle = red ? '#a8162a' : '#e6c27a'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 14; i++) {
    const u = (P.t * 0.03 + rr()) % 1, x = P.x + (rr() - 0.5) * r * 1.6, y = -4 - u * 130, len = 5 + u * 14;
    ctx.globalAlpha = Math.min(1, (1 - u) * 2) * k;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke();
  }
  ctx.restore();
};
// o disco que sobe: o sol inteiro (coroa, luz e o disco), um rastro de luz embaixo e o ar tremendo de calor em volta
PROJ.dtnDisc.draw = (ctx, P, x, y, G, env) => {
  const pal = dtnPal(P.red ? 1 : 0), red = !!P.red, t = env.time + P.t * 0.05;
  for (let i = 4; i >= 1; i--) dtnGlow(ctx, P.x - P.vx * DT * i * 2.2, P.y - P.vy * DT * i * 2.2, 42 * (1 - i * 0.14), red, 0.4 * (1 - i * 0.2), 'halo');
  dtnHeat(ctx, P.x, P.y - 40, 80, 70, t, 0.8, red);
  drawDtnSunDisc(ctx, P.x, P.y, 42, t, pal);
};
// o escaravelho: casco de lápis-lazúli com o reflexo furta-cor e a borda de ouro; as asas, quando abrem, são de luz
function drawDtnScarab(ctx, x, y, s, a, pal, wing) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1, s * 0.14);
  if (wing > 0) {
    const red = pal.u > 0.5, L = dtnLitOf(red);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${L.halo},0.38)`;
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-s * 0.2, q * s * 0.9 * wing, s * 0.95, s * 0.44 * wing, q * 0.3, 0, TAU); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = pal.metalHi; ctx.lineWidth = Math.max(0.8, s * 0.07);
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-s * 0.2, q * s * 0.9 * wing, s * 0.95, s * 0.44 * wing, q * 0.3, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1, s * 0.14);
  }
  ctx.fillStyle = pal.stripe; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.66, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.stripeHi; ctx.beginPath(); ctx.ellipse(-s * 0.1, -s * 0.18, s * 0.78, s * 0.36, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = pal.u > 0.5 ? '#ff7a6a' : '#6fe6d2'; ctx.lineWidth = Math.max(0.8, s * 0.09);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.82, s * 0.5, 0, -2.6, -0.9); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.3, s * 0.12, 0, TAU); ctx.fill();
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1, s * 0.14);
  ctx.fillStyle = pal.metal; ctx.beginPath(); ctx.arc(s * 0.82, 0, s * 0.34, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s * 0.5, 0); ctx.stroke();
  ctx.lineWidth = Math.max(1, s * 0.1);
  ctx.beginPath();
  for (const q of [-1, 1]) for (const u of [-0.5, 0, 0.5]) { ctx.moveTo(u * s, q * s * 0.6); ctx.lineTo(u * s - s * 0.2, q * s * 1.05); }
  ctx.stroke();
  ctx.restore();
}
// o enxame: sombra no chão, a poeira que ele levanta atrás e os brilhos que piscam nos cascos
PROJ.dtnScarabs.draw = (ctx, P) => {
  const pal = dtnPal(P.red ? 1 : 0), red = !!P.red, rr = rng(P.id * 3), f = P.face || 1, soft = SpriteCache.soft(red ? 110 : 200, red ? 24 : 160, red ? 30 : 96);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(P.x, -2, 76, 7, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 4; i++) { const d = 40 + i * 26, q = (P.t * 0.13 + i * 0.37) % 1; ctx.globalAlpha = 0.3 * (1 - q); ctx.drawImage(soft, P.x - f * d - 24 - q * 10, -30 - q * 26, 48 + q * 20, 48 + q * 20); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 16; i++) {
    const ox = (rr() - 0.5) * 110, oy = -rr() * 28, ph = rr() * TAU, x = P.x + ox + Math.sin(P.t * 0.4 + ph) * 7, y = oy - Math.abs(Math.sin(P.t * 0.5 + ph)) * 13 - 3;
    drawDtnScarab(ctx, x, y, 6.6 + rr() * 2.2, f > 0 ? Math.sin(P.t * 0.3 + ph) * 0.3 : Math.PI + Math.sin(P.t * 0.3 + ph) * 0.3, pal, i % 3 === 0 ? 0.6 : 0);
    if (i % 4 === 0) { const g = Math.sin(P.t * 0.35 + ph); if (g > 0.6) dtnGlint(ctx, x, y - 4, 12, red, (g - 0.6) * 2.5, ph); }
  }
  ctx.restore();
};
// a onda de areia do pouso: a crista com volume (base escura, corpo e a borda clara), grãos que voam da crista e a poeira atrás
PROJ.dtnSandWave.draw = (ctx, P) => {
  const r = P.r || 40, pal = dtnPal(P.red ? 1 : 0), red = !!P.red, a = Math.min(1, (18 - P.t) / 6), soft = SpriteCache.soft(red ? 110 : 214, red ? 20 : 172, red ? 28 : 96);
  ctx.save();
  ctx.globalAlpha = a;
  for (const s of [-1, 1]) {
    const x = P.x + s * r, h = 66 * (1 - P.t / 24);
    ctx.globalAlpha = a * 0.45; ctx.drawImage(soft, x - s * 70 - 40, -h * 1.1 - 20, 80, h + 40); ctx.globalAlpha = a;
    ctx.fillStyle = pal.ankhInk;
    ctx.beginPath(); ctx.moveTo(x - s * 54, -1); ctx.quadraticCurveTo(x - s * 10, -h * 1.2, x + s * 18, -h * 0.5); ctx.quadraticCurveTo(x + s * 26, -h * 0.1, x + s * 34, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = red ? '#7f0f1c' : '#c9974a';
    ctx.beginPath(); ctx.moveTo(x - s * 46, -1); ctx.quadraticCurveTo(x - s * 8, -h, x + s * 14, -h * 0.42); ctx.quadraticCurveTo(x + s * 20, -h * 0.1, x + s * 26, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = red ? '#b3172a' : '#e8c27a';
    ctx.beginPath(); ctx.moveTo(x - s * 30, -h * 0.5); ctx.quadraticCurveTo(x - s * 6, -h * 0.98, x + s * 14, -h * 0.42); ctx.quadraticCurveTo(x - s * 2, -h * 0.66, x - s * 30, -h * 0.5); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round'; ctx.strokeStyle = red ? '#ff9a88' : '#fff0c0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - s * 24, -h * 0.62); ctx.quadraticCurveTo(x - s * 6, -h * 0.94, x + s * 10, -h * 0.5); ctx.stroke();
    // grãos que a crista solta para trás e para cima
    ctx.strokeStyle = red ? '#c4122a' : '#f2d596'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) { const q = ((P.t * 0.09) + i * 0.143) % 1, gx = x - s * (6 + q * 40 + i * 3), gy = -h * (0.95 + q * 0.6) + q * q * 50; ctx.moveTo(gx, gy); ctx.lineTo(gx + s * 5, gy + 4); }
    ctx.stroke();
    drawDtnAnkhLit(ctx, x - s * 10, -h * 0.46, 11, s * 0.5, pal, 0.4);
  }
  ctx.restore();
};
// o baque do pouso no chão: anel de poeira em perspectiva e um clarão de luz rente ao chão
FXD.dtnSandBand = {
  life: 0.36, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, r = 50 + Ease.o(k) * 260, red = !!e.red, soft = SpriteCache.soft(red ? 120 : 217, red ? 16 : 176, red ? 28 : 100);
    dtnPool(ctx, e.x, 90 + k * 160, red, (1 - k) * 0.9);
    ctx.globalAlpha = (1 - k) * 0.7;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, px = e.x + Math.cos(a) * r, py = -3 + Math.sin(a) * r * 0.14, w = 26 + k * 34; ctx.drawImage(soft, px - w, py - w * 0.55, w * 2, w * 1.1); }
  },
};

// ---------- a coluna ----------
// sobe de uma vez: pedra dourada com o reflexo em faixa (gradiente de cache), um feixe de luz por dentro, e os sinais
// gravados acendem de baixo para cima, um a um. No fim racha, encolhe e escorre areia pelas bordas
FXD.dtnColumnFx = {
  life: (DTN_COL_ACTIVE + DTN_COL_TAIL) / 60, layer: 'back',
  draw(ctx, e, age, env) {
    const af = age * 60, up = Ease.o(Math.min(1, af / 5)), end = clamp((af - DTN_COL_ACTIVE) / DTN_COL_TAIL, 0, 1), red = !!e.red, pal = dtnPal(red ? 1 : 0), H = 400 * up, R = DTN_COL_R * (1 - end * end), x = e.x, y0 = -2;
    if (R < 2) return;
    const W = R * 0.92, w1 = R * 0.76, q = R / DTN_COL_R, t = env ? env.time : age;
    dtnPool(ctx, x, R * 2.2, red, 1 - end);
    // o feixe de luz dentro e em volta da coluna (aditivo; não passa da altura dela)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (1 - end) * (af < 6 ? 0.85 : 0.32);
    ctx.translate(x, y0); ctx.rotate(-Math.PI / 2); ctx.scale(1, R * 1.25);
    ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(H, -0.85); ctx.lineTo(H, 0.85); ctx.lineTo(0, 1); ctx.closePath();
    ctx.fillStyle = dtnBeamGrad(ctx, red); ctx.fill();
    ctx.restore();
    // o corpo: o caminho é feito em escala de unidade e o traço volta à escala normal (a tinta não deforma)
    ctx.save();
    ctx.translate(x, 0); ctx.scale(R, 1);
    ctx.beginPath(); ctx.moveTo(-0.92, y0); ctx.lineTo(-0.76, y0 - H); ctx.lineTo(0.76, y0 - H); ctx.lineTo(0.92, y0); ctx.closePath();
    ctx.fillStyle = dtnColumnGrad(ctx, pal); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    // o capitel e as faixas
    ctx.fillStyle = pal.stripe;
    for (const u of [0.08, 0.92]) { const yy = y0 - H * u, w = lerp(W, w1, u); ctx.fillRect(x - w, yy - 5, w * 2, 10); }
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = dtnLitOf(red).hot;
    ctx.fillRect(x - w1 * 0.9, y0 - H * 0.92 - 5, w1 * 1.8, 1.6); ctx.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.beginPath(); ctx.rect(x - W, y0 - H, W * 2, H); ctx.clip();
    const rr = rng(e.seed);
    for (let i = 0; i < 9; i++) {
      const lit = clamp(af * 1.7 - i * 0.9, 0, 1) * (1 - end * 0.7);
      dtnGlyphLit(ctx, (rr() * 7) | 0, x + (i % 2 ? 14 : -14) * q, y0 - 34 - i * 41, 12 * q, pal, 1, lit);
    }
    drawDtnAnkhLit(ctx, x, y0 - H * 0.86, 22 * q, 0, pal, clamp(af / 10, 0, 1) * (1 - end), Math.sin(t * 2) * 0.6);
    ctx.restore();
    // a areia que escorre pelas bordas quando ela se desfaz
    if (end > 0) {
      ctx.lineCap = 'round'; ctx.strokeStyle = red ? '#a8162a' : '#e2bb72'; ctx.lineWidth = 2; ctx.globalAlpha = 1 - end;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, yy = -H * (0.15 + (i * 0.083 + end * 0.9) % 0.85), xx = x + side * (W + 3 + end * 10); ctx.moveTo(xx, yy); ctx.lineTo(xx + side * 2, yy + 16); }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (af < 7) dtnLight(ctx, x, y0 - H, 150, red, 1 - af / 7);
  },
};
FXP.events.dtnColumnOn = (e) => {
  Effects.spawn('dtnColumnFx', { x: e.px, red: e.red });
  Effects.spawn('dtnRing', { x: e.px, y: -3, r0: DTN_COL_R, r1: DTN_COL_R * 2.6, squash: 0.22, w: 8, red: e.red, life: 0.32 });
  Kairos.debris('tile', e.px, -8, 10, { spread: 110, speed: 780, size: 15, colors: e.red ? [0x8a1320, 0x3a0a10] : [0xd9b064, 0xa77c3a], life: 1.5, vz: 300 });
  Kairos.debris('ankh', e.px, -340, 3, { spread: 360, speed: 280, size: 11, color: e.red ? DTN_BLOOD_HEX : DTN_GOLD_HEX, life: 1 });
  Kairos.wave(e.px, -80, { amp: 9, r: 220, life: 0.3 });
  Decals.crack(e.px, 70, 6, 3);
  Sound.sfx('dtnColumnS', 0.9);
  Camera.shake(7, 0.22);
};
// quem fica preso: anéis de hieróglifos em volta do corpo
FXD.dtnPinFx = {
  life: 1e6, layer: 'front',
  draw(ctx, e, age) {
    const S = e.view && e.view.S, O = e.O;
    if (!S) return;
    if (!(O.dtnPinT > 0)) { if (e.goneAt === undefined) e.goneAt = age; if (age - e.goneAt > 0.16) e.life = 0; }
    const out = e.goneAt === undefined ? 1 : clamp(1 - (age - e.goneAt) / 0.16, 0, 1), red = !!e.red, pal = dtnPal(red ? 1 : 0), inn = Ease.back(Math.min(1, age / 0.14)), L = dtnLitOf(red);
    ctx.globalAlpha = out;
    // anéis de sinais que giram em volta dele: a metade de trás apagada, a da frente acesa
    for (let r = 0; r < 3; r++) {
      const y = lerp(S.hip[1] + 30, S.head[1] + 4, r / 2), R = 42 * inn - r * 3, spin = age * (r % 2 ? -1.6 : 1.6);
      ctx.save();
      ctx.translate(S.hip[0], y); ctx.scale(1, 0.26);
      ctx.globalAlpha = out * 0.35; ctx.lineWidth = 3; ctx.strokeStyle = pal.ankh; ctx.beginPath(); ctx.arc(0, 0, R, Math.PI + 0.1, TAU - 0.1); ctx.stroke();
      ctx.globalAlpha = out;
      for (const [w, c] of [[8, pal.ankhInk], [4, pal.ankh]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, R, 0.1, Math.PI - 0.1); ctx.stroke(); }
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(${L.halo},0.35)`; ctx.lineWidth = 14; ctx.stroke();
      ctx.strokeStyle = L.hot; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 5; i++) { const a = ((0.3 + i * 0.7 + spin) % TAU + TAU) % TAU; if (a > 0.25 && a < Math.PI - 0.25) dtnGlyphLit(ctx, i + r, Math.cos(a) * R, Math.sin(a) * R, 7, pal, 1, Math.sin(a)); }
      ctx.restore();
    }
  },
};
FXP.events.dtnPinStart = (e, G) => {
  Effects.spawn('dtnPinFx', { O: G.M.fighters[e.slot], view: G.views[e.slot], red: e.red });
  Sound.sfx('dtnScaleS', 0.5);
};

// ---------- a areia ----------
// o corpo corre como um rio de areia entre os dois pontos, em arco; desfaz de um lado e se junta do outro. Três camadas de
// profundidade (os grãos de trás menores e mais escuros), cada grão esticado na direção em que voa, a poeira no caminho e
// as centelhas de ouro (no sangue, gotas e névoa)
FXD.dtnSandRiver = {
  life: 0.36, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = 46, red = !!e.red, pal = dtnPal(red ? 1 : 0), soft = SpriteCache.soft(red ? 96 : 214, red ? 14 : 170, red ? 22 : 96);
    const at = (u, off) => { const v = Ease.io(u), s = Math.sin(v * Math.PI); return [lerp(e.x0, e.x1, v), e.y - 96 + off * (0.3 + 0.7 * s) - s * 44]; };
    // a poeira que fica no caminho
    for (let i = 0; i < 5; i++) { const u = clamp(k * 1.3 - i * 0.12, 0, 1); if (u <= 0 || u >= 1) continue; const p = at(u, 0), w = 50 + u * 40; ctx.globalAlpha = 0.35 * Math.sin(u * Math.PI); ctx.drawImage(soft, p[0] - w, p[1] - w * 0.7, w * 2, w * 1.4); }
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const delay = rr() * 0.42, sp = 1.4 + rr() * 0.9, off = (rr() - 0.5) * 170, size = 3 + rr() * 5, depth = rr();
      const u = clamp((k - delay) * sp / (1 - delay * 0.5), 0, 1), u0 = clamp((k - 0.03 - delay) * sp / (1 - delay * 0.5), 0, 1);
      if (u <= 0) continue;
      const p = at(u, off), b = at(u0, off), sz = size * (0.55 + depth * 0.6);
      ctx.globalAlpha = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4 + 0.15) * (0.55 + depth * 0.45);
      ctx.strokeStyle = depth < 0.35 ? pal.ankhInk : red ? (i % 3 ? '#9e1226' : '#d8233a') : (i % 3 ? '#d6a556' : '#ffd96e');
      ctx.lineWidth = sz * 0.85; poly(ctx, [b, p]); ctx.stroke();
      if (!red && i % 7 === 0 && depth > 0.5) dtnGlint(ctx, p[0], p[1], 12, false, (1 - u), u * 4);
      if (i % 9 === 0) drawDtnAnkhLit(ctx, p[0], p[1], 8 + rr() * 4, u * 6, pal, 0.5);
    }
  },
};
FXP.events.dtnSandWalk = (e) => {
  Effects.spawn('dtnSandRiver', { x0: e.x0, x1: e.x1, y: e.y0 + 0, red: e.red });
  Effects.spawn('dtnRing', { x: e.x1, y: e.y0 - 96, r0: 14, r1: 96, w: 5, red: e.red, life: 0.26 });
  Sound.sfx('dtnSandS', 0.9);
};
FXP.events.dtnScaleFlip = (e, G) => {
  const F = G.M.fighters[e.slot];
  Effects.spawn('dtnScaleBig', { x: F.x, y: -2, red: e.red, life: 0.42, H: 250, tilt: F.face * 0.4 });
  Sound.sfx('dtnScaleS', 0.9);
};

// ---------- sol, olho e asa ----------
// a explosão de sol: a coroa de raios em cache abrindo e girando, a luz em camadas e raios finos de tinta para a leitura
FXD.dtnRays = {
  life: 0.26, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, red = !!e.red, pal = dtnPal(red ? 1 : 0), R = e.r * Ease.o(Math.min(1, k * 1.4)), fade = Math.min(1, (1 - k) * 2.4);
    dtnRaysAt(ctx, e.x, e.y, R * 1.25, (e.seed % 7) * 0.3 + k * 0.5, red, fade);
    dtnLight(ctx, e.x, e.y, R * 0.7, red, fade);
    ctx.translate(e.x, e.y);
    ctx.globalAlpha = fade;
    const r2 = rng(e.seed);
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + r2() * 0.12, L = R * (0.6 + r2() * 0.5), w = 0.045;
      ctx.moveTo(Math.cos(a - w) * R * 0.22, Math.sin(a - w) * R * 0.22); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(Math.cos(a + w) * R * 0.22, Math.sin(a + w) * R * 0.22); ctx.closePath();
    }
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = pal.ankhHi; ctx.fill();
  },
};
// o olho sagrado, com a gota e a voluta: abre, encara e fecha. `u` < 1 escreve os traços (a sobrancelha, a gota e a voluta
// se desenham em luz), e `lit` acende a íris
function drawDtnEye(ctx, x, y, r, open, pal, u = 1, lit = 0) {
  const red = pal.u > 0.5;
  ctx.save();
  ctx.translate(x, y);
  const h = r * 0.56 * open;
  const lid = (R, H) => { ctx.beginPath(); ctx.moveTo(-R, 0); ctx.quadraticCurveTo(0, -H * 2, R, 0); ctx.quadraticCurveTo(0, H * 1.5, -R, 0); ctx.closePath(); };
  ctx.fillStyle = pal.ankhInk; lid(r * 1.16, h + r * 0.1); ctx.fill();
  ctx.fillStyle = pal.kilt; lid(r, h); ctx.fill();
  if (open > 0.2) {
    if (lit > 0) dtnGlow(ctx, 0, -h * 0.1, r * 0.9, red, lit * open, 'halo');
    ctx.fillStyle = pal.ankh; ctx.beginPath(); ctx.arc(0, -h * 0.1, r * 0.38 * open, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.ankhInk; ctx.beginPath(); ctx.arc(0, -h * 0.1, r * 0.2 * open, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.ankhHi; ctx.beginPath(); ctx.arc(-r * 0.08, -h * 0.3, r * 0.07, 0, TAU); ctx.fill();
    if (lit > 0) dtnGlint(ctx, -r * 0.08, -h * 0.3, r * 0.6, red, lit * open, 0.3);
  }
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
  if (u < 1) ctx.setLineDash([r * 7 * u, r * 7]);
  ctx.beginPath(); ctx.moveTo(-r, -h * 1.5 - r * 0.2); ctx.quadraticCurveTo(0, -h * 2.6 - r * 0.2, r * 1.2, -h * 1.1 - r * 0.1);
  ctx.moveTo(r * 1.08, 0); ctx.lineTo(r * 1.5, -r * 0.1);
  ctx.moveTo(-r * 0.1, h * 1.1 + r * 0.04); ctx.lineTo(-r * 0.2, r * 0.92);
  ctx.moveTo(r * 0.24, h * 1.1); ctx.quadraticCurveTo(r * 0.5, r * 0.96, r * 0.86, r * 0.72); ctx.quadraticCurveTo(r * 1.02, r * 0.5, r * 0.76, r * 0.5);
  ctx.stroke();
  if (u < 1 || lit > 0) {
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = dtnLitOf(red).hot; ctx.lineWidth = r * 0.05; ctx.stroke();
  }
  ctx.restore();
}
FXD.dtnEyeFlash = {
  life: 0.34, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, open = k < 0.2 ? k / 0.2 : k > 0.75 ? (1 - k) / 0.25 : 1, red = !!e.red, pal = dtnPal(red ? 1 : 0);
    dtnLight(ctx, e.x, e.y, e.r * 2.2, red, 0.8 * open);
    drawDtnEye(ctx, e.x, e.y, e.r, open, pal, clamp(k / 0.35, 0, 1), clamp((k - 0.15) * 3, 0, 1) * (1 - k * 0.6));
  },
};
// quem é encarado leva o olho na testa até o feitiço passar
FXD.dtnEyeMark = {
  life: 1e6, layer: 'front',
  draw(ctx, e, age, env) {
    const S = e.view && e.view.S, O = e.O;
    if (!S) return;
    if (!(O.dtnEyeT > 0)) { e.life = 0; return; }
    const pal = dtnPal(e.red ? 1 : 0), t = env.time, r = 15 * Ease.back(Math.min(1, age / 0.18)), blink = Math.sin(t * 1.7) > 0.97 ? 0.15 : 1;
    drawDtnEye(ctx, S.head[0], S.head[1] - S.R.hr * 1.8 + Math.sin(t * 2.4) * 2, r, blink, pal, 1, 0.45 + Math.sin(t * 3) * 0.15);
  },
};
// a asa de falcão, grande, opaca, presa no braço: abre, bate e fecha
// cada pena tem a raque clara; com `glow`, a luz corre da base para a ponta enquanto a asa abre e a fileira da frente
// ganha a borda acesa e a centelha na ponta
function drawDtnWing(ctx, x, y, L, side, a, open, pal, glow = 0) {
  const red = pal.u > 0.5, hot = dtnLitOf(red).hot;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a); ctx.scale(side, 1);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (let row = 2; row >= 0; row--) {
    const n = 8 - row, len = L * (1 - row * 0.2), base = 0.2 + row * 0.08;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), q = lerp(-0.2, 1.25, u) * open, f = len * (0.62 + 0.38 * Math.sin(u * Math.PI * 0.86 + 0.24)), shine = glow > 0 ? Math.max(0, 1 - Math.abs(u - open) * 3.5) * glow : 0;
      ctx.save();
      ctx.rotate(-q);
      ctx.fillStyle = shine > 0.5 ? pal.ankhHi : row === 0 ? pal.metalHi : row === 1 ? pal.metal : pal.metalLo; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(L * base * 0.2, -L * 0.04); ctx.quadraticCurveTo(f * 0.7, -L * 0.1, f, 0); ctx.quadraticCurveTo(f * 0.7, L * 0.08, L * base * 0.2, L * 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (row === 0 && glow > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.4 + shine * 0.6; ctx.strokeStyle = hot; ctx.lineWidth = 1.1; ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = row === 0 ? pal.ankhHi : pal.metalHi; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(L * base * 0.24, 0); ctx.lineTo(f * 0.9, 0); ctx.stroke();
      ctx.restore();
      if (row === 0 && shine > 0.3) { ctx.save(); ctx.rotate(-q); dtnGlint(ctx, f, 0, L * 0.12, red, shine, q); ctx.restore(); }
    }
  }
  ctx.restore();
}
FXD.dtnWing = {
  life: 0.36, layer: 'front',
  draw(ctx, e, age) {
    const S = e.view.S, k = age / e.life, pal = dtnPal(e.red ? 1 : 0), open = Ease.o(Math.min(1, k * 2.4)) * (k > 0.8 ? (1 - k) * 5 : 1), f = Math.sign(S.face) || 1, sh = S.sh;
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    const side = e.side * f, up = e.up ? -0.6 : 0, L = e.L || 170;
    dtnGlow(ctx, sh[0] + side * L * 0.4, sh[1] - L * 0.25, L * 0.9, !!e.red, 0.35 * open, 'deep');
    drawDtnWing(ctx, sh[0], sh[1], L, side, side * (up - k * 0.4), open, pal, 1 - k * 0.5);
  },
};
// o sol que nasce atrás dele na entrada e na vitória: fica até a pose acabar
FXD.dtnRiseSun = {
  life: 6, layer: 'back',
  step(e, age) {
    if (e.F.st !== 'intro' && e.F.st !== 'victory' && e.endAge === undefined) e.endAge = age;
    if (e.endAge !== undefined && age - e.endAge > 0.3) e.life = 0;
  },
  draw(ctx, e, age, env) {
    const inn = Ease.o(clamp(age / 1, 0, 1)), out = e.endAge === undefined ? 1 : clamp(1 - (age - e.endAge) / 0.3, 0, 1), x = e.x - e.F.face * 40, y = e.y - inn * 60;
    ctx.globalAlpha = inn * out;
    dtnPool(ctx, x, 260 * inn, !!e.red, 0.6);
    dtnHeat(ctx, x, y - 90, 150, 90, env.time, 0.8, !!e.red);
    drawDtnSunDisc(ctx, x, y, 86, env.time, dtnPal(e.red ? 1 : 0));
  },
};

// ---------- peças únicas dos combos fluidos ----------
// Oferenda: cada toque crava uma ankh em volta do oponente (ela chega riscando de fora e acende no cravo); a terceira fecha
// o triângulo de luz
FXD.dtnStakes = {
  life: 0.9, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, red = !!e.red, pal = dtnPal(red ? 1 : 0), k = age / e.life, fly = Ease.i2(Math.min(1, age / 0.08)), R = 76 * (1 - Ease.i(Math.max(0, (k - 0.7) / 0.3)) * 0.4) + (1 - fly) * 150, a = e.i / 3 * TAU - 1.57;
    const x = O.x + Math.cos(a) * R, y = O.y - 96 + Math.sin(a) * R, rot = a + Math.PI / 2 + Math.PI, fade = Math.min(1, (1 - k) * 4);
    ctx.globalAlpha = fade;
    if (fly < 1) {
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(${dtnLitOf(red).halo},0.55)`; ctx.lineWidth = 10; poly(ctx, [[x + Math.cos(a) * 90, y + Math.sin(a) * 90], [x, y]]); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    } else if (age < 0.2) dtnGlint(ctx, x, y, 44, red, 1 - (age - 0.08) / 0.12, a);
    drawDtnAnkhLit(ctx, x, y, 30, rot, pal, 0.55 * (1 - k), Math.sin(age * 5) * 0.7);
  },
};
FXP.moves.dtnOffer = (F, view) => {
  const O = G.M.fighters[1 - F.slot], i = F.mf < 8 ? 0 : F.mf < 16 ? 1 : 2;
  Effects.spawn('dtnStakes', { O, i, red: F.dtnRedT > 0 });
  dtnEx(view, 'snap', 0.3);
  if (i === 2) {
    Effects.spawn('dtnRing', { x: O.x, y: O.y - 96, r0: 76, r1: 30, w: 6, red: F.dtnRedT > 0, life: 0.2 });
    Effects.spawn('dtnTriangle', { O, red: F.dtnRedT > 0 });
  }
};
// Sepultamento: a areia sobe em volta dele em montes com volume (base escura, crista clara) e grãos voando das cristas
FXD.dtnSandPit = {
  life: 0.45, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, k = age / e.life, a = Math.min(1, (1 - k) * 3), rr = rng(e.seed), x = O.x, red = !!e.red, rise = Ease.o(Math.min(1, age / 0.1));
    ctx.globalAlpha = a * 0.5;
    const soft = SpriteCache.soft(red ? 90 : 196, red ? 14 : 150, red ? 22 : 82);
    ctx.drawImage(soft, x - 110, -150 * rise, 220, 170 * rise);
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const dx = (rr() - 0.5) * 120, h = (70 + rr() * 110) * rise, w = 16 + rr() * 16, ph = rr();
      ctx.fillStyle = red ? '#3a070c' : '#7d5a26'; ctx.beginPath(); ctx.moveTo(x + dx - w, -1); ctx.quadraticCurveTo(x + dx, -h, x + dx + w, -1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = red ? '#961424' : '#c9974a'; ctx.beginPath(); ctx.moveTo(x + dx - w * 0.74, -1); ctx.quadraticCurveTo(x + dx, -h * 0.86, x + dx + w * 0.74, -1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = red ? '#d8344c' : '#f2d596'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x + dx - w * 0.62, -h * 0.12); ctx.quadraticCurveTo(x + dx - w * 0.16, -h * 0.84, x + dx + w * 0.12, -h * 0.5); ctx.stroke();
      // os grãos que a crista joga para cima
      const q = (k * 1.6 + ph) % 1;
      ctx.strokeStyle = red ? '#c4122a' : '#f2d596'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x + dx + (ph - 0.5) * 20 * q, -h * 0.45 - q * 40 + q * q * 40); ctx.lineTo(x + dx + (ph - 0.5) * 20 * q, -h * 0.45 - q * 40 + q * q * 40 + 6); ctx.stroke();
    }
  },
};
FXP.moves.dtnTombSand = (F) => {
  const O = G.M.fighters[1 - F.slot];
  Effects.spawn('dtnSandPit', { O, red: F.dtnRedT > 0 });
  dtnSand(O.x, -6, 12, -90, 420, 150, F.dtnRedT > 0);
};
// a tampa do sarcófago: cai riscando o ar (linhas de velocidade acima dela), é metal com o reflexo em faixa e, quando bate,
// levanta um clarão de poeira rente ao chão
FXD.dtnLid = {
  life: 0.55, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, red = !!e.red, pal = dtnPal(red ? 1 : 0), fall = 8 / 60, k = clamp(age / fall, 0, 1), W = 58, H = 186, x = O.x, y = lerp(-420, O.y - 96 < -100 ? O.y - 96 : -100, Ease.i2(k)), tilt = (1 - k) * 0.5, out = clamp((e.life - age) / 0.14, 0, 1);
    ctx.save();
    ctx.globalAlpha = out;
    if (k < 1) {
      ctx.strokeStyle = red ? 'rgba(255,150,140,0.6)' : 'rgba(255,240,200,0.65)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); for (let i = 0; i < 5; i++) { const sx = x + (i - 2) * W * 0.24; ctx.moveTo(sx, y - H * 0.55 - 20 - i % 2 * 18); ctx.lineTo(sx, y - H * 0.55 - 70 - (i % 3) * 30 * k); } ctx.stroke();
    } else {
      const q = clamp((age - fall) / 0.2, 0, 1);
      dtnPool(ctx, x, 90 + q * 120, red, (1 - q) * 0.9);
      ctx.globalAlpha = out * (1 - q) * 0.6;
      const soft = SpriteCache.soft(red ? 120 : 214, red ? 20 : 172, red ? 30 : 96);
      for (const d of [-1, 1]) ctx.drawImage(soft, x + d * (40 + q * 80) - 40, -40 - q * 10, 80, 50);
      ctx.globalAlpha = out;
    }
    ctx.translate(x, y); ctx.rotate(tilt);
    const body = (q) => { ctx.beginPath(); ctx.moveTo(-W * 0.5 * q, -H * 0.5 * q); ctx.quadraticCurveTo(0, -H * 0.62 * q, W * 0.5 * q, -H * 0.5 * q); ctx.lineTo(W * 0.72 * q, -H * 0.2 * q); ctx.lineTo(W * 0.46 * q, H * 0.5 * q); ctx.lineTo(-W * 0.46 * q, H * 0.5 * q); ctx.lineTo(-W * 0.72 * q, -H * 0.2 * q); ctx.closePath(); };
    ctx.fillStyle = pal.ankhInk; body(1.06); ctx.fill();
    body(1);
    ctx.save(); ctx.scale(W * 0.72, H * 0.6); ctx.fillStyle = dtnColumnGrad(ctx, pal); ctx.fill(); ctx.restore();
    ctx.fillStyle = pal.stripe;
    for (const u of [-0.08, 0.1, 0.28]) ctx.fillRect(-W * 0.42, H * u, W * 0.84, 8);
    drawDtnAnkhLit(ctx, 0, -H * 0.2, 32, 0, pal, k >= 1 ? 0.6 : 0.2, Math.sin(age * 6) * 0.8);
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = dtnLitOf(red).hot; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-W * 0.3, -H * 0.42); ctx.lineTo(-W * 0.38, H * 0.44); ctx.stroke();
    ctx.restore();
  },
};
FXP.moves.dtnTombLid = (F) => { Effects.spawn('dtnLid', { O: G.M.fighters[1 - F.slot], red: F.dtnRedT > 0 }); };
// Barca de Rá: a barca solar sob o oponente, subindo com ele, levando o sol na proa e deixando um rastro de luz embaixo
FXD.dtnBarkFx = {
  life: 0.9, layer: 'front',
  draw(ctx, e, age, env) {
    const O = e.O, red = !!e.red, pal = dtnPal(red ? 1 : 0), k = age / e.life, inn = Ease.back(Math.min(1, age / 0.14)), x = O.x, y = Math.min(-20, O.y + 8), s = 1.3 * inn, fade = Math.min(1, (1 - k) * 4), L = dtnLitOf(red);
    ctx.save();
    ctx.globalAlpha = fade;
    // o rastro: faixas de luz que descem da quilha
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const xx = x + (i - 2) * 30 * s, len = 30 + ((age * 300 + i * 37) % 50); ctx.strokeStyle = `rgba(${L.halo},${0.22 - Math.abs(i - 2) * 0.05})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(xx, y + 16 * s); ctx.lineTo(xx, y + 16 * s + len); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over';
    dtnGlow(ctx, x, y - 20 * s, 150 * s, red, 0.45, 'deep');
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-96, -40); ctx.quadraticCurveTo(-72, 18, 0, 18); ctx.quadraticCurveTo(72, 18, 96, -40); ctx.quadraticCurveTo(68, -8, 0, -6); ctx.quadraticCurveTo(-68, -8, -96, -40); ctx.closePath();
    ctx.save(); ctx.scale(96, 40); ctx.fillStyle = dtnMetal(ctx, pal); ctx.fill(); ctx.restore();
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = pal.stripe; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-74, -4); ctx.quadraticCurveTo(0, 22, 74, -4); ctx.stroke();
    for (const q of [-1, 1]) drawDtnAnkhLit(ctx, q * 100, -52, 14, q * 0.3, pal, 0.5);
    ctx.restore();
    drawDtnSunDisc(ctx, x + 92 * s, y - 66 * s, 13 * s, env ? env.time : age, pal);
  },
};
FXP.moves.dtnBark = (F) => { Effects.spawn('dtnBarkFx', { O: G.M.fighters[1 - F.slot], red: F.dtnRedT > 0 }); };
// Dança do Escaravelho: um escaravelho grande abre as asas de luz a cada chute e sobe brilhando
FXD.dtnBigScarab = {
  life: 0.34, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, red = !!e.red, pal = dtnPal(red ? 1 : 0), inn = Ease.back(Math.min(1, age / 0.08)), wing = Math.sin(Math.min(1, k * 2.4) * Math.PI * 0.9) + 0.3, y = e.y - k * 40;
    ctx.globalAlpha = Math.min(1, (1 - k) * 3);
    dtnLight(ctx, e.x, y, 90 * inn, red, 0.7 * (1 - k));
    drawDtnScarab(ctx, e.x, y, 24 * inn, -1.57, pal, wing);
    if (k < 0.3) dtnGlint(ctx, e.x, y - 20, 60, red, 1 - k / 0.3, 0.4);
  },
};
FXP.moves.dtnScarabWings = (F, view) => {
  const S = view.S, foot = F.mf < 18 ? S.fF : S.fB;
  Effects.spawn('dtnBigScarab', { x: foot[0], y: foot[1], red: F.dtnRedT > 0 });
  dtnEx(view, 'snap', 0.8);
};
// Galope de Sekhmet: a garra da leoa fecha em quatro riscos enormes
// cada risco é uma lâmina crescente (afina nas pontas), com tinta, ouro, um fio branco no meio e brasas de luz soltando;
// abre rápido e afina enquanto apaga
FXD.dtnClaw = {
  life: 0.28, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, red = !!e.red, pal = dtnPal(red ? 1 : 0), grow = Ease.o(Math.min(1, age / 0.07)), L = 260, th = 11 * (1 - k * 0.75);
    ctx.save();
    ctx.translate(e.x, e.y); ctx.scale(e.f, 1);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.6);
    const blade = (q) => {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const y0 = -96 + i * 44, ctrl = 26 - i * 10, ln = L * grow;
        ctx.moveTo(-ln * 0.5, y0 - 30); ctx.quadraticCurveTo(0, y0 + ctrl - th * q * 2, ln * 0.5, y0 + 30); ctx.quadraticCurveTo(0, y0 + ctrl + th * q * 2, -ln * 0.5, y0 - 30); ctx.closePath();
      }
    };
    ctx.lineJoin = 'round';
    blade(1); ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.fillStyle = pal.ankh; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    blade(0.32); ctx.fillStyle = dtnLitOf(red).hot; ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 4; i++) {
      const y0 = -96 + i * 44, ctrl = 26 - i * 10;
      dtnGlow(ctx, 0, y0 + ctrl * 0.5, 50, red, 0.7 * (1 - k), 'halo');
      for (let j = 0; j < 3; j++) { const u = (j + 0.5) / 3 - 0.5, q = k * 40; dtnGlint(ctx, u * L * grow + q * (j - 1), y0 + u * 60 + ctrl * (1 - 4 * u * u) * 0.5 - q, 14, red, (1 - k) * 0.9, j); }
    }
    ctx.restore();
  },
};
FXP.moves.dtnLionClaw = (F, view) => {
  dtnEx(view, 'snap', 1);
  const S = view.S;
  Effects.spawn('dtnClaw', { x: S.fF[0] + F.face * 30, y: S.fF[1], f: F.face, red: F.dtnRedT > 0 });
};
// Voo de Hórus: abre as asas enormes nas costas
FXP.moves.dtnFalconWings = (F, view) => {
  dtnEx(view, 'flare', 1);
  Effects.spawn('dtnWing', { F, view, life: 0.5, side: -1, L: 200, red: F.dtnRedT > 0 });
  Effects.spawn('dtnWing', { F, view, life: 0.5, side: 1, L: 180, red: F.dtnRedT > 0 });
  Effects.spawn('dtnPlumes', { x: F.x, y: F.y - 120, n: 8, speed: 300, red: F.dtnRedT > 0 });
  Kairos.gust(F.x, 700, 300);
};

// ---------- a balança grande ----------
FXD.dtnScaleBig = {
  life: 1, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, inn = Ease.back(Math.min(1, age / 0.2)), out = clamp((e.life - age) / 0.2, 0, 1), red = !!e.red, pal = dtnPal(red ? 1 : 0), H = (e.H || 400) * inn, top = e.y - H, W = H * 0.46, tilt = e.tiltFn ? e.tiltFn(k) : (e.tilt || 0) * k, x = e.x;
    ctx.globalAlpha = out;
    // a luz da balança: poça no chão, brilho no alto da haste e o fio de luz que sobe por ela
    dtnPool(ctx, x, H * 0.5, red, 0.8);
    dtnGlow(ctx, x, top, H * 0.45, red, 0.5, 'deep');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[H * 0.05, pal.ankhInk], [H * 0.03, pal.metal], [H * 0.008, pal.metalHi]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, e.y); ctx.lineTo(x, top); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = dtnLitOf(red).hot; ctx.lineWidth = H * 0.006; ctx.beginPath(); ctx.moveTo(x, e.y); ctx.lineTo(x, lerp(e.y, top, Math.min(1, k * 3))); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = pal.metal; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = H * 0.012;
    ctx.beginPath(); ctx.moveTo(x - H * 0.2, e.y); ctx.lineTo(x + H * 0.2, e.y); ctx.lineTo(x + H * 0.06, e.y - H * 0.1); ctx.lineTo(x - H * 0.06, e.y - H * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    const c = Math.cos(tilt), s = Math.sin(tilt), L = [x - c * W, top - s * W], R = [x + c * W, top + s * W];
    for (const [w, col] of [[H * 0.036, pal.ankhInk], [H * 0.02, pal.metal]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke(); }
    drawDtnAnkhPal(ctx, x, top - H * 0.08, H * 0.09, 0, pal);
    const pan = (p, kind) => {
      const py = p[1] + H * 0.26, w = H * 0.14;
      ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = H * 0.008;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - w * 0.8, py); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + w * 0.8, py); ctx.stroke();
      ctx.fillStyle = pal.metal; ctx.lineWidth = H * 0.01;
      ctx.beginPath(); ctx.moveTo(p[0] - w, py); ctx.quadraticCurveTo(p[0], py + w * 0.7, p[0] + w, py); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (kind) { const beat = Math.pow(Math.max(0, Math.sin(age * 12)), 6); dtnGlow(ctx, p[0], py - H * 0.05, H * (0.13 + beat * 0.05), true, 0.55 + beat * 0.4, 'halo'); drawDtnHeart(ctx, p[0], py - H * 0.05, H * 0.07, pal, 1 + Math.sin(age * 12) * 0.08); }
      else drawDtnFeather(ctx, p[0], py - H * 0.07, H * 0.08, pal);
    };
    pan(L, 0); pan(R, 1);
  },
};

// ---------- a transformação ----------
// a chamada: o tempo para, ele junta as mãos e as ankhs de ouro correm para o peito
FXP.moves.dtnTurnCall = (F, view) => {
  dtnEx(view, 'flare', 0.5);
  Effects.spawn('dtnCutIn', { view, slot: F.slot, lines: ['PESAGEM', 'DO CORAÇÃO'], red: false, life: 0.36 });
  Effects.spawn('charge', { follow: () => view.S.neck, life: 0.7, r: 240, n: 26, color: '255,205,80' });
  Effects.spawn('dtnGatherGlyphs', { follow: () => view.S.neck, n: 8, r: 260, size: 13, life: 0.7 });
  Kairos.grade('gold', 1.1, 0.9);
  Sound.sfx('dtnChantS', 1); Sound.sfx('dtnGong', 0.6);
};
// a balança se ergue atrás dele e o prato do coração desce
FXP.moves.dtnTurnWeigh = (F, view) => {
  Effects.spawn('dtnScaleBig', { x: F.x - F.face * 150, y: -2, H: 390, red: false, life: 0.72, tiltFn: k => Math.min(1, k * 1.5) * 0.42 * F.face });
  if (view.extra) view.extra.crack = 0.5;
  Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.45, 0.05], [0.6, 0]], dutch: [[0, 0], [0.45, -1.4], [0.6, 0]] });
  Sound.sfx('dtnScaleS', 1);
};
// o instante em que a cor vira
FXP.events.dtnTransform = (e, G) => {
  const F = G.M.fighters[e.slot], v = G.views[e.slot], ex = v.extra, x = F.x, y = F.y - 110;
  if (ex) { ex.redK = 1; ex.flare = 1; ex.snap = 1; ex.crack = 1; ex.swarm.kick(x, y, 900); ex.halo.kick(x, y, 600); }
  Kairos.impactFrame(4, { ink: DTN_INK_RED, paper: DTN_PAPER_RED });
  Kairos.grade('blood', 2.2, 1);
  Kairos.wave(x, y, { amp: 45, r: 800, life: 0.8 });
  Kairos.blur(x, y, 0.9, 0.4); Kairos.chroma(1, 0.5); Kairos.bloom(0.7, 0.8);
  Kairos.light(x, y, [255, 40, 50], 620, 0.9, 1);
  Kairos.shot('final', { dir: F.face });
  Kairos.debris('ankh', x, y, 26, { spread: 360, speed: 1100, size: 18, colors: [DTN_GOLD_HEX, DTN_GOLD2_HEX], life: 1.7, vz: 700 });
  Kairos.debris('shard', x, y - 40, 14, { spread: 360, speed: 900, size: 12, color: DTN_GOLD_HEX, life: 1.2 });
  Kairos.debris('drop', x, y, 12, { spread: 320, speed: 780, size: 8, color: DTN_BLOOD_HEX, life: 1.1 });
  Kairos.gust(x, 1400, 500);
  // o ouro racha em linhas de luz e o carmesim inunda em volta
  Effects.spawn('dtnTurnBurst', { x, y });
  Effects.spawn('dtnRing', { x, y, r0: 20, r1: 520, w: 14, red: true, life: 0.5 });
  Effects.spawn('dtnDrops', { x, y, n: 22, speed: 720, spread: 340, size: 7, life: 0.9 });
  Effects.spawn('dtnStar', { x, y, r: 130, red: true, n: 14, life: 0.26 });
  Effects.spawn('popText', { p: [x, F.y - 262], text: 'LADO VERMELHO', color: '255,90,90', size: 46, life: 1.3 });
  if (e.stacks > 0) Effects.spawn('popText', { p: [x, F.y - 216], text: `${e.ankhs} ANKHS → ${e.stacks} STACKS`, color: '255,226,150', size: 26, life: 1.3 });
  ScreenFX.doFlash(0.5, '255,60,60');
  Camera.shake(18, 0.5);
  Sound.sfx('dtnTurnS', 1);
};
// as ankhs vermelhas caem em volta enquanto a serpente de sangue se forma
FXP.moves.dtnTurnRain = (F, view) => {
  Kairos.debris('ankh', F.x, -640, 12, { dir: 90, spread: 70, speed: 420, size: 14, color: DTN_BLOOD_HEX, life: 1.3, z: 200 });
  dtnEx(view, 'flare', 0.7);
};
// o preço: o vermelho escorre e a cor volta, sem brilho
FXP.events.dtnRedEnd = (e, G) => {
  const F = G.M.fighters[e.slot], v = G.views[e.slot];
  Effects.spawn('popText', { p: [F.x, F.y - 230], text: 'O PREÇO DO SANGUE', color: '220,190,180', size: 26, life: 1.2 });
  Effects.spawn('dtnDrops', { x: F.x, y: F.y - 120, n: 18, dir: 90, spread: 120, speed: 220, size: 6, life: 0.9 });
  Particles.burst(PT.SMOKE, F.x, F.y - 110, 6, { dir: -90, spread: 120, speed: 80, size: 26, life: 0.9, alpha: 0.3, grow: 1.6, drag: 1.4, rgb: [70, 60, 56], w: 50, h: 120 });
  Kairos.debris('ankh', F.x, F.y - 110, 6, { spread: 300, speed: 420, size: 12, color: 0x5a0910, life: 1.2 });
  Kairos.grade('ash', 0.8, 0.5);
  if (v.extra) v.extra.crack = 0.4;
  Sound.sfx('dtnHeartS', 0.8);
};

// ---------- o quadro de apresentação dos dois supremos ----------
FXD.dtnCutIn = {
  life: 0.72, layer: 'screen',
  draw(ctx, e, age) {
    const W = ctx.canvas.width, H = ctx.canvas.height, k = age / e.life, inn = Ease.o(Math.min(1, age / 0.1)), out = clamp((e.life - age) / 0.12, 0, 1), side = e.slot === 1 ? -1 : 1, band = Math.min(H * 0.3, W * 0.42), cy = H * 0.5, h = band * inn * out, slope = H * 0.07;
    const S = e.view && e.view.S, pal = dtnPal(e.red ? 1 : 0);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, cy - h / 2 + slope); ctx.lineTo(W, cy - h / 2 - slope); ctx.lineTo(W, cy + h / 2 - slope); ctx.lineTo(0, cy + h / 2 + slope); ctx.closePath();
    ctx.save(); ctx.clip();
    const g = ctx.createLinearGradient(0, cy - band, 0, cy + band);
    g.addColorStop(0, e.red ? '#190205' : '#1b1203'); g.addColorStop(0.5, e.red ? '#7f0a18' : '#8a5a0a'); g.addColorStop(1, e.red ? '#190205' : '#1b1203');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const run = age * W * 1.1 * side;
    for (let i = 0; i < 14; i++) {
      const x = ((i / 14 * W * 1.4 - run * 0.6) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
      drawDtnAnkh(ctx, x, cy + Math.sin(i * 1.7) * band * 0.34, band * (0.07 + 0.03 * (i % 3)), i * 0.5, e.red ? 'rgba(255,100,100,0.35)' : 'rgba(255,226,140,0.35)', 'rgba(0,0,0,0)');
    }
    if (S) {
      const z = band / (S.R.hr * 3.8), px = (side > 0 ? W * 0.25 : W * 0.75) + k * 26 * side;
      ctx.save();
      ctx.translate(px, cy + band * 0.08); ctx.scale(z, z); ctx.translate(-S.head[0], -S.head[1]);
      const ex = e.view.extra;
      drawDtnHelm(ctx, S, ex, age * 2);
      ctx.restore();
    }
    // o reflexo que atravessa a faixa, como luz passando no ouro
    const sw = clamp((age - 0.04) / 0.4, 0, 1);
    if (sw > 0 && sw < 1) {
      const L = dtnLitOf(!!e.red), xs = lerp(-W * 0.2, W * 1.2, side > 0 ? sw : 1 - sw);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * Math.sin(sw * Math.PI);
      ctx.translate(xs, cy); ctx.rotate(0.32);
      ctx.drawImage(SpriteCache.soft(L.core[0], L.core[1], L.core[2]), -band * 0.32, -band * 1.1, band * 0.64, band * 2.2);
      ctx.restore();
    }
    ctx.restore();
    ctx.lineWidth = Math.max(2, H * 0.006); ctx.strokeStyle = pal.ankhHi;
    ctx.beginPath(); ctx.moveTo(0, cy - h / 2 + slope); ctx.lineTo(W, cy - h / 2 - slope); ctx.moveTo(0, cy + h / 2 + slope); ctx.lineTo(W, cy + h / 2 - slope); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${dtnLitOf(!!e.red).halo},0.45)`; ctx.lineWidth = Math.max(6, H * 0.016); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    const fs = Math.round(band * 0.23), tx = (side > 0 ? W * 0.46 : W * 0.54) - side * (1 - inn) * 200 + side * k * 26, L = e.lines, single = L.length === 1;
    ctx.globalAlpha = inn * out;
    ctx.textAlign = side > 0 ? 'left' : 'right'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${fs}px Impact, "Arial Black", "Helvetica Neue", sans-serif`;
    ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.18;
    L.forEach((txt, i) => {
      const y = single ? cy : cy + (i ? fs * 0.56 : -fs * 0.56);
      ctx.strokeStyle = '#120802'; ctx.strokeText(txt, tx, y);
      ctx.fillStyle = i ? pal.ankhHi : pal.ankh; ctx.fillText(txt, tx, y);
    });
    ctx.restore();
  },
};
