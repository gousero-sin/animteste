// Filó: o supremo A TOALHA DA APOSTA (só apresentação; posições e danos estão em CINE.filToalha, moves/filo-special.js).
// A feira escurece num anil de noite e a sombra da aranha da aposta aparece atrás, enorme, olhando. Os bilros giram em
// roda e a toalha se tece DO CENTRO PARA FORA em volta do rival. Ela é uma malha de fios de verdade (XPBD na vista: 12
// raios × 6 voltas, só puxa, não empurra): afunda onde Filó pisa, treme a cada estocada e, no último ponto, os
// alfinetes de fora correm para o meio, a renda se fecha no rival e estoura. Depois cai solta no chão.
'use strict';

const FIL_XN = 12, FIL_XR = 6;
const filXOn = M => M && M.cine && M.cine.id === 'filToalha';
const filXDir = (e, s) => { const a = (20 + s * 30) * DEG; return [Math.cos(a) * e.side, -Math.sin(a)]; };
// quanto a volta r já foi tecida no quadro f
const filXGrow = (f, r) => (r ? Ease.o(clamp((f - 8 - (r - 1) * 10) / 14, 0, 1)) : 1);
const filXRad = (e, r) => e.r * (0.12 + 0.88 * (r / (FIL_XR - 1)) ** 0.92);

function filXSeed(e) {
  e.n = [];
  for (let s = 0; s < FIL_XN; s++) for (let r = 0; r < FIL_XR; r++) e.n.push([e.cx, e.cy, e.cx, e.cy]);
  e.vibe = 0;
}
// um passo da malha
function filXStep(e, f, A, D) {
  const N = e.n, at = (s, r) => N[((s + FIL_XN) % FIL_XN) * FIL_XR + r], pull = clamp((f - 168) / 15, 0, 1), loose = f >= FIL_X_FINAL, shrink = lerp(1, 0.3, Ease.i2(pull)), ccx = lerp(e.cx, D.x, pull), ccy = lerp(e.cy, D.y - 88, pull);
  for (let s = 0; s < FIL_XN; s++) for (let r = 0; r < FIL_XR; r++) {
    const p = at(s, r), x = p[0], y = p[1], d = filXDir(e, s);
    p[0] += (x - p[2]) * 0.9; p[1] += (y - p[3]) * 0.9 + (loose ? 0.55 : 0.09); p[2] = x; p[3] = y;
    if (loose) { if (p[1] > -2) { p[1] = -2; p[2] = p[0]; } continue; }
    const g = filXGrow(f, r), R = filXRad(e, r) * g * shrink, tx = ccx + d[0] * R, ty = Math.min(-2, ccy + d[1] * R), k = r === FIL_XR - 1 ? 0.6 : r === 0 ? 0.5 : g < 1 ? 0.4 : 0.06;
    p[0] += (tx - p[0]) * k; p[1] += (ty - p[1]) * k;
    // o peso dela: a malha afunda e é arrastada em volta dos pés de quem corre
    const dx = p[0] - A.x, dy = p[1] - (A.y - 60), q = Math.hypot(dx, dy);
    if (r && r < FIL_XR - 1 && q < 74 && f > 74 && f < 156) { const w = 1 - q / 74; p[1] += 9 * w; p[0] += clamp(A.x - (e.ax === undefined ? A.x : e.ax), -30, 30) * 0.34 * w; }
  }
  e.ax = A.x;
  if (loose) return;
  for (let it = 0; it < 4; it++) for (let s = 0; s < FIL_XN; s++) for (let r = 1; r < FIL_XR; r++) {
    filXLink(at(s, r - 1), at(s, r), (filXRad(e, r) * filXGrow(f, r) - filXRad(e, r - 1) * filXGrow(f, r - 1)) * shrink * 1.04 + 1, r === FIL_XR - 1);
    filXLink(at(s, r), at(s + 1, r), 2 * Math.sin(Math.PI / FIL_XN) * filXRad(e, r) * filXGrow(f, r) * shrink * 1.05 + 1, false);
  }
}
function filXLink(a, b, len, pinB) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= len || d < 1e-6) return;
  const q = (d - len) / d * 0.8 * (pinB ? 1 : 0.5); a[0] += dx * q; a[1] += dy * q;
  if (!pinB) { b[0] -= dx * q; b[1] -= dy * q; }
}
function filXKick(e, x, y, v) { if (!e || !e.n) return; for (const p of e.n) { const dx = p[0] - x, dy = p[1] - y, d = Math.hypot(dx, dy) || 1, w = Math.max(0, 1 - d / 240) * v; p[2] -= dx / d * w; p[3] -= dy / d * w; } e.vibe = 1; }
const filXCloth = () => Effects.list.find(e => e.type === 'filXToalha');

