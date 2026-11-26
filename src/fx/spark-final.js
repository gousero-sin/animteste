// Última Volta: o supremo da Faísca. O tempo quase para: a cor some, a música some, restam as rodas. Ela dá três voltas no palco
// inteiro, sobe as duas paredes, atravessa o oponente congelado com linhas de luz, e cada volta deixa um arco parado no ar. Freia
// longe, de costas, e não olha. O tempo volta de uma vez: todas as linhas caem no corpo dele no mesmo quadro. Só apresentação: o
// roteiro e o dano estão em CINE.fscUltima* (moves/spark-special.js).
'use strict';

const FSC_X_LINE_ON = [[255, 176, 46], [31, 183, 176], [255, 244, 200]];

// o escuro do tempo parado: tudo fica frio e sem cor, menos as linhas (sem depender do pós)
FXD.fscXDim = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const c = env.M.cine;
    if (!c || !String(c.id).startsWith('fscUltima') || c.f >= FSC_X_FINAL) { e.life = Math.min(e.life, age); return; }
    const V = env.V, a = clamp(c.f / 8, 0, 1) * 0.58;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(14,22,30,${a})`;
    ctx.fillRect(V.x, V.y, V.w, V.h);
  },
};
// as linhas de luz: o caminho das rodas gravado no ar, volta por volta. Fica parado até o tempo voltar
FXD.fscXLines = {
  layer: 'back', life: 9,
  step(e, age, env) {
    const c = env.M.cine;
    if (!c || !String(c.id).startsWith('fscUltima')) { if (!e.gone) { e.gone = true; e.end = age; e.life = age + 0.05; } return; }
    const A = env.M.fighters[c.a];
    if (c.f <= FSC_X_LAPS[2][1] + 4) {
      // o quadril anda numa elipse lisa; o corpo em cadeia treme, a linha não
      const lap = e.laps[e.laps.length - 1];
      if (lap && A.sf !== e.lastF) { e.lastF = A.sf; lap.push([A.x, A.y - FSC_X_HIP * 0.2]); }
    }
    // restam as rodas: um toque a cada poucos quadros, mais rápido a cada volta
    if (c.f >= 6 && c.f < FSC_X_BRAKE_END) {
      const every = c.f < 62 ? 5 : c.f < 102 ? 4 : 3;
      if (c.f % every === 0 && c.f !== e.lastT) { e.lastT = c.f; Sound.sfx('fscRoll', 0.8, { pitch: 1.2 + c.f * 0.004 }); }
    }
    if (c.f >= FSC_X_FINAL && !e.fall) { e.fall = true; e.fallAt = age; e.life = age + 0.42; e.vx = env.M.fighters[1 - c.a].x; e.vy = env.M.fighters[1 - c.a].y - 110; }
  },
  draw(ctx, e, age) {
    // o tempo voltou: a linha inteira fecha no corpo dele
    const k = e.fall ? clamp((age - e.fallAt) / 0.14, 0, 1) : 0, fade = e.fall ? clamp(1 - (age - e.fallAt - 0.1) / 0.3, 0, 1) : 1;
    const to = p => (k ? [lerp(p[0], e.vx, Ease.i2(k)), lerp(p[1], e.vy, Ease.i2(k))] : p);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = fade;
    e.laps.forEach((lap, i) => {
      if (lap.length < 2) return;
      const pts = catmullPts(lap.filter((_, q) => q % 2 === 0 || q === lap.length - 1).map(to), 2), col = FSC_X_LINE_ON[i % 3];
      ctx.strokeStyle = '#17110f'; ctx.lineWidth = 9; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgb(${col[0]},${col[1]},${col[2]})`; ctx.lineWidth = 4.8; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 1.5; poly(ctx, pts); ctx.stroke();
    });
  },
};
// as faíscas e os riscos da passagem ficam parados no ar: só caem quando o tempo volta
FXD.fscXHang = {
  layer: 'front', life: 9,
  step(e, age, env) {
    const c = env.M.cine;
    if (!c || c.f >= FSC_X_FINAL) { if (!e.go) { e.go = true; e.goAt = age; e.life = age + 0.5; } }
  },
  draw(ctx, e, age) {
    const u = e.go ? age - e.goAt : 0, rr = rng(e.seed);
    ctx.lineCap = 'round';
    ctx.globalAlpha = e.go ? clamp(1 - u / 0.5, 0, 1) : 1;
    for (let i = 0; i < e.n; i++) {
      const dx = (rr() - 0.5) * e.spread, dy = (rr() - 0.5) * e.spread * 0.7;
      const a = rr() * TAU, L = 5 + rr() * 11, vx = Math.cos(a) * (500 + rr() * 500), vy = Math.sin(a) * (500 + rr() * 500);
      const x = e.p[0] + dx + vx * u, y = e.p[1] + dy + vy * u + 900 * u * u;
      const tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L;
      ctx.strokeStyle = '#17110f'; ctx.lineWidth = 3.2; poly(ctx, [[x, y], [tx, ty]]); ctx.stroke();
      ctx.strokeStyle = i % 3 ? '#ffb02e' : '#fff4c8'; ctx.lineWidth = 1.6; poly(ctx, [[x, y], [tx, ty]]); ctx.stroke();
    }
    // o corte da passagem, em cruz sobre o corpo
    if (e.cut) {
      ctx.strokeStyle = '#17110f'; ctx.lineWidth = 8;
      poly(ctx, [[e.p[0] - e.cut, e.p[1] + e.tilt], [e.p[0] + e.cut, e.p[1] - e.tilt]]); ctx.stroke();
      ctx.strokeStyle = '#fff4c8'; ctx.lineWidth = 3;
      poly(ctx, [[e.p[0] - e.cut, e.p[1] + e.tilt], [e.p[0] + e.cut, e.p[1] - e.tilt]]); ctx.stroke();
    }
  },
};

