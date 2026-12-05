// Monge Exorcista: impactos, eventos da mecânica, efeitos dos golpes e o desenho do que fica no palco.
// PAPEL é a matéria de tudo: recorte creme com o 封 em vermelhão e contorno de tinta; queimando, a borda vira brasa e a
// cinza sobe. As argolas tilintam ouro (acesas) ou ferro; a luz do Corpo de Luz é ouro morno, nunca branca fria. A ALMA
// é uma veste vazia, branca-azulada, pendurada no papel como roupa em prego, com a borda no accent do DONO e sem ligação
// desenhada até ele. Tudo que fica no palco tem contorno de tinta e a borda no accent de quem pôs, rente ao chão.
// Combos fluidos em fx/exorcist-combo.js; o supremo em fx/exorcist-cine.js.
'use strict';

const xrcK4 = () => typeof Kairos !== 'undefined';
const XRCFX_PAPER_ARR = [239, 228, 196], XRCFX_GOLD_ARR = [227, 179, 65], XRCFX_ASH_ARR = [70, 64, 70], XRCFX_EMBER_ARR = [255, 150, 60];
const XRCFX_SOUL = '#e8f0ff', XRCFX_SOUL_RGB = '232,240,255';
if (xrcK4()) Kairos.defineKind('xrcRecorte', T => new T.BoxGeometry(1.1, 1.5, 0.05));

Object.assign(MVFX_SFX, {
  xrcDedosFx: ['xrcTap', 0.3], xrcTinidoFx: ['xrcRing', 0.4], xrcErgueFx: ['xrcRing', 0.5], xrcSeisFx: ['xrcRingBig', 0.5], xrcPonteiraFx: ['xrcTap', 0.4], xrcSobeFx: ['xrcRing', 0.4],
  xrcChuteFx: ['xrcSola', 0.3], xrcRapaFx: ['xrcRapa', 0.4], xrcTiraPapel: ['xrcFolha', 0.5], xrcLancaFx: ['xrcLanca', 0.7], xrcMalaGira: ['xrcContas', 0.5], xrcLacoFx: ['xrcContas', 0.8],
  xrcPalmaChao: ['xrcSlap', 0.7], xrcCeuFx: ['xrcRingBig', 0.7], xrcVajraFx: ['xrcMokugyo', 0.6], xrcEstouroFx: ['xrcEstouro', 0.8], xrcAbrirFx: ['xrcRing', 0.6], xrcAcendeFx: ['xrcLuz', 1],
  xrcPilaoFx: ['xrcPilao', 0.8], xrcRecolheFx: ['xrcRing', 0.6], xrcArrancarW: ['xrcPano', 0.5], xrcArrancarFx: ['xrcArranco', 0.6], xrcCravaFx: ['xrcPilao', 0.7], xrcPoeiraFx: ['xrcSola', 0.5],
  xrcPassoFx: ['xrcPasso', 0.4], xrcPonteiraChao: ['xrcTap', 0.4], xrcTapaFx: ['xrcSlap', 0.5], xrcGiroFx: ['xrcPano', 0.4], xrcXCall: ['xrcMokugyo', 1],
});
Object.assign(ELEMENT_SFX, { xrcTinir: 'xrcRing', xrcPapelada: 'xrcFolha', xrcEstouro: 'xrcBurn', xrcClarao: 'xrcLuz', xrcArranco: 'xrcArranco', xrcAtarHit: 'xrcAtar' });

