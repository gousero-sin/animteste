// Vista do lutador: transforma o estado da simulação em pose desenhável.
// Mistura entre animações, respiração e passadas procedurais, molas de follow-through,
// histórico de esqueletos (rastros e afterimages) e acessórios com física de corda (verlet).
'use strict';

class Rope {
  constructor(n, len) {
    this.n = n; this.seg = len / (n - 1);
    this.x = new Float32Array(n); this.y = new Float32Array(n);
    this.px = new Float32Array(n); this.py = new Float32Array(n);
    this.ready = false;
  }
  reset(ax, ay, dir) {
    for (let i = 0; i < this.n; i++) {
      this.x[i] = this.px[i] = ax + dir * i * this.seg;
      this.y[i] = this.py[i] = ay + i * 2;
    }
    this.ready = true;
  }
  step(ax, ay, o) {
    const { x, y, px, py, n, seg } = this;
    if (!this.ready) this.reset(ax, ay, o.windX < 0 ? -1 : 1);
    const dt2 = DT * DT;
    x[0] = px[0] = ax; y[0] = py[0] = ay;
    for (let i = 1; i < n; i++) {
      const vx = (x[i] - px[i]) * o.damp, vy = (y[i] - py[i]) * o.damp;
      px[i] = x[i]; py[i] = y[i];
      const k = i / (n - 1);
      const fl = Math.sin(o.t * o.ff + i * 0.95 + o.ph) * o.flutter * k;
      x[i] += vx + (o.windX + fl * 0.35) * dt2;
      y[i] += vy + (o.grav + fl) * dt2;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 1; i < n; i++) {
        const dx = x[i] - x[i - 1], dy = y[i] - y[i - 1];
        const d = Math.hypot(dx, dy) || 1e-6;
        const diff = (d - seg) / d;
        if (i === 1) { x[i] -= dx * diff; y[i] -= dy * diff; }
        else {
          x[i] -= dx * diff * 0.5; y[i] -= dy * diff * 0.5;
          x[i - 1] += dx * diff * 0.5; y[i - 1] += dy * diff * 0.5;
        }
      }
    }
    for (let i = 1; i < n; i++) if (y[i] > -1.5) y[i] = -1.5;
  }
  points(alphaPrev) {
    const pts = [];
    for (let i = 0; i < this.n; i++) pts.push([this.x[i], this.y[i]]);
    void alphaPrev;
    return pts;
  }
}

// parâmetros com mola (follow-through): [nome, frequência, amortecimento, resposta]
// frequências baixas e pouco amortecimento = membros "moles" que passam do ponto e voltam
const VIEW_SPRINGS = [
  ['hd', 3.2, 0.36, 0], ['ln', 6.2, 0.48, 0.8],
  ['hF.0', 6.6, 0.4, 1.15], ['hF.1', 6.6, 0.4, 1.15],
  ['hB.0', 5.4, 0.38, 0.9], ['hB.1', 5.4, 0.38, 0.9],
  ['hip.1', 9, 0.55, 1],
];

const VI = {
  hx: PX['hip.0'], hy: PX['hip.1'], ln: PX.ln, hd: PX.hd,
  hFx: PX['hF.0'], hFy: PX['hF.1'], hBx: PX['hB.0'], hBy: PX['hB.1'],
  fFx: PX['fF.0'], fFy: PX['fF.1'], fBx: PX['fB.0'], fBy: PX['fB.1'],
  kF: PX.kF, kB: PX.kB, gh: PX.gh, rot: PX.rot,
};

// ossos que podem levar feridas (o braço de trás fica escondido atrás do tronco)
const WOUND_SEGS = [['hip', 'neck'], ['head', 'head'], ['sh', 'eF'], ['eF', 'hF'], ['hip', 'kF'], ['kF', 'fF'], ['hip', 'kB'], ['kB', 'fB']];

