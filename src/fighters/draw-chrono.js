// Desenho do Mestre das Horas: o Ponteiro de Bronze (ponta em espada recortada, filigrana vazada,
// contrapeso em anel, brilho correndo), o sobretudo azul-noite de botões e bordas de bronze, as mangas
// em sino com luvas de marfim, as ombreiras de engrenagem, a gola dura atrás da cabeça, a calça vincada
// e as botas de fivela; cabelo e cavanhaque prateados e o monóculo de olho âmbar. Atrás das costas, o
// MOSTRADOR: o ponteiro longo mostra a recarga do Retrocesso e o curto a do Rebobina, com tique seco. Na
// cintura, a AMPULHETA em pêndulo, cuja areia escorre durante a recarga. E atrás de tudo o ECO: a
// silhueta de onde ele estava 1,2 s antes, exatamente para onde o Retrocesso leva.
'use strict';

const CH_ECHO_BACK = 72;      // quadros de passado desenhados (o mesmo do Retrocesso)
const CH_CD_SN = 150, CH_CD_SB = 240;
const CH_ARC_MIN = 40 * DEG, CH_ARC_STEP = 28 * DEG, CH_ARC_MAX = 6;

const chWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const chAng = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto), f = lado
function chFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, d };
}
// ponto do tronco: `t` ao longo (0 no quadril, 1 no pescoço), `side` para a frente
const chAt = (S, F, t, side) => [S.hip[0] + F.ux * F.d * t + F.nx * side, S.hip[1] + F.uy * F.d * t + F.ny * side];

// engrenagem: dentes trapezoidais, furo no meio
function chGear(ctx, x, y, r, teeth, rot, fill, line, hole = 0.34) {
  const r0 = r * 0.78, step = TAU / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = rot + i * step;
    const P = (ang, rad) => [x + Math.cos(ang) * rad, y + Math.sin(ang) * rad];
    const a0 = P(a - step * 0.5, r0), a1 = P(a - step * 0.28, r0), b1 = P(a - step * 0.16, r), b2 = P(a + step * 0.16, r), a2 = P(a + step * 0.28, r0);
    if (i === 0) ctx.moveTo(a0[0], a0[1]); else ctx.lineTo(a0[0], a0[1]);
    ctx.lineTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(a2[0], a2[1]);
  }
  ctx.closePath();
  if (hole > 0) { ctx.moveTo(x + r * hole, y); ctx.arc(x, y, r * hole, 0, TAU, true); }
  ctx.fillStyle = fill; ctx.fill('evenodd');
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = Math.max(0.8, r * 0.07); ctx.stroke(); }
}

// ---------- o Ponteiro de Bronze ----------
function chClipFloor(ctx) { ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 1.5); ctx.clip(); }

