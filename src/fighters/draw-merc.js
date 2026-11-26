// The Ember Crucible — Azougue, o Alquimista Líquido: desenho do corpo, sobretudo de mercúrio, alambique, arma moldada e HUD.
// Tudo tem contorno firme de nanquim (#10131a) + bandas de reflexo especular (branco puro, prata fria e horizonte cromo
// escuro #29303d/#4e586b) para nunca sumir em fundo claro nem no escuro, a 100% ou 30% de escala. Zero poça no chão.
'use strict';

function mrcFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function mrcSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}
const mrcMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function mrcGlow(ctx, p, r, a, rgb = MRC_CHROME_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}

function mrcRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = mrcSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]);
    R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}

// cor alquímica ativa (Rubedo > Transmutação > último reagente > cinábrio padrão)
function mrcCoreTint(F, ex) {
  if (ex && ex.rubW > 0.35) return { hex: MRC_GOLD, hi: '#fff6c4', rgb: MRC_GOLD_RGB, sec: MRC_CINNABAR };
  const tr = F && F.mrcTransT > 0 ? F.mrcTrans : 0;
  if (tr > 0) return { hex: MRC_TRANS_HEX[tr], hi: '#ffffff', rgb: MRC_TRANS_RGB[tr], sec: MRC_CINNABAR };
  const fl = F && F.mrcFlask;
  if (fl && fl.length > 0) {
    const r = fl[fl.length - 1];
    return { hex: MRC_REAG_HEX[r], hi: '#ffffff', rgb: MRC_REAG_RGB[r], sec: r === 1 ? MRC_CINNABAR : MRC_CHROME };
  }
  return { hex: MRC_CINNABAR, hi: '#ff9b8f', rgb: MRC_CINN_RGB, sec: MRC_CHROME };
}

// ---------- sobretudo longo e aba frontal de mercúrio líquido (look.cloth) ----------
function mrcClothBy(view, kind) { return (view.cloths || []).find(c => c.cfg.mrc === kind); }

