// Efeitos do Smeu. Tudo opaco com contorno de tinta (o brilho aditivo só por cima): tinta de sombra que respinga, papel-moeda
// que voa, moedas de papel com furo quadrado, lingotes de ouro (元宝), pássaros de papel recortado, lama preta do rio,
// lanternas de lótus, fumaça. Impactos, gestos dos golpes, eventos da fome (inchar, murchar, o papel que escapa, engolir,
// mastigar, cuspir, a ganância) e o desenho dos projéteis. Combos em smeu-combo.js; os fechos deles em smeu-finish.js;
// supremo em smeu-cine.js.
'use strict';

const SMU_INK_RGB = [18, 8, 6], SMU_PAPER_RGB = [255, 220, 140];
const SMU_GOLD = '#f2c13d', SMU_GOLD_HI = '#ffe48a', SMU_GOLD_LO = '#b3801b', SMU_PAPER = '#cdb27c', SMU_PAPER_HI = '#e7d4a2', SMU_INKC = '#1a0e06';
const SMU_SHADE = '#121830', SMU_SHADE_MID = '#1c2644', SMU_SHADE_RIM = '#4c6299', SMU_SHADE_INK = '#05070f';
// a fumaça dele: azul-acinzentada e rala (escura demais vira bola preta sólida no palco claro)
const SMU_GOLD_RGB = [242, 193, 61], SMU_SMOKE_RGB = [52, 62, 102];
const SMU_COIN_COLORS = [0xe3cb86, 0xf2c13d, 0xcdb27c, 0xffe48a];
const SMU_PAPER_COLORS = [0xcdb27c, 0xe7d4a2, 0xf2c13d, 0xb59b60];
const SMU_BIRD_COLORS = [0xf3ead2, 0xe8d6b0, 0xc8202c, 0xf6e7c4];

// ---------- peças 3D do Kairos ----------
Kairos.defineKind('smuCoin', T => {
  // moeda de papel: disco com o furo quadrado no meio
  const s = new T.Shape();
  s.absarc(0, 0, 1, 0, Math.PI * 2, false);
  const h = new T.Path(); h.moveTo(-0.32, -0.32); h.lineTo(0.32, -0.32); h.lineTo(0.32, 0.32); h.lineTo(-0.32, 0.32); h.lineTo(-0.32, -0.32);
  s.holes.push(h);
  return new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false, curveSegments: 14 });
});
Kairos.defineKind('smuIngot', T => {
  // 元宝: o barco de ouro com as pontas para cima e o domo no meio
  const s = new T.Shape();
  s.moveTo(-1.3, 0.5); s.quadraticCurveTo(-0.9, -0.3, 0, -0.5); s.quadraticCurveTo(0.9, -0.3, 1.3, 0.5);
  s.quadraticCurveTo(0.9, 0.25, 0.55, 0.2); s.quadraticCurveTo(0.45, 0.85, 0, 0.9); s.quadraticCurveTo(-0.45, 0.85, -0.55, 0.2);
  s.quadraticCurveTo(-0.9, 0.25, -1.3, 0.5); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 1 });
});
Kairos.defineKind('smuBird', T => {
  // pássaro de papel recortado (剪纸): corpo, as duas asas abertas e o rabo em leque
  const s = new T.Shape();
  s.moveTo(1.1, 0.05); s.lineTo(0.55, 0.22); s.lineTo(0.1, 1.05); s.lineTo(-0.05, 0.25); s.lineTo(-0.7, 0.2); s.lineTo(-1.15, 0.55);
  s.lineTo(-0.95, 0); s.lineTo(-1.15, -0.4); s.lineTo(-0.6, -0.15); s.lineTo(-0.1, -0.2); s.lineTo(0.2, -0.85); s.lineTo(0.5, -0.12); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
});
Kairos.defineKind('smuNote', T => {
  const s = new T.Shape();
  s.moveTo(-0.8, -1); s.lineTo(0.8, -1); s.lineTo(0.8, 1); s.lineTo(-0.8, 1); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { smuGold: 'smuCoins', smuNote: 'smuPaper', smuRiver: 'smuRiver', smuPurge: 'smuPurge' });
Object.assign(MVFX_SFX, {
  smuFingerTrail: ['whoosh', 0.5], smuSmokeArc: ['smuSmokeWhoosh', 0.6], smuMouthOpen: ['smuTear', 0.5], smuSnap: ['smuBite', 0.5],
  smuMantleOpen: ['smuPaperSweep', 0.7], smuMantleShut: ['whoosh', 0.9], smuGatherSmoke: ['smuBreath', 0.6], smuLungeFx: ['smuSmokeWhoosh', 0.9],
  smuMantleSweepUp: ['smuPaperSweep', 0.9], smuLegSmoke: ['smuSmokeWhoosh', 0.5], smuVeilSweep: ['smuSmokeWhoosh', 0.7], smuGlideFx: ['smuSmokeWhoosh', 0.5],
  smuClawRise: ['whoosh', 0.6], smuMudSplash: ['smuMudHit', 0.4], smuDriftFx: ['smuSmokeWhoosh', 0.4], smuDustGather: ['smuChime', 0.6], smuDustSweep: ['smuDust', 0.8],
  smuMouthTear: ['smuTear', 0.8], smuNeckShoot: ['smuSmokeWhoosh', 1], smuLegSmokeUp: ['smuSmokeWhoosh', 0.6], smuVeilTwirl: ['smuSmokeWhoosh', 0.7],
  smuInhale: ['smuInhale', 1], smuMouthShut: ['smuBite', 0.6], smuSwallowFx: ['smuGulp', 1], smuSpitFx: ['smuSpit', 0.6], smuGoldForm: ['smuChime', 0.6], smuGoldToss: ['smuCoins', 0.7],
  smuPurgeGather: ['smuBreath', 1], smuPurgeFx: ['smuPurge', 1], smuFlockFx: ['smuBirds', 0.9], smuFlockFx2: ['smuBirds', 0.6], smuFadeFx: ['smuVanish', 1], smuNotesFx: ['smuPaper', 0.9],
  smuHardLand: ['smuClap', 0.7], smuDiveFx: ['smuFlicker', 0.9], smuRiverLand: ['smuRiver', 1], smuXCharge: ['smuInhaleBig', 0.7], smuXLungeFx: ['smuSmokeWhoosh', 1],
  smuGoldSnapA: ['smuCoins', 0.4], smuGoldSnapB: ['smuCoins', 0.4], smuGoldSnapC: ['smuCoins', 0.5], smuGoldSnapBig: ['smuCoins', 0.9],
});
Object.assign(ELEMENT_SFX, { smuHuge: 'smuCoins', smuGeyserHuge: 'smuCoins', smuSpit: 'smuCoins' });

// ---------- peças de desenho ----------
function smuInk(ctx, pts, fill, w = 2.4, ink = SMU_INKC) {
  poly(ctx, pts); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.stroke();
  ctx.fillStyle = fill; ctx.fill();
}
// moeda de papel 2D, com o furo quadrado
function smuCoin2D(ctx, x, y, r, rot = 0, squash = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, squash);
  ctx.fillStyle = SMU_INKC; circle(ctx, 0, 0, r + 1.2); ctx.fill();
  ctx.fillStyle = '#e3cb86'; circle(ctx, 0, 0, r); ctx.fill();
  ctx.strokeStyle = '#a98a44'; ctx.lineWidth = Math.max(0.6, r * 0.15); circle(ctx, 0, 0, r * 0.72); ctx.stroke();
  ctx.fillStyle = SMU_INKC; ctx.fillRect(-r * 0.3, -r * 0.3, r * 0.6, r * 0.6);
  ctx.restore();
}
// folha de papel-moeda (金纸) 2D: quadrado de papel com a folha de ouro no meio
function smuNote2D(ctx, x, y, w, rot, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, flip);
  ctx.fillStyle = SMU_INKC; ctx.fillRect(-w / 2 - 1.2, -w * 0.6 - 1.2, w + 2.4, w * 1.2 + 2.4);
  ctx.fillStyle = Math.abs(flip) < 0.4 ? '#a88d58' : SMU_PAPER; ctx.fillRect(-w / 2, -w * 0.6, w, w * 1.2);
  if (Math.abs(flip) >= 0.4) { ctx.fillStyle = SMU_GOLD; ctx.fillRect(-w * 0.26, -w * 0.3, w * 0.52, w * 0.6); ctx.fillStyle = SMU_GOLD_HI; ctx.fillRect(-w * 0.26, -w * 0.3, w * 0.52, w * 0.14); }
  ctx.restore();
}
// pássaro de papel recortado 2D: o bater das asas é o quanto elas abrem
function smuBird2D(ctx, x, y, r, ang, flap, red = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const w = 0.25 + 0.75 * Math.abs(flap);
  const body = [[1.2, 0], [0.5, 0.2], [-0.6, 0.18], [-1.15, 0.5], [-0.95, 0], [-1.15, -0.4], [-0.6, -0.14], [0.5, -0.16]].map(([a, b]) => [a * r, b * r]);
  const wingA = [[0.4, -0.1], [0.1, -0.9 * w - 0.1], [-0.3, -0.2]].map(([a, b]) => [a * r, b * r]);
  const wingB = [[0.4, 0.1], [0.05, 0.75 * w + 0.1], [-0.3, 0.15]].map(([a, b]) => [a * r, b * r]);
  const fill = red ? '#c8202c' : '#f3ead2';
  smuInk(ctx, wingB, red ? '#8e1620' : '#d9c79d', 1.4);
  smuInk(ctx, body, fill, 1.6);
  smuInk(ctx, wingA, fill, 1.4);
  // o recorte: furinhos e o olho
  ctx.fillStyle = red ? '#f3ead2' : '#c8202c'; circle(ctx, r * 0.78, -r * 0.03, r * 0.08); ctx.fill();
  ctx.strokeStyle = red ? '#f3ead2' : '#c8202c'; ctx.lineWidth = 1;
  poly(ctx, [[-r * 0.2, 0], [r * 0.2, 0]]); ctx.stroke();
  ctx.restore();
}
// respingo de tinta de sombra: gota irregular com contorno
function smuSplat(ctx, x, y, r, seed, col = SMU_SHADE) {
  const rr = rng(seed), pts = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 2 ? 0.55 + rr() * 0.2 : 0.9 + rr() * 0.5; pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); }
  smuInk(ctx, catmullPts(pts.concat([pts[0]]), 2), col, 2, SMU_SHADE_INK);
}
// estrela de impacto de tinta e ouro
function smuStar(ctx, x, y, R, n, rot, rr, gold = true) {
  const shape = (rad, inn) => {
    const q = [];
    for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.7 + rr() * 0.55); q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    return q;
  };
  poly(ctx, shape(R, 0.42)); ctx.closePath(); ctx.fillStyle = SMU_SHADE_INK; ctx.fill();
  poly(ctx, shape(R * 0.74, 0.5)); ctx.closePath(); ctx.fillStyle = gold ? SMU_GOLD : '#e7d4a2'; ctx.fill();
  poly(ctx, shape(R * 0.36, 0.66)); ctx.closePath(); ctx.fillStyle = '#fff6d8'; ctx.fill();
}
function smuGoldMotes(x, y, n, dir = -90, speed = 260, spread = 140, size = 3.4) {
  Particles.burst(PT.SPARK, x, y, n, { dir, spread, speed, size, life: 0.6, drag: 1.4, grav: 260, rgb: SMU_GOLD_RGB });
}
function smuSmokeBurst(x, y, n, dir = -90, speed = 220, spread = 160, size = 22) {
  Particles.burst(PT.SMOKE, x, y, n, { dir, spread, speed, size, life: 0.7, alpha: 0.26, grow: 2.1, drag: 3, rgb: SMU_SMOKE_RGB });
}
function smuCoinsKairos(x, y, n, o = {}) {
  if (typeof Kairos === 'undefined' || !Kairos.gl) return;
  Kairos.debris('smuCoin', x, y, n, Object.assign({ spread: 160, speed: 520, size: 7, life: 1.5, colors: SMU_COIN_COLORS, z: 30, vz: 120, grav: 1700 }, o));
}
function smuNotesKairos(x, y, n, o = {}) {
  if (typeof Kairos === 'undefined' || !Kairos.gl) return;
  Kairos.debris('smuNote', x, y, n, Object.assign({ spread: 200, speed: 420, size: 8, life: 1.8, colors: SMU_PAPER_COLORS, z: 20, vz: 80, floats: true }, o));
}

