// Raposa de Nove Caudas — as peças dos combos fluidos, uma por combo. Tudo opaco com contorno de tinta.
// LC riscos de garra parados no ar que se fecham nele · LCF a matilha de raposinhas de fogo · LCD caudas que brotam do chão
// LCU a lua cheia atrás dos dois · LCB o espelho de bronze · KC o leque das nove caudas girando · KCF pegadas de raposa acesas
// KCD fogos-fátuos do pântano · KCU a roda de caudas · KCB a lanterna de papel.
'use strict';

const hulFoeView = F => (typeof G !== 'undefined' && G.views ? G.views[1 - F.slot] : null);
const hulChest = S => [lerp(S.hip[0], S.neck[0], 0.55), lerp(S.hip[1], S.neck[1], 0.55)];

// ---------- raposinha de fogo (a matilha, o fim da roda, o supremo de longe) ----------
// silhueta de perfil: focinho comprido, orelhas, corpo esguio, a cauda grande para trás. `run` é a fase da corrida
function hulFoxlet(ctx, x, y, s, face, run, leap = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(face * s, s);
  ctx.rotate(-leap * 0.35);
  const lg = Math.sin(run) * 0.6, lg2 = Math.sin(run + Math.PI) * 0.6;
  // pernas
  ctx.strokeStyle = HUL_FIRE_INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [px, a] of [[10, lg], [-14, lg2]]) { poly(ctx, [[px, -10], [px + Math.sin(a) * 9, 0]]); ctx.stroke(); }
  ctx.strokeStyle = HUL_FIRE; ctx.lineWidth = 2.6;
  for (const [px, a] of [[10, lg], [-14, lg2]]) { poly(ctx, [[px, -10], [px + Math.sin(a) * 9, 0]]); ctx.stroke(); }
  // cauda
  const tail = catmullPts([[-18, -16], [-34, -24 + Math.sin(run) * 3], [-48, -18], [-56, -28 + Math.cos(run) * 4]], 3);
  ctx.fillStyle = HUL_FIRE_INK; taper(ctx, tail, 10, 13); ctx.fill();
  ctx.fillStyle = HUL_FIRE; taper(ctx, tail, 7, 9); ctx.fill();
  ctx.fillStyle = HUL_FIRE_CORE; taper(ctx, tail.slice(-4), 4, 7); ctx.fill();
  // corpo e cabeça
  hulInkFill(ctx, catmullPts([[-20, -12], [-12, -22], [8, -22], [18, -26], [22, -34], [26, -28], [32, -27], [42, -22], [30, -16], [16, -10], [-8, -8]], 2), HUL_FIRE, 2.4);
  hulInkFill(ctx, [[20, -30], [22, -42], [27, -32]], HUL_FIRE_PALE, 1.6);
  ctx.fillStyle = HUL_FIRE_INK; circle(ctx, 30, -25, 1.5); ctx.fill();
  ctx.fillStyle = HUL_FIRE_CORE; ctx.beginPath(); ctx.ellipse(-2, -16, 9, 3, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- LC: riscos de garra parados no ar ----------
FXD.hulHangMark = {
  life: 1.1,
  draw(ctx, e, age) {
    const grow = Ease.o(Math.min(1, age / 0.06)), k = age / e.life, flick = 1 + Math.sin(age * 40) * 0.04;
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    hulClawMarks(ctx, e.x, e.y, e.ang, e.len * grow * flick, 15, 13, 1);
  },
};
FXD.hulMarkCollapse = {
  life: 0.22,
  draw(ctx, e, age) {
    const k = Ease.i2(Math.min(1, age / e.life));
    for (const m of e.marks) {
      const x = lerp(m.x, e.tx, k), y = lerp(m.y, e.ty, k);
      hulClawMarks(ctx, x, y, m.ang + k * 0.8, m.len * (1 - k * 0.6), 15 * (1 - k * 0.5), 13 + k * 6, 1);
    }
  },
};
function hulHangMark(F, i) {
  const V = hulFoeView(F), v = G.views[F.slot];
  if (!V || !V.S) return;
  const c = hulChest(V.S), f = F.face, angs = [0.75, -0.6, -1.45];
  const e = Effects.spawn('hulHangMark', { x: c[0] + f * (i - 1) * 16, y: c[1] - 10 + i * 6, ang: f > 0 ? angs[i] : Math.PI - angs[i], len: 120 - i * 6, life: 1.1 });
  (v.hulMarks || (v.hulMarks = [])).push(e);
}

// ---------- LCF: a matilha ----------
FXD.hulPack = {
  layer: 'front', life: 0.62,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot], k = age / e.life;
    if (!F) return;
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, age / 0.06);
    for (let i = 0; i < 3; i++) {
      // cada uma salta na sua mordida: 0,12 s e 0,24 s depois, a terceira acompanha a palma
      const bite = [0.12, 0.24, 0.5][i], jump = Math.max(0, 1 - Math.abs(age - bite) / 0.08);
      const x = F.x + F.face * (70 + jump * 80) - F.face * i * 64, y = -2 - jump * 90, s = 1.55 - i * 0.15;
      hulFoxlet(ctx, x, y, s, F.face, env.time * 22 + i * 2, jump);
    }
  },
};
FXD.hulPackLeap = {
  life: 0.26,
  draw(ctx, e, age, env) {
    const k = Ease.i2(Math.min(1, age / e.life));
    for (let i = 0; i < 3; i++) {
      const x = lerp(e.x0 - e.face * i * 40, e.tx, k), y = lerp(-10, e.ty, k) - Math.sin(k * Math.PI) * 60;
      hulFoxlet(ctx, x, y, 1.2 - i * 0.1, e.face, env.time * 30 + i, k);
    }
  },
};

