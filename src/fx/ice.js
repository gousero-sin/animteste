// Monge do Gelo (versão final): impactos, projéteis, o BLOCO e os eventos da mecânica PEDRA E PÁ.
// Linguagem: NEVE DE PÁTIO (pó que levanta, arco de neve jogado pela pá, monte que se desfaz), MADEIRA E FERRO (a
// pancada seca do cabo, a borda que raspa o chão) e GELO VIDRADO (o Bloco: fardo arredondado de neve socada com
// casca vidrada, o rival escuro dentro, de 0 a 3 rachas e a faixa polida atrás quando ele desliza). Nunca usa os
// efeitos genéricos de gelo (ice/iceBig/encase): tudo aqui tem prefixo mgl. Combos fluidos em fx/ice-combo.js; o
// supremo em fx/ice-cine.js.
'use strict';

const mglK4 = () => typeof Kairos !== 'undefined';
const MGL_SNOW_ARR = [242, 248, 252], MGL_ICE_ARR = [159, 230, 255], MGL_WOOD_ARR = [107, 85, 56], MGL_IRON_ARR = [154, 164, 173];
// o caco do Bloco no Kairos: lasca de gelo irregular, achatada
if (mglK4()) {
  Kairos.defineKind('mglCaco', T => {
    const sh = new T.Shape();
    sh.moveTo(0, 0.9); sh.lineTo(0.55, 0.2); sh.lineTo(0.35, -0.8); sh.lineTo(-0.3, -0.6); sh.lineTo(-0.6, 0.3); sh.lineTo(0, 0.9);
    return new T.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false });
  });
}

Object.assign(PROJ_SFX, { mglPedra: 'mglGlide', mglPo: 'mglScrape', mglPlaca: 'mglCrack', mglTranco: 'mglCrunch' });
Object.assign(MVFX_SFX, {
  mglTokFx: ['mglTok', 0.2], mglLoadFx: ['mglScrape', 0.3], mglSnowArc: ['mglScrape', 0.35], mglPushFx: ['mglScrape', 0.4], mglSnowWall: ['mglCrunch', 0.5],
  mglScoopFx: ['mglScrape', 0.4], mglSnowUp: ['mglCrunch', 0.4], mglKickFx: ['mglStraw', 0.2], mglSweepFx: ['mglScrape', 0.5], mglScrapeLine: ['mglScrape', 0.6],
  mglPackFx: ['mglPack', 0.8], mglThrowFx: ['mglGlide', 0.4], mglDigFx: ['mglPack', 0.6], mglFountain: ['mglCrunch', 0.6], mglHookFx: ['mglTok', 0.5],
  mglTacadaFx: ['mglKnock', 0.35], mglPowderFx: ['mglScrape', 0.4], mglDumpFx: ['mglCrunch', 0.6], mglQuakeFx: ['mglCrunch', 0.7], mglStepFx: ['mglScrape', 0.15],
  mglSnowPuff: ['mglScrape', 0.2],
});
Object.assign(ELEMENT_SFX, { mglBig: 'mglCrunch', mglStone: 'mglCrack', mglIcicle: 'mglTinkle', mglXHit: 'mglXBurst' });

