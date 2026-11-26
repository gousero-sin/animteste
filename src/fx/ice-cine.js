// Monge do Gelo (versão final): o supremo INVERNO NO PÁTIO. O cabo bate no chão e o sino do templo soa longe; a cor
// vira azul-gelo. Uma nevasca de lado atravessa a tela e o rival vira uma PEDRA DE GELO REDONDA COM ALÇA DE BAMBU (ele
// escuro dentro). O chão do palco vira uma folha de gelo e no fim dela acende uma MANDALA DE QUATRO ANÉIS (marrom-iaque,
// gelo, branco e o 冰 no centro). A pedra desliza; o velho corre à frente raspando o caminho (neve dos dois lados,
// linhas de velocidade), a pedra bate na parede e volta, a tacada a manda de novo; quatro raspadas ritmadas e ela para
// EXATAMENTE no centro. Silêncio, câmera baixa: ele bate a neve do gorro, ergue a pá e toca a pedra com o canto da
// lâmina. A mandala acende e a pedra estoura num FLOCO DE SEIS BRAÇOS. Só apresentação: o roteiro (posições, danos,
// câmera) está em moves/ice-special.js (CINE.mglInverno).
'use strict';

const MGL_X = { wall: 960, sx: 0, mx: 600, side: 1 };
const mglXOn = M => M && M.cine && M.cine.id === 'mglInverno';
const mglXF = env => env.M.cine.f + (env.alpha || 0);
const MGL_X_STONE_IN = 24, MGL_X_BURST = 292, MGL_X_SHEET_IN = 56, MGL_X_MANDALA_IN = 64;

// a folha de gelo no chão (de onde a pedra começa até a parede) e a mandala de quatro anéis no centro da casa
function mglXSheet(ctx, f) {
  const on = clamp((f - MGL_X_SHEET_IN) / 14, 0, 1) * (1 - clamp((f - 306) / 14, 0, 1));
  if (on < 0.01) return;
  const x0 = Math.min(MGL_X.sx, MGL_X.wall) - 200, x1 = Math.max(MGL_X.sx, MGL_X.wall) + 40;
  ctx.save(); ctx.globalAlpha = on;
  const g = ctx.createLinearGradient(0, -14, 0, 14);
  g.addColorStop(0, 'rgba(214,240,252,0.15)'); g.addColorStop(0.5, 'rgba(214,240,252,0.85)'); g.addColorStop(1, 'rgba(160,210,236,0.6)');
  ctx.fillStyle = g; ctx.fillRect(x0, -10, x1 - x0, 22);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) { const x = lerp(x0, x1, i / 9) + ((f * 3 + i * 47) % 60); poly(ctx, [[x, -2], [x + 40, -2]]); ctx.stroke(); }
  ctx.restore();
}
function mglXMandala(ctx, f, lit) {
  const on = clamp((f - MGL_X_MANDALA_IN) / 16, 0, 1) * (1 - clamp((f - 306) / 14, 0, 1));
  if (on < 0.01) return;
  const x = MGL_X.mx, R = 150;
  ctx.save(); ctx.globalAlpha = on; ctx.translate(x, -2); ctx.scale(1, 0.24);
  // de fora para dentro: marrom-iaque, gelo, branco e o miolo com o 冰
  for (const [r, col] of [[R, '#4a3d30'], [R * 0.74, '#9fe6ff'], [R * 0.5, '#eaf6ff'], [R * 0.26, '#2f6fd0']]) {
    ctx.fillStyle = col; circle(ctx, 0, 0, r); ctx.fill(); ctx.strokeStyle = MGL_INK; ctx.lineWidth = 5; ctx.stroke();
  }
  // os raios da mandala (oito) por cima dos anéis
  ctx.strokeStyle = 'rgba(18,14,11,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; poly(ctx, [[Math.cos(a) * R * 0.28, Math.sin(a) * R * 0.28], [Math.cos(a) * R, Math.sin(a) * R]]); ctx.stroke(); }
  if (lit > 0) {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.2);
    g.addColorStop(0, `rgba(234,250,255,${0.9 * lit})`); g.addColorStop(1, 'rgba(140,215,255,0)');
    ctx.fillStyle = g; circle(ctx, 0, 0, R * 1.2); ctx.fill();
  }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = on;
  ctx.font = '700 30px "Noto Serif SC", "Hiragino Mincho ProN", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5; ctx.strokeStyle = MGL_INK; ctx.save(); ctx.translate(x, -4); ctx.scale(1, 0.55);
  ctx.strokeText('冰', 0, 0); ctx.fillStyle = '#eaf6ff'; ctx.fillText('冰', 0, 0); ctx.restore();
  ctx.restore();
}
// a cena de fundo: folha de gelo e mandala (camada de trás)
FXD.mglXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mglXOn(M)) { e.life = age; return; }
    const f = mglXF(env), lit = clamp((f - MGL_X_BURST + 2) / 4, 0, 1) * (1 - clamp((f - MGL_X_BURST - 10) / 18, 0, 1));
    mglXSheet(ctx, f);
    mglXMandala(ctx, f, lit);
  },
};

