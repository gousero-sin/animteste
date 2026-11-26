// Necrópole Dourada: a areia. Saltação de verdade (grão se solta quando o vento passa do limiar, voa em arco, quica e
// se solta de novo), desvio nos pés dos lutadores, frente de choque que corre pelo chão, nuvens, crateras que o vento
// cobre e véus que sobem no eclipse. Só apresentação: a simulação não lê nada daqui.
'use strict';

const NECRO_GRAINS = 280;       // grãos no pool
const NECRO_WIND = 300;         // vento médio (u/s, soprando para a direita)
const NECRO_GRAIN_G = 780;      // gravidade do grão
const NECRO_SALT = 2.6;         // chance por segundo de um grão parado se soltar com vento médio
const NECRO_DRAG = 2.4;         // quanto o ar arrasta o grão em voo
const NECRO_BOUNCE = 0.42;
const NECRO_BOUNCE_MIN = 150;   // abaixo disso o grão assenta
const NECRO_FOOT_R = 30;        // raio em que o corpo desvia a areia
const NECRO_PUFFS = 54, NECRO_MARKS = 14, NECRO_SHOCKS = 5;
const NECRO_RIBBONS = 11;       // serpentes de areia correndo no chão
const NECRO_RIBBON_SPAN = 2800; // distância em que elas dão a volta
const NECRO_VEILS = 8;          // véus de areia do eclipse

const NecroSand = {
  x: new Float32Array(NECRO_GRAINS), y: new Float32Array(NECRO_GRAINS), vx: new Float32Array(NECRO_GRAINS), vy: new Float32Array(NECRO_GRAINS),
  d: new Float32Array(NECRO_GRAINS), tone: new Uint8Array(NECRO_GRAINS),
  ring: 0, puffs: [], marks: [], shocks: [], pours: [],
  t: 0, gust: 0, rise: 0, x0: -1200, x1: 1200, ready: false, ribbons: null,

  // d = profundidade no plano do chão: quem tem d > 8 passa na frente dos pés
  reset() {
    for (let i = 0; i < NECRO_GRAINS; i++) {
      this.x[i] = this.x0 + Math.random() * (this.x1 - this.x0);
      this.y[i] = -Math.random() * 30; this.vx[i] = NECRO_WIND * 0.6; this.vy[i] = 0;
      this.d[i] = Math.random() < 0.3 ? 12 + Math.random() * 74 : -5 + Math.random() * 11;
      this.tone[i] = (Math.random() * 3) | 0;
    }
    this.puffs.length = this.marks.length = this.shocks.length = this.pours.length = 0;
    this.gust = this.rise = this.t = 0;
    if (!this.ribbons) {
      const rr = rng(6217);
      this.ribbons = Array.from({ length: NECRO_RIBBONS }, () => ({ x: rr() * NECRO_RIBBON_SPAN, y: 2 + rr() * rr() * 110, len: 240 + rr() * 520, th: 1.2 + rr() * 3, sp: 0.8 + rr() * 0.7, ph: rr() * TAU, tone: (rr() * 2) | 0 }));
    }
    this.ready = true;
  },
};

function necroWindAt(x, t) {
  return NECRO_WIND * (1 + 0.42 * Math.sin(x * 0.0041 - t * 1.25) + 0.26 * Math.sin(x * 0.0113 - t * 2.9 + 1.7)) + NecroSand.gust;
}

function necroGrainFree(S, i, w, dt) {
  S.vx[i] += (w - S.vx[i]) * NECRO_DRAG * dt;
  S.vy[i] += NECRO_GRAIN_G * (1 - S.rise * 1.3) * dt;
  S.x[i] += S.vx[i] * dt; S.y[i] += S.vy[i] * dt;
  if (S.y[i] < 0) return;
  S.y[i] = 0;
  if (S.vy[i] > NECRO_BOUNCE_MIN) { S.vy[i] *= -NECRO_BOUNCE; S.y[i] = -0.5; S.vx[i] *= 0.8; } else S.vy[i] = 0;
}

