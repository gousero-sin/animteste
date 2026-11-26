// Efeitos da Raposa de Nove Caudas. O fogo-de-raposa é azul-esverdeado pálido e branco, sempre opaco e com contorno de
// tinta (nada de clarão aditivo, que some em palco claro): chamas em gota, riscos de garra que ficam parados no ar, o eco
// (ela mesma, desenhada com as peças do corpo em paleta de fogo), a labareda que estoura a ilusão, a troca de lugar, os
// fogos-fátuos que orbitam e caçam, o selo do encanto e a tontura. Combos em huli-combo.js; supremo em huli-fox.js.
'use strict';

const HUL_INK_RGB = [6, 40, 38], HUL_PAPER_RGB = [214, 252, 244];
const HUL_COLORS = [0x7fe3d2, 0xc9fbf1, 0x1f8f86, 0xffffff];
const HUL_FUR_COLORS = [0xcf8a3e, 0xefbd73, 0xfbf4e6, 0x9b5a25];

Kairos.defineKind('hulFurTuft', T => {
  const s = new T.Shape();
  s.moveTo(0, -1.2); s.quadraticCurveTo(0.7, -0.2, 0.4, 0.9); s.lineTo(0, 0.5); s.lineTo(-0.4, 0.9); s.quadraticCurveTo(-0.7, -0.2, 0, -1.2); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
});
Kairos.defineKind('hulPetal', T => {
  const s = new T.Shape();
  s.moveTo(0, -1); s.quadraticCurveTo(0.9, -0.3, 0, 1); s.quadraticCurveTo(-0.9, -0.3, 0, -1); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { hulCharm: 'hulCharmCast', hulFallFire: 'hulWisp', hulLandFire: 'hulPop' });
Object.assign(MVFX_SFX, {
  hulClawTrail: ['whoosh', 0.6], hulClawTrailB: ['whoosh', 0.6], hulSignGlow: ['hulIgnite', 0.5], hulSignFx: ['hulSeal', 0.6], hulRakeGlow: ['hulIgnite', 0.6], hulRakeFx: ['whoosh', 0.9],
  hulGatherFire: ['hulIgnite', 0.7], hulLungeFx: ['hulDash', 0.9], hulTailSweepUp: ['hulFan', 0.9], hulFootArc: ['whoosh', 0.5], hulSweepFx: ['hulFan', 0.6],
  hulIllFx: ['hulIllusion', 1], hulWispFx: ['hulWisp', 1], hulCharmDrawFx: ['hulChime', 0.8], hulFanFx: ['hulFan', 1], hulSwapSpin: ['hulFan', 0.6],
  hulHardLand: ['hulFoxBlast', 0.7], hulDiveFx: ['hulDash', 0.8], hulFireLand: ['hulPop', 0.9], hulXIgniteAll: ['hulChime', 1], hulXPalmFx: ['hulPop', 0.9],
  hulStepFx: ['hulDash', 0.5], hulClawRise: ['whoosh', 0.6], hulRootFire: ['hulRoot', 0.8], hulTailLash: ['hulFan', 1], hulMoonArc: ['whoosh', 0.5],
});
Object.assign(ELEMENT_SFX, { hulHuge: 'hulFoxBlast', hulFoxHuge: 'hulFoxBlast' });

// ---------- peças de desenho ----------
function hulInkFill(ctx, pts, fill, w = 3) {
  poly(ctx, pts); ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = HUL_FIRE_INK; ctx.lineWidth = w; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill();
}
// risco de garra de fogo: lâmina curva que afina nas duas pontas, contorno de tinta e miolo branco
function hulSlashMark(ctx, a, b, bend, w, k = 1) {
  const m = [(a[0] + b[0]) / 2 + bend[0], (a[1] + b[1]) / 2 + bend[1]];
  const pts = catmullPts([a, [lerp(a[0], m[0], 0.5), lerp(a[1], m[1], 0.5)], m, [lerp(m[0], b[0], 0.5), lerp(m[1], b[1], 0.5)], b], 3);
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)];
    let dx = q[0] - p[0], dy = q[1] - p[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const ww = w * Math.sin(Math.PI * i / (n - 1)) * k / 2;
    L.push([pts[i][0] - dy * ww, pts[i][1] + dx * ww]); R.push([pts[i][0] + dy * ww, pts[i][1] - dx * ww]);
  }
  hulInkFill(ctx, L.concat(R.reverse()), HUL_FIRE, 2.4);
  ctx.strokeStyle = HUL_FIRE_CORE; ctx.lineWidth = Math.max(1, w * 0.16 * k); ctx.lineCap = 'round';
  poly(ctx, pts.slice(Math.round(n * 0.2), Math.round(n * 0.8))); ctx.stroke();
}
// três riscos de garra paralelos
function hulClawMarks(ctx, x, y, ang, len, gap, w, k) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = -1; i <= 1; i++) {
    const ox = -sa * gap * i, oy = ca * gap * i, L = len * (1 - Math.abs(i) * 0.12);
    hulSlashMark(ctx, [x + ox - ca * L / 2, y + oy - sa * L / 2], [x + ox + ca * L / 2, y + oy + sa * L / 2], [-sa * L * 0.16, ca * L * 0.16], w, k);
  }
}
// estrela de impacto de fogo: pétalas de chama em tinta, corpo e miolo
function hulFireStar(ctx, x, y, R, n, rot, rr) {
  const shape = (rad, inn) => {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.7 + rr() * 0.55);
      q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    return catmullPts(q.concat([q[0]]), 2);
  };
  const a = shape(R, 0.4), b = shape(R * 0.74, 0.5), c = shape(R * 0.38, 0.66);
  poly(ctx, a); ctx.closePath(); ctx.fillStyle = HUL_FIRE_INK; ctx.fill();
  poly(ctx, b); ctx.closePath(); ctx.fillStyle = HUL_FIRE; ctx.fill();
  poly(ctx, c); ctx.closePath(); ctx.fillStyle = HUL_FIRE_CORE; ctx.fill();
}
function hulEmbers(x, y, n, dir = -90, speed = 260, spread = 120, size = 4) {
  Particles.burst(PT.SPARK, x, y, n, { dir, spread, speed, size, life: 0.55, drag: 1.6, grav: -200, rgb: HUL_FIRE_RGB });
  Particles.burst(PT.SPARK, x, y, Math.ceil(n / 2), { dir, spread, speed: speed * 0.7, size: size * 0.6, life: 0.4, drag: 2, grav: -100, rgb: [255, 255, 255] });
}
function hulFurPuff(x, y, n, dir = -90) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir, spread: 160, speed: 300, size: 4, life: 0.9, drag: 1.2, grav: 500, spin: 8, rgb: [228, 170, 96] });
  if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('hulFurTuft', x, y, Math.max(1, Math.round(n / 3)), { dir, spread: 160, speed: 380, size: 6, life: 1.2, colors: HUL_FUR_COLORS, z: 20, vz: 80, floats: true });
}

