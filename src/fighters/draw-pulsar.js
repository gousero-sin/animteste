// The Cosmos Upgrade — desenho de Pulsara, a Estrela Giratória. Pequena e densa, pernas longas de malha azul-noite com a
// costura ciano, sempre na meia-ponta (o pé desenhado segue a canela, a ponta esticada). Collant azul-noite com a estrela
// no peito que acende com o golpe; o saiote magenta em anel (pano `waist`, abre com o giro, no draw-pulsar-rig.js); faixas
// ciano nos tornozelos. Pele branco-azulada; cabeça pequena e redonda com o coque e o visor ciano; as duas fitas de luz.
// Atrás de tudo: os DOIS FEIXES do farol atravessando o palco no ângulo F.plsAng (o mesmo da simulação). O da frente é
// mais forte; no Glitch eles tremem magenta; no Magnetar engrossam e queimam. Mãos (`aux`): 0 mão de bailarina, 1 punho,
// 2 leque aberto, 3 a mão que agarra. HUD: o mostrador do farol (dois ponteiros, cinco pontos de Giro e a marca do
// oponente, que acende quando o feixe passa por ela).
'use strict';

function plsFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function plsSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// referencial do corpo (u: do quadril ao pescoço; n: para a frente)
function plsFrame(S, a = S.hip, b = S.neck) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = b[0] - a[0], uy = b[1] - a[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const plsAt = (S, Fr, o, a, b) => [o[0] + Fr.ux * a + Fr.nx * b, o[1] + Fr.uy * a + Fr.ny * b];

// ---------- o farol: dois feixes opostos que atravessam o palco ----------
function plsDrawBeams(ctx, S, ex, L) {
  if (!ex || !ex.F) return;
  const F = ex.F, f = Math.sign(S.face) || 1, c = plsCore(S), a = ex.ang, mag = ex.mag, gl = ex.glitch, t = ex.t;
  const fr = plsFront(a);
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    const ang = a + k * 180, d = plsDirOf(ang, f), front = Math.abs(plsFront(ang) - fr) < 1;
    const len = 1700, jx = gl > 0.1 ? Math.sin(t * 2.7 + k) * 6 * gl : 0;
    const p0 = [c[0] + d[0] * 26, c[1] + d[1] * 26], p1 = [c[0] + d[0] * len + jx, c[1] + d[1] * len - jx];
    const rgb = gl > 0.3 ? PLS_MAG_RGB : L.beam.rgb, base = front ? 0.5 : 0.24, boost = Math.max(mag, ex.pass * (front ? 1 : 0));
    // brilho largo
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${rgb},${(base * 0.35 + boost * 0.3) * S.P[PX.vis]})`;
    ctx.lineWidth = 10 + mag * 26 + ex.pass * 6; poly(ctx, [p0, p1]); ctx.stroke();
    if (mag > 0.05) { ctx.strokeStyle = `rgba(${PLS_MAG_RGB},${0.35 * mag})`; ctx.lineWidth = 30 * mag; poly(ctx, [p0, p1]); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over';
    // o fio de luz: tracejado no Glitch (o sinal falhando), contínuo no resto
    if (gl > 0.3) ctx.setLineDash([22, 10, 4, 10]);
    ctx.strokeStyle = `rgba(255,255,255,${(front ? 0.85 : 0.45) * S.P[PX.vis]})`;
    ctx.lineWidth = front ? 2 + mag * 4 : 1.2 + mag * 4; poly(ctx, [p0, p1]); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  void F;
}

// halo: o anel do campo atrás do peito, que gira na velocidade do farol
function plsHalo(ctx, S, ex, L) {
  const c = plsCore(S), s = S.R.s, a = ex ? ex.ang * DEG : 0, h = ex ? ex.heat : 0, mag = ex ? ex.mag : 0, fa = Math.max(0.35, Math.abs(S.face));
  ctx.save();
  ctx.translate(c[0], c[1]); ctx.scale(fa, 1);
  ctx.globalAlpha *= 0.55 + h * 0.3;
  const R = (40 + h * 10 + mag * 16) * s;
  ctx.strokeStyle = PLS_INK; ctx.lineWidth = 4; circle(ctx, 0, 0, R); ctx.stroke();
  ctx.strokeStyle = mag > 0.3 ? L.field.hi : L.field.base; ctx.lineWidth = 2; circle(ctx, 0, 0, R); ctx.stroke();
  // os dois ponteiros curtos no anel (lido de perto: o eixo dela)
  for (let k = 0; k < 2; k++) {
    const r = -(a + k * Math.PI) * (Math.sign(S.face) || 1);
    const x = Math.cos(r) * R, y = Math.sin(r) * R;
    ctx.fillStyle = PLS_INK; circle(ctx, x, y, 5 * s); ctx.fill();
    ctx.fillStyle = k ? L.beam.cyan : '#ffffff'; circle(ctx, x, y, 3.2 * s); ctx.fill();
  }
  ctx.restore();
}

// ---------- pernas: malha azul-noite, costura ciano, faixa no tornozelo e a meia-ponta ----------
function plsFoot(ctx, k, foot, s, f, L, back) {
  // o pé continua a canela (meia-ponta): no chão, quase de pé; no ar, a ponta estica
  const air = foot[1] < -6, a = Math.atan2(foot[1] - k[1], foot[0] - k[0]);
  const rot = air ? a - Math.PI / 2 : lerp(a - Math.PI / 2, 0, 0.55) + f * 0.35;
  ctx.save();
  ctx.translate(foot[0], foot[1] - (air ? 0 : 6 * s)); ctx.rotate(rot); ctx.scale(f * s, s);
  plsFill(ctx, [[-5, -10], [5, -10], [7, 2], [5, 12], [0, 15], [-4, 11], [-6, 0]], back ? L.skin.shade : L.skin.base, PLS_INK, 1.8);
  // fita da sapatilha cruzando o peito do pé
  ctx.strokeStyle = back ? L.field.shade : L.field.base; ctx.lineWidth = 1.6;
  poly(ctx, [[-5, -6], [6, -1]]); ctx.stroke(); poly(ctx, [[-5, -1], [6, -6]]); ctx.stroke();
  ctx.restore();
}
function plsLeg(ctx, hip, knee, foot, s, f, L, R, back) {
  const U = L.suit, w0 = R.lw * 0.62, w1 = R.lw * 0.5, w2 = R.lw * 0.32;
  plsFoot(ctx, knee, foot, s, f, L, back);
  const a0 = plsSide(hip, knee, w0), a1 = plsSide(hip, knee, w1), b1 = plsSide(knee, foot, w1), b2 = plsSide(knee, foot, w2);
  const ank = [lerp(knee[0], foot[0], 0.94), lerp(knee[1], foot[1], 0.94)];
  const thigh = [[hip[0] + a0[0], hip[1] + a0[1]], [knee[0] + a1[0], knee[1] + a1[1]], [knee[0] - a1[0], knee[1] - a1[1]], [hip[0] - a0[0], hip[1] - a0[1]]];
  const shin = [[knee[0] + b1[0], knee[1] + b1[1]], [ank[0] + b2[0], ank[1] + b2[1]], [ank[0] - b2[0], ank[1] - b2[1]], [knee[0] - b1[0], knee[1] - b1[1]]];
  const col = back ? U.shade : U.base;
  plsFill(ctx, thigh, null, PLS_INK, 3); plsFill(ctx, shin, null, PLS_INK, 3);
  ctx.fillStyle = PLS_INK; circle(ctx, knee[0], knee[1], w1 + 1.5); ctx.fill();
  plsFill(ctx, thigh, col, null); plsFill(ctx, shin, col, null);
  ctx.fillStyle = col; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  // a costura ciano por fora da perna
  ctx.strokeStyle = back ? 'rgba(57,200,255,0.45)' : U.seam; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, [[hip[0] + a0[0] * 0.5, hip[1] + a0[1] * 0.5], [knee[0] + a1[0] * 0.5, knee[1] + a1[1] * 0.5], [ank[0] + b2[0] * 0.4, ank[1] + b2[1] * 0.4]]); ctx.stroke();
  // faixa do tornozelo
  const w = plsSide(knee, foot, w2 * 1.5), p = [lerp(knee[0], foot[0], 0.84), lerp(knee[1], foot[1], 0.84)];
  ctx.strokeStyle = PLS_INK; ctx.lineWidth = 5 * s; poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0], p[1] - w[1]]]); ctx.stroke();
  ctx.strokeStyle = back ? '#2aa3d6' : L.beam.cyan; ctx.lineWidth = 3 * s; poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0], p[1] - w[1]]]); ctx.stroke();
}

// ---------- braços: pele branco-azulada, finos e longos ----------
function plsArm(ctx, sh, e, h, s, R, L, back) {
  const K = L.skin, w0 = R.lw * 0.46, w1 = R.lw * 0.38, w2 = R.lw * 0.3, col = back ? K.shade : K.base;
  const a = plsSide(sh, e, w0), b = plsSide(sh, e, w1), c = plsSide(e, h, w1), d = plsSide(e, h, w2);
  const upper = [[sh[0] + a[0], sh[1] + a[1]], [e[0] + b[0], e[1] + b[1]], [e[0] - b[0], e[1] - b[1]], [sh[0] - a[0], sh[1] - a[1]]];
  const fore = [[e[0] + c[0], e[1] + c[1]], [h[0] + d[0], h[1] + d[1]], [h[0] - d[0], h[1] - d[1]], [e[0] - c[0], e[1] - c[1]]];
  plsFill(ctx, upper, null, PLS_INK, 3); plsFill(ctx, fore, null, PLS_INK, 3);
  ctx.fillStyle = PLS_INK; circle(ctx, e[0], e[1], w1 + 1.4); ctx.fill(); circle(ctx, sh[0], sh[1], w0 + 1.4); ctx.fill();
  plsFill(ctx, upper, col, null); plsFill(ctx, fore, col, null);
  ctx.fillStyle = col; circle(ctx, e[0], e[1], w1); ctx.fill(); circle(ctx, sh[0], sh[1], w0); ctx.fill();
  // a luva curta do collant no ombro
  ctx.fillStyle = back ? L.suit.shade : L.suit.base; circle(ctx, sh[0], sh[1], w0 * 0.9); ctx.fill();
}
function plsFinger(ctx, x0, y0, x1, y1, w, col) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = PLS_INK; ctx.lineWidth = w + 2; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
}
function plsHand(ctx, e, h, shape, s, f, L, heat, back) {
  const K = L.skin, col = back ? K.shade : K.base, a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(a); ctx.scale(s * 0.9, s * 0.9 * f);
  if (shape === 1) {
    plsFill(ctx, [[-3, -6], [7, -6], [10, -2], [10, 4], [6, 6], [-3, 5]], col, PLS_INK, 1.6);
  } else if (shape === 2) {
    // leque: os dedos abertos (o tiro, o Glitch)
    plsFill(ctx, [[-3, -5], [7, -6], [8, 4], [-3, 5]], col, PLS_INK, 1.6);
    for (let i = 0; i < 4; i++) { const r = (-40 + i * 22) * DEG; plsFinger(ctx, 6, -2 + i, 6 + Math.cos(r) * 12, -2 + i + Math.sin(r) * 12, 2.4, col); }
    plsFinger(ctx, 0, 4, 6, 11, 2.6, col);
  } else if (shape === 3) {
    plsFill(ctx, [[-3, -6], [7, -6], [9, 4], [-3, 5]], col, PLS_INK, 1.6);
    for (let i = 0; i < 3; i++) { const y = -5 + i * 3.6; plsFinger(ctx, 7, y, 12, y - 1, 2.4, col); plsFinger(ctx, 12, y - 1, 12, y + 3, 2.2, col); }
  } else {
    // mão de bailarina: dedos juntos e longos, o médio um pouco abaixo, o polegar escondido
    plsFill(ctx, [[-3, -5], [6, -5], [16, -2], [18, 1], [14, 3], [6, 4], [-3, 4]], col, PLS_INK, 1.6);
    ctx.strokeStyle = 'rgba(16,22,34,0.45)'; ctx.lineWidth = 0.8; poly(ctx, [[7, -1.4], [15, 0]]); ctx.stroke();
  }
  ctx.restore();
  if (heat > 0.05 && !back) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const R = 18 + heat * 16, g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], R);
    g.addColorStop(0, `rgba(${PLS_GLOW_RGB},${0.6 * heat})`); g.addColorStop(1, `rgba(${PLS_GLOW_RGB},0)`);
    ctx.fillStyle = g; circle(ctx, h[0], h[1], R); ctx.fill(); ctx.restore();
  }
}

// ---------- tronco: collant, a estrela no peito ----------
function plsStar(ctx, x, y, r, rot, fill, edge) {
  const pts = [];
  for (let i = 0; i < 8; i++) { const a = rot + i / 8 * TAU, d = i % 2 ? r * 0.42 : r; pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
  plsFill(ctx, pts, fill, edge, 1.4);
}
function plsTorso(ctx, S, L, Fr, ex) {
  const R = S.R, s = R.s, tw = R.tw, T = R.torso, ka = Math.max(0.5, Fr.fa), U = L.suit;
  const at = (a, b) => plsAt(S, Fr, S.hip, a, b * ka);
  // collant: cintura fina, peito pequeno, ombros estreitos
  const body = [at(T * 1.0, -tw * 0.58), at(T * 0.62, -tw * 0.62), at(T * 0.3, -tw * 0.5), at(-2 * s, -tw * 0.6), at(-2 * s, tw * 0.6), at(T * 0.3, tw * 0.52), at(T * 0.66, tw * 0.74), at(T * 1.0, tw * 0.56)];
  plsFill(ctx, body, U.base, PLS_INK, 2.6);
  plsFill(ctx, [at(T * 1.0, -tw * 0.58), at(T * 0.62, -tw * 0.62), at(T * 0.3, -tw * 0.5), at(-2 * s, -tw * 0.6), at(-2 * s, -tw * 0.1), at(T * 0.6, -tw * 0.1)], U.shade, null);
  // costuras ciano em V até a cintura (a linha do corpo lida de longe)
  ctx.strokeStyle = U.seam; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.98, -tw * 0.4), at(T * 0.3, tw * 0.05), at(T * 0.98, tw * 0.46)]); ctx.stroke();
  poly(ctx, [at(T * 0.3, tw * 0.05), at(0, tw * 0.05)]); ctx.stroke();
  // a pele do decote
  plsFill(ctx, [at(T * 1.02, -tw * 0.36), at(T * 0.86, tw * 0.02), at(T * 1.02, tw * 0.4)], L.skin.base, PLS_INK, 1.4);
  // a estrela do peito: gira na volta do farol e acende com o golpe
  const c = at(T * 0.7, tw * 0.12), h = ex ? ex.heat : 0, mag = ex ? ex.mag : 0, rot = ex ? -ex.ang * DEG * Fr.f : 0;
  if (h + mag > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 30 * s);
    g.addColorStop(0, `rgba(${mag > 0.3 ? PLS_MAG_RGB : PLS_GLOW_RGB},${0.7 * Math.max(h, mag)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], 30 * s); ctx.fill(); ctx.restore();
  }
  plsStar(ctx, c[0], c[1], 7.5 * s, rot, h > 0.3 ? '#ffffff' : L.beam.cyan, PLS_INK);
  // cinto magenta fino (onde o saiote prende)
  const b0 = at(1 * s, -tw * 0.64), b1 = at(1 * s, tw * 0.64);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = PLS_INK; ctx.lineWidth = 6 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = L.field.base; ctx.lineWidth = 3.6 * s; poly(ctx, [b0, b1]); ctx.stroke();
}

