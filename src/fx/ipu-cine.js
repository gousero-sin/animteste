// The Ocean Dawn — supremo do Ipupiara: FUNDO DO MAR. Ele abraça; a NOITE FECHA (o palco escurece e esfria) e os dois
// afundam: a câmera olha DE BAIXO, a superfície com a LUA se afasta lá em cima (a lua torta, partida pela água, e os
// raios de luz descendo em faixas), a neve do mar sobe devagar. O ar sai do rival em QUATRO GOLFADAS (bolhas grandes
// que sobem até a lua). No fundo é escuro: só os OLHOS CLAROS dele, redondos, acesos. Vinte quadros de silêncio. Ele
// solta, e o rival sobe sozinho, devagar, de volta para a luz, até ROMPER A SUPERFÍCIE e cair no palco. Não é a
// Mãe-d'Água da Iara: aqui é de noite, visto de baixo, e o que afoga é o abraço. Só apresentação: o roteiro de
// posições e danos está em moves/ipu-special.js (CINE.ipuDeep).
'use strict';

const ipuXOn = M => M && M.cine && M.cine.id === 'ipuDeep';
const ipuXF = env => env.M.cine.f + (env.alpha || 0);
function ipuXCenter(M) { const A = M.fighters[M.cine.a]; return [A.x + M.cine.face * 26, A.y - 120]; }
// o retângulo do mundo que a câmera mostra agora (a superfície e a lua ficam DENTRO dele, sempre lá em cima)
function ipuXViewRect(env) {
  const c = env.cam, V = env.V;
  if (!c || !V || !c.s) return { l: -1400, r: 1400, t: -900, b: 200 };
  const hw = V.w / 2 / c.s, hh = V.h / 2 / c.s, cx = c.x - (c.ox || 0) / c.s, cy = c.y - (c.oy || 0) / c.s;
  return { l: cx - hw, r: cx + hw, t: cy - hh, b: cy + hh };
}
// a superfície vista de baixo: começa logo acima das cabeças, se afasta enquanto eles afundam (e fica presa no alto do
// quadro, cada vez menor e mais fraca) e, na subida, espera o rival lá em cima para ele romper no quadro 300
const IPU_X_SURF = [[0, -330], [50, -330], [200, -1150], [244, -1150], [262, -700], [300, -700]];
function ipuXSurfaceY(f, R) {
  let y = IPU_X_SURF[IPU_X_SURF.length - 1][1];
  for (let i = 1; i < IPU_X_SURF.length; i++) {
    const [f0, y0] = IPU_X_SURF[i - 1], [f1, y1] = IPU_X_SURF[i];
    if (f <= f1) { y = lerp(y0, y1, Ease.sine(clamp((f - f0) / Math.max(1, f1 - f0), 0, 1))); break; }
  }
  const pinned = Math.max(y, R.t + (R.b - R.t) * 0.3);
  return { y: pinned, far: clamp((pinned - y) / 600, 0, 1) };
}
// a lua torta da superfície: encolhe e apaga com a profundidade
function ipuXMoonAt(M, f, R) {
  const c = ipuXCenter(M), S = ipuXSurfaceY(f, R || { t: -2000, b: 0 });
  const sink = clamp((f - 50) / 150, 0, 1) - clamp((f - 244) / 40, 0, 1) * 0.6;
  return { x: c[0] - M.cine.face * 120, y: S.y - 18, r: 70 - Ease.sine(clamp(sink, 0, 1)) * 40 - S.far * 8, a: 1 - clamp(sink, 0, 1) * 0.45 - S.far * 0.2, surf: S.y };
}