Object.assign(FXP.moves, {
  // ela dá um toque no fone: é aí que a música some
  fscXPhones(F, view) {
    if (view.S) Effects.spawn('ring', { p: view.S.head.slice(), r0: 8, r1: 54, w: 3, life: 0.24, color: '31,183,176' });
    if (typeof Music !== 'undefined') Music.duck(0.18, 1.4);
  },
  fscXLaunch(F, view) {
    if (view.extra && view.S) view.extra.spark(view.S.fB[0], -3, 22, -F.face, 800, 0.8);
    Decals.skid(F.x, 180, F.face);
    Effects.spawn('fscSpeed', { slot: F.slot, life: 0.3 });
    Kairos.shot({ dur: 0.34, zoom: [[0, 0], [0.08, 0.08], [0.34, 0]], dutch: [[0, 0], [0.08, F.face * 1.8], [0.34, 0]] });
  },
});

Object.assign(Supreme.extra, {
  // o tempo para: a cor sai, a música some
  fscXStop(e, G, A) {
    Effects.spawn('fscXDim', { life: 8 });
    Effects.spawn('fscXLines', { laps: [], life: 9 });
    ScreenFX.darkTarget = 0; ScreenFX.barsTarget = 1;
    if (typeof Music !== 'undefined') Music.duck(0.02, FSC_X_FINAL / 60);
    Kairos.grade({ sat: 0.08, tint: [0.92, 0.98, 1.08], contrast: 1.18 }, FSC_X_FINAL / 60, 1);
    Kairos.ramp(0.45, 0.28);
    Kairos.blur(A.x, A.y - 90, 0.5, 0.3);
    Sound.sfx('fscStopTime', 1);
  },
  // cada volta é um arco novo, numa cor
  fscXLap(e) {
    const L = Effects.list.find(q => q.type === 'fscXLines');
    if (L) L.laps.push([]);
    Sound.sfx('fscPipeUp', 0.5 + e.o.n * 0.12);
    Kairos.shot({ dur: 0.8, zoom: [[0, 0], [0.4, -0.02 * e.o.n], [0.8, 0]], dutch: [[0, 0], [0.4, (e.o.n % 2 ? 1 : -1) * 1.2], [0.8, 0]] });
  },
  // atravessou: o corte e as faíscas ficam parados onde estão
  fscXPass(e, G, A, D) {
    const n = e.o.n;
    Effects.spawn('fscXHang', { p: [D.x, D.y - 90 - n * 10], n: 16, spread: 170, cut: 74 + n * 8, tilt: (n % 2 ? 1 : -1) * (12 + n * 8), life: 9 });
    Sound.sfx('whoosh', 0.8);
    Kairos.wave(D.x, D.y - 90, { amp: 7, r: 220, life: 0.26 });
    Kairos.light(D.x, D.y - 90, [255, 190, 110], 260, 0.2, 0.6);
    Camera.shake(3, 0.1);
  },
  // tocou a parede: chove faísca de lá, e fica parada também
  fscXWall(e, G, A) {
    const lim = ARENA.half - ARENA.wallPad, side = e.o.side * A.face;
    Effects.spawn('fscXHang', { p: [side * (lim - 10), -FSC_X_RY], n: 10, spread: 170, life: 9 });
    FXP.wallDust(side, -FSC_X_RY, 0.7);
    Sound.sfx('fscGrind', 0.5);
    Camera.shake(2, 0.08);
  },
  fscXBrakeFx(e, G, A, D, av) {
    Sound.sfx('fscSkid', 1);
    Decals.skid(A.x, 240, A.face);
    if (av.extra && av.S) av.extra.spark(av.S.fF[0], -3, 36, A.face, 880, 0.8);
    Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.3, 0.05], [0.6, 0.02]], dutch: [[0, 0], [0.3, A.face * -1.1], [0.6, 0]] });
  },
  // o silêncio: só uma roda que ainda gira
  fscXSilence(e, G, A) {
    Sound.sfx('fscRoll', 0.4, { pitch: 0.7 });
    Effects.spawn('fscTag', { p: [A.x, A.y - 250], text: 'ÚLTIMA VOLTA', size: 40, color: '#ffd27a', life: 1.4 });
  },
  // ela estala os dedos, de costas
  fscXSnap(e, G, A, D, av) {
    Sound.sfx('fscSnap', 1);
    if (av.S) Effects.spawn('fscStar', { p: av.S.hF.slice(), size: 18, spikes: 6, color: '#fff4c8', core: '#ffffff', life: 0.1 });
  },
  // o tempo volta de uma vez: tudo bate junto
  fscXBack(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(1, 0.3);
    const x = D.x, y = D.y - 110;
    Effects.spawn('fscStar', { p: [x, y], size: 190, spikes: 17 });
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 720, w: 16, life: 0.5, color: '255,176,46' });
    Effects.spawn('ring', { p: [x, y], r0: 30, r1: 480, w: 10, life: 0.42, color: '31,183,176' });
    Kairos.ramp(0.22, 0.55);
    Kairos.wave(x, y, { amp: 45, r: 900, life: 0.8 });
    Kairos.chroma(1, 0.7);
    Kairos.bloom(0.8, 0.5);
    Kairos.blur(x, y, 1, 0.5);
    Kairos.shot({ dur: 0.9, zoom: [[0, 0], [0.08, 0.14], [0.9, 0]], dutch: [[0, 0], [0.08, 3], [0.9, 0]], panX: [[0, 0], [0.08, A.face * 26], [0.9, 0]] });
    Kairos.debris('fscBolt', x, y, 18, { spread: 360, speed: 860, size: 6, life: 1.2, colors: FSC_DEBRIS_COLORS, grav: 1500, z: 40, vz: 120 });
    Kairos.debris('fscWheelBit', x, y, 6, { spread: 360, speed: 640, size: 10, life: 1.4, colors: FSC_DEBRIS_COLORS, grav: 1500, z: 40, vz: 100 });
    Decals.crack(x, 110, 9, 4);
    Camera.shake(30, 0.7); Camera.kick(0.16);
    ScreenFX.doFlash(0.65, '255,214,160');
    Sound.sfx('fscFinal', 1);
    Sound.sfx('fscFinalHit', 1);
  },
  fscXEnd() { ScreenFX.barsTarget = 0; ScreenFX.darkTarget = 0; },
});
