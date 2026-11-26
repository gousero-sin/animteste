// O dragão de jade (龙) de ShenHuan: cabeça com chifres de cervo, boca aberta com presas, bigodes longos que arrastam,
// crina e olho aceso; corpo de escamas em dois tons de jade com brilho, barriga em placas, espinhos no dorso, quatro patas
// com garras e a cauda afinando até um tufo. Usado no supremo (fx/shen-cine.js), no Dragão de Jade (↑ + especial) e no
// combo Dragão que Sobe (fx/shen-combo.js). Só apresentação; tudo opaco com contorno de tinta (o Templo é claro), o brilho
// aditivo só por cima.
'use strict';

const SHN_DRG = {
  ink: '#0b1a13', shadow: '#2a7d55', mid: '#4caf7c', light: '#8fd8a8', spec: '#e8fff0',
  backShadow: '#235f45', backMid: '#3c8d66', backLight: '#6fb98f',
  belly: '#e2f2cf', bellyShade: '#b7d6a8', spike: '#1d6444', spikeEdge: '#7fd0a0',
  mane: '#d8f4e0', maneShade: '#9ed7b4', antler: '#efe3b8', antlerShade: '#c9b57c',
  claw: '#f6efd8', mouth: '#4a0f1a', tongue: '#c8485a', eye: '#f4d35e', eyeHot: '#fff6c8', fang: '#fbf7e8',
};

