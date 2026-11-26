// The Ocean Dawn · Convés ao Amanhecer, a física do cenário. O convés de um veleiro em mar aberto, olhando para a popa:
// o navio joga de um bordo ao outro no ritmo da regra Balanço (src/rules/balanco.js, pvvList). O cenário DESENHA a regra
// e a regra não sabe do cenário: aqui só se lê G.M.ruleS (t, rail) e os eventos pvv*. Sem a regra (chave desligada), o
// convés balança num relógio próprio de enfeite, mais manso, e nada toca os lutadores.
// - giro: o plano da luta desenhado gira com a inclinação (até 2,5°; a simulação continua com o chão plano); mastros,
//   castelo e velas adiantam 6 quadros e o horizonte gira ao contrário (é o aviso);
// - velas de pano com física (enchem no fim de cada bordo, murcham na virada), lampião de pêndulo, gaivotas no cordame;
// - barris e rolos de cabo (no máximo 6 corpos) rolam para o lado baixo e batem na amurada; com ela quebrada, vão ao mar;
// - amurada: cada racha tira um balaústre, a quebra abre um vão com cabos pendurados; Homem ao Mar: respingo do lado de
//   fora, o lutador volta pendurado num cabo e sai pingando; KO e final de supremo: uma onda lava o convés de ponta a ponta;
// - água no convés pelo Espelho (§3): a lâmina escorre para o lado baixo e a onda do KO cobre tudo.
// Só apresentação: nada daqui entra na simulação, e o único sorteio é a semente própria do mundo.
'use strict';

const CNV_SEED = 6151;
const CNV_PLANK = 'cnvPlank';
const CNV_TILT_DEG = 2.5;                         // giro máximo do desenho (o chão da simulação é sempre plano)
const CNV_TILT_MAX = CNV_TILT_DEG * Math.PI / 180;
const CNV_LEAD = 6;                               // mastros, castelo e horizonte inclinam 6 quadros antes do convés
const CNV_SEA_K = 0.6;                            // o horizonte gira ao contrário, 60% do convés (câmera a bordo)
const CNV_IDLE_AMP = 0.45;                        // sem regra: o balanço de enfeite é mais manso
const CNV_WARN = 60;                              // aviso da virada: 1 s antes (sino, mostrador e velas murchando)
const CNV_WARN_IN = 1;                            // o aviso acende inteiro no primeiro quadro (não cresce ao longo do segundo)
const CNV_CALM = 1 / 8;                           // o plano da luta nivela (ou volta a girar) em 8 quadros
const CNV_ROLL = 0.07;                            // rolagem física do casco (rad) para as forças de inércia
const CNV_W2 = Math.pow(2 * Math.PI / 9, 2);      // ω² do ciclo de 9 s
const CNV_MAX_BODIES = 6, CNV_MAX_PARTS = 60, CNV_MAX_LOOSE = 4;
const CNV_RAIL = 3;                               // balaústres que racham (a regra aguenta 3 quiques)
const CNV_P = { sky: 0.01, sea: 0.02, far: 0.035, main: 0.14, ship: 0.25, fore: 1.3 };
const CNV_FACE = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;

// geometria comum ao desenho e à física (cada uma na camada dela; y = 0 é sempre a linha do chão)
const CNV_GEO = {
  H: -470,                                                   // horizonte, camada do mar
  castle: { base: -80, deck: -128, rail: -202, half: 1120 }, // castelo de popa, camada do navio (p 0,25)
  mizzen: { x: -60, top: -1700, yard: -830, foot: -490, w: 430, h: 340 },
  main: { x: 90, top: -2100, yard: -1060, foot: -560, w: 720, h: 500 },  // camada p 0,14
  wheel: { x: 330, y: -186, r: 52 },
  posts: [-620, 620], postTop: -282,                         // lampiões da popa
  hang: { x: -60, y: -330, L: 30 },                          // lampião pendurado no mastro
  clino: { x: -60, y: -480, r: 60 },                         // inclinômetro (só com a regra)
  perch: [[-560, -206], [-500, -206], [400, -206], [620, -334], [-330, -560], [250, -640]],
};

const ConvesWorld = { plankKind: CNV_PLANK };

const cnvPeriod = () => (typeof PVV_LIST !== 'undefined' ? PVV_LIST.period : 540);
const cnvTilt = t => Math.sin(TAU * t / cnvPeriod());
const cnvSfx = (n, g) => { if (typeof Sound !== 'undefined' && Sound.sfx) Sound.sfx(n, g); };
// a regra do Balanço, quando é ela que está ligada (?regra= pode forçar outra regra aqui; aí vale o enfeite)
const cnvRule = G => (G && G.M && G.M.ruleId === 'pvvList' && G.M.ruleS ? G.M.ruleS : null);