function necroGrainRest(S, i, w, dt) {
  const k = Math.abs(w) / NECRO_WIND, chance = (NECRO_SALT * k * k + S.rise * 7) * dt;
  S.vx[i] = w * 0.1;
  S.x[i] += S.vx[i] * dt;
  if (Math.random() < chance) {
    S.y[i] = -1;
    S.vy[i] = -(70 + Math.random() * 250) * Math.min(1.5, k) - S.rise * 520;
    S.vx[i] = w * 0.45;
  }
}

// os corpos atrapalham o vento: a areia sobe em volta das pernas
function necroGrainFeet(S, i, feet, dt) {
  for (const f of feet) {
    if (Math.abs(S.x[i] - f) > NECRO_FOOT_R || S.y[i] < -70) continue;
    S.vy[i] -= 1500 * dt;
    if (S.y[i] >= 0) S.y[i] = -1;
    S.vx[i] *= 0.97;
  }
}

function necroGrainShock(S, i) {
  if (S.y[i] < -16) return;
  for (const q of S.shocks) {
    const dx = S.x[i] - q.x;
    if (Math.abs(Math.abs(dx) - q.r) > 22 + q.p * 12) continue;
    S.y[i] = -2;
    S.vy[i] = -(120 + Math.random() * 300) * q.p;
    S.vx[i] += Math.sign(dx || 1) * 170 * q.p;
  }
}

function necroGrainWrap(S, i) {
  const span = S.x1 - S.x0;
  if (S.x[i] > S.x1 + 120) S.x[i] -= span + 200;
  else if (S.x[i] < S.x0 - 120) S.x[i] += span + 200;
  if (S.y[i] < -1100) { S.y[i] = 0; S.vy[i] = 0; }
}

function necroFeet(G) {
  if (!G || !G.M) return [];
  return G.M.fighters.filter(F => F.y > -60).map(F => F.x);
}

function necroPuffsStep(dt) {
  const P = NecroSand.puffs;
  for (let i = P.length - 1; i >= 0; i--) {
    const q = P[i];
    q.age += dt;
    if (q.age >= q.life) { P.splice(i, 1); continue; }
    const w = necroWindAt(q.x, NecroSand.t);
    q.vx += (w * q.windK - q.vx) * 1.5 * dt;
    q.vy += (-q.lift - q.vy) * 1.8 * dt;
    q.x += q.vx * dt; q.y += q.vy * dt;
    q.r += q.gr * dt;
    q.gr *= Math.exp(-1.2 * dt);
    if (q.y > -q.r * 0.25) q.y = -q.r * 0.25;
  }
}

function necroMarksStep(dt) {
  const M = NecroSand.marks;
  for (let i = M.length - 1; i >= 0; i--) {
    M[i].age += dt;
    M[i].x += 3 * dt; // o vento vai enchendo a cova de um lado
    if (M[i].age >= M[i].life) M.splice(i, 1);
  }
}

function necroShocksStep(dt) {
  const L = NecroSand.shocks;
  for (let i = L.length - 1; i >= 0; i--) {
    const q = L[i];
    q.age += dt; q.r += q.v * dt; q.v *= Math.exp(-1.4 * dt);
    if (q.age >= q.life) L.splice(i, 1);
  }
}

// paredes e obelisco rachados vão vertendo areia
function necroPoursStep(dt) {
  const S = NecroSand;
  for (let i = S.pours.length - 1; i >= 0; i--) {
    const q = S.pours[i];
    q.t -= dt;
    if (q.t <= 0) { S.pours.splice(i, 1); continue; }
    q.acc += dt * q.rate;
    while (q.acc >= 1) {
      q.acc -= 1;
      necroThrowGrain(q.x + (Math.random() - 0.5) * 5, q.y, q.vx + (Math.random() - 0.5) * 16, 20 + Math.random() * 30, 0);
    }
  }
}

function necroThrowGrain(x, y, vx, vy, d) {
  const S = NecroSand, i = S.ring;
  S.ring = (i + 1) % NECRO_GRAINS;
  S.x[i] = x; S.y[i] = y; S.vx[i] = vx; S.vy[i] = vy;
  S.d[i] = d;
}

function necroSpawnPuff(x, y, o) {
  const P = NecroSand.puffs;
  if (P.length >= NECRO_PUFFS) P.shift();
  P.push({ x, y, vx: o.vx || 0, vy: o.vy || 0, r: o.r, gr: o.gr || 60, age: 0, life: o.life || 1.2, a: o.a || 0.7, lift: o.lift || 22, windK: o.windK !== undefined ? o.windK : 0.3, front: !!o.front });
}