// os fios: raios, voltas (cada volta com o seu ponto) e as flores dos cruzamentos
function filXDrawCloth(ctx, e, f) {
  const N = e.n, at = (s, r) => N[((s + FIL_XN) % FIL_XN) * FIL_XR + r], on = r => filXGrow(f, r) > 0.02;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const web = () => {
    ctx.beginPath();
    for (let s = 0; s < FIL_XN; s++) { ctx.moveTo(at(s, 0)[0], at(s, 0)[1]); for (let r = 1; r < FIL_XR; r++) if (on(r)) ctx.lineTo(at(s, r)[0], at(s, r)[1]); }
    for (let r = 0; r < FIL_XR; r++) if (on(r)) for (let s = 0; s < FIL_XN; s++) {
      const a = at(s, r), b = at(s + 1, r), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, bow = r === FIL_XR - 1 ? 0.3 : r % 2 ? 0.14 : -0.12, ox = mx - at(s, 0)[0], oy = my - at(s, 0)[1];
      const h = Math.hypot(ox, oy) || 1, w = Math.hypot(b[0] - a[0], b[1] - a[1]) * bow; ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx + ox / h * w * 2, my + oy / h * w * 2, b[0], b[1]);
    }
    ctx.stroke();
  };
  ctx.strokeStyle = FIL_FX_INK; ctx.lineWidth = 6; web();
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 3; web();
  // folhas cheias entre as voltas 2 e 3 (o "ponto cheio" da toalha) e as flores nos cruzamentos
  if (on(3)) for (let s = 0; s < FIL_XN; s += 2) {
    const a = at(s, 2), b = at(s, 3), dx = b[0] - a[0], dy = b[1] - a[1], w = 0.34;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0] + dx * 0.5 - dy * w, a[1] + dy * 0.5 + dx * w, b[0], b[1]); ctx.quadraticCurveTo(a[0] + dx * 0.5 + dy * w, a[1] + dy * 0.5 - dx * w, a[0], a[1]);
    ctx.fillStyle = '#efe6d2'; ctx.fill(); ctx.strokeStyle = FIL_FX_INK; ctx.lineWidth = 1.6; ctx.stroke();
  }
  for (let r = 1; r < FIL_XR; r += 2) if (on(r)) for (let s = 0; s < FIL_XN; s++) { const p = at(s, r), q = r === FIL_XR - 1 ? 6 : 4; ctx.fillStyle = FIL_FX_INK; circle(ctx, p[0], p[1], q + 1.4); ctx.fill(); ctx.fillStyle = r === FIL_XR - 1 ? FIL_C.brass : '#fff6e0'; circle(ctx, p[0], p[1], q); ctx.fill(); }
}
// a sombra da aranha da aposta: oito patas dobradas como as dela, quatro olhos de latão
function filXSpider(ctx, x, y, k, f, bow) {
  ctx.save(); ctx.globalAlpha = 0.82 * k; ctx.translate(x, y + bow * 46); ctx.fillStyle = ctx.strokeStyle = '#0d0f24'; ctx.lineCap = ctx.lineJoin = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = Math.sin(f * 0.05 + i * 1.4 + s) * 9, kx = s * (190 + i * 74), ky = -170 + i * 44 + w, tx = s * (250 + i * 118), ty = 330 - i * 14;
    ctx.lineWidth = 30 - i * 2; ctx.beginPath(); ctx.moveTo(s * 40, 0); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(tx, ty); ctx.stroke(); circle(ctx, kx, ky, 19); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(0, -78, 128, 104, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 34, 74, 62, 0, 0, TAU); ctx.fill();
  const blink = f % 74 < 5 ? 0.12 : 1;
  for (const [ex, ey, r] of [[-26, 34, 12], [26, 34, 12], [-50, 18, 7], [50, 18, 7]]) { ctx.fillStyle = '#d7a64a'; ctx.beginPath(); ctx.ellipse(ex, ey, r, r * blink, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

FXD.filXToalha = {
  layer: 'back', life: 9,
  step(e, age, env) {
    const M = env.M;
    if (!e.n) filXSeed(e);
    if (filXOn(M)) { e.f = M.cine.f; filXStep(e, e.f, M.fighters[M.cine.a], M.fighters[1 - M.cine.a]); } else { e.out = (e.out || 0) + 1; filXStep(e, 999, M.fighters[e.a], M.fighters[1 - e.a]); if (e.out > 24) e.life = age; }
    e.vibe *= 0.9;
  },
  draw(ctx, e) {
    if (!e.n) return;
    const f = e.f || 0, fall = clamp((f - FIL_X_FINAL) / 44, 0, 1), k = clamp(f / 18, 0, 1) * (1 - clamp((f - 176) / 26, 0, 1));
    if (k > 0.01) {
      ctx.save(); ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, -900, 0, 40);
      g.addColorStop(0, 'rgba(14,18,48,0.93)'); g.addColorStop(0.7, 'rgba(30,48,104,0.84)'); g.addColorStop(1, 'rgba(39,66,122,0.62)');
      ctx.fillStyle = g; ctx.fillRect(e.cx - 1800, -1300, 3600, 1300); ctx.restore();
      filXSpider(ctx, e.cx, -400, clamp((f - 14) / 26, 0, 1) * k, f, clamp((f - 160) / 14, 0, 1));
    }
    ctx.save(); ctx.globalAlpha = (1 - fall * fall) * (e.out ? 1 - e.out / 25 : 1);
    if (ctx.globalAlpha > 0.02) filXDrawCloth(ctx, e, f);
    ctx.restore();
    // os bilros que tecem: seis em roda na volta que está sendo feita, dois cruzando os outros
    if (f > 8 && f < 72) {
      const u = clamp((f - 8) / 60, 0, 1), R = lerp(24, e.r + 14, Ease.sine(u)), out = clamp((f - 62) / 10, 0, 1);
      ctx.save(); ctx.globalAlpha = 1 - out;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + f * 0.085 * (i % 2 ? 1 : -1), x = e.cx + Math.cos(a) * R, y = Math.min(-16, e.cy + Math.sin(a) * R), b = a + (i % 2 ? 1 : -1) * 1.9; filLine(ctx, [[e.cx + Math.cos(a) * R * 0.7, e.cy + Math.sin(a) * R * 0.7], [x, y]], '#fff6e0', 2); filBobbin(ctx, [x, y], [x + Math.cos(b) * 36, y + Math.sin(b) * 36], 1.35, false); }
      ctx.restore();
    }
  },
};
// na frente: a linha que sai das mãos dela para a toalha, e a renda que embrulha o rival no último ponto
FXD.filXFront = {
  layer: 'front', life: 9,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!filXOn(M)) { e.life = age; return; }
    const f = M.cine.f + (env.alpha || 0), A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], v = typeof G !== 'undefined' && G && G.views ? G.views[A.slot] : null, h = v && v.S ? v.S.hF : [A.x, A.y - 100], h2 = v && v.S ? v.S.hB : h;
    ctx.lineCap = 'round';
    const line = (a, b, sag) => { for (const [c, w] of [[FIL_FX_INK, 5], ['#fff6e0', 2.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]); ctx.stroke(); } };
    if (f > 22 && f < 72) { const u = clamp((f - 8) / 60, 0, 1), R = lerp(24, e.r, u); line(h, [e.cx - e.side * R * 0.94, e.cy + R * 0.34], 16 + Math.sin(f * 0.8) * 6); line(h2, [e.cx - e.side * R * 0.94, e.cy - R * 0.34], 22 + Math.cos(f * 0.8) * 6); }
    if (f >= 164 && f < FIL_X_FINAL) {
      const u = clamp((f - 168) / 15, 0, 1), sag = 34 * (1 - u); line(h, [D.x - e.side * 26, D.y - 104], sag); line(h2, [D.x - e.side * 26, D.y - 62], sag);
      ctx.globalAlpha = u;
      for (let i = 0; i < 5; i++) for (const [c, w] of [[FIL_FX_INK, 6.4], ['#fff6e0', 3.4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(D.x, D.y - 40 - i * 25, lerp(80, 31, Ease.o(u)), 9, (i % 2 ? 0.16 : -0.16), 0, Math.PI); ctx.stroke(); }
    }
  },
};

