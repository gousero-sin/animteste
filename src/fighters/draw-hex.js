// Feiticeira do Caos (versão final) — desenho do corpo e o cadastro das camadas e da HUD.
// Alta e ereta, cintura fina. Corpete de obsidiana com cordão de ouro em zigue-zague, ombros nus, gargantilha carmesim,
// LUVAS DE ÓPERA até o cotovelo, meia escura e SALTO AGULHA (o salto estala no piso). A SAIA-ROLETA é um prato armado de
// 8 gomos (carmesim e obsidiana) com barra larga de ouro velho, até o joelho, que lê como disco e nunca como sino; na
// pose de disco (canal cl: Roda da Fortuna, Roda Viva, supremo) vira a roleta inteira girando pelo F.af. Cabeça: cabelo
// curto preto-vinho, reto e assimétrico; a VENDA carmesim nos olhos (erguida no supremo e na vitória: os olhos são duas
// pintas de ouro); boca carmesim e brincos de dado. Contorno de tinta #120a0e em tudo e fio de luz rosado nas bordas
// escuras (lê em fundo claro e escuro). Peças (dados, maço, carta, venda) em draw-hex-extra.js.
'use strict';

const fcxMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function fcxSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// faixa afinada ao longo de uma polilinha: lados L e R e o contorno
function fcxRibbon(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], nn = fcxSide(a, b, ws[i] / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}

