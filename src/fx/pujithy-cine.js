// Pujithy, o Eremita: o supremo SEXTA LUZ. O gancho toca o rival e o caminho apaga: a tinta escorre do alto e cobre o
// palco; a estrela da lanterna se desfaz em seis pontos que voam e assentam numa ENCOSTA DE TINTA, cada ponto um degrau.
// Ele sobe tocando cada degrau com o cajado (cada toque acende o degrau e soa mais alto). No sexto, a luz grande nasce
// atrás dos dois e eles ficam de perfil, recortados contra ela; a varrida fecha o círculo de pincel em volta do rival e
// a luz volta voando ao lugar de origem (ao ponto no chão, se a lanterna estava pousada: a peça real nunca saiu de lá e
// o que a cena mostra é a projeção; ao gancho, se estava na mão). Só apresentação: o roteiro de posições e danos está em
// moves/pujithy-special.js (CINE.pjtSextaLuz).
'use strict';

const pjtXOn = M => !!(M && M.cine && M.cine.id === 'pjtSextaLuz');
const pjtXF = env => env.M.cine.f + (env.alpha || 0);
const PJT_X_INK_RGB = '10,16,20';

// onde fica o degrau k (o mesmo cálculo do roteiro da simulação)
const pjtXStepPos = (e, k) => [e.ax + e.side * PJT_X_RUN * (k + 1), -PJT_X_RISE * (k + 1)];
// quanto a cena está escura (escurece em 2–20, clareia depois que a luz volta)
function pjtXDark(f) { return f < 2 ? 0 : f < 20 ? Ease.o((f - 2) / 18) : f < PJT_X_HOME ? 1 : Math.max(0, 1 - (f - PJT_X_HOME) / (PJT_X_LEN - PJT_X_HOME)); }
// os seis pontos: saem da estrela (14) e assentam nos degraus (até STEP0 - 4)
function pjtXPointAt(e, k, f) {
  const to = pjtXStepPos(e, k), from = [e.ax + e.side * 20, -150];
  const u = clamp((f - 14) / (PJT_X_STEP0 - 18 + k * 2), 0, 1), a = -Math.PI / 2 + k * Math.PI / 3;
  const mid = [from[0] + Math.cos(a) * 70, from[1] + Math.sin(a) * 70];
  if (u < 0.35) { const w = Ease.o(u / 0.35); return [lerp(from[0], mid[0], w), lerp(from[1], mid[1], w)]; }
  const w = Ease.io((u - 0.35) / 0.65);
  return [lerp(mid[0], to[0], w), lerp(mid[1], to[1] - 8, w)];
}

