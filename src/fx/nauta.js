// Visual da Nauta, a Astronauta à Deriva: o impacto é um "puf" acolchoado de traje (estrela redonda branca com contorno de
// tinta e aro laranja), nunca faísca de metal; o gás dos jatos é frio, branco-azulado, e se espalha devagar como no vácuo; a
// bota que trava estala com um anel rente e uma luz verde. Projéteis: o gancho do cabo, o corpo dela recolhendo o cabo, o
// gás do jato e o tremor das botas. Eventos da mecânica (combustível, soltar e travar, recuo, sopro, quique, cabo esticado,
// tanque seco). Golpes e combos em fx/nauta-combo.js; supremo em fx/nauta-cine.js.
'use strict';

const NAU_ORANGE_RGB = '255,106,31', NAU_GOLD_RGB = '233,184,74', NAU_GAS_RGB = [228, 238, 250], NAU_MAG_RGB = '124,240,154';
const NAU_INK_RGB = '20,22,28';
const nauK = () => typeof Kairos !== 'undefined';
const nauView = (G, slot) => (G && G.views ? G.views[slot] : null);
const nauTautAt = [];
const nauEx = (G, slot) => { const v = nauView(G, slot); return v && v.extra ? v.extra : null; };

Object.assign(PROJ_SFX, { nauHook: 'nauCable', nauReelBody: 'nauReel', nauGas: 'nauPuff', nauQuake: 'nauClunk' });
Object.assign(ELEMENT_SFX, { nauHuge: 'nauHeavy', nauQuake: 'nauClunk' });

// ---------- peças ----------
// o "puf" do traje: estrela de pontas redondas com tinta e miolo branco
function nauPuffStar(ctx, x, y, r, a, k, rim = NAU_ORANGE_RGB) {
  const n = 7;
  const path = (rr, inner) => {
    ctx.beginPath();
    for (let i = 0; i <= n * 2; i++) {
      const ang = a + i * Math.PI / n, d = i % 2 ? rr * inner : rr;
      const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d;
      if (i) ctx.quadraticCurveTo(x + Math.cos(ang - Math.PI / n / 2) * rr * 0.95, y + Math.sin(ang - Math.PI / n / 2) * rr * 0.95, px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  };
  path(r * 1.14, 0.62); ctx.fillStyle = `rgba(${NAU_INK_RGB},${0.9 * k})`; ctx.fill();
  path(r, 0.6); ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fill();
  ctx.strokeStyle = `rgba(${rim},${k})`; ctx.lineWidth = 2.4; circle(ctx, x, y, r * 0.42); ctx.stroke();
}
FXD.nauPow = {
  life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.size * (0.45 + 0.7 * Ease.o(Math.min(1, k * 3)));
    nauPuffStar(ctx, x, y, R, (e.a || 0) + k * 0.4, 1 - k * k, e.rim || NAU_ORANGE_RGB);
  },
};
// nuvem de gás: bolhas brancas que crescem e somem devagar (no vácuo o gás não sobe)
FXD.nauGasCloud = {
  life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed || 3), n = e.n || 6, d = e.d || [1, 0], len = e.len || 90;
    for (let i = 0; i < n; i++) {
      const u = (i + 1) / n, sp = (rr() - 0.5) * (e.spread || 0.7), ca = Math.cos(sp), sa = Math.sin(sp);
      const dx = d[0] * ca - d[1] * sa, dy = d[0] * sa + d[1] * ca, dist = len * u * Ease.o(Math.min(1, age / 0.25));
      const x = e.x + dx * dist, y = e.y + dy * dist, r = (6 + u * 16) * (1 + k * 1.4) * (e.size || 1);
      ctx.fillStyle = `rgba(${NAU_GAS_RGB.join(',')},${0.5 * (1 - k) * (1 - u * 0.4)})`; circle(ctx, x, y, r); ctx.fill();
    }
  },
};
// texto no mundo (SEM COMBUSTÍVEL, CABO NO FIM, TRAVOU)
FXD.nauTag = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const yy = y - Ease.o(Math.min(1, k * 2)) * 16;
    ctx.lineWidth = 5; ctx.strokeStyle = '#14161c'; ctx.strokeText(e.text, x, yy);
    ctx.fillStyle = e.color || '#ffffff'; ctx.fillText(e.text, x, yy);
  },
};
// bipe de rádio: três arcos que saem do capacete
FXD.nauBeep = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const kk = clamp(k * 3 - i * 0.5, 0, 1);
      if (kk <= 0 || kk >= 1) continue;
      ctx.strokeStyle = `rgba(${e.color || NAU_MAG_RGB},${1 - kk})`; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x, y, 10 + kk * 30, f > 0 ? -0.7 : Math.PI - 0.7, f > 0 ? 0.7 : Math.PI + 0.7); ctx.stroke();
    }
  },
};
// anel rente ao chão (estalo das botas, tremor)
FXD.nauFloorRing = {
  layer: 'back', life: 0.35,
  draw(ctx, e, age) {
    const k = age / e.life, R = lerp(e.r0 || 10, e.r1 || 120, Ease.o(k));
    ctx.save(); ctx.translate(e.x, 2); ctx.scale(1, 0.18);
    ctx.strokeStyle = `rgba(${NAU_INK_RGB},${0.7 * (1 - k)})`; ctx.lineWidth = 12; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = `rgba(${e.color || NAU_MAG_RGB},${1 - k})`; ctx.lineWidth = 5; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.restore();
  },
};
// linha do cabo que estala (de a até b), com o brilho correndo
FXD.nauCableLine = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, a = e.a, b = e.b, n = 10, pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = Math.sin(u * Math.PI) * Math.sin(u * 12 + age * 60) * (e.wave || 8) * (1 - k);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      pts.push([a[0] + dx * u - dy / L * w, a[1] + dy * u + dx / L * w]);
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${NAU_INK_RGB},${1 - k})`; ctx.lineWidth = 5; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(217,221,226,${1 - k})`; ctx.lineWidth = 2.6; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 1.2; poly(ctx, pts.slice(0, Math.max(2, Math.round(n * Math.min(1, k * 3))))); ctx.stroke();
  },
};
// poeira suspensa: grãos que ficam no ar sem cair, e só depois descem
FXD.nauDustHang = {
  life: 1.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed || 9), n = e.n || 26, fall = k > 0.7 ? (k - 0.7) / 0.3 : 0;
    for (let i = 0; i < n; i++) {
      const bx = e.x + (rr() - 0.5) * (e.w || 220), by = -rr() * (e.h || 150), r = 2 + rr() * 5;
      const rise = Ease.o(Math.min(1, age / 0.25)), y = lerp(0, by, rise) + fall * fall * 160 + Math.sin(age * 2 + i) * 3;
      if (y > 0) continue;
      ctx.fillStyle = `rgba(190,180,165,${0.75 * (1 - fall)})`; circle(ctx, bx + Math.sin(age + i) * 2, y, r); ctx.fill();
    }
  },
};

