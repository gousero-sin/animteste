// Efeitos dos especiais, aéreos e supremo do Monge do Vento: túnel de vento da rajada, tornado do
// redemoinho e do furacão (com folhas girando dentro), muralha de vento girando, vácuo do sopro
// reverso, onda do pilar, coluna da rajada para baixo e os momentos da cinemática do supremo.
'use strict';

Object.assign(PROJ_SFX, { windBladeAir: 'whoosh', windPull: 'whoosh', windShock: 'whoosh', windDown: 'whoosh', hurricane: 'whoosh' });
Object.assign(MVFX_SFX, { wsRush: ['whoosh', 1], wsWhirl: ['whoosh', 1], wsWall: ['whoosh', 0.9], wsPull: ['whoosh', 0.9], wsGather: ['charge', 0.8] });

// tornado: anéis achatados girando, cada vez mais largos para cima, com folhas presas no giro
function drawTornado(ctx, x, y0, age, o = {}) {
  const H = o.h || 280, r0 = o.r0 || 28, r1 = o.r1 || 110, fade = o.fade === undefined ? 1 : o.fade;
  const rr = rng(o.seed || 7);
  ctx.save();
  ctx.lineCap = 'round';
  const n = 10;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), y = y0 - u * H;
    const r = r0 + u * r1 + Math.sin(age * 6 + i) * 6;
    const sx = Math.sin(age * 3 + u * 4) * 16 * u;
    const a0 = age * (o.spin || 14) + i * 0.9;
    ctx.strokeStyle = `rgba(${o.color || WIND_RGB},${(0.3 + 0.45 * (1 - u * 0.4)) * fade})`;
    ctx.lineWidth = 2 + 3.5 * (1 - u);
    ctx.beginPath();
    ctx.ellipse(x + sx, y, r, r * 0.22, 0, a0, a0 + 2.6 + rr());
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${0.35 * fade})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x + sx, y, r * 0.8, r * 0.18, 0, a0 + 3.4, a0 + 4.8);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const u = (i / 12 + age * 0.45) % 1, a = age * 7 + i * 2.1, r = r0 + u * r1;
    const px = x + Math.cos(a) * r, py = y0 - u * H + Math.sin(a) * r * 0.22;
    ctx.fillStyle = `rgba(${LEAF_RGB[i % 3].join(',')},${fade})`;
    ctx.beginPath(); ctx.ellipse(px, py, 5, 2.4, a, 0, TAU); ctx.fill();
  }
  // poeira levantada na base
  ctx.fillStyle = `rgba(200,200,190,${0.18 * fade})`;
  ctx.beginPath(); ctx.ellipse(x, y0, r0 * 2.4, 10, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

FXD.tornado = {
  life: 1,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env);
    const fade = Math.min(1, age / 0.15) * Math.min(1, (e.life - age) / 0.35);
    drawTornado(ctx, x, y, age, { h: e.height ? e.height() : e.h, r0: e.r0, r1: e.r1, spin: e.spin, fade, seed: e.seed });
  },
};

Object.assign(FXP.moves, {
  // rajada: um túnel de vento à frente e folhas arrancadas do chão
  wsRush(F, view) {
    Effects.spawn('wind', { follow: () => view.S.hF, r: 90, squash: 0.9, n: 7, spin: 26, life: 0.35, alpha: 0.75, w: 3, color: WIND_RGB });
    windLeaves(F.x, -6, 6, F.face > 0 ? -20 : 200, 60, 560);
  },
  // redemoinho: tornado acompanhando o corpo enquanto sobe
  wsWhirl(F, view) {
    Effects.spawn('tornado', { follow: () => [view.S.hip[0], Math.min(0, view.S.hip[1] + 90)], h: 220, r0: 26, r1: 80, spin: 18, life: 0.55 });
    windLeaves(F.x, -6, 8, -90, 80, 600);
  },
  // muralha: o bastão girando vira um disco de vento à frente do monge
  wsWall(F, view) {
    Effects.spawn('wind', { follow: () => view.S.hF, r: 100, squash: 1, n: 9, spin: 30, life: 0.5, alpha: 0.8, w: 3, color: WIND_RGB });
  },
  // sopro reverso: o ar corre de volta para o monge
  wsPull(F) {
    const x = F.x + F.face * 300;
    Particles.burst(PT.STREAK, x, F.y - 100, 14, { dir: F.face > 0 ? 180 : 0, spread: 20, speed: 900, size: 2, life: 0.32, drag: 1.5, rgb: [230, 255, 235] });
    windLeaves(x, -6, 5, F.face > 0 ? 200 : -20, 50, 520);
  },
  // o vento se junta no bastão girando sobre a cabeça
  wsGather(F, view) {
    Effects.spawn('charge', { follow: () => view.S.hF, life: 0.8, r: 220, n: 30, color: WIND_RGB });
    Effects.spawn('tornado', { follow: () => [F.x, 0], h: 300, r0: 40, r1: 90, spin: 12, life: 1.1 });
  },
});

