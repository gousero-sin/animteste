// Qiu, o Mestre do Cerco: desenho do corpo. Velho mestre do weiqi do Templo Nevado: cabelo grisalho num coque achatado
// atravessado por um grampo de cedro, sobrancelhas brancas compridas que caem além do rosto, queixo estreito com um
// tufo curto, orelha de lóbulo longo. Túnica marfim #F3E3C4 de gola cruzada com debrum azul de tinta; a manga direita
// (braço da frente) é justa, com punho de cobre; a esquerda (braço de trás) é ampla, azul de tinta #17283C, e o pano
// pende do cotovelo. As abas da túnica descem até a canela e a barra repete uma grade incompleta de fios de cobre
// #D59053, com três pedras paradas numa partida que ninguém terminou. Calça azul presa por faixas marfim, meias brancas
// e sandálias de cedro. A tigela de laca preta pende da faixa num cordão vermelho curto; a tampa bate quando ele freia.
// Entre os dedos da frente, quando a pose pede (canal aux), a pedra da vez: escura de aro claro no primeiro slot,
// clara de aro escuro no segundo. Contorno de tinta #111923 e um halo de silhueta atrás de tudo.
// Aparelho físico em draw-weiqi-rig.js; HUD e o piso em draw-weiqi-extra.js; movimento em draw-weiqi-motion.js.
'use strict';

const WQI_INK = WQI_COLOR.ink;
// calça de cinza-ardósia: separa as pernas da manga larga azul de tinta
const WQI_PANTS = ['#3b4049', '#272b32'];

