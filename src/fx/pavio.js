// The Ember Crucible — Hanabi, a Artífice da Pólvora: primitivas com contorno de tinta (#141218), impactos opacos,
// projéteis base (pavStar, pavAirStar, pavBloom), Crisântemo Real e eventos da mecânica O Pavio Aceso.
'use strict';

const pavK4 = () => typeof Kairos !== 'undefined';
const PAV_MAG_ARR = [255, 244, 184], PAV_SMOKE_ARR = [195, 188, 206];
const pavView = slot => (typeof G !== 'undefined' && G.views ? G.views[slot] : null);

if (pavK4()) {
  Kairos.defineKind('pavStar', T => {
    const g = new T.OctahedronGeometry(0.65, 0);
    g.scale(1, 1, 0.55);
    return g;
  });
}

Object.assign(PROJ_SFX, { pavStar: 'pavMortar', pavGrandStar: 'pavBloom', pavAirStar: 'pavMortar', pavBloom: 'pavBloom' });
Object.assign(MVFX_SFX, {
  pavSwingFx: ['pavStrike', 0.28], pavMuzzleFx: ['pavMortar', 0.68], pavRunSparks: ['pavHiss', 0.25],
  pavMuzzleUpFx: ['pavMortar', 0.65], pavKickSparks: ['pavPop', 0.32], pavSweepSparks: ['pavHiss', 0.35],
  pavPrimeFx: ['pavHiss', 0.38], pavRocketJetFx: ['pavWhistle', 0.55], pavRocketTrailFx: ['pavWhistle', 0.45],
  pavLaunchGroundFx: ['pavMortar', 0.65], pavInvertLandFx: ['pavBloom', 0.72],
});
Object.assign(ELEMENT_SFX, {
  pavPop: 'pavPop', pavSpark: 'pavCrackle', pavBlast: 'pavHeavy', pavChargeBoom: 'pavBloom',
  pavBloom0: 'pavBloom', pavBloom1: 'pavBloom', pavBloom2: 'pavCrackle', pavGrandPop: 'pavBloom',
});

// ---------- Primitivas com contorno escuro #141218 ----------
function pavInkPoly(ctx, pts, fill, w = 2.6, edge = PAV_INK) {
  if (!pts || pts.length < 3) return;
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge && w > 0) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}

function pavInkCircle(ctx, x, y, r, fill, w = 2.4, edge = PAV_INK) {
  if (r < 0.4) return;
  circle(ctx, x, y, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge && w > 0) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function pavCloudBlob(ctx, x, y, r, fill, hiFill, w = 2.6) {
  if (r < 2) return;
  const lobes = [[0, 0, 1], [-0.62, 0.14, 0.72], [0.64, 0.12, 0.74], [-0.28, -0.46, 0.68], [0.3, -0.42, 0.66]];
  ctx.fillStyle = PAV_INK;
  for (const [ox, oy, rk] of lobes) { circle(ctx, x + ox * r, y + oy * r, r * rk + w); ctx.fill(); }
  ctx.fillStyle = fill;
  for (const [ox, oy, rk] of lobes) { circle(ctx, x + ox * r, y + oy * r, r * rk); ctx.fill(); }
  if (hiFill) {
    ctx.fillStyle = hiFill;
    circle(ctx, x - r * 0.22, y - r * 0.34, r * 0.44); ctx.fill();
    circle(ctx, x + r * 0.28, y - r * 0.28, r * 0.38); ctx.fill();
  }
}

// ---------- Peças visuais base ----------
// Estrela de impacto opaca com contorno de tinta (lê em qualquer cenário, claro ou escuro)
FXD.pavImpactStar = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.045)), salt = pavSaltOf(e.salt || 0);
    const rr = rng(e.seed || 17), n = e.n || 10, R = (e.r || 48) * grow * (1 + k * 0.18);
    const lens = Array.from({ length: n }, () => 0.64 + rr() * 0.72);
    const drawLayer = (q, inner, col) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (e.rot || 0) + (i / n) * TAU, b = a + Math.PI / n;
        const rOut = R * lens[i] * q, rIn = R * inner * q;
        if (i === 0) ctx.moveTo(e.x + Math.cos(a) * rOut, e.y + Math.sin(a) * rOut);
        else ctx.lineTo(e.x + Math.cos(a) * rOut, e.y + Math.sin(a) * rOut);
        ctx.lineTo(e.x + Math.cos(b) * rIn, e.y + Math.sin(b) * rIn);
      }
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.6);
    drawLayer(1.16, 0.42, PAV_INK);
    drawLayer(1.0, 0.36, salt.hex);
    drawLayer(0.62 * (1 - k * 0.35), 0.42, '#fff4b8');
    drawLayer(0.32 * (1 - k * 0.5), 0.48, '#ffffff');
    ctx.restore();
  },
};

