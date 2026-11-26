// Monge do Gelo (versão final, motor 4.5): aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - NEVE NA PÁ: de 0 a 3 montes dentro da lâmina (o número vem de F.mglNeve; o boneco da seleção, sem o campo, mostra
//    dois). Cada monte tem uma mola (VecSpring) ao longo da lâmina: escorrega para a borda quando a pá desce, volta
//    quando ela sobe e fica para trás no giro. Monte que some cai em pó.
//  - ORELHEIRAS do gorro: as tiras de pano (look.cloth 'orelhaB' e 'orelhaF', pesadas) e os CORDÕES: duas PhysRope de
//    6 nós presas na ponta de cada orelheira, com borla de lã, que chicoteiam nos giros.
//  - PINGENTES do gorro: quatro PhysRope de 3 nós, duras, na borda de pele; balançam ao apanhar e no pouso e tilintam
//    (mglTinkle, no máximo um a cada 20 quadros).
//  - MALA: duas PhysRope de 7 nós (27 contas foscas de geada) presas atrás e na frente do pescoço; as pontas se juntam
//    no guru de gelo e o passo final as mantém a no máximo 14 u uma da outra.
//  - GORRO: o cilindro alto de pele de iaque tem uma mola própria (pula ao apanhar, assenta no pouso).
//  - HÁLITO: baforadas de vapor com semente (o slot e o relógio da vista), mais fortes depois do esforço.
//  - Pano: rede de segurança (valor não finito ou longe demais do corpo: ready = false).
'use strict';

const MGL_CORDAO_N = 6, MGL_CORDAO_LEN = 30, MGL_PINGENTE_N = 3, MGL_PINGENTE_LEN = 11, MGL_MALA_N = 7, MGL_MALA_LEN = 44;
const MGL_MALA_GAP = 14, MGL_MONTE_N = 3, MGL_GORRO_MAX = 16, MGL_TINKLE_GAP = 20, MGL_PUFF_MAX = 7;
// onde ficam os pingentes na borda do gorro (b: de trás para a frente, em raios da cabeça) e o comprimento de cada um
const MGL_PINGENTES = [[-1.08, 1], [-0.84, 0.85], [-0.6, 0.72], [-0.36, 0.6]];
// tinta, pele, gelo e neve (a paleta inteira fica em CHAR_DEFS.ice.look.mgl)
const MGL_INK = '#120e0b', MGL_ICE_RGB = '159,230,255', MGL_SNOW_RGB = '242,248,252', MGL_GLOW_RGB = '140,215,255';

// mola vetorial: a do motor 4.5 (VecSpring) quando existe; a mesma conta aqui para quem desenha sem o 4.5
class MglSpring {
  constructor(n, hz, zeta) { this.n = n; this.w = TAU * hz; this.z = zeta; this.x = new Float32Array(n); this.v = new Float32Array(n); }
  kick(i, v) { this.v[i] += v; }
  step(dt) { for (let i = 0; i < this.n; i++) { this.v[i] += (-this.w * this.w * this.x[i] - 2 * this.z * this.w * this.v[i]) * dt; this.x[i] += this.v[i] * dt; } }
}
const mglNewSpring = (n, hz, zeta) => (typeof VecSpring === 'function' ? new VecSpring(n, hz, zeta) : new MglSpring(n, hz, zeta));

// referencial da cabeça: u (do pescoço para o alto da cabeça), n (para a frente do rosto); at(a, b) em raios
function mglHeadFrame(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr, c = S.head;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return { f, hr, c, ux, uy, nx, ny, at: (a, b) => [c[0] + ux * a * hr + nx * b * hr, c[1] + uy * a * hr + ny * b * hr] };
}
// referencial do tronco (do quadril ao pescoço)
function mglTorsoFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa: Math.max(0.35, Math.abs(S.face)), ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// a pá: eixo do cabo (do T para a lâmina), a normal e a base da lâmina (40 u antes da borda)
function mglBladeFrame(S) {
  if (!S.tip || !S.butt) return null;
  const s = S.R.s, dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const deep = 40 * s, f = Math.sign(S.face) || 1;
  // a largura da lâmina em 3/4: a direção que sai da tela (oblíqua, para cima e para a frente) mais um pouco da normal
  // do cabo, para a placa nunca virar uma linha
  const wx = f * 0.46 - uy * 0.24, wy = -0.3 + ux * 0.24;
  return { s, L, ux, uy, nx: -uy, ny: ux, wx, wy, f, deep, base: [S.tip[0] - ux * deep, S.tip[1] - uy * deep], edge: S.tip };
}
const mglPunhadosVis = F => (F && F.mglNeve !== undefined ? clamp(Math.floor(F.mglNeve / 30), 0, 3) : 2);

function mglAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, fan: 0, jolt: 0, tinkleT: 0, effort: 0, vx: 0, vy: 0, clothResets: 0,
    cordF: new PhysRope(MGL_CORDAO_N, MGL_CORDAO_LEN, { grav: 1700, damp: 0.93, floor: -1 }),
    cordB: new PhysRope(MGL_CORDAO_N, MGL_CORDAO_LEN, { grav: 1700, damp: 0.93, floor: -1 }),
    pingentes: MGL_PINGENTES.map(p => new PhysRope(MGL_PINGENTE_N, MGL_PINGENTE_LEN * p[1], { grav: 2400, damp: 0.86, floor: -1 })),
    malaA: new PhysRope(MGL_MALA_N, MGL_MALA_LEN, { grav: 2000, damp: 0.9, floor: -1 }),
    malaB: new PhysRope(MGL_MALA_N, MGL_MALA_LEN * 0.86, { grav: 2000, damp: 0.9, floor: -1 }),
    montes: Array.from({ length: MGL_MONTE_N }, (_, i) => ({ i, x: 0, v: 0, on: 0, u0: 0.3 + i * 0.24 })),
    monteMola: mglNewSpring(MGL_MONTE_N, 2.6, 0.32),
    gorro: { x: 0, y: 0, vx: 0, vy: 0, tilt: 0 }, guru: [0, 0], puffs: [], ears: null, lastHead: null, bladeV: 0, lastBlade: null,
  };
  ex.step = (F, T, S, live) => mglRigStep(view, ex, F, S, live);
  // apanhou: o gorro pula, cordões e pingentes chicoteiam, o pano sopra e a neve balança na lâmina
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, S = ex.S;
    const c = S ? S.head : [0, -150];
    ex.gorro.vx += d * (120 + dmg * 4); ex.gorro.vy -= 90 + dmg * 3;
    for (const r of [ex.cordF, ex.cordB, ...ex.pingentes]) r.kick(c[0], c[1], d * m, -m * 0.5, 160);
    for (const r of [ex.malaA, ex.malaB]) r.kick(c[0], c[1] + 40, d * m * 0.6, -m * 0.3, 180);
    for (let i = 0; i < MGL_MONTE_N; i++) ex.monteMola.kick(i, (d * 0.6 + 0.4) * (0.5 + dmg / 120));
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.7, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    mglTinkle(ex, 0.5 + Math.min(0.4, dmg / 150));
  };
  ex.recoil = () => { ex.heat = Math.max(ex.heat, 0.6); for (let i = 0; i < MGL_MONTE_N; i++) ex.monteMola.kick(i, 0.5); };
  ex.land = v => {
    ex.gorro.vy += Math.min(420, v * 0.22);
    const c = ex.S ? ex.S.head : [0, -150];
    for (const r of ex.pingentes) r.kick(c[0], c[1], 0, v * 0.5, 120);
    for (const r of [ex.cordF, ex.cordB]) r.kick(c[0], c[1], 0, v * 0.3, 160);
    for (let i = 0; i < MGL_MONTE_N; i++) ex.monteMola.kick(i, v / 900);
    if (v > 700) mglTinkle(ex, 0.35);
  };
  return ex;
}
// os pingentes tilintam (no máximo um a cada 20 quadros; o boneco da seleção fica quieto)
function mglTinkle(ex, g) {
  if (ex.tinkleT > 0 || typeof Sound === 'undefined' || !ex.F || ex.F.slot === undefined) return;
  ex.tinkleT = MGL_TINKLE_GAP;
  Sound.sfx('mglTinkle', g);
}