// projéteis
PROJ.windBladeAir.draw = (ctx, P, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(P.vy, Math.abs(P.vx)) * (sgn(P.vx) || 1));
  PROJ.windBlade.draw(ctx, { vx: P.vx, t: P.t }, 0, 0);
  ctx.restore();
};
PROJ.windPull.draw = (ctx, P, x, y) => {
  const f = sgn(P.vx) || 1;
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const r = 30 + k * 18, a = 0.8 - k * 0.15;
    ctx.strokeStyle = `rgba(${WIND_RGB},${a})`;
    ctx.lineWidth = 4 - k * 0.6;
    ctx.beginPath();
    // meias-luas abertas para o dono: o ar volta para ele
    ctx.ellipse(x + f * k * 8, y - 95, r * 0.5, r, 0, f > 0 ? Math.PI / 2 : -Math.PI / 2, f > 0 ? Math.PI * 1.5 : Math.PI / 2, false);
    ctx.stroke();
  }
  ctx.restore();
};
PROJ.windShock.draw = (ctx, P, x) => {
  const r = 50 + P.t * 14, a = 1 - P.t / 14;
  ctx.save();
  ctx.strokeStyle = `rgba(${WIND_RGB},${0.8 * a})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(x + P.face * r * 0.5, -10, r * 0.55, 26, 0, Math.PI, TAU);
  ctx.stroke();
  ctx.restore();
};
PROJ.windDown.draw = (ctx, P, x, y) => {
  const a = 1 - P.t / 14;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${WIND_RGB},${0.75 * a})`;
  for (let i = -2; i <= 2; i++) {
    ctx.lineWidth = 3 - Math.abs(i) * 0.5;
    const off = (P.t * 30 + i * 37) % 60;
    ctx.beginPath(); ctx.moveTo(x + i * 18, y + off); ctx.lineTo(x + i * 22, Math.min(0, y + off + 90)); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(x, -6, 70 + P.t * 6, 14, 0, 0, TAU); ctx.stroke();
  ctx.restore();
};
PROJ.hurricane.draw = (ctx, P, x) => {
  drawTornado(ctx, x, 0, P.t / 60, { h: 300, r0: 30, r1: 100, spin: 16, fade: Math.min(1, P.t / 6), seed: P.id });
};

// ---------- momentos da cinemática do supremo ----------
Object.assign(Supreme.extra, {
  // o tornado prende o oponente e o acompanha até o alto
  windRise(e, G, A, D) {
    Effects.spawn('tornado', { follow: () => [D.x, 0], height: () => Math.max(300, -D.y + 220), r0: 34, r1: 120, spin: 16, life: 1.8, layer: 'back' });
    windLeaves(D.x, -6, 16, -90, 70, 900);
    Camera.shake(8, 0.4); Sound.sfx('whoosh', 1, { pitch: 0.7 });
  },
  // o bastão acumula o vento antes da descida
  windCharge(e, G, A, D, av) {
    Effects.spawn('charge', { follow: () => av.S.hF, life: 0.3, r: 160, n: 24, color: WIND_RGB });
    Sound.sfx('charge', 0.8);
  },
  windDive(e, G, A) {
    Particles.burst(PT.STREAK, A.x, A.y - 120, 18, { dir: 90, spread: 30, speed: 1100, size: 2.4, life: 0.3, drag: 1.2, rgb: [230, 255, 235] });
    Sound.sfx('whoosh', 1, { pitch: 0.9 });
  },
  // o bastão crava: anel de vento no chão, poeira, folhas e o chão rachado
  windSlam(e, G, A, D) {
    Effects.spawn('ring', { p: [D.x, -4], r0: 20, r1: 360, squash: 0.16, w: 9, color: WIND_RGB, life: 0.55 });
    Effects.spawn('ring', { p: [D.x, -4], r0: 10, r1: 220, squash: 0.2, w: 5, color: '255,255,255', life: 0.4 });
    Particles.burst(PT.DUST, D.x, -6, 18, { dir: -90, spread: 170, speed: 520, size: 16, life: 0.7, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    windLeaves(D.x, -6, 20, -90, 160, 900);
    Decals.crack(D.x, 120, 10, 6);
    ScreenFX.doFlash(0.25, '225,255,230');
    Camera.shake(20, 0.55); Sound.sfx('boom', 1); Sound.sfx('whoosh', 1);
  },
});