// ---------- o papel (usado pelo palco, pelos golpes, pelos combos e pelo supremo) ----------
// recorte creme com o 封 vermelhão; burn (0..1) come a borda de baixo em brasa; edge: o accent de quem pôs
function xrcFxPaper(ctx, x, y, w, h, ang, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0);
  const burn = clamp(o.burn || 0, 0, 1), H = h * (1 - burn * 0.85), lift = o.lift || 0;
  const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 + lift * 0.4, -h / 2 + H], [-w / 2 - lift, -h / 2 + H - lift * 2]];
  ctx.lineJoin = 'round';
  xrcFill(ctx, pts, o.color || XRC_PAPER, XRC_INK, 1.5);
  if (o.edge) { ctx.strokeStyle = o.edge; ctx.lineWidth = 1.3; poly(ctx, [[-w / 2 + 2, -h / 2 + 2], [w / 2 - 2, -h / 2 + 2]]); ctx.stroke(); }
  if (H > h * 0.4) xrcGlyph(ctx, 0, -h / 2 + Math.min(H, h) * 0.42, Math.min(w, h) * 0.34, 0, XRC_VERMILION, Math.max(1, w * 0.09));
  if (burn > 0.02) {
    ctx.strokeStyle = `rgba(${XRCFX_EMBER_ARR.join(',')},0.95)`; ctx.lineWidth = 2.4;
    poly(ctx, [[-w / 2, -h / 2 + H], [-w / 4, -h / 2 + H - 2], [w / 4, -h / 2 + H + 1], [w / 2, -h / 2 + H - 1]]); ctx.stroke();
  }
  ctx.restore();
}
// a veste vazia (a alma): ombros, mangas pendendo, a barra que tremula; borda no accent do dono
function xrcFxSoul(ctx, x, y, s, o = {}) {
  const t = o.t || 0, sway = Math.sin(t * 0.09) * 3 * s, a = o.alpha === undefined ? 1 : o.alpha;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 56 * s);
  g.addColorStop(0, `rgba(${XRCFX_SOUL_RGB},0.35)`); g.addColorStop(1, `rgba(${XRCFX_SOUL_RGB},0)`);
  ctx.fillStyle = g; circle(ctx, 0, 0, 56 * s); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  const robe = catmullPts([[-6 * s, -40 * s], [-24 * s, -32 * s], [-34 * s, -6 * s + sway * 0.4], [-24 * s, -2 * s], [-20 * s + sway, 34 * s], [-6 * s + sway, 40 * s], [8 * s + sway, 36 * s], [20 * s + sway, 30 * s],
    [24 * s, -2 * s], [34 * s, -6 * s - sway * 0.4], [24 * s, -32 * s], [6 * s, -40 * s], [0, -34 * s]], 2);
  xrcFill(ctx, robe, 'rgba(232,240,255,0.86)', XRC_INK, 1.8);
  ctx.strokeStyle = o.accent || '#e3b341'; ctx.lineWidth = 2 * s; poly(ctx, robe); ctx.closePath(); ctx.stroke();
  // a gola cruzada vazia (o pescoço oco) e as dobras
  ctx.strokeStyle = 'rgba(120,140,190,0.8)'; ctx.lineWidth = 1.3 * s;
  poly(ctx, [[-6 * s, -38 * s], [6 * s, -10 * s], [6 * s, -38 * s]]); ctx.stroke();
  poly(ctx, [[-10 * s + sway, 6 * s], [-12 * s + sway, 30 * s]]); ctx.stroke(); poly(ctx, [[8 * s + sway, 6 * s], [10 * s + sway, 28 * s]]); ctx.stroke();
  ctx.fillStyle = '#1a1424'; ctx.beginPath(); ctx.ellipse(0, -36 * s, 6 * s, 2.6 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- peças ----------
// recortes de papel queimando: giram, a borda em brasa, e a cinza que sobe
FXD.xrcScraps = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 6, k = age / e.life, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 160) * DEG;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 300) * (0.4 + rr() * 0.6), L = (e.size || 9) * (0.6 + rr() * 0.7);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 260 * age * age), spin = rr() * TAU + age * (5 + rr() * 6);
      ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.globalAlpha = 1 - k * k;
      xrcFill(ctx, [[-L / 2, -L * 0.7], [L / 2, -L * 0.6], [L * 0.4, L * 0.7], [-L * 0.5, L * 0.6]], i % 3 ? XRC_PAPER : '#e2d4ac', XRC_INK, 1);
      if (e.burn) { ctx.strokeStyle = 'rgba(255,150,60,0.9)'; ctx.lineWidth = 1.6; poly(ctx, [[-L * 0.5, L * 0.6], [L * 0.4, L * 0.7]]); ctx.stroke(); }
      ctx.restore();
    }
    if (e.burn) {
      ctx.globalAlpha = (1 - k) * 0.7;
      for (let i = 0; i < n + 3; i++) { const x = e.x + (rr() - 0.5) * 40, y = e.y - age * (60 + rr() * 80) - rr() * 20; ctx.fillStyle = i % 2 ? 'rgba(70,64,70,0.8)' : 'rgba(255,150,60,0.9)'; circle(ctx, x, y, 1.6 + rr() * 1.4); ctx.fill(); }
    }
  },
};
// rótulo no mundo (SELADO, ALMA NO PAPEL, ATADA, REAVEU...): sobe um palmo e some
FXD.xrcTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 10);
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const yy = y - Ease.o(Math.min(1, k * 2)) * 24;
    ctx.lineWidth = 5; ctx.strokeStyle = XRC_INK; ctx.strokeText(e.text, x, yy);
    ctx.fillStyle = e.color || XRC_GOLD_HI; ctx.fillText(e.text, x, yy);
  },
};
// o laço do mala: as contas voam em arco até o alcance e voltam
FXD.xrcLasso = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, a = e.fa(env), reach = e.reach * Ease.o(Math.min(1, k * 3)) * (1 - Ease.i2(clamp((k - 0.6) / 0.4, 0, 1)));
    const b = [a[0] + e.dir * reach, a[1] + 10], mid = [lerp(a[0], b[0], 0.5), Math.min(a[1], b[1]) - 30 * (1 - k)];
    const pts = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mid[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * mid[1] + u * u * b[1]]); }
    ctx.fillStyle = '#6e2a1e'; ctx.strokeStyle = XRC_INK; ctx.lineWidth = 0.9;
    for (const p of pts) { circle(ctx, p[0], p[1], 3.2); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,225,150,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(b[0], b[1], 22, 30, 0, 0, TAU); ctx.stroke();
    xrcFill(ctx, [[b[0] - 2, b[1]], [b[0] + 2, b[1]], [b[0] + 4, b[1] + 12], [b[0] - 4, b[1] + 12]], '#b5262a', XRC_INK, 1);
  },
};
// o 封 grande que se escreve no ar (selo, atar) e some
FXD.xrcGlyphFx = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = (1 - k) * 0.9;
    xrcGlyph(ctx, x, y, (e.r || 40) * (1 + k * 0.3), 0, e.color || XRC_VERMILION, (e.w || 6));
  },
};
// a luz que sobe (Corpo de Luz, atar): uma coluna morna, sem branco frio
FXD.xrcBeam = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x] = fxPos(e, env), w = (e.w || 70) * (1 - k * 0.5);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, `rgba(${XRC_LIGHT_RGB},0)`); g.addColorStop(0.5, `rgba(${XRC_LIGHT_RGB},${0.5 * (1 - k)})`); g.addColorStop(1, `rgba(${XRC_LIGHT_RGB},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - w, -900, w * 2, 900);
  },
};
// a alma que voa do peito ao papel (a cauda do voo): fiapos brancos-azulados
FXD.xrcWisp = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed);
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 6; i++) {
      const u = rr(), x = lerp(e.a[0], e.b[0], u) + (rr() - 0.5) * 30, y = lerp(e.a[1], e.b[1], u) - Math.sin(Math.PI * u) * 60 + (rr() - 0.5) * 20;
      ctx.strokeStyle = `rgba(${XRCFX_SOUL_RGB},0.8)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 8, y - 10, x - 2, y - 22 * (1 - k)); ctx.stroke();
    }
  },
};