FXD.smuStar = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.6 + 0.55 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1);
    smuStar(ctx, x, y, R, e.spikes || 8, rr() * TAU, rr, e.gold !== false);
  },
};
// mordida: duas fileiras de dentes de papel que se fecham com um estalo de ouro
FXD.smuTeeth = {
  life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), S = e.size, close = Ease.i2(Math.min(1, k * 2.8)), gap = S * 0.55 * (1 - close);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    for (const sy of [-1, 1]) {
      const yy = y + sy * (gap + 3), pts = [[x - S * 0.7, yy - sy * 10]];
      for (let i = 0; i <= 6; i++) pts.push([x - S * 0.55 + i * S * 1.1 / 6, yy + (i % 2 ? sy * S * 0.2 : 0)]);
      pts.push([x + S * 0.7, yy - sy * 10]);
      smuInk(ctx, pts, '#f3e2bd', 2.4);
    }
    if (close > 0.9) { ctx.fillStyle = SMU_GOLD_HI; circle(ctx, x, y, S * 0.12 * (1.5 - k)); ctx.fill(); }
  },
};
// marca de tapa: arco de tinta com a mão aberta impressa
FXD.smuSlapMark = {
  life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = e.r * (0.7 + 0.4 * Ease.o(Math.min(1, k * 3))), f = e.face || 1;
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(x, y); ctx.scale(f, 1);
    ctx.strokeStyle = SMU_SHADE_INK; ctx.lineWidth = 9 * (1 - k); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-r * 0.4, 0, r, -0.9, 0.9); ctx.stroke();
    ctx.strokeStyle = SMU_SHADE_RIM; ctx.lineWidth = 3 * (1 - k); ctx.stroke();
    for (let i = -2; i <= 2; i++) { ctx.fillStyle = SMU_SHADE; ctx.beginPath(); ctx.ellipse(r * 0.35, i * r * 0.18, r * 0.32, r * 0.05, i * 0.1, 0, TAU); ctx.fill(); }
  },
};
// anel achatado no chão
FXD.smuRing = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 90) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, (e.y || 0) + 4); ctx.scale(1, e.flat || 0.16);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.6);
    ctx.strokeStyle = SMU_SHADE_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.45; ctx.strokeStyle = e.gold ? SMU_GOLD : SMU_SHADE_RIM; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// texto no mundo
