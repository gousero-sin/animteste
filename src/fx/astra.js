// Visual da Astra, a Cartógrafa do Céu: o impacto é uma estrela de quatro pontas em branco-estrela com contorno azul-noite e
// um aro de latão (nunca é só brilho: tem tinta). O NÍTIDO é um cristal que se abre em cruz com o tique da medida e a palavra;
// o BORRADO é um impacto dobrado, fora de foco, que escorrega. Projéteis: a Estrela Guia, a Estrela Solta, a Estrela Cadente,
// o Cruzeiro do Sul que acende sobre o oponente, a cauda do Escorpião que sai do chão atrás dele, as três estrelas e a flecha
// de Órion. Eventos da mecânica (foco, Exposição, constelação). Golpes e combos em fx/astra-combo.js; supremo em
// fx/astra-cine.js.
'use strict';

const AST_STAR_RGB = '255,246,216', AST_BRASS_RGB = '199,154,59', AST_NIGHT_RGB = '27,36,80', AST_BLUE_RGB = '90,120,255';
const AST_FOCUS_NAME = ['FOCO PERTO', 'FOCO MÉDIO', 'FOCO LONGE'];
const astK = () => typeof Kairos !== 'undefined';
const astView = (G, slot) => (G && G.views ? G.views[slot] : null);

Object.assign(PROJ_SFX, { astGuide: 'astStar', astFalling: 'astStar', astLoose: 'astLoose' });
Object.assign(MVFX_SFX, {
  astAim: ['astLens', 0.35], astTipFx: ['astTap', 0.3], astBrassArc: ['astCape', 0.3], astArcFx: ['astZenith', 0.4], astLungeFx: ['astExtend', 0.6],
  astRiseFx: ['astZenith', 0.6], astCompassFx: ['astCape', 0.4], astCapeSweep: ['astCape', 0.6], astLensFlash: ['astLens', 0.5], astExtendFx: ['astExtend', 0.9],
  astLensTurn: ['astLens', 0.8], astZenithLine: ['astZenith', 0.9], astTraceFx: ['astStar', 0.4], astHopDust: ['astCape', 0.3], astSextantOut: ['astBrass', 0.5],
  astSextantHook: ['astBrass', 0.8], astEclipseFx: ['astCape', 0.9], astXPlantFx: ['astXPlant', 0.6], astBrimFlip: ['astCape', 0.4], astHorizonLine: ['astStar', 0.5],
  astCapeSwirl: ['astCape', 0.6], astSquareFx: ['astBrass', 0.4], astMariaStar: ['astLoose', 0.6], astPlumbLand: ['astBrass', 0.8], astHidden: ['astCape', 0.8],
  astHorizonRise: ['astZenith', 0.8], astPolarStar: ['astStar', 0.7], astPolarDrop: ['astOrion', 0.6], astRosePoint: ['astLoose', 0.5], astRoseBlast: ['astCross', 0.6],
  astTransitFx: ['astCape', 0.6], astNadirStar: ['astLoose', 0.6], astNadirRise: ['astZenith', 0.8], astPerseidFx: ['astStar', 0.5], astPerseidDropFx: ['astStar', 0.8],
  astRetroLoop: ['astCape', 0.6],
});
Object.assign(ELEMENT_SFX, { astBig: 'astBrass', astXHit: 'astXPlant' });

