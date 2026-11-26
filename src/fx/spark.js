// Efeitos da Faísca. Linguagem própria de pista: tudo opaco e com contorno de tinta (os cenários são claros), estrela de impacto
// laranja com miolo de papel, riscos de faísca no chão, linhas de velocidade, o disco que gira rente ao chão. Os rótulos de
// manobra sobem como num jogo de skate, com o nome do golpe e os pontos. Na Zona, a cor do jogo muda para a dela. O supremo fica
// em spark-final.js.
'use strict';

const FSC_INK = '#17110f', FSC_ORANGE = '#d9561b', FSC_HOT = '#ffb02e', FSC_PAPER = '#fff4c8', FSC_TEAL = '#1fb7b0';
const FSC_SPARK_RGB = [255, 176, 46];
const FSC_DEBRIS_COLORS = [0xffb02e, 0xd9561b, 0x1fb7b0, 0xece6d6];

Kairos.defineKind('fscBolt', T => { const g = new T.CylinderGeometry(0.24, 0.24, 1.2, 6); g.rotateZ(Math.PI / 2); return g; });
Kairos.defineKind('fscWheelBit', T => { const g = new T.CylinderGeometry(0.72, 0.72, 0.42, 10); g.rotateX(Math.PI / 2); return g; });
Kairos.defineKind('fscSticker', T => new T.BoxGeometry(1.2, 0.8, 0.05));

Object.assign(PROJ_SFX, { fscDisc: 'fscDisc', fscDiscAir: 'fscDisc', fscSpray: 'fscGrind', fscShock: 'fscStomp' });
Object.assign(MVFX_SFX, {
  fscSpinFx: ['whoosh', 0.55], fscPush: ['fscPush', 0.7], fscGrindFx: ['fscGrind', 0.6], fscWheelFlash: ['whoosh', 0.5], fscDiscFx: ['fscDisc', 0.5], fscSlideFx: ['fscSkid', 0.9], fscOllieFx: ['fscOllie', 0.9],
  fscCurveFx: ['fscSkid', 0.8], fscStompFx: ['fscStomp', 0.9], fscXPhones: ['fscPhones', 1], fscXLaunch: ['fscPipeUp', 1], fscScrape: ['fscGrind', 0.4], fscScarfSnap: ['fscWhip', 0.6], fscWhipFx: ['whoosh', 0.8],
  fscSpeedFx: ['whoosh', 0.6], fscArmFx: ['fscGrab', 0.8], fscRailFx: ['fscGrind', 0.8], fscUnderOut: ['fscPush', 0.8], fscWheelRing: ['fscGrind', 0.9], fscToeFx: ['fscStomp', 0.7], fscFluidEnd: ['fscFinalHit', 0.8],
});
Object.assign(ELEMENT_SFX, { fscHuge: 'fscHitBig' });

function fscViewExtra(G, slot) { const v = G.views[slot]; return v && v.extra; }
// a faísca da apresentação fica presa à vista de quem está patinando; sem vista, um punhado de partículas
function fscBurstAt(x, y, n, dirX, speed, slot) {
  const ex = typeof G !== 'undefined' && G && G.views ? fscViewExtra(G, slot) : null;
  if (ex && ex.spark) ex.spark(x, y, n, dirX, speed);
  else sparks(x, y, n, FSC_SPARK_RGB, dirX, speed);
}

