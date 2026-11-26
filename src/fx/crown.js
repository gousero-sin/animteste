// Efeitos da Crown: impactos opacos com contorno de tinta (estrela de sombra da telecinese, meia-lua de penas da asa, a bota que
// estala a capa, a pedra que estilhaça, o golpe final), penas 3D com física, a sombra que se abre no chão, a laje que sobe, os
// projéteis (tentáculo, destroço, laje, pena, ave e a onda de transbordar) e os eventos da Contenção.
'use strict';

const CRW_RGB = '150,90,255', CRW_INK = '#07030f', CRW_DARK = '#190a30', CRW_RIM = '#9a63ff', CRW_HOT = '#efe3ff';
const CRW_FEATHERS = [0x2a1458, 0x3d1d7c, 0x1a0b33, 0x5a2aa8];
const CRW_INK_RGB = [7, 3, 15], CRW_VIOLET_RGB = [96, 44, 170], CRW_PAPER_RGB = [232, 220, 255];

Object.assign(PROJ_SFX, { crwClaw: 'crwSnare', crwSlab: 'crwRip', crwFeather: 'crwWingS' });
Object.assign(MVFX_SFX, {
  crwWhisk: ['crwWingS', 0.5], crwGather: ['crwHum', 0.7], crwWingFx: ['crwWingS', 0.8], crwCapeFlare: ['crwCape', 0.8], crwCapeSnap: ['crwCape', 0.45],
  crwDashFx: ['dash', 0.8], crwThrowFx: ['crwWingS', 0.8], crwMedOn: ['crwBreath', 0.9], crwBirdBurst: ['crwCaw', 0.85], crwBirdPass: ['crwCaw', 0.55],
  crwSinkFx: ['crwSink', 0.9], crwEmergeFx: ['crwRiseOut', 0.9], crwFanFx: ['crwWingS', 0.9], crwDiveFx: ['crwCaw', 0.7], crwDust: ['dash', 0.35],
  crwSlabRise: ['crwRip', 0.8], crwXCharge: ['crwHum', 1], crwXFlare: ['crwCape', 1],
});
Object.assign(ELEMENT_SFX, { crwClaw: 'crwFlick', crwClawBig: 'crwFist', crwWing: 'crwWingS', crwWingBig: 'crwWingB', crwFoot: 'crwKickS', crwRockFx: 'crwRockHit', crwHuge: 'crwBurst' });

// formas próprias das peças 3D
Kairos.defineKind('crwSlab', T => { const g = new T.BoxGeometry(1.8, 0.42, 1.1, 2, 1, 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + ((i * 7) % 5 - 2) * 0.05); return g; });
Kairos.defineKind('crwPlume', T => {
  const s = new T.Shape();
  s.moveTo(0, -1.4); s.quadraticCurveTo(0.38, -0.3, 0.2, 0.8); s.quadraticCurveTo(0.06, 1.3, 0, 1.4); s.quadraticCurveTo(-0.3, 0.7, -0.3, -0.1); s.quadraticCurveTo(-0.22, -0.8, 0, -1.4);
  return new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
});

// penas que caem devagar, 3D no Kairos; sem WebGL, partículas na mesma cor
function crwPlumes(x, y, n, o = {}) {
  Kairos.debris('crwPlume', x, y, n, Object.assign({ spread: 300, speed: 340, size: 12, life: 2, colors: CRW_FEATHERS, grav: 240, z: 70, vz: 150 }, o));
  if (!Kairos.gl) Particles.burst(PT.DEBRIS, x, y, n, { spread: 300, speed: 300, size: 5, life: 1.4, drag: 1.5, grav: 240, spin: 12, rgb: CRW_VIOLET_RGB });
}
function crwEx(view, key, v) { if (view && view.extra) view.extra[key] = Math.max(view.extra[key] || 0, v); }
// a capa leva um sopro de verdade (também solta as fitas)
function crwGustOf(view, vx, vy) { if (view && view.cloths) for (const cl of view.cloths) clothGust(cl, vx, vy); }