// mola inercial de um membro: fica para trás quando o corpo acelera e balança até parar
class LimbLag {
  constructor(f, z) { this.f = f; this.z = z; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; }
  step(ax, ay, stiff, max) {
    const w = TAU * this.f * stiff, z = this.z;
    this.vx += (-w * w * this.x - 2 * z * w * this.vx - ax) * DT;
    this.vy += (-w * w * this.y - 2 * z * w * this.vy - ay) * DT;
    this.x += this.vx * DT; this.y += this.vy * DT;
    const d = Math.hypot(this.x, this.y);
    if (d > max) { const k = max / d; this.x *= k; this.y *= k; this.vx *= 0.6; this.vy *= 0.6; }
  }
  kick(vx, vy) { this.vx += vx; this.vy += vy; }
  reset() { this.x = this.y = this.vx = this.vy = 0; }
}

// quão soltos ficam os membros em cada estado (golpeando eles firmam)
const LOOSE = {
  attack: 0.35, block: 0.5, blockstun: 0.6, parry: 0.5, cine: 0.5, cineVictim: 0.8, grabbed: 0.8,
  hitstun: 1.35, juggle: 1.4, ko: 1.4, gbreak: 1.25, parried: 1.2, frozen: 0, dash: 1.15, run: 1.1, airdash: 1.2,
};
const AIR_STATES = new Set(['air', 'airdash', 'wall', 'juggle', 'ko', 'airRecover', 'prejump']);
const TRAIL_LOCO = 0.4; // força do rastro fora dos golpes

class FighterView {
  constructor(F, slot) {
    this.slot = slot;
    this.setChar(F);
  }
  setChar(F) {
    const C = CHARS[F.char];
    this.C = C; this.R = C.R;
    this.disp = Float32Array.from(C.seed);
    this.from = Float32Array.from(C.seed);
    this.tgt = Float32Array.from(C.seed);
    this.raw = Float32Array.from(C.seed);
    this.pose = Float32Array.from(C.seed);
    this.curAnim = null; this.curSeq = -1;
    this.blendT = 1; this.blendN = 1;
    this.face = F.face;
    this.springs = VIEW_SPRINGS.map(([nm, f, z, r]) => ({ i: PX[nm], s: new Spring2(f, z, r) }));
    this.lagF = new LimbLag(3.1, 0.34); this.lagB = new LimbLag(2.7, 0.32);
    this.lagFF = new LimbLag(3.4, 0.4); this.lagFB = new LimbLag(3.0, 0.38);
    this.lagHd = new LimbLag(2.6, 0.3); this.lagLn = new LimbLag(3.6, 0.42);
    this.airW = 0;
    this.trailK = 1;
    this.trk = null;
    this.rag = new Ragdoll(C.R);
    this.pendingHit = null;
    this.S = null; this.Sprev = null;
    this.hist = [];
    this.gait = 0; this.lastX = F.x;
    this.t = 0;
    this.shakeX = 0;
    this.hurt = 0;
    this.wounds = [];
    this.weaponBlood = 0;
    const acc = C.look.acc;
    this.ropes = acc ? acc.tails.map(tl => ({ cfg: tl, rope: new Rope(tl.n, tl.len * C.R.s) })) : [];
    this.tassel = C.look.tassel ? new Rope(6, 30) : null;
    this.flash = 0;
    this.step(F, true);
  }

  idlePose(out) {
    out.set(this.C.seed);
    const t = this.t / 60, hurt = this.hurt;
    const w = TAU / (1.7 + hurt * 0.5);
    const b = Math.sin(t * w), amp = 1 + hurt * 1.4;
    out[VI.hy] += b * 2.4 * amp + hurt * 7;
    out[VI.hFy] += Math.sin(t * w - 0.5) * 2.6 * amp + hurt * 8;
    out[VI.hBy] += Math.sin(t * w - 0.8) * 2.2 * amp + hurt * 10;
    out[VI.ln] += Math.sin(t * w + 0.3) * 0.9 * amp + hurt * 9;
    out[VI.hd] += Math.sin(t * w - 1.1) * 1.2 * amp + hurt * 9;
    if (this.C.look.idleFn) this.C.look.idleFn(out, t, this);
  }

