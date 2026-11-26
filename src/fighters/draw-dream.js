// Desenho do Senhor do Sono: a capa longuíssima em duas camadas de pano físico, desenhada célula por célula (preta com um céu que
// corre por dentro; o avesso, em índigo, mostra constelações), a barra que se desfaz em areia, a túnica fina, mangas largas que se
// esfarelam no punho, mãos pálidas de dedos longos, o elmo de osso liso com espinhas finas para trás como galhos, o rosto sem
// traços e os olhos que são dois pontos de estrela. Mais a bolsa de couro, a gema violeta, as mariposas e a HUD do Sono.
'use strict';

const SNO_SHADE_N = 8;
const SNO_EYE_R = 0.17;

// o céu da capa: estrelas em (u, v) que correm devagar; as constelações ficam presas no avesso
function snoBuildSky(n, seed) {
  const rr = rng(seed), out = [];
  for (let i = 0; i < n; i++) out.push({ u: rr(), v: rr(), d: 0.5 + rr(), s: rr() < 0.14 ? 2.6 : 1 + rr() * 0.9, ph: rr() * TAU });
  return out;
}
const SNO_SKY_A = snoBuildSky(74, 91), SNO_SKY_B = snoBuildSky(34, 17);
const SNO_CONSTELLATIONS = [
  [[0.18, 0.14], [0.34, 0.08], [0.46, 0.2], [0.36, 0.32], [0.2, 0.3], [0.18, 0.14]],
  [[0.62, 0.12], [0.74, 0.22], [0.86, 0.16], [0.8, 0.34], [0.92, 0.44]],
  [[0.12, 0.5], [0.26, 0.46], [0.38, 0.58], [0.3, 0.72], [0.44, 0.78]],
  [[0.56, 0.5], [0.68, 0.58], [0.62, 0.72], [0.78, 0.76], [0.88, 0.66], [0.68, 0.58]],
  [[0.2, 0.86], [0.34, 0.92], [0.5, 0.88], [0.62, 0.96]],
];
function snoBuildSpecks(n, seed) {
  const rr = rng(seed), out = [];
  for (let i = 0; i < n; i++) { const v = 0.74 + Math.pow(rr(), 0.6) * 0.26; out.push({ u: rr(), v, q: 1.3 + rr() * 2, tone: rr() }); }
  return out;
}
const SNO_SPECKS = snoBuildSpecks(70, 44);

let snoShades = null;
function snoShadeTable(look) {
  if (snoShades) return snoShades;
  const ramp = (lo, mid, hi) => Array.from({ length: SNO_SHADE_N }, (_, i) => {
    const u = i / (SNO_SHADE_N - 1);
    return u < 0.5 ? mixHex(lo, mid, u * 2) : mixHex(mid, hi, (u - 0.5) * 2);
  });
  snoShades = { outer: ramp('#04040a', look.night, look.nightHi), inner: ramp('#0e0a2a', look.lining, look.liningHi) };
  return snoShades;
}
// ponto da malha em (u, v), de 0 a 1, bilinear
function snoClothPt(cl, u, v, shift) {
  const fc = clamp(u, 0, 1) * (cl.cols - 1), fr = clamp(v, 0, 1) * (cl.rows - 1);
  const c = Math.min(cl.cols - 2, Math.floor(fc)), r = Math.min(cl.rows - 2, Math.floor(fr));
  const a = fc - c, b = fr - r;
  const i00 = cl.idx(c, r), i10 = cl.idx(c + 1, r), i01 = cl.idx(c, r + 1), i11 = cl.idx(c + 1, r + 1);
  return [lerp(lerp(cl.x[i00], cl.x[i10], a), lerp(cl.x[i01], cl.x[i11], a), b) + shift, lerp(lerp(cl.y[i00], cl.y[i10], a), lerp(cl.y[i01], cl.y[i11], a), b), c, r];
}
function snoSpark(ctx, x, y, r, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.22, y - r * 0.22); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.22, y + r * 0.22);
  ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.22, y + r * 0.22); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.22, y - r * 0.22);
  ctx.closePath(); ctx.fill();
}

