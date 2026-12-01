// Desenho da Lança da Tempestade (motor 4.5): o corpo, as peças, a lança e o HUD.
// O corpo continua de traço preto por baixo; por cima vão a calça escura com GREVAS e a SOLA DE CORDA, a COURAÇA
// LAMELAR curta com o raio no peito, o cinto, os braços de pele com BRAÇADEIRAS DE COBRE, a OMBREIRA de três lâminas só
// no braço da frente, o lenço roxo no pescoço (as pontas e o saiote são pano físico), o rosto de pele e a TIARA com a
// CRISTA EM RAIO. A LANÇA tem peso: conto de bronze em espigão, haste de freixo escuro que VERGA, dois enfaixes, a
// BOBINA DE COBRE de quatro voltas (uma fagulha corre em cada volta acesa, presa ao cobre: uma volta por 25 de Carga),
// a guarda em ASA DE RAIO, o alvado de aço e a folha longa com o raio em ouro. Sob a guarda, a BORLA de crina índigo.
// Tudo opaco e com contorno de tinta (#140c2a); o brilho aditivo só vai por cima: lê no palco escuro e no claro.
// HUD: as quatro voltas da bobina em pé e o triângulo que aponta para quem é o ponto mais alto.
'use strict';

const LNC_PAL = {
  ink: '#140c2a', wood: '#2a1d14', woodHi: '#6b4a34', wrap: '#6a46c4', wrapLo: '#3f2a86', wrapHi: '#a892f5',
  copper: '#c8773a', copperHi: '#f4b578', copperLo: '#6e3c1c', gold: '#f5d45a', goldHi: '#fff3b0', goldLo: '#9a7420',
  steel: '#b6c6d6', steelHi: '#f1f6fb', steelLo: '#3f7397', plate: '#22202b', plateHi: '#45405c', plateLo: '#15131c',
  lame: '#7b52d6', skin: '#d2b08f', skinLo: '#a8825f', pano: '#2b2536', panoLo: '#1b1724', corda: '#cdb589', cordaLo: '#8c744a',
  crina: '#3b2f96', crinaHi: '#6a5ad0', hot: '#fff6cf', hair: '#17131f',
};
const LNC_BOBINA = [LNC_NO + 6, LNC_NO + 38];       // a bobina: quatro voltas (distância da ponta)
const LNC_ENFAIXES = [[0.1, 0.2], [0.36, 0.5]];     // fração da haste a partir do conto

const lncMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function lncFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// traço com contorno de tinta (membros, faixas)
function lncTraco(ctx, pts, w, fill, edge = LNC_PAL.ink, ew = 3.2) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = edge; ctx.lineWidth = w + ew; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
// anel atravessado num segmento (frisos, voltas de cobre)
function lncAnel(ctx, a, b, u, w, color, lw = 2.4) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, p = lncMix(a, b, u);
  ctx.lineCap = 'butt'; ctx.strokeStyle = color; ctx.lineWidth = lw;
  poly(ctx, [[p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny]]); ctx.stroke();
}
// arco elétrico opaco: contorno de tinta, borda ouro, miolo branco
function lncArco(ctx, pts, a = 1, w = 1) {
  if (a <= 0.01) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [c, lw] of [[`rgba(20,12,42,${0.9 * a})`, 5], [`rgba(245,212,90,${a})`, 3], [`rgba(255,255,248,${a})`, 1.1]]) { ctx.strokeStyle = c; ctx.lineWidth = lw * w; poly(ctx, pts); ctx.stroke(); }
  ctx.restore();
}
// fagulha de quatro pontas, opaca, com contorno
function lncFagulha(ctx, x, y, r, a = 1, rot = 0) {
  if (a <= 0.01 || r < 0.4) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a;
  const pts = [];
  for (let i = 0; i < 8; i++) { const k = i % 2 ? 0.3 : 1, ang = i * Math.PI / 4; pts.push([Math.cos(ang) * r * k, Math.sin(ang) * r * k]); }
  ctx.lineJoin = 'round';
  lncFill(ctx, pts, LNC_PAL.gold, LNC_PAL.ink, 2);
  ctx.fillStyle = '#ffffff'; circle(ctx, 0, 0, r * 0.24); ctx.fill();
  ctx.restore();
}
function lncBrilho(ctx, p, R, a, rgb = '255,225,110') {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(0.5, `rgba(150,120,255,${0.2 * a})`); g.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = g; circle(ctx, p[0], p[1], R); ctx.fill();
  ctx.restore();
}

// ---------- a lança ----------
function lncFaixa(ctx, A, t0, t1, w, fill) {
  ctx.lineCap = 'butt';
  ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = w + 2.6 * A.s; poly(ctx, [A.P(t0 - 0.8 * A.s), A.P((t0 + t1) / 2), A.P(t1 + 0.8 * A.s)]); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; poly(ctx, [A.P(t0), A.P((t0 + t1) / 2), A.P(t1)]); ctx.stroke();
}
const lncPolyEixo = (ctx, A, list) => { poly(ctx, list.map(([t, o]) => A.P(t, o))); ctx.closePath(); };

