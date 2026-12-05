// Ninja da Sombra (motor 4.5): impactos, projéteis e os eventos da Sombra Comprida.
// Linguagem: BREU CHAPADO COM FIO JADE. A lâmina curta é um risco fino e seco (a kunai); o que é da sombra sobe do piso
// chapado, como recorte de papel preto com a borda jade, e afunda de novo: a lâmina e as mãos de breu, o ponto que
// ferve antes (kgeBoil), o piso que ondula como líquido ao afundar e ao sair (kgeRipple, com Kairos.wave), a costura no
// piso durante o Mergulho (kgeSeam), a kunai cravada com a mancha presa nela (kgeNail), a pegada clara (kgeStomp) e o
// fiapo que não pega (kgeDry, sem Breu). Teto de palco: um prego; nada mais dele dura além de 6 quadros (as marcas no
// chão somem em 0,1 s).
// A sombra no piso (FXD.kgeSombra) fica na camada de trás, atrás dos dois lutadores: o desenho é o de draw-ninja.js.
// Combos fluidos em fx/ninja-combo.js; o supremo em fx/ninja-cine.js.
'use strict';

const kgeK4 = () => typeof Kairos !== 'undefined';
const KGE_INK = '#050908', KGE_BREU = '#07100e', KGE_JADE = '#16c79a', KGE_JADE_HI = '#8affdf', KGE_OLHO = '#9dffe0';
const KGE_SEIS = 6 / 60;              // o teto de palco: nada além de 6 quadros (fora o prego)

// as tiras de breu (peças 3D do Kairos): fita fina e torcida
if (kgeK4() && Kairos.defineKind) Kairos.defineKind('kgeTira', T => {
  const s = new T.Shape();
  s.moveTo(-0.18, -1.2); s.quadraticCurveTo(0.3, -0.2, 0.12, 1.2); s.lineTo(-0.1, 1.1); s.quadraticCurveTo(0.05, -0.2, -0.32, -1.1); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
});

Object.assign(PROJ_SFX, { kgePin: 'kgePrega', kgeKunai: 'kgeFio' });
Object.assign(MVFX_SFX, {
  kgeRiscoFx: ['kgeFio', 0.25], kgeArmaFx: ['kgePano', 0.4], kgeSobeFx: ['kgeFio', 0.5], kgeMudoFx: ['kgePano', 0.3], kgeSolaFx: ['kgePano', 0.3],
  kgeVarreFx: ['kgePano', 0.3], kgeSeloFx: ['kgeSelo', 0.6], kgeSubidaFx: ['kgeSai', 0.5], kgeLancaFx: ['kgeFio', 0.5], kgeCostasFx: ['kgeReves', 0.5], kgeXChama: ['kgeXSelo', 0.7],
});
Object.assign(ELEMENT_SFX, { kgeShade: 'kgeLamina', kgeCutBig: 'kgeFio' });

// ---------- peças ----------
// recorte chapado: tinta, breu, a borda jade (pts num caminho fechado)
function kgeRecorte(ctx, pts, a, borda = 1) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  poly(ctx, pts); ctx.closePath();
  ctx.strokeStyle = KGE_INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = KGE_BREU; ctx.fill();
  ctx.strokeStyle = `rgba(22,199,154,${0.95 * borda})`; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
