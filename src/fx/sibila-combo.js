// Sibila, o Oráculo dos Hábitos: os efeitos dos dez combos e das direções dos leves e chutes. Cada fim escreve a sua
// frase no ar: a linha pautada, o castelo que desaba, a espiral que sobe, a página que troca os dois de lado, o círculo do
// caso encerrado, as reticências e a exclamação, o xis da errata, o fecho de latão e o parêntese que se fecha. As peças
// (corte, régua, carimbo, folha, risco, sinal) estão em fx/sibila.js.
'use strict';

Object.assign(MVFX_SFX, {
  sblUnderFx: ['sblPencil', 0.3], sblCornerFx: ['sblPencil', 0.3], sblCornerBFx: ['sblPencil', 0.34], sblPullFx: ['sblTurn', 0.4], sblThreeFx: ['sblSwish', 0.6],
  sblLinesFx: ['sblPencil', 0.5], sblCastleAFx: ['sblShuffle', 0.4], sblCastleBFx: ['sblShuffle', 0.45], sblCastleCFx: ['sblSwish', 0.5], sblSpiralFx: ['sblShuffle', 0.5], sblTopFx: ['sblSwish', 0.6],
  sblWrapFx: ['sblCloth', 0.6], sblUnwrapFx: ['sblTurn', 0.7], sblCaseFx: ['sblPencil', 0.5], sblCloseFx: ['sblSwish', 0.6], sblDotsFx: ['sblTick', 0.8], sblExclaimFx: ['sblSwish', 0.6],
  sblErrAFx: ['sblPencil', 0.5], sblErrBFx: ['sblPencil', 0.6], sblAxeFx: ['sblSwish', 0.6], sblClaspFx: ['sblGear', 0.8], sblParenFx: ['sblSwish', 0.4], sblOutFx: ['sblSwish', 0.6], sblCrossFx: ['sblCloth', 0.5],
});

// linhas pautadas que se escrevem na altura do peito, uma embaixo da outra
FXD.sblRuled = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 5, L = e.len || 190, f = e.face || 1;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    for (let i = 0; i < n; i++) {
      const u = clamp(k * 3.2 - i * 0.28, 0, 1), y = e.y + i * 17, w = L * SBL_D_SCRIBE[(i * 3) % 8];
      if (u <= 0) continue;
      sblDLine(ctx, [[e.x, y], [e.x + f * w * u, y]], `rgba(${SBL_FX_PAPER},0.95)`, 7); sblDLine(ctx, [[e.x, y], [e.x + f * w * u, y]], i === n - 1 ? SBL_C.magenta : SBL_INK, 3);
    }
  },
};
// o castelo de cartas: três andares que se armam e depois desabam para a frente
FXD.sblHouse = {
  layer: 'front', life: 0.62,
  draw(ctx, e, age) {
    const up = Math.min(1, age / 0.2), fall = clamp((age - 0.36) / 0.26, 0, 1), f = e.face || 1, h = 34;
    ctx.globalAlpha = 1 - fall * fall; ctx.translate(e.x, e.y);
    const card = (x, y, r, i) => sblCard(ctx, x + f * fall * (30 + i * 14), y + fall * (y < -40 ? -y * 0.8 : 0), r + f * fall * (1 + i * 0.4), 1.35, i % 8, 0, 1, { edge: 2.6 });
    let i = 0;
    for (let r = 0; r < 3; r++) {
      const m = 3 - r, on = clamp(up * 3 - r, 0, 1);
      if (on <= 0) break;
      for (let c = 0; c < m; c++) { const x = (c - (m - 1) / 2) * 30, y = -h * r - h / 2 + (1 - on) * -40; card(x - 7, y, 0.38, i++); card(x + 7, y, -0.38, i++); }
    }
  },
};
// a espiral de cartas que sobe em volta do rival
FXD.sblHelix = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    for (let i = 0; i < 8; i++) {
      const u = clamp(k * 1.7 - i * 0.07, 0, 1), a = u * 7 + i * TAU / 8, z = Math.sin(a);
      if (u <= 0) continue;
      sblCard(ctx, x + Math.cos(a) * (62 - u * 14), y - u * 230 + z * 12, Math.cos(a) * 0.4, 1.3 + z * 0.25, i, z < 0 ? Math.PI : 0, 1, { shade: z < 0, edge: 2.8 });
    }
  },
};
// o círculo de lápis que fecha em volta do rival (o caso encerrado)
FXD.sblCircled = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = Ease.io(Math.min(1, k * 1.9)), pts = [], f = e.face || 1;
    for (let i = 0; i <= 34 * u; i++) { const a = -Math.PI / 2 + f * i / 34 * TAU * 1.12, w = 1 + i * 0.004; pts.push([x + Math.cos(a) * 66 * w, y + Math.sin(a) * 104 * w]); }
    if (pts.length < 2) return;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    sblDLine(ctx, pts, `rgba(${SBL_FX_PAPER},0.95)`, 10); sblDLine(ctx, pts, SBL_C.magenta, 5);
  },
};
// o fecho de latão: duas metades que correm uma para a outra e travam
FXD.sblBrass = {
  layer: 'front', life: 0.46,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = Ease.i(Math.min(1, k * 3)), d = (1 - u) * 70;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.translate(x, y);
    for (const q of [-1, 1]) {
      ctx.save(); ctx.translate(0, q * d); ctx.scale(1, q);
      ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI); ctx.lineTo(-30, 0); ctx.arc(0, 0, 30, Math.PI, 0, true); ctx.closePath();
      ctx.fillStyle = q < 0 ? SBL_C.copperHi : SBL_C.copper; ctx.fill(); ctx.strokeStyle = SBL_INK; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    }
    sblDFill(ctx, [[-60, -9 - d], [-34, -9 - d], [-34, 9 - d], [-60, 9 - d]], SBL_C.copperDeep, SBL_INK, 3);
  },
};
// a passagem para o outro lado: páginas que ficam no caminho, uma por palmo
FXD.sblPassage = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const n = 5, dir = Math.sign(e.x1 - e.x0) || 1;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, a = age - u * 0.16;
      if (a <= 0) continue;
      const k = clamp(a / 0.34, 0, 1), x = lerp(e.x0, e.x1, u), y = -84 - (e.peak || 0) * 4 * u * (1 - u);
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(x, y); ctx.rotate((e.peak ? 0.5 : 0.08) * dir * (u - 0.5) + k * 0.2 * dir);
      sblDFill(ctx, [[-26 * (1 - k * 0.7), -66], [26 * (1 - k * 0.7), -60], [26 * (1 - k * 0.7), 64], [-26 * (1 - k * 0.7), 70]], i % 2 ? SBL_C.paper : '#f7f0de', SBL_INK, 2.2);
      ctx.strokeStyle = 'rgba(52,44,36,0.6)'; ctx.lineWidth = 1.5; for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.moveTo(-16 * (1 - k), -44 + q * 16); ctx.lineTo(16 * (1 - k) * SBL_D_SCRIBE[(q + i) % 8], -44 + q * 16); ctx.stroke(); }
      ctx.restore();
    }
  },
};