// ---------- cabeça pequena e redonda, coque, visor ciano ----------
function plsHead(ctx, S, L, ex) {
  const R = S.R, hr = R.hr * 0.92, H = plsFrame(S, S.neck, S.head), K = L.skin, k = Math.max(0.5, H.fa);
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const P = (x, y) => [x * hr, y * hr];
  // o coque atrás, em cima
  ctx.fillStyle = PLS_INK; circle(ctx, -0.62 * hr, -0.72 * hr, hr * 0.46); ctx.fill();
  ctx.fillStyle = K.dark; circle(ctx, -0.62 * hr, -0.72 * hr, hr * 0.36); ctx.fill();
  ctx.strokeStyle = L.field.base; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(-0.62 * hr, -0.72 * hr, hr * 0.38, 0.4, 2.4); ctx.stroke();
  // a cabeça: quase um círculo, o queixo pequeno
  plsFill(ctx, [P(-0.98, 0), P(-0.84, -0.6), P(-0.3, -1.0), P(0.36, -0.98), P(0.86, -0.6), P(1.02, -0.08), P(0.98, 0.4), P(0.74, 0.8), P(0.3, 1.0), P(-0.3, 0.92), P(-0.82, 0.5)], K.base, PLS_INK, 2);
  plsFill(ctx, [P(-0.82, 0.5), P(-0.3, 0.92), P(0.3, 1.0), P(0.2, 0.72), P(-0.4, 0.44), P(-0.9, 0.1)], K.shade, null);
  // o cabelo preso, liso, com a risca
  plsFill(ctx, [P(-0.98, 0.02), P(-0.84, -0.6), P(-0.3, -1.0), P(0.36, -0.98), P(0.8, -0.62), P(0.5, -0.5), P(-0.1, -0.5), P(-0.6, -0.2)], K.dark, PLS_INK, 1.6);
  // o visor: um traço ciano onde ficam os olhos (acende no tiro)
  const h = ex ? ex.heat : 0, gl = ex ? ex.glitch : 0;
  ctx.strokeStyle = PLS_INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; poly(ctx, [P(0.3, -0.16), P(0.96, -0.12)]); ctx.stroke();
  ctx.strokeStyle = gl > 0.3 ? PLS_MAG : h > 0.3 ? '#ffffff' : PLS_CYAN; ctx.lineWidth = 2.6; poly(ctx, [P(0.3, -0.16), P(0.96, -0.12)]); ctx.stroke();
  // boca pequena
  ctx.strokeStyle = PLS_INK; ctx.lineWidth = 1.3; poly(ctx, [P(0.66, 0.5), P(0.86, 0.48)]); ctx.stroke();
  ctx.restore();
}

