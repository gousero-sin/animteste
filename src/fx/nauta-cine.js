// The Cosmos Upgrade — Nauta, a Astronauta à Deriva: a cena do supremo "Reentrada". O laço aperta, as botas acendem e os dois
// sobem até o céu escurecer; no alto aparece a curva do planeta com a atmosfera azul e as estrelas paradas, e lá o som some
// (a música abaixa, só se ouve a respiração no capacete) enquanto ela dá três socos. Na volta a queda vira fogo: um escudo de
// plasma laranja embaixo dos dois e o rastro subindo, a tela esquenta, e o pouso abre uma cratera. Ela se levanta, bate a
// poeira do visor e faz o polegar para cima. Tudo dirigido pelo quadro da cinemática (M.cine.f); roteiro e dano em
// CINE.nauReentry (moves/nauta-special.js).
'use strict';

const NAU_XC_FINAL = 262, NAU_XC_INK = [20, 22, 28], NAU_XC_PAPER = [255, 236, 214];
const nauXK = () => typeof Kairos !== 'undefined';
const nauXF = env => { const c = env.M && env.M.cine; return c && c.id === 'nauReentry' ? c.f : -1; };
const nauXPair = env => { const c = env.M.cine; return [env.M.fighters[c.a], env.M.fighters[1 - c.a]]; };
const nauXDuck = (level, secs) => { if (typeof Music !== 'undefined' && Music.duck) Music.duck(level, secs); };

// ---------- o fundo: céu que escurece, planeta, estrelas e o céu em brasa da reentrada ----------
FXD.nauXSpace = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const f = nauXF(env), V = env.V, t = env.time;
    if (f < 0 || f > NAU_XC_FINAL + 6) { e.life = Math.min(e.life, age); return; }
    // quanto de espaço (0 no palco, 1 em órbita) e quanto de fogo (reentrada)
    const space = f < 40 ? 0 : f < 86 ? Ease.io((f - 40) / 46) : f < 196 ? 1 : clamp(1 - (f - 196) / 30, 0, 1);
    const fire = f < 190 ? 0 : f < 214 ? (f - 190) / 24 : f < NAU_XC_FINAL - 4 ? 1 : clamp(1 - (f - NAU_XC_FINAL + 4) / 8, 0, 1);
    if (space <= 0 && fire <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (space > 0) {
      ctx.globalAlpha = space;
      const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
      g.addColorStop(0, '#05060d'); g.addColorStop(0.6, '#0b1024'); g.addColorStop(1, '#16204a');
      ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
      // estrelas paradas (no vácuo não piscam): cruzinhas de tinta clara
      const rr = rng(1969);
      for (let i = 0; i < 90; i++) {
        const x = V.x + rr() * V.w, y = V.y + rr() * V.h * 0.8, r = (0.6 + rr() * 1.6) * V.h / 1080, b = 0.5 + rr() * 0.5;
        ctx.fillStyle = `rgba(240,244,255,${b})`; circle(ctx, x, y, r * 1.4); ctx.fill();
        if (i % 9 === 0) { ctx.fillRect(x - r * 5, y - r * 0.3, r * 10, r * 0.6); ctx.fillRect(x - r * 0.3, y - r * 5, r * 0.6, r * 10); }
      }
      // o planeta: a curva sobe por baixo enquanto chegam ao alto (f 70 a 110)
      const rise = Ease.o(clamp((f - 70) / 40, 0, 1)) * (f > 196 ? 1 + (f - 196) / 40 : 1);
      const R = V.w * 1.4, cx = V.x + V.w * 0.5, cy = V.y + V.h * (1.9 - 0.62 * rise) + R - V.h * 0.9;
      const at = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.06);
      at.addColorStop(0, 'rgba(120,190,255,0.9)'); at.addColorStop(0.5, 'rgba(70,140,255,0.35)'); at.addColorStop(1, 'rgba(40,80,200,0)');
      ctx.fillStyle = at; circle(ctx, cx, cy, R * 1.06); ctx.fill();
      ctx.fillStyle = '#1d4f9a'; circle(ctx, cx, cy, R); ctx.fill();
      ctx.strokeStyle = 'rgba(20,22,28,0.85)'; ctx.lineWidth = 4 * V.h / 1080; ctx.stroke();
      // continentes e nuvens que correm devagar na curva
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
      const top = cy - R;
      for (let i = 0; i < 7; i++) {
        const x = V.x + ((i * 340 + t * 14) % (V.w + 400)) - 200, y = top + V.h * (0.05 + (i % 3) * 0.05);
        ctx.fillStyle = i % 2 ? 'rgba(84,140,92,0.9)' : 'rgba(240,246,255,0.75)';
        ctx.beginPath(); ctx.ellipse(x, y, V.w * (0.07 + (i % 3) * 0.03), V.h * 0.016, 0, 0, TAU); ctx.fill();
      }
      ctx.restore();
      // o sol rasante na borda do planeta
      const sx = V.x + V.w * 0.18, sy = top + V.h * 0.01, sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, V.h * 0.22);
      sg.addColorStop(0, 'rgba(255,250,230,0.95)'); sg.addColorStop(0.15, 'rgba(255,220,160,0.5)'); sg.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = sg; ctx.fillRect(sx - V.h * 0.22, sy - V.h * 0.22, V.h * 0.44, V.h * 0.44);
    }
    if (fire > 0) {
      // céu em brasa: laranja embaixo, vermelho escuro em cima, com faixas de calor subindo
      ctx.globalAlpha = fire;
      const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
      g.addColorStop(0, '#3a0e0a'); g.addColorStop(0.5, '#a3301a'); g.addColorStop(1, '#ff9a3c');
      ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
      const rr = rng(77 + (f >> 1));
      for (let i = 0; i < 26; i++) {
        const x = V.x + rr() * V.w, L = V.h * (0.15 + rr() * 0.35), y = V.y + V.h - ((t * 2400 + rr() * V.h * 2) % (V.h * 1.6));
        ctx.strokeStyle = `rgba(255,${200 + (rr() * 55) | 0},150,${0.25 + rr() * 0.35})`; ctx.lineWidth = (2 + rr() * 5) * V.h / 1080;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - L); ctx.stroke();
      }
    }
    ctx.restore();
  },
};

