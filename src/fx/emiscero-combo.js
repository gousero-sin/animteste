// Emiscero: os efeitos dos golpes, em traço 2D por cima do furacão 3D. O vocabulário é curto e sempre o mesmo, para a
// tempestade ser lida de relance: a PINCELADA (vento, cheia no meio e fina nas pontas), o CARACOL (o ar que enrola na
// ponta do golpe), o ANEL DO OLHO (o vazio calmo que abre onde a palma encosta), a LASCA (pedra facetada) e o RAIO curto.
// Tudo com contorno de tinta. Mão = caracol e anel; pé = pincelada longa, poeira e lasca.
'use strict';

const EMS_FX = Object.freeze({ ink: '#0b1016', pale: '#dce9f2', white: '#ffffff', mid: '#8fa6bd', deep: '#33415a', bolt: '#ffe9a8', light: '#7fd4ff', rock: '#6f7f8c', tile: '#8f5a3c', dust: '184,196,203' });
const emsK4 = () => typeof Kairos !== 'undefined';

// uma tira de largura variável: pts centrais, largura w(u); contorno e miolo
function emsStrip(ctx, pts, w, fill, ink = 3, a = 1) {
  const n = pts.length; if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, k = w(i / (n - 1));
    L.push([pts[i][0] - dy / d * k, pts[i][1] + dx / d * k]); R.push([pts[i][0] + dy / d * k, pts[i][1] - dx / d * k]);
  }
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath();
  if (ink) { ctx.strokeStyle = EMS_FX.ink; ctx.lineWidth = ink * 2; ctx.stroke(); }
  ctx.fillStyle = fill; ctx.fill(); ctx.restore();
}
const emsTaper = w => u => w * Math.sin(Math.PI * Math.pow(u, 0.62));
function emsRockPath(ctx, x, y, r, rot, seed) {
  const g = rng(seed), n = 6; ctx.beginPath();
  for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, k = r * (0.72 + g() * 0.42); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); }
  ctx.closePath();
}
function emsRock2(ctx, x, y, r, rot, seed, fill = EMS_FX.rock) {
  emsRockPath(ctx, x, y, r, rot, seed); ctx.lineJoin = 'round'; ctx.strokeStyle = EMS_FX.ink; ctx.lineWidth = Math.max(3, r * 0.42); ctx.stroke(); ctx.fillStyle = fill; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(11,16,22,0.42)'; ctx.fillRect(x - r * 2, y + r * 0.12, r * 4, r * 2); ctx.restore();
}

