// Efeitos do supremo do Carcereiro do Inferno (Condenação Eterna): as correntes que saem do chão e
// prendem os braços e a cintura do oponente, o gancho preso nele durante toda a cinemática, as
// batidas no chão quando ele é girado por cima da cabeça e o portão do inferno — um anel de fogo
// que se abre no chão e explode numa coluna de chamas e correntes.
'use strict';

// portão do inferno: buraco escuro com borda em brasa e rachaduras; depois de `erupt` s vira coluna
FXD.hellGate = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const [x] = e.p, R = e.r || 160, open = Ease.o(Math.min(1, age / 0.25));
    const fade = Math.min(1, (e.life - age) / 0.35), sq = 0.2, r = R * open;
    const rr = rng(e.seed);
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    // o abismo
    const g = ctx.createRadialGradient(x, 0, 0, x, 0, r);
    g.addColorStop(0, 'rgba(8,2,2,0.95)'); g.addColorStop(0.75, 'rgba(60,8,4,0.85)'); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, 0, r, r * sq, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    // borda serrilhada em brasa
    ctx.strokeStyle = `rgba(255,110,40,0.9)`; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = i / 28 * TAU, k = i % 2 ? 0.9 : 1.04;
      const px = x + Math.cos(a) * r * k, py = Math.sin(a) * r * k * sq;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.stroke();
    // rachaduras saindo do portão
    ctx.strokeStyle = `rgba(${EMBER_HOT},0.8)`; ctx.lineWidth = 1.8;
    for (let i = 0; i < 9; i++) {
      const a = rr() * TAU, l = r * (1.1 + rr() * 0.5);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, Math.sin(a) * r * sq);
      ctx.lineTo(x + Math.cos(a + 0.1) * l, Math.sin(a + 0.1) * l * sq); ctx.stroke();
    }
    // línguas de fogo na borda
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + (i / 9) * Math.PI, fx = x + Math.cos(a) * r * 0.92, h = (24 + 30 * Math.abs(Math.sin(age * 9 + i * 1.3))) * open;
      const fy = Math.sin(a) * r * sq * 0.92;
      const fg = ctx.createLinearGradient(fx, fy, fx, fy - h);
      fg.addColorStop(0, 'rgba(255,120,40,0.85)'); fg.addColorStop(1, 'rgba(255,50,20,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(fx - 9, fy); ctx.quadraticCurveTo(fx, fy - h * 0.6, fx + Math.sin(age * 7 + i) * 5, fy - h); ctx.quadraticCurveTo(fx + 3, fy - h * 0.4, fx + 9, fy); ctx.closePath(); ctx.fill();
    }
    // a erupção: coluna de fogo do inferno (corpo vermelho-escuro opaco e o miolo aceso por cima)
    if (age > e.erupt) {
      const k = Math.min(1, (age - e.erupt) / 0.12), w = R * 0.55 * (1 - 0.3 * Math.max(0, (age - e.erupt - 0.4) / 0.6)), h = 720 * k;
      const col = (wk, sway) => {
        ctx.beginPath(); ctx.moveTo(x - w * wk, 0);
        for (let i = 0; i <= 8; i++) ctx.lineTo(x - w * wk * (1 - i / 16) + Math.sin(age * 24 + i * 1.7) * 8 * sway, -h * i / 8);
        for (let i = 8; i >= 0; i--) ctx.lineTo(x + w * wk * (1 - i / 16) + Math.sin(age * 21 + i * 2.1) * 8 * sway, -h * i / 8);
        ctx.closePath(); ctx.fill();
      };
      ctx.globalCompositeOperation = 'source-over';
      const cg = ctx.createLinearGradient(x, -h, x, 0);
      cg.addColorStop(0, 'rgba(120,10,4,0)'); cg.addColorStop(0.3, 'rgba(176,24,8,0.88)'); cg.addColorStop(1, 'rgba(110,8,4,0.96)');
      ctx.fillStyle = cg; col(1, 1);
      const mg = ctx.createLinearGradient(x, -h, x, 0);
      mg.addColorStop(0, 'rgba(255,140,40,0)'); mg.addColorStop(0.35, 'rgba(255,120,30,0.9)'); mg.addColorStop(1, 'rgba(255,190,90,0.95)');
      ctx.fillStyle = mg; col(0.55, 1.4);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,220,150,0.35)'; col(0.18, 2);
    }
    ctx.restore();
  },
};

