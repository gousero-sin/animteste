// Filó: desenho do corpo, das seis patas, da roupa e das mãos. Rendeira de feira: pele morena curtida, cabelo cinza preso
// num coque alto com TRÊS BILROS espetados, óculos redondos de latão na ponta do nariz, sorriso de quem sabe o fim da
// história. Blusa azul-anil de gola de renda, mangas bufantes de linho cru, saia curta de renda em pano físico (os pontos
// vêm de draw-filo-rig.js), meias listradas e tamancos de madeira. Da lombar, um cubo de madeira com aro de latão de onde
// saem as patas: madeira torneada como bilro (três gomos por osso), juntas de latão, ponta de alfinete de aço.
// Ordem: patas de lá, cubo, patas de cá (drawBack) → braço de trás, pernas, saia, blusa, cabeça (drawBody) → braço da
// frente, mãos e a renda entre elas (drawFront). As patas ficam sempre atrás do corpo: nada tapa mãos, rosto ou golpe.
// Os fios do palco e o HUD estão em draw-filo-extra.js.
'use strict';

const FIL_C = FIL_DEF.look.fil;

function filShape(ctx, pts, fill, edge, w = 2) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// contorno fechado e macio (passa pelos meios dos lados)
function filSoft(ctx, pts, fill, edge, w = 2) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]);
  ctx.beginPath(); ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function filLine(ctx, pts, color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke(); }
const filMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function filBand(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = ws[i] / 2;
    L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
  }
  return { L, R, out: L.concat(R.slice().reverse()) };
}

