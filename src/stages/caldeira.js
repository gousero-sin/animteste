// Cenário Arena de Lava, no motor Biombo: céu de brasa, coluna de fumaça saindo do vulcão, rios de lava descendo
// a encosta, colunas de basalto e agulhas de obsidiana com rachaduras acesas. As versões acesas (lava, rachaduras)
// são folhas próprias desenhadas por cima com a pulsação como transparência: brilho vivo sem repintar.
'use strict';

const CALDEIRA_CRATER = [-250, -560];
const CALDEIRA_HOT = [255, 132, 52];

function caldeiraVolcanoShape(c) {
  c.beginPath();
  c.moveTo(-1700, 40); c.lineTo(-560, -500); c.lineTo(-380, -548); c.lineTo(-300, -560); c.lineTo(-200, -556);
  c.lineTo(-120, -540); c.lineTo(40, -470); c.lineTo(1100, 40);
  c.closePath();
}

function caldeiraVolcano(c) {
  const g = c.createLinearGradient(0, -560, 0, 40);
  g.addColorStop(0, 'rgb(84,48,50)'); g.addColorStop(0.6, 'rgba(110,62,56,0.95)'); g.addColorStop(1, 'rgba(120,72,60,0)');
  c.fillStyle = g;
  caldeiraVolcanoShape(c); c.fill();
  // encosta do lado da cratera mais escura
  c.save(); c.globalCompositeOperation = 'source-atop';
  const s = c.createLinearGradient(-900, 0, 400, 0);
  s.addColorStop(0, 'rgba(40,20,26,0.35)'); s.addColorStop(1, 'rgba(40,20,26,0)');
  c.fillStyle = s; c.fillRect(-1700, -600, 2800, 700);
  c.restore();
  c.fillStyle = fadeFill(c, [100, 62, 58], 0.75, -300, 30);
  ridge(c, 51, -2900, 2900, 30, -270, -110, true); c.fill();
}

