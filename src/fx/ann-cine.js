// Ann: o supremo CATEDRAL DO GELO ETERNO. O chão congela; quatro garras colossais se curvam sobre o rival como uma
// abóbada; atrás sobem as agulhas, a rosácea e as QUATRO RAINHAS VELADAS, uma por garra (coroa partida, véu de pregas de
// gelo, espada cravada), que acendem o véu. Nove espinhos atravessam o monólito, Ann o toca com um dedo e a catedral
// implode. Só apresentação: o roteiro está em moves/ann-special.js (CINE.anvCatedral).
'use strict';

const anvXOn = M => M && M.cine && M.cine.id === 'anvCatedral';
const anvXF = env => env.M.cine.f + (env.alpha || 0);
// as quatro garras: lado (-1 = do lado da Ann), distância da base ao centro, camada (0 atrás, 1 na frente)
const ANV_XC = [{ s: 1, d: 250, front: 0 }, { s: -1, d: 290, front: 0 }, { s: 1, d: 330, front: 1 }, { s: -1, d: 345, front: 1 }];
// as agulhas da catedral: deslocamento do centro e altura
const ANV_XS = [[0, 660, 96], [-130, 540, 74], [130, 560, 78], [-250, 470, 66], [250, 450, 64], [-380, 360, 56], [380, 380, 58], [-500, 260, 46], [500, 280, 48]];
// as quatro rainhas veladas da nave (uma por garra): deslocamento, altura da cabeça, escala e o atraso do véu
const ANV_XO = [[-570, -300, 0.7, 0], [-330, -350, 0.86, 5], [330, -355, 0.86, 10], [570, -305, 0.7, 15]];
// os ângulos de onde vêm os nove espinhos (graus; 90 = de baixo)
const ANV_XA = [200, -20, 90, 150, 30, -110, 250, -70, 120];
const ANV_X_IMPLODE = 254;

// o quanto a catedral está de pé: 1 até a implosão (encolhe para o centro em 4 quadros e some no golpe final)
const anvXStand = f => (f < ANV_X_IMPLODE ? 1 : Math.max(0, 1 - Ease.i(clamp((f - ANV_X_IMPLODE) / (ANV_X_FINAL - ANV_X_IMPLODE), 0, 1))));
// o centro do rival preso (a implosão converge para ele)
function anvXCore(M) { const D = M.fighters[1 - M.cine.a]; return [D.x, D.y - 118]; }
function anvXImplode(ctx, f, c) {
  const k = anvXStand(f);
  if (k >= 1) return true;
  if (k <= 0) return false;
  ctx.translate(c[0], c[1]); ctx.scale(k, 0.4 + 0.6 * k); ctx.translate(-c[0], -c[1]);
  return true;
}

