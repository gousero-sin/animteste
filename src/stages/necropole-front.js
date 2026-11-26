// Necrópole Dourada: primeiro plano físico. Panos de tenda rasgados e incensários em corrente, presos à moldura da
// tela (espaço de 1080 linhas). Quando a câmera anda, a âncora anda junto e a corda embala por inércia. Baque empurra
// tudo pela distância até o impacto.
'use strict';

const NECRO_FG_PARALLAX = 0.1;    // quanto o primeiro plano corre a mais que a câmera
const NECRO_FG_ZOOM = 0.1;        // quanto ele foge para fora quando a câmera fecha
const NECRO_FG_FALLOFF = 900;     // distância de tela em que o baque perde metade da força
const NECRO_FG_PUSH = 900;        // velocidade do baque de força 1 (px/s)
const NECRO_STRIP_WIND = 420;    // vento nos panos (px/s²)
const NECRO_CHAIN_WIND = 130;     // a corrente pesa, o vento quase não a move
const NECRO_SMOKE = 40;
const NECRO_SMOKE_RATE = 0.075;   // segundos entre baforadas

const NECRO_STRIPS = [
  { x: 26, y: 72, len: 470, w: 78, col: NECRO_C.madder, seam: NECRO_C.gold },
  { x: 104, y: 62, len: 340, w: 84, col: [108, 44, 34], seam: NECRO_C.inkDeep },
  { x: 182, y: 50, len: 410, w: 66, col: NECRO_C.madder, seam: NECRO_C.lapis },
  { x: 252, y: 40, len: 240, w: 70, col: [126, 62, 40], seam: NECRO_C.inkDeep },
  { x: 320, y: 30, len: 168, w: 56, col: [108, 44, 34], seam: NECRO_C.gold },
];
const NECRO_RIGHT_RAGS = [
  { x: 40, y: 44, len: 250, w: 58, col: NECRO_C.madder, seam: NECRO_C.gold },
  { x: 100, y: 50, len: 150, w: 46, col: [126, 62, 40], seam: NECRO_C.inkDeep },
];
const NECRO_CENSERS = [{ x: 214, y: 34, len: 380, r: 44 }, { x: 356, y: 18, len: 230, r: 30 }];

const NecroFg = {
  cam: null, V: null, K: 1, W: 1920, shift: 0, push: 1, strips: [], censers: [], smoke: [], t: 0, smokeAcc: 0, ready: false,

  reset() {
    const strip = (o, right) => ({ ...o, right, rope: new PhysRope(8, o.len, { grav: 900, damp: 0.975, floor: 1e6 }), ph: Math.random() * TAU });
    this.strips = [...NECRO_STRIPS.map(o => strip(o, false)), ...NECRO_RIGHT_RAGS.map(o => strip(o, true))];
    this.censers = NECRO_CENSERS.map(o => ({ ...o, right: true, rope: new PhysRope(11, o.len, { grav: 1500, damp: 0.994, floor: 1e6 }), ph: Math.random() * TAU }));
    this.smoke.length = 0;
    this.t = this.smokeAcc = 0;
    this.ready = true;
  },
};

// guarda a câmera do quadro para o passo seguinte: as cordas vivem na moldura
function necroFgView(cam, V) {
  const F = NecroFg;
  F.cam = cam; F.V = V;
  F.K = V.h / 1080;
  F.W = V.w / F.K;
  const zoom = cam.s / F.K;
  F.shift = -cam.x * zoom * NECRO_FG_PARALLAX;
  F.push = 1 + Math.max(0, zoom - 1.2) * NECRO_FG_ZOOM;
}

function necroFgAnchor(q) {
  const F = NecroFg, x = q.right ? F.W - q.x : q.x, cx = F.W / 2;
  return [cx + (x - cx) * F.push + F.shift, q.y * F.push - (F.push - 1) * 120];
}

function necroRopeWind(R, ax, flutter, ph, t) {
  const P = R.pts, n = R.n, a = ax * DT * DT;
  for (let i = 1; i < n; i++) {
    const u = i / (n - 1), w = 1 + flutter * Math.sin(t * 5.3 + ph + i * 0.95);
    P[i][0] += a * u * w;
    P[i][1] += a * u * flutter * 0.35 * Math.sin(t * 7.1 + ph * 2 + i * 1.3);
  }
}

