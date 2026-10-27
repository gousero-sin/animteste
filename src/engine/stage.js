// Cenários: fundo cinza claro (#c4c4c4) com silhuetas discretas em paralaxe que se dissolvem
// antes do chão — o chão só existe pelas sombras, rachaduras e manchas.
'use strict';

const STAGES = {
  temple: {
    id: 'temple', name: 'Templo Nevado', glyph: '寺',
    sky: [[208, 213, 219], [196, 196, 196]], ink: [150, 160, 170],
    weather: 'snow', wind: -50, music: 'temple',
  },
  storm: {
    id: 'storm', name: 'Planície da Tempestade', glyph: '嵐',
    sky: [[148, 152, 166], [196, 196, 198]], ink: [96, 100, 116],
    weather: 'rain', wind: -220, music: 'storm',
  },
  lava: {
    id: 'lava', name: 'Arena de Lava', glyph: '炎',
    sky: [[206, 196, 189], [198, 194, 190]], ink: [120, 96, 88],
    weather: 'embers', wind: 40, music: 'lava',
  },
};
const STAGE_ORDER = ['temple', 'storm', 'lava'];

const StageFX = { flash: 0, flashT: 0, bolts: [] };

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

const STAGE_ART = {
  temple(ctx, cam, V, time, st) {
    const ink = st.ink;
    parallaxLayer(ctx, cam, V, 0.12, () => {
      ctx.fillStyle = fadeFill(ctx, ink, 0.32, -620, -40);
      ridge(ctx, 11, -3200, 3200, 30, -580, -280, true);
      ctx.fill();
      ctx.fillStyle = fadeFill(ctx, [236, 240, 244], 0.55, -620, -380);
      ridge(ctx, 11, -3200, 3200, 30, -580, -280, true);
      ctx.fill();
    });
    parallaxLayer(ctx, cam, V, 0.3, () => {
      ctx.fillStyle = fadeFill(ctx, ink, 0.26, -460, -10);
      ridge(ctx, 23, -3000, 3000, 30, -330, -150, false);
      ctx.fill();
    });
    parallaxLayer(ctx, cam, V, 0.5, (sc) => {
      const g = fadeFill(ctx, ink, 0.34, -560, 0);
      drawPagoda(ctx, -980, -10, 1.15, g, 'rgba(240,244,248,0.5)');
      drawPagoda(ctx, 1050, -10, 0.95, g, 'rgba(240,244,248,0.5)');
      drawGate(ctx, 60, -10, 1.0, g, 'rgba(240,244,248,0.55)');
      void sc;
    });
  },

  storm(ctx, cam, V, time, st) {
    const ink = st.ink;
    parallaxLayer(ctx, cam, V, 0.15, () => {
      ctx.fillStyle = fadeFill(ctx, ink, 0.3, -380, -20);
      ridge(ctx, 31, -3200, 3200, 40, -300, -140, false);
      ctx.fill();
    });
    parallaxLayer(ctx, cam, V, 0.45, () => {
      // árvores secas
      const rr = rng(77);
      ctx.strokeStyle = rgbStr(ink, 0.32);
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const x = -1500 + i * 520 + rr() * 200, h = 160 + rr() * 140;
        const g = ctx.createLinearGradient(0, -h, 0, 0);
        g.addColorStop(0, rgbStr(ink, 0.36)); g.addColorStop(1, rgbStr(ink, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, -h); ctx.stroke();
        ctx.lineWidth = 4;
        for (let b = 0; b < 4; b++) {
          const by = -h * (0.45 + b * 0.14), dir = b % 2 ? 1 : -1, len = 40 + rr() * 50;
          ctx.beginPath(); ctx.moveTo(x + 6, by); ctx.lineTo(x + 6 + dir * len, by - len * 0.6); ctx.stroke();
        }
      }
    });
    // nuvens no topo (tela)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const K = V.h / 1080;
    for (let layer = 0; layer < 2; layer++) {
      const rr = rng(77 + layer * 13);
      for (let i = 0; i < 8; i++) {
        const span = V.w + 600 * K;
        const bx = rr() * span - (cam.x * cam.s * (0.05 + layer * 0.04)) + time * (14 + layer * 18) * K;
        const x = V.x + ((bx % span) + span) % span - 300 * K;
        const y = V.y + (-20 + rr() * 110 + layer * 50) * K;
        const s = (140 + rr() * 160) * K;
        const g = ctx.createRadialGradient(x, y, 0, x, y, s);
        const a = 0.5 - layer * 0.16;
        const col = layer ? '70,72,88' : '52,54,68';
        g.addColorStop(0, `rgba(${col},${a})`);
        g.addColorStop(0.6, `rgba(${col},${a * 0.55})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(x, y, s * 1.7, s * 0.7, 0, 0, TAU); ctx.fill();
      }
    }
  },

  lava(ctx, cam, V, time, st) {
    const ink = st.ink;
    parallaxLayer(ctx, cam, V, 0.12, () => {
      // vulcão com cratera acesa
      ctx.fillStyle = fadeFill(ctx, ink, 0.34, -560, -30);
      ctx.beginPath();
      ctx.moveTo(-1400, 40); ctx.lineTo(-420, -470); ctx.lineTo(-250, -500); ctx.lineTo(-90, -462); ctx.lineTo(900, 40);
      ctx.closePath(); ctx.fill();
      const pulse = 0.75 + 0.25 * Math.sin(time * 2.1);
      const g = ctx.createRadialGradient(-250, -500, 0, -250, -500, 260);
      g.addColorStop(0, `rgba(255,140,60,${0.42 * pulse})`);
      g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(-250, -500, 260, 0, TAU); ctx.fill();
      ctx.fillStyle = fadeFill(ctx, ink, 0.22, -300, -10);
      ridge(ctx, 51, -3200, 3200, 30, -260, -110, true);
      ctx.fill();
    });
    parallaxLayer(ctx, cam, V, 0.45, () => {
      const rr = rng(91);
      for (let i = 0; i < 6; i++) {
        const x = -1600 + i * 640 + rr() * 220, h = 180 + rr() * 200, w = 50 + rr() * 50;
        ctx.fillStyle = fadeFill(ctx, ink, 0.34, -h, 0);
        ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.lineTo(x - w * 0.3, -h); ctx.lineTo(x + w * 0.2, -h * 0.92); ctx.lineTo(x + w, 0); ctx.closePath(); ctx.fill();
      }
    });
    // brilho quente vindo de baixo
    parallaxLayer(ctx, cam, V, 1, () => {
      const pulse = 0.85 + 0.15 * Math.sin(time * 1.3);
      const g = ctx.createLinearGradient(0, -260, 0, 60);
      g.addColorStop(0, 'rgba(255,120,50,0)');
      g.addColorStop(1, `rgba(255,120,50,${0.2 * pulse})`);
      ctx.fillStyle = g;
      ctx.fillRect(-3000, -260, 6000, 400);
    });
  },
};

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
  const fl = StageFX.flash;
  const top = st.sky[0].map(v => clamp(v + fl * 90, 0, 255));
  const bot = st.sky[1].map(v => clamp(v + fl * 40, 0, 255));
  const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
  g.addColorStop(0, rgbStr(top));
  g.addColorStop(1, rgbStr(bot));
  ctx.fillStyle = g;
  ctx.fillRect(V.x, V.y, V.w, V.h);
  const art = STAGE_ART[st.id];
  if (art) art(ctx, cam, V, time, st);
  StageFX.time = time;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