// o ponto do rival de um golpe em andamento (o combo o segura à frente dela)
const sblFrontOf = (F, d, h) => [F.x + F.face * d, F.y - h];
Object.assign(FXP.moves, {
  // ---------- direções dos leves ----------
  sblUnderFx(F, view) { const p = sblShoulder(view); sblCutAt(p[0], p[1] + 10, F.face, 86, 50, -70, 14, 0.2); },
  sblCornerFx(F) { Effects.spawn('sblScratch', { p: sblFrontOf(F, 70, 74), face: F.face, w: 44, h: 20, n: 2, lw: 4, life: 0.2 }); sblCutAt(F.x, F.y - 40, F.face, 76, 20, 60, 10, 0.17, { sq: 0.7 }); },
  sblCornerBFx(F) { Effects.spawn('sblScratch', { p: sblFrontOf(F, 66, 46), face: F.face, w: 66, h: 34, n: 4, lw: 5, life: 0.24 }); },
  sblPullFx(F) { Effects.spawn('sblLeaf', { p: sblFrontOf(F, 30, 118), face: F.face, w: 78, h: 56, a0: 10, a1: 140, life: 0.26 }); },
  // ---------- os fins dos leves ----------
  // três acertos: as três cartas usadas ficam alinhadas e o carimbo as fecha
  sblThreeFx(F, view) { [0, 1, 2].forEach(i => Effects.spawn('sblCardFly', { a: sblFrontOf(F, 24, 70 + i * 42), b: sblFrontOf(F, 128 + i * 14, 78 + i * 38), sym: 0, arc: 0, k0: 1.2, k1: 1.7, life: 0.3, fade: 1, ease: 'o' })); sblCutAt(...sblShoulder(view), F.face, 104, -100, 10, 26, 0.26); },
  // linha corrida: as linhas se escrevem no peito e a régua passa por cima de todas
  sblLinesFx(F) { const p = sblFrontOf(F, 96, 146); Effects.spawn('sblRuled', { x: p[0], y: p[1], face: F.face, n: 6, len: 150, life: 0.5 }); },
  sblCastleAFx(F) { const p = sblFrontOf(F, 74, 0); Effects.spawn('sblHouse', { x: p[0], y: -2, face: F.face, life: 0.62 }); },
  sblCastleBFx(F, view) { if (view.extra) view.extra.flip(0.4); sblScraps(F.x + F.face * 70, F.y - 90, 4, -90, 260); },
  sblCastleCFx(F) { sblCutAt(F.x, F.y - 16, F.face, 130, 60, -14, 18, 0.24, { sq: 0.32 }); sblDustAt(F.x + F.face * 90, 7, F.face); },
  sblSpiralFx(F) { const p = sblFrontOf(F, 84, 20); Effects.spawn('sblHelix', { p, life: 0.56 }); },
  sblTopFx(F) { const p = sblFrontOf(F, 60, 250); sblCutAt(p[0] - F.face * 40, p[1] + 90, F.face, 120, 30, -110, 24, 0.28); sblScraps(p[0], p[1], 8, -90, 520, 8, 90); },
  // página trocada: o casaco embrulha, some atrás da folha e abre do outro lado
  sblWrapFx(F, view) { Effects.spawn('sblLeaf', { follow: () => [view.S.hip[0], view.S.hip[1] - 30], face: F.face, w: 110, h: 164, a0: 170, a1: 4, life: 0.42 }); if (view.extra) view.extra.back.kick(F.face * 420, -200); },
  sblUnwrapFx(F, view) { for (const s of [-1, 1]) Effects.spawn('sblLeaf', { p: [F.x, F.y - 96], face: F.face * s, w: 100, h: 160, a0: 90, a1: 6, life: 0.32, layer: 'back' }); if (view.extra) view.extra.flip(0.6); },
  // ---------- os fins dos chutes ----------
  sblCaseFx(F) { Effects.spawn('sblCircled', { p: sblFrontOf(F, 86, 104), face: F.face, life: 0.6 }); },
  sblCloseFx(F, view) { sblCutAt(view.S.hip[0], view.S.hip[1], F.face, 104, -160, 30, 26, 0.26, { color: SBL_FX_COPPER }); Effects.spawn('sblSealMark', { p: sblFrontOf(F, 96, 110), r: 66, life: 0.5, layer: 'back' }); },
  // reticências: três pontos, um por passo do pé
  sblDotsFx(F) { for (let i = 0; i < 3; i++) Effects.spawn('sblSign', { p: sblFrontOf(F, 34 + i * 30, 64), ch: '●', size: 26 + i * 4, life: 0.3, t0: Effects.time + i * 0.05 }); },
  sblExclaimFx(F) { Effects.spawn('sblSign', { p: sblFrontOf(F, 112, 116), ch: '!', size: 190, rot: 0.22 * F.face, dx: F.face * 30, life: 0.46 }); sblDustAt(F.x, 6, -F.face); },
  sblErrAFx(F) { const p = sblFrontOf(F, 88, 110); Effects.spawn('sblRuleBar', { p: [p[0] - F.face * 66, p[1] - 66], face: F.face, len: 180, h: 12, ang: 45, life: 0.62 }); },
  sblErrBFx(F) { const p = sblFrontOf(F, 88, 110); Effects.spawn('sblRuleBar', { p: [p[0] - F.face * 66, p[1] + 66], face: F.face, len: 180, h: 12, ang: -45, life: 0.5 }); },
  sblAxeFx(F, view) { sblCutAt(view.S.hip[0], view.S.hip[1], F.face, 112, -110, 60, 28, 0.28, { color: SBL_FX_COPPER }); },
  sblClaspFx(F) { Effects.spawn('sblBrass', { p: sblFrontOf(F, 70, 130), life: 0.5 }); },
  sblParenFx(F) { Effects.spawn('sblSign', { p: sblFrontOf(F, 104, 74), ch: ')', size: 130, face: F.face, life: 0.34 }); },
  sblOutFx(F) { Effects.spawn('sblSign', { p: sblFrontOf(F, 60, 110), ch: '(', size: 180, face: F.face, dx: -F.face * 18, life: 0.4 }); Effects.spawn('sblSign', { p: sblFrontOf(F, 132, 110), ch: ')', size: 180, face: F.face, dx: F.face * 46, life: 0.4 }); },
  // a passagem para o outro lado
  sblCrossFx(F) { if (Number.isFinite(F.sblVx) && Number.isFinite(F.sblVt)) Effects.spawn('sblPassage', { x0: F.sblVx, x1: F.sblVt, peak: F.mv === 'KCB' ? 175 : 0 }); },
});
