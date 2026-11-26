// Chapeuzinho Verde (versão final): o supremo, ECLIPSE DA DÉCIMA QUARTA LUA (guia §5; artes 5 e 9). Só apresentação: o
// roteiro de posições e danos está em moves/hood-special.js (CINE.chvEclipse). O céu escurece; a ampulheta de Néria surge
// enorme ao fundo e a areia para; as treze luas da Floresta se alinham e se apagam uma a uma; sobe a décima quarta,
// negra, de anel esmeralda. Plantas impossíveis sobem pelo rival; os espíritos esquecidos fazem guarda em volta dela (o
// urso, o cervo, a coruja, a dama da floresta de coroa e as arqueiras, que disparam); a segunda íris acende nos olhos
// dela; a Primeira Bruxa abre os olhos dentro da lua negra; o anel esmeralda desce, cerca o rival e aperta; e a
// explosão final de energia lunar. Tudo opaco, com contorno de tinta.
'use strict';

const chvXOn = M => M && M.cine && M.cine.id === 'chvEclipse';
const chvXF = env => env.M.cine.f + (env.alpha || 0);
const CHV_X_MOON_Y = -330, CHV_X_MOON_R = 60;
const chvXA = M => M.fighters[M.cine.a], chvXD = M => M.fighters[1 - M.cine.a];

