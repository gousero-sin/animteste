// Desenho da Lança da Tempestade (motor 4.0). O corpo continua de traço preto: aqui ficam só os detalhes que o
// diferenciam. A lança (conto com espigão, haste de madeira escura enfaixada, bobina de cobre, guarda em asa de raio,
// alvado de aço e a folha com o raio gravado), a fita longa presa sob a guarda (corda com física desenhada como pano
// que torce), a borla dourada, a eletricidade que corre pela haste e salta para o chão quando ele carrega, a ombreira
// de lâminas, as braçadeiras com bobina de cobre, as grevas, a couraça lamelar, a tiara com a crista de raio e o lenço
// (pano físico em look.cloth). Tudo é opaco e com contorno de tinta; o brilho aditivo só vai por cima (some em palco claro).
'use strict';

const STM_PAL = {
  ink: '#120d1c', wood: '#3a2b47', woodHi: '#6a5680', wrap: '#6a46c4', wrapLo: '#3f2a86', wrapHi: '#a28af2',
  copper: '#c47a3c', copperHi: '#f2b072', copperLo: '#6e3c1c', gold: '#e9b93a', goldHi: '#fde58a', goldLo: '#946b1c',
  steel: '#b9c1d3', steelHi: '#eef2fa', steelLo: '#6f778c', plate: '#2c2358', plateHi: '#4c3f92', plateLo: '#18122f',
  lame: '#7d66c8', hot: '#fff6c8', spark: '#ffe27a', glove: '#231a31',
};
const STM_BLADE = 42;                        // folha: da base à ponta
const STM_SOCKET = 9;                        // alvado de aço entre a guarda e a folha
const STM_GUARD = STM_BLADE + STM_SOCKET;    // distância da ponta até a guarda
const STM_TIE = STM_GUARD + 9;               // onde a fita e a borla se amarram (distância da ponta)
const STM_COIL = [64, 80];                   // bobina de cobre (distância da ponta)
const STM_WRAPS = [[0.1, 0.22], [0.42, 0.58]];  // enfaixamento (fração da haste a partir do conto)
const STM_RIB_N = 12, STM_RIB_LEN = 116;     // fita da lança
const STM_FRINGE_LEN = 24;                   // borla
const STM_GROUND_REACH = 260;                // até onde o arco da carga salta para o chão
const STM_WIND = 8, STM_GUST = 10;           // sopro contínuo da tempestade na fita (u/s por quadro)

// eixo da lança: base no conto, u para a ponta, n perpendicular
function stmAxis(S) {
  if (!S.tip || !S.butt) return null;
  const bx = S.butt[0], by = S.butt[1], dx = S.tip[0] - bx, dy = S.tip[1] - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  return { bx, by, ux, uy, nx, ny, L, s: S.R.s, P: (t, o = 0) => [bx + ux * t + nx * o, by + uy * t + ny * o] };
}
// referencial do tronco: u para o pescoço, n para a frente (f = lado para onde olha)
function stmFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const stmMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// arco elétrico opaco: contorno de tinta por baixo, violeta, ouro e o miolo branco (aparece em qualquer palco)
function stmArc(ctx, pts, a = 1, w = 1) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const L = [[`rgba(18,13,28,${0.92 * a})`, 5.4], [`rgba(142,108,240,${a})`, 3.8], [`rgba(255,222,110,${a})`, 2.3], [`rgba(255,255,245,${a})`, 0.95]];
  for (const [c, lw] of L) { ctx.strokeStyle = c; ctx.lineWidth = lw * w; poly(ctx, pts); ctx.stroke(); }
  ctx.restore();
}
// estrela de faísca de quatro pontas, opaca, com contorno
function stmStar(ctx, x, y, r, a = 1, rot = 0) {
  if (a <= 0.01 || r < 0.5) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.globalAlpha *= a;
  const pts = [];
  for (let i = 0; i < 8; i++) { const k = i % 2 ? 0.28 : 1, ang = i * Math.PI / 4; pts.push([Math.cos(ang) * r * k, Math.sin(ang) * r * k]); }
  ctx.fillStyle = STM_PAL.ink; ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = STM_PAL.spark; ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, 0, 0, r * 0.22); ctx.fill();
  ctx.restore();
}