// Nuvem opaca de fumaça de pólvora com contorno #141218
FXD.pavSmokePuff = {
  layer: 'front', life: 0.46,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, k * 2.2));
    const r = (e.r || 24) * (0.55 + grow * 0.75) * (1 - k * 0.25);
    const x = e.x + (e.vx || 0) * age, y = e.y + (e.vy || -45) * age;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.2) * (e.alpha || 0.92);
    pavCloudBlob(ctx, x, y, r, e.fill || '#d9d2e4', e.hi || '#f7efe2', 2.4);
    ctx.restore();
  },
};

// Abertura de Crisântemo Real (exclusiva da mecânica O Pavio Aceso e de aberturas aéreas)
FXD.pavChrys = {
  layer: 'front', life: 0.56,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), salt = pavSaltOf(e.salt || 0);
    const rays = e.rays || 18, R = (e.r || 115) * Ease.o(Math.min(1, k * 1.65));
    const fade = 1 - k * k;
    ctx.save();
    ctx.lineCap = 'round';
    if (k < 0.45) pavGlow(ctx, x, y, R * 0.75, '255,244,184', (1 - k / 0.45) * 0.85);
    pavGlow(ctx, x, y, R * 1.15, salt.rgb, fade * 0.55);

    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU + (e.rot || 0) + (i % 2) * 0.08;
      const lenK = i % 2 ? 0.72 : 1.0;
      const r0 = R * lenK * Math.max(0, k * 0.9 - 0.25), r1 = R * lenK;
      const drop0 = k * k * 24 * (r0 / Math.max(1, R)), drop1 = k * k * 34 * lenK;
      const x0 = x + Math.cos(a) * r0, y0 = y + Math.sin(a) * r0 + drop0;
      const x1 = x + Math.cos(a) * r1, y1 = y + Math.sin(a) * r1 + drop1;

      ctx.globalAlpha = fade * 0.94;
      ctx.strokeStyle = PAV_INK;
      ctx.lineWidth = ((e.w || 3.6) + 2.4) * (1 - k * 0.45);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = i % 3 === 0 ? '#fff4b8' : salt.hex;
      ctx.lineWidth = (e.w || 3.6) * (1 - k * 0.55);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();

      pavInkCircle(ctx, x1, y1, (3.6 - k * 1.8) * (e.starK || 1), '#ffffff', 1.4);
      if (e.crackle && k > 0.32 && (i + ((age * 30) | 0)) % 3 === 0) {
        pavStar(ctx, x1, y1, 6.2 * (1 - k * 0.4), 4, 0.32, salt.hi, age * 12 + i);
      }
    }
    ctx.restore();
  },
};

// Fagulhas chispando com estrelas vivas contornadas
FXD.pavSparks = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, salt = pavSaltOf(e.salt || 0);
    const dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 150) * DEG;
    const g = e.grav !== undefined ? e.grav : 1200;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 420) * (0.35 + rr() * 0.65);
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      const x = e.x + vx * age, y = Math.min(-2, e.y + vy * age + 0.5 * g * age * age);
      const k = age / e.life, sz = (e.size || 4.4) * (1 - k * 0.6);
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = sz * 0.9 + 1.6;
      poly(ctx, [[x, y], [x - vx * 0.026, y - (vy + g * age) * 0.026]]); ctx.stroke();
      ctx.strokeStyle = i % 2 ? salt.hex : '#fff4b8'; ctx.lineWidth = sz * 0.68;
      poly(ctx, [[x, y], [x - vx * 0.026, y - (vy + g * age) * 0.026]]); ctx.stroke();
      pavStar(ctx, x, y, sz * 1.2, 4, 0.34, '#ffffff', age * 14 + i);
    }
    ctx.restore();
  },
};

