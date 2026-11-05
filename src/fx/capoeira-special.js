// Efeitos do supremo do Mestre da Ginga (Roda da Madrugada): a roda de capoeiristas-fantasma que se
// forma em volta da luta (silhuetas translúcidas gingando, um deles tocando berimbau, outro no
// atabaque, palmas na chamada), a areia da roda no chão, e os momentos da cinemática: rasteira,
// bananeira, queda, chamada e a meia-lua final.
'use strict';

const CP_RODA_N = 10;

// um capoeirista-fantasma gingando: silhueta de traços translúcidos, com o balanço da ginga
function cpDrawGhost(ctx, x, y, sc, face, ph, alpha, glow) {
  const s = Math.sin(ph), c = Math.cos(ph);
  const hipX = x + s * 9 * sc, hipY = y - 64 * sc + Math.abs(c) * 3 * sc;
  const ln = s * 0.12, neck = [hipX + Math.sin(ln) * 48 * sc, hipY - Math.cos(ln) * 48 * sc];
  const head = [neck[0] + Math.sin(ln) * 24 * sc, neck[1] - Math.cos(ln) * 24 * sc];
  const sh = [lerp(neck[0], hipX, 0.07), lerp(neck[1], hipY, 0.07)];
  const hF = [sh[0] + face * (22 + c * 8) * sc, sh[1] + (-6 - s * 10) * sc], hB = [sh[0] - face * (6 - c * 6) * sc, sh[1] + (20 + s * 10) * sc];
  const fF = [x + face * 36 * sc, y], fB = [x - face * 34 * sc, y];
  const eF = [lerp(sh[0], hF[0], 0.5) + face * 6 * sc, lerp(sh[1], hF[1], 0.5) + 8 * sc], eB = [lerp(sh[0], hB[0], 0.5) - face * 8 * sc, lerp(sh[1], hB[1], 0.5) + 4 * sc];
  const kF = [lerp(hipX, fF[0], 0.5) + face * 8 * sc, lerp(hipY, fF[1], 0.5)], kB = [lerp(hipX, fB[0], 0.5) + face * 6 * sc, lerp(hipY, fB[1], 0.5)];
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glow > 0.02) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,215,90,${0.35 * alpha * glow})`; ctx.lineWidth = 16 * sc;
    poly(ctx, [[hipX, hipY], neck]); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.strokeStyle = `rgba(255,244,210,${alpha})`; ctx.fillStyle = `rgba(255,244,210,${alpha})`;
  ctx.lineWidth = 9 * sc;
  poly(ctx, [sh, eB, hB]); ctx.stroke();
  poly(ctx, [[hipX, hipY], kB, fB]); ctx.stroke();
  ctx.lineWidth = 11 * sc;
  poly(ctx, [[hipX, hipY], neck]); ctx.stroke();
  ctx.lineWidth = 9 * sc;
  poly(ctx, [[hipX, hipY], kF, fF]); ctx.stroke();
  poly(ctx, [sh, eF, hF]); ctx.stroke();
  circle(ctx, head[0], head[1], 15 * sc); ctx.fill();
  // calça clara (mais opaca) e cordão
  ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.9})`; ctx.lineWidth = 12 * sc;
  poly(ctx, [[hipX, hipY], kF, [lerp(kF[0], fF[0], 0.8), lerp(kF[1], fF[1], 0.8)]]); ctx.stroke();
  ctx.strokeStyle = `rgba(255,215,90,${alpha})`; ctx.lineWidth = 3 * sc;
  poly(ctx, [[hipX - 10 * sc, hipY + 2 * sc], [hipX + 10 * sc, hipY + 2 * sc]]); ctx.stroke();
  ctx.restore();
  return { hF, hB, sh, head };
}

