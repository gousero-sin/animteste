// Chapeuzinho Verde (versão final): impactos, projéteis, os eventos da mecânica e os golpes de base.
// Linguagem: tudo OPACO com contorno de tinta (nada de clarão aditivo, que some no palco claro), uma família de peças por
// feitiço — LUAR (cacos de crescente prata-verde), RAIZ (forquilhas marrom-musgo), CUSTÓDIA (placas de vidro verde
// gravadas com meia-lua), FOLHA (folhas recortadas com nervura dourada), LÍRIO (pétalas douradas de borda marrom),
// ECLIPSE (lascas negras de aro esmeralda) e CONSTELAÇÃO (estrelas prata ligadas por fio, as marcas). O eco de lembrança é
// uma bolha dourada opaca com a cena em silhueta. Combos fluidos em fx/hood-combo.js; o supremo em fx/hood-cine.js.
'use strict';

const chvK4 = () => typeof Kairos !== 'undefined';
const CHV_FX = {
  moon: '#d8f5e0', moonLo: '#1f6a3a', ecl: '#07090a', emerald: '#3fe07a', gold: '#f0d98c', goldLo: '#7d6226', leaf: ['#4fd27a', '#2fb860', '#7fd66a'],
  root: '#5a3a1e', moss: '#5f7a2a', glass: 'rgba(150,235,175,0.55)', lily: '#f6e6b4', petal: '#f0d98c',
};
const chvViewOf = slot => (typeof G !== 'undefined' && G && G.views ? G.views[slot] : null);
const chvHand = view => (view && view.S ? view.S.hF.slice() : [0, -100]);
const chvBackHand = view => (view && view.S ? view.S.hB.slice() : [0, -100]);
const chvFoot = (view, back) => (view && view.S ? (back ? view.S.fB : view.S.fF).slice() : [0, -10]);
const chvTag = (x, y, text, color = '207,232,212', size = 26, life = 1.1) => Effects.spawn('popText', { p: [x, y], text, color, size, life });

Object.assign(PROJ_SFX, { chvBlade: 'chvBlade', chvPetal: 'chvLily' });
Object.assign(MVFX_SFX, {
  chvBladeFx: ['chvLeaf', 0.4], chvLilyFx: ['chvLily', 0.35], chvRuneDraw: ['chvRune', 0.3], chvThreadFx: ['chvBlade', 0.5], chvLeafStepFx: ['chvLeafStep', 0.4],
  chvBranchFx: ['chvRoot', 0.5], chvBootArc: ['chvBoot', 0.25], chvMossFx: ['chvLeaf', 0.4], chvLeafPuff: ['chvLeaf', 0.3], chvPageOpen: ['chvRune', 0.4],
  chvMoonGather: ['chvLily', 0.3], chvRootRise: ['chvRoot', 0.7], chvRootArc: ['chvRoot', 0.5], chvTideFx: ['chvTide', 0.8], chvTideCrashFx: ['chvRoot', 0.5],
  chvWardChant: ['chvWard', 0.9], chvPetalGather: ['chvLily', 0.35], chvKneelFx: ['chvLeaf', 0.4], chvBloomFx: ['chvBloom', 0.8], chvBellFx: ['chvBell', 0.7],
  chvStoneFx: ['chvRune', 0.25], chvFirefly: ['chvLily', 0.3], chvShroomFx: ['chvLeaf', 0.35], chvCapeSwirl: ['chvBell', 0.5], chvHeelMoon: ['chvBlade', 0.35],
  chvFeatherFx: ['chvLeaf', 0.3], chvVineWhip: ['chvRoot', 0.4],
});
Object.assign(ELEMENT_SFX, { chvMoon: 'chvLeaf', chvEclipse: 'chvBladeEcl', chvRoot: 'chvRoot', chvRune: 'chvRune' });

