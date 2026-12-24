// Holy: o supremo O CÉU ABRE OS OLHOS (só apresentação; posições e danos em CINE.bhCeu, moves/holy-special.js).
// As três rodas saem do peito uma por uma, crescem e atravessam o rival (os três cortes); depois sobem, uma dentro da outra, e
// se viram de frente para a câmera como um túnel de aros. No meio delas o céu rasga e uma PÁLPEBRA do tamanho do palco se
// levanta. O olho procura, acha o rival, a íris afunda e vira buraco negro com disco; o rival é esticado para dentro. Tudo
// fica preto e mudo. A pálpebra fecha, ele despenca do alto e as rodas descem em volta dele.
'use strict';

const BH_SKY_Z = -780, BH_SKY_R = 335;
const bhXOn = M => M && M.cine && M.cine.id === 'bhCeu';
const bhSpan = (f, a, b) => clamp((f - a) / (b - a), 0, 1);

// ---------- o olho em 3D ----------
function bhSkyBuild(K, root) {
  const g = K.group({ parent: root }), T = K.T, eye = K.eyes([{ at: [0, 0, 0], scale: BH_SKY_R, lid: 1 }], { iris: 0x3f7fd9, skin: 0xb07f2e, white: 0xfbf2e0, parent: g });
  // a moldura: aro grosso de ouro e cílios em lâmina, em leque de olho (compridos em cima, curtos embaixo)
  const frame = K.solid(K.geo('bhCeuAro', T2 => new T2.TorusGeometry(BH_SKY_R * 1.05, 17, 10, 96)), BH_GOLD3, { ink: 4, inkColor: 0x140d08, emissive: 0x5a3206, emissiveI: 0.5, parent: g });
  const lash = []; for (let i = 0; i < 40; i++) { const a = (i + 0.5) / 40 * Math.PI * 2, up = Math.max(0, Math.sin(a)), L = 80 + up * 130 + (i % 2) * 34, r = BH_SKY_R * 1.08 + L / 2; lash.push({ at: [Math.cos(a) * r, Math.sin(a) * r, -10], rot: [0, 0, a - Math.PI / 2], scale: [15, L, 7] }); }
  const lashes = K.many(K.geo('bhCilio', T2 => new T2.ConeGeometry(1, 1, 4)), 0xefe7da, lash, { ink: 3, inkColor: 0x140d08, parent: g });
  lashes.traverse(o => { o.frustumCulled = false; });
  const hole = K.hole(1, 0xff8a3a, { hot:  0xffc27a, tilt: 0.3, roll: -0.25, parent: g }); hole.obj.position.z = BH_SKY_R + 14;
  g.traverse(o => { o.layers.enableAll(); }); // criado depois do build do corpo: entra nas duas passadas
  g.visible = false;
  return { g, eye, frame, lashes, hole, lid: 1, x: 0, y: 0 };
}
function bhSkyOff(st) { st.skyO.g.visible = false; if (st.skyUsed) { st.skyUsed = false; for (const w of st.w) w.was = w.now = null; } }
// a pálpebra por quadro: abre com um solavanco, arregala ao achar o rival, fecha de uma vez
const bhSkyLid = f => (f < BH_X_OPEN ? 1 : f < BH_X_OPEN + 22 ? 1 - 0.86 * Ease.o(bhSpan(f, BH_X_OPEN, BH_X_OPEN + 22)) : f < BH_X_SEE ? 0.14 : f < BH_X_DARK ? 0.14 * (1 - bhSpan(f, BH_X_SEE, BH_X_SEE + 6)) : bhSpan(f, BH_X_SHUT - 2, BH_X_SHUT + 5));
function bhSkyLook(f, A) {
  const scan = bhSpan(f, BH_X_OPEN + 8, BH_X_SEE), see = bhSpan(f, BH_X_SEE, BH_X_SEE + 5), s = A.face;
  return [lerp(Math.sin(scan * Math.PI * 2) * 0.62 * s, 0, see), lerp(-0.1 - 0.2 * Math.sin(scan * Math.PI), -0.62, see) * (1 - bhSpan(f, BH_X_PULL, BH_X_PULL + 14))];
}
function bhSkyStep(st, F, c, cine) { const o = st.sky(); st.skyUsed = true; o.lid = bhSkyLid(cine.f); st.t += c.dt; for (const w of st.w) { w.k += (1 - w.k) * 0.2; } }
// onde cada roda está no quadro f: { x, y, z, s, q }
function bhSkyWheel(T, i, f, A, D, cx, S) {
  const cut = BH_X_CUTS[i][0], hx = (S.neck[0] + S.hip[0]) / 2, hy = (S.neck[1] + S.hip[1]) / 2, E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
  const out = Ease.o(bhSpan(f, cut - 14, cut + 2)), up = Ease.i2(bhSpan(f, cut + 4, 92 + i * 3)), end = Ease.i2(bhSpan(f, BH_X_FINAL - 16, BH_X_FINAL + 4)), home = Ease.sine(bhSpan(f, 250, 280));
  const p0 = [hx, hy, 0], p1 = [cx, D.y - 90, 0], p2 = [cx, BH_X_CY, BH_SKY_Z + 60 + i * 26], p3 = [cx, -104, 0], L3 = (a, b, u) => a.map((v, k) => lerp(v, b[k], u));
  let p = L3(L3(p0, p1, out), p2, up), s = lerp(lerp(1, 1.5 - i * 0.12, out), (BH_SKY_R * (1.55 + i * 0.42)) / BH_R[i], up);
  s *= 1 + 0.05 * Math.sin(f * 0.08 + i * 2) * up;
  const q = E(BH_FI[i], 0, -(20 + i * 50) * DEG * A.face).slerp(E(1.25 - i * 0.3, 0.3 * (i - 1), (f - cut) * 0.16), out).slerp(E(0, 0, 0), up);
  if (end > 0) { p = L3(p, p3, end); s = lerp(s, 1.05, end); q.slerp(E([1.35, 1.1, 1.5][i], [0.3, -0.35, 0][i], 0), end); }
  if (home > 0) { p = L3(p, p0, home); s = lerp(s, 1, home); q.slerp(E(BH_FI[i], 0, 0), home); }
  return { p, s, q };
}
function bhSkyPose(st, F, S, c) {
  const M = c.M, f = st.cine.f + (c.alpha || 0), A = F, D = M.fighters[1 - F.slot], cx = A.bhX0 !== undefined ? A.bhX0 : D.x, T = st.K.T, o = st.sky(), look = bhSkyLook(f, A), v = new T.Vector3();
  for (let i = 0; i < 3; i++) {
    const w = st.w[i], P = bhSkyWheel(T, i, f, A, D, cx, S), tun = bhSpan(f, 92, BH_X_PULL), hide = f >= BH_X_DARK + 4 && f < BH_X_SHUT;
    w.spin += (i === 1 ? -1 : 1) * (0.011 + 0.02 * tun + 0.05 * bhSpan(f, BH_X_PULL, BH_X_DARK)) * (f > BH_X_FINAL ? 0.6 : 1);
    v.set(P.p[0], -P.p[1], P.p[2]); w.rig.show(!hide); w.rig.put(v, P.q, P.s, w.spin, 1, f < 92 || f > BH_X_FINAL ? st.look : look, (j, a) => bhLid(st, i, j, a));
  }
  const on = f >= BH_X_OPEN - 6 && f < BH_X_FINAL - 4 && !(f >= BH_X_DARK + 4 && f < BH_X_SHUT);
  o.g.visible = on; if (!on) return;
  const grow = Ease.o(bhSpan(f, BH_X_OPEN - 6, BH_X_OPEN + 12)), gone = Ease.i2(bhSpan(f, BH_X_SHUT + 4, BH_X_FINAL - 4)), jolt = bhSpan(f, BH_X_SEE, BH_X_SEE + 3) * (1 - bhSpan(f, BH_X_SEE + 3, BH_X_SEE + 14));
  o.g.position.set(cx, -BH_X_CY, BH_SKY_Z); o.g.scale.set((1 + jolt * 0.05) * (1 - gone * 0.5), Math.max(0.02, grow * (1 + jolt * 0.09) * (1 - gone)), 1);
  o.eye.lid(0, bhSkyLid(f)); o.eye.look(look[0], look[1]); o.frame.rotation.z = f * 0.004; 
  // a íris afunda: o buraco nasce no lugar da pupila e toma o olho
  const h = Ease.o(bhSpan(f, BH_X_PULL - 8, BH_X_PULL + 22)) * (1 - bhSpan(f, BH_X_SHUT - 2, BH_X_SHUT + 3)), big = 1 + 0.9 * Ease.i2(bhSpan(f, BH_X_PULL + 22, BH_X_DARK));
  o.hole.obj.scale.setScalar(Math.max(0.01, BH_SKY_R * 1.9 * h * big)); o.hole.obj.visible = h > 0.01; o.hole.u.roll.value = -0.25 + f * 0.006;
}

