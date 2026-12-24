// Bento: impactos, efeitos dos golpes, eventos da pegada e o rastro do remo. Linguagem: ÁGUA DO CANAL (gotas gordas de
// contorno de tinta com miolo azul-claro e o ponto de luz, que caem e abrem um anel achatado nas tábuas), o LEQUE DA PÁ
// (a lâmina de água que a pá levanta, em meia-lua, com a espuma na borda), a MADEIRA MOLHADA (o "toc" de tábua: uma
// estrela de quatro raios largos e lascas claras compridas) e o FERRO DO ANEL (o tinido: o aro que pisca e a cruz curta
// de faísca fria). Nada de brilho mágico: tudo é água, madeira, corda e ferro. As peças dos combos ficam em
// fx/bento-combo.js; a travessia do supremo em fx/bento-cine.js.
'use strict';

const bntK4 = () => typeof Kairos !== 'undefined' && !!Kairos.gl;
const BNT_WATER = '157,214,235', BNT_FOAM = '234,247,251', BNT_DEEP = '47,111,140', BNT_WOOD = '215,163,102', BNT_IRON = '169,211,222';
const BNT_WATER_ARR = [157, 214, 235], BNT_FOAM_ARR = [234, 247, 251], BNT_SPRAY_COLORS = [0x9dd6eb, 0x2f6f8c, 0xeaf7fb];

Object.assign(MVFX_SFX, {
  bntPunchFx: ['bntSwish', 0.22], bntKickFx: ['bntSwish', 0.32], bntStepFx: ['bntStep', 0.4], bntSweepFx: ['bntSplash', 0.28], bntCoatFx: ['bntCoat', 0.35],
  bntPushFx: ['bntSwish', 0.4], bntRopeFx: ['bntRope', 0.5], bntHoistFx: ['bntSwish', 0.5], bntPlantFx: ['bntPlant', 0.45], bntPaddleFx: ['bntWet', 0.4],
  bntRingFx: ['bntTap', 0.3], bntArcFx: ['bntSwish', 0.6], bntSpinFx: ['bntRingFlip', 0.55], bntDiveFx: ['bntSwish', 0.5], bntCallFx: ['bntGourd', 0.8],
  bntTouchFx: ['bntXRow', 0.5], bntRushFx: ['bntStep', 0.6], bntSoundFx: ['bntPlant', 0.7],
});
Object.assign(ELEMENT_SFX, { bntPaddleHit: 'bntSplash', bntSplashHit: 'bntSplash', bntSweepHit: 'bntSplash', bntXFinal: 'bntXWave' });

