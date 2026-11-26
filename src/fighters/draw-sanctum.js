// Leva das Mergies — Sanctum: desenho bespoke (túnica azul-meia-noite com faixas cruzadas, Olho Arcano no peito,
// cabelos escuros com têmporas prateadas e cavanhaque, gola alta carmesim debruada a ouro do Manto Vivo da Levitação,
// mandalas arcanas/chicotes nas mãos, grimório Darkhold flutuante aberto e HUD com marca de 65% na barra de supremo).
// Funciona no Puppet (env.M === null) e nunca acessa entradas de F.ib.
'use strict';

function sncFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function sncSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}

const sncMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function sncLimb(a, b, wa, wb) {
  const n0 = sncSide(a, b, wa), n1 = sncSide(a, b, wb);
  return [
    [a[0] + n0[0], a[1] + n0[1]],
    [b[0] + n1[0], b[1] + n1[1]],
    [b[0] - n1[0], b[1] - n1[1]],
    [a[0] - n0[0], a[1] - n0[1]],
  ];
}

function sncFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.38, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function sncGlow(ctx, x, y, r, rgb, a) {
  if (a < 0.02 || r <= 0.5) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a, 0, 1)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.restore();
}

// ---------- Geometria arcana: mandala mística (dourada ou carmesim-violeta no Darkhold) ----------
function drawSncMandala(ctx, x, y, R, rot, pal, alpha = 1, darkK = 0) {
  if (R < 2 || alpha < 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  sncGlow(ctx, 0, 0, R * 1.45, pal.rgb, 0.36 * alpha);
  if (darkK > 0.2) sncGlow(ctx, 0, 0, R * 1.25, pal.rgb2, 0.24 * darkK * alpha);

  // Anel externo pontilhado de faíscas + contorno de tinta
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = Math.max(2.2, R * 0.12);
  circle(ctx, 0, 0, R); ctx.stroke();
  ctx.strokeStyle = pal.main;
  ctx.lineWidth = Math.max(1.4, R * 0.075);
  circle(ctx, 0, 0, R); ctx.stroke();

  ctx.strokeStyle = pal.hi;
  ctx.lineWidth = Math.max(0.9, R * 0.036);
  circle(ctx, 0, 0, R * 0.78); ctx.stroke();

  // Dois quadrados entrelaçados (estrela octogonal arcana) girando em sentidos opostos
  for (let q = 0; q < 2; q++) {
    ctx.save();
    ctx.rotate(rot * (q === 0 ? 1 : -1) + q * Math.PI / 4);
    const sz = R * 0.76;
    ctx.strokeStyle = q === 0 ? pal.main : pal.hi;
    ctx.lineWidth = Math.max(1.1, R * 0.052);
    ctx.strokeRect(-sz * 0.707, -sz * 0.707, sz * 1.414, sz * 1.414);
    ctx.restore();
  }

  // Runas radiais entre os anéis
  ctx.strokeStyle = pal.hi;
  ctx.lineWidth = Math.max(0.9, R * 0.04);
  for (let i = 0; i < 8; i++) {
    const a = rot * 0.6 + i * TAU / 8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8);
    ctx.lineTo(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98);
    ctx.stroke();
  }

  // Núcleo luminoso (ou fenda do Olho no Darkhold)
  ctx.fillStyle = pal.hi;
  circle(ctx, 0, 0, R * 0.18);
  ctx.fill();
  ctx.restore();
}

