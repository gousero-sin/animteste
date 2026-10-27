// Efeitos dos especiais, aéreos e supremo do Monge Exorcista: o rosário voando e enrolado no
// oponente, o pilar de sutras, a cúpula da barreira sagrada (e o estouro quando segura um golpe),
// o círculo de exorcismo, os talismãs no ar, o selo cadente e os momentos do Grande Selamento
// (círculo de talismãs, tiras de papel enrolando o corpo, a reza e o 封 gigante de luz).
'use strict';

Object.assign(PROJ_SFX, { ofudaAir: 'paper', holyShock: 'sealBell', sealStorm: 'paper' });
Object.assign(MVFX_SFX, {
  esLassoSpin: ['swish', 0.7], esLasso: ['whoosh', 0.8], esPillar: ['sealBell', 0.6], esWard: ['sealBell', 0.5],
  esWardBurst: ['whoosh', 0.9], esBarrierBreak: ['sealBell', 1], esExorcism: ['jingle', 1], esRingSpin: ['jingle', 0.6],
  esPlunge: ['whoosh', 0.8], esRain: ['paper', 0.9], esX: ['charge', 0.8], esThrowX: ['whoosh', 1],
});

const ES_BEAD = '#3a2414';
const ES_SUTRA = ['臨', '兵', '闘', '者', '皆', '陣', '列', '在', '前'];

