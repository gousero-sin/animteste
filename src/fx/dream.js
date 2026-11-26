// Efeitos do Senhor do Sono. Linguagem própria: areia dourado-pálida sempre opaca, com contorno de tinta por baixo, porque os
// cenários são claros; nada de `lighter` puro. Impactos de grão, a nuvem em cone, a mariposa, a areia que engole, o redemoinho, o olho
// que fecha sobre a cabeça de quem está com sono, a tela do Sonhar (céu de estrelas sobre areia, desenhado por cima do cenário, sem
// tocar nele) e o vidro de areia que quebra. As peças dos combos estão em dream-pieces.js e o supremo em dream-cine.js.
'use strict';

const SNO_C = { ink: '#2a2110', deep: '#06060e', sand: '#e0c88c', hi: '#f8ecc2', lo: '#a98c52', violet: '#6d55c8', gem: '#8a5cf0', star: '#f7f1d8', bone: '#dbd5c2' };
const SNO_SAND_RGB = [224, 200, 140], SNO_INK_RGB = [16, 12, 40], SNO_PAPER_RGB = [248, 234, 194];
const SNO_SAND_HEX = [0xe0c88c, 0xf8ecc2, 0xa98c52];
const snoLook = () => CHARS.dream.look;
const snoView = (slot) => (typeof G !== 'undefined' && G.views ? G.views[slot] : null);

Kairos.defineKind('snoGrain', T => new T.TetrahedronGeometry(0.62));
Kairos.defineKind('snoMothWing', T => {
  const s = new T.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(0.5, 1.1, -0.7, 1.15); s.quadraticCurveTo(-1, 0.4, -0.3, -0.1); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { snoFlung: 'snoFlick', snoDune: 'snoSlam', snoDoubleBurst: 'snoBurst' });
Object.assign(MVFX_SFX, {
  snoPouchDip: ['snoHiss', 0.5], snoSleeveFx: ['whoosh', 0.5], snoBurstFx: ['snoHiss', 0.8], snoHandSlam: ['snoHiss', 0.7], snoCapeSnap: ['whoosh', 0.6], snoRiseFx: ['snoHiss', 0.8],
  snoSandDrag: ['snoHiss', 0.4], snoBlowFx: ['snoBlow', 1], snoCupFx: ['snoMoth', 0.5], snoMothFree: ['snoMoth', 1], snoFloorSpin: ['snoZone', 0.7], snoLeaveFx: ['snoLeave', 1],
  snoReturnFx: ['snoReturn', 1], snoFlingFx: ['snoFlick', 0.7], snoLandBurst: ['snoSlam', 0.8], snoMistFx: ['snoHiss', 0.5], snoGateFx: ['snoSlam', 0.5], snoWaveFx: ['snoSweep', 0.7], snoXOffer: ['snoChime', 0.7], snoXOpen: ['snoHiss', 1],
});
Object.assign(ELEMENT_SFX, { snoHuge: 'snoSlam' });

// ---------- peças ----------
// nuvem de areia: bolhas opacas com contorno de tinta. pts = [x, y, r]
function snoPuffs(ctx, pts, a, o = {}) {
  const ink = o.ink || SNO_C.ink, col = o.col || SNO_C.sand, lo = o.lo || SNO_C.lo, hi = o.hi || SNO_C.hi;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = ink;
  ctx.beginPath(); for (const p of pts) { ctx.moveTo(p[0] + p[2] + 3, p[1]); ctx.arc(p[0], p[1], p[2] + 3, 0, TAU); } ctx.fill();
  ctx.fillStyle = lo;
  ctx.beginPath(); for (const p of pts) { ctx.moveTo(p[0] + p[2], p[1]); ctx.arc(p[0], p[1], p[2], 0, TAU); } ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); for (const p of pts) { const r = p[2] * 0.82; ctx.moveTo(p[0] + r, p[1] - p[2] * 0.14); ctx.arc(p[0], p[1] - p[2] * 0.14, r, 0, TAU); } ctx.fill();
  ctx.fillStyle = hi;
  ctx.beginPath(); for (const p of pts) { const r = p[2] * 0.2; ctx.moveTo(p[0] - p[2] * 0.26 + r, p[1] - p[2] * 0.42); ctx.arc(p[0] - p[2] * 0.26, p[1] - p[2] * 0.42, r, 0, TAU); } ctx.fill();
  ctx.restore();
}
// sopro de grãos soltos (sim visual): grãos 3D com contorno quando há Kairos, e sempre partículas opacas
function snoSpray(x, y, n, o = {}) {
  Particles.burst(PT.SPARK, x, y, n, { dir: o.dir === undefined ? -90 : o.dir, spread: o.spread || 300, speed: o.speed || 380, size: o.size || 3, life: o.life || 0.6, drag: 1.4, grav: 900, rgb: SNO_SAND_RGB });
  if (Kairos.gl && n >= 10) Kairos.debris('snoGrain', x, y, Math.ceil(n / 4), { dir: o.dir === undefined ? -90 : o.dir, spread: o.spread || 300, speed: o.speed || 420, size: 2.6, life: 0.7, colors: SNO_SAND_HEX, z: 30, vz: 160 });
}
function snoDust(x, y, n, o = {}) {
  Particles.burst(PT.DUST, x, y, n, { dir: o.dir === undefined ? -90 : o.dir, spread: o.spread || 170, speed: o.speed || 200, size: o.size || 15, flat: o.flat, rise: o.rise, life: o.life || 0.6, alpha: o.alpha || 0.5, grow: 1.5, drag: 3, rgb: SNO_SAND_RGB });
}

