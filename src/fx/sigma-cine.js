// Sigma: cinemática do supremo HORIZONTE DO BIG CRUNCH (CINE.sgmBigCrunch, 300 quadros, 290 de dano).
//  - Ato 1 (0–66): o céu se curva em Anéis de Einstein concêntricos; 3 Micro-Singularidades surgem em triângulo ao redor
//    da vítima suspensa em dilatação temporal.
//  - Ato 2 (66–164): 12 Lanças de Fótons emergem em círculo e CONGELAM NO TEMPO em silêncio absoluto (anéis de relógio
//    dourados), então disparam em 6 rajadas relativísticas perfurando o rival.
//  - Ato 3 (164–224): Sigma irrompe em 3 Buracos Brancos seguidos ao redor da vítima (esquerda, direita, zênite).
//  - Ato 4 (224–300): as 3 singularidades convergem no Ponto Zero absoluto (escuridão + ponto branco) e detonam no
//    BURACO BRANCO PRIMORDIAL (quadro 258, 114 de dano, wb, clarão branco-ciano-ouro e prismas 3D no Kairos).
'use strict';

const sgmXOn = M => M && M.cine && M.cine.id === 'sgmBigCrunch';
const sgmXF = env => env.M.cine.f + (env.alpha || 0);

// fundo espacial de Lente Gravitacional (estrelas dobradas em anéis de Einstein concêntricos)
function sgmXDrawSky(ctx, cx, cy, open, f) {
  if (open <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(open, 0, 1);
  // véu escuro cósmico profundo para destacar a geometria de luz
  const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 1150);
  bg.addColorStop(0, 'rgba(18,12,48,0.88)');
  bg.addColorStop(0.55, 'rgba(9,6,22,0.92)');
  bg.addColorStop(1, 'rgba(4,2,12,0.96)');
  ctx.fillStyle = bg; ctx.fillRect(cx - 1400, -1100, 2800, 1400);
  // 5 anéis de Einstein concêntricos e arcos de estrelas dobradas
  const rr = rng(731);
  for (let i = 0; i < 5; i++) {
    const R = 140 + i * 115 + Math.sin(f * 0.03 + i) * 8;
    ctx.strokeStyle = i % 2 ? `rgba(92,225,255,${0.26 - i * 0.03})` : `rgba(155,109,255,${0.24 - i * 0.03})`;
    ctx.lineWidth = i === 0 ? 2.4 : 1.4;
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.72, 0.08 * Math.sin(f * 0.02 + i), 0, TAU); ctx.stroke();
  }
  // 28 arcos estelares alongados pela curvatura gravitacional
  ctx.lineCap = 'round';
  for (let i = 0; i < 28; i++) {
    const a0 = rr() * TAU + f * (0.002 + rr() * 0.003) * (i % 2 ? 1 : -1);
    const R = 120 + rr() * 680, arc = 0.08 + rr() * 0.16;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255,244,196,0.75)' : i % 2 ? 'rgba(216,244,255,0.65)' : 'rgba(155,109,255,0.55)';
    ctx.lineWidth = 1.2 + rr() * 1.4;
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.72, 0, a0, a0 + arc); ctx.stroke();
  }
  ctx.restore();
}

