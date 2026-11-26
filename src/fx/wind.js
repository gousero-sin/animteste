// Monge do Vento: impactos, projéteis, efeitos dos golpes e os eventos da mecânica. Linguagem: AR QUE CORTA (meias-luas
// brancas com o fio açafrão, riscos que correm no rumo), FERRO (faíscas curtas e o estalo das lâminas do tessen) e as
// CORES DAS BANDEIRAS (azul, branco, vermelho, verde, amarelo) só onde o vento leva pano. No palco: os riscos de vento
// correm no rumo atrás dos lutadores (mais densos com a Força), a esteira em V atrás dele na Vela e os fiapos que tremem
// nos projéteis contra o rumo. Os riscos ignoram o vento do cenário. Combos fluidos em fx/wind-combo.js; o supremo em
// fx/wind-cine.js.
'use strict';

const vntK4 = () => typeof Kairos !== 'undefined';
const VNT_WHITE_RGB = '255,248,236', VNT_IRON_RGB = '107,115,125', VNT_SAFFRON_ARR = [236, 138, 31], VNT_DUST_ARR = [214, 196, 168];
const VNT_FLAG_RGB = ['63,111,176', '239,237,228', '192,70,58', '79,154,100', '216,179,74'];
// a lâmina de ar do Kairos: uma meia-lua achatada (as rajadas e o cavalo do supremo)
if (vntK4()) Kairos.defineKind('vntBlade', T => { const sh = new T.Shape(); sh.absarc(0, 0, 1, 0.2, Math.PI - 0.2, false); sh.absarc(0, -0.25, 0.8, Math.PI - 0.3, 0.3, true); return new T.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }); });

Object.assign(PROJ_SFX, { vntGust: 'vntGust', vntGustShort: 'vntGust', vntGustAir: 'vntGust', vntFloorGust: 'vntSweep' });
Object.assign(MVFX_SFX, {
  vntTapFx: ['vntSnap', 0.25], vntSleeveFx: ['vntSail', 0.3], vntCoilFx: ['vntSail', 0.25], vntFanOpenFx: ['vntFan', 0.6], vntRushFx: ['vntGust', 0.5], vntPierceFx: ['vntSnap', 0.4],
  vntFloorFx: ['vntSweep', 0.2], vntCrescentFx: ['vntGust', 0.4], vntKickArc: ['vntGust', 0.3], vntSweepFx: ['vntSweep', 0.4], vntGustFx: ['vntGust', 0.6], vntSailFx: ['vntSail', 0.5],
  vntAnchorFx: ['vntAnchor', 0.8], vntAnchorPull: ['vntSnap', 0.6], vntPullFx: ['vntTurn', 0.4], vntDropFx: ['vntGust', 0.5], vntGroundFx: ['vntHeavy', 0.5], vntFloorGustFx: ['vntSweep', 0.7],
  vntXCall: ['vntBell', 0.8], vntClapFx: ['vntFan', 0.8],
});
Object.assign(ELEMENT_SFX, { vntTap: 'vntSnap', vntHeavy: 'vntHeavy', vntGust: 'vntGust', vntBurst: 'vntHeavy', vntClap: 'vntFan', vntXHit: 'vntXHit' });

