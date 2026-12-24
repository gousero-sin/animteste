// Vendaval: impactos, projéteis, efeitos dos golpes e os eventos da mecânica. Linguagem: AR DESENHADO (fitas brancas de
// contorno de tinta com o fio açafrão, que correm no sentido da corrente), BAMBU (o estalo oco do colmo, lascas verdes) e
// FOLHAS DE BAMBU (verdes, finas, de contorno de tinta) que o vento dele leva — é o que faz o ar ler em qualquer fundo. As
// correntes e o redemoinho no palco ficam em fx/vendaval-extra.js; os combos em fx/vendaval-combo.js; o supremo em
// fx/vendaval-cine.js.
'use strict';

const vdvK4 = () => typeof Kairos !== 'undefined';
const VDV_KIND_TAGS = new Set(['FAIXA', 'COLUNA', 'DESCIDA']);
const VDV_WHITE_RGB = '255,250,236', VDV_DUST_ARR = [214, 196, 168], VDV_BAMBOO_RGB = '167,162,78';
// a folha de bambu do Kairos: uma lança fina e achatada
if (vdvK4()) Kairos.defineKind('vdvLeaf', T => { const sh = new T.Shape(); sh.moveTo(-1, 0); sh.quadraticCurveTo(-0.2, -0.26, 1, 0); sh.quadraticCurveTo(-0.2, 0.2, -1, 0); return new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); });

Object.assign(PROJ_SFX, { vdvMoon: 'vdvGust', vdvBullet: 'vdvBlow', vdvTornado: 'vdvSwirl' });
Object.assign(MVFX_SFX, {
  vdvTipFx: ['vdvKnock', 0.25], vdvRevFx: ['vdvWhistle', 0.35], vdvBreathFx: ['vdvBreath', 0.5], vdvBlowFx: ['vdvBlow', 0.7], vdvRushFx: ['vdvGust', 0.5],
  vdvLanceFx: ['vdvLance', 0.6], vdvDustFx: ['vdvSweep', 0.2], vdvSpinFx: ['vdvSwirl', 0.5], vdvKickArc: ['vdvGust', 0.3], vdvLeafSweepFx: ['vdvLeaves', 0.5],
  vdvSmashFx: ['vdvGust', 0.5], vdvMoonFx: ['vdvGust', 0.6], vdvBandFx: ['vdvDraw', 0.7], vdvPlantFx: ['vdvKnock', 0.5], vdvColFx: ['vdvDraw', 0.7],
  vdvSkyFx: ['vdvDraw', 0.7], vdvVacFx: ['vdvDraw', 0.6], vdvTwistFx: ['vdvSwirl', 0.7], vdvWhistleFx: ['vdvWhistle', 0.8], vdvAirBlowFx: ['vdvBlow', 0.6],
  vdvDropFx: ['vdvSwirl', 0.5], vdvLandGustFx: ['vdvSweep', 0.7], vdvSurfFx: ['vdvGust', 0.3], vdvMiniBandFx: ['vdvDraw', 0.4], vdvMiniColFx: ['vdvSwirl', 0.45], vdvMiniDownFx: ['vdvGust', 0.4], vdvThreadFx: ['vdvWhistle', 0.3], vdvPullFx: ['vdvWhistle', 0.4],
  vdvSwirlFx: ['vdvSwirl', 0.4], vdvGroundFx: ['vdvKnockHeavy', 0.5], vdvXCall: ['vdvFlute', 0.8],
});
Object.assign(ELEMENT_SFX, { vdvTap: 'vdvKnock', vdvHeavy: 'vdvKnockHeavy', vdvGust: 'vdvGust', vdvBlast: 'vdvBlow', vdvLeaf: 'vdvLeaves', vdvXHit: 'vdvXHit' });