// ---------- 2D: a noite, o rasgo, o puxão e o escuro ----------
FXD.bhXSky = {
  layer: 'back', life: 9,
  step(e, age, env) { const M = env.M; if (bhXOn(M)) e.f = M.cine.f; else { e.out = (e.out || 0) + 1; if (e.out > 14) e.life = age; } },
  draw(ctx, e, age, env) {
    const f = (e.f || 0) + (env.alpha || 0), k = bhSpan(f, 4, 34) * (1 - bhSpan(f, BH_X_FINAL - 2, BH_X_FINAL + 26)); if (k <= 0.01) return;
    ctx.save(); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, -1200, 0, 60); g.addColorStop(0, '#07040f'); g.addColorStop(0.62, '#1a0f33'); g.addColorStop(0.9, '#4a2348'); g.addColorStop(1, '#8a4630'); ctx.fillStyle = g; ctx.fillRect(e.cx - 2600, -2200, 5200, 2260);
    // raios chapados que saem do olho
    const ray = bhSpan(f, BH_X_OPEN - 4, BH_X_OPEN + 20) * (1 - bhSpan(f, BH_X_PULL, BH_X_PULL + 20)); if (ray > 0) { ctx.fillStyle = 'rgba(255,196,96,0.17)'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + f * 0.004, b = 0.09 + (i % 3) * 0.03; ctx.beginPath(); ctx.moveTo(e.cx, e.cy); ctx.lineTo(e.cx + Math.cos(a - b) * 2200 * ray, e.cy + Math.sin(a - b) * 2200 * ray); ctx.lineTo(e.cx + Math.cos(a + b) * 2200 * ray, e.cy + Math.sin(a + b) * 2200 * ray); ctx.closePath(); ctx.fill(); } }
    // o céu racha como louça antes de abrir
    const cr = f < BH_X_DARK ? Ease.o(bhSpan(f, 84, BH_X_OPEN + 4)) : 0; if (cr > 0) {
      const rr = rng(77); ctx.lineJoin = 'miter';
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + (rr() - 0.5) * 0.24, L = (420 + rr() * 520) * cr, P = [[e.cx, e.cy]]; for (let j = 1; j <= 5; j++) { const q = a + (rr() - 0.5) * 0.3, r = L * j / 5; P.push([e.cx + Math.cos(q) * r * 1.25, e.cy + Math.sin(q) * r]); } const b = bhBand(P, [20, 17, 13, 9, 5, 0.6]); poly(ctx, b.out); ctx.closePath(); ctx.fillStyle = '#f7c06a'; ctx.fill(); ctx.strokeStyle = BH_FX_INK; ctx.lineWidth = 5; ctx.stroke(); }
    }
    // sem WebGL: o olho em traço, para o golpe continuar legível
    if (!bhM3() && f >= BH_X_OPEN - 6 && f < BH_X_FINAL - 4) bhSkyEye2D(ctx, e, f);
    ctx.restore();
  },
};
function bhSkyEye2D(ctx, e, f) {
  const R = 270, h = R * 1.7 * (1 - bhSkyLid(f)), q = bhSpan(f, BH_X_PULL - 8, BH_X_PULL + 22); ctx.save(); ctx.translate(e.cx, e.cy);
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = BH_FX_INK; ctx.lineWidth = 26; circle(ctx, 0, 0, R * (1.3 + i * 0.3)); ctx.stroke(); ctx.strokeStyle = BH_C.gold; ctx.lineWidth = 16; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-R * 1.1, 0); ctx.quadraticCurveTo(0, -h, R * 1.1, 0); ctx.quadraticCurveTo(0, h, -R * 1.1, 0); ctx.closePath(); ctx.fillStyle = '#fbf2e0'; ctx.fill(); ctx.strokeStyle = BH_FX_INK; ctx.lineWidth = 12; ctx.stroke(); ctx.clip();
  ctx.fillStyle = q > 0 ? BH_C.disk : BH_C.iris; circle(ctx, 0, 20 * (1 - q), R * (0.42 + q * 0.4)); ctx.fill(); ctx.fillStyle = BH_FX_INK; circle(ctx, 0, 20 * (1 - q), R * (0.2 + q * 0.46)); ctx.fill(); ctx.restore();
}
FXD.bhXFront = {
  layer: 'front', life: 9,
  step(e, age, env) { if (!bhXOn(env.M)) e.life = age; },
  draw(ctx, e, age, env) {
    const M = env.M; if (!bhXOn(M)) return;
    const f = M.cine.f + (env.alpha || 0), D = M.fighters[1 - M.cine.a], pull = bhSpan(f, BH_X_PULL, BH_X_DARK); ctx.lineCap = 'round';
    // o rival esticado: fitas da cor do disco sobem dele para o olho
    if (pull > 0 && f < BH_X_DARK) { const rr = rng(31); for (let i = 0; i < 16; i++) { const o = (rr() - 0.5) * 150, u = (f * 0.05 + rr()) % 1, y0 = D.y - 30 - rr() * 130, a = lerp(y0, e.cy, u), b = lerp(y0, e.cy, Math.min(1, u + 0.2)), xa = lerp(D.x + o, e.cx, u), xb = lerp(D.x + o, e.cx, Math.min(1, u + 0.2)); ctx.globalAlpha = Math.sin(Math.PI * u) * Math.min(1, pull * 3); for (const [c, w] of [[BH_FX_INK, 8], [i % 3 ? BH_C.disk : BH_C.diskHi, 4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(xa, a); ctx.lineTo(xb, b); ctx.stroke(); } } ctx.globalAlpha = 1; }
    // o preto: a borda do buraco passa pela tela, um instante de nada, e a fenda da pálpebra abre de novo
    const shut = bhSpan(f, BH_X_SHUT, BH_X_SHUT + 8), full = f >= BH_X_DARK && f < BH_X_SHUT, R = 2600;
    if (f >= BH_X_DARK - 12 && f < BH_X_DARK) { const r = 900 * (1 - Ease.i2(bhSpan(f, BH_X_DARK - 12, BH_X_DARK))); ctx.fillStyle = '#050208'; ctx.beginPath(); ctx.rect(e.cx - R, e.cy - R, R * 2, R * 2); ctx.arc(e.cx, e.cy + 110, Math.max(0.1, r), 0, TAU, true); ctx.fill('evenodd'); ctx.strokeStyle = BH_C.disk; ctx.lineWidth = 9; circle(ctx, e.cx, e.cy + 110, Math.max(0.1, r)); ctx.stroke(); }
    if (full) { ctx.fillStyle = '#050208'; ctx.fillRect(e.cx - R, e.cy - R, R * 2, R * 2); }
    if (shut > 0 && shut < 1) { const h = 1500 * Ease.i2(shut), cy = e.cy + 160; ctx.fillStyle = '#050208'; ctx.beginPath(); ctx.rect(e.cx - R, cy - R, R * 2, R * 2); ctx.moveTo(e.cx - 1900, cy); ctx.quadraticCurveTo(e.cx, cy - h * 2, e.cx + 1900, cy); ctx.quadraticCurveTo(e.cx, cy + h * 2, e.cx - 1900, cy); ctx.fill('evenodd'); ctx.strokeStyle = BH_C.gold; ctx.lineWidth = 12 * (1 - shut) + 2; ctx.stroke(); }
  },
};

Object.assign(FXP.hitTypes, {
  bhXFinal: (x, y, dir, big, dmg) => {
    bhHitCore(x, y, dir, dmg, 2.1, 2); if (bhK4()) { Kairos.impactFrame(3, { ink: [18, 13, 20], paper: [247, 240, 228] }); Kairos.shot('final', { dir }); Kairos.bloom(0.4, 0.5); }
    ScreenFX.doFlash(0.26, BH_FX_POR); for (let i = 0; i < 5; i++) Effects.spawn('bhEye', { p: [x + (i - 2) * 86, y - 30 - (2 - Math.abs(i - 2)) * 46], r: 34 - Math.abs(i - 2) * 5, rot: (i - 2) * 0.3, life: 0.4 + i * 0.03 });
    Effects.spawn('bhCrackle', { p: [x, -4], n: 11, r: 230, w: 13, rot: -Math.PI / 2, spread: 3, life: 0.44 }); bhPlume(x, y, 22, -90, 1000, 340, 34); bhShards(x, y, 16, dir, 760);
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 460, w: 12, color: BH_FX_GOLD, life: 0.42 }); bhDustAt(x, 14); Camera.shake(18, 0.46);
  },
});
Object.assign(FXP.events, {
  bhXSetup(e) { const o = { cx: e.cx, cy: e.cy, side: e.side, a: e.slot, life: 9 }; Effects.spawn('bhXSky', Object.assign({}, o)); Effects.spawn('bhXFront', Object.assign({}, o)); },
});
Object.assign(Supreme.extra, {
  bhXRise() { if (typeof Music !== 'undefined') Music.duck(0.3, 3.4); Sound.sfx('bhChord', 1, { pitch: 0.5 }); if (bhK4()) Kairos.grade({ sat: 1.02, tint: [1, 0.97, 1.06], contrast: 1.05 }, 4, 0.5); },
  bhXGrow(e) { const i = (e.o && e.o.i) || 0; Sound.sfx('bhSpin', 1, { pitch: 1.1 - i * 0.2 }); Sound.sfx('bhVoice', 1, { pitch: [1, 0.75, 0.5][i] }); Camera.shake(3, 0.2); },
  bhXAlign() { Sound.sfx('bhGrind', 1, { pitch: 0.6 }); Sound.sfx('bhToll', 0.9, { pitch: 0.6 }); },
  bhXOpen() { Sound.sfx('bhSkyRip', 1.1); Camera.shake(9, 0.5); if (bhK4()) Kairos.bloom(0.25, 0.4); },
  bhXSee() { Sound.sfx('bhLid', 1.3, { pitch: 0.55 }); Sound.sfx('bhToll', 1, { pitch: 0.75 }); Camera.shake(8, 0.2); },
  bhXPull() { Sound.sfx('bhInhale', 1.4, { pitch: 0.6 }); Sound.sfx('bhGather', 1); Camera.shake(5, 0.6); },
  bhXDark() { /* mudo de propósito */ },
  bhXShut() { Sound.sfx('bhSkyShut', 1.2); if (bhK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8); if (typeof Music !== 'undefined') Music.duck(1, 0.4); },
});