// ---------- o escudo de plasma em volta dos dois na queda ----------
function nauXShell(ctx, x, y, k, t, seed) {
  // frente brilhante embaixo (eles caem de botas), cauda de fogo para cima
  const rr = rng(seed), W = 82 * k, H = 230 * k;
  ctx.save(); ctx.translate(x, y);
  const lay = (w, h, col) => {
    ctx.beginPath(); ctx.moveTo(-w, 0);
    ctx.quadraticCurveTo(-w * 0.95, w * 0.75, 0, w * 0.82); ctx.quadraticCurveTo(w * 0.95, w * 0.75, w, 0);
    for (let i = 0; i <= 8; i++) { const u = i / 8, xx = lerp(w, -w, u), wob = Math.sin(t * 30 + i * 1.7 + seed) * 16 * k; ctx.lineTo(xx * (1 - Math.sin(u * Math.PI) * 0.2), -h * (0.55 + 0.45 * Math.sin(u * Math.PI)) + wob); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  lay(W * 1.12, H * 1.05, `rgba(${NAU_XC_INK.join(',')},0.35)`);
  lay(W, H, 'rgba(255,90,30,0.45)');
  lay(W * 0.78, H * 0.7, 'rgba(255,170,60,0.5)');
  lay(W * 0.55, H * 0.4, 'rgba(255,240,190,0.55)');
  // faíscas soltas na cauda
  for (let i = 0; i < 10; i++) {
    const sx = (rr() - 0.5) * W * 1.6, sy = -((t * 900 + rr() * H) % (H * 1.3)), r = 2 + rr() * 4;
    ctx.fillStyle = `rgba(255,${180 + (rr() * 70) | 0},120,${0.9 - Math.abs(sy) / (H * 1.4)})`; circle(ctx, sx, sy, r); ctx.fill();
  }
  ctx.restore();
}
FXD.nauXPlasmaFx = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const f = nauXF(env);
    if (f < 0 || f > NAU_XC_FINAL) { if (f > NAU_XC_FINAL || f < 0) e.life = Math.min(e.life, age); return; }
    if (f < 196) return;
    const [A, D] = nauXPair(env), k = Ease.o(clamp((f - 196) / 20, 0, 1)) * (1 + 0.25 * clamp((f - 230) / 30, 0, 1));
    nauXShell(ctx, A.x, A.y + 10, k, env.time, 3);
    nauXShell(ctx, D.x, D.y + 10, k * 0.9, env.time, 8);
  },
};
// o laço apertado em volta do oponente, até a subida
FXD.nauXCinchFx = {
  layer: 'front', life: 2,
  draw(ctx, e, age, env) {
    const f = nauXF(env);
    if (f < 0 || f > 120) { e.life = Math.min(e.life, age); return; }
    const [A, D] = nauXPair(env), dv = typeof G !== 'undefined' && G.views ? G.views[D.slot] : null, av = typeof G !== 'undefined' && G.views ? G.views[A.slot] : null;
    const c = dv && dv.S ? dv.S.hip : [D.x, D.y - 100], h = av && av.S ? av.S.hF : [A.x, A.y - 120];
    const tight = Ease.o(clamp(f / 12, 0, 1)), w = lerp(60, 30, tight);
    ctx.lineCap = 'round';
    for (const [col, lw] of [['#14161c', 6], ['#d9dde2', 3]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      poly(ctx, [h, [c[0], c[1] - 20]]); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(c[0], c[1] - 20, w, 10, 0.1, 0, TAU); ctx.stroke();
    }
    ctx.strokeStyle = '#ff6a1f'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(c[0], c[1] - 20, w, 10, 0.1, 0.4, 1.6); ctx.stroke();
  },
};
// fumaça que sobe da cratera
FXD.nauXSmokeFx = {
  layer: 'back', life: 2.4,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed || 5);
    for (let i = 0; i < 12; i++) {
      const u = (i / 12 + age * 0.25) % 1, x = e.x + (rr() - 0.5) * 120 + Math.sin(u * 6 + i) * 20, y = -u * 360, r = 20 + u * 50;
      ctx.fillStyle = `rgba(70,64,62,${0.45 * (1 - u) * (1 - k)})`; circle(ctx, x, y, r); ctx.fill();
    }
  },
};

