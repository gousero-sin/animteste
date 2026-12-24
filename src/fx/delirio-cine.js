// Delírio: o supremo Pesadelo de Mil Formas. O estalo derrete a tela (o palco escorre de cima, as cores invertem e o
// mundo puxa para o violeta), o chão vira colchão listrado, olhos de asa de mariposa abrem no céu; as asas erguem o rival
// num redemoinho de pó; o segundo estalo recompõe tudo como um vidro que volta inteiro.
'use strict';

const dlrXOn = M => M && M.cine && M.cine.id === 'dlrPesadelo';
const dlrXF = env => env.M.cine.f + (env.alpha || 0);
// quanto o sonho derreteu (0 a 1): entra no estalo, some de uma vez no vidro
const dlrXMeltK = f => Ease.o(clamp((f - 2) / 36, 0, 1)) * (f < DLR_X_GLASS ? 1 : Math.max(0, 1 - (f - DLR_X_GLASS) / 3));

// a tela: inversão no estalo, o violeta por cima de tudo, o palco escorrendo de cima e os cacos que voltam no fim
FXD.dlrXScreen = {
  layer: 'screen', life: 6,
  draw(ctx, e, age, env) {
    if (!dlrXOn(env.M)) { e.life = age; return; }
    const f = dlrXF(env), m = dlrXMeltK(f), V = env.V || { x: 0, y: 0, w: ctx.canvas.width, h: ctx.canvas.height }, rr = rng(e.seed);
    const inv = f < 26 ? Math.sin(Math.PI * clamp((f - 2) / 24, 0, 1)) * 0.9 : 0;
    if (inv > 0.02) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = `rgba(255,255,255,${inv})`; ctx.fillRect(V.x, V.y, V.w, V.h); }
    if (m > 0.01) {
      ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(${DLR_VIOLET_RGB},${0.32 * m})`; ctx.fillRect(V.x, V.y, V.w, V.h);
      ctx.globalCompositeOperation = 'source-over';
      const n = 18, cw = V.w / n, cols = ['122,35,80', DLR_VIOLET_RGB, DLR_FEVER_RGB];
      for (let i = 0; i < n; i++) {
        const w = cw * (0.45 + rr() * 0.5), x = V.x + (i + 0.5) * cw + Math.sin(age * 1.3 + i) * 6, L = m * V.h * (0.1 + rr() * 0.38) * (1 + 0.08 * Math.sin(age * 2 + i * 1.7));
        ctx.fillStyle = `rgba(${cols[i % 3]},${0.5 * m})`;
        ctx.beginPath(); ctx.moveTo(x - w / 2, V.y); ctx.lineTo(x - w / 2, V.y + L); ctx.arc(x, V.y + L, w / 2, Math.PI, 0, true); ctx.lineTo(x + w / 2, V.y); ctx.closePath(); ctx.fill();
        const dy = (age * 260 + i * 97) % (V.h * 0.6);
        circle(ctx, x, V.y + L + dy, w * 0.18 * m); ctx.fill();
      }
      const g = ctx.createRadialGradient(V.x + V.w / 2, V.y + V.h / 2, V.h * 0.3, V.x + V.w / 2, V.y + V.h / 2, V.w * 0.7);
      g.addColorStop(0, 'rgba(20,10,20,0)'); g.addColorStop(1, `rgba(20,10,20,${0.55 * m})`);
      ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    }
    // o vidro: os cacos voam para o lugar e as rachaduras somem (o mundo volta inteiro)
    const u = (f - (DLR_X_GLASS - 8)) / 22;
    if (u > 0 && u < 1) {
      const R = rng(e.seed + 7), K = V.h / 720;
      for (let i = 0; i < 26; i++) {
        const hx = V.x + R() * V.w, hy = V.y + R() * V.h, a = R() * TAU, d = (200 + R() * 400) * K, k = Ease.o(clamp(u * 2.2, 0, 1));
        dlrFShard(ctx, lerp(hx + Math.cos(a) * d, hx, k), lerp(hy + Math.sin(a) * d, hy, k), (30 + R() * 40) * K, a + (1 - k) * 3, clamp(2.4 - u * 2.6, 0, 1) * 0.8);
      }
      ctx.strokeStyle = `rgba(255,252,246,${clamp(1.4 - u * 1.6, 0, 1)})`; ctx.lineWidth = 2.5 * K;
      for (let i = 0; i < 7; i++) {
        let x = V.x + V.w / 2, y = V.y + V.h / 2; const a0 = (i / 7) * TAU + R(), pts = [[x, y]];
        for (let j = 0; j < 5; j++) { const a = a0 + (R() - 0.5) * 0.8; x += Math.cos(a) * V.w * 0.12; y += Math.sin(a) * V.w * 0.12; pts.push([x, y]); }
        poly(ctx, pts); ctx.stroke();
      }
    }
  },
};
// o fundo do sonho: céu violeta escuro, olhos de asa de mariposa que abrem e piscam, o chão listrado de colchão
FXD.dlrXBack = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    if (!dlrXOn(env.M)) { e.life = age; return; }
    const f = dlrXF(env), m = dlrXMeltK(f), cx = e.cx, s = e.side;
    if (m < 0.01) return;
    const g = ctx.createLinearGradient(0, -1000, 0, 0);
    g.addColorStop(0, `rgba(20,10,20,${0.82 * m})`); g.addColorStop(0.65, `rgba(75,17,49,${0.55 * m})`); g.addColorStop(1, `rgba(155,92,255,${0.25 * m})`);
    ctx.fillStyle = g; ctx.fillRect(cx - 1700, -1500, 3400, 1500);
    for (const [dx, y, r, ph] of [[-430, -330, 56, 0], [400, -390, 72, 1.7], [30, -460, 46, 3.1]]) {
      const open = m * Ease.o(clamp((f - 30 - ph * 10) / 20, 0, 1)) * (Math.sin(age * 1.6 + ph) > 0.93 ? 0.1 : 1), x = cx + dx * s;
      ctx.fillStyle = `rgba(220,202,168,${0.85 * m})`; ctx.strokeStyle = DLR_INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * Math.max(0.06, open), 0, 0, TAU); ctx.fill(); ctx.stroke();
      if (open > 0.2) { ctx.save(); ctx.clip(); ctx.fillStyle = DLR_C.mothEye; circle(ctx, x + Math.sin(age * 0.8 + ph) * r * 0.3, y, r * 0.62); ctx.fill(); ctx.fillStyle = DLR_INK; circle(ctx, x + Math.sin(age * 0.8 + ph) * r * 0.3, y, r * 0.3); ctx.fill(); ctx.restore(); }
    }
    // o colchão: o chão ondula com as listras da camisola
    ctx.globalAlpha = m; ctx.fillStyle = DLR_C.cream; ctx.fillRect(cx - 1700, -4, 3400, 60);
    ctx.strokeStyle = DLR_C.wine; ctx.lineWidth = 9;
    for (let i = 0; i < 70; i++) { const x = cx - 1700 + i * 50; poly(ctx, [[x + Math.sin(age * 2 + i) * 6, -4], [x + 14 + Math.sin(age * 2 + i + 1) * 6, 56]]); ctx.stroke(); }
  },
};
// o redemoinho de pó de mariposa em volta do rival enquanto as asas o erguem
FXD.dlrXVortex = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    if (!dlrXOn(env.M)) { e.life = age; return; }
    const f = dlrXF(env), k = clamp((f - 124) / 12, 0, 1) * clamp((218 - f) / 12, 0, 1);
    if (k < 0.01) return;
    const D = env.M.fighters[e.target], x = D.x, y = D.y - 100, rr = rng(e.seed), cols = [DLR_AMBER_RGB, DLR_LILAC_RGB, '243,230,200'];
    for (let i = 0; i < 46; i++) {
      const a = rr() * TAU + age * (3 + rr() * 2), h = ((rr() + age * 0.5) % 1), R = 60 + h * 120;
      ctx.fillStyle = `rgba(${cols[i % 3]},${0.8 * k * (1 - h * 0.6)})`; circle(ctx, x + Math.cos(a) * R, y + 90 - h * 260 + Math.sin(a) * R * 0.25, 2 + rr() * 2.5); ctx.fill();
    }
    for (let i = 0; i < 6; i++) { const a = age * 2.6 + i * 1.05; dlrFMoth(ctx, x + Math.cos(a) * 140, y - 40 + Math.sin(a) * 40 - i * 16, 11, Math.abs(Math.sin(age * 24 + i)), Math.cos(a) * 0.5, k); }
  },
};

Object.assign(FXP.events, {
  dlrXSetup(e) { for (const t of ['dlrXScreen', 'dlrXBack', 'dlrXVortex']) Effects.spawn(t, { life: 6, cx: e.cx, side: e.side, target: e.target }); },
});
Object.assign(Supreme.extra, {
  // a tela derrete: o zumbido que escorre para o grave e a gargalhada abafada
  dlrXMelt(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.8);
    Sound.sfx('dlrXMelt', 1); Sound.sfx('dlrLaugh', 0.6, { pitch: 0.7 });
    ScreenFX.doInvert(3); Camera.shake(10, 0.5);
    if (dlrK4()) { Kairos.grade({ sat: 0.75, tint: [1.08, 0.88, 1.16], contrast: 1.12 }, 4.6, 0.6); Kairos.wave(A.x, A.y - 100, { amp: 30, r: 900, life: 0.8 }); }
  },
  // cada troca de forma da coreografia: a carne borbulha no lugar e o som molhado
  dlrXForm(e, G, A, D, av) {
    const form = e.o && e.o.form, arm = dlrIsArm(form), S = av.S, p = arm ? S.eF : [lerp(S.neck[0], S.hip[0], 0.3), lerp(S.neck[1], S.hip[1], 0.3)];
    dlrPuffAt(p[0], p[1], 12, 14, { speed: 140, rise: 50, life: 0.6 }); dlrWob(p[0], p[1], 12, 80, 2, 4, DLR_VIOLET_RGB, 0.36);
    Sound.sfx('dlrBoil', 1, { pitch: 0.85 + form * 0.08 }); Camera.shake(5, 0.2);
  },
  // o segundo estalo: tudo para
  dlrXSnap2(e, G, A, D, av) {
    const p = av.S.hF.slice();
    dlrFx('dlrStar', p[0], p[1], { r: 56, n: 9, rgb: DLR_VIOLET_RGB, life: 0.24 }); dlrWob(p[0], p[1], 10, 420, 3, 7, '243,230,200', 0.6);
    Sound.sfx('dlrSnap', 1.2, { pitch: 0.8 }); ScreenFX.doInvert(2); Camera.shake(6, 0.2);
  },
  // o vidro volta inteiro: o clarão creme e o tinido que sobe
  dlrXGlass(e, G, A) {
    Sound.sfx('dlrXGlass', 1); ScreenFX.doFlash(0.55, '243,230,200'); Camera.shake(9, 0.3);
    if (dlrK4()) { Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 0.3, 0.2); Kairos.bloom(0.6, 0.4); }
  },
  // o rival caiu de verdade: o pó assenta e a risadinha
  dlrXSettle(e, G, A, D) { dlrFx('dlrGlitter', D.x, D.y - 60, { n: 18, r: 90, life: 1.2 }); Sound.sfx('dlrGiggle', 0.7); },
});
// o golpe final: a febre explode no rival, cacos, carne-fumaça e o anel violeta
FXP.hitTypes.dlrXFinal = (x, y, dir, big, dmg) => {
  dlrHitCore(x, y, dir, dmg, 2.4, 2, DLR_VIOLET_RGB);
  dlrFx('dlrShards', x, y, { n: 18, size: 10, speed: 900, spread: 360 }); dlrPuffAt(x, y, 16, 22, { speed: 420, life: 0.9 }); dlrChunks(x, y, 10);
  dlrWob(x, y, 30, 520, 3, 12, DLR_FEVER_RGB, 0.6); ScreenFX.doFlash(0.45, '255,77,109'); Camera.shake(24, 0.6);
  if (dlrK4()) { Kairos.impactFrame(3, { ink: [20, 10, 20], paper: [243, 230, 200] }); Kairos.shot('final', { dir }); Kairos.light(x, y, DLR_VIOLET_A, 620, 0.6, 1); }
};
