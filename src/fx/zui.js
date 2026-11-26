// Efeitos do Velho do Jarro. A linguagem é a do papel recortado com tinta: estrela de impacto em âmbar de aguardente com contorno
// grosso, gotas de bebida, poeira de chão de taverna, o cordão vermelho e a cabaça de madeira. A névoa de aguardente é opaca e com
// contorno (os cenários são claros), cor de creme e âmbar; só bêbado ela acende na ponta, curta. A Embriaguez aparece no mundo:
// soluços que sobem, o rótulo da faixa quando ela muda, a sombra do cambaleio quando o golpe passa por cima.
// Peças dos combos em zui-combo.js; o banquete do supremo em zui-cine.js.
'use strict';

const JAR_AMBER = '#e8a33c', JAR_AMBER_HI = '#ffd98a', JAR_CREAM = '#fff4dc', JAR_INK_FX = '#2b160a';
const JAR_AMBER_RGB = [232, 163, 60], JAR_DUST_RGB = [196, 170, 130], JAR_CREAM_RGB = [255, 244, 220];
const JAR_COLORS = [0xe8a33c, 0xffd98a, 0xc9772a, 0xfff4dc];
const JAR_BAND_RGB = ['#cfe3c4', '#ffd27a', '#ff8a5c', '#e58cff'];

