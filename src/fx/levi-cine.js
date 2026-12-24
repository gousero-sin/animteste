// Tiamara: o supremo A HORA DE COMER (só apresentação; posições e danos estão em CINE.lvtBocas, moves/levi-special.js).
// O mar sobe atrás do palco. As cinco cabeças crescem até o tamanho de navios, saem da água em volta da câmera e olham para
// baixo. Uma a uma mordem de cinco direções: Sal de cima à esquerda, Abismo do FUNDO, Veneno do outro lado, Trovão do alto,
// Coral da frente, passando pela câmera. Por fim as cinco fecham juntas e a tela é vista de dentro da boca. Enquanto o
// rival cai, Tiamara faz carinho no focinho da Coral.
// As gigantes são as MESMAS cinco cabeças do corpo dela, em escala 4 (lvtGiantAt diz onde; lvtGiantsPose põe na cena).
'use strict';

const LVT_XG = { on: false, cx: 0, side: 1, dx: 0 };
const lvtXCine = M => (M && M.cine && M.cine.id === 'lvtBocas' ? M.cine : null);
//               casa: x (do lado dela para o do rival), y, z, escala
const LVT_GIANTS = [[-430, 430, -330, 3.5], [-30, 330, -820, 5], [560, 380, -300, 3.6], [330, 520, -560, 3.9], [-560, 190, 150, 2.7]];
const LVT_GIANT_BASE = [-760, -190, 900, 720, -900];   // onde cada pescoço sai do mar
const LVT_X_UP = 52, LVT_X_DOWN = 208;

// onde está a gigante k no quadro f (coordenadas da vista 3D: y para cima)
function lvtGiantAt(k, f) {
  const [gx, gy, gz, s] = LVT_GIANTS[k], X = LVT_XG, t0 = LVT_X_UP + k * 6, up = Ease.o(clamp((f - t0) / 30, 0, 1)), down = Ease.i2(clamp((f - LVT_X_DOWN - k * 2) / 18, 0, 1)), w = f * 0.05 + k * 1.7;
  const home = [X.cx + X.side * gx + Math.sin(w) * 22, lerp(-560, gy, up) + Math.sin(w * 1.3) * 16 - down * 1150, gz + Math.cos(w * 0.8) * 20];
  const T = [X.dx, 105, 0], v = lvtNorm([T[0] - home[0], T[1] - home[1], T[2] - home[2]]), bite = LVT_X_BITES[k][0], fin = LVT_X_FINAL;
  // o bote: recua, abre, chega no quadro exato do dano e volta
  let u = 0, jaw = 0.12 + 0.05 * Math.sin(w * 2);
  if (f < 90 && f > t0 + 16) jaw = Math.max(jaw, 0.95 * Math.sin(Math.PI * clamp((f - t0 - 16) / 24, 0, 1)));
  const lunge = (at, wind, back) => { if (f < at - wind || f > at + back) return null; if (f < at - wind * 0.45) return -0.12 * Ease.sine((f - at + wind) / (wind * 0.55)); if (f <= at) return lerp(-0.12, 1, Ease.i2((f - at + wind * 0.45) / (wind * 0.45))); return 1 - Ease.sine(clamp((f - at - 3) / (back - 3), 0, 1)); };
  const a = lunge(bite, 14, 17);
  if (a !== null) { u = a; jaw = f < bite - 1 ? clamp((f - bite + 14) / 9, 0, 1) : f < bite + 4 ? 0.06 : 0.3; }
  if (f >= 172) { const c = lunge(fin, 34, 14); if (c !== null) { u = c * 0.94; jaw = f < fin - 2 ? clamp((f - 174) / 12, 0, 1) : 0.05; } }
  const reach = 70 * s, tip = [T[0] - v[0] * reach, T[1] - v[1] * reach, T[2] - v[2] * reach];
  return { p: mxLerp3(home, tip, u), f: v, s: s * (1 - 0.14 * Math.max(0, u)), jaw, vis: up > 0.01 && down < 0.98, base: [X.cx + X.side * LVT_GIANT_BASE[k], -620, gz - 160] };
}
// a curva do pescoço da gigante: sai do mar e chega na nuca
function lvtGiantNeck(q) {
  const a = q.base, h = [q.p[0] - q.f[0] * 24 * q.s, q.p[1] - q.f[1] * 24 * q.s, q.p[2] - q.f[2] * 24 * q.s], c1 = [a[0], lerp(a[1], h[1], 0.75), a[2]], c2 = [h[0] - q.f[0] * 120 * q.s, h[1] - q.f[1] * 120 * q.s + 60, h[2] - q.f[2] * 120 * q.s], P = [];
  for (let i = 0; i <= LVT_NECK_N; i++) P.push(lvtBez(a, c1, c2, h, i / LVT_NECK_N));
  return P;
}
const lvtXGiants = M => { const c = lvtXCine(M); return c && c.f >= LVT_X_UP && c.f < 236 ? c : null; };
// chamado pelo corpo 3D dela no lugar da pose comum
function lvtGiantsPose(st, c) {
  const f = c.M.cine.f + c.alpha;
  for (const hd of st.heads) {
    const k = hd.k, q = lvtGiantAt(k, f), nk = st.necks[k];
    hd.g.visible = nk.tube.obj.visible = q.vis; if (hd.hood) hd.hood.visible = q.vis;
    const P = lvtGiantNeck(q), face = q.f[0] < 0 ? -1 : 1;
    nk.set(P, LVT_NECK_R.map(r => r * q.s), face); lvtAimHead(hd, c.K.T, q.p, q.f, q.s, 0); lvtPoseHead(hd, q.jaw, 0, [0, 0], c.t + k, null); lvtHoodOn(hd, c.K.T, P, q.f, q.s);
    hd.ink.set(7); nk.ink.set(7); lvtSpinesOn(st.spines, k, P, LVT_NECK_R, q.vis ? q.s : 0, face);
  }
  st.spines.done();
}

