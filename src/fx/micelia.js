// Micélia: peças de efeito, impactos e eventos da colônia. Linguagem: COGUMELO, FIO E ESPORO. O impacto é um leque de
// lamelas que se abre como o avesso de um chapéu (raios marfim e coral com contorno de tinta), um tufo de esporos de
// lóbulos redondos que incha e se desfaz, fios brancos que se ramificam e, nos golpes de raiz, cogumelos que saltam do
// chão. Nada aqui é folha, flor ou verde de planta: o único claro frio é o esporo luminoso (#BFE8C5). Os efeitos dos golpes
// estão em fx/micelia-combo.js, o tapete e os projéteis em fx/micelia-extra.js, o supremo em fx/micelia-cine.js.
'use strict';

const MCL_FX_IVORY = '241,228,203', MCL_FX_CORAL = '229,138,116', MCL_FX_WINE = '90,36,48', MCL_FX_SPORE = '191,232,197';
const MCL_FX_DUST = [206, 186, 160], MCL_FX_SPORE_RGB = [214, 236, 208];
const mclK4 = () => typeof Kairos !== 'undefined';

Object.assign(ELEMENT_SFX, { mclRootHit: 'mclPop', mclNet: 'mclThread', mclXFinal: 'mclPop' });

// ---------- o cogumelo (tapete, impactos, estipe, marca, assento, supremo) ----------
// (x, y) = o pé da haste; h = altura; o: { w meia largura do chapéu, open 0 fechado..1 aberto, lean, tone 0 vinho 1 marfim
// 2 coral, glow, plain (sem detalhe miúdo), back }
const MCL_TONES = [['#7a3040', '#4a1826', '#F1E4CB'], ['#F1E4CB', '#c9ae88', '#E58A74'], ['#E58A74', '#a94f45', '#FFF6E4']];
function mclShroom(ctx, x, y, h, o = {}) {
  if (!(h > 1)) return;
  const op = clamp(o.open === undefined ? 1 : o.open, 0, 1), w = (o.w || h * 0.42) * (0.5 + 0.5 * op), lean = (o.lean || 0) * h, [cap, dark, dot] = MCL_TONES[o.tone || 0];
  const ch = (o.ch || h * 0.4) * (1.25 - 0.25 * op), tx = x + lean, ty = y - h + ch * 0.75, sw = Math.max(1.6, (o.sw || h * 0.085)), ink = o.ink || Math.max(1.1, Math.min(4, h * 0.045));
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // a haste: engrossa no pé e se curva com a inclinação
  ctx.beginPath(); ctx.moveTo(x - sw * 1.5, y); ctx.quadraticCurveTo(x - sw * 0.7 + lean * 0.15, y - h * 0.4, tx - sw, ty);
  ctx.lineTo(tx + sw, ty); ctx.quadraticCurveTo(x + sw * 0.9 + lean * 0.15, y - h * 0.4, x + sw * 1.6, y); ctx.closePath();
  ctx.fillStyle = o.stem || '#EAD9BA'; ctx.fill(); ctx.strokeStyle = MCL_INK; ctx.lineWidth = ink; ctx.stroke();
  // as lamelas por baixo, o chapéu por cima
  const lip = ch * 0.28 * op;
  ctx.beginPath(); ctx.ellipse(tx, ty, w * 0.94, Math.max(0.6, lip), 0, 0, Math.PI); ctx.fillStyle = '#e2ab95'; ctx.fill(); ctx.stroke();
  if (!o.plain && h > 26) {
    ctx.strokeStyle = 'rgba(125,62,60,0.8)'; ctx.lineWidth = Math.max(0.8, h * 0.012); ctx.beginPath();
    for (let i = -4; i <= 4; i++) { const u = i / 4.6; ctx.moveTo(tx + u * w * 0.2, ty); ctx.lineTo(tx + u * w * 0.94, ty + lip * Math.sqrt(1 - u * u)); }
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(tx - w, ty + lip * 0.15);
  ctx.bezierCurveTo(tx - w * 1.02, ty - ch * 0.62, tx - w * 0.5, ty - ch * 1.02, tx, ty - ch);
  ctx.bezierCurveTo(tx + w * 0.5, ty - ch * 1.02, tx + w * 1.02, ty - ch * 0.62, tx + w, ty + lip * 0.15);
  ctx.quadraticCurveTo(tx, ty - ch * 0.12, tx - w, ty + lip * 0.15); ctx.closePath();
  ctx.fillStyle = cap; ctx.fill();
  ctx.strokeStyle = MCL_INK; ctx.lineWidth = ink; ctx.stroke();
  if (h > 11) {
    ctx.fillStyle = dot;
    for (const [u, v, r] of h > 26 ? [[-0.5, 0.42, 0.12], [-0.08, 0.72, 0.15], [0.36, 0.5, 0.13], [0.7, 0.2, 0.08], [-0.78, 0.14, 0.07], [0.08, 0.34, 0.07]] : [[-0.36, 0.44, 0.15], [0.26, 0.6, 0.18]]) { ctx.beginPath(); ctx.ellipse(tx + u * w, ty - ch * v, w * r, ch * r * 0.9, 0, 0, TAU); ctx.fill(); }
  }
  if (!o.plain && h > 26) {
    ctx.strokeStyle = dark; ctx.globalAlpha *= 0.6; ctx.lineWidth = ink * 1.3; ctx.beginPath(); ctx.moveTo(tx - w * 0.9, ty - ch * 0.12); ctx.quadraticCurveTo(tx - w * 0.86, ty - ch * 0.5, tx - w * 0.6, ty - ch * 0.74); ctx.stroke(); ctx.globalAlpha /= 0.6;
    ctx.strokeStyle = 'rgba(255,250,238,0.8)'; ctx.lineWidth = ink * 0.9; ctx.beginPath(); ctx.moveTo(tx + w * 0.42, ty - ch * 0.84); ctx.quadraticCurveTo(tx + w * 0.7, ty - ch * 0.66, tx + w * 0.82, ty - ch * 0.4); ctx.stroke();
  }
  if (o.glow > 0.02) { ctx.fillStyle = `rgba(${MCL_FX_SPORE},${0.55 * o.glow})`; ctx.beginPath(); ctx.ellipse(tx, ty - ch * 0.3, w * 1.25, ch * 1.05, 0, 0, TAU); ctx.fill(); }
}

// ---------- peças ----------
// o leque de lamelas: raios largos que se abrem do ponto do golpe para a frente
FXD.mclGillFan = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 9, R = (e.r || 40) * (0.5 + 0.6 * Ease.o(Math.min(1, k * 3))), arc = e.arc || TAU * 0.8, a0 = (e.rot || 0) - arc / 2;
    ctx.globalAlpha = 1 - k * k * k; ctx.lineJoin = 'round';
    const rim = [];
    for (let i = 0; i <= n * 2; i++) { const a = a0 + arc * i / (n * 2), r = R * (i % 2 ? 1 + rr() * 0.1 : 0.86); rim.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    const hole = R * clamp(k * 1.2 - 0.1, 0.12, 0.9), inn = [];
    for (let i = n * 2; i >= 0; i--) { const a = a0 + arc * i / (n * 2); inn.push([x + Math.cos(a) * hole, y + Math.sin(a) * hole]); }
    const out = catmullPts(rim, 3).concat(inn);
    poly(ctx, out); ctx.closePath(); ctx.fillStyle = `rgba(${MCL_FX_IVORY},1)`; ctx.fill(); ctx.strokeStyle = MCL_INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = `rgba(${e.color || MCL_FX_CORAL},0.95)`; ctx.lineWidth = Math.max(1, R * 0.06 * (1 - k)); ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 1; i < n * 2; i++) { const a = a0 + arc * i / (n * 2), r = R * (i % 2 ? 0.95 : 0.7); ctx.moveTo(x + Math.cos(a) * (hole + 2), y + Math.sin(a) * (hole + 2)); ctx.lineTo(x + Math.cos(a) * Math.max(hole + 3, r), y + Math.sin(a) * Math.max(hole + 3, r)); }
    ctx.stroke();
  },
};
// o tufo: lóbulos redondos que incham, com contorno, e os esporos que sobram no ar
FXD.mclPuff = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 6, R = (e.r || 30) * (0.45 + 0.75 * Ease.o(k)), L = [];
    for (let i = 0; i < n; i++) { const a = rr() * TAU, d = R * (0.3 + rr() * 0.75); L.push([x + Math.cos(a) * d + (e.vx || 0) * age, y + Math.sin(a) * d * 0.7 - (e.rise || 26) * k, R * (0.34 + rr() * 0.3) * (1 - k * 0.55)]); }
    const al = k > 0.45 ? (1 - k) / 0.55 : 1;
    ctx.globalAlpha = al * 0.85; ctx.fillStyle = MCL_INK; ctx.beginPath(); for (const [a, b, r] of L) { ctx.moveTo(a + r + 2, b); ctx.arc(a, b, r + 2, 0, TAU); } ctx.fill();
    ctx.globalAlpha = al; ctx.fillStyle = `rgba(${e.color || '232,240,216'},1)`; ctx.beginPath(); for (const [a, b, r] of L) { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, TAU); } ctx.fill();
    ctx.fillStyle = `rgba(${MCL_FX_SPORE},0.9)`; ctx.beginPath(); for (const [a, b, r] of L) { ctx.moveTo(a + r * 0.2, b + r * 0.3); ctx.arc(a - r * 0.15, b + r * 0.3, r * 0.6, 0, TAU); } ctx.fill();
    ctx.fillStyle = 'rgba(255,255,248,0.9)'; ctx.beginPath(); for (const [a, b, r] of L) { ctx.moveTo(a, b - r * 0.4); ctx.arc(a - r * 0.3, b - r * 0.4, r * 0.24, 0, TAU); } ctx.fill();
  },
};
// esporos soltos: sobem, balançam e se apagam
FXD.mclMotes = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 10, drag = 1 - Math.exp(-age * 3.4);
    ctx.globalAlpha = k > 0.5 ? (1 - k) * 2 : 1;
    for (const pass of [0, 1]) {
      const r2 = rng(e.seed); ctx.fillStyle = pass ? MCL_C.sporeHi || '#e6ffe8' : 'rgba(27,15,20,0.8)'; ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = ((e.dir === undefined ? -90 : e.dir) + (r2() - 0.5) * (e.spread || 200)) * DEG, sp = (e.speed || 260) * (0.3 + r2() * 0.7), sz = (e.size || 3) * (0.6 + r2() * 0.8) * (1 - k * 0.4);
        const px = x + Math.cos(a) * sp * drag / 3.4 + Math.sin(age * 5 + i) * 7 * age, py = Math.min(-2, y + Math.sin(a) * sp * drag / 3.4 - 26 * age);
        ctx.moveTo(px + sz, py); ctx.arc(px, py, sz + (pass ? 0 : 1.3), 0, TAU);
      }
      ctx.fill();
    }
    void rr;
  },
};
// fios que se ramificam a partir de um ponto (dir em radianos, spread)
FXD.mclHyphae = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 5, R = (e.r || 60) * Ease.o(Math.min(1, k * 2.6)), segs = [];
    const grow = (px, py, a, len, w, d) => {
      const a1 = a + (rr() - 0.5) * 0.7, qx = px + Math.cos(a1) * len, qy = py + Math.sin(a1) * len * (e.flat || 1);
      segs.push([px, py, qx, qy, w]);
      if (d > 0) { grow(qx, qy, a1 + 0.35 + rr() * 0.3, len * 0.62, w * 0.7, d - 1); grow(qx, qy, a1 - 0.35 - rr() * 0.3, len * 0.62, w * 0.7, d - 1); }
    };
    for (let i = 0; i < n; i++) grow(x, y, (e.rot || 0) + ((i + 0.5) / n - 0.5) * (e.spread || TAU), R * 0.45, e.w || 3, 2);
    ctx.globalAlpha = k > 0.55 ? (1 - k) / 0.45 : 1; ctx.lineCap = 'round';
    for (const [col, add] of [[MCL_INK, 2.6], ['#FFF6E4', 0]]) { ctx.strokeStyle = col; for (const w of [1, 0.7, 0.49]) { ctx.lineWidth = (e.w || 3) * w + add; ctx.beginPath(); for (const s of segs) if (Math.abs(s[4] / (e.w || 3) - w) < 0.02) { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); } ctx.stroke(); } }
  },
};
// o crescente: uma borda de chapéu em arco, com lamelas por dentro
FXD.mclArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 62, f = e.face || 1, a0 = (e.a0 === undefined ? -60 : e.a0) * DEG, a1 = (e.a1 === undefined ? 50 : e.a1) * DEG, u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), st = lerp(a0, a1, Math.max(0, u - 0.72 - k * 0.3)), W = (e.w || 13) * (1 - k * 0.45), sq = e.sq || 1, inn = [], out = [], N = 12;
    const pt = (a, r) => [x + Math.cos(a) * r * f, y + Math.sin(a) * r * sq];
    for (let i = 0; i <= N; i++) { const a = lerp(st, end, i / N), w = W * Math.sin(Math.PI * Math.pow(i / N, 1.4)); inn.push(pt(a, R - w)); out.push(pt(a, R + w * 0.4)); }
    ctx.globalAlpha = 1 - k * k; poly(ctx, out.concat(inn.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.color || MCL_FX_CORAL},1)`; ctx.fill(); ctx.strokeStyle = MCL_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = `rgba(${MCL_FX_IVORY},1)`; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 1; i < N; i++) { ctx.moveTo(inn[i][0], inn[i][1]); const m = mclMix(inn[i], out[i], 0.72); ctx.lineTo(m[0], m[1]); }
    ctx.stroke(); poly(ctx, out); ctx.lineWidth = 2.2; ctx.stroke();
  },
};
// um cogumelo que salta do chão, passa do ponto, assenta e murcha
FXD.mclSprout = {
  layer: 'back', life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), t = Math.max(0, age - (e.wait || 0)), up = t < 0.12 ? Ease.o(t / 0.12) * 1.12 : 1 + 0.12 * Math.exp(-(t - 0.12) * 14) * Math.cos((t - 0.12) * 34), out = k > 0.72 ? (1 - k) / 0.28 : 1;
    if (t <= 0) return;
    ctx.globalAlpha = Math.min(1, out * 1.6);
    mclShroom(ctx, x, y, (e.h || 40) * up * (0.35 + 0.65 * out), { w: e.w, open: clamp(t * 8 - 0.4, 0, 1), lean: (e.lean || 0) + Math.sin(t * 22) * 0.05 * Math.exp(-t * 6), tone: e.tone || 0, glow: e.glow ? e.glow * (1 - k) : 0 });
  },
};
// anel de fada: um círculo de cogumelos miúdos no chão, visto de lado
FXD.mclFairyRing = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x] = fxPos(e, env), R = (e.r || 90) * Ease.o(Math.min(1, k * 3)), n = e.n || 12, out = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.globalAlpha = out; ctx.strokeStyle = `rgba(${MCL_FX_IVORY},0.8)`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, 2, R, R * 0.14, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < n; i++) { const a = i / n * TAU - 1.2, s = Math.sin(a); mclShroom(ctx, x + Math.cos(a) * R, 2 + s * R * 0.14, (16 + 6 * ((i * 7) % 5) / 5) * out * Math.min(1, k * 5), { tone: i % 3, plain: true, lean: Math.cos(a) * 0.2 }); }
  },
};
// texto curto no mundo
FXD.mclTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = MCL_INK; ctx.strokeText(e.text, x, y - k * 22); ctx.fillStyle = e.color || '#FFF6E4'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function mclTag(x, y, text, color, size = 22) {
  if (Effects.list && Effects.list.some(e => e.type === 'mclTag' && e.text === text && Effects.time - e.t0 < 0.5)) return;
  Effects.spawn('mclTag', { p: [x, y], text, color, size, life: 1 });
}
const mclMotes = (x, y, n, dir = -90, speed = 260, size = 3, spread = 200) => Effects.spawn('mclMotes', { p: [x, y], n, dir, speed, size, spread, life: 1.1 });
const mclPuffAt = (x, y, r, n = 6, life = 0.55, vx = 0) => Effects.spawn('mclPuff', { p: [x, y], r, n, life, vx });
const mclArcAt = (x, y, dir, r, a0, a1, w, life = 0.22, color) => Effects.spawn('mclArc', { p: [x, y], face: dir, r, a0, a1, w, life, color });
const mclHyph = (x, y, r, rot, spread, n = 5, life = 0.4, flat = 1) => Effects.spawn('mclHyphae', { p: [x, y], r, rot, spread, n, life, flat });
const mclSproutAt = (x, h, tone = 0, lean = 0, life = 0.8, wait = 0) => Effects.spawn('mclSprout', { p: [x, 2], h, tone, lean, life, wait });
function mclDirt(x, n = 5, dir = 0, y = -4) {
  Particles.burst(PT.DUST, x, y, n, { dir: dir > 0 ? 0 : dir < 0 ? 180 : -90, spread: dir ? 60 : 140, speed: 150, size: 10, life: 0.45, alpha: 0.34, grow: 1.4, drag: 3.5, rgb: MCL_FX_DUST });
}

// o miolo de todo impacto: o clarão, o leque de lamelas e os esporos
function mclHitCore(x, y, dir, dmg, s, big, color) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.15) * s, color: MCL_FX_IVORY, spikeColor: MCL_FX_CORAL, spikes: 5, dir: dir > 0 ? 0 : 180, spread: 130 });
  Effects.spawn('mclGillFan', { p: [x, y], r: (26 + Math.min(dmg, 90) * 0.24) * Math.min(s, 1.5), n: 7 + big * 2, rot: dir > 0 ? 0 : Math.PI, arc: 2.6 + big * 0.5, life: 0.18 + big * 0.05, color });
  mclMotes(x, y, Math.round(4 + dmg / 12), dir > 0 ? -30 : -150, 240 + dmg * 3, 2.4 + s * 0.6, 150);
  if (big >= 2) {
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 6, color: MCL_FX_CORAL, life: 0.28 });
    if (mclK4()) { Kairos.impactFrame(2, { ink: [27, 15, 20], paper: [241, 228, 203] }); Kairos.shot('slam', { dir }); }
    Camera.shake(10, 0.28);
  }
}

Object.assign(FXP.hitTypes, {
  mclPalm: (x, y, dir, big, dmg) => { mclHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big); mclPuffAt(x + dir * 8, y, 12 + dmg * 0.12, 4, 0.36, dir * 60); Camera.shake(2 + big * 2, 0.1); },
  // a borda dura da orelha-de-pau: o arco vinho e lascas
  mclEdge: (x, y, dir, big, dmg) => {
    mclHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big, MCL_FX_WINE); mclArcAt(x - dir * 46, y, dir, 54, -55, 45, 15 + dmg * 0.05, 0.2, '122,48,64');
    Particles.burst(PT.SHARD, x, y, 5 + big * 3, { dir: dir > 0 ? -20 : -160, spread: 90, speed: 380, size: 6, life: 0.5, rgb: [201, 174, 136] }); Camera.shake(3 + big * 2, 0.14);
  },
  // o chapéu inteiro bate: leque largo e um anel
  mclCap: (x, y, dir, big, dmg) => {
    mclHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big); Effects.spawn('ring', { p: [x, y], r0: 14, r1: 120 + dmg * 0.4, w: 5, squash: 0.7, color: MCL_FX_IVORY, life: 0.24 });
    mclPuffAt(x, y + 10, 20 + dmg * 0.14, 6, 0.45); Camera.shake(4 + big * 2, 0.16);
  },
  // a raiz: fios que rasgam para cima e um broto no chão
  mclRootHit: (x, y, dir, big, dmg) => {
    mclHitCore(x, y, dir, dmg, 1 + big * 0.2, big); mclHyph(x, Math.min(y + 30, -4), 60 + dmg * 0.4, -Math.PI / 2, 2, 4, 0.4);
    mclSproutAt(x + dir * 22, 28 + dmg * 0.2, 1, dir * 0.2, 0.7); mclDirt(x, 6); Camera.shake(3 + big * 2, 0.14);
  },
  mclSpore: (x, y, dir, big, dmg) => { mclHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big, MCL_FX_SPORE); mclPuffAt(x, y, 24 + dmg * 0.2, 7, 0.6); mclMotes(x, y, 9, -90, 240, 3, 300); },
  mclThread: (x, y, dir, big, dmg) => { mclHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big); mclHyph(x, y, 44 + dmg * 0.4, dir > 0 ? 0 : Math.PI, 2.4, 5, 0.34); },
  mclVeil: (x, y, dir, big, dmg) => { mclHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big); Effects.spawn('mclLace', { p: [x, y], r: 40 + dmg * 0.3, dir, life: 0.34 }); },
  mclNet: (x, y, dir, big, dmg) => { mclHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big); Effects.spawn('mclLace', { p: [x, y], r: 56, dir, life: 0.4 }); mclHyph(x, -6, 90, dir > 0 ? Math.PI : 0, 1, 4, 0.4, 0.4); mclDirt(x, 4, -dir); Camera.shake(4 + big * 2, 0.15); },
  // o Estouro na pele: o tufo grande e o clarão de esporo
  mclBoom: (x, y, dir, big, dmg) => { mclHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big, MCL_FX_SPORE); mclPuffAt(x, y, 34 + dmg * 0.22, 8, 0.6); mclMotes(x, y, 14, -90, 460, 3.6, 260); Camera.shake(5 + big * 3, 0.2); },
  // as raízes agarram os pés (entrada do supremo)
  mclGrab: (x, y, dir, big, dmg) => { mclHitCore(x, y, dir, dmg, 1, 1); mclHyph(x, -2, 110, -Math.PI / 2, 2.4, 7, 0.6); mclDirt(x, 10); Camera.shake(8, 0.25); void big; },
});
// o retalho de renda que o véu deixa
FXD.mclLace = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 44) * (0.6 + 0.6 * Ease.o(k)), d = e.dir || 1;
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(x + d * k * 26, y); ctx.scale(d, 1); ctx.rotate(-0.2 + k * 0.5);
    ctx.beginPath(); ctx.moveTo(-R * 0.7, -R * 0.5); ctx.quadraticCurveTo(R * 0.4, -R * 0.9, R, -R * 0.1); ctx.quadraticCurveTo(R * 0.7, R * 0.6, -R * 0.2, R * 0.6); ctx.quadraticCurveTo(-R * 0.4, 0, -R * 0.7, -R * 0.5);
    for (const [a, b, r] of [[-0.3, -0.36, 0.12], [0.05, -0.42, 0.12], [0.4, -0.36, 0.12], [0.7, -0.16, 0.11], [-0.16, -0.06, 0.14], [0.2, -0.1, 0.14], [0.52, 0.1, 0.13], [0.02, 0.28, 0.13], [0.32, 0.34, 0.11]]) { ctx.moveTo(R * (a + r), R * b); ctx.ellipse(R * a, R * b, R * r, R * r * 1.2, 0, 0, TAU); }
    ctx.fillStyle = MCL_C.net; ctx.fill('evenodd'); ctx.strokeStyle = MCL_INK; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
  },
};

// ---------- eventos da colônia ----------
Object.assign(FXP.events, {
  // um foco nasce: o ploc e três brotos
  mclPlant(e) { Sound.sfx('mclSproutIn', 0.7, { pitch: 1 + (e.n - 5) * 0.04 }); mclPuffAt(e.px, -10, 16, 5, 0.4); for (let i = -1; i <= 1; i++) mclSproutAt(e.px + i * 22, 20 - Math.abs(i) * 5, i ? 1 : 0, i * 0.2, 0.7, Math.abs(i) * 0.04); mclDirt(e.px, 3); },
  // podada: chapéus cortados saltam; no fogo, vira cinza
  mclPrune(e) {
    const fire = e.why === 'fire'; Sound.sfx('mclCut', fire ? 0.9 : 0.6, { pitch: fire ? 0.8 : 1 });
    Particles.burst(PT.SHARD, e.px, -10, 4 + e.n, { dir: -90, spread: 130, speed: 320, size: 5, life: 0.5, rgb: fire ? [90, 60, 52] : [229, 138, 116] });
    if (fire) Particles.burst(PT.SMOKE, e.px, -14, 5, { dir: -90, spread: 60, speed: 90, size: 16, life: 0.7, alpha: 0.4 }); else mclPuffAt(e.px, -14, 18, 5, 0.4);
    if (e.n >= 2) mclTag(e.px, -84, fire ? 'QUEIMADA' : 'PODADA', '#FFD9C4', 18);
  },
  mclMark(e, G) { const O = G.M.fighters[e.target]; Sound.sfx('mclMarkIn', 0.6, { pitch: 0.9 + e.n * 0.14 }); if (O) mclPuffAt(O.x, O.y - 70, 14, 5, 0.4); },
  mclFizz(e) { Sound.sfx('mclFizzle', 0.6); mclPuffAt(e.px, -10, 14, 4, 0.4); },
  mclPuffOut(e) { Sound.sfx('mclPuff', 0.7); mclPuffAt(e.px, -30, 40, 7, 0.6); mclMotes(e.px, -30, 12, -90, 260, 3, 140); },
  // o foco começa a inchar
  mclWarn(e) { Sound.sfx('mclSwell', 0.55 + Math.min(e.n, 14) * 0.03, { pitch: 1.15 - Math.min(e.n, 14) * 0.03 }); },
  // o Estouro: uma cortina de tufos do tamanho exato da área que acerta
  mclBurst(e) {
    const n = Math.max(3, Math.round(e.half / 22));
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1; Effects.spawn('mclPuff', { p: [e.px + u * e.half * 0.86, -40 - (1 - u * u) * 62], r: 30 + (1 - u * u) * 16, n: 6, life: 0.55 + (i % 3) * 0.08, rise: 60 }); }
    mclMotes(e.px, -40, 14 + e.n * 2, -90, 520, 3.6, 150); mclDirt(e.px, 6 + e.n);
    Effects.spawn('ring', { p: [e.px, -30], r0: 20, r1: e.half + 70, w: 6, squash: 0.45, color: MCL_FX_SPORE, life: 0.3 });
    for (let i = 0; i < 3; i++) mclSproutAt(e.px + (i - 1) * e.half * 0.55, 40 + Math.min(e.n, 14) * 3, i, (i - 1) * 0.22, 0.45);
    Camera.shake(3 + e.n * 0.6, 0.2); if (mclK4() && e.n >= 5) Kairos.bloom(0.35, 0.3);
    if (e.marks) mclTag(e.px, -210, `MARCA ×${e.marks}`, '#FFB9A6', 20);
  },
  mclColheita(e) { mclTag(e.px, -240, 'COLHEITA', '#D9FFDD', 28); if (mclK4()) Kairos.shot('slam', { dir: 0 }); Sound.sfx('mclHarvest', 0.7); },
  mclFeedOn(e) { Sound.sfx('mclFeed', 0.7); void e; },
  mclTall(e) { Sound.sfx('mclHum', 0.6, { pitch: 1.3 }); void e; },
  mclPull(e, G) { const O = G.M.fighters[e.target === undefined ? 1 - e.slot : e.target]; Sound.sfx('mclThread', 0.6, { pitch: 0.8 }); if (O) mclHyph(O.x, -10, 80, G.M.fighters[e.slot].x < O.x ? Math.PI : 0, 0.6, 3, 0.35, 0.5); },
});
