// Mei: efeitos de palco (só apresentação). Seda marfim que risca o ar em meia-lua, papel dourado e vermelho que cai
// como chuva de teatro, o anel de bronze do gongo, a batida da matraca de madeira (a face azul), o lampejo da máscara
// que surge e o pó do tablado. Os eventos da simulação (escolha, revelação, leque aberto de novo) ganham som e forma.
'use strict';

const blnK4 = () => typeof Kairos !== 'undefined' && !!Kairos.gl;
const BLN_GOLD = '244,195,90', BLN_SILK = '255,240,220', BLN_RED = '207,52,63', BLN_BLUE = '40,124,194', BLN_AQUA = '112,222,205', BLN_JADE = '49,143,139';
const BLN_GOLD_ARR = [244, 195, 90], BLN_SILK_ARR = [255, 240, 220];
const BLN_PAPER = ['#f4c35a', '#cf343f', '#fff0dc', '#ab6b36'];
const BLN_PAPER_3D = ['#f4c35a', '#cf343f', '#fff0dc'];

Object.assign(MVFX_SFX, {
  blnGesture: ['blnSilk', 0.3], blnVeil: ['blnFan', 0.45], blnPalmRed: ['blnSilk', 0.4], blnPalmBlue: ['blnSilk', 0.5],
  blnTread: ['blnHeel', 0.32], blnComboPhrase: ['blnSilk', 0.45],
});
Object.assign(ELEMENT_SFX, { blnHeavy: 'blnGong', blnBlue: 'blnWood', blnFinal: 'blnAplauso' });

