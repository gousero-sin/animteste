// Roux: o supremo A GALERIA (só apresentação; posições e danos estão em CINE.ruxGaleria, moves/roux-special.js).
// Uma moldura se abre em volta do rival e o palco vira um corredor de museu sem fim, em perspectiva de verdade: paredes de
// vinho, tapete, lustres e as máscaras do elenco penduradas. As três guardadas acendem lá no fundo, saem da parede e viram os
// deuses inteiros: o corpo, a roupa e o golpe de cada dono são os dele, desenhados pela vista dele. Roux aplaude, mostra a
// última máscara, a do rival, e quem dá o golpe final é o próprio rival. A moldura fecha.
'use strict';

// de onde sai cada um: [x na parede (vezes o lado), altura da máscara, profundidade] e onde ele bate (x em relação ao rival)
const RUX_G_FROM = [[-560, 210, -1500], [560, 230, -2000], [-560, 250, -2500], [0, 300, -3300]];
const RUX_G_SPOT = [-104, 104, -112, -124];
const RUX_G_RISE = 6, RUX_G_HIT = 24, RUX_G_OUT = 46, RUX_G_LAST = RUX_X_FINAL - 24;
const RUX_GX = { on: false, slot: 0, cx: 0, side: 1, cast: [], gods: [], hall: null };
const ruxGOn = M => !!(M && M.cine && M.cine.id === 'ruxGaleria');
const ruxGStart = k => (k < 3 ? RUX_X_GODS[k] : RUX_G_LAST);
const ruxGOpen = f => Ease.o(clamp((f - 4) / 18, 0, 1)) * (1 - Ease.i2(clamp((f - 244) / 22, 0, 1)));

// ---------- os deuses ----------
// onde está o deus k no quadro q dele: parede → voo → golpe → fica → some
function ruxGodAt(k, q) {
  const w = RUX_G_FROM[k], s = RUX_GX.side, x1 = RUX_G_SPOT[k] * s, u = Ease.i2(clamp((q - RUX_G_RISE) / (RUX_G_HIT - RUX_G_RISE - 3), 0, 1)), back = Ease.o(clamp((q - 38) / 10, 0, 1));
  return { x: RUX_GX.cx + lerp(w[0] * s, x1, u) + Math.sign(x1) * back * 26, y: lerp(-w[1] + 90, 0, Ease.i2(u)), z: lerp(w[2], 0, u), a: Ease.o(clamp((q - 3) / 5, 0, 1)) * (1 - clamp((q - 40) / 6, 0, 1)) };
}
function ruxGodMake(k) {
  const [char, mv] = RUX_GX.cast[k] || [], C = CHARS[char];
  if (!C || typeof makeFighterView === 'undefined') return null;
  const m = C.moves[mv] || C.moves.SN, name = m && (m.animId || m.anim), anim = typeof name === 'string' && C.anims[name] ? name : 'idle';
  const F = { char, slot: RUX_GX.slot, x: RUX_GX.cx, y: 0, vx: 0, vy: 0, face: RUX_GX.side, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0, hp: 1 };
  const view = makeFighterView(F, RUX_GX.slot); view.outline = null;
  return { F, view, anim, len: anim === 'idle' ? 1 : C.anims[anim].len || 40, s: m && m.s ? Math.min(m.s, 26) : 10, last: -1, acc: ruxAccent(char) };
}
function ruxGodTick(g, k, q) {
  const F = g.F, p = ruxGodAt(k, q), af = q - RUX_G_HIT + g.s, on = q > RUX_G_RISE - 2 && af >= 0, name = on ? g.anim : 'idle';
  if (F.anim !== name) { F.aseq++; F.anim = name; }
  // segura a pose do golpe no segundo acerto, em vez de voltar à guarda no meio
  F.af = on ? Math.min(af > g.s + 6 ? g.s + 6 + (af - g.s - 6) * 0.45 : af, g.len - 1) : 0;
  F.vx = (p.x - F.x) / DT * 0.25; F.x = p.x; F.y = p.y; F.face = Math.sign(RUX_GX.cx - p.x) || RUX_GX.side;
  g.view.step(F, false); g.p = p;
}
function ruxGodDraw(ctx, k, f, env) {
  const q = Math.floor(f) - ruxGStart(k);
  if (q < 0 || q > RUX_G_OUT || RUX_GX.gods[k] === false) return;
  try {
    let g = RUX_GX.gods[k];
    if (!g) { g = ruxGodMake(k); RUX_GX.gods[k] = g || false; if (!g) return; g.last = q - 1; }
    for (let i = Math.max(g.last + 1, q - 8); i <= q; i++) ruxGodTick(g, k, i);
    g.last = q;
    const p = g.p;
    if (p.a < 0.02) return;
    mxAtDepth(ctx, env.V, env.cam, { mxZ: Math.min(-0.01, p.z) }, () => {
      const c = [p.x, p.y - 100], R = 190, gl = ctx.createRadialGradient(c[0], c[1], 20, c[0], c[1], R), acc = g.acc.join(',');
      ctx.save(); ctx.globalAlpha = p.a; ctx.globalCompositeOperation = 'lighter'; gl.addColorStop(0, `rgba(${acc},0.6)`); gl.addColorStop(1, `rgba(${acc},0)`); ctx.fillStyle = gl; circle(ctx, c[0], c[1], R); ctx.fill(); ctx.restore();
      drawFighter(ctx, g.view, g.view.S, { time: env.time, frame: g.view.t, alpha: 1, M: null });
    });
  } catch (err) { RUX_GX.gods[k] = false; console.warn('A Galeria: um deus saiu de cena', err); }
}
FXD.ruxGods = {
  layer: 'mid0', life: 9,
  draw(ctx, e, age, env) { if (!ruxGOn(env.M)) { e.life = age; return; } const f = env.M.cine.f; for (let k = 0; k < 4; k++) ruxGodDraw(ctx, k, f, env); },
};
FXD.ruxGods1 = Object.assign({}, FXD.ruxGods, { layer: 'mid1' });