function lncHaste(ctx, A, up) {
  const s = A.s, L = A.L, g = L - LNC_GUARDA * s, pts = [];
  for (let i = 0; i <= 10; i++) pts.push(A.P(lerp(8 * s, g, i / 10)));
  lncTraco(ctx, pts, 5.4 * s, LNC_PAL.wood, LNC_PAL.ink, 2.8 * s);
  // o veio claro do lado da luz
  ctx.strokeStyle = LNC_PAL.woodHi; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
  poly(ctx, pts.map((p, i) => A.P(lerp(10 * s, g - 2 * s, i / 10), up * 1.5 * s))); ctx.stroke();
  // dois enfaixes de pano roxo com virola dourada
  for (const [u0, u1] of LNC_ENFAIXES) {
    const t0 = u0 * L, t1 = u1 * L;
    lncFaixa(ctx, A, t0, t1, 7.4 * s, LNC_PAL.wrap);
    ctx.lineCap = 'butt'; ctx.strokeStyle = LNC_PAL.wrapLo; ctx.lineWidth = 1.4 * s;
    for (let t = t0 + 1.5 * s; t < t1 - 2 * s; t += 4.6 * s) { poly(ctx, [A.P(t, -3.6 * s), A.P(Math.min(t1, t + 3.2 * s), 3.6 * s)]); ctx.stroke(); }
    ctx.strokeStyle = LNC_PAL.wrapHi; ctx.lineWidth = 1 * s; poly(ctx, [A.P(t0 + s, up * 2.3 * s), A.P((t0 + t1) / 2, up * 2.3 * s), A.P(t1 - s, up * 2.3 * s)]); ctx.stroke();
    lncFaixa(ctx, A, t0 - 1.1 * s, t0 + 1.1 * s, 8.4 * s, LNC_PAL.gold);
    lncFaixa(ctx, A, t1 - 1.1 * s, t1 + 1.1 * s, 8.4 * s, LNC_PAL.gold);
  }
  // conto de bronze: virola larga, anel e o espigão
  lncFaixa(ctx, A, 5 * s, 18 * s, 8.6 * s, LNC_PAL.copper);
  ctx.strokeStyle = LNC_PAL.copperHi; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round'; poly(ctx, [A.P(6 * s, up * 2.4 * s), A.P(17 * s, up * 2.4 * s)]); ctx.stroke();
  lncFaixa(ctx, A, 16.5 * s, 19.5 * s, 10.4 * s, LNC_PAL.copperLo);
  ctx.lineJoin = 'round'; lncPolyEixo(ctx, A, [[5 * s, 4.2 * s], [-7 * s, 0], [5 * s, -4.2 * s]]);
  ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 2.4 * s; ctx.stroke(); ctx.fillStyle = LNC_PAL.copper; ctx.fill();
  ctx.strokeStyle = LNC_PAL.copperHi; ctx.lineWidth = 1 * s; poly(ctx, [A.P(4 * s, up * 2 * s), A.P(-4 * s, up * 0.4 * s)]); ctx.stroke();
}

// a bobina de cobre: quatro voltas; cada volta acesa (25 de Carga) tem uma fagulha que corre nela, presa ao cobre
function lncBobina(ctx, A, q, t, slot) {
  const s = A.s, L = A.L, c0 = L - LNC_BOBINA[1] * s, c1 = L - LNC_BOBINA[0] * s, w = (c1 - c0) / 4, lit = Math.floor(clamp(q, 0, 100) / 25 + 1e-6);
  lncFaixa(ctx, A, c0 - s, c1 + s, 7 * s, LNC_PAL.copperLo);
  for (let i = 0; i < 4; i++) {
    // conta do conto para a guarda: a primeira volta acesa é a de trás (a carga sobe para a ponta)
    const on = i < lit, m = c0 + w * (i + 0.5), part = !on && i === lit ? (q - lit * 25) / 25 : 0;
    const col = on ? LNC_PAL.copperHi : part > 0.05 ? mixHex(LNC_PAL.copper, LNC_PAL.copperHi, part) : LNC_PAL.copper;
    ctx.lineCap = 'round';
    ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 5.6 * s; poly(ctx, [A.P(m - 1.6 * s, -5.6 * s), A.P(m + 1.6 * s, 5.6 * s)]); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3.4 * s; poly(ctx, [A.P(m - 1.6 * s, -5.4 * s), A.P(m + 1.6 * s, 5.4 * s)]); ctx.stroke();
    if (on) {
      ctx.strokeStyle = LNC_PAL.hot; ctx.lineWidth = 1.1 * s; poly(ctx, [A.P(m - 1.2 * s, -3.6 * s), A.P(m + 0.4 * s, 1.2 * s)]); ctx.stroke();
      // a fagulha vai e volta ao longo da volta (nunca sai do cobre)
      const o = Math.sin(t * 0.34 + i * 1.9 + slot) * 5 * s, p = A.P(m + o * 0.28, o);
      lncFagulha(ctx, p[0], p[1], (3.2 + 0.8 * Math.sin(t * 0.9 + i)) * s, 1, t * 0.2 + i);
    }
  }
}

