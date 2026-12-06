// Constantino (motor 4.5): aparelho físico (só apresentação). O sobretudo (costas e duas abas, pano pesado: ≤ 1,12× e
// amortecido; no ar fecha para baixo; NaN → ready = false); gravata (PhysRope 6 nós, 46 u), cinto solto (2 × 5 nós), fumaça
// (14 nós, 90 u, gravidade negativa; falando, a ponta vai à palavra); brasa, tampa, chama e seis mechas em VecSpring; os
// três fantasmas (VecSpring 1,2 Hz, ζ 0,9) atrás de pontos a 60, 110 e 160 u no rastro dele (F.hist; parado: recuo fixo).
'use strict';

const TRQ_INK = '#15110c', TRQ_EMBER = '#ff8a2a', TRQ_EMBER_HI = '#ffe0a0', TRQ_EMBER_RGB = '255,138,42';
const TRQ_CHALK = '#f3d27b', TRQ_CHALK_CORE = '#fff6d8', TRQ_CHALK_RGB = '243,210,123', TRQ_ASH = '#6b5d4a';
const TRQ_SMOKE_RGB = '163,154,136', TRQ_SMOKE_HI_RGB = '207,198,180', TRQ_GHOST_RGB = '200,214,226';
const TRQ_TIE_N = 6, TRQ_TIE_LEN = 46, TRQ_BELT_N = 5, TRQ_BELT_LEN = 30, TRQ_SMOKE_N = 14, TRQ_SMOKE_LEN = 90;
const TRQ_LOCKS = 6, TRQ_GHOST_BACK = [60, 110, 160], TRQ_GHOST_A = 0.28, TRQ_GHOST_LOW = 0.12;
const TRQ_CLOTH_MAX = 1.12, TRQ_CLOTH_DAMP = 0.12;
const TRQ_GHOST_ST = new Set(['idle', 'intro', 'victory', 'timeLose']);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto), T (comprimento)
function trqRigFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const trqRigAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
// referencial da cabeça: u (do pescoço à cabeça), n (para a frente)
function trqRigHead(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f };
}
const trqMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function trqRigSpring(hz, zeta, n = 2) {
  if (typeof VecSpring === 'function') return new VecSpring(n, hz, zeta);
  const w = TAU * hz;
  return {
    x: new Float32Array(n), v: new Float32Array(n),
    kick(i, v) { this.v[i] += v; },
    step(dt) { for (let i = 0; i < n; i++) { this.v[i] += (-w * w * this.x[i] - 2 * zeta * w * this.v[i]) * dt; this.x[i] += this.v[i] * dt; } },
    reset() { this.x.fill(0); this.v.fill(0); },
  };
}
// mola sem estouro: valor não finito ou além do teto volta ao teto, sem velocidade
function trqSpringCap(sp, cap) {
  for (let i = 0; i < sp.x.length; i++) if (!Number.isFinite(sp.x[i]) || Math.abs(sp.x[i]) > cap) { sp.x[i] = clamp(sp.x[i] || 0, -cap, cap); sp.v[i] = 0; }
}
function trqRopeSane(rope, ax, ay, lim) {
  for (const p of rope.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0] - ax) > lim || Math.abs(p[1] - ay) > lim) return false;
  return true;
}
function trqClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
// pano pesado: depois do passo, nenhum elo vertical passa de 1,12× o natural (o golpe de avanço puxa a âncora e a malha de
// 5 iterações não acompanha)
function trqClampCloth(cl) {
  if (!cl.ready) return;
  const L = cl.segH * (cl.k || 1) * TRQ_CLOTH_MAX;
  for (let c = 0; c < cl.cols; c++) {
    for (let r = 1; r < cl.rows; r++) {
      const a = cl.idx(c, r - 1), b = cl.idx(c, r), dx = cl.x[b] - cl.x[a], dy = cl.y[b] - cl.y[a], d = Math.hypot(dx, dy);
      if (d <= L || d < 1e-6) continue;
      const k = L / d;
      cl.x[b] = cl.x[a] + dx * k; cl.y[b] = cl.y[a] + dy * k;
      cl.px[b] = lerp(cl.px[b], cl.x[b], 0.5); cl.py[b] = lerp(cl.py[b], cl.y[b], 0.5);
    }
  }
}
const trqHand = (S, back) => Math.round(S.P[back ? PX.nk : PX.aux]);
// o cigarro: entre os dedos da frente (aux 2) ou no canto da boca; brasa = a ponta acesa
function trqCigOf(S, ex) {
  const s = S.R.s, k = ex ? ex.cigK : 0.8, len = (6 + 12 * k) * s;
  if (trqHand(S, false) === 2) {
    const h = S.hF, e = S.eF;
    let dx, dy;
    if (S.sigil) { dx = S.sigil[0] - h[0]; dy = S.sigil[1] - h[1]; } else { dx = h[0] - e[0]; dy = h[1] - e[1]; }
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const a = [h[0] + dx * 3 * s, h[1] + dy * 3 * s];
    return { hand: true, a, b: [a[0] + dx * len, a[1] + dy * len], dx, dy };
  }
  const H = trqRigHead(S), r = S.R.hr, c = S.head;
  const mouth = [c[0] + H.nx * r * 0.82 - H.ux * r * 0.42, c[1] + H.ny * r * 0.82 - H.uy * r * 0.42];
  const dx = H.nx * 0.92 - H.ux * 0.4, dy = H.ny * 0.92 - H.uy * 0.4, d = Math.hypot(dx, dy) || 1;
  return { hand: false, a: mouth, b: [mouth[0] + dx / d * len, mouth[1] + dy / d * len], dx: dx / d, dy: dy / d };
}