// o chão: a lâmina de Gelo Verdadeiro que corre da Ann até as duas paredes, com o brilho espelhado e as trincas
function anvXFloor(ctx, e, f) {
  const lim = ARENA.half + 60, u = Ease.o(clamp((f - 2) / 18, 0, 1)), fade = f < 286 ? 1 : Math.max(0, 1 - (f - 286) / 14);
  if (u <= 0 || fade <= 0) return;
  const x0 = lerp(e.ax, -lim, u), x1 = lerp(e.ax, lim, u);
  ctx.save(); ctx.globalAlpha = fade;
  const g = ctx.createLinearGradient(0, -4, 0, 26);
  g.addColorStop(0, 'rgba(59,180,232,0.75)'); g.addColorStop(0.25, 'rgba(22,58,95,0.92)'); g.addColorStop(1, 'rgba(10,25,43,0.4)');
  ctx.fillStyle = g; ctx.fillRect(x0, -3, x1 - x0, 30);
  ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.85)`; ctx.lineWidth = 1.6; poly(ctx, [[x0, -3], [x1, -3]]); ctx.stroke();
  // o reflexo: faixas claras inclinadas que deslizam devagar
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const px = lerp(x0, x1, ((i + 0.5) / 9 + f * 0.0015) % 1);
    ctx.fillStyle = `rgba(${ANV_CYAN_RGB},0.12)`; poly(ctx, [[px, -2], [px + 26, -2], [px + 6, 24], [px - 20, 24]]); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // as trincas no gelo: saem da Ann e correm com a frente da lâmina
  const rr = rng(7331); ctx.strokeStyle = 'rgba(223,248,255,0.55)'; ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? 1 : -1, L = (120 + rr() * 520) * u;
    let px = e.ax + s * rr() * 60, py = 2 + rr() * 16; const seg = [[px, py]];
    for (let j = 0; j < 5; j++) { px += s * L / 5; py = clamp(py + (rr() - 0.5) * 10, -1, 24); seg.push([px, py]); }
    poly(ctx, seg); ctx.stroke();
  }
  // a frente: espinhos baixos onde a lâmina avança
  if (u < 1) for (const x of [x0, x1]) for (let i = 0; i < 3; i++) anvSpikeAt(ctx, x + (x < e.ax ? 1 : -1) * i * 14, 10, 18 - i * 5, x < e.ax ? -0.3 : 0.3, i % 2 === 0);
  ctx.restore();
}
// uma rainha velada da nave (estátua de gelo quase do tom do fundo): coroa partida, véu de pregas até o queixo (sem
// olhos), manto e as mãos no punho de uma espada cravada; com lit (0 a 1) o véu e o fio da espada acendem
const ANV_XV_SHARDS = [[-68, 58], [-44, 96], [-20, 128], [6, 84], [28, 116], [50, 74], [72, 48]];
function anvXVelada(ctx, x, y, k, lit, wake) {
  const floorY = (0 - y) / k, ink = 'rgba(10,25,43,0.95)', rim = 'rgba(127,227,255,0.18)';
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.globalAlpha = 0.6 * wake; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // o manto: ombros largos, cai até o chão abrindo pouco, com as pregas
  const robe = [[-26, 46], [-118, 112], [-136, 230], [-150, floorY], [150, floorY], [136, 230], [118, 112], [26, 46]];
  anvDFill(ctx, robe, ink, rim, 2);
  ctx.strokeStyle = 'rgba(127,227,255,0.07)'; ctx.lineWidth = 3;
  for (const px of [-96, -58, 58, 96]) { poly(ctx, [[px * 0.9, 150], [px * 1.08, floorY]]); ctx.stroke(); }
  // a espada cravada: lâmina da guarda até o chão, a guarda, o punho e as duas mãos juntas por cima
  const blade = [[-15, 206], [15, 206], [5, floorY], [-5, floorY]];
  anvDFill(ctx, blade, 'rgba(22,58,95,0.95)', rim, 2);
  anvDFill(ctx, [[-62, 196], [62, 196], [54, 210], [-54, 210]], ink, rim, 2);
  anvDFill(ctx, [[-9, 150], [9, 150], [9, 196], [-9, 196]], ink, rim, 1.5);
  anvDFill(ctx, [[-30, 156], [-4, 150], [-4, 190], [-26, 194], [-36, 176]], ink, rim, 1.5);
  anvDFill(ctx, [[30, 156], [4, 150], [4, 190], [26, 194], [36, 176]], ink, rim, 1.5);
  // a cabeça e a coroa partida (estilhaços de alturas diferentes, abertos como um halo quebrado)
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 50, 0, 0, TAU); ctx.fillStyle = ink; ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.stroke();
  for (const [a, h] of ANV_XV_SHARDS) {
    const r = a * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r), bx = ux * 36, by = uy * 36 - 10;
    anvDFill(ctx, [[bx - uy * 11, by + ux * 11], [bx + ux * h, by + uy * h], [bx + uy * 11, by - ux * 11]], ink, rim, 2);
  }
  ctx.restore();
  // o véu: cinco pregas de pano de gelo da faixa da coroa ao queixo (a do meio mais longa), cada uma com uma gota de
  // cristal na ponta; acesas, clareiam uma sim, uma não, como dobra, e a gota brilha
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (let i = 0; i < 5; i++) {
    const x0 = -44 + i * 17.6, bx = x0 + 8.8 + (i - 2) * 1.5, yb = 44 + (2 - Math.abs(i - 2)) * 7, sh = i % 2 ? 0.6 : 1;
    const on = clamp(lit * 1.5 - Math.abs(i - 2) * 0.12, 0, 1), fold = [[x0, -22], [x0 + 17.6, -22], [bx + 3, yb], [bx - 3, yb]];
    ctx.globalAlpha = 0.6 * wake;
    anvDFill(ctx, fold, i % 2 ? 'rgba(22,58,95,0.95)' : 'rgba(31,74,114,0.95)', rim, 1.2);
    ctx.globalAlpha = Math.min(1, wake * 1.1);
    if (on > 0) anvDFill(ctx, fold, `rgba(${ANV_CYAN_RGB},${(0.12 + 0.4 * on) * sh})`, `rgba(${ANV_EDGE_RGB},${0.55 * on})`, 1.2);
    const drop = [[bx, yb - 2], [bx + 4.5, yb + 5], [bx, yb + 13], [bx - 4.5, yb + 5]];
    anvDFill(ctx, drop, on > 0.9 ? `rgba(${ANV_CYAN_RGB},${on})` : 'rgba(22,58,95,0.95)', on > 0.9 ? 'rgba(248,254,255,0.9)' : rim, 1.2);
  }
  if (lit > 0) {
    const u = Ease.o(clamp(lit * 1.4, 0, 1)), y1 = lerp(210, floorY - 4, u);
    ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},${0.75 * lit})`; ctx.lineWidth = 3; poly(ctx, [[0, 210], [0, y1]]); ctx.stroke();
    ctx.strokeStyle = `rgba(248,254,255,${0.8 * lit})`; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
  if (lit > 0) anvDGlow(ctx, [x, y + 10 * k], 70 * k, 0.5 * lit);
}
// uma agulha da catedral: cristal alto e estreito, com as janelas acesas em ogiva
function anvXSpire(ctx, x, w, h, lit) {
  if (h < 2) return;
  anvSpikeAt(ctx, x, w, h, 0, lit);
  ctx.strokeStyle = `rgba(${ANV_CYAN_RGB},0.55)`; ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i++) {
    const wy = -h * (0.2 + i * 0.16), ww = w * 0.16 * (1 - i * 0.12), wh = 22 - i * 3;
    if (-wy > h * 0.85) break;
    ctx.beginPath(); ctx.moveTo(x - ww, wy); ctx.lineTo(x - ww, wy - wh * 0.6); ctx.quadraticCurveTo(x - ww, wy - wh, x, wy - wh * 1.2);
    ctx.quadraticCurveTo(x + ww, wy - wh, x + ww, wy - wh * 0.6); ctx.lineTo(x + ww, wy); ctx.stroke();
  }
}
// a rosácea: o círculo de luz no fundo da nave, raios e o anel de cristal
function anvXRose(ctx, x, y, r, a, t) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  anvDGlow(ctx, [x, y], r * 2.2, 0.8);
  ctx.strokeStyle = ANV_INK; ctx.lineWidth = 6; circle(ctx, x, y, r); ctx.stroke();
  ctx.strokeStyle = ANV_C.facet; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.75)`; ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) { const ang = i * TAU / 12 + t * 0.004; poly(ctx, [[x + Math.cos(ang) * r * 0.22, y + Math.sin(ang) * r * 0.22], [x + Math.cos(ang) * r, y + Math.sin(ang) * r]]); ctx.stroke(); }
  circle(ctx, x, y, r * 0.22); ctx.stroke();
  ctx.restore();
}
// uma garra colossal: curva de Bézier da base (no chão) até a ponta sobre o rival, crescendo ao longo do caminho;
// gomos de nó, a faceta acesa por dentro, a quina branca por fora e os esporões
function anvXClawPath(c, cx, side, k) {
  const s = c.s * side, bx = cx + s * c.d;
  return { B: [bx, 2], C: [cx + s * c.d * 1.02, -600 - k * 30], T: [cx + s * (54 + k * 8), -430 + k * 12], s };
}
function anvXBez(P, t) {
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
  return [a * P.B[0] + b * P.C[0] + c * P.T[0], a * P.B[1] + b * P.C[1] + c * P.T[1]];
}
function anvXClaw(ctx, cx, side, k, f, alpha) {
  const c = ANV_XC[k], f0 = ANV_X_CLAWS[k][0] - 10, grow = Ease.o(clamp((f - f0) / 10, 0, 1));
  if (grow <= 0.01) return;
  const P = anvXClawPath(c, cx, side, k), n = 20, pts = [];
  // o tremor ao fechar e o respiro depois
  const snap = f > f0 + 10 && f < f0 + 14 ? Math.sin((f - f0 - 10) * 2.4) * 0.012 : 0;
  for (let i = 0; i <= n; i++) pts.push(anvXBez(P, (i / n) * Math.min(1, grow + snap)));
  const R = anvDRibbon(pts, 92, 6);
  ctx.save(); ctx.globalAlpha = alpha;
  anvDFill(ctx, R.outline, ANV_C.deep, ANV_INK, 3.4);
  ctx.globalAlpha = alpha * 0.85;
  const inner = P.s > 0 ? R.L : R.R, outer = P.s > 0 ? R.R : R.L;
  anvDFill(ctx, inner.concat(pts.slice().reverse()), ANV_C.facet, null);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.85)`; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; poly(ctx, outer.slice(2)); ctx.stroke();
  anvDThread(ctx, pts.slice(1, n - 1), 0.6, 1.6);
  // os gomos (nós do dedo da garra) e os esporões por fora
  for (const t of [0.34, 0.62, 0.84]) {
    const i = Math.round(t * n);
    if (i >= pts.length - 1 || t > grow) continue;
    ctx.strokeStyle = ANV_INK; ctx.lineWidth = 3; poly(ctx, [R.L[i], R.R[i]]); ctx.stroke();
    const o = outer[i], dx = o[0] - pts[i][0], dy = o[1] - pts[i][1], L = Math.hypot(dx, dy) || 1;
    anvDCrystal(ctx, [o[0] - dy / L * 8, o[1] + dx / L * 8], [o[0] + dy / L * 8, o[1] - dx / L * 8], [o[0] + dx / L * 30, o[1] + dy / L * 30], true, alpha);
  }
  ctx.restore();
}
// o monólito que prende o rival: prisma de seis faces translúcido, a luz presa e as trincas do dedo da Ann
function anvXMonolith(ctx, c, f, e) {
  const u = Ease.o(clamp((f - 96) / 16, 0, 1));
  if (u <= 0) return;
  const W = 86, H = 170, x = c[0], y = c[1], top = y - H * u, bot = y + H * 0.82;
  const pts = [[x - W * 0.8, bot], [x - W, y + 20], [x - W * 0.85, top + 34], [x - W * 0.15, top], [x + W * 0.6, top + 18], [x + W, y - 10], [x + W * 0.75, bot]];
  ctx.save();
  ctx.globalAlpha = 0.34; anvDFill(ctx, pts, ANV_C.deep, null);
  ctx.globalAlpha = 0.2; anvDFill(ctx, [pts[1], pts[2], pts[3], [x - W * 0.2, y]], ANV_C.facet, null);
  anvDFill(ctx, [pts[4], pts[5], pts[6], [x + W * 0.2, y + 20]], 'rgba(8,13,22,1)', null);
  ctx.globalAlpha = 0.9; anvDFill(ctx, pts, null, ANV_INK, 3);
  ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.8)`; ctx.lineWidth = 1.5; poly(ctx, [pts[2], pts[3], pts[4]]); ctx.stroke();
  poly(ctx, [[x - W * 0.15, top + 6], [x - W * 0.25, bot - 10]]); ctx.stroke();
  ctx.restore();
  anvDGlow(ctx, c, 150, 0.35 + 0.1 * Math.sin(f * 0.2));
  // a trinca do toque: nasce no dedo da Ann e corre pelo cristal até tomar tudo
  const k = clamp((f - ANV_X_TOUCH) / (ANV_X_FINAL - ANV_X_TOUCH), 0, 1);
  if (k <= 0) return;
  const rr = rng(e.seed || 17), o = [x - e.side * W * 0.85, y - 20];
  ctx.save(); ctx.strokeStyle = `rgba(240,252,255,${0.6 + 0.4 * k})`; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const ang = (rr() - 0.5) * 2.6 + (e.side > 0 ? 0 : Math.PI), L = (60 + rr() * 160) * Ease.o(k);
    let px = o[0], py = o[1]; const seg = [[px, py]];
    for (let j = 1; j <= 5; j++) { px = o[0] + Math.cos(ang) * L * j / 5 + (rr() - 0.5) * 14; py = o[1] + Math.sin(ang) * L * j / 5 + (rr() - 0.5) * 14; seg.push([px, py]); }
    ctx.lineWidth = 2.2 - i * 0.12; poly(ctx, seg); ctx.stroke();
  }
  ctx.restore();
  anvDGlow(ctx, o, 60 + 120 * k, 0.6 + 0.4 * k, ANV_EDGE_RGB);
}
// os espinhos internos: cada um atravessa o cristal vindo do seu ângulo no quadro do dano e fica cravado
function anvXSpikes(ctx, c, f) {
  for (let i = 0; i < ANV_X_SPIKES.length; i++) {
    const g = ANV_X_SPIKES[i][0], u = clamp((f - (g - 4)) / 4, 0, 1);
    if (u <= 0) continue;
    const a = ANV_XA[i] * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), R0 = 300, tipR = lerp(R0, 14, Ease.i(u));
    const tip = [c[0] + ux * tipR, c[1] + uy * tipR], bx = c[0] + ux * (R0 + 40), by = c[1] + uy * (R0 + 40), w = 16;
    anvDCrystal(ctx, [bx - uy * w, by + ux * w], [bx + uy * w, by - ux * w], tip, i % 2 === 0, 0.92);
    if (u < 1) { ctx.strokeStyle = `rgba(${ANV_EDGE_RGB},0.6)`; ctx.lineWidth = 2; poly(ctx, [tip, [tip[0] + ux * 120, tip[1] + uy * 120]]); ctx.stroke(); }
  }
}

// o fundo: o frio que desce do alto, as rainhas veladas, as agulhas e a rosácea, as garras de trás e o chão congelado
FXD.anvXBack = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!anvXOn(M)) { e.life = age; return; }
    const f = anvXF(env), cx = e.cx, side = e.side, c = anvXCore(M);
    const dark = clamp((f - 4) / 20, 0, 1) * (f < 270 ? 1 : Math.max(0, 1 - (f - 270) / 24));
    if (dark > 0) {
      const g = ctx.createLinearGradient(0, -900, 0, 0);
      g.addColorStop(0, `rgba(4,10,20,${0.75 * dark})`); g.addColorStop(0.7, `rgba(10,25,43,${0.45 * dark})`); g.addColorStop(1, `rgba(22,58,95,${0.2 * dark})`);
      ctx.fillStyle = g; ctx.fillRect(cx - 1600, -1400, 3200, 1400);
    }
    // as rainhas veladas: aparecem quando a catedral fecha e acendem os véus no quadro ANV_X_VEIL (apagam depois da
    // implosão)
    const wake = clamp((f - 100) / 16, 0, 1) * (f < 266 ? 1 : Math.max(0, 1 - (f - 266) / 20));
    if (wake > 0) for (const [dx, y, k, lag] of ANV_XO) {
      const lit = f < ANV_X_VEIL + lag ? 0 : Ease.o(clamp((f - ANV_X_VEIL - lag) / 14, 0, 1)) * (f < ANV_X_FINAL + 4 ? 1 : Math.max(0, 1 - (f - ANV_X_FINAL - 4) / 10));
      anvXVelada(ctx, cx + dx * side, y, k, lit, wake);
    }
    anvXFloor(ctx, e, f);
    ctx.save();
    if (anvXImplode(ctx, f, c)) {
      // a nave: as agulhas sobem do centro para fora; a rosácea acende entre elas
      for (let i = 0; i < ANV_XS.length; i++) {
        const [dx, h, w] = ANV_XS[i], u = Ease.o(clamp((f - 98 - Math.abs(dx) * 0.03) / 18, 0, 1));
        anvXSpire(ctx, cx + dx * side, w, h * u, dx * side > 0);
      }
      anvXRose(ctx, cx - side * 170, -345, 58, clamp((f - 112) / 12, 0, 1), f);
      for (let k = 0; k < 4; k++) if (!ANV_XC[k].front) anvXClaw(ctx, cx, side, k, f, 1);
    }
    ctx.restore();
  },
};
// por cima: as garras da frente (translúcidas, o rival aparece por trás), o monólito e os espinhos internos
FXD.anvXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!anvXOn(M)) { e.life = age; return; }
    const f = anvXF(env), c = anvXCore(M);
    ctx.save();
    if (anvXImplode(ctx, f, c)) {
      anvXMonolith(ctx, c, f, e);
      anvXSpikes(ctx, c, f);
      for (let k = 0; k < 4; k++) if (ANV_XC[k].front) anvXClaw(ctx, e.cx, e.side, k, f, 0.62);
    }
    ctx.restore();
  },
};

function anvXBigHit(x, y, dir, dmg) {
  anvHitCore(x, y, dir, dmg, 2.6, 2);
  ScreenFX.doFlash(0.5, '223,248,255');
  Effects.spawn('ring', { p: [x, y], r0: 40, r1: 520, w: 14, color: ANV_EDGE_RGB, life: 0.5 });
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 300, w: 8, color: ANV_CYAN_RGB, life: 0.36 });
  for (const a of [-90, -30, -150, 30, 150]) anvShardsAt(x, y, 14, a, 900, 10, 70);
  anvSpikeRow(x - 520, x + 520, 30, 120, { w: 24, sweep: 0.18, taper: true, life: 1 });
  anvMistAt(x, 24, 0); anvMistAt(x, 16, 0, -10);
  Camera.shake(24, 0.6);
  if (anvK4()) {
    Kairos.impactFrame(3, { ink: [8, 13, 22], paper: [223, 248, 255] }); Kairos.shot('final', { dir });
    Kairos.bloom(0.8, 0.6); Kairos.wave(x, y, { amp: 40, r: 700, life: 0.6 });
    Kairos.debris('anvShard', x, y, 16, { speed: 1100, size: 12, spread: 360, color: 0x163a5f, life: 1.8 });
    Kairos.light(x, y, ANV_ICE_ARR, 620, 0.6, 1);
  }
}
Object.assign(FXP.hitTypes, {
  // a garra colossal fecha: o golpe grande e o arco do talão
  anvXClaw: (x, y, dir, big, dmg) => {
    anvHitCore(x, y, dir, dmg, 1.8, 1);
    anvClawAt(x - dir * 70, y - 40, dir, 120, 120, -40, 14, 0.3);
    if (anvK4()) Kairos.light(x, y, ANV_ICE_ARR, 300, 0.3, 0.8);
  },
  // o espinho interno: a estrela pequena e os cacos (são nove; leves)
  anvXSpike: (x, y, dir, big, dmg) => {
    Effects.spawn('anvStar', { p: [x, y], r: 44, n: 7, life: 0.16 });
    anvShardsAt(x, y, 5, -90, 420, 6, 300);
    Camera.shake(4, 0.12);
  },
  // a implosão
  anvXFinal: (x, y, dir, big, dmg) => anvXBigHit(x, y, dir, dmg),
});

Object.assign(FXP.moves, {
  // o chamado: o frio junta nas duas mãos erguidas
  anvXCall(F, view) {
    for (const back of [false, true]) Effects.spawn('charge', { follow: () => (back ? view.S.hB : view.S.hF), life: 0.4, r: 90, n: 16, color: ANV_CYAN_RGB });
    anvMistAt(F.x, 10, 0); Sound.sfx('anvXWhisper', 1);
    if (anvK4()) Kairos.grade({ sat: 0.8, tint: [0.88, 0.97, 1.12], contrast: 1.08 }, 1.2, 0.5);
  },
  // o grilhão do supremo: o anel de geada abre e o chão espeta em volta
  anvXFreeze(F) {
    Effects.spawn('anvFrostRing', { x: F.x + F.face * 80, r: 260, n: 26, life: 0.9 });
    anvSpikeRow(F.x - 40, F.x + F.face * 300, 14, 50, { w: 14, sweep: 0.14, life: 0.6 });
    Camera.shake(8, 0.25);
  },
});
Object.assign(FXP.events, {
  // a cena nasce aqui
  anvXSetup(e) {
    Effects.spawn('anvXBack', { life: 6, cx: e.cx, side: e.side, ax: e.ax });
    Effects.spawn('anvXFront', { life: 6, cx: e.cx, side: e.side, ax: e.ax });
  },
});
Object.assign(Supreme.extra, {
  // o chão congela de parede a parede: o ranger da geleira e o coro que começa
  anvXFloor(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.8);
    Sound.sfx('anvXGroan', 1); Sound.sfx('anvXChoir', 0.9);
    if (anvK4()) { Kairos.grade({ sat: 0.7, tint: [0.84, 0.95, 1.14], contrast: 1.14 }, 5, 0.8); Kairos.wave(A.x, -10, { amp: 22, r: 900, life: 0.7 }); }
    anvMistAt(A.x, 20, 0); Camera.shake(10, 0.5);
  },
  anvXRise(e, G, A, D) { Sound.sfx('anvRise', 1); anvSpikeRow(D.x - 90, D.x + 90, 8, 80, { w: 18, sweep: 0.08, taper: true, life: 0.6 }); },
  // uma garra brota do subsolo: o rasgo e o ranger, o chão espeta na base
  anvXClaw(e, G, A) {
    const k = (e.o && e.o.k) || 0, c = ANV_XC[k], M = G.M, cx = M.cine ? anvXCore(M)[0] : A.x, bx = cx + c.s * A.face * c.d;
    Sound.sfx('anvGarraRip', 1, { pitch: 0.8 + k * 0.06 }); Sound.sfx('anvXGroan', 0.7, { pitch: 1 + k * 0.08 });
    anvSpikeRow(bx - 70, bx + 70, 7, 70, { w: 20, sweep: 0.06, taper: true, life: 0.6 });
    anvShardsAt(bx, -10, 12, -90, 640, 8, 120); anvMistAt(bx, 10, 0);
    Camera.shake(10 + k * 2, 0.3);
    if (anvK4()) { Kairos.wave(bx, -10, { amp: 18, r: 360, life: 0.36 }); Kairos.debris('anvShard', bx, -20, 5, { speed: 700, size: 10, spread: 120, color: 0x163a5f, life: 1.3 }); }
  },
  // os véus das rainhas veladas acendem: o zumbido grave e o coro que sobe
  anvXVeladas(e, G, A) {
    Sound.sfx('anvXVeladas', 1); anvMistAt(A.x, 8, 0);
    if (anvK4()) { Kairos.grade({ sat: 0.55, tint: [0.8, 0.94, 1.18], contrast: 1.2 }, 3, 0.4); Kairos.bloom(0.5, 0.6); }
    Camera.shake(6, 0.8);
  },
  // ela desliza até o monólito
  anvXGlide(e, G, A) { Sound.sfx('anvGlide', 1); Effects.spawn('anvGlide', { x0: A.x - A.face * 40, x1: A.x + A.face * 150, life: 1 }); anvMistAt(A.x, 10, A.face); },
  // o dedo toca o cristal: o tinido puro e o silêncio antes da implosão
  anvXTouch(e, G, A, D, av) {
    Sound.sfx('anvXTouch', 1); Sound.sfx('anvCrack', 0.8);
    const h = av && av.S ? av.S.hF.slice() : [A.x + A.face * 60, -120];
    Effects.spawn('ring', { p: h, r0: 4, r1: 90, w: 3, color: ANV_EDGE_RGB, life: 0.4 });
    if (typeof Music !== 'undefined') Music.duck(0.05, 0.2);
    if (anvK4()) Kairos.light(h[0], h[1], ANV_ICE_ARR, 200, 0.4, 0.9);
  },
  // a poeira de gelo assenta e a música volta
  anvXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.4);
    if (anvK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.9);
    Sound.sfx('anvShatter', 0.5, { pitch: 0.7 }); anvMistAt(A.x + A.face * 120, 16, 0);
  },
});
