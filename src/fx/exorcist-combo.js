// Monge Exorcista — as peças dos dez combos fluidos (só desenho: os papéis de cena não são papéis no palco).
// Lacre (o papel na testa e a ponteira que lacra), Romaria (os papéis que caem em fila e a varrida), Varal (a fieira
// esticada rente ao chão), Escada de Papel (os degraus colados no ar que queimam), Reverência (o cesto na cara),
// Sandálias (as duas voando e voltando), Painel de Papel (quatro papéis lado a lado e o rasgo), Cilindro de Oração (a roda
// de tiras), Cesto (o tengai na cabeça do rival, chutado e voltando) e Seis Voltas (as argolas rolando entre as pernas).
'use strict';

Object.assign(MVFX_SFX, {
  xrcColaTesta: ['xrcSlap', 0.8], xrcLacreFx: ['xrcTap', 0.9], xrcRomariaPapel: ['xrcFolha', 0.4], xrcRomariaVarre: ['xrcRingBig', 0.6], xrcVaralFx: ['xrcEstica', 0.6], xrcVaralSobeFx: ['xrcEstica', 0.9],
  xrcDegrauFx: ['xrcFolha', 0.6], xrcMangaFx: ['xrcPano', 0.6], xrcDeslizaFx: ['xrcPano', 0.6], xrcCestadaFx: ['xrcCesto', 0.8], xrcSandaliaFx: ['xrcSandalia', 0.6], xrcCalcaFx: ['xrcSola', 0.5],
  xrcPainelFx: ['xrcFolha', 0.8], xrcPainelRasga: ['xrcRasga', 1], xrcRodaFx: ['xrcGiro', 0.6], xrcRodaFim: ['xrcRingBig', 0.6], xrcCestoTiraFx: ['xrcPano', 0.5], xrcCestoEnfiaFx: ['xrcCesto', 0.8],
  xrcCestoChutaFx: ['xrcCesto', 1], xrcArosSaem: ['xrcAro', 0.8], xrcArosVoltam: ['xrcAro', 0.8],
});
Object.assign(ELEMENT_SFX, { xrcLacreHit: 'xrcLacre', xrcCestada: 'xrcCesto', xrcCestoHit: 'xrcCesto', xrcPainelHit: 'xrcRasga', xrcSeisHit: 'xrcRingBig' });

// o rival (e a vista dele) pela partida da tela, como nos outros combos (G é o estado global da luta)
const xrcFoe = F => (typeof G !== 'undefined' && G && G.M && G.M.fighters ? G.M.fighters[1 - F.slot] : null);
const xrcFoeView = F => (typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null);

// ---------- impactos dos fechos ----------
Object.assign(FXP.hitTypes, {
  // Lacre: a ponteira em cima do papel da testa — o 封 carimbado e o papel amassado
  xrcLacreHit: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 1.3, 2); Effects.spawn('xrcGlyphFx', { p: [x, y], r: 46, w: 7, life: 0.6 }); xrcScraps(x, y, 6, { speed: 300 }); },
  xrcRomariaHit: (x, y, dir, big, dmg) => { FXP.hitTypes.xrcTinir(x, y, dir, 1, dmg); xrcScraps(x, y + 30, 10, { dir: -90, spread: 70, speed: 520 }); },
  xrcVaralHit: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 1.1, big); xrcScraps(x, -10, 6, { dir: -90, spread: 100, speed: 280 }); },
  xrcEscadaHit: (x, y, dir, big, dmg) => { FXP.hitTypes.xrcTinir(x, y, dir, 2, dmg); Decals.crack(x, 60, 6, 2); },
  xrcCestada: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 1, big); Particles.burst(PT.DEBRIS, x, y, 8, { spread: 360, speed: 300, size: 2.4, life: 0.5, drag: 1, grav: 900, rgb: [220, 189, 124] }); },
  xrcSandaliaHit: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 0.8, big); Particles.burst(PT.DEBRIS, x, y, 5, { spread: 300, speed: 260, size: 2.6, life: 0.5, drag: 1, grav: 1000, rgb: [180, 142, 79] }); },
  xrcSolaHit: (x, y, dir, big, dmg) => { FXP.hitTypes.xrcSola(x, y, dir, 2, dmg); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 110, w: 5, color: '220,189,124', life: 0.25 }); },
  xrcPainelHit: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 1.3, 2); xrcScraps(x, y, 16, { dir: dir > 0 ? -20 : -160, spread: 120, speed: 600, size: 12 }); },
  xrcRodaHit: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 0.8, big); xrcScraps(x, y + 20, 2, { speed: 160 }); },
  xrcRodaFim: (x, y, dir, big, dmg) => { FXP.hitTypes.xrcTinir(x, y, dir, 1, dmg); xrcScraps(x, -10, 10, { dir: -90, spread: 160, speed: 360 }); },
  xrcCestoHit: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 1.3, 2); Particles.burst(PT.DEBRIS, x, y, 12, { spread: 360, speed: 420, size: 3, life: 0.6, drag: 1, grav: 900, rgb: [220, 189, 124] }); },
  xrcAroHit: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 0.7, 0); xrcGoldSparks(x, y, 4, 220); },
  xrcSeisHit: (x, y, dir, big, dmg) => { FXP.hitTypes.xrcTinir(x, y, dir, 2, dmg); Effects.spawn('ring', { p: [x, y], r0: 20, r1: 180, w: 6, color: XRC_GOLD_RGB, life: 0.3 }); },
});