// ---------- peças ----------
// flocos: pó e torrões de neve que voam e caem devagar (a neve cai mais devagar que a água)
FXD.mglFlakes = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, g = e.grav !== undefined ? e.grav : 700, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 120) * DEG;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 360) * (0.3 + rr() * 0.7), sz = (e.size || 4) * (0.5 + rr() * 0.9), drag = 2.2;
      const t = age - rr() * (e.stagger || 0);
      if (t <= 0) continue;
      const k = (1 - Math.exp(-drag * t)) / drag, x = e.x + Math.cos(a) * sp * k + Math.sin(t * 6 + i) * 4, y = Math.min(-1, e.y + Math.sin(a) * sp * k + 0.5 * g * t * t * 0.6);
      ctx.globalAlpha = Math.max(0, Math.min(1, (e.life - age) / 0.25));
      if (i % 3 === 0) { ctx.fillStyle = 'rgba(70,110,140,0.85)'; circle(ctx, x, y, sz * 0.8); ctx.fill(); ctx.fillStyle = '#f2f8fc'; circle(ctx, x - 0.4, y - 0.4, sz * 0.62); ctx.fill(); }
      else { ctx.fillStyle = `rgba(${e.rgb || '242,248,252'},0.95)`; circle(ctx, x, y, sz * 0.45); ctx.fill(); }
    }
  },
};
// nuvem de pó de neve: bolas brancas que crescem e somem
FXD.mglPuff = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 6, R = e.r || 40;
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, d = R * (0.2 + rr() * 0.7) * (0.6 + k), r = R * (0.35 + rr() * 0.3) * (0.7 + k * 0.9);
      const px = x + Math.cos(a) * d + (e.vx || 0) * age, py = y + Math.sin(a) * d * 0.6 - k * (e.rise || 16);
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(246,251,253,${0.75 * (1 - k)})`); g.addColorStop(1, 'rgba(246,251,253,0)');
      ctx.fillStyle = g; circle(ctx, px, py, r); ctx.fill();
    }
  },
};
// o arco de neve que a pá joga: meia-lua de pó com torrões na ponta
FXD.mglArc = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -100) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, u = Ease.o(Math.min(1, k * 2.2));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.65 - k * 0.3));
    const W = (e.w || 18) * (1 - k * 0.4), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = 'rgba(242,248,252,0.82)'; ctx.fill();
    ctx.strokeStyle = 'rgba(70,110,140,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = 'rgba(159,230,255,0.9)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; poly(ctx, outer.slice(6)); ctx.stroke();
    const tip = outer[outer.length - 1], rr = rng(e.seed);
    for (let i = 0; i < 6; i++) {
      const d = (8 + rr() * 26) * u, b = end + 1.2 + (rr() - 0.5) * 1.2;
      ctx.fillStyle = '#f2f8fc'; circle(ctx, tip[0] + Math.cos(b) * d * f, tip[1] + Math.sin(b) * d + k * 24, 2.4 + rr() * 2.6); ctx.fill();
    }
  },
};
// o risco da borda no chão: faixa raspada que brilha, com a neve empurrada dos dois lados (fica no chão um pouco)
FXD.mglLine = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.12)), x0 = e.x0, x1 = lerp(e.x0, e.x1, grow);
    ctx.globalAlpha = (1 - k) * 0.9;
    ctx.fillStyle = 'rgba(214,236,246,0.75)'; ctx.fillRect(Math.min(x0, x1), -3, Math.abs(x1 - x0), 4);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(Math.min(x0, x1), -2, Math.abs(x1 - x0), 1.2);
    const rr = rng(e.seed), n = Math.round(Math.abs(x1 - x0) / 14);
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + rr()) / Math.max(1, n)); ctx.fillStyle = 'rgba(242,248,252,0.95)'; ctx.beginPath(); ctx.ellipse(x, -4, 4 + rr() * 4, 2 + rr() * 2, 0, 0, TAU); ctx.fill(); }
  },
};
// texto no mundo (NEVE 1/2/3, BLOCO, ESTILHAÇO, DEGELO)
FXD.mglTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = MGL_INK; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#f2f8fc'; ctx.fillText(e.text, x, y - k * 22);
  },
};
// cacos do Bloco (2D, por cima dos do Kairos): lascas vidradas que giram e caem
FXD.mglCacos = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 14;
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * (e.spread || 300) * DEG, sp = (e.speed || 620) * (0.35 + rr() * 0.65);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 900 * age * age), r = (5 + rr() * 9) * (e.size || 1), rot = rr() * 6 + age * (rr() - 0.5) * 18;
      ctx.globalAlpha = Math.max(0, Math.min(1, (e.life - age) / 0.3));
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      mglFill(ctx, [[0, -r], [r * 0.6, -r * 0.1], [r * 0.3, r * 0.8], [-r * 0.5, r * 0.5], [-r * 0.6, -r * 0.3]], i % 3 ? 'rgba(234,246,255,0.92)' : 'rgba(159,230,255,0.88)', '#2a4a66', 1.1);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; poly(ctx, [[-r * 0.2, -r * 0.6], [r * 0.3, -r * 0.1]]); ctx.stroke();
      ctx.restore();
    }
  },
};

// placas de neve socada (golpe cheio da lâmina): torrões chatos e irregulares que voam em leque, giram e caem
FXD.mglPlacas = {
  layer: 'front', life: 0.85,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, d = e.dir || 1;
    for (let i = 0; i < n; i++) {
      const a = (d > 0 ? -35 : -145) * DEG + (rr() - 0.5) * 100 * DEG, sp = 380 + rr() * 420;
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-3, e.y + Math.sin(a) * sp * age + 1100 * age * age);
      const w = 10 + rr() * 12, h = 6 + rr() * 6, rot = rr() * 6 + age * (rr() - 0.5) * 14;
      ctx.globalAlpha = Math.max(0, Math.min(1, (e.life - age) / 0.25));
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      const pts = [[-w, -h * 0.6], [-w * 0.2, -h], [w * 0.9, -h * 0.7], [w, h * 0.4], [w * 0.1, h], [-w * 0.8, h * 0.7]];
      mglFill(ctx, pts, '#f2f8fc', MGL_INK, 1.6);
      ctx.fillStyle = 'rgba(120,170,205,0.55)'; poly(ctx, [[-w * 0.8, h * 0.7], [w, h * 0.4], [w * 0.1, h]]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.2; poly(ctx, [[-w * 0.7, -h * 0.5], [w * 0.6, -h * 0.6]]); ctx.stroke();
      ctx.restore();
    }
  },
};

// ---------- o BLOCO ----------
// fardo arredondado de neve socada com casca vidrada, o rival escuro dentro; desenhado por cima dele (camada 'mid'+alvo).
// O corpo de verdade do rival some enquanto ele está no Bloco (mglEsconde): só fica a silhueta escura, encolhida e
// recortada pela casca, e nada dele (arma, cachecol, pano, pés) passa da borda.
const MGL_BLOCO_FX = [null, null];
const MGL_BLOCO_H = 178, MGL_BLOCO_W = 124;
const mglViewOf = target => (typeof G !== 'undefined' && G && G.views ? G.views[target] : null);
const mglPtOk = p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
// a caixa do fardo: do tamanho do rig do rival, assentada no chão onde ele está (nunca lê pose, que pode estar torta)
function mglBlocoBox(D, S) {
  const s = S && S.R && Number.isFinite(S.R.s) ? clamp(S.R.s, 0.8, 1.25) : 1, bot = Math.min(0, D.y);
  return { cx: D.x, top: bot - MGL_BLOCO_H * s, bot, w: MGL_BLOCO_W * s };
}
function mglBlocoShape(b, wob) {
  const pts = [], n = 22, h = b.bot - b.top, cy = b.top + h * 0.52;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
    // um fardo: lados quase retos, topo e base arredondados, a base achatada no chão
    const rx = b.w / 2 * (1 + 0.04 * Math.sin(a * 5 + wob)), ry = h / 2 * (1 + 0.03 * Math.cos(a * 4 + wob));
    const px = b.cx + Math.sign(c) * Math.pow(Math.abs(c), 0.7) * rx, py = cy + Math.sign(s) * Math.pow(Math.abs(s), 0.8) * ry;
    pts.push([px, Math.min(b.bot, py)]);
  }
  return pts;
}
const MGL_CRACKS = [
  [[0.1, -0.2], [-0.12, 0.02], [0.04, 0.18], [-0.2, 0.34]],
  [[-0.3, -0.36], [-0.08, -0.22], [0.2, -0.3], [0.32, -0.12]],
  [[0.28, 0.1], [0.06, 0.3], [0.18, 0.46], [-0.02, 0.6]],
];
// esconde o corpo desenhado do rival (só desenho). A pose dele (PX.vis, campo comum de toda pose) vai a zero no
// esqueleto já pronto deste quadro e na pose exibida; a vista de quem está em 'frozen' não refaz a pose, então o zero
// fica até ele sair do Bloco, quando a vista recalcula tudo e ele reaparece sozinho. Na cinemática a vista refaz a pose
// a cada passo e este passo de efeito (depois dela) zera de novo.
function mglEsconde(v) {
  if (!v) return;
  if (v.disp && v.disp.length > PX.vis) v.disp[PX.vis] = 0;
  if (v.S && v.S.P && v.S.P.length > PX.vis) v.S.P[PX.vis] = 0;
}
// o rival escuro dentro do gelo: a silhueta pelos pontos do esqueleto, encolhida para caber na caixa b (centrada no
// meio dela, os pés na base). Pontos ausentes ou não finitos são pulados; sem ponto nenhum, um vulto encolhido fixo.
const MGL_SIL_J = ['head', 'neck', 'sh', 'hip', 'eF', 'eB', 'hF', 'hB', 'kF', 'kB', 'fF', 'fB'];
function mglSilhueta(ctx, S, b, a) {
  const R = (S && S.R) || {}, lw = (R.lw || 9) * 1.1, hr = R.hr || 14;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const j of MGL_SIL_J) { const p = S && S[j]; if (!mglPtOk(p)) continue; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const h = b.bot - b.top;
  if (!Number.isFinite(x0) || !mglPtOk(S.hip) || !mglPtOk(S.head)) {
    ctx.fillStyle = `rgba(22,36,56,${0.4 * a})`;
    ctx.beginPath(); ctx.ellipse(b.cx, b.bot - h * 0.42, b.w * 0.28, h * 0.34, 0, 0, TAU); ctx.fill();
    circle(ctx, b.cx + b.w * 0.05, b.bot - h * 0.78, hr); ctx.fill();
    return;
  }
  const hx = (x0 + x1) / 2, top = y0 - hr, hgt = Math.max(40, y1 - top), wid = Math.max(30, x1 - x0 + lw * 2);
  const k = Math.min(1, (h - 34) / hgt, (b.w - 30) / wid), base = b.bot - 10;
  const T = p => [b.cx + (p[0] - hx) * k, base - (y1 - p[1]) * k];
  const sh = mglPtOk(S.sh) ? S.sh : S.neck;
  const segs = [[S.hip, S.neck], [sh, S.eB, S.hB], [sh, S.eF, S.hF], [S.hip, S.kB, S.fB], [S.hip, S.kF, S.fF]];
  for (const [w, al] of [[lw * 2.6, 0.14], [lw * 1.5, 0.3], [lw * 0.8, 0.42]]) {
    ctx.strokeStyle = `rgba(22,36,56,${al * a})`; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = w * k;
    for (const sg of segs) { if (!sg.every(mglPtOk)) continue; poly(ctx, sg.map(T)); ctx.stroke(); }
    const hd = T(S.head); circle(ctx, hd[0], hd[1], (hr + w * 0.35) * k); ctx.fill();
  }
}
// a neve socada da metade de baixo: borda de cima em torrões, opaca, com as camadas da pazada e os furinhos
function mglNeveSocada(ctx, b, h, k) {
  const y0 = b.bot - h * k, x0 = b.cx - b.w * 0.75, x1 = b.cx + b.w * 0.75, n = 9, top = [];
  for (let i = 0; i <= n; i++) { const u = i / n; top.push([lerp(x0, x1, u), y0 + Math.sin(u * 17 + b.cx * 0.01) * 6 + (i % 2 ? 4 : -3)]); }
  const pts = top.concat([[x1, b.bot + 4], [x0, b.bot + 4]]);
  const g = ctx.createLinearGradient(0, y0 - 6, 0, b.bot);
  g.addColorStop(0, '#f6fbfe'); g.addColorStop(0.55, '#e4f0f7'); g.addColorStop(1, '#c9dfec');
  mglFill(ctx, pts, g, null);
  // a sombra de baixo da borda de torrões e a borda em tinta fina
  ctx.strokeStyle = 'rgba(42,74,102,0.55)'; ctx.lineWidth = 2; poly(ctx, top); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.4; poly(ctx, top.map(([x, y]) => [x, y - 2])); ctx.stroke();
  // as camadas da pazada
  ctx.strokeStyle = 'rgba(120,160,190,0.45)'; ctx.lineWidth = 1.6;
  for (const u of [0.35, 0.62, 0.86]) { ctx.beginPath(); ctx.ellipse(b.cx, y0 + (b.bot - y0) * u, b.w * 0.62, 5, 0, 0.12, Math.PI - 0.12); ctx.stroke(); }
  // os furinhos da neve socada
  ctx.fillStyle = 'rgba(90,130,160,0.35)';
  for (let i = 0; i < 9; i++) { const x = b.cx + (((i * 37 + 11) % 100) / 100 - 0.5) * b.w * 0.9, y = y0 + 12 + ((i * 53) % 100) / 100 * (b.bot - y0 - 18); circle(ctx, x, y, 1.6 + (i % 3) * 0.5); ctx.fill(); }
}
// a casca vidrada por cima: o brilho comprido do lado da luz e o reflexo frio do outro lado
function mglCasca(ctx, b, h) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  poly(ctx, [[b.cx - b.w * 0.33, b.top + h * 0.14], [b.cx - b.w * 0.39, b.top + h * 0.48]]); ctx.stroke();
  ctx.lineWidth = 2.2; poly(ctx, [[b.cx - b.w * 0.22, b.top + h * 0.09], [b.cx - b.w * 0.27, b.top + h * 0.22]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(47,111,208,0.35)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(b.cx, b.top + h * 0.5, b.w * 0.47, h * 0.47, 0, -0.5, 0.45); ctx.stroke();
}
function mglRachas(ctx, b, h, rach) {
  for (let i = 0; i < Math.min(3, rach); i++) {
    const c = MGL_CRACKS[i].map(([u, w]) => [b.cx + u * b.w, b.top + h * (0.5 + w * 0.8)]);
    ctx.strokeStyle = MGL_INK; ctx.lineWidth = 3.2; poly(ctx, c); ctx.stroke();
    ctx.strokeStyle = rach >= 2 ? 'rgba(255,255,255,0.95)' : 'rgba(47,111,208,0.95)'; ctx.lineWidth = 1.4; poly(ctx, c); ctx.stroke();
    for (let k = 1; k < c.length - 1; k++) { const p = c[k]; ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.2; poly(ctx, [p, [p[0] + (k % 2 ? 12 : -10), p[1] + 8]]); ctx.stroke(); }
  }
}
FXD.mglBloco = {
  layer: 'mid0', life: 60,
  step(e, age, env) {
    const M = env && env.M, D = M && M.fighters[e.target];
    if (!D || !D.mglBloco) return;
    if (D.st === 'frozen' && age > 0.05) mglEsconde(mglViewOf(e.target));
    if (D.mglRachas !== e.rachas) { e.shake = 1; e.rachas = D.mglRachas; }
    e.shake = (e.shake || 0) * 0.85;
  },
  draw(ctx, e, age, env) {
    const M = env.M, D = M && M.fighters[e.target];
    if (!D || !D.mglBloco || D.st !== 'frozen') { e.life = age; return; }
    const v = mglViewOf(e.target), S = v && v.S;
    const b = mglBlocoBox(D, S), sh = (e.shake || 0) * 4, rach = D.mglRachas || 0, wob = e.seed % 7;
    b.cx += Math.sin(age * 90) * sh;
    const out = mglBlocoShape(b, wob), h = b.bot - b.top, grow = Ease.o(Math.min(1, age / 0.14));
    ctx.save(); ctx.globalAlpha = grow;
    // o corpo de neve socada: opaco
    const g = ctx.createLinearGradient(b.cx - b.w / 2, 0, b.cx + b.w / 2, 0);
    g.addColorStop(0, '#cfe6f2'); g.addColorStop(0.45, '#eef7fc'); g.addColorStop(1, '#bcdcec');
    mglFill(ctx, out, g, null);
    ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
    // o rival escuro dentro, encolhido e recortado pela casca, e a neve leitosa que o vela por cima
    mglSilhueta(ctx, S, b, 1);
    const veil = ctx.createLinearGradient(0, b.top, 0, b.bot);
    veil.addColorStop(0, 'rgba(236,246,252,0.34)'); veil.addColorStop(0.5, 'rgba(220,238,248,0.18)'); veil.addColorStop(1, 'rgba(236,246,252,0.4)');
    ctx.fillStyle = veil; ctx.fillRect(b.cx - b.w, b.top - 10, b.w * 2, h + 20);
    // a metade de baixo é neve socada opaca: lê-se fardo de neve, não vidro
    mglNeveSocada(ctx, b, h, 0.42);
    mglCasca(ctx, b, h);
    mglRachas(ctx, b, h, rach);
    ctx.restore();
    mglFill(ctx, out, null, MGL_INK, 3.6);
    mglFill(ctx, out, null, 'rgba(159,230,255,0.9)', 1.4);
    // o degelo chegando: o Bloco começa a pingar e pisca
    const left = D.frozenT || 0;
    if (left < 34) {
      ctx.globalAlpha = grow * (0.4 + 0.3 * Math.sin(age * 30));
      mglFill(ctx, out, 'rgba(159,230,255,0.25)', null);
      ctx.globalAlpha = grow; ctx.fillStyle = 'rgba(159,230,255,0.9)';
      for (let i = 0; i < 3; i++) { const x = b.cx + (i - 1) * b.w * 0.3, y = b.bot - h * 0.1 + ((age * 140 + i * 23) % 30); circle(ctx, x, Math.min(-1, y), 2.4); ctx.fill(); }
    }
    ctx.restore();
  },
};
FXD.mglTrilha = {
  layer: 'back', life: 60,
  step(e, age, env) {
    const M = env && env.M, D = M && M.fighters[e.target];
    e.pts = (e.pts || []).filter(p => age - p[1] < 0.9);
    if (D && D.mglBloco && D.mglVel > 40 && D.y > -6) e.pts.push([D.x, age]);
    if ((!D || !D.mglBloco) && !e.pts.length) e.life = age;
  },
  draw(ctx, e, age) {
    const P = e.pts || [];
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], k = 1 - (age - b[1]) / 0.9;
      if (Math.abs(b[0] - a[0]) > 80) continue;
      ctx.globalAlpha = 0.85 * k;
      ctx.fillStyle = 'rgba(190,230,248,0.8)'; ctx.fillRect(Math.min(a[0], b[0]) - 40, -3, Math.abs(b[0] - a[0]) + 80, 5);
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillRect(Math.min(a[0], b[0]) - 30, -2, Math.abs(b[0] - a[0]) + 60, 1.2);
    }
  },
};
function mglEnsureBloco(target) {
  const e = MGL_BLOCO_FX[target];
  if (e && Effects.list.includes(e)) return;
  MGL_BLOCO_FX[target] = Effects.spawn('mglBloco', { target, layer: 'mid' + target, life: 60, rachas: 0 });
  Effects.spawn('mglTrilha', { target, life: 60, pts: [] });
}

// O Bloco desliza, mas a vista de quem está em 'frozen' não anda o corpo físico (era o gelo parado do kit antigo). O
// corpo fica escondido enquanto dura o Bloco (mglEsconde), mas na saída ele reaparece onde o Bloco parou: o monge arrasta
// o corpo desenhado do rival junto pela API pública do corpo (body.shift), o pano pelos pontos e as cordas penduradas
// (qualquer peça com pts/old de pares [x, y], como a PhysRope; e os enxames com items {x, y}). Peças de outro formato
// ficam para trás, escondidas, e voltam na saída pelo salto de teleporte do próprio corpo (mais de 140 u). Só desenho.
function mglSlideView(O, dv) {
  if (!dv || !dv.body || typeof dv.body.shift !== 'function') return;
  if (O.st === 'frozen' && O.mglBloco) {
    if (dv.mglLastX !== undefined) {
      const dx = O.x - dv.mglLastX, dy = O.y - dv.mglLastY;
      if ((dx || dy) && Math.abs(dx) < 140 && Math.abs(dy) < 140) {
        dv.body.shift(dx, dy);
        for (const cl of dv.cloths || []) {
          if (!cl.ready || !cl.x) continue;
          for (let i = 0; i < cl.x.length; i++) { cl.x[i] += dx; cl.px[i] += dx; cl.y[i] += dy; cl.py[i] += dy; }
          cl.ax += dx; cl.ay += dy;
        }
        mglShiftExtra(dv.extra, dx, dy);
        if (dv.hist) dv.hist.length = 0;
      }
    }
    dv.mglLastX = O.x; dv.mglLastY = O.y;
  } else dv.mglLastX = undefined;
}

// as peças físicas penduradas no rival (um nível de profundidade no aparelho dele), reconhecidas pelo formato
const mglIsPair = q => Array.isArray(q) && q.length >= 2 && Number.isFinite(q[0]) && Number.isFinite(q[1]);
function mglShiftPeca(v, dx, dy) {
  if (!v || typeof v !== 'object') return;
  if (Array.isArray(v.pts) && Array.isArray(v.old) && v.pts.every(mglIsPair)) {
    for (const q of v.pts) { q[0] += dx; q[1] += dy; }
    for (const q of v.old) if (mglIsPair(q)) { q[0] += dx; q[1] += dy; }
  } else if (Array.isArray(v.items)) {
    for (const q of v.items) if (q && Number.isFinite(q.x) && Number.isFinite(q.y)) { q.x += dx; q.y += dy; }
  }
}
function mglShiftExtra(ex, dx, dy) {
  if (!ex || typeof ex !== 'object') return;
  for (const k of Object.keys(ex)) {
    const v = ex[k];
    if (Array.isArray(v)) for (const w of v) mglShiftPeca(w, dx, dy); else mglShiftPeca(v, dx, dy);
  }
}
// ---------- ajudas ----------
const mglFlakes = (x, y, n, o = {}) => Effects.spawn('mglFlakes', Object.assign({ x, y, n, life: 0.9 }, o));
function mglDust(x, y, n = 5, speed = 200, dir = -90, spread = 160) {
  Particles.burst(PT.DUST, x, y, n, { dir, spread, speed, size: 14, flat: 0.4, rise: 4, life: 0.6, alpha: 0.4, grow: 1.7, drag: 3.2, rgb: MGL_SNOW_ARR });
}
const mglTag = (x, y, text, color, size = 24) => Effects.spawn('mglTag', { p: [x, y], text, color, size, life: 1 });
const mglTipOf = view => (view && view.S && view.S.tip ? view.S.tip.slice() : view && view.S ? view.S.hF.slice() : [0, -60]);
const mglHeadOf = (F, view) => (view && view.S && view.S.head ? view.S.head.slice() : [F.x, F.y - 150]);
const mglFootOf = view => (view && view.S && view.S.fF ? view.S.fF.slice() : [0, -10]);
const mglFoe = (F, G) => (G && G.M ? G.M.fighters[1 - F.slot] : null);

// ---------- impactos ----------
// o golpe chegou num Bloco (o rival preso perto do ponto do impacto): gelo não sangra
function mglNoBloco(x) {
  const M = typeof G !== 'undefined' && G ? G.M : null;
  return !!(M && M.fighters.some(D => D.mglBloco && D.st === 'frozen' && Math.abs(D.x - x) < 130));
}
function mglHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: '159,230,255', spikeColor: '242,248,252', spikes: 8 });
  if (!mglNoBloco(x)) bloodSpray(x, y, Math.max(1, Math.round(dmg / 24)), dir);
  mglFlakes(x, y, Math.round(6 + s * 6), { dir: dir > 0 ? -40 : -140, spread: 120, speed: 420 * s, size: 3.6 + s });
  // fim de combo fluido: dois quadros em tinta e neve, e a nuvem de pó atravessa
  if (big >= 2) {
    if (mglK4()) { Kairos.impactFrame(2, { ink: [18, 14, 11], paper: [236, 246, 252] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); }
    Effects.spawn('mglPuff', { p: [x, y], r: 70, n: 8, rise: 30, life: 0.7 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // o cabo, o T, a sandália: pancada seca de madeira e um sopro de neve
  mglHit: (x, y, dir, big, dmg) => {
    mglHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    Effects.spawn('mglPuff', { p: [x - dir * 10, y], r: 26, n: 4, life: 0.4, vx: dir * 60 });
  },
  // a lâmina cheia: a neve estoura no rival. Placas de neve socada voam em leque, o pó abre atrás delas e um anel
  // achatado corre no chão debaixo dele
  mglBig: (x, y, dir, big, dmg) => {
    mglHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    Effects.spawn('mglPlacas', { x, y, dir, n: 6 + big * 3, life: 0.85 });
    Effects.spawn('mglPuff', { p: [x + dir * 16, y], r: 62 + big * 22, n: 10, rise: 22, life: 0.7, vx: dir * 170 });
    mglFlakes(x, y, 16 + big * 8, { dir: dir > 0 ? -30 : -150, spread: 110, speed: 620, size: 4.2, grav: 900 });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 86 + big * 30, w: 4, color: '242,248,252', life: 0.2 });
    Effects.spawn('ring', { p: [x, -2], r0: 14, r1: 120 + big * 40, w: 6, squash: 0.22, color: '242,248,252', life: 0.32 });
    mglDust(x, -6, 5 + big * 2, 340);
    if (mglK4()) {
      Kairos.light(x, y, [180, 225, 245], 240, 0.22, 0.5);
      if (big) Kairos.debris('mglCaco', x, y, 2 + big * 2, { speed: 520, size: 7, spread: 220, color: 0xeaf6ff, life: 1 });
    }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // a batida na parede: o fardo bate seco, a parede solta neve
  mglKnock: (x, y, dir, big, dmg) => {
    mglHitCore(x, y, dir, dmg, 1.3, big);
    Effects.spawn('mglCacos', { x, y, n: 8, dir: dir > 0 ? -150 : -30, spread: 120, speed: 460, size: 0.8, life: 0.9 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 5, squash: 1.6, color: '159,230,255', life: 0.24 });
    Camera.shake(9, 0.25);
    if (mglK4()) Kairos.wave(x, y, { amp: 12, r: 220, life: 0.25 });
  },
  // o pó da pá na cara: a nuvem branca que cega
  mglPowder: (x, y, dir, big, dmg) => {
    mglHitCore(x, y, dir, dmg, 0.7, big);
    Effects.spawn('mglPuff', { p: [x, y], r: 56, n: 9, rise: 10, life: 0.8, vx: dir * 70 });
  },
  // a pedra que pega o pé: neve socada que estoura rente ao chão
  mglStone: (x, y, dir, big, dmg) => {
    mglHitCore(x, y, dir, dmg, 1.1, big);
    mglDust(x, -6, 7, 300, dir > 0 ? -30 : -150, 90);
    Effects.spawn('mglCacos', { x, y: -20, n: 6, dir: -90, spread: 140, speed: 360, size: 0.7, life: 0.8 });
  },
  // o pingente que cai do beiral: o calcanhar e as lascas de gelo
  mglIcicle: (x, y, dir, big, dmg) => {
    mglHitCore(x, y, dir, dmg, 1.2, big);
    Effects.spawn('mglCacos', { x, y, n: 10, dir: -90, spread: 200, speed: 520, size: 0.7, life: 0.9 });
    if (mglK4()) Kairos.debris('mglCaco', x, y, 4, { speed: 500, size: 6, spread: 220, color: 0x9fe6ff, life: 1 });
  },
});

// ---------- projéteis ----------
// a Pedra do Pátio: neve socada redonda, vidrada, que gira rente ao chão levantando pó; com punhado, o miolo azul
PROJ.mglPedra.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx) || P.face || 1, rot = (P.x * 0.035) * f, t = P.t || 0, live = P.mglCarga ? 1 : 0;
  // o rastro: a faixa polida e o pó que sobe atrás
  ctx.globalAlpha = 0.7; ctx.fillStyle = 'rgba(214,236,246,0.8)'; ctx.fillRect(Math.min(x, x - f * 90), -3, 90, 4); ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { const k = ((t * 0.9 + i * 0.25) % 1), px = x - f * (18 + k * 50), py = -6 - k * 22; ctx.fillStyle = `rgba(242,248,252,${0.6 * (1 - k)})`; circle(ctx, px, py, 4 + k * 8); ctx.fill(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (live) mglGlow(ctx, [0, 0], 34, 0.7);
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 17, 0, 0, TAU);
  const g = ctx.createRadialGradient(-6, -6, 2, 0, 0, 26);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#e4f1f8'); g.addColorStop(1, live ? '#8fd2f0' : '#b9cfdb');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = MGL_INK; ctx.lineWidth = 2.2; ctx.stroke();
  // as marcas da mão que socou e o brilho vidrado
  ctx.strokeStyle = 'rgba(70,110,140,0.7)'; ctx.lineWidth = 1.3;
  for (const a of [-0.6, 0.4, 1.6]) { ctx.beginPath(); ctx.arc(Math.cos(a) * 9, Math.sin(a) * 6, 5, a, a + 1.6); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 18, -2.4, -1.4); ctx.stroke();
  if (live) { ctx.fillStyle = 'rgba(47,111,208,0.55)'; ctx.beginPath(); ctx.ellipse(2, 2, 8, 6, 0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
};
// o Pó da Pá: a nuvem curta que sai sem neve
PROJ.mglPo.draw = (ctx, P, x, y) => {
  const k = clamp((P.t || 0) / 12, 0, 1), f = Math.sign(P.vx) || 1;
  for (let i = 0; i < 6; i++) {
    const a = i * 1.1, r = 14 + k * 22 + (i % 3) * 5, px = x - f * i * 8 + Math.cos(a) * 12, py = y + Math.sin(a) * 14;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(246,251,253,${0.75 * (1 - k * 0.6)})`); g.addColorStop(1, 'rgba(246,251,253,0)');
    ctx.fillStyle = g; circle(ctx, px, py, r); ctx.fill();
  }
};
// a placa de neve do telhado: a telha com a neve por cima e os pingentes por baixo, caindo com o risco de velocidade
PROJ.mglPlaca.draw = (ctx, P, x, y) => {
  const w = 130, h = 46;
  ctx.strokeStyle = 'rgba(234,246,255,0.5)'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) poly(ctx, [[x + i * 24, y - h / 2 - 20], [x + i * 24, y - h / 2 - 140]]), ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin((P.t || 0) * 0.2) * 0.05);
  // a telha de barro escura embaixo
  mglFill(ctx, [[-w / 2, 4], [w / 2, 4], [w / 2 - 6, h / 2], [-w / 2 + 6, h / 2]], '#3b2f27', MGL_INK, 2);
  ctx.strokeStyle = '#5a4838'; ctx.lineWidth = 1.2;
  for (let i = -2; i <= 2; i++) poly(ctx, [[i * 24, 6], [i * 24, h / 2 - 2]]), ctx.stroke();
  // a neve gorda por cima, com a borda que dobra
  const top = [[-w / 2 - 6, 6], [-w / 2, -h / 2 + 6], [-w / 4, -h / 2 - 2], [0, -h / 2 + 2], [w / 4, -h / 2 - 4], [w / 2, -h / 2 + 4], [w / 2 + 6, 6]];
  mglFill(ctx, top, '#f2f8fc', MGL_INK, 2.2);
  ctx.strokeStyle = 'rgba(159,230,255,0.9)'; ctx.lineWidth = 1.4; poly(ctx, top.slice(1, 6).map(p => [p[0], p[1] + 5])); ctx.stroke();
  // pingentes pendurados na beira
  for (let i = 0; i < 6; i++) { const px = -w / 2 + 12 + i * 21, L = 10 + (i * 7) % 12; mglFill(ctx, [[px - 4, h / 2], [px + 4, h / 2], [px, h / 2 + L]], 'rgba(159,230,255,0.9)', '#2a4a66', 1); }
  ctx.restore();
};
// o tranco do Despejo no pouso: a onda rente ao chão
PROJ.mglTranco.draw = (ctx, P, x) => {
  const k = clamp((P.t || 0) / 4, 0, 1);
  ctx.save(); ctx.translate(x, -2); ctx.scale(1, 0.18);
  ctx.strokeStyle = `rgba(242,248,252,${0.9 * (1 - k)})`; ctx.lineWidth = 8; circle(ctx, 0, 0, 40 + k * 70); ctx.stroke();
  ctx.restore();
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: as marcas da lâmina ao andar, o pó da corrida, o Bloco do rival, o degelo pingando, entrada e vitória
  'frame.ice'(F, view) {
    if (!view || !view.S) return;
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0, G0 = typeof G !== 'undefined' ? G : null, O = G0 && G0.M ? G0.M.fighters[1 - F.slot] : null;
    if (F.st === 'walk' && t % 12 === 0 && S.tip && S.tip[1] > -14) Decals.skid(S.tip[0], 16, -F.face);
    if (F.st === 'run' && t % 6 === 0) mglDust(F.x - F.face * 20, -6, 2, 160);
    if (F.mglRasp && t % 3 === 0 && S.tip) { mglFlakes(S.tip[0] + F.face * 10, -10, 3, { dir: F.face > 0 ? -50 : -130, spread: 50, speed: 300, size: 3 }); if (t % 9 === 0) Effects.spawn('mglLine', { x0: S.tip[0] - F.face * 30, x1: S.tip[0] + F.face * 10, life: 0.8 }); }
    if (O && O.mglBloco && O.st === 'frozen') mglEnsureBloco(O.slot);
    if (O && G0.views) mglSlideView(O, G0.views[O.slot]);
    if (typeof mglComboFrame === 'function') mglComboFrame(F, view);
    if (O && O.mglDegeloT > 0 && O.mglDegeloT > 200 && t % 9 === 0) mglDrip(O, G0.views[O.slot]);
    if (F.anim === 'intro') {
      if (F.af === 18 || F.af === 36 || F.af === 54) mglFlakes(S.tip ? S.tip[0] : F.x, S.tip ? S.tip[1] : -100, 12, { dir: -90 - F.face * 60, spread: 60, speed: 420, size: 4 });
      if (F.af === 72) { mglDust(F.x + F.face * 20, -4, 6, 220); Sound.sfx('mglTok', 0.7); }
    }
    if (F.anim === 'victory' && (F.af === 22 || F.af === 42)) mglFlakes(F.x + F.face * 50, -10, 6, { speed: 200, size: 3 });
  },
  'land.ice'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) mglDust(F.x, -4, 5, 220);
  },
  'jump.ice'(F) { mglDust(F.x, -4, 4, 200); },
  'dash.ice'(F) { mglDust(F.x - F.face * 20, -6, 4, 260, F.face > 0 ? 180 : 0, 40); },

  mglTokFx(F, view) { const p = view.S.butt || view.S.hF; Effects.spawn('ring', { p: p.slice(), r0: 4, r1: 30, w: 3, color: '242,248,252', life: 0.12 }); },
  mglLoadFx(F, view) { const p = mglTipOf(view); mglFlakes(p[0], p[1], 5, { dir: -90, spread: 90, speed: 140, size: 3, life: 0.6 }); },
  mglSnowArc(F, view) {
    const S = view.S, p = mglTipOf(view), r = Math.hypot(p[0] - S.sh[0], p[1] - S.sh[1]) || 90;
    Effects.spawn('mglArc', { p: S.sh.slice(), r, face: F.face, a0: -130, a1: 30, w: 20, life: 0.24 });
  },
  mglPushFx(F) { mglDust(F.x - F.face * 30, -6, 5, 300, F.face > 0 ? 180 : 0, 40); },
  mglSnowWall(F) {
    const x = F.x + F.face * 90;
    Effects.spawn('mglPuff', { p: [x, -50], r: 60, n: 9, rise: 10, life: 0.5, vx: F.face * 420 });
    mglFlakes(x, -40, 14, { dir: F.face > 0 ? -20 : -160, spread: 60, speed: 640, size: 4 });
  },
  mglScoopFx(F, view) { const p = mglTipOf(view); mglDust(p[0], -6, 4, 160); },
  mglSnowUp(F, view) { const p = mglTipOf(view); mglFlakes(p[0], p[1], 16, { dir: -90 + F.face * 10, spread: 50, speed: 720, size: 4, grav: 900 }); },
  mglKickFx(F, view) { const p = mglFootOf(view); Effects.spawn('mglPuff', { p, r: 18, n: 3, life: 0.3 }); },
  mglSweepFx(F) { const x = F.x + F.face * 70; Effects.spawn('mglArc', { p: [F.x, -24], r: 100, face: F.face, a0: 170, a1: 10, w: 12, life: 0.2 }); mglDust(x, -6, 5, 260); },
  mglScrapeLine(F, view) {
    const x = F.x + F.face * 40, len = F.mv === 'SN' ? 220 : 120;
    Effects.spawn('mglLine', { x0: x, x1: x + F.face * len, life: 1.2 });
    mglFlakes(x + F.face * len * 0.5, -8, 10, { dir: F.face > 0 ? -60 : -120, spread: 60, speed: 380, size: 3, stagger: 0.12 });
    void view;
  },
  mglPackFx(F, view) { const p = view.S.hB.slice(); Effects.spawn('ring', { p, r0: 26, r1: 4, w: 3, color: '159,230,255', life: 0.14 }); mglFlakes(p[0], p[1], 5, { speed: 160, size: 3 }); },
  mglThrowFx(F) { mglDust(F.x + F.face * 60, -4, 4, 300, F.face > 0 ? 0 : 180, 30); },
  mglDigFx(F, view) {
    const p = mglTipOf(view);
    mglFlakes(p[0], -8, 12, { dir: -90 - F.face * 40, spread: 70, speed: 460, size: 4 });
    Effects.spawn('ring', { p: [p[0], -2], r0: 6, r1: 60, w: 3, squash: 0.25, color: '242,248,252', life: 0.25 });
  },
  mglFountain(F, view) {
    const p = view.S.head.slice();
    mglFlakes(p[0], p[1] - 30, 24, { dir: -90, spread: 70, speed: 820, size: 4.5, grav: 1000 });
    Effects.spawn('mglPuff', { p: [p[0], p[1] - 70], r: 50, n: 7, rise: 40, life: 0.7 });
  },
  mglHookFx(F, view) { const p = mglTipOf(view); Effects.spawn('mglArc', { p: [F.x, -30], r: Math.abs(p[0] - F.x) || 90, face: F.face, a0: 20, a1: 150, w: 10, life: 0.18 }); },
  mglTacadaFx(F, view) {
    const p = mglTipOf(view);
    Effects.spawn('ring', { p, r0: 6, r1: 70, w: 4, color: '242,248,252', life: 0.18 });
    mglFlakes(p[0], p[1], 10, { dir: F.face > 0 ? -20 : -160, spread: 40, speed: 640, size: 3.6 });
    if (mglK4()) Kairos.shot('push', { dir: F.face });
  },
  mglPowderFx(F, view) { const p = mglTipOf(view); Effects.spawn('mglPuff', { p, r: 44, n: 8, life: 0.6, vx: F.face * 160 }); },
  mglDumpFx(F, view) { const p = mglTipOf(view); mglFlakes(p[0], p[1], 18, { dir: 90, spread: 80, speed: 300, size: 4.4, grav: 1200 }); Effects.spawn('mglPuff', { p, r: 40, n: 6, life: 0.5 }); },
  mglQuakeFx(F) {
    Effects.spawn('ring', { p: [F.x, -2], r0: 10, r1: 130, w: 6, squash: 0.2, color: '242,248,252', life: 0.3 });
    mglDust(F.x, -4, 8, 360); Decals.frost(F.x, 120); Camera.shake(7, 0.2);
  },
  mglStepFx(F) { mglDust(F.x - F.face * 10, -4, 2, 120); },
  mglSnowPuff(F, view) { const p = mglTipOf(view); Effects.spawn('mglPuff', { p: [p[0], Math.min(-10, p[1])], r: 30, n: 5, life: 0.4, vx: F.face * 120 }); },
});