// a pedra de gelo redonda com alça de bambu: o rival dentro (desenhada por cima dele)
function mglXStoneShape(ctx, x, y, f, spin, cracks, S) {
  const W = 84, H = 62, cy = y - H;
  ctx.save();
  // a sombra no gelo
  ctx.fillStyle = 'rgba(18,14,11,0.25)'; ctx.beginPath(); ctx.ellipse(x, -2, W * 1.05, 10, 0, 0, TAU); ctx.fill();
  // o corpo: disco gordo de granito de gelo, vidrado, com a faixa
  ctx.beginPath(); ctx.ellipse(x, cy, W, H, 0, 0, TAU);
  const g = ctx.createRadialGradient(x - W * 0.3, cy - H * 0.4, 6, x, cy, W * 1.1);
  g.addColorStop(0, 'rgba(250,253,255,0.85)'); g.addColorStop(0.6, 'rgba(200,232,248,0.66)'); g.addColorStop(1, 'rgba(120,180,214,0.8)');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = MGL_INK; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(159,230,255,0.95)'; ctx.lineWidth = 1.6; ctx.stroke();
  // a faixa do meio (a cinta da pedra) gira com ela
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, cy, W, H, 0, 0, TAU); ctx.clip();
  // o rival encolhido lá dentro, escuro e recortado pela pedra (o corpo de verdade está escondido), e o véu de gelo
  if (S) mglSilhueta(ctx, S, { cx: x, top: cy - H * 0.92, bot: cy + H * 0.86, w: W * 1.35 }, 0.9);
  ctx.fillStyle = 'rgba(214,238,250,0.3)'; ctx.fillRect(x - W, cy - H, W * 2, H * 2);
  ctx.fillStyle = 'rgba(47,111,208,0.55)'; ctx.fillRect(x - W, cy - 7, W * 2, 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const u = ((spin * 0.2 + i / 6) % 1), px = x - W + u * W * 2; poly(ctx, [[px, cy - 7], [px + 8, cy + 7]]); ctx.stroke(); }
  // o brilho vidrado
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(x, cy, W * 0.8, H * 0.78, 0, Math.PI * 1.08, Math.PI * 1.36); ctx.stroke();
  // as rachas das raspadas
  for (let i = 0; i < cracks; i++) {
    const a = -1.2 + i * 0.9, p0 = [x + Math.cos(a) * W * 0.2, cy + Math.sin(a) * H * 0.2], p1 = [x + Math.cos(a + 0.3) * W * 0.6, cy + Math.sin(a + 0.3) * H * 0.55], p2 = [x + Math.cos(a - 0.1) * W * 0.95, cy + Math.sin(a - 0.1) * H * 0.92];
    ctx.strokeStyle = MGL_INK; ctx.lineWidth = 2.6; poly(ctx, [p0, p1, p2]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1; poly(ctx, [p0, p1, p2]); ctx.stroke();
  }
  ctx.restore();
  // a alça de bambu por cima: o arco com os nós e as duas presilhas de ferro
  const hx0 = x - W * 0.45, hx1 = x + W * 0.45, hy = cy - H * 0.92;
  ctx.lineCap = 'round';
  for (const [w, col] of [[11, MGL_INK], [7.4, '#6a6238'], [2, '#8f8650']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(hx0, hy + 10); ctx.quadraticCurveTo(x, hy - 44, hx1, hy + 10); ctx.stroke();
  }
  ctx.strokeStyle = MGL_INK; ctx.lineWidth = 1.6;
  for (const u of [0.3, 0.5, 0.7]) { const px = lerp(hx0, hx1, u), py = hy + 10 - Math.sin(Math.PI * u) * 27; poly(ctx, [[px - 2, py - 5], [px + 2, py + 5]]); ctx.stroke(); }
  for (const px of [hx0, hx1]) mglFill(ctx, [[px - 7, hy + 4], [px + 7, hy + 4], [px + 6, hy + 14], [px - 6, hy + 14]], '#9aa4ad', MGL_INK, 1.4);
  ctx.restore();
  void f;
}
FXD.mglXStone = {
  layer: 'mid1', life: 7,
  // o rival some dentro da pedra assim que ela fecha (a silhueta escura dele é desenhada lá dentro)
  step(e, age, env) {
    const M = env && env.M;
    if (!mglXOn(M)) return;
    const f = M.cine.f;
    if (f >= MGL_X_STONE_IN + 3 && f < MGL_X_BURST) mglEsconde(mglViewOf(e.target));
  },
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mglXOn(M)) { e.life = age; return; }
    const f = mglXF(env);
    if (f < MGL_X_STONE_IN || f >= MGL_X_BURST) return;
    const D = M.fighters[e.target], grow = Ease.o(clamp((f - MGL_X_STONE_IN) / 8, 0, 1));
    const cracks = f >= 218 ? 4 : f >= 198 ? 3 : f >= 178 ? 2 : f >= 158 ? 1 : 0;
    ctx.save(); ctx.globalAlpha = grow;
    ctx.translate(D.x, 0); ctx.scale(0.6 + 0.4 * grow, 0.6 + 0.4 * grow); ctx.translate(-D.x, 0);
    const v = mglViewOf(e.target);
    mglXStoneShape(ctx, D.x, Math.min(0, D.y), f, D.x * 0.02, cracks, v && v.S);
    ctx.restore();
  },
};
// a nevasca de lado: riscos brancos atravessando a tela inteira, mais densos no começo
FXD.mglXBlizzard = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mglXOn(M)) { e.life = age; return; }
    const f = mglXF(env), on = clamp((f - 24) / 10, 0, 1) * (1 - clamp((f - 236) / 16, 0, 1));
    if (on < 0.01) return;
    const cam = env.cam || { x: 0, y: -300, z: 1 }, rr = rng(e.seed), dir = -MGL_X.side;
    ctx.save(); ctx.globalAlpha = on; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const sp = 900 + rr() * 900, x = cam.x - 1100 + ((rr() * 2200 + dir * f * DT * sp) % 2200 + 2200) % 2200, y = -900 + rr() * 920, L = 14 + rr() * 30;
      ctx.strokeStyle = i % 5 ? 'rgba(242,248,252,0.55)' : 'rgba(255,255,255,0.9)'; ctx.lineWidth = i % 5 ? 1.6 : 3;
      poly(ctx, [[x, y], [x + dir * L, y + L * 0.18]]); ctx.stroke();
    }
    ctx.restore();
  },
};
// o floco de seis braços do estouro: cresce, gira um pouco e se desfaz em pó
FXD.mglXFlake = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age) {
    const k = age / e.life, R = 260 * Ease.o(Math.min(1, k * 2.6)), x = e.x, y = e.y;
    ctx.save(); ctx.translate(x, y); ctx.rotate(k * 0.4);
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    for (const [w, col] of [[16, MGL_INK], [11, '#9fe6ff'], [4, '#ffffff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * (1 - k * 0.4);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a);
        poly(ctx, [[0, 0], [c * R, s * R]]); ctx.stroke();
        for (const u of [0.45, 0.72]) {
          const bx = c * R * u, by = s * R * u, L = R * (0.95 - u) * 0.6;
          for (const d of [-0.7, 0.7]) poly(ctx, [[bx, by], [bx + Math.cos(a + d) * L, by + Math.sin(a + d) * L]]), ctx.stroke();
        }
      }
    }
    ctx.restore();
  },
};