// ---------- peças ----------
// meia-lua de ar: o corte branco com o fio açafrão por dentro e os fiapos que se soltam da ponta
FXD.vntArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.55 - k * 0.35));
    const W = (e.w || 14) * (1 - k * 0.55), inner = [], outer = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || VNT_WHITE_RGB},0.88)`; ctx.fill();
    ctx.strokeStyle = 'rgba(13,15,18,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},0.95)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, inner.slice(3, 14)); ctx.stroke();
    const tip = outer[outer.length - 1];
    ctx.strokeStyle = `rgba(${VNT_WHITE_RGB},0.7)`; ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) { const d = (i + 1) * 10 * u; poly(ctx, [tip, [tip[0] + Math.cos(end + 1.5) * d * f, tip[1] + Math.sin(end + 1.5) * d + i * 3]]); ctx.stroke(); }
  },
};
// riscos de vento: traços finos que correm numa direção (o sopro de um golpe, a rajada)
FXD.vntStreaks = {
  layer: 'front', life: 0.35,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 10, dir = e.dir || 1, len = e.len || 120, span = e.span || 140;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const oy = (rr() - 0.5) * span, d = (rr() * 0.6 + 0.4) * (e.speed || 900) * age + rr() * 40, L = len * (0.4 + rr() * 0.6) * (1 - k * 0.6);
      const x0 = x + dir * d, x1 = x0 - dir * L, w = i % 3 ? 1.6 : 2.8;
      ctx.globalAlpha = (1 - k) * (0.5 + rr() * 0.5);
      ctx.strokeStyle = i % 4 === 0 ? `rgba(${VNT_SAFFRON_RGB},0.9)` : `rgba(${VNT_WHITE_RGB},0.85)`; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1, y + oy); ctx.quadraticCurveTo((x0 + x1) / 2, y + oy - 4, x0, y + oy + Math.sin(i + age * 30) * 2); ctx.stroke();
    }
  },
};
// faíscas de ferro: riscos curtos e quentes (o tessen que bate)
FXD.vntSparks = {
  layer: 'front', life: 0.25,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 520) * (0.5 + rr() * 0.5);
      const x = e.x + Math.cos(a) * sp * age, y = e.y + Math.sin(a) * sp * age + 600 * age * age, L = 8 + rr() * 8;
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = i % 2 ? 'rgba(255,214,150,0.95)' : 'rgba(255,255,240,0.95)'; ctx.lineWidth = 1.8;
      poly(ctx, [[x, y], [x - Math.cos(a) * L, y - Math.sin(a) * L]]); ctx.stroke();
    }
  },
};
// o leque fantasma: a silhueta do tessen aberto que fica um instante no ar (o golpe que abre, o tessen gigante)
FXD.vntFanGhost = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 70) * (1 + k * 0.25), f = e.face || 1, ang = (e.ang || -90) * DEG, spr = (e.spread || 150) * DEG;
    ctx.globalAlpha = (1 - k) * (e.alpha || 0.9);
    for (let b = 0; b < 9; b++) {
      const t0 = ang - spr / 2 + spr * b / 9, t1 = t0 + spr / 9;
      poly(ctx, [[x, y], [x + Math.cos(t0) * R * f, y + Math.sin(t0) * R], [x + Math.cos(t1) * R * f, y + Math.sin(t1) * R]]); ctx.closePath();
      ctx.fillStyle = b % 2 ? `rgba(${e.rgb || VNT_SAFFRON_RGB},0.55)` : 'rgba(255,240,214,0.4)'; ctx.fill();
    }
    ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},0.95)`; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 18; i++) { const t = ang - spr / 2 + spr * i / 18, px = x + Math.cos(t) * R * f, py = y + Math.sin(t) * R; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(13,15,18,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
  },
};
// poeira fina que corre rente ao chão no sentido do sopro
FXD.vntDustRun = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 9, dir = e.dir || 1;
    for (let i = 0; i < n; i++) {
      const x = e.x + dir * (rr() * 40 + age * (300 + rr() * 500)), y = -4 - rr() * 30 - age * 40 * rr(), r = (6 + rr() * 10) * (1 + k);
      ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = `rgba(${VNT_DUST_ARR.join(',')},1)`;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.6, 0, 0, TAU); ctx.fill();
    }
  },
};
// texto no mundo (VIRADA, VENTO CRUZADO, a faixa)
FXD.vntTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    // corre um pouco no rumo, como levado pelo vento
    const dx = (e.dir || 0) * Ease.o(k) * 40;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = VNT_INK; ctx.strokeText(e.text, x + dx, y - k * 22);
    ctx.fillStyle = e.color || '#ffd28a'; ctx.fillText(e.text, x + dx, y - k * 22);
  },
};
// a biruta grande que vira no mundo (a Virada): a seta de vento que gira de um lado para o outro
FXD.vntTurnSock = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), u = Ease.back(Math.min(1, k * 2.2));
    ctx.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4;
    vntWindsock(ctx, x, y, 2.2, 1, 6 + 6 * (1 - k), age * 60);
    void u;
  },
};

// ---------- ajudas ----------
const vntHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const vntTipOf = view => (view && view.S && (view.S.sigil || view.S.hF) ? (view.S.sigil || view.S.hF).slice() : [0, -100]);
const vntChestOf = (F, view) => (view && view.S ? [lerp(view.S.hip[0], view.S.neck[0], 0.6), lerp(view.S.hip[1], view.S.neck[1], 0.6)] : [F.x, F.y - 120]);
// rótulos em fila: se já há rótulos do Monge vivos ali perto (VIRADA, +2, VENTO FRESCO no mesmo instante), o novo entra
// uma linha abaixo e um pouco depois, em vez de sair empilhado por cima; o mesmo texto não repete; três no máximo
function vntTag(x, y, text, color, size = 24, dir = 0) {
  if (typeof Effects === 'undefined' || !Effects.list) return null;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'vntTag' && now - e.t0 < 0.55 && Math.abs(e.p[0] - x) < 220);
  if (near.some(e => e.text === text)) return null;
  if (near.length >= 3) return null;
  // a fila desce (para cima ela entraria embaixo do HUD): cada linha logo abaixo da mais baixa
  const n = near.length, low = near.reduce((m, e) => Math.max(m, e.p[1]), -Infinity);
  const yy = n ? Math.max(y, low + Math.max(26, size * 1.15)) : y;
  const e = Effects.spawn('vntTag', { p: [x, yy], text, color, size, dir, life: 1 });
  if (e && n) e.t0 = now + Math.min(0.3, n * 0.1);
  return e;
}
function vntDust(x, y, n = 5, dir = 0, speed = 220) {
  Particles.burst(PT.DUST, x, y, n, { dir: dir ? (dir > 0 ? -10 : -170) : -90, spread: dir ? 40 : 160, speed, size: 14, flat: 0.4, rise: 2, life: 0.5, alpha: 0.26, grow: 1.6, drag: 3.2, rgb: VNT_DUST_ARR });
}
function vntSparkBurst(x, y, n = 6, dir = -90) { Effects.spawn('vntSparks', { x, y, n, dir, spread: 140, speed: 480, life: 0.22 }); }

