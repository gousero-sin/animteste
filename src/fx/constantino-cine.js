// Constantino (motor 4.5) — supremo RECIBO TROCADO (só apresentação; roteiro em CINE.trqRecibo). Os três círculos de giz,
// os três credores (o Agiota de laca e ouro, a Viúva de Cinza, o Cão de Três Bocas), o recibo com o nome do rival, a briga,
// o palco âmbar em cor cheia, o arrasto para os círculos e a página queimando. Sem portal, corrente, selo, sangue nem asas.
'use strict';

const trqCineOn = M => M && M.cine && M.cine.id === 'trqRecibo';
const trqCineF = env => env.M.cine.f + (env.alpha || 0);
const TRQ_X_CIRC = [60, 150, 240];          // os três círculos, à frente do rival (em u, no sentido da cinemática)
const TRQ_X_INK = ['#7a1c1c', '#c9c4bb', '#141016'];
const TRQ_X_K = 1.5;                        // os credores em 1,5× (de 140 a 300 u de altura)

// ---------- os três credores ----------
function trqCredor(ctx, kind, x, f, rise, act, t, aim) {
  const H = kind === 0 ? 150 : kind === 1 ? 196 : 92, y = (1 - rise) * (H + 20) * TRQ_X_K;
  if (rise <= 0.01) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 300, -900, 600, 900); ctx.clip();
  ctx.translate(x, y); ctx.scale(f * TRQ_X_K, TRQ_X_K);
  const tone = (pts, c) => trqFill(ctx, catmullPts(pts, 3), c, null), rim = (pts, c, w = 3) => { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, catmullPts(pts, 3)); ctx.stroke(); };
  const lunge = act === 'briga' ? Math.sin(t * 0.35 + kind * 2) * 14 : 0, reach = act === 'agarra' ? 1 : act === 'aponta' ? 0.8 : 0;
  ctx.translate(lunge, 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (kind === 0) {
    // o Agiota: barriga redonda de laca, frisos de ouro, o livro-razão debaixo do braço, anéis
    trqFill(ctx, catmullPts([[-34, 0], [-48, -60], [-36, -112], [0, -132], [34, -112], [46, -60], [32, 0]], 3), '#7a1c1c', TRQ_INK, 3);
    tone([[-32, -2], [-45, -60], [-34, -110], [-10, -126], [-18, -60], [-12, -2]], '#4e0f10'); rim([[20, -124], [40, -100], [44, -60], [34, -10]], '#c2452f');
    // o colete: o cinto de ouro na cintura, com a fivela, e três botões acima (sem friso vertical: lia como cruz)
    ctx.strokeStyle = '#d9a640'; ctx.lineWidth = 4; poly(ctx, [[-44, -58], [44, -58]]); ctx.stroke();
    trqFill(ctx, [[-6, -64], [6, -64], [6, -52], [-6, -52]], '#3a1a0e', '#d9a640', 2);
    ctx.fillStyle = '#d9a640'; for (const by of [-112, -94, -76]) { circle(ctx, 0, by, 3); ctx.fill(); }
    trqFill(ctx, catmullPts([[-14, -128], [-16, -150], [0, -160], [16, -150], [14, -128]], 2), '#5a1414', TRQ_INK, 2.4);
    ctx.fillStyle = '#d9a640'; ctx.fillRect(-9, -148, 6, 3); ctx.fillRect(3, -148, 6, 3);
    const ax = 40 + reach * 40 + aim * 10;
    trqTube(ctx, [[30, -100], [ax, -80 - reach * 10]], 14, '#7a1c1c', 3);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#d9a640'; circle(ctx, ax + 2 - i * 4, -78 - reach * 10 + i * 3, 2.6); ctx.fill(); }
    trqFill(ctx, [[-60, -96], [-26, -100], [-24, -54], [-58, -50]], '#3a1a0e', '#d9a640', 2.4);
    ctx.strokeStyle = '#efe8d4'; ctx.lineWidth = 1.4; for (let i = 0; i < 4; i++) { poly(ctx, [[-54, -88 + i * 9], [-30, -90 + i * 9]]); ctx.stroke(); }
  } else if (kind === 1) {
    // a Viúva de Cinza: alta, de véu, a barra se esfarelando
    trqFill(ctx, catmullPts([[-34, 0], [-22, -100], [-14, -170], [0, -196], [14, -170], [22, -100], [34, 0]], 3), '#c9c4bb', TRQ_INK, 2.6);
    tone([[-31, -2], [-20, -100], [-12, -168], [-4, -150], [-8, -60], [-12, -2]], '#8f8a82'); rim([[10, -178], [18, -110], [30, -8]], '#f2ede3');
    trqFill(ctx, catmullPts([[-16, -150], [-18, -186], [0, -200], [18, -186], [16, -150], [24, -110], [-24, -110]], 3), 'rgba(80,76,70,0.85)', TRQ_INK, 2);
    ctx.strokeStyle = '#8f8a82'; ctx.lineWidth = 2; for (const xx of [-14, 0, 14]) { poly(ctx, [[xx, -100], [xx * 1.3, -6]]); ctx.stroke(); }
    const ax = 26 + reach * 60 + aim * 10;
    ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 8; poly(ctx, [[12, -150], [ax, -130 + reach * 20]]); ctx.stroke(); ctx.strokeStyle = '#c9c4bb'; ctx.lineWidth = 5; ctx.stroke();
    // a cinza cai do véu o tempo todo: flocos que descem da barra do véu até o chão e somem
    for (let i = 0; i < 12; i++) {
      const u = (t * 0.012 + i * 0.083) % 1, fx = (i % 2 ? 1 : -1) * (8 + (i * 7) % 22) + Math.sin(t * 0.08 + i) * 6;
      ctx.globalAlpha = 0.9 * (1 - u); ctx.fillStyle = i % 3 ? '#8f8a82' : '#5c5852'; ctx.fillRect(fx - 2, -112 + u * 112, 4, 3);
    }
    ctx.globalAlpha = 1;
  } else {
    // o Cão de Três Bocas: baixo, preto rachado de brasa, três cabeças de bocarra aberta
    trqFill(ctx, catmullPts([[-50, 0], [-56, -40], [-30, -70], [20, -72], [48, -50], [44, 0]], 3), '#141016', TRQ_INK, 3);
    tone([[-48, -2], [-52, -38], [-30, -64], [-14, -40], [-20, -2]], '#2a2028'); rim([[-30, -70], [20, -72], [48, -50]], 'rgba(255,106,26,0.8)', 2.4);
    ctx.strokeStyle = '#ff6a1a'; ctx.lineWidth = 2;
    poly(ctx, [[-30, -50], [-14, -30], [-20, -10]]); ctx.stroke(); poly(ctx, [[10, -60], [20, -36], [8, -16]]); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const hx = 34 + i * 10 + reach * 40 + aim * 6, hy = -66 - i * 14 + Math.sin(t * 0.5 + i) * 3, open = 6 + Math.abs(Math.sin(t * 0.4 + i * 1.7)) * 8 + (t > 124 && t < 142 ? 12 : 0);
      trqFill(ctx, [[hx - 14, hy - 6], [hx + 16, hy - 4 - open * 0.3], [hx + 16, hy - 2], [hx - 6, hy]], '#141016', TRQ_INK, 2);
      trqFill(ctx, [[hx - 6, hy + 2], [hx + 16, hy + open * 0.5], [hx + 14, hy + open], [hx - 10, hy + 6]], '#141016', TRQ_INK, 2);
      ctx.fillStyle = '#ff6a1a'; ctx.fillRect(hx - 4, hy - 1, 18, 2 + open * 0.4);
      for (let j = 0; j < 3; j++) trqFill(ctx, [[hx + j * 6 - 2, hy - 2], [hx + j * 6 + 4, hy - 2], [hx + j * 6 + 1, hy + 3]], '#efe8d4', null);
      ctx.fillStyle = '#ffcc80'; circle(ctx, hx - 4, hy - 8, 1.8); ctx.fill();
    }
  }
  ctx.restore();
}
// um círculo de giz-ouro com a borda de latim (riscado em u)
function trqCirculo(ctx, x, u, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
  for (const [r, w, col] of [[64, 7, TRQ_INK], [64, 3.4, TRQ_CHALK], [50, 2, 'rgba(243,210,123,0.8)']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, -2, r, r * 0.22, 0, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
  }
  ctx.fillStyle = TRQ_CHALK;
  for (let i = 0; i < 14 * u; i++) { const a = i * TAU / 14, px = x + Math.cos(a) * 57, py = -2 + Math.sin(a) * 57 * 0.22; ctx.fillRect(px - 2, py - 1, 4, 2); }
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${TRQ_CHALK_RGB},${0.12 * alpha})`; ctx.beginPath(); ctx.ellipse(x, -2, 70, 16, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// o recibo da alma: a última linha do caderninho, com a assinatura do rival
function trqReciboPapel(ctx, x, y, s, nome, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(-0.06);
  trqFill(ctx, [[-60 * s, -40 * s], [60 * s, -40 * s], [60 * s, 40 * s], [-60 * s, 40 * s]], '#efe8d4', TRQ_INK, 2);
  ctx.fillStyle = '#5c4b30'; ctx.font = `${Math.round(11 * s)}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('RECIBO · UMA ALMA', 0, -26 * s);
  ctx.strokeStyle = 'rgba(92,75,48,0.5)'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { poly(ctx, [[-48 * s, (-12 + i * 9) * s], [48 * s, (-12 + i * 9) * s]]); ctx.stroke(); }
  ctx.fillStyle = '#5e1420'; ctx.font = `${Math.round(15 * s)}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`; ctx.fillText(nome, 0, 26 * s, 110 * s);
  ctx.restore();
}

