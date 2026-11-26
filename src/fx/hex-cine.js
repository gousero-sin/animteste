// Feiticeira do Caos (versão final) — supremo ROLETA CARMESIM. Ela estala os dedos e levanta a venda pela primeira vez
// (os olhos são duas pintas de ouro); o chão vira uma roleta enorme vista de cima em perspectiva (elipse de 760, 37 casas
// carmesim e obsidiana e o zero de ouro) girando, e a saia dela abre em disco: ela é o eixo. O rival é a BOLA: sete
// batidas de casa em casa, cada vez mais espaçadas; a espiral; a queda na casa da soma dos dados (dados fora: o zero),
// o número que acende grande e a coluna carmesim que o arremessa. Só apresentação: o roteiro está em
// moves/hex-special.js (CINE.fcxRoulette); a roleta gira de modo que a casa da soma esteja sob a bola no quadro 228.
'use strict';

// a ordem das casas da roleta europeia (o zero de ouro primeiro)
const FCX_X_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const FCX_X_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const FCX_X_FLAT = FCX_X_RIM_Y / FCX_X_RIM;
const fcxXOn = M => M && M.cine && M.cine.id === 'fcxRoulette';
const fcxXF = env => env.M.cine.f + (env.alpha || 0);
// o ângulo em que a bola pousa (o mesmo caminho das chaves da simulação)
const FCX_X_LAND = (() => { let th = -0.2; FCX_X_HOPS.forEach((h, k) => { th += 0.9 - k * 0.07; }); return th + 2.4; })();
// a roleta gira e freia; no quadro 228 a casa da soma está sob a bola
function fcxXSpinAt(f, sum) {
  const idx = Math.max(0, FCX_X_ORDER.indexOf(sum)), base = FCX_X_LAND - idx * TAU / 37, d = Math.max(0, FCX_X_SUM_F - f);
  return base + 0.012 * d + 0.00012 * d * d;
}
function fcxXPt(cx, side, th, r) { return [cx + side * Math.cos(th) * r, -14 - Math.sin(th) * r * FCX_X_FLAT]; }