FXD.hulStar = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.6 + 0.55 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1);
    hulFireStar(ctx, x, y, R, e.spikes || 8, rr() * TAU, rr);
  },
};
// riscos de garra que ficam parados no ar um instante e se apagam (os do Leque de Garras ficam até fechar)
FXD.hulMarks = {
  life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const grow = Ease.o(Math.min(1, age / 0.06)), fade = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
    ctx.globalAlpha = fade;
    hulClawMarks(ctx, x, y, e.ang, e.len * grow, e.gap || 14, e.w || 12, 1);
  },
};
// anel de fogo achatado no chão
FXD.hulRing = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 90) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, (e.y || 0) + 4); ctx.scale(1, e.flat || 0.16);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.6);
    ctx.strokeStyle = HUL_FIRE_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = HUL_FIRE_PALE; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// texto no mundo (FALTAM CAUDAS, TROCA, +1 CAUDA)
FXD.hulTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#1c0408'; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 34);
    ctx.fillStyle = e.color || '#c9fbf1';
    ctx.fillText(e.text, x, y - k * 34);
  },
};
// chama solta no mundo (lume que sobe e some)
FXD.hulFlameFx = {
  life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    const r = e.r * (k < 0.2 ? Ease.o(k / 0.2) : 1 - (k - 0.2) / 0.8 * 0.7);
    if (r < 0.8) return;
    hulFlame(ctx, x, y - k * (e.rise || 40), r, env.time, e.seed % 17);
  },
};
// rastro da troca: uma raposa de fogo esticada entre os dois pontos, que se desfaz em chamas
FXD.hulSwapTrail = {
  life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, y = -96, d = sgn(e.x1 - e.x0) || 1, L = Math.abs(e.x1 - e.x0);
    if (L < 4) return;
    ctx.globalAlpha = 1 - k;
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([lerp(e.x0, e.x1, u), y + Math.sin(u * Math.PI) * -46 + Math.sin(u * 9 + env.time * 20) * 4]); }
    ctx.fillStyle = HUL_FIRE_INK; taper(ctx, pts, 4, 22 * (1 - k * 0.5)); ctx.fill();
    ctx.fillStyle = HUL_FIRE; taper(ctx, pts, 2, 16 * (1 - k * 0.5)); ctx.fill();
    ctx.fillStyle = HUL_FIRE_CORE; taper(ctx, pts.slice(3), 1, 6); ctx.fill();
    for (let i = 1; i < 5; i++) { const u = i / 5; hulFlame(ctx, lerp(e.x0, e.x1, u), y + Math.sin(u * Math.PI) * -46 - 10, 6 * (1 - k), env.time, i * 3); }
    void d;
  },
};
// a tontura do encanto: três chamas pequenas girando sobre a cabeça de quem foi encantado
FXD.hulDazeHalo = {
  layer: 'front', life: 1,
  draw(ctx, e, age, env) {
    const M = env.M, D = M && M.fighters[e.target], V = typeof G !== 'undefined' && G.views ? G.views[e.target] : null;
    if (!D || !(D.hulDazeT > 0) || !V || !V.S) return;
    const h = V.S.head, t = env.time;
    ctx.save(); ctx.translate(h[0], h[1] - 34);
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i / 3 * TAU, x = Math.cos(a) * 30, y = Math.sin(a) * 9;
      if (Math.sin(a) < 0) ctx.globalAlpha = 0.75; else ctx.globalAlpha = 1;
      hulFlame(ctx, x, y, 5.4, t, i * 5);
    }
    ctx.restore();
  },
  step(e) { const M = typeof G !== 'undefined' ? G.M : null, D = M && M.fighters[e.target]; e.life = D && D.hulDazeT > 0 ? e.life + 1 / 60 : e.life; },
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  hulClaw: (x, y, dir, big, dmg) => {
    Effects.spawn('hulStar', { p: [x, y], size: 28 + big * 10, spikes: 7 });
    Effects.spawn('hulMarks', { p: [x, y], ang: dir > 0 ? 0.9 : Math.PI - 0.9, len: 70 + dmg * 0.4, gap: 13, w: 11, life: 0.22 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 16)), dir, 360, 90);
    hulEmbers(x, y, 4, dir > 0 ? -30 : 210, 260, 90);
  },
  hulClawBig: (x, y, dir, big, dmg) => {
    Effects.spawn('hulStar', { p: [x, y], size: 54 + big * 14, spikes: 10 });
    Effects.spawn('hulMarks', { p: [x, y], ang: dir > 0 ? 1.1 : Math.PI - 1.1, len: 140, gap: 18, w: 18, life: 0.32 });
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 12)), dir, 520, 120);
    hulEmbers(x, y, 10, dir > 0 ? -30 : 210, 420, 110, 5);
    Kairos.wave(x, y, { amp: 12, r: 240, life: 0.28 });
    Camera.shake(7 + big * 2, 0.24);
  },
  hulSealHit: (x, y, dir, big) => {
    Effects.spawn('hulStar', { p: [x, y], size: 40 + big * 12, spikes: 8 });
    Effects.spawn('hulSealFlash', { p: [x, y], r: 34, life: 0.3 });
    hulEmbers(x, y, 8, -90, 300, 160);
  },
  hulTailHit: (x, y, dir, big, dmg) => {
    Effects.spawn('hulStar', { p: [x, y], size: 46 + big * 12, spikes: 9 });
    hulFurPuff(x, y, 6 + Math.round(dmg / 18), dir > 0 ? -40 : 220);
    Effects.spawn('slash', { p: [x, y], r: 80, face: dir, a0: 60, a1: -70, color: '251,244,230', life: 0.14 });
    Kairos.wave(x, y, { amp: 9 + big * 4, r: 220, life: 0.26 });
    Camera.shake(5 + big * 3, 0.22);
  },
  hulKick: (x, y, dir, big, dmg) => {
    Effects.spawn('hulStar', { p: [x, y], size: 34 + big * 12, spikes: 6 });
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 220, size: 12, life: 0.4, alpha: 0.3, grow: 1.5, drag: 4, rgb: [236, 214, 200] });
    hulEmbers(x, y, 3 + Math.round(dmg / 20), dir > 0 ? -20 : 200, 300, 70);
  },
  hulRootHit: (x, y, dir, big, dmg) => {
    Effects.spawn('hulStar', { p: [x, y], size: 50 + big * 12, spikes: 9 });
    Effects.spawn('hulRing', { x, r1: 140, w: 7 });
    hulEmbers(x, -10, 12 + Math.round(dmg / 10), -90, 520, 50, 5);
    Kairos.wave(x, y, { amp: 12, r: 220, life: 0.3 });
  },
  hulWispHit: (x, y, dir, big, dmg) => {
    Effects.spawn('hulStar', { p: [x, y], size: 34 + big * 10, spikes: 7 });
    hulEmbers(x, y, 8 + Math.round(dmg / 10), dir > 0 ? -20 : 200, 380, 140);
  },
  hulCharmHit: (x, y) => {
    Effects.spawn('hulSealFlash', { p: [x, y], r: 52, life: 0.42 });
    Effects.spawn('hulStar', { p: [x, y], size: 40, spikes: 12 });
    hulEmbers(x, y, 14, -90, 260, 360, 3.6);
    Kairos.chroma(0.4, 0.3);
  },
  // o eco: impacto translúcido, uma garra fantasma
  hulEchoHit: (x, y, dir) => {
    Effects.spawn('hulMarks', { p: [x, y], ang: dir > 0 ? 0.7 : Math.PI - 0.7, len: 60, gap: 11, w: 9, life: 0.2 });
    hulEmbers(x, y, 6, dir > 0 ? -30 : 210, 300, 120, 3.4);
  },
  hulFoxBurst: (x, y, dir, big) => {
    Effects.spawn('hulStar', { p: [x, y], size: 70 + big * 12, spikes: 11 });
    Effects.spawn('hulRing', { x, r1: 160, w: 8 });
    hulEmbers(x, y, 18, -90, 520, 220, 5);
    Kairos.wave(x, y, { amp: 16, r: 300, life: 0.32 });
    Camera.shake(8, 0.26);
  },
  hulBiteSmall: (x, y, dir) => {
    Effects.spawn('hulBiteFx', { p: [x, y], dir, size: 40, life: 0.22 });
    bloodSpray(x, y, 3, dir, 320, 120);
    hulEmbers(x, y, 5, -60, 260, 120);
  },
  hulBiteHit: (x, y, dir, big, dmg) => {
    Effects.spawn('hulStar', { p: [x, y], size: 96, spikes: 12 });
    bloodSpray(x, y, Math.max(4, Math.round(dmg / 6)), dir, 520, 220);
    hulEmbers(x, y, 18, -90, 600, 240, 5);
    Kairos.wave(x, y, { amp: 24, r: 420, life: 0.34 });
  },
  // fim de combo: quadro de impacto em tinta verde-escura e papel de fogo, e um leque de pelo
  hulHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: HUL_INK_RGB, paper: HUL_PAPER_RGB });
    Kairos.grade({ sat: 0.88, tint: [0.9, 1.06, 1.04], contrast: 1.1 }, 0.5, 0.7);
    Effects.spawn('hulStar', { p: [x, y], size: 116, spikes: 13 });
    Effects.spawn('hulMarks', { p: [x, y], ang: dir > 0 ? 1.2 : Math.PI - 1.2, len: 150, gap: 18, w: 17, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 210, w: 7, color: '6,48,46', life: 0.32 });
    bloodSpray(x, y, Math.max(4, Math.round(dmg / 9)), dir, 560, 160);
    hulEmbers(x, y, 22, dir > 0 ? -30 : 210, 640, 160, 5);
    hulFurPuff(x, y, 10);
    Kairos.wave(x, y, { amp: 22, r: 360, life: 0.4 });
    Camera.shake(12, 0.34);
  },
  hulFoxHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(4, { ink: HUL_INK_RGB, paper: HUL_PAPER_RGB });
    Effects.spawn('hulStar', { p: [x, y], size: 170, spikes: 15 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 380, w: 10, color: '127,227,210', life: 0.5 });
    hulEmbers(x, y, 40, -90, 900, 360, 6);
    hulFurPuff(x, y, 18);
    bloodSpray(x, y, Math.max(6, Math.round(dmg / 10)), dir, 700, 220);
    Kairos.wave(x, y, { amp: 45, r: 700, life: 0.6 });
    Camera.shake(22, 0.5);
  },
});
// lampejo do selo (o 狐 aparece no rosto de quem levou)
FXD.hulSealFlash = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = 1 - k * k;
    hulSeal(ctx, x, y, e.r * (0.7 + 0.5 * Ease.o(Math.min(1, k * 3))), env.time);
  },
};
// mordida: duas fileiras de dentes de fogo que se fecham
FXD.hulBiteFx = {
  life: 0.25,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), S = e.size, close = Ease.i2(Math.min(1, k * 2.6)), gap = S * 0.5 * (1 - close);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    for (const sgnY of [-1, 1]) {
      const yy = y + sgnY * (gap + 4), pts = [[x - S * 0.6, yy - sgnY * 8]];
      for (let i = 0; i <= 6; i++) pts.push([x - S * 0.5 + i * S / 6, yy + (i % 2 ? sgnY * S * 0.16 : 0)]);
      pts.push([x + S * 0.6, yy - sgnY * 8]);
      hulInkFill(ctx, pts, HUL_FIRE_PALE, 2.6);
    }
  },
};

