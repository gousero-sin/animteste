// Desenho e efeitos dos elementos fixos do cenário (só apresentação; a simulação está em src/engine/fixos.js).
// Lê G.M.fixS a cada quadro e escolhe a arte por `look`: sino, candelabro, lustre-cristal, braseiro (pendurados);
// barril-polvora, barril-oleo, botijao (barris); geiser-lava, geiser-agua, jato-plasma, fenda, jato-gas (gêiseres).
// Origem de cada peça: centro em x, base no y da simulação. Contorno de nanquim #141418, como os props.
'use strict';

const FXF_INK = '#141418';
const FXF_TOP = -1500;          // de onde descem as correntes (acima do quadro de qualquer câmera)
const FXF_COLUMN = 880;         // altura da coluna do gêiser
const FXF_SWAY_DECAY = 1.6;     // por segundo

// cores por gêiser: núcleo, borda e brilho
const FXF_JET = {
  'geiser-lava': { core: [255, 214, 120], edge: [236, 92, 28], glow: [255, 120, 40], vent: '#3a1d12' },
  'geiser-agua': { core: [236, 250, 255], edge: [120, 196, 226], glow: [170, 226, 255], vent: '#2b3a40' },
  'jato-plasma': { core: [230, 250, 255], edge: [90, 200, 255], glow: [120, 160, 255], vent: '#1d2230' },
  'fenda': { core: [236, 200, 255], edge: [150, 70, 220], glow: [170, 90, 255], vent: '#1a1022' },
  'jato-gas': { core: [240, 240, 236], edge: [180, 184, 190], glow: [210, 214, 220], vent: '#3a3a3e' },
};

const FixView = {
  sway: new Map(),     // chave look:x → { a: amplitude, t: fase }
  M: null, last: 0,
  reset() { this.sway.clear(); },
  key(look, x) { return look + ':' + Math.round(x); },
  kick(look, x, amp) {
    const k = this.key(look, x);
    const s = this.sway.get(k) || { a: 0, t: 0 };
    s.a = Math.min(0.32, s.a + amp);
    this.sway.set(k, s);
  },
  angle(look, x, time) {
    const s = this.sway.get(this.key(look, x));
    if (!s) return Math.sin(time * 0.9 + x) * 0.012;
    return Math.sin(time * 5.2) * s.a + Math.sin(time * 0.9 + x) * 0.012;
  },
  step(dt) {
    for (const s of this.sway.values()) s.a *= Math.exp(-FXF_SWAY_DECAY * dt);
  },
};

function fxfStroke(ctx, lw = 3) { ctx.strokeStyle = FXF_INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }

function fxfChain(ctx, x, y0, y1, metal) {
  ctx.strokeStyle = FXF_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
  ctx.strokeStyle = metal || '#7d6a52'; ctx.lineWidth = 2.4;
  ctx.setLineDash([9, 6]); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.setLineDash([]);
}

