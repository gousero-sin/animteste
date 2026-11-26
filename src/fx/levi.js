// The Ocean Dawn — Tiamara, a Voz do Leviatã: impactos, o Leviatã no palco, os projéteis do palco e os eventos da
// mecânica. Linguagem: ÁGUA QUE ESTOURA (coroa de gotas, anel de espuma, véu que sobe e cai), MADEIRA E CONCHA (o toc
// seco com lascas claras, as conchas que tilintam) e a LUZ VERDE-ÁGUA das escamas. O Leviatã é desenhado aqui em duas
// camadas fixas por lutador: atrás da luta, o corpo fora d'água e, embaixo do chão, a sombra, a esteira e a barbatana
// (sempre à vista dos dois jogadores). A esteira FERVE onde a Mordida vai sair (o aviso de 14 quadros). Combos fluidos em
// fx/levi-combo.js; o supremo em fx/levi-cine.js.
'use strict';

const lvtK4 = () => typeof Kairos !== 'undefined';
const LVT_WATER_ARR = [200, 242, 232], LVT_FOAM_ARR = [255, 255, 255], LVT_BONE_ARR = [239, 230, 210], LVT_SEA_ARR = [31, 90, 90];
const LVT_FOAM_RGB = '255,255,255', LVT_WATER_RGB = '200,242,232', LVT_SCALE_RGB = '127,209,193';
// a escama do Kairos: meia-lua chata e grossa (as que voam no estouro da Mordida e no supremo)
if (lvtK4()) {
  Kairos.defineKind('lvtScale', T => {
    const s = new T.Shape(); s.moveTo(-0.6, 0); s.absarc(0, 0, 0.6, Math.PI, 0, true); s.lineTo(0.6, 0); s.quadraticCurveTo(0, 0.35, -0.6, 0);
    return new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
  });
}

Object.assign(PROJ_SFX, { lvtBite: 'lvtWarn', lvtArc: 'lvtArc', lvtTail: 'lvtTail', lvtSpit: 'lvtSpit', lvtHead: 'lvtBite', lvtRide: 'lvtWake' });
Object.assign(MVFX_SFX, {
  lvtShake: ['lvtRattle', 0.35], lvtCallFx: ['lvtCall', 0.5], lvtStampFx: ['lvtTap', 0.6], lvtPointFx: ['lvtCall', 0.4], lvtStepFx: ['lvtWake', 0.3],
  lvtScrape: ['lvtTap', 0.3], lvtSleeveFx: ['lvtRattle', 0.5], lvtDropFx: ['lvtStaff', 0.4], lvtXCallFx: ['lvtXSing', 0.5],
});
Object.assign(ELEMENT_SFX, { lvtBite: 'lvtBite', lvtTail: 'lvtTail', lvtCoil: 'lvtXRing', lvtXHit: 'lvtXSpit' });