// ---------- primitivas ----------
// pincelada: arco de a0 a a1 (graus), que corre e se apaga pela cauda
FXD.emsBrush = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env), u = age / e.life, head = Ease.o(clamp(u * 2.2, 0, 1)), tail = Ease.i2(clamp((u - 0.25) / 0.75, 0, 1)), P = [], sq = e.squash || 1, r = e.r * (1 + 0.1 * u);
    if (head - tail < 0.02) return;
    for (let i = 0; i <= 16; i++) { const a = lerp(e.a0, e.a1, lerp(tail, head, i / 16)) * DEG; P.push([p[0] + Math.cos(a) * r * (e.dir || 1), p[1] + Math.sin(a) * r * sq]); }
    emsStrip(ctx, P, emsTaper(e.w || 14), e.color || EMS_FX.pale, 3);
    if (!e.thin) emsStrip(ctx, P.map(q => [lerp(q[0], p[0], 0.1), lerp(q[1], p[1], 0.1)]), emsTaper((e.w || 14) * 0.36), e.hot || EMS_FX.mid, 0, 0.9);
  },
};
// a mesma pincelada por trás dos corpos
FXD.emsBrushB = Object.assign({}, FXD.emsBrush, { layer: 'back' });
// lufada reta: riscos paralelos com a ponta enrolada
FXD.emsGust = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env), u = age / e.life, R = rng(e.seed || 1), n = e.n || 3;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate((e.rot || 0) * DEG); ctx.scale(e.dir || 1, 1);
    for (let j = 0; j < n; j++) {
      const y = (j - (n - 1) / 2) * (e.gap || 22) + (R() - 0.5) * 8, L = e.len * (0.7 + R() * 0.5), h = Ease.o(clamp(u * 1.9 - j * 0.08, 0, 1)), t = Ease.i(clamp((u - 0.3) / 0.7, 0, 1)), cr = (e.curl || 13) * (0.8 + R() * 0.5), P = [], s = y > 0 ? 1 : -1;
      for (let i = 0; i <= 22; i++) {
        const q = lerp(t, h, i / 22);
        if (q < 0.62) P.push([q / 0.62 * L, y + Math.sin(q * 5) * 3]);
        else { const a = (q - 0.62) / 0.38 * 4.9, k = cr * (1 - (q - 0.62) * 1.5); P.push([L + Math.sin(a) * k, y - s * (cr - Math.cos(a) * k)]); }
      }
      if (h - t > 0.05) emsStrip(ctx, P, emsTaper((e.w || 7) * (1 - j % 2 * 0.3) * Math.min(1, (h - t) * 1.5)), j % 2 ? EMS_FX.mid : EMS_FX.pale, 2.6);
    }
    ctx.restore();
  },
};
// o anel do olho: vazio calmo que abre (círculo duplo, falhado como pincel seco)
FXD.emsEye = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env), u = Ease.o(age / e.life), r = lerp(e.r0 || 8, e.r1 || 60, u), w = (e.w || 9) * (1 - u) + 1.5, R = rng(e.seed || 3), s0 = R() * TAU;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(e.sx || 0.55, 1); ctx.globalAlpha *= 1 - u * u;
    for (const [c, k] of [[EMS_FX.ink, w + 5], [e.color || EMS_FX.white, w]]) { ctx.strokeStyle = c; ctx.lineWidth = k; ctx.beginPath(); ctx.arc(0, 0, r, s0, s0 + 5.2); ctx.stroke(); }
    ctx.strokeStyle = e.hot || EMS_FX.light; ctx.lineWidth = Math.max(1, w * 0.4); ctx.beginPath(); ctx.arc(0, 0, r * 0.66, s0 + 2, s0 + 6.4); ctx.stroke();
    ctx.restore();
  },
};
// lascas de pedra e telha com peso
FXD.emsChips = {
  layer: 'front', life: 0.55,
  step(e) {
    if (!e.b) { const R = rng(e.seed || 1); e.b = []; for (let i = 0; i < (e.n || 5); i++) { const a = ((e.ang === undefined ? -90 : e.ang) + (R() - 0.5) * (e.spread || 110)) * DEG, v = (e.v || 420) * (0.5 + R() * 0.7); e.b.push({ x: e.p[0], y: e.p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (e.size || 7) * (0.5 + R() * 0.8), a: R() * 6, w: (R() - 0.5) * 0.7, s: 1 + ((R() * 900) | 0) }); } }
    for (const b of e.b) { b.vy += 1700 * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.w; if (b.y > -2 && b.vy > 0) { b.y = -2; b.vy *= -0.3; b.vx *= 0.6; } }
  },
  draw(ctx, e, age) { if (!e.b) return; const k = 1 - clamp((age / e.life - 0.7) / 0.3, 0, 1); for (const b of e.b) emsRock2(ctx, b.x, b.y, b.r * k + 0.1, b.a, b.s, b.s % 3 ? EMS_FX.rock : EMS_FX.tile); },
};
// raio curto quebrado, amarelo com tinta
FXD.emsZap = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age) {
    const R = rng((e.seed || 1) + ((age * 30) | 0)), P = [], n = 7, a = e.a, b = e.b, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let i = 0; i <= n; i++) { const u = i / n, o = i % n ? (R() - 0.5) * d * 0.24 : 0; P.push([lerp(a[0], b[0], u) - (b[1] - a[1]) / d * o, lerp(a[1], b[1], u) + (b[0] - a[0]) / d * o]); }
    const k = 1 - age / e.life; ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
    for (const [c, w] of [[EMS_FX.ink, 9], [EMS_FX.bolt, 5], [EMS_FX.white, 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w * (e.w || 1) * (0.4 + k * 0.6); poly(ctx, P); ctx.stroke(); }
  },
};
// rolo de poeira no chão: bolas chatas com contorno que correm para fora
FXD.emsRoll = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age) {
    const u = Ease.o(age / e.life), R = rng(e.seed || 1), n = e.n || 5, B = [];
    for (let i = 0; i < n; i++) for (const s of e.dir ? [e.dir] : [-1, 1]) B.push([e.p[0] + s * ((e.r || 90) * u * (0.35 + i / n) + 10), e.p[1] - 6 - R() * 16 * u, (e.size || 17) * (0.6 + R() * 0.6) * (1 - u * u) * (1 - i / n * 0.3)]);
    for (const [c, g] of [[EMS_FX.ink, 3], ['#c3cdd4', 0]]) { ctx.fillStyle = c; ctx.beginPath(); for (const b of B) if (b[2] > 0.6) { ctx.moveTo(b[0] + b[2] + g, b[1]); ctx.ellipse(b[0], b[1], b[2] + g, b[2] * 0.66 + g, 0, 0, TAU); } ctx.fill(); }
    ctx.fillStyle = '#8b98a3'; ctx.beginPath(); for (const b of B) if (b[2] > 2) { ctx.moveTo(b[0] + b[2] * 0.7, b[1] + b[2] * 0.3); ctx.ellipse(b[0], b[1] + b[2] * 0.3, b[2] * 0.7, b[2] * 0.26, 0, 0, TAU); } ctx.fill();
  },
};
// o ar que corre para dentro (colher, chamar); hole deixa o miolo limpo para o rosto aparecer
FXD.emsInhale = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const p = fxPos(e, env), u = age / e.life, R = rng(e.seed || 1), n = e.n || 7;
    for (let i = 0; i < n; i++) { const a0 = i / n * TAU + R(), r = e.r || 120, P = []; for (let j = 0; j <= 8; j++) { const q = clamp(u * 1.35 - 0.3 + j * 0.045, 0, 1), d = 1 - q * (1 - (e.hole || 0)); P.push([p[0] + Math.cos(a0 + q * 1.5) * r * d, p[1] + Math.sin(a0 + q * 1.5) * r * d * 0.8]); } if (u < 0.95) emsStrip(ctx, P, emsTaper(e.w || 4.5), i % 3 ? EMS_FX.pale : EMS_FX.mid, 2.2); }
  },
};