// ---------- Manto Vivo da Levitação (sobre o pano físico look.cloth[0]) ----------
function drawSncCloak(ctx, ex, S, shift, alpha, t) {
  const C = (ex.view.cloths || [])[0];
  if (!C || !C.ready) return;
  const pal = sncPal(ex.darkK), f = Math.sign(S.face) || 1;
  const cols = C.cols, rows = C.rows, hemI = C.idx(cols >> 1, rows - 1);
  const away = clamp(Math.hypot(C.x[hemI] - S.hip[0], C.y[hemI] - S.hip[1]) / 170 - 0.45, 0, 1);
  const lin = 0.08 + away * 0.28;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const side = f > 0 ? 0 : cols - 1, other = cols - 1 - side, pts = [];
  for (let r = 0; r < rows; r++) {
    const i0 = C.idx(side, r), i1 = C.idx(other, r), w = lin * (r / (rows - 1));
    pts.push([lerp(C.x[i0], C.x[i1], w) + shift, lerp(C.y[i0], C.y[i1], w)]);
  }
  const step = side === 0 ? 1 : -1;
  for (let c = side + step; c !== other + step; c += step) {
    pts.push([C.x[C.idx(c, rows - 1)] + shift, C.y[C.idx(c, rows - 1)]]);
  }
  for (let r = rows - 2; r >= 0; r--) {
    pts.push([C.x[C.idx(other, r)] + shift, C.y[C.idx(other, r)]]);
  }

  const outer = catmullPts(pts, 2);
  const g = ctx.createLinearGradient(C.x[C.idx(0, 0)], C.y[C.idx(0, 0)], C.x[hemI], C.y[hemI]);
  g.addColorStop(0, pal.cloakHi);
  g.addColorStop(0.5, pal.cloak);
  g.addColorStop(1, pal.cloakLo);

  ctx.fillStyle = g;
  poly(ctx, outer);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#121018';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.save();
  poly(ctx, outer);
  ctx.closePath();
  ctx.clip();

  // Dobras verticais do manto
  for (let c = 1; c < cols - 1; c++) {
    const col = catmullPts(C.column(c, shift), 2);
    ctx.strokeStyle = pal.cloakIn;
    ctx.globalAlpha = alpha * 0.42;
    ctx.lineWidth = 4.6;
    poly(ctx, col); ctx.stroke();
    ctx.strokeStyle = pal.cloakHi;
    ctx.globalAlpha = alpha * 0.34;
    ctx.lineWidth = 2.0;
    poly(ctx, col.map(p => [p[0] + 3.5, p[1]])); ctx.stroke();
  }

  // Barra bordada a ouro (ou energia carmesim-violeta corrompida no Darkhold)
  ctx.globalAlpha = alpha;
  const rowPts = r => {
    const out = [];
    for (let c = 0; c < cols; c++) out.push([C.x[C.idx(c, r)] + shift, C.y[C.idx(c, r)]]);
    return catmullPts(out, 2);
  };
  const hemA = rowPts(rows - 1), hemB = rowPts(rows - 2);
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 3.2;
  poly(ctx, hemA); ctx.stroke();
  ctx.strokeStyle = pal.trimHi;
  ctx.lineWidth = 1.4;
  poly(ctx, hemB); ctx.stroke();

  // Veios sombrios pulsando na barra durante o Darkhold
  if (ex.darkK > 0.15) {
    ctx.globalAlpha = alpha * ex.darkK * (0.55 + Math.sin(t * 7) * 0.25);
    ctx.strokeStyle = '#ff285a';
    ctx.lineWidth = 2.4;
    poly(ctx, hemA.map((p, i) => [p[0], p[1] - 6 - Math.sin(t * 5 + i) * 3]));
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// ---------- Grimório proibido O Darkhold (flutuando aberto atrás do ombro) ----------
function drawSncDarkhold(ctx, ex, S, t, alpha) {
  if (!ex || ex.bookOpen < 0.04) return;
  const k = Ease.back(clamp(ex.bookOpen, 0, 1)), s = S.R.s, f = Math.sign(S.face) || 1;
  const bx = ex.bookX, by = ex.bookY;
  const bob = Math.sin(t * 4.2) * 3.5 * s;

  ctx.save();
  ctx.translate(bx, by + bob);
  ctx.rotate(Math.sin(t * 2.4) * 0.08 - f * 0.14);
  ctx.scale(k * s, k * s);
  ctx.globalAlpha = alpha * clamp(ex.bookOpen * 1.4, 0, 1);

  // Aura carmesim-violeta corrompida atrás do grimório
  sncGlow(ctx, 0, 0, 44, '230,28,70', 0.55);
  sncGlow(ctx, 0, -4, 34, '168,52,255', 0.35);

  // Capa traseira negra rachada e lombada com garras metálicas
  sncFill(ctx, [[-24, -14], [-2, -10], [2, -10], [24, -14], [22, 16], [2, 12], [-2, 12], [-22, 16]], '#160710', '#090308', 2.2);
  // Páginas abertas incandescentes (carvão + escrituras em brasa carmesim)
  sncFill(ctx, [[-20, -11], [-2, -8], [-2, 10], [-19, 13]], '#2e101c', '#12050a', 1.4);
  sncFill(ctx, [[20, -11], [2, -8], [2, 10], [19, 13]], '#3b1322', '#12050a', 1.4);

  // Linhas de escrituras proibidas brilhando nas páginas
  ctx.strokeStyle = '#ff4a70';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 4; i++) {
    const yy = -6 + i * 4.5;
    poly(ctx, [[-16, yy], [-5, yy + 1]]); ctx.stroke();
    poly(ctx, [[5, yy + 1], [16, yy]]); ctx.stroke();
  }
  // Selo sombrio e páginas espectrais flutuando acima do livro
  ctx.strokeStyle = '#c45cff';
  ctx.lineWidth = 1.2;
  circle(ctx, 0, -2, 6 + Math.sin(t * 6) * 1.2); ctx.stroke();
  ctx.fillStyle = '#ff6b8a';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.9 + i * 0.25) % 1);
    const rx = Math.sin(t * 3 + i * 1.9) * 12, ry = -12 - u * 24;
    ctx.globalAlpha = alpha * (1 - u) * 0.85;
    circle(ctx, rx, ry, 2.2 * (1 - u * 0.5)); ctx.fill();
  }
  ctx.restore();
}

