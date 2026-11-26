// Mestre do Traço — os projéteis e os oito ideogramas, cada um com desenho próprio, sempre em nanquim opaco, um halo de papel e no
// máximo um toque de vermelhão: fogo em línguas pretas com o coração vermelho, a montanha em aguada de sumi-ê, a enxurrada que corre
// pelo chão, raízes a pincel, o raio riscado de um traço até o oponente, o crescente, a porta com folhas que batem, o fantasma.
'use strict';

const TRC_MOUNT_PEAKS = [[-1, 0], [-0.74, -0.42], [-0.5, -0.34], [-0.2, -0.96], [0.06, -0.62], [0.28, -0.82], [0.62, -0.36], [0.8, -0.44], [1, 0]];

// ---------- respingo ----------
PROJ.trcSpatter.draw = (ctx, P, x, y, G) => {
  const f = sgn(P.vx) || 1, dry = P.o.dry;
  ctx.save();
  ctx.translate(x, y); ctx.scale(f, 1);
  ctx.fillStyle = TRC_PAPER;
  ctx.beginPath(); ctx.ellipse(0, 0, dry ? 19 : 30, dry ? 11 : 19, 0, 0, TAU); ctx.fill();
  trcBlot(ctx, 0, 0, dry ? 13 : 22, P.id + (G.frame >> 2) % 3, TRC_INK, 1.35, 0.78);
  // gotas soltas atrás, formando o rastro
  ctx.fillStyle = TRC_INK;
  for (let i = 1; i < 6; i++) {
    const wob = Math.sin(P.t * 0.5 + i * 1.8) * 6;
    circle(ctx, -i * 16, wob, Math.max(1, (dry ? 3.4 : 6) - i * 0.8)); ctx.fill();
  }
  ctx.restore();
};
PROJ.trcBlot.draw = (ctx, P, x, y, G) => {
  const k = P.t / P.life;
  ctx.save();
  ctx.globalAlpha = 1 - k * k;
  ctx.translate(x, -6); ctx.scale(1, 0.42);
  ctx.fillStyle = TRC_PAPER; circle(ctx, 0, 0, 60 + k * 26); ctx.fill();
  trcBlot(ctx, 0, 0, 46 + k * 24, P.id, '#3c3a3b', 1.2, 1);
  ctx.restore();
  void G; void y;
};
PROJ.trcSplash.draw = (ctx, P, x) => {
  const r = 50 + P.t * 14, a = 1 - P.t / P.life, x1 = x + P.face * r, h = 40 + Math.sin(P.t / P.life * Math.PI) * 44;
  ctx.save();
  ctx.globalAlpha = a;
  const pts = catmullPts([[x, -3], [lerp(x, x1, 0.55), -h * 0.7], [lerp(x, x1, 0.85), -h], [x1, -8]], 4);
  trcBrush(ctx, pts, { w: 22, col: TRC_INK, dry: 0.5, seed: P.id, start: 0.4, end: 0.16, peak: 0.4, strips: 5, step: 10, halo: 3, haloCol: TRC_HALO });
  ctx.fillStyle = TRC_INK;
  for (let i = 0; i < 4; i++) { circle(ctx, lerp(x, x1, 0.4 + i * 0.2), -h * (0.9 + (i % 2) * 0.5), 4 - i * 0.5); ctx.fill(); }
  ctx.restore();
};