// ---------- atalhos ----------
// a ponta do membro que bate (a mais adiantada na direção do golpe); sem esqueleto, o ponto escrito no golpe
function emsLimb(v, a, b, dir, p) { const S = v && v.S; if (!S || !S[a] || !S[b]) return p; const q = (S[a][0] - S[b][0]) * dir > 0 ? S[a] : S[b]; return Math.hypot(q[0] - p[0], q[1] - p[1]) < 90 ? [q[0], q[1]] : p; }
const emsAt = (F, o, dx = 0, dy = -110) => [F.x + F.face * (o && o.x !== undefined ? o.x : dx), F.y + (o && o.y !== undefined ? o.y : dy)];
const emsSpawnBrush = (p, dir, r, a0, a1, w, o) => Effects.spawn('emsBrush', Object.assign({ p, dir, r, a0, a1, w }, o));
const emsSpawnGust = (p, dir, len, n, o) => Effects.spawn('emsGust', Object.assign({ p, dir, len, n }, o));
const emsSpawnEye = (p, r1, o) => Effects.spawn('emsEye', Object.assign({ p, r1 }, o));
const emsSpawnChips = (p, n, ang, o) => Effects.spawn('emsChips', Object.assign({ p, n, ang }, o));
const emsSpawnRoll = (x, r, dir, o) => Effects.spawn('emsRoll', Object.assign({ p: [x, 0], r, dir }, o));
const emsSpawnZap = (a, b, w) => Effects.spawn('emsZap', { a, b, w });
function emsEvO(F, name) { const mv = moveOf(F); if (mv && mv.ev) for (const e of mv.ev) if (e[1] === name && Math.abs(e[0] - F.mf) <= 1) return e[2] || {}; return {}; }
const emsFx = (name, f) => { FXP.moves[name] = (F, view, o) => f(F, view, o && Object.keys(o).length ? o : emsEvO(F, name)); };