// ---------- madeira torneada ----------
// perfil do gomo (posição ao longo do osso, largura): aro, pescoço, bojo comprido, pescoço, aro
const FIL_TURN = [[0, 5], [0.05, 8.6], [0.1, 8.6], [0.14, 4.4], [0.19, 7.4], [0.24, 5], [0.36, 8.2], [0.5, 9], [0.66, 7], [0.76, 4.6], [0.8, 7], [0.85, 4.2], [0.9, 7.6], [0.95, 7.6], [1, 4.6]];
function filTurned(ctx, a, b, k, far) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(dy, dx));
  const up = FIL_TURN.map(([u, w]) => [u * L, -w * k / 2]), dn = FIL_TURN.map(([u, w]) => [u * L, w * k / 2]);
  filShape(ctx, up.concat(dn.reverse()), far ? FIL_C.woodDeep : FIL_C.wood, FIL_C.ink, far ? 1.8 : 2.2);
  if (!far) {
    // o lado da sombra, o veio de luz e os dois aros de latão
    ctx.fillStyle = 'rgba(58,28,12,0.5)';
    poly(ctx, FIL_TURN.slice(4, 11).map(([u, w]) => [u * L, w * k * 0.44]).concat([[0.76 * L, 0.6 * k], [0.24 * L, 0.6 * k]])); ctx.closePath(); ctx.fill();
    filLine(ctx, [[0.28 * L, -1.9 * k], [0.48 * L, -2.6 * k], [0.68 * L, -1.7 * k]], FIL_C.woodHi, 1.5 * k);
  }
  ctx.fillStyle = far ? FIL_C.brassDeep : FIL_C.brass;
  for (const u of [0.05, 0.9]) ctx.fillRect(u * L, -3.9 * k, 0.05 * L, 7.8 * k);
  ctx.restore();
}
function filJoint(ctx, p, r, far) {
  ctx.fillStyle = far ? FIL_C.brassDeep : FIL_C.brass; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = far ? 1.6 : 2; ctx.stroke();
  if (far) return;
  ctx.fillStyle = FIL_C.brassHi; circle(ctx, p[0] - r * 0.3, p[1] - r * 0.35, r * 0.34); ctx.fill();
}
// o alfinete: colar de latão e agulha de aço
function filPinTip(ctx, e, t, far) {
  const dx = t[0] - e[0], dy = t[1] - e[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, at = (u, w) => [e[0] + dx * u + nx * w, e[1] + dy * u + ny * w];
  filShape(ctx, [at(0, 3.4), at(0.3, 2.9), at(0.98, 0.7), t, at(0.98, -0.7), at(0.3, -2.9), at(0, -3.4)], far ? '#8a93a2' : FIL_C.steel, FIL_C.ink, far ? 1.5 : 1.8);
  if (!far) filLine(ctx, [at(0.3, 0.9), at(0.85, 0.2)], '#ffffff', 0.9);
  filShape(ctx, [at(0.06, 4.2), at(0.24, 3.8), at(0.24, -3.8), at(0.06, -4.2)], far ? FIL_C.brassDeep : FIL_C.brass, FIL_C.ink, 1.3);
}
function filDrawLeg(ctx, c, far) {
  const k = far ? 0.86 : 1;
  filTurned(ctx, c.e, c.k, k * 0.84, far);
  filPinTip(ctx, c.e, c.t, far);
  filTurned(ctx, c.a, c.k, k * 1.06, far);
  filJoint(ctx, c.k, 5.6 * k, far); filJoint(ctx, c.e, 4 * k, far);
}
function filLegHalo(ctx, legs) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,244,222,0.34)'; ctx.lineWidth = 11;
  ctx.beginPath();
  for (const l of legs) { const c = l.c; ctx.moveTo(c.a[0], c.a[1]); ctx.lineTo(c.k[0], c.k[1]); ctx.lineTo(c.e[0], c.e[1]); }
  ctx.stroke();
}
// o cubo da lombar: disco de madeira com aro de latão, preso por uma faixa à cintura
function filDrawHub(ctx, S, fr) {
  const c = filPt(S, fr, 17, -11), a = Math.atan2(fr.uy, fr.ux);
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(a);
  ctx.fillStyle = FIL_C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 17, 12.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = FIL_C.brass; ctx.beginPath(); ctx.ellipse(0, 0, 15, 10.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = FIL_C.wood; ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 7.6, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- pernas, meias e tamancos ----------
function filDrawShin(ctx, S, knee, foot, back) {
  const f = Math.sign(S.face) || 1, ank = filMix(knee, foot, 0.92), th = filMix(S.hip, knee, 0.55), calf = filMix(knee, ank, 0.4);
  const pts = [S.hip, th, knee, calf, ank], b = filBand(pts, [19, 17, 12.5, 14, 8]);
  filShape(ctx, b.out, back ? '#a99d85' : FIL_C.linen, FIL_C.ink, 2);
  // listras de anil, atravessadas
  ctx.save(); poly(ctx, b.out); ctx.closePath(); ctx.clip();
  const line = catmullPts(pts, 6), n = line.length;
  for (let i = Math.floor(n * 0.3); i < n - 1; i += 3) {
    const p = line[i], q = line[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1;
    filLine(ctx, [[p[0] - dy / d * 11, p[1] + dx / d * 11], [p[0] + dy / d * 11, p[1] - dx / d * 11]], back ? '#1b2f59' : FIL_C.blue, 3.4);
  }
  if (!back) filLine(ctx, b.R.slice(1), 'rgba(20,18,27,0.24)', 4);
  ctx.restore();
  // o tamanco: madeira, bico levantado, tira de couro com tachas; segue o ângulo da canela
  const ang = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - Math.PI / 2, tilt = clamp(ang * f, -1.9, 1.9) * f;
  ctx.save(); ctx.translate(foot[0], foot[1]); ctx.rotate(tilt); ctx.scale(f, 1);
  filSoft(ctx, [[-10, -10], [-12, 2], [-9, 7], [2, 5], [14, 7], [24, 0], [23, -7], [13, -10], [4, -12]], back ? FIL_C.woodDeep : FIL_C.wood, FIL_C.ink, 2);
  filShape(ctx, [[-10, 3], [-9, 8], [-3, 8], [-2, 4]], FIL_C.woodDeep, FIL_C.ink, 1.4);
  filShape(ctx, [[1, -12], [12, -10], [11, -4], [2, -4]], back ? '#142446' : FIL_C.blue, FIL_C.ink, 1.4);
  if (!back) { filLine(ctx, [[15, -7], [21, -4]], FIL_C.woodHi, 1.8); ctx.fillStyle = FIL_C.brassHi; for (const x of [3.6, 9.4]) { circle(ctx, x, -6, 1.2); ctx.fill(); } }
  ctx.restore();
}

// ---------- a saia de renda ----------
function filDrawSkirt(ctx, ex) {
  const P = ex.skirt.p, at = (r, c) => P[r * FIL_SK_C + c], C = FIL_SK_C, R = FIL_SK_R - 1;
  const row = r => { const o = []; for (let c = 0; c < C; c++) o.push(at(r, c)); return o; };
  const col = c => { const o = []; for (let r = 0; r <= R; r++) o.push(at(r, c)); return o; };
  const hem = catmullPts(row(R), 4), out = row(0).concat(col(C - 1).slice(1), hem.slice().reverse().slice(1), col(0).reverse().slice(1, -1));
  // barra em bicos: um arco de renda por gomo, atrás da borda
  for (let c = 0; c < C - 1; c++) for (const u of [0.25, 0.75]) {
    const a = filMix(at(R, c), at(R, c + 1), u), up = filMix(at(R - 1, c), at(R - 1, c + 1), u), d = Math.hypot(a[0] - up[0], a[1] - up[1]) || 1;
    const x = a[0] + (a[0] - up[0]) / d * 2, y = a[1] + (a[1] - up[1]) / d * 2, w = Math.max(3.4, Math.hypot(at(R, c + 1)[0] - at(R, c)[0], at(R, c + 1)[1] - at(R, c)[1]) * 0.29);
    ctx.fillStyle = FIL_C.linenHi; circle(ctx, x, y, w); ctx.fill(); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = FIL_C.blue; circle(ctx, x, y + 0.6, w * 0.36); ctx.fill();
  }
  filShape(ctx, out, FIL_C.linen, null);
  ctx.save(); poly(ctx, out); ctx.closePath(); ctx.clip();
  // gomos: a sombra de cada prega
  for (let c = 0; c < C - 1; c++) filShape(ctx, col(c).concat(col(c).map((p, r) => filMix(p, at(r, c + 1), 0.42)).reverse()), 'rgba(120,98,66,0.26)', null);
  // o vazado: rosetas e furos que deixam ver o anil de baixo
  for (let r = 1; r < R; r++) for (let c = 0; c < C - 1; c++) {
    const m = filMix(filMix(at(r, c), at(r, c + 1), 0.5), filMix(at(r + 1, c), at(r + 1, c + 1), 0.5), r === 1 ? 0.2 : 0.35);
    ctx.fillStyle = FIL_C.blue;
    if (r % 2) { for (let k = 0; k < 4; k++) { circle(ctx, m[0] + Math.cos(k * TAU / 4 + 0.78) * 2.5, m[1] + Math.sin(k * TAU / 4 + 0.78) * 2.5, 1.35); ctx.fill(); } } else { filShape(ctx, [[m[0], m[1] - 3.4], [m[0] + 2.6, m[1]], [m[0], m[1] + 3.4], [m[0] - 2.6, m[1]]], FIL_C.blue, null); }
  }
  filLine(ctx, catmullPts(row(1).map((p, c) => filMix(p, at(2, c), 0.62)), 3), 'rgba(39,66,122,0.75)', 1.3);
  ctx.restore();
  filLine(ctx, hem, FIL_C.ink, 1.6); filLine(ctx, col(0), FIL_C.ink, 2.2); filLine(ctx, col(C - 1), FIL_C.ink, 2.2);
}

// ---------- a blusa ----------
function filDrawBlouse(ctx, S, fr) {
  const T = fr.T, tw = S.R.tw, at = (a, b) => filPt(S, fr, a, b);
  const body = [at(T * 1.02, -tw * 0.4), at(T * 0.9, -tw * 0.82), at(T * 0.62, -tw * 0.8), at(T * 0.28, -tw * 0.6), at(-2, -tw * 0.68), at(-5, tw * 0.62), at(T * 0.24, tw * 0.6), at(T * 0.46, tw * 0.86), at(T * 0.66, tw * 0.94), at(T * 0.88, tw * 0.66), at(T * 1.02, tw * 0.26)];
  filSoft(ctx, body, FIL_C.blue, FIL_C.ink, 2.4);
  ctx.save(); poly(ctx, body); ctx.closePath(); ctx.clip();
  filShape(ctx, [at(T * 1.1, -tw * 1.2), at(T * 1.1, -tw * 0.2), at(T * 0.5, -tw * 0.24), at(-8, -tw * 0.1), at(-8, -tw * 1.2)], FIL_C.blueDeep, null);
  filLine(ctx, [at(T * 0.84, tw * 0.62), at(T * 0.64, tw * 0.8), at(T * 0.46, tw * 0.7)], FIL_C.blueHi, 3);
  filLine(ctx, [at(T * 0.44, tw * 0.3), at(T * 0.26, tw * 0.44)], FIL_C.blueDeep, 1.6); filLine(ctx, [at(T * 0.4, tw * 0.06), at(T * 0.2, tw * 0.2)], FIL_C.blueDeep, 1.6);
  ctx.restore();
  // botões de latão e a cintura: faixa de linho com o laço atrás
  ctx.fillStyle = FIL_C.brassHi;
  for (const u of [0.36, 0.52, 0.68]) { const p = at(T * u, tw * 0.42); circle(ctx, p[0], p[1], 1.9); ctx.fill(); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 0.9; ctx.stroke(); }
  filShape(ctx, [at(9, -tw * 0.72), at(9, tw * 0.64), at(-3, tw * 0.72), at(-3, -tw * 0.78)], FIL_C.linen, FIL_C.ink, 1.8);
  filLine(ctx, [at(3, -tw * 0.6), at(3, tw * 0.6)], 'rgba(39,66,122,0.7)', 1.6);
  // a gola de renda em bicos, sobre os ombros
  const top = [at(T * 1.08, -tw * 0.36), at(T * 1.1, tw * 0.24)];
  for (let i = 0; i < 5; i++) { const p = at(T * (0.86 - 0.035 * Math.sin(i / 4 * Math.PI)), tw * (-0.62 + i * 0.33)); ctx.fillStyle = FIL_C.linenHi; circle(ctx, p[0], p[1], 4.6); ctx.fill(); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 1.6; ctx.stroke(); }
  filShape(ctx, [top[0], at(T * 0.88, -tw * 0.72), at(T * 0.82, 0), at(T * 0.87, tw * 0.8), top[1]], FIL_C.linenHi, null);
  filLine(ctx, [at(T * 0.93, -tw * 0.58), at(T * 0.89, 0), at(T * 0.93, tw * 0.64)], 'rgba(39,66,122,0.6)', 1.2);
}

// ---------- braços e mãos ----------
// mão de cinco dedos, no referencial do antebraço: kind 0 aberta, 1 segurando um bilro, 2 pinçando a renda
function filDrawHand(ctx, e, h, f, kind, back) {
  const skin = back ? FIL_C.skinDeep : FIL_C.skin, ang = Math.atan2(h[1] - e[1], h[0] - e[0]), sg = Math.cos(ang) * f >= 0 ? f : -f;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ctx.scale(1, sg);
  const finger = (pts, w) => { filLine(ctx, pts, FIL_C.ink, w + 2.6); filLine(ctx, pts, skin, w); };
  const curls = kind === 0 ? [[[4, -3.6], [10, -5.6], [15, -5.4]], [[5, -1], [12, -1.8], [17.5, -0.8]], [[5, 1.6], [12, 1.8], [16.6, 3.4]], [[4, 4], [9.6, 5.4], [13, 7.4]]]
    : kind === 1 ? [[[4, -3.4], [10, -4.2], [11, 0.4]], [[5, -1], [11.6, -1.2], [11.6, 3.2]], [[5, 1.6], [11, 2], [9.8, 6]], [[4, 4], [8.6, 5], [7, 8]]]
      : [[[4, -3.4], [10.6, -5], [14.6, -1.4]], [[5, -1], [11.6, -1], [14.8, 1]], [[5, 1.6], [10.6, 3], [11.6, 6.6]], [[4, 4], [8.6, 6.4], [8.8, 10]]];
  if (kind === 1) filBobbin(ctx, [7, -13], [9.5, 17], 0.82, false);
  for (const c of curls) finger(c, 3.5);
  filSoft(ctx, [[-4, -5.4], [4, -6.4], [8, -3], [8, 4], [3, 6.8], [-4, 5]], skin, FIL_C.ink, 1.8);
  finger(kind === 0 ? [[1, -5], [5, -9.6], [9.4, -11]] : [[1, -4.6], [6, -7.6], [11, -4.4]], 3.4);
  ctx.fillStyle = skin; circle(ctx, 2.4, 0, 4); ctx.fill();
  if (!back) filLine(ctx, [[0, -3], [4, -3.8]], FIL_C.skinHi, 1.3);
  ctx.restore();
}
// um bilro: cabo torneado, bojo e o fio enrolado
function filBobbin(ctx, a, b, k, far) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(dy, dx));
  const prof = [[0, 3], [0.05, 5.4], [0.1, 3.2], [0.16, 6], [0.4, 6], [0.46, 3], [0.54, 4], [0.7, 8.4], [0.86, 9.4], [0.96, 7], [1, 2]];
  filShape(ctx, prof.map(([u, w]) => [u * L, -w * k / 2]).concat(prof.slice().reverse().map(([u, w]) => [u * L, w * k / 2])), far ? FIL_C.woodDeep : FIL_C.wood, FIL_C.ink, 1.6);
  ctx.fillStyle = far ? FIL_C.linenDeep : FIL_C.linenHi; ctx.fillRect(0.16 * L, -3.2 * k, 0.24 * L, 6.4 * k);
  ctx.strokeStyle = 'rgba(39,66,122,0.7)'; ctx.lineWidth = 0.8;
  for (let u = 0.2; u < 0.4; u += 0.06) { ctx.beginPath(); ctx.moveTo(u * L, -3.2 * k); ctx.lineTo((u + 0.03) * L, 3.2 * k); ctx.stroke(); }
  if (!far) filLine(ctx, [[0.66 * L, -2 * k], [0.86 * L, -2.8 * k]], FIL_C.woodHi, 1.3 * k);
  ctx.restore();
}
function filDrawArm(ctx, S, e, h, kind, back, ex) {
  const f = Math.sign(S.face) || 1, sh = S.sh, fore = filBand([filMix(sh, e, 0.6), e, filMix(e, h, 0.5), h], [14, 14, 11.5, 8]);
  filShape(ctx, fore.out, back ? FIL_C.skinDeep : FIL_C.skin, FIL_C.ink, 2);
  if (!back) filLine(ctx, fore.L.slice(1), 'rgba(255,214,180,0.4)', 1.6);
  filDrawHand(ctx, e, h, f, kind, back);
  // a manga bufante: balão de linho franzido no ombro e no punho, que infla no arranque
  const p = 1 + (ex ? ex.puff : 0), a = filMix(sh, e, -0.14), b = filMix(sh, e, 0.78), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(dy, dx));
  const W = 11.4 * p, base = back ? '#b3a68a' : FIL_C.linen;
  filSoft(ctx, [[-2, -W * 0.7], [L * 0.24, -W * 1.12], [L * 0.62, -W * 1.16], [L * 0.96, -W * 0.62], [L * 0.96, W * 0.62], [L * 0.62, W * 1.16], [L * 0.24, W * 1.12], [-2, W * 0.7]], base, FIL_C.ink, 2.3);
  for (const u of [-0.6, -0.1, 0.42]) { filLine(ctx, [[2, u * W * 0.5], [L * 0.4, u * W * 1.25]], 'rgba(110,88,56,0.55)', 1.4); filLine(ctx, [[L * 0.9, u * W * 0.6], [L * 0.6, u * W * 1.2]], 'rgba(110,88,56,0.55)', 1.4); }
  if (!back) filLine(ctx, [[L * 0.24, -W * 0.72], [L * 0.52, -W * 0.8]], '#ffffff', 2.4);
  // o punho: fita anil e babado de renda
  for (const y of [-6, -2, 2, 6]) { ctx.fillStyle = back ? '#b3a68a' : FIL_C.linenHi; circle(ctx, L * 1.05, y, 3); ctx.fill(); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 1.2; ctx.stroke(); }
  filShape(ctx, [[L * 0.9, -7.6], [L * 1.02, -7.2], [L * 1.02, 7.2], [L * 0.9, 7.6]], back ? FIL_C.blueDeep : FIL_C.blue, FIL_C.ink, 1.5);
  ctx.restore();
}

