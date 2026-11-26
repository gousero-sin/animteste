// Raposa Celeste: o supremo da Raposa de Nove Caudas. A noite cai sobre o palco (céu índigo, lua cheia, a faixa de baixo
// clara para os lutadores lerem); as nove caudas acendem uma a uma; o fogo-de-raposa sobe atrás dela e toma a forma de uma
// raposa sentada do tamanho do palco, de fogo pálido e contorno de tinta, com nove caudas próprias. Os olhos abrem em fenda,
// ela uiva, salta, segura o oponente no ar e morde quatro vezes; as nove caudas enrolam o oponente numa espiral; ela estala
// os dedos e a raposa se desfaz em fogos-fátuos que voltam para o cóccix dela. Tudo é apresentação; o roteiro e o dano
// estão em CINE.hulFox (moves/huli-special.js).
'use strict';

const HUL_FOX_H = 600;               // altura da raposa sentada, das patas às orelhas
const hulCineF = env => { const c = env.M && env.M.cine; return c && c.id === 'hulFox' ? c.f : -1; };
const hulScreenRect = (ctx, env, fill) => { const V = env.V; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = fill; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.restore(); };

// ---------- a noite ----------
FXD.hulXNight = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const f = hulCineF(env);
    if (f < 0 && age > 0.3) return;
    const inA = Math.min(1, age / 0.6), out = f > 286 ? Math.max(0, 1 - (f - 286) / 40) : 1, a = inA * out;
    if (a <= 0) return;
    const V = env.V;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
    g.addColorStop(0, `rgba(10,14,40,${0.92 * a})`); g.addColorStop(0.55, `rgba(28,46,84,${0.78 * a})`); g.addColorStop(0.82, `rgba(120,150,170,${0.5 * a})`); g.addColorStop(1, `rgba(200,214,220,${0.3 * a})`);
    ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    // estrelas e a lua
    const rr = rng(77);
    for (let i = 0; i < 60; i++) {
      const x = V.x + rr() * V.w, y = V.y + rr() * V.h * 0.5, tw = 0.5 + 0.5 * Math.sin(env.time * 3 + i);
      ctx.fillStyle = `rgba(230,250,255,${a * tw * 0.9})`; ctx.fillRect(x, y, 2, 2);
    }
    const mx = V.x + V.w * 0.78, my = V.y + V.h * 0.2, mr = V.h * 0.1;
    ctx.fillStyle = `rgba(6,40,38,${a})`; ctx.beginPath(); ctx.arc(mx, my, mr + 4, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(234,255,249,${a})`; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(127,227,210,${a * 0.35})`;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(mx + Math.cos(i * 1.9) * mr * 0.5, my + Math.sin(i * 1.9) * mr * 0.5, mr * 0.12, 0, TAU); ctx.fill(); }
    ctx.restore();
  },
};