// ---------- peças de desenho ----------
// estrela de impacto: tinta por fora, laranja e o miolo de papel, opaca mesmo em palco claro
FXD.fscStar = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), s = e.size * (0.65 + 0.55 * Ease.o(k)), rr = rng(e.seed);
    const star = (R, w) => {
      ctx.beginPath();
      const n = e.spikes || 9;
      for (let i = 0; i < n * 2; i++) {
        const a = i / (n * 2) * TAU + 0.2, r = (i % 2 ? R * (0.4 + rr() * 0.14) : R * (0.86 + rr() * 0.3)) * w;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    };
    ctx.translate(e.p[0], e.p[1]);
    ctx.globalAlpha = 1 - Math.pow(k, 3);
    ctx.fillStyle = FSC_INK; star(s * 1.2, 1); ctx.fill();
    ctx.fillStyle = e.color || FSC_ORANGE; star(s, 1); ctx.fill();
    ctx.fillStyle = e.core || FSC_PAPER; circle(ctx, 0, 0, s * 0.3 * (1 - k * 0.5)); ctx.fill();
  },
};
// rótulo de manobra: sobe em itálico e some, com os pontos embaixo. Fica por cima de tudo para ler mesmo no meio da briga
const FSC_TAG_RISE = 46;
let FSC_TAG_STACK = 0;
FXD.fscTag = {
  layer: 'front', life: 0.85,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), up = Ease.o(k) * FSC_TAG_RISE;
    const pop = age < 0.12 ? 0.8 + 0.5 * Ease.back(age / 0.12) * 0.4 : 1;
    ctx.translate(e.p[0], e.p[1] - up);
    ctx.transform(pop, 0, -0.22 * pop, pop, 0, 0);
    ctx.globalAlpha = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    ctx.font = `${e.size}px ${FONT_DISPLAY}`;
    ctx.lineWidth = 6.5; ctx.strokeStyle = FSC_INK; ctx.strokeText(e.text, 0, 0);
    ctx.fillStyle = e.color; ctx.fillText(e.text, 0, 0);
    if (e.sub) {
      ctx.font = `${Math.round(e.size * 0.68)}px ${FONT_DISPLAY}`;
      ctx.strokeText(e.sub, 0, e.size * 0.74);
      ctx.fillStyle = e.subColor || '#ffffff'; ctx.fillText(e.sub, 0, e.size * 0.74);
    }
  },
};
// o rastro: dois riscos de roda em brasa no chão, pedaço por pedaço. Só lê o estado da simulação
FXD.fscTrailFx = {
  layer: 'back', life: 1e6,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F || !F.fscTrail || !F.fscTrail.length) return;
    const list = F.fscTrail.slice().sort((a, b) => a.b - b.b), W = FSC_TRAIL_BIN * 0.6, frame = env.M.frame;
    ctx.lineCap = 'round';
    for (const q of list) {
      const k = clamp((q.t - frame) / FSC_TRAIL_LIFE, 0, 1), hot = clamp(k * 1.5, 0, 1);
      const flick = 0.75 + Math.sin(env.time * 13 + q.b * 1.7) * 0.25;
      for (const y of [3, 9]) {
        ctx.strokeStyle = `rgba(23,17,15,${0.82 * hot + 0.14})`; ctx.lineWidth = 6.5;
        poly(ctx, [[q.x - W, y], [q.x + W, y]]); ctx.stroke();
        ctx.strokeStyle = `rgb(${(180 + 75 * flick * hot) | 0},${(70 + 106 * flick * hot) | 0},${(20 + 28 * hot) | 0})`; ctx.lineWidth = 2.6 * hot + 0.6;
        poly(ctx, [[q.x - W, y], [q.x + W, y]]); ctx.stroke();
      }
      // uma chispa que salta de vez em quando, opaca
      const sp = Math.sin(env.time * 7 + q.b * 3.1);
      if (sp > 0.97 && hot > 0.4) {
        const h = 4 + (sp - 0.97) * 300, tilt = Math.sin(q.b * 2.3) * 7;
        ctx.strokeStyle = FSC_INK; ctx.lineWidth = 3; poly(ctx, [[q.x, 3], [q.x + tilt, 3 - h]]); ctx.stroke();
        ctx.strokeStyle = '#fff2a8'; ctx.lineWidth = 1.4; poly(ctx, [[q.x, 3], [q.x + tilt, 3 - h]]); ctx.stroke();
      }
    }
  },
};
// linhas de velocidade presas ao corpo dela
FXD.fscSpeed = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = clamp(age / e.life, 0, 1), dir = Math.sign(F.vx) || F.face, rr = rng(e.seed);
    ctx.globalAlpha = 1 - k;
    ctx.lineCap = 'butt';
    for (let i = 0; i < 7; i++) {
      const y = F.y - 16 - rr() * 150, L = 50 + rr() * 110, x0 = F.x - dir * (46 + rr() * 50);
      ctx.strokeStyle = FSC_INK; ctx.lineWidth = 3.2;
      poly(ctx, [[x0, y], [x0 - dir * L, y]]); ctx.stroke();
      ctx.strokeStyle = i % 3 ? '#f3ead3' : FSC_HOT; ctx.lineWidth = 1.4;
      poly(ctx, [[x0, y], [x0 - dir * L, y]]); ctx.stroke();
    }
  },
};
// o círculo que as rodas fazem no Rodopio
FXD.fscRing = {
  layer: 'front', life: 0.46,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = clamp(age / e.life, 0, 1), r = e.r * (0.7 + 0.3 * Ease.o(k)), a0 = age * 26;
    ctx.translate(F.x, F.y - (e.h || 40));
    ctx.scale(1, e.flat === undefined ? 0.3 : e.flat);
    ctx.globalAlpha = 1 - k * k;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = a0 + i * TAU / 3, sp = 0.8 + (1 - k) * 0.6;
      ctx.strokeStyle = FSC_INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 0, r, a, a + sp); ctx.stroke();
      ctx.strokeStyle = i ? FSC_HOT : FSC_TEAL; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, a, a + sp); ctx.stroke();
    }
  },
};
// a Zona: toda a cena puxa para a cor dela, de borda a borda. Sem depender do Kairos
FXD.fscZoneTint = {
  layer: 'front', life: 8,
  step(e, age, env) { const F = env.M.fighters[e.slot]; if ((!F || !(F.fscZoneT > 0)) && !e.gone) { e.gone = true; e.end = age; e.life = age + 0.4; } },
  draw(ctx, e, age, env) {
    const V = env.V, on = Math.min(1, age / 0.18), off = e.gone ? clamp(1 - (age - e.end) / 0.4, 0, 1) : 1, a = on * off;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(217,86,27,${0.11 * a})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
    // faixas de velocidade nas bordas, em laranja e turquesa, opacas
    const rr = rng(77), t = env.time * 2.4, edge = V.h * 0.07;
    for (let i = 0; i < 10; i++) {
      const top = i % 2 === 0, u = (rr() + t * (0.6 + rr() * 0.7)) % 1, w = V.w * (0.06 + rr() * 0.14), h = 1.5 + rr() * 4;
      const y = top ? V.y + V.h * 0.15 + rr() * edge : V.y + V.h * 0.86 - rr() * edge;
      ctx.fillStyle = `rgba(23,17,15,${0.75 * a})`; ctx.fillRect(V.x + u * (V.w + w) - w, y - 1.5, w, h + 3);
      ctx.fillStyle = i % 3 === 0 ? `rgba(31,183,176,${a})` : `rgba(255,150,60,${a})`; ctx.fillRect(V.x + u * (V.w + w) - w, y, w, h);
    }
  },
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  fscHit: (x, y, dir, big, dmg) => {
    Effects.spawn('fscStar', { p: [x, y], size: 28 + big * 10, spikes: 8 });
    sparks(x, y, 3 + Math.round(dmg / 14), FSC_SPARK_RGB, dir, 500);
  },
  fscHitBig: (x, y, dir, big) => {
    Effects.spawn('fscStar', { p: [x, y], size: 50 + big * 14, spikes: 11 });
    Particles.burst(PT.DUST, x, y, 5, { spread: 360, speed: 190, size: 12, life: 0.4, alpha: 0.3, grow: 1.4, drag: 4, rgb: [120, 100, 80] });
    sparks(x, y, 8, FSC_SPARK_RGB, dir, 640);
    Kairos.wave(x, y, { amp: 10, r: 240, life: 0.3 });
  },
  fscKick: (x, y, dir, big, dmg) => {
    Effects.spawn('fscStar', { p: [x, y], size: 34 + big * 12, spikes: 9, color: FSC_TEAL, core: FSC_PAPER });
    sparks(x, y, 3 + Math.round(dmg / 12), FSC_SPARK_RGB, dir, 560);
  },
  fscGrind: (x, y, dir, big) => {
    Effects.spawn('fscStar', { p: [x, y], size: 24 + big * 10, spikes: 12, color: FSC_HOT, core: '#ffffff' });
    sparks(x, y, 10, FSC_SPARK_RGB, dir, 720, 80);
  },
  fscHelmHit: (x, y, dir, big) => {
    Effects.spawn('fscStar', { p: [x, y], size: 62 + big * 10, spikes: 7, color: FSC_ORANGE });
    Kairos.debris('fscSticker', x, y, 4, { spread: 260, speed: 420, size: 6, life: 0.8, colors: FSC_DEBRIS_COLORS, grav: 1500, z: 20, vz: 60 });
    Kairos.wave(x, y, { amp: 14, r: 280, life: 0.35 });
  },
  fscWhipHit: (x, y, dir, big) => {
    Effects.spawn('fscStar', { p: [x, y], size: 34 + big * 16, spikes: 5, color: FSC_TEAL, core: FSC_PAPER });
    sparks(x, y, 5, [120, 240, 230], dir, 520);
  },
  fscDiscHit: (x, y, dir, big) => {
    Effects.spawn('fscStar', { p: [x, y], size: 40 + big * 10, spikes: 12, color: FSC_HOT, core: '#ffffff' });
    sparks(x, y, 12, FSC_SPARK_RGB, dir, 760, 110);
  },
  fscHuge: (x, y, dir) => {
    Effects.spawn('fscStar', { p: [x, y], size: 96, spikes: 13 });
    Effects.spawn('ring', { p: [x, y], r0: 22, r1: 230, w: 8, life: 0.3, color: '255,176,46', squash: 0.6 });
    sparks(x, y, 18, FSC_SPARK_RGB, dir, 900, 180);
    Kairos.debris('fscBolt', x, y, 7, { spread: 300, dir: dir > 0 ? -20 : 200, speed: 620, size: 5, life: 0.9, colors: FSC_DEBRIS_COLORS, grav: 1600, z: 30, vz: 80 });
    Kairos.wave(x, y, { amp: 26, r: 460, life: 0.45 });
    Camera.shake(12, 0.3);
  },
});