  // passadas: pés plantados se movem para trás na mesma velocidade da raiz (sem deslizar)
  gaitPose(F, run, out) {
    const C = this.C, s = this.R.s, g = (C.look.gait && C.look.gait[run ? 'run' : 'walk']) || {};
    const base = run ? C.runPose : C.seed;
    out.set(base);
    const dx = F.x - this.lastX;
    const dirSign = dx * F.face >= 0 ? 1 : -1;
    const D = g.D || (run ? 230 : 118), p = g.p || (run ? 0.36 : 0.6), lift = g.lift || (run ? 34 : 15);
    this.gait += Math.abs(dx) / (D * s);
    const ph = this.gait % 1;
    const feet = run ? [[VI.fFx, VI.fFy, 0, 10], [VI.fBx, VI.fBy, 0.5, -10]]
      : [[VI.fFx, VI.fFy, 0, base[VI.fFx]], [VI.fBx, VI.fBy, 0.5, base[VI.fBx]]];
    for (const [ix, iy, off, c] of feet) {
      const psi = (ph + off) % 1;
      let o, y = 0;
      if (psi < p) o = D * p * (0.5 - psi / p);
      else {
        const u = (psi - p) / (1 - p);
        o = D * p * (-0.5 + Ease.sine(u));
        y = -lift * Math.sin(Math.PI * u);
      }
      out[ix] = c + dirSign * o;
      out[iy] = y;
    }
    out[VI.kF] = -1; out[VI.kB] = -1;
    const bob = g.bob !== undefined ? g.bob : run ? 5 : 2.2;
    out[VI.hy] += -bob * Math.cos(4 * Math.PI * ph) + (run ? 0 : 2) + this.hurt * 6;
    if (run && C.look.pumpArms) {
      const k = (Math.sin(TAU * ph) + 1) / 2;
      out[VI.hFx] = lerp(-26, 36, k); out[VI.hFy] = lerp(36, 10, k);
      out[VI.hBx] = lerp(36, -26, k); out[VI.hBy] = lerp(10, 36, k);
    } else {
      out[VI.hFy] += Math.sin(TAU * ph) * (run ? 4 : 2.5);
      out[VI.hBy] += Math.sin(TAU * ph + 1.5) * 2;
    }
    if (!run) out[VI.ln] += dirSign * 2 + this.hurt * 8;
    if (g.fn) g.fn(out, ph, dirSign, this);
  }

  // golpe recebido: braços jogados, cabeça chicoteia (e o boneco de pano leva o empurrão)
  impulse(e, dmg) {
    const fs = Math.sign(this.face) || 1;
    const dl = (e.dir || 1) * fs; // > 0: empurrado para a frente do próprio corpo
    const m = 160 + Math.min(dmg, 160) * 4.2;
    const R = Math.random;
    this.lagF.kick(dl * m * (0.7 + R() * 0.6), -m * (0.25 + R() * 0.6));
    this.lagB.kick(dl * m * (0.5 + R() * 0.7), -m * (0.1 + R() * 0.6));
    if (this.airW > 0.2) { this.lagFF.kick(dl * m * 0.6, -m * 0.3 * R()); this.lagFB.kick(dl * m * 0.4, m * 0.2); }
    const hi = e.h === 'high' ? 1.6 : e.h === 'low' ? 0.5 : 1;
    this.lagHd.kick(dl * (260 + dmg * 5) * hi, 0);
    this.lagLn.kick(dl * (120 + dmg * 2.2) * (e.h === 'low' ? 1.4 : 1), 0);
    this.pendingHit = { px: e.px, py: e.py, vx: (e.dir || 1) * (380 + dmg * 7), vy: -(120 + dmg * 3) * (e.launch ? 2 : 1) };
  }

