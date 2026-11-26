// Obra-Prima: o supremo do Mestre do Traço. A tela vira papel de arroz, o oponente vira um esboço a nanquim preso na folha. O mestre
// pinta em poucos traços largos: o corpo do dragão, a barriga, a cabeça, garras e bigodes. Silêncio. O olho. O dragão descola do
// papel, atravessa o desenho do oponente várias vezes, e o carimbo vermelho imenso desce e fecha a obra. Tudo apresentação; o roteiro
// e o dano ficam em CINE.trcObra (moves/ink-special.js).
'use strict';

const TRC_DRAGON_W = 74;           // largura do corpo
const TRC_LIVE_HIST = 34;          // quadros de caminho que viram corpo vivo
const TRC_PASS_A = 540, TRC_PASS_B = 250;
const TRC_PAINT_K = 0.8;           // a pintura inteira cabe no enquadramento

// ---------- o papel ----------
FXD.trcXPaperBg = {
  layer: 'back', life: 12,
  step(e) {
    if (!e.sheet) {
      // folha pré-desenhada: fibras e manchas de arroz. Fica pronta uma vez, depois é só um drawImage
      const c = document.createElement('canvas');
      c.width = 960; c.height = 540;
      const g = c.getContext('2d');
      g.fillStyle = '#ece5d2'; g.fillRect(0, 0, c.width, c.height);
      const rr = rng(77);
      for (let i = 0; i < 240; i++) {
        g.strokeStyle = `rgba(${90 + rr() * 60},${80 + rr() * 50},${60 + rr() * 40},${0.05 + rr() * 0.09})`;
        g.lineWidth = 0.6 + rr() * 1.4;
        const x = rr() * c.width, y = rr() * c.height, a = rr() * TAU, L = 20 + rr() * 90;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + (rr() - 0.5) * 20, y + Math.sin(a) * L * 0.5 + (rr() - 0.5) * 20, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      }
      for (let i = 0; i < 26; i++) {
        g.fillStyle = `rgba(150,136,106,${0.03 + rr() * 0.05})`;
        g.beginPath(); g.ellipse(rr() * c.width, rr() * c.height, 30 + rr() * 90, 18 + rr() * 50, rr() * 3, 0, TAU); g.fill();
      }
      // vinheta: a borda do papel envelhece
      const v = g.createRadialGradient(c.width / 2, c.height / 2, c.height * 0.4, c.width / 2, c.height / 2, c.width * 0.62);
      v.addColorStop(0, 'rgba(90,70,40,0)'); v.addColorStop(1, 'rgba(90,70,40,0.22)');
      g.fillStyle = v; g.fillRect(0, 0, c.width, c.height);
      e.sheet = c;
    }
  },
  draw(ctx, e, age, env) {
    const c = env.M.cine, f = c && c.id === 'trcObra' ? c.f : TRC_X_LEN;
    if (!c || c.id !== 'trcObra') { e.life = Math.min(e.life, age + 0.05); return; }
    const V = env.V, cam = env.cam;
    // o papel entra como uma pincelada: uma faixa que varre a tela da esquerda para a direita
    const wipe = clamp(f / 16, 0, 1), out = f > TRC_X_LEN - 34 ? clamp((TRC_X_LEN - f) / 26, 0, 1) : 1;
    if (!e.sheet) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = out;
    ctx.beginPath(); ctx.rect(V.x, V.y, V.w * Ease.io(wipe), V.h); ctx.clip();
    ctx.drawImage(e.sheet, V.x, V.y, V.w, V.h);
    ctx.restore();
    // a linha do chão, uma aguada
    ctx.save();
    ctx.globalAlpha = out * wipe;
    const x0 = cam.x - V.w / cam.s, x1 = cam.x + V.w / cam.s;
    ctx.fillStyle = 'rgba(70,64,54,0.14)'; ctx.fillRect(x0, 0, x1 - x0, 44);
    ctx.fillStyle = 'rgba(70,64,54,0.5)'; ctx.fillRect(x0, -1, x1 - x0, 2.5);
    ctx.restore();
  },
};

