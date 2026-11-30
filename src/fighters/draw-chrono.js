// Mestre das Horas (porte 4.5): desenho do corpo, das peças, do Atrasado e do HUD.
// Um relojoeiro de uns 65 anos, CORPO DE BANCADA: ereto do quadril para cima, ombros caídos e o pescoço à frente.
// GUARDA-PÓ azul-noite reto até o joelho (gola alta, mangas arregaçadas com braçadeira de latão), por cima o AVENTAL DE
// COURO claro com bolsos de ferramenta (a maior mancha da frente) e um MANTELETE curto nos ombros. Cabelo prata preso
// baixo com fita, cavanhaque fino e a LUPA TRIPLA num braço articulado sobre o olho. A mão de trás guarda o RELÓGIO DE
// BOLSO, preso por uma corrente ao bolso do avental; a da frente segura O PONTEIRO, sempre no ar: haste vazada de aço
// azulado com filete de latão, um "olho" vazado antes da ponta em lança e o contrapeso em anel. Em volta do ombro de
// trás giram as engrenagens da Corda. O passado é sépia, o presente é azul: O ATRASADO é o contorno pontilhado de onde
// ele estava 72 quadros atrás, com seis pontos marcando o caminho da volta.
// HUD: relógio de bolso com 12 marcas ao lado do medidor (o ponteiro na Corda; as marcas de 3 e 4, os preços, mais
// grossas) e o Guardado como trecho sépia na própria barra de vida.
'use strict';

function hrsFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
const hrsMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function hrsSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// tubo com contorno de tinta (mangas, pernas, antebraços)
function hrsTube(ctx, pts, w, fill, ink = HRS_INK, edge = 3) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = w + edge; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
// peça afinada entre dois pontos (larguras w0 e w1), devolve os quatro cantos
function hrsQuad(a, b, w0, w1) {
  const n0 = hrsSide(a, b, w0), n1 = hrsSide(a, b, w1);
  return [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
}

// ---------- engrenagem, mostrador e ponteiro (também usados pelos efeitos) ----------
function hrsGearShape(ctx, x, y, r, teeth, rot, fill, edge, hole = 0.34) {
  const n = Math.max(5, teeth | 0), ri = r * 0.78;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * TAU, st = TAU / n;
    for (const [da, rr] of [[0.08, ri], [0.2, r], [0.48, r], [0.6, ri]]) ctx.lineTo(x + Math.cos(a + st * da) * rr, y + Math.sin(a + st * da) * rr);
  }
  ctx.closePath();
  if (hole > 0) { ctx.moveTo(x + r * hole, y); ctx.arc(x, y, r * hole, 0, TAU, true); }
  if (fill) { ctx.fillStyle = fill; ctx.fill('evenodd'); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = Math.max(0.9, r * 0.09); ctx.lineJoin = 'round'; ctx.stroke(); }
}
// mostrador: aro, doze marcas e até dois ponteiros. o = { alpha, hand, hand2, sepia, thick, fill, rot }
function hrsDialFace(ctx, x, y, r, o = {}) {
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  if (alpha <= 0.01 || !(r > 0.5)) return;
  const rot = o.rot || 0, main = o.sepia ? HRS_SEPIA : HRS_STEEL_HI, rim = o.sepia ? '#8a6a3a' : HRS_STEEL, thick = o.thick || [];
  const w = clamp(r * 0.035, 0.8, 7);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.lineCap = 'round';
  if (o.fill) { ctx.fillStyle = o.sepia ? `rgba(${HRS_SEPIA_RGB},0.22)` : HRS_ENAMEL; circle(ctx, x, y, r); ctx.fill(); }
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = w * 3.4; circle(ctx, x, y, r); ctx.stroke();
  ctx.strokeStyle = rim; ctx.lineWidth = w * 2.2; circle(ctx, x, y, r); ctx.stroke();
  ctx.strokeStyle = main; ctx.lineWidth = w * 0.8; circle(ctx, x, y, r - w * 0.4); ctx.stroke();
  const mark = o.fill && !o.sepia ? HRS_INK : main;
  for (let i = 0; i < 12; i++) {
    const a = rot + i / 12 * TAU - Math.PI / 2, big = thick.includes(i), r0 = r * (big ? 0.68 : i % 3 === 0 ? 0.74 : 0.82), r1 = r * 0.9;
    ctx.strokeStyle = big ? (o.sepia ? HRS_ENAMEL : HRS_BRASS) : mark; ctx.lineWidth = w * (big ? 2.4 : i % 3 === 0 ? 1.5 : 0.9);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke();
  }
  const hand = (a, len, k) => {
    if (a === null || a === undefined || !Number.isFinite(a)) return;
    const tx = x + Math.cos(a + rot) * r * len, ty = y + Math.sin(a + rot) * r * len, bx = x - Math.cos(a + rot) * r * 0.12, by = y - Math.sin(a + rot) * r * 0.12;
    ctx.strokeStyle = HRS_INK; ctx.lineWidth = w * 2.6 * k; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = o.sepia ? HRS_ENAMEL : HRS_STEEL; ctx.lineWidth = w * 1.4 * k; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
  };
  hand(o.hand2, 0.48, 1.2); hand(o.hand, 0.76, 1);
  ctx.fillStyle = o.sepia ? HRS_SEPIA : HRS_BRASS; circle(ctx, x, y, Math.max(1, w * 1.5)); ctx.fill();
  ctx.restore();
}
// O Ponteiro, do contrapeso (butt) à ponta (tip): anel, haste vazada, "olho" e a lança. Nunca é recortado pelo chão
function hrsPointerShape(ctx, butt, tip, s = 1, glow = 0, alpha = 1) {
  if (!butt || !tip || alpha <= 0.01) return;
  const dx = tip[0] - butt[0], dy = tip[1] - butt[1], L = Math.hypot(dx, dy);
  if (!(L > 4) || !Number.isFinite(L)) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.translate(butt[0], butt[1]); ctx.rotate(Math.atan2(dy, dx));
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (glow > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${HRS_STEEL_HI_RGB},${0.22 * glow})`; ctx.lineWidth = (8 + 9 * glow) * s; poly(ctx, [[14 * s, 0], [L, 0]]); ctx.stroke();
    ctx.restore();
  }
  // perfil (metade de cima; a de baixo é o espelho): haste, dois nós, a folha recortada, o olho e a lança
  const e0 = L * 0.735, er = 8.6 * s, half = [
    [17 * s, 2.3 * s], [L * 0.3, 2.5 * s], [L * 0.315, 5 * s], [L * 0.33, 2.6 * s], [L * 0.52, 2.8 * s], [L * 0.545, 7.4 * s], [L * 0.6, 8.8 * s], [L * 0.655, 5.2 * s], [e0 - er * 1.02, 2.8 * s],
  ];
  const tipPts = [[e0 + er * 1.02, 2.8 * s], [L * 0.82, 6.4 * s], [L * 0.86, 4.6 * s], [L, 0]];
  const G = ctx.createLinearGradient(0, -9 * s, 0, 9 * s);
  G.addColorStop(0, '#5273bd'); G.addColorStop(0.45, HRS_STEEL); G.addColorStop(1, '#1a2a52');
  ctx.beginPath();
  ctx.moveTo(half[0][0], -half[0][1]);
  for (const p of half) ctx.lineTo(p[0], -p[1]);
  ctx.arc(e0, 0, er, Math.PI + 0.33, TAU - 0.33);
  for (const p of tipPts) ctx.lineTo(p[0], -p[1]);
  for (let i = tipPts.length - 2; i >= 0; i--) ctx.lineTo(tipPts[i][0], tipPts[i][1]);
  ctx.arc(e0, 0, er, 0.33, Math.PI - 0.33);
  for (let i = half.length - 1; i >= 0; i--) ctx.lineTo(half[i][0], half[i][1]);
  ctx.closePath();
  // vazados: o olho, a folha e os rasgos da haste
  ctx.moveTo(e0 + er * 0.56, 0); ctx.arc(e0, 0, er * 0.56, 0, TAU, true);
  ctx.moveTo(L * 0.62, 0); ctx.ellipse(L * 0.595, 0, L * 0.03, 3.6 * s, 0, 0, TAU, true);
  ctx.fillStyle = G; ctx.fill('evenodd');
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1.5; ctx.stroke();
  // filete de latão no eixo e o fio de luz por cima
  ctx.strokeStyle = HRS_BRASS; ctx.lineWidth = 1.1 * s;
  poly(ctx, [[20 * s, 0], [L * 0.29, 0]]); ctx.stroke(); poly(ctx, [[L * 0.34, 0], [L * 0.51, 0]]); ctx.stroke();
  ctx.strokeStyle = HRS_STEEL_HI; ctx.lineWidth = 1 * s;
  poly(ctx, [[20 * s, -1.7 * s], [L * 0.29, -1.9 * s]]); ctx.stroke(); poly(ctx, [[L * 0.34, -2 * s], [L * 0.51, -2.1 * s]]); ctx.stroke();
  poly(ctx, [[L * 0.83, -4.4 * s], [L * 0.985, -0.4 * s]]); ctx.stroke();
  ctx.beginPath(); ctx.arc(e0, 0, er * 0.8, Math.PI + 0.5, TAU - 0.5); ctx.stroke();
  // os dois nós de latão e o contrapeso em anel
  ctx.fillStyle = HRS_BRASS; ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1;
  for (const u of [0.315, 0.53]) { ctx.beginPath(); ctx.ellipse(L * u, 0, 2.6 * s, 5.4 * s, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 7 * s; circle(ctx, 8.5 * s, 0, 8.4 * s); ctx.stroke();
  ctx.strokeStyle = HRS_STEEL; ctx.lineWidth = 4.6 * s; circle(ctx, 8.5 * s, 0, 8.4 * s); ctx.stroke();
  ctx.strokeStyle = HRS_STEEL_HI; ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.arc(8.5 * s, 0, 9.6 * s, -2.5, -0.6); ctx.stroke();
  ctx.fillStyle = HRS_BRASS; ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1; circle(ctx, 17 * s, 0, 2.6 * s); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- contorno pontilhado de um esqueleto (o Atrasado, o rastro do Retrocesso, as silhuetas do supremo) ----------
let HRS_OUT_CV = null, HRS_OUT_DOTS = null;
function hrsOutlinePaths(g, S, grow) {
  const R = S.R, lw = R.lw + grow, tw = R.tw + 4 + grow;
  if (lw <= 0.5) return;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (pts, w) => { if (w > 0.5 && pts.every(Boolean)) { g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); } };
  line([S.sh, S.eB, S.hB], lw); line([S.hip, S.kB, S.fB], lw); line([S.hip, S.neck], tw); line([S.hip, S.kF, S.fF], lw); line([S.sh, S.eF, S.hF], lw);
  // o guarda-pó até o joelho
  line([S.hip, hrsMix(S.hip, S.kF, 0.86)], lw + 9); line([S.hip, hrsMix(S.hip, S.kB, 0.86)], lw + 9);
  g.beginPath(); g.arc(S.head[0], S.head[1], Math.max(1, R.hr + grow / 2), 0, TAU); g.fill();
  if (S.tip && S.butt) {
    line([S.butt, S.tip], 7 + grow);
    g.beginPath(); g.arc(lerp(S.butt[0], S.tip[0], 0.05), lerp(S.butt[1], S.tip[1], 0.05), Math.max(1, 11 + grow / 2), 0, TAU); g.fill();
    g.beginPath(); g.arc(lerp(S.butt[0], S.tip[0], 0.735), lerp(S.butt[1], S.tip[1], 0.735), Math.max(1, 10 + grow / 2), 0, TAU); g.fill();
  }
}
function hrsOutlineFig(ctx, S, rgb, alpha, dx = 0, dy = 0) {
  if (!S || !S.hip || !(alpha > 0.01)) return;
  const col = `rgb(${rgb || HRS_SEPIA_RGB})`;
  const can = typeof document !== 'undefined' && document.createElement && typeof ctx.getTransform === 'function' && typeof ctx.drawImage === 'function';
  if (!can) {
    // sem tela de apoio (testes): traço fino e tracejado no eixo dos membros
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = col; ctx.lineWidth = 2; if (ctx.setLineDash) ctx.setLineDash([3, 4]);
    ctx.translate(dx, dy);
    for (const pts of [[S.sh, S.eB, S.hB], [S.hip, S.kB, S.fB], [S.hip, S.neck], [S.hip, S.kF, S.fF], [S.sh, S.eF, S.hF]]) { poly(ctx, pts); ctx.stroke(); }
    circle(ctx, S.head[0], S.head[1], S.R.hr); ctx.stroke();
    if (S.tip && S.butt) { poly(ctx, [S.butt, S.tip]); ctx.stroke(); }
    ctx.restore();
    return;
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const k of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip']) {
    const p = S[k];
    if (!p) continue;
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) return;
    x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
  }
  const pad = S.R.hr + 14; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const T = ctx.getTransform(), k = clamp(Math.hypot(T.a, T.b) || 1, 0.4, 3.2);
  const w = Math.ceil((x1 - x0) * k), h = Math.ceil((y1 - y0) * k);
  if (!(w > 2 && h > 2) || w > 2400 || h > 2400) return;
  if (!HRS_OUT_CV) HRS_OUT_CV = document.createElement('canvas');
  if (!HRS_OUT_DOTS) {
    HRS_OUT_DOTS = document.createElement('canvas'); HRS_OUT_DOTS.width = 9; HRS_OUT_DOTS.height = 9;
    const d = HRS_OUT_DOTS.getContext('2d'); d.fillStyle = '#fff'; d.fillRect(0, 0, 6, 6);
  }
  const cv = HRS_OUT_CV;
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height);
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  g.strokeStyle = col; g.fillStyle = col;
  hrsOutlinePaths(g, S, 0);
  // o miolo sai: fica só a casca; depois a casca vira pontos
  g.globalCompositeOperation = 'destination-out';
  hrsOutlinePaths(g, S, -Math.max(6.4, 7 / k));
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in';
  g.fillStyle = g.createPattern(HRS_OUT_DOTS, 'repeat'); g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  // sombra de tinta por baixo dos pontos: a silhueta lê em fundo claro e escuro
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.shadowColor = 'rgba(12,15,24,0.85)'; ctx.shadowBlur = 1.5; ctx.shadowOffsetX = 1.6; ctx.shadowOffsetY = 1.6;
  ctx.drawImage(cv, 0, 0, w, h, x0 + dx, y0 + dy, x1 - x0, y1 - y0);
  ctx.restore();
}

// ---------- pano: guarda-pó de trás, mantelete e avental (a malha é a física; o desenho é daqui) ----------
const hrsCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.hrs === kind);
function hrsDrawCloth(ctx, view, cl, fill, hem, folds, shift = [0, 0]) {
  if (!cl || !cl.ready) return null;
  const sx = (view.shakeX || 0) + shift[0], out = catmullPts(cl.outline(sx), 2).map(p => [p[0], p[1] + shift[1]]);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  hrsFill(ctx, out, fill, HRS_INK, 1.8);
  // dobras e o fio de luz da barra
  ctx.strokeStyle = folds; ctx.lineWidth = 1.6;
  for (let c = 1; c < cl.cols - 1; c++) { const col = catmullPts(cl.column(c, sx), 2).map(p => [p[0], p[1] + shift[1]]); poly(ctx, col.slice(1)); ctx.stroke(); }
  const bar = [];
  for (let c = 0; c < cl.cols; c++) bar.push([cl.x[cl.idx(c, cl.rows - 1)] + sx, cl.y[cl.idx(c, cl.rows - 1)] + shift[1] - 2.2]);
  ctx.strokeStyle = hem; ctx.lineWidth = 1.5; poly(ctx, catmullPts(bar, 2)); ctx.stroke();
  return out;
}

// ---------- pernas: calça escura, a aba do guarda-pó sobre a coxa e a bota ----------
function hrsDrawLeg(ctx, S, knee, foot, s, back, L) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const ank = hrsMix(knee, foot, 0.72);
  hrsTube(ctx, [hip, knee, ank], 10.5 * s, back ? '#0e1322' : L.pants);
  if (!back) { ctx.strokeStyle = 'rgba(157,185,242,0.28)'; ctx.lineWidth = 1; poly(ctx, [hrsMix(hip, knee, 0.5), knee, hrsMix(knee, ank, 0.8)]); ctx.stroke(); }
  // cano da bota e o pé
  hrsTube(ctx, [ank, foot], 11 * s, back ? '#1c110a' : L.boot, HRS_INK, 2.6);
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  hrsFill(ctx, [[-8, -10], [-9, -2], [-5, 0], [17, 0], [20, -3], [16, -7], [6, -10]], back ? '#1c110a' : L.boot, HRS_INK, 1.5);
  ctx.strokeStyle = back ? '#3a2616' : L.bootHi; ctx.lineWidth = 1.3; poly(ctx, [[-6, -1.2], [17, -1.2]]); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = back ? '#3a2616' : L.bootHi; ctx.lineWidth = 1.4;
  const c = hrsSide(knee, foot, 6 * s); poly(ctx, [[ank[0] + c[0], ank[1] + c[1]], [ank[0] - c[0], ank[1] - c[1]]]); ctx.stroke();
}
// a aba do guarda-pó sobre a coxa: reta, até o joelho, com o fio de luz na barra
function hrsDrawSkirt(ctx, S, knee, s, back, L) {
  const hem = hrsMix(S.hip, knee, 0.9), q = hrsQuad(hrsMix(S.hip, knee, -0.06), hem, 11.5 * s, 13.5 * s);
  hrsFill(ctx, q, back ? L.coatLo : L.coat, HRS_INK, 1.7);
  ctx.strokeStyle = back ? 'rgba(50,70,110,0.7)' : L.coatHi; ctx.lineWidth = 1.5; poly(ctx, [hrsMix(q[1], q[2], 0.06), hrsMix(q[1], q[2], 0.94)].map(p => hrsMix(p, S.hip, 0.035))); ctx.stroke();
}

// ---------- braço: manga arregaçada com braçadeira de latão, antebraço e mão ----------
function hrsDrawArm(ctx, sh, el, hand, s, back, L, grip) {
  const cuff = hrsMix(sh, el, 0.9);
  hrsTube(ctx, [el, hand], 7.4 * s, back ? L.skinLo : L.skin, '#3a2416', 2.6);
  hrsTube(ctx, [sh, cuff], 12.5 * s, back ? L.coatLo : L.coat);
  // a manga enrolada no cotovelo e a braçadeira
  const n = hrsSide(sh, el, 7.6 * s);
  ctx.lineCap = 'round';
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 6.4 * s; poly(ctx, [[cuff[0] + n[0], cuff[1] + n[1]], [cuff[0] - n[0], cuff[1] - n[1]]]); ctx.stroke();
  ctx.strokeStyle = back ? '#25345a' : L.coatHi; ctx.lineWidth = 4 * s; poly(ctx, [[cuff[0] + n[0], cuff[1] + n[1]], [cuff[0] - n[0], cuff[1] - n[1]]]); ctx.stroke();
  const g = hrsMix(sh, el, 0.52), m = hrsSide(sh, el, 6.6 * s);
  ctx.strokeStyle = back ? L.brassLo : L.brass; ctx.lineWidth = 2.2 * s; poly(ctx, [[g[0] + m[0], g[1] + m[1]], [g[0] - m[0], g[1] - m[1]]]); ctx.stroke();
  // a mão: punho fechado quando segura (grip), aberta e fina quando solta
  const dx = hand[0] - el[0], dy = hand[1] - el[1], d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(hand[0] + dx / d * 2 * s, hand[1] + dy / d * 2 * s); ctx.rotate(ang);
  ctx.fillStyle = back ? L.skinLo : L.skin; ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(0, 0, (grip ? 5.4 : 6.6) * s, (grip ? 5.2 : 4) * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (grip) { ctx.lineWidth = 0.9; poly(ctx, [[-1 * s, -4 * s], [-1 * s, 4 * s]]); ctx.stroke(); poly(ctx, [[2 * s, -3.6 * s], [2 * s, 3.6 * s]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- tronco: guarda-pó, mantelete, gola alta e o avental de couro ----------
function hrsDrawTorso(ctx, S, fr, L, view) {
  const s = S.R.s, T = fr.T, tw = S.R.tw, at = (a, b) => hrsRigAt(S, fr, a, b * tw);
  // ombros caídos: o alto do tronco é mais estreito e desce para trás
  const body = [at(T * 1.0, -0.4), at(T * 0.88, -0.78), at(T * 0.52, -0.74), at(T * 0.1, -0.7), at(-7 * s, -0.74),
    at(-7 * s, 0.7), at(T * 0.24, 0.66), at(T * 0.6, 0.64), at(T * 0.86, 0.58), at(T * 0.99, 0.3)];
  hrsFill(ctx, body, L.coat, null);
  hrsFill(ctx, [at(T * 0.98, -0.4), at(T * 0.88, -0.78), at(T * 0.52, -0.74), at(T * 0.1, -0.7), at(-7 * s, -0.74), at(-7 * s, -0.36), at(T * 0.9, -0.18)], L.coatLo, null);
  hrsFill(ctx, body, null, HRS_INK, 1.9);
  // costura das costas (fio de luz) e a fenda
  ctx.strokeStyle = 'rgba(50,70,110,0.9)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.84, -0.6), at(T * 0.1, -0.56), at(-6 * s, -0.58)]); ctx.stroke();
  // o avental de couro: o peitilho (a maior mancha da frente), a alça do pescoço e o cadarço da cintura
  const bib = [at(T * 0.8, 0.02), at(T * 0.83, 0.6), at(T * 0.58, 0.68), at(T * 0.22, 0.72), at(-8 * s, 0.78), at(-8 * s, -0.16), at(T * 0.16, -0.2), at(T * 0.2, -0.02)];
  hrsFill(ctx, bib, L.apron, HRS_INK, 1.7);
  hrsFill(ctx, [at(T * 0.8, 0.44), at(T * 0.83, 0.6), at(T * 0.58, 0.68), at(T * 0.22, 0.72), at(-8 * s, 0.78), at(-8 * s, 0.5), at(T * 0.3, 0.46)], L.apronHi, null);
  ctx.strokeStyle = L.apronLo; ctx.lineWidth = 1.1;
  poly(ctx, [at(T * 0.76, 0.1), at(T * 0.2, 0.06), at(-6 * s, -0.06)]); ctx.stroke();
  // alça e cadarço
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 4.2 * s; poly(ctx, [at(T * 0.8, 0.3), at(T * 1.0, -0.06)]); ctx.stroke();
  ctx.strokeStyle = L.apronLo; ctx.lineWidth = 2.4 * s; poly(ctx, [at(T * 0.8, 0.3), at(T * 1.0, -0.06)]); ctx.stroke();
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 4.6 * s; poly(ctx, [at(T * 0.17, -0.74), at(T * 0.19, 0.74)]); ctx.stroke();
  ctx.strokeStyle = L.apronLo; ctx.lineWidth = 2.8 * s; poly(ctx, [at(T * 0.17, -0.74), at(T * 0.19, 0.74)]); ctx.stroke();
  // bolso do peito com as ferramentas (chave de fenda de latão, pinça de aço) e dois rebites
  hrsFill(ctx, [at(T * 0.66, 0.16), at(T * 0.67, 0.56), at(T * 0.44, 0.6), at(T * 0.43, 0.18)], L.apronLo, HRS_INK, 1);
  ctx.lineWidth = 2 * s; ctx.strokeStyle = HRS_BRASS; poly(ctx, [at(T * 0.62, 0.28), at(T * 0.82, 0.22)]); ctx.stroke();
  ctx.strokeStyle = HRS_STEEL_HI; ctx.lineWidth = 1.4 * s; poly(ctx, [at(T * 0.62, 0.42), at(T * 0.79, 0.4)]); ctx.stroke(); poly(ctx, [at(T * 0.62, 0.5), at(T * 0.77, 0.5)]); ctx.stroke();
  ctx.fillStyle = HRS_BRASS; ctx.strokeStyle = HRS_INK; ctx.lineWidth = 0.9;
  for (const p of [at(T * 0.77, 0.08), at(T * 0.19, 0.6)]) { circle(ctx, p[0], p[1], 2.1 * s); ctx.fill(); ctx.stroke(); }
  // mantelete: a pala curta dos ombros, com a barra clara
  const yoke = [at(T * 1.0, -0.42), at(T * 0.9, -0.88), at(T * 0.68, -0.98), at(T * 0.6, -0.5), at(T * 0.66, 0.2), at(T * 0.78, 0.66), at(T * 0.9, 0.62), at(T * 1.0, 0.32)];
  hrsFill(ctx, yoke, '#22305a', HRS_INK, 1.7);
  ctx.strokeStyle = L.coatHi; ctx.lineWidth = 1.5; poly(ctx, [at(T * 0.7, -0.94), at(T * 0.63, -0.5), at(T * 0.69, 0.2), at(T * 0.8, 0.62)]); ctx.stroke();
  // gola alta: sobe pelo pescoço, aberta na frente, com um botão de latão
  const collar = [at(T * 0.96, -0.46), at(T * 1.2, -0.4), at(T * 1.24, 0.1), at(T * 1.14, 0.34), at(T * 0.97, 0.36)];
  hrsFill(ctx, collar, L.coat, HRS_INK, 1.7);
  ctx.strokeStyle = L.coatHi; ctx.lineWidth = 1.3; poly(ctx, [at(T * 1.19, -0.36), at(T * 1.22, 0.08), at(T * 1.13, 0.3)]); ctx.stroke();
  const bt = at(T * 1.03, 0.26); ctx.fillStyle = HRS_BRASS; circle(ctx, bt[0], bt[1], 2 * s); ctx.fill(); ctx.strokeStyle = HRS_INK; ctx.lineWidth = 0.9; ctx.stroke();
  // a saia do avental: a placa de couro com mola de ângulo (draw-chrono-rig.js), com o bolsão das ferramentas
  const ap = view.extra && view.extra.apron;
  if (ap && ap.ready) {
    const sh =[fr.nx * tw * 0.36 * fr.fa, fr.ny * tw * 0.36 * fr.fa];
    hrsDrawCloth(ctx, view, ap, L.apron, L.apronHi, 'rgba(90,58,30,0.75)', sh);
    const c0 = ap.column(0, (view.shakeX || 0) + sh[0]), c2 = ap.column(ap.cols - 1, (view.shakeX || 0) + sh[0]);
    const q = (c, r, u) => hrsMix([c0[r][0], c0[r][1] + sh[1]], [c2[r][0], c2[r][1] + sh[1]], u);
    hrsFill(ctx, [q(0, 2, 0.2), q(0, 2, 0.86), q(0, 4, 0.84), q(0, 4, 0.22)], L.apronLo, HRS_INK, 1);
    ctx.strokeStyle = HRS_STEEL_HI; ctx.lineWidth = 1.5 * s; poly(ctx, [q(0, 1, 0.42), q(0, 2, 0.44)]); ctx.stroke();
    ctx.strokeStyle = HRS_BRASS; poly(ctx, [q(0, 1, 0.66), q(0, 2, 0.66)]); ctx.stroke();
  }
}

// ---------- cabeça: perfil de velho relojoeiro — testa alta, sobrancelha de palha, nariz comprido, cavanhaque fino em
// ponta, o cabelo prata penteado para trás e preso baixo na nuca; por cima, a lupa tripla ----------
function hrsDrawHead(ctx, S, ex, L) {
  const hr = S.R.hr, c = S.head, s = S.R.s, hd = hrsRigHead(S), SK = '#3a2416';
  const at = (a, b) => [c[0] + hd.ux * a * hr + hd.nx * b * hr, c[1] + hd.uy * a * hr + hd.ny * b * hr];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // pescoço (projetado à frente) e o rabo curto de cabelo na nuca, por trás de tudo
  hrsTube(ctx, [S.neck, hrsMix(S.neck, c, 0.55)], 7 * s, L.skinLo, SK, 2.4);
  hrsFill(ctx, [at(-0.3, -0.86), at(-0.62, -1.02), at(-1.18, -1.2), at(-1.42, -1.02), at(-0.98, -0.82), at(-0.64, -0.66)], L.hairLo, HRS_INK, 1.4);
  // o crânio e o queixo: a cabeça é mais comprida que redonda, com o maxilar à frente
  const face = [at(1.0, -0.1), at(0.96, 0.42), at(0.7, 0.86), at(0.34, 1.0), at(0.02, 0.98), at(-0.36, 0.96), at(-0.7, 0.84), at(-0.98, 0.5), at(-0.92, 0.06), at(-0.66, -0.4), at(-0.5, -0.86), at(0.1, -1.02), at(0.66, -0.8)];
  hrsFill(ctx, face, L.skin, null);
  // sombra do rosto (a face de trás e debaixo do maxilar)
  hrsFill(ctx, [at(-0.98, 0.5), at(-0.92, 0.06), at(-0.66, -0.4), at(-0.5, -0.86), at(-0.2, -0.6), at(-0.5, -0.1), at(-0.72, 0.4)], L.skinLo, null);
  hrsFill(ctx, face, null, SK, 2);
  // nariz comprido e fino, de quem olha de perto
  hrsFill(ctx, [at(0.26, 0.94), at(0.0, 1.36), at(-0.2, 1.3), at(-0.24, 0.98)], L.skin, SK, 1.6);
  ctx.strokeStyle = SK; ctx.lineWidth = 1; poly(ctx, [at(-0.2, 1.12), at(-0.14, 1.0)]); ctx.stroke();
  // cabelo prata: entradas fundas, penteado para trás em três mechas até a amarra da nuca
  const hair = [at(0.78, 0.5), at(1.04, 0.16), at(1.1, -0.34), at(0.86, -0.84), at(0.3, -1.12), at(-0.34, -1.08), at(-0.66, -0.78), at(-0.44, -0.5), at(-0.06, -0.52), at(0.3, -0.3), at(0.56, 0.1)];
  hrsFill(ctx, hair, L.hair, HRS_INK, 1.6);
  ctx.strokeStyle = L.hairLo; ctx.lineWidth = 1.1;
  poly(ctx, [at(0.92, 0.1), at(0.8, -0.5), at(0.2, -0.96)]); ctx.stroke(); poly(ctx, [at(0.7, 0.14), at(0.5, -0.5), at(-0.12, -0.88)]); ctx.stroke(); poly(ctx, [at(0.44, -0.1), at(0.1, -0.62), at(-0.4, -0.8)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2; poly(ctx, [at(1.0, -0.06), at(0.92, -0.5), at(0.62, -0.86)]); ctx.stroke();
  // a costeleta que desce até o maxilar
  hrsFill(ctx, [at(0.3, -0.3), at(-0.02, -0.5), at(-0.5, -0.36), at(-0.44, -0.12), at(0.0, -0.1)], L.hair, HRS_INK, 1.2);
  // orelha
  const er = at(-0.06, -0.08);
  ctx.fillStyle = L.skin; ctx.beginPath(); ctx.ellipse(er[0], er[1], hr * 0.15, hr * 0.22, Math.atan2(hd.uy, hd.ux), 0, TAU); ctx.fill(); ctx.strokeStyle = SK; ctx.lineWidth = 1.3; ctx.stroke();
  // a fita (azul do guarda-pó, ponta de latão) que amarra o cabelo, com física
  if (ex && ex.ribbon.ready) {
    const pts = catmullPts(ex.ribbon.pts.map(p => [p[0], p[1]]), 2);
    ctx.strokeStyle = HRS_INK; ctx.lineWidth = 4.6 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = L.coatHi; ctx.lineWidth = 2.6 * s; poly(ctx, pts); ctx.stroke();
    const e = pts[pts.length - 1]; ctx.fillStyle = HRS_BRASS; circle(ctx, e[0], e[1], 2 * s); ctx.fill(); ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1; ctx.stroke();
  }
  const tie = at(-0.52, -0.84);
  ctx.fillStyle = L.coatHi; circle(ctx, tie[0], tie[1], hr * 0.15); ctx.fill(); ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1.4; ctx.stroke();
  // o olho (apertado, de míope), a ruga do canto e a sobrancelha de palha que avança sobre ele
  const eye = at(0.12, 0.62);
  ctx.strokeStyle = SK; ctx.lineWidth = 1.5; poly(ctx, [at(0.14, 0.44), at(0.08, 0.8)]); ctx.stroke();
  ctx.fillStyle = HRS_INK; ctx.beginPath(); ctx.ellipse(eye[0], eye[1], 2 * s, 1.7 * s, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 0.9; poly(ctx, [at(0.06, 0.36), at(0.0, 0.2)]); ctx.stroke(); poly(ctx, [at(-0.08, 0.5), at(-0.2, 0.78)]); ctx.stroke();
  hrsFill(ctx, [at(0.3, 0.3), at(0.48, 0.62), at(0.44, 1.04), at(0.3, 1.1), at(0.26, 0.7)], L.hair, HRS_INK, 1.2);
  // bigode curto e o cavanhaque fino, em ponta, apontado para a frente
  hrsFill(ctx, [at(-0.34, 0.74), at(-0.3, 1.06), at(-0.52, 1.1), at(-0.5, 0.78)], L.hair, HRS_INK, 1.1);
  ctx.strokeStyle = SK; ctx.lineWidth = 1.1; poly(ctx, [at(-0.58, 0.8), at(-0.6, 0.98)]); ctx.stroke();
  hrsFill(ctx, [at(-0.74, 0.52), at(-0.8, 0.9), at(-1.12, 1.04), at(-1.58, 0.98), at(-1.08, 0.72)], L.hair, HRS_INK, 1.3);
  ctx.strokeStyle = L.hairLo; ctx.lineWidth = 0.9; poly(ctx, [at(-0.86, 0.74), at(-1.36, 0.94)]); ctx.stroke();
  hrsDrawLoupe(ctx, S, ex, at, hr, s);
}
// lupa tripla de relojoeiro: tira de couro na testa, dobradiça de latão na têmpora e três lentes em braços próprios —
// a grande baixada sobre o olho, as duas menores levantadas em leque. As lentes atrasam (mola) e batem no pouso
function hrsDrawLoupe(ctx, S, ex, at, hr, s) {
  const lx = ex ? ex.loupe.x[0] : 0, ly = ex ? ex.loupe.x[1] : 0, f = Math.sign(S.face) || 1;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // a tira de couro, da nuca à testa, com a fivela
  const band = [at(0.34, -0.98), at(0.62, -0.3), at(0.7, 0.4), at(0.62, 0.86)];
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 5 * s; poly(ctx, band); ctx.stroke();
  ctx.strokeStyle = '#6a4424'; ctx.lineWidth = 3 * s; poly(ctx, band); ctx.stroke();
  ctx.strokeStyle = '#a9773f'; ctx.lineWidth = 0.9; poly(ctx, [at(0.38, -0.9), at(0.66, -0.26), at(0.74, 0.4)]); ctx.stroke();
  const hinge = at(0.6, 0.56);
  // cada lente: [ao longo de u, ao longo de n, raio, quanto a mola pesa]
  const lens = [[0.1, 0.98, 0.33, 1], [0.66, 1.26, 0.25, 1.5], [1.06, 0.94, 0.19, 2]];
  for (let i = lens.length - 1; i >= 0; i--) {
    const [a, b, r, k] = lens[i], q = at(a, b), p = [q[0] + lx * f * k * 0.5, q[1] + ly * k * 0.5], R = hr * r;
    // o braço: da dobradiça até a borda da lente, com um cotovelo
    const dx = p[0] - hinge[0], dy = p[1] - hinge[1], d = Math.hypot(dx, dy) || 1, rim = [p[0] - dx / d * R, p[1] - dy / d * R];
    const el = [lerp(hinge[0], rim[0], 0.5) - dy / d * 3 * s * (i - 1), lerp(hinge[1], rim[1], 0.5) + dx / d * 3 * s * (i - 1)];
    ctx.strokeStyle = HRS_INK; ctx.lineWidth = 3.6 * s; poly(ctx, [hinge, el, rim]); ctx.stroke();
    ctx.strokeStyle = HRS_BRASS; ctx.lineWidth = 1.9 * s; poly(ctx, [hinge, el, rim]); ctx.stroke();
    // o aro de latão, o vidro azulado e o reflexo
    ctx.fillStyle = i === 0 ? 'rgba(157,185,242,0.5)' : 'rgba(157,185,242,0.34)'; circle(ctx, p[0], p[1], R); ctx.fill();
    ctx.strokeStyle = HRS_INK; ctx.lineWidth = 3.4 * s; circle(ctx, p[0], p[1], R); ctx.stroke();
    ctx.strokeStyle = HRS_BRASS; ctx.lineWidth = 1.8 * s; circle(ctx, p[0], p[1], R); ctx.stroke();
    ctx.strokeStyle = HRS_BRASS_HI; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(p[0], p[1], R + 0.6 * s, -2.6, -0.9); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p[0], p[1], R * 0.56, -2.5, -1.4); ctx.stroke();
    if (i === 0) { ctx.fillStyle = HRS_INK; ctx.beginPath(); ctx.ellipse(p[0] - (S.head[0] - p[0]) * -0.12, p[1], 2.6 * s, 2.2 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; circle(ctx, p[0] + f * 1.2 * s, p[1] - 1 * s, 0.8 * s); ctx.fill(); }
  }
  ctx.fillStyle = HRS_BRASS; ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1.1; circle(ctx, hinge[0], hinge[1], 2.8 * s); ctx.fill(); ctx.stroke();
}

// ---------- corrente, relógio de bolso e engrenagens ----------
function hrsDrawChain(ctx, ex, s) {
  if (!ex || !ex.chain.ready) return;
  const pts = catmullPts(ex.chain.pts.map(p => [p[0], p[1]]), 2);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 3.4 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = HRS_BRASS; ctx.lineWidth = 1.9 * s; if (ctx.setLineDash) ctx.setLineDash([3.2 * s, 2.2 * s]); poly(ctx, pts); ctx.stroke();
  if (ctx.setLineDash) ctx.setLineDash([]);
  ctx.fillStyle = HRS_BRASS; ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1; circle(ctx, pts[0][0], pts[0][1], 2.4 * s); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function hrsDrawWatch(ctx, ex, s, L) {
  if (!ex || !ex.chain.ready) return;
  const [x, y] = ex.watch, r = HRS_WATCH_R * s, lid = clamp(ex.lid, 0, 1), d = ex.watchDir;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  ctx.save(); ctx.lineJoin = 'round';
  // a coroa e a argola, viradas para a corrente
  const cx = x - d[0] * r * 1.05, cy = y - d[1] * r * 1.05;
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 2.6 * s; circle(ctx, cx - d[0] * 2.6 * s, cy - d[1] * 2.6 * s, 2.6 * s); ctx.stroke();
  ctx.strokeStyle = HRS_BRASS_HI; ctx.lineWidth = 1.3 * s; circle(ctx, cx - d[0] * 2.6 * s, cy - d[1] * 2.6 * s, 2.6 * s); ctx.stroke();
  ctx.fillStyle = L.brassLo; ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1; circle(ctx, cx, cy, 2.3 * s); ctx.fill(); ctx.stroke();
  // a caixa de latão
  ctx.fillStyle = L.brass; circle(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1.7; circle(ctx, x, y, r); ctx.stroke();
  if (lid > 0.08) {
    // aberto: o esmalte com as marcas e os ponteiros; a tampa de pé ao lado
    hrsDialFace(ctx, x, y, r * 0.78, { fill: true, hand: -Math.PI / 2 + ex.corda / 12 * TAU, hand2: -Math.PI / 2 + ((ex.t * 0.004) % 1) * TAU, alpha: lid });
    const px = -d[1], py = d[0];
    ctx.save(); ctx.translate(x + px * r * (0.9 + 0.9 * lid), y + py * r * (0.9 + 0.9 * lid)); ctx.rotate(Math.atan2(py, px));
    ctx.fillStyle = L.brass; ctx.beginPath(); ctx.ellipse(0, 0, r * (1 - 0.72 * lid), r, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = HRS_INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  } else {
    // fechado: a tampa gravada
    ctx.strokeStyle = L.brassLo; ctx.lineWidth = 1.1; circle(ctx, x, y, r * 0.62); ctx.stroke();
    ctx.strokeStyle = L.brassHi; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r * 0.8, -2.5, -1.1); ctx.stroke();
    ctx.fillStyle = L.brassLo; circle(ctx, x, y, r * 0.16); ctx.fill();
  }
  if (ex.pulse > 0.08) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${HRS_BRASS_RGB},${0.5 * ex.pulse})`; circle(ctx, x, y, r * (1.3 + ex.pulse)); ctx.fill(); }
  ctx.restore();
}
function hrsDrawGears(ctx, ex, front, s, L) {
  if (!ex || !ex.gears.ready) return;
  const sizes = [11, 8.5, 10, 7.5], teeth = [10, 8, 9, 7];
  for (let i = 0; i < ex.gears.items.length; i++) {
    const q = ex.gears.items[i], k = ex.gearK[i];
    if (k < 0.04 || (q.depth >= 0) !== front || !Number.isFinite(q.x) || !Number.isFinite(q.y)) continue;
    const r = sizes[i] * s * k * (front ? 1 : 0.86), steel = i % 2 === 1;
    ctx.save(); ctx.globalAlpha *= front ? 1 : 0.9;
    // engrenadas: vizinhas giram ao contrário, na razão dos dentes
    hrsGearShape(ctx, q.x, q.y, r, teeth[i], (i % 2 ? -1 : 1) * ex.gearRot * 10 / teeth[i], steel ? HRS_STEEL : L.brass, HRS_INK, 0.36);
    ctx.strokeStyle = steel ? HRS_STEEL_HI : L.brassHi; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q.x, q.y, r * 0.58, -2.6, -1.0); ctx.stroke();
    ctx.restore();
  }
}

