// Efeitos da Lança da Tempestade: faísca onde a lança crava, hélice de vento, rastro de relâmpago,
// raio correndo pelo chão, rajada de vento e coluna de raio.
'use strict';

Object.assign(PROJ_SFX, { stormGust: 'whoosh', stormLine: 'zap', boltBeam: 'thunder' });

function stormSpark(x, y, n = 14, dir = -90, spread = 150) {
  Particles.burst(PT.SPARK, x, y, n, { dir, spread, speed: 700, size: 2.6, life: 0.4, drag: 4, grav: 900, rgb: [255, 236, 140] });
}

// ---------- os raios da lança: forma própria, opaca e com contorno de tinta ----------
// Uma fita quebrada que afina da origem à ponta (não uma linha), com garfos, miolo branco e a estrela no fim. O brilho
// aditivo vai por baixo e é só um halo: nos palcos claros o raio continua lido pelo contorno.
const STM_BOLT_INK = '#120d1c';
// arco elétrico opaco da lança (draw-storm.js); sem ele, o genérico
const stmZap = (ctx, pts, a, w) => (typeof stmArc === 'function' ? stmArc(ctx, pts, a, w) : drawElectric(ctx, pts, a, w));
function stmBoltShape(ctx, pts, w0, w1, a, o = {}) {
  if (a <= 0.01 || pts.length < 2) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = STM_BOLT_INK; taper(ctx, pts, w0 + 5, w1 + 3); ctx.fill();
  ctx.fillStyle = o.edge || '#8e6cf0'; taper(ctx, pts, w0 + 1.8, w1 + 1.2); ctx.fill();
  ctx.fillStyle = o.body || '#ffd84a'; taper(ctx, pts, w0, w1); ctx.fill();
  ctx.fillStyle = '#ffffff'; taper(ctx, pts, w0 * 0.38, Math.max(0.6, w1 * 0.3)); ctx.fill();
  ctx.restore();
}
function stmBoltStar(ctx, x, y, r, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.lineJoin = 'round';
  const pts = [];
  for (let i = 0; i < 8; i++) { const k = i % 2 ? 0.3 : 1, ang = i * Math.PI / 4 + 0.2; pts.push([Math.cos(ang) * r * k, Math.sin(ang) * r * k]); }
  ctx.strokeStyle = STM_BOLT_INK; ctx.lineWidth = 3; poly(ctx, pts); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#ffd84a'; ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, 0, 0, r * 0.24); ctx.fill();
  ctx.restore();
}
// garfos: ramos curtos que saem dos joelhos do raio
function stmBoltForks(ctx, pts, a, b, rr, n, w) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), base = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = pts[Math.min(pts.length - 2, 1 + Math.floor(rr() * (pts.length - 2)))];
    const dir = base + (rr() < 0.5 ? -1 : 1) * (0.45 + rr() * 0.6), bl = L * (0.12 + rr() * 0.2);
    const q = [p[0] + Math.cos(dir) * bl, p[1] + Math.sin(dir) * bl];
    stmBoltShape(ctx, boltPath(p, q, rr, bl * 0.28, 2), 2.6 * w, 0.8, 0.9);
  }
}
function stmBoltHalo(ctx, x, y, R, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, `rgba(255,245,190,${0.7 * a})`); g.addColorStop(0.4, `rgba(170,130,255,${0.3 * a})`); g.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
  ctx.restore();
}

// raio curto (golpes, rastros, investidas): mesmas opções do `bolt` antigo (a, b, fa, fb, grow, w, branches, glowEnd)
FXD.stmBolt = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const a = e.fa ? e.fa(env) : e.a;
    let b = e.fb ? e.fb(env) : e.b;
    if (e.grow) { const g = Ease.o(Math.min(1, age / e.grow)); b = [lerp(a[0], b[0], g), lerp(a[1], b[1], g)]; }
    const k = age / e.life, flick = 0.8 + 0.2 * hash(env.frame * 3 + e.seed);
    const alpha = (e.fade === false ? 1 : 1 - k * k) * flick, w = e.w || 1;
    const rr = rng(e.seed + Math.floor(env.frame / (e.rate || 2)) * 7);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const pts = boltPath(a, b, rr, L * 0.2, 4);
    stmBoltHalo(ctx, b[0], b[1], (e.glowEnd ? 60 : 30) * w, alpha);
    stmBoltShape(ctx, pts, 6 * w, 1.6 * w, alpha);
    stmBoltForks(ctx, pts, a, b, rr, e.branches !== undefined ? e.branches : 2, w);
    stmBoltStar(ctx, b[0], b[1], (7 + 5 * w) * (1 - k * 0.5), alpha);
  },
};

