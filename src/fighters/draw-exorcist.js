// Desenho do Monge Exorcista: o tengai (cesto de palha que esconde o rosto, com a fenda dos olhos e o véu de talismã), o
// hábito roxo com a gola branca, o kesa dourado de retalhos costurados, a faixa da cintura, o rosário grande no pescoço,
// as mangas largas, as mãos enfaixadas, as perneiras e as sandálias. O manto, a saia, os talismãs da faixa e as mangas
// compridas são tecido com física (look.cloth); o rosário, as tiras de papel do bastão e o cordão da alma são cordas
// (PhysRope); as almas presas orbitam a cabeça do shakujō (OrbitSwarm) e acendem as argolas: isso é leitura de jogo.
'use strict';

const EX_MALA_N = 13, EX_MALA_LEN = 88, EX_MALA_R = 3.9;
const EX_TAG_N = 5, EX_TAG_LEN = [46, 32];   // tiras de papel presas no bastão (desenhadas atrás do corpo)
const EX_TAG_AT = 0.84;                      // onde as tiras ficam no bastão (0 ponteira, 1 argolas)
const EX_CORD_N = 12, EX_CORD_LEN = 280;     // cordão entre o corpo e a alma solta
const EX_WISP_R = 28;                        // raio da órbita das almas presas

function exFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
function exStaffPt(S, u) { return [lerp(S.butt[0], S.tip[0], u), lerp(S.butt[1], S.tip[1], u)]; }

// ---------- aparelho: o que pende do corpo e do bastão ----------
class ExRig {
  constructor(view) {
    this.view = view;
    this.mala = null;
    this.F = null; this.rings = 0;
    this.wisps = new OrbitSwarm(3, { radius: EX_WISP_R, flat: 0.55, speed: 3.6, hz: 4.5, zeta: 0.6 });
    this.time = 0;
  }
  build(s) {
    this.mala = new PhysRope(EX_MALA_N, EX_MALA_LEN * s, { grav: 1800, damp: 0.965, floor: -3 });
    this.tags = EX_TAG_LEN.map(L => new PhysRope(EX_TAG_N, L * s, { grav: 720, damp: 0.965, floor: -3 }));
    this.cord = new PhysRope(EX_CORD_N, EX_CORD_LEN * s, { grav: 240, damp: 0.95, floor: -8 });
  }
  step(F, T, S, live) {
    const s = S.R.s;
    if (!this.mala) this.build(s);
    this.F = F; this.rings = F.exRing || 0;
    if (live) this.time += DT;
    const R = exFrame(S), w = S.R.tw * 0.62;
    const top = [lerp(S.hip[0], S.neck[0], 1.02), lerp(S.hip[1], S.neck[1], 1.02)];
    this.mala.step([top[0] + R.nx * w, top[1] + R.ny * w], [top[0] - R.nx * w, top[1] - R.ny * w], live);
    if (S.tip && S.butt) {
      const a = exStaffPt(S, EX_TAG_AT);
      this.tags[0].step(a, null, live);
      this.tags[1].step(exStaffPt(S, EX_TAG_AT - 0.03), null, live);
      this.wisps.step(a[0], a[1] - 8, this.time, live);
    }
    this.stepCord(F, live);
  }
  // o cordão sai do peito de quem perdeu a alma e chega nela
  stepCord(F, live) {
    const M = typeof G !== 'undefined' && G.M, P = M && exSpiritOf(M, F);
    this.spirit = P;
    if (!P) { this.cord.ready = false; return; }
    const v = G.views[1 - F.slot];
    if (!v || !v.S) return;
    if (!this.cord.ready) this.cord.reset(P.x, P.y);
    this.cord.step([lerp(v.S.hip[0], v.S.neck[0], 0.6), lerp(v.S.hip[1], v.S.neck[1], 0.6)], [P.x, P.y], live);
  }
  // os baques correm pelo rosário e pelas tiras
  shake(e, power) {
    const d = e.dir || 1;
    if (this.mala) this.mala.kick(e.px, e.py, d * power, -power * 0.5, 180);
    if (this.tags) for (const r of this.tags) r.kick(e.px, e.py, d * power, -power * 0.4, 220);
    this.wisps.kick(e.px, e.py, power * 0.4);
  }
  hit(e, dmg) { this.shake(e, 200 + dmg * 7); }
  recoil(e) { this.shake(e, 160 + (e.dmg || 30) * 3); }
}

