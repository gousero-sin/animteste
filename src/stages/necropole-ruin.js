// Necrópole Dourada: o que reage aos baques. O obelisco acumula dano e racha em etapas até a ponta cair de verdade,
// a parede guarda as rachaduras onde apanhou e verte areia, os hieróglifos acendem numa frente que corre pela pedra e o
// disco solar eclipsa no nocaute e no final do supremo.
'use strict';

const NECRO_CRACK_AT = [2, 5, 8.5, 12.5, 17];   // dano acumulado de cada etapa; a última derruba a ponta
const NECRO_CRACK_GROW = 0.22;                  // segundos para a rachadura correr pela pedra
const NECRO_ROCK_K = 110, NECRO_ROCK_C = 5;     // mola do balanço do obelisco (rad/s²)
const NECRO_TIP_G = 1250;                       // gravidade da ponta caindo
const NECRO_TIP_REST = -1.74;                   // ângulo em que a ponta deita na areia
const NECRO_TIP_COM = -560;                     // centro de massa da ponta, em coordenadas do obelisco
const NECRO_HEAT_DECAY = 1.5;
const NECRO_FRONT_V = 1500;                     // velocidade da frente que acende os hieróglifos
const NECRO_WALL_CRACKS = 7;
const NECRO_ECL = { inT: 0.7, holdT: 1.5, outT: 1.3, rate: 12 };
const NECRO_ECL_GRADE = { sat: 0.66, tint: [1.08, 0.84, 0.7], contrast: 1.2 };
const NECRO_STONE_COLORS = [0xd8a870, 0xb88452, 0xecc78e];
const NECRO_GOLD = 0xf2b83a;

// layout das colunas: índice 0 inteira, 1 quebrada
const NECRO_COLS = [{ x: -655, p: 0.72 }, { x: -505, p: 0.72 }];

function necroCrackPath(seed, x0, y0, x1, y1, n, jit) {
  const rr = rng(seed), out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, e = i === 0 || i === n ? 0 : (rr() - 0.5) * jit;
    out.push([lerp(x0, x1, u) + e, lerp(y0, y1, u) + (rr() - 0.5) * jit * 0.6]);
  }
  return out;
}

// cada etapa revela mais rachaduras (em coordenadas do obelisco); a quarta é a própria linha de ruptura
const NECRO_CRACKS = [
  [necroCrackPath(201, 60, -128, -14, -92, 7, 15), necroCrackPath(202, 24, -106, 2, -62, 4, 10)],
  [necroCrackPath(203, -54, -282, 14, -222, 8, 15), necroCrackPath(204, -18, -254, -30, -196, 4, 9), necroCrackPath(205, 8, -226, 42, -196, 3, 8)],
  [necroCrackPath(206, 38, -372, -46, -172, 12, 19), necroCrackPath(207, -8, -282, 44, -252, 4, 10), necroCrackPath(208, -32, -212, -58, -176, 3, 8)],
  [NECRO_OB_BREAK, necroCrackPath(209, -28, -426, -22, -372, 4, 8), necroCrackPath(210, 20, -430, 34, -378, 4, 8)],
];
const NECRO_OB_SPLIT = NECRO_OB_GLYPHS.findIndex(g => g.y < NECRO_OB.breakY - 12);

const NecroRuin = {
  dmg: 0, stage: 0, grow: 0, rock: 0, rockV: 0, lean: 0, tip: null,
  heatOb: new Float32Array(NECRO_OB_GLYPHS.length),
  heatCol: NECRO_COL_GLYPHS.map(L => new Float32Array(L.length)),
  heatWall: [new Float32Array(NECRO_WALL_GLYPHS.length), new Float32Array(NECRO_WALL_GLYPHS.length)],
  fronts: [], wall: [[], []],

  reset() {
    this.dmg = this.stage = this.grow = this.rock = this.rockV = this.lean = 0;
    this.tip = null;
    this.heatOb.fill(0);
    for (const h of this.heatCol) h.fill(0);
    for (const h of this.heatWall) h.fill(0);
    this.fronts.length = 0;
    this.wall[0].length = this.wall[1].length = 0;
  },
};

const NecroEcl = {
  on: false, t: 0, u: 0, shown: 0, last: 0, beat: 0, power: 1,
  reset() { this.on = false; this.t = this.u = this.shown = this.last = this.beat = 0; },
};

function necroSfx(name, g) { if (typeof Sound !== 'undefined') Sound.sfx(name, g); }

