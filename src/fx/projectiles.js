// Visual dos projéteis e entidades (a simulação só sabe posição e tempo de vida).
'use strict';

const ProjView = {
  seen: new Map(),
  reset() { this.seen.clear(); },
  // gatilhos visuais/sonoros que dependem do tempo de vida do projétil
  step(M) {
    const alive = new Set();
    for (const P of M.projectiles) {
      alive.add(P.id);
      let s = this.seen.get(P.id);
      if (!s) {
        s = { born: Effects.time };
        this.seen.set(P.id, s);
        if (P.type === 'iceSpikes') Effects.spawn('spikeLine', { pid: P.id, x0: P.x, dir: sgn(P.vx), speed: Math.abs(P.vx), life: P.life / 60 + 0.5, dur: P.life / 60 });
        if (P.type === 'iceWall') { Particles.burst(PT.SHARD, P.x, -10, 10, { dir: -90, spread: 120, speed: 420, size: 7, life: 1, drag: 0.4, grav: 1350, spin: 20 }); }
        if (P.type === 'skyStrike') Sound.sfx('charge', 0.5);
      }
      if (P.type === 'skyStrike' && P.t >= 26 && !s.struck) {
        s.struck = true;
        Effects.spawn('stmSky', { p: [P.x, 0], life: 0.4, w: 2.2 });
        Effects.spawn('ring', { p: [P.x, 0], r0: 10, r1: 220, squash: 0.16, w: 6, color: '255,240,170', life: 0.4 });
        Particles.burst(PT.SPARK, P.x, -6, 24, { dir: -90, spread: 170, speed: 800, size: 2.8, life: 0.45, drag: 4, grav: 900, rgb: [255, 236, 140] });
        Decals.scorch(P.x, 120);
        Decals.crack(P.x, 50, 6, 1);
        StageFX.flash = Math.max(StageFX.flash, 0.9);
        ScreenFX.doFlash(0.22, '255,250,220');
        Camera.shake(12, 0.4);
        Sound.sfx('thunder', 0.9);
      }
    }
    for (const id of [...this.seen.keys()]) if (!alive.has(id)) this.seen.delete(id);
  },
};

// linha de espinhos de gelo que irrompe ao longo do chão
FXD.spikeLine = {
  layer: 'back', life: 1,
  draw(ctx, e, age, env) {
    const P = env.M && env.M.projectiles.find(q => q.id === e.pid);
    if (P) e.front = P.x;
    const front = e.front !== undefined ? e.front : e.x0;
    const dist = Math.abs(front - e.x0);
    const rr = rng(e.seed);
    const gap = 38;
    const fade = age > e.dur ? Math.min(1, (age - e.dur) / 0.35) : 0;
    for (let i = 0; i * gap <= dist + 1; i++) {
      const x = e.x0 + e.dir * i * gap + (rr() - 0.5) * 10;
      const born = (i * gap) / e.speed;
      const a = age - born;
      if (a < 0) continue;
      const hh = 70 + rr() * 60 + Math.min(40, i * 4);
      const w = hh * (0.2 + rr() * 0.08);
      const lean = e.dir * hh * (0.15 + rr() * 0.2);
      const s = Ease.back(Math.min(1, a / 0.1)) * (1 - fade);
      if (s <= 0.01) continue;
      drawCrystal(ctx, x - w * 0.9, 0, hh * 0.45 * s, w * 0.5, -lean * 0.8 - 8, 1);
      drawCrystal(ctx, x + w * 0.8, 0, hh * 0.55 * s, w * 0.55, lean * 1.2 + 6, 1);
      drawCrystal(ctx, x, 0, hh * s, w, lean, 1);
    }
    if (fade > 0 && !e.shattered) {
      e.shattered = true;
      for (let i = 0; i * gap <= dist; i += 2) shards(e.x0 + e.dir * i * gap, -30, 3, -90, 360, 140, 6);
      Sound.sfx('shatter', 0.5);
    }
  },
};

function drawIceLance(ctx, x, y, dir, t) {
  const sz = 16;
  const trail = [];
  for (let i = 0; i < 9; i++) trail.push([x - dir * i * 16, y + Math.sin(t * 0.6 + i) * 1.5]);
  ctx.fillStyle = 'rgba(210,245,255,0.7)';
  taper(ctx, trail, sz * 0.95, 0.5); ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, sz * 2.4);
  g.addColorStop(0, 'rgba(200,245,255,0.7)');
  g.addColorStop(1, 'rgba(100,200,255,0)');
  ctx.fillStyle = g; circle(ctx, x, y, sz * 2.4); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  const pts = [[sz * 2.6, 0], [0, sz * 0.5], [-sz * 1.6, 0], [0, -sz * 0.5]].map(([px, py]) => [x + px * dir, y + py]);
  ctx.fillStyle = '#e6fbff';
  poly(ctx, pts); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2f93c7'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4;
  poly(ctx, [[x - dir * sz * 1.2, y], [x + dir * sz * 2.2, y]]); ctx.stroke();
}

