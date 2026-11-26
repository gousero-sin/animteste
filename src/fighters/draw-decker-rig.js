// Leva das Mergies — Detetive Decker: aparelho físico e equipamentos táticos nas mãos (só apresentação).
// Cabelo preso baixo com PhysRope e equipamentos nas mãos, seguros para o Puppet da seleção.
'use strict';

const DCK_HAIR_N = 8, DCK_HAIR_LEN = 43;
const DCK_INK = '#0d1018';
const DCK_JACKET = '#37404b', DCK_JACKET_SH = '#222933', DCK_JACKET_HI = '#667380';
const DCK_BLOUSE = '#bdc4c6', DCK_BLOUSE_SH = '#8f999f';
const DCK_PANTS = '#25394e', DCK_PANTS_SH = '#152739', DCK_PANTS_HI = '#4b6278';
const DCK_BOOT_COL = '#242126', DCK_BOOT_HI = '#4b4447';
const DCK_LEATHER = '#3a312b', DCK_LEATHER_SH = '#191719', DCK_LEATHER_HI = '#655245';
const DCK_GOLD = '#e8b638', DCK_GOLD_HI = '#fff0a8', DCK_GOLD_SH = '#9c7118';
const DCK_STEEL = '#6e7788', DCK_STEEL_HI = '#c8d2e2', DCK_STEEL_DARK = '#262b36';
const DCK_BLUE = '#2b8cff', DCK_BLUE_HI = '#a6dcff', DCK_RED = '#e63946', DCK_RED_HI = '#ff8a93';
const DCK_HAIR = '#ceb58a', DCK_HAIR_SH = '#9a7656', DCK_HAIR_HI = '#efddbc';
const DCK_BLUE_RGB = '43,140,255', DCK_GOLD_RGB = '232,182,56', DCK_RED_RGB = '230,57,70';

function dckFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.38, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

function dckNape(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1;
  ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  return {
    p: [S.head[0] - ux * hr * 0.52 - nx * hr * 0.78, S.head[1] - uy * hr * 0.52 - ny * hr * 0.78],
    ux, uy, nx, ny,
  };
}

function dckClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}

function dckAttach(view) {
  const ex = {
    F: null, S: null, t: 0,
    muzzleT: 0,
    jolt: 0, vx: 0, vy: 0, clothResets: 0,
    pony: new PhysRope(DCK_HAIR_N, DCK_HAIR_LEN, { grav: 1350, damp: 0.91, floor: 0 }),
  };

  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s;
    if (live) {
      ex.t++;
      ex.jolt *= 0.88;
      if (ex.muzzleT > 0) ex.muzzleT--;
    }
    ex.vx += (((F && F.vx) || 0) - ex.vx) * 0.25;
    ex.vy += (((F && F.vy) || 0) - ex.vy) * 0.25;

    dckStepPonytail(ex, S, s, live);

    for (const cl of view.cloths || []) {
      if (cl.ready && !dckClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    }
    void T;
  };

  ex.hit = (e, dmg) => {
    const m = 230 + Math.min(dmg, 140) * 5.2, d = (e && e.dir) || 1;
    const np = ex.S ? dckNape(ex.S).p : [0, -150];
    ex.pony.kick(np[0], np[1], d * m * 0.95, -m * 0.55, 190);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.72, -m * 0.28);
    ex.jolt = Math.min(1.4, ex.jolt + 0.35 + dmg / 100);
  };

  ex.recoil = () => { ex.muzzleT = 6; };

  ex.land = (v) => {
    const np = ex.S ? dckNape(ex.S).p : [0, -150];
    ex.pony.kick(np[0], np[1], 0, v * 0.34, 175);
  };

  return ex;
}

function dckStepPonytail(ex, S, s, live) {
  const N = dckNape(S);
  ex.pony.step(N.p, null, live);
  if (!live) return;
  const P = ex.pony.pts, seg = DCK_HAIR_LEN * s / (DCK_HAIR_N - 1);
  const sp = Math.hypot(ex.vx, ex.vy);
  // A mecha presa sai baixa e acompanha a nuca antes de cair no ombro.
  let dx = -N.nx * 0.58 - N.ux * 0.4, dy = -N.ny * 0.58 - N.uy * 0.4 + 0.3;
  if (sp > 55) {
    dx -= ex.vx / sp * Math.min(1, sp / 700) * 0.8;
    dy -= ex.vy / sp * Math.min(1, sp / 700) * 0.45;
  }
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl; dy /= dl;
  for (let i = 1; i < DCK_HAIR_N; i++) {
    const k = i / (DCK_HAIR_N - 1), stiff = 0.36 * Math.pow(1 - k, 1.55);
    const wave = Math.sin(ex.t * 0.085 + i * 0.65) * 1.4 * k * s;
    const tx = N.p[0] + dx * seg * i + wave, ty = N.p[1] + dy * seg * i + 18 * s * k * k;
    P[i][0] += (tx - P[i][0]) * stiff;
    P[i][1] += (Math.min(-3, ty) - P[i][1]) * stiff;
  }
}