function necroSmokeStep(dt) {
  const F = NecroFg;
  F.smokeAcc += dt;
  if (F.smokeAcc >= NECRO_SMOKE_RATE) {
    F.smokeAcc = 0;
    for (const c of F.censers) {
      const p = c.rope.pts[c.rope.n - 1];
      if (F.smoke.length >= NECRO_SMOKE) F.smoke.shift();
      F.smoke.push({ x: p[0], y: p[1] - c.r * 0.5, vx: (p[0] - c.rope.old[c.rope.n - 1][0]) * 12, vy: -36, r: c.r * 0.4, age: 0, life: 2.2 + Math.random() });
    }
  }
  for (let i = F.smoke.length - 1; i >= 0; i--) {
    const q = F.smoke[i];
    q.age += dt;
    if (q.age >= q.life) { F.smoke.splice(i, 1); continue; }
    q.vx += (70 + 44 * Math.sin(F.t * 1.3 + q.y * 0.02) - q.vx) * 1.4 * dt;
    q.vy += (-58 - q.vy) * 1.1 * dt;
    q.x += q.vx * dt; q.y += q.vy * dt; q.r += 15 * dt;
  }
}

function necroFgStep(dt, live) {
  const F = NecroFg;
  if (!F.ready) F.reset();
  F.t += dt;
  const windBoost = 1 + NecroSand.gust / NECRO_WIND;
  for (const s of F.strips) {
    if (live) necroRopeWind(s.rope, NECRO_STRIP_WIND * windBoost, 0.5, s.ph, F.t);
    s.rope.step(necroFgAnchor(s), null, live);
  }
  for (const c of F.censers) {
    if (live) necroRopeWind(c.rope, NECRO_CHAIN_WIND * windBoost, 0.3, c.ph, F.t);
    c.rope.step(necroFgAnchor(c), null, live);
  }
  if (live) necroSmokeStep(dt);
}

// baque em (x, y) do mundo: panos e correntes saem de perto do impacto
function necroFgJolt(wx, wy, power) {
  const F = NecroFg;
  if (!F.ready) F.reset();
  let sx = F.W / 2, sy = 800;
  if (F.cam && F.V && typeof Camera !== 'undefined') {
    const P = Camera.toScreen(F.V, F.cam, wx, wy);
    sx = (P[0] - F.V.x) / F.K; sy = (P[1] - F.V.y) / F.K;
  }
  const push = (R, k) => {
    const a = R.pts[R.n - 1], dx = a[0] - sx, dy = a[1] - sy, d = Math.hypot(dx, dy) || 1;
    const f = (NECRO_FG_PUSH * power * k) / (1 + d / NECRO_FG_FALLOFF);
    R.kick(a[0], a[1], (dx / d) * f, ((dy / d) * 0.55 - 0.4) * f, 1e5);
  };
  for (const s of F.strips) push(s.rope, 1);
  for (const c of F.censers) push(c.rope, 0.8);
}

// ---------- desenho ----------
function necroStripEdges(P, w) {
  const L = [], R = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const u = i / (n - 1), half = (w / 2) * (1 - u * 0.32), jag = i % 2 ? 0.86 : 1.06;
    const nx = -dy / d, ny = dx / d;
    L.push([P[i][0] + nx * half * jag, P[i][1] + ny * half * jag]);
    R.push([P[i][0] - nx * half * (i % 3 ? 1 : 0.8), P[i][1] - ny * half * (i % 3 ? 1 : 0.8)]);
  }
  return [L, R];
}

function necroDrawStrip(ctx, s) {
  const P = s.rope.pts, [L, R] = necroStripEdges(P, s.w), end = P[P.length - 1], n = P.length;
  const prev = P[n - 2], tx = end[0] - prev[0], ty = end[1] - prev[1], td = Math.hypot(tx, ty) || 1;
  const tip = [end[0] + (tx / td) * 22, end[1] + (ty / td) * 22], mid = [end[0] - (tx / td) * 6, end[1] - (ty / td) * 6];
  ctx.fillStyle = rgbStr(s.col);
  necroPoly(ctx, [...L, tip, mid, [end[0] + (tx / td) * 14 + 8, end[1] + (ty / td) * 14], ...R.slice().reverse()]);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,12,16,0.34)';
  necroPoly(ctx, [...P.map(p => [p[0], p[1]]), ...R.slice().reverse()]);
  ctx.fill();
  ctx.strokeStyle = rgbStr(s.seam, 0.72); ctx.lineWidth = 3.4;
  necroPoly(ctx, L.map((p, i) => [lerp(p[0], P[i][0], 0.4), lerp(p[1], P[i][1], 0.4)]), false);
  ctx.stroke();
  ctx.strokeStyle = rgbStr(NECRO_C.inkDeep, 0.85); ctx.lineWidth = 2.4;
  necroPoly(ctx, [...L, tip, mid, ...R.slice().reverse()]);
  ctx.stroke();
}

