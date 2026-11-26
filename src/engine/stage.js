// Cenários: registro (defineStage), ajudantes de desenho (paralaxe, cordilheira, telhado, pagode, torii),
// paredes da arena e o fundo de cada quadro. O chão só existe pelas sombras, rachaduras e manchas.
'use strict';

// os três primeiros cenários vivem em src/stages/{templo,tempestade,caldeira}.js, no motor Biombo
const STAGES = {};
const STAGE_ORDER = ['temple', 'storm', 'lava'];

const StageFX = { flash: 0, flashT: 0, bolts: [] };

// Cenário novo (src/stages/<id>.js): defineStage({ id, name, glyph, sky, ink, weather, wind, art, wall, floor, front,
// step, onEvent, reset }). Só id, name, glyph, sky, ink e art são obrigatórios. Ver docs/COMBOS.md §4d.
function defineStage(def) {
  STAGES[def.id] = def;
  if (!STAGE_ORDER.includes(def.id)) STAGE_ORDER.push(def.id);
  STAGE_ART[def.id] = def.art;
  if (def.wall) WALL_ART[def.id] = def.wall;
  return def;
}

function rgbStr(c, a) { return a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; }

// camada em paralaxe: p = profundidade (0 longe, 1 no plano da luta)
function parallaxLayer(ctx, cam, V, p, fn) {
  const q = 0.45 + 0.55 * p;
  const sc = cam.s * q;
  const gx = V.x + V.w / 2 + cam.ox * p - cam.x * p * sc;
  const gy = V.y + V.h / 2 + cam.oy * p + (0 - cam.y) * cam.s;
  ctx.setTransform(sc, 0, 0, sc, gx, gy);
  fn(sc);
}

function fadeFill(ctx, rgb, a, top, bottom) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, rgbStr(rgb, a));
  g.addColorStop(0.65, rgbStr(rgb, a * 0.55));
  g.addColorStop(1, rgbStr(rgb, 0));
  return g;
}

// cordilheira suave com picos (soma de senos com semente): hTop = pico mais alto, hLow = vale
function ridge(ctx, seed, x0, x1, step, hTop, hLow, sharp) {
  const rr = rng(seed);
  const w = [0, 1, 2].map(i => ({ f: (0.0021 + rr() * 0.0012) * (i + 1) * (i + 1), p: rr() * TAU, a: [0.62, 0.28, 0.1][i] }));
  ctx.beginPath();
  ctx.moveTo(x0, 40);
  for (let x = x0; x <= x1 + step; x += step) {
    let k = 0;
    for (const o of w) {
      const s = Math.sin(x * o.f + o.p);
      k += o.a * (sharp ? 1 - Math.pow(Math.abs(s), 0.7) : (s + 1) / 2);
    }
    ctx.lineTo(x, lerp(hLow, hTop, k));
  }
  ctx.lineTo(x1 + step, 40);
  ctx.closePath();
}

// telhado chinês com beirais curvos
function roof(ctx, cx, y, w, h, curl) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - curl, y - curl * 0.8);
  ctx.quadraticCurveTo(cx - w / 2 + w * 0.12, y + h * 0.1, cx - w * 0.3, y - h * 0.55);
  ctx.lineTo(cx + w * 0.3, y - h * 0.55);
  ctx.quadraticCurveTo(cx + w / 2 - w * 0.12, y + h * 0.1, cx + w / 2 + curl, y - curl * 0.8);
  ctx.lineTo(cx + w / 2 - 6, y + 4);
  ctx.lineTo(cx - w / 2 + 6, y + 4);
  ctx.closePath();
}

function drawPagoda(ctx, cx, base, scale, fill, snow) {
  const tiers = 5;
  let y = base, w = 230 * scale;
  ctx.fillStyle = fill;
  ctx.fillRect(cx - w * 0.32, y - 80 * scale, w * 0.64, 80 * scale);
  for (let i = 0; i < tiers; i++) {
    const th = (62 - i * 6) * scale;
    y -= th;
    ctx.fillStyle = fill;
    roof(ctx, cx, y + th * 0.25, w, th * 0.7, 16 * scale);
    ctx.fill();
    if (snow) { ctx.strokeStyle = snow; ctx.lineWidth = 4 * scale; ctx.beginPath(); ctx.moveTo(cx - w * 0.28, y - th * 0.15); ctx.lineTo(cx + w * 0.28, y - th * 0.15); ctx.stroke(); }
    ctx.fillStyle = fill;
    ctx.fillRect(cx - w * 0.22, y + th * 0.2, w * 0.44, th * 0.55);
    w *= 0.84;
  }
  ctx.fillRect(cx - 3 * scale, y - 70 * scale, 6 * scale, 70 * scale);
}