// ---------- peças de cena ----------
// um papel de cena que fica parado onde caiu e queima no fim (Romaria, Escada, Painel)
FXD.xrcScenePaper = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, drop = e.drop ? clamp(age / 0.22, 0, 1) : 1;
    const p = e.follow ? e.follow(env) : e.p, y = lerp(e.y0 !== undefined ? e.y0 : p[1], p[1], Ease.o(drop));
    xrcFxPaper(ctx, p[0], y, e.w || 14, e.h || 30, e.ang || 0, { burn: clamp((k - 0.6) / 0.4, 0, 1), edge: XRC_GOLD });
  },
};
// a fieira esticada rente ao chão (Varal): da ponteira à mão de trás, com os papéis pendurados
FXD.xrcVaralLine = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const v = e.view;
    if (!v || !v.S || !v.S.butt) return;
    const a = v.S.butt, b = v.S.hB, k = age / e.life;
    ctx.strokeStyle = XRC_INK; ctx.lineWidth = 3; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = '#8a6a1c'; ctx.lineWidth = 1.6; poly(ctx, [a, b]); ctx.stroke();
    for (let i = 1; i <= 4; i++) { const q = xrcMix(a, b, i / 5); xrcFxPaper(ctx, q[0], q[1] + 12, 10, 22, Math.sin(age * 20 + i) * 0.2, { burn: clamp((k - 0.7) / 0.3, 0, 1) }); }
  },
};
// a roda de tiras do Cilindro de Oração: as tiras de papel girando rente ao chão
FXD.xrcWheel = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const v = e.view;
    if (!v || !v.S) return;
    const c = [v.S.hip[0], -26], k = age / e.life;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + age * 18, x = c[0] + Math.cos(a) * 110, w = Math.abs(Math.sin(a));
      xrcFxPaper(ctx, x, c[1] + Math.sin(a) * 10, 8 + 6 * w, 26, a, {});
    }
    ctx.strokeStyle = `rgba(${XRC_GOLD_RGB},0.6)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(c[0], c[1], 120, 18, 0, 0, TAU); ctx.stroke();
  },
};
// as sandálias de palha voando na cara dele e voltando
FXD.xrcSandal = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const v = e.view, D = e.target && e.target();
    if (!v || !v.S || !D) return;
    const k = age / e.life, go = Ease.o(clamp(k / 0.35, 0, 1)), back = clamp((k - 0.55) / 0.45, 0, 1);
    const from = e.foot === 'B' ? v.S.fB : v.S.fF, hit = [D.x - e.dir * 10, D.y - 160];
    const x = lerp(lerp(from[0], hit[0], go), from[0], Ease.io(back)), y = lerp(lerp(from[1], hit[1], go), from[1], Ease.io(back)) - Math.sin(Math.PI * k) * 40;
    ctx.save(); ctx.translate(x, y); ctx.rotate(age * 14 * e.dir);
    xrcFill(ctx, [[-14, -4], [14, -4], [16, 2], [-14, 3]], '#b48e4f', XRC_INK, 1.4);
    ctx.strokeStyle = XRC_VERMILION; ctx.lineWidth = 1.6; poly(ctx, [[-6, -4], [0, -10], [8, -4]]); ctx.stroke();
    ctx.restore();
  },
};
// o tengai na cabeça do rival (às cegas), chutado em diagonal e quicando de volta para a cabeça do monge
FXD.xrcHatFly = {
  layer: 'front', life: 1.0,
  draw(ctx, e, age, env) {
    const v = e.view, D = e.target && e.target(), dv = e.tview;
    if (!v || !v.S || !D || !dv || !dv.S) return;
    const f0 = e.f0, fr = env.M ? env.M.frame + (env.alpha || 0) : f0, el = fr - f0;
    let p, ang = 0;
    if (el < 16) { p = [dv.S.head[0], dv.S.head[1] + 4]; ang = Math.sin(el * 0.9) * 0.25; }
    else {
      const u = clamp((el - 16) / 26, 0, 1), up = [dv.S.head[0] + e.dir * 160, dv.S.head[1] - 140], home = v.S.head;
      p = [lerp(lerp(dv.S.head[0], up[0], Math.min(1, u * 2)), home[0], Ease.io(clamp(u * 2 - 1, 0, 1))), lerp(lerp(dv.S.head[1], up[1], Math.min(1, u * 2)), home[1], Ease.io(clamp(u * 2 - 1, 0, 1))) - Math.sin(Math.PI * u) * 60];
      ang = u * TAU * e.dir;
      if (u >= 1) { e.life = age; return; }
    }
    xrcFxHat(ctx, p[0], p[1], ang, 1);
  },
};
function xrcFxHat(ctx, x, y, ang, s) {
  const L = XRC_DEF.look.xrc, R = XRC_HAT_R * s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const pts = catmullPts([[0, -R], [R * 0.72, -R * 0.8], [R * 0.98, -R * 0.2], [R, R * 0.6], [R * 0.84, R * 0.78], [-R * 0.84, R * 0.78], [-R, R * 0.6], [-R * 0.98, -R * 0.2], [-R * 0.72, -R * 0.8], [0, -R]], 3);
  xrcFill(ctx, pts, L.straw, XRC_INK, 2);
  ctx.strokeStyle = L.weave; ctx.lineWidth = 1.2;
  for (let k = 0; k < 6; k++) { const yy = -R * 0.8 + k * R * 0.28; ctx.beginPath(); ctx.moveTo(-R * 0.95, yy); ctx.quadraticCurveTo(0, yy + 6, R * 0.95, yy); ctx.stroke(); }
  ctx.restore();
}
// as seis argolas rolando como aros entre as pernas do rival, voltando e subindo pela haste
FXD.xrcRollRings = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const v = e.view, D = e.target && e.target();
    if (!v || !v.S || !D) return;
    const k = age / e.life;
    for (let i = 0; i < 6; i++) {
      const u = clamp(k * 1.4 - i * 0.07, 0, 1), out = Math.sin(Math.PI * u), x0 = v.S.hip[0] + e.dir * 40, x1 = D.x + e.dir * 90;
      const x = lerp(x0, x1, out), tip = v.S.tip || v.S.hF, home = u > 0.5 ? clamp((u - 0.5) * 2, 0, 1) : 0;
      const y = lerp(-9, tip[1] + 20, Ease.i2(home) * (u > 0.85 ? 1 : 0));
      xrcDrawRing(ctx, lerp(x, tip[0], u > 0.85 ? (u - 0.85) / 0.15 : 0), y, 8, 1, 1, age * 12 + i);
    }
  },
};

Object.assign(FXP.moves, {
  // Lacre: o papel tirado da fieira cola na testa
  xrcColaTesta(F, view) { const p = xrcHandB(view); Effects.spawn('xrcScenePaper', { p: [p[0] + F.face * 12, p[1]], w: 14, h: 30, life: 0.5 }); },
  xrcLacreFx(F, view) { const p = xrcButtOf(view); Effects.spawn('xrcGlyphFx', { p, r: 30, w: 5, life: 0.5 }); Camera.shake(6, 0.2); },
  // Romaria: um papel cai da fieira e gruda no chão atrás dele, em fila
  xrcRomariaPapel(F, view) { if (view.extra) view.extra.dropPaper(1); Effects.spawn('xrcScenePaper', { p: [F.x - F.face * 30, -8], y0: -80, drop: 1, w: 34, h: 14, life: 1.3 }); },
  xrcRomariaVarre(F) { for (let i = 0; i < 3; i++) xrcScraps(F.x - F.face * (30 + i * 60), -8, 4, { dir: F.face > 0 ? -40 : -140, spread: 50, speed: 520, burn: 1 }); },
  xrcVaralFx(F, view) { Effects.spawn('xrcVaralLine', { view, life: 0.45 }); },
  xrcVaralSobeFx(F, view) { const p = xrcButtOf(view); xrcScraps(p[0], p[1], 4, { speed: 220 }); },
  // Escada de Papel: o degrau cola sob o pé e queima quando o pé sai
  xrcDegrauFx(F, view) { const p = view.S.fB; Effects.spawn('xrcScenePaper', { p: [p[0], p[1] + 4], w: 34, h: 12, life: 0.5 }); },
  xrcMangaFx(F, view) { const p = xrcHandB(view); Effects.spawn('ring', { p, r0: 24, r1: 6, w: 3, color: '239,228,196', life: 0.2 }); },
  xrcDeslizaFx(F) { Particles.burst(PT.DUST, F.x, -4, 8, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 300, size: 11, flat: 0.3, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3.6, rgb: [210, 196, 170] }); },
  xrcCestadaFx(F, view) { if (view.extra) view.extra.hat.kick(1, -120); },
  // Sandálias: a do pé da frente e depois a do pé de trás
  xrcSandaliaFx(F, view) {
    const O = xrcFoe(F);
    view.xrcSandalN = (view.xrcSandalN || 0) + 1;
    Effects.spawn('xrcSandal', { view, target: () => O, dir: F.face, foot: view.xrcSandalN % 2 ? 'F' : 'B', life: 0.5 });
  },
  xrcCalcaFx(F) { Particles.burst(PT.DUST, F.x, -4, 5, { dir: -90, spread: 160, speed: 160, size: 9, flat: 0.3, life: 0.35, alpha: 0.25, grow: 1.4, drag: 3.6, rgb: [210, 196, 170] }); },
  // Painel de Papel: quatro papéis lado a lado no ar, entre os dois
  xrcPainelFx(F, view) {
    if (view.extra) view.extra.dropPaper(2);
    for (let i = 0; i < 4; i++) Effects.spawn('xrcScenePaper', { p: [F.x + F.face * 66, F.y - 180 + i * 34], w: 30, h: 34, life: 0.42 });
  },
  xrcPainelRasga(F) { xrcScraps(F.x + F.face * 60, -120, 16, { dir: F.face > 0 ? -20 : -160, spread: 140, speed: 520, size: 12 }); },
  xrcRodaFx(F, view) { Effects.spawn('xrcWheel', { view, life: 0.4 }); },
  // Cesto: tira o tengai, enfia na cabeça do rival, chuta e ele volta
  xrcCestoTiraFx(F, view) { Effects.spawn('ring', { follow: () => view.S.head, r0: 10, r1: 40, w: 2, color: '220,189,124', life: 0.2 }); },
  xrcCestoEnfiaFx(F, view) {
    const O = xrcFoe(F), dv = xrcFoeView(F);
    if (!O || !dv) return;
    Effects.spawn('xrcHatFly', { view, tview: dv, target: () => O, dir: F.face, f0: G.M.frame, life: 1.0 });
  },
  xrcCestoChutaFx(F) { Camera.shake(8, 0.25); xrcScraps(F.x + F.face * 80, -200, 4, { speed: 200 }); },
  xrcArosSaem(F, view) {
    const O = xrcFoe(F);
    Effects.spawn('xrcRollRings', { view, target: () => O, dir: F.face, life: 0.7 });
  },
  xrcArosVoltam(F, view) { const p = xrcTipOf(view); xrcGoldSparks(p[0], p[1], 6, 200); },
});
