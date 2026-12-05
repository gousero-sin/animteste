// Punhos de Lava (motor 4.5) — as cenas: o supremo CALDEIRA e os dois agarrões (Abraço de Magma e Bota-Fora).
// Caldeira: a mão fecha no peito do rival e a crosta sobe pelos dois braços até os ombros (aparelho); cinco socos
// arrancam as placas; os dois punhos no chão rasgam o piso em anel e ele vira CALDEIRA (cor quente, luz de baixo); o
// rival cai de joelhos na borda; os braços mergulham até o cotovelo e saem com um PUNHO NOVO, enorme e fumegando; o
// gancho estoura a crosta inteira no queixo dele — lascas, fumaça e luz, sem labareda. Só apresentação: posições e
// danos estão em moves/lava-special.js (CINE.brsCaldeira, CINE.brsHug, CINE.brsHugHot, CINE.brsShove).
'use strict';

const brsCineOn = (M, id) => M && M.cine && M.cine.id === id;
const brsCineF = env => env.M.cine.f + (env.alpha || 0);

// a caldeira: o anel rachado no piso que abre num buraco de lava viva (atrás dos corpos) e a superfície da lava na
// frente (cobre os braços mergulhados até o cotovelo)
function brsCaldeiraDraw(ctx, e, env, frente) {
  const f = brsCineF(env), cx = e.cx;
  const abre = Ease.o(clamp((f - 104) / 14, 0, 1)) * (1 - clamp((f - 236) / 14, 0, 1)), racha = clamp((f - 90) / 14, 0, 1);
  const R = 92, rr = rng(7);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!frente) {
    // as rachaduras do anel (antes de abrir) e a boca de crosta
    if (racha > 0) {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU, L = R * (0.6 + rr() * 0.6) * racha, p0 = [cx + Math.cos(a) * 20, Math.sin(a) * 4], p1 = [cx + Math.cos(a) * L, Math.sin(a) * L * 0.12];
        ctx.strokeStyle = BRS_INK; ctx.lineWidth = 6; poly(ctx, [p0, p1]); ctx.stroke();
        ctx.strokeStyle = BRS_MIOLO; ctx.lineWidth = 3; poly(ctx, [p0, p1]); ctx.stroke();
      }
    }
    if (abre > 0.01) {
      ctx.fillStyle = BRS_CROSTA; ctx.strokeStyle = BRS_INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, 4, R * abre + 10, 16 * abre + 3, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = BRS_MIOLO; ctx.beginPath(); ctx.ellipse(cx, 4, R * abre, 13 * abre, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = BRS_QUENTE; ctx.beginPath(); ctx.ellipse(cx, 3, R * abre * 0.6, 7 * abre, 0, 0, TAU); ctx.fill();
      // a luz que sobe da caldeira (de baixo para cima, nada de chama)
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, 0, 0, -260);
      g.addColorStop(0, `rgba(${BRS_MIOLO_RGB},${0.4 * abre})`); g.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - R * 1.6, -260, R * 3.2, 262);
      ctx.globalCompositeOperation = 'source-over';
      // bolhas grossas que estouram
      for (let i = 0; i < 4; i++) {
        const ph = (f * 0.04 + i * 0.27) % 1, bx = cx + Math.sin(i * 2.1 + 1) * R * 0.6 * abre, br = (3 + ph * 6) * abre;
        ctx.globalAlpha = 1 - ph; ctx.fillStyle = BRS_BRANCO; ctx.strokeStyle = BRS_INK; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(bx, 3 - ph * 6, br, Math.PI, TAU); ctx.fill(); ctx.stroke();
      }
    }
  } else if (abre > 0.01 && f >= 136 && f <= 206) {
    // a superfície da lava na frente dos braços mergulhados
    ctx.fillStyle = BRS_MIOLO; ctx.strokeStyle = BRS_INK; ctx.lineWidth = 3;
    const pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([cx - R * abre + u * R * 2 * abre, -2 + Math.sin(f * 0.2 + i * 1.3) * 2.4 - 30 * Math.sin(Math.PI * u) * clamp((f - 140) / 8, 0, 1) * (1 - clamp((f - 186) / 14, 0, 1))]); }
    poly(ctx, pts.concat([[cx + R * abre, 8], [cx - R * abre, 8]])); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = BRS_QUENTE; poly(ctx, pts.map(p => [p[0], p[1] + 6]).concat([[cx + R * abre * 0.8, 8], [cx - R * abre * 0.8, 8]])); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
FXD.brsXCena = { layer: 'back', life: 6, draw(ctx, e, age, env) { if (!brsCineOn(env.M, 'brsCaldeira')) { e.life = age; return; } brsCaldeiraDraw(ctx, e, env, false); } };
FXD.brsXFrente = { layer: 'front', life: 6, draw(ctx, e, age, env) { if (!brsCineOn(env.M, 'brsCaldeira')) { e.life = age; return; } brsCaldeiraDraw(ctx, e, env, true); } };

