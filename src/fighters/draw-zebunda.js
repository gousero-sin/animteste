// Zé Bunda: desenho do corpo (só apresentação). Javali de feira, largo e pesado, ombros e corcova à frente: pelagem
// marrom-escura (#59382F, sombra #3E2622, luz #7A5040) com o fio de luz quente na borda (lê no palco escuro) e o contorno
// de tinta #170F12 por fora de tudo (lê a 30% no palco claro). Cabeça em cunha de perfil com o focinho comprido de disco
// rosado e duas narinas, as presas marfim curvas saindo da queixada, o olho miúdo sob a sobrancelha pesada, costeletas
// de pelo duro e as orelhas desiguais (a da frente em pé, a de trás dobrada). Crina de cerdas pretas do cocuruto ao meio
// do lombo (as cordas de draw-zebunda-rig.js): eriçam na Disparada, ganham a ponta ocre enquanto a armadura de um impacto
// está guardada e murcham quando ela é gasta. Barriga clara saliente, calção vinho com o cós de faixa ocre amarrado na
// frente, o remendo ocre no fundilho e o rabo curto enrolado com tufo. Pernas grossas de presunto, barro nas canelas,
// cascos fendidos; mãos enfaixadas em creme com os cascos dos dedos aparecendo. De costas (canal turn): a bunda inteira,
// com as duas bandas do calção, o remendo e o rabo no meio. Tonto: olhos em espiral e três estrelinhas em órbita, metade
// atrás da cabeça e metade na frente. As partículas e a cena do supremo são de src/fx/zebunda*.js; o HUD fica no -extra.
'use strict';

const ZBN_C = ZBN_DEF.look.zbn;
const ZBN_INK = ZBN_C.ink;
const ZBN_THREAD_RGB = '255,214,168';   // o fio de luz quente na pelagem escura
const ZBN_OCHRE_RGB = '245,172,75';
const ZBN_HALO_INK = 7, ZBN_HALO_LIGHT = 12;

