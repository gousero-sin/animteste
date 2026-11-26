// The Ember Crucible — Hanabi, a Artífice da Pólvora: aparelho físico (só apresentação).
//  - CORDA DE PAVIO (PhysRope de 12 nós): pende do tambor no cinto; quando F.pavLit === 1, a estrela de fogo chispando
//    caminha do nó 11 (ponta, pavFuse = 150) até o nó 0 (cintura, pavFuse = 0). No Puppet da seleção (env.M === null),
//    exibe uma brasa viva suave na ponta da corda.
//  - PONTAS DO HACHIMAKI (2 PhysRope de 6 nós): saem do nó na nuca e esvoaçam vivas.
//  - FAGULHAS DE MAGNÉSIO (OrbitSwarm de 6 estrelinhas): orbitam quando o pavio está aceso.
//  - ANÉIS DE FUMAÇA DO MORTEIRO: sobem da boca larga do tubo-morteiro.
'use strict';

const PAV_FUSE_N = 12, PAV_FUSE_LEN = 88;
const PAV_BAND_N = 6, PAV_SPARK_N = 6;
const PAV_INK = '#141218';

function pavSaltOf(idx) {
  return PAV_SALTS[((idx | 0) % 3 + 3) % 3];
}

function pavFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function pavHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.38, Math.abs(S.face));
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}

function pavBeltAnchor(S, fr) {
  const s = S.R.s;
  return [
    S.hip[0] + fr.ux * 4 * s + fr.nx * 10 * s * fr.fa,
    S.hip[1] + fr.uy * 4 * s + fr.ny * 10 * s * fr.fa,
  ];
}

function pavKnotAnchor(S) {
  const H = pavHeadFrame(S), hr = S.R.hr;
  return {
    p: [S.head[0] + H.ux * hr * 0.18 - H.nx * hr * 0.92 * H.fa, S.head[1] + H.uy * hr * 0.18 - H.ny * hr * 0.92 * H.fa],
    H,
  };
}

function pavClothSane(cl) {
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x - cl.ax, y - cl.ay) > 420) return false;
  }
  return true;
}

function pavAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, fan: 0, pulse: 0, jolt: 0,
    litW: 0, saltIdx: 0, vx: 0, vy: 0, clothResets: 0,
    fuse: new PhysRope(PAV_FUSE_N, PAV_FUSE_LEN, { grav: 1150, damp: 0.91, floor: -3 }),
    bandA: new PhysRope(PAV_BAND_N, 42, { grav: 900, damp: 0.9, floor: -4 }),
    bandB: new PhysRope(PAV_BAND_N, 34, { grav: 960, damp: 0.9, floor: -4 }),
    sparks: new OrbitSwarm(PAV_SPARK_N, { radius: 56, flat: 0.48, speed: 2.8, hz: 3.0, zeta: 0.55 }),
    smokeRings: [],
  };
  ex.sparks.items.forEach((q, i) => { q.phase = i * 1.05; });

  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = pavFrame(S);
    const lit = F && F.pavLit === 1 ? 1 : 0;
    ex.saltIdx = F && F.pavSalt !== undefined ? F.pavSalt : 0;
    if (live) {
      ex.t++;
      ex.pulse *= 0.88;
      ex.jolt *= 0.88;
      ex.litW += (lit - ex.litW) * 0.16;
    }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.24;
    ex.fan += (clamp(S.P[PX.aux], 0, 1) - ex.fan) * 0.28;
    ex.vx += (((F && F.vx) || 0) - ex.vx) * 0.25;
    ex.vy += (((F && F.vy) || 0) - ex.vy) * 0.25;

    pavStepFuse(ex, F, S, s, fr, live);
    pavStepBands(ex, S, s, live);
    pavStepSparks(ex, F, S, s, fr, live);
    pavStepSmoke(ex, S, s, live);
    if (live) pavShapeCloth(view, ex, fr);

    for (const cl of view.cloths || []) {
      if (cl.ready && !pavClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
  };

  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 130) * 5, d = (e && e.dir) || 1;
    const b = ex.S ? pavBeltAnchor(ex.S, pavFrame(ex.S)) : [0, -80];
    ex.fuse.kick(b[0], b[1], d * m * 0.85, -m * 0.5, 210);
    const k = ex.S ? pavKnotAnchor(ex.S).p : [0, -150];
    ex.bandA.kick(k[0], k[1], d * m, -m * 0.6, 180);
    ex.bandB.kick(k[0], k[1], d * m * 0.9, -m * 0.5, 180);
    ex.sparks.kick(b[0], b[1] - 30, m * 0.55);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.75, -m * 0.35);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };

  ex.recoil = () => {
    ex.pulse = 1;
    if (ex.S && ex.S.tip && ex.S.butt) pavPushSmoke(ex, ex.S, 1.35);
  };

  ex.land = (v) => {
    const b = ex.S ? pavBeltAnchor(ex.S, pavFrame(ex.S)) : [0, -80];
    ex.fuse.kick(b[0], b[1], 0, v * 0.3, 200);
    const k = ex.S ? pavKnotAnchor(ex.S).p : [0, -150];
    ex.bandA.kick(k[0], k[1], 0, v * 0.28, 180);
    ex.bandB.kick(k[0], k[1], 0, v * 0.26, 180);
  };

  return ex;
}

