// The Cosmos Upgrade — visual de Pulsara, a Estrela Giratória: impactos de LUZ que GIRA (estrela de quatro pontas que
// roda, anel fino ciano, um risco do feixe atravessando o ponto), o Pulso (um traço de luz curto com o anel do campo
// e o rastro), o Magnetar (os feixes que queimam), os golpes de base e especiais, os eventos do farol e os sons de
// passagem do feixe. Cores: branco, ciano #39c8ff e o magenta do campo #d94bd0, sempre com a tinta #101622 por baixo.
// Os combos fluidos ficam em fx/pulsar-combo.js; o supremo (Rajada de Milissegundo) em fx/pulsar-cine.js.
'use strict';

const PLS_FX_INK = '#101622';
const plsK = () => typeof Kairos !== 'undefined';

Object.assign(PROJ_SFX, { plsPulse: 'plsPulse', plsMagnetar: 'plsMagnetar' });
Object.assign(MVFX_SFX, {
  plsFingerFx: ['plsSnap', 0.4], plsSpinFx: ['plsTurn', 0.45], plsKickArc: ['plsTurn', 0.5], plsLeapFx: ['plsSpinUp', 0.5],
  plsRiseFx: ['plsSpinUp', 0.6], plsFloorArc: ['plsTurn', 0.55], plsCloseFx: ['plsSpinUp', 0.5], plsShotFx: ['plsPulse', 0.5],
  plsOpenFx: ['plsRibbon', 0.6], plsGlitchFx: ['plsGlitch', 0.8], plsColumnFx: ['plsColumn', 0.9], plsMagFx: ['plsMagnetar', 0.9],
  plsDrillFx: ['plsDrill', 0.8], plsXCallFx: ['plsSpinUp', 1], plsHookFx: ['plsRibbon', 0.6],
});
Object.assign(ELEMENT_SFX, { plsHuge: 'plsXBeam', plsBeam: 'plsBell' });