// peças 3D próprias: caco de porcelana (das taças e do vaso) e a sandália de palha
Kairos.defineKind('jarShard', T => {
  const s = new T.Shape();
  s.moveTo(-1, -0.6); s.lineTo(0.9, -0.9); s.lineTo(0.6, 0.4); s.quadraticCurveTo(0, 1.1, -0.8, 0.5); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
});
Kairos.defineKind('jarSandalBit', T => {
  const s = new T.Shape();
  s.moveTo(-1.2, -0.3); s.quadraticCurveTo(-1.3, 0.4, -0.6, 0.4); s.lineTo(1, 0.36); s.quadraticCurveTo(1.4, 0, 1, -0.36); s.lineTo(-0.6, -0.4); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { jarMist: 'jarSpit', jarAirMist: 'jarSpit', jarGourd: 'jarCord', jarLandShock: 'jarThud' });
Object.assign(MVFX_SFX, {
  jarFlick: ['jarSlap', 0.3], jarFlickB: ['jarSlap', 0.3], jarStagger: ['jarTrip', 0.5], jarWhirl: ['jarWhirl', 0.8], jarCordArc: ['jarCord', 0.8], jarCordUp: ['jarCord', 0.8],
  jarFootArc: ['whoosh', 0.5], jarTripFx: ['jarTrip', 1], jarFlopFx: ['jarFlop', 0.9], jarSipFx: ['jarGlug', 0.5], jarPuffFx: ['jarUncork', 0.3], jarSpitFx: ['jarSpit', 1],
  jarThrowFx: ['jarCord', 1], jarCatchFx: ['jarGourdBonk', 0.4], jarUncorkFx: ['jarUncork', 1], jarGlug: ['jarGlug', 1], jarBurp: ['jarBurp', 1], jarDust: ['whoosh', 0.4],
  jarDonkeyFx: ['jarDonkey', 0.7], jarReelFx: ['jarHic', 0.8], jarCounterFx: ['jarTrip', 0.8], jarCounterKickFx: ['whoosh', 1], jarHardLand: ['jarGourdHuge', 0.7], jarBellyLand: ['jarFlop', 1],
  jarXDrinkFx: ['jarGlug', 1], jarXSpitFx: ['jarSpit', 1], jarToastFx: ['jarClink', 0.7], jarHicFx: ['jarHic', 1], jarCastanets: ['jarCastanets', 1], jarHipFx: ['jarWhirl', 0.6], jarDustSweep: ['whoosh', 0.5],
});
Object.assign(ELEMENT_SFX, { jarHuge: 'jarGourdHuge', jarGourdHuge: 'jarGourdHuge' });

// ---------- peças de desenho ----------
function jarInkFill(ctx, pts, fill, w = 3) {
  poly(ctx, pts); ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = w; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill();
}
// estrela de impacto: pontas irregulares em tinta, corpo âmbar e miolo creme
function jarStarShape(ctx, x, y, R, n, rot, rr, fill = JAR_AMBER) {
  const shape = (rad, inn) => {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.7 + rr() * 0.55);
      q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    return q;
  };
  const a = shape(R, 0.4), b = shape(R * 0.74, 0.46), c = shape(R * 0.4, 0.6);
  poly(ctx, a); ctx.closePath(); ctx.fillStyle = JAR_INK_FX; ctx.fill();
  poly(ctx, b); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  poly(ctx, c); ctx.closePath(); ctx.fillStyle = JAR_CREAM; ctx.fill();
}
FXD.jarStar = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.6 + 0.55 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1);
    jarStarShape(ctx, x, y, R, e.spikes || 8, rr() * TAU, rr, e.fill || JAR_AMBER);
  },
};
// gotas de aguardente (respingo âmbar) e poeira de chão
function jarDrops(x, y, n, dir, speed = 420, spread = 100) {
  Particles.burst(PT.BLOOD, x, y, n, { dir: dir > 0 ? -30 : 210, spread, speed, size: 4.4, life: 0.6, drag: 0.6, grav: 1500, rgb: JAR_AMBER_RGB });
  if (typeof Kairos === 'undefined' || !Kairos.gl) return;
  Kairos.debris('drop', x, y, Math.max(1, Math.round(n * 0.4)), { dir: dir > 0 ? -30 : 210, spread: spread + 30, speed: speed * 1.1, size: 6, life: 1.2, colors: JAR_COLORS, z: 30, vz: 90 });
}
function jarFloorDust(x, n, speed = 260, dir = 0) {
  Particles.burst(PT.DUST, x, -4, n, { dir: dir ? (dir > 0 ? -20 : 200) : -90, spread: dir ? 50 : 150, speed, size: 14, life: 0.5, alpha: 0.32, grow: 1.6, drag: 3.4, flat: 0.4, rgb: JAR_DUST_RGB });
}
// texto no mundo, em pincel: rótulo da faixa, TROPEÇOU, CAMBALEIO
FXD.jarTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), s = (e.size || 24) * (1 + 0.4 * (1 - Ease.o(Math.min(1, age / 0.1))));
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.translate(x, y - k * 36); ctx.rotate((e.tilt || -4) * DEG);
    ctx.font = `700 ${s}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = s * 0.24; ctx.strokeStyle = JAR_INK_FX; ctx.strokeText(e.text, 0, 0);
    ctx.fillStyle = e.color || JAR_CREAM; ctx.fillText(e.text, 0, 0);
  },
};
// soluço: bolha que sobe da boca, estoura, com o "hic!" pequeno
FXD.jarHicBubble = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), up = Ease.o(k) * 44, r = (e.r || 6) * (k < 0.75 ? 0.6 + k * 0.6 : 1.2 + (k - 0.75) * 3);
    ctx.globalAlpha = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
    ctx.strokeStyle = JAR_INK_FX; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(255,240,210,0.85)';
    circle(ctx, x + Math.sin(k * 9) * 4, y - up, r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; circle(ctx, x + Math.sin(k * 9) * 4 - r * 0.35, y - up - r * 0.35, r * 0.25); ctx.fill();
    if (e.text && k > 0.15) {
      ctx.font = '700 15px "Bebas Neue", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
      ctx.lineWidth = 4; ctx.strokeStyle = JAR_INK_FX; ctx.strokeText(e.text, x + 10, y - up - 8);
      ctx.fillStyle = JAR_CREAM; ctx.fillText(e.text, x + 10, y - up - 8);
    }
  },
};
// anel no chão (poeira que abre)
FXD.jarRing = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 100) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, 4); ctx.scale(1, 0.16);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.6);
    ctx.strokeStyle = JAR_INK_FX; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = e.color || '#e9d6ad'; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// arco do cordão: a cabaça deixa um leque vermelho e âmbar no caminho
FXD.jarArc = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face, a0 = e.a0 * DEG, a1 = e.a1 * DEG, u = Ease.o(Math.min(1, k * 1.8));
    const pts = [], inner = [];
    for (let i = 0; i <= 12; i++) { const v = (i / 12) * u, a = lerp(a0, a1, v), w = 0.9 + 0.06 * Math.sin(v * Math.PI); pts.push([x + Math.cos(a) * e.r * f, y + Math.sin(a) * e.r]); inner.push([x + Math.cos(a) * e.r * w * f, y + Math.sin(a) * e.r * w]); }
    ctx.globalAlpha = (k > 0.5 ? (1 - k) / 0.5 : 1) * 0.75;
    jarInkFill(ctx, pts.concat(inner.reverse()), e.fill || '#d0574a', 2.6);
    ctx.strokeStyle = JAR_AMBER_HI; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; poly(ctx, pts.slice(Math.floor(pts.length * 0.4))); ctx.stroke();
  },
};
// a sombra que fica para trás quando o golpe passa por cima (o cambaleio)
FXD.jarAfter = {
  life: 0.35,
  draw(ctx, e, age) {
    if (!e.S) return;
    const k = age / e.life;
    ctx.globalAlpha = 0.45 * (1 - k);
    ctx.translate(e.dx * k * 30, 0);
    drawFigure(ctx, e.S, '#e8a33c', 1);
  },
};

// ---------- a névoa de aguardente ----------
// nuvem de bolhas opacas: creme por cima, âmbar no meio, contorno de tinta por baixo de todas (que é o que as une)
function jarCloud(ctx, x, y, w, h, t, seed, k = 1, fire = 0) {
  const rr = rng(seed), blobs = [];
  for (let i = 0; i < 9; i++) {
    const u = i / 8, bx = x + (u - 0.5) * w * 0.9 + (rr() - 0.5) * w * 0.16, by = y + Math.sin(u * Math.PI * 2 + t * 3 + seed) * h * 0.12 + (rr() - 0.5) * h * 0.3;
    blobs.push([bx, by, (h * (0.32 + rr() * 0.22)) * (1 - Math.abs(u - 0.4) * 0.6) * k]);
  }
  ctx.fillStyle = JAR_INK_FX;
  for (const b of blobs) { circle(ctx, b[0], b[1], b[2] + 2.6); ctx.fill(); }
  ctx.fillStyle = '#e9c98e';
  for (const b of blobs) { circle(ctx, b[0], b[1], b[2]); ctx.fill(); }
  ctx.fillStyle = JAR_CREAM;
  for (const b of blobs) { circle(ctx, b[0] - b[2] * 0.2, b[1] - b[2] * 0.28, b[2] * 0.62); ctx.fill(); }
  // vapor que escapa: traços curvos
  ctx.strokeStyle = 'rgba(43,22,10,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const b = blobs[2 + i * 2]; ctx.beginPath(); ctx.arc(b[0], b[1] - b[2] * 0.2, b[2] * 0.5, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); }
  if (fire > 0) {
    // a ponta acende: chama curta, de baixo para cima, em três cores e contorno
    const tip = blobs[blobs.length - 1], fl = [];
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32, L = tip[2] * (1.6 + rr() * 0.8 + Math.sin(t * 30 + i) * 0.2) * fire; fl.push([tip[0] + Math.cos(a) * L * 0.6, tip[1] + Math.sin(a) * L]); fl.push([tip[0] + Math.cos(a + 0.16) * tip[2] * 0.6, tip[1] + Math.sin(a + 0.16) * tip[2] * 0.5]); }
    jarInkFill(ctx, fl, '#ff7a2a', 2.4);
    ctx.fillStyle = '#ffd04a'; ctx.beginPath(); ctx.ellipse(tip[0], tip[1] - tip[2] * 0.6 * fire, tip[2] * 0.6, tip[2] * 1.1 * fire, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(tip[0], tip[1], tip[2] * 0.4, tip[2] * 0.3, 0, 0, TAU); ctx.fill();
  }
}
PROJ.jarMist.draw = (ctx, P, x, y, G) => {
  const b = projBox(P), k = 1 - Math.max(0, (P.t - P.life + 10) / 10), t = G.time;
  const fire = P.o.fire && P.t >= 9 ? clamp(1 - (P.t - 9) / 14, 0, 1) : 0;
  ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
  jarCloud(ctx, x, y, b[2], b[3], t, P.id * 7, 1, fire);
  ctx.restore();
  if (G.frame % 3 === 0 && P.t < P.life - 8) Particles.burst(PT.DUST, x, y, 1, { dir: P.face > 0 ? 0 : 180, spread: 60, speed: 80, size: 16, life: 0.6, alpha: 0.25, grow: 1.8, drag: 2, rgb: JAR_CREAM_RGB });
};
PROJ.jarAirMist.draw = (ctx, P, x, y, G) => {
  const b = projBox(P), k = 1 - Math.max(0, (P.t - P.life + 8) / 8);
  ctx.save(); ctx.globalAlpha = clamp(k, 0, 1);
  ctx.translate(x, y); ctx.rotate(Math.atan2(P.vy, P.vx || P.face) * 0.5);
  jarCloud(ctx, 0, 0, b[2], b[3], G.time, P.id * 5, 1, 0);
  ctx.restore();
};
// a cabaça voando: gira em volta do gargalo; o cordão é do aparelho (desenhado com o lutador)
PROJ.jarGourd.draw = (ctx, P, x, y, G) => {
  const F = G.M.fighters[P.owner], look = CHARS.zui.look, v = G.views[P.owner];
  const hand = v && v.S ? v.S.hF : [F.x, F.y - 110];
  const a = Math.atan2(hand[1] - y, hand[0] - x) + Math.sin(P.t * 0.9) * 0.5;
  // rastro do giro
  ctx.save(); ctx.globalAlpha = 0.35;
  ctx.strokeStyle = '#d0574a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 26, a + 2, a + 4.2); ctx.stroke();
  ctx.restore();
  jarDrawGourd(ctx, x, y, a, CHARS.zui.R.s, look, 1.12, 1);
  if (G.frame % 2 === 0) Particles.burst(PT.BLOOD, x, y + 10, 1, { dir: 90, spread: 50, speed: 60, size: 3.4, life: 0.4, grav: 1200, rgb: JAR_AMBER_RGB });
};
PROJ.jarLandShock.draw = (ctx, P, x) => {
  const r = 50 + P.t * 15, x1 = x + P.face * r, k = 1 - P.t / P.life;
  jarInkFill(ctx, catmullPts([[x, 4], [lerp(x, x1, 0.4), -12 * k], [lerp(x, x1, 0.8), -36 * k], [x1, 4]], 3), '#c9a46a', 3);
  if (P.t % 2 === 0) jarFloorDust(x1, 2, 200, P.face);
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  // a taça: estrela pequena e o tilintar de porcelana (cacos brancos)
  jarCupHit: (x, y, dir, big, dmg) => {
    Effects.spawn('jarStar', { p: [x, y], size: 30 + big * 10, spikes: 7 });
    Particles.burst(PT.SPARK, x, y, 4 + Math.round(dmg / 16), { dir: dir > 0 ? -20 : 200, spread: 90, speed: 420, size: 2.4, life: 0.3, drag: 3, rgb: JAR_CREAM_RGB });
    jarDrops(x, y, 2 + Math.round(dmg / 20), dir, 360, 80);
  },
  jarThud: (x, y, dir, big, dmg) => {
    Effects.spawn('jarStar', { p: [x, y], size: 40 + big * 12, spikes: 6, fill: '#d9a777' });
    Particles.burst(PT.DUST, x, y, 5, { dir: dir > 0 ? 0 : 180, spread: 80, speed: 240, size: 14, life: 0.4, alpha: 0.3, grow: 1.6, drag: 4, rgb: JAR_DUST_RGB });
    Camera.shake(3 + big * 2, 0.16);
  },
  // a cabaça: madeira oca, o resto da aguardente espirra e o cordão chicoteia
  jarGourdHit: (x, y, dir, big, dmg) => {
    Effects.spawn('jarStar', { p: [x, y], size: 48 + big * 14, spikes: 9 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 80 + big * 30, w: 5, color: '208,87,74', life: 0.22 });
    jarDrops(x, y, 6 + Math.round(dmg / 10), dir, 520, 130);
    Kairos.wave(x, y, { amp: 8 + big * 4, r: 200, life: 0.26 });
    Camera.shake(5 + big * 3, 0.2);
  },
  jarSandal: (x, y, dir, big, dmg) => {
    Effects.spawn('jarStar', { p: [x, y], size: 36 + big * 12, spikes: 6, fill: '#d9b46a' });
    Particles.burst(PT.DEBRIS, x, y, 3 + big * 2, { dir: dir > 0 ? -30 : 210, spread: 120, speed: 380, size: 3, life: 0.5, drag: 1, grav: 1300, spin: 18, rgb: [217, 180, 106] });
    Particles.burst(PT.DUST, x, y, 3, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 200, size: 12, life: 0.4, alpha: 0.26, grow: 1.5, drag: 4, rgb: JAR_DUST_RGB });
    void dmg;
  },
  jarMistHit: (x, y, dir, big) => {
    Effects.spawn('jarStar', { p: [x, y], size: 34 + big * 10, spikes: 9, fill: '#e9c98e' });
    Particles.burst(PT.DUST, x, y, 8, { dir: dir > 0 ? 0 : 180, spread: 120, speed: 200, size: 18, life: 0.7, alpha: 0.32, grow: 1.8, drag: 2.6, rgb: JAR_CREAM_RGB });
    Effects.spawn('jarHicBubble', { p: [x, y - 40], r: 7, life: 0.8 });
  },
  // a ponta da névoa acesa: chama curta, laranja, com fagulhas
  jarFlare: (x, y, dir, big, dmg) => {
    Effects.spawn('jarStar', { p: [x, y], size: 54 + big * 12, spikes: 10, fill: '#ff7a2a' });
    Particles.burst(PT.EMBER, x, y, 10 + Math.round(dmg / 8), { dir: -90, spread: 140, speed: 380, size: 3, life: 0.6, drag: 1.5, grav: -200, rgb: [255, 160, 60] });
    Kairos.light(x, y, [255, 150, 60], 300, 0.3, 0.6);
    Camera.shake(6, 0.2);
  },
  // o contra do Lü Dongbin: os dois pés de baixo para cima, poeira e estrela grande
  jarCounterHit: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(2, { ink: [43, 22, 10], paper: [255, 236, 196] });
    Effects.spawn('jarStar', { p: [x, y], size: 90, spikes: 11, fill: '#d9b46a' });
    Effects.spawn('jarTag', { p: [x, y - 70], text: 'CAIU DE PROPÓSITO!', color: '#ffd27a', size: 26 });
    jarFloorDust(x, 10, 360);
    Kairos.shot('bump', { dir });
    Camera.shake(10, 0.3);
    void dmg;
  },
  jarImmortalHit: (x, y, dir, big, dmg) => {
    Effects.spawn('jarStar', { p: [x, y], size: 70, spikes: 10, fill: '#f2d27a' });
    jarDrops(x, y, 8, dir, 520, 160);
    Kairos.wave(x, y, { amp: 16, r: 300, life: 0.3 });
    void dmg;
  },
  // fim de combo: quadro de impacto em tinta e papel de arroz, a bebida voando e os cacos
  jarHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: [43, 22, 10], paper: [255, 240, 208] });
    Kairos.grade({ sat: 0.9, tint: [1.08, 1.0, 0.86], contrast: 1.1 }, 0.5, 0.7);
    Effects.spawn('jarStar', { p: [x, y], size: 118, spikes: 13 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 220, w: 7, color: '232,163,60', life: 0.32 });
    jarDrops(x, y, 16 + Math.round(dmg / 6), dir, 820, 160);
    Kairos.debris('jarShard', x, y, 5, { speed: 640, spread: 260, size: 8, color: 0xf4efe2, life: 1.2, z: 40, vz: 200 });
    Kairos.wave(x, y, { amp: 22, r: 360, life: 0.4 });
    Camera.shake(12, 0.34);
  },
  jarGourdHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(4, { ink: [43, 22, 10], paper: [255, 236, 190] });
    Effects.spawn('jarStar', { p: [x, y], size: 200, spikes: 16 });
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 700, w: 12, color: '232,163,60', life: 0.5 });
    jarDrops(x, y, 40, dir, 1100, 260);
    Kairos.debris('jarShard', x, y, 14, { speed: 1000, spread: 360, size: 11, color: 0xf4efe2, life: 2, z: 80, vz: 300 });
    Kairos.wave(x, y, { amp: 40, r: 1000, life: 0.8 });
    Camera.shake(26, 0.7);
    void dmg;
  },
});

// ---------- golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o soluço que sobe quando ele está bem bebido, a poeira do pé que arrasta; sons da entrada e da vitória
  'frame.zui'(F, view) {
    if (!view.S || F.jarDrunk === undefined) return;
    const M = typeof G !== 'undefined' ? G.M : null, frame = M ? M.frame : 0, S = view.S;
    // soluço: mais vezes quanto mais bêbado (a conta é do quadro: dois velhos não soluçam juntos)
    const every = F.jarDrunk >= JAR_GONE ? 110 : F.jarDrunk >= JAR_DRUNK ? 170 : F.jarDrunk >= 45 ? 260 : 0;
    if (every && (frame + F.slot * 61) % every === 0 && F.st !== 'cine') {
      const p = jarHeadPt(S, jarHeadFrame(S), 1.0, -0.5);
      Effects.spawn('jarHicBubble', { p, r: 5 + F.jarDrunk * 0.04, text: 'hic!', life: 0.9 });
      if (view.extra) view.extra.hic = 1;
      Sound.sfx('jarHic', 0.5);
    }
    // passou do ponto: bolhinhas sobem da cabeça o tempo todo
    if (F.jarDrunk >= JAR_GONE && frame % 24 === F.slot * 12) Effects.spawn('jarHicBubble', { p: [S.head[0] + (frame % 7 - 3) * 4, S.head[1] - 30], r: 3.4, life: 0.8 });
    if (F.anim === 'intro') {
      if (F.af === 1) Sound.sfx('jarSnore', 0.8);
      if (F.af === 46) { Sound.sfx('jarHic', 1); Effects.spawn('jarHicBubble', { p: [S.head[0] + F.face * 20, S.head[1]], r: 9, text: 'hic!', life: 1 }); }
      if (F.af === 72) Sound.sfx('jarGlug', 0.9);
      if (F.af === 104) Sound.sfx('jarBurp', 0.8);
      if (F.af === 136) { Sound.sfx('jarLaugh', 0.8); Effects.spawn('jarTag', { p: [F.x, F.y - 260], text: 'SAÚDE!', color: '#ffd27a', size: 30 }); }
    }
    if (F.anim === 'victory') {
      if (F.af === 16) Sound.sfx('jarGlug', 1);
      if (F.af === 52) Sound.sfx('jarLaugh', 1);
      if (F.af === 112) { Sound.sfx('jarFlop', 0.6); jarFloorDust(F.x, 8, 200); }
    }
  },
  'land.zui'(F) { jarFloorDust(F.x, 5, 200); },
  'jump.zui'(F, view, e) { jarFloorDust(F.x, e.n > 1 ? 2 : 4, 180); },
  'dash.zui'(F) { jarFloorDust(F.x - F.face * 20, 6, 300, -F.face); Sound.sfx('jarTrip', 0.4); },

  jarFlick(F, view) { const p = view.S.hF; Particles.burst(PT.BLOOD, p[0], p[1], 3, { dir: F.face > 0 ? -10 : 190, spread: 40, speed: 380, size: 3.4, life: 0.4, drag: 1, grav: 1200, rgb: JAR_AMBER_RGB }); },
  jarFlickB(F, view) { const p = view.S.hB; Particles.burst(PT.BLOOD, p[0], p[1], 3, { dir: F.face > 0 ? -10 : 190, spread: 40, speed: 380, size: 3.4, life: 0.4, drag: 1, grav: 1200, rgb: JAR_AMBER_RGB }); },
  jarStagger(F) { jarFloorDust(F.x, 4, 220, F.face); },
  jarDust(F) { jarFloorDust(F.x, 6, 240); Effects.spawn('jarRing', { x: F.x, r1: 80, w: 5, life: 0.35 }); },
  jarDustSweep(F) { jarFloorDust(F.x + F.face * 70, 8, 300, F.face); Effects.spawn('jarRing', { x: F.x + F.face * 70, r1: 90, w: 5, life: 0.35 }); },
  // o cordão começa a zunir: um círculo vermelho em volta da mão
  jarWhirl(F, view) {
    Effects.spawn('jarArc', { follow: () => view.S.hF, r: 70, face: F.face, a0: -200, a1: 80, life: 0.22, fill: '#b8282a' });
  },
  jarCordArc(F, view) { Effects.spawn('jarArc', { follow: () => view.S.sh, r: 150, face: F.face, a0: -120, a1: 30, life: 0.2 }); },
  jarCordUp(F, view) { Effects.spawn('jarArc', { follow: () => view.S.sh, r: 130, face: F.face, a0: 90, a1: -100, life: 0.22 }); jarFloorDust(F.x + F.face * 40, 5, 260); },
  jarFootArc(F, view) { Effects.spawn('jarArc', { follow: () => view.S.hip, r: 92, face: F.face, a0: 50, a1: -60, life: 0.14, fill: '#d9b46a' }); },
  jarTripFx(F) { Effects.spawn('jarTag', { p: [F.x, F.y - 250], text: 'TROPEÇOU!', color: '#e58cff', size: 30 }); jarFloorDust(F.x, 5, 240, F.face); },
  jarFlopFx(F, view) {
    const x = view.S.hip[0] + F.face * 40;
    jarFloorDust(x, 12, 320); Effects.spawn('jarRing', { x, r1: 150, w: 7 });
    Decals.crack(x, 40, 4, 2);
    Kairos.wave(x, -10, { amp: 10, r: 220, life: 0.3 });
    Camera.shake(7, 0.24);
  },
  // névoa: o gole rápido, as bochechas, o cuspe
  jarSipFx(F, view) { if (view.extra) view.extra.hic = 0.6; },
  jarPuffFx(F, view) { const S = view.S; Effects.spawn('jarHicBubble', { p: [S.head[0] + F.face * 24, S.head[1] + 4], r: 4, life: 0.5 }); },
  jarSpitFx(F, view) {
    const S = view.S, p = jarHeadPt(S, jarHeadFrame(S), 1.0, -0.5);
    Particles.burst(PT.BLOOD, p[0], p[1], 8, { dir: F.face > 0 ? 0 : 180, spread: 30, speed: 600, size: 3.6, life: 0.4, drag: 1.4, grav: 600, rgb: JAR_AMBER_RGB });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 8, alpha: 0.3 });
  },
  jarThrowFx(F, view) { Kairos.gust(F.x, F.face * 400, 260); Effects.spawn('jarArc', { follow: () => view.S.sh, r: 120, face: F.face, a0: 200, a1: 0, life: 0.18 }); },
  jarCatchFx(F, view) { const p = view.S.hF; Effects.spawn('jarStar', { p: p.slice(), size: 22, spikes: 6, life: 0.12 }); },
  // o brinde: a rolha salta, o gole, o arroto
  jarUncorkFx(F, view) {
    const ex = view.extra;
    if (ex) Particles.burst(PT.DEBRIS, ex.g.x, ex.g.y - 20, 1, { dir: -80, spread: 20, speed: 420, size: 4, life: 0.8, grav: 1500, spin: 30, rgb: [138, 90, 44] });
  },
  jarGlug(F, view) {
    const ex = view.extra;
    if (ex) { Effects.spawn('jarHicBubble', { p: [ex.g.x, ex.g.y], r: 5, life: 0.5 }); Effects.spawn('jarHicBubble', { p: [ex.g.x + 6, ex.g.y + 6], r: 3.6, life: 0.6 }); }
  },
  jarBurp(F, view) { const S = view.S; Effects.spawn('jarTag', { p: [S.head[0] + F.face * 30, S.head[1] - 20], text: 'ARRR...', color: '#ffd27a', size: 20, tilt: 6 }); },
  jarDonkeyFx(F, view) { jarFloorDust(F.x, 8, 300); Effects.spawn('jarArc', { follow: () => view.S.hip, r: 100, face: -F.face, a0: 60, a1: -110, life: 0.2, fill: '#d9b46a' }); },
  jarReelFx(F, view) { const S = view.S; Effects.spawn('jarHicBubble', { p: [S.head[0], S.head[1] - 10], r: 7, text: 'hic!', life: 0.8 }); },
  jarCounterFx(F) { jarFloorDust(F.x, 10, 260); Effects.spawn('jarRing', { x: F.x, r1: 120, w: 6 }); },
  jarCounterKickFx(F, view) { Effects.spawn('jarArc', { follow: () => view.S.hip, r: 110, face: F.face, a0: 70, a1: -80, life: 0.18, fill: '#d9b46a' }); Kairos.gust(F.x, 0, 200); },
  jarHardLand(F) {
    jarFloorDust(F.x, 14, 420); Effects.spawn('jarRing', { x: F.x, r1: 190, w: 8 });
    Decals.crack(F.x + F.face * 60, 60, 5, 2); Kairos.wave(F.x, -8, { amp: 12, r: 240, life: 0.3 }); Camera.shake(8, 0.24);
  },
  jarBellyLand(F) {
    jarFloorDust(F.x, 18, 460); Effects.spawn('jarRing', { x: F.x, r1: 220, w: 9 });
    Effects.spawn('jarTag', { p: [F.x, F.y - 200], text: 'BARRIGADA!', color: '#ffd27a', size: 28 });
    Decals.crack(F.x, 80, 6, 3); Kairos.wave(F.x, -8, { amp: 16, r: 300, life: 0.34 }); Kairos.shot('slam', { dir: F.face }); Camera.shake(12, 0.3);
  },
  jarToastFx(F, view) { const p = view.S.hF; Particles.burst(PT.SPARK, p[0], p[1], 6, { dir: -90, spread: 60, speed: 300, size: 2.4, life: 0.3, drag: 3, rgb: JAR_CREAM_RGB }); },
  jarHicFx(F, view) {
    const S = view.S;
    Effects.spawn('jarHicBubble', { p: [S.head[0] + F.face * 16, S.head[1]], r: 8, text: 'hic!', life: 0.8 });
    if (view.extra) view.extra.hic = 1;
    jarFloorDust(F.x, 4, 200, -F.face);
  },
  jarCastanets(F, view) {
    const S = view.S;
    for (const h of [S.hF, S.hB]) Effects.spawn('jarStar', { p: h.slice(), size: 18, spikes: 5, life: 0.12, fill: '#9fe0b8' });
    Effects.spawn('jarTag', { p: [F.x, F.y - 250], text: 'TAC TAC!', color: '#9fe0b8', size: 22 });
  },
  jarHipFx(F, view) { Effects.spawn('jarArc', { follow: () => view.S.hip, r: 120, face: F.face, a0: 180, a1: 360, life: 0.22 }); jarFloorDust(F.x, 4, 200); },
  jarXDrinkFx(F, view) {
    if (view.extra) Effects.spawn('jarHicBubble', { p: [view.extra.g.x, view.extra.g.y], r: 7, life: 0.6 });
    Kairos.grade({ sat: 0.86, tint: [1.08, 1.0, 0.84], contrast: 1.08 }, 1, 0.6);
  },
  jarXSpitFx(F, view) {
    const S = view.S, p = jarHeadPt(S, jarHeadFrame(S), 1.0, -0.5);
    Effects.spawn('jarXSpray', { p, face: F.face, life: 0.5 });
    Kairos.wave(p[0], p[1], { amp: 18, r: 360, life: 0.4 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 16, alpha: 0.4 });
  },
});
// o cuspe do supremo: um leque de névoa enorme
FXD.jarXSpray = {
  life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    jarCloud(ctx, x + f * (60 + k * 180), y + 10, 120 + k * 300, 90 + k * 140, env.time, e.seed, 1, 0);
  },
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // a faixa mudou: o rótulo sobe sobre a cabeça e ele ri, soluça ou suspira
  jarBand(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.why === 'banquet' || e.why === 'decay' && e.band >= e.from) return;
    const up = e.band > e.from, txt = JAR_BAND_NAMES[e.band] + (up ? '!' : '...');
    Effects.spawn('jarTag', { p: [F.x, F.y - 240], text: txt, color: JAR_BAND_RGB[e.band], size: up ? 30 : 22, life: 1.1 });
    Sound.sfx(up ? (e.band >= 2 ? 'jarLaugh' : 'jarHic') : 'jarBurp', up ? 0.8 : 0.4);
  },
  // cambaleio: a sombra fica onde a cabeça estava e o golpe passa por cima
  jarSway(e, G) {
    const F = G.M.fighters[e.slot];
    const v = G.views[e.slot];
    if (v && v.S) Effects.spawn('jarAfter', { S: v.S, dx: -F.face, life: 0.35 });
    Effects.spawn('jarTag', { p: [F.x, F.y - 250], text: 'CAMBALEIO!', color: '#ffd27a', size: 22, life: 0.7 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 60, w: 3, color: '255,244,220', life: 0.2 });
    Sound.sfx('jarSwayDodge', 0.9);
  },
  jarTrip() {},
  jarSpill(e, G) {
    const F = G.M.fighters[e.slot], ex = G.views[e.slot].extra;
    const x = ex ? ex.g.x : F.x, y = ex ? ex.g.y : F.y - 120;
    jarDrops(x, y, 18, -F.face, 520, 200);
    Effects.spawn('jarTag', { p: [F.x, F.y - 240], text: e.n > 0.5 ? `ENTORNOU -${Math.round(e.n)}` : 'ENTORNOU', color: '#ff8a5c', size: 26 });
    Sound.sfx('jarSplash', 1);
  },
  jarMistNew(e) {
    if (e.weak) Effects.spawn('jarTag', { p: [e.px, e.py - 70], text: 'SÓ BAFO', color: '#cfe3c4', size: 18 });
  },
  jarMistFlare(e) {
    Kairos.light(e.px, e.py, [255, 150, 60], 320, 0.4, 0.7);
    Particles.burst(PT.EMBER, e.px, e.py, 12, { dir: -90, spread: 160, speed: 280, size: 3, life: 0.6, drag: 1.4, grav: -200, rgb: [255, 170, 70] });
    Sound.sfx('jarFlare', 0.9);
  },
  jarGourdTurn(e) { Effects.spawn('jarStar', { p: [e.px, e.py], size: 20, spikes: 5, life: 0.1, fill: '#d0574a' }); Sound.sfx('jarCord', 0.7); },
  jarBanquet(e, G) {
    const D = G.M.fighters[e.target];
    if (e.extra > 0) Effects.spawn('jarTag', { p: [D.x, D.y - 270], text: `A BEBEDEIRA TODA: ${e.extra}`, color: '#ffd27a', size: 30, life: 1.6 });
  },
});
