// Monge Feiticeiro da Névoa — as CRIATURAS DE NÉVOA, desenhadas do mesmo jeito em toda parte (projéteis, combos e
// supremo): a MÃO que sobe do chão, a SERPENTE que corre rente e se enrola, a GARÇA que voa e mergulha. Tudo em três
// passadas de traço grosso — a tinta por fora, a névoa ardósia no meio, a luz por cima — e fiapos soltos nas bordas, para
// ler como fumaça viva e não como bicho sólido, no templo claro e no palco escuro.
'use strict';

// traço de névoa: a mesma polilinha em três passadas (tinta, névoa, luz)
function crrInkStroke(ctx, pts, w, k, light = true) {
  if (!pts || pts.length < 2 || k < 0.02) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha = k * 0.85; ctx.strokeStyle = CRR_INK; ctx.lineWidth = w + 5; poly(ctx, pts); ctx.stroke();
  ctx.globalAlpha = k; ctx.strokeStyle = `rgb(${CRR_FOG_RGB})`; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  if (light) { ctx.globalAlpha = k * 0.85; ctx.strokeStyle = 'rgb(222,228,246)'; ctx.lineWidth = Math.max(1.5, w * 0.32); poly(ctx, pts.map(p => [p[0] - w * 0.12, p[1] - w * 0.14])); ctx.stroke(); }
  ctx.restore();
}
// fiapos que se soltam de uma criatura
function crrShed(ctx, x, y, r, k, t, n = 3) {
  for (let i = 0; i < n; i++) crrWisp(ctx, x + Math.sin(t * 0.09 + i * 2.1) * r, y + Math.cos(t * 0.07 + i) * r * 0.4, r * 0.4, k, t + i * 23);
}

// ---------- a fumaça que sobe (a base de onde as criaturas saem) ----------
// três camadas de baforadas que se estreitam subindo em volta da base, sem borda reta embaixo (as de baixo descem um
// pouco abaixo do chão, cada uma numa altura), e dois fios claros que sobem em espiral; contorno só por fora
function crrSmokeRise(ctx, x, y0, w, h, k, t) {
  if (k < 0.02) return;
  const hh = Math.min(h, w * 3), P = [];
  [[0, 4, 0.3, 0.42], [0.14, 3, 0.24, 0.34], [0.27, 2, 0.17, 0.26]].forEach(([lv, n, rr, sp], tier) => {
    for (let i = 0; i < n; i++) {
      const r = w * rr * (1 + 0.12 * Math.sin(t * 0.07 + i * 1.3 + tier));
      P.push([x + (i - (n - 1) / 2) * w * sp + Math.sin(t * 0.05 + i + tier * 2) * 3, y0 - lv * hh - r * (tier ? 0.5 : 0.62) + Math.sin(i * 2.3 + tier) * 3, r]);
    }
  });
  ctx.save();
  const ell = (p, d) => { ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2] * 1.22 + d, p[2] * 0.86 + d, 0, 0, TAU); ctx.fill(); };
  ctx.globalAlpha = k * 0.8; ctx.fillStyle = CRR_INK; for (const p of P) ell(p, 2.4);
  ctx.globalAlpha = k; ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; for (const p of P) ell(p, 0);
  ctx.lineCap = 'round'; ctx.globalAlpha = k * 0.85; ctx.strokeStyle = 'rgba(232,238,252,0.9)'; ctx.lineWidth = 2;
  for (const p of P) { ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2] * 0.95, p[2] * 0.6, 0, Math.PI * 1.15, Math.PI * 1.75); ctx.stroke(); }
  // os fios que sobem enrolando a base
  for (let j = 0; j < 2; j++) {
    const q = [];
    for (let v = 0; v <= 10; v++) { const u = v / 10; q.push([x + Math.sin(u * 7 + t * 0.1 + j * 3) * w * 0.5 * (1 - u * 0.5), y0 - 6 - u * hh * 0.5]); }
    ctx.globalAlpha = k * 0.55; poly(ctx, q); ctx.stroke();
  }
  ctx.restore();
  for (let i = P.length - 2; i < P.length; i++) crrWisp(ctx, P[i][0], P[i][1] - P[i][2] * 0.6, P[i][2] * 0.35, k * 0.6, t + i * 13);
}

