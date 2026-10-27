// Efeitos do Mestre do Gelo na locomoção e nos golpes novos: estilhaços no impulso, disco de gelo
// no pulo duplo, rastro de geada no dash, gelo na parede e explosões de gelo no chão.
'use strict';

Object.assign(PROJ_SFX, { iceBurst: 'iceRise', iceRoot: 'iceRise', iceVortex: 'iceForm' });

// disco de gelo que nasce sob os pés no pulo duplo e estilhaça
FXD.iceDisc = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const [x, y] = e.p, k = age / e.life;
    const grow = Ease.back(Math.min(1, age / 0.08)), w = 46 * grow;
    ctx.globalAlpha = 1 - Math.max(0, (k - 0.55) / 0.45);
    const g = ctx.createLinearGradient(x - w, y, x + w, y);
    g.addColorStop(0, 'rgba(200,240,255,0.5)'); g.addColorStop(0.5, 'rgba(240,252,255,0.95)'); g.addColorStop(1, 'rgba(200,240,255,0.5)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, w, 9 * grow, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3c9fd2'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,160,210,0.6)'; ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * w * 0.3, y - 6 * grow); ctx.lineTo(x + i * w * 0.36, y + 6 * grow); ctx.stroke(); }
  },
};

// mancha de gelo grudada na parede
FXD.wallFrost = {
  layer: 'back', life: 2.5,
  draw(ctx, e, age) {
    const [x, y] = e.p, fade = Math.min(1, (e.life - age) / 0.8), s = Math.min(1, age / 0.1);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 60 * s);
    g.addColorStop(0, `rgba(235,250,255,${0.8 * fade})`); g.addColorStop(1, 'rgba(160,225,250,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, 22 * s, 60 * s, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 4; i++) drawCrystal(ctx, x - e.side * 4, y + (i - 1.5) * 26, 26 * s * fade, 8, -e.side * (10 + i * 6), fade);
  },
};

Object.assign(FXP.moves, {
  'jump.ice'(F, view, e) {
    if (e.n === 1) { shards(F.x, -4, 8, -90, 420, 80, 6); frostPuff(F.x, -4, 5, 14); Decals.frost(F.x, 70); return; }
    const S = view.S, y = Math.max(S.fF[1], S.fB[1]) + 4;
    Effects.spawn('iceDisc', { p: [F.x, y] });
    shards(F.x, y, 10, 90, 300, 160, 6);
    Sound.sfx('iceForm', 0.7);
  },
  'land.ice'(F, view) {
    const h = view.S.hF;
    Effects.spawn('ring', { p: [h[0], 0], r0: 8, r1: 110, squash: 0.16, w: 4, color: '200,245,255', life: 0.35 });
    Decals.frost(h[0], 80);
  },
  'dash.ice'(F) {
    Decals.frost(F.x + F.face * 20, 60);
    shards(F.x, -6, 5, F.face > 0 ? 200 : -20, 300, 60, 5);
    Sound.sfx('ice', 0.4);
  },
  'airdash.ice'(F, view, dx) {
    const S = view.S;
    for (let i = 0; i < 6; i++) shards(S.hip[0] - dx * i * 20, S.hip[1] + (Math.random() - 0.5) * 30, 1, dx > 0 ? 180 : 0, 120, 60, 6);
    frostPuff(S.hip[0] - dx * 30, S.hip[1], 5, 16);
    Sound.sfx('iceForm', 0.5);
  },
  'wallGrab.ice'(F, view, e) {
    Effects.spawn('wallFrost', { p: [e.side * WALL_FACE, F.y - 130], side: e.side });
    Sound.sfx('freeze', 0.5);
  },
  'wallJump.ice'(F, view, e) {
    shards(e.side * WALL_FACE, F.y - 110, 12, e.side > 0 ? 180 : 0, 480, 120, 7);
    Sound.sfx('shatter', 0.5);
  },
  iceSkate(F) { Decals.frost(F.x, 50); frostPuff(F.x, -4, 4, 12); },
  iceStake(F, view) {
    Effects.spawn('charge', { follow: () => [view.S.hip[0], view.S.hip[1] + 60], life: 0.25, r: 70, n: 12, color: '200,245,255' });
  },
});

// explosão de gelo: cristais brotando do chão em leque
PROJ.iceBurst.draw = (ctx, P) => {
  const a = Math.min(1, P.t / 3), fade = Math.max(0, 1 - Math.max(0, P.t - 9) / 5);
  if (fade <= 0) return;
  const rr = rng(P.id * 31);
  const n = Math.round(P.r / 18);
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1 || 1)) * 2 - 1;
    const x = P.x + u * P.r * 0.85;
    const h = (110 - Math.abs(u) * 60 + rr() * 30) * Ease.back(a) * fade;
    drawCrystal(ctx, x, 0, h, 12 + rr() * 8, u * 40 + (rr() - 0.5) * 16, fade);
  }
  if (P.t === 1) { shards(P.x, -6, 14, -90, 560, 140, 8); frostPuff(P.x, -6, 8, 20); Decals.frost(P.x, P.r * 1.4); Camera.shake(6, 0.2); }
};

// vórtice gelado (← leve ×2): anéis de vento frio girando e flocos sugados para a palma
PROJ.iceVortex.draw = (ctx, P) => {
  const k = Math.min(1, P.t / 8), fade = 1 - k;
  if (fade <= 0.02) return;
  const spin = -P.face;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const r = 34 + i * 16 + k * 26;
    const a0 = (P.t * 0.55 + i * 1.1) * spin;
    ctx.strokeStyle = `rgba(${i % 2 ? '170,230,255' : '235,250,255'},${0.8 * fade})`;
    ctx.lineWidth = 3.6 - i * 0.35;
    ctx.beginPath(); ctx.ellipse(P.x, P.y, r, r * 0.55, 0, a0, a0 + 1.7); ctx.stroke();
  }
  const rr = rng(P.id * 13);
  ctx.fillStyle = `rgba(235,250,255,${0.9 * fade})`;
  for (let i = 0; i < 10; i++) {
    const a = rr() * TAU + P.t * 0.4 * spin, d = (1 - k) * (60 + rr() * 90);
    circle(ctx, P.x - P.face * 40 + Math.cos(a) * d, P.y + Math.sin(a) * d * 0.55, 2 + rr() * 2); ctx.fill();
  }
};

// raiz de gelo (↓ ×3): estacas de cristal brotando sob o oponente
PROJ.iceRoot.draw = (ctx, P) => {
  const a = Math.min(1, P.t / 2), fade = Math.max(0, 1 - Math.max(0, P.t - 11) / 7);
  if (fade <= 0) return;
  const rr = rng(P.id * 29);
  for (let i = 0; i < 5; i++) {
    const u = (i / 4) * 2 - 1;
    const h = (156 - Math.abs(u) * 74 + rr() * 26) * Ease.back(a) * fade;
    drawCrystal(ctx, P.x + u * P.r * 0.85, 0, h, 15 + rr() * 8, u * 30 + (rr() - 0.5) * 12, fade);
  }
};