// ---------- formas de impacto ----------
// estrela de sombra: pontas opacas, contorno de tinta, borda roxa e miolo claro
FXD.crwStar = {
  life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, k * 2.6)), R = e.r * (0.5 + 0.7 * grow), rr = rng(e.seed), n = e.n || 9;
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU + (rr() - 0.5) * 0.18 + (e.rot || 0), l = i % 2 ? R * 0.36 * (1 - k * 0.5) : R * (0.74 + rr() * 0.46) * (1 - k * 0.45);
      pts.push([e.p[0] + Math.cos(a) * l, e.p[1] + Math.sin(a) * l]);
    }
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = CRW_INK; ctx.strokeStyle = CRW_INK; ctx.lineWidth = 5;
    poly(ctx, pts); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.fillStyle = CRW_DARK; ctx.strokeStyle = CRW_RIM; ctx.lineWidth = 2;
    poly(ctx, pts.map(p => [lerp(e.p[0], p[0], 0.84), lerp(e.p[1], p[1], 0.84)])); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CRW_HOT;
    poly(ctx, pts.map(p => [lerp(e.p[0], p[0], 0.3), lerp(e.p[1], p[1], 0.3)])); ctx.closePath(); ctx.fill();
    ctx.restore();
  },
};
// meia-lua de penas: varredura opaca
FXD.crwCrescent = {
  life: 0.22,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, R = e.r, a0 = (e.a0 === undefined ? -120 : e.a0) * DEG, a1 = (e.a1 === undefined ? 40 : e.a1) * DEG;
    const sweep = Ease.o(Math.min(1, k * 2.6)), end = a0 + (a1 - a0) * sweep, start = a0 + (a1 - a0) * Math.max(0, sweep - 0.72 - k * 0.3);
    ctx.save();
    ctx.translate(e.p[0], e.p[1]); ctx.scale(f, 1);
    ctx.globalAlpha = 1 - k * k;
    const band = (r0, r1, sh) => { ctx.beginPath(); ctx.arc(0, 0, r0, start, end); ctx.arc(R * sh, 0, r1, end, start, true); ctx.closePath(); };
    band(R, R * 0.68, 0.12); ctx.fillStyle = CRW_INK; ctx.fill(); ctx.strokeStyle = CRW_INK; ctx.lineWidth = 4; ctx.stroke();
    band(R * 0.97, R * 0.72, 0.12); ctx.fillStyle = CRW_DARK; ctx.fill();
    ctx.strokeStyle = CRW_RIM; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, R * 0.95, start, end); ctx.stroke();
    // barbas de pena na borda de fora
    ctx.fillStyle = CRW_INK;
    for (let u = 0.1; u < 0.95; u += 0.14) {
      const a = lerp(start, end, u), r = R * (1 + 0.1 * Math.sin(u * 20));
      ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.05) * R, Math.sin(a - 0.05) * R); ctx.lineTo(Math.cos(a + 0.02) * r * 1.03, Math.sin(a + 0.02) * r * 1.03); ctx.lineTo(Math.cos(a + 0.07) * R, Math.sin(a + 0.07) * R); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
};
// anel de choque opaco: faixa escura com fio claro, encolhe a espessura
FXD.crwRing = {
  life: 0.36,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = lerp(e.r0 || 10, e.r1 || 200, Ease.o(k)), sq = e.squash || 1, w = (e.w || 14) * (1 - k * 0.88);
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 2);
    ctx.lineWidth = w + 4; ctx.strokeStyle = CRW_INK; ctx.beginPath(); ctx.ellipse(x, y, R, R * sq, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = w; ctx.strokeStyle = CRW_DARK; ctx.stroke();
    ctx.lineWidth = Math.max(1, w * 0.2); ctx.strokeStyle = CRW_RIM; ctx.stroke();
    ctx.restore();
  },
};
// rajada de penas: elas saem do ponto do golpe, opacas, sem aro nenhum
FXD.crwQuills = {
  life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, g = Ease.o(Math.min(1, k * 2)), rr = rng(e.seed), n = e.n || 16, R = e.r || 180;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.globalAlpha = Math.min(1, (1 - k) * 1.8);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rr() * 0.5, d = R * (0.2 + 0.8 * g) * (0.55 + rr() * 0.5), L = R * 0.46 * (1 - k * 0.6) * (0.6 + rr() * 0.6);
      const x = e.p[0] + Math.cos(a) * d * 0.5, y = e.p[1] + Math.sin(a) * d * 0.5;
      crwQuill(ctx, x, y, a, L, L * 0.13 + 2); ctx.fillStyle = CRW_INK; ctx.fill(); ctx.strokeStyle = CRW_INK; ctx.lineWidth = 3; ctx.stroke();
      crwQuill(ctx, x, y, a, L - 2, L * 0.09 + 1); ctx.fillStyle = i % 3 ? CRW_DARK : '#3d1d7c'; ctx.fill();
    }
    ctx.restore();
  },
};
// mancha de sombra no chão: abre, ondula e fecha
FXD.crwPool = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, env2 = Math.min(1, age / 0.1) * Math.min(1, (e.life - age) / 0.18), W = (e.w || 90) * env2, t = env.time;
    if (W < 1) return;
    ctx.save();
    ctx.fillStyle = CRW_INK; ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * TAU, r = 1 + Math.sin(a * 5 + t * 6) * 0.08;
      const x = e.x + Math.cos(a) * W * r, y = -1 + Math.sin(a) * W * 0.13 * r;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = CRW_RIM; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    void k;
  },
};
// a laje arrancada: sobe do chão, fica um instante e racha
FXD.crwSlabUp = {
  life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(Math.min(1, k * 4)), fall = Math.max(0, k - 0.6) / 0.4, W = e.w || 66, H = (e.h || 100) * up;
    ctx.save();
    ctx.translate(e.x, 0); ctx.rotate((e.tilt || 0.1) * up + fall * 0.5);
    ctx.globalAlpha = 1 - fall * fall;
    const pts = [[-W * 0.5, 2], [-W * 0.44, -H * 0.8], [-W * 0.16, -H], [W * 0.24, -H * 0.9], [W * 0.5, -H * 0.5], [W * 0.46, 2]];
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#3f3a4a'; ctx.strokeStyle = CRW_INK; ctx.lineWidth = 3.6;
    poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6f6880'; poly(ctx, [pts[1], pts[2], pts[3], [W * 0.05, -H * 0.62], [-W * 0.3, -H * 0.56]]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#17141f'; ctx.lineWidth = 2;
    poly(ctx, [[-W * 0.08, -H * 0.86], [W * 0.05, -H * 0.5], [-W * 0.1, -H * 0.2]]); ctx.stroke();
    // terra aderida embaixo
    ctx.fillStyle = CRW_INK; ctx.fillRect(-W * 0.5, -8, W, 10);
    ctx.restore();
  },
};
// mão de sombra saindo do chão
FXD.crwGroundHand = {
  life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, up = Ease.o(Math.min(1, k * 3)), fall = Math.max(0, k - 0.62) / 0.38, look = CHAR_DEFS.crown.look;
    const y = -(e.h || 150) * up * (1 - fall * fall * 0.8);
    ctx.save();
    ctx.beginPath(); ctx.rect(e.x - 300, -1200, 600, 1200); ctx.clip();
    drawCrwTendril(ctx, [e.x, 10], [e.x, y], env.time, look, 22, 20, 4);
    drawCrwShadowHand(ctx, e.x, y, -Math.PI / 2, 1.1 + (e.big || 0) * 0.4, fall * 0.8, env.time, look);
    ctx.restore();
  },
};
// ave que atravessa a cena: do ponto a ao ponto b, com física nas penas
FXD.crwBirdFly = {
  layer: 'front', life: 0.5,
  step(e, age) {
    if (!e.bird) e.bird = new CrwBird(e.size || 1);
    const u = clamp(age / e.life, 0, 1), w = Ease.sine(u);
    const x = lerp(e.a[0], e.b[0], w), y = lerp(e.a[1], e.b[1], w) - Math.sin(u * Math.PI) * (e.arc || 0);
    e.bird.step(x, y, true, 0.7);
    if (e.p && Math.random() < 0.4) crwPlumes(x, y, 1, { speed: 120, size: 8, life: 1.2 });
  },
  draw(ctx, e, age) {
    if (!e.bird) return;
    e.bird.draw(ctx, { alpha: Math.min(1, age / 0.04) * Math.min(1, (e.life - age) / 0.06) });
  },
};
// o preso: anéis de sombra em volta do corpo dele, desenhados sobre o oponente
FXD.crwBind = {
  life: 1e6,
  draw(ctx, e) {
    const a = e.rig.tetherOn, S = e.victim.S;
    if (a < 0.04 || !S) return;
    const t = Effects.time, n = 3;
    ctx.save();
    ctx.globalAlpha = a; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const u = 0.12 + i * 0.32, x = lerp(S.hip[0], S.neck[0], u), y = lerp(S.hip[1], S.neck[1], u), r = 30 - i * 4, tilt = Math.sin(t * 3 + i * 1.7) * 0.3;
      ctx.lineWidth = 8; ctx.strokeStyle = CRW_INK; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, tilt, 0, TAU); ctx.stroke();
      ctx.lineWidth = 4.4; ctx.strokeStyle = CRW_DARK; ctx.stroke();
      ctx.lineWidth = 1.4; ctx.strokeStyle = CRW_RIM; ctx.stroke();
    }
    ctx.restore();
  },
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  crwClaw: (x, y, dir, big, dmg) => {
    Effects.spawn('crwStar', { p: [x, y], r: 34 + 8 * big + dmg * 0.2, n: 7, rot: Math.random() * TAU, life: 0.17 });
    crwPlumes(x, y, 2 + big, { dir: dir > 0 ? -30 : 210, spread: 120, speed: 300, size: 9, life: 1.2 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir, 380);
  },
  crwClawBig: (x, y, dir, big, dmg) => {
    Effects.spawn('crwStar', { p: [x, y], r: 56 + 12 * big, n: 10, rot: Math.random() * TAU, life: 0.2 });
    Effects.spawn('crwQuills', { p: [x, y], r: 130, n: 10, life: 0.26 });
    crwPlumes(x, y, 4 + big * 2, { dir: dir > 0 ? -40 : 220, spread: 160, speed: 460, size: 11 });
    Kairos.wave(x, y, { amp: 9 + big * 5, r: 240, life: 0.3 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 14)), dir, 520);
    Camera.shake(5 + big * 3, 0.2);
  },
  crwWing: (x, y, dir, big, dmg) => {
    const tilt = (Math.random() - 0.5) * 60;
    Effects.spawn('crwCrescent', { p: [x, y], r: 78 + 16 * big, face: dir, a0: -120 + tilt, a1: 40 + tilt, life: 0.2 });
    crwPlumes(x, y, 3 + big, { dir: dir > 0 ? -20 : 200, spread: 120, speed: 380, size: 10 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 15)), dir, 480, 90);
  },
  crwWingBig: (x, y, dir, big, dmg) => {
    const tilt = (Math.random() - 0.5) * 50;
    Effects.spawn('crwCrescent', { p: [x, y], r: 112 + 16 * big, face: dir, a0: -130 + tilt, a1: 44 + tilt, life: 0.24 });
    crwPlumes(x, y, 7 + big * 2, { dir: dir > 0 ? -30 : 210, spread: 170, speed: 520, size: 12 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 12)), dir, 600, 100);
    Kairos.wave(x, y, { amp: 10 + big * 4, r: 240, life: 0.3 });
    Camera.shake(6 + big * 3, 0.22);
  },
  crwFoot: (x, y, dir, big, dmg) => {
    Effects.spawn('crwStar', { p: [x, y], r: 32 + 8 * big, n: 6, rot: Math.random(), life: 0.15 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir, 420);
  },
  crwRockFx: (x, y, dir, big, dmg) => {
    Effects.spawn('crwStar', { p: [x, y], r: 50, n: 8, life: 0.18 });
    Kairos.debris('rock', x, y, 8 + big * 4, { spread: 280, speed: 640, size: 12, colors: [0x3f3a4a, 0x6f6880, 0x24202c], life: 1.3 });
    Kairos.debris('crwSlab', x, y, 2 + big, { spread: 200, speed: 460, size: 14, colors: [0x3f3a4a, 0x6f6880], life: 1.4 });
    Particles.burst(PT.DUST, x, y, 8, { spread: 360, speed: 260, size: 13, life: 0.5, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    if (!Kairos.gl) Particles.burst(PT.DEBRIS, x, y, 10, { spread: 300, speed: 500, size: 6, life: 1.1, drag: 0.4, grav: 1500, spin: 14, rgb: [106, 100, 116] });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 16)), dir, 440);
    Camera.shake(6 + big * 2, 0.2);
  },
  // o fim dos combos: quadro em duas cores, onda, penas e a capa de quem bateu sobe junto
  crwHuge: (x, y, dir, big, dmg) => {
    Effects.spawn('crwStar', { p: [x, y], r: 92, n: 12, rot: Math.random(), life: 0.26 });
    Effects.spawn('crwQuills', { p: [x, y], r: 330, n: 24, life: 0.42 });
    crwPlumes(x, y, 16, { spread: 340, speed: 640, size: 14, life: 2.4 });
    bloodSpray(x, y, 10 + Math.round(dmg / 10), dir, 720, 120);
    Kairos.impactFrame(3, { ink: CRW_INK_RGB, paper: CRW_PAPER_RGB });
    Kairos.wave(x, y, { amp: 26, r: 520, life: 0.5 });
    Kairos.grade('void', 0.5, 0.8);
    Kairos.light(x, y, [170, 110, 255], 420, 0.4, 0.8);
    Camera.shake(12, 0.34);
  },
});