// ---------- perna: meia escura, tornozelo fino e o sapato de salto agulha ----------
function fcxLeg(ctx, S, knee, foot, s, back, look) {
  const K = look.fcx, hip = S.hip, ank = fcxMix(knee, foot, 0.94);
  const pts = [hip, fcxMix(hip, knee, 0.5), knee, fcxMix(knee, ank, 0.5), ank];
  const rb = fcxRibbon(pts, [16 * s, 13 * s, 9 * s, 7.5 * s, 5.4 * s]);
  fcxPoly(ctx, rb.outline, back ? '#07050a' : K.obsidian, FCX_INK, 1.8);
  // o brilho da meia na canela e o fio rosado na frente da perna
  ctx.strokeStyle = back ? 'rgba(255,198,207,0.18)' : `rgba(${FCX_ROSE_RGB},0.55)`; ctx.lineWidth = 1.2;
  poly(ctx, rb.L.slice(1)); ctx.stroke();
  if (!back) {
    // o brilho da meia: uma faixa clara na canela, o ponto de luz no joelho e a costura de trás
    ctx.strokeStyle = 'rgba(170,140,190,0.28)'; ctx.lineWidth = 3.2 * s; poly(ctx, [fcxMix(knee, ank, 0.15), fcxMix(knee, ank, 0.7)]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; poly(ctx, [fcxMix(knee, ank, 0.2), fcxMix(knee, ank, 0.5)]); ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,230,0.45)'; circle(ctx, knee[0], knee[1], 2.4 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1; poly(ctx, rb.R.slice(2)); ctx.stroke();
  }
  // o sapato: bico fino para a frente, o salto agulha descendo do calcanhar, a sola carmesim
  const f = Math.sign(S.face) || 1, up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  fcxPoly(ctx, [[-6, -12], [-8, -5], [-4, -4], [6, -2], [20, 0], [22, -2], [12, -7], [2, -12]], back ? '#0a080d' : K.obsidian, FCX_INK, 1.6);
  ctx.strokeStyle = K.crimson; ctx.lineWidth = 1.6; poly(ctx, [[-3, -4], [8, -1.6], [20, 0]]); ctx.stroke();
  fcxPoly(ctx, [[-7, -5], [-4, -4], [-5.4, 0], [-6.4, 0]], K.gold, FCX_INK, 1);
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.5)`; ctx.lineWidth = 1; poly(ctx, [[2, -11], [12, -6.5]]); ctx.stroke();
  ctx.restore();
}

// ---------- a saia-roleta: prato armado de 8 gomos (ou o disco da roleta) ----------
// o prato é perpendicular ao tronco; o pano da cintura (física) só inclina e balança a barra
function fcxSkirtTilt(view, S) {
  const cl = (view.cloths || []).find(c => c.cfg.fcx === 'skirt');
  if (!cl || !cl.ready) return 0;
  let sum = 0;
  for (let c = 0; c < cl.cols; c++) sum += cl.x[cl.idx(c, cl.rows - 1)] - cl.x[cl.idx(c, 0)];
  const v = sum / cl.cols / (60 * S.R.s);
  return Number.isFinite(v) ? clamp(v * 0.5, -0.12, 0.12) : 0;
}
function fcxSkirt(ctx, S, view, look, F) {
  const s = S.R.s, fr = fcxFrame(S), K = look.fcx, ex = view.extra, wheel = ex ? ex.wheel : clamp(S.P[PX.cl], 0, 1);
  const vy = F && Number.isFinite(F.vy) && F.st === 'air' ? F.vy : 0, rise = clamp(-vy / 1200, 0, 1), fall = clamp(vy / 1000, 0, 1);
  // subindo: a saia presa entre os joelhos; caindo: a borda sobe; no disco: maior, mais achatada e girando
  const rx = lerp(56 * (1 - 0.38 * rise), 70, wheel) * s * Math.max(0.55, fr.fa), ratio = lerp(0.2 + 0.06 * rise, 0.28, wheel);
  const droop = lerp(11 - 16 * fall + 8 * rise, 4, wheel) * s, tilt = wheel > 0.5 ? 0 : fcxSkirtTilt(view, S);
  const t = ex ? ex.t : 0, spin = wheel > 0.5 ? (F ? F.af : t) * 0.32 : Math.sin(t * 0.05) * 0.08 + tilt;
  const c0 = [S.hip[0] + fr.ux * 4 * s, S.hip[1] + fr.uy * 4 * s];
  // o eixo do prato: n (para a frente) inclinado pela barra; u para cima
  const ca = Math.cos(tilt), sa = Math.sin(tilt), nx = fr.nx * ca + fr.ux * sa, ny = fr.ny * ca + fr.uy * sa, ux = fr.ux * ca - fr.nx * sa, uy = fr.uy * ca - fr.ny * sa;
  const ry = rx * ratio, rc = [c0[0] - ux * droop, c0[1] - uy * droop];
  const rim = th => [rc[0] + nx * Math.cos(th) * rx + ux * Math.sin(th) * ry, rc[1] + ny * Math.cos(th) * rx + uy * Math.sin(th) * ry];
  ctx.save(); ctx.lineJoin = 'round';
  // a barra de ouro velho (espessura da borda de perto) e o pano que cai um palmo por baixo
  const near = [], hem = [], drop = 12 * s * (1 - wheel * 0.6);
  for (let i = 0; i <= 16; i++) { const th = Math.PI + Math.PI * i / 16, p = rim(th); near.push(p); hem.push([p[0] - ux * drop * (0.6 + 0.4 * Math.sin(Math.PI * i / 16)), p[1] - uy * drop * (0.6 + 0.4 * Math.sin(Math.PI * i / 16))]); }
  // o avesso da crinolina: a sombra em pregas que vai da cintura à barra, por baixo do prato
  const under = [c0];
  for (let i = 0; i <= 16; i++) under.push(hem[i]);
  fcxPoly(ctx, under, '#2a0712', null);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1;
  for (let i = 2; i < 16; i += 2) { poly(ctx, [[lerp(c0[0], hem[i][0], 0.3), lerp(c0[1], hem[i][1], 0.3)], hem[i]]); ctx.stroke(); }
  fcxPoly(ctx, near.concat(hem.slice().reverse()), K.goldDeep, FCX_INK, 2);
  ctx.strokeStyle = K.goldHi; ctx.lineWidth = 1.4; poly(ctx, near.map(p => [p[0] - ux * drop * 0.35, p[1] - uy * drop * 0.35])); ctx.stroke();
  // os 8 gomos, do quadril à borda (no disco, girando como a roleta)
  for (let k = 0; k < 8; k++) {
    const a0 = spin + k * TAU / 8, a1 = a0 + TAU / 8, pts = [c0];
    for (let j = 0; j <= 4; j++) pts.push(rim(lerp(a0, a1, j / 4)));
    fcxPoly(ctx, pts, k % 2 ? K.obsidian : K.crimson, null);
    // a casca do gomo: luz na metade de cima
    if (k % 2 === 0) { ctx.strokeStyle = 'rgba(255,120,150,0.35)'; ctx.lineWidth = 1; poly(ctx, [c0, rim(lerp(a0, a1, 0.5))]); ctx.stroke(); }
  }
  // a barra de ouro por cima (largura de 5) e as casas da roleta no disco
  const band = [];
  for (let i = 0; i <= 40; i++) band.push(rim(TAU * i / 40));
  ctx.strokeStyle = K.gold; ctx.lineWidth = 5 * s; poly(ctx, band); ctx.stroke();
  ctx.strokeStyle = K.goldHi; ctx.lineWidth = 1.2; poly(ctx, band); ctx.stroke();
  if (wheel > 0.3) {
    ctx.fillStyle = K.goldHi;
    for (let k = 0; k < 16; k++) { const p = rim(spin * 1.5 + k * TAU / 16); circle(ctx, p[0], p[1], 1.6 * s); ctx.fill(); }
    fcxGlowAt(ctx, c0, 50 * s, wheel * 0.5);
  }
  // tinta por fora e o fio rosado na borda de longe
  ctx.strokeStyle = FCX_INK; ctx.lineWidth = 2.2; poly(ctx, band); ctx.stroke();
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.55)`; ctx.lineWidth = 1.2; poly(ctx, band.slice(2, 19)); ctx.stroke();
  ctx.restore();
}