// raio do céu: desce do alto da tela até o ponto, grosso, com garfos e a coroa de faíscas no chão
FXD.stmSky = {
  life: 0.36,
  step(e) {
    // assinatura no Kairos (só apresentação): luz violeta e onda onde o raio bate
    if (e.k4 || typeof Kairos === 'undefined') return;
    e.k4 = true;
    const p = e.follow ? null : e.p;
    if (!p) return;
    Kairos.light(p[0], p[1] - 60, [190, 160, 255], 520, 0.4, 0.9);
    Kairos.wave(p[0], p[1], { amp: 12 * (e.w || 1.8) / 1.8, r: 320, life: 0.35 });
  },
  draw(ctx, e, age, env) {
    const b = fxPos(e, env);
    const cam = env.cam, V = env.V || Display.view;
    const top = cam.y - V.h / 2 / cam.s - 60;
    const rr = rng(e.seed);
    const a = [b[0] + (rr() - 0.5) * 160, top];
    const k = age / e.life, g = Ease.o(Math.min(1, age / 0.05)), w = (e.w || 1.8) / 1.8;
    const bb = [lerp(a[0], b[0], g), lerp(a[1], b[1], g)];
    const alpha = (1 - k * k) * (0.75 + 0.25 * hash(env.frame + e.seed));
    const r2 = rng(e.seed + Math.floor(env.frame / 2) * 3);
    const pts = boltPath(a, bb, r2, Math.hypot(bb[0] - a[0], bb[1] - a[1]) * 0.1, 5);
    stmBoltHalo(ctx, b[0], b[1], 150 * w, alpha);
    stmBoltShape(ctx, pts, 9 * w, 15 * w, alpha);   // engrossa embaixo: o raio pesa no chão
    stmBoltForks(ctx, pts, a, bb, r2, 4, 1.6 * w);
    if (g >= 1) {
      // coroa: faíscas que saltam do ponto de impacto
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * (0.08 + 0.84 * (i / 5)) + (r2() - 0.5) * 0.3, len = (34 + r2() * 40) * w * (1 - k * 0.6);
        const q = [b[0] + Math.cos(ang) * len, b[1] + Math.sin(ang) * len * 0.7];
        stmBoltShape(ctx, boltPath(b, q, r2, len * 0.25, 2), 3.4 * w, 0.8, alpha * 0.9);
      }
      stmBoltStar(ctx, b[0], b[1] - 4, 26 * w * (1 - k * 0.4), alpha);
    }
  },
};