// ---------- efeitos com forma ----------
// impacto de areia: uma coroa de dentes opaca, com grãos saltando
FXD.snoPuff = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.6 + 0.55 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1), n = e.spikes || 9, rot = rr() * TAU;
    const shape = (rad, inn) => {
      const q = [];
      for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.72 + rr() * 0.5); q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
      poly(ctx, q); ctx.closePath();
    };
    ctx.fillStyle = e.ink || SNO_C.ink; shape(R, 0.46); ctx.fill();
    ctx.fillStyle = e.color || SNO_C.sand; shape(R * 0.74, 0.54); ctx.fill();
    ctx.fillStyle = e.core || SNO_C.hi; shape(R * 0.36, 0.6); ctx.fill();
  },
};
// etiqueta flutuante
FXD.snoTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 24}px Impact, "Arial Narrow Bold", sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = SNO_C.deep;
    ctx.strokeText(e.text, x, y - k * 30);
    ctx.fillStyle = e.color || SNO_C.hi;
    ctx.fillText(e.text, x, y - k * 30);
  },
};
// o olho sobre a cabeça de quem está com sono: a pálpebra desce com o Sono; dormindo, fecha e sobe o zZz
function snoDrawEye(ctx, x, y, r, shut, t, tier) {
  const W = r * 1.25, H = r * 0.82 * (1 - shut * 0.9);
  const almond = (hk) => { ctx.beginPath(); ctx.moveTo(x - W, y); ctx.quadraticCurveTo(x, y - r * 1.3 * hk, x + W, y); ctx.quadraticCurveTo(x, y + r * 1.0 * hk, x - W, y); ctx.closePath(); };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  almond(1); ctx.fillStyle = SNO_C.deep; ctx.strokeStyle = SNO_C.deep; ctx.lineWidth = 5; ctx.stroke(); ctx.fill();
  almond(0.86); ctx.fillStyle = '#f4f0e6'; ctx.fill();
  ctx.save(); almond(0.86); ctx.clip();
  // íris que desce com o sono
  ctx.fillStyle = tier >= 2 ? '#8a5cf0' : '#6d55c8'; circle(ctx, x, y + shut * r * 0.34, r * 0.5); ctx.fill();
  ctx.fillStyle = SNO_C.deep; circle(ctx, x, y + shut * r * 0.34, r * 0.24); ctx.fill();
  // a pálpebra: desce de cima
  ctx.fillStyle = '#4a3f8c';
  ctx.fillRect(x - W - 2, y - r * 1.4, W * 2 + 4, r * 1.4 * 0.7 + (shut * r * 1.65 - r * 0.42));
  ctx.restore();
  // borda da pálpebra e cílios
  ctx.strokeStyle = SNO_C.deep; ctx.lineWidth = 2.6;
  const yl = y - r * 0.42 + shut * r * 0.75;
  poly(ctx, [[x - W * 0.9, yl + r * 0.08], [x, yl], [x + W * 0.9, yl + r * 0.08]]); ctx.stroke();
  void H; void t;
  ctx.restore();
}
FXD.snoMark = {
  life: 1e6,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot], O = M && M.fighters[1 - e.slot];
    if (!F || !O || F.char !== 'dream') { e.life = 0; return; }
    const v = snoView(O.slot);
    if (!v || !v.S || O.snoSleep === undefined || M.cine || M.phase !== 'fight') return;
    const sleep = O.snoSleep, asleep = O.st === 'snoNap';
    if (sleep < 5 && !asleep) return;
    const H = v.S.head, x = H[0], y = Math.min(H[1], v.S.neck[1]) - 54, tier = snoTier(sleep);
    const bob = Math.sin(env.time * (asleep ? 2 : 3)) * 2;
    if (asleep) {
      // fechado: uma curva com cílios, e o tempo que falta numa barrinha
      ctx.strokeStyle = SNO_C.deep; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 20, y + bob); ctx.quadraticCurveTo(x, y + 12 + bob, x + 20, y + bob); ctx.stroke();
      ctx.strokeStyle = '#f4f0e6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 20, y + bob); ctx.quadraticCurveTo(x, y + 12 + bob, x + 20, y + bob); ctx.stroke();
      ctx.font = '700 24px Impact, sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 4; ctx.strokeStyle = SNO_C.deep; ctx.lineJoin = 'round';
      for (let i = 0; i < 3; i++) {
        const u = (env.time * 0.7 + i / 3) % 1, zx = x + 22 + u * 26 + Math.sin(u * 9) * 5, zy = y - 8 - u * 46;
        ctx.globalAlpha = 1 - u; ctx.font = `700 ${16 + u * 16}px Impact, sans-serif`;
        ctx.strokeText('z', zx, zy); ctx.fillStyle = SNO_C.hi; ctx.fillText('z', zx, zy);
      }
      ctx.globalAlpha = 1;
      const left = clamp(O.snoNapT / SNO_NAP_LEN, 0, 1);
      ctx.fillStyle = SNO_C.deep; ctx.fillRect(x - 32, y + 18, 64, 8);
      ctx.fillStyle = SNO_C.hi; ctx.fillRect(x - 30, y + 20, 60 * left, 4);
      return;
    }
    snoDrawEye(ctx, x, y + bob, 15 + tier * 2, clamp(sleep / SNO_MAX, 0, 1), env.time, tier);
    if (tier >= 2) {
      ctx.font = '700 17px Impact, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = SNO_C.deep;
      const txt = O.snoNapPend ? 'ADORMECENDO' : 'PESADO';
      ctx.strokeText(txt, x, y - 25 + bob); ctx.fillStyle = '#e6dcff'; ctx.fillText(txt, x, y - 25 + bob);
    }
  },
};
// quem dorme balança em volta de um pequeno redemoinho de grãos
FXD.snoNapSand = {
  life: 2,
  step(e, age, env) { const O = env.M.fighters[e.target]; if (O.st !== 'snoNap' && !e.gone) { e.gone = true; e.life = age + 0.2; } },
  draw(ctx, e, age, env) {
    const O = env.M.fighters[e.target], t = env.time;
    ctx.fillStyle = SNO_C.ink;
    for (let i = 0; i < 26; i++) { const a = t * 2 + i * 1.3, r = 34 + (i * 7) % 30, h = (i * 13 + t * 40) % 130; ctx.fillRect(O.x + Math.cos(a) * r - 2.2, -h - 1.6, 4.4, 4.4); }
    for (let i = 0; i < 26; i++) { const a = t * 2 + i * 1.3, r = 34 + (i * 7) % 30, h = (i * 13 + t * 40) % 130; ctx.fillStyle = i % 3 ? SNO_C.sand : SNO_C.hi; ctx.fillRect(O.x + Math.cos(a) * r - 1.5, -h - 2, 3, 3); }
  },
};