// ---------- impactos ----------
function vntHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: VNT_WHITE_RGB, spikeColor: VNT_SAFFRON_RGB, spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  Effects.spawn('vntStreaks', { p: [x, y], dir, n: Math.round(6 + 4 * s), len: 90 * s, span: 110 * s, speed: 1100, life: 0.26 });
  // fim de combo fluido: dois quadros em tinta e papel (o ar que estala), a onda e o tapa
  if (big >= 2) {
    if (vntK4()) { Kairos.impactFrame(2, { ink: [13, 15, 18], paper: [255, 241, 223] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 }); Kairos.gust(x, 1.2, 600); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 150, w: 6, color: VNT_WHITE_RGB, life: 0.26 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // o toque do tessen fechado: o estalo do ferro e uma faísca
  vntTap: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    vntSparkBurst(x, y, 5, dir > 0 ? -20 : -160);
    Effects.spawn('vntArc', { p: [x - dir * 30, y], r: 46, face: dir, a0: -60, a1: 40, w: 8, life: 0.15 });
  },
  // a manga larga estala como vela
  vntSleeve: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big);
    Effects.spawn('vntArc', { p: [x - dir * 50, y + 10], r: 70, face: dir, a0: 80, a1: -60, w: 16, rgb: '61,51,43', life: 0.18 });
  },
  vntKick: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1 + big * 0.25, big);
    Effects.spawn('vntArc', { p: [x - dir * 54, y + 10], r: 84, face: dir, a0: 80, a1: -60, w: 14, life: 0.2 });
  },
  vntHeavy: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    vntSparkBurst(x, y, 8 + big * 3, dir > 0 ? -30 : -150);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 100 + big * 30, w: 4, color: VNT_SAFFRON_RGB, life: 0.2 });
    if (vntK4() && big) { Kairos.light(x, y, [255, 190, 110], 240, 0.22, 0.5); Kairos.debris('vntBlade', x, y, 2 + big, { speed: 520, size: 9, spread: 200, color: 0xfff1df, life: 0.9, floats: true }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // a ponta de ferro que fura: a linha reta e o anel
  vntPierce: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Effects.spawn('vntStreaks', { p: [x - dir * 40, y], dir, n: 14, len: 160, span: 30, speed: 1600, life: 0.22 });
    vntSparkBurst(x, y, 7, dir > 0 ? 0 : 180);
  },
  // ergue: a meia-lua de baixo para cima
  vntUp: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('vntArc', { p: [x - dir * 20, y + 40], r: 90, face: dir, a0: 110, a1: -80, w: 16, life: 0.22 });
    vntDust(x, -6, 4);
  },
  // a lâmina de ar da Lufada
  vntGust: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('vntStreaks', { p: [x, y], dir, n: 16, len: 140, span: 120, speed: 1300, life: 0.32 });
    Effects.spawn('vntArc', { p: [x - dir * 40, y], r: 70, face: dir, a0: -80, a1: 80, w: 18, life: 0.2 });
  },
  // o tessen que estoura aberto no peito (Estouro de Proa, Vela Cheia, Rajada de Través)
  vntBurst: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1.3 + big * 0.2, Math.max(1, big));
    Effects.spawn('vntFanGhost', { p: [x - dir * 30, y], r: 80, face: dir, ang: 0, spread: 150, life: 0.28 });
    vntSparkBurst(x, y, 10, dir > 0 ? -20 : -160);
    if (vntK4()) Kairos.wave(x, y, { amp: 12, r: 220, life: 0.24 });
  },
  // puxa: os riscos voltam para o monge
  vntPull: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, -dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('vntStreaks', { p: [x + dir * 60, y], dir: -dir, n: 12, len: 110, span: 120, speed: 1000, life: 0.3 });
    Effects.spawn('vntArc', { p: [x + dir * 30, y], r: 70, face: -dir, a0: -70, a1: 70, w: 14, life: 0.2 });
  },
  // as lâminas do tessen batem umas nas outras: o tapa de ar
  vntClap: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    Effects.spawn('vntFanGhost', { p: [x - dir * 60, y], r: 110, face: dir, ang: 0, spread: 150, life: 0.32 });
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 200, w: 8, squash: 0.6, color: VNT_WHITE_RGB, life: 0.26 });
    vntSparkBurst(x, y, 12);
  },
  // o pano da bandeira que enrola (Pipa e as rajadas do supremo)
  vntWrap: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 0.9, big);
    Effects.spawn('ring', { p: [x, y], r0: 70, r1: 20, w: 7, squash: 0.45, color: VNT_FLAG_RGB[(dmg | 0) % 5], life: 0.22 });
  },
  vntBlade: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 0.95, big);
    Effects.spawn('vntArc', { p: [x - dir * 40, y], r: 80, face: dir, a0: -120, a1: 40, w: 10, rgb: '255,214,150', life: 0.22 });
  },
  vntBubble: (x, y, dir, big, dmg) => {
    vntHitCore(x, y, dir, dmg, 1.4, Math.max(2, big));
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 240, w: 10, color: VNT_WHITE_RGB, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 180, w: 5, color: VNT_SAFFRON_RGB, life: 0.26 });
    if (vntK4()) { Kairos.wave(x, y, { amp: 26, r: 340, life: 0.34 }); Kairos.chroma(0.25, 0.16); }
  },
});

