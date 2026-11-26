// Desenho do Constantino: sobretudo bege surrado (corpo com lapelas abertas, cinto, dragonas, bolso, manchas e queimados de
// cigarro; as abas são tecido com física), camisa branca amassada, gravata frouxa com física, calça escura de vinco, sapato
// social gasto, mangas com presilha e mãos de verdade, que mudam de forma com o golpe. Cabeça: cabelo loiro sujo em pontas,
// rosto magro, olheira, barba por fazer e o cigarro aceso com a fita de fumaça. Com dívida, o olho acende e a sombra no chão
// cria chifres; com a dívida cheia, uma coisa de pé atrás dele e mãos segurando os tornozelos. HUD da Dívida.
'use strict';

const CTN_LEG_W = 1.0, CTN_SLEEVE_W = 0.8;
const CTN_WHISP_ALPHA = 0.5;

function ctnFill(ctx, pts, fill, edge, w = 1.5) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

// ---------- pernas ----------
function ctnSegSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
function ctnShoe(ctx, k, foot, s, f, look, back) {
  const P = look.pants;
  // o sapato segue a canela: reto no chão, apontando quando a perna sobe
  const dx = foot[0] - k[0], dy = foot[1] - k[1], L = Math.hypot(dx, dy) || 1;
  const up = foot[1] < -4 ? Math.atan2(dy, dx) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  void L;
  ctnFill(ctx, [[-10, -9], [-11, 1], [20, 1], [22, -3], [14, -8], [5, -11], [-3, -12]], back ? '#08080b' : P.shoe, '#000', 1.2);
  ctx.fillStyle = P.sole; ctx.fillRect(-11, 0, 33, 2.2);
  ctx.strokeStyle = P.shine; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, [[6, -8], [15, -5]]); ctx.stroke();
  ctx.restore();
}
function ctnLeg(ctx, hip, knee, foot, s, f, look, R, back) {
  const P = look.pants, w0 = R.lw * 0.86 * CTN_LEG_W, w1 = R.lw * 0.72 * CTN_LEG_W, w2 = R.lw * 0.6;
  const n0 = ctnSegSide(hip, knee, w0), n1 = ctnSegSide(hip, knee, w1), n2 = ctnSegSide(knee, foot, w1), n3 = ctnSegSide(knee, foot, w2);
  const ank = [lerp(knee[0], foot[0], 0.92), lerp(knee[1], foot[1], 0.92)];
  const pts = [[hip[0] + n0[0], hip[1] + n0[1]], [knee[0] + n1[0], knee[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [ank[0] + n3[0], ank[1] + n3[1]], [ank[0] - n3[0], ank[1] - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [knee[0] - n1[0], knee[1] - n1[1]], [hip[0] - n0[0], hip[1] - n0[1]]];
  ctnFill(ctx, pts, back ? P.fold : P.base, '#050506', 1.4);
  // vinco e dobras no joelho
  ctx.strokeStyle = back ? 'rgba(70,70,84,0.5)' : P.hi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [[lerp(hip[0], knee[0], 0.2), lerp(hip[1], knee[1], 0.2)], knee, [lerp(knee[0], foot[0], 0.85), lerp(knee[1], foot[1], 0.85)]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.4;
  poly(ctx, [[knee[0] + n1[0] * 0.9, knee[1] + n1[1] * 0.9 - 3], [knee[0] - n1[0] * 0.2, knee[1] - n1[1] * 0.2 + 2]]); ctx.stroke();
  ctnShoe(ctx, knee, foot, s, f, look, back);
}

// ---------- corpo do sobretudo ----------
function ctnCoatBody(ctx, S, look, Fr, view) {
  const R = S.R, s = R.s, tw = R.tw, C = look.coat, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => ctnWaistAt(S, Fr, a, b * ka);
  // volume do tronco, descendo além do quadril até onde as abas de pano começam
  const body = [at(T * 0.98, -tw * 0.76), at(T * 0.5, -tw * 0.84), at(4 * s, -tw * 0.82), at(-34 * s, -tw * 1.06), at(-34 * s, tw * 0.98), at(4 * s, tw * 0.76), at(T * 0.5, tw * 0.82), at(T * 0.98, tw * 0.68)];
  ctnFill(ctx, body, C.base, C.edge, 2);
  // sombra das costas
  ctnFill(ctx, [at(T * 0.96, -tw * 0.74), at(T * 0.5, -tw * 0.82), at(4 * s, -tw * 0.8), at(-33 * s, -tw * 1.04), at(-33 * s, -tw * 0.2), at(4 * s, -tw * 0.22), at(T * 0.5, -tw * 0.3), at(T * 0.94, -tw * 0.32)], C.shade, null);
  // camisa no vão da frente, com a gola amassada
  const SH = look.shirt;
  ctnFill(ctx, [at(T * 0.98, tw * 0.05), at(T * 0.98, tw * 0.62), at(T * 0.5, tw * 0.74), at(T * 0.16, tw * 0.74), at(T * 0.14, tw * 0.28)], SH.base, '#3a352a', 1.2);
  ctx.strokeStyle = SH.shade; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.7, tw * 0.3), at(T * 0.48, tw * 0.46)]); ctx.stroke();
  poly(ctx, [at(T * 0.36, tw * 0.62), at(T * 0.22, tw * 0.44)]); ctx.stroke();
  // lapelas abertas: a de dentro e a de fora, com o entalhe
  ctnFill(ctx, [at(T * 1.02, tw * 0.02), at(T * 0.84, -tw * 0.04), at(T * 0.6, tw * 0.1), at(T * 0.1, tw * 0.3), at(T * 0.1, tw * 0.05), at(T * 0.62, -tw * 0.16), at(T * 0.9, -tw * 0.22)], C.hi, C.edge, 1.5);
  ctnFill(ctx, [at(T * 1.0, tw * 0.62), at(T * 0.82, tw * 0.86), at(T * 0.66, tw * 0.68), at(T * 0.62, tw * 0.84), at(T * 0.14, tw * 0.82), at(T * 0.14, tw * 0.68), at(T * 0.62, tw * 0.56)], C.shade, C.edge, 1.5);
  // gola virada
  ctnFill(ctx, [at(T * 1.08, -tw * 0.36), at(T * 0.9, -tw * 0.5), at(T * 0.78, -tw * 0.1), at(T * 1.02, tw * 0.1)], C.hi, C.edge, 1.5);
  // dragona no ombro e um botão
  ctnFill(ctx, [at(T * 0.96, -tw * 0.5), at(T * 0.9, -tw * 0.86), at(T * 0.8, -tw * 0.84), at(T * 0.84, -tw * 0.42)], C.dark, C.edge, 1.2);
  ctx.fillStyle = '#20180c'; const bt = at(T * 0.88, -tw * 0.58); circle(ctx, bt[0], bt[1], 1.8 * s); ctx.fill();
  // cinto com fivela, frouxo, atravessando o corpo inteiro
  const b0 = at(12 * s, -tw * 0.92), b1 = at(12 * s, tw * 0.86);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = C.edge; ctx.lineWidth = 8 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = C.dark; ctx.lineWidth = 6 * s; poly(ctx, [b0, b1]); ctx.stroke();
  const bk = at(12 * s, tw * 0.5);
  ctx.save(); ctx.translate(bk[0], bk[1]); ctx.rotate(Math.atan2(Fr.ny, Fr.nx));
  ctx.strokeStyle = '#d7c07a'; ctx.lineWidth = 1.8 * s; ctx.strokeRect(-4 * s, -4.5 * s, 8 * s, 9 * s);
  ctx.restore();
  // bolso com aba e as marcas de quem dorme vestido: mancha, queimado de cigarro
  ctnFill(ctx, [at(-2 * s, tw * 0.06), at(-2 * s, tw * 0.62), at(-9 * s, tw * 0.58), at(-9 * s, tw * 0.1)], C.shade, C.edge, 1.1);
  ctx.fillStyle = C.stain;
  const st = at(T * 0.44, -tw * 0.44); ctx.beginPath(); ctx.ellipse(st[0], st[1], 7 * s, 4.6 * s, 0.6, 0, TAU); ctx.fill();
  const st2 = at(-14 * s, tw * 0.3); ctx.beginPath(); ctx.ellipse(st2[0], st2[1], 5 * s, 3 * s, -0.4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1a1208'; const bu = at(T * 0.3, -tw * 0.1); circle(ctx, bu[0], bu[1], 1.5 * s); ctx.fill();
  // o sangue dele mesmo: manchas que crescem com o que já pagou
  const debt = view.extra && view.extra.F ? view.extra.F.ctnDebt || 0 : 0;
  if (debt > 0) {
    ctx.fillStyle = C.blood;
    const sp = at(T * 0.22, tw * 0.5), sz = 3 + debt * 0.09;
    ctx.beginPath(); ctx.ellipse(sp[0], sp[1], sz * s, sz * 1.5 * s, 0.3, 0, TAU); ctx.fill();
    if (debt > 40) { const sp2 = at(-16 * s, -tw * 0.4); ctx.beginPath(); ctx.ellipse(sp2[0], sp2[1], sz * 0.8 * s, sz * 1.1 * s, -0.5, 0, TAU); ctx.fill(); }
  }
}
function ctnTie(ctx, ex, look, s) {
  if (!ex || !ex.tie.ready) return;
  const SH = look.shirt, pts = catmullPts(ex.tie.pts.map(p => [p[0], p[1]]), 2);
  ctx.save();
  ctx.fillStyle = '#16060a';
  taper(ctx, pts, 5.2 * s, 10.4 * s); ctx.fill();
  ctx.fillStyle = SH.tie;
  taper(ctx, pts, 3.4 * s, 8.2 * s); ctx.fill();
  // listras diagonais
  ctx.strokeStyle = SH.tieHi; ctx.lineWidth = 1.4;
  for (let i = 2; i < pts.length - 1; i += 3) {
    const a = pts[i], b = pts[i + 1], d = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1;
    poly(ctx, [[a[0] - Math.cos(d) * 3.5 * s, a[1] - Math.sin(d) * 3.5 * s], [a[0] + Math.cos(d) * 3.5 * s, a[1] + Math.sin(d) * 3.5 * s]]); ctx.stroke();
  }
  const k = ex.tie.pts[0];
  ctx.fillStyle = SH.tieKnot; ctx.strokeStyle = '#16060a'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(k[0], k[1], 4.4 * s, 3.6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function ctnBeltTails(ctx, ex, look, s) {
  if (!ex) return;
  for (const r of [ex.beltB, ex.beltA]) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = look.coat.edge; taper(ctx, pts, 7.8 * s, 6.4 * s); ctx.fill();
    ctx.fillStyle = look.coat.dark; taper(ctx, pts, 5.6 * s, 4.2 * s); ctx.fill();
  }
}

// ---------- mangas ----------
function ctnSleeve(ctx, sh, e, h, s, R, look, back) {
  const C = look.coat, w0 = R.lw * 0.92 * CTN_SLEEVE_W, w1 = R.lw * 0.86 * CTN_SLEEVE_W, w2 = R.lw * 0.62;
  const cuff = [lerp(e[0], h[0], 0.88), lerp(e[1], h[1], 0.88)];
  const a = ctnSegSide(sh, e, w0), b = ctnSegSide(sh, e, w1), c = ctnSegSide(e, cuff, w1), d = ctnSegSide(e, cuff, w2);
  const fill = back ? C.shade : C.base;
  // dois tubos e o cotovelo redondo: dobrado, o braço não vira um triângulo
  const upper = [[sh[0] + a[0], sh[1] + a[1]], [e[0] + b[0], e[1] + b[1]], [e[0] - b[0], e[1] - b[1]], [sh[0] - a[0], sh[1] - a[1]]];
  const fore = [[e[0] + c[0], e[1] + c[1]], [cuff[0] + d[0], cuff[1] + d[1]], [cuff[0] - d[0], cuff[1] - d[1]], [e[0] - c[0], e[1] - c[1]]];
  ctnFill(ctx, upper, null, C.edge, 3.2);
  ctnFill(ctx, fore, null, C.edge, 3.2);
  ctx.fillStyle = C.edge; circle(ctx, e[0], e[1], w1 + 1.6); ctx.fill();
  ctnFill(ctx, upper, fill, null);
  ctx.fillStyle = fill; circle(ctx, e[0], e[1], w1); ctx.fill();
  ctnFill(ctx, fore, fill, null);
  // dobras no cotovelo e presilha no punho
  ctx.strokeStyle = 'rgba(40,30,14,0.55)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  const tx = (sh[0] - e[0]) * 0.16, ty = (sh[1] - e[1]) * 0.16, ux = (cuff[0] - e[0]) * 0.18, uy = (cuff[1] - e[1]) * 0.18;
  poly(ctx, [[e[0] + tx + b[0] * 0.7, e[1] + ty + b[1] * 0.7], [e[0] + tx - b[0] * 0.3, e[1] + ty - b[1] * 0.3]]); ctx.stroke();
  poly(ctx, [[e[0] + ux - c[0] * 0.7, e[1] + uy - c[1] * 0.7], [e[0] + ux + c[0] * 0.3, e[1] + uy + c[1] * 0.3]]); ctx.stroke();
  if (!back) {
    ctx.strokeStyle = C.hi; ctx.lineWidth = 1.6;
    poly(ctx, [[lerp(sh[0], e[0], 0.2) + a[0] * 0.55, lerp(sh[1], e[1], 0.2) + a[1] * 0.55], [lerp(sh[0], e[0], 0.8) + b[0] * 0.55, lerp(sh[1], e[1], 0.8) + b[1] * 0.55]]); ctx.stroke();
  }
  const m = [lerp(e[0], cuff[0], 0.8), lerp(e[1], cuff[1], 0.8)];
  ctx.lineCap = 'butt';
  ctx.strokeStyle = C.edge; ctx.lineWidth = 5 * s; poly(ctx, [[m[0] + d[0] * 1.04, m[1] + d[1] * 1.04], [m[0] - d[0] * 1.04, m[1] - d[1] * 1.04]]); ctx.stroke();
  ctx.strokeStyle = C.dark; ctx.lineWidth = 3.4 * s; poly(ctx, [[m[0] + d[0], m[1] + d[1]], [m[0] - d[0], m[1] - d[1]]]); ctx.stroke();
}

// ---------- cabeça ----------
function ctnHairShape(rr) {
  // pontas soltas para trás e para o alto, como quem não penteia há dias
  const out = [[0.62, -0.72]];
  const tips = [[0.86, -1.02], [0.36, -1.0], [0.46, -1.32], [0.02, -1.08], [-0.12, -1.42], [-0.42, -1.06], [-0.66, -1.24], [-0.84, -0.8], [-1.2, -0.76], [-1.0, -0.38], [-1.26, -0.12], [-0.96, 0.08], [-1.08, 0.42], [-0.76, 0.36]];
  for (const [x, y] of tips) out.push([x + (rr() - 0.5) * 0.05, y + (rr() - 0.5) * 0.05]);
  out.push([-0.54, 0.04], [-0.3, -0.34], [0.12, -0.46], [0.52, -0.42]);
  return out;
}
const CTN_HAIR = ctnHairShape(rng(77));
function ctnHead(ctx, S, look, view, env) {
  const R = S.R, hr = R.hr, H = ctnHeadFrame(S), SK = look.skin, HA = look.hair, ex = view.extra, F = ex && ex.F;
  ctx.save();
  // eixo local: x para a frente do rosto, y para baixo; achata no giro
  const k = Math.max(0.5, H.fa);
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  const hr0 = hr, P = (x, y) => [x * hr0, y * hr0];
  // pescoço já vem do corpo; aqui o rosto magro: crânio, maçã e queixo marcados
  ctnFill(ctx, [P(-0.86, -0.3), P(-0.62, -0.86), P(0.1, -1.0), P(0.72, -0.76), P(0.98, -0.24), P(1.1, 0.06), P(0.94, 0.3), P(0.88, 0.62), P(0.56, 1.02), P(0.08, 0.96), P(-0.44, 0.62), P(-0.8, 0.2)], SK.base, SK.line, 1.8);
  // sombra do lado de trás e da maçã
  ctnFill(ctx, [P(-0.8, 0.14), P(-0.44, 0.58), P(0.04, 0.92), P(0.24, 0.92), P(0.02, 0.5), P(-0.14, 0.02), P(-0.5, -0.32), P(-0.82, -0.24)], SK.shade, null);
  // barba por fazer
  ctx.fillStyle = SK.stub;
  const rr = rng(31);
  for (let i = 0; i < 26; i++) {
    const a = 0.1 + rr() * 1.3, r = 0.55 + rr() * 0.42;
    const x = 0.2 + Math.cos(a) * r * 0.8, y = 0.2 + Math.sin(a) * r * 0.82;
    if (x > -0.2 && x < 0.95 && y > 0.24) { circle(ctx, x * hr0, y * hr0, 0.9); ctx.fill(); }
  }
  // orelha
  ctx.fillStyle = SK.base; ctx.strokeStyle = SK.line; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(-0.3 * hr0, 0.04 * hr0, 3.6, 5.2, 0.12, 0, TAU); ctx.fill(); ctx.stroke();
  // nariz
  ctnFill(ctx, [P(0.86, -0.22), P(1.2, 0.2), P(0.94, 0.26)], SK.base, SK.line, 1.3);
  // olheira, olho cansado e sobrancelha baixa. Com dívida, o olho acende
  const debt = F ? F.ctnDebt || 0 : 0, lit = clamp(debt / 67, 0, 1);
  const blink = Math.sin(env.time * 0.8 + 2.2) > 0.985 ? 0.2 : 1;
  ctx.fillStyle = 'rgba(70,40,40,0.5)';
  ctx.beginPath(); ctx.ellipse(0.5 * hr0, -0.02 * hr0, 6.6, 3.2, 0.05, 0, TAU); ctx.fill();
  ctx.fillStyle = lit > 0.1 ? `rgb(${lerp(240, 255, lit) | 0},${lerp(236, 76, lit) | 0},${lerp(224, 52, lit) | 0})` : '#efe9dc';
  ctx.beginPath(); ctx.ellipse(0.52 * hr0, -0.16 * hr0, 4.8, 2.4 * blink, 0.05, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1b1210';
  circle(ctx, 0.6 * hr0, -0.16 * hr0, 1.5 * blink); ctx.fill();
  ctx.strokeStyle = HA.line; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
  poly(ctx, [P(0.22, -0.36), P(0.5, -0.4), P(0.84, -0.26)]); ctx.stroke();
  // corte antigo na sobrancelha
  ctx.strokeStyle = SK.scar; ctx.lineWidth = 1.5;
  poly(ctx, [P(0.42, -0.5), P(0.5, -0.24)]); ctx.stroke();
  // boca torta, onde o cigarro fica
  ctx.strokeStyle = SK.line; ctx.lineWidth = 1.7;
  poly(ctx, [P(0.34, 0.56), P(0.64, 0.5), P(0.84, 0.44)]); ctx.stroke();
  // cigarro: filtro, papel e a brasa
  if (!ex || ex.cigOff <= 0) {
    const a = P(CTN_MOUTH[0], CTN_MOUTH[1]), b = P(CTN_EMBER[0], CTN_EMBER[1]);
    const fm = [lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3)];
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#16100a'; ctx.lineWidth = 5.2; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = '#efe9da'; ctx.lineWidth = 3.4; poly(ctx, [fm, b]); ctx.stroke();
    ctx.strokeStyle = '#b77f3f'; poly(ctx, [a, fm]); ctx.stroke();
    const glow = 0.7 + 0.3 * Math.sin(env.time * 7);
    ctx.fillStyle = `rgb(255,${(120 + glow * 90) | 0},40)`;
    ctx.strokeStyle = '#3a1604'; ctx.lineWidth = 1;
    circle(ctx, b[0], b[1], 2.5); ctx.fill(); ctx.stroke();
  }
  // cabelo: a massa, as mechas escuras e um brilho sujo
  const hair = CTN_HAIR.map(p => P(p[0], p[1]));
  ctnFill(ctx, hair, HA.base, HA.line, 1.9);
  ctx.fillStyle = HA.shade;
  poly(ctx, [P(-1.2, -0.76), P(-1.0, -0.38), P(-1.26, -0.12), P(-0.96, 0.08), P(-1.08, 0.42), P(-0.76, 0.36), P(-0.54, 0.04), P(-0.3, -0.34), P(-0.5, -0.74)]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = HA.hi; ctx.lineWidth = 2; ctx.lineCap = 'round';
  poly(ctx, [P(0.46, -0.58), P(0.16, -0.9)]); ctx.stroke();
  poly(ctx, [P(-0.02, -0.56), P(-0.3, -0.96)]); ctx.stroke();
  ctx.strokeStyle = HA.line; ctx.lineWidth = 1.2;
  poly(ctx, [P(0.2, -0.52), P(-0.04, -0.94)]); ctx.stroke();
  poly(ctx, [P(-0.28, -0.42), P(-0.56, -0.8)]); ctx.stroke();
  ctx.restore();
}

// ---------- fumaça ----------
function ctnSmokeRibbon(ctx, ex, vis) {
  if (!ex || ex.cigOff > 0 || !ex.smoke.ready) return;
  const mid = catmullPts(ex.smoke.pts.map(p => [p[0], p[1]]), 3), a = mid[0], b = mid[mid.length - 1];
  // uma fita contínua que abre e some: sem emendas, porque cada trecho sobreposto marcaria uma conta de rosário
  const fade = (col, alpha) => { const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, `rgba(${col},${alpha * vis})`); g.addColorStop(0.55, `rgba(${col},${alpha * 0.62 * vis})`); g.addColorStop(1, `rgba(${col},0)`); return g; };
  ctx.save();
  ctx.fillStyle = fade('84,84,92', CTN_WHISP_ALPHA);
  taper(ctx, mid, 2.2, 15); ctx.fill();
  ctx.fillStyle = fade('214,214,218', CTN_WHISP_ALPHA * 0.8);
  taper(ctx, mid, 0.9, 6); ctx.fill();
  ctx.restore();
}

// ---------- o que a dívida faz com ele ----------
// a sombra no chão cria chifres; mãos seguram os tornozelos; com a dívida cheia, a coisa fica de pé atrás dele
function ctnDebtHaunt(ctx, S, F, env) {
  const debt = F.ctnDebt || 0, s = S.R.s, f = Math.sign(S.face) || 1;
  if (debt <= 0) return;
  const t = env.time, tier = ctnTier(debt), base = S.X;
  // sombra de chifres deitada no chão, para trás
  const L = 80 + debt * 1.5, k = clamp(debt / 34, 0.25, 1);
  ctx.save();
  ctx.fillStyle = `rgba(12,6,10,${0.5 * k})`;
  const bx = base - f * 8;
  ctx.beginPath();
  ctx.moveTo(bx + f * 24, 2); ctx.lineTo(bx - f * L, 1); ctx.lineTo(bx - f * (L + 16), 5); ctx.lineTo(bx - f * (L + 44), -1); ctx.lineTo(bx - f * (L + 22), 6); ctx.lineTo(bx - f * (L + 44), 12); ctx.lineTo(bx - f * (L + 10), 8); ctx.lineTo(bx - f * L, 8); ctx.lineTo(bx + f * 24, 6);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (tier >= 2 && S.Y > -30) {
    ctnShadowHand(ctx, S.fB[0] - f * 8, 2, 46, 8.5, 0.86 + Math.sin(t * 3) * 0.1, 0.6, 18, Math.sin(t * 1.7) * 0.12 + f * 0.2);
    ctnShadowHand(ctx, S.fF[0] + f * 6, 2, 38, 7.5, 0.82 + Math.sin(t * 3.7 + 1) * 0.1, 0.7, 29, Math.sin(t * 2.3) * 0.14 - f * 0.2);
  }
  if (tier >= 3) {
    // o vulto: alto, curvado sobre o ombro dele, chifres e braços pendurados
    const x = S.hip[0] - f * 56 * s, top = S.hip[1] - 172 * s + Math.sin(t * 1.1) * 4;
    const P = (lx, ly) => [x + f * lx, top + ly];
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(t * 2.2) * 0.07;
    ctnFill(ctx, catmullPts([P(-22, -top), P(-30, 130), P(-46, 70), P(-30, 34), P(-8, 20), P(10, 24), P(30, 40), P(40, 90), P(24, 150), P(22, -top)], 2), '#0a0608', null);
    ctnFill(ctx, [P(-16, 24), P(-22, -34), P(-34, -60), P(-10, -28), P(8, -30), P(28, -58), P(20, -30), P(20, 24)], '#0a0608', null);
    ctx.strokeStyle = '#0a0608'; ctx.lineCap = 'round'; ctx.lineWidth = 9;
    poly(ctx, [P(-40, 66), P(-48, 130), P(-40, 188)]); ctx.stroke();
    poly(ctx, [P(38, 70), P(62, 128), P(56, 176)]); ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#ff5a3c';
    const e1 = P(-4, -6), e2 = P(14, -6);
    ctx.beginPath(); ctx.ellipse(e1[0], e1[1], 2, 3.2, 0.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(e2[0], e2[1], 2, 3.2, -0.3, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

Object.assign(CHAR_DEFS.constantino.look, {
  attach: ctnAttach,
  // DÍVIDA ao lado do medidor: rótulo muda conforme quem deve e o que está para acontecer
  hudLabel(M, F, O) {
    if (F.ctnDebt === undefined) return null;
    if (O && O.ctnOwed > 0) return { text: `CREDOR COBRA ${O.ctnOwed}`, color: '#ffd27a' };
    if (M.projectiles.some(P => !P.dead && P.type === 'ctnDemand' && P.owner === F.slot && !P.o.owed)) return { text: 'COBRANÇA! SAIA DA RODA', color: '#ff6a54' };
    if (F.ctnDebt >= CTN_DEBT_MAX) return { text: 'DÍVIDA CHEIA', color: '#ff4a3c' };
    if (F.ctnDebt > 0) return { text: `DÍVIDA ${F.ctnDebt}`, color: '#e8a0a0' };
    return { text: 'SEM DÍVIDA', color: '#c8bfa8' };
  },
  // a Dívida numa tira abaixo do medidor, em três faixas, e o relógio da cobrança: uma linha que encolhe até zerar
  hudDraw(ctx, M, F, B) {
    if (F.ctnDebt === undefined) return;
    const K = B.K, w = B.w, h = 8 * K, y = B.y + B.h + 7 * K, x = B.x, left = B.side === 0;
    const O = M.fighters[1 - B.side], owed = O && O.ctnOwed > 0;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 8 * K);
    ctx.fillStyle = 'rgba(180,30,40,0.16)'; ctx.fillRect(x, y, w, h);
    const val = owed ? O.ctnOwed : F.ctnDebt;
    const fw = w * clamp(val / CTN_DEBT_MAX, 0, 1);
    ctx.fillStyle = owed ? '#d8a23c' : F.ctnDebt >= CTN_TIERS[1] ? '#e02a30' : '#a81828';
    if (left) ctx.fillRect(x, y, fw, h); else ctx.fillRect(x + w - fw, y, fw, h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    if (left) ctx.fillRect(x, y, fw, h * 0.32); else ctx.fillRect(x + w - fw, y, fw, h * 0.32);
    for (const t of CTN_TIERS.slice(0, 2)) { const tx = left ? x + w * t / CTN_DEBT_MAX : x + w - w * t / CTN_DEBT_MAX; ctx.fillStyle = '#000'; ctx.fillRect(tx - 1 * K, y, 2 * K, h); }
    // o relógio: quanto falta até o círculo nascer
    const clock = owed ? F.ctnOwedClock : F.ctnClock;
    if (val > 0 && clock > 0) {
      const cw = w * clamp(clock / CTN_CLOCK_SLOW, 0, 1);
      ctx.fillStyle = clock < 90 ? '#ffb36a' : '#e8e0cc';
      if (left) ctx.fillRect(x, y + h + 1.5 * K, cw, 2 * K); else ctx.fillRect(x + w - cw, y + h + 1.5 * K, cw, 2 * K);
    }
  },
  // atrás do corpo: a sombra da dívida, as pontas do cinto e a manga de trás
  drawBack(ctx, S, view, env) {
    const ex = view.extra;
    if (!ex) return;
    if (ex.F && S.P[PX.vis] > 0.5) ctnDebtHaunt(ctx, S, ex.F, env);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    ctnBeltTails(ctx, ex, this, S.R.s);
    ctx.restore();
  },
  // sobre o corpo: calça, sapatos, sobretudo, manga e mão de trás, a barra da frente por cima da perna, gravata e cabeça
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = ctnFrame(S), heat = clamp(S.P[PX.glow], 0, 1);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    ctnSleeve(ctx, S.sh, S.eB, S.hB, s, R, this, true);
    ctnHand(ctx, S.eB, S.hB, Math.round(S.P[PX.nk]), s, f, this, heat, env.frame);
    ctnLeg(ctx, S.hip, S.kB, S.fB, s, f, this, R, true);
    ctnLeg(ctx, S.hip, S.kF, S.fF, s, f, this, R, false);
    ctnCoatBody(ctx, S, this, Fr, view);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, S.P[PX.vis]);
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    ctnTie(ctx, view.extra, this, s);
    ctnHead(ctx, S, this, view, env);
    ctx.restore();
  },
  // na frente: a manga e a mão da frente, o sinal aceso e a fumaça
  drawFront(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis];
    ctx.save();
    ctx.globalAlpha = vis;
    ctnSleeve(ctx, S.sh, S.eF, S.hF, s, R, this, false);
    ctnHand(ctx, S.eF, S.hF, Math.round(S.P[PX.aux]), s, f, this, heat, env.frame);
    if (S.sigil && heat > 0.1) ctnFloatSign(ctx, S.sigil, S.hF, heat, env.time);
    ctx.restore();
    ctnSmokeRibbon(ctx, view.extra, vis);
  },
});

// o sinal riscado no ar, na ponta do feitiço: traço de nanquim e brasa, sempre opaco
function ctnFloatSign(ctx, p, h, heat, t) {
  const r = 22 + heat * 10;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(20,8,12,${0.9 * heat})`; ctx.lineWidth = 5;
  poly(ctx, [h, p]); ctx.stroke();
  ctx.strokeStyle = `rgba(190,22,38,${heat})`; ctx.lineWidth = 2;
  poly(ctx, [h, p]); ctx.stroke();
  ctx.translate(p[0], p[1]); ctx.rotate(t * 2.4);
  ctx.strokeStyle = '#0d0608'; ctx.lineWidth = 4.6;
  circle(ctx, 0, 0, r); ctx.stroke();
  ctx.strokeStyle = '#c1182c'; ctx.lineWidth = 2.2;
  circle(ctx, 0, 0, r); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3;
    ctx.strokeStyle = '#0d0608'; ctx.lineWidth = 3.4;
    poly(ctx, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + TAU / 3) * r, Math.sin(a + TAU / 3) * r]]); ctx.stroke();
    ctx.strokeStyle = '#e7dcc1'; ctx.lineWidth = 1.2;
    poly(ctx, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + TAU / 3) * r, Math.sin(a + TAU / 3) * r]]); ctx.stroke();
  }
  ctx.restore();
}