// atrás: a tinta, a encosta, os degraus e a luz grande do perfil
FXD.pjtXScene = {
  layer: 'back', life: 5,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!pjtXOn(M) || !Number.isFinite(e.ax)) { e.life = age; return; }
    const f = pjtXF(env), dark = pjtXDark(f), s = e.side || 1;
    // a tinta que cobre o palco (escorre de cima)
    const drop = Ease.o(clamp((f - 2) / 16, 0, 1));
    ctx.fillStyle = `rgba(${PJT_X_INK_RGB},${0.82 * dark})`;
    ctx.fillRect(e.ax - 1600, -1400, 3200, 1400 * drop + 40);
    // a luz grande do perfil: nasce no sexto degrau, atrás dos dois
    const top = pjtXStepPos(e, PJT_X_STEPS - 1), pf = clamp((f - (PJT_X_PROFILE - 10)) / 12, 0, 1) * (f < PJT_X_HOME ? 1 : dark);
    if (pf > 0.01) {
      const c = [top[0] + s * 70, top[1] - 150], R = 150 + 60 * pf;
      const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R * 1.6);
      g.addColorStop(0, `rgba(255,246,214,${0.95 * pf})`); g.addColorStop(0.55, `rgba(255,214,140,${0.75 * pf})`); g.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = g; circle(ctx, c[0], c[1], R * 1.6); ctx.fill();
      ctx.strokeStyle = `rgba(15,22,26,${0.6 * pf})`; ctx.lineWidth = 3; circle(ctx, c[0], c[1], R); ctx.stroke();
    }
    // a encosta de tinta: sobe em degraus para a frente
    const show = clamp((f - 10) / 14, 0, 1) * (f < PJT_X_HOME ? 1 : dark);
    if (show > 0.01) {
      const pts = [[e.ax - s * 120, 0], [e.ax - s * 40, 0]];
      for (let k = 0; k < PJT_X_STEPS; k++) { const p = pjtXStepPos(e, k); pts.push([p[0] - s * 14, p[1] + PJT_X_RISE], [p[0] - s * 14, p[1]]); }
      pts.push([top[0] + s * 150, top[1]], [top[0] + s * 260, top[1] + 30], [top[0] + s * 340, 0]);
      ctx.globalAlpha = show;
      pjtDFill(ctx, pts, '#16262c', PJT_FX_INK, 3);
      // os veios de pincel na encosta
      ctx.strokeStyle = 'rgba(57,133,121,0.35)'; ctx.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const p = pjtXStepPos(e, k); poly(ctx, [[p[0] - s * 30, p[1] + 14], [p[0] + s * 60, p[1] + 26 + k * 4]]); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // os seis degraus de luz (acendem quando o cajado toca)
    for (let k = 0; k < PJT_X_STEPS; k++) {
      const at = PJT_X_STEP_AT[k], p = pjtXStepPos(e, k);
      if (f < PJT_X_STEP0 - 4) continue;
      const lit = f >= at ? Math.max(0.45, 1 - (f - at) / 30) : 0.25, fade = f < PJT_X_HOME ? 1 : dark;
      ctx.globalAlpha = fade;
      pjtDFill(ctx, [[p[0] - s * 14, p[1]], [p[0] + s * 30, p[1]], [p[0] + s * 30, p[1] + 5], [p[0] - s * 14, p[1] + 5]], `rgba(255,${200 + Math.round(40 * lit)},140,${0.5 + 0.5 * lit})`, PJT_FX_INK, 1.4);
      pjtDGlow(ctx, [p[0] + s * 8, p[1]], 30 + 26 * lit, 0.35 * lit * fade);
    }
    ctx.globalAlpha = 1;
  },
};
// na frente: os seis pontos voando, o círculo de pincel da varrida e a luz que volta ao lugar
FXD.pjtXFront = {
  layer: 'front', life: 5,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!pjtXOn(M) || !Number.isFinite(e.ax)) { e.life = age; return; }
    const f = pjtXF(env), s = e.side || 1, D = M.fighters[1 - M.cine.a];
    // os seis pontos até assentarem (depois o degrau aceso fica com a luz)
    if (f >= 14 && f < PJT_X_STEP0 + 2) for (let k = 0; k < PJT_X_STEPS; k++) {
      const p = pjtXPointAt(e, k, f);
      pjtDGlow(ctx, p, 22, 0.7);
      pjtDStar(ctx, p[0], p[1], 2.2, 6.5, -Math.PI / 2 + f * 0.1); ctx.fillStyle = '#fff1c4'; ctx.fill();
    }
    // o círculo de pincel que a varrida fecha em volta do rival
    if (f >= PJT_X_FINAL - 8 && f < PJT_X_HOME + 10 && D) {
      const u = Ease.o(clamp((f - (PJT_X_FINAL - 8)) / 10, 0, 1)), fade = f < PJT_X_FINAL + 8 ? 1 : Math.max(0, 1 - (f - PJT_X_FINAL - 8) / 24);
      const c = [D.x, D.y - 110], R = 120, a0 = -Math.PI / 2;
      ctx.globalAlpha = fade; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(15,22,26,0.9)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(c[0], c[1], R, a0, a0 + TAU * u * s, s < 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(23,72,82,1)'; ctx.lineWidth = 10; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,140,0.95)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(c[0], c[1], R + 7, a0, a0 + TAU * u * s, s < 0); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // a luz volta ao lugar de origem: a estrela voa do alto da encosta até o centro de antes
    if (f >= PJT_X_HOME - 4) {
      const top = pjtXStepPos(e, PJT_X_STEPS - 1), u = Ease.io(clamp((f - (PJT_X_HOME - 4)) / 26, 0, 1));
      const to = e.fixed ? [e.cx, -30] : [e.ax, -200], p = [lerp(top[0], to[0], u), lerp(top[1] - 60, to[1], u) - Math.sin(Math.PI * u) * 80];
      const a = u < 1 ? 1 : Math.max(0, 1 - (f - PJT_X_HOME - 22) / 10);
      if (a > 0.01) { pjtDGlow(ctx, p, 34, 0.7 * a); ctx.globalAlpha = a; pjtDStar(ctx, p[0], p[1], 3, 10, -Math.PI / 2 + f * 0.08); ctx.fillStyle = '#fff1c4'; ctx.fill(); ctx.strokeStyle = PJT_FX_INK; ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1; }
    }
    // a lanterna pousada vira projeção na encosta (a peça real fica no chão, onde estava)
    if (e.fixed && f >= 20 && f < PJT_X_HOME) {
      const top = pjtXStepPos(e, PJT_X_STEPS - 1), a = 0.45 * clamp((f - 20) / 12, 0, 1);
      ctx.globalAlpha = a; pjtDLantern(ctx, top[0] + s * 60, top[1] - 26, 0, 1.01, { light: 1, star: f >= PJT_X_PROFILE ? 1 : 0.3, slot: M.cine.a, t: f }); ctx.globalAlpha = 1;
    }
  },
};