// ---------- ajudas ----------
const xrcScraps = (x, y, n, o = {}) => Effects.spawn('xrcScraps', Object.assign({ x, y, n, life: 0.9 }, o));
// um rótulo por vez perto do rival: o novo apaga na hora o vizinho ainda vivo; SELADO e DESCOLOU (prio 1) não cobrem
// ATADA, ALMA..., REAVEU, CORPO DE LUZ (prio 2) e só nascem se não houver um destes por perto
function xrcTag(x, y, text, color, size = 24, prio = 2) {
  const t = Effects.time;
  const near = Effects.list.filter(e => e.type === 'xrcTag' && t - e.t0 < e.life && Math.abs(e.p[0] - x) < 220 && Math.abs(e.p[1] - y) < 200);
  if (near.some(e => (e.prio || 2) > prio)) return null;
  if (near.length) Effects.list = Effects.list.filter(e => !near.includes(e));
  return Effects.spawn('xrcTag', { p: [x, y], text, color, size, prio, life: 1 });
}
const xrcAccentOf = (G, slot) => { const F = G.M.fighters[slot]; return CHARS[F.char].look.accent || '#e3b341'; };
function xrcGoldSparks(x, y, n = 6, speed = 340) {
  Particles.burst(PT.SPARK, x, y, n, { spread: 360, speed, size: 2.6, life: 0.4, drag: 2, alpha: 0.95, rgb: XRCFX_GOLD_ARR });
}
function xrcAsh(x, y, n = 5) {
  Particles.burst(PT.SMOKE, x, y, n, { dir: -90, spread: 40, speed: 90, size: 7, life: 0.9, alpha: 0.35, grow: 1.6, drag: 1.5, rgb: XRCFX_ASH_ARR });
  Particles.burst(PT.EMBER, x, y, n, { dir: -90, spread: 60, speed: 160, size: 2.4, life: 0.6, drag: 1.5, grav: -120, alpha: 1, rgb: XRCFX_EMBER_ARR });
}
const xrcTipOf = view => (view && view.S && view.S.tip ? view.S.tip.slice() : view && view.S ? view.S.hF.slice() : [0, -150]);
const xrcButtOf = view => (view && view.S && view.S.butt ? view.S.butt.slice() : view && view.S ? view.S.hF.slice() : [0, -40]);
const xrcHandB = view => (view && view.S ? view.S.hB.slice() : [0, -120]);