function trqAttach(view) {
  for (const cl of view.cloths || []) {
    if (!cl.cfg.trq) continue;
    const step = cl.step.bind(cl);
    // na pausa do golpe o pano só prende a fileira de cima: a âncora vai junto, para não sair com um tranco depois
    // pano pesado: além do teto de 1,12×, um amortecimento próprio (12% da velocidade por quadro) — o sobretudo não flutua
    cl.step = (S, F, live, t) => {
      step(S, F, live, t); trqClampCloth(cl);
      // (só a velocidade RELATIVA à âncora: amortecer no mundo freia o pano contra o corpo que anda, como vento contra)
      if (live && cl.ready) {
        const ax = cl.avx * DT, ay = cl.avy * DT;
        for (let i = cl.cols; i < cl.x.length; i++) {
          const vx = cl.x[i] - cl.px[i] - ax, vy = cl.y[i] - cl.py[i] - ay;
          cl.px[i] = cl.x[i] - ax - vx * (1 - TRQ_CLOTH_DAMP); cl.py[i] = cl.y[i] - ay - vy * (1 - TRQ_CLOTH_DAMP);
        }
      }
      if (!live && cl.ready) { cl.ax = cl.x[0]; cl.ay = cl.y[0]; }
    };
  }
  const ex = {
    F: null, S: null, t: 0, resets: 0, vx: 0, wasAir: false, fallV: 0, prevHead: null, headV: [0, 0],
    cigK: 0.8, lit: 1, ember: trqRigSpring(2.2, 0.35, 1), lid: trqRigSpring(5, 0.28, 1), lidA: 0, lidOpen: 0, flame: trqRigSpring(3.2, 0.5), flameK: 0,
    locks: Array.from({ length: TRQ_LOCKS }, (_, i) => trqRigSpring(3.4 + i * 0.35, 0.3)),
    tie: new PhysRope(TRQ_TIE_N, TRQ_TIE_LEN, { grav: 1300, damp: 0.9, floor: -2 }),
    belts: [new PhysRope(TRQ_BELT_N, TRQ_BELT_LEN, { grav: 1500, damp: 0.88, floor: -2 }), new PhysRope(TRQ_BELT_N, TRQ_BELT_LEN, { grav: 1500, damp: 0.88, floor: -2 })],
    smoke: new PhysRope(TRQ_SMOKE_N, TRQ_SMOKE_LEN, { grav: -240, damp: 0.93, floor: 60 }), smokeK: 1, wordPull: 0, wordAt: -1,
    ghosts: TRQ_GHOST_BACK.map((d, i) => ({ sp: trqRigSpring(1.2, 0.9), x: 0, y: 0, tx: null, ty: 0, k: 0, d, i })), ghostA: 0, ghostRun: 0,
    jolt: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const fr = trqRigFrame(S), s = S.R.s;
    if (live) {
      ex.t++; ex.jolt *= 0.86;
      ex.vx += ((F.vx || 0) - ex.vx) * 0.3;
      ex.lit = F.trqLit === undefined ? 1 : F.trqLit ? 1 : 0;
      const k = F.trqCig === undefined ? 0.8 : clamp(F.trqCig / 100, 0, 1);
      ex.cigK += (k - ex.cigK) * 0.2;
      if (F.trqWordAt !== undefined && F.trqWordAt !== ex.wordAt && F.trqWord) { ex.wordAt = F.trqWordAt; ex.wordPull = 1; ex.ember.kick(0, 6); }
      ex.wordPull *= 0.95;
    }
    trqRigStepCig(ex, F, S, s, live);
    trqRigStepNeck(ex, F, S, fr, s, live);
    trqRigStepHair(ex, F, S, s, live);
    trqRigStepGhosts(ex, F, S, s, live);
    // pano pesado: no ar, o sobretudo fecha e chicoteia para baixo
    if (live) {
      const air = F.y < -2 && F.st !== 'juggle' && F.st !== 'ko';
      for (const cl of view.cloths || []) if (cl.ready && air && (F.vy || 0) < 300) clothGust(cl, -(F.vx || 0) * 0.08, 520);
    }
    for (const cl of view.cloths || []) if (cl.ready && !trqClothSane(cl)) { cl.ready = false; ex.resets++; }
  };
  // apanhou: o cigarro pula, a gravata e o cinto chicoteiam, as mechas sacodem
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    for (const L of ex.locks) { L.kick(0, d * m * 0.04); L.kick(1, -m * 0.03); }
    ex.ember.kick(0, 10);
    if (ex.S) {
      ex.tie.kick(ex.S.neck[0], ex.S.neck[1], d * m, -m * 0.5, 120);
      for (const b of ex.belts) b.kick(ex.S.hip[0], ex.S.hip[1], d * m * 0.7, -m * 0.4, 90);
      ex.smoke.kick(ex.S.head[0], ex.S.head[1], d * m * 0.6, -m * 0.2, 140);
      for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.5, -m * 0.2);
    }
  };
  ex.recoil = () => { ex.jolt = Math.max(ex.jolt, 0.3); };
  ex.land = v => { const k = Math.min(2600, v || 800) / 2600; for (const L of ex.locks) L.kick(1, 80 * k); if (ex.S) ex.tie.kick(ex.S.neck[0], ex.S.neck[1], 0, 600 * k, 120); };
  // tragada: a brasa acende forte
  ex.drag = () => ex.ember.kick(0, 14);
  return ex;
}

