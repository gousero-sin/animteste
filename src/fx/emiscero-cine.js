// Emiscero: o supremo O OLHO (só apresentação; posições e danos estão em CINE.emsOlho, moves/emiscero-special.js).
// 1) O furacão engole o palco: a parede cresce até passar POR CIMA da câmera, com pedra e raio rente à lente.
// 2) O olho: a câmera está dentro. A parede vira um poço que gira em volta, e no fim dele há um círculo de céu limpo.
//    Quase sem som. Os dois flutuam no claro e ele encosta um dedo.
// 3) A parede fecha, o círculo some, tudo estoura para fora e o que sobrou do cenário cai junto com o rival.
// Com WebGL é uma cena 3DMatrix (mxFx 'emsXCena'); sem WebGL, a mesma cena sai em traço 2D (FXD.emsXTraco).
'use strict';

const emsXOn = M => !!(M && M.cine && M.cine.id === 'emsOlho');
const EMS_X_SKY = 196;                                          // raio aparente do círculo de céu
const emsXu = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
const emsXWall = f => (f < 4 ? 0 : lerp(130, 1500, Ease.i2(emsXu(f, 4, 72))));
const emsXHole = f => (f < 58 ? 0 : f < EMS_X.close ? Ease.o(emsXu(f, 60, 96)) : 1 - Ease.i2(emsXu(f, EMS_X.close, EMS_X.out - 2)));
const emsXCalm = f => emsXu(f, EMS_X.eye - 8, EMS_X.eye + 8) * (1 - emsXu(f, EMS_X.close, EMS_X.close + 6));

