// Efeitos do Mestre das Marionetes: impactos de madeira (lascas marrons, centelhas e notas violeta,
// estalo seco), os fios que fisgam ("PRESO NOS FIOS!" e os fios do titereiro amarrados no oponente
// enquanto ele está preso), o boneco preso aos fios quando é lançado, o palco rachando quando o
// boneco bate no chão e o que é da mecânica DOIS CORPOS: o boneco deixado no palco (o foco de luz
// embaixo dele e o tempo que ainda fica), a sentinela, a troca de lugar pelos fios, o fio esticado
// rente ao chão entre os dois corpos e o golpe pelas costas.
'use strict';

const PP_RGB = '200,170,255';
const PP_GOLD = '255,222,130';
const PP_PROJ_DOLL = new Set(['puppetThrow', 'ppDoll']);

Object.assign(PROJ_SFX, { puppetThrow: 'strings' });
Object.assign(MVFX_SFX, {
  ppTwirl: ['strings', 0.4], ppTrail: ['strings', 0.5], ppStageQuake: ['stomp', 0.9], ppRiseThreads: ['strings', 0.7], ppSweepDust: ['wood', 0.4],
  ppCrossSnap: ['wood', 0.6], ppDanceRing: ['theatre', 0.6], ppSpiral: ['strings', 0.9], ppShadowRise: ['shadowRun', 0.8], ppThreadFlash: ['strings', 0.9],
  ppStepDust: ['wood', 0.25], ppBurst: ['woodHit', 0.8], ppSwing: ['strings', 0.7], ppNeedlePour: ['strings', 0.6], ppX: ['theatre', 1], ppXStrike: ['stringsCut', 0.9],
  ppWire: ['wireSnap', 1], ppWireUp: ['strings', 0.9], ppHoist: ['strings', 1],
});
Object.assign(ELEMENT_SFX, { puppet: 'splinter', puppetBig: 'splinter', puppetHuge: 'splinter', puppetString: 'strings', shadowDoll: 'shadowRun' });

// lascas de madeira voando e as notas violeta (centelhas que sobem devagar) de um impacto do boneco
function woodSplinters(x, y, n, dir, speed = 480) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir: dir > 0 ? -20 : 200, spread: 150, speed, size: 4.5, life: 1.1, drag: 0.6, grav: 1500, spin: 18, rgb: [160, 110, 60] });
  Particles.burst(PT.DEBRIS, x, y, Math.round(n / 2), { dir: -90, spread: 160, speed: speed * 0.7, size: 3, life: 0.9, drag: 0.8, grav: 1400, spin: 22, rgb: [90, 58, 30] });
}
function violetNotes(x, y, n, dir = -90, spread = 140, speed = 320) {
  Particles.burst(PT.EMBER, x, y, n, { dir, spread, speed, size: 3.4, life: 0.75, drag: 2.6, grav: -140, alpha: 1, rgb: [205, 175, 255] });
}
function puppetHit(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.45) * s;
  Effects.spawn('impact', { p: [x, y], size: 44 * k, spikes: 9, color: PP_RGB, spikeColor: '245,235,255', life: 0.2 });
  Effects.spawn('ring', { p: [x, y], r0: 8, r1: 88 * k, w: 4, color: PP_GOLD, life: 0.26 });
  woodSplinters(x, y, Math.round(7 * k), dir, 500 * s);
  violetNotes(x, y, Math.round(5 * k), dir > 0 ? -40 : 220, 120, 300 * s);
  sparks(x, y, 8, [255, 240, 200], dir, 620);
  bloodSpray(x, y, Math.max(1, Math.round(2 + dmg / 14)), dir);
}