// o final: a pedra estoura no centro da mandala
function mglXHit(x, y, dir, dmg) {
  mglHitCore(x, y, dir, dmg, 2.2, 2);
  Effects.spawn('mglXFlake', { x, y: y - 20, life: 1.2 });
  Effects.spawn('mglCacos', { x, y, n: 30, spread: 360, speed: 900, size: 1.5, life: 1.4 });
  Effects.spawn('mglPuff', { p: [x, y], r: 140, n: 12, rise: 40, life: 0.9 });
  Effects.spawn('ring', { p: [x, -4], r0: 30, r1: 420, w: 10, squash: 0.25, color: '234,250,255', life: 0.6 });
  mglFlakes(x, y, 40, { spread: 360, speed: 900, size: 5, life: 1.4 });
  if (mglK4()) {
    Kairos.debris('mglCaco', x, y, 18, { speed: 900, size: 11, spread: 360, color: 0xcfeefc, life: 1.6 });
    Kairos.impactFrame(4, { ink: [18, 14, 11], paper: [234, 246, 255] }); Kairos.wave(x, y, { amp: 40, r: 520, life: 0.5 }); Kairos.bloom(0.7, 0.8);
    Kairos.light(x, y, [180, 235, 255], 600, 0.9, 1);
  }
  ScreenFX.doFlash(0.5, '234,246,255'); Camera.shake(24, 0.6);
}
Object.assign(FXP.hitTypes, { mglXHit: (x, y, dir, big, dmg) => mglXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // o super flash: o vapor sai forte da boca e a pá acende
  mglXCall(F, view) {
    const h = mglHeadOf(F, view);
    Effects.spawn('mglPuff', { p: [h[0] + F.face * 24, h[1] + 10], r: 50, n: 6, life: 0.8, vx: F.face * 60 });
    if (view.extra) view.extra.heat = 1;
    Sound.sfx('mglBreath', 0.8);
  },
  // o cabo bate no chão (o tempo parado)
  mglXCabo(F, view) {
    const p = view.S.tip ? view.S.tip.slice() : [F.x + F.face * 30, -2];
    Effects.spawn('ring', { p: [p[0], -2], r0: 10, r1: 240, w: 6, squash: 0.2, color: '159,230,255', life: 0.5 });
    mglFlakes(p[0], -6, 14, { dir: -90, spread: 140, speed: 420, size: 4 });
    Sound.sfx('mglTok', 1, { pitch: 0.7 });
  },
});

