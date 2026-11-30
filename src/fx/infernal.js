// Carcereiro do Inferno — impactos, projéteis, golpes e os eventos da mecânica (a Pena).
// Linguagem: FERRO FRIO. A faísca de ferro é branco-azulada (#dfe6ee), em riscos curtos e lascas; a bota levanta poeira
// seca; a bola treme o chão e deixa rachadura; a lanterna solta cinza e fumaça (só no Bafo e no supremo). Nada de chama
// no chão e nada laranja: quem queima o palco é o Punhos de Lava. As marcas de palco (a chave caída, a argola de ferro)
// têm contorno de tinta e borda de latão. Combos fluidos em fx/infernal-combo.js; o supremo em fx/infernal-cine.js.
'use strict';

const crcK4 = () => typeof Kairos !== 'undefined';
const CRC_COLD_ARR = [223, 230, 238], CRC_IRON_ARR = [108, 106, 116], CRC_DUST_ARR = [150, 140, 128], CRC_ASH_ARR = [141, 138, 134], CRC_BRASS_ARR = [199, 154, 58];
if (crcK4()) {
  // lasca de ferro (cunha fina), floco de cinza (disco mole) e elo de corrente (aro)
  Kairos.defineKind('crcSpark', T => { const g = new T.ConeGeometry(0.22, 1.5, 4, 1); g.rotateZ(Math.PI / 2); return g; });
  Kairos.defineKind('crcAsh', T => { const g = new T.CylinderGeometry(0.6, 0.6, 0.06, 6, 1); g.scale(1, 1, 0.7); return g; });
  Kairos.defineKind('crcLink', T => new T.TorusGeometry(0.6, 0.18, 5, 10));
}

Object.assign(PROJ_SFX, { crcHook: 'crcChain', crcAirHook: 'crcChain', crcXHook: 'crcChain' });
Object.assign(MVFX_SFX, {
  crcHookFx: ['crcHook', 0.25], crcCuffFx: ['crcRattle', 0.3], crcBallLift: ['crcChain', 0.35], crcBallFx: ['crcBall', 0.3], crcStepFx: ['crcStep', 0.6], crcWhipFx: ['crcChain', 0.6],
  crcChainFloor: ['crcBallDrag', 0.5], crcBootFx: ['crcStep', 0.35], crcSpinFx: ['crcChain', 0.5], crcThrowFx: ['crcHook', 0.6], crcHaulFx: ['crcReel', 0.6], crcGateFx: ['crcBall', 0.5],
  crcSweepFx: ['crcBallDrag', 0.8], crcAnchorFx: ['crcAnchor', 0.5], crcSkyFx: ['crcHook', 0.5], crcRingFx: ['crcHang', 0.5], crcWhirlFx: ['crcChain', 0.7], crcYankFx: ['crcPull', 0.8],
  crcStompFx: ['crcStep', 0.9], crcKeyFx: ['crcKeys', 0.5], crcBallDrop: ['crcBall', 0.8], crcLampOpen: ['crcLamp', 0.5], crcLampFx: ['crcLamp', 0.4], crcTopFx: ['crcChain', 0.5], crcXCall: ['crcRattle', 0.9],
});
Object.assign(ELEMENT_SFX, { crcIron: 'crcHook', crcBoot: 'crcBoot', crcBall: 'crcBall', crcLamp: 'crcLamp' });

