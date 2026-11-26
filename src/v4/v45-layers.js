// Motor 4.5 "Kinesis": camadas de movimento. Molas vetoriais, amassar e esticar do corpo inteiro, parado vivo
// (respiração, troca de apoio, gestos soltos e alerta), reações de impacto (estalo, braços, guarda, quique e
// parede), contra-pose do preparo e passagem do ponto. Tudo aloca no setChar; nada por quadro.
'use strict';

const M45_POP_FRAMES = 2;          // estalo: quadros na direção do golpe antes da mola
const M45_FID_FADE = 8;            // envelope de entrada e saída dos gestos soltos (quadros)
const M45_ALERT_RATE = 0.12;       // quão rápido a postura de alerta liga e desliga
const M45_IDX = {
  hx: PX['hip.0'], hy: PX['hip.1'], ln: PX.ln, hd: PX.hd,
  hFx: PX['hF.0'], hFy: PX['hF.1'], hBx: PX['hB.0'], hBy: PX['hB.1'],
  fFx: PX['fF.0'], fFy: PX['fF.1'], fBx: PX['fB.0'], fBy: PX['fB.1'],
};

// n molas independentes (oscilador amortecido), com chute de velocidade e volta ao zero
class VecSpring {
  constructor(n, hz, zeta) { this.n = n; this.w = TAU * hz; this.z = zeta; this.x = new Float32Array(n); this.v = new Float32Array(n); }
  kick(i, v) { this.v[i] += v; }
  step(dt) {
    const w = this.w, z = this.z;
    for (let i = 0; i < this.n; i++) {
      this.v[i] += (-w * w * this.x[i] - 2 * z * w * this.v[i]) * dt;
      this.x[i] += this.v[i] * dt;
    }
  }
  reset() { this.x.fill(0); this.v.fill(0); }
  size() { let m = 0; for (let i = 0; i < this.n; i++) m = Math.max(m, Math.abs(this.x[i])); return m; }
}

// amassar (k < 0) e esticar (k > 0) ao longo de um eixo, com mola e teto
class SquashSpring {
  constructor(hz = 5.2, zeta = 0.36) { this.w = TAU * hz; this.z = zeta; this.k = 0; this.v = 0; this.ax = 0; this.ay = -1; }
  kick(v, ax = 0, ay = -1) {
    const L = Math.hypot(ax, ay) || 1;
    // o eixo novo só vale se o chute for maior que o que sobrou
    if (Math.abs(v) >= Math.abs(this.v) * 0.5 || Math.abs(this.k) < 0.01) { this.ax = ax / L; this.ay = ay / L; }
    this.v += v;
  }
  step(dt) {
    const w = this.w;
    this.v += (-w * w * this.k - 2 * this.z * w * this.v) * dt;
    this.k = clamp(this.k + this.v * dt, -M45_SQUASH_MAX, M45_SQUASH_MAX);
  }
  reset() { this.k = 0; this.v = 0; }
}

// estica (k > 0) ou amassa (k < 0) o esqueleto em volta do pivô, conservando a área: ao longo do eixo 1 + k,
// na perpendicular 1 / (1 + k). `seen` guarda os vetores já mexidos (pontos repetidos entre juntas e curvas)
function m45Squash(S, k, ax, ay, px, py, seen) {
  if (!k) return S;
  k = clamp(k, -M45_SQUASH_MAX, M45_SQUASH_MAX);
  const a = 1 + k, p = 1 / a;
  seen.length = 0;
  for (let i = 0; i < SKEL_JOINTS.length; i++) m45SqMove(S[SKEL_JOINTS[i]], px, py, ax, ay, a, p, seen);
  for (let c = 0; c < SKEL_CURVES.length; c++) {
    const C = S[SKEL_CURVES[c]];
    if (!C) continue;
    if (SKEL_CURVES[c] === 'chainX') { for (let l = 0; l < C.length; l++) for (let q = 0; q < C[l].length; q++) m45SqMove(C[l][q], px, py, ax, ay, a, p, seen); }
    else for (let q = 0; q < C.length; q++) m45SqMove(C[q], px, py, ax, ay, a, p, seen);
  }
  return S;
}
// um ponto do amassar (sem closure: nada alocado por quadro além do `seen` da vista, que é reaproveitado)
function m45SqMove(P, px, py, ax, ay, a, p, seen) {
  if (!P || seen.indexOf(P) >= 0) return;
  seen.push(P);
  const dx = P[0] - px, dy = P[1] - py;
  const along = dx * ax + dy * ay;
  const perpX = dx - along * ax, perpY = dy - along * ay;
  P[0] = px + along * a * ax + perpX * p;
  P[1] = py + along * a * ay + perpY * p;
}