// ---------- plano de um objeto em paralaxe para o mundo (peças 3D e frentes nascem no lugar certo) ----------
function necroLayerWorld(X, Y, p) {
  const c = NecroFg.cam || { x: 0, s: 1, ox: 0, oy: 0 }, q = 0.45 + 0.55 * p;
  return [c.x + q * (X - c.x * p) + c.ox * (p - 1) / c.s, Y * q + c.oy * (p - 1) / c.s];
}

function necroObWorld(lx, ly) { return necroLayerWorld(NECRO_OB.x + lx, ly, NECRO_OB.p); }

// ---------- dano e rachaduras ----------
function necroDamage(amount, x) {
  const R = NecroRuin;
  if (R.stage >= NECRO_CRACK_AT.length) return;
  const [ox] = necroObWorld(0, 0), near = clamp(1 - Math.abs(x - ox) / 1400, 0, 1);
  R.dmg += amount * (0.65 + near * 0.7);
  R.rockV += clamp((ox > x ? 1 : -1) * amount * 0.05, -0.16, 0.16);
  while (R.stage < NECRO_CRACK_AT.length && R.dmg >= NECRO_CRACK_AT[R.stage]) necroCrackNext();
}

function necroCrackNext() {
  const R = NecroRuin, k = R.stage;
  R.stage = k + 1;
  R.grow = 0;
  if (R.stage >= NECRO_CRACK_AT.length) { necroTipFall(); return; }
  R.lean = [0, 0.002, 0.005, 0.011, 0.017][R.stage];
  const P = NECRO_CRACKS[k][0], m = P[(P.length / 2) | 0], [wx, wy] = necroObWorld(m[0], m[1]);
  Kairos.debris('necroBloco', wx, wy, 5 + k * 3, { dir: -120, spread: 110, speed: 420 + k * 70, size: 11 + k * 2, colors: NECRO_STONE_COLORS, life: 1.6, z: 30, vz: 180 });
  Kairos.wave(wx, wy, { amp: 7 + k * 3, r: 240, life: 0.34 });
  necroIgnite(wx, wy, 0.7 + k * 0.12);
  for (let i = 0; i < 3 + k; i++) necroSpawnPuff(wx + (Math.random() - 0.5) * 40, wy + (Math.random() - 0.5) * 50, { vx: -60 - Math.random() * 90, vy: Math.random() * 60, r: 18 + Math.random() * 16, gr: 50, life: 0.8, a: 0.6, lift: -30 });
  NecroSand.pours.push({ x: wx, y: wy + 10, vx: -14, t: 2.4 + k * 0.5, rate: 26, acc: 0 });
  necroSfx('necroCrack', 0.55 + k * 0.12);
  if (typeof Camera !== 'undefined') Camera.shake(2 + k * 1.4, 0.26);
}

function necroTipFall() {
  const R = NecroRuin;
  const [wx, wy] = necroObWorld(0, NECRO_OB.breakY);
  R.tip = { x: NECRO_OB.x, y: NECRO_TIP_COM, a: R.rock + R.lean, vx: -46, vy: -30, w: -0.34, state: 0, sink: 0 };
  Kairos.debris('necroBloco', wx, wy, 16, { dir: -90, spread: 220, speed: 620, size: 16, colors: NECRO_STONE_COLORS, life: 2, z: 40, vz: 220 });
  Kairos.wave(wx, wy, { amp: 22, r: 460, life: 0.5 });
  necroIgnite(wx, wy, 1);
  NecroSand.pours.push({ x: wx, y: wy, vx: -20, t: 6, rate: 44, acc: 0 });
  R.rockV += 0.22;
  necroSfx('necroCollapse', 0.8);
  if (typeof Camera !== 'undefined') Camera.shake(8, 0.4);
}

// pontos extremos da ponta, para saber quando encosta na areia
function necroTipLowest(T) {
  const O = NECRO_OB, hw = necroObHW(O.breakY), c = Math.cos(T.a), s = Math.sin(T.a);
  let low = -Infinity;
  for (const [lx, ly] of [[-hw, O.breakY], [hw, O.breakY], [0, -O.h]]) {
    const dy = ly - NECRO_TIP_COM;
    low = Math.max(low, T.y + lx * s + dy * c);
  }
  return low;
}

