// Mestre da Ginga — impactos, eventos da Malícia e efeitos dos golpes.
// Assinatura: POEIRA DE TERRA BATIDA (sopro ocre com contorno de tinta, que o pé descalço levanta) e PALMAS (mãos de giz
// que se fecham). Sem brilho genérico; o berimbau só aparece nas cenas (fx/capoeira-cine.js). A leitura da pergunta se
// vê: UMA palma de giz quando ele leu a guarda, DUAS quando leu o golpe; o rival sabe o que foi lido.
'use strict';

const gngK4 = () => typeof Kairos !== 'undefined';
const GNG_PO_RGB = '201,163,107', GNG_PO_ARR = [201, 163, 107], GNG_GIZ = '244,238,222', GNG_OURO_RGB = '255,215,90';
const GNG_PO_SOMBRA = '128,92,52';   // a terra mais escura (o lado de baixo do tufo e os grãos)
const GNG_SOPRO_N = 16, GNG_SOPRO_CORRE = 2.2;   // tufos no arco; a frente corre o arco em 1/2,2 da vida

Object.assign(PROJ_SFX, {});
Object.assign(MVFX_SFX, {
  gngSopro: ['gngSopro', 0.4], gngMaoChao: ['gngPe', 0.5], gngArco: ['gngSopro', 0.6], gngArcoAlto: ['gngSopro', 0.7], gngPe: ['gngPe', 0.6], gngSola: ['gngPe', 0.8],
  gngGiro: ['gngCaxixi', 0.5], gngVarre: ['gngVarre', 0.7], gngVazio: ['gngVazio', 0.6], gngPalmaSeca: ['gngPalma', 0.7], gngRolaPo: ['gngVarre', 0.5], gngVem: ['gngCaxixi', 0.4],
  gngXChama: ['gngBerimbau', 0.8], gngPisaFx: ['gngPe', 1], gngMaos: ['gngRoda', 0.6], gngPalmaRoda: ['gngRoda', 0.8], gngCarnicaFx: ['gngPalma', 0.6],
});
Object.assign(ELEMENT_SFX, { gngTapa: 'gngTapa', gngChute: 'gngChute', gngForte: 'gngForte', gngBanda: 'gngBanda', gngCabeca: 'gngForte', gngXFinal: 'gngForte' });