// a lâmina de breu que sobe do piso em x: altura h, largura w, inclinada `inc` (u para o lado)
function kgeLaminaBreu(ctx, x, h, w, inc, a) {
  const pts = [[x - w / 2, 0], [x - w * 0.18 + inc * h * 0.5, -h * 0.55], [x + inc * h, -h], [x + w * 0.22 + inc * h * 0.5, -h * 0.5], [x + w / 2, 0]];
  kgeRecorte(ctx, pts, a);
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(138,255,223,0.8)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, [[x - w * 0.1, -4], [x + inc * h * 0.95, -h * 0.94]]); ctx.stroke(); ctx.restore();
}
// uma mão chapada de breu (palma e quatro dedos) saindo do piso; dir: para que lado os dedos apontam
function kgeMaoBreu(ctx, x, y, s, dir, a, abre = 1) {
  const P = (u, v) => [x + u * s * dir, y + v * s];
  const pts = [P(-10, 0), P(-12, -16), P(-14, -30), P(-10, -32), P(-6, -20), P(-6, -38 * abre - 4), P(-1, -40 * abre - 4), P(1, -22), P(4, -40 * abre - 2), P(9, -38 * abre - 2), P(8, -20),
    P(12, -34 * abre), P(16, -32 * abre), P(13, -14), P(14, 0)];
  kgeRecorte(ctx, pts, a);
}
// olhos de sombra num ponto do piso
function kgeOlhosEm(ctx, x, y, s, a, fecha = 0) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (const o of [-5, 5]) {
    const ox = x + o * s;
    if (fecha >= 1) { ctx.strokeStyle = KGE_OLHO; ctx.lineWidth = 1.4; poly(ctx, [[ox - 2.6 * s, y], [ox + 2.6 * s, y]]); ctx.stroke(); continue; }
    ctx.fillStyle = KGE_INK; ctx.beginPath(); ctx.ellipse(ox, y, 3.8 * s, 2.6 * s * (1 - fecha) + 0.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = KGE_OLHO; ctx.beginPath(); ctx.ellipse(ox, y, 2.7 * s, 1.7 * s * (1 - fecha) + 0.3, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// mancha de breu no piso (rente, achatada)
function kgeMancha(ctx, x, r, a, y = 3) {
  if (a <= 0.01) return;
  ctx.fillStyle = `rgba(5,9,8,${0.9 * a})`; ctx.beginPath(); ctx.ellipse(x, y, r + 4, r * 0.2 + 2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(7,16,14,${a})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.18, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(22,199,154,${0.8 * a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.18, 0, Math.PI, TAU); ctx.stroke();
}

// a sombra dele no piso, atrás dos dois lutadores (o desenho é o de draw-ninja.js)
FXD.kgeSombra = {
  life: 1e9, layer: 'back',
  draw(ctx, e, age, env) {
    const G0 = typeof G !== 'undefined' ? G : null, v = G0 && G0.views ? G0.views[e.slot] : null;
    if (!v || !v.C || v.C.id !== 'ninja' || !env.M || typeof kgeSombraDraw !== 'function') { e.life = age; return; }
    kgeSombraDraw(ctx, v, 1);
  },
};
// o ponto ferve 4 quadros antes do acerto: bolhas de breu que estouram e o anel que fecha
FXD.kgeBoil = {
  life: 5 / 60, layer: 'back',
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), rr = rng(e.seed + Math.floor(age * 60) * 7);
    kgeMancha(ctx, e.x, 30 + 14 * k, 1);
    for (let i = 0; i < 6; i++) {
      const x = e.x + (rr() - 0.5) * 56, r = 3 + rr() * 5 * (0.4 + k);
      ctx.fillStyle = KGE_INK; circle(ctx, x, -r * 0.6, r + 1.4); ctx.fill();
      ctx.fillStyle = KGE_BREU; circle(ctx, x, -r * 0.6, r); ctx.fill();
      ctx.strokeStyle = 'rgba(22,199,154,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, -r * 0.6, r, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
    }
    ctx.strokeStyle = `rgba(157,255,224,${0.7 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.x, 3, 70 * (1 - k) + 20, 9 * (1 - k) + 3, 0, 0, TAU); ctx.stroke();
  },
};
// a lâmina de breu (Lâmina do Chão): sobe chapada do piso e afunda (6 quadros)
FXD.kgeFang = {
  life: KGE_SEIS, layer: 'front',
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), sobe = k < 0.35 ? Ease.o(k / 0.35) : 1 - Ease.i2((k - 0.35) / 0.65);
    kgeMancha(ctx, e.x, 40, 1 - k * 0.5);
    kgeLaminaBreu(ctx, e.x, 160 * sobe * (e.k || 1), 34, (e.dir || 1) * 0.12, 1);
  },
};
// as duas mãos (Tombo no Breu): sobem e fecham nos tornozelos
FXD.kgeHands = {
  life: KGE_SEIS, layer: 'front',
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), sobe = k < 0.3 ? Ease.o(k / 0.3) : 1 - (k - 0.3) / 0.7, d = e.dir || 1;
    kgeMancha(ctx, e.x, 50, 1 - k * 0.5);
    kgeMaoBreu(ctx, e.x - d * 22, 2, 1.5 * sobe + 0.2, d, 1, 1 - k * 0.6);
    kgeMaoBreu(ctx, e.x + d * 18, 2, 1.4 * sobe + 0.2, -d, 1, 1 - k * 0.6);
  },
};
// o piso ondula como líquido: anéis achatados que abrem (ao afundar e ao sair)
FXD.kgeRipple = {
  life: KGE_SEIS, layer: 'back',
  step(e) { if (e.k4 || !kgeK4()) return; e.k4 = true; Kairos.wave(e.x, -4, { amp: 8 * (e.w || 1), r: 160 * (e.w || 1), life: 0.25 }); },
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), w = e.w || 1;
    kgeMancha(ctx, e.x, 36 * w * (1 - k * 0.3), 1 - k);
    for (let i = 0; i < 3; i++) {
      const r = (24 + i * 22 + k * 70) * w;
      ctx.strokeStyle = i % 2 ? `rgba(22,199,154,${0.8 * (1 - k)})` : `rgba(5,9,8,${0.8 * (1 - k)})`; ctx.lineWidth = 2.4 - i * 0.5;
      ctx.beginPath(); ctx.ellipse(e.x, 4, r, r * 0.12 + 1, 0, 0, TAU); ctx.stroke();
    }
  },
};
// a costura no piso durante o Mergulho: pontos de jade de onde ele afundou até onde sai
FXD.kgeSeam = {
  life: 14 / 60, layer: 'back',
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), corre = clamp(age / (8 / 60), 0, 1), x1 = lerp(e.x0, e.x1, Ease.io ? Ease.io(corre) : corre), d = Math.sign(e.x1 - e.x0) || 1, a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(5,9,8,${0.85 * a})`; ctx.lineWidth = 6; poly(ctx, [[e.x0, 3], [x1, 3]]); ctx.stroke();
    ctx.strokeStyle = `rgba(22,199,154,${a})`; ctx.lineWidth = 1.6;
    for (let x = e.x0; (x - x1) * d < 0; x += d * 12) { poly(ctx, [[x, 0], [x + d * 6, 6]]); ctx.stroke(); }
    // a lombada que corre por baixo do piso
    if (corre < 1) kgeMancha(ctx, x1, 26, 1, 2);
  },
};
// a kunai cravada e a mancha presa nela (dura o prego: até 45 quadros, enquanto ele existir)
FXD.kgeNail = {
  life: 1, layer: 'front',
  draw(ctx, e, age, env) {
    const M = env.M, F = M ? M.fighters[e.slot] : null;
    if (!F || !F.kgeNail || Math.abs(F.kgeNail.x - e.x) > 1) { e.life = age; return; }
    const t = F.kgeNail.t, x = e.x, s = 0.95, treme = age < 0.12 ? Math.sin(age * 120) * 0.08 * (1 - age / 0.12) : 0;
    if (typeof kgeKunai === 'function') kgeKunai(ctx, [x - 6, -30], Math.sin(0.3 + treme), Math.cos(0.3 + treme), 40, s, { brilho: t < 12 && t % 4 < 2 });
    ctx.fillStyle = `rgba(157,255,224,${0.3 + 0.3 * Math.sin(age * 20)})`; circle(ctx, x + 2, -2, 3); ctx.fill();
  },
};
// a pegada clara (pisaram na sombra): some em um segundo
FXD.kgeStomp = {
  life: 1, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = 1 - k * k;
    ctx.fillStyle = `rgba(230,224,206,${0.75 * a})`;
    ctx.beginPath(); ctx.ellipse(e.x, 5, 22, 4.2, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 4; i++) { circle(ctx, e.x + (e.d || 1) * (24 + i * 2), 3 + i * 1.6 - 2.4, 2.2); ctx.fill(); }
    ctx.strokeStyle = `rgba(22,199,154,${0.6 * a})`; ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) { const ang = Math.PI + i / 4 * Math.PI; poly(ctx, [[e.x + Math.cos(ang) * 30, 4 + Math.sin(ang) * 5], [e.x + Math.cos(ang) * (44 + k * 30), 4 + Math.sin(ang) * 8]]); ctx.stroke(); }
  },
};
// o fiapo que não pega (sem Breu): três fios de breu que sobem do pé e se desfazem
FXD.kgeDry = {
  life: 0.3, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x = e.x + (rr() - 0.5) * 30, h = (20 + rr() * 30) * Math.sin(Math.PI * k);
      ctx.strokeStyle = `rgba(7,16,14,${0.8 * (1 - k)})`; ctx.lineWidth = 3; poly(ctx, [[x, 0], [x + (rr() - 0.5) * 12, -h]]); ctx.stroke();
      ctx.strokeStyle = `rgba(143,138,120,${0.6 * (1 - k)})`; ctx.lineWidth = 1; ctx.stroke();
    }
  },
};
// texto no mundo (PISADA, ARRANCADO, SEM BREU, +n)
FXD.kgeTag = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = KGE_INK; ctx.strokeText(e.text, x, y - k * 20);
    ctx.fillStyle = e.color || KGE_JADE; ctx.fillText(e.text, x, y - k * 20);
  },
};
// o risco da kunai: um traço fino e seco entre dois quadros da lâmina
FXD.kgeRisco = {
  life: 0.12, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, a = (1 - k) * (e.alpha || 1), w = (e.w || 1) * (1 - k * 0.5);
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(22,199,154,${0.5 * a})`; ctx.lineWidth = 5 * w; poly(ctx, [e.a, e.b]); ctx.stroke();
    ctx.strokeStyle = `rgba(240,255,250,${0.95 * a})`; ctx.lineWidth = 1.6 * w; poly(ctx, [e.a, e.b]); ctx.stroke();
  },
};

// ---------- ajudas ----------
const kgeTag = (x, y, text, color, size = 24) => Effects.spawn('kgeTag', { p: [x, y], text, color, size });
const kgeTiras = (x, y, n = 5, dir = -90) => { if (kgeK4()) Kairos.debris('kgeTira', x, y, n, { dir, spread: 90, speed: 420, size: 8, life: 0.5, color: 0x07100e }); };
const kgeFiapos = (x, y, n = 6, dir = -90, rgb = [7, 16, 14]) => Particles.burst(PT.DUST, x, y, n, { dir, spread: 70, speed: 220, size: 7, life: 0.3, alpha: 0.7, grow: 1.2, drag: 3, rgb });
const kgeFaisca = (x, y, n = 5, dir = 0) => Particles.burst(PT.SPARK, x, y, n, { dir, spread: 60, speed: 620, size: 2, life: 0.2, drag: 5, grav: 600, rgb: [190, 255, 236] });
const kgeMaoDe = (F, view) => (view && view.S ? view.S.hF.slice() : [F.x + F.face * 50, F.y - 100]);
const kgePontaDe = (F, view) => (view && view.S && view.S.swTip ? view.S.swTip.slice() : kgeMaoDe(F, view));

// ---------- impactos ----------
function kgeImpacto(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 30 * s, color: '190,255,236', spikeColor: '255,255,255', spikes: 6 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 16)), dir);
  if (big >= 2) {
    if (kgeK4()) { Kairos.impactFrame(2, { ink: [5, 9, 8], paper: [157, 255, 224] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 14, r: 260, life: 0.26 }); }
    Camera.shake(10, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  // o corte curto: um risco fino que atravessa e fagulha jade
  kgeCut: (x, y, dir, big, dmg) => {
    kgeImpacto(x, y, dir, dmg, 0.8 + big * 0.2, big);
    Effects.spawn('kgeRisco', { a: [x - dir * 60, y + 26], b: [x + dir * 70, y - 30], w: 1, life: 0.1 });
    kgeFaisca(x, y, 4, dir > 0 ? -20 : 200);
  },
  // o corte pesado: dois riscos em X e o breu que espirra
  kgeCutBig: (x, y, dir, big, dmg) => {
    kgeImpacto(x, y, dir, dmg, 1.1 + big * 0.25, big);
    Effects.spawn('kgeRisco', { a: [x - dir * 90, y + 40], b: [x + dir * 100, y - 50], w: 1.6, life: 0.14 });
    Effects.spawn('kgeRisco', { a: [x - dir * 80, y - 40], b: [x + dir * 90, y + 44], w: 1.2, life: 0.12 });
    kgeFaisca(x, y, 7, dir > 0 ? -10 : 190); kgeFiapos(x, y, 4, dir > 0 ? -30 : -150);
    if (big) Camera.shake(4 + big * 3, 0.2);
  },
  // o que é da sombra: o breu espirra e as tiras voam
  kgeShade: (x, y, dir, big, dmg) => {
    kgeImpacto(x, y, dir, dmg, 1 + big * 0.2, big);
    kgeFiapos(x, y, 8 + big * 3, -90); kgeTiras(x, y, 3 + big * 2);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 60 + big * 30, w: 4, color: '22,199,154', life: 0.16 });
  },
  // sola, joelho e cotovelo: uma batida abafada (sem fagulha)
  kgeSolaHit: (x, y, dir, big, dmg) => {
    kgeImpacto(x, y, dir, dmg, 0.9 + big * 0.25, big);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 54 + big * 20, w: 3, color: '230,240,236', life: 0.14 });
  },
});

// ---------- projéteis ----------
const KGE_VISTO = new WeakMap();
const kgeUmaVez = (P, key) => { const s = KGE_VISTO.get(P) || {}; if (s[key]) return false; s[key] = 1; KGE_VISTO.set(P, s); return true; };
// a lâmina, as mãos e o corte que sobe nascem dos eventos (kgeSombraBate, kgeXAbre, kgeSai): o desenho do projétil é
// só a mancha que fica no piso enquanto ele vive (assim a cena não depende de qual quadro foi desenhado)
const kgeManchaProj = (ctx, P, x, r) => kgeMancha(ctx, x, r, clamp(1 - P.t / (PROJ[P.type].life || 7), 0, 1) * 0.8);
PROJ.kgeFang.draw = (ctx, P, x) => kgeManchaProj(ctx, P, x, 40);
PROJ.kgeHands.draw = (ctx, P, x) => kgeManchaProj(ctx, P, x, 52);
PROJ.kgeXFang.draw = (ctx, P, x) => kgeManchaProj(ctx, P, x, 46);
PROJ.kgeRiseCut.draw = (ctx, P, x) => kgeManchaProj(ctx, P, x, 44);
// a kunai voando (do pregar e as soltas): a fita jade atrás
function kgeKunaiVoa(ctx, P, x, y) {
  const a = P.ang !== undefined ? P.ang : (P.vx >= 0 ? 0 : Math.PI), ux = Math.cos(a), uy = Math.sin(a);
  ctx.strokeStyle = 'rgba(22,199,154,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; poly(ctx, [[x - ux * 70, y - uy * 70], [x - ux * 16, y - uy * 16]]); ctx.stroke();
  if (typeof kgeKunai === 'function') kgeKunai(ctx, [x - ux * 16, y - uy * 16], ux, uy, 36, 0.95, { brilho: true });
}
PROJ.kgePin.draw = (ctx, P, x, y) => kgeKunaiVoa(ctx, P, x, y);
PROJ.kgeKunai.draw = (ctx, P, x, y) => kgeKunaiVoa(ctx, P, x, y);
PROJ.kunai.draw = (ctx, P, x, y) => kgeKunaiVoa(ctx, P, x, y);

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: a sombra no piso (uma vez por luta), o risco da kunai, o zumbido do breu cheio e as cenas
  'frame.ninja'(F, view) {
    if (!view || !view.S) return;
    if (!view.kgeSombraE || !Effects.list.includes(view.kgeSombraE)) view.kgeSombraE = Effects.spawn('kgeSombra', { slot: F.slot, layer: 'back' });
    const S = view.S, prev = view.Sprev, t = view.t || 0;
    if ((F.st === 'attack' || F.st === 'cine') && S.swTip && prev && prev.swTip && S.P[PX.vis] > 0.5) {
      const d = Math.hypot(S.swTip[0] - prev.swTip[0], S.swTip[1] - prev.swTip[1]);
      if (d > 10 && d < 160) Effects.spawn('kgeRisco', { a: prev.swTip.slice(), b: S.swTip.slice(), w: clamp(d / 50, 0.5, 1.4) });
    }
    if (F.kgeBreu >= 70 && t % 54 === 0 && F.st !== 'cine') Sound.sfx('kgeBreu', 0.4);
    // a entrada: a sombra chega sozinha (pelo aparelho) e ele sobe dela
    if (F.anim === 'intro') {
      if (F.af === 36) { Effects.spawn('kgeRipple', { x: F.x, w: 1.3 }); Sound.sfx('kgeFerve', 0.5); }
      if (F.af === 62) { Effects.spawn('kgeRipple', { x: F.x, w: 1.1 }); kgeTiras(F.x, -10, 6); Sound.sfx('kgeSai', 0.8); }
    }
    // a vitória: embainha nas costas (o toque do aço) e some andando
    if (F.anim === 'victory') {
      if (F.af === 20) Sound.sfx('kgePrega', 0.5);
      if (F.af === 104) { Effects.spawn('kgeRipple', { x: S.hip[0], w: 1 }); kgeFiapos(S.hip[0], -40, 8); }
    }
  },
  // pouso, pulo e dash: nada toca (a assinatura dele é a falta de som); o cachecol mostra o impacto
  'land.ninja'(F, view, e) { if (view && view.extra && view.extra.land) view.extra.land(e && e.v ? e.v : 600); },
  'jump.ninja'(F, view, e) { if (e && e.n >= 2) kgeFiapos(F.x, F.y - 10, 4, 90); },
  'dash.ninja'(F, view) { if (view && view.S) Effects.spawn('kgeRisco', { a: [view.S.hip[0] - F.face * 120, view.S.hip[1]], b: view.S.hip.slice(), w: 0.8, life: 0.16, alpha: 0.6 }); },
  'airdash.ninja'(F, view, dx) { if (view && view.S) Effects.spawn('kgeRisco', { a: [view.S.hip[0] - dx * 160, view.S.hip[1]], b: view.S.hip.slice(), w: 1, life: 0.18, alpha: 0.7 }); },

  kgeRiscoFx(F, view) {
    const h = kgeMaoDe(F, view), p = kgePontaDe(F, view), dx = p[0] - h[0], dy = p[1] - h[1], L = Math.hypot(dx, dy) || 1;
    Effects.spawn('kgeRisco', { a: h, b: [p[0] + dx / L * 40, p[1] + dy / L * 40], w: 1.1, life: 0.1 });
  },
  kgeArmaFx(F, view) { const h = kgeMaoDe(F, view); kgeFaisca(h[0], h[1], 3, F.face > 0 ? 160 : 20); },
  kgeSobeFx(F, view) { const h = kgeMaoDe(F, view); Effects.spawn('kgeRisco', { a: [h[0] - F.face * 20, h[1] + 90], b: [h[0] + F.face * 10, h[1] - 50], w: 1.6, life: 0.12 }); },
  kgeMudoFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.25 }); },
  kgeSolaFx(F, view) { const f = view && view.S ? view.S.fF : [F.x, F.y]; kgeFiapos(f[0], f[1], 3, -90, [200, 220, 214]); },
  kgeVarreFx(F) { Particles.burst(PT.DUST, F.x + F.face * 80, -3, 5, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 220, size: 10, flat: 0.3, life: 0.35, alpha: 0.25, grow: 1.4, drag: 4, rgb: DUST_RGB }); },
  // o selo de uma mão: os dedos acendem; a sombra responde
  kgeSeloFx(F, view) { const h = view && view.S ? view.S.hB.slice() : [F.x, F.y - 100]; Effects.spawn('ring', { p: h, r0: 30, r1: 4, w: 3, color: '22,199,154', life: 0.14 }); },
  kgeSubidaFx(F) { Effects.spawn('kgeRipple', { x: F.x, w: 0.9 }); kgeFiapos(F.x, -4, 6); },
  kgeLancaFx(F, view) { const h = kgeMaoDe(F, view); kgeFaisca(h[0], h[1], 4, F.face > 0 ? 0 : 180); },
  kgeCostasFx(F, view) { const h = kgeMaoDe(F, view); Effects.spawn('kgeRisco', { a: [h[0] + F.face * 30, h[1] - 40], b: [h[0] - F.face * 110, h[1] + 30], w: 1.5, life: 0.12 }); },
  kgeXChama(F, view) {
    Effects.spawn('charge', { follow: () => (view.S ? view.S.hB : [F.x, F.y - 100]), life: 0.3, r: 150, n: 20, color: '22,199,154' });
    if (kgeK4()) Kairos.grade({ sat: 0.5, tint: [0.8, 1, 0.95], contrast: 1.12 }, 0.6, 0.6);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // pagou: o selo funcionou (o comprimento encolhe no fim do golpe)
  kgePaga(e, G) { const F = G.M.fighters[e.slot]; if (e.cheia) kgeTag(F.x, F.y - 230, 'CHEIA', KGE_JADE_HI, 22); Sound.sfx('kgeSelo', 0.5); },
  // sem Breu: o selo falha e o golpe de corpo sai no lugar
  kgeSemBreu(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('kgeDry', { x: F.x + F.face * 40 });
    kgeTag(F.x, F.y - 230, e.pisada ? 'PISADA' : 'SEM BREU', '#8f8a78', 20);
    Sound.sfx('kgeVazio', 0.7);
  },
  // o ponto travou: ferve 4 quadros
  kgeFerve(e) { Effects.spawn('kgeBoil', { x: e.px, life: (e.dur || 4) / 60 + 0.02 }); Sound.sfx('kgeFerve', 0.7); },
  // a lâmina (ou as mãos) sobe do piso no ponto
  kgeSombraBate(e, G) {
    const F = G.M.fighters[e.slot], O = G.M.fighters[1 - e.slot], d = Math.sign(O.x - e.px) || F.face;
    if (e.id === 'HD') Effects.spawn('kgeHands', { x: e.px, dir: d }); else Effects.spawn('kgeFang', { x: e.px, dir: d, k: 1 });
    Effects.spawn('kgeRipple', { x: e.px, w: e.id === 'HD' ? 1.2 : 1 }); kgeTiras(e.px, -40, e.cheia ? 7 : 4);
  },
  // a abertura do supremo pelo ponto
  kgeXAbre(e, G) { const O = G.M.fighters[1 - e.slot]; Effects.spawn('kgeFang', { x: e.px, dir: Math.sign(O.x - e.px) || 1, k: 1.15 }); Effects.spawn('kgeRipple', { x: e.px, w: 1.4 }); },
  // afundou (Mergulho e Sumir): o piso ondula e a costura corre até onde ele sai
  kgeAfunda(e) {
    Effects.spawn('kgeRipple', { x: e.px, w: 1.2 });
    if (Math.abs(e.alvo - e.px) > 10) Effects.spawn('kgeSeam', { x0: e.px, x1: e.alvo });
    kgeTiras(e.px, -6, 4); Sound.sfx('kgeAfunda', 0.9);
  },
  kgeSai(e, G) {
    Effects.spawn('kgeRipple', { x: e.px, w: 1.3 }); kgeTiras(e.px, -10, 6); kgeFiapos(e.px, -6, 6); Sound.sfx('kgeSai', 0.8);
    // Cair na Sombra: o corte que sobe do chão onde ele caiu
    if (e.id === 'JSD') { const F = G.M.fighters[e.slot]; Effects.spawn('kgeRisco', { a: [e.px - F.face * 30, -10], b: [e.px + F.face * 40, -170], w: 1.8, life: 0.14 }); }
  },
  // Cair na Sombra: o corpo desaba no ponto
  // desabou na sombra: some no ar em fiapos de breu e o chão ondula no ponto; do rastro, só o fim, curto e rente ao chão
  // (o feixe inteiro do ar até o ponto lia como laser)
  kgeCai(e) {
    Effects.spawn('kgeRipple', { x: e.px, w: 1.5 });
    kgeFiapos(e.x0, -150, 7, 90);
    Effects.spawn('kgeRisco', { a: [lerp(e.x0, e.px, 0.82), -46], b: [e.px, 0], w: 0.5, life: 0.08, alpha: 0.35 });
    Sound.sfx('kgeCai', 0.9);
  },
  // pregou: a kunai crava e a mancha fica presa nela
  kgePrega(e, G) {
    Effects.spawn('kgeNail', { slot: e.slot, x: e.px, life: 1 });
    Effects.spawn('kgeRipple', { x: e.px, w: 0.8 });
    kgeFaisca(e.px, -4, 6, -90); void G;
  },
  kgeSolta(e) { if (e.why !== 'gasto') kgeFiapos(e.px, -6, 4, -90); Sound.sfx('kgeSolta', e.why === 'gasto' ? 0.3 : 0.6); },
  // pisaram nela
  kgePisada(e, G) {
    const F = G.M.fighters[e.slot], O = G.M.fighters[e.by];
    Effects.spawn('kgeStomp', { x: e.px, d: O ? O.face : 1 });
    kgeTag(e.px, -170, 'PISADA', '#e6e0ce', 26);
    kgeFiapos(e.px, -4, 10, -90); kgeTiras(e.px, -4, 5);
    if (kgeK4()) Kairos.wave(e.px, -4, { amp: 10, r: 220, life: 0.3 });
    Camera.shake(5, 0.2); Sound.sfx('kgePisada', 1); void F;
  },
  kgeVolta(e, G) { const F = G.M.fighters[e.slot]; Effects.spawn('kgeRipple', { x: F.x, w: 0.7 }); },
  // arrancado de dentro: o breu rasga e ele sai do chão no lugar
  kgeArranca(e, G) {
    const F = G.M.fighters[e.slot];
    kgeTag(F.x, F.y - 200, 'ARRANCADO', '#ff9b7a', 24);
    Effects.spawn('kgeRipple', { x: e.px, w: 1.4 }); kgeTiras(e.px, -20, 8); kgeFiapos(e.px, -10, 10);
    Sound.sfx('kgePisada', 0.7);
  },
  kgeCheia(e, G) { const F = G.M.fighters[e.slot]; Effects.spawn('kgeRipple', { x: F.x + F.face * 120, w: 1 }); Sound.sfx('kgeBreu', 0.6); },
  kgeEsvazia(e) { void e; },
  // o vulto em pé do Vulto (a sombra fica e ele sai atrás)
  kgeVultoCruza(e) { Effects.spawn('kgeRipple', { x: e.x1, w: 1 }); },
});