// ---------- peças ----------
function astStarPath(ctx, x, y, r, inner, a) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = a + i * Math.PI / 4, d = i % 2 ? r * inner : r;
    if (i) ctx.lineTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d); else ctx.moveTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d);
  }
  ctx.closePath();
}
// uma estrela com tinta: contorno azul-noite, miolo branco-estrela e o brilho somado
function astInkStar(ctx, x, y, r, a = 0, glow = 1, col = AST_STAR_RGB) {
  if (glow > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
    g.addColorStop(0, `rgba(${col},${0.55 * glow})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, r * 2.4); ctx.fill(); ctx.restore();
  }
  astStarPath(ctx, x, y, r * 1.18, 0.36, a); ctx.fillStyle = `rgb(${AST_NIGHT_RGB})`; ctx.fill();
  astStarPath(ctx, x, y, r, 0.3, a); ctx.fillStyle = `rgb(${col})`; ctx.fill();
}
// estrela de impacto: abre rápido, fecha devagar, gira um pouco
FXD.astSpark = {
  life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.size * (0.5 + 0.6 * Ease.o(Math.min(1, k * 3))) * (k > 0.5 ? 1 - (k - 0.5) * 1.6 : 1);
    ctx.globalAlpha = 1 - k * 0.4;
    astInkStar(ctx, x, y, Math.max(1, R), (e.a || 0) + k * 0.6, 1 - k);
    ctx.strokeStyle = `rgba(${AST_BRASS_RGB},${1 - k})`; ctx.lineWidth = 2.4; circle(ctx, x, y, R * 0.55 + k * e.size * 0.5); ctx.stroke();
  },
};
// estrela que fica acesa um tempo (as Três Marias, os pontos da rosa, a estrela polar), com o brilho pulsando
FXD.astFixed = {
  life: 1.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), on = Math.min(1, age / 0.08), off = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.globalAlpha = on * off;
    astInkStar(ctx, x, y, (e.size || 10) * (1 + 0.12 * Math.sin(age * 18)), age * 0.8, 0.8);
  },
};
// linha de luz que se desenha de a até b e apaga (constelações, horizonte, trânsito)
FXD.astLine = {
  life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / (e.draw || 0.12))), a = e.a, b = e.b;
    const bx = lerp(a[0], b[0], grow), by = lerp(a[1], b[1], grow);
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${AST_NIGHT_RGB},0.7)`; ctx.lineWidth = (e.w || 3) + 3; poly(ctx, [a, [bx, by]]); ctx.stroke();
    ctx.strokeStyle = `rgb(${e.color || AST_STAR_RGB})`; ctx.lineWidth = e.w || 3; poly(ctx, [a, [bx, by]]); ctx.stroke();
  },
};
// laço em curva (o retrógrado, o trânsito): pontos de uma curva que se desenha
FXD.astCurve = {
  life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, pts = e.pts, n = Math.max(2, Math.round(pts.length * Ease.o(Math.min(1, age / (e.draw || 0.2)))));
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${AST_NIGHT_RGB},0.6)`; ctx.lineWidth = (e.w || 3) + 3; poly(ctx, pts.slice(0, n)); ctx.stroke();
    ctx.strokeStyle = `rgb(${e.color || AST_STAR_RGB})`; ctx.lineWidth = e.w || 3; ctx.setLineDash(e.dash ? [6, 7] : []); poly(ctx, pts.slice(0, n)); ctx.stroke(); ctx.setLineDash([]);
    const q = pts[n - 1]; astInkStar(ctx, q[0], q[1], 5, age * 3, 0.6);
  },
};
// texto no mundo (NÍTIDO, FORA DE FOCO, FOCO LONGE)
FXD.astTag = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#0d1230'; ctx.lineJoin = 'round';
    const yy = y - Ease.o(Math.min(1, k * 2)) * 18;
    ctx.strokeText(e.text, x, yy);
    ctx.fillStyle = e.color || '#fff6d8'; ctx.fillText(e.text, x, yy);
  },
};
// a marca do foco no chão: uma régua que acende na distância focal
FXD.astFocusMark = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, w = 45 * Ease.o(Math.min(1, age / 0.12));
    ctx.globalAlpha = 1 - k;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0d1230'; ctx.lineWidth = 6; poly(ctx, [[e.x - w, 4], [e.x + w, 4]]); ctx.stroke();
    ctx.strokeStyle = `rgb(${AST_STAR_RGB})`; ctx.lineWidth = 2.6; poly(ctx, [[e.x - w, 4], [e.x + w, 4]]); ctx.stroke();
    for (const d of [-1, 0, 1]) { ctx.lineWidth = d ? 1.6 : 2.6; poly(ctx, [[e.x + d * w, -8 - (d ? 0 : 8)], [e.x + d * w, 10]]); ctx.stroke(); }
  },
};
// borrado: dois anéis apagados, deslocados, que escorregam (a imagem fora de foco)
FXD.astBlurRing = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = 14 + k * 46;
    for (const [dx, dy, a] of [[-6, 3, 0.35], [7, -4, 0.25], [0, 0, 0.5]]) {
      ctx.globalAlpha = a * (1 - k);
      ctx.strokeStyle = 'rgb(160,172,215)'; ctx.lineWidth = 7 * (1 - k * 0.6); circle(ctx, x + dx + k * 10 * (e.dir || 1), y + dy, r); ctx.stroke();
    }
  },
};
// estrela que cai em diagonal e risca o céu (as Perseidas, a estrela cadente que apaga)
FXD.astMeteor = {
  life: 0.35,
  draw(ctx, e, age) {
    const k = Math.min(1, age / e.life), x = lerp(e.a[0], e.b[0], Ease.i2(k)), y = lerp(e.a[1], e.b[1], Ease.i2(k));
    const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], L = Math.hypot(dx, dy) || 1, tl = 90;
    ctx.globalAlpha = 1 - k * 0.3;
    const g = ctx.createLinearGradient(x, y, x - dx / L * tl, y - dy / L * tl);
    g.addColorStop(0, `rgba(${AST_STAR_RGB},0.95)`); g.addColorStop(1, `rgba(${AST_BLUE_RGB},0)`);
    ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = 'round'; poly(ctx, [[x, y], [x - dx / L * tl, y - dy / L * tl]]); ctx.stroke();
    astInkStar(ctx, x, y, 6, age * 10, 0.8);
  },
};

function astBurst(x, y, n = 6, speed = 380, rgb = [255, 246, 216]) {
  Particles.burst(PT.SPARK, x, y, n, { spread: 360, speed, size: 2.6, life: 0.35, drag: 2, alpha: 0.95, rgb });
}
function astDust(x, n = 5, speed = 220) {
  Particles.burst(PT.DUST, x, -3, n, { dir: -90, spread: 160, speed, size: 11, flat: 0.3, rise: 4, life: 0.5, alpha: 0.26, grow: 1.5, drag: 3.4, rgb: DUST_RGB });
}

// ---------- impactos ----------
function astHitCore(x, y, dir, dmg, s, n) {
  Effects.spawn('astSpark', { p: [x, y], size: 30 * s, a: dir * 0.3 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir);
  astBurst(x, y, n, 300 + s * 120);
}
Object.assign(FXP.hitTypes, {
  // ponta de latão: estrela curta e o tinido
  astTip: (x, y, dir, big, dmg) => { astHitCore(x, y, dir, dmg, 0.8 + big * 0.2, 4); },
  astKick: (x, y, dir, big, dmg) => {
    astHitCore(x, y, dir, dmg, 1 + big * 0.2, 5);
    Effects.spawn('slash', { p: [x, y], r: 60, face: dir, a0: -50, a1: 40, color: AST_BRASS_RGB, life: 0.1 });
  },
  astHeavy: (x, y, dir, big, dmg) => {
    astHitCore(x, y, dir, dmg, 1.4 + big * 0.2, 8);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90, w: 4, color: AST_BRASS_RGB, life: 0.2 });
    Camera.shake(6 + big * 2, 0.2);
  },
  astUp: (x, y, dir, big, dmg) => {
    astHitCore(x, y, dir, dmg, 1.2 + big * 0.2, 6);
    Particles.burst(PT.STREAK, x, y + 20, 8, { dir: -90, spread: 24, speed: 800, size: 2.2, life: 0.3, drag: 1, alpha: 0.85, rgb: [255, 246, 216] });
  },
  // estrela que acerta (projéteis, constelações)
  astStarHit: (x, y, dir, big, dmg) => {
    astHitCore(x, y, dir, dmg, 1 + big * 0.3, 7);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 70, w: 3, color: AST_STAR_RGB, life: 0.18 });
  },
  // grande: a figura fecha (escorpião, flecha de órion, fim de combo)
  astBig: (x, y, dir, big, dmg) => {
    astHitCore(x, y, dir, dmg, 1.8 + big * 0.2, 12);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 170, w: 6, color: AST_BRASS_RGB, life: 0.3 });
    Effects.spawn('speedlines', { dir, life: 0.2, n: 12, alpha: 0.4 });
    if (astK()) Kairos.wave(x, y, { amp: 14, r: 300, life: 0.35 });
    Camera.shake(10, 0.28);
  },
  // o salto da onça do supremo
  astXHit: (x, y, dir, big, dmg) => {
    if (astK()) { Kairos.impactFrame(3, { ink: [27, 36, 80], paper: [241, 213, 138] }); Kairos.wave(x, y, { amp: 30, r: 800, life: 0.6 }); }
    astHitCore(x, y, dir, dmg, 3, 20);
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 460, w: 12, color: AST_STAR_RGB, life: 0.6 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 320, w: 7, color: AST_BRASS_RGB, life: 0.5 });
    Decals.scorch(x, 160, '27,36,80', 0.4);
    Camera.shake(24, 0.55);
  },
});

// ---------- projéteis ----------
PROJ.astGuide.draw = (ctx, P, x, y) => {
  const dir = sgn(P.vx) || 1;
  const g = ctx.createLinearGradient(x, y, x - dir * 150, y);
  g.addColorStop(0, `rgba(${AST_STAR_RGB},0.9)`); g.addColorStop(1, `rgba(${AST_BLUE_RGB},0)`);
  ctx.strokeStyle = g; ctx.lineCap = 'round';
  for (const [o, w] of [[0, 6], [-7, 2], [7, 2]]) { ctx.lineWidth = w; poly(ctx, [[x - dir * 10, y + o], [x - dir * (150 - Math.abs(o) * 6), y + o * 1.6]]); ctx.stroke(); }
  astInkStar(ctx, x, y, 17, P.t * 0.12 * dir, 1);
};
PROJ.astLoose.draw = (ctx, P, x, y) => {
  const dir = sgn(P.vx) || 1;
  ctx.strokeStyle = `rgba(${AST_STAR_RGB},0.4)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, [[x - dir * 8, y], [x - dir * 60, y]]); ctx.stroke();
  astInkStar(ctx, x, y, 9, P.t * 0.08, 0.5);
};
PROJ.astFalling.draw = (ctx, P, x, y) => {
  const dx = P.vx, dy = P.vy, L = Math.hypot(dx, dy) || 1, tl = 140;
  const g = ctx.createLinearGradient(x, y, x - dx / L * tl, y - dy / L * tl);
  g.addColorStop(0, `rgba(${AST_STAR_RGB},0.95)`); g.addColorStop(1, `rgba(${AST_BLUE_RGB},0)`);
  ctx.strokeStyle = g; ctx.lineWidth = 9; ctx.lineCap = 'round'; poly(ctx, [[x, y], [x - dx / L * tl, y - dy / L * tl]]); ctx.stroke();
  astInkStar(ctx, x, y, 19, P.t * 0.2, 1);
};
// cruzeiro do sul: as quatro estrelas acendem uma a uma em cruz, as linhas ligam, e a quinta (a pequena) pisca no canto
PROJ.astCross.draw = (ctx, P) => {
  const x = P.x, y = P.y, on = clamp(P.t / 12, 0, 1), fade = P.t > 34 ? clamp((40 - P.t) / 6, 0, 1) : 1;
  const pts = [[x, y - 84], [x + 46, y - 6], [x, y + 74], [x - 40, y - 14]];
  ctx.save(); ctx.globalAlpha = fade;
  ctx.strokeStyle = `rgba(${AST_STAR_RGB},${0.55 * on})`; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  if (on >= 1) { poly(ctx, [pts[0], pts[2]]); ctx.stroke(); poly(ctx, [pts[1], pts[3]]); ctx.stroke(); }
  pts.forEach((p, i) => { const k = clamp(P.t / 3 - i, 0, 1); if (k > 0) astInkStar(ctx, p[0], p[1], (i === 0 ? 14 : 11) * k, P.t * 0.05 + i, P.t >= 12 ? 1 : 0.5); });
  astInkStar(ctx, x + 26, y + 30, 5 * on, 0, 0.4);
  ctx.restore();
};
// escorpião: a cauda de estrelas sobe do chão atrás do oponente, curva por cima e ferroa
PROJ.astScorpion.draw = (ctx, P) => {
  const side = P.side || 1, x = P.x, rise = clamp(P.t / 16, 0, 1), strike = P.t >= 16 ? clamp((P.t - 16) / 4, 0, 1) : 0;
  const fade = P.t > 24 ? clamp((30 - P.t) / 6, 0, 1) : 1, n = 7, pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), h = 260 * rise * Math.sin(u * Math.PI * 0.62), lean = -side * (u * u * 120 * rise + strike * u * 60);
    pts.push([x + lean, -h + strike * u * u * 90]);
  }
  ctx.save(); ctx.globalAlpha = fade;
  // terra que abre
  ctx.fillStyle = 'rgba(13,18,48,0.7)'; ctx.beginPath(); ctx.ellipse(x, 2, 46 * rise, 8, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(${AST_STAR_RGB},0.6)`; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; poly(ctx, pts); ctx.stroke();
  pts.forEach((p, i) => astInkStar(ctx, p[0], p[1], i === 3 ? 13 : 8, i + P.t * 0.04, i === 3 ? 1 : 0.5, i === 3 ? '255,170,140' : AST_STAR_RGB));
  // o ferrão: um gancho de luz na ponta
  const q = pts[n - 1], a = Math.atan2(q[1] - pts[n - 2][1], q[0] - pts[n - 2][0]);
  ctx.translate(q[0], q[1]); ctx.rotate(a);
  ctx.fillStyle = '#0d1230'; ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(26, -6, 30, 12); ctx.quadraticCurveTo(16, 2, 0, 8); ctx.fill();
  ctx.fillStyle = `rgb(${AST_STAR_RGB})`; ctx.beginPath(); ctx.moveTo(2, -4); ctx.quadraticCurveTo(22, -3, 25, 8); ctx.quadraticCurveTo(14, 1, 2, 4); ctx.fill();
  ctx.restore();
};
// as três estrelas do cinturão: cada uma com o seu rastro, a do meio maior
PROJ.astOrionStar.draw = (ctx, P, x, y) => {
  const dir = sgn(P.vx) || 1, r = P.i === 1 ? 16 : 13;
  ctx.strokeStyle = `rgba(${AST_STAR_RGB},0.5)`; ctx.lineWidth = 4; ctx.lineCap = 'round'; poly(ctx, [[x - dir * 12, y], [x - dir * 110, y]]); ctx.stroke();
  astInkStar(ctx, x, y, r, P.t * 0.1 + P.i, 1);
};
// a flecha de órion: haste longa de luz, ponta de latão e penas de estrela
PROJ.astOrionArrow.draw = (ctx, P, x, y) => {
  const dir = sgn(P.vx) || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const g = ctx.createLinearGradient(40, 0, -260, 0);
  g.addColorStop(0, `rgba(${AST_STAR_RGB},1)`); g.addColorStop(1, `rgba(${AST_BLUE_RGB},0)`);
  ctx.strokeStyle = g; ctx.lineWidth = 9; ctx.lineCap = 'round'; poly(ctx, [[40, 0], [-260, 0]]); ctx.stroke();
  ctx.strokeStyle = '#0d1230'; ctx.lineWidth = 3; poly(ctx, [[46, 0], [-40, 0]]); ctx.stroke();
  ctx.fillStyle = '#0d1230'; ctx.beginPath(); ctx.moveTo(72, 0); ctx.lineTo(36, -16); ctx.lineTo(42, 0); ctx.lineTo(36, 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgb(241,213,138)'; ctx.beginPath(); ctx.moveTo(66, 0); ctx.lineTo(40, -11); ctx.lineTo(45, 0); ctx.lineTo(40, 11); ctx.closePath(); ctx.fill();
  for (const s of [-1, 1]) { ctx.strokeStyle = `rgba(${AST_STAR_RGB},0.8)`; ctx.lineWidth = 2.4; poly(ctx, [[-40, 0], [-64, s * 16]]); ctx.stroke(); poly(ctx, [[-52, 0], [-76, s * 16]]); ctx.stroke(); }
  ctx.restore();
  astInkStar(ctx, x + dir * 46, y, 8, P.t * 0.2, 1);
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // nítido: cristal em cruz no ponto do acerto, o tique da medida e a palavra; as estrelas da capa acendem
  astSharp(e, G) {
    const av = astView(G, e.slot);
    if (av && av.extra && av.extra.sharp) av.extra.sharp();
    const s = e.block ? 0.6 : 1;
    Effects.spawn('astSpark', { p: [e.px, e.py], size: 46 * s, a: Math.PI / 4 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 8, r1: 80 * s, w: 2, color: AST_STAR_RGB, life: 0.22 });
    if (!e.block) Effects.spawn('astTag', { p: [e.px, e.py - 70], text: 'NÍTIDO', color: '#fff6d8', size: 26, life: 0.7 });
    Effects.spawn('astFocusMark', { x: G.M.fighters[e.slot].x + Math.sign(e.px - G.M.fighters[e.slot].x) * (e.dist ? Math.abs(e.dist) : 0), life: 0.4 });
    Sound.sfx('astSharp', e.block ? 0.4 : 0.8);
  },
  // borrado: o impacto dobra e escorrega; som abafado
  astBlur(e, G) {
    const av = astView(G, e.slot);
    if (av && av.extra && av.extra.blurHit) av.extra.blurHit();
    Effects.spawn('astBlurRing', { p: [e.px, e.py], dir: e.face });
    Sound.sfx('astBlur', 0.45);
  },
  // +1 de Exposição: uma estrela sobe do oponente e voa para a capa dela
  astExpoUp(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('astFixed', { p: [F.x - F.face * 26, F.y - 120], size: 9, life: 0.5 });
    Effects.spawn('astTag', { p: [F.x, F.y - 250], text: `EXPOSIÇÃO ${e.n}`, color: '#f1d58a', size: 20, life: 0.7 });
    if (e.n >= 3) Effects.spawn('astTag', { p: [F.x, F.y - 280], text: 'ÓRION PRONTO', color: '#fff6d8', size: 26, life: 1 });
  },
  // a Exposição se apagou um ponto: uma estrela cai da capa
  astFade(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('astMeteor', { a: [F.x - F.face * 30, F.y - 130], b: [F.x - F.face * 70, F.y - 10], life: 0.5 });
  },
  astSpend(e, G) {
    const F = G.M.fighters[e.slot];
    for (let i = 0; i < e.n; i++) Effects.spawn('astFixed', { p: [F.x - F.face * (20 + i * 18), F.y - 150 - i * 20], size: 8, life: 0.35 });
  },
  // troca de lente: a régua acende na nova distância dos dois lados e o nome do foco aparece
  astFocusSet(e, G) {
    const F = G.M.fighters[e.slot];
    for (const s of [-1, 1]) Effects.spawn('astFocusMark', { x: F.x + s * e.dist, life: 0.7 });
    Effects.spawn('astTag', { p: [F.x, F.y - 240], text: AST_FOCUS_NAME[e.focus] || 'FOCO', color: '#c9d4ff', size: 22, life: 0.8 });
    Sound.sfx('astLens', 0.8);
  },
  // constelação traçada: o nível decide a figura (o projétil faz o resto)
  astConstellation(e, G) {
    const F = G.M.fighters[e.slot], lv = e.lv | 0;
    const name = ['ESTRELA SOLTA', 'CRUZEIRO DO SUL', 'ESCORPIÃO', 'ÓRION'][lv] || '';
    Effects.spawn('astTag', { p: [F.x, F.y - 260], text: name, color: lv ? '#fff6d8' : '#9aa6d8', size: lv ? 30 : 20, life: 1 });
    Sound.sfx(['astLoose', 'astCross', 'astScorpion', 'astOrion'][lv] || 'astLoose', 0.5);
    if (lv >= 2 && astK()) Kairos.grade({ sat: 0.75, tint: [0.9, 0.94, 1.15], contrast: 1.08 }, 1, 0.5);
  },
  astStarLand(e) { astBurst(e.px, -8, 8, 340); Effects.spawn('ring', { p: [e.px, -4], r0: 8, r1: 60, w: 3, color: AST_STAR_RGB, life: 0.2 }); Decals.scorch(e.px, 30, '255,236,170', 0.12); },
  // retrógrado: o laço desenhado no ar por cima do oponente
  astRetro(e) {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16, x = lerp(e.x0, e.x1, u), loop = Math.sin(u * TAU) * 30; pts.push([x - loop, -150 - Math.sin(u * Math.PI) * 140 + Math.cos(u * TAU) * 20]); }
    Effects.spawn('astCurve', { pts, life: 0.9, w: 2.6, dash: true, layer: 'front' });
  },
  // passou para o outro lado: a sombra cruza o corpo (um risco na altura do peito)
  astCrossUp(e) { Effects.spawn('astLine', { a: [e.x0, -120], b: [e.x1, -120], life: 0.4, w: 2.4, color: AST_BLUE_RGB }); },
});

// ---------- ganchos de animação ----------
Object.assign(FXP.moves, {
  'frame.astra'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra;
    // rastro da objetiva quando a ponta corre
    if (ex && ex.tipPt && ex.stretch > 0.35 && F.mf % 2 === 0) Effects.spawn('astFixed', { p: ex.tipPt.slice(), size: 4, life: 0.18, layer: 'mid' + F.slot });
    if (F.anim === 'intro') {
      if (F.af === 1) Sound.sfx('astLens', 0.6);
      if (F.af === 74) Sound.sfx('astBrass', 0.4);
      if (F.af === 116) Sound.sfx('astCape', 0.6);
    }
    if (F.anim === 'victory') {
      if (F.af === 16) { Sound.sfx('astStar', 0.6); if (view.S.hB) Effects.spawn('astFixed', { p: [view.S.hB[0], view.S.hB[1] - 60], size: 12, life: 1.6 }); }
      if (F.af === 60) Sound.sfx('astLens', 0.6);
    }
  },
  'land.astra'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) astDust(F.x, 4, 200);
  },
  'jump.astra'(F, view, e) { if (e && e.n > 1) Effects.spawn('ring', { p: [F.x, F.y - 40], r0: 10, r1: 60, w: 2, color: AST_STAR_RGB, life: 0.2 }); },
  'dash.astra'(F) { astDust(F.x - F.face * 20, 4, 200); },
});