// ---------- corpo ----------
// perneiras claras e sandálias de palha
function drawExLegwear(ctx, S, look) {
  const s = S.R.s, lw = S.R.lw;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [k, f] of [['kB', 'fB'], ['kF', 'fF']]) {
    const K = S[k], A = S[f], a = [lerp(K[0], A[0], 0.42), lerp(K[1], A[1], 0.42)];
    ctx.strokeStyle = look.tabi; ctx.lineWidth = lw * 0.86;
    poly(ctx, [a, A]); ctx.stroke();
    // as voltas da faixa
    ctx.strokeStyle = 'rgba(70,50,30,0.5)'; ctx.lineWidth = 1.2;
    const dx = A[0] - a[0], dy = A[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, hw = lw * 0.43;
    for (let u = 0.14; u < 1; u += 0.22) {
      const x = lerp(a[0], A[0], u), y = lerp(a[1], A[1], u);
      poly(ctx, [[x - nx * hw, y - ny * hw], [x + nx * hw + dx / L * 3, y + ny * hw + dy / L * 3]]); ctx.stroke();
    }
    // sandália: uma tábua de palha sob o pé
    const dirF = Math.sign(S.face) || 1;
    ctx.strokeStyle = look.sandal; ctx.lineWidth = 4.2 * s;
    poly(ctx, [[A[0] - dirF * 7 * s, A[1] + 3 * s], [A[0] + dirF * 12 * s, A[1] + 3 * s]]); ctx.stroke();
  }
  ctx.restore();
}

// calça escura do hábito: coxa e começo da canela (a perneira cobre o resto); o corpo preto do boneco fica só por baixo
function drawExPants(ctx, S, look) {
  const C = look.robe2, lw = S.R.lw * 1.04;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.dark;
  for (const [k, f] of [['kB', 'fB'], ['kF', 'fF']]) {
    const K = S[k], A = S[f];
    strokeLine(ctx, [S.hip, K, [lerp(K[0], A[0], 0.46), lerp(K[1], A[1], 0.46)]], lw);
  }
  ctx.restore();
}
// o antebraço vestido: a manga vai até perto do pulso, por cima do braço preto
function drawExForearm(ctx, S, e, h, color) {
  const E = S[e], H = S[h];
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color;
  strokeLine(ctx, [S.sh, E, [lerp(E[0], H[0], 0.72), lerp(E[1], H[1], 0.72)]], S.R.lw * 1.06);
  ctx.restore();
}