// ---------- a tela do Sonhar ----------
const SNO_REALM_STARS = (() => { const rr = rng(77), o = []; for (let i = 0; i < 130; i++) o.push({ x: rr(), y: Math.pow(rr(), 1.5), s: rr() < 0.12 ? 3.2 : 1 + rr() * 1.3, p: rr() * TAU }); return o; })();
function snoDrawDunes(ctx, V, fy, off, h, freq, col) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(V.x, fy + 4);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, x = V.x + u * V.w, w = u * V.w + off;
    ctx.lineTo(x, fy - h * (0.5 + 0.34 * Math.sin(w * freq) + 0.16 * Math.sin(w * freq * 2.3 + 1.7)));
  }
  ctx.lineTo(V.x + V.w, fy + 4); ctx.closePath(); ctx.fill();
}
// o céu e o chão do sonho, em coordenadas de tela. k = quanto já tomou o palco. A faixa dos lutadores fica clara: eles são pretos
function snoDrawDreamWorld(ctx, env, k, t) {
  const V = env.V, c = env.cam, fy = Camera.toScreen(V, c, 0, 0)[1], Z = c.s, K = V.h / 1080;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = k;
  const sky = ctx.createLinearGradient(0, V.y, 0, Math.max(V.y + 10, fy));
  sky.addColorStop(0, '#12133f'); sky.addColorStop(0.3, '#2c2a74'); sky.addColorStop(0.58, '#7a63b0'); sky.addColorStop(0.8, '#d4afc0'); sky.addColorStop(1, '#f6dfb8');
  ctx.fillStyle = sky; ctx.fillRect(V.x, V.y, V.w, V.h);
  // estrelas: só na parte escura do céu, com um pouco de paralaxe
  const skyH = Math.max(1, fy - V.y), px = c.x * 0.02 * Z;
  for (const st of SNO_REALM_STARS) {
    const y = V.y + st.y * skyH * 0.62, x = V.x + (((st.x * V.w * 1.2 - px) % V.w) + V.w) % V.w, tw = 0.5 + 0.5 * Math.sin(t * 1.4 + st.p);
    ctx.globalAlpha = k * (0.35 + 0.65 * tw) * (1 - st.y * 0.6);
    if (st.s > 3) snoSpark(ctx, x, y, st.s * 1.5 * K + tw * 2, SNO_C.star);
    else { ctx.fillStyle = SNO_C.star; ctx.fillRect(x, y, st.s * K + 0.6, st.s * K + 0.6); }
  }
  ctx.globalAlpha = k;
  // a lua em foice, enorme, atrás de tudo
  const mx = V.x + V.w * 0.72 - c.x * 0.03 * Z, my = V.y + skyH * 0.28, mr = 92 * K * Math.max(0.8, Z);
  ctx.fillStyle = '#f4ecd2'; circle(ctx, mx, my, mr); ctx.fill();
  const moonCut = ctx.createLinearGradient(0, my - mr, 0, my + mr);
  moonCut.addColorStop(0, '#191a50'); moonCut.addColorStop(1, '#3a3686');
  ctx.fillStyle = moonCut; circle(ctx, mx - mr * 0.42, my - mr * 0.12, mr * 0.9); ctx.fill();
  // portas ao longe, de pé na areia, com luz por dentro
  for (const [wx, sc] of [[-0.34, 1], [0.12, 0.72], [0.46, 0.9]]) {
    const dx = V.x + V.w * (0.5 + wx) - c.x * 0.1 * Z, dh = 150 * K * sc * Z, dw = dh * 0.46, base = fy - 6 * K;
    const arch = (w, top) => { ctx.beginPath(); ctx.moveTo(dx - w, base); ctx.lineTo(dx - w, top + w); ctx.arc(dx, top + w, w, Math.PI, 0); ctx.lineTo(dx + w, base); ctx.closePath(); };
    ctx.fillStyle = '#3e3580'; arch(dw / 2 + 7 * K, base - dh - 7 * K); ctx.fill();
    const glow = ctx.createLinearGradient(0, base - dh, 0, base);
    glow.addColorStop(0, '#2c2a74'); glow.addColorStop(0.5, '#a78fd0'); glow.addColorStop(1, '#fbe9c0');
    ctx.fillStyle = glow; arch(dw / 2, base - dh); ctx.fill();
    ctx.fillStyle = '#5a4c98'; ctx.beginPath(); ctx.moveTo(dx + dw / 2, base - dh * 0.74); ctx.lineTo(dx + dw * 0.86, base - dh * 0.66); ctx.lineTo(dx + dw * 0.86, base - 2); ctx.lineTo(dx + dw / 2, base); ctx.closePath(); ctx.fill();
  }
  // dunas em camadas
  snoDrawDunes(ctx, V, fy, c.x * 0.25 * Z + 300, 120 * K * Z, 0.006 / K, '#b79ab8');
  snoDrawDunes(ctx, V, fy, c.x * 0.5 * Z, 74 * K * Z, 0.009 / K, '#e0bda6');
  // o chão de areia, com ondinhas que respeitam a câmera
  const sand = ctx.createLinearGradient(0, fy, 0, V.y + V.h);
  sand.addColorStop(0, '#f6e2b0'); sand.addColorStop(0.5, '#e6c98c'); sand.addColorStop(1, '#c9a468');
  ctx.fillStyle = sand; ctx.fillRect(V.x, fy, V.w, V.y + V.h - fy);
  ctx.strokeStyle = 'rgba(150,112,64,0.5)'; ctx.lineWidth = 2 * K;
  for (let i = 0; i < 6; i++) {
    const y = fy + (8 + i * i * 7) * K * Z;
    ctx.beginPath();
    for (let j = 0; j <= 30; j++) { const x = V.x + V.w * j / 30, w = (x - V.x) / Z + c.x; const yy = y + Math.sin(w * 0.018 + i * 2 + t * 0.2) * (3 + i) * K; if (j) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); }
    ctx.stroke();
  }
  ctx.restore();
}
FXD.snoRealm = {
  layer: 'back', life: 1e5,
  step(e, age, env) {
    const F = env.M.fighters[e.slot], want = F.snoRealmT > 0 && !env.M.cine ? 1 : 0;
    e.k = approach(e.k || 0, want, want ? 0.03 : 0.06);
    e.t = (e.t || 0) + DT;
    if (!want && e.k <= 0.002) e.life = 0;
  },
  draw(ctx, e, age, env) {
    if (!e.k) return;
    snoDrawDreamWorld(ctx, env, Ease.sine(e.k), e.t);
    // as paredes viram dois pilares de areia altos: o limite continua à vista
    Camera.apply(ctx, env.V, env.cam);
    ctx.globalAlpha = e.k;
    for (const s of [-1, 1]) {
      const x = s * WALL_FACE;
      ctx.fillStyle = SNO_C.deep; ctx.fillRect(s > 0 ? x : x - 90, -1400, 90, 1402);
      ctx.fillStyle = '#3d3380'; ctx.fillRect(s > 0 ? x + 6 : x - 96 + 6, -1400, 84, 1400);
      ctx.fillStyle = SNO_C.sand; ctx.fillRect(s > 0 ? x : x - 6, -1400, 6, 1400);
    }
    ctx.globalAlpha = 1;
  },
};
// por cima de tudo, areia que sobe devagar e mariposas sem pressa: o sonho é lento e bonito
FXD.snoRealmFront = {
  layer: 'front', life: 1e5,
  step(e, age, env) {
    const F = env.M.fighters[e.slot];
    e.k = approach(e.k || 0, F.snoRealmT > 0 && !env.M.cine ? 1 : 0, 0.04);
    if (!(F.snoRealmT > 0) && e.k <= 0.002) e.life = 0;
  },
  draw(ctx, e, age, env) {
    const c = env.cam, W = 900, x0 = c.x - W, look = snoLook(), t = env.time;
    ctx.globalAlpha = e.k;
    ctx.fillStyle = SNO_C.ink;
    for (let i = 0; i < 46; i++) { const x = x0 + ((i * 137.5 + t * (8 + i % 7) * 3) % (W * 2)), y = -((i * 61 + t * (14 + i % 5) * 2) % 520); ctx.fillRect(x - 1.9, y - 1.3, 3.8, 3.8); }
    for (let i = 0; i < 46; i++) { const x = x0 + ((i * 137.5 + t * (8 + i % 7) * 3) % (W * 2)), y = -((i * 61 + t * (14 + i % 5) * 2) % 520); ctx.fillStyle = i % 4 ? SNO_C.sand : SNO_C.hi; ctx.fillRect(x - 1.3, y - 1.7, 2.6, 2.6); }
    for (let i = 0; i < 4; i++) {
      const a = t * (0.3 + i * 0.07) + i * 1.8;
      snoDrawMoth(ctx, c.x + Math.cos(a) * (220 + i * 90), -180 - i * 40 + Math.sin(a * 2.3) * 60, Math.sin(a * 1.4) * 0.7 - Math.PI / 2, Math.abs(Math.sin(t * 9 + i)), 8 + i, look, e.k);
    }
  },
};
// o sonho quebra: o céu vira cacos que caem, opacos, sobre a tela inteira
FXD.snoGlass = {
  layer: 'screen', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, V = env.V, rr = rng(e.seed), n = 34;
    for (let i = 0; i < n; i++) {
      const cx = V.x + rr() * V.w, cy = V.y + rr() * V.h * 0.8, r = (34 + rr() * 80) * V.h / 1080, a0 = rr() * TAU, vx = (rr() - 0.5) * 300, spin = (rr() - 0.5) * 7, tone = rr();
      const y = cy + k * k * V.h * (0.9 + rr() * 0.5), x = cx + vx * k;
      ctx.save();
      ctx.globalAlpha = clamp(1.2 - k * 1.3, 0, 1);
      ctx.translate(x, y); ctx.rotate(a0 + spin * k);
      ctx.fillStyle = tone < 0.34 ? '#2c2a74' : tone < 0.66 ? '#d4afc0' : '#f6e2b0';
      ctx.strokeStyle = SNO_C.deep; ctx.lineWidth = 2.5;
      poly(ctx, [[-r, -r * 0.3], [r * 0.5, -r * 0.7], [r * 0.7, r * 0.4], [-r * 0.2, r * 0.7]]); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; poly(ctx, [[-r * 0.7, -r * 0.3], [r * 0.3, -r * 0.5]]); ctx.stroke();
      ctx.restore();
    }
  },
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  snoGrit: (x, y, dir, big) => { Effects.spawn('snoPuff', { p: [x, y], size: 30 + big * 12, spikes: 8 }); snoSpray(x, y, 6, { dir: dir > 0 ? -20 : 200, spread: 130, speed: 380 }); },
  snoBurst: (x, y, dir, big) => {
    Effects.spawn('snoPuff', { p: [x, y], size: 54 + big * 16, spikes: 11 });
    snoSpray(x, y, 16, { spread: 340, speed: 520 });
    snoDust(x, y, 6, { spread: 360, speed: 200 });
    Kairos.wave(x, y, { amp: 8 + big * 6, r: 200, life: 0.26 });
  },
  snoThud: (x, y, dir, big) => {
    Effects.spawn('snoPuff', { p: [x, y], size: 36 + big * 12, spikes: 7, color: '#ded6c0', core: '#6d55c8', ink: SNO_C.deep });
    snoDust(x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 230, size: 11, alpha: 0.4 });
  },
  snoBlade: (x, y, dir, big) => {
    Effects.spawn('snoPuff', { p: [x, y], size: 58, spikes: 13, core: '#ffffff' });
    Effects.spawn('slash', { p: [x, y], r: 90, face: dir, a0: -30, a1: 30, color: '224,200,140', life: 0.14 });
    snoSpray(x, y, 12, { dir: dir > 0 ? 0 : 180, spread: 60, speed: 620 });
    void big;
  },
  snoSandHand: (x, y, dir, big) => {
    Effects.spawn('snoPuff', { p: [x, y], size: 76 + big * 12, spikes: 12 });
    snoSpray(x, y, 22, { spread: 340, speed: 640 });
    snoDust(x, y, 10, { spread: 360, speed: 260, size: 20 });
    Kairos.wave(x, y, { amp: 16, r: 300, life: 0.3 });
    Camera.shake(8, 0.26);
  },
  snoMothHit: (x, y, dir) => {
    Effects.spawn('snoPuff', { p: [x, y], size: 38, spikes: 8, color: '#efe8d2', core: '#8a5cf0' });
    if (Kairos.gl) Kairos.debris('snoMothWing', x, y, 6, { spread: 360, speed: 340, size: 9, colors: [0xefe8d2, 0xb7ad90], life: 1.5, z: 30, vz: 120, grav: 500, floats: true });
    snoSpray(x, y, 7, { dir: dir > 0 ? 0 : 180, spread: 120, speed: 320 });
  },
  // fim do combo: quadro de impacto em tinta azul e areia clara, e o céu aparece por um instante
  snoHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: SNO_INK_RGB, paper: SNO_PAPER_RGB });
    Kairos.grade({ sat: 0.82, tint: [1.02, 0.98, 1.1], contrast: 1.14 }, 0.5, 0.7);
    Effects.spawn('snoPuff', { p: [x, y], size: 112, spikes: 15, core: '#ffffff' });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 210, w: 7, color: '224,200,140', life: 0.32 });
    snoSpray(x, y, 30, { spread: 350, speed: 820, size: 3.6 });
    snoDust(x, y, 12, { spread: 360, speed: 340, size: 26 });
    Camera.shake(12, 0.34);
    void dmg; void dir; void big;
  },
  // a reserva paga: a parte branca da barra estoura em cima de quem sonhou
  snoDreamPay: (x, y) => {
    Kairos.impactFrame(3, { ink: SNO_INK_RGB, paper: [255, 255, 255] });
    Effects.spawn('snoPuff', { p: [x, y], size: 130, spikes: 16, color: '#ffffff', core: '#8a5cf0', ink: '#2a1e6a' });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 280, w: 8, color: '138,92,240', life: 0.4 });
    snoSpray(x, y, 26, { spread: 350, speed: 760 });
    Camera.shake(14, 0.4);
  },
  // o golpe seco que acorda: um estalo de dedo, curto, sem areia nenhuma por um instante
  snoSnap: (x, y, dir) => {
    Effects.spawn('snoPuff', { p: [x, y], size: 150, spikes: 18, color: '#ffffff', core: SNO_C.hi, ink: SNO_C.deep });
    Effects.spawn('speedlines', { dir, life: 0.4, n: 26, alpha: 0.7 });
  },
});