// ---------- o dragão pintado ----------
// o caminho do corpo na folha, em coordenadas relativas ao centro (cx): da cauda ao pescoço
function trcDragonSpine(cx, f) {
  const P = (x, y) => [cx + f * x * TRC_PAINT_K, y * TRC_PAINT_K];
  return catmullPts([P(-610, -60), P(-520, -220), P(-350, -330), P(-190, -150), P(-40, -70), P(120, -210), P(190, -390), P(340, -470), P(470, -420)], 6);
}
function trcDragonBelly(cx, f) {
  const P = (x, y) => [cx + f * x * TRC_PAINT_K, y * TRC_PAINT_K];
  return catmullPts([P(-470, -130), P(-350, -250), P(-210, -90), P(-40, -20), P(170, -160), P(240, -340), P(350, -410)], 6);
}
const TRC_HEAD_AT = (cx, f) => [cx + f * 480 * TRC_PAINT_K, -410 * TRC_PAINT_K];
// cabeça de dragão a pincel: focinho, queixo, chifres, juba. a = progresso (0..1), o = abertura da boca
function trcDragonHead(ctx, x, y, s, flip, ang, k, jaw, eye, seed) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s * flip);
  const B = (pts, w, o = {}) => trcBrush(ctx, pts, Object.assign({ w, col: TRC_INK, dry: 0.26, seed: seed + w, start: 0.9, end: 0.2, peak: 0.1, strips: 5, step: 7 }, o));
  const q = i => clamp(k * 6 - i, 0, 1);
  // juba: mechas para trás
  for (let i = 0; i < 6; i++) if (q(0) > 0) B(catmullPts([[-20, -30 + i * 14], [-70 - i * 6, -50 + i * 18], [-122 - (i % 2) * 18, -26 + i * 16]], 3), 18, { upto: q(0), seed: seed + i, dry: 0.45 });
  // focinho (a parte de cima), um traço só e gordo
  if (q(1) > 0) B(catmullPts([[-34, -32], [20, -48], [86, -30], [112, -6], [84, 6]], 4), 26, { upto: q(1), start: 1, end: 0.5 });
  // queixo, abre com a boca
  if (q(2) > 0) B(catmullPts([[-26, 24], [28, 22 + jaw * 28], [74, 18 + jaw * 40]], 3), 19, { upto: q(2), start: 1, end: 0.3 });
  // dentes em cor de papel
  if (q(2) >= 1) {
    ctx.fillStyle = TRC_PAPER;
    for (let i = 0; i < 5; i++) { const px = 8 + i * 17; poly(ctx, [[px, -4 + i * 1.6], [px + 5, 14 + jaw * 6], [px + 10, -4 + i * 1.6]]); ctx.closePath(); ctx.fill(); }
  }
  // chifres, dois gestos para trás e para cima
  if (q(3) > 0) { B(catmullPts([[-6, -44], [-52, -96], [-120, -118]], 3), 17, { upto: q(3) }); B(catmullPts([[18, -48], [-14, -112], [-76, -160]], 3), 15, { upto: q(3), seed: seed + 9 }); }
  // bigodes
  if (q(4) > 0) {
    B(catmullPts([[80, -14], [130, -56], [186, -40]], 3), 7, { upto: q(4), dry: 0.2, seed: seed + 11 });
    B(catmullPts([[86, 2], [146, 22], [198, 2]], 3), 6, { upto: q(4), dry: 0.2, seed: seed + 12 });
  }
  // o olho: órbita vazia até o ponto final. É o último gesto e é por isso que ele vive
  ctx.strokeStyle = TRC_INK; ctx.lineWidth = 4;
  if (q(3) >= 1) { ctx.beginPath(); ctx.ellipse(20, -24, 14, 10, -0.2, 0, TAU); ctx.fillStyle = TRC_PAPER; ctx.fill(); ctx.stroke(); }
  if (eye > 0) {
    ctx.fillStyle = TRC_RED; circle(ctx, 22, -24, 9 * eye); ctx.fill();
    ctx.fillStyle = TRC_INK; circle(ctx, 24, -24, 5.5 * eye); ctx.fill();
  }
  ctx.restore();
}
class TrcDragon {
  constructor(cx, f, vx) { this.cx = cx; this.f = f; this.vx = vx; this.hist = []; this.t = 0; this.eye = 0; this.alive = false; this.fade = 1; this.parts = {}; this.head = TRC_HEAD_AT(cx, f); this.ang = 0; this.ghost = 1; }
  // posição da cabeça viva: cruza a vítima no quadro de cada passada
  livePos(c) {
    const passes = TRC_X_PASSES.map(p => p[0]);
    const y0 = -150, A = TRC_PASS_A, B = TRC_PASS_B;
    if (c < passes[0]) {
      const k = clamp((c - TRC_X_ALIVE) / (passes[0] - TRC_X_ALIVE), 0, 1), e = Ease.io(k);
      const H = TRC_HEAD_AT(this.cx, this.f);
      return [lerp(H[0], this.vx, e) + Math.sin(k * Math.PI) * 180 * this.f, lerp(H[1], y0, e) - Math.sin(k * Math.PI) * 140];
    }
    let i = 0;
    while (i < passes.length - 1 && c >= passes[i + 1]) i++;
    const c0 = passes[i], c1 = i < passes.length - 1 ? passes[i + 1] : c0 + 22, u = clamp((c - c0) / (c1 - c0), 0, 1);
    const ph = (i + u) * Math.PI, dir = -this.f;
    // cos(ph + 90°) cruza zero nas passadas: x = vítima quando u = 0
    const x = this.vx + dir * Math.sin(ph) * A, y = y0 + Math.sin(ph * 2 + 0.6) * B * 0.8 - Math.abs(Math.sin(ph)) * B * 0.7;
    return [x, y];
  }
  step(M) {
    const c = M.cine;
    if (!c || c.id !== 'trcObra') { this.fade = Math.max(0, this.fade - 0.08); return; }
    const f = c.f;
    this.t = f;
    this.eye = f >= TRC_X_EYE ? Math.min(1, this.eye + 0.34) : 0;
    this.alive = f >= TRC_X_ALIVE;
    this.ghost = f >= TRC_X_ALIVE ? Math.max(0.16, this.ghost - 0.03) : 1;
    if (f >= TRC_X_ALIVE) {
      const p = f >= TRC_X_SEAL + 2 ? [this.head[0] + (this.head[0] - this.prev[0]) * 1.1, this.head[1] - 22] : this.livePos(f);
      this.prev = this.head;
      this.head = p;
      const H = this.hist;
      H.unshift(p.slice());
      if (H.length > TRC_LIVE_HIST) H.pop();
      this.ang = Math.atan2(p[1] - this.prev[1], p[0] - this.prev[0]);
      if (f > TRC_X_SEAL + 20) this.fade = Math.max(0, this.fade - 0.05);
    } else {
      this.prev = this.head;
      this.hist = [];
    }
  }
  drawPainted(ctx, M) {
    const c = M.cine, f = c ? c.f : 999, cx = this.cx, d = this.f;
    const k = st => clamp((f - st[0]) / st[1], 0, 1);
    ctx.save();
    ctx.globalAlpha = this.ghost;
    // 1º: o corpo inteiro numa pincelada, gordo no meio e seco no fim
    const K1 = k([TRC_X_S1, 40]);
    if (K1 > 0) trcBrush(ctx, trcDragonSpine(cx, d), { w: TRC_DRAGON_W, col: TRC_INK, dry: 0.34, seed: 21, start: 0.18, end: 0.72, peak: 0.6, strips: 14, step: 14, upto: K1 });
    // 2º: a barriga e as escamas, secas
    const K2 = k([TRC_X_S2, 26]);
    if (K2 > 0) {
      const b = trcDragonBelly(cx, d);
      trcBrush(ctx, b, { w: 26, col: TRC_INK, dry: 0.6, seed: 33, start: 0.5, end: 0.4, peak: 0.4, strips: 8, step: 12, upto: K2 });
      const n = Math.floor(K2 * 16);
      for (let i = 0; i < n; i++) {
        const p = b[Math.floor((i + 1) / 17 * (b.length - 1))];
        ctx.strokeStyle = TRC_PAPER; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(p[0] - 10, p[1] - 22, 15, 0.3, 2.6); ctx.stroke();
      }
      // espinhos nas costas, cada um um toque
      const S = trcDragonSpine(cx, d);
      for (let i = 0; i < Math.floor(K2 * 12); i++) {
        const u = 0.14 + i / 14, p = S[Math.floor(u * (S.length - 1))], q = S[Math.min(S.length - 1, Math.floor(u * (S.length - 1)) + 2)];
        const a = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2 * (d > 0 ? 1 : -1);
        trcBrush(ctx, [[p[0] + Math.cos(a) * 26, p[1] + Math.sin(a) * 26], [p[0] + Math.cos(a) * 66, p[1] + Math.sin(a) * 66]], { w: 15, col: TRC_INK, dry: 0.3, seed: 40 + i, start: 1, end: 0.1, peak: 0.1, strips: 3, step: 7 });
      }
    }
    // 4º: garras
    const K4 = k([TRC_X_S4, 16]);
    if (K4 > 0) {
      const claws = [[-340, -250, -390, -80], [-140, -80, -180, 30], [130, -190, 200, -40], [250, -360, 340, -250]];
      claws.forEach((c4, i) => {
        const q = clamp(K4 * 4 - i, 0, 1);
        if (q <= 0) return;
        const a = [cx + d * c4[0] * TRC_PAINT_K, c4[1] * TRC_PAINT_K], b = [cx + d * c4[2] * TRC_PAINT_K, c4[3] * TRC_PAINT_K];
        trcBrush(ctx, catmullPts([a, [(a[0] + b[0]) / 2 + d * 26, (a[1] + b[1]) / 2 - 14], b], 3), { w: 22, col: TRC_INK, dry: 0.42, seed: 60 + i, start: 1, end: 0.34, peak: 0.1, strips: 5, step: 9, upto: q });
        if (q >= 1) for (let j = -1; j <= 1; j++) trcBrush(ctx, [b, [b[0] + d * j * 20 + d * 16, b[1] + 42]], { w: 9, col: TRC_INK, dry: 0.3, seed: 70 + i + j, start: 1, end: 0.08, peak: 0.05, strips: 2, step: 6 });
      });
    }
    ctx.restore();
    // 3º: a cabeça; bigodes com o 4º; o olho por último
    if (!this.alive) {
      const K3 = clamp((f - TRC_X_S3) / 22, 0, 0.66) + clamp((f - TRC_X_S4) / 16, 0, 0.34), H = TRC_HEAD_AT(cx, d);
      if (K3 > 0) trcDragonHead(ctx, H[0], H[1], 0.95, d, d > 0 ? 0 : Math.PI, K3, 0.1, this.eye, 80);
    } else {
      const H = TRC_HEAD_AT(cx, d);
      ctx.save(); ctx.globalAlpha = this.ghost;
      trcDragonHead(ctx, H[0], H[1], 0.95, d, d > 0 ? 0 : Math.PI, 1, 0.1, 0, 80);
      ctx.restore();
    }
  }
  drawLive(ctx, env) {
    if (!this.alive || this.fade <= 0.01) return;
    const H = this.hist;
    if (H.length < 3) return;
    ctx.save();
    ctx.globalAlpha = this.fade;
    // o corpo segue o caminho da cabeça e ondula: serpente, não um risco reto
    const T = env.time * 9, pts = H.map((p, i) => {
      const q = H[Math.min(H.length - 1, i + 1)], o = H[Math.max(0, i - 1)], a = Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2, w = Math.sin(i * 0.5 - T) * 34 * Math.min(1, i / 6);
      return [p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w];
    });
    // halo de papel, a pincelada larga, as costas e o rabo de fumaça
    trcBrush(ctx, catmullPts(pts, 2), { w: TRC_DRAGON_W * 0.86, col: TRC_INK, dry: 0.42, seed: 91, start: 0.72, end: 0.06, peak: 0.1, strips: 13, step: 15, halo: 6, haloCol: 'rgba(236,229,210,0.92)' });
    const n = Math.min(H.length - 2, 30);
    for (let i = 4; i < n; i += 4) {
      const p = pts[i], q = pts[i + 2], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, R = TRC_DRAGON_W * 0.42 * (1 - i / 40);
      trcBrush(ctx, [[p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R], [p[0] + Math.cos(a) * (R + 38), p[1] + Math.sin(a) * (R + 38)]], { w: 13, col: TRC_INK, dry: 0.3, seed: 100 + i, start: 1, end: 0.08, peak: 0.05, strips: 3, step: 6 });
      ctx.strokeStyle = TRC_PAPER; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(p[0], p[1], R * 0.72, a - 0.8, a + 0.8); ctx.stroke();
    }
    const flip = Math.cos(this.ang) >= 0 ? 1 : -1;
    trcDragonHead(ctx, this.head[0], this.head[1], 1.04, flip, this.ang, 1, 0.4 + Math.sin(env.time * 14) * 0.3, this.eye, 80);
    ctx.restore();
  }
}
FXD.trcXDragon = {
  layer: 'back', life: 12,
  step(e, age, env) {
    if (!e.D) e.D = new TrcDragon(e.cx, e.f, e.vx);
    e.D.step(env.M);
    const c = env.M.cine;
    if (!c || c.id !== 'trcObra') e.life = Math.min(e.life, age);
  },
  draw(ctx, e, age, env) { if (e.D) e.D.drawPainted(ctx, env.M); },
};
// o dragão vivo passa por cima de tudo
FXD.trcXDragonLive = {
  layer: 'front', life: 12,
  draw(ctx, e, age, env) {
    const D = e.owner && e.owner.D, c = env.M.cine;
    if (!c || c.id !== 'trcObra') { e.life = Math.min(e.life, age); return; }
    if (D) D.drawLive(ctx, env);
  },
};