Object.assign(FXP.hitTypes, {
  puppet: (x, y, dir, big, dmg) => puppetHit(x, y, dir, big, dmg, 1),
  puppetBig: (x, y, dir, big, dmg) => puppetHit(x, y, dir, big, dmg, 1.3),
  puppetHuge: (x, y, dir, big, dmg) => {
    puppetHit(x, y, dir, big, dmg, 1.7);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 230, w: 7, color: PP_RGB, life: 0.42 });
    ScreenFX.doFlash(0.2, '200,170,255'); Camera.shake(10, 0.35);
  },
  // fio batendo ou fisgando: uma linha dourada que estala, poucas gotas
  puppetString: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 36 + 10 * big, spikes: 5, color: PP_GOLD, spikeColor: '255,245,210', life: 0.16 });
    sparks(x, y, 10, [255, 236, 170], dir, 760, 90);
    violetNotes(x, y, 4 + big * 2, -90, 100, 260);
    bloodSpray(x, y, Math.max(1, Math.round(1 + dmg / 16)), dir);
  },
  // boneco-sombra: fios de sombra sobem do chão embaixo do oponente e o lançam
  shadowDoll: (x, y, dir, big, dmg) => {
    Effects.spawn('shadowThreads', { p: [x, 0], n: 5, h: 240, life: 0.7 });
    puppetHit(x, y, dir, big, dmg, 1.2);
    Decals.scorch(x, 110, '30,18,50', 0.5);
    Camera.shake(8, 0.3);
  },
});

