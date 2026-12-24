// Qiu: os efeitos dos golpes (mvfx). Cada golpe deixa no ar o rastro de pincel do membro que bate: a vista grava a
// ponta do membro quadro a quadro enquanto o golpe está ativo e desenha um traço de tinta afinado, com o caráter da
// família (marfim: traço fino com o ponto da pedra no fim; laca: traço grosso e lustroso; seda: faixa larga de linho;
// neve: rente ao chão com poeira; cedro: traço curto e seco com lascas; cobre: fio que brilha). Como o traço segue o
// corpo real, os 49 golpes desenham 49 rastros diferentes. O preparo (wqiGather) abre a tampa e faz a pedra aparecer
// entre os dedos; as sequências fluidas imprimem no piso as marcas da partida (wqiComboPrint), ligadas por linhas.
'use strict';

Object.assign(MVFX_SFX, {
  wqiGather: ['wqiGather', 0.22], wqiSwipe: ['wqiSwipe', 0.3], wqiSetPalm: ['wqiGather', 0.4], wqiSetThrow: ['wqiSwipe', 0.5],
  wqiXSeal: ['wqiLid', 0.7], wqiComboPrint: ['wqiStep', 0.5],
});

const WQI_BRUSH = {
  ivory: { w: 7, ink: '#111923', edge: '243,227,196', dot: true },
  lacquer: { w: 13, ink: '#0e1321', edge: '200,215,235' },
  silk: { w: 18, ink: '#304d68', edge: '243,227,196', ribbon: true },
  snow: { w: 11, ink: '#5b6d80', edge: '236,240,244', snow: true },
  cedar: { w: 9, ink: '#5a3220', edge: '213,144,83' },
  copper: { w: 10, ink: '#8e4d2e', edge: '249,210,151', glint: true },
};
// a família do golpe atual, lida da ficha do golpe
function wqiFxFamily(F) {
  const mv = F.mv && CHARS[F.char].moves[F.mv], fx = mv && mv.hits && mv.hits[0] && mv.hits[0].fx;
  return { wqiIvory: 'ivory', wqiLacquer: 'lacquer', wqiSilk: 'silk', wqiSnow: 'snow', wqiCedar: 'cedar', wqiCopper: 'copper', wqiCapture: 'copper' }[fx] || 'ivory';
}
// o membro que bate: a ponta (mão ou pé) mais adiante no sentido do golpe, contando a altura dos chutes
function wqiFxLimb(F, S) {
  const cand = [['hF', S.hF], ['hB', S.hB], ['fF', S.fF], ['fB', S.fB]];
  let best = cand[0], score = -1e9;
  for (const c of cand) {
    const fwd = (c[1][0] - S.hip[0]) * F.face, lift = c[0][0] === 'f' ? -c[1][1] * 0.6 - 30 : 0;
    if (fwd + lift > score) { score = fwd + lift; best = c; }
  }
  return best[0];
}

