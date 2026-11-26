// The Cosmos Upgrade — supremo de Peri: O GRANDE RETORNO. A rasante acerta e ele vai embora numa curva longa, as caudas
// ficando para trás; o palco esfria e escurece no alto; um PONTO DE LUZ aparece no céu, pequeno, e a ELIPSE INTEIRA é
// desenhada em pontilhado em volta do oponente (ele vê por onde o cometa vem). O ponto anda pela elipse e cresce; as
// caudas abrem até ocupar a tela; três passagens, cada vez mais perto; a última é o cometa inteiro atravessando o
// oponente (quadro de impacto gelo e azul-noite) e as lascas de gelo chovem. Só apresentação: o roteiro de posições e
// danos está em moves/peri-special.js (CINE.cmtReturn).
'use strict';

const cmtCineOn = M => M && M.cine && M.cine.id === 'cmtReturn';
const cmtCineF = env => env.M.cine.f + (env.alpha || 0);
// a elipse da cena: em volta do oponente, larga, por cima da cabeça dele
const CMT_XRX = 400, CMT_XRY = 230;
function cmtXCenter(M) { const c = M.cine, D = M.fighters[1 - c.a]; return [D.x, D.y - 150]; }
// onde está o ponto de luz (do quadro 66 ao 140 ele dá meia volta pela elipse, do alto de lá até o lado de cá)
function cmtXStarAt(M, f) {
  const c = M.cine, A = M.fighters[c.a], side = c.cmtSide || A.face || 1, p = cmtXCenter(M);
  const u = clamp((f - 66) / 74, 0, 1), a = lerp(Math.PI * 0.62, Math.PI * 1.02, Ease.i2(u));
  return [p[0] + Math.cos(a) * CMT_XRX * side, p[1] - Math.sin(a) * CMT_XRY - (1 - u) * 40];
}
function cmtXDots(ctx, M, f, a) {
  const p = cmtXCenter(M), k = clamp((f - 84) / 30, 0, 1), side = (M.cine.cmtSide || 1), n = 64, shown = Math.round(n * k);
  if (shown < 2) return;
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (let i = 0; i < shown; i++) {
    const t = i / n * TAU + f * 0.004, x = p[0] + Math.cos(t) * CMT_XRX * side, y = p[1] - Math.sin(t) * CMT_XRY;
    ctx.fillStyle = CMT_INK; circle(ctx, x, y, 4.4); ctx.fill();
    ctx.fillStyle = i % 4 === 0 ? CMT_ION : CMT_ICE; circle(ctx, x, y, 2.6); ctx.fill();
  }
  ctx.restore();
}

