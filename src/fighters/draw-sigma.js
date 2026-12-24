// Sigma, a Própria Singularidade: desenho do corpo, Giroscópio de Einstein, Sobretudo de Horizonte, Elmo-Coroa com
// Fenda de Singularidade, Ponto Zero no peito, manoplas orbitais, 5 gestos de mão e a visualização em mundo das
// Micro-Singularidades físicas (MoveGo), do Domo de Dilatação Temporal e dos anéis temporais em projéteis dilatados.
// Contorno de tinta #090614 + fio de luz prateado-ciano garantem leitura nítida a 30% na Lava, na Neve e no Abismo.
// Aparelho físico em draw-sigma-rig.js; movimento em draw-sigma-motion.js; HUD em draw-sigma-extra.js.
'use strict';

const SGM_C = SGM_DEF.look.sgm;
const SGM_HALO_INK = 6.6, SGM_HALO_LIGHT = 11.4;
const SGM_RIM_STYLE = 'rgba(180,236,255,0.54)';

function sgmDFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function sgmDSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}
function sgmDRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = sgmDSide(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
// halo aditivo suave (ponto zero, fenda, singularidades, buraco branco)
function sgmDGlow(ctx, p, r, a, rgb = SGM_CYAN_RGB) {
  if (a < 0.02 || !p || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.08, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.6 * a})`); g.addColorStop(0.55, `rgba(${rgb},${0.22 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
function sgmDThread(ctx, pts, a = 0.65, w = 1.35, rgb = SGM_PLAT_RGB) {
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// losango geométrico preenchido e contornado (prismas, fivela, joelheiras, satélites)
function sgmDDiamond(ctx, x, y, rx, ry, rot, fill, edge, lw = 1.5) {
  const c = Math.cos(rot), sn = Math.sin(rot);
  const pt = (lx, ly) => [x + lx * c - ly * sn, y + lx * sn + ly * c];
  sgmDFill(ctx, [pt(0, -ry), pt(rx, 0), pt(0, ry), pt(-rx, 0)], fill, edge, lw);
}

// ---------- Giroscópio de Einstein (atrás dos ombros) ----------
// Dois anéis elípticos inclinados e contra-rotativos de platina e ciano, com marcas de grau, arco de lente violeta,
// 2 satélites luminosos e 4 prismas flutuantes. Reage à velocidade, ao Buraco Branco e à Dilatação Temporal.
function sgmDGyroCenter(S, fr) {
  const s = S.R.s;
  return [S.hip[0] + fr.ux * fr.T * 0.94 - fr.nx * 5 * s, S.hip[1] + fr.uy * fr.T * 0.94 - fr.ny * 5 * s];
}
function sgmDGyroRing(ctx, c, rx, ry, rot, phase, color, coreColor, ticks, s, wb) {
  ctx.save();
  ctx.translate(c[0], c[1]); ctx.rotate(rot);
  // contorno de tinta por baixo para leitura no fundo claro (neve, necrópole)
  ctx.strokeStyle = SGM_INK; ctx.lineWidth = (5.2 + wb * 1.6) * s;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  // aro metálico-luminoso
  ctx.strokeStyle = color; ctx.lineWidth = (2.6 + wb * 1.1) * s;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  // fio interno branco-platina
  ctx.strokeStyle = coreColor; ctx.lineWidth = 1.05 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, phase, phase + Math.PI * 1.15); ctx.stroke();
  // marcas de grau relativísticas ao redor do anel
  if (ticks) {
    ctx.strokeStyle = coreColor; ctx.lineWidth = 1.2 * s;
    for (let i = 0; i < ticks; i++) {
      const a = phase + i * TAU / ticks, ca = Math.cos(a), sa = Math.sin(a);
      const r0 = 0.84, r1 = 1.14;
      ctx.beginPath(); ctx.moveTo(ca * rx * r0, sa * ry * r0); ctx.lineTo(ca * rx * r1, sa * ry * r1); ctx.stroke();
    }
  }
  ctx.restore();
}
function sgmDGyroBack(ctx, S, fr, ex, vis) {
  if (vis < 0.05) return;
  const s = S.R.s, c = sgmDGyroCenter(S, fr), wb = ex.wbFlash, en = ex.energy;
  const expand = 1 + wb * 0.28 + ex.pulse * 0.08;
  const rOut = 47 * s * expand, rIn = 33 * s * expand;
  const rot1 = ex.tilt * 0.9 - 0.34 * fr.f + Math.sin(ex.t * 0.025) * 0.08;
  const rot2 = ex.tilt * 0.6 + 0.58 * fr.f + Math.cos(ex.t * 0.022) * 0.08;
  ctx.save(); ctx.globalAlpha *= vis;
  // halo suave atrás dos anéis
  sgmDGlow(ctx, c, rOut * 1.25, 0.36 * en + wb * 0.45, wb > 0.25 ? SGM_GOLD_RGB : SGM_VIOLET_RGB);
  // anel externo (platina + ciano, mais largo)
  const col1 = wb > 0.3 ? SGM_C.gold : SGM_C.plat;
  const col2 = ex.dilK > 0.2 ? SGM_C.gold : SGM_C.cyan;
  sgmDGyroRing(ctx, c, rOut, rOut * 0.48, rot1, ex.gyroA, col1, SGM_C.white, 8, s, wb);
  // anel interno inclinado em cruz (ciano-violeta)
  sgmDGyroRing(ctx, c, rIn, rIn * 0.62, rot2, ex.gyroB, col2, SGM_C.platHi, 6, s, wb);
  // 4 prismas satélites de obsidiana-platina em órbita ao redor do giroscópio
  for (let i = 0; i < 4; i++) {
    const a = ex.gyroA * 0.85 + i * Math.PI / 2;
    const lx = Math.cos(a) * (rOut + 9 * s), ly = Math.sin(a) * (rOut * 0.54 + 6 * s);
    const cr = Math.cos(rot1), sr = Math.sin(rot1);
    const px = c[0] + lx * cr - ly * sr, py = c[1] + lx * sr + ly * cr;
    sgmDDiamond(ctx, px, py, 3.8 * s, 7.2 * s, rot1 + a * 0.4, i % 2 ? SGM_C.obs : SGM_C.slate, SGM_C.platHi, 1.4);
    ctx.fillStyle = wb > 0.3 ? SGM_C.gold : SGM_C.cyan;
    circle(ctx, px, py, 1.6 * s); ctx.fill();
  }
  ctx.restore();
}

// ---------- contorno de silhueta (leitura a 30% em fundo claro e escuro) ----------
function sgmDTorsoPts(S, fr) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  return [
    at(T * 1.06, -tw * 0.72), at(T * 0.96, -tw * 1.02), at(T * 0.64, -tw * 0.78), at(T * 0.22, -tw * 0.58),
    at(-10 * s, -tw * 0.68), at(-12 * s, tw * 0.62), at(T * 0.22, tw * 0.56), at(T * 0.64, tw * 0.74),
    at(T * 0.96, tw * 0.98), at(T * 1.06, tw * 0.62),
  ];
}
function sgmDHaloPass(ctx, S, view, fr, w, style) {
  const ex = view.extra, s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) {
    bone([S.hip, k], 21 * s); bone([k, [f[0], Math.min(f[1], -1) - 5 * s]], 15 * s);
  }
  ctx.lineWidth = w; poly(ctx, sgmDTorsoPts(S, fr)); ctx.closePath(); ctx.fill(); ctx.stroke();
  // braços (também quando desacoplados na fratura de fase 5.0)
  const pc = view.sgmV && view.sgmV.pc;
  const pB = pc && pc[1], pF = pc && pc[0], pH = pc && pc[2];
  bone([pB ? pB.st : S.sh, pB ? pB.e : S.eB], 13 * s); bone([pB ? pB.e : S.eB, pB ? pB.h : S.hB], 11 * s);
  bone([pF ? pF.st : S.sh, pF ? pF.e : S.eF], 13 * s); bone([pF ? pF.e : S.eF, pF ? pF.h : S.hF], 11 * s);
  // cabeça + prisma da coroa
  const hc = pH ? pH.head : S.head, nk = pH ? pH.st : S.neck;
  let ux = hc[0] - nk[0], uy = hc[1] - nk[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  ctx.lineWidth = w;
  ctx.beginPath(); ctx.ellipse(hc[0], hc[1], 21 * s, 19.5 * s, Math.atan2(uy, ux), 0, TAU); ctx.fill(); ctx.stroke();
  const pr = [hc[0] + ux * 31 * s, hc[1] + uy * 31 * s];
  sgmDDiamond(ctx, pr[0], pr[1], 6.5 * s, 10.5 * s, Math.atan2(uy, ux) + Math.PI / 2, style, style, w * 0.65);
  // abas do sobretudo
  const sx = view.shakeX || 0;
  for (const fl of ex.mantle) {
    if (!fl.ready) continue;
    const pts = [];
    for (let r = 0; r < SGM_FL_ROWS; r++) pts.push([fl.x[fl.idx(0, r)] + sx, fl.y[fl.idx(0, r)]]);
    for (let r = SGM_FL_ROWS - 1; r >= 0; r--) pts.push([fl.x[fl.idx(SGM_FL_COLS - 1, r)] + sx, fl.y[fl.idx(SGM_FL_COLS - 1, r)]]);
    ctx.lineWidth = w; poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
function sgmDHalo(ctx, S, view, vis) {
  if (!view.extra || vis < 0.05) return;
  const fr = sgmDFrame(S);
  ctx.save(); ctx.globalAlpha *= vis;
  sgmDHaloPass(ctx, S, view, fr, SGM_HALO_LIGHT, SGM_RIM_STYLE);
  sgmDHaloPass(ctx, S, view, fr, SGM_HALO_INK, SGM_INK);
  ctx.restore();
}

// ---------- Sobretudo de Horizonte (abas físicas) ----------
function sgmDMantle(ctx, view, flap, ex, vis) {
  if (!flap || !flap.ready || vis < 0.05) return;
  const sx = view.shakeX || 0, back = flap.side < 0;
  const at = (c, r) => [flap.x[flap.idx(c, r)] + sx, flap.y[flap.idx(c, r)]];
  // contorno externo da aba com ponta assimétrica em bico cósmico
  const p0 = at(0, 0), p1 = at(1, 0), p2 = at(2, 0);
  const b0 = at(0, SGM_FL_ROWS - 1), b1 = at(1, SGM_FL_ROWS - 1), b2 = at(2, SGM_FL_ROWS - 1);
  const b1Prev = at(1, SGM_FL_ROWS - 2);
  const tip = sgmDMix(b1Prev, b1, back ? 1.38 : 1.24);
  const leftEdge = [], rightEdge = [];
  for (let r = 0; r < SGM_FL_ROWS; r++) { leftEdge.push(at(0, r)); rightEdge.push(at(SGM_FL_COLS - 1, r)); }
  const shape = leftEdge.concat([tip], rightEdge.slice().reverse());
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  sgmDFill(ctx, shape, back ? SGM_C.coatDeep : SGM_C.coat, null);
  // forro estrelado e linhas de meridiano cortadas dentro da aba
  ctx.save(); poly(ctx, shape); ctx.closePath(); ctx.clip();
  // faixa central de forro violeta-ciano relativístico
  const midL = at(0, 1), midR = at(2, 1), lowL = at(0, 2), lowR = at(2, 2);
  sgmDFill(ctx, [p1, sgmDMix(midL, midR, 0.72), sgmDMix(lowL, lowR, 0.8), tip, sgmDMix(lowL, lowR, 0.25), sgmDMix(midL, midR, 0.3)],
    back ? 'rgba(75,45,143,0.45)' : 'rgba(47,40,92,0.85)', null);
  // meridianos prateados-ciano seguindo a coluna do meio
  ctx.strokeStyle = back ? `rgba(${SGM_VIOLET_RGB},0.55)` : `rgba(${SGM_CYAN_RGB},0.65)`;
  ctx.lineWidth = 1.4;
  poly(ctx, [p1, at(1, 1), at(1, 2), b1, tip]); ctx.stroke();
  // estrelas/pontos de coordenada no forro
  for (let r = 1; r < SGM_FL_ROWS; r++) {
    const q = sgmDMix(at(0, r), at(2, r), r % 2 ? 0.34 : 0.66);
    ctx.fillStyle = r === SGM_FL_ROWS - 1 ? SGM_C.cyan : SGM_C.platHi;
    circle(ctx, q[0], q[1], r === SGM_FL_ROWS - 1 ? 1.8 : 1.2); ctx.fill();
  }
  // borda inferior geométrica de platina
  ctx.strokeStyle = back ? 'rgba(207,220,242,0.55)' : SGM_C.plat;
  ctx.lineWidth = back ? 2.2 : 3.0;
  poly(ctx, [b0, tip, b2]); ctx.stroke();
  ctx.restore();
  // contorno de tinta + fio de luz na borda externa
  sgmDFill(ctx, shape, null, SGM_INK, 2.0);
  if (!back) sgmDThread(ctx, [p2, at(2, 1), at(2, 2), b2], 0.65, 1.3, SGM_CYAN_RGB);
  // losango brilhante na ponta da aba
  sgmDDiamond(ctx, tip[0], tip[1], 3.0, 4.8, Math.atan2(tip[1] - b1Prev[1], tip[0] - b1Prev[0]) + Math.PI / 2,
    ex.wbFlash > 0.25 ? SGM_C.gold : SGM_C.cyan, SGM_INK, 1.2);
  ctx.restore();
}

// ---------- Fitas de Fótons atrás da gola ----------
function sgmDRibbonOne(ctx, R, w0, w1, s, col, edge, vis) {
  if (!R || !R.ready || vis < 0.05) return;
  const pts = catmullPts(R.pts.map(p => [p[0], p[1]]), 2), rb = sgmDRibbon(pts, w0 * s, w1 * s, 1.2 * s);
  ctx.save(); ctx.globalAlpha *= vis;
  sgmDFill(ctx, rb.outline, col, SGM_INK, 1.5);
  sgmDThread(ctx, pts, 0.85, 1.2 * s, edge);
  ctx.restore();
}

// ---------- Pernas e Botas Cósmicas ----------
function sgmDLeg(ctx, S, knee, foot, s, back, ex) {
  const hip = S.hip, f = Math.sign(S.face) || 1;
  const cuff = sgmDMix(knee, foot, 0.14), th = sgmDMix(hip, knee, 0.5);
  const rb = sgmDRibbon([hip, th, knee, cuff], 20 * s, 14 * s, 3 * s);
  sgmDFill(ctx, rb.outline, back ? SGM_C.coatDeep : SGM_C.obs, SGM_INK, 2.0);
  // faixa de meridiano ciano na lateral externa da perna
  if (!back) sgmDThread(ctx, [sgmDMix(hip, rb.L[0], 0.5), sgmDMix(th, rb.L[1], 0.55), sgmDMix(knee, rb.L[2], 0.5)], 0.55, 1.6 * s, SGM_CYAN_RGB);
  // greva/caneleira angular de obsidiana com friso de platina
  const ank = sgmDMix(knee, foot, 0.9), g0 = sgmDMix(knee, foot, 0.14);
  const sh = sgmDSide(g0, ank, 7.2 * s), sh2 = sgmDSide(g0, ank, 5.2 * s);
  const greave = [[g0[0] + sh[0], g0[1] + sh[1]], [ank[0] + sh2[0], ank[1] + sh2[1]], [ank[0] - sh2[0], ank[1] - sh2[1]], [g0[0] - sh[0], g0[1] - sh[1]]];
  sgmDFill(ctx, greave, back ? SGM_C.coatDeep : SGM_C.coat, SGM_INK, 1.8);
  // anel de platina no tornozelo e linha ciano na caneleira
  const mG = sgmDMix(g0, ank, 0.55), wG = sgmDSide(g0, ank, 6.4 * s);
  ctx.strokeStyle = back ? 'rgba(207,220,242,0.5)' : SGM_C.plat; ctx.lineWidth = 2.0 * s;
  poly(ctx, [[mG[0] + wG[0], mG[1] + wG[1]], [mG[0] - wG[0], mG[1] - wG[1]]]); ctx.stroke();
  if (!back) sgmDThread(ctx, [g0, ank], 0.65, 1.2 * s, SGM_CYAN_RGB);
  // joelheira em losango de platina com núcleo ciano
  const kAng = Math.atan2(knee[1] - hip[1], knee[0] - hip[0]);
  sgmDDiamond(ctx, knee[0], knee[1], 5.6 * s, 7.2 * s, kAng, back ? SGM_C.slate : SGM_C.plat, SGM_INK, 1.5);
  ctx.fillStyle = back ? SGM_C.violet : SGM_C.cyan; circle(ctx, knee[0], knee[1], 2.2 * s); ctx.fill();
  // bota angular de soberano com sola luminosa de horizonte
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  sgmDFill(ctx, [[-8, -14], [-10, -2], [-5, 1], [19, 1], [25, -4], [18, -8], [7, -13]], back ? SGM_C.coatDeep : SGM_C.obs, SGM_INK, 1.8);
  // friso de platina no peito do pé e fio ciano na sola
  ctx.strokeStyle = back ? 'rgba(207,220,242,0.45)' : SGM_C.plat; ctx.lineWidth = 1.5; poly(ctx, [[-6, -10], [8, -10], [18, -6]]); ctx.stroke();
  ctx.strokeStyle = ex.wbFlash > 0.25 ? SGM_C.gold : SGM_C.cyan; ctx.lineWidth = 1.8; poly(ctx, [[-4, 0], [19, 0]]); ctx.stroke();
  ctx.restore();
}

// ---------- Tronco, Gola Imperial, Ombreiras e o PONTO ZERO ----------
function sgmDTorso(ctx, S, fr, ex, F) {
  const s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  const body = sgmDTorsoPts(S, fr);
  sgmDFill(ctx, body, SGM_C.coat, null);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  // placas torácicas em V de obsidiana e ardósia cósmica
  sgmDFill(ctx, [at(T * 1.02, -tw * 0.9), at(T * 1.02, tw * 0.9), at(T * 0.45, tw * 0.5), at(T * 0.35, 0), at(T * 0.45, -tw * 0.5)], SGM_C.obs, SGM_INK, 1.4);
  // lapela assimétrica em platina-ardósia cruzando o peito
  sgmDFill(ctx, [at(T * 0.98, tw * 0.8), at(T * 0.92, tw * 0.32), at(T * 0.14, -tw * 0.45), at(T * 0.14, -tw * 0.72), at(T * 0.65, tw * 0.2)], SGM_C.slate, SGM_INK, 1.3);
  // fraturas luminosas de meridiano que irradiam do Ponto Zero
  const cz = at(T * 0.66, tw * 0.12);
  ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},${0.55 + 0.4 * ex.energy})`; ctx.lineWidth = 1.6 * s;
  for (const dst of [at(T * 0.98, tw * 0.7), at(T * 0.96, -tw * 0.72), at(T * 0.18, tw * 0.42), at(T * 0.18, -tw * 0.5)]) {
    poly(ctx, [cz, dst]); ctx.stroke();
  }
  // sombra nas costas
  sgmDFill(ctx, [at(T * 1.05, -tw * 0.76), at(T * 0.95, -tw * 1.04), at(T * 0.22, -tw * 0.68), at(-12 * s, -tw * 0.72), at(-12 * s, -tw * 0.28), at(T * 0.9, -tw * 0.36)], 'rgba(9,6,20,0.42)', null);
  ctx.restore();
  sgmDFill(ctx, body, null, SGM_INK, 2.3);
  sgmDThread(ctx, [at(T * 0.98, tw * 0.85), at(T * 0.64, tw * 0.72), at(T * 0.24, tw * 0.54)], 0.7 + ex.glow * 0.25, 1.5, SGM_PLAT_RGB);
  // gola imperial alta (erguida atrás do pescoço, forro ciano-violeta)
  const collar = [at(T * 1.24, -tw * 0.66), at(T * 1.12, -tw * 0.18), at(T * 0.92, tw * 0.56), at(T * 0.86, -tw * 0.58)];
  sgmDFill(ctx, collar, SGM_C.obs, SGM_INK, 1.9);
  sgmDThread(ctx, [at(T * 1.22, -tw * 0.62), at(T * 1.1, -tw * 0.18), at(T * 0.92, tw * 0.5)], 0.85, 1.8 * s, SGM_PLAT_RGB);
  // faixa de horizonte na cintura + fivela em losango de platina
  const belt = [at(13 * s, -tw * 0.66), at(13 * s, tw * 0.64), at(-3 * s, tw * 0.66), at(-3 * s, -tw * 0.68)];
  sgmDFill(ctx, belt, SGM_C.obs, SGM_INK, 1.9);
  sgmDThread(ctx, [at(8 * s, -tw * 0.6), at(8 * s, tw * 0.58)], 0.75, 1.6 * s, SGM_CYAN_RGB);
  const bk = at(5 * s, tw * 0.24);
  sgmDDiamond(ctx, bk[0], bk[1], 5.6 * s, 7.6 * s, Math.atan2(fr.uy, fr.ux) + Math.PI / 2, SGM_C.platHi, SGM_INK, 1.4);
  ctx.fillStyle = SGM_C.cyan; circle(ctx, bk[0], bk[1], 2.2 * s); ctx.fill();

  // O PONTO ZERO NO PEITO (a singularidade viva no centro do corpo dele!)
  const pz = at(T * 0.66, tw * 0.14), pr = (6.8 + ex.glow * 2.2 + ex.wbFlash * 2.8) * s;
  sgmDGlow(ctx, pz, pr * 3.1, ex.energy, ex.wbFlash > 0.25 ? SGM_GOLD_RGB : SGM_CYAN_RGB);
  // arco de acreção inclinado (violeta atrás, ciano na frente)
  const pRot = Math.atan2(fr.uy, fr.ux) + Math.PI / 2 - 0.28 * fr.f;
  ctx.save(); ctx.translate(pz[0], pz[1]); ctx.rotate(pRot);
  ctx.strokeStyle = `rgba(${SGM_VIOLET_RGB},0.85)`; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, pr * 2.05, pr * 0.48, 0, Math.PI, TAU); ctx.stroke();
  // núcleo absoluto (preto profundo, ou branco ofuscante durante o Buraco Branco!)
  ctx.fillStyle = ex.wbFlash > 0.35 ? SGM_C.white : SGM_INK;
  circle(ctx, 0, 0, pr * 0.82); ctx.fill();
  ctx.strokeStyle = ex.wbFlash > 0.25 ? SGM_C.gold : SGM_C.white; ctx.lineWidth = 1.9 * s;
  circle(ctx, 0, 0, pr * 0.94); ctx.stroke();
  ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},0.95)`; ctx.lineWidth = 2.0 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, pr * 2.05, pr * 0.48, 0, 0, Math.PI); ctx.stroke();
  // pontos indicadores das 2 Micro-Singularidades em órbita do Ponto Zero (acesos quando prontas no corpo, vazios quando no palco)
  const active0 = !!(F && F.sgmS && F.sgmS[0] > 0), active1 = !!(F && F.sgmS && F.sgmS[1] > 0);
  for (let i = 0; i < 2; i++) {
    const a = ex.gyroA * 1.9 + i * Math.PI, ox = Math.cos(a) * pr * 1.95, oy = Math.sin(a) * pr * 0.52;
    const out = i === 0 ? active0 : active1;
    ctx.fillStyle = out ? 'rgba(92,225,255,0.28)' : SGM_C.white;
    circle(ctx, ox, oy, out ? 1.5 * s : 2.3 * s); ctx.fill();
  }
  ctx.restore();
}

// ombreira angular flutuante de platina-obsidiana
function sgmDPauldron(ctx, S, fr, elbow, swing, s, back) {
  const sh = S.sh, f = fr.f;
  let ax = elbow[0] - sh[0], ay = elbow[1] - sh[1];
  const L = Math.hypot(ax, ay) || 1; ax /= L; ay /= L;
  const sw = swing * 0.3, c = Math.cos(sw), sn = Math.sin(sw);
  const dx = ax * c - ay * sn, dy = ax * sn + ay * c, nx = -dy * f, ny = dx * f;
  const p = (a, b) => [sh[0] + dx * a + nx * b, sh[1] + dy * a + ny * b];
  const outer = [p(-10 * s, -12 * s), p(-4 * s, 11 * s), p(15 * s, 13 * s), p(21 * s, 0), p(12 * s, -14 * s)];
  sgmDFill(ctx, outer, back ? SGM_C.coatDeep : SGM_C.obs, SGM_INK, 1.9);
  const inner = [p(-6 * s, -8 * s), p(11 * s, -9 * s), p(15 * s, 0), p(11 * s, 8 * s)];
  sgmDFill(ctx, inner, back ? SGM_C.coat : SGM_C.slate, SGM_C.plat, 1.3);
  ctx.fillStyle = back ? SGM_C.violet : SGM_C.cyan;
  const gem = p(3 * s, -1 * s); circle(ctx, gem[0], gem[1], 2.2 * s); ctx.fill();
}

// ---------- Braços, Manopla Orbital e 5 Gestos de Mão ----------
function sgmDFinger(ctx, x0, y0, x1, y1, x2, y2, w, col, rim) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = SGM_INK; ctx.lineWidth = w + 2.2; poly(ctx, [[x0, y0], [x1, y1], [x2, y2]]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, [[x0, y0], [x1, y1], [x2, y2]]); ctx.stroke();
  if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 0.85; poly(ctx, [[x1, y1], [x2, y2]]); ctx.stroke(); }
}
function sgmDHand(ctx, elbow, wrist, shape, s, f, back, ex) {
  const ang = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
  const col = back ? SGM_C.coatDeep : SGM_C.obs, trim = back ? 'rgba(207,220,242,0.5)' : SGM_C.platHi;
  ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang); ctx.scale(s, s * f);
  if (shape === 1) {
    // punho fechado com fenda ciano nos nós dos dedos
    sgmDFill(ctx, [[-4, -6], [7, -7], [11, -3], [11, 4], [6, 7], [-4, 6]], col, SGM_INK, 1.8);
    ctx.strokeStyle = back ? SGM_C.violet : SGM_C.cyan; ctx.lineWidth = 1.6; poly(ctx, [[7, -5], [9.5, 0], [7, 5]]); ctx.stroke();
  } else if (shape === 2) {
    // pinça de singularidade: polegar e indicador curvados segurando um pontinho luminoso
    sgmDFill(ctx, [[-4, -6], [7, -6], [8, 4], [-4, 6]], col, SGM_INK, 1.7);
    sgmDFinger(ctx, 6, -5, 14, -7, 20, -2, 2.3, col, trim);
    sgmDFinger(ctx, 5, 4, 13, 7, 19, 3, 2.3, col, trim);
    sgmDFinger(ctx, 6, 0, 12, 1, 15, 4, 2.0, col, null);
    if (!back) {
      ctx.fillStyle = SGM_INK; circle(ctx, 22, 0.5, 3.0); ctx.fill();
      ctx.strokeStyle = SGM_C.cyan; ctx.lineWidth = 1.3; circle(ctx, 22, 0.5, 3.8); ctx.stroke();
    }
  } else if (shape === 3) {
    // palma aberta de dilatação temporal com relógio relativístico pairando na frente
    sgmDFill(ctx, [[-4, -6], [7.5, -7], [9, 4.5], [-4, 6]], col, SGM_INK, 1.7);
    for (let i = 0; i < 4; i++) { const y = -5.2 + i * 3.1; sgmDFinger(ctx, 7, y, 14.5, y + (i - 1.5) * 0.65, 19.5 - Math.abs(i - 1.5) * 1.1, y + (i - 1.5) * 1.0, 1.9, col, trim); }
    if (!back) {
      ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},0.85)`; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(17, 0, 5.2, 11, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = SGM_C.gold; ctx.lineWidth = 1.1;
      const a = ex.t * 0.14;
      poly(ctx, [[17, 0], [17 + Math.cos(a) * 3.8, Math.sin(a) * 8.2]]); ctx.stroke();
    }
  } else if (shape === 4) {
    // estalo de Buraco Branco: dedos em estrela e clarão branco-ouro
    sgmDFill(ctx, [[-4, -6], [7, -6], [8, 4], [-4, 6]], col, SGM_INK, 1.7);
    sgmDFinger(ctx, 6, -4, 15, -9, 22, -10, 2.2, col, SGM_C.white);
    sgmDFinger(ctx, 6, 1, 14, 2, 19, 6, 2.1, col, SGM_C.white);
    if (!back) {
      ctx.fillStyle = SGM_C.white; circle(ctx, 18, -3, 3.6); ctx.fill();
      ctx.strokeStyle = SGM_C.gold; ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + ex.t * 0.12; poly(ctx, [[18 - Math.cos(a) * 9, -3 - Math.sin(a) * 9], [18 + Math.cos(a) * 9, -3 + Math.sin(a) * 9]]); ctx.stroke(); }
    }
  } else {
    // dedos abertos soberanos (esguios e alinhados)
    sgmDFill(ctx, [[-4, -5.5], [7.5, -5.5], [8.5, 4.5], [-4, 5.5]], col, SGM_INK, 1.7);
    for (let i = 0; i < 4; i++) { const y = -4.2 + i * 2.7; sgmDFinger(ctx, 7.5, y, 14, y + 0.35, 19 - Math.abs(i - 1.5) * 1.4, y + 1.1, 1.85, col, trim); }
  }
  ctx.restore();
}
function sgmDArm(ctx, start, elbow, wrist, s, f, back, shape, ex) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const up = sgmDRibbon([start, sgmDMix(start, elbow, 0.5), elbow], 14 * s, 11.5 * s, 1.5 * s);
  sgmDFill(ctx, up.outline, back ? SGM_C.coatDeep : SGM_C.coat, SGM_INK, 1.9);
  const fa = sgmDRibbon([elbow, sgmDMix(elbow, wrist, 0.5), wrist], 11.5 * s, 9.5 * s, 1.4 * s);
  sgmDFill(ctx, fa.outline, back ? SGM_C.coatDeep : SGM_C.obs, SGM_INK, 1.9);
  if (!back) {
    sgmDThread(ctx, up.L, 0.5, 1.2, SGM_PLAT_RGB);
    sgmDThread(ctx, [elbow, wrist], 0.72, 1.4 * s, SGM_CYAN_RGB);
  }
  // cotoveleira de platina
  sgmDDiamond(ctx, elbow[0], elbow[1], 4.4 * s, 5.4 * s, Math.atan2(elbow[1] - start[1], elbow[0] - start[0]), back ? SGM_C.slate : SGM_C.plat, SGM_INK, 1.3);
  // aro orbital de manopla pairando em torno do antebraço
  const cuff = sgmDMix(elbow, wrist, 0.68), ang = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
  ctx.save(); ctx.translate(cuff[0], cuff[1]); ctx.rotate(ang + Math.PI / 2);
  ctx.strokeStyle = SGM_INK; ctx.lineWidth = 4.2 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, 10.5 * s, 3.6 * s, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(207,220,242,0.55)' : SGM_C.platHi; ctx.lineWidth = 2.0 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, 10.5 * s, 3.6 * s, 0, 0, TAU); ctx.stroke();
  if (!back) {
    const sa = ex.ringSpin + (back ? Math.PI : 0);
    ctx.fillStyle = SGM_C.cyan; circle(ctx, Math.cos(sa) * 10.5 * s, Math.sin(sa) * 3.6 * s, 2.0 * s); ctx.fill();
  }
  ctx.restore();
  sgmDHand(ctx, elbow, wrist, shape, s, f, back, ex);
}

// ---------- Cabeça: Elmo-Coroa Fendido + Fenda Luminosa de Singularidade + Prisma Flutuante ----------
function sgmDHead(ctx, c, up, f, s, back, ex) {
  const hr = 20 * s * 1.04, ux = up[0], uy = up[1], nx = -uy * f, ny = ux * f, rot = Math.atan2(uy, ux);
  const at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  // silhueta angular do elmo-coroa (não é uma bola lisa: tem cristas laterais e queixo esculpido)
  const helm = [
    at(1.12, -0.35), at(1.22, 0.18), at(0.95, 0.78), at(0.32, 1.06), at(-0.46, 0.96),
    at(-0.98, 0.42), at(-0.96, -0.45), at(-0.48, -0.96), at(0.35, -1.04), at(0.96, -0.82),
  ];
  sgmDFill(ctx, helm, SGM_C.obs, null);
  ctx.save(); poly(ctx, helm); ctx.closePath(); ctx.clip();
  // placas de platina nas têmporas e mandíbula
  sgmDFill(ctx, [at(1.2, -0.9), at(1.2, 0.9), at(0.62, 0.85), at(0.45, 0.15), at(0.6, -0.85)], SGM_C.coat, null);
  sgmDFill(ctx, [at(-0.2, -1.1), at(-0.35, 0.35), at(-1.05, 0.3), at(-1.1, -1.1)], SGM_C.coatDeep, null);
  // crista lateral de platina (orelha-asa angular)
  sgmDFill(ctx, [at(0.45, -0.18), at(0.18, -0.78), at(-0.42, -0.62), at(-0.12, -0.08)], SGM_C.plat, SGM_INK, 1.3);
  sgmDThread(ctx, [at(0.32, -0.22), at(-0.25, -0.56)], 0.85, 1.2 * s, SGM_CYAN_RGB);
  ctx.restore();
  sgmDFill(ctx, helm, null, SGM_INK, 2.2);
  // cristas de coroa em platina nas bordas do topo
  sgmDThread(ctx, [at(0.96, -0.78), at(1.12, -0.34), at(1.2, 0.18), at(0.92, 0.74)], 0.9, 2.0 * s, SGM_PLAT_RGB);

  if (!back) {
    // A FENDA DA SINGULARIDADE (visor vertical incandescente na frente do rosto)
    const slitPts = [at(0.76, 0.56), at(0.48, 0.96), at(-0.18, 0.96), at(-0.62, 0.58), at(-0.22, 0.44), at(0.46, 0.44)];
    sgmDFill(ctx, slitPts, SGM_C.ink, SGM_C.plat, 1.5);
    const eye = at(0.12, 0.72);
    sgmDGlow(ctx, eye, hr * 0.95, 0.65 * ex.energy, ex.wbFlash > 0.25 ? SGM_GOLD_RGB : SGM_CYAN_RGB);
    // núcleo vertical branco-ciano da fenda
    const core = [at(0.62, 0.66), at(0.24, 0.88), at(-0.44, 0.66), at(0.18, 0.54)];
    sgmDFill(ctx, core, ex.wbFlash > 0.25 ? SGM_C.gold : SGM_C.cyan, null);
    const hot = [at(0.42, 0.69), at(0.18, 0.81), at(-0.22, 0.69), at(0.16, 0.61)];
    sgmDFill(ctx, hot, SGM_C.white, null);
    // minúsculo ponto-horizonte (pupila negra com aro branco)
    ctx.fillStyle = SGM_INK; circle(ctx, eye[0], eye[1], hr * 0.12); ctx.fill();
    ctx.strokeStyle = SGM_C.white; ctx.lineWidth = 1.0 * s; circle(ctx, eye[0], eye[1], hr * 0.16); ctx.stroke();
    // sobrancelha-diadema de platina sobre a fenda
    ctx.strokeStyle = SGM_C.platHi; ctx.lineWidth = 2.0 * s; poly(ctx, [at(0.84, 0.28), at(0.64, 0.96)]); ctx.stroke();
  } else {
    // de costas: crista vertical violeta-ciano
    sgmDThread(ctx, [at(0.92, 0), at(0.1, 0), at(-0.7, 0)], 0.75, 2.2 * s, SGM_VIOLET_RGB);
  }

  // PRISMA-DIAMANTE FLUTUANTE ACIMA DO ELMO (marca da silhueta a 30%!)
  const bob = Math.sin(ex.t * 0.08) * 2.4 * s;
  const pr = [c[0] + ux * (hr * 1.58 + bob), c[1] + uy * (hr * 1.58 + bob)];
  const baseP = at(1.16, 0);
  ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},${0.55 * ex.energy})`; ctx.lineWidth = 1.3 * s;
  poly(ctx, [baseP, pr]); ctx.stroke();
  sgmDGlow(ctx, pr, 14 * s, 0.55 * ex.energy, ex.wbFlash > 0.25 ? SGM_GOLD_RGB : SGM_CYAN_RGB);
  sgmDDiamond(ctx, pr[0], pr[1], 5.6 * s, 9.6 * s, rot + Math.PI / 2, SGM_C.platHi, SGM_INK, 1.8);
  sgmDDiamond(ctx, pr[0], pr[1], 2.6 * s, 4.8 * s, rot + Math.PI / 2, ex.wbFlash > 0.25 ? SGM_C.gold : SGM_C.cyan, null);
}

