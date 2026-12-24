// Pujithy, o Eremita: impactos, efeitos dos golpes e os eventos da lanterna. Linguagem: o TRAÇO DE PINCEL (o cajado deixa
// no ar um crescente de tinta azul-petróleo com o fio de luz quente na borda de fora: a trilha da montanha riscada à
// noite), as LASCAS DE CEDRO (lasquinhas castanhas de contorno de tinta), as FOLHAS DE BAMBU (lâminas verdes que caem
// girando devagar: a varrida e o chão), a ESTRELA DE SEIS PONTAS (o clarão quente da lanterna, que abre as pontas no
// golpe que confirma) e a TERRA MOLHADA (pó baixo, verde-acinzentado). Sem sangue novo: a cor própria do impacto é o
// latão. Combos em fx/pujithy-combo.js, o supremo em fx/pujithy-cine.js, o piso da luz em fx/pujithy-extra.js.
'use strict';

const pjtK4 = () => typeof Kairos !== 'undefined';
const PJT_FX_INK = '#0f161a', PJT_FX_WARM = '255,214,140', PJT_FX_BRASS = '216,155,68', PJT_FX_TEAL = '23,72,82';
const PJT_FX_DUST = [120, 130, 118], PJT_FX_EARTH = [92, 84, 66];

Object.assign(MVFX_SFX, {
  pjtStepFx: ['pjtSandal', 0.12], pjtHandFx: ['pjtSwish', 0.18], pjtLiftFx: ['pjtSwish', 0.35], pjtStaffFx: ['pjtChain', 0.4], pjtDrawFx: ['pjtSwish', 0.3],
  pjtThrustFx: ['pjtSwish', 0.45], pjtSkyFx: ['pjtSwish', 0.4], pjtFootFx: ['pjtSwish', 0.2], pjtDustFx: ['pjtSandal', 0.2], pjtLeafFx: ['pjtSweep', 0.3],
  pjtTrailFx: ['pjtSwish', 0.5], pjtStarFx: ['pjtChain', 0.45], pjtHookFx: ['pjtChain', 0.55], pjtSetFx: ['pjtChime', 0.8], pjtCallFx: ['pjtChain', 0.5],
  pjtSawFx: ['pjtSwish', 0.45], pjtAnswerFx: ['pjtSwish', 0.5], pjtRootFx: ['pjtSweep', 0.5], pjtGateFx: ['pjtSwish', 0.4], pjtMoonFx: ['pjtSwish', 0.5],
  pjtDiveFx: ['pjtSwish', 0.45], pjtStoneFx: ['pjtStone', 0.5], pjtPlumbFx: ['pjtStone', 0.45], pjtPlantFx: ['pjtStone', 0.3],
});