Object.assign(FXP.hitTypes, {
  // o gancho com o punho novo: a crosta inteira estoura no queixo — lascas em leque para cima, fumaça e a luz
  brsXFimHit: (x, y, dir, big, dmg) => {
    brsImpacto(x, y, dir, dmg, 2.4, 2, 0.9);
    Effects.spawn('brsQuebra', { p: [x, y], n: 6 });
    for (let i = 0; i < 3; i++) brsRespingo(x, y, 10, -90 + (i - 1) * 40, 1.8);
    brsRochas(x, y, 14, { dir: -90, spread: 80, speed: 980, size: 13, life: 1.6 });
    brsFumaca(x, y - 40, 10, 30);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 320, w: 9, color: BRS_QUENTE_RGB, life: 0.4 });
    if (brsK4()) { Kairos.wave(x, y, { amp: 42, r: 620, life: 0.5 }); Kairos.bloom(0.8, 0.5); Kairos.light(x, y + 60, [255, 120, 40], 700, 0.6, 1); }
    Camera.shake(20, 0.5);
  },
});

Object.assign(FXP.events, {
  // a cena da Caldeira nasce aqui: o piso e a frente da lava
  brsXSetup(e) {
    Effects.spawn('brsXCena', { life: 6, cx: e.cx });
    Effects.spawn('brsXFrente', { life: 6, cx: e.cx });
  },
  // a crosta que ele tinha entra no gancho final
  brsXCarga(e) { brsTag(e.px, e.py - 80, '+' + e.dmg, BRS_BRANCO, 30); },
  // os agarrões
  brsHugSetup(e, G) {
    const F = G.M.fighters[e.slot];
    if (e.hot) brsTag(F.x, F.y - 260, 'EM BRASA', BRS_QUENTE, 24);
    else brsTag(F.x, F.y - 260, 'CROSTA ×' + e.n, '#d9cfc8', 24);
  },
  brsHugExtra(e) { brsTag(e.px, e.py - 70, '+' + e.dmg, BRS_BRANCO, 28); },
  brsHugBurn(e) { brsFumaca(e.px, e.py, 4, 16); brsRespingo(e.px, e.py, 4, -90, 0.8); Sound.sfx('brsBurn', 0.9); },
  brsShoveSetup(e) { void e; },
});

Object.assign(Supreme.extra, {
  // Abraço com crosta: aperta, a crosta racha no corpo dele e ele gira para o arremesso
  brsHugAperta(e, G, A, D) { brsFumaca(D.x, D.y - 110, 4, 16); Sound.sfx('brsGrab', 0.8); Camera.shake(4, 0.2); },
  brsHugRacha(e, G, A, D, av) {
    const p = [D.x, D.y - 100];
    Effects.spawn('brsQuebra', { p, n: 2 }); brsLascas2D(p[0], p[1], 6, -90, 220, 420);
    if (av && av.extra && av.extra.brs) for (let s = 0; s < 2; s++) av.extra.quebraT[s] = 10;
    Sound.sfx('brsCrunch', 0.8);
  },
  brsHugGira(e, G, A) { brsPo(A.x, -3, 6); Effects.spawn('speedlines', { dir: A.face, life: 0.24, n: 10, alpha: 0.35 }); Sound.sfx('brsThrow', 0.9); },
  // Bota-Fora: cada tranco, um passo de costas; e o empurrão final que ele arma
  brsShovePasso(e, G, A, D) { brsPo(D.x - A.face * 10, -3, 4, A.face > 0 ? 0 : 180); Camera.shake(4, 0.14); },
  brsShoveArma(e, G, A) { brsLuz(A.x, A.y - 80, 220, 0.6); Sound.sfx('brsCrust', 0.6); },
  // Caldeira
  brsXGrip(e, G, A, D) { brsFumaca(D.x, D.y - 110, 5, 16); Sound.sfx('brsXGrip', 1); if (brsK4()) Kairos.grade({ sat: 0.9, tint: [1.12, 0.92, 0.78], contrast: 1.1 }, 4, 0.7); },
  brsXBody() { if (typeof Music !== 'undefined') Music.duck(0.4, 0.8); },
  brsXPlacas(e, G, A, D) { brsLascas2D(D.x, D.y - 110, 5, -90, 200, 420); brsRochas(D.x, D.y - 110, 2, { speed: 420 }); },
  brsXCrack(e, G, A) { brsLuz(A.x + A.face * 90, -10, 300, 0.7); Sound.sfx('brsXCrack', 0.9); },
  brsXCaldeira(e, G, A) {
    const x = A.brsXcx !== undefined ? A.brsXcx : A.x + A.face * 95;
    brsRochas(x, -10, 12, { speed: 700, spread: 160 }); brsPo(x, -3, 10); brsRespingo(x, -10, 10, -90, 1.4);
    if (brsK4()) { Kairos.wave(x, -10, { amp: 30, r: 460, life: 0.45 }); Kairos.shot('slam', { dir: A.face }); }
    StageFX.flash = 0.6; Camera.shake(16, 0.45);
  },
  brsXDip(e, G, A) { const x = A.brsXcx !== undefined ? A.brsXcx : A.x; brsRespingo(x, -6, 8, -90, 1); brsFumaca(x, -10, 8, 26); Sound.sfx('brsXDip', 1); },
  brsXNovo(e, G, A, D, av) { const p = av && av.S ? brsPunhoDe(A, av, 0) : [A.x, -60]; brsFumaca(p[0], p[1], 8, 22); brsLuz(p[0], p[1], 300, 0.9, 0.5); Sound.sfx('brsCrust', 1, { pitch: 0.7 }); },
  brsXRise(e, G, A) { Effects.spawn('speedlines', { dir: A.face, life: 0.3, n: 14, alpha: 0.45 }); if (brsK4()) { Kairos.ramp(0.4, 0.24); Kairos.shot('final', { dir: A.face }); } if (typeof Music !== 'undefined') Music.duck(1, 1.4); },
});