// ---------- peças de efeito ----------
// uma gota gorda: lágrima com contorno de tinta, miolo de água e o ponto de luz (a ponta aponta para trás do movimento)
function bntDrop(ctx, x, y, r, vx, vy, a = 1) {
  const ang = Math.atan2(vy, vx), L = r * (1.4 + Math.min(1.6, Math.hypot(vx, vy) / 500));
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(-r * 0.2, -r, r * 0.6, -r * 0.75); ctx.arc(r * 0.6, 0, r * 0.75, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-r * 0.2, r, -L, 0);
  ctx.closePath();
  ctx.fillStyle = `rgba(${BNT_WATER},${0.92 * a})`; ctx.fill();
  ctx.strokeStyle = `rgba(16,22,26,${0.85 * a})`; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = `rgba(${BNT_FOAM},${a})`; circle(ctx, r * 0.6, -r * 0.3, r * 0.28); ctx.fill();
  ctx.restore();
}
// o respingo: gotas que voam, caem e abrem um anel achatado onde tocam as tábuas
FXD.bntSpray = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 10, g = e.grav || 1500;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 120)) * DEG, sp = (e.speed || 420) * (0.35 + rr() * 0.65);
      const r = (e.size || 4) * (0.6 + rr() * 0.8), vx = Math.cos(a) * sp, vy0 = Math.sin(a) * sp, delay = rr() * 0.05;
      const t = Math.max(0, age - delay), y0 = e.y;
      // quando a gota chega no chão (y = −1): resolve vy0·t + g·t²/2 = −1 − y0
      const c = -1 - y0, disc = vy0 * vy0 + 2 * g * c, tHit = disc > 0 ? (-vy0 + Math.sqrt(disc)) / g : 9;
      if (t < tHit) {
        const x = e.x + vx * t, y = y0 + vy0 * t + g * t * t / 2;
        bntDrop(ctx, x, y, r, vx, vy0 + g * t, t < 0.02 ? t / 0.02 : 1);
      } else if (t - tHit < 0.3) {
        const k = (t - tHit) / 0.3, x = e.x + vx * tHit;
        ctx.strokeStyle = `rgba(${BNT_WATER},${0.7 * (1 - k)})`; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(x, -1, r * (1 + k * 3), r * (0.3 + k * 0.6), 0, 0, TAU); ctx.stroke();
      }
    }
  },
};
// o leque da pá: a lâmina de água em meia-lua que abre para a frente e se desfaz em gotas
FXD.bntFan = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, R = (e.r || 70) * (0.55 + 0.6 * Ease.o(Math.min(1, k * 2.2)));
    const a0 = (e.a0 !== undefined ? e.a0 : -60) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, rr = rng(e.seed);
    const outer = [], inner = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16, a = lerp(a0, a1, v), wob = 1 + (rr() - 0.5) * 0.16, w = (e.w || 22) * Math.sin(Math.PI * v) * (1 - k * 0.6);
      outer.push([x + Math.cos(a) * (R + w) * f * wob, y + Math.sin(a) * (R + w) * wob]);
      inner.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    const g = ctx.createRadialGradient(x, y, R * 0.6, x, y, R + (e.w || 22));
    g.addColorStop(0, `rgba(${BNT_DEEP},0.75)`); g.addColorStop(0.55, `rgba(${BNT_WATER},0.85)`); g.addColorStop(1, `rgba(${BNT_FOAM},0.95)`);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(16,22,26,0.85)'; ctx.lineWidth = 1.8; ctx.stroke();
    // a espuma na borda (pontilhada) e os dedos de água que se soltam
    ctx.strokeStyle = `rgba(${BNT_FOAM},0.95)`; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; poly(ctx, outer.slice(3, 14)); ctx.stroke();
    for (let i = 2; i < 15; i += 3) {
      const p = outer[i], a = lerp(a0, a1, i / 16), L = 10 + 26 * k;
      bntDrop(ctx, p[0] + Math.cos(a) * L * f, p[1] + Math.sin(a) * L + 60 * k * k, 2.6 + rr() * 1.8, Math.cos(a) * f * 300, Math.sin(a) * 300, 1 - k);
    }
  },
};
// os anéis achatados na água das tábuas (esteira, pouso, pisão)
FXD.bntRipple = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 2;
    for (let i = 0; i < n; i++) {
      const u = clamp(k * 1.2 - i * 0.18, 0, 1);
      if (u <= 0) continue;
      ctx.strokeStyle = `rgba(${BNT_WATER},${0.75 * (1 - u)})`; ctx.lineWidth = 2 - u;
      ctx.beginPath(); ctx.ellipse(e.x, -1, (e.r || 40) * (0.3 + u), (e.r || 40) * (0.08 + u * 0.14), 0, 0, TAU); ctx.stroke();
    }
  },
};
// o "toc" da madeira: estrela de quatro raios largos (tábua) com miolo creme e o eco curto
FXD.bntClack = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 30) * (0.7 + 0.5 * Ease.o(Math.min(1, k * 3))), rot = (e.rot || 0) * DEG;
    ctx.globalAlpha = 1 - k * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, L = R * (i % 2 ? 0.7 : 1.15), w = R * 0.24;
      const pts = [[0, -w], [L * 0.75, -w * 0.7], [L, 0], [L * 0.75, w * 0.7], [0, w]].map(([px, py]) => [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]);
      poly(ctx, pts); ctx.closePath();
      ctx.fillStyle = 'rgba(255,236,206,0.97)'; ctx.fill(); ctx.strokeStyle = '#10161a'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.fillStyle = `rgba(${BNT_WOOD},1)`; circle(ctx, 0, 0, R * 0.26); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = `rgba(255,236,206,${0.6 * (1 - k)})`; ctx.lineWidth = 2; circle(ctx, x, y, R * (1 + k * 0.8)); ctx.stroke();
  },
};
// lascas claras de madeira: compridas, giram e caem
FXD.bntChips = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 6;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 150)) * DEG, sp = (e.speed || 380) * (0.4 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1400 * age * age), L = (e.size || 6) * (0.8 + rr() * 0.8);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rr() * TAU + age * (rr() - 0.5) * 22);
      poly(ctx, [[-L, -L * 0.18], [L, -L * 0.08], [L * 0.9, L * 0.16], [-L * 0.8, L * 0.2]]); ctx.closePath();
      ctx.fillStyle = i % 3 ? '#d7a366' : '#f0c98f'; ctx.fill(); ctx.strokeStyle = '#10161a'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
  },
};
// o tinido do anel de ferro: o aro que pisca e quatro brilhos frios em volta (por fora do aro, nunca uma mira)
FXD.bntTing = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r0 = e.r || 12, R = r0 * (1 + k * 0.9);
    ctx.globalAlpha = (1 - k) * (1 - k);
    ctx.strokeStyle = `rgba(${BNT_IRON},1)`; ctx.lineWidth = 2.4 * (1 - k * 0.6); circle(ctx, x, y, R); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate((e.rot || 0.4) + k * 0.6);
    ctx.fillStyle = 'rgba(230,248,255,0.95)';
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + (i % 2) * 0.25, d = R * (1.25 + k * 0.5), L = r0 * (i % 2 ? 0.45 : 0.7) * (1 - k * 0.5), w = L * 0.28;
      ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(a);
      poly(ctx, [[-L, 0], [0, -w], [L, 0], [0, w]]); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
};
// o arco do remo: a esteira de água que a ponta deixa (miolo azul, borda de espuma, tinta por fora) — no lado do golpe
FXD.bntArc = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 80, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -80) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 30) * DEG, u = Ease.o(Math.min(1, k * 2.8));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    const W = (e.w || 18) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = e.iron ? `rgba(${BNT_IRON},0.7)` : `rgba(${BNT_WATER},0.78)`; ctx.fill();
    ctx.strokeStyle = 'rgba(16,22,26,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = `rgba(${BNT_FOAM},0.95)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, outer.slice(4)); ctx.stroke();
    if (!e.iron) {
      const tip = outer[outer.length - 1], rr = rng(e.seed);
      for (let i = 0; i < 3; i++) bntDrop(ctx, tip[0] + (rr() - 0.5) * 14, tip[1] + i * 7 + k * 30, 2.2 + rr(), Math.cos(end + 1.4) * f * 200, 260, 1 - k);
    }
  },
};
// texto no mundo (TROCA DE MÃO, PEGO NO GIRO, PÁ, CABO)
FXD.bntTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 20}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#10161a'; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#eaf7fb'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function bntTag(x, y, text, color, size = 20) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'bntTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('bntTag', { p: [x, y - near.length * 22], text, color, size, life: 0.9 });
}
function bntSpray(x, y, n, dir = -90, speed = 420, spread = 120, size = 4) {
  Effects.spawn('bntSpray', { x, y, n, dir, speed, spread, size, life: 0.9 });
  Particles.burst(PT.SPARK, x, y, Math.max(2, Math.round(n * 0.4)), { dir, spread: spread + 20, speed: speed * 1.1, size: 2.4, life: 0.35, drag: 2, grav: 1100, rgb: BNT_FOAM_ARR });
  if (bntK4() && n >= 10) Kairos.debris('drop', x, y, Math.round(n * 0.4), { dir, spread: spread + 30, speed: speed * 1.1, size: 6, life: 1.2, colors: BNT_SPRAY_COLORS, z: 24, vz: 80 });
}
const bntRipple = (x, r = 40, n = 2, life = 0.7) => Effects.spawn('bntRipple', { x, r, n, life });
const bntChips = (x, y, n, dir = -90, speed = 380, size = 6) => Effects.spawn('bntChips', { x, y, n, dir, spread: 150, speed, size, life: 0.7 });
const bntArcAt = (x, y, dir, r, a0, a1, w, life = 0.24, iron = false) => Effects.spawn('bntArc', { p: [x, y], r, face: dir, a0, a1, w, life, iron });

