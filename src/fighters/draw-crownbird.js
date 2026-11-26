// Crown: a ave de sombra (corpo opaco com contorno, asas de dois ossos cujas penas atrasam atrás do bater, cauda em corda), as
// formas da telecinese (orbe, tentáculo, asa cortante, mão de sombra), os destroços do chão e em órbita, o fio que segura o
// preso e a barra da Contenção na HUD. Tudo é forma opaca com contorno de tinta: precisa aparecer em palco claro.
'use strict';

const CRW_PRIM_N = 7;          // penas da ponta da asa
const CRW_SEC_N = 5;           // penas do braço da asa
const CRW_FEATHER_LAG = 0.2;   // o quanto a pena segue a asa por quadro
const CRW_ARM1 = 38, CRW_ARM2 = 40;

// pena: folha afinada, em coordenadas locais (base na origem, ponta em +x)
function crwQuill(ctx, x, y, a, L, w) {
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, mx = x + c * L * 0.55, my = y + s * L * 0.55;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx + nx * w, my + ny * w, x + c * L, y + s * L);
  ctx.quadraticCurveTo(mx - nx * w * 0.5, my - ny * w * 0.5, x, y);
  ctx.closePath();
}

class CrwBird {
  constructor(size = 1) {
    this.size = size; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.ready = false;
    this.phase = Math.random() * TAU; this.ang = 0; this.face = 1;
    this.lagN = new Float32Array(CRW_PRIM_N); this.lagF = new Float32Array(CRW_PRIM_N);
    this.wing = 0; this.wingV = 0; this.rimW = 1.5;
    this.tail = new PhysRope(5, 60 * size, { grav: 300, damp: 0.92, floor: 1e6 });
  }
  // (tx, ty) é onde a ave deve estar; k é a pressa de chegar
  step(tx, ty, live, k = 0.3) {
    if (!this.ready) { this.x = tx; this.y = ty; this.vx = this.vy = 0; this.ready = true; this.tail.ready = false; }
    if (!live) { this.tailStep(false); return; }
    const nx = lerp(this.x, tx, k), ny = lerp(this.y, ty, k);
    this.vx = (nx - this.x) / DT; this.vy = (ny - this.y) / DT;
    this.x = nx; this.y = ny;
    this.advance();
  }
  // a própria simulação move a ave: só o corpo acompanha
  follow(x, y, vx, vy, live) {
    if (!this.ready) { this.x = x; this.y = y; this.ready = true; this.tail.ready = false; }
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    if (live) this.advance(); else this.tailStep(false);
  }
  advance() {
    const sp = Math.hypot(this.vx, this.vy);
    if (Math.abs(this.vx) > 40) this.face = Math.sign(this.vx);
    const want = sp > 60 ? Math.atan2(this.vy, Math.abs(this.vx)) : 0;
    this.ang += (clamp(want, -1.1, 1.3) - this.ang) * 0.14;
    // mergulhando, as asas fecham; devagar, batem com força
    const diving = sp > 1100;
    this.phase += diving ? 0.08 : 0.2 + clamp(sp / 2400, 0, 0.2);
    const target = diving ? 0.95 : Math.sin(this.phase);
    this.wingV += (target - this.wing) * 0.34; this.wingV *= 0.62;
    this.wing += this.wingV;
    for (let i = 0; i < CRW_PRIM_N; i++) {
      const k = CRW_FEATHER_LAG + (CRW_PRIM_N - i) * 0.03;
      this.lagN[i] += (this.wing - this.lagN[i]) * k;
      this.lagF[i] += (this.wing - this.lagF[i]) * (k * 0.9);
    }
    this.tailStep(true);
  }
  tailStep(live) {
    const c = Math.cos(this.ang) * this.face, s = Math.sin(this.ang);
    this.tail.step([this.x - c * 18 * this.size, this.y - s * 18 * this.size], null, live);
  }
  // o = { alpha, scale, ink, fill, rim, eye }; desenhada em unidades do mundo
  draw(ctx, o = {}) {
    if (!this.ready) return;
    this.rimW = o.rimW || 1.5;
    const k = (o.scale || 1) * this.size, ink = o.ink || '#07030f', fill = o.fill || '#1a0b33', fill2 = o.fill2 || '#2a1458', rim = o.rim || '#9a63ff', eye = o.eye || '#f3eaff';
    ctx.save();
    ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // cauda em corda: três penas longas que atrasam
    const tail = this.tail.pts;
    if (this.tail.ready) {
      for (const d of [-9, 0, 9]) {
        const pts = catmullPts(tail.map((p, i) => [p[0], p[1] + d * (i / 4) * k]), 2);
        ctx.fillStyle = ink; taper(ctx, pts, 12 * k, 3 * k); ctx.fill();
        ctx.fillStyle = d ? fill : fill2; taper(ctx, pts, 8.4 * k, 1.4 * k); ctx.fill();
      }
    }
    ctx.translate(this.x, this.y);
    ctx.scale(this.face * k, k);
    ctx.rotate(this.ang);
    this.drawWing(ctx, this.lagF, -7, 0.86, ink, '#0e0620', rim, false);
    this.drawBody(ctx, ink, fill, fill2, rim, eye);
    this.drawWing(ctx, this.lagN, 4, 1, ink, fill, rim, true);
    ctx.restore();
  }
  // asa em dois ossos: sobe e desce pelo ombro; as penas da ponta atrasam
  drawWing(ctx, lag, x0, sz, ink, fill, rim, near) {
    const w = this.wing, a1 = -0.5 - w * 1.05, a2 = a1 + 0.72 + Math.max(0, w) * 0.36;
    const sx = 6 + x0 * 0.3, sy = -8 + x0 * 0.3;
    const ex = sx + Math.cos(a1 + Math.PI) * -CRW_ARM1 * sz * 0.3 - CRW_ARM1 * sz * 0.2, ey = sy + Math.sin(a1) * CRW_ARM1 * sz;
    const wx = ex - Math.cos(a2 - 0.4) * CRW_ARM2 * sz * 0.5, wy = ey + Math.sin(a2 - 1.2) * CRW_ARM2 * sz;
    // leque das penas da ponta
    const feathers = [];
    for (let i = 0; i < CRW_PRIM_N; i++) {
      const u = i / (CRW_PRIM_N - 1), l = (lag[i] - w) * 1.9;
      const a = Math.PI + 0.52 - u * 1.26 + a2 * 0.55 + l;
      feathers.push([wx, wy, a, (70 - u * 20) * sz, 12 * sz]);
    }
    const secs = [];
    for (let i = 0; i < CRW_SEC_N; i++) {
      const u = (i + 0.5) / CRW_SEC_N, bx = lerp(wx, sx, u), by = lerp(wy, sy, u);
      secs.push([bx, by, Math.PI + 0.74 + u * 0.3 + a1 * 0.2, (44 + u * 8) * sz, 11 * sz]);
    }
    const all = secs.concat(feathers);
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink; ctx.lineWidth = 3.6;
    for (const q of all) { crwQuill(ctx, q[0], q[1], q[2], q[3], q[4]); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = fill;
    for (const q of all) { crwQuill(ctx, q[0], q[1], q[2], q[3] - 2, q[4] * 0.8); ctx.fill(); }
    if (near) {
      ctx.strokeStyle = rim; ctx.lineWidth = this.rimW;
      for (const q of feathers) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + Math.cos(q[2]) * q[3] * 0.86, q[1] + Math.sin(q[2]) * q[3] * 0.86); ctx.stroke(); }
    }
    // o osso da asa, por cima
    ctx.strokeStyle = ink; ctx.lineWidth = 10 * sz;
    poly(ctx, [[sx, sy], [ex, ey], [wx, wy]]); ctx.stroke();
    ctx.strokeStyle = fill; ctx.lineWidth = 6.6 * sz;
    poly(ctx, [[sx, sy], [ex, ey], [wx, wy]]); ctx.stroke();
    if (near) { ctx.strokeStyle = rim; ctx.lineWidth = this.rimW * 1.2; poly(ctx, [[sx, sy - 2.6], [ex, ey - 2.6], [wx, wy - 2.6]]); ctx.stroke(); }
  }
  drawBody(ctx, ink, fill, fill2, rim, eye) {
    ctx.beginPath();
    ctx.moveTo(38, -13);
    ctx.quadraticCurveTo(26, -28, 12, -20);
    ctx.quadraticCurveTo(-12, -18, -32, 2);
    ctx.quadraticCurveTo(-10, 16, 16, 8);
    ctx.quadraticCurveTo(30, 4, 38, -6);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = fill2; ctx.beginPath(); ctx.ellipse(6, -3, 15, 7, -0.2, 0, TAU); ctx.fill();
    // bico
    ctx.fillStyle = '#d9d4ea'; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(35, -17); ctx.quadraticCurveTo(50, -14, 58, -4); ctx.quadraticCurveTo(46, -7, 36, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    // olho aceso
    ctx.fillStyle = rim; ctx.beginPath(); ctx.ellipse(27, -15, 5.4, 3.8, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = eye; ctx.beginPath(); ctx.ellipse(27.5, -15, 3.6, 2.3, 0.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(12, -19); ctx.quadraticCurveTo(-10, -16, -28, 1); ctx.stroke();
  }
}

// ---------- formas da telecinese ----------
function drawCrwOrb(ctx, x, y, r, t, look) {
  ctx.fillStyle = look.ink; circle(ctx, x, y, r + 2.4); ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, '#5b2fb4'); g.addColorStop(0.55, look.energy); g.addColorStop(1, '#0a0418');
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = look.energyHi; ctx.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) {
    const a = t * (2.2 + i * 0.6) + i * 2.1;
    ctx.beginPath(); ctx.arc(x, y, r * 0.98, a, a + 1.1); ctx.stroke();
  }
  ctx.fillStyle = look.energyHot; circle(ctx, x - r * 0.2, y - r * 0.2, Math.max(1, r * 0.2)); ctx.fill();
}