// ---------- a fita: corda com física desenhada como pano que torce ----------
function stmRibbon(ctx, pts0, s, t) {
  if (!pts0 || pts0.length < 2) return;
  const pts = catmullPts(pts0, 2), n = pts.length;
  const Lp = [], Rp = [], face = [];
  let ph = 0, pa = null;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const ang = Math.atan2(dy, dx);
    // a torção acompanha a curvatura: onde a fita dobra, ela vira e mostra o avesso
    if (pa !== null) ph += Math.atan2(Math.sin(ang - pa), Math.cos(ang - pa)) * 1.7 + 0.1;
    pa = ang;
    const c = Math.cos(ph + t * 0.06), w = lerp(10.5, 7, i / (n - 1)) * s * (0.28 + 0.72 * Math.abs(c)) / 2;
    Lp.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); Rp.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
    face.push(c >= 0);
  }
  // rabo de andorinha na ponta
  const e = pts[n - 1], q = pts[n - 2], ex = e[0] - q[0], ey = e[1] - q[1], el = Math.hypot(ex, ey) || 1;
  const tailL = [Lp[n - 1][0] + ex / el * 8 * s, Lp[n - 1][1] + ey / el * 8 * s], tailR = [Rp[n - 1][0] + ex / el * 8 * s, Rp[n - 1][1] + ey / el * 8 * s];
  const notch = [e[0] + ex / el * 2 * s, e[1] + ey / el * 2 * s];
  const outline = Lp.concat([tailL, notch, tailR], Rp.slice().reverse());
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 3 * s;
  poly(ctx, outline); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = STM_PAL.wrapLo; ctx.fill();
  for (let i = 0; i < n - 1; i++) {
    if (!face[i]) continue;
    ctx.fillStyle = STM_PAL.wrap;
    poly(ctx, [Lp[i], Lp[i + 1], Rp[i + 1], Rp[i]]); ctx.closePath(); ctx.fill();
  }
  // barra dourada na borda e o brilho do pano no lado de cima
  ctx.strokeStyle = STM_PAL.gold; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
  poly(ctx, Lp); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,180,255,0.45)'; ctx.lineWidth = 1.2 * s;
  poly(ctx, pts.map((p, i) => stmMix(p, Rp[i], 0.45))); ctx.stroke();
  ctx.restore();
}

// borla: nó dourado amarrado na haste e o tufo de fios pendurado
function stmTassel(ctx, A, fringe, s) {
  const tie = A.P(A.L - STM_TIE * s);
  if (fringe && fringe.ready) {
    const pts = catmullPts(fringe.pts, 2);
    ctx.fillStyle = STM_PAL.ink; taper(ctx, pts, 9.5 * s, 6 * s); ctx.fill();
    ctx.fillStyle = STM_PAL.gold; taper(ctx, pts, 7 * s, 4.2 * s); ctx.fill();
    ctx.strokeStyle = STM_PAL.goldLo; ctx.lineWidth = 0.9 * s;
    for (const o of [-1.6, 1.6]) {
      poly(ctx, pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [p[0] - (b[1] - a[1]) / d * o * s, p[1] + (b[0] - a[0]) / d * o * s];
      }));
      ctx.stroke();
    }
  }
  // o nó por cima da haste
  ctx.fillStyle = STM_PAL.gold; ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 1.6;
  circle(ctx, tie[0], tie[1], 4.4 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = STM_PAL.goldHi; circle(ctx, tie[0] - 1.2 * s, tie[1] - 1.2 * s, 1.5 * s); ctx.fill();
}

// ---------- a lança ----------
function stmBand(ctx, A, t0, t1, w, fill) {
  ctx.lineCap = 'butt';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = w + 2.6 * A.s;
  poly(ctx, [A.P(t0 - 0.8 * A.s), A.P(t1 + 0.8 * A.s)]); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w;
  poly(ctx, [A.P(t0), A.P(t1)]); ctx.stroke();
}
function stmPolyAx(ctx, A, list) { poly(ctx, list.map(([t, o]) => A.P(t, o))); ctx.closePath(); }