// ---------- o corredor em 3D ----------
const RUX_HALL = { w: 620, h: 780, z0: -90, z1: -5600, step: 500, n: 6 };
// a luz morre com a distância: o corredor não tem fim, só escuro
const ruxHallDim = z => 0.05 + 0.95 * Math.max(0, 1 - (RUX_HALL.z0 - z) / 4300) ** 1.5;
function ruxHallGeo(T) {
  const H = RUX_HALL, seg = 560, wine = [0.27, 0.04, 0.1], dark = [0.12, 0.022, 0.06], red = [0.62, 0.05, 0.12], gold = [0.72, 0.53, 0.24], parts = [];
  const box = (sx, sy, sz, at, c, dim) => parts.push({ g: new T.BoxGeometry(sx, sy, sz), at, c: dim ? (x, y, z) => { const d = ruxHallDim(at[2] + z); return [c[0] * d, c[1] * d, c[2] * d]; } : c });
  for (let i = 0; i < 10; i++) {
    const z = H.z0 - seg * (i + 0.5), L = seg + 1;
    box(H.w * 2, 4, L, [0, -3, z], dark, 1); box(330, 4, L, [0, 0, z], red, 1); box(H.w * 2, 4, L, [0, H.h, z], dark, 1);
    for (const s of [-1, 1]) { box(12, 5, L, [s * 150, 1, z], gold, 1); box(6, H.h, L, [s * (H.w + 3), H.h / 2, z], wine, 1); box(14, 20, L, [s * (H.w - 6), 96, z], gold, 1); box(20, 60, L, [s * (H.w - 8), 30, z], dark, 1); box(30, 30, L, [s * (H.w - 12), H.h - 16, z], gold, 1); }
  }
  box(H.w * 2, H.h, 6, [0, H.h / 2, H.z1], [0.012, 0.003, 0.008]);
  // o degrau da frente: a borda do palco vira a soleira da moldura
  box(H.w * 2 + 900, 700, 4, [0, -352, -8], dark); box(H.w * 2 + 900, 9, 6, [0, -5, -7], gold); box(330, 700, 5, [0, -352, -7], [0.42, 0.035, 0.09]);
  for (let i = 0; i < 11; i++) { const z = H.z0 - 60 - i * H.step; for (const s of [-1, 1]) { box(36, H.h, 44, [s * (H.w - 14), H.h / 2, z], [0.38, 0.06, 0.13], 1); box(46, 20, 54, [s * (H.w - 16), H.h - 70, z], gold, 1); } box(H.w * 2, 28, 34, [0, H.h - 12, z], [0.38, 0.06, 0.13], 1); }
  return ruxMerge(T, parts);
}
function ruxHallMasks(cast) {
  const all = (typeof ROSTER_ORDER !== 'undefined' ? ROSTER_ORDER : Object.keys(CHARS)).filter(id => CHARS[id] && id !== 'roux' && !cast.includes(id));
  return Array.from({ length: RUX_HALL.n }, (_, i) => all[(i * 7 + cast.join('').length * 3) % all.length]);
}
mxFx('ruxSala', {
  life: 9,
  build(K, o) {
    const T = K.T, g = K.group(), H = RUX_HALL, m = new T.Mesh(K.geo('ruxHall', ruxHallGeo), K.toonVC()); m.frustumCulled = false; g.add(m);
    // o arco de ouro que abre na frente de tudo
    const arch = ruxToon(K, T2 => ruxFrameParts(T2, H.w + 26, H.h / 2 + 14, 52, { depth: 40 }), 'ruxFrame|arco', 4); g.add(arch); arch.position.set(0, H.h / 2, H.z0 + 30);
    // as máscaras penduradas: as do elenco dormem; as três do elenco da cena acendem na hora de sair
    const hang = ruxHallMasks(o.cast.map(q => q[0])).map((id, i) => { const s = i % 2 ? 1 : -1, q = ruxMask3D(K, id, { parent: g, framed: true, ink: false, glyph: false }); q.position.set(s * (H.w - 50), 330, H.z0 - 310 - i * 330); q.rotation.y = -s * 1.12; q.scale.setScalar(92); return q; });
    const gods = o.cast.slice(0, 3).map((c, k) => { const w = RUX_G_FROM[k], q = ruxMask3D(K, c[0], { parent: g, framed: true, ink: 3 }); q.position.set(w[0] * o.side, w[1] + 90, w[2]); q.rotation.y = -Math.sign(w[0] * o.side) * 0.75; q.scale.setScalar(120); return q; });
    const lamps = [0, 1, 2, 3].map(i => K.glow(0xffc878, 330, { opacity: 0.7, parent: g, at: [0, H.h - 150, H.z0 - 420 - i * 900] }));
    // a moldura que prende o rival
    const cage = ruxBigFrame(K, 62, 112, 12, 'prisao'); g.add(cage); cage.position.set(0, 160, -24);
    return { g, hang, gods, lamps, cage };
  },
  step(st, u, c, o) {
    const M = c.M; if (!ruxGOn(M)) { st.g.visible = false; if (RUX_GX.hall) RUX_GX.hall.life = 0; return; }
    const f = M.cine.f, k = ruxGOpen(f), D = M.fighters[1 - M.cine.a], y = 150 * (1 - k);
    st.g.visible = k > 0.01; st.g.position.set(0, y, 0); st.g.scale.set(Math.max(0.001, k), Math.max(0.001, k), Math.max(0.001, k));
    st.gods.forEach((m, i) => { const q = f - RUX_X_GODS[i], s = q < 0 ? 1 : 1 + Math.sin(clamp(q / 8, 0, 1) * Math.PI) * 0.5; m.visible = q < 7; m.scale.setScalar(120 * s); m.position.z = RUX_G_FROM[i][2] + clamp(q, 0, 8) * 20; });
    const hit = f >= RUX_X_FINAL; st.cage.visible = f > 10 && !hit; st.cage.rotation.y = Math.sin(f * 0.08) * 0.16; st.cage.position.x = (D.x - o.x) * 0.8;
    st.lamps.forEach((l, i) => l.scale.setScalar(330 * (0.9 + 0.1 * Math.sin(f * 0.3 + i * 2))));
  },
});
// a última máscara: nasce na mão dele, gira para a plateia, cresce e some no fundo do corredor, de onde o rival volta
mxFx('ruxUltima', {
  life: 0.4,
  build(K, o) { return { m: ruxMask3D(K, o.c, { framed: true, ink: 3 }), glow: K.glow(0xffd0a0, 10, { layer: 'back' }) }; },
  step(st, u, c, o) {
    const v = c.G && c.G.views[o.slot], h = v && v.S ? v.S.hF : [o.x, o.y], out = Ease.i2(clamp((u - 0.62) / 0.38, 0, 1)), k = Ease.back(clamp(u / 0.2, 0, 1));
    st.m.parent.position.set(0, 0, 0); st.m.position.set(lerp(h[0], o.cx, out), lerp(-h[1] + 46, 330, out), lerp(30, -2600, out)); st.m.rotation.set(0, (1 - clamp(u / 0.3, 0, 1)) * 7, 0); st.m.scale.setScalar(Math.max(0.01, 34 * k * (1 + out * 5)));
    st.glow.position.copy(st.m.position); st.glow.position.z -= 30; st.glow.scale.setScalar(150 * k + 1);
  },
});
// sem WebGL: o mesmo corredor em traço, com as molduras em perspectiva
FXD.ruxHall2D = {
  layer: 'back', life: 9,
  draw(ctx, e, age, env) {
    const M = env.M; if (!ruxGOn(M)) { e.life = age; return; }
    if (typeof MatrixView !== 'undefined' && MatrixView.active()) return;
    const f = M.cine.f, k = ruxGOpen(f), H = RUX_HALL, d = 900, at = (x, y, z) => { const p = d / (d - z); return [RUX_GX.cx + x * p * k, -150 + (y + 150) * p * k]; };
    if (k < 0.01) return;
    const quad = (P, c, l) => ruxShape(ctx, P, c, l || null, 2);
    quad([at(-H.w, -H.h, 0), at(H.w, -H.h, 0), at(H.w, 0, 0), at(-H.w, 0, 0)], '#1c0812', `rgb(${RUX_FX_GOLD})`);
    for (const s of [-1, 1]) quad([at(s * H.w, -H.h, 0), at(s * H.w, -H.h, -5000), at(s * H.w, 0, -5000), at(s * H.w, 0, 0)], '#3a0a17');
    quad([at(-165, 0, 0), at(165, 0, 0), at(165, 0, -5000), at(-165, 0, -5000)], `rgb(${RUX_FX_RED})`);
    for (let i = 7; i >= 0; i--) for (const s of [-1, 1]) { const z = -200 - i * 480; quad([at(s * H.w, -480, z), at(s * H.w, -480, z - 220), at(s * H.w, -190, z - 220), at(s * H.w, -190, z)], '#120509', `rgb(${RUX_FX_GOLD})`); }
    RUX_GX.cast.slice(0, 3).forEach((c, i) => { if (f > RUX_X_GODS[i] + 6) return; const w = RUX_G_FROM[i], p = at(w[0] * RUX_GX.side, -w[1] - 60, w[2]); ctx.save(); ctx.translate(p[0], p[1]); const s = 110 * d / (d - w[2]); ctx.scale(s, s); ruxFace2D(ctx, ruxRecipe(c[0]), 1); ctx.restore(); });
  },
};