// ---------- gestos dos golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o som das rodas, que sobe de tom com a velocidade, e o couro do capacete
  'frame.spark'(F, view) {
    if (!view.S) return;
    const v = Math.abs(F.vx), ex = view.extra;
    if (F.y >= -1 && v > 90 && ex && !(typeof G !== 'undefined' && G.M && G.M.cine)) {
      const every = v > 800 ? 5 : v > 400 ? 8 : 12;
      if (ex.t % every === 0) Sound.sfx('fscRoll', clamp(v / FSC_TOP, 0.12, 0.42), { pitch: 0.8 + v / 900 });
    }
    if (F.fscSkidT === 1) Sound.sfx('fscSkid', 0.8);
    if (F.anim === 'intro' && F.af === 56) { Sound.sfx('fscSkid', 0.8); if (ex) ex.spark(F.x + F.face * 30, -3, 16, F.face, 500); }
    if (F.anim === 'intro' && F.af === 130) Sound.sfx('fscPhones', 0.8);
    if (F.anim === 'victory' && F.af === 42) Sound.sfx('fscTrick', 0.9);
  },
  'land.spark'(F, view) { if (view.extra && view.S) { view.extra.spark(view.S.fF[0], -2, 5, Math.sign(F.vx) || 1, 300); view.extra.spark(view.S.fB[0], -2, 4, -(Math.sign(F.vx) || 1), 260); } Sound.sfx('fscStomp', 0.25); },
  'jump.spark'(F, view, e) { if (e.n > 1) Sound.sfx('whoosh', 0.5); else Sound.sfx('fscOllie', 0.35); },
  'dash.spark'(F, view, e) { if (view.extra && view.S) view.extra.spark(view.S.fB[0], -2, 7, -F.face * e.dir, 380); Sound.sfx('fscPush', 0.8); },

  fscPush(F, view) { if (view.extra && view.S) view.extra.spark(view.S.fB[0], -2, 6, -F.face, 360); Particles.burst(PT.DUST, F.x - F.face * 30, -3, 3, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 180, size: 10, flat: 0.3, life: 0.3, alpha: 0.25, grow: 1.4, drag: 4, rgb: DUST_RGB }); },
  fscGrindFx(F, view) {
    if (!view.extra || !view.S) return;
    const S = view.S, front = F.face * 24;
    view.extra.spark(S.fF[0] + front * 0.4, -3, 12, -F.face, 620, 0.9);
    view.extra.spark(S.fB[0], -3, 7, -F.face, 480, 0.8);
    Decals.skid(F.x, 60, F.face);
  },
  fscScrape(F, view) { if (view.extra && view.S) view.extra.spark(view.S.hF[0], -4, 5, -F.face, 280); },
  fscWheelFlash(F, view) {
    if (!view.S) return;
    const p = view.S.fF;
    Effects.spawn('fscStar', { p: p.slice(), size: 22, spikes: 8, color: FSC_HOT, core: '#ffffff', life: 0.1 });
    if (view.extra) { view.extra.spark(p[0], p[1], 7, F.face, 500, 0.4); view.extra.wheels[0].w = F.face * 2.4; view.extra.wheels[1].w = F.face * 1.6; }
  },
  fscSpinFx(F, view) { if (view.extra) { view.extra.scarf.kick(F.x, F.y - 100, F.face * 1200, -200, 300); } },
  fscDiscFx(F, view) {
    if (!view.S) return;
    const p = view.S.fF;
    Effects.spawn('fscStar', { p: [p[0], Math.min(-8, p[1])], size: 26, spikes: 10, color: FSC_HOT, core: '#ffffff', life: 0.12 });
    Kairos.light(p[0], p[1], [255, 170, 60], 200, 0.2, 0.5);
    if (view.extra) view.extra.spark(p[0], -4, 12, F.face, 520, 0.5);
  },
  fscSlideFx(F, view) {
    Effects.spawn('fscSpeed', { slot: F.slot, life: 0.32 });
    Decals.skid(F.x, 120, F.face);
    if (view.extra && view.S) view.extra.spark(view.S.hB[0], -3, 8, -F.face, 500, 0.8);
  },
  fscOllieFx(F, view) {
    Particles.burst(PT.DUST, F.x, -3, 6, { dir: -90, spread: 150, speed: 170, size: 11, flat: 0.3, life: 0.35, alpha: 0.28, grow: 1.5, drag: 3, rgb: DUST_RGB });
    if (view.extra) view.extra.spark(F.x, -3, 7, F.face, 360, 1);
    Effects.spawn('ring', { p: [F.x, -2], r0: 12, r1: 90, squash: 0.2, w: 4, color: '255,176,46', life: 0.2 });
  },
  fscCurveFx(F, view) {
    if (view.extra && view.S) { view.extra.spark(view.S.fF[0], -3, 14, -F.face, 620, 0.8); view.extra.spark(view.S.fB[0], -3, 10, F.face, 500, 0.7); }
    Decals.skid(F.x, 90, F.face);
  },
  fscStompFx(F, view) {
    Decals.crack(F.x, 50, 5, 1);
    Camera.shake(7, 0.2);
    if (view.extra) { view.extra.spark(F.x, -3, 14, 1, 560, 0.8); view.extra.spark(F.x, -3, 14, -1, 560, 0.8); }
    Kairos.debris('fscBolt', F.x, -6, 4, { dir: -90, spread: 150, speed: 360, size: 4, life: 0.7, colors: FSC_DEBRIS_COLORS, grav: 1600, z: 20, vz: 40 });
  },
  fscWhipFx(F) { Effects.spawn('fscRing', { slot: F.slot, r: 110, h: 110, flat: 0.5, life: 0.22 }); },
  fscScarfSnap(F, view) { if (view.extra) { view.extra.scarf.kick(F.x, F.y - 110, F.face * 1800, -300, 340); view.extra.scarf2.kick(F.x, F.y - 110, F.face * 1400, -200, 240); } },
  fscSpeedFx(F) { Effects.spawn('fscSpeed', { slot: F.slot, life: 0.3 }); },
  fscArmFx(F, view) { if (view.extra && view.S) view.extra.spark(view.S.hF[0], view.S.hF[1], 6, F.face, 300); },
  // o patim riscando o braço ou o peito dele: um chuveiro de faísca para baixo
  fscRailFx(F, view) {
    if (!view.S) return;
    const S = view.S;
    for (const p of [S.fF, S.fB]) {
      Effects.spawn('fscStar', { p: [p[0], p[1] - 4], size: 15, spikes: 9, color: FSC_HOT, core: '#ffffff', life: 0.08 });
      if (view.extra) view.extra.spark(p[0], p[1] - 3, 10, -F.face, 520, 0.2);
    }
    Kairos.light(S.fF[0], S.fF[1], [255, 170, 60], 180, 0.14, 0.4);
  },
  fscUnderOut(F, view) { if (view.extra && view.S) view.extra.spark(view.S.fB[0], -3, 8, -F.face, 420); Decals.skid(F.x, 50, F.face); },
  fscWheelRing(F) { Effects.spawn('fscRing', { slot: F.slot, r: 100, h: 34, life: 0.42 }); Effects.spawn('fscRing', { slot: F.slot, r: 76, h: 44, life: 0.32 }); },
  fscToeFx(F, view) {
    if (view.extra && view.S) view.extra.spark(view.S.fF[0], -3, 16, F.face, 500, 0.9);
    Decals.crack(F.x + F.face * 60, 30, 4, 1);
    Camera.shake(5, 0.14);
  },
  // o fim de todo combo fluido: o quadro de duas cores e os parafusos voando
  fscFluidEnd() {
    Kairos.impactFrame(2, { ink: [23, 17, 15], paper: [255, 196, 120] });
    Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.06, 0.06], [0.4, 0]], dutch: [[0, 0], [0.06, 1.6], [0.4, 0]] });
    Kairos.chroma(0.4, 0.2);
  },
});

