// Lina: impactos, peças de efeito e os eventos da Linha Esticada. Linguagem: PAPEL E VENTO. O impacto é uma estrela de
// papel dobrado (facetas creme e sombra com contorno de tinta, angulosa como origami), retalhos de papel que voam e
// descem planando (gravidade baixa, balanço lateral), o crescente de vento fino que segue o pé ou a vareta, e o
// CARIMBO: um losango coral de lacre que estampa o ar ou o chão. Nada de sangue nem de brilho mágico: tudo é papel,
// bambu, couro e ar. Os efeitos dos golpes (mvfx) estão em fx/lina-combo.js; o supremo em fx/lina-cine.js; a carta
// lançada e o rastro da rasante em fx/lina-extra.js.
'use strict';

const LNA_FX_PAPER = '255,243,204', LNA_FX_KITE = '255,218,83', LNA_FX_CORAL = '250,96,70', LNA_FX_NAVY = '24,52,82';
const LNA_FX_INK = '#1c1510', LNA_FX_DUST = [196, 176, 140];
const LNA_FX_SCRAP = ['#FFF3CC', '#f1dfae', '#FFDA53', '#FA6046', '#FFF3CC'];
const lnaK4 = () => typeof Kairos !== 'undefined';

Object.assign(ELEMENT_SFX, { lnaLetter: 'lnaRustle', lnaGlide: 'lnaFlap', lnaSeal: 'lnaSeal' });