function mrcDrawCoat(ctx, view, cl, s, vis, look, ex, isFront) {
  if (!cl || !cl.ready || vis <= 0.01) return;
  const shift = view.shakeX || 0, cols = cl.cols, rows = cl.rows;
  const raw = cl.outline(shift);
  if (raw.length < 4) return;
  const out = catmullPts(raw, 2);
  const M = look.mrc, rub = ex ? ex.rubW : 0;
  const top = [cl.x[cl.idx(0, 0)] + shift, cl.y[cl.idx(0, 0)]];
  const bot = [cl.x[cl.idx(cols >> 1, rows - 1)] + shift, cl.y[cl.idx(cols >> 1, rows - 1)]];

  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  // contorno externo grosso de nanquim (garante contraste total contra céu branco/neve)
  poly(ctx, out); ctx.closePath();
  ctx.strokeStyle = M.ink;
  ctx.lineWidth = (isFront ? 3.8 : 4.8) * s;
  ctx.stroke();

  // degradê cromado de múltiplas bandas (céu claro -> horizonte escuro -> reflexo metálico -> barra densa)
  const g = ctx.createLinearGradient(top[0], top[1], bot[0] + 0.01, bot[1] + 0.01);
  if (rub > 0.25) {
    g.addColorStop(0, '#fff4c2');
    g.addColorStop(0.28, '#f0c259');
    g.addColorStop(0.5, '#592329');
    g.addColorStop(0.76, '#ffdf7d');
    g.addColorStop(1, '#3b1c24');
  } else {
    g.addColorStop(0, M.chromeHi);
    g.addColorStop(0.26, M.chrome);
    g.addColorStop(0.48, M.shade);
    g.addColorStop(0.72, '#d3dfef');
    g.addColorStop(1, M.deep);
  }
  ctx.fillStyle = g;
  ctx.fill();

  // luz e sombra líquida por coluna interna + símbolo alquímico na capa de trás
  ctx.save();
  ctx.clip();
  for (let c = 1; c < cols - 1; c++) {
    const col = catmullPts(cl.column(c, shift), 2);
    ctx.strokeStyle = rub > 0.3 ? 'rgba(64,18,22,0.52)' : 'rgba(28,35,48,0.55)';
    ctx.lineWidth = 3.0 * s;
    poly(ctx, col); ctx.stroke();
    ctx.strokeStyle = rub > 0.3 ? 'rgba(255,246,196,0.75)' : 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.3 * s;
    poly(ctx, col.map(p => [p[0] + 2.2 * s, p[1] - 1 * s])); ctx.stroke();
  }
  // selo alquímico gravado no meio do sobretudo (círculo e triângulo de Mercúrio/Ouro)
  if (!isFront && cols >= 4 && rows >= 6) {
    const mc = cols >> 1, mr = 4;
    const ci = cl.idx(mc, mr), ni = cl.idx(mc, mr + 1);
    const qx = cl.x[ci] + shift, qy = cl.y[ci];
    const ang = Math.atan2(cl.y[ni] - qy, cl.x[ni] + shift - qx) - Math.PI / 2;
    ctx.save();
    ctx.translate(qx, qy); ctx.rotate(ang);
    ctx.strokeStyle = rub > 0.3 ? M.goldHi : M.bronze;
    ctx.lineWidth = 1.6 * s;
    circle(ctx, 0, 0, 11 * s); ctx.stroke();
    poly(ctx, [[0, -9 * s], [8 * s, 6 * s], [-8 * s, 6 * s], [0, -9 * s]]); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // acabamento de nanquim nítido + barra viva com gotas presas na borda do manto
  poly(ctx, out); ctx.closePath();
  ctx.strokeStyle = M.ink; ctx.lineWidth = (isFront ? 2.0 : 2.4) * s; ctx.stroke();

  const hem = [];
  for (let c = 0; c < cols; c++) hem.push([cl.x[cl.idx(c, rows - 1)] + shift, cl.y[cl.idx(c, rows - 1)]]);
  const hemPts = catmullPts(hem, 2);
  ctx.strokeStyle = rub > 0.3 ? M.gold : M.bronze;
  ctx.lineWidth = 2.2 * s;
  poly(ctx, hemPts); ctx.stroke();
  // gotículas esféricas de azougue na barra do manto (presas ao tecido, nunca no chão)
  for (let i = 1; i < hemPts.length - 1; i += 2) {
    const p = hemPts[i], br = (2.4 + (i % 2) * 0.9) * s;
    ctx.fillStyle = rub > 0.3 ? M.goldHi : M.chromeHi;
    circle(ctx, p[0], Math.min(-3, p[1] + 1.5 * s), br); ctx.fill();
    ctx.strokeStyle = M.ink; ctx.lineWidth = 1.2 * s; ctx.stroke();
  }
  ctx.restore();
}

// ---------- dois tentáculos líquidos de mercúrio ----------
function mrcDrawTentacle(ctx, rope, s, vis, look, ex, w0) {
  if (!rope || !rope.ready) return;
  const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 2), n = pts.length;
  if (n < 3) return;
  const M = look.mrc, rub = ex ? ex.rubW : 0, tint = mrcCoreTint(ex ? ex.F : null, ex);
  ctx.save(); ctx.globalAlpha = vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const rb = mrcRibbon(pts, w0 * s, 3.0 * s, 2.2 * s);
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]);
  g.addColorStop(0, M.shade);
  g.addColorStop(0.45, rub > 0.3 ? M.gold : M.chrome);
  g.addColorStop(1, rub > 0.3 ? M.cinnabar : M.chromeHi);
  mrcFill(ctx, rb.outline, g, M.ink, 1.9 * s);
  ctx.strokeStyle = M.chromeHi; ctx.lineWidth = 1.4 * s;
  poly(ctx, pts.slice(1, n - 1)); ctx.stroke();
  // gota bulbosa na ponta do tentáculo
  const tip = pts[n - 1], pre = pts[n - 2], ang = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]);
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(2 * s, 0, 5.2 * s, 3.4 * s, 0, 0, TAU);
  ctx.fillStyle = tint.hex; ctx.fill();
  ctx.strokeStyle = M.ink; ctx.lineWidth = 1.5 * s; ctx.stroke();
  ctx.fillStyle = '#ffffff'; circle(ctx, 2.5 * s, -1 * s, 1.3 * s); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// ---------- cinco esferas de cromo em órbita ----------
function mrcDrawOrbs(ctx, ex, front, s, vis, look) {
  if (!ex || !ex.orbs.ready) return;
  const M = look.mrc, rub = ex.rubW, tint = mrcCoreTint(ex.F, ex);
  const fl = ex.F && ex.F.mrcFlask ? ex.F.mrcFlask : null;
  for (let i = 0; i < ex.orbs.items.length; i++) {
    const q = ex.orbs.items[i];
    if ((q.depth >= 0) !== front) continue;
    const tr = ex.trails[i], sc = (front ? 1 : 0.84) * s;
    ctx.save(); ctx.globalAlpha = vis * (front ? 1 : 0.86);
    for (let k = 0; k < tr.length - 1; k += 2) {
      const a = (k / tr.length) * 0.38;
      ctx.fillStyle = `rgba(${rub > 0.3 ? MRC_GOLD_RGB : MRC_CHROME_RGB},${a})`;
      circle(ctx, tr[k][0], tr[k][1], (1.3 + k * 0.25) * sc); ctx.fill();
    }
    const r = (5.6 + (i % 2) * 0.9 + rub * 1.1) * sc;
    // as duas primeiras esferas refletem os reagentes carregados no frasco!
    const reagCol = fl && i < fl.length ? MRC_REAG_HEX[fl[i]] : (rub > 0.3 ? M.gold : M.chrome);
    ctx.fillStyle = M.deep; circle(ctx, q.x, q.y, r); ctx.fill();
    // metade superior espelhada
    ctx.beginPath(); ctx.arc(q.x, q.y, r * 0.92, Math.PI * 0.95, Math.PI * 2.15);
    ctx.fillStyle = reagCol; ctx.fill();
    ctx.strokeStyle = M.ink; ctx.lineWidth = 1.7 * sc;
    circle(ctx, q.x, q.y, r); ctx.stroke();
    // núcleo e brilho especular
    ctx.fillStyle = fl && i < fl.length ? '#ffffff' : tint.hex;
    circle(ctx, q.x + 0.6 * sc, q.y + 0.8 * sc, r * 0.28); ctx.fill();
    ctx.fillStyle = '#ffffff';
    circle(ctx, q.x - r * 0.32, q.y - r * 0.34, r * 0.26); ctx.fill();
    ctx.restore();
  }
}

