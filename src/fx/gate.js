// Arcanos — Mestre dos Portais: impactos, projéteis, golpes e os eventos das Portas do Avesso.
// Linguagem: LATÃO E MADEIRA. A chave que bate solta faíscas de latão e um arco âmbar; o arrombo e as folhas soltam
// lascas de madeira escura; a Rebatida é um estalo de taco com a luz do Dia por trás. Cada travessia é um sopro com eco
// e o SININHO DE PORTA DE LOJA, mais agudo quanto maior o Momento, com o contorno da boca acendendo na entrada e na saída.
// As portas em si estão em fx/gate-extra.js; os combos fluidos em fx/gate-combo.js; o supremo em fx/gate-cine.js.
'use strict';

const prtK4 = () => typeof Kairos !== 'undefined';
const PRT_BRASS_ARR = [241, 207, 122], PRT_WOOD_ARR = [92, 70, 54], PRT_DAY_ARR = [255, 224, 138], PRT_NIGHT_ARR = [157, 140, 255];

Object.assign(PROJ_SFX, { prtKey: 'prtThrow' });
Object.assign(MVFX_SFX, {
  prtRingFx: ['prtTap', 0.3], prtTeethFx: ['prtWhoosh', 0.25], prtJingleFx: ['prtJingle', 0.35], prtRamFx: ['prtWhoosh', 0.5], prtBoltFx: ['prtWhoosh', 0.55],
  prtBatFx: ['prtWhoosh', 0.6], prtSoleFx: ['prtWhoosh', 0.3], prtSweepFx: ['prtWhoosh', 0.35], prtScissorFx: ['prtWhoosh', 0.4], prtThrowFx: ['prtThrow', 0.7],
  prtLanceFx: ['prtWhoosh', 0.6], prtStabFx: ['prtKeyStick', 0.7], prtTurnFx: ['prtUnlock', 0.6], prtStandFx: ['prtStand', 0.8], prtStompFx: ['prtWhoosh', 0.5],
  prtEmergeFx: ['prtCreak', 0.6], prtStepFx: ['prtJingle', 0.2], prtLatchFx: ['prtUnlock', 0.4], prtHookFx: ['prtWhoosh', 0.4], prtSwingFx: ['prtWhoosh', 0.45],
  prtStompLand: ['prtSlam', 0.6], prtXCall: ['prtXLock', 0.5],
});
Object.assign(ELEMENT_SFX, { prtRamHit: 'prtSlam', prtBatHit: 'prtBat', prtLeafHit: 'prtSlam', prtDoorFallHit: 'prtSlam', prtKeyHit: 'prtJingle' });