// parado vivo: respiração, troca de apoio lenta, gestos soltos sorteados com semente e alerta
class IdleLayer {
  constructor(seed) {
    this.rand = rng(seed);
    this.t = 0;
    this.fid = null; this.fidT = 0; this.fidW = 0;
    this.wait = 0;
    this.alert = 0;
    this.tmp = null;
  }
  reset() { this.fid = null; this.fidW = 0; this.wait = 0; this.alert = 0; }

  schedule(f) { this.wait = Math.round(lerp(f.every[0], f.every[1], this.rand())); }

  // avança o relógio (só com live) e decide o gesto da vez
  step(view, F, prof, live) {
    if (!live) return;
    this.t++;
    const fids = prof.idle.fidgets;
    const idleNow = F.anim === 'idle' && (F.st === 'idle' || F.st === undefined);
    if (!idleNow || F.st === 'cine') { this.fid = null; this.fidW = 0; if (fids.length && this.wait <= 0) this.schedule(fids[0]); return; }
    if (this.fid) {
      this.fidT++;
      const len = this.fid.A.len || 1;
      this.fidW = Math.min(1, this.fidT / M45_FID_FADE, (len - this.fidT) / M45_FID_FADE);
      if (this.fidT >= len) { this.fid = null; this.fidW = 0; }
      return;
    }
    if (!fids.length) return;
    if (this.wait <= 0) { this.schedule(fids[Math.floor(this.rand() * fids.length) % fids.length]); return; }
    if (--this.wait > 0) return;
    const f = fids[Math.floor(this.rand() * fids.length) % fids.length];
    const A = view.C.anims[f.anim];
    if (A) { this.fid = { A, f }; this.fidT = 0; this.fidW = 0; }
    this.schedule(f);
  }

  // soma as três camadas na pose de parado (out já tem a base)
  apply(view, F, out, prof, foe) {
    const I = M45_IDX, idle = prof.idle, wk = 0.8 + 0.2 * prof.weight;
    const t = this.t / 60;
    const br = idle.breath, sh = idle.shift;
    const b = Math.sin(t * TAU / Math.max(0.5, br.period * wk));
    out[I.hy] += b * 1.2 * br.amp; out[I.ln] += b * 0.6 * br.amp;
    out[I.hFy] += Math.sin(t * TAU / Math.max(0.5, br.period * wk) - 0.6) * 1.4 * br.amp;
    const s = Math.sin(t * TAU / Math.max(1, sh.period));
    out[I.hx] += s * sh.amp; out[I.ln] -= s * sh.amp * 0.25;
    if (this.fid && this.fidW > 0) {
      const A = this.fid.A, seed = view.C.seed, tmp = this.tmp;
      sampleAnim(A, this.fidT, tmp);
      for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && !IS_WRAP[i]) out[i] += (tmp[i] - seed[i]) * this.fidW;
    }
    // alerta: o oponente ataca de perto
    const al = idle.alert;
    const near = foe && foe.st === 'attack' && Math.abs(foe.x - F.x) < al.dist;
    // só anda com o relógio vivo: no hitstop a postura fica onde estava
    if (view.m45Live) this.alert = approach(this.alert, near ? 1 : 0, M45_ALERT_RATE);
    if (this.alert > 0.001) {
      out[I.ln] += al.lean * this.alert; out[I.hy] += 4 * this.alert; out[I.hx] -= 3 * this.alert;
      const P = view.m45Poses && view.m45Poses.alert;
      if (P) for (let i = 0; i < NP; i++) if (!IS_HOLD[i]) out[i] = lerp(out[i], P[i], this.alert * 0.7);
    }
    return out;
  }
}