Object.assign(FXP.hitTypes, {
  // o último ponto: a renda estoura do rival para fora, em três rodas
  filXFinal: (x, y, dir, big, dmg) => {
    filHitCore(x, y, dir, dmg, 2.2, 2);
    if (filK4()) { Kairos.impactFrame(3, { ink: [20, 18, 27], paper: [255, 246, 224] }); Kairos.shot('final', { dir }); Kairos.bloom(0.5, 0.5); }
    ScreenFX.doFlash(0.28, '255,246,224');
    for (let i = 0; i < 3; i++) filMedal(x, y, 90 + i * 84, { n: 10 + i * 4, w: 4 - i * 0.6, rot: i * 0.3, life: 0.42 + i * 0.1 });
    filNeedleAt(x, y, dir, 12, 210, TAU, 7); filBits(x, y, 26, -90, 820, 340); filChips(x, y, 10, dir, 640);
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 420, w: 12, color: FIL_FX_BRASS, life: 0.42 });
    filDustAt(x, 12); Camera.shake(17, 0.45); filXKick(filXCloth(), x, y, 30);
  },
});
Object.assign(FXP.moves, {
  filXCallFx(F, view) { Sound.sfx('filBobbins', 1); Effects.spawn('filGatherRing', { follow: () => [view.S.neck[0], view.S.neck[1] + 10], r0: 230, life: 0.32 }); Camera.shake(3, 0.15); },
  filXTossFx(F, view) { const h = view.S.hF; Sound.sfx('filWhip', 0.9); for (let i = -2; i <= 2; i++) filStitchLine(h, [F.x + F.face * 214, F.y - 96 + i * 34], 0, i % 2 ? FIL_FX_BRASS : undefined, 0.26); },
});
Object.assign(FXP.events, {
  filXSetup(e) {
    const o = { cx: e.cx, cy: e.cy, r: e.r, side: e.side, a: e.slot, life: 9 };
    Effects.spawn('filXToalha', Object.assign({}, o)); Effects.spawn('filXFront', Object.assign({}, o));
  },
});
Object.assign(Supreme.extra, {
  filXWeave() { if (typeof Music !== 'undefined') Music.duck(0.35, 0.8); Sound.sfx('filWeave', 1); if (filK4()) Kairos.grade({ sat: 1.05, tint: [0.96, 0.98, 1.1], contrast: 1.05 }, 4, 0.5); },
  // cada raio: a corda da toalha canta uma nota acima
  filXRun(e, G, A) { const k = (e.o && e.o.k) || 0; Sound.sfx('filLine', 0.8, { pitch: 1 + k * 0.12 }); Sound.sfx('filPluck', 0.8, { pitch: 1 + k * 0.2 }); Effects.spawn('speedlines', { dir: A.face, life: 0.2, n: 6, alpha: 0.2 }); filXKick(filXCloth(), A.x, A.y - 60, 7); },
  filXPull() { Sound.sfx('filCinch', 1.1, { pitch: 0.8 }); Sound.sfx('filCreak', 1, { pitch: 0.7 }); if (typeof Music !== 'undefined') Music.duck(1, 1.4); if (filK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8); },
});