// ---------- peças ----------
// meia-lua de ar: o corte branco com contorno de tinta, o fio açafrão por dentro e os fiapos que se soltam da ponta
FXD.vdvArc = {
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
    ctx.fillStyle = `rgba(${e.rgb || VDV_WHITE_RGB},0.9)`; ctx.fill();
    ctx.strokeStyle = 'rgba(13,15,18,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = `rgba(${VDV_SAFFRON_RGB},0.95)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, inner.slice(3, 14)); ctx.stroke();
  },
};
// riscos de vento: fitas finas que correm numa direção (o sopro de um golpe)
FXD.vdvStreaks = {
  layer: 'front', life: 0.35,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 10, dir = e.dir || 1, len = e.len || 120, span = e.span || 140;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const oy = (rr() - 0.5) * span, d = (rr() * 0.6 + 0.4) * (e.speed || 900) * age + rr() * 40, L = len * (0.4 + rr() * 0.6) * (1 - k * 0.6);
      const x0 = x + dir * d, x1 = x0 - dir * L;
      const path = () => { ctx.beginPath(); ctx.moveTo(x1, y + oy); ctx.quadraticCurveTo((x0 + x1) / 2, y + oy - 5, x0, y + oy + Math.sin(i + age * 30) * 2); };
      ctx.globalAlpha = (1 - k) * (0.5 + rr() * 0.5);
      ctx.strokeStyle = 'rgba(13,15,18,0.4)'; ctx.lineWidth = i % 3 ? 3.4 : 4.6; path(); ctx.stroke();
      ctx.strokeStyle = i % 4 === 0 ? `rgba(${VDV_SAFFRON_RGB},0.95)` : `rgba(${VDV_WHITE_RGB},0.95)`; ctx.lineWidth = i % 3 ? 1.6 : 2.6; path(); ctx.stroke();
    }
  },
};
// folhas de bambu soltas num sopro: saem de um ponto num leque e caem rodopiando
FXD.vdvLeaves = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 8;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 140)) * DEG, sp = (e.speed || 520) * (0.4 + rr() * 0.6);
      const px = x + Math.cos(a) * sp * age * (1 - age * 0.6), py = y + Math.sin(a) * sp * age * (1 - age * 0.6) + 260 * age * age * (e.fall !== undefined ? e.fall : 1);
      vdvLeaf(ctx, px, py, a + age * (6 + rr() * 8) * (i % 2 ? 1 : -1), (6 + rr() * 4) * (e.size || 1), 1 - k * k);
    }
  },
};
// o cone de ar do sopro de flauta: abre da ponta do bambu para a frente, com anéis de pressão e riscos
FXD.vdvCone = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, L = (e.len || 240) * Ease.o(Math.min(1, k * 2.4)), H = e.h || 70;
    ctx.globalAlpha = 1 - k;
    const g = ctx.createLinearGradient(x, y, x + f * L, y);
    g.addColorStop(0, 'rgba(255,250,236,0.85)'); g.addColorStop(1, 'rgba(255,250,236,0)');
    vdvFill(ctx, [[x, y - 8], [x + f * L, y - H], [x + f * L, y + H], [x, y + 8]], g, null);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const u = (k * 1.6 + i * 0.3) % 1, cx = x + f * L * u, r = 8 + H * u;
      ctx.strokeStyle = 'rgba(13,15,18,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, y, r * 0.28, r, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = i === 1 ? `rgba(${VDV_SAFFRON_RGB},0.9)` : 'rgba(255,250,236,0.95)'; ctx.lineWidth = 2; ctx.stroke();
    }
  },
};
// a lança de ar: uma faixa reta e afiada que sai da ponta
FXD.vdvLanceAir = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, L = (e.len || 240) * Ease.o(Math.min(1, k * 3));
    ctx.globalAlpha = 1 - k * k;
    const tip = [x + f * L, y], body = [[x, y - 10], [x + f * L * 0.8, y - 6], tip, [x + f * L * 0.8, y + 6], [x, y + 10]];
    vdvFill(ctx, body, 'rgba(255,250,236,0.92)', 'rgba(13,15,18,0.7)', 2);
    ctx.strokeStyle = `rgba(${VDV_SAFFRON_RGB},1)`; ctx.lineWidth = 2; poly(ctx, [[x + f * 10, y], tip]); ctx.stroke();
  },
};
// a espiral de ar que sobe (ou desce, com `down`): o redemoinho curto dos golpes que erguem
FXD.vdvSpiral = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), H = e.h || 220, R = e.r || 50, dn = e.down ? 1 : -1;
    ctx.lineCap = 'round';
    for (let j = 0; j < 2; j++) {
      const pts = [];
      for (let i = 0; i <= 30; i++) { const u = i / 30, a = u * 10 + age * 18 + j * Math.PI; pts.push([x + Math.cos(a) * R * (0.6 + u * 0.6), y + dn * u * H * Ease.o(Math.min(1, k * 2))]); }
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = 'rgba(13,15,18,0.45)'; ctx.lineWidth = 5; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = j ? `rgba(${VDV_SAFFRON_RGB},0.95)` : 'rgba(255,250,236,0.95)'; ctx.lineWidth = 2.4; poly(ctx, pts); ctx.stroke();
    }
  },
};
// texto no mundo (DEVOLVEU, REDEMOINHO, PRESO, o nome da corrente)
FXD.vdvTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    const dx = (e.dir || 0) * Ease.o(k) * 40;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = VDV_INK; ctx.strokeText(e.text, x + dx, y - k * 22);
    ctx.fillStyle = e.color || '#ffd28a'; ctx.fillText(e.text, x + dx, y - k * 22);
  },
};