// ---------- peças de efeito ----------
// a seda risca o ar: meia-lua afinando nas pontas, marfim com a borda dourada
FXD.blnRibbon = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, R = (e.r || 60) * (0.7 + 0.4 * Ease.o(Math.min(1, k * 2)));
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 50) * DEG, sweep = Math.min(1, k * 1.8);
    const outer = [], inner = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14 * sweep, a = lerp(a0, a1, v), w = (e.w || 16) * Math.sin(Math.PI * (i / 14)) * (1 - k * 0.7);
      outer.push([x + Math.cos(a) * (R + w) * f, y + Math.sin(a) * (R + w)]);
      inner.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = `rgba(${e.rgb || BLN_SILK},0.85)`; ctx.fill();
    ctx.strokeStyle = 'rgba(19,13,28,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = `rgba(${BLN_GOLD},0.95)`; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; poly(ctx, outer.slice(2, 13)); ctx.stroke();
  },
};
// o papel de teatro: quadradinhos dourados e vermelhos que voam e descem girando
FXD.blnPaper = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, g = e.grav || 520;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 140)) * DEG, sp = (e.speed || 360) * (0.3 + rr() * 0.7);
      const drag = 1 / (1 + age * 2.4), x = e.x + Math.cos(a) * sp * age * drag + Math.sin(age * 6 + i) * 8, y = e.y + Math.sin(a) * sp * age * drag + g * age * age * 0.5;
      if (y > -2) continue;
      const sz = (e.size || 4) * (0.6 + rr() * 0.8), rot = age * (4 + rr() * 6) + i;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, Math.abs(Math.cos(rot * 1.3)) * 0.8 + 0.2);
      ctx.globalAlpha = Math.min(1, (e.life - age) * 3);
      ctx.fillStyle = BLN_PAPER[(i + (e.tone || 0)) % BLN_PAPER.length]; ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
  },
};
// o gongo: anéis de bronze achatados que vibram e somem
FXD.blnGongRing = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 50) * (0.4 + Ease.o(k) * 1.1);
    for (let i = 0; i < 3; i++) {
      const r = R * (1 - i * 0.18), wob = 1 + Math.sin(age * 90 + i) * 0.03 * (1 - k);
      ctx.strokeStyle = `rgba(${e.rgb || BLN_GOLD},${(0.9 - i * 0.25) * (1 - k)})`; ctx.lineWidth = (e.w || 5) * (1 - k * 0.6) * (1 - i * 0.25);
      ctx.beginPath(); ctx.ellipse(x, y, r * wob, r * 0.55 * wob, e.rot || 0, 0, TAU); ctx.stroke();
    }
  },
};
// a matraca de madeira (a face azul): duas tábuas que batem e as linhas secas do estalo
FXD.blnClack = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = e.r || 26, shut = Math.min(1, k * 4);
    ctx.globalAlpha = 1 - k;
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(x + s * r * 0.5 * (1 - shut), y); ctx.rotate(s * (0.5 - shut * 0.4));
      ctx.fillStyle = '#6a4424'; ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 1.6;
      ctx.fillRect(-4, -r, 8, r * 1.6); ctx.strokeRect(-4, -r, 8, r * 1.6);
      ctx.restore();
    }
    ctx.strokeStyle = `rgba(${BLN_AQUA},${1 - k})`; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, L0 = r * (0.9 + k * 0.5), L1 = r * (1.3 + k); poly(ctx, [[x + Math.cos(a) * L0, y + Math.sin(a) * L0], [x + Math.cos(a) * L1, y + Math.sin(a) * L1]]); ctx.stroke(); }
  },
};
// o lampejo da máscara: o contorno do rosto pintado cresce e some sobre a cabeça
FXD.blnFaceFlash = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), M = BLN_MASKS[e.face] || BLN_MASKS.red, s = 1 + Ease.o(k) * 1.6;
    ctx.globalAlpha = (1 - k) * 0.85;
    ctx.fillStyle = M.base; ctx.beginPath(); ctx.ellipse(x, y, 16 * s, 20 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#130d1c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = M.paint; ctx.lineWidth = 2.4;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * 6 * s, y - 3 * s, 4 * s, 2.4 * s, d * 0.4, 0, TAU); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y + 6 * s, 6 * s, e.face === 'blue' ? 3.4 : 0.3, e.face === 'blue' ? 6 : Math.PI - 0.3); ctx.stroke();
  },
};
// o pó do tablado (pisão, pouso, varrida)
FXD.blnDust = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed);
    for (let i = 0; i < (e.n || 6); i++) {
      const dx = (rr() - 0.5) * 2 * (e.w || 40) * (0.4 + k), r = (3 + rr() * 5) * (1 + k * 1.6);
      ctx.fillStyle = `rgba(214,168,168,${0.45 * (1 - k)})`; circle(ctx, e.x + dx, -3 - k * 14 * rr(), r); ctx.fill();
    }
  },
};
FXD.blnTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 20}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#130d1c'; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#fff0dc'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function blnTag(x, y, text, color, size = 20) {
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'blnTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('blnTag', { p: [x, y - near.length * 22], text, color, size, life: 0.9 });
}
function blnPaper(x, y, n, dir = -90, speed = 360, spread = 140, size = 4, tone = 0) {
  Effects.spawn('blnPaper', { x, y, n, dir, speed, spread, size, tone, life: 1.2 });
  // o papel em 3D: 'feather' é a folha fina e curva do motor (não existe tipo 'paper': viraria pedra); sem o marrom,
  // vida curta e gravidade baixa, para planar e sumir antes de chegar ao chão
  if (blnK4() && n >= 12) Kairos.debris('feather', x, y, Math.round(n * 0.25), { dir, spread, speed, size: 6, life: 0.9, grav: 520, colors: BLN_PAPER_3D, z: 20, vz: 60 });
}
const blnRibbonAt = (x, y, dir, r, a0, a1, w, life = 0.26, rgb) => Effects.spawn('blnRibbon', { p: [x, y], r, face: dir, a0, a1, w, life, rgb });
const blnDust = (x, w = 40, n = 6) => Effects.spawn('blnDust', { x, w, n, life: 0.5 });