// ---------- pernas e botas alquímicas ----------
function mrcLeg(ctx, S, knee, foot, s, back, look, ex) {
  const M = look.mrc, hip = S.hip, rub = ex ? ex.rubW : 0;
  const shin = mrcMix(knee, foot, 0.32);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // coxa em tecido escuro com vinco metálico
  ctx.strokeStyle = M.ink; ctx.lineWidth = 15.5 * s; poly(ctx, [hip, knee]); ctx.stroke();
  ctx.strokeStyle = back ? '#171c26' : M.vest; ctx.lineWidth = 12 * s; poly(ctx, [hip, knee]); ctx.stroke();
  ctx.strokeStyle = back ? M.shade : M.chromeMid; ctx.lineWidth = 2.0 * s;
  poly(ctx, [mrcMix(hip, knee, 0.15), mrcMix(hip, knee, 0.88)]); ctx.stroke();
  // caneleira/bota longa de couro escuro e placa frontal de cromo + fivelas de bronze
  ctx.strokeStyle = M.ink; ctx.lineWidth = 14.5 * s; poly(ctx, [knee, foot]); ctx.stroke();
  ctx.strokeStyle = back ? '#141821' : M.boot; ctx.lineWidth = 11 * s; poly(ctx, [knee, foot]); ctx.stroke();
  ctx.strokeStyle = rub > 0.3 ? M.gold : (back ? M.shade : M.chrome); ctx.lineWidth = 3.2 * s;
  poly(ctx, [shin, mrcMix(knee, foot, 0.86)]); ctx.stroke();
  // joelheira cromada e fivela de bronze
  ctx.fillStyle = rub > 0.3 ? M.gold : M.chrome;
  circle(ctx, knee[0], knee[1], 5.2 * s); ctx.fill();
  ctx.strokeStyle = M.ink; ctx.lineWidth = 1.5 * s; ctx.stroke();
  const bk = mrcMix(knee, foot, 0.52), bw = mrcSide(knee, foot, 5.5 * s);
  ctx.strokeStyle = M.bronze; ctx.lineWidth = 2.2 * s;
  poly(ctx, [[bk[0] + bw[0], bk[1] + bw[1]], [bk[0] - bw[0], bk[1] - bw[1]]]); ctx.stroke();
  // bota pontiaguda com biqueira cromada
  const f = Math.sign(S.face) || 1;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  mrcFill(ctx, [[-8, -11], [-9, -2], [-2, 0], [18, 0], [22, -3], [14, -8], [4, -11]], back ? '#151922' : M.boot, M.ink, 1.7);
  mrcFill(ctx, [[9, -7], [18, 0], [22, -3], [14, -8]], rub > 0.3 ? M.gold : M.chrome, M.ink, 1.2);
  ctx.restore();
}

// ---------- tronco, gola traseira de vidro/bronze e REDOMA DE ALAMBIQUE NO PEITO ----------
function mrcCollarBack(ctx, S, fr, look, ex) {
  const s = S.R.s, M = look.mrc, N = S.neck, ka = fr.fa, rub = ex ? ex.rubW : 0;
  const at = (u, n) => [N[0] + fr.ux * u * s + fr.nx * n * s * ka, N[1] + fr.uy * u * s + fr.ny * n * s * ka];
  // gola alta arqueada de vidro alquímico e nervuras de bronze atrás da cabeça
  const pts = [at(-4, -12), at(20, -24), at(28, -8), at(25, 12), at(14, 18), at(-4, 10)];
  ctx.save();
  mrcFill(ctx, pts, rub > 0.3 ? 'rgba(255,215,110,0.42)' : 'rgba(195,232,252,0.45)', M.ink, 2.2 * s);
  ctx.strokeStyle = rub > 0.3 ? M.gold : M.bronze; ctx.lineWidth = 2.4 * s;
  poly(ctx, [at(-2, -11), at(20, -23), at(27, -8), at(24, 11)]); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1 * s;
  poly(ctx, [at(18, -20), at(25, -7)]); ctx.stroke();
  ctx.restore();
}