// ---------- o Atrasado, a entrada e o rastro do Retrocesso (tudo sépia, só contorno) ----------
function hrsDrawPast(ctx, S, view, env) {
  const ex = view.extra, F = ex ? ex.F : null;
  if (!ex || !F) return;
  // a entrada: o Atrasado chega primeiro (o corpo ainda escondido); depois espera parado onde ele vai parar
  if (F.anim === 'intro') {
    if (F.af < HRS_INTRO_PASS) hrsOutlineFig(ctx, S, HRS_SEPIA_RGB, 0.95);
    else if (ex.introS) hrsOutlineFig(ctx, ex.introS, HRS_SEPIA_RGB, 0.9 * clamp((134 - F.af) / 20, 0, 1));
    return;
  }
  if (!env || !env.M || !F.hist || F.st === 'cine' || F.st === 'victory') return;
  const sn = F.st === 'attack' && F.mv === 'SN' && !F.hrsDry;
  if (sn) {
    // Retrocesso: quatro contornos do caminho já desfeito, recolhidos de trás para a frente
    const n = ex.buf.length, k = clamp((16 - F.mf) / 6, 0, 1);
    for (let i = 4; i >= 1; i--) { const P = ex.buf[n - 1 - i * 2]; if (P && F.mf >= 2 + i) hrsOutlineFig(ctx, P, HRS_SEPIA_RGB, (0.75 - i * 0.13) * k); }
    return;
  }
  const H = F.hist, past = H.length > HRS_PAST ? H[H.length - 1 - HRS_PAST] : null, P0 = ex.pastSkel();
  if (!past || !P0 || !Number.isFinite(past.x)) return;
  const dist = Math.hypot(past.x - F.x, past.y - F.y), a = clamp((dist - 10) / 46, 0.1, 1) * (0.86 + 0.08 * Math.sin(view.t * 0.1));
  // seis pontos no caminho da volta (do mais novo ao mais velho, crescendo até a silhueta)
  if (dist > 24) {
    ctx.save();
    for (let k = 1; k <= 6; k++) {
      const p = H[H.length - 1 - Math.round(HRS_PAST * k / 7)];
      if (!p) continue;
      const r = 2 + k * 0.42, y = Math.min(p.y, 0) - 5;
      ctx.fillStyle = HRS_INK; circle(ctx, p.x, y, r + 1.3); ctx.fill();
      ctx.fillStyle = HRS_SEPIA; circle(ctx, p.x, y, r); ctx.fill();
    }
    ctx.restore();
  }
  hrsOutlineFig(ctx, P0, HRS_SEPIA_RGB, a, past.x - P0.X, past.y - P0.Y);
}