FXD.trqXScene = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!trqCineOn(M)) { e.life = age; return; }
    const f = trqCineF(env), side = M.cine.face, A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], av = e.av, dv = e.dv, vx = e.vx;
    // os três círculos (20 a 50), riscados pela brasa do cigarro jogado; somem quando o chão fecha (250)
    const close = clamp((f - 250) / 10, 0, 1);
    TRQ_X_CIRC.forEach((d, i) => { const u = clamp((f - 22 - i * 8) / 14, 0, 1); if (u > 0) trqCirculo(ctx, vx + side * d, u, 1 - close * 0.9); });
    // os três credores: sobem (50), apontam para ele, viram para o rival (70), brigam (86 a 160), agarram o rival (200) e afundam (244)
    const rise = clamp((f - 50) / 14, 0, 1) * (1 - clamp((f - 244) / 8, 0, 1));
    const act = f < 70 ? 'aponta' : f < 86 ? 'vira' : f < 196 ? 'briga' : 'agarra';
    TRQ_X_CIRC.forEach((d, i) => {
      const kind = [2, 1, 0][i];
      let x = vx + side * d, face = -side;
      if (act === 'briga') x += side * Math.sin(f * 0.18 + i * 2) * 26 - side * (i - 1) * 10;
      if (act === 'agarra') x = lerp(x, (dv && dv.S ? dv.S.hip[0] : vx) + side * (20 + i * 22), clamp((f - 196) / 8, 0, 1));
      if (f >= 244) x = lerp(x, vx + side * d, clamp((f - 244) / 6, 0, 1));
      const aim = act === 'aponta' ? 1 : 0;
      if (act === 'aponta') face = -side; else face = -side;
      trqCredor(ctx, kind, x, face, rise, act === 'vira' ? 'aponta' : act, f, aim);
    });
    // o recibo nas mãos dos credores (50 a 70) e o caderninho dele com a assinatura do rival (70 a 96)
    if (f >= 52 && f < 70) for (let i = 0; i < 3; i++) trqReciboPapel(ctx, vx + side * (TRQ_X_CIRC[i] - 36), -150 - i * 12, 0.45, '?', clamp((f - 52) / 6, 0, 1));
    if (f >= 70 && f < 100 && av && av.S) {
      const p = av.S.hF, k = Math.min(1, (f - 70) / 6) * (1 - clamp((f - 92) / 8, 0, 1));
      trqReciboPapel(ctx, p[0] + side * 110, p[1] - 50, 1.7, (CHARS[D.char] && CHARS[D.char].short) || 'ELE', k);
    }
    // a página arrancada queimando no isqueiro (268 a 296)
    if (f >= 268 && f < 298 && av && av.S) {
      const p = av.S.hF, k = clamp((f - 268) / 26, 0, 1);
      ctx.save(); ctx.translate(p[0] + side * 14, p[1] - 26); ctx.rotate(0.2 * side);
      trqFill(ctx, [[-14, -18 + 36 * k], [14, -18 + 36 * k], [14, 18], [-14, 18]], '#efe8d4', TRQ_INK, 1.2);
      ctx.restore();
      if (f % 2 === 0) trqTongues(p[0] + side * 14, p[1] - 26 + 36 * k - 18, 1);
    }
    void A;
  },
};

