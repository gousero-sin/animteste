// Monge da Névoa — a SOMBRINHA (haste de laca preta com ponta de latão, copa de papel oleado anil translúcido com 12
// varetas e aro escuro), as GOTAS SUSPENSAS, a NUVEM do Vapor (do tamanho da caixa de dano, contas de calor girando
// dentro, a haste atravessada), a TRILHA (gotas penduradas ligadas por pontilhado) e o HUD (arco de 18 contas e o ícone
// da forma). No fim, o `look` do lutador junta tudo: drawBack, drawBody, drawFront, hudDraw e hudLabel.
// O motor desenharia o `bo` genérico (bambu) entre drawBody e drawFront: o drawBack guarda a haste e o drawFront a
// devolve, e a sombrinha inteira é desenhada aqui.
'use strict';

// gota: lágrima com contorno de tinta e miolo anil
function nvoTear(ctx, x, y, r, a, fill) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.7);
  ctx.quadraticCurveTo(x + r * 1.05, y - r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 1.05, y - r * 0.2, x, y - r * 1.7); ctx.closePath();
  ctx.fillStyle = fill || NVO_ANIL; ctx.fill();
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(ctx, x - r * 0.3, y - r * 0.15, r * 0.28); ctx.fill();
  ctx.restore();
}

// ---------- a sombrinha ----------
function nvoUmbrella(ctx, S, ex, look, vis) {
  const A = nvoUmbAxis(S, ex), s = S.R.s, N = look.nvo, k = ex ? clamp(ex.aux, 0, 1) : 0, L = A.L;
  if (vis < 0.02) return;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const butt = [A.bx, A.by], top = A.at(0.9), tip = A.at(1);
  // a haste: laca preta com fio de luz anil
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 7 * s; poly(ctx, [butt, tip]); ctx.stroke();
  ctx.strokeStyle = N.lacquer; ctx.lineWidth = 4.6 * s; poly(ctx, [butt, tip]); ctx.stroke();
  ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.6)`; ctx.lineWidth = 1.1;
  poly(ctx, [[butt[0] + A.nx * 1.6 * s, butt[1] + A.ny * 1.6 * s], [tip[0] + A.nx * 1.6 * s, tip[1] + A.ny * 1.6 * s]]); ctx.stroke();
  // a empunhadura: vime trançado e o anel de latão
  for (let i = 0; i < 4; i++) {
    const p = A.at(0.02 + i * 0.03), w = 3.8 * s;
    ctx.strokeStyle = i % 2 ? '#6b5434' : '#8a6d42'; ctx.lineWidth = 2.6 * s;
    poly(ctx, [[p[0] + A.nx * w, p[1] + A.ny * w], [p[0] - A.nx * w, p[1] - A.ny * w]]); ctx.stroke();
  }
  nvoUmbCanopy(ctx, A, ex, N, s, k, top);
  // a ponta de latão
  const fb = A.at(0.93), nw = 3.4 * s;
  nvoFill(ctx, [[fb[0] + A.nx * nw, fb[1] + A.ny * nw], [tip[0] + A.ux * 4 * s, tip[1] + A.uy * 4 * s], [fb[0] - A.nx * nw, fb[1] - A.ny * nw]], N.brass, NVO_INK, 1.4);
  ctx.fillStyle = N.brassHi; circle(ctx, tip[0], tip[1], 1.4 * s); ctx.fill();
  ctx.fillStyle = N.brass; circle(ctx, butt[0], butt[1], 3.2 * s); ctx.fill(); ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}
// a copa: domo de papel anil translúcido (aberta) ou fuso de papel enrolado (fechada); as varetas com mola
function nvoUmbCanopy(ctx, A, ex, N, s, k, top) {
  const L = A.L, rimD = lerp(L * 0.52, NVO_CANOPY_DEPTH * s, k), half = lerp(8 * s, NVO_CANOPY_R * s, k), persp = NVO_CANOPY_PERSP * k;
  const rc = [top[0] - A.ux * rimD, top[1] - A.uy * rimD], ribs = ex && ex.ribs;
  const rim = [];
  for (let i = 0; i < NVO_RIB_N; i++) {
    const ph = i / NVO_RIB_N * TAU, wob = ribs ? clamp(ribs.x[i] * 0.05, -7, 7) * s * k : 0;
    const c = Math.cos(ph), sn = Math.sin(ph);
    rim.push({ p: [rc[0] + A.nx * c * half + A.ux * (sn * half * persp - wob), rc[1] + A.ny * c * half + A.uy * (sn * half * persp - wob)], near: sn < 0 });
  }
  // a parte de trás do aro, vista através do papel
  ctx.strokeStyle = `rgba(42,32,22,${0.35 + 0.3 * k})`; ctx.lineWidth = 1.2;
  ctx.beginPath(); rim.forEach((r, i) => { if (!r.near) { if (i === 0 || rim[i - 1].near) ctx.moveTo(r.p[0], r.p[1]); else ctx.lineTo(r.p[0], r.p[1]); } }); ctx.stroke();
  // o papel: do topo ao aro, com o lado de cá do aro em gomos
  const order = []; for (let i = NVO_RIB_N / 2; i <= NVO_RIB_N; i++) order.push(rim[i % NVO_RIB_N]);
  const bulge = (a, b) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)];
  ctx.beginPath(); ctx.moveTo(top[0], top[1]);
  const left = order[0].p, right = order[order.length - 1].p;
  ctx.quadraticCurveTo(lerp(top[0], left[0], 0.5) - A.ux * rimD * 0.1 * k + (left[0] - rc[0]) * 0.25, lerp(top[1], left[1], 0.5) - A.uy * rimD * 0.1 * k + (left[1] - rc[1]) * 0.25, left[0], left[1]);
  for (let i = 1; i < order.length; i++) {
    const a = order[i - 1].p, b = order[i].p, m = bulge(a, b);
    ctx.quadraticCurveTo(m[0] + A.ux * 4 * s * k, m[1] + A.uy * 4 * s * k, b[0], b[1]);
  }
  ctx.quadraticCurveTo(lerp(top[0], right[0], 0.5) - A.ux * rimD * 0.1 * k + (right[0] - rc[0]) * 0.25, lerp(top[1], right[1], 0.5) - A.uy * rimD * 0.1 * k + (right[1] - rc[1]) * 0.25, top[0], top[1]);
  ctx.closePath();
  ctx.fillStyle = k < 0.35 ? `rgba(92,122,200,${lerp(0.95, 0.8, k)})` : `rgba(90,122,210,${lerp(0.8, 0.62, k)})`; ctx.fill();
  // a luz passa pelo papel oleado: um brilho anil por dentro
  if (k > 0.3) {
    ctx.save(); ctx.clip();
    const g = ctx.createRadialGradient(rc[0], rc[1], 2, rc[0], rc[1], half * 1.2);
    g.addColorStop(0, `rgba(200,214,255,${0.5 * k})`); g.addColorStop(1, 'rgba(190,205,250,0)');
    ctx.fillStyle = g; ctx.fillRect(rc[0] - half * 1.3, rc[1] - half * 1.3, half * 2.6, half * 2.6);
    // os gomos do wagasa: um sim, um não mais fundo; e a faixa de papel dobrado junto do aro
    for (let i = NVO_RIB_N / 2; i < NVO_RIB_N; i += 2) {
      const a = rim[i].p, b = rim[(i + 1) % NVO_RIB_N].p;
      ctx.fillStyle = `rgba(40,60,130,${0.22 * k})`;
      ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = `rgba(30,44,100,${0.45 * k})`; ctx.lineWidth = 6 * s;
    ctx.beginPath(); order.forEach((r, i) => (i ? ctx.lineTo(r.p[0], r.p[1]) : ctx.moveTo(r.p[0], r.p[1]))); ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = N.rim; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1.2; ctx.stroke();
  // as varetas: as de cá fortes, as de lá fracas (atrás do papel); fechada, só as dobras do papel
  for (let i = 0; i < rim.length; i++) {
    const r = rim[i];
    if (k < 0.35 && i % 4) continue;
    ctx.strokeStyle = r.near ? `rgba(42,32,22,${lerp(0.5, 0.9, k)})` : 'rgba(42,32,22,0.3)'; ctx.lineWidth = r.near ? 1.1 : 0.9;
    ctx.beginPath(); ctx.moveTo(top[0], top[1]);
    ctx.quadraticCurveTo(lerp(top[0], r.p[0], 0.5) + (r.p[0] - rc[0]) * 0.18, lerp(top[1], r.p[1], 0.5) + (r.p[1] - rc[1]) * 0.18, r.p[0], r.p[1]); ctx.stroke();
  }
  // aberta: os tirantes do corredor à vareta e as gotas que pingam da borda
  if (k > 0.4) {
    const run = A.at(0.6);
    ctx.strokeStyle = 'rgba(42,32,22,0.5)'; ctx.lineWidth = 0.9;
    for (const r of rim) if (r.near) { poly(ctx, [run, nvoMix(top, r.p, 0.62)]); ctx.stroke(); }
    if (ex) for (let i = 0; i < 3; i++) {
      const r = rim[(i * 5 + 1) % NVO_RIB_N].p, u = ((ex.t * 0.03 + i * 0.37) % 1);
      ctx.fillStyle = `rgba(${NVO_ANIL_RGB},${0.8 * (1 - u) * k})`; circle(ctx, r[0], r[1] + u * u * 40, 2 * s); ctx.fill();
    }
  } else if (k < 0.3) {
    // fechada: a fita anil que amarra o papel enrolado
    const t0 = A.at(0.62), w = nvoSide(t0, A.at(0.66), half * 1.6 + 2);
    ctx.strokeStyle = NVO_INK; ctx.lineWidth = 3.4 * s; poly(ctx, [[t0[0] + w[0], t0[1] + w[1]], [t0[0] - w[0], t0[1] - w[1]]]); ctx.stroke();
    ctx.strokeStyle = N.sash; ctx.lineWidth = 2 * s; ctx.stroke();
  }
}
// as gotas suspensas: na borda da copa aberta ou na mão; em Fervura, fiapos de vapor
function nvoSuspended(ctx, ex, s, vis, front) {
  if (!ex || !ex.drops.ready) return;
  const items = ex.drops.items;
  for (let i = 0; i < Math.min(ex.dropN, items.length); i++) {
    const q = items[i];
    if ((q.depth < 0) === front) continue;
    if (ex.boil > 0.5) nvoWisp(ctx, q.x, q.y, 4 * s, vis * ex.boil, ex.t + i * 17);
    else nvoTear(ctx, q.x, q.y, 3.6 * s, vis * (front ? 1 : 0.6));
  }
}

// ---------- a nuvem do Vapor ----------
function nvoCloudBox(S) {
  const R = S.R, xs = [S.hip[0], S.neck[0], S.head[0]];
  const x0 = Math.min(...xs) - 20 * R.s - 10, x1 = Math.max(...xs) + 20 * R.s + 10;
  const top = Math.min(S.head[1], S.neck[1], S.hip[1]) - R.hr - 12;
  const bot = Math.max(S.fF[1], S.fB[1], S.hip[1] + 12, S.kF[1], S.kB[1]) + 10;
  return [x0, top, x1 - x0, bot - top];
}
const NVO_PUFFS = [[0.5, 0.52, 0.42], [0.22, 0.6, 0.3], [0.78, 0.6, 0.3], [0.32, 0.3, 0.3], [0.68, 0.32, 0.3], [0.5, 0.18, 0.26], [0.15, 0.36, 0.22], [0.85, 0.38, 0.22], [0.5, 0.82, 0.26]];
function nvoCloud(ctx, S, F, ex, look) {
  const k = ex ? ex.cloud : 1;
  if (k < 0.03) return;
  const b = nvoCloudBox(S), t = ex ? ex.t : 0, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, R = Math.min(b[2], b[3]);
  const puffs = NVO_PUFFS.map(([u, v, r], i) => [b[0] + b[2] * u + Math.sin(t * 0.06 + i) * 2.5, b[1] + b[3] * v + Math.cos(t * 0.05 + i * 1.7) * 2, R * r * (0.9 + 0.1 * k)]);
  ctx.save(); ctx.globalAlpha *= k;
  // contorno de tinta da união: cada bolha com borda larga, depois o miolo por cima
  ctx.fillStyle = NVO_INK; for (const p of puffs) { circle(ctx, p[0], p[1], p[2] + 2); ctx.fill(); }
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass ? 'rgba(143,162,230,0.7)' : 'rgba(110,128,190,0.85)';
    for (const p of puffs) { circle(ctx, p[0], p[1], p[2] - pass * 2); ctx.fill(); }
  }
  // luz de cima, sombra de baixo
  ctx.fillStyle = 'rgba(232,238,252,0.5)'; for (const p of puffs.slice(3, 6)) { circle(ctx, p[0] - p[2] * 0.2, p[1] - p[2] * 0.3, p[2] * 0.45); ctx.fill(); }
  // as contas de calor girando dentro
  const heat = nvoHeatOf(F), lit = Math.round(clamp(heat / 100, 0, 1) * NVO_MALA_N);
  for (let i = 0; i < NVO_MALA_N; i++) {
    const a = t * 0.05 + i / NVO_MALA_N * TAU, x = cx + Math.cos(a) * b[2] * 0.3, y = cy + Math.sin(a) * b[3] * 0.18, front = Math.sin(a) > 0;
    ctx.fillStyle = i < lit ? `rgba(${NVO_AMBER_RGB},${front ? 0.95 : 0.5})` : `rgba(93,106,150,${front ? 0.9 : 0.45})`;
    circle(ctx, x, y, (front ? 3 : 2.2) * S.R.s); ctx.fill();
  }
  ctx.restore();
}

// ---------- a trilha e a chuva que ainda vai cair ----------
function nvoTrailDraw(ctx, F, ex) {
  const tr = F && Array.isArray(F.nvoTrail) ? F.nvoTrail : null, q = F && Array.isArray(F.nvoRainQ) ? F.nvoRainQ : null;
  const t = ex ? ex.t : 0;
  if (tr && tr.length) {
    // pontilhado entre as gotas (sem setLineDash: pontos à mão)
    ctx.fillStyle = `rgba(${NVO_ANIL_RGB},0.8)`;
    for (let i = 1; i < tr.length; i++) {
      const a = tr[i - 1], b = tr[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(d / 12));
      for (let j = 1; j < n; j++) { circle(ctx, lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), 1.6); ctx.fill(); }
    }
    tr.forEach((p, i) => nvoTear(ctx, p[0], p[1] + Math.sin(t * 0.12 + i) * 2, 6 + Math.sin(t * 0.2 + i * 1.3) * 1, 1));
  }
  if (q && q.length) for (const d of q) nvoTear(ctx, d[0], d[1], 6.5, 0.6 + 0.4 * Math.sin(t * 0.5), d[3] ? '#b8c4ee' : NVO_ANIL);
}

// ---------- HUD ----------
function nvoHudIcon(ctx, x, y, K, form) {
  ctx.save(); ctx.translate(x, y); ctx.scale(K, K);
  if (form === 'vapor') {
    ctx.fillStyle = NVO_INK; for (const [px, py, r] of [[-5, 1, 5.5], [3, -2, 6.5], [8, 2, 4.5]]) { circle(ctx, px, py, r + 1.2); ctx.fill(); }
    ctx.fillStyle = NVO_ANIL; for (const [px, py, r] of [[-5, 1, 5.5], [3, -2, 6.5], [8, 2, 4.5]]) { circle(ctx, px, py, r); ctx.fill(); }
  } else if (form === 'chuva') {
    ctx.strokeStyle = NVO_ANIL; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const dx of [-6, 0, 6]) { poly(ctx, [[dx + 2, -7], [dx - 2, 6]]); ctx.stroke(); }
  } else nvoTear(ctx, 0, 1, 5, 1);
  ctx.restore();
}

Object.assign(NVO_DEF.look, {
  attach: nvoAttach,
  hudLabel(M, F) {
    if (F.nvoHeat === undefined) return null;
    if (F.st === 'parried' && F.anim === 'nvoKneel') return { text: 'DISSIPADO', color: '#b8c4ee' };
    if (nvoIsCloud(F)) return { text: 'VAPOR ' + Math.round(F.nvoHeat), color: NVO_ANIL };
    if (F.nvoForm === 'chuva') return { text: 'CHUVA', color: '#b8c4ee' };
    if (F.nvoBoil) return { text: 'FERVURA', color: '#ffb877' };
    if (F.nvoHeat < 35) return { text: 'CORPO FRIO', color: '#9fb0e0' };
    return { text: 'ÁGUA ' + Math.round(F.nvoHeat), color: '#dfe4ea' };
  },
  // arco de 18 contas sob a barra de vida (o calor), com as marcas em 35 e 70 e o ícone da forma
  hudDraw(ctx, M, F, B) {
    if (F.nvoHeat === undefined) return;
    const K = B.K, left = B.side === 0, w = Math.min(B.w * 0.62, 200 * K), n = NVO_MALA_N;
    const ix = left ? B.x + 13 * K : B.x + B.w - 13 * K, iy = B.y + B.h + 14 * K;
    const x0 = left ? ix + 18 * K : ix - 18 * K - w;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(Math.min(ix - 13 * K, x0) - 3 * K, iy - 12 * K, w + 36 * K, 24 * K);
    nvoHudIcon(ctx, ix, iy, K, nvoIsCloud(F) ? 'vapor' : F.nvoForm);
    const lit = Math.round(clamp(F.nvoHeat / 100, 0, 1) * n), boil = !!F.nvoBoil;
    const X = v => (left ? x0 + w * v / 100 : x0 + w - w * v / 100);
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n * 100, x = X(v), y = iy + Math.sin(Math.PI * (i + 0.5) / n) * 3 * K;
      ctx.fillStyle = i < lit ? (boil ? '#ffc070' : NVO_AMBER) : '#3d4766';
      circle(ctx, x, y, 3.4 * K); ctx.fill();
      ctx.strokeStyle = NVO_INK; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const v of [35, 70]) ctx.fillRect(X(v) - 0.6 * K, iy - 7 * K, 1.2 * K, 14 * K);
  },
  // atrás do corpo: guarda a haste (o bambu genérico não sai), cabelo de trás, chaleira, a sombrinha no ombro de trás
  drawBack(ctx, S, view) {
    const ex = view.extra, look = NVO_DEF.look;
    if (ex) { ex.dTip = S.tip || null; ex.dButt = S.butt || null; ex.dPts = S.staffPts || null; S.tip = null; S.butt = null; S.staffPts = null; }
    const A = nvoUmbAxis(S, ex), fs = Math.sign(S.face) || 1;
    ex && (ex.umbBack = A.ux * fs < -0.25 && (ex.aux || 0) < 0.4 && !(ex.cloud > 0.5) ? 1 : 0);
    nvoDrawBodyBack(ctx, S, view, look);
    if (ex && ex.umbBack) nvoUmbrella(ctx, S, ex, look, S.P[PX.vis]);
    nvoSuspended(ctx, ex, S.R.s, S.P[PX.vis], false);
  },
  drawBody(ctx, S, view) {
    const ex = view.extra;
    nvoDrawBodyMain(ctx, S, view, NVO_DEF.look, ex ? ex.F : null);
  },
  // na frente: o braço da frente, a sombrinha (quando não está nas costas), as gotas, a nuvem e a trilha
  drawFront(ctx, S, view) {
    const ex = view.extra, look = NVO_DEF.look, F = ex ? ex.F : null, vis = S.P[PX.vis];
    if (ex) { S.tip = ex.dTip; S.butt = ex.dButt; S.staffPts = ex.dPts; }
    nvoDrawArmFront(ctx, S, view, look);
    if (ex && ex.cloud > 0.03) nvoCloud(ctx, S, F, ex, look);
    if (!ex || !ex.umbBack) nvoUmbrella(ctx, S, ex, look, vis * (ex ? 1 - ex.mist * 0.35 : 1));
    nvoSuspended(ctx, ex, S.R.s, vis, true);
    if (ex && ex.boil > 0.3 && ex.cloud < 0.5) nvoGlow(ctx, S.neck, 40 * S.R.s, ex.boil * 0.35, NVO_AMBER_RGB);
    if (F) nvoTrailDraw(ctx, F, ex);
  },
});
