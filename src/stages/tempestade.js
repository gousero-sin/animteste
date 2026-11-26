// Cenário Planície da Tempestade, no motor Biombo: céu de ardósia esverdeada, nuvens pesadas correndo no alto,
// cortinas de chuva ao longe, torre de vigia em ruínas e moinho quebrado na planície. O relâmpago acende uma
// versão clara da planície, já pintada, por cima da escura: a luz muda sem repintar nada.
'use strict';

const TEMPESTADE_CURTAINS = [[-1700, 0.9], [-600, 0.6], [700, 1], [1800, 0.7]];

// colinas baixas; lit = a mesma colina pintada na cor do clarão
function tempestadeHills(c, seed, x0, x1, top, low, rgb, a) {
  c.fillStyle = fadeFill(c, rgb, a, top - 20, 30);
  ridge(c, seed, x0, x1, 40, top, low, false);
  c.fill();
}

function tempestadeTower(c, x, k, rgb) {
  c.fillStyle = rgbStr(rgb, 0.95);
  c.beginPath();
  c.moveTo(x - 70 * k, 0); c.lineTo(x - 52 * k, -330 * k); c.lineTo(x - 30 * k, -352 * k); c.lineTo(x - 6 * k, -318 * k);
  c.lineTo(x + 18 * k, -370 * k); c.lineTo(x + 50 * k, -336 * k); c.lineTo(x + 70 * k, 0);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(30,34,40,0.55)';
  for (const [dx, dy] of [[-18, -120], [14, -210], [-8, -290]]) c.fillRect(x + dx * k, dy * k, 12 * k, 24 * k); // janelas
}

function tempestadeMill(c, x, k, rgb) {
  c.fillStyle = rgbStr(rgb, 0.95);
  c.beginPath(); c.moveTo(x - 46 * k, 0); c.lineTo(x - 26 * k, -230 * k); c.lineTo(x + 26 * k, -230 * k); c.lineTo(x + 46 * k, 0); c.closePath(); c.fill();
  roof(c, x, -226 * k, 80 * k, 40 * k, 4 * k); c.fill();
  c.strokeStyle = rgbStr(rgb, 0.95); c.lineCap = 'round';
  // pás tortas, uma quebrada
  const hub = [x, -214 * k];
  [[0.5, 190], [2.1, 170], [3.6, 90], [5.1, 180]].forEach(([a, len]) => {
    c.lineWidth = 7 * k;
    c.beginPath(); c.moveTo(hub[0], hub[1]); c.lineTo(hub[0] + Math.cos(a) * len * k, hub[1] + Math.sin(a) * len * k); c.stroke();
    c.lineWidth = 22 * k;
    c.beginPath(); c.moveTo(hub[0] + Math.cos(a) * len * 0.45 * k, hub[1] + Math.sin(a) * len * 0.45 * k); c.lineTo(hub[0] + Math.cos(a) * len * 0.95 * k, hub[1] + Math.sin(a) * len * 0.95 * k); c.stroke();
  });
}

function tempestadePlain(rgb, a) {
  return c => {
    tempestadeHills(c, 41, -2800, 2800, -210, -70, rgb, a);
    tempestadeTower(c, -980, 1, rgb);
    tempestadeMill(c, 1080, 0.95, rgb);
    // capim deitado pelo vento
    c.strokeStyle = rgbStr(rgb, a * 0.8); c.lineWidth = 3; c.lineCap = 'round';
    const rr = rng(733);
    for (let i = 0; i < 160; i++) {
      const x = -2700 + rr() * 5400, h = 18 + rr() * 30;
      c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x - 4, -h * 0.6, x - h * 0.7, -h); c.stroke();
    }
  };
}

// árvores secas curvadas pelo vento (as antigas do cenário, agora pintadas uma vez)
function tempestadeTrees(c) {
  const ink = [62, 72, 82], rr = rng(77);
  c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const x = -2000 + i * 540 + rr() * 200, h = 170 + rr() * 150, lean = -24 - rr() * 30;
    const g = c.createLinearGradient(0, -h, 0, 0);
    g.addColorStop(0, rgbStr(ink, 0.8)); g.addColorStop(1, rgbStr(ink, 0));
    c.strokeStyle = g;
    c.lineWidth = 10;
    c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + lean * 0.2, -h * 0.6, x + lean, -h); c.stroke();
    c.lineWidth = 4;
    for (let b = 0; b < 5; b++) {
      const t = 0.4 + b * 0.12, bx = x + lean * t * t, by = -h * t, len = 40 + rr() * 60;
      c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - len * 0.9, by - len * 0.35 + (b % 2 ? 10 : -6)); c.stroke();
    }
  }
}