// ---------- impactos ----------
// o núcleo de todo acerto do Bento: o clarão na cor da água, o toc da madeira e as gotas (a pele e o remo vêm molhados)
function bntHitCore(x, y, dir, dmg, s, big, wood = 1) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color: BNT_WATER, spikeColor: BNT_FOAM, spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  if (wood) Effects.spawn('bntClack', { p: [x, y], r: (22 + dmg * 0.24) * s, rot: dir > 0 ? 18 : -18, life: 0.15 + big * 0.03 });
  bntSpray(x, y, Math.round(4 + dmg / 10), dir > 0 ? -35 : -145, 360 + dmg * 3, 110, 3.4 + s * 0.6);
  if (big >= 2) {
    if (bntK4()) { Kairos.impactFrame(2, { ink: [16, 22, 26], paper: [214, 240, 250] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 20, r: 320, life: 0.32 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 6, color: BNT_WATER, life: 0.26 });
    Camera.shake(12, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // a mão molhada do barqueiro: o risco curto do soco e o respingo
  bntFistHit: (x, y, dir, big, dmg) => {
    bntHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big, 0);
    Effects.spawn('impact', { p: [x, y], size: 16 + dmg * 0.2, color: BNT_FOAM, spikes: 5, life: 0.12 });
    bntArcAt(x - dir * 44, y + 6, dir, 46, 40, -24, 11 + dmg * 0.08, 0.17);
  },
  // o pé de convés: a sola espirra a água das tábuas e o arco sobe de baixo
  bntKickHit: (x, y, dir, big, dmg) => {
    bntHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big, 0);
    bntArcAt(x - dir * 56, y - 4, dir, 60, 80, -30, 14 + dmg * 0.08);
    if (y > -60) bntRipple(x, 50, 2);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  // o rasteiro: a água corre rente às tábuas, a esteira abre
  bntSweepHit: (x, y, dir, big, dmg) => {
    bntHitCore(x, y, dir, dmg, 1, big, 0);
    bntSpray(x, -4, 10, dir > 0 ? -25 : -155, 380, 40, 3.6);
    bntRipple(x, 70, 3, 0.8);
  },
  // o cabo de madeira: o toc grosso, as lascas e o tranco
  bntWoodHit: (x, y, dir, big, dmg) => {
    bntHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big, 1);
    bntChips(x, y, 4 + Math.round(dmg / 20), dir > 0 ? -40 : -140, 360 + dmg * 2, 6);
    Camera.shake(3 + big * 2, 0.14);
  },
  // a pá molhada: o toc grave, o leque de água para a frente e as gotas que chovem
  bntPaddleHit: (x, y, dir, big, dmg) => {
    bntHitCore(x, y, dir, dmg, 1.3 + big * 0.25, big, 1);
    Effects.spawn('bntFan', { p: [x - dir * 30, y], face: dir, r: 62 + dmg * 0.4, a0: -70, a1: 50, w: 24, life: 0.34 });
    bntSpray(x, y - 10, 14, dir > 0 ? -55 : -125, 520, 90, 4.6);
    Camera.shake(4 + big * 2, 0.18);
    if (bntK4() && big) Kairos.wave(x, y, { amp: 14, r: 240, life: 0.3 });
  },
  // o anel de ferro: o tinido, a faísca fria e duas gotas
  bntRingHit: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 20 + dmg * 0.18, color: BNT_IRON, spikeColor: '240,250,255', spikes: 5, dir: dir > 0 ? 0 : 180, spread: 120 });
    Effects.spawn('bntTing', { p: [x, y], r: 12 + dmg * 0.12, life: 0.2 });
    Particles.burst(PT.SPARK, x, y, 6, { dir: dir > 0 ? -20 : -160, spread: 80, speed: 460, size: 2.2, life: 0.25, drag: 3, rgb: [220, 240, 248] });
    bntSpray(x, y, 4, dir > 0 ? -40 : -140, 320, 90, 3);
    bntArcAt(x - dir * 36, y, dir, 40, 30, -20, 10, 0.16, true);
  },
  // o toque de proa do supremo: a coluna de água sobe atrás do rival
  bntXTouchHit: (x, y, dir, big, dmg) => {
    bntHitCore(x, y, dir, dmg, 1.4, 1, 1);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 170, w: 6, squash: 0.5, color: BNT_WATER, life: 0.3 });
    bntSpray(x + dir * 30, -10, 18, -90, 760, 40, 5);
  },
  // a remada da travessia (a água da cena acerta o rival)
  bntSplashHit: (x, y, dir, big, dmg) => {
    bntHitCore(x, y, dir, dmg, 1.1, big, 0);
    Effects.spawn('bntFan', { p: [x - dir * 40, y + 20], face: dir, r: 70, a0: -50, a1: 60, w: 26, life: 0.3 });
  },
});

