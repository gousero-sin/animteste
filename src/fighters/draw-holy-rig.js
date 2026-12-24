// Holy: aparelho físico das SEIS ASAS e dos panos (só apresentação; nada aqui toca a simulação).
//  - ASAS: três pares. `u` (rosto): 1 = fechadas sobre os olhos, 0 = abertas; `b` e `f` (abertas): o ângulo do braço da asa
//    de cá e da de lá, em graus no referencial do rosto (0 = à frente, 90 = em cima, 180 = atrás); `s` = quanto o leque
//    abre; `l` = comprimento; `d` e `ds` (saia): para onde ela aponta e quanto abre. Cada número é uma MOLA: a asa chega
//    atrasada e passa um pouco do ponto, e a ponta das penas atrasa mais que o braço (a velocidade da mola vira arrasto).
//  - O alvo das molas vem do golpe (`wg` em src/moves/holy*.js: [quadro, pose]) ou do estado (parado, corrida, salto, dor).
//  - PANOS: duas abas compridas da faixa, na frente e atrás, em verlet com limite de esticamento.
'use strict';

const BH_WINGS = {
  rest: { u: 1, b: 133, f: 52, s: 0.42, l: 0.95, d: 0, ds: 0.2 },
  half: { u: 0.45, b: 140, f: 46, s: 0.6, l: 1, d: 0, ds: 0.32 },
  walk: { u: 0.9, b: 146, f: 58, s: 0.34, l: 0.94, d: -6, ds: 0.3 },
  run: { u: 0.7, b: 168, f: 150, s: 0.2, l: 1.02, d: -34, ds: 0.3 },
  rise: { u: 0.6, b: 206, f: -26, s: 0.55, l: 1.04, d: 0, ds: 0.06 },
  glide: { u: 0.35, b: 152, f: 30, s: 0.95, l: 1.12, d: 0, ds: 0.6 },
  guard: { u: 0.8, b: 62, f: 40, s: 0.3, l: 0.9, d: 14, ds: 0.3 },
  hurt: { u: 0, b: 176, f: 6, s: 0.8, l: 0.95, d: 12, ds: 0.7 },
  limp: { u: 0.2, b: 214, f: -34, s: 0.3, l: 0.95, d: 0, ds: 0.5 },
  slamW: { u: 0.3, b: 176, f: 60, s: 0.75, l: 1.08, d: -8, ds: 0.4 },
  slam: { u: 0, b: -8, f: 24, s: 0.3, l: 1.26, d: -16, ds: 0.55 },
  spear: { u: 0.2, b: 14, f: 8, s: 0.08, l: 1.3, d: -36, ds: 0.2 },
  sweepW: { u: 0.4, b: 188, f: 20, s: 0.5, l: 1, d: -30, ds: 0.3 },
  sweep: { u: 0.2, b: 150, f: 30, s: 0.7, l: 1, d: 62, ds: 0.95 },
  lift: { u: 0, b: 74, f: 86, s: 0.34, l: 1.3, d: 10, ds: 0.5 },
  skirtUp: { u: 0.4, b: 150, f: 40, s: 0.6, l: 1, d: 24, ds: 0.85 },
  wide: { u: 0, b: 150, f: 34, s: 1, l: 1.2, d: 0, ds: 0.6 },
  burst: { u: 0, b: 126, f: 56, s: 1.12, l: 1.34, d: 0, ds: 1 },
  dive: { u: 0.5, b: 112, f: 78, s: 0.1, l: 1.2, d: 0, ds: 0.04 },
  hammer: { u: 0, b: -46, f: -18, s: 0.26, l: 1.26, d: -10, ds: 0.6 },
  hook: { u: 0.2, b: 10, f: 60, s: 0.7, l: 1.14, d: 0, ds: 0.4 },
  cocoon: { u: 1, b: 40, f: -60, s: 0.5, l: 1.02, d: 14, ds: 0.4 },
  pray: { u: 1, b: 104, f: 76, s: 0.2, l: 1.16, d: 0, ds: 0.12 },
};
const BH_WKEYS = ['u', 'b', 'f', 's', 'l', 'd', 'ds'];
const BH_FLAP = 170, BH_TAB_N = 6, BH_TAB_L = 11.5;

