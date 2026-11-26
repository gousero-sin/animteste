// Os panos do Smeu: o véu de sombra (atrás e na frente, pano físico da vista), o manto de papel-moeda desenhado célula por
// célula, o véu sem física do gigante do supremo e das prévias (com ondas quando o esqueleto traz `smuWave`) e o volume de
// quem foi engolido dentro do véu (calombos que andam, a mão ou o pé empurrando o pano de dentro, o ouro brilhando). Só
// apresentação. Carrega antes de draw-smeu.js, que chama estas funções na hora de desenhar.
'use strict';

// ---------- os panos ----------
// véu de sombra: pano escuro e espesso, com as dobras claras e a barra desfiando em fumaça
function smuDrawVeil(ctx, cl, look, alpha, shift, t, front, k) {
  if (!cl || !cl.ready || alpha < 0.03) return;
  const Sh = look.shade, out = catmullPts(cl.outline(shift), 3);
  let top = Infinity, bot = -Infinity;
  for (const p of out) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
  const rgb = front ? '20,27,52' : '10,13,28';
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // halo de tinta: a sombra vaza um pouco do contorno, como tinta na água
  ctx.strokeStyle = 'rgba(5,7,15,0.26)'; ctx.lineWidth = 9 * k; poly(ctx, out); ctx.closePath(); ctx.stroke();
  // o pano escuro, que clareia um pouco perto da barra (a sombra se desfaz em tinta)
  const g = ctx.createLinearGradient(0, top, 0, bot);
  g.addColorStop(0, `rgb(${rgb})`); g.addColorStop(0.7, `rgb(${rgb})`); g.addColorStop(1, front ? 'rgb(34,44,78)' : 'rgb(20,26,48)');
  poly(ctx, out); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = Sh.ink; ctx.lineWidth = 2.4; ctx.stroke();
  // dobras suaves: colunas internas em meio-tom, uma clara do lado da luz
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  for (let c = 1; c < cl.cols - 1; c += 2) {
    const col = catmullPts(cl.column(c, shift), 3);
    ctx.strokeStyle = front ? 'rgba(52,68,112,0.5)' : 'rgba(30,40,72,0.75)'; ctx.lineWidth = 6 * k; poly(ctx, col); ctx.stroke();
    ctx.strokeStyle = 'rgba(111,134,192,0.2)'; ctx.lineWidth = 1.4; poly(ctx, col.map(p => [p[0] + 3.2 * k, p[1]])); ctx.stroke();
  }
  ctx.restore();
  // a barra: tufos de fumaça que se soltam do pano e sobem um pouco
  const hem = [];
  for (let c = 0; c < cl.cols; c++) { const i = cl.idx(c, cl.rows - 1); hem.push([cl.x[i] + shift, cl.y[i]]); }
  for (let c = 0; c < hem.length - 1; c++) {
    for (let j = 0; j < 3; j++) {
      const p = smuMix(hem[c], hem[c + 1], (j + 0.5) / 3), ph = t * 1.5 + c * 1.3 + j * 2.1;
      ctx.fillStyle = front ? 'rgba(34,44,78,0.6)' : 'rgba(16,21,40,0.6)';
      circle(ctx, p[0] + Math.sin(ph) * 3 * k, p[1] - (2 + (Math.sin(ph * 0.7) + 1) * 3) * k, (4.5 + 2 * Math.sin(ph * 1.3)) * k); ctx.fill();
    }
  }
  // a borda que pega a luz (a lanterna ilumina de cima)
  ctx.strokeStyle = Sh.rim; ctx.lineWidth = 1.6;
  poly(ctx, catmullPts(cl.column(0, shift), 2).slice(0, -3)); ctx.stroke();
  ctx.restore();
}
// manto de papel-moeda: cada célula é um quadrado de papel de bambu com a folha de ouro no meio (金纸) e o carimbo vermelho
function smuDrawMantle(ctx, cl, look, alpha, shift, t, k) {
  if (!cl || !cl.ready || alpha < 0.03) return;
  const Mn = look.money, cols = cl.cols, rows = cl.rows;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineJoin = 'round';
  // contorno de tinta por baixo, célula por célula
  ctx.beginPath();
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const a = cl.idx(c, r), b = cl.idx(c + 1, r), q = cl.idx(c + 1, r + 1), d = cl.idx(c, r + 1);
    ctx.moveTo(cl.x[a] + shift, cl.y[a]); ctx.lineTo(cl.x[b] + shift, cl.y[b]); ctx.lineTo(cl.x[q] + shift, cl.y[q]); ctx.lineTo(cl.x[d] + shift, cl.y[d]); ctx.closePath();
  }
  ctx.strokeStyle = Mn.ink; ctx.lineWidth = 3.2; ctx.stroke();
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = cl.idx(c, r), b = cl.idx(c + 1, r), q = cl.idx(c + 1, r + 1), d = cl.idx(c, r + 1);
      const A = [cl.x[a] + shift, cl.y[a]], B = [cl.x[b] + shift, cl.y[b]], Q = [cl.x[q] + shift, cl.y[q]], D = [cl.x[d] + shift, cl.y[d]];
      const cross = (Q[0] - A[0]) * (D[1] - B[1]) - (Q[1] - A[1]) * (D[0] - B[0]);
      const back = cross < 0, rest = cl.segW * (cl.k || 1) || 1;
      const lit = clamp(0.5 + clamp(Math.hypot(B[0] - A[0], B[1] - A[1]) / rest, 0, 1.1) * 0.3 - r * 0.08, 0, 1);
      // o papel, cada célula num tom (papel feito à mão), o avesso mais apagado
      const tone = ((c * 7 + r * 3) % 5) / 5;
      ctx.fillStyle = back ? mixHex(Mn.paperLo, '#7a6640', 0.35) : mixHex(Mn.paperLo, Mn.paperHi, clamp(lit * 0.8 + tone * 0.2, 0, 1));
      poly(ctx, [A, B, Q, D]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = Mn.paperLo; ctx.lineWidth = 0.9; ctx.stroke();
      if (back) continue;
      // a folha de ouro: quadrado no meio da célula
      const m = (p, u, v) => [lerp(lerp(A[0], B[0], u), lerp(D[0], Q[0], u), v), lerp(lerp(A[1], B[1], u), lerp(D[1], Q[1], u), v)];
      const g = [m(0, 0.28, 0.26), m(0, 0.72, 0.26), m(0, 0.72, 0.7), m(0, 0.28, 0.7)];
      const shine = 0.5 + 0.5 * Math.sin(t * 2 + c * 1.3 + r * 2.1);
      ctx.fillStyle = mixHex(Mn.goldLo, Mn.goldHi, clamp(lit * 0.7 + shine * 0.3, 0, 1));
      poly(ctx, g); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = Mn.goldLo; ctx.lineWidth = 0.8; ctx.stroke();
      // o carimbo vermelho num canto (cada terceira folha)
      if ((c + r * 2) % 3 === 0) { const p = m(0, 0.2, 0.8); ctx.fillStyle = Mn.stamp; ctx.fillRect(p[0] - 1.6 * k, p[1] - 1.6 * k, 3.2 * k, 3.2 * k); }
    }
  }
  // a barra de papel: pontas soltas que dobram com o vento
  ctx.fillStyle = Mn.paper; ctx.strokeStyle = Mn.ink; ctx.lineWidth = 1.2;
  for (let c = 0; c < cols; c++) {
    const i = cl.idx(c, rows - 1), x = cl.x[i] + shift, y = cl.y[i], fl = Math.sin(t * 5 + c * 1.9) * 3 * k;
    ctx.beginPath(); ctx.moveTo(x - 4 * k, y); ctx.lineTo(x + fl, y + 7 * k); ctx.lineTo(x + 4 * k, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
// véu e manto sem física (gigante do supremo, primeiro quadro): formas pelo esqueleto
function smuStaticVeil(ctx, S, look, front) {
  const Fr = smuFrame(S), s = S.R.s, Sh = look.shade, f = Fr.f, t = S.smuWave;
  const sh = smuBodyAt(S, Fr, S.R.torso * 0.95, 0), hip = S.hip;
  const w = (front ? 30 : 40) * s;
  const pts = front
    ? [[hip[0] - w * 0.7, hip[1]], [hip[0] + w * 0.8, hip[1]], [hip[0] + w * 1.1 + f * 8 * s, -4], [hip[0] - w * 1.1 + f * 4 * s, -4]]
    : [[sh[0] - f * w * 0.3, sh[1]], [sh[0] - f * w * 1.1, sh[1] + 20 * s], [sh[0] - f * w * 1.9, -4], [hip[0] + f * w * 0.4, -4], [sh[0] + f * w * 0.3, sh[1] + 10 * s]];
  if (t === undefined) { smuFill(ctx, catmullPts(pts.concat([pts[0]]), 2), front ? Sh.core : Sh.ink, Sh.ink, 2.6); return; }
  // sem pano físico (o gigante do supremo): o véu ondula desenhado. As ondas crescem para a barra, a borda de trás tremula
  // para trás e a barra sobe e desce em tufos; dobras claras descem dos ombros e se mexem junto
  const base = catmullPts(pts.concat([pts[0]]), 5);
  let top = Infinity;
  for (const p of base) top = Math.min(top, p[1]);
  const span = Math.max(1, -4 - top);
  const wav = base.map((p, i) => {
    const u = clamp((p[1] - top) / span, 0, 1), u2 = u * u;
    return [p[0] + Math.sin(t * 2.2 + i * 0.45) * 7 * s * u2 - f * (Math.sin(t * 1.3 + i * 0.3) + 0.6) * 5 * s * u2,
      Math.min(-1, p[1] - Math.max(0, Math.sin(t * 3 + i * 0.9)) * 4 * s * u2)];
  });
  smuFill(ctx, wav, front ? Sh.core : Sh.ink, Sh.ink, 2.6);
  ctx.save(); poly(ctx, wav); ctx.closePath(); ctx.clip();
  ctx.lineCap = 'round';
  for (let j = 0; j < 4; j++) {
    const u = (j + 0.5) / 4, x0 = lerp(sh[0] - f * w * (front ? 0.2 : 1.3), sh[0] + f * w * 0.2, u), y0 = front ? hip[1] : sh[1] + 12 * s;
    const sway = Math.sin(t * 1.7 + j * 1.9) * 9 * s, x1 = x0 - f * (front ? 0 : 24) * s * (1 - u) + sway;
    const fold = catmullPts([[x0, y0], [lerp(x0, x1, 0.5) + sway * 0.4, lerp(y0, -4, 0.5)], [x1, -4]], 3);
    ctx.strokeStyle = 'rgba(5,7,15,0.45)'; ctx.lineWidth = 6 * s; poly(ctx, fold); ctx.stroke();
    ctx.strokeStyle = j % 2 ? 'rgba(76,98,153,0.45)' : 'rgba(52,68,112,0.5)'; ctx.lineWidth = 2.4 * s; poly(ctx, fold.map(p => [p[0] + 3 * s, p[1]])); ctx.stroke();
  }
  ctx.restore();
  // a barra se desfaz em tufos de fumaça que sobem devagar
  for (let i = 0; i < wav.length; i += 3) {
    const p = wav[i];
    if (p[1] < -4 - 14 * s) continue;
    const ph = t * 1.4 + i * 1.3;
    ctx.fillStyle = 'rgba(34,44,78,0.55)'; circle(ctx, p[0] + Math.sin(ph) * 4 * s, p[1] - (3 + (Math.sin(ph * 0.7) + 1) * 4) * s, (5 + 2.5 * Math.sin(ph * 1.3)) * s); ctx.fill();
  }
}

// o engolido dentro do véu: um calombo que anda e se debate no pano, uma mão (ou um pé) empurrando de dentro com o pano
// esticado em volta dos dedos, e o ouro brilhando lá dentro a cada mastigada
function smuDrawOccupant(ctx, S, look, ex, t) {
  const b = ex.bulge;
  if (b < 0.05) return;
  const Fr = smuFrame(S), s = S.R.s, f = Fr.f, Sh = look.shade, hip = S.hip;
  const sq = 1 - ex.gulp * 0.3, ang = t * 2.4;
  const cx = hip[0] + f * (8 + Math.cos(ang) * 10) * s, cy = lerp(hip[1], -4, 0.4) + Math.sin(ang * 1.3) * 9 * s;
  const rx = 31 * s * b / sq, ry = 38 * s * b * sq;
  const blob = (k = 1) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx * k, ry * k, 0, 0, TAU); };
  // o volume não é uma bola: o corpo encolhido lá dentro empurra calombos (a cabeça, um joelho, um cotovelo) que andam
  const lumps = [[-1.9 + Math.sin(t * 1.7) * 0.5, 0.42], [0.6 + Math.sin(t * 2.3 + 1) * 0.6, 0.36], [2.7 + Math.sin(t * 1.3 + 2) * 0.4, 0.3]]
    .map(([a, r]) => [cx + Math.cos(a) * rx * 0.78, cy + Math.sin(a) * ry * 0.78, r * rx * (0.85 + 0.15 * Math.sin(t * 5 + a))]);
  const body = (grow = 0) => {
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + grow, ry + grow, 0, 0, TAU);
    for (const [x, y, r] of lumps) { ctx.moveTo(x + r + grow, y); ctx.arc(x, y, r + grow, 0, TAU); }
  };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.globalAlpha = clamp(b * 1.8, 0, 1);
  // o pano esticado por cima: a mesma tinta do véu, opaca e com contorno (pano, não bolha), clareando do lado da lanterna,
  // com o halo de tinta do véu em volta; contorno de tudo por baixo e o preenchimento por cima deixam só a borda de fora
  ctx.fillStyle = 'rgba(5,7,15,0.26)'; body(5 * s); ctx.fill();
  ctx.fillStyle = Sh.ink; body(2.4); ctx.fill();
  const g = ctx.createRadialGradient(cx - f * rx * 0.3, cy - ry * 0.5, 2, cx, cy, Math.max(rx, ry) * 1.25);
  g.addColorStop(0, 'rgb(72,90,142)'); g.addColorStop(0.5, 'rgb(36,48,86)'); g.addColorStop(1, 'rgb(18,24,46)');
  ctx.fillStyle = g; body(); ctx.fill();
  // vincos do pano seguindo a forma (dos calombos para o meio)
  ctx.strokeStyle = 'rgba(5,7,15,0.5)'; ctx.lineWidth = 1.6 * s;
  for (const [x, y, r] of lumps) {
    const a = Math.atan2(y - cy, x - cx);
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r * 0.6, y - Math.sin(a) * r * 0.6);
    ctx.quadraticCurveTo(lerp(x, cx, 0.6) + Math.sin(a) * r * 0.5, lerp(y, cy, 0.6) - Math.cos(a) * r * 0.5, lerp(x, cx, 0.95), lerp(y, cy, 0.95));
    ctx.stroke();
  }
  // a luz da lanterna pega a curva de cima; embaixo o volume pesa e faz sombra
  ctx.strokeStyle = 'rgba(150,175,230,0.8)'; ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.86, ry * 0.86, 0, -2.5, -0.8); ctx.stroke();
  ctx.strokeStyle = 'rgba(5,7,15,0.4)'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.82, ry * 0.82, 0, 0.6, 2.5); ctx.stroke();
  // rugas de tensão: o pano puxado em volta do volume, curvas, mexendo com ele
  ctx.strokeStyle = 'rgba(5,7,15,0.62)'; ctx.lineWidth = 1.7 * s;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU + 0.3 + Math.sin(t * 3 + i) * 0.08, x0 = cx + Math.cos(a) * rx * 1.02, y0 = cy + Math.sin(a) * ry * 1.02;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 + Math.cos(a + 0.35) * 9 * s, y0 + Math.sin(a + 0.35) * 8 * s, x0 + Math.cos(a) * 17 * s, y0 + Math.sin(a) * 15 * s);
    ctx.stroke();
  }
  // a mão (ou o pé) que empurra de dentro: aparece, aperta o pano e some, cada vez num lado do calombo
  const ph = (t * 0.9) % 1, n = Math.floor(t * 0.9), push = Math.sin(clamp(ph / 0.7, 0, 1) * Math.PI);
  // o ouro lá dentro: brilho aditivo só dentro do volume (não vaza para fora do pano), forte na mastigada
  const gl = 0.22 + ex.gulp * 0.55 + 0.07 * Math.sin(t * 9);
  ctx.save(); blob(0.98); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  const gg = ctx.createRadialGradient(cx, cy + ry * 0.15, 2, cx, cy, Math.max(rx, ry) * 1.05);
  gg.addColorStop(0, `rgba(255,196,96,${gl})`); gg.addColorStop(0.6, `rgba(255,150,50,${gl * 0.35})`); gg.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = gg; blob(); ctx.fill();
  ctx.restore();
  if (push > 0.05) smuOccupantPush(ctx, cx, cy, rx, ry, n, push, s, Sh, gl);
  ctx.restore();
}
// a mão (ou o pé) que empurra o véu de dentro: o pano esticado por cima dos dedos, com contorno de tinta, a luz pegando nas
// pontas, rugas saindo dos dedos e o brilho do ouro vazando pelas frestas
function smuOccupantPush(ctx, cx, cy, rx, ry, n, push, s, Sh, gl) {
  const side = n % 2 ? 1 : -1, foot = n % 3 === 2, pa = side > 0 ? -0.6 : -2.5;
  const px = cx + Math.cos(pa) * rx * 0.62, py = cy + Math.sin(pa) * ry * 0.62, sc = s * (0.95 + push * 0.45);
  ctx.save(); ctx.translate(px, py); ctx.rotate(pa + Math.PI / 2);
  ctx.globalAlpha *= clamp(push * 1.6, 0, 1);
  const cloth = 'rgb(64,82,132)', lit = 'rgba(170,192,240,0.9)';
  const shape = () => {
    ctx.beginPath();
    if (foot) {
      // a sola: um oval comprido com os dedos em bolinhas na ponta
      ctx.ellipse(0, -2 * sc, 8 * sc, 15 * sc, 0, 0, TAU);
      for (let k = 0; k < 4; k++) { ctx.moveTo(-6 * sc + k * 4 * sc + 2.6 * sc, -17 * sc); ctx.arc(-6 * sc + k * 4 * sc, -17 * sc, 2.6 * sc, 0, TAU); }
    } else {
      // a palma com quatro dedos compridos e o polegar, tudo por baixo do pano
      ctx.ellipse(0, 3 * sc, 10 * sc, 9 * sc, 0, 0, TAU);
      for (let k = 0; k < 4; k++) {
        const x = (-7.5 + k * 5) * sc, L = (k === 1 || k === 2 ? 20 : 16) * sc;
        ctx.moveTo(x + 2.6 * sc, -2 * sc); ctx.ellipse(x + (k - 1.5) * 1.2 * sc, -2 * sc - L / 2, 2.6 * sc, L / 2 + 1.5 * sc, (k - 1.5) * 0.06, 0, TAU);
      }
      ctx.moveTo(14 * sc, 2 * sc); ctx.ellipse(12 * sc, -1 * sc, 3 * sc, 7.5 * sc, 0.7, 0, TAU);
    }
  };
  ctx.fillStyle = cloth; shape(); ctx.fill();
  ctx.strokeStyle = Sh.ink; ctx.lineWidth = 2 * s; shape(); ctx.stroke();
  // a luz da lanterna pega nas pontas (o pano esticado brilha onde os dedos apertam)
  ctx.strokeStyle = lit; ctx.lineWidth = 1.4 * s;
  if (foot) { ctx.beginPath(); ctx.ellipse(0, -2 * sc, 6 * sc, 13 * sc, 0, -2.6, -0.5); ctx.stroke(); }
  else for (let k = 0; k < 4; k++) {
    const x = (-7.5 + k * 5) * sc + (k - 1.5) * 1.2 * sc, L = (k === 1 || k === 2 ? 20 : 16) * sc;
    ctx.beginPath(); ctx.arc(x, -2 * sc - L + 2.6 * sc, 1.8 * sc, -2.8, -0.4); ctx.stroke();
  }
  // rugas de tensão saindo dos dedos para o pano em volta
  ctx.strokeStyle = 'rgba(5,7,15,0.6)'; ctx.lineWidth = 1.3 * s;
  for (let k = 0; k < 6; k++) {
    const a = -2.75 + k * 0.42, r0 = (foot ? 17 : 22) * sc;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 2 * sc);
    ctx.quadraticCurveTo(Math.cos(a + 0.2) * (r0 + 7 * sc), Math.sin(a + 0.2) * (r0 + 7 * sc), Math.cos(a) * (r0 + 13 * sc), Math.sin(a) * (r0 + 13 * sc));
    ctx.stroke();
  }
  // o ouro vazando pelas frestas entre os dedos
  ctx.globalCompositeOperation = 'lighter';
  const lg = ctx.createRadialGradient(0, -6 * sc, 1, 0, -6 * sc, 22 * sc);
  lg.addColorStop(0, `rgba(255,200,100,${0.35 + gl * 0.5})`); lg.addColorStop(1, 'rgba(255,150,40,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, -6 * sc, 22 * sc, 0, TAU); ctx.fill();
  ctx.restore();
}