// reações de impacto: estalo de 2 quadros, braços soltos, guarda, quique e parede
class ReactLayer {
  constructor() {
    this.body = new VecSpring(3, 3.6, 0.38);   // quadril x, quadril y, tronco
    this.arms = new VecSpring(4, 2.8, 0.26);   // mão da frente e de trás (x, y)
    this.pop = 0; this.popX = 0; this.popL = 0;
  }
  reset() { this.body.reset(); this.arms.reset(); this.pop = 0; }

  // dl > 0: empurrado para a frente do próprio corpo
  hit(dl, dmg, prof, high) {
    const r = prof.react, f = Math.min(1.6, 0.4 + dmg / 80) / Math.max(0.6, prof.weight);
    this.pop = M45_POP_FRAMES;
    this.popX = dl * 7 * r.pop * f; this.popL = dl * (high ? 9 : 12) * r.pop * f;
    this.body.kick(0, dl * 160 * r.pop * f); this.body.kick(2, dl * 260 * r.pop * f);
    const a = r.arms * f * 420;
    this.arms.kick(0, dl * a); this.arms.kick(1, -a * 0.5); this.arms.kick(2, dl * a * 1.2); this.arms.kick(3, -a * 0.3);
  }
  guard(dl, dmg, prof) {
    const g = prof.react.guard * Math.min(1.4, 0.5 + dmg / 60) / Math.max(0.6, prof.weight);
    this.body.kick(0, dl * 140 * g); this.body.kick(1, 60 * g); this.body.kick(2, -dl * 80 * g);
    this.arms.kick(0, -160 * g); this.arms.kick(2, -140 * g); this.arms.kick(1, 60 * g); this.arms.kick(3, 50 * g);
  }
  splat(dl, prof) { this.body.kick(2, -dl * 520 * prof.react.splat); this.arms.kick(0, dl * 500); this.arms.kick(2, dl * 560); }

  step(live) {
    if (!live) return;
    if (this.pop > 0) { this.pop--; return; }
    this.body.step(DT); this.arms.step(DT);
  }

  apply(P) {
    const I = M45_IDX, B = this.body.x, A = this.arms.x;
    if (this.pop > 0) { P[I.hx] += this.popX; P[I.ln] += this.popL; }
    P[I.hx] += B[0]; P[I.hy] += B[1]; P[I.ln] += B[2];
    P[I.hFx] += A[0]; P[I.hFy] += A[1]; P[I.hBx] += A[2]; P[I.hBy] += A[3];
  }
  size() { return Math.max(this.body.size(), this.arms.size(), this.pop > 0 ? Math.abs(this.popX) : 0); }
}