// ---------- o eco: ela mesma, feita de fogo-de-raposa ----------
const HUL_ECHO_P = typeof NP !== 'undefined' ? new Float32Array(NP) : null;
function hulEchoSkel(P, t) {
  const C = CHARS.huli, Pv = HUL_ECHO_P;
  if (P.o.mv && C.anims['mv.' + P.o.mv]) sampleAnim(C.anims['mv.' + P.o.mv], Math.max(0, P.o.f), Pv);
  else { Pv.set(C.seed); C.look.idleFn(Pv, t); }
  const S = solvePose(Pv, C.R, P.x, 0, P.face);
  S.P = Float32Array.from(Pv);
  S.face = P.face;
  return S;
}
// o corpo do eco: as mesmas peças dela, na paleta de fogo, translúcido e tremulando; a base é uma chama no chão
function hulDrawEcho(ctx, S, alpha, t, env, n = 9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const e2 = { time: t, frame: env.frame };
  hulDrawBackLayer(ctx, S, HUL_FIRE_LOOK, null, n, 0, t);
  hulDrawBodyLayer(ctx, S, HUL_FIRE_LOOK, null, null, e2, alpha);
  hulDrawFrontLayer(ctx, S, HUL_FIRE_LOOK, null, null, e2, alpha, n);
  ctx.restore();
}
PROJ.hulEcho.draw = (ctx, P, x, y, G) => {
  const t = G.frame / 60, born = Math.min(1, P.t / 10), dying = P.life - P.t < 26 ? (P.life - P.t) / 26 : 1;
  const flick = 0.66 + Math.sin(G.frame * 0.7 + P.id) * 0.05 + (P.o.mv ? 0.12 : 0);
  const S = hulEchoSkel(P, t);
  const env = { time: t, frame: G.frame };
  // a chama da base: o eco nasce do chão
  ctx.save();
  ctx.globalAlpha = 0.8 * born * dying;
  hulInkFill(ctx, catmullPts([[x - 46, 3], [x - 30, -18], [x - 10, -8], [x, -30], [x + 12, -10], [x + 30, -20], [x + 46, 3]], 2), HUL_FIRE, 2.4);
  ctx.restore();
  hulDrawEcho(ctx, S, flick * born * dying, t, env);
  // as repetições que sobram: chamas pequenas sobre a cabeça
  ctx.save(); ctx.globalAlpha = born * dying;
  for (let i = 0; i < P.o.reps; i++) hulFlame(ctx, S.head[0] - 12 + i * 12, S.head[1] - 44, 3.6, t, i + P.id);
  ctx.restore();
  if (G.frame % 5 === 0) hulEmbers(x + (Math.sin(G.frame) * 30), -60 - Math.random() * 90, 1, -90, 120, 40, 3);
};
PROJ.hulPopBurst.draw = (ctx, P, x) => {
  const k = P.t / P.life;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.32, L = 60 + 110 * Ease.o(k) * (1 - Math.abs(i - 3) * 0.12);
    hulFlame(ctx, x + Math.cos(a) * L * 0.5, -40 + Math.sin(a) * L * 0.6, 14 * (1 - k * 0.5), P.t * 0.1, i, a);
  }
};
PROJ.hulWisp.draw = (ctx, P, x, y, G) => {
  const t = G.frame / 60, hunting = P.t >= P.o.go, up = hunting ? Math.atan2(-P.vy, -P.vx) : -Math.PI / 2;
  if (hunting) {
    // rastro: três gotas que ficam para trás
    for (let i = 3; i >= 1; i--) { ctx.save(); ctx.globalAlpha = 0.25 * (4 - i); hulFlame(ctx, x - P.vx * DT * i * 1.6, y - P.vy * DT * i * 1.6, 7 - i, t, P.id + i, up); ctx.restore(); }
  }
  hulFlame(ctx, x, y, hunting ? 11 : 9, t, P.id, up);
  // os olhinhos: o fogo-fátuo tem cara de raposinha quando caça
  if (hunting) { ctx.fillStyle = HUL_FIRE_INK; circle(ctx, x - 3, y - 1, 1.4); ctx.fill(); circle(ctx, x + 3, y - 1, 1.4); ctx.fill(); }
};
PROJ.hulCharm.draw = (ctx, P, x, y, G) => {
  const t = G.frame / 60;
  // o selo com duas fitas de fogo que se enrolam atrás
  for (let i = 0; i < 2; i++) {
    const pts = [];
    for (let k = 0; k <= 8; k++) pts.push([x - P.face * k * 9, y + Math.sin(t * 10 + k * 0.8 + i * Math.PI) * 10 * (k / 8)]);
    ctx.fillStyle = HUL_FIRE_INK; taper(ctx, pts, 7, 1); ctx.fill();
    ctx.fillStyle = HUL_FIRE; taper(ctx, pts, 4.6, 0.6); ctx.fill();
  }
  hulSeal(ctx, x, y, 22, t);
};
PROJ.hulFallFire.draw = (ctx, P, x, y, G) => {
  const t = G.frame / 60, up = Math.atan2(-P.vy, -P.vx);
  for (let i = 3; i >= 1; i--) { ctx.save(); ctx.globalAlpha = 0.3 * (4 - i); hulFlame(ctx, x - P.vx * DT * i * 1.4, y - P.vy * DT * i * 1.4, 10 - i * 2, t, i, up); ctx.restore(); }
  hulFlame(ctx, x, y, 14, t, 3, up);
};
PROJ.hulLandFire.draw = (ctx, P, x) => {
  const k = P.t / P.life, r = 50 + P.t * 14;
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.5) / 5, xx = x + P.face * r * u;
    hulFlame(ctx, xx, -14 - Math.sin(u * Math.PI) * 16, 11 * (1 - k * 0.6) * (1 - u * 0.4), P.t * 0.1, i);
  }
};