// 3 Micro-Singularidades em triângulo convergindo no Ponto Zero
function sgmXDrawOrbs(ctx, cx, cy, f) {
  if (f < 22 || f > SGM_X_FINAL + 6) return;
  const born = Ease.o(clamp((f - 22) / 18, 0, 1));
  const pull = f >= 224 ? Ease.i2(clamp((f - 224) / (SGM_X_FINAL - 228), 0, 1)) : 0;
  const rad = lerp(210 * born, 0, pull), rot = f * (0.025 + pull * 0.14);
  for (let i = 0; i < 3; i++) {
    const a = rot + i * TAU / 3 - Math.PI / 2;
    const ox = cx + Math.cos(a) * rad, oy = cy + Math.sin(a) * rad * 0.76;
    // fio gravitacional ligando ao centro
    ctx.save(); ctx.strokeStyle = `rgba(92,225,255,${0.4 * born * (1 - pull * 0.4)})`; ctx.lineWidth = 1.8;
    poly(ctx, [[ox, oy], [cx, cy]]); ctx.stroke(); ctx.restore();
    sgmDMicroOrb(ctx, ox, oy, 2, 10, f * 1.8 + i * 33);
  }
  // núcleo do Big Crunch crescendo na convergência (228 → 257)
  if (f >= 228 && f < SGM_X_FINAL) {
    const u = clamp((f - 228) / (SGM_X_FINAL - 228), 0, 1);
    const R = lerp(18, 72, u);
    ctx.save();
    ctx.fillStyle = '#090614'; circle(ctx, cx, cy, R); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; circle(ctx, cx, cy, R * 1.06); ctx.stroke();
    ctx.strokeStyle = '#5ce1ff'; ctx.lineWidth = 2.2; circle(ctx, cx, cy, R * 1.38 * (1 - u * 0.3)); ctx.stroke();
    ctx.restore();
  }
}

// 12 Lanças de Fótons congeladas em círculo (66–112) e depois disparando em 6 pares (116–160)
function sgmXDrawLances(ctx, cx, cy, f) {
  if (f < 66 || f > 168) return;
  const appear = Ease.o(clamp((f - 66) / 16, 0, 1));
  const frozen = f < 112;
  ctx.save();
  // grande anel de relógio congelado no tempo
  if (f >= 66 && f <= 122) {
    const a = frozen ? appear * 0.85 : clamp(1 - (f - 112) / 10, 0, 1);
    ctx.strokeStyle = `rgba(255,244,196,${a})`; ctx.lineWidth = 2.4; circle(ctx, cx, cy, 178); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const th = i * TAU / 12;
      poly(ctx, [[cx + Math.cos(th) * 164, cy + Math.sin(th) * 164], [cx + Math.cos(th) * 178, cy + Math.sin(th) * 178]]); ctx.stroke();
    }
  }
  for (let i = 0; i < 12; i++) {
    const wave = i % 6, fireF = SGM_X_LANCES[wave][0] - 4;
    const th = i * TAU / 12 + 0.14;
    let dist = 175 * appear, alpha = appear;
    if (f >= fireF) {
      const u = (f - fireF) / 9;
      if (u > 1.4) continue;
      dist = lerp(175, -180, u);
      alpha = clamp(1.3 - u, 0, 1);
    }
    const lx = cx + Math.cos(th) * dist, ly = cy + Math.sin(th) * dist;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(lx, ly); ctx.rotate(th + Math.PI);
    poly(ctx, [[-34, 0], [-6, -8], [38, 0], [-6, 8]]); ctx.closePath();
    ctx.fillStyle = f >= fireF ? '#fff4c4' : '#5ce1ff'; ctx.fill();
    ctx.strokeStyle = '#090614'; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[-18, 0], [-2, -3.5], [28, 0], [-2, 3.5]]); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

FXD.sgmXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!sgmXOn(M)) { e.life = age; return; }
    const f = sgmXF(env), fadeIn = clamp(f / 22, 0, 1), fadeOut = f > SGM_X_FINAL + 18 ? clamp(1 - (f - SGM_X_FINAL - 18) / 22, 0, 1) : 1;
    sgmXDrawSky(ctx, e.cx, -165, fadeIn * fadeOut, f);
  },
};