// ---------- peças ----------
// uma peça de cada família, desenhada em (x, y) com tamanho s e giro a
function chvBit(ctx, kind, x, y, s, a) {
  switch (kind) {
    case 'leaf': chvLeafShape(ctx, x, y, s * 2.2, a, CHV_FX.leaf[Math.abs(Math.round(a * 3)) % 3], CHV_INK, '#c7a24c'); break;
    case 'petal': chvLeafShape(ctx, x, y, s * 2, a, (Math.round(a * 5) & 1) ? CHV_FX.lily : CHV_FX.petal, CHV_FX.goldLo, null); break;
    case 'shard': chvCrescent(ctx, x, y, s, a, CHV_FX.moon, CHV_INK); break;
    case 'chip': {
      const p = [[x + Math.cos(a) * s * 1.4, y + Math.sin(a) * s * 1.4], [x + Math.cos(a + 2.4) * s, y + Math.sin(a + 2.4) * s], [x + Math.cos(a + 3.9) * s * 0.8, y + Math.sin(a + 3.9) * s * 0.8]];
      chvShape(ctx, p, CHV_FX.ecl, CHV_FX.emerald, 1.3); break;
    }
    case 'fork': {
      const b = [x + Math.cos(a) * s * 1.6, y + Math.sin(a) * s * 1.6], m = [x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7];
      const t1 = [m[0] + Math.cos(a + 0.7) * s, m[1] + Math.sin(a + 0.7) * s];
      for (const [w, c] of [[s * 0.7, CHV_INK], [s * 0.42, CHV_FX.root]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; poly(ctx, [[x, y], b]); ctx.stroke(); poly(ctx, [m, t1]); ctx.stroke(); }
      break;
    }
    case 'glass': {
      const p = [[x - s, y - s * 0.7], [x + s * 0.8, y - s], [x + s, y + s * 0.6], [x - s * 0.6, y + s]].map(q => [x + (q[0] - x) * Math.cos(a) - (q[1] - y) * Math.sin(a), y + (q[0] - x) * Math.sin(a) + (q[1] - y) * Math.cos(a)]);
      chvShape(ctx, p, CHV_FX.glass, CHV_INK, 1.2);
      chvCrescent(ctx, x, y, s * 0.35, a, 'rgba(235,255,240,0.9)', null); break;
    }
    case 'gold': {
      const p = [[x + Math.cos(a) * s * 1.3, y + Math.sin(a) * s * 1.3], [x + Math.cos(a + 2.2) * s, y + Math.sin(a + 2.2) * s], [x + Math.cos(a + 4) * s * 0.9, y + Math.sin(a + 4) * s * 0.9]];
      chvShape(ctx, p, CHV_FX.gold, CHV_FX.goldLo, 1.2); break;
    }
    case 'star': chvStar(ctx, x, y, s, '#eef4e4'); break;
    default: break;
  }
}
// peças que voam e caem (cada família tem o seu peso)
const CHV_BIT_GRAV = { leaf: 260, petal: 220, shard: 900, chip: 900, fork: 1400, glass: 1300, gold: 600, star: 0 };
FXD.chvBits = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 140) * DEG, g = e.grav !== undefined ? e.grav : CHV_BIT_GRAV[e.kind] || 600;
    ctx.save(); ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 360) * (0.35 + rr() * 0.65), sz = (e.size || 5) * (0.6 + rr() * 0.7), spin = (rr() - 0.5) * 12, t = age - rr() * (e.stagger || 0);
      if (t <= 0) continue;
      const drag = e.kind === 'leaf' || e.kind === 'petal' ? Math.exp(-t * 2.2) : 1, k = (1 - drag) / 2.2 + (drag === 1 ? t : 0);
      const x = e.x + Math.cos(a) * sp * (drag === 1 ? t : k) + (e.kind === 'leaf' ? Math.sin(t * 6 + i) * 10 * t : 0), y = e.y + Math.sin(a) * sp * (drag === 1 ? t : k) + 0.5 * g * t * t;
      if (y > -1) continue;
      ctx.globalAlpha = clamp((e.life - age) / 0.25, 0, 1);
      chvBit(ctx, e.kind, x, y, sz, a + spin * t);
    }
    ctx.restore();
  },
};
const chvBits = (kind, x, y, n, o = {}) => Effects.spawn('chvBits', Object.assign({ kind, x, y, n, life: kind === 'leaf' || kind === 'petal' ? 1 : 0.7 }, o));
// a crescente que risca (golpe de luar, bota, eclipse, ouro): meia-lua cheia no meio e fina nas pontas
const CHV_SLASH = { moon: ['#d8f5e0', '#1f6a3a', '#ffffff'], ecl: ['#07090a', '#3fe07a', '#3fe07a'], gold: ['#f0d98c', '#7d6226', '#fff8de'], boot: ['#dfe6d2', '#0b1a10', '#ffffff'] };
FXD.chvSlash = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 80, f = e.face || 1, C = CHV_SLASH[e.kind || 'moon'];
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.7 - k * 0.3)), W = (e.w || 14) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w * 0.3) * f, y + Math.sin(a) * (R - w * 0.3)]);
      outer.push([x + Math.cos(a) * (R + w * 0.7) * f, y + Math.sin(a) * (R + w * 0.7)]);
    }
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'round';
    chvShape(ctx, [...outer, ...inner.reverse()], C[0], C[1], 2);
    ctx.strokeStyle = C[2]; ctx.lineWidth = 1.4; poly(ctx, outer.slice(3, 12).map(p => [lerp(p[0], x, 0.04), lerp(p[1], y, 0.04)])); ctx.stroke();
    ctx.restore();
  },
};
const chvSlash = (o) => Effects.spawn('chvSlash', o);
// o anel no chão (lírios, folhas, meias-luas): as peças brotam em sequência e afundam no fim; metade de trás e da frente
FXD.chvRing = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age) {
    const n = e.n || 12, r = e.r || 100, k = age / e.life, grow = Ease.o(clamp(age / 0.18, 0, 1)), sink = clamp((k - 0.75) / 0.25, 0, 1);
    ctx.save(); ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(11,26,16,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, -2, r * grow, r * 0.16 * grow, 0, e.half === 'front' ? 0 : Math.PI, e.half === 'front' ? Math.PI : TAU); ctx.stroke();
    ctx.strokeStyle = e.kind === 'ecl' ? 'rgba(63,224,122,0.8)' : 'rgba(199,162,76,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (e.spin || 0) * age, front = Math.sin(a) > 0;
      if ((e.half === 'front') !== front) continue;
      const pop = Ease.o(clamp((age - i * 0.012) / 0.14, 0, 1)) * (1 - sink), x = e.x + Math.cos(a) * r * grow, y = -2 + Math.sin(a) * r * 0.16 * grow;
      if (pop <= 0.02) continue;
      chvSprout(ctx, e.kind || 'lily', x, y, (e.size || 9) * pop, i);
    }
    ctx.restore();
  },
};
// um broto no chão: lírio aberto, tufo de folhas, cogumelo ou meia-lua de pedra
function chvSprout(ctx, kind, x, y, s, i) {
  if (kind === 'lily' || kind === 'ecl') {
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 2.2; poly(ctx, [[x, y], [x, y - s * 1.2]]); ctx.stroke();
    ctx.strokeStyle = '#3f8a3c'; ctx.lineWidth = 1.2; ctx.stroke();
    for (let j = 0; j < 5; j++) chvLeafShape(ctx, x, y - s * 1.2, s, -Math.PI / 2 + (j - 2) * 0.55, kind === 'ecl' ? (j % 2 ? '#0d1410' : '#16251a') : (j % 2 ? CHV_FX.lily : CHV_FX.petal), kind === 'ecl' ? CHV_FX.emerald : CHV_FX.goldLo, null);
  } else if (kind === 'shroom') {
    chvShape(ctx, [[x - s * 0.25, y], [x - s * 0.18, y - s], [x + s * 0.18, y - s], [x + s * 0.25, y]], '#efe2c8', CHV_INK, 1.2);
    ctx.beginPath(); ctx.ellipse(x, y - s, s * 0.8, s * 0.5, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = i % 3 ? '#c86a3a' : '#e3b45a'; ctx.fill(); ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#fff3d8'; circle(ctx, x - s * 0.25, y - s * 1.15, s * 0.12); ctx.fill(); circle(ctx, x + s * 0.3, y - s * 1.2, s * 0.1); ctx.fill();
  } else if (kind === 'moon') {
    chvCrescent(ctx, x, y - s, s, -Math.PI / 2 + i * 0.4, CHV_FX.moon, CHV_INK);
  } else {
    for (let j = 0; j < 3; j++) chvLeafShape(ctx, x, y, s * 1.3, -Math.PI / 2 + (j - 1) * 0.6, CHV_FX.leaf[j], CHV_INK, '#c7a24c');
  }
}
const chvRing = (x, kind, r, o = {}) => { for (const half of ['back', 'front']) Effects.spawn('chvRing', Object.assign({ x, kind, r, half, layer: half }, o)); };
// as raízes do juramento: um arco grosso de raiz que sai do chão atrás, passa por cima e crava na frente
FXD.chvRoots = {
  layer: 'back', life: 0.75,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(clamp(age / 0.22, 0, 1)), sink = clamp((k - 0.7) / 0.3, 0, 1), xa = e.xa, xb = e.xb, h = e.h || 200;
    const pts = [];
    for (let i = 0; i <= 16; i++) { const v = i / 16 * grow; pts.push([lerp(xa, xb, v), -Math.sin(Math.PI * v) * h + v * v * 4 + sink * 60 * Math.sin(Math.PI * v)]); }
    if (pts.length < 3) return;
    const band = chvBand(pts, 18 * (1 - sink * 0.5), 6, 4), ecl = e.kind === 'ecl';
    ctx.save(); ctx.lineJoin = 'round'; ctx.globalAlpha = 1 - sink * 0.6;
    chvShape(ctx, band.outline, ecl ? '#141a14' : CHV_FX.root, CHV_INK, 2.4);
    ctx.strokeStyle = ecl ? 'rgba(63,224,122,0.9)' : 'rgba(150,180,80,0.85)'; ctx.lineWidth = 1.4; poly(ctx, band.L.slice(1, -1)); ctx.stroke();
    // galhinhos com folha e a terra que estala nas pontas
    for (let i = 3; i < pts.length - 2; i += 4) {
      const p = pts[i], q = [p[0] + (i % 8 ? 14 : -12), p[1] - 16];
      ctx.strokeStyle = CHV_INK; ctx.lineWidth = 4; poly(ctx, [p, q]); ctx.stroke(); ctx.strokeStyle = CHV_FX.root; ctx.lineWidth = 2.2; ctx.stroke();
      chvLeafShape(ctx, q[0], q[1], 9, -1.2 + (i % 8 ? 0.4 : -0.8), ecl ? '#16251a' : CHV_FX.leaf[i % 3], CHV_INK, ecl ? CHV_FX.emerald : '#c7a24c');
    }
    ctx.restore();
  },
};
// o círculo rúnico de pé: anéis, as treze meias-luas girando e os traços das runas
FXD.chvRune = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = (e.r || 46) * Ease.o(Math.min(1, k * 3)), f = e.face || 1;
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(x, y); ctx.scale(0.45 * f, 1);
    for (const [w, c] of [[5, CHV_INK], [2.4, e.ecl ? CHV_FX.emerald : '#9ff0b8']]) { ctx.strokeStyle = c; ctx.lineWidth = w; circle(ctx, 0, 0, r); ctx.stroke(); circle(ctx, 0, 0, r * 0.66); ctx.stroke(); }
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + age * 5; chvCrescent(ctx, Math.cos(a) * r * 0.83, Math.sin(a) * r * 0.83, 3.2, a, '#e8fff0', CHV_INK); }
    ctx.strokeStyle = CHV_FX.gold; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - age * 3; poly(ctx, [[Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2], [Math.cos(a + 0.4) * r * 0.55, Math.sin(a + 0.4) * r * 0.55]]); ctx.stroke(); }
    ctx.restore();
  },
};
// fio de luar: a linha reta e longa que ela risca no avanço
FXD.chvThread = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 3)), a = e.a, b = [lerp(e.a[0], e.b[0], u), lerp(e.a[1], e.b[1], u)];
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    const band = chvBand([a, chvMix(a, b, 0.5), b], 2, 12 * (1 - k * 0.5), 3);
    chvShape(ctx, band.outline, CHV_FX.moon, CHV_INK, 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; poly(ctx, [a, b]); ctx.stroke();
    ctx.restore();
  },
};
// a maré de luar: camadas de crescente prata-verde que sobem curvando à frente dela e quebram (com folhas montadas)
FXD.chvTide = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, rise = Ease.o(clamp(age / 0.2, 0, 1)), fall = clamp((k - 0.55) / 0.45, 0, 1), H = (e.h || 260) * rise;
    ctx.save(); ctx.lineJoin = 'round'; ctx.globalAlpha = 1 - fall * 0.8;
    for (let L = 0; L < 3; L++) {
      const x0 = e.x + f * (L * 26), w = 60 - L * 12, top = -H * (1 - L * 0.15), curl = (e.crash ? fall * 1.6 : 0.4) + L * 0.15, pts = [];
      for (let i = 0; i <= 12; i++) { const v = i / 12, a = v * (Math.PI * 0.5 + curl); pts.push([x0 + f * (Math.sin(a) * w * v - w * 0.3), Math.min(-2, top * Math.sin(v * Math.PI * 0.5) + (v > 0.8 ? (v - 0.8) * 60 * curl : 0))]); }
      const band = chvBand(pts, 26 - L * 6, 4, 6);
      chvShape(ctx, band.outline, L === 0 ? (e.ecl ? '#10241a' : '#9fd8b0') : L === 1 ? (e.ecl ? '#07090a' : CHV_FX.moon) : '#f2fbf4', CHV_INK, 2);
      if (L === 1) for (let i = 2; i < pts.length; i += 3) chvCrescent(ctx, pts[i][0], pts[i][1], 4, f * 0.6, e.ecl ? CHV_FX.emerald : '#ffffff', CHV_INK);
    }
    ctx.restore();
  },
};
// a página do grimório das Treze Luas: abre e vira anel
FXD.chvPage = {
  layer: 'front', life: 0.35,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), open = Ease.o(Math.min(1, k * 2.5)), f = e.face || 1;
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.6) / 0.4, 0, 1); ctx.translate(x, y); ctx.rotate(-0.2 * f);
    for (const s of [-1, 1]) {
      chvShape(ctx, [[0, -22], [s * 30 * open, -26], [s * 30 * open, 22], [0, 24]], '#efe3c2', CHV_INK, 1.6);
      ctx.strokeStyle = 'rgba(125,98,38,0.8)'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) { poly(ctx, [[s * 5 * open, -12 + i * 8], [s * 24 * open, -14 + i * 8]]); ctx.stroke(); }
    }
    chvCrescent(ctx, f * 14 * open, -2, 6, 0, '#3f8a3c', CHV_INK);
    ctx.restore();
  },
};
// a explosão esmeralda (Floração, fim da Herdeira): pétalas esmeralda opacas que abrem e um miolo negro que some
FXD.chvBloomBurst = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r || 90) * Ease.o(Math.min(1, k * 2.2));
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.5) / 0.5, 0, 1); ctx.lineJoin = 'round';
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + k; chvLeafShape(ctx, e.x, e.y, r, a, i % 2 ? '#1f9a50' : CHV_FX.emerald, CHV_INK, '#d8ffe0'); }
    ctx.fillStyle = CHV_FX.ecl; circle(ctx, e.x, e.y, r * 0.35 * (1 - k)); ctx.fill(); ctx.strokeStyle = CHV_FX.emerald; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  },
};
// o eco que firmou voa em arco até o medalhão, encolhendo
FXD.chvEchoFly = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = Ease.io(age / e.life), to = e.to ? e.to(env) : [e.x, e.y - 100], x = lerp(e.x, to[0], k), y = lerp(e.y, to[1], k) - Math.sin(Math.PI * k) * 80, r = 26 * (1 - k * 0.8);
    ctx.save(); chvEchoBubble(ctx, x, y, r, e.scene || 0, 1, 0); ctx.restore();
    if (k > 0.98 && !e.done) { e.done = 1; chvBits('gold', to[0], to[1], 6, { speed: 160, size: 3 }); }
  },
};
// o eco despedaçado: a cena sobe, escurece e se desfaz
FXD.chvEchoFade = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.save(); ctx.globalAlpha = 1 - k; chvEchoBubble(ctx, e.x, e.y - k * 50, 26 * (1 + k * 0.3), e.scene || 0, 1, k); ctx.restore();
  },
};