// ---------- LCD: caudas da terra ----------
FXD.hulEarthTailsFx = {
  layer: 'mid0', life: 0.62,
  draw(ctx, e, age, env) {
    const k = age / e.life, up = k < 0.18 ? Ease.back(k / 0.18) : k > 0.86 ? 1 - (k - 0.86) / 0.14 : 1;
    const pull = Math.max(0, 1 - Math.abs(age - 0.15) / 0.05) + Math.max(0, 1 - Math.abs(age - 0.25) / 0.05);
    for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1, x0 = e.x + side * (26 + (i >> 1) * 18), H = (90 + (i >> 1) * 30) * up;
      if (H < 4) continue;
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const u = j / 8, curl = Math.sin(u * 3.4 + env.time * 6 + i) * 18 * u;
        pts.push([x0 - side * u * 40 + curl - side * pull * 10 * u, 4 - u * H + pull * 14 * u]);
      }
      const L = { fur: HUL_FIRE_LOOK.fur };
      hulDrawTail(ctx, pts, 22, 1, L, i * 3 + 2, env.time);
    }
  },
};

// ---------- LCU: a lua da raposa ----------
FXD.hulMoon = {
  layer: 'back', life: 0.62,
  draw(ctx, e, age, env) {
    const k = age / e.life, R = e.r * (k < 0.25 ? Ease.back(k / 0.25) : 1), fade = k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1;
    const M = env.M, F = M && M.fighters[e.slot], cx = F ? F.x + F.face * 50 : e.x, cy = F ? Math.min(-140, F.y - 120) : e.y;
    ctx.globalAlpha = fade;
    ctx.fillStyle = HUL_FIRE_INK; circle(ctx, cx, cy, R + 5); ctx.fill();
    ctx.fillStyle = '#eafff9'; circle(ctx, cx, cy, R); ctx.fill();
    // a raposa na lua: silhueta sentada, em tom de fogo
    ctx.save(); ctx.translate(cx, cy + R * 0.2); ctx.scale(R / 120, R / 120);
    hulFill(ctx, catmullPts([[-40, 60], [-46, 20], [-30, -20], [-10, -40], [-6, -70], [4, -90], [12, -66], [26, -64], [34, -48], [20, -36], [24, 0], [40, 40], [70, 30], [86, 0], [80, 50], [40, 64]], 2), HUL_FIRE, null);
    ctx.restore();
    // crateras
    ctx.fillStyle = 'rgba(127,227,210,0.4)';
    for (let i = 0; i < 5; i++) { const a = i * 1.7 + 0.4, r = R * (0.3 + (i % 3) * 0.18); circle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, R * 0.07); ctx.fill(); }
  },
};
FXD.hulMoonCut = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = 1 - k;
    hulSlashMark(ctx, [e.x, e.y0], [e.x, e.y1], [e.face * 30, 0], 26, 1);
  },
};