function pavStepFuse(ex, F, S, s, fr, live) {
  const anchor = pavBeltAnchor(S, fr);
  let pinEnd = null;
  // No Laço de Estopim (HB), a ponta da corda chicoteia para a frente
  if (F && F.st === 'attack' && F.mv === 'HB' && F.mf >= 11 && F.mf <= 20) {
    pinEnd = [anchor[0] + fr.f * 165 * s, anchor[1] - 18 * s];
  }
  ex.fuse.step(anchor, pinEnd, live);
  if (!live || pinEnd) return;
  const P = ex.fuse.pts, seg = PAV_FUSE_LEN * s / (PAV_FUSE_N - 1);
  // Dá uma leve curva festiva em S ao sair do tambor para a corda nunca colar reta na perna
  for (let i = 1; i < PAV_FUSE_N; i++) {
    const k = i / (PAV_FUSE_N - 1);
    const stiff = 0.26 * Math.pow(1 - k, 1.8);
    const curl = Math.sin(k * Math.PI * 1.35 + ex.t * 0.08) * 14 * s * k;
    const tx = anchor[0] - fr.f * (12 + 26 * k) * s + curl * 0.6;
    const ty = Math.min(-4, anchor[1] + seg * i * 0.78 - Math.sin(k * Math.PI) * 12 * s);
    P[i][0] += (tx - P[i][0]) * stiff;
    P[i][1] += (ty - P[i][1]) * stiff;
  }
}

function pavStepBands(ex, S, s, live) {
  const K = pavKnotAnchor(S), H = K.H;
  ex.bandA.step(K.p, null, live);
  ex.bandB.step([K.p[0] - H.ux * 3 * s, K.p[1] - H.uy * 3 * s], null, live);
  if (!live) return;
  const sp = Math.hypot(ex.vx, ex.vy);
  const wx = sp > 50 ? -ex.vx / sp * Math.min(1, sp / 650) * 16 * s : 0;
  for (const [rope, lift, ph] of [[ex.bandA, -8, 0], [ex.bandB, 5, 1.4]]) {
    const P = rope.pts;
    for (let i = 1; i < P.length; i++) {
      const k = i / (P.length - 1), stiff = 0.28 * (1 - k * 0.7);
      const tx = K.p[0] - H.nx * (10 + 30 * k) * s + wx * k;
      const ty = Math.min(-4, K.p[1] + (lift * k + 14 * k * k + Math.sin(ex.t * 0.16 + i + ph) * 3 * k) * s);
      P[i][0] += (tx - P[i][0]) * stiff;
      P[i][1] += (ty - P[i][1]) * stiff;
    }
  }
}

function pavStepSparks(ex, F, S, s, fr, live) {
  const cx = lerp(S.hip[0], S.neck[0], 0.58) + fr.f * 8 * s;
  const cy = lerp(S.hip[1], S.neck[1], 0.58) - 8 * s;
  const rush = F && F.pavLit === 1 ? 1 + (1 - clamp(F.pavFuse / 150, 0, 1)) * 0.9 : 1;
  ex.sparks.radius = (50 + ex.heat * 14) * s;
  ex.sparks.speed = 2.5 * rush + ex.heat * 1.4;
  ex.sparks.step(cx, cy, ex.t / 60, live);
}

function pavPushSmoke(ex, S, sizeK) {
  if (!S.tip || !S.butt) return;
  const dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  if (ex.smokeRings.length >= 6) ex.smokeRings.shift();
  ex.smokeRings.push({
    x: S.tip[0] + ux * 4, y: S.tip[1] + uy * 4,
    vx: ux * 26 * sizeK, vy: uy * 26 * sizeK - 22,
    ang: Math.atan2(uy, ux), age: 0, life: 34, size: sizeK, salt: ex.saltIdx,
  });
}

function pavStepSmoke(ex, S, s, live) {
  if (!live) return;
  if (S.tip && S.butt && (ex.t % 24 === 2 || (ex.heat > 0.65 && ex.t % 9 === 0))) {
    pavPushSmoke(ex, S, ex.heat > 0.65 ? 1.15 : 0.85);
  }
  for (let i = ex.smokeRings.length - 1; i >= 0; i--) {
    const r = ex.smokeRings[i];
    r.age++;
    r.x += r.vx * DT;
    r.y += r.vy * DT;
    r.vx *= 0.95;
    r.vy = r.vy * 0.95 - 12 * DT;
    if (r.age >= r.life) ex.smokeRings.splice(i, 1);
  }
  void s;
}

function pavShapeCloth(view, ex, fr) {
  if (ex.fan < 0.05) return;
  for (const cl of view.cloths || []) {
    if (!cl.ready || cl.cols < 2 || cl.cfg.pav === 'cord') continue;
    const sign = cl.cfg.pav === 'happiF' ? 1 : -1;
    for (let r = 1; r < cl.rows; r++) {
      const kr = r / (cl.rows - 1);
      for (let c = 0; c < cl.cols; c++) {
        const i = cl.idx(c, r);
        const dx = sign * fr.nx * 1.1 * ex.fan * kr;
        const dy = sign * fr.ny * 1.1 * ex.fan * kr - 0.4 * ex.fan * kr;
        cl.x[i] += dx; cl.y[i] += dy; cl.px[i] += dx; cl.py[i] += dy;
      }
    }
  }
}