// ---------- vela de pano (verlet) ----------
// grade de nós em coordenadas da camada, presa no alto à verga; os punhos de baixo vão às escotas com folga. A barriga
// (z, para fora da tela) é uma mola por nó puxada pelo vento: dá o sombreado e encurva a esteira quando a vela enche.
class CnvSail {
  constructor(o) {
    this.o = o; this.C = 7; this.R = 6;
    const n = this.C * this.R;
    this.x = new Float64Array(n); this.y = new Float64Array(n); this.px = new Float64Array(n); this.py = new Float64Array(n);
    this.z = new Float64Array(n); this.vz = new Float64Array(n);
    this.dx = o.w / (this.C - 1); this.dy = o.h / (this.R - 1);
    this.fill = 0.5; this.t = 0;
    this.reset();
  }
  reset() {
    const { o, C, R } = this;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c;
      this.x[i] = this.px[i] = o.x - o.w / 2 + c * this.dx; this.y[i] = this.py[i] = o.yard + r * this.dy;
      this.z[i] = this.vz[i] = 0;
    }
    this.fill = 0.5; this.t = 0;
  }
  // gx, gy: aceleração local (gravidade + inércia da rolagem); fill 0..1; dt fixo
  step(dt, gx, gy, fill) {
    const { C, R, x, y, px, py } = this, n = C * R, d2 = dt * dt;
    this.t += dt; this.fill = fill;
    for (let i = C; i < n; i++) {
      const vx = (x[i] - px[i]) * 0.97, vy = (y[i] - py[i]) * 0.97;
      px[i] = x[i]; py[i] = y[i];
      x[i] += vx + gx * d2; y[i] += vy + gy * d2;
    }
    for (let it = 0; it < 4; it++) this.relax();
    this.belly(dt, fill);
  }
  relax() {
    const { C, R, x, y, o } = this;
    for (let c = 0; c < C; c++) { x[c] = o.x - o.w / 2 + c * this.dx; y[c] = o.yard; }
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c;
      if (c < C - 1) this.link(i, i + 1, this.dx);
      if (r < R - 1) this.link(i, i + C, this.dy);
    }
    // punhos: escotas com folga puxam para baixo e para fora (a vela fica aberta, mas balança)
    const b = (R - 1) * C;
    for (const [i, sx] of [[b, -1], [b + C - 1, 1]]) {
      const tx = o.x + sx * o.w * 0.58, ty = o.yard + o.h + 60, ddx = tx - x[i], ddy = ty - y[i], d = Math.hypot(ddx, ddy);
      if (d > 90) { const k = (d - 90) / d * 0.3; x[i] += ddx * k; y[i] += ddy * k; }
    }
  }
  link(a, b, L) {
    const { x, y } = this, dx = x[b] - x[a], dy = y[b] - y[a], d = Math.hypot(dx, dy) || 1e-6, k = (d - L) / d * 0.5;
    const pa = a < this.C ? 0 : 1, pb = b < this.C ? 0 : 1, s = pa + pb || 1;
    x[a] += dx * k * 2 * pa / s; y[a] += dy * k * 2 * pa / s;
    x[b] -= dx * k * 2 * pb / s; y[b] -= dy * k * 2 * pb / s;
  }
  // barriga: cheia no meio, presa na verga; murcha, a vela panda tremula (a ralinga bate)
  belly(dt, fill) {
    const { C, R, z, vz } = this, slack = 1 - fill, B = this.o.belly || 60;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c, u = c / (C - 1), v = r / (R - 1);
      let tz = fill * B * Math.sin(Math.PI * u) * (0.25 + 0.75 * Math.sin(Math.PI * (0.15 + 0.7 * v)));
      tz += slack * slack * 18 * Math.sin(this.t * 9.5 + c * 1.7 + r * 0.9) * v;
      vz[i] += ((tz - z[i]) * 40 - vz[i] * 7) * dt;
      z[i] += vz[i] * dt;
    }
  }
  kick(power) {
    const { C, R } = this;
    for (let i = C; i < C * R; i++) { this.vz[i] += power * (0.6 + 0.4 * Math.sin(i * 2.3)); this.px[i] -= power * 0.04 * Math.sin(i * 1.3); }
  }
}

// ---------- construção ----------
const CNV_BODY_DEF = [['barrel', -700, 30], ['barrel', -630, 26], ['coil', -520, 26], ['coil', 520, 26], ['barrel', 640, 30], ['barrel', 705, 24]];

function cnvBuildBodies() {
  return CNV_BODY_DEF.map(([kind, x, r], i) => ({ kind, x, x0: x, v: 0, r, ang: i * 1.3, y: 0, vy: 0, on: true }));
}

function cnvBuildGulls(rr) {
  return CNV_GEO.perch.map((p, i) => ({ i, perch: i, x: p[0], y: p[1], vx: 0, vy: 0, mode: 0, t: 0, fly: 0, flap: rr() * TAU, face: i % 2 ? 1 : -1, peck: rr() * 6 }));
}

function cnvRailState() { return { hp: CNV_RAIL, shake: 0, vs: 0, ropes: null, flash: 0 }; }