// ---------- Pernas: calça mística escura + botas enfaixadas cruzadas ----------
function drawSncLeg(ctx, hip, knee, foot, s, f, R, pal, back) {
  const w0 = R.lw * 0.64, w1 = R.lw * 0.52, w2 = R.lw * 0.44;
  const bootTop = sncMix(knee, foot, 0.3);
  const pants = back ? pal.tunicLo : pal.tunic;
  sncFill(ctx, sncLimb(hip, knee, w0, w1), pants, '#121018', 2.0);
  ctx.fillStyle = pants;
  circle(ctx, knee[0], knee[1], w1 * 0.92); ctx.fill();
  sncFill(ctx, sncLimb(knee, bootTop, w1 * 0.94, w2), pants, '#121018', 1.8);

  // Botas escuras com faixas diagonais enfaixadas
  const boot = back ? '#18141c' : '#26202b';
  sncFill(ctx, sncLimb(bootTop, foot, w2 * 1.08, w2 * 0.96), boot, '#121018', 2.0);
  ctx.strokeStyle = back ? '#46384d' : '#6c5a46';
  ctx.lineWidth = 1.4 * s;
  for (const u of [0.22, 0.48, 0.74]) {
    const p = sncMix(bootTop, foot, u), n = sncSide(bootTop, foot, w2 * 1.02);
    poly(ctx, [[p[0] + n[0], p[1] + n[1] - 2 * s], [p[0] - n[0], p[1] - n[1] + 2 * s]]);
    ctx.stroke();
  }

  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  sncFill(ctx, [[-8, -10], [-9, 1], [19, 1], [21, -3], [13, -8], [4, -10]], boot, '#121018', 1.9);
  ctx.restore();
}

