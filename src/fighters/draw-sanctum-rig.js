// Leva das Mergies — Sanctum: aparelho físico (só apresentação).
//  - MANTO VIVO DA LEVITAÇÃO: verificação contínua de sanidade no pano físico (look.cloth) + animação própria viva
//    que se abre ao planar/levitar, estala à frente no Manto Protetor (SB) e escurece com veios carmesins no Darkhold.
//  - GRIMÓRIO DARKHOLD FLUTUANTE: mola física suave que faz o livro proibido pairar aberto ao lado do ombro de trás
//    sempre que o modo Darkhold estiver ativo (ou no instante da invocação X).
//  - RUNAS ARCANAS EM ÓRBITA: OrbitSwarm de 6 selos geométricos que giram em torno de Sanctum e mudam de dourado-âmbar
//    para carmesim-violeta proibido durante o Darkhold, acelerando quando a barra atinge a marca de 65%.
'use strict';

const SNC_RUNE_N = 6;
const SNC_PAL_GOLD = {
  main: '#ffbc38', hi: '#fff3ba', lo: '#c46a10', ink: '#3a1a04',
  rgb: '255,184,52', rgb2: '255,232,140',
  cloak: '#b81c28', cloakHi: '#e3343c', cloakLo: '#610b13', cloakIn: '#42070e',
  trim: '#f5b832', trimHi: '#fff0ad',
  eye: '#3cf2a6', eyeCore: '#e8fff5',
  tunic: '#172a57', tunicHi: '#2a4a8f', tunicLo: '#0c1733',
};
const SNC_PAL_DARK = {
  main: '#e61c46', hi: '#ffb3c4', lo: '#6d0826', ink: '#1a040c',
  rgb: '230,28,70', rgb2: '168,52,255',
  cloak: '#780b1d', cloakHi: '#c4163b', cloakLo: '#29030b', cloakIn: '#180208',
  trim: '#e62e5c', trimHi: '#ffa6c9',
  eye: '#ff2846', eyeCore: '#ffd6de',
  tunic: '#141530', tunicHi: '#2d1c4d', tunicLo: '#080717',
};
const SNC_PAL_STEPS = 20;
const sncPalCache = [];

function sncPal(k) {
  const i = Math.round(clamp(k, 0, 1) * SNC_PAL_STEPS);
  if (sncPalCache[i]) return sncPalCache[i];
  const u = i / SNC_PAL_STEPS;
  if (u === 0) return (sncPalCache[i] = SNC_PAL_GOLD);
  if (u === 1) return (sncPalCache[i] = SNC_PAL_DARK);
  const out = {};
  for (const key in SNC_PAL_GOLD) {
    if (key === 'rgb' || key === 'rgb2') {
      const a = SNC_PAL_GOLD[key].split(',').map(Number), b = SNC_PAL_DARK[key].split(',').map(Number);
      out[key] = a.map((v, j) => Math.round(lerp(v, b[j], u))).join(',');
    } else {
      out[key] = mixHex(SNC_PAL_GOLD[key], SNC_PAL_DARK[key], u);
    }
  }
  sncPalCache[i] = out;
  return out;
}

function sncClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 220;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