function necroTipStep(dt) {
  const T = NecroRuin.tip;
  if (!T) return;
  if (T.state === 2) return;
  if (T.state === 1) {
    T.a += (NECRO_TIP_REST - T.a) * (1 - Math.exp(-5 * dt));
    T.x += T.vx * dt; T.vx *= Math.exp(-5 * dt);
    T.y += NECRO_TIP_FLOOR - necroTipLowest(T);
    if (Math.abs(T.a - NECRO_TIP_REST) < 0.004) T.state = 2;
    return;
  }
  T.vy += NECRO_TIP_G * dt;
  T.x += T.vx * dt; T.y += T.vy * dt; T.a += T.w * dt;
  T.w -= 1.1 * dt; // o peso a faz deitar para o lado em que tombou
  if (necroTipLowest(T) >= NECRO_TIP_FLOOR) necroTipLand(T);
}
const NECRO_TIP_FLOOR = 4;

function necroTipLand(T) {
  T.state = 1;
  const [wx] = necroLayerWorld(T.x - 100, 0, NECRO_OB.p);
  necroRaise(wx, 2.2, -1);
  Kairos.wave(wx, -40, { amp: 26, r: 620, life: 0.6 });
  Kairos.debris('necroBloco', wx, -12, 18, { dir: -90, spread: 150, speed: 760, size: 15, colors: NECRO_STONE_COLORS, life: 1.8, z: 50, vz: 240 });
  Kairos.shot('bump');
  Kairos.gust(wx, 900);
  necroFgJolt(wx, -40, 2.2);
  necroSfx('necroCollapse', 1);
  if (typeof Camera !== 'undefined') Camera.shake(13, 0.5);
}

function necroWallCrack(side, y, power) {
  const R = NecroRuin, list = R.wall[side > 0 ? 1 : 0], rr = rng((Math.random() * 1e6) | 0);
  const n = 2 + Math.round(power);
  for (let i = 0; i < n; i++) {
    if (list.length >= NECRO_WALL_CRACKS * 3) list.shift();
    const a = (i / Math.max(1, n - 1) - 0.5) * 2.2 + (rr() - 0.5) * 0.4, len = 40 + rr() * 60;
    list.push({ pts: necroCrackPath((rr() * 1e6) | 0, 2, y, Math.cos(a) * len + 2, y + Math.sin(a) * len * 1.5, 5, 11), t: 0 });
  }
  NecroSand.pours.push({ x: side * WALL_FACE, y: y + 8, vx: -side * 26, t: 2.6, rate: 26, acc: 0 });
}

// ---------- hieróglifos acesos ----------
function necroIgnite(x, y, power) {
  const F = NecroRuin.fronts;
  if (F.length >= 4) F.shift();
  F.push({ x, y, r: 0, R: 220 + 460 * power, p: Math.min(1.2, 0.5 + power * 0.7) });
}

function necroHeatTouch(heat, i, wx, wy, q, reach) {
  const d = Math.hypot(wx - q.x, wy - q.y);
  if (d > q.r || d < q.r - reach || d > q.R) return;
  heat[i] = Math.max(heat[i], q.p * (1 - (d / q.R) * 0.65));
}

function necroFrontsStep(dt) {
  const R = NecroRuin, reach = NECRO_FRONT_V * dt * 1.6;
  for (let f = R.fronts.length - 1; f >= 0; f--) {
    const q = R.fronts[f];
    q.r += NECRO_FRONT_V * dt;
    NECRO_OB_GLYPHS.forEach((g, i) => { const [wx, wy] = necroObWorld(g.x, g.y); necroHeatTouch(R.heatOb, i, wx, wy, q, reach); });
    NECRO_COL_GLYPHS.forEach((L, c) => L.forEach((g, i) => { const [wx, wy] = necroLayerWorld(NECRO_COLS[c].x + g.x, g.y, NECRO_COLS[c].p); necroHeatTouch(R.heatCol[c], i, wx, wy, q, reach); }));
    for (let s = 0; s < 2; s++) NECRO_WALL_GLYPHS.forEach((g, i) => necroHeatTouch(R.heatWall[s], i, (s ? 1 : -1) * (WALL_FACE + g.x), g.y, q, reach));
    if (q.r > q.R) R.fronts.splice(f, 1);
  }
}

function necroHeatStep(dt, floor) {
  const k = Math.exp(-NECRO_HEAT_DECAY * dt), R = NecroRuin;
  const cool = h => { for (let i = 0; i < h.length; i++) h[i] = Math.max(h[i] * k, floor); };
  cool(R.heatOb); R.heatCol.forEach(cool); R.heatWall.forEach(cool);
}