// guarda em asa de raio (o gancho dos golpes de puxar): duas asas quebradas varrendo para trás, num colar dourado
function lncGuardaAsa(ctx, A, heat) {
  const s = A.s, g = A.L - LNC_GUARDA * s;
  ctx.lineJoin = 'round';
  for (const k of [1, -1]) {
    const asa = [[2, 4.6], [5, 12.5], [-1, 10.6], [-12, 22], [-6, 9], [-2.5, 4.6]].map(([t, o]) => [g + t * s, o * k * s]);
    lncPolyEixo(ctx, A, asa);
    ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 3.2 * s; ctx.stroke(); ctx.fillStyle = LNC_PAL.gold; ctx.fill();
    ctx.strokeStyle = heat > 0.4 ? LNC_PAL.hot : LNC_PAL.goldHi; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
    poly(ctx, [A.P(g + 3 * s, 9.6 * k * s), A.P(g - 1.5 * s, 9 * k * s), A.P(g - 9 * s, 17.5 * k * s)]); ctx.stroke();
  }
  lncPolyEixo(ctx, A, [[g - 3.4 * s, 5.8 * s], [g + 4 * s, 5.8 * s], [g + 4 * s, -5.8 * s], [g - 3.4 * s, -5.8 * s]]);
  ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 2.6 * s; ctx.stroke(); ctx.fillStyle = LNC_PAL.gold; ctx.fill();
  ctx.strokeStyle = LNC_PAL.goldLo; ctx.lineWidth = 1.1 * s; poly(ctx, [A.P(g + 0.4 * s, 5.4 * s), A.P(g + 0.4 * s, -5.4 * s)]); ctx.stroke();
  // alvado de aço
  const t1 = A.L - LNC_LAMINA * s;
  lncPolyEixo(ctx, A, [[g + 4 * s, 4.4 * s], [t1 + 0.6 * s, 3.3 * s], [t1 + 0.6 * s, -3.3 * s], [g + 4 * s, -4.4 * s]]);
  ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 2.4 * s; ctx.stroke(); ctx.fillStyle = LNC_PAL.steelLo; ctx.fill();
}