function sncAttach(view) {
  const ex = {
    view, F: null, S: null, t: 0, fresh: true,
    sx: 0, sy: 0, sReady: false, sigilOn: false, sAlpha: 0, aux: 0,
    darkK: 0, readyK: 0, glowW: 0, pulse: 0, jolt: 0, cloakSnap: 0, cloakFlare: 0,
    bookX: 0, bookY: 0, bookVx: 0, bookVy: 0, bookReady: false, bookOpen: 0,
    clothResets: 0,
    runes: new OrbitSwarm(SNC_RUNE_N, { radius: 74, flat: 0.34, speed: 1.45, hz: 2.6, zeta: 0.52 }),
  };
  ex.runes.items.forEach((q, i) => { q.phase = i / SNC_RUNE_N; q.sz = 0.85 + (i % 3) * 0.16; });

  ex.step = (F, T, S, live, shakeX) => {
    ex.F = F; ex.S = S;
    const f = Math.sign(S.face) || 1, s = S.R.s;
    const puppet = !F || F.sncDarkT === undefined;

    if (ex.fresh) {
      for (const cl of view.cloths || []) cl.cfg = Object.assign({}, cl.cfg);
      ex.fresh = false;
    }

    const darkOn = !puppet && (F.sncDarkT > 0 || (F.st === 'attack' && (F.mv === 'X' || F.mv === 'XF') && F.mf >= 16));
    const markReady = !puppet && F.sncDarkT > 0 && F.meter >= (typeof SNC_REAL_MARK !== 'undefined' ? SNC_REAL_MARK : 65);
    const cloakMv = !puppet && F.st === 'attack' && (F.mv === 'SB' || F.mv === 'SU');

    if (live) {
      ex.t++;
      ex.darkK = approach(ex.darkK, darkOn ? 1 : 0, 0.09);
      ex.readyK = approach(ex.readyK, markReady ? 1 : 0, 0.12);
      ex.bookOpen = approach(ex.bookOpen, darkOn ? 1 : 0, 0.08);
      ex.pulse *= 0.88;
      ex.jolt *= 0.88;
      ex.cloakSnap = Math.max(0, ex.cloakSnap - 0.065);
      ex.cloakFlare = Math.max(0, ex.cloakFlare - 0.045);
      if (cloakMv) ex.cloakFlare = Math.max(ex.cloakFlare, 0.85);
    } else if (ex.t === 0) {
      ex.darkK = darkOn ? 1 : 0;
      ex.readyK = markReady ? 1 : 0;
      ex.bookOpen = darkOn ? 1 : 0;
    }

    const pal = sncPal(ex.darkK);
    const cloths = view.cloths || [];
    if (cloths[0]) {
      cloths[0].cfg.color = pal.cloakIn;
      cloths[0].cfg.edge = pal.trim;
      cloths[0].cfg.sheen = ex.darkK > 0.5 ? 'rgba(230,28,70,0.28)' : 'rgba(255,190,110,0.26)';
    }
    if (cloths[1]) {
      cloths[1].cfg.color = pal.tunic;
      cloths[1].cfg.edge = pal.trim;
    }

    // Sanidade do pano físico + animação viva do Manto da Levitação
    for (const cl of cloths) {
      if (cl.ready && !sncClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
    if (live) sncStirCloak(ex, F, T, S, f, s);

    // Posição suavizada da mandala/sigilo na mão da frente
    const on = !!T.sigil && T.P[PX.pl] > 0.5 && (!F || F.st !== 'cine');
    if (T.sigil) {
      const dec = F && F.st === 'attack' ? 0.82 : 0.36;
      if (!ex.sReady || !ex.sigilOn) { ex.sx = T.sigil[0]; ex.sy = T.sigil[1]; ex.sReady = true; }
      else { ex.sx = lerp(ex.sx, T.sigil[0], dec); ex.sy = lerp(ex.sy, T.sigil[1], dec); }
      ex.aux = clamp(Math.round(T.P[PX.aux] || 0), 0, 4);
      S.sigil = [ex.sx + (shakeX || 0), ex.sy];
    }
    ex.sigilOn = !!T.sigil;
    ex.sAlpha = approach(ex.sAlpha, on ? 1 : 0, 0.24);
    ex.glowW = approach(ex.glowW, clamp(T.P[PX.glow], 0, 1), 0.14);

    // Mola suave do Grimório Darkhold flutuante atrás do ombro
    sncStepBook(ex, S, f, s, live);

    // Órbita de runas arcanas
    const sw = ex.runes;
    sw.radius = (62 + ex.darkK * 14 + ex.readyK * 10 + ex.glowW * 12) * s;
    sw.speed = 1.35 + ex.darkK * 1.15 + ex.readyK * 1.2;
    sw.step(S.hip[0], lerp(S.hip[1], S.neck[1], 0.55), ex.t / 60, live);
  };

  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg || 30, 140) * 5.2, d = (e && e.dir) || 1;
    ex.runes.kick((e && e.px) || 0, (e && e.py) || -100, m * 0.7);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.35);
    ex.cloakSnap = Math.max(ex.cloakSnap, clamp((dmg || 30) / 55, 0.25, 1));
    ex.jolt = Math.min(1.4, ex.jolt + 0.35 + (dmg || 30) / 95);
  };

  ex.recoil = (e) => {
    ex.pulse = 1;
    if (e) ex.runes.kick(e.px || 0, e.py || -100, 120 + (e.dmg || 0) * 3);
  };

  ex.land = (v) => {
    ex.cloakFlare = Math.max(ex.cloakFlare, clamp((v || 400) / 1100, 0.2, 0.85));
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, 0, -(v || 400) * 0.25);
  };

  return ex;
}