function cnvWorldReset() {
  const W = ConvesWorld, rr = rng(CNV_SEED);
  Object.assign(W, {
    rr, t: 0, time: 0, rule: false, k: 0.5, kq: 0.5,
    a: 0, aBg: 0, rot: 0, rotBg: 0, rotSea: 0, phys: 0, peak: 0, calm: 1,
    warn: 0, warnK: 0, warnDir: 0, warnOn: false, warnDraws: 0, tiltFlash: 0,
    slosh: 0, flow: 0, wash: null, parts: [], loose: [], climb: [null, null],
    rail: [cnvRailState(), cnvRailState()], bodies: cnvBuildBodies(), gulls: cnvBuildGulls(rr),
    lamp: { a: 0, va: 0 }, bell: { a: 0, va: 0 }, lit: 1, smoke: 0, flare: 0, ph: 0,
    sails: [new CnvSail(Object.assign({ belly: 92 }, CNV_GEO.main)), new CnvSail(Object.assign({ belly: 70 }, CNV_GEO.mizzen))],
    sfxT: { creak: 0, barrel: 0, sail: 0, splash: 0 }, sailFull: false,
  });
  if (W.agua) W.agua.reset();
  if (typeof Molhado !== 'undefined') Molhado.reset();
}

// ---------- água no convés (Espelho) ----------
// a lâmina corre para o lado baixo (com atraso: água tem inércia) e a onda do KO cobre o convés atrás da frente
function cnvWaterDepth(x) {
  const W = ConvesWorld, s = W.slosh, side = s < 0 ? -1 : 1;
  let d = 0.3 * Math.min(1, Math.abs(s) * 1.4) * sstep(0.45, 1, (x * side) / CNV_FACE) * (0.7 + 0.3 * Math.sin(x * 0.013 + W.flow * 0.004));
  const w = W.wash;
  if (w) {
    const behind = (w.x - x) * w.dir;
    if (behind > -40) d += w.amp * sstep(-40, 90, behind) * Math.exp(-Math.max(0, behind) / 1700);
  }
  return d > 1 ? 1 : d;
}

// No convés a água é uma lâmina de dedo deitada nas tábuas, vista de cima em perspectiva: quem a desenha é o convés
// (cnvDrawDeckWater, em conves-deck.js). Do Espelho ficam o reflexo dos lutadores, os respingos, as coroas, os anéis e
// a espuma nas canelas. O corpo, o brilho, a pele e a linha d'água do Espelho são de água funda vista DE LADO: aqui
// virariam uma barra reta e cinzenta na altura do tornozelo, atravessando a tela. Nesta instância (só nela) saem.
const CNV_WATER_OFF = ['drawBody', 'drawSheen', 'drawSkin', 'drawLine'];

function cnvMakeWater() {
  if (typeof Espelho === 'undefined') return null;
  const A = Espelho.make({
    x0: -1400, x1: 1400, cells: 72, y: 0, tension: 0.03, damp: 0.985, level: 1, deep: 5, near: 360,
    depthAt: x => cnvWaterDepth(x), film: 0.3, reflect: 0.55, caustics: 0, rays: 0, alpha: [0.24, 0.34, 0.46], key: 'cnv:agua', seed: CNV_SEED + 5,
    onSplash: (x, f, kind) => {
      const W = ConvesWorld;
      if (f < 0.28 || W.sfxT.splash > 0) return;
      W.sfxT.splash = 0.18;
      cnvSfx('cnvSplash', clamp(f * 0.5, 0.15, 0.6));
    },
  });
  for (const fn of CNV_WATER_OFF) A[fn] = () => {};
  return A;
}

// ---------- passo ----------
// Camera.toScreen (o motor) não conhece cam.rot. Os efeitos que se desenham em coordenadas de tela ancorados por ele (as
// cinemáticas de supremo e o Reino do Sonho do Senhor do Sono) ficariam até ~40 px fora do plano da luta girado; enquanto
// um deles está no ar, o plano da luta nivela (o fundo continua jogando, só o convés da luta para de girar).
function cnvScreenLocked(G) {
  const M = G && G.M;
  if (!M) return false;
  return !!M.cine || !!(M.fighters && M.fighters.some(F => F && F.snoRealmT > 0));
}

function cnvTiltStep(W, G) {
  const R = cnvRule(G), half = cnvPeriod() / 2;
  let t, amp;
  if (R) { t = R.t; amp = 1; } else { W.t++; t = W.t; amp = CNV_IDLE_AMP; }
  W.rule = !!R;
  W.ph = t / cnvPeriod();
  const a = amp * cnvTilt(t), aBg = amp * cnvTilt(t + CNV_LEAD);
  // virada de round (a regra volta a t = 0): o desenho alcança em poucos quadros em vez de saltar
  const jump = Math.abs(a - W.a) > 0.05;
  W.a = jump ? lerp(W.a, a, 0.2) : a;
  W.aBg = jump ? lerp(W.aBg, aBg, 0.2) : aBg;
  W.calm = clamp(W.calm + (cnvScreenLocked(G) ? -CNV_CALM : CNV_CALM), 0, 1);
  W.rot = W.a * CNV_TILT_MAX * W.calm; W.rotBg = W.aBg * CNV_TILT_MAX; W.rotSea = -CNV_SEA_K * W.rotBg;
  W.phys = W.aBg * CNV_ROLL;
  if (!R) { W.warn = 0; W.warnK = 0; W.warnOn = false; return; }
  const left = half - (t % half), on = left <= CNV_WARN && t > 0;
  W.warn = on ? 1 - left / CNV_WARN : 0;                                  // quanto do segundo já passou
  W.warnK = on ? Math.min(1, (CNV_WARN + 1 - left) / CNV_WARN_IN) : 0;    // força do aviso: inteira desde o começo
  W.warnDir = Math.sign(cnvTilt(t + left + 1)) || 1;
  if (on && !W.warnOn) cnvWarnStart(W);
  W.warnOn = on;
}