// fios de sombra saindo do chão: cada um sobe torcido até a altura h e volta para baixo
FXD.shadowThreads = {
  life: 0.7,
  draw(ctx, e, age) {
    const [x0] = e.p, k = age / e.life, n = e.n || 4;
    const up = Ease.o(Math.min(1, k * 4)), down = k > 0.6 ? Ease.i2((k - 0.6) / 0.4) : 0, h = (e.h || 200) * up * (1 - down);
    if (h < 4) return;
    const rr = rng(e.seed || 3);
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const bx = x0 + (i - (n - 1) / 2) * 26 + (rr() - 0.5) * 14, lean = (rr() - 0.5) * 0.5 + (i - (n - 1) / 2) * 0.1;
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const u = j / 10;
        pts.push([bx + Math.sin(u * 6 + age * 20 + i) * 7 * u + lean * h * u, -h * u * (0.8 + rr() * 0.02 + i % 2 * 0.2)]);
      }
      ctx.strokeStyle = 'rgba(40,20,70,0.85)'; ctx.lineWidth = 4; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(${PP_RGB},0.9)`; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x0, 0, 0, x0, 0, 110);
    g.addColorStop(0, `rgba(120,80,200,${0.5 * (1 - k)})`); g.addColorStop(1, 'rgba(60,20,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x0, -4, 110, 26, 0, 0, TAU); ctx.fill();
    ctx.restore();
  },
};

// fios do titereiro amarrados nos pulsos e na cintura de quem está preso nos fios
FXD.threadBind = {
  layer: 'front', life: 4,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive() && age > 0.15) e.life = Math.min(e.life, age + 0.12);
    const S = e.view.S, A = e.av.S;
    if (!S || !A) return;
    const X = ppCross(A);
    const k = Math.min(1, age / 0.12) * Math.min(1, (e.life - age) / 0.12), pulse = 0.7 + 0.3 * Math.sin(age * 9);
    const targets = [[S.hF, X.A1], [S.hB, X.A2], [ppWaist(S), X.B]];
    ctx.save();
    ctx.globalAlpha = Math.max(0, k);
    ctx.lineCap = 'round';
    for (const [p, tip] of targets) {
      const mx = (p[0] + tip[0]) / 2, my = (p[1] + tip[1]) / 2 + 10 + Math.sin(age * 7) * 4;
      ctx.strokeStyle = `rgba(90,60,20,0.5)`; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.quadraticCurveTo(mx, my, p[0], p[1]); ctx.stroke();
      ctx.strokeStyle = `rgba(${PP_GOLD},${0.6 + 0.35 * pulse})`; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.quadraticCurveTo(mx, my, p[0], p[1]); ctx.stroke();
    }
    // o nó violeta na cintura
    const [wx, wy] = ppWaist(S);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${PP_RGB},${0.4 * pulse})`; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(wx, wy, 28, 9, 0, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgba(${PP_GOLD},0.95)`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(wx, wy, 26, 8, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  },
};

// ponto da cintura de um esqueleto (onde os fios se amarram)
function ppWaist(S) { return [lerp(S.hip[0], S.neck[0], 0.22), lerp(S.hip[1], S.neck[1], 0.22)]; }

// preso nos fios: "PRESO NOS FIOS!", o estalo dos fios e os fios do titereiro amarrados no oponente;
// os outros personagens que prendem (o grilhão do carcereiro) continuam com o próprio efeito
const ppPrevBind = FXP.events.bind, ppPrevUnbind = FXP.events.unbind;
FXP.events.bind = (e, G) => {
  if (G.M.fighters[e.by].char !== 'puppeteer') { if (ppPrevBind) ppPrevBind(e, G); return; }
  const D = G.M.fighters[e.slot], dv = G.views[e.slot], av = G.views[e.by];
  Effects.spawn('popText', { p: [D.x, D.y - 230], text: 'PRESO NOS FIOS!', color: '215,190,255', size: 36, life: 1 });
  Effects.spawn('threadBind', { view: dv, av, alive: () => D.boundT > 0 && D.boundBy === e.by, life: e.t / 60 + 0.3, layer: 'mid' + e.slot });
  Sound.sfx('strings', 1); Sound.sfx('wood', 0.5);
};
FXP.events.unbind = (e, G) => {
  if (G.M.fighters[e.by].char !== 'puppeteer') { if (ppPrevUnbind) ppPrevUnbind(e, G); return; }
  const D = G.M.fighters[e.slot], dv = G.views[e.slot], S = dv.S, [x, y] = S ? ppWaist(S) : [D.x, D.y - 90];
  if (e.yank) {
    sparks(x, y, 14, [255, 236, 180], D.x > G.M.fighters[e.by].x ? -1 : 1, 720, 120); violetNotes(x, y, 8);
    Sound.sfx('strings', 1); Camera.shake(6, 0.2);
  } else { sparks(x, y, 5, [255, 220, 160], 1, 300, 360); Sound.sfx('stringsCut', 0.5); }
};

Object.assign(FXP.moves, {
  // a cada quadro: o boneco preso ao projétil lançado (os fios vão até ele)
  'frame.puppeteer'(F, view) {
    const ex = view.extra;
    if (!ex || !G.M) return;
    if (!ex.pinF) {
      const P = G.M.projectiles.find(p => p.owner === F.slot && !p.dead && PP_PROJ_DOLL.has(p.type));
      if (P) {
        const id = P.id;
        ex.pinF = () => {
          const Q = G.M.projectiles.find(p => p.id === id && !p.dead);
          if (!Q) return null;
          const pos = [Q.x, Q.y];
          // o boneco no palco: a postura, para onde olha e os olhos acesos quando a sentinela prepara o golpe
          if (Q.type === 'ppDoll') Object.assign(pos, { mode: Q.mode, face: Q.face, glow: Q.strike > 0 && Q.strike <= 12 ? 1 : Q.ctl ? 0.7 : 0.3 });
          return pos;
        };
      }
    }
  },
  'land.puppeteer'(F) { violetNotes(F.x, -6, 3, -90, 160, 140); },
  'jump.puppeteer'(F, view, e) { if (e.n > 1) { violetNotes(F.x, F.y - 10, 7, 90, 120, 200); Effects.spawn('ring', { p: [F.x, F.y - 6], r0: 8, r1: 70, squash: 0.3, w: 4, color: PP_RGB, life: 0.26 }); } },
  // rastro do boneco: notas e um brilho dourado na ponta dos fios
  ppTrail(F, view) {
    const S = view.S, p = S.puppet || S.hF;
    sparks(p[0], p[1], 5, [255, 230, 170], F.face, 360, 160);
    violetNotes(p[0], p[1], 4, -90, 160, 220);
  },
  ppTwirl(F, view) { const p = view.S.puppet || view.S.hF; Effects.spawn('ring', { p: p.slice(), r0: 8, r1: 60, w: 3, color: PP_RGB, life: 0.2, alpha: 0.7 }); },
  ppCrossSnap(F, view) { const h = view.S.hF; Effects.spawn('ring', { p: h.slice(), r0: 8, r1: 56, w: 3, color: PP_GOLD, life: 0.2, alpha: 0.7 }); sparks(h[0], h[1], 4, [255, 236, 180], F.face, 300, 200); },
  // o boneco bate no palco: rachadura, anel violeta, poeira e lascas
  ppStageQuake(F, view) {
    const S = view.S, b = S.puppet || [F.x + F.face * 120, -4];
    const x = b[1] > -90 ? b[0] : F.x + F.face * 120;
    Decals.crack(x, 56, 6, 2);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 160, squash: 0.18, w: 6, color: PP_RGB, life: 0.38 });
    woodSplinters(x, -4, 10, F.face, 520);
    Particles.burst(PT.DUST, x, -4, 8, { dir: -90, spread: 170, speed: 300, size: 13, life: 0.55, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    violetNotes(x, -8, 8, -90, 90, 480);
    Camera.shake(8, 0.28);
  },
  ppRiseThreads(F, view) { const p = view.S.puppet || view.S.hF; violetNotes(p[0], p[1], 14, -90, 50, 760); Effects.spawn('ring', { p: p.slice(), r0: 10, r1: 90, w: 4, color: PP_GOLD, life: 0.3 }); },
  ppSweepDust(F) { const x = F.x + F.face * 100; Particles.burst(PT.DUST, x, -4, 7, { dir: F.face > 0 ? -20 : 200, spread: 60, speed: 320, size: 12, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB }); woodSplinters(x, -4, 4, F.face, 300); },
  ppStepDust(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2, y = Math.max(S.fF[1], S.fB[1]);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 70, squash: 0.24, w: 3, color: PP_RGB, life: 0.24, alpha: 0.7 });
    Particles.burst(PT.DUST, x, y - 2, 5, { dir: -90, spread: 150, speed: 180, size: 10, life: 0.45, alpha: 0.3, grow: 1.4, drag: 3.5, rgb: DUST_RGB });
  },
  ppBurst(F, view) {
    const p = view.S.puppet || view.S.hF;
    Effects.spawn('impact', { p: p.slice(), size: 86, spikes: 13, color: PP_RGB, life: 0.26 });
    woodSplinters(p[0], p[1], 12, F.face, 640);
    violetNotes(p[0], p[1], 16, F.face > 0 ? -20 : 200, 120, 600);
  },
  ppSwing(F, view) { const h = view.S.hF; sparks(h[0], h[1], 8, [255, 230, 170], -F.face, 420, 200); },
  // dança macabra: o rastro circular do boneco girando em volta
  ppDanceRing(F, view) {
    const C = view.C.moves.SF;
    Effects.spawn('danceRing', { follow: () => view.S.hF, r: 124, life: (C.s + C.a - 8) / 60 });
  },
  ppSpiral(F, view) {
    const x = F.x + F.face * 90;
    Effects.spawn('shadowThreads', { p: [x, 0], n: 3, h: 330, life: 0.55 });
    violetNotes(x, -10, 14, -90, 40, 900);
    Camera.shake(6, 0.22);
  },
  ppShadowRise(F) { const x = F.x + F.face * 70; Particles.burst(PT.SMOKE, x, -6, 8, { dir: -90, spread: 120, speed: 200, size: 24, life: 0.8, alpha: 0.5, grow: 1.6, drag: 2, rgb: [28, 14, 44] }); },
  ppThreadFlash(F, view) {
    const S = view.S, a = S.hF, b = S.puppet || [a[0] + F.face * 240, a[1]];
    Effects.spawn('threadFlash', { a: a.slice(), b: b.slice(), life: 0.22 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.25, alpha: 0.35, n: 10 });
  },
  ppNeedlePour(F, view) { const b = view.S.puppet || view.S.hF; violetNotes(b[0], b[1], 10, 90, 90, 320); },
  // supremo: um holofote e a chuva de notas enquanto as mãos chamam os fios
  ppX(F, view) {
    Effects.spawn('spotlight', { p: [F.x, 0], w: 160, life: 1.3, color: '255,222,130' });
    Effects.spawn('charge', { follow: () => [lerp(view.S.hF[0], view.S.hB[0], 0.5), lerp(view.S.hF[1], view.S.hB[1], 0.5) - 30], life: 0.75, r: 190, n: 30, color: PP_GOLD });
  },
  ppXStrike(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.35, alpha: 0.5 }); Camera.shake(8, 0.25); },
});

// rastro circular da dança macabra: arcos violeta girando em volta da mão
FXD.danceRing = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, r = e.r * (0.85 + 0.15 * k);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a0 = age * 22 + i * 2.1;
      ctx.strokeStyle = `rgba(${200 - i * 20},${160 + i * 20},255,${0.45 * (1 - k)})`; ctx.lineWidth = 8 - i * 2.2;
      ctx.beginPath(); ctx.ellipse(x, y, r - i * 6, (r - i * 6) * 0.55, 0, a0, a0 + 2.2); ctx.stroke();
    }
    ctx.restore();
  },
};

// fio dourado que estala de um ponto a outro (o fio fantasma disparado)
FXD.threadFlash = {
  life: 0.22,
  draw(ctx, e, age) {
    const k = age / e.life, grow = Ease.o(Math.min(1, age / 0.06));
    const b = [lerp(e.a[0], e.b[0], grow), lerp(e.a[1], e.b[1], grow)];
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${PP_RGB},${0.45 * (1 - k)})`; ctx.lineWidth = 9;
    poly(ctx, [e.a, b]); ctx.stroke();
    ctx.strokeStyle = `rgba(${PP_GOLD},${0.95 * (1 - k)})`; ctx.lineWidth = 2;
    poly(ctx, [e.a, b]); ctx.stroke();
    ctx.restore();
  },
};