function stmBlade(ctx, A, heat, up) {
  const s = A.s, L = A.L, t0 = L - STM_BLADE * s;
  const W = [[0, 4.4], [0.12, 7.8], [0.3, 10], [0.52, 8.6], [0.78, 5], [1, 0]];
  const side = k => W.map(([u, w]) => [lerp(t0, L, u), w * k * s]);
  const left = side(1), right = side(-1).reverse();
  // as duas faces: a de cima pega luz, a de baixo é o aço fosco (dá a aresta do meio)
  ctx.lineJoin = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 3.6 * s;
  stmPolyAx(ctx, A, left.concat(right)); ctx.stroke();
  ctx.fillStyle = STM_PAL.steel; ctx.fill();
  ctx.fillStyle = STM_PAL.steelHi;
  stmPolyAx(ctx, A, (up > 0 ? left : side(-1)).concat([[L, 0], [t0, 0]])); ctx.fill();
  if (heat > 0.3) {
    ctx.save(); ctx.globalAlpha *= clamp((heat - 0.3) / 0.7, 0, 1) * 0.85;
    ctx.fillStyle = STM_PAL.hot; stmPolyAx(ctx, A, left.concat(right)); ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(30,24,50,0.55)'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
  poly(ctx, [A.P(t0 + 2 * s), A.P(L - 3 * s)]); ctx.stroke();
  // o raio gravado em ouro ao longo da aresta
  const zig = [[0.06, 0], [0.22, 2.6], [0.3, -1.4], [0.46, 1.8], [0.53, -2.2], [0.68, 0.4]].map(([u, o]) => A.P(lerp(t0, L, u), o * s));
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 3.2 * s; poly(ctx, zig); ctx.stroke();
  ctx.strokeStyle = heat > 0.3 ? STM_PAL.goldHi : STM_PAL.gold; ctx.lineWidth = 1.7 * s; poly(ctx, zig); ctx.stroke();
}

// guarda em asa de raio: duas pontas quebradas que varrem para trás, presas num colar dourado
function stmGuard(ctx, A, heat) {
  const s = A.s, g = A.L - STM_GUARD * s;
  ctx.lineJoin = 'round';
  for (const k of [1, -1]) {
    const wing = [[g + 2, 4.5], [g + 4, 11.5], [g - 2, 10], [g - 10, 19.5], [g - 5.5, 8.6], [g - 2, 4.5]].map(([t, o]) => [t + (t - g) * (s - 1), o * k * s]);
    ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 3.2 * s; stmPolyAx(ctx, A, wing); ctx.stroke();
    ctx.fillStyle = STM_PAL.gold; ctx.fill();
    ctx.strokeStyle = heat > 0.4 ? STM_PAL.hot : STM_PAL.goldHi; ctx.lineWidth = 1.2 * s;
    poly(ctx, [A.P(g + 2.4 * s, 9 * k * s), A.P(g - 1.5 * s, 8.6 * k * s), A.P(g - 7.5 * s, 15.5 * k * s)]); ctx.stroke();
  }
  // colar e alvado
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 2.6 * s;
  stmPolyAx(ctx, A, [[g - 3 * s, 5.6 * s], [g + 4 * s, 5.6 * s], [g + 4 * s, -5.6 * s], [g - 3 * s, -5.6 * s]]); ctx.stroke();
  ctx.fillStyle = STM_PAL.gold; ctx.fill();
  ctx.strokeStyle = STM_PAL.goldLo; ctx.lineWidth = 1.1 * s;
  poly(ctx, [A.P(g + 0.5 * s, 5.4 * s), A.P(g + 0.5 * s, -5.4 * s)]); ctx.stroke();
  const t1 = A.L - STM_BLADE * s;
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 2.4 * s;
  stmPolyAx(ctx, A, [[g + 4 * s, 4.3 * s], [t1 + 0.5 * s, 3.2 * s], [t1 + 0.5 * s, -3.2 * s], [g + 4 * s, -4.3 * s]]); ctx.stroke();
  ctx.fillStyle = STM_PAL.steelLo; ctx.fill();
  stmBand(ctx, A, lerp(g + 4 * s, t1, 0.5) - 1.2 * s, lerp(g + 4 * s, t1, 0.5) + 1.2 * s, 7.4 * s, STM_PAL.gold);
}

function stmShaft(ctx, A, heat, up) {
  const s = A.s, L = A.L, g = L - STM_GUARD * s;
  ctx.lineCap = 'round';
  // haste de madeira escura com o veio claro do lado da luz
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 7.8 * s; poly(ctx, [A.P(5 * s), A.P(g)]); ctx.stroke();
  ctx.strokeStyle = STM_PAL.wood; ctx.lineWidth = 5 * s; poly(ctx, [A.P(5 * s), A.P(g)]); ctx.stroke();
  ctx.strokeStyle = STM_PAL.woodHi; ctx.lineWidth = 1.3 * s; poly(ctx, [A.P(8 * s, up * 1.3 * s), A.P(g - 2 * s, up * 1.3 * s)]); ctx.stroke();
  // enfaixamento em espiral
  for (const [u0, u1] of STM_WRAPS) {
    const t0 = u0 * L, t1 = u1 * L;
    stmBand(ctx, A, t0, t1, 7.2 * s, STM_PAL.wrap);
    ctx.lineCap = 'butt'; ctx.strokeStyle = STM_PAL.wrapLo; ctx.lineWidth = 1.4 * s;
    for (let t = t0; t < t1 - 2 * s; t += 4.4 * s) { poly(ctx, [A.P(t, -3.5 * s), A.P(Math.min(t1, t + 3.2 * s), 3.5 * s)]); ctx.stroke(); }
    ctx.strokeStyle = STM_PAL.wrapHi; ctx.lineWidth = 1 * s;
    poly(ctx, [A.P(t0, up * 2.2 * s), A.P(t1, up * 2.2 * s)]); ctx.stroke();
    stmBand(ctx, A, t0 - 1 * s, t0 + 1 * s, 8 * s, STM_PAL.gold);
    stmBand(ctx, A, t1 - 1 * s, t1 + 1 * s, 8 * s, STM_PAL.gold);
  }
  // bobina de cobre: o condutor do raio (aquece com a carga)
  const c0 = L - STM_COIL[1] * s, c1 = L - STM_COIL[0] * s;
  stmBand(ctx, A, c0, c1, 8.6 * s, STM_PAL.copperLo);
  const hot = heat > 0.15 ? mixHex(STM_PAL.copperHi, STM_PAL.hot, clamp(heat, 0, 1)) : STM_PAL.copperHi;
  ctx.lineCap = 'butt'; ctx.lineWidth = 1.5 * s;
  let i = 0;
  for (let t = c0 + 0.8 * s; t < c1 - 0.4 * s; t += 2.3 * s, i++) {
    ctx.strokeStyle = i % 2 ? STM_PAL.copper : hot;
    poly(ctx, [A.P(t, -4.2 * s), A.P(t + 1 * s, 4.2 * s)]); ctx.stroke();
  }
  // conto: virola de aço e o espigão
  stmBand(ctx, A, 4 * s, 15 * s, 8 * s, STM_PAL.steel);
  ctx.strokeStyle = STM_PAL.steelHi; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
  poly(ctx, [A.P(5 * s, up * 2.2 * s), A.P(14 * s, up * 2.2 * s)]); ctx.stroke();
  ctx.lineJoin = 'round'; ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 2.2 * s;
  stmPolyAx(ctx, A, [[4 * s, 3.8 * s], [-5 * s, 0], [4 * s, -3.8 * s]]); ctx.stroke();
  ctx.fillStyle = STM_PAL.steelLo; ctx.fill();
}

// a eletricidade: arcos que correm pela haste, a faísca que desce da bobina até o conto e, carregada, os raios da ponta
function stmShaftArcs(ctx, A, heat, t, slot) {
  if (heat < 0.08) return;
  const s = A.s, L = A.L;
  const rr = rng(((t >> 1) * 31 + 7 + slot * 977) | 0);
  // em repouso só um estalo de vez em quando (perto da bobina); carregada, a haste inteira estala
  const n = heat < 0.35 ? (rr() < heat * 1.6 ? 1 : 0) : Math.round(1 + heat * 4);
  for (let i = 0; i < n; i++) {
    const u0 = heat < 0.35 ? 0.5 + rr() * 0.12 : 0.12 + rr() * 0.62, span = 0.08 + rr() * 0.2;
    const a = A.P(u0 * L, (rr() - 0.5) * 7 * s), b = A.P(Math.min(L - STM_GUARD * s, (u0 + span) * L), (rr() - 0.5) * 7 * s);
    stmArc(ctx, jagged(a, b, rr, 5, (3 + 7 * heat) * s), 0.7 + 0.3 * heat, 0.8 + 0.4 * heat);
  }
  // a faísca que corre da bobina para o conto
  const k = (t * 0.05 + slot * 0.37) % 1, tc = lerp(L - STM_COIL[0] * s, 10 * s, k);
  stmStar(ctx, ...A.P(tc, Math.sin(t * 0.9) * 2 * s), (4 + 5 * heat) * s, Math.min(1, heat * 2.2), t * 0.2);
  if (heat > 0.6) {
    const tip = A.P(L);
    for (let i = 0; i < 2; i++) {
      const ang = rr() * TAU, len = (26 + rr() * 38 * heat) * s;
      stmArc(ctx, jagged(tip, [tip[0] + Math.cos(ang) * len, tip[1] + Math.sin(ang) * len], rr, 4, 9 * s), heat, 0.75);
    }
  }
}

// carregando: a ponta mais baixa da lança descarrega no chão
function stmGroundArcs(ctx, S, A, amt, t, slot) {
  if (amt < 0.3) return;
  const low = S.tip[1] > S.butt[1] ? S.tip : S.butt, h = -low[1];
  if (h > STM_GROUND_REACH * A.s) return;
  const rr = rng(((t >> 1) * 17 + 3 + slot * 131) | 0);
  const n = amt > 0.75 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const g = [low[0] + (rr() - 0.5) * (40 + h * 0.4), 0];
    if (h > 3) stmArc(ctx, jagged(low, g, rr, 7, 10 + h * 0.08), Math.min(1, amt * 1.2), 0.85);
    stmStar(ctx, g[0], g[1] - 2, (7 + rr() * 6) * A.s, Math.min(1, amt * 1.3), rr() * 0.8);
    ctx.save(); ctx.strokeStyle = STM_PAL.spark; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let j = 0; j < 3; j++) { const ang = -Math.PI * (0.15 + rr() * 0.7), r = 8 + rr() * 14; poly(ctx, [[g[0] + Math.cos(ang) * 6, g[1] + Math.sin(ang) * 6], [g[0] + Math.cos(ang) * r, g[1] + Math.sin(ang) * r]]); ctx.stroke(); }
    ctx.restore();
  }
}