// começo do aviso: o sino bate, as velas dão um estalo e panejam, e o mar bate no costado do novo lado baixo
function cnvWarnStart(W) {
  cnvSfx('cnvBell', 0.55);
  W.bell.va += 3.2;
  W.sails.forEach(S => S.kick(-70));
  cnvSprayColumn(W, W.warnDir * (CNV_FACE + 60), 12, 0.8);
  cnvSfx('cnvSplash', 0.3);
}

// o casco geme no fim de cada bordo (quando a inclinação para de crescer)
function cnvCreakStep(W) {
  const mag = Math.abs(W.aBg);
  if (mag < W.peak - 0.002 && W.peak > 0.3 && W.sfxT.creak <= 0) { cnvSfx('cnvCreak', clamp(W.peak * 0.45, 0.15, 0.45)); W.sfxT.creak = 2.5; }
  W.peak = mag < W.peak ? Math.max(mag, W.peak - 0.02) : mag;
}

function cnvBodiesStep(W, dt) {
  const B = W.bodies, lim = CNV_FACE - 6;
  for (const b of B) {
    if (!b.on) continue;
    const barrel = b.kind === 'barrel';
    let acc = barrel ? 300 * W.a : 0;
    if (!barrel && Math.abs(W.a) > 0.35) acc = 240 * (W.a - Math.sign(W.a) * 0.35);
    b.v = clamp((b.v + acc * dt) * Math.exp(-(barrel ? 0.5 : 2.2) * dt), -620, 620);
    b.x += b.v * dt;
    if (barrel) b.ang += b.v * dt / b.r;
    if (b.y < 0 || b.vy < 0) { b.vy += 1800 * dt; b.y += b.vy * dt; if (b.y >= 0) { b.y = 0; b.vy = Math.abs(b.vy) > 160 ? -b.vy * 0.3 : 0; } }
    cnvBodyWall(W, b, lim);
  }
  cnvBodiesCollide(B);
}

function cnvBodyWall(W, b, lim) {
  const side = b.x > 0 ? 1 : -1;
  if (Math.abs(b.x) < lim - b.r) return;
  const R = W.rail[side < 0 ? 0 : 1];
  if (R.hp === 0 && b.v * side > 0) { cnvBodyOverboard(W, b, side); return; }
  b.x = side * (lim - b.r);
  if (b.v * side <= 0) return;
  const hit = Math.abs(b.v);
  b.v = -b.v * 0.35;
  if (hit > 70) {
    R.vs += side * hit * 0.02;
    if (W.sfxT.barrel <= 0) { cnvSfx('cnvBarrel', clamp(hit / 700, 0.12, 0.6)); W.sfxT.barrel = 0.12; }
    if (b.kind === 'barrel' && hit > 220) b.vy = -hit * 0.4;
  }
}

function cnvBodiesCollide(B) {
  const on = B.filter(b => b.on).sort((p, q) => p.x - q.x);
  for (let i = 0; i + 1 < on.length; i++) {
    const p = on[i], q = on[i + 1], gap = q.x - p.x - (p.r + q.r) * 0.9;
    if (gap >= 0) continue;
    p.x += gap / 2; q.x -= gap / 2;
    if (p.v > q.v) { const m = (p.v + q.v) / 2, d = (p.v - q.v) / 2 * 0.5; p.v = m - d; q.v = m + d; }
  }
}

function cnvBodyOverboard(W, b, side) {
  b.on = false;
  cnvSprayColumn(W, side * (CNV_FACE + 70), 10, 0.6);
  cnvSfx('cnvSplash', 0.4);
}

function cnvPartsStep(W, dt) {
  const P = W.parts;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.age += dt;
    if (p.rest) { if (p.age > p.life) P.splice(i, 1); continue; }
    p.vy += (p.kind === 'chip' ? 1900 : 1500) * dt; p.vx *= 0.995;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    const inside = Math.abs(p.x) < CNV_FACE;
    if (p.kind === 'chip' && inside && p.y >= -2 && p.vy > 0) { p.y = -2; p.rest = true; p.age = 0; p.life = 1.6; continue; }
    if (p.age > p.life || p.y > 420 || (p.kind === 'spray' && inside && p.y > 0 && p.vy > 0)) P.splice(i, 1);
  }
}

