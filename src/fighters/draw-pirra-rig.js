// The Ember Crucible — Pirra, a Ferreira da Têmpera: aparelho físico (só apresentação).
//  - TRANÇA DE BRASA: PhysRope de 9 nós presa na nuca, pesada, terminando em ponteira de cobre incandescente.
//  - FAGULHAS DA FORJA: OrbitSwarm de 7 fagulhas vivas que sobem ao redor do lingote conforme o Calor cresce (ou brilham
//    em ciano cristalino quando em Aço Temperado).
//  - AVENTAL E TIRA DE FERRAMENTAS: dois strips de couro grosso em look.cloth com verificação contínua de sanidade.
'use strict';

const PIR_BRAID_N = 9, PIR_BRAID_LEN = 68, PIR_SPARK_N = 7;
const PIR_INK = '#121014', PIR_IRON = '#242126', PIR_IRON_HI = '#564f5e', PIR_IRON_MID = '#38333d';
const PIR_LEATHER = '#5c331e', PIR_LEATHER_SH = '#381c0e', PIR_LEATHER_HI = '#874f31';
const PIR_BRASS = '#c9963b', PIR_BRASS_HI = '#f4cf7a', PIR_BRASS_SH = '#7d591d';
const PIR_RUBY = '#d93829', PIR_EMBER = '#ff7b24', PIR_WHITE = '#fff3c4';
const PIR_CYAN = '#6be2f5', PIR_CYAN_HI = '#e8fcff', PIR_CYAN_DEEP = '#1b5f78';
const PIR_SLAG = '#3a3538', PIR_SLAG_CRACK = '#1a1518';
const PIR_WRAP = '#e2d8c7', PIR_WRAP_SH = '#aa9d89';
const PIR_EMBER_RGB = '255,123,36', PIR_RUBY_RGB = '217,56,41', PIR_WHITE_RGB = '255,243,196', PIR_CYAN_RGB = '107,226,245';

function pirFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.38, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function pirNape(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return {
    p: [S.head[0] + ux * hr * 0.15 - nx * hr * 0.88, S.head[1] + uy * hr * 0.15 - ny * hr * 0.88],
    ux, uy, nx, ny,
  };
}

function pirBladeCenter(S) {
  if (S.butt && S.tip) return [lerp(S.butt[0], S.tip[0], 0.68), lerp(S.butt[1], S.tip[1], 0.68)];
  return [lerp(S.hip[0], S.neck[0], 0.6), lerp(S.hip[1], S.neck[1], 0.6)];
}

function pirClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

