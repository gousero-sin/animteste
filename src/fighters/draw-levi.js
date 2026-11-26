// The Ocean Dawn — Tiamara, a Voz do Leviatã: desenho do corpo, do cajado-chocalho, do colar, do Leviatã e a HUD.
// Pequena e magra, quase preta como o elenco, vestida de mar: túnica longa de ESCAMAS verde-mar (fileiras de meias-luas
// claras) que desce até o tornozelo em duas abas, com a barra clara que serve de contorno no fundo escuro; mangas largas
// que pendem; faixa de corda na cintura com uma concha; gola de osso. Na cabeça, o coque alto preso com duas ESPINHAS DE
// PEIXE e a mecha que balança; olhos calmos, que acendem verde-água quando ela chama. No peito, o COLAR DE DENTES. O
// CAJADO é madeira de praia, torta e clara, com fios enrolados e uma cabeça de peixe entalhada na ponta, de onde pendem as
// SETE CONCHAS do chocalho.
// O LEVIATÃ (desenhado pelos efeitos do palco, fx/levi.js, com as funções daqui): fora d'água, um corpo grosso de água
// verde-espuma com escamas de luz, crista de espinhos, barriga clara e a cabeça de olhos acesos que abre a boca; embaixo
// do chão, a SOMBRA, a ESTEIRA e a BARBATANA, que os dois jogadores sempre veem. No espelho, a serpente do jogador 2 é
// rosa-coral.
// HUD: a régua do palco, com ela, o rival e a serpente (com a seta do sentido e o tamanho da seta pela velocidade).
'use strict';

const LVT_INK = '#0d2b2d', LVT_TEAL = '#1f5a5a', LVT_TEAL_D = '#123d3f', LVT_SCALE = '#7fd1c1', LVT_SCALE_HI = '#c8f2e8';
const LVT_BONE = '#efe6d2', LVT_BONE_SH = '#b9ad92', LVT_WOOD = '#b79a6a', LVT_WOOD_D = '#6d5534', LVT_HAIR = '#0b1a1b';
const LVT_GLOW_RGB = '190,240,230', LVT_EYE = '#fff2a8';