function sncStirCloak(ex, F, T, S, f, s) {
  const C = (ex.view.cloths || [])[0];
  if (!C || !C.ready) return;
  const t = ex.t / 60, n = C.cols * C.rows, dk = ex.darkK;
  const gliding = !!(F && F.st === 'glide');
  const airborne = !!(F && F.y < -6);
  const big = F && (F.st === 'attack' || F.st === 'cine') ? clamp(T.P[PX.glow], 0, 1) : 0;
  const vx = (F && F.vx) || 0, vy = (F && F.vy) || 0;
  const spd = Math.hypot(vx, vy), keep = 0.022 * (1 - clamp(spd / 520, 0, 0.84));
  const bx = S.neck[0], by = S.neck[1];
  const fan = clamp(Math.abs(vx) / 400, 0, 1);

  for (let i = C.cols; i < n; i++) {
    const r = Math.floor(i / C.cols), c = i - r * C.cols, k = r / (C.rows - 1), cu = c / (C.cols - 1) - 0.5;
    // Forma viva de manto flutuante: ergue-se nas pontas como se tivesse vontade própria
    const wing = gliding ? 1.55 : airborne ? 1.2 : 1;
    const rx = bx - f * (16 + k * 66 * wing) + cu * (56 + k * 136 * wing) * s;
    const ry = Math.min(-3, by + k * C.len * (gliding ? 0.62 : 0.92) - Math.abs(cu) * k * (gliding ? 32 : 18) * s);
    C.x[i] += (rx - C.x[i]) * keep;
    C.y[i] += (ry - C.y[i]) * keep;

    let dx = Math.sin(t * 1.9 + r * 0.55 + c * 0.8) * 0.34 * k;
    let dy = -0.18 * k + cu * fan * 1.45 * k + Math.sin(t * 5.2 + r * 0.7 + c * 0.6) * fan * 0.32 * k;
    if (gliding) { dx -= f * 0.85 * k; dy -= 0.95 * k; }
    if (big > 0.1) { dx -= f * big * 0.55 * k; dy -= big * 0.36 * k; }
    if (dk > 0.05) {
      dx -= f * dk * (0.42 + Math.sin(t * 3.1 + c * 1.1) * 0.38) * k;
      dy -= dk * (0.42 + Math.cos(t * 3.6 + r * 0.9) * 0.32) * k;
    }
    if (ex.cloakFlare > 0) {
      dx += cu * ex.cloakFlare * 2.5 * k - f * ex.cloakFlare * 1.1 * k;
      dy -= ex.cloakFlare * 1.8 * k;
    }
    if (ex.cloakSnap > 0) {
      const wave = Math.sin(k * 7 - (1 - ex.cloakSnap) * 14);
      dx += f * ex.cloakSnap * (1.8 + wave * 1.6) * k;
      dy -= ex.cloakSnap * 1.2 * k * k;
    }
    C.x[i] += dx * s;
    C.y[i] += dy * s;
  }
}

function sncStepBook(ex, S, f, s, live) {
  const tx = S.neck[0] - f * 52 * s + Math.sin(ex.t * 0.065) * 6 * s;
  const ty = S.neck[1] - 28 * s + Math.cos(ex.t * 0.09) * 7 * s;
  if (!ex.bookReady || Math.hypot(ex.bookX - tx, ex.bookY - ty) > 260) {
    ex.bookX = tx; ex.bookY = ty; ex.bookVx = 0; ex.bookVy = 0; ex.bookReady = true;
    return;
  }
  if (!live) return;
  const k = 0.16, damp = 0.76;
  ex.bookVx = (ex.bookVx + (tx - ex.bookX) * k) * damp;
  ex.bookVy = (ex.bookVy + (ty - ex.bookY) * k) * damp;
  ex.bookX += ex.bookVx;
  ex.bookY += ex.bookVy;
}
