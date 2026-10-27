// Efeitos do Monge do Vento: impacto de vento (redemoinho + folhas), anel de ar ao pisar no vento,
// folhas soltas, rastros de rajada, tornado do lançador, martelo que levanta poeira e a lâmina de
// vento em meia-lua. Cores: branco-esverdeado do vento e verde de bambu.
'use strict';

const WIND_RGB = '205,255,215';
const LEAF_RGB = [[150, 200, 70], [120, 175, 60], [190, 215, 90]];

Object.assign(PROJ_SFX, { windBlade: 'whoosh' });
Object.assign(MVFX_SFX, { boSlam: ['land', 0.9], gustTrail: ['whoosh', 0.9], twister: ['whoosh', 1] });

function windLeaves(x, y, n, dir = -90, spread = 200, speed = 380) {
  for (let i = 0; i < n; i++) {
    Particles.spawn(PT.DEBRIS, x, y, Math.cos((dir + (Math.random() - 0.5) * spread) * DEG) * speed * (0.5 + Math.random() * 0.6),
      Math.sin((dir + (Math.random() - 0.5) * spread) * DEG) * speed * (0.5 + Math.random() * 0.6),
      { life: 1.4 + Math.random(), size: 4 + Math.random() * 3, drag: 1.6, grav: 260, spin: 10, rgb: LEAF_RGB[i % LEAF_RGB.length] });
  }
}
function windSwirl(x, y, r, life = 0.4, n = 6) {
  Effects.spawn('wind', { p: [x, y], r, squash: 0.45, n, spin: 16, life, alpha: 0.75, w: 3, color: WIND_RGB });
}
function windStreaks(x, y, n, dir) {
  Particles.burst(PT.STREAK, x, y, n, { dir: dir > 0 ? 0 : 180, spread: 16, speed: 900, size: 2, life: 0.25, drag: 2, rgb: [230, 255, 235] });
}

FXP.hitTypes.wind = (x, y, dir, big, dmg) => {
  Effects.spawn('impact', { p: [x, y], size: 44 + 14 * big, color: WIND_RGB, spikes: 9, life: 0.2 });
  windSwirl(x, y, 70 + 20 * big, 0.35);
  windStreaks(x, y, 6, dir);
  windLeaves(x, y, 3 + big * 2, dir > 0 ? -30 : 210, 120, 420);
  bloodSpray(x, y, Math.round(2 + dmg / 11), dir);
};
FXP.hitTypes.windBig = (x, y, dir, big, dmg) => {
  Effects.spawn('impact', { p: [x, y], size: 64, color: WIND_RGB, spikes: 12, life: 0.24 });
  Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 5, color: WIND_RGB, life: 0.3 });
  windSwirl(x, y, 110, 0.45, 8);
  windStreaks(x, y, 12, dir);
  windLeaves(x, y, 7, dir > 0 ? -30 : 210, 140, 560);
  bloodSpray(x, y, Math.round(3 + dmg / 10), dir);
};
FXP.hitTypes.windHuge = (x, y, dir, big, dmg) => {
  FXP.hitTypes.windBig(x, y, dir, big, dmg);
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 220, w: 8, color: '235,255,240', life: 0.4 });
  windSwirl(x, y, 170, 0.6, 10);
  Camera.shake(10, 0.35);
};