// ---------- eventos da simulação ----------
const bntViewOf = (G, slot) => G.views && G.views[slot];
// as mãos do Bento (onde o remo passa de uma ponta para a outra)
function bntHandsAt(view) {
  const S = view && view.S;
  return S ? [(S.hF[0] + S.hB[0]) / 2, (S.hF[1] + S.hB[1]) / 2] : null;
}
Object.assign(FXP.events, {
  // a ponta virou: a argola tilinta nas mãos (o giro do SD ganha o nome no mundo)
  bntSwap(e, G) {
    const v = bntViewOf(G, e.slot), S = v && v.S, F = G.M.fighters[e.slot];
    // o brilho curto no anel (a ponta de ferro), não nas mãos: no acerto o centro da tela é do impacto
    if (S && S.butt) Effects.spawn('bntTing', { p: S.butt.slice(), r: 7, life: 0.14 });
    Sound.sfx('bntRingFlip', e.why === 'sd' ? 0.8 : 0.45, { pitch: e.to ? 1.08 : 0.94 });
    if (e.why === 'sd' && F) bntTag(F.x, F.y - 220, e.to ? 'CABO À FRENTE' : 'PÁ À FRENTE', e.to ? '#a9d3de' : '#f0c98f', 20);
  },
  // a remada saiu (acertando ou não): a pá molhada deixa a esteira de gotas na ponta
  bntRow(e, G) {
    const v = bntViewOf(G, e.slot), S = v && v.S;
    if (!S || !S.tip) return;
    const end = e.ver ? S.butt : S.tip;
    if (!e.ver) bntSpray(end[0], end[1], 6, -90, 220, 160, 3.4);
  },
  // apanhou no meio do giro: o rival leu a Troca de Mão
  bntSdPunish(e, G) { const F = G.M.fighters[e.slot]; if (F) bntTag(F.x, F.y - 230, 'PEGO NO GIRO', '#ff9a5a', 20); },
});