// ---------- impactos e eventos ----------
Object.assign(FXP.hitTypes, {
  // o golpe de um deus: na cor dele
  ruxGod: (x, y, dir, big, dmg) => {
    const k = RUX_GX.k || 0, acc = ruxAccent((RUX_GX.cast[k] || ['tide'])[0]).join(',');
    ruxHitCore(x, y, dir, dmg + 30, 1.5 + big * 0.4, 1, acc); Effects.spawn('ring', { p: [x, y], r0: 16, r1: 190 + big * 80, w: 9, color: acc, life: 0.3 });
    if (big) { ruxSnapAt(x, y, 66, { w: 7 }); ruxChipsAt(x, y, 12, dir > 0 ? -30 : 210, 640); ruxFlash(x, y, acc.split(',').map(Number), 1.3, 0.3); if (ruxK4()) Kairos.impactFrame(2, { ink: [19, 10, 16], paper: [255, 240, 232] }); }
  },
  // o golpe final: a moldura inteira estoura
  ruxXFinal: (x, y, dir, big, dmg) => {
    ruxHitCore(x, y, dir, dmg, 2.2, 2); ScreenFX.doFlash(0.28, '255,238,224');
    for (let i = 0; i < 3; i++) ruxSnapAt(x, y, 70 + i * 62, { w: 8 - i * 2, rot: (i - 1) * 0.2, life: 0.4 + i * 0.12, tall: 1.4 });
    const c = (RUX_GX.cast[3] || ['tide'])[0]; ruxTalonsAt(x, y, dir, 170, dir * 0.4, { w: 15, life: 0.36 }); ruxBreakAt(x, y, c, 26); ruxChipsAt(x, y, 22, -90, 820, 320);
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 430, w: 12, color: RUX_FX_GOLD, life: 0.42 }); Camera.shake(17, 0.45);
    if (ruxK4()) { Kairos.shot('final', { dir }); Kairos.bloom(0.5, 0.5); }
  },
});
Object.assign(FXP.moves, {
  ruxXCallFx(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 210, n: 26, color: RUX_FX_GOLD }); Camera.shake(3, 0.15); },
  ruxXThrowFx(F, view) { ruxSnapAt(view.S.hF[0] + F.face * 80, F.y - 98, 58, { tall: 1.6, w: 9, life: 0.3 }); Effects.spawn('ruxCape', { slot: F.slot, dir: F.face, life: 0.36 }); },
});
FXP.events.ruxXSetup = (e, G2) => {
  Object.assign(RUX_GX, { slot: e.slot, cx: e.cx, side: e.side, cast: e.cast, gods: [], k: 0 });
  // o rival na frente dos deuses, os deuses na frente do Roux
  G2.drawOrder = [e.slot, 1 - e.slot];
  Effects.spawn('ruxHall2D', {}); Effects.spawn(e.slot ? 'ruxGods1' : 'ruxGods', {});
  RUX_GX.hall = ruxFx3('ruxSala', { x: e.cx, y: 0, z: 0, cast: e.cast, side: e.side });
};
Object.assign(Supreme.extra, {
  ruxXOpen() { if (typeof Music !== 'undefined') Music.duck(0.3, 0.8); Sound.sfx('ruxHall', 1); if (ruxK4()) Kairos.grade({ sat: 1.06, tint: [1.06, 0.97, 0.96], contrast: 1.06 }, 4, 0.4); },
  ruxXGod(e) { const k = e.o.k, c = RUX_GX.cast[k]; RUX_GX.k = k; Sound.sfx('ruxWear', 1, { pitch: 0.75 + k * 0.12 }); if (c) ruxTag(RUX_GX.cx - RUX_GX.side * 20, -238, ruxOwnName(c[0]).toUpperCase(), { size: 34, life: 0.8, paper: '#2a0d18', color: '#ffd9df' }); },
  // cada pancada toca também o som do golpe do dono
  ruxXStrike(e) {
    const c = RUX_GX.cast[e.o.k], mv = c && CHARS[c[0]] && CHARS[c[0]].moves[c[1]], h = mv && mv.hits && mv.hits[0];
    if (h && typeof h.sfx === 'string' && SFX[h.sfx]) Sound.sfx(h.sfx, 0.9);
    if (e.o.i === 1 && c) { const p = ruxGodAt(e.o.k, 40); ruxBreakAt(p.x, p.y - 150, c[0], 12); }
  },
  ruxXClap(e, G2) { const v = G2.views[RUX_GX.slot], h = v && v.S ? v.S.hF : [RUX_GX.cx, -120]; Sound.sfx('ruxClap', 1.1); Effects.spawn('ring', { p: [h[0], h[1]], r0: 6, r1: 96, w: 5, color: RUX_FX_GOLD, life: 0.22 }); },
  ruxXMask(e, G2) {
    const c = RUX_GX.cast[3], v = G2.views[RUX_GX.slot], h = v && v.S ? v.S.hF : [RUX_GX.cx, -140]; RUX_GX.k = 3; if (!c) return;
    ruxFx3('ruxUltima', { x: 0, y: 0, c: c[0], slot: RUX_GX.slot, cx: RUX_GX.cx }); Sound.sfx('ruxSteal', 1.1, { pitch: 0.7 }); ruxTag(h[0] + RUX_GX.side * 40, h[1] + 62, 'E AGORA, VOCÊ', { size: 26, life: 0.7 });
  },
});