function mrcTorso(ctx, S, fr, look, ex) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa, M = look.mrc;
  const F = ex ? ex.F : null, rub = ex ? ex.rubW : 0, tint = mrcCoreTint(F, ex), t = ex ? ex.t : 0;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];

  // colete alquímico estruturado com ombreiras de cromo e cintas de bronze
  const body = [
    at(T * 1.02, -tw * 0.56), at(T * 0.86, -tw * 0.78), at(T * 0.48, -tw * 0.62), at(T * 0.12, -tw * 0.58),
    at(-6 * s, -tw * 0.62), at(-6 * s, tw * 0.62), at(T * 0.16, tw * 0.56), at(T * 0.56, tw * 0.72),
    at(T * 0.88, tw * 0.72), at(T * 1.02, tw * 0.46),
  ];
  mrcFill(ctx, body, M.vest, M.ink, 2.2 * s);
  // lapela metálica cromada na frente do peito
  mrcFill(ctx, [at(T * 0.98, tw * 0.44), at(T * 0.86, tw * 0.7), at(T * 0.3, tw * 0.62), at(T * 0.3, tw * 0.08), at(T * 0.94, tw * 0.05)],
    rub > 0.3 ? M.gold : M.chromeMid, M.ink, 1.4 * s);
  // cintas cruzadas de bronze segurando o alambique
  ctx.strokeStyle = M.ink; ctx.lineWidth = 4.4 * s;
  poly(ctx, [at(T * 0.94, -tw * 0.55), at(T * 0.34, tw * 0.56)]); ctx.stroke();
  ctx.strokeStyle = M.bronze; ctx.lineWidth = 2.4 * s;
  poly(ctx, [at(T * 0.94, -tw * 0.55), at(T * 0.34, tw * 0.56)]); ctx.stroke();

  // cinto alquímico de bronze e fivela cromada
  const belt = [at(8 * s, -tw * 0.68), at(8 * s, tw * 0.68), at(-6 * s, tw * 0.66), at(-6 * s, -tw * 0.66)];
  mrcFill(ctx, belt, M.bronzeDark, M.ink, 1.7 * s);
  ctx.strokeStyle = M.bronze; ctx.lineWidth = 2.0 * s;
  poly(ctx, [at(2 * s, -tw * 0.64), at(2 * s, tw * 0.64)]); ctx.stroke();

  // REDOMA DE ALAMBIQUE NO PEITO: ampola circular de vidro com menisco vivo dos reagentes!
  const ac = at(T * 0.64, tw * 0.24), ar = 10.2 * s;
  mrcGlow(ctx, ac, ar * (2.2 + rub * 1.2), 0.45 + rub * 0.4, tint.rgb);
  // aro de bronze e fundo escuro da redoma
  ctx.fillStyle = M.ink; circle(ctx, ac[0], ac[1], ar + 2.0 * s); ctx.fill();
  ctx.fillStyle = '#141924'; circle(ctx, ac[0], ac[1], ar); ctx.fill();
  // líquido reagente ondulando dentro da redoma (mostra até 2 camadas de reagentes ou a cor da transmutação/Rubedo)
  ctx.save();
  circle(ctx, ac[0], ac[1], ar * 0.9); ctx.clip();
  const fl = F && F.mrcFlask ? F.mrcFlask : null;
  const lvl = rub > 0.3 ? 0.85 : (F && F.mrcTransT > 0 ? 0.78 : fl && fl.length ? 0.38 + fl.length * 0.25 : 0.48);
  const wy = ac[1] + ar * (1 - lvl * 2), slosh = Math.sin(t * 0.16) * 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(ac[0] - ar * 1.2, wy + slosh);
  ctx.quadraticCurveTo(ac[0], wy - 2.5 * s - slosh, ac[0] + ar * 1.2, wy - slosh);
  ctx.lineTo(ac[0] + ar * 1.2, ac[1] + ar * 1.3);
  ctx.lineTo(ac[0] - ar * 1.2, ac[1] + ar * 1.3);
  ctx.closePath();
  ctx.fillStyle = fl && fl.length === 1 ? MRC_REAG_HEX[fl[0]] : tint.hex;
  ctx.fill();
  if (fl && fl.length >= 2) {
    ctx.fillStyle = MRC_REAG_HEX[fl[1]];
    ctx.fillRect(ac[0] - ar, ac[1] + ar * 0.15, ar * 2, ar);
  }
  // bolhas subindo na redoma
  ctx.fillStyle = '#ffffff';
  for (let b = 0; b < 2; b++) {
    const bu = ((t * 0.04 + b * 0.5) % 1);
    circle(ctx, ac[0] + (b ? 2.6 : -2.2) * s, ac[1] + ar * 0.6 - bu * ar * 1.1, 1.3 * s); ctx.fill();
  }
  ctx.restore();
  // gargalo superior do alambique + aro de bronze + reflexo curvo do vidro
  const neckTop = [ac[0] + fr.ux * (ar + 3.5 * s), ac[1] + fr.uy * (ar + 3.5 * s)];
  ctx.strokeStyle = M.bronze; ctx.lineWidth = 4.2 * s;
  poly(ctx, [[ac[0] + fr.ux * ar * 0.85, ac[1] + fr.uy * ar * 0.85], neckTop]); ctx.stroke();
  ctx.strokeStyle = M.bronze; ctx.lineWidth = 2.0 * s;
  circle(ctx, ac[0], ac[1], ar); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.arc(ac[0], ac[1], ar * 0.72, -Math.PI * 0.85, -Math.PI * 0.25); ctx.stroke();
}