// ---------- impactos ----------
function blnHitCore(x, y, dir, dmg, s, big, rgb) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.15) * s, color: rgb || BLN_GOLD, spikeColor: BLN_SILK, spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  Particles.burst(PT.SPARK, x, y, 4 + Math.round(dmg / 15), { dir: dir > 0 ? -20 : -160, spread: 90, speed: 360 + dmg * 2, size: 2.2, life: 0.3, drag: 3, rgb: BLN_GOLD_ARR });
  if (big >= 2) {
    if (blnK4()) { Kairos.impactFrame(2, { ink: [19, 13, 28], paper: [255, 240, 220] }); Kairos.shot('slam', { dir }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 6, color: rgb || BLN_GOLD, life: 0.26 });
    Camera.shake(12, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // a palma: o estalo curto e dois papéis
  blnHand: (x, y, dir, big, dmg) => { blnHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big); blnPaper(x, y, 4, dir > 0 ? -40 : -140, 260, 80, 3.4); },
  // a manga: a seda risca a meia-lua em volta do impacto
  blnSleeve: (x, y, dir, big, dmg) => {
    blnHitCore(x, y, dir, dmg, 1 + big * 0.2, big, BLN_SILK);
    blnRibbonAt(x - dir * 40, y, dir, 50 + dmg * 0.3, -60, 60, 14 + dmg * 0.08);
    blnPaper(x, y, 5, dir > 0 ? -50 : -130, 300, 90, 3.6, 1);
  },
  // o pé de sola branca: o arco de baixo e o pó do tablado
  blnFoot: (x, y, dir, big, dmg) => {
    blnHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    blnRibbonAt(x - dir * 50, y - 4, dir, 56, 80, -30, 12 + dmg * 0.08, 0.22, BLN_GOLD);
    if (y > -70) blnDust(x, 50, 6);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  // o golpe pesado: o gongo de bronze vibra
  blnHeavy: (x, y, dir, big, dmg) => {
    blnHitCore(x, y, dir, dmg, 1.25 + big * 0.2, big);
    Effects.spawn('blnGongRing', { p: [x, y], r: 44 + dmg * 0.4, w: 6, rot: dir * 0.2, life: 0.45 });
    blnPaper(x, y, 8, dir > 0 ? -45 : -135, 380, 110, 4.2);
    Camera.shake(4 + big * 2, 0.18);
  },
  // o dourado: o leque de luz abre atrás do toque
  blnGold: (x, y, dir, big, dmg) => {
    blnHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    blnRibbonAt(x - dir * 30, y, dir, 46 + dmg * 0.3, -95, 95, 20, 0.3, BLN_GOLD);
    if (blnK4() && big) Kairos.bloom(0.3, 0.25);
  },
  // a face azul: a matraca bate, a tinta azul respinga e o rival cai
  blnBlue: (x, y, dir, big, dmg) => {
    blnHitCore(x, y, dir, dmg, 1.35, Math.max(big, 1), BLN_BLUE);
    Effects.spawn('blnClack', { p: [x, y - 10], r: 24 + dmg * 0.1, life: 0.2 });
    Effects.spawn('blnGongRing', { p: [x, y], r: 60, w: 5, rgb: BLN_AQUA, life: 0.4 });
    blnPaper(x, y, 10, dir > 0 ? -50 : -130, 420, 120, 4.4, 2);
    Camera.shake(7, 0.22);
    if (blnK4()) Kairos.shot('bump', { dir });
  },
  // o segundo gongo do supremo: o anel jade
  blnJade: (x, y, dir, big, dmg) => {
    blnHitCore(x, y, dir, dmg, 1.4, 1, BLN_JADE);
    Effects.spawn('blnGongRing', { p: [x, y], r: 80, w: 7, rgb: BLN_AQUA, life: 0.5 });
    blnRibbonAt(x, y, dir, 70, -120, 120, 22, 0.34, BLN_AQUA);
    Camera.shake(9, 0.25);
  },
  // o aplauso final: o papel inteiro do teatro cai sobre o rival
  blnFinal: (x, y, dir, big, dmg) => {
    blnHitCore(x, y, dir, dmg, 2.2, 2, BLN_RED);
    if (blnK4()) { Kairos.impactFrame(3, { ink: [19, 13, 28], paper: [255, 240, 220] }); Kairos.shot('final', { dir }); Kairos.bloom(0.6, 0.5); }
    ScreenFX.doFlash(0.3, BLN_SILK);
    Effects.spawn('blnGongRing', { p: [x, y], r: 140, w: 10, life: 0.7 });
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 420, w: 12, color: BLN_GOLD, life: 0.45 });
    blnPaper(x, y - 200, 40, 90, 200, 300, 5, 0);
    blnPaper(x, y, 24, -90, 700, 160, 5, 1);
    Camera.shake(18, 0.45);
  },
});