// holofote de teatro caindo do alto sobre um ponto do palco
FXD.spotlight = {
  layer: 'back', life: 1.3,
  draw(ctx, e, age, env) {
    const [x] = e.p, k = Math.min(1, age / 0.2) * Math.min(1, (e.life - age) / 0.3);
    const cam = env.cam, V = env.V || Display.view;
    const top = cam.y - V.h / 2 / cam.s - 40, w = e.w || 140;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x, top, x, 0);
    g.addColorStop(0, `rgba(${e.color || PP_GOLD},${0.02 * k})`); g.addColorStop(1, `rgba(${e.color || PP_GOLD},${0.26 * k})`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 18, top); ctx.lineTo(x + 18, top); ctx.lineTo(x + w, 0); ctx.lineTo(x - w, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(${e.color || PP_GOLD},${0.35 * k})`;
    ctx.beginPath(); ctx.ellipse(x, 2, w, w * 0.16, 0, 0, TAU); ctx.fill();
    ctx.restore();
  },
};

// ---------- projéteis ----------
// marionete lançada: o boneco é desenhado pelo titereiro (preso aos fios); aqui só o rastro violeta
PROJ.puppetThrow.draw = (ctx, P, x, y) => {
  if (P.t > P.out) return;
  const f = sgn(P.vx) || 1, len = 110;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x - f * len, y, x, y);
  g.addColorStop(0, 'rgba(150,100,255,0)'); g.addColorStop(1, 'rgba(215,190,255,0.5)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(x - f * len, x), y - 9, len, 18);
  ctx.restore();
};
// onda de lascas rente ao chão (queda do teatro)
PROJ.splinterWave.draw = (ctx, P, x, y, G) => {
  const r = 50 + P.t * 13, a = 1 - P.t / 16, x1 = x + P.face * r;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x, 0, x1, 0);
  g.addColorStop(0, 'rgba(150,100,255,0)'); g.addColorStop(1, `rgba(215,190,255,${0.7 * a})`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(lerp(x, x1, 0.7), -44 * a, x1, -6); ctx.lineTo(x1, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (G.frame % 3 === 0) woodSplinters(x1, -4, 2, P.face, 260);
};
// ---------- DOIS CORPOS ----------
// o boneco deixado no palco: um foco de luz dourada no chão embaixo dele e, sozinho, o arco do tempo
// que ainda fica antes de os fios o recolherem
PROJ.ppDoll.draw = (ctx, P, x, y, G) => {
  const solo = !P.ctl && !P.fl, k = solo ? clamp(P.left / PP_DOLL_LEFT, 0, 1) : 1;
  const pulse = 0.8 + 0.2 * Math.sin(G.frame * 0.15);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, -2, 4, x, -2, 74);
  g.addColorStop(0, `rgba(${PP_GOLD},${0.34 * pulse})`); g.addColorStop(1, 'rgba(255,222,130,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, -2, 74, 16, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(${PP_RGB},${0.55 * pulse})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, -2, 50, 10, 0, 0, TAU); ctx.stroke();
  if (solo) {
    // o tempo que resta: um arco dourado acima do gorro
    ctx.strokeStyle = `rgba(${PP_GOLD},0.75)`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - 78, 13, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
  }
  // a sentinela prepara o golpe: uma faísca violeta nos olhos
  if (P.strike > 0 && P.strike <= 7) {
    const r = 10 + P.strike * 3;
    ctx.strokeStyle = `rgba(${PP_RGB},${0.9 - P.strike * 0.08})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + P.face * 8, y - 50, r, 0, TAU); ctx.stroke();
  }
  ctx.restore();
};