function mglRigStep(view, ex, F, S, live) {
  ex.F = F; ex.S = S;
  const s = S.R.s;
  if (live) {
    ex.t++; ex.jolt *= 0.9;
    if (ex.tinkleT > 0) ex.tinkleT--;
    const work = F.st === 'attack' || F.st === 'run' ? 1 : 0;
    ex.effort = clamp(ex.effort + (work ? 0.012 : -0.004), 0, 1);
  }
  ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
  ex.fan += (clamp(S.P[PX.aux], 0, 1) - ex.fan) * 0.3;
  ex.vx += ((F.vx || 0) - ex.vx) * 0.25; ex.vy += ((F.vy || 0) - ex.vy) * 0.25;
  const H = mglHeadFrame(S);
  mglStepGorro(ex, H, s, live);
  mglStepEars(view, ex, H, s, live);
  mglStepPingentes(ex, H, s, live);
  mglStepMala(ex, S, H, s, live);
  mglStepMontes(ex, F, S, s, live);
  mglStepBreath(ex, F, H, s, live);
  // rede de segurança: pano que perdeu a forma (valor não finito ou longe demais da fixação) volta ao lugar
  for (const cl of view.cloths || []) if (cl.ready && !mglClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  for (const r of [ex.cordF, ex.cordB, ex.malaA, ex.malaB, ...ex.pingentes]) if (r.ready && !mglRopeSane(r, S)) r.ready = false;
}

// o gorro: mola de 2 eixos no topo do cilindro; a cabeça que acelera deixa o topo para trás
function mglStepGorro(ex, H, s, live) {
  const g = ex.gorro, c = H.c;
  if (!live) return;
  if (ex.lastHead) {
    const hvx = (c[0] - ex.lastHead[0]) / DT, hvy = (c[1] - ex.lastHead[1]) / DT;
    if (Math.abs(hvx) < 4000 && Math.abs(hvy) < 4000) { g.vx -= hvx * 0.06; g.vy -= hvy * 0.04; }
  }
  ex.lastHead = [c[0], c[1]];
  const w = TAU * 3.4, z = 0.3;
  g.vx += (-w * w * g.x - 2 * z * w * g.vx) * DT; g.vy += (-w * w * g.y - 2 * z * w * g.vy) * DT;
  g.x += g.vx * DT; g.y += g.vy * DT;
  const m = MGL_GORRO_MAX * s, d = Math.hypot(g.x, g.y);
  if (d > m) { g.x *= m / d; g.y *= m / d; }
  if (!Number.isFinite(g.x) || !Number.isFinite(g.y)) { g.x = g.y = g.vx = g.vy = 0; }
}

// as orelheiras são o pano (cloth); o desenho as leva para a altura da orelha. Os cordões pendem da ponta de cada uma
function mglEarPoint(H, back) { return H.at(0.05, back ? -0.7 : -0.45); }
function mglStepEars(view, ex, H, s, live) {
  const tipOf = (kind, back) => {
    const cl = (view.cloths || []).find(c => c.cfg.mgl === kind), ear = mglEarPoint(H, back);
    if (!cl || !cl.ready) return [ear[0], ear[1] + 26 * s];
    const i0 = cl.idx(0, 0), iL = cl.idx(0, cl.rows - 1);
    return [cl.x[iL] - cl.x[i0] + ear[0], Math.min(-2, cl.y[iL] - cl.y[i0] + ear[1])];
  };
  const tf = tipOf('orelhaF', false), tb = tipOf('orelhaB', true);
  ex.ears = { tf, tb };
  ex.cordF.step(tf, null, live);
  ex.cordB.step(tb, null, live);
  if (!live) return;
  // o vento do movimento deita os cordões para trás
  for (const r of [ex.cordF, ex.cordB]) for (let i = 2; i < r.n; i++) r.pts[i][0] -= ex.vx * DT * 0.08 * (i / r.n);
}

// pingentes de gelo: curtos e duros; a raiz segue a borda de pele do gorro
function mglPingenteRoot(H, ex, i) {
  const b = MGL_PINGENTES[i][0], p = H.at(0.62, b);
  return [p[0] + ex.gorro.x * 0.15, p[1] + ex.gorro.y * 0.15];
}
function mglStepPingentes(ex, H, s, live) {
  for (let i = 0; i < ex.pingentes.length; i++) {
    const r = ex.pingentes[i], root = mglPingenteRoot(H, ex, i);
    r.step(root, null, live);
    if (!live) continue;
    // duros: puxa cada nó para a vertical abaixo da raiz (a mola é o próprio gelo)
    for (let k = 1; k < r.n; k++) {
      const tx = root[0] - H.ux * r.seg * k * 0.3, ty = root[1] + r.seg * k;
      r.pts[k][0] += (tx - r.pts[k][0]) * 0.18; r.pts[k][1] += (ty - r.pts[k][1]) * 0.18;
    }
  }
}

// a mala: as duas cordas de contas presas no pescoço, as pontas juntas no guru (no máximo 14 u de distância)
function mglStepMala(ex, S, H, s, live) {
  const T = mglTorsoFrame(S);
  const back = [S.neck[0] - T.nx * 5 * s - T.ux * 4 * s, S.neck[1] - T.ny * 5 * s - T.uy * 4 * s];
  const front = [S.neck[0] + T.nx * 6 * s - T.ux * 6 * s, S.neck[1] + T.ny * 6 * s - T.uy * 6 * s];
  ex.malaA.step(back, null, live);
  ex.malaB.step(front, null, live);
  const a = ex.malaA.pts[MGL_MALA_N - 1], b = ex.malaB.pts[MGL_MALA_N - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), gap = MGL_MALA_GAP * s;
  if (d > gap) {
    const k = (d - gap) / d * 0.5;
    a[0] += dx * k; a[1] += dy * k; b[0] -= dx * k; b[1] -= dy * k;
  }
  // o fio não entra no peito: as contas da frente ficam na frente do tronco
  for (const p of ex.malaB.pts) {
    const rx = p[0] - S.neck[0], ry = p[1] - S.neck[1], side = rx * T.nx + ry * T.ny;
    if (side < 3 * s) { p[0] += T.nx * (3 * s - side) * 0.5; p[1] += T.ny * (3 * s - side) * 0.5; }
  }
  ex.guru = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3 * s];
}