// a lança inteira; X = aparelho (fita e borla com física), ausente na lança solta do supremo
function stmSpear(ctx, S, A, X, heat, t, slot, freeRibbon) {
  const s = A.s;
  const up = A.ny < 0 ? 1 : -1;   // o lado da haste virado para cima pega a luz
  ctx.save();
  if (heat > 0.05) {
    const c = A.P(A.L - 16 * s), R = (40 + 50 * heat) * s;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R);
    gr.addColorStop(0, `rgba(255,235,140,${0.5 * heat})`); gr.addColorStop(0.45, `rgba(160,120,255,${0.22 * heat})`); gr.addColorStop(1, 'rgba(120,80,255,0)');
    ctx.fillStyle = gr; circle(ctx, c[0], c[1], R); ctx.fill();
    ctx.restore();
  }
  if (X && X.ribbon.ready) stmRibbon(ctx, X.ribbon.pts, s, t);
  else if (freeRibbon) stmRibbon(ctx, freeRibbon, s, t);
  stmShaft(ctx, A, heat, up);
  stmGuard(ctx, A, heat);
  stmBlade(ctx, A, heat, up);
  stmTassel(ctx, A, X ? X.fringe : null, s);
  stmShaftArcs(ctx, A, heat, t, slot);
  ctx.restore();
}

