// Roux: impactos, peças de efeito e os eventos da Coleção. Linguagem: PRATA, OURO E PORCELANA. A garra deixa três talhos
// paralelos de prata com miolo rubro; a bengala, uma estocada reta de osso; o sapato, um leque de verniz; a moldura estala e
// solta cantoneiras de ouro. Nada de fumaça: tudo tem borda de tinta e quebra como louça. As peças 3D estão em
// fx/roux-extra.js; os efeitos dos golpes em fx/roux-combo.js; a Galeria em fx/roux-cine.js.
'use strict';

const RUX_FX_RED = '214,24,56', RUX_FX_ROSE = '255,120,142', RUX_FX_GOLD = '236,190,96', RUX_FX_SILVER = '226,233,242', RUX_FX_BONE = '240,226,196', RUX_FX_INK = '#130a10';
const RUX_FX_DUST = [206, 186, 180];
const ruxK4 = () => typeof Kairos !== 'undefined';
const ruxFx3 = (name, o) => (typeof MatrixView !== 'undefined' ? MatrixView.fx(name, o) : null);
const ruxFlash = (x, y, rgb, peak, life) => { if (typeof MatrixView !== 'undefined' && MatrixView.active()) MatrixView.flash(x, y, 90, rgb, peak, life); };

Object.assign(ELEMENT_SFX, { ruxClaw: 'ruxTear', ruxFrame: 'ruxPorc' });