// direção de cada golpe, calculada uma vez por lutador: para onde o corpo vai do início ao primeiro ativo (a
// contra-pose recua no sentido contrário) e qual ponta bateu (a que mais andou até os ativos, e passa do ponto)
const M45_MOVE_INFO = new WeakMap();
function m45MoveInfo(C) {
  let info = M45_MOVE_INFO.get(C);
  if (info) return info;
  info = new Map();
  const I = M45_IDX, a = new Float32Array(NP), b = new Float32Array(NP);
  const mark = (v) => [v[I.hx] + 0.6 * v[I.hFx] + 0.4 * v[I.fFx], v[I.hy] + 0.6 * v[I.hFy] + 0.4 * v[I.fFy]];
  for (const id in C.moves || {}) {
    const mv = C.moves[id], A = C.anims[mv.animId];
    if (!A) continue;
    sampleAnim(A, 0, a); const p0 = mark(a);
    sampleAnim(A, mv.s, b); const p1 = mark(b);
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
    // a ponta já chega esticada no primeiro ativo: mede do começo do golpe até o meio dos ativos
    sampleAnim(A, 0, a); sampleAnim(A, mv.s + Math.max(0, mv.a - 1) / 2, b);
    const hdx = b[I.hFx] - a[I.hFx], hdy = b[I.hFy] - a[I.hFy], fdx = b[I.fFx] - a[I.fFx], fdy = b[I.fFy] - a[I.fFy];
    const foot = Math.hypot(fdx, fdy) > Math.hypot(hdx, hdy);
    const tx = foot ? fdx : hdx, ty = foot ? fdy : hdy, TL = Math.hypot(tx, ty);
    info.set(id, {
      ax: L < 4 ? 1 : dx / L, ay: L < 4 ? 0 : dy / L, ak: L < 4 ? 0.5 : 1,
      foot, tx: TL < 2 ? 0 : tx / TL, ty: TL < 2 ? 0 : ty / TL,
    });
  }
  M45_MOVE_INFO.set(C, info);
  return info;
}

// contra-pose do preparo: o corpo recua na direção oposta à do golpe e solta de uma vez no primeiro ativo
class AnticLayer {
  constructor() { this.x = 0; this.y = 0; this.l = 0; }
  reset() { this.x = this.y = this.l = 0; }

  // força ao longo do preparo: sobe, segura e solta nos últimos max(2,5; 40% do preparo) quadros. Soltar em 2,5
  // quadros fixos somava a velocidade da soltura à do snap no fim de preparos curtos: o corpo em cadeia chegava ao golpe
  // embalado e tombava nos ativos (rasteira LD da Nauta: 25-37u fora da hitbox, o pé de trás no ar)
  envelope(f, s) {
    if (s < 3 || f >= s || f < 0) return 0;
    const rel = Math.max(2.5, s * 0.4), peak = Math.max(0.3, 1 - rel / s) * 0.95, u = f / s;
    const up = u < peak ? Math.sin((u / peak) * Math.PI / 2) : 1;
    return up * clamp((s - f - 0.5) / rel, 0, 1);
  }

  update(F, mv, d, prof) {
    this.reset();
    if (!mv || !d || F.mf >= mv.s) return;
    const e = this.envelope(F.mf, mv.s) * prof.antic * d.ak * (0.7 + 0.3 * prof.weight);
    if (e <= 0) return;
    this.x = clamp(-d.ax * M45_ANTIC_HIP * e, -M45_ANTIC_HIP, M45_ANTIC_HIP);
    this.l = clamp(-d.ax * M45_ANTIC_LEAN * e, -M45_ANTIC_LEAN, M45_ANTIC_LEAN);
    // golpe para cima agacha antes; para baixo, sobe
    this.y = clamp(-d.ay * 12 * e, -12, 12);
  }
  apply(P) { const I = M45_IDX; P[I.hx] += this.x; P[I.hy] += this.y; P[I.ln] += this.l; }
  size() { return Math.max(Math.abs(this.x), Math.abs(this.l), Math.abs(this.y)); }
}

