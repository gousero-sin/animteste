// Aparelho do Velho do Jarro: tudo o que tem física pendurado no corpo e a cabaça. Barba e bigode em fios (PhysRope) que balançam
// e chicoteiam nos golpes, a ponta da sobrancelha que cai, as fitas do coque, as pontas da faixa. A cabaça é um corpo à parte: no
// cinto ela pende de um cordão curto e balança como pêndulo; na mão ela vai à boca; girando ou arremessada, o cordão sai da mão e
// estica até ela (o comprimento do cordão acompanha a distância, a física dá a curva e o chicote). Ao trocar de lugar, a cabaça
// viaja até o novo ponto em vez de aparecer lá.
// O cambaleio também mora aqui: uma camada só de desenho por cima da pose, no mesmo ciclo de 56 quadros da simulação (jarSwayPhase),
// então o corpo se inclina para trás exatamente quando o golpe alto passa por cima. Só apresentação.
'use strict';

const JAR_BEARD = [[36, 5, 1500], [26, 4, 1500], [22, 4, 1500]];   // comprimento, pontos e gravidade de cada fio da barba
const JAR_STACHE = [[26, 4, 1300], [20, 4, 1300]];
const JAR_SWAY_AMP = [0.08, 1, 1.35, 1.7];
const JAR_GOURD_R = 12.5;                                         // raio do bojo de baixo (o de cima é 0,62 disso)
const JAR_BLEND_N = 9;                                            // quadros da viagem da cabaça entre um lugar e outro
const JAR_INK = '#2b160a';

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function jarFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const jarBodyAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function jarHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto da cabeça em unidades do raio: lx para a frente do rosto, ly para cima
function jarHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k + H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k + H.uy * ly * hr];
}
// a fase do cambaleio vista pelo desenho: na luta, o quadro da partida; na seleção, o relógio da vista
function jarViewPhase(view, F) {
  const M = typeof G !== 'undefined' && G && G.M;
  if (F.jarDrunk !== undefined && M) return jarSwayPhase(M.frame, F.slot);
  return (view.t + (F.slot || 0) * 23) % JAR_SWAY_LEN;
}
const jarViewDrunk = F => (F.jarDrunk === undefined ? 42 : F.jarDrunk);

// cambaleio: inclina para trás na janela da esquiva e balança torto no resto do ciclo. Nada disso entra nas caixas de golpe
function jarSwayLayer(view, F, tgt) {
  const d = jarViewDrunk(F), band = jarBandOf(d), amp = JAR_SWAY_AMP[band];
  const free = JAR_SWAY_ST.has(F.st) || F.st === 'block';
  const u = jarViewPhase(view, F), win = JAR_SWAY_WIN[band] || 16;
  if (free) {
    if (band > 0 && u < win) {
      const b = Math.sin(Math.PI * u / win);
      tgt[PX.ln] -= 24 * b * amp; tgt[PX['hip.0']] -= 13 * b * amp; tgt[PX.hd] -= 16 * b * amp;
      tgt[PX['hF.1']] -= 10 * b * amp; tgt[PX['hB.0']] -= 10 * b * amp;
      tgt[PX['fF.1']] = Math.min(tgt[PX['fF.1']], -8 * b * amp);
    } else {
      const v = (u - win) / (JAR_SWAY_LEN - win), w = Math.sin(TAU * v);
      tgt[PX.ln] += (6 + 4 * band) * w * amp; tgt[PX['hip.0']] += 7 * Math.sin(TAU * v + 1) * amp;
      tgt[PX.hd] += 9 * Math.sin(TAU * v + 2) * amp; tgt[PX['hF.0']] += 5 * w * amp;
    }
    return;
  }
  // bêbado: até os golpes saem tortos (só o desenho)
  if (F.st === 'attack' && band >= 2) {
    const w = Math.sin(view.t * 0.21 + (F.mvAt || 0));
    tgt[PX.ln] += 4 * (band - 1) * w; tgt[PX.hd] += 7 * (band - 1) * w;
  }
}

