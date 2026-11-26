// Efeitos do supremo da Crown (Ave da Noite Sem Fim), em seis tomadas próprias:
//  1. A mão agarra: o céu cai, o mundo perde a cor. Tomada baixa, de baixo para cima.
//  2. Três lajes saem do chão, orbitam a vítima e a esmagam, uma de cada lado.
//  3. Silêncio: ela encolhe. O fôlego. A capa fecha.
//  4. A alma sai: Crown arqueia, a capa abre, e a ave do tamanho do palco sobe de dentro dela. Quadro de impacto.
//  5. A ave atravessa a vítima cinco vezes, de direções diferentes, com penas de verdade caindo.
//  6. As asas embrulham a vítima, tudo escurece, a câmera aperta, e as asas abrem de uma vez.
'use strict';

const CRW_GIANT = 3.3;      // tamanho da ave grande
const CRW_X_TINT = { sat: 0.5, tint: [0.84, 0.74, 1.08], contrast: 1.2 };

// lajes do supremo: física própria, sobem do chão, orbitam e batem na vítima
FXD.crwXSlabs = {
  layer: 'front', life: 3,
  step(e, age, env) {
    const M = env.M || (typeof G !== 'undefined' && G.M), D = M && M.fighters[e.target];
    if (!D) return;
    const cx = D.x, cy = D.y - 110;
    for (const Q of e.list) {
      if (Q.gone) continue;
      if (Q.hit) { Q.gone = true; continue; }
      const t = age - Q.t0;
      const a = Q.a + t * 3.2, r = 150 + 40 * Math.sin(t * 2 + Q.a);
      const tx = cx + Math.cos(a) * r, ty = cy + Math.sin(a) * r * 0.55;
      // mola até a órbita (ou até a vítima, depois do sinal)
      const hx = Q.go ? cx : tx, hy = Q.go ? cy : ty, stiff = Q.go ? 320 : 40;
      Q.vx += (hx - Q.x) * stiff * DT - Q.vx * 5 * DT; Q.vy += (hy - Q.y) * stiff * DT - Q.vy * 5 * DT;
      Q.x += Q.vx * DT; Q.y += Q.vy * DT; Q.rot += (Q.vx * 0.0014) ;
      if (Q.go && Math.hypot(Q.x - cx, Q.y - cy) < 56) Q.hit = true;
    }
  },
  draw(ctx, e) {
    for (const Q of e.list) if (!Q.gone && Q.on) drawCrwRock(ctx, Q.x, Q.y, Q.rot, 2.1, Q.k, 0.7);
  },
};

// a ave grande: `mode` controla o caminho; as penas atrasam de verdade
FXD.crwGiant = {
  layer: 'front', life: 3.2,
  step(e, age, env) {
    if (!e.bird) { e.bird = new CrwBird(1); e.x = e.ax; e.y = e.ay; e.flash = 0; }
    const M = env.M || G.M, A = M.fighters[e.owner], D = M.fighters[e.target];
    e.flash = Math.max(0, e.flash - 0.06);
    let tx = e.x, ty = e.y, k = 0.2;
    if (e.mode === 'rise') { tx = lerp(A.x, D.x, 0.5); ty = -360; k = 0.09; }
    else if (e.mode === 'pass') {
      if (e.passPending) { e.passAt = age; e.passPending = false; }
      const u = clamp((age - e.passAt) / e.dur, 0, 1), w = Ease.sine(u);
      tx = lerp(e.px0, e.px1, w); ty = lerp(e.py0, e.py1, w); k = 0.74;
    } else if (e.mode === 'wrap') { tx = D.x; ty = D.y - 120; k = 0.12; }
    e.x = tx; e.y = ty;
    e.bird.step(tx, ty, true, k);
    if (e.mode === 'wrap') { e.wrapK = Math.min(1, (e.wrapK || 0) + 0.035); e.bird.wing = lerp(e.bird.wing, -1, e.wrapK * 0.4); }
    if (Math.random() < 0.3) crwPlumes(e.bird.x + (Math.random() - 0.5) * 300, e.bird.y + (Math.random() - 0.5) * 120, 1, { speed: 200, size: 13, life: 1.6, grav: 180 });
  },
  draw(ctx, e, age) {
    if (!e.bird || (e.wrapK || 0) >= 0.34) return;
    const fade = Math.min(1, age / 0.14) * clamp(1 - (e.wrapK || 0) * 3, 0, 1), sc = e.mode === 'wrap' ? CRW_GIANT * (1 - (e.wrapK || 0) * 0.46) : CRW_GIANT;
    e.bird.draw(ctx, { scale: sc, alpha: fade, rimW: 0.7, rim: e.flash > 0 ? '#ffffff' : '#a86bff', eye: '#ffffff' });
  },
};