// ---------- peças de efeito ----------
// o traço de pincel do cajado: um crescente de tinta (miolo azul-petróleo, borda de tinta) com o fio de luz quente por fora
FXD.pjtBrush = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || e.dir || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.7 - k * 0.25));
    const W = (e.w || 18) * (1 - k * 0.5), inner = [], outer = [], rr = rng(e.seed);
    for (let i = 0; i <= 16; i++) {
      const v = i / 16, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1)) * (0.85 + rr() * 0.3);
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${PJT_FX_TEAL},0.86)`; ctx.fill();
    ctx.strokeStyle = 'rgba(15,22,26,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(${PJT_FX_WARM},0.95)`; ctx.lineWidth = 2.2; poly(ctx, outer.slice(4)); ctx.stroke();
    // o pincel seco: fios soltos atrás do traço
    ctx.strokeStyle = 'rgba(15,22,26,0.55)'; ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) { const a = lerp(start, end, 0.1 + i * 0.12), r = R + (rr() - 0.5) * W * 1.6; ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), f > 0 ? a - 0.12 : Math.PI - a, f > 0 ? a : Math.PI - a + 0.12); ctx.stroke(); }
  },
};
// o risco reto da estocada: uma lança de tinta que afina, com a luz quente no miolo
FXD.pjtLine = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || e.dir || 1, L = (e.len || 160) * (0.6 + 0.4 * Ease.o(Math.min(1, k * 3))), W = (e.w || 9) * (1 - k);
    const ang = (e.ang || 0) * DEG, c = Math.cos(ang) * f, s = Math.sin(ang);
    const tail = [x - c * L, y - s * L], nx = -s * W, ny = c * W * f;
    ctx.globalAlpha = 1 - k;
    pjtDFill(ctx, [[x, y], [tail[0] + nx, tail[1] + ny], [tail[0] - nx, tail[1] - ny]], `rgba(${PJT_FX_TEAL},0.9)`, PJT_FX_INK, 1.4);
    ctx.strokeStyle = `rgba(${PJT_FX_WARM},0.9)`; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    poly(ctx, [[x - c * 6, y - s * 6], [x - c * L * 0.7, y - s * L * 0.7]]); ctx.stroke();
  },
};
// as lascas de cedro
FXD.pjtSplinters = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 7;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 150)) * DEG, sp = (e.speed || 420) * (0.4 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1400 * age * age), L = (e.size || 6) * (0.7 + rr() * 0.7);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rr() * TAU + age * (rr() - 0.5) * 24);
      pjtDFill(ctx, [[-L, -1], [L, -0.6], [L * 0.8, 1.2], [-L * 0.9, 1]], i % 3 ? '#7a4a2a' : '#a8714a', PJT_FX_INK, 1);
      ctx.restore();
    }
  },
};
// as folhas de bambu: lâminas finas que sobem com a varrida e caem girando devagar
FXD.pjtLeaves = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 6;
    for (let i = 0; i < n; i++) {
      const vx = (e.dir || (rr() < 0.5 ? -1 : 1)) * (60 + rr() * (e.speed || 220)), vy = -(160 + rr() * 260);
      const tt = Math.min(age, 0.35), x = e.x + vx * age * (1 - age * 0.3) + Math.sin(age * 5 + i) * 12, y = Math.min(-3, e.y + vy * tt + 900 * tt * tt + Math.max(0, age - 0.35) * 70);
      const rot = rr() * TAU + Math.sin(age * 4 + i * 1.7) * 1.2, L = 8 + rr() * 6;
      ctx.globalAlpha = (1 - k) * 0.95;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(0, -2.6, L, 0); ctx.quadraticCurveTo(0, 2.6, -L, 0);
      ctx.fillStyle = i % 2 ? '#6f9a54' : '#4f7a3e'; ctx.fill(); ctx.strokeStyle = PJT_FX_INK; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.restore();
    }
  },
};
// a estrela de seis pontas da lanterna: clarão quente que abre as pontas e some
FXD.pjtStarFlash = {
  layer: 'front', life: 0.28,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 40) * (0.5 + 0.8 * Ease.o(Math.min(1, k * 2.5)));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 1.6);
    g.addColorStop(0, `rgba(255,248,220,${0.9 * (1 - k)})`); g.addColorStop(0.35, `rgba(${PJT_FX_WARM},${0.5 * (1 - k)})`); g.addColorStop(1, `rgba(${PJT_FX_WARM},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, R * 1.6); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1 - k;
    pjtDStar(ctx, x, y, R * 0.22, R, -Math.PI / 2 + (e.rot || 0) + k * 0.3);
    ctx.fillStyle = 'rgba(255,241,196,0.92)'; ctx.fill(); ctx.strokeStyle = PJT_FX_INK; ctx.lineWidth = 1.6; ctx.stroke();
  },
};
// o selo da Vigília no chão: uma estrela de cedro sob os pés, que dura a janela (aberta na longa, fechada na curta)
FXD.pjtWatchSeal = {
  layer: 'back', life: 0.25,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x] = fxPos(e, env), open = e.long ? 1 : 0.25, R = (e.long ? 70 : 46) * (0.7 + 0.3 * Ease.o(Math.min(1, k * 4)));
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    ctx.save(); ctx.translate(x, -2); ctx.scale(1, 0.22);
    pjtDStar(ctx, 0, 0, R * lerp(0.6, 0.32, open), R, -Math.PI / 2 + age * 1.5);
    ctx.fillStyle = e.long ? 'rgba(255,214,140,0.42)' : 'rgba(122,74,42,0.5)'; ctx.fill();
    ctx.strokeStyle = e.long ? 'rgba(255,236,180,0.95)' : 'rgba(168,113,74,0.9)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  },
};
// o pó baixo da terra molhada
FXD.pjtDust = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 6, dir = e.dir || 0;
    for (let i = 0; i < n; i++) {
      const side = dir || (i % 2 ? 1 : -1), x = e.x + side * (rr() * 26 + age * (100 + rr() * 200)), y = -4 - rr() * 18 - age * 24 * rr();
      const r = (e.size || 10) * (0.6 + rr() * 0.6) * (1 + k * 1.3);
      ctx.globalAlpha = (1 - k) * 0.42; ctx.fillStyle = `rgba(${PJT_FX_DUST.join(',')},1)`;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.7, 0, 0, TAU); ctx.fill();
    }
  },
};
// texto no mundo (VIGÍLIA LONGA, RESPONDEU, A LUZ NO CHÃO)
FXD.pjtTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = PJT_FX_INK; ctx.strokeText(e.text || '', x, y - k * 22);
    ctx.fillStyle = e.color || '#ffe6a8'; ctx.fillText(e.text || '', x, y - k * 22);
  },
};
function pjtTag(x, y, text, color, size = 22) {
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'pjtTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('pjtTag', { p: [x, y - near.length * 24], text, color, size, life: 0.75 });
}
const pjtSplinters = (x, y, n, dir = -90, speed = 420, size = 6) => Effects.spawn('pjtSplinters', { x, y, n, dir, spread: 160, speed, size, life: 0.65 });
const pjtLeavesAt = (x, n = 6, dir = 0, y = -10) => Effects.spawn('pjtLeaves', { x, y, n, dir, life: 1.2 });
const pjtDustAt = (x, n = 6, dir = 0) => Effects.spawn('pjtDust', { x, n, dir, life: 0.7 });
const pjtBrushAt = (x, y, dir, r, a0, a1, w, life = 0.24) => Effects.spawn('pjtBrush', { p: [x, y], r, face: dir, a0, a1, w, life });

// o estalo de um golpe do eremita: o clarão na cor do latão, a estrela curta e o pó
function pjtHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color: PJT_FX_BRASS, spikeColor: '255,241,196', spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  Particles.burst(PT.DUST, x, y, 4 + big * 2, { dir: dir > 0 ? 0 : 180, spread: 120, speed: 200, size: 13, life: 0.5, alpha: 0.35, grow: 1.6, drag: 3.5, rgb: PJT_FX_DUST });
  if (big >= 1) Effects.spawn('pjtStarFlash', { p: [x, y], r: 22 + dmg * 0.3 * s, life: 0.22 + big * 0.04 });
  if (big >= 2) {
    if (pjtK4()) { Kairos.impactFrame(2, { ink: [15, 22, 26], paper: [245, 235, 208] }); Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 6, color: PJT_FX_WARM, life: 0.28 });
    Camera.shake(10, 0.3);
  }
}
// o cedro que bate: o traço de pincel, as lascas e o tranco
function pjtWoodHit(x, y, dir, dmg, big, a0, a1, r) {
  pjtHitCore(x, y, dir, dmg, 1.15 + big * 0.2, big);
  pjtBrushAt(x - dir * r * 0.9, y + 6, dir, r, a0, a1, 16 + dmg * 0.1);
  pjtSplinters(x, y, 4 + Math.round(dmg / 15), dir > 0 ? -35 : -145, 380 + dmg * 3);
  Camera.shake(3 + big * 2, 0.14);
  if (pjtK4() && big) Kairos.light(x, y, [255, 214, 140], 220, 0.2, 0.45);
}
Object.assign(FXP.hitTypes, {
  // os nós dos dedos: o risco curto e o estalo
  pjtKnuckle: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 0.9, big); Effects.spawn('pjtLine', { p: [x, y], face: dir, len: 60, w: 5, life: 0.12 }); },
  pjtKnuckleBig: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1.25, Math.max(1, big)); Effects.spawn('pjtLine', { p: [x, y], face: dir, len: 110, w: 8, life: 0.16 }); Camera.shake(5, 0.15); },
  // a palma: o anel achatado de ar que empurra
  pjtPalm: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1, big); Effects.spawn('ring', { p: [x, y], r0: 12, r1: 90, w: 5, squash: 0.5, color: PJT_FX_WARM, life: 0.2 }); },
  // o cajado: o traço que desce de cima (o pesado) e o que corta reto
  pjtStaffBig: (x, y, dir, big, dmg) => pjtWoodHit(x, y, dir, dmg, Math.max(1, big), -120, 30, 96),
  pjtStaff: (x, y, dir, big, dmg) => { pjtWoodHit(x, y, dir, dmg, big, -20, 12, 80); Effects.spawn('pjtLine', { p: [x, y], face: dir, len: 190, w: 10, life: 0.18 }); },
  // o gancho que sobe: o traço de baixo para cima e as folhas que sobem junto
  pjtUp: (x, y, dir, big, dmg) => { pjtWoodHit(x, y, dir, dmg, big, 100, -80, 84); pjtLeavesAt(x, 5, dir, y + 40); },
  // a sandália: o pó e um traço curto
  pjtKick: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1, big); pjtBrushAt(x - dir * 50, y, dir, 54, 70, -20, 12, 0.18); },
  pjtKickBig: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1.3, Math.max(1, big)); pjtBrushAt(x - dir * 64, y, dir, 70, 80, -40, 18); pjtDustAt(x, 6, dir); Camera.shake(6, 0.18); },
  // a varrida rente: as folhas de bambu e a terra
  pjtSweep: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1, big); pjtLeavesAt(x, 6, dir); pjtDustAt(x, 6, dir); pjtBrushAt(x - dir * 60, -24, dir, 70, 150, 40, 12, 0.2); },
  pjtSweepBig: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1.3, Math.max(1, big)); pjtLeavesAt(x, 10, dir); pjtDustAt(x, 10, dir); pjtBrushAt(x - dir * 80, -26, dir, 96, 160, 20, 18, 0.26); Camera.shake(7, 0.2); },
  // o passo da estrela: o clarão de seis pontas no centro da guarda
  pjtStar: (x, y, dir, big, dmg) => { pjtHitCore(x, y, dir, dmg, 1.2, big); Effects.spawn('pjtStarFlash', { p: [x, y], r: 56, life: 0.3 }); Camera.shake(5, 0.15); },
  // a porteira: o cabo atravessado deixa um risco vertical e o ar empurrado
  pjtGate: (x, y, dir, big, dmg) => {
    pjtHitCore(x, y, dir, dmg, 1.3, Math.max(1, big));
    Effects.spawn('pjtLine', { p: [x, y + 70], face: dir, len: 150, w: 9, ang: 90 * dir, life: 0.18 });
    Effects.spawn('speedlines', { dir, life: 0.16, n: 6, alpha: 0.22 });
    Camera.shake(7, 0.2);
  },
  // a lua no bambu: o semicírculo inteiro
  pjtMoon: (x, y, dir, big, dmg) => { pjtWoodHit(x, y, dir, dmg, big, -150, 60, 100); pjtLeavesAt(x, 4, dir, y); },
});

// ---------- eventos da lanterna e da Vigília ----------
const pjtViewOf = (G, slot) => (G && G.views ? G.views[slot] : null);
const pjtFoeOf = (G, e) => (G && G.M && G.M.fighters ? G.M.fighters[e.slot] : null);
Object.assign(FXP.events, {
  // a Vigília começou: o selo de cedro sob os pés (aberto quando a janela é longa)
  pjtWatch(e, G) {
    const F = pjtFoeOf(G, e), x = F ? F.x : e.x;
    Effects.spawn('pjtWatchSeal', { follow: () => [F ? F.x : x, 0], p: [x, 0], long: !!e.long, life: (e.long ? 13 : 8) / 60 + 0.12 });
    if (e.long) pjtTag(x, (F ? F.y : 0) - 230, 'VIGÍLIA LONGA', '#ffe6a8', 20);
  },
  // a resposta saiu: o clarão de tinta e o latão
  pjtCounter(e, G) {
    const v = pjtViewOf(G, e.slot), p = v && v.S ? v.S.hip.slice() : [e.x, -90];
    Effects.spawn('pjtStarFlash', { p, r: 70, life: 0.3 });
    if (pjtK4()) Kairos.impactFrame(1, { ink: [15, 22, 26], paper: [245, 235, 208] });
    if (typeof ScreenFX !== 'undefined') ScreenFX.doFlash(0.18, PJT_FX_WARM);
    pjtTag(e.x, -240, 'VIGÍLIA', '#ffe6a8', 24);
  },
  // a varrida confirmou
  pjtAnswer(e) { pjtLeavesAt(e.px, 10, e.dir || 0); pjtDustAt(e.px, 8, 0); pjtTag(e.px, e.py - 80, e.long ? 'RESPONDEU NA LUZ' : 'RESPONDEU', '#ffe6a8', 20); },
  // a lanterna no chão: o tilintar, a terra e as duas extremidades acendem
  pjtPlace(e) {
    Sound.sfx('pjtChime', 0.85);
    pjtDustAt(e.x, 8, 0);
    for (const s of [-1, 1]) Effects.spawn('pjtStarFlash', { p: [e.x + s * PJT_R_FIXED, -8], r: 26, life: 0.4 });
    pjtTag(e.x, -150, 'A LUZ NO CHÃO', '#ffd89a', 18);
  },
  // os últimos 30 quadros: o tilintar de aviso
  pjtWarn(e) { Sound.sfx('pjtWarnChime', 0.8); Effects.spawn('pjtStarFlash', { p: [e.x, -40], r: 30, life: 0.25 }); },
  // a luz volta para a mão (recolhida ou porque o tempo acabou)
  pjtRecall(e) { Sound.sfx('pjtRecall', 0.8); Effects.spawn('pjtStarFlash', { p: [e.x, -30], r: 24, life: 0.22 }); },
  pjtExpire(e) { Sound.sfx('pjtRecall', 0.6, { pitch: 0.9 }); pjtDustAt(e.x, 4, 0); },
  pjtRecallVoid(e) { Sound.sfx('pjtRecallVoid', 0.6); Effects.spawn('pjtDust', { x: e.x, n: 3, life: 0.4 }); },
});

// ---------- movimento e golpes ----------
const pjtHandOf = (view, back) => (view && view.S ? (back ? view.S.hB : view.S.hF).slice() : [0, -100]);
// a ponta do cajado (o gancho) na vista
function pjtTipOf(view) {
  const ex = view && view.extra;
  if (ex && ex.hook && ex.hook.end) return ex.hook.end.slice();
  const S = view && view.S;
  return S && S.tip ? S.tip.slice() : pjtHandOf(view, false);
}
const pjtFootOf = (view, back) => (view && view.S ? (back ? view.S.fB : view.S.fF).slice() : [0, 0]);
Object.assign(FXP.moves, {
  // a cada quadro: a barra do manto levanta um fiapo de terra correndo; a entrada acende a chama no alto
  'frame.pujithy'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    if (F.st === 'run' && t % 10 === 0) Particles.burst(PT.DUST, F.x - F.face * 20, -6, 2, { dir: -90, spread: 80, speed: 50, size: 8, life: 0.45, alpha: 0.28, grow: 1.3, drag: 3, rgb: PJT_FX_DUST });
    if (F.anim === 'intro' && F.af === 72) { Effects.spawn('pjtStarFlash', { p: pjtTipOf(view), r: 50, life: 0.4 }); Sound.sfx('pjtChime', 0.7); }
    if (F.anim === 'intro' && (F.af === 100 || F.af === 114)) { pjtDustAt(F.x + F.face * 30, 4, 0); Sound.sfx('pjtStone', 0.35); }
    if (F.anim === 'victory' && F.af === 16) { pjtDustAt(F.x + F.face * 30, 4, 0); Sound.sfx('pjtStone', 0.4); }
  },
  'land.pujithy'(F, view, e) { const v = (e && e.v) || 0; if (v > 500) { pjtDustAt(F.x, 6, 0); if (view && view.extra && view.extra.land) view.extra.land(v); Sound.sfx('pjtChain', clamp(v / 2600, 0.15, 0.5)); } },
  'jump.pujithy'(F, view, e) {
    if (!e || !(e.n >= 2)) { pjtDustAt(F.x, 4, 0); return; }
    // o segundo pulo: o cajado atravessado risca um arco de pincel e o que pende fica para trás
    const dir = Math.sign(F.vx || 0);
    if (view && view.extra && view.extra.hop) view.extra.hop(dir);
    Effects.spawn('pjtBrush', { p: [F.x, F.y - 70], r: 70, face: F.face, a0: 200, a1: 340, w: 10, life: 0.26 });
    Sound.sfx('pjtSwish', 0.55, { pitch: 1.15 });
  },
  'dash.pujithy'(F) { pjtDustAt(F.x - F.face * 20, 5, -F.face); },
  // o pé de trás empurra o chão
  pjtStepFx(F, view) { const p = pjtFootOf(view, true); Particles.burst(PT.DUST, p[0], -4, 3, { dir: F.face > 0 ? 180 : 0, spread: 50, speed: 140, size: 9, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.5, rgb: PJT_FX_DUST }); },
  pjtHandFx(F, view) { const h = pjtHandOf(view, true); Particles.burst(PT.DUST, h[0], h[1], 2, { dir: F.face > 0 ? 0 : 180, spread: 50, speed: 140, size: 7, life: 0.25, alpha: 0.25, grow: 1.3, drag: 4, rgb: PJT_FX_DUST }); },
  // ergue o cedro: a lanterna balança e a estrela pisca
  pjtLiftFx(F, view) { const ex = view && view.extra; if (ex && ex.lantern && ex.lantern.on === 'hook') ex.chain.kick(ex.lantern.x, ex.lantern.y, -F.face * 220, -160, 90); },
  pjtStaffFx(F, view) { const p = pjtTipOf(view); Effects.spawn('pjtStarFlash', { p, r: 18, life: 0.14 }); },
  // recolhe o cajado antes de soltar: o traço curto de preparo atrás dele
  pjtDrawFx(F, view) { const S = view && view.S; if (S) pjtBrushAt(S.hip[0] - F.face * 10, S.hip[1] - 30, -F.face, 50, -30, 40, 8, 0.18); },
  pjtThrustFx(F, view) { const p = pjtTipOf(view); Effects.spawn('pjtLine', { p, face: F.face, len: 200, w: 7, life: 0.16 }); Effects.spawn('speedlines', { dir: F.face, life: 0.12, n: 4, alpha: 0.18 }); },
  pjtSkyFx(F, view) { const p = pjtTipOf(view); pjtBrushAt(p[0] - F.face * 20, p[1] + 60, F.face, 80, 110, -80, 14, 0.24); pjtLeavesAt(F.x + F.face * 40, 4, F.face); },
  pjtFootFx(F, view) { const p = pjtFootOf(view, false); Particles.burst(PT.DUST, p[0], p[1], 3, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 160, size: 8, life: 0.3, alpha: 0.3, grow: 1.3, drag: 4, rgb: PJT_FX_DUST }); },
  pjtDustFx(F) { pjtDustAt(F.x + F.face * 30, 5, F.face); },
  pjtLeafFx(F) { pjtLeavesAt(F.x + F.face * 70, 5, F.face); pjtDustAt(F.x + F.face * 60, 4, F.face); },
  // o cajado da trilha: a linha longa no chão até onde ele alcança
  pjtTrailFx(F, view) { const p = pjtTipOf(view); Effects.spawn('pjtLine', { p, face: F.face, len: 240, w: 8, life: 0.2 }); pjtDustAt(p[0], 4, F.face); },
  pjtStarFx(F, view) { const S = view && view.S; Effects.spawn('pjtStarFlash', { p: S ? [S.hip[0] + F.face * 60, S.hip[1] - 20] : [F.x, -100], r: 44, life: 0.26 }); pjtDustAt(F.x, 6, 0); },
  // tira a lanterna do gancho (o ↓ especial): a corrente chocalha
  pjtHookFx(F, view) { const ex = view && view.extra; if (ex && ex.hook) Effects.spawn('pjtStarFlash', { p: ex.hook.end.slice(), r: 14, life: 0.16 }); },
  pjtSetFx(F) { pjtDustAt(F.x, 5, 0); },
  pjtCallFx(F, view) { const h = pjtHandOf(view, true); Effects.spawn('pjtStarFlash', { p: h, r: 20, life: 0.2 }); },
  pjtSawFx(F, view) { const p = pjtTipOf(view); pjtBrushAt(p[0] - F.face * 40, p[1] + 90, F.face, 100, 120, -70, 16, 0.26); pjtLeavesAt(F.x + F.face * 60, 5, F.face); },
  // a Vigília: o rangido do cedro dura exatamente a janela; o fim solta o cabo
  pjtWoodOnFx(F, view) {
    const n = F.mv === 'SB~L' ? 8 : 3;
    Sound.sfx('pjtWoodOn', 0.7, { dur: n / 60 });
    const S = view && view.S;
    if (S) Effects.spawn('pjtStarFlash', { p: [S.hF[0], S.hF[1]], r: F.mv === 'SB~L' ? 30 : 16, life: n / 60 + 0.05 });
  },
  pjtWoodOffFx(F) { Sound.sfx('pjtWoodOff', 0.5); void F; },
  pjtAnswerFx(F) { pjtBrushAt(F.x + F.face * 30, -40, F.face, 120, 170, 10, 20, 0.3); pjtLeavesAt(F.x + F.face * 90, 8, F.face); },
  pjtRootFx(F) { pjtLeavesAt(F.x + F.face * 160, 8, F.face); pjtDustAt(F.x + F.face * 150, 8, F.face); Effects.spawn('pjtLine', { p: [F.x + F.face * 225, -10], face: F.face, len: 200, w: 6, life: 0.2 }); },
  pjtGateFx(F, view) { const S = view && view.S; if (S) Effects.spawn('ring', { p: [S.hip[0] + F.face * 60, S.hip[1] - 20], r0: 16, r1: 110, w: 5, squash: 0.6, color: PJT_FX_WARM, life: 0.22 }); },
  pjtMoonFx(F, view) { const S = view && view.S; if (S) pjtBrushAt(S.hip[0], S.hip[1] - 20, F.face, 120, -160, 70, 18, 0.3); },
  pjtDiveFx(F) { Effects.spawn('speedlines', { dir: 1, life: 0.2, n: 5, alpha: 0.2 }); void F; },
  pjtStoneFx(F) { pjtDustAt(F.x, 10, 0); pjtSplinters(F.x + F.face * 20, -6, 5, -90, 300); pjtLeavesAt(F.x, 4, 0); Camera.shake(5, 0.15); },
  pjtPlumbFx(F) { pjtDustAt(F.x, 8, 0); pjtSplinters(F.x + F.face * 10, -6, 4, -90, 260); Camera.shake(4, 0.14); },
  // finca o cajado: a base racha a terra
  pjtPlantFx(F, view) { const S = view && view.S, x = S && S.butt ? S.butt[0] : F.x + F.face * 40; pjtDustAt(x, 5, 0); pjtSplinters(x, -4, 3, -90, 220, 4); },
});