// o traço de pincel que segue o membro
FXD.wqiBrush = {
  layer: 'front', life: 0.34,
  // o segundo argumento é a idade do efeito (Effects.step passa t - t0)
  step(e, age, env) {
    const v = e.view;
    if (!v || !v.S) return;
    const p = v.S[e.limb];
    if (p && (e.pts.length < 2 || age < e.grow)) e.pts.push([p[0], p[1]]);
    void env;
  },
  draw(ctx, e, age) {
    const pts = e.pts;
    if (pts.length < 2) return;
    const st = WQI_BRUSH[e.family] || WQI_BRUSH.ivory, k = age / e.life;
    const path = catmullPts(pts.length > 2 ? pts : [pts[0], pts[1]], 3);
    ctx.globalAlpha = (1 - k) * (1 - k * 0.3);
    // o contorno claro e o miolo de tinta, afinando no começo (o pincel que encosta) e no fim
    const tail = Math.min(path.length - 1, Math.floor(path.length * Math.min(1, k * 1.4)));
    const show = path.slice(tail);
    if (show.length < 2) return;
    const W = st.w * (1 - k * 0.5);
    ctx.fillStyle = `rgba(${st.edge},0.85)`; taper(ctx, show, W * 0.35, W + 4); ctx.fill();
    ctx.fillStyle = st.ink; taper(ctx, show, W * 0.2, W); ctx.fill();
    if (st.ribbon) { ctx.fillStyle = 'rgba(243,227,196,0.7)'; taper(ctx, show, 1, W * 0.35); ctx.fill(); }
    if (st.glint) {
      ctx.strokeStyle = `rgba(249,210,151,${1 - k})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      poly(ctx, show); ctx.stroke();
    }
    const end = show[show.length - 1];
    if (st.dot && k < 0.6) wqiStone(ctx, end[0], end[1], 4.5, e.slot, 0.85, 1 - k / 0.6);
  },
};
// as marcas da partida no piso: cada batida da sequência fluida deixa um ponto e a linha até o anterior
FXD.wqiPrint = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const k = age / e.life, a = k < 0.12 ? k / 0.12 : k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.globalAlpha = a * 0.85;
    if (e.prev !== undefined) {
      ctx.strokeStyle = 'rgba(17,25,35,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(e.prev, -3); ctx.lineTo(e.x, -3); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(213,144,83,0.9)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(e.x, -14); ctx.lineTo(e.x, 6); ctx.stroke();
    wqiStone(ctx, e.x, -4, 6 + e.beat * 1.5, e.slot, 0.38);
  },
};
// a pedra lançada pela Jogada Distante: arco do punho ao ponto do piso
FXD.wqiThrowArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const k = Math.min(1, age / e.life), x = lerp(e.a[0], e.b, k), y = lerp(e.a[1], -6, k) - Math.sin(k * Math.PI) * 60;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(17,25,35,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.moveTo(e.a[0], e.a[1]);
    for (let i = 1; i <= 10; i++) { const u = k * i / 10; ctx.lineTo(lerp(e.a[0], e.b, u), lerp(e.a[1], -6, u) - Math.sin(u * Math.PI) * 60); }
    ctx.stroke(); ctx.setLineDash([]);
    wqiStone(ctx, x, y, 7, e.slot, 0.85);
  },
};
// o selo do supremo: o carimbo vermelho com a grade de três por três
FXD.wqiSeal = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), s = 26 * (1.4 - Ease.o(Math.min(1, k * 4)) * 0.4);
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    ctx.fillStyle = '#b94c3f'; ctx.fillRect(x - s, y - s, s * 2, s * 2);
    ctx.strokeStyle = '#fff5d9'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(x - s * 0.7, y + i * s * 0.45); ctx.lineTo(x + s * 0.7, y + i * s * 0.45);
      ctx.moveTo(x + i * s * 0.45, y - s * 0.7); ctx.lineTo(x + i * s * 0.45, y + s * 0.7); ctx.stroke();
    }
    ctx.fillStyle = '#fff5d9'; circle(ctx, x, y, 3.4); ctx.fill();
    ctx.strokeStyle = '#111923'; ctx.lineWidth = 2; ctx.strokeRect(x - s, y - s, s * 2, s * 2);
  },
};

function wqiFxBrush(F, view, grow = 0.14) {
  const S = view.S;
  if (!S) return;
  const limb = wqiFxLimb(F, S), family = wqiFxFamily(F);
  Effects.spawn('wqiBrush', { view, limb, family, slot: F.slot, pts: [S[limb].slice()], grow, life: family === 'silk' ? 0.4 : 0.32 });
  const p = S[limb];
  if (family === 'snow' || p[1] > -30) Particles.burst(PT.DUST, p[0], -4, 4, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 180, size: 9, life: 0.4, alpha: 0.4, grow: 1.5, drag: 3.5, rgb: [236, 240, 244] });
  if (family === 'cedar') Particles.burst(PT.DUST, p[0], p[1], 2, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 140, size: 6, life: 0.3, alpha: 0.4, grow: 1.2, drag: 4, rgb: [196, 122, 69] });
}

Object.assign(FXP.moves, {
  // o preparo: a tampa da tigela sobe e a pedra aparece entre os dedos (pontinho de tinta que se junta)
  wqiGather(F, view) {
    const ex = view.extra;
    if (ex) { ex.lid.velocity += 0.16; ex.sleeveHang.velocity -= F.face * 0.05; }
    const h = view.S && view.S.hF;
    if (h) Effects.spawn('charge', { follow: () => view.S.hF, life: 0.16, r: 34, n: 6, color: '17,25,35' });
  },
  wqiSwipe(F, view) { wqiFxBrush(F, view); },
  // a palma assenta a pedra: o pó do pé de apoio e o anel do ponto
  wqiSetPalm(F, view) {
    const S = view.S;
    if (!S) return;
    Particles.burst(PT.DUST, F.x - F.face * 20, -4, 4, { dir: -90, spread: 140, speed: 120, size: 9, life: 0.4, alpha: 0.35, grow: 1.4, drag: 3.5, rgb: [236, 240, 244] });
    Effects.spawn('wqiCross', { p: [S.hF[0], S.hF[1]], r: 22, life: 0.18 });
  },
  // a pedra sai da mão em arco até o ponto distante
  wqiSetThrow(F, view) {
    const S = view.S;
    if (!S) return;
    const b = clamp(F.x + WQI_PLACEMENT.SF * F.face, -ARENA.half + ARENA.wallPad + WQI_RADIUS, ARENA.half - ARENA.wallPad - WQI_RADIUS);
    Effects.spawn('wqiThrowArc', { a: S.hF.slice(), b, slot: F.slot, life: 0.18 });
    wqiFxBrush(F, view, 0.05);
  },
  // o supremo começa: o selo do tabuleiro carimba o ar na frente do peito
  wqiXSeal(F, view) {
    const S = view.S;
    if (!S) return;
    Effects.spawn('wqiSeal', { p: [S.neck[0] + F.face * 50, S.neck[1] - 10], life: 0.5 });
    if (view.extra) view.extra.lid.velocity += 0.3;
    Camera.shake(4, 0.12);
  },
  // a batida da sequência fluida: um ponto no piso ligado ao ponto anterior
  wqiComboPrint(F, view) {
    const ex = view.extra || {}, S = view.S;
    if (!S) return;
    const now = F.mvAt || 0, same = ex.printAt === now;
    const beat = same ? Math.min(2, (ex.printBeat || 0) + 1) : 0;
    const x = S[wqiFxLimb(F, S)][0];
    Effects.spawn('wqiPrint', { x, prev: same ? ex.printX : undefined, beat, slot: F.slot, life: 1.4 });
    ex.printAt = now; ex.printBeat = beat; ex.printX = x;
    wqiFxBrush(F, view);
    if (beat === 2) Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 90, w: 4, squash: 0.25, color: '213,144,83', life: 0.3 });
  },
  // locomoção: o segundo pulo pisa num ponto invisível (pedra-fantasma), o pouso assenta a túnica
  'jump.weiqi'(F, view, e) {
    const ex = view.extra;
    if (ex) { for (const p of ex.robe) p.springs[0].velocity += F.face * 0.25; ex.sleeveHang.velocity += 0.3; ex.swing.velocity += 0.2; }
    if (e && e.n >= 2) {
      const S = view.S, foot = S ? (S.fF[1] > S.fB[1] ? S.fF : S.fB) : [F.x, F.y];
      Effects.spawn('wqiStonePop', { p: [foot[0], foot[1] + 4], vx: 0, vy: 40, slot: F.slot, r: 9, life: 0.35, ground: false });
      Effects.spawn('ring', { p: [foot[0], foot[1] + 6], r0: 6, r1: 60, w: 3, squash: 0.3, color: '243,227,196', life: 0.26 });
      Sound.sfx('wqiAirStep', 0.6);
    }
  },
  'dash.weiqi'(F, view) { if (view.extra) view.extra.sleeveHang.velocity -= F.face * 0.3; Sound.sfx('wqiSwipe', 0.25); },
});
