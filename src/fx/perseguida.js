// Perseguida: impactos, efeitos dos golpes e os eventos das Três Notas. Linguagem: SEDA (crescentes finos rosa com o fio
// de luz por fora, que estalam na ponta), ÂMBAR (gotas de resina quente com contorno de tinta, nunca faísca de metal),
// PERFUME (curvas finas verde-claras que seguem a mão e se desfazem em menos de meio segundo, antes da próxima troca),
// PÉTALAS (rosa e ameixa, com contorno, que caem devagar girando) e VIDRO (a estrela de quatro pontas que pisca na nota).
// Nada cobre o corpo: os efeitos grandes ficam na camada de trás ou duram poucos quadros. Os combos em
// fx/perseguida-combo.js; o supremo em fx/perseguida-cine.js; o desenho do beijo e do aviso do Convite em
// fx/perseguida-extra.js. Os ajudantes de desenho daqui são próprios (não dependem do draw.js), para os desenhos de
// projétil funcionarem em qualquer contexto.
'use strict';

const psgK4 = () => typeof Kairos !== 'undefined';
const PSG_SILK_RGB = '215,127,165', PSG_SCENT_RGB = '159,242,200', PSG_AMBER_RGB = '255,183,74', PSG_PLUM_RGB = '125,52,99';
const PSG_INK = '#1b0f19';
const PSG_FX_PREP = 16;