// ---------- a cabeça ----------
// P(x, y) leva o espaço local da cabeça para o mundo: x para a frente (focinho em +58), y para baixo; a origem é a nuca.
// open (0..1) abre a mandíbula; o.whiskers: duas listas de pontos do mundo (cordas) para os bigodes; o.dim escurece (atrás)
function shnDragonHead(ctx, P, sc, t, open = 0, o = {}) {
  const w = Math.max(1.4, 2.4 * sc), D = SHN_DRG, ink = D.ink;
  const fillPath = (pts, fill, lw = w) => shnInk(ctx, pts, fill, lw);
  const strokeTaper = (pts, w0, w1, fill) => { ctx.fillStyle = ink; taper(ctx, pts, w0 + w * 1.6, w1 + w * 1.2); ctx.fill(); ctx.fillStyle = fill; taper(ctx, pts, w0, w1); ctx.fill(); };
  // a crina: mechas que saem da nuca e da bochecha e deitam para trás, ondulando
  for (let i = 4; i >= 0; i--) {
    const k = i / 4, wv = Math.sin(t * 5 + i * 1.3) * 5;
    const pts = catmullPts([P(-2, -12 + k * 22), P(-22, -16 + k * 22 + wv * 0.4), P(-44, -10 + k * 18 + wv), P(-66 - k * 6, -14 + k * 20 + wv * 1.4)], 3);
    strokeTaper(pts, 9 * sc, 0.6 * sc, i % 2 ? D.mane : D.maneShade);
  }
  // os chifres de cervo: o de lá mais escuro, atrás; o de cá na frente, com duas pontas para cima
  const antler = (dx, tone, k) => {
    const beam = catmullPts([P(dx, -17), P(dx - 12, -33), P(dx - 30, -44), P(dx - 50, -42)], 3);
    strokeTaper(beam, 5.2 * sc * k, 1.4 * sc * k, tone);
    strokeTaper(catmullPts([P(dx - 13, -32), P(dx - 12, -44), P(dx - 7, -55)], 2), 3.6 * sc * k, 1 * sc * k, tone);
    strokeTaper(catmullPts([P(dx - 30, -43), P(dx - 33, -55), P(dx - 29, -66)], 2), 3.2 * sc * k, 0.9 * sc * k, tone);
    strokeTaper(catmullPts([P(dx - 42, -43), P(dx - 50, -52)], 2), 2.4 * sc * k, 0.8 * sc * k, tone);
  };
  antler(4, D.antlerShade, 0.9);
  // a mandíbula de baixo, articulada atrás da bochecha, com a barba embaixo
  const a = open * 0.62, hx = 10, hy = 5, ca = Math.cos(a), sa = Math.sin(a);
  const J = (x, y) => P(hx + x * ca - y * sa, hy + x * sa + y * ca);
  for (let i = 0; i < 3; i++) {
    const bx = 22 + i * 8, wv = Math.sin(t * 6 + i) * 3;
    strokeTaper(catmullPts([J(bx, 10), J(bx - 6, 22 + wv), J(bx - 16, 30 + wv)], 2), 4 * sc, 0.6 * sc, D.mane);
  }
  fillPath(catmullPts([J(-6, 0), J(18, 2), J(38, 2), J(46, 5), J(42, 11), J(24, 13), J(4, 11), J(-6, 6)], 2), D.mid);
  // a boca por dentro (entre o lábio de cima e a mandíbula), a língua e as presas
  if (open > 0.05) {
    fillPath([P(14, 3), P(50, 2), J(42, 2), J(20, 2)], D.mouth, w * 0.8);
    ctx.fillStyle = D.tongue; ctx.strokeStyle = ink; ctx.lineWidth = w * 0.6;
    poly(ctx, catmullPts([J(18, 3), J(30, 5), J(40, 2 - open * 6), J(46, -2 - open * 8), J(42, 1)], 2)); ctx.fill(); ctx.stroke();
  }
  const fang = (p0, p1, p2) => { ctx.fillStyle = D.fang; ctx.strokeStyle = ink; ctx.lineWidth = w * 0.7; poly(ctx, [p0, p1, p2]); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  fang(J(38, 2), J(41, -7), J(43, 3)); fang(J(26, 2), J(28, -5), J(30, 2));
  // a cabeça de cima: testa, ponte, focinho comprido com o nariz arrebitado e o lábio
  const skull = catmullPts([P(-8, 6), P(-8, -10), P(4, -19), P(18, -21), P(30, -14), P(44, -12), P(53, -16), P(60, -10), P(58, -2), P(51, 3), P(30, 4), P(14, 4), P(2, 9)], 2);
  fillPath(skull, D.light);
  // sombra de baixo e o brilho de cima, dentro da silhueta
  ctx.save(); poly(ctx, skull); ctx.closePath(); ctx.clip();
  ctx.fillStyle = D.mid; poly(ctx, [P(-10, 0), P(60, -2), P(60, 8), P(-10, 12)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = D.spec; ctx.globalAlpha *= 0.7;
  poly(ctx, catmullPts([P(6, -17), P(20, -19), P(32, -13), P(46, -11), P(32, -10), P(18, -15)], 2)); ctx.closePath(); ctx.fill();
  ctx.restore();
  // as presas de cima, saindo do lábio
  fang(P(43, 2), P(46, 11), P(49, 2)); fang(P(31, 3), P(33, 9), P(35, 3));
  // escamas pequenas na testa e as rugas do focinho
  ctx.strokeStyle = D.shadow; ctx.lineWidth = Math.max(1, 1.2 * sc);
  for (let i = 0; i < 3; i++) { const p = P(34 + i * 5, -9); ctx.beginPath(); ctx.arc(p[0], p[1], 2.4 * sc, 0, Math.PI); ctx.stroke(); }
  // a narina em espiral
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, 1.6 * sc); ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(55, -9), P(52, -10), P(51, -7), P(54, -6)], 2)); ctx.stroke();
  // a barbatana da bochecha (orelha) e a crista da sobrancelha
  fillPath(catmullPts([P(2, -4), P(-10, -12), P(-22, -10), P(-12, -4), P(-4, 2)], 2), D.mid, w * 0.9);
  fillPath([P(10, -16), P(14, -26), P(18, -18), P(22, -27), P(25, -18), P(30, -24), P(31, -15), P(20, -14)], D.spike, w * 0.9);
  // o olho aceso: amêndoa dourada, pupila em fenda
  const e0 = P(16, -11), e1 = P(28, -12), et = P(22, -15), eb = P(22, -8);
  ctx.fillStyle = ink; poly(ctx, [P(14, -11), et, P(30, -12), eb]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = D.eye; poly(ctx, [e0, P(22, -14), e1, P(22, -9)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = ink; poly(ctx, [P(21.6, -14), P(23, -11.5), P(21.6, -9), P(20.8, -11.5)]); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const ec = P(22, -11.5), gr = ctx.createRadialGradient(ec[0], ec[1], 0, ec[0], ec[1], 12 * sc);
  gr.addColorStop(0, 'rgba(255,240,170,0.75)'); gr.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = gr; circle(ctx, ec[0], ec[1], 12 * sc); ctx.fill();
  ctx.restore();
  // o chifre de cá, por cima
  antler(-4, D.antler, 1);
  // os bigodes: duas cordas do lábio de cima que arrastam no ar
  const wh = o.whiskers || shnDragonWhiskerPath(P, sc, t);
  for (const pts of wh) {
    if (!pts || pts.length < 2) continue;
    const sm = catmullPts(pts, 2);
    ctx.fillStyle = ink; taper(ctx, sm, 3.4 * sc + 1.4, 1); ctx.fill();
    ctx.fillStyle = D.mane; taper(ctx, sm, 2.2 * sc, 0.4); ctx.fill();
  }
  if (o.dim) { ctx.save(); ctx.globalAlpha *= o.dim; ctx.fillStyle = '#06140f'; poly(ctx, skull); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
// bigodes sem corda: curvas que saem do lábio e ondulam para trás
function shnDragonWhiskerPath(P, sc, t) {
  return [0, 1].map(k => {
    const pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(P(52 - u * 96, 1 + k * 4 + u * 26 + Math.sin(t * 4 + u * 5 + k) * 10 * u)); }
    return pts;
  });
}
// cordas dos bigodes (PhysRope) guardadas num estado qualquer (o efeito): arrastam quando a cabeça se move
function shnDragonWhiskerRopes(state, P, sc, frame) {
  if (!state.wh) state.wh = [0, 1].map(() => new PhysRope(9, 120 * sc, { grav: 90, damp: 0.9, floor: -4 }));
  const anchors = [P(52, 1), P(50, 4)];
  if (state.whF !== frame) {
    const steps = state.whF === undefined ? 1 : Math.min(4, Math.max(1, frame - state.whF));
    for (let s = 0; s < steps; s++) state.wh.forEach((r, i) => r.step(anchors[i], null, true));
    state.whF = frame;
  }
  return state.wh.map((r, i) => r.pts.map((p, j) => [p[0], p[1] + Math.sin(frame * 0.15 + j * 0.7 + i) * j * 0.8]));
}

// ---------- o corpo ----------
// pts: [[x, y, u]] do rabo (u = 0) para o pescoço (u = 1); o: { wMax, back, t, spikes, legs: [{ u, far }] }
function shnDragonWidth(u, wMax) {
  const body = Math.sin(Math.min(1, u / 0.5) * Math.PI / 2);
  return wMax * (0.16 + 0.84 * body) * (u > 0.88 ? lerp(1, 0.82, (u - 0.88) / 0.12) : 1);
}
function shnDragonFrames(pts, wMax) {
  const n = pts.length;
  return pts.map((p, i) => {
    const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0) { nx = -nx; ny = -ny; }                 // a normal do dorso aponta para cima
    return { x: p[0], y: p[1], u: p[2], tx: dx / L, ty: dy / L, nx, ny, w: shnDragonWidth(p[2], wMax) };
  });
}
const shnDrgAt = (f, k) => [f.x + f.nx * f.w * k, f.y + f.ny * f.w * k];
function shnDragonBody(ctx, pts, o = {}) {
  if (pts.length < 2) return;
  const D = SHN_DRG, back = !!o.back, t = o.t || 0, wMax = o.wMax || 60;
  const F = shnDragonFrames(pts, wMax), n = F.length;
  const tone = back ? { s: D.backShadow, m: D.backMid, l: D.backLight } : { s: D.shadow, m: D.mid, l: D.light };
  const band = (k0, k1) => F.map(f => shnDrgAt(f, k0)).concat(F.map(f => shnDrgAt(f, k1)).reverse());
  // os espinhos do dorso: lâminas que deitam para trás (para o rabo), por baixo do contorno
  if (o.spikes !== false) {
    for (let i = 2; i < n - 1; i += 2) {
      const f = F[i];
      if (f.u < 0.06 || f.u > 0.97) continue;
      const L = f.w * (0.36 + 0.12 * Math.sin(i * 1.7)), b0 = shnDrgAt(f, 0.4), base = [b0[0] + f.tx * f.w * 0.16, b0[1] + f.ty * f.w * 0.16];
      const b1 = [b0[0] - f.tx * f.w * 0.26, b0[1] - f.ty * f.w * 0.26], tip = [b0[0] + f.nx * L - f.tx * L * 0.9, b0[1] + f.ny * L - f.ty * L * 0.9];
      shnInk(ctx, [base, tip, b1], back ? D.backShadow : D.spike, 2.4);
      ctx.strokeStyle = back ? D.backLight : D.spikeEdge; ctx.lineWidth = 1.4; poly(ctx, [[lerp(base[0], tip[0], 0.2), lerp(base[1], tip[1], 0.2)], tip]); ctx.stroke();
    }
  }
  // contorno e o corpo em três tons (sombra embaixo, jade no meio, luz em cima)
  const outer = F.map(f => shnDrgAt(f, 0.5 + 4 / Math.max(8, f.w))).concat(F.map(f => shnDrgAt(f, -0.5 - 4 / Math.max(8, f.w))).reverse());
  ctx.fillStyle = D.ink; poly(ctx, outer); ctx.closePath(); ctx.fill();
  ctx.fillStyle = tone.s; poly(ctx, band(0.5, -0.5)); ctx.closePath(); ctx.fill();
  ctx.fillStyle = tone.m; poly(ctx, band(0.5, -0.12)); ctx.closePath(); ctx.fill();
  ctx.fillStyle = tone.l; poly(ctx, band(0.47, 0.16)); ctx.closePath(); ctx.fill();
  // escamas em meia-lua com luz em cima e sombra embaixo, em três fileiras desencontradas, abertas para o rabo
  for (let i = 1; i < n - 1; i++) {
    const f = F[i];
    if (f.w < 9) continue;
    for (let row = 0; row < 3; row++) {
      if ((i + row) % 2) continue;
      const k = 0.32 - row * 0.24, c = shnDrgAt(f, k), r = f.w * 0.15, a = Math.atan2(-f.ty, -f.tx);
      ctx.fillStyle = row === 0 ? tone.l : tone.m; ctx.strokeStyle = back ? 'rgba(10,40,28,0.7)' : D.shadow; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(c[0], c[1], r, a - 1.35, a + 1.35); ctx.fill(); ctx.stroke();
      if (!back && row === 0) { ctx.strokeStyle = 'rgba(232,255,240,0.85)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(c[0], c[1], r * 0.62, a - 0.9, a - 0.1); ctx.stroke(); }
    }
  }
  // o brilho especular: um fio claro ao longo do dorso
  if (!back) {
    const sp = F.filter(f => f.u > 0.12 && f.u < 0.95).map(f => shnDrgAt(f, 0.36));
    if (sp.length > 2) { ctx.fillStyle = D.spec; taper(ctx, sp, 1.2, 3.2); ctx.fill(); }
  }
  // a barriga em placas, do lado de baixo
  const bel = F.map(f => shnDrgAt(f, -0.3));
  ctx.fillStyle = back ? D.bellyShade : D.belly; poly(ctx, band(-0.14, -0.47)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = back ? 'rgba(10,40,28,0.55)' : 'rgba(60,90,50,0.75)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < n - 1; i++) {
    const f = F[i];
    if (f.w < 8) continue;
    const a0 = shnDrgAt(f, -0.15), a1 = shnDrgAt(f, -0.46);
    poly(ctx, [[a0[0] - f.tx * 2, a0[1] - f.ty * 2], [a1[0] + f.tx * 2, a1[1] + f.ty * 2]]); ctx.stroke();
  }
  void bel;
  // o tufo do rabo (só no trecho que tem a ponta)
  if (F[0].u < 0.02) shnDragonTailTuft(ctx, F[0], F[Math.min(2, n - 1)], wMax, t, back);
}
function shnDragonTailTuft(ctx, f0, f1, wMax, t, back) {
  const D = SHN_DRG, dx = f0.x - f1.x, dy = f0.y - f1.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  for (let i = 0; i < 5; i++) {
    const s = (i - 2) * 0.35 + Math.sin(t * 5 + i) * 0.12, len = wMax * (1 + (2 - Math.abs(i - 2)) * 0.25);
    const ex = f0.x + (ux * Math.cos(s) - uy * Math.sin(s)) * len, ey = f0.y + (uy * Math.cos(s) + ux * Math.sin(s)) * len;
    const mx = lerp(f0.x, ex, 0.5) - uy * 8 * (i - 2), my = lerp(f0.y, ey, 0.5) + ux * 8 * (i - 2);
    const pts = catmullPts([[f0.x, f0.y], [mx, my], [ex, ey]], 3);
    ctx.fillStyle = D.ink; taper(ctx, pts, wMax * 0.22 + 2.4, 1.4); ctx.fill();
    ctx.fillStyle = back ? D.maneShade : (i % 2 ? D.mane : D.maneShade); taper(ctx, pts, wMax * 0.2, 0.4); ctx.fill();
  }
}
// uma pata: coxa saindo da barriga, joelho com chama, canela e o pé de quatro garras que abre e fecha
function shnDragonLeg(ctx, f, side, size, t, clutch, back) {
  const D = SHN_DRG, base = shnDrgAt(f, -0.3), dn = [-f.nx, -f.ny], bk = [-f.tx, -f.ty];
  const knee = [base[0] + dn[0] * size * 0.7 + bk[0] * size * 0.5, base[1] + dn[1] * size * 0.7 + bk[1] * size * 0.5];
  const ankle = [knee[0] + dn[0] * size * 0.55 - bk[0] * size * 0.45, knee[1] + dn[1] * size * 0.55 - bk[1] * size * 0.45];
  const tone = back ? D.backMid : D.mid, toneL = back ? D.backLight : D.light;
  ctx.fillStyle = D.ink; taper(ctx, [base, knee], size * 0.42 + 3, size * 0.28 + 3); ctx.fill();
  ctx.fillStyle = tone; taper(ctx, [base, knee], size * 0.42, size * 0.28); ctx.fill();
  ctx.fillStyle = toneL; taper(ctx, [[lerp(base[0], knee[0], 0.1) + f.nx * 3, lerp(base[1], knee[1], 0.1) + f.ny * 3], [lerp(base[0], knee[0], 0.8), lerp(base[1], knee[1], 0.8)]], size * 0.14, size * 0.08); ctx.fill();
  ctx.fillStyle = D.ink; taper(ctx, [knee, ankle], size * 0.3 + 3, size * 0.2 + 3); ctx.fill();
  ctx.fillStyle = tone; taper(ctx, [knee, ankle], size * 0.3, size * 0.2); ctx.fill();
  // a chama do cotovelo: mechas claras para trás
  for (let i = 0; i < 3; i++) {
    const wv = Math.sin(t * 6 + i * 1.4) * size * 0.08;
    const tip = [knee[0] + bk[0] * size * (0.5 + i * 0.12) + dn[0] * (i - 1) * size * 0.14 + wv, knee[1] + bk[1] * size * (0.5 + i * 0.12) + dn[1] * (i - 1) * size * 0.14];
    const pts = catmullPts([knee, [lerp(knee[0], tip[0], 0.5) - dn[0] * 4, lerp(knee[1], tip[1], 0.5) - dn[1] * 4], tip], 2);
    ctx.fillStyle = D.ink; taper(ctx, pts, size * 0.12 + 2, 1); ctx.fill();
    ctx.fillStyle = back ? D.maneShade : D.mane; taper(ctx, pts, size * 0.1, 0.4); ctx.fill();
  }
  // as garras: quatro dedos em leque, o gancho de marfim na ponta
  const fwd = [-bk[0], -bk[1]], spread = 0.35 + clutch * 0.35;
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) * spread, c = Math.cos(s), sn = Math.sin(s);
    const dir = [fwd[0] * c - fwd[1] * sn * side + dn[0] * 0.4, fwd[1] * c + fwd[0] * sn * side + dn[1] * 0.4];
    const L = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / L, uy = dir[1] / L;
    const toe = [ankle[0] + ux * size * 0.3, ankle[1] + uy * size * 0.3];
    ctx.fillStyle = D.ink; taper(ctx, [ankle, toe], size * 0.12 + 2, size * 0.08 + 2); ctx.fill();
    ctx.fillStyle = tone; taper(ctx, [ankle, toe], size * 0.12, size * 0.08); ctx.fill();
    const hook = [toe[0] + ux * size * 0.16 + dn[0] * size * 0.1, toe[1] + uy * size * 0.16 + dn[1] * size * 0.1];
    shnInk(ctx, [[toe[0] - uy * size * 0.05, toe[1] + ux * size * 0.05], hook, [toe[0] + uy * size * 0.05, toe[1] - ux * size * 0.05]], D.claw, 1.6);
  }
}
// o dragão inteiro num trecho: as patas de lá antes do corpo, as de cá depois; frames do corpo inteiro para achar as patas
function shnDragonRun(ctx, run, o = {}) {
  const legs = o.legs || [];
  const F = shnDragonFrames(run, o.wMax || 60);
  const at = u => { for (let i = 0; i < F.length - 1; i++) if (F[i].u <= u && F[i + 1].u >= u) return F[i]; return null; };
  for (const L of legs) { const f = at(L.u); if (f && L.far) shnDragonLeg(ctx, f, o.face || 1, (o.wMax || 60) * 0.9, o.t || 0, o.clutch || 0, true); }
  shnDragonBody(ctx, run, o);
  for (const L of legs) { const f = at(L.u); if (f && !L.far) shnDragonLeg(ctx, f, o.face || 1, (o.wMax || 60) * 0.95, o.t || 0, o.clutch || 0, !!o.back); }
}
// a cabeça presa na ponta do pescoço (último ponto do corpo), virada para onde o corpo vai
function shnDragonHeadAt(ctx, pts, sc, t, open, face, o = {}) {
  const n = pts.length, h = pts[n - 1], q = pts[Math.max(0, n - 4)];
  const ang = Math.atan2(h[1] - q[1], h[0] - q[0]), ca = Math.cos(ang), sa = Math.sin(ang);
  // de cabeça para baixo ninguém lê o rosto: o lado vira com a direção
  const side = Math.cos(ang) >= 0 ? 1 : -1;
  const P = (x, y) => [h[0] + (x * ca - y * side * sa) * sc, h[1] + (x * sa + y * side * ca) * sc];
  const wh = o.state ? shnDragonWhiskerRopes(o.state, P, sc, o.frame || 0) : null;
  shnDragonHead(ctx, P, sc, t, open, { whiskers: wh, dim: o.dim });
  void face;
}

// ---------- o dragão em C (o combo Dragão que Sobe): o corpo num arco em volta de (cx, cy) ----------
function shnDragonC(ctx, cx, cy, R, rot, open, face, t, k = 1) {
  const pts = [], n = 30;
  for (let i = 0; i <= n; i++) { const a = rot + (i / n) * Math.PI * 1.55 * open; pts.push([cx + Math.cos(a) * R * face, cy + Math.sin(a) * R, i / n]); }
  ctx.save(); ctx.globalAlpha *= k;
  shnDragonRun(ctx, pts, { wMax: R * 0.3, t, face, legs: [{ u: 0.72 }, { u: 0.42 }], clutch: 0.5 + 0.5 * Math.sin(t * 6) });
  shnDragonHeadAt(ctx, pts, R / 70, t, 0.6, face);
  ctx.restore();
}

// ---------- o Dragão de Jade (anti-aéreo): o dragão sobe em espiral em volta dele, de trás para a frente ----------
// a hélice: do chão até acima da cabeça dele, o rabo embaixo e a cabeça puxando na frente
function shnDragonHelix(cx, base, top, k, t, face) {
  const pts = [], n = 44, turns = 1.6, R = 64;
  for (let i = 0; i <= n; i++) {
    const u = i / n, lead = Math.min(1, 0.35 + k * 3.2), uu = u * lead;
    const th = uu * turns * TAU - t * 9 * 0.1 + face * 0.4, y = lerp(base, top, uu), r = R * (0.7 + 0.3 * u);
    pts.push([cx + Math.cos(th) * r * face, y + Math.sin(th) * 12, u, Math.sin(th)]);
  }
  return pts;
}
function shnDrawHelix(ctx, e, age, env, front) {
  const V = typeof G !== 'undefined' && G.views ? G.views[e.slot] : null, S = V && V.S;
  if (!S) return;
  const k = age / e.life, f = Math.sign(S.face) || 1, fade = k > 0.72 ? (1 - k) / 0.28 : 1;
  const pts = shnDragonHelix(S.hip[0], 0, S.head[1] - 70, k, age * 30, f);
  ctx.save(); ctx.globalAlpha *= fade;
  // corta em trechos de frente (sin > 0) e de trás
  let run = [];
  const flush = () => { if (run.length > 1) shnDragonRun(ctx, run, { wMax: 26, t: env.time, back: !front, face: f, spikes: true }); run = []; };
  for (const p of pts) { if ((p[3] >= 0) === front) run.push(p); else flush(); }
  flush();
  if (front) shnDragonHeadAt(ctx, pts, 0.95, env.time, 0.8, f, { state: e, frame: Math.round(age * 60) });
  ctx.restore();
}
FXD.shnDragonRiseBack = { layer: 'back', life: 0.7, draw(ctx, e, age, env) { shnDrawHelix(ctx, e, age, env, false); } };
FXD.shnDragonRise = { layer: 'front', life: 0.7, draw(ctx, e, age, env) { shnDrawHelix(ctx, e, age, env, true); } };
