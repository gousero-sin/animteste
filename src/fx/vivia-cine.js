// Vívia: o supremo A PRIMEIRA MANHÃ. Ela segura o rival pela testa e o planta numa semente de mundo: a casca abre e o
// rival fica até a cintura num planeta que nasce em lapso de tempo atrás dele — a rocha esfria (as rachaduras de brasa
// apagam), o primeiro mar sobe, a primeira chuva cai das nuvens, a floresta cresce em ondas pela borda do mundo, as raízes
// sobem e envolvem o rival. No clímax o sol nasce atrás do mundo, tudo floresce numa explosão de pétalas e luz de manhã, e
// o rival é arremessado. Só apresentação: o roteiro de posições e danos está em moves/vivia-special.js (CINE.vivManha).
'use strict';

const vivXOn = M => M && M.cine && M.cine.id === 'vivManha';
const vivXF = env => env.M.cine.f + (env.alpha || 0);
// as fases do mundo (quadros da cinemática): casca, rocha, mar, chuva, floresta, raízes, sol
const VIV_XB = VIV_X_BEATS.map(b => b[0]);
const vivXRamp = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
// o raio do mundo: nasce da semente, cresce com as fases e se abre em flor no fim
function vivXRadius(f) { return f < 8 ? 0 : 40 + 110 * Ease.o(vivXRamp(f, 8, 40)) + 14 * vivXRamp(f, VIV_XB[3] - 10, VIV_XB[4]); }
// os continentes e as rachaduras: geometria fixa (semente própria), em coordenadas do disco unitário
const VIV_X_GEO = (() => {
  const rr = rng(4242), lands = [], cracks = [], stars = [];
  for (let i = 0; i < 4; i++) {
    const cx = (rr() - 0.5) * 1.1, cy = -0.1 + (rr() - 0.5) * 0.9, r = 0.22 + rr() * 0.2, pts = [];
    for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, d = r * (0.7 + rr() * 0.5); pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8]); }
    lands.push(pts);
  }
  for (let i = 0; i < 9; i++) {
    let x = (rr() - 0.5) * 1.6, y = (rr() - 0.5) * 1.6;
    const pts = [[x, y]];
    for (let j = 0; j < 5; j++) { x += (rr() - 0.5) * 0.35; y += (rr() - 0.5) * 0.35; pts.push([x, y]); }
    cracks.push(pts);
  }
  for (let i = 0; i < 40; i++) stars.push([(rr() - 0.5) * 6, (rr() - 0.5) * 3.2, 0.6 + rr() * 1.4, rr() * TAU]);
  return { lands, cracks, stars };
})();