// ---------- o eco de lembrança ----------
// a cena em silhueta dentro da bolha (arte 6): uma silhueta só, grande e forte, por lembrança: a avó mexendo o caldeirão
// com a colher, o livro aberto, a lua sobre o morro, o filhote de cervo e o lírio. `u` = raio / 26
function chvEchoScene(ctx, x, y, r, scene, ink) {
  const u = r / 26, cream = '#fbf0c8';
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = pts => { poly(ctx, pts.map(([a, b]) => [x + a * u, y + b * u])); ctx.closePath(); ctx.fill(); };
  if (scene === 0) {
    // a avó curvada de lenço na cabeça, a colher no caldeirão e o vapor
    P([[-20, 22], [-19, 4], [-14, -6], [-12, -12], [-6, -14], [-2, -10], [-4, -4], [2, 0], [-2, 4], [-6, 22]]);
    ctx.beginPath(); ctx.arc(x - 8 * u, y - 14 * u, 4.6 * u, 0, TAU); ctx.fill();
    ctx.lineWidth = 2 * u; poly(ctx, [[x - 1 * u, y + 1 * u], [x + 9 * u, y + 9 * u]]); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 10 * u, y + 13 * u, 10 * u, 7 * u, 0, 0, TAU); ctx.fill();
    ctx.fillRect(x - 1 * u, y + 7 * u, 22 * u, 2.4 * u);
    ctx.lineWidth = 1.4 * u;
    for (const dx of [6, 12]) { ctx.beginPath(); ctx.moveTo(x + dx * u, y + 4 * u); ctx.bezierCurveTo(x + (dx - 4) * u, y - 2 * u, x + (dx + 4) * u, y - 6 * u, x + dx * u, y - 12 * u); ctx.stroke(); }
  } else if (scene === 1) {
    // o livro aberto: duas páginas curvas, a lombada e as linhas de texto em creme
    P([[-20, -4], [-10, -9], [0, -5], [10, -9], [20, -4], [20, 14], [10, 9], [0, 13], [-10, 9], [-20, 14]]);
    ctx.strokeStyle = cream; ctx.lineWidth = 1.2 * u;
    poly(ctx, [[x, y - 5 * u], [x, y + 13 * u]]); ctx.stroke();
    for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const yy = y + (-1 + i * 4.5) * u; poly(ctx, [[x + sd * 4 * u, yy], [x + sd * 16 * u, yy - 2 * u]]); ctx.stroke(); }
    chvCrescent(ctx, x, y - 16 * u, 4 * u, 0, ink, null);
  } else if (scene === 2) {
    // o morro e a árvore sozinha, com a lua grande em cima
    P([[-26, 22], [-26, 10], [-14, 2], [0, 0], [14, 4], [26, 12], [26, 22]]);
    ctx.lineWidth = 2.2 * u; poly(ctx, [[x + 8 * u, y + 2 * u], [x + 8 * u, y - 8 * u]]); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 8 * u, y - 11 * u, 5.4 * u, 0, TAU); ctx.fill();
    chvCrescent(ctx, x - 9 * u, y - 12 * u, 8 * u, 0.5, ink, null);
  } else if (scene === 3) {
    // o filhote de cervo: orelhas grandes, pernas finas e as pintas em creme
    ctx.beginPath(); ctx.ellipse(x - 2 * u, y + 2 * u, 11 * u, 6.4 * u, -0.08, 0, TAU); ctx.fill();
    P([[6, 0], [10, -8], [12, -12], [18, -11], [20, -8], [14, -6], [10, 2]]);
    P([[10, -11], [6, -18], [12, -13]]); P([[13, -12], [12, -19], [16, -13]]);
    ctx.lineWidth = 2.2 * u; for (const dx of [-10, -6, 4, 8]) { poly(ctx, [[x + dx * u, y + 6 * u], [x + dx * u, y + 19 * u]]); ctx.stroke(); }
    ctx.fillStyle = cream; for (const [a, b] of [[-6, 0], [-1, -1], [-4, 4], [2, 3]]) { circle(ctx, x + a * u, y + b * u, 1.2 * u); ctx.fill(); }
  } else {
    // o lírio: três pétalas abertas, o caule e duas folhas
    ctx.lineWidth = 2 * u; poly(ctx, [[x, y + 20 * u], [x, y - 2 * u]]); ctx.stroke();
    P([[0, 14], [-12, 4], [-4, 10]]); P([[0, 10], [12, 2], [4, 8]]);
    for (const a of [-2.2, -1.57, -0.94]) { ctx.save(); ctx.translate(x, y - 2 * u); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(8 * u, 0, 9 * u, 4 * u, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  }
}
// a bolha dourada opaca com borda marrom e a ampulheta em volta (prog: quanto falta para firmar); dark: escurece
function chvEchoBubble(ctx, x, y, r, scene, prog, dark, crack = 0) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, dark > 0 ? `rgba(${Math.round(250 - 140 * dark)},${Math.round(232 - 150 * dark)},${Math.round(170 - 120 * dark)},1)` : '#fbf0c8');
  g.addColorStop(1, dark > 0 ? '#3a2a12' : '#d9b45a');
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
  ctx.save(); circle(ctx, x, y, r * 0.92); ctx.clip(); chvEchoScene(ctx, x, y, r, scene, `rgba(58,34,16,${0.95 - dark * 0.35})`); ctx.restore();
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 3; circle(ctx, x, y, r); ctx.stroke();
  ctx.strokeStyle = CHV_FX.goldLo; ctx.lineWidth = 1.6; circle(ctx, x, y, r - 1); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fill();
  if (prog < 1) {
    // o ponteiro de ampulheta: um arco que se fecha e o grão na ponta
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r + 6, -Math.PI / 2, -Math.PI / 2 + TAU * prog); ctx.stroke();
    ctx.strokeStyle = CHV_FX.gold; ctx.lineWidth = 2; ctx.stroke();
    const a = -Math.PI / 2 + TAU * prog; ctx.fillStyle = '#fff8de'; circle(ctx, x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6), 2.6); ctx.fill();
  }
  if (crack > 0) { ctx.strokeStyle = CHV_INK; ctx.lineWidth = 1.4; poly(ctx, [[x - r * 0.2, y - r], [x, y - r * 0.4], [x - r * 0.25, y], [x + r * 0.1, y + r * 0.5]]); ctx.stroke(); }
}
// o eco é desenhado pela própria lutadora, ATRÁS das pernas (look.drawBack chama chvDrawEchoes); a passada dos projéteis,
// que fica na frente dos corpos, não o desenha
PROJ.chvEcho.draw = () => {};
function chvDrawEchoes(ctx, F, M) {
  if (!M || !F || F.slot === undefined) return;
  const O = M.fighters[1 - F.slot];
  for (const P of M.projectiles) {
    if (P.dead || P.type !== 'chvEcho' || P.owner !== F.slot) continue;
    const x = P.x, y = P.y, bob = Math.sin(P.t * 0.08) * 3, prog = clamp(P.t / (P.keep || 150), 0, 1), born = Ease.o(clamp(P.t / 10, 0, 1));
    // treme quando o rival chega perto com golpe armado
    const danger = O && O.st === 'attack' && Math.abs(O.x - P.x) < 160 ? 1 : 0, shake = danger ? Math.sin(P.t * 2.1) * 1.6 : 0;
    ctx.save();
    // a sombra no chão e o fio de luz que o liga ao medalhão dela
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x, -2, 20, 4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(240,217,140,0.35)'; ctx.lineWidth = 1; ctx.setLineDash([3, 5]); poly(ctx, [[x, y + bob], [F.x, F.y - 120]]); ctx.stroke(); ctx.setLineDash([]);
    chvEchoBubble(ctx, x + shake, y + bob, 30 * born, P.scene || 0, prog, 0, danger);
    ctx.restore();
  }
}
// as raízes nos pés do rival preso: três voltas de raiz e folhas, que se mexem
PROJ.chvRootHold.draw = (ctx, P, x) => {
  const k = Ease.o(clamp(P.t / 6, 0, 1));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const s = i - 1, w = Math.sin(P.t * 0.2 + i) * 3, pts = [[x + s * 30, 0], [x + s * 18 + w, -18 * k], [x - s * 8 - w, -34 * k], [x - s * 20, -24 * k]];
    const band = chvBand(catmullPts(pts, 3), 10, 3, 2);
    chvShape(ctx, band.outline, i === 1 ? '#6b4527' : CHV_FX.root, CHV_INK, 1.8);
  }
  chvLeafShape(ctx, x - 14, -30 * k, 9, -2.2, CHV_FX.leaf[0], CHV_INK); chvLeafShape(ctx, x + 12, -26 * k, 8, -0.8, CHV_FX.leaf[1], CHV_INK);
  ctx.restore();
};
// a explosão sobre o rival: a lua negra se forma por 8 quadros e estoura
PROJ.chvBurst.draw = (ctx, P, x, y) => {
  if (P.t >= 8) return;
  const k = P.t / 8, r = 10 + k * 34;
  ctx.save();
  ctx.fillStyle = CHV_FX.ecl; circle(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = CHV_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = CHV_FX.emerald; ctx.lineWidth = 2.4; ctx.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + P.t * 0.3; chvLeafShape(ctx, x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10), 10, a + Math.PI, '#1f9a50', CHV_INK, null); }
  ctx.restore();
};
// a Lâmina do Luar Verde: a crescente com dois rastros; negra de aro esmeralda na Eclipse
PROJ.chvBlade.draw = (ctx, P, x, y) => {
  const f = P.face || 1, ecl = P.v === 'e', bloom = P.v === 'b';
  ctx.save(); ctx.lineJoin = 'round';
  for (let i = 2; i >= 0; i--) {
    const gx = x - f * i * 22, gy = y + i * 3, s = 1 - i * 0.18;
    ctx.globalAlpha = i ? 0.35 / i : 1;
    ctx.save(); ctx.translate(gx, gy); ctx.scale(f * s, s); ctx.rotate(-0.25 + Math.sin(P.t * 0.3) * 0.05);
    ctx.beginPath(); ctx.arc(0, 0, 30, -Math.PI * 0.55, Math.PI * 0.55); ctx.arc(-14, 0, 26, Math.PI * 0.45, -Math.PI * 0.45, true); ctx.closePath();
    ctx.fillStyle = ecl ? CHV_FX.ecl : bloom ? '#f6e6b4' : CHV_FX.moon; ctx.fill();
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = ecl ? CHV_FX.emerald : bloom ? CHV_FX.goldLo : CHV_FX.moonLo; ctx.lineWidth = 1.6; ctx.stroke();
    if (!i) { ctx.strokeStyle = ecl ? CHV_FX.emerald : '#ffffff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, 26, -Math.PI * 0.4, Math.PI * 0.4); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
};
// o anel de lírios do Florescer (e dos pousos): os lírios brotam em volta, a metade da frente por cima
PROJ.chvLily.draw = (ctx, P) => {
  const grow = Ease.o(clamp(P.t / 8, 0, 1)), sink = clamp((P.t - 34) / 10, 0, 1), n = Math.round(P.r / 10);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(199,162,76,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(P.x, -2, P.r * grow, P.r * 0.16 * grow, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + P.t * 0.01, pop = Ease.o(clamp((P.t - i * 0.4) / 6, 0, 1)) * (1 - sink);
    if (pop > 0.02) chvSprout(ctx, 'lily', P.x + Math.cos(a) * P.r * grow, -2 + Math.sin(a) * P.r * 0.16 * grow, 10 * pop, i);
  }
  ctx.restore();
};
// a pétala: dourada, ou negra de aro verde na Eclipse
PROJ.chvPetal.draw = (ctx, P, x, y) => {
  ctx.save();
  chvLeafShape(ctx, x, y, 22, Math.atan2(P.vy, P.vx) + Math.sin(P.t * 0.5 + (P.spin || 0)) * 0.6, P.v === 'e' ? '#0d1410' : CHV_FX.petal, P.v === 'e' ? CHV_FX.emerald : CHV_FX.goldLo, P.v === 'e' ? CHV_FX.emerald : '#fff8de');
  ctx.restore();
};
// as folhas cortantes dos Passos (Eclipse): um redemoinho de folhas negras pelo caminho
PROJ.chvLeafCut.draw = (ctx, P) => {
  const rr = rng(P.id * 7 + 3), k = P.t / 14;
  ctx.save(); ctx.globalAlpha = 1 - k * k;
  for (let i = 0; i < 12; i++) { const x = lerp(P.x0, P.x1, rr()), y = -40 - rr() * 110 + Math.sin(P.t * 0.5 + i) * 8; chvLeafShape(ctx, x, y, 14, rr() * TAU + P.t * 0.4, i % 2 ? '#0d1410' : '#16251a', CHV_FX.emerald, null); }
  ctx.restore();
};

// ---------- impactos ----------
function chvHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: 28 * s, color: '207,232,212', spikeColor: '240,217,140', spikes: 6 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 24)), dir);
  if (big >= 2) {
    if (chvK4()) { Kairos.impactFrame(2, { ink: [11, 26, 16], paper: [232, 246, 236] }); Kairos.shot('slam', { dir }); }
    chvRing(x, 'lily', 90, { n: 12, life: 0.7 });
    Camera.shake(10, 0.3);
  }
}
const chvAway = dir => (dir > 0 ? -30 : -150);
Object.assign(FXP.hitTypes, {
  chvMoon: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 0.9 + big * 0.25, big); chvBits('shard', x, y, 5 + big * 3, { dir: chvAway(dir), spread: 120, speed: 380, size: 5 }); chvSlash({ p: [x - dir * 40, y], r: 50, face: dir, a0: -80, a1: 60, w: 9, life: 0.16 }); },
  chvLeaf: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big); chvBits('leaf', x, y, 6 + big * 3, { dir: chvAway(dir), spread: 130, speed: 340, size: 5 }); },
  chvLily: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big); chvBits('petal', x, y, 6 + big * 3, { dir: chvAway(dir), spread: 160, speed: 300, size: 5 }); },
  chvRune: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 1 + big * 0.3, big); Effects.spawn('chvRune', { p: [x, y], r: 40 + big * 14, face: dir, life: 0.25 }); chvBits('shard', x, y, 4, { speed: 300, size: 4, spread: 360 }); },
  chvRoot: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 1 + big * 0.3, big); chvBits('fork', x, y, 5 + big * 2, { dir: -90, spread: 160, speed: 420, size: 6 }); chvBits('leaf', x, y, 4, { speed: 260, size: 4 }); },
  chvStar: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 0.85, big); chvBits('star', x, y, 5, { speed: 220, size: 5, spread: 360, life: 0.6 }); },
  chvConstellation: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 1.2, big); Effects.spawn('chvConst', { x, y: y - 40, life: 0.9, n: 3 }); },
  chvShroom: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 1.1, big); chvRing(x, 'shroom', 70, { n: 9, life: 0.7, size: 12 }); },
  chvHerb: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 0.8, big); chvBits('leaf', x, y, 5, { dir: chvAway(dir), speed: 260, size: 4 }); },
  chvBubble: (x, y, dir, big, dmg) => { chvHitCore(x, y, dir, dmg, 1.1, big); Effects.spawn('ring', { p: [x, y], r0: 10, r1: 80, w: 5, color: '79,210,122', life: 0.25 }); chvBits('leaf', x, y, 8, { speed: 360, size: 5, spread: 360 }); },
  chvEclipse: (x, y, dir, big, dmg) => {
    chvHitCore(x, y, dir, dmg, 1.1 + big * 0.3, big);
    chvBits('chip', x, y, 6 + big * 3, { dir: chvAway(dir), spread: 150, speed: 440, size: 6 });
    chvSlash({ p: [x - dir * 40, y], r: 56, face: dir, a0: -80, a1: 70, w: 12, kind: 'ecl', life: 0.2 });
  },
  chvXFinal: (x, y, dir, big, dmg) => {
    chvHitCore(x, y, dir, dmg, 1.6, 2);
    Effects.spawn('chvBloomBurst', { x, y, r: 160, life: 0.7 });
    chvBits('chip', x, y, 16, { speed: 640, size: 8, spread: 360 }); chvBits('shard', x, y, 12, { speed: 520, size: 7, spread: 360 });
    if (chvK4()) { Kairos.light(x, y, [63, 224, 122], 520, 0.8, 0.9); Kairos.wave(x, y, { amp: 22, r: 420, life: 0.4 }); }
  },
});
// a constelação das marcas: três estrelas prata ligadas por fio
FXD.chvConst = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 3, pts = [];
    for (let i = 0; i < n; i++) pts.push([e.x + (i - (n - 1) / 2) * 36 * Ease.o(Math.min(1, k * 3)), e.y - (i === 1 ? 22 : 0)]);
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.6) / 0.4, 0, 1);
    ctx.strokeStyle = CHV_INK; ctx.lineWidth = 3.4; poly(ctx, pts); ctx.stroke(); ctx.strokeStyle = CHV_LIGHT; ctx.lineWidth = 1.4; ctx.stroke();
    for (const p of pts) chvStar(ctx, p[0], p[1], 9, '#eef4e4');
    ctx.restore();
  },
};