// ---------- peças ----------
// arco de chave: meia-lua âmbar com o fio de latão (o giro da chave)
FXD.prtArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.4));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.55 - k * 0.3));
    const W = (e.w || 14) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.15));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || PRT_AMBER_RGB},0.55)`; ctx.fill();
    ctx.strokeStyle = 'rgba(13,15,22,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,214,0.95)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, outer.slice(6)); ctx.stroke();
  },
};
// texto no mundo (REBATIDA, TRANCADA, ARROMBADA…)
FXD.prtTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    const sc = 1 + 0.25 * Math.max(0, 1 - k * 6);
    ctx.font = `700 ${Math.round((e.size || 24) * sc)}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = PRT_INK; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || PRT_BRASS_HI; ctx.fillText(e.text, x, y - k * 22);
  },
};
// o contorno da boca acendendo (entrada e saída de uma travessia): retângulo de pé ou trapézio no chão/teto
FXD.prtMouth = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, rgb = prtSkyRGB(e.kind || 0), g = 1 + k * 0.4;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${rgb},0.95)`; ctx.lineWidth = 5 * (1 - k) + 1;
    if (e.surf === 'floor' || e.surf === 'ceil') {
      const y0 = e.surf === 'floor' ? 0 : PRT_CEIL, up = e.surf === 'floor' ? 1 : -1;
      ctx.beginPath(); ctx.ellipse(e.x, y0 + up * 6, PRT_TRAP_TOP * g, 10 * g, 0, 0, TAU); ctx.stroke();
      const h = 110 * (1 - k), gr = ctx.createLinearGradient(0, y0, 0, y0 - up * h);
      gr.addColorStop(0, `rgba(${rgb},0.3)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = gr; ctx.fillRect(e.x - PRT_TRAP_TOP * 0.5, up > 0 ? y0 - h : y0, PRT_TRAP_TOP, h);
    } else {
      const w = PRT_DOOR_W * g, h = PRT_DOOR_H * g;
      ctx.strokeRect(e.x - w / 2, -h, w, h);
      ctx.fillStyle = `rgba(${rgb},0.12)`; ctx.fillRect(e.x - w / 2, -h, w, h);
    }
  },
};
// a chave cravada: o anel gira um quarto de volta enquanto a porta aquece
FXD.prtStuck = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), L = 70, s = 0.8, a = e.ang, ux = Math.cos(a), uy = Math.sin(a);
    const turn = Ease.io(Math.min(1, k * 1.6)) * Math.PI / 2;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    // a chave entra até a metade: só o anel e a haste ficam para fora
    prtDrawKey(ctx, e.x - ux * L * 0.55, e.y - uy * L * 0.55, ux, uy, L * 0.62, s, Math.cos(turn) >= 0 ? 1 : -1, 0.6 + 0.4 * Math.sin(k * Math.PI));
  },
};
// linhas de velocidade presas a uma direção (saída de porta rápida)
FXD.prtStreaks = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 8, rr = rng(e.seed), vx = e.vx, vy = e.vy, L = Math.hypot(vx, vy) || 1, ux = vx / L, uy = vy / L;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const off = (rr() - 0.5) * 90, back = 30 + rr() * 60, len = 60 + rr() * 90 * Math.min(1, L / 1600);
      const cx = e.x - uy * off - ux * back - ux * k * 40, cy = e.y + ux * off - uy * back - uy * k * 40;
      ctx.strokeStyle = i % 3 ? `rgba(${prtSkyRGB(e.kind || 0)},0.8)` : 'rgba(255,255,255,0.9)'; ctx.lineWidth = i % 3 ? 2 : 3;
      poly(ctx, [[cx, cy], [cx - ux * len, cy - uy * len]]); ctx.stroke();
    }
  },
};
const prtTag = (x, y, text, color, size = 24) => Effects.spawn('prtTag', { p: [x, y], text, color, size, life: 1 });
function prtSparks(x, y, n = 8, dir = -90, spread = 160, speed = 520, rgb = PRT_BRASS_ARR) {
  Particles.burst(PT.STREAK, x, y, n, { dir, spread, speed, size: 2, life: 0.32, drag: 2.2, alpha: 1, rgb });
}
function prtSplinters(x, y, n = 8, dir = -90, spread = 140, speed = 520) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir, spread, speed, size: 5, life: 0.9, drag: 0.6, grav: 1500, spin: 16, rgb: PRT_WOOD_ARR });
}
function prtDust(x, n = 6, speed = 240) {
  Particles.burst(PT.DUST, x, -4, n, { dir: -90, spread: 170, speed, size: 14, flat: 0.35, rise: 4, life: 0.5, alpha: 0.3, grow: 1.6, drag: 3.4, rgb: DUST_RGB });
}
const prtTipOf = view => (view && view.S ? view.S.tip || view.S.hF : [0, -120]);
const prtFootOf = view => (view && view.S ? view.S.fF : [0, 0]);