// Rótulo flutuante no mundo
FXD.pavTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.save();
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 23}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = PAV_INK; ctx.strokeText(e.text, x, y - k * 28);
    ctx.fillStyle = e.color || '#fff4b8'; ctx.fillText(e.text, x, y - k * 28);
    ctx.restore();
  },
};

// ---------- Ajudas ----------
const pavSmoke = (x, y, n = 5, speed = 180) => {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 160, speed, size: 15, life: 0.55, alpha: 0.34, grow: 1.7, drag: 3.2, rgb: PAV_SMOKE_ARR });
};
const pavSparks = (x, y, n, salt = 0, o = {}) => {
  Effects.spawn('pavSparks', Object.assign({ x, y, n, salt, life: 0.5 }, o));
};
const pavTag = (x, y, text, color, size = 24) => Effects.spawn('pavTag', { p: [x, y], text, color, size, life: 0.95 });
const pavTipOf = (F, view) => (view && view.S && view.S.tip ? view.S.tip.slice() : [F.x + F.face * 72, F.y - 98]);
const pavFootOf = (F, view) => (view && view.S && view.S.fF ? view.S.fF.slice() : [F.x + F.face * 44, F.y - 36]);

// ---------- Impactos ----------
function pavHitCore(x, y, dir, dmg, saltIdx, s, big = 0) {
  const salt = pavSaltOf(saltIdx);
  Effects.spawn('pavImpactStar', { x, y, r: 42 * s, salt: saltIdx, n: 8 + Math.round(s * 2), rot: dir > 0 ? 0.15 : 2.9 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  pavSparks(x, y, Math.round(6 + s * 5), saltIdx, { dir: dir > 0 ? -35 : -145, spread: 130, speed: 440 * s });
  if (big >= 2) {
    if (pavK4()) {
      Kairos.impactFrame(2, { ink: [20, 16, 26], paper: [255, 246, 214] });
      Kairos.shot('slam', { dir });
      Kairos.wave(x, y, { amp: 22, r: 340, life: 0.34 });
    }
    Effects.spawn('pavSmokePuff', { x: x - dir * 18, y: y - 10, r: 28, vx: -dir * 70, vy: -50 });
    Camera.shake(11, 0.3);
  }
}

Object.assign(FXP.hitTypes, {
  pavPop: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 0, 0.9 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60, w: 3.5, color: '255,244,184', life: 0.16 });
  },
  pavSpark: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 2, 1.05 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 72, w: 4, color: '196,92,255', life: 0.18 });
  },
  pavBlast: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 0, 1.28 + big * 0.25, big);
    Effects.spawn('pavSmokePuff', { x, y: y - 8, r: 24, vx: dir * 60, vy: -45 });
    pavSmoke(x, y, 6, 220);
    if (pavK4() && big) {
      Kairos.light(x, y, [255, 190, 110], 260, 0.25, 0.6);
      Kairos.debris('pavStar', x, y, 4, { speed: 520, size: 7, spread: 240, color: 0xff3b5c, life: 0.9 });
    }
    if (big) Camera.shake(6 + big * 3, 0.2);
  },
  pavBloom0: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 0, 1.35, big);
    Effects.spawn('pavChrys', { p: [x, y], r: 148, rays: 22, salt: 0, life: 0.58, w: 4, starK: 1.25 });
    if (pavK4()) { Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); Kairos.light(x, y, [255, 59, 92], 300, 0.35, 0.7); }
    Camera.shake(8, 0.24);
  },
  pavBloom1: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 1, 1.35, big);
    Effects.spawn('pavChrys', { p: [x, y], r: 178, rays: 24, salt: 1, life: 0.6, w: 4, starK: 1.25 });
    if (pavK4()) { Kairos.wave(x, y, { amp: 18, r: 320, life: 0.32 }); Kairos.light(x, y, [44, 232, 162], 320, 0.35, 0.7); }
    Camera.shake(8, 0.24);
  },
  pavBloom2: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 2, 1.0 + big * 0.2, big);
    Effects.spawn('pavChrys', { p: [x, y], r: 98, rays: 14, salt: 2, crackle: true, life: 0.38 });
    if (pavK4() && big) Kairos.light(x, y, [196, 92, 255], 260, 0.25, 0.6);
  },
  // Impacto final limpo dos combos fluidos (não sobrepõe pavChrys às 10 peças únicas!)
  pavGrandPop: (x, y, dir, big, dmg) => {
    pavHitCore(x, y, dir, dmg, 1, 1.55, Math.max(2, big));
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 155, w: 7, color: '255,244,184', life: 0.26 });
    pavSmoke(x, y, 8, 260);
    if (pavK4()) Kairos.debris('pavStar', x, y, 7, { speed: 680, size: 8, spread: 260, color: 0xffe596, life: 1.1 });
  },
});