function cnvAddPart(W, p) {
  W.parts.push(Object.assign({ age: 0, rot: 0, vr: 0, rest: false }, p));
  while (W.parts.length > CNV_MAX_PARTS) W.parts.shift();
}

function cnvChips(W, x, y, n, dir, speed) {
  const rr = W.rr;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (rr() - 0.5) * 1.6 + (dir || 0) * 0.5, sp = speed * (0.5 + rr() * 0.7);
    cnvAddPart(W, { kind: 'chip', x: x + (rr() - 0.5) * 30, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 2, s: 5 + rr() * 7, rot: rr() * TAU, vr: (rr() - 0.5) * 22 });
  }
}

function cnvSprayColumn(W, x, n, power) {
  const rr = W.rr;
  for (let i = 0; i < n; i++) {
    const sp = (900 + rr() * 900) * power;
    cnvAddPart(W, { kind: 'spray', x: x + (rr() - 0.5) * 70, y: 140 + rr() * 40, vx: (rr() - 0.5) * 260, vy: -sp, life: 2.2, s: 4 + rr() * 9 });
  }
}

// gaivotas: pousadas bicam e viram a cabeça; assustadas sobem em espiral e voltam ao poleiro depois de uns segundos
function cnvGullsStep(W, dt) {
  for (const g of W.gulls) {
    g.flap += dt * (g.mode ? 14 : 0);
    g.peck += dt;
    if (g.mode === 0) continue;
    g.t += dt;
    const P = CNV_GEO.perch[g.perch];
    if (g.mode === 1) {
      const cx = 0, cy = -760, ang = Math.atan2(g.y - cy, g.x - cx) + 0.9, R = 560 + (g.i % 3) * 60;
      const tx = cx + Math.cos(ang) * R, ty = cy + Math.sin(ang) * R * 0.45;
      g.vx += ((tx - g.x) * 1.6 - g.vx * 1.1) * dt; g.vy += ((ty - g.y) * 1.6 - g.vy * 1.1) * dt;
      if (g.t > g.fly) { g.mode = 2; g.t = 0; }
    } else {
      g.vx += ((P[0] - g.x) * 4 - g.vx * 2.6) * dt; g.vy += ((P[1] - g.y) * 4 - g.vy * 2.6) * dt;
      if (Math.hypot(P[0] - g.x, P[1] - g.y) < 6 && g.t > 0.8) { g.mode = 0; g.x = P[0]; g.y = P[1]; g.vx = g.vy = 0; }
    }
    g.x += g.vx * dt; g.y += g.vy * dt;
    if (Math.abs(g.vx) > 20) g.face = g.vx > 0 ? 1 : -1;
  }
}

function cnvScareGulls(W) {
  let n = 0;
  for (const g of W.gulls) {
    if (g.mode !== 0) continue;
    g.mode = 1; g.t = 0; g.fly = 5 + W.rr() * 4; g.vx = (g.x > 0 ? 1 : -1) * (120 + W.rr() * 160); g.vy = -(300 + W.rr() * 200); n++;
  }
  if (n) cnvSfx('cnvGull', 0.5);
  return n;
}

// aceleração local de uma peça presa ao navio a `h` acima do eixo de rolagem: gravidade inclinada + inércia da rolagem.
// Na tela o navio gira rotBg e o mundo (o horizonte) rotSea: a gravidade, no referencial do navio, faz rotBg − rotSea
function cnvLocalG(W, g, h) {
  const q = W.rotBg - W.rotSea;
  return [g * Math.sin(q) + h * CNV_W2 * W.phys, g * Math.cos(q)];
}

function cnvSailsStep(W, dt) {
  const fill = 0.28 + 0.72 * Math.pow(Math.min(1, Math.abs(W.aBg) * 1.25), 0.7) * (1 - 0.8 * W.warnK);
  W.sails.forEach((S, i) => {
    const [gx, gy] = cnvLocalG(W, 700, 1700 + i * 300);
    S.step(dt, gx, gy, fill);
  });
  const full = fill > 0.86;
  if (full && !W.sailFull && W.sfxT.sail <= 0) { cnvSfx('cnvSail', 0.4); W.sfxT.sail = 2; }
  W.sailFull = full;
}

// lampião pendurado: pêndulo que segue a gravidade inclinada e a inércia da rolagem (atrasado, como o de verdade)
function cnvLampStep(W, dt) {
  const L = W.lamp, [gx, gy] = cnvLocalG(W, 1500, 900);
  const eq = Math.atan2(gx, gy);
  L.va += (-9 * Math.sin(L.a - eq) - 1.1 * L.va) * dt;
  L.a += L.va * dt;
  const B = W.bell;
  B.va += (-16 * Math.sin(B.a - eq) - 1.4 * B.va) * dt;
  B.a += B.va * dt;
  const lit = clamp((0.64 - W.k) / 0.08, 0, 1);
  if (W.lit > 0.5 && lit <= 0.5) W.smoke = 1;
  W.lit = lit;
  W.smoke = Math.max(0, W.smoke - dt * 0.6);
  W.flare = Math.max(0, W.flare - dt * 2);
}