// ---------- cigarro, brasa, fumaça, tampa e chama ----------
function trqRigStepCig(ex, F, S, s, live) {
  const cig = trqCigOf(S, ex);
  ex.cig = cig;
  const lighter = trqHand(S, false) === 3 || trqHand(S, true) === 3;
  if (live) {
    ex.ember.step(DT); trqSpringCap(ex.ember, 20);
    // a tampa abre quando o isqueiro está na mão (estala, passa do ponto e volta)
    const open = lighter ? 1 : 0;
    if (open !== ex.lidOpen) { ex.lid.kick(0, open ? 10 : -6); ex.lidOpen = open; }
    ex.lidA += ((open ? 2.1 : 0) - ex.lidA) * 0.35;
    ex.lid.step(DT); trqSpringCap(ex.lid, 0.9);
    ex.flameK += ((lighter ? 1 : 0) - ex.flameK) * 0.3;
    ex.flame.kick(0, clamp(-ex.vx * 0.02, -8, 8)); ex.flame.step(DT); trqSpringCap(ex.flame, 8);
    ex.smokeK += ((ex.lit ? 1 : 0) - ex.smokeK) * 0.08;
  }
  // a fumaça sobe da brasa; falando, a ponta vai para a palavra no ar
  const sm = ex.smoke, a = cig.b;
  sm.seg = TRQ_SMOKE_LEN * s / (TRQ_SMOKE_N - 1);
  if (sm.ready && !trqRopeSane(sm, a[0], a[1], 420)) { sm.ready = false; ex.resets++; }
  sm.step(a, null, live);
  if (live) {
    const t = ex.t * 0.05;
    // a fita ondula: um sopro lateral que cresce para a ponta
    for (let i = 2; i < TRQ_SMOKE_N; i++) sm.old[i][0] -= Math.sin(t + i * 0.7) * 0.012 * i;
    if (ex.wordPull > 0.05 && S.head) {
      const tip = sm.pts[TRQ_SMOKE_N - 1], tx = S.head[0], ty = S.head[1] - 70 * s;
      sm.kick(tip[0], tip[1], (tx - tip[0]) * 6 * ex.wordPull, (ty - tip[1]) * 6 * ex.wordPull, 50 * s);
    }
  }
  // fumaça é fita, não fio: mais 24 passes de comprimento (14 nós com 5 passes esticavam 1,7× andando)
  for (let it = 0; it < 24; it++) {
    const P = sm.pts;
    P[0][0] = a[0]; P[0][1] = a[1];
    for (let i = 1; i < TRQ_SMOKE_N; i++) {
      const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy) || 1e-6, k = (d - sm.seg) / d;
      P[i][0] -= dx * k * (i === 1 ? 1 : 0.5); P[i][1] -= dy * k * (i === 1 ? 1 : 0.5);
      if (i > 1) { P[i - 1][0] += dx * k * 0.5; P[i - 1][1] += dy * k * 0.5; }
    }
  }
}
// ---------- gravata e cinto ----------
function trqRigStepNeck(ex, F, S, fr, s, live) {
  const tw = S.R.tw, knot = trqRigAt(S, fr, fr.T * 0.9, tw * 0.62), tie = ex.tie;
  tie.seg = TRQ_TIE_LEN * s / (TRQ_TIE_N - 1);
  if (tie.ready && !trqRopeSane(tie, knot[0], knot[1], 220)) { tie.ready = false; ex.resets++; }
  tie.step(knot, null, live);
  // a gravata não entra no peito: fica do lado de fora do tronco
  for (let i = 1; i < TRQ_TIE_N; i++) {
    const p = tie.pts[i], rx = p[0] - S.hip[0], ry = p[1] - S.hip[1];
    const along = rx * fr.ux + ry * fr.uy, out = (rx * fr.nx + ry * fr.ny) / fr.fa;
    if (along > -4 && along < fr.T && out < tw * 0.5) { const push = tw * 0.5 - out; p[0] += fr.nx * push * fr.fa; p[1] += fr.ny * push * fr.fa; }
  }
  ex.knot = knot;
  for (let k = 0; k < 2; k++) {
    const b = ex.belts[k], a = trqRigAt(S, fr, fr.T * 0.2, (k ? -0.95 : 1.05) * tw);
    b.seg = TRQ_BELT_LEN * s / (TRQ_BELT_N - 1);
    if (b.ready && !trqRopeSane(b, a[0], a[1], 200)) { b.ready = false; ex.resets++; }
    b.step(a, null, live);
    if (live && Math.abs(ex.vx) > 60) b.kick(a[0], a[1], -ex.vx * 0.3, -Math.abs(ex.vx) * 0.05, 60);
  }
}
// ---------- as seis mechas do tufo ----------
function trqRigStepHair(ex, F, S, s, live) {
  const c = S.head;
  if (!live) return;
  const P = ex.prevHead;
  let ax = 0, ay = 0;
  if (P && Math.abs(c[0] - P[0]) < 160 && Math.abs(c[1] - P[1]) < 160) {
    const vx = c[0] - P[0], vy = c[1] - P[1];
    ax = vx - ex.headV[0]; ay = vy - ex.headV[1];
    ex.headV[0] = vx; ex.headV[1] = vy;
  } else { ex.headV[0] = 0; ex.headV[1] = 0; for (const L of ex.locks) L.reset(); }
  ex.prevHead = [c[0], c[1]];
  for (let i = 0; i < TRQ_LOCKS; i++) {
    const L = ex.locks[i];
    L.kick(0, clamp(-ax * (8 + i), -160, 160)); L.kick(1, clamp(-ay * (8 + i), -160, 160));
    L.step(DT); trqSpringCap(L, 9 * s);
  }
  const air = F.y < -1;
  if (air) ex.fallV = F.vy || 0;
  if (ex.wasAir && !air && ex.fallV > 300) ex.land(ex.fallV);
  ex.wasAir = air;
}
// ---------- os três fantasmas ----------
// o ponto a `d` u para trás no rastro dele (F.hist); rastro curto ou Puppet: recuo fixo atrás das costas
function trqTrailAt(F, d, f) {
  const H = F.hist;
  if (H && H.length > 2) {
    let acc = 0, px = F.x, py = F.y;
    for (let i = H.length - 1; i >= 0; i--) {
      const q = H[i], seg = Math.hypot(q.x - px, q.y - py);
      if (acc + seg >= d) { const u = (d - acc) / (seg || 1); return [lerp(px, q.x, u), lerp(py, q.y, u)]; }
      acc += seg; px = q.x; py = q.y;
    }
    if (acc > 8) return [px - f * (d - acc), py];
  }
  return [F.x - f * d, F.y];
}
function trqGhostWant(F, M) {
  if (M && M.cine && M.fighters && M.fighters[M.cine.a] === F) return 1;
  if (F.st === 'attack' && (F.mv === 'HB' || F.mv === 'KCB')) return 1;
  if (F.anim === 'intro' || F.anim === 'victory') return 1;
  if (F.cd && F.cd.HB > 0) return TRQ_GHOST_LOW / TRQ_GHOST_A;
  if (TRQ_GHOST_ST.has(F.st) && (F.sf || 0) > 20) return 1;
  return F.st === undefined || F.trqRound === undefined ? 1 : 0;
}
function trqRigStepGhosts(ex, F, S, s, live) {
  const f = Math.sign(S.face) || 1, M = typeof G !== 'undefined' && G ? G.M : null;
  if (live) ex.ghostA += (trqGhostWant(F, M) - ex.ghostA) * 0.06;
  // Os Que Ficaram e o Tropeço dos Mortos: os três correm à frente dele, atravessando o rival
  const run = F.st === 'attack' && ((F.mv === 'HB' && F.mf >= 8 && F.mf <= 34) || (F.mv === 'KCB' && F.mf >= 9 && F.mf <= 30)) ? 1 : 0;
  if (live) ex.ghostRun += (run - ex.ghostRun) * 0.25;
  for (const g of ex.ghosts) {
    let [tx, ty] = trqTrailAt(F, g.d * s, f);
    ty = Math.min(0, ty);
    if (ex.ghostRun > 0.02) {
      const u = F.mv === 'HB' ? clamp((F.mf - 6 - g.i * 2) / 12, 0, 1) : clamp((F.mf - 9 - g.i * 2) / 12, 0, 1);
      const fx = F.x + f * lerp(-g.d * 0.5, 320 - g.i * 30, u) * s;
      tx = lerp(tx, fx, ex.ghostRun); ty = lerp(ty, F.mv === 'KCB' ? 40 * s : 0, ex.ghostRun);
    }
    if (g.tx === null || !Number.isFinite(g.x) || Math.abs(tx - g.tx) > 600) { g.tx = tx; g.ty = ty; g.sp.reset(); }
    if (live) {
      g.sp.x[0] -= tx - g.tx; g.sp.x[1] -= ty - g.ty;
      // correndo (Os Que Ficaram, Tropeço dos Mortos), o atraso da mola some depressa: eles atravessam o rival no acerto
      if (ex.ghostRun > 0.05) for (let k = 0; k < 2; k++) { g.sp.x[k] *= 0.6; g.sp.v[k] *= 0.6; }
      g.sp.step(DT); trqSpringCap(g.sp, 260 * s);
    }
    g.tx = tx; g.ty = ty;
    const sway = Math.sin(ex.t * 0.03 + g.i * 2.1) * 3 * s;
    g.x = tx + g.sp.x[0] + sway; g.y = ty + g.sp.x[1];
  }
}