function bhFrameOf(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.66, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const bhAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];

// a pose de asa pedida agora
function bhWingGoal(F, t) {
  const W = BH_WINGS;
  if (!F) return W.rest;
  if (F.st === 'attack' && F.mv) {
    const mv = moveOf(F);
    if (mv && mv.wg) { let g = 'half'; for (const [f0, k] of mv.wg) if (F.mf >= f0) g = k; return W[g] || W.half; }
    return W.half;
  }
  const an = F.anim || '';
  switch (F.st) {
    case 'cine': { const f = F.sf || 0; return f < 12 ? W.pray : f < 134 ? W.burst : f < BH_X_SHUT ? W.wide : W.pray; }
    case 'victory': return (F.sf || 0) > 24 && (F.sf || 0) < 92 ? W.burst : W.pray;
    case 'intro': return (F.sf || 0) < 56 ? W.glide : (F.sf || 0) < 88 ? W.pray : (F.sf || 0) < 124 ? W.wide : W.rest;
    case 'hitstun': case 'gbreak': case 'parried': case 'grabbed': return W.hurt;
    case 'juggle': case 'cineVictim': case 'ko': case 'koDown': case 'down': case 'knockdown': return W.limp;
    case 'block': case 'blockstun': return W.guard;
    case 'run': case 'dash': return W.run;
    case 'walk': return W.walk;
    case 'air': case 'airdash': case 'wall': return (F.vy || 0) < -160 ? W.rise : W.glide;
    default:
  }
  if (/fid\.|bhPray/.test(an)) return W.pray;
  // parado: de tempos em tempos as asas do rosto afrouxam e as abertas se ajeitam
  return t % 420 > 372 ? W.half : W.rest;
}

class BhWings {
  constructor() { this.v = Object.assign({}, BH_WINGS.rest); this.q = {}; for (const k of BH_WKEYS) this.q[k] = 0; this.t = 0; this.drag = 0; }

  snap(F) { Object.assign(this.v, bhWingGoal(F, this.t)); for (const k of BH_WKEYS) this.q[k] = 0; }

  step(F, vx, vy) {
    this.t++;
    const g = bhWingGoal(F, this.t), hit = F && F.st === 'attack', br = Math.sin(this.t * 0.0217 * 2.6);
    for (const k of BH_WKEYS) {
      const deg = k === 'b' || k === 'f' || k === 'd', amp = deg ? 1 : 0.01;
      let to = g[k];
      if (k === 'b') to += br * 3 - clamp(vy * 0.5, -16, 16) + clamp(Math.abs(vx) * 0.8, 0, 12); else if (k === 'f') to -= br * 2.4 - clamp(vy * 0.5, -16, 16); else if (k === 's') to += br * 0.03; else if (k === 'd') to -= clamp(vx * 1.8, -26, 26);
      const st = hit ? 0.3 : k === 'u' ? 0.2 : 0.11, dm = hit ? 0.56 : 0.7;
      this.q[k] = clamp((this.q[k] + (to - this.v[k]) * st) * dm, -BH_FLAP * amp, BH_FLAP * amp);
      this.v[k] += this.q[k];
    }
    this.v.u = clamp(this.v.u, -0.1, 1.06); this.v.s = clamp(this.v.s, 0.02, 1.3); this.v.ds = clamp(this.v.ds, 0, 1.2);
  }
}