// alguém caiu em x: cova, coroa de grãos, nuvem e uma frente que corre pelo chão e levanta o que encontra
function necroRaise(x, power, dir = 0) {
  const S = NecroSand, p = clamp(power, 0.1, 2.4);
  if (p >= 0.3) {
    if (S.marks.length >= NECRO_MARKS) S.marks.shift();
    S.marks.push({ x, d: 4 + Math.random() * 10, r: 42 + 70 * p, age: 0, life: 8 + 6 * p });
    if (S.shocks.length >= NECRO_SHOCKS) S.shocks.shift();
    S.shocks.push({ x, r: 8, v: 520 + 420 * p, p, age: 0, life: 0.9 });
  }
  const crown = Math.round(46 * p);
  for (let i = 0; i < crown; i++) {
    const a = Math.random() * Math.PI, v = (240 + Math.random() * 620) * p;
    necroThrowGrain(x + (Math.random() - 0.5) * 34, -2, Math.cos(a) * v * 0.9 + dir * 120, -Math.sin(a) * v, Math.random() < 0.35 ? 10 + Math.random() * 40 : Math.random() * 6);
  }
  const clouds = Math.round(4 + 7 * p);
  for (let i = 0; i < clouds; i++) {
    const side = i % 2 ? 1 : -1, sp = (70 + Math.random() * 300) * p;
    necroSpawnPuff(x + side * Math.random() * 36 * p, -6 - Math.random() * 16, { vx: side * sp + dir * 50, vy: -(50 + Math.random() * 210) * p, r: (24 + Math.random() * 30) * (0.6 + p * 0.5), gr: 70 + 50 * p, life: 0.8 + Math.random() * 0.9 + p * 0.3, a: 0.55 + Math.random() * 0.3 });
  }
}

function necroSandStep(dt, G, live) {
  const S = NecroSand;
  if (!S.ready) S.reset();
  S.t += dt;
  necroMarksStep(dt);
  if (!live) return;
  S.gust *= Math.exp(-1.5 * dt);
  const feet = necroFeet(G);
  for (let i = 0; i < NECRO_GRAINS; i++) {
    const w = necroWindAt(S.x[i], S.t);
    if (S.y[i] >= 0) necroGrainRest(S, i, w, dt);
    else necroGrainFree(S, i, w, dt);
    necroGrainFeet(S, i, feet, dt);
    if (S.shocks.length) necroGrainShock(S, i);
    necroGrainWrap(S, i);
  }
  necroPuffsStep(dt);
  necroShocksStep(dt);
  necroPoursStep(dt);
}

// ---------- desenho ----------
function necroDrawGrains(ctx, front) {
  const S = NecroSand, C = [rgbStr(NECRO_C.sandLit, 0.92), rgbStr(NECRO_C.sandDeep, 0.66), rgbStr(NECRO_C.ink, 0.42)];
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.25;
  for (let tone = 0; tone < 3; tone++) {
    ctx.strokeStyle = C[tone];
    ctx.beginPath();
    for (let i = 0; i < NECRO_GRAINS; i++) {
      // grão assentado é chão: só o que está no ar vira risco
      if (S.tone[i] !== tone || (S.d[i] > 8) !== front || S.y[i] >= 0) continue;
      const x = S.x[i], y = S.y[i] + S.d[i];
      ctx.moveTo(x, y);
      ctx.lineTo(x - S.vx[i] * 0.036 - 1, y - S.vy[i] * 0.02);
    }
    ctx.stroke();
  }
}