// ---------- eclipse: parte em tempo real, porque o nocaute anda em câmera lenta ----------
function necroEclipse(power) {
  const E = NecroEcl;
  if (E.on && E.t < NECRO_ECL.inT + NECRO_ECL.holdT) return;
  E.on = true; E.t = 0; E.beat = 0; E.power = power;
}

// round novo: o sol volta na hora, sem esperar o fim da sequência
function necroEclipseEnd() {
  const E = NecroEcl;
  if (!E.on) return;
  E.beat = 3;
  E.t = Math.max(E.t, NECRO_ECL.inT + NECRO_ECL.holdT);
}

function necroEclBeats(E) {
  if (E.beat === 0 && E.t >= 0.1) {
    E.beat = 1;
    Kairos.grade(NECRO_ECL_GRADE, NECRO_ECL.inT + NECRO_ECL.holdT + NECRO_ECL.outT - 0.1, E.power);
    necroSfx('necroEclipse', 0.9);
  }
  if (E.beat === 1 && E.t >= NECRO_ECL.inT) { E.beat = 2; necroEclTotal(E); }
  if (E.beat === 2 && E.t >= NECRO_ECL.inT + NECRO_ECL.holdT) {
    E.beat = 3;
    const [wx, wy] = necroSunWorld();
    Kairos.light(wx + 300, wy, [255, 214, 130], 620, 0.7, 0.5);
    Kairos.bloom(0.7, 0.7);
    necroFgJolt(wx, wy, 0.8);
  }
}

// totalidade: a sombra passa como onda, a areia sobe, os ankhs flutuam
function necroEclTotal(E) {
  const [wx, wy] = necroSunWorld(), c = NecroFg.cam || { x: 0 };
  Kairos.wave(wx, wy, { amp: 20, r: 1300, life: 1.2 });
  Kairos.bloom(0.7, 1.4);
  Kairos.light(wx, wy, [255, 150, 70], 700, 1.6, 0.3);
  Kairos.gust(c.x, 1000, 1400);
  Kairos.debris('ankh', c.x - 280, -10, 5, { dir: -90, spread: 50, speed: 340, size: 22, color: NECRO_GOLD, life: 3.2, grav: -60, floats: true, z: 30, vz: 60 });
  Kairos.debris('necroEscaravelho', c.x + 280, -10, 6, { dir: -90, spread: 70, speed: 400, size: 15, color: NECRO_GOLD, life: 2.8, grav: -40, floats: true, z: 50, vz: 90 });
  for (const s of [-1, 1]) necroRaise(c.x + s * 340, 1.2);
  necroFgJolt(wx, wy, 1.4 * E.power);
  if (typeof Camera !== 'undefined') Camera.shake(6, 0.6);
}

const necroEase = u => u * u * (3 - 2 * u);

function necroEclStep(dt, G) {
  const E = NecroEcl, S = NecroSand;
  if (!E.on) { S.rise *= Math.exp(-3 * dt); return 0; }
  E.t += dt / Math.max(0.12, (G && G.timeScale) || 1);
  necroEclBeats(E);
  const { inT, holdT, outT } = NECRO_ECL;
  if (E.t < inT) E.u = necroEase(E.t / inT);
  else if (E.t < inT + holdT) E.u = 1;
  else if (E.t < inT + holdT + outT) E.u = 1 + necroEase((E.t - inT - holdT) / outT);
  else { E.on = false; E.u = 0; }
  const amt = necroEclAmount(E.u);
  S.rise += (amt * E.power - S.rise) * (1 - Math.exp(-5 * dt));
  S.gust += (amt * 180 - S.gust) * (1 - Math.exp(-3 * dt));
  if (amt > 0.3 && Math.random() < 0.5) necroSpawnPuff((NecroFg.cam ? NecroFg.cam.x : 0) + (Math.random() - 0.5) * 1000, -8, { vy: -220 - Math.random() * 240, r: 26 + Math.random() * 26, gr: 70, life: 1.5, a: 0.42 * amt, lift: 150 });
  return amt;
}

function necroEclAmount(u) { return u <= 0 || u >= 2 ? 0 : 1 - Math.abs(1 - u); }

// no fim de cada passo o eclipse anda aos saltos na câmera lenta: o desenho suaviza pelo relógio
function necroEclShown() {
  const E = NecroEcl;
  if (!E.on) { E.shown = 0; return 0; }
  if (typeof performance === 'undefined' || (typeof K4_MANUAL !== 'undefined' && K4_MANUAL)) { E.shown = E.u; return E.u; }
  const now = performance.now(), dt = Math.min(0.1, (now - (E.last || now)) / 1000);
  E.last = now;
  E.shown += (E.u - E.shown) * (1 - Math.exp(-NECRO_ECL.rate * dt));
  return E.shown;
}