// o palco escurece por trás dos corpos: desde o 20 (o cigarro no chão) e mais no 170 (âmbar escuro); só o giz, os credores
// e os dois ficam acesos
FXD.trqXEscuro = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    if (!trqCineOn(env.M)) { e.life = age; return; }
    const f = trqCineF(env), k = (clamp((f - 20) / 20, 0, 1) * 0.6 + clamp((f - 170) / 12, 0, 1) * 0.18) * (1 - clamp((f - 284) / 16, 0, 1));
    if (k < 0.01) return;
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#1c0d04'; ctx.fillRect(e.vx - 3000, -2400, 6000, 2600); ctx.restore();
  },
};
// a vinheta escura nas bordas da tela, também desde o 20 (por cima de tudo, só nas bordas)
FXD.trqXVinheta = {
  layer: 'screen', life: 6,
  draw(ctx, e, age, env) {
    if (!trqCineOn(env.M)) { e.life = age; return; }
    const f = trqCineF(env), k = clamp((f - 20) / 20, 0, 1) * (1 - clamp((f - 284) / 16, 0, 1));
    if (k < 0.01) return;
    const V = (env && env.V) || Display.view, cx = V.x + V.w / 2, cy = V.y + V.h * 0.55, g = ctx.createRadialGradient(cx, cy, V.h * 0.35, cx, cy, V.w * 0.62);
    g.addColorStop(0, 'rgba(14,7,2,0)'); g.addColorStop(1, `rgba(14,7,2,${0.8 * k})`);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h); ctx.restore();
  },
};