// ---------- 火 ----------
function trcTongue(ctx, x, w, h, sway, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x - w, 2);
  ctx.quadraticCurveTo(x - w * 1.1 + sway * 0.3, -h * 0.5, x - w * 0.2 + sway, -h * 0.72);
  ctx.quadraticCurveTo(x + sway * 1.4, -h * 0.9, x + sway * 0.5, -h);
  ctx.quadraticCurveTo(x + w * 0.6 + sway * 0.8, -h * 0.66, x + w * 0.95 + sway * 0.4, -h * 0.34);
  ctx.quadraticCurveTo(x + w * 1.1, -h * 0.12, x + w, 2);
  ctx.closePath(); ctx.fill();
}
PROJ.trcFlame.draw = (ctx, P, x, y, G) => {
  const d = P.o.delay, t = P.t - d, up = clamp(t / 10, 0, 1), end = clamp((P.life - P.t) / 14, 0, 1);
  if (t < 0) { ctx.save(); ctx.translate(x, -3); ctx.scale(1, 0.3); ctx.fillStyle = TRC_RED; circle(ctx, 0, 0, 16); ctx.fill(); ctx.restore(); return; }
  const box = PROJ.trcFlame.box(P), H = -box[1];
  ctx.save();
  ctx.translate(x, 0);
  const T = G.frame * 0.3 + P.id;
  const sets = [[TRC_PAPER, 1.18, 1.05], [TRC_INK, 1, 1], [TRC_RED_DARK, 0.56, 0.68], [TRC_RED, 0.32, 0.44]];
  for (const [col, wk, hk] of sets) {
    for (let i = -1; i <= 1; i++) {
      const hh = H * hk * up * end * (1 - Math.abs(i) * 0.26) * (0.92 + Math.sin(T + i * 2) * 0.1);
      trcTongue(ctx, i * 26 * wk, 30 * wk, hh, Math.sin(T * 1.2 + i * 1.7) * 18, col);
    }
  }
  // fagulhas de tinta soltas
  ctx.fillStyle = TRC_INK;
  for (let i = 0; i < 6; i++) {
    const ph = (P.t * 0.03 + i * 0.17) % 1;
    circle(ctx, Math.sin(i * 2.4 + P.t * 0.1) * 44, -H * up * end * (0.55 + ph * 0.7), 3.4 * (1 - ph)); ctx.fill();
  }
  ctx.restore();
  void y;
};

// ---------- 山 ----------
PROJ.trcMount.draw = (ctx, P, x) => {
  const box = PROJ.trcMount.box(P), H = -box[1], w = P.o.w * 1.35, k = clamp((P.life - P.t) / 20, 0, 1);
  if (H < 2) return;
  ctx.save();
  ctx.translate(x, 2);
  ctx.globalAlpha = k;
  const pk = TRC_MOUNT_PEAKS.map(p => [p[0] * w, p[1] * H * 1.02]);
  // halo de papel, aguada em duas camadas e as cristas a pincel
  trcPoly(ctx, TRC_MOUNT_PEAKS.map(p => [p[0] * (w + 9), p[1] * (H + 9) + 3]), TRC_PAPER, null);
  trcPoly(ctx, pk, '#8c8880', null);
  trcPoly(ctx, TRC_MOUNT_PEAKS.map(p => [p[0] * w * 0.86, p[1] * H * 0.72 + (1 - Math.abs(p[0])) * -8]), '#4c4947', null);
  trcPoly(ctx, TRC_MOUNT_PEAKS.map(p => [p[0] * w * 0.6 + 8, p[1] * H * 0.4]), '#1e1c1c', null);
  const seed = P.id * 7;
  trcBrush(ctx, pk.slice(0, 4), { w: 13, col: TRC_INK, dry: 0.36, seed, start: 0.5, end: 0.8, peak: 0.6, strips: 4, step: 10 });
  trcBrush(ctx, pk.slice(3, 9), { w: 15, col: TRC_INK, dry: 0.44, seed: seed + 2, start: 0.9, end: 0.3, peak: 0.1, strips: 5, step: 10 });
  // rugas de pedra e o 山 em vermelho: o carimbo de quem assinou
  ctx.strokeStyle = TRC_INK; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const px = (i - 2) * w * 0.3, py = -H * (0.2 + (i % 3) * 0.14);
    ctx.lineWidth = 3;
    poly(ctx, [[px, py], [px + 12, py + 22], [px - 4, py + 40]]); ctx.stroke();
  }
  trcDrawGlyph(ctx, 'mount', 0, -H * 0.3, 22, { col: TRC_RED, w: 6, seed: 3, strips: 2 });
  // rachaduras conforme apanha
  const cracks = 7 - P.hp;
  if (cracks > 3) {
    ctx.strokeStyle = TRC_PAPER; ctx.lineWidth = 2.4;
    for (let i = 0; i < (cracks - 3) * 3; i++) {
      const cx = (trcHash(i, 1, seed) - 0.5) * w * 1.3, cy = -H * trcHash(i, 2, seed) * 0.72;
      poly(ctx, [[cx, cy], [cx + 16, cy + 14], [cx + 8, cy + 30]]); ctx.stroke();
    }
  }
  ctx.restore();
};
PROJ.trcMount.wallFx = (e) => {
  Particles.burst(PT.DEBRIS, e.px, e.py, 8, { dir: -90, spread: 150, speed: 420, size: 7, life: 1, drag: 0.4, grav: 1500, spin: 14, rgb: [30, 28, 28] });
  Effects.spawn('trcSplat', { p: [e.px, e.py], size: 40, spikes: 7, color: '#4c4947', drops: 3, life: 0.16 });
  Sound.sfx('trcStone', 0.7);
};