// ---------- as fitas de luz ----------
function plsRibbon(ctx, pts, s, L, ex, k) {
  if (pts.length < 2) return;
  const P = catmullPts(pts.map(p => [p[0], p[1]]), 3), mag = ex ? ex.mag : 0, gl = ex ? ex.glitch : 0;
  const col = gl > 0.3 ? PLS_MAG : k ? '#2aa3d6' : PLS_CYAN;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${gl > 0.3 ? PLS_MAG_RGB : PLS_GLOW_RGB},${0.22 + mag * 0.3})`; ctx.lineWidth = 12 * s; poly(ctx, P); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = PLS_INK; ctx.lineWidth = 6.2 * s; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 4.2 * s; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2 * s; poly(ctx, P.slice(0, Math.ceil(P.length * 0.7))); ctx.stroke();
  // a ponta: uma faísca
  const q = P[P.length - 1];
  ctx.fillStyle = '#ffffff'; circle(ctx, q[0], q[1], 2.6 * s); ctx.fill();
  ctx.restore();
}
// a fita que fica do lado de trás (em relação à câmera) vai atrás do corpo; a outra, na frente
function plsRibbonOrder(ex) {
  if (!ex) return [null, null];
  const sinA = Math.sin(ex.ang * DEG);
  return sinA >= 0 ? [1, 0] : [0, 1];
}

// ---------- HUD: o mostrador do farol ----------
function plsOnTarget(M, F, O) {
  if (!O || F.plsAng === undefined || typeof plsShotHits === 'undefined') return false;
  return plsShotHits(F, O, plsFront(plsBeamAng(F, M)));
}

Object.assign(CHAR_DEFS.pulsar.look, {
  attach: plsAttach,
  hudLabel(M, F, O) {
    if (F.plsGiro === undefined) return null;
    // curtos: o rótulo fica alinhado à ponta do medidor e não pode encostar no SUPREMO PRONTO!
    if (F.plsMagEnd >= 0) return { text: 'MAGNETAR', color: '#ff8af0' };
    if (M.frame <= F.plsGlitchEnd) return { text: 'GLITCH · NELE', color: '#ff8af0' };
    if (F.plsGiro === 0) return { text: 'SEM GIRO', color: '#ffb36a' };
    if (plsOnTarget(M, F, O)) return { text: `NA MIRA · GIRO ${F.plsGiro}/${PLS_GIRO_MAX}`, color: '#ffffff' };
    return { text: `GIRO ${F.plsGiro}/${PLS_GIRO_MAX}${F.plsGiro >= PLS_GIRO_MAX ? ' · ↓ MAGNETAR' : ''}`, color: '#9fe6ff' };
  },
  // o mostrador: o anel com os dois ponteiros (o farol), a marca do oponente e os cinco pontos de Giro
  hudDraw(ctx, M, F, B) {
    if (F.plsGiro === undefined) return;
    const K = B.K, left = B.side === 0, r = 15 * K, y = B.y - 44 * K - r;
    const cx = left ? B.x + r + 3 * K : B.x + B.w - r - 3 * K;
    const O = M.fighters[1 - F.slot], f = F.face || 1, a = plsBeamAng(F, M), aim = O ? plsAimAt(F, O) : 0;
    const lit = Math.abs(plsFront(a) - plsFront(aim)) < 8, mag = F.plsMagEnd >= 0, gl = M.frame <= F.plsGlitchEnd;
    const n = PLS_GIRO_MAX, step = 13 * K, w = r * 2 + 8 * K + step * n;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(left ? B.x - 2 * K : B.x + B.w - w - 2 * K, y - r - 4 * K, w + 4 * K, r * 2 + 8 * K);
    ctx.fillStyle = PLS_INK; circle(ctx, cx, y, r); ctx.fill();
    ctx.strokeStyle = mag ? PLS_MAG : PLS_CYAN; ctx.lineWidth = 2 * K; circle(ctx, cx, y, r); ctx.stroke();
    // a marca do oponente no anel: acende quando o feixe passa
    const ar = aim * DEG, mx = cx + f * Math.cos(ar) * r, my = y - Math.sin(ar) * r;
    ctx.fillStyle = lit ? '#ffffff' : 'rgba(255,179,106,0.9)'; circle(ctx, mx, my, (lit ? 4.4 : 3) * K); ctx.fill();
    // os dois ponteiros: o da frente branco, o de trás ciano
    for (let k = 0; k < 2; k++) {
      const q = (a + k * 180) * DEG, front = Math.abs(plsFront(a + k * 180) - plsFront(a)) < 1;
      ctx.strokeStyle = gl ? PLS_MAG : front ? '#ffffff' : PLS_CYAN; ctx.lineWidth = (front ? 2.6 : 1.8) * K; ctx.lineCap = 'round';
      poly(ctx, [[cx, y], [cx + f * Math.cos(q) * r * 0.86, y - Math.sin(q) * r * 0.86]]); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; circle(ctx, cx, y, 2.4 * K); ctx.fill();
    for (let i = 0; i < n; i++) {
      const px = left ? cx + r + 8 * K + step * (i + 0.5) : cx - r - 8 * K - step * (i + 0.5);
      if (i < F.plsGiro) { ctx.fillStyle = mag ? PLS_MAG : i >= 4 ? '#ffffff' : PLS_CYAN; circle(ctx, px, y, 4.4 * K); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(159,230,255,0.45)'; ctx.lineWidth = 1.4 * K; circle(ctx, px, y, 3.6 * K); ctx.stroke(); }
    }
  },
  // atrás: os feixes atravessando o palco, o anel do campo e a fita de trás
  drawBack(ctx, S, view, env) {
    const ex = view.extra;
    ctx.save();
    plsDrawBeams(ctx, S, ex, this);
    ctx.globalAlpha = S.P[PX.vis];
    plsHalo(ctx, S, ex, this);
    const [back] = plsRibbonOrder(ex);
    if (ex && back !== null && ex.rib[back].ready) plsRibbon(ctx, ex.rib[back].pts, S.R.s, this, ex, 1);
    ctx.restore();
    void env;
  },
  // o corpo: braço de trás, pernas, collant, saiote e cabeça
  drawBody(ctx, S, view) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = plsFrame(S), vis = S.P[PX.vis], ex = view.extra, heat = ex ? ex.heat : 0;
    ctx.save();
    ctx.globalAlpha = vis;
    plsArm(ctx, S.sh, S.eB, S.hB, s, R, this, true);
    plsHand(ctx, S.eB, S.hB, Math.round(S.P[PX.aux]), s, f, this, heat, true);
    plsLeg(ctx, S.hip, S.kB, S.fB, s, f, this, R, true);
    plsLeg(ctx, S.hip, S.kF, S.fF, s, f, this, R, false);
    plsTorso(ctx, S, this, Fr, ex);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    plsHead(ctx, S, this, ex);
    ctx.restore();
  },
  // na frente: o braço e a mão da frente, e a fita da frente
  drawFront(ctx, S, view) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, vis = S.P[PX.vis], ex = view.extra, heat = ex ? ex.heat : 0;
    ctx.save();
    ctx.globalAlpha = vis;
    plsArm(ctx, S.sh, S.eF, S.hF, s, R, this, false);
    plsHand(ctx, S.eF, S.hF, Math.round(S.P[PX.aux]), s, f, this, heat, false);
    const [, front] = plsRibbonOrder(ex);
    if (ex && front !== null && ex.rib[front].ready) plsRibbon(ctx, ex.rib[front].pts, s, this, ex, 0);
    ctx.restore();
  },
});
// o saiote fica por cima das pernas: desenhado no corpo, na ordem certa
for (const c of CHAR_DEFS.pulsar.look.cloth) if (c.type === 'waist') c.layer = 'front';