// ---------- LCB: o espelho de bronze ----------
FXD.hulMirrorFx = {
  layer: 'mid0', life: 0.56,
  draw(ctx, e, age, env) {
    const k = age / e.life, up = k < 0.2 ? Ease.back(k / 0.2) : 1, R = 70 * up, x = e.x, y = -110;
    if (R < 3) return;
    ctx.globalAlpha = k > 0.9 ? (1 - k) / 0.1 : 1;
    // a borda de bronze, com o friso e os botões
    ctx.fillStyle = '#2a1206'; circle(ctx, x, y, R + 6); ctx.fill();
    ctx.fillStyle = '#9a6a1e'; circle(ctx, x, y, R + 3); ctx.fill();
    ctx.strokeStyle = '#f4d47f'; ctx.lineWidth = 2; circle(ctx, x, y, R - 1); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.fillStyle = '#f4d47f'; circle(ctx, x + Math.cos(a) * (R + 1), y + Math.sin(a) * (R + 1), 2.2); ctx.fill(); }
    // a face do espelho é fogo que ondula
    ctx.fillStyle = HUL_FIRE; circle(ctx, x, y, R - 4); ctx.fill();
    ctx.strokeStyle = HUL_FIRE_PALE; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.arc(x, y, (R - 6) * i / 4 + Math.sin(env.time * 8 + i) * 3, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = HUL_FIRE_INK; ctx.font = `700 ${Math.round(R * 0.7)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha *= 0.5; ctx.fillText('狐', x, y + 2);
  },
};

// ---------- KC: o leque das nove caudas girando ----------
FXD.hulNineFan = {
  layer: 'back', life: 0.56,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot], k = age / e.life;
    if (!F) return;
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    const spin = age * 20, cx = F.x, cy = F.y - 96;
    for (let j = 0; j < 9; j++) {
      const a = spin + j / 9 * TAU, pts = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8, r = 30 + u * 150, aa = a - u * 0.9; pts.push([cx + Math.cos(aa) * r, cy + Math.sin(aa) * r * 0.42]); }
      hulDrawTail(ctx, pts, 22, 1, HUL_FIRE_LOOK, j * 4 + 1, env.time);
    }
  },
};
FXD.hulNineBurst = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = Ease.o(age / e.life);
    ctx.globalAlpha = 1 - age / e.life;
    for (let j = 0; j < 9; j++) {
      const a = -Math.PI * 0.9 + j / 8 * Math.PI * 0.8, r0 = 40, r1 = 60 + k * 170;
      hulSlashMark(ctx, [e.x + Math.cos(a) * r0 * e.face, e.y + Math.sin(a) * r0], [e.x + Math.cos(a) * r1 * e.face, e.y + Math.sin(a) * r1], [0, 0], 14, 1);
    }
    void env;
  },
};

// ---------- KCF: pegadas acesas ----------
function hulPawPrint(ctx, x, s, glow, t) {
  ctx.save(); ctx.translate(x, 6); ctx.scale(s, s * 0.32);
  const pad = [[0, 0, 11], [-12, -14, 5.4], [-4, -20, 5.6], [5, -20, 5.6], [13, -14, 5.4]];
  for (const [dx, dy, r] of pad) { ctx.fillStyle = HUL_FIRE_INK; circle(ctx, dx, dy, r + 2.4); ctx.fill(); }
  for (const [dx, dy, r] of pad) { ctx.fillStyle = glow > 0.5 ? HUL_FIRE_PALE : HUL_FIRE; circle(ctx, dx, dy, r); ctx.fill(); }
  ctx.restore();
  if (glow > 0.2) hulFlame(ctx, x, -6, 6 * glow, t, x);
}
FXD.hulPrintFx = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, burst = e.burstAt !== undefined && age >= e.burstAt;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    if (burst) {
      const u = Math.min(1, (age - e.burstAt) / 0.25), H = 130 * Ease.o(u) * (1 - u * 0.6);
      hulInkFill(ctx, catmullPts([[e.x - 18, 4], [e.x - 10, -H * 0.5], [e.x + Math.sin(env.time * 10) * 5, -H], [e.x + 10, -H * 0.5], [e.x + 18, 4]], 2), HUL_FIRE, 2.6);
      return;
    }
    hulPawPrint(ctx, e.x, 1.6, 0.4 + 0.3 * Math.sin(env.time * 9 + e.x), env.time);
  },
};

// ---------- KCD: fogos do pântano ----------
FXD.hulMarsh = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life;
    for (let i = 0; i < 6; i++) {
      const born = i * 0.04, a = age - born;
      if (a < 0) continue;
      const side = i % 2 ? 1 : -1, x = e.x + side * (20 + (i >> 1) * 22) + Math.sin(env.time * 3 + i) * 8, y = -20 - Math.min(1, a / 0.2) * (60 + (i % 3) * 40) + Math.sin(env.time * 5 + i) * 6;
      const conv = e.slamAt !== undefined && age >= e.slamAt ? Ease.i2(Math.min(1, (age - e.slamAt) / 0.12)) : 0;
      ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
      hulFlame(ctx, lerp(x, e.x, conv), lerp(y, -60, conv), 9 * (1 - conv * 0.5), env.time, i);
      // a lanterninha: o fio que segura cada fogo
      if (!conv) { ctx.strokeStyle = HUL_FIRE_INK; ctx.lineWidth = 1.2; poly(ctx, [[x, y + 10], [x + Math.sin(env.time * 4 + i) * 4, 2]]); ctx.stroke(); }
    }
  },
};

// ---------- KCU: a roda de caudas ----------
FXD.hulWheel = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age, env) {
    const M = env.M, F = M && M.fighters[e.slot], k = age / e.life;
    if (!F) return;
    const cx = F.x, cy = F.y - 100, spin = -age * 14 * F.face, R = 120 * (k < 0.15 ? Ease.back(k / 0.15) : 1);
    const drop = e.dropAt !== undefined && age >= e.dropAt ? Ease.i2(Math.min(1, (age - e.dropAt) / 0.12)) : 0;
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    for (let j = 0; j < 9; j++) {
      const a = spin + j / 9 * TAU, pts = [];
      for (let i = 0; i <= 7; i++) { const u = i / 7, r = R * (0.25 + u * 0.75) * (1 - drop * 0.6), aa = a + u * 0.7 * F.face; pts.push([cx + Math.cos(aa) * r, cy + Math.sin(aa) * r + drop * 120 * u]); }
      hulDrawTail(ctx, pts, 20, 1, HUL_FIRE_LOOK, j * 7 + 2, env.time);
    }
  },
};

// ---------- KCB: a lanterna de papel ----------
function hulLanternShape(ctx, x, y, s, t, crack) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 3) * 0.08);
  // o cordão e a tampa
  ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1.6; poly(ctx, [[0, -60], [0, -40]]); ctx.stroke();
  hulFill(ctx, [[-16, -40], [16, -40], [14, -34], [-14, -34]], '#2a1206', null);
  // o papel vermelho em gomos, com o fogo dentro
  const body = catmullPts([[-14, -34], [-30, -14], [-32, 8], [-26, 28], [-12, 36], [12, 36], [26, 28], [32, 8], [30, -14], [14, -34]], 2);
  hulFill(ctx, body, '#c22a30', '#2a1206', 2.4);
  ctx.globalAlpha *= 0.85;
  ctx.fillStyle = '#f4b36a'; ctx.beginPath(); ctx.ellipse(0, 2, 18, 26, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha /= 0.85;
  ctx.strokeStyle = '#7a1622'; ctx.lineWidth = 1.2;
  for (const dx of [-18, -8, 8, 18]) { poly(ctx, catmullPts([[dx * 0.5, -34], [dx, 0], [dx * 0.5, 36]], 2)); ctx.stroke(); }
  ctx.fillStyle = '#2a1206'; ctx.font = '700 20px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('狐', 0, 3);
  hulFill(ctx, [[-14, 36], [14, 36], [12, 42], [-12, 42]], '#2a1206', null);
  // a borla dourada
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) { poly(ctx, [[i * 2, 42], [i * 3 + Math.sin(t * 5 + i) * 2, 62]]); ctx.stroke(); }
  if (crack) { ctx.strokeStyle = HUL_FIRE_CORE; ctx.lineWidth = 2.4; poly(ctx, [[-20, -10], [-4, 2], [-12, 14], [6, 20]]); ctx.stroke(); }
  ctx.restore();
}
FXD.hulLanternFx = {
  layer: 'front', life: 0.48,
  draw(ctx, e, age, env) {
    const V = typeof G !== 'undefined' && G.views ? G.views[e.target] : null;
    if (!V || !V.S) return;
    const k = age / e.life, c = hulChest(V.S), s = 1.5 * (k < 0.2 ? Ease.back(k / 0.2) : 1);
    hulLanternShape(ctx, c[0], c[1] - 70, s, env.time, k > 0.8);
  },
};

// ---------- os eventos de golpe ----------
Object.assign(FXP.moves, {
  hulMarkA(F) { hulHangMark(F, 0); },
  hulMarkB(F) { hulHangMark(F, 1); },
  hulMarkC(F) { hulHangMark(F, 2); },
  hulMarksClose(F, view) {
    const V = hulFoeView(F), marks = (view.hulMarks || []).filter(m => Effects.list.includes(m));
    if (V && V.S && marks.length) {
      const c = hulChest(V.S);
      Effects.spawn('hulMarkCollapse', { marks: marks.map(m => ({ x: m.x, y: m.y, ang: m.ang, len: m.len })), tx: c[0], ty: c[1], life: 0.16 });
      for (const m of marks) m.life = 0;
    }
    view.hulMarks = [];
    Sound.sfx('hulRake', 1);
  },
  hulPackFx(F) { Effects.spawn('hulPack', { slot: F.slot, life: 0.56 }); Sound.sfx('hulYip', 0.8); },
  hulPackBurst(F) {
    const V = hulFoeView(F);
    if (V && V.S) { const c = hulChest(V.S); Effects.spawn('hulPackLeap', { x0: F.x, face: F.face, tx: c[0], ty: c[1], life: 0.18 }); }
    Sound.sfx('hulYip', 1, { pitch: 0.8 });
  },
  hulEarthTails(F) {
    const O = hulFoe(F);
    if (!O) return;
    Effects.spawn('hulEarthTailsFx', { x: O.x, life: 0.6, layer: 'mid' + O.slot });
    Effects.spawn('hulRing', { x: O.x, r1: 120, w: 7 });
    hulEmbers(O.x, -10, 14, -90, 300, 60, 4);
    Sound.sfx('hulRoot', 1);
  },
  hulEarthSlam(F) {
    const O = hulFoe(F);
    if (!O) return;
    Effects.spawn('hulRootSpikes', { x: O.x, face: F.face, life: 0.5 });
    Effects.spawn('hulRing', { x: O.x, r1: 220, w: 9 });
    Kairos.wave(O.x, -20, { amp: 18, r: 340, life: 0.34 });
    Camera.shake(10, 0.3);
  },
  hulMoonRise(F) { Effects.spawn('hulMoon', { slot: F.slot, r: 140, life: 0.62 }); Sound.sfx('hulChime', 0.8, { pitch: 0.7 }); },
  hulMoonFall(F) {
    const O = hulFoe(F);
    if (O) Effects.spawn('hulMoonCut', { x: O.x, y0: O.y - 260, y1: O.y + 20, face: F.face, life: 0.24 });
    Kairos.bloom(0.6, 0.3);
  },
  hulMirrorRise(F) {
    const O = hulFoe(F);
    Effects.spawn('hulMirrorFx', { x: O ? (F.x + O.x) / 2 : F.x + F.face * 60, life: 0.52, layer: 'mid' + F.slot });
    Sound.sfx('hulMirror', 0.6, { pitch: 1.4 });
  },
  hulMirrorOut(F) { hulEmbers(F.x, -100, 18, -90, 300, 360, 4); Kairos.chroma(0.45, 0.25); Sound.sfx('hulSwap', 0.8); },
  hulMirrorBreak(F) {
    const O = hulFoe(F), x = O ? O.x : F.x;
    if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('shard', x, -110, 14, { dir: F.face > 0 ? -20 : 200, spread: 120, speed: 820, size: 9, life: 1.3, colors: [0x9a6a1e, 0xf4d47f, 0x7fe3d2], z: 30, vz: 120 });
    Particles.burst(PT.DEBRIS, x, -110, 12, { dir: F.face > 0 ? -20 : 200, spread: 120, speed: 620, size: 5, life: 1, drag: 0.5, grav: 1400, spin: 14, rgb: [200, 150, 60] });
  },
  hulNineArcs(F) { Effects.spawn('hulNineFan', { slot: F.slot, life: 0.5 }); },
  hulNineSnap(F, view) {
    Effects.spawn('hulNineBurst', { x: view.S.hip[0], y: view.S.hip[1] - 30, face: F.face, life: 0.3 });
    hulFurPuff(view.S.hip[0], view.S.hip[1] - 40, 14);
  },
  hulPrintA(F, view) { const e = Effects.spawn('hulPrintFx', { x: view.S.fB[0], life: 0.9 }); (view.hulPrints = [e]); },
  hulPrintB(F, view) { (view.hulPrints || (view.hulPrints = [])).push(Effects.spawn('hulPrintFx', { x: view.S.fB[0], life: 0.8 })); },
  hulPrintC(F, view) { (view.hulPrints || (view.hulPrints = [])).push(Effects.spawn('hulPrintFx', { x: view.S.fF[0], life: 0.7 })); },
  hulPrintsBurst(F, view) {
    for (const p of view.hulPrints || []) if (p && Effects.list.includes(p)) { p.burstAt = Effects.time - p.t0; p.life = p.burstAt + 0.3; }
    view.hulPrints = [];
    Sound.sfx('hulPop', 1);
  },
  hulMarshFx(F) { const O = hulFoe(F); if (O) { F.hulMarshFx = Effects.spawn('hulMarsh', { x: O.x, life: 0.62 }); } Sound.sfx('hulWispRise', 1); },
  hulMarshSlam(F) {
    const e = F.hulMarshFx;
    if (e && Effects.list.includes(e)) { e.slamAt = Effects.time - e.t0; e.life = e.slamAt + 0.14; }
    const O = hulFoe(F);
    if (O) { Effects.spawn('hulRing', { x: O.x, r1: 220, w: 9 }); Camera.shake(10, 0.3); }
  },
  hulWheelFx(F, view) { view.hulWheel = Effects.spawn('hulWheel', { slot: F.slot, life: 0.52 }); Sound.sfx('hulFan', 1); },
  hulWheelDrop(F, view) {
    const e = view.hulWheel;
    if (e && Effects.list.includes(e)) { e.dropAt = Effects.time - e.t0; e.life = e.dropAt + 0.14; }
    hulFurPuff(F.x, F.y - 80, 12);
  },
  hulLanternFx(F) { const O = hulFoe(F); if (O) Effects.spawn('hulLanternFx', { target: O.slot, life: 0.5 }); Sound.sfx('hulLantern', 0.8); },
  hulLanternBurst(F) {
    const V = hulFoeView(F);
    if (!V || !V.S) return;
    const c = hulChest(V.S), x = c[0], y = c[1] - 70;
    if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('hulPetal', x, y, 16, { spread: 360, speed: 620, size: 8, life: 1.6, colors: [0xc22a30, 0xf4b36a, 0xd9a441], z: 30, vz: 160, floats: true });
    Particles.burst(PT.DEBRIS, x, y, 16, { spread: 360, speed: 520, size: 5, life: 1.2, drag: 0.8, grav: 600, spin: 10, rgb: [194, 42, 48] });
    hulEmbers(x, y, 20, -90, 520, 360, 5);
  },
});