// ---------- projéteis: as lâminas de ar ----------
// a Lufada: uma lâmina de ar LARGA e curva (crescente de ~36 u de corpo no meio, afinando nas pontas): miolo em gradiente
// do açafrão (atrás) ao branco (no fio da frente), contorno de tinta, o fio açafrão no meio, fiapos e riscos atrás.
// Contra o rumo ela EMPERRA: a lâmina achata, treme, o fio de trás se desfia em dentes e os fiapos se soltam para trás
function vntGustBlade(H, slow, t) {
  const h = H / 2, N = 16, out = [], inn = [], squash = slow ? 0.62 : 1, sy = slow ? 0.86 : 1;
  for (let i = 0; i <= N; i++) {
    const u = i / N, y = (-h + 2 * h * u) * sy, bow = 1 - (2 * u - 1) * (2 * u - 1);
    const jit = slow ? Math.sin(t * 1.9 + i * 1.7) * 3.2 * bow : 0;
    out.push([-6 + bow * 44 * squash + jit, y + (slow ? Math.cos(t * 2.3 + i) * 1.5 : 0)]);
    inn.push([-6 + bow * 8 * squash + (slow && i % 2 ? 7 * bow : 0) + jit * 0.5, y]);
  }
  return { out, inn, h: h * sy };
}
function vntGustDraw(ctx, P, x, y, H) {
  const f = Math.sign(P.vx) || P.face || 1, t = P.t || 0, slow = Math.abs(P.vx) < 600, wob = slow ? Math.sin(t * 1.7) * 3 : 0;
  ctx.save(); ctx.translate(x + wob, y); ctx.scale(f, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const { out, inn, h } = vntGustBlade(H, slow, t);
  // os riscos de trás (mais compridos quanto mais rápida)
  const tail = clamp(Math.abs(P.vx) / 720, 0.5, 1.4);
  for (let i = 0; i < 7; i++) {
    const oy = (i - 3) * h * 0.26, L = (46 + (i % 3) * 26) * tail, x0 = -2 + (1 - Math.pow(oy / h, 2)) * 6;
    ctx.strokeStyle = i % 2 ? `rgba(${VNT_SAFFRON_RGB},0.6)` : 'rgba(13,15,18,0.35)'; ctx.lineWidth = i % 2 ? 2 : 1.4;
    poly(ctx, [[x0 - 8, oy], [x0 - 8 - L, oy + Math.sin(t * 0.5 + i) * 3]]); ctx.stroke();
  }
  vntGlow(ctx, [14, 0], h * 1.05, 0.4);
  // o corpo da lâmina
  const body = out.concat(inn.slice().reverse()), g = ctx.createLinearGradient(-6, 0, 40, 0);
  g.addColorStop(0, `rgba(${VNT_SAFFRON_RGB},0.75)`); g.addColorStop(0.45, 'rgba(255,226,180,0.92)'); g.addColorStop(1, 'rgba(255,252,244,0.98)');
  vntFill(ctx, body, g, 'rgba(13,15,18,0.92)', 2.8);
  // o fio açafrão no meio e o brilho branco do gume
  const mid = out.map((p, i) => [lerp(inn[i][0], p[0], 0.45), p[1]]);
  ctx.strokeStyle = `rgba(${VNT_SAFFRON_RGB},0.95)`; ctx.lineWidth = 2.2; poly(ctx, mid.slice(2, -2)); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.6; poly(ctx, out.slice(3, -3).map(p => [p[0] - 3, p[1]])); ctx.stroke();
  // os fiapos que saem do fio de trás (contra o rumo: mais, soltos e tremendo)
  const nf = slow ? 7 : 4;
  ctx.strokeStyle = 'rgba(255,248,236,0.85)';
  for (let i = 0; i < nf; i++) {
    const k = (i + 0.5) / nf, q = inn[Math.round(k * (inn.length - 1))], ph = slow ? (t * 0.2 + i * 0.37) % 1 : 0.3;
    const L = (slow ? 30 + ph * 60 : 26) * (0.7 + 0.3 * Math.sin(i * 2.1));
    ctx.lineWidth = slow ? 1.4 : 2; ctx.globalAlpha = slow ? 1 - ph * 0.7 : 0.8;
    ctx.beginPath(); ctx.moveTo(q[0] - 2, q[1]); ctx.quadraticCurveTo(q[0] - L * 0.5, q[1] + Math.sin(t * 1.3 + i) * (slow ? 9 : 4), q[0] - L, q[1] + Math.sin(t + i) * (slow ? 12 : 3)); ctx.stroke();
  }
  ctx.restore();
}
PROJ.vntGust.draw = (ctx, P, x, y) => vntGustDraw(ctx, P, x, y, 100);
PROJ.vntGustShort.draw = (ctx, P, x, y) => vntGustDraw(ctx, P, x, y, 86);
PROJ.vntGustAir.draw = (ctx, P, x, y) => vntGustDraw(ctx, P, x, y, 70);
// a rajada rasteira da Âncora que Cai: rente ao chão, só para o lado do rumo
PROJ.vntFloorGust.draw = (ctx, P, x) => {
  const k = Math.min(1, P.t / 6), r = P.rumo || 1;
  ctx.save(); ctx.globalAlpha = 1 - k * 0.5; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const y = -8 - i * 10, L = 160 * (0.5 + k * 0.5) * (1 - i * 0.12);
    ctx.strokeStyle = i % 2 ? `rgba(${VNT_SAFFRON_RGB},0.85)` : `rgba(${VNT_WHITE_RGB},0.9)`; ctx.lineWidth = 3 - i * 0.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + r * L * 0.5, y - 10, x + r * L, y + 2); ctx.stroke();
  }
  ctx.restore();
};