// hábito: tronco roxo, gola branca cruzada, faixa da cintura com as pontas douradas
function drawExTorso(ctx, S, look) {
  const R = S.R, s = R.s, F = exFrame(S), hip = S.hip, neck = S.neck, C = look.robe2, w = R.tw * 0.86;
  const t0 = [hip[0] - F.ux * 4 * s, hip[1] - F.uy * 4 * s], t1 = [lerp(hip[0], neck[0], 1.02), lerp(hip[1], neck[1], 1.02)];
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = C.base;
  poly(ctx, [[t0[0] - F.nx * w * 1.12, t0[1] - F.ny * w * 1.12], [t1[0] - F.nx * w * 0.96, t1[1] - F.ny * w * 0.96], [t1[0] + F.nx * w * 0.96, t1[1] + F.ny * w * 0.96], [t0[0] + F.nx * w * 1.12, t0[1] + F.ny * w * 1.12]]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.hem; ctx.lineWidth = 1.5; ctx.stroke();
  // lado das costas na sombra
  ctx.fillStyle = C.dark;
  poly(ctx, [[t0[0] - F.nx * w * 1.12, t0[1] - F.ny * w * 1.12], [t1[0] - F.nx * w * 0.96, t1[1] - F.ny * w * 0.96], [t1[0] - F.nx * w * 0.28, t1[1] - F.ny * w * 0.28], [t0[0] - F.nx * w * 0.42, t0[1] - F.ny * w * 0.42]]);
  ctx.closePath(); ctx.fill();
  // gola branca em V (o lado da frente por cima)
  const chest = [lerp(hip[0], neck[0], 0.46), lerp(hip[1], neck[1], 0.46)];
  ctx.lineCap = 'butt';
  ctx.strokeStyle = C.inner; ctx.lineWidth = 5.4 * s;
  poly(ctx, [[t1[0] - F.nx * w * 0.62, t1[1] - F.ny * w * 0.62], [chest[0] + F.nx * 3 * s, chest[1] + F.ny * 3 * s]]); ctx.stroke();
  poly(ctx, [[t1[0] + F.nx * w * 0.72, t1[1] + F.ny * w * 0.72], [chest[0] - F.nx * 2 * s, chest[1] - F.ny * 2 * s]]); ctx.stroke();
  ctx.restore();
}

// kesa: faixa larga de retalhos dourados, do ombro da frente até o lado de trás da cintura, com as costuras
function drawExKesa(ctx, S, look) {
  const R = S.R, s = R.s, F = exFrame(S), hip = S.hip, neck = S.neck, C = look.robe2, w = R.tw * 0.86;
  const a = [neck[0] + F.nx * w * 0.5 + F.ux * 3 * s, neck[1] + F.ny * w * 0.5 + F.uy * 3 * s];
  const b = [hip[0] - F.nx * w * 0.86 + F.ux * 4 * s, hip[1] - F.ny * w * 0.86 + F.uy * 4 * s];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ex = dx / L, ey = dy / L, px = -ey, py = ex, hw = 8.6 * s;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = C.kesa;
  poly(ctx, [[a[0] + px * hw, a[1] + py * hw], [b[0] + px * hw, b[1] + py * hw], [b[0] - px * hw, b[1] - py * hw], [a[0] - px * hw, a[1] - py * hw]]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.kesaLo; ctx.lineWidth = 1.5; ctx.stroke();
  // retalhos alternados e costuras atravessadas
  const n = 4;
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n;
    if (i % 2) {
      ctx.fillStyle = C.kesaHi;
      const p0 = [lerp(a[0], b[0], u0), lerp(a[1], b[1], u0)], p1 = [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1)];
      poly(ctx, [[p0[0] + px * hw * 0.82, p0[1] + py * hw * 0.82], [p1[0] + px * hw * 0.82, p1[1] + py * hw * 0.82], [p1[0] - px * hw * 0.82, p1[1] - py * hw * 0.82], [p0[0] - px * hw * 0.82, p0[1] - py * hw * 0.82]]);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = C.stitch; ctx.lineWidth = 1.2;
    const q = [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1)];
    poly(ctx, [[q[0] + px * hw, q[1] + py * hw], [q[0] - px * hw, q[1] - py * hw]]); ctx.stroke();
  }
  // argola de metal no ombro, que segura o kesa
  ctx.strokeStyle = '#6b4c10'; ctx.lineWidth = 3.4 * s;
  ctx.beginPath(); ctx.arc(a[0], a[1], 5.2 * s, 0, TAU); ctx.stroke();
  ctx.strokeStyle = C.kesaHi; ctx.lineWidth = 1.7 * s;
  ctx.beginPath(); ctx.arc(a[0], a[1], 5.2 * s, 0, TAU); ctx.stroke();
  ctx.restore();
}