function psgFxPoly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); }
function psgFxCircle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); }
const psgFxPos = (e, env) => (e.follow ? e.follow(env) : e.p);
// uma pétala (forma de gota achatada) centrada em (x, y), girada em a
function psgFxPetal(ctx, x, y, r, a, fill, edge) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.bezierCurveTo(-r * 0.4, -r * 0.62, r * 0.6, -r * 0.5, r, 0); ctx.bezierCurveTo(r * 0.6, r * 0.5, -r * 0.4, r * 0.62, -r, 0); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.1; ctx.stroke(); }
  ctx.restore();
}
// a estrela de vidro: quatro pontas finas e o miolo branco
function psgFxStar(ctx, x, y, r, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.18 : r, q = i * Math.PI / 4; if (i) ctx.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); else ctx.moveTo(rr, 0); }
  ctx.closePath(); ctx.fillStyle = 'rgba(255,255,250,0.95)'; ctx.fill();
  ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},0.8)`; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

Object.assign(MVFX_SFX, {
  psgStepFx: ['psgStep', 0.35], psgPalmFx: ['psgWhoosh', 0.25], psgAmberFx: ['psgWhoosh', 0.3], psgVeilUpFx: ['psgRise', 0.35], psgVeilFx: ['psgWhoosh', 0.45],
  psgRushFx: ['psgWhoosh', 0.4], psgScentFx: ['psgCloud', 0.25], psgFountFx: ['psgWhoosh', 0.4], psgKickFx: ['psgWhoosh', 0.3], psgHemFx: ['psgWhoosh', 0.35],
  psgLipsFx: ['psgKissBlow', 0.5], psgKissFx: ['psgKissBlow', 0.7], psgThreadFx: ['psgThread', 0.45], psgCloudFx: ['psgCloud', 0.7], psgConviteFx: ['psgInhale', 0.9],
  psgInhaleFx: ['psgCloud', 0.25], psgPulseFx: ['psgWhoosh', 0.6], psgRiseFx: ['psgRise', 0.6], psgBackFx: ['psgWhoosh', 0.45], psgSpinFx: ['psgWhoosh', 0.5],
  psgDiveFx: ['psgWhoosh', 0.5], psgXCall: ['psgXOpen', 1], psgXBloomFx: ['psgChord', 0.6], psgFanKickFx: ['psgWhoosh', 0.5], psgVaultFx: ['psgWhoosh', 0.55],
  psgGlassFx: ['psgGlass', 0.5], psgPetalsFx: ['psgWhoosh', 0.35], psgLowWhipFx: ['psgVeilCrack', 0.5], psgStompFx: ['psgStomp', 0.5],
});
Object.assign(ELEMENT_SFX, { psgAmberBurst: 'psgClasp', psgXFinal: 'psgChord', psgPetalBurst: 'psgGlass', psgKissHit: 'psgGlass' });

// ---------- peças de efeito ----------
// o crescente de seda: segue o caminho da mão ou do pé (miolo rosa, borda de tinta, o fio de luz por fora) e estala na
// ponta. a0 → a1 em graus, no lado do golpe (face)
FXD.psgArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), R = e.r || 70, f = e.face || 1, rgb = e.rgb || PSG_SILK_RGB;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    const W = (e.w || 12) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    psgFxPoly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${rgb},0.8)`; ctx.fill();
    ctx.strokeStyle = 'rgba(27,15,25,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,248,0.95)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; psgFxPoly(ctx, outer.slice(5)); ctx.stroke();
    // o fio de perfume corre por dentro do crescente
    ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},${0.8 * (1 - k)})`; ctx.lineWidth = 1; psgFxPoly(ctx, inner.slice(3)); ctx.stroke();
  },
};
// a névoa: curvas finas de perfume que sobem, enrolam e se desfazem
FXD.psgWisp = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), rr = rng(e.seed), n = e.n || 3, dir = (e.dir !== undefined ? e.dir : -90) * DEG, L = e.len || 60;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * (e.spread || 60) * DEG, ph = rr() * TAU, curl = (rr() - 0.5) * 2.4, pts = [];
      const grow = Ease.o(Math.min(1, k * 2.2)), from = Math.max(0, k * 1.3 - 0.35);
      for (let j = 0; j <= 10; j++) {
        const v = lerp(from, grow, j / 10), d = v * L * (0.7 + i * 0.12), w = Math.sin(v * 5 + ph) * 10 * v + curl * v * v * 18;
        pts.push([x + Math.cos(a) * d - Math.sin(a) * w, y + Math.sin(a) * d + Math.cos(a) * w - age * 30]);
      }
      ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},${0.75 * (1 - k)})`; ctx.lineWidth = 2.2 - i * 0.4; psgFxPoly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,250,${0.5 * (1 - k)})`; ctx.lineWidth = 0.8; ctx.stroke();
    }
  },
};
// pétalas que voam e caem devagar, girando
FXD.psgPetals = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 300) * (0.35 + rr() * 0.65);
      const drag = 1 - Math.exp(-age * 3.2);
      const x = e.x + Math.cos(a) * sp * drag / 3.2 + Math.sin(age * 5 + i) * 6, y = Math.min(-2, e.y + Math.sin(a) * sp * drag / 3.2 + 160 * age * age);
      const r = (e.size || 5) * (0.7 + rr() * 0.6), rot = rr() * TAU + age * (rr() - 0.5) * 9;
      psgFxPetal(ctx, x, y, r, rot, i % 3 === 0 ? '#7d3463' : i % 3 === 1 ? '#d77fa5' : '#f0b6cc', PSG_INK);
    }
  },
};
// as estrelas de vidro (a nota)
FXD.psgTwinkle = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), rr = rng(e.seed), n = e.n || 3, R = e.r || 14;
    for (let i = 0; i < n; i++) {
      const px = x + (rr() - 0.5) * (e.spread || 40), py = y + (rr() - 0.5) * (e.spread || 40), s = R * (0.5 + rr() * 0.6) * Math.sin(Math.PI * Math.min(1, k * 1.2 + i * 0.1));
      if (s > 0.5) psgFxStar(ctx, px, py, s, rr() * 0.6);
    }
  },
};
// uma flor que abre (cinco pétalas que saem do centro) e o anel do perfume
FXD.psgBloom = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), R = (e.r || 26) * Ease.o(Math.min(1, k * 2.4)), n = e.n || 5;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) { const a = (e.rot || 0) + i * TAU / n + k * 0.6; psgFxPetal(ctx, x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55, R * 0.5, a, e.fill || '#d77fa5', PSG_INK); }
    ctx.fillStyle = '#ffb74a'; psgFxCircle(ctx, x, y, R * 0.18); ctx.fill();
    ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},${0.8 * (1 - k)})`; ctx.lineWidth = 2; psgFxCircle(ctx, x, y, R * 1.25); ctx.stroke();
  },
};
// as gotas de âmbar: resina quente que espirra e cai (contorno de tinta, a luz em cima)
FXD.psgDrops = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 7;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 150)) * DEG, sp = (e.speed || 380) * (0.4 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1300 * age * age), r = (e.size || 3.4) * (0.6 + rr() * 0.7);
      ctx.fillStyle = PSG_INK; psgFxCircle(ctx, x, y, r + 1); ctx.fill();
      ctx.fillStyle = i % 2 ? '#ffb74a' : '#e0912c'; psgFxCircle(ctx, x, y, r); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.9)'; psgFxCircle(ctx, x - r * 0.3, y - r * 0.35, r * 0.35); ctx.fill();
    }
  },
};
// a nuvem curta de perfume (o Convite sem carga, a Chuva de Essência): bolhas verde-claras com a borda enrolada
FXD.psgPuff = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), rr = rng(e.seed), n = e.n || 6, R = (e.r || 40) * (0.5 + 0.7 * Ease.o(Math.min(1, k * 2)));
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, d = R * (0.2 + rr() * 0.6), r = R * (0.35 + rr() * 0.3), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.7 - age * 24;
      ctx.fillStyle = `rgba(${PSG_SCENT_RGB},${0.22 * (1 - k)})`; psgFxCircle(ctx, px, py, r); ctx.fill();
      ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},${0.75 * (1 - k)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(px, py, r, a, a + 2.2); ctx.stroke();
    }
  },
};
// o rastro do puxão: um fio de perfume rente ao chão da origem do rival até ele chegar perto dela
FXD.psgTrail = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x0 = e.x0, x1 = e.x1, rr = rng(e.seed);
    ctx.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const pts = [];
      for (let i = 0; i <= 16; i++) { const v = i / 16, x = lerp(x0, x1, v * Math.min(1, k * 3)); pts.push([x, -6 - j * 9 + Math.sin(v * 9 + j * 2 + age * 12) * 5]); }
      ctx.strokeStyle = `rgba(${j ? PSG_SCENT_RGB : PSG_SILK_RGB},${0.7 * (1 - k)})`; ctx.lineWidth = 2.6 - j * 0.7; psgFxPoly(ctx, pts); ctx.stroke();
    }
    for (let i = 0; i < 5; i++) { const x = lerp(x0, x1, rr()), y = -8 - rr() * 30; psgFxPetal(ctx, x, y - age * 30, 4, rr() * TAU + age * 4, '#d77fa5', PSG_INK); }
  },
};
// o rótulo que sobe (a mecânica dita em palavras, uma vez)
FXD.psgTag = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const k = age / e.life, a = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.font = `bold ${e.size || 20}px sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = PSG_INK; ctx.strokeText(e.text, e.p[0], e.p[1] - age * 30);
    ctx.fillStyle = e.color || '#f6dcc8'; ctx.fillText(e.text, e.p[0], e.p[1] - age * 30);
  },
};
function psgTag(x, y, text, color, size = 20) {
  if (typeof Effects === 'undefined' || !Effects.list) return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'psgTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('psgTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}
const psgArcAt = (x, y, dir, r, a0, a1, w, life = 0.2, rgb) => Effects.spawn('psgArc', { p: [x, y], r, face: dir, a0, a1, w, life, rgb });
const psgPetalsAt = (x, y, n, dir = -90, speed = 300, spread = 160, size = 5) => Effects.spawn('psgPetals', { x, y, n, dir, speed, spread, size, life: 0.9 });
const psgWispAt = (x, y, dir = -90, n = 3, len = 60, life = 0.45) => Effects.spawn('psgWisp', { p: [x, y], dir, n, len, life });

// o miolo de todo acerto dela: o clarão rosa (impacto comum), a estrela de vidro e as pétalas que soltam
function psgHitCore(x, y, dir, dmg, s, big, rgb = PSG_SILK_RGB) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color: rgb, spikeColor: '255,240,248', spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  Effects.spawn('psgTwinkle', { p: [x, y], n: 2 + big, r: 12 + dmg * 0.1, spread: 30 + dmg * 0.3, life: 0.26 });
  psgPetalsAt(x, y, Math.round(3 + dmg / 14), dir > 0 ? -35 : -145, 260 + dmg * 2, 150, 4.5 + s);
  if (big >= 2) {
    if (psgK4()) { Kairos.impactFrame(2, { ink: [27, 15, 25], paper: [246, 220, 200] }); Kairos.shot('slam', { dir }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 150, w: 5, color: PSG_SCENT_RGB, life: 0.26 });
    Camera.shake(10, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  // a palma e o pulso: o crescente curto de seda e a estrela de vidro
  psgSilk: (x, y, dir, big, dmg) => { psgHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big); psgArcAt(x - dir * 40, y + 6, dir, 44, 40, -30, 10 + dmg * 0.06, 0.16); },
  // a joia de âmbar: as gotas de resina e o tranco curto
  psgAmberHit: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1 + big * 0.2, big, PSG_AMBER_RGB);
    Effects.spawn('psgDrops', { x, y, n: 5 + big * 2, dir: dir > 0 ? -30 : -150, spread: 120, speed: 360, life: 0.55 });
    if (dmg >= 40) Camera.shake(3, 0.1);
  },
  // o véu que estala: o crescente largo e a borda que solta pétalas
  psgVeilHit: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    psgArcAt(x - dir * 60, y - 4, dir, 72, -100, 30, 15 + dmg * 0.06, 0.24);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  // o cetim rente ao chão
  psgSatinHit: (x, y, dir, big, dmg) => { psgHitCore(x, y, dir, dmg, 1 + big * 0.2, big, PSG_PLUM_RGB); psgArcAt(x - dir * 56, y - 10, dir, 66, 70, -10, 13, 0.2); psgPetalsAt(x, -6, 5, dir > 0 ? -20 : -160, 220, 60, 5); },
  // o perfume que sobe (o lançador): a névoa em coluna e as pétalas para o alto
  psgScentUp: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big, PSG_SCENT_RGB);
    psgWispAt(x, y + 20, -90, 4, 120, 0.5); psgPetalsAt(x, y, 8, -90, 420, 60, 5);
    Effects.spawn('ring', { p: [x, y + 30], r0: 8, r1: 80, w: 4, squash: 0.35, color: PSG_SCENT_RGB, life: 0.24 });
  },
  // o chute: o crescente que sobe de baixo, a barra do vestido em pétalas
  psgKick: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big, PSG_PLUM_RGB);
    psgArcAt(x - dir * 54, y - 4, dir, 58, 80, -30, 13 + dmg * 0.06, 0.2);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  // o beijo que acerta: a flor que abre, o vidro e o sopro
  psgKissHit: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('psgBloom', { p: [x, y], r: 30, life: 0.42, rot: dir > 0 ? 0 : Math.PI });
    psgWispAt(x, y, dir > 0 ? -60 : -120, 3, 50, 0.4);
  },
  // o fio de seda: o estalo reto e a estrela na ponta
  psgThreadHit: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    Effects.spawn('psgTwinkle', { p: [x + dir * 10, y], n: 3, r: 18, spread: 20, life: 0.3 });
  },
  // a nuvem do Convite sem carga
  psgCloudHit: (x, y, dir, big, dmg) => { Effects.spawn('psgPuff', { p: [x, y], r: 40 + dmg * 0.4, n: 7, life: 0.45 }); Effects.spawn('psgTwinkle', { p: [x, y], n: 2, r: 10, life: 0.24 }); psgPetalsAt(x, y, 3, dir > 0 ? -40 : -140, 200); },
  // a barra de cetim que varre (a rasteira)
  psgHemHit: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big, PSG_PLUM_RGB);
    psgArcAt(x - dir * 70, -10, dir, 80, 30, -12, 16, 0.24);
    psgPetalsAt(x, -6, 8, dir > 0 ? -15 : -165, 300, 50, 5);
    Camera.shake(4, 0.14);
  },
  // o Fecho de Âmbar: as duas joias batem e a resina estoura
  psgAmberBurst: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.3 + big * 0.2, Math.max(1, big), PSG_AMBER_RGB);
    Effects.spawn('psgDrops', { x, y, n: 12, dir: dir > 0 ? -20 : -160, spread: 160, speed: 520, size: 4, life: 0.7 });
    Effects.spawn('ring', { p: [x, y], r0: 14, r1: 120, w: 6, color: PSG_AMBER_RGB, life: 0.24 });
    Effects.spawn('speedlines', { dir, life: 0.14, n: 5, alpha: 0.2 });
    Camera.shake(6, 0.18);
    if (psgK4()) Kairos.light(x, y, [255, 183, 74], 200, 0.2, 0.45);
  },
  // a Chuva de Essência: o calcanhar que desce e o perfume que se espalha no chão
  psgScentDown: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big, PSG_SCENT_RGB);
    psgWispAt(x, y, dir > 0 ? 30 : 150, 3, 70, 0.45);
    Effects.spawn('psgPuff', { p: [x, -16], r: 46, n: 6, life: 0.5 });
  },
  // o supremo: o giro confirmado, os arcos e o frasco que fecha
  psgXOpenHit: (x, y, dir, big, dmg) => { psgHitCore(x, y, dir, dmg, 1.2, Math.max(1, big)); psgArcAt(x, y, dir, 70, -170, 170, 14, 0.3); },
  psgXArcHit: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.2, 1);
    Effects.spawn('psgTwinkle', { p: [x, y - 20], n: 5, r: 22, spread: 70, life: 0.4 });
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 130, w: 4, color: PSG_SCENT_RGB, life: 0.3 });
  },
  psgXFinal: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.6, 2);
    Effects.spawn('psgBloom', { p: [x, y], r: 80, n: 7, life: 0.6, fill: '#f0b6cc' });
    psgPetalsAt(x, y, 26, -90, 620, 300, 6);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 280, w: 8, color: PSG_AMBER_RGB, life: 0.45 });
    Camera.shake(16, 0.45);
  },
  // o pulso do Convite: o aro de perfume que fecha em volta do rival
  psgPulseHit: (x, y, dir, big, dmg) => {
    Effects.spawn('ring', { p: [x, y], r0: 120, r1: 14, w: 5, color: PSG_SCENT_RGB, life: 0.3 });
    Effects.spawn('psgTwinkle', { p: [x, y], n: 3, r: 14, spread: 40, life: 0.3 });
    psgWispAt(x, y, dir > 0 ? 180 : 0, 4, 90, 0.5);
    void big; void dmg;
  },
  // o fim de combo que marca: a explosão de pétalas
  psgPetalBurst: (x, y, dir, big, dmg) => {
    psgHitCore(x, y, dir, dmg, 1.15 + big * 0.2, big);
    Effects.spawn('psgBloom', { p: [x, y], r: 40, n: 5, life: 0.45 });
    psgPetalsAt(x, y, 14, dir > 0 ? -40 : -140, 460, 200, 5.5);
  },
});

// ---------- eventos das Três Notas ----------
const psgViewOf = (G, slot) => (G.views ? G.views[slot] : null);
const psgShoulderOf = (G, slot) => { const v = psgViewOf(G, slot), F = G.M && G.M.fighters[slot]; return v && v.S ? v.S.sh.slice() : F ? [F.x, F.y - 140] : [0, -140]; };
const PSG_PETAL_PITCH = [1, 1.26, 1.5];
Object.assign(FXP.events, {
  // uma pétala nova: a nota de vidro (sobe uma terça por casa), a flor no ombro e, na terceira, o acorde
  psgPetal(e, G) {
    const p = e.target >= 0 ? psgShoulderOf(G, e.target) : [e.px, e.py], n = e.n || 1;
    Effects.spawn('psgBloom', { p, r: 18 + n * 4, n: 3, life: 0.35, rot: -Math.PI / 2 });
    Effects.spawn('psgTwinkle', { p, n: 2, r: 10, spread: 24, life: 0.28 });
    if (e.renew) { Sound.sfx('psgGlass', 0.35, { pitch: 1.5 }); return; }
    Sound.sfx('psgGlass', 0.55 + n * 0.1, { pitch: PSG_PETAL_PITCH[clamp(n - 1, 0, 2)] });
    if (n >= 3) {
      Sound.sfx('psgChord', 0.8);
      const F = G.M.fighters[e.slot];
      Effects.spawn('ring', { p: [F.x, F.y - 100], r0: 20, r1: 110, w: 4, color: PSG_SCENT_RGB, life: 0.35 });
      psgTag(F.x, F.y - 230, 'TRÊS NOTAS', '#9ff2c8', 22);
    }
  },
  // o perfume se desfez: as pétalas caem do ombro do alvo
  psgExpire(e, G) {
    const p = e.target >= 0 ? psgShoulderOf(G, e.target) : null;
    if (p) psgPetalsAt(p[0], p[1], 3 * (e.n || 1), 90, 120, 120, 5);
    Sound.sfx('psgExpire', 0.6);
  },
  // o Convite pago: as três pétalas voltam para ela e a inspiração começa (o som de 16 quadros sai pelo mvfx do golpe)
  psgConvite(e, G) {
    const F = G.M.fighters[e.slot], p = e.tgt >= 0 ? psgShoulderOf(G, e.tgt) : [e.px, e.py];
    Effects.spawn('psgTrail', { x0: p[0], x1: F.x, life: 0.3 });
    psgTag(F.x, F.y - 230, 'CONVITE', '#9ff2c8', 22);
  },
  // o pulso saiu: acertou, foi defendido ou se perdeu
  psgPulse(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('ring', { p: [F.x, -8], r0: 30, r1: 360, w: 5, squash: 0.16, color: PSG_SCENT_RGB, life: 0.32 });
    if (e.r === 'miss') { psgTag(e.px, e.py - 40, e.why === 'air' ? 'NO AR' : e.why === 'behind' ? 'POR TRÁS' : e.why === 'inv' ? 'INTOCÁVEL' : 'LONGE', '#f6dcc8', 18); return; }
    if (e.r === 'blocked') psgTag(e.px, e.py - 60, 'DEFENDEU', '#f6dcc8', 18);
  },
  // o rival vem pelo chão até ela
  psgPull(e) {
    Effects.spawn('psgTrail', { x0: e.x0, x1: e.x1, life: 0.5 });
    Sound.sfx('psgPull', 0.7);
    psgTag(e.px, e.py - 80, 'VEM CÁ', '#9ff2c8', 20);
  },
});

// ---------- os golpes (mvfx) ----------
const psgHandOf = (view, front) => { const S = view && view.S; if (!S) return [0, -100]; return (front ? S.fistF || S.hF : S.fistB || S.hB).slice(); };
const psgFootOf = (view, front) => { const S = view && view.S; if (!S) return [0, -4]; return (front ? S.fF : S.fB).slice(); };
Object.assign(FXP.moves, {
  'frame.perseguida'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    // a mão acesa deixa um fio de perfume (fino, curto, some antes do próximo golpe)
    if (ex && ex.glow > 0.4 && t % 6 === 0) psgWispAt(view.S.hF[0], view.S.hF[1], -90, 1, 28, 0.35);
    // a entrada: as pétalas caem do telhado em volta dela
    if (F.anim === 'intro' && (F.af === 10 || F.af === 46)) { psgPetalsAt(F.x, F.y - 260, 10, 90, 80, 140, 5); Sound.sfx('psgGlass', 0.4, { pitch: F.af === 10 ? 1 : 1.5 }); }
    if (F.anim === 'victory' && F.af === 20) { Effects.spawn('psgBloom', { p: [F.x, F.y - 120], r: 60, n: 6, life: 0.6 }); Sound.sfx('psgChord', 0.6); }
  },
  'land.perseguida'(F, view, e) { if ((e && e.v) > 600) { psgPetalsAt(F.x, -6, 4, -90, 160, 140, 4); if (view.extra) view.extra.land(e.v); Sound.sfx('psgStep', clamp(e.v / 2400, 0.3, 0.7)); } },
  'jump.perseguida'(F) { psgPetalsAt(F.x, -6, 3, -90, 120, 160, 4); },
  'dash.perseguida'(F) { psgWispAt(F.x - F.face * 24, F.y - 60, F.face > 0 ? 180 : 0, 2, 50, 0.35); },
  psgStepFx(F, view) { const p = psgFootOf(view, true); psgPetalsAt(p[0], -6, 2, -90, 90, 120, 3.5); },
  psgPalmFx(F, view) { const h = psgHandOf(view, true); psgWispAt(h[0], h[1], F.face > 0 ? -20 : -160, 1, 30, 0.3); },
  psgAmberFx(F, view) { const h = psgHandOf(view, true); Effects.spawn('psgTwinkle', { p: h, n: 1, r: 10, life: 0.22 }); },
  psgVeilUpFx(F, view) { const h = psgHandOf(view, true); psgWispAt(h[0], h[1], -90, 2, 60, 0.4); },
  psgVeilFx(F, view) { const h = psgHandOf(view, true); psgArcAt(h[0] - F.face * 30, h[1] + 10, F.face, 60, -60, 50, 10, 0.18); },
  psgRushFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 4, alpha: 0.18 }); psgWispAt(F.x - F.face * 30, F.y - 80, F.face > 0 ? 180 : 0, 2, 50, 0.35); },
  psgScentFx(F, view) { const h = psgHandOf(view, true); psgWispAt(h[0], h[1], F.face > 0 ? -45 : -135, 2, 50, 0.4); },
  psgFountFx(F) { psgWispAt(F.x + F.face * 50, -10, -90, 4, 110, 0.45); Effects.spawn('ring', { p: [F.x + F.face * 50, -6], r0: 8, r1: 70, w: 3, squash: 0.3, color: PSG_SCENT_RGB, life: 0.24 }); },
  psgKickFx(F, view) { const p = psgFootOf(view, true); psgPetalsAt(p[0], p[1], 2, F.face > 0 ? -30 : -150, 140, 80, 4); },
  psgHemFx(F) { psgPetalsAt(F.x + F.face * 60, -6, 5, F.face > 0 ? -10 : -170, 220, 40, 4.5); },
  // o beijo: os lábios na palma e o sopro (a névoa curta que sai da boca)
  psgLipsFx(F, view) { const S = view && view.S; if (S) Effects.spawn('psgTwinkle', { p: [S.head[0] + F.face * 16, S.head[1] + 6], n: 1, r: 9, life: 0.22 }); },
  psgKissFx(F, view) { const S = view && view.S; if (S) psgWispAt(S.head[0] + F.face * 18, S.head[1] + 8, F.face > 0 ? 0 : 180, 2, 50, 0.35); },
  // o Fio de Seda: a linha reta do véu até a distância média (a ponta física do véu acompanha pelo canal aux)
  psgThreadFx(F, view) {
    const h = psgHandOf(view, true);
    Effects.spawn('psgThread', { follow: () => (view.S ? (view.S.fistF || view.S.hF).slice() : h), face: F.face, len: 216, life: 0.26 });
  },
  psgCloudFx(F) { Effects.spawn('psgPuff', { p: [F.x + F.face * 70, F.y - 100], r: 50, n: 7, life: 0.5 }); },
  // o Convite pago: a inspiração (o aro do preparo e a seta saem no desenho do gerente, sem depender de som)
  psgConviteFx(F, view) {
    const S = view && view.S;
    if (S) Effects.spawn('psgInhale', { follow: () => (view.S ? [view.S.head[0] + F.face * 14, view.S.head[1] + 8] : [F.x, F.y - 150]), face: F.face, life: PSG_FX_PREP / 60 });
  },
  psgInhaleFx(F, view) { const S = view && view.S; if (S) Effects.spawn('psgTwinkle', { p: [S.head[0], S.head[1] - 10], n: 2, r: 10, life: 0.25 }); },
  psgPulseFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 100], r0: 30, r1: 200, w: 4, color: PSG_SCENT_RGB, life: 0.26 }); Camera.shake(3, 0.12); },
  psgRiseFx(F, view) { const h = psgHandOf(view, true); psgArcAt(F.x, F.y - 140, F.face, 90, -170, -10, 14, 0.28); psgWispAt(h[0], h[1], -90, 2, 70, 0.4); },
  psgBackFx(F) { psgWispAt(F.x, F.y - 90, F.face > 0 ? 180 : 0, 3, 70, 0.4); Effects.spawn('speedlines', { dir: -F.face, life: 0.14, n: 4, alpha: 0.16 }); },
  psgSpinFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 70], r0: 30, r1: 90, w: 3, squash: 0.32, color: PSG_SILK_RGB, life: 0.24 }); },
  psgDiveFx(F, view) { const p = psgFootOf(view, true); psgWispAt(p[0], p[1], F.face > 0 ? -140 : -40, 2, 60, 0.4); },
  psgXCall(F, view) { const h = psgHandOf(view, true); Effects.spawn('psgBloom', { p: h, r: 40, n: 5, life: 0.45 }); psgPetalsAt(h[0], h[1], 10, -90, 300, 220, 5); },
  psgXBloomFx(F) { Effects.spawn('psgBloom', { p: [F.x + F.face * 60, F.y - 120], r: 50, n: 6, life: 0.5 }); },
});
// o fio de seda esticado (linha reta que ondula e estala na ponta)
FXD.psgThread = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), f = e.face || 1, L = (e.len || 220) * Ease.o(Math.min(1, k * 3)), pts = [];
    for (let i = 0; i <= 18; i++) { const v = i / 18; pts.push([x + f * v * L, y - v * 8 + Math.sin(v * 12 - age * 50) * 4 * v * (1 - k)]); }
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    ctx.strokeStyle = PSG_INK; ctx.lineWidth = 6; psgFxPoly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#a94c76'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,240,0.9)'; ctx.lineWidth = 1.2; ctx.stroke();
    const tip = pts[pts.length - 1];
    psgFxStar(ctx, tip[0], tip[1], 9 * (1 - k), age * 10);
  },
};
// a inspiração do Convite: o ar entra na boca em três fios que se fecham (16 quadros), legível sem som
FXD.psgInhale = {
  layer: 'front', life: 0.27,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = psgFxPos(e, env), f = e.face || 1;
    ctx.lineCap = 'round';
    const base = f > 0 ? 0 : Math.PI;
    for (let i = 0; i < 3; i++) {
      const r = lerp(70, 8, k * k) + i * 10, a0 = (i - 1) * 0.35;
      ctx.strokeStyle = `rgba(${PSG_SCENT_RGB},${0.3 + 0.6 * k})`; ctx.lineWidth = 2 - i * 0.4;
      ctx.beginPath(); ctx.arc(x, y, r, base + a0 - 0.5, base + a0 + 0.5); ctx.stroke();
    }
  },
};