Object.assign(MVFX_SFX, {
  emsPalmFx: ['emsWhiff', 0.42], emsPressFx: ['emsWhiff', 0.55], emsStepFx: ['emsStep', 0.5], emsShoulderFx: ['emsStep', 0.7], emsTearFx: ['emsWhiffBig', 0.6], emsSoleFx: ['emsWhiffBig', 0.42], emsSweepFx: ['emsScrape', 0.45],
  emsWheelFx: ['emsWhiffBig', 0.5], emsFallFx: ['emsWhiffBig', 0.5], emsCloudStepFx: ['emsPuff', 0.5], emsLiftFx: ['emsRise', 0.5], emsGatherFx: ['emsInhale', 0.5], emsSowFx: ['emsSow', 0.9], emsCrossFx: ['emsWhiffBig', 0.8], emsSqueezeFx: ['emsSqueeze', 0.9],
  emsSpoutFx: ['emsRise', 0.9], emsCallFx: ['emsInhale', 0.9], emsFreeFx: ['emsBurst', 0.9], emsPluckFx: ['emsInhale', 0.8], emsSurfFx: ['emsWhiffBig', 0.7], emsZeroFx: ['emsDrop', 0.9],
  emsCircleFx: ['emsWhiff', 0.5], emsFrontFx: ['emsWhiffBig', 0.5], emsNapeFx: ['emsWhiffBig', 0.5], emsSpiralFx: ['emsWhiffBig', 0.6], emsPassFx: ['emsWhiff', 0.5], emsRingFx: ['emsWhiffBig', 0.5], emsGroundEyeFx: ['emsHush', 0.7],
});