function drawClockHand(ctx, S, look, view) {
  if (!S.tip || !S.butt) return;
  const s = S.R.s, [bx, by] = S.butt, [tx, ty] = S.tip;
  const L = Math.hypot(tx - bx, ty - by) || 1, glow = S.P[PX.glow], B = look.brass;
  ctx.save();
  chClipFloor(ctx);
  ctx.translate(bx, by);
  ctx.rotate(Math.atan2(ty - by, tx - bx));
  // brilho quente do golpe
  if (glow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${look.glowRGB},${0.2 * glow})`; ctx.lineWidth = (7 + 9 * glow) * s;
    poly(ctx, [[10 * s, 0], [L, 0]]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,240,200,${0.26 * glow})`; ctx.lineWidth = 3 * s;
    poly(ctx, [[10 * s, 0], [L, 0]]); ctx.stroke();
    ctx.restore();
  }
  // perfil: a metade de cima (x, y); a de baixo é o espelho. Haste com nó, gargalo e a espada recortada
  const half = [
    [17, 2.1], [L * 0.2, 2.6], [L * 0.235, 5.6], [L * 0.27, 2.8], [L * 0.44, 3.2], [L * 0.47, 7.2], [L * 0.5, 3.4],
    [L * 0.6, 3.6], [L * 0.625, 9.5], [L * 0.665, 15.5], [L * 0.71, 14.5], [L * 0.74, 6], [L * 0.755, 3.2], [L * 0.79, 8.2], [L * 0.86, 5], [L, 0],
  ];
  const up = half.map(([x, y]) => [x, -y * s]), down = half.slice(0, -1).reverse().map(([x, y]) => [x, y * s]);
  const G = ctx.createLinearGradient(0, -15 * s, 0, 15 * s);
  G.addColorStop(0, B.lo); G.addColorStop(0.32, B.hi); G.addColorStop(0.55, B.mid); G.addColorStop(1, B.lo);
  ctx.beginPath();
  ctx.moveTo(up[0][0], up[0][1]);
  for (let i = 1; i < up.length; i++) ctx.lineTo(up[i][0], up[i][1]);
  for (const p of down) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  // filigrana vazada: os furos da haste e da espada
  const hole = (x, r) => { ctx.moveTo(x + r, 0); ctx.arc(x, 0, r, 0, TAU, true); };
  hole(L * 0.235, 2.8 * s); hole(L * 0.47, 3.6 * s); hole(L * 0.79, 3 * s);
  // o coração da espada: uma lágrima dupla
  const hx = L * 0.668;
  for (const sy of [-1, 1]) {
    ctx.moveTo(hx - 13 * s, sy * 1.2 * s);
    ctx.quadraticCurveTo(hx - 4 * s, sy * 11 * s, hx + 7 * s, sy * 8.6 * s);
    ctx.quadraticCurveTo(hx + 9 * s, sy * 4 * s, hx - 13 * s, sy * 1.2 * s);
  }
  ctx.fillStyle = G; ctx.fill('evenodd');
  ctx.strokeStyle = B.line; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
  // friso central da haste
  ctx.strokeStyle = 'rgba(255,240,190,0.65)'; ctx.lineWidth = 0.9;
  poly(ctx, [[20 * s, -0.6 * s], [L * 0.2, -0.6 * s]]); ctx.stroke();
  poly(ctx, [[L * 0.28, -0.8 * s], [L * 0.44, -0.8 * s]]); ctx.stroke();
  poly(ctx, [[L * 0.5, -0.9 * s], [L * 0.6, -0.9 * s]]); ctx.stroke();
  // contrapeso em anel, com um crescente e o eixo
  ctx.strokeStyle = B.line; ctx.lineWidth = 6.4 * s;
  circle(ctx, 8 * s, 0, 8.6 * s); ctx.stroke();
  ctx.strokeStyle = B.mid; ctx.lineWidth = 4.4 * s;
  circle(ctx, 8 * s, 0, 8.6 * s); ctx.stroke();
  ctx.strokeStyle = B.hi; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(8 * s, 0, 9.4 * s, -2.4, -0.5); ctx.stroke();
  ctx.fillStyle = B.mid; ctx.strokeStyle = B.line; ctx.lineWidth = 1;
  circle(ctx, 8 * s, 0, 2.2 * s); ctx.fill(); ctx.stroke();
  // reflexo correndo pela arma
  const k = (view.t * 0.022 + view.slot * 0.4) % 1.5;
  if (k < 1) {
    const c = lerp(L * 0.1, L, k), hw = 18 * s + 18 * glow;
    const g = ctx.createLinearGradient(c - hw, 0, c + hw, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,250,225,${0.5 + 0.4 * glow})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = g; ctx.lineWidth = 3.6 * s; ctx.lineCap = 'round';
    poly(ctx, [[Math.max(16 * s, c - hw), 0], [Math.min(L, c + hw), 0]]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- mostrador atrás das costas ----------
const CH_NUMERALS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

// um mostrador de relógio em (0, 0), raio r: `long`/`short` são as frações da volta dos ponteiros
function chDialFace(ctx, r, look, t, long, short, ready, sec = true) {
  const B = look.brass;
  // anel de engrenagem que gira devagar
  chGear(ctx, 0, 0, r * 1.09, 40, t * 0.14, B.mid, B.line, 0.91);
  // fundo do mostrador
  const G = ctx.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.1, 0, 0, r * 0.94);
  G.addColorStop(0, '#fbf3df'); G.addColorStop(0.72, look.ivory); G.addColorStop(1, '#cdbb94');
  ctx.fillStyle = G; circle(ctx, 0, 0, r * 0.94); ctx.fill();
  ctx.strokeStyle = B.mid; ctx.lineWidth = Math.max(1, r * 0.03); ctx.stroke();
  // engrenagem que aparece dentro do vidro
  ctx.save();
  ctx.globalAlpha = 0.28;
  chGear(ctx, r * 0.36, r * 0.34, r * 0.3, 12, -t * 0.42, B.mid, null, 0.3);
  chGear(ctx, -r * 0.38, r * 0.3, r * 0.2, 9, t * 0.63, B.mid, null, 0.3);
  ctx.restore();
  // marcas e numerais
  ctx.strokeStyle = '#3a2c18'; ctx.lineCap = 'butt';
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * TAU - Math.PI / 2, big = i % 5 === 0, r0 = r * (big ? 0.76 : 0.84);
    ctx.lineWidth = big ? Math.max(1.2, r * 0.03) : Math.max(0.6, r * 0.012);
    poly(ctx, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9]]); ctx.stroke();
  }
  ctx.fillStyle = '#2c2110'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.max(6, r * 0.135)}px Georgia, serif`;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU - Math.PI / 2;
    ctx.fillText(CH_NUMERALS[i], Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
  }
  // ponteiros: o curto largo, o longo fino e o segundo vermelho
  const hand = (fr, len, w, col) => {
    const a = fr * TAU - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    ctx.fillStyle = col; ctx.strokeStyle = B.line; ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-ca * len * 0.16 + nx * w * 0.5, -sa * len * 0.16 + ny * w * 0.5);
    ctx.lineTo(ca * len * 0.72 + nx * w, sa * len * 0.72 + ny * w);
    ctx.lineTo(ca * len, sa * len);
    ctx.lineTo(ca * len * 0.72 - nx * w, sa * len * 0.72 - ny * w);
    ctx.lineTo(-ca * len * 0.16 - nx * w * 0.5, -sa * len * 0.16 - ny * w * 0.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  hand(short, r * 0.52, r * 0.06, '#1f2a44');
  hand(long, r * 0.82, r * 0.042, '#1f2a44');
  if (sec) {
    const u = t % 1, tk = Math.floor(t) + (u < 0.1 ? Ease.back ? Ease.back(u / 0.1) : u / 0.1 : 1);
    const a = tk / 60 * TAU - Math.PI / 2;
    ctx.strokeStyle = '#e0483a'; ctx.lineWidth = Math.max(0.8, r * 0.014); ctx.lineCap = 'round';
    poly(ctx, [[-Math.cos(a) * r * 0.16, -Math.sin(a) * r * 0.16], [Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86]]); ctx.stroke();
  }
  ctx.fillStyle = B.mid; ctx.strokeStyle = B.line; ctx.lineWidth = 1;
  circle(ctx, 0, 0, r * 0.07); ctx.fill(); ctx.stroke();
  // pronto: um anel dourado que pulsa
  if (ready > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,214,130,${ready * (0.3 + 0.2 * Math.sin(t * 4))})`; ctx.lineWidth = r * 0.07;
    circle(ctx, 0, 0, r * 0.97); ctx.stroke();
    ctx.restore();
  }
}

// avanço do ponteiro por tiques (salto seco a cada doze avos da recarga)
function chTickFrac(cd, max) {
  const fr = clamp(1 - cd / max, 0, 1);
  if (fr >= 1) return 0;
  const st = fr * 60, base = Math.floor(st), u = st - base;
  return (base + (u < 0.3 ? Ease.o(u / 0.3) : 1)) / 60;
}

function drawChronoHalo(ctx, S, view, look) {
  const F = chFrame(S), s = S.R.s, ex = view.extra, t = view.t / 60;
  const c = chAt(S, F, 0.98, -8 * s), r = 45 * s;
  const long = ex ? chTickFrac(ex.cdSN, CH_CD_SN) : 0, short = ex ? chTickFrac(ex.cdSB, CH_CD_SB) : 0;
  const ready = ex ? (ex.cdSN <= 0 ? 1 : 0) : 1;
  ctx.save();
  ctx.globalAlpha = S.P[PX.vis];
  ctx.translate(c[0], c[1]);
  // o mostrador achata com o giro do corpo, mas os numerais não ficam de trás para a frente
  ctx.scale(Math.max(0.28, F.fa), 1);
  ctx.rotate(Math.atan2(F.uy, F.ux) + Math.PI / 2);
  chDialFace(ctx, r, look, t, long, short, ready);
  ctx.restore();
}