function nauGas(x, y, dx, dy, n = 6, speed = 260, size = 13) {
  Particles.burst(PT.DUST, x, y, n, { dir: Math.atan2(dy, dx) * 180 / Math.PI, spread: 40, speed, size, life: 0.7, alpha: 0.35, grow: 1.8, drag: 2.2, rgb: NAU_GAS_RGB });
}
function nauDustBurst(x, n = 6, speed = 220) {
  Particles.burst(PT.DUST, x, -3, n, { dir: -90, spread: 160, speed, size: 12, flat: 0.3, rise: 4, life: 0.55, alpha: 0.3, grow: 1.5, drag: 3.2, rgb: DUST_RGB });
}
function nauSparks(x, y, n, rgb = [255, 179, 71], speed = 420, dir) {
  Particles.burst(PT.SPARK, x, y, n, { dir: dir === undefined ? 0 : dir, spread: dir === undefined ? 360 : 70, speed, size: 2.4, life: 0.3, drag: 2, alpha: 0.95, rgb });
}

// ---------- impactos ----------
function nauHitCore(x, y, dir, dmg, s, n) {
  Effects.spawn('nauPow', { p: [x, y], size: 30 * s, a: dir * 0.3 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  nauGas(x, y, dir, -0.2, n, 200 + s * 80, 9 * s);
}
Object.assign(FXP.hitTypes, {
  // luva acolchoada: puf curto
  nauGlove: (x, y, dir, big, dmg) => { nauHitCore(x, y, dir, dmg, 0.85 + big * 0.2, 3); },
  // bota magnética: puf com faíscas verdes do ímã
  nauBoot: (x, y, dir, big, dmg) => {
    nauHitCore(x, y, dir, dmg, 1 + big * 0.2, 4);
    nauSparks(x, y, 5, [124, 240, 154], 380, dir > 0 ? 0 : 180);
  },
  // golpe de traje inteiro: puf grande, aro laranja, tremor
  nauHeavy: (x, y, dir, big, dmg) => {
    nauHitCore(x, y, dir, dmg, 1.4 + big * 0.2, 7);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 96, w: 5, color: NAU_ORANGE_RGB, life: 0.22 });
    Camera.shake(6 + big * 2, 0.2);
  },
  // capacetada: o visor bate e solta um clarão dourado
  nauHelmet: (x, y, dir, big, dmg) => {
    nauHitCore(x, y, dir, dmg, 1.2 + big * 0.2, 4);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 80, w: 4, color: NAU_GOLD_RGB, life: 0.2 });
    nauSparks(x, y, 8, [255, 243, 196], 520);
    Camera.shake(5, 0.15);
  },
  // gás à queima-roupa: nuvem que empurra
  nauGas: (x, y, dir, big, dmg) => {
    Effects.spawn('nauGasCloud', { x, y, d: [dir, 0], len: 110, n: 7, life: 0.6 });
    nauGas(x, y, dir, 0, 8, 420, 14);
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 30)), dir);
  },
  // o cabo: estalo de corda e faíscas laranja
  nauCable: (x, y, dir, big, dmg) => {
    nauHitCore(x, y, dir, dmg, 0.9, 2);
    Effects.spawn('slash', { p: [x, y], r: 56, face: dir, a0: -70, a1: 60, color: NAU_ORANGE_RGB, life: 0.12 });
    nauSparks(x, y, 6, [255, 154, 90], 360);
  },
  // tremor das botas: anel rente e poeira que salta
  nauQuake: (x, y, dir, big, dmg) => {
    nauHitCore(x, y, dir, dmg, 1, 3);
    Effects.spawn('nauFloorRing', { x, r0: 10, r1: 90, life: 0.3 });
    nauDustBurst(x, 6, 260);
  },
  // por dentro da poeira parada
  nauDust: (x, y, dir, big, dmg) => {
    nauHitCore(x, y, dir, dmg, 0.9, 2);
    Particles.burst(PT.DUST, x, y, 6, { spread: 360, speed: 120, size: 8, life: 0.6, alpha: 0.35, grow: 1.3, drag: 3, rgb: [190, 180, 165] });
  },
  // grande: o traje inteiro em cima (fins de combo)
  nauHuge: (x, y, dir, big, dmg) => {
    nauHitCore(x, y, dir, dmg, 1.9, 12);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 180, w: 7, color: NAU_ORANGE_RGB, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 3, color: '255,255,255', life: 0.24 });
    Effects.spawn('speedlines', { dir, life: 0.2, n: 12, alpha: 0.4 });
    if (nauK()) Kairos.wave(x, y, { amp: 16, r: 320, life: 0.35 });
    Camera.shake(11, 0.3);
  },
});