// ---------- o golpe final ----------
function nauXHit(x, y, dir, dmg) {
  Effects.spawn('nauPow', { p: [x, y], size: 90, a: dir * 0.3, life: 0.32 });
  Effects.spawn('ring', { p: [x, y], r0: 30, r1: 320, w: 9, color: '255,106,31', life: 0.42 });
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 220, w: 4, color: '255,236,180', life: 0.34 });
  Effects.spawn('nauFloorRing', { x, r0: 30, r1: 340, color: '255,154,60', life: 0.5 });
  bloodSpray(x, y, Math.max(2, Math.round(dmg / 30)), dir);
  Particles.burst(PT.SPARK, x, y, 26, { dir: -90, spread: 170, speed: 900, size: 3, life: 0.6, drag: 1.6, alpha: 1, rgb: [255, 170, 70] });
  Particles.burst(PT.DUST, x, -4, 14, { dir: -90, spread: 170, speed: 520, size: 18, flat: 0.3, rise: 6, life: 0.9, alpha: 0.4, grow: 1.6, drag: 2.6, rgb: DUST_RGB });
  if (nauXK()) { Kairos.wave(x, y, { amp: 40, r: 760, life: 0.7 }); Kairos.debris('rock', x, -10, 14, { dir: -90, spread: 140, speed: 900, size: 10, life: 1.4 }); }
  Camera.shake(20, 0.6);
}
Object.assign(FXP.hitTypes, { nauXHit: (x, y, dir, big, dmg) => { nauXHit(x, y, dir, dmg); } });

// ---------- começo: os desenhos da cena entram ----------
Object.assign(FXP.events, {
  nauXStart(e) {
    Effects.spawn('nauXSpace', { life: 6 });
    Effects.spawn('nauXPlasmaFx', { life: 6 });
    Effects.spawn('nauXCinchFx', { life: 2 });
    void e;
  },
});