// na guarda (parado, andando, correndo, freando) o Ponteiro é desenhado antes da cabeça: às onze, com a cabeça projetada
// à frente, a ponta passa rente à lupa, e o rosto tem de ler
const HRS_PTR_BEHIND = new Set(['idle', 'walk', 'run', 'brake']);
function hrsPointerBehind(view, S) {
  const F = view.extra && view.extra.F;
  return !!(F && S.tip && S.butt && HRS_PTR_BEHIND.has(F.st));
}

// ---------- HUD ----------
// o Guardado: trecho sépia na própria barra de vida, logo depois da vida atual (a geometria é a de HUD.drawBar)
function hrsHudSaved(ctx, F, B) {
  const sv = Math.min(F.hrsSaved || 0, F.hpMax - F.hp);
  if (!(sv > 0) || typeof Display === 'undefined' || !Display.view) return;
  const V = Display.view, K = B.K, top = V.y + 26 * K, w = Math.min(V.w * 0.4, 760 * K), h = 34 * K, dir = B.side === 0 ? -1 : 1;
  const x0 = V.x + V.w / 2 + dir * 70 * K, sl = h * 0.6, u1 = 1 - F.hp / F.hpMax, u0 = Math.max(0, u1 - sv / F.hpMax);
  const xa = x0 + dir * w * u0, xb = x0 + dir * w * u1;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(xa, top); ctx.lineTo(xb, top); ctx.lineTo(xb - dir * sl, top + h); ctx.lineTo(xa - dir * sl, top + h); ctx.closePath();
  ctx.fillStyle = HRS_SEPIA; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(12,15,24,0.5)'; ctx.lineWidth = 1.6 * K;
  for (let x = Math.min(xa, xb) - h * 2; x < Math.max(xa, xb) + h; x += 7 * K) { ctx.beginPath(); ctx.moveTo(x, top + h); ctx.lineTo(x + h * 0.6, top); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 2 * K; ctx.stroke();
  ctx.restore();
}
// o relógio de bolso da Corda: do lado de DENTRO do medidor (depois da ponta que dá para o meio da tela), na linha dele;
// do lado de fora ele saía da tela
function hrsHudWatch(ctx, M, F, B) {
  const K = B.K, left = B.side === 0, r = 15 * K, x = left ? B.x + B.w + 24 * K : B.x - 24 * K, y = B.y + B.h / 2 - 1 * K;
  const corda = F.hrsCorda || 0, dead = F.hrsDeadT > 0, off = F.hrsOffT > 0, t = M ? M.frame : 0;
  ctx.save();
  // coroa e argola
  ctx.fillStyle = HRS_INK; ctx.fillRect(x - 3.4 * K, y - r - 6.5 * K, 6.8 * K, 6 * K);
  ctx.fillStyle = HRS_BRASS; ctx.fillRect(x - 2.2 * K, y - r - 5.4 * K, 4.4 * K, 4 * K);
  ctx.fillStyle = HRS_INK; circle(ctx, x, y, r + 3.4 * K); ctx.fill();
  ctx.fillStyle = dead ? '#6d6657' : off && t % 8 < 4 ? '#ffb36a' : HRS_BRASS; circle(ctx, x, y, r + 1.4 * K); ctx.fill();
  ctx.fillStyle = dead ? '#b9b2a2' : HRS_ENAMEL; circle(ctx, x, y, r - 1.2 * K); ctx.fill();
  // o setor da Corda (latão; na Meia-Noite, cheio e claro)
  if (corda > 0) {
    ctx.fillStyle = corda >= 12 ? `rgba(${HRS_BRASS_RGB},${0.55 + 0.25 * Math.sin(t * 0.2)})` : `rgba(${HRS_BRASS_RGB},0.42)`;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 1.6 * K, -Math.PI / 2, -Math.PI / 2 + corda / 12 * TAU); ctx.closePath(); ctx.fill();
  }
  ctx.lineCap = 'butt';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU - Math.PI / 2, price = i === 3 || i === 4, r0 = r * (price ? 0.52 : 0.72), r1 = r * 0.9;
    ctx.strokeStyle = price ? HRS_STEEL : HRS_INK; ctx.lineWidth = (price ? 3.2 : 1.2) * K;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke();
  }
  // o ponteiro grande na Corda (parado e torto com o relógio parado)
  const a = -Math.PI / 2 + corda / 12 * TAU + (dead ? Math.sin(t * 1.3) * 0.05 : 0);
  ctx.lineCap = 'round';
  ctx.strokeStyle = HRS_INK; ctx.lineWidth = 3.6 * K; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r * 0.16, y - Math.sin(a) * r * 0.16); ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
  ctx.strokeStyle = dead ? '#7a2a2a' : HRS_STEEL; ctx.lineWidth = 2 * K; ctx.stroke();
  ctx.fillStyle = HRS_BRASS; circle(ctx, x, y, 1.8 * K); ctx.fill();
  ctx.restore();
}