// ---------- peças ----------
// sopro de terra: bolas ocre que crescem e somem, com contorno de tinta (lê em palco claro e escuro)
FXD.gngPoeira = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 6, k = age / e.life, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 120) * DEG;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 150) * (0.4 + rr() * 0.6), r0 = (e.size || 9) * (0.6 + rr() * 0.7);
      const d = sp * (1 - Math.pow(1 - k, 2)) * e.life, x = e.x + Math.cos(a) * d, y = Math.min(-2, e.y + Math.sin(a) * d * 0.6 - k * 14 * (e.rise === undefined ? 1 : e.rise));
      const r = r0 * (0.5 + k * 1.3), al = (1 - k) * (1 - k) * (e.alpha || 0.8);
      ctx.fillStyle = `rgba(${GNG_PO_RGB},${al * 0.75})`; circle(ctx, x, y, r); ctx.fill();
      ctx.strokeStyle = `rgba(20,17,13,${al * 0.7})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = `rgba(255,240,205,${al * 0.5})`; circle(ctx, x - r * 0.25, y - r * 0.3, r * 0.3); ctx.fill();
    }
  },
};
// o arco de poeira que a perna levanta no rumo da ameaça (e nos chutes de giro): um SOPRO, não uma corda. A frente corre
// pelo arco e larga tufos de terra transparentes, com falhas, que incham, sobem e se abrem para fora enquanto somem; da
// ponta saltam grãos. Sem contorno: o volume é um tufo mais escuro por baixo do claro; o rumo, dois riscos finos
FXD.gngArcoPo = {
  layer: 'front', life: 0.36,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), f = e.face || 1, a0 = (e.a0 ?? 60) * DEG, a1 = (e.a1 ?? -70) * DEG, R = e.r || 90, w = e.w || 12;
    const head = Ease.o(Math.min(1, k * GNG_SOPRO_CORRE)), rr = rng(e.seed), al0 = e.alpha ?? 1;
    ctx.translate(e.p[0], e.p[1]); ctx.scale(f, 1);
    for (let i = 0; i < GNG_SOPRO_N; i++) {
      const u = (i + rr() * 0.8) / GNG_SOPRO_N, falha = rr() < 0.24, j1 = rr(), j2 = rr(), j3 = rr();
      if (falha || u > head) continue;
      // cada tufo nasce quando a frente passa por ele e vive o resto da vida do sopro
      const k0 = u / GNG_SOPRO_CORRE, la = clamp((k - k0) / (1 - k0), 0, 1);
      const b = lerp(a0, a1, u) + (j2 - 0.5) * 0.14, d = R + (j3 - 0.5) * w * 0.9 + la * (6 + 20 * u);
      const x = Math.cos(b) * d, y = Math.sin(b) * d - la * 12;
      const r = w * (0.3 + 0.45 * u) * (0.6 + 1.2 * la) * (0.7 + 0.6 * j1);
      const al = Math.pow(1 - la, 1.6) * (0.16 + 0.3 * u) * al0;
      ctx.fillStyle = `rgba(${GNG_PO_SOMBRA},${al * 0.55})`; circle(ctx, x + r * 0.12, y + r * 0.28, r * 1.05); ctx.fill();
      ctx.fillStyle = `rgba(${GNG_PO_RGB},${al * 0.5})`; circle(ctx, x, y, r * 1.35); ctx.fill();
      ctx.fillStyle = `rgba(${GNG_PO_RGB},${al})`; circle(ctx, x - r * 0.1, y - r * 0.12, r * 0.85); ctx.fill();
      ctx.fillStyle = `rgba(255,240,205,${al * 0.45})`; circle(ctx, x - r * 0.3, y - r * 0.35, r * 0.32); ctx.fill();
    }
    // o rumo: dois riscos finos e falhados na frente do sopro
    ctx.lineCap = 'round'; ctx.setLineDash([7, 6]); ctx.lineWidth = 1.3;
    ctx.strokeStyle = `rgba(${GNG_PO_SOMBRA},${0.32 * (1 - k) * al0})`;
    const t0 = Math.max(0, head - 0.3);
    for (const dr of [-0.28, 0.22]) { ctx.beginPath(); ctx.arc(0, 0, R + dr * w * 2, lerp(a0, a1, t0), lerp(a0, a1, head), a1 < a0); ctx.stroke(); }
    ctx.setLineDash([]);
    // grãos que saltam da ponta e caem
    const bh = lerp(a0, a1, head);
    for (let i = 0; i < 7; i++) {
      const g = rr(), dd = R + (g - 0.3) * 26 + k * (30 + rr() * 30), bb = bh + (rr() - 0.5) * 0.6;
      ctx.fillStyle = `rgba(${GNG_PO_SOMBRA},${0.75 * (1 - k) * al0})`; circle(ctx, Math.cos(bb) * dd, Math.sin(bb) * dd + k * k * 40, 1.1 + rr() * 1.5); ctx.fill();
    }
  },
};
// um par de mãos de giz (só mãos e antebraços, sem corpo): abrem e batem; `clap` 0..1 = quão fechadas
function gngGizMaos(ctx, x, y, s, clap, alpha, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const open = (1 - clap) * 15 + 1.5;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side, 1); ctx.translate(open, 0); ctx.rotate(-0.22 * (1 - clap));
    // antebraço e a mão espalmada, em traço de giz
    ctx.strokeStyle = 'rgba(20,17,13,0.55)'; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(9, 30); ctx.lineTo(3, 9); ctx.stroke();
    ctx.strokeStyle = `rgba(${GNG_GIZ},0.95)`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(9, 30); ctx.lineTo(3, 9); ctx.stroke();
    ctx.fillStyle = `rgba(${GNG_GIZ},0.95)`; ctx.strokeStyle = 'rgba(20,17,13,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -8); ctx.lineTo(2.4, -12); ctx.lineTo(5, -9); ctx.lineTo(6.4, 4); ctx.lineTo(9.4, 0); ctx.lineTo(10.4, 3); ctx.lineTo(6, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // o estalo
  if (clap > 0.85) {
    ctx.strokeStyle = `rgba(${GNG_GIZ},${(clap - 0.85) / 0.15})`; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, -6 + Math.sin(a) * 9); ctx.lineTo(Math.cos(a) * 17, -6 + Math.sin(a) * 17); ctx.stroke(); }
  }
  ctx.restore();
}
// a palma da leitura: fecha uma vez (leu a guarda) ou duas (leu o golpe), por cima da cabeça dele
FXD.gngPalmaGiz = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), n = e.n || 1, T = 0.2;
    const t = Math.min(age, n * T - 0.001), u = (t % T) / T, clap = age >= n * T ? 1 : u < 0.55 ? Ease.i2(u / 0.55) : 1;
    const out = age > n * T ? clamp(1 - (age - n * T) / (e.life - n * T), 0, 1) : 1;
    gngGizMaos(ctx, x, y - (1 - out) * 10, e.s || 1.1, clap, out, 0);
  },
};
// anel de corda que estala num nó do cordão
FXD.gngNoFx = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, r = 6 + 22 * Ease.o(k);
    ctx.globalAlpha = 1 - k;
    ctx.setLineDash([5, 4]); ctx.lineWidth = 3; ctx.strokeStyle = e.on ? '#ffcf3d' : '#2f9e5b'; circle(ctx, x, y, r); ctx.stroke();
    ctx.setLineDash([]); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(20,17,13,0.7)'; circle(ctx, x, y, r + 2.4); ctx.stroke();
  },
};
// o vazio: o contorno em giz de onde o corpo estava, e o golpe que passou por ali (traços que varam o contorno)
FXD.gngVazioFx = {
  layer: 'back', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1;
    ctx.translate(e.p[0], e.p[1]); ctx.scale(f, 1); ctx.globalAlpha = (1 - k) * 0.9;
    ctx.setLineDash([7, 6]); ctx.lineWidth = 2.2; ctx.strokeStyle = `rgba(${GNG_GIZ},0.9)`; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.ellipse(8, -148, 20, 22, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -124); ctx.lineTo(-18, -64); ctx.lineTo(-40, 0); ctx.moveTo(-18, -64); ctx.lineTo(36, 0); ctx.moveTo(0, -116); ctx.lineTo(30, -92); ctx.stroke();
    ctx.setLineDash([]); ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${GNG_PO_RGB},0.9)`;
    for (let i = 0; i < 4; i++) { const y = -150 + i * 30, x = 60 - k * 150 - i * 12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y - 3); ctx.stroke(); }
  },
};
// texto no mundo (as leituras), em letra de giz
FXD.gngTag = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#14110d'; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#ffcf3d'; ctx.fillText(e.text, x, y - k * 22);
  },
};

