// Efeitos do supremo do Mestre das Marionetes (Teatro das Almas): os fios dourados que descem do
// alto da tela e prendem a cabeça, os pulsos e os joelhos do oponente durante toda a cinemática, os
// puxões que o sacodem, as batidas no chão quando ele é girado por cima do titereiro, o holofote da
// reverência e o corte dos fios (que se partem e flutuam) no golpe final.
'use strict';

// fios dourados do céu presos no oponente: seguem o esqueleto da vítima; cortados, afrouxam e somem
FXD.goldStrings = {
  layer: 'front', life: 4,
  draw(ctx, e, age, env) {
    const S = e.view.S;
    if (!S) return;
    const cam = env.cam, V = env.V || Display.view;
    const top = cam.y - V.h / 2 / cam.s - 50;
    const alive = e.alive ? e.alive() : true;
    if (!alive && e.cutAt === undefined) e.cutAt = age;
    const cut = e.cutAt !== undefined ? Math.min(1, (age - e.cutAt) / 0.5) : 0;
    if (cut >= 1) { e.life = Math.min(e.life, age); return; }
    const grow = Ease.o(Math.min(1, age / 0.25));
    const rr = rng(e.seed);
    const targets = [[S.head, -40], [S.hF, 28], [S.hB, -70], [S.kF, 62], [S.kB, -14]];
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < targets.length; i++) {
      const [p, off] = targets[i];
      const a = [S.hip[0] + off + (rr() - 0.5) * 20, top];
      const b = [lerp(a[0], p[0], grow), lerp(a[1], p[1], grow)];
      // cortado: a ponta cai e o fio ondula solto
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const u = j / 10, wob = cut > 0 ? Math.sin(u * 9 + age * 11 + i) * 30 * cut * u : Math.sin(u * 5 + age * 6 + i) * 3;
        pts.push([lerp(a[0], b[0], u) + wob, lerp(a[1], b[1], u) + cut * 220 * u * u]);
      }
      const al = 1 - cut;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,222,130,${0.25 * al})`; ctx.lineWidth = 7;
      poly(ctx, pts); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = `rgba(120,80,20,${0.7 * al})`; ctx.lineWidth = 2.4;
      poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(255,236,170,${0.95 * al})`; ctx.lineWidth = 1.2;
      poly(ctx, pts); ctx.stroke();
      // brilho correndo
      const u0 = (age * 0.6 + i * 0.2) % 1, j0 = Math.floor(u0 * 9);
      ctx.strokeStyle = `rgba(255,255,240,${al})`; ctx.lineWidth = 2;
      poly(ctx, [pts[j0], pts[j0 + 1]]); ctx.stroke();
      // argola dourada no ponto preso
      if (cut === 0) { ctx.strokeStyle = 'rgba(255,222,130,0.95)'; ctx.lineWidth = 1.8; circle(ctx, p[0], p[1], 5); ctx.stroke(); }
    }
    ctx.restore();
  },
};

Object.assign(Supreme.extra, {
  // os fios descem do céu e prendem o oponente; o holofote cai sobre o palco
  ppDescend(e, G, A, D, av, dv) {
    const fin = CINE.soulTheatre.final.f;
    Effects.spawn('goldStrings', { view: dv, alive: () => !!(G.M.cine && G.M.cine.f < fin - 6), life: 4, layer: 'mid' + e.target });
    Effects.spawn('spotlight', { p: [D.x, 0], w: 150, life: 2.4, color: '255,222,130' });
    Effects.spawn('ring', { p: [D.x, D.y - 110], r0: 10, r1: 160, w: 5, color: '255,222,130', life: 0.4 });
    for (let i = 0; i < 5; i++) Particles.burst(PT.SPARK, D.x + (i - 2) * 30, D.y - 200, 4, { dir: 90, spread: 20, speed: 900, size: 2.4, life: 0.4, drag: 2, grav: 1200, rgb: [255, 236, 170] });
    Sound.sfx('theatre', 1); Sound.sfx('strings', 0.9);
    Camera.shake(6, 0.3);
  },
  // o puxão que sacode o pendurado
  ppJolt(e, G, A, D, av, dv) {
    const S = dv.S;
    for (const p of [S.hF, S.hB, S.head]) sparks(p[0], p[1], 5, [255, 236, 180], 1, 380, 360);
    Sound.sfx('strings', 0.8); Camera.shake(4, 0.15);
  },
  // a marionete dança: caixinha de música e notas
  ppDanceTune(e, G, A, D) {
    Particles.burst(PT.EMBER, D.x, D.y - 150, 12, { dir: -90, spread: 160, speed: 220, size: 3.4, life: 1, drag: 2, grav: -120, alpha: 1, rgb: [205, 175, 255] });
    Sound.sfx('theatre', 0.7);
  },
  // o titereiro puxa os fios: o oponente voa por cima dele
  ppHaul(e, G, A, D, av, dv) {
    const S = dv.S;
    for (const p of [S.hF, S.hB, S.head]) sparks(p[0], p[1], 6, [255, 225, 180], A.x > D.x ? -1 : 1, 520, 200);
    Effects.spawn('speedlines', { dir: A.x > D.x ? -1 : 1, life: 0.3, alpha: 0.45 });
    Sound.sfx('strings', 1); Sound.sfx('whoosh', 0.8, { pitch: 0.7 });
  },
  // girado por cima da cabeça, o oponente bate no palco
  ppSlam(e, G, A, D) {
    Decals.crack(D.x, 90, 9, 5); Decals.scorch(D.x, 140, '40,24,60', 0.45);
    Effects.spawn('ring', { p: [D.x, 0], r0: 20, r1: 260, squash: 0.18, w: 8, life: 0.5, color: '200,170,255' });
    Particles.burst(PT.DEBRIS, D.x, -4, 14, { dir: -90, spread: 140, speed: 620, size: 7, life: 1.4, drag: 0.4, grav: 1500, spin: 14, rgb: [70, 60, 58] });
    Particles.burst(PT.DUST, D.x, -4, 10, { dir: -90, spread: 170, speed: 320, size: 14, life: 0.55, alpha: 0.34, grow: 1.6, drag: 3, rgb: DUST_RGB });
    Camera.shake(18, 0.45); Sound.sfx('stomp', 1); Sound.sfx('woodHit', 0.8);
  },
  // a reverência: holofote no titereiro e os aplausos de notas
  ppBow(e, G, A) {
    Effects.spawn('spotlight', { p: [A.x, 0], w: 130, life: 1.6, color: '215,190,255' });
    Particles.burst(PT.EMBER, A.x, -150, 10, { dir: -90, spread: 140, speed: 180, size: 3, life: 1.1, drag: 2, grav: -100, alpha: 1, rgb: [255, 222, 130] });
    Sound.sfx('theatre', 0.8);
  },
  // o corte dos fios: clarão, faíscas douradas e os fios se partindo
  ppCut(e, G, A, D, av) {
    const S = av.S;
    sparks(S.hB[0], S.hB[1], 16, [255, 240, 200], A.face, 700, 160);
    Effects.spawn('impact', { p: [S.hB[0], S.hB[1]], size: 60, spikes: 7, color: '255,222,130', spikeColor: '255,250,230', life: 0.2 });
    ScreenFX.doFlash(0.2, '255,230,170');
    Sound.sfx('stringsCut', 1);
    Camera.shake(6, 0.25);
  },
});