// cortina de chuva distante: listras inclinadas que somem embaixo
function tempestadeCurtainPaint(c) {
  const rr = rng(97);
  for (let i = 0; i < 46; i++) {
    const x = -180 + rr() * 360, w = 3 + rr() * 6;
    const g = c.createLinearGradient(0, -520, 0, 0);
    g.addColorStop(0, 'rgba(70,78,90,0)'); g.addColorStop(0.25, `rgba(70,78,90,${0.18 + rr() * 0.14})`); g.addColorStop(1, 'rgba(70,78,90,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x, -520); c.lineTo(x + w, -520); c.lineTo(x + w - 90, 0); c.lineTo(x - 90, 0); c.closePath(); c.fill();
  }
}

// nuvem cheia: bolhas sobrepostas, topo mais claro e barriga escura
function tempestadeCloudPaint(seed) {
  return c => {
    const rr = rng(seed);
    for (let i = 0; i < 16; i++) {
      const x = -230 + rr() * 460, y = -30 + rr() * 60, r = 70 + rr() * 80;
      const g = c.createRadialGradient(x, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, 'rgba(120,128,140,0.7)'); g.addColorStop(0.6, 'rgba(66,72,86,0.62)'); g.addColorStop(1, 'rgba(48,52,64,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
  };
}

function tempestadeClouds(ctx, cam, V, time) {
  const K = V.h / 1080;
  for (let row = 0; row < 2; row++) {
    const rr = rng(77 + row * 13), n = 7, span = V.w + 900 * K;
    for (let i = 0; i < n; i++) {
      const bx = rr() * span - cam.x * cam.s * (0.04 + row * 0.04) + time * (12 + row * 16) * K;
      const x = V.x + ((bx % span) + span) % span - 450 * K;
      const y = V.y + (10 + rr() * 90 + row * 70) * K, k = (0.9 + rr() * 0.7) * K;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      Biombo.sprite(ctx, `tempestade:nuvem${i % 3}`, [-320, -170, 640, 340], 1, tempestadeCloudPaint(500 + (i % 3) * 7), x, y, k * (row ? 0.85 : 1.15), { soft: 0.6, alpha: row ? 0.8 : 1 });
    }
  }
}

function tempestadeArt(ctx, cam, V, time) {
  const fl = StageFX.flash;
  // cortinas de chuva bem longe
  const f = Biombo.frameOf(cam, V, 0.04);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  TEMPESTADE_CURTAINS.forEach(([x, a], i) => {
    const drift = Math.sin(time * 0.07 + i * 2) * 140;
    Biombo.sprite(ctx, 'tempestade:cortina', [-280, -540, 560, 560], f.sc, tempestadeCurtainPaint, x + drift, -60, 1.2, { soft: 0.8, alpha: a });
  });
  Biombo.layer(ctx, cam, V, 0.1, 'tempestade:longe', [-2900, -420, 5800, 470], c => tempestadeHills(c, 31, -2900, 2900, -330, -150, [92, 104, 110], 0.9), { soft: 1, haze: [150, 162, 160, 0.3] });
  Biombo.layer(ctx, cam, V, 0.1, 'tempestade:longe-luz', [-2900, -420, 5800, 470], c => tempestadeHills(c, 31, -2900, 2900, -330, -150, [214, 222, 236], 0.9), { soft: 1, alpha: fl * 0.7 });
  Biombo.layer(ctx, cam, V, 0.24, 'tempestade:planicie', [-2800, -480, 5600, 520], tempestadePlain([78, 90, 98], 0.92), { soft: 0.45, haze: [150, 162, 160, 0.14] });
  Biombo.layer(ctx, cam, V, 0.24, 'tempestade:planicie-luz', [-2800, -480, 5600, 520], tempestadePlain([206, 214, 230], 0.92), { soft: 0.45, alpha: fl * 0.55 });
  Biombo.layer(ctx, cam, V, 0.46, 'tempestade:arvores', [-2300, -400, 4600, 440], tempestadeTrees, { soft: 0.15 });
  tempestadeClouds(ctx, cam, V, time);
  Biombo.wash(ctx, V, 'tempestade:veu', [[0, [24, 28, 38], 0.42], [0.4, [24, 28, 38], 0.0], [1, [24, 28, 38], 0.0]]);
  Biombo.vignette(ctx, V, 0.45, [20, 24, 32]);
}

defineStage({
  id: 'storm', name: 'Planície da Tempestade', glyph: '嵐',
  sky: [[52, 58, 72], [178, 182, 180]],
  skyStops: [[0, [52, 58, 72]], [0.36, [92, 100, 114]], [0.62, [148, 160, 158]], [0.8, [176, 184, 180]], [1, [168, 172, 172]]],
  ink: [96, 100, 116],
  weather: 'rain', wind: -220, music: 'storm',
  art: tempestadeArt,
  wall: WALL_ART.storm,
});