// ---------- auxiliares ----------
function zbnFill(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// contorno fechado e macio (curvas pelos pontos médios)
function zbnPath(ctx, pts) {
  const n = pts.length, a = pts[n - 1], b = pts[0];
  ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  ctx.closePath();
}
function zbnBlob(ctx, pts, fill, edge, w = 2) {
  zbnPath(ctx, pts);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function zbnNormal(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
const zbnAdd = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
// faixa afinada ao longo de uma polilinha (contorno pronto)
function zbnRibbon(pts, w0, w1, bulge = 0) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], k = n > 1 ? i / (n - 1) : 0;
    const w = lerp(w0, w1, k) + bulge * Math.sin(Math.PI * k), nn = zbnNormal(a, b, w / 2);
    L.push([pts[i][0] + nn[0], pts[i][1] + nn[1]]); R.push([pts[i][0] - nn[0], pts[i][1] - nn[1]]);
  }
  return { L, R, outline: L.concat(R.slice().reverse()) };
}
function zbnThread(ctx, pts, a = 0.5, w = 1.3, rgb = ZBN_THREAD_RGB) {
  if (a < 0.02) return;
  ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.stroke();
}
// brilho aditivo (a ponta ocre das cerdas com a armadura guardada)
function zbnGlow(ctx, p, r, a, rgb = ZBN_OCHRE_RGB) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(p[0], p[1], r * 0.1, p[0], p[1], r);
  g.addColorStop(0, `rgba(${rgb},${0.6 * Math.min(1, a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.restore();
}
// de costas: o canal turn passou da metade do giro
const zbnIsBack = S => { const t = (((S.P[PX.turn] || 0) % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
const zbnViewSF = F => !!F && F.st === 'attack' && F.mv === 'SF';
const zbnFist = (e, h, fist) => fist || [h[0] + (h[0] - e[0]) * 0.3, h[1] + (h[1] - e[1]) * 0.3];

// ---------- o tronco ----------
// contorno em [a, b]: a em comprimentos do tronco (0 = quadril, 1 = pescoço), b em larguras (+ barriga, − lombo).
// Começa no cangote e termina na papada: o pescoço curto de javali sai do mesmo contorno, sem emenda
const ZBN_TORSO_BACK = [[1.06, -0.70], [0.92, -0.99], [0.70, -1.03], [0.47, -0.87], [0.27, -0.80], [0.07, -0.93], [-0.13, -0.90], [-0.30, -0.58]];
const ZBN_TORSO_FRONT = [[-0.36, -0.12], [-0.32, 0.34], [-0.14, 0.78], [0.12, 1.06], [0.38, 1.09], [0.62, 0.92], [0.84, 0.72], [1.0, 0.56]];
// de costas: simétrico, os ombros e a corcova dos dois lados, a bunda embaixo
const ZBN_TORSO_REAR = [[1.04, -0.62], [0.9, -0.96], [0.62, -0.92], [0.32, -0.86], [0.06, -0.99], [-0.2, -0.9], [-0.36, -0.36]];
// pelos do lombo (marcas curtas de pelo duro)
const ZBN_FUR_TICKS = [[0.86, -0.64], [0.74, -0.8], [0.62, -0.58], [0.52, -0.74], [0.4, -0.6], [0.8, -0.32], [0.66, -0.4], [0.94, 0.16], [0.76, 0.34]];

function zbnTorsoPts(S, fr, H, ex, back) {
  const bl = ex ? ex.belly.a : 0, out = [];
  if (back) {
    out.push(zbnHeadAt(H, -0.15, -0.92));
    for (const q of ZBN_TORSO_REAR) out.push(zbnTorsoAt(S, fr, q[0], q[1]));
    for (let i = ZBN_TORSO_REAR.length - 1; i >= 0; i--) out.push(zbnTorsoAt(S, fr, ZBN_TORSO_REAR[i][0], -ZBN_TORSO_REAR[i][1]));
    out.push(zbnHeadAt(H, -0.15, 0.92));
    return out;
  }
  out.push(zbnHeadAt(H, -0.1, -0.98));
  for (const q of ZBN_TORSO_BACK) out.push(zbnTorsoAt(S, fr, q[0], q[1]));
  // a barriga sacode (mola do aparelho): só os pontos da frente de baixo
  for (const q of ZBN_TORSO_FRONT) { const k = q[1] > 0.6 && q[0] < 0.7 ? 1 : 0; out.push(zbnTorsoAt(S, fr, q[0] - bl * 0.3 * k, q[1] + bl * k)); }
  out.push(zbnHeadAt(H, -0.92, 0.42));
  return out;
}

function zbnTorso(ctx, S, fr, H, ex, back) {
  const s = S.R.s, pts = zbnTorsoPts(S, fr, H, ex, back), at = (a, b) => zbnTorsoAt(S, fr, a, b);
  const rot = Math.atan2(fr.uy, fr.ux);
  zbnBlob(ctx, pts, ZBN_C.fur, ZBN_INK, 2.4);
  ctx.save(); zbnPath(ctx, pts); ctx.clip();
  if (!back) {
    // a barriga clara saliente e o umbigo
    const bc = at(0.5, 0.66 + ex.belly.a * 0.8);
    ctx.fillStyle = ZBN_C.furHi; ctx.beginPath(); ctx.ellipse(bc[0], bc[1], 0.36 * fr.T, 0.44 * fr.W * fr.fw, rot, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(23,15,18,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    const nv = at(0.36, 0.9 + ex.belly.a);
    ctx.strokeStyle = ZBN_C.furDeep; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(nv[0], nv[1], 1.8 * s, 0, Math.PI); ctx.stroke();
    // a sombra do peito embaixo da papada
    zbnFill(ctx, [at(1.2, 0.2), at(1.2, 1.4), at(0.84, 1.4), at(0.92, 0.5)], 'rgba(38,28,36,0.45)');
  }
  // pelo duro do lombo
  ctx.strokeStyle = ZBN_C.furDeep; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  for (const q of ZBN_FUR_TICKS) {
    const b = back ? q[1] * 0.4 : q[1], p = at(q[0], b), e = at(q[0] - 0.07, b - 0.1), m = at(q[0] - 0.03, b + 0.05);
    poly(ctx, [m, p, e]); ctx.stroke();
  }
  zbnShorts(ctx, S, fr, ex, back, at);
  ctx.restore();
  // a crina rente: a faixa preta das cerdas do cocuruto ao meio do lombo (os tufos soltos saem dela)
  const wl = ex.wilt, mane = mixHex(ZBN_C.mane, '#5a4a44', wl * 0.6);
  const crest = back ? [zbnHeadAt(H, 0.62, 0), at(1.0, 0), at(0.62, 0), at(0.32, 0)]
    : [zbnHeadAt(H, 0.7, -0.86), at(1.04, -0.74), at(0.9, -0.97), at(0.7, -1.0), at(0.48, -0.85), at(0.3, -0.79)];
  const cr = zbnRibbon(crest, 10 * s, 3 * s, 2 * s);
  zbnFill(ctx, cr.outline, mane, ZBN_INK, 1.4);
  zbnThread(ctx, cr.L, 0.32 * (1 - wl), 1, '160,110,90');
  // o fio de luz quente na borda do lombo (e, com a armadura guardada, o fio ocre por cima)
  if (!back) {
    const edge = [at(0.86, -0.92), at(0.62, -0.92), at(0.44, -0.79), at(0.26, -0.73), at(0.08, -0.85), at(-0.12, -0.82), at(-0.24, -0.56)];
    zbnThread(ctx, edge, 0.42, 1.4);
    zbnThread(ctx, [at(-0.1, 0.72), at(0.14, 0.98), at(0.38, 1.01), at(0.6, 0.85)], 0.28, 1.2);
    if (ex.armor > 0.02) {
      zbnThread(ctx, cr.L, 0.85 * ex.armor, 2.4, ZBN_OCHRE_RGB);
      zbnThread(ctx, edge, 0.5 * ex.armor, 1.8, ZBN_OCHRE_RGB);
    }
  }
}

// o calção vinho: o cós de faixa ocre, o remendo no fundilho; de costas, as duas bandas da bunda
function zbnShorts(ctx, S, fr, ex, back, at) {
  const s = S.R.s;
  const top = back ? [at(0.27, -1.6), at(0.27, 1.6)] : [at(0.32, -1.6), at(0.15, 1.6)];
  zbnFill(ctx, [top[0], top[1], at(-0.8, 1.6), at(-0.8, -1.6)], ZBN_C.short);
  if (back) {
    // as duas bandas, o rego e o remendo na banda esquerda
    for (const sd of [-1, 1]) {
      const c = at(-0.06, 0.46 * sd), rot = Math.atan2(fr.uy, fr.ux);
      ctx.fillStyle = ZBN_C.short; ctx.beginPath(); ctx.ellipse(c[0], c[1], 0.32 * fr.T, 0.46 * fr.W * fr.fw, rot, 0, TAU); ctx.fill();
      ctx.strokeStyle = ZBN_C.shortDeep; ctx.lineWidth = 1.8; ctx.stroke();
      zbnThread(ctx, [at(0.12, 0.5 * sd), at(0.04, 0.78 * sd)], 0.45, 1.4, '210,110,130');
    }
    ctx.strokeStyle = ZBN_C.shortDeep; ctx.lineWidth = 2; poly(ctx, [at(0.18, 0), at(-0.05, 0.02), at(-0.36, 0)]); ctx.stroke();
    zbnPatch(ctx, [at(0.06, -0.62), at(0.08, -0.28), at(-0.16, -0.24), at(-0.18, -0.6)], s);
  } else {
    // a dobra da virilha e a luz no alto da bunda
    ctx.strokeStyle = ZBN_C.shortDeep; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    poly(ctx, [at(-0.02, 0.55), at(-0.2, 0.3), at(-0.3, 0.05)]); ctx.stroke();
    zbnThread(ctx, [at(0.22, -0.78), at(0.06, -0.88), at(-0.12, -0.84)], 0.5, 1.6, '214,104,126');
    zbnPatch(ctx, [at(0.14, -0.86), at(0.15, -0.48), at(-0.12, -0.44), at(-0.17, -0.82)], s);
  }
  // o cós: a faixa ocre amarrada
  const band = back ? [at(0.28, -1.4), at(0.28, 0), at(0.28, 1.4)] : [at(0.34, -1.4), at(0.24, 0), at(0.15, 1.4)];
  const rb = zbnRibbon(band, 0.14 * fr.T, 0.14 * fr.T);
  zbnFill(ctx, rb.outline, ZBN_C.ochre, ZBN_INK, 1.6);
  ctx.strokeStyle = ZBN_C.ochreDeep; ctx.lineWidth = 1.2;
  for (const u of [0.2, 0.42, 0.66]) {
    const i = Math.floor(u * 2), k = u * 2 - i, a = zbnMix(rb.L[i], rb.L[i + 1], k), b = zbnMix(rb.R[i], rb.R[i + 1], k + 0.06);
    poly(ctx, [a, b]); ctx.stroke();
  }
  zbnThread(ctx, rb.L, 0.55, 1.1, '255,226,170');
}
// o remendo ocre com os pontos de costura
function zbnPatch(ctx, q, s) {
  zbnFill(ctx, q, ZBN_C.ochre, ZBN_C.ochreDeep, 1.3);
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.1;
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4];
    for (const u of [0.25, 0.55, 0.85]) {
      const p = zbnMix(a, b, u), n = zbnNormal(a, b, 2.2 * s);
      poly(ctx, [zbnAdd(p, n), zbnAdd(p, n, -1)]); ctx.stroke();
    }
  }
}

// ---------- as pernas: presunto peludo, a perna do calção, barro na canela e o casco fendido ----------
// [u ao longo da canela, v através (−1..1), raio, giro]
const ZBN_MUD = [[0.48, 0.3, 5, 0.4], [0.66, -0.45, 4.2, 1.7], [0.84, 0.18, 6.2, 2.6], [0.95, -0.55, 3.4, 0.9], [0.32, -0.6, 2.4, 2]];
function zbnLeg(ctx, S, knee, foot, back, set) {
  const s = S.R.s, hip = S.hip, f = Math.sign(S.face) || 1;
  const fur = back ? ZBN_C.furDeep : ZBN_C.fur;
  // o joelho por baixo (cobre a dobra entre coxa e canela)
  ctx.fillStyle = fur; circle(ctx, knee[0], knee[1], 11.8 * s); ctx.fill(); ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 2; ctx.stroke();
  const th = zbnRibbon([hip, zbnMix(hip, knee, 0.5), knee], 31 * s, 23 * s, 4 * s);
  zbnFill(ctx, th.outline, fur, ZBN_INK, 2);
  const ank = zbnMix(knee, foot, 0.82);
  const sh = zbnRibbon([knee, zbnMix(knee, ank, 0.45), ank], 23.5 * s, 20.5 * s, 3 * s);
  zbnFill(ctx, sh.outline, fur, ZBN_INK, 2);
  // a franja do joelho (o pelo da coxa caindo por cima da canela)
  const kd = zbnNormal(hip, knee, 11.5 * s), kn = zbnNormal(kd, [0, 0], 1), dn = [knee[0] - hip[0], knee[1] - hip[1]], dl = Math.hypot(dn[0], dn[1]) || 1;
  const dv = [dn[0] / dl, dn[1] / dl], fr = [];
  for (let i = 0; i <= 5; i++) {
    const u = i / 5, base = zbnAdd(knee, kd, 1 - 2 * u);
    fr.push(zbnAdd(base, dv, (i % 2 ? 5 : -1) * s));
  }
  void kn;
  zbnFill(ctx, [zbnAdd(knee, kd), zbnAdd(zbnAdd(knee, kd), dv, -6 * s), zbnAdd(zbnAdd(knee, kd, -1), dv, -6 * s), zbnAdd(knee, kd, -1)].concat(fr.slice().reverse()), fur, null);
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.4; poly(ctx, fr); ctx.stroke();
  if (!back) zbnThread(ctx, th.L.slice(1), 0.35, 1.2);
  zbnMud(ctx, knee, foot, s, set, back);
  zbnHoof(ctx, knee, foot, s, f, back);
  // a perna do calção com a listra ocre do lado
  const cu = zbnRibbon([zbnMix(hip, knee, -0.12), zbnMix(hip, knee, 0.22), zbnMix(hip, knee, 0.54)], 35 * s, 31.5 * s, 2 * s);
  zbnFill(ctx, cu.outline, back ? ZBN_C.shortDeep : ZBN_C.short, ZBN_INK, 2);
  ctx.strokeStyle = back ? '#47131f' : ZBN_C.shortDeep; ctx.lineWidth = 2.2;
  poly(ctx, [zbnMix(cu.L[1], cu.L[2], 0.78), zbnMix(cu.R[1], cu.R[2], 0.78)]); ctx.stroke();
  const mid = [zbnMix(cu.L[0], cu.R[0], 0.42), zbnMix(cu.L[1], cu.R[1], 0.42), zbnMix(cu.L[2], cu.R[2], 0.42)];
  ctx.strokeStyle = back ? ZBN_C.ochreDeep : ZBN_C.ochre; ctx.lineWidth = 3.2 * s; ctx.lineCap = 'butt'; poly(ctx, mid); ctx.stroke(); ctx.lineCap = 'round';
  if (!back) zbnThread(ctx, [cu.L[0], cu.L[1], cu.L[2]], 0.4, 1.2, '214,104,126');
}
// manchas de barro seco na canela (forma irregular fixa, sem sorteio)
function zbnMud(ctx, knee, foot, s, set, back) {
  const dx = foot[0] - knee[0], dy = foot[1] - knee[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  ctx.save(); ctx.globalAlpha *= back ? 0.75 : 0.95;
  for (let m = 0; m < ZBN_MUD.length; m++) {
    const q = ZBN_MUD[(m + set * 2) % ZBN_MUD.length], u = q[0], v = q[1] * 9 * s, r = q[2] * s, g = q[3] + set;
    const c = [knee[0] + ux * u * L + nx * v, knee[1] + uy * u * L + ny * v], pts = [];
    for (let k = 0; k < 7; k++) { const a = g + k * TAU / 7, rr = r * (0.62 + 0.38 * Math.abs(Math.sin(k * 2.3 + g))); pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 1.25]); }
    zbnBlob(ctx, pts, ZBN_C.mud, null);
    if (r > 4 * s) { ctx.strokeStyle = 'rgba(23,15,18,0.4)'; ctx.lineWidth = 0.9; poly(ctx, [zbnAdd(c, [nx, ny], -r * 0.5), c, zbnAdd(c, [ux, uy], r * 0.5)]); ctx.stroke(); }
  }
  ctx.restore();
}
function zbnHoof(ctx, knee, foot, s, f, back) {
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1) + 1); ctx.rotate(up); ctx.scale(f * s, s);
  // o casco fendido escuro, com a unha de trás
  ctx.fillStyle = back ? '#1c141b' : ZBN_C.shade; circle(ctx, -12, -11, 3.4); ctx.fill(); ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.4; ctx.stroke();
  zbnBlob(ctx, [[-11, -15], [-13, -4], [-11, 4], [19, 4], [21, -1], [17, -9], [7, -14]], back ? '#1c141b' : ZBN_C.shade, ZBN_INK, 1.8);
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.5; poly(ctx, [[8, -12], [10, -4], [12, 4]]); ctx.stroke();
  ctx.strokeStyle = `rgba(${ZBN_THREAD_RGB},${back ? 0.18 : 0.4})`; ctx.lineWidth = 1.1; poly(ctx, [[1, -12.5], [12, -9], [17, -4]]); ctx.stroke();
  // a franja do pelo caindo sobre o casco
  zbnFill(ctx, [[-12.5, -12], [-9, -19], [-5.5, -13], [-1.5, -20], [2, -13], [6, -19], [9.5, -11.5], [5, -10], [-9, -10]], back ? ZBN_C.furDeep : ZBN_C.fur, null);
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.2; poly(ctx, [[-12.5, -12], [-9, -19], [-5.5, -13], [-1.5, -20], [2, -13], [6, -19], [9.5, -11.5]]); ctx.stroke();
  ctx.restore();
}

// ---------- os braços: pelo grosso e a mão enfaixada com os cascos dos dedos ----------
function zbnArm(ctx, sh, e, h, fist, s, back) {
  const fur = back ? ZBN_C.furDeep : ZBN_C.fur, wrap = back ? ZBN_C.wrapDeep : ZBN_C.wrap;
  // o ombro (deltoide de javali) e o cotovelo por baixo
  ctx.fillStyle = fur; ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 2;
  circle(ctx, sh[0], sh[1], 14.5 * s); ctx.fill(); ctx.stroke();
  circle(ctx, e[0], e[1], 11 * s); ctx.fill(); ctx.stroke();
  const up = zbnRibbon([sh, zbnMix(sh, e, 0.5), e], 27 * s, 22 * s, 3 * s);
  zbnFill(ctx, up.outline, fur, ZBN_INK, 2);
  const fo = zbnRibbon([e, zbnMix(e, h, 0.5), h], 22 * s, 20 * s, 2.5 * s);
  zbnFill(ctx, fo.outline, fur, ZBN_INK, 2);
  // pelos do antebraço e a luz por cima do braço
  ctx.strokeStyle = back ? ZBN_INK : ZBN_C.furDeep; ctx.lineWidth = 1.3;
  for (const u of [0.25, 0.5]) {
    const p = zbnMix(fo.L[0], fo.L[1], u * 2 > 1 ? 1 : u * 2), q = zbnMix(fo.L[1], fo.L[2], u);
    poly(ctx, [p, zbnMix(p, q, 0.5), zbnAdd(zbnMix(p, q, 0.5), zbnNormal(e, h, -3.5 * s))]); ctx.stroke();
  }
  if (!back) { zbnThread(ctx, up.L, 0.38, 1.2); zbnThread(ctx, fo.L.slice(0, 2), 0.3, 1.1); }
  // a mão enfaixada até o pulso
  const w0 = zbnMix(e, h, 0.66), fx = zbnFist(e, h, fist);
  const hand = zbnRibbon([w0, h, fx], 21 * s, 24 * s, 1.5 * s);
  zbnFill(ctx, hand.outline, wrap, ZBN_INK, 2);
  ctx.fillStyle = wrap; circle(ctx, fx[0], fx[1], 12.2 * s); ctx.fill(); ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 2; ctx.stroke();
  // as voltas da faixa
  ctx.strokeStyle = back ? '#a48e70' : ZBN_C.wrapDeep; ctx.lineWidth = 1.3;
  for (const u of [0.3, 0.62, 0.92]) {
    const i = u < 0.5 ? 0 : 1, k = (u - i * 0.5) * 2;
    poly(ctx, [zbnMix(hand.L[i], hand.L[i + 1], Math.min(1, k + 0.12)), zbnMix(hand.R[i], hand.R[i + 1], k)]); ctx.stroke();
  }
  // os dois cascos dos dedos aparecendo na frente do punho
  const dx = fx[0] - h[0], dy = fx[1] - h[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const rot = Math.atan2(uy, ux);
  for (const k of [-1, 1]) {
    const c = [fx[0] + ux * 8.5 * s - uy * k * 4.6 * s, fx[1] + uy * 8.5 * s + ux * k * 4.6 * s];
    ctx.fillStyle = back ? '#1c141b' : ZBN_C.shade; ctx.beginPath(); ctx.ellipse(c[0], c[1], 5 * s, 3.6 * s, rot, 0, TAU); ctx.fill();
    ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.3; ctx.stroke();
  }
  if (!back) zbnThread(ctx, [zbnAdd(fx, [ux, uy], 4 * s), zbnAdd(zbnAdd(fx, [ux, uy], 9 * s), [-uy, ux], -4 * s)], 0.45, 1);
}
// a ponta solta da faixa (corda do aparelho)
function zbnTailStrip(ctx, R, w0, w1, fill, edge) {
  if (!R || !R.ready) return;
  const rb = zbnRibbon(R.pts, w0, w1);
  zbnFill(ctx, rb.outline, fill, edge, 1.2);
}

// ---------- a cabeça ----------
// [a, b] em raios da cabeça: a para cima, b para o focinho
const ZBN_HEAD_SHAPE = [[0.22, -1.12], [0.82, -0.86], [1.12, -0.3], [1.06, 0.3], [0.86, 0.74], [0.68, 1.08], [0.56, 1.4], [0.42, 1.6],
  [-0.4, 1.64], [-0.66, 1.4], [-0.92, 0.96], [-1.14, 0.32], [-1.06, -0.5], [-0.62, -1.04]];
const ZBN_HEAD_REAR = [[0.2, -1.08], [0.78, -0.82], [1.06, 0], [0.78, 0.82], [0.2, 1.08], [-0.55, 0.98], [-1.05, 0.45], [-1.1, -0.45], [-0.55, -0.98]];
const ZBN_CHEEK = [[-0.86, -0.14], [-1.42, -0.3], [-1.02, -0.5], [-1.36, -0.8], [-0.86, -0.8], [-1.0, -1.16], [-0.56, -0.98]];

function zbnHead(ctx, S, fr, H, ex, back) {
  const hp = pts => pts.map(q => zbnHeadAt(H, q[0], q[1])), hr = H.hr;
  if (back) { zbnHeadRear(ctx, H, ex, hp); return; }
  // a orelha de trás (dobrada) e as costeletas ficam atrás da cabeça
  zbnEar(ctx, H, zbnHeadAt(H, 1.0, 0.16), 0.1 + ex.ears[1].a, 0.64, 0.46, 0.42, 0.5, -H.nx, -H.ny, ZBN_C.furDeep, ZBN_C.snoutDeep);
  zbnFill(ctx, hp(ZBN_CHEEK), ZBN_C.furDeep, ZBN_INK, 1.6);
  // a base redonda (cobre a cabeça do palito em qualquer giro) e a cunha
  ctx.fillStyle = ZBN_C.fur; circle(ctx, H.c[0], H.c[1], hr * 1.02); ctx.fill(); ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 2; ctx.stroke();
  const head = hp(ZBN_HEAD_SHAPE);
  zbnBlob(ctx, head, ZBN_C.fur, ZBN_INK, 2.4);
  ctx.save(); zbnPath(ctx, head); ctx.clip();
  // o focinho rosado vai clareando para a ponta; a queixada mais escura
  const g0 = zbnHeadAt(H, 0, 0.8), g1 = zbnHeadAt(H, 0, 1.46);
  const gr = ctx.createLinearGradient(g0[0], g0[1], g1[0], g1[1]);
  gr.addColorStop(0, ZBN_C.fur); gr.addColorStop(1, ZBN_C.snout);
  zbnFill(ctx, hp([[1.6, 0.95], [1.6, 2.4], [-1.6, 2.4], [-1.6, 0.95]]), null); ctx.fillStyle = gr; ctx.fill();
  zbnFill(ctx, hp([[-0.6, -1.4], [-0.66, 0.6], [-0.56, 1.3], [-0.5, 2.4], [-1.6, 2.4], [-1.6, -1.4]]), 'rgba(38,28,36,0.42)');
  // rugas do focinho
  ctx.strokeStyle = ZBN_C.snoutDeep; ctx.lineWidth = 1.2;
  for (const b of [1.0, 1.18]) { poly(ctx, hp([[0.62 - (b - 1.0) * 0.6, b - 0.05], [0.46 - (b - 1.0) * 0.6, b + 0.04]])); ctx.stroke(); }
  ctx.restore();
  // o disco do focinho e as narinas (meio virado para quem olha)
  const rot = Math.atan2(H.ny, H.nx), dc = zbnHeadAt(H, 0.01, 1.64);
  // o disco é largo e chato, de frente para o rival: a marca do javali (nunca a cunha comprida de um cavalo)
  ctx.fillStyle = ZBN_C.snout; ctx.beginPath(); ctx.ellipse(dc[0], dc[1], (0.2 + 0.14 * H.fa) * hr, 0.6 * hr, rot, 0, TAU); ctx.fill();
  ctx.strokeStyle = ZBN_C.snoutDeep; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1; ctx.stroke();
  const sn = 1 + ex.sniff * 0.35 * (0.5 + 0.5 * Math.sin(ex.t * 0.9));
  ctx.fillStyle = ZBN_C.nostril;
  for (const a of [0.22, -0.22]) { const p = zbnHeadAt(H, a, 1.7); ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.07 * hr * sn, 0.14 * hr * sn, rot, 0, TAU); ctx.fill(); }
  zbnThread(ctx, [zbnHeadAt(H, 0.46, 1.6), zbnHeadAt(H, 0.2, 1.76)], 0.5, 1.1, '255,220,205');
  // a boca (abre no grunhido)
  zbnMouth(ctx, H, ex.grunt);
  // as presas: a de lá (mais escura) e a de cá
  zbnTusk(ctx, H, true); zbnTusk(ctx, H, false);
  zbnEye(ctx, H, ex);
  zbnEar(ctx, H, zbnHeadAt(H, 0.86, -0.36), 0.5 + ex.ears[0].a, 0.8, 0.56, 0.3, 0.62, -H.nx, -H.ny, ZBN_C.fur, ZBN_C.snoutDeep);
  zbnThread(ctx, hp([[0.58, -0.82], [0.94, -0.32], [0.94, 0.2], [0.72, 0.68], [0.47, 1.12], [0.3, 1.58]]), 0.42, 1.3);
}
function zbnHeadRear(ctx, H, ex, hp) {
  const hr = H.hr;
  // as duas orelhas abertas, as costeletas dos dois lados, a nuca com a crina
  for (const sd of [-1, 1]) {
    const E = ex.ears[sd < 0 ? 1 : 0];
    zbnEar(ctx, H, zbnHeadAt(H, 0.8, 0.5 * sd), 0.38 + E.a * 0.6, 0.5, 0.4, sd < 0 ? 1.1 : 0.2, 0.44, H.nx * sd, H.ny * sd, sd < 0 ? ZBN_C.furDeep : ZBN_C.fur, null);
    zbnFill(ctx, hp(ZBN_CHEEK.map(q => [q[0], -q[1] * 0.9 * sd])), ZBN_C.furDeep, ZBN_INK, 1.6);
  }
  ctx.fillStyle = ZBN_C.fur; circle(ctx, H.c[0], H.c[1], hr * 1.02); ctx.fill(); ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 2; ctx.stroke();
  zbnBlob(ctx, hp(ZBN_HEAD_REAR), ZBN_C.fur, ZBN_INK, 2.4);
  ctx.strokeStyle = ZBN_C.furDeep; ctx.lineWidth = 1.4;
  for (const b of [-0.5, 0, 0.5]) { poly(ctx, hp([[-0.2, b], [-0.55, b * 1.1]])); ctx.stroke(); }
  zbnThread(ctx, hp([[0.5, -0.85], [0.94, -0.3], [0.94, 0.3], [0.5, 0.85]]), 0.4, 1.3);
}
// a orelha: dois trechos (a dobra no meio). th = ângulo da base (0 = para cima, + para o lado `side`), fold = a dobra
function zbnEar(ctx, H, base, th, L1, L2, fold, w, sx, sy, fill, inner) {
  const hr = H.hr, dir = a => [H.ux * Math.cos(a) + sx * Math.sin(a), H.uy * Math.cos(a) + sy * Math.sin(a)];
  const d1 = dir(th), d2 = dir(th + fold), j = zbnAdd(base, d1, L1 * hr), tip = zbnAdd(j, d2, L2 * hr);
  const p0 = [-d1[1] * w * hr / 2, d1[0] * w * hr / 2], dm = [d1[0] + d2[0], d1[1] + d2[1]], ml = Math.hypot(dm[0], dm[1]) || 1;
  const p1 = [-dm[1] / ml * w * hr * 0.4, dm[0] / ml * w * hr * 0.4];
  zbnBlob(ctx, [zbnAdd(base, p0), zbnAdd(j, p1), tip, zbnAdd(j, p1, -1), zbnAdd(base, p0, -1)], fill, ZBN_INK, 1.8);
  if (inner) zbnBlob(ctx, [zbnAdd(zbnAdd(base, p0, 0.4), d1, 2), zbnAdd(j, p1, 0.4), zbnMix(j, tip, 0.7), zbnAdd(j, p1, -0.3), zbnAdd(zbnAdd(base, p0, -0.3), d1, 2)], mixHex(inner, ZBN_C.fur, 0.35), null);
  if (fold > 0.8) { ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.3; poly(ctx, [zbnAdd(j, p1, 0.9), zbnAdd(j, p1, -0.9)]); ctx.stroke(); }
}
function zbnMouth(ctx, H, g) {
  const P = (a, b) => zbnHeadAt(H, a, b);
  if (g > 0.08) {
    const o = g * 0.42;
    zbnFill(ctx, [P(-0.5, 1.5), P(-0.66, 0.68), P(-0.66 - o * 0.6, 0.86), P(-0.56 - o, 1.32)], ZBN_C.nostril, ZBN_INK, 1.4);
    ctx.fillStyle = ZBN_C.snoutDeep; const tg = P(-0.6 - o * 0.6, 1.08); circle(ctx, tg[0], tg[1], 0.1 * H.hr * g); ctx.fill();
  }
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  const a = P(-0.52, 1.5), m = P(-0.72, 1.04), b = P(-0.64, 0.62);
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
}
function zbnTusk(ctx, H, far) {
  // as presas GRANDES da ficha: saem da queixada, passam à frente do focinho e sobem em gancho até a altura do olho
  const k = far ? 0.86 : 1, o = far ? [0.08, 0.14] : [0, 0], base = [-0.6, 0.86];
  const pts = [[-0.6, 0.86], [-0.42, 1.2], [-0.04, 1.36], [0.36, 1.28], [0.62, 1.02]].map(q => zbnHeadAt(H, base[0] + (q[0] - base[0]) * k + o[0], base[1] + (q[1] - base[1]) * k + o[1]));
  const rb = zbnRibbon(pts, 0.46 * H.hr * k, 0.07 * H.hr, 0.05 * H.hr);
  zbnFill(ctx, rb.outline, far ? ZBN_C.tuskDeep : ZBN_C.tusk, ZBN_INK, 1.7);
  if (!far) {
    zbnThread(ctx, rb.L.slice(0, 4), 0.8, 1.2, '255,250,236');
    // os anéis de marfim perto da raiz
    ctx.strokeStyle = ZBN_C.tuskDeep; ctx.lineWidth = 1.1;
    poly(ctx, [rb.L[1], rb.R[1]]); ctx.stroke();
  }
}
function zbnEye(ctx, H, ex) {
  const hr = H.hr, rot = Math.atan2(H.ny, H.nx), e = zbnHeadAt(H, 0.36, 0.54);
  const blink = ex.t % 223 < 5, closed = blink || ex.sniff > 0.4 || ex.ouch > 0.55;
  if (ex.dizzy > 0.35) {
    // olho girando: espiral dentro do branco
    ctx.fillStyle = ZBN_C.eye; ctx.beginPath(); ctx.ellipse(e[0], e[1], 0.2 * hr * H.fa, 0.17 * hr, rot, 0, TAU); ctx.fill();
    ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) { const a = -ex.t * 0.32 + i * 0.55, r = 0.012 * hr + i * 0.0068 * hr, p = [e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r]; if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
  } else if (closed) {
    ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.8;
    const a = zbnHeadAt(H, 0.36, 0.38), m = zbnHeadAt(H, ex.ouch > 0.55 ? 0.3 : 0.44, 0.54), b = zbnHeadAt(H, 0.36, 0.7);
    poly(ctx, [a, m, b]); ctx.stroke();
  } else {
    ctx.fillStyle = ZBN_C.eye; ctx.beginPath(); ctx.ellipse(e[0], e[1], 0.16 * hr * H.fa, 0.105 * hr, rot, 0, TAU); ctx.fill();
    ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.4; ctx.stroke();
    const p = zbnHeadAt(H, 0.34, 0.6);
    ctx.fillStyle = ZBN_INK; circle(ctx, p[0], p[1], 0.07 * hr); ctx.fill();
    ctx.fillStyle = '#fff6e6'; const gl = zbnHeadAt(H, 0.38, 0.62); circle(ctx, gl[0], gl[1], 0.022 * hr); ctx.fill();
  }
  // a sobrancelha pesada, franzida para o focinho (sobe um pouco no susto e no tonto)
  const lift = (ex.ouch + ex.dizzy) * 0.12;
  const br = zbnRibbon([zbnHeadAt(H, 0.62 + lift, 0.2), zbnHeadAt(H, 0.58 + lift * 0.5, 0.52), zbnHeadAt(H, 0.46 + lift, 0.84)], 0.22 * hr, 0.1 * hr);
  zbnFill(ctx, br.outline, ZBN_C.furDeep, ZBN_INK, 1.4);
}

// ---------- a crina: os tufos das cordas ----------
function zbnMane(ctx, S, ex) {
  const s = S.R.s, wl = ex.wilt, arm = ex.armor, fm = ex.firme;
  const col = mixHex(ZBN_C.mane, '#5a4a44', wl * 0.6), hi = mixHex(ZBN_C.maneHi, '#7a6a60', wl * 0.5);
  for (let i = 0; i < ex.mane.length; i++) {
    const R = ex.mane[i], P = R.pts, wb = ZBN_TUFTS[i][4] * s;
    const sd = zbnNormal(P[0], P[1], wb / 2), s1 = zbnNormal(P[1], P[2], wb * 0.2);
    // o tufo principal e o espinho menor de lado (cerda dura, serrilhada)
    zbnFill(ctx, [zbnAdd(P[0], sd), zbnAdd(P[1], s1), P[2], zbnAdd(P[1], s1, -1), zbnAdd(P[0], sd, -1)], col, ZBN_INK, 1.5);
    const t2 = zbnAdd(zbnMix(P[1], P[2], 0.35), sd, 0.9);
    zbnFill(ctx, [zbnAdd(P[0], sd, 0.95), t2, zbnAdd(zbnMix(P[0], P[1], 0.6), sd, 0.1)], col, ZBN_INK, 1.2);
    zbnThread(ctx, [zbnAdd(P[0], sd, 0.3), zbnAdd(P[1], s1, 0.3), P[2]], 0.55 * (1 - wl * 0.6), 1, hi === ZBN_C.maneHi ? '107,68,54' : '122,106,96');
    // a ponta ocre: a armadura de um impacto guardada (e o estalo do FIRME)
    if (arm > 0.02 || fm > 0.02) {
      zbnThread(ctx, [zbnMix(P[1], P[2], 0.2), P[2]], Math.min(1, 0.9 * arm + fm), 2.2, ZBN_OCHRE_RGB);
      zbnGlow(ctx, P[2], (6 + 8 * fm) * s, 0.55 * arm + fm);
    }
  }
}

// ---------- o rabo enrolado ----------
const ZBN_TAIL_X = [0, 5, 9, 11, 10, 7, 6], ZBN_TAIL_Y = [0, 1, 4, 8, 11.5, 11.5, 8.5];
function zbnTailPts(S, fr, ex, back) {
  const s = S.R.s, F = ex.F, happy = F && F.anim === 'victory' ? 1 : 0;
  const base = back ? zbnTorsoAt(S, fr, 0.06, 0) : zbnTorsoAt(S, fr, 0.04, -0.88);
  const o = back ? [fr.nx, fr.ny] : [-fr.nx, -fr.ny], v = [fr.ux, fr.uy];
  const wag = Math.sin(ex.t * (0.2 + happy * 0.35)) * (0.18 + happy * 0.4) + (zbnViewSF(F) ? -0.5 : 0) - ex.dizzy * 0.6;
  const c = Math.cos(wag), sn = Math.sin(wag);
  return ZBN_TAIL_X.map((x, i) => {
    const X = (x * c - ZBN_TAIL_Y[i] * sn) * s, Y = (x * sn + ZBN_TAIL_Y[i] * c) * s;
    return [base[0] + o[0] * X + v[0] * Y, base[1] + o[1] * X + v[1] * Y];
  });
}
function zbnTail(ctx, S, fr, ex, back) {
  const s = S.R.s, pts = zbnTailPts(S, fr, ex, back);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 8 * s; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = ZBN_C.fur; ctx.lineWidth = 4.6 * s; poly(ctx, pts); ctx.stroke();
  zbnThread(ctx, pts.slice(1, 4), 0.4, 1.2);
  // o tufo na ponta
  const e = pts[pts.length - 1], d = zbnNormal(pts[pts.length - 2], e, 1);
  const tuft = [];
  for (let k = -2; k <= 2; k++) { const a = Math.atan2(d[1], d[0]) + k * 0.45; tuft.push([e[0] + Math.cos(a) * (k % 2 ? 4 : 7) * s, e[1] + Math.sin(a) * (k % 2 ? 4 : 7) * s]); }
  zbnFill(ctx, [e].concat(tuft), ZBN_C.mane, ZBN_INK, 1.2);
}

// ---------- tonto: as estrelinhas em órbita (metade atrás da cabeça, metade na frente) ----------
function zbnStars(ctx, S, H, ex, front) {
  const d = ex.dizzy;
  if (d < 0.05) return;
  const c = zbnHeadAt(H, 1.3, 0.1), rx = H.hr * 1.3, ry = H.hr * 0.34;
  for (let k = 0; k < 3; k++) {
    const ph = ex.t * 0.13 + k * TAU / 3, z = Math.sin(ph);
    if ((z >= 0) !== front) continue;
    zbnStar(ctx, [c[0] + Math.cos(ph) * rx, c[1] + z * ry], (4.2 + 1.5 * z) * S.R.s, ph * 0.8, d * (0.7 + 0.3 * z));
  }
}
function zbnStar(ctx, p, r, rot, a) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const ang = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; pts.push([p[0] + Math.cos(ang) * rr, p[1] + Math.sin(ang) * rr]); }
  ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1);
  zbnFill(ctx, pts, ZBN_C.ochre, ZBN_INK, 1.3);
  ctx.fillStyle = ZBN_C.tusk; circle(ctx, p[0], p[1], r * 0.28); ctx.fill();
  ctx.restore();
}

// ---------- o contorno de silhueta (tinta e, por fora, o fio de luz quente) ----------
function zbnHaloPass(ctx, S, view, fr, H, back, w, style) {
  const ex = view.extra, s = S.R.s;
  ctx.strokeStyle = style; ctx.fillStyle = style; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, width) => { ctx.lineWidth = width + w; poly(ctx, pts); ctx.stroke(); };
  for (const [k, f] of [[S.kB, S.fB], [S.kF, S.fF]]) {
    bone([S.hip, k], 31 * s); bone([k, zbnMix(k, f, 0.8)], 23 * s);
    const g = [f[0], Math.min(f[1], -1) - 6 * s];
    bone([[g[0] - 6 * s * fr.f, g[1]], [g[0] + 14 * s * fr.f, g[1]]], 15 * s);
  }
  ctx.lineWidth = w; zbnPath(ctx, zbnTorsoPts(S, fr, H, ex, back)); ctx.fill(); ctx.stroke();
  for (const [e, h, fi] of [[S.eB, S.hB, S.fistB], [S.eF, S.hF, S.fistF]]) {
    bone([S.sh, e], 27 * s); bone([e, h], 22 * s);
    const fx = zbnFist(e, h, fi); ctx.lineWidth = w; circle(ctx, fx[0], fx[1], 12.5 * s); ctx.fill(); ctx.stroke();
  }
  ctx.lineWidth = w; zbnPath(ctx, (back ? ZBN_HEAD_REAR : ZBN_HEAD_SHAPE).map(q => zbnHeadAt(H, q[0], q[1]))); ctx.fill(); ctx.stroke();
  for (let i = 0; i < ex.mane.length; i++) bone(ex.mane[i].pts, ZBN_TUFTS[i][4] * s * 0.55);
  bone(zbnTailPts(S, fr, ex, back), 8 * s);
}
function zbnHalo(ctx, S, view, fr, H, back) {
  ctx.save();
  zbnHaloPass(ctx, S, view, fr, H, back, ZBN_HALO_LIGHT, 'rgba(255,222,184,0.42)');
  zbnHaloPass(ctx, S, view, fr, H, back, ZBN_HALO_INK, ZBN_INK);
  ctx.restore();
}

// ---------- a Disparada: riscos de vento atrás do lombo e o sinal oco da armadura gasta ----------
function zbnRunLines(ctx, S, fr, ex) {
  const F = ex.F;
  if (!zbnViewSF(F) || !F.zbnAct) return;
  const s = S.R.s, k = 0.35 + 0.65 * ex.prog, rgb = ex.armor > 0.2 ? ZBN_OCHRE_RGB : '255,240,220';
  for (let i = 0; i < 3; i++) {
    const p = zbnTorsoAt(S, fr, 0.25 + i * 0.3, -1.15), L = (22 + 18 * k + i * 6 - ((ex.t * 3 + i * 7) % 12)) * s;
    zbnThread(ctx, [p, [p[0] - fr.f * L, p[1]]], (0.25 + 0.35 * k) * (1 - ex.wilt * 0.7), 2.2 - i * 0.4, rgb);
  }
}
function zbnHollow(ctx, S, fr, ex) {
  if (ex.hollow < 0.02) return;
  const s = S.R.s, p = zbnTorsoAt(S, fr, 0.86, -1.3), r = (7 + 16 * (1 - ex.hollow)) * s;
  ctx.save(); ctx.globalAlpha *= ex.hollow;
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 4.2; circle(ctx, p[0], p[1], r); ctx.stroke();
  ctx.strokeStyle = ZBN_C.ochre; ctx.lineWidth = 2.2; circle(ctx, p[0], p[1], r); ctx.stroke();
  // a rachadura do sinal (a armadura se partiu)
  ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 2;
  poly(ctx, [[p[0] - r * 0.2, p[1] - r * 1.1], [p[0] + r * 0.15, p[1] - r * 0.4], [p[0] - r * 0.1, p[1] + r * 0.2]]); ctx.stroke();
  ctx.restore();
}

Object.assign(ZBN_DEF.look, {
  // atrás do corpo: o contorno de silhueta, as estrelinhas de trás, o rabo, os riscos da corrida e os tufos da crina
  drawBack(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.F || vis < 0.01) return;
    const fr = zbnFrame(S), H = zbnHeadFrame(S, fr), back = zbnIsBack(S);
    ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    zbnHalo(ctx, S, view, fr, H, back);
    zbnStars(ctx, S, H, ex, false);
    zbnRunLines(ctx, S, fr, ex);
    if (!back) zbnTail(ctx, S, fr, ex, false);
    zbnMane(ctx, S, ex);
    ctx.restore();
  },
  // o corpo: a ponta da faixa e o braço de trás, as duas pernas, o tronco com o calção e a cabeça
  drawBody(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.F || vis < 0.01) return;
    const s = S.R.s, fr = zbnFrame(S), H = zbnHeadFrame(S, fr), back = zbnIsBack(S);
    ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    zbnTailStrip(ctx, ex.tails[1], 5.5 * s, 2.5 * s, ZBN_C.wrapDeep, ZBN_INK);
    zbnArm(ctx, S.sh, S.eB, S.hB, S.fistB, s, true);
    zbnLeg(ctx, S, S.kB, S.fB, true, 1);
    zbnLeg(ctx, S, S.kF, S.fF, false, 0);
    zbnTorso(ctx, S, fr, H, ex, back);
    if (back) zbnTail(ctx, S, fr, ex, true);
    zbnHead(ctx, S, fr, H, ex, back);
    ctx.restore();
  },
  // na frente: o nó do cós com as duas pontas, a ponta da faixa e o braço da frente, as estrelinhas da frente e o sinal oco
  drawFront(ctx, S, view) {
    const ex = view.extra, vis = S.P[PX.vis];
    if (!ex || !ex.F || vis < 0.01) return;
    const s = S.R.s, fr = zbnFrame(S), H = zbnHeadFrame(S, fr), back = zbnIsBack(S);
    ctx.save(); ctx.globalAlpha *= vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (!back) {
      zbnTailStrip(ctx, ex.tails[3], 6.5 * s, 3.5 * s, ZBN_C.ochreDeep, ZBN_INK);
      zbnTailStrip(ctx, ex.tails[2], 7 * s, 3.8 * s, ZBN_C.ochre, ZBN_INK);
      const k = zbnTorsoAt(S, fr, 0.22, 1.0);
      ctx.fillStyle = ZBN_C.ochre; circle(ctx, k[0], k[1], 5 * s); ctx.fill(); ctx.strokeStyle = ZBN_INK; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.strokeStyle = ZBN_C.ochreDeep; ctx.lineWidth = 1.1; poly(ctx, [[k[0] - 2.5 * s, k[1] - 2 * s], [k[0] + 2 * s, k[1] + 2.5 * s]]); ctx.stroke();
    }
    zbnTailStrip(ctx, ex.tails[0], 6 * s, 2.8 * s, ZBN_C.wrap, ZBN_INK);
    zbnArm(ctx, S.sh, S.eF, S.hF, S.fistF, s, false);
    zbnStars(ctx, S, H, ex, true);
    zbnHollow(ctx, S, fr, ex);
    ctx.restore();
  },
});