// ---------- o corpete: ampulheta de obsidiana, cordão de ouro, ombros nus ----------
function fcxTorso(ctx, S, fr, look, ex) {
  const s = S.R.s, T = fr.T, tw = 15 * s, ka = fr.fa, sk = look.skin, K = look.fcx;
  const at = (a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * ka, S.hip[1] + fr.uy * a + fr.ny * b * ka];
  // ombros e colo de pele (por baixo); o corpete por cima, cintura fina
  fcxPoly(ctx, [at(T * 1.03, -tw * 0.4), at(T * 1.05, tw * 0.3), at(T * 0.94, tw * 0.52), at(T * 0.78, tw * 0.58), at(T * 0.78, -tw * 0.62), at(T * 0.94, -tw * 0.58)], sk.base, sk.line, 1.6);
  ctx.strokeStyle = 'rgba(120,80,70,0.45)'; ctx.lineWidth = 1; poly(ctx, [at(T * 0.96, tw * 0.36), at(T * 0.93, -tw * 0.1)]); ctx.stroke();
  const body = [at(T * 0.84, -tw * 0.66), at(T * 0.58, -tw * 0.6), at(T * 0.3, -tw * 0.42), at(0, -tw * 0.54), at(0, tw * 0.52), at(T * 0.3, tw * 0.42),
    at(T * 0.6, tw * 0.68), at(T * 0.82, tw * 0.62), at(T * 0.78, tw * 0.22), at(T * 0.86, -tw * 0.14)];
  fcxPoly(ctx, body, K.obsidian, null);
  // costuras e o brilho do cetim
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  const g = ctx.createLinearGradient(at(T * 0.5, -tw)[0], at(T * 0.5, -tw)[1], at(T * 0.5, tw)[0], at(T * 0.5, tw)[1]);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(90,60,100,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; poly(ctx, body); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,198,207,0.18)'; ctx.lineWidth = 1;
  for (const b of [-0.3, 0.05]) { poly(ctx, [at(T * 0.05, tw * b), at(T * 0.8, tw * (b * 1.3))]); ctx.stroke(); }
  ctx.restore();
  fcxPoly(ctx, body, null, FCX_INK, 2);
  // o fio de luz rosado nas bordas do corpete (a frente e a borda de cima)
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.75)`; ctx.lineWidth = 1.3;
  poly(ctx, [at(T * 0.06, tw * 0.48), at(T * 0.3, tw * 0.4), at(T * 0.58, tw * 0.7), at(T * 0.82, tw * 0.66)]); ctx.stroke();
  // o cordão de ouro em zigue-zague na frente
  ctx.strokeStyle = K.gold; ctx.lineWidth = 1.5 * s;
  const lace = [];
  for (let k = 0; k <= 6; k++) lace.push(at(T * (0.08 + k * 0.11), tw * (0.36 + (k % 2 ? 0.1 : -0.06))));
  poly(ctx, lace); ctx.stroke();
  ctx.fillStyle = K.goldHi; for (const p of lace) { circle(ctx, p[0], p[1], 1.2 * s); ctx.fill(); }
  // a borda de cima do corpete com o debrum de ouro
  ctx.strokeStyle = K.gold; ctx.lineWidth = 1.8 * s; poly(ctx, [at(T * 0.82, tw * 0.62), at(T * 0.78, tw * 0.22), at(T * 0.86, -tw * 0.14), at(T * 0.84, -tw * 0.66)]); ctx.stroke();
  // a cintura: faixa carmesim fina
  fcxPoly(ctx, [at(T * 0.06, -tw * 0.56), at(T * 0.06, tw * 0.54), at(-T * 0.04, tw * 0.56), at(-T * 0.04, -tw * 0.58)], K.crimson, FCX_INK, 1.4);
  void ex;
}

// ---------- braço: ombro de pele, luva de ópera até o cotovelo ----------
function fcxArm(ctx, sh, el, hand, s, back, look, open) {
  const sk = look.skin, K = look.fcx;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = FCX_INK; ctx.lineWidth = 10 * s; poly(ctx, [sh, el]); ctx.stroke();
  ctx.strokeStyle = back ? sk.shade : sk.base; ctx.lineWidth = 7 * s; poly(ctx, [sh, el]); ctx.stroke();
  // a luva: do cotovelo à mão, com o punho de ouro no cotovelo
  const cuff = fcxMix(el, sh, 0.12);
  ctx.strokeStyle = FCX_INK; ctx.lineWidth = 9.4 * s; poly(ctx, [cuff, hand]); ctx.stroke();
  ctx.strokeStyle = back ? '#07050a' : K.obsidian; ctx.lineWidth = 6.6 * s; poly(ctx, [cuff, hand]); ctx.stroke();
  // o cetim: um brilho largo e frio no meio da luva (mais forte no antebraço) e o fio rosado na borda de cima
  const sd = fcxSide(cuff, hand, 3 * s), mid = fcxMix(cuff, hand, 0.25), wr = fcxMix(cuff, hand, 0.8);
  ctx.strokeStyle = back ? 'rgba(120,90,140,0.22)' : 'rgba(150,118,176,0.5)'; ctx.lineWidth = 2.4 * s;
  poly(ctx, [[mid[0] + sd[0] * 0.3, mid[1] + sd[1] * 0.3], [wr[0] + sd[0] * 0.3, wr[1] + sd[1] * 0.3]]); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
  poly(ctx, [[mid[0] + sd[0] * 0.4, mid[1] + sd[1] * 0.4], [fcxMix(mid, wr, 0.5)[0] + sd[0] * 0.4, fcxMix(mid, wr, 0.5)[1] + sd[1] * 0.4]]); ctx.stroke();
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},${back ? 0.25 : 0.6})`; ctx.lineWidth = 1.1;
  poly(ctx, [[cuff[0] + sd[0], cuff[1] + sd[1]], [hand[0] + sd[0], hand[1] + sd[1]]]); ctx.stroke();
  // a borda da luva no cotovelo (ouro com fio claro) e o bracelete fino no pulso
  const w = fcxSide(el, sh, 5 * s);
  ctx.strokeStyle = FCX_INK; ctx.lineWidth = 3.4 * s; poly(ctx, [[cuff[0] + w[0], cuff[1] + w[1]], [cuff[0] - w[0], cuff[1] - w[1]]]); ctx.stroke();
  ctx.strokeStyle = K.gold; ctx.lineWidth = 2.2 * s; poly(ctx, [[cuff[0] + w[0], cuff[1] + w[1]], [cuff[0] - w[0], cuff[1] - w[1]]]); ctx.stroke();
  ctx.strokeStyle = K.goldHi; ctx.lineWidth = 0.8; poly(ctx, [[cuff[0] + w[0], cuff[1] + w[1]], [cuff[0] - w[0], cuff[1] - w[1]]]); ctx.stroke();
  if (!back) { const wb = fcxSide(cuff, hand, 4 * s); ctx.strokeStyle = K.goldHi; ctx.lineWidth = 1.4 * s; poly(ctx, [[wr[0] + wb[0], wr[1] + wb[1]], [wr[0] - wb[0], wr[1] - wb[1]]]); ctx.stroke(); }
  // a mão de trás aberta (os dedos que chamam os dados)
  if (open) {
    const dx = hand[0] - el[0], dy = hand[1] - el[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    ctx.strokeStyle = back ? '#07050a' : K.obsidian; ctx.lineWidth = 2.4 * s;
    for (const a of [-0.55, -0.15, 0.25, 0.6]) {
      const c = Math.cos(a), sn = Math.sin(a), vx = ux * c - uy * sn, vy = ux * sn + uy * c;
      poly(ctx, [hand, [hand[0] + vx * 9 * s, hand[1] + vy * 9 * s]]); ctx.stroke();
    }
    ctx.fillStyle = back ? '#07050a' : K.obsidian; circle(ctx, hand[0], hand[1], 4 * s); ctx.fill();
    ctx.strokeStyle = FCX_INK; ctx.lineWidth = 1.2; circle(ctx, hand[0], hand[1], 4 * s); ctx.stroke();
  }
}