// ---------- cabeça lisa de cromo espelhado + núcleo de cinábrio vermelho + aba frontal da gola ----------
function mrcHead(ctx, S, fr, ex, look) {
  const hr = S.R.hr, c = S.head, f = fr.f, s = S.R.s, M = look.mrc;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const rub = ex ? ex.rubW : 0;

  // pescoço cromado articulado
  ctx.lineCap = 'round';
  ctx.strokeStyle = M.ink; ctx.lineWidth = 11 * s; poly(ctx, [S.neck, mrcMix(S.neck, c, 0.65)]); ctx.stroke();
  ctx.strokeStyle = M.shade; ctx.lineWidth = 7.5 * s; poly(ctx, [S.neck, mrcMix(S.neck, c, 0.65)]); ctx.stroke();

  // esfera lisa de cromo espelhado (sem boca/nariz humanos: homúnculo alquímico puro!)
  ctx.save();
  circle(ctx, c[0], c[1], hr);
  const g = ctx.createLinearGradient(c[0] - ux * hr, c[1] - uy * hr, c[0] + ux * hr, c[1] + uy * hr);
  if (rub > 0.3) {
    g.addColorStop(0, '#3a1a22'); g.addColorStop(0.42, M.gold); g.addColorStop(0.68, '#7a2520'); g.addColorStop(1, '#fff7cc');
  } else {
    g.addColorStop(0, M.deep); g.addColorStop(0.38, M.shade); g.addColorStop(0.55, M.chrome); g.addColorStop(1, M.chromeHi);
  }
  ctx.fillStyle = g; ctx.fill();
  // faixa escura de horizonte refletida no cromo + brilho curvo superior branco
  ctx.save(); ctx.clip();
  const hBand = [at(-0.08, -1.1), at(0.18, -1.1), at(0.06, 1.1), at(-0.24, 1.1)];
  mrcFill(ctx, hBand, rub > 0.3 ? 'rgba(70,20,24,0.65)' : 'rgba(34,42,56,0.72)', null);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(at(0.56, -0.18)[0], at(0.56, -0.18)[1], hr * 0.42, hr * 0.16, Math.atan2(uy, ux) - 0.3, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = M.ink; ctx.lineWidth = 2.5 * s; circle(ctx, c[0], c[1], hr); ctx.stroke();

  // OLHO / NÚCLEO DE CINÁBRIO VERMELHO (#e03428) engastado na frente do rosto espelhado
  const eye = at(0.08, 0.56);
  mrcGlow(ctx, eye, hr * 0.72, 0.65 + rub * 0.35, rub > 0.3 ? MRC_GOLD_RGB : MRC_CINN_RGB);
  // losango/amêndoa de engaste escuro + pedra viva de cinábrio
  const ew = 0.32, eh = 0.2;
  mrcFill(ctx, [
    [eye[0] - nx * hr * ew, eye[1] - ny * hr * ew],
    [eye[0] + ux * hr * eh, eye[1] + uy * hr * eh],
    [eye[0] + nx * hr * (ew + 0.08), eye[1] + ny * hr * (ew + 0.08)],
    [eye[0] - ux * hr * eh, eye[1] - uy * hr * eh],
  ], M.ink, null);
  ctx.fillStyle = rub > 0.3 ? M.gold : M.cinnabar;
  circle(ctx, eye[0] + nx * hr * 0.04, eye[1] + ny * hr * 0.04, hr * 0.17); ctx.fill();
  ctx.fillStyle = rub > 0.3 ? '#ffffff' : M.cinnabarHi;
  circle(ctx, eye[0] + nx * hr * 0.08 + ux * hr * 0.04, eye[1] + ny * hr * 0.08 + uy * hr * 0.04, hr * 0.07); ctx.fill();

  // gola dianteira baixa de bronze e vidro no queixo/clavícula
  const gc = [S.neck[0] + nx * 10 * s, S.neck[1] + ny * 10 * s];
  mrcFill(ctx, [
    [S.neck[0] - nx * 8 * s, S.neck[1] - ny * 8 * s],
    [S.neck[0] + ux * 9 * s - nx * 5 * s, S.neck[1] + uy * 9 * s - ny * 5 * s],
    [gc[0] + ux * 5 * s, gc[1] + uy * 5 * s],
    [gc[0] - ux * 3 * s, gc[1] - uy * 3 * s],
  ], 'rgba(210,240,255,0.55)', M.ink, 1.6 * s);
  ctx.strokeStyle = M.bronze; ctx.lineWidth = 1.6 * s;
  poly(ctx, [[S.neck[0] + ux * 8 * s - nx * 5 * s, S.neck[1] + uy * 8 * s - ny * 5 * s], [gc[0] + ux * 5 * s, gc[1] + uy * 5 * s]]);
  ctx.stroke();
  ctx.restore();
}

// ---------- braços cromados e ARMA MOLDADA DE MERCÚRIO (S.hF -> S.sigil) ----------
function mrcArm(ctx, sh, el, hand, s, back, look, ex, hasMorph) {
  const M = look.mrc, rub = ex ? ex.rubW : 0;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // braço e antebraço de cromo líquido com contorno grosso de nanquim
  ctx.strokeStyle = M.ink; ctx.lineWidth = 13.5 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  ctx.strokeStyle = back ? M.deep : M.shade; ctx.lineWidth = 9.6 * s; poly(ctx, [sh, el, hand]); ctx.stroke();
  ctx.strokeStyle = rub > 0.3 ? M.gold : (back ? M.chromeMid : M.chrome); ctx.lineWidth = 5.4 * s;
  poly(ctx, [sh, el, hand]); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6 * s;
  poly(ctx, [mrcMix(sh, el, 0.15), el, mrcMix(el, hand, 0.82)]); ctx.stroke();

  // ombreira de bronze e vidro
  const cap = mrcMix(sh, el, 0.14);
  ctx.fillStyle = back ? M.bronzeDark : M.bronze;
  circle(ctx, cap[0], cap[1], 6.8 * s); ctx.fill();
  ctx.strokeStyle = M.ink; ctx.lineWidth = 1.6 * s; ctx.stroke();

  // se o braço da frente está moldado em arma (S.sigil), a mão funde direto na lâmina/agulha/maça
  if (!hasMorph) {
    const hx = hand[0] - el[0], hy = hand[1] - el[1], ang = Math.atan2(hy, hx);
    ctx.translate(hand[0], hand[1]); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(2.5 * s, 0, 6.8 * s, 4.4 * s, 0, 0, TAU);
    ctx.fillStyle = rub > 0.3 ? M.gold : M.chrome; ctx.fill();
    ctx.strokeStyle = M.ink; ctx.lineWidth = 1.6 * s; ctx.stroke();
    ctx.fillStyle = '#ffffff'; circle(ctx, 3 * s, -1.2 * s, 1.6 * s); ctx.fill();
  }
  ctx.restore();
}

// molda o braço da frente em LÂMINA (aux < 0.38), AGULHA-LANÇA (0.38..0.72) ou MAÇA DE AMÁLGAMA (> 0.72) até S.sigil!
function mrcMorphWeapon(ctx, S, s, look, ex) {
  if (!S.sigil) return;
  const a = S.hF, b = S.sigil, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 5) return;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const aux = S.P[PX.aux], rub = ex ? ex.rubW : 0, M = look.mrc;
  const tint = mrcCoreTint(ex ? ex.F : null, ex);
  const root = mrcMix(S.eF, a, 0.55);

  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(root[0], root[1], b[0], b[1]);
  g.addColorStop(0, M.shade);
  g.addColorStop(0.45, rub > 0.3 ? M.gold : M.chrome);
  g.addColorStop(1, '#ffffff');

  if (aux > 0.72) {
    // MAÇA / MALHO DE AMÁLGAMA: haste grossa + cabeça facetada pesada em S.sigil
    ctx.strokeStyle = M.ink; ctx.lineWidth = 11 * s; poly(ctx, [root, b]); ctx.stroke();
    ctx.strokeStyle = g; ctx.lineWidth = 7.2 * s; poly(ctx, [root, b]); ctx.stroke();
    const hc = mrcMix(a, b, 0.78), rL = 18 * s, rW = 14 * s;
    const head = [
      [hc[0] - ux * rL * 0.7 + nx * rW * 0.55, hc[1] - uy * rL * 0.7 + ny * rW * 0.55],
      [hc[0] + nx * rW, hc[1] + ny * rW],
      [b[0] + ux * 6 * s + nx * rW * 0.45, b[1] + uy * 6 * s + ny * rW * 0.45],
      [b[0] + ux * 11 * s, b[1] + uy * 11 * s],
      [b[0] + ux * 6 * s - nx * rW * 0.45, b[1] + uy * 6 * s - ny * rW * 0.45],
      [hc[0] - nx * rW, hc[1] - ny * rW],
      [hc[0] - ux * rL * 0.7 - nx * rW * 0.55, hc[1] - uy * rL * 0.7 - ny * rW * 0.55],
    ];
    mrcFill(ctx, head, g, M.ink, 2.4 * s);
    // bisel escuro interno e núcleo rubro/ouro
    mrcFill(ctx, [
      [hc[0] - ux * 6 * s, hc[1] - uy * 6 * s],
      [hc[0] + nx * rW * 0.55, hc[1] + ny * rW * 0.55],
      [b[0] + ux * 5 * s, b[1] + uy * 5 * s],
      [hc[0] - nx * rW * 0.55, hc[1] - ny * rW * 0.55],
    ], M.shade, null);
    ctx.fillStyle = tint.hex; circle(ctx, hc[0], hc[1], 4.2 * s); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0 * s;
    poly(ctx, [[hc[0] + nx * rW * 0.85, hc[1] + ny * rW * 0.85], [b[0] + ux * 9 * s, b[1] + uy * 9 * s]]); ctx.stroke();
  } else if (aux >= 0.38) {
    // AGULHA / LANÇA DE AZOUGUE: cone longo espelhado ultra-afiado com anéis líquidos na guarda
    const guard = a, w = 8.8 * s, tip = [b[0] + ux * 8 * s, b[1] + uy * 8 * s];
    const needle = [
      [root[0] + nx * 4.5 * s, root[1] + ny * 4.5 * s],
      [guard[0] + nx * w, guard[1] + ny * w],
      tip,
      [guard[0] - nx * w, guard[1] - ny * w],
      [root[0] - nx * 4.5 * s, root[1] - ny * 4.5 * s],
    ];
    mrcFill(ctx, needle, g, M.ink, 2.3 * s);
    // metade de sombra metálica e fio branco central
    mrcFill(ctx, [guard, tip, [guard[0] - nx * w * 0.82, guard[1] - ny * w * 0.82]], M.shade, null);
    poly(ctx, needle); ctx.closePath(); ctx.strokeStyle = M.ink; ctx.lineWidth = 2.1 * s; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0 * s; poly(ctx, [guard, tip]); ctx.stroke();
    ctx.strokeStyle = tint.hex; ctx.lineWidth = 2.2 * s;
    poly(ctx, [[guard[0] + nx * w * 1.15, guard[1] + ny * w * 1.15], [guard[0] - nx * w * 1.15, guard[1] - ny * w * 1.15]]);
    ctx.stroke();
  } else {
    // LÂMINA CURVA ESPELHADA: cimitarra fluida de mercúrio com dorso escuro e fio branco reluzente
    const f = Math.sign(S.face) || 1, bow = f * 13 * s;
    const m1 = [lerp(a[0], b[0], 0.45) + nx * bow, lerp(a[1], b[1], 0.45) + ny * bow];
    const m2 = [lerp(a[0], b[0], 0.55) - nx * bow * 0.35, lerp(a[1], b[1], 0.55) - ny * bow * 0.35];
    const tip = [b[0] + ux * 7 * s, b[1] + uy * 7 * s];
    ctx.beginPath();
    ctx.moveTo(root[0] + nx * 4.5 * s, root[1] + ny * 4.5 * s);
    ctx.quadraticCurveTo(m1[0], m1[1], tip[0], tip[1]);
    ctx.quadraticCurveTo(m2[0], m2[1], root[0] - nx * 4.5 * s, root[1] - ny * 4.5 * s);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = M.ink; ctx.lineWidth = 2.3 * s; ctx.stroke();
    // vinco de cinábrio/ouro e fio especular branco
    ctx.strokeStyle = tint.hex; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(lerp(m1[0], m2[0], 0.5), lerp(m1[1], m2[1], 0.5), tip[0], tip[1]); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0 * s;
    ctx.beginPath(); ctx.moveTo(root[0] + nx * 4 * s, root[1] + ny * 4 * s); ctx.quadraticCurveTo(m1[0], m1[1], tip[0], tip[1]); ctx.stroke();
  }
  ctx.restore();
}