// ---------- a mão de névoa ----------
// x, y0: a base no chão; h: altura do antebraço; open: 0 fechada (agarrando) a 1 aberta; face: para onde a palma olha;
// k: opacidade. O braço nasce de uma fumaça que sobe (sem base reta), dobra no cotovelo e afina até o punho, com fios
// que sobem em espiral; a palma tem o monte do polegar e as linhas dos nós; os dedos têm três falanges
function crrDrawHand(ctx, x, y0, h, open, face, k, t, scale = 1) {
  if (k < 0.02 || h < 2) return;
  const s = scale, wrist = [x + Math.sin(t * 0.08) * 4 * s, y0 - h];
  // o braço: nasce dentro da fumaça, dobra no cotovelo (para trás da palma) e afina até o punho
  const bend = (14 + 6 * Math.sin(t * 0.07)) * s * Math.min(1, h / (80 * s)), B = [x, y0 + 8 * s], C = [x - face * bend * 2, y0 - h * 0.5];
  const N = 12, spine = [], wid = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    spine.push([a * B[0] + b * C[0] + c * wrist[0], a * B[1] + b * C[1] + c * wrist[1]]);
    wid.push(s * ((u < 0.5 ? lerp(46, 40, u / 0.5) : lerp(40, 21, (u - 0.5) / 0.5)) + 4 * Math.exp(-(((u - 0.5) / 0.12) ** 2)) + 2.5 * Math.sin(u * 14 + t * 0.15) * (1 - u)));
  }
  const L = [], R = [];
  spine.forEach((p, i) => { const d = crrSide(spine[Math.max(0, i - 1)], spine[Math.min(N, i + 1)], wid[i] / 2); L.push([p[0] + d[0], p[1] + d[1]]); R.push([p[0] - d[0], p[1] - d[1]]); });
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  poly(ctx, L.concat(R.slice().reverse())); ctx.closePath();
  ctx.globalAlpha = k; ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; ctx.fill();
  // contorno só dos lados (a base some na fumaça, sem linha reta)
  ctx.globalAlpha = k * 0.85; ctx.strokeStyle = CRR_INK; ctx.lineWidth = 2.6;
  poly(ctx, L.slice(2)); ctx.stroke(); poly(ctx, R.slice(2)); ctx.stroke();
  // o vinco do cotovelo, do lado de dentro da dobra
  const ei = N / 2, inner = face > 0 ? L : R;
  ctx.strokeStyle = 'rgba(40,52,90,0.55)'; ctx.lineWidth = 1.6;
  poly(ctx, [crrMix(inner[ei - 1], spine[ei - 1], 0.3), crrMix(inner[ei], spine[ei], 0.45), crrMix(inner[ei + 1], spine[ei + 1], 0.3)]); ctx.stroke();
  // os fios de fumaça subindo em espiral pelo braço
  for (let j = 0; j < 3; j++) {
    const q = [];
    for (let i = 2; i <= N; i++) { const u = i / N, sw = Math.sin(u * 6 + t * 0.12 + j * 2.1); q.push(crrMix(L[i], R[i], 0.5 + sw * 0.35)); }
    ctx.globalAlpha = k * (j === 1 ? 0.75 : 0.45); ctx.strokeStyle = j === 1 ? 'rgba(232,238,252,0.95)' : 'rgba(60,72,110,0.7)'; ctx.lineWidth = j === 1 ? 2.2 : 1.4;
    poly(ctx, q); ctx.stroke();
  }
  ctx.restore();
  crrSmokeRise(ctx, x, y0, 56 * s, h, k, t);
  // fiapos que se soltam das bordas do braço (fumaça viva, não cano)
  for (let i = 5; i < N; i += 3) { crrWisp(ctx, L[i][0], L[i][1], 4 * s, k * 0.6, t + i * 7); crrWisp(ctx, R[i][0], R[i][1], 4 * s, k * 0.6, t + i * 11 + 5); }
  crrDrawPalm(ctx, wrist, open, face, k, t, s);
}
// a mão em si, no referencial do punho (x para o lado do polegar, que é o da palma; y para cima): a palma larga nos nós,
// quatro dedos de três falanges que se abrem em leque ou se curvam para agarrar, e o polegar de duas. Silhueta única de
// tinta por fora, névoa no meio, luz e vincos por cima, fiapos nas pontas
function crrDrawPalm(ctx, W, open, face, k, t, s) {
  const at = (lx, ly) => [W[0] + face * lx * s, W[1] + ly * s];
  const palm = [[-11, 4], [11, 4], [16, -12], [14, -29], [5, -32], [-6, -32], [-14, -29], [-17, -14]].map(([a, b]) => at(a, b));
  const spread = lerp(0.05, 0.3, open), curl = lerp(0.95, 0.07, open), fw = 10 * s;
  const fingers = [[10.5, 30], [3.5, 34], [-3.5, 32], [-10.5, 25]].map(([lx, L], n) => {
    let a = -Math.PI / 2 + (lx / 10.5) * spread + Math.sin(t * 0.06 + n) * 0.03, p = [lx, -29];
    const out = [at(p[0], p[1])];
    for (const [j, u] of [[0, 0.45], [1, 0.32], [2, 0.23]]) {
      if (j) a += curl;
      p = [p[0] + Math.cos(a) * L * u, p[1] + Math.sin(a) * L * u];
      out.push(at(p[0], p[1]));
    }
    return out;
  });
  const ta = -Math.PI / 2 + lerp(0.45, 1.0, open), tb = ta - lerp(0.95, 0.3, open);
  const t1 = [14 + Math.cos(ta) * 14, -10 + Math.sin(ta) * 14], t2 = [t1[0] + Math.cos(tb) * 12, t1[1] + Math.sin(tb) * 12];
  const thumb = [at(14, -10), at(t1[0], t1[1]), at(t2[0], t2[1])];
  const strokes = [...fingers, thumb];
  const path = () => { ctx.beginPath(); for (const q of strokes) { ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); } };
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // tinta por fora
  ctx.globalAlpha = k * 0.85; ctx.fillStyle = ctx.strokeStyle = CRR_INK;
  poly(ctx, palm); ctx.closePath(); ctx.lineWidth = 5 * s; ctx.fill(); ctx.stroke();
  path(); ctx.lineWidth = fw + 5 * s; ctx.stroke();
  // névoa no meio
  ctx.globalAlpha = k; ctx.fillStyle = ctx.strokeStyle = `rgb(${CRR_FOG_RGB})`;
  poly(ctx, palm); ctx.closePath(); ctx.fill();
  path(); ctx.lineWidth = fw; ctx.stroke();
  // luz: o dorso da mão e o lado de cima de cada dedo
  ctx.fillStyle = 'rgba(222,228,246,0.8)'; ctx.beginPath(); const hc = at(-3, -17); ctx.ellipse(hc[0], hc[1], 8 * s, 10 * s, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(236,240,252,0.9)'; ctx.lineWidth = 1.8 * s;
  for (const q of strokes) { const d = crrSide(q[0], q[1], -face * fw * 0.22); poly(ctx, [[q[0][0] + d[0], q[0][1] + d[1]], [q[1][0] + d[0], q[1][1] + d[1]]]); ctx.stroke(); }
  // vincos: os nós de cada falange e o monte do polegar
  ctx.strokeStyle = 'rgba(40,52,90,0.6)'; ctx.lineWidth = 1.3 * s;
  for (const q of strokes) for (let i = 1; i < q.length - 1; i++) { const d = crrSide(q[i - 1], q[i + 1], fw * 0.38); poly(ctx, [[q[i][0] + d[0], q[i][1] + d[1]], [q[i][0] - d[0], q[i][1] - d[1]]]); ctx.stroke(); }
  const m = at(6, -6); ctx.beginPath(); ctx.arc(m[0], m[1], 9 * s, face > 0 ? Math.PI * 0.95 : -Math.PI * 0.55, face > 0 ? Math.PI * 1.55 : Math.PI * 0.05); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 4; i++) { const tip = fingers[i][3]; crrWisp(ctx, tip[0], tip[1], 3.2 * s, k * 0.7, t + i * 9); }
  crrShed(ctx, W[0], W[1] - 40 * s, 14 * s, k * 0.5, t);
}