// ---------- projéteis ----------
// o gancho: três garras no fim do cabo, que sai da luva dela
PROJ.nauHook.draw = (ctx, P, x, y, G) => {
  const dir = sgn(P.vx) || 1, av = nauView(G, P.owner), h = av && av.S ? av.S.hF : [P.x0 || x - dir * 200, y];
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#14161c'; ctx.lineWidth = 5; poly(ctx, [h, [x, y]]); ctx.stroke();
  ctx.strokeStyle = '#d9dde2'; ctx.lineWidth = 2.6; poly(ctx, [h, [x, y]]); ctx.stroke();
  ctx.strokeStyle = '#ff6a1f'; ctx.setLineDash([5, 13]); poly(ctx, [h, [x, y]]); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(P.t * 0.5);
  for (let i = 0; i < 3; i++) {
    ctx.rotate(TAU / 3);
    ctx.strokeStyle = '#14161c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -2, 16, 10); ctx.stroke();
    ctx.strokeStyle = '#8a93a0'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.fillStyle = '#14161c'; circle(ctx, 0, 0, 6); ctx.fill(); ctx.fillStyle = '#ff6a1f'; circle(ctx, 0, 0, 3.6); ctx.fill();
  ctx.restore();
};
// recolhendo: linhas de velocidade em volta dela, no rumo da âncora
PROJ.nauReelBody.draw = (ctx, P, x, y) => {
  const d = sgn(P.face) || 1, rr = rng(7 + (P.t | 0));
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const oy = (rr() - 0.5) * 120, L = 40 + rr() * 70;
    ctx.strokeStyle = `rgba(255,255,255,${0.35 + rr() * 0.3})`; ctx.lineWidth = 2 + rr() * 2;
    poly(ctx, [[x - d * 50, y + oy], [x - d * (50 + L), y + oy]]); ctx.stroke();
  }
};
// o gás do jato: nuvem que corre na direção segurada
PROJ.nauGas.draw = (ctx, P, x, y) => {
  const k = clamp(P.t / 8, 0, 1), dx = P.dx || 1, dy = P.dy || 0;
  for (let i = 0; i < 5; i++) {
    const u = i / 4, r = 14 + u * 22 + k * 10;
    ctx.fillStyle = `rgba(${NAU_GAS_RGB.join(',')},${0.55 * (1 - k * 0.6) * (1 - u * 0.5)})`;
    circle(ctx, x - dx * u * 60, y - dy * u * 60, r); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(ctx, x, y, 8 * (1 - k)); ctx.fill();
};
// o tremor: dois arcos rentes ao chão que correm para os lados
PROJ.nauQuake.draw = (ctx, P) => {
  const r = (P.r0 || 100) + P.t * 10, k = clamp(P.t / 10, 0, 1);
  ctx.save(); ctx.translate(P.x, 0); ctx.scale(1, 0.22);
  ctx.strokeStyle = `rgba(20,22,28,${0.7 * (1 - k)})`; ctx.lineWidth = 14; circle(ctx, 0, 0, r); ctx.stroke();
  ctx.strokeStyle = `rgba(${NAU_MAG_RGB},${1 - k})`; ctx.lineWidth = 5; circle(ctx, 0, 0, r); ctx.stroke();
  ctx.restore();
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // gastou combustível: um chiado na mochila; reserva baixa avisa
  nauFuel(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.fuel < 20 && e.fuel + e.n >= 20) Effects.spawn('nauTag', { p: [F.x, F.y - 250], text: 'RESERVA', color: '#ffb36a', size: 20, life: 0.8 });
  },
  // soltou as botas: a âncora crava no chão e o cabo sai
  nauUnlock(e, G) {
    const ex = nauEx(G, e.slot), F = G.M.fighters[e.slot];
    if (ex) { ex.anchorX = e.ax; ex.jet('boot', 0.6); }
    Effects.spawn('nauFloorRing', { x: e.ax, r0: 6, r1: 70, color: NAU_ORANGE_RGB, life: 0.35 });
    nauDustBurst(e.ax, 5, 180);
    Effects.spawn('nauTag', { p: [F.x, F.y - 240], text: 'À DERIVA', color: '#ffb36a', size: 22, life: 0.8 });
    Sound.sfx('nauUnlock', 0.8); Sound.sfx('nauAnchor', 0.5);
  },
  // travou: o cabo volta zunindo e as botas estalam
  nauLock(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('nauTag', { p: [F.x, F.y - 240], text: 'TRAVOU', color: '#9ff0b4', size: 22, life: 0.7 });
    Sound.sfx('nauReel', 0.5);
    if (e.why === 'hit') Sound.sfx('nauBeep', 0.6);
  },
  // recuo: o corpo vai para trás do golpe e o gás do traje solta
  nauRecoil(e, G) {
    const ex = nauEx(G, e.slot), F = G.M.fighters[e.slot];
    if (ex) ex.jet('puff', clamp(e.v / 420, 0.3, 1), [-e.dx, -e.dy]);
    nauGas(F.x - e.dx * 30, F.y - 110 - e.dy * 30, -e.dx, -e.dy, Math.round(e.v / 90), e.v * 0.5, 10);
    if (e.v >= 400) Effects.spawn('speedlines', { dir: sgn(e.dx) || 1, life: 0.16, n: 8, alpha: 0.3 });
  },
  // sopro: o pulo duplo à deriva e os jatos de oito direções
  nauPuff(e, G) {
    const ex = nauEx(G, e.slot), F = G.M.fighters[e.slot], dx = e.dx || 0, dy = e.dy || -1;
    // o gás sai para o lado contrário de onde ela vai
    if (ex) ex.jet(e.big ? 'back' : 'puff', e.big ? 1 : 0.8, [-dx, -dy]);
    Effects.spawn('nauGasCloud', { x: F.x - dx * 30, y: F.y - 100 - dy * 30, d: [-dx, -dy], len: e.big ? 130 : 80, n: e.big ? 7 : 5, life: 0.6 });
    Sound.sfx('nauPuff', e.big ? 0.8 : 0.5);
  },
  // quique macio: chão, teto ou parede
  nauBump(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.side === 'floor') { nauDustBurst(F.x, 4, 140); Sound.sfx('nauBoot', 0.3); }
    else if (e.side === 'wall') { FXP.wallDust(sgn(F.x) || 1, F.y - 80, 0.6); Sound.sfx('nauBoot', 0.3); }
    else Effects.spawn('ring', { p: [F.x, F.y - 180], r0: 8, r1: 50, w: 2, color: '255,255,255', life: 0.2 });
  },
  // cabo no fim: a corda estala reta e vibra
  nauTaut(e, G) {
    const ex = nauEx(G, e.slot), F = G.M.fighters[e.slot];
    if (ex) ex.pluck(1);
    Effects.spawn('nauCableLine', { a: [e.ax, -4], b: [F.x, F.y - 100], life: 0.25, wave: 10 });
    // o aviso não empilha: no máximo um por segundo
    const fr = G.M.frame || 0, last = nauTautAt[e.slot];
    if (last === undefined || fr - last > 60 || fr < last) { nauTautAt[e.slot] = fr; Effects.spawn('nauTag', { p: [F.x, F.y - 250], text: 'CABO NO FIM', color: '#ffd29a', size: 20, life: 0.6 }); }
    Sound.sfx('nauTaut', 0.8);
  },
  // tanque seco: o painel pisca vermelho e o bipe recusa
  nauDry(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('nauTag', { p: [F.x, F.y - 250], text: 'SEM COMBUSTÍVEL', color: '#ff6a4a', size: 22, life: 0.8 });
    Effects.spawn('nauBeep', { p: [F.x + F.face * 20, F.y - 160], face: F.face, color: '255,74,42', life: 0.4 });
    Sound.sfx('nauDry', 0.8);
  },
  // recolher o cabo: o carretel zune e a linha estica até a âncora
  nauReelStart(e, G) {
    const F = G.M.fighters[e.slot], ex = nauEx(G, e.slot);
    if (ex) { ex.pluck(0.6); ex.jet('back', 0.6, [sgn(F.x - e.ax) || 1, 0]); }
    Effects.spawn('nauCableLine', { a: [e.ax, -4], b: [F.x, F.y - 100], life: 0.3, wave: 6 });
    Sound.sfx('nauReel', 0.9);
  },
});