Object.assign(FXP.moves, {
  // pisar no vento: anel de ar sob os pés a cada pulo extra
  'jump.wind'(F, view, e) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2, y = Math.max(S.fF[1], S.fB[1]) + 6;
    if (e.n > 1) {
      Effects.spawn('ring', { p: [x, y], r0: 12, r1: 110, squash: 0.28, w: 5, color: WIND_RGB, life: 0.32, alpha: 0.9 });
      windSwirl(x, y, 70, 0.3, 5);
      Sound.sfx('whoosh', 0.8, { pitch: 1.2 });
    } else windLeaves(F.x, -6, 4, -90, 120, 300);
  },
  'land.wind'(F) {
    Effects.spawn('ring', { p: [F.x, -4], r0: 10, r1: 90, squash: 0.2, w: 4, color: WIND_RGB, life: 0.3, alpha: 0.6 });
    windLeaves(F.x, -6, 3, -90, 160, 260);
  },
  'dash.wind'(F) { windStreaks(F.x, F.y - 90, 10, F.face); windLeaves(F.x - F.face * 30, -6, 3, F.face > 0 ? 200 : -20, 60, 300); },
  'airdash.wind'(F, view, dx) { windSwirl(F.x - dx * 40, F.y - 100, 90, 0.35, 7); windStreaks(F.x, F.y - 100, 10, dx); },
  'wallGrab.wind'(F, view, e) { windLeaves(e.side * WALL_FACE - e.side * 6, F.y - 90, 4, e.side > 0 ? 180 : 0, 90, 260); },
  // a cada quadro: planando, o ar passa pelo corpo; parado, uma folha às vezes atravessa a tela
  'frame.wind'(F, view) {
    if (F.anim === 'glide' && view.t % 3 === 0) {
      const S = view.S;
      Particles.spawn(PT.STREAK, S.hip[0] + (Math.random() - 0.5) * 60, S.hip[1] + 20 + Math.random() * 30, (Math.random() - 0.5) * 40, -420,
        { life: 0.3, size: 2, drag: 1, rgb: [230, 255, 235] });
    }
    if (F.st === 'idle' && Math.random() < 0.006) windLeaves(F.x - F.face * 200, F.y - 120 - Math.random() * 80, 1, F.face > 0 ? -10 : 190, 30, 220);
  },
  // martelo: o bastão bate no chão e o vento sai pelos lados
  boSlam(F, view) {
    const tip = view.S.tip || view.S.hF;
    if (tip[1] > -50) {
      Effects.spawn('ring', { p: [tip[0], -4], r0: 10, r1: 150, squash: 0.18, w: 6, color: WIND_RGB, life: 0.35 });
      Particles.burst(PT.DUST, tip[0], -4, 10, { dir: -90, spread: 170, speed: 360, size: 12, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3, rgb: DUST_RGB });
      windLeaves(tip[0], -6, 5, -90, 140, 420);
      Decals.crack(tip[0], 22, 3, 0);
      Camera.shake(6, 0.25);
    }
  },
  // investida: rastro de rajada atrás do corpo
  gustTrail(F) {
    windStreaks(F.x - F.face * 20, F.y - 90, 16, F.face);
    windSwirl(F.x - F.face * 40, F.y - 90, 80, 0.35, 5);
  },
  // tornado do lançador
  twister(F, view) {
    Effects.spawn('wind', { follow: () => [view.S.hip[0] + F.face * 40, view.S.hip[1] - 30], r: 120, squash: 0.3, n: 9, spin: 24, life: 0.55, alpha: 0.8, w: 4, color: WIND_RGB });
    windLeaves(F.x + F.face * 50, -6, 8, -90, 70, 700);
  },
});

// lâmina de vento: duas meias-luas de ar com rastro e folhas presas no giro
PROJ.windBlade.draw = (ctx, P, x, y) => {
  const f = sgn(P.vx) || 1, t = P.t;
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = 0.85 - k * 0.25, off = k * 16 * f;
    ctx.strokeStyle = `rgba(${WIND_RGB},${a})`;
    ctx.lineWidth = 7 - k * 2;
    ctx.beginPath();
    ctx.ellipse(x - off, y, 26, 54, 0, -Math.PI / 2 * f - 0.15 * f + (f < 0 ? Math.PI : 0), Math.PI / 2 * f + 0.15 * f + (f < 0 ? Math.PI : 0), f < 0);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(x + 4 * f, y, 22, 48, 0, -Math.PI / 2 + (f < 0 ? Math.PI : 0), Math.PI / 2 + (f < 0 ? Math.PI : 0), f < 0);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = t * 0.5 + i * 1.57;
    ctx.fillStyle = `rgb(${LEAF_RGB[i % 3].join(',')})`;
    ctx.beginPath();
    ctx.ellipse(x - f * 20 + Math.cos(a) * 18, y + Math.sin(a) * 30, 5, 2.5, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
};