// berimbau: verga (arco), arame, cabaça perto da base e a baqueta batendo no ritmo
function cpDrawBerimbau(ctx, x, y, sc, face, t, alpha) {
  const h = 150 * sc, bow = 14 * sc;
  const top = [x + face * 10 * sc, y - h], bot = [x - face * 6 * sc, y - 8 * sc];
  ctx.save();
  ctx.lineCap = 'round';
  // verga de madeira
  ctx.strokeStyle = `rgba(190,140,70,${alpha})`; ctx.lineWidth = 5 * sc;
  ctx.beginPath(); ctx.moveTo(bot[0], bot[1]); ctx.quadraticCurveTo(x + face * (bow + 26) * sc, y - h * 0.5, top[0], top[1]); ctx.stroke();
  // arame (vibra com o toque)
  const vib = Math.sin(t * 60) * 1.4 * sc * (0.5 + 0.5 * Math.sin(t * 6));
  ctx.strokeStyle = `rgba(230,230,235,${alpha})`; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(bot[0], bot[1]); ctx.quadraticCurveTo(lerp(bot[0], top[0], 0.5) - face * vib * 4, y - h * 0.5, top[0], top[1]); ctx.stroke();
  // cabaça
  const gx = x - face * 2 * sc, gy = y - 34 * sc;
  ctx.fillStyle = `rgba(200,150,80,${alpha})`;
  ctx.beginPath(); ctx.ellipse(gx, gy, 15 * sc, 12 * sc, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(120,80,30,${alpha})`; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = `rgba(60,40,20,${alpha})`;
  ctx.beginPath(); ctx.ellipse(gx - face * 8 * sc, gy, 5 * sc, 8 * sc, 0, 0, TAU); ctx.fill();
  // baqueta: bate no arame no ritmo
  const beat = Math.abs(Math.sin(t * 6)), sx = x + face * (22 - beat * 10) * sc, sy = y - h * 0.55;
  ctx.strokeStyle = `rgba(210,180,120,${alpha})`; ctx.lineWidth = 3 * sc;
  poly(ctx, [[sx, sy + 10 * sc], [sx + face * 18 * sc, sy - 12 * sc]]); ctx.stroke();
  ctx.restore();
}

// atabaque: tambor alto; a mão bate em cima no ritmo
function cpDrawAtabaque(ctx, x, y, sc, t, alpha) {
  const w = 20 * sc, h = 70 * sc;
  ctx.save();
  ctx.fillStyle = `rgba(150,90,45,${alpha})`;
  ctx.beginPath(); ctx.moveTo(x - w, y - h); ctx.lineTo(x + w, y - h); ctx.lineTo(x + w * 0.7, y); ctx.lineTo(x - w * 0.7, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(90,50,25,${alpha})`; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = `rgba(235,220,190,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y - h, w, 6 * sc, 0, 0, TAU); ctx.fill();
  const beat = Math.max(0, Math.sin(t * 12)) ;
  ctx.strokeStyle = `rgba(255,244,210,${alpha})`; ctx.lineWidth = 7 * sc; ctx.lineCap = 'round';
  poly(ctx, [[x + 30 * sc, y - h - 40 * sc], [x + 8 * sc, y - h - 4 * sc - beat * 12 * sc]]); ctx.stroke();
  ctx.restore();
}

// a roda: capoeiristas-fantasma num círculo em perspectiva; side -1 desenha os de trás (layer back,
// com a areia do chão), side +1 os da frente (layer front, mais transparentes)
FXD.cpRoda = {
  life: 3,
  draw(ctx, e, age, env) {
    if (e.alive && !e.alive() && !e.closing) { e.closing = age; }
    const [cx] = fxPos(e, env);
    const open = Ease.o(Math.min(1, age / 0.5));
    const fade = e.closing !== undefined ? Math.max(0, 1 - (age - e.closing) / 0.4) : 1;
    if (fade <= 0) { e.life = Math.min(e.life, age); return; }
    const k = open * fade, rx = (e.rx || 360) * (0.7 + 0.3 * open), ry = (e.ry || 80) * (0.7 + 0.3 * open);
    const call = e.call !== undefined ? Math.max(0, 1 - (age - e.call) / 1.2) : 0;
    const t = age + (e.seed % 100) * 0.01;
    ctx.save();
    if (e.side < 0) {
      // areia da roda no chão e o brilho da madrugada
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(cx, 0, 0, cx, 0, rx * 1.05);
      g.addColorStop(0, `rgba(255,215,90,${0.05 * k})`); g.addColorStop(0.8, `rgba(255,200,80,${0.14 * k})`); g.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, 0, rx * 1.05, ry * 1.05, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(255,225,140,${(0.35 + call * 0.4) * k})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, 2, rx, ry, 0, 0, TAU); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
    for (let i = 0; i < CP_RODA_N; i++) {
      const a = (i / CP_RODA_N) * TAU + 0.3;
      const sn = Math.sin(a);
      if ((e.side < 0 && sn > 0) || (e.side > 0 && sn <= 0)) continue;
      const depth = (sn + 1) / 2; // 0 longe, 1 perto
      const x = cx + Math.cos(a) * rx, y = sn * ry;
      const sc = 0.72 + depth * 0.38, face = Math.cos(a) > 0 ? -1 : 1;
      const alpha = (e.side < 0 ? 0.5 + depth * 0.2 : 0.22 + call * 0.2) * k;
      const glow = 0.4 + call;
      if (i === 0) {
        // o mestre do berimbau, no fundo da roda
        const J = cpDrawGhost(ctx, x, y, sc, face, t * 2.4 + i, alpha, glow);
        cpDrawBerimbau(ctx, J.hF[0] + face * 6, y, sc, face, t, alpha);
      } else if (i === 1) {
        cpDrawAtabaque(ctx, x + face * 20 * sc, y, sc, t, alpha);
        cpDrawGhost(ctx, x - face * 24 * sc, y, sc, face, t * 2.4 + i, alpha, glow);
      } else {
        const J = cpDrawGhost(ctx, x, y, sc, face, t * 2.4 + i * 1.3, alpha, glow);
        // palmas na chamada: as mãos juntas na frente do peito
        if (call > 0.05) {
          const clap = Math.abs(Math.sin(t * 9 + i));
          ctx.fillStyle = `rgba(255,244,210,${alpha})`;
          circle(ctx, lerp(J.sh[0], J.hF[0], 0.6) + face * 4 * clap * sc, lerp(J.sh[1], J.hF[1], 0.6) - 6 * sc, 5 * sc); ctx.fill();
          circle(ctx, lerp(J.sh[0], J.hF[0], 0.6) - face * 4 * clap * sc, lerp(J.sh[1], J.hF[1], 0.6) - 6 * sc, 5 * sc); ctx.fill();
        }
      }
    }
    ctx.restore();
  },
};

// a roda se forma em volta de um ponto (as duas camadas) e vive enquanto `alive` disser
function cpSpawnRoda(center, alive, life, rx = 360) {
  const back = Effects.spawn('cpRoda', { follow: center, alive, side: -1, life, rx, ry: rx * 0.22, layer: 'back' });
  const front = Effects.spawn('cpRoda', { follow: center, alive, side: 1, life, rx, ry: rx * 0.22, layer: 'front' });
  return [back, front];
}
function cpRodaCall() {
  for (const e of Effects.list) if (e.type === 'cpRoda') e.call = Effects.time - e.t0;
}

// supremo acionado: a roda aparece em volta do mestre, o berimbau toca
FXP.moves.cpX = (F, view) => {
  const M = G.M;
  cpSpawnRoda(() => [F.x, 0], () => (F.st === 'attack' && F.mv === 'X') || !!(M.cine && M.cine.id === 'rodaMadrugada') || !!M.freeze, 8, 330);
  Effects.spawn('charge', { follow: () => [view.S.hip[0], view.S.hip[1] - 30], life: 0.7, r: 170, n: 24, color: '255,225,140' });
  cpSandBurst(F.x, -3, 12, -90, 200, 300);
  Sound.sfx('atabaque', 0.8);
};

Object.assign(Supreme.extra, {
  // a cinemática começa: a roda fecha em volta dos dois, o berimbau chama
  cpRodaCall(e, G, A, D) {
    for (const r of Effects.list) if (r.type === 'cpRoda' && r.closing === undefined) { r.closing = Effects.time - r.t0; r.life = Math.min(r.life, r.closing + 0.45); }
    const mid = (A.x + D.x) / 2;
    cpSpawnRoda(() => [mid, 0], () => !!(G.M.cine && G.M.cine.id === 'rodaMadrugada'), 5, 380);
    Sound.sfx('berimbau', 1); Sound.sfx('atabaque', 0.7);
    Camera.shake(4, 0.3);
  },
  // rasteira: a areia corre e o oponente cai
  cpRasteiraX(e, G, A, D) {
    cpSandBurst(D.x, -3, 16, A.face > 0 ? -20 : 200, 60, 480, 13);
    Effects.spawn('ring', { p: [D.x, -4], r0: 10, r1: 150, squash: 0.2, w: 5, color: '255,236,170', life: 0.35 });
    Decals.skid(D.x - A.face * 30, 80, A.face);
    Sound.sfx('areia', 1); Sound.sfx('atabaque', 0.6);
  },
  // bananeira: as mãos no chão levantam areia, faíscas nos pés
  cpBananeiraX(e, G, A, D, av) {
    cpSandBurst(A.x, -3, 12, -90, 200, 320);
    Effects.spawn('ring', { p: [A.x, -4], r0: 10, r1: 120, squash: 0.22, w: 4, color: '255,236,170', life: 0.3, alpha: 0.7 });
    Effects.spawn('charge', { follow: () => [av.S.fF[0], av.S.fF[1]], life: 0.3, r: 100, n: 16, color: '255,225,140' });
    Sound.sfx('areia', 0.8);
  },
  // o oponente desaba no chão da roda
  cpQuedaX(e, G, A, D) {
    Decals.crack(D.x, 50, 5, 2);
    Effects.spawn('ring', { p: [D.x, -4], r0: 10, r1: 170, squash: 0.18, w: 6, color: '255,215,90', life: 0.4 });
    cpSandBurst(D.x, -3, 16, -90, 180, 420, 14);
    Camera.shake(9, 0.3); Sound.sfx('stomp', 0.9);
  },
  // chamada: a roda bate palmas e o berimbau acelera
  cpChamadaX(e, G, A) {
    cpRodaCall();
    Sound.sfx('palmas', 1); Sound.sfx('berimbau', 0.9);
    Effects.spawn('popText', { p: [A.x, A.y - 250], text: 'IÊ!', color: '255,215,90', size: 44, life: 1 });
  },
  // o chamado final: energia converge no pé do mestre
  cpFinalCallX(e, G, A, D, av) {
    Effects.spawn('charge', { follow: () => av.S.fB, life: 0.3, r: 180, n: 28, color: '255,225,140' });
    cpSandBurst(A.x, -3, 10, -90, 200, 300);
    Sound.sfx('berimbau', 1, { pitch: 1.25 }); Sound.sfx('palmas', 0.8);
    Camera.shake(5, 0.3);
  },
});