// ---------- ganchos de locomoção ----------
Object.assign(FXP.moves, {
  'frame.nauta'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra;
    // à deriva: uma bolha de gás escapa da mochila de vez em quando
    if (F.nauDrift && ex && F.st === 'air' && F.mf % 47 === 13 && view.S.neck) nauGas(view.S.neck[0] - F.face * 30, view.S.neck[1] + 10, -F.face, 0.3, 1, 60, 6);
    if (F.anim === 'intro') {
      if (F.af === 1) Sound.sfx('nauBreath', 0.5);
      if (F.af === 82) { Sound.sfx('nauBoot', 0.7); nauDustBurst(F.x, 6, 200); }
      if (F.af === 92) { Sound.sfx('nauClunk', 0.8); Effects.spawn('nauFloorRing', { x: F.x, r0: 10, r1: 90, life: 0.3 }); }
      if (F.af === 110) Sound.sfx('nauTap', 0.5);
      if (F.af === 140) { Sound.sfx('nauBeep', 0.5); Effects.spawn('nauBeep', { p: [F.x + F.face * 20, F.y - 170], face: F.face, life: 0.5 }); }
    }
    if (F.anim === 'victory') {
      if (F.af === 14) Sound.sfx('nauClunk', 0.6);
      if (F.af === 30) Sound.sfx('nauBeep', 0.5);
      if (F.af === 90) { Sound.sfx('nauUnlock', 0.6); if (ex) ex.jet('boot', 0.5); }
      if (F.af > 90 && F.af % 20 === 0 && ex) ex.jet('puff', 0.6, [F.af % 40 ? 1 : -1, 0.5]);
    }
  },
  'land.nauta'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (F.nauDrift) return;
    Effects.spawn('nauFloorRing', { x: F.x, r0: 8, r1: 60 + v * 0.03, life: 0.28 });
    Sound.sfx('nauClunk', clamp(v / 1600, 0.3, 0.8));
    if (v > 900) nauDustBurst(F.x, 5, 220);
  },
  'jump.nauta'(F, view, e) {
    const ex = view && view.extra;
    if (e && e.n > 1) { if (ex) ex.jet('back', 0.7, [0, 1]); Sound.sfx('nauPuff', 0.5); }
    else { if (ex) ex.jet('boot', 0.35); Sound.sfx('nauUnlock', 0.25); }
  },
  'dash.nauta'(F, view) { const ex = view && view.extra; if (ex) ex.jet('back', 0.8, [-F.face, 0]); nauDustBurst(F.x - F.face * 20, 4, 200); Sound.sfx('nauJet', 0.4); },
  'airdash.nauta'(F, view) { const ex = view && view.extra; if (ex) ex.jet('back', 1, [-F.face, 0]); Sound.sfx('nauJet', 0.5); },
});
