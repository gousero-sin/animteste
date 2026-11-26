// Efeitos do Mestre das Horas: impactos de bronze com dentes de engrenagem voando e um mostrador que
// salta no ponto do golpe; a silhueta que repete o corte (golpe-eco); o rastro de silhuetas do Retrocesso;
// o fio de areia e o relógio girando ao contrário do Rebobina; a areia que pesa nos pés do alvo; e a
// Hora Final: o mundo perde a cor, um mostrador gigante aparece atrás da luta, os ponteiros disparam ao
// contrário, os grãos ficam parados no ar, cinco ecos golpeiam e o vidro da ampulheta estilhaça a tela.
'use strict';

const CH_RGB = '242,196,104', CH_SAND_RGB = '236,200,128';
const CH_SAND = [230, 194, 116];
const chLook = () => CHAR_DEFS.chrono.look;
const CH_X_POSES = [['chC12', 'chC3'], ['chNoonTop', 'chNoon'], ['chC9', 'chC3'], ['chThrustW', 'chThrust'], ['chC6W', 'chC6']];
const CH_X_SPOTS = [[-1, 130], [1, 130], [-1, 170], [1, 165], [1, 200]];

// ---------- peças de impacto ----------
// dentes e engrenagens que voam do golpe
FXD.chGearBits = {
  life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 6, L = chLook().brass;
    for (let i = 0; i < n; i++) {
      const a = (e.dir > 0 ? 0 : Math.PI) + (rr() - 0.5) * 3.4, v = 240 + rr() * 460, r = (3.5 + rr() * 6) * (e.s || 1), spin = (rr() - 0.5) * 22;
      const x = e.p[0] + Math.cos(a) * v * age, y = e.p[1] + Math.sin(a) * v * age + 1200 * age * age;
      if (y > -1) continue;
      ctx.globalAlpha = 1 - k * k;
      chGear(ctx, x, y, r, 7, spin * age, i % 2 ? L.hi : L.mid, L.line, 0.32);
    }
    ctx.globalAlpha = 1;
  },
};
// mostrador que salta no ponto do golpe, com o ponteiro pulando uma hora
FXD.chDialPop = {
  life: 0.24,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r || 26) * (0.6 + Ease.o(Math.min(1, k * 2.4)) * 0.6);
    ctx.save();
    ctx.globalAlpha = (1 - k) * (1 - k) * (e.a || 0.65);
    ctx.translate(e.p[0], e.p[1]);
    const h = e.back ? -k * 2.5 : (e.hour || 0) / 12 + Math.min(1, k * 4) / 12;
    chDialFace(ctx, r, chLook(), age * 3, h, h / 12, 0, false);
    ctx.restore();
  },
};
// arco largo do ponteiro (fora do rastro): um crescente de bronze
FXD.chArc = {
  life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = e.r || 140;
    const a0 = e.a0, a1 = lerp(e.a0, e.a1, Ease.o(Math.min(1, k * 3)));
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${CH_RGB},${0.65 * (1 - k)})`; ctx.lineWidth = 20 * (1 - k) + 2;
    ctx.beginPath(); ctx.arc(x, y, r, a0, a1, e.a1 < e.a0); ctx.stroke();
    ctx.strokeStyle = `rgba(255,248,225,${0.9 * (1 - k)})`; ctx.lineWidth = 5 * (1 - k) + 0.6;
    ctx.beginPath(); ctx.arc(x, y, r, a0, a1, e.a1 < e.a0); ctx.stroke();
    ctx.restore();
  },
};

function chCutFx(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.4) * s;
  Effects.spawn('impact', { p: [x, y], size: 44 * k, spikes: 9, color: CH_RGB, life: 0.18 });
  Effects.spawn('ring', { p: [x, y], r0: 6, r1: 62 * k, w: 4, color: '255,236,180', life: 0.24 });
  sparks(x, y, Math.round(8 * k), [255, 226, 150], dir, 620 * k);
  bloodSpray(x, y, Math.round(2 + dmg / 12), dir, 460 * k, 70);
  Effects.spawn('chGearBits', { p: [x, y], dir, n: Math.round(3 * k), s: k * 0.9 });
}
Object.assign(FXP.hitTypes, {
  chCut(x, y, dir, big, dmg) { chCutFx(x, y, dir, big, dmg, 0.8); },
  chCutBig(x, y, dir, big, dmg) {
    chCutFx(x, y, dir, big, dmg, 1.15);
    Effects.spawn('chDialPop', { p: [x, y - 60], r: 24, hour: (Math.abs(x) | 0) % 12 });
  },
  chCutHuge(x, y, dir, big, dmg) {
    chCutFx(x, y, dir, big, dmg, 1.6);
    Effects.spawn('chDialPop', { p: [x, y - 70], r: 38, hour: 11 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 220, w: 8, color: CH_RGB, life: 0.42 });
    Effects.spawn('chGearBits', { p: [x, y], dir: -dir, n: 7, s: 1.5 });
    ScreenFX.doFlash(0.1, '255,230,170');
  },
  chGear(x, y, dir, big, dmg) {
    const k = 1 + big * 0.4;
    Effects.spawn('impact', { p: [x, y], size: 40 * k, spikes: 12, color: '236,190,110', life: 0.2 });
    Effects.spawn('chGearBits', { p: [x, y], dir, n: Math.round(6 * k), s: k });
    Effects.spawn('chDialPop', { p: [x, y - 56], r: 22 * k, hour: 3 });
    sparks(x, y, Math.round(5 + dmg / 12), [255, 226, 150], dir, 560);
  },
  chKick(x, y, dir, big, dmg) {
    const k = 1 + big * 0.4;
    Effects.spawn('impact', { p: [x, y], size: 38 * k, spikes: 7, color: '255,240,210', life: 0.16 });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 56 * k, w: 4, squash: 0.7, color: '255,236,190', life: 0.22 });
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 240, size: 8, life: 0.4, alpha: 0.45, grow: 1.4, drag: 3, rgb: CH_SAND });
    bloodSpray(x, y, Math.round(1 + dmg / 18), dir, 340, 70);
  },
  // o eco bate: pálido, sem peso, com um rastro de areia
  chEcho(x, y, dir) {
    Effects.spawn('impact', { p: [x, y], size: 40, spikes: 8, color: CH_SAND_RGB, life: 0.18 });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 70, w: 3, color: CH_SAND_RGB, life: 0.26 });
    Particles.burst(PT.DUST, x, y, 8, { dir: dir > 0 ? 0 : 180, spread: 110, speed: 260, size: 7, life: 0.5, alpha: 0.6, grow: 1.1, drag: 3, rgb: CH_SAND });
  },
  chDial(x, y) {
    Effects.spawn('chDialPop', { p: [x, y - 60], r: 40, back: true, life: 0.45 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 110, w: 4, color: CH_SAND_RGB, life: 0.3 });
  },
  chSandHit(x, y, dir) {
    Particles.burst(PT.DUST, x, y, 14, { dir: dir > 0 ? 0 : 180, spread: 130, speed: 340, size: 8, life: 0.6, alpha: 0.65, grow: 1.2, drag: 2.6, rgb: CH_SAND });
    Effects.spawn('impact', { p: [x, y], size: 28, spikes: 6, color: CH_SAND_RGB, life: 0.14 });
  },
});

// ---------- o eco ----------
// silhueta que fica no lugar e, no fim do atraso, repete os últimos quadros do golpe
FXD.chEchoGhost = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const fr = e.frames, n = fr.length;
    if (!n) return;
    const T = e.delay, motion = Math.min(T * 0.6, 0.2), t0 = T - motion;
    let i = n - 1;
    if (age >= T) i = 0;
    else if (age >= t0) i = Math.round((n - 1) * (1 - (age - t0) / motion));
    const S = fr[Math.max(0, i)];
    const inA = Math.min(1, age / 0.06), out = age > T ? 1 - (age - T) / (e.life - T) : 1;
    const a = 0.62 * inA * Math.max(0, out), hot = age >= t0 ? 1 : 0;
    chEchoFig(ctx, S, CH_SAND_RGB, a, 0, 0, hot);
    // a ponta do ponteiro riscando o ar enquanto o corte se repete
    if (age >= t0 && S.tip) {
      const pts = [];
      for (let k = Math.max(0, i); k < Math.min(n, i + 7); k++) if (fr[k].tip) pts.push(fr[k].tip);
      if (pts.length > 1) {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = `rgba(${CH_RGB},${0.6 * Math.max(0, out)})`; ctx.lineWidth = 11;
        poly(ctx, pts); ctx.stroke();
        ctx.strokeStyle = `rgba(255,248,225,${0.8 * Math.max(0, out)})`; ctx.lineWidth = 3;
        poly(ctx, pts); ctx.stroke();
        ctx.restore();
      }
    }
  },
};
FXP.events.chEchoSpawn = (e, G) => {
  const v = G.views[e.slot];
  if (!v || !v.hist || !v.hist.length) return;
  const delay = e.delay / 60;
  Effects.spawn('chEchoGhost', { frames: v.hist.slice(0, 12), delay, life: delay + 0.28 });
  Particles.burst(PT.DUST, e.px, -3, 5, { dir: -90, spread: 120, speed: 130, size: 7, life: 0.5, alpha: 0.45, grow: 1.3, drag: 3, rgb: CH_SAND });
};
FXP.events.chEchoStrike = (e) => {
  Sound.sfx('chEcho', 0.8);
  Effects.spawn('chArc', { p: [e.px, e.py - 110], r: 150, a0: -1.2, a1: 1.1, life: 0.2 });
};

// ---------- Retrocesso ----------
// rastro de silhuetas: os esqueletos guardados, do presente ao passado, acendendo em sequência
FXD.chRewindTrail = {
  layer: 'back', life: 0.62,
  draw(ctx, e, age) {
    const fr = e.frames, n = fr.length;
    for (let i = 0; i < n; i++) {
      const on = i / n * 0.17;
      if (age < on) continue;
      const k = (age - on) / (e.life - on);
      if (k >= 1) continue;
      chEchoFig(ctx, fr[i], CH_SAND_RGB, 0.42 * (1 - k), 0, 0, i === n - 1 ? 1 - k : 0);
    }
  },
};
// grãos de areia subindo pelo caminho de volta
function chSandAlong(x0, y0, x1, y1, n) {
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u);
    Particles.burst(PT.DUST, x, y - 10 - Math.random() * 90, 2, { dir: -90, spread: 40, speed: 150, size: 4, life: 0.6, alpha: 0.7, drag: 1.4, rgb: CH_SAND });
    Particles.burst(PT.SPARK, x, y - 40 - Math.random() * 90, 1, { dir: -90, spread: 30, speed: 120, size: 2, life: 0.4, rgb: [255, 226, 150] });
  }
}
FXP.events.chronoRewind = (e, G) => {
  const v = G.views[e.slot], ex = v && v.extra;
  if (ex && ex.buf) {
    const n = ex.buf.length, frames = [];
    for (let k = 0; k <= 72; k += 8) { const S = ex.buf[n - 1 - k]; if (S) frames.push(S); }
    Effects.spawn('chRewindTrail', { frames });
  }
  chSandAlong(e.x0, e.y0, e.x1, e.y1, 10);
  Effects.spawn('chDialPop', { p: [e.x0, e.y0 - 110], r: 36, back: true, life: 0.4, a: 0.7 });
  Effects.spawn('ring', { p: [e.x1, e.y1 - 2], r0: 8, r1: 120, squash: 0.2, w: 4, color: CH_SAND_RGB, life: 0.5 });
  Sound.sfx('chRewind', 0.9);
};
FXP.events.chronoNoPast = (e) => {
  Effects.spawn('ring', { p: [e.x, e.y - 110], r0: 6, r1: 44, w: 2, color: CH_SAND_RGB, life: 0.2, alpha: 0.5 });
  Sound.sfx('chTick', 0.5);
};

// ---------- Rebobina o Oponente ----------
// um fio de areia do lugar onde o alvo estava até ele, e o relógio girando ao contrário em cima dele
FXD.chSandStream = {
  layer: 'mid0', life: 0.5,
  draw(ctx, e, age) {
    const S = e.view.S;
    if (!S) return;
    const k = age / e.life, b = [lerp(S.hip[0], S.neck[0], 0.5), lerp(S.hip[1], S.neck[1], 0.5)], a = e.p, rr = rng(e.seed);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${CH_SAND_RGB},${0.55 * (1 - k)})`; ctx.lineWidth = 14 * (1 - k) + 1;
    poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,244,210,${0.85 * (1 - k)})`; ctx.lineWidth = 2.4;
    poly(ctx, [a, b]); ctx.stroke();
    ctx.fillStyle = `rgba(255,226,150,${1 - k})`;
    for (let i = 0; i < 22; i++) {
      const u = (rr() + age * (0.9 + rr())) % 1, o = (rr() - 0.5) * 34;
      circle(ctx, lerp(a[0], b[0], u), lerp(a[1], b[1], u) + o, 1.1 + rr() * 1.4); ctx.fill();
    }
    ctx.restore();
    // o corpo arrastado deixa silhuetas de si no caminho
    if (e.view.hist) {
      for (const j of [3, 6, 9]) { const H = e.view.hist[j]; if (H) chEchoFig(ctx, H, CH_SAND_RGB, 0.3 * (1 - k)); }
    }
  },
};
FXD.chBackDial = {
  life: 0.55,
  draw(ctx, e, age) {
    const S = e.view.S;
    if (!S) return;
    const k = age / e.life, r = 30 * (0.7 + Ease.o(Math.min(1, k * 3)) * 0.4);
    ctx.save();
    ctx.globalAlpha = (1 - k * k) * 0.85;
    ctx.translate(S.head[0], S.head[1] - 44);
    chDialFace(ctx, r, chLook(), -age * 8, -age * 4 % 1, -age * 0.8 % 1, 0, false);
    ctx.restore();
  },
};
FXP.events.chronoRewound = (e, G) => {
  const dv = G.views[e.target];
  if (!dv) return;
  const life = e.n / 60 + 0.25;
  Effects.spawn('chSandStream', { p: [e.x0, (e.y0 || 0) - 100], view: dv, life, layer: 'mid' + e.target });
  Effects.spawn('chBackDial', { view: dv, life: life + 0.12 });
  chSandAlong(e.x0, e.y0 || 0, e.x1, e.y1 || 0, e.short ? 5 : 10);
  Sound.sfx('chRewind', e.short ? 0.6 : 1);
  if (!e.short) Camera.shake(4, 0.2);
};

// ---------- Areia Pesada ----------
// a areia acumula nos pés do alvo enquanto durar a lentidão e escorre pelas pernas
FXD.chSandPile = {
  life: 2.4,
  draw(ctx, e, age, env) {
    const S = e.view.S, D = env.M && env.M.fighters[e.slot];
    if (!S || !D) return;
    if (D.moveT <= 0 && age > 0.3) { e.life = Math.min(e.life, age + 0.2); }
    const grow = Math.min(1, age / 0.25), out = Math.max(0, Math.min(1, (e.life - age) / 0.2)), rr = rng(e.seed);
    ctx.save();
    ctx.globalAlpha = out;
    for (const foot of [S.fB, S.fF]) {
      const g = ctx.createLinearGradient(0, foot[1] - 22, 0, foot[1] + 2);
      g.addColorStop(0, '#f2d796'); g.addColorStop(1, '#b08a45');
      ctx.fillStyle = g;
      ctx.beginPath();
      const w = 28 * grow, h = 22 * grow;
      ctx.moveTo(foot[0] - w, foot[1] + 2);
      ctx.bezierCurveTo(foot[0] - w * 0.55, foot[1] - h * 0.9, foot[0] + w * 0.45, foot[1] - h * 1.5, foot[0] + w, foot[1] + 2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,64,24,0.5)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // grãos caindo das canelas
    ctx.fillStyle = '#f6dc98';
    for (const [k, f] of [[S.kF, S.fF], [S.kB, S.fB]]) {
      for (let i = 0; i < 7; i++) {
        const u = (rr() + age * (1 + rr())) % 1;
        circle(ctx, lerp(k[0], f[0], 0.3) + (rr() - 0.5) * 16, lerp(k[1], f[1], u), 1.2); ctx.fill();
      }
    }
    ctx.restore();
  },
};
FXP.events.chronoSandHit = (e, G) => {
  const dv = G.views[e.target];
  if (dv) Effects.spawn('chSandPile', { view: dv, slot: e.target, life: e.t / 60 + 0.3, layer: 'mid' + e.target });
  Sound.sfx('chSand', 1);
};

// ---------- golpes: eventos do roteiro ----------
Object.assign(FXP.moves, {
  chWhoosh() { Sound.sfx('whoosh', 0.6, { pitch: 0.85 }); },
  chTickFx(F, view) {
    Sound.sfx('chTick', 0.9);
    const S = view.S;
    Effects.spawn('chDialPop', { p: [S.head[0] - F.face * 30, S.head[1] - 40], r: 22, hour: 1, a: 0.7 });
  },
  chBellHit() { Sound.sfx('chBell', 0.8); },
  chStepFx(F) {
    Particles.burst(PT.DUST, F.x - F.face * 20, -3, 5, { dir: F.face > 0 ? 180 : 0, spread: 50, speed: 220, size: 8, life: 0.45, alpha: 0.45, grow: 1.3, drag: 3, rgb: CH_SAND });
  },
  chStep(F) { FXP.moves.chStepFx(F); Sound.sfx('whoosh', 0.4, { pitch: 1.1 }); },
  chPlantFx(F, view) {
    const S = view.S, p = S.tip || [F.x, 0];
    Particles.burst(PT.DUST, p[0], -3, 8, { dir: -90, spread: 110, speed: 170, size: 8, life: 0.5, alpha: 0.5, grow: 1.3, drag: 3, rgb: CH_SAND });
    Sound.sfx('chGearHit', 0.4);
  },
  chNoonDrop(F, view) {
    const p = view.S.tip || [F.x + F.face * 120, 0];
    Effects.spawn('ring', { p: [p[0], -3], r0: 10, r1: 130, squash: 0.2, w: 4, color: CH_RGB, life: 0.3 });
    Particles.burst(PT.DUST, p[0], -3, 12, { dir: -90, spread: 150, speed: 260, size: 9, life: 0.5, alpha: 0.5, grow: 1.4, drag: 3, rgb: CH_SAND });
    Camera.shake(6, 0.2);
  },
  chRiseUp(F) {
    Effects.spawn('chArc', { p: [F.x + F.face * 60, F.y - 100], r: 120, a0: F.face > 0 ? 1.2 : Math.PI - 1.2, a1: F.face > 0 ? -1.3 : Math.PI + 1.3, life: 0.24 });
    Sound.sfx('whoosh', 0.7, { pitch: 0.75 });
  },
  chDashTrail(F, view) {
    for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: [F.x - F.face * i * 26, F.y - 96], r0: 6, r1: 40 + i * 14, w: 2, color: CH_SAND_RGB, life: 0.28, alpha: 0.6 });
    Effects.spawn('chGearBits', { p: [F.x, F.y - 90], dir: -F.face, n: 5, s: 0.9 });
    Sound.sfx('chSpring', 0.7);
    void view;
  },
  chSandThrow(F) {
    const x = F.x + F.face * 90;
    Particles.burst(PT.DUST, x, -6, 18, { dir: F.face > 0 ? -10 : 190, spread: 40, speed: 460, size: 8, life: 0.55, alpha: 0.65, grow: 1.1, drag: 2.6, rgb: CH_SAND });
    Sound.sfx('chSand', 0.9);
  },
  chClockUp(F, view) {
    const S = view.S;
    Effects.spawn('chDialPop', { p: [S.hip[0] + F.face * 50, S.hip[1] - 60], r: 40, hour: 6, life: 0.3, a: 0.5 });
    Effects.spawn('chArc', { p: [S.hip[0] + F.face * 20, S.hip[1] - 40], r: 150, a0: F.face > 0 ? 1.4 : Math.PI - 1.4, a1: F.face > 0 ? -1.6 : Math.PI + 1.6, life: 0.3 });
    Sound.sfx('chBell', 0.5); Sound.sfx('whoosh', 0.8, { pitch: 0.7 });
  },
  chSpring(F, view) {
    const h = view.S.hB;
    Effects.spawn('ring', { p: h, r0: 4, r1: 34, w: 2, color: CH_SAND_RGB, life: 0.2, alpha: 0.7 });
    Sound.sfx('chSpring', 0.8);
  },
  chBoltCast(F, view) {
    const h = view.S.hB;
    Effects.spawn('chDialPop', { p: h, r: 30, back: true, life: 0.25 });
    Sound.sfx('chTick', 1); Sound.sfx('chSpring', 0.5);
  },
  chSlamLand(F) {
    Effects.spawn('ring', { p: [F.x, -3], r0: 10, r1: 180, squash: 0.2, w: 5, color: CH_RGB, life: 0.36 });
    Particles.burst(PT.DUST, F.x, -3, 22, { dir: -90, spread: 170, speed: 380, size: 9, life: 0.7, alpha: 0.6, grow: 1.3, drag: 2.6, rgb: CH_SAND });
    Decals.scorch(F.x, 60, '150,110,50', 0.25);
    Camera.shake(8, 0.25);
    Sound.sfx('chGearHit', 0.9); Sound.sfx('chSand', 0.7);
  },
  // Hora Final: o tempo para
  chWorldStop(F) {
    Effects.spawn('chWorldStopFx', { slot: F.slot, layer: 'screen' });
    Effects.spawn('chBigDial', { slot: F.slot });
    Sound.sfx('chStop', 1);
  },
  chTimeWalk() { Sound.sfx('chTick', 0.7); },
  chXSlash(F, view) {
    const S = view.S;
    Effects.spawn('chArc', { p: [S.hip[0], S.hip[1] - 30], r: 200, a0: F.face > 0 ? -1.3 : Math.PI + 1.3, a1: F.face > 0 ? 0.9 : Math.PI - 0.9, life: 0.28 });
    Sound.sfx('chCutBig', 1);
  },
  // locomoção: o salto de quadro
  'dash.chrono': (F, view) => {
    Effects.spawn('ring', { p: [F.x, F.y - 96], r0: 8, r1: 60, w: 2.5, color: CH_SAND_RGB, life: 0.24, alpha: 0.6 });
    FXP.moves.chStepFx(F); void view;
    Sound.sfx('chTick', 0.5);
  },
  'airdash.chrono': (F) => {
    Effects.spawn('ring', { p: [F.x, F.y - 96], r0: 8, r1: 70, w: 2.5, color: CH_SAND_RGB, life: 0.24, alpha: 0.6 });
    Sound.sfx('chTick', 0.5);
  },
});

// ---------- Hora Final ----------
function chStopActive(e, env) {
  const M = env.M;
  if (!M) return false;
  if (M.freeze && M.freeze.slot === e.slot) return true;
  if (M.cine && M.cine.id === 'horaFinal' && M.cine.f < CINE.horaFinal.final.f) return true;
  const F = M.fighters[e.slot];
  return !!F && F.st === 'attack' && F.mv === 'X' && F.mf < 98;
}
function chStopK(e, env, age) {
  const tgt = chStopActive(e, env) ? 1 : 0;
  const dt = Math.max(0, age - (e.last || 0)); e.last = age;
  e.k = (e.k || 0) + (tgt - (e.k || 0)) * (1 - Math.exp(-dt * (tgt ? 10 : 7)));
  if (!tgt && e.k < 0.015 && age > 0.4) e.life = age;
  return e.k;
}
// o mundo perde a cor: filtro por cima de tudo, grãos parados no ar e a vinheta
FXD.chWorldStopFx = {
  life: 14,
  draw(ctx, e, age, env) {
    const k = chStopK(e, env, age), V = env.V;
    if (k < 0.01 || !V) return;
    ctx.save();
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = `rgba(128,128,128,${0.93 * k})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
    ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = `rgba(190,150,88,${0.5 * k})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
    ctx.globalCompositeOperation = 'source-over';
    // grãos de areia parados no ar: não caem, só cintilam
    const rr = rng(e.seed);
    for (let i = 0; i < 90; i++) {
      const x = V.x + rr() * V.w, y = V.y + rr() * V.h, r = 0.8 + rr() * 2.2, tw = 0.5 + 0.5 * Math.sin(age * 3 + rr() * 9);
      ctx.fillStyle = `rgba(255,232,170,${k * (0.25 + 0.55 * tw)})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    const g = ctx.createRadialGradient(V.x + V.w / 2, V.y + V.h / 2, V.h * 0.3, V.x + V.w / 2, V.y + V.h / 2, Math.max(V.w, V.h) * 0.7);
    g.addColorStop(0, 'rgba(30,20,8,0)'); g.addColorStop(1, `rgba(30,20,8,${0.55 * k})`);
    ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    ctx.restore();
  },
};
// mostrador gigante atrás da luta: os ponteiros disparam ao contrário
FXD.chBigDial = {
  layer: 'back', life: 14,
  draw(ctx, e, age, env) {
    const k = chStopK(e, env, age), M = env.M;
    if (k < 0.01 || !M) return;
    const [A, B] = M.fighters, x = (A.x + B.x) / 2, r = 330 * (0.82 + 0.18 * Ease.o(Math.min(1, age * 2.4)));
    ctx.save();
    ctx.globalAlpha = 0.7 * k;
    ctx.translate(x, -230);
    chDialFace(ctx, r, chLook(), -age * 2.4, -age * 1.6 % 1, -age * 0.24 % 1, 0, true);
    ctx.restore();
  },
};
// um eco na cinemática: sobe do chão em poeira, arma e golpeia a vítima
FXD.chXEcho = {
  layer: 'screen', life: 0.62,
  // desenhado por cima do filtro do mundo parado: é a única coisa com cor na tela
  draw(ctx, e, age, env) {
    if (!env.V || !env.cam) return;
    Camera.apply(ctx, env.V, env.cam);
    const T = e.strike || 0.2;
    const C = CHARS.chrono;
    if (!e.A) { e.A = poseFromObject(C.lib[e.from]); e.B = poseFromObject(C.lib[e.to]); e.out = new Float32Array(NP); }
    const u = age < T ? Ease.i2(age / T) : 1;
    blendPose(e.A, e.B, u, e.out);
    const S = solvePose(e.out, C.R, e.x, e.y, e.face);
    const a = Math.min(1, age / 0.08) * (age > T + 0.2 ? Math.max(0, 1 - (age - T - 0.2) / (e.life - T - 0.2)) : 1);
    chEchoFig(ctx, S, '246,196,92', 0.92 * a, 0, 0, age >= T - 0.02 ? 1 : 0.2);
  },
};
function chEchoSpawnAt(A, D, i, o = {}) {
  const [side, dist] = CH_X_SPOTS[i], [from, to] = CH_X_POSES[i];
  const x = D.x + side * A.face * dist;
  return Effects.spawn('chXEcho', Object.assign({ x, y: Math.max(D.y + 34, -70), face: -side * A.face, from, to, strike: 0.2 }, o));
}
// o vidro da ampulheta estilhaça sobre a tela
FXD.chGlassShards = {
  life: 0.85,
  draw(ctx, e, age, env) {
    const V = env.V;
    if (!V) return;
    const k = age / e.life, rr = rng(e.seed), cx = V.x + V.w / 2, cy = V.y + V.h / 2;
    ctx.save();
    for (let i = 0; i < 46; i++) {
      const a = rr() * TAU, r0 = rr() * V.h * 0.2, sp = 300 + rr() * 1100, sz = (10 + rr() * 42) * (V.h / 720), rot = rr() * 6 + age * (rr() - 0.5) * 12;
      const x = cx + Math.cos(a) * (r0 + sp * age), y = cy + Math.sin(a) * (r0 + sp * age) + 700 * age * age;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(rot);
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.fillStyle = i % 3 ? 'rgba(214,232,255,0.3)' : 'rgba(255,226,150,0.45)';
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-sz * 0.5, sz * 0.3); ctx.lineTo(sz * 0.1, -sz * 0.6); ctx.lineTo(sz * 0.6, sz * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};
Object.assign(Supreme.extra, {
  chStopDeep() { ScreenFX.darkTarget = 0.5; Sound.sfx('chBell', 0.5); },
  chEchoRise(e, G, A, D) {
    const i = e.o.i;
    const E = chEchoSpawnAt(A, D, i, { strike: 12 / 60 });
    Particles.burst(PT.DUST, E.x, E.y - 3, 10, { dir: -90, spread: 90, speed: 240, size: 8, life: 0.5, alpha: 0.6, grow: 1.2, drag: 3, rgb: CH_SAND });
    Sound.sfx('chTick', 1);
  },
  chEchoHit(e, G, A, D) {
    const x = D.x, y = D.y - 110, i = e.o.i;
    Effects.spawn('chDialPop', { p: [x, y - 80], r: 36, hour: (i + 1) * 2 });
    Effects.spawn('chArc', { p: [x, y], r: 130, a0: i * 1.3, a1: i * 1.3 + 2.4, life: 0.22 });
    Effects.spawn('chGearBits', { p: [x, y], dir: i % 2 ? 1 : -1, n: 7, s: 1.2 });
    Camera.shake(4, 0.14);
  },
  // os cinco juntos
  chEchoAll(e, G, A, D) {
    for (let i = 0; i < 5; i++) chEchoSpawnAt(A, D, i, { strike: 18 / 60, life: 0.72 });
    Sound.sfx('chSpring', 1); Sound.sfx('chTick', 1);
  },
  chGlass(e, G, A, D, av) {
    if (av && av.extra) av.extra.brokenUntil = G.time + 2.4;
    Effects.spawn('chGlassShards', { layer: 'screen' });
    Particles.burst(PT.SHARD, A.x, -90, 26, { dir: -90, spread: 180, speed: 460, size: 6, life: 0.9, alpha: 0.9, drag: 2.2, grav: 1100, rgb: [236, 226, 200] });
    Particles.burst(PT.DUST, A.x, -60, 26, { dir: -90, spread: 170, speed: 320, size: 8, life: 1, alpha: 0.7, grow: 1.1, drag: 2, grav: 400, rgb: CH_SAND });
    Sound.sfx('chGlass', 1);
  },
  // a cor volta de uma vez
  chTimeBack(e, G, A, D) {
    ScreenFX.darkTarget = 0;
    ScreenFX.doFlash(0.65, '255,240,200');
    ScreenFX.doInvert(2);
    Effects.spawn('ring', { p: [D.x, D.y - 110], r0: 20, r1: 420, w: 12, color: CH_RGB, life: 0.55 });
    Effects.spawn('chGearBits', { p: [D.x, D.y - 110], dir: 1, n: 12, s: 1.7 });
    Effects.spawn('chGearBits', { p: [D.x, D.y - 110], dir: -1, n: 12, s: 1.7 });
    Decals.scorch(D.x, 130, '120,84,30', 0.45);
    Camera.shake(18, 0.5);
    Sound.sfx('chBell', 1);
    void A;
  },
});

// ---------- projéteis ----------
// o mostrador pequeno do Rebobina, girando ao contrário, com um halo e grãos atrás
PROJ.rewindBolt.draw = (ctx, P, x, y) => {
  const t = P.t / 60, r = 26;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
  g.addColorStop(0, `rgba(${CH_RGB},0.55)`); g.addColorStop(1, 'rgba(242,196,104,0)');
  ctx.fillStyle = g; circle(ctx, x, y, r * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  // cauda de areia
  ctx.fillStyle = 'rgba(240,214,150,0.75)';
  const rr = rng(P.id * 7);
  for (let i = 0; i < 14; i++) {
    const u = rr(), o = (rr() - 0.5) * 28 * u;
    circle(ctx, x - P.face * (22 + u * 90 + (t * 240 * (0.4 + rr())) % 26), y + o, 1 + rr() * 1.6 * (1 - u)); ctx.fill();
  }
  ctx.translate(x, y);
  chDialFace(ctx, r, chLook(), -t * 8, -t * 3 % 1, -t * 0.7 % 1, 0, false);
  ctx.restore();
};
// a areia rasteira: nuvem baixa com grãos e uma crista
PROJ.sandCloud.draw = (ctx, P, x) => {
  const rr = rng(P.id * 13), t = P.t / 60;
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const ox = (rr() - 0.5) * 120, h = 8 + rr() * 22, r = 12 + rr() * 20, w = Math.sin(t * 14 + i) * 3;
    ctx.fillStyle = `rgba(226,188,112,${0.32 + rr() * 0.3})`;
    ctx.beginPath(); ctx.ellipse(x + ox - P.face * t * 30, -h * 0.55 + w, r, h * 0.7, 0, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#f6dc98';
  for (let i = 0; i < 34; i++) {
    const u = rr(), ox = (u - 0.5) * 130 + P.face * ((t * 420 * (0.4 + rr())) % 44), oy = -3 - rr() * 40 * (1 - Math.abs(u - 0.5));
    circle(ctx, x + ox, oy, 0.9 + rr() * 1.5); ctx.fill();
  }
  ctx.restore();
};
PROJ.chQuake.draw = (ctx, P, x) => {
  const k = P.t / P.life, r = 50 + P.t * 13, rr = rng(P.id * 3);
  ctx.save();
  ctx.fillStyle = `rgba(226,188,112,${0.6 * (1 - k)})`;
  for (let i = 0; i < 9; i++) {
    const u = rr(), xx = x + P.face * r * u;
    ctx.beginPath(); ctx.ellipse(xx, -8 - rr() * 16 * (1 - k), 16 + rr() * 12, 7 + rr() * 8, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
};
