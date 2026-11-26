// Desenho da Iara das Marés: pele morena, túnica curta encharcada (corpo colado com manchas de molhado, gola e barra com grafismo;
// a barra rasgada é tecido com física), colares e cordões de conchas, braceletes, tornozeleiras e pés descalços com dedos. Rosto
// de perfil com pintura de urucum e jenipapo. O cabelo é água de verdade: mechas com física que flutuam para trás e pingam, ficam
// finas quando o reservatório seca. Globos em órbita passam atrás e na frente do corpo. HUD: o nível do reservatório numa régua,
// com a marca do que o Jato custa, e abaixo o quanto está no chão.
'use strict';

function tdeFill(ctx, pts, fill, edge, w = 1.5) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function tdeSegSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }

// ---------- pernas e pés descalços ----------
function tdeFoot(ctx, k, foot, s, f, look, back) {
  const K = look.skin;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - k[1], foot[0] - k[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  const col = back ? K.shade : K.base;
  tdeFill(ctx, [[-8, -10], [-10, -2], [-7, 1], [18, 1], [22, -1], [18, -5], [8, -8], [0, -12]], col, K.line, 1.5);
  // dedos
  ctx.strokeStyle = K.line; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const x = 11 + i * 2.6; poly(ctx, [[x, -3.6 + i * 0.5], [x + 1.2, 0.4]]); ctx.stroke(); }
  // tornozeleira de contas
  ctx.fillStyle = look.shell.base; ctx.strokeStyle = look.shell.line; ctx.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) { circle(ctx, -7 + i * 4.4, -12.5 + (i === 1 || i === 2 ? 1 : 0), 1.9); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function tdeLeg(ctx, hip, knee, foot, s, f, look, R, back) {
  const K = look.skin, w0 = R.lw * 0.7, w1 = R.lw * 0.48, w2 = R.lw * 0.32;
  const n0 = tdeSegSide(hip, knee, w0), n1 = tdeSegSide(hip, knee, w1), n2 = tdeSegSide(knee, foot, w1), n3 = tdeSegSide(knee, foot, w2);
  const ank = [lerp(knee[0], foot[0], 0.94), lerp(knee[1], foot[1], 0.94)];
  const pts = [[hip[0] + n0[0], hip[1] + n0[1]], [knee[0] + n1[0], knee[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [ank[0] + n3[0], ank[1] + n3[1]], [ank[0] - n3[0], ank[1] - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [knee[0] - n1[0], knee[1] - n1[1]], [hip[0] - n0[0], hip[1] - n0[1]]];
  tdeFill(ctx, pts, K.line, K.line, 2.6);
  ctx.fillStyle = K.line; circle(ctx, knee[0], knee[1], w1 + 1.3); ctx.fill();
  tdeFill(ctx, pts, back ? K.shade : K.base, null);
  ctx.fillStyle = back ? K.shade : K.base; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  // brilho molhado na canela e na coxa, e o filete que escorre
  if (!back) {
    ctx.strokeStyle = K.hi; ctx.lineWidth = 2; ctx.lineCap = 'round';
    poly(ctx, [[lerp(knee[0], foot[0], 0.2) + n2[0] * 0.4, lerp(knee[1], foot[1], 0.2) + n2[1] * 0.4], [lerp(knee[0], foot[0], 0.7) + n3[0] * 0.45, lerp(knee[1], foot[1], 0.7) + n3[1] * 0.45]]); ctx.stroke();
    ctx.strokeStyle = TDE_HI; ctx.lineWidth = 1.3;
    poly(ctx, [[lerp(hip[0], knee[0], 0.5) - n1[0] * 0.3, lerp(hip[1], knee[1], 0.5) - n1[1] * 0.3], [lerp(hip[0], knee[0], 0.92) - n1[0] * 0.2, lerp(hip[1], knee[1], 0.92) - n1[1] * 0.2]]); ctx.stroke();
  }
  tdeFoot(ctx, knee, foot, s, f, look, back);
}

// ---------- a túnica ----------
function tdeTunic(ctx, S, look, Fr) {
  const R = S.R, s = R.s, tw = R.tw, D = look.dress, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => tdeBodyAt(S, Fr, a, b * ka);
  // corpo colado: ombro fino, cintura, quadril um pouco mais largo; desce até onde a barra de pano começa
  const body = [at(T * 0.95, -tw * 0.66), at(T * 0.6, -tw * 0.7), at(T * 0.28, -tw * 0.56), at(0, -tw * 0.82), at(-22 * s, -tw * 0.96), at(-22 * s, tw * 0.96), at(0, tw * 0.82), at(T * 0.28, tw * 0.66), at(T * 0.62, tw * 0.86), at(T * 0.9, tw * 0.56), at(T * 0.98, tw * 0.1)];
  tdeFill(ctx, body, D.base, D.edge, 2.2);
  // lado das costas mais escuro
  tdeFill(ctx, [at(T * 0.94, -tw * 0.64), at(T * 0.6, -tw * 0.68), at(T * 0.28, -tw * 0.54), at(0, -tw * 0.8), at(-21 * s, -tw * 0.94), at(-21 * s, -tw * 0.18), at(0, -tw * 0.12), at(T * 0.3, -tw * 0.02), at(T * 0.62, -tw * 0.08), at(T * 0.94, -tw * 0.2)], D.shade, null);
  // manchas de molhado: o pano colado, escorrendo
  ctx.fillStyle = D.wet;
  const w1 = at(T * 0.42, tw * 0.3); ctx.beginPath(); ctx.ellipse(w1[0], w1[1], 7 * s, 11 * s, 0.2, 0, TAU); ctx.fill();
  const w2 = at(-8 * s, -tw * 0.2); ctx.beginPath(); ctx.ellipse(w2[0], w2[1], 9 * s, 7 * s, -0.3, 0, TAU); ctx.fill();
  const w3 = at(T * 0.78, -tw * 0.26); ctx.beginPath(); ctx.ellipse(w3[0], w3[1], 5 * s, 7 * s, 0.5, 0, TAU); ctx.fill();
  // peito marcado pelo pano molhado e o brilho
  ctx.strokeStyle = D.hi; ctx.lineWidth = 2; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.74, tw * 0.74), at(T * 0.56, tw * 0.74), at(T * 0.4, tw * 0.6)]); ctx.stroke();
  poly(ctx, [at(T * 0.18, tw * 0.56), at(0, tw * 0.62), at(-14 * s, tw * 0.66)]); ctx.stroke();
  // ombro nu: uma alça só
  tdeFill(ctx, [at(T * 1.0, tw * 0.3), at(T * 1.02, tw * 0.02), at(T * 0.7, -tw * 0.14), at(T * 0.68, tw * 0.14)], D.band, D.edge, 1.3);
  // faixa de grafismo na barra: zigue-zague de tinta em cor de palha
  const bl = at(-20 * s, -tw * 0.98), br = at(-20 * s, tw * 0.98), tl = at(-11 * s, -tw * 0.9), tr = at(-11 * s, tw * 0.9);
  tdeFill(ctx, [bl, br, tr, tl], D.band, D.edge, 1.4);
  ctx.strokeStyle = D.bandInk; ctx.lineWidth = 1.4; ctx.lineJoin = 'miter';
  const zig = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, a0 = i % 2 ? -13.5 : -18; zig.push(at(a0 * s, lerp(-tw * 0.9, tw * 0.9, u))); }
  poly(ctx, zig); ctx.stroke();
  // cinto de palha trançada, com o nó
  const c0 = at(4 * s, -tw * 0.88), c1 = at(4 * s, tw * 0.86);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = D.edge; ctx.lineWidth = 6.4 * s; poly(ctx, [c0, c1]); ctx.stroke();
  ctx.strokeStyle = look.shell.gold; ctx.lineWidth = 4.2 * s; poly(ctx, [c0, c1]); ctx.stroke();
  ctx.strokeStyle = D.bandInk; ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, p = [lerp(c0[0], c1[0], u), lerp(c0[1], c1[1], u)]; poly(ctx, [[p[0] - 2, p[1] - 2], [p[0] + 2, p[1] + 2]]); ctx.stroke(); }
}
// colares: dois cordões em volta do pescoço, com conchas em cada nó. As cordas caem pelo peso
function tdeNecklaces(ctx, ex, look, s, f) {
  if (!ex) return;
  ctx.lineCap = 'round';
  for (const [r, step, size] of [[ex.shellB, 2, 3.8], [ex.shellA, 1, 4.6]]) {
    if (!r.ready) continue;
    ctx.strokeStyle = look.shell.cord; ctx.lineWidth = 1.5;
    poly(ctx, r.pts.map(p => [p[0], p[1]])); ctx.stroke();
    for (let i = 1; i < r.pts.length; i += step) {
      const p = r.pts[i], q = r.pts[i - 1], a = Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.PI / 2;
      if (i === r.pts.length - 1) tdeShell(ctx, p[0], p[1] + 2 * s, (size + 2.4) * s, a + f * 0.1, look);
      else { ctx.fillStyle = i % 2 ? look.shell.pink : look.shell.base; ctx.strokeStyle = look.shell.line; ctx.lineWidth = 1; circle(ctx, p[0], p[1], size * 0.62 * s); ctx.fill(); ctx.stroke(); }
    }
  }
}
function tdeWaistTies(ctx, ex, look, s) {
  if (!ex) return;
  for (const r of [ex.tieB, ex.tieA]) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = look.dress.edge; taper(ctx, pts, 5.4 * s, 3.4 * s); ctx.fill();
    ctx.fillStyle = look.shell.gold; taper(ctx, pts, 3.2 * s, 1.8 * s); ctx.fill();
    const p = r.pts[r.pts.length - 1];
    tdeShell(ctx, p[0], p[1] + 3 * s, 4 * s, 0, look);
  }
}