// pés plantados: o que o 4.5 mexe no quadril (contra-pose, reação e pausa viva nas camadas; arrasto no alvo) não pode
// deixar o pé que a pose mantém no chão (canal y >= -2) fora do alcance da perna. Esticada além disso, a IK larga o pé
// no ar e o corpo em cadeia do 3.0, que mira as pernas no referencial do osso-pai durante o golpe, chicoteia o pé até
// acima do quadril. Primeiro o quadril senta (até M45_FEET_DROP: o peso vai para trás dobrando o joelho, que é a
// contra-pose de verdade); o que ainda sobrar volta pelo caminho até o quadril de referência (bx, by: antes das camadas,
// ou antes do arrasto). Só encolhe o que o 4.5 acrescentou: se a referência já esticava a perna, o limite é o dela.
const M45_FEET_REACH = 0.93;   // fração da perna inteira (coxa + canela) que o quadril pode afastar do pé plantado
const M45_FEET_DROP = 9;       // quanto o quadril pode sentar para manter o recuo (unidades da pose)
const M45_FEET_IDX = Int16Array.of(M45_IDX.fFx, M45_IDX.fFy, M45_IDX.fBx, M45_IDX.fBy);  // x, y de cada pé
function m45KeepFeet(P, bx, by, R, F) {
  if (F.y < -1 || F.st === 'air' || V2_LOOSE.has(F.st)) return;
  const I = M45_IDX, L = (R.th + R.sh) / (R.s || 1) * M45_FEET_REACH;
  let hx = P[I.hx], hy = P[I.hy], drop = 0;
  for (let q = 0; q < 4; q += 2) {
    const ix = M45_FEET_IDX[q], iy = M45_FEET_IDX[q + 1];
    if (P[iy] < -2) continue;
    // limite: a perna inteira (com folga), ou o quanto a pose de referência já esticava
    const lim = Math.max(L, Math.hypot(bx - P[ix], by - P[iy]));
    const dx = hx - P[ix];
    if (Math.hypot(dx, hy - P[iy]) <= lim) continue;
    const need = Math.abs(dx) < lim ? P[iy] - Math.sqrt(lim * lim - dx * dx) - hy : M45_FEET_DROP;
    drop = Math.max(drop, clamp(need, 0, M45_FEET_DROP));
  }
  hy += drop;
  for (let q = 0; q < 4; q += 2) {
    const ix = M45_FEET_IDX[q], iy = M45_FEET_IDX[q + 1];
    if (P[iy] < -2) continue;
    const fx = P[ix], fy = P[iy], ex = bx - fx, ey = by - fy, lim = Math.max(L, Math.hypot(ex, ey));
    if (Math.hypot(hx - fx, hy - fy) <= lim) continue;
    // o maior t em [0, 1] com |base + t (atual - base) - pé| = lim (a base está dentro do alcance)
    const dx = hx - bx, dy = hy - by, a = dx * dx + dy * dy, b = ex * dx + ey * dy, c = ex * ex + ey * ey - lim * lim;
    const t = a > 1e-9 ? clamp((-b + Math.sqrt(Math.max(0, b * b - a * c))) / a, 0, 1) : 0;
    hx = bx + dx * t; hy = by + dy * t;
  }
  P[I.hx] = hx; P[I.hy] = hy;
}

// passagem do ponto: no fim dos ativos a ponta que bateu passa do alvo e volta numa mola; o tronco assenta depois
class OverLayer {
  constructor() { this.tip = new VecSpring(2, 3.4, 0.42); this.ln = new VecSpring(1, 2.4, 0.5); this.lnWait = 0; this.lnKick = 0; this.foot = false; }
  reset() { this.tip.reset(); this.ln.reset(); this.lnWait = 0; }

  // chamado no primeiro quadro depois dos ativos
  kick(d, prof) {
    if (!d || (!d.tx && !d.ty) || prof.over <= 0) return;
    this.foot = d.foot;
    const v = prof.over * M45_OVER_REACH * TAU * 3.4;  // leva a ponta perto de over * REACH além do alvo
    this.tip.kick(0, d.tx * v); this.tip.kick(1, d.ty * v);
    this.lnWait = 3; this.lnKick = Math.sign(d.tx) * prof.over * 60;
  }
  step(live) {
    if (!live) return;
    this.tip.step(DT);
    if (this.lnWait > 0 && --this.lnWait === 0) this.ln.kick(0, this.lnKick);
    this.ln.step(DT);
  }
  apply(P) {
    const I = M45_IDX, x = this.tip.x[0], y = this.tip.x[1];
    if (this.foot) { P[I.fFx] += x; P[I.fFy] += y; } else { P[I.hFx] += x; P[I.hFy] += y; }
    P[I.ln] += this.ln.x[0];
  }
  size() { return Math.max(this.tip.size(), this.ln.size()); }
}