FXD.smuTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#1a0806'; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 34);
    ctx.fillStyle = e.color || SMU_GOLD_HI;
    ctx.fillText(e.text, x, y - k * 34);
  },
};
// papel-moeda que voa e cai girando (o que escapa do corpo, o que o golpe espalha)
FXD.smuNotes = {
  life: 1.2,
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    for (let i = 0; i < e.n; i++) {
      const a = (e.dir !== undefined ? e.dir * DEG : -Math.PI / 2) + (rr() - 0.5) * (e.spread || 2.4), sp = (e.speed || 260) * (0.5 + rr() * 0.7);
      const x = e.x + Math.cos(a) * sp * age + Math.sin(age * 6 + i) * 10, y = e.y + Math.sin(a) * sp * age + 160 * age * age;
      smuNote2D(ctx, x, y, (e.size || 8) * (0.8 + rr() * 0.4), age * (3 + rr() * 4) + i, Math.cos(age * 9 + i * 1.7));
    }
  },
};
// moedas de papel que pulam e caem
FXD.smuCoins = {
  life: 1,
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    for (let i = 0; i < e.n; i++) {
      const a = (e.dir !== undefined ? e.dir * DEG : -Math.PI / 2) + (rr() - 0.5) * (e.spread || 2), sp = (e.speed || 320) * (0.5 + rr() * 0.7);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-3, e.y + Math.sin(a) * sp * age + 900 * age * age);
      smuCoin2D(ctx, x, y, (e.size || 5) * (0.8 + rr() * 0.5), age * 8 + i, Math.cos(age * 14 + i));
    }
  },
};
// pássaros de papel que saem voando
FXD.smuBirds = {
  life: 1,
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    for (let i = 0; i < e.n; i++) {
      const a = (e.dir !== undefined ? e.dir * DEG : -Math.PI / 2) + (rr() - 0.5) * (e.spread || 1.6), sp = (e.speed || 420) * (0.6 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age + Math.sin(age * 5 + i) * 14, y = e.y + Math.sin(a) * sp * age;
      smuBird2D(ctx, x, y, (e.size || 10) * (0.8 + rr() * 0.4), a + Math.sin(age * 8 + i) * 0.2, Math.sin(age * 22 + i * 1.3), i % 4 === 0);
    }
  },
};
// fumaça de sombra que puxa para a boca (a sucção do Devorar)
FXD.smuSuction = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const V = typeof G !== 'undefined' && G.views ? G.views[e.slot] : null, S = V && V.S;
    if (!S) return;
    const L = smuLanternAt(S), m = smuLanternPt(L, S.R.hr, 0.3, -0.3), f = Math.sign(S.face) || 1, k = age / e.life;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const u = ((age * 2.4 + i / 7) % 1), r = (e.r || 300) * (1 - u), a = (i - 3) * 0.16 + Math.sin(i * 1.7) * 0.05;
      const x0 = m[0] + f * Math.cos(a) * r, y0 = m[1] + Math.sin(a) * r * 0.8 + 30 * (1 - u);
      const x1 = m[0] + f * Math.cos(a) * r * 0.82, y1 = m[1] + Math.sin(a) * r * 0.8 * 0.82 + 30 * (1 - u) * 0.82;
      ctx.globalAlpha = Math.sin(u * Math.PI) * (1 - k * 0.5);
      ctx.strokeStyle = SMU_SHADE_INK; ctx.lineWidth = 5; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
      ctx.strokeStyle = i % 3 ? SMU_SHADE_RIM : SMU_GOLD; ctx.lineWidth = 2; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
    }
  },
};
// aura de ganância: brilho dourado e moedas girando em volta de quem pegou o ouro
FXD.smuGreedAura = {
  layer: 'front', life: 1,
  draw(ctx, e, age, env) {
    const M = env.M, D = M && M.fighters[e.target], V = typeof G !== 'undefined' && G.views ? G.views[e.target] : null;
    if (!D || !(D.smuGreedT > 0) || !V || !V.S) return;
    const S = V.S, t = env.time, c = smuMix(S.hip, S.neck, 0.4), k = Math.min(1, D.smuGreedT / 40);
    ctx.globalAlpha = k;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c[0], c[1], 10, c[0], c[1], 110);
    g.addColorStop(0, 'rgba(255,200,80,0.22)'); g.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], 110); ctx.fill(); ctx.restore();
    for (let i = 0; i < 4; i++) {
      const a = t * 2.4 + i / 4 * TAU, x = c[0] + Math.cos(a) * 46, y = c[1] - 40 + Math.sin(a) * 14;
      ctx.globalAlpha = k * (Math.sin(a) < 0 ? 0.6 : 1);
      smuCoin2D(ctx, x, y, 5, a, Math.cos(a * 2));
    }
    // o cifrão do avarento: o olho brilha (uma faísca dourada na cabeça)
    const h = S.head; ctx.globalAlpha = k * (0.6 + 0.4 * Math.sin(t * 9));
    ctx.fillStyle = SMU_GOLD_HI; ctx.beginPath(); ctx.moveTo(h[0], h[1] - 34); ctx.lineTo(h[0] + 4, h[1] - 28); ctx.lineTo(h[0], h[1] - 22); ctx.lineTo(h[0] - 4, h[1] - 28); ctx.fill();
  },
  step(e) { const M = typeof G !== 'undefined' ? G.M : null, D = M && M.fighters[e.target]; e.life = D && D.smuGreedT > 0 ? e.life + 1 / 60 : e.life; },
};
// inchar e murchar: um anel de papel-moeda que abre (incha) ou fecha (murcha) em volta dele
FXD.smuSwellRing = {
  life: 0.5,
  draw(ctx, e, age, env) {
    const V = typeof G !== 'undefined' && G.views ? G.views[e.slot] : null, S = V && V.S;
    if (!S) return;
    const k = age / e.life, c = smuMix(S.hip, S.neck, 0.5), up = e.up, r = up ? 40 + 120 * Ease.o(k) : 160 - 120 * Ease.i2(k);
    ctx.globalAlpha = up ? 1 - k : Math.min(1, (1 - k) * 2);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + age * (up ? 2 : -3);
      smuNote2D(ctx, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.8, 9, a, Math.cos(age * 8 + i));
    }
  },
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  smuPoke: (x, y, dir, big, dmg) => {
    Effects.spawn('smuStar', { p: [x, y], size: 26 + big * 10, spikes: 6, gold: false });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 16)), dir, 340, 90);
    smuSmokeBurst(x, y, 3, dir > 0 ? 0 : 180, 160, 70, 16);
  },
  smuSlap: (x, y, dir, big, dmg) => {
    Effects.spawn('smuSlapMark', { p: [x, y], r: 34 + big * 10, face: dir, life: 0.22 });
    Effects.spawn('smuStar', { p: [x, y], size: 30 + big * 10, spikes: 7, gold: false });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 15)), dir, 380, 100);
    smuSmokeBurst(x, y, 4, dir > 0 ? -20 : 200, 220, 90, 18);
  },
  smuBite: (x, y, dir, big, dmg) => {
    Effects.spawn('smuTeeth', { p: [x, y], size: 44 + big * 12, life: 0.24 });
    Effects.spawn('smuStar', { p: [x, y], size: 30 + big * 12, spikes: 8 });
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 12)), dir, 420, 140);
    smuGoldMotes(x, y, 6 + big * 4, -90, 260, 160);
    Effects.spawn('smuCoins', { x, y, n: 3 + big * 2, dir: dir > 0 ? -60 : -120, speed: 260, life: 0.8, size: 4.4 });
  },
  smuBiteBig: (x, y, dir, big, dmg) => {
    FXP.hitTypes.smuBite(x, y, dir, 1, dmg);
    Effects.spawn('smuTeeth', { p: [x, y], size: 80, life: 0.3 });
    Kairos.wave(x, y, { amp: 14, r: 260, life: 0.3 });
    smuCoinsKairos(x, y, 5, { dir: -90 });
    Camera.shake(8, 0.26);
  },
  smuClap: (x, y, dir, big, dmg) => {
    Effects.spawn('smuStar', { p: [x, y], size: 60 + big * 14, spikes: 10 });
    Effects.spawn('smuNotes', { x, y, n: 8 + big * 4, dir: -90, spread: 3, speed: 300, life: 1.1, size: 8 });
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 11)), dir, 520, 120);
    smuSmokeBurst(x, y, 8, -90, 300, 200, 26);
    Kairos.wave(x, y, { amp: 12, r: 240, life: 0.28 });
    smuNotesKairos(x, y, 5);
    Camera.shake(7 + big * 2, 0.24);
  },
  smuPalmBig: (x, y, dir, big, dmg) => {
    Effects.spawn('smuSlapMark', { p: [x, y], r: 56, face: dir, life: 0.3 });
    Effects.spawn('smuStar', { p: [x, y], size: 58 + big * 12, spikes: 9, gold: false });
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 150, w: 6, color: '76,98,153', life: 0.3 });
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 11)), dir, 560, 110);
    smuSmokeBurst(x, y, 7, dir > 0 ? 0 : 180, 380, 70, 22);
    Kairos.wave(x, y, { amp: 14, r: 260, life: 0.3 });
    Camera.shake(8, 0.26);
  },
  smuSmoke: (x, y, dir, big, dmg) => {
    Effects.spawn('smuStar', { p: [x, y], size: 32 + big * 12, spikes: 6, gold: false });
    smuSmokeBurst(x, y, 5 + big * 2, dir > 0 ? -10 : 190, 280, 80, 20);
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 16)), dir, 360, 90);
  },
  smuMoneyHit: (x, y, dir, big, dmg) => {
    Effects.spawn('smuStar', { p: [x, y], size: 40 + big * 12, spikes: 8 });
    Effects.spawn('smuNotes', { x, y, n: 7 + big * 3, dir: dir > 0 ? -50 : -130, spread: 2.2, speed: 320, life: 1, size: 8 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 14)), dir, 380, 110);
    smuNotesKairos(x, y, 3 + big * 2);
  },
  smuGulpHit: (x, y, dir, big) => {
    Effects.spawn('smuTeeth', { p: [x, y], size: 70, life: 0.3 });
    Effects.spawn('smuStar', { p: [x, y], size: 50 + big * 14, spikes: 10 });
    smuSmokeBurst(x, y, 10, -90, 260, 360, 26);
    Kairos.chroma(0.3, 0.2);
    Camera.shake(8, 0.28);
  },
  smuChew: (x, y) => {
    // dentro dele: o golpe abafado sai pela boca em moedas e papel
    Effects.spawn('smuCoins', { x, y: y - 40, n: 3, dir: -90, speed: 280, life: 0.8, size: 4 });
    Effects.spawn('smuNotes', { x, y: y - 50, n: 3, dir: -90, spread: 1.6, speed: 220, life: 0.9, size: 7 });
    Camera.shake(6, 0.2);
  },
  smuSpit: (x, y, dir, big, dmg) => {
    Effects.spawn('smuStar', { p: [x, y], size: 90, spikes: 12 });
    Effects.spawn('smuCoins', { x, y, n: 12, dir: dir > 0 ? -40 : -140, spread: 1.4, speed: 520, life: 1.1, size: 5.4 });
    Effects.spawn('smuBirds', { x, y, n: 5, dir: dir > 0 ? -50 : -130, spread: 1.4, speed: 460, life: 1, size: 11 });
    for (let i = 0; i < 4; i++) Effects.spawn('smuMudSplat', { x: x + dir * i * 22, y: y + i * 6, r: 18 - i * 2, life: 0.6 });
    smuCoinsKairos(x, y, 10, { dir: dir > 0 ? -40 : -140, spread: 90, speed: 700 });
    Kairos.wave(x, y, { amp: 20, r: 320, life: 0.36 });
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 10)), dir, 520, 160);
    Camera.shake(12, 0.32);
  },
  smuGoldHit: (x, y, dir) => {
    Effects.spawn('smuStar', { p: [x, y], size: 46, spikes: 10 });
    Effects.spawn('smuCoins', { x, y, n: 9, dir: -90, spread: 2.6, speed: 380, life: 1, size: 5 });
    smuGoldMotes(x, y, 16, -90, 360, 300, 3.8);
    smuCoinsKairos(x, y, 6);
    Kairos.light(x, y, [255, 200, 90], 260, 0.4, 0.6);
  },
  smuMud: (x, y, dir) => {
    for (let i = 0; i < 3; i++) Effects.spawn('smuMudSplat', { x: x + (i - 1) * 16, y: y + (i % 2) * 10, r: 16, life: 0.5 });
    Effects.spawn('smuCoins', { x, y, n: 3, dir: dir > 0 ? -40 : -140, spread: 1.6, speed: 300, life: 0.8, size: 4.4 });
    Particles.burst(PT.BLOOD, x, y, 8, { dir: dir > 0 ? -30 : 210, spread: 90, speed: 340, size: 4, life: 0.7, drag: 0.4, grav: 1300, rgb: [16, 18, 30] });
  },
  smuMudBig: (x, y, dir, big, dmg) => {
    FXP.hitTypes.smuMud(x, y, dir);
    FXP.hitTypes.smuHuge(x, y, dir, 2, dmg);
  },
  smuPaperHit: (x, y, dir) => {
    Effects.spawn('smuNotes', { x, y, n: 4, dir: dir > 0 ? -60 : -120, spread: 2, speed: 200, life: 0.9, size: 7 });
    Effects.spawn('smuStar', { p: [x, y], size: 22, spikes: 6 });
  },
  smuBirdHit: (x, y, dir, big) => {
    Effects.spawn('smuBirds', { x, y, n: 4 + big * 3, dir: -90, spread: 2.2, speed: 420, life: 0.9, size: 10 });
    Effects.spawn('smuStar', { p: [x, y], size: 40 + big * 12, spikes: 9, gold: false });
    if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('smuBird', x, y, 3 + big * 2, { dir: -90, spread: 150, speed: 600, size: 10, life: 1.4, colors: SMU_BIRD_COLORS, z: 30, vz: 60, floats: true });
    Camera.shake(5 + big * 3, 0.22);
  },
  smuLotusHit: (x, y) => {
    Effects.spawn('smuStar', { p: [x, y], size: 36, spikes: 8 });
    Particles.burst(PT.SPARK, x, y, 10, { dir: -90, spread: 160, speed: 300, size: 4, life: 0.6, drag: 1.4, grav: 500, rgb: [245, 207, 198] });
    Particles.burst(PT.BLOOD, x, -6, 8, { dir: -90, spread: 120, speed: 260, size: 3.4, life: 0.6, drag: 0.5, grav: 1300, rgb: [40, 60, 90] });
  },
  smuGoldDust: (x, y, dir, big, dmg) => {
    Effects.spawn('smuStar', { p: [x, y], size: 54, spikes: 10 });
    smuGoldMotes(x, y, 24, dir > 0 ? -20 : 200, 420, 100, 3.6);
    Effects.spawn('smuRing', { x, r1: 150, w: 7, gold: true });
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 12)), dir, 420, 120);
    Kairos.wave(x, y, { amp: 12, r: 220, life: 0.3 });
  },
  smuToken: (x, y, dir) => {
    Effects.spawn('smuStar', { p: [x, y], size: 38, spikes: 7, gold: false });
    Particles.burst(PT.DEBRIS, x, y, 6, { dir: -90, spread: 140, speed: 360, size: 4, life: 0.9, drag: 0.5, grav: 1500, spin: 14, rgb: [150, 96, 50] });
    void dir;
  },
  smuSteamHit: (x, y, dir) => {
    Effects.spawn('smuSteamPuff', { x, y, n: 6, life: 0.7 });
    Effects.spawn('smuStar', { p: [x, y], size: 34, spikes: 7, gold: false });
    void dir;
  },
  // fim de combo: quadro de impacto em tinta e papel dourado, a cor do momento esquenta, moedas e papel-moeda
  smuHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: SMU_INK_RGB, paper: SMU_PAPER_RGB });
    Kairos.grade({ sat: 0.86, tint: [1.08, 0.98, 0.86], contrast: 1.1 }, 0.5, 0.7);
    Effects.spawn('smuStar', { p: [x, y], size: 116, spikes: 13 });
    Effects.spawn('smuTeeth', { p: [x, y], size: 96, life: 0.32 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 210, w: 7, color: '26,14,6', life: 0.32 });
    Effects.spawn('smuCoins', { x, y, n: 10, dir: -90, spread: 2.8, speed: 520, life: 1.1, size: 5 });
    Effects.spawn('smuNotes', { x, y, n: 10, dir: dir > 0 ? -45 : -135, spread: 2.4, speed: 460, life: 1.2, size: 9 });
    bloodSpray(x, y, Math.max(4, Math.round(dmg / 9)), dir, 560, 160);
    smuCoinsKairos(x, y, 8); smuNotesKairos(x, y, 6);
    Kairos.wave(x, y, { amp: 22, r: 360, life: 0.4 });
    Camera.shake(12, 0.34);
  },
  smuChewBig: (x, y, dir, big, dmg) => {
    Effects.spawn('smuStar', { p: [x, y], size: 110, spikes: 12 });
    Effects.spawn('smuCoins', { x, y, n: 8, dir: -90, spread: 3, speed: 420, life: 1, size: 6 });
    bloodSpray(x, y, Math.max(4, Math.round(dmg / 6)), dir, 520, 220);
    Kairos.wave(x, y, { amp: 26, r: 460, life: 0.34 });
  },
  smuGeyserHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(4, { ink: SMU_INK_RGB, paper: SMU_PAPER_RGB });
    Effects.spawn('smuStar', { p: [x, y], size: 170, spikes: 15 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 380, w: 10, color: '242,193,61', life: 0.5 });
    Effects.spawn('smuCoins', { x, y, n: 24, dir: -90, spread: 1.6, speed: 900, life: 1.6, size: 6 });
    Effects.spawn('smuBirds', { x, y, n: 12, dir: -90, spread: 2.2, speed: 700, life: 1.6, size: 13 });
    smuCoinsKairos(x, y, 24, { dir: -90, spread: 70, speed: 1100, life: 2.2 });
    bloodSpray(x, y, Math.max(6, Math.round(dmg / 10)), dir, 700, 220);
    Kairos.wave(x, y, { amp: 45, r: 700, life: 0.6 });
    Camera.shake(22, 0.5);
  },
});