// ---------- base ----------
emsFx('emsPalmFx', (F, v, o) => {
  const p = emsLimb(v, 'hF', 'hB', F.face, emsAt(F, o, 106)), b = o.big || 0;
  if (o.k === 3) emsSpawnBrush([p[0] - F.face * 50, p[1] + 10], F.face, 60, -120, 40, 9);
  else emsSpawnGust([p[0] - F.face * 6, p[1]], F.face, 48 + b * 26, 2 + b, { w: 4 + b * 1.6, gap: 24 + b * 6, curl: 11 + b * 4 });
  if (o.k === 2 || b) emsSpawnEye(p, 34 + b * 22, { w: 6 + b * 3 });
});
emsFx('emsPressFx', (F, v, o) => { const p = emsAt(F, o, 92, -70), s = (o.s || 1) * (o.big ? 1.25 : 1); emsSpawnBrush([p[0], p[1] - 40 * s], F.face, 74 * s, -80, 62, 15 * s); emsSpawnRoll(p[0], 90 * s, 0, { n: 4 }); });
emsFx('emsStepFx', F => { emsSpawnRoll(F.x - F.face * 26, 74, -F.face, { n: 4, size: 14 }); });
emsFx('emsShoulderFx', F => { emsSpawnRoll(F.x - F.face * 30, 120, -F.face); emsSpawnGust([F.x - F.face * 30, F.y - 100], F.face, 84, 3, { w: 8, gap: 34 }); });
emsFx('emsTearFx', (F, v, o) => { const b = o.big || 0, p = [F.x + F.face * 40, F.y - 112]; emsSpawnBrush(p, F.face, 96 + b * 16, -150, 60, 17 + b * 5); emsSpawnBrush(p, F.face, 70, -130, 80, 8, { life: 0.3, color: EMS_FX.mid }); if (b) emsSpawnChips([p[0] + F.face * 80, p[1] + 30], 4, F.face > 0 ? -30 : -150); });
emsFx('emsSoleFx', (F, v, o) => {
  const d = (o.x || 1) < 0 ? -1 : 1, dir = F.face * d, p = emsLimb(v, 'fF', 'fB', dir, emsAt(F, o, 116, -86)), b = o.big || 0;
  emsSpawnGust([p[0] - dir * 14, p[1] - 6], dir, 56 + b * 30, 2 + b, { w: 5 + b * 2, gap: 30 + b * 6, curl: 13 + b * 4 });
  if (o.k === 1) emsSpawnBrush([p[0] - dir * 60, p[1] + 14], dir, 70, 70, -40, 10);
  if (o.k === 2) emsSpawnBrush([p[0] - dir * 60, p[1] - 10], dir, 72, -90, 30, 10);
  if (b) emsSpawnRoll(F.x, 100, 0);
});
emsFx('emsSweepFx', (F, v, o) => { const s = o.s || 1, x = F.x + F.face * 18; emsSpawnBrush([x, F.y - 20], F.face, (o.x || 100) * 0.9, o.k ? 172 : 10, o.k ? 10 : 172, 13 * s, { squash: 0.24, life: 0.28 }); emsSpawnRoll(x + F.face * 60, 80 * s, F.face, { n: 4, size: 13 }); });
emsFx('emsWheelFx', F => { emsSpawnBrush([F.x, F.y - 104], F.face, 104, -200, 60, 18, { life: 0.32 }); emsSpawnBrush([F.x, F.y - 104], F.face, 80, -160, 90, 7, { life: 0.36, color: EMS_FX.mid }); });
emsFx('emsFallFx', (F, v, o) => { const b = o.big || 0; for (let i = -1; i <= 1; i++) emsSpawnGust([F.x + i * 30, F.y - 170 + Math.abs(i) * 24], 1, 80 + b * 30, 1, { rot: 90, w: 7 + b * 2, curl: 10 }); if (b) emsSpawnBrush([F.x + F.face * 14, F.y - 90], F.face, 92, -110, 70, 16); });
emsFx('emsCloudStepFx', (F, v, o) => { emsSpawnRoll(F.x + F.face * (o.x || 0), 62, 0, { p: [F.x + F.face * (o.x || 0), F.y], n: 3, size: 13 }); });
emsFx('emsLiftFx', (F, v, o) => {
  const p = emsAt(F, { x: o.x }, 66, -100), b = o.big || 0;
  if (o.k) emsSpawnBrush([p[0] - F.face * 44, p[1]], F.face, 84 + b * 12, 66, -70, 13 + b * 4); else emsSpawnBrush([p[0] - F.face * 40, p[1] - 10], F.face, 82 + b * 14, 74, -86, 14 + b * 4);
  emsSpawnGust([p[0], p[1] + 34], 1, 70 + b * 30, 1 + b, { rot: -90, w: 7, gap: 26, curl: 10 });
});
emsFx('emsGatherFx', (F, v, o) => { Effects.spawn('emsInhale', { follow: () => (v && v.S && v.S.hF ? [v.S.hF[0], v.S.hF[1]] : [F.x, F.y - 90]), r: o.big ? 170 : 104, n: o.big ? 10 : 6, w: o.big ? 6 : 4.5, life: o.big ? 0.3 : 0.2 }); });