// ---------- a cabeça ----------
const FIL_PAIN = new Set(['hitstun', 'juggle', 'gbreak', 'cineVictim', 'ko', 'koDown', 'down', 'parried']);
function filFaceOf(view, S) {
  const F = view.extra && view.extra.F, st = F ? F.st : 'idle', mv = F && st === 'attack' && F.mv ? moveOf(F) : null;
  if (st === 'ko' || st === 'koDown' || st === 'down') return 'out';
  if (FIL_PAIN.has(st)) return 'pain';
  if (st === 'victory' || (F && /filLaugh|victory/.test(F.anim || ''))) return 'laugh';
  if (mv && F.mf >= mv.s - 2 && F.mf <= mv.s + mv.a + 4) return mv.tier === 1 ? 'keen' : 'shout';
  if (st === 'cine') return 'shout';
  if (st === 'block' || st === 'blockstun') return 'grit';
  void S; return 'calm';
}
function filDrawHead(ctx, S, view) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.7, Math.abs(S.face)), hr = S.R.hr, ex = view.extra, t = view.t || 0;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1]; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, mood = filFaceOf(view, S), blink = mood === 'calm' && t % 190 < 7;
  // pescoço
  const nk = filBand([filMix(S.neck, S.head, -0.22), filMix(S.neck, S.head, 0.55)], [13, 12]);
  filShape(ctx, nk.out, FIL_C.skinDeep, FIL_C.ink, 1.8);
  // a nuca de cabelo por baixo de tudo: nunca aparece a bola preta do boneco de base
  { ctx.fillStyle = FIL_C.hair; circle(ctx, S.head[0], S.head[1], hr); ctx.fill(); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 2.4; ctx.stroke(); }
  ctx.save(); ctx.transform(nx * fa * hr, ny * fa * hr, -ux * hr, -uy * hr, S.head[0], S.head[1]);
  const lw = v => v / hr, INK = FIL_C.ink;
  // o coque alto e os três bilros espetados (balançam com a cabeça)
  ctx.save(); ctx.translate(-0.42, -0.86); ctx.rotate(-(ex ? ex.bun : 0));
  for (const [a, l0, l1] of [[-0.95, 0.72, 1.3], [-0.2, 0.7, 1.42], [0.56, 0.72, 1.28]]) {
    ctx.save(); ctx.translate(0, -0.46); ctx.rotate(a); ctx.scale(1 / hr, 1 / hr);
    filBobbin(ctx, [0, l0 * hr], [0, -l1 * hr], 0.98, false);
    ctx.restore();
  }
  filSoft(ctx, [[-0.62, 0.1], [-0.8, -0.42], [-0.44, -0.94], [0.18, -1], [0.62, -0.62], [0.56, -0.04], [0.1, 0.2]], FIL_C.hair, INK, lw(2.4));
  for (const c of [[[-0.5, 0], [-0.52, -0.5], [-0.1, -0.84]], [[-0.2, 0.06], [-0.2, -0.42], [0.2, -0.7]], [[0.14, 0.06], [0.2, -0.28], [0.42, -0.42]]]) filLine(ctx, c, FIL_C.hairDeep, lw(1.7));
  filLine(ctx, [[-0.32, -0.62], [0.02, -0.82]], FIL_C.hairHi, lw(2.6));
  filShape(ctx, [[-0.5, 0], [0.48, -0.06], [0.44, 0.16], [-0.44, 0.22]], FIL_C.blue, INK, lw(1.6));
  ctx.restore();
  // o rosto de perfil: testa curta, nariz grande e arrebitado, boca funda, queixo firme
  const jaw = mood === 'shout' || mood === 'laugh' ? 0.12 : mood === 'pain' ? 0.08 : 0;
  filSoft(ctx, [[-0.5, -0.8], [0.3, -0.92], [0.78, -0.62], [0.84, -0.26], [0.88, -0.02], [1.2, 0.1], [1.46, 0.34], [1.06, 0.46], [0.94, 0.5], [0.98, 0.62 + jaw], [0.92, 0.8 + jaw], [0.86, 1.06 + jaw], [0.42, 1.12 + jaw], [-0.02, 0.86], [-0.42, 0.6], [-0.7, 0]], FIL_C.skin, INK, lw(2.4));
  // sombra do maxilar e luz da testa
  filShape(ctx, [[-0.4, 0.42], [0.05, 0.7], [0.45, 0.96 + jaw], [0.72, 0.98 + jaw], [0.4, 1.03 + jaw], [0, 0.82], [-0.38, 0.56]], FIL_C.skinDeep, null);
  filLine(ctx, [[0.46, -0.66], [0.68, -0.5]], FIL_C.skinHi, lw(3));
  ctx.fillStyle = 'rgba(200,88,74,0.42)'; ctx.beginPath(); ctx.ellipse(0.42, 0.42, 0.24, 0.17, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(200,88,74,0.4)'; circle(ctx, 1.2, 0.3, 0.11); ctx.fill();
  filLine(ctx, [[0.98, 0.36], [1.06, 0.33]], INK, lw(1.4));
  // olho por cima dos óculos
  if (mood === 'pain' || blink) filLine(ctx, mood === 'pain' ? [[0.4, -0.2], [0.62, -0.1], [0.42, 0]] : [[0.42, -0.08], [0.58, -0.04], [0.74, -0.09]], INK, lw(2.2));
  else if (mood === 'laugh') filLine(ctx, [[0.42, -0.06], [0.58, -0.2], [0.74, -0.06]], INK, lw(2.4));
  else if (mood === 'out') { filLine(ctx, [[0.46, -0.2], [0.68, 0]], INK, lw(2)); filLine(ctx, [[0.68, -0.2], [0.46, 0]], INK, lw(2)); } else {
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(0.6, -0.12, 0.17, 0.125, 0.06, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw(1.3); ctx.stroke();
    ctx.fillStyle = '#3a2413'; circle(ctx, 0.66, -0.1, 0.092); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(ctx, 0.69, -0.14, 0.032); ctx.fill();
    filLine(ctx, [[0.4, -0.15], [0.56, -0.26], [0.78, -0.18]], INK, lw(2.2));
  }
  const brow = mood === 'shout' || mood === 'keen' || mood === 'grit' ? [[0.38, -0.44], [0.62, -0.38], [0.82, -0.27]] : mood === 'pain' ? [[0.36, -0.34], [0.6, -0.42], [0.8, -0.46]] : [[0.36, -0.4], [0.58, -0.5], [0.8, -0.42]];
  filLine(ctx, brow, FIL_C.hairDeep, lw(3.2));
  // rugas de riso
  filLine(ctx, [[0.3, -0.12], [0.18, -0.18]], 'rgba(90,50,30,0.7)', lw(1.1)); filLine(ctx, [[0.3, -0.04], [0.18, -0.01]], 'rgba(90,50,30,0.7)', lw(1.1));
  filLine(ctx, [[0.84, 0.36], [0.66, 0.5], [0.64, 0.68]], 'rgba(90,50,30,0.75)', lw(1.3));
  // a boca
  if (mood === 'shout' || mood === 'laugh') {
    filSoft(ctx, [[0.98, 0.5], [0.7, 0.56], [0.6, 0.62], [0.74, 0.8], [0.94, 0.78]], '#5a1620', INK, lw(1.6));
    filShape(ctx, [[0.93, 0.53], [0.7, 0.58], [0.72, 0.63], [0.93, 0.6]], '#fffaf0', null);
  } else if (mood === 'pain') filSoft(ctx, [[0.96, 0.56], [0.74, 0.58], [0.72, 0.7], [0.94, 0.72]], '#5a1620', INK, lw(1.6));
  else filLine(ctx, mood === 'calm' || mood === 'keen' ? [[0.94, 0.58], [0.78, 0.6], [0.62, 0.52]] : [[0.94, 0.62], [0.78, 0.58], [0.64, 0.62]], INK, lw(1.9));
  // o cabelo puxado para o coque, a orelha e a argola de latão
  filSoft(ctx, [[0.52, -0.9], [0.62, -0.68], [0.3, -0.56], [0.06, -0.3], [0.04, 0.02], [-0.14, 0.12], [-0.3, 0.5], [-0.56, 0.62], [-0.9, 0.3], [-1.0, -0.28], [-0.78, -0.82], [-0.2, -1.08]], FIL_C.hair, INK, lw(2.3));
  for (const c of [[[0.34, -0.66], [-0.08, -0.72], [-0.38, -0.9]], [[0.02, -0.24], [-0.32, -0.46], [-0.52, -0.8]], [[-0.24, 0.3], [-0.6, -0.06], [-0.68, -0.6]]]) filLine(ctx, c, FIL_C.hairDeep, lw(1.6));
  filLine(ctx, [[0.2, -0.82], [-0.14, -0.9]], FIL_C.hairHi, lw(2.4));
  filSoft(ctx, [[0.02, -0.12], [-0.18, -0.16], [-0.24, 0.08], [-0.12, 0.32], [0.02, 0.26], [0.06, 0.06]], FIL_C.skin, INK, lw(1.7));
  ctx.strokeStyle = INK; ctx.lineWidth = lw(3.6); circle(ctx, -0.08, 0.46, 0.13); ctx.stroke(); ctx.strokeStyle = FIL_C.brassHi; ctx.lineWidth = lw(1.9); ctx.stroke();
  // os óculos na ponta do nariz: lente de cá redonda, a de lá de lado, a haste até a orelha
  const gy = 0.12 + (mood === 'pain' ? 0.06 : 0);
  filLine(ctx, [[0.5, gy - 0.02], [0.02, -0.02]], INK, lw(3)); filLine(ctx, [[0.5, gy - 0.02], [0.02, -0.02]], FIL_C.brass, lw(1.4));
  for (const [x, rx] of [[1.06, 0.1], [0.74, 0.22]]) {
    ctx.beginPath(); ctx.ellipse(x, gy, rx, 0.22, 0, 0, TAU); ctx.fillStyle = 'rgba(214,232,255,0.38)'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = lw(3.7); ctx.stroke(); ctx.strokeStyle = FIL_C.brassHi; ctx.lineWidth = lw(1.7); ctx.stroke();
  }
  filLine(ctx, [[0.64, gy + 0.08], [0.8, gy - 0.12]], 'rgba(255,255,255,0.95)', lw(2));
  ctx.restore();
}

// ---------- a renda entre as mãos ----------
function filHandLace(ctx, S, t) {
  const a = S.hB, b = S.hF, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d < 9 || d > 70) return;
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9 + Math.sin(t * 0.3) * 1.5];
  for (const k of [-0.5, 0.2, 0.9]) {
    const q = [m[0], m[1] + k * 9];
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(q[0], q[1], b[0], b[1]); ctx.strokeStyle = FIL_C.ink; ctx.lineWidth = 2.8; ctx.stroke(); ctx.strokeStyle = FIL_C.linenHi; ctx.lineWidth = 1.4; ctx.stroke();
  }
}