// ---------- 水 ----------
PROJ.trcFlood.draw = (ctx, P, x, y, G) => {
  const d = P.o.delay, on = P.t > d;
  if (!on) {
    // o traço escorre até o chão: fio vertical antes da enxurrada
    const k = P.t / Math.max(1, d), y0 = P.o.drop;
    trcBrush(ctx, [[x, y0], [x, lerp(y0, -3, k)]], { w: 10, col: TRC_INK, dry: 0.1, seed: P.id, start: 0.6, end: 1, peak: 0.7, strips: 2, step: 12, halo: 2, haloCol: TRC_HALO });
    return;
  }
  if (P.o.tf !== (G.frame >> 2)) { P.o.tf = G.frame >> 2; Decals.scorch(x - P.face * 50, 22, '14,12,13', 0.55); }
  const f = P.face, h = 68 + Math.sin(P.t * 0.3) * 10, a = clamp((P.life - P.t) / 10, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, 2); ctx.scale(f, 1);
  const crest = [[-120, 0], [-96, -12], [-70, -20], [-44, -h * 0.74], [-10, -h], [24, -h * 0.94], [46, -h * 0.58], [34, -h * 0.34], [58, -6], [70, 0]];
  trcPoly(ctx, crest.map(p => [p[0] * 1.07, p[1] * 1.12 + 3]), TRC_PAPER, null);
  trcPoly(ctx, crest, TRC_INK, null);
  // a crista que enrola e o rastro raso
  trcBrush(ctx, [[-24, -h * 0.82], [8, -h * 1.1], [36, -h * 0.84]], { w: 8, col: TRC_PAPER, dry: 0.5, seed: P.id, start: 0.4, end: 0.3, peak: 0.5, strips: 3, step: 6 });
  ctx.fillStyle = TRC_INK;
  for (let i = 0; i < 6; i++) { const ph = (P.t * 0.05 + i * 0.2) % 1; circle(ctx, 10 + i * 8 + ph * 26, -h * 0.9 - ph * 30 + ph * ph * 40, 3.4 * (1 - ph)); ctx.fill(); }
  ctx.restore();
};
// ---------- 木 ----------
function trcRootBranch(ctx, x0, y0, x1, y1, w, seed, k) {
  if (k <= 0) return;
  const mx = lerp(x0, x1, 0.5) + (trcHash(seed, 1, 3) - 0.5) * 50, my = lerp(y0, y1, 0.5) + (trcHash(seed, 2, 3) - 0.5) * 18;
  trcBrush(ctx, catmullPts([[x0, y0], [mx, my], [x1, y1]], 4), { w, col: '#17120e', dry: 0.25, seed, start: 1, end: 0.25, peak: 0.05, strips: 3, step: 8, upto: k, halo: 2, haloCol: TRC_HALO });
}
PROJ.trcRoot.draw = (ctx, P, x) => {
  const t = P.t, crawl = clamp(t / TRC_ROOT_RISE, 0, 1), rise = clamp((t - TRC_ROOT_RISE + 4) / 7, 0, 1), end = clamp((P.life - t) / 12, 0, 1);
  // rastejam do traço até aqui, rente ao chão
  trcRootBranch(ctx, P.o.from, -4, lerp(P.o.from, x, crawl), -4, 13, P.id, 1);
  trcRootBranch(ctx, P.o.from, -4, lerp(P.o.from, x, crawl * 0.8), -3, 8, P.id + 1, 1);
  if (rise <= 0) return;
  ctx.save();
  ctx.globalAlpha = end;
  for (let i = 0; i < 5; i++) {
    const u = i / 4 - 0.5, h = (86 + (i % 2) * 42) * rise;
    trcRootBranch(ctx, x + u * 50, -2, x + u * 22 + Math.sin(i * 2.1) * 22, -h, 15 - Math.abs(u) * 8, P.id + i * 3, 1);
    trcRootBranch(ctx, x + u * 26, -h * 0.5, x + u * 74, -h * 0.82, 7, P.id + i * 5, rise);
  }
  ctx.restore();
};
FXD.trcRootHold = {
  life: 1.2,
  draw(ctx, e, age, env) {
    const D = env.M.fighters[e.target];
    if (D.st !== 'hitstun' && age > 0.2) e.life = Math.min(e.life, age + 0.15);
    const up = Math.min(1, age / 0.1), x = D.x, T = env.time;
    for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1, h = (42 + i * 26) * up, pts = [];
      for (let k = 0; k <= 7; k++) {
        const u = k / 7, a = u * 7 + i * 1.4;
        pts.push([x + side * 8 + Math.cos(a) * (26 - u * 6), -2 - h * u + Math.sin(T * 7 + i) * 0.8]);
      }
      trcBrush(ctx, pts, { w: 9 - i, col: '#17120e', dry: 0.2, seed: 11 + i, start: 1, end: 0.4, peak: 0.05, strips: 2, step: 6, halo: 1.6, haloCol: TRC_HALO });
    }
  },
};