// ---------- peças ----------
// coroa d'água: gotas que sobem em leque e caem, com um anel de espuma no pé
FXD.lvtCrown = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 12, R = e.r || 60;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.08 + 0.84 * (i / (n - 1))) + (rr() - 0.5) * 0.2, v = R * (2.2 + rr() * 1.4);
      const x = e.x + Math.cos(a) * v * k * (e.dir ? 1 : 1) * -1, y = (e.y || 0) - Math.sin(a) * v * k + 900 * k * k * 0.6;
      ctx.fillStyle = i % 3 ? `rgba(${LVT_WATER_RGB},0.95)` : '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, Math.min(y, 0), 4 + rr() * 3, 6 + rr() * 4, a, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * (1 - k);
    ctx.beginPath(); ctx.ellipse(e.x, (e.y || 0) + 1, R * (0.6 + k * 1.2), 5 + k * 6, 0, 0, TAU); ctx.stroke();
  },
};
// véu d'água: uma parede fina que sobe e cai (a coluna da Mordida, o jato, o rompimento dos combos)
FXD.lvtVeil = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, h = (e.h || 300) * Ease.o(Math.min(1, k * 2.4)) * (1 - Math.max(0, k - 0.55) * 1.4), w = (e.w || 80) * (1 + k * 0.5);
    if (h <= 2) return;
    ctx.globalAlpha = 0.75 * (1 - k * 0.7);
    const g = ctx.createLinearGradient(0, -h, 0, 0);
    g.addColorStop(0, `rgba(${LVT_FOAM_RGB},0)`); g.addColorStop(0.25, `rgba(${LVT_WATER_RGB},0.55)`); g.addColorStop(1, `rgba(${LVT_SCALE_RGB},0.25)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(e.x - w, 0);
    for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(e.x - w + 2 * w * u, -h * (0.82 + 0.18 * Math.sin(u * 9 + age * 20))); }
    ctx.lineTo(e.x + w, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    for (const u of [-0.5, 0.1, 0.6]) { poly(ctx, [[e.x + w * u, -4], [e.x + w * u * 1.2, -h * 0.75]]); ctx.stroke(); }
  },
};
// texto no mundo (SOZINHA, A SERPENTE VOLTOU, a ordem da Rédea)
FXD.lvtTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    // o texto sobe ondulando, como bolha
    const dx = Math.sin(k * 9) * 4;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = LVT_INK; ctx.strokeText(e.text, x + dx, y - k * 22);
    ctx.fillStyle = e.color || LVT_SCALE_HI; ctx.fillText(e.text, x + dx, y - k * 22);
  },
};
// anel achatado no chão (espuma)
FXD.lvtFoamRing = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 100) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, 3); ctx.scale(1, 0.16);
    ctx.lineWidth = (e.w || 6) * (1 - k * 0.5); ctx.strokeStyle = LVT_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.55; ctx.strokeStyle = '#ffffff'; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// Chamar para Perto: o anel que fecha onde a serpente vai reaparecer, 260 atrás da Tiamara AGORA (segue o passo dela,
// como a volta da simulação, que é calculada no fim do mergulho)
FXD.lvtCallMark = {
  layer: 'back', life: 0.83,
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M && M.fighters ? M.fighters[e.slot] : null;
    const x = F ? clamp(F.x - (F.face || 1) * e.back, -900, 900) : e.x0, k = clamp(age / e.life, 0, 1);
    const r = lerp(140, 24, Ease.io(k)), pulse = 0.5 + 0.5 * Math.sin(age * 22);
    ctx.globalAlpha = 0.55 + 0.45 * k;
    ctx.translate(x, 3); ctx.scale(1, 0.16);
    ctx.lineWidth = 5; ctx.strokeStyle = LVT_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#ffffff'; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.globalAlpha *= 0.4 + 0.4 * pulse; ctx.fillStyle = `rgba(${LVT_WATER_RGB},0.6)`; circle(ctx, 0, 0, r * 0.6); ctx.fill();
  },
};
// arco claro de cajado (o rastro da ponta de conchas)
FXD.lvtSwish = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${LVT_SCALE_RGB},0.8)`; ctx.lineWidth = 10 * (1 - k);
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, e.a0, e.a1, e.ccw); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3 * (1 - k);
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, lerp(e.a0, e.a1, 0.4), e.a1, e.ccw); ctx.stroke();
  },
};