// ---------- movimento e golpes ----------
const bntJ = (view, j) => (view && view.S && view.S[j] ? view.S[j].slice() : [0, -100]);
// a ponta que está à frente no desenho agora (pá ou anel)
const bntFrontEnd = (F, view) => bntJ(view, bntTipOf(F) ? 'butt' : 'tip');
Object.assign(FXP.moves, {
  'frame.bento'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra, t = ex ? ex.t : 0;
    // correndo descalço nas tábuas molhadas: a cada passada o pé espirra
    if (F.st === 'run' && t % 10 === 0) { const p = view.S.fF; bntSpray(p[0], -3, 3, F.face > 0 ? -150 : -30, 180, 50, 2.6); }
    // a entrada: as duas varadas (o remo como vara de balsa) levantam a água atrás
    if (F.anim === 'intro' && (F.af === 18 || F.af === 48)) { bntSpray(F.x - F.face * 70, -4, 10, -90, 360, 90, 4); bntRipple(F.x - F.face * 70, 60, 3); Sound.sfx('bntWet', 0.55); }
    if (F.anim === 'intro' && F.af === 92) Sound.sfx('bntRingFlip', 0.6);
    // a vitória: a pá crava nas tábuas
    if (F.anim === 'victory' && F.af === 26) { const p = bntJ(view, 'tip'); bntSpray(p[0], -4, 8, -90, 300, 90, 3.6); bntRipple(p[0], 46, 2); Sound.sfx('bntPlant', 0.6); }
    if (typeof bntComboFrame === 'function') bntComboFrame(F, view);
  },
  'land.bento'(F, view, e) {
    const v = (e && e.v) || 0;
    if (v > 500) { bntSpray(F.x, -3, 6, -90, 200 + v * 0.1, 150, 3); bntRipple(F.x, 50, 2); if (view.extra) view.extra.land(v); Sound.sfx('bntStep', clamp(v / 2600, 0.2, 0.6)); }
  },
  // o primeiro pulo sai do convés molhado; o segundo é uma remada no ar: o remo varre para trás e solta um leque d'água
  'jump.bento'(F, view, e) {
    if (!(e && e.n >= 2)) { bntSpray(F.x, -3, 5, -90, 240, 120, 3); bntRipple(F.x, 36, 1, 0.5); return; }
    const f = bntJ(view, 'fF'), back = e.dir < 0 || F.anim === 'jump2b' ? F.face : -F.face;
    Effects.spawn('bntFan', { p: [F.x, f[1] + 6], face: back, r: 54, a0: 20, a1: 110, w: 20, life: 0.3 });
    bntSpray(F.x, f[1] + 4, 8, back > 0 ? 40 : 140, 360, 50, 3.4);
    Sound.sfx('bntSwish', 0.7, { pitch: 0.85 }); Sound.sfx('bntWet', 0.4);
  },
  'dash.bento'(F) { bntSpray(F.x - F.face * 20, -3, 6, F.face > 0 ? -160 : -20, 300, 40, 3); },
  // o soco: o ar e duas gotas que saem do punho molhado
  bntPunchFx(F, view) {
    const fwd = !F.mv || !/^(L2|LB|LB2|LD2)/.test(F.mv), h = bntJ(view, fwd ? 'hF' : 'hB');
    bntSpray(h[0], h[1], 2, F.face > 0 ? -10 : -170, 220, 40, 2.4);
  },
  // o chute: o pé de convés solta a água das tábuas
  bntKickFx(F, view) { const p = bntJ(view, 'fF'); bntSpray(p[0], p[1], 3, F.face > 0 ? -20 : -160, 260, 60, 2.8); },
  // o passo: o pé de apoio empurra a tábua molhada
  bntStepFx(F, view) { const p = bntJ(view, 'fB'); bntRipple(p[0], 30, 1, 0.5); Particles.burst(PT.SPARK, p[0], -3, 3, { dir: F.face > 0 ? -160 : -20, spread: 40, speed: 160, size: 2, life: 0.3, drag: 3, grav: 900, rgb: BNT_WATER_ARR }); },
  // a varrida: a água corre rente às tábuas
  bntSweepFx(F) { bntSpray(F.x + F.face * 70, -3, 8, F.face > 0 ? -20 : -160, 340, 30, 3.2); bntRipple(F.x + F.face * 60, 70, 2); },
  // o casaco abre no giro: o estalo do encerado e as gotas que ele sacode
  bntCoatFx(F, view) {
    const p = bntJ(view, 'hip');
    bntSpray(p[0] - F.face * 10, p[1] - 10, 4, -90, 200, 180, 2.6);
    if (view.extra) for (const fl of view.extra.flaps) fl.kick(0.08);
  },
  // a pá entra na água: o leque baixo saindo da ponta e o anel onde ela passou
  bntPaddleFx(F, view) {
    const p = bntJ(view, 'tip');
    Effects.spawn('bntFan', { p, face: F.face, r: 44, a0: -80, a1: 20, w: 18, life: 0.26 });
    bntSpray(p[0], p[1], 8, F.face > 0 ? -40 : -140, 380, 70, 3.6);
    if (p[1] > -40) bntRipple(p[0], 60, 2);
  },
  // o anel estocado: o tinido seco na ponta de ferro
  bntRingFx(F, view) { const p = bntJ(view, 'butt'); Effects.spawn('bntTing', { p, r: 10, life: 0.16 }); },
  // o arco largo da pá (Cruzar o Canal, Virar a Balsa): a esteira de água que acompanha a ponta
  bntArcFx(F, view) {
    const S = view.S, c = S.sh, p = S.tip, r = Math.hypot(p[0] - c[0], p[1] - c[1]) || 80, a = Math.atan2(p[1] - c[1], (p[0] - c[0]) * F.face) / DEG;
    bntArcAt(c[0], c[1], F.face, r, a - 70, a + 40, 22, 0.28);
  },
  // o giro da Troca de Mão: o remo passa por cima, as duas pontas riscam um círculo
  bntSpinFx(F, view) {
    const S = view.S, c = bntHandsAt(view) || S.sh, r = 70 * S.R.s;
    bntArcAt(c[0], c[1], F.face, r, -200, 60, 14, 0.3);
    bntArcAt(c[0], c[1], F.face, r, -20, 240, 10, 0.3, true);
  },
  // o mergulho de dois pés (Medir o Fundo): o ar e as gotas que o remo leva para baixo
  bntDiveFx(F, view) { const p = bntJ(view, 'tip'); Effects.spawn('speedlines', { dir: 1, life: 0.18, n: 5, alpha: 0.2 }); bntSpray(p[0], p[1], 4, 90, 200, 40, 3); },
  // assentou o remo no fundo: a água sobe em coluna dos dois lados
  bntSoundFx(F) { bntSpray(F.x + F.face * 40, -4, 14, -90, 620, 50, 4.4); bntRipple(F.x + F.face * 40, 90, 3, 0.9); Camera.shake(6, 0.2); },
  // o supremo: chama a travessia (as cabaças batem) e o toque de proa
  bntCallFx(F, view) { const p = bntJ(view, 'hip'); Effects.spawn('ring', { p, r0: 10, r1: 70, w: 4, color: BNT_WATER, life: 0.3 }); },
  bntTouchFx(F, view) { const p = bntJ(view, 'tip'); bntSpray(p[0], p[1], 10, -90, 520, 80, 4); },
  // o Passo de Estiva: a investida levanta a água atrás
  bntRushFx(F) { bntSpray(F.x - F.face * 30, -3, 8, F.face > 0 ? -165 : -15, 360, 30, 3.4); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.22 }); },
});