// ---------- eventos da simulação ----------
const blnViewOf = (G, slot) => G.views && G.views[slot];
const blnHeadOf = (G, F) => { const v = blnViewOf(G, F.slot); return v && v.S ? v.S.head.slice() : [F.x, F.y - 170]; };
Object.assign(FXP.events, {
  // a escolha (segunda entrada aceita): a matraca seca e o leque fecha no HUD
  blnChoice(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    const h = blnHeadOf(G, F);
    Sound.sfx('blnWood', 0.55, { pitch: 1.2 });
    Effects.spawn('blnClack', { p: [h[0] - F.face * 26, h[1] + 20], r: 14, life: 0.16 });
  },
  // a revelação no quadro 9: o rosto novo surge atrás da manga que cai
  blnReveal(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    const h = blnHeadOf(G, F), blue = !!e.blue;
    Effects.spawn('blnFaceFlash', { p: h, face: blue ? 'blue' : 'red', life: 0.4 });
    // o truque: a máscara velha (o sorriso) voa de lado quando o rosto azul aparece
    if (blue && typeof blnPeelAt === 'function') blnPeelAt(blnViewOf(G, F.slot), F, 'red');
    blnPaper(h[0], h[1], blue ? 8 : 5, -90, 240, 200, 3.4, blue ? 2 : 0);
    Sound.sfx('blnMask', 0.7, { pitch: blue ? 0.9 : 1.1 }); Sound.sfx(blue ? 'blnWood' : 'blnGong', blue ? 0.8 : 0.5, { pitch: blue ? 0.9 : 1.25 });
    blnTag(F.x, F.y - 230, blue ? 'ROSTO AZUL' : 'SORRISO', blue ? '#70decd' : '#ff8a8a', 20);
    if (blue && blnK4()) Kairos.grade({ sat: 0.9, tint: [0.92, 0.98, 1.12], contrast: 1.06 }, 0.4, 0.3);
  },
  // a troca voltou: o leque abre (um acorde curto e o papel gira em volta das mãos)
  blnReady(e, G) {
    const F = G.M.fighters[e.slot];
    if (!F) return;
    const v = blnViewOf(G, F.slot), p = v && v.S ? v.S.hF.slice() : [F.x, F.y - 100];
    Sound.sfx('blnFan', 0.4, { pitch: 1.1 });
    blnPaper(p[0], p[1], 6, -90, 180, 220, 3, 0);
    if (v && v.extra) v.extra.flick(0.6);
    // a troca voltou: o leque abre sobre a mão e o rosto azul (se ainda estiver) voa embora
    if (typeof blnFanAt === 'function') { blnFanAt(v, F); blnPeelAt(v, F, 'blue'); }
  },
});