// ---------- braços ----------
function tdeArm(ctx, sh, e, h, s, R, look, back) {
  const K = look.skin, w0 = R.lw * 0.52, w1 = R.lw * 0.42, w2 = R.lw * 0.32, col = back ? K.shade : K.base;
  const wrist = [lerp(e[0], h[0], 0.92), lerp(e[1], h[1], 0.92)];
  const a = tdeSegSide(sh, e, w0), b = tdeSegSide(sh, e, w1), c = tdeSegSide(e, wrist, w1), d = tdeSegSide(e, wrist, w2);
  const upper = [[sh[0] + a[0], sh[1] + a[1]], [e[0] + b[0], e[1] + b[1]], [e[0] - b[0], e[1] - b[1]], [sh[0] - a[0], sh[1] - a[1]]];
  const fore = [[e[0] + c[0], e[1] + c[1]], [wrist[0] + d[0], wrist[1] + d[1]], [wrist[0] - d[0], wrist[1] - d[1]], [e[0] - c[0], e[1] - c[1]]];
  tdeFill(ctx, upper, null, K.line, 2.8); tdeFill(ctx, fore, null, K.line, 2.8);
  ctx.fillStyle = K.line; circle(ctx, e[0], e[1], w1 + 1.3); ctx.fill(); circle(ctx, sh[0], sh[1], w0 + 1.3); ctx.fill();
  tdeFill(ctx, upper, col, null);
  ctx.fillStyle = col; circle(ctx, e[0], e[1], w1); ctx.fill(); circle(ctx, sh[0], sh[1], w0); ctx.fill();
  tdeFill(ctx, fore, col, null);
  if (!back) {
    ctx.strokeStyle = K.hi; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    poly(ctx, [[lerp(sh[0], e[0], 0.2) + a[0] * 0.4, lerp(sh[1], e[1], 0.2) + a[1] * 0.4], [lerp(sh[0], e[0], 0.8) + b[0] * 0.4, lerp(sh[1], e[1], 0.8) + b[1] * 0.4]]); ctx.stroke();
    // grafismo do braço: três traços de jenipapo
    ctx.strokeStyle = K.dark; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const u = 0.4 + i * 0.13, p = [lerp(sh[0], e[0], u), lerp(sh[1], e[1], u)]; poly(ctx, [[p[0] + b[0] * 0.8, p[1] + b[1] * 0.8], [p[0] - b[0] * 0.8, p[1] - b[1] * 0.8]]); ctx.stroke(); }
  }
  tdeBracelet(ctx, e, h, look, s);
}