// ---------- Desenho dos Projéteis Base ----------
function pavDrawStarProj(ctx, P, x, y) {
  const salt = pavSaltOf(P.salt || 0), ang = Math.atan2(P.vy || 0, P.vx || 1);
  ctx.save();
  pavGlow(ctx, x, y, 38, salt.rgb, 0.78);
  ctx.translate(x, y); ctx.rotate(ang);
  // Cauda de chama e fumaça com contorno de tinta
  pavInkPoly(ctx, [[-54, 0], [-10, -11], [10, 0], [-10, 11]], salt.hex, 2.2);
  pavInkPoly(ctx, [[-34, 0], [-6, -5.5], [8, 0], [-6, 5.5]], '#fff4b8', 0);
  // Esfera de bomba-estrela (tama) de laca e latão
  pavInkCircle(ctx, 0, 0, 14, salt.hex, 2.6);
  ctx.strokeStyle = '#ffe596'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 13); ctx.stroke();
  pavStar(ctx, 0, 0, 13.5, 6, 0.42, '#fff4b8', (P.t || 0) * 0.35);
  ctx.restore();
}
PROJ.pavStar.draw = pavDrawStarProj;
PROJ.pavAirStar.draw = pavDrawStarProj;

PROJ.pavBloom.draw = (ctx, P, x, y) => {
  const salt = pavSaltOf(P.salt || 0), k = clamp((P.t || 0) / Math.max(1, P.life), 0, 1);
  const R = (P.salt === 1 ? 155 : 120) * Ease.o(Math.min(1, k * 1.6));
  const rays = P.salt === 1 ? 24 : P.salt === 2 ? 18 : 20;
  ctx.save();
  pavGlow(ctx, x, y, R * 1.2, salt.rgb, (1 - k * 0.7) * 0.75);
  ctx.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * TAU + (P.salt === 2 ? Math.sin((P.t || 0) * 0.9 + i) * 0.14 : 0);
    const lenK = i % 2 ? 0.68 : 1.0;
    const r0 = R * lenK * 0.22 * k, r1 = R * lenK;
    const x0 = x + Math.cos(a) * r0, y0 = y + Math.sin(a) * r0;
    const x1 = x + Math.cos(a) * r1, y1 = y + Math.sin(a) * r1 + k * k * 22;
    ctx.globalAlpha = 1 - k * 0.65;
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6.4 - k * 2.4;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = i % 2 ? salt.hex : '#fff4b8'; ctx.lineWidth = 4.2 - k * 2.0;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    pavStar(ctx, x1, y1, 6.4 * (1 - k * 0.35), 4, 0.34, i % 2 ? '#ffffff' : salt.hi, (P.t || 0) * 0.3 + i);
  }
  ctx.restore();
};