// ---------- o mar ----------
// quanto o mar já subiu (0 a 1) e quanto a noite caiu
const lvtSeaUp = f => Ease.sine(clamp((f - 12) / 44, 0, 1)) * (1 - Ease.sine(clamp((f - 214) / 34, 0, 1)));
function lvtSeaBand(ctx, cx, y, amp, len, ph, fill, foam, w) {
  const P = [], n = 44, L = 2300;
  for (let i = 0; i <= n; i++) { const x = -L / 2 + i / n * L, q = (x / len + ph) % 1, u = q < 0 ? q + 1 : q, crest = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.7); P.push([cx + x, y - crest * amp]); }
  poly(ctx, P.concat([[cx + L / 2, 700], [cx - L / 2, 700]])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  lvtLine(ctx, P, LVT_FX_INK, w + 5); lvtLine(ctx, P, foam, w);
  // a crista quebra: cachos de espuma só no alto da onda, e fios claros descendo pelo dorso
  for (let c = Math.floor((-L / 2) / len) - 1; c <= L / 2 / len + 1; c++) {
    const x = cx + (c + 0.5 - (ph % 1)) * len, h = y - amp;
    ctx.fillStyle = foam; ctx.strokeStyle = LVT_FX_INK; ctx.lineWidth = w * 0.7;
    for (const [dx, dy, r] of [[-0.62, 0.2, 0.13], [-0.36, 0.03, 0.2], [0, -0.03, 0.26], [0.34, 0.06, 0.18], [0.56, 0.22, 0.11]]) { circle(ctx, x + dx * amp, h + dy * amp, r * amp); ctx.fill(); ctx.stroke(); }
    for (const [dx, dy, r] of [[-0.36, 0.08, 0.17], [0, 0.03, 0.23], [0.34, 0.1, 0.15]]) { circle(ctx, x + dx * amp, h + dy * amp, r * amp); ctx.fill(); }
    ctx.globalAlpha *= 0.35; lvtLine(ctx, [[x - amp, h + amp * 0.75], [x - amp * 0.2, h + amp * 0.55], [x + amp * 0.8, h + amp * 0.85]], foam, w); lvtLine(ctx, [[x - amp * 0.3, h + amp * 1.05], [x + amp * 0.5, h + amp * 0.95], [x + amp * 1.3, h + amp * 1.2]], foam, w * 0.7); ctx.globalAlpha /= 0.35;
  }
}
FXD.lvtXSea = {
  layer: 'back', life: 9,
  draw(ctx, e, age, env) {
    const c = lvtXCine(env.M);
    if (!c) { e.life = age; return; }
    const f = c.f + (env.alpha || 0), u = lvtSeaUp(f), cx = LVT_XG.cx;
    if (u < 0.01) return;
    ctx.save(); ctx.globalAlpha = u; const g = ctx.createLinearGradient(0, -1300, 0, 0);
    g.addColorStop(0, '#04121B'); g.addColorStop(0.55, '#0B3440'); g.addColorStop(1, '#17636B'); ctx.fillStyle = g; ctx.fillRect(cx - 2400, -1700, 4800, 1760);
    // lua cheia atrás das cabeças
    ctx.fillStyle = 'rgba(214,246,236,0.14)'; circle(ctx, cx, -640, 330); ctx.fill(); ctx.fillStyle = 'rgba(214,246,236,0.9)'; circle(ctx, cx, -640, 210); ctx.fill(); ctx.fillStyle = 'rgba(150,196,190,0.55)'; for (const [x, y, r] of [[-70, -40, 44], [60, 50, 60], [40, -96, 26], [-60, 90, 30]]) { circle(ctx, cx + x, -640 + y, r); ctx.fill(); }
    ctx.restore();
    lvtSeaBand(ctx, cx, lerp(120, -330, u), 74, 520, f * 0.006, '#0A2F3B', '#4F9E9C', 4); lvtSeaBand(ctx, cx, lerp(120, -220, u), 66, 430, -f * 0.009, '#104B58', '#7CCBC0', 5); lvtSeaBand(ctx, cx, lerp(120, -112, u), 54, 360, f * 0.013, '#187079', '#B9F0E0', 6);
    if (lvtNo3D()) for (const k of [1, 3, 0, 2, 4]) { const q = lvtGiantAt(k, f), C = LVT_INK_2D[k]; if (!q.vis || f < LVT_X_UP) continue; const P = lvtGiantNeck(q).filter((_, i) => i % 2 === 0).map(p => [p[0], -p[1]]); lvtLine(ctx, P, LVT_FX_INK, 34 * q.s); lvtLine(ctx, P, C[0], 30 * q.s); lvtLine(ctx, P, C[1], 9 * q.s); lvtHead2D(ctx, k, q.p, q.f, q.s, q.jaw, 0); }
  },
};
// na frente: a lâmina de água nos pés e a boca por dentro
FXD.lvtXFront = {
  layer: 'front', life: 9,
  draw(ctx, e, age, env) {
    const c = lvtXCine(env.M);
    if (!c) { e.life = age; return; }
    const f = c.f + (env.alpha || 0), u = lvtSeaUp(f), cx = LVT_XG.cx;
    if (u > 0.02) { ctx.save(); ctx.globalAlpha = 0.86 * u; lvtSeaBand(ctx, cx, lerp(90, 6, u), 22, 260, f * 0.018, 'rgba(31,143,134,0.8)', '#E6FFF6', 4); ctx.restore(); }
    // a boca: a tela inteira entre duas arcadas; fecha em FINAL e se abre depois
    if (f > 180 && f < 226) lvtMaw(ctx, f < LVT_X_FINAL ? Ease.i2(clamp((f - 180) / (LVT_X_FINAL - 180), 0, 1)) : 1 - Ease.o(clamp((f - LVT_X_FINAL - 3) / 17, 0, 1)));
  },
};
function lvtMaw(ctx, k) {
  const V = Display.view, W = V.w, H = V.h, n = 9;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, V.x, V.y); ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    // a gengiva desce (ou sobe) até o meio; os dentes de cima e de baixo se encaixam
    const base = s < 0 ? lerp(-H * 0.34, H * 0.36, k) : lerp(H * 1.34, H * 0.64, k), out = s < 0 ? -H * 0.4 : H * 1.4, gum = [];
    for (let i = 0; i <= 24; i++) { const x = i / 24; gum.push([x * W, base + s * -1 * H * 0.12 * (1 - Math.pow(x * 2 - 1, 2)) * -1 + Math.sin(i * 1.9) * 5]); }
    for (let i = 0; i < n; i++) {
      const x = (i + (s < 0 ? 0.5 : 0)) / (n - (s < 0 ? 0 : 1)) * W, u = x / W * 2 - 1, y = base + s * H * 0.12 * (1 - u * u), L = H * (0.24 + 0.07 * (i % 2)) * (1 - 0.2 * Math.abs(u)), w = W / n * 0.42;
      const T = [[x - w, y + s * 34], [x - w * 0.55, y - s * L * 0.55], [x, y - s * L], [x + w * 0.62, y - s * L * 0.5], [x + w, y + s * 34]];
      lvtSoft(ctx, T, '#FFF4DC', LVT_FX_INK, 8); lvtLine(ctx, [[x - w * 0.5, y + s * 10], [x - w * 0.12, y - s * L * 0.6]], '#D9C7A0', w * 0.16);
    }
    lvtShape(ctx, gum.concat([[W, out], [0, out]]), '#7E1F33', LVT_FX_INK, 9);
    lvtLine(ctx, gum.map(p => [p[0], p[1] + s * 26]), '#B8405A', 16); lvtLine(ctx, gum.map(p => [p[0], p[1] + s * 74]), '#4E0F22', 30);
  }
  ctx.restore();
}