// ---------- especiais ----------
emsFx('emsSowFx', F => { const p = [F.x + F.face * 76, F.y - 58]; emsSpawnBrush(p, F.face, 58, -170, 90, 15); emsSpawnBrush(p, F.face, 34, 20, 300, 8, { life: 0.34, color: EMS_FX.mid }); emsSpawnRoll(p[0], 110, 0, { n: 6 }); });
emsFx('emsCrossFx', F => { emsSpawnGust([F.x - F.face * 90, F.y - 96], F.face, 150, 4, { w: 9, gap: 30, curl: 16, life: 0.32 }); emsSpawnRoll(F.x - F.face * 20, 130, -F.face, { n: 6 }); if (emsK4()) Kairos.shot('dash', { dir: F.face }); });
emsFx('emsSqueezeFx', F => { const p = [F.x + F.face * 46, F.y - 104]; for (const s of [-1, 1]) emsSpawnGust([p[0] - s * 104, p[1]], s, 84, 2, { w: 8, gap: 34, curl: 14 }); emsSpawnEye(p, 20, { r0: 84, w: 3, life: 0.24 }); });
emsFx('emsSpoutFx', F => { const x = F.x + F.face * 40; Effects.spawn('emsBrushB', { p: [x - F.face * 40, F.y - 150], dir: F.face, r: 122, a0: 78, a1: -84, w: 21, life: 0.32 }); for (let i = 0; i <= 1; i++) emsSpawnGust([x + F.face * (14 + i * 32), F.y - 90 - i * 30], 1, 160 - i * 30, 1, { rot: -90, w: 7, curl: 14, life: 0.34 }); emsSpawnRoll(x, 110, 0); });
emsFx('emsCallFx', (F, v) => { Effects.spawn('emsInhale', { follow: () => (v && v.S ? [v.S.neck[0], v.S.neck[1] + 34] : [F.x, F.y - 110]), r: 230, n: 12, w: 7, life: 0.34 }); });
emsFx('emsFreeFx', F => {
  const p = [F.x, F.y - 100]; emsSpawnEye(p, 210, { w: 16, sx: 0.9, life: 0.38 });
  for (const s of [-1, 1]) { emsSpawnBrush(p, s, 128, -100, 70, 20, { life: 0.34 }); emsSpawnGust([F.x + s * 40, F.y - 90], s, 120, 3, { w: 9, gap: 40, curl: 17, life: 0.34 }); }
  emsSpawnRoll(F.x, 200, 0, { n: 7, size: 22 }); Camera.shake(8, 0.22); if (emsK4()) Kairos.shot('slam', { dir: F.face });
});
emsFx('emsPluckFx', F => { const p = [F.x + F.face * 118, F.y - 96]; emsSpawnBrush(p, -F.face, 74, 150, -110, 17); emsSpawnBrush(p, -F.face, 52, 190, -40, 8, { color: EMS_FX.mid, life: 0.3 }); emsSpawnRoll(p[0], 90, 0); });
emsFx('emsSurfFx', F => { emsSpawnGust([F.x - F.face * 60, F.y - 80], F.face, 140, 3, { w: 10, gap: 26, curl: 16 }); emsSpawnBrush([F.x + F.face * 20, F.y - 70], F.face, 96, 100, -30, 16); });
emsFx('emsZeroFx', F => { emsSpawnEye([F.x, F.y - 100], 110, { w: 12, sx: 1, life: 0.3 }); for (let i = -1; i <= 1; i++) emsSpawnGust([F.x + i * 46, F.y - 260 + Math.abs(i) * 40], 1, 150, 1, { rot: 90, w: 10, curl: 16, life: 0.34 }); });

// ---------- combos: cada um com o seu desenho ----------
emsFx('emsCircleFx', (F, v, o) => { const k = o.k || 0, p = [F.x + F.face * 50, F.y - 116]; emsSpawnBrush(p, F.face, 62 + k * 20, -200 + k * 60, 40 + k * 60, 11 + k * 4, { life: 0.26 + k * 0.05 }); if (k === 2) emsSpawnEye([p[0] + F.face * 60, p[1]], 70, { w: 11 }); });
emsFx('emsFrontFx', (F, v, o) => { const k = o.k || 0, p = [F.x + F.face * 70, F.y + (o.y || -96 + k * 8)]; emsSpawnBrush(p, F.face, 78 + k * 12, k % 2 ? 84 : -96, k % 2 ? -70 : 60, 13 + k * 4); if (k === 2) emsSpawnRoll(p[0], 130, 0); });
emsFx('emsNapeFx', F => { const p = [F.x + F.face * 60, F.y - 120]; emsSpawnBrush(p, -F.face, 78, -150, 40, 15); emsSpawnBrush(p, -F.face, 54, -100, 80, 7, { color: EMS_FX.mid }); });
emsFx('emsSpiralFx', F => { for (let i = 0; i < 3; i++) emsSpawnBrush([F.x + F.face * 40, F.y - 60 - i * 54], F.face, 62 + i * 12, -170, 150, 11, { squash: 0.34, life: 0.26 + i * 0.05 }); });
emsFx('emsPassFx', (F, v, o) => { const d = o.k ? -F.face : F.face; emsSpawnGust([F.x - d * 70, F.y - 90], d, 120, 3, { w: 8, gap: 34 }); emsSpawnRoll(F.x, 90, -d); });
emsFx('emsRingFx', (F, v, o) => { const s = o.k ? 1.25 : 1; emsSpawnBrush([F.x, F.y - 86], F.face, 124 * s, 176, -20, 16 * s, { squash: 0.3, life: 0.3 }); emsSpawnBrush([F.x, F.y - 86], -F.face, 124 * s, 160, 20, 9 * s, { squash: 0.3, life: 0.36, color: EMS_FX.mid }); });
emsFx('emsGroundEyeFx', (F, v, o) => { const x = F.x + F.face * (o.x || 78); emsSpawnEye([x, F.y - 6], 120, { sx: 1, w: 12, life: 0.42 }); emsSpawnRoll(x, 150, 0, { n: 6 }); });