// ---------- gestos dos golpes ----------
Object.assign(FXP.moves, {
  crwWhisk(F, view) { const h = view.S.hF; Effects.spawn('crwStar', { p: h, r: 14, n: 5, life: 0.1 }); },
  // junta energia: fiapos opacos vêm para a mão
  crwGather(F, view) {
    Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 110, n: 16, color: CRW_RGB });
    crwEx(view, 'flare', 0.4);
    const h = view.S.hF;
    Kairos.light(h[0], h[1], [150, 90, 255], 200, 0.3, 0.45);
  },
  crwWingFx(F, view) {
    const h = view.S.hF;
    Effects.spawn('crwCrescent', { p: h, r: 104, face: F.face, a0: -130, a1: 20, life: 0.18 });
    crwGustOf(view, -F.face * 400, -120);
  },
  // a mão cai: a laje sente
  crwFistFx(F, view) {
    const S = view.S, p = S.sigil || S.hF;
    Kairos.wave(p[0], p[1], { amp: 10, r: 220, life: 0.24 });
    crwGustOf(view, -F.face * 800, -400);
    crwEx(view, 'flare', 0.8);
    Camera.shake(6, 0.2);
  },
  // a capa abre com a energia: o pano recebe um sopro de verdade
  crwCapeFlare(F, view) {
    crwEx(view, 'flare', 1);
    crwGustOf(view, -F.face * 1100, -760);
    crwPlumes(F.x - F.face * 50, F.y - 110, 3, { dir: F.face > 0 ? 200 : -20, spread: 90, speed: 200, size: 9 });
  },
  crwCapeSnap(F, view) {
    crwEx(view, 'flare', 0.5);
    crwGustOf(view, F.face * 700, -300);
  },
  crwDashFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.28, alpha: 0.5 });
    crwPlumes(F.x, F.y - 100, 4, { dir: F.face > 0 ? 180 : 0, spread: 60, speed: 380, size: 10 });
    crwGustOf(view, -F.face * 1200, -200);
  },
  // a mão sobe do chão, à frente dela
  crwHandUp(F, view) {
    const S = view.S, x = (S.sigil || S.hF)[0];
    Effects.spawn('crwPool', { x, w: 86, life: 0.5 });
    Effects.spawn('crwGroundHand', { x, h: 190, life: 0.36 });
    Kairos.debris('rock', x, -6, 6, { speed: 420, size: 9, colors: [0x3f3a4a, 0x24202c] });
    Decals.crack(x, 44, 5, 1);
  },
  crwThrowFx(F, view) {
    Effects.spawn('crwStar', { p: view.S.hF, r: 26, n: 6, life: 0.14 });
    crwGustOf(view, -F.face * 500, -100);
  },
  crwMedOn(F, view) {
    Effects.spawn('charge', { follow: () => view.S.neck, life: 0.6, r: 170, n: 22, color: CRW_RGB });
    Kairos.grade('void', 0.7, 0.35);
    crwPlumes(F.x, F.y - 90, 4, { speed: 120, size: 8, life: 1.6 });
  },
  crwCollectFx(F) {
    Kairos.gust(F.x, 400, 300);
    Effects.spawn('crwPool', { x: F.x, w: 120, life: 0.8 });
  },
  crwMedOff(F, view) { crwEx(view, 'flare', 0.3); },
  // a ave sobe de dentro do peito dela
  crwBirdBurst(F, view) {
    const S = view.S, x = S.neck[0], y = S.neck[1];
    Effects.spawn('crwQuills', { p: [x, y], r: 130, n: 10, life: 0.24 });
    crwPlumes(x, y, 8, { dir: -90, spread: 150, speed: 520, size: 11 });
    crwEx(view, 'flare', 1);
    crwGustOf(view, 0, 900);
    Kairos.wave(x, y, { amp: 11, r: 200, life: 0.26 });
    Kairos.chroma(0.3, 0.2);
  },
  // a ave cruza a cena de trás dela até o preso
  crwBirdPass(F, view) {
    const G0 = G, O = G0.M.fighters[1 - F.slot], S = view.S;
    Effects.spawn('crwBirdFly', { a: [S.hip[0] - F.face * 130, S.neck[1] - 80], b: [O.x + F.face * 170, O.y - 170], arc: 40, life: 0.32, p: true });
    crwPlumes(S.neck[0], S.neck[1], 3, { speed: 240, size: 9 });
  },
  crwFloorFx(F, view) {
    const S = view.S, x = (S.sigil || S.hF)[0];
    Effects.spawn('crwPool', { x, w: 80, life: 0.44 });
    Effects.spawn('crwRing', { p: [x, -4], r0: 8, r1: 120, squash: 0.2, w: 8, life: 0.28 });
    Kairos.debris('rock', x, -4, 5, { speed: 360, size: 8, colors: [0x3f3a4a, 0x24202c] });
    Particles.burst(PT.DUST, x, -4, 6, { dir: -90, spread: 170, speed: 240, size: 12, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
  },
  crwPitFx(F, view) {
    const S = view.S, x = (S.sigil || S.fF)[0];
    Effects.spawn('crwPool', { x, w: 170, life: 0.9 });
    Effects.spawn('crwSlabUp', { x: x - 86, w: 56, h: 84, tilt: -0.4, life: 0.5 });
    Effects.spawn('crwSlabUp', { x: x + 88, w: 62, h: 96, tilt: 0.38, life: 0.55 });
    Decals.crack(x, 88, 9, 4);
    Kairos.debris('rock', x, -6, 12, { speed: 620, size: 12, colors: [0x3f3a4a, 0x6f6880, 0x24202c], life: 1.4 });
    Kairos.debris('crwSlab', x, -6, 3, { speed: 520, size: 18, colors: [0x3f3a4a, 0x6f6880], life: 1.6 });
    Sound.sfx('crwRockHit', 0.9);
    Camera.shake(10, 0.32);
  },
  crwSinkFx(F, view) {
    Effects.spawn('crwPool', { x: F.x, w: 94, life: 0.56 });
    crwEx(view, 'flare', 0.5);
    crwPlumes(F.x, -40, 5, { dir: -90, spread: 90, speed: 260, size: 9, life: 1.1 });
  },
  crwEmergeFx(F, view) {
    Effects.spawn('crwPool', { x: F.x, w: 110, life: 0.44 });
    Effects.spawn('crwRing', { p: [F.x, -4], r0: 8, r1: 130, squash: 0.22, w: 9, life: 0.3 });
    crwPlumes(F.x, -20, 8, { dir: -90, spread: 100, speed: 520, size: 11 });
    crwEx(view, 'flare', 1);
    crwGustOf(view, 0, 1000);
  },
  crwFanFx(F, view) { crwGustOf(view, -F.face * 900, -200); crwEx(view, 'flare', 0.7); },
  crwDiveFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.25, alpha: 0.4 });
    crwEx(view, 'flare', 0.3);
    crwPlumes(F.x, F.y - 110, 4, { dir: -60, spread: 90, speed: 300, size: 9 });
  },
  crwDust(F) { Particles.burst(PT.DUST, F.x, -2, 6, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 260, size: 11, flat: 0.25, rise: 10, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3.5, rgb: DUST_RGB }); },
  crwSlabRise(F) {
    const G0 = G, O = G0.M.fighters[1 - F.slot];
    Effects.spawn('crwSlabUp', { x: O.x, w: 76, h: 104, tilt: F.face * 0.14, life: 0.5 });
    Effects.spawn('crwPool', { x: O.x, w: 70, life: 0.4 });
    Kairos.debris('rock', O.x, -6, 7, { speed: 460, size: 10, colors: [0x3f3a4a, 0x24202c] });
    Decals.crack(O.x, 40, 4, 1);
  },
  crwStompFx(F, view) {
    const x = view.S.fF[0];
    Effects.spawn('crwRing', { p: [x, -4], r0: 8, r1: 120, squash: 0.2, w: 9, life: 0.28 });
    Particles.burst(PT.DUST, x, -4, 8, { dir: -90, spread: 170, speed: 280, size: 13, life: 0.5, alpha: 0.32, grow: 1.5, drag: 3, rgb: DUST_RGB });
    Camera.shake(6, 0.2);
  },
  crwFinFx(F, view) {
    crwEx(view, 'flare', 1);
    crwGustOf(view, -F.face * 1400, -900);
    Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.06, 0.08], [0.22, 0.03], [0.5, 0]], dutch: [[0, 0], [0.06, 2 * F.face], [0.24, -0.7 * F.face], [0.5, 0]] });
  },
  // ---------- supremo, antes da cinemática ----------
  crwXCharge(F, view) {
    Effects.spawn('charge', { follow: () => view.S.neck, life: 0.5, r: 180, n: 30, color: CRW_RGB });
    Kairos.grade('void', 1.4, 0.7);
    crwPlumes(F.x, F.y - 110, 8, { speed: 200, size: 10, life: 1.8, floats: true });
  },
  crwXFlare(F, view) {
    crwEx(view, 'flare', 1);
    crwGustOf(view, 0, 1600);
    Kairos.wave(F.x, F.y - 110, { amp: 20, r: 500, life: 0.5 });
    Effects.spawn('crwQuills', { p: [F.x, F.y - 110], r: 260, n: 20, life: 0.34 });
    crwPlumes(F.x, F.y - 110, 12, { speed: 420, size: 12, life: 2 });
  },
  // ---------- locomoção ----------
  'frame.crown'(F, view) {
    if (!view.extra) return;
    // a ave solta anda no passo da simulação
    for (const P of G.M.projectiles) if (P.type === 'crwSoul' && P.owner === F.slot) { const b = crwBirdOf(P); b.bird.follow(P.x, P.y, P.vx, P.vy, !(G.M.hitstop > 0)); }
    // o fio do preso: um efeito por rig, sobre o oponente
    const ex = view.extra, list = Effects.list;
    if (!ex.bindFx || !list.includes(ex.bindFx)) {
      const vic = G.views[1 - F.slot];
      if (vic) ex.bindFx = Effects.spawn('crwBind', { rig: ex, victim: vic, layer: 'mid' + (1 - F.slot) });
    }
    if (F.crwE === undefined) return;
    // emoção alta: a sombra sobe do corpo dela
    const lv = crwLevel(F);
    if (lv >= 1 && view.S && Math.random() < 0.05 * lv) {
      const S = view.S;
      Particles.spawn(PT.SMOKE, S.hip[0] + (Math.random() - 0.5) * 34, S.hip[1] - Math.random() * 40, (Math.random() - 0.5) * 30, -70 - Math.random() * 60, { life: 0.7, size: 12, alpha: 0.5, grow: 1.4, drag: 1.2, rgb: [44, 20, 92] });
    }
    if (F.anim === 'intro' && F.af === 100) {
      crwEx(view, 'flare', 1); crwGustOf(view, 0, 1800); crwPlumes(F.x, F.y - 80, 14, { speed: 440, size: 12, life: 2 });
      Sound.sfx('crwCape', 1); Kairos.wave(F.x, F.y - 90, { amp: 14, r: 320, life: 0.4 });
    }
    if (F.anim === 'intro' && F.af === 128) Sound.sfx('crwCaw', 0.7);
    if (F.anim === 'victory' && F.af === 14) { crwEx(view, 'flare', 1); Sound.sfx('crwCape', 0.7); }
    if (F.anim === 'victory' && F.af === 40) Sound.sfx('crwCaw', 0.55);
  },
  'land.crown'(F, view) { crwGustOf(view, 0, -240); crwPlumes(F.x, -8, 1, { speed: 100, size: 7, life: 1 }); },
  'jump.crown'(F, view, e) {
    if (e.n > 1) {
      crwEx(view, 'flare', 1);
      crwGustOf(view, 0, 1200);
      Effects.spawn('crwRing', { p: [F.x, F.y - 6], r0: 8, r1: 86, squash: 0.28, w: 8, life: 0.26 });
      crwPlumes(F.x, F.y - 30, 6, { dir: 90, spread: 120, speed: 300, size: 10 });
      Sound.sfx('crwCape', 0.7);
    }
  },
  'dash.crown'(F, view) { crwGustOf(view, -F.face * 1000, -300); crwPlumes(F.x - F.face * 30, -30, 2, { dir: F.face > 0 ? 200 : -20, spread: 50, speed: 240, size: 8, life: 1 }); },
});