// ---------- golpes ----------
Object.assign(FXP.moves, {
  'frame.dream'(F, view) {
    if (!view.S) return;
    if (F.anim === 'intro') {
      if (F.af === 2) Effects.spawn('snoMound', { slot: F.slot, x: F.x, life: 1.5 });
      if (F.af === 40) Sound.sfx('snoHiss', 1);
      if (F.af === 100) Sound.sfx('snoChime', 0.8);
    }
    if (F.anim === 'victory' && F.af === 34) Sound.sfx('snoHiss', 0.7);
    if (F.anim === 'victory' && F.af === 34 && view.extra) view.extra.burst(view.S.hF[0], view.S.hF[1], 26, 260);
  },
  'land.dream'(F, view) { snoDust(F.x, -3, 5, { spread: 170, speed: 120, size: 12, flat: 0.3, alpha: 0.4 }); if (view.extra) view.extra.flare = 0.14; },
  'jump.dream'(F, view, e) { if (e.n > 1) { snoDust(F.x, F.y - 6, 6, { dir: 90, spread: 90, speed: 150, size: 13 }); if (view.extra) view.extra.burst(F.x, F.y - 20, 14, 200); } },
  'dash.dream'(F, view) { if (view.extra && view.S) view.extra.burst(view.S.hip[0], view.S.hip[1], 12, 200); },

  // a mão vai à bolsa e vem cheia
  snoPouchDip(F, view) { const e = view.extra; if (!e || !view.S) return; const p = e.pouch.pts[e.pouch.n - 1]; e.burst(p[0], p[1], 6, 90); e.pouch.kick(p[0], p[1], 0, -320, 60); },
  snoSleeveFx(F, view) { const S = view.S; if (view.extra) view.extra.burst(S.hB[0], S.hB[1], 10, 240); },
  snoBurstFx(F, view) { const p = view.S.sigil || view.S.hF; Effects.spawn('snoPuff', { p: p.slice(), size: 50, spikes: 12 }); snoSpray(p[0], p[1], 12, { dir: F.face > 0 ? -5 : 185, spread: 70, speed: 560 }); },
  snoHandSlam(F, view) { const p = view.S.sigil || view.S.hF; snoSpray(p[0], p[1], 14, { dir: 90, spread: 160, speed: 480 }); Camera.shake(5, 0.18); Kairos.gust(F.x, 500, 220); },
  snoCapeSnap(F, view) { for (const cl of view.cloths) clothGust(cl, -F.face * 800, -300); if (view.extra) view.extra.flare = Math.max(view.extra.flare, 0.3); },
  snoRiseFx(F, view) { const p = view.S.sigil || view.S.hF; snoSpray(p[0], p[1], 14, { dir: -90, spread: 50, speed: 720 }); Effects.spawn('snoPuff', { p: p.slice(), size: 40, spikes: 9 }); },
  snoSandDrag(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2;
    snoDust(x, -2, 5, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 240, size: 11, flat: 0.25, rise: 10, alpha: 0.42 });
    Decals.skid(x, 60, F.face);
  },
  snoBlowFx(F, view) { const p = view.S.hF; snoSpray(p[0], p[1], 10, { dir: F.face > 0 ? -6 : 186, spread: 44, speed: 640 }); for (const cl of view.cloths) clothGust(cl, F.face * -320, -100); },
  snoCupFx(F, view) { if (view.extra) view.extra.burst(view.S.hF[0], view.S.hF[1], 6, 70); },
  snoMothFree(F, view) { const p = view.S.hF; if (Kairos.gl) Kairos.debris('snoMothWing', p[0], p[1], 3, { spread: 200, speed: 150, size: 6, colors: [0xefe8d2], life: 1.2, floats: true, z: 10 }); },
  snoFloorSpin(F, view) { const p = view.S.hF; snoDust(p[0], -4, 8, { spread: 170, speed: 180, flat: 0.3, size: 13 }); },
  // desfaz-se em areia: o monte cai onde ele estava
  snoLeaveFx(F, view) {
    const S = view.S;
    Effects.spawn('snoCollapse', { x: F.x, y0: S.head[1], life: 0.5, slot: F.slot });
    if (view.extra) { view.extra.burst(S.hip[0], S.hip[1], 34, 240); view.extra.burst(S.head[0], S.head[1], 18, 180); }
    snoDust(F.x, -6, 6, { flat: 0.4, size: 18 });
  },
  snoReturnFx(F, view) {
    Effects.spawn('snoMound', { slot: F.slot, x: F.x, life: 0.34, fast: true });
    if (view.extra) view.extra.burst(F.x, -60, 22, 220);
    view.hist.length = 0;
    Kairos.wave(F.x, -90, { amp: 9, r: 180, life: 0.24 });
  },
  snoFlingFx(F, view) { if (view.extra) view.extra.burst(view.S.hF[0], view.S.hF[1], 10, 220); },
  snoLandBurst(F) {
    snoDust(F.x, -4, 12, { spread: 170, speed: 320, size: 18, flat: 0.5 });
    snoSpray(F.x, -8, 16, { spread: 150, speed: 560 });
    Kairos.wave(F.x, -6, { amp: 12, r: 240, life: 0.28 });
    Camera.shake(8, 0.24);
  },
  snoMistFx(F, view) { Effects.spawn('snoAfterSand', { x: view.S.hip[0], y: view.S.hip[1], f: F.face, life: 0.5 }); },
  snoGateFx(F, view) { const p = view.S.hF; snoDust(p[0], -4, 10, { spread: 170, speed: 260, size: 15, flat: 0.4 }); Decals.scorch(p[0], 34, '150,120,70', 0.55); Camera.shake(6, 0.2); },
  snoWaveFx(F, view) { const p = view.S.sigil || view.S.hF; snoSpray(p[0], p[1], 18, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 620 }); Kairos.gust(F.x, 700, 300); },
  // supremo: o punhado oferecido, os grãos sobem. Quem ver a mão abrir já sabe
  snoXOffer(F, view) { if (view.extra) view.extra.burst(view.S.hF[0], view.S.hF[1], 10, 80); Kairos.grade({ sat: 0.7, tint: [0.96, 0.95, 1.1], contrast: 1.08 }, 1.2, 0.6); },
  snoXOpen(F, view) {
    const p = view.S.hF;
    snoSpray(p[0], p[1], 34, { dir: F.face > 0 ? -5 : 185, spread: 40, speed: 900 });
    Kairos.wave(p[0], p[1], { amp: 16, r: 400, life: 0.4 });
    Camera.shake(6, 0.3);
  },
});

