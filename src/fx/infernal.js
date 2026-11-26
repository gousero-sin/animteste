// Efeitos do Carcereiro do Inferno: impactos de fogo do inferno (brasa vermelha, fumaça preta e
// faíscas de ferro), o grilhão preso na cintura de quem foi fisgado ("PRESO!"), a corrente que fica
// presa no gancho voando ou no oponente, brasas saindo das correntes quentes, a bola de ferro
// afundando o chão, a roda de fogo da serra e os projéteis (gancho, fenda do abismo, onda de fogo,
// brasas caindo).
'use strict';

const HELL_RGB = '255,95,35';
const HELL_DEEP = [200, 40, 18];
const HELL_HOOK_PROJ = new Set(['hellHook', 'airHook', 'damnHook']);

Object.assign(PROJ_SFX, { hellHook: 'hook', airHook: 'hook', abyssCrack: 'fire', emberRain: 'fire', damnHook: 'hook' });
Object.assign(MVFX_SFX, {
  chainTrail: ['chain', 0.6], ballQuake: ['stomp', 0.9], fireRise: ['fire', 0.7], emberSweep: ['fire', 0.5], hookSpin: ['hook', 0.6],
  emberStep: ['fire', 0.3], emberQuake: ['eruption', 0.45], hellBurst: ['fireHit', 0.8], chainSwing: ['chain', 0.8], sawWheel: ['hook', 0.9],
  chainPillar: ['chain', 1], groundSlam: ['stomp', 1], emberPour: ['fire', 0.7], ifX: ['hellGate', 0.5], ifThrowX: ['hook', 1],
});
Object.assign(ELEMENT_SFX, { hell: 'fire', hellBig: 'fireHit', hellHuge: 'eruption', hellChain: 'chain', abyssChains: 'fireHit' });

// brasas do inferno: faíscas vermelhas subindo, clarões e fumaça escura
function hellEmbers(x, y, n, dir = -90, spread = 140, speed = 420) {
  Particles.burst(PT.EMBER, x, y, n, { dir, spread, speed, size: 3.6, life: 0.8, drag: 2.4, grav: -160, alpha: 1, rgb: [255, 120, 40] });
}
function hellfireHit(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.45) * s;
  Effects.spawn('impact', { p: [x, y], size: 48 * k, spikes: 11, color: HELL_RGB, spikeColor: '255,220,170', life: 0.22 });
  Effects.spawn('ring', { p: [x, y], r0: 8, r1: 96 * k, w: 5, color: '255,140,80', life: 0.28 });
  hellEmbers(x, y, Math.round(10 * k), dir > 0 ? -30 : 210, 150, 520 * s);
  Particles.burst(PT.GLOW, x, y, Math.round(3 * k), { spread: 360, speed: 150 * s, size: 30 * s, life: 0.32, drag: 4, alpha: 0.75, rgb: [255, 70, 25] });
  Particles.burst(PT.SMOKE, x, y, Math.round(3 * k), { dir: -90, spread: 120, speed: 130 * s, size: 24 * s, life: 0.9, alpha: 0.38, grow: 1.6, drag: 2, rgb: [26, 16, 16] });
  sparks(x, y, 9, [255, 200, 120], dir, 680);
  bloodSpray(x, y, Math.max(1, Math.round(2 + dmg / 14)), dir);
}

Object.assign(FXP.hitTypes, {
  hell: (x, y, dir, big, dmg) => hellfireHit(x, y, dir, big, dmg, 1),
  hellBig: (x, y, dir, big, dmg) => hellfireHit(x, y, dir, big, dmg, 1.3),
  hellHuge: (x, y, dir, big, dmg) => {
    hellfireHit(x, y, dir, big, dmg, 1.7);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 240, w: 8, color: '255,120,60', life: 0.42 });
    ScreenFX.doFlash(0.22, '255,120,70'); Camera.shake(10, 0.35);
    if (big >= 2) Kairos.impactFrame(2, { ink: IF_INK, paper: IF_PAPER });   // o fecho é em ferro e brasa
  },
  // corrente batendo: faíscas de ferro brancas, brasas e um estalo
  hellChain: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 40 + 12 * big, spikes: 9, color: '255,210,150', life: 0.18 });
    sparks(x, y, 14, [255, 236, 200], dir, 820, 110);
    hellEmbers(x, y, 6 + big * 3, dir > 0 ? -20 : 200, 120, 380);
    bloodSpray(x, y, Math.max(1, Math.round(2 + dmg / 12)), dir);
  },
  // correntes do abismo: saem do chão embaixo do oponente e o lançam
  abyssChains: (x, y, dir, big, dmg) => {
    Effects.spawn('chainBurst', { p: [x, 0], n: 5, h: 230, life: 0.7 });
    hellfireHit(x, y, dir, big, dmg, 1.25);
    Decals.crack(x, 60, 6, 2); Decals.scorch(x, 110);
    Camera.shake(9, 0.3);
  },
});