// o embrulho: as asas se fecham em volta da vítima numa massa preta, com fissuras que vão acendendo até abrir
FXD.crwCocoon = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const M = env.M || G.M, D = M.fighters[e.target], k = clamp(age / e.life, 0, 1), x = D.x, y = D.y - 110;
    const R = lerp(220, 118, Ease.o(k));
    ctx.save();
    ctx.translate(x, y);
    // as penas em leque fechando
    const n = 22;
    ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + k * 0.8, L = R * (1.04 + 0.16 * Math.sin(i * 2.4));
      const bx = Math.cos(a) * L, by = Math.sin(a) * L * 0.92, in_ = a + Math.PI + 0.4;
      ctx.fillStyle = '#07030f'; ctx.strokeStyle = '#07030f'; ctx.lineWidth = 4;
      crwQuill(ctx, bx, by, in_, L * 0.9, L * 0.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = i % 2 ? '#190a30' : '#2a1458'; crwQuill(ctx, bx, by, in_, L * 0.86, L * 0.15); ctx.fill();
    }
    ctx.fillStyle = '#07030f'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.76, R * 0.72, 0, 0, TAU); ctx.fill();
    // as fissuras
    const rr = rng(e.seed);
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = rr() * TAU, a2 = a + (rr() - 0.5) * 0.7, l0 = R * 0.08 * rr(), l1 = R * (0.26 + 0.5 * rr()) * k;
      const p0 = [Math.cos(a) * l0, Math.sin(a) * l0], p1 = [Math.cos(a2) * l1, Math.sin(a2) * l1];
      ctx.strokeStyle = '#9a63ff'; ctx.lineWidth = 5 * k; poly(ctx, [p0, p1]); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * k; poly(ctx, [p0, p1]); ctx.stroke();
    }
    ctx.restore();
  },
};