// ---------- Tronco: túnica azul-meia-noite com faixas cruzadas, cinto e Olho Arcano ----------
function drawSncTorso(ctx, S, fr, pal, darkK, t) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.05, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];

  // Túnica azul-meia-noite ajustada
  const tunic = [
    at(T * 1.02, -tw * 0.56), at(T * 0.84, -tw * 0.76), at(T * 0.42, -tw * 0.62), at(-6 * s, -tw * 0.64),
    at(-6 * s, tw * 0.66), at(T * 0.44, tw * 0.68), at(T * 0.86, tw * 0.72), at(T * 1.02, tw * 0.48),
  ];
  sncFill(ctx, tunic, pal.tunic, '#121018', 2.2);

  // Faixas cruzadas sobre o peito (lapela mística)
  sncFill(ctx, [at(T * 0.96, -tw * 0.46), at(T * 0.96, -tw * 0.14), at(4 * s, tw * 0.58), at(4 * s, tw * 0.22)], pal.tunicHi, '#121018', 1.5);
  sncFill(ctx, [at(T * 0.96, tw * 0.42), at(T * 0.96, tw * 0.12), at(4 * s, -tw * 0.52), at(4 * s, -tw * 0.2)], pal.tunicHi, '#121018', 1.5);

  // Cinturão largo escuro com fivela dourada/carmesim
  sncFill(ctx, [at(11 * s, -tw * 0.72), at(11 * s, tw * 0.74), at(-6 * s, tw * 0.72), at(-6 * s, -tw * 0.7)], '#251a14', '#121018', 2.0);
  const bk = at(2.5 * s, tw * 0.34);
  ctx.fillStyle = pal.trim;
  circle(ctx, bk[0], bk[1], 4.2 * s); ctx.fill();
  ctx.strokeStyle = '#121018'; ctx.lineWidth = 1.4; ctx.stroke();

  // Amuleto Olho Arcano dourado no centro do peito
  const eyeP = at(T * 0.72, tw * 0.18);
  const pulse = 0.8 + Math.sin(t * 4.5) * 0.2;
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 2.0 * s;
  poly(ctx, [at(T * 0.98, -tw * 0.26), eyeP, at(T * 0.98, tw * 0.38)]); ctx.stroke();

  ctx.save();
  ctx.translate(eyeP[0], eyeP[1]);
  ctx.rotate(Math.atan2(fr.uy, fr.ux) + Math.PI / 2);
  ctx.fillStyle = pal.trim;
  ctx.strokeStyle = '#121018';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7.6 * s, 5.0 * s, 0, 0, TAU);
  ctx.fill(); ctx.stroke();
  // Gema central brilhante (verde esmeralda normalmente → carmesim no Darkhold)
  ctx.fillStyle = pal.eye;
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.4 * s, 2.7 * s, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = pal.eyeCore;
  circle(ctx, 0, 0, 1.8 * s * pulse); ctx.fill();
  ctx.restore();
  sncGlow(ctx, eyeP[0], eyeP[1], 16 * s, darkK > 0.4 ? '255,40,70' : '60,242,166', 0.38 * pulse);

  // Gola alta icônica do Manto Vivo da Levitação com bordado dourado!
  const colPts = [
    at(T * 0.94, -tw * 0.68), at(T * 1.44, -tw * 1.05), at(T * 1.62, -tw * 0.56),
    at(T * 1.32, -tw * 0.16), at(T * 0.98, -tw * 0.18),
  ];
  sncFill(ctx, colPts, pal.cloak, '#121018', 2.2);
  ctx.strokeStyle = pal.trimHi;
  ctx.lineWidth = 2.0 * s;
  poly(ctx, [at(T * 1.42, -tw * 1.0), at(T * 1.58, -tw * 0.55), at(T * 1.3, -tw * 0.18)]);
  ctx.stroke();

  // Fecho dourado do manto nos ombros
  const cl = at(T * 0.94, tw * 0.34);
  ctx.fillStyle = pal.trim; ctx.strokeStyle = '#121018'; ctx.lineWidth = 1.5;
  circle(ctx, cl[0], cl[1], 3.8 * s); ctx.fill(); ctx.stroke();
}