  // ferida presa ao osso mais perto do impacto (fica até o fim do round)
  addWound(px, py, dmg) {
    const S = this.S;
    if (!S) return;
    let best = null, bd = Infinity;
    for (const [a, b] of WOUND_SEGS) {
      const A = S[a], B = S[b];
      if (!A || !B) continue;
      if (a === 'head') {
        const d = Math.hypot(px - A[0], py - A[1]) - this.R.hr;
        if (d < bd) { bd = d; best = { a, b, u: Math.atan2(py - A[1], px - A[0]) - Math.atan2(A[1] - S.neck[1], A[0] - S.neck[0]) }; }
        continue;
      }
      const dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1;
      const u = clamp(((px - A[0]) * dx + (py - A[1]) * dy) / L2, 0.15, 0.85);
      const d = Math.hypot(px - (A[0] + dx * u), py - (A[1] + dy * u));
      if (d < bd) { bd = d; best = { a, b, u }; }
    }
    if (!best) return;
    // golpes no mesmo lugar abrem mais a mesma ferida (na cabeça o "lugar" é o ângulo)
    const head = best.a === 'head';
    const near = (w) => head ? Math.abs(Math.atan2(Math.sin(w.u - best.u), Math.cos(w.u - best.u))) < 0.9 : Math.abs(w.u - best.u) < 0.3;
    const same = this.wounds.find(w => w.a === best.a && w.b === best.b && near(w))
      || (head && this.wounds.filter(w => w.a === 'head').length >= 2 ? this.wounds.find(w => w.a === 'head') : null);
    if (same) { same.r = Math.min(1.25, same.r + 0.08 + dmg * 0.003); same.fresh = 1; return; }
    this.wounds.push(Object.assign(best, { r: clamp(0.45 + dmg / 160, 0.45, 1), side: Math.random() - 0.5, fresh: 1 }));
    if (this.wounds.length > 10) this.wounds.shift();
  }

  woundPos(w, S) {
    const A = S[w.a], B = S[w.b];
    if (w.a === 'head') {
      const base = Math.atan2(A[1] - S.neck[1], A[0] - S.neck[0]) + w.u;
      return [A[0] + Math.cos(base) * this.R.hr * 0.68, A[1] + Math.sin(base) * this.R.hr * 0.68];
    }
    return [lerp(A[0], B[0], w.u), lerp(A[1], B[1], w.u)];
  }

  // gotas pingando das feridas frescas (e de quem está muito machucado) e da arma ensanguentada
  bleed(F, S) {
    for (const w of this.wounds) {
      w.fresh = Math.max(0, w.fresh - DT / 3.5);
      const rate = 0.05 * w.fresh + 0.008 * this.hurt;
      if (Math.random() < rate) {
        const [x, y] = this.woundPos(w, S);
        Particles.spawn(PT.BLOOD, x, y, F.vx * 0.3 + (Math.random() - 0.5) * 30, 20 + Math.random() * 40,
          { life: 2.5, size: 1.6 + Math.random() * 1.8, drag: 0.3, grav: 1500, rgb: bloodRGB() });
      }
    }
    if (this.weaponBlood > 0) {
      this.weaponBlood = Math.max(0, this.weaponBlood - DT / 2.2);
      const tip = S.swTip || S.tip;
      if (tip && Math.random() < 0.12 * this.weaponBlood) {
        Particles.spawn(PT.BLOOD, tip[0], tip[1], (Math.random() - 0.5) * 40, 30, { life: 2.5, size: 1.6 + Math.random() * 1.6, drag: 0.3, grav: 1500, rgb: bloodRGB() });
      }
    }
  }

  // física secundária: a aceleração do ombro (no referencial do corpo) empurra as molas dos membros
  stepLimbs(F) {
    const S = this.S;
    if (!S) return;
    const x = S.sh[0] - this.shakeX, y = S.sh[1];
    const T = this.trk;
    if (!T) { this.trk = { x, y, vx: 0, vy: 0 }; return; }
    let vx = (x - T.x) / DT, vy = (y - T.y) / DT;
    let ax = (vx - T.vx) / DT, ay = (vy - T.vy) / DT;
    if (Math.hypot(vx, vy) > 5200) { vx = vy = ax = ay = 0; } // teleporte / reposicionamento
    T.x = x; T.y = y; T.vx = vx; T.vy = vy;
    const loose = LOOSE[F.st] !== undefined ? LOOSE[F.st] : 1;
    const fs = Math.sign(this.face) || 1;
    const rot = this.disp[VI.rot] * DEG, c = Math.cos(rot), sn = Math.sin(rot);
    const lx = ax * fs, ly = ay;
    const k = 0.5 * loose / this.R.s;
    const ux = (c * lx + sn * ly) * k, uy = (-sn * lx + c * ly) * k;
    const stiff = 1 + (1 - Math.min(1, loose)) * 1.6;
    this.lagF.step(ux, uy, stiff, 44);
    this.lagB.step(ux * 1.1, uy * 1.1, stiff, 48);
    const air = AIR_STATES.has(F.st) && F.y < -8;
    this.airW = approach(this.airW, air ? 1 : 0, 0.2);
    this.lagFF.step(ux * 0.8, uy * 0.8, stiff, 36);
    this.lagFB.step(ux * 0.9, uy * 0.9, stiff, 40);
    // cabeça e tronco: só a componente horizontal (graus)
    this.lagHd.step(-ux * 0.5, 0, 1, 30);
    this.lagLn.step(-ux * 0.35, 0, stiff, 16);
  }