// ---------- golpes de base, especiais e locomoção ----------
Object.assign(FXP.moves, {
  chvBladeFx(F, view) { const h = chvHand(view); chvSlash({ p: [h[0] - F.face * 30, h[1]], r: 46, face: F.face, a0: -60, a1: 50, w: 9, life: 0.15 }); chvBits('shard', h[0], h[1], 3, { dir: F.face > 0 ? -10 : -170, spread: 50, speed: 300, size: 3 }); },
  chvLilyFx(F, view) { const h = chvBackHand(view); chvSlash({ p: [h[0] - F.face * 30, h[1]], r: 44, face: F.face, a0: 60, a1: -60, w: 9, kind: 'gold', life: 0.16 }); chvBits('petal', h[0], h[1], 5, { dir: F.face > 0 ? -20 : -160, spread: 80, speed: 280, size: 4 }); },
  chvRuneDraw(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 70, n: 14, color: '120,240,160' }); },
  chvRuneFx(F, view) { const h = chvHand(view); Effects.spawn('chvRune', { p: [h[0] + F.face * 30, h[1] - 10], r: 52, face: F.face, life: 0.3 }); },
  chvLeafStepFx(F, view) { const p = chvFoot(view, true); chvBits('leaf', p[0], -8, 8, { dir: F.face > 0 ? -150 : -30, spread: 60, speed: 260, size: 5 }); },
  chvThreadFx(F, view) { const h = chvHand(view); Effects.spawn('chvThread', { a: [h[0] - F.face * 90, h[1] + 6], b: [h[0] + F.face * 80, h[1] - 4], life: 0.24 }); },
  chvGroundTouch(F, view) { const h = chvHand(view); chvRing(h[0], 'leaf', 40, { n: 6, life: 0.4, size: 7 }); },
  chvBranchFx(F, view) { const h = chvHand(view); Effects.spawn('chvRoots', { xa: h[0] - F.face * 16, xb: h[0] + F.face * 30, h: 170, life: 0.45 }); chvBits('leaf', h[0], h[1] - 40, 6, { speed: 300, size: 5 }); },
  chvBootArc(F, view) { const p = view.S.hip; chvSlash({ p: p.slice(), r: 82, face: F.face, a0: 80, a1: -40, w: 10, kind: 'boot', life: 0.16 }); },
  chvMossFx(F, view) { const p = chvFoot(view); chvBits('leaf', p[0], -6, 7, { dir: F.face > 0 ? -20 : -160, spread: 40, speed: 360, size: 4 }); Particles.burst(PT.DUST, p[0], -4, 5, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 220, size: 10, life: 0.4, alpha: 0.3, grow: 1.4, drag: 4, rgb: [96, 120, 70] }); },
  chvLeafPuff(F, view) { const h = chvHand(view); chvBits('leaf', h[0], h[1], 6, { speed: 240, size: 4, spread: 360 }); },
  chvPageOpen(F, view) { Effects.spawn('chvPage', { follow: () => [lerp(view.S.hF[0], view.S.hB[0], 0.5), lerp(view.S.hF[1], view.S.hB[1], 0.5)], face: F.face, life: 0.35 }); },
  chvMoonGather(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.25, r: 80, n: 16, color: F.chvVar === 'e' ? '63,224,122' : '216,245,224' }); },
  chvRootRise(F) { chvBits('fork', F.x - F.face * 50, -8, 8, { dir: -90, spread: 70, speed: 380, size: 6 }); Camera.shake(4, 0.2); },
  // cada arco de raiz sai de trás dela, passa por cima da cabeça e crava entre 160 e 260 à frente
  chvRootArc(F) {
    const ecl = F.chvVar === 'e', far = F.chvVar === 'b' ? 300 : 230;
    Effects.spawn('chvRoots', { xa: F.x - F.face * 60, xb: F.x + F.face * far, h: 240, kind: ecl ? 'ecl' : '', life: 0.7 });
    chvBits('fork', F.x + F.face * far, -6, 6, { dir: -90, spread: 90, speed: 420, size: 6 }); Camera.shake(5, 0.2);
  },
  chvTideFx(F) { Effects.spawn('chvTide', { x: F.x + F.face * 60, face: F.face, h: 280, ecl: F.chvVar === 'e', life: 0.6 }); chvBits('leaf', F.x + F.face * 70, -20, 8, { dir: -90, spread: 50, speed: 520, size: 5 }); },
  chvTideCrashFx(F) { if (F.chvVar !== 'e') return false; Effects.spawn('chvTide', { x: F.x + F.face * 120, face: F.face, h: 300, ecl: true, crash: true, life: 0.55 }); Camera.shake(8, 0.25); return true; },
  chvWardChant(F, view) { const h = view.S.head; chvTag(h[0], h[1] - 60, 'Luna viridis, custodia aeternum', '207,232,212', 18, 1.3); Effects.spawn('chvRune', { follow: () => view.S.hF, r: 30, face: F.face, life: 0.5 }); },
  chvWardFx(F) { chvBits('glass', F.x, -60, 8, { speed: 120, size: 7, spread: 360, grav: -80, life: 0.5 }); Effects.spawn('ring', { p: [F.x, -2], r0: 10, r1: 80, squash: 0.2, w: 4, color: '150,235,175', life: 0.3 }); },
  chvPetalGather(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.2, r: 60, n: 12, color: '240,217,140' }); },
  chvPetalFx(F, view) { const h = chvHand(view); chvBits('petal', h[0], h[1], 5, { dir: F.face > 0 ? 30 : 150, spread: 40, speed: 260, size: 4 }); },
  chvKneelFx(F, view) { const h = chvHand(view); chvBits('leaf', h[0], -6, 6, { speed: 200, size: 4 }); },
  chvBloomFx(F) { if (F.chvHdMode === 'offer') return false; chvRing(F.x, 'lily', 120, { n: 16, life: 1.1, size: 11 }); chvBits('petal', F.x, -40, 12, { speed: 200, size: 5, grav: -60, life: 1.2 }); return true; },
  chvBellFx(F, view) { chvSlash({ p: view.S.hip.slice(), r: 70, face: -F.face, a0: 150, a1: -60, w: 14, kind: 'boot', life: 0.22 }); chvBits('shard', F.x, -60, 5, { speed: 260, size: 4, spread: 360 }); },
  chvStoneFx(F, view) { const p = chvFoot(view); chvRing(p[0], 'moon', 20, { n: 3, life: 0.4, size: 7 }); },
  chvFirefly(F, view) { const h = chvHand(view); chvBits('star', h[0], h[1], 6, { dir: -90, spread: 120, speed: 160, size: 3, life: 0.7 }); },
  chvShroomFx(F, view) { const h = chvHand(view); chvRing(h[0] + F.face * 30, 'shroom', 26, { n: 4, life: 0.5, size: 9 }); },
  chvCapeSwirl(F, view) { chvSlash({ p: view.S.neck.slice(), r: 60, face: -F.face, a0: 120, a1: -40, w: 12, kind: 'boot', life: 0.2 }); },
  chvHeelMoon(F, view) { const p = view.S.hip; chvSlash({ p: [p[0], p[1]], r: 70, face: F.face, a0: 100, a1: -80, w: 11, kind: 'moon', life: 0.2 }); },
  chvFeatherFx(F, view) { const h = chvHand(view); chvBits('leaf', h[0], h[1], 4, { dir: 90, spread: 40, speed: 200, size: 4 }); },
  chvVineWhip(F, view) { const h = chvHand(view); Effects.spawn('chvThread', { a: h.slice(), b: [h[0] + F.face * 140, h[1] + 10], life: 0.22 }); chvBits('leaf', h[0] + F.face * 120, h[1], 5, { speed: 220, size: 4 }); },
  chvLandRing(F) { chvRing(F.x, 'lily', 70, { n: 10, life: 0.6, size: 9 }); },

  // a cada quadro: folhas na corrida, a fumaça verde-negra da Herdeira, a entrada e a vitória
  'frame.hood'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    if (F.st === 'run' && t % 7 === 0) chvBits('leaf', F.x - F.face * 20, -10, 2, { dir: F.face > 0 ? -150 : -30, spread: 30, speed: 160, size: 4, life: 0.8 });
    if ((F.chvHeir || 0) > 0 && t % 5 === 0) Particles.burst(PT.SMOKE, F.x + Math.sin(t) * 30, -6, 1, { dir: -90, spread: 60, speed: 50, size: 26, life: 0.9, alpha: 0.35, grow: 1.6, drag: 1.5, rgb: [16, 40, 26] });
    if (F.anim === 'intro' && F.af === 88) { chvBits('leaf', view.S.hF[0], view.S.hF[1], 8, { speed: 200, size: 5, spread: 360 }); chvBits('petal', view.S.hB[0], view.S.hB[1], 8, { speed: 200, size: 5, spread: 360 }); }
    if (F.anim === 'victory' && F.af === 30) { chvRing(F.x, 'lily', 90, { n: 14, life: 2.4, size: 10 }); if (typeof FXD.chvMoons13 !== 'undefined') Effects.spawn('chvMoons13', { x: F.x, life: 3.6, layer: 'back' }); }
  },
  'land.hood'(F, view, e) { const v = e && e.v ? e.v : 600; if (view && view.extra && view.extra.land) view.extra.land(v); if (v > 900) chvBits('leaf', F.x, -6, 4, { speed: 200, size: 4 }); },
  // pulo duplo: pisa numa folha que aparece no ar
  'jump.hood'(F, view, e) { if (e && e.n >= 2) { chvBits('leaf', F.x, F.y - 4, 6, { dir: 90, spread: 120, speed: 160, size: 6 }); Sound.sfx('chvLeaf', 0.35, { pitch: 1.2 }); } },
  'dash.hood'(F) { chvBits('leaf', F.x - F.face * 20, -20, 5, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 260, size: 4 }); },
});