if (typeof mxFx === 'function') {
  mxFx('emsXCena', {
    life: 8,
    build(K, o) {
      const T = K.T, st = { spin: 0, well: K.group({ at: [0, 262, 0] }) }, tube = { foot: 0.92, flare: 0, sway: 0, rim: 0, front: 1, back: 1, solid: 1 };
      st.wall = emsShell(K, { R: 130, height: 1500, foot: 0.74, flare: 0.5, rowsPer: 105, sway: 30, front: 0.7, back: 0.9, arms: 4, order: 2 });
      // o poço: quem olha está dentro dele, e o eixo tomba para o fundo da tela
      st.tilt = K.group({ parent: st.well });
      st.in = emsShell(K, Object.assign({ R: 660, height: 1750, rowsPer: 118, arms: 5, parent: st.tilt, at: [0, -260, 0], order: 0, seed: 9.1 }, tube));
      st.sky = K.group({ parent: st.tilt, at: [0, 1480, 0], rot: [Math.PI / 2, 0, 0] });
      const disc = (r, c, z, order) => { const m = K.place(new T.Mesh(K.geo('emsDisc', T2 => new T2.CircleGeometry(1, 72)), new T.MeshBasicMaterial({ color: K.col(c), side: T.DoubleSide, fog: false, transparent: true })), { parent: st.sky, at: [0, 0, z], scale: [r, r, 1] }); m.renderOrder = order; return m; };
      st.discs = [disc(1.05, EMS_FX_INK, 0, 3), disc(1, 0x8fd0ea, 4, 4), disc(0.86, 0xbfe6f4, 8, 5), disc(0.6, 0xe9f8fb, 12, 6)];
      // pedras em volta, presas à parede do poço, e as que passam rente à lente na entrada
      const rr = rng(311), L = [], N = [];
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rr() * 0.2, r = 470 + rr() * 120; L.push({ at: [Math.cos(a) * r, 180 + rr() * 1000, Math.sin(a) * r], rot: [rr() * 6, rr() * 6, rr() * 6], scale: 16 + rr() * 34, color: EMS_FX_ROCK[(rr() * 5) | 0] }); }
      st.ring = K.many(emsRockGeo(K, 1), 0xffffff, L, { ink: 5, inkColor: EMS_FX_INK, parent: st.tilt });
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; N.push({ at: [Math.cos(a) * (0.92 + rr() * 0.2), rr(), Math.sin(a) * (0.92 + rr() * 0.2)], rot: [rr() * 6, rr() * 6, 0], scale: [0.045, 0.05, 0.045], color: EMS_FX_ROCK[(rr() * 5) | 0] }); }
      st.near = K.many(emsRockGeo(K, 2), 0xffffff, N, { ink: 6, inkColor: EMS_FX_INK });
      st.zaps = [0, 1, 2].map(() => K.ribbon(14, 0xffe9a8, { core: 0xffffff, add: false }));
      st.fall = K.group(); st.bits = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const g = emsPiece(K, i % 5, 15 + (i * 7) % 17, st.fall); g.userData.b = { x: (rr() - 0.5) * 620, z: (rr() - 0.5) * 300, y: 520 + rr() * 520, w: 0.05 + rr() * 0.15 }; return g; });
      void o;
      return st;
    },
    step(st, u, c, o) {
      const on = emsXOn(c.M), f = on ? c.M.cine.f : 999, calm = emsXCalm(f), S = st;
      S.spin += 0.05 * (1 - 0.72 * calm) + (f > EMS_X.close && f < EMS_X.out ? 0.09 : 0);
      // a parede de fora
      const out = f >= EMS_X.out - 6, R = out ? lerp(300, 1700, Ease.o(emsXu(f, EMS_X.out - 6, EMS_X.out + 26))) : emsXWall(f), W = S.wall.u;
      S.wall.obj.visible = f < 74 || (f >= EMS_X.out - 6 && f < EMS_X.out + 26);
      W.R.value = R; W.rot.value = S.spin * 1.4; W.back.value = out ? 0.3 : lerp(0.55, 1, emsXu(f, 10, 50)); W.height.value = lerp(420, 1900, emsXu(f, 4, 40));
      W.opacity.value = out ? 1 - emsXu(f, EMS_X.out + 2, EMS_X.out + 26) : 1; W.flash.value = f > 26 && f < 74 && f % 13 < 3 ? 0.8 : 0;
      S.near.visible = f > 6 && f < 74; S.near.scale.set(R, 620, R); S.near.rotation.y = -S.spin * 1.4;
      // o poço
      const hole = emsXHole(f), well = f >= 54 && f < EMS_X.out + 4;
      S.well.visible = well;
      if (well) {
        S.tilt.rotation.x = -lerp(0.35, 1.5, Ease.io(emsXu(f, 54, 96))); S.in.u.rot.value = S.spin; S.in.u.opacity.value = emsXu(f, 54, 70) * (1 - emsXu(f, EMS_X.out - 3, EMS_X.out + 4)); S.in.u.R.value = lerp(660, 420, Ease.i2(emsXu(f, EMS_X.close, EMS_X.out)));
        S.in.u.flash.value = f > EMS_X.close && f % 9 < 3 ? 0.6 : 0; S.ring.rotation.y = -S.spin * 0.8;
        const r = Math.max(0.01, 590 * hole * (1 + 0.012 * Math.sin(c.t * 1.8))); S.sky.scale.set(r, r, 1);
      }
      // raios rente à lente na entrada e no fechar
      S.zaps.forEach((z, i) => {
        const live = (f > 24 && f < 70) || (f > EMS_X.close + 2 && f < EMS_X.out), k = ((f + i * 5) % 14) / 14; z.obj.visible = live && k < 0.45;
        if (!z.obj.visible) return;
        const r = rng(((f + i * 5) / 14 | 0) * 97 + i * 13), x = (r() - 0.5) * 760, zz = 80 + r() * 240, P = []; for (let j = 0; j <= 14; j++) P.push([x + (r() - 0.5) * 90, 720 - j * 52, zz]); z.set(P, 7 * (1 - k), 1);
      });
      // o que sobrou do cenário desce
      S.fall.visible = f >= EMS_X.out && on;
      if (S.fall.visible) for (const g of S.bits) { const b = g.userData.b, t = (f - EMS_X.out) / 60, y = Math.max(8, b.y - 2300 * t * t); g.position.set(b.x, y, b.z); if (y > 8) { g.rotation.x += b.w; g.rotation.z += b.w * 0.7; } g.scale.setScalar(1 - emsXu(f, EMS_X.len - 14, EMS_X.len)); }
      if (!on) for (const k of ['wall', 'in']) S[k].obj.visible = false;
      if (!on) { S.near.visible = S.well.visible = S.fall.visible = false; }
      void u; void o;
    },
  });
}

// sem WebGL: o mesmo desenho, em traço chapado
FXD.emsXTraco = {
  layer: 'back', life: 9,
  draw(ctx, e, age, env) {
    if (!emsXOn(env.M)) { e.life = age; return; }
    if (typeof MatrixView !== 'undefined' && MatrixView.active && MatrixView.active()) return;
    const f = env.M.cine.f + (env.alpha || 0), k = emsXu(f, 14, 60) * (1 - emsXu(f, EMS_X.out - 4, EMS_X.out + 14)), hole = emsXHole(f), cy = -262, spin = f * 0.04 * (1 - 0.6 * emsXCalm(f));
    if (k <= 0.01) return;
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#1f2836'; ctx.fillRect(e.cx - 1800, -1500, 3600, 1560);
    for (let a = 0; a < 5; a++) for (let j = 0; j < 4; j++) {
      const P = []; for (let i = 0; i <= 24; i++) { const u = i / 24, th = spin * (1.3 - j * 0.16) + a / 5 * TAU + j * 0.9 + u * 2.1, r = EMS_X_SKY * (0.95 + j * 0.62 + u * 0.8); P.push([e.cx + Math.cos(th) * r, cy + Math.sin(th) * r]); }
      emsStrip(ctx, P, emsTaper(17 + j * 12), (a + j) % 3 ? EMS_FX.mid : EMS_FX.pale, 4);
    }
    const r = EMS_X_SKY * hole;
    if (r > 2) for (const [q, c] of [[1.05, EMS_FX.ink], [1, '#8fd0ea'], [0.86, '#bfe6f4'], [0.6, '#e9f8fb']]) { ctx.fillStyle = c; circle(ctx, e.cx, cy, r * q); ctx.fill(); }
    ctx.restore();
  },
};
// por cima: no silêncio, quatro ciscos parados no ar; no fim, a chuva fina que sobra
FXD.emsXFrente = {
  layer: 'front', life: 9,
  draw(ctx, e, age, env) {
    if (!emsXOn(env.M)) { e.life = age; return; }
    const f = env.M.cine.f + (env.alpha || 0), c = emsXCalm(f);
    if (c > 0.02) { ctx.save(); ctx.globalAlpha = c; for (let i = 0; i < 9; i++) { const x = e.cx + Math.sin(i * 2.4) * 190, y = -262 + Math.cos(i * 1.7) * 150 + Math.sin(f * 0.02 + i) * 7; emsRock2(ctx, x, y, 3 + i % 3 * 2, f * 0.01 + i, 40 + i); } ctx.restore(); }
  },
};