  applyLimbs(P) {
    P[VI.hFx] += this.lagF.x; P[VI.hFy] += this.lagF.y;
    P[VI.hBx] += this.lagB.x; P[VI.hBy] += this.lagB.y;
    const a = this.airW;
    if (a > 0.01) {
      P[VI.fFx] += this.lagFF.x * a; P[VI.fFy] += this.lagFF.y * a;
      P[VI.fBx] += this.lagFB.x * a; P[VI.fBy] += this.lagFB.y * a;
    }
    P[VI.hd] += this.lagHd.x;
    P[VI.ln] += this.lagLn.x;
  }

  step(F, frozen) {
    const C = this.C;
    this.t++;
    // bonecos de vitrine (menus) não têm vida
    this.hurt = F.hpMax ? clamp(1 - (F.hp / F.hpMax) * 2.2, 0, 1) : 0;
    this.outline = F.armorT ? '#ff8a2a' : null;
    // tremor do defensor durante o hitstop e clarão branco do impacto
    if (frozen && this.hitShake > 0) { this.hitShake--; this.shakeX = (this.t % 2 ? 1 : -1) * (this.hitAmp || 4); }
    else { this.shakeX = 0; if (!frozen) this.hitShake = 0; }
    this.flash = Math.max(0, this.flash - 0.14);
    // congelado no gelo: a pose para no instante do golpe
    if (F.st === 'frozen') {
      this.disp[PX.tint] = Math.min(1, this.disp[PX.tint] + 0.25);
      this.Sprev = this.S;
      const S = solvePose(this.disp, this.R, F.x + this.shakeX, F.y, this.face);
      S.P = Float32Array.from(this.disp);
      this.S = S;
      this.hist.unshift(S);
      if (this.hist.length > 16) this.hist.pop();
      this.lastX = F.x;
      this.curAnim = null;
      this.rag.on = false;
      return;
    }
    if (F.anim !== this.curAnim || F.aseq !== this.curSeq) {
      this.from.set(this.disp);
      const A = C.anims[F.anim];
      this.blendN = A ? Math.max(1, A.blend) : (F.anim === 'idle' ? 8 : 6);
      this.blendT = 0;
      this.curAnim = F.anim; this.curSeq = F.aseq;
    }
    const tgt = this.tgt;
    if (F.anim === 'idle') this.idlePose(tgt);
    else if (F.anim === 'walk') this.gaitPose(F, false, tgt);
    else if (F.anim === 'run') this.gaitPose(F, true, tgt);
    else {
      const A = C.anims[F.anim];
      if (A) sampleAnim(A, F.af, tgt);
      else tgt.set(C.seed);
    }
    this.lastX = F.x;
    // continuidade dos ângulos (giros) antes de misturar
    for (let i = 0; i < NP; i++) if (IS_WRAP[i]) tgt[i] = unwrapNear(tgt[i], this.disp[i]);
    tgt[PX.turn] = unwrapTurn(tgt[PX.turn], this.disp[PX.turn]);
    if (this.blendT < this.blendN) {
      this.blendT++;
      blendPose(this.from, tgt, Ease.sine(this.blendT / this.blendN), this.raw);
    } else this.raw.set(tgt);
    this.disp.set(this.raw);
    if (!frozen) {
      for (const sp of this.springs) this.disp[sp.i] = sp.s.step(DT, this.raw[sp.i]);
      this.stepLimbs(F);
    }
    // giro ao trocar de lado: passa por face 0 (achatado)
    this.face = approach(this.face, F.face, 0.28);
    const fx = Math.abs(this.face) < 0.06 ? 0.06 * sgn(this.face || F.face) : this.face;
    const P = this.pose;
    P.set(this.disp);
    this.applyLimbs(P);
    this.Sprev = this.S;
    let S = solvePose(P, this.R, F.x + this.shakeX, F.y, fx);
    S.P = Float32Array.from(P);
    S = this.stepRagdoll(F, S, frozen);
    // rastro cheio nos golpes; na locomoção só um borrão leve (a não ser que a animação peça)
    const trailTo = F.st === 'attack' || F.st === 'cine' ? 1 : (C.anims[F.anim] || {}).trail || TRAIL_LOCO;
    this.trailK = approach(this.trailK, trailTo, 0.12);
    S.trail = this.trailK;
    this.S = S;
    if (!this.Sprev) this.Sprev = S;
    this.hist.unshift(S);
    if (this.hist.length > 16) this.hist.pop();
    this.stepAccessories(F, S);
    if (!frozen) this.bleed(F, S);
  }