function jarAttach(view) {
  const ex = {
    F: null, S: null, t: 0, drunk: 30, band: 1, hic: 0, recoilT: 0,
    beard: JAR_BEARD.map(([len, n, g]) => new PhysRope(n, len, { grav: g, damp: 0.8 })),
    stache: JAR_STACHE.map(([len, n, g]) => new PhysRope(n, len, { grav: g, damp: 0.8 })),
    brow: new PhysRope(3, 12, { grav: 520, damp: 0.85 }),
    knot: [new PhysRope(5, 30, { grav: 1100, damp: 0.95 }), new PhysRope(4, 22, { grav: 1100, damp: 0.95 })],
    sash: [new PhysRope(5, 46, { grav: 1700, damp: 0.96 }), new PhysRope(5, 36, { grav: 1700, damp: 0.96 })],
    tassel: new PhysRope(4, 18, { grav: 1500, damp: 0.95 }),
    hang: new PhysRope(5, 34, { grav: 1700, damp: 0.975 }),
    cord: new PhysRope(10, 140, { grav: 700, damp: 0.72 }),
    // a cabaça: onde está, para onde aponta o gargalo, em que modo e de onde veio na última troca
    g: { x: 0, y: 0, a: -Math.PI / 2, mode: 'belt', from: null, blend: 0, cordOn: false },
  };
  // o cambaleio entra por cima do alvo da pose, antes do misturador
  const baseTarget = view.animTarget.bind(view);
  view.animTarget = (F, tgt) => { baseTarget(F, tgt); jarSwayLayer(view, F, tgt); };

  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    const Fr = jarFrame(S), H = jarHeadFrame(S), s = S.R.s, f = Fr.f, tw = S.R.tw;
    ex.drunk += (jarViewDrunk(F) - ex.drunk) * 0.08;
    ex.band = jarBandOf(ex.drunk);
    ex.hic = Math.max(0, ex.hic - 0.06);
    ex.recoilT = Math.max(0, ex.recoilT - 1);
    // barba, bigode e sobrancelha: presos ao rosto, os fios caem e balançam com a cabeça
    // os fios saem das pontas do tufo da barba e do bigode (o tufo é rígido, desenhado com a cabeça)
    const chin = [[0.62, -1.42], [0.5, -1.2], [0.74, -1.24]];
    ex.beard.forEach((r, i) => r.step(jarHeadPt(S, H, chin[i][0], chin[i][1]), null, live));
    ex.stache[0].step(jarHeadPt(S, H, 0.74, -0.86), null, live);
    ex.stache[1].step(jarHeadPt(S, H, 0.62, -0.8), null, live);
    ex.brow.step(jarHeadPt(S, H, 0.92, 0.3), null, live);
    if (live) {
      // a barba é fina e leve: um pouco de vento contrário ao passo e uma ondulação lenta
      const tm = ex.t / 60, spd = clamp(-F.vx * f / 900, -1, 1);
      for (const r of ex.beard.concat(ex.stache)) {
        const P = r.pts, n = P.length;
        for (let k = 2; k < n; k++) { const v = k / n; P[k][0] += (spd * 0.12 * f + Math.sin(tm * 2.1 + k * 0.6) * 0.03) * v; }
      }
    }
    // coque e fitas, pontas da faixa
    const bun = jarHeadPt(S, H, -0.18, 1.08);
    ex.knot[0].step(bun, null, live); ex.knot[1].step([bun[0] - f * 2, bun[1] + 1], null, live);
    const knotPt = jarBodyAt(S, Fr, 4 * s, tw * 0.62 * Math.max(0.5, Fr.fa));
    ex.sash[0].step(knotPt, null, live); ex.sash[1].step([knotPt[0] - f * 3, knotPt[1] + 2], null, live);
    jarGourdStep(ex, F, T, S, Fr, live);
  };
  ex.hit = (e, dmg) => {
    const m = 300 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of ex.beard.concat(ex.stache, ex.knot, ex.sash)) r.kick(e.px, e.py, d * m, -m * 0.5, 240);
    ex.brow.kick(e.px, e.py, d * m * 0.6, -m * 0.4, 200);
    ex.hang.kick(e.px, e.py, d * m, -m * 0.6, 260);
    ex.cord.kick(e.px, e.py, d * m, -m * 0.4, 260);
    ex.tassel.kick(e.px, e.py, d * m, -m * 0.4, 200);
    ex.hic = 1;
  };
  ex.recoil = () => { ex.recoilT = 6; };
  return ex;
}