// gancho do desenho genérico (`look.drawSpear` no lugar de drawSpear)
function stmDrawSpear(ctx, S, view) {
  const A = stmAxis(S);
  if (!A) return;
  const X = view && view.extra && view.extra.stm ? view.extra : null;
  const zap = clamp(S.P[PX.zap], 0, 1), heat = X ? Math.max(zap, X.charge) : zap;
  stmSpear(ctx, S, A, X, heat, view ? view.t : 0, view ? view.slot || 0 : 0, null);
}

// lança solta (o arremesso do supremo e a lança cravada): fita reta ondulando para trás
const STM_FREE_P = new Float32Array(NP);
function stmFreeSpear(ctx, butt, tip, zap, frame) {
  STM_FREE_P[PX.zap] = zap;
  const S = { butt, tip, P: STM_FREE_P, R: CHARS.storm.R };
  const A = stmAxis(S);
  const tie = A.P(A.L - STM_TIE * A.s), rib = [];
  for (let i = 0; i < STM_RIB_N; i++) {
    const k = i / (STM_RIB_N - 1), d = k * STM_RIB_LEN * 0.9;
    rib.push([tie[0] - A.ux * d + A.nx * Math.sin(frame * 0.5 - k * 6) * 10 * k, tie[1] - A.uy * d + A.ny * Math.sin(frame * 0.5 - k * 6) * 10 * k + d * 0.12]);
  }
  stmSpear(ctx, S, A, null, zap, frame, 0, rib);
}

// ---------- o traje: tudo acompanha as juntas físicas, inclusive no nocaute ----------
// faixa sobre um segmento (braçadeira, greva): contorno, placa e os frisos
function stmSeg(ctx, a, b, u0, u1, w, fill) {
  const p0 = stmMix(a, b, u0), p1 = stmMix(a, b, u1);
  ctx.lineCap = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = w + 3.4; poly(ctx, [p0, p1]); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, [p0, p1]); ctx.stroke();
}
function stmRing(ctx, a, b, u, w, color, lw = 2.4) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, p = stmMix(a, b, u);
  ctx.lineCap = 'butt'; ctx.strokeStyle = color; ctx.lineWidth = lw;
  poly(ctx, [[p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny]]); ctx.stroke();
}

// braçadeira de aço com a bobina de cobre (os anéis acendem com a carga)
function stmBracer(ctx, S, e, h, back, heat) {
  const s = S.R.s, lw = S.R.lw, a = S[e], b = S[h];
  stmSeg(ctx, a, b, 0.42, 0.86, lw + 3 * s, back ? STM_PAL.steelLo : STM_PAL.steel);
  stmRing(ctx, a, b, 0.42, lw + 5 * s, STM_PAL.gold, 2.6 * s);
  stmRing(ctx, a, b, 0.86, lw + 5 * s, STM_PAL.gold, 2.6 * s);
  const hot = heat > 0.15 ? mixHex(STM_PAL.copperHi, STM_PAL.hot, clamp(heat, 0, 1)) : (back ? STM_PAL.copper : STM_PAL.copperHi);
  for (let i = 0; i < 4; i++) stmRing(ctx, a, b, 0.53 + i * 0.07, lw + 3.4 * s, i % 2 ? STM_PAL.copperLo : hot, 2.2 * s);
  // a mão: luva escura com a placa dos nós dos dedos
  ctx.fillStyle = STM_PAL.glove; ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 1.8;
  circle(ctx, b[0], b[1], lw * 0.62); ctx.fill(); ctx.stroke();
  const dx = b[0] - a[0], dy = b[1] - a[1];
  ctx.strokeStyle = back ? STM_PAL.steelLo : STM_PAL.steel; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(b[0], b[1], lw * 0.42, Math.atan2(dy, dx) - 0.9, Math.atan2(dy, dx) + 0.9); ctx.stroke();
}