// correntes saindo do chão: cada uma sobe torcida até a altura h e volta para baixo
FXD.chainBurst = {
  life: 0.7,
  draw(ctx, e, age) {
    const [x0] = e.p, k = age / e.life, n = e.n || 4;
    const up = Ease.o(Math.min(1, k * 4)), down = k > 0.6 ? Ease.i2((k - 0.6) / 0.4) : 0, h = (e.h || 200) * up * (1 - down);
    if (h < 4) return;
    const rr = rng(e.seed || 3);
    for (let i = 0; i < n; i++) {
      const bx = x0 + (i - (n - 1) / 2) * 34 + (rr() - 0.5) * 16, lean = (rr() - 0.5) * 0.5 + (i - (n - 1) / 2) * 0.12;
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const u = j / 10;
        pts.push([bx + Math.sin(u * 5 + age * 18 + i) * 6 * u + lean * h * u, -h * u * (0.75 + rr() * 0.02 + i % 2 * 0.25)]);
      }
      drawChainLinks(ctx, pts, 1, 0.7);
      const [hx, hy, ux, uy] = chainEnd(pts);
      drawHook(ctx, hx, hy, ux, uy, i % 2 ? 1 : -1, 0.9, 0.8);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x0, 0, 0, x0, 0, 120);
    g.addColorStop(0, `rgba(255,110,40,${0.5 * (1 - k)})`); g.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x0, -4, 120, 30, 0, 0, TAU); ctx.fill();
    ctx.restore();
  },
};