// ---------- 雷 ----------
PROJ.trcBolt.draw = (ctx, P, x, y, G) => {
  // o aviso: uma linha riscando do traço até o alvo, cada vez mais escura; no chão, um círculo que aperta
  const d = P.o.delay, k = clamp(P.t / d, 0, 1);
  if (P.t >= d) return;
  ctx.save();
  ctx.strokeStyle = `rgba(200,40,30,${0.25 + k * 0.6})`; ctx.lineWidth = 2 + k * 2; ctx.lineCap = 'round';
  ctx.setLineDash([8, 10]);
  poly(ctx, [[P.o.fx, P.o.fy], [x, y - 90]]); ctx.stroke();
  ctx.setLineDash([]);
  ctx.translate(x, -3); ctx.scale(1, 0.26);
  ctx.strokeStyle = TRC_INK; ctx.lineWidth = 6;
  circle(ctx, 0, 0, 80 * (1 - k * 0.7)); ctx.stroke();
  ctx.strokeStyle = TRC_RED; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.restore();
  void G;
};
FXD.trcBoltStrike = {
  life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed + Math.floor(age * 40));
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    const a = [e.fx, e.fy], b = [e.px, e.py];
    const pts = jagged(a, b, rr, 9, 46);
    trcBrush(ctx, pts, { w: 19, col: TRC_INK, dry: 0.24, seed: e.seed, start: 1, end: 0.6, peak: 0.1, strips: 5, step: 12, halo: 5, haloCol: 'rgba(236,229,210,0.95)' });
    ctx.strokeStyle = TRC_RED; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    poly(ctx, pts); ctx.stroke();
    for (let i = 2; i < 7; i += 2) {
      const p = pts[i], q = [p[0] + (rr() - 0.5) * 120, p[1] + 20 + rr() * 80];
      trcBrush(ctx, jagged(p, q, rr, 4, 16), { w: 8, col: TRC_INK, dry: 0.3, seed: e.seed + i, start: 1, end: 0.2, peak: 0.05, strips: 2, step: 10 });
    }
  },
};