// ---------- peças ----------
// três talhos paralelos, curvos, que correm da raiz à ponta e afinam atrás
FXD.ruxTalons = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), n = e.n || 3, R = e.r || 60, head = Ease.o(Math.min(1, k * 2.6)), tail = clamp((k - 0.25) / 0.75, 0, 1) ** 1.4;
    ctx.translate(x, y); ctx.rotate(e.rot || 0); if (e.face < 0) ctx.scale(-1, 1);
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * R * 0.26, L = R * (1 - Math.abs(i - (n - 1) / 2) * 0.16), up = [], dn = [], w0 = (e.w || 6) * (1 - k * 0.5);
      for (let j = 0; j <= 12; j++) { const u = lerp(tail, head, j / 12), px = lerp(-L, L, u), py = o + Math.sin(u * Math.PI) * -R * 0.3, w = w0 * Math.sin(Math.PI * Math.pow(j / 12, 0.7)); up.push([px + w * 0.3, py - w]); dn.push([px - w * 0.3, py + w]); }
      const pts = up.concat(dn.reverse());
      poly(ctx, pts); ctx.closePath(); ctx.strokeStyle = RUX_FX_INK; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = `rgba(${e.color || RUX_FX_SILVER},1)`; ctx.fill();
      ctx.strokeStyle = `rgba(${RUX_FX_RED},0.95)`; ctx.lineWidth = Math.max(0.6, w0 * 0.5); ctx.lineCap = 'round'; poly(ctx, up.slice(3, 11).map(([a, b]) => [a, b + w0 * 0.9])); ctx.stroke();
    }
  },
};
// a estocada: losango comprido, com anel achatado na ponta
FXD.ruxLance = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age) {
    const k = age / e.life, dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], d = Math.hypot(dx, dy) || 1, w = (e.w || 7) * (1 - k), nx = -dy / d, ny = dx / d, at = (u, v) => [e.a[0] + dx * u + nx * v, e.a[1] + dy * u + ny * v], u0 = k * 0.7;
    ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'miter';
    ruxShape(ctx, [at(u0, 0), at(0.82, w), at(1.06, 0), at(0.82, -w)], `rgba(${e.color || RUX_FX_BONE},0.95)`, RUX_FX_INK, 1.8);
    ruxLine(ctx, [at(u0 + 0.08, 0), at(0.96, 0)], '#ffffff', Math.max(0.6, w * 0.4));
    if (e.ring) { ctx.translate(...at(1, 0)); ctx.rotate(Math.atan2(dy, dx)); for (const [c, lw] of [[RUX_FX_INK, 5], [`rgba(${RUX_FX_GOLD},1)`, 2.6]]) { ctx.strokeStyle = c; ctx.lineWidth = lw * (1 - k); ctx.beginPath(); ctx.ellipse(0, 0, 5 + 8 * k, 12 + 34 * Ease.o(k), 0, 0, TAU); ctx.stroke(); } }
  },
};
// raio e ângulo do pé que chuta, lidos do esqueleto do quadro
function ruxFanLive(S, e) { const p = S[e.foot], h = S.hip; return { p: [h[0], h[1]], r: Math.max(50, Math.hypot(p[0] - h[0], p[1] - h[1])), a: Math.atan2(p[1] - h[1], (p[0] - h[0]) * e.face) / DEG }; }
// o leque de verniz: arco do sapato em três cores (tinta, carmesim, reflexo)
FXD.ruxFan = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const S = e.foot && env.skels && env.skels[e.slot], q = S && ruxFanLive(S, e), k = age / e.life, [x, y] = q ? q.p : fxPos(e, env), R = q ? q.r : e.r || 66, f = e.face || 1, a0 = q ? q.a + e.a0 : e.a0, a1 = q ? q.a + e.a1 : e.a1, u = Ease.o(Math.min(1, k * 2.3)), end = lerp(a0, a1, u) * DEG, st = lerp(a0, a1, Math.max(0, u - 0.75 - k * 0.25)) * DEG, W = (e.w || 14) * (1 - k * 0.6);
    const ring = (a, b) => { const p = [], q = []; for (let i = 0; i <= 14; i++) { const t = i / 14, an = lerp(st, end, t), w = W * Math.sin(Math.PI * t ** 1.5), c = Math.cos(an) * f, s = Math.sin(an); p.push([x + c * (R + w * a), y + s * (R + w * a)]); q.push([x + c * (R + w * b), y + s * (R + w * b)]); } return p.concat(q.reverse()); };
    ctx.globalAlpha = 1 - k * k;
    ruxShape(ctx, ring(-1, 0.5), `rgb(${RUX_FX_RED})`, RUX_FX_INK, 2); ruxShape(ctx, ring(0, 0.5), '#2a1018', null); ruxShape(ctx, ring(0.2, 0.34), '#ffffff', null);
  },
};
// a moldura que estala: quadro de ouro que abre, trinca e solta as quatro cantoneiras
FXD.ruxSnapFrame = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), s = (e.r || 40) * (0.5 + 0.5 * Ease.back(Math.min(1, k * 3))), out = clamp((k - 0.3) / 0.7, 0, 1), h = s * (e.tall || 1.2);
    ctx.translate(x, y); ctx.rotate((e.rot || 0) + k * 0.1); ctx.globalAlpha = 1 - out * out; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    for (const [c, w] of [[RUX_FX_INK, (e.w || 5) + 4], [`rgba(${RUX_FX_GOLD},1)`, e.w || 5], ['#fff4cf', 1.2]]) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const ox = sx * out * s * 0.7, oy = sy * out * h * 0.6 + out * out * 40, L = 1 - out * 0.45;
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx * s * (1 - L) + ox, sy * h + oy); ctx.lineTo(sx * s + ox, sy * h + oy); ctx.lineTo(sx * s + ox, sy * h * (1 - L) + oy); ctx.stroke();
    }
  },
};
// lascas de porcelana e ouro (2D, para os impactos pequenos)
FXD.ruxChips = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 7, cols = [RUX_FX_GOLD, '250,244,238', RUX_FX_RED, RUX_FX_SILVER];
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 130)) * DEG, sp = (e.speed || 380) * (0.35 + rr() * 0.8), q = (1 - Math.exp(-age * 4)) / 4, x = e.x + Math.cos(a) * sp * q, y = Math.min(-2, e.y + Math.sin(a) * sp * q + 620 * age * age), s = 3 + rr() * 6, t = rr() * TAU + age * (rr() - 0.5) * 26, sq = Math.abs(Math.cos(age * 14 + i)) * 0.7 + 0.3;
      const p = [[-s, -s * 0.5], [s * 0.9, -s * 0.8], [s * 0.4, s]].map(([u, v]) => [x + Math.cos(t) * u - Math.sin(t) * v * sq, y + Math.sin(t) * u + Math.cos(t) * v * sq]);
      ruxShape(ctx, p, `rgb(${cols[i % 4]})`, RUX_FX_INK, 1.5);
    }
  },
};
// etiqueta de leilão: texto curto num cartão com furo e barbante
const RUX_TAG_TOP = 0.13;
FXD.ruxTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y0] = fxPos(e, env), s = e.size || 21, T = ctx.getTransform();
    // a etiqueta nunca sobe por cima dos nomes e das barras do alto da tela
    const y = Math.max(y0, (ctx.canvas.height * RUX_TAG_TOP - T.f) / (T.d || 1) + 22 + s);
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : Math.min(1, k * 10); ctx.translate(x, y - Ease.o(Math.min(1, k * 2)) * 22); ctx.rotate(Math.sin(age * 9) * 0.05 * (1 - k) + (e.tilt || 0)); ctx.scale(1, Math.min(1, k * 12));
    ctx.font = `700 ${s}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(e.text).width / 2 + s * 0.6 || 60;
    ruxShape(ctx, [[-w - s * 0.6, 0], [-w, -s * 0.72], [w, -s * 0.72], [w, s * 0.72], [-w, s * 0.72]], e.paper || '#fbf3e4', RUX_FX_INK, 2.4); ctx.fillStyle = RUX_FX_INK; circle(ctx, -w - s * 0.06, 0, s * 0.14); ctx.fill();
    ctx.fillStyle = e.color || '#8a0f26'; ctx.fillText(e.text, 0, s * 0.06);
  },
};

// ---------- atalhos ----------
function ruxTag(x, y, text, o = {}) {
  const now = Effects.time;
  for (const e of Effects.list) if (e.type === 'ruxTag' && Math.abs(e.p[0] - x) < 170 && Math.abs(e.p[1] - y) < 40) e.life = Math.min(e.life, now - e.t0);
  Effects.spawn('ruxTag', Object.assign({ p: [x, y], text }, o));
}
const ruxTalonsAt = (x, y, face, r, rot, o = {}) => Effects.spawn('ruxTalons', Object.assign({ p: [x, y], face, r, rot }, o));
const ruxLanceAt = (a, b, w, o = {}) => Effects.spawn('ruxLance', Object.assign({ a: a.slice(0, 2), b: b.slice(0, 2), w }, o));
const ruxFanAt = (x, y, face, r, a0, a1, w = 14, life = 0.2) => Effects.spawn('ruxFan', { p: [x, y], face, r, a0, a1, w, life });
const ruxSnapAt = (x, y, r, o = {}) => Effects.spawn('ruxSnapFrame', Object.assign({ p: [x, y], r }, o));
const ruxChipsAt = (x, y, n, dir = -90, speed = 380, spread = 130) => Effects.spawn('ruxChips', { x, y, n, dir, speed, spread });
const ruxDustAt = (x, n = 5, dir = 0, y = -3) => Particles.burst(PT.DUST, x, y, n, { dir: dir > 0 ? 0 : dir < 0 ? 180 : -90, spread: dir ? 50 : 140, speed: 160, size: 10, life: 0.42, alpha: 0.32, grow: 1.4, drag: 3.6, rgb: RUX_FX_DUST });
const ruxOwnName = c => (CHARS[c] ? CHARS[c].short || CHARS[c].name : c);
const ruxAccent = c => ruxHex(CHARS[c] && CHARS[c].look && CHARS[c].look.accent);

// ---------- impactos ----------
function ruxHitCore(x, y, dir, dmg, s, big, color = RUX_FX_ROSE) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color, spikeColor: '255,255,255', spikes: 6, dir: dir > 0 ? 0 : 180, spread: 130 });
  if (big >= 2) {
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 190, w: 7, color: RUX_FX_GOLD, life: 0.28 });
    if (ruxK4()) { Kairos.impactFrame(2, { ink: [19, 10, 16], paper: [255, 236, 232] }); Kairos.shot('slam', { dir }); }
    ruxFlash(x, y, [255, 150, 130], 1, 0.22); Camera.shake(11, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  ruxGlove: (x, y, dir, big, dmg) => { ruxHitCore(x, y, dir, dmg, 0.95, big, '255,250,244'); ruxChipsAt(x, y, 3, dir > 0 ? -30 : 210, 260, 70); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 46 + dmg * 0.4, squash: 0.6, w: 4, color: '255,255,255', life: 0.16 }); },
  ruxClaw: (x, y, dir, big, dmg) => {
    ruxHitCore(x, y, dir, dmg, 1 + big * 0.15, big); ruxTalonsAt(x, y, dir, 40 + dmg * 0.4, dir > 0 ? 0.5 : -0.5, { w: 5 + big * 1.6 });
    ruxChipsAt(x, y, 3 + big * 3, dir > 0 ? -25 : 205, 360 + dmg * 2); bloodSpray(x, y, Math.round(2 + dmg / 14), dir); Camera.shake(3 + big * 3, 0.13);
  },
  ruxCane: (x, y, dir, big, dmg) => {
    ruxHitCore(x, y, dir, dmg, 1.05 + big * 0.18, big, RUX_FX_BONE); ruxLanceAt([x - dir * 50, y + 4], [x + dir * (66 + dmg * 0.6), y - 4], 7 + big * 2, { ring: 1 });
    ruxChipsAt(x, y, 4 + big * 3, dir > 0 ? -20 : 200, 420, 90); Camera.shake(3 + big * 3, 0.14);
  },
  ruxShoe: (x, y, dir, big, dmg) => {
    ruxHitCore(x, y, dir, dmg, 1.05 + big * 0.18, big, '255,196,180'); ruxFanAt(x - dir * 48, y, dir, 56, 62, -46, 12 + dmg * 0.07);
    ruxChipsAt(x, y, 3 + big * 3, dir > 0 ? -40 : 220, 380); Effects.spawn('ring', { p: [x, y], r0: 8, r1: 60 + dmg * 0.5, squash: 0.7, w: 4, color: RUX_FX_RED, life: 0.18 }); Camera.shake(3 + big * 3, 0.14);
  },
  // a corrente: elos que saltam
  ruxChain: (x, y, dir, big, dmg) => { ruxHitCore(x, y, dir, dmg, 1, big, RUX_FX_GOLD); for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: [x + (i - 1) * 15, y + (i % 2 ? -9 : 7)], r0: 6, r1: 24 + dmg * 0.2, w: 5 - i, squash: 0.62, color: i === 1 ? '255,248,220' : RUX_FX_GOLD, life: 0.2 + i * 0.04 }); ruxChipsAt(x, y, 5, -90, 420, 200); Camera.shake(4 + big * 2, 0.14); },
  // o tapete puxado: um rasgo de pano no rés do chão
  ruxRug: (x, y, dir, big, dmg) => { ruxHitCore(x, y, dir, dmg, 0.9, big, RUX_FX_RED); ruxTalonsAt(x, y + 6, -dir, 58, 0, { n: 2, w: 8, color: RUX_FX_RED }); ruxDustAt(x, 7, -dir); },
  // a moldura estala no corpo
  ruxFrame: (x, y, dir, big, dmg) => { ruxHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big, RUX_FX_GOLD); ruxSnapAt(x, y, 34 + dmg * 0.4, { rot: dir * 0.22, w: 5 + big }); ruxChipsAt(x, y, 7 + big * 4, dir > 0 ? -35 : 215, 460); Camera.shake(5 + big * 3, 0.16); },
  // a mordida: dois furos, o gole e o fio rubro que volta para ele
  ruxBite: (x, y, dir, big, dmg) => {
    ruxHitCore(x, y, dir, dmg, 1.2, big, RUX_FX_RED); for (const s of [-1, 1]) ruxLanceAt([x + s * 9, y - 46], [x + s * 6, y + 16], 6, { color: '255,255,255', life: 0.24 });
    Effects.spawn('ring', { p: [x, y], r0: 90, r1: 12, w: 6, color: RUX_FX_RED, life: 0.24 }); bloodSpray(x, y, 8, dir, 460); Camera.shake(7, 0.2);
  },
  ruxGavel: (x, y, dir, big, dmg) => { ruxHitCore(x, y, dir, dmg, 1.5, Math.max(1, big), RUX_FX_GOLD); ruxSnapAt(x, y, 58, { w: 7 }); ruxChipsAt(x, y, 12, -90, 560, 200); Camera.shake(11, 0.26); },
});

// ---------- os eventos da Coleção ----------
const ruxBreakAt = (x, y, c, n = 16) => { if (!ruxFx3('ruxCacos', { x, y, z: 14, c, n })) ruxChipsAt(x, y, 10, -90, 420, 260); };
Object.assign(FXP.events, {
  // roubou: o fio do poder corre do rival até ele e a etiqueta diz o que foi levado
  ruxSteal(e, G2) {
    const F = G2.M.fighters[e.slot], acc = ruxAccent(e.c), mv = CHARS[e.c] && CHARS[e.c].moves[e.mv];
    Sound.sfx('ruxSteal', 1, { pitch: 0.86 + (e.c.length % 5) * 0.07 }); Sound.sfx('ruxKey', 0.6);
    Effects.spawn('ruxThread', { a: [e.px, e.py], slot: e.slot, color: acc.join(','), life: 0.42 }); ruxFlash(e.px, e.py, acc, 1.1, 0.35);
    ruxTag(F.x, F.y - 238, `${e.again ? 'DE NOVO' : 'ARREMATADO'}: ${(mv && mv.name) || ruxOwnName(e.c)}`.toUpperCase().slice(0, 34), { size: 20 });
    if (ruxK4()) Kairos.grade({ sat: 1.12, tint: [1.08, 0.95, 0.97], contrast: 1.04 }, 0.3, 0.1);
  },
  ruxSwallow(e) { ruxFx3('ruxNasce', { x: e.px, y: e.py, z: 60, c: e.c }); ruxSnapAt(e.px, e.py, 60, { w: 6 }); Sound.sfx('ruxSwallow', 1); Camera.shake(5, 0.18); },
  ruxWear(e, G2) {
    const F = G2.M.fighters[e.slot], acc = ruxAccent(e.c);
    Sound.sfx('ruxWear', 0.9, { pitch: 0.9 + (e.c.length % 6) * 0.05 }); ruxFlash(F.x, F.y - 130, acc, 1, 0.25);
    Effects.spawn('ruxWorn2D', { slot: e.slot, c: e.c }); Effects.spawn('ruxAura', { slot: e.slot, color: acc.join(','), life: 0.3 }); // na Fusão a etiqueta dos dois donos já está na tela
    if (e.how !== 'fusao' && e.how !== 'emenda') ruxTag(F.x, F.y - 244, ruxOwnName(e.c).toUpperCase(), { size: 21, paper: '#2a0d18', color: '#ffd9df', life: 0.8 });
  },
  ruxFuse(e, G2) { const F = G2.M.fighters[e.slot]; ruxFx3('ruxChoque', { x: F.x, y: F.y - 214, z: 40, a: e.a, b: e.b }); Sound.sfx('ruxFuse', 1); ruxTag(F.x, F.y - 300, `${ruxOwnName(e.a)} + ${ruxOwnName(e.b)}`.toUpperCase(), { size: 24, life: 1.1 }); },
  ruxClash(e, G2) { const F = G2.M.fighters[e.slot]; ruxBreakAt(F.x, F.y - 200, e.a, 12); Effects.spawn('ring', { p: [F.x, F.y - 110], r0: 20, r1: 190, w: 7, color: RUX_FX_GOLD, life: 0.26 }); Sound.sfx('ruxPorc', 0.8); },
  ruxBreak(e) { ruxBreakAt(e.px, e.py, e.c, 20); Sound.sfx('ruxCrack', 0.9); if (e.why === 'rival') { ruxTag(e.px, e.py - 70, 'PEÇA PERDIDA', { paper: '#2a0d18', color: '#ffb7c2' }); Camera.shake(4, 0.14); } },
  ruxPanCall() { Sound.sfx('ruxChoir', 1); },
  ruxPan(e, G2) {
    const F = G2.M.fighters[e.slot]; ruxFx3('ruxCoroa', { x: F.x, y: F.y - 110, z: 0 }); ruxTag(F.x - F.face * 175, F.y - 96, 'PANTEÃO', { size: 34, life: 1.3 }); Sound.sfx('ruxPan', 1.1); Camera.shake(10, 0.3);
    if (ruxK4()) { Kairos.impactFrame(2, { ink: [19, 10, 16], paper: [255, 236, 200] }); Kairos.bloom(0.4, 0.5); }
  },
  ruxPanEnd(e) { e.cs.forEach((c, i) => ruxBreakAt(e.px + (i - 1) * 46, e.py - 10, c, 14)); Sound.sfx('ruxCrack', 1.1, { pitch: 0.8 }); },
  ruxDropped() { Sound.sfx('ruxKey', 0.5, { pitch: 0.7 }); },
  ruxDropLand(e) { Sound.sfx('ruxPorc', 0.5, { pitch: 1.2 }); ruxDustAt(e.px, 4, 0, e.py + 10); },
  ruxPick(e, G2) { const F = G2.M.fighters[e.slot]; Sound.sfx('ruxKey', 0.9, { pitch: 1.2 }); ruxTag(F.x, F.y - 236, 'DE VOLTA À VITRINE', { size: 19 }); },
  ruxTurn(e, G2) { const F = G2.M.fighters[e.slot]; Sound.sfx('ruxKey', 0.8); ruxTag(F.x, F.y - 236, `AGORA: ${ruxOwnName(e.cs[0])}`.toUpperCase(), { size: 19 }); },
  ruxSip(e, G2) { const v = G2.views[e.slot]; if (v && v.S) Effects.spawn('charge', { follow: () => v.S.neck, life: 0.28, r: 70, n: 10, color: RUX_FX_RED }); },
  ruxSold(e) { ruxSnapAt(e.px, e.py - 30, 50, { w: 6 }); Effects.spawn('ring', { p: [e.px, e.py - 4], r0: 10, r1: 170, squash: 0.18, w: 6, color: RUX_FX_GOLD, life: 0.3 }); Decals.crack(e.px, 60, 6, 2); Sound.sfx('ruxGavel', 0.8, { pitch: 1.2 }); Camera.shake(7, 0.2); },
  ruxGavelLand(e) { Effects.spawn('ring', { p: [e.px, e.py - 4], r0: 14, r1: 250, squash: 0.16, w: 8, color: RUX_FX_GOLD, life: 0.36 }); Decals.crack(e.px, 90, 8, 2.4); ruxDustAt(e.px, 14, 0, e.py - 3); ruxChipsAt(e.px, e.py - 8, 9, -90, 520, 160); ruxFlash(e.px, e.py - 60, [255, 200, 110], 1.2, 0.3); ruxTag(e.px, e.py - 190, 'VENDIDO!', { size: 30, life: 0.8 }); Sound.sfx('ruxGavel', 1.1); Camera.shake(12, 0.3); },
});
// o fio do poder roubado: três cordões torcidos na cor do dono, do rival à cabeça de Roux
FXD.ruxThread = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const v = env.skels && env.skels[e.slot];
    if (!v) return;
    const k = age / e.life, h = v.head, a = e.a, u0 = clamp(k * 1.5 - 0.5, 0, 1), u1 = Ease.o(Math.min(1, k * 2)), dx = h[0] - a[0], dy = h[1] - a[1], d = Math.hypot(dx, dy) || 1;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let s = 0; s < 3; s++) { const P = []; for (let i = 0; i <= 18; i++) { const u = lerp(u0, u1, i / 18), w = Math.sin(u * 9 + s * 2.1 + age * 20) * 15 * Math.sin(u * Math.PI); P.push([a[0] + dx * u - dy / d * w, a[1] + dy * u + dx / d * w - Math.sin(u * Math.PI) * 40]); } for (const [c, w] of [[RUX_FX_INK, 7 - s], [`rgb(${s === 1 ? '255,255,255' : e.color})`, 4 - s * 0.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, P); ctx.stroke(); } }
  },
};
// ao vestir: o contorno do corpo novo pega fogo na cor do dono (lê sem som: alguém mudou de forma)
FXD.ruxAura = {
  layer: 'back', life: 0.3,
  draw(ctx, e, age, env) {
    const S = env.skels && env.skels[e.slot];
    if (!S) return;
    const k = age / e.life, c = [S.hip[0], S.hip[1] - 26], R = 90 + 70 * Ease.o(k);
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(c[0], c[1], 10, c[0], c[1], R); g.addColorStop(0, `rgba(${e.color},${0.7 * (1 - k)})`); g.addColorStop(1, `rgba(${e.color},0)`); ctx.fillStyle = g; circle(ctx, c[0], c[1], R); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - k; ctx.strokeStyle = `rgb(${RUX_FX_GOLD})`; ctx.lineWidth = 5 * (1 - k) + 1; const s = 54 + 40 * Ease.o(k); ctx.strokeRect(c[0] - s, c[1] - s * 1.5, s * 2, s * 2.7);
  },
};