function fxfGlow(ctx, x, y, r, rgb, a) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbStr(rgb, a));
  g.addColorStop(1, rgbStr(rgb, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function fxfFlame(ctx, x, y, s, time, seed) {
  const w = 6 * s, h = (16 + 4 * Math.sin(time * 11 + seed)) * s;
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x - w * 0.9, y - h * 0.6, x + Math.sin(time * 7 + seed) * 2 * s, y - h);
  ctx.quadraticCurveTo(x + w * 0.9, y - h * 0.6, x + w, y);
  ctx.closePath();
  ctx.fillStyle = '#ffcf6a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - h * 0.3, w * 0.45, h * 0.32, 0, 0, TAU); ctx.fillStyle = '#fff4cf'; ctx.fill();
}

// ---------- pendurados: desenhados com a base em (0, 0), altura própria ----------
const FXF_HANG = {
  sino: {
    h: 120, metal: '#8a6a3a',
    draw(ctx) {
      const g = ctx.createLinearGradient(-50, 0, 50, 0);
      g.addColorStop(0, '#5c3a18'); g.addColorStop(0.35, '#c99a4c'); g.addColorStop(0.55, '#e6be72'); g.addColorStop(1, '#6b4420');
      ctx.beginPath();
      ctx.moveTo(-12, -120); ctx.lineTo(12, -120); ctx.lineTo(14, -108);
      ctx.bezierCurveTo(36, -104, 40, -70, 42, -30); ctx.quadraticCurveTo(44, -10, 54, 0);
      ctx.lineTo(-54, 0); ctx.quadraticCurveTo(-44, -10, -42, -30); ctx.bezierCurveTo(-40, -70, -36, -104, -14, -108);
      ctx.closePath(); ctx.fillStyle = g; ctx.fill(); fxfStroke(ctx, 3.2);
      // faixas e botões do sino de templo
      ctx.strokeStyle = 'rgba(20,20,24,0.55)'; ctx.lineWidth = 2;
      for (const y of [-86, -40, -12]) { ctx.beginPath(); ctx.moveTo(-44 - (y > -30 ? 4 : 0), y); ctx.lineTo(44 + (y > -30 ? 4 : 0), y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(70,44,18,0.75)';
      for (let i = -2; i <= 2; i++) for (const y of [-76, -62, -50]) { ctx.beginPath(); ctx.arc(i * 13, y, 2.6, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, -2, 50, 5, 0, 0, TAU); ctx.fillStyle = '#2a1a0c'; ctx.fill();
    },
  },
  candelabro: {
    h: 96, metal: '#4a4a52',
    draw(ctx, time) {
      ctx.strokeStyle = FXF_INK; ctx.lineWidth = 2.6;
      for (const x of [-66, -22, 22, 66]) { ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(x, -24); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0, -22, 84, 14, 0, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = FXF_INK; ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = '#3c3a44'; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const x = -70 + i * 28, y = -26 - (i % 2) * 4;
        ctx.fillStyle = '#efe4c8'; ctx.fillRect(x - 5, y - 26, 10, 26); ctx.strokeStyle = FXF_INK; ctx.lineWidth = 2; ctx.strokeRect(x - 5, y - 26, 10, 26);
        fxfFlame(ctx, x, y - 26, 0.9, time, i * 1.7);
        fxfGlow(ctx, x, y - 36, 46, [255, 190, 90], 0.22);
      }
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(0, 14); ctx.closePath(); ctx.fillStyle = '#3c3a44'; ctx.fill(); fxfStroke(ctx, 2);
    },
  },
  'lustre-cristal': {
    h: 130, metal: '#b89a52',
    draw(ctx, time) {
      ctx.strokeStyle = FXF_INK; ctx.lineWidth = 7;
      for (const [w, y] of [[96, -60], [62, -96]]) { ctx.beginPath(); ctx.ellipse(0, y, w, 12, 0, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = '#d9b860'; ctx.lineWidth = 3.5;
      for (const [w, y] of [[96, -60], [62, -96]]) { ctx.beginPath(); ctx.ellipse(0, y, w, 12, 0, 0, TAU); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(0, -10); ctx.lineWidth = 6; ctx.strokeStyle = FXF_INK; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#d9b860'; ctx.stroke();
      // gotas de cristal com brilho que corre
      for (let i = 0; i < 13; i++) {
        const a = i / 13 * TAU, ring = i % 2, w = ring ? 62 : 96, y0 = ring ? -96 : -60;
        const x = Math.cos(a) * w, y = y0 + Math.sin(a) * 12, len = 26 + (i % 3) * 8;
        const shine = 0.55 + 0.45 * Math.sin(time * 2.4 + i * 0.9);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + len * 0.6); ctx.lineTo(x, y + len); ctx.lineTo(x + 5, y + len * 0.6); ctx.closePath();
        ctx.fillStyle = `rgba(${200 + 55 * shine | 0},${235 + 20 * shine | 0},255,0.92)`; ctx.fill(); fxfStroke(ctx, 1.6);
      }
      ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(0, 6); ctx.closePath(); ctx.fillStyle = '#e8f6ff'; ctx.fill(); fxfStroke(ctx, 1.6);
      fxfGlow(ctx, 0, -70, 150, [255, 236, 190], 0.2);
    },
  },
  braseiro: {
    h: 84, metal: '#7a5a2a',
    draw(ctx, time) {
      ctx.strokeStyle = FXF_INK; ctx.lineWidth = 2.6;
      for (const x of [-52, 0, 52]) { ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(x, -42); ctx.stroke(); }
      const g = ctx.createLinearGradient(-60, 0, 60, 0);
      g.addColorStop(0, '#5a3a12'); g.addColorStop(0.5, '#d6a848'); g.addColorStop(1, '#5a3a12');
      ctx.beginPath(); ctx.moveTo(-62, -44); ctx.lineTo(62, -44); ctx.quadraticCurveTo(54, -4, 0, 0); ctx.quadraticCurveTo(-54, -4, -62, -44); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); fxfStroke(ctx, 3);
      for (let i = 0; i < 5; i++) fxfFlame(ctx, -40 + i * 20, -44, 1.5, time, i * 2.1);
      fxfGlow(ctx, 0, -70, 160, [255, 150, 60], 0.3);
    },
  },
};

// destroços no chão (st 2): a mesma peça tombada, mais escura
function fxfWreck(ctx, f, art, time) {
  ctx.save();
  ctx.translate(f.cx, 0);
  ctx.rotate(f.look === 'sino' ? -1.35 : 0.18);
  ctx.translate(f.look === 'sino' ? 30 : 0, f.look === 'sino' ? -6 : 0);
  ctx.globalAlpha = 0.9;
  art.draw(ctx, f.look === 'sino' ? time : -99);
  ctx.restore();
  ctx.fillStyle = 'rgba(20,20,24,0.25)';
  ctx.beginPath(); ctx.ellipse(f.cx, 4, 110, 10, 0, 0, TAU); ctx.fill();
}

function fxfHang(ctx, f, time, a) {
  const art = FXF_HANG[f.look] || FXF_HANG.sino;
  if (f.st === 2) { fxfWreck(ctx, f, art, time); return; }
  const y = f.st === 1 ? f.y + f.vy * DT * (a - 1) : f.y;
  const ang = f.st === 0 ? FixView.angle(f.look, f.cx, time) : 0;
  // corrente: inteira pendurado, partida e chicoteando na queda
  ctx.save();
  ctx.translate(f.cx, FXF_TOP);
  ctx.rotate(ang);
  const len = y - art.h - FXF_TOP;
  if (f.st === 0) fxfChain(ctx, 0, 0, len, art.metal);
  else fxfChain(ctx, 0, 0, Math.min(len, f.hangY - art.h - FXF_TOP), art.metal);
  ctx.translate(0, len + art.h);
  if (f.st === 1) ctx.rotate(Math.sin(time * 9) * 0.06);
  art.draw(ctx, time);
  ctx.restore();
  // sombra que cresce no chão enquanto ele cai
  const near = clamp(1 - (-y) / 700, 0.15, 1);
  ctx.fillStyle = `rgba(20,20,24,${0.12 + 0.22 * near})`;
  ctx.beginPath(); ctx.ellipse(f.cx, 4, 50 + 60 * near, 8, 0, 0, TAU); ctx.fill();
}

// ---------- barris ----------
const FXF_BARREL = {
  'barril-polvora': ctx => {
    const g = ctx.createLinearGradient(-27, 0, 27, 0);
    g.addColorStop(0, '#4a2c16'); g.addColorStop(0.45, '#9a6634'); g.addColorStop(1, '#3e2410');
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-31, -35, -22, -70); ctx.lineTo(22, -70); ctx.quadraticCurveTo(31, -35, 22, 0); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); fxfStroke(ctx, 3);
    ctx.strokeStyle = 'rgba(20,20,24,0.4)'; ctx.lineWidth = 1.5;
    for (const x of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(x, -68); ctx.quadraticCurveTo(x * 1.3, -35, x, -2); ctx.stroke(); }
    ctx.fillStyle = '#2c2c32';
    for (const y of [-60, -14]) ctx.fillRect(-27, y - 3, 54, 6);
    ctx.fillStyle = '#efe3c0'; ctx.font = '900 20px serif'; ctx.textAlign = 'center'; ctx.fillText('火', 0, -30);
  },
  'barril-oleo': ctx => {
    ctx.beginPath(); ctx.rect(-25, -70, 50, 70); ctx.fillStyle = '#2f5a6a'; ctx.fill(); fxfStroke(ctx, 3);
    ctx.fillStyle = '#e0b530'; ctx.fillRect(-25, -46, 50, 12);
    ctx.fillStyle = FXF_INK; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-25 + i * 12, -34); ctx.lineTo(-19 + i * 12, -46); ctx.lineTo(-13 + i * 12, -46); ctx.lineTo(-19 + i * 12, -34); ctx.fill(); }
    ctx.fillStyle = 'rgba(150,80,40,0.5)'; ctx.fillRect(-20, -22, 12, 18); ctx.fillRect(8, -66, 10, 10);
    ctx.strokeStyle = FXF_INK; ctx.lineWidth = 2; for (const y of [-58, -12]) { ctx.beginPath(); ctx.moveTo(-25, y); ctx.lineTo(25, y); ctx.stroke(); }
  },
  botijao: ctx => {
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-20, -52); ctx.quadraticCurveTo(-20, -66, 0, -66); ctx.quadraticCurveTo(20, -66, 20, -52); ctx.lineTo(20, 0); ctx.closePath();
    ctx.fillStyle = '#c0392b'; ctx.fill(); fxfStroke(ctx, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-14, -58, 6, 52);
    ctx.beginPath(); ctx.rect(-6, -76, 12, 10); ctx.fillStyle = '#8a8a90'; ctx.fill(); fxfStroke(ctx, 2);
    ctx.beginPath(); ctx.arc(0, -80, 6, 0, TAU); ctx.fillStyle = '#5a5a60'; ctx.fill(); fxfStroke(ctx, 2);
    ctx.fillStyle = '#f2e6c8'; ctx.fillRect(-14, -36, 28, 12); ctx.fillStyle = FXF_INK; ctx.font = '800 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GÁS', 0, -27);
  },
};

