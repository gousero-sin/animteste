// Perseguida: o desenho. Dama da corte que vende perfume nos telhados: vestido ameixa (#582044) justo no busto, de gola
// cruzada (交领) em seda rosa, solto da cintura para baixo em duas abas com a barra recortada em pétalas e a fenda dos
// dois lados; faixa de seda com o fecho de âmbar; o véu rosa (#A94C76) preso aos pulsos, passando pela nuca; braceletes
// de âmbar grossos (as "duas joias" do Fecho de Âmbar); coque alto em dois laços com o grampo de âmbar e a flor de jade;
// a marca de flor (花钿) na testa, o delineado puxado e os lábios cor de vinho; sapatilhas bordadas de bico virado.
// Contorno de tinta #1b0f19 e, por fora, o fio de luz: âmbar no lado 0 e menta no lado 1 (o espelho se lê pelos dois
// contornos). O perfume (#9FF2C8) só aparece na mão quando a pose acende (canal glow) e nunca cobre o corpo.
// Aparelho físico em draw-perseguida-rig.js; perfil de movimento em draw-perseguida-motion.js; HUD em draw-perseguida-extra.js.
'use strict';

const PSG_C = PSG_DEF.look.psg;
const PSG_HALO_RGB = ['255,214,160', '159,242,200'];
const PSG_HALO_INK = 5, PSG_HALO_LIGHT = 9;

function psgDFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function psgDSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha (contorno pronto)
function psgDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = Math.max(0.4, lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k)), nn = psgDSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// ponto no referencial do tronco: k ao longo do tronco (0 quadril, 1 pescoço), n para a frente
const psgDAt = (S, fr, k, n) => [S.hip[0] + fr.ux * fr.T * k + fr.nx * n, S.hip[1] + fr.uy * fr.T * k + fr.ny * n];
// brilho macio do perfume (aditivo)
function psgDGlow(ctx, p, r, a, rgb = '159,242,200') {
  if (!(a > 0.02) || !p || !(r > 0)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.1, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// uma florzinha de cinco pétalas (bordado, flor de jade, marca na testa)
function psgDFlower(ctx, x, y, r, fill, core, rot = 0) {
  for (let i = 0; i < 5; i++) {
    const a = rot + i * TAU / 5;
    ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.32, a, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = core; circle(ctx, x, y, r * 0.3); ctx.fill();
}

// ---------- pernas e sapatilhas ----------
function psgDLeg(ctx, S, knee, foot, toe, s, back) {
  const hip = S.hip, ank = psgMix(knee, foot, 0.94), K = PSG_C;
  const rb = psgDRibbon([hip, psgMix(hip, knee, 0.5), knee, psgMix(knee, ank, 0.45), ank], 13 * s, 5.6 * s, 1.2 * s);
  psgDFill(ctx, rb.outline, back ? K.skinDeep : K.skin, K.ink, 1.7);
  // a luz da canela (a perna lê fina e comprida)
  if (!back) { ctx.strokeStyle = 'rgba(255,236,220,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; poly(ctx, rb.L.slice(2, 4)); ctx.stroke(); }
  // a tornozeleira de âmbar
  const w = psgDSide(knee, ank, 3.6 * s), an = psgMix(knee, ank, 0.9);
  ctx.strokeStyle = back ? K.amberDeep : K.amber; ctx.lineWidth = 1.8 * s; poly(ctx, [[an[0] + w[0], an[1] + w[1]], [an[0] - w[0], an[1] - w[1]]]); ctx.stroke();
  psgDShoe(ctx, ank, toe || [foot[0] + (Math.sign(S.face) || 1) * 14, foot[1]], s, back);
}
// a sapatilha bordada: salto curto, cano baixo e o bico virado para cima
function psgDShoe(ctx, ank, toe, s, back) {
  const K = PSG_C, dx = toe[0] - ank[0], dy = toe[1] - ank[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  // o "para cima" da sapatilha: perpendicular, do lado do tornozelo
  let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }
  const len = Math.max(17, L * 1.05) * s, P = (a, b) => [ank[0] + ux * a + nx * b, ank[1] + uy * a + ny * b];
  const sole = [P(-6 * s, -1), P(-5 * s, 5 * s), P(len * 0.45, 6 * s), P(len * 0.86, 3.5 * s), P(len, 8 * s), P(len * 0.96, -1.5 * s), P(len * 0.4, -3 * s)];
  psgDFill(ctx, sole, back ? K.plumDeep : K.plum, K.ink, 1.6);
  // o bordado de âmbar no peito do pé e o salto
  ctx.strokeStyle = back ? 'rgba(184,116,28,0.8)' : K.amber; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  poly(ctx, [P(len * 0.25, 4 * s), P(len * 0.62, 4.5 * s)]); ctx.stroke();
  psgDFill(ctx, [P(-5 * s, -2), P(-2 * s, -2), P(-1 * s, -5 * s), P(-5 * s, -5 * s)], K.ink, null);
}

// ---------- braços ----------
function psgDArm(ctx, sh, e, h, fist, s, o) {
  const K = PSG_C, back = o.back, skin = back ? K.skinDeep : K.skin;
  const up = psgDRibbon([sh, psgMix(sh, e, 0.5), e], 10.5 * s, 8 * s, 0.6 * s);
  psgDFill(ctx, up.outline, skin, K.ink, 1.6);
  const fa = psgDRibbon([e, psgMix(e, h, 0.5), h], 8 * s, 5.8 * s);
  psgDFill(ctx, fa.outline, skin, K.ink, 1.6);
  // a manga curta e bufante (ameixa com o forro de seda na borda)
  const cap = psgDRibbon([psgMix(sh, e, -0.12), psgMix(sh, e, 0.2), psgMix(sh, e, 0.42)], 15 * s, 13 * s, 2 * s);
  psgDFill(ctx, cap.outline, back ? K.plumDeep : K.plum, K.ink, 1.6);
  ctx.strokeStyle = back ? K.silkDeep : K.silk; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  poly(ctx, [cap.L[2], cap.R[2]]); ctx.stroke();
  // a mão: palma estreita para onde o punho aponta, dedos juntos
  const tip = fist || psgMix(e, h, 1.35), hd = psgDRibbon([h, psgMix(h, tip, 0.55), tip], 6.4 * s, 3 * s, 1.2 * s);
  psgDFill(ctx, hd.outline, skin, K.ink, 1.4);
  // o bracelete de âmbar: um aro grosso com a gota de luz
  const w = psgDSide(e, h, 5.6 * s), c = psgMix(e, h, 0.88);
  ctx.lineCap = 'round';
  ctx.strokeStyle = K.ink; ctx.lineWidth = 6.2 * s; poly(ctx, [[c[0] + w[0], c[1] + w[1]], [c[0] - w[0], c[1] - w[1]]]); ctx.stroke();
  ctx.strokeStyle = back ? K.amberDeep : K.amber; ctx.lineWidth = 4.2 * s; ctx.stroke();
  if (!back) { ctx.fillStyle = K.amberHi; circle(ctx, c[0] + w[0] * 0.4, c[1] + w[1] * 0.4 - 0.6, 1.3 * s); ctx.fill(); }
  // o perfume na mão quando a pose acende
  if (o.glow > 0.05) {
    psgDGlow(ctx, tip, 26 * s, o.glow * (back ? 0.5 : 1));
    ctx.strokeStyle = `rgba(159,242,200,${0.7 * o.glow})`; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const a = o.t * 0.09 + i * 2.4, r = (9 + i * 5) * s;
      ctx.beginPath(); ctx.arc(tip[0], tip[1] - 3, r, a, a + 1.6); ctx.stroke();
    }
  }
}

// ---------- o corpete ----------
function psgDTorsoPts(S, fr) {
  const s = S.R.s;
  const front = [[0, 11.5], [0.28, 8.6], [0.5, 10.6], [0.66, 12.6], [0.84, 9.6], [1, 5]], backS = [[1, -4.5], [0.86, -7.5], [0.6, -9.6], [0.3, -8.6], [0, -11.5]];
  return front.concat(backS).map(([k, n]) => psgDAt(S, fr, k, n * s * fr.fa));
}
function psgDTorso(ctx, S, fr) {
  const K = PSG_C, s = S.R.s, A = (k, n) => psgDAt(S, fr, k, n * s * fr.fa);
  psgDFill(ctx, psgDTorsoPts(S, fr), K.plum, K.ink, 1.8);
  // a sombra das costas e a luz do busto
  psgDFill(ctx, [A(0.05, -10.8), A(0.3, -8), A(0.6, -9), A(0.86, -7), A(0.84, -3.5), A(0.55, -4.5), A(0.25, -4)], K.plumDeep, null);
  ctx.strokeStyle = 'rgba(214,120,170,0.5)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; poly(ctx, [A(0.5, 9.6), A(0.64, 11.4), A(0.78, 9.8)]); ctx.stroke();
  // a gola cruzada (交领): a faixa de seda que desce da nuca e cruza o peito
  const col = [A(1, -3.5), A(0.95, 2), A(0.8, 7.5), A(0.6, 10.4)], cl = psgDRibbon(col, 5.6 * s, 4.2 * s);
  psgDFill(ctx, cl.outline, K.silk, K.ink, 1.3);
  ctx.strokeStyle = K.silkHi; ctx.lineWidth = 1; poly(ctx, cl.L); ctx.stroke();
  // o bordado: uma flor de âmbar sobre o coração e um ramo
  const fl = A(0.62, 3.2);
  psgDFlower(ctx, fl[0], fl[1], 3.4 * s, 'rgba(217,164,65,0.85)', K.amberHi, 0.3);
  ctx.strokeStyle = 'rgba(217,164,65,0.6)'; ctx.lineWidth = 1; poly(ctx, [A(0.58, 1), A(0.46, -2), A(0.38, -1)]); ctx.stroke();
}
// a faixa da cintura com o fecho de âmbar (vai por cima da barra do corpete e do começo das abas)
function psgDSash(ctx, S, fr) {
  const K = PSG_C, s = S.R.s, A = (k, n) => psgDAt(S, fr, k, n * s * fr.fa);
  psgDFill(ctx, [A(0.08, -12), A(0.26, -9.4), A(0.27, 9.4), A(0.08, 12.2)], K.silkDeep, K.ink, 1.5);
  ctx.strokeStyle = K.silk; ctx.lineWidth = 1.2; poly(ctx, [A(0.2, -9.8), A(0.2, 10.2)]); ctx.stroke();
  // o fecho: o âmbar oval com o aro de ouro e a gota de luz
  const c = A(0.17, 10.6);
  ctx.fillStyle = K.ink; ctx.beginPath(); ctx.ellipse(c[0], c[1], 5.6 * s, 4.6 * s, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = K.amber; ctx.beginPath(); ctx.ellipse(c[0], c[1], 4.2 * s, 3.3 * s, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = K.gold; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = K.amberHi; circle(ctx, c[0] - 1.2, c[1] - 1.2, 1.2 * s); ctx.fill();
  // as duas pontas soltas da faixa, nas costas
  const b0 = A(0.16, -11.5);
  ctx.strokeStyle = K.ink; ctx.lineWidth = 4.2 * s; ctx.lineCap = 'round';
  const tl = [b0, [b0[0] - fr.nx * 5 - fr.ux * 9, b0[1] - fr.ny * 5 - fr.uy * 9 + 6], [b0[0] - fr.nx * 7 - fr.ux * 20, b0[1] - fr.ny * 7 - fr.uy * 20 + 10]];
  poly(ctx, tl); ctx.stroke(); ctx.strokeStyle = K.silkDeep; ctx.lineWidth = 2.6 * s; ctx.stroke();
}

// ---------- cabeça ----------
function psgDHead(ctx, S, fr, view) {
  const K = PSG_C, s = S.R.s, hc = S.head, nk = S.neck, f = fr.f, back = psgBackView(S);
  let ux = hc[0] - nk[0], uy = hc[1] - nk[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, hr = S.R.hr * 0.98 * s, H = (a, b) => [hc[0] + ux * a * hr + nx * b * hr, hc[1] + uy * a * hr + ny * b * hr];
  // o pescoço fino
  ctx.lineCap = 'round'; ctx.strokeStyle = K.ink; ctx.lineWidth = 9.5 * s; poly(ctx, [psgMix(nk, S.hip, 0.04), psgMix(nk, hc, 0.6)]); ctx.stroke();
  ctx.strokeStyle = K.skinDeep; ctx.lineWidth = 6.8 * s; ctx.stroke();
  // o coque alto: dois laços de cabelo (atrás da cabeça) com o grampo de âmbar
  for (const [a, b, r] of [[1.15, -0.55, 0.52], [1.32, 0.05, 0.46]]) {
    const p = H(a, b);
    ctx.fillStyle = K.hair; circle(ctx, p[0], p[1], r * hr); ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = K.hairHi; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p[0], p[1], r * hr * 0.62, -2.6, -1.2); ctx.stroke();
  }
  const pin0 = H(1.05, -1.05), pin1 = H(1.5, 0.6);
  ctx.strokeStyle = K.ink; ctx.lineWidth = 3.4; poly(ctx, [pin0, pin1]); ctx.stroke();
  ctx.strokeStyle = K.gold; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = K.amber; circle(ctx, pin1[0], pin1[1], 2.6 * s); ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1; ctx.stroke();
  // o pingente do grampo balança com o tempo
  const sw = Math.sin((view.extra ? view.extra.t : 0) * 0.08) * 0.25, dr = [pin0[0] + Math.sin(sw) * 9, pin0[1] + Math.cos(sw) * 9];
  ctx.strokeStyle = 'rgba(217,164,65,0.9)'; ctx.lineWidth = 0.9; poly(ctx, [pin0, dr]); ctx.stroke();
  ctx.fillStyle = K.amber; circle(ctx, dr[0], dr[1], 1.8 * s); ctx.fill();
  // a flor de jade no coque
  const jf = H(1.02, 0.42);
  psgDFlower(ctx, jf[0], jf[1], 4.2 * s, K.scent, K.amberHi, 0.4);
  // a cabeça
  ctx.fillStyle = K.skin; circle(ctx, hc[0], hc[1], hr); ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.8; ctx.stroke();
  if (back) {
    // de costas: o cabelo cobre a cabeça inteira, com a risca e o grampo
    ctx.fillStyle = K.hair; circle(ctx, hc[0], hc[1], hr * 1.02); ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = K.hairHi; ctx.lineWidth = 1.2; poly(ctx, [H(0.95, 0), H(0.1, 0.05), H(-0.7, -0.1)]); ctx.stroke();
    return;
  }
  // o cabelo: a massa de trás e do alto, a franja penteada para o lado e a mecha que desce na frente da orelha
  poly(ctx, [H(0.2, -1.04), H(0.85, -0.72), H(1.06, 0), H(0.86, 0.66), H(0.5, 0.95), H(0.42, 0.5), H(0.55, 0.05), H(0.3, -0.25), H(-0.55, -0.32), H(-0.85, -0.7), H(-0.35, -1.05)]);
  ctx.closePath(); ctx.fillStyle = K.hair; ctx.fill(); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = K.hairHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; poly(ctx, [H(0.9, -0.45), H(0.7, 0.3), H(0.58, 0.72)]); ctx.stroke();
  // a orelha com o brinco de âmbar em gota
  const ear = H(-0.05, -0.3), drop = H(-0.62, -0.32);
  ctx.fillStyle = K.skinDeep; ctx.beginPath(); ctx.ellipse(ear[0], ear[1], 2.6 * s, 3.6 * s, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.9)'; ctx.lineWidth = 0.9; poly(ctx, [ear, drop]); ctx.stroke();
  ctx.fillStyle = K.ink; circle(ctx, drop[0], drop[1], 3.2 * s); ctx.fill(); ctx.fillStyle = K.amber; circle(ctx, drop[0], drop[1], 2.3 * s); ctx.fill();
  // o rosto: o olho amendoado com o delineado puxado para a têmpora, a sobrancelha fina, os lábios e a marca de flor
  const eye = H(0.12, 0.55), eyeT = H(0.2, 0.3), eyeF = H(0.08, 0.78);
  ctx.strokeStyle = K.ink; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(eyeF[0], eyeF[1]); ctx.quadraticCurveTo(eye[0] + ux * 2.6, eye[1] + uy * 2.6, eyeT[0], eyeT[1]); ctx.lineTo(H(0.32, 0.18)[0], H(0.32, 0.18)[1]); ctx.stroke();
  ctx.fillStyle = K.ink; circle(ctx, eye[0] - ux * 1.2, eye[1] - uy * 1.2, 1.5 * s); ctx.fill();
  ctx.strokeStyle = 'rgba(27,15,25,0.8)'; ctx.lineWidth = 1.1; poly(ctx, [H(0.42, 0.3), H(0.48, 0.55), H(0.44, 0.78)]); ctx.stroke();
  const mk = H(0.62, 0.72);
  psgDFlower(ctx, mk[0], mk[1], 2.4 * s, '#c4365e', K.amberHi, 0);
  ctx.fillStyle = K.lip; ctx.beginPath(); ctx.ellipse(H(-0.5, 0.84)[0], H(-0.5, 0.84)[1], 2.4 * s, 1.6 * s, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(220,110,130,0.28)'; circle(ctx, H(-0.18, 0.58)[0], H(-0.18, 0.58)[1], 3.6 * s); ctx.fill();
}

// ---------- o vestido (as abas do aparelho em draw-perseguida-rig.js) ----------
function psgDSkirt(ctx, view, flap) {
  if (!flap || !flap.ready) return;
  const K = PSG_C, sx = view.shakeX || 0, back = flap.side < 0, A = [0, 0], B = [0, 0];
  const at = (c, r, o) => { flap.at(c, r, o); o[0] += sx; return o; };
  const L = [], Rr = [];
  for (let r = 0; r < PSG_SK_ROWS; r++) { L.push(at(0, r, [0, 0])); Rr.push(at(PSG_SK_COLS - 1, r, [0, 0])); }
  // a barra recortada em pétalas: um arco por vão da última fileira, descendo um pouco além dela
  const hem = [];
  for (let c = 0; c < PSG_SK_COLS; c++) hem.push(at(c, PSG_SK_ROWS - 1, [0, 0]));
  const down = c => { at(c, PSG_SK_ROWS - 2, A); at(c, PSG_SK_ROWS - 1, B); return [B[0] - A[0], B[1] - A[1]]; };
  const pts = L.slice();
  for (let c = 0; c < PSG_SK_COLS - 1; c++) {
    const a = hem[c], b = hem[c + 1], da = down(c), db = down(c + 1);
    const m = psgMix(a, b, 0.5), dm = [(da[0] + db[0]) * 0.5, (da[1] + db[1]) * 0.5];
    pts.push([a[0] + da[0] * 0.35, a[1] + da[1] * 0.35]);
    pts.push([m[0] + dm[0] * 0.62, m[1] + dm[1] * 0.62]);
  }
  const last = hem[PSG_SK_COLS - 1], dl = down(PSG_SK_COLS - 1);
  pts.push([last[0] + dl[0] * 0.35, last[1] + dl[1] * 0.35]);
  for (let r = PSG_SK_ROWS - 1; r >= 0; r--) pts.push(Rr[r]);
  ctx.save(); ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.closePath();
  ctx.fillStyle = back ? K.plumDeep : K.plum; ctx.fill();
  // as pregas: uma linha escura por coluna interna e a luz da seda na dobra da frente
  ctx.strokeStyle = back ? 'rgba(20,6,16,0.55)' : 'rgba(40,10,30,0.6)'; ctx.lineWidth = 1.2;
  for (let c = 1; c < PSG_SK_COLS - 1; c++) { const col = []; for (let r = 1; r < PSG_SK_ROWS; r++) col.push(at(c, r, [0, 0])); poly(ctx, col); ctx.stroke(); }
  if (!back) { ctx.strokeStyle = 'rgba(214,120,170,0.45)'; ctx.lineWidth = 1.6; poly(ctx, Rr.slice(1)); ctx.stroke(); }
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.8; poly(ctx, pts); ctx.closePath(); ctx.stroke();
  // o forro de seda aparece na barra e o bordado de âmbar acompanha o recorte
  ctx.strokeStyle = back ? K.silkDeep : K.silk; ctx.lineWidth = 2.4; poly(ctx, pts.slice(PSG_SK_ROWS, PSG_SK_ROWS + (PSG_SK_COLS - 1) * 2 + 1)); ctx.stroke();
  if (!back) {
    ctx.strokeStyle = 'rgba(217,164,65,0.7)'; ctx.lineWidth = 1;
    const emb = []; for (let c = 0; c < PSG_SK_COLS; c++) { at(c, PSG_SK_ROWS - 2, A); at(c, PSG_SK_ROWS - 1, B); emb.push(psgMix(A, B, 0.55)); }
    poly(ctx, emb); ctx.stroke();
  }
  ctx.restore();
}

// ---------- o véu e as contas ----------
function psgDVeil(ctx, view, a, b, w0, w1, front) {
  const ex = view.extra, V = ex.veil, sx = view.shakeX || 0;
  if (!V.ready) return;
  const raw = [], st = b >= a ? 1 : -1;
  for (let i = a; i !== b + st; i += st) raw.push([V.x[i] + sx, V.y[i]]);
  const pts = catmullPts(raw, 2), rb = psgDRibbon(pts, w0, w1);
  const K = PSG_C;
  ctx.save(); ctx.globalAlpha *= front ? 0.94 : 0.85;
  psgDFill(ctx, rb.outline, front ? K.silk : K.silkDeep, K.ink, 1.3);
  ctx.strokeStyle = front ? 'rgba(240,170,200,0.7)' : 'rgba(200,110,150,0.45)'; ctx.lineWidth = 1; poly(ctx, rb.L); ctx.stroke();
  ctx.restore();
}
// as pontas do véu: franzidas no nó do pulso, abrindo até a barra
function psgDVeilTail(ctx, view, from, to, front) {
  psgDVeil(ctx, view, from, to, 4.5, front ? 10 : 9, front);
}
function psgDBeads(ctx, view, which) {
  const ex = view.extra, K = PSG_C, sx = view.shakeX || 0, s = 1;
  for (const i of which) {
    const B = ex.beads[i];
    if (!B.ready) continue;
    ctx.strokeStyle = 'rgba(217,164,65,0.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(B.x[0] + sx, B.y[0]);
    for (let j = 1; j < PSG_BEAD_N; j++) ctx.lineTo(B.x[j] + sx, B.y[j]);
    ctx.stroke();
    for (let j = 1; j < PSG_BEAD_N; j++) {
      const r = (j === PSG_BEAD_N - 1 ? 3.4 : 2.6) * s, col = j === PSG_BEAD_N - 1 ? K.scent : K.amber;
      ctx.fillStyle = K.ink; circle(ctx, B.x[j] + sx, B.y[j], r + 0.9); ctx.fill();
      ctx.fillStyle = col; circle(ctx, B.x[j] + sx, B.y[j], r); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,0.8)'; circle(ctx, B.x[j] + sx - r * 0.35, B.y[j] - r * 0.35, r * 0.32); ctx.fill();
    }
  }
}

// ---------- o contorno de fora (tinta e fio de luz): a silhueta lê a 30% em palco claro e escuro ----------
function psgDHaloPass(ctx, S, view, fr, w, style) {
  const ex = view.extra, s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) { bone([S.hip, k], 13 * s); bone([k, f], 8 * s); }
  bone([S.sh, S.eB, S.hB], 9 * s); bone([S.sh, S.eF, S.hF], 9 * s);
  ctx.lineWidth = w; poly(ctx, psgDTorsoPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = w; circle(ctx, S.head[0], S.head[1], S.R.hr * 0.95 * s); ctx.fill(); ctx.stroke();
  for (const sk of ex.skirt) {
    if (!sk.ready) continue;
    const pts = [];
    for (let r = 0; r < PSG_SK_ROWS; r++) pts.push(sk.at(0, r, [0, 0]));
    for (let r = PSG_SK_ROWS - 1; r >= 0; r--) pts.push(sk.at(PSG_SK_COLS - 1, r, [0, 0]));
    const sx = view.shakeX || 0;
    for (const p of pts) p[0] += sx;
    ctx.lineWidth = w; poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function psgDHalo(ctx, S, view, vis) {
  if (!view.extra || vis < 0.05) return;
  const fr = psgFrame(S), rgb = PSG_HALO_RGB[view.slot === 1 ? 1 : 0];
  ctx.save(); ctx.globalAlpha *= vis;
  psgDHaloPass(ctx, S, view, fr, PSG_HALO_LIGHT, `rgba(${rgb},0.22)`);
  psgDHaloPass(ctx, S, view, fr, PSG_HALO_INK, PSG_C.ink);
  ctx.restore();
}

Object.assign(PSG_DEF.look, {
  attach: psgLookAttach,
  // atrás do corpo: o contorno, o vão do véu que vai para o pulso de trás, a ponta de trás e o pingente das costas
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    psgDHalo(ctx, S, view, vis);
    ctx.save(); ctx.globalAlpha = vis;
    psgDVeil(ctx, view, PSG_VI_N, PSG_VI_B, 13, 6.5, false);
    psgDVeilTail(ctx, view, PSG_VI_B, PSG_VEIL_N - 1, false);
    ctx.restore();
  },
  // o corpo: o braço de trás, as pernas, a aba de trás, o corpete e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    const s = S.R.s, fr = psgFrame(S), glow = ex.glow;
    ctx.save(); ctx.globalAlpha = vis;
    psgDArm(ctx, S.sh, S.eB, S.hB, S.fistB, s, { back: true, glow, t: ex.t });
    psgDLeg(ctx, S, S.kB, S.fB, S.toeB, s, true);
    psgDLeg(ctx, S, S.kF, S.fF, S.toeF, s, false);
    psgDBeads(ctx, view, [2]);
    psgDSkirt(ctx, view, ex.skirt[1]);
    psgDTorso(ctx, S, fr);
    psgDHead(ctx, S, fr, view);
    ctx.restore();
  },
  // na frente: a aba da frente, as pernas que saem pela fenda, a faixa, os pingentes, o braço da frente e o véu da frente
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra;
    if (!ex || !ex.F) return;
    const s = S.R.s, fr = psgFrame(S);
    ctx.save(); ctx.globalAlpha = vis;
    psgDSkirt(ctx, view, ex.skirt[0]);
    if (ex.slitB) psgDLeg(ctx, S, S.kB, S.fB, S.toeB, s, true);
    if (ex.slitF) psgDLeg(ctx, S, S.kF, S.fF, S.toeF, s, false);
    psgDSash(ctx, S, fr);
    psgDBeads(ctx, view, [0, 1]);
    psgDArm(ctx, S.sh, S.eF, S.hF, S.fistF, s, { back: false, glow: ex.glow, t: ex.t });
    psgDVeil(ctx, view, PSG_VI_F, PSG_VI_N, 7, 13, true);
    psgDVeilTail(ctx, view, PSG_VI_F, 0, true);
    ctx.restore();
  },
});