Object.assign(FXP.moves, {
  // A descarga deixa pequenos arcos pelo caminho da ponta física durante o golpe.
  'frame.storm'(F, view) {
    const S = view.S, prev = view.Sprev;
    if (F.st !== 'attack' || !S || !S.tip || !prev || !prev.tip || view.t % 3 !== 0 || S.P[PX.zap] < 0.35) return;
    const dx = S.tip[0] - prev.tip[0], dy = S.tip[1] - prev.tip[1];
    const distance = Math.hypot(dx, dy);
    // Não desenha rastros de teleporte ou de uma lança que acabou de reaparecer.
    if (distance < 8 || distance > 120) return;
    Effects.spawn('stmBolt', { a: prev.tip.slice(), b: S.tip.slice(), life: 0.12, w: 0.4, branches: 1 });
  },
  // a lança crava no chão à frente e o corpo passa por cima dela
  'jump.storm'(F, view, e) {
    if (e.n === 1) {
      const x = F.x + F.face * 150;
      stormSpark(x, -4, 16);
      Decals.crack(x, 26, 4, 0);
      Effects.spawn('stmBolt', { a: [x, -6], b: [x - F.face * 40, -120], life: 0.14, w: 0.5, branches: 1 });
      Sound.sfx('land', 0.5); Sound.sfx('zap', 0.4);
    } else {
      Effects.spawn('wind', { follow: () => view.S.hF, r: 110, squash: 0.35, n: 6, spin: 18, life: 0.4, alpha: 0.7, w: 3 });
      Sound.sfx('whoosh', 0.8, { pitch: 0.8 });
    }
  },
  'land.storm'(F, view) {
    const tip = view.S.tip;
    if (tip && tip[1] > -40) { stormSpark(tip[0], -4, 8); Decals.crack(tip[0], 18, 3, 0); }
  },
  // dash aéreo: o corpo vira um relâmpago entre a origem e o destino
  'airdash.storm'(F, view, dx) {
    const a = [F.x - dx * 30, F.y - 100];
    Effects.spawn('stmBolt', { a, b: [a[0] + dx * 300, a[1] - 6], life: 0.22, w: 1, branches: 3, grow: 0.06 });
    stormSpark(a[0], a[1], 12, dx > 0 ? 180 : 0, 90);
    Sound.sfx('zap', 0.7);
  },
  'dash.storm'(F) {
    Effects.spawn('stmBolt', { a: [F.x - F.face * 30, F.y - 90], b: [F.x + F.face * 200, F.y - 96], life: 0.16, w: 0.7, branches: 2 });
  },
  // lança cravada na parede
  'wallGrab.storm'(F, view, e) {
    const x = e.side * WALL_FACE;
    stormSpark(x - e.side * 4, F.y - 120, 12, e.side > 0 ? 180 : 0, 100);
    Sound.sfx('clash', 0.4);
  },
  'wallJump.storm'(F, view, e) {
    stormSpark(e.side * WALL_FACE, F.y - 110, 10, e.side > 0 ? 180 : 0, 90);
  },
  // ---- sequências ----
  // passo curto: um risco de relâmpago rente ao corpo
  zapStep(F) {
    Effects.spawn('stmBolt', { a: [F.x - F.face * 30, F.y - 84], b: [F.x + F.face * 150, F.y - 90], life: 0.14, w: 0.6, branches: 1 });
    stormSpark(F.x, F.y - 4, 6, F.face > 0 ? 180 : 0, 70);
  },
  // a ponta da lança crava no chão para o salto com vara
  vaultPlant(F, view) {
    const tip = view.S.tip || [F.x + F.face * 150, 0];
    const x = tip[0];
    stormSpark(x, -4, 14);
    Decals.crack(x, 24, 4, 0);
    Effects.spawn('stmBolt', { a: [x, -6], b: [x - F.face * 40, -110], life: 0.14, w: 0.5, branches: 1 });
  },
  // lança girando como hélice
  heliSpin(F, view) {
    Effects.spawn('wind', { follow: () => view.S.hF, r: 120, squash: 0.35, n: 6, spin: 18, life: 0.45, alpha: 0.7, w: 3 });
  },
  // raio que desce no pé do martelo
  thunderKick(F, view) {
    Effects.spawn('stmSky', { follow: () => view.S.fF, life: 0.3, w: 1.6 });
    StageFX.flash = Math.max(StageFX.flash, 0.6);
    Camera.shake(8, 0.3);
  },
  // mergulho com a lança: rastro elétrico até o chão
  thunderDive(F, view) {
    const tip = view.S.tip || view.S.hF;
    Effects.spawn('stmBolt', { a: tip.slice(), b: [tip[0] + F.face * 40, 0], life: 0.2, w: 1, branches: 3 });
    StageFX.flash = Math.max(StageFX.flash, 0.5);
  },
});
Object.assign(MVFX_SFX, { zapStep: ['zap', 0.5], vaultPlant: ['land', 0.5], heliSpin: ['whoosh', 0.8], thunderKick: ['thunder', 0.8], thunderDive: ['zap', 0.9] });

// rajada: redemoinho de vento que avança
PROJ.stormGust.draw = (ctx, P, x, y) => {
  const k = P.t / P.life;
  ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const r = 30 + i * 18 + k * 30;
    ctx.lineWidth = 3.5 - i * 0.6;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.5, r, 0, -1.2 + P.t * 0.5 + i, 1.4 + P.t * 0.5 + i); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(255,236,140,${0.5 * (1 - k)})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, 28, 70, 0, 0, TAU); ctx.stroke();
};