// tentáculo: fita ondulante, escura, com contorno e veio claro
function crwTendrilPts(a, b, t, amp, seed = 0) {
  const pts = [], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(5, Math.round(L / 14));
  for (let i = 0; i <= n; i++) {
    const u = i / n, w = Math.sin(u * Math.PI) * amp;
    const o = Math.sin(u * 8 - t * 9 + seed) * w + Math.sin(u * 15 + t * 5 + seed) * w * 0.32;
    pts.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o]);
  }
  return pts;
}
function drawCrwTendril(ctx, a, b, t, look, w0 = 13, w1 = 4, amp = 9, seed = 0) {
  const pts = crwTendrilPts(a, b, t, amp, seed);
  ctx.fillStyle = look.ink; taper(ctx, pts, w0 + 4, w1 + 3.4); ctx.fill();
  ctx.fillStyle = look.energy; taper(ctx, pts, w0, w1); ctx.fill();
  ctx.strokeStyle = look.energyHi; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  poly(ctx, pts); ctx.stroke();
}
// garra pequena na ponta do tentáculo
function drawCrwClawTip(ctx, x, y, a, r, look) {
  for (const d of [-0.7, 0, 0.7]) {
    const c = Math.cos(a + d), s = Math.sin(a + d);
    crwQuill(ctx, x, y, a + d, r * 1.5, r * 0.34);
    ctx.fillStyle = look.ink; ctx.fill(); ctx.strokeStyle = look.ink; ctx.lineWidth = 3; ctx.stroke();
    crwQuill(ctx, x, y, a + d, r * 1.4, r * 0.24);
    ctx.fillStyle = look.energy; ctx.fill();
    ctx.fillStyle = look.energyHot; circle(ctx, x + c * r * 1.2, y + s * r * 1.2, 1.4); ctx.fill();
  }
}