// talismã de papel com o selo vermelho (eixo comprido ao longo de ang + 90°)
function esTalisman(ctx, x, y, ang, s = 1, a = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.globalAlpha *= a;
  ctx.fillStyle = '#f2e8cc'; ctx.strokeStyle = '#a07a2a'; ctx.lineWidth = 1.5;
  ctx.fillRect(-9, -22, 18, 44); ctx.strokeRect(-9, -22, 18, 44);
  ctx.fillStyle = '#b3202a';
  ctx.fillRect(-1.6, -18, 3.2, 28);
  ctx.fillRect(-6, -10, 12, 2.6);
  ctx.fillRect(-6, 0, 12, 2.6);
  ctx.fillRect(-4, 10, 8, 2.4);
  ctx.restore();
}
// rastro dourado atrás de algo que voa na direção (vx, vy)
function esTrail(ctx, x, y, vx, vy, len, w, a = 0.55) {
  const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x - ux * len, y - uy * len, x, y);
  g.addColorStop(0, 'rgba(255,215,120,0)');
  g.addColorStop(1, `rgba(${HOLY_RGB},${a})`);
  ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - ux * len, y - uy * len); ctx.lineTo(x, y); ctx.stroke();
  ctx.restore();
}
function esBead(ctx, x, y, r, a = 1) {
  ctx.globalAlpha = a;
  ctx.fillStyle = ES_BEAD; circle(ctx, x, y, r); ctx.fill();
  ctx.fillStyle = 'rgba(255,225,160,0.55)'; circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.42); ctx.fill();
  ctx.globalAlpha = 1;
}
const esChest = (S, u = 0.58) => [lerp(S.hip[0], S.neck[0], u), lerp(S.hip[1], S.neck[1], u)];
function esGlyphText(ctx, ch, x, y, size, fill, stroke) {
  ctx.font = `${size}px ${GLYPH_FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = Math.max(2, size * 0.05); ctx.strokeStyle = stroke; ctx.strokeText(ch, x, y); }
  ctx.fillStyle = fill; ctx.fillText(ch, x, y);
}

// ---------- efeitos com forma ----------
// contas girando na mão antes do arremesso
FXD.beadWhirl = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), a = Math.min(1, (e.life - age) / 0.08);
    for (let i = 0; i < 12; i++) {
      const t = age * 38 + i * TAU / 12;
      esBead(ctx, x + Math.cos(t) * 30, y + Math.sin(t) * 12, 3, a * (0.55 + 0.45 * Math.sin(t)));
    }
  },
};
// pilar de sutras: coluna de luz com tiras de papel subindo em espiral
FXD.sutraPillar = {
  life: 0.42,
  draw(ctx, e, age) {
    const [x, y] = e.p, H = e.h || 420, W = e.w || 64;
    const rise = Ease.o(Math.min(1, age / 0.08)), fade = Math.min(1, (e.life - age) / 0.14);
    const top = y - H * rise;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x - W, 0, x + W, 0);
    g.addColorStop(0, 'rgba(255,210,110,0)');
    g.addColorStop(0.5, `rgba(255,236,180,${0.55 * fade})`);
    g.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - W, top, W * 2, y - top);
    ctx.fillStyle = `rgba(255,255,236,${0.7 * fade})`;
    ctx.fillRect(x - W * 0.1, top, W * 0.2, y - top);
    ctx.restore();
    // tiras de trás primeiro, depois as da frente
    const strips = [];
    for (let i = 0; i < 16; i++) {
      const u = ((i / 16) + age * 1.7) % 1, ang = age * 9 + i * 2.4;
      strips.push({ u, ang, d: Math.sin(ang) });
    }
    strips.sort((a, b) => a.d - b.d);
    for (const s of strips) {
      const r = W * (0.55 + 0.5 * s.u), py = y - s.u * H * rise;
      esTalisman(ctx, x + Math.cos(s.ang) * r, py, Math.cos(s.ang) * 0.5, 0.62 + 0.14 * s.d, fade * (0.45 + 0.55 * (s.d + 1) / 2));
    }
  },
};
// círculo de exorcismo: anel no chão com marcas de sutra e talismãs que voam para fora
FXD.talismanCircle = {
  life: 0.7,
  draw(ctx, e, age) {
    const [x, y] = e.p, k = age / e.life, fade = Math.min(1, (e.life - age) / 0.25);
    const R = 60 + 130 * Ease.o(Math.min(1, age / 0.12)), sq = 0.22;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${HOLY_RGB},${0.9 * fade})`;
    for (const [rf, lw] of [[1, 3.5], [0.84, 1.5], [0.46, 2.5]]) {
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.ellipse(x, y, R * rf, R * rf * sq, 0, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,230,160,${0.85 * fade})`;
    for (let i = 0; i < 16; i++) {
      const a = age * 1.6 + i * TAU / 16;
      ctx.fillRect(x + Math.cos(a) * R * 0.92 - 2, y + Math.sin(a) * R * 0.92 * sq - 5, 4, 10);
    }
    ctx.restore();
    // talismãs: em pé no anel, depois voam para fora girando
    const out = Ease.o(clamp((age - 0.06) / 0.5, 0, 1));
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + 0.3;
      const r = R * 0.95 + out * 260, d = Math.sin(a);
      const px = x + Math.cos(a) * r, py = y - 30 - out * (60 + 40 * d) + Math.sin(a) * r * sq;
      esTalisman(ctx, px, py, out * (i % 2 ? 6 : -6) + Math.cos(a) * 0.2, 0.85 + 0.15 * d, fade * (0.6 + 0.4 * (d + 1) / 2));
    }
    if (k < 0.25) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(x, y - 90, 0, x, y - 90, 220);
      gl.addColorStop(0, `rgba(255,240,200,${0.5 * (1 - k * 4)})`);
      gl.addColorStop(1, 'rgba(255,210,120,0)');
      ctx.fillStyle = gl; circle(ctx, x, y - 90, 220); ctx.fill();
      ctx.restore();
    }
  },
};
// talismãs orbitando o monge enquanto o supremo carrega
FXD.talismanOrbit = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), fade = Math.min(1, age / 0.15) * Math.min(1, (e.life - age) / 0.2);
    for (let i = 0; i < 8; i++) {
      const a = age * 7 + i * TAU / 8, d = Math.sin(a);
      const py = y - 50 - ((i / 8 + age * 0.8) % 1) * 150 + d * 16;
      esTalisman(ctx, x + Math.cos(a) * 74, py, Math.cos(a) * 0.4, 0.7 + 0.15 * d, fade * (0.5 + 0.5 * (d + 1) / 2));
    }
  },
};
// supremo: dois anéis de talismãs girando em volta do oponente e fechando
FXD.sealRing = {
  life: 3,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive() && !e.done) { e.done = true; e.life = Math.min(e.life, age + 0.15); }
    const [x, y] = fxPos(e, env), fade = Math.min(1, age / 0.12) * Math.min(1, (e.life - age) / 0.15);
    const R = lerp(140, 58, Ease.o(Math.min(1, age / 0.55)));
    // depois de fechar, os talismãs viram as tiras do corpo: somem e fica só o anel de luz
    const paper = fade * (1 - 0.9 * clamp((age - 0.5) / 0.3, 0, 1));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${HOLY_RGB},${0.5 * fade})`; ctx.lineWidth = 2;
    for (const oy of [-30, 50]) { ctx.beginPath(); ctx.ellipse(x, y + oy, R, R * 0.24, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    if (paper < 0.02) return;
    for (const [oy, dir] of [[-30, 1], [50, -1]]) {
      for (let i = 0; i < 8; i++) {
        const a = dir * age * 3.2 + i * TAU / 8, d = Math.sin(a);
        esTalisman(ctx, x + Math.cos(a) * R, y + oy + d * R * 0.24, Math.cos(a) * 0.3, 0.62 + 0.12 * d, paper * (0.45 + 0.55 * (d + 1) / 2));
      }
    }
  },
};
// supremo: tiras de papel enrolando o corpo (peito, barriga, coxas e canelas), uma por vez
FXD.sealWrap = {
  life: 3, layer: 'front',
  draw(ctx, e, age) {
    if (e.alive && !e.alive() && !e.done) { e.done = true; e.life = Math.min(e.life, age + 0.05); }
    const S = e.view.S;
    if (!S) return;
    const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const bands = [
      [mid(S.hip, S.neck, 0.72), S.hip, S.neck, 50], [mid(S.hip, S.neck, 0.36), S.hip, S.neck, 44],
      [mid(mid(S.hip, S.kF, 0.5), mid(S.hip, S.kB, 0.5), 0.5), S.hip, mid(S.kF, S.kB, 0.5), 40],
      [mid(mid(S.kF, S.fF, 0.5), mid(S.kB, S.fB, 0.5), 0.5), mid(S.kF, S.kB, 0.5), mid(S.fF, S.fB, 0.5), 34],
    ];
    bands.forEach(([p, a, b, w], i) => {
      const t = age - i * 0.13;
      if (t < 0) return;
      const g = Ease.back(Math.min(1, t / 0.12));
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
      ctx.save();
      ctx.translate(p[0], p[1]); ctx.rotate(ang);
      ctx.fillStyle = '#efe4c4'; ctx.strokeStyle = '#a07a2a'; ctx.lineWidth = 1.3;
      ctx.fillRect(-w * g / 2, -6, w * g, 12); ctx.strokeRect(-w * g / 2, -6, w * g, 12);
      ctx.fillStyle = '#b3202a';
      for (let m = -2; m <= 2; m++) ctx.fillRect(m * w * g / 6 - 1.2, -4, 2.4, 8);
      // ponta solta tremulando
      const fl = Math.sin(age * 16 + i) * 6;
      ctx.fillStyle = '#efe4c4';
      ctx.beginPath(); ctx.moveTo(w * g / 2, -6); ctx.lineTo(w * g / 2 + 18, -2 + fl); ctx.lineTo(w * g / 2 + 16, 8 + fl); ctx.lineTo(w * g / 2, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  },
};
// supremo: caracteres de sutra subindo em volta do monge enquanto ele reza
FXD.sutraRise = {
  life: 1.1, layer: 'back',
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), fade = Math.min(1, age / 0.15) * Math.min(1, (e.life - age) / 0.3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ES_SUTRA.forEach((ch, i) => {
      const u = ((i / ES_SUTRA.length) + age * 0.7) % 1, a = i * 2.1 + age * 2;
      const px = x + Math.cos(a) * (70 + 20 * Math.sin(i)), py = y - 20 - u * 260;
      ctx.globalAlpha = fade * Math.sin(Math.PI * u);
      esGlyphText(ctx, ch, px, py, 34, 'rgba(255,226,150,1)', null);
    });
    ctx.globalAlpha = fade * 0.5;
    const g = ctx.createRadialGradient(x, y - 110, 0, x, y - 110, 170);
    g.addColorStop(0, 'rgba(255,236,180,0.5)');
    g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g; circle(ctx, x, y - 110, 170); ctx.fill();
    ctx.restore();
  },
};
// supremo: o 封 gigante num selo quadrado surge acima do oponente e crava nele
FXD.grandSealGlyph = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const [tx, ty] = fxPos(e, env), fall = e.fall || 0.27, hover = fall * 0.55;
    // surge pairando (cresce e assenta o giro), depois cai de uma vez sobre o peito
    const g = Ease.back(Math.min(1, age / hover)), w = Ease.i2(clamp((age - hover) / (fall - hover), 0, 1));
    const x = tx, y = lerp(ty - 160, ty, w), s = lerp(0.6, 1.1, g) * lerp(1, 0.82, w) * (age > fall ? 1 + (age - fall) * 2.4 : 1);
    const a = age > fall ? Math.max(0, 1 - (age - fall) / (e.life - fall)) : Math.min(1, age / 0.06);
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s); ctx.rotate((1 - g) * 0.5);
    ctx.globalAlpha = a;
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 190);
    halo.addColorStop(0, 'rgba(255,240,190,0.75)');
    halo.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = halo; circle(ctx, 0, 0, 190); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = '#b3202a'; ctx.lineWidth = 12; ctx.strokeRect(-100, -100, 200, 200);
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.strokeRect(-86, -86, 172, 172);
    esGlyphText(ctx, '封', 0, 6, 160, '#b3202a', '#ffe7a8');
    ctx.restore();
    if (age > hover && age < fall) esTrail(ctx, x, y - 90, 0, 1, 200, 40, 0.35);
  },
};
// estouro de luz do selo: raios girando a partir do ponto de impacto
FXD.holyRays = {
  life: 0.6,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, rr = rng(e.seed);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const a = rr() * TAU + age * 0.6, L = (240 + rr() * 260) * Ease.o(Math.min(1, age / 0.15)), half = 0.025 + rr() * 0.03;
      ctx.fillStyle = `rgba(255,236,180,${0.5 * (1 - k)})`;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a - half) * L, y + Math.sin(a - half) * L);
      ctx.lineTo(x + Math.cos(a + half) * L, y + Math.sin(a + half) * L);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
};