// ---------- movimento e gestos ----------
const blnJ = (view, j) => (view && view.S && view.S[j] ? view.S[j].slice() : [0, -100]);
// o estilo do gesto do golpe atual: o impacto diz o estilo, o segmento diz o lado, a altura diz a varrida
function blnGestureOf(F) {
  const mv = F && F.mv ? moveOf(F) : null, h = mv && mv.hits && mv.hits[0];
  if (!h) return { style: 'hand', back: false, sweep: 0 };
  const style = (h.fx || 'blnHand').slice(3).toLowerCase(), seg = JSON.stringify(h.seg || []);
  return { style, back: seg.includes('eB') && !seg.includes('eF') || seg.includes('kB') && !seg.includes('kF'), sweep: h.h === 'high' ? -0.8 : h.h === 'low' ? 0.9 : 0 };
}
Object.assign(FXP.moves, {
  'frame.bianlian'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    // corrida de palco: passos curtos que levantam o pó do tablado
    if (F.st === 'run' && t % 12 === 0) blnDust(view.S.fB[0], 22, 3);
    // a entrada: a manga cobre e descobre o rosto marfim, o papel cai da coxia
    if (F.anim === 'intro' && F.af === 4) { blnPaper(F.x, F.y - 320, 16, 90, 120, 200, 4); Sound.sfx('blnFlute', 0.6); }
    if (F.anim === 'intro' && F.af === 40) { Effects.spawn('blnFaceFlash', { p: blnJ(view, 'head'), face: 'red', life: 0.4 }); Sound.sfx('blnGong', 0.5, { pitch: 1.3 }); }
    // a vitória: cada vez que a cabeça sobe, uma máscara nova (um lampejo e o papel)
    if (F.anim === 'victory' && F.af % 42 === 1) { Effects.spawn('blnFaceFlash', { p: blnJ(view, 'head'), face: blnViewFace(F), life: 0.35 }); Sound.sfx('blnFan', 0.4, { pitch: 1 + (F.af % 5) * 0.05 }); }
    if (F.anim === 'victory' && F.af === 20) { blnPaper(F.x, F.y - 300, 22, 90, 140, 240, 4.4); Sound.sfx('blnBow', 0.5); }
    if (F.anim === 'timeLose' && F.af === 10) Sound.sfx('blnHush', 0.5);
    if (F.anim && F.anim.startsWith('fid.') && F.af === 6 && ex) ex.flick(0.3, F.anim === 'fid.blnCap');
    if (typeof blnComboFrame === 'function') blnComboFrame(F, view);
    if (typeof blnStageFrame === 'function') blnStageFrame(F, view);
  },
  'land.bianlian'(F, view, e) {
    const v = (e && e.v) || 0;
    if (v > 500) { blnDust(F.x, 30 + v * 0.01, 5); if (view && view.extra) view.extra.land(v); Sound.sfx('blnHeel', clamp(v / 2600, 0.2, 0.55)); }
  },
  'jump.bianlian'(F, view) { blnDust(F.x, 26, 4); if (view && view.extra) view.extra.flick(0.4, true); },
  'dash.bianlian'(F) { blnDust(F.x - F.face * 20, 30, 5); Sound.sfx('blnSilk', 0.3, { pitch: 1.2 }); },
  // o gesto do golpe: a manga estala e risca a meia-lua (de trás quando o braço é o de trás). O motor não repassa as
  // opções do evento: o estilo, o lado e a altura saem do próprio golpe
  blnGesture(F, view) {
    const g = blnGestureOf(F), ex = view && view.extra;
    const h = blnJ(view, g.back ? (g.style === 'foot' ? 'fB' : 'hB') : g.style === 'foot' ? 'fF' : 'hF');
    if (ex) ex.flick(g.style === 'heavy' ? 1 : g.style === 'foot' ? 0.4 : 0.75, g.back);
    const a0 = -60 + g.sweep * 40, a1 = 40 + g.sweep * 40;
    blnRibbonAt(h[0] - F.face * 28, h[1], F.face, g.style === 'heavy' ? 54 : 40, a0, a1, g.style === 'heavy' ? 16 : 11, 0.2, g.style === 'gold' ? BLN_GOLD : g.style === 'blue' ? BLN_AQUA : BLN_SILK);
    if (g.style === 'foot') blnDust(F.x + F.face * 30, 24, 3);
  },
  // o véu sobe: a seda brilha diante do rosto
  blnVeil(F, view) {
    const h = blnJ(view, 'head');
    Effects.spawn('blnRibbon', { p: [h[0] - F.face * 10, h[1] + 14], r: 26, face: F.face, a0: 120, a1: -60, w: 10, life: 0.22 });
  },
  // as palmas: vermelha seca, azul com a tinta que pinga
  blnPalmRed(F, view) { const h = blnJ(view, 'hF'); Effects.spawn('blnGongRing', { p: h, r: 16, w: 3, rgb: BLN_RED, life: 0.25 }); },
  blnPalmBlue(F, view) {
    const h = blnJ(view, 'hF');
    Effects.spawn('blnGongRing', { p: h, r: 22, w: 4, rgb: BLN_AQUA, life: 0.3 });
    Particles.burst(PT.SPARK, h[0], h[1], 6, { dir: 90, spread: 60, speed: 160, size: 2.4, life: 0.5, drag: 1, grav: 900, rgb: [40, 124, 194] });
  },
  // o passo de palco: a sola alta bate o tablado
  blnTread(F, view) { const p = blnJ(view, 'fB'); blnDust(p[0], 24, 4); },
});