// asa cortante: leque de penas do tamanho do golpe, da mão até a energia
function drawCrwBladeWing(ctx, a, b, t, heat, look) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = 6;
  const qs = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), sp = (u - 0.5) * (0.5 + heat * 0.34), l = L * (0.68 + 0.38 * (1 - Math.abs(u - 0.68)));
    qs.push([a[0], a[1], ang + sp, l, Math.max(7, L * 0.09)]);
  }
  ctx.fillStyle = look.ink; ctx.strokeStyle = look.ink; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  for (const q of qs) { crwQuill(ctx, q[0], q[1], q[2], q[3], q[4]); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = look.energy;
  for (const q of qs) { crwQuill(ctx, q[0], q[1], q[2], q[3] - 2, q[4] * 0.74); ctx.fill(); }
  ctx.strokeStyle = look.energyHi; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (const q of qs) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + Math.cos(q[2]) * q[3] * 0.9, q[1] + Math.sin(q[2]) * q[3] * 0.9); ctx.stroke(); }
  void t;
}

// mão de sombra: palma, quatro dedos e o polegar, apontando de a para b. Fecha conforme `grip` (0 aberta, 1 punho)
function drawCrwShadowHand(ctx, x, y, ang, size, grip, t, look) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang); ctx.scale(size, size);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const fingers = [[-16, -0.36, 30], [-5, -0.1, 37], [7, 0.1, 35], [17, 0.34, 27]];
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-20, -18); ctx.quadraticCurveTo(0, -26, 17, -20); ctx.quadraticCurveTo(25, 0, 17, 20); ctx.quadraticCurveTo(0, 26, -20, 18); ctx.quadraticCurveTo(-30, 0, -20, -18); ctx.closePath();
  };
  // contorno: dedos e palma juntos, em tinta
  const finger = (i, inkOn) => {
    const [y0, sp, L] = fingers[i], k = 1 - grip * 0.52, a = sp * (1 - grip * 0.8), x1 = 14 + Math.cos(a) * L * k, y1 = y0 + Math.sin(a) * L * k;
    const x2 = x1 + Math.cos(a + grip * 1.2 * Math.sign(y0 + 1)) * 12, y2 = y1 + Math.sin(a + grip * 1.2 * Math.sign(y0 + 1)) * 12;
    ctx.lineWidth = inkOn ? 13.5 : 8.6;
    poly(ctx, [[12, y0 * 0.8], [x1, y1], [x2, y2]]); ctx.stroke();
    return [x2, y2];
  };
  const thumbAt = () => {
    const a = 1.1 - grip * 0.5;
    return [[-8, 16], [-8 + Math.cos(a) * 24, 16 + Math.sin(a) * 24], [-8 + Math.cos(a - 0.5) * 36, 16 + Math.sin(a - 0.5) * 36]];
  };
  ctx.strokeStyle = look.ink;
  for (let i = 0; i < 4; i++) finger(i, true);
  ctx.lineWidth = 12.5; poly(ctx, thumbAt()); ctx.stroke();
  path(); ctx.fillStyle = look.ink; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = look.energy;
  const tips = [];
  for (let i = 0; i < 4; i++) tips.push(finger(i, false));
  ctx.lineWidth = 7.8; poly(ctx, thumbAt()); ctx.stroke();
  const g = ctx.createRadialGradient(0, -4, 2, 0, 0, 28);
  g.addColorStop(0, '#54289f'); g.addColorStop(0.7, look.energy); g.addColorStop(1, '#0b0519');
  path(); ctx.fillStyle = g; ctx.fill();
  // nós dos dedos e veios
  ctx.strokeStyle = look.energyHi; ctx.lineWidth = 1.7;
  for (let i = 0; i < 4; i++) { const [y0] = fingers[i]; ctx.beginPath(); ctx.moveTo(-8, y0 * 0.5); ctx.lineTo(12, y0 * 0.8); ctx.stroke(); }
  ctx.fillStyle = look.energyHot;
  for (const p of tips) { ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = look.energyHot; ctx.beginPath(); ctx.ellipse(-2, 0, 4 + Math.sin(t * 7) * 1.1, 2.4, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// a energia da mão: a forma vem de `aux`
function drawCrwEnergy(ctx, S, ex, env, look) {
  if (!S.sigil || ex.sAlpha < 0.02 || S.P[PX.vis] < 0.1) return;
  const t = env.time, a = S.hF, b = S.sigil, heat = ex.heat, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.save();
  ctx.globalAlpha = ex.sAlpha * Math.min(1, S.P[PX.vis] * 1.4);
  if (ex.aux === 1) {
    drawCrwTendril(ctx, a, b, t, look, 12 + heat * 3, 4, 8 + heat * 4);
    drawCrwClawTip(ctx, b[0], b[1], ang, 12 + heat * 5, look);
  } else if (ex.aux === 2) {
    drawCrwBladeWing(ctx, a, [a[0] + Math.cos(ang) * Math.max(L, 40), a[1] + Math.sin(ang) * Math.max(L, 40)], t, heat, look);
  } else if (ex.aux === 3) {
    if (L > 24) drawCrwTendril(ctx, a, b, t, look, 15, 15, 5);
    const grip = S.P[PX.pl] < 50 ? 0.7 : clamp(1 - heat, 0, 0.6);
    drawCrwShadowHand(ctx, b[0], b[1], ang, clamp(0.66 + L / 200 + heat * 0.2, 0.6, 1.24), grip, t, look);
  } else if (ex.aux === 4) {
    if (L > 20) drawCrwTendril(ctx, a, b, t, look, 7, 2, 5);
    ex.bird.draw(ctx, { scale: 0.9 + heat * 0.25 });
  } else {
    drawCrwOrb(ctx, b[0], b[1], 6 + 8 * heat, t, look);
  }
  ctx.restore();
}

// ---------- destroços ----------
const CRW_PIECE_PTS = [
  [[-24, 8], [-20, -10], [-6, -17], [14, -13], [24, -2], [22, 8]],
  [[-18, 8], [-22, -4], [-10, -18], [6, -22], [18, -8], [20, 8]],
  [[-30, 8], [-26, -6], [-4, -9], [20, -11], [30, -3], [28, 8]],
  [[-14, 8], [-18, -12], [-2, -24], [14, -14], [16, 8]],
  [[-26, 8], [-20, -14], [2, -12], [12, -20], [26, -6], [24, 8]],
];
function drawCrwRock(ctx, x, y, rot, s, k, glow) {
  const pts = CRW_PIECE_PTS[k % CRW_PIECE_PTS.length];
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineJoin = 'round';
  if (glow > 0.03) { ctx.strokeStyle = `rgba(150,90,255,${glow})`; ctx.lineWidth = 7; poly(ctx, pts); ctx.closePath(); ctx.stroke(); }
  ctx.fillStyle = '#3f3a4a'; ctx.strokeStyle = '#07030f'; ctx.lineWidth = 3;
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  // face de cima, mais clara, e rachadura
  ctx.fillStyle = '#6f6880';
  poly(ctx, [pts[0], pts[1], pts[2], [0, -4]]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#17141f'; ctx.lineWidth = 1.5;
  poly(ctx, [[-3, -7], [3, 0], [-1, 6]]); ctx.stroke();
  ctx.restore();
}
function drawCrwPieces(ctx, ex, env) {
  const F = ex.F, lv = crwLevel(F);
  F.crwPieces.forEach((Q, i) => {
    const shake = lv ? Math.sin(env.time * (9 + lv * 8) + i * 2) * lv * 0.9 : 0;
    drawCrwRock(ctx, Q.x + shake, -8 - Math.abs(shake), 0.05 * i, 1, Q.k, lv * 0.3);
  });
}
// o que está em órbita: destroços e, com emoção, penas. layer = -1 passa por trás, 1 pela frente
function drawCrwOrbit(ctx, ex, S, env, layer) {
  const F = ex.F;
  if (!F || F.crwOrbit === undefined) return;
  ex.rocks.items.forEach((q, i) => {
    if (i >= F.crwOrbit || Math.sign(q.depth) !== layer) return;
    drawCrwRock(ctx, q.x, q.y, q.a, 0.72 + 0.14 * q.depth, i + 1, 0.55);
  });
  if (ex.quillsA < 0.03) return;
  ctx.save();
  ctx.globalAlpha = ex.quillsA * S.P[PX.vis];
  ex.quills.items.forEach((q) => {
    if (Math.sign(q.depth) !== layer) return;
    const a = q.a + env.time * 1.1 + q.i;
    ctx.fillStyle = '#07030f'; ctx.strokeStyle = '#07030f'; ctx.lineWidth = 3;
    crwQuill(ctx, q.x, q.y, a, 20, 4.6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a1458'; crwQuill(ctx, q.x, q.y, a, 18, 3.4); ctx.fill();
  });
  ctx.restore();
}
function drawCrwThreads(ctx, ex, shift, t, look) {
  ctx.save();
  for (const q of ex.threads) {
    if (!q.ready) continue;
    const pts = catmullPts(q.pts.map((p, i) => [p[0] + shift + Math.sin(t * 8 + i) * i * 1.4, p[1]]), 2);
    ctx.fillStyle = look.ink; taper(ctx, pts, 6, 2.2); ctx.fill();
    ctx.fillStyle = look.energyHi; taper(ctx, pts, 3, 0.6); ctx.fill();
  }
  ctx.restore();
}
// o fio que segura o preso
function drawCrwTether(ctx, ex, S, env, look, shift) {
  if (ex.tetherOn < 0.03 || !ex.tether.ready) return;
  ctx.save();
  ctx.globalAlpha = ex.tetherOn;
  const t = env.time, pts = catmullPts(ex.tether.pts.map((p, i) => {
    const k = Math.sin((i / 11) * Math.PI) * 5;
    return [p[0] + shift + Math.sin(t * 13 + i) * k * 0.6, p[1] + Math.cos(t * 11 + i * 1.6) * k * 0.6];
  }), 2);
  ctx.fillStyle = look.ink; taper(ctx, pts, 13, 8); ctx.fill();
  ctx.fillStyle = look.energy; taper(ctx, pts, 8.6, 4.4); ctx.fill();
  ctx.strokeStyle = look.energyHi; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  poly(ctx, pts); ctx.stroke();
  ctx.restore();
}

// ---------- HUD: a Contenção ----------
const CRW_HUD_LV = ['#8a4be0', '#a86bff', '#efe3ff'];
Object.assign(CHAR_DEFS.crown.look, {
  hudLabel(M, F) {
    if (F.crwE === undefined) return null;
    if (F.crwVoidT > 0) return { text: `VAZIA ${Math.ceil(F.crwVoidT / 60)}s`, color: '#c9bfe0' };
    if (F.crwSoulT > 0) return { text: `A AVE ESTÁ SOLTA ${Math.ceil(F.crwSoulT / 60)}s`, color: '#d6c2ff' };
    const lv = crwLevel(F), orb = F.crwOrbit > 0 ? ` · ÓRBITA ${F.crwOrbit}` : '';
    return { text: ['CALMA', 'TENSA', 'À FLOR DA PELE'][lv] + orb, color: lv === 2 ? '#ffffff' : '#c7a8ff' };
  },
  // a tira da Contenção abaixo do medidor, com as marcas das faixas; a ave solta vira uma ampulheta branca
  hudDraw(ctx, M, F, B) {
    if (F.crwE === undefined) return;
    const K = B.K, w = B.w, h = 9 * K, y = B.y + B.h + 7 * K, x = B.x;
    const paint = (from, to, col) => {
      ctx.fillStyle = col;
      if (B.side === 0) ctx.fillRect(x + w * from, y, w * (to - from), h); else ctx.fillRect(x + w - w * to, y, w * (to - from), h);
    };
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(x - 3 * K, y - 3 * K, w + 6 * K, h + 6 * K);
    paint(0, 1, 'rgba(170,130,255,0.16)');
    if (F.crwSoulT > 0) {
      paint(0, clamp(F.crwSoulT / CRW_SOUL_LIFE, 0, 1), F.crwVoidT > 0 ? '#c9bfe0' : '#ffffff');
    } else {
      const u = clamp(F.crwE / CRW_E_MAX, 0, 1), lv = crwLevel(F);
      paint(0, u, CRW_HUD_LV[lv]);
      paint(0, u * 0.999, lv === 2 && Math.sin(M.frame * 0.3) > 0 ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.08)');
    }
    ctx.fillStyle = '#000';
    for (const q of [CRW_LV1, CRW_LV2]) {
      const m = q / CRW_E_MAX;
      if (B.side === 0) ctx.fillRect(x + w * m - K, y, 2 * K, h); else ctx.fillRect(x + w - w * m - K, y, 2 * K, h);
    }
  },
});