// ---------- eventos da mecânica ----------
function mglDrip(D, dv) {
  const h = dv && dv.S ? dv.S.head : [D.x, D.y - 150];
  Particles.burst(PT.DUST, h[0] + (Math.sin(D.mglDegeloT || 0) * 20), h[1] + 20, 1, { dir: 90, spread: 10, speed: 120, size: 3, life: 0.5, alpha: 0.8, grow: 0.6, drag: 0.4, grav: 1400, rgb: MGL_ICE_ARR });
}
Object.assign(FXP.events, {
  // a neve muda de punhado: os montes aparecem ou caem (o desenho e a física são do aparelho)
  mglNeve(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = mglTipOf(v);
    if (e.n > e.from) { mglFlakes(p[0], p[1], 6, { dir: -90, spread: 100, speed: 140, size: 3, life: 0.6 }); mglTag(F.x, F.y - 240, 'NEVE ' + e.n, '#f2f8fc', 22); Sound.sfx('mglPack', 0.5, { pitch: 1 + e.n * 0.1 }); }
  },
  // a neve derrama da pá (golpe grande ou chão)
  mglSpill(e, G) {
    const F = G.M.fighters[e.slot], p = mglTipOf(G.views[e.slot]);
    mglFlakes(p[0], p[1], 10, { dir: 90, spread: 140, speed: 200, size: 4, life: 0.8 });
    void F;
  },
  // o Bloco começa: a neve fecha em volta do rival num estalo
  mglFreeze(e, G) {
    const D = G.M.fighters[e.target];
    mglEnsureBloco(e.target);
    Effects.spawn('mglPuff', { p: [D.x, D.y - 100], r: 80, n: 10, life: 0.4 });
    mglFlakes(D.x, D.y - 100, 20, { spread: 360, speed: 420, size: 4 });
    Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 140, r1: 40, w: 6, color: '159,230,255', life: 0.2 });
    mglTag(D.x, D.y - 250, 'BLOCO', '#9fe6ff', 30);
    if (mglK4()) { Kairos.light(D.x, D.y - 100, [159, 230, 255], 300, 0.4, 0.7); Kairos.shot('bump', { dir: -D.face }); }
    Sound.sfx('mglFreeze', 1);
  },
  // a tacada no Bloco: o estalo da pá e o fardo que sai deslizando
  mglTacada(e, G) {
    mglDust(e.px - e.dir * 30, -4, 6, 280, e.dir > 0 ? 180 : 0, 40);
    if (e.v > 700) Effects.spawn('speedlines', { dir: e.dir, life: 0.3, n: 16, alpha: 0.35 });
    Sound.sfx('mglGlide', clamp(e.v / 1100, 0.4, 1));
    void G;
  },
  // uma racha nova: o vidro trinca
  mglCrack(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('mglCacos', { x: e.px, y: e.py, n: 4 + e.rachas * 2, spread: 200, speed: 320, size: 0.6, life: 0.6 });
    if (e.rachas >= 2) mglTag(D.x, D.y - 240, e.rachas >= 3 ? '' : 'RACHA ' + e.rachas, '#ffffff', 22);
    Sound.sfx('mglCrack', 0.6 + e.rachas * 0.15, { pitch: 1 + e.rachas * 0.12 });
  },
  // a parede devolve: a batida seca e a neve que cai do alto da parede
  mglWall(e, G) {
    const x = e.side * WALL_FACE;
    mglFlakes(x - e.side * 10, -260, 16, { dir: 90, spread: 30, speed: 120, size: 4, grav: 900, life: 1.2 });
    FXP.wallDust(e.side, e.py, 1);
    void G;
  },
  // o estilhaço: o Bloco estoura em cacos, o rival sobe solto
  mglShatter(e, G) {
    const D = G.M.fighters[e.target];
    MGL_HUD.shatter[e.slot] = G.M.frame;
    Effects.spawn('mglCacos', { x: e.px, y: e.py, n: 22, spread: 360, speed: 720, size: 1.2, life: 1.2 });
    Effects.spawn('mglPuff', { p: [e.px, e.py], r: 90, n: 10, life: 0.6 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 20, r1: 220, w: 8, color: '234,246,255', life: 0.35 });
    mglTag(D.x, D.y - 270, 'ESTILHAÇO', '#ffffff', 34);
    if (mglK4()) {
      Kairos.debris('mglCaco', e.px, e.py, 12, { speed: 760, size: 9, spread: 360, color: 0xcfeefc, life: 1.4 });
      Kairos.impactFrame(2, { ink: [18, 14, 11], paper: [226, 244, 252] }); Kairos.wave(e.px, e.py, { amp: 22, r: 340, life: 0.35 }); Kairos.chroma(0.25, 0.18);
    }
    ScreenFX.doFlash(0.25, '226,244,252'); Camera.shake(14, 0.35);
    Sound.sfx('mglShatter', 1);
  },
  // o degelo: a neve esfarela dos ombros e a água pinga (sem estilhaço)
  mglThaw(e, G) {
    const D = G.M.fighters[e.target];
    mglFlakes(D.x, D.y - 120, 14, { dir: 90, spread: 200, speed: 160, size: 4, life: 0.8 });
    Effects.spawn('mglPuff', { p: [D.x, D.y - 90], r: 60, n: 7, life: 0.5 });
    mglTag(D.x, D.y - 240, 'DEGELO', '#cfe9f5', 24);
    Sound.sfx('mglThaw', 0.9);
  },
  // o fim do Bloco por outro caminho (o rival saiu do frozen): o desenho do Bloco some sozinho
  mglBlocoFim(e) { void e; },
  // a pedra bloqueada quebra (o punhado se perde)
  mglPedraQuebra(e) { Effects.spawn('mglCacos', { x: e.px, y: e.py, n: 8, spread: 220, speed: 340, size: 0.7, life: 0.7 }); mglFlakes(e.px, e.py, 10, { speed: 260, size: 3.6 }); Sound.sfx('mglCrunch', 0.6, { pitch: 1.2 }); },
  // a placa do telhado bate no chão e se desfaz
  mglPlacaChao(e) {
    Effects.spawn('mglPuff', { p: [e.px, -20], r: 90, n: 10, life: 0.6 });
    mglFlakes(e.px, -20, 22, { dir: -90, spread: 160, speed: 480, size: 4.5 });
    Effects.spawn('mglCacos', { x: e.px, y: -20, n: 8, dir: -90, spread: 160, speed: 380, size: 0.7, life: 0.8 });
    Camera.shake(8, 0.25); Sound.sfx('mglCrunch', 0.9);
  },
  // Recolher a Pedra: o Bloco volta deslizando
  mglRecolhe(e, G) { mglDust(e.px, -4, 5, 200); Sound.sfx('mglGlide', 0.6, { pitch: 0.85 }); void G; },
  // Vira-Pedra: a pazada de gente por cima do ombro; com punhado, um rastro azul (vai cair em Bloco)
  mglVira(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = mglTipOf(v);
    Effects.spawn('mglArc', { p: v.S.sh.slice(), r: Math.hypot(p[0] - v.S.sh[0], p[1] - v.S.sh[1]) || 90, face: -F.face, a0: -60, a1: -170, w: 22, life: 0.26 });
    if (e.carga) Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 70, w: 4, color: '159,230,255', life: 0.3 });
    Sound.sfx('mglCrunch', 0.7);
  },
});