// ---------- a raposa celeste ----------
// tudo calculado pelo quadro da cinemática: subir (58–100), olhos (100), uivo (112), salto (124–146), mordidas,
// espiral das caudas (230–260), estouro (270)
function hulFoxState(f, A, D) {
  const face = A.face, s = clamp((f - 58) / 42, 0, 1), rise = Ease.o(s);
  const pounce = Ease.io(clamp((f - 124) / 22, 0, 1)), coil = Ease.io(clamp((f - 228) / 26, 0, 1));
  const bites = [150, 172, 194, 216];
  let open = 0;
  if (f >= 108 && f < 124) open = Math.sin(clamp((f - 108) / 16, 0, 1) * Math.PI) * 0.9;
  for (const b of bites) { const d = f - (b - 8); if (d >= 0 && d < 12) open = Math.max(open, d < 8 ? Ease.o(d / 8) * 0.8 : 1 - (d - 8) / 4); }
  const eyes = clamp((f - 100) / 6, 0, 1), burst = f >= 268 ? 1 : 0;
  const bx = A.x - face * 160, by = 0;
  return { face, rise, pounce, coil, open, eyes, burst, bx, by, sc: lerp(0.3, 0.84, rise) };
}
// paleta da raposa grande: corpo pálido (não o verde-água cheio, que pesa numa área desse tamanho), sombra funda embaixo,
// riscos brancos em cima e chamas na borda, para ela parecer feita de fogo e não de vidro
const HUL_FOX_BODY = '#bff3e8', HUL_FOX_SHADE = '#5fcfbf', HUL_FOX_DEEP = '#2f9e92';
// chamas ao longo de um contorno: o pelo da raposa grande é fogo
function hulFireEdge(ctx, pts, every, r, t, seed, up = -Math.PI / 2) {
  for (let i = 0; i < pts.length; i += every) hulFlame(ctx, pts[i][0], pts[i][1], r * (0.75 + 0.35 * Math.sin(seed + i * 1.3)), t, seed + i, up + Math.sin(t * 3 + i) * 0.2);
}
// a cabeça: crânio redondo, focinho comprido, a juba de fogo na bochecha, a mandíbula que abre, olho em fenda e orelhas altas
function hulFoxHead(ctx, x, y, s, face, rot, open, eyes, t) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot * face); ctx.scale(face * s, s);
  // orelhas
  for (const [ex, ey, a, back] of [[-46, -66, -0.3, true], [6, -84, 0.06, false]]) {
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(a + Math.sin(t * 3 + ex) * 0.03);
    hulInkFill(ctx, catmullPts([[-30, 12], [-22, -56], [-4, -118], [16, -66], [32, 12]], 2), back ? HUL_FOX_SHADE : HUL_FOX_BODY, 5);
    hulInkFill(ctx, catmullPts([[-14, 6], [-8, -44], [-2, -84], [10, -46], [16, 6]], 2), back ? HUL_FOX_DEEP : HUL_FIRE, 0.1);
    hulFlame(ctx, -2, -116, 9, t, ex);
    ctx.restore();
  }
  // mandíbula de baixo (gira para abrir)
  ctx.save(); ctx.translate(30, 22); ctx.rotate(open * 0.55);
  hulInkFill(ctx, catmullPts([[-40, -10], [40, -6], [136, 0], [150, 12], [60, 30], [-30, 30]], 2), HUL_FOX_SHADE, 5);
  ctx.fillStyle = HUL_FIRE_INK; ctx.beginPath(); ctx.moveTo(-20, -8); ctx.lineTo(140, 2); ctx.lineTo(130, 8); ctx.lineTo(-20, 4); ctx.fill();
  ctx.fillStyle = HUL_FIRE_CORE; for (let i = 0; i < 6; i++) { const px = 22 + i * 19; ctx.beginPath(); ctx.moveTo(px, -4); ctx.lineTo(px + 6, -20); ctx.lineTo(px + 12, -4); ctx.fill(); }
  ctx.restore();
  // juba de fogo da bochecha, atrás do crânio
  const ruff = [[-60, 40], [-96, 66], [-84, 30], [-122, 44], [-104, 6], [-136, 6], [-106, -26], [-120, -52], [-84, -50]];
  hulInkFill(ctx, catmullPts([[-40, 30]].concat(ruff, [[-50, -70], [-20, 10]]), 1), HUL_FOX_SHADE, 5);
  // crânio e focinho
  const skull = catmullPts([[-90, 24], [-96, -30], [-62, -80], [0, -96], [62, -72], [138, -28], [196, 0], [206, 12], [154, 22], [62, 32], [-40, 52]], 2);
  hulInkFill(ctx, skull, HUL_FOX_BODY, 6);
  // máscara clara do focinho e da bochecha, sombra sob o olho e o nariz
  hulInkFill(ctx, catmullPts([[-50, 34], [0, 6], [80, 6], [160, 14], [80, 30], [0, 46]], 2), HUL_FIRE_CORE, 0.1);
  hulInkFill(ctx, catmullPts([[-70, -10], [-20, -30], [30, -24], [10, -6], [-40, 4]], 2), HUL_FOX_SHADE, 0.1);
  ctx.fillStyle = HUL_FIRE_INK; ctx.beginPath(); ctx.ellipse(200, 8, 13, 9, 0.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = HUL_FIRE_INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  poly(ctx, catmullPts([[196, 18], [150, 24], [80, 28], [20, 28]], 2)); ctx.stroke();
  // dentes de cima, quando abre
  if (open > 0.05) { ctx.fillStyle = HUL_FIRE_CORE; for (let i = 0; i < 6; i++) { const px = 46 + i * 20; ctx.beginPath(); ctx.moveTo(px, 22); ctx.lineTo(px + 6, 38); ctx.lineTo(px + 12, 22); ctx.fill(); } }
  // o olho: amêndoa de tinta e a fenda branca que abre aos poucos
  ctx.fillStyle = HUL_FIRE_INK; ctx.beginPath(); ctx.moveTo(4, -40); ctx.quadraticCurveTo(40, -66, 82, -46); ctx.quadraticCurveTo(44, -24, 4, -40); ctx.fill();
  if (eyes > 0) {
    ctx.fillStyle = HUL_FIRE_CORE; ctx.beginPath(); ctx.moveTo(14, -41); ctx.quadraticCurveTo(42, -41 - 18 * eyes, 74, -46); ctx.quadraticCurveTo(42, -41 + 10 * eyes, 14, -41); ctx.fill();
    ctx.fillStyle = HUL_FIRE_INK; ctx.beginPath(); ctx.ellipse(46, -44, 3.4, 9 * eyes, 0, 0, TAU); ctx.fill();
  }
  // marcas sobre o olho (as mesmas finas dela) e as chamas do topo da cabeça
  ctx.strokeStyle = HUL_FIRE_DEEP; ctx.lineWidth = 5; ctx.lineCap = 'round';
  poly(ctx, [[0, -66], [-36, -80], [-64, -94]]); ctx.stroke();
  poly(ctx, [[30, 0], [70, -4]]); ctx.stroke();
  hulFireEdge(ctx, skull.slice(2, 10), 2, 13, t, 7);
  ctx.restore();
}
// corpo sentado: anca redonda, peito com a juba, as patas da frente
function hulFoxBody(ctx, st, t) {
  const { bx, sc, face } = st;
  const P = (x, y) => [bx + face * x * sc, y * sc];
  // patas da frente
  for (const [dx, back] of [[60, true], [118, false]]) {
    const pts = catmullPts([P(dx - 10, -250), P(dx, -120), P(dx + 8, -24), P(dx + 30, -4)], 3);
    ctx.fillStyle = HUL_FIRE_INK; taper(ctx, pts, 66 * sc, 46 * sc); ctx.fill();
    ctx.fillStyle = back ? HUL_FOX_SHADE : HUL_FOX_BODY; taper(ctx, pts, 56 * sc, 38 * sc); ctx.fill();
    const paw = P(dx + 34, -10);
    hulInkFill(ctx, catmullPts([[paw[0] - 30 * sc, paw[1] + 10 * sc], [paw[0] - 20 * sc, paw[1] - 16 * sc], [paw[0] + face * 26 * sc, paw[1] - 12 * sc], [paw[0] + face * 34 * sc, paw[1] + 10 * sc]], 2), back ? HUL_FOX_SHADE : HUL_FOX_BODY, 4);
  }
  // o corpo, com a sombra funda embaixo e o risco branco do dorso
  const body = catmullPts([P(-240, -10), P(-280, -140), P(-220, -280), P(-80, -330), P(40, -360), P(120, -330), P(150, -240), P(120, -120), P(60, -20), P(-60, 6)], 3);
  hulInkFill(ctx, body, HUL_FOX_BODY, 7);
  hulInkFill(ctx, catmullPts([P(-236, -14), P(-262, -110), P(-150, -60), P(-20, -40), P(60, -24), P(-60, 4)], 2), HUL_FOX_SHADE, 0.1);
  hulInkFill(ctx, catmullPts([P(-210, -120), P(-160, -96), P(-100, -110), P(-140, -150)], 2), HUL_FOX_DEEP, 0.1);
  // juba do peito: tufos em ziguezague
  const chest = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8; chest.push(P(lerp(40, 140, Math.sin(u * Math.PI) * 0.9) + (i % 2 ? 18 : -6), lerp(-330, -150, u))); }
  hulInkFill(ctx, catmullPts([P(20, -330)].concat(chest, [P(50, -150), P(10, -240)]), 1), HUL_FIRE_CORE, 4);
  ctx.strokeStyle = HUL_FIRE_CORE; ctx.lineWidth = 8 * sc; ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(-220, -200), P(-130, -292), P(0, -334)], 2)); ctx.stroke();
  hulFireEdge(ctx, body.slice(4, 22), 2, 20 * sc, t, 3);
}
// as nove caudas da raposa: leque enorme atrás, ou a espiral em volta do oponente
function hulFoxTails(ctx, st, D, t) {
  const { bx, sc, face, coil } = st, root = [bx - face * 220 * sc, -140 * sc], L = { fur: HUL_FIRE_LOOK.fur };
  const cx = D.x, cy = D.y - 100;
  for (let j = 0; j < 9; j++) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      // leque: sobe e abre para trás
      const a = (-168 + j * 15) * DEG + Math.sin(t * 1.6 + j * 0.7 + u * 2) * 0.12 * u + (j - 4) * 0.08 * u * u, r = 460 * sc * u;
      const fx = root[0] - face * Math.cos(a + Math.PI) * r * 0 + face * Math.cos(a) * r, fy = root[1] + Math.sin(a) * r;
      // espiral em volta dele
      const sa = j / 9 * TAU + u * 5 + t * 6, sr = lerp(230, 70, u);
      const sx = cx + Math.cos(sa) * sr, sy = cy + Math.sin(sa) * sr * 0.55;
      const k = coil * clamp(u * 1.6, 0, 1);
      pts.push([lerp(fx, sx, k), lerp(fy, sy, k)]);
    }
    hulDrawTail(ctx, pts, 74 * sc * (1 - coil * 0.4), 1, L, j * 3 + 1, t);
  }
}
FXD.hulXFox = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const f = hulCineF(env), M = env.M;
    if (f < 0) return;
    const A = M.fighters[e.slot], D = M.fighters[1 - e.slot], st = hulFoxState(f, A, D), t = env.time;
    if (st.burst || st.rise <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, st.rise * 1.6) * 0.96;
    hulFoxTails(ctx, st, D, t);
    hulFoxBody(ctx, st, t);
    // pescoço e cabeça: sentada a cabeça fica no alto; no salto ela vai até o oponente
    const sh = [st.bx + st.face * 90 * st.sc, -320 * st.sc];
    const h0 = [st.bx + st.face * 150 * st.sc, -470 * st.sc], h1 = [D.x - st.face * 150, D.y - 130];
    const bob = st.open * 14;
    const hx = lerp(h0[0], h1[0], st.pounce), hy = lerp(h0[1], h1[1], st.pounce) - bob;
    const neck = catmullPts([sh, [lerp(sh[0], hx, 0.5), lerp(sh[1], hy, 0.5) - 40 * st.sc], [hx - st.face * 40, hy + 10]], 3);
    ctx.fillStyle = HUL_FIRE_INK; taper(ctx, neck, 190 * st.sc, 130 * st.sc); ctx.fill();
    ctx.fillStyle = HUL_FOX_BODY; taper(ctx, neck, 172 * st.sc, 116 * st.sc); ctx.fill();
    ctx.strokeStyle = HUL_FIRE_CORE; ctx.lineWidth = 7 * st.sc; ctx.lineCap = 'round'; poly(ctx, neck.slice(1, -2).map(p => [p[0], p[1] - 40 * st.sc])); ctx.stroke();
    const howl = f >= 108 && f < 124 ? Math.sin((f - 108) / 16 * Math.PI) * -0.5 : 0;
    hulFoxHead(ctx, hx, hy, 1.1 * st.sc, st.face, howl + st.pounce * 0.15, st.open, st.eyes, t);
    ctx.restore();
  },
};
// o estouro: a raposa vira centenas de chamas que abrem para fora e caem
FXD.hulXShatter = {
  life: 1.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, rr = rng(e.seed);
    for (let i = 0; i < 46; i++) {
      const a = rr() * TAU, sp = 300 + rr() * 900, x = e.x + Math.cos(a) * sp * age, y = e.y + Math.sin(a) * sp * age * 0.7 + 420 * age * age;
      const r = (6 + rr() * 16) * (1 - k);
      if (r > 0.8) hulFlame(ctx, x, y, r, env.time, i);
    }
  },
};
// os nove fogos-fátuos voltando para o cóccix dela
FXD.hulXReturnFx = {
  life: 0.7,
  draw(ctx, e, age, env) {
    const M = env.M, A = M && M.fighters[e.slot], V = typeof G !== 'undefined' && G.views ? G.views[e.slot] : null;
    if (!A || !V || !V.S) return;
    const k = Ease.i2(Math.min(1, age / e.life)), to = [V.S.hip[0] - A.face * 30, V.S.hip[1] - 20];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU, x0 = e.x + Math.cos(a) * 260, y0 = e.y + Math.sin(a) * 180;
      const x = lerp(x0, to[0], k) + Math.sin(k * Math.PI) * Math.cos(a + 1) * 80, y = lerp(y0, to[1], k) - Math.sin(k * Math.PI) * 60;
      hulFlame(ctx, x, y, 9 * (1 - k * 0.5), env.time, i);
    }
  },
};
// as nove caudas dela acendendo, uma a uma (fogo em volta de cada cauda, preso na física dela)
FXD.hulXTailFire = {
  layer: 'back', life: 2,
  draw(ctx, e, age, env) {
    const V = typeof G !== 'undefined' && G.views ? G.views[e.slot] : null, ex = V && V.extra, f = hulCineF(env);
    if (!ex || f < 0 || f > 64) return;
    const j = HUL_TAIL_ORDER[e.i], r = ex.tails[j];
    if (!r || !r.ready) return;
    const P = r.pts;
    for (let k = 2; k < P.length; k += 2) hulFlame(ctx, P[k][0], P[k][1] - 6, 6 + k * 0.9, env.time, j * 9 + k);
  },
};