// capa: a malha inteira. Pano esticado pega um pouco de luz; onde vira, aparece o avesso com as constelações
function drawSnoCloak(ctx, cl, look, shift, alpha, inner, t) {
  if (!cl.ready || alpha < 0.03) return;
  if (alpha < 0.95) { drawSnoRobePiece(ctx, cl, look, shift, alpha, inner ? look.lining : look.night); return; }
  const T = snoShadeTable(look), cols = cl.cols, rows = cl.rows;
  const flipped = cl.snoFlip || (cl.snoFlip = new Int8Array(cols * rows));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // contorno de tinta por baixo, célula por célula: o contorno da peça inteira fura onde o pano torce
  ctx.beginPath();
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = cl.idx(c, r), b = cl.idx(c + 1, r), q = cl.idx(c + 1, r + 1), d = cl.idx(c, r + 1);
      ctx.moveTo(cl.x[a] + shift, cl.y[a]); ctx.lineTo(cl.x[b] + shift, cl.y[b]); ctx.lineTo(cl.x[q] + shift, cl.y[q]); ctx.lineTo(cl.x[d] + shift, cl.y[d]); ctx.closePath();
    }
  }
  ctx.strokeStyle = look.ink; ctx.lineWidth = 3.4; ctx.stroke();
  const flare = cl.cfg.flare !== undefined ? cl.cfg.flare : 0.6;
  for (let r = 0; r < rows - 1; r++) {
    const kr = r / (rows - 2);
    for (let c = 0; c < cols - 1; c++) {
      const a = cl.idx(c, r), b = cl.idx(c + 1, r), q = cl.idx(c + 1, r + 1), d = cl.idx(c, r + 1);
      const ax = cl.x[a] + shift, bx = cl.x[b] + shift, qx = cl.x[q] + shift, dx = cl.x[d] + shift;
      const ay = cl.y[a], by = cl.y[b], qy = cl.y[q], dy = cl.y[d];
      const cross = (qx - ax) * (dy - by) - (qy - ay) * (dx - bx);
      const back = inner || cross < 0;
      flipped[r * cols + c] = back ? 1 : 0;
      const rest = cl.segW * (1 + flare * kr) || 1;
      const stretch = clamp(Math.hypot(bx - ax, by - ay) / rest, 0, 1.1);
      const tilt = clamp((dy - ay) / (cl.segH || 1), 0, 1);
      const lit = clamp(0.12 + stretch * 0.34 + (1 - kr) * 0.14 - (1 - tilt) * 0.1, 0, 1);
      ctx.fillStyle = (back ? T.inner : T.outer)[Math.min(SNO_SHADE_N - 1, Math.floor(lit * SNO_SHADE_N))];
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(qx, qy); ctx.lineTo(dx, dy); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.1; ctx.stroke();
    }
  }
  // dobras: as colunas do meio
  for (let c = 1; c < cols - 1; c++) {
    const col = catmullPts(cl.column(c, shift), 2);
    ctx.strokeStyle = inner ? 'rgba(8,4,30,0.34)' : 'rgba(0,0,0,0.42)'; ctx.lineWidth = 3; poly(ctx, col); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,150,230,0.1)'; ctx.lineWidth = 1.4; poly(ctx, col.map(p => [p[0] + 2.4, p[1]])); ctx.stroke();
  }
  // o céu que corre por dentro do pano preto
  const sky = inner ? SNO_SKY_B : SNO_SKY_A;
  for (const st of sky) {
    const u = (st.u + t * 0.014 * st.d) % 1, v = (st.v + t * 0.022 * st.d) % 1;
    if (v > 0.9) continue;
    const p = snoClothPt(cl, u, v, shift), tw = 0.55 + 0.45 * Math.sin(t * 2.4 * st.d + st.ph);
    ctx.globalAlpha = alpha * tw;
    if (st.s > 2) snoSpark(ctx, p[0], p[1], st.s + tw * 1.4, look.star);
    else { ctx.fillStyle = look.star; ctx.fillRect(p[0] - st.s / 2, p[1] - st.s / 2, st.s, st.s); }
  }
  ctx.globalAlpha = alpha;
  // as constelações do avesso: só onde o pano está virado (na camada de dentro, sempre)
  for (const line of SNO_CONSTELLATIONS) {
    let prev = null;
    for (const [u, v] of line) {
      const p = snoClothPt(cl, u, v, shift), on = flipped[p[3] * cols + p[2]];
      if (on && prev) {
        ctx.strokeStyle = 'rgba(214,204,255,0.72)'; ctx.lineWidth = 1.2;
        poly(ctx, [prev, p]); ctx.stroke();
      }
      if (on) snoSpark(ctx, p[0], p[1], 3.4 + Math.sin(t * 2 + u * 9) * 0.7, look.starHot);
      prev = on ? p : null;
    }
  }
  // a barra se desfaz: pontos de areia subindo pelo pano e um fio irregular na borda
  for (const q of SNO_SPECKS) {
    const p = snoClothPt(cl, q.u, q.v, shift);
    ctx.fillStyle = q.tone < 0.5 ? look.sandLo : q.tone < 0.85 ? look.sand : look.sandHi;
    ctx.fillRect(p[0] - q.q / 2, p[1] - q.q / 2, q.q, q.q);
  }
  ctx.restore();
}