// o céu que escurece (verde-negro) com névoa no chão
function chvXSky(ctx, cx, on) {
  ctx.save(); ctx.globalAlpha = on;
  const g = ctx.createLinearGradient(0, -1400, 0, 0);
  g.addColorStop(0, '#020805'); g.addColorStop(0.6, '#08200f'); g.addColorStop(1, '#123a20');
  ctx.fillStyle = g; ctx.fillRect(cx - 2400, -2600, 4800, 2600);
  ctx.fillStyle = 'rgba(30,70,44,0.5)'; ctx.fillRect(cx - 2400, -60, 4800, 60);
  ctx.restore();
}
// a ampulheta de Néria, enorme, com a areia parada no meio da queda
function chvXGlassDraw(ctx, x, y, s, k) {
  if (k < 0.01) return;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  for (const yy of [-150, 150]) chvShape(ctx, [[-110, yy - 12], [110, yy - 12], [110, yy + 12], [-110, yy + 12]], '#3a2410', CHV_INK, 3);
  for (const xx of [-96, 96]) { ctx.strokeStyle = CHV_INK; ctx.lineWidth = 10; poly(ctx, [[xx, -140], [xx, 140]]); ctx.stroke(); ctx.strokeStyle = '#6b4527'; ctx.lineWidth = 6; ctx.stroke(); }
  chvShape(ctx, [[-80, -138], [80, -138], [10, -6], [80, 138], [-80, 138], [-10, -6]], 'rgba(200,240,214,0.28)', CHV_INK, 3);
  // a areia de cima, o fio parado e o monte de baixo
  chvShape(ctx, [[-44, -76], [44, -76], [8, -10], [-8, -10]], '#d9b45a', '#7d6226', 1.5);
  chvShape(ctx, [[-70, 136], [70, 136], [0, 96]], '#d9b45a', '#7d6226', 1.5);
  ctx.fillStyle = '#f0d98c'; for (let i = 0; i < 6; i++) { circle(ctx, 0, -2 + i * 16, 3); ctx.fill(); }
  ctx.restore();
}
// as treze luas em arco no céu (apagam uma a uma) e a décima quarta, negra, com o anel esmeralda e os olhos da Primeira Bruxa
function chvXMoonsDraw(ctx, cx, f) {
  const on = clamp((f - 36) / 10, 0, 1);
  if (on <= 0) return;
  ctx.save(); ctx.globalAlpha = on;
  for (let i = 0; i < 13; i++) {
    const v = i / 12, x = cx + (v - 0.5) * 900, y = -330 - Math.sin(Math.PI * v) * 150, dark = clamp((f - (42 + i * 3)) / 4, 0, 1);
    ctx.fillStyle = CHV_INK; circle(ctx, x, y, 20); ctx.fill();
    ctx.fillStyle = dark < 1 ? '#e8f0dc' : '#1a221c'; circle(ctx, x, y, 17); ctx.fill();
    if (dark > 0 && dark < 1) { ctx.fillStyle = '#0a100c'; circle(ctx, x + 17 * (1 - dark) * 2 - 17, y, 17); ctx.fill(); }
    if (dark < 1) {
      // a lua acesa: halo, mares (manchas) e crateras pequenas; o brilho no alto
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, 12, x, y, 40); g.addColorStop(0, `rgba(220,250,228,${0.35 * (1 - dark)})`); g.addColorStop(1, 'rgba(220,250,228,0)');
      ctx.fillStyle = g; circle(ctx, x, y, 40); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(150,175,150,0.55)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 3, 7, 5, 0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - 6, y + 7, 4, 3, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(120,145,122,0.8)'; ctx.lineWidth = 1; circle(ctx, x - 7, y - 3, 2.6); ctx.stroke(); circle(ctx, x + 8, y - 8, 1.8); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; circle(ctx, x - 6, y - 8, 3); ctx.fill();
    }
  }
  // a décima quarta sobe
  const rise = Ease.o(clamp((f - 70) / 30, 0, 1));
  if (rise > 0) {
    const y = lerp(-120, CHV_X_MOON_Y, rise), R = CHV_X_MOON_R;
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 16; circle(ctx, cx, y, R + 8); ctx.stroke();
    ctx.strokeStyle = '#3fe07a'; ctx.lineWidth = 9; circle(ctx, cx, y, R + 8); ctx.stroke();
    ctx.strokeStyle = '#bff5cf'; ctx.lineWidth = 2; circle(ctx, cx, y, R + 11); ctx.stroke();
    ctx.fillStyle = '#030504'; circle(ctx, cx, y, R); ctx.fill();
    // as fases da lua no anel
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + f * 0.01; chvCrescent(ctx, cx + Math.cos(a) * (R + 26), y + Math.sin(a) * (R + 26), 6, a, '#dfe6d2', CHV_INK); }
    // a Primeira Bruxa abre os olhos dentro da lua (só os olhos)
    const eye = clamp((f - 190) / 10, 0, 1);
    if (eye > 0) for (const s of [-1, 1]) {
      const ex = cx + s * 22, ey = y - 4;
      ctx.fillStyle = '#e8f6ea'; ctx.beginPath(); ctx.ellipse(ex, ey, 14, 6 * eye, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#39e07a'; circle(ctx, ex, ey, 5 * eye); ctx.fill(); ctx.fillStyle = '#030504'; circle(ctx, ex, ey, 2 * eye); ctx.fill();
    }
  }
  ctx.restore();
}
// os espíritos esquecidos em roda de guarda em volta dela (arte 5): desenho próprio de cada um em fx/hood-extra.js
// o anel esmeralda: desce da lua, cerca o rival e aperta
function chvXRingDraw(ctx, cx, D, f) {
  if (f < 206 || f > CHV_X_RING_END) return;
  const down = Ease.io(clamp((f - 206) / 10, 0, 1)), tight = clamp((f - 214) / 30, 0, 1);
  const y = lerp(CHV_X_MOON_Y, D.y - 100, down), x = lerp(cx, D.x, down), r = lerp(CHV_X_MOON_R + 8, 110 - tight * 70, down);
  ctx.save(); ctx.lineJoin = 'round';
  for (const [w, c] of [[16, CHV_INK], [9, '#3fe07a'], [2, '#e8fff0']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, r, r * lerp(1, 0.4, down), 0, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + f * 0.08; chvCrescent(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * lerp(1, 0.4, down), 6, a, '#dfe6d2', CHV_INK); }
  ctx.restore();
}
const CHV_X_RING_END = 250;
FXD.chvXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!chvXOn(M)) { e.life = age; return; }
    const f = chvXF(env), cx = e.cx, on = clamp(f / 18, 0, 1) * (1 - clamp((f - 280) / 20, 0, 1));
    chvXSky(ctx, cx, on * 0.92);
    chvXGlassDraw(ctx, cx, -430, 1.05, clamp((f - 18) / 10, 0, 1) * (1 - clamp((f - 160) / 20, 0, 1)) * on * 0.6);
    chvXMoonsDraw(ctx, cx, f);
    if (typeof chvXSpirits === 'function') chvXSpirits(ctx, chvXA(M), f);
  },
};
// o anel e as plantas impossíveis ficam na frente dos corpos
FXD.chvXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!chvXOn(M)) { e.life = age; return; }
    const f = chvXF(env), D = chvXD(M);
    // lírios e raízes subindo pelo corpo dele
    const grow = clamp((f - 76) / 20, 0, 1) * (1 - clamp((f - 204) / 10, 0, 1));
    if (grow > 0) {
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const s = i % 2 ? 1 : -1, h = 40 + grow * (60 + i * 26), pts = [[D.x + s * (24 + i * 4), 0], [D.x + s * 30, -h * 0.4], [D.x - s * 14, -h * 0.75], [D.x + s * 6, -h]];
        const band = chvBand(catmullPts(pts, 3), 9, 3, 2);
        chvShape(ctx, band.outline, i % 2 ? '#3f7a2a' : CHV_FX.root, CHV_INK, 1.8);
        chvSprout(ctx, 'lily', D.x + s * 6, -h, 10 * grow, i);
      }
      ctx.restore();
    }
    chvXRingDraw(ctx, e.cx, D, f);
  },
};
// as treze luas da vitória
FXD.chvMoons13 = {
  layer: 'back', life: 3.6,
  draw(ctx, e, age) {
    const on = clamp(age / 0.6, 0, 1) * (1 - clamp((age - 3) / 0.6, 0, 1));
    ctx.save(); ctx.globalAlpha = on;
    for (let i = 0; i < 13; i++) { const v = i / 12, x = e.x + (v - 0.5) * 700, y = -330 - Math.sin(Math.PI * v) * 110; ctx.fillStyle = CHV_INK; circle(ctx, x, y, 15); ctx.fill(); ctx.fillStyle = '#e8f0dc'; circle(ctx, x, y, 12.5); ctx.fill(); }
    ctx.restore();
  },
};

