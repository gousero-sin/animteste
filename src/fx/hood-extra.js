// Chapeuzinho Verde (versão final): os ESPÍRITOS ESQUECIDOS do supremo (guia §5, arte 5), que fazem guarda em volta dela
// de f114 a f214. Cada um tem silhueta própria e reconhecível, desenhada em coordenadas locais (x para a frente, y para
// cima negativo), suavizada, com corpo espectral (verde-luar em degradê, tom e escala próprios), contorno de tinta e o
// fio de luz nas costas, como a Amora espectral. E se mexem: o urso respira e ruge, o cervo vira a cabeça, a coruja bate
// as asas, a dama balança o cabelo e as arqueiras puxam a corda nos quadros das flechas. No fim, a Oferenda à Árvore
// Primordial: as raízes de casca que entram pela terra em volta dela e o anel pequeno de fases da lua atrás dela.
// Só apresentação.
'use strict';

const CHV_SP_RIM = '#e8fff0';
// um corpo espectral: polígono local → mundo (vira para `fc`), suavizado; degradê de cima para baixo, tinta e fio de luz
function chvSpBody(ctx, T, pts, top, low, o = {}) {
  const P = catmullPts(pts.map(T), o.smooth === undefined ? 2 : o.smooth);
  let y0 = Infinity, y1 = -Infinity;
  for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top); g.addColorStop(1, low);
  poly(ctx, P); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = o.ink || 2.8; ctx.stroke();
  if (o.rim) { ctx.strokeStyle = CHV_SP_RIM; ctx.lineWidth = 1.6; poly(ctx, o.rim.map(T)); ctx.stroke(); }
  return P;
}
// traço com tinta por baixo (pernas, galhos, arco)
function chvSpLine(ctx, T, pts, w, col, smooth = 0) {
  const P = smooth ? catmullPts(pts.map(T), smooth) : pts.map(T);
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = w + 2.6; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; poly(ctx, P); ctx.stroke();
}
// referencial local: origem nos pés, `fc` vira, `k` escala, `br` respira (estica só para cima)
const chvSpT = (x, y, fc, k, br = 0) => p => [x + p[0] * fc * k, y + p[1] * k * (1 + br)];
function chvSpEye(ctx, T, p, r, col = '#f6fff0') { const q = T(p); ctx.fillStyle = col; circle(ctx, q[0], q[1], r); ctx.fill(); ctx.fillStyle = CHV_INK; circle(ctx, q[0], q[1], r * 0.45); ctx.fill(); }