// túnica e barras: a peça preenchida de uma vez, com dobras, fio pálido e areia na barra
function drawSnoRobePiece(ctx, cl, look, shift, alpha, col) {
  if (!cl.ready || alpha < 0.03) return;
  const out = catmullPts(cl.outline(shift), 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = col; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.6;
  poly(ctx, out); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  for (let c = 1; c < cl.cols - 1; c++) { poly(ctx, catmullPts(cl.column(c, shift), 2)); ctx.stroke(); }
  const rim = [];
  for (let c = 0; c < cl.cols; c++) { const i = cl.idx(c, cl.rows - 1), j = cl.idx(c, cl.rows - 2); rim.push([lerp(cl.x[i], cl.x[j], 0.18) + shift, lerp(cl.y[i], cl.y[j], 0.18)]); }
  ctx.strokeStyle = look.trim; ctx.lineWidth = 1.5; poly(ctx, catmullPts(rim, 3)); ctx.stroke();
  ctx.restore();
}

// perna fina e bota sem salto
function drawSnoLeg(ctx, hip, knee, foot, s, f, look, back) {
  const col = back ? look.tunLo : look.tun;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = look.ink; ctx.lineWidth = 12 * s; poly(ctx, [hip, knee, foot]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 9 * s; poly(ctx, [hip, knee, foot]); ctx.stroke();
  if (!back) { ctx.strokeStyle = look.tunHi; ctx.lineWidth = 1.5 * s; poly(ctx, [[lerp(hip[0], knee[0], 0.2), lerp(hip[1], knee[1], 0.2)], knee, [lerp(knee[0], foot[0], 0.8), lerp(knee[1], foot[1], 0.8)]]); ctx.stroke(); }
  // o pé segue a canela: reto no chão, apontando quando a perna sobe
  const dx = foot[0] - knee[0], dy = foot[1] - knee[1];
  const up = foot[1] < -4 ? Math.atan2(dy, dx) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  ctx.fillStyle = back ? look.tunLo : look.tun; ctx.strokeStyle = look.ink; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-7, -8); ctx.lineTo(-7, 1); ctx.lineTo(22, 1); ctx.quadraticCurveTo(15, -7, 4, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = look.trim; ctx.lineWidth = 1; poly(ctx, [[3, -6], [13, -3]]); ctx.stroke();
  ctx.restore();
}

// manga: fina do ombro ao cotovelo, abre em sino até o punho e pende; o punho esfarela
function drawSnoSleeve(ctx, sh, e, h, s, look, back, t) {
  const col = back ? look.tunLo : look.tun;
  const cuff = [lerp(e[0], h[0], 0.74), lerp(e[1], h[1], 0.74)];
  const dx = cuff[0] - e[0], dy = cuff[1] - e[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const sway = Math.sin(t * 1.6 + sh[0] * 0.01) * 2;
  const w0 = 6.6 * s, w1 = 15 * s;
  // de que lado o pano pende: sempre para baixo
  const sn = ny >= 0 ? 1 : -1;
  const drop = [cuff[0] + nx * sn * w1 * 1.7 + sway, cuff[1] + ny * sn * w1 * 1.7 + 6 * s];
  const body = [
    [sh[0] - nx * w0, sh[1] - ny * w0], [e[0] - nx * w0, e[1] - ny * w0], [cuff[0] - nx * sn * w1 * 0.3, cuff[1] - ny * sn * w1 * 0.3],
    drop, [lerp(cuff[0], e[0], 0.45) + nx * sn * w1 * 0.9, lerp(cuff[1], e[1], 0.45) + ny * sn * w1 * 0.9], [e[0] + nx * w0, e[1] + ny * w0], [sh[0] + nx * w0, sh[1] + ny * w0],
  ];
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = col; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.8;
  poly(ctx, catmullPts(body.concat([body[0]]), 2)); ctx.closePath(); ctx.fill(); ctx.stroke();
  // avesso índigo visto pela boca da manga
  ctx.fillStyle = look.lining;
  poly(ctx, [[cuff[0] - nx * sn * w1 * 0.26, cuff[1] - ny * sn * w1 * 0.26], drop, [lerp(cuff[0], drop[0], 0.5) - dx / L * 8 * s, lerp(cuff[1], drop[1], 0.5) - dy / L * 8 * s]]); ctx.closePath(); ctx.fill();
  // dobra e fio pálido
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.7;
  poly(ctx, [[e[0], e[1]], [lerp(e[0], drop[0], 0.7), lerp(e[1], drop[1], 0.7)]]); ctx.stroke();
  ctx.strokeStyle = back ? 'rgba(170,166,196,0.45)' : look.trim; ctx.lineWidth = 1.4;
  poly(ctx, [[cuff[0] - nx * sn * w1 * 0.26, cuff[1] - ny * sn * w1 * 0.26], drop]); ctx.stroke();
  // o punho vira areia
  const rr = rng(Math.floor(t * 8) + (back ? 5 : 9));
  for (let i = 0; i < 9; i++) {
    const k = rr(), x = lerp(cuff[0], drop[0], k) + (rr() - 0.5) * 7, y = lerp(cuff[1], drop[1], k) + rr() * 9, q = 1.5 + rr() * 2;
    ctx.fillStyle = look.sandInk; ctx.fillRect(x - q / 2 - 0.6, y - q / 2 + 0.6, q + 1.2, q + 1.2);
    ctx.fillStyle = rr() < 0.3 ? look.sandHi : look.sand; ctx.fillRect(x - q / 2, y - q / 2, q, q);
  }
}
// mão pálida de dedos longos; a energia abre os dedos
function drawSnoHand(ctx, e, h, s, look, heat, back) {
  const a0 = Math.atan2(h[1] - e[1], h[0] - e[0]), spread = 0.2 + heat * 0.34, skin = back ? look.skinLo : look.skin;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const a = a0 + i * spread * 0.5 + (i === -2 ? -0.5 : 0), l = (i === -2 ? 10 : 18 - Math.abs(i) * 1.8) * s;
    const kn = [h[0] + Math.cos(a) * l * 0.55, h[1] + Math.sin(a) * l * 0.55], tip = [kn[0] + Math.cos(a + heat * i * 0.1) * l * 0.5, kn[1] + Math.sin(a + heat * i * 0.1) * l * 0.5];
    ctx.strokeStyle = look.ink; ctx.lineWidth = 2.9 * s; poly(ctx, [h, kn, tip]); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 1.6 * s; poly(ctx, [h, kn, tip]); ctx.stroke();
  }
  ctx.fillStyle = look.ink; circle(ctx, h[0], h[1], 4.6 * s); ctx.fill();
  ctx.fillStyle = skin; circle(ctx, h[0], h[1], 3.4 * s); ctx.fill();
}

// tronco: túnica estreita com gola alta atrás do pescoço, faixa pálida na cintura
function drawSnoTorso(ctx, S, look, Fr) {
  const s = S.R.s, T = S.R.torso, tw = 11 * s, ka = Math.max(0.55, Fr.fa);
  const at = (a, b) => snoAt(S, Fr, a, b * ka);
  ctx.lineJoin = 'round';
  const body = [at(T * 1.0, -tw * 0.92), at(T * 0.72, -tw * 0.74), at(T * 0.34, -tw * 0.56), at(-6 * s, -tw * 0.72), at(-6 * s, tw * 0.72), at(T * 0.34, tw * 0.58), at(T * 0.72, tw * 0.72), at(T * 1.0, tw * 0.8)];
  ctx.fillStyle = look.tun; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.8;
  poly(ctx, body); ctx.closePath(); ctx.fill(); ctx.stroke();
  // sombra das costas e o traço claro do peito
  ctx.fillStyle = look.tunLo;
  poly(ctx, [at(T * 0.98, -tw * 0.88), at(T * 0.72, -tw * 0.7), at(T * 0.34, -tw * 0.52), at(-4 * s, -tw * 0.68), at(-4 * s, -tw * 0.1), at(T * 0.34, -tw * 0.04), at(T * 0.9, -tw * 0.14)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.tunHi; ctx.lineWidth = 1.6 * s;
  poly(ctx, [at(T * 0.9, tw * 0.5), at(T * 0.5, tw * 0.38), at(T * 0.12, tw * 0.42)]); ctx.stroke();
  // a abertura da gola e o fio de prata descendo
  ctx.strokeStyle = look.trim; ctx.lineWidth = 1.4;
  poly(ctx, [at(T * 0.98, tw * 0.44), at(T * 0.7, tw * 0.28), at(T * 0.34, tw * 0.24), at(4 * s, tw * 0.3)]); ctx.stroke();
  // faixa da cintura
  const b0 = at(4 * s, -tw * 0.74), b1 = at(4 * s, tw * 0.74);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = look.ink; ctx.lineWidth = 6.4 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = look.trim; ctx.lineWidth = 3.8 * s; poly(ctx, [b0, b1]); ctx.stroke();
}
// a gola alta: duas pontas rígidas atrás da cabeça, como a borda de uma folha
function drawSnoCollar(ctx, S, look, Fr) {
  const s = S.R.s, N = S.neck, f = Fr.f;
  const P = (a, b) => [N[0] + Fr.ux * a * s + Fr.nx * b * s, N[1] + Fr.uy * a * s + Fr.ny * b * s];
  ctx.lineJoin = 'miter';
  ctx.fillStyle = look.tun; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.6;
  poly(ctx, [P(-5, 8), P(6, 12), P(22, 2), P(12, -8), P(34, -18), P(15, -22), P(-8, -14)]); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = look.lining;
  poly(ctx, [P(0, 6), P(16, 2), P(9, -6), P(24, -16), P(10, -18), P(-4, -8)]); ctx.closePath(); ctx.fill();
  ctx.lineJoin = 'round';
  void f;
}

// ---------- a cabeça ----------
const SNO_SPINES = [
  [[-0.2, -1.1], [-0.82, -1.9], [-1.52, -2.46], [[-1.0, -2.06], [-0.92, -2.62]]],
  [[-0.72, -0.86], [-1.62, -1.46], [-2.62, -1.72], [[-1.82, -1.58], [-2.14, -2.2]]],
  [[-1.0, -0.5], [-2.0, -0.92], [-3.14, -0.96], [[-2.24, -1.0], [-2.72, -1.5]]],
  [[-1.12, -0.1], [-2.06, -0.28], [-3.0, -0.08], [[-2.3, -0.26], [-2.86, -0.66]]],
  [[-1.02, 0.28], [-1.74, 0.34], [-2.42, 0.72], [[-1.96, 0.42], [-2.5, 0.28]]],
];
function drawSnoHead(ctx, S, look, env, ex) {
  const hr = S.R.hr, H = snoHeadFrame(S), heat = ex ? ex.heat : 0, sw = ex ? ex.spine : 0;
  ctx.save();
  const k = Math.max(0.55, H.fa);
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // espinhas: galhos finos de osso para trás, que atrasam um pouco atrás da cabeça
  for (let i = 0; i < SNO_SPINES.length; i++) {
    const [a, b, c, fork] = SNO_SPINES[i];
    const bend = (u) => P(u[0], u[1] + sw * (Math.abs(u[0]) - 1) * 0.5);
    const pts = catmullPts([bend(a), bend(b), bend(c)], 4);
    ctx.fillStyle = look.ink; taper(ctx, pts, 5.6, 2.4); ctx.fill();
    ctx.fillStyle = look.bone; taper(ctx, pts, 3.4, 0.7); ctx.fill();
    const fk = [bend(fork[0]), bend(fork[1])];
    ctx.fillStyle = look.ink; taper(ctx, fk, 3.8, 2); ctx.fill();
    ctx.fillStyle = look.boneLo; taper(ctx, fk, 2.1, 0.5); ctx.fill();
  }
  // o rosto: longo, sem boca nem nariz
  const face = [P(0.98, -0.42), P(1.04, 0.06), P(0.96, 0.52), P(0.74, 0.96), P(0.42, 1.2), P(0.1, 1.08), P(-0.26, 0.6), P(-0.42, -0.1)];
  poly(ctx, catmullPts(face.concat([face[0]]), 2)); ctx.closePath();
  ctx.fillStyle = look.skin; ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 2; ctx.stroke();
  // a sombra na parte de trás do rosto e a maçã funda
  ctx.fillStyle = look.skinLo;
  poly(ctx, [P(-0.28, 0.58), P(0.08, 1.04), P(0.26, 1.12), P(0.16, 0.66), P(0.02, 0.3), P(0.06, 0), P(-0.4, -0.1)]); ctx.closePath(); ctx.fill();
  // os olhos: fundo escuro e um ponto de estrela em cada
  for (const [ex0, ey0, r] of [[0.76, 0.06, 1], [0.34, 0.03, 0.84]]) {
    const q = P(ex0, ey0), tw = 0.86 + Math.sin(env.time * 3.1 + ex0 * 9) * 0.14, R = SNO_EYE_R * 2.3 * hr * r * tw * (1 + heat * 0.45);
    ctx.fillStyle = '#0c0c1c'; circle(ctx, q[0], q[1], 0.2 * hr * r); ctx.fill();
    snoSpark(ctx, q[0], q[1], R + 2, '#0c0c1c');
    snoSpark(ctx, q[0], q[1], R, heat > 0.4 ? look.starHot : look.star);
    ctx.fillStyle = look.starHot; circle(ctx, q[0], q[1], 1.1 + heat * 0.8); ctx.fill();
  }
  // o elmo: casca lisa de osso, da testa à nuca, sem nada no rosto
  const shell = [P(1.06, -0.36), P(0.92, -0.92), P(0.34, -1.26), P(-0.42, -1.24), P(-1.02, -0.8), P(-1.2, -0.1), P(-1.04, 0.52), P(-0.66, 0.92), P(-0.4, 0.56), P(-0.24, 0.1), P(0.16, -0.26), P(0.62, -0.34)];
  poly(ctx, catmullPts(shell.concat([shell[0]]), 2)); ctx.closePath();
  const gr = ctx.createLinearGradient(P(0.6, -1.2)[0], P(0.6, -1.2)[1], P(-1, 0.8)[0], P(-1, 0.8)[1]);
  gr.addColorStop(0, look.boneHi); gr.addColorStop(0.5, look.bone); gr.addColorStop(1, look.boneLo);
  ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = look.ink; ctx.lineWidth = 2.4; ctx.stroke();
  // a aba sobre os olhos e o sulco do osso
  ctx.strokeStyle = 'rgba(56,50,38,0.75)'; ctx.lineWidth = 1.5;
  { const a = P(0.86, -0.72), b = P(0.1, -1.0), c = P(-0.86, -0.42); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,252,240,0.8)'; ctx.lineWidth = 1.7;
  { const a = P(0.66, -0.98), b = P(0.1, -1.14), c = P(-0.44, -1.06); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); }
  ctx.restore();
}

// ---------- bolsa e gema ----------
function drawSnoPouch(ctx, ex, look, s, shift) {
  const R = ex.pouch;
  if (!R.ready) return;
  const a = R.pts[0], m = R.pts[R.n - 2], b = R.pts[R.n - 1];
  const ang = Math.atan2(b[1] - m[1], b[0] - m[0]) - Math.PI / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = look.ink; ctx.lineWidth = 4; poly(ctx, [[a[0] + shift, a[1]], [m[0] + shift, m[1]]]); ctx.stroke();
  ctx.strokeStyle = look.leatherHi; ctx.lineWidth = 2; poly(ctx, [[a[0] + shift, a[1]], [m[0] + shift, m[1]]]); ctx.stroke();
  ctx.translate(b[0] + shift, b[1]); ctx.rotate(ang); ctx.scale(s, s);
  // saco de couro: boca amarrada, barriga pesada
  ctx.fillStyle = look.leather; ctx.strokeStyle = look.ink; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-5, -9); ctx.bezierCurveTo(-15, -2, -16, 15, -2, 16); ctx.bezierCurveTo(12, 17, 15, 0, 5, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = look.leatherLo;
  ctx.beginPath(); ctx.moveTo(-2, 16); ctx.bezierCurveTo(10, 16, 13, 4, 8, -3); ctx.quadraticCurveTo(8, 10, -2, 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.leatherHi; ctx.lineWidth = 1.5; poly(ctx, [[-8, 2], [-9, 9]]); ctx.stroke();
  // cordão e a areia na boca
  ctx.strokeStyle = look.sandInk; ctx.lineWidth = 3; poly(ctx, [[-6, -8], [6, -8]]); ctx.stroke();
  ctx.strokeStyle = look.trim; ctx.lineWidth = 1.4; poly(ctx, [[-6, -8], [6, -8]]); ctx.stroke();
  ctx.fillStyle = look.sand; ctx.fillRect(-3, -12, 6, 3);
  ctx.restore();
}
function drawSnoGem(ctx, ex, look, s, shift, env) {
  const R = ex.gem;
  if (!R.ready) return;
  const pts = R.pts.map(p => [p[0] + shift, p[1]]), b = pts[R.n - 1];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = look.ink; ctx.lineWidth = 2.6; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = look.trim; ctx.lineWidth = 1.1; poly(ctx, pts); ctx.stroke();
  const r = 6.6 * s, tw = 0.5 + 0.5 * Math.sin(env.time * 2.3);
  ctx.fillStyle = look.ink;
  poly(ctx, [[b[0], b[1] - r - 2], [b[0] + r * 0.8 + 2, b[1]], [b[0], b[1] + r * 1.3 + 2], [b[0] - r * 0.8 - 2, b[1]]]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.gem;
  poly(ctx, [[b[0], b[1] - r], [b[0] + r * 0.8, b[1]], [b[0], b[1] + r * 1.3], [b[0] - r * 0.8, b[1]]]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.gemLo;
  poly(ctx, [[b[0], b[1] - r], [b[0], b[1] + r * 1.3], [b[0] + r * 0.8, b[1]]]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.gemHi; ctx.globalAlpha = 0.5 + tw * 0.5;
  poly(ctx, [[b[0] - r * 0.42, b[1] - r * 0.1], [b[0] - r * 0.08, b[1] - r * 0.7], [b[0] - r * 0.1, b[1]]]); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------- HUD do Sono ----------
// a mesma geometria da barra de vida de hud.js: a reserva aparece como a parte branca na ponta da vida do oponente
function snoHudReserve(ctx, M, O, K) {
  const n = O.snoDreamDmg || 0;
  if (n <= 0) return;
  const V = Display.view, i = O.slot, cx = V.x + V.w / 2, top = V.y + 26 * K, w = Math.min(V.w * 0.4, 760 * K), h = 34 * K;
  const dir = i === 0 ? -1 : 1, x0 = cx + dir * 70 * K, sl = h * 0.6;
  const hp = O.hp / O.hpMax, lh = 1 - hp, r = Math.min(hp, n / O.hpMax);
  const quad = (u0, u1, y, hh) => {
    const xa = x0 + dir * w * u0, xb = x0 + dir * w * u1;
    ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.lineTo(xb - dir * sl, y + hh); ctx.lineTo(xa - dir * sl, y + hh); ctx.closePath();
  };
  const pulse = 0.5 + 0.5 * Math.sin(HUD.pulse * 5);
  ctx.save();
  quad(lh, lh + r, top, h); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.clip();
  ctx.strokeStyle = `rgba(109,85,200,${0.45 + pulse * 0.35})`; ctx.lineWidth = 4 * K;
  const xL = x0 + dir * w * lh - dir * sl - 40 * K, span = w * r + sl + 60 * K;
  for (let d = (HUD.pulse * 20 * K) % (14 * K); d < span; d += 14 * K) {
    const x = xL + dir * d;
    ctx.beginPath(); ctx.moveTo(x, top - 2); ctx.lineTo(x + dir * sl, top + h + 2); ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  quad(lh, lh + r, top, h); ctx.strokeStyle = '#2a1e6a'; ctx.lineWidth = 2.4 * K; ctx.stroke();
  ctx.restore();
}
// a tira do Sono fica abaixo do medidor de QUEM SONHA: é dele que ela fala
function snoHudSleep(ctx, M, F, O, B) {
  const K = B.K, V = Display.view, w = B.w, h = 16 * K, i = O.slot;
  const x = i === 0 ? V.x + 34 * K : V.x + V.w - 34 * K - w, y = B.y + B.h + 7 * K, left = i === 0;
  const v = O.snoSleep || 0, tier = snoTier(v), sleeping = O.st === 'snoNap';
  ctx.save();
  ctx.fillStyle = 'rgba(6,6,14,0.86)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
  ctx.fillStyle = 'rgba(109,85,200,0.22)'; ctx.fillRect(x, y, w, h);
  const fw = w * clamp(v / SNO_MAX, 0, 1);
  ctx.fillStyle = sleeping ? '#f8ecc2' : tier === 2 ? '#8a5cf0' : tier === 1 ? '#a99ae0' : '#d6cdf0';
  if (left) ctx.fillRect(x, y, fw, h); else ctx.fillRect(x + w - fw, y, fw, h);
  for (const t of [SNO_T1, SNO_T2]) { const tx = left ? x + w * t / SNO_MAX : x + w - w * t / SNO_MAX; ctx.fillStyle = '#000'; ctx.fillRect(tx - 1 * K, y, 2 * K, h); }
  const text = sleeping ? 'DORMINDO: APERTE OS BOTÕES' : O.snoWakeT > 0 && v < SNO_T2 ? 'DESPERTO' : tier === 2 ? 'PESADO: COMANDOS ATRASADOS' : tier === 1 ? 'SONOLENTO: ANDA DEVAGAR' : 'SONO';
  ctx.font = `${Math.round(16 * K)}px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle'; ctx.textAlign = left ? 'left' : 'right';
  ctx.lineWidth = 3 * K; ctx.strokeStyle = '#06060e'; ctx.lineJoin = 'round';
  const tx = left ? x + 5 * K : x + w - 5 * K;
  ctx.strokeText(text, tx, y + h / 2 + 0.5 * K);
  ctx.fillStyle = '#ffffff'; ctx.fillText(text, tx, y + h / 2 + 0.5 * K);
  ctx.restore();
}

Object.assign(CHAR_DEFS.dream.look, {
  attach(view) { return new SnoRig(view); },
  // ao lado do medidor dele: o que ele pode fazer agora com o sonho
  hudLabel(M, F, O) {
    if (F.snoRealmT === undefined || !O) return null;
    if (F.snoRealmT > 0) return { text: `O SONHAR ${Math.ceil(F.snoRealmT / 60)}s · RESERVA ${O.snoDreamDmg || 0}`, color: '#f8ecc2' };
    if (F.snoRealmCd > 0) return { text: `SONHAR EM ${Math.ceil(F.snoRealmCd / 60)}s`, color: '#a99ae0' };
    if (O.st === 'snoNap' || O.snoSleep >= SNO_T2) return { text: '↓ + PESADO: O SONHAR', color: '#ffe14d' };
    return { text: `SONO ${Math.round(O.snoSleep || 0)}`, color: '#d6cdf0' };
  },
  hudDraw(ctx, M, F, B) {
    const O = M.fighters[1 - B.side];
    if (F.snoRound === undefined || !O || O.snoSleep === undefined) return;
    snoHudSleep(ctx, M, F, O, B);
    snoHudReserve(ctx, M, O, B.K);
  },
  // atrás do corpo: mariposas de trás, as duas camadas da capa
  drawBack(ctx, S, view, env) {
    const ex = view.extra, vis = S.P[PX.vis], shift = view.shakeX || 0;
    if (!ex) return;
    drawSnoMoths(ctx, ex, this, env, -1);
    const [lining, cape] = view.cloths;
    drawSnoCloak(ctx, lining, this, shift, vis, true, env.time);
    drawSnoCloak(ctx, cape, this, shift, vis, false, env.time);
  },
  // sobre o corpo: perna e manga de trás, barra de trás, perna da frente, tronco, painel da frente, bolsa, gola, cabeça e gema
  drawBody(ctx, S, view, env) {
    const s = S.R.s, f = Math.sign(S.face) || 1, Fr = snoFrame(S), heat = clamp(S.P[PX.glow], 0, 1), ex = view.extra, vis = S.P[PX.vis], shift = view.shakeX || 0;
    if (vis < 0.03) return;
    ctx.save();
    ctx.globalAlpha = vis;
    drawSnoSleeve(ctx, S.sh, S.eB, S.hB, s, this, true, env.time);
    drawSnoHand(ctx, S.eB, S.hB, s, this, heat * 0.6, true);
    drawSnoLeg(ctx, S.hip, S.kB, S.fB, s, f, this, true);
    drawSnoRobePiece(ctx, view.cloths[2], this, shift, vis, this.tunLo);
    drawSnoLeg(ctx, S.hip, S.kF, S.fF, s, f, this, false);
    drawSnoCollar(ctx, S, this, Fr);
    drawSnoTorso(ctx, S, this, Fr);
    drawSnoRobePiece(ctx, view.cloths[3], this, shift, vis, this.tun);
    if (ex) drawSnoPouch(ctx, ex, this, s, shift);
    drawSnoHead(ctx, S, this, env, ex);
    if (ex) drawSnoGem(ctx, ex, this, s, shift, env);
    ctx.restore();
  },
  // na frente: a manga e a mão da frente, a areia em forma, as mariposas da frente e os grãos que caem
  drawFront(ctx, S, view, env) {
    const s = S.R.s, heat = clamp(S.P[PX.glow], 0, 1), ex = view.extra, vis = S.P[PX.vis];
    ctx.save();
    ctx.globalAlpha = vis;
    drawSnoSleeve(ctx, S.sh, S.eF, S.hF, s, this, false, env.time);
    drawSnoHand(ctx, S.eF, S.hF, s, this, heat, false);
    ctx.restore();
    if (!ex) return;
    if (vis > 0.3) drawSnoSandForm(ctx, S, ex, this, env.time);
    drawSnoMoths(ctx, ex, this, env, 1);
    drawSnoGrains(ctx, ex.grains, this, view.shakeX || 0);
  },
});
