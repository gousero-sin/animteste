// Mestre das Marionetes: desenho do corpo, das peças e o HUD.
// O MESTRE (silhueta a 30%: cartola + caixa quadrada nas costas + braço erguido com a cruzeta): alto e estreito, cartola
// e máscara de porcelana com a lágrima dourada (a cabeça já aprovada), fraque curto ameixa de duas CAUDAS DE ANDORINHA
// até a panturrilha (pano com física), colete listrado, plastrão branco, luvas brancas, calça de risca e sapato de
// verniz; nas costas a CAIXA-TEATRO, um palquinho de madeira com frontão e cortina vermelha, presa por duas correias.
// O LASCA (o oposto: baixo, redondo, de chapéu pontudo): cabeça de bola de madeira com o rosto pintado e uma lasca
// faltando, gorro cônico vermelho com guizo, tronco em pera, membros curtos com bolas nas juntas, tamancos.
// O FIO: miolo dourado sobre contorno de tinta de 3 px (lê em fundo claro e escuro), a conta de latão que corre nele
// (junto à cruzeta em T 0, junto ao boneco em T 100), as laçadas de sobra (três, duas, uma, nenhuma) e a argola de
// latão acima do boneco, de onde saem os cinco fios curtos.
// HUD: só a barriga do fio entre dois pontos (funda no Surdo, rasa no Agudo), a conta correndo nela e os entalhes em 25
// e 60; rótulo NA MÃO / SURDO / AFINADO / AGUDO / PINÇA! / FIO SOLTO / FIO CORTADO.
'use strict';

function mrnFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function mrnSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const mrnMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// faixa afinada ao longo de uma polilinha
function mrnRibbon(pts, w0, w1) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nn = mrnSide(a, b, lerp(w0, w1, n > 1 ? i / (n - 1) : 0) / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// ponto a uma fração do comprimento de uma polilinha
function mrnAlong(pts, u) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = clamp(u, 0, 1) * total;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= d || i === pts.length - 1) return mrnMix(pts[i - 1], pts[i], d > 0 ? Math.min(1, left / d) : 0);
    left -= d;
  }
  return pts[pts.length - 1];
}
function mrnGlow(ctx, p, r, a, rgb = MRN_THREAD_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.15, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
const mrnCloth = (view, kind) => (view.cloths || []).find(c => c.cfg.mrn === kind);

// ---------- o mestre: calça de risca e sapato de verniz ----------
function mrnLeg(ctx, S, knee, foot, s, back, L) {
  const pts = [S.hip, mrnMix(S.hip, knee, 0.5), knee, mrnMix(knee, foot, 0.55), mrnMix(knee, foot, 0.9)];
  const rb = mrnRibbon(pts, 15 * s, 9.5 * s);
  mrnFill(ctx, rb.outline, back ? '#120a1e' : L.coat, L.ink, 1.6);
  // a risca dourada do lado de fora e o vinco de luz
  ctx.lineCap = 'round';
  ctx.strokeStyle = back ? 'rgba(230,193,90,0.35)' : 'rgba(230,193,90,0.85)'; ctx.lineWidth = 1.3 * s;
  poly(ctx, rb.L.map((p, i) => mrnMix(p, rb.R[i], 0.24))); ctx.stroke();
  ctx.strokeStyle = 'rgba(141,108,255,0.4)'; ctx.lineWidth = 1;
  poly(ctx, rb.R.map((p, i) => mrnMix(p, rb.L[i], 0.2))); ctx.stroke();
  // sapato de verniz: preto, bico fino, o brilho branco e a polaina clara
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  mrnFill(ctx, [[-8, -11], [-9, -1], [-2, 0], [20, 0], [24, -2], [17, -6], [6, -11]], '#08060c', L.ink, 1.4);
  mrnFill(ctx, [[-8, -15], [-8, -9], [7, -9], [6, -15]], back ? '#b9b2c2' : L.glove, L.ink, 1.1);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6; poly(ctx, [[8, -6.5], [16, -3.6]]); ctx.stroke();
  ctx.restore();
}

// ---------- o tronco: fraque curto, colete listrado, plastrão ----------
function mrnTorso(ctx, S, fr, L) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // o colete: do peito à cintura, listras finas claras sobre o violeta
  const vest = [at(T * 0.9, tw * 0.1), at(T * 0.84, tw * 0.74), at(T * 0.3, tw * 0.78), at(-2 * s, tw * 0.62), at(-6 * s, tw * 0.2), at(T * 0.1, -tw * 0.2)];
  mrnFill(ctx, vest, L.lapel, null);
  ctx.save(); poly(ctx, vest); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,240,176,0.75)'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 6; i++) { const b = tw * (-0.1 + i * 0.17); poly(ctx, [at(-8 * s, b), at(T * 0.95, b)]); ctx.stroke(); }
  ctx.restore();
  mrnFill(ctx, vest, null, L.ink, 1.4);
  ctx.fillStyle = L.gold;
  for (const u of [0.2, 0.38, 0.56]) { const p = at(T * u, tw * 0.66); circle(ctx, p[0], p[1], 1.9 * s); ctx.fill(); }
  // o plastrão branco e a gravata borboleta
  mrnFill(ctx, [at(T * 1.0, tw * 0.5), at(T * 0.74, tw * 0.74), at(T * 0.8, tw * 0.2), at(T * 0.98, tw * 0.1)], L.glove, L.ink, 1.1);
  const bow = at(T * 0.93, tw * 0.56);
  mrnFill(ctx, [bow, [bow[0] + fr.nx * 7 * s + fr.ux * 5 * s, bow[1] + fr.ny * 7 * s + fr.uy * 5 * s], [bow[0] + fr.nx * 7 * s - fr.ux * 5 * s, bow[1] + fr.ny * 7 * s - fr.uy * 5 * s]], L.curtain, L.ink, 1);
  // o fraque: as costas inteiras e a frente cortada (abre em V sobre o colete)
  const coat = [at(T * 1.03, -tw * 0.62), at(T * 1.03, tw * 0.06), at(T * 0.7, tw * 0.3), at(T * 0.22, tw * 0.16), at(-4 * s, -tw * 0.1), at(-10 * s, -tw * 0.86), at(T * 0.4, -tw * 0.8)];
  const g = ctx.createLinearGradient(...at(T * 0.5, -tw), ...at(T * 0.5, tw * 0.4));
  g.addColorStop(0, '#0f0818'); g.addColorStop(0.6, L.coat); g.addColorStop(1, L.coatHi);
  mrnFill(ctx, coat, g, L.ink, 1.8);
  // lapela violeta com fio de luz (o contorno claro que faz o fraque ler em fundo escuro)
  mrnFill(ctx, [at(T * 1.02, tw * 0.06), at(T * 0.7, tw * 0.3), at(T * 0.3, tw * 0.18), at(T * 0.62, tw * 0.02), at(T * 0.96, -tw * 0.14)], L.lapel, L.ink, 1.1);
  ctx.strokeStyle = 'rgba(180,140,255,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [at(T * 1.0, -tw * 0.6), at(T * 0.4, -tw * 0.78), at(-8 * s, -tw * 0.84)]); ctx.stroke();
  // gola alta
  ctx.strokeStyle = L.ink; ctx.lineWidth = 7 * s; poly(ctx, [at(T * 1.02, -tw * 0.5), at(T * 1.04, tw * 0.3)]); ctx.stroke();
  ctx.strokeStyle = L.coatHi; ctx.lineWidth = 4.4 * s; poly(ctx, [at(T * 1.02, -tw * 0.5), at(T * 1.04, tw * 0.3)]); ctx.stroke();
}