// ---------- auxiliares de desenho ----------
function wqiDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function wqiDPerp(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha: bordas e contorno pronto
function wqiDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = wqiDPerp(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function wqiDRim(ctx, pts, a = 0.5, w = 1.3, rgb = '255,245,217') {
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
function wqiDLine(ctx, pts, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }

// referencial do tronco: u do quadril ao pescoço, n para a frente do rosto (fa achata no giro)
function wqiDFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const wqiDAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
function wqiDHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.5, Math.abs(S.face));
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const wqiDTurned = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

// a pedra do jogador: escura de aro claro (slot 0) ou clara de aro escuro (slot 1), com recortes diferentes na base
function wqiStoneColors(slot) {
  return slot === 1
    ? { body: '#f6f1e4', hi: '#ffffff', low: '#c9c1ae', rim: '#1a1d24', mark: '#7d7668' }
    : { body: '#1b1f27', hi: '#5c6878', low: '#07090d', rim: '#e9e2d0', mark: '#a8b2bf' };
}
function wqiStone(ctx, x, y, r, slot, flat = 1, alpha = 1) {
  const c = wqiStoneColors(slot);
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.fillStyle = c.rim; ctx.beginPath(); ctx.ellipse(x, y, r + 1.4, (r + 1.4) * flat, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = c.low; ctx.beginPath(); ctx.ellipse(x, y + r * 0.12 * flat, r, r * flat, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = c.body; ctx.beginPath(); ctx.ellipse(x, y - r * 0.06 * flat, r * 0.94, r * 0.86 * flat, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = c.hi; ctx.globalAlpha *= 0.75;
  ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.38 * flat, r * 0.34, r * 0.2 * flat, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- pernas: calça azul de tinta, faixa marfim no tornozelo, meia branca e sandália de cedro ----------
function wqiDLeg(ctx, S, knee, foot, back) {
  const s = S.R.s, hip = S.hip, f = Math.sign(S.face) || 1;
  const ank = wqiVMix(knee, foot, 0.88), th = wqiVMix(hip, knee, 0.5), sh = wqiVMix(knee, ank, 0.5);
  const rb = wqiDRibbon([hip, th, knee, sh, ank], 23 * s, 13 * s, 4 * s);
  wqiDFill(ctx, rb.outline, back ? WQI_PANTS[1] : WQI_PANTS[0], WQI_INK, 2);
  // as pregas da calça larga e o vinco do joelho
  ctx.strokeStyle = back ? 'rgba(80,110,140,0.25)' : 'rgba(120,160,190,0.45)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  poly(ctx, [wqiVMix(rb.L[1], rb.R[1], 0.25), wqiVMix(rb.L[2], rb.R[2], 0.4), wqiVMix(rb.L[3], rb.R[3], 0.3)]); ctx.stroke();
  poly(ctx, [wqiVMix(rb.L[0], rb.R[0], 0.65), wqiVMix(rb.L[1], rb.R[1], 0.7)]); ctx.stroke();
  if (!back) wqiDRim(ctx, rb.L.slice(0, 3), 0.28, 1.2, '168,195,190');
  // a faixa marfim enrolada no tornozelo (três voltas)
  const w0 = wqiVMix(knee, ank, 0.62), n = wqiDPerp(knee, ank, 1);
  for (let i = 0; i < 3; i++) {
    const c = wqiVMix(w0, ank, i / 3 + 0.05), hw = (8.2 - i * 0.6) * s, sk = (i % 2 ? 2 : -2) * s;
    const a = [c[0] + n[0] * hw, c[1] + n[1] * hw + sk * 0.3], b = [c[0] - n[0] * hw, c[1] - n[1] * hw - sk * 0.3];
    ctx.lineCap = 'butt'; ctx.strokeStyle = WQI_INK; ctx.lineWidth = 5 * s; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = back ? WQI_COLOR.shade : WQI_COLOR.linen; ctx.lineWidth = 3.4 * s; ctx.stroke();
  }
  // o pé: meia branca e a sandália de cedro com a tira
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  wqiDFill(ctx, [[-8, -12], [-9, -3], [17, -3], [20, -6], [14, -9], [6, -11], [3, -14]], back ? '#cfc6b4' : '#f8f2e4', WQI_INK, 1.6);
  wqiDFill(ctx, [[-10, -3], [21, -3], [22, 0], [20, 2], [-10, 2]], back ? '#5a3220' : WQI_COLOR.bronze, WQI_INK, 1.5);
  ctx.fillStyle = back ? '#3a2218' : '#6a3a22'; ctx.fillRect(-9, 0.4, 29, 1.6);
  wqiDLine(ctx, [[2, -12.5], [9, -6], [16, -3.6]], WQI_INK, 3.2);
  wqiDLine(ctx, [[2, -12.5], [9, -6], [16, -3.6]], back ? '#6d2620' : WQI_COLOR.cord, 1.8);
  ctx.restore();
}

// ---------- tronco: túnica marfim de gola cruzada, debrum azul, faixa e o laço vermelho ----------
function wqiDTunicPts(S, fr) {
  const s = S.R.s, T = fr.T, tw = S.R.tw;
  const at = (a, b) => wqiDAt(S, fr, a, b);
  return [at(T * 0.99, -tw * 0.5), at(T * 0.9, -tw * 0.84), at(T * 0.6, -tw * 0.82), at(T * 0.26, -tw * 0.7), at(0, -tw * 0.8), at(-12 * s, -tw * 0.88),
    at(-12 * s, tw * 0.84), at(0, tw * 0.72), at(T * 0.32, tw * 0.74), at(T * 0.62, tw * 0.88), at(T * 0.88, tw * 0.74), at(T * 1.0, tw * 0.3)];
}
function wqiDTunic(ctx, S, fr, view) {
  const s = S.R.s, T = fr.T, tw = S.R.tw;
  const at = (a, b) => wqiDAt(S, fr, a, b);
  const body = wqiDTunicPts(S, fr);
  wqiDFill(ctx, body, WQI_COLOR.linen, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // as costas na sombra e a luz sobre o peito
  wqiDFill(ctx, [at(T * 1.1, -tw * 1.2), at(T * 1.1, -tw * 0.16), at(T * 0.5, -tw * 0.1), at(0, -tw * 0.28), at(-20 * s, -tw * 0.2), at(-20 * s, -tw * 1.2)], WQI_COLOR.shade, null);
  ctx.fillStyle = 'rgba(255,250,232,0.8)'; const lt = at(T * 0.62, tw * 0.4);
  ctx.beginPath(); ctx.ellipse(lt[0], lt[1], 6 * s, 12 * s, Math.atan2(fr.uy, fr.ux), 0, TAU); ctx.fill();
  // as dobras do linho descendo para a faixa
  ctx.strokeStyle = 'rgba(120,100,70,0.45)'; ctx.lineWidth = 1.1;
  for (const k of [-0.3, 0.12, 0.46]) { poly(ctx, [at(T * 0.5, tw * k), at(T * 0.22, tw * (k + 0.06)), at(4 * s, tw * (k - 0.04))]); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = WQI_INK; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; poly(ctx, body); ctx.closePath(); ctx.stroke();
  wqiDRim(ctx, body.slice(7, 11), 0.42);
  // a gola cruzada: debrum azul de tinta que desce do pescoço até a faixa, do lado de trás para a frente
  const g0 = at(T * 1.02, -tw * 0.36), g1 = at(T * 0.78, tw * 0.12), g2 = at(T * 0.36, tw * 0.6), g3 = at(4 * s, tw * 0.62);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  wqiDLine(ctx, [g0, g1, g2, g3], WQI_INK, 8.6 * s);
  wqiDLine(ctx, [g0, g1, g2, g3], WQI_COLOR.indigo, 6.2 * s);
  wqiDLine(ctx, [wqiVMix(g0, g1, 0.2), g1, g2], 'rgba(168,195,190,0.55)', 1.1);
  const c0 = at(T * 1.04, tw * 0.32), c1 = at(T * 0.86, tw * 0.02);
  wqiDLine(ctx, [c0, c1, wqiVMix(c1, g2, 0.4)], WQI_INK, 6.6 * s);
  wqiDLine(ctx, [c0, c1, wqiVMix(c1, g2, 0.4)], WQI_COLOR.blue, 4.2 * s);
  // a faixa da cintura: azul com fio de cobre, e o nó de cordão vermelho que segura a tigela
  const b0 = at(-1 * s, -tw * 0.74), b1 = at(-2 * s, tw * 0.7);
  ctx.lineCap = 'round';
  wqiDLine(ctx, [b0, b1], WQI_INK, 10 * s);
  wqiDLine(ctx, [b0, b1], WQI_COLOR.indigo, 7.6 * s);
  const bb0 = at(-1 * s - 2.2 * s, -tw * 0.7), bb1 = at(-2 * s - 2.2 * s, tw * 0.66);
  wqiDLine(ctx, [bb0, bb1], WQI_COLOR.copper, 1.2);
  const knot = at(-2 * s, tw * 0.5);
  ctx.fillStyle = WQI_COLOR.cord; ctx.strokeStyle = WQI_INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(knot[0], knot[1], 3.6 * s, 2.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  void view;
}

// ---------- as abas da túnica: painel atrás (sombra) e na frente, com a grade incompleta de cobre na barra ----------
function wqiDPanel(ctx, piece, hipL, hipR, slot, back) {
  if (!piece || !piece.ready || piece.rows.length < 2) return;
  const rows = piece.rows;
  const L = [hipL, ...rows.slice(1).map(r => r.left)], R = [hipR, ...rows.slice(1).map(r => r.right)];
  const outline = catmullPts(L, 2).concat(catmullPts(R, 2).reverse());
  wqiDFill(ctx, outline, back ? WQI_COLOR.shade : WQI_COLOR.linen, WQI_INK, 2);
  ctx.save(); poly(ctx, outline); ctx.closePath(); ctx.clip();
  // a sombra das pregas no meio
  ctx.strokeStyle = back ? 'rgba(90,70,50,0.35)' : 'rgba(150,125,90,0.5)'; ctx.lineWidth = 1.2;
  for (const u of [0.35, 0.68]) { poly(ctx, rows.map(r => wqiVMix(r.left, r.right, u))); ctx.stroke(); }
  // a barra: duas linhas de cobre ao longo da bainha e riscos cruzados que formam a grade (alguns faltam)
  const n = rows.length, hem = [rows[n - 2], rows[n - 1]];
  const line = k => [wqiVMix(wqiVMix(hem[0].left, hem[1].left, k), wqiVMix(hem[0].right, hem[1].right, k), 0), wqiVMix(hem[0].right, hem[1].right, k)];
  ctx.strokeStyle = back ? 'rgba(160,100,60,0.75)' : WQI_COLOR.copper; ctx.lineWidth = 1.3;
  for (const k of [0.3, 0.62, 0.92]) { const [a, b] = line(k); poly(ctx, [a, b]); ctx.stroke(); }
  const GAPS = [1, 0, 1, 1, 0, 1, 1];
  for (let i = 0; i < GAPS.length; i++) {
    if (!GAPS[i]) continue;
    const u = (i + 0.5) / GAPS.length;
    const top = wqiVMix(wqiVMix(hem[0].left, hem[0].right, u), wqiVMix(hem[1].left, hem[1].right, u), 0.18);
    const bot = wqiVMix(hem[1].left, hem[1].right, u);
    poly(ctx, [top, bot]); ctx.stroke();
  }
  // a partida parada na barra: três pedras pequenas nas interseções (duas do dono, uma do outro)
  if (!back) {
    for (const [u, k, who] of [[2.5 / 7, 0.62, slot], [3.5 / 7, 0.92, slot], [5.5 / 7, 0.62, 1 - slot]]) {
      const p = wqiVMix(wqiVMix(wqiVMix(hem[0].left, hem[1].left, k), wqiVMix(hem[0].right, hem[1].right, k), 0), wqiVMix(hem[0].right, hem[1].right, k), u);
      wqiStone(ctx, p[0], p[1], 2.2, who, 0.8);
    }
  }
  ctx.restore();
  wqiDLine(ctx, catmullPts(L, 2), WQI_INK, 2);
}

// ---------- a tigela de laca preta com a tampa (balança no cordão; a tampa sobe quando ele tira a pedra) ----------
function wqiDBowl(ctx, S, ex, slot) {
  if (!ex.bowl) return;
  const s = S.R.s, [anchor, neck, base, swing] = ex.bowl;
  wqiDLine(ctx, [anchor, neck], WQI_INK, 3);
  wqiDLine(ctx, [anchor, neck], WQI_COLOR.cord, 1.7);
  ctx.save(); ctx.translate(base[0], base[1]); ctx.rotate(-swing * 0.6); ctx.scale(s, s);
  // o corpo: meia esfera de laca com o anel de cobre e o reflexo
  wqiDFill(ctx, [[-11, -8], [11, -8], [10, -2], [7, 4], [0, 6.5], [-7, 4], [-10, -2]], WQI_COLOR.pitch, WQI_INK, 1.8);
  ctx.strokeStyle = WQI_COLOR.copper; ctx.lineWidth = 1.1; poly(ctx, [[-10.4, -4.5], [10.4, -4.5]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,215,235,0.55)'; ctx.lineWidth = 1.4; poly(ctx, [[-7, -6], [-8, -1], [-5, 3]]); ctx.stroke();
  // a tampa: levantada, deixa ver as pedras de dentro
  const lift = clamp(ex.lift || 0, 0, 0.5);
  if (lift > 0.08) for (const [x, y] of [[-5, -9], [0, -10], [5, -9]]) wqiStone(ctx, x, y, 2.6, slot, 0.7);
  ctx.save(); ctx.translate(0, -8 - lift * 16); ctx.rotate(-lift * 0.8);
  if (!ex.freeLid) {
    wqiDFill(ctx, [[-12, 0], [-10, -3.5], [0, -5], [10, -3.5], [12, 0]], WQI_COLOR.pitch, WQI_INK, 1.6);
    ctx.fillStyle = WQI_COLOR.copper; ctx.beginPath(); ctx.ellipse(0, -4.6, 2.6, 1.3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(200,215,235,0.5)'; ctx.lineWidth = 1; poly(ctx, [[-8, -2.4], [-2, -3.8]]); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
  // a tampa solta do nocaute (só a vista): rola e assenta no piso
  if (ex.freeLid) {
    const L = ex.freeLid;
    ctx.save(); ctx.translate(L.x, L.y); ctx.rotate(L.a); ctx.scale(s, s);
    wqiDFill(ctx, [[-12, 0], [-10, -3.5], [0, -5], [10, -3.5], [12, 0], [0, 1.6]], WQI_COLOR.pitch, WQI_INK, 1.6);
    ctx.fillStyle = WQI_COLOR.copper; ctx.beginPath(); ctx.ellipse(0, -4.6, 2.6, 1.3, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

// ---------- braço de trás: a manga ampla azul de tinta, com o pano que pende do cotovelo ----------
function wqiDBackArm(ctx, S, ex) {
  const s = S.R.s, sh = S.sh, e = S.eB, h = S.hB;
  const cuff = wqiVMix(e, h, 0.8);
  // o pano pendurado (física da manga) primeiro, atrás do antebraço
  const cl = ex.sleeve;
  if (cl && cl.ready && cl.rows.length > 1) {
    const L = cl.rows.map(r => r.left), R = cl.rows.map(r => r.right);
    const pts = [e, ...catmullPts(L, 2), ...catmullPts(R, 2).reverse(), cuff];
    wqiDFill(ctx, pts, WQI_COLOR.pitch, WQI_INK, 2);
    ctx.strokeStyle = 'rgba(70,100,130,0.5)'; ctx.lineWidth = 1.1;
    poly(ctx, cl.rows.map(r => wqiVMix(r.left, r.right, 0.5))); ctx.stroke();
    // o forro marfim que aparece na boca da manga
    const end = cl.rows.at(-1);
    wqiDLine(ctx, [end.left, end.right], WQI_INK, 4.2);
    wqiDLine(ctx, [end.left, end.right], WQI_COLOR.shade, 2.4);
  }
  const up = wqiDRibbon([sh, wqiVMix(sh, e, 0.5), e], 18 * s, 21 * s, 2 * s);
  wqiDFill(ctx, up.outline, WQI_COLOR.indigo, WQI_INK, 2);
  // o antebraço dentro da manga larga: o pano abre em sino e a mão sai da boca com o forro marfim
  const fa = wqiDRibbon([e, wqiVMix(e, cuff, 0.45), cuff], 21 * s, 31 * s, 2.5 * s);
  wqiDFill(ctx, fa.outline, WQI_COLOR.blue, WQI_INK, 2);
  ctx.save(); poly(ctx, fa.outline); ctx.closePath(); ctx.clip();
  wqiDFill(ctx, [...fa.R, ...fa.R.map((p, i) => wqiVMix(p, fa.L[i], 0.4)).reverse()], WQI_COLOR.indigo, null);
  ctx.strokeStyle = 'rgba(168,195,190,0.45)'; ctx.lineWidth = 1.2;
  for (const k of [0.25, 0.62]) { poly(ctx, [wqiVMix(fa.L[0], fa.R[0], k), wqiVMix(fa.L[1], fa.R[1], k + 0.06), wqiVMix(fa.L[2], fa.R[2], k)]); ctx.stroke(); }
  ctx.restore();
  wqiDRim(ctx, up.L, 0.25, 1.1, '168,195,190');
  wqiDRim(ctx, fa.L, 0.35, 1.1, '168,195,190');
  // a boca larga da manga: elipse com o forro marfim por dentro
  const ang = Math.atan2(cuff[1] - e[1], cuff[0] - e[0]);
  ctx.save(); ctx.translate(cuff[0], cuff[1]); ctx.rotate(ang);
  ctx.fillStyle = WQI_COLOR.shade; ctx.strokeStyle = WQI_INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 4.4 * s, 15.5 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = WQI_COLOR.pitch; ctx.beginPath(); ctx.ellipse(1 * s, 0, 2.4 * s, 11 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
  wqiDHand(ctx, cuff, wqiVMix(cuff, h, 1.0) , s, Math.sign(S.face) || 1, true, 0);
}

// ---------- braço da frente: manga justa marfim, punho de cobre, mão com os dois dedos e a pedra ----------
function wqiDFrontArm(ctx, S, slot) {
  const s = S.R.s, sh = S.sh, e = S.eF, h = S.hF, f = Math.sign(S.face) || 1;
  const wrist = wqiVMix(e, h, 0.82);
  const up = wqiDRibbon([sh, wqiVMix(sh, e, 0.5), e, wqiVMix(e, wrist, 0.5), wrist], 16 * s, 12 * s, 1 * s);
  wqiDFill(ctx, up.outline, WQI_COLOR.linen, WQI_INK, 2);
  wqiDRim(ctx, up.L.slice(0, 4), 0.5);
  ctx.strokeStyle = 'rgba(150,125,90,0.55)'; ctx.lineWidth = 1; poly(ctx, [wqiVMix(up.L[2], up.R[2], 0.3), wqiVMix(up.L[3], up.R[3], 0.6)]); ctx.stroke();
  // o punho de cobre com dois fios
  const wn = wqiDPerp(e, wrist, 6.4 * s), w0 = wqiVMix(e, wrist, 0.9);
  ctx.lineCap = 'butt';
  wqiDLine(ctx, [[w0[0] + wn[0], w0[1] + wn[1]], [w0[0] - wn[0], w0[1] - wn[1]]], WQI_INK, 5.6 * s);
  wqiDLine(ctx, [[w0[0] + wn[0], w0[1] + wn[1]], [w0[0] - wn[0], w0[1] - wn[1]]], WQI_COLOR.copper, 3.8 * s);
  wqiDHand(ctx, wrist, h, s, f, false, S.P[PX.aux], slot);
}

// a mão: palma de dedos juntos; com aux alto, indicador e médio erguidos segurando a pedra entre as pontas
function wqiDHand(ctx, wrist, h, s, f, back, aux, slot = 0) {
  const ang = Math.atan2(h[1] - wrist[1], h[0] - wrist[0]), m = wqiVMix(wrist, h, 0.4);
  const skin = back ? WQI_COLOR.skinLow : WQI_COLOR.skin;
  ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(ang); ctx.scale(s, s * (Math.cos(ang) >= 0 ? f : -f));
  if (aux > 0.5 && !back) {
    // os dois dedos esticados e juntos, o anelar e o mínimo dobrados, o polegar por cima
    wqiDFill(ctx, [[-5, -5], [2, -6], [5, -4], [5, 4], [0, 5.5], [-5, 4.5]], skin, WQI_INK, 1.5);
    wqiDFill(ctx, [[3, -5.2], [15, -5.6], [17, -3.6], [15, -1.4], [3, -0.6]], skin, WQI_INK, 1.4);
    ctx.strokeStyle = 'rgba(17,25,35,0.6)'; ctx.lineWidth = 0.9; poly(ctx, [[5, -3.2], [15, -3.4]]); ctx.stroke();
    wqiDFill(ctx, [[3, 0.2], [8, 0.8], [9, 3.4], [4, 4.2]], WQI_COLOR.skinHi, WQI_INK, 1.2);
    wqiDFill(ctx, [[-1, -5.4], [3, -9], [7, -8.2], [4, -4.4]], WQI_COLOR.skinHi, WQI_INK, 1.2);
    // a pedra entre as pontas dos dedos
    wqiStone(ctx, 17.5, -3.4, 4.3, slot, 0.85, clamp((aux - 0.5) * 3, 0, 1));
  } else {
    wqiDFill(ctx, [[-5, -5], [4, -6], [11, -4.6], [13, -1.4], [11, 3.6], [3, 5.2], [-5, 4.5]], skin, WQI_INK, 1.6);
    wqiDFill(ctx, [[-1, -5.4], [4, -9.4], [8, -8.6], [5, -4.4]], back ? skin : WQI_COLOR.skinHi, WQI_INK, 1.2);
    ctx.strokeStyle = 'rgba(17,25,35,0.55)'; ctx.lineWidth = 0.9;
    for (const y of [-2, 0.8, 3]) { ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(11.5, y * 0.9); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------- cabeça: perfil do velho mestre ----------
// o humor do rosto, lido do estado (só a vista): calmo por padrão; concentrado com o par fechado e no aperto;
// satisfeito na captura e na vitória; de olhos fechados na reverência e no nocaute; apertado no golpe recebido
function wqiDMood(F, hit) {
  if (!F) return 'calm';
  if (F.st === 'ko' || F.st === 'koDown') return 'out';
  if (hit) return 'hurt';
  if (F.anim === 'victory') return F.af < 41 ? 'calm' : F.af < 58 ? 'closed' : 'content';
  if (F.anim === 'intro') return F.af >= 51 && F.af < 66 ? 'closed' : F.af < 23 ? 'study' : 'calm';
  if (F.anim === 'fid.wqiRoll') return 'study';
  if (F.mv === 'SD~C' || F.mv === 'X') return 'focus';
  if (F.mv === 'SN' || F.mv === 'SF') return 'focus';
  const st = F.wqiStones || [];
  return st.length === 2 ? 'ready' : 'calm';
}
function wqiDFace(ctx, P, hr, mood, t) {
  const blink = Math.sin(t * 0.7 + 1.1) > 0.986 ? 0.15 : 1;
  if (mood === 'hurt') {
    wqiDLine(ctx, [P(0.42, -0.14), P(0.58, -0.06), P(0.74, -0.14)], WQI_INK, 2);
  } else if (mood === 'closed' || mood === 'out' || mood === 'content') {
    // fechado: o arco da pálpebra (para baixo no nocaute, para cima no sorriso dos olhos)
    const up = mood === 'content' ? -0.06 : 0.04;
    wqiDLine(ctx, [P(0.44, -0.1), P(0.6, -0.1 + up), P(0.78, -0.1)], WQI_INK, 1.8);
  } else {
    const o = blink * (mood === 'study' ? 0.45 : mood === 'focus' ? 0.6 : mood === 'ready' ? 0.8 : 1);
    ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.ellipse(0.6 * hr, -0.1 * hr, 4.6, 2.4 * o, -0.05, 0, TAU); ctx.fill();
    // no foco o olhar vai para a frente, para o ponto do tabuleiro
    const look = mood === 'focus' ? 0.04 : 0;
    ctx.fillStyle = '#2a1c14'; circle(ctx, (0.66 + look) * hr, -0.1 * hr, 2.1 * o); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, (0.63 + look) * hr, -0.14 * hr, 0.7 * o); ctx.fill();
    // a pálpebra pesada por cima
    wqiDLine(ctx, [P(0.4, -0.12), P(0.6, -0.24 + (1 - o) * 0.1), P(0.84, -0.16)], WQI_INK, 1.8);
  }
  // a boca: fina; aberta no grito; o canto sobe na satisfação; aperta no foco
  if (mood === 'hurt') { ctx.fillStyle = '#4e1a16'; ctx.beginPath(); ctx.ellipse(0.86 * hr, 0.5 * hr, 2.6, 2.6, 0, 0, TAU); ctx.fill(); }
  else if (mood === 'content') wqiDLine(ctx, [P(0.72, 0.44), P(0.84, 0.5), P(0.96, 0.4)], '#6a3a30', 1.5);
  else if (mood === 'focus') wqiDLine(ctx, [P(0.76, 0.47), P(0.92, 0.46)], '#6a3a30', 1.6);
  else if (mood === 'out') wqiDLine(ctx, [P(0.74, 0.5), P(0.84, 0.46), P(0.94, 0.5)], '#6a3a30', 1.4);
  else wqiDLine(ctx, [P(0.72, 0.46), P(0.84, 0.48), P(0.94, 0.44)], '#6a3a30', 1.4);
  // a sobrancelha (desenhada depois do cabelo) desce no foco e sobe no golpe: devolve o deslocamento
  return mood === 'focus' ? 0.08 : mood === 'ready' ? 0.04 : mood === 'hurt' ? -0.1 : mood === 'content' ? -0.04 : 0;
}
function wqiDHead(ctx, S, view, env) {
  const hr = S.R.hr, H = wqiDHeadFrame(S), t = env.time || 0, back = wqiDTurned(S), ex = view.extra || {};
  const F = ex.F;
  const hit = view.flash > 0.2 || !!(F && /^hit|airHit|launch|cineHit|ko/.test(F.anim || ''));
  const sway = ex.pin ? ex.pin.value : 0;
  ctx.save();
  ctx.transform(H.nx * H.fa, H.ny * H.fa, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  if (back) {
    wqiDFill(ctx, catmullPts([P(0.8, -0.5), P(0.2, -1.0), P(-0.7, -0.86), P(-1.0, 0.0), P(-0.6, 0.7), P(0.3, 0.86), P(0.86, 0.3)], 2), WQI_COLOR.hair, WQI_INK, 2.2);
    ctx.strokeStyle = WQI_COLOR.hairHi; ctx.lineWidth = 1.2;
    for (const k of [-0.5, -0.1, 0.3]) { poly(ctx, catmullPts([P(k + 0.2, -0.9), P(k, -0.3), P(k + 0.1, 0.5)], 2)); ctx.stroke(); }
    wqiDBun(ctx, P, sway);
    ctx.restore();
    return;
  }
  // a base cobre o círculo do boneco: a nuca na sombra, o cabelo e o rosto vêm por cima
  ctx.fillStyle = WQI_COLOR.skinLow; ctx.beginPath(); ctx.arc(0, 0, hr * 1.04, 0, TAU); ctx.fill();
  ctx.strokeStyle = WQI_INK; ctx.lineWidth = 2; ctx.stroke();
  // o crânio e o rosto: testa alta, nariz reto e comprido, lábio fino, queixo estreito e pontudo
  const face = [P(-0.92, -0.16), P(-0.7, -0.78), P(0.0, -1.0), P(0.6, -0.82), P(0.86, -0.44), P(0.9, -0.2), P(1.16, 0.14), P(1.02, 0.26),
    P(1.0, 0.38), P(0.92, 0.46), P(0.9, 0.58), P(0.7, 0.92), P(0.46, 0.96), P(0.1, 0.78), P(-0.4, 0.62), P(-0.8, 0.3)];
  wqiDFill(ctx, face, WQI_COLOR.skin, WQI_INK, 1.9);
  wqiDFill(ctx, [P(-0.86, 0.06), P(-0.4, 0.6), P(0.1, 0.78), P(0.44, 0.94), P(0.42, 0.66), P(0.04, 0.38), P(-0.2, 0.0), P(-0.6, -0.16)], WQI_COLOR.skinLow, null);
  ctx.globalAlpha *= 0.55; wqiDFill(ctx, [P(0.3, 0.05), P(0.7, 0.1), P(0.6, 0.4), P(0.34, 0.34)], WQI_COLOR.skinHi, null); ctx.globalAlpha /= 0.55;
  // as rugas: testa, pés de galinha e o sulco do nariz
  ctx.strokeStyle = 'rgba(90,50,40,0.55)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
  poly(ctx, [P(0.3, -0.62), P(0.6, -0.66)]); ctx.stroke();
  poly(ctx, [P(0.36, -0.52), P(0.62, -0.54)]); ctx.stroke();
  poly(ctx, [P(0.3, -0.08), P(0.2, -0.02)]); ctx.stroke();
  poly(ctx, [P(0.3, 0.0), P(0.22, 0.08)]); ctx.stroke();
  poly(ctx, [P(0.86, 0.32), P(0.72, 0.5), P(0.74, 0.62)]); ctx.stroke();
  // a orelha de lóbulo longo
  ctx.fillStyle = WQI_COLOR.skin; ctx.beginPath(); ctx.ellipse(-0.12 * hr, 0.16 * hr, 0.15 * hr, 0.3 * hr, 0.08, 0, TAU); ctx.fill();
  ctx.strokeStyle = WQI_INK; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = WQI_COLOR.skinLow; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-0.12 * hr, 0.1 * hr, 0.06 * hr, 0.15 * hr, 0.08, -1, 2); ctx.stroke();
  const bDy = wqiDFace(ctx, P, hr, wqiDMood(F, hit), t);
  // o tufo do queixo
  ctx.fillStyle = WQI_INK; taper(ctx, catmullPts([P(0.62, 0.9), P(0.7, 1.12 + sway * 0.1), P(0.62, 1.32 + sway * 0.2)], 2), 5, 1); ctx.fill();
  ctx.fillStyle = WQI_COLOR.hairHi; taper(ctx, catmullPts([P(0.62, 0.9), P(0.7, 1.12 + sway * 0.1), P(0.62, 1.32 + sway * 0.2)], 2), 3.4, 0.5); ctx.fill();
  // o cabelo grisalho penteado para trás: entradas altas, nuca cheia
  const cap = catmullPts([P(0.56, -0.7), P(0.2, -1.04), P(-0.5, -1.0), P(-0.96, -0.56), P(-1.06, 0.04), P(-0.9, 0.46), P(-0.56, 0.4), P(-0.34, 0.06), P(-0.3, -0.36), P(0.06, -0.62), P(0.4, -0.7)], 3);
  wqiDFill(ctx, cap, WQI_COLOR.hair, WQI_INK, 2.1);
  ctx.strokeStyle = WQI_COLOR.hairHi; ctx.lineWidth = 1.3;
  for (const k of [0, 1, 2]) { poly(ctx, catmullPts([P(0.44 - k * 0.12, -0.74 + k * 0.08), P(-0.2 - k * 0.1, -0.86 + k * 0.12), P(-0.8 + k * 0.06, -0.4 + k * 0.2)], 2)); ctx.stroke(); }
  ctx.strokeStyle = WQI_COLOR.hairLow; ctx.lineWidth = 1;
  poly(ctx, catmullPts([P(-0.96, -0.1), P(-0.74, 0.2), P(-0.6, 0.36)], 2)); ctx.stroke();
  wqiDBun(ctx, P, sway);
  // as sobrancelhas brancas compridas: nascem acima do olho e caem além do rosto, balançando com o grampo
  const brow = catmullPts([P(0.36, -0.4 + bDy * 0.5), P(0.66, -0.47 + bDy), P(0.94, -0.42 + bDy * 1.3), P(1.12 + sway * 0.15, -0.26 + bDy), P(1.2 + sway * 0.3, -0.02 + Math.abs(sway) * 0.1)], 3);
  ctx.fillStyle = WQI_INK; taper(ctx, brow, 4.6, 1.4); ctx.fill();
  ctx.fillStyle = '#f2f4f2'; taper(ctx, brow, 3, 0.6); ctx.fill();
  ctx.restore();
}
// o coque achatado no alto da nuca e o grampo de cedro que o atravessa
function wqiDBun(ctx, P, sway) {
  const c = P(-0.42, -1.02);
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(-0.18 + sway * 0.2);
  const r = Math.abs(P(1, 0)[0]);
  wqiDLine(ctx, [[-r * 0.74, 0], [r * 0.78, -r * 0.1]], WQI_INK, 4.2);
  wqiDLine(ctx, [[-r * 0.74, 0], [r * 0.78, -r * 0.1]], WQI_COLOR.bronze, 2.4);
  ctx.fillStyle = WQI_COLOR.hair; ctx.strokeStyle = WQI_INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.46, r * 0.22, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = WQI_COLOR.hairHi; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.3, r * 0.11, 0, Math.PI, TAU); ctx.stroke();
  ctx.fillStyle = WQI_COLOR.gold; circle(ctx, r * 0.8, -r * 0.1, 1.8); ctx.fill();
  ctx.restore();
}

// ---------- halo de silhueta (atrás de tudo: a 30% ele continua lendo como figura recortada) ----------
function wqiDHaloPass(ctx, S, view, w, style) {
  const s = S.R.s, fr = wqiDFrame(S), ex = view.extra;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 22 * s); bone([k, [f[0], Math.min(f[1], -1) - 6 * s]], 15 * s); }
  ctx.lineWidth = w; poly(ctx, wqiDTunicPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  bone([S.sh, S.eB], 19 * s); bone([S.eB, S.hB], 24 * s);
  bone([S.sh, S.eF], 15 * s); bone([S.eF, S.hF], 11 * s);
  ctx.lineWidth = w; ctx.beginPath(); ctx.arc(S.head[0], S.head[1], S.R.hr * 1.1, 0, TAU); ctx.fill(); ctx.stroke();
  for (const piece of ex ? [...ex.robe, ex.sleeve] : []) {
    if (!piece.ready || piece.rows.length < 2) continue;
    ctx.lineWidth = w; poly(ctx, [...piece.rows.map(r => r.left), ...piece.rows.map(r => r.right).reverse()]); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function wqiDHalo(ctx, S, view, vis) {
  if (!view.extra || vis < 0.05) return;
  ctx.save(); ctx.globalAlpha *= vis;
  wqiDHaloPass(ctx, S, view, 11, 'rgba(255,245,217,0.38)');
  wqiDHaloPass(ctx, S, view, 6, WQI_INK);
  ctx.restore();
}

// pontos da cintura onde as abas nascem (de trás e da frente)
function wqiDWaist(S, fr) {
  const s = S.R.s, tw = S.R.tw;
  return {
    back: [wqiDAt(S, fr, -4 * s, -tw * 0.92), wqiDAt(S, fr, -4 * s, tw * 0.1)],
    front: [wqiDAt(S, fr, -4 * s, -tw * 0.2), wqiDAt(S, fr, -4 * s, tw * 0.9)],
  };
}

Object.assign(WQI_DEF.look, {
  attach: wqiLookAttach,
  // atrás: o halo da silhueta e a aba de trás da túnica
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex) return;
    wqiDHalo(ctx, S, view, vis);
    ctx.save(); ctx.globalAlpha = vis;
    const w = wqiDWaist(S, wqiDFrame(S));
    wqiDPanel(ctx, ex.robe[0], w.back[0], w.back[1], view.slot, true);
    ctx.restore();
  },
  // o corpo: braço de trás com a manga ampla, pernas, aba da frente, túnica, tigela, pescoço e cabeça
  drawBody(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex) return;
    const fr = wqiDFrame(S), s = S.R.s;
    ctx.save(); ctx.globalAlpha = vis;
    wqiDBackArm(ctx, S, ex);
    wqiDLeg(ctx, S, S.kB, S.fB, true);
    wqiDLeg(ctx, S, S.kF, S.fF, false);
    wqiDTunic(ctx, S, fr, view);
    const w = wqiDWaist(S, fr);
    wqiDPanel(ctx, ex.robe[1], w.front[0], w.front[1], view.slot, false);
    wqiDBowl(ctx, S, ex, view.slot);
    const nb = wqiVMix(S.neck, S.hip, 0.04), nt = wqiVMix(S.neck, S.head, 0.5);
    ctx.lineCap = 'round';
    wqiDLine(ctx, [nb, nt], WQI_INK, 10.5 * s);
    wqiDLine(ctx, [nb, nt], WQI_COLOR.skinLow, 7.6 * s);
    wqiDHead(ctx, S, view, env || {});
    ctx.restore();
  },
  // na frente: o braço da manga justa e a mão que segura a pedra
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (!view.extra) return;
    ctx.save(); ctx.globalAlpha = vis;
    wqiDFrontArm(ctx, S, view.slot);
    ctx.restore();
  },
});