// os montes de neve: quantos aparecem (F.mglNeve), a mola ao longo da lâmina e o pó do que cai
function mglStepMontes(ex, F, S, s, live) {
  const B = mglBladeFrame(S), want = mglPunhadosVis(F), mola = ex.monteMola;
  if (!B) { for (const m of ex.montes) m.on = live ? m.on * 0.8 : m.on; return; }
  let acc = 0;
  if (ex.lastBlade) {
    const v = ((B.edge[0] - ex.lastBlade[0]) * B.ux + (B.edge[1] - ex.lastBlade[1]) * B.uy) / DT;
    if (Number.isFinite(v)) { acc = (v - ex.bladeV) / DT; ex.bladeV = v; }
  }
  ex.lastBlade = [B.edge[0], B.edge[1]];
  for (const m of ex.montes) {
    const target = m.i < want ? 1 : 0;
    if (live) {
      // a neve some: cai em pó da lâmina (só quando acaba de sair)
      if (m.on > 0.5 && target === 0 && typeof Particles !== 'undefined' && F.slot !== undefined) {
        const p = mglMontePos(B, m, s);
        Particles.burst(PT.DUST, p[0], p[1], 6, { dir: 90, spread: 120, speed: 120, size: 10, life: 0.6, alpha: 0.6, grow: 1.6, drag: 3, grav: 300, rgb: [242, 248, 252] });
      }
      m.on += (target - m.on) * (target ? 0.25 : 0.35);
      // escorrega pela lâmina: a gravidade ao longo do cabo e a inércia do giro
      mola.kick(m.i, (B.uy * 40 - clamp(acc, -30000, 30000) * 0.0012) * DT);
    }
  }
  if (live) mola.step(DT);
  for (const m of ex.montes) {
    const x = clamp(mola.x[m.i], -0.22, 0.24);
    if (!Number.isFinite(x)) { mola.x[m.i] = 0; mola.v[m.i] = 0; }
    m.x = Number.isFinite(x) ? x : 0; m.v = Number.isFinite(mola.v[m.i]) ? mola.v[m.i] : 0;
  }
}
// onde fica um monte no mundo (u ao longo da lâmina, da base à borda; espalhados na largura, por cima da concha)
function mglMontePos(B, m, s) {
  const u = clamp(m.u0 + m.x, 0.1, 0.9), side = (m.i - 1) * 13 * s;
  return [B.base[0] + B.ux * B.deep * u + B.wx * side, B.base[1] + B.uy * B.deep * u + B.wy * side - 3 * s];
}

// o hálito: baforadas de vapor, com semente (slot e relógio da vista); depois do esforço saem mais e maiores
function mglStepBreath(ex, F, H, s, live) {
  if (!live) return;
  const per = ex.effort > 0.4 ? 54 : 96, off = ((F.slot || 0) * 37 + 11) % per;
  if ((ex.t + off) % per === 0 && ex.puffs.length < MGL_PUFF_MAX && F.st !== 'ko' && F.st !== 'koDown') {
    const m = H.at(-0.38, 1.02), seed = (ex.t * 7 + (F.slot || 0) * 13) % 97;
    ex.puffs.push({ x: m[0], y: m[1], vx: H.f * (34 + seed % 20) + ex.vx * 0.5, vy: -14 - (seed % 9), age: 0, life: 1.3 + (seed % 5) * 0.1, r: (5 + ex.effort * 4) * s, seed });
    if (ex.effort > 0.5 && typeof Sound !== 'undefined' && F.slot !== undefined && ex.t % (per * 3) === 0) Sound.sfx('mglBreath', 0.25);
  }
  for (const p of ex.puffs) { p.age += DT; p.x += p.vx * DT; p.y += p.vy * DT; p.vx *= 0.97; p.vy -= 6 * DT; }
  ex.puffs = ex.puffs.filter(p => p.age < p.life);
}

// pano são: nada não finito e nada longe demais da fixação (round novo e teletransporte se recolocam sozinhos)
function mglClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
function mglRopeSane(r, S) {
  for (const p of r.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0] - S.hip[0]) > 600 || Math.abs(p[1] - S.hip[1]) > 600) return false;
  return true;
}