// ---------- cabeça ----------
function tdeHead(ctx, S, look, view, env) {
  const R = S.R, hr = R.hr, H = tdeHeadFrame(S), K = look.skin, ex = view.extra, lvl = ex ? ex.lvl : 1, t = env.time;
  ctx.save();
  const k = Math.max(0.5, H.fa);
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // nuca, pescoço e o rosto redondo de perfil: testa, nariz pequeno, lábios cheios, queixo curto
  tdeFill(ctx, [P(-0.8, -0.3), P(-0.6, -0.84), P(0.06, -1.0), P(0.66, -0.76), P(0.9, -0.3), P(1.02, 0.02), P(1.16, 0.22), P(0.98, 0.32), P(1.04, 0.46), P(0.96, 0.62), P(0.98, 0.74), P(0.74, 0.98), P(0.34, 1.0), P(-0.14, 0.76), P(-0.62, 0.42), P(-0.82, 0.08)], K.base, K.line, 1.8);
  tdeFill(ctx, [P(-0.8, 0.08), P(-0.62, 0.42), P(-0.14, 0.76), P(0.28, 0.98), P(0.34, 0.74), P(0.02, 0.46), P(-0.16, 0.06), P(-0.6, -0.22)], K.shade, null);
  // pintura: duas listras de urucum no rosto e pontos de jenipapo no queixo
  ctx.strokeStyle = K.paint; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  poly(ctx, [P(0.82, 0.16), P(0.34, 0.2)]); ctx.stroke();
  poly(ctx, [P(0.8, 0.32), P(0.36, 0.38)]); ctx.stroke();
  ctx.fillStyle = K.dark;
  for (let i = 0; i < 3; i++) { circle(ctx, (0.54 + i * 0.14) * hr, (0.84 - i * 0.03) * hr, 1.1); ctx.fill(); }
  // olho grande, puxado, de cílio longo; sobrancelha fina. A íris acende com a água em uso
  const blink = Math.sin(t * 0.9 + 1.1) > 0.986 ? 0.15 : 1, heat = clamp(S.P[PX.glow], 0, 1);
  ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.ellipse(0.52 * hr, -0.14 * hr, 5.6, 3 * blink, -0.05, 0, TAU); ctx.fill();
  ctx.fillStyle = heat > 0.2 ? TDE_HI : '#20150f'; circle(ctx, 0.6 * hr, -0.14 * hr, 2.5 * blink); ctx.fill();
  ctx.fillStyle = '#0c0806'; circle(ctx, 0.62 * hr, -0.14 * hr, 1.2 * blink); ctx.fill();
  ctx.strokeStyle = K.dark; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
  poly(ctx, [P(0.24, -0.2), P(0.5, -0.32), P(0.86, -0.18), P(1, -0.28)]); ctx.stroke();
  ctx.lineWidth = 1.7; poly(ctx, [P(0.2, -0.5), P(0.52, -0.58), P(0.82, -0.46)]); ctx.stroke();
  // boca
  ctx.fillStyle = '#7e2b20'; ctx.beginPath(); ctx.ellipse(0.88 * hr, 0.54 * hr, 3.4, 1.9, 0.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = K.line; ctx.lineWidth = 1; poly(ctx, [P(0.72, 0.56), P(1.02, 0.5)]); ctx.stroke();
  ctx.restore();
  // brinco de concha, com física
  if (ex && ex.earring.ready) {
    const q = ex.earring.pts;
    ctx.strokeStyle = look.shell.cord; ctx.lineWidth = 1.1; poly(ctx, q.map(p => [p[0], p[1]])); ctx.stroke();
    tdeShell(ctx, q[2][0], q[2][1] + 2, 3.2, 0, look);
  }
  // cabelo: a touca de água colada na cabeça, sempre por cima, com fios escorrendo pela testa
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const cap = catmullPts([P(0.8, -0.56), P(0.46, -1.02), P(-0.2, -1.2), P(-0.92, -0.86), P(-1.14, -0.2), P(-1.0, 0.36), P(-0.72, 0.5), P(-0.44, 0.12), P(-0.22, -0.2), P(0.16, -0.44), P(0.5, -0.5)], 3);
  poly(ctx, cap); ctx.closePath();
  ctx.fillStyle = TDE_BASE; ctx.fill();
  ctx.strokeStyle = TDE_INK; ctx.lineWidth = 2.4; ctx.stroke();
  // reflexos que correm: é água, não fio
  const fl = Math.sin(t * 2.2) * 0.08;
  ctx.fillStyle = TDE_MID;
  poly(ctx, catmullPts([P(-1.04, -0.1), P(-0.82, -0.72), P(-0.3, -0.94), P(-0.44, -0.44), P(-0.5, 0), P(-0.82, 0.36)], 2)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = TDE_HI; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(0.38 + fl, -0.78), P(0.02, -0.98), P(-0.42 + fl, -0.86)], 2)); ctx.stroke();
  ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 1.7;
  poly(ctx, catmullPts([P(0.26 + fl, -0.86), P(0.02, -0.96), P(-0.14 + fl, -0.94)], 2)); ctx.stroke();
  // uma mecha curta na frente da orelha, que goteja
  const bang = catmullPts([P(0.14, -0.56), P(-0.02, -0.14), P(0.06, 0.28 + lvl * 0.14)], 2);
  ctx.fillStyle = TDE_INK; taper(ctx, bang, 5.4, 2); ctx.fill();
  ctx.fillStyle = TDE_BASE; taper(ctx, bang, 3.6, 1); ctx.fill();
  // tiara de sementes e conchas
  const crown = [[0.56, -0.74], [0.22, -0.98], [-0.14, -1.06], [-0.5, -0.98]];
  crown.forEach((c, i) => { ctx.fillStyle = i % 2 ? look.shell.pink : look.shell.base; ctx.strokeStyle = look.shell.line; ctx.lineWidth = 1; circle(ctx, c[0] * hr, c[1] * hr, 2.4); ctx.fill(); ctx.stroke(); });
  ctx.restore();
}