// o urso: corcunda, cabeça erguida rugindo, focinho, orelhas redondas e patas grossas
function chvSpBear(ctx, x, fc, f, k = 1) {
  const br = Math.sin(f * 0.09) * 0.025, roar = 0.5 + 0.5 * Math.sin(f * 0.07), T = chvSpT(x, 0, fc, k, br);
  // as patas do lado de lá, mais escuras
  for (const lx of [-44, 30]) chvSpLine(ctx, T, [[lx, -40], [lx + 4, -18], [lx + 2, -2]], 15, '#2f7a48');
  const jaw = 8 + roar * 10;
  chvSpBody(ctx, T, [[-74, -12], [-80, -48], [-66, -78], [-28, -90], [12, -106], [40, -98], [56, -104], [60, -114], [70, -110], [74, -102],
    [96, -94], [108, -88], [110, -82], [92, -80], [104, -80 + jaw * 0.4], [94, -70 + jaw * 0.4], [78, -66], [60, -66], [50, -44], [52, -6], [60, 0],
    [34, 0], [30, -30], [-2, -36], [-34, -34], [-36, -6], [-28, 0], [-60, 0], [-66, -8]], '#7ccf96', '#2f7a48',
    { rim: [[-74, -50], [-60, -78], [-28, -90], [12, -104], [40, -98]] });
  // a boca aberta, os dentes, o olho e o pelo
  ctx.fillStyle = '#0b2014'; poly(ctx, [[92, -80], [104, -80 + jaw * 0.4], [84, -76 + jaw * 0.2]].map(T)); ctx.closePath(); ctx.fill();
  ctx.fillStyle = CHV_SP_RIM; for (const t of [[100, -80], [96, -79]]) { const q = T(t); circle(ctx, q[0], q[1], 1.6); ctx.fill(); }
  const nose = T([109, -86]); ctx.fillStyle = CHV_INK; circle(ctx, nose[0], nose[1], 3.4); ctx.fill();
  chvSpEye(ctx, T, [80, -96], 3.2, '#f0d98c');
  ctx.strokeStyle = 'rgba(11,40,22,0.6)'; ctx.lineWidth = 1.4;
  for (const [a, b] of [[[-50, -70], [-40, -60]], [[-20, -80], [-12, -70]], [[10, -94], [18, -84]], [[30, -86], [36, -76]], [[44, -60], [40, -48]]]) { poly(ctx, [T(a), T(b)]); ctx.stroke(); }
}
// o cervo: pernas finas com casco, pescoço alto, cabeça que vira, orelhas e a galhada de luar
function chvSpDeer(ctx, x, fc, f, k = 1) {
  const look = Math.sin(f * 0.05) * 6, T = chvSpT(x, 0, fc, k, Math.sin(f * 0.08) * 0.015);
  for (const [lx, b] of [[-34, -6], [30, 6]]) chvSpLine(ctx, T, [[lx, -66], [lx + b, -36], [lx - 2, -14], [lx, 0]], 5, '#4f9a6a');
  chvSpBody(ctx, T, [[-50, -74], [-44, -88], [-14, -90], [26, -92], [36, -112], [44 + look * 0.3, -138], [50 + look * 0.5, -150], [58 + look, -150],
    [80 + look, -138], [82 + look, -132], [64 + look, -128], [54, -118], [46, -92], [42, -72], [8, -64], [-36, -66]], '#c4f2d2', '#5fae7c',
    { rim: [[-48, -84], [-14, -90], [26, -92], [36, -110]] });
  for (const [lx, b] of [[-40, -8], [36, 4]]) chvSpLine(ctx, T, [[lx, -66], [lx + b, -36], [lx - 2, -14], [lx, 0]], 5, '#a6e6bc');
  for (const lx of [-40, -34, 30, 36]) { const q = T([lx, -2]); ctx.fillStyle = CHV_INK; circle(ctx, q[0], q[1], 3); ctx.fill(); }
  // orelha, olho, focinho e o rabinho branco
  chvSpBody(ctx, T, [[48 + look, -150], [38 + look, -164], [54 + look, -154]], '#c4f2d2', '#8fd6a6', { ink: 1.6, smooth: 0 });
  chvSpEye(ctx, T, [66 + look, -142], 2.6);
  const nz = T([82 + look, -134]); ctx.fillStyle = CHV_INK; circle(ctx, nz[0], nz[1], 2.2); ctx.fill();
  chvSpBody(ctx, T, [[-48, -84], [-58, -92], [-54, -78]], '#f0fff4', '#c4f2d2', { ink: 1.4, smooth: 0 });
  // a galhada: duas hastes que abrem para trás com três pontas cada
  for (const [ox, w] of [[0, 3.2], [6, 4]]) {
    const b = [56 + look + ox * 0.3, -152], m = [44 + look - ox, -186], t = [26 + look - ox, -214];
    chvSpLine(ctx, T, [b, m, t], w, w > 3.5 ? '#e8fff0' : '#9fe0b4', 2);
    chvSpLine(ctx, T, [m, [60 + look - ox, -204]], w * 0.8, w > 3.5 ? '#e8fff0' : '#9fe0b4');
    chvSpLine(ctx, T, [chvMix(m, t, 0.5), [44 + look - ox, -224]], w * 0.7, w > 3.5 ? '#e8fff0' : '#9fe0b4');
    chvSpLine(ctx, T, [chvMix(b, m, 0.5), [64 + look - ox, -176]], w * 0.7, w > 3.5 ? '#e8fff0' : '#9fe0b4');
  }
}
// a coruja em voo: corpo em gota, disco do rosto com olhos grandes, penachos e as asas em penas que batem
function chvSpOwl(ctx, x, y, fc, f) {
  const flap = Math.sin(f * 0.22), T = chvSpT(x, y, fc, 1);
  for (const s of [-1, 1]) {
    const up = -26 + flap * 22, tip = [s * 92, up - 18], P = [[s * 14, -14], [s * 40, up - 4], tip];
    // a borda de fuga recortada em penas
    for (let i = 1; i <= 6; i++) { const v = i / 6, bx = lerp(tip[0], s * 16, v), by = lerp(tip[1], 10, v) + 12; P.push([bx + s * 4, by + 8], [bx - s * 3, by]); }
    chvSpBody(ctx, T, P, '#e4fbe8', '#7ccf96', { smooth: 0, ink: 2.4, rim: [[s * 14, -14], [s * 40, up - 4], tip] });
    ctx.strokeStyle = 'rgba(11,40,22,0.45)'; ctx.lineWidth = 1.2;
    for (let i = 1; i < 5; i++) { const v = i / 5, a = T([lerp(s * 18, tip[0], v), lerp(-10, tip[1], v)]), b = T([lerp(s * 16, tip[0], v) - s * 4, lerp(10, tip[1], v) + 18]); poly(ctx, [a, b]); ctx.stroke(); }
  }
  chvSpBody(ctx, T, [[0, -40], [16, -32], [20, -6], [12, 22], [0, 30], [-12, 22], [-20, -6], [-16, -32]], '#e4fbe8', '#8fd6a6');
  for (const s of [-1, 1]) chvSpBody(ctx, T, [[s * 8, -36], [s * 18, -50], [s * 16, -32]], '#e4fbe8', '#8fd6a6', { smooth: 0, ink: 1.6 });
  for (const s of [-1, 1]) { const q = T([s * 8, -22]); ctx.fillStyle = '#f0d98c'; circle(ctx, q[0], q[1], 6.4); ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = CHV_INK; circle(ctx, q[0], q[1], 2.8); ctx.fill(); }
  ctx.fillStyle = '#7d6226'; poly(ctx, [[-3, -16], [3, -16], [0, -8]].map(T)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(11,40,22,0.4)'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { const a = T([-8 + (i % 2) * 8, 0 + i * 5]); ctx.beginPath(); ctx.arc(a[0], a[1], 3, 0, Math.PI); ctx.stroke(); }
}
// a dama da floresta: vestido longo que abre em ondas, cabelo comprido ao vento, braços abertos e a coroa de galhos
function chvSpLady(ctx, x, y, fc, f) {
  const sway = Math.sin(f * 0.06), T = chvSpT(x, y, fc, 0.9);
  // o cabelo atrás, comprido, ondulando
  chvSpBody(ctx, T, [[-6, -214], [-22, -200], [-34 + sway * 6, -160], [-30 + sway * 10, -118], [-44 + sway * 12, -86], [-26 + sway * 8, -96], [-16, -150], [-4, -190]], '#d6f8de', '#7ccf96', { ink: 2 });
  // o vestido: corpete justo e a saia com a barra em ondas
  const hem = [];
  for (let i = 0; i <= 8; i++) { const v = i / 8; hem.push([lerp(52, -54, v) + Math.sin(f * 0.1 + i) * 3, -4 - Math.sin(v * Math.PI * 4 + f * 0.12) * 5]); }
  chvSpBody(ctx, T, [[-10, -168], [10, -168], [14, -130], [10, -110], [30, -50], ...hem, [-28, -50], [-12, -110], [-14, -130]], '#d6f8de', '#4f9a6a',
    { rim: [[-12, -166], [-14, -130], [-12, -110], [-28, -50]] });
  ctx.strokeStyle = 'rgba(11,40,22,0.35)'; ctx.lineWidth = 1.2;
  for (const dx of [-14, 0, 14]) { poly(ctx, catmullPts([[dx * 0.3, -110], [dx, -60], [dx * 1.6, -8]].map(T), 3)); ctx.stroke(); }
  // a barra se desfaz em névoa (ela flutua atrás da bruxa)
  ctx.fillStyle = 'rgba(214,248,222,0.35)';
  for (let i = 0; i < 4; i++) { const q = T([-40 + i * 27, -2 + (i % 2) * 6]); ctx.beginPath(); ctx.ellipse(q[0], q[1], 22, 8, 0, 0, TAU); ctx.fill(); }
  // os braços abertos, as mãos de palma para cima
  for (const s of [-1, 1]) chvSpLine(ctx, T, [[s * 6, -160], [s * 34, -150], [s * 58, -168 - sway * 4]], 5, '#c4f2d2', 2);
  // cabeça de perfil, olhos fechados, e a coroa de galhos com folhas
  const H = T([4, -186]), hr = 13 * 0.9;
  ctx.beginPath(); ctx.ellipse(H[0], H[1], hr * 0.9, hr, 0, 0, TAU); ctx.fillStyle = '#e8fff0'; ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.2; ctx.stroke();
  const nose = T([16, -186]); ctx.fillStyle = '#e8fff0'; poly(ctx, [T([12, -192]), nose, T([12, -182])]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.2; ctx.beginPath(); const e = T([8, -188]); ctx.arc(e[0], e[1], 3, 0.2, Math.PI - 0.2); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.42, b = [4 + Math.cos(a) * 12, -194 + Math.sin(a) * 12], t = [4 + Math.cos(a) * 26, -194 + Math.sin(a) * 26];
    chvSpLine(ctx, T, [b, t], 2.2, '#8fd6a6');
    const q = T(t); chvLeafShape(ctx, q[0], q[1], 8, a * fc + (fc < 0 ? Math.PI : 0), i % 2 ? '#7fe0a0' : '#c4f2d2', CHV_INK, null);
  }
}
// uma arqueira de capuz: capa até o chão, o arco tensionado, a corda puxada até o rosto e a flecha
function chvSpArcher(ctx, x, fc, f, k, shot) {
  const T = chvSpT(x, 0, fc, k), pull = shot;
  chvSpBody(ctx, T, [[-6, -128], [6, -140], [14, -118], [18, -96], [24, -40], [30, 0], [-30, 0], [-22, -40], [-18, -96], [-14, -116]], '#a6e6bc', '#3f8a5a',
    { rim: [[-14, -116], [-18, -96], [-22, -40]] });
  // o capuz pontudo com o rosto na sombra
  chvSpBody(ctx, T, [[-12, -112], [-14, -130], [-4, -146], [10, -138], [16, -122], [12, -112]], '#c4f2d2', '#6fc88a', { ink: 2.2 });
  const face = T([8, -124]); ctx.fillStyle = '#0b2014'; ctx.beginPath(); ctx.ellipse(face[0], face[1], 4, 6, 0, 0, TAU); ctx.fill();
  chvSpEye(ctx, T, [9, -126], 1.6, '#e8fff0');
  // o arco: a mão da frente estendida segura o meio; as pontas curvam para trás; a corda vai até a mão de trás
  const grip = [48, -104], top = [40, -146], bot = [40, -62], hand = [14 - pull * 10, -110];
  chvSpLine(ctx, T, [[6, -108], [28, -106], grip], 4, '#c4f2d2');
  chvSpLine(ctx, T, [[4, -104], hand], 4, '#c4f2d2');
  chvSpLine(ctx, T, [top, [54 + pull * 4, -126], grip, [54 + pull * 4, -82], bot], 4.6, '#f0d98c', 3);
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.6; poly(ctx, [top, hand, bot].map(T)); ctx.stroke();
  ctx.strokeStyle = CHV_SP_RIM; ctx.lineWidth = 1.2; ctx.stroke();
  // a flecha de luar
  const a0 = T(hand), a1 = T([grip[0] + 18, grip[1] - 3]);
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 3.2; poly(ctx, [a0, a1]); ctx.stroke();
  ctx.strokeStyle = '#f0d98c'; ctx.lineWidth = 1.6; poly(ctx, [a0, a1]); ctx.stroke();
  chvCrescent(ctx, a1[0], a1[1], 4, fc > 0 ? 0 : Math.PI, '#f0d98c', CHV_INK);
}

// a roda de guarda (chamada pelo FXD.chvXScene): atrás dela o urso e o cervo (que vigia o lado de trás); a dama flutuando acima dela; a coruja
// sobre o rival; à frente as duas arqueiras mirando o rival. Entram de baixo para cima (sobem do chão como névoa) e somem depois do anel
function chvXSpirits(ctx, A, f) {
  const on = clamp((f - 114) / 10, 0, 1) * (1 - clamp((f - 200) / 14, 0, 1));
  if (on <= 0) return;
  const x = A.x, fc = A.face || 1, rise = (1 - Ease.o(on)) * 40;
  // a corda puxada antes de cada flecha (f124, 130, 136, 142)
  let pull = 0;
  for (const af of [124, 130, 136, 142]) { const d = f - (af - 5); if (d >= 0 && d < 6) pull = Math.max(pull, d < 5 ? d / 5 : 0); }
  ctx.save(); ctx.globalAlpha = on * 0.94; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.translate(0, rise);
  // a névoa de onde eles sobem
  ctx.fillStyle = 'rgba(160,240,190,0.16)';
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x + (i - 2.5) * 70 * fc, -8, 80, 14, 0, 0, TAU); ctx.fill(); }
  // a dama flutua atrás e acima dela; o cervo e o urso no chão, atrás; a coruja voa sobre o rival; as arqueiras à frente
  chvSpLady(ctx, x - fc * 34, -168 + Math.sin(f * 0.07) * 4, fc, f);
  // o urso de frente para o rival; o cervo de costas para ela, vigiando o lado de trás (a roda de guarda)
  chvSpBear(ctx, x - fc * 300, fc, f, 0.95);
  chvSpDeer(ctx, x - fc * 100, -fc, f, 0.95);
  chvSpOwl(ctx, x + fc * 236, -300 + Math.sin(f * 0.11) * 8, fc, f);
  chvSpArcher(ctx, x + fc * 86, fc, f, 1.12, pull);
  chvSpArcher(ctx, x + fc * 136, fc, f + 3, 1.0, pull);
  ctx.restore();
}

