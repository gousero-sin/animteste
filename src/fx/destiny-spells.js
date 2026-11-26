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
PROJ.dtnAnkhShot.draw = (ctx, P) => {
  const pal = dtnPal(P.red ? 1 : 0), spin = P.t * 0.24 * (P.face || 1), s = 44 + Math.sin(P.t * 0.6) * 2;
  ctx.save();
  // o rastro: três ankhs menores e a poeira de ouro ou sangue
  for (let i = 3; i >= 1; i--) {
    ctx.globalAlpha = 0.34 - i * 0.08;
    drawDtnAnkhPal(ctx, P.x - P.vx * DT * i * 3.2, P.y - P.vy * DT * i * 3.2, s * (1 - i * 0.14), spin - i * 0.5 * (P.face || 1), pal);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(P.x, P.y, s * 0.2, P.x, P.y, s * 1.7);
  g.addColorStop(0, `rgba(${pal.rgb},0.5)`); g.addColorStop(1, `rgba(${pal.rgb},0)`);
  ctx.fillStyle = g; circle(ctx, P.x, P.y, s * 1.7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  drawDtnAnkhPal(ctx, P.x, P.y, s, spin, pal);
  ctx.restore();
  if (P.t % 3 === 0) { if (P.red) Particles.burst(PT.BLOOD, P.x, P.y, 2, { dir: 90, spread: 90, speed: 80, size: 5, life: 0.5, grav: 1200, rgb: [200, 18, 40] }); else Particles.burst(PT.SPARK, P.x, P.y, 2, { spread: 360, speed: 90, size: 2.4, life: 0.4, drag: 2, rgb: [255, 214, 110] }); }
};
// o aviso no chão: anel com os sinais girando e a areia que já sobe
PROJ.dtnColumn.draw = (ctx, P) => {
  const W = DTN_COL_WARN;
  if (P.t > W) return;
  const pal = dtnPal(P.red ? 1 : 0), k = P.t / W, r = DTN_COL_R * lerp(1.8, 1.1, k), rr = rng(P.id * 13);
  ctx.save();
  ctx.translate(P.x, -2); ctx.scale(1, 0.24);
  ctx.globalAlpha = Math.min(1, P.t / 6);
  for (const [w, c] of [[9, pal.ankhInk], [4.4, pal.ankh], [1.4, pal.ankhHi]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + P.t * 0.09; dtnGlyph(ctx, i, Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 11, pal.ankh); }
  ctx.restore();
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const u = (P.t * 0.03 + rr()) % 1, x = P.x + (rr() - 0.5) * r * 1.6, y = -4 - u * 130;
    ctx.globalAlpha = Math.min(1, (1 - u) * 2) * k;
    ctx.fillStyle = P.red ? '#8a1320' : '#c99a4a'; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, 2 + rr() * 3, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
};
PROJ.dtnDisc.draw = (ctx, P, x, y, G, env) => {
  const pal = dtnPal(P.red ? 1 : 0);
  drawDtnSunDisc(ctx, P.x, P.y, 42, env.time + P.t * 0.05, pal);
};
function drawDtnScarab(ctx, x, y, s, a, pal, wing) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = pal.stripeHi; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1, s * 0.14);
  if (wing > 0) {
    ctx.fillStyle = pal.metalHi;
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-s * 0.2, q * s * 0.9 * wing, s * 0.9, s * 0.42 * wing, q * 0.3, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = pal.stripeHi;
  }
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.66, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.metal; ctx.beginPath(); ctx.arc(s * 0.82, 0, s * 0.34, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s * 0.5, 0); ctx.stroke();
  ctx.lineWidth = Math.max(1, s * 0.1);
  for (const q of [-1, 1]) for (const u of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(u * s, q * s * 0.6); ctx.lineTo(u * s - s * 0.2, q * s * 1.05); ctx.stroke(); }
  ctx.restore();
}
PROJ.dtnScarabs.draw = (ctx, P) => {
  const pal = dtnPal(P.red ? 1 : 0), rr = rng(P.id * 3), f = P.face || 1;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(P.x, -2, 76, 7, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 16; i++) {
    const ox = (rr() - 0.5) * 110, oy = -rr() * 28, ph = rr() * TAU, x = P.x + ox + Math.sin(P.t * 0.4 + ph) * 7, y = oy - Math.abs(Math.sin(P.t * 0.5 + ph)) * 13 - 3;
    drawDtnScarab(ctx, x, y, 6.6 + rr() * 2.2, f > 0 ? Math.sin(P.t * 0.3 + ph) * 0.3 : Math.PI + Math.sin(P.t * 0.3 + ph) * 0.3, pal, i % 3 === 0 ? 0.6 : 0);
  }
  ctx.restore();
};
PROJ.dtnSandWave.draw = (ctx, P) => {
  const r = P.r || 40, pal = dtnPal(P.red ? 1 : 0), a = Math.min(1, (18 - P.t) / 6);
  ctx.save();
  ctx.globalAlpha = a;
  for (const s of [-1, 1]) {
    const x = P.x + s * r, h = 66 * (1 - P.t / 24);
    ctx.fillStyle = pal.ankhInk;
    ctx.beginPath(); ctx.moveTo(x - s * 54, -1); ctx.quadraticCurveTo(x - s * 10, -h * 1.2, x + s * 18, -h * 0.5); ctx.quadraticCurveTo(x + s * 26, -h * 0.1, x + s * 34, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.red ? '#7f0f1c' : '#d9ad5e';
    ctx.beginPath(); ctx.moveTo(x - s * 46, -1); ctx.quadraticCurveTo(x - s * 8, -h, x + s * 14, -h * 0.42); ctx.quadraticCurveTo(x + s * 20, -h * 0.1, x + s * 26, -1); ctx.closePath(); ctx.fill();
    drawDtnAnkhPal(ctx, x - s * 10, -h * 0.46, 11, s * 0.5, pal);
  }
  ctx.restore();
};
FXD.dtnSandBand = {
  life: 0.3, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, r = 50 + k * 260;
    ctx.translate(e.x, -3); ctx.scale(1, 0.14);
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = e.red ? 'rgba(120,16,28,0.8)' : 'rgba(217,176,100,0.8)';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  },
};

// ---------- a coluna ----------
// sobe de uma vez, opaca, com os sinais gravados, racha e se desfaz em blocos
FXD.dtnColumnFx = {
  life: (DTN_COL_ACTIVE + DTN_COL_TAIL) / 60, layer: 'back',
  draw(ctx, e, age) {
    const af = age * 60, up = Ease.o(Math.min(1, af / 5)), end = clamp((af - DTN_COL_ACTIVE) / DTN_COL_TAIL, 0, 1), pal = dtnPal(e.red ? 1 : 0), H = 400 * up, R = DTN_COL_R * (1 - end * end), x = e.x, y0 = -2;
    if (R < 2) return;
    const g = ctx.createLinearGradient(x - R, 0, x + R, 0);
    g.addColorStop(0, pal.metalLo); g.addColorStop(0.3, pal.metal); g.addColorStop(0.55, pal.metalHi); g.addColorStop(1, pal.metalLo);
    ctx.fillStyle = g; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 3;
    const W = R * 0.92, w1 = R * 0.76;
    ctx.beginPath(); ctx.moveTo(x - W, y0); ctx.lineTo(x - w1, y0 - H); ctx.lineTo(x + w1, y0 - H); ctx.lineTo(x + W, y0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // o capitel, as faixas e os sinais
    ctx.fillStyle = pal.stripe;
    for (const u of [0.08, 0.92]) { const yy = y0 - H * u, w = lerp(W, w1, u); ctx.fillRect(x - w, yy - 5, w * 2, 10); }
    ctx.save();
    ctx.beginPath(); ctx.rect(x - W, y0 - H, W * 2, H); ctx.clip();
    const rr = rng(e.seed);
    for (let i = 0; i < 9; i++) dtnGlyph(ctx, (rr() * 7) | 0, x + (i % 2 ? 14 : -14) * (R / DTN_COL_R), y0 - 34 - i * 41, 12 * (R / DTN_COL_R), pal.ankhInk);
    drawDtnAnkh(ctx, x, y0 - H * 0.86, 22 * (R / DTN_COL_R), 0, pal.ankhHi, pal.ankhInk);
    ctx.restore();
    if (af < 7) {
      ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(x, y0 - H, 0, x, y0 - H, 150);
      gl.addColorStop(0, `rgba(${pal.rgb},0.8)`); gl.addColorStop(1, `rgba(${pal.rgb},0)`);
      ctx.fillStyle = gl; circle(ctx, x, y0 - H, 150); ctx.fill();
    }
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
    const out = e.goneAt === undefined ? 1 : clamp(1 - (age - e.goneAt) / 0.16, 0, 1), pal = dtnPal(e.red ? 1 : 0), inn = Ease.back(Math.min(1, age / 0.14));
    ctx.globalAlpha = out;
    for (let r = 0; r < 3; r++) {
      const y = lerp(S.hip[1] + 30, S.head[1] + 4, r / 2), R = 42 * inn - r * 3;
      ctx.save();
      ctx.translate(S.hip[0], y); ctx.scale(1, 0.26);
      for (const [w, c] of [[8, pal.ankhInk], [4, pal.ankh]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, R, 0.1, Math.PI - 0.1); ctx.stroke(); }
      for (let i = 0; i < 4; i++) { const a = 0.4 + i * 0.75 + Math.sin(age * 2 + r) * 0.1; dtnGlyph(ctx, i + r, Math.cos(a) * R, Math.sin(a) * R, 7, pal.ankhInk); }
      ctx.restore();
    }
  },
};
FXP.events.dtnPinStart = (e, G) => {
  Effects.spawn('dtnPinFx', { O: G.M.fighters[e.slot], view: G.views[e.slot], red: e.red });
  Sound.sfx('dtnScaleS', 0.5);
};

// ---------- a areia ----------
// o corpo corre como um rio de areia entre os dois pontos, em arco; desfaz de um lado e se junta do outro
FXD.dtnSandRiver = {
  life: 0.36, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = 46, pal = dtnPal(e.red ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const delay = rr() * 0.42, sp = 1.4 + rr() * 0.9, u = clamp((k - delay) * sp / (1 - delay * 0.5), 0, 1), off = (rr() - 0.5) * 170, size = 3 + rr() * 5;
      if (u <= 0) continue;
      const v = Ease.io(u), x = lerp(e.x0, e.x1, v), y = e.y - 96 + off * (0.3 + 0.7 * Math.sin(v * Math.PI)) - Math.sin(v * Math.PI) * 44;
      ctx.globalAlpha = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4 + 0.15);
      ctx.fillStyle = e.red ? '#b3172a' : (i % 3 ? '#dcb063' : '#ffd96e'); ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, size, 0, TAU); ctx.fill(); ctx.stroke();
      if (i % 9 === 0) drawDtnAnkhPal(ctx, x, y, 8 + rr() * 4, u * 6, pal);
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
FXD.dtnRays = {
  life: 0.26, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, pal = dtnPal(e.red ? 1 : 0), R = e.r * Ease.o(k), rr = rng(e.seed);
    ctx.translate(e.x, e.y);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
    for (const [q, col] of [[1.12, pal.ankhInk], [1, pal.ankh], [0.6, pal.ankhHi]]) {
      ctx.fillStyle = col;
      const r2 = rng(e.seed);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + r2() * 0.12, L = R * (0.7 + r2() * 0.7) * q, w = 0.09;
        ctx.beginPath(); ctx.moveTo(Math.cos(a - w) * R * 0.2, Math.sin(a - w) * R * 0.2); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(Math.cos(a + w) * R * 0.2, Math.sin(a + w) * R * 0.2); ctx.closePath(); ctx.fill();
      }
    }
    void rr;
  },
};
// o olho sagrado, opaco e com a gota e a voluta: abre, encara e fecha
function drawDtnEye(ctx, x, y, r, open, pal) {
  ctx.save();
  ctx.translate(x, y);
  const h = r * 0.56 * open;
  const lid = (R, H) => { ctx.beginPath(); ctx.moveTo(-R, 0); ctx.quadraticCurveTo(0, -H * 2, R, 0); ctx.quadraticCurveTo(0, H * 1.5, -R, 0); ctx.closePath(); };
  ctx.fillStyle = pal.ankhInk; lid(r * 1.16, h + r * 0.1); ctx.fill();
  ctx.fillStyle = pal.kilt; lid(r, h); ctx.fill();
  if (open > 0.2) {
    ctx.fillStyle = pal.ankh; ctx.beginPath(); ctx.arc(0, -h * 0.1, r * 0.38 * open, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.ankhInk; ctx.beginPath(); ctx.arc(0, -h * 0.1, r * 0.2 * open, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.ankhHi; ctx.beginPath(); ctx.arc(-r * 0.08, -h * 0.3, r * 0.07, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(r * 1.08, 0); ctx.lineTo(r * 1.5, -r * 0.1);
  ctx.moveTo(-r * 0.1, h * 1.1 + r * 0.04); ctx.lineTo(-r * 0.2, r * 0.92);
  ctx.moveTo(r * 0.24, h * 1.1); ctx.quadraticCurveTo(r * 0.5, r * 0.96, r * 0.86, r * 0.72); ctx.quadraticCurveTo(r * 1.02, r * 0.5, r * 0.76, r * 0.5);
  ctx.moveTo(-r, -h * 1.5 - r * 0.2); ctx.quadraticCurveTo(0, -h * 2.6 - r * 0.2, r * 1.2, -h * 1.1 - r * 0.1);
  ctx.stroke();
  ctx.restore();
}
FXD.dtnEyeFlash = {
  life: 0.34, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, open = k < 0.2 ? k / 0.2 : k > 0.75 ? (1 - k) / 0.25 : 1, pal = dtnPal(e.red ? 1 : 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 2);
    g.addColorStop(0, `rgba(${pal.rgb},${0.5 * open})`); g.addColorStop(1, `rgba(${pal.rgb},0)`);
    ctx.fillStyle = g; circle(ctx, e.x, e.y, e.r * 2); ctx.fill();
    ctx.restore();
    drawDtnEye(ctx, e.x, e.y, e.r, open, pal);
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
    drawDtnEye(ctx, S.head[0], S.head[1] - S.R.hr * 1.8 + Math.sin(t * 2.4) * 2, r, blink, pal);
  },
};
// a asa de falcão, grande, opaca, presa no braço: abre, bate e fecha
function drawDtnWing(ctx, x, y, L, side, a, open, pal) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a); ctx.scale(side, 1);
  ctx.lineJoin = 'round';
  for (let row = 2; row >= 0; row--) {
    const n = 8 - row, len = L * (1 - row * 0.2), base = 0.2 + row * 0.08;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), q = lerp(-0.2, 1.25, u) * open, f = len * (0.62 + 0.38 * Math.sin(u * Math.PI * 0.86 + 0.24));
      ctx.save();
      ctx.rotate(-q);
      ctx.fillStyle = row === 0 ? pal.metalHi : row === 1 ? pal.metal : pal.metalLo; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(L * base * 0.2, -L * 0.04); ctx.quadraticCurveTo(f * 0.7, -L * 0.1, f, 0); ctx.quadraticCurveTo(f * 0.7, L * 0.08, L * base * 0.2, L * 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}
FXD.dtnWing = {
  life: 0.36, layer: 'front',
  draw(ctx, e, age) {
    const S = e.view.S, k = age / e.life, pal = dtnPal(e.red ? 1 : 0), open = Ease.o(Math.min(1, k * 2.4)) * (k > 0.8 ? (1 - k) * 5 : 1), f = Math.sign(S.face) || 1, sh = S.sh;
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    const side = e.side * f, up = e.up ? -0.6 : 0;
    drawDtnWing(ctx, sh[0], sh[1], e.L || 170, side, side * (up - k * 0.4), open, pal);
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
    const inn = Ease.o(clamp(age / 1, 0, 1)), out = e.endAge === undefined ? 1 : clamp(1 - (age - e.endAge) / 0.3, 0, 1);
    ctx.globalAlpha = inn * out;
    drawDtnSunDisc(ctx, e.x - e.F.face * 40, e.y - inn * 60, 86, env.time, dtnPal(e.red ? 1 : 0));
  },
};

// ---------- peças únicas dos combos fluidos ----------
// Oferenda: cada toque crava uma ankh em volta do oponente; a terceira fecha o triângulo
FXD.dtnStakes = {
  life: 0.9, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, pal = dtnPal(e.red ? 1 : 0), k = age / e.life, inn = Ease.back(Math.min(1, age / 0.1)), R = 76 * (1 - Ease.i(Math.max(0, (k - 0.7) / 0.3)) * 0.4), a = e.i / 3 * TAU - 1.57, x = O.x + Math.cos(a) * R, y = O.y - 96 + Math.sin(a) * R, rot = a + Math.PI / 2 + Math.PI;
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    drawDtnAnkhPal(ctx, x, y, 30 * inn, rot, pal);
  },
};
FXP.moves.dtnOffer = (F, view) => {
  const O = G.M.fighters[1 - F.slot], i = F.mf < 8 ? 0 : F.mf < 16 ? 1 : 2;
  Effects.spawn('dtnStakes', { O, i, red: F.dtnRedT > 0 });
  dtnEx(view, 'snap', 0.3);
  if (i === 2) Effects.spawn('dtnRing', { x: O.x, y: O.y - 96, r0: 76, r1: 30, w: 6, red: F.dtnRedT > 0, life: 0.2 });
};
// Sepultamento: a areia sobe em volta dele, e a tampa do sarcófago desce em cima
FXD.dtnSandPit = {
  life: 0.45, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, k = age / e.life, a = Math.min(1, (1 - k) * 3), rr = rng(e.seed), x = O.x;
    ctx.globalAlpha = a;
    for (let i = 0; i < 12; i++) {
      const dx = (rr() - 0.5) * 120, h = (70 + rr() * 110) * Ease.o(Math.min(1, age / 0.1)), w = 16 + rr() * 16;
      ctx.fillStyle = e.red ? '#3a070c' : '#7d5a26'; ctx.beginPath(); ctx.moveTo(x + dx - w, -1); ctx.quadraticCurveTo(x + dx, -h, x + dx + w, -1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.red ? '#961424' : '#d9ad5e'; ctx.beginPath(); ctx.moveTo(x + dx - w * 0.74, -1); ctx.quadraticCurveTo(x + dx, -h * 0.86, x + dx + w * 0.74, -1); ctx.closePath(); ctx.fill();
    }
  },
};
FXP.moves.dtnTombSand = (F) => {
  const O = G.M.fighters[1 - F.slot];
  Effects.spawn('dtnSandPit', { O, red: F.dtnRedT > 0 });
  dtnSand(O.x, -6, 12, -90, 420, 150, F.dtnRedT > 0);
};
FXD.dtnLid = {
  life: 0.55, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, pal = dtnPal(e.red ? 1 : 0), fall = 8 / 60, k = clamp(age / fall, 0, 1), W = 58, H = 186, x = O.x, y = lerp(-420, O.y - 96 < -100 ? O.y - 96 : -100, Ease.i2(k)), tilt = (1 - k) * 0.5, out = clamp((e.life - age) / 0.14, 0, 1);
    ctx.save();
    ctx.globalAlpha = out;
    ctx.translate(x, y); ctx.rotate(tilt);
    const body = (q) => { ctx.beginPath(); ctx.moveTo(-W * 0.5 * q, -H * 0.5 * q); ctx.quadraticCurveTo(0, -H * 0.62 * q, W * 0.5 * q, -H * 0.5 * q); ctx.lineTo(W * 0.72 * q, -H * 0.2 * q); ctx.lineTo(W * 0.46 * q, H * 0.5 * q); ctx.lineTo(-W * 0.46 * q, H * 0.5 * q); ctx.lineTo(-W * 0.72 * q, -H * 0.2 * q); ctx.closePath(); };
    ctx.fillStyle = pal.ankhInk; body(1.06); ctx.fill();
    ctx.fillStyle = pal.metal; body(1); ctx.fill();
    ctx.fillStyle = pal.stripe;
    for (const u of [-0.08, 0.1, 0.28]) ctx.fillRect(-W * 0.42, H * u, W * 0.84, 8);
    drawDtnAnkh(ctx, 0, -H * 0.2, 32, 0, pal.stripe, pal.ankhInk);
    ctx.strokeStyle = pal.metalHi; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-W * 0.3, -H * 0.42); ctx.lineTo(-W * 0.38, H * 0.44); ctx.stroke();
    ctx.restore();
  },
};
FXP.moves.dtnTombLid = (F) => { Effects.spawn('dtnLid', { O: G.M.fighters[1 - F.slot], red: F.dtnRedT > 0 }); };
// Barca de Rá: a barca solar sob o oponente, subindo com ele
FXD.dtnBarkFx = {
  life: 0.9, layer: 'front',
  draw(ctx, e, age) {
    const O = e.O, pal = dtnPal(e.red ? 1 : 0), k = age / e.life, inn = Ease.back(Math.min(1, age / 0.14)), x = O.x, y = Math.min(-20, O.y + 8), s = 1.3 * inn;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = pal.metal; ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-96, -40); ctx.quadraticCurveTo(-72, 18, 0, 18); ctx.quadraticCurveTo(72, 18, 96, -40); ctx.quadraticCurveTo(68, -8, 0, -6); ctx.quadraticCurveTo(-68, -8, -96, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = pal.stripe; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-74, -4); ctx.quadraticCurveTo(0, 22, 74, -4); ctx.stroke();
    for (const q of [-1, 1]) drawDtnAnkhPal(ctx, q * 100, -52, 14, q * 0.3, pal);
    ctx.restore();
  },
};
FXP.moves.dtnBark = (F) => { Effects.spawn('dtnBarkFx', { O: G.M.fighters[1 - F.slot], red: F.dtnRedT > 0 }); };
// Dança do Escaravelho: um escaravelho grande abre as asas a cada chute
FXD.dtnBigScarab = {
  life: 0.34, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, pal = dtnPal(e.red ? 1 : 0), inn = Ease.back(Math.min(1, age / 0.08));
    ctx.globalAlpha = Math.min(1, (1 - k) * 3);
    drawDtnScarab(ctx, e.x, e.y - k * 40, 24 * inn, -1.57, pal, Math.sin(Math.min(1, k * 2.4) * Math.PI * 0.9) + 0.3);
  },
};
FXP.moves.dtnScarabWings = (F, view) => {
  const S = view.S, foot = F.mf < 18 ? S.fF : S.fB;
  Effects.spawn('dtnBigScarab', { x: foot[0], y: foot[1], red: F.dtnRedT > 0 });
  dtnEx(view, 'snap', 0.8);
};
// Galope de Sekhmet: a garra da leoa fecha em quatro riscos enormes
FXD.dtnClaw = {
  life: 0.28, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, pal = dtnPal(e.red ? 1 : 0), grow = Ease.o(Math.min(1, age / 0.07)), L = 260;
    ctx.save();
    ctx.translate(e.x, e.y); ctx.scale(e.f, 1);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.6);
    for (let i = 0; i < 4; i++) {
      const y0 = -96 + i * 44, ctrl = 26 - i * 10, ln = L * grow;
      for (const [w, c] of [[17, pal.ankhInk], [10, pal.ankh], [3, pal.ankhHi]]) {
        ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-ln * 0.5, y0 - 30); ctx.quadraticCurveTo(0, y0 + ctrl, ln * 0.5, y0 + 30); ctx.stroke();
      }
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
    const k = age / e.life, inn = Ease.back(Math.min(1, age / 0.2)), out = clamp((e.life - age) / 0.2, 0, 1), pal = dtnPal(e.red ? 1 : 0), H = (e.H || 400) * inn, top = e.y - H, W = H * 0.46, tilt = e.tiltFn ? e.tiltFn(k) : (e.tilt || 0) * k, x = e.x;
    ctx.globalAlpha = out;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[H * 0.05, pal.ankhInk], [H * 0.03, pal.metal], [H * 0.008, pal.metalHi]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, e.y); ctx.lineTo(x, top); ctx.stroke(); }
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
      if (kind) drawDtnHeart(ctx, p[0], py - H * 0.05, H * 0.07, pal, 1 + Math.sin(age * 12) * 0.08);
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
  Effects.spawn('charge', { follow: () => view.S.neck, life: 0.7, r: 240, n: 34, color: '255,205,80' });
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
  Effects.spawn('dtnRing', { x, y, r0: 20, r1: 520, w: 16, red: true, life: 0.5 });
  Effects.spawn('dtnDrops', { x, y, n: 26, speed: 720, spread: 340, size: 7, life: 0.9 });
  Effects.spawn('dtnStar', { x, y, r: 150, red: true, n: 16, life: 0.26 });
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
    ctx.restore();
    ctx.lineWidth = Math.max(2, H * 0.006); ctx.strokeStyle = pal.ankhHi;
    ctx.beginPath(); ctx.moveTo(0, cy - h / 2 + slope); ctx.lineTo(W, cy - h / 2 - slope); ctx.moveTo(0, cy + h / 2 + slope); ctx.lineTo(W, cy + h / 2 - slope); ctx.stroke();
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