// ---------- a cabeça: rosto pálido, cabelo curto assimétrico, a venda, a boca e o brinco de dado ----------
function fcxHead(ctx, S, ex, look) {
  const hr = S.R.hr, c = S.head, f = Math.sign(S.face) || 1, sk = look.skin, K = look.fcx, s = S.R.s;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, at = (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr];
  const veil = clamp(S.P[PX.nk], 0, 1);
  // pescoço longo e a gargantilha carmesim
  ctx.strokeStyle = sk.line; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; poly(ctx, [S.neck, fcxMix(S.neck, c, 0.62)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 5.4 * s; poly(ctx, [S.neck, fcxMix(S.neck, c, 0.62)]); ctx.stroke();
  const ch = fcxMix(S.neck, c, 0.25), cw = fcxSide(S.neck, c, 4.4 * s);
  ctx.strokeStyle = K.crimson; ctx.lineWidth = 2.6 * s; poly(ctx, [[ch[0] + cw[0], ch[1] + cw[1]], [ch[0] - cw[0], ch[1] - cw[1]]]); ctx.stroke();
  // o rosto
  ctx.beginPath(); ctx.ellipse(c[0], c[1], hr * 0.92, hr, Math.atan2(uy, ux) + Math.PI / 2, 0, TAU);
  ctx.fillStyle = sk.base; ctx.fill(); ctx.strokeStyle = sk.line; ctx.lineWidth = 2.2; ctx.stroke();
  // o queixo fino e o nariz
  ctx.strokeStyle = sk.line; ctx.lineWidth = 1.3; poly(ctx, [at(0.02, 0.9), at(-0.12, 1.04), at(-0.22, 0.94)]); ctx.stroke();
  // a boca carmesim (lábio de cima em arco, brilho no de baixo), o queixo marcado e o rubor
  const m = at(-0.5, 0.72), ma = Math.atan2(uy, ux) + Math.PI / 2;
  ctx.fillStyle = K.crimson; ctx.beginPath(); ctx.ellipse(m[0], m[1], 3.4 * s, 1.9 * s, ma, 0, TAU); ctx.fill();
  ctx.strokeStyle = K.crimsonDeep; ctx.lineWidth = 0.9; poly(ctx, [at(-0.5, 0.56), at(-0.47, 0.72), at(-0.5, 0.88)]); ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,230,0.8)'; const lb = at(-0.56, 0.74); circle(ctx, lb[0], lb[1], 0.8 * s); ctx.fill();
  ctx.strokeStyle = sk.line; ctx.lineWidth = 1; poly(ctx, [at(-0.78, 0.5), at(-0.86, 0.72), at(-0.8, 0.88)]); ctx.stroke();
  const ck = at(-0.1, 0.5); fcxGlowAt(ctx, ck, 6 * s, 0.55, '255,110,140');
  // os olhos (só com a venda erguida): duas pintas de ouro
  if (veil > 0.4) { const e = at(0.08, 0.56); fcxGlowAt(ctx, e, 9 * s, veil, FCX_GOLD_RGB); ctx.fillStyle = K.goldHi; circle(ctx, e[0], e[1], 2.2 * s); ctx.fill(); ctx.strokeStyle = FCX_INK; ctx.lineWidth = 1; circle(ctx, e[0], e[1], 2.2 * s); ctx.stroke(); }
  // o cabelo: curto, reto, preto-vinho; a franja desce mais do lado de trás (assimétrico)
  const hair = [at(0.5, 1.04), at(0.98, 0.56), at(1.12, -0.1), at(0.9, -0.82), at(0.32, -1.1), at(-0.62, -1.06), at(-0.7, -0.62), at(-0.2, -0.5), at(0.2, 0.2), at(0.4, 0.9)];
  fcxPoly(ctx, hair, K.wine, FCX_INK, 2);
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.45)`; ctx.lineWidth = 1.2; poly(ctx, [at(0.96, 0.4), at(1.06, -0.2), at(0.86, -0.7)]); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1; poly(ctx, [at(0.8, 0.2), at(0.2, 0.02), at(-0.4, -0.7)]); ctx.stroke();
  // a venda carmesim nos olhos (ou na testa, erguida), com o nó na nuca
  const bandY = lerp(0.36, 0.86, veil), b0 = at(bandY + 0.2, -1.02), b1 = at(bandY + 0.22, 1.04), b2 = at(bandY - 0.18, 1.04), b3 = at(bandY - 0.2, -1.02);
  fcxPoly(ctx, [b0, b1, b2, b3], K.crimson, FCX_INK, 1.8);
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.8)`; ctx.lineWidth = 1.1; poly(ctx, [b0, b1]); ctx.stroke();
  // a mecha assimétrica: cai da franja por cima da venda, do lado da frente, e termina em ponta
  const lock = [at(1.0, 0.5), at(0.66, 0.92), at(bandY - 0.3, 0.8), at(bandY - 0.08, 0.62), at(0.62, 0.62)];
  fcxPoly(ctx, lock, K.wine, FCX_INK, 1.4);
  ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},0.5)`; ctx.lineWidth = 1; poly(ctx, [at(0.92, 0.6), at(bandY - 0.04, 0.74)]); ctx.stroke();
  const knot = at(bandY, -1.02);
  fcxPoly(ctx, [[knot[0] - nx * 4 * s, knot[1] - ny * 4 * s - 3 * s], [knot[0] - nx * 4 * s, knot[1] - ny * 4 * s + 3 * s], [knot[0] + nx * 2 * s, knot[1] + ny * 2 * s]], K.crimsonDeep, FCX_INK, 1.2);
  // o brinco: um dadinho pendurado na orelha
  const ear = at(-0.3, -0.3), dr = [ear[0] - ux * 9 * s, ear[1] - uy * 9 * s];
  ctx.strokeStyle = K.gold; ctx.lineWidth = 1; poly(ctx, [ear, dr]); ctx.stroke();
  fcxPoly(ctx, [[dr[0] - 2.4 * s, dr[1] - 2.4 * s], [dr[0] + 2.4 * s, dr[1] - 2.4 * s], [dr[0] + 2.4 * s, dr[1] + 2.4 * s], [dr[0] - 2.4 * s, dr[1] + 2.4 * s]], FCX_BONE, FCX_INK, 1);
  ctx.fillStyle = FCX_CRIMSON; circle(ctx, dr[0], dr[1], 0.9 * s); ctx.fill();
  void ex;
}

Object.assign(FCX_DEF.look, {
  attach: fcxAttach,
  // (as funções da mesa moram em draw-hex-extra.js, carregado depois deste: chamadas na hora do desenho)
  hudLabel: (M, F) => fcxHudLabel(M, F),
  hudDraw: (ctx, M, F, B) => fcxHudDraw(ctx, M, F, B),
  // atrás do corpo: as pontas da venda e o dado que está atrás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = FCX_DEF.look;
    fcxDrawBand(ctx, ex, s, vis, look);
    ctx.save(); ctx.globalAlpha = vis; fcxDrawDice(ctx, ex, false, s, 1); ctx.restore();
  },
  // o corpo: braço de trás, pernas, a saia-roleta, o corpete e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = FCX_DEF.look, fr = fcxFrame(S), F = ex ? ex.F : null;
    ctx.save(); ctx.globalAlpha = vis;
    fcxArm(ctx, S.sh, S.eB, S.hB, s, true, look, true);
    fcxLeg(ctx, S, S.kB, S.fB, s, true, look);
    fcxLeg(ctx, S, S.kF, S.fF, s, false, look);
    fcxSkirt(ctx, S, view, look, F);
    fcxTorso(ctx, S, fr, look, ex);
    fcxHead(ctx, S, ex, look);
    ctx.restore();
  },
  // na frente: o braço da frente com o maço e a carta, o dado da frente, as cartas que caem e o número que sobe
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, s = S.R.s, look = FCX_DEF.look, heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha = vis;
    fcxArm(ctx, S.sh, S.eF, S.hF, s, false, look, false);
    fcxDrawDeck(ctx, S, s, look, heat);
    if (heat > 0.3) fcxGlowAt(ctx, S.hF, (16 + heat * 14) * s, heat * 0.5);
    fcxDrawDice(ctx, ex, true, s, 1);
    fcxDrawFallen(ctx, ex, s);
    fcxDrawNums(ctx, ex, s);
    ctx.restore();
  },
});