// ---------- 月 ----------
PROJ.trcMoon.draw = (ctx, P, x, y, G) => {
  const r = P.o.r, a = G.frame * 0.36 * (P.face || 1), f = sgn(P.vx) || 1;
  ctx.save();
  // rastro curvo
  ctx.translate(x, y);
  const crescent = (R, thin) => {
    ctx.beginPath();
    ctx.arc(0, 0, R, -1.22, 1.22);
    ctx.quadraticCurveTo(R * thin, 0, Math.cos(-1.22) * R, Math.sin(-1.22) * R);
    ctx.closePath();
  };
  for (let i = 3; i >= 1; i--) {
    ctx.save();
    ctx.globalAlpha = 0.22 - i * 0.05;
    ctx.translate(-f * i * 18, 0); ctx.rotate(a - i * 0.3 * f);
    crescent(r, 0.34); ctx.fillStyle = TRC_INK; ctx.fill();
    ctx.restore();
  }
  ctx.rotate(a);
  crescent(r * 1.14, 0.28); ctx.fillStyle = TRC_PAPER; ctx.fill();
  crescent(r, 0.36); ctx.fillStyle = TRC_INK; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = TRC_RED;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.84, -0.9, 0.9); ctx.stroke();
  ctx.restore();
};

// ---------- 門 ----------
PROJ.trcDoor.draw = (ctx, P, x) => {
  // as duas folhas batem: abrem de dentro para fora, de uma vez
  const k = clamp(P.t / 8, 0, 1), s = Ease.back(k), a = clamp((P.life - P.t) / 8, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  for (const side of [-1, 1]) {
    const w = 58 * s, x0 = x + side * 52, x1 = x0 + side * w;
    trcPoly(ctx, [[x0, -206], [x1, -192], [x1, -6], [x0, -2]], TRC_PAPER, TRC_INK, 5);
    ctx.strokeStyle = TRC_INK; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { poly(ctx, [[x0, -2 - i * 50], [x1, -6 - i * 46]]); ctx.stroke(); }
    ctx.fillStyle = TRC_RED; circle(ctx, lerp(x0, x1, 0.74), -96, 5); ctx.fill();
  }
  ctx.restore();
};

// ---------- 鬼 ----------
PROJ.trcGhost.draw = (ctx, P, x, y, G) => {
  const T = G.frame * 0.12 + P.id, born = clamp((P.t - P.o.delay) / 22, 0, 1), f = P.face || 1, fade = clamp((P.life - P.t) / 20, 0, 1);
  if (born <= 0.01) return;
  P.o.tail = P.o.tail || [];
  const tail = P.o.tail;
  if (G.frame !== P.o.tf) { P.o.tf = G.frame; tail.unshift([x, y]); if (tail.length > 18) tail.pop(); }
  ctx.save();
  ctx.globalAlpha = fade * born;
  // a cauda: o caminho de verdade, afinando em fiapos
  if (tail.length > 3) {
    for (let k = 0; k < 3; k++) {
      const pts = tail.map((p, i) => [p[0] + Math.sin(i * 0.8 + T * 2 + k * 2) * (i * 0.9), p[1] + 22 + k * 6 + Math.cos(i * 0.6 + T + k) * (i * 0.6)]);
      trcBrush(ctx, pts, { w: 26 - k * 6, col: TRC_INK, dry: 0.44, seed: P.id + k, start: 1, end: 0.08, peak: 0.05, strips: 3, step: 11, halo: k ? 0 : 3, haloCol: TRC_HALO });
    }
  }
  ctx.translate(x, y + Math.sin(T * 2) * 4); ctx.scale(f, 1);
  // a cabeça: gota de tinta com o halo de papel, boca aberta e dois buracos cor de papel
  const R = 40 * (0.6 + born * 0.4);
  const blob = (r) => { ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = r * (0.92 + Math.sin(a * 5 + T * 3) * 0.07), px = Math.cos(a) * q, py = Math.sin(a) * q * 1.18; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.closePath(); };
  blob(R + 5); ctx.fillStyle = TRC_PAPER; ctx.fill();
  blob(R); ctx.fillStyle = TRC_INK; ctx.fill();
  ctx.fillStyle = TRC_PAPER;
  ctx.beginPath(); ctx.ellipse(R * 0.1, -R * 0.26, R * 0.2, R * 0.28, 0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(R * 0.56, -R * 0.24, R * 0.15, R * 0.24, -0.2, 0, TAU); ctx.fill();
  const open = 0.4 + Math.sin(T * 1.5) * 0.16;
  ctx.beginPath(); ctx.ellipse(R * 0.36, R * 0.34, R * 0.2, R * open, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = TRC_RED;
  circle(ctx, R * 0.13, -R * 0.2, R * 0.05); ctx.fill();
  circle(ctx, R * 0.58, -R * 0.2, R * 0.04); ctx.fill();
  // braços que se estendem conforme chega perto
  ctx.restore();
};

// ---------- eventos ----------
Object.assign(FXP.events, {
  trcFlameNew(e) { Sound.sfx('trcFire', 0.9); Decals.scorch(e.px, 34, '30,20,18', 0.7); },
  trcMountNew(e) {
    Decals.crack(e.px, 60, 8, 3);
    Kairos.debris('trcSlab', e.px, -6, 12, { spread: 120, dir: -90, speed: 720, size: 12, colors: [0x4c4947, 0x1e1c1c, 0x8c8880], life: 1.4, z: 40, vz: 220, grav: 1600 });
    Kairos.wave(e.px, -6, { amp: 22, r: 340, life: 0.4 });
    Camera.shake(13, 0.36);
    Sound.sfx('trcMount', 1);
  },
  trcFloodNew(e) { Sound.sfx('trcWater', 0.9); Effects.spawn('trcSplat', { p: [e.px, Math.min(e.py, -10)], size: 24, spikes: 7, drops: 5, life: 0.2 }); },
  trcRootNew(e) { Sound.sfx('trcRoots', 0.8); Decals.crack(e.from, 24, 4, 0); },
  trcRootGrip(e, G) {
    Effects.spawn('trcRootHold', { target: e.target, life: e.t / 60 + 0.1, layer: 'mid' + e.target });
    Decals.crack(e.px, 44, 6, 2);
    void G;
  },
  trcBoltFire(e) {
    const py = e.py - 110;
    Effects.spawn('trcBoltStrike', { fx: e.fx, fy: e.fy, px: e.px, py, life: 0.26 });
    Effects.spawn('trcSplat', { p: [e.fx, e.fy], size: 36, spikes: 8, color: TRC_RED, halo: TRC_PAPER, drops: 3, life: 0.2 });
    Kairos.light(e.px, py, [200, 60, 40], 300, 0.2, 0.5);
    Sound.sfx('trcFork', 1);
    Camera.shake(6, 0.16);
  },
  trcMoonBack(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('trcSplat', { p: [e.px, e.py], size: 40, spikes: 7, drops: 8, life: 0.2 });
    Sound.sfx('trcWet', 0.6);
    void F;
  },
  trcGhostNew(e) {
    Effects.spawn('trcSplat', { p: [e.px, e.py], size: 34, spikes: 8, drops: 6, life: 0.2 });
    Sound.sfx('trcGhost', 0.9);
  },
});
Object.assign(PROJ_SFX, { trcMoon: 'trcMoonFly' });