// ---------- peças ----------
// faíscas frias: riscos curtos que saem do ponto e apagam (ferro contra ferro)
FXD.crcSparks = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, k = age / e.life, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 200) * DEG;
    ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 420) * (0.4 + rr() * 0.6), r1 = sp * age, r0 = Math.max(0, r1 - (10 + rr() * 16) * (1 - k * 0.5));
      const x = e.x + Math.cos(a) * r1, y = e.y + Math.sin(a) * r1 + 300 * age * age;
      ctx.strokeStyle = CRC_INK; ctx.lineWidth = (e.w || 2.4) + 1.6; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0 + 300 * age * age); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = i % 3 ? CRC_COLD : '#ffffff'; ctx.lineWidth = e.w || 2.4; ctx.stroke();
    }
  },
};
// cinza e fumaça da lanterna: flocos que sobem em espiral
FXD.crcAshes = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, k = age / e.life;
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -30) * DEG + (rr() - 0.5) * (e.spread || 70) * DEG, sp = (e.speed || 260) * (0.4 + rr() * 0.6), ph = rr() * TAU;
      const t = age, x = e.x + Math.cos(a) * sp * t * (1 - k * 0.4) + Math.sin(t * 9 + ph) * 8, y = e.y + Math.sin(a) * sp * t - 70 * t * t * 4, sz = (e.size || 4) * (0.6 + rr() * 0.8) * (1 - k * 0.5);
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.fillStyle = i % 4 === 0 ? `rgba(${CRC_EMBER_RGB},0.9)` : i % 2 ? `rgba(${CRC_ASH_RGB},0.95)` : 'rgba(60,56,54,0.9)';
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 7 + ph); ctx.fillRect(-sz, -sz * 0.5, sz * 2, sz); ctx.restore();
    }
  },
};
// texto no mundo (PENA n, TRANCO, PENA CUMPRIDA, CHAVE CAÍDA): letra de carimbo, com os palitos da Pena ao lado
FXD.crcTag = {
  life: 1.1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), pop = Math.min(1, k * 9);
    ctx.globalAlpha = k > 0.72 ? (1 - k) / 0.28 : 1;
    ctx.save(); ctx.translate(x, y - k * 18); ctx.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop); ctx.rotate(-0.04);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = CRC_INK; ctx.strokeText(e.text, 0, 0);
    ctx.fillStyle = e.color || CRC_BRASS_HI; ctx.fillText(e.text, 0, 0);
    if (e.pena !== undefined) crcTallyMarks(ctx, -10, 18, e.pena, 1.2, 1, CRC_COLD, 'rgba(108,106,116,0.45)');
    ctx.restore();
  },
};
// a argola de ferro no ar (Içar, Gancho de Açougue): abre, segura e fecha
FXD.crcRing = {
  layer: 'back', life: 2,
  draw(ctx, e, age) {
    if (e.alive && !e.alive()) { if (!e.endAt) e.endAt = age; if (age - e.endAt > 0.18) { e.life = age; return; } }
    const open = e.endAt ? 1 - clamp((age - e.endAt) / 0.18, 0, 1) : Ease.o(Math.min(1, age / 0.14));
    ctx.globalAlpha = open;
    crcIronRing(ctx, e.x, e.y, (e.r || 20) * (0.6 + 0.4 * open), open);
  },
};
// uma grade de cela (barras de ferro frio): sobe do chão, pisca atrás do rival ou bate e some
FXD.crcBarsFx = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, W = e.w || 150, H = e.h || 250, n = e.n || 6, bent = e.bent || 0;
    const rise = e.rise ? Ease.o(Math.min(1, age / e.rise)) : 1, fall = e.hold ? clamp((age - e.hold) / Math.max(0.01, e.life - e.hold), 0, 1) : k;
    ctx.globalAlpha = (e.alpha || 1) * (1 - fall * fall);
    ctx.save(); ctx.translate(e.x, 0);
    const top = -H * rise;
    ctx.lineCap = 'butt';
    for (const [col, w] of [[CRC_INK, 9], [e.cold ? '#5b6672' : CRC_IRON, 5.4], [e.cold ? CRC_COLD : CRC_IRON_HI, 1.3]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + (W * i) / (n - 1), bow = bent * Math.sin((i / (n - 1)) * Math.PI) * 26 * (e.dir || 1);
        ctx.beginPath(); ctx.moveTo(x + (w < 2 ? -1.8 : 0), 0); ctx.quadraticCurveTo(x + bow * 2 + (w < 2 ? -1.8 : 0), top / 2, x + (w < 2 ? -1.8 : 0), top); ctx.stroke();
      }
      if (w > 2) for (const yy of [top, top * 0.55, -6]) { ctx.beginPath(); ctx.moveTo(-W / 2 - 8, yy); ctx.lineTo(W / 2 + 8, yy); ctx.stroke(); }
    }
    ctx.restore();
  },
};