// ---------- Braço: manga azul-meia-noite + faixas no antebraço + mão de conjuração ----------
function drawSncArm(ctx, sh, el, hand, s, f, R, pal, back, heat) {
  const w0 = R.lw * 0.54, w1 = R.lw * 0.46, w2 = R.lw * 0.38;
  const sleeve = back ? pal.tunicLo : pal.tunic;
  sncFill(ctx, sncLimb(sh, el, w0, w1), sleeve, '#121018', 2.0);
  ctx.fillStyle = sleeve;
  circle(ctx, sh[0], sh[1], w0 * 0.94); ctx.fill();
  circle(ctx, el[0], el[1], w1 * 0.9); ctx.fill();

  const wrist = sncMix(el, hand, 0.84);
  sncFill(ctx, sncLimb(el, wrist, w1 * 0.98, w2 * 1.02), back ? '#101d3d' : '#1d3670', '#121018', 2.0);
  // Faixas arcanas no antebraço
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 1.3 * s;
  for (const u of [0.28, 0.56, 0.8]) {
    const p = sncMix(el, wrist, u), n = sncSide(el, wrist, w2 * 1.05);
    poly(ctx, [[p[0] + n[0], p[1] + n[1]], [p[0] - n[0], p[1] - n[1]]]); ctx.stroke();
  }

  // Mão aberta com anel de portal brilhando
  const ha = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.rotate(ha);
  ctx.scale(s, s * f);
  sncFill(ctx, [[-2, -5.5], [7, -6], [11, -2], [10, 4], [5, 6], [-2, 5]], back ? '#a16f52' : '#d49e7c', '#121018', 1.6);
  // Anel duplo (Sling Ring) nos dedos
  ctx.strokeStyle = pal.trimHi;
  ctx.lineWidth = 1.8;
  poly(ctx, [[4, -4], [4, 4]]); ctx.stroke();
  ctx.restore();

  if (heat > 0.15) sncGlow(ctx, hand[0], hand[1], (14 + heat * 16) * s, pal.rgb, 0.45 * heat);
}

// ---------- Cabeça: cabelos escuros com têmporas prateadas, cavanhaque alinhado e olhos brilhantes ----------
function drawSncHead(ctx, S, ex, pal) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.38, Math.abs(S.face)), hr = S.R.hr, H = S.head;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const p = (a, b) => [H[0] + (nx * a * fa + ux * b) * hr, H[1] + (ny * a * fa + uy * b) * hr];
  const dk = ex ? ex.darkK : 0;

  // Rosto bem definido
  const facePts = [p(0.88, 0.46), p(1.0, 0.02), p(0.86, -0.58), p(0.36, -0.96), p(-0.42, -0.84), p(-0.92, -0.18), p(-0.8, 0.64), p(0.0, 1.02), p(0.7, 0.84)];
  sncFill(ctx, catmullPts(facePts, 2), '#d49e7c', '#121018', 2.2);

  // Cabelo escuro penteado para trás
  const hairPts = [
    p(0.92, 0.46), p(0.76, 0.94), p(0.08, 1.16), p(-0.78, 1.02),
    p(-1.14, 0.34), p(-1.04, -0.42), p(-0.56, -0.68), p(-0.28, -0.1),
    p(-0.18, 0.44), p(0.42, 0.62),
  ];
  sncFill(ctx, catmullPts(hairPts, 2), '#191822', '#121018', 2.1);

  // Têmporas prateadas/brancas inconfundíveis!
  const templePts = [p(0.14, 0.38), p(-0.32, 0.48), p(-0.62, 0.06), p(-0.42, -0.32), p(-0.08, -0.02)];
  sncFill(ctx, templePts, '#e4e9f2', '#121018', 1.2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  poly(ctx, [p(0.05, 0.32), p(-0.34, 0.2), p(-0.44, -0.16)]); ctx.stroke();

  // Cavanhaque escuro e bigode bem alinhados
  const goatee = [p(0.94, -0.34), p(0.88, -0.66), p(0.46, -0.98), p(0.12, -0.92), p(0.34, -0.66), p(0.68, -0.52)];
  sncFill(ctx, goatee, '#191822', '#121018', 1.2);
  ctx.strokeStyle = '#191822';
  ctx.lineWidth = Math.max(1.8, hr * 0.1);
  poly(ctx, [p(0.96, -0.26), p(0.64, -0.34), p(0.48, -0.56)]); ctx.stroke();

  // Sobrancelha firme e olho (âmbar claro normalmente; carmesim incandescente no Darkhold!)
  ctx.strokeStyle = '#191822';
  ctx.lineWidth = Math.max(1.6, hr * 0.09);
  poly(ctx, [p(0.28, 0.28), p(0.84, 0.2)]); ctx.stroke();
  const eyeC = p(0.58, 0.08);
  ctx.fillStyle = dk > 0.35 ? '#ff2448' : '#ffe28a';
  circle(ctx, eyeC[0], eyeC[1], hr * (0.14 + dk * 0.05)); ctx.fill();
  ctx.fillStyle = '#ffffff';
  circle(ctx, eyeC[0], eyeC[1], hr * 0.06); ctx.fill();
  if (dk > 0.25) sncGlow(ctx, eyeC[0], eyeC[1], hr * 0.72, '255,36,72', 0.65 * dk);
}