// ---------- impactos ----------
function prtHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 32 * s, color: PRT_AMBER_RGB, spikeColor: '255,246,214', spikes: 7 });
  prtSparks(x, y, Math.round(5 + dmg / 12), dir > 0 ? -25 : -155, 130, 520 * s);
  if (big) {
    if (prtK4()) { Kairos.impactFrame(2, { ink: [13, 15, 22], paper: [255, 240, 205] }); Kairos.shot('slam', { dir }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90 + big * 40, w: 5, color: PRT_AMBER_RGB, life: 0.24 });
    Camera.shake(5 + big * 4, 0.24);
  }
}
Object.assign(FXP.hitTypes, {
  // a chave lançada: tilinta e gira, faíscas de latão
  prtKeyHit: (x, y, dir, big, dmg) => { prtHitCore(x, y, dir, dmg, 1); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60, w: 3, color: '241,207,122', life: 0.18 }); },
  // os toques leves: o anel e os dentes
  prtTap: (x, y, dir, big, dmg) => { prtHitCore(x, y, dir, dmg, 0.85); Effects.spawn('prtArc', { p: [x - dir * 30, y], r: 46, face: dir, a0: -80, a1: 50, w: 8, life: 0.14 }); },
  // o arrombo: pancada seca de aríete na madeira
  prtRamHit: (x, y, dir, big, dmg) => {
    prtHitCore(x, y, dir, dmg, 1.3, 1 + big);
    prtSplinters(x, y, 10, dir > 0 ? -20 : -160, 90, 620);
    if (prtK4()) Kairos.wave(x, y, { amp: 14, r: 240, life: 0.26 });
  },
  // o ferrolho: a lingueta correndo, um risco longo de luz
  prtBoltHit: (x, y, dir, big, dmg) => {
    prtHitCore(x, y, dir, dmg, 1.2, 1);
    Effects.spawn('speedlines', { dir, life: 0.16, n: 8, alpha: 0.3 });
    Effects.spawn('prtArc', { p: [x - dir * 60, y], r: 70, face: dir, a0: -20, a1: 20, w: 12, life: 0.16 });
  },
  // a Rebatida: estalo de taco, a luz do Dia por trás
  prtBatHit: (x, y, dir, big, dmg) => {
    prtHitCore(x, y, dir, dmg, 1.5, 1 + big);
    Effects.spawn('prtArc', { p: [x - dir * 40, y + 50], r: 110, face: dir, a0: 80, a1: -70, w: 20, life: 0.22, rgb: PRT_DAY_RGB });
    if (prtK4()) { Kairos.light(x, y, [255, 224, 138], 300, 0.25, 0.7); Kairos.chroma(0.2, 0.14); }
  },
  // a sola e os chutes
  prtSoleHit: (x, y, dir, big, dmg) => { prtHitCore(x, y, dir, dmg, 1, big); Effects.spawn('ring', { p: [x, y], r0: 8, r1: 70, w: 4, squash: 0.6, color: '255,246,214', life: 0.16 }); },
  // a batida no chão / a porta de pé caindo
  prtSlamHit: (x, y, dir, big, dmg) => { prtHitCore(x, y, dir, dmg, 1.2, 1); prtSplinters(x, -10, 8); prtDust(x, 6, 280); Decals.crack(x, 40, 4, 2); },
  // o gancho no tornozelo: o palhetão puxa para cima
  prtHookHit: (x, y, dir, big, dmg) => { prtHitCore(x, y, dir, dmg, 1.1, 1); Effects.spawn('prtArc', { p: [x, y - 40], r: 70, face: dir, a0: 120, a1: -60, w: 14, life: 0.2 }); prtDust(x, 4); },
  // a chave girada no peito: a fechadura acende nele
  prtUnlockHit: (x, y, dir, big, dmg) => {
    prtHitCore(x, y, dir, dmg, 1.3, 1);
    Effects.spawn('prtMouth', { x, surf: 'stand', kind: 0, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 70, r1: 6, w: 5, color: PRT_DAY_RGB, life: 0.22 });
  },
  // folha de porta batendo
  prtLeafHit: (x, y, dir, big, dmg) => { prtHitCore(x, y, dir, dmg, 1.1, big); prtSplinters(x, y, 6, dir > 0 ? -30 : -150, 120, 480); },
  // cuspido pela porta
  prtSpitHit: (x, y, dir, big, dmg) => { prtHitCore(x, y, dir, dmg, 1.3, 1); Effects.spawn('prtStreaks', { x, y, vx: dir * 1400, vy: 0, n: 10, kind: 1 }); },
  // a porta inteira cai em cima
  prtDoorFallHit: (x, y, dir, big, dmg) => {
    prtHitCore(x, y, dir, dmg, 1.6, 2);
    prtSplinters(x, -20, 16, -90, 170, 700); prtDust(x, 10, 360); Decals.crack(x, 70, 6, 3);
    if (prtK4()) Kairos.wave(x, -10, { amp: 18, r: 300, life: 0.3 });
  },
});