// fundo: a água da noite por cima do palco (o chão some), a superfície e a lua lá em cima, os raios descendo e a neve do
// mar que passa SUBINDO enquanto eles afundam e DESCENDO quando o rival sobe (é ela que dá o movimento)
// o quadro de impacto do rompimento: o céu prateado acima da superfície vira papel e o rival, no meio dele, vira a
// silhueta escura (a água de baixo também escurece: a tela não fica toda branca)
const IPU_X_IMPACT = { ink: [4, 18, 28], paper: [214, 241, 247] };
FXD.ipuXDeep = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!ipuXOn(M)) { e.life = age; return; }
    const f = ipuXF(env), c = ipuXCenter(M), R = ipuXViewRect(env);
    const night = clamp((f - 18) / 30, 0, 1) * (1 - clamp((f - 296) / 14, 0, 1));
    if (night < 0.01) return;
    const deep = clamp((f - 40) / 150, 0, 1) * (1 - clamp((f - 250) / 50, 0, 1));
    const m = ipuXMoonAt(M, f, R), t = age, W = R.r - R.l;
    // a água: clara junto da superfície, escura no fundo
    const g = ctx.createLinearGradient(0, m.surf, 0, R.b + 100);
    g.addColorStop(0, `rgba(${Math.round(40 - deep * 24)},${Math.round(92 - deep * 56)},${Math.round(118 - deep * 64)},${0.94 * night})`);
    g.addColorStop(0.5, `rgba(8,28,40,${0.95 * night})`); g.addColorStop(1, `rgba(2,8,13,${0.98 * night})`);
    ctx.fillStyle = g; ctx.fillRect(R.l - 200, m.surf - 4, W + 400, R.b - m.surf + 600);
    ctx.save(); ctx.globalAlpha = night;
    // acima da linha: o lado de baixo da superfície (espelho prateado) e o céu da noite visto pela janela da lua
    // perto do rompimento o céu acima da linha clareia (o luar prateado que o rival atravessa)
    const silver = clamp((f - 284) / 14, 0, 1);
    const sky = ctx.createLinearGradient(0, R.t - 50, 0, m.surf);
    sky.addColorStop(0, `rgba(${Math.round(lerp(10, 150, silver))},${Math.round(lerp(22, 196, silver))},${Math.round(lerp(34, 214, silver))},0.97)`);
    sky.addColorStop(1, `rgba(${Math.round(lerp(70, 226, silver))},${Math.round(lerp(118, 244, silver))},${Math.round(lerp(140, 248, silver))},0.95)`);
    ctx.fillStyle = sky; ctx.fillRect(R.l - 200, R.t - 400, W + 400, m.surf - R.t + 400);
    // a lua partida pela água: o disco torto, o halo e os pedaços que ondulam ao lado
    ctx.globalAlpha = night * m.a;
    ipuGlow(ctx, [m.x, m.y], m.r * 4.2, 0.95, '200,230,240');
    const moonPath = (ox, oy, k) => {
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const a = i / 28 * TAU, rr = m.r * k * (1 + Math.sin(a * 3 + t * 2.4) * 0.07 + Math.sin(a * 5 - t * 3.1) * 0.05);
        const x = m.x + ox + Math.cos(a) * rr, y = m.y + oy + Math.sin(a) * rr * 0.6;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };
    moonPath(0, 0, 1); ctx.fillStyle = 'rgba(233,243,240,0.95)'; ctx.fill();
    for (const [ox, k] of [[-m.r * 1.6, 0.35], [m.r * 1.5, 0.28], [m.r * 2.4, 0.16]]) { moonPath(ox, Math.sin(t * 2 + ox) * 3, k); ctx.fillStyle = 'rgba(233,243,240,0.6)'; ctx.fill(); }
    // a linha da superfície que treme por toda a largura, com o brilho prateado logo acima
    ctx.globalAlpha = night;
    const wave = (dy, amp, ph) => { ctx.beginPath(); for (let i = 0; i <= 48; i++) { const x = R.l - 100 + i * (W + 200) / 48; const y = m.surf + dy + Math.sin(i * 0.7 + t * 2 + ph) * amp; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } };
    wave(-10, 6, 1); ctx.strokeStyle = 'rgba(170,220,230,0.35)'; ctx.lineWidth = 10; ctx.stroke();
    wave(0, 8, 0); ctx.strokeStyle = 'rgba(212,241,247,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    // cáusticas: a malha de luz torta logo abaixo da superfície
    ctx.strokeStyle = 'rgba(170,220,230,0.18)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const x = R.l + ((i * 173 + t * 40) % W), y = m.surf + 20 + (i % 3) * 18;
      ctx.beginPath(); ctx.ellipse(x, y, 40 + (i % 4) * 12, 8, Math.sin(t + i) * 0.3, 0, TAU); ctx.stroke();
    }
    // os raios: faixas que descem tortas da lua até eles, mais fracas no fundo
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const sw = Math.sin(t * 0.7 + i * 1.7) * 30, x0 = m.x + (i - 2.5) * m.r * 0.5, x1 = c[0] + (i - 2.5) * 150 + sw;
      const gr = ctx.createLinearGradient(0, m.surf, 0, R.b);
      gr.addColorStop(0, `rgba(170,220,230,${0.2 * (1 - deep * 0.7) * m.a})`); gr.addColorStop(1, 'rgba(170,220,230,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(x0 - 10, m.surf); ctx.lineTo(x0 + 10, m.surf); ctx.lineTo(x1 + 80, R.b); ctx.lineTo(x1 - 80, R.b); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // a neve do mar: sobe enquanto eles afundam, desce quando o rival sobe (presa ao quadro da câmera)
    const vy = f < 244 ? -(0.25 + deep * 0.9) : 0.9, H = R.b - m.surf;
    ctx.fillStyle = `rgba(212,241,247,${0.55 * night})`;
    for (let i = 0; i < 46; i++) {
      const u = (((t * vy * 0.25 + i * 0.137) % 1) + 1) % 1, x = R.l + ((i * 97) % 1000) / 1000 * W, y = m.surf + 30 + u * Math.max(1, H - 30);
      circle(ctx, x + Math.sin(t + i) * 6, y, 1.3 + (i % 3) * 0.7); ctx.fill();
    }
  },
};
// frente: o escuro do fundo e os olhos; a luz voltando com o rival; o rompimento da superfície
FXD.ipuXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!ipuXOn(M)) { e.life = age; return; }
    const f = ipuXF(env), c = ipuXCenter(M);
    const dark = clamp((f - 196) / 12, 0, 1) * (1 - clamp((f - 244) / 26, 0, 1));
    if (dark > 0.01) {
      ctx.fillStyle = `rgba(2,6,10,${0.95 * dark})`; ctx.fillRect(c[0] - 3200, -3200, 6400, 3800);
      // só os olhos claros dele, redondos e acesos
      const v = typeof G !== 'undefined' && G && G.views ? G.views[M.cine.a] : null;
      if (v && v.S && v.S.head) {
        const h = ipuHeadC(v.S), hr = v.S.R.hr, fx = M.cine.face;
        for (const [dx, r, a] of [[hr * 0.5, hr * 0.34, 1], [-hr * 0.12, hr * 0.27, 0.7]]) {
          const p = [h[0] + fx * dx, h[1] - hr * 0.22];
          ipuGlow(ctx, p, r * 3.2, dark * a, '233,243,240');
          ctx.globalAlpha = dark; ctx.fillStyle = '#e9f3f0'; circle(ctx, p[0], p[1], r); ctx.fill();
          ctx.fillStyle = '#1a2a30'; circle(ctx, p[0] + fx * r * 0.3, p[1] + 1, r * 0.45); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    }
    // a superfície rompe: a coroa de água em volta do rival, na linha da superfície (sem lavar a tela de branco)
    if (f >= 296 && f < 322) {
      const k = (f - 296) / 26, D = M.fighters[1 - M.cine.a], R = ipuXViewRect(env), sy = ipuXSurfaceY(Math.min(f, 300), R).y;
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
      for (let i = -5; i <= 5; i++) {
        const a = -Math.PI / 2 + i * 0.22, L = (60 + (5 - Math.abs(i)) * 22) * Ease.o(Math.min(1, k * 2.4));
        ctx.strokeStyle = 'rgba(238,249,251,0.95)'; ctx.lineWidth = 6 - Math.abs(i) * 0.5;
        poly(ctx, [[D.x + i * 10, sy], [D.x + i * 10 + Math.cos(a) * L, sy + Math.sin(a) * L]]); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(212,241,247,0.9)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(D.x, sy, 40 + k * 220, 10 + k * 26, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  },
};

// o golpe final do supremo (fx do acerto): a água estoura em volta do rival que cai
function ipuXHit(x, y, dir, dmg) {
  ipuHitCore(x, y, dir, dmg, 2.4, 0);
  Effects.spawn('ipuSplash', { p: [x, y], size: 120, n: 22 });
  Effects.spawn('ring', { p: [x, y], r0: 20, r1: 280, w: 9, color: IPU_WATER_RGB, life: 0.34 });
  ipuDrops(x, y, 26, 900, -90, 300);
  if (ipuK4()) { Kairos.wave(x, y, { amp: 40, r: 560, life: 0.45 }); Kairos.debris('ipuDrop', x, y, 12, { speed: 900, size: 13, spread: 360, color: 0x7fc4d6, z: 80, vz: 300, life: 1.6 }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { ipuXHit: (x, y, dir, big, dmg) => ipuXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: os braços abrem e a água escorre de tudo
  ipuXCall(F, view) {
    const c = ipuChestOf(F, view);
    Effects.spawn('ring', { p: c, r0: 200, r1: 20, w: 5, color: IPU_WATER_RGB, life: 0.36 });
    if (view.extra) { view.extra.shake = 1; for (let i = 0; i < 6; i++) view.extra.drip(c[0] + (i - 3) * 14, c[1], (i - 3) * 60, -300, 3.4); }
    if (ipuK4()) Kairos.grade({ sat: 0.7, tint: [0.85, 0.97, 1.1], contrast: 1.05 }, 0.8, 0.5);
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  ipuXSetup() {
    Effects.spawn('ipuXDeep', { life: 7 });
    Effects.spawn('ipuXFront', { life: 7 });
  },
});

Object.assign(Supreme.extra, {
  ipuXHug(e, G, A, D) { Sound.sfx('ipuXHug', 1); Effects.spawn('ipuSplash', { p: [D.x, D.y - 110], size: 50, n: 12 }); Camera.shake(8, 0.25); },
  // a noite fecha: o palco escurece e esfria; a música some
  ipuXNight() {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.8);
    if (ipuK4()) Kairos.grade({ sat: 0.45, tint: [0.7, 0.9, 1.15], contrast: 1.15 }, 4.4, 0.9);
  },
  // afundam: o grave que desce, as bolhas grandes subindo de volta
  ipuXSink(e, G, A, D) { Sound.sfx('ipuXSink', 1); ipuAirBubbles(D.x, D.y - 140, 14); ipuAirBubbles(A.x, A.y - 160, 10); },
  ipuXMoon(e, G) { const m = ipuXMoonAt(G.M, 70, null); if (ipuK4()) Kairos.light(m.x, m.y, [200, 230, 240], 300, 1.6, 0.4); },
  // uma golfada: a bolha grande que sai da boca do rival e sobe
  ipuXGulp(e, G, A, D, av, dv) {
    const h = dv && dv.S ? dv.S.head.slice() : [D.x, D.y - 160];
    for (let i = 0; i < 3; i++) Particles.burst(PT.GLOW, h[0], h[1] - i * 10, 4, { dir: -90, spread: 30, speed: 220 + i * 90, size: 6 - i, life: 1.6, drag: 0.6, grav: -320, alpha: 0.85, rgb: IPU_FOAM_ARR });
    Effects.spawn('ring', { p: h, r0: 10, r1: 60, w: 3, color: IPU_FOAM_RGB, life: 0.3 });
    if (ipuK4()) Kairos.chroma(0.2, 0.2);
  },
  ipuXDark() { if (ipuK4()) Kairos.grade({ sat: 0.2, tint: [0.6, 0.8, 1], contrast: 1.3 }, 2, 0.95); },
  // vinte quadros de silêncio
  ipuXSilence() { if (typeof Music !== 'undefined') Music.duck(0.02, 0.2); Sound.sfx('ipuXSilence', 0.6); },
  // ele solta: o rival sobe sozinho, devagar
  ipuXLet(e, G, A, D) { ipuAirBubbles(D.x, D.y - 120, 16); Sound.sfx('ipuBubblePop', 0.4); },
  ipuXRise(e, G, A, D) { ipuAirBubbles(D.x, D.y - 60, 20); if (ipuK4()) Kairos.ramp(0.6, 0.6); },
  // rompe a superfície e cai no palco
  ipuXSurface(e, G, A, D) {
    Sound.sfx('ipuXSurface', 1);
    ScreenFX.doFlash(0.12, '238,249,251');
    if (ipuK4()) { Kairos.impactFrame(3, IPU_X_IMPACT); Kairos.shot('final', { dir: A.face }); Kairos.bloom(0.8, 0.5); }
    Effects.spawn('ipuSplash', { p: [D.x, D.y - 60], size: 110, n: 22 });
  },
  // amanhece de novo: a cor volta
  ipuXDawn(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (ipuK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    ipuDrops(A.x, A.y - 120, 10, 300, -90, 260);
  },
});