// ---------- eventos da simulação ----------
FXP.events.crwLevel = (e, G) => {
  const F = G.M.fighters[e.slot], v = G.views[e.slot];
  if (!e.lv) return;
  crwEx(v, 'flare', 0.8);
  Effects.spawn('crwQuills', { p: [F.x, F.y - 110], r: 150, n: 12, life: 0.3 });
  Effects.spawn('popText', { p: [F.x, F.y - 240], text: e.lv === 2 ? 'À FLOR DA PELE' : 'TENSA', color: CRW_RGB, size: 28, life: 0.8 });
  Sound.sfx('crwLevelUp', 0.5 + e.lv * 0.2);
};
// a alma escapa: o chão treme, o mundo perde a cor e a ave sai do peito
FXP.events.crwSoul = (e, G) => {
  const F = G.M.fighters[e.slot], v = G.views[e.slot], x = F.x, y = F.y - 110;
  crwEx(v, 'flare', 1);
  crwGustOf(v, 0, 1800);
  crwPlumes(x, y, e.forced ? 22 : 10, { speed: e.forced ? 720 : 420, size: 13, life: 2.4 });
  Effects.spawn('crwQuills', { p: [x, y], r: e.forced ? 380 : 190, n: e.forced ? 28 : 14, life: 0.42 });
  Sound.sfx('crwCaw', e.forced ? 1 : 0.8);
  if (e.forced) {
    Effects.spawn('popText', { p: [x, F.y - 260], text: 'A ALMA ESCAPOU', color: CRW_RGB, size: 44, life: 1.3 });
    Kairos.impactFrame(3, { ink: CRW_INK_RGB, paper: CRW_PAPER_RGB });
    Kairos.wave(x, y, { amp: 36, r: 700, life: 0.7 });
    Kairos.grade('void', 1.3, 0.9);
    Kairos.blur(x, y, 0.7, 0.4);
    Kairos.chroma(0.7, 0.4);
    Kairos.shot('slam', { dir: F.face });
    Kairos.gust(x, 1200, 800);
    Camera.shake(14, 0.42);
  } else Kairos.wave(x, y, { amp: 14, r: 280, life: 0.4 });
};
FXP.events.crwSoulEnd = (e, G) => {
  const F = G.M.fighters[e.slot];
  Sound.sfx('crwSoulBack', 0.8);
  Effects.spawn('crwQuills', { p: [F.x, F.y - 110], r: 90, n: 8, life: 0.22 });
};
FXP.events.crwHold = (e, G) => {
  const v = G.views[e.slot];
  crwEx(v, 'flare', 0.5);
  Sound.sfx('crwHum', 0.5);
};
FXP.events.crwHoldEnd = () => {};
FXP.events.crwPiece = (e) => {
  Particles.burst(PT.DUST, e.x, -4, 5, { dir: -90, spread: 150, speed: 220, size: 11, life: 0.4, alpha: 0.28, grow: 1.5, drag: 3, rgb: DUST_RGB });
  Kairos.debris('rock', e.x, -6, 3, { speed: 300, size: 8, colors: [0x3f3a4a, 0x24202c] });
};
// um destroço voa do chão até a órbita
FXD.crwRockFly = {
  life: 0.36,
  draw(ctx, e, age, env) {
    const u = clamp(age / e.life, 0, 1), w = Ease.i2 ? Ease.i2(u) : u, S = e.view.S;
    if (!S) return;
    const tx = S.hip[0], ty = S.neck[1] - 26;
    drawCrwRock(ctx, lerp(e.x0, tx, w), lerp(-10, ty, w) - Math.sin(u * Math.PI) * 60, u * 5, 0.9, e.k, 0.5);
    void env;
  },
};
FXP.events.crwCollect = (e, G) => {
  Effects.spawn('crwRockFly', { x0: e.x0, k: e.k, view: G.views[e.slot] });
  Effects.spawn('crwPool', { x: e.x0, w: 46, life: 0.4 });
  Particles.burst(PT.DUST, e.x0, -4, 6, { dir: -90, spread: 120, speed: 240, size: 12, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
  Sound.sfx('crwRip', 0.55);
};
FXP.events.crwCross = (e, G) => {
  Effects.spawn('crwPool', { x: e.x0, w: 80, life: 0.4 });
  Effects.spawn('crwPool', { x: e.x1, w: 90, life: 0.5 });
  void G;
};
FXP.events.crwDive = (e) => { Sound.sfx('crwCaw', 0.5); crwPlumes(e.px, e.py, 2, { speed: 180, size: 9, life: 1.1 }); };

// ---------- projéteis ----------
const CRW_SOUL_VIEWS = new WeakMap();
function crwBirdOf(P) {
  let b = CRW_SOUL_VIEWS.get(P);
  if (!b) { b = { bird: new CrwBird(1.24) }; CRW_SOUL_VIEWS.set(P, b); }
  return b;
}
PROJ.crwSoul.draw = (ctx, P, x, y, G0) => {
  const b = crwBirdOf(P);
  // sombra no chão, para ler onde ela está
  const h = clamp(1 + y / 600, 0.25, 1);
  ctx.fillStyle = `rgba(20,8,48,${0.3 * h})`; ctx.beginPath(); ctx.ellipse(x, 3, 54 * h, 7 * h, 0, 0, TAU); ctx.fill();
  // aviso do mergulho: a ave acende
  b.bird.draw(ctx, P.mode === 1 ? { rim: '#efe3ff' } : {});
  if (G0.frame % 7 === 0) crwPlumes(x, y, 1, { speed: 90, size: 8, life: 1.2 });
};
PROJ.crwBurst.draw = (ctx, P, x, y) => {
  const R = 70 + P.t * 18, k = P.t / P.life, n = 22, rr = rng(P.id * 7);
  ctx.save();
  ctx.globalAlpha = 1 - k * 0.5;
  ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rr() * 0.2, L = (40 + rr() * 60) * (1 - k * 0.3), bx = x + Math.cos(a) * R * 0.5, by = y + Math.sin(a) * R * 0.42, l = R * 0.5 + L;
    crwQuill(ctx, bx, by, a, l, 12); ctx.fillStyle = CRW_INK; ctx.fill(); ctx.strokeStyle = CRW_INK; ctx.lineWidth = 4; ctx.stroke();
    crwQuill(ctx, bx, by, a, l - 4, 8.6); ctx.fillStyle = i % 2 ? CRW_DARK : '#2a1458'; ctx.fill();
  }
  ctx.restore();
};
// o tentáculo: sai da mão de quem atirou e vai até a garra, que voa à frente
PROJ.crwClaw.draw = (ctx, P, x, y, G0) => {
  const look = CHAR_DEFS.crown.look, F = G0.M.fighters[P.owner], v = G0.views[P.owner], a = v && v.S ? v.S.hF : [F.x + P.face * 50, F.y - 110];
  ctx.save();
  drawCrwTendril(ctx, a, [x, y], G0.time, look, 14, 11, 10);
  drawCrwShadowHand(ctx, x, y, Math.atan2(P.vy, P.vx), 0.92, 0, G0.time, look);
  ctx.restore();
};
PROJ.crwRock.draw = (ctx, P, x, y, G0) => {
  ctx.save();
  // rastro de sombra atrás do destroço
  if (P.fly) {
    const d = Math.hypot(P.vx, P.vy) || 1, tx = x - P.vx / d * 90, ty = y - P.vy / d * 90;
    ctx.fillStyle = CRW_INK; taper(ctx, [[x, y], [lerp(x, tx, 0.5), lerp(y, ty, 0.5)], [tx, ty]], 34, 2); ctx.fill();
    ctx.fillStyle = CRW_DARK; taper(ctx, [[x, y], [lerp(x, tx, 0.5), lerp(y, ty, 0.5)], [tx, ty]], 24, 1); ctx.fill();
  } else if (G0.frame % 4 === 0) Particles.burst(PT.DUST, x, y + 12, 1, { dir: 90, spread: 60, speed: 90, size: 9, life: 0.4, alpha: 0.28, grow: 1.4, drag: 3, rgb: DUST_RGB });
  ctx.restore();
  drawCrwRock(ctx, x, y, P.t * (P.fly ? 0.26 : 0.1) * (P.face || 1), 1.2, P.k || 0, 0.8);
};
PROJ.crwSlab.draw = (ctx, P, x) => {
  const k = P.t / P.life, H = 100 * Math.min(1, k * 3) * (1 - k * k), W = 70;
  ctx.save();
  ctx.lineJoin = 'round';
  const pts = [[x - W / 2, 2], [x - W * 0.4, -H * 0.8], [x - W * 0.1, -H], [x + W * 0.3, -H * 0.84], [x + W / 2, 2]];
  ctx.fillStyle = '#3f3a4a'; ctx.strokeStyle = CRW_INK; ctx.lineWidth = 3.4;
  poly(ctx, pts); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6f6880'; poly(ctx, [pts[1], pts[2], pts[3], [x, -H * 0.6]]); ctx.closePath(); ctx.fill();
  ctx.restore();
};
PROJ.crwFeather.draw = (ctx, P, x, y) => {
  const a = Math.atan2(P.vy, P.vx), L = 56;
  const bx = x - Math.cos(a) * L * 0.5, by = y - Math.sin(a) * L * 0.5;
  ctx.save();
  ctx.fillStyle = CRW_INK; ctx.strokeStyle = CRW_INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  crwQuill(ctx, bx, by, a, L, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = CRW_DARK; crwQuill(ctx, bx, by, a, L - 3, 8.4); ctx.fill();
  ctx.strokeStyle = CRW_RIM; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * L * 0.9, by + Math.sin(a) * L * 0.9); ctx.stroke();
  ctx.restore();
};