Object.assign(FXP.hitTypes, {
  trqAperto: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1, 1); trqChalk(x, y, 12, 300); Effects.spawn('ring', { p: [x, y], r0: 8, r1: 90, w: 4, color: TRQ_CHALK_RGB, life: 0.3 }); },
  trqXGarra: (x, y, dir, big, dmg) => { FXP.hitTypes.trqGarra(x, y, dir, big, dmg); },
  trqXLivro: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.3, 1); Particles.burst(PT.DEBRIS, x, y, 8, { spread: 360, speed: 300, size: 3, life: 0.6, drag: 1, grav: 900, rgb: [239, 232, 212] }); sparks(x, y, 6, [217, 166, 64], dir, 300, 160); },
  trqXBocas: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.2, 1); trqEmbers(x, y, 14, 380); },
  trqXCinza: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.3, 2); Particles.burst(PT.DUST, x, y, 18, { spread: 360, speed: 360, size: 6, life: 1, drag: 1.6, grav: 200, alpha: 0.8, rgb: [201, 196, 187] }); },
  trqXAgarra: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1.4, 2); trqEmbers(x, y, 10, 260); Particles.burst(PT.DUST, x, y, 10, { spread: 360, speed: 200, size: 5, life: 0.8, drag: 1.6, alpha: 0.7, rgb: [201, 196, 187] }); },
  trqXFinalHit: (x, y, dir, big, dmg) => {
    trqHitCore(x, y, dir, dmg, 2, 2); trqChalk(x, y, 24, 640); trqEmbers(x, -10, 20, 520);
    Effects.spawn('ring', { p: [x, -4], r0: 30, r1: 420, squash: 0.2, w: 10, color: TRQ_CHALK_RGB, life: 0.55 });
    Decals.crack(x, 120, 10, 5);
    if (trqK4()) { Kairos.impactFrame(3, { ink: [21, 17, 12], paper: [243, 210, 123] }); Kairos.wave(x, -60, { amp: 42, r: 760, life: 0.8 }); Kairos.debris('rock', x, -10, 10, { speed: 640, spread: 140, dir: -90, size: 9, life: 1.4 }); }
  },
});