function cnvRailsStep(W, dt) {
  W.rail.forEach((R, i) => {
    R.vs += (-R.shake * 260 - R.vs * 9) * dt;
    R.shake += R.vs * dt;
    R.flash = Math.max(0, R.flash - dt * 1.5);
    if (!R.ropes) return;
    const s = i ? 1 : -1, sw = 30 * W.a + 18 * Math.sin(W.time * 1.7 + i);
    R.ropes.forEach((rope, j) => { rope.step(cnvGapAnchor(s, j)); rope.kick(rope.pts[rope.n - 1][0], rope.pts[rope.n - 1][1], sw * 0.6, 0, 200); });
  });
}

// pontas do vão: onde o corrimão quebrado solta os dois cabos
function cnvGapAnchor(s, j) { return [s * CNV_FACE - s * (j ? 30 : 128), -128]; }

function cnvRopesStep(W, dt) {
  for (let i = W.loose.length - 1; i >= 0; i--) {
    const L = W.loose[i];
    L.age += dt;
    L.ay -= dt * 260 * Math.max(0, L.age - 0.6);
    L.rope.step([L.ax, L.ay]);
    if (L.age > 3) W.loose.splice(i, 1);
  }
  W.climb.forEach(c => { if (c) c.age += dt; });
}

// a onda do KO: a frente atravessa o convés, molha quem alcança, empurra os barris e escorre pelos embornais
function cnvWashStep(W, dt, G) {
  const w = W.wash;
  if (!w) return;
  w.age += dt;
  const was = w.x;
  if (Math.abs(w.x) < 1300 || w.x * w.dir < 0) w.x += w.dir * 1700 * dt;
  w.amp = 0.85 * Math.exp(-Math.max(0, w.age - 1.4) / 1.1);
  const inside = Math.abs(w.x) < CNV_FACE;
  for (const b of W.bodies) if (b.on && (b.x - was) * w.dir >= 0 && (b.x - w.x) * w.dir < 0) { b.v += w.dir * 380; if (b.kind === 'barrel') b.vy = -220; }
  if (G && G.M && G.M.fighters) G.M.fighters.forEach((F, i) => {
    if (!w.wet[i] && (F.x - w.x) * w.dir < 0) { w.wet[i] = true; if (typeof Molhado !== 'undefined') Molhado.wet(i, 0.85); }
  });
  if (inside && W.agua && ((w.age * 60) | 0) % 3 === 0) W.agua.splash(w.x, 0.5, { force: true, dir: w.dir, wide: 1.4 });
  if (inside && W.rr() < 0.7) cnvAddPart(W, { kind: 'spray', x: w.x + (W.rr() - 0.5) * 40, y: -20, vx: w.dir * (200 + W.rr() * 300), vy: -(300 + W.rr() * 500), life: 1.2, s: 4 + W.rr() * 6 });
  if (w.age > 5) W.wash = null;
}

function cnvWaterStep(W, dt, G) {
  const A = W.agua;
  if (!A) return;
  if (!(G && G.M && G.M.hitstop > 0)) { W.slosh += (W.a - W.slosh) * (1 - Math.exp(-1.6 * dt)); W.flow = (W.flow + 240 * W.slosh * dt) % 4000; }
  A.k = W.k;
  A.light = typeof Alvorada !== 'undefined' ? Alvorada.tint(W.k) : [255, 244, 228];
  A.sunX = 520; A.glint = Math.max(0, 1 - Math.abs(W.k - 0.6) * 2.4) * 0.6;
  A.step(dt, G);
}

function cnvWorldStep(dt, G) {
  const W = ConvesWorld;
  W.k = typeof Alvorada !== 'undefined' ? Alvorada.smooth(G) : 0.5;
  W.kq = Math.round(W.k * 16) / 16;
  if (typeof Molhado !== 'undefined' && W.agua) Molhado.surface = W.agua;
  const frozen = !!(G && G.M && G.M.hitstop > 0);
  if (!frozen) cnvTiltStep(W, G);
  if (!frozen) cnvWashStep(W, dt, G);
  cnvWaterStep(W, dt, G);
  if (G && typeof Molhado !== 'undefined') Molhado.step(dt, G);
  if (frozen) return; // no hitstop o mundo congela junto com os lutadores
  W.time += dt;
  for (const k in W.sfxT) W.sfxT[k] -= dt;
  W.tiltFlash = Math.max(0, W.tiltFlash - dt * 1.4);
  cnvRailSync(W, G);
  cnvCreakStep(W);
  cnvBodiesStep(W, dt);
  cnvPartsStep(W, dt);
  cnvGullsStep(W, dt);
  cnvSailsStep(W, dt);
  cnvLampStep(W, dt);
  cnvRailsStep(W, dt);
  cnvRopesStep(W, dt);
}