// respingo de lama preta do rio
FXD.smuMudSplat = {
  life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, r = e.r * (0.6 + 0.6 * Ease.o(Math.min(1, k * 3)));
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    smuSplat(ctx, e.x, e.y + 60 * age * age, r, e.seed, '#151a2a');
    ctx.fillStyle = 'rgba(111,134,192,0.5)'; circle(ctx, e.x - r * 0.3, e.y - r * 0.3 + 60 * age * age, r * 0.18); ctx.fill();
  },
};
// vapor quente que estoura: plumas macias que sobem e se desfazem (o mesmo vapor do Vapor do Banho, em smeu-combo.js)
FXD.smuSteamPuff = {
  life: 0.9,
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, sp = smuSteamSprites(), big = e.big ? 1.6 : 1;
    for (let i = 0; i < e.n; i++) {
      const x = e.x + (rr() - 0.5) * 90 * big + Math.sin(age * 4 + i) * 10, y = e.y - age * (110 + rr() * 90) * big - rr() * 40;
      const r = (16 + rr() * 18) * (0.7 + k * 0.9) * big, a = (k > 0.4 ? (1 - k) / 0.6 : 1) * 0.95;
      smuSteamPlume(ctx, x, y, r, a, sp);
    }
    ctx.globalAlpha = 1;
  },
};