// grilhões fechados em quem está preso: um aro por elo (cintura, pescoço, pulso, tornozelo), em brasa e pulsando
function ifRing(ctx, x, y, rx, ry, a, pulse, ang) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.globalAlpha = a;
  ctx.strokeStyle = IRON_DARK; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgb(255,${(120 + 80 * pulse) | 0},70)`; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
FXD.hellShackle = {
  life: 4,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive() && age > 0.15) e.life = Math.min(e.life, age + 0.12);
    const S = e.view && e.view.S;
    if (!S) return;
    const a = clamp(Math.min(1, age / 0.1) * Math.min(1, (e.life - age) / 0.12), 0, 1), pulse = 0.7 + 0.3 * Math.sin(age * 9);
    const n = e.links ? e.links() : 1, w = ifWaist(S);
    ifRing(ctx, w[0], w[1], 23, 7.5, a, pulse, 0);
    if (n >= 2) ifRing(ctx, lerp(S.neck[0], S.head[0], 0.18), lerp(S.neck[1], S.head[1], 0.18), 17, 6, a, pulse, 0);
    if (n >= 3) ifRing(ctx, lerp(S.eF[0], S.hF[0], 0.8), lerp(S.eF[1], S.hF[1], 0.8), 11, 5, a, pulse, Math.atan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]) + Math.PI / 2);
    if (n >= 4) ifRing(ctx, lerp(S.kF[0], S.fF[0], 0.84), lerp(S.kF[1], S.fF[1], 0.84), 13, 6, a, pulse, 0);
  },
};

// roda de fogo da serra infernal: o rastro circular do gancho girando
FXD.fireWheel = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, r = e.r * (0.8 + 0.2 * k);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a0 = age * 22 + i * 2.1;
      ctx.strokeStyle = `rgba(255,${100 + i * 40},40,${0.5 * (1 - k)})`; ctx.lineWidth = 9 - i * 2.5;
      ctx.beginPath(); ctx.arc(x, y, r - i * 6, a0, a0 + 2.4); ctx.stroke();
    }
    ctx.restore();
  },
};

// ponto da cintura de um esqueleto (onde o grilhão fica)
function ifWaist(S) { return [lerp(S.hip[0], S.neck[0], 0.22), lerp(S.hip[1], S.neck[1], 0.22)]; }

// preso no grilhão: "PRESO!", o estalo do ferro e os grilhões em quem foi preso (a corrente é do IfRig)
FXP.events.bind = (e, G) => {
  const D = G.M.fighters[e.slot], dv = G.views[e.slot];
  Effects.spawn('popText', { p: [D.x, D.y - 230], text: 'PRESO!', color: '255,130,60', size: 40, life: 1 });
  // o efeito vive enquanto o grilhão viver: elos renovam o tempo
  Effects.spawn('hellShackle', { view: dv, links: () => D.ifLinks || 1, alive: () => D.boundT > 0 && D.boundBy === e.by, life: 12, layer: 'mid' + e.slot });
  Sound.sfx('shackle', 0.9);
};
// a corrente solta: no puxão ela continua presa até trazer o oponente (faíscas e o tranco); no tempo,
// só o chacoalhar
const IF_YANK_HOLD = 26; // quadros que a corrente fica presa no oponente puxado (contando o congelamento)
FXP.events.unbind = (e, G) => {
  const D = G.M.fighters[e.slot], dv = G.views[e.slot], av = G.views[e.by], S = dv.S, [x, y] = S ? ifWaist(S) : [D.x, D.y - 90];
  if (e.yank) {
    sparks(x, y, 16, [255, 230, 190], D.x > G.M.fighters[e.by].x ? -1 : 1, 760, 120); hellEmbers(x, y, 8);
    Sound.sfx('chainHit', 1); Camera.shake(6, 0.2);
    if (av && av.extra && av.extra.holdT !== undefined) av.extra.holdT = IF_YANK_HOLD;
  } else { sparks(x, y, 6, [255, 210, 160], 1, 300, 360); Sound.sfx('chain', 0.5); }
};

Object.assign(FXP.moves, {
  // a cada quadro: brasas saindo das correntes quentes e o gancho voando preso na corrente
  'frame.infernal'(F, view) {
    const C = view.chains, S = view.S;
    if (!C || !S) return;
    if (!C.pinF && G.M) {
      const P = G.M.projectiles.find(p => p.owner === F.slot && !p.dead && HELL_HOOK_PROJ.has(p.type));
      if (P) { const id = P.id; C.pinF = () => { const Q = G.M.projectiles.find(p => p.id === id && !p.dead); return Q ? [Q.x, Q.y] : null; }; }
    }
    for (const [pts, heat] of [[S.chainF, C.heatF], [S.chainB, C.heatB]]) {
      if (!pts || heat < 0.25 || Math.random() > heat * 0.7) continue;
      const q = pts[1 + Math.floor(Math.random() * (pts.length - 1))];
      Particles.spawn(PT.EMBER, q[0], q[1], (Math.random() - 0.5) * 60, -40 - Math.random() * 80, { life: 0.5 + Math.random() * 0.5, size: 2 + Math.random() * 2, drag: 1.2, grav: -60, alpha: 0.9, rgb: [255, 120 + Math.random() * 60, 40] });
    }
  },
  'land.infernal'(F) { hellEmbers(F.x, -6, 4, -90, 160, 160); },
  'jump.infernal'(F, view, e) { if (e.n > 1) { hellEmbers(F.x, F.y - 10, 8, 90, 120, 220); Effects.spawn('ring', { p: [F.x, F.y - 6], r0: 8, r1: 70, squash: 0.3, w: 4, color: HELL_RGB, life: 0.26 }); } },
  // rastro da corrente: faíscas e brasas na ponta que está esticada
  chainTrail(F, view) {
    const S = view.S, p = S.tip || S.swTip || S.hF;
    sparks(p[0], p[1], 6, [255, 210, 150], F.face, 380, 160);
    hellEmbers(p[0], p[1], 4, -90, 160, 220);
  },
  hookSpin(F, view) { const h = view.S.hF; Effects.spawn('ring', { p: h.slice(), r0: 10, r1: 70, w: 3, color: '255,170,110', life: 0.22, alpha: 0.7 }); },
  // a bola de ferro afunda o chão: rachadura, anel de fogo, poeira e pedaços
  ballQuake(F, view) {
    const S = view.S, b = S.swTip || S.ball || [F.x + F.face * 120, -4];
    const x = b[1] > -80 ? b[0] : F.x + F.face * 120;
    Decals.crack(x, 60, 6, 2); Decals.scorch(x, 90);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 170, squash: 0.18, w: 6, color: HELL_RGB, life: 0.38 });
    Particles.burst(PT.DEBRIS, x, -4, 10, { dir: -90, spread: 120, speed: 520, size: 6, life: 1.2, drag: 0.4, grav: 1500, spin: 14, rgb: [70, 60, 58] });
    Particles.burst(PT.DUST, x, -4, 8, { dir: -90, spread: 170, speed: 300, size: 13, life: 0.55, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    hellEmbers(x, -8, 10, -90, 90, 520);
    Camera.shake(8, 0.28);
  },
  fireRise(F) { const x = F.x + F.face * 80; hellEmbers(x, -10, 16, -90, 50, 820); Particles.burst(PT.GLOW, x, -40, 4, { dir: -90, spread: 40, speed: 380, size: 34, life: 0.35, drag: 3, alpha: 0.7, rgb: [255, 80, 30] }); },
  emberSweep(F) { const x = F.x + F.face * 90; hellEmbers(x, -4, 10, F.face > 0 ? -20 : 200, 60, 420); Decals.scorch(x, 70); },
  emberStep(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2, y = Math.max(S.fF[1], S.fB[1]);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 80, squash: 0.24, w: 4, color: HELL_RGB, life: 0.26, alpha: 0.8 });
    hellEmbers(x, y - 4, 5, -90, 160, 200);
  },
  emberQuake(F, view) {
    FXP.moves.ballQuake(F, view);
    const S = view.S, b = S.swTip || [F.x + F.face * 140, -4];
    Effects.spawn('chainBurst', { p: [b[0] + F.face * 30, 0], n: 3, h: 120, life: 0.5 });
  },
  hellBurst(F, view) {
    const p = view.S.tip || view.S.hF;
    Effects.spawn('impact', { p: p.slice(), size: 90, spikes: 14, color: HELL_RGB, life: 0.26 });
    hellEmbers(p[0], p[1], 18, F.face > 0 ? -20 : 200, 120, 640);
    Particles.burst(PT.SMOKE, p[0], p[1], 6, { dir: -90, spread: 120, speed: 160, size: 30, life: 1, alpha: 0.4, grow: 1.7, drag: 2, rgb: [24, 14, 14] });
  },
  chainSwing(F, view) { const h = view.S.hF; sparks(h[0], h[1], 8, [255, 220, 170], -F.face, 420, 200); },
  sawWheel(F, view) {
    const C = view.C.moves.SF;
    Effects.spawn('fireWheel', { follow: () => view.S.hF, r: 128, life: (C.s + C.a - 8) / 60 });
  },
  chainPillar(F) {
    const x = F.x + F.face * 84;
    Effects.spawn('chainBurst', { p: [x, 0], n: 4, h: 360, life: 0.6 });
    Decals.crack(x, 50, 5, 2);
    hellEmbers(x, -10, 14, -90, 40, 900);
    Camera.shake(7, 0.25);
  },
  groundSlam(F, view) {
    const S = view.S, x = (S.hF[0] + S.hB[0]) / 2;
    Decals.crack(x, 70, 7, 3);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 190, squash: 0.18, w: 6, color: HELL_RGB, life: 0.4 });
    Particles.burst(PT.DUST, x, -4, 10, { dir: -90, spread: 170, speed: 320, size: 14, life: 0.55, alpha: 0.34, grow: 1.6, drag: 3, rgb: DUST_RGB });
    hellEmbers(x, -6, 12, -90, 120, 500);
    Camera.shake(10, 0.3);
  },
  emberPour(F, view) { const b = view.S.swTip || view.S.hB; hellEmbers(b[0], b[1], 12, 90, 90, 360); },
  // supremo: um anel de fogo se abre sob o carcereiro enquanto o gancho gira
  ifX(F, view) {
    Effects.spawn('hellGate', { p: [F.x, 0], r: 150, life: 1.3, erupt: 99 });
    Effects.spawn('charge', { follow: () => view.S.hF, life: 0.7, r: 160, n: 26, color: '255,140,80' });
  },
  ifThrowX(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.35, alpha: 0.5 }); Camera.shake(8, 0.25); },
});

// ---------- projéteis ----------
// gancho voando: a corrente e o gancho são desenhados pelo carcereiro; aqui só o rastro de fogo
function drawHookTrail(ctx, P, x, y, w) {
  const f = sgn(P.vx || P.face) || 1, len = Math.min(110, Math.abs(P.vx) * 0.06 + 30);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x - f * len, y, x, y);
  g.addColorStop(0, 'rgba(255,80,30,0)'); g.addColorStop(1, 'rgba(255,150,70,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(x - f * len, x), y - w / 2, len, w);
  ctx.restore();
}
PROJ.hellHook.draw = (ctx, P, x, y) => { if (P.t <= IF_HOOK_OUT) drawHookTrail(ctx, P, x, y, 14); };
PROJ.airHook.draw = (ctx, P, x, y) => { if (P.t <= 12) drawHookTrail(ctx, P, x, y, 12); };
PROJ.damnHook.draw = (ctx, P, x, y) => {
  if (P.t > 22) return;
  drawHookTrail(ctx, P, x, y, 30);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, 80);
  g.addColorStop(0, 'rgba(255,150,70,0.6)'); g.addColorStop(1, 'rgba(255,60,20,0)');
  ctx.fillStyle = g; circle(ctx, x, y, 80); ctx.fill();
  ctx.restore();
};
// fenda do abismo: uma rachadura em brasa corre rente ao chão, com línguas de fogo saindo dela
PROJ.abyssCrack.draw = (ctx, P, x, y, G) => {
  const x0 = P.x - P.face * Math.min(260, P.t * 16), rr = rng(P.id * 17);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push([lerp(x0, P.x, i / 12), -1 - rr() * 3]);
  ctx.strokeStyle = 'rgba(255,80,30,0.55)'; ctx.lineWidth = 9; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(${EMBER_HOT},0.95)`; ctx.lineWidth = 2.6; poly(ctx, pts); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const fx = lerp(x0, P.x, 0.4 + i * 0.15), h = 18 + 22 * Math.abs(Math.sin(G.frame * 0.4 + i * 1.7));
    const gr = ctx.createLinearGradient(fx, 0, fx, -h);
    gr.addColorStop(0, 'rgba(255,120,40,0.8)'); gr.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(fx - 8, 0); ctx.quadraticCurveTo(fx + Math.sin(G.frame * 0.3 + i) * 6, -h * 0.6, fx, -h); ctx.quadraticCurveTo(fx + 4, -h * 0.4, fx + 8, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (G.frame % 2 === 0) hellEmbers(P.x, -4, 2, -90, 60, 260);
};
// onda de fogo no chão (queda da bola de ferro)
PROJ.hellShock.draw = (ctx, P, x) => {
  const r = 50 + P.t * 13, a = 1 - P.t / 16, x1 = x + P.face * r;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x, 0, x1, 0);
  g.addColorStop(0, 'rgba(255,70,25,0)'); g.addColorStop(1, `rgba(255,130,50,${0.75 * a})`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(lerp(x, x1, 0.7), -50 * a, x1, -6); ctx.lineTo(x1, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
};
// gotas de ferro em brasa caindo
PROJ.emberRain.draw = (ctx, P, x, y) => {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, 22);
  g.addColorStop(0, 'rgba(255,220,150,0.95)'); g.addColorStop(0.4, 'rgba(255,110,40,0.7)'); g.addColorStop(1, 'rgba(255,50,20,0)');
  ctx.fillStyle = g; circle(ctx, x, y, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,40,0.5)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  poly(ctx, [[x, y], [x - P.vx * 0.04, y - P.vy * 0.04]]); ctx.stroke();
  ctx.restore();
};