// ---------- ajudas ----------
const gngPo = (x, y, n, o = {}) => Effects.spawn('gngPoeira', Object.assign({ x, y: Math.min(y, -3), n }, o));
const gngGraos = (x, y, n, dir, speed = 360) => Particles.burst(PT.SPARK, x, y, n, { dir: dir > 0 ? -30 : 210, spread: 80, speed, size: 2.2, life: 0.4, drag: 3, grav: 1400, rgb: GNG_PO_ARR });
const gngTag = (x, y, text, color, size = 22) => Effects.spawn('gngTag', { p: [x, y], text, color, size });
const gngJ = (view, j, fb) => (view && view.S && view.S[j] ? view.S[j].slice() : fb);
const gngHeadOf = (F, view) => gngJ(view, 'head', [F.x, F.y - 150]);

// ---------- impactos ----------
function gngHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: 32 * s, color: GNG_PO_RGB, spikeColor: '255,244,214', spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  gngGraos(x, y, Math.round(5 + s * 4), dir, 380 * s);
  if (big >= 2) {
    // fim de combo: dois quadros em tinta e terra, e a poeira sobe do chão dos dois
    if (gngK4()) { Kairos.impactFrame(2, { ink: [20, 17, 13], paper: [241, 235, 220] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); }
    gngPo(x, -4, 9, { spread: 170, speed: 260, size: 13, life: 0.6 });
    Camera.shake(10, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // mão aberta: o estalo seco e uma palma de giz no ponto
  gngTapa: (x, y, dir, big, dmg) => { gngHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big); Effects.spawn('ring', { p: [x, y], r0: 4, r1: 34, w: 3, color: GNG_GIZ, life: 0.16 }); },
  gngChute: (x, y, dir, big, dmg) => { gngHitCore(x, y, dir, dmg, 1 + big * 0.2, big); Effects.spawn('gngArcoPo', { p: [x - dir * 46, y + 6], face: dir, r: 52, a0: 70, a1: -50, w: 9, life: 0.2 }); },
  gngForte: (x, y, dir, big, dmg) => {
    gngHitCore(x, y, dir, dmg, 1.25 + big * 0.25, big);
    gngPo(x, y, 6, { dir: dir > 0 ? -20 : 200, spread: 100, speed: 300, size: 12 });
    if (gngK4() && big < 2) Kairos.wave(x, y, { amp: 9, r: 180, life: 0.22 });
    Camera.shake(6 + big * 2, 0.2);
  },
  // derrubadas e rasteiras: a terra sai rente ao chão
  gngBanda: (x, y, dir, big, dmg) => {
    gngHitCore(x, Math.min(y, -20), dir, dmg, 0.9 + big * 0.25, big);
    gngPo(x, -4, 8, { dir: dir > 0 ? -12 : 192, spread: 50, speed: 340, size: 11, rise: 0.4 });
    Effects.spawn('gngArcoPo', { p: [x - dir * 60, -8], face: dir, r: 64, a0: 24, a1: -18, w: 10, life: 0.24 });
  },
  gngCabeca: (x, y, dir, big, dmg) => { gngHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60, w: 5, color: GNG_PO_RGB, life: 0.2 }); Camera.shake(7, 0.2); },
});