// ---------- golpes ----------
const hulView = F => (typeof G !== 'undefined' && G.views ? G.views[F.slot] : null);
const hulFoe = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
function hulMarkAt(F, view, ang, len, life = 0.32, dx = 50, dy = -110) {
  const S = view.S, f = F.face;
  Effects.spawn('hulMarks', { p: [S.hip[0] + f * dx, S.hip[1] + dy + 90], ang: f > 0 ? ang : Math.PI - ang, len, gap: 15, w: 13, life });
}
Object.assign(FXP.moves, {
  // a cada quadro: a tontura no oponente, a cauda gasta que solta faísca
  'frame.huli'(F, view) {
    const O = hulFoe(F);
    if (O && O.hulDazeT > 0 && !view.hulDaze) { view.hulDaze = Effects.spawn('hulDazeHalo', { target: O.slot, life: 0.2 }); }
    if (view.hulDaze && !(O && O.hulDazeT > 0)) view.hulDaze = null;
  },
  hulClawTrail(F, view) { hulMarkAt(F, view, 0.9, 90, 0.2, 70, -120); },
  hulClawTrailB(F, view) { hulMarkAt(F, view, -0.7, 90, 0.2, 70, -110); },
  hulSignGlow(F, view) { Effects.spawn('hulFlameFx', { follow: () => view.S.hF, r: 7, rise: 0, life: 0.25 }); },
  hulSignFx(F, view) { Effects.spawn('hulSealFlash', { follow: () => view.S.sigil || view.S.hF, r: 22, life: 0.24 }); },
  hulRakeGlow(F, view) { for (const h of ['hF', 'hB']) Effects.spawn('hulFlameFx', { follow: () => view.S[h], r: 8, rise: 0, life: 0.2 }); },
  hulRakeFx(F, view) { hulMarkAt(F, view, 1.3, 150, 0.3, 80, -120); hulEmbers(view.S.hF[0], view.S.hF[1], 8, 90, 260); },
  hulGatherFire(F, view) {
    const S = view.S;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; Particles.spawn(PT.SPARK, S.hF[0] + Math.cos(a) * 60, S.hF[1] + Math.sin(a) * 60, -Math.cos(a) * 300, -Math.sin(a) * 300, { life: 0.22, size: 3.4, drag: 2, rgb: HUL_FIRE_RGB }); }
  },
  hulLungeFx(F, view) {
    Effects.spawn('speedlines', { dir: -F.face, life: 0.25, alpha: 0.4 });
    hulEmbers(view.S.hip[0] - F.face * 30, view.S.hip[1], 8, F.face > 0 ? 180 : 0, 280, 40);
  },
  hulTailSweepUp(F, view) { Effects.spawn('hulTailArc', { x: F.x, face: F.face, a0: 150, a1: 290, r: 130, life: 0.26 }); hulFurPuff(view.S.hip[0], view.S.hip[1], 6, -90); },
  hulFootArc(F, view) { Effects.spawn('slash', { p: [view.S.hip[0] + F.face * 30, view.S.hip[1] - 20], r: 70, face: F.face, a0: 50, a1: -40, color: '201,251,241', life: 0.12 }); },
  hulSweepFx(F, view) { Particles.burst(PT.DUST, view.S.fF[0], -4, 7, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 280, size: 13, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3, rgb: [236, 214, 200] }); hulFurPuff(view.S.hip[0], -40, 4, -90); },
  hulStepFx(F, view) { Particles.burst(PT.DUST, view.S.fB[0], -4, 6, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 260, size: 12, life: 0.4, alpha: 0.28, grow: 1.5, drag: 3.5, rgb: [236, 214, 200] }); hulEmbers(view.S.fB[0], -10, 3, -90, 120, 60, 3); },
  hulClawRise(F, view) { hulMarkAt(F, view, -1.3, 110, 0.24, 50, -140); },
  hulRootFire(F, view) {
    const x = F.x + F.face * 90;
    Effects.spawn('hulRootSpikes', { x, face: F.face, life: 0.5 });
    Effects.spawn('hulRing', { x, r1: 150, w: 7 });
    Camera.shake(6, 0.2);
    void view;
  },
  hulTailLash(F) { Effects.spawn('hulTailArc', { x: F.x, face: F.face, a0: -190, a1: -15, r: 150, life: 0.28, flat: true }); },
  hulMoonArc(F, view) { Effects.spawn('slash', { p: [view.S.hip[0] + F.face * 20, view.S.hip[1] - 60], r: 90, face: F.face, a0: 80, a1: -80, color: '251,244,230', life: 0.14 }); },
  hulIllFx(F, view) {
    const S = view.S;
    for (let i = 0; i < 10; i++) Particles.spawn(PT.SPARK, S.hip[0] + (i - 5) * 9, S.hip[1] - 40 + (i % 3) * 30, F.face * 260, -60, { life: 0.4, size: 3.6, drag: 2, rgb: HUL_FIRE_RGB });
  },
  hulWispFx(F, view) { hulEmbers(view.S.hF[0], view.S.hF[1], 10, -90, 300, 200); },
  hulCharmDrawFx(F, view) { Effects.spawn('hulCharmDraw', { follow: () => view.S.sigil || view.S.hF, life: 0.32 }); },
  hulFanFx(F, view) { Effects.spawn('hulTailArc', { x: F.x, face: F.face, a0: -200, a1: 20, r: 150, life: 0.3 }); hulFurPuff(view.S.hip[0], -30, 8, -90); Effects.spawn('hulRing', { x: F.x, r1: 120, w: 6 }); },
  hulSwapSpin(F, view) { hulEmbers(view.S.hip[0], view.S.hip[1] - 20, 10, -90, 220, 360, 4); },
  hulHardLand(F) { Effects.spawn('hulRing', { x: F.x, r1: 220, w: 9 }); Kairos.wave(F.x, -20, { amp: 14, r: 280, life: 0.3 }); Camera.shake(9, 0.3); hulFurPuff(F.x, -20, 10); },
  hulDiveFx(F, view) { Effects.spawn('hulFlameFx', { follow: () => view.S.head, r: 16, rise: 0, life: 0.35 }); },
  hulFireLand(F) { Effects.spawn('hulRing', { x: F.x, r1: 200, w: 8 }); hulEmbers(F.x, -10, 20, -90, 520, 160, 5); Camera.shake(8, 0.26); },
  hulXIgniteAll(F, view) { hulEmbers(view.S.hip[0], view.S.hip[1] - 60, 20, -90, 300, 200, 4); Kairos.grade({ sat: 0.85, tint: [0.92, 1.05, 1.04], contrast: 1.08 }, 0.7, 0.6); },
  hulXPalmFx(F, view) { Effects.spawn('hulSealFlash', { follow: () => view.S.sigil || view.S.hF, r: 36, life: 0.3 }); },
});
// fogo-fátuo de arco: as caudas acesas varrem um arco de pelo e fogo
FXD.hulTailArc = {
  life: 0.26,
  draw(ctx, e, age) {
    // o rastro das caudas: uma meia-lua de pelo (âmbar com a borda clara) que afina nas pontas
    const k = age / e.life, f = e.face, u = Ease.o(Math.min(1, k * 1.8)), a0 = e.a0 * DEG, a1 = e.a1 * DEG, y = -96;
    ctx.globalAlpha = k > 0.5 ? (1 - k) / 0.5 : 1;
    const pts = [];
    for (let i = 0; i <= 16; i++) { const a = lerp(a0, a1, (i / 16) * u); pts.push([e.x + Math.cos(a) * e.r * f, y + Math.sin(a) * e.r * (e.flat ? 0.7 : 1)]); }
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1;
      const w = 26 * Math.sin(Math.PI * i / (n - 1)) * (1 - k * 0.4);
      L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w * 0.3, pts[i][1] - dx / d * w * 0.3]);
    }
    const poly2 = L.concat(R.reverse());
    hulFill(ctx, poly2, '#cf8a3e', '#2a1206', 2.4);
    ctx.fillStyle = '#fbf4e6'; taper(ctx, L.slice(Math.round(n * 0.3)), 2, 9); ctx.fill();
    ctx.strokeStyle = '#9b5a25'; ctx.lineWidth = 1.2;
    for (let i = 3; i < n - 3; i += 3) { poly(ctx, [pts[i], [lerp(pts[i][0], L[i][0], 0.7), lerp(pts[i][1], L[i][1], 0.7)]]); ctx.stroke(); }
  },
};
// as garras que entram no chão: cinco espinhos de fogo sobem à frente
FXD.hulRootSpikes = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, up = k < 0.25 ? Ease.back(k / 0.25) : 1 - Ease.i2((k - 0.25) / 0.75);
    for (let i = 0; i < 5; i++) {
      const x = e.x + e.face * (i - 2) * 30, H = (60 + (2 - Math.abs(i - 2)) * 40) * up;
      if (H < 4) continue;
      hulInkFill(ctx, catmullPts([[x - 14, 2], [x - 8, -H * 0.5], [x + Math.sin(env.time * 9 + i) * 4, -H], [x + 8, -H * 0.5], [x + 14, 2]], 2), HUL_FIRE, 2.6);
      ctx.fillStyle = HUL_FIRE_CORE; ctx.beginPath(); ctx.ellipse(x, -H * 0.4, 3.4, H * 0.22, 0, 0, TAU); ctx.fill();
    }
  },
};
// o encanto sendo desenhado: o dedo risca um círculo de fogo antes de soltar o selo
FXD.hulCharmDraw = {
  life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = Ease.o(Math.min(1, k * 1.6));
    ctx.strokeStyle = HUL_FIRE_INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, 22, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
    ctx.strokeStyle = HUL_FIRE_PALE; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 22, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
  },
};

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  // cauda gasta: a cauda murcha soltando fogo e pelo
  hulSpend(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], S = v && v.S;
    if (!S) return;
    const x = S.hip[0] - F.face * 60, y = S.hip[1] - 70;
    hulEmbers(x, y, 10 + e.n * 4, -90, 260, 200, 4);
    hulFurPuff(x, y, 4 + e.n * 2, -90);
    Effects.spawn('hulTag', { p: [F.x, F.y - 206], text: e.n > 1 ? `−${e.n} CAUDAS` : '−1 CAUDA', color: '#f4d47f', size: 20, life: 0.7 });
    Sound.sfx('hulSpend', 0.8);
  },
  // cauda de volta
  hulTailBack(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], S = v && v.S;
    if (!S) return;
    hulEmbers(S.hip[0] - F.face * 50, S.hip[1] - 40, 6, -90, 180, 120, 3.4);
    if (e.left >= 9 || e.fox) Effects.spawn('hulTag', { p: [F.x, F.y - 240], text: e.fox ? 'A RAPOSA VOLTA PEQUENA' : 'NOVE CAUDAS', color: '#c9fbf1', size: 26, life: 1 });
    Sound.sfx('hulGrow', e.left >= 9 ? 1 : 0.4);
  },
  hulDeny(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('hulTag', { p: [F.x, F.y - 236], text: e.sup ? `FALTAM ${e.need - e.have} CAUDAS` : 'SEM CAUDAS', color: '#ffb36a', size: 28 });
    Sound.sfx('hulDeny', 0.9);
  },
  hulEchoNew(e) {
    hulEmbers(e.px, -80, 16, -90, 280, 220, 4.4);
    Effects.spawn('hulRing', { x: e.px, r1: 90, w: 6, life: 0.4 });
    Sound.sfx('hulIllusion', e.shed ? 0.8 : 1);
  },
  hulEchoStrike(e) { Sound.sfx('hulEchoHit', 0.35, { pitch: 1.3 }); void e; },
  hulEchoFade(e) { hulEmbers(e.px, -90, 14, -90, 200, 180, 4); },
  // isca estourada: a ilusão vira labareda
  hulEchoPop(e) {
    Effects.spawn('hulStar', { p: [e.px, -100], size: 90, spikes: 12 });
    Effects.spawn('hulRing', { x: e.px, r1: 170, w: 8 });
    Effects.spawn('hulTag', { p: [e.px, -250], text: 'ILUSÃO!', color: '#c9fbf1', size: 30 });
    hulEmbers(e.px, -90, 26, -90, 520, 300, 5);
    Kairos.wave(e.px, -90, { amp: 16, r: 300, life: 0.3 });
    Camera.shake(7, 0.24);
    Sound.sfx('hulPop', 1);
  },
  hulSwap(e, G) {
    Effects.spawn('hulSwapTrail', { x0: e.x0, x1: e.x1, life: 0.34 });
    hulEmbers(e.x0, -90, 14, -90, 300, 300, 4.4); hulEmbers(e.x1, -90, 14, -90, 300, 300, 4.4);
    Effects.spawn('hulTag', { p: [e.x1, -250], text: e.shed ? 'PELE TROCADA' : 'TROCA', color: '#f4d47f', size: 26, life: 0.6 });
    Kairos.chroma(0.3, 0.2);
    Sound.sfx('hulSwap', 1);
    void G;
  },
  hulDazeOn(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('hulTag', { p: [D.x, D.y - 250], text: 'ENCANTADO', color: '#c9fbf1', size: 28 });
    Sound.sfx('hulChime', 1);
  },
  hulCharmNew() {},
  hulWispHunt(e) { Sound.sfx('hulYip', 0.35, { pitch: 1.4 }); hulEmbers(e.px, e.py, 4, -90, 160, 120, 3); },
});