// ---------- Arma `sigil`: mandala na palma, chicote arcano, lâmina, escudo ou vórtice ----------
function drawSncSigil(ctx, S, ex, env) {
  if (!S.sigil || ex.sAlpha < 0.03) return;
  const pal = sncPal(ex.darkK), t = (env && env.time) || (ex.t / 60);
  const s = S.R.s, heat = ex.glowW, a = S.hF, b = S.sigil, vis = ex.sAlpha * S.P[PX.vis];

  ctx.save();
  ctx.globalAlpha = vis;
  if (ex.aux === 1) {
    // Chicote arcano de energia (fio sinuoso de faíscas da mão até S.sigil)
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L, pts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, wave = Math.sin(u * Math.PI * 2.5 - t * 18) * (10 + heat * 12) * Math.sin(u * Math.PI) * s;
      pts.push([lerp(a[0], b[0], u) + nx * wave, lerp(a[1], b[1], u) + ny * wave]);
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 10 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = pal.main; ctx.lineWidth = 6 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = pal.hi; ctx.lineWidth = 2.4 * s; poly(ctx, pts); ctx.stroke();
    drawSncMandala(ctx, a[0], a[1], 14 * s, t * 4, pal, vis, ex.darkK);
    drawSncMandala(ctx, b[0], b[1], (16 + heat * 10) * s, -t * 5, pal, vis, ex.darkK);
  } else if (ex.aux === 2) {
    // Lâmina-leque arcana conjurada a partir da mão
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.max(36 * s, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(a[0], a[1]);
    ctx.rotate(ang);
    sncFill(ctx, [[0, -6 * s], [L * 0.45, -18 * s], [L, 0], [L * 0.45, 18 * s], [0, 6 * s]], pal.main, pal.ink, 2.2);
    sncFill(ctx, [[8 * s, -3 * s], [L * 0.48, -9 * s], [L * 0.9, 0], [L * 0.48, 9 * s], [8 * s, 3 * s]], pal.hi, null);
    ctx.restore();
    drawSncMandala(ctx, a[0], a[1], 16 * s, t * 3.5, pal, vis, ex.darkK);
  } else if (ex.aux === 3) {
    // Grande escudo geométrico arcano
    drawSncMandala(ctx, b[0], b[1], (34 + heat * 16) * s, t * 2.2, pal, vis, ex.darkK);
  } else if (ex.aux === 4) {
    // Feixe/vórtice do Darkhold + dupla mandala
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L, w0 = 8 * s, w1 = (18 + Math.sin(t * 22) * 3) * s;
    const beam = (k, col) => sncFill(ctx, [
      [a[0] + nx * w0 * k, a[1] + ny * w0 * k], [b[0] + nx * w1 * k, b[1] + ny * w1 * k],
      [b[0] - nx * w1 * k, b[1] - ny * w1 * k], [a[0] - nx * w0 * k, a[1] - ny * w0 * k],
    ], col, null);
    beam(1.3, pal.ink); beam(1, pal.main); beam(0.45, pal.hi);
    drawSncMandala(ctx, b[0], b[1], (26 + heat * 12) * s, -t * 4.5, pal, vis, ex.darkK);
  } else {
    // Mandala padrão na palma
    drawSncMandala(ctx, b[0], b[1], (17 + heat * 12) * s, t * 2.6, pal, vis, ex.darkK);
  }
  ctx.restore();
}

function drawSncRunes(ctx, ex, front, s, vis, t) {
  if (!ex || !ex.runes) return;
  const pal = sncPal(ex.darkK);
  const active = 0.4 + ex.darkK * 0.45 + ex.readyK * 0.15 + ex.glowW * 0.2;
  ctx.save();
  for (let i = 0; i < ex.runes.items.length; i++) {
    const q = ex.runes.items[i];
    if ((q.depth >= 0) !== front) continue;
    const r = (4.2 + ex.darkK * 1.4) * q.sz * s;
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(t * (i % 2 ? 2.2 : -2.2) + i);
    ctx.globalAlpha = vis * active * (front ? 0.92 : 0.58);
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.6;
    ctx.strokeRect(-r, -r, r * 2, r * 2);
    ctx.strokeStyle = ex.readyK > 0.4 && i % 2 ? '#ffffff' : pal.main;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Ligação com CHAR_DEFS.sanctum.look + HUD com marca de 65% na barra de supremo ----------
Object.assign(CHAR_DEFS.sanctum.look, {
  attach: sncAttach,

  hudLabel(M, F) {
    if (F.sncDarkT === undefined) return null;
    const mark = typeof SNC_REAL_MARK !== 'undefined' ? SNC_REAL_MARK : 65;
    if (F.sncDarkT > 0) {
      if (F.meter >= mark && !F.sncEndPending) return { text: 'SUPREMO REAL PRONTO! (ULT)', color: '#ff6688' };
      return { text: `DARKHOLD ${Math.ceil(F.sncDarkT / 60)}s · MARCA ${mark}%`, color: '#e678ff' };
    }
    if (F.sncPriceT > 0) return { text: 'ECO PROIBIDO', color: '#a896b0' };
    const n = (F.sncPortals && F.sncPortals.length) || 0;
    return { text: `PORTAIS ${n}/2`, color: '#ffd978' };
  },

  hudDraw(ctx, M, F, B) {
    if (F.sncDarkT === undefined) return;
    const K = B.K, left = B.side === 0;
    const mark = typeof SNC_REAL_MARK !== 'undefined' ? SNC_REAL_MARK : 65;
    const darkLife = typeof SNC_DARK_LIFE !== 'undefined' ? SNC_DARK_LIFE : 780;
    const darkOn = F.sncDarkT > 0;
    const ready = darkOn && F.meter >= mark && !F.sncEndPending;
    const pulse = 0.5 + 0.5 * Math.sin(((M && M.frame) || 0) * 0.24);

    ctx.save();
    // Pips dos Portais Místicos (2 anéis dourados ou carmesim-violeta acima do medidor)
    const pY = B.y - 44 * K, pN = (F.sncPortals && F.sncPortals.length) || 0;
    for (let i = 0; i < 2; i++) {
      const px = left ? B.x + B.w - (14 + i * 26) * K : B.x + (14 + i * 26) * K;
      ctx.lineWidth = 3.2 * K;
      ctx.strokeStyle = '#121018';
      circle(ctx, px, pY, 8 * K); ctx.stroke();
      ctx.lineWidth = 2.0 * K;
      ctx.strokeStyle = i < pN ? (darkOn ? '#ff3b6b' : '#ffbc38') : 'rgba(255,255,255,0.22)';
      circle(ctx, px, pY, 8 * K); ctx.stroke();
      if (i < pN) {
        ctx.fillStyle = darkOn ? 'rgba(180,45,255,0.45)' : 'rgba(255,188,56,0.35)';
        circle(ctx, px, pY, 6 * K); ctx.fill();
      }
    }

    if (darkOn) {
      // Destaque carmesim-violeta sobre a barra de especial quando o Darkhold está ativo
      const frac = clamp(F.meter / 100, 0, 1), fw = B.w * frac;
      const g = ctx.createLinearGradient(B.x, B.y, B.x + B.w, B.y);
      g.addColorStop(0, ready ? '#ff2957' : '#a81842');
      g.addColorStop(1, ready ? '#d66bff' : '#7a1ec4');
      ctx.fillStyle = g;
      if (left) ctx.fillRect(B.x, B.y, fw, B.h);
      else ctx.fillRect(B.x + B.w - fw, B.y, fw, B.h);

      if (ready) {
        ctx.fillStyle = `rgba(255,210,230,${0.22 + pulse * 0.32})`;
        if (left) ctx.fillRect(B.x, B.y, fw, B.h);
        else ctx.fillRect(B.x + B.w - fw, B.y, fw, B.h);
      }

      // MARCA ALVO DE 65% DIRETO NA BARRA DE SUPREMO!
      const uMark = mark / 100;
      const mx = left ? B.x + B.w * uMark : B.x + B.w * (1 - uMark);
      ctx.fillStyle = '#121018';
      ctx.fillRect(mx - 3.2 * K, B.y - 5 * K, 6.4 * K, B.h + 10 * K);
      ctx.fillStyle = ready ? '#ffffff' : '#ffe378';
      ctx.fillRect(mx - 1.6 * K, B.y - 4 * K, 3.2 * K, B.h + 8 * K);

      // Ponteiro losango sobre a marca de 65%
      const dS = (6.5 + (ready ? pulse * 2.2 : 0)) * K;
      sncFill(ctx, [
        [mx, B.y - 5 * K - dS], [mx + dS * 0.72, B.y - 5 * K],
        [mx, B.y - 5 * K + dS * 0.55], [mx - dS * 0.72, B.y - 5 * K],
      ], ready ? '#ff4a78' : '#ffd24c', '#121018', 1.6 * K);

      // Barra de tempo restante do Darkhold logo abaixo da barra de especial
      const ty = B.y + B.h + 7 * K, th = 7 * K;
      const tw = B.w * clamp(F.sncDarkT / darkLife, 0, 1);
      ctx.fillStyle = 'rgba(14,6,18,0.85)';
      ctx.fillRect(B.x - 3 * K, ty - 2.5 * K, B.w + 6 * K, th + 5 * K);
      const tg = ctx.createLinearGradient(B.x, ty, B.x + B.w, ty);
      tg.addColorStop(0, '#c81442');
      tg.addColorStop(1, '#9d2eff');
      ctx.fillStyle = tg;
      if (left) ctx.fillRect(B.x, ty, tw, th);
      else ctx.fillRect(B.x + B.w - tw, ty, tw, th);
    }
    ctx.restore();
  },

  drawBack(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis], s = S.R.s;
    const t = (env && env.time) || (ex ? ex.t / 60 : 0);
    if (!ex) return;
    drawSncCloak(ctx, ex, S, view.shakeX || 0, vis, t);
    drawSncRunes(ctx, ex, false, s, vis, t);
    drawSncDarkhold(ctx, ex, S, t, vis);
  },

  drawBody(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis], s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1, fr = sncFrame(S);
    const dk = ex ? ex.darkK : 0, pal = sncPal(dk), heat = clamp(S.P[PX.glow], 0, 1);
    const t = (env && env.time) || (ex ? ex.t / 60 : 0);

    ctx.save();
    ctx.globalAlpha = vis;
    drawSncArm(ctx, S.sh, S.eB, S.hB, s, f, R, pal, true, heat * 0.75);
    drawSncLeg(ctx, S.hip, S.kB, S.fB, s, f, R, pal, true);
    drawSncTorso(ctx, S, fr, pal, dk, t);
    drawSncLeg(ctx, S.hip, S.kF, S.fF, s, f, R, pal, false);
    drawSncHead(ctx, S, ex, pal);
    ctx.restore();
  },

  drawFront(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis], s = S.R.s, R = S.R;
    const f = Math.sign(S.face) || 1;
    const dk = ex ? ex.darkK : 0, pal = sncPal(dk), heat = clamp(S.P[PX.glow], 0, 1);
    const t = (env && env.time) || (ex ? ex.t / 60 : 0);

    ctx.save();
    ctx.globalAlpha = vis;
    drawSncArm(ctx, S.sh, S.eF, S.hF, s, f, R, pal, false, heat);
    drawSncRunes(ctx, ex, true, s, vis, t);
    ctx.restore();
    if (ex) drawSncSigil(ctx, S, ex, env);
  },
});