// o monte de areia que vira ele (entrada e volta do Sair da Vigília)
FXD.snoMound = {
  layer: 'back', life: 1.5,
  draw(ctx, e, age) {
    const k = age / e.life, h = (e.fast ? 1 - k : k < 0.4 ? k / 0.4 : 1 - (k - 0.4) / 0.6) * 60, rr = rng(e.seed);
    if (h < 1) return;
    const w = 110 + h * 0.6, pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([e.x + (u - 0.5) * w * 2, 2 - Math.sin(u * Math.PI) * h - (rr() - 0.5) * 2]); }
    ctx.fillStyle = SNO_C.ink; poly(ctx, pts); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SNO_C.sand;
    poly(ctx, pts.map(p => [p[0], p[1] + 3])); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SNO_C.lo;
    poly(ctx, pts.slice(6).map(p => [p[0], p[1] + 4]).concat([[e.x, 3]])); ctx.closePath(); ctx.fill();
  },
};
// a figura dele desaba em areia (um rastro vertical que cai)
FXD.snoCollapse = {
  life: 0.5,
  draw(ctx, e, age) {
    // cada punhado cai da altura em que estava: o corpo desaba de cima para baixo, em grão miúdo, e sobra um monte baixo
    const k = age / e.life, rr = rng(e.seed), out = [];
    for (let i = 0; i < 42; i++) {
      const u = rr(), y0 = lerp(e.y0, -8, u), t = clamp(k * 1.5 - (1 - u) * 0.5, 0, 1), w = 8 + u * 22 + t * 36;
      out.push([e.x + (rr() - 0.5) * w * 2, lerp(y0, -6, t * t), 2.6 + rr() * 4.4]);
    }
    snoPuffs(ctx, out, k > 0.82 ? (1 - k) / 0.18 : 1);
  },
};
FXD.snoAfterSand = {
  life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), out = [];
    for (let i = 0; i < 9; i++) out.push([e.x + (rr() - 0.5) * 70 + e.f * k * 20, e.y + (rr() - 0.5) * 130, (9 + rr() * 11) * (1 - k * 0.5)]);
    snoPuffs(ctx, out, 1 - k);
  },
};