// ---------- gestos dos golpes ----------
const smuViewOf = slot => (typeof G !== 'undefined' && G.views ? G.views[slot] : null);
const smuFoeOf = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const smuMouthOf = view => { const S = view.S, L = smuLanternAt(S); return smuLanternPt(L, S.R.hr, 0.3, -0.3); };
Object.assign(FXP.moves, {
  // a cada quadro: a aura de quem está ganancioso, a sucção enquanto inspira
  'frame.smeu'(F, view) {
    // o clarão do supremo é dele: o ideograma genérico que o Supreme.onFlash acabou de pôr sai, entra o anel de lanternas
    // (smuXFlash, em smeu-cine.js). Só apresentação
    const glyph = CHARS.smeu.glyph;
    for (let i = Effects.list.length - 1; i >= 0; i--) {
      const e = Effects.list[i];
      if (e.type === 'glyph' && e.ch === glyph && !e.smuSeen) { Effects.list.splice(i, 1); Effects.spawn('smuXFlash', { slot: F.slot, life: 1.5 }); }
    }
    const O = smuFoeOf(F);
    if (O && O.smuGreedT > 0 && !view.smuGreed) view.smuGreed = Effects.spawn('smuGreedAura', { target: O.slot, life: 0.2 });
    if (view.smuGreed && !(O && O.smuGreedT > 0)) view.smuGreed = null;
    if (F.st === 'attack' && F.mv === 'SN' && F.mf >= 12 && F.mf <= 33 && F.mf % 6 === 0) {
      const g = O && O.smuGreedT > 0;
      Effects.spawn('smuSuction', { slot: F.slot, r: (g ? 520 : 320) * (F.sizeK || 1), life: 0.4 });
    }
  },
  'jump.smeu'(F, view) { smuSmokeBurst(view.S.hip[0], -6, 5, -90, 160, 200, 20); },
  'land.smeu'(F, view) { smuSmokeBurst(view.S.hip[0], -6, 6, -90, 200, 220, 22); },
  'dash.smeu'(F, view) { smuSmokeBurst(view.S.hip[0] - F.face * 30, -40, 6, F.face > 0 ? 180 : 0, 240, 40, 24); },
  // arcos que sobem: o 'slash' genérico só varre no sentido horário, então o lado vem espelhado e os ângulos viram 180 - a
  smuFingerTrail(F, view) {
    const h = view.S.hF;
    Effects.spawn('slash', { p: [h[0] - F.face * 20, h[1]], r: 70, face: -F.face, a0: 140, a1: 210, color: '76,98,153', life: 0.12 });
  },
  smuSmokeArc(F, view) { Effects.spawn('slash', { p: [view.S.hip[0] + F.face * 30, view.S.hip[1] - 50], r: 80, face: -F.face, a0: 110, a1: 230, color: '30,40,72', life: 0.14 }); },
  smuMouthOpen(F, view) { Particles.burst(PT.DEBRIS, smuMouthOf(view)[0], smuMouthOf(view)[1], 4, { dir: -90, spread: 120, speed: 160, size: 3, life: 0.6, drag: 1, grav: 900, spin: 10, rgb: [243, 226, 189] }); },
  smuSnap(F, view) { const m = smuMouthOf(view); Effects.spawn('smuTeeth', { p: m, size: 30, life: 0.18 }); smuGoldMotes(m[0], m[1], 5, -90, 200, 140, 3); },
  smuMantleOpen(F, view) { Effects.spawn('smuNotes', { x: view.S.neck[0], y: view.S.neck[1], n: 5, dir: -90, spread: 3, speed: 160, life: 0.9, size: 7 }); },
  smuMantleShut(F, view) { Effects.spawn('slash', { p: [view.S.hip[0] + F.face * 50, view.S.hip[1] - 70], r: 100, face: F.face, a0: -80, a1: 60, color: '231,212,162', life: 0.16 }); },
  smuGatherSmoke(F, view) {
    const S = view.S;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; Particles.spawn(PT.SMOKE, S.hF[0] + Math.cos(a) * 70, S.hF[1] + Math.sin(a) * 70, -Math.cos(a) * 260, -Math.sin(a) * 260, { life: 0.3, size: 14, alpha: 0.3, grow: 0.6, drag: 2, rgb: SMU_SMOKE_RGB }); }
  },
  smuLungeFx(F, view) {
    Effects.spawn('speedlines', { dir: -F.face, life: 0.25, alpha: 0.4 });
    smuSmokeBurst(view.S.hip[0] - F.face * 40, view.S.hip[1], 8, F.face > 0 ? 180 : 0, 300, 40, 24);
  },
  smuMantleSweepUp(F, view) {
    Effects.spawn('smuNotes', { x: view.S.hip[0] + F.face * 30, y: view.S.hip[1] - 30, n: 10, dir: -80, spread: 1.6, speed: 520, life: 1, size: 8 });
    Effects.spawn('slash', { p: [view.S.hip[0] + F.face * 30, view.S.hip[1] - 60], r: 110, face: -F.face, a0: 60, a1: 260, color: '231,212,162', life: 0.18 });
  },
  smuLegSmoke(F, view) { smuSmokeBurst(view.S.fF[0], view.S.fF[1], 5, F.face > 0 ? 0 : 180, 200, 60, 18); },
  smuLegSmokeUp(F, view) { smuSmokeBurst(view.S.fF[0], view.S.fF[1], 6, -90, 260, 50, 18); },
  smuVeilSweep(F, view) {
    Particles.burst(PT.SMOKE, view.S.fF[0], -6, 8, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 300, size: 22, life: 0.6, alpha: 0.28, grow: 2, drag: 3, rgb: SMU_SMOKE_RGB });
  },
  smuVeilTwirl(F, view) { Effects.spawn('smuRing', { x: view.S.hip[0], r1: 120, w: 6 }); smuSmokeBurst(view.S.hip[0], -30, 6, -90, 160, 360, 20); },
  smuGlideFx(F, view) { Particles.burst(PT.SMOKE, view.S.hip[0] - F.face * 20, -10, 6, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 260, size: 20, life: 0.5, alpha: 0.26, grow: 2, drag: 3, rgb: SMU_SMOKE_RGB }); },
  smuClawRise(F, view) { Effects.spawn('slash', { p: [view.S.hip[0] + F.face * 40, view.S.hip[1] - 70], r: 90, face: -F.face, a0: 100, a1: 280, color: '76,98,153', life: 0.14 }); },
  smuMudSplash(F, view) { Effects.spawn('smuMudSplat', { x: view.S.hF[0], y: -10, r: 14, life: 0.45 }); },
  smuDriftFx(F, view) { smuSmokeBurst(view.S.hip[0], -20, 5, F.face > 0 ? 0 : 180, 160, 60, 20); },
  smuDustGather(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.25, r: 90, n: 18, color: '242,193,61' }); },
  smuDustSweep(F, view) {
    const x = view.S.hF[0];
    smuGoldMotes(x, -16, 20, F.face > 0 ? -10 : 190, 460, 40, 3.6);
    Effects.spawn('smuRing', { x: F.x + F.face * 90, r1: 150, w: 6, gold: true });
  },
  smuMouthTear(F, view) {
    const m = smuMouthOf(view);
    Particles.burst(PT.DEBRIS, m[0], m[1], 6, { dir: -90, spread: 160, speed: 200, size: 3, life: 0.7, drag: 1, grav: 900, spin: 12, rgb: [243, 226, 189] });
  },
  smuNeckShoot(F, view) { Effects.spawn('speedlines', { dir: -F.face, life: 0.2, alpha: 0.35 }); smuSmokeBurst(view.S.neck[0], view.S.neck[1], 6, F.face > 0 ? 0 : 180, 300, 30, 18); },
  smuGoldSnapA(F, view) { const m = smuMouthOf(view); Effects.spawn('smuCoins', { x: m[0], y: m[1], n: 3, dir: -100, speed: 260, life: 0.7, size: 4 }); },
  smuGoldSnapB(F, view) { const m = smuMouthOf(view); Effects.spawn('smuCoins', { x: m[0], y: m[1], n: 3, dir: -80, speed: 260, life: 0.7, size: 4 }); },
  smuGoldSnapC(F, view) { const m = smuMouthOf(view); Effects.spawn('smuCoins', { x: m[0], y: m[1], n: 4, dir: -90, speed: 300, life: 0.8, size: 4.4 }); },
  smuGoldSnapBig(F, view) { const m = smuMouthOf(view); Effects.spawn('smuCoins', { x: m[0], y: m[1], n: 8, dir: -90, spread: 2.4, speed: 420, life: 1, size: 5 }); smuGoldMotes(m[0], m[1], 14); },
  smuInhale(F, view) { Effects.spawn('smuSuction', { slot: F.slot, r: 320 * (F.sizeK || 1), life: 0.4 }); void view; },
  smuMouthShut(F, view) { const m = smuMouthOf(view); Effects.spawn('smuTeeth', { p: m, size: 34, life: 0.2 }); },
  smuSwallowFx(F, view) { Kairos.shot('bump', { dir: F.face }); smuSmokeBurst(view.S.neck[0], view.S.neck[1], 10, -90, 220, 360, 24); },
  smuSpitFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.3, alpha: 0.5 }); void view; },
  smuGoldForm(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 70, n: 14, color: '242,193,61' }); },
  smuGoldToss(F, view) { smuGoldMotes(view.S.hF[0], view.S.hF[1], 8, -60, 220, 140, 3); },
  smuPurgeGather(F, view) { Effects.spawn('charge', { follow: () => smuMouthOf(view), life: 0.3, r: 120, n: 20, color: '26,30,50' }); Kairos.shot({ dur: 0.3, zoom: [[0, 0], [0.3, 0.04]] }, { dir: F.face }); },
  smuPurgeFx(F, view) { Kairos.shot('push', { dir: F.face }); Camera.shake(10, 0.4); void view; },
  smuFlockFx(F, view) {
    Effects.spawn('smuBirds', { x: view.S.hip[0] + F.face * 20, y: view.S.hip[1] - 60, n: 9, dir: -90, spread: 1.4, speed: 640, life: 0.9, size: 12 });
    if (Kairos.gl) Kairos.debris('smuBird', view.S.hip[0], view.S.hip[1] - 60, 6, { dir: -90, spread: 70, speed: 900, size: 12, life: 1.4, colors: SMU_BIRD_COLORS, z: 40, vz: 60, floats: true });
  },
  smuFlockFx2(F, view) { Effects.spawn('smuBirds', { x: view.S.hip[0], y: view.S.hip[1] - 80, n: 6, dir: -90, spread: 2, speed: 520, life: 0.9, size: 10 }); },
  smuFadeFx(F, view) { smuSmokeBurst(view.S.hip[0], view.S.hip[1] - 40, 14, -90, 200, 360, 30); },
  smuNotesFx(F, view) { Effects.spawn('smuNotes', { x: view.S.hF[0], y: view.S.hF[1], n: 6, dir: 60, spread: 1.6, speed: 260, life: 1, size: 7 }); },
  smuHardLand(F) { Effects.spawn('smuRing', { x: F.x, r1: 220, w: 9 }); Kairos.wave(F.x, -20, { amp: 14, r: 280, life: 0.3 }); Camera.shake(9, 0.3); smuSmokeBurst(F.x, -10, 12, -90, 300, 200, 26); },
  smuDiveFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.3, alpha: 0.35 }); void view; },
  smuRiverLand(F) { Effects.spawn('smuRing', { x: F.x, r1: 200, w: 8, gold: true }); Camera.shake(8, 0.26); Particles.burst(PT.BLOOD, F.x, -6, 14, { dir: -90, spread: 160, speed: 360, size: 3.6, life: 0.7, drag: 0.4, grav: 1300, rgb: [40, 60, 90] }); },
  smuXCharge(F, view) { Effects.spawn('smuSuction', { slot: F.slot, r: 360, life: 0.5 }); Kairos.grade({ sat: 0.7, tint: [1.05, 0.92, 0.8], contrast: 1.12 }, 0.8, 0.6); void view; },
  smuXLungeFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.3, alpha: 0.5 }); void view; },
});

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  // a faixa mudou: incha (papel-moeda abre em volta) ou murcha (o papel fecha e escapa)
  smuBand(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], ex = v && v.extra, up = e.to > e.from;
    Effects.spawn('smuSwellRing', { slot: e.slot, up, life: 0.5 });
    if (ex) ex.swell = up ? 1 : -1;
    Effects.spawn('smuTag', { p: [F.x, F.y - 250 * (F.sizeK || 1)], text: SMU_BAND_NAME[e.to] + (up ? '!' : ''), color: e.to === 0 ? '#ff9a66' : e.to === 2 ? '#ffe9a6' : '#f4d47f', size: 28, life: 0.9 });
    if (up) { Kairos.wave(F.x, F.y - 120, { amp: 10, r: 240, life: 0.3 }); Sound.sfx('smuSwell', 1); }
    else { smuSmokeBurst(F.x, F.y - 100, 12, -90, 220, 360, 26); Sound.sfx('smuShrink', 1); }
  },
  // dano levado: o papel-moeda escapa do corpo
  smuSpill(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], S = v && v.S;
    if (!S || e.dmg < 6) return;
    const c = smuMix(S.hip, S.neck, 0.5);
    Effects.spawn('smuNotes', { x: c[0], y: c[1], n: Math.min(8, 2 + Math.round(e.dmg / 18)), dir: -90, spread: 3.2, speed: 260, life: 1.2, size: 7 });
    if (e.dmg >= 30) smuNotesKairos(c[0], c[1], 3);
    void F;
  },
  smuDeny(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('smuTag', { p: [F.x, F.y - 240], text: e.id === 'SF' ? 'NADA PARA OFERECER' : `FALTAM ${e.need - e.have} PARA VOMITAR`, color: '#ff9a66', size: 24 });
    Sound.sfx('smuDeny', 0.9);
  },
  smuEatProj(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('smuStar', { p: [e.px, e.py], size: 34, spikes: 8 });
    Effects.spawn('smuTag', { p: [F.x, F.y - 240 * (F.sizeK || 1)], text: `NHAC! +${e.gain}`, color: SMU_GOLD_HI, size: 24, life: 0.7 });
    smuSmokeBurst(e.px, e.py, 6, -90, 120, 360, 16);
    Sound.sfx('smuGulp', 0.8);
  },
  smuEatGold(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('smuCoins', { x: e.px, y: -10, n: 5, dir: -90, speed: 240, life: 0.6, size: 4.4 });
    Effects.spawn('smuTag', { p: [F.x, F.y - 230 * (F.sizeK || 1)], text: '+' + SMU_TUNE.gold, color: SMU_GOLD_HI, size: 22, life: 0.6 });
    Sound.sfx('smuGulp', 0.6); Sound.sfx('smuCoins', 0.5);
  },
  smuGreed(e, G) {
    const D = G.M.fighters[e.slot];
    Effects.spawn('smuTag', { p: [D.x, D.y - 250], text: 'GANANCIOSO', color: SMU_GOLD_HI, size: 28 });
    Effects.spawn('smuCoins', { x: D.x, y: -20, n: 8, dir: -90, spread: 2.6, speed: 360, life: 0.9, size: 5 });
    smuGoldMotes(D.x, D.y - 100, 18, -90, 300, 360, 3.6);
    Sound.sfx('smuGreed', 1);
  },
  smuGreedEnd() {},
  smuGoldLand(e) { Effects.spawn('smuRing', { x: e.px, r1: 70, w: 5, gold: true, life: 0.4 }); smuGoldMotes(e.px, -12, 8, -90, 180, 160, 3); Sound.sfx('smuCoins', 0.5); },
  smuSwallow(e, G) {
    const A = G.M.fighters[e.slot];
    Effects.spawn('smuTag', { p: [A.x, A.y - 270 * (A.sizeK || 1)], text: e.greedy ? 'ENGOLIU O GANANCIOSO!' : 'ENGOLIDO!', color: SMU_GOLD_HI, size: 30, life: 1 });
    Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.12, 0.1], [0.5, 0.04]], dutch: [[0, 0], [0.2, -2], [0.5, 0]] }, { dir: A.face });
    Kairos.grade({ sat: 0.78, tint: [1.06, 0.94, 0.82], contrast: 1.1 }, 1.3, 0.6);
    Sound.sfx('smuGulp', 1);
  },
  smuGulp(e, G) { const v = G.views[e.slot]; if (v && v.extra) v.extra.gulp = 1; Camera.shake(6, 0.2); },
  smuChew(e, G) {
    const A = G.M.fighters[e.slot], v = G.views[e.slot];
    if (v && v.extra) v.extra.gulp = 1;
    Kairos.shot('bump', { dir: A.face });
    if (v && v.S) Effects.spawn('smuTag', { p: [v.S.head[0], v.S.head[1] - 60], text: ['NHAC', 'NHOC', 'NHAM'][e.i % 3], color: '#f3e2bd', size: 26, life: 0.5 });
  },
  smuSpitOut(e, G) { const A = G.M.fighters[e.slot]; Effects.spawn('speedlines', { dir: A.face, life: 0.3, alpha: 0.5 }); },
  smuRelease() {},
  smuArmorOn() {},
  smuArmorBreak(e, G) { const F = G.M.fighters[e.slot]; Effects.spawn('smuNotes', { x: F.x, y: F.y - 120, n: 8, dir: -90, spread: 3, speed: 300, life: 1, size: 8 }); Sound.sfx('smuPaper', 1); },
  smuBite() {},
  smuPull(e, G) { if (e.greedy) { const D = G.M.fighters[e.target]; smuGoldMotes(D.x, D.y - 90, 3, 0, 200, 360, 3); } },
  smuVanish(e) {
    for (const x of [e.x0, e.x1]) {
      Particles.burst(PT.SMOKE, x, -100, 16, { spread: 360, speed: 240, size: 24, life: 0.7, alpha: 0.24, grow: 2.2, drag: 3, rgb: SMU_SMOKE_RGB, w: 60, h: 160 });
      Effects.spawn('smuNotes', { x, y: -110, n: 4, dir: -90, spread: 3, speed: 160, life: 0.9, size: 7 });
    }
    Sound.sfx('smuVanish', 1);
  },
});