// ---------- peças ----------
// estrela de quatro pontas que gira: o brilho de uma estrela de nêutrons
FXD.plsStar = {
  life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.size || 40) * (0.5 + 0.7 * Ease.o(Math.min(1, k * 3))) * (k > 0.55 ? 1 - (k - 0.55) * 2 : 1);
    const rot = (e.rot || 0) + age * (e.spin || 9);
    const pts = [];
    for (let i = 0; i < 8; i++) { const a = rot + i / 8 * TAU, d = i % 2 ? R * 0.16 : R * (i % 4 ? 0.6 : 1); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    poly(ctx, pts); ctx.closePath(); ctx.fillStyle = PLS_FX_INK; ctx.lineWidth = 4; ctx.strokeStyle = PLS_FX_INK; ctx.stroke(); ctx.fill();
    poly(ctx, pts.map(p => [lerp(x, p[0], 0.8), lerp(y, p[1], 0.8)])); ctx.closePath();
    ctx.fillStyle = `rgb(${e.rgb || PLS_CYAN_RGB})`; ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, x, y, R * 0.14); ctx.fill();
  },
};
// risco do feixe: uma linha reta de luz que atravessa um ponto e some (o farol passando)
FXD.plsStreak = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), a = e.a || 0, L = (e.len || 220) * (0.6 + 0.4 * Ease.o(k));
    const dx = Math.cos(a) * L, dy = Math.sin(a) * L;
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${e.rgb || PLS_GLOW_RGB},${0.5 * (1 - k)})`; ctx.lineWidth = (e.w || 10) * (1 - k * 0.5);
    poly(ctx, [[x - dx, y - dy], [x + dx, y + dy]]); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = Math.max(1, (e.w || 10) * 0.25 * (1 - k));
    poly(ctx, [[x - dx, y - dy], [x + dx, y + dy]]); ctx.stroke();
  },
};
// arco de luz que segue o pé ou a mão no giro (o rastro da volta, mais fino e mais longo que o rastro padrão)
FXD.plsArc = {
  life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 80, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -120) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, sweep = Ease.o(Math.min(1, k * 2.4));
    const pts = [];
    for (let i = 0; i <= 18; i++) { const a = lerp(a0, lerp(a0, a1, sweep), i / 18); pts.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R * (e.flat || 1)]); }
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(16,22,34,${0.7 * (1 - k)})`; ctx.lineWidth = 7 * (1 - k * 0.6); poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(${e.rgb || PLS_CYAN_RGB},${0.95 * (1 - k)})`; ctx.lineWidth = 4 * (1 - k * 0.6); poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; ctx.lineWidth = 1.4; poly(ctx, pts.slice(-6)); ctx.stroke();
  },
};
// texto no mundo (GIRO 3, SEM GIRO, GLITCH)
FXD.plsTag = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = PLS_FX_INK; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 18);
    ctx.fillStyle = e.color || '#9fe6ff';
    ctx.fillText(e.text, x, y - k * 18);
  },
};
// onde o texto nasce: dois avisos seguidos (golpe pesado e derrubada) empilham em vez de cair um sobre o outro
const plsTagStack = [{ f: -99, n: 0 }, { f: -99, n: 0 }];
function plsTagP(G, slot) {
  const F = G.M.fighters[slot], s = plsTagStack[slot], f = G.M.frame;
  s.n = f >= s.f && f - s.f < 40 ? (s.n + 1) % 3 : 0;
  s.f = f;
  return [F.x, F.y - 240 - s.n * 30];
}
// a falha do sinal: faixas horizontais deslocadas em volta de um ponto (o Glitch)
FXD.plsScan = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed + Math.floor(age * 40));
    for (let i = 0; i < 7; i++) {
      const yy = y + (rr() - 0.5) * (e.h || 200), w = 40 + rr() * (e.w || 160), off = (rr() - 0.5) * 50;
      ctx.fillStyle = i % 2 ? `rgba(${PLS_MAG_RGB},${0.7 * (1 - k)})` : `rgba(${PLS_CYAN_RGB},${0.7 * (1 - k)})`;
      ctx.fillRect(x - w / 2 + off, yy, w, 2 + rr() * 5);
    }
  },
};
function plsGlint(x, y, n = 8, speed = 520, rgb = [190, 240, 255]) {
  Particles.burst(PT.SPARK, x, y, n, { spread: 360, speed, size: 2.4, life: 0.32, drag: 5, grav: 200, rgb });
}
function plsDust(x, n = 5, speed = 220) {
  Particles.burst(PT.DUST, x, -3, n, { dir: -90, spread: 170, speed, size: 11, flat: 0.3, rise: 6, life: 0.45, alpha: 0.26, grow: 1.5, drag: 3.8, rgb: DUST_RGB });
}

// ---------- impactos ----------
function plsHitCore(x, y, dir, dmg, s, rgb) {
  Effects.spawn('plsStar', { p: [x, y], size: 36 * s, rot: dir > 0 ? 0.3 : -0.3, spin: dir * 10, rgb });
  Effects.spawn('ring', { p: [x, y], r0: 6, r1: 54 * s, w: 2.4, color: rgb || PLS_CYAN_RGB, life: 0.18, alpha: 0.9 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir);
}
Object.assign(FXP.hitTypes, {
  plsTap: (x, y, dir, big, dmg) => { plsHitCore(x, y, dir, dmg, 0.8 + big * 0.2); plsGlint(x, y, 5, 380); },
  plsKick: (x, y, dir, big, dmg) => {
    plsHitCore(x, y, dir, dmg, 1.05 + big * 0.2);
    Effects.spawn('slash', { p: [x, y], r: 60, face: dir, a0: -50, a1: 40, color: PLS_GLOW_RGB, life: 0.1 });
  },
  plsHeavy: (x, y, dir, big, dmg) => {
    plsHitCore(x, y, dir, dmg, 1.45 + big * 0.2, PLS_MAG_RGB);
    Effects.spawn('plsStreak', { p: [x, y], a: dir > 0 ? -0.25 : Math.PI + 0.25, len: 260, w: 12 });
    plsGlint(x, y, 12, 700);
    if (plsK()) Kairos.light(x, y, [120, 210, 255], 320, 0.25, 0.6);
    Camera.shake(7, 0.2);
  },
  plsUp: (x, y, dir, big, dmg) => {
    plsHitCore(x, y, dir, dmg, 1.15 + big * 0.2);
    Effects.spawn('plsStreak', { p: [x, y - 40], a: -Math.PI / 2, len: 200, w: 10 });
    Particles.burst(PT.STREAK, x, y + 30, 7, { dir: -90, spread: 24, speed: 760, size: 2.2, life: 0.3, drag: 1, alpha: 0.8, rgb: [190, 240, 255] });
  },
  // o tiro do feixe: o risco atravessando o ponto na direção do disparo
  plsBeam: (x, y, dir, big, dmg) => {
    plsHitCore(x, y, dir, dmg, 1.1 + big * 0.25);
    Effects.spawn('plsStreak', { p: [x, y], a: dir > 0 ? 0 : Math.PI, len: 300, w: 14 });
    plsGlint(x, y, 10, 640);
    if (plsK()) Kairos.light(x, y, [120, 210, 255], 280, 0.2, 0.5);
  },
  plsSpin: (x, y, dir, big, dmg) => {
    plsHitCore(x, y, dir, dmg, 1 + big * 0.2);
    Effects.spawn('plsArc', { p: [x, y], r: 56, a0: -160, a1: 160, face: dir, flat: 0.5, life: 0.2 });
  },
  plsHuge: (x, y, dir, big, dmg) => {
    plsHitCore(x, y, dir, dmg, 2.2, PLS_MAG_RGB);
    for (let i = 0; i < 3; i++) Effects.spawn('plsStreak', { p: [x, y], a: i * Math.PI / 3, len: 520, w: 18, life: 0.3 });
    plsGlint(x, y, 26, 1100);
    Camera.shake(16, 0.4);
  },
});

// ---------- projéteis ----------
// o Pulso: um traço de luz curto, o anel do campo em volta da ponta e o rastro reto (depois do ricochete, o rastro dobra)
PROJ.plsPulse.draw = (ctx, P, x, y) => {
  const a = Math.atan2(P.vy, P.vx), L = 46, dx = Math.cos(a), dy = Math.sin(a), t = P.t || 0;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${PLS_GLOW_RGB},0.35)`; ctx.lineWidth = 22; poly(ctx, [[x - dx * L * 2.4, y - dy * L * 2.4], [x, y]]); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = PLS_FX_INK; ctx.lineWidth = 10; poly(ctx, [[x - dx * L, y - dy * L], [x + dx * 8, y + dy * 8]]); ctx.stroke();
  ctx.strokeStyle = PLS_CYAN; ctx.lineWidth = 7; poly(ctx, [[x - dx * L, y - dy * L], [x + dx * 8, y + dy * 8]]); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; poly(ctx, [[x - dx * L * 0.6, y - dy * L * 0.6], [x + dx * 8, y + dy * 8]]); ctx.stroke();
  // o anel do campo na ponta, girando
  ctx.translate(x, y); ctx.rotate(a);
  ctx.strokeStyle = PLS_MAG; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 20, Math.sin(t * 0.5) * 0.4, 0, TAU); ctx.stroke();
  ctx.restore();
};
// o Magnetar: os dois feixes queimando (o desenho do feixe largo fica no corpo; aqui, o brilho onde ele passa no oponente)
PROJ.plsMagnetar.draw = (ctx, P) => {
  const k = P.t - P.passT <= 4 ? 1 - (P.t - P.passT) / 5 : 0;
  if (k <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(P.bx, P.by - 90, 0, P.bx, P.by - 90, 140);
  g.addColorStop(0, `rgba(255,255,255,${0.7 * k})`); g.addColorStop(0.4, `rgba(${PLS_MAG_RGB},${0.5 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; circle(ctx, P.bx, P.by - 90, 140); ctx.fill();
  ctx.restore();
};

// ---------- golpes ----------
const plsPt = (view, j) => (view.S && view.S[j] ? view.S[j].slice() : [0, -100]);
// o farol na vista: quando um dos feixes passa pelo oponente, a vista acende o feixe e toca o chiado (baixo)
function plsSweepCheck(F, view, M) {
  const O = M.fighters[1 - F.slot], ex = view.extra, a = F.plsAng;
  if (!O || a === undefined) return;
  const prev = view.plsPrevA;
  view.plsPrevA = a;
  if (prev === undefined || a <= prev || a - prev > 90) return;
  const aim = plsAimAt(F, O), d = (((aim - prev) % 180) + 180) % 180;
  if (d <= a - prev) { if (ex) ex.pass = 1; if (M.phase === 'fight') Sound.sfx('plsSweep', 0.16); }
  // tique de metrônomo a cada meia volta: o tom sobe com o Giro
  if (M.phase === 'fight' && Math.floor(a / 180) !== Math.floor(prev / 180)) Sound.sfx('plsTick', 0.12, { giro: F.plsGiro || 0 });
}
Object.assign(FXP.moves, {
  'frame.pulsar'(F, view) {
    if (!view || !view.S) return;
    const M = typeof G !== 'undefined' ? G.M : null;
    if (M) plsSweepCheck(F, view, M);
    if (F.anim === 'intro') {
      if (F.af === 1) Sound.sfx('plsSpinUp', 0.7);
      if (F.af === 40) { Effects.spawn('ring', { p: plsPt(view, 'neck'), r0: 10, r1: 160, w: 3, color: PLS_CYAN_RGB, life: 0.4 }); Sound.sfx('plsBell', 0.7); }
    }
    if (F.anim === 'victory' && F.af === 16) Sound.sfx('plsSpinUp', 0.8);
    if (F.anim === 'victory' && F.af === 104) Sound.sfx('plsBell', 0.7);
  },
  'land.pulsar'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) { plsDust(F.x, 4, 200); Effects.spawn('ring', { p: [F.x, -2], r0: 6, r1: 70, squash: 0.2, w: 2.4, color: PLS_CYAN_RGB, life: 0.25 }); }
  },
  'jump.pulsar'(F) { Effects.spawn('ring', { p: [F.x, -2], r0: 4, r1: 54, squash: 0.2, w: 2, color: PLS_CYAN_RGB, life: 0.2, alpha: 0.7 }); },
  'dash.pulsar'(F) { Effects.spawn('plsStreak', { p: [F.x - F.face * 30, F.y - 90], a: 0, len: 120, w: 8, life: 0.16 }); },

  // ponta de dedo: a faísca na ponta da mão
  plsFingerFx(F, view) { const p = plsPt(view, 'hF'); Effects.spawn('plsStar', { p, size: 18, spin: F.face * 14, life: 0.14 }); },
  // giro: o arco da volta em volta da cintura
  plsSpinFx(F, view) {
    const p = plsPt(view, 'hip');
    Effects.spawn('plsArc', { p: [p[0], p[1] - 30], r: 70, a0: -150, a1: 170, face: F.face, flat: 0.32, life: 0.24 });
    if (view.extra) view.extra.spin = Math.max(view.extra.spin, 0.9);
  },
  // o pé desenha a curva do chute
  plsKickArc(F, view) { const p = plsPt(view, 'hip'); Effects.spawn('plsArc', { p, r: 92, a0: 70, a1: -80, face: F.face, life: 0.2 }); },
  plsLeapFx(F, view) { plsDust(F.x, 6, 300); Effects.spawn('plsStreak', { p: plsPt(view, 'hip'), a: F.face > 0 ? -0.3 : Math.PI + 0.3, len: 140, w: 8 }); },
  plsRiseFx(F, view) {
    const p = plsPt(view, 'fF');
    Effects.spawn('ring', { p: [F.x, -2], r0: 6, r1: 80, squash: 0.22, w: 3, color: PLS_CYAN_RGB, life: 0.24 });
    Particles.burst(PT.STREAK, p[0], p[1], 6, { dir: -90, spread: 20, speed: 640, size: 2, life: 0.26, drag: 1, alpha: 0.7, rgb: [190, 240, 255] });
  },
  plsFloorArc(F, view) {
    plsDust(F.x + F.face * 40, 6, 260);
    Effects.spawn('ring', { p: [F.x, -2], r0: 20, r1: 110, squash: 0.18, w: 3, color: PLS_CYAN_RGB, life: 0.28 });
    void view;
  },
  // fecha os braços: as linhas puxam para dentro (o giro acelera)
  plsCloseFx(F, view) {
    const c = view.S ? plsCore(view.S) : [F.x, F.y - 100];
    for (let i = 0; i < 2; i++) Effects.spawn('ring', { p: c, r0: 90 - i * 30, r1: 8, w: 2, color: PLS_GLOW_RGB, life: 0.18 + i * 0.05, alpha: 0.7 });
    if (view.extra) view.extra.heat = 1;
  },
  // o disparo: o anel do campo no bocal, virado para onde o feixe aponta
  plsShotFx(F, view) {
    const a = F.plsAng !== undefined ? plsFront(F.plsAng) : 0, r = a * DEG;
    const c = view.S ? plsCore(view.S) : [F.x, F.y - 100], p = [c[0] + F.face * Math.cos(r) * 44, c[1] - Math.sin(r) * 44];
    Effects.spawn('ring', { p, r0: 4, r1: 46, w: 3, color: PLS_CYAN_RGB, life: 0.16, squash: 0.45, rot: -a * F.face });
    plsGlint(p[0], p[1], 6, 420);
    if (plsK()) Kairos.light(p[0], p[1], [120, 210, 255], 240, 0.18, 0.6);
  },
  // abre os braços: as fitas e o saiote abrem e freiam a volta
  plsOpenFx(F, view) {
    const c = view.S ? plsCore(view.S) : [F.x, F.y - 100];
    Effects.spawn('ring', { p: c, r0: 10, r1: 120, w: 2.4, color: PLS_MAG_RGB, life: 0.22, alpha: 0.7 });
    if (view.extra) view.extra.spin = Math.max(view.extra.spin, 1);
  },
  plsGlitchFx(F, view) { const c = view.S ? plsCore(view.S) : [F.x, F.y - 100]; Effects.spawn('plsScan', { p: c, w: 180, h: 220 }); },
  // Farol a Pino: a coluna de luz subindo
  plsColumnFx(F, view) {
    Effects.spawn('plsStreak', { p: [F.x + F.face * 10, -340], a: -Math.PI / 2, len: 360, w: 34, life: 0.3 });
    Effects.spawn('ring', { p: [F.x, -2], r0: 10, r1: 130, squash: 0.2, w: 4, color: PLS_CYAN_RGB, life: 0.3 });
    if (plsK()) { Kairos.light(F.x, -300, [120, 210, 255], 420, 0.35, 0.8); Kairos.bloom(0.4, 0.3); }
    void view;
  },
  plsMagFx(F, view) {
    const c = view.S ? plsCore(view.S) : [F.x, F.y - 100];
    for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: c, r0: 10, r1: 140 + i * 60, w: 4 - i, color: i % 2 ? PLS_MAG_RGB : PLS_CYAN_RGB, life: 0.3 + i * 0.08 });
    if (plsK()) Kairos.chroma(0.4, 0.3);
    Camera.shake(6, 0.25);
  },
  plsDrillFx(F, view) {
    const p = plsPt(view, 'fF');
    Effects.spawn('plsArc', { p: [p[0], p[1] - 30], r: 34, a0: -180, a1: 180, face: F.face, flat: 0.35, life: 0.2 });
    Particles.burst(PT.STREAK, p[0], p[1] - 60, 5, { dir: 90, spread: 18, speed: 600, size: 2, life: 0.2, drag: 1, alpha: 0.7, rgb: [190, 240, 255] });
  },
  plsXCallFx(F, view) {
    const c = view.S ? plsCore(view.S) : [F.x, F.y - 100];
    for (let i = 0; i < 4; i++) Effects.spawn('ring', { p: c, r0: 220 - i * 40, r1: 6, w: 3, color: PLS_GLOW_RGB, life: 0.3 + i * 0.05 });
    if (view.extra) view.extra.heat = 1;
  },
  plsSlideFx(F) { plsDust(F.x - F.face * 10, 5, 260); },
  plsHookFx(F, view) { const p = plsPt(view, 'fB'); Effects.spawn('plsArc', { p, r: 60, a0: 20, a1: 200, face: -F.face, life: 0.2, rgb: PLS_MAG_RGB }); },
});

// ---------- eventos do farol ----------
Object.assign(FXP.events, {
  plsGiroUp(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    Effects.spawn('plsTag', { p: plsTagP(G, e.slot), text: e.giro >= PLS_GIRO_MAX ? 'GIRO MÁXIMO' : `GIRO ${e.giro}`, color: e.giro >= PLS_GIRO_MAX ? '#ffffff' : '#9fe6ff', size: e.giro >= PLS_GIRO_MAX ? 28 : 22 });
    if (v && v.S) Effects.spawn('ring', { p: plsCore(v.S), r0: 12, r1: 90, w: 2.6, color: PLS_CYAN_RGB, life: 0.25 });
    Sound.sfx('plsGiroUp', 0.6, { giro: e.giro });
  },
  plsGiroDown(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.why !== 'HD' && e.why !== 'SB') Effects.spawn('plsTag', { p: plsTagP(G, e.slot), text: `GIRO ${e.giro}`, color: '#ffb36a', size: 22 });
    Sound.sfx('plsGiroDown', 0.5);
  },
  plsGlitch(e, G) {
    const F = G.M.fighters[e.slot], D = G.M.fighters[e.target];
    Effects.spawn('plsScan', { p: [D.x, D.y - 100], w: 200, h: 220, life: 0.4 });
    Effects.spawn('plsTag', { p: plsTagP(G, e.slot), text: 'GLITCH', color: '#ff8af0', size: 26 });
    if (plsK()) Kairos.chroma(0.5, 0.25);
    Sound.sfx('plsGlitch', 0.9);
  },
  plsDry(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('plsTag', { p: plsTagP(G, e.slot), text: e.what === 'HD' ? `PRECISA GIRO ${e.need}` : 'SEM GIRO', color: '#ffb36a', size: 24, life: 0.9 });
    Sound.sfx('plsGiroDown', 0.25);
  },
  plsRicochet(e) {
    Effects.spawn('ring', { p: [e.px, -4], r0: 6, r1: 70, squash: 0.25, w: 3, color: PLS_CYAN_RGB, life: 0.22 });
    plsGlint(e.px, -6, 8, 520);
    Sound.sfx('plsRicochet', 0.7);
  },
  plsMagOn(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('plsTag', { p: [F.x, F.y - 250], text: 'MAGNETAR', color: '#ff8af0', size: 32, life: 1 });
    if (plsK()) { Kairos.bloom(0.6, 0.5); Kairos.light(F.x, F.y - 100, [217, 75, 208], 520, 1.4, 0.7); }
    Camera.shake(8, 0.3);
  },
  plsMagPass(e) {
    Effects.spawn('plsStar', { p: [e.px, e.py], size: 70, rgb: PLS_MAG_RGB, spin: 14, life: 0.3 });
    Sound.sfx('plsBell', 0.8);
  },
  plsMagOff(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('plsTag', { p: plsTagP(G, e.slot), text: 'GIRO 1', color: '#ffb36a', size: 22 });
  },
});