// ---------- ajudas ----------
const crcSparks = (x, y, n = 8, o = {}) => Effects.spawn('crcSparks', Object.assign({ x, y, n, life: 0.26 }, o));
const crcAshes = (x, y, n = 10, o = {}) => Effects.spawn('crcAshes', Object.assign({ x, y, n, life: 0.9 }, o));
const crcTag = (x, y, text, color, o = {}) => Effects.spawn('crcTag', Object.assign({ p: [x, y], text, color, life: 1.1 }, o));
function crcDust(x, n = 5, speed = 220) {
  Particles.burst(PT.DUST, x, -5, n, { dir: -90, spread: 160, speed, size: 13, flat: 0.4, rise: 2, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3.4, rgb: CRC_DUST_ARR });
}
function crcChips(x, y, n = 4, dir = -90) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir, spread: 110, speed: 360, size: 4, life: 0.7, drag: 0.6, grav: 1500, rgb: CRC_IRON_ARR });
}
const crcViewOf = (G, slot) => (G && G.views ? G.views[slot] : null);
const crcHandOf = (view, F) => (view && view.S && view.S.hF ? view.S.hF.slice() : [F.x + F.face * 40, F.y - 110]);
const crcTipOf = (view, name, F) => {
  const S = view && view.S, pts = S && (name === 'ball' ? S.chainB : S.chainF);
  if (pts && pts.length && Number.isFinite(pts[pts.length - 1][0])) return pts[pts.length - 1].slice();
  return [F.x + F.face * 80, F.y - 100];
};
const crcLampOf = (view, F) => (view && view.extra && view.extra.lampAt ? view.extra.lampAt.slice() : [F.x - F.face * 30, F.y - 230]);
const crcWristOf = (G, e) => { const v = crcViewOf(G, e.slot), D = G.M.fighters[e.target !== undefined ? e.target : 1 - e.slot]; return v && v.extra && v.extra.wrist ? v.extra.wrist.slice() : [D.x, D.y - 110]; };

// ---------- impactos ----------
function crcHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 32 * s, color: CRC_COLD_RGB, spikeColor: '255,255,255', spikes: 6 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  // fim de combo fluido: dois quadros em tinta e ferro frio
  if (big >= 2) {
    if (crcK4()) { Kairos.impactFrame(2, { ink: [11, 10, 12], paper: [223, 230, 238] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); }
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // gancho e corrente: faísca fria e lascas
  crcIron: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    crcSparks(x, y, 7 + big * 4, { dir: dir > 0 ? -30 : -150, spread: 150, speed: 460 + big * 120 });
    if (big) crcChips(x, y, 3 + big, dir > 0 ? -40 : -140);
    if (crcK4() && big) Kairos.debris('crcSpark', x, y, 3 + big, { speed: 620, size: 6, spread: 200, color: 0xdfe6ee, life: 0.7 });
  },
  // bota: baque seco e poeira
  crcBoot: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 60 + big * 20, w: 4, color: '200,196,188', life: 0.18 });
    Particles.burst(PT.DUST, x, y, 4 + big * 2, { dir: dir > 0 ? -20 : -160, spread: 80, speed: 260, size: 12, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.5, rgb: CRC_DUST_ARR });
    if (big) Camera.shake(4 + big * 2, 0.16);
  },
  // bola de ferro: poeira, tremor e lascas
  crcBall: (x, y, dir, big, dmg) => {
    crcHitCore(x, y, dir, dmg, 1.25 + big * 0.3, big);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90 + big * 34, w: 6, color: CRC_IRONHI_RGB, life: 0.22 });
    crcSparks(x, y, 5 + big * 3, { spread: 320, speed: 380 });
    crcChips(x, y, 4 + big * 2, dir > 0 ? -50 : -130);
    crcDust(x, 4 + big * 2, 260);
    if (crcK4() && big) { Kairos.wave(x, y, { amp: 10 + big * 6, r: 220, life: 0.24 }); Kairos.debris('rock', x, -8, 2 + big, { speed: 420, size: 7, spread: 120, dir: -90, color: 0x3a3b42, life: 1 }); }
    Camera.shake(5 + big * 4, 0.22);
  },
  // bafo da lanterna: cinza e fumaça (só o Bafo e o supremo)
  crcLamp: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 28, color: CRC_GLASS_RGB, spikeColor: '255,244,214', spikes: 5 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 26)), dir);
    crcAshes(x, y, 9 + big * 6, { dir: dir > 0 ? -25 : -155, spread: 90, speed: 300 });
    Particles.burst(PT.SMOKE, x, y, 3 + big * 2, { dir: -90, spread: 100, speed: 120, size: 20, life: 0.8, alpha: 0.3, grow: 1.6, drag: 2.4, rgb: [70, 66, 62] });
    if (crcK4() && big) Kairos.debris('crcAsh', x, y, 5, { speed: 300, size: 6, spread: 240, color: 0x8d8a86, life: 1.2, floats: true });
  },
});