// a folha longa: duas faces (a de cima pega luz), a aresta e o raio em ouro; a ponta acende com a Carga
function lncFolha(ctx, A, heat, up) {
  const s = A.s, L = A.L, t0 = L - LNC_LAMINA * s;
  const W = [[0, 4.2], [0.1, 7.4], [0.28, 9.6], [0.5, 8.4], [0.78, 4.8], [1, 0]];
  const lado = k => W.map(([u, w]) => [lerp(t0, L, u), w * k * s]);
  const esq = lado(1), dir = lado(-1).reverse();
  ctx.lineJoin = 'round';
  lncPolyEixo(ctx, A, esq.concat(dir));
  ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 3.6 * s; ctx.stroke(); ctx.fillStyle = LNC_PAL.steel; ctx.fill();
  ctx.fillStyle = LNC_PAL.steelHi; lncPolyEixo(ctx, A, (up > 0 ? esq : lado(-1)).concat([[L, 0], [t0, 0]])); ctx.fill();
  if (heat > 0.2) { ctx.save(); ctx.globalAlpha *= clamp((heat - 0.2) / 0.8, 0, 1) * 0.8; ctx.fillStyle = LNC_PAL.hot; lncPolyEixo(ctx, A, esq.concat(dir)); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = 'rgba(20,12,42,0.5)'; ctx.lineWidth = 1 * s; ctx.lineCap = 'round'; poly(ctx, [A.P(t0 + 2 * s), A.P(L - 3 * s)]); ctx.stroke();
  const zig = [[0.06, 0], [0.22, 2.6], [0.3, -1.4], [0.46, 1.8], [0.53, -2.2], [0.7, 0.4]].map(([u, o]) => A.P(lerp(t0, L, u), o * s));
  ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 3.2 * s; poly(ctx, zig); ctx.stroke();
  ctx.strokeStyle = heat > 0.3 ? LNC_PAL.goldHi : LNC_PAL.gold; ctx.lineWidth = 1.7 * s; poly(ctx, zig); ctx.stroke();
}

// a borla: crina índigo com fios de cobre, amarrada num nó dourado sob a guarda; em Ponta Viva estala entre os fios
function lncBorlaDraw(ctx, A, ex, t) {
  const s = A.s, no = A.P(A.L - LNC_NO * s);
  if (ex) {
    for (let i = 0; i < ex.borla.length; i++) {
      const r = ex.borla[i];
      if (!r.ready) continue;
      const pts = catmullPts(r.pts, 2);
      ctx.fillStyle = LNC_PAL.ink; taper(ctx, pts, 5.6 * s, 2.4 * s); ctx.fill();
      ctx.fillStyle = i % 2 ? LNC_PAL.crinaHi : LNC_PAL.crina; taper(ctx, pts, 3.6 * s, 1 * s); ctx.fill();
      if (i % 2 === 0) { ctx.strokeStyle = LNC_PAL.copperHi; ctx.lineWidth = 0.9 * s; ctx.lineCap = 'round'; poly(ctx, pts.slice(1)); ctx.stroke(); }
    }
    if (ex.viva > 0.5) {
      const rr = rng(((t >> 1) * 13 + 5) | 0);
      for (let k = 0; k < 2; k++) {
        const a = ex.borla[Math.floor(rr() * ex.borla.length)], b = ex.borla[Math.floor(rr() * ex.borla.length)];
        if (a !== b && a.ready && b.ready) lncArco(ctx, jagged(a.pts[a.n - 1], b.pts[b.n - 2], rr, 3, 4 * s), 0.9, 0.5);
      }
    }
  } else {
    // sem aparelho (lança solta de cena): a crina pende reta
    for (let i = 0; i < 5; i++) { const x = no[0] + (i - 2) * 2.4 * s; lncTraco(ctx, [no, [x, Math.min(-1, no[1] + 30 * s)]], 2.6 * s, i % 2 ? LNC_PAL.crinaHi : LNC_PAL.crina, LNC_PAL.ink, 1.6 * s); }
  }
  ctx.fillStyle = LNC_PAL.gold; ctx.strokeStyle = LNC_PAL.ink; ctx.lineWidth = 1.6; circle(ctx, no[0], no[1], 4.2 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = LNC_PAL.goldHi; circle(ctx, no[0] - 1.1 * s, no[1] - 1.1 * s, 1.4 * s); ctx.fill();
}

// a lança inteira. o: { q (Carga mostrada), viva, zap (faísca da pose), t, slot, ex (aparelho) }
function lncLanca(ctx, A, o) {
  const s = A.s, up = A.ny < 0 ? 1 : -1, q = o.q === undefined ? 20 : o.q, viva = o.viva || 0, heat = Math.max(viva * 0.75, (o.zap || 0) * 0.6, clamp((q - 25) / 150, 0, 0.4));
  ctx.save();
  if (heat > 0.05) lncBrilho(ctx, A.P(A.L - 18 * s), (34 + 46 * heat) * s, heat);
  lncHaste(ctx, A, up);
  lncBobina(ctx, A, q, o.t || 0, o.slot || 0);
  lncGuardaAsa(ctx, A, heat);
  lncFolha(ctx, A, heat, up);
  lncBorlaDraw(ctx, A, o.ex || null, o.t || 0);
  // Ponta Viva: a folha zumbe — dois estalos curtos saem da ponta
  if (viva > 0.5) {
    const rr = rng((((o.t || 0) >> 1) * 29 + 3 + (o.slot || 0) * 71) | 0), tip = A.P(A.L);
    for (let i = 0; i < 2; i++) { const ang = rr() * TAU, len = (14 + rr() * 20) * s; lncArco(ctx, jagged(tip, [tip[0] + Math.cos(ang) * len, tip[1] + Math.sin(ang) * len], rr, 3, 6 * s), 0.9, 0.6); }
  }
  ctx.restore();
}
// gancho do desenho genérico (`look.drawSpear`)
function lncDrawSpear(ctx, S, view) {
  const ex = view && view.extra && view.extra.lnc ? view.extra : null;
  const A = ex && ex.eixo && ex.S === S ? ex.eixo : lncEixoDe(S, ex ? ex.bend : 0);
  if (!A) return;
  lncLanca(ctx, A, { q: ex ? ex.q : 20, viva: ex ? ex.viva : 0, zap: clamp(S.P[PX.zap], 0, 1), t: view ? view.t : 0, slot: view ? view.slot || 0 : 0, ex });
}
// lança fora da mão (cravada na entrada e no nocaute; de pé no supremo): a mesma lança, com a crina pendendo
function lncLancaSolta(ctx, butt, tip, o = {}) {
  const A = lncEixo(butt, tip, o.bend || 0, CHARS.storm.R.s);
  lncLanca(ctx, A, { q: o.q === undefined ? 20 : o.q, viva: o.viva || 0, zap: o.zap || 0, t: o.t || 0, slot: 0, ex: null });
}

// ---------- o corpo ----------
// perna: calça escura, greva lamelar com joelheira e a sandália de sola de corda
function lncPerna(ctx, S, kn, ft, tras) {
  const P = LNC_PAL, s = S.R.s, lw = S.R.lw, k = S[kn], f = S[ft];
  lncTraco(ctx, [S.hip, k, lncMix(k, f, 0.4)], lw + 1.5 * s, tras ? P.panoLo : P.pano, P.ink, 2.6);
  lncTraco(ctx, [lncMix(k, f, 0.32), lncMix(k, f, 0.88)], lw + 2 * s, tras ? P.plateLo : P.plate, P.ink, 3);
  for (const u of [0.5, 0.66]) lncAnel(ctx, k, f, u, lw + 2 * s, tras ? '#3a2f6e' : P.lame, 1.4 * s);
  lncAnel(ctx, k, f, 0.33, lw + 4.2 * s, P.gold, 2.2 * s);
  lncAnel(ctx, k, f, 0.87, lw + 3.4 * s, P.goldLo, 1.8 * s);
  ctx.fillStyle = tras ? P.steelLo : P.steel; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; circle(ctx, k[0], k[1], lw * 0.5); ctx.fill(); ctx.stroke();
  // o pé: tira de pano e a sola de corda trançada
  const fc = Math.sign(S.face) || 1, rot = f[1] < -4 ? Math.atan2(f[1] - k[1], f[0] - k[0]) - fc * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(f[0], Math.min(f[1], -1)); ctx.rotate(rot); ctx.scale(fc * s, s);
  lncFill(ctx, [[-8, -9], [-9, -3], [14, -3], [19, -5], [13, -9], [3, -10]], tras ? P.panoLo : P.pano, P.ink, 1.5);
  lncFill(ctx, [[-10, -3], [-9, 1], [18, 1], [20, -3]], tras ? P.cordaLo : P.corda, P.ink, 1.4);
  ctx.strokeStyle = P.cordaLo; ctx.lineWidth = 1; for (let i = -6; i <= 16; i += 4) { poly(ctx, [[i, -2.6], [i + 2, 0.6]]); ctx.stroke(); }
  ctx.restore();
}
// braço: pele no braço, braçadeira de cobre com as voltas (acendem com a Carga), luva escura
function lncBraco(ctx, S, e, h, tras, q) {
  const P = LNC_PAL, s = S.R.s, lw = S.R.lw, a = S[e], b = S[h];
  lncTraco(ctx, [S.sh, a, lncMix(a, b, 0.4)], lw - 3 * s, tras ? P.skinLo : P.skin, P.ink, 2.8);
  lncTraco(ctx, [lncMix(a, b, 0.36), lncMix(a, b, 0.88)], lw + 1 * s, tras ? P.copperLo : P.copper, P.ink, 3);
  const lit = Math.floor(clamp(q, 0, 100) / 25 + 1e-6);
  for (let i = 0; i < 4; i++) lncAnel(ctx, a, b, 0.46 + i * 0.1, lw + 1.4 * s, i < lit ? P.hot : tras ? P.copper : P.copperHi, 2 * s);
  lncAnel(ctx, a, b, 0.37, lw + 3.4 * s, P.gold, 2.2 * s);
  ctx.fillStyle = '#231a31'; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; circle(ctx, b[0], b[1], lw * 0.6); ctx.fill(); ctx.stroke();
}
// couraça lamelar curta com o raio no peito, a túnica por baixo e o cinto
function lncCouraca(ctx, S, Fr, heat) {
  const P = LNC_PAL, s = S.R.s, w = S.R.tw * 0.7;
  const U = (u, k) => { const p = lncMix(S.hip, S.neck, u); return [p[0] + Fr.nx * w * k * Fr.fa, p[1] + Fr.ny * w * k * Fr.fa]; };
  ctx.lineJoin = 'round';
  // túnica escura: do cinto ao peito
  lncFill(ctx, [U(0.02, -1.05), U(0.4, -1.1), U(0.4, 1.1), U(0.02, 1.08)], P.pano, P.ink, 2.4);
  // a couraça: ombros largos, cintura marcada
  const forma = [U(0.34, -1.0), U(0.62, -1.2), U(0.9, -1.24), U(1.0, -0.8), U(1.0, 0.84), U(0.9, 1.3), U(0.62, 1.26), U(0.34, 1.04), U(0.26, 0.04)];
  lncFill(ctx, forma, P.plate, P.ink, 4);
  lncFill(ctx, [U(0.34, -1.0), U(0.62, -1.2), U(0.9, -1.24), U(1.0, -0.8), U(1.0, -0.2), U(0.28, -0.25)], P.plateLo, null);
  lncFill(ctx, [U(0.4, 0.66), U(0.62, 0.96), U(0.88, 0.96), U(0.96, 0.64), U(0.62, 0.62)], P.plateHi, null);
  ctx.lineCap = 'butt';
  for (const u of [0.45, 0.57, 0.69, 0.81]) {
    ctx.strokeStyle = P.lame; ctx.lineWidth = 1.3; poly(ctx, [U(u, -1.08), U(u, 1.18)]); ctx.stroke();
    ctx.fillStyle = P.gold; for (const k of [-0.66, 0.66]) { const p = U(u + 0.05, k); circle(ctx, p[0], p[1], 1.2 * s); ctx.fill(); }
  }
  ctx.strokeStyle = P.gold; ctx.lineWidth = 1.7; poly(ctx, forma); ctx.closePath(); ctx.stroke();
  // o raio no peito
  const c = U(0.66, 0.2), z = 8.5 * s;
  const B = (x, y) => [c[0] + Fr.nx * x * z + Fr.ux * -y * z, c[1] + Fr.ny * x * z + Fr.uy * -y * z];
  lncFill(ctx, [B(0.35, -1.25), B(-0.45, 0.05), B(0.02, 0.05), B(-0.35, 1.25), B(0.55, -0.2), B(0.08, -0.2)], heat > 0.4 ? P.hot : P.gold, P.ink, 2.2);
  // cinto de pano roxo com a fivela
  lncTraco(ctx, [U(0.12, -1.2), U(0.12, 1.22)], 7.4 * s, P.wrapLo, P.ink, 3);
  ctx.strokeStyle = P.wrap; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; poly(ctx, [U(0.15, -1.12), U(0.15, 1.14)]); ctx.stroke();
  const k = U(0.12, 0.6);
  ctx.fillStyle = P.gold; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6; circle(ctx, k[0], k[1], 5 * s); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = P.goldLo; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(k[0], k[1], 2.5 * s, 0.4, 4.6); ctx.stroke();
}
// o lenço enrolado no pescoço (as pontas são pano físico)
function lncLenco(ctx, S, Fr) {
  const P = LNC_PAL, s = S.R.s, a = lncMix(S.neck, S.head, 0.1), b = lncMix(S.neck, S.hip, 0.07);
  lncTraco(ctx, [a, b], S.R.tw + 3.4 * s, P.wrap, P.ink, 3.2);
  const m = lncMix(a, b, 0.5);
  ctx.strokeStyle = P.wrapLo; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
  for (const o of [-0.4, 0.35]) { const p = [m[0] + Fr.ux * o * 5 * s, m[1] + Fr.uy * o * 5 * s]; poly(ctx, [[p[0] - Fr.nx * 7 * s, p[1] - Fr.ny * 7 * s], [p[0] + Fr.nx * 8 * s + Fr.ux * 2 * s, p[1] + Fr.ny * 8 * s + Fr.uy * 2 * s]]); ctx.stroke(); }
  ctx.strokeStyle = P.wrapHi; ctx.lineWidth = 1.2 * s; poly(ctx, [[a[0] + Fr.nx * 9 * s, a[1] + Fr.ny * 9 * s], [m[0] + Fr.nx * 10 * s, m[1] + Fr.ny * 10 * s]]); ctx.stroke();
}
// a tiara: faixa de aço, placa da testa e a crista em raio (At: do referencial da cabeça para o mundo)
function lncTiara(ctx, At, fa, s, heat) {
  const P = LNC_PAL;
  lncTraco(ctx, [At(-0.96 * fa, 0.3), At(0.98 * fa, 0.3)], 5.2 * s, P.plateHi, P.ink, 2.8);
  ctx.strokeStyle = P.gold; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round'; poly(ctx, [At(-0.95 * fa, 0.19), At(0.97 * fa, 0.19)]); ctx.stroke();
  const crista = [[0.6, 0.36], [0.22, 1.06], [0.42, 1.03], [0.0, 1.86], [0.06, 1.2], [-0.14, 1.23], [0.28, 0.36]].map(([x, y]) => At(x * (0.55 + 0.45 * fa), y));
  ctx.lineJoin = 'round';
  lncFill(ctx, crista, heat > 0.5 ? P.goldHi : P.gold, P.ink, 3.2 * s);
  ctx.strokeStyle = P.goldHi; ctx.lineWidth = 1.1 * s; poly(ctx, [At(0.46 * fa, 0.46), At(0.2 * fa, 1.02), At(0.04 * fa, 1.6)]); ctx.stroke();
  // a placa da testa: um losango de aço com fio de ouro, na faixa (acima do olho)
  const k = 0.5 + 0.5 * fa;
  lncFill(ctx, [At(0.7 * fa - 0.2 * k, 0.32), At(0.7 * fa, 0.56), At(0.7 * fa + 0.2 * k, 0.32), At(0.7 * fa, 0.1)], P.steel, P.ink, 2.2);
  ctx.strokeStyle = P.gold; ctx.lineWidth = 1 * s; poly(ctx, [At(0.7 * fa, 0.5), At(0.7 * fa, 0.16)]); ctx.stroke();
}
// a cabeça: rosto de pele, cabelo curto varrido para trás, o olho (acende em Ponta Viva) e a tiara
function lncCabeca(ctx, S, ex, heat, semTiara) {
  const P = LNC_PAL, s = S.R.s, hr = S.R.hr, H = S.head, f = Math.sign(S.face) || 1, fa = Math.max(0.25, Math.abs(S.face));
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f, At = (x, y) => [H[0] + fx * x * hr + ux * y * hr, H[1] + fy * x * hr + uy * y * hr];
  // pescoço e rosto
  lncTraco(ctx, [S.neck, lncMix(S.neck, H, 0.55)], 7 * s, P.skinLo, P.ink, 2.6);
  ctx.fillStyle = P.skin; circle(ctx, H[0], H[1], hr); ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.4; circle(ctx, H[0], H[1], hr); ctx.stroke();
  // cabelo: a calota de cima e de trás, com três mechas para trás
  ctx.lineJoin = 'round';
  lncFill(ctx, [At(0.5, 0.66), At(0.2, 1.04), At(-0.45, 1.0), At(-0.98, 0.42), At(-1.16, -0.12), At(-0.9, -0.5), At(-0.62, -0.2), At(-0.5, 0.2), At(-0.1, 0.42)], P.hair, P.ink, 1.8);
  lncFill(ctx, [At(-0.9, 0.5), At(-1.42, 0.5), At(-1.02, 0.2)], P.hair, P.ink, 1.6);
  lncFill(ctx, [At(-1.08, 0.1), At(-1.5, -0.08), At(-1.0, -0.22)], P.hair, P.ink, 1.6);
  ctx.strokeStyle = 'rgba(168,146,245,0.4)'; ctx.lineWidth = 1; ctx.lineCap = 'round'; poly(ctx, [At(-0.1, 0.84), At(-0.7, 0.62), At(-1.0, 0.18)]); ctx.stroke();
  // sobrancelha firme, olho em amêndoa com a íris de ouro, nariz e boca
  const E = At(0.46 * fa, -0.16);
  lncFill(ctx, [[E[0] - fx * 6 * s, E[1] - fy * 6 * s], [E[0] + ux * 3.2 * s, E[1] + uy * 3.2 * s], [E[0] + fx * 6 * s, E[1] + fy * 6 * s], [E[0] - ux * 2.4 * s, E[1] - uy * 2.4 * s]], '#fbf7ee', P.ink, 1.4);
  ctx.fillStyle = heat > 0.5 ? P.hot : P.gold; circle(ctx, E[0] + fx * 1.2 * s, E[1] + fy * 1.2 * s, 2.6 * s); ctx.fill();
  ctx.fillStyle = P.ink; circle(ctx, E[0] + fx * 1.6 * s, E[1] + fy * 1.6 * s, 1.2 * s); ctx.fill();
  if (heat > 0.5) lncBrilho(ctx, E, hr * 0.5, heat * 0.7);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round'; poly(ctx, [At(0.12 * fa, 0.08), At(0.84 * fa, -0.02)]); ctx.stroke();
  ctx.lineWidth = 1.3 * s; poly(ctx, [At(0.96 * fa, -0.26), At(1.08 * fa, -0.42), At(0.94 * fa, -0.48)]); ctx.stroke();
  ctx.lineWidth = 1.1 * s; poly(ctx, [At(0.5 * fa, -0.66), At(0.82 * fa, -0.64)]); ctx.stroke();
  if (!semTiara) lncTiara(ctx, At, fa, s, heat);
  // a fita da tiara, solta atrás da cabeça
  if (ex && ex.fita.ready && !semTiara) {
    const pts = catmullPts(ex.fita.pts, 2);
    ctx.fillStyle = P.ink; taper(ctx, pts, 6.4 * s, 3.6 * s); ctx.fill();
    ctx.fillStyle = P.wrap; taper(ctx, pts, 4 * s, 1.8 * s); ctx.fill();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 0.9 * s; poly(ctx, pts.slice(1)); ctx.stroke();
  }
}
// ombreira de três lâminas no braço da frente, com a crista dourada
function lncOmbreira(ctx, S) {
  const P = LNC_PAL, s = S.R.s, sh = S.sh, e = S.eF;
  let ax = e[0] - sh[0], ay = e[1] - sh[1];
  const d = Math.hypot(ax, ay) || 1; ax /= d; ay /= d;
  let px = -ay, py = ax;
  if (py > 0) { px = -px; py = -py; }
  const A = (t, o) => [sh[0] + (ax * t + px * o) * s, sh[1] + (ay * t + py * o) * s];
  ctx.lineJoin = 'round';
  const fills = [P.steel, '#96a6ba', P.steelLo];
  for (let i = 2; i >= 0; i--) {
    const t0 = 4 + i * 7, t1 = t0 + 12, wo = 14 - i * 1.6, wi = 7 - i * 0.8;
    lncFill(ctx, [A(t0, -wi), A(t0 - 1.5, wo * 0.55), A(t0 + 1, wo), A(t1, wo + 1.5), A(t1 + 1.5, wo * 0.4), A(t1, -wi)], fills[i], P.ink, 3.6);
    ctx.strokeStyle = P.gold; ctx.lineWidth = 1.4; poly(ctx, [A(t1, wo + 1.5), A(t1 + 1.5, wo * 0.4), A(t1, -wi)]); ctx.stroke();
  }
  lncFill(ctx, [A(1, 9.5), A(0, 16), A(7, 21), A(16, 18), A(16, 13)], P.steelHi, P.ink, 3.4);
  ctx.strokeStyle = P.gold; ctx.lineWidth = 1.6; poly(ctx, [A(0, 16), A(7, 21), A(16, 18)]); ctx.stroke();
  const r = A(10, 4);
  ctx.fillStyle = P.gold; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.4; circle(ctx, r[0], r[1], 2.6 * s); ctx.fill(); ctx.stroke();
}
const lncExDe = view => (view && view.extra && view.extra.lnc ? view.extra : null);

// ---------- HUD ----------
// quem é o ponto mais alto agora (só para o triângulo): 0 ele, 1 ou 2 o rival
function lncAltoAgora(M, F, O) {
  if (!O || F.lncRound !== M.round || typeof lncQuemAlto !== 'function') return 0;
  return lncQuemAlto(M, F, O);
}

Object.assign(LNC_DEF.look, {
  attach: lncAttach,
  drawSpear: lncDrawSpear,
  hudLabel(M, F) {
    if (F.lncQ === undefined) return null;
    if (F.lncFugaT > 0) return { text: 'FUGA', color: '#ff8f6b' };
    if (F.lncCeuT > 0) return { text: 'O CÉU É DELE', color: '#cbb8ff' };
    if (F.lncAterraT > 0) return { text: 'ATERRADA', color: '#f2b072' };
    if (F.lncViva) return { text: 'PONTA VIVA', color: LNC_PAL.goldHi };
    if (F.lncQ < 25) return { text: 'PONTA FRIA', color: '#9fa8bd' };
    return { text: 'CARGA ' + Math.round(F.lncQ), color: LNC_PAL.gold };
  },
  // as quatro voltas da bobina EM PÉ (25 cada; a terceira com o entalhe dos 67) e o triângulo do ponto mais alto, num
  // painel ao lado do medidor (a faixa sob ele tem só 28 de altura e as voltas viravam "0000"). As voltas se empilham
  // como a mola de cobre da lança: a carga corre cada uma em volta, de baixo para cima, e a volta cheia ganha a fagulha
  hudDraw(ctx, M, F, B) {
    if (F.lncQ === undefined) return;
    const P = LNC_PAL, K = B.K, esq = B.side === 0, q = clamp(F.lncQ, 0, 100), t = M ? M.frame : 0;
    const pw = 26 * K, px = esq ? B.x - 4 * K - pw : B.x + B.w + 4 * K, top = B.y - 34 * K, bot = B.y + B.h + 21 * K, cx = px + pw / 2;
    const rx = 9.4 * K, ry = 4.4 * K, inc = (esq ? 1 : -1) * 0.14, passo = 12.5 * K, a0 = Math.PI * 0.5;
    ctx.save();
    ctx.fillStyle = 'rgba(10,6,22,0.84)'; ctx.fillRect(px, top, pw, bot - top);
    ctx.strokeStyle = F.lncViva ? `rgba(255,243,176,${0.6 + 0.4 * Math.sin(t * 0.3)})` : 'rgba(200,119,58,0.5)';
    ctx.lineWidth = (F.lncViva ? 2 : 1.2) * K; ctx.strokeRect(px + 0.6 * K, top + 0.6 * K, pw - 1.2 * K, bot - top - 1.2 * K);
    const ponto = (cy, a) => { const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; return [cx + ex * Math.cos(inc) - ey * Math.sin(inc), cy + ex * Math.sin(inc) + ey * Math.cos(inc)]; };
    for (let i = 0; i < 4; i++) {
      const cy = bot - 10 * K - i * passo, k = clamp((q - i * 25) / 25, 0, 1);
      // a volta apagada: cobre escuro com contorno de tinta
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, inc, 0, TAU);
      ctx.lineWidth = 4.4 * K; ctx.strokeStyle = P.ink; ctx.stroke();
      ctx.lineWidth = 2.6 * K; ctx.strokeStyle = P.copperLo; ctx.stroke();
      // a carga corre a volta (a partir da frente, embaixo)
      if (k > 0.01) {
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, inc, a0, a0 + TAU * k);
        ctx.lineWidth = 3.2 * K; ctx.lineCap = 'round'; ctx.strokeStyle = F.lncViva ? P.goldHi : k >= 1 ? P.gold : P.copperHi; ctx.stroke();
      }
      if (k >= 1) { const f = ponto(cy, t * 0.2 + i * 1.7); ctx.fillStyle = '#ffffff'; circle(ctx, f[0], f[1], 1.8 * K); ctx.fill(); }
      // o entalhe dos 67 na terceira volta: onde a Ponta Viva acende
      if (i === 2) { const e = ponto(cy, a0 + TAU * ((LNC_VIVA - 50) / 25)); ctx.fillStyle = '#ffffff'; ctx.fillRect(e[0] - 1.2 * K, e[1] - 3.2 * K, 2.4 * K, 6.4 * K); }
    }
    // o triângulo no alto: aponta para cima (o raio cai na lança) ou para o rival (o céu é dele)
    const alto = lncAltoAgora(M, F, M.fighters[1 - F.slot]), ty = top + 11 * K, d = esq ? 1 : -1;
    ctx.lineJoin = 'round';
    if (alto) lncFill(ctx, [[cx - d * 6 * K, ty - 7 * K], [cx + d * 8 * K, ty], [cx - d * 6 * K, ty + 7 * K]], '#cbb8ff', P.ink, 1.6 * K);
    else lncFill(ctx, [[cx - 7 * K, ty + 6 * K], [cx, ty - 8 * K], [cx + 7 * K, ty + 6 * K]], P.gold, P.ink, 1.6 * K);
    ctx.restore();
  },
  // atrás do corpo: a lança solta (cravada na entrada, girando e cravando no nocaute)
  drawBack(ctx, S, view) {
    const ex = lncExDe(view);
    if (!ex || !ex.solta) return;
    const so = ex.solta;
    lncLancaSolta(ctx, so.butt, so.tip, { q: ex.q, t: ex.t, zap: so.why === 'intro' && so.t < 30 ? 1 - so.t / 30 : 0 });
  },
  // sobre o corpo (o braço de trás já está desenhado): pernas, braço de trás, couraça, lenço e cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = lncExDe(view), Fr = lncTronco(S), q = ex ? ex.q : 20, heat = Math.max(clamp(S.P[PX.glow], 0, 1), ex ? ex.viva * 0.8 : 0), aux = S.P[PX.aux] > 0.5;
    ctx.save(); ctx.globalAlpha *= vis;
    lncPerna(ctx, S, 'kB', 'fB', true);
    lncBraco(ctx, S, 'eB', 'hB', true, q);
    lncPerna(ctx, S, 'kF', 'fF', false);
    lncCouraca(ctx, S, Fr, heat);
    lncLenco(ctx, S, Fr);
    lncCabeca(ctx, S, ex, heat, aux);
    // vitória: a tiara sai da cabeça e fica na mão de trás
    if (aux) {
      const h = S.hB, k = S.R.hr, At = (x, y) => [h[0] + x * k * Fr.f, h[1] - y * k + 4];
      lncTiara(ctx, At, 1, S.R.s, 0);
    }
    ctx.restore();
  },
  // na frente do braço da frente: braçadeira, ombreira e o choque do gesto de alisar a borla
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = lncExDe(view), q = ex ? ex.q : 20;
    ctx.save(); ctx.globalAlpha *= vis;
    lncBraco(ctx, S, 'eF', 'hF', false, q);
    lncOmbreira(ctx, S);
    // alisou a borla com Carga: o estalo salta da crina para a mão
    const fid = view && view.m45Idle && view.m45Idle.fid;
    if (ex && fid && fid.f.anim === 'fid.lncBorla' && q >= 25 && ex.eixo && view.m45Idle.fidT >= 20 && view.m45Idle.fidT <= 27) {
      const rr = rng((view.m45Idle.fidT * 7 + 11) | 0), no = ex.eixo.P(ex.eixo.L - LNC_NO * ex.eixo.s);
      lncArco(ctx, jagged(no, S.hB, rr, 4, 7), 1, 0.7);
      lncFagulha(ctx, S.hB[0], S.hB[1], 6, 1, rr() * 3);
    }
    ctx.restore();
  },
});