// o estouro: raios opacos em toda a tela e os arcos das asas abrindo
FXD.crwXRays = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), g = Ease.o(Math.min(1, k * 3));
    ctx.save();
    ctx.translate(e.p[0], e.p[1]);
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < 26; i++) {
      const a = rr() * TAU, w = 0.04 + rr() * 0.1, L = (560 + rr() * 900) * g, L0 = 90 + rr() * 80;
      const c0 = Math.cos(a - w), s0 = Math.sin(a - w), c1 = Math.cos(a + w), s1 = Math.sin(a + w);
      ctx.fillStyle = i % 3 ? '#07030f' : '#efe3ff';
      ctx.beginPath(); ctx.moveTo(c0 * L0, s0 * L0); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(c1 * L0, s1 * L0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
};

function crwX(G0, kind) { return Effects.list.find(q => q.type === kind && q.fightT === G0.M.round); }

Object.assign(Supreme.extra, {
  // tomada 1: a mão agarrou; o céu cai
  crwXOpenFx(e, G0, A, D, av) {
    ScreenFX.darkTarget = 0.55;
    Kairos.grade(CRW_X_TINT, 2.2, 0.85);
    Kairos.shot({ dur: 1.4, zoom: [[0, 0], [0.7, 0.05], [1.4, 0.02]], panY: [[0, 0], [0.7, 16], [1.4, 8]], dutch: [[0, 0], [0.7, -1.2 * A.face], [1.4, 0]] });
    Kairos.light(A.x, A.y - 110, [150, 90, 255], 420, 1.6, 0.7);
    Sound.sfx('crwNightDrone', 1);
    crwEx(av, 'flare', 1);
    crwGustOf(av, 0, 1200);
    Kairos.gust(A.x, 900, 800);
  },
  // tomada 2: três lajes saem do chão e orbitam
  crwXRise(e, G0, A, D) {
    const list = [0, 1, 2].map(i => ({ x: D.x + [-260, 280, 40][i], y: -10, vx: 0, vy: -1200, a: i * TAU / 3, rot: i, k: i + 1, on: true, t0: 0, go: false, hit: false, gone: false }));
    Effects.spawn('crwXSlabs', { target: D.slot, list, fightT: G0.M.round });
    for (const q of list) {
      Effects.spawn('crwSlabUp', { x: q.x, w: 90, h: 70, life: 0.4 });
      Decals.crack(q.x, 54, 6, 2);
    }
    Sound.sfx('crwRip', 1);
    Camera.shake(8, 0.4);
  },
  crwXRockIn(e, G0) {
    const fx = crwX(G0, 'crwXSlabs');
    if (!fx) return;
    const Q = fx.list.find(q => !q.go && !q.gone);
    if (Q) Q.go = true;
  },
  // tomada 3: silêncio. ela encolhe, a capa fecha, a respiração
  crwXHush(e, G0, A, D, av) {
    ScreenFX.darkTarget = 0.85;
    Kairos.grade(CRW_X_TINT, 0.6, 1);
    Kairos.shot({ dur: 0.34, zoom: [[0, 0], [0.34, 0.1]], dutch: [[0, 0], [0.34, 0.8 * A.face]] });
    Kairos.ramp(0.55, 0.2);
    Sound.sfx('crwHush', 1);
    if (av.extra) av.extra.open = 0;
    crwGustOf(av, 0, -500);
  },
  // tomada 4: a alma sai
  crwXBirdOut(e, G0, A, D, av) {
    const x = av.S.neck[0], y = av.S.neck[1];
    ScreenFX.dark = 0;   // o quadro em duas cores lê o claro e o escuro da imagem: sem isso sai tudo preto
    Kairos.impactFrame(4, { ink: [7, 3, 15], paper: [235, 222, 255] });
    Kairos.wave(x, y, { amp: 45, r: 900, life: 0.9 });
    Kairos.blur(x, y, 1, 0.5);
    Kairos.chroma(1, 0.6);
    Kairos.bloom(0.9, 0.7);
    Kairos.grade('void', 3, 1);
    Kairos.shot({ dur: 1, zoom: [[0, 0], [0.08, 0.14], [1, -0.04]], dutch: [[0, 0], [0.08, 3.4 * A.face], [1, -0.8 * A.face]], panY: [[0, 0], [0.08, -24], [1, -46]] });
    Kairos.gust(x, 2400, 1400);
    Effects.spawn('crwGiant', { owner: A.slot, target: D.slot, ax: x, ay: y, mode: 'rise', fightT: G0.M.round });
    Effects.spawn('crwQuills', { p: [x, y], r: 300, n: 22, life: 0.36 });
    crwPlumes(x, y, 34, { speed: 880, size: 16, life: 3, spread: 360 });
    crwEx(av, 'flare', 1);
    crwGustOf(av, 0, 2600);
    ScreenFX.darkTarget = 0.72;
    Sound.sfx('crwCaw', 1); Sound.sfx('crwBurst', 0.9);
    Camera.shake(18, 0.5);
  },
  // tomada 5: cada passagem é de um lado
  crwXPass(e, G0, A, D) {
    const fx = crwX(G0, 'crwGiant');
    const x = D.x, y = D.y - 110, n = e.f % 5, side = e.f % 2 ? 1 : -1;
    const ang = [0.1, 2.7, -0.5, 3.5, 1.4][n] + 0.2;
    const dx = Math.cos(ang) * 1200, dy = Math.sin(ang) * 520;
    if (fx) {
      Object.assign(fx, { mode: 'pass', passPending: true, dur: 0.24, px0: x - dx, py0: y - dy, px1: x + dx, py1: y + dy, flash: 1 });
    }
    Effects.spawn('crwStar', { p: [x, y], r: 86, n: 10, rot: ang, life: 0.2 });
    Effects.spawn('crwQuills', { p: [x, y], r: 170, n: 12, life: 0.24 });
    crwPlumes(x, y, 12, { speed: 620, size: 14, life: 2.2, spread: 340 });
    bloodSpray(x, y, 7, side, 620, 160);
    Kairos.wave(x, y, { amp: 20, r: 420, life: 0.32 });
    Kairos.chroma(0.5, 0.18);
    Kairos.shot({ dur: 0.26, zoom: [[0, 0], [0.04, 0.05], [0.26, 0]], dutch: [[0, 0], [0.04, 2.2 * side], [0.26, 0]] });
    Sound.sfx('crwCaw', 0.75);
    Camera.shake(11, 0.2);
  },
  // tomada 6: as asas embrulham; a tela fecha e o som some
  crwXWrap(e, G0, A, D) {
    const fx = crwX(G0, 'crwGiant');
    if (fx) { fx.mode = 'wrap'; fx.flash = 0; }
    Effects.spawn('crwCocoon', { target: D.slot, life: 0.47 });
    ScreenFX.darkTarget = 0.95;
    Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.5, 0.18]], dutch: [[0, 0], [0.5, -1.6 * A.face]] });
    Kairos.grade({ sat: 0.2, tint: [0.72, 0.62, 1.04], contrast: 1.34 }, 0.6, 1);
    if (typeof Music !== 'undefined') Music.duck(0.15, 0.3);
    Sound.sfx('crwHush', 1);
  },
  crwXSnap(e, G0, A) {
    Kairos.ramp(0.25, 0.1);
    void A;
  },
  // as asas abrem de uma vez
  crwXBlast(e, G0, A, D) {
    const x = D.x, y = D.y - 110;
    const fx = crwX(G0, 'crwGiant');
    if (fx) fx.life = 0;
    ScreenFX.dark = 0;
    Effects.spawn('crwXRays', { p: [x, y] });
    Effects.spawn('crwQuills', { p: [x, y], r: 860, n: 44, life: 0.7 });
    Kairos.impactFrame(4, { ink: [12, 4, 30], paper: [245, 238, 255] });
    Kairos.wave(x, y, { amp: 45, r: 1200, life: 1 });
    Kairos.blur(x, y, 1, 0.7);
    Kairos.chroma(1, 0.8);
    Kairos.bloom(1, 0.8);
    Kairos.grade('void', 1.8, 0.9);
    Kairos.light(x, y, [190, 130, 255], 900, 0.8, 1);
    Kairos.shot({ dur: 1.5, zoom: [[0, 0], [0.05, 0.2], [0.6, 0.06], [1.5, 0]], dutch: [[0, 0], [0.05, 4.2 * A.face], [0.6, 1.4 * A.face], [1.5, 0]] });
    Kairos.gust(x, 3200, 1800);
    Kairos.debris('crwPlume', x, y, 70, { spread: 360, speed: 1300, size: 18, colors: CRW_FEATHERS, grav: 260, life: 4, z: 200, vz: 620 });
    Kairos.debris('feather', x, y, 30, { spread: 360, speed: 1000, size: 18, colors: CRW_FEATHERS, grav: 220, life: 4, z: 240, vz: 760 });
    Kairos.debris('rock', x, Math.min(y, -20), 22, { spread: 360, speed: 1100, size: 18, colors: [0x3f3a4a, 0x6f6880, 0x24202c], life: 2 });
    Kairos.debris('crwSlab', x, Math.min(y, -20), 6, { spread: 360, speed: 900, size: 26, colors: [0x3f3a4a, 0x6f6880], life: 2.2 });
    Decals.scorch(x, 220, '30,10,60', 0.7);
    bloodSpray(x, y, 26, A.face, 900, 180);
    ScreenFX.darkTarget = 0.4;
    if (typeof Music !== 'undefined') Music.duck(1, 0.6);
    Sound.sfx('crwBurst', 1); Sound.sfx('crwRockHit', 0.8);
    Camera.shake(24, 0.7);
  },
  // ela desce, as penas ainda caindo
  crwXSettle(e, G0, A, D, av) {
    ScreenFX.darkTarget = 0.18;
    crwPlumes(A.x, -320, 10, { speed: 60, size: 12, life: 3, grav: 120 });
    crwGustOf(av, 0, -200);
    Sound.sfx('crwCape', 0.5);
  },
});
