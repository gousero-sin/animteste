// Ikra: desenho do corpo, do manto, do grande crescente e da cabeça, na folha comum das gêmeas
// (docs/multigods/gemeas-folha-comum.md). Alabastro frio (#dfe5ef, sombra azul-prata #9aa6bc pintada, luz #f4f8ff),
// contorno de tinta #0e1320 e o fio de luz prata-azulada #d8f0ff por dentro do contorno. CABEÇA: crânio alongado de
// alabastro, inclinado para trás; máscara serena esculpida (arco da sobrancelha, pálpebras fechadas com cílios, nariz fino,
// maçã, lábios finos fechados e queixo), o diadema de meia-lua safira, a LUA DA CABEÇA (um crescente
// de prata clara em C em volta da cabeça, a gêmea do anel de sol da Flux) e o halo azul-gelo na nuca. CORPO: braços e pernas contínuos (um contorno do ombro ao
// pulso e do quadril ao tornozelo, a dobra por dentro), braceletes e aros de ouro, mãos de dedos longos que abrem, fecham
// e fazem lâmina (o estado vem de draw-ikra-motion.js); gargantilha alta #141926 com colar de ouro pálido #c8a968 e
// pingente de meia-lua; peitoral branco-prata #e8eef7 com os cortes em V; cinto em V de bronze pálido; saia escura
// (#151c2e) em duas abas que caem até perto do chão; sapatos pontudos de prata. Atrás: o GRANDE CRESCENTE ASTRAL (prata
// #d6e2f0 → #7d92b3, friso safira #2d5fa8) e o MANTO DA NOITE ESPELHADA (azul-abissal #121b2e por fora, céu estrelado
// #295894 por dentro, debrum de ouro fino). Os aparelhos (mola do crescente, manto que não estica, mãos) estão em
// draw-ikra-rig.js; o perfil de movimento e os estados das mãos em draw-ikra-motion.js; o HUD e o Reflexo em
// draw-ikra-extra.js.
'use strict';

const IKR_C = IKR_DEF.look.ikr;
const IKR_INK = IKR_C.ink, IKR_LIGHT_RGB = '216,240,255', IKR_MOON_RGB = '143,208,255', IKR_GOLD_RGB = '200,169,104';

function ikrDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function ikrDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (contorno pronto)
function ikrDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = ikrDSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// luz aditiva (a lua, o gelo)
function ikrDGlow(ctx, p, r, a, rgb = IKR_MOON_RGB) {
  if (a < 0.02 || !p || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.08, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.6 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// o fio de luz prata-azulada por dentro do contorno
function ikrDThread(ctx, pts, a = 0.65, w = 1.3) {
  ctx.strokeStyle = `rgba(${IKR_LIGHT_RGB},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// a estrela de quatro pontas (cintila)
function ikrDStar(ctx, x, y, r, a, rgb = '238,246,255') {
  if (a < 0.03) return;
  ctx.fillStyle = `rgba(${rgb},${a})`;
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.22, y - r * 0.22); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.22, y + r * 0.22);
  ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.22, y + r * 0.22); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.22, y - r * 0.22); ctx.closePath(); ctx.fill();
}
// ponto no referencial do tronco: a ao longo de u (para cima), b ao longo de n (para a frente)
const ikrDAt = (p, fr, a, b) => [p[0] + fr.ux * a + fr.nx * b, p[1] + fr.uy * a + fr.ny * b];

// ---------- crescente (forma) ----------
// o caminho de um crescente: círculo de fora (raio R, centro c) menos o de dentro (raio R·rk, deslocado R·ok na direção
// da abertura ang). Devolve as duas pontas
function ikrDCrescentPath(ctx, cx, cy, R, ang, rk = 0.84, ok = 0.34) {
  const r = R * rk, o = R * ok, x = (R * R - r * r + o * o) / (2 * o), al = Math.acos(clamp(x / R, -1, 1));
  const y = Math.sqrt(Math.max(0, R * R - x * x)), be = Math.atan2(y, x - o), ix = cx + Math.cos(ang) * o, iy = cy + Math.sin(ang) * o;
  ctx.beginPath();
  ctx.arc(cx, cy, R, ang + al, ang - al + TAU);
  ctx.arc(ix, iy, r, ang - be, ang + be, true);
  ctx.closePath();
  return [[cx + Math.cos(ang + al) * R, cy + Math.sin(ang + al) * R], [cx + Math.cos(ang - al) * R, cy + Math.sin(ang - al) * R]];
}

// ---------- o grande crescente astral ----------
const IKR_CRES_R = 60;
function ikrDCrescent(ctx, ex, S, vis) {
  const c = ex.cres;
  if (!c.ready) return;
  const s = S.R.s, R = IKR_CRES_R * s, fr = ikrDFrame(S);
  // a abertura aponta para cima (u), inclinada pelo ângulo da mola
  const up = Math.atan2(fr.uy, fr.ux), ang = up + c.a, cx = c.x, cy = c.y, t = ex.t;
  ctx.save(); ctx.globalAlpha *= vis * (1 - ex.ko * 0.55);
  // a luz safira atrás (respira)
  ikrDGlow(ctx, [cx, cy], R * 1.5, 0.35 + 0.12 * Math.sin(t * 0.05) + ex.glow * 0.2);
  // o corpo de prata
  const g = ctx.createLinearGradient(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, cx - Math.cos(ang) * R, cy - Math.sin(ang) * R);
  g.addColorStop(0, IKR_C.silver); g.addColorStop(0.55, IKR_C.silverMid); g.addColorStop(1, IKR_C.silverDeep);
  const tips = ikrDCrescentPath(ctx, cx, cy, R, ang, 0.84, 0.34);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2.6 * s; ctx.lineJoin = 'round'; ctx.stroke();
  // o friso safira por dentro (um crescente menor encaixado no de fora) e as gravuras
  ikrDCrescentPath(ctx, cx, cy, R * 0.9, ang, 0.86, 0.3);
  const gs = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
  gs.addColorStop(0, IKR_C.sapphireHi); gs.addColorStop(1, IKR_C.sapphire);
  ctx.fillStyle = gs; ctx.globalAlpha *= 0.85; ctx.fill(); ctx.globalAlpha /= 0.85;
  ctx.strokeStyle = 'rgba(14,19,32,0.7)'; ctx.lineWidth = 1.2 * s; ctx.stroke();
  // os frisos: traços curtos que seguem a curva do fundo do crescente
  ctx.strokeStyle = `rgba(${IKR_LIGHT_RGB},0.55)`; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const a = ang + Math.PI + i * 0.26, r0 = R * 0.62, r1 = R * 0.74;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
  }
  // o fio de luz na borda de fora (a metade de cima pega a lua)
  ctx.strokeStyle = `rgba(${IKR_LIGHT_RGB},0.8)`; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(cx, cy, R - 1.6 * s, ang + Math.PI * 0.55, ang + Math.PI * 1.15); ctx.stroke();
  // as pontas cintilam
  for (let i = 0; i < 2; i++) {
    const p = tips[i], tw = 0.55 + 0.45 * Math.sin(t * 0.11 + i * 2.1);
    ikrDGlow(ctx, p, 12 * s, 0.5 * tw, IKR_LIGHT_RGB);
    ikrDStar(ctx, p[0], p[1], (4 + 3 * tw) * s, 0.9 * tw);
  }
  ctx.restore();
}

// ---------- o manto da noite espelhada ----------
// as estrelas do forro: posições fixas no pano (coluna u 0..3, fileira v 0..5), cintilando
const IKR_STARS = (() => {
  const rr = rng(9137), out = [];
  for (let i = 0; i < 22; i++) out.push({ u: 0.15 + rr() * 2.7, v: 0.4 + rr() * 4.4, r: 1.4 + rr() * 2.2, ph: rr() * TAU, big: rr() < 0.18 });
  return out;
})();
// ponto do pano na coordenada (u coluna, v fileira), interpolado
function ikrDClothAt(cl, u, v, out) {
  const c0 = clamp(Math.floor(u), 0, IKR_CL_COLS - 2), r0 = clamp(Math.floor(v), 0, IKR_CL_ROWS - 2), fu = u - c0, fv = v - r0;
  const a = cl.idx(c0, r0), b = cl.idx(c0 + 1, r0), c = cl.idx(c0, r0 + 1), d = cl.idx(c0 + 1, r0 + 1);
  out[0] = lerp(lerp(cl.x[a], cl.x[b], fu), lerp(cl.x[c], cl.x[d], fu), fv);
  out[1] = lerp(lerp(cl.y[a], cl.y[b], fu), lerp(cl.y[c], cl.y[d], fu), fv);
  return out;
}
function ikrDCloakCol(cl, c) { const out = []; for (let r = 0; r < IKR_CL_ROWS; r++) out.push([cl.x[cl.idx(c, r)], cl.y[cl.idx(c, r)]]); return out; }
function ikrDCloak(ctx, ex, S, vis) {
  const cl = ex.cloak;
  if (!cl.ready) return;
  const s = S.R.s, t = ex.t, last = IKR_CL_COLS - 1, P = [0, 0];
  const inner = ikrDCloakCol(cl, 0), outer = ikrDCloakCol(cl, last);
  const hem = [];
  for (let c = 0; c <= last; c++) hem.push([cl.x[cl.idx(c, IKR_CL_ROWS - 1)], cl.y[cl.idx(c, IKR_CL_ROWS - 1)]]);
  const shape = catmullPts(inner, 3).concat(catmullPts(hem, 2).slice(1), catmullPts(outer.slice().reverse(), 3).slice(1));
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // o forro estrelado (aparece onde o manto abre)
  const g = ctx.createLinearGradient(inner[0][0], inner[0][1], hem[last][0], hem[last][1]);
  g.addColorStop(0, IKR_C.cloakDeep); g.addColorStop(0.6, IKR_C.cloakIn); g.addColorStop(1, '#3b6fb0');
  poly(ctx, shape); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); poly(ctx, shape); ctx.closePath(); ctx.clip();
  for (const st of IKR_STARS) {
    ikrDClothAt(cl, st.u, st.v, P);
    const tw = 0.45 + 0.55 * Math.sin(t * 0.07 + st.ph);
    if (st.big) ikrDGlow(ctx, P, 7 * s, 0.4 * tw, IKR_LIGHT_RGB);
    ikrDStar(ctx, P[0], P[1], st.r * s * (st.big ? 1.6 : 1), 0.35 + 0.6 * tw);
  }
  // as constelações: três fios finos entre estrelas vizinhas
  ctx.strokeStyle = 'rgba(216,240,255,0.22)'; ctx.lineWidth = 0.8 * s;
  for (let i = 0; i < 6; i += 2) { const a = ikrDClothAt(cl, IKR_STARS[i].u, IKR_STARS[i].v, [0, 0]), b = ikrDClothAt(cl, IKR_STARS[i + 1].u, IKR_STARS[i + 1].v, [0, 0]); poly(ctx, [a, b]); ctx.stroke(); }
  // a casca de fora: do lado do corpo até a dobra (que recua para dentro quando o manto abre para trás)
  const shell = [];
  for (let r = 0; r < IKR_CL_ROWS; r++) shell.push([cl.x[cl.idx(0, r)], cl.y[cl.idx(0, r)]]);
  const fold = [];
  for (let r = IKR_CL_ROWS - 1; r >= 0; r--) {
    const open = r ? clamp((cl.rel[cl.seg(last, r)] - cl.restOf(last, r)) / 0.75, 0, 1) : 0;
    fold.push(ikrDClothAt(cl, last - open * 1.6, r, [0, 0]));
  }
  const shellPts = catmullPts(shell, 3).concat(catmullPts(fold, 3));
  const gs = ctx.createLinearGradient(inner[0][0], inner[0][1], inner[IKR_CL_ROWS - 1][0], inner[IKR_CL_ROWS - 1][1]);
  gs.addColorStop(0, '#1b2740'); gs.addColorStop(1, IKR_C.cloakOut);
  poly(ctx, shellPts); ctx.closePath(); ctx.fillStyle = gs; ctx.fill();
  // as dobras da casca e o fio de ouro da borda da dobra
  ctx.strokeStyle = 'rgba(4,8,18,0.55)'; ctx.lineWidth = 2.2 * s;
  for (let c = 1; c < last; c++) { poly(ctx, catmullPts(ikrDCloakCol(cl, c).slice(1), 2)); ctx.stroke(); }
  ctx.strokeStyle = `rgba(${IKR_GOLD_RGB},0.8)`; ctx.lineWidth = 1.4 * s; poly(ctx, catmullPts(fold, 3)); ctx.stroke();
  ctx.restore();
  // contorno de tinta, o debrum de ouro na barra e o brilho da borda de dentro
  poly(ctx, shape); ctx.closePath(); ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2.2 * s; ctx.stroke();
  ctx.strokeStyle = IKR_C.gold; ctx.lineWidth = 2.2 * s; poly(ctx, catmullPts(hem, 2)); ctx.stroke();
  ctx.strokeStyle = `rgba(${IKR_LIGHT_RGB},0.35)`; ctx.lineWidth = 1.2 * s; poly(ctx, catmullPts(outer, 3)); ctx.stroke();
  ctx.restore();
}

// ---------- membros contínuos ----------
// faixa ao longo de uma polilinha com a largura wf(k), k de 0 a 1 (L e R são as duas bordas)
function ikrDStrip(pts, wf) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0, nn = ikrDSide(a, b, wf(k) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// um membro inteiro numa forma só: raiz, junta e ponta numa curva, um contorno de tinta em volta de tudo (sem emenda no
// cotovelo nem no joelho) e a dobra desenhada por dentro. shadeL: a borda da sombra é a L. Devolve a faixa e o índice da
// junta
function ikrDLimb(ctx, a, j, b, wf, s, back, shadeL) {
  const pts = catmullPts([a, ikrDMix(a, j, 0.5), j, ikrDMix(j, b, 0.5), b], 3), st = ikrDStrip(pts, k => wf(k) * s), n = pts.length;
  ikrDFill(ctx, st.outline, back ? IKR_C.skinShade : IKR_C.skin, IKR_INK, 1.9 * s);
  // a sombra azul-prata do lado de trás (pintada, sem brilho aditivo) e o fio de luz da lua do outro lado
  const B = shadeL ? st.L : st.R, E = shadeL ? st.R : st.L, band = [];
  for (let i = 0; i < n; i++) band.push(ikrDMix(B[i], E[i], 0.05));
  for (let i = n - 1; i >= 0; i--) band.push(ikrDMix(B[i], E[i], 0.36));
  ikrDFill(ctx, band, back ? 'rgba(98,112,140,0.55)' : 'rgba(150,166,194,0.62)', null);
  if (!back) ikrDThread(ctx, E.slice(1, -1).map((q, i) => ikrDMix(q, B[i + 1], 0.14)), 0.7, 1 * s);
  // a dobra: um vinco curto por dentro da junta, mais fundo quanto mais ela dobra
  const jx = Math.round((n - 1) / 2), d1 = [j[0] - a[0], j[1] - a[1]], d2 = [b[0] - j[0], b[1] - j[1]];
  const bend = Math.abs(Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1]));
  if (bend > 0.35) {
    const p0 = ikrDMix(B[jx - 1], E[jx - 1], 0.12), p1 = ikrDMix(B[jx], E[jx], 0.3 + 0.12 * Math.min(1, bend)), p2 = ikrDMix(B[jx + 1], E[jx + 1], 0.12);
    ctx.strokeStyle = `rgba(70,84,112,${0.35 + 0.35 * Math.min(1, bend - 0.35)})`; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
    poly(ctx, [p0, p1, p2]); ctx.stroke();
  }
  return { st, n, B, E };
}
// a borda da sombra: a L quando a normal dela aponta para (bx, by), o lado de trás e de baixo do membro
function ikrDShadeL(a, b, bx, by) { const n = ikrDSide(a, b, 1); return n[0] * bx + n[1] * by > 0; }
// uma volta de metal em volta do membro na altura k (de borda a borda, com tinta por baixo)
function ikrDBand(ctx, L, k, w, col, s) {
  const n = L.st.L.length, i = Math.round(k * (n - 1)), j = Math.min(n - 1, i + 1);
  const a = ikrDMix(L.st.L[i], L.st.L[j], 0.5), b = ikrDMix(L.st.R[i], L.st.R[j], 0.5);
  ctx.lineCap = 'round';
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = (w + 1.6) * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w * s; poly(ctx, [a, b]); ctx.stroke();
}

// ---------- pernas, saia e pés ----------
const ikrDLegW = k => (k < 0.5 ? lerp(15.5, 10.6, k / 0.5) + Math.sin(k / 0.5 * Math.PI) * 0.8 : lerp(10.6, 7.2, (k - 0.5) / 0.5) + Math.sin((k - 0.5) / 0.5 * Math.PI) * 1.6);
function ikrDLeg(ctx, S, knee, foot, s, back) {
  const f = Math.sign(S.face) || 1, fy = Math.min(foot[1], -1), ank = [foot[0], fy - 4 * s];
  // a sombra fica atrás da perna (o lado oposto ao rosto) e embaixo dela no chute
  const L = ikrDLimb(ctx, S.hip, knee, ank, ikrDLegW, s, back, ikrDShadeL(S.hip, ank, -f, 0.6));
  // a tornozeleira: uma volta de prata e uma de ouro
  ikrDBand(ctx, L, 0.86, 2.2, back ? IKR_C.silverDeep : IKR_C.silver, s);
  ikrDBand(ctx, L, 0.93, 1.4, back ? IKR_C.goldDeep : IKR_C.gold, s);
  ikrDFoot(ctx, knee, foot, f, s, back);
}
// o sapato pontudo de prata: deitado com o pé no chão, alinhado com a canela quando o pé sobe (sem salto entre os dois)
function ikrDFoot(ctx, knee, foot, f, s, back) {
  let a = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const w = clamp((-foot[1] - 3) / 12, 0, 1);
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(a * w); ctx.scale(f * s, s);
  ikrDFill(ctx, [[-6, 0], [-6, -7], [2, -9.5], [10, -4.6], [16, -1.2], [6, 0]], back ? IKR_C.silverDeep : IKR_C.silverMid, IKR_INK, 1.6);
  if (!back) ikrDThread(ctx, [[-5, -6], [2, -8.4], [11, -3.8]], 0.6, 1);
  ctx.restore();
}
// a aba da saia que segue uma coxa: da cintura até a canela, abrindo e ondulando na barra (de pé, quase até o chão)
function ikrDSkirtPanel(ctx, S, fr, knee, foot, ex, back, s) {
  const w = ikrDAt(S.hip, fr, 9 * s, 0), k2 = [knee[0] + (knee[0] - S.hip[0]) * 0.12, knee[1] + (knee[1] - S.hip[1]) * 0.12];
  // abaixo do joelho a aba cai para o chão (não segue a canela no chute)
  const drop = Math.max(0, Math.min(30 * s, -k2[1] - 6 * s)), hemC = [lerp(k2[0], foot[0], 0.35), k2[1] + drop];
  const sway = Math.sin(ex.t * 0.09 + (back ? 1.7 : 0)) * 2.2 * s;
  const pts = [w, ikrDMix(w, k2, 0.5), k2, [hemC[0] + sway, hemC[1]]];
  const rb = ikrDRibbon(catmullPts(pts, 3), 22 * s, 34 * s, 2 * s);
  // a barra ondula (três ondas)
  const hemL = rb.L[rb.L.length - 1], hemR = rb.R[rb.R.length - 1], hem = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6, p = ikrDMix(hemL, hemR, u), wave = Math.sin(u * Math.PI * 3 + ex.t * 0.12 + (back ? 1 : 0)) * 2.6 * s;
    hem.push([p[0], p[1] + wave * 0.5]);
  }
  const outline = rb.L.slice(0, -1).concat(hem, rb.R.slice(0, -1).reverse());
  const g = ctx.createLinearGradient(w[0], w[1], hemC[0], hemC[1]);
  g.addColorStop(0, back ? '#0d1220' : IKR_C.skirt); g.addColorStop(1, back ? '#141b2c' : '#1d2740');
  ikrDFill(ctx, outline, g, IKR_INK, 1.8 * s);
  // as pregas e o fio de ouro na barra
  ctx.strokeStyle = 'rgba(44,58,92,0.9)'; ctx.lineWidth = 1.3 * s;
  for (const u of [0.33, 0.66]) { poly(ctx, [ikrDMix(rb.L[0], rb.R[0], u), ikrDMix(hemL, hemR, u)]); ctx.stroke(); }
  ctx.strokeStyle = back ? 'rgba(200,169,104,0.55)' : IKR_C.gold; ctx.lineWidth = 1.5 * s; poly(ctx, hem); ctx.stroke();
}

// o pano do quadril: a saia escura por baixo das abas, da cintura até o meio das coxas (cobre o alto das duas pernas)
function ikrDHipCloth(ctx, S, fr, s) {
  const T = fr.T, fa = fr.fa, at = (a, b) => ikrDAt(S.hip, fr, a * T, b * s * fa);
  const pts = catmullPts([at(0.26, -9), at(0.12, -12), at(-0.14, -14), at(-0.46, -15), at(-0.5, 0), at(-0.46, 15), at(-0.14, 14.5), at(0.12, 12), at(0.26, 9.5)], 2);
  const g = ctx.createLinearGradient(...at(0.26, 0), ...at(-0.5, 0));
  g.addColorStop(0, IKR_C.skirt); g.addColorStop(1, '#0d1322');
  ikrDFill(ctx, pts, g, null);
}

// ---------- tronco ----------
// o contorno do tronco em perfil: costas retas, peito, cintura fina e quadril
function ikrDTorsoPts(S, fr) {
  const s = S.R.s, fa = fr.fa, T = fr.T, hip = S.hip;
  const at = (a, b) => ikrDAt(hip, fr, a * T, b * s * fa);
  return [at(1.02, -6), at(0.98, 5), at(0.8, 9.5), at(0.66, 8), at(0.42, 5.5), at(0.12, 8), at(-0.06, 6.5), at(-0.08, -7), at(0.18, -9.5), at(0.45, -6), at(0.78, -7.5)];
}
function ikrDTorso(ctx, S, fr, ex) {
  const s = S.R.s, fa = fr.fa, T = fr.T, hip = S.hip, pts = ikrDTorsoPts(S, fr);
  const at = (a, b) => ikrDAt(hip, fr, a * T, b * s * fa);
  // a pele por baixo (ombros e costas) e a sombra do lado de trás
  ikrDFill(ctx, catmullPts(pts, 2), IKR_C.skin, IKR_INK, 2.2 * s);
  ikrDFill(ctx, [at(0.98, -6), at(0.78, -7.5), at(0.45, -6), at(0.45, -2), at(0.8, -3)], 'rgba(154,166,188,0.55)', null);
  // o peitoral branco-prata, com os cortes em V
  const plate = [at(0.92, -4.5), at(0.95, 5), at(0.8, 9.4), at(0.66, 8), at(0.5, 5.6), at(0.46, 0), at(0.5, -5.4), at(0.74, -6.8)];
  const gp = ctx.createLinearGradient(...at(0.95, 8), ...at(0.5, -6));
  gp.addColorStop(0, IKR_C.plate); gp.addColorStop(1, IKR_C.plateShade);
  ikrDFill(ctx, catmullPts(plate, 2), gp, IKR_INK, 1.8 * s);
  ctx.strokeStyle = 'rgba(14,19,32,0.55)'; ctx.lineWidth = 1.1 * s;
  poly(ctx, [at(0.9, -3), at(0.56, 3.5), at(0.48, 4.6)]); ctx.stroke();
  poly(ctx, [at(0.88, 6.5), at(0.62, 2), at(0.5, -3.5)]); ctx.stroke();
  ikrDThread(ctx, [at(0.93, 5), at(0.8, 9), at(0.68, 7.6)], 0.8, 1.2 * s);
  // do cinto para baixo, a saia escura (o quadril nunca fica no tom da pele)
  ctx.save(); poly(ctx, catmullPts(pts, 2)); ctx.closePath(); ctx.clip();
  const gs = ctx.createLinearGradient(...at(0.3, 0), ...at(-0.2, 0));
  gs.addColorStop(0, IKR_C.gorget); gs.addColorStop(1, IKR_C.skirt);
  ikrDFill(ctx, [at(0.32, 14), at(-0.4, 14), at(-0.4, -14), at(0.32, -14)], gs, null);
  ctx.restore();
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2.2 * s; poly(ctx, catmullPts(pts, 2)); ctx.closePath(); ctx.stroke();
  // o corpete claro desce até o cinto (folha comum: "corpete claro com linhas de corte e frisos de ouro"): o painel da
  // cintura, a costura das costas e os dois frisos de ouro que descem em V para a ponta do cinto
  const corset = [at(0.5, 5.9), at(0.3, 6.1), at(0.22, 2.6), at(0.17, -9.2), at(0.3, -7.2), at(0.5, -5.6)];
  const gc = ctx.createLinearGradient(...at(0.5, 6), ...at(0.2, -8));
  gc.addColorStop(0, IKR_C.plate); gc.addColorStop(1, IKR_C.plateShade);
  ikrDFill(ctx, corset, gc, null);
  ctx.strokeStyle = 'rgba(14,19,32,0.45)'; ctx.lineWidth = 1 * s; poly(ctx, [at(0.48, -5.2), at(0.25, -8.2)]); ctx.stroke();
  ctx.strokeStyle = IKR_C.gold; ctx.lineWidth = 1.4 * s;
  poly(ctx, catmullPts([at(0.86, 7.4), at(0.62, 6.2), at(0.42, 4.9), at(0.24, 3.4)], 2)); ctx.stroke();
  poly(ctx, catmullPts([at(0.9, -2.6), at(0.64, -0.4), at(0.42, 1.8), at(0.24, 3.4)], 2)); ctx.stroke();
  // o cinto em V de bronze pálido (desce em ponta na frente)
  const belt = [at(0.3, 6.2), at(0.12, 8.6), at(0.04, 8.4), at(0.2, 3), at(0.16, -9.6), at(0.28, -7.6)];
  ikrDFill(ctx, belt, IKR_C.bronze, IKR_INK, 1.5 * s);
  ctx.fillStyle = IKR_C.gold; circle(ctx, ...at(0.13, 7.4), 2.2 * s); ctx.fill();
  // a gargantilha alta e o colar de ouro pálido com o pingente de meia-lua
  const nk = S.neck, hd = S.head, nb = ikrDMix(nk, hd, 0.42);
  const gorget = [ikrDAt(nk, fr, -3 * s, 6.5 * s * fa), ikrDAt(nb, fr, 0, 5.2 * s * fa), ikrDAt(nb, fr, 0, -6 * s * fa), ikrDAt(nk, fr, -3 * s, -7 * s * fa)];
  ikrDFill(ctx, gorget, IKR_C.gorget, IKR_INK, 1.6 * s);
  ikrDThread(ctx, [gorget[1], gorget[0]], 0.4, 1 * s);
  ctx.strokeStyle = IKR_C.gold; ctx.lineWidth = 2 * s;
  poly(ctx, catmullPts([ikrDAt(nk, fr, -2 * s, -6 * s * fa), ikrDAt(nk, fr, -6 * s, 0), ikrDAt(nk, fr, -3.5 * s, 7 * s * fa)], 2)); ctx.stroke();
  const pend = ikrDAt(nk, fr, -10 * s, 2.5 * s * fa);
  ctx.save(); ctx.translate(pend[0], pend[1]);
  ikrDCrescentPath(ctx, 0, 0, 3.4 * s, Math.atan2(fr.uy, fr.ux), 0.8, 0.4);
  ctx.fillStyle = IKR_C.gold; ctx.fill(); ctx.strokeStyle = IKR_C.goldDeep; ctx.lineWidth = 0.8 * s; ctx.stroke();
  ctx.restore();
  ikrDGlow(ctx, pend, 7 * s, 0.25 + ex.glow * 0.3, IKR_GOLD_RGB);
}

// ---------- braços e mãos ----------
const ikrDArmW = k => (k < 0.5 ? lerp(11.6, 8.8, k / 0.5) + Math.sin(k / 0.5 * Math.PI) * 0.7 : lerp(8.8, 6.4, (k - 0.5) / 0.5) + Math.sin((k - 0.5) / 0.5 * Math.PI) * 0.9);
function ikrDArm(ctx, S, elbow, wrist, s, o) {
  const sh = S.sh, f = Math.sign(S.face) || 1, back = o.back;
  const L = ikrDLimb(ctx, sh, elbow, wrist, ikrDArmW, s, back, ikrDShadeL(sh, wrist, -0.4 * f, 1));
  // o bracelete de ouro no alto do braço e os dois aros de ouro no pulso (os da referência)
  ikrDBand(ctx, L, 0.2, 2.4, back ? IKR_C.goldDeep : IKR_C.gold, s);
  ikrDBand(ctx, L, 0.84, 1.8, back ? IKR_C.goldDeep : IKR_C.gold, s);
  ikrDBand(ctx, L, 0.91, 1.3, back ? IKR_C.goldDeep : IKR_C.gold, s);
  // o ombro em meia-lua de prata: abraça o alto do ombro, aberto para o cotovelo
  const ang = Math.atan2(elbow[1] - sh[1], elbow[0] - sh[0]);
  ikrDCrescentPath(ctx, sh[0], sh[1], 8.6 * s, ang, 0.8, 0.46);
  ctx.fillStyle = back ? IKR_C.silverDeep : IKR_C.silver; ctx.fill();
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 1.4 * s; ctx.stroke();
  // o aro que flutua em volta do antebraço (sobe e desce devagar)
  const dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1], ph = o.ring || 0, rp = ikrDMix(elbow, wrist, 0.6 + Math.sin(ph) * 0.12), ra = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(rp[0], rp[1]); ctx.rotate(ra);
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 3.8 * s; ctx.beginPath(); ctx.ellipse(0, 0, 2.6 * s, 9.5 * s, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = back ? IKR_C.silverMid : IKR_C.silver; ctx.lineWidth = 2.2 * s; ctx.stroke();
  ctx.restore();
  if (!back) ikrDGlow(ctx, rp, 10 * s, 0.18 + 0.1 * Math.sin(ph * 2), IKR_LIGHT_RGB);
  ikrDHand(ctx, elbow, wrist, s, back, o.hand, f);
}
// a mão de dedos longos. h = [dobra de cada falange, leque, polegar] (draw-ikra-motion.js): aberta, em lâmina (dedos
// juntos e retos), relaxada ou fechada em punho. Referencial: x ao longo do antebraço, y para o lado da palma (para baixo
// com o braço estendido à frente, para trás com o braço caído)
const IKR_FINGERS = [[-1.9, 4.3, 3.6, 2.5], [-0.6, 4.7, 3.9, 2.5], [0.7, 4.4, 3.6, 2.4], [1.9, 3.5, 2.9, 2.1]];
function ikrDHand(ctx, elbow, wrist, s, back, h, f) {
  const hd = h || [0.5, 0.1, 0.45], curl = hd[0], fan = hd[1], th = hd[2];
  let dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  const px = -dy * f, py = dx * f;
  const M = (x, y) => [wrist[0] + (dx * x + px * y) * s, wrist[1] + (dy * x + py * y) * s];
  // os dedos: da junta da palma, cada falange dobra para o lado da palma; o leque abre os dedos para fora do meio
  const ray = (x, y, a, len) => [x + Math.cos(a) * len, y + Math.sin(a) * len];
  const fingers = IKR_FINGERS.map(([y0, l1, l2, w], i) => {
    const a0 = (i - 1.5) * fan * 0.55, k = [7, y0 * (1 - curl * 0.12)];
    const j1 = ray(k[0], k[1], a0 + curl, l1), tip = ray(j1[0], j1[1], a0 + curl * 2.05, l2);
    return { pts: [M(...k), M(...j1), M(...tip)], w };
  });
  // o polegar: aberto para fora, colado na palma ou por cima dos dedos fechados
  const ta = th >= 0 ? lerp(0.2, 1.05, th) : 0.25, tb = th >= 0 ? ta - 0.12 * th : ta - 1.5 * -th;
  const t0 = [1.6, 2.4], t1 = ray(t0[0], t0[1], ta, 3.6), t2 = ray(t1[0], t1[1], tb, 2.9);
  const thumb = [M(...t0), M(...t1), M(...t2)];
  const palm = [[-0.6, -2.7], [3, -3.1], [7, -2.7], [7.8, 0], [7, 2.7], [3, 3.1], [-0.6, 2.6]].map(q => M(...q));
  const skin = back ? IKR_C.skinShade : IKR_C.skin;
  // tinta por baixo de tudo e a pele por cima: a mão é uma forma só, com os dedos saindo dela
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = IKR_INK;
  for (const g of fingers) { ctx.lineWidth = (g.w + 2.6) * s; poly(ctx, g.pts); ctx.stroke(); }
  ctx.lineWidth = 5.2 * s; poly(ctx, thumb); ctx.stroke();
  ikrDFill(ctx, palm, IKR_INK, IKR_INK, 2.6 * s);
  ikrDFill(ctx, palm, skin, null);
  ctx.strokeStyle = skin;
  for (const g of fingers) { ctx.lineWidth = g.w * s; poly(ctx, g.pts); ctx.stroke(); }
  ctx.lineWidth = 2.6 * s; poly(ctx, thumb); ctx.stroke();
  // os vãos entre os dedos (só com a mão aberta) e os nós dos dedos (com ela fechada)
  ctx.strokeStyle = back ? 'rgba(60,72,98,0.55)' : 'rgba(96,110,140,0.75)'; ctx.lineWidth = 0.8 * s;
  if (curl < 0.9) for (let i = 0; i < 3; i++) { const a = fingers[i].pts, b = fingers[i + 1].pts; poly(ctx, [ikrDMix(a[0], b[0], 0.5), ikrDMix(a[1], b[1], 0.5)]); ctx.stroke(); }
  else for (const g of fingers) { const q = g.pts[1]; circle(ctx, q[0], q[1], 0.5 * s); ctx.stroke(); }
  if (!back && curl < 0.4) ikrDThread(ctx, [M(0.5, -2.4), M(7, -2.4), fingers[0].pts[2]], 0.55, 0.8 * s);
}
// a meia-lua de luz safira que paira sobre a palma da frente
function ikrDPalmMoon(ctx, S, fr, ex, s) {
  const a = clamp(ex.glow, 0, 1);
  if (a < 0.04) return;
  const h = S.hF, e = S.eF, dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1;
  const bob = Math.sin(ex.t * 0.08) * 2 * s;
  // acima da palma, do lado de cima do antebraço
  const ox = -fr.ux, oy = -fr.uy, c = [h[0] + dx / L * 6 * s - ox * (13 * s + bob), h[1] + dy / L * 6 * s - oy * (13 * s + bob)];
  ikrDGlow(ctx, c, 22 * s * (0.7 + a * 0.5), 0.55 * a);
  ctx.save(); ctx.globalAlpha *= 0.4 + a * 0.6;
  ikrDCrescentPath(ctx, c[0], c[1], 7.5 * s, Math.atan2(-oy, -ox) + Math.sin(ex.t * 0.03) * 0.3, 0.8, 0.42);
  ctx.fillStyle = 'rgba(214,240,255,0.95)'; ctx.fill();
  ctx.strokeStyle = `rgba(${IKR_MOON_RGB},0.95)`; ctx.lineWidth = 1.6 * s; ctx.stroke();
  ctx.restore();
}
// o espelho oval erguido (Espelho Líquido): canal aux da pose
function ikrDMirrorOval(ctx, S, fr, ex, aux, s) {
  if (aux < 0.05) return;
  const c = ikrDMix(S.hF, S.hB, 0.35), cx = c[0] + fr.nx * 22 * s, cy = c[1] + fr.ny * 22 * s - 6 * s, k = Ease.o(clamp(aux, 0, 1));
  const rx = 13 * s * k, ry = 52 * s * k, tilt = Math.atan2(fr.uy, fr.ux) + Math.PI / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
  const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
  g.addColorStop(0, 'rgba(236,246,255,0.92)'); g.addColorStop(0.45, 'rgba(160,190,225,0.75)'); g.addColorStop(1, 'rgba(70,110,170,0.8)');
  ctx.beginPath(); ctx.ellipse(0, 0, ry, rx, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2.4 * s; ctx.stroke();
  ctx.strokeStyle = IKR_C.gold; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.ellipse(0, 0, ry - 2.4 * s, rx - 2 * s, 0, 0, TAU); ctx.stroke();
  // o reflexo que corre na superfície
  const run = ((ex.t * 0.06) % 2) - 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ry * (run - 0.25), -rx * 0.45); ctx.lineTo(ry * (run + 0.05), rx * 0.4); ctx.stroke();
  ctx.restore();
  ikrDGlow(ctx, [cx, cy], 60 * s * k, 0.35 * k, IKR_LIGHT_RGB);
}

// ---------- cabeça: crânio alongado de alabastro, máscara esculpida, a lua em C e o halo ----------
// contornos em unidades do raio da cabeça (x para a frente do rosto, y para o alto da cabeça). O crânio sobe comprido e
// inclinado para trás; o perfil da máscara desce da testa ao arco da sobrancelha, à cava das pálpebras, ao nariz fino, aos
// lábios finos fechados e ao queixo
const IKR_HEAD = [
  [0.7, 0.62], [0.5, 1.0], [0.2, 1.33], [-0.2, 1.56], [-0.62, 1.6], [-0.98, 1.4], [-1.16, 1.0], [-1.15, 0.52], [-0.98, 0.08],
  [-0.72, -0.3], [-0.5, -0.62], [-0.06, -0.86], [0.38, -1.1], [0.64, -1.15], [0.8, -1.02], [0.78, -0.88], [0.86, -0.77],
  [0.83, -0.68], [0.88, -0.6], [0.86, -0.5], [1.04, -0.4], [0.97, -0.13], [0.87, 0.08], [0.93, 0.26], [0.85, 0.45], [0.7, 0.62],
];
// de costas: o mesmo crânio, com a frente lisa (sem nariz nem lábios, é a nuca que se vê)
const IKR_HEAD_NAPE = [
  [0.7, 0.62], [0.5, 1.0], [0.2, 1.33], [-0.2, 1.56], [-0.62, 1.6], [-0.98, 1.4], [-1.16, 1.0], [-1.15, 0.52], [-0.98, 0.08],
  [-0.72, -0.3], [-0.5, -0.62], [-0.06, -0.86], [0.38, -1.06], [0.62, -1.04], [0.8, -0.82], [0.9, -0.44], [0.92, -0.06],
  [0.86, 0.3], [0.7, 0.62],
];
// a lua da cabeça: UM crescente só, em C em volta da cabeça (a gêmea do anel de sol da Flux), atrás do corpo como o halo
// dela. O meio largo fica atrás da nuca e as pontas finas quase se encontram na frente do rosto, com uma fresta. Em
// unidades do raio da cabeça: círculo de dentro (centro IKR_MOON_CI, raio RI) e o de fora (raio RO), deslocado D para
// trás da abertura, que aponta para o rosto (ângulo A)
const IKR_MOON_CI = [-0.12, 0.22], IKR_MOON_RI = 1.72, IKR_MOON_RO = 2.04, IKR_MOON_D = 0.43, IKR_MOON_A = 5 * Math.PI / 180;
function ikrDMoonShape(N = 44) {
  const ax = Math.cos(IKR_MOON_A), ay = Math.sin(IKR_MOON_A), d = IKR_MOON_D, Ro = IKR_MOON_RO, Ri = IKR_MOON_RI, Ci = IKR_MOON_CI;
  const Co = [Ci[0] - ax * d, Ci[1] - ay * d], t = (Ro * Ro - Ri * Ri + d * d) / (2 * d);
  const al = Math.acos(clamp(t / Ro, -1, 1)), be = Math.atan2(Math.sqrt(Math.max(0, Ro * Ro - t * t)), t - d);
  const outer = [], inner = [];
  // a borda de fora vai da ponta de cima, por trás da cabeça, até a de baixo; a de dentro volta
  for (let i = 0; i <= N; i++) { const a = IKR_MOON_A + al + (TAU - 2 * al) * i / N; outer.push([Co[0] + Math.cos(a) * Ro, Co[1] + Math.sin(a) * Ro]); }
  for (let i = 0; i <= N; i++) { const a = IKR_MOON_A + TAU - be - (TAU - 2 * be) * i / N; inner.push([Ci[0] + Math.cos(a) * Ri, Ci[1] + Math.sin(a) * Ri]); }
  return { Co, outer, inner, pts: outer.concat(inner), tips: [outer[0], outer[N]] };
}
const IKR_MOON = ikrDMoonShape();
const IKR_HEAD_K = 0.92, IKR_HEAD_UP = 0.3;
// o referencial da cabeça: c (centro do desenho, um pouco acima da junta: o pescoço fica longo), u (para o alto), n (para
// a frente do rosto) e r (raio)
function ikrDHeadMap(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const r = S.R.hr * IKR_HEAD_K, nx = -uy * f, ny = ux * f, c = [S.head[0] + ux * r * IKR_HEAD_UP, S.head[1] + uy * r * IKR_HEAD_UP];
  return { c, ux, uy, nx, ny, r, f, M: (x, y) => [c[0] + (nx * x + ux * y) * r, c[1] + (ny * x + uy * y) * r] };
}
// de costas (no meio da virada): a nuca no lugar do rosto
const ikrDBack = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
// a lua: prata clara (mais clara na borda de fora, que pega a luz), tinta só na borda de fora, a de dentro com o fio de
// luz; o luar em volta lê no palco escuro e a borda de tinta no claro
function ikrDMoon(ctx, S, ex, vis) {
  if (vis < 0.05) return;
  const H = ikrDHeadMap(S), P = q => H.M(q[0], q[1]), s = S.R.s, t = ex.t;
  const out = IKR_MOON.outer.map(P), inn = IKR_MOON.inner.map(P), pts = out.concat(inn);
  ctx.save(); ctx.globalAlpha *= vis * (1 - ex.ko * 0.4); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ikrDGlow(ctx, P([IKR_MOON.Co[0] - 0.5, IKR_MOON.Co[1]]), 2.1 * H.r, 0.5 + 0.1 * Math.sin(t * 0.04) + ex.glow * 0.15, IKR_LIGHT_RGB);
  // o luar colado na borda de fora
  ctx.strokeStyle = 'rgba(206,232,255,0.5)'; ctx.lineWidth = 6 * s; poly(ctx, out); ctx.stroke();
  const ci = P(IKR_MOON_CI), g = ctx.createRadialGradient(ci[0], ci[1], IKR_MOON_RI * H.r, ci[0], ci[1], (IKR_MOON_RO + IKR_MOON_D) * H.r);
  g.addColorStop(0, '#9fb3d4'); g.addColorStop(0.3, '#d3dff0'); g.addColorStop(0.7, '#eef4fc'); g.addColorStop(1, '#fbfdff');
  ikrDFill(ctx, pts, g, null);
  // os mares da lua, de leve, por dentro
  ctx.save(); poly(ctx, pts); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(150,168,200,0.28)';
  for (const [a, k, rr] of [[2.35, 0.55, 0.2], [3.05, 0.42, 0.16], [3.75, 0.6, 0.13]]) {
    const R = IKR_MOON_RI + (IKR_MOON_RO + IKR_MOON_D - IKR_MOON_RI) * k, q = P([IKR_MOON_CI[0] + Math.cos(IKR_MOON_A + a) * R, IKR_MOON_CI[1] + Math.sin(IKR_MOON_A + a) * R]);
    circle(ctx, q[0], q[1], rr * H.r); ctx.fill();
  }
  ctx.restore();
  // a borda de dentro: só o fio de luz e um traço fino de prata, sem tinta grossa
  ctx.strokeStyle = 'rgba(96,120,164,0.55)'; ctx.lineWidth = 0.8 * s; poly(ctx, inn); ctx.stroke();
  ikrDThread(ctx, inn.slice(4, -4), 0.85, 1.1 * s);
  // a borda de fora: a tinta, afinando com as pontas
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 2.4 * s; poly(ctx, out.slice(3, -3)); ctx.stroke();
  ctx.lineWidth = 1.2 * s; poly(ctx, out.slice(0, 5)); ctx.stroke(); poly(ctx, out.slice(-5)); ctx.stroke();
  // as pontas cintilam
  for (let i = 0; i < 2; i++) {
    const p = P(IKR_MOON.tips[i]), tw = 0.55 + 0.45 * Math.sin(t * 0.09 + i * 2.4);
    ikrDGlow(ctx, p, 9 * s, 0.45 * tw, IKR_LIGHT_RGB);
    ikrDStar(ctx, p[0], p[1], (2.5 + 2 * tw) * s, 0.8 * tw);
  }
  ctx.restore();
}
function ikrDHead(ctx, S, fr, ex, s) {
  const H = ikrDHeadMap(S), M = H.M, back = ikrDBack(S);
  // o halo azul-gelo suave na nuca
  ikrDGlow(ctx, M(-0.7, 0.4), 34 * s, 0.45 + ex.glow * 0.2, '191,230,255');
  // o crânio de alabastro frio: claro, com a sombra azul-prata pintada na nuca e embaixo do maxilar
  const head = catmullPts((back ? IKR_HEAD_NAPE : IKR_HEAD).map(q => M(q[0], q[1])), 3);
  const gh = ctx.createLinearGradient(...M(1, 0.6), ...M(-1.1, -0.4));
  gh.addColorStop(0, '#f6f9fd'); gh.addColorStop(0.5, IKR_C.skin); gh.addColorStop(1, IKR_C.skinShade);
  ikrDFill(ctx, head, gh, IKR_INK, 2 * s);
  ctx.save(); poly(ctx, head); ctx.closePath(); ctx.clip();
  ikrDFill(ctx, catmullPts([M(-1.2, 1.2), M(-0.6, 0.9), M(-0.46, 0.2), M(-0.2, -0.5), M(0.3, -1.0), M(-0.8, -1.0)], 2), 'rgba(140,156,186,0.5)', null);
  if (!back) ikrDFace(ctx, M, H, s, ex);
  ctx.restore();
  // a luz da lua no alto do crânio
  ikrDThread(ctx, catmullPts([M(0.62, 0.86), M(0.3, 1.24), M(-0.12, 1.48), M(-0.56, 1.52)], 2), 0.85, 1.3 * s);
  if (!back) ikrDFaceLines(ctx, M, H, s, ex);
  // o diadema: a meia-lua safira na testa
  if (!back) {
    const di = M(0.56, 0.78);
    ikrDCrescentPath(ctx, di[0], di[1], 3.6 * s, Math.atan2(H.uy, H.ux), 0.78, 0.4);
    ctx.fillStyle = IKR_C.moon; ctx.fill(); ctx.strokeStyle = IKR_INK; ctx.lineWidth = 0.9 * s; ctx.stroke();
    ikrDGlow(ctx, di, 8 * s, 0.4 + ex.glow * 0.4);
  }
}
// o relevo pintado da máscara (por dentro do crânio): a cava sob a sobrancelha, o plano da maçã, a sombra sob o nariz e
// o queixo
function ikrDFace(ctx, M, H, s, ex) {
  const shade = 'rgba(128,146,180,0.55)';
  ctx.fillStyle = shade;
  ctx.beginPath(); const e = M(0.62, 0.1); ctx.ellipse(e[0], e[1], 0.26 * H.r, 0.12 * H.r, Math.atan2(H.ny, H.nx) - 0.1 * H.f, 0, TAU); ctx.fill();
  ikrDFill(ctx, catmullPts([M(0.1, -0.12), M(0.58, -0.16), M(0.72, -0.44), M(0.56, -0.82), M(0.16, -0.86), M(-0.1, -0.5)], 2), 'rgba(140,158,190,0.42)', null);
  ikrDFill(ctx, [M(0.86, -0.5), M(1.02, -0.42), M(0.86, -0.34)], shade, null);
  ikrDFill(ctx, catmullPts([M(0.6, -0.92), M(0.78, -0.9), M(0.76, -1.06), M(0.6, -1.12)], 2), 'rgba(140,158,190,0.4)', null);
  // a luz da maçã e da testa (a lua de frente)
  ikrDFill(ctx, catmullPts([M(0.34, -0.12), M(0.64, -0.14), M(0.62, -0.32), M(0.4, -0.3)], 2), 'rgba(255,255,255,0.55)', null);
  const sweep = Math.sin(ex.t * 0.021) * 0.06;
  ikrDFill(ctx, catmullPts([M(0.62 + sweep, 0.5), M(0.84 + sweep, 0.34), M(0.7 + sweep, 0.3), M(0.5 + sweep, 0.42)], 2), 'rgba(255,255,255,0.6)', null);
}
// os traços por cima: o arco da sobrancelha, a pálpebra fechada com os cílios, a narina e os lábios finos
function ikrDFaceLines(ctx, M, H, s) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ikrDThread(ctx, catmullPts([M(0.42, 0.3), M(0.66, 0.36), M(0.88, 0.3)], 2), 0.9, 1.1 * s);
  ctx.strokeStyle = 'rgba(52,66,96,0.75)'; ctx.lineWidth = 1 * s;
  poly(ctx, catmullPts([M(0.44, 0.22), M(0.66, 0.26), M(0.84, 0.2)], 2)); ctx.stroke();
  // a pálpebra: um arco fechado para baixo, a linha dos cílios e a dobra de cima
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 1.5 * s;
  poly(ctx, catmullPts([M(0.46, 0.1), M(0.62, 0.0), M(0.8, 0.06)], 3)); ctx.stroke();
  ctx.lineWidth = 0.9 * s;
  for (const [x, y] of [[0.52, 0.05], [0.6, 0.01], [0.68, 0.01]]) { poly(ctx, [M(x, y), M(x - 0.03, y - 0.09)]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(52,66,96,0.5)'; ctx.lineWidth = 0.8 * s;
  poly(ctx, catmullPts([M(0.5, 0.13), M(0.64, 0.09), M(0.78, 0.13)], 2)); ctx.stroke();
  // a narina e a asa do nariz
  ctx.strokeStyle = 'rgba(40,52,80,0.8)'; ctx.lineWidth = 1 * s;
  poly(ctx, catmullPts([M(0.9, -0.46), M(0.84, -0.4), M(0.86, -0.32)], 2)); ctx.stroke();
  // os lábios finos fechados: a linha da boca e o tom frio do lábio
  ikrDFill(ctx, catmullPts([M(0.66, -0.66), M(0.84, -0.6), M(0.86, -0.69), M(0.84, -0.76), M(0.68, -0.7)], 2), 'rgba(122,138,176,0.7)', null);
  ctx.strokeStyle = IKR_INK; ctx.lineWidth = 1.2 * s;
  poly(ctx, catmullPts([M(0.64, -0.68), M(0.76, -0.66), M(0.85, -0.68)], 2)); ctx.stroke();
}

// ---------- silhueta: contorno largo de tinta e o fio de luz por fora (lê a 30%, no claro e no escuro) ----------
const IKR_HALO_INK = 6, IKR_HALO_LIGHT = 11;
function ikrDHaloPass(ctx, S, ex, fr, w, style) {
  const s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 15 * s); bone([k, [f[0], Math.min(f[1], -1) - 4 * s]], 10 * s); }
  ctx.lineWidth = w; poly(ctx, catmullPts(ikrDTorsoPts(S, fr), 2)); ctx.closePath(); ctx.fill(); ctx.stroke();
  bone([S.sh, S.eB, S.hB], 9 * s); bone([S.sh, S.eF, S.hF], 9 * s);
  const H = ikrDHeadMap(S);
  ctx.lineWidth = w; poly(ctx, catmullPts((ikrDBack(S) ? IKR_HEAD_NAPE : IKR_HEAD).map(q => H.M(q[0], q[1])), 2)); ctx.closePath(); ctx.fill(); ctx.stroke();
  const cl = ex.cloak;
  if (cl.ready) {
    const pts = ikrDCloakCol(cl, 0);
    for (let c = 1; c < IKR_CL_COLS; c++) pts.push([cl.x[cl.idx(c, IKR_CL_ROWS - 1)], cl.y[cl.idx(c, IKR_CL_ROWS - 1)]]);
    pts.push(...ikrDCloakCol(cl, IKR_CL_COLS - 1).reverse());
    ctx.lineWidth = w; poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function ikrDHalo(ctx, S, ex, vis) {
  if (vis < 0.05) return;
  const fr = ikrDFrame(S);
  ctx.save(); ctx.globalAlpha *= vis;
  ikrDHaloPass(ctx, S, ex, fr, IKR_HALO_LIGHT, 'rgba(206,232,255,0.42)');
  ikrDHaloPass(ctx, S, ex, fr, IKR_HALO_INK, IKR_INK);
  ctx.restore();
}

// ---------- as camadas ----------
// atrás do corpo: o crescente, a silhueta, a lua da cabeça e o manto
function ikrDrawBack(ctx, S, view) {
  const vis = S.P[PX.vis], ex = view.extra;
  if (!ex || !ex.F) return;
  ikrDCrescent(ctx, ex, S, vis);
  ikrDHalo(ctx, S, ex, vis);
  ikrDMoon(ctx, S, ex, vis);
  ikrDCloak(ctx, ex, S, vis);
}
// o corpo: o braço de trás, a perna e a aba de trás, a perna e a aba da frente, o tronco e a cabeça
function ikrDrawBody(ctx, S, view) {
  const vis = S.P[PX.vis], ex = view.extra;
  if (!ex || !ex.F) return;
  const s = S.R.s, fr = ikrDFrame(S);
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ikrDArm(ctx, S, S.eB, S.hB, s, { back: true, ring: ex.ring[1], hand: ex.hand[1] });
  ikrDLeg(ctx, S, S.kB, S.fB, s, true);
  ikrDSkirtPanel(ctx, S, fr, S.kB, S.fB, ex, true, s);
  ikrDLeg(ctx, S, S.kF, S.fF, s, false);
  ikrDHipCloth(ctx, S, fr, s);
  ikrDSkirtPanel(ctx, S, fr, S.kF, S.fF, ex, false, s);
  ikrDTorso(ctx, S, fr, ex);
  ikrDHead(ctx, S, fr, ex, s);
  ctx.restore();
}
// na frente: o braço da frente, a meia-lua da palma e o espelho oval
function ikrDrawFront(ctx, S, view) {
  const vis = S.P[PX.vis], ex = view.extra;
  if (!ex || !ex.F) return;
  const s = S.R.s, fr = ikrDFrame(S);
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ikrDArm(ctx, S, S.eF, S.hF, s, { back: false, ring: ex.ring[0], hand: ex.hand[0] });
  ikrDPalmMoon(ctx, S, fr, ex, s);
  ikrDMirrorOval(ctx, S, fr, ex, S.P[PX.aux], s);
  ctx.restore();
}

Object.assign(IKR_DEF.look, {
  attach: ikrLookAttach,
  drawBack: ikrDrawBack,
  drawBody: ikrDrawBody,
  drawFront: ikrDrawFront,
});