// a cabaça: decide onde ela está (cinto, mão, girando no cordão, voando) e move o cordão
function jarGourdStep(ex, F, T, S, Fr, live) {
  const g = ex.g, s = S.R.s, f = Fr.f, shape = Math.round(S.P[PX.aux]), back = Math.round(S.P[PX.nk]);
  const belt = jarBodyAt(S, Fr, 2 * s, S.R.tw * 0.66 * Math.max(0.5, Fr.fa));
  const M = typeof G !== 'undefined' && G && G.M;
  const flying = F.jarDrunk !== undefined && M ? M.projectiles.find(P => !P.dead && P.owner === F.slot && P.type === 'jarGourd') : null;
  let mode = 'belt', tx = 0, ty = 0, ta = 0, hand = null;
  if (flying) { mode = 'flight'; tx = flying.x; ty = flying.y; hand = S.hF; }
  else if (shape === 4 && T.sigil) {
    // a pose diz onde a cabaça fica em relação à mão; a mão é a do corpo físico
    mode = 'swing'; hand = S.hF; tx = S.hF[0] + T.sigil[0] - T.hF[0]; ty = S.hF[1] + T.sigil[1] - T.hF[1];
  }
  else if (shape === 3 || back === 3) {
    mode = 'hand'; hand = shape === 3 ? S.hF : S.hB;
    const el = shape === 3 ? S.eF : S.eB, a = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
    // perto da boca o gargalo aponta para os lábios; longe, para cima, segura em pé
    const mouth = jarHeadPt(S, jarHeadFrame(S), 0.9, -0.5), dm = Math.hypot(mouth[0] - hand[0], mouth[1] - hand[1]);
    ta = dm < 64 * s ? Math.atan2(mouth[1] - hand[1], mouth[0] - hand[0]) : -Math.PI / 2 + f * 0.25;
    // o bojo fica do lado oposto ao gargalo, a mão segura o pescoço
    tx = hand[0] - Math.cos(ta) * 15 * s + Math.cos(a) * 3; ty = hand[1] - Math.sin(ta) * 15 * s + Math.sin(a) * 3;
  }
  if (mode !== g.mode) { g.from = [g.x, g.y, g.a]; g.blend = JAR_BLEND_N; g.mode = mode; }
  // cordão curto do cinto: na mão ele estica até o gargalo (folgado), no cinto ele carrega a cabaça
  if (mode === 'belt') {
    ex.hang.seg = 34 * s / (ex.hang.n - 1);
    ex.hang.step(belt, null, live);
    const P = ex.hang.pts, end = P[P.length - 1], pre = P[P.length - 2];
    tx = end[0]; ty = end[1] + 14 * s; ta = Math.atan2(pre[1] - end[1], pre[0] - end[0]);
  } else if (mode === 'hand') {
    const neck = [tx + Math.cos(ta) * 15 * s, ty + Math.sin(ta) * 15 * s];
    ex.hang.seg = Math.max(34 * s, Math.hypot(neck[0] - belt[0], neck[1] - belt[1]) * 1.07) / (ex.hang.n - 1);
    ex.hang.step(belt, neck, live);
  } else {
    // girando ou voando: o gargalo aponta para a mão, e o cordão tem o tamanho da distância (com folga pequena)
    ta = Math.atan2(hand[1] - ty, hand[0] - tx);
    ex.hang.seg = 34 * s / (ex.hang.n - 1);
    ex.hang.step(belt, null, live);
  }
  if (g.blend > 0 && g.from) {
    const u = Ease.io(1 - g.blend / JAR_BLEND_N);
    g.x = lerp(g.from[0], tx, u); g.y = lerp(g.from[1], ty, u);
    g.a = g.from[2] + wrapRad(ta - g.from[2]) * u;
    if (live) g.blend--;
  } else { g.x = tx; g.y = ty; g.a = ta; }
  g.cordOn = mode === 'swing' || mode === 'flight';
  if (g.cordOn) {
    const neck = [g.x + Math.cos(g.a) * 15 * s, g.y + Math.sin(g.a) * 15 * s];
    const L = Math.hypot(neck[0] - hand[0], neck[1] - hand[1]);
    ex.cord.seg = Math.max(8, L * 1.06) / (ex.cord.n - 1);
    ex.cord.step(hand, neck, live);
  }
  // a borla presa na cintura da cabaça
  const waist = [g.x + Math.cos(g.a) * 4 * s, g.y + Math.sin(g.a) * 4 * s];
  ex.tassel.step(waist, null, live);
  void f;
}
const wrapRad = a => { let r = (a + Math.PI) % TAU; if (r < 0) r += TAU; return r - Math.PI; };