Object.assign(FXP.hitTypes, {
  // as cinco fecham: tudo ao mesmo tempo, cada uma com a sua luz
  lvtXFinal: (x, y, dir, big, dmg) => {
    lvtHitCore(x, y, dir, dmg, 2.3, 2);
    if (lvtK4()) { Kairos.impactFrame(3, { ink: [11, 17, 24], paper: [255, 240, 214] }); Kairos.shot('final', { dir }); Kairos.bloom(0.5, 0.5); }
    ScreenFX.doFlash(0.3, '214,246,236');
    for (let k = 0; k < 5; k++) Effects.spawn('lvtJaws', { p: [x, y], k, r: 90 + k * 34, n: 6 + k, rot: k * TAU / 5, life: 0.34 + k * 0.05 });
    lvtDropsAt(x, y, 30, -90, 980, 340, { size: 8, life: 0.9 }); lvtCrownAt(x, 210, 220, { n: 11, life: 0.6 }); lvtShards(x, y, 12, dir, [255, 123, 92], 720);
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 440, w: 13, color: LVT_FX_HI, life: 0.42 }); Camera.shake(19, 0.5);
  },
});
Object.assign(FXP.events, {
  lvtXSetup(e) { Object.assign(LVT_XG, { on: true, cx: e.cx, side: e.side, dx: e.dx }); Effects.spawn('lvtXSea', { life: 9 }); Effects.spawn('lvtXFront', { life: 9 }); },
});
Object.assign(Supreme.extra, {
  lvtXSea(e, G, A) { if (typeof Music !== 'undefined') Music.duck(0.3, 0.9); Sound.sfx('lvtTide', 1); if (lvtK4()) Kairos.grade({ sat: 1.08, tint: [0.92, 1.02, 1.05], contrast: 1.06 }, 4, 0.6); Camera.shake(5, 0.8); lvtCrownAt(A.x, 150, 110, { n: 11, life: 0.6 }); },
  lvtXRise() { Sound.sfx('lvtHorn', 0.9, { pitch: 0.72 }); for (let k = 0; k < 5; k++) lvtCrownAt(LVT_XG.cx + LVT_XG.side * LVT_GIANTS[k][0], 170, 200, { n: 9, life: 0.8 }); Camera.shake(8, 0.7); },
  lvtXLunge(e) { const k = (e.o && e.o.k) || 0; Sound.sfx('lvtVoice' + k, 1.1, { pitch: 0.6 }); Sound.sfx('lvtSurge', 0.8, { pitch: 0.8 }); },
  lvtXMaw() { Sound.sfx('lvtChorus', 1.1); Sound.sfx('lvtTide', 0.7, { pitch: 1.4 }); if (typeof Music !== 'undefined') Music.duck(0.15, 0.5); },
  lvtXCalm() { Sound.sfx('lvtPurr', 0.8); if (typeof Music !== 'undefined') Music.duck(1, 1.6); if (lvtK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8); },
});