  // lançado / caído / nocauteado: o esqueleto vem do boneco de pano (e volta misturando ao levantar)
  stepRagdoll(F, S, frozen) {
    const rag = this.rag;
    rag.face = Math.sign(this.face) || 1;
    if (RAG_STATES.has(F.st)) {
      if (!rag.on || rag.fade < 1) rag.start(rag.on && rag.last ? rag.last : S, this.Sprev);
      const h = this.pendingHit;
      if (h) { rag.hit(h.px, h.py, h.vx, h.vy); this.pendingHit = null; }
      if (!frozen) rag.step(F, S);
      return rag.skel(S, this.shakeX);
    }
    this.pendingHit = null;
    if (!rag.on) return S;
    rag.fade -= 0.09;
    if (rag.fade <= 0 || !rag.last) { rag.on = false; return S; }
    return lerpSkel(S, rag.last, Ease.sine(rag.fade));
  }

  stepAccessories(F, S) {
    const acc = this.C.look.acc;
    const t = this.t / 60;
    const face = F.face;
    const spd = Math.min(1, Math.abs(F.vx) / 600 + Math.abs(F.vy) / 1400);
    const base = {
      damp: 0.9, grav: 520, windX: -face * (520 + spd * 300), flutter: 1500 + spd * 1200, ff: 9 + spd * 6, t, ph: 0,
    };
    const R = this.R;
    for (let k = 0; k < this.ropes.length; k++) {
      const { cfg, rope } = this.ropes[k];
      let ax, ay;
      if (acc.type === 'headband') {
        ax = S.head[0] - S.face * R.hr * 0.78; ay = S.head[1] - R.hr * 0.15 + (cfg.off || 0);
      } else if (acc.type === 'scarf') {
        ax = lerp(S.neck[0], S.head[0], 0.2) - S.face * 4; ay = lerp(S.neck[1], S.head[1], 0.2) + 4 + (cfg.off || 0);
      } else if (acc.type === 'hood') {
        ax = S.head[0] - S.face * R.hr * 0.9; ay = S.head[1] - R.hr * 0.2 + (cfg.off || 0);
      } else if (acc.type === 'ponytail') {
        ax = S.head[0] - S.face * R.hr * 0.92; ay = S.head[1] + R.hr * 0.12 + (cfg.off || 0);
      } else { // faixa na cintura
        ax = S.hip[0] - S.face * 10; ay = S.hip[1] - 6 + (cfg.off || 0);
      }
      rope.step(ax, ay, Object.assign({}, base, { ph: k * 1.7, grav: base.grav + (cfg.off || 0) * 40 }));
    }
    if (this.tassel && S.tip) {
      const ux = S.tip[0] - S.butt[0], uy = S.tip[1] - S.butt[1], L = Math.hypot(ux, uy) || 1;
      const ax = S.tip[0] - ux / L * 38, ay = S.tip[1] - uy / L * 38;
      this.tassel.step(ax, ay, Object.assign({}, base, { grav: 900, windX: base.windX * 0.6, flutter: 700 }));
    }
  }

  skel(alpha) { return this.Sprev ? lerpSkel(this.Sprev, this.S, alpha) : this.S; }
}