// ---------- o chicote ----------
function tdeWhipRope(ctx, ex, S, heat) {
  if (!ex || !ex.whip.ready) return;
  const pts = catmullPts(ex.whip.pts.map(p => [p[0], p[1]]), 2);
  ctx.fillStyle = TDE_INK; taper(ctx, pts, 7.4, 3); ctx.fill();
  ctx.fillStyle = TDE_BASE; taper(ctx, pts, 5, 1.6); ctx.fill();
  ctx.fillStyle = TDE_HI; taper(ctx, pts, 2, 0.6); ctx.fill();
  const tip = pts[pts.length - 1];
  tdeBlobs(ctx, [[tip[0], tip[1], 4.4 + heat * 2]], 2);
}

Object.assign(CHAR_DEFS.tide.look, {
  attach: tdeAttach,
  // o rótulo muda com o estado da água: cheia, com pouca, seca
  hudLabel(M, F) {
    if (F.tdeHeld === undefined) return null;
    const n = Math.round(tdeAvail(F));
    if (F.tdeRecallT > 0) return { text: 'RESSACA: A ÁGUA VOLTA', color: '#8fe8f2' };
    if (n < TDE_JET_COST) return { text: 'SEM ÁGUA! BUSQUE NO CHÃO', color: '#ffb36a' };
    return { text: `ÁGUA ${n} · CHÃO ${Math.round(tdeFloorSum(F))}`, color: '#8fe8f2' };
  },
  // a régua do reservatório abaixo do medidor: nível ondulando, marca do que o Jato custa; embaixo, o quanto está no chão
  hudDraw(ctx, M, F, B) {
    if (F.tdeHeld === undefined) return;
    const K = B.K, w = B.w, h = 10 * K, y = B.y + B.h + 7 * K, x = B.x, left = B.side === 0, t = M.frame * 0.09;
    const avail = tdeAvail(F), fw = w * clamp(avail / TDE_TOTAL, 0, 1), floor = tdeFloorSum(F);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 10 * K);
    ctx.fillStyle = 'rgba(40,120,140,0.2)'; ctx.fillRect(x, y, w, h);
    // água na régua: a boca do nível treme
    const low = avail < TDE_JET_COST;
    ctx.fillStyle = low ? '#c4701f' : TDE_BASE;
    ctx.beginPath();
    const x0 = left ? x : x + w, sign = left ? 1 : -1, tip = x0 + sign * fw;
    ctx.moveTo(x0, y); ctx.lineTo(tip + Math.sin(t) * 2 * K, y);
    for (let i = 1; i <= 4; i++) ctx.lineTo(tip + Math.sin(t + i * 1.3) * 2.4 * K, y + h * i / 4);
    ctx.lineTo(x0, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = low ? '#f6bb6e' : TDE_FOAM;
    if (left) ctx.fillRect(x, y, Math.max(0, fw - 3 * K), h * 0.26); else ctx.fillRect(x + w - fw + 3 * K, y, Math.max(0, fw - 3 * K), h * 0.26);
    // marca do Jato
    const mx = x0 + sign * w * TDE_JET_COST / TDE_TOTAL;
    ctx.fillStyle = '#000'; ctx.fillRect(mx - 1 * K, y, 2 * K, h);
    // o chão: uma linha fina que cresce com o que está espalhado
    const cw = w * clamp(floor / TDE_TOTAL, 0, 1);
    ctx.fillStyle = '#59d5e4';
    if (left) ctx.fillRect(x, y + h + 1.5 * K, cw, 2.4 * K); else ctx.fillRect(x + w - cw, y + h + 1.5 * K, cw, 2.4 * K);
    // seca: o quadro pisca
    if (low && Math.sin(M.frame * 0.25) > 0) { ctx.strokeStyle = '#ffb36a'; ctx.lineWidth = 2 * K; ctx.strokeRect(x - 1 * K, y - 1 * K, w + 2 * K, h + 2 * K); }
  },
  // atrás do corpo: o cabelo, os globos do lado de trás, os cordões da cintura
  drawBack(ctx, S, view, env) {
    const ex = view.extra;
    if (!ex) return;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    tdeDrawOrbit(ctx, ex, false, env.time);
    // as mechas mais longas ficam mais atrás
    ex.hair.forEach((r, i) => { if (i % 2 === 0) tdeStrand(ctx, r, (17 - i * 0.5) * S.R.s, ex.lvl, i); });
    ex.hair.forEach((r, i) => { if (i % 2 === 1) tdeStrand(ctx, r, (14 - i * 0.4) * S.R.s, ex.lvl, i); });
    tdeWaistTies(ctx, ex, this, S.R.s);
    ctx.restore();
  },
  // sobre o corpo: braço de trás, pernas, túnica, a barra da frente, colares e cabeça
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = tdeFrame(S), heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], t = env.time;
    ctx.save();
    ctx.globalAlpha = vis;
    tdeArm(ctx, S.sh, S.eB, S.hB, s, R, this, true);
    tdeHand(ctx, S.eB, S.hB, Math.round(S.P[PX.nk]), s, f, this, heat, t, null);
    tdeLeg(ctx, S.hip, S.kB, S.fB, s, f, this, R, true);
    tdeLeg(ctx, S.hip, S.kF, S.fF, s, f, this, R, false);
    tdeTunic(ctx, S, this, Fr);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    tdeNecklaces(ctx, view.extra, this, s, f);
    tdeHead(ctx, S, this, view, env);
    ctx.restore();
  },
  // na frente: o braço e a mão da frente com a água que ela segura, e os globos que passam na frente
  drawFront(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis], ex = view.extra, t = env.time, shape = Math.round(S.P[PX.aux]);
    ctx.save();
    ctx.globalAlpha = vis;
    tdeArm(ctx, S.sh, S.eF, S.hF, s, R, this, false);
    if (shape === 3) tdeWhipRope(ctx, ex, S, heat);
    tdeHand(ctx, S.eF, S.hF, shape, s, f, this, heat, t, S.sigil || null);
    if (ex) { tdeFilaments(ctx, ex, S, heat, t); tdeDrawOrbit(ctx, ex, true, t); }
    ctx.restore();
  },
});
