// Lentera: impactos, gestos e os avisos da luz (só apresentação). O vocabulário é o do teatro: lascas de couro recortado,
// a tela que ondula, a tinta da sombra que espirra e o fio de luz que risca o ar.
'use strict';

const ltrK4 = () => typeof Kairos !== 'undefined' && !!Kairos.gl;
const LTR_FLAME_RGB = '255,217,138', LTR_HIDE_RGB = '227,169,92', LTR_SAFFRON_RGB = '201,118,43';
Object.assign(MVFX_SFX, {
  ltrGesture: ['ltrAir', 0.35], ltrRod: ['ltrSticks', 0.35], ltrFinale: ['ltrAir', 0.55], ltrWick: ['ltrFlameUp', 0.6],
  ltrCloth: ['ltrClothUp', 0.5], ltrStepBack: ['ltrStep', 0.35],
});
Object.assign(ELEMENT_SFX, { ltrHeavy: 'ltrThud', ltrFinal: 'ltrFinal' });

// ---------- peças ----------
// lascas de couro: pedacinhos recortados (losango, meia-lua, folha) que giram e caem
FXD.ltrChips = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 6;
    ctx.globalAlpha = Math.min(1, (e.life - age) * 4);
    for (let i = 0; i < n; i++) {
      const a = ((e.dir || 0) + (rr() - 0.5) * 110) * DEG, v = (e.speed || 360) * (0.35 + rr() * 0.65), dr = 1 / (1 + age * 2), sz = (3 + rr() * 4) * (e.k || 1);
      const x = e.x + Math.cos(a) * v * age * dr, y = Math.min(-3, e.y + Math.sin(a) * v * age * dr + 620 * age * age), r = age * (7 + rr() * 9) + i, kind = i % 3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(r * 1.4)));
      ctx.beginPath();
      if (kind === 0) { ctx.moveTo(0, -sz * 1.4); ctx.lineTo(sz, 0); ctx.lineTo(0, sz * 1.4); ctx.lineTo(-sz, 0); ctx.closePath(); }
      else if (kind === 1) { ctx.arc(0, 0, sz * 1.2, 0, Math.PI); ctx.closePath(); }
      else { ctx.moveTo(-sz * 1.6, 0); ctx.quadraticCurveTo(0, -sz * 1.3, sz * 1.6, 0); ctx.quadraticCurveTo(0, sz * 1.3, -sz * 1.6, 0); }
      ctx.fillStyle = kind === 1 ? LTR_C.saffron : LTR_C.hide; ctx.fill(); ctx.strokeStyle = LTR_INK; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }
  },
};
// a tinta da sombra: línguas negras com borda de luz que sobem do chão (ou saem da parede)
FXD.ltrInk = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 7, H = (e.h || 90) * Ease.o(Math.min(1, k * 2.4)), a = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * 2 - 1, x = e.x + u * (e.w || 50), h = H * (0.45 + rr() * 0.75) * (1 - Math.abs(u) * 0.4), lean = u * 26 + (e.dir || 0) * 22 * k, w = (7 + rr() * 6) * (1 - k * 0.7);
      ctx.beginPath(); ctx.moveTo(x - w, e.y); ctx.quadraticCurveTo(x - w * 0.4 + lean * 0.3, e.y - h * 0.6, x + lean, e.y - h); ctx.quadraticCurveTo(x + w * 0.7 + lean * 0.3, e.y - h * 0.5, x + w, e.y); ctx.closePath();
      ctx.fillStyle = `rgba(${LTR_INK_RGB},${0.92 * a})`; ctx.fill(); ctx.strokeStyle = `rgba(${e.rgb || LTR_FLAME_RGB},${0.9 * a})`; ctx.lineWidth = 1.8; ctx.stroke();
    }
  },
};
// o risco do gesto: uma faixa curva que afina, couro por dentro e luz na borda
FXD.ltrArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face, a0 = e.a0 * DEG, a1 = e.a1 * DEG, sweep = Math.min(1, k * 2.2), out = [], inn = [];
    for (let i = 0; i <= 12; i++) { const v = i / 12, a = lerp(a0, a1, v * sweep), w = e.w * Math.sin(Math.PI * v) * (1 - k); out.push([e.x + Math.cos(a) * (e.r + w) * f, e.y + Math.sin(a) * (e.r + w)]); inn.push([e.x + Math.cos(a) * (e.r - w * 0.3) * f, e.y + Math.sin(a) * (e.r - w * 0.3)]); }
    ctx.globalAlpha = 1 - k * k;
    ltrDFill(ctx, out.concat(inn.reverse()), `rgba(${e.rgb || LTR_HIDE_RGB},0.8)`, null);
    ltrDLine(ctx, out, `rgba(255,240,205,0.95)`, 1.8);
  },
};
// a tela que ondula: anéis achatados de pano iluminado
FXD.ltrRipple = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = age / e.life;
    for (let i = 0; i < 2; i++) { const r = (e.r || 40) * (0.4 + Ease.o(k) * (1.1 + i * 0.5)); ctx.strokeStyle = `rgba(${e.rgb || LTR_FLAME_RGB},${(0.85 - i * 0.35) * (1 - k)})`; ctx.lineWidth = (5 - i * 2) * (1 - k * 0.7); ctx.beginPath(); ctx.ellipse(e.x, e.y, r * 0.5, r, 0, 0, TAU); ctx.stroke(); }
  },
};
// fagulhas da chama que sobem e o anel macio de quando ela acende
FXD.ltrKindle = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), rgb = e.rgb || LTR_FLAME_RGB;
    const R = 40 + 130 * Ease.o(k), g = ctx.createRadialGradient(x, y, R * 0.55, x, y, R);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.8, `rgba(${rgb},${0.5 * (1 - k)})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
    for (let i = 0; i < 12; i++) { const u = rr() * TAU, s = 24 + rr() * 60; ctx.fillStyle = `rgba(${rgb},${1 - k})`; circle(ctx, x + Math.cos(u) * s * k + Math.sin(age * 9 + i) * 4, y + Math.sin(u) * s * 0.5 * k - 90 * k * rr(), 2.4 * (1 - k) + 0.4); ctx.fill(); }
  },
};
// a fumaça de quando ela apaga
FXD.ltrSnuff = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed);
    for (let i = 0; i < 9; i++) { const x = e.x + Math.sin(age * 4 + i) * 9 + (rr() - 0.5) * 30 * k, y = e.y - k * (40 + rr() * 90), r = (4 + rr() * 9) * (0.6 + k); ctx.fillStyle = `rgba(${i % 2 ? '60,60,78' : '150,150,166'},${0.5 * (1 - k)})`; circle(ctx, x, y, r); ctx.fill(); }
  },
};
FXD.ltrTag = {
  layer: 'front', life: 0.95,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = '700 21px "Bebas Neue", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = LTR_INK; ctx.strokeText(e.text, e.x, e.y - k * 22); ctx.fillStyle = e.color; ctx.fillText(e.text, e.x, e.y - k * 22);
  },
};
function ltrTag(x, y, text, color) {
  if (Effects.list.some(e => e.type === 'ltrTag' && e.text === text && Effects.time - e.t0 < 0.5)) return;
  Effects.spawn('ltrTag', { x, y, text, color });
}
const ltrDust = (x, w, n) => { for (let i = 0; i < n; i++) Particles.burst(PT.SPARK, x + (i / n - 0.5) * w, -4, 1, { dir: -90, spread: 120, speed: 90, size: 2.6, life: 0.4, drag: 4, grav: 200, rgb: [214, 190, 150] }); };

// ---------- impactos ----------
function ltrHitCore(x, y, dir, dmg, k, big, rgb = LTR_FLAME_RGB) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.16) * k, color: rgb, spikeColor: '255,246,220', spikes: 7, dir: dir > 0 ? 0 : 180, spread: 130 });
  Particles.burst(PT.SPARK, x, y, 4 + Math.round(dmg / 14), { dir: dir > 0 ? -20 : -160, spread: 80, speed: 340 + dmg * 2, size: 2.2, life: 0.3, drag: 3, rgb: [255, 200, 110] });
  if (big < 2) return;
  if (ltrK4()) { Kairos.impactFrame(2, { ink: [13, 15, 26], paper: [255, 222, 160] }); Kairos.shot('slam', { dir }); }
  Camera.shake(11, 0.3);
}
const ltrChips = (x, y, dir, n, k = 1, speed = 360) => Effects.spawn('ltrChips', { x, y, dir: dir > 0 ? -35 : -145, n, k, speed });
Object.assign(FXP.hitTypes, {
  // os dedos: estalo seco
  ltrHand: (x, y, dir, big, dmg) => { ltrHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big); Effects.spawn('ltrRipple', { x, y, r: 24 }); },
  // o couro: lascas do recorte
  ltrHide: (x, y, dir, big, dmg) => { ltrHitCore(x, y, dir, dmg, 1 + big * 0.2, big, LTR_HIDE_RGB); ltrChips(x, y, dir, 6 + Math.round(dmg / 18)); },
  // a vareta: um risco fino
  ltrHorn: (x, y, dir, big, dmg) => { ltrHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big, '255,240,205'); Effects.spawn('ltrArc', { x: x - dir * 40, y, r: 46, w: 9, a0: -70, a1: 50, face: dir, rgb: '233,220,184' }); },
  ltrFoot: (x, y, dir, big, dmg) => { ltrHitCore(x, y, dir, dmg, 1 + big * 0.2, big, LTR_SAFFRON_RGB); if (y > -70) ltrDust(x, 50, 6); if (dmg >= 50) Camera.shake(3, 0.12); },
  // o pesado: a tela inteira ondula
  ltrHeavy: (x, y, dir, big, dmg) => {
    ltrHitCore(x, y, dir, dmg, 1.25 + big * 0.2, big); Effects.spawn('ltrRipple', { x, y, r: 60 + dmg * 0.4 }); ltrChips(x, y, dir, 7, 1.15, 440); Camera.shake(4 + big * 2, 0.18);
  },
  // a sombra: tinta que sobe do chão, com borda de luz
  ltrShade: (x, y, dir, big, dmg) => {
    Effects.spawn('ltrInk', { x, y: y > -150 ? 0 : y + 50, w: 46 + dmg * 0.4, h: 110 + dmg, n: 8, dir });
    Effects.spawn('impact', { p: [x, y], size: 34 + dmg * 0.4, color: LTR_FLAME_RGB, spikeColor: '20,18,34', spikes: 9, dir: dir > 0 ? 0 : 180, spread: 160 });
    Camera.shake(4 + dmg / 20, 0.16);
    if (ltrK4() && dmg > 34) Kairos.shot('bump', { dir });
  },
  ltrFlame: (x, y, dir, big, dmg) => { ltrHitCore(x, y, dir, dmg, 0.9, 0, '255,150,60'); Effects.spawn('ltrKindle', { p: [x, y], life: 0.4 }); },
  ltrFinal: (x, y, dir, big, dmg) => {
    ltrHitCore(x, y, dir, dmg, 2.2, 2);
    if (ltrK4()) { Kairos.impactFrame(3, { ink: [13, 15, 26], paper: [255, 222, 160] }); Kairos.shot('final', { dir }); Kairos.bloom(0.7, 0.5); }
    ScreenFX.doFlash(0.55, '255,226,160');
    Effects.spawn('ltrInk', { x, y: 0, w: 170, h: 330, n: 15, dir, life: 0.6 });
    for (const r of [90, 170]) Effects.spawn('ltrRipple', { x, y, r, life: 0.5 });
    ltrChips(x, y, dir, 26, 1.7, 760); Camera.shake(18, 0.45);
  },
});

// ---------- eventos da simulação ----------
const ltrViewOf = (G, slot) => G.views && G.views[slot];
const ltrFlick = (G, slot, k) => { const v = ltrViewOf(G, slot); if (v && v.extra && v.extra.flick) v.extra.flick(k); };
const ltrMine = (G, e) => { const F = G.M.fighters[e.slot]; return F && F.ltrSh ? F : null; };
Object.assign(FXP.events, {
  // a sombra foi lançada: o raio tensiona
  ltrCast(e) { Sound.sfx('ltrShadeGo', 0.45, { pitch: clamp(1.35 - e.m * 0.16, 0.65, 1.2) }); },
  ltrStrike(e, G) {
    const F = ltrMine(G, e);
    if (F && e.r === 'hit' && e.far) ltrTag(e.px, -190, 'SOMBRA LONGA', ltrPale(F) ? LTR_C.pale : LTR_C.flame);
    if (e.r !== 'hit') Effects.spawn('ltrInk', { x: e.px, y: 0, w: 34, h: 60, n: 5, dir: e.dir, life: 0.26 });
  },
  ltrMove(e, G) {
    const F = ltrMine(G, e);
    if (!F) return;
    Sound.sfx('ltrChain', 0.5, { pitch: e.how === 'up' ? 1.2 : e.how === 'down' ? 0.8 : 1 });
    ltrFlick(G, e.slot, 0.7);
  },
  ltrDouse(e, G) {
    const F = ltrMine(G, e);
    if (!F) return;
    Effects.spawn('ltrSnuff', { x: e.px, y: e.py }); Sound.sfx('ltrSnuff', 0.8);
    ltrTag(e.px, e.py - 40, 'CHAMA APAGADA', '#b9bccb');
  },
  ltrLit(e, G) {
    const F = ltrMine(G, e);
    if (!F) return;
    Effects.spawn('ltrKindle', { follow: () => [F.ltrLx, -F.ltrLy], rgb: ltrPale(F) ? '191,224,255' : LTR_FLAME_RGB }); Sound.sfx('ltrFlameUp', 0.7);
  },
  ltrTapada(e) { Effects.spawn('ltrRipple', { x: e.px, y: e.py, r: 60, rgb: '150,150,175' }); ltrTag(e.px, e.py - 90, 'TAPOU A LUZ', '#d8dcef'); Sound.sfx('ltrMute', 0.6); },
  ltrLeafOpen(e, G) { ltrFlick(G, e.slot, 0.5); Sound.sfx('ltrClothUp', 0.6); },
  ltrErase(e) { Effects.spawn('ltrInk', { x: e.px, y: e.py + 26, w: 22, h: 60, n: 5, dir: 0, life: 0.32 }); Effects.spawn('ltrRipple', { x: e.px, y: e.py, r: 34 }); Sound.sfx('ltrMute', 0.7, { pitch: 1.3 }); },
});

// ---------- gestos ----------
const ltrJ = (view, j) => (view && view.S && view.S[j] ? view.S[j] : [0, -100]);
// por onde o golpe risca: o ponto (mão, pé ou boneco), a altura e o peso saem do próprio golpe
function ltrGestureOf(F, view) {
  const mv = F.mv ? moveOf(F) : null, h = mv && mv.hits[0], seg = h ? JSON.stringify(h.seg || '') : '', S = view && view.S;
  const p = !S ? [F.x, F.y - 100] : seg.includes('tip') ? ltrVTip(S).tip : seg.includes('toeF') ? S.fF : seg.includes('toeB') ? S.fB : S.hF;
  return { p, foot: seg.includes('toe'), rod: seg.includes('tip'), heavy: !!h && h.dmg >= 50, tilt: !h ? 0 : h.h === 'high' ? -40 : h.h === 'low' ? 45 : 0 };
}
function ltrStroke(F, view, k) {
  const g = ltrGestureOf(F, view), r = (g.heavy ? 62 : 44) * k;
  if (view && view.extra) view.extra.flick(g.rod ? 1.2 : g.heavy ? 0.8 : 0.45);
  Effects.spawn('ltrArc', { x: g.p[0] - F.face * r * 0.8, y: g.p[1], r, w: (g.heavy ? 17 : 11) * k, a0: -72 + g.tilt, a1: 46 + g.tilt, face: F.face, life: 0.2, rgb: g.foot ? LTR_SAFFRON_RGB : g.rod ? LTR_HIDE_RGB : LTR_FLAME_RGB });
  if (g.foot && F.y > -8) ltrDust(F.x + F.face * 34, 40, 4);
}
Object.assign(FXP.moves, {
  ltrGesture(F, view) { ltrStroke(F, view, 1); },
  ltrFinale(F, view) { ltrStroke(F, view, 1.35); const p = ltrGestureOf(F, view).p; Effects.spawn('ltrRipple', { x: p[0], y: p[1], r: 40, life: 0.28 }); if (ltrK4()) Kairos.shot('bump', { dir: F.face }); },
  ltrRod(F, view) { if (view && view.extra) view.extra.flick(-0.5); },
  ltrWick(F, view) { const p = ltrJ(view, 'hF'); Effects.spawn('ltrKindle', { p: p.slice(), life: 0.45 }); },
  ltrCloth(F) { Effects.spawn('ltrArc', { x: F.x, y: F.y - 80, r: 70, w: 18, a0: -160, a1: -10, face: F.face, life: 0.26, rgb: LTR_SAFFRON_RGB }); },
  ltrStepBack(F) { ltrDust(F.x + F.face * 14, 34, 5); },
  'land.lentera'(F, view, e) { const v = (e && e.v) || 0; if (v < 450) return; ltrDust(F.x, 60, 6); if (view && view.extra) view.extra.land(v); Sound.sfx('ltrStep', clamp(v / 2400, 0.25, 0.6)); },
  'jump.lentera'(F, view) { ltrDust(F.x, 36, 4); if (view && view.extra) view.extra.flick(0.5); },
  'dash.lentera'(F) { ltrDust(F.x - F.face * 20, 44, 5); Sound.sfx('ltrClothUp', 0.35); },
});