Object.assign(MVFX_SFX, { chvXCall: ['chvMedal', 0.6], chvXFlash: ['chvRune', 0.7] });
Object.assign(FXP.moves, {
  chvXCall(F, view) { Effects.spawn('charge', { follow: () => view.S.neck, life: 0.4, r: 120, n: 24, color: '240,217,140' }); },
  chvXFlash(F, view) { ScreenFX.doFlash(0.3, '63,224,122'); chvBits('gold', view.S.neck[0], view.S.neck[1], 10, { speed: 260, size: 4, spread: 360 }); },
});
Object.assign(FXP.events, {
  chvXSetup(e) {
    Effects.spawn('chvXScene', { cx: e.cx, life: 6 });
    Effects.spawn('chvXFront', { cx: e.cx, life: 6 });
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
  },
  chvXBonus(e) { chvTag(e.px, e.py - 80, `+${e.dmg}  lembranças e marcas`, '240,217,140', 22, 1.2); },
});
Object.assign(Supreme.extra, {
  // ergue o medalhão: as contas e as luas negras acendem
  chvXRaise(e, G, A, D, av) { Sound.sfx('chvMedal', 0.8); if (av && av.S) chvBits('gold', av.S.neck[0], av.S.neck[1], 10, { speed: 200, size: 4, spread: 360, grav: -80 }); },
  // a ampulheta de Néria: a areia para e o tempo do rival desacelera
  chvXGlass() {
    Sound.sfx('chvXMoon', 0.9);
    if (chvK4()) Kairos.grade({ sat: 0.6, tint: [0.78, 1.08, 0.86], contrast: 1.12 }, 4.6, 0.85);
  },
  // as treze luas e a décima quarta
  chvXMoons() { for (let i = 0; i < 13; i++) setTimeout(() => Sound.sfx('chvLily', 0.25, { pitch: 1.6 - i * 0.04 }), i * 50); },
  // plantas impossíveis
  chvXBloom(e, G, A, D) { Sound.sfx('chvBloom', 0.9); chvRing(D.x, 'lily', 90, { n: 14, life: 2, size: 11 }); },
  // os espíritos esquecidos
  chvXSpirits(e, G, A) { Sound.sfx('chvXSpirit', 1); chvBits('leaf', A.x, -60, 16, { speed: 320, size: 5, spread: 360 }); if (chvK4()) Kairos.bloom(0.4, 0.8); },
  // a segunda íris
  chvXIris(e, G, A, D, av) { Sound.sfx('chvRune', 0.8, { pitch: 0.7 }); if (av && av.S) Effects.spawn('ring', { p: av.S.head.slice(), r0: 6, r1: 80, w: 4, color: '63,224,122', life: 0.4 }); },
  // a Primeira Bruxa abre os olhos
  chvXEyes() { Sound.sfx('chvXMoon', 0.7); Camera.shake(6, 0.6); },
  // o anel desce
  chvXRing() { Sound.sfx('chvWard', 0.6); },
  // a explosão final de energia lunar
  chvXBurst(e, G, A, D) { if (chvK4()) { Kairos.impactFrame(3, { ink: [3, 5, 4], paper: [63, 224, 122] }); Kairos.light(D.x, D.y - 100, [63, 224, 122], 600, 1, 1); } Sound.sfx('chvXFinal', 1); },
  // a Herdeira nasce
  chvXHeir(e, G, A, D, av) { if (av && av.S) chvBits('chip', av.S.neck[0], av.S.neck[1], 12, { speed: 300, size: 5, spread: 360 }); },
});