Object.assign(HRS_DEF.look, {
  attach: hrsAttach,
  hudLabel(M, F) {
    if (F.hrsCorda === undefined) return null;
    if (F.hrsDeadT > 0) return { text: 'RELÓGIO PARADO', color: '#d98a7a' };
    if (F.hrsOffT > 0) return { text: 'FORA DE HORA', color: '#ffb36a' };
    if (F.hrsCorda >= 12) return { text: 'MEIA-NOITE', color: HRS_BRASS_HI };
    if (F.hrsCorda <= 0) return { text: 'SEM CORDA', color: '#b9b2a2' };
    return { text: 'CORDA ' + F.hrsCorda, color: HRS_STEEL_HI };
  },
  hudDraw(ctx, M, F, B) {
    if (F.hrsCorda === undefined) return;
    hrsHudWatch(ctx, M, F, B);
    hrsHudSaved(ctx, F, B);
  },
  // atrás do corpo: o Atrasado, as engrenagens de trás, a aba de trás do guarda-pó e a capa do mantelete
  drawBack(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = HRS_DEF.look;
    hrsDrawPast(ctx, S, view, env);
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis;
    hrsDrawGears(ctx, ex, false, s, L);
    hrsDrawCloth(ctx, view, hrsCloth(view, 'coat'), L.coatLo, 'rgba(50,70,110,0.85)', 'rgba(0,0,0,0.35)');
    hrsDrawCloth(ctx, view, hrsCloth(view, 'mantle'), '#1e2a4e', L.coatHi, 'rgba(0,0,0,0.3)');
    ctx.restore();
  },
  // o corpo: braço de trás (com o relógio na mão), pernas, guarda-pó, avental e cabeça (na guarda, o Ponteiro vem antes
  // da cabeça: a ponta às onze passa perto da lupa, e o rosto fica por cima)
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = HRS_DEF.look, fr = hrsRigFrame(S);
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const two = S.P[PX.sbw] > 0.5;
    if (!two) hrsDrawWatch(ctx, ex, s, L);
    hrsDrawArm(ctx, S.sh, S.eB, S.hB, s, true, L, two || (ex && ex.holdK > 0.5));
    hrsDrawLeg(ctx, S, S.kB, S.fB, s, true, L);
    hrsDrawSkirt(ctx, S, S.kB, s, true, L);
    hrsDrawLeg(ctx, S, S.kF, S.fF, s, false, L);
    hrsDrawSkirt(ctx, S, S.kF, s, false, L);
    hrsDrawTorso(ctx, S, fr, L, view);
    hrsDrawChain(ctx, ex, s);
    if (two) hrsDrawWatch(ctx, ex, s, L);
    if (hrsPointerBehind(view, S)) hrsPointerShape(ctx, S.butt, S.tip, s, clamp(S.P[PX.glow], 0, 1));
    hrsDrawHead(ctx, S, ex, L);
    ctx.restore();
  },
  // na frente: o Ponteiro, o braço da frente por cima dele e as engrenagens da frente
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = HRS_DEF.look;
    if (vis < 0.3) return;
    ctx.save(); ctx.globalAlpha = vis;
    if (!hrsPointerBehind(view, S)) hrsPointerShape(ctx, S.butt, S.tip, s, clamp(S.P[PX.glow], 0, 1));
    hrsDrawArm(ctx, S.sh, S.eF, S.hF, s, false, L, !!S.tip);
    hrsDrawGears(ctx, ex, true, s, L);
    ctx.restore();
  },
});