Object.assign(FXP.events, {
  hulXStart(e, G) {
    Effects.spawn('hulXNight', { life: 6 });
    if (typeof Music !== 'undefined') Music.duck(0.2, 0.6);
    void G;
  },
});

Object.assign(Supreme.extra, {
  hulXIgnite(e, G, A) {
    const i = e.o.i;
    Effects.spawn('hulXTailFire', { slot: A.slot, i, life: 1.2 });
    Sound.sfx('hulIgnite', 0.7, { pitch: 0.8 + i * 0.06 });
    if (i === 8) { Kairos.grade({ sat: 0.7, tint: [0.84, 1.0, 1.08], contrast: 1.14 }, 3.5, 0.9); Sound.sfx('hulChime', 1); }
  },
  hulXGather(e, G, A) {
    const v = G.views[A.slot];
    if (v && v.S) hulEmbers(v.S.hip[0] - A.face * 80, v.S.hip[1] - 100, 40, -90, 520, 140, 6);
    Kairos.shot({ dur: 1.0, zoom: [[0, 0], [1, -0.08]], panY: [[0, 0], [1, -120]] }, { dir: A.face });
    Sound.sfx('hulRumble', 1);
  },
  hulXFoxRise(e, G, A) {
    Effects.spawn('hulXFox', { slot: A.slot, life: 4.2 });
    Kairos.wave(A.x - A.face * 160, -300, { amp: 30, r: 900, life: 0.9 });
    Camera.shake(10, 1);
    Sound.sfx('hulFoxBlast', 0.5, { pitch: 0.6 });
  },
  hulXEyes() {
    Kairos.impactFrame(2, { ink: [4, 24, 30], paper: [214, 252, 244] });
    Kairos.bloom(0.8, 0.6);
    Sound.sfx('hulChime', 1, { pitch: 0.5 });
  },
  hulXHowl(e, G, A) {
    Sound.sfx('hulHowl', 1);
    Camera.shake(14, 0.8);
    Kairos.wave(A.x - A.face * 60, -470, { amp: 40, r: 1200, life: 0.9 });
    Kairos.chroma(0.6, 0.6);
    Kairos.gust(A.x, A.face * 700, 900);
  },
  hulXPounce(e, G, A) {
    Kairos.shot('push', { dir: A.face });
    Effects.spawn('speedlines', { dir: A.face, life: 0.4, n: 30, alpha: 0.5 });
    Sound.sfx('hulDash', 1, { pitch: 0.6 });
  },
  hulXBite(e, G, A, D) {
    Kairos.shot('bump', { dir: A.face });
    hulEmbers(D.x, D.y - 120, 16, -90, 480, 300, 5);
    Camera.shake(12, 0.24);
  },
  hulXCoil(e, G, A, D) {
    Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.5, 0.12]], dutch: [[0, 0], [0.5, 3]] }, { dir: A.face });
    hulFurPuff(D.x, D.y - 110, 20);
    Sound.sfx('hulFan', 1, { pitch: 0.6 });
  },
  hulXGlow(e, G, A, D) { Kairos.bloom(1, 0.4); Kairos.light(D.x, D.y - 110, [127, 227, 210], 600, 0.6, 0.8); Sound.sfx('hulIgnite', 1, { pitch: 0.5 }); },
  hulXBurst(e, G, A, D) {
    Effects.spawn('hulXShatter', { x: D.x, y: D.y - 160, life: 1.2 });
    Kairos.debris('hulFurTuft', D.x, D.y - 120, 24, { spread: 360, speed: 1100, size: 10, life: 1.8, colors: HUL_COLORS, z: 120, vz: 200, floats: true });
    Sound.sfx('hulFoxBlast', 1);
  },
  hulXReturn(e, G, A, D) { Effects.spawn('hulXReturnFx', { slot: A.slot, x: D.x, y: D.y - 160, life: 0.7 }); Sound.sfx('hulGrow', 1); },
  hulXSettle(e, G, A) { const v = G.views[A.slot]; if (v && v.S) Effects.spawn('hulFlameFx', { follow: () => v.S.hF, r: 9, rise: 30, life: 0.8 }); },
});
