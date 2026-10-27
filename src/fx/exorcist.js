// Efeitos do Monge Exorcista: impacto de luz sagrada (clarão dourado + pedaços de papel), o
// talismã de papel voando, a marca do selo presa no peito de quem foi selado (com "SELADO!" e o
// sino), o martelo que abre um anel de luz no chão e a coluna de luz do lançador.
'use strict';

const HOLY_RGB = '255,225,150';
const PAPER_RGB = [[245, 236, 210], [236, 224, 190], [250, 244, 226]];

Object.assign(PROJ_SFX, { ofuda: 'paper' });
Object.assign(MVFX_SFX, { ringSlam: ['jingle', 0.9], lightPillar: ['sealBell', 0.5] });

function paperScraps(x, y, n, dir = -90, spread = 200, speed = 380) {
  for (let i = 0; i < n; i++) {
    const a = (dir + (Math.random() - 0.5) * spread) * DEG, v = speed * (0.4 + Math.random() * 0.7);
    Particles.spawn(PT.DEBRIS, x, y, Math.cos(a) * v, Math.sin(a) * v,
      { life: 1.2 + Math.random(), size: 4 + Math.random() * 3, drag: 1.8, grav: 380, spin: 12, rgb: PAPER_RGB[i % 3] });
  }
}
function holyGlow(x, y, r, life = 0.3) {
  Effects.spawn('ring', { p: [x, y], r0: 8, r1: r, w: 4, color: HOLY_RGB, life });
}

FXP.hitTypes.holy = (x, y, dir, big, dmg) => {
  Effects.spawn('impact', { p: [x, y], size: 44 + 14 * big, color: HOLY_RGB, spikes: 10, life: 0.2 });
  holyGlow(x, y, 70 + 20 * big);
  sparks(x, y, 8, [255, 236, 170], dir, 600);
  paperScraps(x, y, 2 + big, dir > 0 ? -30 : 210, 120, 380);
  bloodSpray(x, y, Math.round(2 + dmg / 11), dir);
};
FXP.hitTypes.holyBig = (x, y, dir, big, dmg) => {
  Effects.spawn('impact', { p: [x, y], size: 66, color: HOLY_RGB, spikes: 12, life: 0.24 });
  holyGlow(x, y, 130, 0.32);
  sparks(x, y, 14, [255, 236, 170], dir, 760, 140);
  paperScraps(x, y, 5, dir > 0 ? -30 : 210, 140, 520);
  bloodSpray(x, y, Math.round(3 + dmg / 10), dir);
};
FXP.hitTypes.holyHuge = (x, y, dir, big, dmg) => {
  FXP.hitTypes.holyBig(x, y, dir, big, dmg);
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 230, w: 8, color: '255,245,210', life: 0.42 });
  ScreenFX.doFlash(0.18, '255,240,200');
  Camera.shake(10, 0.35);
};

// selado: "SELADO!", o sino e a marca presa no peito enquanto o selo durar
FXP.events.seal = (e, G) => {
  const F = G.M.fighters[e.slot], v = G.views[e.slot];
  Effects.spawn('popText', { p: [F.x, F.y - 230], text: 'SELADO!', color: '255,215,110', size: 40, life: 1 });
  Effects.spawn('sealMark', { follow: () => [lerp(v.S.hip[0], v.S.neck[0], 0.55), lerp(v.S.hip[1], v.S.neck[1], 0.55)], alive: () => F.sealT > 0, life: e.t / 60 + 0.3, layer: 'mid' + e.slot });
  Sound.sfx('sealBell', 0.8);
};

