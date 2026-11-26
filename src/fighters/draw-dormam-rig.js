// Domínio da Dimensão Negra — Dormam: aparelho físico e órbita planar (só apresentação).
//  - FRAGMENTOS DA DIMENSÃO NEGRA: OrbitSwarm de 8 poliedros/runas fraturadas que orbitam ao redor de Dormam e aceleram
//    com Poder Dimensional e Fendas Espaciais ativas.
//  - FASE DA CHAMA CÓSMICA: flicker determinístico da cabeça em chamas Faltine e dos arcos de energia nas manoplas.
//  - MANTO & ESTOLAS: verificação contínua de sanidade de pano em look.cloth.
'use strict';

const DRM_SHARD_N = 8;
const DRM_INK = '#090410';
const DRM_ARMOR = '#1b102c', DRM_ARMOR_SH = '#0e071a', DRM_ARMOR_HI = '#3d2563';
const DRM_TRIM = '#7d3ad4', DRM_TRIM_HI = '#cf8aff';
const DRM_MAG = '#e838ff', DRM_MAG_HI = '#ffa6ff', DRM_MAG_DEEP = '#6c1099';
const DRM_CORE = '#fff5ff', DRM_EYE = '#ffe966', DRM_VOID = '#06020b';
const DRM_CLOAK = '#2b0e52', DRM_CLOAK_EDGE = '#110421';
const DRM_MAG_RGB = '232,56,255', DRM_VIO_RGB = '138,68,240', DRM_CORE_RGB = '255,240,255', DRM_EYE_RGB = '255,233,102';

function drmFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.38, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function drmClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 220;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

function drmAttach(view) {
  const ex = {
    F: null, S: null, t: 0, flamePhase: 0,
    powerW: 0, riftW: 0, glowW: 0, shieldW: 0,
    sx: 0, sy: 0, sReady: false, sAlpha: 0, sigilOn: false, aux: 0,
    pulse: 0, jolt: 0, vx: 0, vy: 0, clothResets: 0,
    shards: new OrbitSwarm(DRM_SHARD_N, { radius: 82, flat: 0.42, speed: 1.45, hz: 2.3, zeta: 0.52 }),
  };
  ex.shards.items.forEach((q, i) => {
    q.phase = i / DRM_SHARD_N;
    q.kind = i % 3;
    q.sz = 0.85 + (i % 3) * 0.2;
  });

  ex.step = (F, T, S, live, shakeX) => {
    ex.F = F; ex.S = S;
    const s = S.R.s;
    const puppet = !F || F.drmPower === undefined;
    const tp = puppet ? 0.45 : clamp((F.drmPower || 0) / 3, 0, 1);
    const tr = puppet ? 0.3 : clamp(((F.drmRifts && F.drmRifts.length) || 0) / 2, 0, 1);
    const ts = !puppet && F.st === 'attack' && F.mv === 'SB' ? 1 : 0;

    if (live) {
      ex.t++;
      ex.flamePhase += 0.14 + tp * 0.06 + tr * 0.04 + ex.pulse * 0.12;
      ex.pulse *= 0.88;
      ex.jolt *= 0.88;
      ex.powerW += (tp - ex.powerW) * 0.14;
      ex.riftW += (tr - ex.riftW) * 0.14;
      ex.shieldW += (ts - ex.shieldW) * 0.24;
    } else if (ex.t === 0) {
      ex.powerW = tp; ex.riftW = tr; ex.shieldW = ts;
    }

    ex.glowW += (clamp(S.P[PX.glow], 0, 1) - ex.glowW) * 0.22;
    ex.vx += (((F && F.vx) || 0) - ex.vx) * 0.25;
    ex.vy += (((F && F.vy) || 0) - ex.vy) * 0.25;

    // Suavização do ponto de feitiço (sigil) acompanhando a pose
    const on = !!(T && T.sigil && T.P[PX.pl] > 0.5);
    if (T && T.sigil) {
      const dec = F && F.st === 'attack' ? 0.85 : 0.36;
      if (!ex.sReady || !ex.sigilOn) { ex.sx = T.sigil[0]; ex.sy = T.sigil[1]; ex.sReady = true; }
      else { ex.sx = lerp(ex.sx, T.sigil[0], dec); ex.sy = lerp(ex.sy, T.sigil[1], dec); }
      ex.aux = clamp(Math.round(T.P[PX.aux] || 0), 0, 4);
      S.sigil = [ex.sx + (shakeX || 0), ex.sy];
    }
    ex.sigilOn = !!(T && T.sigil);
    ex.sAlpha = approach(ex.sAlpha, on ? 1 : 0, 0.24);

    // Órbita dos fragmentos da Dimensão Negra
    const sw = ex.shards;
    const cx = S.hip[0], cy = S.neck[1] - 12 * s;
    const boost = Math.max(ex.powerW, ex.riftW, ex.glowW * 0.65);
    sw.radius = (68 + boost * 36) * s;
    sw.speed = 1.2 + boost * 1.9 + ex.pulse * 0.8;
    sw.flat = F && F.st === 'cine' ? 0.54 : 0.4;
    sw.step(cx, cy, ex.t / 60, live);

    // Verifica sanidade do manto e estolas
    for (const cl of view.cloths || []) {
      if (cl.ready && !drmClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
  };

  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5.2, d = (e && e.dir) || 1;
    const c = ex.S ? ex.S.neck : [0, -140];
    ex.shards.kick(c[0], c[1], m * 0.72);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.75, -m * 0.32);
    ex.jolt = Math.min(1.4, ex.jolt + 0.35 + dmg / 95);
  };

  ex.recoil = () => { ex.pulse = 1; };

  ex.land = (v) => {
    const c = ex.S ? ex.S.hip : [0, -90];
    ex.shards.kick(c[0], c[1], v * 0.16);
  };

  return ex;
}