function fxfBarrel(ctx, f, time) {
  if (f.st === 2) {
    // marca queimada enquanto o barril não volta
    const fade = clamp(1 - f.t / 600, 0, 1);
    if (fade > 0) { ctx.fillStyle = `rgba(16,14,14,${0.55 * fade})`; ctx.beginPath(); ctx.ellipse(f.cx, 4, 120, 14, 0, 0, TAU); ctx.fill(); }
    return;
  }
  const lit = f.st === 1;
  const jit = lit ? Math.sin(time * 60) * 2 : 0;
  ctx.fillStyle = 'rgba(20,20,24,0.3)'; ctx.beginPath(); ctx.ellipse(f.cx, 4, 32, 7, 0, 0, TAU); ctx.fill();
  ctx.save();
  ctx.translate(f.cx + jit, 0);
  (FXF_BARREL[f.look] || FXF_BARREL['barril-polvora'])(ctx, time);
  if (lit) {
    // pavio queimando e o barril piscando em vermelho mais rápido perto do fim
    const k = 1 - f.fuse / FIX_BARRIL.fuse;
    const blink = Math.sin(time * (10 + 30 * k)) > 0 ? 0.35 + 0.4 * k : 0;
    fxfGlow(ctx, 0, -36, 70 + 30 * k, [255, 50, 20], blink);
    fxfGlow(ctx, 0, -78, 40 + 40 * k, [255, 170, 60], 0.6);
    ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(0, -80, 4 + 2 * Math.sin(time * 40), 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---------- gêiseres ----------
function fxfVent(ctx, f, J, time, warn) {
  const w = f.x1 - f.x0;
  ctx.fillStyle = J.vent;
  ctx.beginPath(); ctx.ellipse(f.cx, 2, w * 0.42, 9, 0, 0, TAU); ctx.fill(); fxfStroke(ctx, 2.4);
  ctx.beginPath(); ctx.ellipse(f.cx, 1, w * 0.26, 5, 0, 0, TAU); ctx.fillStyle = rgbStr(J.edge, 0.35 + 0.5 * warn); ctx.fill();
  fxfGlow(ctx, f.cx, -6, w * (0.5 + 0.6 * warn), J.glow, 0.18 + 0.45 * warn);
  // bolhas e fiapos subindo no aviso
  if (warn > 0) {
    for (let i = 0; i < 7; i++) {
      const p = ((time * (1.2 + warn) + i * 0.37) % 1);
      const x = f.cx + Math.sin(i * 2.3 + time * 3) * w * 0.3;
      ctx.fillStyle = rgbStr(J.core, (1 - p) * 0.8 * warn);
      ctx.beginPath(); ctx.arc(x, -p * 90 * warn, 3 + 4 * (1 - p), 0, TAU); ctx.fill();
    }
  }
}

function fxfColumn(ctx, f, J, time, k) {
  // k: 0..1 da erupção; sobe rápido, segura e se desfaz por cima. Borda opaca normal, só o núcleo soma luz.
  const w = f.x1 - f.x0;
  const rise = clamp(k / 0.18, 0, 1), fade = clamp((1 - k) / 0.35, 0, 1);
  const top = -FXF_COLUMN * (0.35 + 0.65 * rise);
  const layers = [
    { ww: 0.62, col: J.edge, a: 0.62, op: 'source-over' },
    { ww: 0.4, col: J.glow, a: 0.42, op: 'lighter' },
    { ww: 0.2, col: J.core, a: 0.5, op: 'lighter' },
  ];
  ctx.save();
  layers.forEach((L, layer) => {
    const ww = w * L.ww * (0.8 + 0.2 * rise);
    ctx.globalCompositeOperation = L.op;
    const g = ctx.createLinearGradient(0, 0, 0, top);
    g.addColorStop(0, rgbStr(L.col, L.a * fade));
    g.addColorStop(0.65, rgbStr(L.col, L.a * 0.6 * fade));
    g.addColorStop(1, rgbStr(L.col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let s = 0; s <= 12; s++) {
      const y = top * s / 12, wob = Math.sin(time * 14 + s * 1.3 + layer) * ww * 0.14;
      ctx.lineTo(f.cx - ww * (0.5 + 0.55 * s / 12) + wob, y);
    }
    for (let s = 12; s >= 0; s--) {
      const y = top * s / 12, wob = Math.sin(time * 13 + s * 1.7 + layer * 2) * ww * 0.14;
      ctx.lineTo(f.cx + ww * (0.5 + 0.55 * s / 12) + wob, y);
    }
    ctx.closePath(); ctx.fill();
    if (layer === 0) { ctx.strokeStyle = rgbStr([20, 20, 24], 0.35 * fade); ctx.lineWidth = 2.5; ctx.stroke(); }
  });
  // gotas/fagulhas soltas na borda de cima
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 10; i++) {
    const p = (time * 1.6 + i * 0.31) % 1;
    const x = f.cx + Math.sin(i * 2.7) * w * (0.3 + 0.4 * p);
    const y = top * (0.75 + 0.3 * p);
    ctx.fillStyle = rgbStr(J.edge, (1 - p) * 0.8 * fade);
    ctx.beginPath(); ctx.arc(x, y, 4 + 3 * (1 - p), 0, TAU); ctx.fill();
  }
  ctx.restore();
  fxfGlow(ctx, f.cx, top * 0.4, w * 1.6, J.glow, 0.22 * fade);
}

function fxfGeyser(ctx, f, time) {
  const J = FXF_JET[f.look] || FXF_JET['geiser-lava'];
  const toNext = f.next - f.t;
  const warn = f.st === 0 && toNext <= f.warn ? 1 - toNext / f.warn : 0;
  fxfVent(ctx, f, J, time, f.st === 1 ? 1 : warn);
  if (f.st === 1) fxfColumn(ctx, f, J, time, (f.t - (f.next - f.every)) / f.erupt);
}

function drawFixtures(ctx, G, env, layer) {
  const S = G && G.M && G.M.fixS;
  if (!S) return;
  const time = G.time;
  if (FixView.M !== G.M) { FixView.reset(); FixView.M = G.M; FixView.last = time; }
  if (layer === 'back') { FixView.step(clamp(time - FixView.last, 0, 0.1)); FixView.last = time; }
  for (const f of S.list) {
    const front = (f.type === 'lustre' && f.st === 1) || (f.type === 'geiser' && f.st === 1);
    if ((layer === 'front') !== front) continue;
    ctx.save();
    // só os visuais daqui; brasa, liso, varal, gongo, cadinho e o vapor da fundição são desenhados pelo próprio cenário
    if (f.type === 'lustre') fxfHang(ctx, f, time, env.alpha);
    else if (f.type === 'barril') fxfBarrel(ctx, f, time);
    else if (f.type === 'geiser' && !f.clock && FXF_JET[f.look]) fxfGeyser(ctx, f, time);
    ctx.restore();
  }
}

// ---------- eventos da simulação → partículas, tremor e som ----------
const FXF_CRASH_RGB = { sino: [214, 160, 80], candelabro: [90, 90, 100], 'lustre-cristal': [210, 240, 255], braseiro: [255, 150, 60] };

Object.assign(FXP.events, {
  fixBurn(e) {
    Particles.burst(PT.EMBER, e.x, -14, 16, { dir: -90, spread: 70, speed: 420, size: 4, life: 0.8, drag: 1, grav: 600, rgb: [255, 150, 60] });
    Sound.sfx('fixFuse', 0.5);
  },
  fixSlip(e) {
    Particles.burst(PT.SHARD, e.x, -4, 8, { dir: -90, spread: 150, speed: 260, size: 3, life: 0.5, grav: 1400, rgb: [170, 190, 200] });
  },
  fixLantern(e) {
    Particles.burst(PT.EMBER, e.x, e.y - 40, 18, { dir: -90, spread: 160, speed: 380, size: 4, life: 0.9, grav: 900, rgb: [255, 120, 60] });
    Sound.sfx('fixTinkle', 0.5);
  },
  fixGong(e) { Camera.shake(6 + 4 * (e.power || 1), 0.4); },
  fixRattle(e) { Camera.shake(3, 0.2); Sound.sfx('fixCreak', 0.5); },
  fixSpill(e) { Camera.shake(10, 0.5); Sound.sfx('fixMetalCrash', 0.8); },
  fixScald(e) {
    Particles.burst(PT.EMBER, e.x, -10, 20, { dir: -90, spread: 60, speed: 520, size: 4, life: 0.8, grav: 900, rgb: [255, 170, 70] });
    Sound.sfx('fixFuse', 0.6);
  },
  fixCool() {},
  fixRelease(e) {
    Particles.burst(PT.DUST, e.x, -20, 10, { dir: -90, spread: 140, speed: 240, size: 14, life: 0.7, alpha: 0.3, grow: 1.5, drag: 2 });
    Sound.sfx('fixCreak', 0.5);
  },

  fixShake(e) {
    FixView.kick(e.look, e.x, 0.12);
    Particles.burst(PT.DUST, e.x, e.y - 60, 5, { dir: 90, spread: 60, speed: 80, size: 8, life: 0.8, alpha: 0.3, grav: 300, rgb: [200, 190, 170] });
    Sound.sfx(e.look === 'sino' ? 'fixBell' : e.look === 'lustre-cristal' ? 'fixTinkle' : 'fixCreak', 0.55);
  },
  fixDrop(e) {
    Particles.burst(PT.SPARK, e.x, e.y - 120, 8, { dir: -90, spread: 120, speed: 260, size: 3, life: 0.4, grav: 900, rgb: [255, 220, 150] });
    Sound.sfx('fixSnap', 0.7);
  },
  fixCrash(e) {
    const rgb = FXF_CRASH_RGB[e.look] || [180, 170, 150];
    Particles.burst(PT.SHARD, e.x, -20, 22, { dir: -90, spread: 170, speed: 560, size: 7, life: 0.8, drag: 1.2, grav: 1500, spin: 18, rgb });
    Particles.burst(PT.DUST, e.x, -10, 12, { dir: -90, spread: 180, speed: 260, size: 22, life: 0.7, alpha: 0.35, grow: 1.6, drag: 3, rgb: [190, 180, 160] });
    if (e.look === 'braseiro' || e.look === 'candelabro') Particles.burst(PT.EMBER, e.x, -20, 18, { dir: -90, spread: 140, speed: 380, size: 3, life: 1.1, grav: 400, rgb: [255, 170, 70] });
    Camera.shake(9, 0.3);
    Sound.sfx(e.look === 'lustre-cristal' ? 'fixGlassCrash' : 'fixMetalCrash', 0.9);
  },
  fixCrushHit(e) { if (!e.block) Particles.burst(PT.SPARK, e.x, e.y - 80, 10, { dir: -90, spread: 160, speed: 300, size: 3.5, life: 0.35, grav: 600, rgb: [255, 240, 200] }); },
  fixFuse(e) {
    Particles.burst(PT.SPARK, e.x, e.y - 20, 12, { dir: -90, spread: 70, speed: 240, size: 2.6, life: 0.45, grav: 500, rgb: [255, 200, 90] });
    Sound.sfx('fixFuse', 0.6);
  },
  fixBoom(e) {
    Particles.burst(PT.GLOW, e.x, e.y, 1, { speed: 0, size: 220, life: 0.32, alpha: 0.9, grow: 1.5, rgb: [255, 190, 90] });
    Particles.burst(PT.EMBER, e.x, e.y, 34, { dir: -90, spread: 200, speed: 620, size: 3.6, life: 0.9, drag: 1.4, grav: 700, rgb: [255, 150, 50] });
    Particles.burst(PT.SMOKE, e.x, e.y - 20, 14, { dir: -90, spread: 120, speed: 200, size: 40, life: 1.4, alpha: 0.5, grow: 1.8, drag: 2, grav: -60, rgb: [60, 54, 50] });
    Particles.burst(PT.DEBRIS, e.x, e.y, 14, { dir: -90, spread: 150, speed: 520, size: 7, life: 0.9, grav: 1500, spin: 14, rgb: [110, 70, 40] });
    Camera.shake(14, 0.42);
    Sound.sfx('fixBoom', 1);
  },
  fixBlastHit() {},
  fixWarn(e) {
    if (!FXF_JET[e.look]) return; // vapor da fundição: o cenário chia sozinho
    Sound.sfx(e.look === 'jato-plasma' ? 'fixHum' : 'fixRumble', 0.55); },
  fixErupt(e) {
    const J = FXF_JET[e.look];
    if (!J) return;
    Particles.burst(e.look === 'geiser-agua' ? PT.SHARD : PT.EMBER, e.x, -10, 26, { dir: -90, spread: 36, speed: 900, size: 4, life: 0.9, drag: 0.8, grav: 1300, rgb: J.core });
    Particles.burst(PT.SMOKE, e.x, -40, 8, { dir: -90, spread: 50, speed: 320, size: 36, life: 1.1, alpha: 0.32, grow: 1.7, drag: 2, rgb: J.edge });
    Camera.shake(5, 0.4);
    Sound.sfx(e.look === 'geiser-agua' ? 'fixSpout' : e.look === 'jato-plasma' ? 'fixPlasma' : 'fixErupt', 0.85);
  },
  fixGeyserHit() {},
  fixRearm() {},
});