Object.assign(FIL_DEF.look, {
  attach: filLookAttach,
  drawBack(ctx, S, view, env) {
    const ex = view.extra, fr = filFrame(S), F = ex && ex.F;
    if (env && env.M && F && typeof filDrawThreads === 'function') filDrawThreads(ctx, F, env, view);
    ctx.save();
    if (ex) {
      const legs = ex.legs.L.filter(l => l.c), far = legs.filter(l => l.i > 2), near = legs.filter(l => l.i <= 2);
      filLegHalo(ctx, legs);
      for (const l of far) filDrawLeg(ctx, l.c, true);
      filDrawHub(ctx, S, fr);
      for (const l of near) filDrawLeg(ctx, l.c, false);
    }
    ctx.restore();
  },
  drawBody(ctx, S, view) {
    const ex = view.extra, fr = filFrame(S);
    ctx.save();
    // (o braço de trás entra aqui, e não em drawBack: o boneco de base é pintado entre os dois)
    filDrawArm(ctx, S, S.eB, S.hB, S.P[PX.aux] > 1.4 ? 2 : 0, true, ex);
    filDrawShin(ctx, S, S.kB, S.fB, true); filDrawShin(ctx, S, S.kF, S.fF, false);
    if (ex) filDrawSkirt(ctx, ex);
    filDrawBlouse(ctx, S, fr);
    filDrawHead(ctx, S, view);
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    const aux = S.P[PX.aux];
    ctx.save();
    if (aux > 1.4) filHandLace(ctx, S, view.t || 0);
    filDrawArm(ctx, S, S.eF, S.hF, aux > 1.4 ? 2 : aux > 0.4 ? 1 : 0, false, view.extra);
    ctx.restore();
  },
});
