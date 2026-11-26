// Cenário Santuário Arcano — mundo vivo (só apresentação): janela circular dos mundos com anéis de latão,
// candelabros pendentes, grimórios levitando, páginas iluminadas e fraturas da Dimensão Espelhada nos impactos.
'use strict';

const SNT_SEED = 7309;

const SantuarioWorld = {
  t: 0,
  pulse: 0,
  fracture: 0,
  ringA: 0,
  ringB: 0,
  ringSpeed: 1,
  candAng: 0,
  candVel: 0,
  books: [],
  motes: [],
  pages: [],
  cracks: [],
};

function sntWorldReset() {
  const W = SantuarioWorld, rr = rng(SNT_SEED);
  W.t = 0; W.pulse = 0; W.fracture = 0;
  W.ringA = 0; W.ringB = 0; W.ringSpeed = 1;
  W.candAng = 0; W.candVel = 0;

  W.books = [];
  for (let i = 0; i < 8; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    W.books.push({
      x: side * (260 + (i >> 1) * 155 + (rr() - 0.5) * 40),
      y: -250 - rr() * 210,
      dy: 0, vy: 0,
      ph: rr() * TAU,
      sp: 1.1 + rr() * 0.8,
      w: 22 + rr() * 10,
      col: i % 3 === 0 ? '#6e1b2a' : i % 3 === 1 ? '#1e3554' : '#4b2b58',
    });
  }

  W.motes = [];
  for (let i = 0; i < 36; i++) {
    W.motes.push({
      x: (rr() - 0.5) * 2100,
      y: -30 - rr() * 680,
      vx: (rr() - 0.5) * 14,
      vy: -10 - rr() * 18,
      sz: 1.8 + rr() * 2.8,
      ph: rr() * TAU,
      gold: rr() > 0.28,
    });
  }

  W.pages = [];
  W.cracks = [];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * TAU + (rr() - 0.5) * 0.35;
    W.cracks.push({ ang, len: 120 + rr() * 140, bend: (rr() - 0.5) * 0.45 });
  }
}

function sntSpawnPages(x, y, n) {
  const W = SantuarioWorld, rr = rng(SNT_SEED + Math.floor(W.t * 97) + n * 13);
  for (let i = 0; i < n && W.pages.length < 24; i++) {
    W.pages.push({
      x: x + (rr() - 0.5) * 90,
      y: y - 40 - rr() * 90,
      vx: (rr() - 0.5) * 210,
      vy: -120 - rr() * 160,
      rot: rr() * TAU,
      vrot: (rr() - 0.5) * 6,
      life: 1.8 + rr() * 1.4,
      age: 0,
    });
  }
}

function sntWorldStep(dt, G) {
  const W = SantuarioWorld;
  if (!W.books.length) sntWorldReset();
  const h = Math.min(dt || DT, 0.05);
  W.t += h;
  W.pulse *= Math.exp(-3.2 * h);
  W.fracture *= Math.exp(-1.8 * h);
  W.ringSpeed += (1 - W.ringSpeed) * Math.min(1, 2.2 * h);
  W.ringA += 0.24 * W.ringSpeed * h;
  W.ringB -= 0.16 * W.ringSpeed * h;

  // Pêndulo suave dos candelabros suspensos
  W.candVel += (-9.5 * W.candAng - 1.35 * W.candVel) * h;
  W.candAng = clamp(W.candAng + W.candVel * h, -0.35, 0.35);

  for (const b of W.books) {
    b.vy += (-14 * b.dy - 3.6 * b.vy) * h;
    b.dy += b.vy * h;
  }

  for (const m of W.motes) {
    m.x += (m.vx + Math.sin(W.t * 0.8 + m.ph) * 8) * h;
    m.y += m.vy * h;
    if (m.y < -720) { m.y = -20; m.x = ((m.x + 1100) % 2200) - 1100; }
  }

  for (let i = W.pages.length - 1; i >= 0; i--) {
    const p = W.pages[i];
    p.age += h;
    p.vx *= Math.exp(-1.4 * h);
    p.vy = Math.min(75, p.vy + 140 * h);
    p.x += (p.vx + Math.sin(W.t * 5 + p.rot) * 32) * h;
    p.y += p.vy * h;
    p.rot += p.vrot * h;
    if (p.age >= p.life || p.y > 4) W.pages.splice(i, 1);
  }
  void G;
}

function sntWorldEvent(e, G) {
  const W = SantuarioWorld;
  if (!W.books.length) sntWorldReset();
  if (!e) return;
  if (e.type === 'hit' && (e.big || e.dmg >= 55)) {
    const k = clamp((e.dmg || 60) / 110, 0.4, 1.4);
    W.pulse = Math.min(1.5, W.pulse + 0.55 * k);
    W.fracture = Math.min(1, W.fracture + 0.45 * k);
    W.ringSpeed = Math.min(6, W.ringSpeed + 2.2 * k);
    W.candVel += (e.dir || 1) * 0.45 * k;
    for (const b of W.books) b.vy -= 90 * k;
    sntSpawnPages(e.px || 0, e.py || -90, 4);
    if (typeof Sound !== 'undefined' && e.big >= 2) Sound.sfx('sntGlass', 0.35);
  } else if (e.type === 'superFlash' || e.type === 'roundKO' || e.type === 'cineFinal') {
    W.pulse = 1.6;
    W.fracture = 1;
    W.ringSpeed = 7.5;
    W.candVel += 0.9;
    for (const b of W.books) b.vy -= 170;
    sntSpawnPages(e.x || 0, -140, 8);
    if (typeof Sound !== 'undefined') Sound.sfx('sntRift', 0.45);
  } else if (e.type === 'groundBounce' || e.type === 'wallBounce') {
    W.pulse = Math.min(1.2, W.pulse + 0.35);
    W.candVel += (e.side || 1) * 0.35;
    sntSpawnPages(e.x || 0, -30, 3);
  }
  void G;
}

sntWorldReset();