FXD.sgmXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!sgmXOn(M)) { e.life = age; return; }
    const f = sgmXF(env);
    sgmXDrawOrbs(ctx, e.cx, -165, f);
    sgmXDrawLances(ctx, e.cx, -165, f);
    // clarão primordial do Buraco Branco no quadro final
    if (f >= SGM_X_FINAL && f < SGM_X_FINAL + 26) {
      const k = (f - SGM_X_FINAL) / 26, R = lerp(60, 560, Ease.o(k));
      ctx.save(); ctx.globalAlpha = 1 - k * k;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(e.cx, -165, 8, e.cx, -165, R);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,244,196,0.75)');
      g.addColorStop(0.7, 'rgba(92,225,255,0.35)');
      g.addColorStop(1, 'rgba(92,225,255,0)');
      ctx.fillStyle = g; circle(ctx, e.cx, -165, R); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8 * (1 - k); circle(ctx, e.cx, -165, R * 0.78); ctx.stroke();
      ctx.strokeStyle = '#5ce1ff'; ctx.lineWidth = 4 * (1 - k); circle(ctx, e.cx, -165, R * 1.05); ctx.stroke();
      ctx.restore();
    }
  },
};

Object.assign(FXP.hitTypes, {
  sgmXFinal: (x, y, dir, big, dmg) => {
    sgmHitCore(x, y, dir, dmg, 2.3, 2, '255,255,255');
    if (sgmK4()) {
      Kairos.impactFrame(3, { ink: [9, 6, 20], paper: [255, 255, 255] });
      Kairos.shot('final', { dir });
      Kairos.bloom(0.85, 0.55);
      Kairos.wave(x, y, { amp: 42, r: 620, life: 0.55 });
      Kairos.debris('sgmShard', x, y, 12, { speed: 920, size: 9, spread: 280, color: 0x5ce1ff, life: 1.6 });
    }
    ScreenFX.doFlash(0.42, '235,248,255');
    Effects.spawn('sgmWhiteBurst', { p: [x, y], r: 340, life: 0.55 });
    Camera.shake(18, 0.48);
  },
});

Object.assign(FXP.moves, {
  sgmXCallFx(F) { Effects.spawn('sgmClockRing', { p: [F.x, -110], r0: 150, r1: 18, col: '255,244,196', life: 0.35 }); Camera.shake(4, 0.2); },
  sgmXOpenFx(F) { Effects.spawn('sgmWhiteBurst', { p: [F.x + F.face * 120, -110], r: 165, life: 0.35 }); Camera.shake(10, 0.3); },
});

Object.assign(FXP.events, {
  sgmXSetup(e) {
    Effects.spawn('sgmXScene', { life: 7, cx: e.cx, side: e.side, ax: e.ax });
    Effects.spawn('sgmXFront', { life: 7, cx: e.cx, side: e.side, ax: e.ax });
  },
});

Object.assign(Supreme.extra, {
  sgmXSky(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.9);
    Sound.sfx('sgmXSky', 1);
    if (sgmK4()) { Kairos.grade('void', 5, 0.72); Kairos.wave(A.x, -110, { amp: 28, r: 520, life: 0.45 }); }
    Camera.shake(10, 0.35);
  },
  sgmXOrbs(e, G, A) { Sound.sfx('sgmOrbCast', 0.9); void A; },
  sgmXLancesFreeze() {
    if (typeof Music !== 'undefined') Music.duck(0.05, 0.4);
    Sound.sfx('sgmXFreeze', 1);
  },
  sgmXUnfreeze(e, G, A, D) {
    Sound.sfx('sgmInvert', 1);
    if (D) Effects.spawn('sgmClockRing', { p: [D.x, D.y - 100], r0: 180, r1: 16, rev: true, col: '255,244,196', life: 0.3 });
  },
  sgmXWb(e, G, A, D) {
    Sound.sfx('sgmWhiteHole', 0.95);
    if (D) Effects.spawn('sgmWhiteBurst', { p: [D.x, D.y - 100], r: 140, life: 0.28 });
    if (sgmK4()) Kairos.shot('bump', { dir: A.face });
  },
  sgmXCompress(e, G, A, D) {
    Sound.sfx('sgmWbPrep', 1);
    if (D) Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 240, r1: 10, w: 6, color: '255,255,255', life: 0.42 });
  },
  sgmXSettle() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (sgmK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
});