// ---------- o Leviatã no palco (uma camada fixa por lutador) ----------
FXD.lvtSea = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M ? M.fighters[e.slot] : null, view = typeof G !== 'undefined' && G && G.views ? G.views[e.slot] : null;
    if (!F || F.char !== 'levi' || !view || !view.extra || !view.extra.serp) { e.life = age; return; }
    const ex = view.extra, sp = ex.serp, pal = lvtSerpPal(F, M), a = sp.alpha;
    lvtDrawUnder(ctx, sp, pal, a, age);
    // a esteira que ferve: o aviso da Mordida, no ponto exato onde ela vai subir
    if (F.lvtUpK === 'bite' && F.lvtUpN - F.lvtUpT < 15) lvtBoil(ctx, F.lvtUpX, (F.lvtUpN - F.lvtUpT) / 14, age);
    lvtDrawBody(ctx, sp, pal, a, age, 1, ex.cross);
  },
};
// a água fervendo: anéis de espuma que apertam, bolhas que estouram, uma mancha escura que sobe
function lvtBoil(ctx, x, k, time) {
  ctx.save();
  ctx.globalAlpha = 0.35 + k * 0.5; ctx.fillStyle = LVT_INK;
  ctx.beginPath(); ctx.ellipse(x, 6, 40 + k * 14, 7, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const u = ((time * 2.4 + i / 3) % 1), r = lerp(90, 20, u);
    ctx.globalAlpha = (0.4 + k * 0.6) * (1 - u); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(x, 3, r, r * 0.16, 0, 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 9; i++) {
    const u = ((time * (2 + i * 0.3) + i * 0.17) % 1), bx = x + Math.sin(i * 2.7) * (20 + 18 * k), by = -u * (24 + 40 * k);
    ctx.globalAlpha = (1 - u) * (0.5 + k * 0.5); circle(ctx, bx, by, 2 + (i % 3) * 1.4); ctx.fill();
  }
  ctx.restore();
}

// ---------- ajudas ----------
function lvtDrops(x, y, n, speed = 380, dir = -90, spread = 120) {
  Particles.burst(PT.SHARD, x, y, n, { dir, spread, speed, size: 4, life: 0.7, drag: 0.4, grav: 1500, spin: 0, rgb: LVT_WATER_ARR });
}
function lvtFoam(x, y, n = 6, speed = 200) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 160, speed, size: 12, flat: 0.35, rise: 6, life: 0.55, alpha: 0.45, grow: 1.5, drag: 3.6, rgb: LVT_FOAM_ARR });
}
function lvtSparkle(x, y, n = 5, rgb = [190, 240, 230]) {
  Particles.burst(PT.STREAK, x, y, n, { spread: 360, speed: 380, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb });
}
function lvtSplinters(x, y, n = 4, dir = 1) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir: dir > 0 ? -30 : 210, spread: 90, speed: 360, size: 3, life: 0.6, drag: 0.5, grav: 1400, spin: 16, rgb: LVT_BONE_ARR });
}
const lvtTipOf = (view, F) => (view && view.S && view.S.tip ? view.S.tip.slice() : [F.x + F.face * 90, -120]);
const lvtHandOf = (view, F) => (view && view.S && view.S.hB ? view.S.hB.slice() : [F.x, -140]);
const lvtTag = (x, y, text, color, size = 24) => Effects.spawn('lvtTag', { p: [x, y], text, color, size, life: 1 });
// um estouro d'água na altura x (a serpente rompendo o chão)
function lvtBurst(x, k = 1, h = 300) {
  Effects.spawn('lvtCrown', { x, y: 0, r: 46 * k, n: Math.round(10 + 6 * k), life: 0.6 });
  Effects.spawn('lvtVeil', { x, w: 50 * k, h: h * k, life: 0.5 });
  Effects.spawn('lvtFoamRing', { x, r1: 120 * k, w: 6, life: 0.4 });
  lvtDrops(x, -20, Math.round(6 * k), 520 * k);
  if (lvtK4()) { Kairos.debris('drop', x, -30, Math.round(2 + 2 * k), { speed: 600 * k, size: 7, spread: 80, dir: -90, color: 0xc8f2e8, life: 1 }); Kairos.wave(x, -60, { amp: 8 + k * 6, r: 200 * k, life: 0.3 }); }
}