// ---------- o esboço: o oponente desenhado a nanquim, preso na folha ----------
FXD.trcXSketch = {
  life: 12,
  step(e, age, env) {
    e.shake = (e.shake || 0) * 0.86;
    if (!env.M.cine || env.M.cine.id !== 'trcObra') e.life = Math.min(e.life, age);
  },
  draw(ctx, e, age, env) {
    const c = env.M.cine, v = trcView(e.target);
    if (!c || !v || !v.S || c.f >= TRC_X_FINAL - 1) return;
    const S = v.S, seed = 7 + Math.floor(env.frame / 5) % 3, dmg = e.tear || 0, dry = 0.36 + dmg * 0.09;
    const J = p => [p[0] + (e.shake || 0) * (Math.sin(env.frame * 1.9 + p[1]) * 6), p[1]];
    ctx.save();
    // rascunhos: um segundo traço fino, um pouco fora do lugar, como quem marca a pose antes
    ctx.globalAlpha = 0.34;
    const off = (p, k) => [p[0] + Math.sin(k * 3.1) * 7, p[1] + Math.cos(k * 2.3) * 6];
    ctx.strokeStyle = TRC_INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    poly(ctx, [off(S.neck, 1), off(S.hip, 2), off(S.kF, 3), off(S.fF, 4)]); ctx.stroke();
    poly(ctx, [off(S.hip, 5), off(S.kB, 6), off(S.fB, 7)]); ctx.stroke();
    poly(ctx, [off(S.sh, 8), off(S.eF, 9), off(S.hF, 10)]); ctx.stroke();
    poly(ctx, [off(S.sh, 11), off(S.eB, 12), off(S.hB, 13)]); ctx.stroke();
    ctx.beginPath(); ctx.arc(S.head[0] + 3, S.head[1] - 3, S.R.hr * 1.06, 0.3, 5.4); ctx.stroke();
    ctx.globalAlpha = 1;
    const lim = (a, b, c2, w, sd) => trcBrush(ctx, catmullPts([J(a), J(b), J(c2)], 3), { w, col: TRC_INK, dry, seed: seed + sd, start: 0.9, end: 0.42, peak: 0.25, strips: 5, step: 9 });
    lim(S.sh, S.eB, S.hB, 11, 1);
    lim(S.hip, S.kB, S.fB, 13, 2);
    lim(S.hip, S.kF, S.fF, 14, 3);
    trcBrush(ctx, [J(S.neck), J(S.hip)], { w: 18, col: TRC_INK, dry, seed: seed + 4, start: 0.7, end: 0.8, peak: 0.3, strips: 5, step: 9 });
    lim(S.sh, S.eF, S.hF, 11, 5);
    // cabeça: um círculo de uma pincelada só, aberto
    const r = S.R.hr, hc = J(S.head), arc = [];
    for (let i = 0; i <= 12; i++) { const a = -2.2 + i / 12 * 5.6; arc.push([hc[0] + Math.cos(a) * r, hc[1] + Math.sin(a) * r]); }
    trcBrush(ctx, arc, { w: 9, col: TRC_INK, dry, seed: seed + 6, start: 0.6, end: 0.2, peak: 0.2, strips: 3, step: 7 });
    ctx.restore();
  },
};