// greva lamelar e a joelheira
function stmGreave(ctx, S, kn, ft, back) {
  const s = S.R.s, lw = S.R.lw, k = S[kn], f = S[ft];
  stmSeg(ctx, k, f, 0.36, 0.84, lw + 2.6 * s, back ? STM_PAL.plateLo : STM_PAL.plate);
  for (const u of [0.52, 0.68]) stmRing(ctx, k, f, u, lw + 2.6 * s, back ? '#3a2f6e' : STM_PAL.lame, 1.4 * s);
  stmRing(ctx, k, f, 0.36, lw + 4.4 * s, STM_PAL.gold, 2.4 * s);
  ctx.fillStyle = back ? STM_PAL.steelLo : STM_PAL.steel; ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 1.6;
  circle(ctx, k[0], k[1], lw * 0.5); ctx.fill(); ctx.stroke();
}

// couraça lamelar no peito, com a borda dourada, rebites e o raio no meio; o cinto com a fivela
function stmTorso(ctx, S, heat) {
  const R = S.R, s = R.s, Fr = stmFrame(S), w = R.tw * 0.66;
  const U = (u, k) => { const p = stmMix(S.hip, S.neck, u); return [p[0] + Fr.nx * w * k, p[1] + Fr.ny * w * k]; };
  const shape = [U(0.3, -0.95), U(0.62, -1.12), U(0.86, -1.04), U(0.98, -0.7), U(0.98, 0.76), U(0.86, 1.12), U(0.62, 1.2), U(0.3, 1), U(0.2, 0.05)];
  ctx.lineJoin = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 4.2; poly(ctx, shape); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = STM_PAL.plate; ctx.fill();
  ctx.fillStyle = STM_PAL.plateLo; poly(ctx, [U(0.3, -0.95), U(0.62, -1.12), U(0.86, -1.04), U(0.98, -0.7), U(0.98, -0.2), U(0.24, -0.25)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = STM_PAL.plateHi; poly(ctx, [U(0.36, 0.62), U(0.62, 0.9), U(0.86, 0.86), U(0.95, 0.62), U(0.6, 0.6)]); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'butt';
  for (const u of [0.42, 0.54, 0.66, 0.78]) {
    ctx.strokeStyle = STM_PAL.lame; ctx.lineWidth = 1.3;
    poly(ctx, [U(u, -1.02), U(u, 1.12)]); ctx.stroke();
    ctx.fillStyle = STM_PAL.gold;
    for (const k of [-0.62, 0.62]) { const p = U(u + 0.05, k); circle(ctx, p[0], p[1], 1.25 * s); ctx.fill(); }
  }
  ctx.strokeStyle = STM_PAL.gold; ctx.lineWidth = 1.7; poly(ctx, shape); ctx.closePath(); ctx.stroke();
  // o raio no peito
  const c = U(0.62, 0.18), z = 8.5 * s, ux = Fr.ux, uy = Fr.uy, nx = Fr.nx, ny = Fr.ny;
  const B = (x, y) => [c[0] + nx * x * z + ux * -y * z, c[1] + ny * x * z + uy * -y * z];
  const bolt = [B(0.35, -1.25), B(-0.45, 0.05), B(0.02, 0.05), B(-0.35, 1.25), B(0.55, -0.2), B(0.08, -0.2)];
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 2.4; poly(ctx, bolt); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = heat > 0.4 ? STM_PAL.hot : STM_PAL.spark; ctx.fill();
  // cinto e fivela
  const b0 = U(0.1, -1.18), b1 = U(0.1, 1.2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 10.5 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = STM_PAL.wrapLo; ctx.lineWidth = 7.4 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = STM_PAL.wrap; ctx.lineWidth = 2.4 * s; poly(ctx, [U(0.13, -1.1), U(0.13, 1.12)]); ctx.stroke();
  const k = U(0.1, 0.6);
  ctx.fillStyle = STM_PAL.gold; ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 1.6;
  circle(ctx, k[0], k[1], 5.2 * s); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = STM_PAL.goldLo; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(k[0], k[1], 2.6 * s, 0.4, 4.6); ctx.stroke();
}

// lenço enrolado no pescoço (as pontas são o pano físico do look.cloth)
function stmCollar(ctx, S) {
  const R = S.R, s = R.s, a = stmMix(S.neck, S.head, 0.06), b = stmMix(S.neck, S.hip, 0.05);
  ctx.lineCap = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = R.tw + 6.5 * s; poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = STM_PAL.wrap; ctx.lineWidth = R.tw + 3.2 * s; poly(ctx, [a, b]); ctx.stroke();
  const Fr = stmFrame(S), m = stmMix(a, b, 0.5);
  ctx.strokeStyle = STM_PAL.wrapLo; ctx.lineWidth = 1.6 * s;
  for (const o of [-0.4, 0.3]) {
    const p = [m[0] + Fr.ux * o * 5 * s, m[1] + Fr.uy * o * 5 * s];
    poly(ctx, [[p[0] - Fr.nx * 7 * s, p[1] - Fr.ny * 7 * s], [p[0] + Fr.nx * 8 * s + Fr.ux * 2 * s, p[1] + Fr.ny * 8 * s + Fr.uy * 2 * s]]); ctx.stroke();
  }
  ctx.strokeStyle = STM_PAL.gold; ctx.lineWidth = 1.5 * s;
  poly(ctx, [[b[0] - Fr.nx * 10 * s, b[1] - Fr.ny * 10 * s], [b[0] + Fr.nx * 10 * s, b[1] + Fr.ny * 10 * s]]); ctx.stroke();
}

// tiara de aço com a placa da testa, a crista em forma de raio e o olho aceso
function stmHead(ctx, S, heat, t) {
  const R = S.R, s = R.s, hr = R.hr, H = S.head, f = Math.sign(S.face) || 1, fa = Math.max(0.25, Math.abs(S.face));
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f;   // para a frente do rosto
  const At = (x, y) => [H[0] + fx * x * hr + ux * y * hr, H[1] + fy * x * hr + uy * y * hr];
  // olho: fenda acesa sob a tiara
  const E = At(0.52 * fa, -0.06);
  ctx.lineCap = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 5;
  poly(ctx, [[E[0] - fx * 5 * s, E[1] - fy * 5 * s], [E[0] + fx * 4 * s, E[1] + fy * 4 * s]]); ctx.stroke();
  const blink = Math.sin(t * 0.07 + 2.3) > 0.97 ? 0.3 : 1;
  ctx.strokeStyle = heat > 0.5 ? '#ffffff' : STM_PAL.spark; ctx.lineWidth = 2.4 * blink;
  poly(ctx, [[E[0] - fx * 4 * s, E[1] - fy * 4 * s], [E[0] + fx * 3 * s, E[1] + fy * 3 * s]]); ctx.stroke();
  // a faixa da tiara de lado a lado
  const b0 = At(-0.95 * fa, 0.26), b1 = At(0.97 * fa, 0.26);
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 8 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = STM_PAL.plateHi; ctx.lineWidth = 5.2 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = STM_PAL.gold; ctx.lineWidth = 1.2 * s; poly(ctx, [At(-0.95 * fa, 0.15), At(0.97 * fa, 0.15)]); ctx.stroke();
  // a crista: um raio dourado que sobe da testa e varre para trás
  const crest = [[0.58, 0.32], [0.24, 1.0], [0.42, 0.98], [0.02, 1.72], [0.08, 1.12], [-0.12, 1.15], [0.28, 0.32]].map(([x, y]) => At(x * (0.55 + 0.45 * fa), y));
  ctx.lineJoin = 'round';
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 3.4 * s; poly(ctx, crest); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = heat > 0.5 ? STM_PAL.goldHi : STM_PAL.gold; ctx.fill();
  ctx.strokeStyle = STM_PAL.goldHi; ctx.lineWidth = 1.1 * s; poly(ctx, [At(0.46 * fa, 0.42), At(0.2 * fa, 0.98), At(0.05 * fa, 1.5)]); ctx.stroke();
  // a placa da testa
  const p = At(0.64 * fa, 0.26), w = 6.4 * s * (0.5 + 0.5 * fa), h = 5.6 * s;
  const plate = [[p[0] - fx * w - ux * h, p[1] - fy * w - uy * h], [p[0] + fx * w - ux * h, p[1] + fy * w - uy * h], [p[0] + fx * w + ux * h, p[1] + fy * w + uy * h], [p[0] - fx * w + ux * h, p[1] - fy * w + uy * h]];
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 3; poly(ctx, plate); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = STM_PAL.steel; ctx.fill();
  ctx.strokeStyle = STM_PAL.gold; ctx.lineWidth = 1.2; ctx.stroke();
}

// ombreira de três lâminas sobre o braço da frente: placas em faixa que descem pelo braço (não um disco no ombro), mais
// largas do lado de fora, com a crista dourada que sobe acima da linha do ombro; assim, de perfil, ela lê como ombro e
// não como peça do peito
function stmPauldron(ctx, S) {
  const R = S.R, s = R.s, sh = S.sh, e = S.eF;
  let ax = e[0] - sh[0], ay = e[1] - sh[1];
  const d = Math.hypot(ax, ay) || 1; ax /= d; ay /= d;
  let px = -ay, py = ax;
  if (py > 0) { px = -px; py = -py; }   // o lado de fora da ombreira é o de cima
  const A = (t, o) => [sh[0] + (ax * t + px * o) * s, sh[1] + (ay * t + py * o) * s];
  ctx.lineJoin = 'round';
  const fills = [STM_PAL.steel, '#9aa2b6', STM_PAL.steelLo];
  // da de baixo para a de cima: cada lâmina cobre a seguinte
  for (let i = 2; i >= 0; i--) {
    const t0 = 5 + i * 6.5, t1 = t0 + 11, wo = 13 - i * 1.6, wi = 6.5 - i * 0.8;
    const lame = [A(t0, -wi), A(t0 - 1.5, wo * 0.55), A(t0 + 1, wo), A(t1, wo + 1.5), A(t1 + 1.5, wo * 0.4), A(t1, -wi)];
    ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 4; poly(ctx, lame); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = fills[i]; ctx.fill();
    ctx.strokeStyle = STM_PAL.gold; ctx.lineWidth = 1.4; poly(ctx, [A(t1, wo + 1.5), A(t1 + 1.5, wo * 0.4), A(t1, -wi)]); ctx.stroke();
  }
  // crista: aba de aço levantada na borda de fora da lâmina de cima, com o fio dourado e o rebite de raio
  const fin = [A(2, 9), A(1, 15), A(7, 19), A(15, 16.5), A(15, 12)];
  ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 3.6; poly(ctx, fin); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = STM_PAL.steelHi; ctx.fill();
  ctx.strokeStyle = STM_PAL.gold; ctx.lineWidth = 1.6; poly(ctx, [A(1, 15), A(7, 19), A(15, 16.5)]); ctx.stroke();
  const r = A(10, 4);
  ctx.fillStyle = STM_PAL.gold; ctx.strokeStyle = STM_PAL.ink; ctx.lineWidth = 1.4;
  circle(ctx, r[0], r[1], 2.6 * s); ctx.fill(); ctx.stroke();
}

// ---------- aparelho: a fita e a borla presas à lança, a carga que esquenta tudo ----------
// O `attach` roda antes de a vista existir por inteiro: tudo nasce no primeiro passo.
function stmAttach() {
  const ribbon = new PhysRope(STM_RIB_N, STM_RIB_LEN, { grav: 760, damp: 0.955, floor: -2 });
  const fringe = new PhysRope(4, STM_FRINGE_LEN, { grav: 1400, damp: 0.93, floor: -2 });
  let time = 0, seen = false;
  const X = {
    stm: true, ribbon, fringe, charge: 0,
    step(F, T, S, live) {
      if (live) time += DT;
      const A = stmAxis(S);
      // lança fora da mão (arremesso, desarme): a fita some junto e renasce presa quando ela volta
      if (!A) { seen = false; return; }
      if (!seen) { ribbon.ready = false; fringe.ready = false; seen = true; }
      const tie = A.P(A.L - STM_TIE * A.s);
      ribbon.step(tie, null, live);
      fringe.step(tie, null, live);
      if (!live) return;
      const f = Math.sign(S.face) || 1;
      // o vento da tempestade sopra para trás em rajadas: a fita nunca pende reta
      ribbon.kick(tie[0], tie[1], -f * (STM_WIND + Math.sin(time * 4.3) * STM_GUST), -6 + Math.sin(time * 6.1) * 14, 300);
      const charging = F && F.chargeT > 0 && F.st === 'attack';
      X.charge = approach(X.charge, charging ? 1 : 0, charging ? 0.08 : 0.05);
    },
    hit(e, dmg) {
      ribbon.kick(e.px, e.py, (e.dir || 1) * dmg * 9, -dmg * 5, 240);
      fringe.kick(e.px, e.py, (e.dir || 1) * dmg * 6, -dmg * 4, 200);
    },
  };
  return X;
}

Object.assign(CHAR_DEFS.storm.look, {
  attach: stmAttach,
  drawSpear: stmDrawSpear,
  // sobre o corpo (o braço de trás já está desenhado): grevas, braçadeira de trás, couraça, lenço e a cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const X = view && view.extra && view.extra.stm ? view.extra : null;
    const heat = Math.max(clamp(S.P[PX.zap], 0, 1), X ? X.charge : 0), t = view ? view.t : 0;
    ctx.save();
    ctx.globalAlpha *= vis;
    stmGreave(ctx, S, 'kB', 'fB', true);
    stmBracer(ctx, S, 'eB', 'hB', true, heat);
    stmGreave(ctx, S, 'kF', 'fF', false);
    stmTorso(ctx, S, heat);
    stmCollar(ctx, S);
    stmHead(ctx, S, heat, t);
    ctx.restore();
  },
  // na frente do braço da frente: braçadeira, ombreira e, carregando, os raios que saltam para o chão
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const X = view && view.extra && view.extra.stm ? view.extra : null;
    const zap = clamp(S.P[PX.zap], 0, 1), heat = Math.max(zap, X ? X.charge : 0);
    ctx.save();
    ctx.globalAlpha *= vis;
    stmBracer(ctx, S, 'eF', 'hF', false, heat);
    stmPauldron(ctx, S);
    const A = stmAxis(S);
    if (A) stmGroundArcs(ctx, S, A, Math.max(X ? X.charge : 0, zap >= 0.99 ? 0.5 : 0), view ? view.t : 0, view ? view.slot || 0 : 0);
    ctx.restore();
  },
});