// ---------- eventos da mecânica ----------
const chvMedalPos = slot => { const v = chvViewOf(slot); const m = v && v.extra && v.extra.medal; return m && m.ready ? m.pts[m.pts.length - 1].slice() : v && v.S ? v.S.neck.slice() : [0, -140]; };
Object.assign(FXP.events, {
  chvEcho(e) { Sound.sfx('chvEcho', 0.9); chvBits('gold', e.px, e.py, 6, { speed: 160, size: 3, spread: 360, grav: -40 }); Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 50, w: 3, color: '240,217,140', life: 0.3 }); },
  chvEchoKeep(e) {
    Sound.sfx('chvEchoKeep', 0.9);
    Effects.spawn('chvEchoFly', { x: e.px, y: e.py, scene: e.id % 5, to: () => chvMedalPos(e.slot), life: 0.6 });
    const v = chvViewOf(e.slot); if (v && v.S) chvTag(v.S.head[0], v.S.head[1] - 50, `LEMBRANÇA ${e.frag}/5`, '240,217,140', 20, 1);
  },
  chvEchoBreak(e) {
    Sound.sfx('chvEchoBreak', 1);
    Effects.spawn('chvEchoFade', { x: e.px, y: e.py, scene: e.id % 5, life: 0.5 });
    chvBits('gold', e.px, e.py, 14, { speed: 420, size: 5, spread: 360 });
    Camera.shake(4, 0.15);
  },
  chvMark(e) { Effects.spawn('chvConst', { x: e.px, y: e.py, n: e.n, life: 0.5 }); Sound.sfx('chvLily', 0.4, { pitch: 1.4 }); },
  chvMarksSpent(e, G) { const D = G.M.fighters[e.target]; chvBits('star', D.x, D.y - 196, 3 * e.n, { speed: 300, size: 5, spread: 360, life: 0.5 }); },
  chvHeal(e, G) { const F = G.M.fighters[e.slot]; if (e.n >= 3 || G.M.frame % 6 === 0) chvBits('leaf', F.x, F.y - 80, 2, { dir: -90, spread: 90, speed: 120, size: 4, grav: -100 }); },
  chvBloom(e, G) { const v = G.views[e.slot]; Sound.sfx('chvBloom', 0.7); chvTag(v.S.head[0], v.S.head[1] - 60, 'FLORAÇÃO', '240,217,140', 26, 1); chvBits('petal', v.S.neck[0], v.S.neck[1], 12, { speed: 280, size: 5, spread: 360 }); },
  chvOfferStart(e, G) {
    const F = G.M.fighters[e.slot];
    // as raízes da Árvore Primordial entram pela terra em volta dela (fx/hood-extra.js)
    for (const half of ['back', 'front']) Effects.spawn('chvOfferRoots', { x: F.x, face: F.face, half, layer: half, life: 1.1 });
    Sound.sfx('chvOffer', 0.9);
  },
  chvOffer(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    chvTag(F.x, F.y - 260, 'LUA NEGRA', '160,255,190', 30, 1.4);
    Effects.spawn('chvOfferMoons', { at: () => (v.S ? [v.S.neck[0] - F.face * 10, v.S.neck[1] - 26] : [F.x, -150]), x: F.x, y: -150, life: 0.9, layer: 'back' });
    ScreenFX.doFlash(0.3, '10,30,18'); Camera.shake(10, 0.4);
    if (chvK4()) Kairos.grade({ sat: 0.7, tint: [0.8, 1.06, 0.86], contrast: 1.15 }, 1.6, 0.8);
  },
  chvHeirStart(e, G) { const F = G.M.fighters[e.slot]; chvTag(F.x, F.y - 250, 'HERDEIRA DO ECLIPSE', '127,240,166', 30, 1.6); Sound.sfx('chvXMoon', 0.5); },
  chvHeirEnd(e) { Sound.sfx('chvXFinal', 0.6); void e; },
  chvSteady(e, G) { const F = G.M.fighters[e.slot]; chvTag(F.x, F.y - 230, 'o medalhão se acalma', '207,232,212', 16, 1); },
  // o medalhão recusa o golpe fatal: a ampulheta de Néria para no último grão e a voz da avó
  chvMedal(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('chvMedal', 1);
    Present.slow(G, 0.25, 0.9);
    ScreenFX.doFlash(0.4, '240,217,140');
    Effects.spawn('chvHourglass', { x: F.x - F.face * 70, y: F.y - 130, s: 0.6, life: 1.8, layer: 'front' });
    chvTag(F.x, F.y - 215, 'Não tenha medo, minha pequena Lua.', '240,217,140', 18, 2.4);
    if (chvK4()) Kairos.grade({ sat: 0.5, tint: [1.1, 1.0, 0.82], contrast: 1.05 }, 1.6, 0.9);
  },
  chvDomeUp(e) { chvBits('glass', e.px, -80, 10, { speed: 100, size: 7, spread: 360, grav: -60, life: 0.5 }); },
  chvDomeHit(e) {
    Sound.sfx(e.hp / (e.max || 80) < 0.4 ? 'chvWardCrack' : 'chvWardHit', 0.8);
    chvBits('glass', e.px, e.py, 4, { speed: 260, size: 6, spread: 200, dir: -90 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 50, w: 3, color: '150,235,175', life: 0.2 });
  },
  chvDomeBreak(e) { Sound.sfx('chvWardCrack', 1); chvBits('glass', e.px, -60, 18, { speed: 460, size: 8, spread: 300, dir: -90 }); Camera.shake(6, 0.25); },
  chvDomeEnd(e) { chvBits('glass', e.px, -60, 8, { speed: 120, size: 6, spread: 360, grav: -100, life: 0.5 }); },
  chvRootFree(e) { chvBits('fork', e.px, -10, 6, { speed: 380, size: 5 }); Sound.sfx('chvRoot', 0.4, { pitch: 1.3 }); },
  chvBladeEnd(e) { chvBits('shard', e.px, e.py, 6, { speed: 220, size: 4, spread: 360 }); },
  chvPetalLand(e) { chvBits(e.v === 'e' ? 'chip' : 'petal', e.px, -6, 4, { speed: 160, size: 4 }); },
  chvStepArrive(e) {
    Sound.sfx('chvLeafStep', 0.8);
    chvBits(e.v === 'e' ? 'chip' : 'leaf', e.x0, -90, 14, { speed: 320, size: 6, spread: 360 });
    chvBits('leaf', e.x1, -90, 10, { speed: 220, size: 5, spread: 360, stagger: 0.1 });
    if (e.v === 'b') chvRing(e.x1, 'lily', 100, { n: 12, life: 0.8 });
  },
});
// a ampulheta de Néria parada no último grão (o medalhão)
FXD.chvHourglass = {
  layer: 'front', life: 1.8,
  draw(ctx, e, age) {
    const k = age / e.life, s = Ease.o(Math.min(1, age * 5)) * (e.s || 1), x = e.x, y = e.y;
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.75) / 0.25, 0, 1); ctx.lineJoin = 'round';
    ctx.translate(x, y); ctx.scale(s, s);
    chvShape(ctx, [[-26, -44], [26, -44], [4, -2], [26, 44], [-26, 44], [-4, -2]], 'rgba(220,240,226,0.7)', CHV_INK, 2.6);
    chvShape(ctx, [[-14, 30], [14, 30], [20, 40], [-20, 40]], CHV_FX.gold, CHV_FX.goldLo, 1.2);
    ctx.fillStyle = CHV_FX.gold; circle(ctx, 0, -6, 2.6); ctx.fill();
    for (const yy of [-48, 48]) chvShape(ctx, [[-32, yy - 4], [32, yy - 4], [32, yy + 4], [-32, yy + 4]], '#4a2e18', CHV_INK, 1.6);
    ctx.restore();
  },
};