// ---------- projéteis ----------
// a Chave-Mestra girando no ar (com o rastro âmbar); depois de atravessar uma porta, a luz da Noite
PROJ.prtKey.draw = (ctx, P, x, y) => {
  const a = P.spin || 0, L = 104, ux = Math.cos(a), uy = Math.sin(a), passed = !!P.hitOverride && P.hitOverride.dmg > PRT_KEY_DMG;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 3; i++) {
    const b = a - (P.face || 1) * i * 0.35;
    ctx.strokeStyle = `rgba(${passed ? PRT_NIGHT_RGB : PRT_AMBER_RGB},${0.32 - i * 0.08})`; ctx.lineWidth = 7 - i * 1.5;
    ctx.beginPath(); ctx.arc(x, y, L * 0.5, b - 0.35, b + 0.35); ctx.stroke();
  }
  ctx.restore();
  prtDrawKey(ctx, x - ux * L / 2, y - uy * L / 2, ux, uy, L, 0.85, P.face || 1, passed ? 1 : 0.4);
  if (passed) prtGlow(ctx, [x, y], 50, 0.6, PRT_NIGHT_RGB);
};
// a rede da travessia não se desenha (as portas são do fx/gate-extra.js)
PROJ.prtNet.draw = () => {};

// ---------- o corpo que atravessou: a vista volta ao lugar novo ----------
// zera o histórico e põe ready = false em todo pano, corda e enxame do aparelho (de qualquer lutador do elenco)
function prtResetView(view, n) {
  if (!view) return;
  if (view.extra && view.extra.prtTeleport) { view.extra.prtTeleport(n); return; }
  if (view.hist) view.hist.length = 0;
  view.Sprev = null;
  for (const cl of view.cloths || []) cl.ready = false;
  if (view.tassel) view.tassel.ready = false;
  const seen = new Set();
  const walk = (o, depth) => {
    if (!o || typeof o !== 'object' || seen.has(o) || depth > 3) return;
    seen.add(o);
    if (o instanceof PhysRope || o instanceof OrbitSwarm || (typeof Cloth !== 'undefined' && o instanceof Cloth)) { o.ready = false; return; }
    if (o === view) return;
    for (const k in o) { if (k === 'F' || k === 'S' || k === 'view') continue; const v = o[k]; if (v && typeof v === 'object' && !ArrayBuffer.isView(v)) walk(v, depth + 1); }
  };
  walk(view.extra, 0);
  walk(view.chains, 1);
}
const prtNormal = (surf, n) => (surf === 'floor' ? [0, -1] : surf === 'ceil' ? [0, 1] : [n || 1, 0]);
const prtMouthX = (surf, x, n) => (surf === 'wall' ? x + n * (PRT_DOOR_W / 2 + 12) : x);