// ---------- amurada ----------
// a regra é a dona da amurada: o desenho segue G.M.ruleS.rail (os eventos dão o efeito; isto só alinha o que faltou)
function cnvRailSync(W, G) {
  const R = cnvRule(G);
  if (!R) return;
  for (let i = 0; i < 2; i++) {
    const hp = R.rail[i], V = W.rail[i];
    if (hp > V.hp) W.rail[i] = cnvRailState();
    else if (hp < V.hp) cnvRailSet(W, i ? 1 : -1, hp, false);
  }
}

function cnvRailSet(W, side, hp, fx) {
  const V = W.rail[side < 0 ? 0 : 1];
  if (hp >= V.hp) return;
  const lost = V.hp - hp;
  V.hp = hp;
  V.vs += side * 3; V.flash = 1;
  if (hp === 0 && !V.ropes && typeof PhysRope !== 'undefined') {
    V.ropes = [0, 1].map(j => { const r = new PhysRope(7, j ? 96 : 120, { grav: 1500, damp: 0.985, floor: -2 }); const a = cnvGapAnchor(side, j); r.reset(a[0], a[1]); return r; });
  }
  if (!fx) return;
  const x = side * (CNV_FACE - 80);
  cnvChips(W, x, -96, 4 + lost * 2, -side, 520);
  if (typeof Kairos !== 'undefined') Kairos.debris(CNV_PLANK, x, -96, 2 + lost, { dir: side > 0 ? 200 : -20, spread: 70, speed: 420, size: 8, life: 2.4, colors: [0xd8b48a, 0xb88a5c, 0x8a603e] });
}

function cnvRailCrack(W, e) {
  const side = e.side || 1;
  cnvRailSet(W, side, Math.max(0, e.rail !== undefined ? e.rail : W.rail[side < 0 ? 0 : 1].hp - 1), true);
  cnvSfx('cnvRail', 0.6);
}

function cnvRailBreak(W, e) {
  const side = e.side || 1;
  cnvRailSet(W, side, 0, true);
  cnvChips(W, side * (CNV_FACE - 60), -120, 8, -side, 700);
  cnvSfx('cnvRailBreak', 0.8);
  cnvSfx('cnvRope', 0.4);
  if (typeof HUD !== 'undefined' && HUD.announce) HUD.announce('AMURADA QUEBRADA', { dur: 1.1, size: 76, color: '#ffd28a', y: 0.32 });
}

// ---------- Homem ao Mar ----------
function cnvOverboard(W, e, G) {
  const side = e.side || (e.x > 0 ? 1 : -1), slot = e.slot === 1 ? 1 : 0;
  cnvSprayColumn(W, side * (CNV_FACE + 60), 26, 1);
  if (W.agua) W.agua.splash(side * (CNV_FACE - 70), 1.2, { force: true, wide: 2, dir: -side, slot });
  if (typeof Molhado !== 'undefined') Molhado.wet(slot, 1);
  W.climb[slot] = { side, age: 0, ax: side * 360, ay: -1450 };
  if (typeof Kairos !== 'undefined') { Kairos.wave(side * CNV_FACE, -60, { amp: 24, r: 460 }); Kairos.light(side * CNV_FACE, -80, [210, 240, 255], 420, 0.5, 0.6); }
  cnvSfx('cnvSplash', 1);
  cnvSfx('cnvRope', 0.6);
  if (typeof HUD !== 'undefined' && HUD.announce) HUD.announce('HOMEM AO MAR!', { dur: 1.3, size: 104, color: '#9fe2ff', y: 0.3 });
  void G;
}

// pousou de volta: o cabo solta e sobe balançando; respingo onde ele pisa
function cnvBack(W, e, G) {
  const slot = e.slot === 1 ? 1 : 0, c = W.climb[slot];
  W.climb[slot] = null;
  if (W.agua) W.agua.splash(e.x || 0, 0.6, { force: true, slot, wide: 1.5 });
  if (!c || typeof PhysRope === 'undefined') return;
  const rope = new PhysRope(10, 760, { grav: 1500, damp: 0.99, floor: 1e6 });
  rope.reset(c.ax, c.ay);
  const hx = e.x || 0, hy = (e.y || 0) - 150;
  rope.pts.forEach((p, i) => { const u = i / (rope.n - 1); p[0] = rope.old[i][0] = lerp(c.ax, hx, u); p[1] = rope.old[i][1] = lerp(c.ay, hy, u); });
  W.loose.push({ rope, ax: c.ax, ay: c.ay, age: 0 });
  while (W.loose.length > CNV_MAX_LOOSE) W.loose.shift();
  cnvSfx('cnvRope', 0.35);
  void G;
}