// ---------- braço: manga ameixa, punho violeta, luva branca ----------
function mrnArm(ctx, sh, el, hand, s, back, L, open) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const cuff = mrnMix(el, hand, 0.74);
  ctx.strokeStyle = L.ink; ctx.lineWidth = 12.5 * s; poly(ctx, [sh, el, cuff]); ctx.stroke();
  ctx.strokeStyle = back ? '#120a1e' : L.coat; ctx.lineWidth = 9.4 * s; poly(ctx, [sh, el, cuff]); ctx.stroke();
  ctx.strokeStyle = 'rgba(180,140,255,0.4)'; ctx.lineWidth = 1.1; poly(ctx, [[sh[0], sh[1] - 4 * s], [el[0], el[1] - 4 * s]]); ctx.stroke();
  const w = mrnSide(el, hand, 6.4 * s);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = L.ink; ctx.lineWidth = 6.5 * s; poly(ctx, [[cuff[0] + w[0], cuff[1] + w[1]], [cuff[0] - w[0], cuff[1] - w[1]]]); ctx.stroke();
  ctx.strokeStyle = L.lapel; ctx.lineWidth = 4 * s; poly(ctx, [[cuff[0] + w[0] * 0.9, cuff[1] + w[1] * 0.9], [cuff[0] - w[0] * 0.9, cuff[1] - w[1] * 0.9]]); ctx.stroke();
  // a luva: palma e dedos (abertos na mão de trás em guarda)
  const dx = hand[0] - el[0], dy = hand[1] - el[1], ang = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang); ctx.scale(s, s);
  ctx.fillStyle = back ? '#cfc8d8' : L.glove; ctx.strokeStyle = L.ink; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(1, 0, 6.6, 5.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (open) for (const a of [-0.7, -0.25, 0.2, 0.65]) { ctx.beginPath(); ctx.ellipse(8 * Math.cos(a) + 2, 8 * Math.sin(a), 4.4, 1.7, a, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// ---------- a cabeça: máscara de porcelana com a lágrima dourada e a cartola ----------
function mrnHat(ctx, top, ux, uy, fx, fy, hr, vis, L) {
  const bw = hr * (0.5 + 0.9 * Math.max(0.3, vis)), ch = hr * 1.3, tilt = -0.14, cx = ux + fx * tilt, cy = uy + fy * tilt;
  ctx.lineJoin = 'round';
  mrnFill(ctx, [[top[0] - fx * bw * 0.78, top[1] - fy * bw * 0.78], [top[0] - fx * bw * 0.7 + cx * ch, top[1] - fy * bw * 0.7 + cy * ch], [top[0] + fx * bw * 0.76 + cx * ch, top[1] + fy * bw * 0.76 + cy * ch], [top[0] + fx * bw * 0.8, top[1] + fy * bw * 0.8]], '#120a1c', L.ink, 1.8);
  // o contorno claro da copa (lê em fundo escuro) e a aba
  ctx.strokeStyle = 'rgba(180,140,255,0.5)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  poly(ctx, [[top[0] - fx * bw * 0.6 + cx * hr * 0.4, top[1] - fy * bw * 0.6 + cy * hr * 0.4], [top[0] - fx * bw * 0.56 + cx * ch * 0.94, top[1] - fy * bw * 0.56 + cy * ch * 0.94], [top[0] + fx * bw * 0.6 + cx * ch * 0.94, top[1] + fy * bw * 0.6 + cy * ch * 0.94]]); ctx.stroke();
  ctx.strokeStyle = L.ink; ctx.lineWidth = 5.4; poly(ctx, [[top[0] - fx * bw * 1.18, top[1] - fy * bw * 1.18], [top[0] + fx * bw * 1.2, top[1] + fy * bw * 1.2]]); ctx.stroke();
  ctx.strokeStyle = '#231538'; ctx.lineWidth = 3; poly(ctx, [[top[0] - fx * bw * 1.16, top[1] - fy * bw * 1.16], [top[0] + fx * bw * 1.18, top[1] + fy * bw * 1.18]]); ctx.stroke();
  // faixa violeta com o broche dourado
  ctx.lineCap = 'butt'; ctx.strokeStyle = L.lapel; ctx.lineWidth = 3.6;
  poly(ctx, [[top[0] - fx * bw * 0.76 + cx * hr * 0.24, top[1] - fy * bw * 0.76 + cy * hr * 0.24], [top[0] + fx * bw * 0.78 + cx * hr * 0.24, top[1] + fy * bw * 0.78 + cy * hr * 0.24]]); ctx.stroke();
  ctx.fillStyle = L.gold; circle(ctx, top[0] + fx * bw * 0.5 + cx * hr * 0.24, top[1] + fy * bw * 0.5 + cy * hr * 0.24, 2.3); ctx.fill();
}
function mrnHead(ctx, S, ex, L) {
  const R = S.R, hr = R.hr, f = Math.sign(S.face) || 1, H = S.head, vis = Math.abs(S.face);
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f, at = (a, b) => [H[0] + ux * a * hr + fx * b * hr, H[1] + uy * a * hr + fy * b * hr];
  // o capuz preto da nuca (a cabeça inteira lê igual nos dois lados) e a máscara, só a frente do rosto
  ctx.fillStyle = '#120a1c'; circle(ctx, H[0], H[1], hr); ctx.fill();
  ctx.strokeStyle = L.ink; ctx.lineWidth = 2; circle(ctx, H[0], H[1], hr); ctx.stroke();
  const g = ctx.createRadialGradient(...at(-0.2, 0.3), hr * 0.1, H[0], H[1], hr * 1.02);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, L.porcelain); g.addColorStop(1, '#d9d0d6');
  const base = Math.atan2(fy, fx), span = 1.25 * Math.max(0.35, vis);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(H[0], H[1], hr * 0.98, base - span, base + span); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = L.ink; ctx.lineWidth = 1.4; ctx.stroke();
  // olhos: amêndoas escuras (o da frente acende com a nota)
  const E = at(-0.18, 0.5), ang = Math.atan2(fy, fx);
  ctx.fillStyle = '#120a14';
  ctx.beginPath(); ctx.ellipse(E[0], E[1], hr * 0.21, hr * 0.12, ang + 0.35 * f, 0, TAU); ctx.fill();
  if (vis > 0.35) { const E2 = at(-0.22, 0.12); ctx.beginPath(); ctx.ellipse(E2[0], E2[1], hr * 0.14 * vis, hr * 0.11, ang + 0.2 * f, 0, TAU); ctx.fill(); }
  if (ex && ex.glow > 0.2) { ctx.fillStyle = `rgba(${MRN_THREAD_RGB},${ex.glow})`; circle(ctx, E[0], E[1], hr * 0.07); ctx.fill(); }
  // a lágrima dourada sob o olho da frente e o sorriso pintado, fino e largo demais
  mrnFill(ctx, [[E[0] + ux * hr * 0.1, E[1] + uy * hr * 0.1], [E[0] + ux * hr * 0.46 + fx * hr * 0.09, E[1] + uy * hr * 0.46 + fy * hr * 0.09], [E[0] + ux * hr * 0.46 - fx * hr * 0.09, E[1] + uy * hr * 0.46 - fy * hr * 0.09]], L.gold, null);
  ctx.strokeStyle = '#9a1830'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  const m0 = at(-0.42, 0.2), m1 = at(-0.7, 0.62), m2 = at(-0.3, 0.9);
  ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(m1[0], m1[1], m2[0], m2[1]); ctx.stroke();
  // a cartola: na cabeça (sobe um pouco na queda) ou na mão de trás, de boca para cima
  if (ex && ex.hatOff) {
    const hb = S.hB, a = f * 0.5;
    mrnHat(ctx, [hb[0] + fx * 6, hb[1] + 4], Math.sin(a), Math.cos(a), Math.cos(a) * f, -Math.sin(a) * f, hr, 1, L);
    ctx.fillStyle = '#05030a'; ctx.beginPath(); ctx.ellipse(hb[0] + fx * 6, hb[1] + 4, hr * 1.05, hr * 0.3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = L.lapel; ctx.lineWidth = 1.2; ctx.stroke();
    return;
  }
  const lift = ex ? ex.hatLift : 0, t0 = at(0.72, 0);
  mrnHat(ctx, [t0[0] + ux * lift, t0[1] + uy * lift], ux, uy, fx, fy, hr, vis, L);
}

// ---------- caudas de andorinha e a caixa-teatro ----------
function mrnTail(ctx, view, cl, s, L, back) {
  if (!cl || !cl.ready) return;
  const sx = view.shakeX || 0, a = cl.column(0, sx), b = cl.column(cl.cols - 1, sx);
  if (a.length < 2 || b.length < 2) return;
  const A = catmullPts(a, 2), B = catmullPts(b, 2), n = Math.min(A.length, B.length), tip = mrnMix(A[n - 1], B[n - 1], back ? 0.2 : 0.8);
  // a cauda afina até a ponta (a andorinha): os dois lados fecham num bico
  const out = [];
  for (let i = 0; i < n - 1; i++) out.push(mrnMix(A[i], tip, Math.pow(i / (n - 1), 2.4) * 0.5));
  out.push(tip);
  for (let i = n - 2; i >= 0; i--) out.push(mrnMix(B[i], tip, Math.pow(i / (n - 1), 2.4) * 0.5));
  ctx.lineJoin = 'round';
  mrnFill(ctx, out, back ? '#120a1e' : L.coat, L.ink, 1.8);
  // o forro violeta aparece na borda de dentro; fio de luz na de fora
  ctx.strokeStyle = back ? 'rgba(141,108,255,0.45)' : L.lapel; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  poly(ctx, B.slice(1, n - 1).map((p, i) => mrnMix(p, A[i + 1], 0.16))); ctx.stroke();
  ctx.strokeStyle = 'rgba(180,140,255,0.5)'; ctx.lineWidth = 1; poly(ctx, A.slice(0, n - 1).map((p, i) => mrnMix(p, B[i], 0.12))); ctx.stroke();
}
function mrnBox(ctx, S, fr, view, ex, L) {
  const s = S.R.s, c = mrnBoxAt(S, fr), w = 46 * s, h = 58 * s, ang = Math.atan2(fr.uy, fr.ux) + Math.PI / 2;
  // as duas correias, do alto da caixa ao ombro
  ctx.strokeStyle = L.ink; ctx.lineWidth = 4.4 * s; ctx.lineCap = 'round';
  const top = [c[0] + fr.ux * h * 0.4, c[1] + fr.uy * h * 0.4], bot = [c[0] - fr.ux * h * 0.34, c[1] - fr.uy * h * 0.34];
  poly(ctx, [top, [S.neck[0] + fr.nx * 6 * s, S.neck[1] + fr.ny * 6 * s], bot]); ctx.stroke();
  ctx.strokeStyle = L.joint; ctx.lineWidth = 2.4 * s; poly(ctx, [top, [S.neck[0] + fr.nx * 6 * s, S.neck[1] + fr.ny * 6 * s], bot]); ctx.stroke();
  ctx.save();
  ctx.translate(c[0], c[1]); ctx.rotate(ang);
  // o caixote: moldura de madeira com frontão e a boca do palco
  mrnFill(ctx, [[-w / 2, -h / 2 + 8 * s], [0, -h / 2 - 5 * s], [w / 2, -h / 2 + 8 * s], [w / 2, h / 2], [-w / 2, h / 2]], L.box, L.ink, 2);
  ctx.strokeStyle = L.boxHi; ctx.lineWidth = 1.4; poly(ctx, [[-w / 2 + 3, h / 2 - 3], [-w / 2 + 3, -h / 2 + 10 * s], [0, -h / 2 - 1 * s]]); ctx.stroke();
  ctx.fillStyle = L.gold; circle(ctx, 0, -h / 2 + 5 * s, 2.6 * s); ctx.fill();
  const ox = -w / 2 + 6 * s, oy = -h / 2 + 13 * s, ow = w - 12 * s, oh = h - 24 * s;
  ctx.fillStyle = '#05030a'; ctx.fillRect(ox, oy, ow, oh);
  // a cortina vermelha: duas metades que abrem para os lados; a barra balança com o pano de verdade
  const cl = mrnCloth(view, 'curtain'), sway = cl && cl.ready ? clamp((cl.x[cl.x.length - 1] - cl.ax) * 0.12 * fr.f, -4, 4) * s : 0;
  const open = ex ? ex.boxOpen : 0, half = ow / 2 * (1 - open * 0.78);
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? ox : ox + ow, x1 = x0 - sd * half;
    mrnFill(ctx, [[x0, oy], [x1, oy], [x1 + sway - sd * open * 3, oy + oh], [x0, oy + oh]], L.curtain, L.ink, 1.1);
    ctx.strokeStyle = L.curtainDark; ctx.lineWidth = 1.2;
    for (let k = 1; k < 3; k++) { const x = lerp(x0, x1, k / 3); poly(ctx, [[x, oy + 1], [x + sway * k / 3, oy + oh - 1]]); ctx.stroke(); }
  }
  // sanefa dourada no alto da boca e o piso do palquinho
  ctx.fillStyle = L.gold; ctx.fillRect(ox - 1, oy - 2 * s, ow + 2, 3 * s);
  ctx.fillStyle = L.boxDark; ctx.fillRect(-w / 2 + 2, h / 2 - 9 * s, w - 4, 6 * s);
  ctx.strokeStyle = L.ink; ctx.lineWidth = 1.2; ctx.strokeRect(ox, oy, ow, oh);
  ctx.restore();
}
function mrnRibbons(ctx, ex, s, L) {
  if (!ex) return;
  for (const r of ex.ribbons) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = L.ink; ctx.lineWidth = 4.6 * s; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = L.lapel; ctx.lineWidth = 2.6 * s; poly(ctx, pts); ctx.stroke();
  }
}

// ---------- a cruzeta e o fio mestre ----------
function mrnDrawCross(ctx, X, s, L) {
  if (!X) return;
  const { c, ux, uy, nx, ny } = X;
  ctx.lineCap = 'round';
  const bar = (a, b, w) => {
    ctx.strokeStyle = L.ink; ctx.lineWidth = w + 2.6; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = L.joint; ctx.lineWidth = w; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,0.5)'; ctx.lineWidth = w * 0.3; poly(ctx, [[a[0] - 1, a[1] - 1], [b[0] - 1, b[1] - 1]]); ctx.stroke();
  };
  bar([c[0] - nx * 20 * s, c[1] - ny * 20 * s], [c[0] + nx * 20 * s, c[1] + ny * 20 * s], 4.6 * s);
  bar([c[0] - ux * 6 * s, c[1] - uy * 6 * s], [c[0] + ux * 16 * s, c[1] + uy * 16 * s], 4.2 * s);
  ctx.fillStyle = L.gold; circle(ctx, c[0], c[1], 2.8 * s); ctx.fill();
  ctx.strokeStyle = L.ink; ctx.lineWidth = 1; ctx.stroke();
}
// fio: contorno de tinta de 3 px e miolo dourado
function mrnStrand(ctx, pts, w = 1.5, a = 1) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = MRN_INK; ctx.lineWidth = w + 1.8; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(${MRN_THREAD_RGB},${a})`; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
function mrnBrass(ctx, p, r) {
  ctx.fillStyle = MRN_GOLD; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.strokeStyle = MRN_INK; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = MRN_GOLD_HI; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.35, r * 0.35); ctx.fill();
}
function mrnThread(ctx, ex, s, wound) {
  const rope = ex.thread;
  if (!rope.ready || ex.noThread) return;
  const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 3), cut = ex.cutK > 0.5;
  mrnStrand(ctx, pts, 1.6, 1);
  // o fio enrolado na cruzeta: uma volta de fio por nível
  for (let k = 0; k < wound; k++) { ctx.strokeStyle = `rgba(${MRN_THREAD_RGB},0.95)`; ctx.lineWidth = 1.4; circle(ctx, pts[0][0], pts[0][1], (3.4 + k * 2.2) * s); ctx.stroke(); }
  if (cut) {
    // cortado: a ponta que sobrou na cruzeta enrola para cima
    const e = pts[pts.length - 1], curl = [];
    for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU * 1.4, r = 9 * (1 - i / 14); curl.push([e[0] + Math.sin(a) * r, e[1] - 6 + Math.cos(a) * r - i * 0.6]); }
    mrnStrand(ctx, curl, 1.4, 1);
    return;
  }
  if (ex.mode !== 'stage') return;
  // as laçadas de sobra, penduradas no meio do fio (três no Surdo, nenhuma No Limite)
  for (let i = 0; i < 3; i++) {
    const k = clamp(ex.loops - i, 0, 1);
    if (k < 0.05) continue;
    const p = mrnAlong(pts, 0.36 + i * 0.14), r = 7.5 * k * s, loop = [];
    for (let j = 0; j <= 12; j++) { const a = j / 12 * TAU; loop.push([p[0] + Math.sin(a) * r * 0.7, p[1] + r - Math.cos(a) * r]); }
    mrnStrand(ctx, loop, 1.3, 1);
  }
  // a nota do Dedilhar correndo o fio
  if (ex.pluck >= 0) {
    const u = ex.pluck / ex.pluckN, p = mrnAlong(pts, u), q = mrnAlong(pts, Math.max(0, u - 0.06));
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; poly(ctx, [q, p]); ctx.stroke();
    mrnGlow(ctx, p, 26, 0.9);
  }
  // a conta de latão: junto à cruzeta em T 0, junto ao boneco em T 100 (brilha no Agudo)
  const bead = mrnAlong(pts, ex.beadU);
  if (ex.note >= 2) mrnGlow(ctx, bead, 16 + ex.note * 3, 0.7);
  mrnBrass(ctx, bead, 4.4 * s);
}

// ---------- o Lasca ----------
function mrnDollLimb(ctx, pts, w, L) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = L.woodLine; ctx.lineWidth = w + 2.8; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = L.wood; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.4)'; ctx.lineWidth = w * 0.28; poly(ctx, pts.map(p => [p[0] - 1, p[1] - 1.2])); ctx.stroke();
}
function mrnDollBall(ctx, p, r, L) {
  ctx.fillStyle = L.joint; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.strokeStyle = L.woodLine; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,190,0.5)'; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.35, r * 0.32); ctx.fill();
}
function mrnDollClog(ctx, knee, foot, f, lw, L) {
  const dx = foot[0] - knee[0], dy = foot[1] - knee[1], d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) - Math.PI / 2;
  ctx.save(); ctx.translate(foot[0], foot[1]); ctx.rotate(Math.abs(dy / d) > 0.5 ? ang : 0); ctx.scale(f, 1);
  mrnFill(ctx, [[-lw * 0.9, -lw * 1.1], [-lw, lw * 0.5], [lw * 2.3, lw * 0.5], [lw * 2.6, -lw * 0.2], [lw * 1.2, -lw * 1.0]], L.joint, L.woodLine, 1.3);
  ctx.strokeStyle = 'rgba(255,230,190,0.55)'; ctx.lineWidth = 1; poly(ctx, [[lw * 0.6, -lw * 0.6], [lw * 1.9, -lw * 0.2]]); ctx.stroke();
  ctx.restore();
}
function mrnDrawDoll(ctx, D, dv, ex, L) {
  const R = D.R, lw = R.lw * 1.7, f = Math.sign(D.face) || 1, hr = R.hr * 1.45;
  // membros curtos de madeira torneada, com as bolas das juntas e os tamancos
  mrnDollLimb(ctx, [D.sh, D.eB, D.hB], lw * 0.85, L);
  mrnDollLimb(ctx, [D.hip, D.kB, D.fB], lw * 0.95, L);
  mrnDollClog(ctx, D.kB, D.fB, f, lw * 0.62, L);
  // o tronco em pera: largo no quadril, estreito no pescoço, com o babador ameixa pintado e dois botões
  const tx = D.neck[0] - D.hip[0], ty = D.neck[1] - D.hip[1], tl = Math.hypot(tx, ty) || 1, ux = tx / tl, uy = ty / tl, nx = -uy, ny = ux, tw = R.tw * 1.7;
  const at = (a, b) => [D.hip[0] + ux * tl * a + nx * tw * b, D.hip[1] + uy * tl * a + ny * tw * b];
  const pear = [at(-0.16, 0), at(-0.08, -0.9), at(0.3, -1.05), at(0.75, -0.66), at(1.04, -0.42), at(1.04, 0.42), at(0.75, 0.66), at(0.3, 1.05), at(-0.08, 0.9)];
  ctx.lineJoin = 'round';
  mrnFill(ctx, catmullPts(pear.concat([pear[0]]), 2), L.wood, L.woodLine, 2);
  mrnFill(ctx, [at(1.02, -0.4), at(0.5, -0.74), at(0.36, 0), at(0.5, 0.74), at(1.02, 0.4)], '#3a2468', null);
  ctx.fillStyle = MRN_GOLD; for (const u of [0.56, 0.8]) { const p = at(u, 0.2 * f); circle(ctx, p[0], p[1], 1.5); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,240,210,0.45)'; ctx.lineWidth = 1.2; poly(ctx, [at(0.05, -0.74), at(0.3, -0.86)]); ctx.stroke();
  mrnDollLimb(ctx, [D.hip, D.kF, D.fF], lw * 0.95, L);
  mrnDollClog(ctx, D.kF, D.fF, f, lw * 0.62, L);
  for (const j of ['kB', 'eB', 'kF']) mrnDollBall(ctx, D[j], lw * 0.62, L);
  // a cabeça de bola: maior que o rig (o boneco é cabeçudo), com a lasca que falta no alto de trás
  const H = D.head;
  let hx = H[0] - D.neck[0], hy = H[1] - D.neck[1];
  const hd = Math.hypot(hx, hy) || 1; hx /= hd; hy /= hd;
  const fx = -hy * f, fy = hx * f, hat = (a, b) => [H[0] + hx * a * hr + fx * b * hr, H[1] + hy * a * hr + fy * b * hr];
  const g = ctx.createRadialGradient(...hat(0.3, 0.3), hr * 0.1, H[0], H[1], hr);
  g.addColorStop(0, L.woodHi); g.addColorStop(0.65, L.wood); g.addColorStop(1, L.joint);
  ctx.fillStyle = g; circle(ctx, H[0], H[1], hr); ctx.fill();
  ctx.strokeStyle = L.woodLine; ctx.lineWidth = 2; ctx.stroke();
  // o gorro cônico vermelho, tombado para trás, com a barra dourada
  const c0 = hat(0.5, 0.86), c1 = hat(0.5, -0.9), tip = mrnCapTip(D), cm = hat(1.5, -0.2);
  ctx.fillStyle = L.cap; ctx.strokeStyle = L.woodLine; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.quadraticCurveTo(cm[0] + fx * hr * 0.5, cm[1] + fy * hr * 0.5, tip[0], tip[1]); ctx.quadraticCurveTo(cm[0] - fx * hr * 0.7, cm[1] - fy * hr * 0.7, c1[0], c1[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = L.capDark; ctx.lineWidth = 1.2; poly(ctx, [hat(0.9, 0.3), hat(1.6, -0.3)]); ctx.stroke();
  ctx.lineCap = 'round';
  ctx.strokeStyle = L.woodLine; ctx.lineWidth = 5.2; poly(ctx, [c0, hat(0.62, 0), c1]); ctx.stroke();
  ctx.strokeStyle = MRN_GOLD; ctx.lineWidth = 3; poly(ctx, [c0, hat(0.62, 0), c1]); ctx.stroke();
  // o guizo: uma bolinha de latão pendurada na ponta do gorro
  if (ex && ex.bell.ready) {
    const bp = ex.bell.pts;
    mrnStrand(ctx, bp.map(p => [p[0], p[1]]), 1.1, 1);
    mrnBrass(ctx, bp[bp.length - 1], 3.4);
  }
  // o rosto pintado: bochecha, olhos, e a boca (sorriso; boceja no Surdo; dorme no cochilo)
  const pose = dv ? dv.pose : '', sleepy = pose === 'mrnDNod' || pose === 'mrnDHeap', yawn = pose === 'mrnDSag' && dv.poseT % 150 > 96;
  ctx.fillStyle = 'rgba(220,70,80,0.6)'; { const p = hat(-0.3, 0.55); circle(ctx, p[0], p[1], hr * 0.2); ctx.fill(); }
  const e1 = hat(0.12, 0.5), e2 = hat(0.1, 0.05);
  ctx.strokeStyle = '#1a1016'; ctx.fillStyle = '#1a1016'; ctx.lineWidth = 1.5;
  if (sleepy) { poly(ctx, [hat(0.1, 0.36), hat(0.06, 0.62)]); ctx.stroke(); }
  else {
    ctx.beginPath(); ctx.ellipse(e1[0], e1[1], hr * 0.15, hr * 0.21, Math.atan2(hy, hx), 0, TAU); ctx.fill();
    if (Math.abs(D.face) > 0.3) { ctx.beginPath(); ctx.ellipse(e2[0], e2[1], hr * 0.09, hr * 0.17, Math.atan2(hy, hx), 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; circle(ctx, e1[0] + hx * hr * 0.06, e1[1] + hy * hr * 0.06, hr * 0.05); ctx.fill();
  }
  ctx.strokeStyle = '#8a1a2a'; ctx.lineWidth = 1.4;
  if (yawn) { const m = hat(-0.42, 0.62); ctx.fillStyle = '#3a0c14'; ctx.beginPath(); ctx.ellipse(m[0], m[1], hr * 0.16, hr * 0.22, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  else { const m0 = hat(-0.36, 0.14), m1 = hat(-0.66, 0.52), m2 = hat(-0.3, 0.84); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(m1[0], m1[1], m2[0], m2[1]); ctx.stroke(); }
  // a lasca: um entalhe claro no alto de trás e a rachadura que desce dele
  mrnFill(ctx, [hat(0.34, -0.94), hat(0.1, -0.74), hat(-0.08, -0.99)], L.woodHi, L.woodLine, 1.1);
  ctx.strokeStyle = 'rgba(60,34,16,0.75)'; ctx.lineWidth = 1; poly(ctx, [hat(0.1, -0.74), hat(-0.1, -0.5), hat(-0.02, -0.3)]); ctx.stroke();
  // braço da frente por cima
  mrnDollLimb(ctx, [D.sh, D.eF, D.hF], lw * 0.85, L);
  mrnDollBall(ctx, D.eF, lw * 0.58, L);
  for (const h of [D.hB, D.hF]) { ctx.fillStyle = L.woodHi; circle(ctx, h[0], h[1], lw * 0.56); ctx.fill(); ctx.strokeStyle = L.woodLine; ctx.lineWidth = 1.2; ctx.stroke(); }
  // bastão de contrarregra (Três Pancadas) e o brilho do golpe
  if (pose === 'mrnDBaton') {
    const a = D.hF, b = [a[0] + (a[0] - D.eF[0]) * 1.5, a[1] + (a[1] - D.eF[1]) * 1.5];
    ctx.strokeStyle = L.woodLine; ctx.lineWidth = 6; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = L.joint; ctx.lineWidth = 3.4; poly(ctx, [a, b]); ctx.stroke();
  }
}
// a argola de latão e os cinco fios curtos até a cabeça, as mãos e os joelhos
function mrnDollStrings(ctx, D, dv) {
  const r = dv.ring;
  for (const j of MRN_TIES) mrnStrand(ctx, [r, D[j]], 1, 0.95);
  ctx.strokeStyle = MRN_INK; ctx.lineWidth = 4.6; circle(ctx, r[0], r[1], 5); ctx.stroke();
  ctx.strokeStyle = MRN_GOLD; ctx.lineWidth = 2.4; circle(ctx, r[0], r[1], 5); ctx.stroke();
  ctx.strokeStyle = MRN_GOLD_HI; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(r[0], r[1], 5, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
}
// o foco de luz no chão, sob o boneco no palco: a cor é a nota
function mrnSpot(ctx, ex) {
  const D = ex.doll.S;
  if (!D || ex.mode !== 'stage' || ex.doll.hide) return;
  const rgb = ex.note >= 2 ? '255,222,130' : ex.note === 1 ? '214,190,255' : '150,150,190', a = ex.note >= 3 ? 0.42 : ex.note === 2 ? 0.32 : ex.note === 1 ? 0.2 : 0.1;
  const x = ex.doll.ax, r = 54 + ex.note * 10;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, 2); ctx.scale(1, 0.2);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, 0, 0, r); ctx.fill();
  ctx.restore();
}

// ---------- HUD: a barriga do fio ----------
function mrnHudState(M, F) {
  const P = mrnDollOf(M, F);
  if (F.mrnCut) return { k: 'cut', T: 0, P };
  if (!P) return { k: 'hand', T: 0, P };
  if (F.mrnLoose > 0) return { k: 'loose', T: 0, P };
  return { k: 'stage', T: mrnT(M, F, P), P };
}
Object.assign(MRN_DEF.look, {
  attach: mrnAttach,
  hudLabel(M, F, O) {
    if (F.mrnRound === undefined) return null;
    const st = mrnHudState(M, F), T = Math.round(st.T);
    if (st.k === 'cut') return { text: 'FIO CORTADO', color: '#ff6a5a' };
    if (st.k === 'hand') return { text: 'NA MÃO', color: '#d8c8ff' };
    if (st.k === 'loose') return { text: 'FIO SOLTO', color: '#9a93a8' };
    if (O && T >= MRN_T_AGUDO && mrnPinch(F, st.P, O)) return { text: 'PINÇA!', color: '#fff0b0' };
    if (T >= MRN_T_AGUDO) return { text: 'AGUDO ' + T, color: MRN_GOLD };
    if (T >= MRN_T_AFIN) return { text: 'AFINADO ' + T, color: '#d8c8ff' };
    return { text: 'SURDO ' + T, color: '#9a93a8' };
  },
  hudDraw(ctx, M, F, B) {
    if (F.mrnRound === undefined) return;
    const K = B.K, left = B.side === 0, st = mrnHudState(M, F), w = Math.min(B.w * 0.62, 190 * K);
    const x0 = left ? B.x + 8 * K : B.x + B.w - 8 * K - w, y = B.y + B.h + 14 * K, u = st.T / 100;
    const X = v => (left ? x0 + w * v : x0 + w - w * v);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x0 - 6 * K, y - 7 * K, w + 12 * K, 24 * K);
    // funda no Surdo, rasa no Agudo; na mão, uma barriga só de sobra; cortado, as duas pontas caídas
    const depth = (st.k === 'stage' ? lerp(13, 1.5, u) : st.k === 'loose' ? 15 : 9) * K;
    const Y = v => y + Math.sin(Math.PI * v) * depth;
    const curve = (v0, v1) => { const pts = []; for (let i = 0; i <= 16; i++) { const v = lerp(v0, v1, i / 16); pts.push([X(v), Y(v)]); } return pts; };
    const col = st.k === 'cut' ? '255,106,90' : st.k === 'stage' ? MRN_THREAD_RGB : '170,160,190';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const strand = pts => { ctx.strokeStyle = MRN_INK; ctx.lineWidth = 3.4 * K; poly(ctx, pts); ctx.stroke(); ctx.strokeStyle = `rgba(${col},1)`; ctx.lineWidth = 1.6 * K; poly(ctx, pts); ctx.stroke(); };
    if (st.k === 'cut') { strand(curve(0, 0.4).map((p, i) => [p[0], p[1] + i * 0.6 * K])); strand(curve(0.6, 1).map((p, i) => [p[0], p[1] + (16 - i) * 0.6 * K])); }
    else strand(curve(0, 1));
    // as duas pontas (a cruzeta e a argola) e os entalhes em 25 e 60
    for (const v of [0, 1]) { ctx.fillStyle = v ? MRN_GOLD : '#8c5a33'; circle(ctx, X(v), y, 2.6 * K); ctx.fill(); ctx.strokeStyle = MRN_INK; ctx.lineWidth = K; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2 * K;
    for (const v of [MRN_T_AFIN / 100, MRN_T_AGUDO / 100]) { poly(ctx, [[X(v), Y(v) - 4 * K], [X(v), Y(v) + 4 * K]]); ctx.stroke(); }
    if (st.k === 'stage') {
      const bx = X(u), by = Y(u);
      if (u >= MRN_T_AGUDO / 100) mrnGlow(ctx, [bx, by], 10 * K, 0.8);
      ctx.fillStyle = MRN_GOLD; circle(ctx, bx, by, 3.6 * K); ctx.fill(); ctx.strokeStyle = MRN_INK; ctx.lineWidth = 1.2 * K; ctx.stroke();
    }
    // o fio enrolado: uma volta por nível, junto à cruzeta
    for (let k = 0; k < (F.mrnWind || 0) / MRN_WIND_STEP; k++) { ctx.strokeStyle = MRN_GOLD; ctx.lineWidth = K; circle(ctx, X(0), y, (4.5 + k * 2) * K); ctx.stroke(); }
    ctx.restore();
  },
  // atrás do corpo: o foco do boneco, a cauda de trás, a caixa-teatro e as fitas da máscara
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = MRN_DEF.look.mrn, fr = mrnFrame(S);
    if (ex) mrnSpot(ctx, ex);
    ctx.save(); ctx.globalAlpha = vis;
    mrnTail(ctx, view, mrnCloth(view, 'tailB'), s, L, true);
    mrnBox(ctx, S, fr, view, ex, L);
    mrnRibbons(ctx, ex, s, L);
    ctx.restore();
  },
  // o corpo: braço de trás, pernas, cauda da frente, tronco e cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = MRN_DEF.look.mrn, fr = mrnFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    mrnArm(ctx, S.sh, S.eB, S.hB, s, true, L, !(ex && ex.hatOff));
    mrnLeg(ctx, S, S.kB, S.fB, s, true, L);
    mrnLeg(ctx, S, S.kF, S.fF, s, false, L);
    mrnTail(ctx, view, mrnCloth(view, 'tailF'), s, L, false);
    mrnTorso(ctx, S, fr, L);
    mrnHead(ctx, S, ex, L);
    ctx.restore();
  },
  // na frente: o braço da cruzeta, o fio mestre, a argola, os cinco fios curtos, o Lasca e a cruzeta na mão
  drawFront(ctx, S, view, env) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, L = MRN_DEF.look.mrn;
    ctx.save(); ctx.globalAlpha = vis;
    mrnArm(ctx, S.sh, S.eF, S.hF, s, false, L, false);
    if (ex && ex.doll.S) {
      const dv = ex.doll, D = lerpSkel(dv.Sprev, dv.S, env && env.alpha !== undefined ? env.alpha : 1);
      D.R = dv.R;
      mrnThread(ctx, ex, s, (ex.F && ex.F.mrnWind ? ex.F.mrnWind : 0) / MRN_WIND_STEP);
      if (!dv.hide) {
        if (ex.mode !== 'heap' && !ex.onShoulder) mrnDollStrings(ctx, D, dv);
        mrnDrawDoll(ctx, D, dv, ex, L);
        if (ex.note >= 2 && ex.mode === 'stage') mrnGlow(ctx, dv.ring, 22, 0.5);
      }
    }
    mrnDrawCross(ctx, ex ? ex.cross : mrnCross(S), s, L);
    if (ex && ex.glow > 0.3) mrnGlow(ctx, S.hF, 20 + ex.glow * 10, ex.glow * 0.5);
    ctx.restore();
  },
});