// casulo esférico cromado durante Peso de Chumbo (JSD)
function mrcDrawSphereShell(ctx, S, F, s, look, ex) {
  if (!F || F.mv !== 'JSD' || F.st !== 'attack' || F.mf < 6) return;
  const c = mrcChest(S), R = 36 * s, M = look.mrc;
  ctx.save(); ctx.globalAlpha = 0.88;
  const g = ctx.createRadialGradient(c[0] - 10 * s, c[1] - 12 * s, 4 * s, c[0], c[1], R);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, ex && ex.rubW > 0.3 ? M.gold : M.chrome);
  g.addColorStop(0.78, M.shade); g.addColorStop(1, M.deep);
  ctx.fillStyle = g; circle(ctx, c[0], c[1], R); ctx.fill();
  ctx.strokeStyle = M.ink; ctx.lineWidth = 2.8 * s; ctx.stroke();
  ctx.restore();
}

// ---------- HUD: Redoma com 2 círculos de reagente + barra ativa + 3 estrelas da Grande Obra ----------
function mrcHudReag(ctx, x, y, r, kind) {
  ctx.fillStyle = kind ? MRC_REAG_HEX[kind] : 'rgba(220,235,255,0.12)';
  circle(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = kind ? '#ffffff' : 'rgba(220,235,255,0.45)';
  ctx.lineWidth = 1.3; circle(ctx, x, y, r); ctx.stroke();
  if (!kind) return;
  ctx.strokeStyle = MRC_INK; ctx.lineWidth = 1.2;
  if (kind === 1) { poly(ctx, [[x, y - r * 0.55], [x + r * 0.5, y + r * 0.42], [x - r * 0.5, y + r * 0.42], [x, y - r * 0.55]]); ctx.stroke(); }
  else if (kind === 2) { circle(ctx, x, y + r * 0.08, r * 0.38); ctx.stroke(); }
  else { poly(ctx, [[x - r * 0.55, y], [x + r * 0.55, y]]); ctx.stroke(); circle(ctx, x, y, r * 0.36); ctx.stroke(); }
}

function mrcHudStar(ctx, x, y, r, lit, rub) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r * 0.42 : r;
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  mrcFill(ctx, pts, lit ? (rub ? '#ff5238' : MRC_GOLD) : 'rgba(220,235,255,0.16)', lit ? '#fff4ba' : 'rgba(220,235,255,0.35)', 1);
}