// ---------- projéteis ----------
function fscDiscShape(ctx, x, y, r, t, tilt = 0.42) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, tilt);
  ctx.fillStyle = FSC_INK; circle(ctx, 0, 0, r + 4); ctx.fill();
  ctx.fillStyle = FSC_ORANGE; circle(ctx, 0, 0, r); ctx.fill();
  ctx.fillStyle = FSC_HOT; circle(ctx, 0, 0, r * 0.74); ctx.fill();
  ctx.fillStyle = FSC_PAPER; circle(ctx, 0, 0, r * 0.34); ctx.fill();
  ctx.strokeStyle = FSC_INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = t * 0.8 + i * TAU / 6;
    poly(ctx, [[Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36], [Math.cos(a + 0.3) * r * 0.98, Math.sin(a + 0.3) * r * 0.98]]); ctx.stroke();
  }
  ctx.restore();
}
function fscSparkLine(ctx, x, y, dx, dy, w) {
  ctx.strokeStyle = FSC_INK; ctx.lineWidth = w + 1.6; poly(ctx, [[x, y], [x + dx, y + dy]]); ctx.stroke();
  ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = w; poly(ctx, [[x, y], [x + dx, y + dy]]); ctx.stroke();
}
PROJ.fscDisc.draw = (ctx, P, x, y, G) => {
  const f = sgn(P.vx) || 1, rr = rng(P.id * 31 + (G.frame >> 1));
  ctx.save();
  ctx.lineCap = 'round';
  // o disco arranca faísca do chão enquanto corre, e deixa um risco
  for (let i = 0; i < 8; i++) fscSparkLine(ctx, x - f * (16 + rr() * 44), -4, -f * (18 + rr() * 40), -6 - rr() * 22, 1.6);
  ctx.strokeStyle = FSC_INK; ctx.lineWidth = 7; poly(ctx, [[x, 2], [x - f * 150, 2]]); ctx.stroke();
  ctx.strokeStyle = FSC_HOT; ctx.lineWidth = 3; poly(ctx, [[x, 2], [x - f * 120, 2]]); ctx.stroke();
  fscDiscShape(ctx, x, y, 28, P.t);
  ctx.restore();
};
PROJ.fscDiscAir.draw = (ctx, P, x, y) => {
  ctx.save();
  ctx.lineCap = 'round';
  const a = Math.atan2(P.vy, P.vx), rr = rng(P.t + P.id * 7);
  for (let i = 0; i < 5; i++) { const d = 14 + rr() * 36, s = (rr() - 0.5) * 18; fscSparkLine(ctx, x - Math.cos(a) * d + Math.sin(a) * s, y - Math.sin(a) * d - Math.cos(a) * s, -Math.cos(a) * 22, -Math.sin(a) * 22, 1.6); }
  fscDiscShape(ctx, x, y, 26, P.t, 0.6);
  ctx.restore();
};
PROJ.fscSpray.draw = (ctx, P, x) => {
  const k = P.t / P.life, f = sgn(P.vx) || P.face, rr = rng(P.id * 13);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const d = rr(), L = 10 + rr() * 22, up = 4 + rr() * 26, X = x + f * (d - 0.2) * (50 + 130 * k);
    fscSparkLine(ctx, X, -3 - up * d * k * 2, f * L, -up * (1 - k * 0.5) * 0.7, 1.4);
  }
  ctx.restore();
};
PROJ.fscShock.draw = (ctx, P, x) => {
  const r = 50 + P.t * P.o.reach, rr = rng(P.id * 17), k = P.t / P.life;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalAlpha = 1 - k * k;
  for (let i = 0; i < 10; i++) {
    const u = rr(), X = x + P.face * r * (0.3 + u * 0.7), h = 6 + rr() * 26 * (1 - u * 0.5);
    fscSparkLine(ctx, X, -2 - rr() * 18 * k, P.face * (10 + rr() * 22), -h * 0.7, 1.4);
  }
  ctx.strokeStyle = FSC_INK; ctx.lineWidth = 6; poly(ctx, [[x, 2], [x + P.face * r, 2]]); ctx.stroke();
  ctx.strokeStyle = FSC_HOT; ctx.lineWidth = 2.4; poly(ctx, [[x, 2], [x + P.face * r, 2]]); ctx.stroke();
  ctx.restore();
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // o rótulo da manobra, no estilo jogo de skate. Sobe em cima dela, sem se empilhar
  fscTrick(e, G) {
    const F = G.M.fighters[e.slot];
    FSC_TAG_STACK = (FSC_TAG_STACK + 1) % 3;
    const y = F.y - 188 - FSC_TAG_STACK * 50;
    const color = !e.fresh ? '#a9a095' : e.text === 'NA ZONA' ? '#ffd27a' : FSC_TAG_STACK === 1 ? '#79f3df' : '#ffa564';
    const sub = e.pts > 0 ? `+${e.pts}${e.variety > 1 ? `  ×${e.variety}` : ''}` : e.fresh ? '' : 'MENOS EMBALO';
    Effects.spawn('fscTag', { p: [clamp(F.x + (FSC_TAG_STACK - 1) * 46, -880, 880), y], text: e.text, sub, size: e.text === 'NA ZONA' ? 44 : 25, color });
    if (e.pts >= 300) Sound.sfx('fscTrick', 0.7);
  },
  // pisou no risco: uma chispa no pé dele
  fscBurn(e, G) {
    const T = G.M.fighters[e.target], ex = fscViewExtra(G, e.slot);
    if (ex) ex.spark(T.x, -3, 6, 1, 240, 1);
    Effects.spawn('fscStar', { p: [T.x, -10], size: 16, spikes: 8, color: FSC_HOT, core: '#ffffff', life: 0.1 });
    G.views[e.target].flash = Math.max(G.views[e.target].flash, 0.35);
    Sound.sfx('fscBurn', 0.5);
  },
  fscZone(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.on) {
      Effects.spawn('fscZoneTint', { slot: e.slot, life: 12 });
      Effects.spawn('ring', { p: [F.x, F.y - 90], r0: 40, r1: 620, w: 12, life: 0.5, color: '255,134,48' });
      Kairos.grade({ sat: 1.35, tint: [1.12, 0.97, 0.84], contrast: 1.12 }, FSC_ZONE_T / 60, 0.85);
      Kairos.wave(F.x, F.y - 90, { amp: 30, r: 680, life: 0.6 });
      Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.1, 0.1], [0.6, 0]] });
      ScreenFX.doFlash(0.2, '255,180,100');
      Sound.sfx('fscZoneOn', 1);
      if (typeof Music !== 'undefined') Music.duck(0.55, FSC_ZONE_T / 60);
    } else {
      Sound.sfx('fscZoneOff', 0.8);
      Kairos.chroma(0.4, 0.3);
    }
  },
  fscBump(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('fscStar', { p: [e.px, F.y - 90], size: 30, spikes: 9, color: '#ece6d6', core: FSC_ORANGE, life: 0.12 });
    Sound.sfx('fscBump', 0.8);
    Camera.shake(5, 0.15);
  },
  fscSkid(e, G) {
    const F = G.M.fighters[e.slot];
    Decals.skid(F.x, clamp(e.v * 0.12, 40, 150), e.dir);
    Sound.sfx('fscSkid', clamp(e.v / 1000, 0.5, 1));
    Effects.spawn('fscSpeed', { slot: e.slot, life: 0.2 });
  },
  fscPipeIn(e, G) {
    const F = G.M.fighters[e.slot], ex = fscViewExtra(G, e.slot);
    Sound.sfx('fscPipeUp', 0.9);
    if (ex) ex.spark(F.x, -3, 10, e.side, 520, 0.8);
    Effects.spawn('fscSpeed', { slot: e.slot, life: 0.3 });
    FXP.wallDust(e.side, -40, 0.7);
  },
  fscPipeTop(e, G) {
    const lim = ARENA.half - ARENA.wallPad, ex = fscViewExtra(G, e.slot);
    if (ex) ex.spark(e.side * lim, e.y - 30, 10, -e.side, 420, 0.8);
    Decals.scorch && Decals.scorch(e.side * (lim - 40), 40, '60,30,14', 0.5);
    Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.2, -0.04], [0.5, 0]], dutch: [[0, 0], [0.2, e.side * 1.4], [0.5, 0]] });
    Sound.sfx('whoosh', 0.7);
  },
  fscPipeOut(e, G) {
    const F = G.M.fighters[e.slot], ex = fscViewExtra(G, e.slot);
    Sound.sfx('fscPipeDown', 0.9);
    if (ex) ex.spark(F.x, -3, 14, -e.side, 620, 0.7);
    Effects.spawn('fscSpeed', { slot: e.slot, life: 0.36 });
    Kairos.wave(F.x, -40, { amp: 8, r: 200, life: 0.3 });
  },
});