// ---------- impactos ----------
function emsHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (21 + dmg * 0.15) * s, color: '220,233,242', spikeColor: '255,255,255', spikes: 5, dir: dir > 0 ? 0 : 180, spread: 120 });
  if (big >= 2) { Camera.shake(12, 0.3); if (emsK4()) { Kairos.impactFrame(2, { ink: [11, 16, 22], paper: [220, 233, 242] }); Kairos.shot('slam', { dir }); } }
}
Object.assign(FXP.hitTypes, {
  // a palma: o olho abre no ponto do toque e o ar enrola para fora
  emsPalm: (x, y, dir, big, dmg) => {
    emsHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big);
    emsSpawnEye([x, y], 36 + dmg * 0.4 + big * 14, { w: 7 + big * 3 });
    emsSpawnGust([x, y], dir, 38 + dmg * 0.5, 2 + big, { w: 5 + big * 2, gap: 24, curl: 10 + big * 4 });
    Camera.shake(2 + big * 3, 0.12);
  },
  // a sola: baque, poeira e lascas
  emsSole: (x, y, dir, big, dmg) => {
    emsHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    emsSpawnBrush([x - dir * 34, y], dir, 46 + dmg * 0.24, -62, 58, 7 + big * 3);
    emsSpawnChips([x, y], 3 + big * 2, dir > 0 ? -40 : -140, { size: 6 + big * 2 });
    Camera.shake(3 + big * 3, 0.14);
  },
  // o vento: redemoinho em volta do corpo do rival
  emsGale: (x, y, dir, big, dmg) => {
    emsHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    // o redemoinho dá a volta no corpo: a metade de trás é grossa, a da frente é um fio (o rival continua à vista)
    for (let i = 0; i < 2 + big; i++) {
      const o = { p: [x, y + 40 - i * 40], dir: i % 2 ? dir : -dir, r: 70 + dmg * 0.3 + i * 6, squash: 0.3, life: 0.26 + i * 0.05 };
      Effects.spawn('emsBrushB', Object.assign({ a0: -190, a1: 10, w: 13 }, o)); Effects.spawn('emsBrush', Object.assign({ a0: 5, a1: 175, w: 4.5, thin: true }, o));
    }
    emsSpawnZap([x - dir * 30, y - 60], [x + dir * 34, y + 40], 0.8 + big * 0.2); emsSpawnChips([x, y], 2 + big * 2, -90);
    Camera.shake(4 + big * 3, 0.16);
  },
  // a pedra: estilhaça em lascas grandes, sem vento
  emsRock: (x, y, dir, big, dmg) => {
    emsHitCore(x, y, dir, dmg, 1.05, big);
    emsSpawnChips([x, y], 7 + big * 3, dir > 0 ? -50 : -130, { size: 10, v: 520, spread: 150 });
    emsSpawnBrush([x, y], dir, 44, -120, 100, 7); Camera.shake(4, 0.13);
  },
  // o dedo: quase nada na tela; só o anel, enorme e fino
  emsTouch: (x, y) => { emsSpawnEye([x, y], 300, { w: 14, sx: 1, life: 0.7, r0: 4 }); emsSpawnEye([x, y], 150, { w: 7, sx: 1, life: 0.5, r0: 2, color: EMS_FX.light }); },
});