// a roleta no chão
FXD.fcxXWheel = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!fcxXOn(M)) { e.life = age; return; }
    const f = fcxXF(env), on = clamp((f - 30) / 20, 0, 1) * (1 - clamp((f - 270) / 30, 0, 1));
    if (on < 0.01) return;
    const cx = e.cx, sd = e.side, spin = fcxXSpinAt(f, e.sum), P = (th, r) => fcxXPt(cx, sd, th, r);
    const ring = (r0, r1, a0, a1, fill) => {
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push(P(lerp(a0, a1, i / 6), r1));
      for (let i = 6; i >= 0; i--) pts.push(P(lerp(a0, a1, i / 6), r0));
      fcxPoly(ctx, pts, fill, null);
    };
    ctx.save(); ctx.globalAlpha = on; ctx.lineJoin = 'round';
    // a sombra e a borda de madeira vinho, a pista da bola em obsidiana polida
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(cx, -6, 420, 420 * FCX_X_FLAT + 10, 0, 0, TAU); ctx.fill();
    for (let k = 0; k < 24; k++) ring(380, 404, k * TAU / 24, (k + 1) * TAU / 24, k % 2 ? '#3a0a1a' : '#4a1224');
    for (let k = 0; k < 24; k++) ring(270, 380, k * TAU / 24, (k + 1) * TAU / 24, k % 2 ? '#141018' : '#1c1622');
    // as 37 casas (giram); o zero de ouro
    for (let k = 0; k < 37; k++) {
      const n = FCX_X_ORDER[k], a0 = spin + k * TAU / 37, a1 = a0 + TAU / 37;
      ring(200, 270, a0, a1, n === 0 ? FCX_GOLD : FCX_X_RED.has(n) ? FCX_CRIMSON : FCX_OBSIDIAN);
      const lit = f >= FCX_X_SUM_F && n === e.sum;
      if (lit) { ring(200, 270, a0, a1, `rgba(255,230,160,${0.6 + 0.4 * Math.sin(f * 0.5)})`); }
      // o número da casa (pequeno; o da soma acende)
      const c = P((a0 + a1) / 2, 236);
      ctx.fillStyle = n === 0 ? FCX_INK : FCX_BONE; ctx.font = `700 ${lit ? 16 : 9}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(n), c[0], c[1]);
    }
    // o cone de dentro: oito gomos como a saia dela, e o eixo de ouro
    for (let k = 0; k < 8; k++) ring(40, 200, -spin * 0.5 + k * TAU / 8, -spin * 0.5 + (k + 1) * TAU / 8, k % 2 ? '#0d0b10' : '#7d0a26');
    ctx.fillStyle = FCX_GOLD; ctx.beginPath(); ctx.ellipse(cx, -14, 40, 40 * FCX_X_FLAT + 3, 0, 0, TAU); ctx.fill();
    // a tinta e o fio de ouro nos aros
    for (const [r, col, w] of [[404, FCX_INK, 4], [380, FCX_GOLD, 2.4], [270, FCX_GOLD_HI, 2], [200, FCX_GOLD, 2.4]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(cx, -14, r, r * FCX_X_FLAT, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  },
};
// por cima: a vinheta carmesim, a trilha da bola, o número da soma e a coluna
FXD.fcxXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!fcxXOn(M)) { e.life = age; return; }
    const f = fcxXF(env), D = M.fighters[1 - M.cine.a];
    // a trilha da bola (rastro carmesim que some)
    if (f > 56 && f < FCX_X_FINAL) {
      e.trail = e.trail || [];
      const last = e.trail[e.trail.length - 1];
      if (!last || last[2] !== Math.floor(f)) e.trail.push([D.x, D.y - 60, Math.floor(f)]);
      if (e.trail.length > 14) e.trail.shift();
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 1; i < e.trail.length; i++) {
        const a = e.trail[i - 1], b = e.trail[i];
        ctx.strokeStyle = `rgba(${FCX_CRIMSON_RGB},${(i / e.trail.length) * 0.6})`; ctx.lineWidth = 3 + i; poly(ctx, [[a[0], a[1]], [b[0], b[1]]]); ctx.stroke();
      }
      ctx.restore();
    }
    // o número da casa acende grande sobre a bola
    if (f >= FCX_X_SUM_F && f < FCX_X_SUM_F + 40) {
      const k = (f - FCX_X_SUM_F) / 40, pop = 1 + 0.4 * Math.max(0, 1 - k * 5);
      ctx.save(); ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
      ctx.font = `700 ${Math.round(72 * pop)}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      const y = D.y - 230 - k * 30;
      ctx.lineWidth = 10; ctx.strokeStyle = FCX_INK; ctx.strokeText(String(e.sum), D.x, y);
      ctx.fillStyle = e.sum === 0 ? FCX_GOLD_HI : FCX_X_RED.has(e.sum) ? '#ff3a66' : FCX_BONE; ctx.fillText(String(e.sum), D.x, y);
      if (e.hot) { ctx.font = '700 30px "Bebas Neue", Impact, sans-serif'; ctx.lineWidth = 6; ctx.strokeText('DUPLA +30', D.x, y + 40); ctx.fillStyle = FCX_GOLD_HI; ctx.fillText('DUPLA +30', D.x, y + 40); }
      ctx.restore();
    }
    // a coluna carmesim que explode da casa
    if (f >= FCX_X_FINAL - 2 && f < FCX_X_FINAL + 34) {
      const k = (f - FCX_X_FINAL + 2) / 36, W = 140 * (1 - k * 0.5), H = 1400 * Ease.o(Math.min(1, k * 4));
      const x = e.colX !== undefined ? e.colX : (e.colX = D.x);
      ctx.save(); ctx.globalAlpha = 1 - k;
      const g = ctx.createLinearGradient(0, 0, 0, -H);
      g.addColorStop(0, 'rgba(255,230,235,0.95)'); g.addColorStop(0.3, `rgba(${FCX_CRIMSON_RGB},0.85)`); g.addColorStop(1, `rgba(${FCX_CRIMSON_RGB},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - W / 2, -H, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x - W * 0.12, -H, W * 0.24, H);
      ctx.restore();
    }
  },
};

// o golpe final: a coluna o arremessa (cartas e naipes em leque, a onda)
function fcxXBlastHit(x, y, dir, dmg) {
  fcxHitCore(x, y, dir, dmg, 2.2, 2);
  Effects.spawn('fcxCardBurst', { x, y, n: 26, dir: -90, spread: 240, speed: 900, life: 1.3, size: 1.3 });
  Effects.spawn('fcxSuits', { x, y, n: 12, size: 40 });
  Effects.spawn('fcxRing', { p: [x, 0], r: 300, flat: 0.16, life: 0.7 });
  if (fcxK4()) { Kairos.wave(x, y, { amp: 45, r: 640, life: 0.5 }); Kairos.debris('fcxCard', x, y, 14, { speed: 900, size: 11, spread: 200, dir: -90, color: 0xc8143f, life: 1.6 }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, {
  fcxXClick: (x, y, dir, big, dmg) => { Effects.spawn('fcxStar', { p: [x, y + 40], r: 60, rgb: FCX_GOLD_RGB }); fcxSparkle(x, y + 40, 6); bloodSpray(x, y, 1, dir); },
  fcxXHouse: (x, y, dir, big, dmg) => { fcxHitCore(x, y, dir, dmg, 1.4, 1); Effects.spawn('fcxRing', { p: [x, -10], r: 120, flat: 0.2, life: 0.4 }); },
  fcxXBlast: (x, y, dir, big, dmg) => fcxXBlastHit(x, y, dir, dmg),
});

Object.assign(FXP.events, {
  // a cena nasce aqui: a roleta (atrás) e a frente (rastro, número, coluna)
  fcxXSetup(e) {
    Effects.spawn('fcxXWheel', { life: 6, cx: e.cx, side: e.side, sum: e.sum });
    Effects.spawn('fcxXFront', { life: 6, sum: e.sum, hot: e.hot });
  },
  fcxXHouse(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('ring', { p: [D.x, -10], r0: 20, r1: 200, w: 8, squash: 0.2, color: FCX_GOLD_RGB, life: 0.45 });
    if (fcxK4()) Kairos.light(D.x, D.y - 60, [255, 210, 150], 360, 0.6, 0.9);
  },
});

Object.assign(Supreme.extra, {
  // a cor do momento: carmesim, vinheta, a música abaixa e a roleta começa a girar
  fcxXGrade() {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('fcxXSpin', 1);
    if (fcxK4()) Kairos.grade({ sat: 0.85, tint: [1.16, 0.86, 0.92], contrast: 1.12 }, 4.6, 0.8);
  },
  // ela levanta a venda: dois pontos de ouro acendem
  fcxXVeil(e, G, A, D, av) {
    const h = av && av.S ? av.S.head : [A.x, A.y - 170];
    fcxSparkle(h[0], h[1], 12);
    Effects.spawn('fcxTag', { p: [h[0], h[1] - 60], text: 'FAÇAM SUAS APOSTAS', color: FCX_GOLD_HI, size: 26, life: 1.4 });
    Sound.sfx('fcxFlick', 0.8, { pitch: 0.7 });
    if (fcxK4()) Kairos.light(h[0], h[1], [232, 181, 90], 220, 1.2, 0.8);
  },
  fcxXFloor() { Sound.sfx('fcxXSpin', 0.9); if (fcxK4()) Kairos.bloom(0.4, 1.2); },
  // a bola é lançada na borda
  fcxXLaunch(e, G, A, D) { Effects.spawn('speedlines', { dir: A.face, life: 0.3, n: 14, alpha: 0.35 }); Sound.sfx('fcxWheel', 1); if (fcxK4()) Kairos.shot('push', { dir: A.face }); void D; },
  fcxXSpiral() { Sound.sfx('fcxXSpin', 0.7); if (fcxK4()) Kairos.ramp(0.6, 0.5); },
  fcxXDrop(e, G, A, D) {
    Sound.sfx('fcxXDrop', 1);
    Effects.spawn('fcxStar', { p: [D.x, D.y - 40], r: 120, rgb: FCX_GOLD_RGB });
    if (fcxK4()) { Kairos.impactFrame(2, { ink: [18, 10, 14], paper: [255, 230, 160] }); Kairos.chroma(0.3, 0.3); }
  },
  fcxXBlastIn(e, G, A, D) { if (fcxK4()) { Kairos.blur(D.x, D.y - 100, 0.5, 0.4); Kairos.ramp(0.35, 0.3); } },
  fcxXVeilBack() { Sound.sfx('fcxFlick', 0.6); },
  fcxXSettle() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (fcxK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
});