// o boneco pousa no palco: anel, poeira, lascas e (deixado de propósito) o letreiro
FXP.events.ppPlant = (e) => {
  Effects.spawn('ring', { p: [e.px, -4], r0: 8, r1: 90, squash: 0.22, w: 4, color: PP_GOLD, life: 0.3 });
  Particles.burst(PT.DUST, e.px, -4, 6, { dir: -90, spread: 160, speed: 200, size: 11, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3.2, rgb: DUST_RGB });
  woodSplinters(e.px, -6, 4, 1, 260);
  if (e.ann) Effects.spawn('popText', { p: [e.px, -190], text: 'DOIS CORPOS', color: '255,222,130', size: 28, life: 0.9 });
  Sound.sfx('plant', 0.8);
};
// troca de lugar: um fio dourado estala entre os dois pontos, fumaça violeta nos dois lugares
FXP.events.ppSwap = (e, G) => {
  const y = -110;
  Effects.spawn('threadFlash', { a: [e.x0, y], b: [e.x1, y], life: 0.26 });
  Effects.spawn('threadFlash', { a: [e.x1, y - 20], b: [e.x0, y - 20], life: 0.26 });
  for (const x of [e.x0, e.x1]) {
    Particles.burst(PT.SMOKE, x, -60, 7, { dir: -90, spread: 200, speed: 160, size: 22, life: 0.5, alpha: 0.45, grow: 1.6, drag: 2.4, rgb: [60, 34, 100] });
    violetNotes(x, -110, 6, -90, 160, 260);
  }
  Effects.spawn('popText', { p: [e.x1, -230], text: 'TROCA!', color: '215,190,255', size: 30, life: 0.7 });
  Sound.sfx('swap', 1);
  Camera.shake(5, 0.18);
  void G;
};
// golpe do boneco pelas costas de quem estava defendendo (não se bloqueia)
FXP.events.ppBack = (e) => {
  Effects.spawn('popText', { p: [e.px, e.py - 120], text: 'PELAS COSTAS!', color: '255,222,130', size: 30, life: 0.8 });
  sparks(e.px, e.py, 12, [255, 236, 170], 1, 640, 360);
  Sound.sfx('stringsCut', 0.6);
};
// a sentinela vê alguém chegar: estalo de madeira e notas
FXP.events.ppSentry = (e) => { violetNotes(e.px, e.py - 20, 6, -90, 120, 220); Sound.sfx('wood', 0.5); };