// ---------- Desenho das mãos e equipamentos táticos (aux / nk) ----------
function dckHandFill(ctx, pts, fill, edge = DCK_INK, w = 1.6) {
  poly(ctx, pts);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function dckDrawPistol(ctx, flash) {
  // Pistola de serviço LAPD 9mm: empunhadura ergonômica, ferrolho em aço escovado e mira
  dckHandFill(ctx, [[0, 1], [11, 1], [8, 15], [-2, 14]], DCK_STEEL_DARK, DCK_INK, 1.5);
  dckHandFill(ctx, [[-1, -7.5], [27, -7.5], [27, 0.5], [-1, 0.5]], DCK_STEEL_DARK, DCK_INK, 1.6);
  dckHandFill(ctx, [[1, -6.5], [25, -6.5], [25, -3.5], [1, -3.5]], DCK_STEEL, null);
  // Alça de mira e gatilho
  ctx.strokeStyle = DCK_STEEL_HI; ctx.lineWidth = 1.3;
  poly(ctx, [[2, -5], [23, -5]]); ctx.stroke();
  ctx.fillStyle = DCK_GOLD_HI;
  ctx.fillRect(24, -8.5, 2.2, 1.8);
  // Clarão de disparo quando ativo
  if (flash > 0.1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,220,120,${0.9 * flash})`;
    poly(ctx, [[28, -4], [46, -12], [40, -4], [52, -4], [40, 2], [46, 8], [28, -2]]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function dckDrawBaton(ctx, glow) {
  // Bastão tático retrátil: cabo recartilhado escuro + segmentos telescópicos em aço cromado
  dckHandFill(ctx, [[-12, -3.5], [14, -3.5], [14, 3.5], [-12, 3.5]], '#1d2029', DCK_INK, 1.5);
  dckHandFill(ctx, [[14, -2.9], [46, -2.6], [46, 2.6], [14, 2.9]], DCK_STEEL, DCK_INK, 1.5);
  dckHandFill(ctx, [[46, -2.2], [72, -1.9], [75, 0], [72, 1.9], [46, 2.2]], DCK_STEEL_HI, DCK_INK, 1.5);
  // Anéis das travas retráteis e ponta reforçada
  ctx.strokeStyle = DCK_INK; ctx.lineWidth = 1.4;
  poly(ctx, [[14, -3.2], [14, 3.2]]); ctx.stroke();
  poly(ctx, [[46, -2.6], [46, 2.6]]); ctx.stroke();
  if (glow > 0.12) {
    ctx.strokeStyle = `rgba(110,190,255,${glow * 0.85})`;
    ctx.lineWidth = 2.6;
    poly(ctx, [[16, 0], [73, 0]]); ctx.stroke();
  }
}

function dckDrawBadge(ctx) {
  // Carteira de couro com distintivo LAPD.
  dckHandFill(ctx, [[4, -12], [22, -12], [22, 12], [4, 12]], DCK_LEATHER_SH, DCK_INK, 1.6);
  // Escudo dourado oval de detetive
  ctx.fillStyle = DCK_GOLD; ctx.strokeStyle = DCK_INK; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(13, 0, 5.8, 7.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = DCK_GOLD_HI;
  ctx.beginPath(); ctx.ellipse(12, -2, 2.4, 3.2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = DCK_BLUE;
  circle(ctx, 13, 0.5, 2.0); ctx.fill();
}

function dckDrawFlashlight(ctx, glow) {
  dckHandFill(ctx, [[-8, -4], [16, -4], [20, -6], [27, -6], [27, 6], [20, 6], [16, 4], [-8, 4]], DCK_STEEL_DARK);
  ctx.fillStyle = glow > 0.3 ? '#f9f3df' : DCK_STEEL_HI;
  ctx.fillRect(24, -4.3, 2, 8.6);
  ctx.strokeStyle = DCK_STEEL;
  ctx.lineWidth = 1.2;
  poly(ctx, [[-6, -2], [15, -2], [20, -4]]); ctx.stroke();
}

function dckDrawCuffs(ctx) {
  // Algemas de aço polido com corrente curta balançando
  ctx.strokeStyle = DCK_INK; ctx.lineWidth = 4.6;
  circle(ctx, 16, -6, 7.2); ctx.stroke();
  circle(ctx, 30, 5, 7.2); ctx.stroke();
  poly(ctx, [[21, -2], [25, 2]]); ctx.stroke();
  ctx.strokeStyle = DCK_STEEL_HI; ctx.lineWidth = 2.4;
  circle(ctx, 16, -6, 7.2); ctx.stroke();
  circle(ctx, 30, 5, 7.2); ctx.stroke();
  ctx.strokeStyle = DCK_STEEL; ctx.lineWidth = 1.8;
  poly(ctx, [[21, -2], [25, 2]]); ctx.stroke();
}

function dckDrawGearHand(ctx, el, hand, gear, s, f, look, glow, flash) {
  const sk = look.skin, a = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  const flipY = Math.cos(a) * f >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.rotate(a);
  ctx.scale(s, s * flipY);
  if (gear === 2) dckDrawBaton(ctx, glow);
  else if (gear === 3) dckDrawBadge(ctx);
  else if (gear === 4) dckDrawCuffs(ctx);
  else if (gear === 1) dckDrawPistol(ctx, flash);
  else if (gear === 5) dckDrawFlashlight(ctx, glow);
  // Mão firme fechada (ou palma tática) sobre a empunhadura
  ctx.fillStyle = sk.base; ctx.strokeStyle = DCK_INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(-3.5, -6, 13.5, 12, 4.5); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 1.1;
  poly(ctx, [[5, -3], [9, -3]]); ctx.stroke();
  poly(ctx, [[5, 1], [9, 1]]); ctx.stroke();
  ctx.restore();
}