// ---------- projéteis ----------
PROJ.smuGold.draw = (ctx, P, x, y, G) => {
  const t = G.frame / 60;
  if (P.o.floor) {
    // a isca no chão: o lingote brilhando, quicando de leve, com o reflexo dourado
    const left = P.life - P.t, blink = left < 90 && Math.sin(t * 18) > 0 ? 0.45 : 1, bob = Math.abs(Math.sin(t * 3 + P.id)) * 3;
    ctx.save(); ctx.globalAlpha = blink;
    ctx.fillStyle = 'rgba(80,60,20,0.3)'; ctx.beginPath(); ctx.ellipse(x, 2, 22, 4, 0, 0, TAU); ctx.fill();
    smuIngot(ctx, x, -12 - bob, 11, CHARS.smeu.look, Math.sin(t * 2 + P.id) * 0.08);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, -14, 0, x, -14, 44); g.addColorStop(0, 'rgba(255,210,90,0.35)'); g.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.fillStyle = g; circle(ctx, x, -14, 44); ctx.fill();
    ctx.restore();
    if (G.frame % 9 === 0) smuGoldMotes(x + Math.sin(G.frame) * 10, -18, 1, -90, 80, 60, 2.6);
    return;
  }
  // em voo: gira, com um rastro de pó de ouro
  for (let i = 3; i >= 1; i--) { ctx.save(); ctx.globalAlpha = 0.18 * (4 - i); smuIngot(ctx, x - P.vx * DT * i * 1.5, y - P.vy * DT * i * 1.5, 10, CHARS.smeu.look, t * 9 - i * 0.4); ctx.restore(); }
  smuIngot(ctx, x, y, 12, CHARS.smeu.look, t * 9);
  if (G.frame % 3 === 0) smuGoldMotes(x, y, 1, 90, 60, 120, 2.6);
};
PROJ.smuPurge.draw = (ctx, P, x, y, G) => {
  // o vômito do Expurgo: um jorro de lama preta que sai da boca em arco, bate no chão e corre para a frente numa onda baixa
  // de crista enrolada, levando moedas e papel-moeda; brilho molhado em cima, contorno de tinta, respingos na frente
  const t = G.frame / 60, k = P.o.k, f = P.face, L = Math.min(SMU_PURGE_LEN, 60 + P.t * 42) * k, fade = P.t > 26 ? 1 - (P.t - 26) / 8 : 1;
  const rr = rng(P.id * 13 + (G.frame >> 2)), ui = 0.34, xi = x + f * L * ui;            // onde o jorro bate no chão
  ctx.save(); ctx.globalAlpha = fade;
  // o jorro: parábola da boca até o chão, mais grosso embaixo. Sai da boca desenhada agora (ele se curva enquanto vomita);
  // a caixa do golpe continua na saída
  const V = G.views && G.views[P.owner], m0 = V && V.S ? smuMouthOf(V) : [x, y];
  const arc = [], n = 9;
  for (let i = 0; i <= n; i++) { const u = i / n, xx = lerp(m0[0], xi, u), yy = lerp(m0[1], -8, Math.pow(u, 1.5)) - Math.sin(u * Math.PI) * 8 * k; arc.push([xx, yy + Math.sin(t * 22 + i) * 2 * k]); }
  const thick = u => (14 + 16 * u) * k;
  const up = arc.map((p, i) => [p[0], p[1] - thick(i / n)]), dn = arc.map((p, i) => [p[0], p[1] + thick(i / n) * 0.7]);
  // a onda no chão: alta no impacto, baixa no meio, crista enrolada na frente
  const wave = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, xx = lerp(xi, x + f * L, u), crest = Math.max(0, (u - 0.78) / 0.22);
    const h = (46 - 26 * u + 40 * crest * crest) * k + Math.sin(t * 16 + i * 1.7) * 5 * k;
    wave.push([xx, -h]);
  }
  const body = up.concat(wave, [[x + f * (L + 8 * k), -4], [xi - f * 30 * k, 0]], dn.slice().reverse());
  smuInk(ctx, catmullPts(body, 2), '#151b2e', 4, '#05070f');
  // brilho molhado: veios claros correndo para a frente, por cima
  ctx.lineCap = 'round';
  for (let j = 0; j < 3; j++) {
    const off = (t * 2.4 + j * 0.33) % 1, a0 = Math.floor(off * 6), seg = wave.slice(a0, a0 + 5).map(p => [p[0], p[1] + (8 + j * 9) * k]);
    if (seg.length > 1) { ctx.strokeStyle = j ? 'rgba(76,98,153,0.75)' : 'rgba(150,170,220,0.8)'; ctx.lineWidth = (j ? 3 : 2.2) * k; poly(ctx, seg); ctx.stroke(); }
  }
  ctx.strokeStyle = 'rgba(120,145,205,0.8)'; ctx.lineWidth = 2.4 * k; poly(ctx, up.slice(1, -1).map(p => [p[0], p[1] + 5 * k])); ctx.stroke();
  // a crista: espuma clara enrolando na frente
  const c = wave[wave.length - 2];
  ctx.fillStyle = '#05070f'; circle(ctx, c[0], c[1] + 6 * k, 15 * k); ctx.fill();
  ctx.fillStyle = '#2e3d66'; circle(ctx, c[0] - f * 2 * k, c[1] + 6 * k, 11 * k); ctx.fill();
  ctx.fillStyle = '#b7c6ea'; for (let i = 0; i < 4; i++) { circle(ctx, c[0] + f * (6 - i * 5) * k, c[1] - 2 * k + i * 3 * k, (3.4 - i * 0.6) * k); ctx.fill(); }
  // moedas e papel-moeda levados pela lama (no jorro e na onda)
  for (let i = 0; i < 12; i++) {
    const u = (rr() + t * 1.4) % 1, onArc = i % 3 === 0;
    const p = onArc ? arc[Math.min(n, Math.floor(u * n))] : wave[Math.min(12, Math.floor(u * 12))];
    const xx = p[0] + (rr() - 0.5) * 16 * k, yy = p[1] + (onArc ? 0 : 14 * k) + (rr() - 0.5) * 12 * k;
    if (i % 2) smuCoin2D(ctx, xx, yy, 5.4 * k, t * 6 + i, Math.cos(t * 10 + i)); else smuNote2D(ctx, xx, yy, 10 * k, t * 4 + i, Math.cos(t * 8 + i));
  }
  // respingos: no impacto e voando da crista
  for (let i = 0; i < 6; i++) {
    const sx = i < 3 ? xi + f * (rr() - 0.3) * 40 * k : c[0] + f * (8 + rr() * 30) * k, sy = i < 3 ? -20 * k - rr() * 40 * k : c[1] - rr() * 30 * k;
    ctx.fillStyle = '#05070f'; circle(ctx, sx, sy, (4 + rr() * 4) * k); ctx.fill();
    ctx.fillStyle = '#2e3d66'; circle(ctx, sx - 1, sy - 1, (2 + rr() * 2) * k); ctx.fill();
  }
  ctx.restore();
};
PROJ.smuNote.draw = (ctx, P, x, y, G) => {
  const t = G.frame / 60;
  smuNote2D(ctx, x, y, 11, Math.atan2(P.vy, P.vx) + Math.sin(t * 14 + P.id) * 0.4, Math.cos(t * 16 + P.id * 1.3));
};
PROJ.smuRiver.draw = (ctx, P, x, y, G) => {
  // lanternas de lótus correndo sobre uma lâmina de água escura, rente ao chão
  const k = P.o.k || 1, r = (40 + P.t * 13) * k, t = G.frame / 60, fade = 1 - P.t / P.life * 0.6;
  ctx.save(); ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(16,24,44,0.75)'; ctx.beginPath(); ctx.ellipse(x + P.face * r * 0.5, -2, r * 0.55, 7 * k, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.5) / 4, xx = x + P.face * r * u;
    smuLotus(ctx, xx, -8 - Math.sin(u * Math.PI + t * 6) * 4, 8 * k * (1 - u * 0.3), t, i + P.id, 0.8, CHARS.smeu.look);
  }
  ctx.restore();
};