// os acertos da cena
function pjtXHitFx(x, y, dir, dmg, big) {
  pjtHitCore(x, y, dir, dmg, 1.4 + big * 0.3, Math.max(1, big));
  Effects.spawn('pjtStarFlash', { p: [x, y], r: 60 + big * 40, life: 0.3 + big * 0.1 });
}
Object.assign(FXP.hitTypes, {
  // o toque que confirma: o gancho estala e a estrela fecha
  pjtXOpen: (x, y, dir, big, dmg) => { pjtXHitFx(x, y, dir, dmg, 1); Camera.shake(8, 0.25); },
  // um degrau: a luz sobe do pé até o rival
  pjtLightStep: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1.1, big); Effects.spawn('pjtStarFlash', { p: [x, y], r: 34 + big * 30, life: 0.24 }); Camera.shake(3 + big * 6, 0.16); },
  // a varrida que fecha o círculo
  pjtXFinal: (x, y, dir, big, dmg) => {
    pjtXHitFx(x, y, dir, dmg, 2);
    pjtLeavesAt(x, 16, dir, y + 60);
    if (typeof ScreenFX !== 'undefined') ScreenFX.doFlash(0.35, '255,236,190');
    if (pjtK4()) { Kairos.impactFrame(3, { ink: [15, 22, 26], paper: [245, 235, 208] }); Kairos.bloom(0.7, 0.5); }
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 460, w: 12, color: '255,214,140', life: 0.5 });
    Camera.shake(18, 0.45);
  },
});
Object.assign(FXP.moves, {
  // ergue o cajado: a estrela da lanterna tremula
  pjtSupremeCallFx(F, view) { const p = pjtTipOf(view); Effects.spawn('pjtStarFlash', { p, r: 40, life: 0.4 }); Sound.sfx('pjtChain', 0.7); Camera.shake(3, 0.2); },
  pjtSupremeTouchFx(F, view) { const p = pjtTipOf(view); Effects.spawn('pjtLine', { p, face: F.face, len: 220, w: 9, life: 0.2 }); },
});
Object.assign(FXP.events, {
  // a cena nasce aqui
  pjtXSetup(e) {
    const o = { life: 5, ax: e.ax, side: e.side || 1, cx: e.cx, fixed: !!e.fixed };
    Effects.spawn('pjtXScene', Object.assign({}, o));
    Effects.spawn('pjtXFront', Object.assign({}, o));
  },
});
const PJT_X_EXTRA = {
  // o caminho apaga: a tinta escorre e a música baixa
  pjtXInk(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('pjtInk', 1);
    if (pjtK4()) Kairos.grade({ sat: 0.6, tint: [0.9, 0.98, 1.04], contrast: 1.12 }, 5, 0.6);
    void A;
  },
  // a estrela se desfaz em seis pontos
  pjtXStars(e, G, A) { Sound.sfx('pjtStars', 1); const v = G.views[A.slot]; if (v && v.S) Effects.spawn('pjtStarFlash', { p: pjtTipOf(v), r: 70, life: 0.4 }); },
  // um degrau tocado: cada um soa mais alto
  pjtXStep(e, G, A) {
    const k = (e.o && e.o.k) || 0;
    Sound.sfx('pjtXBell', 0.5 + k * 0.08, { pitch: 1 + k * 0.122 });
    const v = G.views[A.slot];
    if (v && v.S) { const p = pjtTipOf(v); Effects.spawn('pjtStarFlash', { p, r: 26 + k * 6, life: 0.2 }); }
    Camera.shake(2 + k, 0.12);
  },
  // o sexto: os dois de perfil contra a luz
  pjtXProfile() {
    Sound.sfx('pjtXHome', 0.5, { pitch: 1.2 });
    if (typeof ScreenFX !== 'undefined') ScreenFX.doFlash(0.25, '255,236,190');
    if (pjtK4()) Kairos.shot('final', { dir: 1 });
  },
  pjtXCircle(e, G, A) { Sound.sfx('pjtSwish', 0.9, { pitch: 0.8 }); void A; },
  // a luz volta ao lugar: a música volta
  pjtXHome(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (pjtK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('pjtXHome', 0.9);
    void A;
  },
};
if (typeof Supreme !== 'undefined') Object.assign(Supreme.extra, PJT_X_EXTRA);