// ---------- ajudas ----------
const vdvTipOf = view => (view && view.extra && view.extra.bo.tip ? view.extra.bo.tip.slice() : view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const vdvButtOf = view => (view && view.extra && view.extra.bo.butt ? view.extra.bo.butt.slice() : view && view.S && view.S.hB ? view.S.hB.slice() : [0, -100]);
const vdvHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const vdvChestOf = (F, view) => (view && view.S ? [lerp(view.S.hip[0], view.S.neck[0], 0.6), lerp(view.S.hip[1], view.S.neck[1], 0.6)] : [F.x, F.y - 120]);
// rótulos em fila: o novo entra uma linha abaixo dos que já estão vivos ali perto; o mesmo texto não repete; três no máximo
function vdvTag(x, y, text, color, size = 24, dir = 0) {
  if (typeof Effects === 'undefined' || !Effects.list) return null;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'vdvTag' && now - e.t0 < 0.8 && now - e.t0 < e.life && Math.abs(e.p[0] - x) < 380);
  if (near.some(e => e.text === text) || near.length >= 3) return null;
  const n = near.length, low = near.reduce((m, e) => Math.max(m, e.p[1]), -Infinity);
  const e = Effects.spawn('vdvTag', { p: [x, n ? Math.max(y, low + Math.max(26, size * 1.15)) : y], text, color, size, dir, life: 1 });
  if (e && n) e.t0 = now + Math.min(0.3, n * 0.1);
  return e;
}
function vdvDust(x, y, n = 5, dir = 0, speed = 220) {
  Particles.burst(PT.DUST, x, y, n, { dir: dir ? (dir > 0 ? -10 : -170) : -90, spread: dir ? 40 : 160, speed, size: 14, flat: 0.4, rise: 2, life: 0.5, alpha: 0.26, grow: 1.6, drag: 3.2, rgb: VDV_DUST_ARR });
}
function vdvLeafBurst(x, y, n = 6, dir = -90, spread = 140, speed = 520) {
  Effects.spawn('vdvLeaves', { p: [x, y], n, dir, spread, speed, life: 0.9 });
  if (vdvK4() && n >= 8) Kairos.debris('vdvLeaf', x, y, Math.round(n / 3), { speed: speed * 0.8, size: 9, spread: 200, color: 0x6f9a3a, life: 1.2, floats: true });
}

// ---------- impactos ----------
function vdvHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: VDV_WHITE_RGB, spikeColor: VDV_SAFFRON_RGB, spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  Effects.spawn('vdvStreaks', { p: [x, y], dir, n: Math.round(6 + 4 * s), len: 90 * s, span: 110 * s, speed: 1100, life: 0.26 });
  // fim de combo fluido: dois quadros em tinta e papel, a onda e o sopro no pano de todos
  if (big >= 2) {
    if (vdvK4()) { Kairos.impactFrame(2, { ink: [13, 15, 18], paper: [244, 240, 214] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 }); Kairos.gust(x, 1.3, 620); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 150, w: 6, color: VDV_WHITE_RGB, life: 0.26 });
    vdvLeafBurst(x, y, 10, dir > 0 ? -30 : -150, 160, 700);
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // a ponta do bambu: o estalo oco e lascas verdes
  vdvTap: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    Effects.spawn('vdvArc', { p: [x - dir * 30, y], r: 46, face: dir, a0: -60, a1: 40, w: 8, life: 0.15 });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 40, w: 3, color: VDV_BAMBOO_RGB, life: 0.14 });
  },
  vdvKick: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 1 + big * 0.25, big);
    Effects.spawn('vdvArc', { p: [x - dir * 54, y + 10], r: 84, face: dir, a0: 80, a1: -60, w: 14, life: 0.2 });
  },
  vdvHeavy: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 100 + big * 30, w: 4, color: VDV_SAFFRON_RGB, life: 0.2 });
    vdvLeafBurst(x, y, 5 + big * 2, dir > 0 ? -40 : -140);
    if (vdvK4() && big) Kairos.light(x, y, [255, 226, 160], 240, 0.22, 0.5);
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // a lança de ar que fura: a linha reta e o anel
  vdvPierce: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Effects.spawn('vdvStreaks', { p: [x - dir * 40, y], dir, n: 14, len: 160, span: 30, speed: 1600, life: 0.22 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 70, w: 4, squash: 0.5, color: VDV_WHITE_RGB, life: 0.2 });
  },
  // ergue: a espiral que sobe
  vdvUp: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('vdvSpiral', { p: [x, y + 60], h: 200, r: 40, life: 0.35 });
    vdvLeafBurst(x, y + 40, 5, -90, 60, 600);
  },
  // crava: a espiral que desce e o baque
  vdvDown: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    Effects.spawn('vdvSpiral', { p: [x, y - 120], h: 200, r: 44, down: 1, life: 0.32 });
    vdvLeafBurst(x, y, 6, 90, 80, 500);
  },
  // a lâmina de ar e a bala
  vdvGust: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('vdvStreaks', { p: [x, y], dir, n: 16, len: 140, span: 120, speed: 1300, life: 0.32 });
    Effects.spawn('vdvArc', { p: [x - dir * 40, y], r: 70, face: dir, a0: -80, a1: 80, w: 18, life: 0.2 });
    vdvLeafBurst(x, y, 4, dir > 0 ? -20 : -160, 90, 600);
  },
  // o sopro de flauta: o anel de pressão que estoura
  vdvBlast: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 1.3 + big * 0.2, Math.max(1, big));
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 180, w: 8, squash: 0.55, color: VDV_WHITE_RGB, life: 0.28 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 4, squash: 0.55, color: VDV_SAFFRON_RGB, life: 0.24 });
    if (vdvK4()) { Kairos.wave(x, y, { amp: 16, r: 260, life: 0.26 }); Kairos.chroma(0.18, 0.12); }
  },
  // puxa: os riscos voltam para o monge
  vdvPull: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, -dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('vdvStreaks', { p: [x + dir * 60, y], dir: -dir, n: 12, len: 110, span: 120, speed: 1000, life: 0.3 });
    Effects.spawn('vdvArc', { p: [x + dir * 30, y], r: 70, face: -dir, a0: -70, a1: 70, w: 14, life: 0.2 });
  },
  // o rasante de folhas
  vdvLeaf: (x, y, dir, big, dmg) => {
    vdvHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    vdvLeafBurst(x, y, 8, dir > 0 ? -30 : -150, 120, 560);
    vdvDust(x, -6, 4, dir);
  },
});