function necroDrawChain(ctx, P) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgbStr(NECRO_C.inkDeep); ctx.lineWidth = 5;
  necroPoly(ctx, P, false); ctx.stroke();
  // elos: alternam de face conforme a corrente corre
  ctx.strokeStyle = 'rgba(214,160,72,0.85)'; ctx.lineWidth = 2;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], parts = 3;
    for (let k = 0; k < parts; k++) {
      const u = (k + 0.2) / parts, v = (k + 0.7) / parts;
      ctx.beginPath(); ctx.moveTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); ctx.lineTo(lerp(a[0], b[0], v), lerp(a[1], b[1], v)); ctx.stroke();
    }
  }
}

function necroDrawCenser(ctx, c, t) {
  const P = c.rope.pts, e = P[P.length - 1], b = P[P.length - 2], r = c.r;
  const a = Math.atan2(e[1] - b[1], e[0] - b[0]) - Math.PI / 2;
  const ember = 0.65 + 0.35 * Math.sin(t * 9 + c.ph);
  ctx.save();
  ctx.translate(e[0], e[1]);
  ctx.rotate(a);
  const body = ctx.createLinearGradient(-r, 0, r, 0);
  body.addColorStop(0, '#d8a24c'); body.addColorStop(0.42, '#8a5c2a'); body.addColorStop(1, '#3c2214');
  ctx.fillStyle = body;
  ctx.strokeStyle = rgbStr(NECRO_C.inkDeep); ctx.lineWidth = 2.6;
  // tampa em domo, corpo e pé
  ctx.beginPath(); ctx.moveTo(-r, r * 0.34); ctx.quadraticCurveTo(-r * 0.96, -r * 0.52, 0, -r * 0.62); ctx.quadraticCurveTo(r * 0.96, -r * 0.52, r, r * 0.34); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 1.08, r * 0.34); ctx.quadraticCurveTo(-r * 0.76, r * 1.2, 0, r * 1.22); ctx.quadraticCurveTo(r * 0.76, r * 1.2, r * 1.08, r * 0.34); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(-r * 0.46, r * 1.2, r * 0.92, r * 0.2); ctx.strokeRect(-r * 0.46, r * 1.2, r * 0.92, r * 0.2);
  ctx.fillStyle = rgbStr(NECRO_C.inkDeep); ctx.fillRect(-r * 1.08, r * 0.28, r * 2.16, r * 0.12);
  // furos da tampa com a brasa dentro
  ctx.fillStyle = `rgba(255,${(150 + ember * 70) | 0},70,${0.7 + ember * 0.3})`;
  for (const [hx, hy] of [[-0.56, 0.02], [-0.2, -0.22], [0.2, -0.22], [0.56, 0.02], [0, 0.08]]) {
    ctx.beginPath(); ctx.arc(hx * r, hy * r, r * 0.095, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function necroDrawSmoke(ctx) {
  const S = necroPuffSprite('fumo', [92, 64, 74]);
  for (const q of NecroFg.smoke) {
    const k = q.age / q.life;
    ctx.globalAlpha = 0.42 * Math.min(1, q.age * 4) * (1 - k) * (1 - k);
    necroBlit(ctx, S, q.x, q.y, q.r);
  }
  ctx.globalAlpha = 1;
}

function necroDrawPole(ctx, x0, y0, x1, y1) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgbStr(NECRO_C.inkDeep); ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(138,92,52,0.9)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x0, y0 - 4); ctx.lineTo(x1, y1 - 4); ctx.stroke();
}

function necroDrawFg(ctx, cam, V, time) {
  const F = NecroFg;
  if (!F.ready) return;
  const K = F.K;
  ctx.setTransform(K, 0, 0, K, V.x + (cam.ox || 0) * 1.3, V.y + (cam.oy || 0) * 1.3);
  necroDrawSmoke(ctx);
  ctx.lineJoin = 'round';
  for (const c of F.censers) necroDrawChain(ctx, c.rope.pts);
  for (const c of F.censers) necroDrawCenser(ctx, c, time);
  for (const s of F.strips) necroDrawStrip(ctx, s);
  const a = necroFgAnchor(NECRO_STRIPS[0]), b = necroFgAnchor(NECRO_STRIPS[NECRO_STRIPS.length - 1]);
  necroDrawPole(ctx, a[0] - 90, a[1] + 16, b[0] + 60, b[1] - 8);
  const c0 = necroFgAnchor(NECRO_CENSERS[1]), r0 = necroFgAnchor(NECRO_RIGHT_RAGS[0]);
  necroDrawPole(ctx, c0[0] - 60, c0[1] - 6, r0[0] + 110, r0[1] + 12);
}