function necroRuinStep(dt, G, live) {
  const R = NecroRuin, amt = necroEclStep(dt, G);
  necroFrontsStep(dt);
  necroHeatStep(dt, amt * 0.9);
  if (!live) return;
  R.grow = Math.min(1, R.grow + dt / NECRO_CRACK_GROW);
  for (const L of R.wall) for (const q of L) q.t = Math.min(1, q.t + dt / NECRO_CRACK_GROW);
  R.rockV += (-NECRO_ROCK_K * R.rock - NECRO_ROCK_C * R.rockV) * dt;
  R.rock += R.rockV * dt;
  necroTipStep(dt);
}

// ---------- desenho ----------
function necroDrawCrack(ctx, P, t) {
  const n = Math.max(1, Math.floor((P.length - 1) * t));
  for (const [off, col, w] of [[1.5, rgbStr(NECRO_C.bevel, 0.6), 1.5], [0, rgbStr(NECRO_C.inkDeep, 0.92), 2.8]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(P[0][0] + off, P[0][1] + off);
    for (let i = 1; i <= n; i++) ctx.lineTo(P[i][0] + off, P[i][1] + off);
    ctx.stroke();
  }
}

function necroObeliskCracks(ctx) {
  const R = NecroRuin;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const shown = Math.min(R.stage, NECRO_CRACKS.length);
  for (let k = 0; k < shown; k++) {
    const t = k === R.stage - 1 ? R.grow : 1;
    for (const P of NECRO_CRACKS[k]) necroDrawCrack(ctx, P, t);
  }
}

function necroDrawObelisk(ctx, live) {
  const R = NecroRuin, O = NECRO_OB, low = necroObeliskPart('ob:toco', false), up = necroObeliskPart('ob:ponta', true);
  ctx.save();
  ctx.translate(O.x, 0);
  if (live) ctx.rotate(R.rock + R.lean);
  necroBlit(ctx, low);
  if (!live || !R.tip) necroBlit(ctx, up);
  if (live) necroObeliskCracks(ctx);
  ctx.restore();
  if (live && R.tip) necroTipDraw(ctx, up);
}

function necroTipTransform(ctx, T) {
  ctx.translate(T.x, T.y);
  ctx.rotate(T.a);
  ctx.translate(0, -NECRO_TIP_COM);
}

function necroTipDraw(ctx, up) {
  ctx.save();
  necroTipTransform(ctx, NecroRuin.tip);
  necroBlit(ctx, up);
  ctx.restore();
}

function necroObeliskLit(ctx) {
  const R = NecroRuin, O = NECRO_OB;
  ctx.save();
  ctx.translate(O.x, 0);
  ctx.rotate(R.rock + R.lean);
  necroDrawLit(ctx, NECRO_OB_GLYPHS, R.heatOb, 0, R.tip ? NECRO_OB_SPLIT : NECRO_OB_GLYPHS.length);
  ctx.restore();
  if (!R.tip) return;
  ctx.save();
  necroTipTransform(ctx, R.tip);
  necroDrawLit(ctx, NECRO_OB_GLYPHS, R.heatOb, NECRO_OB_SPLIT);
  ctx.restore();
}

function necroDrawColumns(ctx) {
  NECRO_COLS.forEach((C, i) => necroBlit(ctx, necroColumnSprite(i), C.x, 4));
}

function necroColumnsLit(ctx) {
  NECRO_COLS.forEach((C, i) => {
    ctx.save(); ctx.translate(C.x, 4);
    necroDrawLit(ctx, NECRO_COL_GLYPHS[i], NecroRuin.heatCol[i]);
    ctx.restore();
  });
}

function necroDrawWall(ctx, s, x0) {
  const sprite = necroSprite('parede', 0, -1010, 130, 1050, 2.2, necroPaintWall), side = s > 0 ? 1 : 0;
  ctx.save();
  ctx.translate(x0, 0);
  ctx.scale(s, 1);
  ctx.fillStyle = rgbStr(NECRO_C.stoneDark);
  ctx.fillRect(128, -560, 300, 600);
  necroBlit(ctx, sprite);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const q of NecroRuin.wall[side]) necroDrawCrack(ctx, q.pts, q.t);
  necroDrawLit(ctx, NECRO_WALL_GLYPHS, NecroRuin.heatWall[side]);
  ctx.restore();
}