// a sonda da leitura não tem desenho
if (PROJ.gngOlho) PROJ.gngOlho.draw = () => {};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: a poeira da palma que chega ao chão, do pé que planta na ginga e da mão que roça o chão na corrida
  'frame.capoeira'(F, view) {
    if (!view || !view.S) return;
    const S = view.S, ap = view.gngAp, g = view.gngG, t = view.t || 0;
    if (ap) for (const h of ['F', 'B']) if (ap[h].pin && ap[h].dust) { gngPo(ap[h].x, -3, 4, { spread: 160, speed: 110, size: 7, life: 0.36 }); ap[h].dust = 0; }
    // a ginga: caxixi a cada troca de base, poeira no pé que acabou de plantar
    if (g && F.anim === 'idle' && F.st === 'idle') {
      const k = g.t % 32;
      if (k === 23 || k === 31) { const foot = (k === 23) === (g.t < 32) ? S.fB : S.fF; gngPo(foot[0], -3, 3, { spread: 150, speed: 80, size: 6, life: 0.34, alpha: 0.6 }); }
      if (k === 14 && !(typeof G !== 'undefined' && G.M && G.M.cine)) Sound.sfx('gngCaxixi', 0.16);
    }
    if (F.st === 'run' && g && g.runDip > 0.9 && t % 3 === 0) gngPo(S.hF[0], -3, 3, { dir: F.face > 0 ? 200 : -20, spread: 60, speed: 160, size: 7 });
    if (F.st === 'brake' && F.af < 8 && t % 2 === 0) gngPo(S.hB[0], -3, 2, { dir: F.face > 0 ? -20 : 200, spread: 50, speed: 200, size: 7 });
    if (F.anim === 'intro') {
      if (F.af === 1) Effects.spawn('gngBerimbauCena', { x: F.x - F.face * 186, face: F.face });
      if (F.af === 24 || F.af === 46) { Sound.sfx('gngBerimbau', 0.5, { pitch: F.af === 46 ? 1.12 : 1 }); if (typeof GNG_XS !== 'undefined') GNG_XS.vibAt = Effects.time; }
      if (F.af === 60) gngPo(S.hB[0], -3, 4, { spread: 150, speed: 90, size: 7 });
      if (F.af === 108) { gngPo(F.x, -3, 7, { spread: 170, speed: 200, size: 10 }); Sound.sfx('gngPe', 0.7); }
    }
    if (F.anim === 'victory' && (F.af === 16 || F.af === 78)) gngPo(F.x, -3, 6, { spread: 170, speed: 160, size: 9 });
  },
  'dash.capoeira'(F) { gngPo(F.x, -3, 5, { dir: F.face > 0 ? 200 : -20, spread: 70, speed: 220, size: 9 }); },
  'land.capoeira'(F, view) { const h = gngJ(view, 'hF', [F.x, 0]); gngPo(h[0], -3, 4, { spread: 160, speed: 120, size: 8 }); },
  gngSopro() {},
  gngPe(F, view) { const p = gngJ(view, 'fB', [F.x, 0]); gngPo(p[0], -3, 4, { dir: F.face > 0 ? 200 : -20, spread: 80, speed: 150, size: 8 }); },
  gngMaoChao(F, view) { const p = gngJ(view, 'hF', [F.x, 0]); gngPo(p[0], -3, 5, { spread: 170, speed: 120, size: 8 }); },
  gngSola(F, view) { const p = gngJ(view, 'fF', [F.x + F.face * 80, -80]); gngPo(p[0], p[1], 4, { dir: F.face > 0 ? 0 : 180, spread: 70, speed: 220, size: 8, rise: 0.2 }); },
  // o arco da ameaça: a perna levanta a terra no rumo do golpe anunciado
  gngArco(F, view) {
    const hip = gngJ(view, 'hip', [F.x, -70]);
    Effects.spawn('gngArcoPo', { p: [hip[0], hip[1] + 20], face: F.face, r: 96, a0: 64, a1: -42, w: 13, life: 0.3 });
    gngPo(F.x + F.face * 30, -3, 4, { dir: F.face > 0 ? -40 : 220, spread: 60, speed: 220, size: 9 });
  },
  gngArcoAlto(F, view) { const hip = gngJ(view, 'hip', [F.x, -80]); Effects.spawn('gngArcoPo', { p: [hip[0], hip[1]], face: F.face, r: 104, a0: 30, a1: -96, w: 12, life: 0.26 }); },
  gngGiro(F) { gngPo(F.x, -3, 8, { spread: 360, speed: 200, size: 9, rise: 0.3 }); Effects.spawn('gngArcoPo', { p: [F.x, -10], face: F.face, r: 70, a0: 170, a1: 10, w: 8, life: 0.26 }); },
  gngVarre(F, view) {
    const p = gngJ(view, 'fF', [F.x + F.face * 80, 0]);
    Effects.spawn('gngArcoPo', { p: [F.x + F.face * 10, -8], face: F.face, r: 92, a0: 26, a1: -14, w: 12, life: 0.26 });
    gngPo(p[0], -3, 6, { dir: F.face > 0 ? -16 : 196, spread: 50, speed: 300, size: 9, rise: 0.3 });
  },
  gngRolaPo(F) { gngPo(F.x, -3, 6, { dir: F.face > 0 ? 200 : -20, spread: 80, speed: 200, size: 9 }); },
  gngVazio(F) { Effects.spawn('gngVazioFx', { p: [F.x, F.y], face: F.face }); },
  gngPalmaSeca(F, view) { const p = gngJ(view, 'hF', [F.x + F.face * 60, -130]); Effects.spawn('ring', { p, r0: 4, r1: 40, w: 3, color: GNG_GIZ, life: 0.16 }); },
  gngVem(F, view) { const p = gngJ(view, 'hB', [F.x, -150]); Effects.spawn('ring', { p, r0: 3, r1: 22, w: 2, color: GNG_OURO_RGB, life: 0.3 }); },
  gngXChama(F, view) {
    const h = gngHeadOf(F, view);
    Effects.spawn('gngPalmaGiz', { p: [h[0], h[1] - 60], n: 3, s: 1.3, life: 1 });
    gngPo(F.x, -3, 10, { spread: 360, speed: 240, size: 11 });
    if (gngK4()) Kairos.grade({ sat: 0.9, tint: [1.12, 1.0, 0.82], contrast: 1.06 }, 0.5, 0.6);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // um nó do cordão acende ou apaga
  gngNo(e, G) {
    const v = G.views[e.slot], ex = v && v.extra, up = e.n > e.was;
    const p = ex && ex.cordao && ex.cordao[0].ready ? ex.cordao[0].pts[Math.min(ex.cordao[0].pts.length - 1, 2 + (up ? e.n - 1 : e.n) * 2)] : [e.x, e.y - 60];
    Effects.spawn('gngNoFx', { p: [p[0], p[1]], on: up });
    Sound.sfx('gngNo', up ? 0.6 : 0.35, { pitch: up ? 1 + e.n * 0.12 : 0.7 });
    if (up && e.n === 3) gngTag(e.x, e.y - 250, 'MANDINGA', '#ffe07a', 26);
  },
  // a leitura: uma palma (guarda), duas (golpe), giz de floreio (tonto)
  gngLeu(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], h = gngHeadOf(F, v);
    if (e.how === 'fechado') { Effects.spawn('gngPalmaGiz', { p: [h[0], h[1] - 58], n: 1, life: 0.5 }); Sound.sfx('gngPalma', 0.9); gngTag(F.x, F.y - 262, 'LEU A GUARDA', '#7be0a0'); }
    else if (e.how === 'aberto') { Effects.spawn('gngPalmaGiz', { p: [h[0], h[1] - 58], n: 2, life: 0.7 }); Sound.sfx('gngPalma2', 0.9); gngTag(F.x, F.y - 262, 'LEU O GOLPE', '#ffe07a'); }
    else { Effects.spawn('ring', { p: [h[0], h[1] - 40], r0: 6, r1: 40, w: 3, color: GNG_GIZ, life: 0.3 }); Sound.sfx('gngCaxixi', 0.6); gngTag(F.x, F.y - 250, 'FLOREIO', '#fff1c2', 20); }
    if (e.mand) { gngTag(F.x, F.y - 290, 'MANDINGA', '#ffcf3d', 18); if (gngK4()) Kairos.light(h[0], h[1], [255, 215, 90], 220, 0.3, 0.6); }
    if (v && v.extra) v.extra.palma = 1;
  },
  // a esquiva que conta: o golpe passa no vazio
  gngEsquiva(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('gngVazioFx', { p: [F.x, F.y], face: F.face });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 8, r1: 56, w: 3, color: GNG_GIZ, life: 0.22 });
    gngTag(F.x, F.y - 214, 'ESQUIVOU', '#9fe8ff', 20);
    Sound.sfx('gngVazio', 0.9);
    if (typeof Present !== 'undefined') Present.slow(G, 0.5, 0.16);
  },
  gngMentira(e, G) { const F = G.M.fighters[e.slot]; gngTag(F.x, F.y - 250, 'PEGO NA MENTIRA', '#ff8a6a', 22); Sound.sfx('gngMentira', 0.9); },
  gngChamada(e, G) { const F = G.M.fighters[e.slot], h = gngHeadOf(F, G.views[e.slot]); Effects.spawn('ring', { p: [h[0], h[1] + 40], r0: 20, r1: 150, w: 3, color: GNG_OURO_RGB, life: 0.5 }); Sound.sfx('gngBerimbau', 0.5, { pitch: 0.9 }); },
  gngChamadaQuebra(e, G) { const F = G.M.fighters[e.slot]; gngTag(F.x, F.y - 250, 'CHAMADA QUEBRADA', '#ff8a6a', 20); Sound.sfx('gngMentira', 0.7); },
  // passou para as costas: poeira nos dois pontos
  gngCruza(e) { gngPo(e.x0, -3, 6, { spread: 170, speed: 180, size: 9 }); gngPo(e.x1, -3, 6, { spread: 170, speed: 180, size: 9 }); },
});