Object.assign(Supreme.extra, {
  // o laço aperta na cintura dele
  nauXCinch(e, G, A, D, av) {
    if (av && av.extra) av.extra.pluck(1);
    Sound.sfx('nauTaut', 1); Sound.sfx('nauReel', 0.5);
    Camera.shake(4, 0.12);
  },
  // as botas acendem: chama branca embaixo e o bipe de ignição
  nauXIgnite(e, G, A, D, av) {
    const ex = av && av.extra;
    if (ex) ex.jet('boot', 1);
    Effects.spawn('nauJetCone', { p: [A.x, -4], d: [0, 1], len: 60, w: 50, life: 0.3 });
    Effects.spawn('nauFloorRing', { x: A.x, r0: 10, r1: 120, color: '200,225,255', life: 0.4 });
    Effects.spawn('nauBeep', { p: [A.x + A.face * 20, A.y - 190], face: A.face, color: '255,210,154', life: 0.5 });
    Sound.sfx('nauBeep', 0.7); Sound.sfx('nauJet', 0.7);
  },
  // decolagem: o chão anela, a poeira abre e tudo puxa para cima
  nauXLaunch(e, G, A, D, av) {
    const ex = av && av.extra;
    if (ex) { ex.jet('boot', 1); ex.jet('back', 1, [0, 1]); }
    Effects.spawn('nauFloorRing', { x: A.x, r0: 20, r1: 260, color: '255,255,255', life: 0.5 });
    Effects.spawn('nauGasCloud', { x: A.x - 60, y: -10, d: [-1, 0], len: 200, n: 7, life: 1 });
    Effects.spawn('nauGasCloud', { x: A.x + 60, y: -10, d: [1, 0], len: 200, n: 7, life: 1 });
    Particles.burst(PT.DUST, A.x, -3, 14, { dir: -90, spread: 170, speed: 480, size: 16, flat: 0.3, rise: 4, life: 0.8, alpha: 0.35, grow: 1.6, drag: 2.6, rgb: DUST_RGB });
    Sound.sfx('nauXLaunch', 1);
    Camera.shake(12, 0.5);
    if (nauXK()) { Kairos.blur(A.x, A.y - 100, 0.7, 0.4); Kairos.wave(A.x, -20, { amp: 24, r: 520, life: 0.5 }); }
  },
  // saem pelo alto: a música vai sumindo
  nauXExit() {
    nauXDuck(0.25, 0.8);
    Sound.sfx('nauJet', 0.4);
  },
  // em órbita: silêncio, a cor esfria
  nauXOrbit() {
    nauXDuck(0.04, 0.6);
    Sound.sfx('nauXOrbit', 1);
    if (nauXK()) Kairos.grade({ sat: 0.85, tint: [0.9, 0.96, 1.12], contrast: 1.1 }, 1.9, 0.8);
  },
  // a respiração dentro do capacete, o visor embaça
  nauXBreath(e, G, A, D, av) {
    if (av && av.extra) av.extra.fog = 0.6;
    Sound.sfx('nauBreath', 0.9);
  },
  // preparo de cada soco: só o rangido do traje, abafado
  nauXWind(e, G, A, D, av) {
    const S = av && av.S;
    if (S) Effects.spawn('nauCreak', { p: [S.neck[0] - A.face * 10, S.neck[1] + 6], face: A.face, life: 0.24 });
    Sound.sfx('nauTap', 0.25, { pitch: 0.5 });
    if (nauXK()) Kairos.blur(D.x, D.y - 110, 0.25, 0.15);
  },
  // aponta para baixo: o bipe de reentrada
  nauXPoint(e, G, A) {
    Effects.spawn('nauBeep', { p: [A.x + A.face * 20, A.y - 190], face: A.face, color: '255,154,90', life: 0.5 });
    Sound.sfx('nauBeep', 0.6);
  },
  // a queda vira fogo: a tela esquenta e o rugido abafado cresce
  nauXBurn(e, G, A, D, av) {
    if (av && av.extra) av.extra.fog = 0.2;
    Sound.sfx('nauXBurn', 1);
    nauXDuck(0.12, 0.4);
    if (nauXK()) { Kairos.grade({ sat: 1.25, tint: [1.16, 0.96, 0.82], contrast: 1.14 }, 1.2, 0.9); Kairos.chroma(0.3, 0.6); }
    Camera.shake(6, 1);
  },
  // o plasma no máximo: tremor e calor
  nauXPlasma(e, G, A) {
    Camera.shake(10, 0.6);
    if (nauXK()) { Kairos.blur(A.x, A.y - 100, 0.5, 0.5); Kairos.light(A.x, A.y + 40, [255, 140, 60], 620, 0.6, 0.8); }
  },
  // o pouso: cratera, quadro de impacto, a música volta
  nauXCrater(e, G, A, D) {
    nauXDuck(1, 0.8);
    Decals.crack(D.x, 200, 14, 8);
    ScreenFX.doFlash(0.5);
    Sound.sfx('nauHeavy', 0.8);
    if (nauXK()) {
      Kairos.impactFrame(3, { ink: NAU_XC_INK, paper: NAU_XC_PAPER });
      Kairos.grade({ sat: 1.1, tint: [1.08, 1, 0.92], contrast: 1.12 }, 0.8, 0.7);
      Kairos.blur(D.x, -40, 0.9, 0.5);
    }
  },
  nauXSmoke(e, G, A, D) {
    Effects.spawn('nauXSmokeFx', { x: D.x, seed: 21, life: 2.4 });
    Effects.spawn('nauDustHang', { x: D.x, w: 360, h: 200, n: 34, seed: 31, life: 1.8 });
  },
  // bate a poeira do visor com a luva
  nauXDust(e, G, A, D, av) {
    const S = av && av.S;
    if (av && av.extra) av.extra.fog = 0;
    if (S) Particles.burst(PT.DUST, S.head[0] + A.face * 20, S.head[1], 5, { dir: A.face > 0 ? 0 : 180, spread: 70, speed: 160, size: 7, life: 0.6, alpha: 0.35, grow: 1.4, drag: 3, rgb: DUST_RGB });
    Sound.sfx('nauTap', 0.5);
  },
  // polegar para cima: bipe, reflexo no visor
  nauXThumb(e, G, A, D, av) {
    if (av && av.extra) av.extra.glint = 0;
    Effects.spawn('nauBeep', { p: [A.x + A.face * 20, A.y - 190], face: A.face, life: 0.5 });
    Effects.spawn('nauTag', { p: [A.x, A.y - 270], text: 'TUDO CERTO', color: '#9ff0b4', size: 24, life: 1 });
    Sound.sfx('nauBeep', 0.7);
  },
});