// o fio esticado rente ao chão entre o titereiro e o boneco (corpo deixado, fio-armadilha); com
// `up`, a cruz sobe e o meio do fio sobe junto até a cintura do oponente
FXD.ppWireFx = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const a = e.hand(), b = e.doll();
    if (!a || !b) return;
    const k = age / e.life, snap = Ease.o(Math.min(1, age / 0.06)), lift = e.up ? Ease.o(Math.min(1, age / 0.12)) * e.up : 0;
    const y = -30 - lift, fx = e.foot();
    const pts = [a, [fx, y], [lerp(fx, b[0], snap), y], [lerp(fx, b[0], snap), lerp(y, b[1], snap)]];
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${PP_RGB},${0.5 * (1 - k)})`; ctx.lineWidth = 8; poly(ctx, pts); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgba(${PP_GOLD},${0.95 * (1 - k * 0.6)})`; ctx.lineWidth = 2; poly(ctx, pts); ctx.stroke();
    ctx.restore();
  },
};
function ppWireSpawn(F, view, up) {
  const ex = view.extra;
  Effects.spawn('ppWireFx', {
    life: 0.42, up,
    hand: () => view.S.hF.slice(),
    foot: () => view.S.fF[0] + F.face * 10,
    doll: () => (ex && ex.S ? ex.S.hip.slice() : null),
  });
  sparks(view.S.fF[0], -20, 10, [255, 236, 170], F.face, 620, 40);
}
Object.assign(FXP.moves, {
  ppWire(F, view) { ppWireSpawn(F, view, 0); Camera.shake(5, 0.2); },
  ppWireUp(F, view) { ppWireSpawn(F, view, 120); },
  // marionete viva: os fios da cruz presos nos pulsos e na cintura do oponente enquanto o combo dura
  ppHoist(F, view) {
    const O = G.M.fighters[1 - F.slot], dv = G.views[1 - F.slot], mvAt = F.mvAt;
    Effects.spawn('threadBind', { view: dv, av: view, alive: () => F.st === 'attack' && F.mvAt === mvAt, life: 1, layer: 'mid' + O.slot });
  },
});