// ---------- impactos ----------
function xrcHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 30 * s, color: '239,228,196', spikeColor: '255,240,184', spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  if (big >= 2) {
    if (xrcK4()) { Kairos.impactFrame(2, { ink: [14, 10, 20], paper: [239, 228, 196] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 14, r: 260, life: 0.28 }); }
    xrcScraps(x, y, 10, { dir: dir > 0 ? -40 : -140, spread: 150, speed: 520, size: 11, burn: 1 });
    Camera.shake(10, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // dois dedos: seco, um estalo de papel
  xrcDedos: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 0.75, big); Effects.spawn('ring', { p: [x, y], r0: 4, r1: 34, w: 3, color: '239,228,196', life: 0.14 }); },
  // as argolas: ouro que tilinta, faíscas curtas
  xrcTinir: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 0.9 + big * 0.25, big);
    xrcGoldSparks(x, y, 6 + big * 4, 360 + big * 120);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60 + big * 30, w: 3, color: XRC_GOLD_RGB, life: 0.2 });
    if (big) Camera.shake(4 + big * 3, 0.2);
  },
  // a ponteira de ferro: pancada seca e funda
  xrcPonteira: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 1 + big * 0.3, big);
    Effects.spawn('impact', { p: [x, y], size: 44 + big * 16, spikes: 9, dir: dir > 0 ? 0 : 180, spread: 60, life: 0.16, color: '200,200,210' });
    Particles.burst(PT.STREAK, x, y, 5 + big * 2, { dir: dir > 0 ? 0 : 180, spread: 40, speed: 620, size: 2, life: 0.18, drag: 2, alpha: 0.9, rgb: [235, 235, 240] });
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // sola de palha: poeira de palha
  xrcSola: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 0.9 + big * 0.25, big);
    Particles.burst(PT.DEBRIS, x, y, 4 + big * 2, { dir: dir > 0 ? -30 : -150, spread: 70, speed: 380, size: 3, life: 0.5, drag: 1, grav: 1300, rgb: [220, 189, 124] });
  },
  // o papel colado: estalo e o 封 piscando
  xrcPapelada: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big);
    Effects.spawn('xrcGlyphFx', { p: [x, y - 6], r: 26, w: 4, life: 0.4 });
    xrcScraps(x, y, 3, { speed: 200 });
  },
  xrcLaco: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 0.8, big); Effects.spawn('ring', { p: [x, y], r0: 40, r1: 14, w: 4, color: '110,42,30', life: 0.25 }); },
  // o estouro: os papéis em volta explodem em recortes
  xrcEstouro: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 1.2, big);
    xrcScraps(x, y, 12, { spread: 360, speed: 480, burn: 1 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 5, color: '255,150,60', life: 0.25 });
    if (xrcK4()) Kairos.light(x, y, [255, 180, 90], 260, 0.25, 0.5);
  },
  // o clarão do Corpo de Luz: só empurra
  xrcClarao: (x, y, dir, big, dmg) => { xrcHitCore(x, y, dir, dmg, 0.8, 0); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90, w: 6, color: XRC_LIGHT_RGB, life: 0.3 }); },
  // arrancar: a palma no peito, um tranco para dentro
  xrcArranco: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 1.1, big);
    Effects.spawn('ring', { p: [x, y], r0: 70, r1: 10, w: 5, color: XRCFX_SOUL_RGB, life: 0.22 });
    if (xrcK4()) Kairos.light(x, y, [232, 240, 255], 220, 0.25, 0.5);
  },
  // o toque na alma: o rival só estremece; um anel frio no peito dele
  xrcToqueHit: (x, y) => { Effects.spawn('ring', { p: [x, y], r0: 6, r1: 44, w: 3, color: XRCFX_SOUL_RGB, life: 0.2 }); },
  // atar: o embrulho fecha e a dor chega no dono, onde ele estiver
  xrcAtarHit: (x, y, dir, big, dmg) => {
    xrcHitCore(x, y, dir, dmg, 1.3, 2);
    Effects.spawn('xrcGlyphFx', { p: [x, y], r: 54, w: 7, life: 0.7 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 140, w: 6, color: XRC_GOLD_RGB, life: 0.3 });
  },
});