// uma aba de pano presa na cintura
class BhTab {
  constructor(side) { this.side = side; this.p = null; this.max = 1; }
  step(a, dir, live, floor) {
    if (this.p && Math.hypot(this.p[0][0] - a[0], this.p[0][1] - a[1]) > 150) this.p = null;
    if (!this.p) { this.p = []; for (let i = 0; i < BH_TAB_N; i++) { const q = [a[0] + dir[0] * i * BH_TAB_L, a[1] + dir[1] * i * BH_TAB_L]; this.p.push([q[0], q[1], q[0], q[1]]); } }
    const P = this.p;
    P[0][0] = P[0][2] = a[0]; P[0][1] = P[0][3] = a[1];
    if (live) for (let i = 1; i < BH_TAB_N; i++) {
      const p = P[i], x = p[0], y = p[1], rx = P[0][0] + dir[0] * i * BH_TAB_L, ry = P[0][1] + dir[1] * i * BH_TAB_L;
      p[0] += clamp((x - p[2]) * 0.9, -20, 20) + (rx - x) * 0.05; p[1] += clamp((y - p[3]) * 0.9, -20, 20) + 0.5 + (ry - y) * 0.03;
      p[1] = Math.min(p[1], floor);
      p[2] = x; p[3] = y;
    }
    this.max = 1;
    for (let it = 0; it < 3; it++) for (let i = 1; i < BH_TAB_N; i++) {
      const A = P[i - 1], B = P[i], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1e-6;
      B[0] = A[0] + dx / d * BH_TAB_L; B[1] = A[1] + dy / d * BH_TAB_L;
    }
  }
}

function bhLookAttach(view) {
  const ex = { F: null, w: new BhWings(), tabs: [new BhTab(1), new BhTab(-1)], t: 0, hx: null, hy: 0, vx: 0, vy: 0, open: 0, blink: 0, pain: 0 };
  ex.step = (F, T, S, live) => {
    const fr = bhFrameOf(S), jump = ex.hx === null || Math.abs(S.hip[0] - ex.hx) > 150;
    ex.F = F; ex.S = S;
    // porcelana não sangra: nada de ferida vermelha
    if (view && view.wounds) view.wounds.length = 0;
    const vx = jump ? 0 : S.hip[0] - ex.hx, vy = jump ? 0 : S.hip[1] - ex.hy;
    ex.hx = S.hip[0]; ex.hy = S.hip[1];
    ex.vx += (vx * fr.f - ex.vx) * 0.3; ex.vy += (vy - ex.vy) * 0.3;
    if (jump) ex.w.snap(F);
    for (const t of ex.tabs) {
      const leg = t.side > 0 ? S.kF : S.kB, dx = leg[0] - S.hip[0], dy = leg[1] - S.hip[1], d = Math.hypot(dx, dy) || 1, a = bhAt(S, fr, 3, t.side > 0 ? S.R.tw * 0.5 : -S.R.tw * 0.62);
      t.step(a, [dx / d * 0.6 + (t.side < 0 ? -fr.f * 0.25 : 0), Math.abs(dy / d) * 0.6 + 0.5], live, pisoY(F || { }) + 1);
    }
    if (!live) return;
    ex.t++;
    ex.w.step(F, ex.vx, ex.vy);
    // olhos: abrem no golpe forte, no supremo e na dor; no resto ficam fechados
    const mv = F && F.st === 'attack' && F.mv ? moveOf(F) : null, strong = mv && (mv.big || mv.super || (mv.special && F.mf > 4) || (mv.hits && mv.hits.some(h => h.big)));
    const want = strong || (F && (F.st === 'cine' || F.st === 'victory' && F.sf > 30)) ? 1 : 0;
    ex.open += (want - ex.open) * (want ? 0.4 : 0.12);
  };
  ex.hit = (e, dmg) => { const k = Math.min(1, dmg / 90), d = (e.dir || 1); ex.w.q.b += 14 * k; ex.w.q.f -= 14 * k; ex.w.q.s += 0.12 * k; for (const t of ex.tabs) if (t.p) for (const p of t.p) p[2] -= d * 5 * k; };
  ex.recoil = () => { ex.w.q.s += 0.03; };
  ex.land = v => { ex.w.q.b -= clamp(v / 90, 2, 14); ex.w.q.f += clamp(v / 90, 2, 14); ex.w.q.ds += 0.08; };
  return ex;
}