// ---------- o carimbo ----------
FXD.trcXBigSeal = {
  life: 6,
  draw(ctx, e, age, env) {
    const c = env.M.cine;
    if (!c || c.id !== 'trcObra') { e.life = Math.min(e.life, age); return; }
    const f = c.f, st = TRC_X_SEAL, fin = TRC_X_FINAL, size = 190;
    const k = clamp((f - st) / (fin - st), 0, 1), drop = k * k * k;
    const y0 = e.y - 980, y = lerp(y0, e.y, drop);
    if (f < fin) {
      // a pedra: um bloco enorme, vindo do alto, com sombra crescendo no papel
      ctx.save();
      ctx.fillStyle = `rgba(14,12,13,${0.12 + drop * 0.36})`;
      ctx.fillRect(e.x - size * (0.5 + drop * 0.5), e.y - size * (0.5 + drop * 0.5), size * (1 + drop), size * (1 + drop));
      ctx.translate(e.x, y);
      trcPoly(ctx, [[-size, -size], [size, -size], [size, size], [-size, size]], TRC_RED_DARK, TRC_INK, 7);
      trcPoly(ctx, [[-size, -size - 80], [size, -size - 80], [size, -size], [-size, -size]], '#26211c', TRC_INK, 7);
      trcPoly(ctx, [[-size * 0.72, -size * 0.72], [size * 0.72, -size * 0.72], [size * 0.72, size * 0.72], [-size * 0.72, size * 0.72]], TRC_RED, null);
      ctx.restore();
      return;
    }
    // bateu: a marca fica, enorme, carimbada em cima do desenho
    const fade = f > TRC_X_LEN - 40 ? clamp((TRC_X_LEN - f) / 34, 0, 1) : 1;
    trcDrawSealPrint(ctx, e.x, e.y, size * (1 + Math.max(0, 0.08 - (f - fin) * 0.012)), fade, 7);
  },
};