// ---------- golpes ----------
Object.assign(FXP.moves, {
  // rosário girando acima da cabeça
  esLassoSpin(F, view) { Effects.spawn('beadWhirl', { follow: () => view.S.hB, life: 0.2 }); },
  esLasso(F, view) {
    const h = view.S.hB;
    Particles.burst(PT.STREAK, h[0], h[1], 8, { dir: F.face > 0 ? 0 : 180, spread: 16, speed: 900, size: 2, life: 0.22, drag: 2, rgb: [255, 230, 160] });
  },
  // pilar de sutras: coluna à frente, papel subindo e brilho no chão
  esPillar(F) {
    const x = F.x + F.face * 84;
    Effects.spawn('sutraPillar', { p: [x, 0], life: 0.42, h: 430, w: 62 });
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 120, squash: 0.2, w: 5, color: HOLY_RGB, life: 0.35 });
    paperScraps(x, -10, 8, -90, 40, 760);
    Camera.shake(5, 0.2);
  },
  // barreira: o selo de mão acende e um anel corre pelo chão
  esWard(F, view) {
    Effects.spawn('charge', { follow: () => view.S.hB, life: 0.25, r: 90, n: 16, color: HOLY_RGB });
    Effects.spawn('ring', { p: [F.x, -4], r0: 20, r1: 140, squash: 0.2, w: 4, color: HOLY_RGB, life: 0.3 });
  },
  // a cúpula se solta para a frente como uma onda de luz
  esWardBurst(F) {
    const x = F.x + F.face * 60;
    Effects.spawn('ring', { p: [x, -110], r0: 60, r1: 260, w: 7, color: HOLY_RGB, life: 0.32 });
    Particles.burst(PT.STREAK, x, -110, 14, { dir: F.face > 0 ? 0 : 180, spread: 70, speed: 900, size: 2.2, life: 0.3, drag: 1.6, rgb: [255, 236, 170] });
    paperScraps(x, -120, 4, F.face > 0 ? -20 : 200, 90, 520);
  },
  // a barreira segurou um golpe: estilhaços dourados e um clarão
  esBarrierBreak(F) {
    Particles.burst(PT.DEBRIS, F.x, -120, 22, { dir: -90, spread: 360, speed: 620, size: 6, life: 0.9, drag: 1.2, grav: 900, spin: 18, rgb: [255, 218, 120], w: 200, h: 120 });
    Particles.burst(PT.GLOW, F.x, -120, 14, { dir: -90, spread: 360, speed: 380, size: 16, life: 0.5, drag: 2.5, alpha: 0.8, rgb: [255, 225, 150], w: 160, h: 160 });
    Effects.spawn('ring', { p: [F.x, -110], r0: 100, r1: 230, w: 6, color: '255,245,210', life: 0.3 });
    ScreenFX.doFlash(0.18, '255,236,180');
    Camera.shake(9, 0.3);
  },
  // círculo de exorcismo
  esExorcism(F) {
    Effects.spawn('talismanCircle', { p: [F.x, 0], life: 0.7 });
    Effects.spawn('ring', { p: [F.x, -100], r0: 40, r1: 250, w: 6, color: HOLY_RGB, life: 0.35 });
    paperScraps(F.x, -20, 10, -90, 160, 640);
    Particles.burst(PT.DUST, F.x, -4, 10, { dir: -90, spread: 170, speed: 360, size: 13, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3, rgb: DUST_RGB });
    Camera.shake(8, 0.3);
  },
  // roda das argolas: arco de luz seguindo as argolas
  esRingSpin(F, view) {
    Effects.spawn('wind', { follow: () => view.S.tip || view.S.hF, r: 50, squash: 1, n: 5, spin: 30, life: 0.3, alpha: 0.7, w: 3, color: HOLY_RGB });
  },
  // selo cadente: as argolas acendem e o monge desce como um raio de luz
  esPlunge(F, view) {
    Effects.spawn('charge', { follow: () => view.S.tip || view.S.hF, life: 0.3, r: 70, n: 14, color: HOLY_RGB });
    Particles.burst(PT.STREAK, F.x, F.y - 60, 10, { dir: -90, spread: 20, speed: 800, size: 2, life: 0.3, drag: 1.5, rgb: [255, 236, 170], w: 40 });
  },
  esRain(F, view) {
    const h = view.S.hB;
    holyGlow(h[0], h[1], 70, 0.25);
    paperScraps(h[0], h[1], 4, 90, 120, 300);
  },
  // supremo: talismãs orbitando e energia nas argolas
  esX(F, view) {
    Effects.spawn('talismanOrbit', { follow: () => [F.x, 0], life: 0.75 });
    Effects.spawn('charge', { follow: () => view.S.tip || view.S.hF, life: 0.7, r: 200, n: 30, color: HOLY_RGB });
    Sound.sfx('jingle', 0.9);
  },
  esThrowX(F, view) {
    const h = view.S.hB;
    Effects.spawn('ring', { p: h.slice(), r0: 10, r1: 120, w: 5, color: HOLY_RGB, life: 0.3 });
    paperScraps(h[0], h[1], 10, F.face > 0 ? 0 : 180, 70, 700);
    Camera.shake(6, 0.25);
  },
});