Object.assign(MRC_DEF.look, {
  attach: mrcAttach,
  hudLabel(M, F) {
    if (F.mrcFlask === undefined) return null;
    if (F.mrcRubedoT > 0) return { text: 'RUBEDO!', color: MRC_GOLD };
    if (F.mrcTransT > 0 && F.mrcTrans > 0) return { text: MRC_TRANS_NAMES[F.mrcTrans], color: MRC_TRANS_HEX[F.mrcTrans] };
    if (F.mrcFlask.length === 1) {
      const r = F.mrcFlask[0];
      return { text: r === 1 ? 'ENXOFRE 🜂' : r === 2 ? 'MERCÚRIO ☿' : 'SAL 🜔', color: MRC_REAG_HEX[r] };
    }
    const done = mrcPopBits(F.mrcMask || 0);
    return { text: done > 0 ? `OBRA ${done}/3` : 'ALAMBIQUE', color: '#d6e2f2' };
  },
  hudDraw(ctx, M, F, B) {
    if (F.mrcFlask === undefined) return;
    const K = B.K, left = B.side === 0, pw = Math.min(B.w * 0.76, 232 * K), ph = 18 * K;
    const x0 = left ? B.x : B.x + B.w - pw, iy = B.y + B.h + 12 * K;
    ctx.save();
    ctx.fillStyle = 'rgba(10,13,20,0.86)';
    ctx.fillRect(x0, iy - ph / 2, pw, ph);
    ctx.strokeStyle = F.mrcRubedoT > 0 ? MRC_GOLD : 'rgba(184,137,70,0.8)';
    ctx.lineWidth = 1.3 * K;
    ctx.strokeRect(x0, iy - ph / 2, pw, ph);

    // 2 círculos de reagente na redoma (Enxofre, Mercúrio, Sal)
    const dir = left ? 1 : -1, rx0 = left ? x0 + 11 * K : x0 + pw - 11 * K;
    mrcHudReag(ctx, rx0, iy, 6.2 * K, F.mrcFlask[0] || 0);
    mrcHudReag(ctx, rx0 + dir * 16 * K, iy, 6.2 * K, F.mrcFlask[1] || 0);

    // 3 estrelas douradas da Grande Obra (quantas transmutações distintas rumo ao Rubedo)
    const done = mrcPopBits(F.mrcMask || 0), rub = F.mrcRubedoT > 0;
    const sx0 = rx0 + dir * 35 * K;
    for (let i = 0; i < 3; i++) mrcHudStar(ctx, sx0 + dir * i * 13 * K, iy, 5.2 * K, rub || i < done, rub);

    // barra de duração da Transmutação ativa (360f) ou do Rubedo (420f)
    const used = 78 * K, bw = Math.max(36 * K, pw - used - 8 * K), bh = 6 * K;
    const bx = left ? x0 + used : x0 + 6 * K, by = iy - bh / 2;
    ctx.fillStyle = 'rgba(220,235,255,0.16)';
    ctx.fillRect(bx, by, bw, bh);
    const frac = rub ? clamp(F.mrcRubedoT / 420, 0, 1) : F.mrcTransT > 0 ? clamp(F.mrcTransT / 360, 0, 1) : 0;
    if (frac > 0) {
      const fw = bw * frac;
      ctx.fillStyle = rub ? MRC_GOLD : MRC_TRANS_HEX[F.mrcTrans || 0];
      ctx.fillRect(left ? bx : bx + bw - fw, by, fw, bh);
    }
    ctx.restore();
  },
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = MRC_DEF.look, fr = mrcFrame(S);
    mrcDrawCoat(ctx, view, mrcClothBy(view, 'coat'), s, vis, look, ex, false);
    ctx.save(); ctx.globalAlpha = vis;
    mrcDrawOrbs(ctx, ex, false, s, 1, look);
    mrcDrawTentacle(ctx, ex && ex.tentA, s, 1, look, ex, 8.6);
    mrcDrawTentacle(ctx, ex && ex.tentB, s, 1, look, ex, 7.4);
    mrcCollarBack(ctx, S, fr, look, ex);
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = MRC_DEF.look, fr = mrcFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    mrcArm(ctx, S.sh, S.eB, S.hB, s, true, look, ex, false);
    mrcLeg(ctx, S, S.kB, S.fB, s, true, look, ex);
    mrcTorso(ctx, S, fr, look, ex);
    mrcLeg(ctx, S, S.kF, S.fF, s, false, look, ex);
    mrcHead(ctx, S, fr, ex, look);
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = MRC_DEF.look;
    const heat = clamp(S.P[PX.glow], 0, 1), F = ex ? ex.F : null;
    ctx.save(); ctx.globalAlpha = vis;
    mrcDrawCoat(ctx, view, mrcClothBy(view, 'lapel'), s, 1, look, ex, true);
    mrcArm(ctx, S.sh, S.eF, S.hF, s, false, look, ex, !!S.sigil);
    mrcMorphWeapon(ctx, S, s, look, ex);
    mrcDrawSphereShell(ctx, S, F, s, look, ex);
    if (heat > 0.25) {
      const tint = mrcCoreTint(F, ex);
      mrcGlow(ctx, S.sigil || S.hF, (20 + heat * 16) * s, heat * 0.55, tint.rgb);
    }
    if (ex && ex.rubW > 0.1) mrcGlow(ctx, mrcChest(S), 54 * s, ex.rubW * 0.35, MRC_GOLD_RGB);
    mrcDrawOrbs(ctx, ex, true, s, 1, look);
    ctx.restore();
  },
});
