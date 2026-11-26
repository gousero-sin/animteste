// Efeitos do Monge Exorcista: impacto de luz sagrada (clarão dourado + pedaços de papel), o
// talismã de papel voando, a marca do selo presa no peito de quem foi selado (com "SELADO!" e o
// sino), o martelo que abre um anel de luz no chão e a coluna de luz do lançador.
'use strict';

const HOLY_RGB = '238,170,52';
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

// estrela de oito pontas do impacto: opaca, com contorno de tinta (luz pura some nos cenários claros)
FXD.exHolyBurst = {
  layer: 'front', life: 0.17,
  draw(ctx, e, age) {
    const [x, y] = e.p, k = age / e.life, R = e.size * (0.55 + 0.6 * Ease.o(Math.min(1, k * 2))), a = 1 - k * k;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(e.rot || 0);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#d98f1f'; ctx.strokeStyle = '#2a1205'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? R * 0.34 : R * (i % 4 ? 0.72 : 1), t = i * TAU / 16;
      ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3c4';
    circle(ctx, 0, 0, R * 0.34 * (1 - k * 0.4)); ctx.fill();
    ctx.restore();
  },
};
function exHolyStar(x, y, size, life = 0.17) { Effects.spawn('exHolyBurst', { p: [x, y], size, life, rot: Math.random() * TAU }); }

FXP.hitTypes.holy = (x, y, dir, big, dmg) => {
  exHolyStar(x, y, 28 + 8 * big);
  sparks(x, y, 7, [255, 200, 90], dir, 560);
  paperScraps(x, y, 2 + big, dir > 0 ? -30 : 210, 120, 380);
  bloodSpray(x, y, Math.round(2 + dmg / 11), dir);
};
FXP.hitTypes.holyBig = (x, y, dir, big, dmg) => {
  exHolyStar(x, y, 46, 0.2);
  holyGlow(x, y, 124, 0.3);
  sparks(x, y, 12, [255, 200, 90], dir, 720, 140);
  paperScraps(x, y, 5, dir > 0 ? -30 : 210, 140, 520);
  bloodSpray(x, y, Math.round(3 + dmg / 10), dir);
  Kairos.debris('ofuda', x, y, 5, { colors: [0xf2e8cc, 0xe8dcb8], size: 11, speed: 460, spread: 200, grav: 620, life: 1.2 });
};
// fim de combo fluido: o quadro em duas cores é o do rito (tinta violeta e papel dourado)
FXP.hitTypes.holyHuge = (x, y, dir, big, dmg) => {
  FXP.hitTypes.holyBig(x, y, dir, big, dmg);
  exHolyStar(x, y, 74, 0.24);
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 236, w: 11, color: '28,10,52', life: 0.38, alpha: 0.8 });
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 230, w: 7, color: HOLY_RGB, life: 0.38 });
  ScreenFX.doFlash(0.1, '255,236,190');
  Camera.shake(10, 0.35);
  Kairos.impactFrame(3, { ink: [34, 12, 60], paper: [255, 232, 170] });
  Kairos.debris('ofuda', x, y, 16, { colors: [0xf2e8cc, 0xe8dcb8, 0xf6efd8], size: 13, speed: 720, spread: 320, grav: 620, life: 1.6 });
  Kairos.light(x, y, [255, 200, 110], 380, 0.35, 0.6);
};

// selado: "SELADO!", o sino e o papel colado na testa e no peito. Um só desenho por lutador, que dura o selo inteiro
// (a alma solta mantém o selo aberto)
const EX_SEAL_ON = [false, false];
FXP.events.seal = (e, G) => {
  const F = G.M.fighters[e.slot], v = G.views[e.slot];
  Sound.sfx('sealBell', 0.8);
  if (EX_SEAL_ON[e.slot]) return;
  EX_SEAL_ON[e.slot] = true;
  Effects.spawn('popText', { p: [F.x, F.y - 230], text: 'SELADO!', color: '255,215,110', size: 40, life: 1 });
  Effects.spawn('sealMark', { view: v, fighter: F, slot: e.slot, max: e.t, life: 90, layer: 'front' });
};

// um talismã colado num ponto do corpo, tremulando; `burn` (0..1) é quanto dele já queimou (a borda de baixo vai sumindo)
function exStuckPaper(ctx, x, y, ang, w, h, burn, age) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang + Math.sin(age * 9) * 0.07);
  const H = h * (1 - burn * 0.75);
  ctx.fillStyle = '#f2e8cc'; ctx.strokeStyle = '#8a6a24'; ctx.lineWidth = 1.4;
  ctx.fillRect(-w / 2, 0, w, H); ctx.strokeRect(-w / 2, 0, w, H);
  ctx.fillStyle = '#b3202a';
  ctx.fillRect(-1.6, 3, 3.2, Math.max(0, H - 8));
  ctx.fillRect(-w * 0.32, H * 0.28, w * 0.64, 2.4);
  ctx.fillRect(-w * 0.32, H * 0.56, w * 0.64, 2.4);
  // a borda queimando
  ctx.fillStyle = '#d9561f';
  ctx.fillRect(-w / 2, H - 1.5, w, 2.6);
  ctx.restore();
}

// a marca do selo: talismã na testa, talismã no peito e o anel de sutra andando em volta da cintura
FXD.sealMark = {
  life: 90,
  draw(ctx, e, age) {
    const F = e.fighter, S = e.view && e.view.S;
    if (!S || !F) return;
    if (F.sealT <= 0 || F.koed) { e.life = Math.min(e.life, age); EX_SEAL_ON[e.slot] = false; return; }
    e.max = Math.max(e.max, F.sealT);
    const burn = clamp(1 - F.sealT / e.max, 0, 1), hr = S.R.hr, k = Math.min(1, age / 0.1);
    const x = lerp(S.hip[0], S.neck[0], 0.55), y = lerp(S.hip[1], S.neck[1], 0.55);
    const up = Math.atan2(S.head[1] - S.neck[1], S.head[0] - S.neck[0]) + Math.PI / 2;
    ctx.save();
    ctx.globalAlpha = k;
    // anel de sutra: tinta por baixo, para aparecer em cenário claro
    ctx.strokeStyle = 'rgba(28,10,52,0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, y, 54, 18, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgb(${HOLY_RGB})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, 54, 18, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#f2e8cc';
    for (let i = 0; i < 8; i++) {
      const a = age * 2.2 + i * TAU / 8;
      ctx.fillRect(x + Math.cos(a) * 54 - 3, y + Math.sin(a) * 18 - 6, 6, 12);
    }
    exStuckPaper(ctx, x, y - 12, 0, 16, 34, burn, age);
    // na testa, como nas histórias de fantasmas: desce do alto da cabeça sobre o rosto
    exStuckPaper(ctx, S.head[0], S.head[1] - hr * 0.8, up, 15, hr * 1.5, burn, age + 1);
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
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, 'rgba(238,170,52,0)');
    g.addColorStop(0.5, `rgba(255,214,110,${0.8 * a})`);
    g.addColorStop(1, 'rgba(238,170,52,0)');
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