// correntes do chão presas nos braços e na cintura de quem está na cinemática
FXD.chainBind = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive()) { e.life = Math.min(e.life, age + 0.05); return; }
    const S = e.view.S;
    if (!S) return;
    const grow = Ease.o(Math.min(1, age / 0.2)), base = e.x0;
    const targets = [[S.hF, -110], [S.hB, 110], [ifWaist(S), -60], [ifWaist(S), 70]];
    for (const [p, off] of targets) {
      const a = [base + off, -2], b = [lerp(a[0], p[0], grow), lerp(a[1], p[1], grow)];
      const pts = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 10]); }
      drawChainLinks(ctx, pts, 0.9, 0.55);
    }
  },
};

Object.assign(Supreme.extra, {
  // as correntes saem do chão e prendem o oponente; o gancho do carcereiro fica preso nele
  ifChainsErupt(e, G, A, D, av, dv) {
    const fin = CINE.eternalDamnation.final.f;
    Effects.spawn('chainBurst', { p: [D.x, 0], n: 5, h: 260, life: 0.6 });
    // as correntes do chão seguram o oponente no lugar até o carcereiro arrancá-lo com o gancho (ifHaul)
    Effects.spawn('chainBind', { view: dv, x0: D.x, alive: () => !!(G.M.cine && G.M.cine.f < 26), life: 3, layer: 'mid' + e.target });
    Effects.spawn('hellGate', { p: [D.x, 0], r: 110, life: 0.8, erupt: 99 });
    if (av.chains) av.chains.pinF = () => (G.M.cine && G.M.cine.f < fin ? ifWaist(dv.S) : null);
    hellEmbers(D.x, -10, 16, -90, 80, 600);
    Sound.sfx('shackle', 1); Sound.sfx('chain', 0.9);
    Camera.shake(10, 0.35);
  },
  // o gancho arranca o oponente das correntes do chão (que se partem) e o arrasta até o carcereiro
  ifHaul(e, G, A, D, av, dv) {
    const S = dv.S;
    for (const p of [S.hF, S.hB, ifWaist(S)]) sparks(p[0], p[1], 8, [255, 225, 180], A.x > D.x ? -1 : 1, 520, 200);
    hellEmbers(D.x, -40, 10, -90, 160, 420);
    Particles.burst(PT.DUST, D.x, -4, 10, { dir: A.x > D.x ? 180 : 0, spread: 40, speed: 300, size: 13, flat: 0.25, life: 0.5, alpha: 0.32, grow: 1.5, drag: 3, rgb: DUST_RGB });
    Sound.sfx('chainHit', 0.9); Sound.sfx('whoosh', 0.8, { pitch: 0.7 });
  },
  ifWrap(e, G, A, D, av, dv) {
    const [x, y] = ifWaist(dv.S);
    sparks(x, y, 12, [255, 220, 170], 1, 420, 360);
    Sound.sfx('shackle', 0.9);
  },
  // girado por cima da cabeça, o oponente bate no chão em brasa
  ifSlam(e, G, A, D) {
    Decals.crack(D.x, 90, 9, 5); Decals.scorch(D.x, 160);
    Effects.spawn('ring', { p: [D.x, 0], r0: 20, r1: 260, squash: 0.18, w: 8, life: 0.5, color: HELL_RGB });
    Particles.burst(PT.DEBRIS, D.x, -4, 14, { dir: -90, spread: 140, speed: 620, size: 7, life: 1.4, drag: 0.4, grav: 1500, spin: 14, rgb: [70, 60, 58] });
    hellEmbers(D.x, -10, 20, -90, 120, 700);
    Camera.shake(18, 0.45); Sound.sfx('stomp', 1); Sound.sfx('fireHit', 0.8);
  },
  // o portão do inferno se abre embaixo do oponente e explode no golpe final
  ifHellGate(e, G, A, D) {
    const C = CINE.eternalDamnation;
    Effects.spawn('hellGate', { p: [D.x, 0], r: 180, life: 1.5, erupt: (C.final.f - e.f) / 60 });
    Sound.sfx('hellGate', 1);
    Camera.shake(8, 0.6);
  },
});