Object.assign(FXP.events, {
  trqXSetup(e, G) {
    Effects.spawn('trqXScene', { av: G.views[e.slot], dv: G.views[e.target], vx: e.vx, life: 6 }); Effects.spawn('trqXEscuro', { vx: e.vx, life: 6 }); Effects.spawn('trqXVinheta', { life: 6 });
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.6);
  },
  trqXBonus(e) {
    Effects.spawn('popText', { p: [e.px, e.py - 90], text: '+' + e.dmg + ' · ' + e.n + (e.n === 1 ? ' FRASE' : ' FRASES'), color: TRQ_CHALK_RGB, size: 26, life: 1 });
    trqChalk(e.px, e.py, 12, 380);
  },
});

Object.assign(Supreme.extra, {
  // o aperto de mão: a palma do rival brilha em giz
  trqXAperto(e, G, A, D, av, dv) { if (dv && dv.S) { trqChalk(dv.S.hF[0], dv.S.hF[1], 10, 200); Effects.spawn('ring', { p: dv.S.hF.slice(), r0: 4, r1: 40, w: 3, color: TRQ_CHALK_RGB, life: 0.4 }); } Sound.sfx('trqAperto', 0.9); },
  // o cigarro jogado no chão: a brasa risca os três círculos
  trqXGiz(e, G, A) { Sound.sfx('trqGiz', 1); Sound.sfx('trqBituca', 0.6); trqEmbers(A.x + A.face * 40, -6, 6, 160); },
  // os três sobem e apontam; o recibo na mão de cada um (três raspadas de pena)
  trqXTres(e, G, A, D) { Sound.sfx('trqFantasma', 1, { pitch: 0.6 }); Sound.sfx('trqXPena', 0.8); Camera.shake(6, 0.4); if (typeof Kairos !== 'undefined') Kairos.light(D.x, -100, [255, 106, 26], 500, 1.2, 0.6); },
  // o caderninho: quem assinou foi o rival
  trqXCaderno() { Sound.sfx('trqCaneta', 1); Sound.sfx('trqTampa', 0.4); },
  // os três se viram e brigam entre si
  trqXBriga() { Sound.sfx('trqXBocas', 0.8); },
  // ele acende outro: a tampa estala e o palco vira âmbar quente e escuro, em cor cheia
  trqXIsqueiro(e, G, A, D, av) {
    Sound.sfx('trqTampa', 1); Sound.sfx('trqAcende', 0.9);
    if (av && av.extra) av.extra.drag();
    if (typeof Kairos !== 'undefined') { Kairos.grade({ sat: 1.05, tint: [0.98, 0.8, 0.56], contrast: 1.16 }, 2.4, 0.8); Kairos.light(A.x, A.y - 160, [255, 170, 80], 360, 2, 0.8); }
  },
  // as pazes: os três agarram o rival juntos
  trqXLetra(e, G, A, D) { Sound.sfx('trqXAgarra', 1); Camera.shake(8, 0.3); void D; },
  // para dentro dos círculos: o chão fecha com um baque
  trqXFinal(e, G, A, D) { Sound.sfx('trqXFinal', 1); Camera.shake(14, 0.5); if (typeof Kairos !== 'undefined') Kairos.shot('slam', { dir: A.face }); void D; },
  // a página arrancada queima no isqueiro; os fantasmas olham
  trqXQueima(e, G, A, D, av) { Sound.sfx('trqXQueima', 0.9); if (av && av.extra) av.extra.ghostA = 1; },
});