// o mundo dentro do disco: rocha → brasa apagando → mar → continentes verdes → nuvens e chuva
function vivXGlobe(ctx, c, R, f, t) {
  const cool = vivXRamp(f, VIV_XB[0] - 8, VIV_XB[1] - 6), sea = vivXRamp(f, VIV_XB[1] - 10, VIV_XB[1] + 14), rain = vivXRamp(f, VIV_XB[2] - 10, VIV_XB[2] + 4) * (1 - vivXRamp(f, VIV_XB[3] + 6, VIV_XB[3] + 24));
  const green = vivXRamp(f, VIV_XB[2], VIV_XB[3] + 10), bloom = vivXRamp(f, VIV_X_FINAL - 16, VIV_X_FINAL);
  const at = q => [c[0] + q[0] * R, c[1] + q[1] * R];
  ctx.save();
  circle(ctx, c[0], c[1], R); ctx.clip();
  // a rocha: basalto que esfria do vermelho para o cinza
  const g = ctx.createRadialGradient(c[0] - R * 0.35, c[1] - R * 0.4, R * 0.1, c[0], c[1], R);
  g.addColorStop(0, mixHex('#c0503a', '#8a8a80', cool)); g.addColorStop(1, mixHex('#3a1410', '#2a2c2a', cool));
  ctx.fillStyle = g; ctx.fillRect(c[0] - R, c[1] - R, R * 2, R * 2);
  // as rachaduras de brasa apagam enquanto a rocha esfria
  if (cool < 1) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const cr of VIV_X_GEO.cracks) {
      const pts = cr.map(at);
      ctx.strokeStyle = `rgba(255,170,70,${(1 - cool) * (0.7 + 0.3 * Math.sin(t * 8))})`; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(255,240,180,${(1 - cool) * 0.8})`; ctx.lineWidth = 1; poly(ctx, pts); ctx.stroke();
    }
  }
  // o primeiro mar: o azul sobe de baixo com a crista ondulando
  if (sea > 0) {
    const lvl = c[1] + R * (1.05 - 1.75 * Ease.o(sea)), top = [];
    for (let i = 0; i <= 24; i++) { const x = c[0] - R + i / 24 * R * 2; top.push([x, lvl + Math.sin(i * 0.9 + t * 4) * 4]); }
    poly(ctx, top.concat([[c[0] + R, c[1] + R], [c[0] - R, c[1] + R]])); ctx.closePath();
    const sg = ctx.createLinearGradient(0, lvl, 0, c[1] + R);
    sg.addColorStop(0, '#3d7fc4'); sg.addColorStop(1, '#1f4c82');
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = 'rgba(244,248,242,0.8)'; ctx.lineWidth = 2; poly(ctx, top); ctx.stroke();
  }
  // os continentes: rocha que verdeja de dentro para fora
  if (sea > 0.5) {
    for (const L of VIV_X_GEO.lands) {
      const pts = catmullPts(L.map(at).concat([at(L[0])]), 2);
      vivDFill(ctx, pts, mixHex('#8a7a5a', '#3f8a3a', green), VIV_INK, 1.6);
      if (green > 0.3) { ctx.fillStyle = `rgba(123,200,108,${green * 0.8})`; const q = at(L[0]); circle(ctx, q[0] + 6, q[1] + 4, R * 0.06); ctx.fill(); }
    }
  }
  // as nuvens no alto e a chuva caindo pelo disco
  if (rain > 0) {
    ctx.globalAlpha = rain;
    ctx.strokeStyle = 'rgba(200,230,255,0.7)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 28; i++) { const x = c[0] - R + ((i * 53 + t * 40) % (R * 2)), y = c[1] - R + ((i * 97 + t * 520) % (R * 2)); poly(ctx, [[x, y], [x - 4, y + 14]]); ctx.stroke(); }
    ctx.fillStyle = '#eef6f2';
    for (let i = 0; i < 5; i++) { const x = c[0] - R * 0.7 + i * R * 0.35, y = c[1] - R * 0.62 + (i % 2) * 10; circle(ctx, x, y, R * 0.16); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // a manhã: a luz dourada lava o mundo
  if (bloom > 0) { ctx.fillStyle = `rgba(${VIV_SUN},${bloom * 0.55})`; ctx.fillRect(c[0] - R, c[1] - R, R * 2, R * 2); }
  ctx.restore();
  // a atmosfera e o contorno de tinta
  vivDGlow(ctx, c, R * 1.25, 0.5 + green * 0.3, green > 0.2 ? VIV_SAP : '255,170,90');
  ctx.strokeStyle = VIV_INK; ctx.lineWidth = 3; circle(ctx, c[0], c[1], R); ctx.stroke();
  ctx.strokeStyle = `rgba(${green > 0.2 ? '216,255,160' : '255,220,170'},0.7)`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(c[0], c[1], R - 3, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
}
// a floresta que sobe em ondas pela borda de cima do mundo (árvores radiais)
function vivXForest(ctx, c, R, f, t) {
  for (let i = 0; i < 17; i++) {
    const a = -Math.PI + 0.12 + i * (Math.PI - 0.24) / 16, wave = vivXRamp(f, VIV_XB[3] - 14 + (i % 4) * 5, VIV_XB[3] + 6 + (i % 4) * 5);
    if (wave <= 0) continue;
    const h = (18 + (i * 7) % 14) * Ease.o(wave), ca = Math.cos(a), sa = Math.sin(a), b = [c[0] + ca * R, c[1] + sa * R], top = [b[0] + ca * h, b[1] + sa * h];
    vivDLine(ctx, [b, top], 2.4, '#5a3f2a');
    ctx.fillStyle = VIV_INK; circle(ctx, top[0], top[1], h * 0.42 + 1.6); ctx.fill();
    ctx.fillStyle = i % 3 ? '#3f8a3a' : '#7bc86c'; circle(ctx, top[0], top[1], h * 0.42); ctx.fill();
  }
}
// a casca da semente de mundo que abre em duas metades e cai
function vivXShell(ctx, c, f) {
  const open = vivXRamp(f, 6, 30);
  if (open >= 1) return;
  ctx.globalAlpha = 1 - open;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(c[0] + s * open * 60, c[1] + open * open * 80); ctx.rotate(s * open * 0.8);
    ctx.beginPath(); ctx.ellipse(0, 0, 54, 70, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.closePath();
    ctx.fillStyle = '#7c5a3c'; ctx.fill(); ctx.strokeStyle = VIV_INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(244,224,164,0.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(-s * 6, -8, 34, 52, 0, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
// o sol que nasce atrás do mundo, com os raios
function vivXSun(ctx, c, R, f, side, t) {
  const rise = Ease.o(vivXRamp(f, VIV_X_FINAL - 22, VIV_X_FINAL + 4));
  if (rise <= 0) return;
  const s = [c[0] + side * R * 0.5, c[1] - R * (0.1 + 0.9 * rise)];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const a = i * TAU / 14 + t * 0.4, L = R * (1.3 + 0.4 * Math.sin(t * 3 + i)) * rise;
    ctx.strokeStyle = `rgba(${VIV_SUN},${0.25 * rise})`; ctx.lineWidth = 10; poly(ctx, [s, [s[0] + Math.cos(a) * L, s[1] + Math.sin(a) * L]]); ctx.stroke();
  }
  ctx.restore();
  vivDGlow(ctx, s, R * 1.4, rise, VIV_SUN);
  ctx.fillStyle = '#fff2c0'; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 2; circle(ctx, s[0], s[1], 34 * rise); ctx.fill(); ctx.stroke();
}
// o centro do mundo: debaixo do rival, que fica plantado até a cintura no alto dele
function vivXCenter(D, R) { return [D.x, D.y - 60 + R * 0.78]; }
FXD.vivXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vivXOn(M)) { e.life = age; return; }
    const f = vivXF(env), D = M.fighters[e.target], t = age, R = vivXRadius(f), out = vivXRamp(f, VIV_X_FINAL, VIV_X_FINAL + 22);
    if (!D || R < 2) return;
    // as estrelas do espaço em volta (a câmera recuou: é um mundo visto de longe)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [sx, sy, r, ph] of VIV_X_GEO.stars) { ctx.globalAlpha = (0.35 + 0.35 * Math.sin(t * 3 + ph)) * (1 - out); ctx.fillStyle = '#f4f8f2'; circle(ctx, e.cx + sx * 260, -260 + sy * 140, r); ctx.fill(); }
    ctx.restore();
    const c = vivXCenter(D, R), Rr = R * (1 + out * 0.4);
    ctx.globalAlpha = 1 - out;
    vivXSun(ctx, c, R, f, e.side, t);
    vivXGlobe(ctx, c, Rr, f, t);
    vivXForest(ctx, c, Rr, f, t);
    ctx.globalAlpha = 1;
    vivXShell(ctx, c, f);
  },
};
// por cima: as raízes que sobem e enrolam o rival, e a chuva de pétalas do fim
FXD.vivXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!vivXOn(M)) { e.life = age; return; }
    const f = vivXF(env), D = M.fighters[e.target];
    if (!D) return;
    const wrap = vivXRamp(f, VIV_XB[4] - 12, VIV_XB[4] + 6) * (1 - vivXRamp(f, VIV_X_FINAL - 2, VIV_X_FINAL + 4)), R = vivXRadius(f), c = vivXCenter(D, R);
    if (wrap > 0) {
      for (let i = 0; i < 4; i++) {
        const s = i % 2 ? 1 : -1, x0 = c[0] + s * (20 + i * 14), y0 = c[1] - R * 0.9, h = 150 * wrap, pts = [];
        for (let j = 0; j <= 10; j++) { const u = j / 10, y = y0 - h * u; pts.push([D.x + s * Math.cos(u * 7 + i) * (30 - u * 6) + (x0 - D.x) * (1 - u), y]); }
        vivDVineStrand(ctx, pts, 8, VIV_C, 1, true, age * 60, i);
      }
    }
    // o sol bateu: as pétalas varrem a tela por um instante
    const burst = vivXRamp(f, VIV_X_FINAL, VIV_X_FINAL + 24);
    if (burst > 0 && burst < 1) {
      const rr = rng(77), pal = VIV_FX_PAL[2];
      for (let i = 0; i < 40; i++) {
        const a = rr() * TAU, sp = 300 + rr() * 900, d = sp * Ease.o(burst) * 0.6, x = D.x + Math.cos(a) * d, y = D.y - 100 + Math.sin(a) * d * 0.7 + burst * burst * 120;
        ctx.globalAlpha = 1 - burst; ctx.save(); ctx.translate(x, y); ctx.rotate(a + burst * (rr() - 0.5) * 12);
        vivFxPetal(ctx, 10 + rr() * 10, pal[i % 4], 1); ctx.restore();
      }
    }
  },
};

// o golpe final: a flor gigante, as pétalas, o sol e o tranco
function vivXFinalHit(x, y, dir, dmg) {
  vivHitCore(x, y, dir, dmg, 2.2, 2, 2);
  Effects.spawn('vivBloom', { p: [x, y], r: 120, n: 7, life: 0.9, glow: VIV_SUN });
  vivLeavesAt(x, y, 30, -90, 900, 2, { petal: 1, spread: 360, life: 1.8, size: 12 });
  vivLeavesAt(x, y, 18, -90, 700, 0, { spread: 360, life: 1.6, size: 11 });
  if (vivK4()) { Kairos.impactFrame(3, { ink: [15, 20, 12], paper: [255, 242, 200] }); Kairos.shot('final', { dir }); Kairos.bloom(0.8, 0.6); Kairos.light(x, y, [255, 236, 170], 600, 0.6, 1); }
  ScreenFX.doFlash(0.45, VIV_SUN);
  Effects.spawn('ring', { p: [x, y], r0: 40, r1: 460, w: 12, color: VIV_SUN, life: 0.5 });
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, {
  vivManha: (x, y, dir, big, dmg) => vivXFinalHit(x, y, dir, dmg),
  // a rocha nasce: lascas de pedra e as fagulhas da brasa
  vivXRock: (x, y, dir, big, dmg) => {
    vivHitCore(x, y, dir, dmg, 1.4, big);
    Particles.burst(PT.DEBRIS, x, y, 10, { dir: -90, spread: 200, speed: 520, size: 6, life: 1.1, drag: 0.4, grav: 1500, spin: 12, rgb: [110, 104, 96] });
    Particles.burst(PT.EMBER, x, y, 12, { dir: -90, spread: 160, speed: 380, size: 3, life: 0.6, rgb: [255, 170, 70] });
  },
  // o mar: a onda que lava (o anel azul e os respingos)
  vivXSea: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 50 + dmg, color: '61,127,196', spikeColor: '244,248,242', spikes: 10, spread: 360 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 220, w: 8, squash: 0.5, color: '120,180,240', life: 0.35 });
    Particles.burst(PT.GLOW, x, y, 16, { dir: -90, spread: 180, speed: 460, size: 5, life: 0.7, alpha: 0.85, grav: 900, drag: 1, rgb: [160, 210, 255] });
  },
  // a chuva: as gotas que caem em cima e o brilho
  vivXRain: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 40 + dmg * 0.6, color: '180,220,255', spikeColor: '244,248,242', spikes: 8, dir: 90, spread: 80 });
    Particles.burst(PT.GLOW, x, y - 120, 18, { dir: 90, spread: 30, speed: 600, size: 4, life: 0.4, alpha: 0.8, rgb: [190, 225, 255] });
  },
  // a floresta: a onda de folhas
  vivXForest: (x, y, dir, big, dmg) => { vivHitCore(x, y, dir, dmg, 1.5, big); vivLeavesAt(x, y, 20, -90, 600, 0, { spread: 360, life: 1.4 }); },
  // as raízes: rompem embaixo do rival e o prendem
  vivXRoots: (x, y, dir, big, dmg) => { vivHitCore(x, y, dir, dmg, 1.4, big); vivRootsAt(x, 5, 140, 0, 0.6, 26); vivSoilAt(x, 12, 0); },
});

Object.assign(FXP.moves, {
  // chama o supremo: o halo de mundos acende e o sino de madeira
  vivXCall(F, view) {
    const S = view.S;
    if (!S) return;
    Effects.spawn('ring', { p: [S.head[0], S.head[1] - 20], r0: 70, r1: 10, w: 4, color: VIV_SUN, life: 0.3 });
    Effects.spawn('vivPollenCloud', { p: [S.head[0], S.head[1] - 20], n: 20, r: 50, life: 1 });
    if (view.extra && view.extra.worlds && view.extra.worlds.kick) view.extra.worlds.kick(S.head[0], S.head[1], 120);
  },
  // a palma que segura a testa: a flor abre na mão
  vivXBloom(F, view) {
    if (!view.S) return;
    const h = vivFxHand(F, view.S);
    Effects.spawn('vivBloom', { p: h, r: 50, life: 0.5, glow: VIV_SUN });
    Camera.shake(6, 0.2);
  },
});
Object.assign(FXP.events, {
  // a cena nasce aqui: o mundo atrás do rival e as raízes por cima; cada árvore viva no palco acende
  vivXSetup(e, G) {
    Effects.spawn('vivXScene', { life: 6, cx: e.cx, side: e.side, ax: e.ax, target: e.target });
    Effects.spawn('vivXFront', { life: 6, cx: e.cx, side: e.side, target: e.target });
    const A = G.M.fighters[e.slot];
    if (A && A.vivPl) for (const p of A.vivPl) if (p.st === VIV_TREE && !vivTraveling(p)) Effects.spawn('vivPollenCloud', { p: [p.x, -170], n: 16, r: 50, life: 2 });
    if (e.trees) vivTag(A ? A.x : e.ax, -280, 'ÁRVORES +' + Math.min(VIV_X_TREE_MAX, VIV_X_TREE * e.trees), '#c8ff7a', 22);
  },
});
const VIV_X_BEAT_SFX = [['vivRock', 1], ['vivSea', 1], ['vivRain', 1], ['vivRustle', 1], ['vivRoot', 1]];
Object.assign(Supreme.extra, {
  // a palma planta o rival: o sino, a semente e a luz verde-dourada
  vivXSeed(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('vivBell', 1); Sound.sfx('vivSeed', 0.8, { pitch: 0.7 });
    if (vivK4()) Kairos.grade({ sat: 1.1, tint: [1.0, 1.06, 0.9], contrast: 1.05 }, 5, 0.7);
    void A;
  },
  // a casca fecha em volta da cintura do rival
  vivXBind(e, G, A, D) { Sound.sfx('vivBind', 1); Sound.sfx('vivRoot', 0.7); vivSoilAt(D.x, 10, 0); Camera.shake(8, 0.3); },
  // cada fase do mundo começa com o som dela
  vivXBeat(e, G, A, D) {
    const k = (e.o && e.o.k) || 0, s = VIV_X_BEAT_SFX[k] || VIV_X_BEAT_SFX[0];
    Sound.sfx(s[0], s[1]);
    if (k === 3) Sound.sfx('vivKalimba', 0.8, { k: 4 });
    if (k === 4) vivSoilAt(D.x, 12, 0);
    Camera.shake(4 + k, 0.2);
  },
  // o sol nasce: o coro e a luz
  vivXSunrise(e, G, A) {
    Sound.sfx('vivSun', 1);
    ScreenFX.doFlash(0.2, VIV_SUN);
    if (vivK4()) { Kairos.grade({ sat: 1.15, tint: [1.08, 1.04, 0.9], contrast: 1.08 }, 5, 0.5); Kairos.light(A.x, -200, [255, 236, 170], 700, 0.5, 1.2); }
  },
  // o mundo se desfaz em pétalas e a música volta
  vivXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (vivK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    vivLeavesAt(A.x + A.face * 200, -300, 16, 90, 80, 2, { petal: 1, spread: 120, life: 2 });
    Sound.sfx('vivRustle', 0.6);
  },
});