// ---------- projéteis ----------
PROJ.snoCloud.draw = (ctx, P, x, y, G) => {
  const b = PROJ.snoCloud.box(P), f = P.face, end = clamp((P.life - P.t) / 26, 0, 1), rr = rng(P.id * 11);
  const night = P.o.night, t = G.time, k = clamp(P.t / 26, 0.2, 1);
  const pts = [], tipX = f > 0 ? b[0] : b[0] + b[2], L = b[2], H = b[3], cy = b[1] + H / 2;
  const n = night ? 44 : 38;
  for (let i = 0; i < n; i++) {
    const u = Math.pow(rr(), 0.7), v = rr() - 0.5, ph = rr() * TAU;
    const px = tipX + f * u * L + Math.sin(t * 0.9 + ph) * 5, py = cy + v * H * (0.16 + u * 0.84) + Math.cos(t * 1.2 + ph) * 5;
    pts.push([px, py, (6 + u * 19 * (0.6 + rr() * 0.7)) * (0.5 + k * 0.5) * (night ? 1.2 : 1)]);
  }
  const col = night ? { col: '#b9a4dc', lo: '#6d55c8', hi: '#efe4ff', ink: SNO_C.deep } : {};
  snoPuffs(ctx, pts, end, col);
  // grãos que correm dentro da nuvem
  ctx.save();
  ctx.globalAlpha = end;
  for (let i = 0; i < 34; i++) {
    const u = (rr() + t * 0.16) % 1, v = rr() - 0.5, gx = tipX + f * (u * 1.1 - 0.05) * L, gy = cy + v * H * 1.1 * (0.2 + u * 0.8);
    ctx.fillStyle = SNO_C.ink; ctx.fillRect(gx - 2.1, gy - 1.4, 4.2, 4.2);
    ctx.fillStyle = SNO_C.hi; ctx.fillRect(gx - 1.4, gy - 2, 2.8, 2.8);
  }
  ctx.restore();
  // pesadelo: dedos de areia saem da nuvem e arranham
  if (night) {
    for (let i = 0; i < 3; i++) {
      const u = 0.4 + i * 0.25, a = (f > 0 ? 0 : Math.PI) + (i - 1) * 0.5 + Math.sin(t * 2.4 + i) * 0.2;
      snoSandHand(ctx, tipX + f * u * L, cy + (i - 1) * H * 0.3, a, 20, 0.6 + Math.sin(t * 3 + i) * 0.3, P.id + i, { col: '#b9a4dc', lo: '#6d55c8', ink: SNO_C.deep, dots: 8 });
    }
  }
};
PROJ.snoMoth.draw = (ctx, P, x, y, G) => {
  const look = snoLook(), night = P.o.night, r = night ? 32 : 19, t = G.time;
  const a = Math.atan2(P.vy, P.vx), rr = rng(P.id);
  // o rastro é uma poeira que cai das asas
  for (let i = 1; i <= 7; i++) {
    const gx = x - Math.cos(a) * i * 13 + (rr() - 0.5) * 16, gy = y - Math.sin(a) * i * 13 + i * i * 1.1;
    ctx.fillStyle = SNO_C.ink; ctx.fillRect(gx - 2, gy - 1.3, 4, 4);
    ctx.fillStyle = SNO_C.sand; ctx.fillRect(gx - 1.3, gy - 2, 2.6, 2.6);
  }
  snoDrawMoth(ctx, x, y + Math.sin(t * 7) * 3, a, Math.abs(Math.sin(t * 15 + P.id)), r, look, 1, night);
};
PROJ.snoQuick.draw = () => {};
FXD.snoZoneFloor = {
  layer: 'back', life: 8,
  step(e, age, env) {
    const P = env.M.projectiles.find(q => q.id === e.pid && q.type === 'snoQuick');
    if (P) { e.t = P.t; e.on = P.o.on; e.left = P.life - P.t; } else if (!e.gone) { e.gone = true; e.life = age + 0.25; e.end = age; }
  },
  draw(ctx, e, age, env) {
    const t = e.t || 0, grow = Ease.o(clamp(t / 14, 0, 1)), fade = e.gone ? clamp(1 - (age - e.end) / 0.25, 0, 1) : clamp((e.left === undefined ? 30 : e.left) / 20, 0, 1), r = e.r * 1.16 * grow;
    if (r < 2) return;
    ctx.globalAlpha = fade;
    ctx.save();
    ctx.translate(e.x, 2); ctx.scale(1, 0.2);
    ctx.fillStyle = SNO_C.ink; circle(ctx, 0, 0, r + 8); ctx.fill();
    const g = ctx.createRadialGradient(0, 0, r * 0.06, 0, 0, r);
    g.addColorStop(0, e.night ? '#1a1242' : '#5c4726'); g.addColorStop(0.45, e.night ? '#6d55c8' : '#a98c52'); g.addColorStop(1, e.night ? '#b9a4dc' : '#e0c88c');
    ctx.fillStyle = g; circle(ctx, 0, 0, r); ctx.fill();
    // a espiral que puxa para o meio
    ctx.strokeStyle = e.night ? 'rgba(10,6,40,0.7)' : 'rgba(58,42,20,0.68)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * 5.2 + k * TAU / 3 + env.time * 1.4, q = r * (1 - u * 0.92); if (i) ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); else ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
      ctx.stroke();
    }
    ctx.restore();
    // pesadelo: a boca de dentes de osso em volta
    if (e.night) {
      const bite = clamp((t - 56) / 10, 0, 1) * clamp((86 - t) / 10, 0, 1);
      for (let i = 0; i < 14; i++) {
        const u = i / 13 - 0.5, x = e.x + u * r * 2, h = (24 + bite * 130) * (1 - Math.abs(u) * 0.8), lean = -u * bite * 60;
        ctx.fillStyle = SNO_C.deep; poly(ctx, [[x - 15, 2], [x + lean, -h - 5], [x + 15, 2]]); ctx.closePath(); ctx.fill();
        ctx.fillStyle = SNO_C.bone; poly(ctx, [[x - 10, 1], [x + lean, -h], [x + 10, 1]]); ctx.closePath(); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  },
};
PROJ.snoWhirl.draw = (ctx, P, x, y, G) => {
  const b = PROJ.snoWhirl.box(P), H = -b[1], t = G.time, end = clamp((P.life - P.t) / 8, 0, 1), W = b[2] / 2, rr = rng(P.id);
  ctx.save();
  ctx.globalAlpha = end;
  const n = 11, night = P.o.night;
  const rings = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), py = -u * H, off = Math.sin(t * 9 + u * 6) * 12 * u, rx = W * (0.34 + u * 0.9);
    rings.push([x + off, py, rx]);
  }
  // o funil inteiro primeiro: sem isso, parece uma pilha de pratos
  const L = rings.map(r => [r[0] - r[2], r[1]]), Rr = rings.map(r => [r[0] + r[2], r[1]]).reverse(), top = rings[n - 1];
  const side = catmullPts(L, 2).concat(catmullPts(Rr, 2));
  ctx.lineJoin = 'round';
  ctx.fillStyle = night ? '#6d55c8' : SNO_C.lo; ctx.strokeStyle = SNO_C.deep; ctx.lineWidth = 5;
  poly(ctx, side); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = night ? '#b9a4dc' : SNO_C.sand;
  poly(ctx, catmullPts(rings.map(r => [r[0] - r[2] * 0.72, r[1]]), 2).concat(catmullPts(rings.map(r => [r[0] + r[2] * 0.22, r[1]]).reverse(), 2))); ctx.closePath(); ctx.fill();
  // estrias que giram e sobem
  ctx.lineCap = 'round';
  for (let i = 0; i < n * 2; i++) {
    const u = ((i / (n * 2)) + t * 0.9) % 1, py = -u * H, off = Math.sin(t * 9 + u * 6) * 12 * u, rx = W * (0.34 + u * 0.9);
    ctx.strokeStyle = i % 2 ? (night ? '#efe4ff' : SNO_C.hi) : (night ? '#2a1e6a' : SNO_C.ink); ctx.lineWidth = i % 2 ? 2.6 : 3;
    ctx.beginPath(); ctx.ellipse(x + off, py, rx * 0.96, rx * 0.17, 0, 0.1, Math.PI - 0.1); ctx.stroke();
  }
  ctx.fillStyle = SNO_C.deep; ctx.beginPath(); ctx.ellipse(top[0], top[1], top[2] + 4, top[2] * 0.22 + 4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = night ? '#2a1e6a' : '#6c5430'; ctx.beginPath(); ctx.ellipse(top[0], top[1], top[2], top[2] * 0.22, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 16; i++) {
    const u = rr(), a = rr() * TAU + t * 8, gx = x + Math.cos(a) * W * (0.5 + u), gy = -u * H - rr() * 20;
    ctx.fillStyle = SNO_C.ink; ctx.fillRect(gx - 2.1, gy - 1.5, 4.2, 4.2);
    ctx.fillStyle = SNO_C.hi; ctx.fillRect(gx - 1.4, gy - 2, 2.8, 2.8);
  }
  ctx.restore();
};
PROJ.snoDoubleBurst.draw = (ctx, P, x) => {
  const k = P.t / P.life, rr = rng(P.id), out = [];
  for (let i = 0; i < 18; i++) { const a = rr() * TAU, d = rr() * 110 * Ease.o(k); out.push([x + Math.cos(a) * d, -100 + Math.sin(a) * d * 1.3, (14 + rr() * 18) * (1 - k * 0.6)]); }
  snoPuffs(ctx, out, 1 - k * k, { col: '#b9a4dc', lo: '#6d55c8', hi: '#efe4ff', ink: SNO_C.deep });
};
PROJ.snoFlung.draw = (ctx, P, x, y, G) => {
  const a = Math.atan2(P.vy, P.vx), rr = rng(P.id + (G.frame >> 2)), pts = [];
  for (let i = 0; i < 7; i++) pts.push([x - Math.cos(a) * i * 12 + (rr() - 0.5) * 10, y - Math.sin(a) * i * 12 + (rr() - 0.5) * 10, 14 - i * 1.7]);
  snoPuffs(ctx, pts, 1, P.o.night ? { col: '#b9a4dc', lo: '#6d55c8', hi: '#efe4ff', ink: SNO_C.deep } : {});
};
PROJ.snoDune.draw = (ctx, P, x) => {
  const b = PROJ.snoDune.box(P), x1 = P.face > 0 ? b[0] + b[2] : b[0], a = 1 - P.t / P.life, h = 62 * a + 12, pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([lerp(x, x1, u), 3 - Math.sin(u * Math.PI * 0.9) * h * (0.4 + u * 0.6)]); }
  pts.push([x1, 3], [x, 3]);
  ctx.save();
  ctx.fillStyle = SNO_C.ink; poly(ctx, pts); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.o.night ? '#b9a4dc' : SNO_C.sand; poly(ctx, pts.map(p => [p[0], p[1] + 3])); ctx.closePath(); ctx.fill();
  ctx.restore();
};