// marca do selo: tira de papel presa no peito + anel de caracteres girando em volta
FXD.sealMark = {
  life: 4,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive() && age > 0.2) { e.life = Math.min(e.life, age + 0.15); }
    const [x, y] = fxPos(e, env);
    const k = Math.min(1, age / 0.15) * Math.min(1, (e.life - age) / 0.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0, k);
    // anel de luz com marcas de sutra
    ctx.strokeStyle = `rgba(${HOLY_RGB},0.55)`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, 58, 20, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,160,0.85)';
    for (let i = 0; i < 8; i++) {
      const a = age * 2.2 + i * TAU / 8;
      const px = x + Math.cos(a) * 58, py = y + Math.sin(a) * 20;
      ctx.fillRect(px - 2, py - 5, 4, 10);
    }
    // talismã preso no peito
    ctx.translate(x, y);
    ctx.rotate(Math.sin(age * 9) * 0.08);
    ctx.fillStyle = '#f2e8cc'; ctx.strokeStyle = '#a07a2a'; ctx.lineWidth = 1.5;
    ctx.fillRect(-8, -18, 16, 36); ctx.strokeRect(-8, -18, 16, 36);
    ctx.fillStyle = '#b3202a';
    ctx.fillRect(-1.5, -14, 3, 22);
    ctx.fillRect(-5, -8, 10, 2.5);
    ctx.fillRect(-5, 0, 10, 2.5);
    ctx.restore();
  },
};

// coluna de luz: feixe dourado que sobe do chão e se desfaz
FXD.lightColumn = {
  life: 0.45,
  draw(ctx, e, age) {
    const [x, y] = e.p, k = age / e.life, a = Math.sin(Math.PI * Math.min(1, k * 1.4)) * (1 - k * 0.5);
    const w = e.w * (0.6 + 0.6 * Math.min(1, k * 3)), top = y - e.h * Math.min(1, k * 4);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, 'rgba(255,215,120,0)');
    g.addColorStop(0.5, `rgba(255,240,190,${0.75 * a})`);
    g.addColorStop(1, 'rgba(255,215,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - w, top, w * 2, y - top);
    ctx.fillStyle = `rgba(255,255,240,${0.6 * a})`;
    ctx.fillRect(x - w * 0.12, top, w * 0.24, y - top);
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  'jump.exorcist'(F, view, e) { if (e.n > 1) { holyGlow(F.x, F.y - 10, 80, 0.28); paperScraps(F.x, F.y - 10, 3, 90, 120, 200); } },
  'land.exorcist'(F) { paperScraps(F.x, -6, 1, -90, 100, 160); },
  // martelo sagrado: anel de luz no chão onde o bastão bate
  ringSlam(F, view) {
    const tip = view.S.tip || view.S.hF;
    Effects.spawn('ring', { p: [tip[0], -4], r0: 10, r1: 160, squash: 0.18, w: 6, color: HOLY_RGB, life: 0.38 });
    Particles.burst(PT.DUST, tip[0], -4, 8, { dir: -90, spread: 170, speed: 320, size: 12, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3, rgb: DUST_RGB });
    paperScraps(tip[0], -8, 4, -90, 140, 420);
    Camera.shake(6, 0.25);
  },
  // coluna de luz do lançador
  lightPillar(F) {
    const x = F.x + F.face * 70;
    Effects.spawn('lightColumn', { p: [x, 0], life: 0.45, w: 60, h: 460 });
    holyGlow(x, -60, 110, 0.35);
    paperScraps(x, -10, 6, -90, 50, 700);
  },
});

// talismã voando: tira de papel com o selo vermelho, um rastro dourado e leve rodopio
PROJ.ofuda.draw = (ctx, P, x, y) => {
  const f = sgn(P.vx) || 1, t = P.t;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x - f * 70, y, x, y);
  g.addColorStop(0, 'rgba(255,215,120,0)');
  g.addColorStop(1, 'rgba(255,225,150,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(x - f * 70, x), y - 6, 70, 12);
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.6) * 0.25 + f * 0.15);
  ctx.fillStyle = '#f2e8cc'; ctx.strokeStyle = '#a07a2a'; ctx.lineWidth = 1.5;
  ctx.fillRect(-9, -22, 18, 44); ctx.strokeRect(-9, -22, 18, 44);
  ctx.fillStyle = '#b3202a';
  ctx.fillRect(-1.6, -18, 3.2, 28);
  ctx.fillRect(-6, -10, 12, 2.6);
  ctx.fillRect(-6, 0, 12, 2.6);
  ctx.fillRect(-4, 10, 8, 2.4);
  ctx.restore();
};