// ---------- reações ----------
function cnvBigHit(W, x, dir) {
  cnvChips(W, x, -6, 6, dir, 560);
  if (typeof Kairos !== 'undefined') Kairos.debris(CNV_PLANK, x, -8, 3, { dir: -90, spread: 110, speed: 400, size: 7, life: 2.2, colors: [0xe6c8a0, 0xc49a6c, 0x9a6e48] });
  for (const b of W.bodies) {
    const d = Math.abs(b.x - x);
    if (!b.on || d > 520) continue;
    const k = 1 - d / 520;
    b.v += (b.x >= x ? 1 : -1) * 320 * k;
    if (b.kind === 'barrel') b.vy = Math.min(b.vy, -380 * k);
  }
  cnvScareGulls(W);
  W.sails.forEach(S => S.kick(60));
  W.lamp.va += (dir || 1) * 1.8;
  cnvSfx('cnvPlank', 0.5);
}

function cnvStartWash(W, dir) {
  const d = dir || 1;
  W.wash = { x: -d * (CNV_FACE + 80), dir: d, age: 0, amp: 0.85, wet: [false, false] };
  cnvSprayColumn(W, -d * (CNV_FACE + 40), 22, 1.1);
  W.bodies.forEach(b => { if (b.on) b.vy = -160; });
  if (typeof Kairos !== 'undefined') Kairos.wave(-d * CNV_FACE, -100, { amp: 28, r: 560, life: 0.7 });
  cnvSfx('cnvWash', 0.9);
}

function cnvWall(W, e) {
  const side = e.side || 1, R = W.rail[side < 0 ? 0 : 1];
  R.vs += side * 4;
  cnvChips(W, side * (CNV_FACE - 30), clamp(e.y || -120, -150, -40), 3, -side, 420);
  for (const b of W.bodies) if (b.on && b.x * side > 300) b.v -= side * 140;
  W.sails.forEach(S => S.kick(30));
  cnvSfx('cnvRail', 0.4);
}

function cnvThump(W, e, G) {
  const x = e.x || 0;
  for (const b of W.bodies) if (b.on && Math.abs(b.x - x) < 360 && b.kind === 'barrel') b.vy = Math.min(b.vy, -200);
  cnvChips(W, x, -4, 2, 0, 300);
  if (W.agua) W.agua.onEvent(e, G);
  cnvSfx('cnvPlank', 0.3);
}

function cnvRoundStart(W) {
  W.rail = [cnvRailState(), cnvRailState()];
  W.wash = null; W.climb = [null, null]; W.loose = [];
  W.bodies.forEach(b => { if (!b.on) { b.on = true; b.x = b.x0; b.v = 0; b.y = 0; b.vy = 0; } });
}

function cnvWorldEvent(e, G) {
  const W = ConvesWorld;
  switch (e.type) {
    case 'hit':
      if (e.ko) { cnvBigHit(W, e.px || 0, e.dir); cnvStartWash(W, e.dir); } else if ((e.big || 0) >= 2) cnvBigHit(W, e.px || 0, e.dir);
      break;
    case 'cineFinal': cnvBigHit(W, e.px || 0, e.dir); cnvStartWash(W, e.dir); break;
    case 'wallBounce': cnvWall(W, e); break;
    case 'groundBounce': case 'koLand': cnvThump(W, e, G); break;
    case 'land': case 'jump': case 'dash': case 'brake': case 'knockdown': if (W.agua) W.agua.onEvent(e, G); break;
    case 'superFlash': W.flare = 1; break;
    case 'roundStart': cnvRoundStart(W); break;
    case 'pvvTilt': W.tiltFlash = 1; W.sails.forEach(S => S.kick(40)); cnvSfx('cnvCreak', 0.5); break;
    case 'pvvRailCrack': cnvRailCrack(W, e); break;
    case 'pvvRailBreak': cnvRailBreak(W, e); break;
    case 'pvvOverboard': cnvOverboard(W, e, G); break;
    case 'pvvBack': cnvBack(W, e, G); break;
    default: break;
  }
}

// impressão digital do estado (testes: reset devolve o começo; hitstop não mexe em nada)
function cnvFingerprint() {
  const W = ConvesWorld, r = v => Math.round(v * 1e4) / 1e4;
  return JSON.stringify({
    t: W.t, time: r(W.time), a: r(W.a), aBg: r(W.aBg), slosh: r(W.slosh), warn: r(W.warn),
    bodies: W.bodies.map(b => [r(b.x), r(b.v), r(b.ang), r(b.y), b.on]), parts: W.parts.map(p => [r(p.x), r(p.y), p.kind]),
    gulls: W.gulls.map(g => [r(g.x), r(g.y), g.mode]), lamp: [r(W.lamp.a), r(W.lamp.va)], lit: r(W.lit),
    rail: W.rail.map(R => [R.hp, r(R.shake), !!R.ropes]), wash: W.wash && [r(W.wash.x), r(W.wash.amp)],
    sails: W.sails.map(S => [r(S.x[S.x.length - 1]), r(S.y[S.y.length - 1]), r(S.z[17])]), climb: W.climb.map(c => !!c), loose: W.loose.length,
    agua: W.agua ? [W.agua.count(), r(W.agua.energy())] : null,
  });
}

ConvesWorld.agua = cnvMakeWater();
cnvWorldReset();