// ---------- projéteis ----------
// a Meia-Lua de Vento: uma lâmina de ar em meia-lua, branca de contorno de tinta, com folhas presas no vento
PROJ.vdvMoon.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx) || P.face || 1, t = P.t || 0, fast = Math.abs(P.vx) > 760, up = P.vy < -80;
  ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); if (up) ctx.rotate(-0.5); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // os riscos de trás (mais compridos quando a faixa a acelera)
  const tail = clamp(Math.abs(P.vx) / 640, 0.6, 1.6);
  for (let i = 0; i < 6; i++) {
    const oy = (i - 2.5) * 16, L = (40 + (i % 3) * 22) * tail;
    ctx.strokeStyle = i % 2 ? `rgba(${VDV_SAFFRON_RGB},0.6)` : 'rgba(13,15,18,0.35)'; ctx.lineWidth = i % 2 ? 2 : 1.4;
    poly(ctx, [[-10, oy], [-10 - L, oy + Math.sin(t * 0.5 + i) * 3]]); ctx.stroke();
  }
  vdvGlow(ctx, [10, 0], 60, fast ? 0.6 : 0.35);
  const out = [], inn = [], N = 16, h = 54;
  for (let i = 0; i <= N; i++) { const u = i / N, yy = -h + 2 * h * u, bow = 1 - (2 * u - 1) * (2 * u - 1); out.push([-4 + bow * 40, yy]); inn.push([-4 + bow * 12, yy * 0.96]); }
  const g = ctx.createLinearGradient(-4, 0, 36, 0);
  g.addColorStop(0, `rgba(${VDV_SAFFRON_RGB},0.6)`); g.addColorStop(0.5, 'rgba(255,240,210,0.92)'); g.addColorStop(1, 'rgba(255,253,246,0.98)');
  vdvFill(ctx, out.concat(inn.slice().reverse()), g, 'rgba(13,15,18,0.92)', 2.8);
  ctx.strokeStyle = `rgba(${VDV_SAFFRON_RGB},0.95)`; ctx.lineWidth = 2.2; poly(ctx, out.map((p, i) => [lerp(inn[i][0], p[0], 0.45), p[1]]).slice(2, -2)); ctx.stroke();
  // as folhas presas na lâmina
  for (let i = 0; i < 3; i++) { const u = 0.25 + i * 0.25, p = out[Math.round(u * N)]; vdvLeaf(ctx, p[0] - 16 - i * 4, p[1] + Math.sin(t * 0.3 + i) * 4, 0.4 + Math.sin(t * 0.2 + i) * 0.5, 7, 0.95); }
  ctx.restore();
};
// a Bala de Ar: uma bola de ar comprimido com dois anéis girando e o rastro
PROJ.vdvBullet.draw = (ctx, P, x, y) => {
  const t = P.t || 0, a = Math.atan2(P.vy, P.vx);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? `rgba(${VDV_SAFFRON_RGB},0.7)` : 'rgba(255,250,236,0.8)'; ctx.lineWidth = 2; poly(ctx, [[-14, (i - 1.5) * 7], [-50 - i * 10, (i - 1.5) * 9]]); ctx.stroke(); }
  vdvGlow(ctx, [0, 0], 40, 0.6);
  const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 18);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(255,244,220,0.9)'); g.addColorStop(1, `rgba(${VDV_SAFFRON_RGB},0.8)`);
  ctx.fillStyle = g; circle(ctx, 0, 0, 17); ctx.fill();
  ctx.strokeStyle = VDV_INK; ctx.lineWidth = 2.4; circle(ctx, 0, 0, 17); ctx.stroke();
  for (let j = 0; j < 2; j++) { ctx.strokeStyle = j ? `rgba(${VDV_SAFFRON_RGB},1)` : 'rgba(13,15,18,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, 0, 8, 17, t * 0.4 + j * 1.5, 0, TAU); ctx.stroke(); }
  ctx.restore();
};
// o Tornado que Anda: um funil de ar com folhas girando, de contorno de tinta
PROJ.vdvTornado.draw = (ctx, P, x) => {
  const t = P.t || 0, k = Math.min(1, t / 8) * Math.min(1, (P.life - t) / 10);
  vdvFunnel(ctx, x, 0, 200 * k, 18, 62, t, 1, k);
};
// a rajada rasteira do Pouso de Redemoinho
PROJ.vdvGroundGust.draw = (ctx, P, x) => {
  const k = Math.min(1, P.t / 6), r = P.side || 1;
  ctx.save(); ctx.globalAlpha = 1 - k * 0.5; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const y = -8 - i * 11, L = 170 * (0.5 + k * 0.5) * (1 - i * 0.12), path = () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + r * L * 0.5, y - 10, x + r * L, y + 2); };
    ctx.strokeStyle = 'rgba(13,15,18,0.4)'; ctx.lineWidth = 5 - i * 0.6; path(); ctx.stroke();
    ctx.strokeStyle = i % 2 ? `rgba(${VDV_SAFFRON_RGB},0.9)` : `rgba(${VDV_WHITE_RGB},0.95)`; ctx.lineWidth = 3 - i * 0.4; path(); ctx.stroke();
  }
  ctx.restore();
};
// as entidades sem corpo não se desenham como tiro (o palco as desenha: fx/vendaval-extra.js)
PROJ.vdvCorrente.draw = () => {};
PROJ.vdvRedemoinho.draw = () => {};
// o funil: anéis de ar empilhados (estreito embaixo), girando; contorno de tinta, branco e açafrão, e as folhas
function vdvFunnel(ctx, x, y0, H, r0, r1, t, dir, alpha) {
  if (H < 4 || alpha < 0.02) return;
  ctx.save(); ctx.lineCap = 'round';
  // o corpo do funil: um véu claro do chão ao topo
  const body = [[x - r0, y0], [x - r1, y0 - H], [x + r1, y0 - H], [x + r0, y0]], g = ctx.createLinearGradient(0, y0, 0, y0 - H);
  g.addColorStop(0, `rgba(255,250,236,${0.42 * alpha})`); g.addColorStop(1, 'rgba(255,250,236,0.05)');
  ctx.globalAlpha = 1; vdvFill(ctx, body, g, null);
  const n = 8;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), yy = y0 - u * H, r = lerp(r0, r1, u * u * 0.6 + u * 0.4), sway = Math.sin(t * 0.15 + u * 3) * 8 * u, a0 = t * 0.35 * dir + i * 0.9;
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = 'rgba(13,15,18,0.75)'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.ellipse(x + sway, yy, r, r * 0.26, 0, a0, a0 + 4.2); ctx.stroke();
    ctx.strokeStyle = i % 3 === 1 ? `rgba(${VDV_SAFFRON_RGB},1)` : 'rgba(255,250,236,1)'; ctx.lineWidth = 3.2; ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const u = ((t * 0.02 + i * 0.21) % 1), a = t * 0.3 * dir + i * 1.7, r = lerp(r0, r1, u), z = Math.sin(a);
    vdvLeaf(ctx, x + Math.cos(a) * r, y0 - u * H + z * r * 0.2, a * 1.3, 9, alpha * (z > 0 ? 1 : 0.6));
  }
  ctx.restore();
}

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o palco das correntes nasce uma vez por luta; a poeira da corrida; a entrada e a vitória
  'frame.vendaval'(F, view) {
    if (!view || !view.S) return;
    vdvFieldEnsure();
    const ex = view.extra, t = ex ? ex.t : 0;
    if (F.st === 'run' && t % 6 === 0) vdvDust(F.x - F.face * 20, -6, 2, -F.face, 160);
    if (F.anim === 'intro') {
      if (F.af === 2) Effects.spawn('vdvStreaks', { p: [F.x - 80, F.y - 40], dir: F.face, n: 12, len: 140, span: 60, speed: 600, life: 0.9 });
      if (F.af === 60) { vdvDust(F.x, -6, 8); Sound.sfx('vdvKnock', 0.8); }
      if (F.af === 78 || F.af === 92 || F.af === 116) { Sound.sfx('vdvFlute', 0.7, { pitch: F.af === 78 ? 1 : F.af === 92 ? 1.12 : 1.34 }); vdvLeafBurst(F.x + F.face * 40, F.y - 160, 3, -90, 120, 160); }
    }
    if (F.anim === 'victory') {
      if (F.af === 10) { Sound.sfx('vdvKnock', 0.8); vdvDust(F.x + F.face * 24, -6, 6); }
      if (F.af === 22 || F.af === 40) Sound.sfx('vdvFlute', 0.8, { pitch: F.af === 22 ? 1 : 1.26 });
      if (F.af === 36) vdvLeafBurst(F.x, F.y - 60, 10, -90, 90, 420);
    }
  },
  'land.vendaval'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) vdvDust(F.x, -4, 5);
  },
  'jump.vendaval'(F) { Effects.spawn('vdvArc', { p: [F.x, -30], r: 50, face: F.face, a0: 160, a1: 20, w: 8, life: 0.2 }); Sound.sfx('vdvGust', 0.3, { pitch: 1.3 }); },
  'dash.vendaval'(F) {
    vdvDust(F.x - F.face * 20, -6, 3, -F.face, 200);
    Effects.spawn('vdvStreaks', { p: [F.x, F.y - 100], dir: F.face, n: 8, len: 90, span: 140, speed: 900, life: 0.22 });
  },

  vdvTipFx(F, view) { const t = vdvTipOf(view); Effects.spawn('vdvStreaks', { p: t, dir: F.face, n: 5, len: 70, span: 20, speed: 900, life: 0.16 }); },
  vdvRevFx(F, view) { const b = vdvButtOf(view); Effects.spawn('vdvArc', { p: view.S.sh.slice(), r: Math.max(40, Math.hypot(b[0] - view.S.sh[0], b[1] - view.S.sh[1])), face: F.face, a0: 120, a1: -20, w: 12, life: 0.18 }); },
  // o fôlego: o peito enche e um sopro fino sai dos lábios (antes do feitiço)
  vdvBreathFx(F, view) { const h = view.S.head; Effects.spawn('vdvStreaks', { p: [h[0] + F.face * 20, h[1] + 6], dir: -F.face, n: 4, len: 40, span: 16, speed: 300, life: 0.25 }); },
  vdvBlowFx(F, view) {
    const t = vdvTipOf(view);
    Effects.spawn('vdvCone', { p: t, face: F.face, len: 240, h: 70, life: 0.32 });
    Effects.spawn('vdvStreaks', { p: [t[0] + F.face * 60, t[1]], dir: F.face, n: 14, len: 140, span: 100, speed: 1300, life: 0.3 });
    vdvLeafBurst(t[0] + F.face * 40, t[1], 6, F.face > 0 ? -10 : -170, 50, 760);
  },
  vdvRushFx(F) { Effects.spawn('vdvStreaks', { p: [F.x + F.face * 40, F.y - 100], dir: F.face, n: 12, len: 130, span: 160, speed: 1200, life: 0.25 }); },
  vdvLanceFx(F, view) { const t = vdvTipOf(view); Effects.spawn('vdvLanceAir', { p: t, face: F.face, len: 230, life: 0.24 }); },
  vdvDustFx(F, view) { vdvDust(view.S.fF[0], -4, 3); },
  vdvSpinFx(F, view) { const h = view.S.head; Effects.spawn('vdvSpiral', { p: [h[0], h[1] + 40], h: 180, r: 70, life: 0.4 }); vdvLeafBurst(h[0], h[1] - 30, 5, -90, 200, 300); },
  vdvKickArc(F, view) { Effects.spawn('vdvArc', { p: view.S.hip.slice(), r: 96, face: F.face, a0: 70, a1: -70, w: 12, life: 0.16 }); },
  vdvLeafSweepFx(F) { Effects.spawn('vdvArc', { p: [F.x, -30], r: 100, face: F.face, a0: 170, a1: 10, w: 12, life: 0.2 }); vdvLeafBurst(F.x + F.face * 70, -20, 8, F.face > 0 ? -30 : -150, 60, 520); },
  vdvSmashFx(F, view) { const t = vdvTipOf(view); Effects.spawn('vdvSpiral', { p: [t[0], t[1] - 100], h: 160, r: 36, down: 1, life: 0.3 }); },
  vdvMoonFx(F, view) { const h = vdvHandOf(view); Effects.spawn('vdvArc', { p: view.S.sh.slice(), r: 120, face: F.face, a0: -150, a1: 20, w: 22, life: 0.22 }); vdvLeafBurst(h[0], h[1], 3, F.face > 0 ? -20 : -160, 60, 400); },
  vdvBandFx(F) { Effects.spawn('vdvStreaks', { p: [F.x + F.face * 120, F.y - 100], dir: F.face, n: 16, len: 160, span: 90, speed: 1100, life: 0.35 }); vdvLeafBurst(F.x + F.face * 40, -40, 6, F.face > 0 ? -15 : -165, 40, 700); },
  vdvPlantFx(F, view) { const t = vdvTipOf(view); vdvDust(t[0], -4, 5); Effects.spawn('ring', { p: [t[0], -4], r0: 8, r1: 60, w: 3, squash: 0.25, color: VDV_BAMBOO_RGB, life: 0.25 }); },
  vdvColFx(F) { const x = F.x + F.face * 150; Effects.spawn('vdvSpiral', { p: [x, -4], h: 420, r: 60, life: 0.5 }); vdvLeafBurst(x, -10, 10, -90, 40, 900); vdvDust(x, -4, 8); },
  vdvSkyFx(F) { const x = F.x + F.face * 120; Effects.spawn('vdvSpiral', { p: [x, -460], h: 440, r: 60, down: 1, life: 0.45 }); vdvLeafBurst(x, -400, 8, 90, 40, 900); },
  vdvVacFx(F) { Effects.spawn('vdvStreaks', { p: [F.x + F.face * 300, F.y - 100], dir: -F.face, n: 18, len: 160, span: 90, speed: 1300, life: 0.35 }); },
  vdvTwistFx(F) { const x = F.x + F.face * 110; vdvDust(x, -4, 8); vdvLeafBurst(x, -20, 8, -90, 120, 500); if (vdvK4()) Kairos.gust(x, 1, 400); },
  vdvWhistleFx(F, view) { const b = vdvButtOf(view); Effects.spawn('ring', { p: b, r0: 6, r1: 50, w: 3, color: VDV_WHITE_RGB, life: 0.2 }); Effects.spawn('vdvStreaks', { p: [F.x + F.face * 160, F.y - 100], dir: -F.face, n: 12, len: 110, span: 120, speed: 1000, life: 0.3 }); },
  vdvAirBlowFx(F, view) { const t = vdvTipOf(view); Effects.spawn('vdvCone', { p: t, face: F.face, len: 120, h: 34, life: 0.22 }); },
  vdvDropFx(F) { Effects.spawn('vdvSpiral', { p: [F.x + F.face * 30, F.y - 220], h: 180, r: 40, down: 1, life: 0.3 }); },
  vdvLandGustFx(F) {
    for (const d of [-1, 1]) { Effects.spawn('vdvStreaks', { p: [F.x + d * 60, -30], dir: d, n: 10, len: 120, span: 40, speed: 1100, life: 0.3 }); vdvLeafBurst(F.x + d * 40, -10, 5, d > 0 ? -15 : -165, 40, 600); }
    vdvDust(F.x, -4, 10); Camera.shake(6, 0.18);
  },
  // os golpes de direção feitiço: uma corrente pequena que nasce e some (fx/vendaval-extra.js)
  vdvMiniBandFx(F) { const a = F.x - F.face * 60, b = F.x + F.face * 300; vdvMiniSpawn({ kind: 'faixa', x0: Math.min(a, b), x1: Math.max(a, b), yc: F.y - 80, dir: F.face, life: 0.6, pre: 8 }); },
  vdvMiniColFx(F) { vdvMiniSpawn({ kind: 'sobe', cx: F.x + F.face * 30, w: 48, life: 0.55 }); vdvLeafBurst(F.x + F.face * 30, -10, 6, -90, 40, 800); },
  vdvMiniDownFx(F) { vdvMiniSpawn({ kind: 'desce', cx: F.x + F.face * 70, w: 46, top: Math.min(-80, F.y - 10), life: 0.5, pre: 6 }); },
  vdvSurfFx(F) { Effects.spawn('vdvStreaks', { p: [F.x - F.face * 30, F.y - 60], dir: F.face, n: 8, len: 100, span: 100, speed: 800, life: 0.3 }); },
  vdvThreadFx(F, view) { const t = vdvTipOf(view); Effects.spawn('vdvSpiral', { p: [t[0], t[1] + 90], h: 120, r: 18, life: 0.25 }); },
  vdvPullFx(F, view) { const sh = view.S.sh; Effects.spawn('vdvArc', { p: sh.slice(), r: 84, face: F.face, a0: 160, a1: 20, w: 14, life: 0.2 }); Effects.spawn('vdvStreaks', { p: [F.x + F.face * 120, sh[1]], dir: -F.face, n: 10, len: 100, span: 120, speed: 900, life: 0.26 }); },
  vdvSwirlFx(F, view) { Effects.spawn('vdvSpiral', { p: [view.S.hip[0], -4], h: 160, r: 60, life: 0.32 }); },
  vdvGroundFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 90;
    vdvDust(F.x, -4, 10); vdvLeafBurst(F.x + F.face * 30, -10, 8, -90, 160, 520);
    Effects.spawn('ring', { p: [F.x, -4], r0: 20, r1: r * 2, w: 6, squash: 0.25, color: VDV_WHITE_RGB, life: 0.3 });
    if (vdvK4()) Kairos.wave(F.x, -10, { amp: 14, r: r * 2.4, life: 0.28 });
    Camera.shake(7, 0.2);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // o bastão risca uma corrente: o nome dela e o sopro que corre no sentido
  vdvCur(e, G) {
    const F = G.M.fighters[e.slot];
    vdvTag(e.cx, e.kind === 'faixa' ? F.y - 250 : -470, e.kind === 'faixa' ? 'FAIXA' : e.kind === 'sobe' ? 'COLUNA' : 'DESCIDA', '#fff1df', 18, e.kind === 'faixa' ? e.dir : 0);
    Sound.sfx('vdvTalisman', 0.6, { pitch: 0.9 + e.n * 0.1 });
    if (vdvK4()) Kairos.gust(e.cx, 0.8, 420);
  },
  // a corrente some: um sopro de folhas; quebrada pelo golpe, o papel rasgado
  vdvCurEnd(e) {
    if (e.why === 'life' || e.why === 'whirl' || e.why === 'super') return;
    const y = e.kind === 'faixa' ? -100 : -200;
    vdvLeafBurst(e.cx, y, 6, -90, 200, 300);
    if (e.why === 'break') Effects.spawn('vdvStreaks', { p: [e.cx, y], dir: 1, n: 10, len: 80, span: 140, speed: 500, life: 0.3 });
  },
  vdvBreak(e, G) {
    const F = G.M.fighters[e.slot];
    vdvTag(F.x, F.y - 260, e.all ? 'CORRENTES DESFEITAS' : 'CORRENTE QUEBRADA', '#d8d0bc', 20);
    Sound.sfx('vdvBreak', 0.8);
  },
  // a corrente devolveu o tiro do rival
  vdvTurnback(e) {
    vdvTag(e.px, e.py - 90, 'DEVOLVEU', '#ffd28a', 24, e.dir);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 90, w: 5, squash: 0.6, color: VDV_SAFFRON_RGB, life: 0.3 });
    Sound.sfx('vdvTurnback', 0.9);
  },
  // o redemoinho se fecha: a roda, o rótulo e o rugido
  vdvWhirl(e) {
    // os nomes das três correntes saem: a roda toma o lugar delas (nada de rótulo por cima de rótulo)
    for (const t of Effects.list) if (t.type === 'vdvTag' && VDV_KIND_TAGS.has(t.text)) t.life = 0;
    vdvTag(e.cx, -500, 'REDEMOINHO', '#ffd28a', 30);
    vdvLeafBurst(e.cx, -200, 14, -90, 360, 600);
    if (vdvK4()) { Kairos.wave(e.cx, -200, { amp: 22, r: 420, life: 0.4 }); Kairos.gust(e.cx, 1.8, 800); Kairos.shot('bump', { dir: 1 }); }
    Camera.shake(8, 0.3);
    Sound.sfx('vdvWhirl', 1);
  },
  vdvTrap(e, G) {
    const D = G.M.fighters[e.target];
    vdvTag(e.cx, -500, 'PRESO NO OLHO', '#fff1df', 24);
    Effects.spawn('ring', { p: [e.cx, -150], r0: 40, r1: 220, w: 8, squash: 0.35, color: VDV_SAFFRON_RGB, life: 0.35 });
    if (vdvK4()) Kairos.impactFrame(2, { ink: [13, 15, 18], paper: [244, 240, 214] });
    Sound.sfx('vdvTrap', 1);
  },
  vdvFree(e) { vdvLeafBurst(e.cx, -120, 8, -90, 300, 420); },
});

// ---------- o palco das correntes: um efeito por luta, que desenha a partir do estado (fx/vendaval-extra.js) ----------
const VDV_FIELDS = new WeakMap();
function vdvFieldEnsure() {
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M) return;
  const cur = VDV_FIELDS.get(M);
  if (cur && Effects.list.includes(cur[0])) return;
  VDV_FIELDS.set(M, [Effects.spawn('vdvField', { M, life: 1e6 }), Effects.spawn('vdvFieldFront', { M, life: 1e6 })]);
}