// ---------- golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: a camada das portas existe; a entrada (porta de pé atrás dele) e a vitória (a porta fecha)
  'frame.gate'(F, view) {
    if (!Effects.list.some(e => e.type === 'prtDoors' && e.slot === F.slot)) Effects.spawn('prtDoors', { slot: F.slot, life: 1e7 });
    if (!view || !view.S) return;
    if (F.anim === 'intro' && F.af === 1) Effects.spawn('prtIntroDoor', { x: F.x - F.face * 66, n: F.face, kind: F.slot, open: 1, life: 1.6 });
    if (F.anim === 'victory' && F.af === 1) Effects.spawn('prtIntroDoor', { x: F.x - F.face * 70, n: F.face, kind: 1 - F.slot, open: 0, life: 1.8 });
    if (F.anim === 'intro' && (F.af === 94 || F.af === 18)) { Sound.sfx(F.af === 18 ? 'prtCreak' : 'prtUnlock', 0.6); }
    if (F.st === 'run' && view.extra && view.extra.t % 7 === 0) prtDust(F.x - F.face * 20, 2, 160);
  },
  'land.gate'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 1200) { prtDust(F.x, 6, 300); Sound.sfx('prtSlam', 0.3, { pitch: 1.3 }); }
  },
  'jump.gate'(F) { prtDust(F.x, 3, 200); },
  'dash.gate'(F, view) { const h = view && view.S ? view.S.hip : [F.x, -90]; Effects.spawn('prtArc', { p: [h[0] - F.face * 30, h[1] + 20], r: 60, face: -F.face, a0: -40, a1: 60, w: 9, life: 0.18 }); },
  'airdash.gate'(F, view, dx) { Effects.spawn('prtStreaks', { x: F.x, y: F.y - 100, vx: dx * 900, vy: 0, n: 6, kind: F.slot }); },

  prtRingFx(F, view) { const p = prtTipOf(view), b = view.S.butt || p; Effects.spawn('prtArc', { p: view.S.sh.slice(), r: Math.hypot(b[0] - view.S.sh[0], b[1] - view.S.sh[1]) || 60, face: F.face, a0: -60, a1: 20, w: 8, life: 0.14 }); },
  prtTeethFx(F, view) { Effects.spawn('prtArc', { p: view.S.sh.slice(), r: 96, face: F.face, a0: -110, a1: 10, w: 11, life: 0.16 }); },
  prtJingleFx(F, view) { const ex = view && view.extra; if (ex && ex.S) { const b = prtBeltPt(ex.S, prtFrame(ex.S)); ex.ring.kick(b[0], b[1], -F.face * 500, -400, 140); for (const c of ex.charms) c.kick(b[0], b[1], -F.face * 400, -500, 160); } },
  prtRamFx(F, view) { const p = view.S.butt || view.S.hF; Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.3 }); prtSparks(p[0], p[1], 4, F.face > 0 ? 180 : 0, 40, 300); },
  prtBoltFx(F, view) { const p = prtTipOf(view); Effects.spawn('prtArc', { p: [p[0] - F.face * 70, p[1]], r: 70, face: F.face, a0: -12, a1: 12, w: 10, life: 0.16, rgb: PRT_DAY_RGB }); },
  prtBatFx(F, view) { Effects.spawn('prtArc', { p: view.S.hip.slice(), r: 120, face: F.face, a0: 110, a1: -100, w: 18, life: 0.22, rgb: PRT_DAY_RGB }); },
  prtSoleFx(F, view) { const p = prtFootOf(view); Effects.spawn('ring', { p, r0: 6, r1: 46, w: 3, squash: 0.5, color: '255,246,214', life: 0.14 }); },
  prtSweepFx(F) { Effects.spawn('prtArc', { p: [F.x, -30], r: 100, face: F.face, a0: 170, a1: 10, w: 12, life: 0.2 }); prtDust(F.x + F.face * 70, 5, 260); },
  prtScissorFx(F, view) { Effects.spawn('prtArc', { p: view.S.hip.slice(), r: 92, face: F.face, a0: 70, a1: -60, w: 12, life: 0.18 }); },
  prtThrowFx(F, view) { const p = view.S.hF; prtSparks(p[0], p[1], 5, F.face > 0 ? -20 : -160, 50, 380); },
  prtLanceFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 10, alpha: 0.35 }); const p = prtTipOf(view); Effects.spawn('ring', { p, r0: 40, r1: 6, w: 3, color: PRT_DAY_RGB, life: 0.14 }); },
  prtStabFx(F) { const x = F.x + F.face * 140; prtSparks(x, -4, 10, -90, 120, 500); prtDust(x, 5, 260); Decals.crack(x, 30, 4, 2); },
  prtTurnFx(F, view) { const p = prtTipOf(view); Effects.spawn('ring', { p, r0: 50, r1: 8, w: 4, color: PRT_DAY_RGB, life: 0.2 }); prtSparks(p[0], p[1], 6, -90, 360, 300); },
  prtStandFx(F) { const x = F.x - F.face * 90; prtDust(x, 8, 300); Camera.shake(4, 0.16); },
  prtStompFx(F, view) { const p = prtFootOf(view); Effects.spawn('prtStreaks', { x: p[0], y: p[1], vx: 0, vy: 1500, n: 7, kind: F.slot }); },
  prtStompLand(F) { prtDust(F.x, 10, 380); prtSplinters(F.x, -6, 5); Effects.spawn('ring', { p: [F.x, -4], r0: 10, r1: 140, w: 5, squash: 0.25, color: PRT_AMBER_RGB, life: 0.3 }); Camera.shake(6, 0.2); },
  prtEmergeFx(F, view) { const ex = view && view.extra; if (ex) ex.jolt = 1; Effects.spawn('prtMouth', { x: F.x, surf: F.y < -10 ? 'ceil' : 'stand', kind: F.slot, life: 0.3 }); },
  prtStepFx(F) { prtDust(F.x + F.face * 30, 2, 140); },
  prtLatchFx(F) { Effects.spawn('prtArc', { p: [F.x, -40], r: 80, face: F.face, a0: 150, a1: 20, w: 10, life: 0.18 }); },
  prtHookFx(F, view) { const p = prtTipOf(view); Effects.spawn('prtArc', { p: [p[0], p[1] - 40], r: 60, face: F.face, a0: 120, a1: -40, w: 12, life: 0.2 }); },
  prtSwingFx(F, view) { Effects.spawn('prtArc', { p: view.S.hip.slice(), r: 110, face: -F.face, a0: -60, a1: 160, w: 14, life: 0.22 }); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // porta nova: a chave gira na fechadura; com o par, as duas folhas rangem e abrem
  prtDoorOpen(e) {
    Effects.spawn('ring', { p: [prtMouthX(e.surf, e.px, e.n), e.py], r0: 60, r1: 8, w: 4, color: prtSkyRGB(e.kind), life: 0.24 });
    Sound.sfx('prtUnlock', 0.7);
    if (e.pair) { Sound.sfx('prtOpen', 0.8); Sound.sfx('prtCreak', 0.5, { pitch: 0.9 }); }
  },
  // porta que fecha: as folhas batem
  prtDoorClose(e) {
    const D = Effects.list.find(x => x.type === 'prtDoors' && x.slot === e.slot), L = D && D.leaves ? D.leaves[e.id] : null;
    Effects.spawn('prtShut', { d: { surf: e.surf, x: e.px, n: e.n, kind: e.kind, warm: 0, lockT: 0 }, slot: e.slot, a0: L ? L.a : 0, life: 0.45 });
    Sound.sfx('prtSlam', e.why === 'life' ? 0.4 : 0.75, { pitch: e.why === 'replace' ? 1.2 : 1 });
    if (e.why === 'hit' || e.why === 'fall') prtSplinters(prtMouthX(e.surf, e.px, e.n), e.surf === 'ceil' ? PRT_CEIL : e.surf === 'floor' ? -6 : -100, 6);
  },
  // trancou: faísca na fechadura
  prtLocked(e) {
    prtSparks(prtMouthX(e.surf, e.px, e.n), e.py, 10, -90, 360, 420, [255, 140, 80]);
    if (e.why !== 'pocket') prtTag(prtMouthX(e.surf, e.px, e.n), e.py - 60, 'TRANCADA', '#ff9a6a', 20);
    Sound.sfx('prtLocked', 0.7);
  },
  // a chave cravou longe demais: tilinta e some
  prtFizz(e) { prtSparks(e.px, e.py, 6, -90, 200, 260); Sound.sfx('prtJingle', 0.3, { pitch: 1.4 }); },
  // a chave cravou: fica cravada girando um quarto de volta
  prtKeyStick(e) {
    const ang = e.surf === 'floor' ? Math.PI / 2 : e.surf === 'ceil' ? -Math.PI / 2 : e.px > 0 ? 0 : Math.PI;
    Effects.spawn('prtStuck', { x: e.px, y: e.surf === 'floor' ? -2 : e.py, ang, life: 0.32 });
    prtSparks(e.px, e.surf === 'floor' ? -4 : e.py, 8, ang * 180 / Math.PI + 180, 90, 420);
    if (e.surf === 'floor') prtDust(e.px, 4, 200);
  },
  // a travessia: o sopro, o sininho (mais agudo com o Momento), as bocas acesas e a vista do corpo no lugar novo
  prtPass(e, G) {
    const view = G.views[e.slot], nOut = prtNormal(e.sout, e.nout);
    prtResetView(view, nOut);
    Effects.spawn('prtMouth', { x: prtMouthX(e.sin, e.x0, e.nin), surf: e.sin, kind: e.kin, life: 0.24 });
    Effects.spawn('prtMouth', { x: prtMouthX(e.sout, e.px, e.nout), surf: e.sout, kind: e.kout, life: 0.3 });
    if (Math.hypot(e.vx, e.vy) > 900) Effects.spawn('prtStreaks', { x: e.px, y: e.py - 90, vx: e.vx, vy: e.vy, n: 9, kind: e.kout });
    Sound.sfx('prtWhoosh', 0.5);
    Sound.sfx('prtBell', 0.55, { pitch: 0.9 + clamp((e.mom || 0) / 3600, 0, 1) * 1.1 });
    if (e.loops >= 3 && prtK4()) Kairos.chroma(0.15, 0.12);
  },
  // o Porteiro sai de lado pela outra porta (saída vista)
  prtOut(e, G) {
    const view = G.views[e.slot];
    prtResetView(view, prtNormal(e.surf, e.n));
    Effects.spawn('prtMouth', { x: e.px, surf: e.surf, kind: e.kind, life: 0.34 });
    Sound.sfx('prtCreak', 0.7, { pitch: 1.15 }); Sound.sfx('prtOpen', 0.5);
  },
  // projétil pelas portas
  prtProjPass(e) {
    Effects.spawn('prtMouth', { x: prtMouthX(e.sin, e.x0, 1), surf: e.sin, kind: e.kin, life: 0.18 });
    Effects.spawn('prtMouth', { x: e.px, surf: e.sout, kind: e.kout, life: 0.22 });
    Sound.sfx('prtBell', 0.35, { pitch: e.key ? 1.7 : 1.4 });
  },
  // arrombou: lascas e o estalo
  prtPick(e) {
    prtSplinters(e.px, e.py, 12, -90, 200, 560);
    prtTag(e.px, e.py - 70, 'ARROMBADA', '#e8d6b8', 20);
    Sound.sfx('prtPick', 0.9);
  },
  // a Rebatida cobrou o Momento
  prtRebatida(e, G) {
    if (G && G.M && (e.slot === 0 || e.slot === 1)) prtHudBat[e.slot] = { bonus: e.bonus, f: G.M.frame, M: G.M };
    prtTag(e.px, e.py - 90, 'REBATIDA +' + e.bonus, PRT_AMBER, e.bat ? 30 : 24);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 20, r1: 200, w: 8, color: PRT_DAY_RGB, life: 0.32 });
    if (prtK4()) { Kairos.impactFrame(2, { ink: [13, 15, 22], paper: [255, 236, 190] }); Kairos.bloom(0.4, 0.3); }
    Camera.shake(8 + Math.min(10, e.bonus / 10), 0.28);
    Sound.sfx('prtBat', 1, { pitch: 0.85 });
  },
});

// a porta de pé da entrada (abre atrás dele e ele sai de lado) e da vitória (fecha atrás dele)
FXD.prtIntroDoor = {
  layer: 'back', life: 1.6,
  draw(ctx, e, age) {
    const k = age / e.life, fade = k < 0.08 ? k / 0.08 : k > 0.85 ? (1 - k) / 0.15 : 1;
    const u = clamp(age / 0.35, 0, 1), a = e.open ? (k < 0.6 ? Ease.o(u) * (1 + 0.15 * Math.sin(u * 9) * (1 - u)) : lerp(1, 0, clamp((k - 0.6) / 0.15, 0, 1)))
      : (k < 0.45 ? 1 : Math.max(0, 1 - (k - 0.45) / 0.1) - 0.12 * Math.sin(clamp((k - 0.55) / 0.2, 0, 1) * Math.PI));
    ctx.globalAlpha = fade;
    prtDrawUpright(ctx, { x: e.x, n: e.n, a, kind: e.kind, t: Effects.time, slot: e.kind, warm: 0, locked: false, ghost: false });
  },
};