// ---------- Efeitos de locomoção e movimentos base ----------
Object.assign(FXP.moves, {
  'frame.pavio'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    // Liga automaticamente a arte de pressão de carga do morteiro enquanto segura o botão!
    if (F.st === 'attack' && F.chargeT > 0 && !F.chargeDone) {
      if (ex && !ex.chargeFxOn) {
        ex.chargeFxOn = true;
        Effects.spawn('pavChargePress', { slot: F.slot, life: 1.8 });
      }
    } else if (ex) ex.chargeFxOn = false;

    if (F.pavLit === 1 && t % 6 === 0 && ex && ex.fuse.ready) {
      const raw = ex.fuse.pts, n = raw.length, idx = Math.min(n - 1, Math.round(clamp(F.pavFuse / 150, 0, 1) * (n - 1)));
      const p = raw[idx];
      Particles.burst(PT.STREAK, p[0], p[1], 2, { spread: 360, speed: 220, size: 2, life: 0.22, alpha: 0.9, rgb: PAV_MAG_ARR });
    }
    if (F.st === 'run' && t % 6 === 0) pavSmoke(F.x - F.face * 18, -6, 2, 150);
    if (F.anim === 'intro' && F.af === 2) {
      pavSparks(F.x - 140, -20, 14, 0, { speed: 520, spread: 120 });
      pavSmoke(F.x - 140, -10, 8, 240);
    }
    if (F.anim === 'victory' && F.af === 18) {
      Effects.spawn('pavChrys', { p: [F.x, -260], r: 155, rays: 22, salt: F.pavSalt || 0, life: 0.7 });
      Sound.sfx('pavBloom', 0.75);
    }
  },
  'land.pavio'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) pavSmoke(F.x, -4, 4, 180);
  },
  'jump.pavio'(F) { pavSparks(F.x, -8, 5, F.pavSalt || 0, { speed: 280 }); },
  'dash.pavio'(F) { pavSmoke(F.x - F.face * 20, -8, 4, 210); pavSparks(F.x - F.face * 16, -24, 5, F.pavSalt || 0, { speed: 300 }); },

  pavSwingFx(F, view) {
    const p = pavTipOf(F, view), salt = pavSaltOf(F.pavSalt || 0);
    Particles.burst(PT.STREAK, p[0], p[1], 4, { spread: 140, speed: 280, size: 2, life: 0.2, alpha: 0.85, rgb: salt.arr });
  },
  pavMuzzleFx(F, view) {
    const p = pavTipOf(F, view), salt = pavSaltOf(F.pavSalt || 0);
    Effects.spawn('pavSmokePuff', { x: p[0], y: p[1], r: 19, vx: F.face * 90, vy: -35 });
    pavSmoke(p[0], p[1], 5, 220);
    pavSparks(p[0], p[1], 9, F.pavSalt || 0, { dir: F.face > 0 ? -10 : -170, spread: 75, speed: 480 });
    Effects.spawn('ring', { p, r0: 6, r1: 72, w: 4, color: salt.rgb, life: 0.18 });
    if (view && view.extra && view.extra.recoil) view.extra.recoil();
  },
  pavMuzzleUpFx(F, view) {
    const p = pavTipOf(F, view);
    Effects.spawn('pavSmokePuff', { x: p[0], y: p[1] - 10, r: 20, vx: 0, vy: -95 });
    pavSparks(p[0], p[1], 10, F.pavSalt || 0, { dir: -85, spread: 65, speed: 520 });
    if (view && view.extra && view.extra.recoil) view.extra.recoil();
  },
  pavRunSparks(F) { pavSparks(F.x - F.face * 20, -8, 5, F.pavSalt || 0, { dir: F.face > 0 ? -150 : -30, spread: 50, speed: 320 }); },
  pavKickSparks(F, view) { const p = pavFootOf(F, view); pavSparks(p[0], p[1], 6, F.pavSalt || 0, { speed: 340 }); },
  pavSweepSparks(F) { pavSparks(F.x + F.face * 64, -8, 7, F.pavSalt || 0, { dir: F.face > 0 ? -25 : -155, spread: 70, speed: 360 }); },
  pavPrimeFx(F, view) {
    const p = pavTipOf(F, view);
    Effects.spawn('ring', { p, r0: 38, r1: 6, w: 3.5, color: '255,244,184', life: 0.14 });
  },
  pavRocketJetFx(F) {
    pavSmoke(F.x - F.face * 36, F.y - 70, 6, 260);
    pavSparks(F.x - F.face * 36, F.y - 70, 10, F.pavSalt || 0, { dir: F.face > 0 ? 175 : 5, spread: 45, speed: 540 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.32 });
  },
  pavLaunchGroundFx(F) {
    pavSmoke(F.x, -8, 8, 280);
    pavSparks(F.x, -10, 12, F.pavSalt || 0, { dir: -90, spread: 140, speed: 500 });
    Effects.spawn('ring', { p: [F.x, -6], r0: 12, r1: 100, w: 5, squash: 0.25, color: '255,244,184', life: 0.24 });
  },
  pavRocketTrailFx(F) { pavSparks(F.x, F.y - 40, 8, F.pavSalt || 0, { dir: 90, spread: 90, speed: 360 }); },
});

