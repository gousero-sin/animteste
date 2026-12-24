// Holy: impactos, peças de efeito e os eventos das rodas. Linguagem: LOUÇA, OURO E PÁLPEBRA. O golpe comum racha o ar como
// porcelana e solta penas em lâmina; a roda que corta abre um OLHO no ponto do corte, que pisca e some; o que vem do vão é um
// anel laranja que cai para DENTRO, com o miolo preto. Cor chapada e contorno grosso, sem brilho lavado.
// Efeitos dos golpes: fx/holy-combo.js. Rodas em 3D e auréola: fx/holy-extra.js. Supremo: fx/holy-cine.js.
'use strict';

const BH_FX_POR = '247,240,228', BH_FX_GOLD = '233,178,72', BH_FX_DISK = '255,138,58', BH_FX_INK = '#120d14';
const BH_FX_LOUCA = [239, 231, 218], BH_FX_DUST = [214, 200, 176];
const bhK4 = () => typeof Kairos !== 'undefined';
const bhM3 = () => typeof MatrixView !== 'undefined' && MatrixView.active();

Object.assign(ELEMENT_SFX, { bhCut: 'bhLid', bhVoid: 'bhVoid' });

// ---------- peças ----------
// o olho que se abre no ponto do corte: amêndoa com contorno, íris, cílios de ouro; abre num estalo e fecha
FXD.bhEye = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 26, open = k < 0.25 ? Ease.o(k / 0.25) : k < 0.55 ? 1 : 1 - Ease.i2((k - 0.55) / 0.45), h = R * 0.56 * open;
    ctx.translate(x, y); ctx.rotate(e.rot || 0); ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = BH_FX_INK; const lash = () => { ctx.beginPath(); for (let i = -3; i <= 3; i++) { const q = i / 3.4, c = 1 - q * q, L = R * (0.5 + 0.22 * (3 - Math.abs(i)) / 3); for (const s of [-1, 1]) { ctx.moveTo(q * R, s * h * c); ctx.lineTo(q * R * 1.3, s * (h * c + L * 0.7)); } } ctx.stroke(); };
    ctx.lineWidth = 6; lash(); ctx.strokeStyle = `rgb(${BH_FX_GOLD})`; ctx.lineWidth = 2.8; lash();
    ctx.beginPath(); ctx.moveTo(-R * 1.16, 0); ctx.quadraticCurveTo(0, -h * 2.05, R * 1.16, 0); ctx.quadraticCurveTo(0, h * 2.05, -R * 1.16, 0); ctx.closePath();
    ctx.fillStyle = `rgb(${BH_FX_POR})`; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = e.iris || BH_C.iris; circle(ctx, 0, 0, R * 0.44); ctx.fill(); ctx.fillStyle = BH_FX_INK; circle(ctx, 0, 0, R * 0.2); ctx.fill(); ctx.fillStyle = '#fff'; circle(ctx, -R * 0.14, -R * 0.14, R * 0.09); ctx.fill(); ctx.restore();
    ctx.strokeStyle = BH_FX_INK; ctx.lineWidth = 3.4; ctx.stroke();
  },
};
// rachadura no ar: três ou quatro raios quebrados que saem do ponto
FXD.bhCrackle = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 5, u = Ease.o(Math.min(1, k * 3)); ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    for (let i = 0; i < n; i++) {
      const a = (e.rot || 0) + ((i + 0.5) / n - 0.5) * (e.spread || TAU) + (rr() - 0.5) * 0.4, L = (e.r || 54) * (0.6 + rr() * 0.7) * u, b = (rr() - 0.5) * 0.9, w = (e.w || 6) * (1 - k * 0.7), P = [[0, 0], [Math.cos(a + b) * L * 0.4, Math.sin(a + b) * L * 0.4], [Math.cos(a - b * 0.5) * L * 0.7, Math.sin(a - b * 0.5) * L * 0.7], [Math.cos(a) * L, Math.sin(a) * L]], ws = [w * 0.4, w, w * 0.6, 0.4], q = bhBand(P.map(p => [p[0] + x, p[1] + y]), ws);
      poly(ctx, q.out); ctx.closePath(); ctx.fillStyle = i % 2 ? `rgb(${BH_FX_GOLD})` : `rgb(${BH_FX_POR})`; ctx.fill(); ctx.strokeStyle = BH_FX_INK; ctx.lineWidth = 1.8; ctx.stroke();
    }
  },
};
// penas que se soltam: voam em lâmina, freiam no ar e descem balançando
FXD.bhPlume = {
  layer: 'front', life: 0.95,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 5; ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 140)) * DEG, sp = (e.speed || 420) * (0.35 + rr() * 0.75), q = (1 - Math.exp(-age * 6)) / 6, sw = 2 + rr() * 2, ph = rr() * TAU, L = (e.size || 24) * (0.7 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * q + Math.sin(age * sw + ph) * 16 * k, y = Math.min(-4, e.y + Math.sin(a) * sp * q + 120 * age * age), an = lerp(a, Math.sin(age * sw * 1.6 + ph) * 0.8 + (rr() > 0.5 ? 0 : Math.PI), clamp(age * 4 - 0.4, 0, 1));
      bhFeather(ctx, x - Math.cos(an) * L / 2, y - Math.sin(an) * L / 2, an, L, L * 0.34, i % 2 ? 1 : -1, i % 3 === 2 ? BH_FAR : BH_NEAR, 1.7);
    }
  },
};
// lâminas no leque do golpe: penas que atravessam o ponto e afinam
FXD.bhBlades = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 4, u = Ease.o(Math.min(1, k * 2.4)); ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) { const a = (e.rot || 0) + ((i + 0.5) / n - 0.5) * (e.spread || 1.2) + (rr() - 0.5) * 0.12, L = (e.r || 70) * (0.7 + rr() * 0.5), r0 = L * (0.1 + 0.6 * u); bhFeather(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0, a, L * (1 - k * 0.5), (e.w || 11) * (1 - k * 0.6), i % 2 ? 1 : -1, BH_NEAR, 1.7); }
  },
};
// o crescente da asa e da pena: louça com gume de ouro
FXD.bhArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.4)), a0 = e.a0 * DEG, a1 = e.a1 * DEG, end = lerp(a0, a1, u), st = lerp(a0, a1, Math.max(0, u - 0.75 - k * 0.25)), W = (e.w || 15) * (1 - k * 0.6), inn = [], mid = [], out = [];
    for (let i = 0; i <= 14; i++) { const a = lerp(st, end, i / 14), w = W * Math.sin(Math.PI * (i / 14) ** 1.5), c = Math.cos(a) * f, s = Math.sin(a) * (e.flat || 1); inn.push([x + c * (R - w), y + s * (R - w)]); mid.push([x + c * (R + w * 0.1), y + s * (R + w * 0.1)]); out.push([x + c * (R + w * 0.42), y + s * (R + w * 0.42)]); }
    ctx.globalAlpha = (1 - k * k) * 0.95; poly(ctx, inn.concat(out.slice().reverse())); ctx.closePath(); ctx.fillStyle = `rgb(${e.color || BH_FX_POR})`; ctx.fill(); ctx.strokeStyle = BH_FX_INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, mid.concat(out.reverse())); ctx.closePath(); ctx.fillStyle = `rgb(${BH_FX_GOLD})`; ctx.fill();
  },
};
// anel do vão: disco de acreção que cai para dentro (in) ou é empurrado para fora
FXD.bhWell = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = e.out ? Ease.o(k) : 1 - Ease.i2(k), R = lerp(e.r1 || 14, e.r0 || 120, u), sq = e.squash || 0.5; ctx.globalAlpha = e.out ? 1 - k * k : Math.min(1, k * 5) * (1 - k * k * k);
    ctx.translate(x, y); ctx.rotate(e.rot || -0.3); ctx.scale(1, sq); ctx.lineCap = 'round';
    for (const [m, w, c] of [[1, 9, BH_FX_INK], [1, 5, `rgb(${BH_FX_DISK})`], [0.84, 2.6, '#fff0c8']]) { ctx.strokeStyle = c; ctx.lineWidth = w / Math.sqrt(sq); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + age * 11; ctx.beginPath(); ctx.arc(0, 0, R * m, a, a + 1.7); ctx.stroke(); } }
  },
};
// riscos que correm do rival para o vão
FXD.bhStreaks = {
  layer: 'back', life: 0.34,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 12, L = e.len || 360; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u = (age / e.life * 1.2 + rr()) % 1, oy = (rr() - 0.5) * (e.h || 190) * (1 - u) ** 0.8, r = L * (1 - u) + 20, l = 30 + 50 * (1 - u); ctx.globalAlpha = Math.sin(Math.PI * u) * 0.95; for (const [c, w] of [[BH_FX_INK, 6], [i % 3 ? `rgb(${BH_FX_DISK})` : '#fff0c8', 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + (e.face || 1) * r, y + oy); ctx.lineTo(x + (e.face || 1) * (r + l), y + oy * 1.16); ctx.stroke(); } }
  },
};
FXD.bhTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 9);
    ctx.font = `700 ${e.size || 21}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = BH_FX_INK; ctx.strokeText(e.text, x, y - k * 20); ctx.fillStyle = e.color || '#fff3dc'; ctx.fillText(e.text, x, y - k * 20);
  },
};

// ---------- atalhos ----------
function bhTag(x, y, text, color, size = 21) {
  const now = Effects.time;
  if (Effects.list.some(e => e.type === 'bhTag' && e.text === text && now - e.t0 < 0.6 && Math.abs(e.p[0] - x) < 220)) return;
  for (const e of Effects.list) if (e.type === 'bhTag' && Math.abs(e.p[0] - x) < 130 && Math.abs(e.p[1] - y) < 34) e.life = Math.min(e.life, now - e.t0);
  Effects.spawn('bhTag', { p: [x, y], text, color, size });
}
const bhPlume = (x, y, n, dir = -90, speed = 420, spread = 140, size = 24) => Effects.spawn('bhPlume', { x, y, n, dir, speed, spread, size });
const bhArcAt = (x, y, face, r, a0, a1, w = 15, life = 0.2, o = {}) => Effects.spawn('bhArc', Object.assign({ p: [x, y], face, r, a0, a1, w, life }, o));
const bhBladesAt = (x, y, dir, n, r, spread = 1.1, w = 11) => Effects.spawn('bhBlades', { p: [x, y], rot: dir > 0 ? 0 : Math.PI, n, r, spread, w });
const bhDustAt = (x, n = 5, dir = 0, y = -3) => Particles.burst(PT.DUST, x, y, n, { dir: dir > 0 ? 0 : dir < 0 ? 180 : -90, spread: dir ? 50 : 140, speed: 170, size: 11, life: 0.42, alpha: 0.32, grow: 1.4, drag: 3.6, rgb: BH_FX_DUST });
const bhShards = (x, y, n, dir, speed = 380) => Particles.burst(PT.SHARD, x, y, n, { dir: dir > 0 ? -28 : 208, spread: 110, speed, size: 6, life: 0.6, alpha: 1, grav: 1500, spin: 12, rgb: BH_FX_LOUCA });
const bhRing3 = (x, y, o) => { if (bhM3()) MatrixView.fx('bhPulse', Object.assign({ x, y, z: 0 }, o)); };

function bhHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.14) * s, color: BH_FX_GOLD, spikeColor: BH_FX_POR, spikes: 5, dir: dir > 0 ? 0 : 180, spread: 120 });
  bhShards(x, y, Math.round(2 + dmg / 18), dir, 300 + dmg * 2.4);
  if (big < 2) return;
  Effects.spawn('ring', { p: [x, y], r0: 12, r1: 190, w: 6, color: BH_FX_GOLD, life: 0.28 });
  if (bhK4()) { Kairos.impactFrame(2, { ink: [18, 13, 20], paper: [247, 240, 228] }); Kairos.shot('slam', { dir }); }
  Camera.shake(11, 0.28);
}

Object.assign(FXP.hitTypes, {
  // a pena: um corte fino e a rachadura curta
  bhQuill: (x, y, dir, big, dmg) => { bhHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big); bhBladesAt(x, y, dir, 2, 52 + dmg * 0.4, 0.5, 9); Effects.spawn('bhCrackle', { p: [x, y], n: 4, r: 34 + dmg * 0.3, w: 4 }); },
  // a asa: o tapa largo; o crescente e penas soltas
  bhWing: (x, y, dir, big, dmg) => { bhHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big); bhArcAt(x - dir * 60, y, dir, 74, -70, 60, 14 + dmg * 0.08); bhPlume(x, y, 3 + big * 2, dir > 0 ? -30 : -150, 480 + dmg * 2); Camera.shake(3 + big * 3, 0.13); },
  // o calcanhar de mármore: rachadura grande e lascas
  bhHeel: (x, y, dir, big, dmg) => { bhHitCore(x, y, dir, dmg, 1 + big * 0.2, big); Effects.spawn('bhCrackle', { p: [x, y], n: 5 + big, r: 36 + dmg * 0.3, w: 5 + big }); bhShards(x, y, 3 + big * 3, dir); Camera.shake(3 + big * 2, 0.13); },
  // a roda acordada: o olho se abre no corte
  bhCut: (x, y, dir, big, dmg) => { bhHitCore(x, y, dir, dmg, 0.7, 0); Effects.spawn('bhEye', { p: [x, y], r: 17, rot: dir * 0.4 }); },
  // o aro inteiro bate: olho maior e faíscas de metal
  bhRim: (x, y, dir, big, dmg) => {
    bhHitCore(x, y, dir, dmg, 1 + big * 0.2, big); Effects.spawn('bhEye', { p: [x, y], r: 17 + dmg * 0.09, rot: dir * 0.3, life: 0.34 });
    Particles.burst(PT.SPARK, x, y, 7 + big * 4, { dir: dir > 0 ? -20 : 200, spread: 90, speed: 700, size: 3, life: 0.26, alpha: 1, grav: 700, rgb: [255, 210, 120] });
    Camera.shake(4 + big * 3, 0.15);
  },
  // o Coro: três ondas de aro e o clarão
  bhChoir: (x, y, dir, big, dmg) => {
    bhHitCore(x, y, dir, dmg, 1.5, 2); for (let i = 0; i < 3; i++) Effects.spawn('bhEye', { p: [x + (i - 1) * 52, y - 40 + Math.abs(i - 1) * 44], r: 26, rot: (i - 1) * 0.5, life: 0.36 + i * 0.05 });
    bhPlume(x, y, 9, -90, 760, 320, 28); bhRing3(x, y, { r: 90, grow: 2.6, life: 0.4 }); ScreenFX.doFlash(0.16, BH_FX_POR);
  },
  // o vão: o anel cai para dentro no corpo do rival
  bhVoid: (x, y, dir, big, dmg) => { bhHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big > 1 ? 0 : big); Effects.spawn('bhWell', { p: [x, y], r0: 96 + dmg * 0.4, r1: 12, life: 0.3, layer: 'front' }); Camera.shake(3 + big * 2, 0.14); },
});

// ---------- os eventos das rodas ----------
Object.assign(FXP.events, {
  // acordou: o estalo da pálpebra, um aro de luz no plano dela, e a nota do coro (uma por roda)
  bhWake(e, G) {
    const F = G.M.fighters[e.slot]; Sound.sfx('bhLid', 0.9, { pitch: 1.2 - e.i * 0.16 }); Sound.sfx('bhVoice', 0.5 + e.n * 0.12, { pitch: [1, 0.75, 0.5][e.i] });
    const w = F.bhW && F.bhW[e.i]; bhRing3(F.x, w ? F.y - BH_CY : F.y - 124, { r: BH_R[e.i], grow: 0.25, life: 0.34, i: e.i, th: e.deg * F.face });
  },
  // as três: o acorde e o nome
  bhReady(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('bhChord', 0.8); bhTag(F.x, F.y - 262, 'CORO', '#ffd98a', 27); Effects.spawn('ring', { follow: () => [F.x, F.y - 124], r0: 180, r1: 60, w: 5, color: BH_FX_GOLD, life: 0.3 }); },
  bhTilt(e) { Sound.sfx('bhGrind', 0.45, { pitch: 1.25 - e.i * 0.2 }); },
  bhSleep(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('bhDoze', e.why === 'time' ? 0.3 : 0.55, { pitch: 1.1 - e.i * 0.15 }); if (e.why === 'hurt') { bhTag(F.x, F.y - 236, 'A RODA DORMIU', '#cfc1a8', 18); bhShards(F.x, F.y - 124, 5, -F.face, 300); } },
  // a roda bateu no chão
  bhThud(e) { Sound.sfx('bhToll', 0.8, { pitch: 1.1 - e.i * 0.18 }); bhDustAt(e.px, 9); Effects.spawn('bhCrackle', { p: [e.px, -4], n: 5, r: 80, w: 6, rot: -Math.PI / 2, spread: 2.6 }); Camera.shake(6, 0.2); },
  bhCutAt(e) { Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 54, w: 3, color: BH_FX_GOLD, life: 0.18 }); },
  // a assinatura: puxou o rival para dentro do aro
  bhSig(e, G) { const D = G.M.fighters[e.target]; Sound.sfx('bhChord', 0.5, { pitch: 1.3 }); bhTag(D.x, D.y - 236, 'PUXADO PARA A RODA', '#ffb87a', 20); Effects.spawn('bhEye', { p: [e.px, e.py], r: 44, life: 0.42 }); },
  bhBloom(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('bhShell', 1); bhPlume(F.x, F.y - 110, 10, -90, 700, 340, 30); Camera.shake(6, 0.18); },
  bhAte(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('bhGulp', 1); Effects.spawn('bhWell', { p: [e.px, e.py], r0: 70, r1: 6, life: 0.26, layer: 'front' }); bhTag(F.x, F.y - 236, 'ENGOLIU', '#ffb87a', 20); },
  bhChoir(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('bhChoirGo', 1); if (typeof Music !== 'undefined') Music.duck(0.5, 0.5); if (bhK4()) Kairos.bloom(0.3, 0.3); Camera.shake(7, 0.2); void F; },
  bhWaveGo(e, G) { const F = G.M.fighters[e.slot]; Sound.sfx('bhToll', 0.9, { pitch: 0.8 }); bhDustAt(F.x, 12); bhDustAt(F.x, 6, 1); bhDustAt(F.x, 6, -1); Effects.spawn('ring', { p: [F.x, -4], r0: 20, r1: 260, w: 7, squash: 0.16, color: BH_FX_GOLD, life: 0.34 }); },
});