// ---------- projéteis ----------
// rosário: contas num fio dourado da mão até a ponta (ou enroladas no peito de quem foi pego)
PROJ.rosary.draw = (ctx, P, x, y, G) => {
  const av = G.views[P.owner];
  if (!av || !av.S) return;
  const h = av.S.hB, vS = P.latch !== undefined && G.views[P.latch] ? G.views[P.latch].S : null;
  const [tx, ty] = vS ? esChest(vS) : [x, y];
  const L = Math.hypot(tx - h[0], ty - h[1]) || 1;
  const sag = vS ? 8 : P.t > 11 ? 30 : 6 + L * 0.02;
  const cx = (h[0] + tx) / 2, cy = (h[1] + ty) / 2 + sag;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${HOLY_RGB},0.4)`; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.quadraticCurveTo(cx, cy, tx, ty); ctx.stroke();
  ctx.restore();
  const n = clamp(Math.round(L / 9), 4, 70);
  for (let i = 1; i <= n; i++) {
    const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    esBead(ctx, a * h[0] + b * cx + c * tx, a * h[1] + b * cy + c * ty, 3.3);
  }
  if (vS) {
    // duas voltas de contas em volta do tronco, perpendiculares à coluna
    const rot = Math.atan2(vS.neck[1] - vS.hip[1], vS.neck[0] - vS.hip[0]) + Math.PI / 2;
    for (const u of [0.62, 0.32]) {
      const [ox, oy] = esChest(vS, u);
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU + P.t * 0.15, ex = Math.cos(a) * 26, ey = Math.sin(a) * 8;
        esBead(ctx, ox + ex * Math.cos(rot) - ey * Math.sin(rot), oy + ex * Math.sin(rot) + ey * Math.cos(rot), 3.1, Math.sin(a) > 0 ? 1 : 0.45);
      }
    }
    holyGlow(tx, ty, 50, 0.05);
  } else {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, 26);
    g.addColorStop(0, 'rgba(255,240,190,0.8)'); g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g; circle(ctx, tx, ty, 26); ctx.fill();
    ctx.restore();
    esBead(ctx, tx, ty, 6);
    ctx.fillStyle = '#b3202a';
    ctx.fillRect(tx - 2, ty + 5, 4, 14);
  }
};
PROJ.ofudaAir.draw = (ctx, P, x, y) => {
  esTrail(ctx, x, y, P.vx, P.vy, 80, 10);
  esTalisman(ctx, x, y, Math.atan2(P.vy, P.vx) + Math.PI / 2 + Math.sin(P.t * 0.6) * 0.2, 1);
};
PROJ.ofudaRain.draw = (ctx, P, x, y) => {
  esTrail(ctx, x, y, P.vx, P.vy, 60, 8);
  esTalisman(ctx, x, y, Math.atan2(P.vy, P.vx) + Math.PI / 2 + Math.sin(P.t * 0.8 + P.id) * 0.25, 0.85);
};
// anel de luz correndo pelo chão
PROJ.holyShock.draw = (ctx, P, x) => {
  const r = 50 + P.t * 13, a = 1 - P.t / 16;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${HOLY_RGB},${0.85 * a})`; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(x + P.face * r * 0.5, -8, r * 0.55, 30, 0, Math.PI, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,240,${0.6 * a})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + P.face * r * 0.5, -6, r * 0.45, 20, 0, Math.PI, TAU); ctx.stroke();
  ctx.restore();
};
// cúpula da barreira sagrada (a metade da frente desenha a cúpula inteira)
PROJ.sacredBarrier.draw = (ctx, P, x, y, G, env) => {
  if (P.side !== 1) return;
  const av = G.views[P.owner];
  if (!av || !av.S) return;
  const cx = av.S.hip[0], gy = Math.min(0, P.y), t = env ? env.time : P.t / 60;
  const g0 = Ease.back(Math.min(1, P.t / 7)), fade = P.t > 24 ? Math.max(0, (30 - P.t) / 6) : 1;
  const R = 118 * g0, H = 236 * g0;
  if (R < 2) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const fill = ctx.createRadialGradient(cx, gy - H * 0.45, H * 0.1, cx, gy - H * 0.45, H);
  fill.addColorStop(0, `rgba(255,236,170,${0.06 * fade})`);
  fill.addColorStop(1, `rgba(255,214,110,${0.26 * fade})`);
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(cx, gy, R, H, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
  // meridianos e paralelos: a treliça da barreira
  ctx.strokeStyle = `rgba(255,226,150,${0.32 * fade})`; ctx.lineWidth = 1.4;
  for (const k of [0.33, 0.66]) { ctx.beginPath(); ctx.ellipse(cx, gy, R * k, H, 0, Math.PI, TAU); ctx.stroke(); }
  for (const k of [0.35, 0.68]) {
    const yy = gy - H * k, rx = R * Math.sqrt(1 - k * k);
    ctx.beginPath(); ctx.ellipse(cx, yy, rx, rx * 0.16, 0, 0, TAU); ctx.stroke();
  }
  // brilho subindo pela cúpula
  const sh = (t * 1.3) % 1, yy = gy - H * sh, rx = R * Math.sqrt(Math.max(0, 1 - sh * sh));
  ctx.strokeStyle = `rgba(255,250,225,${0.55 * fade * (1 - sh)})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, yy, rx, rx * 0.16, 0, 0, TAU); ctx.stroke();
  // contorno
  ctx.strokeStyle = `rgba(${HOLY_RGB},${0.9 * fade})`; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(cx, gy, R, H, 0, Math.PI, TAU); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(cx, gy - 2, R, R * 0.2, 0, 0, TAU); ctx.stroke();
  // caracteres de sutra girando na base
  ctx.globalAlpha = fade;
  ES_SUTRA.forEach((ch, i) => {
    const a = t * 1.4 + i * TAU / ES_SUTRA.length;
    if (Math.sin(a) < -0.2) return;
    esGlyphText(ctx, ch, cx + Math.cos(a) * R * 0.9, gy - 14 + Math.sin(a) * R * 0.18, 20, 'rgba(255,230,160,0.9)', null);
  });
  ctx.restore();
};
// revoada do supremo: talismãs batendo asas num tubo de luz
PROJ.sealStorm.draw = (ctx, P, x) => {
  const f = sgn(P.vx) || 1, rr = rng(P.id * 7);
  esTrail(ctx, x, -120, P.vx, 0, 200, 120, 0.3);
  for (let i = 0; i < 16; i++) {
    const ox = (rr() - 0.5) * 130, oy = -30 - rr() * 200, ph = rr() * TAU;
    const px = x + ox + Math.sin(P.t * 0.5 + ph) * 10, py = oy + Math.cos(P.t * 0.4 + ph) * 12;
    esTalisman(ctx, px, py, f * (0.9 + Math.sin(P.t * 0.6 + ph) * 0.5), 0.8);
  }
};

// ---------- momentos da cinemática do Grande Selamento ----------
Object.assign(Supreme.extra, {
  // o círculo de talismãs prende o oponente no ar
  esCircle(e, G, A, D, av, dv) {
    const M = G.M;
    Effects.spawn('sealRing', { follow: () => esChest(dv.S, 0.4), alive: () => !!(M.cine && M.cine.f < 128), life: 3 });
    Effects.spawn('ring', { p: [D.x, -4], r0: 20, r1: 200, squash: 0.2, w: 6, color: HOLY_RGB, life: 0.45 });
    Sound.sfx('paper', 1); Sound.sfx('sealBell', 0.7);
  },
  // as tiras de papel enrolam o corpo
  esWrap(e, G, A, D, av, dv) {
    const M = G.M;
    Effects.spawn('sealWrap', { view: dv, alive: () => !!(M.cine && M.cine.f < 128), life: 3 });
    paperScraps(D.x, D.y - 100, 8, -90, 300, 380);
  },
  // a reza: caracteres sobem em volta do monge e o selo de mão brilha
  esChant(e, G, A, D, av) {
    Effects.spawn('sutraRise', { follow: () => [A.x, 0], life: 1.1 });
    Effects.spawn('charge', { follow: () => av.S.hB, life: 0.5, r: 140, n: 24, color: HOLY_RGB });
    Sound.sfx('sealBell', 0.9); Sound.sfx('jingle', 0.6);
  },
  esDash(e, G, A) {
    Effects.spawn('speedlines', { dir: A.face, life: 0.3, alpha: 0.5 });
    Sound.sfx('dash', 0.9); Sound.sfx('jingle', 0.7);
  },
  // o 封 gigante aparece no alto e desce sobre o oponente
  esGlyph(e, G, A, D, av, dv) {
    Effects.spawn('grandSealGlyph', { follow: () => esChest(dv.S), fall: 16 / 60, life: 0.75 });
    Effects.spawn('charge', { follow: () => av.S.tip || av.S.hF, life: 0.3, r: 150, n: 26, color: HOLY_RGB });
    Sound.sfx('charge', 0.9); Sound.sfx('sealBell', 0.8);
  },
  // o selo crava: explosão de luz, raios e o papel voando em pedaços
  esSealBurst(e, G, A, D, av, dv) {
    const [x, y] = esChest(dv.S);
    Effects.spawn('holyRays', { p: [x, y], life: 0.6 });
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 420, w: 10, color: HOLY_RGB, life: 0.55 });
    Effects.spawn('ring', { p: [D.x, -4], r0: 30, r1: 380, squash: 0.18, w: 8, color: '255,245,210', life: 0.5 });
    paperScraps(x, y, 24, -90, 360, 900);
    Particles.burst(PT.GLOW, x, y, 18, { spread: 360, speed: 520, size: 18, life: 0.6, drag: 2.2, alpha: 0.9, rgb: [255, 230, 160] });
    ScreenFX.doFlash(0.45, '255,240,200');
    Camera.shake(22, 0.6); Sound.sfx('boom', 1); Sound.sfx('sealBell', 1);
  },
});

// golpe na barreira sagrada: faíscas douradas e papel em vez dos estilhaços de gelo das paredes comuns
PROJ.sacredBarrier.wallFx = (e) => {
  sparks(e.px, e.py, 12, [255, 230, 160], -1, 560, 200);
  paperScraps(e.px, e.py, 4, -90, 200, 360);
  Sound.sfx('jingle', 0.7);
};