// fios de lente gravitacional quando membros se desacoplam na queda (MoveGo 5.0)
function sgmDFractureThreads(ctx, S, view, ex) {
  const pc = view.sgmV && view.sgmV.pc;
  if (!pc || !(pc[0] || pc[1] || pc[2])) return;
  ctx.save(); ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},${0.8 * ex.energy})`; ctx.lineWidth = 1.7;
  ctx.setLineDash([4, 4]);
  if (pc[2]) { poly(ctx, [S.neck, pc[2].st]); ctx.stroke(); }
  if (pc[0]) { poly(ctx, [S.sh, pc[0].st]); ctx.stroke(); }
  if (pc[1]) { poly(ctx, [S.sh, pc[1].st]); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore();
}

// ---------- Mundo vivo: Micro-Singularidades físicas, Domo Temporal e Anéis em Projéteis ----------
function sgmDMicroOrb(ctx, x, y, state, age, t) {
  const fly = state === 1, lifeK = fly ? 1 : clamp(1 - age / 360, 0.15, 1);
  const R = (fly ? 18 : 22) * (0.92 + 0.08 * Math.sin(t * 0.22));
  ctx.save();
  // campo sutil de curvatura (195 u) quando estabilizada
  if (!fly) {
    ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},${0.16 * lifeK})`; ctx.lineWidth = 1.3;
    ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.arc(x, y, 145, t * 0.015, t * 0.015 + TAU); ctx.stroke();
    ctx.setLineDash([]);
    // arco de vida restante
    ctx.strokeStyle = `rgba(${SGM_VIOLET_RGB},${0.55 * lifeK})`; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(x, y, R + 11, -Math.PI / 2, -Math.PI / 2 + TAU * lifeK); ctx.stroke();
  }
  sgmDGlow(ctx, [x, y], R * 2.8, 0.65 * lifeK, fly ? SGM_CYAN_RGB : SGM_VIOLET_RGB);
  // anéis de acreção inclinados (atrás e na frente)
  const rot = t * 0.06;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35 + Math.sin(t * 0.03) * 0.12);
  ctx.strokeStyle = `rgba(${SGM_VIOLET_RGB},0.85)`; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.95, R * 0.52, 0, Math.PI, TAU); ctx.stroke();
  // horizonte de eventos (preto absoluto com aro de fótons branco-ciano)
  ctx.fillStyle = SGM_INK; circle(ctx, 0, 0, R * 0.78); ctx.fill();
  ctx.strokeStyle = SGM_C.white; ctx.lineWidth = 2.2; circle(ctx, 0, 0, R * 0.86); ctx.stroke();
  ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},0.92)`; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.95, R * 0.52, 0, 0, Math.PI); ctx.stroke();
  // grão brilhante em órbita
  const gx = Math.cos(rot * 2.2) * R * 1.95, gy = Math.sin(rot * 2.2) * R * 0.52;
  ctx.fillStyle = SGM_C.white; circle(ctx, gx, gy, 3.0); ctx.fill();
  ctx.restore();
  ctx.restore();
}
function sgmDDome(ctx, x, y, tLeft, t) {
  const k = clamp(tLeft / 20, 0, 1), R = 250 * (0.94 + 0.06 * Ease.o(Math.min(1, (95 - tLeft) / 10)));
  ctx.save();
  // véu translúcido de dilatação temporal
  const g = ctx.createRadialGradient(x, y, R * 0.15, x, y, R);
  g.addColorStop(0, `rgba(${SGM_CYAN_RGB},${0.06 * k})`);
  g.addColorStop(0.78, `rgba(${SGM_VIOLET_RGB},${0.11 * k})`);
  g.addColorStop(1, `rgba(${SGM_CYAN_RGB},${0.26 * k})`);
  ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
  // aro externo com marcações de relógio girando devagar
  ctx.strokeStyle = `rgba(${SGM_CYAN_RGB},${0.78 * k})`; ctx.lineWidth = 2.4; circle(ctx, x, y, R); ctx.stroke();
  ctx.strokeStyle = `rgba(${SGM_GOLD_RGB},${0.65 * k})`; ctx.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) {
    const a = t * 0.008 + i * TAU / 12, r0 = i % 3 === 0 ? R - 18 : R - 10;
    poly(ctx, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * R, y + Math.sin(a) * R]]); ctx.stroke();
  }
  // dois ponteiros relativísticos sutis no centro
  ctx.strokeStyle = `rgba(${SGM_GOLD_RGB},${0.32 * k})`; ctx.lineWidth = 2.0;
  const a1 = t * 0.014, a2 = -t * 0.005;
  poly(ctx, [[x, y], [x + Math.cos(a1) * R * 0.52, y + Math.sin(a1) * R * 0.52]]); ctx.stroke();
  poly(ctx, [[x, y], [x + Math.cos(a2) * R * 0.34, y + Math.sin(a2) * R * 0.34]]); ctx.stroke();
  ctx.restore();
}
function sgmDWorld(ctx, F, ex, env) {
  if (!F) return;
  const t = ex.t, M = env && env.M;
  // Domo de Dilatação Temporal
  if (F.sgmDomeT > 0) sgmDDome(ctx, F.sgmDomeX, F.sgmDomeY, F.sgmDomeT, t);
  // Micro-Singularidades físicas lidas direto do Float64Array do MoveGo (F.sgmW)
  const pts = [];
  if (F.sgmS && F.sgmW) {
    for (let i = 0; i < 2; i++) {
      if (!F.sgmS[i]) continue;
      const k = MG_H_SIZE + i * MG_BS, x = F.sgmW[k + MG_B_X], y = F.sgmW[k + MG_B_Y];
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      pts.push([x, y, i]);
      sgmDMicroOrb(ctx, x, y, F.sgmS[i], F.sgmT ? F.sgmT[i] : 0, t + i * 21);
    }
    // arco de atração mútua quando as duas estão perto do Colapso Binário (alcance real 380 u)
    if (pts.length === 2) {
      const d = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
      if (d < 380) {
        const str = clamp(1 - d / 380, 0.1, 1);
        ctx.save(); ctx.strokeStyle = `rgba(${SGM_GOLD_RGB},${0.75 * str})`; ctx.lineWidth = 1.6 + 2.2 * str;
        const mx = (pts[0][0] + pts[1][0]) / 2, my = (pts[0][1] + pts[1][1]) / 2 + Math.sin(t * 0.6) * 10 * str;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.quadraticCurveTo(mx, my, pts[1][0], pts[1][1]); ctx.stroke();
        ctx.restore();
      }
    }
  }
  // anéis temporais em torno de qualquer projétil atualmente dilatado/distorcido por este Sigma
  if (M && M.projectiles) {
    const bit = 1 << F.slot;
    for (const P of M.projectiles) {
      const mine = ((P.sgmDilMask || 0) & bit) !== 0 || (P.sgmBy === F.slot && P.sgmWarp > 0);
      if (P.dead || !mine) continue;
      const r = 24 + 4 * Math.sin(t * 0.3), gold = P.sgmWarp > 0;
      ctx.save();
      ctx.strokeStyle = gold ? `rgba(${SGM_GOLD_RGB},0.95)` : `rgba(${SGM_CYAN_RGB},0.9)`;
      ctx.lineWidth = 2.2; circle(ctx, P.x, P.y, r); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = t * 0.08 + i * Math.PI / 2;
        poly(ctx, [[P.x + Math.cos(a) * (r - 5), P.y + Math.sin(a) * (r - 5)], [P.x + Math.cos(a) * (r + 5), P.y + Math.sin(a) * (r + 5)]]); ctx.stroke();
      }
      ctx.restore();
    }
  }
}

// ---------- ganchos do look ----------
// Na irrupção do Buraco Branco (SB f≥13 / LCB f≥16), a visibilidade salta imediatamente para 1 mesmo durante o hitstop.
const sgmVis = (S, F) => (F && F.st === 'attack' && ((F.mv === 'SB' && F.mf >= 13) || (F.mv === 'LCB' && F.mf >= 16))) ? 1 : S.P[PX.vis];

Object.assign(SGM_DEF.look, {
  attach: sgmLookAttach,
  drawBack(ctx, S, view) {
    const ex = view.extra, F = ex && ex.F, vis = sgmVis(S, F);
    if (!ex || vis < 0.05) return;
    const fr = sgmDFrame(S), s = S.R.s;
    sgmDHalo(ctx, S, view, vis);
    sgmDGyroBack(ctx, S, fr, ex, vis);
    sgmDMantle(ctx, view, ex.mantle[1], ex, vis);
    sgmDRibbonOne(ctx, ex.rib1, 6.2, 2.2, s, SGM_C.violetDeep, SGM_VIOLET_RGB, vis * 0.9);
    sgmDRibbonOne(ctx, ex.rib0, 7.6, 2.6, s, SGM_C.slate, SGM_CYAN_RGB, vis);
  },
  drawBody(ctx, S, view) {
    const ex = view.extra, F = ex && ex.F, vis = sgmVis(S, F);
    if (!ex || vis < 0.05) return;
    const s = S.R.s, fr = sgmDFrame(S), f = fr.f;
    const pc = view.sgmV && view.sgmV.pc, pB = pc && pc[1], pH = pc && pc[2];
    const nkShape = Math.round(clamp(S.P[PX.nk] || 0, 0, 4));
    ctx.save(); ctx.globalAlpha *= vis;
    sgmDFractureThreads(ctx, S, view, ex);
    sgmDArm(ctx, pB ? pB.st : S.sh, pB ? pB.e : S.eB, pB ? pB.h : S.hB, s, f, true, nkShape, ex);
    sgmDPauldron(ctx, S, fr, pB ? pB.e : S.eB, ex.shdA[1], s, true);
    sgmDLeg(ctx, S, S.kB, S.fB, s, true, ex);
    sgmDLeg(ctx, S, S.kF, S.fF, s, false, ex);
    sgmDTorso(ctx, S, fr, ex, F);
    // pescoço escuro com colar de platina e o Elmo-Coroa da Singularidade
    const hc = pH ? pH.head : S.head, nk = pH ? pH.st : S.neck;
    if (!pH) {
      const nb = sgmDMix(S.neck, S.hip, 0.1);
      ctx.lineCap = 'round'; ctx.strokeStyle = SGM_INK; ctx.lineWidth = 15 * s; poly(ctx, [nb, sgmDMix(S.neck, hc, 0.5)]); ctx.stroke();
      ctx.strokeStyle = SGM_C.obs; ctx.lineWidth = 11 * s; ctx.stroke();
    }
    const ux = hc[0] - nk[0], uy = hc[1] - nk[1], d = Math.hypot(ux, uy) || 1;
    sgmDHead(ctx, hc, [ux / d, uy / d], f, s, sgmDBack(S), ex);
    ctx.restore();
  },
  drawFront(ctx, S, view, env) {
    const ex = view.extra, F = ex && ex.F, vis = sgmVis(S, F);
    if (!ex) return;
    const s = S.R.s, fr = sgmDFrame(S), f = fr.f;
    const pc = view.sgmV && view.sgmV.pc, pF = pc && pc[0];
    const auxShape = Math.round(clamp(S.P[PX.aux] || 0, 0, 4));
    if (vis >= 0.05) {
      ctx.save(); ctx.globalAlpha *= vis;
      sgmDMantle(ctx, view, ex.mantle[0], ex, 1);
      sgmDArm(ctx, pF ? pF.st : S.sh, pF ? pF.e : S.eF, pF ? pF.h : S.hF, s, f, false, auxShape, ex);
      sgmDPauldron(ctx, S, fr, pF ? pF.e : S.eF, ex.shdA[0], s, false);
      ctx.restore();
    }
    // entidades físicas do mundo (Micro-Singularidades, Domo Temporal, anéis de projéteis) continuam visíveis mesmo
    // durante os quadros invisíveis do teleporte de Buraco Branco!
    sgmDWorld(ctx, F, ex, env);
  },
});