// ---------- a serpente de névoa (o dragão de incenso) ----------
// pts: do rabo para a cabeça; w: espessura do pescoço; ang: para onde a cabeça olha (rad; padrão: o último trecho);
// jaw: abertura da boca (0 a 1). O corpo afina até o rabo, que desfia; anéis de tinta marcam os segmentos; a crina de
// fumaça corre pelo dorso; a cabeça é de dragão de incenso, de perfil: crânio com a testa marcada, focinho comprido, a
// boca aberta com as presas e a brasa dentro, o olho de brasa com a pupila em fenda, os bigodes e os chifres de fumaça
function crrDrawSerpent(ctx, pts, w, k, t, ang, jaw) {
  if (!pts || pts.length < 3 || k < 0.02) return;
  const n = pts.length, rb = crrRibbon(pts, w * 0.12, w * 0.95, w * 0.28);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // a crina: fiapos em gota ao longo do dorso (o lado de cima), apontando para trás (a base por baixo do corpo)
  for (let i = 2; i < n - 1; i += 1) {
    const nL = crrSide(pts[i - 1], pts[i + 1], 1), up = rb.L[i][1] <= rb.R[i][1], a = up ? rb.L[i] : rb.R[i], b = pts[i], d = up ? nL : [-nL[0], -nL[1]], len = w * (0.85 + 0.35 * Math.sin(i * 1.7 + t * 0.15)) * (0.35 + 0.65 * i / n);
    const tip = [a[0] + d[0] * len - (pts[i + 1][0] - pts[i - 1][0]) * 0.35, a[1] + d[1] * len - (pts[i + 1][1] - pts[i - 1][1]) * 0.35];
    const fin = [crrMix(a, b, 0.3), tip, crrMix(a, pts[i - 1], 0.5)];
    ctx.globalAlpha = k * 0.85; poly(ctx, fin); ctx.closePath(); ctx.fillStyle = CRR_INK; ctx.fill();
    ctx.globalAlpha = k; poly(ctx, [crrMix(fin[0], fin[1], 0.08), crrMix(fin[1], fin[0], 0.18), crrMix(fin[2], fin[1], 0.12)]); ctx.closePath(); ctx.fillStyle = 'rgb(206,214,236)'; ctx.fill();
  }
  // o corpo
  ctx.globalAlpha = k;
  poly(ctx, rb.outline); ctx.closePath();
  ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; ctx.fill();
  ctx.globalAlpha = k * 0.9; ctx.strokeStyle = CRR_INK; ctx.lineWidth = 2.6; ctx.stroke();
  // a barriga escura e o dorso claro
  ctx.strokeStyle = 'rgba(70,82,120,0.75)'; ctx.lineWidth = Math.max(1.5, w * 0.2); poly(ctx, rb.R.map((p, i) => crrMix(p, pts[i], 0.35)).slice(1)); ctx.stroke();
  ctx.strokeStyle = 'rgba(236,240,252,0.9)'; ctx.lineWidth = Math.max(1.5, w * 0.16); poly(ctx, rb.L.map((p, i) => crrMix(p, pts[i], 0.4)).slice(1, n - 1)); ctx.stroke();
  // os anéis: arcos de tinta atravessando o corpo, a cada trecho
  ctx.strokeStyle = 'rgba(30,40,72,0.55)'; ctx.lineWidth = 1.3;
  for (let i = 1; i < n - 1; i++) {
    const a = rb.L[i], b = rb.R[i], m = crrMix(a, b, 0.5), d = [(pts[i + 1][0] - pts[i - 1][0]) * 0.12, (pts[i + 1][1] - pts[i - 1][1]) * 0.12];
    ctx.beginPath(); ctx.moveTo(crrMix(a, m, 0.15)[0], crrMix(a, m, 0.15)[1]); ctx.quadraticCurveTo(m[0] - d[0], m[1] - d[1], crrMix(b, m, 0.15)[0], crrMix(b, m, 0.15)[1]); ctx.stroke();
  }
  ctx.restore();
  // o rabo desfia
  const tl = pts[0];
  for (let j = 0; j < 3; j++) crrWisp(ctx, tl[0] - (pts[1][0] - tl[0]) * j * 0.6, tl[1] - (pts[1][1] - tl[1]) * j * 0.6, w * 0.4, k * 0.8, t + j * 17);
  // a cabeça
  const hd = pts[n - 1], a = ang !== undefined ? ang : Math.atan2(hd[1] - pts[n - 2][1], hd[0] - pts[n - 2][0]);
  const open = jaw !== undefined ? jaw : 0.25 + 0.15 * Math.sin(t * 0.2), H = w * 1.15, J = H * (0.12 + open * 0.45);
  ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1); ctx.globalAlpha = k; ctx.lineJoin = 'round';
  const shape = (pp, fill, edge) => { poly(ctx, pp); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = CRR_INK; ctx.lineWidth = 2.4; ctx.stroke(); } };
  // os chifres de fumaça (para trás, curvos)
  for (const [bx, by, l, c] of [[-H * 0.3, -H * 0.62, H * 1.1, -0.5], [-H * 0.6, -H * 0.5, H * 0.9, -0.3]]) {
    ctx.strokeStyle = CRR_INK; ctx.lineWidth = H * 0.24 + 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - l * 0.5, by - l * 0.35, bx - l, by + c * l * 0.2); ctx.stroke();
    ctx.strokeStyle = 'rgb(206,214,236)'; ctx.lineWidth = H * 0.24; ctx.stroke();
  }
  // o interior da boca (a brasa) e a mandíbula de baixo
  shape([[H * 0.05, H * 0.02], [H * 1.3, H * 0.1], [H * 1.15, H * 0.12 + J], [-H * 0.1, H * 0.35]], 'rgb(58,22,18)', false);
  crrGlow(ctx, [H * 0.5, H * 0.15 + J * 0.4], H * 0.7, 0.8, CRR_EMBER_RGB);
  shape([[-H * 0.75, H * 0.42], [H * 0.1, H * 0.2 + J * 0.2], [H * 1.15, H * 0.14 + J], [H * 1.05, H * 0.36 + J], [H * 0.2, H * 0.58 + J * 0.6], [-H * 0.55, H * 0.62]], `rgb(${CRR_FOG_RGB})`, true);
  // as presas
  ctx.fillStyle = 'rgb(244,246,252)';
  for (const [px, up] of [[H * 0.95, 1], [H * 0.6, 1], [H * 0.85, -1]]) {
    const y = up > 0 ? H * 0.04 : H * 0.14 + J;
    poly(ctx, [[px - H * 0.07, y], [px + H * 0.07, y], [px, y + up * H * 0.2]]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1; ctx.stroke();
  }
  // o crânio e o focinho
  shape([[-H * 0.95, H * 0.4], [-H * 0.9, -H * 0.35], [-H * 0.35, -H * 0.72], [H * 0.3, -H * 0.6], [H * 0.55, -H * 0.42], [H * 1.4, -H * 0.3], [H * 1.62, -H * 0.12], [H * 1.45, H * 0.06], [H * 0.05, H * 0.08], [-H * 0.4, H * 0.5]], `rgb(${CRR_FOG_RGB})`, true);
  ctx.fillStyle = 'rgba(232,238,252,0.85)';
  poly(ctx, [[-H * 0.7, -H * 0.3], [-H * 0.3, -H * 0.6], [H * 0.3, -H * 0.5], [H * 1.3, -H * 0.24], [H * 0.4, -H * 0.3]]); ctx.closePath(); ctx.fill();
  // a testa marcada, a narina e o olho de brasa com a pupila em fenda
  ctx.strokeStyle = 'rgba(30,40,72,0.75)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-H * 0.1, -H * 0.62); ctx.quadraticCurveTo(H * 0.3, -H * 0.7, H * 0.55, -H * 0.44); ctx.stroke();
  ctx.fillStyle = CRR_INK; circle(ctx, H * 1.38, -H * 0.16, Math.max(1.2, H * 0.06)); ctx.fill();
  ctx.fillStyle = CRR_EMBER; ctx.beginPath(); ctx.ellipse(H * 0.3, -H * 0.32, H * 0.17, H * 0.12, -0.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = CRR_INK; ctx.beginPath(); ctx.ellipse(H * 0.32, -H * 0.32, H * 0.035, H * 0.1, 0, 0, TAU); ctx.fill();
  crrGlow(ctx, [H * 0.3, -H * 0.32], H * 0.55, 0.85, CRR_EMBER_RGB);
  // os bigodes: dois fios longos que saem do focinho e ondulam para trás
  ctx.lineCap = 'round';
  for (const [sy, ph] of [[-1, 0], [1, 1.7]]) {
    ctx.beginPath(); ctx.moveTo(H * 1.3, H * 0.02 * sy);
    ctx.bezierCurveTo(H * 0.9, H * (0.6 + 0.2 * Math.sin(t * 0.17 + ph)) * sy * 0.6 + H * 0.4, H * 0.1, H * (0.9 + 0.3 * Math.sin(t * 0.13 + ph)), -H * 1.4, H * (0.6 + 0.4 * Math.sin(t * 0.11 + ph)));
    ctx.strokeStyle = CRR_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgb(222,228,246)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
// um trecho do corpo da serpente sem cabeça (as voltas que passam na frente e atrás do rival): fita contínua
function crrBodyRun(ctx, run, w, k) {
  if (!run || run.length < 2 || k < 0.02) return;
  const rb = crrRibbon(run, w * 0.85, w * 0.85, 0);
  ctx.save(); ctx.lineJoin = 'round'; ctx.globalAlpha = k;
  poly(ctx, rb.outline); ctx.closePath();
  ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; ctx.fill();
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 2.4; ctx.globalAlpha = k * 0.85; ctx.stroke();
  ctx.globalAlpha = k * 0.9; ctx.strokeStyle = 'rgba(232,238,252,0.9)'; ctx.lineWidth = Math.max(1.5, w * 0.22); ctx.lineCap = 'round';
  poly(ctx, rb.L.map((p, i) => crrMix(p, run[i], 0.45))); ctx.stroke();
  ctx.restore();
}
// as voltas de uma serpente enrolada (hélice): as de trás fracas, as da frente cheias, e a cabeça por cima
function crrCoilDraw(ctx, H, w, k, t) {
  for (const front of [false, true]) {
    let run = [];
    const flush = () => { if (run.length > 1) crrBodyRun(ctx, run, w, k * (front ? 1 : 0.55)); run = []; };
    for (const q of H) { if (q.front === front) run.push(q.p); else { if (run.length) run.push(q.p); flush(); } }
    flush();
  }
  const n = H.length, hd = H[n - 1].p, pv = H[n - 3].p;
  crrDrawSerpent(ctx, [pv, H[n - 2].p, hd], w, k, t, Math.atan2(hd[1] - pv[1], hd[0] - pv[0]));
}
// caminho da serpente que corre rente: do rabo (atrás) para a cabeça (x, y), ondulando
function crrSerpentPath(x, y, dir, len, t, amp = 12) {
  const out = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14, px = x - dir * len * (1 - u); out.push([px, y + Math.sin(t * 0.35 - u * 8) * amp * (1 - u * 0.7)]); }
  return out;
}

// ---------- a garça de névoa ----------
// x, y: o corpo; ang: para onde voa (rad); span: envergadura; flap: 0 a 1 (asas abaixo/acima)
// uma asa da garça, no referencial do corpo (x para a cabeça, y para o lado da asa): o braço coberto até o pulso, que
// dobra no meio da batida; quatro secundárias no bordo de fuga; cinco primárias separadas em leque, com recortes entre
// elas e a ponta escura que desfia em névoa
function crrHeronWing(ctx, S, side, flap, k, t) {
  const fold = Math.sin(Math.PI * clamp(flap, 0, 1)), up = lerp(-0.7, 0.55, flap), R = S * (0.78 + 0.22 * Math.cos(up));
  const sh = [S * 0.06, side * S * 0.06], wr = [S * (0.14 - 0.16 * fold), side * R * (0.5 - 0.08 * fold)];
  const leaf = (p0, a, L, w) => {
    const dx = Math.cos(a), dy = Math.sin(a), nx = -dy * w / 2, ny = dx * w / 2, m = [p0[0] + dx * L * 0.38, p0[1] + dy * L * 0.38];
    const p1 = [p0[0] + dx * L, p0[1] + dy * L];
    return { p0, p1, a, L, shape: [p0, [m[0] + nx, m[1] + ny], [p1[0] - dx * w * 0.35 + nx * 0.4, p1[1] - dy * w * 0.35 + ny * 0.4], p1, [m[0] - nx, m[1] - ny]] };
  };
  const base = Math.atan2(side, -(0.3 + 0.5 * fold)), prim = [], sec = [];
  for (let j = 0; j < 5; j++) {
    const root = [wr[0] - j * S * 0.045, wr[1] - side * j * S * 0.025];
    prim.push(leaf(root, base + side * (j * 0.2 + Math.sin(t * 0.09 + j) * 0.03), S * (0.52 - 0.045 * j) * (1 - 0.2 * fold), S * 0.1));
  }
  for (let j = 0; j < 4; j++) {
    const root = crrMix(sh, wr, 0.2 + j * 0.2);
    sec.push(leaf([root[0] - S * 0.02, root[1]], Math.atan2(side * (0.25 + 0.1 * j), -1), S * 0.22, S * 0.11));
  }
  const arm = [sh, [lerp(sh[0], wr[0], 0.5) + S * 0.06, lerp(sh[1], wr[1], 0.5)], [wr[0] + S * 0.02, wr[1] + side * S * 0.02], [wr[0] - S * 0.2, wr[1] - side * S * 0.08], [sh[0] - S * 0.14, sh[1]]];
  const light = side > 0 ? 'rgb(214,222,242)' : `rgb(${CRR_FOG_RGB})`, all = [...sec, ...prim];
  ctx.save(); ctx.lineJoin = 'round';
  // tinta por fora de cada pena (os recortes entre elas ficam abertos)
  ctx.globalAlpha = k * 0.85; ctx.fillStyle = ctx.strokeStyle = CRR_INK; ctx.lineWidth = 3;
  for (const f of all) { poly(ctx, f.shape); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  poly(ctx, arm); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = k; ctx.fillStyle = light;
  for (const f of all) { poly(ctx, f.shape); ctx.closePath(); ctx.fill(); }
  // a ponta escura das primárias e a raque de cada pena
  ctx.fillStyle = 'rgb(66,78,114)';
  for (const f of prim) { const sh2 = f.shape; poly(ctx, [crrMix(sh2[1], sh2[2], 0.45), sh2[2], sh2[3], crrMix(sh2[4], sh2[3], 0.55)]); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = 'rgba(40,52,90,0.55)'; ctx.lineWidth = 1.1;
  for (const f of all) { poly(ctx, [f.p0, crrMix(f.p0, f.p1, 0.85)]); ctx.stroke(); }
  // o braço coberto por cima, claro, com a dobra do pulso
  ctx.fillStyle = side > 0 ? 'rgb(226,232,248)' : 'rgb(170,180,212)'; poly(ctx, arm); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,52,90,0.5)'; ctx.lineWidth = 1.3; poly(ctx, [crrMix(arm[4], arm[0], 0.3), crrMix(arm[3], arm[2], 0.4)]); ctx.stroke();
  ctx.restore();
  for (let j = 0; j < 5; j++) crrWisp(ctx, prim[j].p1[0], prim[j].p1[1], S * 0.045, k * 0.65, t + j * 11);
}
function crrDrawHeron(ctx, x, y, ang, span, flap, k, t) {
  if (k < 0.02) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = k;
  const S = span / 2;
  crrHeronWing(ctx, S, -1, flap, k, t);
  // o corpo, o pescoço em S, a cabeça e o bico longo; as pernas para trás
  ctx.fillStyle = CRR_INK; ctx.beginPath(); ctx.ellipse(0, 0, S * 0.32, S * 0.11, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgb(226,232,248)'; ctx.beginPath(); ctx.ellipse(0, 0, S * 0.28, S * 0.085, 0, 0, TAU); ctx.fill();
  const neck = [[S * 0.24, 0], [S * 0.36, -S * 0.1], [S * 0.44, -S * 0.02], [S * 0.56, -S * 0.06]];
  crrInkStroke(ctx, neck, S * 0.07, 1, false);
  ctx.fillStyle = CRR_INK; ctx.beginPath(); ctx.ellipse(S * 0.58, -S * 0.07, S * 0.07, S * 0.055, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgb(226,232,248)'; ctx.beginPath(); ctx.ellipse(S * 0.58, -S * 0.07, S * 0.05, S * 0.04, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#b8924a'; poly(ctx, [[S * 0.62, -S * 0.09], [S * 0.86, -S * 0.05], [S * 0.62, -S * 0.04]]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#a8372e'; circle(ctx, S * 0.57, -S * 0.1, Math.max(1.2, S * 0.012)); ctx.fill();
  ctx.strokeStyle = CRR_INK; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  poly(ctx, [[-S * 0.26, S * 0.02], [-S * 0.58, S * 0.06]]); ctx.stroke(); poly(ctx, [[-S * 0.24, S * 0.05], [-S * 0.55, S * 0.11]]); ctx.stroke();
  crrHeronWing(ctx, S, 1, flap, k, t);
  ctx.restore();
  crrShed(ctx, x - Math.cos(ang) * S * 0.5, y - Math.sin(ang) * S * 0.5, S * 0.2, k * 0.5, t);
}