// ---------- projéteis ----------
// o gancho voando é a própria corrente do braço: a ponta dela fica presa ao projétil (frame.infernal) e o gancho é
// desenhado na ponta da corrente pelo corpo. Aqui só as faíscas do voo
const CRC_PROJ_SEEN = new WeakMap();
function crcHookFlight(ctx, P, x, y) {
  if (CRC_PROJ_SEEN.get(P) === P.t || P.t % 3) return;
  CRC_PROJ_SEEN.set(P, P.t);
  crcSparks(x, y, 2, { dir: P.vx >= 0 ? 180 : 0, spread: 60, speed: 240, w: 1.8, life: 0.18 });
}
PROJ.crcHook.draw = crcHookFlight;
PROJ.crcAirHook.draw = crcHookFlight;
PROJ.crcXHook.draw = (ctx, P, x, y) => {
  crcHookFlight(ctx, P, x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 4, x, y, 60);
  g.addColorStop(0, `rgba(${CRC_COLD_RGB},0.5)`); g.addColorStop(1, `rgba(${CRC_COLD_RGB},0)`);
  ctx.fillStyle = g; circle(ctx, x, y, 60); ctx.fill();
  ctx.restore();
};
PROJ.crcWard.draw = () => {};
// a chave caída: cravada no chão, com a borda de latão; nos últimos 60 quadros ela derrete
PROJ.crcKey.draw = (ctx, P) => {
  const age = P.age || 0, k = clamp((CRC_KEY_LIFE - age) / 60, 0, 1), drop = clamp(age / 8, 0, 1);
  ctx.save(); ctx.translate(0, -(1 - drop) * (1 - drop) * 70);
  crcKeyStuck(ctx, P.gx, 1.06, k, age);
  ctx.restore();
  if (k < 1) { ctx.fillStyle = `rgba(${CRC_BRASS_RGB},${0.5 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(P.gx, 1, 16 * (1 - k) + 4, 3, 0, 0, TAU); ctx.fill(); }
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: a ponta da corrente presa ao gancho que voa, a bola arrastada, a faísca do puxão, a entrada e a vitória
  'frame.infernal'(F, view) {
    if (!view || !view.S) return;
    const M = typeof G !== 'undefined' && G ? G.M : null, ex = view.extra, t = ex ? ex.t : 0;
    if (M && view.chains && !view.chains.pinF) {
      const P = M.projectiles.find(q => !q.dead && q.owner === F.slot && (q.type === 'crcHook' || q.type === 'crcAirHook' || q.type === 'crcXHook'));
      if (P) view.chains.pinF = () => (P.dead || !M.projectiles.includes(P) ? null : [P.x, P.y]);
    }
    if (ex && ex.groove.length && ex.groove[ex.groove.length - 1].t === 0) {
      const g = ex.groove[ex.groove.length - 1];
      if (t % 6 === 0) { crcDust(g.b, 1, 120); if (Math.abs(g.b - g.a) > 6) crcSparks(g.b, -4, 1, { spread: 120, speed: 160, w: 1.6, life: 0.16 }); }
      if (t % 14 === 0) Sound.sfx('crcBallDrag', 0.16);
    }
    if (ex && ex.pull > 0.5 && ex.wrist && t % 5 === 0) { crcSparks(ex.wrist[0], ex.wrist[1], 2, { spread: 360, speed: 200, w: 1.6 }); crcSparks(ex.ring[0], ex.ring[1], 2, { spread: 360, speed: 200, w: 1.6 }); }
    if (F.anim === 'intro') {
      if (F.af === 2) { Effects.spawn('crcBarsFx', { x: F.x - 96 * F.face, w: 170, h: 270, n: 7, rise: 0.4, hold: 1.9, life: 2.3 }); Sound.sfx('crcGate', 0.8); }
      if (F.af === 100) { Sound.sfx('crcLock', 0.8); crcSparks(view.S.hF[0], view.S.hF[1], 4, { spread: 360, speed: 180 }); }
      if (F.af === 124) Sound.sfx('crcKeys', 0.7);
    }
    if (F.anim === 'victory') {
      if (F.af === 26) { Sound.sfx('crcTally', 0.9); crcSparks(view.S.hB[0], view.S.hB[1], 4, { spread: 360, speed: 160 }); }
      if (F.af === 70 && M) {
        const O = M.fighters[1 - F.slot];
        Effects.spawn('crcBarsFx', { x: O.x, w: 230, h: 300, n: 8, rise: 0.08, hold: 2.6, life: 3, layer: 'front' });
        Sound.sfx('crcGate', 1); Camera.shake(8, 0.25); crcDust(O.x, 8, 300);
      }
    }
  },
  'land.infernal'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    // a bola bate antes dos pés: poeira onde ela está
    const b = crcTipOf(view, 'ball', F);
    crcDust(b[0], v > 900 ? 5 : 2, 200);
    if (v > 900) { Sound.sfx('crcBall', 0.4, { pitch: 1.2 }); Camera.shake(3, 0.12); }
  },
  'jump.infernal'(F) { Sound.sfx('crcRattle', 0.3); },
  'dash.infernal'(F) { crcDust(F.x - F.face * 20, 3, 220); Sound.sfx('crcStep', 0.5); },

  crcHookFx(F, view) { const p = crcTipOf(view, 'hook', F); crcSparks(p[0], p[1], 3, { dir: F.face > 0 ? 0 : 180, spread: 80, speed: 300, w: 1.8 }); },
  crcCuffFx(F, view) { const p = view.S.hB; crcSparks(p[0], p[1], 3, { dir: F.face > 0 ? -20 : -160, spread: 100, speed: 260, w: 1.8 }); },
  crcBallLift(F, view) { const p = crcTipOf(view, 'ball', F); crcDust(p[0], 3, 180); },
  crcBallFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 5, alpha: 0.2 }); if (view.extra) view.extra.pulse = 1; },
  crcStepFx(F) { crcDust(F.x + F.face * 30, 3, 200); Camera.shake(2, 0.08); },
  crcWhipFx(F, view) { const p = crcTipOf(view, 'hook', F); crcSparks(p[0], p[1], 5, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 520 }); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 7, alpha: 0.25 }); },
  crcChainFloor(F, view) { const x = F.x + F.face * 90; crcSparks(x, -4, 5, { dir: -90, spread: 150, speed: 240, w: 1.8 }); crcDust(x, 3, 180); },
  crcBootFx(F, view) { const p = view.S.fF; Particles.burst(PT.DUST, p[0], p[1], 2, { dir: F.face > 0 ? 180 : 0, spread: 60, speed: 160, size: 10, life: 0.3, alpha: 0.25, grow: 1.3, drag: 3.5, rgb: CRC_DUST_ARR }); },
  crcSpinFx(F, view) { const p = crcHandOf(view, F); Effects.spawn('ring', { p, r0: 70, r1: 40, w: 3, color: CRC_IRONHI_RGB, life: 0.2 }); },
  crcThrowFx(F, view) { const p = crcHandOf(view, F); crcSparks(p[0], p[1], 5, { dir: F.face > 0 ? 0 : 180, spread: 50, speed: 480 }); },
  crcHaulFx(F, view) { const ex = view.extra, p = ex && ex.ring ? ex.ring : crcHandOf(view, F); crcSparks(p[0], p[1], 3, { spread: 360, speed: 200, w: 1.8 }); },
  crcGateFx(F, view) {
    // o portão que bate: uma grade de ferro frio pisca à frente dele, do tamanho do golpe
    Effects.spawn('crcBarsFx', { x: F.x + F.face * 150, w: 120, h: 240, n: 5, cold: true, alpha: 0.75, life: 0.3, layer: 'front' });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 8, alpha: 0.28 });
  },
  crcSweepFx(F) { for (const d of [80, 150, 220]) { crcSparks(F.x + F.face * d, -4, 3, { dir: -90, spread: 140, speed: 240, w: 1.8 }); } crcDust(F.x + F.face * 150, 6, 260); Decals.skid(F.x + F.face * 140, 120, F.face); },
  crcAnchorFx(F, view) {
    const p = view.S.hB;
    crcSparks(p[0], -4, 9, { dir: -90, spread: 170, speed: 480 }); crcDust(p[0], 6, 300); Decals.crack(p[0], 46, 5, 2); Camera.shake(8, 0.24);
    if (crcK4()) Kairos.wave(p[0], -10, { amp: 14, r: 240, life: 0.26 });
  },
  crcSkyFx(F, view) { const p = crcTipOf(view, 'hook', F); crcSparks(p[0], p[1], 5, { dir: -60, spread: 80, speed: 420 }); },
  crcRingFx(F, view) {
    const M = typeof G !== 'undefined' && G ? G.M : null, O = M ? M.fighters[1 - F.slot] : null;
    if (O) crcSparks(O.x, CRC_HANG_Y - 212, 6, { spread: 360, speed: 260 });
  },
  crcWhirlFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 50], r0: 40, r1: 150, w: 4, squash: 0.35, color: CRC_IRONHI_RGB, life: 0.22 }); crcSparks(F.x + F.face * 120, -40, 4, { spread: 200, speed: 320 }); },
  crcYankFx(F, view) { const ex = view.extra; if (ex && ex.ring) crcSparks(ex.ring[0], ex.ring[1], 7, { dir: F.face > 0 ? 0 : 180, spread: 90, speed: 460 }); Effects.spawn('speedlines', { dir: -F.face, life: 0.16, n: 7, alpha: 0.25 }); },
  // poeira baixa e pouca: a nuvem alta subia por cima do corpo e o deixava desbotado no quadro do Trancar
  crcStompFx(F, view) { const p = view.S.fF; crcDust(p[0], 3, 120); crcSparks(p[0], -4, 5, { dir: -90, spread: 160, speed: 300, w: 1.8 }); Camera.shake(5, 0.16); },
  crcKeyFx(F, view) {
    const ex = view.extra, p = ex && ex.ring ? ex.ring : crcHandOf(view, F);
    Effects.spawn('ring', { p: p.slice(), r0: 30, r1: 6, w: 3, color: CRC_BRASS_RGB, life: 0.18 });
  },
  crcBallDrop(F, view, e) {
    const b = crcTipOf(view, 'ball', F), r = e && e.o && e.o.r ? e.o.r : 70;
    crcDust(b[0], 8, 320); crcChips(b[0], -6, 5); Decals.crack(b[0], r * 0.6, 6, 2);
    Effects.spawn('ring', { p: [b[0], -6], r0: 10, r1: r * 1.6, w: 6, squash: 0.3, color: CRC_IRONHI_RGB, life: 0.26 });
    if (crcK4()) Kairos.wave(b[0], -10, { amp: 14, r: r * 3, life: 0.26 });
    Camera.shake(8, 0.24);
  },
  crcLampOpen(F, view) { const p = crcLampOf(view, F); crcAshes(p[0], p[1], 6, { dir: F.face > 0 ? -10 : -170, spread: 60, speed: 180 }); },
  crcLampFx(F, view) {
    const p = crcLampOf(view, F);
    crcAshes(p[0], p[1], 12, { dir: F.face > 0 ? 5 : 175, spread: 44, speed: 520, size: 4.6 });
    Particles.burst(PT.SMOKE, p[0] + F.face * 50, p[1] + 10, 3, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 260, size: 22, life: 0.6, alpha: 0.28, grow: 1.6, drag: 2.6, rgb: [80, 74, 68] });
    if (crcK4()) Kairos.light(p[0] + F.face * 40, p[1], [226, 190, 110], 220, 0.2, 0.6);
  },
  crcTopFx(F, view) { const b = crcTipOf(view, 'ball', F); Effects.spawn('ring', { p: [F.x, F.y - 30], r0: 30, r1: 100, w: 4, squash: 0.4, color: CRC_IRONHI_RGB, life: 0.18 }); crcSparks(b[0], b[1], 2, { spread: 360, speed: 200, w: 1.8 }); },
  crcXCall(F, view) {
    const p = crcLampOf(view, F);
    Effects.spawn('ring', { p, r0: 150, r1: 10, w: 5, color: CRC_GLASS_RGB, life: 0.3 });
    crcAshes(p[0], p[1], 10, { spread: 360, speed: 160 });
    if (view.extra) { view.extra.pulse = 1; view.extra.moths.kick(p[0], p[1], 500); }
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // o grilhão fecha: estalo de ferro no pulso do rival e a Pena lavrada por cima dele
  crcBind(e, G) {
    const D = G.M.fighters[e.target], w = crcWristOf(G, e);
    crcSparks(w[0], w[1], e.again ? 5 : 12, { spread: 360, speed: e.again ? 260 : 420 });
    Effects.spawn('ring', { p: w, r0: 46, r1: 8, w: 4, color: CRC_COLD_RGB, life: 0.16 });
    Sound.sfx('crcBind', e.again ? 0.6 : 1);
    if (e.again) return;
    crcTag(D.x, D.y - 250, e.pena >= CRC_PENA_MAX ? 'PERPÉTUA' : 'PENA ' + e.pena, e.pena >= CRC_PENA_MAX ? CRC_BRASS_HI : CRC_COLD, { pena: e.pena, size: 26 });
    if (crcK4()) { Kairos.shot('tap', { dir: e.face }); if (e.pena >= CRC_PENA_MAX) Kairos.grade('ash', 0.6, 0.5); }
  },
  crcPena(e) { if (e.d < 0) Sound.sfx('crcPena', 0.6); },
  // a prisão acaba: a manilha abre e os elos caem
  crcFree(e, G) {
    const w = crcWristOf(G, e);
    if (e.why === 'supremo') return;
    crcChips(w[0], w[1], 5);
    if (crcK4()) Kairos.debris('crcLink', w[0], w[1], 4, { speed: 300, size: 7, spread: 220, color: 0x34353c, life: 1.1 });
    Sound.sfx('crcRattle', e.why === 'fora' ? 0.8 : 0.5, { pitch: e.why === 'fora' ? 0.8 : 1.1 });
  },
  crcServed(e, G) {
    const D = G.M.fighters[e.target];
    crcTag(D.x, D.y - 250, 'PENA CUMPRIDA', e.locked ? CRC_BRASS_HI : '#cfd6dd', { pena: e.pena, size: 22 });
    Sound.sfx('crcServed', 0.9);
  },
  crcPull(e, G) { const w = crcWristOf(G, e); crcSparks(w[0], w[1], 3, { spread: 360, speed: 240, w: 1.8 }); Sound.sfx('crcPull', 0.3 + e.tens / 250, { pitch: 0.9 + e.tens / 300 }); },
  crcTranco(e, G) {
    const v = crcViewOf(G, e.slot), ex = v && v.extra, D = G.M.fighters[e.target];
    crcTag(D.x, D.y - 250, 'TRANCO', CRC_COLD, { size: 28 });
    if (ex && ex.chain.ready) for (let i = 2; i < CRC_CHAIN_N; i += 5) { const p = ex.chain.pts[i]; crcSparks(p[0], p[1], 3, { spread: 360, speed: 300, w: 2 }); }
    if (crcK4()) { Kairos.shot('bump', { dir: -e.face }); Kairos.chroma(0.18, 0.12); }
    Camera.shake(8, 0.22);
  },
  crcRico(e) {
    crcSparks(e.px, e.py, 12, { dir: e.side > 0 ? 180 : 0, spread: 150, speed: 520 });
    Effects.spawn('crcBarsFx', { x: e.px + e.side * 22, w: 14, h: 260, n: 2, cold: true, alpha: 0.7, life: 0.26, layer: 'front' });
    Sound.sfx('crcRico', 1); Camera.shake(9, 0.25);
    if (crcK4()) Kairos.wave(e.px, e.py, { amp: 12, r: 220, life: 0.24 });
  },
  crcReel(e, G) { const v = crcViewOf(G, e.slot), F = G.M.fighters[e.slot], p = v && v.extra && v.extra.ring ? v.extra.ring : [F.x, F.y - 80]; crcSparks(p[0], p[1], 4, { spread: 360, speed: 220, w: 1.8 }); Sound.sfx('crcReel', 0.9); },
  crcLock(e, G) {
    const F = G.M.fighters[e.slot], v = crcViewOf(G, e.slot), p = v && v.extra && v.extra.ring ? v.extra.ring : [F.x, F.y - 80];
    crcTag(F.x, F.y - 270, 'TRANCADO', CRC_BRASS_HI, { size: 24 });
    Effects.spawn('ring', { p: p.slice(), r0: 6, r1: 40, w: 3, color: CRC_BRASS_RGB, life: 0.22 });
    Particles.burst(PT.STREAK, p[0], p[1], 6, { spread: 360, speed: 300, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb: CRC_BRASS_ARR });
    Sound.sfx('crcLock', 1);
    // luz pequena e fraca: a de antes (200 de raio) lavava o corpo escuro dele e o deixava desbotado
    if (crcK4()) Kairos.light(p[0], p[1], [199, 154, 58], 80, 0.25, 0.3);
  },
  crcKeyDrop(e, G) {
    const F = G.M.fighters[e.slot];
    crcTag(F.x, F.y - 270, 'CHAVE CAÍDA', CRC_EMBER, { size: 22 });
    Particles.burst(PT.STREAK, e.px, -8, 5, { dir: -90, spread: 140, speed: 260, size: 2, life: 0.3, drag: 2, alpha: 0.9, rgb: CRC_BRASS_ARR });
    Sound.sfx('crcKeyDrop', 1);
  },
  crcKeyPick(e) {
    if (e.melt) { crcAshes(e.px, -10, 6, { dir: -90, spread: 60, speed: 120 }); Sound.sfx('crcKeyPick', 0.5, { pitch: 0.7 }); return; }
    Effects.spawn('ring', { p: [e.px, -20], r0: 6, r1: 50, w: 3, color: CRC_BRASS_RGB, life: 0.2 });
    Sound.sfx('crcKeyPick', 0.9);
  },
  // içado: a argola de ferro abre no ar e fica enquanto o rival estiver pendurado
  crcHang(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('crcRing', { x: e.px, y: e.py - 212, r: 20, alive: () => F.crcHang > 0, life: 3 });
    crcSparks(e.px, e.py - 212, 8, { spread: 360, speed: 300 });
    Sound.sfx('crcHang', 1);
  },
});
