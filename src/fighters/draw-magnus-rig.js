// Magnus — aparelho físico de apresentação (sem afetar a simulação):
//  - Sanidade contínua da capa física carmesim/violeta (2 camadas em look.cloth) + sopro magnético na levitação.
//  - OrbitSwarm de 3 lâminas/placas de aço magnetizadas orbitando Magnus conforme F.mgnShards (0..3).
//  - OrbitSwarm de 6 partículas de fluxo polar + PhysRope curto de mechas prateadas sob a nuca do elmo.
'use strict';

const MGN_SHARD_N = 3, MGN_DUST_N = 6, MGN_HAIR_N = 5, MGN_HAIR_LEN = 26;
const MGN_INK = '#110c16';
const MGN_CRIMSON = '#a81934', MGN_CRIMSON_HI = '#db2b4d', MGN_CRIMSON_SH = '#5e0b1c';
const MGN_PLUM = '#3b1544', MGN_PLUM_HI = '#622773', MGN_PLUM_SH = '#1d0a24';
const MGN_STEEL = '#7d869c', MGN_STEEL_HI = '#cbd5eb', MGN_STEEL_SH = '#393f4f';
const MGN_SILVER = '#e8ecf7', MGN_SILVER_SH = '#9ea6bd';
const MGN_MAG = '#d64dff', MGN_MAG_HI = '#f7d4ff', MGN_EYE = '#f2c2ff';
const MGN_MAG_RGB = '214,77,255', MGN_CRIM_RGB = '219,43,77', MGN_STEEL_RGB = '203,213,235';

function mgnFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.4, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function mgnNape(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return {
    p: [S.head[0] - ux * hr * 0.42 - nx * hr * 0.72, S.head[1] - uy * hr * 0.42 - ny * hr * 0.72],
    ux, uy, nx, ny,
  };
}

function mgnClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 220;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

function mgnAttach(view) {
  const ex = {
    F: null, S: null, t: 0,
    shardsW: 1, shieldW: 0, glowW: 0, chargeW: 0, aux: 0,
    sx: 0, sy: 0, sReady: false, sAlpha: 0, sigilOn: false,
    pulse: 0, jolt: 0, flare: 0, vx: 0, vy: 0, clothResets: 0,
    shards: new OrbitSwarm(MGN_SHARD_N, { radius: 74, flat: 0.34, speed: 2.1, hz: 3.0, zeta: 0.52 }),
    dust: new OrbitSwarm(MGN_DUST_N, { radius: 58, flat: 0.38, speed: -2.6, hz: 3.4, zeta: 0.56 }),
    hair: new PhysRope(MGN_HAIR_N, MGN_HAIR_LEN, { grav: 1200, damp: 0.9, floor: -2 }),
  };
  ex.shards.items.forEach((q, i) => { q.phase = i / MGN_SHARD_N; q.tilt = (i - 1) * 0.32; });
  ex.dust.items.forEach((q, i) => { q.phase = i / MGN_DUST_N; q.sz = 0.75 + (i % 3) * 0.25; });

  ex.step = (F, T, S, live, shakeX) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, f = Math.sign(S.face) || 1;
    const puppet = !F || F.mgnShards === undefined;
    const targetShards = puppet ? 2 : clamp(F.mgnShards || 0, 0, MGN_SHARD_N);
    const targetShield = !puppet && F.mgnShield ? 1 : 0;
    const charging = !puppet && F.st === 'attack' && F.chargeT > 0 && !F.chargeDone;
    const chMax = charging && typeof CHARS !== 'undefined' && CHARS.magnus && CHARS.magnus.moves[F.mv] && CHARS.magnus.moves[F.mv].charge
      ? CHARS.magnus.moves[F.mv].charge.max : 38;
    const tc = charging ? clamp(F.chargeT / chMax, 0, 1) : 0;

    if (live) {
      ex.t++;
      ex.pulse *= 0.88;
      ex.jolt *= 0.88;
      ex.flare = Math.max(0, ex.flare - 0.045);
      ex.shardsW += (targetShards - ex.shardsW) * 0.18;
      ex.shieldW += (targetShield - ex.shieldW) * 0.22;
      ex.chargeW += (tc - ex.chargeW) * (charging ? 0.26 : 0.2);
    } else if (ex.t === 0) {
      ex.shardsW = targetShards;
      ex.shieldW = targetShield;
      ex.chargeW = tc;
    }

    const on = !!(T && T.sigil && T.P[PX.pl] > 0.5 && (!F || F.st !== 'cine'));
    if (T && T.sigil) {
      const dec = F && F.st === 'attack' ? 0.82 : 0.36;
      if (!ex.sReady || !ex.sigilOn) { ex.sx = T.sigil[0]; ex.sy = T.sigil[1]; ex.sReady = true; }
      else { ex.sx = lerp(ex.sx, T.sigil[0], dec); ex.sy = lerp(ex.sy, T.sigil[1], dec); }
      ex.aux = clamp(Math.round(T.P[PX.aux] || 0), 0, 4);
      S.sigil = [ex.sx + (shakeX || 0), ex.sy];
    }
    ex.sigilOn = !!(T && T.sigil);
    ex.sAlpha = approach(ex.sAlpha, on ? 1 : 0, 0.24);
    ex.glowW += (clamp(S.P[PX.glow], 0, 1) - ex.glowW) * 0.22;
    ex.vx += (((F && F.vx) || 0) - ex.vx) * 0.25;
    ex.vy += (((F && F.vy) || 0) - ex.vy) * 0.25;

    mgnStepHair(ex, S, s, live);
    mgnStepSwarms(ex, F, S, s, live);
    if (live) mgnStirCapes(ex, view, F, S, f, s);

    for (const cl of view.cloths || []) {
      if (cl.ready && !mgnClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
  };

  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5.2, d = (e && e.dir) || 1;
    const np = ex.S ? mgnNape(ex.S).p : [0, -148];
    const cx = ex.S ? ex.S.hip[0] : 0, cy = ex.S ? ex.S.hip[1] - 42 : -115;
    ex.hair.kick(np[0], np[1], d * m * 0.7, -m * 0.4, 140);
    ex.shards.kick(cx, cy, m * 0.75);
    ex.dust.kick(cx, cy, m * 0.9);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.85, -m * 0.35);
    ex.jolt = Math.min(1.4, ex.jolt + 0.38 + dmg / 95);
  };

  ex.recoil = () => { ex.pulse = 1; ex.flare = 1; };

  ex.land = (v) => {
    const cx = ex.S ? ex.S.hip[0] : 0, cy = ex.S ? ex.S.hip[1] - 40 : -110;
    ex.shards.kick(cx, cy, v * 0.22);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, 0, -v * 0.28);
  };

  return ex;
}