Object.assign(FXP.moves, {
  emsXCallFx(F, view) {
    Sound.sfx('emsInhale', 1, { pitch: 0.7 }); Sound.sfx('emsHush', 0.8);
    Effects.spawn('emsInhale', { follow: () => (view && view.S ? [view.S.neck[0], view.S.neck[1] + 34] : [F.x, F.y - 110]), r: 330, n: 12, w: 6, hole: 0.34, life: 0.5 });
    emsSpawnEye([F.x, F.y - 108], 230, { w: 12, sx: 1, life: 0.6 });
  },
  emsXOpenFx(F) { emsSpawnGust([F.x + F.face * 30, F.y - 100], F.face, 190, 4, { w: 12, gap: 34, curl: 20, life: 0.36 }); emsSpawnRoll(F.x, 220, 0, { n: 8, size: 24 }); Sound.sfx('emsBurst', 0.9); Camera.shake(9, 0.25); },
});
Object.assign(FXP.events, {
  emsXSetup(e) {
    Effects.spawn('emsXTraco', { p: [e.cx, 0], cx: e.cx }); Effects.spawn('emsXFrente', { p: [e.cx, 0], cx: e.cx });
    if (typeof MatrixView !== 'undefined' && MatrixView.fx) MatrixView.fx('emsXCena', { x: e.cx, y: 0, z: 0, side: e.side, lvl: e.lvl });
  },
});
Object.assign(Supreme.extra, {
  emsXGrow() { Sound.sfx('emsStorm', 1); if (typeof Music !== 'undefined') Music.duck(0.35, 0.6); Camera.shake(6, 0.6); if (emsK4()) Kairos.grade({ sat: 0.9, tint: [0.92, 0.97, 1.08], contrast: 1.08 }, 4, 0.4); },
  emsXEnter() { Sound.sfx('emsStorm', 1.1, { pitch: 1.25 }); Sound.sfx('emsCrackle', 0.8); Camera.shake(12, 0.8); },
  // o silêncio: tudo cala de uma vez
  emsXEye() { Sound.sfx('emsHush', 1.2); if (typeof Music !== 'undefined') Music.duck(0.04, 0.25); if (emsK4()) Kairos.grade({ sat: 0.96, tint: [1, 1.01, 1.03], contrast: 1 }, 3, 0.5); },
  emsXTouch() { if (emsK4()) Kairos.impactFrame(2, { ink: [11, 16, 22], paper: [233, 248, 251] }); },
  emsXClose() { Sound.sfx('emsStorm', 1.2, { pitch: 1.5 }); Sound.sfx('emsCrackle', 1); if (typeof Music !== 'undefined') Music.duck(0.4, 0.3); Camera.shake(12, 0.5); },
  emsXOut(e, G, A) { Sound.sfx('emsBurst', 1.2); ScreenFX.doFlash(0.3, '220,233,242'); Camera.shake(14, 0.4); emsSpawnRoll(A.x, 300, 0, { n: 9, size: 28 }); },
  emsXFall(e, G, A) { const D = G.M.fighters[1 - A.slot]; if (typeof Music !== 'undefined') Music.duck(1, 1.4); if (emsK4()) { Kairos.shot('final', { dir: A.face }); Kairos.impactFrame(3, { ink: [11, 16, 22], paper: [255, 233, 168] }); Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8); } emsSpawnRoll(D.x, 260, 0, { n: 9, size: 30 }); emsSpawnChips([D.x, -20], 14, -90, { size: 15, v: 760, spread: 140, life: 0.9 }); emsSpawnEye([D.x, -8], 260, { sx: 1, w: 16, life: 0.6 }); },
});