// os rios de lava da encosta (folha acesa, por cima do vulcão)
function caldeiraRivers(c) {
  const rr = rng(1207);
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    let x = -300 + (rr() - 0.5) * 140, y = -548;
    const dir = i % 2 ? 1 : -1, pts = [[x, y]];
    while (y < -40) { y += 40 + rr() * 50; x += dir * (30 + rr() * 60) + (rr() - 0.5) * 40; pts.push([x, y]); }
    for (const [w, col] of [[16, 'rgba(255,110,40,0.28)'], [6, 'rgba(255,150,60,0.9)'], [2.2, 'rgba(255,230,160,0.95)']]) {
      c.strokeStyle = col; c.lineWidth = w * (1 - i * 0.06);
      c.beginPath(); pts.forEach(([px, py], k) => (k ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke();
    }
  }
}

function caldeiraBasalt(c) {
  const rr = rng(733), ink = [92, 58, 54];
  c.fillStyle = fadeFill(c, ink, 0.9, -360, 30);
  for (let i = 0; i < 46; i++) {
    const x = -2700 + i * 118 + rr() * 40, w = 50 + rr() * 50, h = 90 + Math.abs(Math.sin(i * 0.37)) * 220 + rr() * 60;
    c.beginPath();
    c.moveTo(x - w / 2, 30); c.lineTo(x - w / 2, -h); c.lineTo(x - w * 0.15, -h - 16); c.lineTo(x + w / 2, -h + 6); c.lineTo(x + w / 2, 30);
    c.closePath(); c.fill();
  }
}

const CALDEIRA_SPIRES = (() => {
  const rr = rng(91), out = [];
  for (let i = 0; i < 7; i++) out.push({ x: -1900 + i * 620 + rr() * 220, h: 200 + rr() * 220, w: 50 + rr() * 54, seed: 300 + i });
  return out;
})();

function caldeiraSpire(c, s) {
  c.beginPath(); c.moveTo(s.x - s.w, 30); c.lineTo(s.x - s.w * 0.3, -s.h); c.lineTo(s.x + s.w * 0.2, -s.h * 0.92); c.lineTo(s.x + s.w, 30); c.closePath();
}

function caldeiraSpires(c) {
  for (const s of CALDEIRA_SPIRES) {
    c.fillStyle = fadeFill(c, [56, 34, 38], 0.96, -s.h, 30);
    caldeiraSpire(c, s); c.fill();
    // fio de luz quente na aresta virada para o vulcão
    c.strokeStyle = 'rgba(255,150,80,0.35)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(s.x - s.w * 0.9, 0); c.lineTo(s.x - s.w * 0.3, -s.h); c.stroke();
  }
}

// rachaduras incandescentes nas agulhas (folha acesa)
function caldeiraCracks(c) {
  c.lineCap = 'round';
  for (const s of CALDEIRA_SPIRES) {
    const rr = rng(s.seed);
    c.save(); caldeiraSpire(c, s); c.clip();
    for (let k = 0; k < 2; k++) {
      let x = s.x + (rr() - 0.5) * s.w * 0.6, y = -rr() * s.h * 0.3;
      const pts = [[x, y]];
      for (let j = 0; j < 4; j++) { x += (rr() - 0.5) * 22; y -= 16 + rr() * 24; pts.push([x, y]); }
      for (const [w, col] of [[6, 'rgba(255,110,40,0.22)'], [1.8, 'rgba(255,170,80,0.8)']]) {
        c.strokeStyle = col; c.lineWidth = w;
        c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke();
      }
    }
    c.restore();
  }
}

// fumaça: bolhas escuras numa folha, que sobem devagar e abrem
function caldeiraSmokePaint(c) {
  const rr = rng(44);
  for (let i = 0; i < 12; i++) {
    const x = (rr() - 0.5) * 160, y = -rr() * 220, r = 60 + rr() * 70;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(58,36,40,0.5)'); g.addColorStop(1, 'rgba(58,36,40,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
}

function caldeiraSmoke(ctx, cam, V, time) {
  const f = Biombo.frameOf(cam, V, 0.1);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  for (let i = 0; i < 5; i++) {
    const u = ((time * 0.045 + i / 5) % 1), k = 0.7 + u * 1.6;
    const x = CALDEIRA_CRATER[0] + u * 260 + Math.sin(time * 0.3 + i) * 30, y = CALDEIRA_CRATER[1] - 40 - u * 520;
    Biombo.sprite(ctx, 'caldeira:fumaca', [-240, -340, 480, 480], f.sc, caldeiraSmokePaint, x, y, k, { soft: 0.8, alpha: Math.sin(u * Math.PI) * 0.85 });
  }
}

function caldeiraArt(ctx, cam, V, time) {
  const pulse = 0.72 + 0.28 * Math.sin(time * 2.1), slow = 0.8 + 0.2 * Math.sin(time * 1.3);
  caldeiraSmoke(ctx, cam, V, time);
  Biombo.layer(ctx, cam, V, 0.1, 'caldeira:vulcao', [-2900, -620, 5800, 680], caldeiraVolcano, { soft: 0.9, haze: [214, 128, 84, 0.12] });
  Biombo.layer(ctx, cam, V, 0.1, 'caldeira:lava', [-1000, -580, 1600, 640], caldeiraRivers, { soft: 0.6, alpha: 0.55 + 0.45 * pulse });
  const f = Biombo.frameOf(cam, V, 0.1);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  Biombo.glow(ctx, CALDEIRA_CRATER[0], CALDEIRA_CRATER[1], 420, CALDEIRA_HOT, 0.5 * pulse);
  Biombo.layer(ctx, cam, V, 0.28, 'caldeira:basalto', [-2800, -420, 5600, 460], caldeiraBasalt, { soft: 0.45, haze: [214, 128, 84, 0.16] });
  Biombo.layer(ctx, cam, V, 0.46, 'caldeira:agulhas', [-2300, -480, 4600, 520], caldeiraSpires, { soft: 0.2, haze: [214, 128, 84, 0.1] });
  Biombo.layer(ctx, cam, V, 0.46, 'caldeira:rachaduras', [-2300, -480, 4600, 520], caldeiraCracks, { soft: 0.15, alpha: 0.25 + 0.4 * pulse });
  // calor que sobe do chão e o véu de fuligem no alto
  Biombo.wash(ctx, V, 'caldeira:calor', [[0, [255, 120, 50], 0], [0.6, [255, 120, 50], 0], [1, [255, 120, 50], 0.22]], slow);
  Biombo.wash(ctx, V, 'caldeira:fuligem', [[0, [30, 12, 16], 0.45], [0.38, [30, 12, 16], 0], [1, [30, 12, 16], 0]]);
  Biombo.vignette(ctx, V, 0.45, [40, 14, 16]);
}

defineStage({
  id: 'lava', name: 'Arena de Lava', glyph: '炎',
  sky: [[62, 30, 34], [226, 186, 160]],
  skyStops: [[0, [58, 28, 34]], [0.34, [118, 54, 46]], [0.6, [208, 120, 78]], [0.8, [232, 178, 140]], [1, [222, 186, 164]]],
  ink: [120, 96, 88],
  weather: 'embers', wind: 40, music: 'lava',
  art: caldeiraArt,
  wall: WALL_ART.lava,
});