// ---------- impactos ----------
function lvtHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('ring', { p: [x, y], r0: 6, r1: 50 * s, w: 3, color: LVT_WATER_RGB, life: 0.16 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  lvtDrops(x, y, Math.round(2 + s * 3), 300 * s, dir > 0 ? -40 : -140, 100);
  // fim de combo fluido: dois quadros em verde-mar e espuma, a câmera bate
  if (big >= 2) {
    if (lvtK4()) { Kairos.impactFrame(2, { ink: [6, 30, 32], paper: [200, 242, 232] }); Kairos.shot('slam', { dir }); }
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // toc de madeira: lascas claras e duas gotas
  lvtTap: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big); lvtSplinters(x, y, 3, dir); Effects.spawn('impact', { p: [x, y], size: 30, spikes: 6, color: '239,230,210', life: 0.14 }); },
  // o chocalho: as conchas tilintam (faíscas claras) e espirra água
  lvtShell: (x, y, dir, big, dmg) => {
    lvtHitCore(x, y, dir, dmg, 1 + big * 0.3, big);
    lvtSparkle(x, y, 6 + big * 3, [255, 240, 225]);
    Effects.spawn('lvtSwish', { x, y, r: 44, a0: -2.4, a1: -0.3, ccw: false, life: 0.16 });
  },
  // o cajado de duas mãos: o toc cheio, lascas e a onda curta
  lvtStaffFx: (x, y, dir, big, dmg) => {
    lvtHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    lvtSplinters(x, y, 6, dir);
    Effects.spawn('impact', { p: [x, y], size: 54, spikes: 8, color: '239,230,210', life: 0.18 });
    if (lvtK4() && big) Kairos.wave(x, y, { amp: 10, r: 180, life: 0.25 });
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // água: a coroa pequena no ponto
  lvtSplash: (x, y, dir, big, dmg) => {
    lvtHitCore(x, y, dir, dmg, 1 + big * 0.3, big);
    Effects.spawn('lvtCrown', { x, y: Math.min(0, y + 40), r: 30, n: 8, life: 0.45 });
  },
  // a mordida: a boca que fecha de frente (as duas arcadas com dentes) e o estouro
  lvtBite: (x, y, dir, big, dmg) => {
    lvtHitCore(x, y, dir, dmg, 1.3 + big * 0.3, big);
    Effects.spawn('lvtJaws', { p: [x, y], dir: dir || 1, size: 60 + big * 16, life: 0.26 });
    lvtDrops(x, y, 8, 560);
    if (lvtK4()) { Kairos.debris('lvtScale', x, y, 2 + big, { speed: 520, size: 9, spread: 260, color: 0xbfeee6, life: 1.1 }); Kairos.light(x, y, [190, 240, 230], 260, 0.25, 0.6); }
    Camera.shake(6 + big * 3, 0.22);
  },
  // a cauda: o chicote d'água rente ao chão
  lvtTail: (x, y, dir, big, dmg) => {
    lvtHitCore(x, y, dir, dmg, 1.1 + big * 0.3, big);
    Particles.burst(PT.SHARD, x, Math.min(-10, y + 30), 10, { dir: dir > 0 ? -20 : 200, spread: 50, speed: 640, size: 4, life: 0.6, drag: 0.6, grav: 1400, rgb: LVT_WATER_ARR });
    Effects.spawn('lvtFoamRing', { x, r1: 90, w: 5, life: 0.35 });
  },
  // o jato: gotas para o alto
  lvtSpitFx: (x, y, dir, big, dmg) => { lvtHitCore(x, y, dir, dmg, 1 + big * 0.3, big); lvtDrops(x, y, 10, 760, -90, 30); },
  // o anel do corpo apertando: um aro de escamas em volta do ponto
  lvtCoil: (x, y, dir, big, dmg) => {
    lvtHitCore(x, y, dir, dmg, 1.1 + big * 0.3, big);
    Effects.spawn('ring', { p: [x, y], r0: 120, r1: 40, w: 8, squash: 0.45, color: LVT_SCALE_RGB, life: 0.22 });
    lvtSparkle(x, y, 5);
  },
});
// as mandíbulas que fecham no ponto do acerto, vistas de frente: a arcada de cima (escama) e a de baixo (barriga), cada
// uma uma meia-lua grossa com os dentes curvos virados para dentro, fechando sobre o corpo do rival. Sem olho nem
// focinho: a cabeça é a da coluna (ou a boca no chão); aqui só a boca que morde, para não ler como uma segunda serpente
function lvtJawArc(ctx, W, H, T, pal, top) {
  const sy = top ? -1 : 1;
  // a gengiva: meia-lua de (−W, 0) a (W, 0), com a beira de dentro a H do centro e a de fora a H + T
  ctx.beginPath();
  ctx.moveTo(-W, 0); ctx.quadraticCurveTo(0, sy * (H + T) * 2, W, 0);
  ctx.quadraticCurveTo(W * 0.82, sy * T * 0.3, W * 0.78, sy * T * 0.12);
  ctx.quadraticCurveTo(0, sy * H * 2, -W * 0.78, sy * T * 0.12);
  ctx.quadraticCurveTo(-W * 0.82, sy * T * 0.3, -W, 0);
  ctx.closePath();
  ctx.fillStyle = top ? pal.base : pal.belly; ctx.fill();
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.4; ctx.stroke();
  // as escamas de luz na arcada de cima
  if (top) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.6;
    for (const u of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.arc(W * u, -(H + T * 0.55) * (1 - u * u * 0.7), T * 0.28, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  }
  // os dentes na beira de dentro, curvos para o centro, maiores nos cantos (as presas)
  ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 7; i++) {
    const u = -0.72 + i * 0.24, x = W * u, edge = sy * H * (1 - u * u) + sy * T * 0.12 * u * u;
    const big = i === 0 || i === 6, L = (big ? 0.95 : 0.6) * T, w = (big ? 0.3 : 0.22) * T;
    ctx.beginPath(); ctx.moveTo(x - w, edge); ctx.quadraticCurveTo(x - w * 0.2, edge - sy * L * 0.6, x + u * w, edge - sy * L); ctx.lineTo(x + w, edge); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
}
FXD.lvtJaws = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), close = Ease.o(Math.min(1, k * 2.4));
    const W = e.size * 1.05, T = e.size * 0.2, H = e.size * 0.7 * (1 - close) + 3, pal = CHAR_DEFS.levi.look.serp;
    ctx.save();
    ctx.globalAlpha = 1 - Math.max(0, k - 0.55) / 0.45;
    ctx.lineJoin = 'round';
    ctx.translate(x, y); ctx.scale(1, 0.85);
    // a sombra da garganta só na beira (o corpo do rival continua à vista dentro da boca)
    if (H > 6) { ctx.strokeStyle = 'rgba(13,43,45,0.45)'; ctx.lineWidth = T * 0.6; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.78, H * 0.9, 0, 0, TAU); ctx.stroke(); }
    lvtJawArc(ctx, W, H, T, pal, false);
    lvtJawArc(ctx, W, H, T, pal, true);
    // o estalo: uma risca branca onde os dentes se encontram
    if (close > 0.85) { ctx.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-W * 1.15, 0); ctx.lineTo(W * 1.15, 0); ctx.stroke(); }
    ctx.restore();
  },
};