function drawIceWall(ctx, P) {
  const rr = rng(P.id * 77 + 3);
  const g = Ease.back(Math.min(1, P.t / 8));
  const fade = Math.min(1, (P.life - P.t) / 18);
  const crystals = [];
  for (let i = 0; i < 8; i++) {
    const u = i / 7 - 0.5;
    crystals.push({ x: P.x + u * 84 + (rr() - 0.5) * 14, h: 186 * (0.5 + rr() * 0.3 + (0.5 - Math.abs(u)) * 0.45), w: 20 + rr() * 14, lean: u * 50 + (rr() - 0.5) * 20 });
  }
  crystals.sort((a, b) => a.h - b.h);
  for (const c of crystals) drawCrystal(ctx, c.x, 4, c.h * g, c.w, c.lean, 0.95 * fade);
  const cracks = (PROJ.iceWall.wallHp || 3) - P.hp;
  if (cracks > 0) {
    const r2 = rng(P.id * 13);
    ctx.strokeStyle = `rgba(255,255,255,${0.95 * fade})`; ctx.lineWidth = 2;
    for (let i = 0; i < cracks * 4; i++) {
      const cp = [P.x + (r2() - 0.5) * 50, -40 - r2() * 110];
      const ang = r2() * TAU, L = 25 + r2() * 45;
      poly(ctx, jagged(cp, [cp[0] + Math.cos(ang) * L, cp[1] + Math.sin(ang) * L], r2, 4, 6)); ctx.stroke();
    }
  }
}

function drawProjectiles(ctx, G, env) {
  const M = G.M, a = env.alpha;
  for (const P of M.projectiles) {
    const x = P.x - P.vx * DT * (1 - a), y = P.y - P.vy * DT * (1 - a);
    ctx.save();
    // projétil com desenho próprio (PROJ.<tipo>.draw) manda nele, mesmo que tenha um caso abaixo
    switch (PROJ[P.type] && PROJ[P.type].draw ? '' : P.type) {
      case 'iceLance': drawIceLance(ctx, x, y, sgn(P.vx), G.frame); break;
      case 'iceShards': {
        const dir = sgn(P.vx);
        for (let i = 0; i < 3; i++) {
          ctx.save(); ctx.translate(x - dir * i * 18, y - i * 12); ctx.rotate(dir > 0 ? 0.78 : Math.PI - 0.78);
          drawIceLance(ctx, 0, 0, 1, G.frame + i); ctx.restore();
        }
        break;
      }
      case 'iceWall': drawIceWall(ctx, P); break;
      case 'skyStrike':
        if (P.t < 26) {
          const k = P.t / 26;
          ctx.globalCompositeOperation = 'lighter';
          const R = 60 + k * 40;
          const g = ctx.createRadialGradient(P.x, 0, 0, P.x, 0, R);
          g.addColorStop(0, `rgba(255,240,170,${0.3 + k * 0.4})`);
          g.addColorStop(1, 'rgba(160,120,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.ellipse(P.x, 0, R, R * 0.22, 0, 0, TAU); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
          if (P.t % 4 < 2) drawElectric(ctx, jagged([P.x - 40, -4], [P.x + 40, -6], rng(P.t), 5, 10), 0.7, 0.7);
        }
        break;
      case 'boltDown': {
        const rr = rng(G.frame >> 1);
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(x, y, 0, x, y, 40);
        g.addColorStop(0, 'rgba(255,250,200,0.9)');
        g.addColorStop(1, 'rgba(160,120,255,0)');
        ctx.fillStyle = g; circle(ctx, x, y, 40); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 3; i++) {
          const ang = rr() * TAU;
          drawElectric(ctx, jagged([x, y], [x + Math.cos(ang) * 34, y + Math.sin(ang) * 34], rr, 4, 8), 0.9, 0.7);
        }
        drawElectric(ctx, jagged([x - P.vx * 0.06, y - P.vy * 0.06], [x, y], rr, 5, 8), 0.9, 1);
        break;
      }
      case 'stormShock': {
        const r = 60 + P.t * 14, k = P.t / P.life;
        ctx.strokeStyle = `rgba(255,236,140,${1 - k})`;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(P.x, 0, r, r * 0.16, 0, 0, TAU); ctx.stroke();
        const rr = rng(P.id + P.t);
        for (let i = 0; i < 3; i++) {
          const sx = P.x + (rr() - 0.5) * r * 2;
          drawElectric(ctx, jagged([sx, 0], [sx + (rr() - 0.5) * 40, -30 - rr() * 40], rr, 4, 8), 1 - k, 0.7);
        }
        break;
      }
      default: {
        // projéteis de outros personagens desenham a si mesmos
        const draw = PROJ[P.type] && PROJ[P.type].draw;
        if (draw) draw(ctx, P, x, y, G, env);
      }
    }
    ctx.restore();
  }
}