// ---------- roteiro ----------
Object.assign(Supreme.extra, {
  // a folha em branco: o mundo some numa pincelada
  trcXPaper(e, G, A, D) {
    const c = G.M.cine, track = c.tracks.v[c.tracks.v.length - 1][1], ax = c.tracks.a[c.tracks.a.length - 1][1];
    const cx = (track + ax) / 2;
    ScreenFX.darkTarget = 0; ScreenFX.barsTarget = 1;
    if (typeof Music !== 'undefined') Music.duck(0.18, 0.4);
    Effects.spawn('trcXPaperBg', { life: 12 });
    const Dr = Effects.spawn('trcXDragon', { life: 12, cx, f: A.face, vx: track });
    Effects.spawn('trcXDragonLive', { life: 12, owner: Dr });
    G.trcSketch = Effects.spawn('trcXSketch', { life: 12, target: D.slot, layer: 'mid' + D.slot });
    Effects.spawn('trcSwash', { p: [cx, -240], dir: A.face, len: 1600, w: 160, ang: 0, life: 0.34 });
    Kairos.grade({ sat: 0.2, contrast: 1.08, tint: [1.02, 1, 0.94] }, 5.2, 0.9);
    Kairos.debris('trcScrap', D.x, D.y - 90, 18, { spread: 300, speed: 620, size: 10, colors: [0xece5d2, 0xcfc7b0], life: 1.3, z: 60, vz: 200, grav: 500 });
    Sound.sfx('trcPaper', 1);
  },
  trcXStroke(e, G, A) {
    const part = e.o.part;
    Sound.sfx(part === 'claws' ? 'trcFlickStroke' : 'trcLongStroke', 1);
    if (part === 'claws') { Sound.sfx('trcFlickStroke', 0.8); [0.13, 0.27].forEach(() => Sound.sfx('trcDrop', 0.6)); }
    Camera.shake(part === 'spine' ? 6 : 3, 0.3);
    const v = G.views[A.slot];
    if (v.S && v.S.tip) trcBurst(v.S.tip[0], v.S.tip[1], 6, A.face, 480, 130);
    if (v.extra && v.extra.sleeveF) { clothGust(v.extra.sleeveF, -A.face * 900, -700); clothGust(v.extra.sleeveB, -A.face * 900, -700); }
  },
  // silêncio: ele para, respira. Quem conhece a história sabe o que falta
  trcXHush() {
    if (typeof Music !== 'undefined') Music.duck(0.02, 0.2);
    Kairos.ramp(0.7, 0.3);
  },
  trcXEye(e, G, A) {
    Sound.sfx('trcEye', 1);
    Kairos.impactFrame(1, { ink: TRC_INK_RGB, paper: TRC_PAPER_RGB });
    Camera.shake(2, 0.2);
    const v = G.views[A.slot];
    if (v.S && v.S.tip) Effects.spawn('trcSplat', { p: v.S.tip.slice(), size: 14, spikes: 6, drops: 2, color: TRC_RED, halo: TRC_PAPER, life: 0.16 });
  },
  // o dragão descola: o papel rasga em volta dele
  trcXAlive(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.8, 0.3);
    Sound.sfx('trcDragon', 1);
    const c = G.M.cine, cx = (c.tracks.v[c.tracks.v.length - 1][1] + c.tracks.a[c.tracks.a.length - 1][1]) / 2;
    Kairos.debris('trcScrap', cx + A.face * 300, -300, 26, { spread: 360, speed: 780, size: 13, colors: [0xece5d2, 0xcfc7b0, 0x0e0c0d], life: 1.6, z: 80, vz: 300, grav: 600 });
    Kairos.wave(cx + A.face * 300, -300, { amp: 40, r: 700, life: 0.6 });
    Kairos.shot('slam');
    Camera.shake(16, 0.5);
    void D;
  },
  trcXPass(e, G, A, D) {
    if (G.trcSketch) { G.trcSketch.tear = (G.trcSketch.tear || 0) + 1; G.trcSketch.shake = 1; }
    Sound.sfx('trcDragonHit', 0.5);
    Kairos.shot('tap', { dir: A.face });
    Kairos.blur(D.x, D.y - 100, 0.3, 0.14);
    void A;
  },
  trcXSealDrop() {
    Sound.sfx('trcSealDrop', 1);
    if (typeof Music !== 'undefined') Music.duck(0.1, 0.2);
  },
  // a pedra bate. Tudo em duas cores
  trcXStamp(e, G, A, D) {
    Effects.spawn('trcXBigSeal', { x: D.x, y: -210, life: 6 });
    Kairos.impactFrame(4, { ink: TRC_INK_RGB, paper: TRC_PAPER_RGB });
    Kairos.shot('final');
    Kairos.wave(D.x, -200, { amp: 50, r: 900, life: 0.6 });
    Camera.shake(24, 0.6);
    Sound.sfx('trcStampBig', 1);
    trcBurst(D.x, D.y - 90, 24, A.face, 900, 170);
    Kairos.debris('trcScrap', D.x, -200, 24, { spread: 360, speed: 900, size: 14, colors: [0xece5d2, 0xc8281e], life: 1.6, z: 80, vz: 340, grav: 700 });
    if (typeof Music !== 'undefined') Music.duck(1, 0.8);
  },
  trcXFade() {},
});
// o carimbo já aparece antes de bater: a pedra cai quando o roteiro manda
Supreme.extra.trcXSealDrop = (e, G, A, D) => {
  Effects.spawn('trcXBigSeal', { x: D.x, y: -210, life: 6 });
  Sound.sfx('trcSealDrop', 1);
  if (typeof Music !== 'undefined') Music.duck(0.1, 0.2);
};
{
  const stamp = Supreme.extra.trcXStamp;
  Supreme.extra.trcXStamp = (e, G, A, D) => {
    stamp(e, G, A, D);
    // a marca é a mesma peça que estava caindo: não duplica
    const list = Effects.list.filter(q => q.type === 'trcXBigSeal');
    if (list.length > 1) list[list.length - 1].life = 0;
  };
}