function pirAttach(view) {
  const ex = {
    F: null, S: null, t: 0,
    heatW: 0, tempW: 0, slagW: 0, gogglesW: 0, glowW: 0, jawW: 0, chargeW: 0, snTap: 0,
    pulse: 0, jolt: 0, vx: 0, vy: 0, clothResets: 0,
    braid: new PhysRope(PIR_BRAID_N, PIR_BRAID_LEN, { grav: 1650, damp: 0.9, floor: 0 }),
    sparks: new OrbitSwarm(PIR_SPARK_N, { radius: 46, flat: 0.45, speed: 2.0, hz: 2.8, zeta: 0.55 }),
  };
  ex.sparks.items.forEach((q, i) => { q.phase = i / PIR_SPARK_N; q.sz = 0.8 + (i % 3) * 0.22; });

  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s;
    const puppet = !F || F.pirHeat === undefined;
    const th = puppet ? 0.32 : clamp((F.pirHeat || 0) / 100, 0, 1);
    const tt = !puppet && F.pirTemp > 0 ? 1 : 0;
    const ts = !puppet && F.pirSlag > 0 ? 1 : 0;
    const charging = !puppet && F.st === 'attack' && F.chargeT > 0 && !F.chargeDone;
    const chMax = charging && typeof CHARS !== 'undefined' && CHARS.pirra && CHARS.pirra.moves[F.mv] && CHARS.pirra.moves[F.mv].charge
      ? CHARS.pirra.moves[F.mv].charge.max : 40;
    const tc = charging ? clamp(F.chargeT / chMax, 0, 1) : 0;
    if (live) {
      ex.t++;
      ex.pulse *= 0.88;
      ex.jolt *= 0.88;
      ex.heatW += (th - ex.heatW) * 0.16;
      ex.tempW += (tt - ex.tempW) * 0.16;
      ex.slagW += (ts - ex.slagW) * 0.16;
      ex.gogglesW += (tt - ex.gogglesW) * 0.2;
      ex.chargeW += (tc - ex.chargeW) * (charging ? 0.28 : 0.22);
      // Em SN carregado, bate o martelo duas vezes (quadros 10 e 24 da carga) aquecendo o lingote
      if (charging && F.mv === 'SN') {
        const d1 = Math.max(0, 1 - Math.abs(F.chargeT - 10) / 4.5);
        const d2 = Math.max(0, 1 - Math.abs(F.chargeT - 24) / 4.5);
        ex.snTap = Math.max(d1, d2);
      } else ex.snTap *= 0.7;
    } else if (ex.t === 0) {
      ex.heatW = th; ex.tempW = tt; ex.slagW = ts; ex.gogglesW = tt; ex.chargeW = tc;
    }
    if (ex.snTap > 0.02 && S.hB && S.hF) {
      S.hB[0] = lerp(S.hB[0], S.hF[0] - S.face * 4 * s, ex.snTap * 0.85);
      S.hB[1] = lerp(S.hB[1], S.hF[1] - 6 * s, ex.snTap * 0.85);
    }
    ex.glowW += (clamp(S.P[PX.glow], 0, 1) - ex.glowW) * 0.24;
    ex.jawW += (clamp(S.P[PX.aux], 0, 1) - ex.jawW) * 0.3;
    ex.vx += (((F && F.vx) || 0) - ex.vx) * 0.25;
    ex.vy += (((F && F.vy) || 0) - ex.vy) * 0.25;

    pirStepBraid(ex, S, s, live);
    pirStepSparks(ex, F, S, s, live);

    for (const cl of view.cloths || []) {
      if (cl.ready && !pirClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
    void T;
  };

  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5.5, d = (e && e.dir) || 1;
    const np = ex.S ? pirNape(ex.S).p : [0, -150];
    const bc = ex.S ? pirBladeCenter(ex.S) : [0, -100];
    ex.braid.kick(np[0], np[1], d * m * 0.85, -m * 0.5, 190);
    ex.sparks.kick(bc[0], bc[1], m * 0.65);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.7, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.38 + dmg / 95);
  };

  ex.recoil = () => { ex.pulse = 1; };

  ex.land = (v) => {
    const np = ex.S ? pirNape(ex.S).p : [0, -150];
    const bc = ex.S ? pirBladeCenter(ex.S) : [0, -100];
    ex.braid.kick(np[0], np[1], 0, v * 0.32, 180);
    ex.sparks.kick(bc[0], bc[1], v * 0.14);
  };

  return ex;
}

function pirStepBraid(ex, S, s, live) {
  const N = pirNape(S);
  ex.braid.step(N.p, null, live);
  if (!live) return;
  const P = ex.braid.pts, seg = PIR_BRAID_LEN * s / (PIR_BRAID_N - 1);
  const sp = Math.hypot(ex.vx, ex.vy);
  // A trança sai da nuca para trás e cai pesada com as costas
  let dx = -N.nx * 0.82 - N.ux * 0.35, dy = -N.ny * 0.82 - N.uy * 0.35 + 0.45;
  if (sp > 60) {
    dx -= ex.vx / sp * Math.min(1, sp / 750) * 0.75;
    dy -= ex.vy / sp * Math.min(1, sp / 750) * 0.45;
  }
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl; dy /= dl;
  for (let i = 1; i < PIR_BRAID_N; i++) {
    const k = i / (PIR_BRAID_N - 1), stiff = 0.38 * Math.pow(1 - k, 1.7);
    const tx = N.p[0] + dx * seg * i, ty = N.p[1] + dy * seg * i + 36 * s * k * k;
    P[i][0] += (tx - P[i][0]) * stiff;
    P[i][1] += (Math.min(-3, ty) - P[i][1]) * stiff;
  }
}

function pirStepSparks(ex, F, S, s, live) {
  const sw = ex.sparks, bc = pirBladeCenter(S);
  const active = Math.max(ex.heatW, ex.tempW, ex.glowW * 0.6);
  sw.radius = (30 + active * 28) * s;
  sw.speed = 1.6 + active * 2.4 + ex.tempW * 0.8;
  sw.flat = F && F.st === 'cine' ? 0.55 : 0.44;
  sw.step(bc[0], bc[1] - 8 * s, ex.t / 60, live);
}