// ---------- peças de efeito ----------
// a estrela de papel dobrado: pontas angulosas, faceta clara e faceta de sombra alternadas
FXD.lnaFoldStar = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 6, R = (e.r || 32) * (0.55 + 0.6 * Ease.o(Math.min(1, k * 3)));
    const rot = (e.rot || 0) + rr() * 0.6;
    ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'miter';
    const tips = [];
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * TAU, r = R * (0.8 + rr() * 0.45), b = a + Math.PI / n, ri = R * (0.3 + rr() * 0.1);
      tips.push([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(b) * ri, y + Math.sin(b) * ri]]);
    }
    // cada ponta é dobrada: metade clara, metade na sombra
    for (let i = 0; i < n; i++) {
      const [t, v] = tips[i], pv = tips[(i + n - 1) % n][1];
      lnaFxTri(ctx, [x, y], pv, t, 'rgba(255,243,204,0.98)');
      lnaFxTri(ctx, [x, y], t, v, 'rgba(226,204,150,0.98)');
    }
    const out = [];
    for (let i = 0; i < n; i++) { out.push(tips[i][0]); out.push(tips[i][1]); }
    poly(ctx, out); ctx.closePath(); ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 2; ctx.stroke();
  },
};
function lnaFxTri(ctx, a, b, c, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill(); }
// retalhos de papel: voam e descem planando, girando, com o balanço da folha
FXD.lnaScraps = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 360) * (0.35 + rr() * 0.65);
      // o ar freia a folha (arrasto forte) e ela desce devagar, balançando
      const drag = 1 - Math.exp(-age * 5), dist = sp * drag / 5, sw = Math.sin(age * (6 + rr() * 4) + i) * 10 * age;
      const x = e.x + Math.cos(a) * dist + sw, y = Math.min(-2, e.y + Math.sin(a) * dist + 160 * age * age);
      const sz = (e.size || 5) * (0.6 + rr() * 0.8), spin = rr() * TAU + age * (rr() - 0.5) * 14, flip = Math.cos(age * 9 + i * 1.3);
      ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.scale(1, 0.25 + Math.abs(flip) * 0.75);
      ctx.fillStyle = LNA_FX_SCRAP[i % LNA_FX_SCRAP.length]; ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 1.1;
      if (i % 3) { ctx.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); ctx.strokeRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); }
      else { ctx.beginPath(); ctx.moveTo(-sz, sz * 0.7); ctx.lineTo(0, -sz); ctx.lineTo(sz, sz * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
  },
};
// o crescente de vento: dois fios finos e um miolo de papel, do ângulo a0 ao a1 (graus, no lado do golpe)
FXD.lnaWindArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 64, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -60) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG, u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.66 - k * 0.3)), W = (e.w || 12) * (1 - k * 0.5);
    const pt = (a, r) => [x + Math.cos(a) * r * f, y + Math.sin(a) * r];
    const inner = [], outer = [];
    for (let i = 0; i <= 12; i++) { const a = lerp(start, end, i / 12), w = W * Math.sin(Math.PI * i / 12); inner.push(pt(a, R - w * 0.5)); outer.push(pt(a, R + w * 0.5)); }
    ctx.globalAlpha = 1 - k;
    poly(ctx, inner.concat(outer.reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${LNA_FX_PAPER},0.85)`; ctx.fill();
    ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 1.6; ctx.stroke();
    // os fios de vento por fora
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    for (const dr of [W + 6, W + 13]) {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) { const p = pt(lerp(start, end, 0.2 + i / 14), R + dr); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.stroke();
    }
  },
};
// o carimbo: o losango coral de lacre com o losango interno e a borda de tinta. ground: achatado no chão
FXD.lnaStampMark = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), pop = k < 0.15 ? Ease.back(k / 0.15) : 1, R = (e.r || 30) * pop;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.save(); ctx.translate(x, y); if (e.ground) ctx.scale(1.6, 0.36); ctx.rotate(e.rot || 0);
    const d = r => { ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.74, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.74, 0); ctx.closePath(); };
    d(R * 1.12); ctx.fillStyle = LNA_FX_INK; ctx.fill();
    d(R); ctx.fillStyle = e.color || `rgba(${LNA_FX_CORAL},1)`; ctx.fill();
    d(R * 0.6); ctx.strokeStyle = 'rgba(255,243,204,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -R * 0.6); ctx.lineTo(0, R * 0.6); ctx.moveTo(-R * 0.44, 0); ctx.lineTo(R * 0.44, 0); ctx.stroke();
    ctx.restore();
  },
};
// o vinco: uma linha reta de dobra que atravessa o impacto e se abre em duas
FXD.lnaCrease = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), L = (e.len || 120) * Ease.o(Math.min(1, k * 4)), a = e.rot || -0.3, gap = k * 10;
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy * gap, ny = ux * gap;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (const s of [1, -1]) {
      ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - ux * L + nx * s, y - uy * L + ny * s); ctx.lineTo(x + ux * L + nx * s, y + uy * L + ny * s); ctx.stroke();
      ctx.strokeStyle = `rgba(${LNA_FX_PAPER},1)`; ctx.lineWidth = 1.8; ctx.stroke();
    }
  },
};
// as varetas que estalam: quatro palitos amarelos que giram para fora (limiar, abertura)
FXD.lnaRibs = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), n = e.n || 4, R = (e.r || 26) * (0.5 + Ease.o(k) * 0.8);
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = (e.rot || -Math.PI / 2) + (i - (n - 1) / 2) * 0.55 + k * (i % 2 ? 0.6 : -0.6);
      const p0 = [x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45], p1 = [x + Math.cos(a) * R, y + Math.sin(a) * R];
      ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 4; poly(ctx, [p0, p1]); ctx.stroke();
      ctx.strokeStyle = `rgba(${LNA_FX_KITE},1)`; ctx.lineWidth = 2; ctx.stroke();
    }
  },
};
// texto no mundo (RASANTE CURTA, POUSO ABERTO...)
FXD.lnaTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = LNA_FX_INK; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#FFF3CC'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function lnaTag(x, y, text, color, size = 22) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'lnaTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('lnaTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}
function lnaScraps(x, y, n, dir = -90, speed = 360, size = 5, spread = 170) { Effects.spawn('lnaScraps', { x, y, n, dir, spread, speed, size, life: 1 }); }
function lnaDustAt(x, n = 5, dir = 0) {
  Particles.burst(PT.DUST, x, -4, n, { dir: dir > 0 ? 0 : dir < 0 ? 180 : -90, spread: dir ? 60 : 140, speed: 140, size: 10, life: 0.45, alpha: 0.32, grow: 1.4, drag: 3.5, rgb: LNA_FX_DUST });
}
const lnaArcAt = (x, y, dir, r, a0, a1, w, life = 0.22) => Effects.spawn('lnaWindArc', { p: [x, y], r, face: dir, a0, a1, w, life });
const lnaViewOf = (G, slot) => (G && G.views ? G.views[slot] : null);

// o miolo de todo impacto dela: o estouro do papel, a estrela dobrada, os retalhos e um sopro de pó
function lnaHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color: LNA_FX_PAPER, spikeColor: '255,255,255', spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  Effects.spawn('lnaFoldStar', { p: [x, y], r: (26 + dmg * 0.26) * s, n: 5 + big, rot: dir > 0 ? 0 : 0.5, life: 0.18 + big * 0.04 });
  lnaScraps(x, y, Math.round(4 + dmg / 12), dir > 0 ? -40 : -140, 340 + dmg * 3, 4 + s);
  if (big >= 2) {
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 6, color: LNA_FX_KITE, life: 0.28 });
    if (lnaK4()) { Kairos.impactFrame(2, { ink: [28, 21, 16], paper: [255, 243, 204] }); Kairos.shot('slam', { dir }); }
    Camera.shake(11, 0.28);
  }
}

Object.assign(FXP.hitTypes, {
  // o carimbo: a palma ou o calcanhar estampa o losango
  lnaStamp: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('lnaStampMark', { p: [x + dir * 6, y], r: 18 + dmg * 0.18, rot: dir * 0.2, life: 0.45 });
    Camera.shake(3 + big * 2, 0.12);
  },
  // a vareta de bambu: o risco fino do arco e lascas amarelas de madeira
  lnaRod: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big);
    lnaArcAt(x - dir * 50, y + 10, dir, 56, -50, 30, 8 + dmg * 0.05, 0.18);
    Effects.spawn('lnaRibs', { p: [x, y], n: 3, r: 30, rot: dir > 0 ? -0.6 : -2.5, life: 0.22 });
  },
  // o ombro que entra com a bolsa: anel achatado e as linhas de velocidade
  lnaShoulder: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 120, w: 5, squash: 0.6, color: LNA_FX_CORAL, life: 0.22 });
    Effects.spawn('speedlines', { dir, life: 0.14, n: 5, alpha: 0.2 });
    Camera.shake(4 + big * 2, 0.15);
  },
  // o lacre no chão: o carimbo achatado e o tremor
  lnaSeal: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1.15 + big * 0.2, big);
    Effects.spawn('lnaStampMark', { p: [x, -2], r: 26 + dmg * 0.2, ground: true, life: 0.9, layer: 'back' });
    Effects.spawn('lnaStampMark', { p: [x, y], r: 16 + dmg * 0.12, rot: 0, life: 0.35 });
    lnaDustAt(x, 8, 0);
    Camera.shake(5 + big * 2, 0.18);
  },
  // o pé: o crescente de vento largo
  lnaKick: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    lnaArcAt(x - dir * 60, y - 4, dir, 64, 70, -30, 13 + dmg * 0.07);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  // o vento que levanta: os crescentes sobem em espiral e o papel sobe junto
  lnaWind: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    lnaArcAt(x, y + 30, dir, 50, 120, -80, 12, 0.24);
    lnaArcAt(x, y - 10, -dir, 40, 110, -70, 9, 0.28);
    lnaScraps(x, y, 8, -90, 520, 5, 70);
    Camera.shake(3 + big * 2, 0.14);
  },
  // a bolsa: o baque do couro, o pó marrom e duas cartas que escapam
  lnaBag: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Particles.burst(PT.DUST, x, y, 6, { dir: dir > 0 ? 0 : 180, spread: 110, speed: 200, size: 12, life: 0.45, alpha: 0.4, grow: 1.5, drag: 3.5, rgb: [120, 82, 52] });
    Effects.spawn('lnaLetterFly', { p: [x, y], vx: dir * 180, vy: -420, spin: 9, life: 0.9 });
    Effects.spawn('lnaLetterFly', { p: [x, y], vx: -dir * 90, vy: -320, spin: -7, life: 0.8 });
    Camera.shake(4 + big * 2, 0.15);
  },
  // a borda da folha: o corte reto e afiado
  lnaEdge: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big);
    Effects.spawn('lnaCrease', { p: [x, y], len: 50 + dmg * 0.5, rot: dir > 0 ? -0.25 : Math.PI + 0.25, life: 0.22 });
  },
  // a rasante: o estouro amarelo da pipa, o vinco e as linhas
  lnaGlide: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1.25 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 150, w: 6, squash: 0.5, color: LNA_FX_KITE, life: 0.26 });
    Effects.spawn('lnaRibs', { p: [x, y], n: 4, r: 44, rot: dir > 0 ? Math.PI : 0, life: 0.26 });
    Effects.spawn('speedlines', { dir, life: 0.16, n: 6, alpha: 0.24 });
    Camera.shake(5 + big * 2, 0.16);
  },
  // a joelhada do supremo: o envelope salta do impacto
  lnaXKnee: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1.3, Math.max(1, big));
    Effects.spawn('lnaLetterFly', { p: [x, y - 10], vx: dir * 60, vy: -620, spin: 4, big: 1, life: 0.7 });
    Effects.spawn('lnaStampMark', { p: [x, y], r: 22, life: 0.3 });
    Camera.shake(7, 0.2);
  },
  // a carta: uma explosão de papel
  lnaLetter: (x, y, dir, big, dmg) => {
    lnaHitCore(x, y, dir, dmg, 1.35 + big * 0.2, big);
    lnaScraps(x, y, 18 + big * 6, -90, 620, 6, 300);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 190, w: 7, color: LNA_FX_CORAL, life: 0.3 });
    Camera.shake(6 + big * 3, 0.2);
  },
});

// a carta que voa solta (impactos da bolsa, joelhada do supremo): gira, sobe, cai planando
FXD.lnaLetterFly = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x0, y0] = fxPos(e, env), drag = 1 - Math.exp(-age * 3.5);
    const x = x0 + e.vx * drag / 3.5 + Math.sin(age * 8) * 8 * age, y = Math.min(-8, y0 + e.vy * drag / 3.5 + 260 * age * age);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(age * (e.spin || 6)); const s = e.big ? 1.4 : 1; ctx.scale(s, s * (0.4 + Math.abs(Math.cos(age * 7)) * 0.6));
    ctx.fillStyle = '#FFF3CC'; ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 1.4;
    ctx.fillRect(-11, -7, 22, 14); ctx.strokeRect(-11, -7, 22, 14);
    ctx.beginPath(); ctx.moveTo(-11, -7); ctx.lineTo(0, 2); ctx.lineTo(11, -7); ctx.stroke();
    ctx.fillStyle = '#c8282e'; circle(ctx, 0, 1, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
  },
};

// ---------- os eventos da Linha Esticada ----------
const LNA_TIER_TEXT = ['', 'RASANTE CURTA', 'RASANTE LONGA'];
Object.assign(FXP.events, {
  // cada limiar estala uma vareta (subindo de faixa); a faixa que fecha (sem altura) solta um toque baixo
  lnaSnap(e, G) {
    const v = lnaViewOf(G, e.slot), ex = v && v.extra;
    if (ex) { if (e.up) ex.snap(); else ex.ribV -= 0.4; }
    if (e.up && ex && ex.kite) Effects.spawn('lnaRibs', { p: ex.kite.top.slice(), n: 2 + e.tier, r: 22 + e.tier * 6, life: 0.24 });
    Sound.sfx(e.up ? 'lnaSnap' : 'lnaClose', e.up ? 0.55 + e.tier * 0.15 : 0.3, { pitch: e.up ? 0.9 + e.tier * 0.18 : 0.8 });
  },
  // a rasante abre: o assobio (no lado para onde ela vai), o anel amarelo e o nome da faixa
  lnaOpen(e, G) {
    const F = G.M.fighters[e.slot], v = lnaViewOf(G, e.slot), ex = v && v.extra, y = F.y - 120;
    if (ex) ex.snap();
    Effects.spawn('ring', { p: [F.x, y], r0: 18, r1: 110 + e.tier * 30, w: 5, squash: 0.7, color: LNA_FX_KITE, life: 0.24 });
    Effects.spawn('lnaRibs', { p: [F.x - e.dir * 20, y - 30], n: 4, r: 40, rot: e.dir > 0 ? Math.PI : 0, life: 0.26 });
    Sound.sfx('lnaWhistle', 0.7 + e.tier * 0.15, { pitch: e.tier === 2 ? 1.12 : 1, pan: e.dir * 0.5 });
    Sound.sfx('lnaUnfold', 0.5);
    lnaTag(F.x, F.y - 250, LNA_TIER_TEXT[e.tier] || 'RASANTE', e.tier === 2 ? '#FA6046' : '#FFDA53', 22);
  },
  // o avanço parou no primeiro contato ou na parede
  lnaStop(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.why === 'wall') { lnaScraps(F.x + F.face * 30, F.y - 80, 8, F.face > 0 ? -150 : -30, 300); Sound.sfx('lnaCrumple', 0.5); }
  },
  // o percurso acabou no ar: a pipa fecha um pouco e ela cai
  lnaEnd(e) { Sound.sfx('lnaClose', 0.35, { pitch: 0.9 }); void e; },
  // o pouso da rasante: papel amassado; se não acertou, o pouso fica aberto à punição
  lnaLand(e, G) {
    const F = G.M.fighters[e.slot], v = lnaViewOf(G, e.slot);
    if (v && v.extra) v.extra.crush();
    lnaScraps(F.x, -10, 6, -90, 220, 4, 140); lnaDustAt(F.x, 7, 0);
    Sound.sfx('lnaCrumple', e.hit ? 0.5 : 0.8);
    if (!e.hit && !e.blk) lnaTag(F.x, F.y - 220, 'POUSO ABERTO', '#c9b9a0', 18);
  },
  // punida no pouso: o carimbo do rival
  lnaPunished(e, G) { const F = G.M.fighters[e.slot]; lnaTag(F.x, F.y - 240, 'PEGA NO POUSO', '#ff9a7a', 20); },
  // o mergulho: a pipa fecha de estalo e o papel sobe
  lnaDive(e, G) {
    const F = G.M.fighters[e.slot], v = lnaViewOf(G, e.slot);
    if (v && v.extra) v.extra.ribV -= 0.9;
    Sound.sfx('lnaClose', 0.6); lnaScraps(F.x, F.y - 120, 4, -90, 180, 4);
  },
  // o segundo pulo: um sopro sob os pés e a rabiola chicoteia para baixo (a viagem, se viva, continua)
  lnaJump2(e, G) {
    const F = G.M.fighters[e.slot], v = lnaViewOf(G, e.slot);
    if (v && v.extra) v.extra.ribV += 0.6;
    Sound.sfx('lnaWhoosh', 0.45, { pitch: 1.2 }); lnaScraps(F.x, F.y - 10, 4, 90, 200, 3, 120);
  },
  // a viagem acabou por fora (parede, quique, combo, impulso): a armação assenta
  lnaTripEnd(e, G) {
    const v = lnaViewOf(G, e.slot);
    if (v && v.extra && e.why !== 'land') v.extra.ribV -= 0.3;
  },
});

// ---------- ganchos de apresentação do lutador ----------
Object.assign(FXP.moves, {
  'frame.lina'(F, view) {
    const ex = view.extra;
    if (!ex) return;
    // correndo: o pó leve e um retalho de vez em quando
    if (F.st === 'run' && ex.t % 10 === 0) lnaDustAt(F.x - F.face * 20, 2, 0);
    // a rasante viva: o rastro de vento atrás (o rastro largo é FXD.lnaGlideTrail, fx/lina-extra.js)
    if (F.st === 'attack' && (F.mv === 'JS~C' || F.mv === 'JS~L') && ex.t % 2 === 0) {
      const S = view.S;
      Particles.burst(PT.DUST, S.hip[0] - F.face * 40, S.hip[1] - 20, 1, { dir: F.face > 0 ? 180 : 0, spread: 20, speed: 260, size: 7, life: 0.28, alpha: 0.35, grow: 1.6, drag: 4, rgb: [255, 243, 204] });
    }
  },
  'land.lina'(F, view, e) {
    if (view.extra) view.extra.land((e && e.v) || 600);
    if ((e && e.v) > 900) Sound.sfx('lnaStep', clamp(e.v / 2400, 0.2, 0.5));
  },
  'jump.lina'(F, view) { if (view.extra) view.extra.ribV += 0.35; Sound.sfx('lnaFlap', 0.25); },
  'dash.lina'(F, view) { const p = view.S ? view.S.hip : [F.x, -60]; lnaScraps(p[0] - F.face * 30, p[1], 3, F.face > 0 ? -160 : -20, 200, 3, 60); },
});