Object.assign(FXP.events, {
  // o roteiro diz onde fica a parede, de onde a pedra sai e onde fica a mandala; as camadas da cena nascem aqui
  mglXSetup(e, G) {
    Object.assign(MGL_X, { wall: e.wall, sx: e.sx, mx: e.mx, side: e.side });
    Effects.spawn('mglXScene', { life: 7 });
    Effects.spawn('mglXStone', { target: e.target, layer: 'mid' + e.target, life: 7 });
    Effects.spawn('mglXBlizzard', { life: 7 });
    void G;
  },
});

Object.assign(Supreme.extra, {
  // 0 a 24: o cabo no chão, o sino longe e a cor azul-gelo
  mglXCabo(e, G, A) {
    Effects.spawn('ring', { p: [A.x + A.face * 40, -2], r0: 10, r1: 300, w: 6, squash: 0.2, color: '159,230,255', life: 0.6 });
    Sound.sfx('mglTok', 0.9, { pitch: 0.6 });
  },
  mglXBell(e) { void e;
    Sound.sfx('mglXBell', 1);
    if (mglK4()) Kairos.grade({ sat: 0.75, tint: [0.86, 0.98, 1.14], contrast: 1.06 }, 5.2, 0.8);
    if (typeof Music !== 'undefined') Music.duck(0.25, 4);
  },
  // 24: o rival vira a pedra (a neve fecha nele)
  mglXPedra(e, G, A, D) {
    Effects.spawn('mglPuff', { p: [D.x, D.y - 70], r: 110, n: 12, life: 0.5 });
    mglFlakes(D.x, D.y - 80, 26, { spread: 360, speed: 520, size: 4.5 });
    Sound.sfx('mglFreeze', 1, { pitch: 0.8 });
  },
  mglXSnow(e) { void e; Sound.sfx('mglXGlide', 0.4, { pitch: 0.6 }); },
  mglXSheet(e, G, A) { if (mglK4()) Kairos.light(A.x, -20, [200, 240, 255], 700, 1.2, 0.5); Sound.sfx('mglCrack', 0.5, { pitch: 0.6 }); },
  mglXMandala(e) { void e; Sound.sfx('mglXBell', 0.4, { pitch: 1.5 }); },
  // 64 a 92: corre à frente raspando o caminho
  mglXRun(e, G, A) { Effects.spawn('speedlines', { dir: A.face, life: 0.5, n: 22, alpha: 0.45 }); Sound.sfx('mglXScrape', 0.6); },
  mglXHop(e, G, A) { mglDust(A.x, -4, 5, 260); Sound.sfx('whoosh', 0.7, { pitch: 0.9 }); },
  // 100: a pedra bate na parede do fundo e a parede solta a neve do alto
  mglXWall(e, G, A, D) {
    mglFlakes(D.x + MGL_X.side * 30, -320, 24, { dir: 90, spread: 30, speed: 160, size: 5, grav: 1000, life: 1.4 });
    Effects.spawn('ring', { p: [D.x + MGL_X.side * 60, D.y - 60], r0: 20, r1: 180, w: 7, color: '159,230,255', life: 0.35 });
    if (mglK4()) { Kairos.wave(D.x, D.y - 60, { amp: 22, r: 300, life: 0.35 }); Kairos.shot('bump', { dir: MGL_X.side }); }
  },
  // 122: a tacada que recebe a pedra
  mglXTacada(e, G, A, D) {
    Effects.spawn('mglArc', { p: [A.x, -40], r: 90, face: A.face, a0: 160, a1: 20, w: 16, life: 0.22 });
    mglDust(D.x, -4, 8, 360); if (mglK4()) Kairos.shot('push', { dir: A.face });
  },
  mglXGlide(e) { void e; Sound.sfx('mglXGlide', 0.9); },
  // 158 a 218: quatro raspadas ritmadas à frente da pedra
  mglXScrape(e, G, A) {
    const x = A.x + A.face * 60;
    Effects.spawn('mglLine', { x0: x - A.face * 30, x1: x + A.face * 120, life: 1.2 });
    mglFlakes(x + A.face * 40, -10, 16, { dir: A.face > 0 ? -40 : -140, spread: 50, speed: 560, size: 4 });
    mglFlakes(x + A.face * 40, -10, 10, { dir: A.face > 0 ? -140 : -40, spread: 50, speed: 420, size: 3.4 });
  },
  // 238: silêncio
  mglXHush(e) { void e;
    if (typeof Music !== 'undefined') Music.duck(0.05, 2);
    if (mglK4()) Kairos.grade({ sat: 0.5, tint: [0.92, 0.98, 1.08], contrast: 1.12 }, 1.4, 0.9);
  },
  // 252: bate a neve do gorro
  mglXGorro(e, G, A, D, av) {
    const h = av && av.S ? av.S.head : [A.x, A.y - 150];
    mglFlakes(h[0], h[1] - 40, 14, { dir: 90, spread: 160, speed: 140, size: 3.4, life: 1 });
    Sound.sfx('mglTinkle', 0.6);
  },
  // 288: o canto da lâmina toca a pedra
  mglXTap(e, G, A, D, av) {
    const p = av && av.S && av.S.tip ? av.S.tip.slice() : [D.x - A.face * 60, -60];
    Effects.spawn('ring', { p, r0: 4, r1: 60, w: 2, color: '234,250,255', life: 0.4 });
    Sound.sfx('mglXTap', 1);
    if (mglK4()) Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.1, 0.08], [0.4, 0.06]] });
  },
  // 292: a mandala acende e a pedra estoura (o golpe final é o mglXHit)
  mglXBurst(e, G, A, D) {
    if (mglK4()) { Kairos.light(D.x, -10, [200, 240, 255], 700, 1.2, 1); Kairos.chroma(0.4, 0.3); }
    StageFX.flash = 1;
  },
});