function drawGate(ctx, cx, base, scale, fill, snow) {
  ctx.fillStyle = fill;
  const pw = 22 * scale, gap = 300 * scale, h = 330 * scale;
  ctx.fillRect(cx - gap / 2 - pw / 2, base - h, pw, h);
  ctx.fillRect(cx + gap / 2 - pw / 2, base - h, pw, h);
  ctx.fillRect(cx - gap / 2 - 30 * scale, base - h + 40 * scale, gap + 60 * scale, 16 * scale);
  roof(ctx, cx, base - h + 6 * scale, gap + 150 * scale, 60 * scale, 26 * scale);
  ctx.fill();
  if (snow) {
    ctx.strokeStyle = snow; ctx.lineWidth = 6 * scale; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - gap * 0.55, base - h - 22 * scale); ctx.lineTo(cx + gap * 0.55, base - h - 22 * scale); ctx.stroke();
  }
}

// arte de fundo de cada cenário (defineStage preenche)
const STAGE_ART = {};

// paredes nas bordas da arena (servem para pular e para quicar): placas do próprio cenário,
// opacas perto do chão e dissolvendo para o alto, no mesmo plano da luta
const WALL_FACE = ARENA.half - ARENA.wallPad + 20;

const WALL_ART = {
  temple(ctx, s, x0, time, ink) {
    const g = ctx.createLinearGradient(0, -980, 0, 30);
    g.addColorStop(0, rgbStr(ink, 0));
    g.addColorStop(0.4, rgbStr(ink.map(v => v * 0.82), 0.6));
    g.addColorStop(1, rgbStr(ink.map(v => v * 0.66), 0.96));
    ctx.fillStyle = g;
    ctx.fillRect(Math.min(x0, x0 + s * 700), -980, 700, 1010);
    // blocos de pedra
    ctx.strokeStyle = rgbStr(ink.map(v => v * 0.5), 0.35);
    ctx.lineWidth = 2;
    for (let r = 0; r < 12; r++) {
      const y = -r * 64;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + s * 700, y); ctx.stroke();
      for (let c = 0; c < 8; c++) {
        const x = x0 + s * (((r % 2) * 46) + c * 92 + 20);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 64); ctx.stroke();
      }
    }
    void time;
  },
  storm(ctx, s, x0, time, ink) {
    const rr = rng(s > 0 ? 501 : 502);
    const g = ctx.createLinearGradient(0, -1000, 0, 30);
    g.addColorStop(0, rgbStr(ink, 0));
    g.addColorStop(0.45, rgbStr(ink.map(v => v * 0.8), 0.62));
    g.addColorStop(1, rgbStr(ink.map(v => v * 0.6), 0.97));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0 + s * 700, 30);
    ctx.lineTo(x0, 30);
    for (let y = 0; y > -1000; y -= 50) ctx.lineTo(x0 + s * (rr() * 26 - 4 + (y < -600 ? (-600 - y) * 0.15 : 0)), y);
    ctx.lineTo(x0 + s * 700, -1000);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgbStr(ink.map(v => v * 0.45), 0.4); ctx.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const y = -40 - rr() * 700, x = x0 + s * (30 + rr() * 260);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * (20 + rr() * 60), y - 30 - rr() * 50); ctx.lineTo(x + s * (40 + rr() * 80), y - 10 - rr() * 30); ctx.stroke();
    }
    void time;
  },
  lava(ctx, s, x0, time, ink) {
    const g = ctx.createLinearGradient(0, -960, 0, 30);
    g.addColorStop(0, 'rgba(70,52,50,0)');
    g.addColorStop(0.42, 'rgba(70,52,50,0.6)');
    g.addColorStop(1, 'rgba(48,36,36,0.97)');
    ctx.fillStyle = g;
    ctx.fillRect(Math.min(x0, x0 + s * 700), -960, 700, 990);
    // veias de magma pulsando
    const rr = rng(s > 0 ? 601 : 602);
    const pulse = 0.55 + 0.45 * Math.sin(time * 2.4 + s);
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      let x = x0 + s * (14 + rr() * 200), y = -rr() * 520;
      ctx.strokeStyle = `rgba(255,${(110 + rr() * 60) | 0},40,${0.35 + 0.4 * pulse})`;
      ctx.lineWidth = 2 + rr() * 2.5;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += s * (rr() * 50 - 10); y -= 30 + rr() * 50; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    void ink;
  },
};

function drawWalls(ctx, st) {
  const art = WALL_ART[st.id];
  if (!art) return;
  for (const s of [-1, 1]) {
    const x0 = s * WALL_FACE;
    art(ctx, s, x0, StageFX.time || 0, st.ink);
    if (st.wallEdge === false) continue; // o cenário desenha a própria face da parede
    // face da parede: traço escuro e um fio de luz
    ctx.strokeStyle = rgbStr(st.ink.map(v => v * 0.4), 0.85);
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x0, 30); ctx.lineTo(x0, -620); ctx.stroke();
    const hl = ctx.createLinearGradient(0, -620, 0, 30);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(255,255,255,0.35)');
    ctx.strokeStyle = hl; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0 + s * 6, 30); ctx.lineTo(x0 + s * 6, -620); ctx.stroke();
  }
}

function drawStageBack(ctx, st, cam, V, time) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // o motor Biombo guarda o céu e as camadas prontas em folhas (src/scene/biombo.js)
  if (!st.ownSky) Biombo.sky(ctx, st, V, StageFX.flash);
  const art = STAGE_ART[st.id];
  if (art) art(ctx, cam, V, time, st);
  StageFX.time = time;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