// ---------- Eventos da Mecânica ----------
Object.assign(FXP.events, {
  pavLight(e, G) {
    const F = G.M.fighters[e.slot], salt = pavSaltOf(e.salt || 0);
    pavTag(F.x, F.y - 245, 'PAVIO ACESO!', salt.hi, 25);
    pavSparks(F.x, F.y - 84, 12, e.salt || 0, { spread: 360, speed: 360 });
    Effects.spawn('ring', { p: [F.x, F.y - 88], r0: 14, r1: 115, w: 5, color: salt.rgb, life: 0.28 });
    if (pavK4()) Kairos.light(F.x, F.y - 95, salt.arr, 240, 0.35, 0.65);
    Sound.sfx('pavLight', 0.85);
  },
  pavFan(e, G) {
    const F = G.M.fighters[e.slot];
    pavSparks(F.x, F.y - 82, 5, F.pavSalt || 0, { spread: 360, speed: 280 });
    Sound.sfx('pavHiss', 0.45, { pitch: 1.25 });
  },
  pavBloomFire(e, G) {
    const F = G.M.fighters[e.slot], salt = pavSaltOf(e.salt || 0);
    pavTag(F.x, F.y - 255, `CRISÂNTEMO · ${salt.name}!`, salt.hi, 26);
    Sound.sfx('pavBloom', 0.95);
  },
  pavMisfire(e, G) {
    const F = G.M.fighters[e.slot];
    pavTag(F.x, F.y - 245, 'FALHA DE PÓLVORA!', '#ff8a7a', 24);
    Effects.spawn('pavSmokePuff', { x: F.x, y: F.y - 80, r: 30, fill: '#4e4858', hi: '#8c8499', vx: 0, vy: -40 });
    pavSmoke(F.x, F.y - 80, 12, 240);
    pavSparks(F.x, F.y - 80, 7, e.salt || 0, { spread: 360, speed: 220 });
    Sound.sfx('pavMisfire', 0.9);
  },
  pavSnip(e, G) {
    const F = G.M.fighters[e.slot];
    pavTag(F.x, F.y - 245, '+15 BARRA', '#fff4b8', 23);
    pavSmoke(F.x + F.face * 24, F.y - 88, 5, 160);
    Sound.sfx('pavSnip', 0.85);
  },
  pavSaltSwap(e, G) {
    const F = G.M.fighters[e.slot], salt = pavSaltOf(e.salt || 0);
    pavTag(F.x, F.y - 240, salt.name, salt.hex, 22);
    Effects.spawn('ring', { p: [F.x, F.y - 88], r0: 10, r1: 72, w: 3.5, color: salt.rgb, life: 0.22 });
    Sound.sfx('pavSalt', 0.8);
  },
  pavStarGround(e) {
    Effects.spawn('pavChrys', { p: [e.px, e.py - 18], r: 74, rays: 12, salt: e.salt || 0, life: 0.36 });
    pavSmoke(e.px, e.py, 4, 180);
  },
});