// ---------- o palco: os riscos de vento no rumo, a esteira da Vela e os tiros que emperram ----------
const VNT_FIELDS = new WeakMap();
FXD.vntField = {
  layer: 'back', life: 1e6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!M || M !== e.M) { e.life = age; return; }
    for (const F of M.fighters) {
      if (F.char !== 'wind' || F.vntForca === undefined) continue;
      vntFieldStreaks(ctx, F, age, e.seed + F.slot * 97);
      if (F.vntSail) vntFieldWake(ctx, F, age);
      vntFieldStall(ctx, M, F, age);
    }
  },
};
function vntFieldStreaks(ctx, F, age, seed) {
  const n = Math.round(F.vntForca * 2.2), dir = F.vntRumo || 1, rr = rng(seed), W = 2400;
  if (!n) return;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const y = -20 - rr() * 420, sp = 500 + rr() * 500 + F.vntForca * 40, L = 40 + rr() * 90 + F.vntForca * 6, ph = rr() * W;
    const x = -W / 2 + ((ph + age * sp) % W);
    const px = dir > 0 ? x : -x, a = 0.12 + 0.03 * F.vntForca * rr();
    ctx.globalAlpha = Math.min(0.55, a);
    ctx.strokeStyle = i % 3 === 0 ? `rgba(${VNT_SAFFRON_RGB},1)` : `rgba(${VNT_WHITE_RGB},1)`; ctx.lineWidth = i % 3 === 0 ? 1.4 : 2;
    ctx.beginPath(); ctx.moveTo(px - dir * L, y); ctx.quadraticCurveTo(px - dir * L * 0.5, y - 3, px, y + Math.sin(age * 5 + i) * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
// a esteira em V atrás dele, a favor do vento
function vntFieldWake(ctx, F, age) {
  const dir = F.vntRumo || 1;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      ctx.globalAlpha = 0.5 - k * 0.12; ctx.strokeStyle = k ? `rgba(${VNT_WHITE_RGB},1)` : `rgba(${VNT_SAFFRON_RGB},1)`; ctx.lineWidth = 2.4 - k * 0.5;
      const x0 = F.x - dir * (20 + k * 18), y0 = F.y - 100 + side * 10;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 - dir * 60, y0 + side * (36 + k * 12), x0 - dir * (130 + k * 30), y0 + side * (70 + k * 20) + Math.sin(age * 20 + k) * 4); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}
// os projéteis contra o rumo: fiapos que tremem na frente deles
function vntFieldStall(ctx, M, F, age) {
  const key = 'vntK' + F.slot;
  ctx.lineCap = 'round';
  for (const P of M.projectiles) {
    if (P.dead || !(P[key] < 0.999)) continue;
    const d = -Math.sign(P.vx) || 1, k = clamp((1 - P[key]) / 0.4, 0.3, 1);
    // a parede de vento na frente do tiro: dois arcos que tremem (contorno de tinta e fio açafrão)
    for (let j = 0; j < 2; j++) {
      const x = P.x - d * (34 + j * 16) + Math.sin(age * 40 + j) * 2, h = 46 + j * 10;
      ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = 'rgba(13,15,18,0.6)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, P.y - h); ctx.quadraticCurveTo(x - d * 16, P.y, x, P.y + h); ctx.stroke();
      ctx.globalAlpha = 0.85 * k; ctx.strokeStyle = j ? `rgba(${VNT_WHITE_RGB},1)` : `rgba(${VNT_SAFFRON_RGB},1)`; ctx.lineWidth = 2;
      ctx.stroke();
    }
    // os fiapos que o vento arranca e joga para trás do tiro
    for (let i = 0; i < 5; i++) {
      const y = P.y - 36 + i * 18, x = P.x + d * (10 + ((age * 260 + i * 23) % 70));
      const pts = () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * 14, y - 4 + Math.sin(age * 30 + i) * 4, x + d * 32, y + Math.sin(age * 22 + i) * 3); };
      ctx.globalAlpha = 0.45 * k; ctx.strokeStyle = 'rgba(13,15,18,0.6)'; ctx.lineWidth = 3.4; pts(); ctx.stroke();
      ctx.globalAlpha = 0.9 * k; ctx.strokeStyle = `rgba(${VNT_WHITE_RGB},1)`; ctx.lineWidth = 1.8; pts(); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o palco de vento nasce uma vez por luta; a poeira da corrida; a entrada e a vitória
  'frame.wind'(F, view) {
    if (!view || !view.S) return;
    const M = typeof G !== 'undefined' && G ? G.M : null;
    if (M) { const e = VNT_FIELDS.get(M); if (!e || !Effects.list.includes(e)) VNT_FIELDS.set(M, Effects.spawn('vntField', { M, life: 1e6 })); }
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    if (F.st === 'run' && t % 6 === 0) vntDust(F.x - F.face * 20, -6, 2, -F.face, 160);
    if (F.vntSail && t % 3 === 0) Effects.spawn('vntStreaks', { p: [F.x - (F.vntRumo || 1) * 30, F.y - 100], dir: F.vntRumo || 1, n: 4, len: 70, span: 120, speed: 700, life: 0.2 });
    if (F.anim === 'intro') {
      if (F.af === 72) { Sound.sfx('vntBell', 0.9); Effects.spawn('vntStreaks', { p: [F.x, F.y - 200], dir: F.vntRumo || F.face, n: 12, len: 120, span: 200, life: 0.5 }); if (ex) ex.ring = 1; }
      if (F.af === 102) { Sound.sfx('vntFan', 0.9); Effects.spawn('vntFanGhost', { p: vntHandOf(view), r: 70, face: F.face, ang: -40, life: 0.35 }); }
    }
    if (F.anim === 'victory') {
      if (F.af === 22) { Sound.sfx('vntAnchor', 0.8); vntDust(F.x + F.face * 24, -6, 8); }
      if (F.af === 58) { Sound.sfx('vntBell', 1); if (ex) ex.ring = 1; }
    }
    void S;
  },
  'land.wind'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) vntDust(F.x, -4, 5);
  },
  'jump.wind'(F) { Effects.spawn('vntArc', { p: [F.x, -30], r: 50, face: F.face, a0: 160, a1: 20, w: 8, life: 0.2 }); Sound.sfx('vntSail', 0.3, { pitch: 1.3 }); },
  'dash.wind'(F, view) {
    vntDust(F.x - F.face * 20, -6, 3, -F.face, 200);
    Effects.spawn('vntStreaks', { p: [F.x, F.y - 100], dir: F.face, n: 8, len: 90, span: 140, speed: 900, life: 0.22 });
    void view;
  },

  vntTapFx(F, view) { const p = vntTipOf(view); Effects.spawn('vntArc', { p: view.S.sh.slice(), r: Math.hypot(p[0] - view.S.sh[0], p[1] - view.S.sh[1]) || 60, face: F.face, a0: -60, a1: 10, w: 7, life: 0.14 }); },
  vntSleeveFx(F, view) { Effects.spawn('vntArc', { p: view.S.sh.slice(), r: 70, face: F.face, a0: -120, a1: 10, w: 14, rgb: '90,74,60', life: 0.18 }); },
  vntCoilFx(F, view) { if (view.extra) view.extra.gust = 1; vntDust(F.x - F.face * 10, -6, 2); },
  // o tessen abre num estalo de ferro: o leque fantasma e as faíscas
  vntFanOpenFx(F, view) {
    const h = vntHandOf(view), t = vntTipOf(view);
    Effects.spawn('vntFanGhost', { p: h, r: Math.hypot(t[0] - h[0], t[1] - h[1]) * 1.15 || 60, face: 1, ang: Math.atan2(t[1] - h[1], t[0] - h[0]) / DEG, spread: 150, life: 0.2, alpha: 0.6 });
    vntSparkBurst(t[0], t[1], 4);
  },
  vntRushFx(F) { Effects.spawn('vntStreaks', { p: [F.x + F.face * 40, F.y - 100], dir: F.face, n: 14, len: 130, span: 160, speed: 1200, life: 0.25 }); Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.3 }); },
  vntPierceFx(F, view) { const t = vntTipOf(view); Effects.spawn('vntStreaks', { p: t, dir: F.face, n: 8, len: 120, span: 26, speed: 1500, life: 0.2 }); },
  vntFloorFx(F, view) { const x = view.S.fF[0]; vntDust(x, -4, 3); },
  // a meia-lua de ferro: o rastro do arco, sem coluna de ar
  vntCrescentFx(F, view) { const sh = view.S.sh; Effects.spawn('vntArc', { p: [sh[0], sh[1] + 10], r: 96, face: F.face, a0: 80, a1: -100, w: 16, life: 0.22 }); },
  vntKickArc(F, view) { Effects.spawn('vntArc', { p: view.S.hip.slice(), r: 96, face: F.face, a0: 70, a1: -70, w: 12, life: 0.16 }); },
  vntSweepFx(F) { Effects.spawn('vntArc', { p: [F.x, -30], r: 100, face: F.face, a0: 170, a1: 10, w: 12, life: 0.2 }); Effects.spawn('vntDustRun', { x: F.x + F.face * 60, dir: F.face, n: 8 }); },
  // a Lufada saindo: o corte e os riscos
  vntGustFx(F, view) { const p = vntTipOf(view); Effects.spawn('vntArc', { p: vntHandOf(view), r: 60, face: F.face, a0: -100, a1: 40, w: 14, life: 0.18 }); Effects.spawn('vntStreaks', { p, dir: F.face, n: 8, len: 90, span: 80, speed: 900, life: 0.2 }); },
  // a vela que enche: as mangas e o rangido do mastro
  vntSailFx(F, view) { if (view.extra) view.extra.gust = 1; Effects.spawn('vntStreaks', { p: [F.x - F.face * 30, F.y - 110], dir: F.vntRumo || F.face, n: 10, len: 100, span: 160, speed: 800, life: 0.3 }); },
  vntAnchorFx(F, view) {
    const t = vntTipOf(view);
    vntSparkBurst(t[0], -4, 10, -90); vntDust(t[0], -4, 8);
    Effects.spawn('ring', { p: [t[0], -4], r0: 20, r1: 120, w: 5, squash: 0.25, color: VNT_SAFFRON_RGB, life: 0.3 });
    Decals.crack(t[0], 30, 3, 1);
    Camera.shake(5, 0.15);
  },
  vntAnchorPull(F, view) { const t = vntTipOf(view); vntSparkBurst(t[0], t[1], 8); vntDust(F.x + F.face * 40, -6, 6); Effects.spawn('vntArc', { p: view.S.sh.slice(), r: 80, face: F.face, a0: 90, a1: -40, w: 16, life: 0.2 }); },
  vntPullFx(F, view) { const sh = view.S.sh; Effects.spawn('vntArc', { p: sh.slice(), r: 84, face: F.face, a0: 160, a1: 20, w: 14, life: 0.2 }); Effects.spawn('vntStreaks', { p: [F.x + F.face * 120, sh[1]], dir: -F.face, n: 10, len: 100, span: 120, speed: 900, life: 0.26 }); },
  vntDropFx(F, view) { const t = vntTipOf(view); Effects.spawn('vntStreaks', { p: [t[0], t[1] - 40], dir: 1, n: 6, len: 80, span: 40, speed: 600, life: 0.2 }); },
  vntGroundFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 90;
    vntDust(F.x, -4, 10); vntSparkBurst(F.x + F.face * 30, -6, 8);
    Effects.spawn('ring', { p: [F.x, -4], r0: 20, r1: r * 2, w: 6, squash: 0.25, color: VNT_WHITE_RGB, life: 0.3 });
    if (vntK4()) Kairos.wave(F.x, -10, { amp: 14, r: r * 2.4, life: 0.28 });
    Camera.shake(7, 0.2);
  },
  // a rajada rasteira só para o lado do rumo
  vntFloorGustFx(F, view, e) {
    const r = e && e.o && e.o.rumo ? e.o.rumo : F.face;
    Effects.spawn('vntDustRun', { x: F.x, dir: r, n: 14, life: 0.7 });
    Effects.spawn('vntStreaks', { p: [F.x + r * 60, -30], dir: r, n: 12, len: 120, span: 40, speed: 1100, life: 0.3 });
    Effects.spawn('vntFanGhost', { p: [F.x, -14], r: 70, face: r, ang: 0, spread: 150, life: 0.22, alpha: 0.6 });
    Camera.shake(6, 0.18);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // a favor: a Força sobe — os riscos correm no rumo e o sino tilinta
  vntGain(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('vntStreaks', { p: [e.px, e.py], dir: e.rumo, n: 6 + e.gain * 3, len: 120, span: 140, speed: 1100, life: 0.3 });
    vntTag(F.x, F.y - 250, '+' + e.gain, VNT_SAFFRON, 20, e.rumo);
  },
  // a Virada: o vento vira — a biruta gira e o rótulo
  vntTurn(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    vntTag(F.x, F.y - 262, 'VIRADA', '#fff1df', 24, e.rumo);
    Effects.spawn('vntStreaks', { p: [F.x, F.y - 140], dir: e.rumo, n: 16, len: 150, span: 240, speed: 1300, life: 0.4 });
    if (v && v.extra) { v.extra.gust = 1; v.extra.ring = 0.6; }
    Sound.sfx('vntTurn', 0.9);
  },
  // Vento Cruzado: o sino, o rodopio e um quadro de papel
  vntCross(e, G) {
    const F = G.M.fighters[e.slot], D = G.M.fighters[e.target];
    vntTag(D.x, D.y - 270, 'VENTO CRUZADO', '#ffd28a', 28, e.rumo);
    Effects.spawn('ring', { p: [D.x, D.y - 110], r0: 30, r1: 220, w: 8, squash: 0.4, color: VNT_SAFFRON_RGB, life: 0.35 });
    for (let i = 0; i < 3; i++) Effects.spawn('vntArc', { p: [D.x, D.y - 110], r: 70 + i * 20, face: i % 2 ? 1 : -1, a0: -180 + i * 40, a1: 120 + i * 40, w: 12, life: 0.3 });
    if (vntK4()) { Kairos.impactFrame(2, { ink: [13, 15, 18], paper: [255, 241, 223] }); Kairos.gust(D.x, 1.6, 700); Kairos.shot('bump', { dir: e.rumo }); }
    Sound.sfx('vntCross', 1);
    void F;
  },
  // a troca de faixa: o nome da faixa, o uivo
  vntBand(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.band > e.from) { vntTag(F.x, F.y - 240, VNT_BANDS[e.band], e.band >= 4 ? '#ffc276' : VNT_SAFFRON, 18 + e.band * 2, e.rumo); Sound.sfx('vntBand', 0.5 + e.band * 0.1, { pitch: 0.8 + e.band * 0.1 }); }
    if (e.band >= 5 && vntK4()) Kairos.grade({ sat: 1.08, tint: [1.06, 1.0, 0.92], contrast: 1.05 }, 0.8, 0.4);
  },
  vntCalm(e, G) {
    const F = G.M.fighters[e.slot];
    vntTag(F.x, F.y - 240, 'CALMARIA', '#b9b2a4', 22);
    Sound.sfx('vntCalm', 0.8);
  },
  // Ancorar aguentou: o tessen crava mais fundo, faíscas e o rótulo
  vntAnchorHold(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], t = vntTipOf(v);
    vntSparkBurst(t[0], -6, 14, -90);
    Effects.spawn('ring', { p: [F.x, F.y - 110], r0: 20, r1: 140, w: 6, color: VNT_SAFFRON_RGB, life: 0.3 });
    vntTag(F.x, F.y - 250, 'ANCORADO', '#e2b06a', 24);
    if (vntK4()) Kairos.shot('tap', { dir: F.face });
    Sound.sfx('vntAnchor', 1, { pitch: 1.15 });
  },
});