// faixa da cintura (por cima da saia e do kesa)
function drawExBelt(ctx, S, look) {
  const R = S.R, s = R.s, F = exFrame(S), hip = S.hip, C = look.robe2, hw = R.tw * 0.98;
  const ox = F.ux * 10 * s, oy = F.uy * 10 * s;
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = C.belt; ctx.lineWidth = 9 * s;
  poly(ctx, [[hip[0] + ox - F.nx * hw, hip[1] + oy - F.ny * hw], [hip[0] + ox + F.nx * hw, hip[1] + oy + F.ny * hw]]); ctx.stroke();
  ctx.strokeStyle = C.belt2; ctx.lineWidth = 1.8 * s;
  poly(ctx, [[hip[0] + ox - F.nx * hw + F.ux * 3 * s, hip[1] + oy - F.ny * hw + F.uy * 3 * s], [hip[0] + ox + F.nx * hw + F.ux * 3 * s, hip[1] + oy + F.ny * hw + F.uy * 3 * s]]); ctx.stroke();
  ctx.restore();
}

// rosário: contas escuras com brilho, as maiores em vermelho
function drawExMala(ctx, ex, look, shift) {
  if (!ex.mala) return;
  const M = look.mala, P = ex.mala.pts;
  for (let i = 1; i < P.length - 1; i++) {
    const big = i === (P.length >> 1), r = (big ? EX_MALA_R * 1.5 : EX_MALA_R);
    ctx.fillStyle = big ? M.big : M.bead;
    ctx.strokeStyle = '#120a04'; ctx.lineWidth = 1;
    circle(ctx, P[i][0] + shift, P[i][1], r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = M.hi;
    circle(ctx, P[i][0] + shift - r * 0.32, P[i][1] - r * 0.32, r * 0.3); ctx.fill();
  }
}

// marcas vermelhas nos talismãs da faixa: acompanham o miolo do papel com física
function drawExPaperMarks(ctx, view) {
  ctx.save();
  ctx.lineCap = 'butt';
  for (const cl of view.cloths) {
    if (!cl.cfg.paper || !cl.ready) continue;
    const a = cl.column(0, view.shakeX || 0), b = cl.column(cl.cols - 1, view.shakeX || 0);
    const mid = a.map((p, i) => [(p[0] + b[i][0]) / 2, (p[1] + b[i][1]) / 2]);
    ctx.strokeStyle = '#b3202a'; ctx.lineWidth = 1.7;
    poly(ctx, mid.slice(0, -1)); ctx.stroke();
    if (mid[1]) {
      const dx = b[1][0] - a[1][0], dy = b[1][1] - a[1][1];
      poly(ctx, [[mid[1][0] - dx * 0.3, mid[1][1] - dy * 0.3], [mid[1][0] + dx * 0.3, mid[1][1] + dy * 0.3]]); ctx.stroke();
    }
  }
  ctx.restore();
}

// tengai: o cesto de palha que cobre a cabeça inteira. Trama em duas direções, aba escura, fenda com os olhos e um
// talismã pendurado na frente da boca
function drawExTengai(ctx, S, look, heat, t) {
  const H = S.head, hr = S.R.hr, T = look.tengai, f = Math.sign(S.face) || 1;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  { const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d; }
  const fa = Math.max(0.42, Math.abs(S.face)), nx = -uy * f, ny = ux * f;
  const P = (a, b) => [H[0] + nx * a * hr + ux * b * hr, H[1] + ny * a * hr + uy * b * hr];
  const outline = catmullPts([P(-1.3, -1.12), P(-1.26, -0.2), P(-1.02, 0.66), P(-0.46, 1.2), P(0.46, 1.2), P(1.02, 0.66), P(1.26, -0.2), P(1.3, -1.12)], 3);
  const closing = [P(0.66, -1.36), P(-0.66, -1.36)];
  ctx.save();
  ctx.lineJoin = 'round';
  // volume
  ctx.fillStyle = T.straw;
  poly(ctx, outline.concat(closing)); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.clip();
  // o lado de trás fica na sombra
  ctx.fillStyle = 'rgba(70,40,14,0.28)';
  poly(ctx, [P(-1.6, -1.6), P(-1.6, 1.5), P(-0.28, 1.5), P(-0.4, -1.6)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,190,0.26)';
  poly(ctx, [P(0.34, 1.3), P(0.92, 0.8), P(1.1, -0.2), P(0.6, -0.2)]); ctx.closePath(); ctx.fill();
  // trama: fileiras curvas e nervuras descendo do topo
  ctx.strokeStyle = T.lo; ctx.lineWidth = 1.1;
  for (let b = -1.1; b < 1.2; b += 0.24) {
    const k = Math.sqrt(Math.max(0.02, 1.25 - b * b * 0.72)) * 1.15;
    poly(ctx, [P(-k, b - 0.05), P(-k * 0.5, b + 0.04), P(0, b + 0.07), P(k * 0.5, b + 0.04), P(k, b - 0.05)]); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,60,24,0.5)'; ctx.lineWidth = 1;
  for (let a = -1.25; a <= 1.3; a += 0.25) { poly(ctx, [P(a * 0.34, 1.26), P(a, -1.36)]); ctx.stroke(); }
  // aba escura embaixo
  ctx.fillStyle = T.rim;
  poly(ctx, [P(-1.5, -1.5), P(-1.5, -0.98), P(1.5, -0.98), P(1.5, -1.5)]); ctx.closePath(); ctx.fill();
  // a fenda dos olhos, sempre virada para a frente
  const e0 = 0.08 * fa, e1 = 1.2;
  ctx.fillStyle = T.ink;
  poly(ctx, [P(e0, 0.34), P(e1, 0.3), P(e1, 0.02), P(e0, -0.02)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = heat > 0.2 ? '#fff4c8' : T.eye;
  for (const a of [0.46, 0.92]) {
    const c = P(a, 0.15);
    ctx.beginPath(); ctx.ellipse(c[0], c[1], 3.2, 1.7, Math.atan2(ny, nx), 0, TAU); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = T.ink; ctx.lineWidth = 1.9;
  poly(ctx, outline.concat(closing)); ctx.closePath(); ctx.stroke();
  // talismã pendurado à frente da boca
  const a = 0.66, sway = Math.sin(t * 2.4) * 0.05;
  const pts = [P(a - 0.26, -0.1), P(a + 0.26, -0.1), P(a + 0.3 + sway, -1.14), P(a - 0.22 + sway, -1.14)];
  ctx.fillStyle = '#f2e8cc'; ctx.strokeStyle = '#8a6a24'; ctx.lineWidth = 1.2;
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#b3202a'; ctx.lineWidth = 2.1; ctx.lineCap = 'butt';
  poly(ctx, [P(a + sway * 0.3, -0.2), P(a + sway, -1.0)]); ctx.stroke();
  ctx.lineWidth = 1.5;
  for (const b of [-0.42, -0.72]) { poly(ctx, [P(a - 0.15, b), P(a + 0.17, b)]); ctx.stroke(); }
  ctx.restore();
}

// manga curta por cima do braço (o pano solto da manga é o tecido com física)
function drawExUpperSleeve(ctx, S, e, color, edge) {
  const R = S.R, s = R.s, sh = S.sh, el = S[e];
  const dx = el[0] - sh[0], dy = el[1] - sh[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const w0 = R.lw * 0.86, w1 = R.lw * 1.2;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = color;
  poly(ctx, [[sh[0] + nx * w0, sh[1] + ny * w0 - 2 * s], [el[0] + nx * w1, el[1] + ny * w1], [el[0] - nx * w1, el[1] - ny * w1], [sh[0] - nx * w0, sh[1] - ny * w0 - 2 * s]]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.stroke();
  // o ombro arredondado
  ctx.beginPath(); ctx.arc(sh[0], sh[1] - 2 * s, w0 * 1.04, 0, TAU); ctx.fill();
  ctx.restore();
}

// mão enfaixada, com o fio de contas no pulso
function drawExHand(ctx, S, h, e, look) {
  const s = S.R.s, H = S[h], E = S[e];
  ctx.save();
  ctx.fillStyle = look.tabi; ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 1.2;
  circle(ctx, H[0], H[1], 6.2 * s); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,50,30,0.55)'; ctx.lineWidth = 1;
  poly(ctx, [[H[0] - 5 * s, H[1] - 1.5 * s], [H[0] + 5 * s, H[1] + 1.5 * s]]); ctx.stroke();
  const dx = E[0] - H[0], dy = E[1] - H[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const cx = H[0] + ux * 11 * s, cy = H[1] + uy * 11 * s;
  ctx.fillStyle = look.mala.bead;
  for (let i = 0; i < 5; i++) {
    const a = (i / 4 - 0.5) * 8 * s;
    circle(ctx, cx - uy * a, cy + ux * a, 2.3 * s); ctx.fill();
  }
  ctx.restore();
}

// ---------- o bastão: tiras, argolas acesas e almas presas ----------
function drawExTags(ctx, ex, shift) {
  if (!ex.tags) return;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  ex.tags.forEach((rope, k) => {
    if (!rope.ready) return;
    const P = rope.pts.map(p => [p[0] + shift, p[1]]);
    ctx.strokeStyle = '#6e5420'; ctx.lineWidth = 8.4 - k;
    poly(ctx, P); ctx.stroke();
    ctx.strokeStyle = k ? '#e8dcb8' : '#f2e8cc'; ctx.lineWidth = 6.6 - k;
    poly(ctx, P); ctx.stroke();
    ctx.strokeStyle = '#b3202a'; ctx.lineWidth = 1.5;
    poly(ctx, P.slice(1, -1)); ctx.stroke();
  });
  ctx.restore();
}

// uma alma presa: chama violeta com contorno de tinta, para aparecer em cenário claro
function drawExWisp(ctx, x, y, r, t, seed) {
  const sway = Math.sin(t * 7 + seed * 2.1) * r * 0.3;
  ctx.fillStyle = '#6d2bd0'; ctx.strokeStyle = '#1c0838'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - r, y + r * 0.2);
  ctx.quadraticCurveTo(x - r * 0.9, y - r * 0.9, x + sway, y - r * 2);
  ctx.quadraticCurveTo(x + r * 0.9, y - r * 0.9, x + r, y + r * 0.2);
  ctx.arc(x, y + r * 0.2, r, 0, Math.PI);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efe0ff';
  circle(ctx, x - r * 0.32, y, r * 0.2); ctx.fill();
  circle(ctx, x + r * 0.32, y, r * 0.2); ctx.fill();
}
function drawExWisps(ctx, ex, S, front, t) {
  if (!ex.rings || !S.tip) return;
  for (const q of ex.wisps.items) {
    if (q.i >= ex.rings || (q.depth >= 0) !== front) continue;
    drawExWisp(ctx, q.x + (ex.view.shakeX || 0), q.y, (5.4 + q.depth) * S.R.s, t, q.i);
  }
}
// a cada alma presa, uma argola do bastão fica incandescente
function drawExLitRings(ctx, ex, S, t) {
  if (!ex.rings || !S.tip) return;
  const s = S.R.s, a = exStaffPt(S, 0.94), pulse = 0.7 + 0.3 * Math.sin(t * 6);
  ctx.save();
  for (let i = 0; i < ex.rings; i++) {
    const ang = i * TAU / EX_RING_MAX + t * 0.8, x = a[0] + Math.cos(ang) * 13 * s, y = a[1] + Math.sin(ang) * 13 * s + 6 * s;
    ctx.strokeStyle = '#3a0d6a'; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.arc(x, y, 5.6 * s, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(232,200,255,${pulse})`; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(x, y, 5.6 * s, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

// leitura de jogo, ao lado do medidor: a alma solta, o tempo do selo ou as argolas
function exHudLabel(M, F, O) {
  if (F.char !== 'exorcist') return null;
  const P = exSpiritOf(M, F);
  if (P) return { text: P.t < EX_SPIRIT_ARM ? 'ALMA SAINDO' : 'ALMA SOLTA: PEGUE!', color: '#e2c4ff' };
  const n = F.exRing || 0;
  if (O && O.sealT > 0) return { text: `SELADO ${(O.sealT / 60).toFixed(1)}s · ARGOLAS ${n}/${EX_RING_MAX}`, color: '#ffe39a' };
  return { text: `ARGOLAS ${n}/${EX_RING_MAX}`, color: n ? '#e2c4ff' : '#d8c7a0' };
}
// as três argolas, numa fileira logo abaixo do medidor
function exHudDraw(ctx, M, F, B) {
  const K = B.K, r = 7 * K, y = B.y + B.h + 13 * K, n = F.exRing || 0;
  for (let i = 0; i < EX_RING_MAX; i++) {
    const x = B.side === 0 ? B.x + 8 * K + i * 20 * K : B.x + B.w - 8 * K - i * 20 * K;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 5 * K;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = i < n ? '#c58cff' : 'rgba(216,199,160,0.5)'; ctx.lineWidth = 2.6 * K;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    if (i < n) { ctx.fillStyle = '#6d2bd0'; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, TAU); ctx.fill(); }
  }
}

Object.assign(CHAR_DEFS.exorcist.look, {
  attach(view) { return new ExRig(view); },
  hudLabel: exHudLabel,
  hudDraw: exHudDraw,
  drawBack(ctx, S, view, env) {
    const ex = view.extra;
    if (ex) {
      drawExWisps(ctx, ex, S, false, env.time);
      if (S.tip) drawExTags(ctx, ex, view.shakeX || 0);
    }
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    drawExUpperSleeve(ctx, S, 'eB', this.robe2.dark, this.robe2.hem);
    ctx.restore();
  },
  // sobre o boneco: calça, perneiras, saia e talismãs (a saia passa por cima das pernas), braço de trás, tronco, kesa, rosário e o cesto
  drawBody(ctx, S, view, env) {
    const shift = view.shakeX || 0, heat = clamp(S.P[PX.glow], 0, 1), vis = S.P[PX.vis];
    ctx.save();
    ctx.globalAlpha = vis;
    drawExPants(ctx, S, this);
    drawExLegwear(ctx, S, this);
    for (const cl of view.cloths) if (cl.cfg.layer === 'manual') drawCloth(ctx, cl, shift, vis);
    ctx.globalAlpha = vis;
    drawExPaperMarks(ctx, view);
    drawExForearm(ctx, S, 'eB', 'hB', this.robe2.dark);
    drawExHand(ctx, S, 'hB', 'eB', this);
    drawExTorso(ctx, S, this);
    drawExKesa(ctx, S, this);
    drawExBelt(ctx, S, this);
    if (view.extra) drawExMala(ctx, view.extra, this, shift);
    drawExTengai(ctx, S, this, heat, env.time);
    ctx.restore();
  },
  drawFront(ctx, S, view, env) {
    const ex = view.extra, shift = view.shakeX || 0, vis = S.P[PX.vis];
    ctx.save();
    ctx.globalAlpha = vis;
    drawExForearm(ctx, S, 'eF', 'hF', this.robe2.sleeve);
    drawExUpperSleeve(ctx, S, 'eF', this.robe2.sleeve, this.robe2.hem);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'sleeve') drawCloth(ctx, cl, shift, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    drawExHand(ctx, S, 'hF', 'eF', this);
    if (ex && S.tip) {
      drawExLitRings(ctx, ex, S, env.time);
      drawExWisps(ctx, ex, S, true, env.time);
    }
    ctx.restore();
  },
});