// serpentes de areia: faixas afiladas que correm rente ao chão
function necroDrawRibbons(ctx, time, cx) {
  const S = NecroSand, L = S.ribbons;
  if (!L) return;
  for (const q of L) {
    const span = NECRO_RIBBON_SPAN, off = ((q.x + time * NECRO_WIND * 1.5 * q.sp - cx) % span + span) % span;
    const x0 = cx - span / 2 + off, n = 14, wob = Math.sin(time * 0.7 + q.ph);
    ctx.fillStyle = rgbStr(q.tone ? NECRO_C.sandLit : NECRO_C.sandDeep, q.tone ? 0.82 : 0.42);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = x0 + u * q.len;
      ctx.lineTo(x, q.y + Math.sin(x * 0.012 + time * 2.4 + q.ph) * 3.4 * (1 + wob * 0.3) - Math.sin(u * Math.PI) * q.th);
    }
    for (let i = n; i >= 0; i--) {
      const u = i / n, x = x0 + u * q.len;
      ctx.lineTo(x, q.y + Math.sin(x * 0.012 + time * 2.4 + q.ph) * 3.4 * (1 + wob * 0.3) + Math.sin(u * Math.PI) * q.th * 0.5);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function necroDrawMarks(ctx) {
  for (const m of NecroSand.marks) {
    const k = Math.min(1, m.age / 0.08) * Math.pow(1 - m.age / m.life, 0.7), y = 6 + m.d, r = m.r;
    ctx.fillStyle = rgbStr(NECRO_C.sandLit, 0.6 * k);
    ctx.beginPath(); ctx.ellipse(m.x, y, r * 1.14, r * 0.19, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgbStr(NECRO_C.sandDeep, 0.64 * k);
    ctx.beginPath(); ctx.ellipse(m.x, y, r * 0.86, r * 0.135, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgbStr(NECRO_C.sandMid, 0.72 * k);
    ctx.beginPath(); ctx.ellipse(m.x - r * 0.04, y + r * 0.03, r * 0.6, r * 0.08, 0, 0, TAU); ctx.fill();
  }
}

function necroDrawShocks(ctx) {
  ctx.lineCap = 'round';
  for (const q of NecroSand.shocks) {
    const k = 1 - q.age / q.life;
    ctx.strokeStyle = rgbStr(NECRO_C.sandLit, 0.5 * k * k);
    ctx.lineWidth = 3 + 6 * k;
    ctx.beginPath(); ctx.ellipse(q.x, 14, q.r, q.r * 0.11, 0, 0, TAU); ctx.stroke();
  }
}

function necroDrawPuffs(ctx, front) {
  const lit = necroPuffSprite('areia', NECRO_C.sandLit), dark = necroPuffSprite('sombra', NECRO_C.sandDeep);
  for (const q of NecroSand.puffs) {
    if (q.front !== front) continue;
    const k = q.age / q.life, a = q.a * Math.min(1, q.age / 0.06) * Math.pow(1 - k, 1.3);
    ctx.globalAlpha = a * 0.8;
    necroBlit(ctx, dark, q.x + q.r * 0.08, q.y + q.r * 0.16, q.r);
    ctx.globalAlpha = a;
    necroBlit(ctx, lit, q.x, q.y, q.r * 0.92);
  }
  ctx.globalAlpha = 1;
}

// véus do eclipse: colunas de areia cisalhadas pelo vento, atrás dos lutadores
function necroDrawVeils(ctx, time, cx, halfW) {
  const rise = NecroSand.rise;
  if (rise < 0.02) return;
  const rr = rng(4411), H = 340 * rise;
  for (let i = 0; i < NECRO_VEILS; i++) {
    const x = cx - halfW + rr() * halfW * 2 + Math.sin(time * 0.5 + i) * 40, w = 30 + rr() * 80, h = H * (0.55 + rr() * 0.6), lean = 0.3 + rr() * 0.3;
    const g = ctx.createLinearGradient(0, -h, 0, 8);
    g.addColorStop(0, rgbStr(NECRO_C.sandLit, 0));
    g.addColorStop(0.55, rgbStr(NECRO_C.sandLit, 0.16 * rise));
    g.addColorStop(1, rgbStr(NECRO_C.sand, 0.5 * rise));
    ctx.fillStyle = g;
    const sway = Math.sin(time * 2 + i * 1.7) * 26;
    ctx.beginPath();
    ctx.moveTo(x - w, 8);
    ctx.quadraticCurveTo(x - w * 0.5 + h * lean * 0.5 + sway, -h * 0.5, x + h * lean + sway, -h);
    ctx.quadraticCurveTo(x + w * 0.5 + h * lean * 0.5 - sway, -h * 0.5, x + w, 8);
    ctx.closePath();
    ctx.fill();
  }
}