// ---------- eventos da mecânica ----------
const SNO_TIER_TEXT = ['', 'SONOLENTO', 'PESADO: COMANDOS ATRASAM'];
Object.assign(FXP.events, {
  snoTier(e, G) {
    const O = G.M.fighters[e.target], v = G.views[e.target];
    if (e.tier === 2) ScreenFX.doFlash(0.1, '110,85,200');
    Effects.spawn('snoTag', { follow: () => (v.S ? [v.S.head[0], v.S.head[1] - 96] : [O.x, O.y - 230]), text: SNO_TIER_TEXT[e.tier], color: e.tier === 2 ? '#d9c6ff' : '#f8ecc2', size: e.tier === 2 ? 28 : 24, life: 1.4 });
    Sound.sfx('snoYawn', e.tier === 2 ? 1 : 0.6);
  },
  snoNod(e, G) { const O = G.M.fighters[e.target]; Effects.spawn('snoTag', { p: [O.x, O.y - 250], text: 'ADORMECENDO', color: '#f8ecc2', size: 26, life: 0.9 }); },
  snoNapOn(e, G) {
    const O = G.M.fighters[e.target];
    Effects.spawn('snoNapSand', { target: e.target, life: 2 });
    Effects.spawn('snoTag', { p: [O.x, O.y - 250], text: 'DORMINDO', color: '#f8ecc2', size: 34, life: 1.2 });
    Sound.sfx('snoNap', 1);
    Kairos.grade({ sat: 0.72, tint: [0.96, 0.94, 1.1], contrast: 1.04 }, 1.2, 0.5);
    Kairos.ramp(0.7, 0.18);
  },
  snoNapOff(e, G) {
    const O = G.M.fighters[e.target];
    if (!e.byHit) { Effects.spawn('snoTag', { p: [O.x, O.y - 250], text: 'ACORDOU', color: '#ffffff', size: 26, life: 0.7 }); Sound.sfx('snoWake', 0.6); }
    snoSpray(O.x, O.y - 100, 10, { spread: 330, speed: 320 });
  },
  snoMash(e, G) { const O = G.M.fighters[e.slot]; Particles.burst(PT.SPARK, O.x, O.y - 170, 3, { spread: 200, speed: 200, size: 2.6, life: 0.3, drag: 2, grav: 500, rgb: SNO_SAND_RGB }); },
  snoNapHit(e) {
    Effects.spawn('snoTag', { p: [e.px, e.py - 90], text: '×1,35 EM QUEM DORME', color: '#ffe14d', size: 26, life: 0.8 });
    Kairos.chroma(0.4, 0.24);
  },
  // o palco vira areia sob céu de estrelas, sem tocar no cenário original
  snoRealmOn(e, G) {
    Effects.spawn('snoRealm', { slot: e.slot });
    Effects.spawn('snoRealmFront', { slot: e.slot });
    const F = G.M.fighters[e.slot], O = G.M.fighters[e.target];
    Effects.spawn('snoTag', { p: [(F.x + O.x) / 2, -300], text: 'O SONHAR', color: '#f8ecc2', size: 54, life: 1.8 });
    Effects.spawn('snoTag', { p: [(F.x + O.x) / 2, -256], text: 'ACERTE ELE PARA QUEBRAR O SONHO', color: '#ffffff', size: 22, life: 2.4 });
    Kairos.wave(F.x, -60, { amp: 30, r: 900, life: 0.9 });
    Kairos.ramp(0.55, 0.5);
    Kairos.grade({ sat: 1.06, tint: [1.0, 0.98, 1.06], contrast: 1.02 }, 6, 0.4);
    Kairos.shot({ dur: 1.2, zoom: [[0, 0], [0.4, -0.06], [1.2, 0]], dutch: [[0, 0], [0.5, 1.4], [1.2, 0]] });
    if (typeof Music !== 'undefined') Music.duck(0.35, 0.8);
    Sound.sfx('snoRealm', 1);
    Camera.shake(6, 0.5);
  },
  snoRealmOff(e, G) {
    const O = G.M.fighters[e.target];
    if (typeof Music !== 'undefined') Music.duck(1, 0.6);
    if (e.why === 'break') {
      Effects.spawn('snoGlass', { life: 0.9 });
      Effects.spawn('snoTag', { p: [O.x, O.y - 270], text: e.paid > 0 ? `O SONHO QUEBROU: SÓ -${e.paid}` : 'O SONHO QUEBROU', color: '#ffffff', size: 30, life: 1.6 });
      Kairos.impactFrame(2, { ink: SNO_INK_RGB, paper: [212, 175, 192] });
      Kairos.debris('shard', O.x, O.y - 110, 20, { spread: 360, speed: 760, size: 16, colors: [0x2c2a74, 0xd4afc0, 0xf6e2b0], life: 1.4, z: 80, vz: 300 });
      Kairos.chroma(0.9, 0.4);
      Sound.sfx('snoShatter', 1);
      Camera.shake(14, 0.42);
    } else if (e.why === 'wake') {
      Effects.spawn('snoTag', { p: [O.x, O.y - 270], text: e.paid > 0 ? `ACORDOU: -${e.paid}` : 'ACORDOU', color: '#ffe14d', size: 38, life: 1.6 });
      Sound.sfx('snoWake', 1);
      ScreenFX.doFlash(0.3, '248,236,194');
    }
  },
  snoReserve(e, G) {
    Effects.spawn('snoTag', { p: [e.px, e.py - 40], text: `+${e.n}`, color: '#ffffff', size: 22, life: 0.6 });
    void G;
  },
  snoMothDead(e) {
    if (Kairos.gl) Kairos.debris('snoMothWing', e.px, e.py, 8, { spread: 360, speed: 340, size: 10, colors: [0xefe8d2, 0xb7ad90], life: 1.3, floats: true, z: 30, vz: 100 });
    snoSpray(e.px, e.py, 12, { spread: 340, speed: 360 });
    Sound.sfx('snoMothHit', 0.7);
  },
  snoZoneNew(e) { Effects.spawn('snoZoneFloor', { pid: e.id, x: e.px, r: e.r, night: e.night, life: e.life / 60 + 1 }); Sound.sfx('snoZone', 1); },
  snoWhirlNew(e) { snoDust(e.px, -4, 8, { spread: 170, speed: 240, size: 16, flat: 0.4 }); Decals.crack(e.px, 26, 4, 0); Kairos.gust(e.px, 500, 200); },
  snoFlungOut(e) { snoSpray(e.px, -6, 8, { spread: 150, speed: 260 }); snoDust(e.px, -4, 3, { flat: 0.4, size: 10 }); },
});