function mgnStepHair(ex, S, s, live) {
  const N = mgnNape(S);
  ex.hair.step(N.p, null, live);
  if (!live) return;
  const P = ex.hair.pts, seg = MGN_HAIR_LEN * s / (MGN_HAIR_N - 1);
  const dx = -N.nx * 0.85 - N.ux * 0.25, dy = -N.ny * 0.85 - N.uy * 0.25 + 0.55;
  const dl = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < MGN_HAIR_N; i++) {
    const k = i / (MGN_HAIR_N - 1), stiff = 0.4 * Math.pow(1 - k, 1.5);
    const tx = N.p[0] + dx / dl * seg * i, ty = N.p[1] + dy / dl * seg * i + 12 * s * k * k;
    P[i][0] += (tx - P[i][0]) * stiff;
    P[i][1] += (Math.min(-3, ty) - P[i][1]) * stiff;
  }
}

function mgnStepSwarms(ex, F, S, s, live) {
  const cx = lerp(S.hip[0], S.neck[0], 0.55);
  const cy = lerp(S.hip[1], S.neck[1], 0.55) - 6 * s;
  const amp = Math.max(ex.glowW, ex.chargeW, ex.shieldW * 0.85, ex.pulse * 0.7);
  ex.shards.radius = (62 + amp * 20 + ex.shieldW * 16) * s;
  ex.shards.speed = 1.9 + amp * 2.1 + ex.chargeW * 1.4;
  ex.shards.flat = F && F.y < -8 ? 0.42 : 0.32;
  ex.shards.step(cx, cy, ex.t / 60, live);

  ex.dust.radius = (44 + amp * 32) * s;
  ex.dust.speed = -(2.2 + amp * 2.5);
  ex.dust.step(cx, cy, ex.t / 60, live);
}

// Capa flutua com imponência magnética (abre no voo/ataques e ondula no campo polar)
function mgnStirCapes(ex, view, F, S, f, s) {
  const t = ex.t / 60;
  const hover = F && F.y < -8 ? 1 : 0;
  const big = Math.max(ex.glowW, ex.chargeW, ex.flare, hover * 0.55);
  const spd = Math.hypot(ex.vx, ex.vy);
  const keep = 0.018 * (1 - clamp(spd / 540, 0, 0.82));
  const bx = S.neck[0], by = S.neck[1];
  for (const C of view.cloths || []) {
    if (!C || !C.ready) continue;
    const outer = C.cfg && C.cfg.mgn === 'capeOuter';
    const n = C.cols * C.rows;
    for (let i = C.cols; i < n; i++) {
      const r = Math.floor(i / C.cols), c = i - r * C.cols;
      const k = r / (C.rows - 1), cu = c / (C.cols - 1) - 0.5;
      const spread = outer ? 116 : 92;
      const rx = bx - f * (14 + k * (outer ? 58 : 44)) + cu * (46 + k * spread) * s;
      const ry = Math.min(-2, by + k * C.len * 0.94 - Math.abs(cu) * k * 14 * s);
      C.x[i] += (rx - C.x[i]) * keep;
      C.y[i] += (ry - C.y[i]) * keep;
      let dx = Math.sin(t * 1.7 + r * 0.45 + c * 0.6) * 0.24 * k - f * big * 0.55 * k;
      let dy = -big * 0.34 * k + Math.cos(t * 2.4 + c * 0.9) * 0.16 * k;
      if (ex.flare > 0) {
        dx += cu * ex.flare * 2.0 * k - f * ex.flare * 1.1 * k;
        dy -= ex.flare * 1.5 * k;
      }
      C.x[i] += dx * s;
      C.y[i] += dy * s;
    }
  }
}