// raio rasteiro: faíscas e um arco elétrico colado ao chão
PROJ.stormLine.draw = (ctx, P, x) => {
  const k = P.t / P.life, rr = rng(P.id * 13 + P.t);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, -20, 0, x, -20, 70);
  g.addColorStop(0, `rgba(255,240,170,${0.6 * (1 - k)})`);
  g.addColorStop(1, 'rgba(150,110,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, -16, 70, 30, 0, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  const back = x - sgn(P.vx) * 120;
  stmZap(ctx, jagged([back, -6], [x, -10], rr, 7, 12), 1 - k * 0.6, 1);
  for (let i = 0; i < 2; i++) stmZap(ctx, jagged([x, -6], [x + (rr() - 0.5) * 60, -40 - rr() * 40], rr, 4, 8), 1 - k, 0.7);
  if (P.t % 3 === 0) Decals.scorch(x, 40, '60,52,90', 0.25);
};

// coluna de raio: do lutador no ar até o chão
PROJ.boltBeam.draw = (ctx, P, x, y, G) => {
  const k = P.t / P.life;
  if (P.t >= 2 && P.t < 10) {
    const rr = rng(P.id * 7 + (G.frame >> 1));
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x - 50, 0, x + 50, 0);
    g.addColorStop(0, 'rgba(160,120,255,0)'); g.addColorStop(0.5, `rgba(255,245,200,${0.55 * (1 - k)})`); g.addColorStop(1, 'rgba(160,120,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 50, P.top, 100, -P.top + 6);
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) stmZap(ctx, jagged([x + (rr() - 0.5) * 20, P.top], [x + (rr() - 0.5) * 30, 0], rr, 9, 22), 1, 1.4 - i * 0.3);
    if (P.t === 2) { stormSpark(x, -4, 18); Decals.scorch(x, 70); Camera.shake(7, 0.25); }
  }
};

// ---------- a lança solta do supremo com o desenho do motor 4.0 (draw-storm.js) ----------
// O arremesso e a lança cravada no oponente usavam a lança genérica; agora são a mesma lança da mão, com a fita.
if (typeof stmFreeSpear === 'function') {
  PROJ.thunderSpear.draw = (ctx, P, x, y, G) => {
    const dir = sgn(P.vx);
    const tip = [x + dir * 120, y], butt = [x - dir * 90, y];
    stmBoltHalo(ctx, x, y, 150, 0.8);
    const rr = rng(G.frame >> 1);
    // o rastro: três raios que perseguem a lança
    for (let i = 0; i < 3; i++) stmArc(ctx, jagged([x - dir * (200 + rr() * 120), y + (rr() - 0.5) * 40], [x - dir * 40, y], rr, 6, 16), 0.9, 1.1);
    stmFreeSpear(ctx, butt, tip, 1, G.frame);
  };
  if (FXD.impaledSpear) {
    FXD.impaledSpear.draw = (ctx, e, age, env) => {
      if (e.alive && !e.alive()) { e.life = age; return; }
      const S = e.view.S;
      const c = [lerp(S.hip[0], S.neck[0], 0.55), lerp(S.hip[1], S.neck[1], 0.55)];
      const a = (e.dir > 0 ? 0 : Math.PI) + e.dir * 0.12, ux = Math.cos(a), uy = Math.sin(a);
      stmFreeSpear(ctx, [c[0] - ux * 130, c[1] - uy * 130], [c[0] + ux * 80, c[1] + uy * 80], 0.9, env.frame);
    };
  }
}

// o céu desce na lança (supremo e fecho do combo): a cor do momento esfria e a ponta acende o palco
FXP.moves.skyToSpear = (F, view) => {
  if (typeof Kairos === 'undefined') return;
  const p = (view.S && (view.S.tip || view.S.hF)) || [F.x, F.y - 120];
  Kairos.grade({ sat: 0.7, tint: [0.78, 0.74, 1.08], contrast: 1.12 }, 0.9, 0.8);
  Kairos.light(p[0], p[1], [210, 190, 255], 480, 0.5, 1);
  Kairos.bloom(0.5, 0.4);
};