// ---------- a cabaça desenhada ----------
// dois bojos, a cintura amarrada com cordão vermelho, a rolha, o verniz gasto. `a` = direção do gargalo
function jarDrawGourd(ctx, x, y, a, s, look, k = 1, glow = 0) {
  const C = look.gourd, R = JAR_GOURD_R * s * k, r = R * 0.62;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);   // no espaço local, o gargalo aponta para -y
  const big = [0, R * 0.25], small = [0, -R * 1.05], neckY = -R * 1.72;
  // contorno de tinta dos dois bojos juntos
  ctx.fillStyle = C.line;
  circle(ctx, big[0], big[1], R + 2.4); ctx.fill(); circle(ctx, small[0], small[1], r + 2.4); ctx.fill();
  ctx.fillRect(-r * 0.42 - 2.4, neckY, r * 0.84 + 4.8, -neckY + small[1]);
  // corpo
  ctx.fillStyle = C.base;
  circle(ctx, big[0], big[1], R); ctx.fill(); circle(ctx, small[0], small[1], r); ctx.fill();
  ctx.fillRect(-r * 0.42, neckY + 1, r * 0.84, -neckY + small[1]);
  // sombra do lado de baixo e veios de madeira seca
  ctx.fillStyle = C.shade;
  ctx.beginPath(); ctx.arc(big[0], big[1], R * 0.96, -0.2, Math.PI * 0.9); ctx.quadraticCurveTo(-R * 0.1, R * 0.6, R * 0.94, big[1] - R * 0.1); ctx.fill();
  ctx.beginPath(); ctx.arc(small[0], small[1], r * 0.94, -0.1, Math.PI * 0.8); ctx.quadraticCurveTo(0, small[1] + r * 0.4, r * 0.9, small[1]); ctx.fill();
  ctx.strokeStyle = 'rgba(58,28,6,0.35)'; ctx.lineWidth = 1;
  for (const dx of [-0.45, 0.1, 0.55]) { ctx.beginPath(); ctx.ellipse(big[0] + dx * R * 0.4, big[1], R * 0.18, R * 0.86, 0, -1.2, 1.2); ctx.stroke(); }
  // verniz: o brilho grande e o pequeno, mais forte quando ela gira (glow)
  ctx.fillStyle = C.hi;
  ctx.beginPath(); ctx.ellipse(-R * 0.36, big[1] - R * 0.34, R * 0.3, R * 0.5, -0.4, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-r * 0.34, small[1] - r * 0.3, r * 0.24, r * 0.4, -0.4, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,248,226,' + (0.55 + glow * 0.4) + ')';
  ctx.beginPath(); ctx.ellipse(-R * 0.46, big[1] - R * 0.5, R * 0.1, R * 0.18, -0.4, 0, TAU); ctx.fill();
  // cintura amarrada: três voltas de cordão vermelho
  const wy = (big[1] - R * 0.82 + small[1] + r * 0.7) / 2;
  ctx.strokeStyle = C.line; ctx.lineWidth = 6.4 * s * k; ctx.lineCap = 'round';
  poly(ctx, [[-r * 0.66, wy], [r * 0.66, wy]]); ctx.stroke();
  ctx.strokeStyle = C.cord; ctx.lineWidth = 4.4 * s * k;
  poly(ctx, [[-r * 0.62, wy], [r * 0.62, wy]]); ctx.stroke();
  ctx.strokeStyle = C.cordDark; ctx.lineWidth = 1.1;
  for (let i = -2; i <= 2; i++) { poly(ctx, [[i * r * 0.24 - 1.6, wy - 2], [i * r * 0.24 + 1.6, wy + 2]]); ctx.stroke(); }
  // rolha
  ctx.fillStyle = C.cork; ctx.strokeStyle = C.line; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(-r * 0.5, neckY - 6 * s * k, r * 1.0, 7 * s * k, 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// o cordão: vermelho trançado com contorno
function jarDrawCord(ctx, pts, look, w = 3.2) {
  if (pts.length < 2) return;
  const C = look.gourd, P = catmullPts(pts.map(p => [p[0], p[1]]), 2);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = C.line; ctx.lineWidth = w + 2.2; poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = C.cord; ctx.lineWidth = w; poly(ctx, P); ctx.stroke();
  // a trança: tracinhos alternados
  ctx.strokeStyle = C.cordDark; ctx.lineWidth = 1;
  for (let i = 1; i < P.length - 1; i += 2) {
    const a = P[i - 1], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w * 0.5, ny = dx / L * w * 0.5;
    poly(ctx, [[P[i][0] - nx - dx / L * 1.5, P[i][1] - ny - dy / L * 1.5], [P[i][0] + nx + dx / L * 1.5, P[i][1] + ny + dy / L * 1.5]]); ctx.stroke();
  }
}
function jarDrawTassel(ctx, rope, look, s) {
  if (!rope.ready) return;
  const C = look.gourd, P = rope.pts;
  ctx.strokeStyle = C.line; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  poly(ctx, P.map(p => [p[0], p[1]])); ctx.stroke();
  ctx.strokeStyle = C.tassel; ctx.lineWidth = 1.4; poly(ctx, P.map(p => [p[0], p[1]])); ctx.stroke();
  const end = P[P.length - 1], pre = P[P.length - 2], a = Math.atan2(end[1] - pre[1], end[0] - pre[0]);
  ctx.save(); ctx.translate(end[0], end[1]); ctx.rotate(a - Math.PI / 2);
  ctx.fillStyle = C.line; ctx.beginPath(); ctx.moveTo(-3.6 * s, -1); ctx.lineTo(3.6 * s, -1); ctx.lineTo(4.6 * s, 11 * s); ctx.lineTo(-4.6 * s, 11 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.tassel; ctx.beginPath(); ctx.moveTo(-2.4 * s, 0); ctx.lineTo(2.4 * s, 0); ctx.lineTo(3.4 * s, 9.6 * s); ctx.lineTo(-3.4 * s, 9.6 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.line; ctx.fillRect(-2.8 * s, 1.4 * s, 5.6 * s, 1.6 * s);
  ctx.restore();
}
// fio de cabelo branco: afina até a ponta, com contorno cinza
function jarDrawStrand(ctx, rope, w, look, tip = 0.6) {
  if (!rope.ready) return;
  const P = catmullPts(rope.pts.map(p => [p[0], p[1]]), 2), Hc = look.hair;
  ctx.fillStyle = Hc.line; taper(ctx, P, w + 2, tip + 0.6); ctx.fill();
  ctx.fillStyle = Hc.base; taper(ctx, P, w, tip); ctx.fill();
  ctx.fillStyle = Hc.shade; taper(ctx, P.slice(Math.floor(P.length * 0.3)), w * 0.3, 0.2); ctx.fill();
}