// o céu esfria e escurece no alto (por cima do fundo, atrás dos lutadores); o pontilhado da elipse
FXD.cmtXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!cmtCineOn(M)) { e.life = age; return; }
    const f = cmtCineF(env), cool = clamp((f - 36) / 30, 0, 1) * (1 - clamp((f - 290) / 30, 0, 1));
    if (cool > 0.01) {
      const p = cmtXCenter(M), g = ctx.createLinearGradient(0, -1200, 0, -60);
      g.addColorStop(0, `rgba(8,14,34,${0.85 * cool})`); g.addColorStop(0.7, `rgba(14,30,64,${0.45 * cool})`); g.addColorStop(1, 'rgba(14,30,64,0)');
      ctx.fillStyle = g; ctx.fillRect(p[0] - 2400, -1400, 4800, 1340);
    }
    if (f >= 84 && f < 238) cmtXDots(ctx, M, f, 0.85 * (1 - clamp((f - 222) / 16, 0, 1)));
  },
};
// o ponto de luz que cresce, as caudas que abrem até a tela, o risco de cada passagem
FXD.cmtXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!cmtCineOn(M)) { e.life = age; return; }
    const f = cmtCineF(env);
    if (f >= 62 && f < 146) {
      const s = cmtXStarAt(M, f), grow = clamp((f - 66) / 74, 0, 1), r = 4 + grow * grow * 34, D = cmtXCenter(M);
      // as caudas: ficam no caminho por onde o ponto veio (atravessam o alto da tela) e abrem com ele
      const back = cmtXStarAt(M, f - 6), open = clamp((f - 112) / 30, 0, 1);
      const dx = back[0] - s[0], dy = back[1] - s[1] - 12, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      void D;
      if (open > 0) {
        const L = 200 + open * 2200;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(${CMT_DUST_RGB},${0.35 * open})`; ctx.lineWidth = 30 + open * 260;
        poly(ctx, [s, [s[0] + ux * L - uy * L * 0.18, s[1] + uy * L + ux * L * 0.18 + L * 0.1]]); ctx.stroke();
        ctx.strokeStyle = `rgba(${CMT_ION_RGB},${0.55 * open})`; ctx.lineWidth = 8 + open * 30;
        poly(ctx, [s, [s[0] + ux * L * 1.1, s[1] + uy * L * 1.1]]); ctx.stroke();
        ctx.restore();
      }
      cmtGlow(ctx, s, r * 4, 0.9);
      ctx.fillStyle = '#ffffff'; circle(ctx, s[0], s[1], r); ctx.fill();
      ctx.strokeStyle = CMT_ION; ctx.lineWidth = 2; circle(ctx, s[0], s[1], r + 2); ctx.stroke();
      // os quatro raios da estrela
      ctx.strokeStyle = `rgba(255,255,255,${0.6 + grow * 0.4})`; ctx.lineWidth = 2;
      poly(ctx, [[s[0] - r * 3, s[1]], [s[0] + r * 3, s[1]]]); ctx.stroke();
      poly(ctx, [[s[0], s[1] - r * 3], [s[0], s[1] + r * 3]]); ctx.stroke();
    }
  },
};
// o cometa inteiro atravessando: tela em gelo e azul-noite, um risco que corta tudo
FXD.cmtXCrossFx = {
  layer: 'screen', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, W = ctx.canvas.width, H = ctx.canvas.height, dir = e.dir || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const x = dir > 0 ? lerp(-W * 0.3, W * 1.3, Ease.o(k)) : lerp(W * 1.3, -W * 0.3, Ease.o(k)), y = H * 0.48;
    ctx.globalAlpha = 1 - k * 0.6;
    const g = ctx.createLinearGradient(x - dir * W * 0.9, y, x, y);
    g.addColorStop(0, `rgba(${CMT_ION_RGB},0)`); g.addColorStop(0.7, `rgba(${CMT_DUST_RGB},0.55)`); g.addColorStop(1, 'rgba(255,255,255,0.95)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - dir * W * 0.9, y - H * 0.02); ctx.lineTo(x, y - H * 0.09); ctx.lineTo(x + dir * H * 0.06, y); ctx.lineTo(x, y + H * 0.09); ctx.lineTo(x - dir * W * 0.9, y + H * 0.02); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, x, y, H * 0.05); ctx.fill();
  },
};

// o golpe final do supremo (fx do acerto): gelo que explode em lascas grandes
function cmtXHit(x, y, dir, dmg) {
  cmtHitCore(x, y, dir, dmg, 2.4, 12);
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 260, w: 9, color: CMT_ICE_RGB, life: 0.32 });
  Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 5, color: CMT_ION_RGB, life: 0.26 });
  cmtShards(x, y, 26, 900);
  if (cmtK4()) { Kairos.wave(x, y, { amp: 40, r: 560, life: 0.45 }); Kairos.debris('cmtIce', x, y, 10, { speed: 900, size: 14, spread: 360, color: 0xd8f1ff, z: 80, vz: 300, life: 1.6 }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { cmtXHit: (x, y, dir, big, dmg) => cmtXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: as lascas abrem e o núcleo acende
  cmtXCall(F, view) {
    const h = cmtHeadOf(F, view);
    Effects.spawn('ring', { p: h, r0: 160, r1: 10, w: 5, color: CMT_ICE_RGB, life: 0.3 });
    if (view.extra) { view.extra.pulse = 1; view.extra.chips.kick(h[0], h[1], 400); }
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  cmtXSetup(e, G) {
    if (G.M.cine) G.M.cine.cmtSide = e.side || 1;
    Effects.spawn('cmtXScene', { life: 7 });
    Effects.spawn('cmtXFront', { life: 7 });
  },
});

Object.assign(Supreme.extra, {
  // vai embora: o risco da saída e a música que cai
  cmtXLeave(e, G, A, D, av) {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.8);
    Sound.sfx('cmtXLeave', 1);
    const h = av && av.S ? av.S.head.slice() : [A.x, A.y - 160];
    Effects.spawn('cmtStreak', { a: [D.x, D.y - 90], b: h, w: 22, life: 0.5 });
    cmtDustPuff(D.x, 14, 420);
  },
  // o palco esfria
  cmtXCool() { if (cmtK4()) Kairos.grade({ sat: 0.55, tint: [0.82, 0.95, 1.18], contrast: 1.12 }, 3.6, 0.9); },
  // o ponto de luz aparece
  cmtXStar(e, G) { Sound.sfx('cmtXStar', 0.8); if (cmtK4()) { const s = cmtXStarAt(G.M, 66); Kairos.light(s[0], s[1], [216, 241, 255], 240, 1.2, 0.6); } },
  // a elipse inteira aparece em pontilhado
  cmtXPath() { Sound.sfx('cmtOrbitLoop', 0.5, { pitch: 0.6 }); },
  // o ponto cresce e as caudas abrem
  cmtXGrow(e, G) {
    Sound.sfx('cmtXFar', 0.7);
    if (cmtK4()) { const s = cmtXStarAt(G.M, 118); Kairos.bloom(0.7, 1.0); Kairos.blur(s[0], s[1], 0.35, 0.8); }
  },
  // as passagens: cada vez mais perto (o dano vem do roteiro)
  cmtXFar(e, G, A, D) { Sound.sfx('cmtXFar', 1); Effects.spawn('speedlines', { dir: Math.sign(D.x - A.x) || 1, life: 0.3, n: 14, alpha: 0.35 }); },
  cmtXNear(e, G, A, D) {
    Sound.sfx('cmtXNear', 1);
    Effects.spawn('cmtStreak', { a: [A.x - (D.x - A.x) * 0.8, A.y - 260], b: [A.x, A.y - 120], w: 26, life: 0.3 });
    if (cmtK4()) Kairos.chroma(0.4, 0.2);
    Camera.shake(6, 0.2);
  },
  // o cometa inteiro atravessa
  cmtXCross(e, G, A, D) {
    Sound.sfx('cmtXCross', 1);
    Effects.spawn('cmtXCrossFx', { dir: Math.sign(D.x - A.x) || 1, life: 0.4 });
    if (cmtK4()) { Kairos.ramp(0.3, 0.35); Kairos.blur(D.x, D.y - 120, 0.6, 0.4); }
  },
  cmtXImpact(e, G, A, D) {
    Sound.sfx('boom', 0.9);
    ScreenFX.doFlash(0.45, '216,241,255');
    if (cmtK4()) { Kairos.impactFrame(3, { ink: [8, 16, 40], paper: [216, 241, 255] }); Kairos.shot('final', { dir: A.face }); Kairos.bloom(0.9, 0.5); }
    Effects.spawn('cmtGroundRing', { x: D.x, r1: 520, w: 12, life: 0.7 });
  },
  // as lascas chovem
  cmtXRain(e, G, A, D) {
    Sound.sfx('cmtXRain', 1);
    for (let i = 0; i < 6; i++) Particles.burst(PT.SHARD, D.x + (i - 2.5) * 120, -760, 3, { dir: 90, spread: 30, speed: 500, size: 7, life: 1.4, drag: 0.2, grav: 1400, spin: 16, rgb: CMT_ICE_ARR });
    if (cmtK4()) for (let i = 0; i < 4; i++) Kairos.debris('cmtIce', D.x + (i - 1.5) * 220, -700, 4, { dir: 90, spread: 40, speed: 260, size: 12, color: 0xd8f1ff, z: 40, vz: 0, life: 2.2 });
  },
  cmtXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (cmtK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    cmtDustPuff(A.x, 6, 200);
  },
});