// ---------- projéteis do palco (o corpo é desenhado pela camada do Leviatã; aqui, a água em volta) ----------
PROJ.lvtBite.draw = (ctx, P) => {
  if (P.t < 15) return;
  const k = clamp((P.t - 15) / 8, 0, 1);
  ctx.globalAlpha = 0.55 * (1 - Math.max(0, (P.t - 30) / 14));
  ctx.fillStyle = `rgba(${LVT_WATER_RGB},0.5)`;
  ctx.beginPath(); ctx.ellipse(P.x, 0, 70 + k * 20, 10, 0, 0, TAU); ctx.fill();
};
PROJ.lvtArc.draw = (ctx, P, x, y) => {
  ctx.globalAlpha = 0.8; ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) { const s = Math.sin(P.t * 1.3 + i * 2.1); circle(ctx, x - (P.face || 1) * (20 + i * 16), y + 30 + s * 10 + i * 6, 3.4 - i * 0.4); ctx.fill(); }
};
PROJ.lvtRide.draw = (ctx, P) => { ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(P.x, 1, 48, 6, 0, 0, TAU); ctx.fill(); };
PROJ.lvtTail.draw = (ctx, P) => {
  if (P.t > 14) return;
  const k = P.t / 14;
  ctx.globalAlpha = 0.7 * (1 - k); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(P.x, -20, 200 * Ease.o(k), 50 * Ease.o(k), 0, Math.PI, TAU); ctx.stroke();
};
// o jato: coluna fina de água branca do chão até 600, que se desfaz em gotas
PROJ.lvtSpit.draw = (ctx, P) => {
  if (P.t < 6) return;
  const k = clamp((P.t - 6) / 4, 0, 1), fade = 1 - clamp((P.t - 14) / 12, 0, 1), h = 600 * Ease.o(k);
  ctx.save(); ctx.globalAlpha = fade;
  const g = ctx.createLinearGradient(0, -h, 0, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.1)'); g.addColorStop(0.2, 'rgba(255,255,255,0.9)'); g.addColorStop(1, `rgba(${LVT_WATER_RGB},0.8)`);
  ctx.fillStyle = g; ctx.fillRect(P.x - 14, -h, 28, h);
  ctx.strokeStyle = LVT_INK; ctx.lineWidth = 2; ctx.strokeRect(P.x - 14, -h, 28, h);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i++) { const u = ((P.t * 0.11 + i * 0.13) % 1); circle(ctx, P.x + Math.sin(i * 4.3) * 22, -h * u, 3); ctx.fill(); }
  ctx.restore();
};
PROJ.lvtHead.draw = (ctx, P) => { if (P.t > 8) return; ctx.globalAlpha = 0.7; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(P.x, 1, 60, 8, 0, 0, TAU); ctx.fill(); };

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: garante a camada do Leviatã; borrifo na esteira quando ele nada raso; bolhas na esteira que ferve
  'frame.levi'(F, view) {
    if (!view) return;
    if (!view.lvtSea || !Effects.list.includes(view.lvtSea)) view.lvtSea = Effects.spawn('lvtSea', { slot: F.slot, life: 1e9 });
    const ex = view.extra;
    if (!ex || !ex.serp || !ex.serp.ready) return;
    const sp = ex.serp, h = sp.pts[0], t = ex.t;
    if (sp.alpha > 0.5 && h[1] > 0 && h[1] < 90 && t % 9 === 0) lvtFoam(h[0], -2, 1, 120);
    if (F.lvtUpK === 'bite' && F.lvtUpN - F.lvtUpT < 14 && t % 3 === 0) lvtDrops(F.lvtUpX + Math.sin(t) * 30, -4, 1, 260, -90, 40);
    for (const [x] of ex.cross) if (t % 4 === 0) lvtDrops(x, -6, 1, 300, -90, 70);
    if (F.anim === 'intro' && F.af === 46) { ex.shake(1.2); Sound.sfx('lvtCall', 0.6); }
    if (F.anim === 'intro' && F.af === 116) { lvtBurst(F.lvtX !== undefined ? F.lvtX : F.x - F.face * 90, 0.6, 200); Sound.sfx('lvtWake', 0.7); }
    if (F.anim === 'victory' && F.af === 30) Sound.sfx('lvtXSing', 0.45);
  },
  'land.levi'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) { lvtFoam(F.x, -3, 4, 200); Effects.spawn('lvtFoamRing', { x: F.x, r1: 70, w: 4, life: 0.3 }); }
  },
  'jump.levi'(F, view) { Effects.spawn('lvtFoamRing', { x: F.x, r1: 56, w: 3, life: 0.25 }); if (view && view.extra) view.extra.shake(0.6); },
  'dash.levi'(F, view) { lvtFoam(F.x - F.face * 20, -3, 3, 180); if (view && view.extra) view.extra.shake(0.5); },
  lvtTapFx(F, view) { const p = lvtTipOf(view, F); Effects.spawn('ring', { p, r0: 26, r1: 4, w: 2, color: LVT_WATER_RGB, life: 0.1 }); },
  lvtShake(F, view) { if (view && view.extra) view.extra.shake(1); },
  lvtArcFx(F, view) { const S = view.S, c = S.sh || S.hF; Effects.spawn('lvtSwish', { x: c[0], y: c[1], r: 96, a0: F.face > 0 ? -2.3 : -0.8, a1: F.face > 0 ? 0.5 : -3.6, ccw: F.face < 0, life: 0.16 }); },
  lvtSmashFx(F, view) {
    const p = lvtTipOf(view, F);
    Effects.spawn('lvtSwish', { x: view.S.sh[0], y: view.S.sh[1], r: 120, a0: F.face > 0 ? -2.6 : -0.5, a1: F.face > 0 ? 0.6 : -3.8, ccw: F.face < 0, life: 0.18 });
    lvtDrops(p[0], p[1], 5, 400);
    if (view.extra) view.extra.shake(1.4);
  },
  lvtStepFx(F) { lvtFoam(F.x - F.face * 10, -3, 3, 160); },
  lvtThrustFx(F, view) { const p = lvtTipOf(view, F); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.25 }); lvtDrops(p[0], p[1], 4, 420, F.face > 0 ? -10 : 190, 40); if (view.extra) view.extra.shake(1); },
  lvtScrape(F, view) { const p = lvtTipOf(view, F); lvtFoam(p[0], -3, 3, 140); },
  lvtLiftFx(F, view) { const p = lvtTipOf(view, F); Effects.spawn('lvtSwish', { x: view.S.sh[0], y: view.S.sh[1], r: 90, a0: F.face > 0 ? 0.9 : 2.2, a1: F.face > 0 ? -1.6 : -1.5, ccw: F.face > 0, life: 0.16 }); lvtDrops(p[0], p[1], 4, 500, -90, 50); },
  lvtRobeFx(F, view) { for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, F.face * 700, -300); },
  lvtSweepFx(F) { const x = F.x + F.face * 70; lvtFoam(x, -3, 6, 260); Effects.spawn('lvtFoamRing', { x, r1: 90, w: 5, life: 0.3 }); },
  // chamar: o cajado no chão, a onda de espuma sai dos pés e corre até onde a serpente está
  lvtCallFx(F, view) {
    if (view.extra) { view.extra.shake(1.5); view.extra.pulse = 1; }
    Effects.spawn('lvtFoamRing', { x: F.x + F.face * 26, r1: 120, w: 6, life: 0.4 });
    const h = lvtHandOf(view, F);
    Effects.spawn('ring', { p: h, r0: 8, r1: 60, w: 3, color: LVT_SCALE_RGB, life: 0.25 });
    lvtSparkle(h[0], h[1], 5);
  },
  lvtPointFx(F, view) { const h = lvtHandOf(view, F); Effects.spawn('ring', { p: h, r0: 50, r1: 6, w: 2, color: LVT_SCALE_RGB, life: 0.2 }); if (view.extra) view.extra.pulse = 1; },
  lvtStampFx(F, view) { if (view.extra) view.extra.shake(1.2); Effects.spawn('lvtFoamRing', { x: F.x + F.face * 26, r1: 80, w: 5, life: 0.35 }); lvtFoam(F.x + F.face * 26, -3, 3, 150); },
  lvtFloorFx(F, view) { const p = lvtTipOf(view, F); Effects.spawn('lvtCrown', { x: p[0], y: 0, r: 22, n: 7, life: 0.4 }); },
  lvtSleeveFx(F, view) { for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, -F.face * 900, -500); if (view.extra) view.extra.shake(1.2); },
  lvtDropFx(F, view) { const p = lvtTipOf(view, F); Effects.spawn('speedlines', { dir: 0, life: 0.16, n: 5, alpha: 0.2 }); lvtDrops(p[0], p[1], 3, 300, -90, 60); },
  lvtCrownFx(F) { lvtBurst(F.x + F.face * 20, 0.55, 140); Camera.shake(7, 0.22); Sound.sfx('lvtWake', 0.8); },
  lvtStompFx(F) { lvtFoam(F.x, -3, 5, 220); Effects.spawn('lvtFoamRing', { x: F.x, r1: 80, w: 4, life: 0.3 }); Sound.sfx('lvtTap', 0.6); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  lvtWarn(e) { Effects.spawn('lvtFoamRing', { x: e.px, r0: 120, r1: 30, w: 5, life: 0.25 }); },
  lvtTurn(e) { lvtFoam(e.px, -3, 3, 160); },
  lvtSink(e) { Effects.spawn('lvtFoamRing', { x: e.px, r1: 110, w: 5, life: 0.4 }); lvtDrops(e.px, -10, 4, 300); Sound.sfx('lvtSink', 0.6); },
  // a Rédea: a ordem aparece em cima da serpente
  lvtRein(e, G) {
    const F = G.M.fighters[e.slot], txt = e.mode === 'fast' ? 'DEPRESSA' : e.mode === 'slow' ? 'DEVAGAR' : 'VOLTA';
    lvtTag(e.px, -120, txt, e.mode === 'fast' ? '#fff2a8' : e.mode === 'slow' ? '#9fd8ff' : '#c8f2e8', 22);
    Effects.spawn('lvtFoamRing', { x: e.px, r1: 140, w: 6, life: 0.45 });
    lvtFoam(e.px, -3, 5, 260);
    Sound.sfx('lvtRein', 0.8, { pitch: e.mode === 'fast' ? 1.4 : e.mode === 'slow' ? 0.7 : 1 });
    void F;
  },
  lvtReinEnd(e) { Effects.spawn('lvtFoamRing', { x: e.px, r1: 70, w: 3, life: 0.3 }); },
  lvtRide(e) { lvtBurst(e.px, 0.6, 220); Sound.sfx('lvtWake', 0.8); },
  // o anel de espuma marca onde ela vai voltar: segue a Tiamara (260 atrás dela) até a serpente reaparecer
  lvtCall(e) { lvtBurst(e.px, 0.5, 120); Effects.spawn('lvtCallMark', { slot: e.slot, back: e.back || 260, x0: e.to, life: (e.n || 50) / 60 }); Sound.sfx('lvtSink', 0.8); },
  lvtHome(e) { Effects.spawn('lvtFoamRing', { x: e.px, r1: 60, w: 3, life: 0.3 }); lvtFoam(e.px, -3, 2, 140); },
  lvtBack(e) { lvtBurst(e.px, 0.7, 200); Sound.sfx('lvtBack', 0.9); },
  lvtBounce(e) { lvtBurst(e.px, 0.8, 240); Sound.sfx('lvtBite', 0.7); },
  // ferida: sangue claro (espuma rosada), o grito e o aviso SOZINHA em cima dela
  lvtHurt(e, G) {
    const F = G.M.fighters[e.slot];
    Particles.burst(PT.SHARD, e.px, e.py, 14, { spread: 300, dir: -90, speed: 520, size: 5, life: 0.9, drag: 0.4, grav: 1400, rgb: [255, 190, 180] });
    lvtBurst(e.px, 0.9, 260);
    lvtTag(F.x, F.y - 250, 'SOZINHA', '#ff9a8a', 28);
    Sound.sfx('lvtHurt', 1); Sound.sfx('lvtAlone', 0.6);
    if (lvtK4()) { Kairos.debris('lvtScale', e.px, e.py, 5, { speed: 600, size: 10, spread: 300, color: 0xbfeee6, life: 1.4 }); Kairos.chroma(0.3, 0.2); }
    Camera.shake(8, 0.3);
  },
  lvtReturn(e, G) {
    const F = G.M.fighters[e.slot];
    lvtBurst(e.px, 0.8, 220);
    lvtTag(F.x, F.y - 240, 'A SERPENTE VOLTOU', '#bfeee6', 22);
    Sound.sfx('lvtReturn', 0.9);
  },
  // recusa: o chocalho sem resposta (o motivo em cima dela)
  lvtNo(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    lvtTag(F.x, F.y - 230, e.why === 'hurt' ? 'SOZINHA' : e.why === 'dive' ? 'MERGULHANDO' : e.why === 'home' ? 'VOLTANDO' : 'ELA ESTÁ FORA', e.why === 'hurt' ? '#ff9a8a' : '#c8f2e8', 22);
    if (v && v.extra) v.extra.shake(0.6);
    Sound.sfx('lvtAlone', 0.5);
  },
});