// ---------- a silhueta do eco ----------
// um esqueleto inteiro numa cor só, com o sobretudo e o ponteiro (usado no eco, no Retrocesso e na Hora Final)
function chEchoFig(ctx, S, rgb, a, dx = 0, dy = 0, hot = 0) {
  const R = S.R, s = R.s;
  ctx.save();
  ctx.translate(dx, dy);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const col = `rgba(${rgb},${a})`;
  // sobretudo: um polígono do tronco à barra, atrás
  const F = chFrame(S), back = -F.f;
  ctx.fillStyle = `rgba(${rgb},${a * 0.72})`;
  poly(ctx, [
    [S.hip[0] - F.nx * 14 * s, S.hip[1] - F.ny * 14 * s],
    [lerp(S.hip[0], S.kB[0], 0.9) + back * 26 * s, lerp(S.hip[1], S.kB[1], 1) + 34 * s],
    [lerp(S.hip[0], S.kF[0], 0.8), lerp(S.hip[1], S.kF[1], 1) + 34 * s],
    [S.hip[0] + F.nx * 14 * s, S.hip[1] + F.ny * 14 * s],
  ]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = col;
  strokeLine(ctx, [S.sh, S.eB, S.hB], R.lw * 0.98);
  strokeLine(ctx, [S.hip, S.kB, S.fB], R.lw * 0.98);
  strokeLine(ctx, [S.hip, S.neck], R.tw);
  strokeLine(ctx, [S.hip, S.kF, S.fF], R.lw * 0.98);
  strokeLine(ctx, [S.sh, S.eF, S.hF], R.lw * 0.98);
  ctx.fillStyle = col;
  circle(ctx, S.head[0], S.head[1], R.hr); ctx.fill();
  if (S.tip && S.butt) {
    ctx.strokeStyle = col; ctx.lineWidth = 4.6 * s;
    poly(ctx, [S.butt, S.tip]); ctx.stroke();
    // a espada do ponteiro
    const ux = S.tip[0] - S.butt[0], uy = S.tip[1] - S.butt[1], L = Math.hypot(ux, uy) || 1, x = ux / L, y = uy / L;
    const m = [S.butt[0] + ux * 0.68, S.butt[1] + uy * 0.68];
    ctx.beginPath();
    ctx.moveTo(S.tip[0], S.tip[1]);
    ctx.lineTo(m[0] - y * 15 * s, m[1] + x * 15 * s);
    ctx.lineTo(m[0] - x * 12 * s, m[1] - y * 12 * s);
    ctx.lineTo(m[0] + y * 15 * s, m[1] - x * 15 * s);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 3 * s; circle(ctx, S.butt[0], S.butt[1], 7 * s); ctx.stroke();
  }
  if (hot > 0.01) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,236,180,${hot * a})`;
    strokeLine(ctx, [S.sh, S.eF, S.hF], R.lw * 0.4);
    if (S.tip && S.butt) { ctx.lineWidth = 1.6 * s; poly(ctx, [S.butt, S.tip]); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------- roupa ----------
// gola dura e alta, atrás da cabeça (aberta na frente)
function drawChronoCollar(ctx, S, look) {
  const F = chFrame(S), s = S.R.s, N = S.neck, B = look.brass;
  const P = (u, n) => [N[0] + F.ux * u * s + F.nx * n * s * Math.max(0.4, F.fa), N[1] + F.uy * u * s + F.ny * n * s * Math.max(0.4, F.fa)];
  const pts = [P(-8, -20), P(8, -25), P(30, -29), P(33, -18), P(20, -10), P(22, 0), P(16, 10), P(22, 18), P(8, 18), P(-8, 15)];
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = look.coatLo;
  poly(ctx, pts); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = B.mid; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(240,210,143,0.35)'; ctx.lineWidth = 1;
  poly(ctx, [P(6, -22), P(34, -26)]); ctx.stroke();
  poly(ctx, [P(8, 12), P(26, 16)]); ctx.stroke();
  ctx.restore();
}

// perna: calça vincada com friso de bronze e a bota de cano alto com fivela
function drawChronoLeg(ctx, S, F, k, fKey, far, look) {
  const R = S.R, s = R.s, hip = S.hip, knee = S[k], foot = S[fKey];
  const side = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; };
  const top = [hip[0] + F.ux * 4 * s, hip[1] + F.uy * 4 * s];
  const ank = [lerp(knee[0], foot[0], 0.92), lerp(knee[1], foot[1], 0.92)];
  const n1 = side(top, knee, R.lw * 0.86), n2 = side(top, knee, R.lw * 0.68), n3 = side(knee, ank, R.lw * 0.66), n4 = side(knee, ank, R.lw * 0.5);
  ctx.fillStyle = far ? '#0d1322' : look.pants;
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1;
  poly(ctx, [[top[0] + n1[0], top[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [knee[0] + n3[0], knee[1] + n3[1]], [ank[0] + n4[0], ank[1] + n4[1]], [ank[0] - n4[0], ank[1] - n4[1]], [knee[0] - n3[0], knee[1] - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [top[0] - n1[0], top[1] - n1[1]]]);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // friso de bronze na lateral
  ctx.strokeStyle = far ? 'rgba(150,110,60,0.5)' : look.trim; ctx.lineWidth = 1.5;
  poly(ctx, [[top[0], top[1]], knee, [lerp(knee[0], foot[0], 0.5), lerp(knee[1], foot[1], 0.5)]]); ctx.stroke();
  // bota: do meio da canela ao pé, com a ponta para a frente do corpo
  const b0 = [lerp(knee[0], foot[0], 0.46), lerp(knee[1], foot[1], 0.46)];
  const nb = side(b0, foot, R.lw * 0.68);
  const px = -(foot[1] - b0[1]), py = foot[0] - b0[0], pL = Math.hypot(px, py) || 1;
  const fwd = (px / pL) * F.f > 0 ? [px / pL, py / pL] : [-px / pL, -py / pL];
  const col = far ? '#160d07' : look.boot;
  ctx.fillStyle = col;
  ctx.strokeStyle = '#0b0603'; ctx.lineWidth = 1.2;
  poly(ctx, [[b0[0] + nb[0], b0[1] + nb[1]], [foot[0] + nb[0] * 0.9, foot[1] + nb[1] * 0.9], [foot[0] - nb[0] * 0.9, foot[1] - nb[1] * 0.9], [b0[0] - nb[0], b0[1] - nb[1]]]);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // o pé da bota: traço grosso e redondo, do calcanhar à ponta
  ctx.save();
  ctx.lineCap = 'round';
  const heel = [foot[0] - fwd[0] * 5 * s, foot[1] - fwd[1] * 5 * s], toe = [foot[0] + fwd[0] * 13 * s, foot[1] + fwd[1] * 13 * s];
  ctx.strokeStyle = '#0b0603'; ctx.lineWidth = R.lw * 0.98;
  poly(ctx, [heel, toe]); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = R.lw * 0.82;
  poly(ctx, [heel, toe]); ctx.stroke();
  ctx.strokeStyle = far ? 'rgba(90,58,32,0.5)' : look.bootHi; ctx.lineWidth = 1.6;
  poly(ctx, [[foot[0] + fwd[0] * 2 * s, foot[1] + fwd[1] * 2 * s - R.lw * 0.2], [toe[0], toe[1] - R.lw * 0.2]]); ctx.stroke();
  ctx.restore();
  // boca da bota em bronze e fivela
  ctx.strokeStyle = far ? '#6d4a20' : look.gear; ctx.lineWidth = 3 * s; ctx.lineCap = 'butt';
  poly(ctx, [[b0[0] + nb[0] * 1.05, b0[1] + nb[1] * 1.05], [b0[0] - nb[0] * 1.05, b0[1] - nb[1] * 1.05]]); ctx.stroke();
  if (!far) {
    const m = [lerp(b0[0], foot[0], 0.55), lerp(b0[1], foot[1], 0.55)];
    ctx.strokeStyle = look.bootHi; ctx.lineWidth = 2 * s;
    poly(ctx, [[m[0] + nb[0], m[1] + nb[1]], [m[0] - nb[0], m[1] - nb[1]]]); ctx.stroke();
    ctx.fillStyle = look.gearHi; ctx.fillRect(m[0] - 2 * s, m[1] - 2 * s, 4 * s, 4 * s);
  }
}

// abas da frente do sobretudo: caem da cintura sobre as coxas e abrem com as pernas
function drawChronoSkirt(ctx, S, F, k, far, look) {
  const R = S.R, s = R.s, knee = S[k];
  const top = chAt(S, F, 0.14, 0);
  const dx = knee[0] - top[0], dy = knee[1] - top[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const end = [top[0] + ux * L * 1.02, top[1] + uy * L * 1.02 + 6 * s];
  const w0 = R.tw * 0.62, w1 = R.tw * 0.86;
  const pts = [[top[0] + nx * w0, top[1] + ny * w0], [end[0] + nx * w1, end[1] + ny * w1], [end[0] - nx * w1 * 0.8, end[1] - ny * w1 * 0.8 + 4 * s], [top[0] - nx * w0, top[1] - ny * w0]];
  ctx.fillStyle = far ? look.coatLo : look.coat;
  poly(ctx, pts); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.trim; ctx.lineWidth = 2;
  poly(ctx, [pts[1], pts[2]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.2;
  poly(ctx, [[lerp(pts[0][0], pts[3][0], 0.5), lerp(pts[0][1], pts[3][1], 0.5)], [lerp(pts[1][0], pts[2][0], 0.45), lerp(pts[1][1], pts[2][1], 0.45)]]); ctx.stroke();
}

// tronco: sobretudo cintado, plastrão de marfim, duas fileiras de botões, engrenagem bordada e cinto
function drawChronoCoat(ctx, S, F, look, t) {
  const R = S.R, s = R.s, w = R.tw * 0.98, fa = Math.max(0.35, F.fa);
  const side = (u, k) => chAt(S, F, u, k * w);
  const pts = [side(-0.04, -1.08), side(0.3, -0.88), side(0.82, -1.1), side(1.04, -0.86), side(1.04, 0.86), side(0.82, 1.1), side(0.3, 0.88), side(-0.04, 1.08)];
  const a = side(0.5, -1.1), b = side(0.5, 1.1);
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, look.coatLo); g.addColorStop(0.45, look.coat); g.addColorStop(0.8, look.coatHi); g.addColorStop(1, look.coat);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = g;
  poly(ctx, pts); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.3; ctx.stroke();
  // engrenagem bordada nas costas do peito
  ctx.save();
  ctx.globalAlpha = 0.5;
  const eg = side(0.55, -0.4 * fa);
  chGear(ctx, eg[0], eg[1], 9.5 * s, 10, t * 0.5, look.trim, null, 0.42);
  ctx.restore();
  // plastrão de marfim e gravata de bronze
  const sh0 = side(1.03, 0.04), sh1 = side(1.03, 0.72 * fa), v = side(0.56, 0.36 * fa);
  ctx.fillStyle = look.ivory;
  poly(ctx, [sh0, sh1, v]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.trim;
  const nk = side(0.98, 0.38 * fa), c0 = side(0.8, 0.38 * fa);
  poly(ctx, [nk, side(0.9, 0.5 * fa), c0, side(0.9, 0.26 * fa)]); ctx.closePath(); ctx.fill();
  // lapelas e abotoadura
  ctx.strokeStyle = look.trim; ctx.lineWidth = 2.6;
  poly(ctx, [side(1.04, 0.84 * fa), v]); ctx.stroke();
  poly(ctx, [side(1.04, 0), v]); ctx.stroke();
  ctx.strokeStyle = look.trimHi; ctx.lineWidth = 1.3;
  poly(ctx, [v, side(0, 0.32 * fa)]); ctx.stroke();
  ctx.fillStyle = look.gearHi;
  for (const u of [0.18, 0.31, 0.44]) {
    for (const k of [0.12, 0.54]) { const p = side(u, k * fa); circle(ctx, p[0], p[1], 1.7 * s); ctx.fill(); }
  }
  // cinto de couro com fivela de engrenagem
  const bl = side(0.14, -1), br = side(0.14, 1);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 7.5 * s;
  poly(ctx, [bl, br]); ctx.stroke();
  ctx.strokeStyle = look.gear; ctx.lineWidth = 1.2;
  poly(ctx, [side(0.19, -1), side(0.19, 1)]); ctx.stroke();
  const bk = side(0.14, 0.42 * fa);
  chGear(ctx, bk[0], bk[1], 6.5 * s, 8, t * 0.8, look.gearHi, look.brass.line, 0.36);
  // corrente do relógio de bolso, em arco
  ctx.strokeStyle = look.trimHi; ctx.lineWidth = 1;
  const q0 = side(0.42, 0.33 * fa), q1 = side(0.26, 0.92 * fa), qc = side(0.22, 0.5 * fa);
  ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.quadraticCurveTo(qc[0], qc[1], q1[0], q1[1]); ctx.stroke();
  ctx.restore();
}

// manga em sino: justa no ombro e abrindo até o punho, com o punho de bronze e a luva de marfim
function drawChronoSleeve(ctx, S, e, h, far, look) {
  const R = S.R, s = R.s, sh = S.sh, el = S[e], ha = S[h];
  const w = (a, b, k) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * k, dx / L * k]; };
  const n1 = w(sh, el, R.lw * 0.78), n2 = w(sh, el, R.lw * 0.86), n3 = w(el, ha, R.lw * 0.92);
  const dx = ha[0] - el[0], dy = ha[1] - el[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const cuff = [el[0] + ux * L * 0.78, el[1] + uy * L * 0.78];
  const n4 = w(el, ha, R.lw * 1.08);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = far ? look.coatLo : look.coat;
  poly(ctx, [[sh[0] + n1[0], sh[1] + n1[1]], [el[0] + n2[0], el[1] + n2[1]], [cuff[0] + n4[0], cuff[1] + n4[1]], [cuff[0] - n4[0], cuff[1] - n4[1] + 5 * s], [el[0] - n3[0], el[1] - n3[1]], [sh[0] - n1[0], sh[1] - n1[1]]]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (!far) {
    ctx.strokeStyle = 'rgba(170,190,255,0.22)'; ctx.lineWidth = 2;
    poly(ctx, [[sh[0] + n1[0] * 0.4, sh[1] + n1[1] * 0.4], [el[0] + n2[0] * 0.5, el[1] + n2[1] * 0.5], [cuff[0] + n4[0] * 0.6, cuff[1] + n4[1] * 0.6]]); ctx.stroke();
  }
  // punho de bronze
  ctx.lineCap = 'butt';
  ctx.strokeStyle = far ? look.brass.lo : look.trim; ctx.lineWidth = 4.2 * s;
  poly(ctx, [[cuff[0] + n4[0], cuff[1] + n4[1]], [cuff[0] - n4[0], cuff[1] - n4[1] + 5 * s]]); ctx.stroke();
  ctx.strokeStyle = far ? look.brass.mid : look.trimHi; ctx.lineWidth = 1;
  poly(ctx, [[cuff[0] + n4[0] - ux * 3 * s, cuff[1] + n4[1] - uy * 3 * s], [cuff[0] - n4[0] - ux * 3 * s, cuff[1] - n4[1] + 5 * s - uy * 3 * s]]); ctx.stroke();
  // luva
  ctx.fillStyle = far ? '#cbc2ab' : look.glove;
  ctx.strokeStyle = 'rgba(60,44,20,0.7)'; ctx.lineWidth = 1;
  circle(ctx, ha[0], ha[1], R.lw * 0.56); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,44,20,0.45)'; ctx.lineWidth = 0.9;
  for (const q of [-0.5, 0, 0.5]) { const m = [ha[0] + ux * R.lw * 0.2 - uy * q * R.lw * 0.5, ha[1] + uy * R.lw * 0.2 + ux * q * R.lw * 0.5]; poly(ctx, [m, [m[0] + ux * R.lw * 0.3, m[1] + uy * R.lw * 0.3]]); ctx.stroke(); }
  ctx.restore();
}

// ombreira: uma engrenagem presa no ombro, que gira com o tique
function drawChronoEpaulet(ctx, S, F, look, t, far) {
  const s = S.R.s, B = look.brass, tick = Math.floor(t * 2) * (TAU / 24);
  const p = [S.sh[0] - F.nx * (far ? 7 : -2) * s + F.ux * 2 * s, S.sh[1] - F.ny * (far ? 7 : -2) * s + F.uy * 2 * s];
  const r = (far ? 8.5 : 10.5) * s;
  chGear(ctx, p[0], p[1], r, 10, tick * (far ? -1 : 1), far ? B.lo : B.mid, B.line, 0.3);
  ctx.strokeStyle = far ? B.mid : B.hi; ctx.lineWidth = 1;
  circle(ctx, p[0], p[1], r * 0.54); ctx.stroke();
}

// cabeça: cabelo prateado penteado para trás, cavanhaque, sobrancelha e o monóculo âmbar com corrente
function drawChronoHead(ctx, S, look, t, glowK) {
  const R = S.R, hr = R.hr, H = S.head, f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const P = (u, n) => [H[0] + ux * u * hr + nx * n * hr, H[1] + uy * u * hr + ny * n * hr];
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // cabelo: uma crista presa ao crânio, das têmporas à nuca, com a ponta para trás
  const G = ctx.createLinearGradient(P(1.1, 0)[0], P(1.1, 0)[1], P(-0.5, 0)[0], P(-0.5, 0)[1]);
  G.addColorStop(0, look.hair); G.addColorStop(1, look.hairLo);
  ctx.fillStyle = G;
  ctx.beginPath();
  const a0 = P(0.56, 0.7); ctx.moveTo(a0[0], a0[1]);
  // crista rente ao crânio, com três pontas penteadas para trás
  const q = [[1.02, 0.5, 1.1, 0.02], [1.14, -0.5, 0.84, -1.0], [0.84, -1.2, 0.86, -1.34], [0.62, -1.14, 0.42, -1.14], [0.34, -1.3, 0.3, -1.42], [0.12, -1.14, -0.06, -1.06], [-0.22, -1.2, -0.3, -1.26], [-0.36, -1.02, -0.48, -0.82]];
  for (const [cu, cn, eu, en] of q) { const c = P(cu, cn), e = P(eu, en); ctx.quadraticCurveTo(c[0], c[1], e[0], e[1]); }
  const b1 = P(0.0, -0.74), b2 = P(0.56, -0.34);
  ctx.quadraticCurveTo(b1[0], b1[1], b2[0], b2[1]);
  ctx.quadraticCurveTo(P(0.68, 0.24)[0], P(0.68, 0.24)[1], a0[0], a0[1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,44,60,0.55)'; ctx.lineWidth = 1;
  for (const [a, b, c] of [[[0.74, 0.2], [0.92, -0.5], [0.6, -1.1]], [[0.62, -0.1], [0.6, -0.7], [0.1, -1.06]], [[0.9, 0.3], [1.0, -0.3], [0.8, -0.92]]]) {
    const p0 = P(a[0], a[1]), p1 = P(b[0], b[1]), p2 = P(c[0], c[1]);
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke();
  }
  if (fa > 0.2) {
    // cavanhaque e bigode
    ctx.fillStyle = look.hair;
    poly(ctx, [P(-0.62, 0.42), P(-0.86, 0.86), P(-1.42, 0.62), P(-0.84, 0.28)]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = look.hair; ctx.lineWidth = 1.8;
    const m0 = P(-0.42, 0.96), m1 = P(-0.34, 0.5), mc = P(-0.56, 0.7);
    ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(mc[0], mc[1], m1[0], m1[1]); ctx.stroke();
    // sobrancelha
    ctx.lineWidth = 2;
    poly(ctx, [P(0.44, 0.16), P(0.56, 0.74)]); ctx.stroke();
    // outro olho, fino
    if (fa < 0.8) {
      ctx.strokeStyle = 'rgba(240,226,190,0.8)'; ctx.lineWidth = 1.8;
      poly(ctx, [P(0.12, -0.02), P(0.14, 0.2)]); ctx.stroke();
    }
    // corrente do monóculo
    const E = P(0.14, 0.6), r = hr * 0.25;
    ctx.strokeStyle = look.trimHi; ctx.lineWidth = 0.9;
    const c0 = P(-0.2, 0.84), c1 = P(-1.1, 0.5);
    ctx.beginPath(); ctx.moveTo(E[0] + nx * r * 0.2 - ux * r, E[1] + ny * r * 0.2 - uy * r); ctx.quadraticCurveTo(c0[0], c0[1], c1[0], c1[1]); ctx.stroke();
    // monóculo: lente âmbar, brilho e aro dourado
    const g = ctx.createRadialGradient(E[0], E[1], 0, E[0], E[1], r);
    g.addColorStop(0, '#ffe9b0'); g.addColorStop(0.45, look.amber); g.addColorStop(1, '#8c4a0c');
    ctx.fillStyle = g; circle(ctx, E[0], E[1], r); ctx.fill();
    ctx.strokeStyle = look.trimHi; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#1a0c04'; circle(ctx, E[0] + nx * r * 0.2, E[1] + ny * r * 0.2, r * 0.28); ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(E[0], E[1], 0, E[0], E[1], r * 2.8);
    gl.addColorStop(0, `rgba(255,182,72,${0.16 + 0.4 * glowK + 0.04 * Math.sin(t * 3)})`); gl.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = gl; circle(ctx, E[0], E[1], r * 2.8); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ampulheta de vidro e latão, pendurada por uma corrente curta: a areia de cima é a recarga que falta
function drawHourglass(ctx, x, y, a, k, look, t, h = 36, running = true, broken = false) {
  const B = look.brass, w = h * 0.42, hh = h / 2;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  // vidro
  const bulb = () => {
    ctx.beginPath();
    ctx.moveTo(-w, -hh + 3);
    ctx.bezierCurveTo(-w, -hh * 0.3, -2.2, -3, -1.6, 0);
    ctx.bezierCurveTo(-2.2, 3, -w, hh * 0.3, -w, hh - 3);
    ctx.lineTo(w, hh - 3);
    ctx.bezierCurveTo(w, hh * 0.3, 2.2, 3, 1.6, 0);
    ctx.bezierCurveTo(2.2, -3, w, -hh * 0.3, w, -hh + 3);
    ctx.closePath();
  };
  if (broken) {
    // quebrada: só a armação e dois cacos presos nas tampas
    ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineWidth = 1;
    poly(ctx, [[-w * 0.6, -hh + 2], [-w * 0.2, -hh * 0.4], [w * 0.2, -hh + 3]]); ctx.stroke();
    poly(ctx, [[-w * 0.3, hh - 2], [w * 0.1, hh * 0.45], [w * 0.6, hh - 3]]); ctx.stroke();
  }
  if (!broken) { bulb(); ctx.fillStyle = 'rgba(216,232,255,0.2)'; ctx.fill(); }
  // areia, recortada dentro do vidro
  ctx.save();
  if (broken) { ctx.beginPath(); ctx.rect(0, 0, 0, 0); } else bulb();
  ctx.clip();
  ctx.fillStyle = look.sand;
  const top = clamp(k, 0, 1);
  // em cima: some de cima para baixo
  if (top > 0.01) {
    const y0 = lerp(-1, -hh + 3, top);
    ctx.fillRect(-w, y0, w * 2, -1 - y0 + 1);
  }
  // embaixo: um monte que cresce
  const pile = lerp(hh * 0.9, hh * 0.28, top);
  ctx.beginPath(); ctx.moveTo(-w, hh); ctx.lineTo(-w, hh - pile * 0.5); ctx.quadraticCurveTo(0, hh - pile * 1.55, w, hh - pile * 0.5); ctx.lineTo(w, hh); ctx.closePath(); ctx.fill();
  // o fio de areia caindo
  if (top > 0.01 && running) {
    ctx.strokeStyle = look.sandHi; ctx.lineWidth = 1.1;
    const j = Math.sin(t * 40) * 0.4;
    poly(ctx, [[j, -1], [-j, hh - pile]]); ctx.stroke();
  }
  ctx.restore();
  if (!broken) {
    bulb(); ctx.strokeStyle = 'rgba(240,248,255,0.85)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1;
    poly(ctx, [[-w * 0.62, -hh * 0.62], [-w * 0.42, -hh * 0.3]]); ctx.stroke();
  }
  // varetas e tampas de latão
  ctx.strokeStyle = B.mid; ctx.lineWidth = 1.6;
  poly(ctx, [[-w - 2, -hh], [-w - 2, hh]]); ctx.stroke();
  poly(ctx, [[w + 2, -hh], [w + 2, hh]]); ctx.stroke();
  ctx.fillStyle = B.mid; ctx.strokeStyle = B.line; ctx.lineWidth = 1;
  for (const sy of [-1, 1]) {
    ctx.beginPath(); ctx.rect(-w - 4.5, sy > 0 ? hh - 1.5 : -hh - 2.5, w * 2 + 9, 4); ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = B.hi; ctx.lineWidth = 0.9;
  poly(ctx, [[-w - 3.5, -hh - 1.4], [w + 3.5, -hh - 1.4]]); ctx.stroke();
  ctx.restore();
}

// relógio de bolso, aberto na mão de trás (aux 1)
function drawPocketWatch(ctx, S, look, t) {
  const k = S.P[PX.aux];
  if (k < 0.5) return;
  const h = S.hB, r = 11 * S.R.s, f = Math.sign(S.face) || 1;
  ctx.save();
  ctx.translate(h[0] + f * 6, h[1] - 5);
  chDialFace(ctx, r, look, t, (t * 0.4) % 1, 0.32, 0, false);
  ctx.strokeStyle = look.trimHi; ctx.lineWidth = 2; circle(ctx, 0, 0, r * 1.04); ctx.stroke();
  ctx.restore();
}

// ---------- o aparelho físico: o ponteiro alinhado no impacto, o pêndulo da ampulheta e o eco ----------
const CH_MOVE_CUTS = new Map();
function chMoveCuts(mv) {
  let v = CH_MOVE_CUTS.get(mv);
  if (v === undefined) {
    v = mv.hits.some(h => JSON.stringify(h.seg || []).includes('tip')) || mv.hits.some(h => h.box);
    CH_MOVE_CUTS.set(mv, v);
  }
  return v;
}
// quanto o ponteiro físico é levado até a pose: cheio perto dos acertos de corte
function chAssist(F) {
  if (F.st !== 'attack' || !F.mv) return 0;
  const mv = moveOf(F);
  if (!mv || !mv.hits.length || !chMoveCuts(mv)) return 0;
  let k = 0;
  for (const h of mv.hits) {
    if (F.mf >= h.f - 1 && F.mf <= h.f + h.n) return 1;
    if (F.mf === h.f - 2) k = 0.6;
  }
  return k;
}

class ChronoRig {
  constructor(look, view) {
    this.look = look; this.view = view;
    this.buf = [];          // esqueletos dos últimos quadros (o eco lê daqui)
    this.ang = 0; this.angV = 0; this.lastA = null; this.aV = [0, 0];   // pêndulo da ampulheta
    this.anchor = null; this.hg = null;
    this.cdSN = 0; this.cdSB = 0; this.past = null; this.echoK = 0;
    this.prev = null; this.prevSa = null;
    this.stepN = 0;
  }
  setNode(B, n, p, v) { B.p[n][0] = p[0]; B.p[n][1] = p[1]; B.v[n][0] = v[0]; B.v[n][1] = v[1]; }
  stepWeapon(F, T, S, live) {
    const B = this.view.body;
    if (!B || !B.ready || !B.p.s0 || !S.tip || !S.butt || !live) { this.prev = null; return; }
    const L = this.view.R.spearLen, sa = S.P[PX.sa];
    const pref = this.prevSa === null ? 0 : Math.sign(sa - this.prevSa) * (Math.sign(S.face) || 1);
    this.prevSa = sa;
    const turnDir = (d) => { let x = chWrap(d); if (pref && Math.abs(x) > 150 * DEG && Math.sign(x) !== pref) x += pref * TAU; return x; };
    let ang = chAng(S.butt, S.tip), off = Math.hypot(S.hF[0] - S.butt[0], S.hF[1] - S.butt[1]);
    const k = chAssist(F);
    if (k > 0 && T.tip && T.butt) {
      ang += turnDir(chAng(T.butt, T.tip) - ang) * k;
      off = lerp(off, Math.hypot(T.hF[0] - T.butt[0], T.hF[1] - T.butt[1]), k);
      const ux = Math.cos(ang), uy = Math.sin(ang), h = S.hF;
      const butt = [h[0] - ux * off, h[1] - uy * off], tip = [butt[0] + ux * L, butt[1] + uy * L];
      S.butt = butt; S.tip = tip;
      const v0 = B.v.s0, v1 = B.v.s1, t0 = B.tv.s0, t1 = B.tv.s1;
      this.setNode(B, 's0', butt, [lerp(v0[0], t0[0], k), lerp(v0[1], t0[1], k)]);
      this.setNode(B, 's1', tip, [lerp(v1[0], t1[0], k), lerp(v1[1], t1[1], k)]);
    }
    // giro grande num quadro só: quadros intermediários em arco, para o rastro largo sair curvo
    if (this.prev) {
      const total = turnDir(ang - this.prev.ang);
      if (Math.abs(total) > CH_ARC_MIN) {
        const n = Math.min(CH_ARC_MAX, Math.floor(Math.abs(total) / CH_ARC_STEP));
        for (let i = 1; i <= n; i++) {
          const u = i / (n + 1), a = this.prev.ang + total * u, o = lerp(this.prev.off, off, u);
          const px = lerp(this.prev.pivot[0], S.hF[0], u), py = lerp(this.prev.pivot[1], S.hF[1], u);
          const ux = Math.cos(a), uy = Math.sin(a), butt = [px - ux * o, py - uy * o];
          this.view.hist.unshift(Object.assign({}, S, { butt, tip: [butt[0] + ux * L, butt[1] + uy * L] }));
        }
        while (this.view.hist.length > 15) this.view.hist.pop();
      }
    }
    this.prev = { ang, pivot: S.hF.slice(), off };
  }
  step(F, T, S, live) {
    this.stepN++;
    this.stepWeapon(F, T, S, live);
    this.F = F;
    const cd = F.cd || {};
    this.cdSN = cd.SN || 0; this.cdSB = cd.SB || 0;
    if (live) { this.buf.push(S); if (this.buf.length > CH_ECHO_BACK + 8) this.buf.shift(); }
    // o eco: posição real gravada pelo motor; o esqueleto vem do desenho guardado
    const h = F.hist;
    this.past = h && h.length > CH_ECHO_BACK ? h[h.length - 1 - CH_ECHO_BACK] : null;
    const show = this.past && F.st !== 'cine' && !(F.st === 'attack' && F.mv === 'SN') && this.cdSN <= 0;
    this.echoK = approach(this.echoK, show ? 1 : (this.past ? 0.35 : 0), 0.06);
    // pêndulo da ampulheta: o ponto de fixação puxa, a gravidade devolve
    const Fr = chFrame(S), s = S.R.s;
    const A = chAt(S, Fr, 0.1, (Fr.fa * 20 + 2) * s);
    if (this.anchor && live) {
      const vx = (A[0] - this.anchor[0]) * 60, ax = (vx - this.aV[0]) * 60;
      this.aV[0] = vx;
      const G = 2400, L = 18 * s;
      this.angV += (-G / L * Math.sin(this.ang) - ax * 0.12 / L * Math.cos(this.ang) - 2.4 * this.angV) * DT;
      this.ang = clamp(this.ang + this.angV * DT, -1.2, 1.2);
    }
    this.anchor = A;
    this.hg = [A[0] + Math.sin(this.ang) * 19 * s, A[1] + Math.cos(this.ang) * 19 * s];
    // areia que escorre dos pés quando ele anda
    if (live && typeof Particles !== 'undefined' && (F.st === 'walk' || F.st === 'run') && this.stepN % (F.st === 'run' ? 5 : 11) === 0) {
      const foot = this.stepN % 2 ? S.fB : S.fF;
      Particles.burst(PT.DUST, foot[0], foot[1] - 2, 2, { dir: -90, spread: 90, speed: 60, size: 5, life: 0.5, alpha: 0.5, grow: 1.2, drag: 3, rgb: [230, 194, 116] });
    }
    // a areia da ampulheta cai com a recarga em andamento
    if (live && typeof Particles !== 'undefined' && this.cdSN > 0 && this.stepN % 14 === 0) {
      Particles.burst(PT.DUST, this.hg[0], this.hg[1] + 10 * s, 1, { dir: 90, spread: 20, speed: 90, size: 3, life: 0.4, alpha: 0.6, drag: 1, grav: 400, rgb: [240, 210, 140] });
    }
  }
  hit(e, dmg) { this.angV += (e.dir || 1) * (2 + dmg * 0.05); }
  // esqueleto do passado (null se ainda não há tanto passado)
  pastSkel() {
    const n = this.buf.length;
    if (!this.past || n <= CH_ECHO_BACK) return null;
    return this.buf[n - 1 - CH_ECHO_BACK];
  }
}

Object.assign(CHAR_DEFS.chrono.look, {
  attach(view) { return new ChronoRig(this, view); },
  // atrás de tudo: o eco de 1,2 s atrás, o mostrador, o sobretudo por cima dele e a gola
  drawBack(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (ex && ex.echoK > 0.02 && vis > 0.5) {
      const P0 = ex.pastSkel();
      if (P0) {
        const dx = ex.past.x - P0.X, dy = ex.past.y - P0.Y;
        const a = 0.34 * ex.echoK + 0.03 * Math.sin(view.t * 0.12);
        chEchoFig(ctx, P0, '236,200,128', a, dx, dy);
        // um anel de areia no chão marca o lugar
        ctx.save();
        ctx.strokeStyle = `rgba(240,210,143,${0.4 * ex.echoK})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(ex.past.x, Math.min(0, ex.past.y) - 1, 44, 8, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
    if (vis > 0.3) drawChronoHalo(ctx, S, view, this);
    if (view.cloths) for (const cl of view.cloths) if (cl.cfg.layer !== 'front') drawCloth(ctx, cl, view.shakeX, vis);
    if (vis > 0.3) drawChronoCollar(ctx, S, this);
  },
  // sobre o corpo: pernas, abas do sobretudo, manga de trás, tronco, ampulheta, ponteiro e cabeça
  drawBody(ctx, S, view, env) {
    if (S.P[PX.vis] < 0.3) return;
    const F = chFrame(S), t = env.time;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    drawChronoLeg(ctx, S, F, 'kB', 'fB', true, this);
    drawChronoLeg(ctx, S, F, 'kF', 'fF', false, this);
    drawChronoSkirt(ctx, S, F, 'kB', true, this);
    drawChronoEpaulet(ctx, S, F, this, t, true);
    drawChronoSleeve(ctx, S, 'eB', 'hB', true, this);
    drawChronoCoat(ctx, S, F, this, t);
    drawChronoSkirt(ctx, S, F, 'kF', false, this);
    ctx.restore();
    const ex = view.extra;
    if (ex && ex.hg) {
      // corrente curta e a ampulheta em pêndulo
      ctx.save();
      ctx.strokeStyle = this.brass.hi; ctx.lineWidth = 1.3; ctx.setLineDash([2.4, 1.8]);
      poly(ctx, [ex.anchor, [ex.hg[0], ex.hg[1] - 12 * S.R.s]]); ctx.stroke();
      ctx.restore();
      drawHourglass(ctx, ex.hg[0], ex.hg[1], -ex.ang, ex.cdSN / CH_CD_SN, this, t, 24 * S.R.s, true, ex.brokenUntil > t);
    }
    drawClockHand(ctx, S, this, view);
    drawChronoHead(ctx, S, this, t, S.P[PX.glow]);
    drawPocketWatch(ctx, S, this, t);
  },
  // na frente: a manga em sino do braço da frente, a luva e a ombreira
  drawFront(ctx, S, view, env) {
    if (S.P[PX.vis] < 0.3) return;
    const F = chFrame(S);
    drawChronoSleeve(ctx, S, 'eF', 'hF', false, this);
    drawChronoEpaulet(ctx, S, F, this, env.time, false);
  },
});
