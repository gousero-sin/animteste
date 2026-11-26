// Cenário Cobertura Lux — mundo vivo (só apresentação): lustre de cristal com física de pêndulo,
// holofotes noturnos da metrópole, arranha-céus iluminados, brilho dourado/carmesim e fagulhas de champanhe.
'use strict';

const LUX_SEED = 8627;

const LuxWorld = {
  t: 0,
  pulse: 0,
  crimson: 0,
  chandAng: 0,
  chandVel: 0,
  towers: [],
  sparks: [],
  bursts: [],
};

function luxWorldReset() {
  const W = LuxWorld, rr = rng(LUX_SEED);
  W.t = 0; W.pulse = 0; W.crimson = 0;
  W.chandAng = 0; W.chandVel = 0;

  W.towers = [];
  for (let i = 0; i < 24; i++) {
    const x = -1480 + i * 128 + (rr() - 0.5) * 36;
    const w = 70 + rr() * 72;
    const h = 190 + rr() * 340 + (Math.abs(x) < 420 ? 90 : 0);
    const cols = Math.max(3, Math.floor(w / 18));
    const rows = Math.max(5, Math.floor(h / 26));
    const lit = [];
    for (let k = 0; k < cols * rows; k++) lit.push(rr() > 0.42 ? (rr() > 0.2 ? 1 : 2) : 0);
    W.towers.push({ x, w, h, cols, rows, lit, spire: rr() > 0.62 });
  }

  W.sparks = [];
  for (let i = 0; i < 32; i++) {
    W.sparks.push({
      x: (rr() - 0.5) * 2100,
      y: -30 - rr() * 680,
      vx: (rr() - 0.5) * 12,
      vy: -8 - rr() * 16,
      sz: 2 + rr() * 3.4,
      ph: rr() * TAU,
    });
  }
  W.bursts = [];
}

function luxSpawnSparkles(x, y, n, red) {
  const W = LuxWorld, rr = rng(LUX_SEED + Math.floor(W.t * 89) + n * 17);
  for (let i = 0; i < n && W.bursts.length < 36; i++) {
    const a = -Math.PI * 0.15 - rr() * Math.PI * 0.7;
    const sp = 120 + rr() * 260;
    W.bursts.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      sz: 2.2 + rr() * 3.2, life: 0.9 + rr() * 0.7, age: 0, red: !!red,
    });
  }
}

function luxWorldStep(dt, G) {
  const W = LuxWorld;
  if (!W.towers.length) luxWorldReset();
  const h = Math.min(dt || DT, 0.05);
  W.t += h;
  W.pulse *= Math.exp(-3.4 * h);
  W.crimson *= Math.exp(-1.2 * h);

  // Pêndulo físico do lustre de cristal
  W.chandVel += (-8.2 * W.chandAng - 1.15 * W.chandVel) * h;
  W.chandAng = clamp(W.chandAng + W.chandVel * h, -0.34, 0.34);

  for (const s of W.sparks) {
    s.x += (s.vx + Math.sin(W.t * 0.7 + s.ph) * 6) * h;
    s.y += s.vy * h;
    if (s.y < -720) { s.y = -18; s.x = ((s.x + 1100) % 2200) - 1100; }
  }
  for (let i = W.bursts.length - 1; i >= 0; i--) {
    const b = W.bursts[i];
    b.age += h;
    b.vy += 420 * h;
    b.x += b.vx * h;
    b.y += b.vy * h;
    if (b.age >= b.life || b.y > 4) W.bursts.splice(i, 1);
  }
  void G;
}

function luxWorldEvent(e, G) {
  const W = LuxWorld;
  if (!W.towers.length) luxWorldReset();
  if (!e) return;
  if (e.type === 'hit' && (e.big || e.dmg >= 55)) {
    const k = clamp((e.dmg || 60) / 110, 0.4, 1.4);
    W.pulse = Math.min(1.5, W.pulse + 0.6 * k);
    W.chandVel += (e.dir || 1) * 0.5 * k;
    luxSpawnSparkles(e.px || 0, e.py || -110, 6, e.big >= 2);
    if (typeof Sound !== 'undefined' && e.big >= 2) Sound.sfx('luxCrystal', 0.35);
  } else if (e.type === 'superFlash' || e.type === 'roundKO' || e.type === 'cineFinal') {
    W.pulse = 1.6;
    W.crimson = 1;
    W.chandVel += 0.95;
    luxSpawnSparkles(e.x || 0, -160, 12, true);
    if (typeof Sound !== 'undefined') Sound.sfx('luxCrystal', 0.5);
  } else if (e.type === 'groundBounce' || e.type === 'wallBounce') {
    W.pulse = Math.min(1.2, W.pulse + 0.38);
    W.chandVel += (e.side || 1) * 0.36;
  }
  void G;
}

luxWorldReset();