// ---------- a Oferenda à Árvore Primordial (§1, §10: o sacrifício) ----------
// as raízes da Árvore entram pela terra em volta dela: casca com listras e nós, galhos laterais que afinam com folha na
// ponta, o veio esmeralda aceso por dentro e a terra que racha na base. Crescem durante a Oferenda e sobem até a
// altura do medalhão erguido, sem cobrir a pose (as da frente ficam baixas)
const CHV_OFFER_ROOTS = [[-1, 150, 120, 0], [-1, 96, 150, 1], [1, 120, 135, 2], [1, 72, 105, 3], [-1, 44, 70, 4], [1, 34, 62, 5]];
function chvOfferRoot(ctx, x, side, dx, h, i, grow, glow) {
  const b = [x + side * dx, 0], tip = [x + side * (14 + i * 3), -h];
  const ctrl = [b, [b[0] + side * 18, -h * 0.35], [lerp(b[0], tip[0], 0.6) + side * 26, -h * 0.7], tip];
  const full = catmullPts(ctrl, 6), n = Math.max(2, Math.ceil(full.length * grow)), pts = full.slice(0, n);
  if (pts.length < 3) return;
  const band = chvBand(pts, 20 - i * 1.6, 3, 2);
  chvShape(ctx, band.outline, i % 2 ? '#3e2614' : '#4a2e18', CHV_INK, 2.4);
  // casca: listras que cruzam a raiz e os nós
  ctx.strokeStyle = 'rgba(20,10,4,0.65)'; ctx.lineWidth = 1.3;
  for (let k = 2; k < pts.length - 2; k += 3) { const L = band.L[k], R = band.R[k + 1]; poly(ctx, [chvMix(L, R, 0.15), chvMix(L, R, 0.55)]); ctx.stroke(); }
  for (const u of [0.32, 0.62]) {
    const k = Math.floor(pts.length * u), p = pts[k];
    if (!p || k < 1) continue;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 4.4, 2.6, Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0]), 0, TAU);
    ctx.fillStyle = '#2a190b'; ctx.fill(); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 1; ctx.stroke();
  }
  // o veio esmeralda
  ctx.strokeStyle = `rgba(63,224,122,${0.85 * glow})`; ctx.lineWidth = 1.6; poly(ctx, pts.slice(1, -1).map((p, k) => chvMix(p, band.L[k + 1], 0.3))); ctx.stroke();
  // galhos laterais com folha
  for (const u of [0.45, 0.75]) {
    const k = Math.floor(full.length * u);
    if (k >= pts.length - 1) continue;
    const p = pts[k], q = [p[0] + side * (i % 2 ? -22 : 24), p[1] - 18], tw = chvBand(catmullPts([p, chvMix(p, q, 0.5).map((v, j) => v + (j ? -4 : 0)), q], 3), 6, 1.4);
    chvShape(ctx, tw.outline, '#4a2e18', CHV_INK, 1.4);
    chvLeafShape(ctx, q[0], q[1], 10, Math.atan2(q[1] - p[1], q[0] - p[0]), i % 2 ? '#2fb860' : '#16251a', CHV_INK, '#3fe07a');
  }
  // a ponta enrola
  const t = pts[pts.length - 1];
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(t[0] - side * 4, t[1], 4, 0, Math.PI * 1.4); ctx.stroke();
  ctx.strokeStyle = '#4a2e18'; ctx.lineWidth = 1.8; ctx.stroke();
  // a terra racha na base
  ctx.fillStyle = 'rgba(20,10,4,0.7)'; ctx.beginPath(); ctx.ellipse(b[0], -1, 16, 4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5a3a1e'; for (const o of [-12, -4, 7, 13]) { ctx.beginPath(); ctx.arc(b[0] + o, -3 - Math.abs(o) * 0.2, 2.2, 0, TAU); ctx.fill(); }
}
FXD.chvOfferRoots = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(clamp(age / 0.55, 0, 1)), sink = clamp((k - 0.78) / 0.22, 0, 1), glow = 0.5 + 0.5 * Math.sin(age * 14);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - sink; ctx.translate(0, sink * 40);
    CHV_OFFER_ROOTS.forEach(([side, dx, h, i]) => { if ((e.half === 'front') === (i >= 4)) chvOfferRoot(ctx, e.x, side * e.face, dx, h * (e.half === 'front' ? 0.55 : 1), i, grow, glow); });
    ctx.restore();
  },
};
// o instante do sacrifício: um anel pequeno das fases da lua ATRÁS dela (camada de fundo), que gira, escurece para a
// lua negra e some; a pose da Oferenda (as mãos erguendo o medalhão) fica toda à vista
FXD.chvOfferMoons = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, open = Ease.o(clamp(age / 0.25, 0, 1)), fade = clamp((k - 0.7) / 0.3, 0, 1), c = e.at ? e.at() : [e.x, e.y], R = 70 * open;
    ctx.save(); ctx.globalAlpha = 1 - fade; ctx.lineJoin = 'round';
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 5; circle(ctx, c[0], c[1], R); ctx.stroke();
    ctx.strokeStyle = 'rgba(63,224,122,0.9)'; ctx.lineWidth = 2.4; circle(ctx, c[0], c[1], R); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * TAU / 8 + age * 1.2, p = [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R], r = 7;
      const dark = clamp(k * 1.6 - i * 0.08, 0, 1);
      ctx.fillStyle = '#dfe6d2'; circle(ctx, p[0], p[1], r); ctx.fill();
      ctx.fillStyle = '#05160c'; circle(ctx, p[0] + Math.cos(i * TAU / 8) * r * (1.1 - dark), p[1], r * 0.92); ctx.fill();
      ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.4; circle(ctx, p[0], p[1], r); ctx.stroke();
    }
    ctx.restore();
  },
};