// ---------- o que fica no palco ----------
// o talismã em voo: o papel reto, girando um nada, com o rastro de tinta
PROJ.xrcOfuda.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx) || P.face || 1, t = P.t || 0;
  ctx.strokeStyle = 'rgba(14,10,20,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - f * 60, y + 2); ctx.lineTo(x - f * 16, y); ctx.stroke();
  xrcFxPaper(ctx, x, y, 16, 34, f * (Math.PI / 2) + Math.sin(t * 0.8) * 0.2, { edge: XRC_GOLD });
};
PROJ.xrcOfudaAr.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx) || P.face || 1, t = P.t || 0;
  xrcFxPaper(ctx, x, y, 16, 34, f * (Math.PI * 0.75) + Math.sin(t * 0.8) * 0.2, { edge: XRC_GOLD });
};
PROJ.xrcOnda.draw = (ctx, P, x) => {
  const k = (P.t || 0) / 8;
  ctx.strokeStyle = `rgba(255,225,150,${1 - k})`; ctx.lineWidth = 4;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sd * 60 * k, -4, 40 + 80 * k, 10, 0, 0, TAU); ctx.stroke(); }
};
// o papel colado: 14 × 34 no chão (de pé, rente) ou na parede; a borda levanta com a pisada; o accent de quem pôs
PROJ.xrcPapel.draw = (ctx, P, x, y, G) => {
  const acc = G ? xrcAccentOf(G, P.xrc) : XRC_GOLD, lift = clamp((P.tear || 0) / XRC_TEAR_N, 0, 1) * 8, age = P.age || 0;
  const fade = clamp((XRC_PAPER_LIFE - age) / 60, 0, 1);
  ctx.save(); ctx.globalAlpha = 0.4 + 0.6 * fade;
  if (P.wall) {
    xrcFxPaper(ctx, P.px - P.wall * 4, P.py, 14, 34, 0, { edge: acc, lift });
    ctx.strokeStyle = acc; ctx.lineWidth = 2; poly(ctx, [[P.px - P.wall * 12, P.py - 18], [P.px - P.wall * 12, P.py + 18]]); ctx.stroke();
  } else {
    // no chão: o papel deitado de quina para a câmera, e a linha do accent abaixo da linha do chão
    xrcFxPaper(ctx, P.px, -8, 34, 14, 0, { edge: acc, lift });
    ctx.strokeStyle = acc; ctx.lineWidth = 2.4; poly(ctx, [[P.px - 20, 4], [P.px + 20, 4]]); ctx.stroke();
  }
  if (P.soul) { ctx.strokeStyle = 'rgba(232,240,255,0.7)'; ctx.lineWidth = 1.4; poly(ctx, [[P.px, P.wall ? P.py - 16 : -14], [P.px, -92]]); ctx.stroke(); }
  ctx.restore();
};
// a alma: a veste vazia, pendurada; no voo, a cauda; no halo, menor e dourada na borda
PROJ.xrcAlma.draw = (ctx, P, x, y, G) => {
  const owner = G ? G.M.fighters[1 - P.xrc] : null, acc = owner ? CHARS[owner.char].look.accent : '#8fe8f2';
  const s = P.where === 'halo' ? 0.6 : 0.85;
  xrcFxSoul(ctx, P.px, P.py, s, { t: (P.t || 0) + (G ? G.frame : 0) * 0, accent: acc, alpha: P.mode === 'voo' ? 0.8 : 1 });
  if (P.where === 'papel' && P.mode !== 'voo') { ctx.fillStyle = XRC_IRON; ctx.strokeStyle = XRC_INK; ctx.lineWidth = 1; circle(ctx, P.px, P.py - 36, 2.4); ctx.fill(); ctx.stroke(); }
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o tilintar das argolas que balançam, a entrada (o talismã que vem no vento) e a vitória
  'frame.exorcist'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra;
    if (!ex) return;
    if (ex.ring > 0.35 && ex.t % 5 === 0 && ex.haloK < 0.5) { Sound.sfx('xrcRing' + (1 + (ex.t >> 2) % 6), clamp(ex.ring * 0.35, 0.08, 0.35)); ex.ring *= 0.6; }
    if (ex.luz && ex.t % 40 === 0) Sound.sfx('xrcLuzHum', 0.18);
    if (F.anim === 'intro') {
      if (F.af === 2) Effects.spawn('xrcIntroPaper', { x: F.x + F.face * 30, life: 2.4 });
      if (F.af === 64) Sound.sfx('xrcMokugyo', 0.6);
      if (F.af === 92) { Sound.sfx('xrcRing1', 0.4); if (ex) ex.hat.kick(0, F.face * 3); }
    }
    if (F.anim === 'victory') {
      if (F.af === 40) { Sound.sfx('xrcSlap', 0.7); xrcScraps(F.x + F.face * 50, -6, 3, { speed: 120 }); }
      if (F.af === 58) { Sound.sfx('xrcTap', 0.8); Sound.sfx('xrcRingBig', 0.5); Effects.spawn('xrcBeam', { p: [F.x + F.face * 40, 0], w: 40, life: 1.2 }); }
    }
  },
  'land.exorcist'(F, view, e) { if (view && view.extra && view.extra.land) view.extra.land(e && e.v ? e.v : 600); },
  // segundo pulo: pisa num papel que cola no ar e queima
  'jump.exorcist'(F, view, e) {
    if (!e || e.n < 2) return;
    Effects.spawn('xrcStepPaper', { x: F.x, y: F.y, life: 0.5 });
    Sound.sfx('xrcFolha', 0.5);
  },
  'dash.exorcist'(F) { xrcScraps(F.x - F.face * 20, -6, 2, { speed: 120, dir: F.face > 0 ? -150 : -30 }); },
  xrcDedosFx(F, view) { const p = xrcHandB(view); Particles.burst(PT.STREAK, p[0], p[1], 3, { dir: F.face > 0 ? 0 : 180, spread: 20, speed: 400, size: 2, life: 0.14, drag: 2, alpha: 0.9, rgb: [255, 255, 255] }); },
  xrcTinidoFx(F, view) { const p = xrcTipOf(view); xrcGoldSparks(p[0], p[1], 4, 220); },
  xrcErgueFx(F, view) { if (view.extra) for (const r of view.extra.rings) r.off.kick(1, -200); },
  xrcSeisFx(F, view) { const p = xrcTipOf(view); xrcGoldSparks(p[0], p[1], 10, 380); Effects.spawn('ring', { p, r0: 8, r1: 70, w: 3, color: XRC_GOLD_RGB, life: 0.2 }); },
  xrcPonteiraFx(F, view) { const p = xrcButtOf(view); Particles.burst(PT.STREAK, p[0], p[1], 4, { dir: F.face > 0 ? 0 : 180, spread: 24, speed: 520, size: 2, life: 0.16, drag: 2, alpha: 0.85, rgb: [230, 230, 236] }); },
  xrcSobeFx(F, view) { const p = xrcTipOf(view); xrcGoldSparks(p[0], p[1], 6, 260); },
  xrcChuteFx(F, view) { const p = view.S.fF; Particles.burst(PT.DEBRIS, p[0], p[1], 3, { spread: 120, speed: 240, size: 2.4, life: 0.4, drag: 1, grav: 1200, rgb: [220, 189, 124] }); },
  xrcRapaFx(F) { Particles.burst(PT.DUST, F.x + F.face * 70, -4, 6, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 260, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [200, 186, 160] }); },
  xrcTiraPapel(F, view) { if (view.extra) view.extra.dropPaper(1); },
  xrcLancaFx(F, view) { const p = xrcHandB(view); Effects.spawn('speedlines', { dir: F.face, life: 0.12, n: 4, alpha: 0.18 }); xrcScraps(p[0], p[1], 2, { speed: 120 }); },
  xrcMalaGira(F, view) { Effects.spawn('ring', { follow: () => view.S.hB, r0: 6, r1: 26, w: 2, color: '110,42,30', life: 0.3 }); },
  xrcLacoFx(F, view) { Effects.spawn('xrcLasso', { fa: () => view.S.hB, dir: F.face, reach: F.xrcLuz ? XRC_SF_REACH_LUZ - 40 : XRC_SF_REACH - 40, life: 0.42 }); },
  xrcPalmaChao(F, view) { const p = view.S.hB; Particles.burst(PT.DUST, p[0], -4, 6, { dir: -90, spread: 160, speed: 180, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [210, 196, 170] }); Decals.crack(p[0], 24, 3, 0); },
  xrcCeuFx(F, view) { Effects.spawn('ring', { follow: () => view.S.hF, r0: 30, r1: 140, w: 4, color: XRC_GOLD_RGB, life: 0.3, squash: 0.4 }); },
  xrcVajraFx(F, view) { const p = xrcHandB(view); xrcGoldSparks(p[0], p[1], 5, 200); },
  xrcEstouroFx(F) { xrcScraps(F.x, -40, 14, { spread: 360, speed: 520, burn: 1 }); Decals.crack(F.x, 60, 6, 2); Camera.shake(8, 0.25); if (xrcK4()) Kairos.debris('xrcRecorte', F.x, -50, 8, { speed: 520, size: 8, spread: 300, color: 0xefe4c4, life: 1.2 }); },
  xrcAbrirFx(F, view) { Effects.spawn('charge', { follow: () => view.S.head, life: 0.3, r: 110, n: 20, color: XRC_LIGHT_RGB }); },
  xrcAcendeFx(F) { Effects.spawn('xrcBeam', { p: [F.x, 0], w: 90, life: 0.7 }); ScreenFX.doFlash(0.18, '255,225,150'); Camera.shake(6, 0.2); if (xrcK4()) Kairos.light(F.x, F.y - 160, [255, 225, 150], 420, 0.6, 0.8); },
  xrcPilaoFx(F) { Decals.crack(F.x + F.face * 110, 50, 6, 3); Particles.burst(PT.DEBRIS, F.x + F.face * 110, -6, 8, { dir: -90, spread: 120, speed: 420, size: 4, life: 0.8, drag: 0.6, grav: 1500, rgb: [96, 90, 96] }); Camera.shake(8, 0.25); },
  xrcRecolheFx(F) { Effects.spawn('xrcBeam', { p: [F.x, 0], w: 50, life: 0.4 }); },
  xrcArrancarW(F, view) { Effects.spawn('charge', { follow: () => view.S.hB, life: 0.2, r: 60, n: 10, color: XRCFX_SOUL_RGB }); },
  xrcArrancarFx(F, view) { const p = xrcHandB(view); Effects.spawn('ring', { p, r0: 6, r1: 50, w: 3, color: XRCFX_SOUL_RGB, life: 0.2 }); },
  xrcCravaFx(F) { Decals.crack(F.x, 60, 7, 3); xrcScraps(F.x, -8, 6, { speed: 300, burn: 1 }); Camera.shake(7, 0.22); },
  xrcPoeiraFx(F) { Particles.burst(PT.DUST, F.x, -4, 10, { dir: -90, spread: 170, speed: 260, size: 12, flat: 0.3, life: 0.5, alpha: 0.32, grow: 1.6, drag: 3.6, rgb: [210, 196, 170] }); },
  xrcPassoFx(F) { Particles.burst(PT.DUST, F.x - F.face * 10, -3, 3, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 140, size: 8, flat: 0.3, life: 0.35, alpha: 0.25, grow: 1.3, drag: 4, rgb: [210, 196, 170] }); },
  xrcPonteiraChao(F, view) { const p = xrcButtOf(view); Decals.crack(p[0], 16, 2, 0); },
  xrcTapaFx(F, view) { const p = xrcHandB(view); Effects.spawn('xrcGlyphFx', { p: [p[0] + F.face * 10, p[1]], r: 18, w: 3, life: 0.3 }); },
  xrcGiroFx(F, view) { if (view.extra) for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, -F.face * 600, -200); },
  xrcXCall(F, view) { Effects.spawn('charge', { follow: () => view.S.head, life: 0.5, r: 150, n: 26, color: XRC_LIGHT_RGB }); },
});
// a entrada: o talismã vem girando no vento e cola no chão, à frente dele
FXD.xrcIntroPaper = {
  layer: 'front', life: 2.4,
  draw(ctx, e, age) {
    const k = clamp(age / 0.9, 0, 1), x = e.x + (1 - Ease.o(k)) * 420, y = lerp(-260, -8, Ease.o(k)) + Math.sin(age * 9) * 18 * (1 - k);
    xrcFxPaper(ctx, x, y, k >= 1 ? 34 : 16, k >= 1 ? 14 : 34, k >= 1 ? 0 : age * 6, { edge: XRC_GOLD });
  },
};
// o papel do segundo pulo: cola no ar sob o pé e queima
FXD.xrcStepPaper = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) { xrcFxPaper(ctx, e.x, e.y - 4, 34, 12, 0, { burn: age / e.life, edge: XRC_GOLD }); if (age > 0.1) xrcAsh(e.x, e.y - 4, 1); },
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // o selo do motor (D.sealT): o papel na testa do rival e o rótulo; o rival selado mostra o papel enquanto durar
  seal(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    Sound.sfx('xrcSlap', 0.8);
    xrcTag(F.x, F.y - 240, 'SELADO', '#ff8a7a', 30, 1);
    Effects.spawn('xrcSealMark', { view: v, fighter: F, slot: e.slot, life: 30, layer: 'front' });
  },
  xrcCola(e) { Sound.sfx('xrcSlap', 0.5); xrcScraps(e.px, e.py - 6, 2, { speed: 90 }); },
  xrcQueima(e) { Sound.sfx('xrcBurn', 0.5); xrcScraps(e.px, e.py - 8, 5, { speed: 160, burn: 1 }); xrcAsh(e.px, e.py - 10, 4); },
  xrcLevanta(e) { Sound.sfx('xrcFolha', 0.3); },
  xrcTear(e) { xrcTag(e.px, -60, 'DESCOLOU', '#d8d0ec', 20, 1); },
  xrcExpel(e, G) {
    Sound.sfx('xrcArranco', 1);
    Effects.spawn('xrcWisp', { a: [e.px, e.py], b: [e.tx, e.ty], life: 0.5 });
    xrcTag(e.px, e.py - 120, e.hold === 'papel' ? 'ALMA NO PAPEL' : e.hold === 'halo' ? 'ALMA NO HALO' : 'ALMA SOLTA', '#e8f0ff', 26);
    if (xrcK4()) Kairos.light(e.px, e.py, [232, 240, 255], 300, 0.4, 0.6);
    if (G.views[e.target]) G.views[e.target].flash = 1;
  },
  xrcPrega(e) { Sound.sfx('xrcPrego', 0.8); },
  xrcToque(e, G) {
    Sound.sfx('xrcToque', 0.8, { pitch: 1 + (e.n || 1) * 0.12 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 56, w: 3, color: XRC_GOLD_RGB, life: 0.22 });
    xrcGoldSparks(e.px, e.py, 5, 260);
    const D = G.M.fighters[e.target];
    if (D) Effects.spawn('ring', { p: [D.x, D.y - 110], r0: 30, r1: 4, w: 2, color: XRCFX_SOUL_RGB, life: 0.2 });
  },
  xrcAtar(e, G) {
    Sound.sfx('xrcAtar', 1);
    xrcTag(e.px, e.py - 70, 'ATADA', XRC_GOLD_HI, 30);
    Effects.spawn('xrcBind', { x: e.px, y: e.py, life: 0.7 });
    if (xrcK4()) { Kairos.light(e.px, e.py, [255, 225, 150], 360, 0.5, 0.8); Kairos.shot('slam', { dir: 1 }); }
    Camera.shake(9, 0.3);
    void G;
  },
  xrcReaver(e, G) {
    Sound.sfx('xrcReaver', 0.9);
    const D = G.M.fighters[e.target];
    xrcTag(D ? D.x : e.px, (D ? D.y : 0) - 230, 'REAVEU', '#8fe8f2', 26);
    Effects.spawn('xrcWisp', { a: [e.px, e.py], b: [D ? D.x : e.px, (D ? D.y : 0) - 110], life: 0.4 });
  },
  xrcVolta(e, G) { const D = G.M.fighters[e.target]; Sound.sfx('xrcFolha', 0.4); Effects.spawn('xrcWisp', { a: [e.px, e.py], b: [D.x, D.y - 110], life: 0.5 }); },
  xrcArgolas(e, G) {
    const v = G.views[e.slot];
    if (e.rings > e.from) { const p = xrcTipOf(v); xrcGoldSparks(p[0], p[1], 4 + (e.rings - e.from) * 3, 240); Sound.sfx('xrcRing' + clamp(e.rings, 1, 6), 0.6); }
  },
  xrcLuzOn(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('xrcLuz', 1);
    xrcTag(F.x, F.y - 250, 'CORPO DE LUZ', '#ffe08a', 30);
    Effects.spawn('xrcBeam', { p: [F.x, 0], w: 110, life: 0.9 });
  },
  xrcLuzOff(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.why === 'tempo' || e.why === 'recolhe') { Sound.sfx('xrcRing', 0.5); Effects.spawn('xrcBeam', { p: [F.x, 0], w: 40, life: 0.4 }); }
  },
  xrcApagado(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('xrcApagado', 1);
    xrcTag(F.x, F.y - 250, 'BASTÃO NU', '#b9b2c8', 28);
  },
  xrcVoltam(e, G) { const v = G.views[e.slot], p = xrcTipOf(v); Sound.sfx('xrcRing6', 0.5); xrcGoldSparks(p[0], p[1], 3, 140); },
  xrcCruza(e) { Particles.burst(PT.DUST, e.x1, -4, 6, { dir: -90, spread: 160, speed: 200, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [210, 196, 170] }); },
});
// o papel do selo na testa do rival enquanto durar o selo (some quando o selo acaba)
FXD.xrcSealMark = {
  layer: 'front', life: 30,
  draw(ctx, e, age, env) {
    const F = e.fighter, v = e.view;
    if (!env.M || !F || F.sealT <= 0 || !v || !v.S) { e.life = age; return; }
    const S = v.S, f = Math.sign(S.face) || 1, hd = S.head, n = [hd[0] + f * S.R.hr * 0.7, hd[1] - S.R.hr * 0.1];
    const k = clamp(F.sealT / 60, 0, 1);
    xrcFxPaper(ctx, n[0], n[1] + 10, 12, 26, f * 0.15 + Math.sin(age * 8) * 0.06, { burn: 1 - k, edge: XRC_GOLD });
  },
};
// o embrulho do atar: os papéis fecham em volta da alma e ela é puxada (some num risco de ouro)
FXD.xrcBind = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, c = Ease.o(Math.min(1, k * 2.4));
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU + k * 3, r = lerp(70, 14, c);
      xrcFxPaper(ctx, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 1.3, 14, 30, a + Math.PI / 2, { burn: clamp((k - 0.6) / 0.4, 0, 1), edge: XRC_GOLD });
    }
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = XRC_GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(e.x, e.y, 30 * (1 - c * 0.5), 44 * (1 - c * 0.5), 0, 0, TAU); ctx.stroke();
  },
};