function lvtFill(ctx, pts, fill, edge, w = 1.5) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function lvtSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
function lvtGlow(ctx, p, r, a, rgb = LVT_GLOW_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.2, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.55 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = quanto está de lado
function lvtFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.5, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, d };
}
// fileiras de escamas (meias-luas) num painel de a até b, largura w: o desenho que faz a túnica ler como pele de peixe
function lvtScales(ctx, a, b, w, rows, color, s, alpha = 1) {
  const n = lvtSide(a, b, 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const r = 4.2 * s, cols = Math.max(2, Math.round(w * 2 / (r * 2.2)));
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  for (let j = 1; j <= rows; j++) {
    const v = j / (rows + 1), cx = lerp(a[0], b[0], v), cy = lerp(a[1], b[1], v), off = j % 2 ? 0.5 : 0, ww = w * (0.85 + v * 0.3);
    for (let i = 0; i < cols; i++) {
      const k = ((i + off) / (cols - 0.5)) * 2 - 1;
      if (Math.abs(k) > 0.95) continue;
      const px = cx + n[0] * k * ww, py = cy + n[1] * k * ww, ang = Math.atan2(uy, ux);
      ctx.beginPath(); ctx.arc(px, py, r, ang - Math.PI * 0.5, ang + Math.PI * 0.5); ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- a túnica ----------
// as pernas da túnica: um painel largo por perna, do quadril ao tornozelo, abrindo na barra; e o pano do meio entre elas
function lvtSkirt(ctx, S, sea, s) {
  const R = S.R, hip = S.hip, F = lvtFrame(S), top = [hip[0] + F.ux * 6 * s, hip[1] + F.uy * 6 * s];
  const bottoms = [];
  for (const [k, f, back] of [['kB', 'fB', true], ['kF', 'fF', false]]) {
    const knee = S[k], foot = S[f], bot = [lerp(knee[0], foot[0], 0.86), lerp(knee[1], foot[1], 0.86)];
    const n1 = lvtSide(hip, knee, R.tw * 0.66), n2 = lvtSide(knee, bot, R.lw * 1.7), n3 = lvtSide(knee, bot, R.lw * 2.5);
    const pts = [[top[0] + n1[0], top[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [bot[0] + n3[0], bot[1] + n3[1]],
      [bot[0] - n3[0], bot[1] - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [top[0] - n1[0], top[1] - n1[1]]];
    bottoms.push({ bot, n3, pts, back });
    lvtFill(ctx, pts, back ? sea.deep : sea.base, null);
    lvtScales(ctx, top, bot, R.lw * 1.6, 5, back ? 'rgba(127,209,193,0.4)' : 'rgba(127,209,193,0.7)', s);
    // a barra: faixa clara de escamas grandes (o contorno no fundo escuro)
    ctx.strokeStyle = back ? '#4f9e92' : LVT_SCALE; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    poly(ctx, [[bot[0] + n3[0], bot[1] + n3[1]], [bot[0] - n3[0], bot[1] - n3[1]]]); ctx.stroke();
    ctx.strokeStyle = sea.line; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.closePath(); ctx.stroke();
  }
  // o pano do meio: com os dois pés no chão, a túnica fecha entre as pernas e cai reta (as dobras verticais)
  const [b0, b1] = bottoms;
  if (S.fF[1] > -24 && S.fB[1] > -24) {
    const pts = [top, [b0.bot[0], b0.bot[1]], [b1.bot[0], b1.bot[1]]];
    lvtFill(ctx, pts, sea.base, null);
    ctx.strokeStyle = 'rgba(5,24,26,0.35)'; ctx.lineWidth = 1.2;
    for (const u of [0.35, 0.65]) { poly(ctx, [top, [lerp(b0.bot[0], b1.bot[0], u), lerp(b0.bot[1], b1.bot[1], u)]]); ctx.stroke(); }
    ctx.strokeStyle = LVT_SCALE; ctx.lineWidth = 2.6 * s; poly(ctx, [b0.bot, b1.bot]); ctx.stroke();
  }
}
// o tronco: túnica de escamas com a gola de osso em V e a faixa de corda com a concha
function lvtTorso(ctx, S, sea, s) {
  const R = S.R, F = lvtFrame(S), T = F.d, tw = R.tw;
  const at = (a, b) => [S.hip[0] + F.ux * a + F.nx * b * F.fa, S.hip[1] + F.uy * a + F.ny * b * F.fa];
  const body = [at(T * 0.96, -tw * 0.5), at(T * 0.72, -tw * 0.66), at(T * 0.2, -tw * 0.6), at(-4 * s, -tw * 0.72), at(-4 * s, tw * 0.72), at(T * 0.2, tw * 0.6), at(T * 0.72, tw * 0.66), at(T * 0.98, tw * 0.42)];
  lvtFill(ctx, body, sea.base, sea.line, 1.4);
  lvtScales(ctx, at(T * 0.8, 0), at(2, 0), tw * 0.55, 4, 'rgba(127,209,193,0.75)', s);
  // a gola de osso: V de contas claras
  ctx.strokeStyle = LVT_BONE; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.97, -tw * 0.45), at(T * 0.7, tw * 0.08), at(T * 0.98, tw * 0.4)]); ctx.stroke();
  ctx.strokeStyle = LVT_BONE_SH; ctx.lineWidth = 1; poly(ctx, [at(T * 0.93, -tw * 0.42), at(T * 0.7, tw * 0.02)]); ctx.stroke();
  // a faixa: duas voltas de corda clara na cintura, o nó na frente e uma concha pendurada
  const w0 = at(T * 0.18, -tw * 0.7), w1 = at(T * 0.18, tw * 0.7), w2 = at(T * 0.1, -tw * 0.7), w3 = at(T * 0.1, tw * 0.7);
  ctx.strokeStyle = '#d8c9a4'; ctx.lineWidth = 2.6 * s; poly(ctx, [w0, w1]); ctx.stroke(); poly(ctx, [w2, w3]); ctx.stroke();
  ctx.strokeStyle = '#7c6a48'; ctx.lineWidth = 0.9;
  for (let i = 1; i < 6; i++) { const u = i / 6, p = [lerp(w0[0], w1[0], u), lerp(w0[1], w1[1], u)]; poly(ctx, [[p[0] - 1.5, p[1] - 1.2], [p[0] + 1.5, p[1] + 1.2]]); ctx.stroke(); }
  const knot = at(T * 0.14, tw * 0.5);
  ctx.fillStyle = '#d8c9a4'; circle(ctx, knot[0], knot[1], 2.6 * s); ctx.fill();
  lvtShell(ctx, [knot[0] + F.ux * -12 * s, knot[1] + F.uy * -12 * s], Math.PI / 2 + Math.atan2(F.uy, F.ux) + Math.PI, 0.8 * s, false);
}
// a manga larga: do ombro ao punho, abrindo e caindo no punho, com o forro escuro aparecendo na boca
function lvtSleeve(ctx, S, e, h, sea, s, back) {
  const R = S.R, sh = S.sh, el = S[e], hd = S[h];
  const n0 = lvtSide(sh, el, R.lw * 0.95), n1 = lvtSide(el, hd, R.lw * 1.6), n2 = lvtSide(el, hd, R.lw * 2.3);
  const mid = [lerp(el[0], hd[0], 0.72), lerp(el[1], hd[1], 0.72)], drop = 16 * s;
  const pts = [[sh[0] + n0[0], sh[1] + n0[1]], [el[0] + n1[0], el[1] + n1[1]], [mid[0] + n2[0], mid[1] + n2[1] + drop],
    [mid[0] - n2[0] * 0.6, mid[1] - n2[1] * 0.6 + drop * 0.6], [el[0] - n1[0] * 0.8, el[1] - n1[1] * 0.8], [sh[0] - n0[0], sh[1] - n0[1]]];
  lvtFill(ctx, pts, back ? sea.deep : sea.base, sea.line, 1.3);
  lvtScales(ctx, sh, el, R.lw * 0.8, 2, back ? 'rgba(127,209,193,0.35)' : 'rgba(127,209,193,0.65)', s);
  // a boca da manga: barra clara e o forro
  ctx.strokeStyle = back ? '#4f9e92' : LVT_SCALE; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  poly(ctx, [pts[2], pts[3]]); ctx.stroke();
  lvtFill(ctx, [pts[2], pts[3], [mid[0], mid[1] + drop * 0.3]], sea.hem, null);
}

// ---------- a cabeça: o coque com as espinhas de peixe, a mecha, os olhos ----------
function lvtFishbone(ctx, a, b, s) {
  ctx.strokeStyle = LVT_BONE; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
  poly(ctx, [a, b]); ctx.stroke();
  const n = lvtSide(a, b, 4.5 * s);
  ctx.lineWidth = 1.1 * s;
  for (let i = 1; i <= 4; i++) {
    const u = 0.25 + i * 0.15, p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], k = 1 - i * 0.12;
    poly(ctx, [[p[0] + n[0] * k, p[1] + n[1] * k], p, [p[0] - n[0] * k, p[1] - n[1] * k]]); ctx.stroke();
  }
  // a cabeça do peixe na ponta
  ctx.fillStyle = LVT_BONE; circle(ctx, b[0], b[1], 2.2 * s); ctx.fill();
}
function lvtHead(ctx, S, ex, heat, s) {
  const R = S.R, hr = R.hr, H = S.head, F = lvtFrame(S);
  const hux = H[0] - S.neck[0], huy = H[1] - S.neck[1], hl = Math.hypot(hux, huy) || 1, ux = hux / hl, uy = huy / hl;
  const nx = -uy * F.f, ny = ux * F.f;
  // o cabelo: a calota escura do alto da testa até a nuca (t = 0 é o alto; t > 0 vai para trás)
  const cap = [];
  for (let i = 0; i <= 12; i++) { const t = lerp(-0.7, 2.3, i / 12); cap.push([H[0] + hr * 1.07 * (Math.cos(t) * ux - Math.sin(t) * nx), H[1] + hr * 1.07 * (Math.cos(t) * uy - Math.sin(t) * ny)]); }
  cap.push([H[0] - nx * hr * 0.2, H[1] - ny * hr * 0.2]);
  lvtFill(ctx, cap, LVT_HAIR, null);
  ctx.strokeStyle = 'rgba(127,209,193,0.4)'; ctx.lineWidth = 1; poly(ctx, cap.slice(2, 10)); ctx.stroke();
  // o coque no alto, um pouco para trás
  const bun = [H[0] + ux * hr * 1.05 - nx * hr * 0.32, H[1] + uy * hr * 1.05 - ny * hr * 0.32];
  ctx.fillStyle = LVT_HAIR; ctx.beginPath(); ctx.ellipse(bun[0], bun[1], hr * 0.5, hr * 0.38, Math.atan2(ny, nx), 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(127,209,193,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(bun[0], bun[1], hr * 0.36, hr * 0.22, Math.atan2(ny, nx), 0.3, 2.6); ctx.stroke();
  // as duas espinhas de peixe atravessadas no coque
  lvtFishbone(ctx, [bun[0] - nx * hr * 0.75 - ux * hr * 0.2, bun[1] - ny * hr * 0.75 - uy * hr * 0.2], [bun[0] + nx * hr * 0.7 + ux * hr * 0.45, bun[1] + ny * hr * 0.7 + uy * hr * 0.45], s);
  lvtFishbone(ctx, [bun[0] - nx * hr * 0.5 + ux * hr * 0.5, bun[1] - ny * hr * 0.5 + uy * hr * 0.5], [bun[0] + nx * hr * 0.55 - ux * hr * 0.15, bun[1] + ny * hr * 0.55 - uy * hr * 0.15], s * 0.85);
  // os olhos: calmos, meio fechados; acendem verde-água quando ela chama
  const E = [H[0] + nx * hr * 0.52 - ux * hr * 0.05, H[1] + ny * hr * 0.52 - uy * hr * 0.05];
  const blink = Math.sin((ex ? ex.t : 0) * 0.05 + 1.3) > 0.985 ? 0.2 : 1;
  ctx.strokeStyle = heat > 0.3 ? '#ffffff' : '#d9f4ee'; ctx.lineWidth = 2.2 * blink; ctx.lineCap = 'round';
  poly(ctx, [[E[0] - nx * 4.5 - ux * 0.6, E[1] - ny * 4.5 - uy * 0.6], [E[0] + nx * 4 + ux * 0.8, E[1] + ny * 4 + uy * 0.8]]); ctx.stroke();
  if (heat > 0.3) lvtGlow(ctx, E, 12 + heat * 8, heat);
  // as marcas de escama na maçã do rosto
  ctx.strokeStyle = 'rgba(127,209,193,0.85)'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const c = [E[0] - ux * (6 + i * 4) * s - nx * (2 - i) * s, E[1] - uy * (6 + i * 4) * s - ny * (2 - i) * s];
    ctx.beginPath(); ctx.arc(c[0], c[1], 2.2 * s, Math.atan2(uy, ux) - 1.4, Math.atan2(uy, ux) + 1.4); ctx.stroke();
  }
}
function lvtLock(ctx, ex, s) {
  if (!ex || !ex.lock.ready) return;
  const P = ex.lock.pts;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 1; i < P.length; i++) { ctx.strokeStyle = LVT_HAIR; ctx.lineWidth = (7 - i * 1.2) * s; poly(ctx, [P[i - 1], P[i]]); ctx.stroke(); }
  const e = P[P.length - 1];
  ctx.fillStyle = LVT_SCALE; circle(ctx, e[0], e[1], 2.4 * s); ctx.fill();
  ctx.restore();
}

// ---------- o colar de dentes ----------
function lvtTeeth(ctx, ex, s) {
  if (!ex || !ex.teeth.ready) return;
  const P = ex.teeth.pts, n = P.length;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = '#6d5534'; ctx.lineWidth = 1.4 * s; poly(ctx, P); ctx.stroke();
  for (let i = 1; i < n - 1; i++) {
    const a = P[i - 1], b = P[i + 1], q = P[i], nn = lvtSide(a, b, 1), big = i === (n >> 1);
    // o dente aponta para baixo (para longe da corda), o do meio é o maior
    const dn = nn[1] > 0 ? nn : [-nn[0], -nn[1]], L = (big ? 11 : 6 + (i % 2) * 2) * s, w = (big ? 3.4 : 2.2) * s;
    const tip = [q[0] + dn[0] * L, q[1] + dn[1] * L], sd = [dn[1] * w, -dn[0] * w];
    lvtFill(ctx, [[q[0] + sd[0], q[1] + sd[1]], tip, [q[0] - sd[0], q[1] - sd[1]]], LVT_BONE, LVT_INK, 1);
  }
  ctx.restore();
}

// ---------- o cajado e o chocalho ----------
// uma concha cônica (o chocalho e o enfeite da faixa): espiral clara com a boca rosada
function lvtShell(ctx, p, ang, s, open) {
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang); ctx.scale(s, s);
  lvtFill(ctx, [[0, -3], [11, -1.6], [13, 0], [11, 1.6], [0, 3.6], [-2, 0]], LVT_BONE, LVT_INK, 1.2);
  ctx.strokeStyle = LVT_BONE_SH; ctx.lineWidth = 0.9;
  for (const x of [3, 6, 9]) { poly(ctx, [[x, -2.4 + x * 0.1], [x + 1.2, 2.6 - x * 0.12]]); ctx.stroke(); }
  if (open) { ctx.fillStyle = '#f2b7a8'; ctx.beginPath(); ctx.ellipse(-0.5, 0, 1.6, 2.6, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function lvtDrawSpear(ctx, S, view) {
  if (!S.tip || !S.butt) return;
  const s = S.R.s, a = S.butt, b = S.tip, ex = view.extra, vis = S.P[PX.vis];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // madeira de praia: torta (três dobras pequenas), contorno escuro, miolo claro com veios
  const bend = (u) => Math.sin(u * Math.PI * 3 + 0.7) * 2.2 * s;
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, k = bend(u); pts.push([a[0] + dx * u + nx * k, a[1] + dy * u + ny * k]); }
  ctx.strokeStyle = LVT_INK; ctx.lineWidth = 8.4 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = LVT_WOOD; ctx.lineWidth = 5.4 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.6)'; ctx.lineWidth = 1.4 * s; poly(ctx, pts.slice(1, 9).map(p => [p[0] - nx * 1.2 * s, p[1] - ny * 1.2 * s])); ctx.stroke();
  ctx.strokeStyle = LVT_WOOD_D; ctx.lineWidth = 1;
  for (const u of [0.22, 0.47, 0.71]) { const p = pts[Math.round(u * 10)]; ctx.beginPath(); ctx.ellipse(p[0], p[1], 2.4 * s, 1.2 * s, Math.atan2(uy, ux), 0, TAU); ctx.stroke(); }
  // os fios enrolados embaixo da cabeça (verde-água e osso)
  for (let i = 0; i < 5; i++) {
    const u = 0.78 + i * 0.025, p = [a[0] + dx * u, a[1] + dy * u];
    ctx.strokeStyle = i % 2 ? LVT_BONE : LVT_SCALE; ctx.lineWidth = 2 * s;
    poly(ctx, [[p[0] + nx * 4.4 * s, p[1] + ny * 4.4 * s], [p[0] - nx * 4.4 * s, p[1] - ny * 4.4 * s]]); ctx.stroke();
  }
  // a cabeça de peixe entalhada na ponta: olho e boca
  const tip = [b[0] + ux * 3 * s, b[1] + uy * 3 * s];
  lvtFill(ctx, [[b[0] - ux * 8 * s + nx * 5 * s, b[1] - uy * 8 * s + ny * 5 * s], [tip[0] + ux * 7 * s, tip[1] + uy * 7 * s], [b[0] - ux * 8 * s - nx * 5 * s, b[1] - uy * 8 * s - ny * 5 * s]], LVT_WOOD, LVT_INK, 1.6);
  ctx.fillStyle = LVT_INK; circle(ctx, b[0] + ux * 1 * s + nx * 1.6 * s, b[1] + uy * 1 * s + ny * 1.6 * s, 1.2 * s); ctx.fill();
  const heat = ex ? ex.heat : 0;
  if (heat > 0.2) lvtGlow(ctx, tip, 26 + heat * 14, heat);
  // as sete conchas, nas pontas das cordas curtas
  if (ex) {
    ctx.strokeStyle = '#6d5534'; ctx.lineWidth = 1;
    for (const r of ex.shells) {
      if (!r.ready) continue;
      const P = r.pts, e = P[P.length - 1], q = P[P.length - 2];
      poly(ctx, P); ctx.stroke();
      lvtShell(ctx, e, Math.atan2(e[1] - q[1], e[0] - q[0]), 0.85 * s, true);
    }
  }
  ctx.restore();
}

// ---------- os pés: sandálias de corda ----------
function lvtSandal(ctx, knee, foot, s, f, back) {
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  lvtFill(ctx, [[-7, -1], [17, -1], [19, 1.5], [-8, 1.5]], back ? '#5e4a2c' : '#8a7046', LVT_INK, 1.2);
  ctx.strokeStyle = back ? '#8a7a5a' : '#d8c9a4'; ctx.lineWidth = 1.4;
  poly(ctx, [[-4, -1], [2, -8], [9, -1]]); ctx.stroke();
  ctx.restore();
}

// ---------- o Leviatã ----------
// a paleta: no espelho, a do jogador 2 é rosa-coral
function lvtSerpPal(F, M) {
  const L = CHAR_DEFS.levi.look;
  const O = M && M.fighters ? M.fighters[1 - F.slot] : null;
  return F.slot === 1 && O && O.char === 'levi' ? L.serpCoral : L.serp;
}
// embaixo do chão: a sombra comprida, a esteira em V atrás da cabeça e a barbatana nas costas (sempre à vista)
function lvtDrawUnder(ctx, sp, pal, a, time) {
  if (!sp.ready || a < 0.02) return;
  const P = sp.pts, n = P.length;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // a sombra: o corpo que nada, projetado rente ao chão (mais escura quanto mais raso)
  const sh = [];
  for (let i = 0; i < n; i++) if (P[i][1] >= -2) sh.push([P[i][0], 5 + Math.min(120, Math.max(0, P[i][1])) * 0.06]);
  if (sh.length > 1) {
    ctx.globalAlpha = 0.24 * a; ctx.strokeStyle = pal.ink; ctx.lineWidth = 30; poly(ctx, sh); ctx.stroke();
    ctx.globalAlpha = 0.18 * a; ctx.strokeStyle = pal.deep; ctx.lineWidth = 14; poly(ctx, sh); ctx.stroke();
  }
  // a esteira: duas linhas de espuma abrindo para trás da cabeça, com pontos que piscam
  const hd = P[0], dir = sp.dir || 1;
  if (hd[1] > -10 && hd[1] < 160) {
    const shallow = clamp(1 - hd[1] / 160, 0.25, 1);
    ctx.globalAlpha = 0.75 * a * shallow; ctx.strokeStyle = pal.foam; ctx.lineWidth = 2.2;
    for (const side of [-1, 1]) {
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([hd[0] - dir * i * 26, 2 + side * (1 + i * 1.6) + Math.sin(time * 9 + i) * 0.8]);
      poly(ctx, pts); ctx.stroke();
    }
    ctx.fillStyle = pal.foam;
    for (let i = 0; i < 6; i++) { const u = ((time * 1.7 + i * 0.37) % 1); circle(ctx, hd[0] - dir * u * 190, 1 + Math.sin(i * 3.1) * 3, 2.2 * (1 - u)); ctx.fill(); }
  }
  // a barbatana: nas costas, para fora do chão, curva para trás
  const fn = P[LVT_FIN_NODE];
  if (fn[1] > -6 && fn[1] < 150) {
    const h = 34 * clamp(1 - fn[1] / 150, 0.35, 1), x = fn[0], wob = Math.sin(time * 6) * 2;
    ctx.globalAlpha = a;
    lvtFill(ctx, [[x + dir * 16, 1], [x + dir * 4 + wob, -h], [x - dir * 4 + wob, -h * 0.85], [x - dir * 18, 1]], pal.deep, pal.ink, 2);
    ctx.strokeStyle = pal.base; ctx.lineWidth = 1.4;
    for (const k of [0.3, 0.6]) { poly(ctx, [[x - dir * 12 * k, 0], [x + wob * k, -h * 0.85 * (1 - k * 0.3)]]); ctx.stroke(); }
    ctx.fillStyle = pal.foam; ctx.globalAlpha = 0.85 * a;
    ctx.beginPath(); ctx.ellipse(x, 2, 22, 3, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// fora d'água: o corpo grosso (só o trecho acima do chão), as escamas de luz, a crista, a espuma onde cruza a água
function lvtDrawBody(ctx, sp, pal, a, time, scale = 1, cross = null) {
  if (!sp.ready || a < 0.02) return;
  const P = sp.pts, n = P.length;
  let any = false;
  for (let i = 0; i < n; i++) if (P[i][1] < 4) { any = true; break; }
  if (!any) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 3); ctx.clip();
  ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const N = [];
  for (let i = 0; i < n; i++) N.push(lvtSide(P[Math.max(0, i - 1)], P[Math.min(n - 1, i + 1)], lvtSerpR(i) * scale));
  // a parte de cima do corpo (a do lado do céu) é a das costas
  const up = i => (N[i][1] < 0 ? 1 : -1);
  // o contorno sai da linha do meio suavizada (sem quinas nas juntas)
  const SUB = 3, Q = catmullPts(P, SUB), m = Q.length, L = [], Rr = [], B = [], D = [];
  for (let j = 0; j < m; j++) {
    const r = lvtSerpR(Math.min(n - 1, j / SUB)) * scale, nn = lvtSide(Q[Math.max(0, j - 1)], Q[Math.min(m - 1, j + 1)], r), u = nn[1] < 0 ? 1 : -1;
    L.push([Q[j][0] + nn[0], Q[j][1] + nn[1]]); Rr.push([Q[j][0] - nn[0], Q[j][1] - nn[1]]);
    B.push([Q[j][0] - nn[0] * 0.5 * u, Q[j][1] - nn[1] * 0.5 * u]); D.push([Q[j][0] + nn[0] * 0.55 * u, Q[j][1] + nn[1] * 0.55 * u]);
  }
  const outline = L.concat(Rr.slice().reverse());
  lvtFill(ctx, outline, pal.base, null);
  // a barriga clara (o lado de baixo) e a sombra das costas
  ctx.strokeStyle = pal.belly; ctx.lineWidth = 7 * scale; poly(ctx, B); ctx.stroke();
  ctx.strokeStyle = pal.deep; ctx.lineWidth = 9 * scale; poly(ctx, D); ctx.stroke();
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.6 * scale; poly(ctx, outline); ctx.closePath(); ctx.stroke();
  // as escamas: meias-luas em fileira, e as escamas de luz que piscam correndo pelo corpo
  ctx.strokeStyle = 'rgba(13,43,45,0.45)'; ctx.lineWidth = 1.2 * scale;
  for (let i = 2; i < n - 2; i++) {
    const r = lvtSerpR(i) * scale * 0.5, ang = Math.atan2(P[i - 1][1] - P[i][1], P[i - 1][0] - P[i][0]);
    for (const k of [-0.45, 0.2]) {
      const c = [P[i][0] + N[i][0] * k, P[i][1] + N[i][1] * k];
      ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(2, r * 0.7), ang - 1.3, ang + 1.3); ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i < n - 3; i += 2) {
    const k = Math.sin(time * 5 - i * 0.7), r = (1.8 + Math.max(0, k) * 2.6) * scale;
    if (k < -0.2) continue;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + Math.max(0, k) * 0.5})`;
    circle(ctx, P[i][0] + N[i][0] * 0.35 * up(i), P[i][1] + N[i][1] * 0.35 * up(i), r); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // a crista: espinhos curvos ao longo das costas
  for (let i = 2; i < n - 5; i += 2) {
    const base = [P[i][0] + N[i][0] * 0.92 * up(i), P[i][1] + N[i][1] * 0.92 * up(i)], nn = [N[i][0] * up(i), N[i][1] * up(i)], d = Math.hypot(nn[0], nn[1]) || 1;
    const h = (9 + lvtSerpR(i) * 0.35) * scale, t = [P[i - 1][0] - P[i][0], P[i - 1][1] - P[i][1]], tl = Math.hypot(t[0], t[1]) || 1;
    const tip = [base[0] + nn[0] / d * h - t[0] / tl * h * 0.5, base[1] + nn[1] / d * h - t[1] / tl * h * 0.5];
    lvtFill(ctx, [[base[0] + t[0] / tl * 6 * scale, base[1] + t[1] / tl * 6 * scale], tip, [base[0] - t[0] / tl * 6 * scale, base[1] - t[1] / tl * 6 * scale]], pal.deep, pal.ink, 1.4);
  }
  lvtDrawHead(ctx, sp, pal, time, scale);
  ctx.restore();
  // a espuma onde o corpo entra e sai do chão
  if (cross) {
    ctx.save(); ctx.globalAlpha = a;
    for (const [x, i] of cross) {
      const r = (lvtSerpR(i) + 14) * scale;
      ctx.fillStyle = pal.foam; ctx.beginPath(); ctx.ellipse(x, 1, r, 5 * scale, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.4; ctx.stroke();
      for (let k = 0; k < 5; k++) { const ang = -Math.PI * (0.15 + k * 0.17), rr = r * (0.7 + 0.3 * Math.sin(time * 12 + k)); circle(ctx, x + Math.cos(ang) * rr, -4 + Math.sin(ang) * rr * 0.5, 2.6 * scale); ctx.fill(); }
    }
    ctx.restore();
  }
}
// a cabeça: focinho comprido, mandíbula que abre, dentes, olho aceso, bigodes que arrastam e a crista da nuca
function lvtDrawHead(ctx, sp, pal, time, scale) {
  const P = sp.pts, h = P[0], nk = P[2];
  if (h[1] > 12) return;
  const ang = Math.atan2(h[1] - nk[1], h[0] - nk[0]), m = sp.mouth * 0.55, s = scale;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang);
  const flip = Math.cos(ang) < 0 ? -1 : 1;
  ctx.scale(s, s * flip);
  // mandíbula de baixo
  ctx.save(); ctx.rotate(m);
  lvtFill(ctx, [[-14, 2], [30, 4], [34, 8], [-10, 16]], pal.belly, pal.ink, 2.2);
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) lvtFill(ctx, [[2 + i * 7, 4], [5 + i * 7, -2], [8 + i * 7, 4]], '#ffffff', null);
  ctx.restore();
  // a de cima, com o olho
  ctx.save(); ctx.rotate(-m * 0.6);
  lvtFill(ctx, [[-22, -16], [6, -18], [36, -6], [40, 2], [-16, 4]], pal.base, pal.ink, 2.4);
  lvtFill(ctx, [[-20, -14], [6, -16], [30, -8], [-6, -6]], pal.deep, null);
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) lvtFill(ctx, [[4 + i * 7, 2], [7 + i * 7, 8], [10 + i * 7, 2]], '#ffffff', null);
  ctx.fillStyle = pal.ink; circle(ctx, 33, -4, 1.6); ctx.fill();
  const eye = [4, -9];
  lvtGlow(ctx, eye, 24, 0.6 + sp.glow * 0.4, '255,242,168');
  lvtFill(ctx, [[-2, -9], [4, -13], [11, -9], [4, -6]], pal.eye, pal.ink, 1.2);
  ctx.fillStyle = pal.ink; circle(ctx, 5, -9.4, 1.4); ctx.fill();
  // crista da nuca: três espinhos para trás
  for (let i = 0; i < 3; i++) lvtFill(ctx, [[-10 - i * 6, -15 + i * 2], [-26 - i * 9, -30 + i * 6], [-18 - i * 6, -13 + i * 2]], pal.deep, pal.ink, 1.2);
  ctx.restore();
  // os bigodes: duas linhas que arrastam para trás, ondulando
  ctx.strokeStyle = pal.foam; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (const k of [0, 1]) {
    const pts = []; for (let i = 0; i < 6; i++) pts.push([30 - i * 10, 6 + k * 4 + i * 2 + Math.sin(time * 7 + i * 0.9 + k) * 3]);
    poly(ctx, pts); ctx.stroke();
  }
  ctx.restore();
}

// ---------- HUD ----------
// a régua do palco: as paredes nas pontas, ela (losango), o rival (ponto) e a serpente (barbatana com a seta do sentido;
// a seta cresce com a velocidade); ferida, a serpente vira um contorno tracejado com um X
function lvtHudDraw(ctx, M, F, B) {
  if (F.lvtX === undefined) return;
  const K = B.K, left = B.side === 0, w = Math.min(B.w * 0.66, 230 * K), h = 14 * K;
  const x0 = left ? B.x + 4 * K : B.x + B.w - w - 4 * K, y0 = B.y + B.h + 7 * K;
  const X = x => x0 + (x + ARENA.half) / (2 * ARENA.half) * w, O = M.fighters[1 - F.slot];
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(x0 - 4 * K, y0 - 3 * K, w + 8 * K, h + 6 * K);
  // a água: faixa verde-escura com as ondas
  ctx.fillStyle = 'rgba(31,90,90,0.85)'; ctx.fillRect(x0, y0 + h * 0.45, w, h * 0.55);
  ctx.strokeStyle = 'rgba(200,242,232,0.6)'; ctx.lineWidth = 1 * K;
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const x = x0 + w * i / 24, y = y0 + h * 0.45 + Math.sin(i * 1.3 + (M.frame || 0) * 0.08) * 1.2 * K; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  // ela e o rival
  const fx = X(F.x), ox = X(O.x);
  ctx.fillStyle = '#7fd1c1'; poly(ctx, [[fx, y0], [fx + 3.4 * K, y0 + 4 * K], [fx, y0 + 8 * K], [fx - 3.4 * K, y0 + 4 * K]]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0f0f0'; circle(ctx, ox, y0 + 4 * K, 2.6 * K); ctx.fill();
  // a serpente
  const sx = X(F.lvtX), sy = y0 + h * 0.62, dir = F.lvtDir || 1, hurt = F.lvtHurtT > 0;
  if (hurt) {
    ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 1.4 * K; ctx.setLineDash([2 * K, 2 * K]);
    poly(ctx, [[sx - 7 * K, sy + 3 * K], [sx, sy - 6 * K], [sx + 7 * K, sy + 3 * K]]); ctx.stroke(); ctx.setLineDash([]);
    poly(ctx, [[sx - 4 * K, sy - 4 * K], [sx + 4 * K, sy + 2 * K]]); ctx.stroke(); poly(ctx, [[sx + 4 * K, sy - 4 * K], [sx - 4 * K, sy + 2 * K]]); ctx.stroke();
  } else {
    const under = Math.abs(F.lvtX - O.x) <= LVT_UNDER, up = F.lvtUpT > 0;
    if (under) { ctx.fillStyle = 'rgba(255,242,168,0.35)'; circle(ctx, sx, sy, 8 * K); ctx.fill(); }
    ctx.fillStyle = up ? '#ffffff' : F.lvtDiveT > 0 ? '#5fb3a6' : '#bfeee6';
    poly(ctx, [[sx - dir * 7 * K, sy + 3 * K], [sx + dir * 2 * K, sy - 7 * K], [sx + dir * 6 * K, sy + 3 * K]]); ctx.closePath(); ctx.fill();
    const al = (6 + (F.lvtV - LVT_V_MIN) / (LVT_V_FAST - LVT_V_MIN) * 12) * K;
    ctx.strokeStyle = F.lvtReinT > 0 ? (F.lvtV > LVT_V0 ? '#fff2a8' : '#9fd8ff') : '#bfeee6'; ctx.lineWidth = 1.6 * K;
    poly(ctx, [[sx + dir * 7 * K, sy], [sx + dir * (7 * K + al), sy]]); ctx.stroke();
    poly(ctx, [[sx + dir * (4 * K + al), sy - 3 * K], [sx + dir * (7 * K + al), sy], [sx + dir * (4 * K + al), sy + 3 * K]]); ctx.stroke();
  }
  ctx.restore();
}

Object.assign(CHAR_DEFS.levi.look, {
  attach: lvtAttach,
  drawSpear: lvtDrawSpear,
  hudDraw: lvtHudDraw,
  hudLabel(M, F, O) {
    if (F.lvtX === undefined) return null;
    if (F.lvtHurtT > 0) return { text: 'SOZINHA', color: '#ff9a8a' };
    if (O && Math.abs(F.lvtX - O.x) <= LVT_UNDER && !(F.lvtDiveT > 0)) return { text: 'EMBAIXO DELE', color: '#fff2a8' };
    return { text: F.lvtDir > 0 ? 'SERPENTE →' : 'SERPENTE ←', color: F.lvtUpT > 0 ? '#ffffff' : '#bfeee6' };
  },
  // atrás do corpo: a mecha e a manga do braço de trás
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis], sea = CHAR_DEFS.levi.look.sea;
    ctx.save(); ctx.globalAlpha *= vis;
    lvtLock(ctx, view.extra, S.R.s);
    ctx.restore();
    void sea;
  },
  // o corpo: as pernas da túnica, o tronco de escamas, a manga de trás, as sandálias, o colar e a cabeça
  drawBody(ctx, S, view) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, vis = S.P[PX.vis], ex = view.extra, sea = CHAR_DEFS.levi.look.sea, heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha *= vis;
    lvtSandal(ctx, S.kB, S.fB, s, f, true);
    lvtSandal(ctx, S.kF, S.fF, s, f, false);
    lvtSkirt(ctx, S, sea, s);
    lvtSleeve(ctx, S, 'eB', 'hB', sea, s, true);
    lvtTorso(ctx, S, sea, s);
    lvtTeeth(ctx, ex, s);
    lvtHead(ctx, S, ex, Math.max(heat, ex ? ex.heat : 0), s);
    ctx.restore();
  },
  // na frente: a manga do braço da frente (por cima do braço) e o brilho da mão que chama
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis], ex = view.extra, sea = CHAR_DEFS.levi.look.sea, heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save(); ctx.globalAlpha *= vis;
    lvtSleeve(ctx, S, 'eF', 'hF', sea, S.R.s, false);
    if (heat > 0.3) lvtGlow(ctx, S.hB, 16 + heat * 12, heat * 0.8);
    ctx.restore();
    void ex;
  },
});
