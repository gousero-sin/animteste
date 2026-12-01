// Lança da Tempestade (motor 4.5): impactos, projéteis e os eventos da mecânica Céu e Terra.
// Linguagem: MADEIRA, COBRE E AR SECO no corpo a corpo (risco reto da ponta, varrida da haste, lasca e poeira); o RAIO
// é do céu — fita quebrada que afina, garfos, miolo branco, borda ouro e contorno de tinta (#140c2a), sempre descendo
// do alto da tela; a TERRA é uma crista baixa de luz que corre o piso levantando pedrisco. O rastro é só da ponta
// (look.smear: 0). Nada fica no palco: o sulco de luz some em 10 quadros; rachaduras e queimados (FXD.lncMarca, no
// lugar dos Decals, que ficam o round inteiro) esfriam e somem em menos de um segundo.
// Combos fluidos em fx/storm-combo.js; o supremo em fx/storm-cine.js. No fim do arquivo, o LEGADO EM USO por arquivos
// comuns (FXD.stmBolt e FXD.stmSky).
'use strict';

const lncK4 = () => typeof Kairos !== 'undefined';
const LNC_VITORIA_RAIO = 300;          // a vitória: o último raio cai longe, atrás dele, mas dentro da câmera
const LNC_INK = '#140c2a', LNC_OURO = '#f5d45a', LNC_OURO_HI = '#fff3b0', LNC_ROXO = '#7b52d6';
const LNC_OURO_ARR = [245, 212, 90], LNC_ROXO_ARR = [150, 120, 255], LNC_OURO_RGB = '245,212,90', LNC_ROXO_RGB = '150,120,255';

Object.assign(PROJ_SFX, { lncRaio: 'lncRaio', lncTerra: 'lncTerra' });
Object.assign(MVFX_SFX, {
  lncRiscoFx: ['lncEstoca', 0.3], lncHasteFx: ['lncHaste', 0.35], lncErgueFx: ['lncErica', 0.4], lncMalhoFx: ['lncHaste', 0.6], lncCravaFx: ['lncCrava', 0.8],
  lncContoFx: ['lncConto', 0.6], lncCeifaFx: ['lncHaste', 0.4], lncGiroFx: ['lncVara', 0.5], lncArrancaFx: ['lncSola', 0.7], lncChamaFx: ['lncChama', 0.9],
  lncVaraFx: ['lncVara', 0.8], lncDeslizaFx: ['lncSola', 0.35], lncPousoFx: ['lncCrava', 0.7], lncSulcoFx: ['lncArrasta', 0.4], lncXChama: ['lncChama', 1],
});
Object.assign(ELEMENT_SFX, { lncRaioHit: 'lncRaio', lncTerraHit: 'lncSalto', lncXHit: 'lncXFim' });

// ---------- peças ----------
// a fita do raio: afina da origem ao fim; contorno de tinta, borda ouro, miolo branco
function lncRaioForma(ctx, pts, w0, w1, a) {
  if (a <= 0.01 || pts.length < 2) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = LNC_INK; taper(ctx, pts, w0 + 5, w1 + 3.4); ctx.fill();
  ctx.fillStyle = LNC_OURO; taper(ctx, pts, w0, w1); ctx.fill();
  ctx.fillStyle = '#ffffff'; taper(ctx, pts, w0 * 0.42, Math.max(0.7, w1 * 0.36)); ctx.fill();
  ctx.restore();
}
// garfos: ramos curtos que saem dos joelhos do raio
function lncGarfos(ctx, pts, rr, n, w, a) {
  const A = pts[0], B = pts[pts.length - 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), base = Math.atan2(B[1] - A[1], B[0] - A[0]);
  for (let i = 0; i < n; i++) {
    const p = pts[Math.min(pts.length - 2, 1 + Math.floor(rr() * (pts.length - 2)))];
    const dir = base + (rr() < 0.5 ? -1 : 1) * (0.5 + rr() * 0.6), bl = L * (0.1 + rr() * 0.16);
    lncRaioForma(ctx, boltPath(p, [p[0] + Math.cos(dir) * bl, p[1] + Math.sin(dir) * bl], rr, bl * 0.26, 2), 2.8 * w, 0.8, a * 0.9);
  }
}
function lncHalo(ctx, x, y, R, a) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, `rgba(255,244,190,${0.7 * a})`); g.addColorStop(0.4, `rgba(${LNC_ROXO_RGB},${0.3 * a})`); g.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
  ctx.restore();
}
function lncEstrela(ctx, x, y, r, a, rot = 0.2) {
  if (a <= 0.01 || r < 0.5) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
  const pts = [];
  for (let i = 0; i < 8; i++) { const k = i % 2 ? 0.3 : 1, ang = i * Math.PI / 4; pts.push([Math.cos(ang) * r * k, Math.sin(ang) * r * k]); }
  poly(ctx, pts); ctx.closePath(); ctx.strokeStyle = LNC_INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = LNC_OURO; ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, 0, 0, r * 0.25); ctx.fill();
  ctx.restore();
}
// o alto da tela, no mundo (de onde todo raio vem)
function lncTopo(env) {
  const cam = env.cam, V = env.V || Display.view;
  return cam.y - V.h / 2 / cam.s - 60;
}
// o raio do céu até um ponto; `e.tail` continua o caminho depois dele (pela haste, até o chão)
function lncRaioDraw(ctx, e, age, env) {
  const b = fxPos(e, env), k = age / e.life, w = e.w || 1, g = Ease.o(Math.min(1, age / 0.05));
  const rr = rng(e.seed), a0 = [b[0] + (rr() - 0.5) * 150 * (e.reto ? 0.2 : 1), lncTopo(env)];
  const bb = [lerp(a0[0], b[0], g), lerp(a0[1], b[1], g)], alpha = (1 - k * k) * (0.78 + 0.22 * hash(env.frame + e.seed));
  const r2 = rng(e.seed + Math.floor(env.frame / 2) * 3);
  const pts = boltPath(a0, bb, r2, Math.hypot(bb[0] - a0[0], bb[1] - a0[1]) * 0.09, 5);
  lncHalo(ctx, b[0], b[1], 130 * w, alpha);
  lncRaioForma(ctx, pts, 7 * w, 12 * w, alpha);
  lncGarfos(ctx, pts, r2, e.garfos === undefined ? 4 : e.garfos, 1.5 * w, alpha);
  if (g < 1) return;
  if (e.tail) { const t = e.tail(env); if (t && t.length > 1) lncRaioForma(ctx, boltPath(t[0], t[t.length - 1], r2, 9, 3), 9 * w, 5 * w, alpha); }
  // a coroa de faíscas no ponto em que ele cai
  for (let i = 0; i < 5; i++) {
    const ang = -Math.PI * (0.1 + 0.8 * (i / 4)) + (r2() - 0.5) * 0.3, len = (30 + r2() * 34) * w * (1 - k * 0.6);
    lncRaioForma(ctx, boltPath(b, [b[0] + Math.cos(ang) * len, b[1] + Math.sin(ang) * len * 0.7], r2, len * 0.25, 2), 3.2 * w, 0.8, alpha * 0.9);
  }
  lncEstrela(ctx, b[0], b[1] - 3, 22 * w * (1 - k * 0.4), alpha);
}
FXD.lncRaio = {
  life: 0.36,
  step(e) {
    if (e.k4 || !lncK4() || e.follow) return;
    e.k4 = true;
    Kairos.light(e.p[0], e.p[1] - 40, [200, 170, 255], 300 + 120 * (e.w || 1), 0.3, 0.55);
    Kairos.wave(e.p[0], e.p[1], { amp: 12 * (e.w || 1), r: 300, life: 0.32 });
  },
  draw: lncRaioDraw,
};
// a coroa: o aviso do ponto mais alto. Segue ao vivo quem está ganhando (a ponta dele ou a cabeça do rival)
FXD.lncCoroa = {
  life: 0.17, layer: 'front',
  draw(ctx, e, age, env) {
    const M = env.M, G0 = typeof G !== 'undefined' ? G : null;
    if (!M || !G0) return;
    const F = M.fighters[e.slot], O = M.fighters[1 - e.slot], av = G0.views[e.slot], ov = G0.views[1 - e.slot];
    const quem = typeof lncQuemAlto === 'function' && F.lncRound === M.round ? lncQuemAlto(M, F, O) : 0;
    const S = quem ? ov && ov.S : av && av.S;
    if (!S) return;
    const p = quem ? [S.head[0], S.head[1] - S.R.hr - 16] : (S.tip ? [S.tip[0], S.tip[1] - 10] : [S.hF[0], S.hF[1] - 30]);
    const k = age / e.life, R = 30 - 8 * k, rot = env.frame * 0.3;
    ctx.globalAlpha = Math.min(1, age / 0.04);
    for (let i = 0; i < 7; i++) { const a = rot + i / 7 * TAU; lncEstrela(ctx, p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R * 0.42, 5 + (i % 2) * 2, 1, a); }
    // a seta que desce: é aqui que ele cai (roxa quando o céu é do rival)
    const y = p[1] - 46 - Math.sin(env.frame * 0.5) * 5;
    poly(ctx, [[p[0] - 9, y - 14], [p[0] + 9, y - 14], [p[0], y]]); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.strokeStyle = LNC_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = quem ? '#cbb8ff' : LNC_OURO; ctx.fill();
  },
};
// Salto e Descarga Plena: arco curto da ponta ao corpo e do pé do rival ao chão (a carga achou a terra)
function lncSaltoDraw(ctx, e, age, env, w) {
  const k = age / e.life, a = 1 - k * k, rr = rng(e.seed + Math.floor(env.frame / 2) * 5);
  const A = e.fa ? e.fa(env) : e.a, B = e.b, P = e.pe;
  lncHalo(ctx, B[0], B[1], 60 * w, a);
  lncRaioForma(ctx, boltPath(A, B, rr, Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.16, 3), 4.4 * w, 2.6 * w, a);
  lncRaioForma(ctx, boltPath(B, P, rr, 16 * w, 3), 4 * w, 6 * w, a);
  // onde entra na terra: estrela e três traços rasteiros
  lncEstrela(ctx, P[0], P[1] - 3, (10 + 8 * w) * (1 - k * 0.5), a, rr() * 2);
  for (let i = 0; i < 3 + Math.round(w * 2); i++) { const d = (rr() < 0.5 ? -1 : 1) * (30 + rr() * 50) * w; lncRaioForma(ctx, boltPath(P, [P[0] + d, P[1] - rr() * 8], rr, 6, 2), 2.6 * w, 0.8, a * 0.9); }
}
FXD.lncSalto = { life: 0.2, draw(ctx, e, age, env) { lncSaltoDraw(ctx, e, age, env, 1); } };
FXD.lncPlena = { life: 0.34, draw(ctx, e, age, env) { lncSaltoDraw(ctx, e, age, env, 2.1); } };
// a marca no chão que não fica: queimado roxo-escuro rente ao piso e rachaduras finas com o ouro esfriando. Segura
// metade da vida e some (nada fica no palco)
FXD.lncMarca = {
  life: 0.6, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5, quente = Math.max(0, 1 - k * 2.2), rr = rng(e.seed);
    if (a <= 0.01) return;
    if (e.queima) {
      ctx.fillStyle = `rgba(28,20,50,${Math.min(0.6, 0.42 * e.queima) * a})`;
      ctx.beginPath(); ctx.ellipse(e.x, 1.2, e.r, Math.max(2, e.r * 0.06), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(${LNC_OURO_RGB},${0.35 * quente * e.queima})`;
      ctx.beginPath(); ctx.ellipse(e.x, 0.6, e.r * 0.45, Math.max(1, e.r * 0.025), 0, 0, TAU); ctx.fill();
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < e.n; i++) {
      const s = i % 2 ? 1 : -1, L = e.r * (0.55 + rr() * 0.5), m = 0.35 + rr() * 0.3;
      const pts = [[e.x + s * 3, 0.8], [e.x + s * L * m, 0.4 + rr() * 2.2], [e.x + s * L, 1.4 + rr() * 1.4]];
      ctx.strokeStyle = `rgba(20,12,42,${0.75 * a})`; ctx.lineWidth = 2.4; poly(ctx, pts); ctx.stroke();
      if (quente > 0.02) { ctx.strokeStyle = `rgba(${LNC_OURO_RGB},${quente})`; ctx.lineWidth = 1.1; poly(ctx, pts); ctx.stroke(); }
    }
  },
};
// sulco de luz no piso (a ponta arrastando, a freada, o arado): some em 10 quadros
FXD.lncSulco = {
  life: 10 / 60, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = 1 - k;
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(20,12,42,${0.6 * a})`; ctx.lineWidth = 6; poly(ctx, [[e.x0, 1], [e.x1, 1]]); ctx.stroke();
    ctx.strokeStyle = `rgba(${LNC_OURO_RGB},${a})`; ctx.lineWidth = 3.2; poly(ctx, [[e.x0, 0], [e.x1, 0]]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 1.2; poly(ctx, [[e.x0, -0.5], [e.x1, -0.5]]); ctx.stroke();
  },
};
// rastro da ponta: um risco fino roxo com miolo claro entre dois quadros da ponta
FXD.lncRastro = {
  life: 0.16, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = (1 - k) * (e.alpha || 1), w = (e.w || 1) * (1 - k * 0.5);
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${LNC_ROXO_RGB},${0.55 * a})`; ctx.lineWidth = 7 * w; poly(ctx, [e.a, e.b]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,250,235,${0.9 * a})`; ctx.lineWidth = 2 * w; poly(ctx, [e.a, e.b]); ctx.stroke();
  },
};
// varrida da haste: meia-lua de madeira e ar, com contorno
FXD.lncVarrida = {
  life: 0.2, layer: 'front',
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 110, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.4));
    const a0 = (e.a0 !== undefined ? e.a0 : -100) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.55 - k * 0.3));
    const W = (e.w || 14) * (1 - k * 0.5), inner = [], outer = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.15));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]); outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = e.cor || 'rgba(214,196,255,0.7)'; ctx.fill(); ctx.strokeStyle = 'rgba(20,12,42,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; poly(ctx, outer.slice(5)); ctx.stroke();
  },
};
// o disco do Giro de Guarda: raios borrados girando na mão
FXD.lncDisco = {
  life: 0.42, layer: 'front',
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), k = age / e.life, R = e.r || 104, rot = age * 34;
    ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.1)) * 0.75; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = rot + i / 6 * TAU;
      ctx.strokeStyle = i % 2 ? `rgba(${LNC_ROXO_RGB},0.6)` : 'rgba(255,255,255,0.7)'; ctx.lineWidth = i % 2 ? 5 : 2.4;
      ctx.beginPath(); ctx.arc(x, y, R * (0.55 + (i % 3) * 0.18), a, a + 0.9); ctx.stroke();
    }
    ctx.strokeStyle = `rgba(${LNC_OURO_RGB},0.8)`; ctx.lineWidth = 2; circle(ctx, x, y, R); ctx.stroke();
  },
};
// texto no mundo (PONTA VIVA, ATERRADA, FUGA, O CÉU É DELE, +45)
FXD.lncTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = LNC_INK; ctx.strokeText(e.text, x, y - k * 24);
    ctx.fillStyle = e.color || LNC_OURO; ctx.fillText(e.text, x, y - k * 24);
  },
};

// ---------- ajudas ----------
const lncFaiscas = (x, y, n = 8, dir = -90, spread = 150, speed = 620) => Particles.burst(PT.SPARK, x, y, n, { dir, spread, speed, size: 2.4, life: 0.36, drag: 4, grav: 900, rgb: [255, 232, 140] });
const lncPedrisco = (x, n = 5, speed = 320) => Particles.burst(PT.DEBRIS, x, -4, n, { dir: -90, spread: 110, speed, size: 4, life: 0.7, drag: 0.6, grav: 1500, spin: 12, rgb: [96, 92, 104] });
const lncPo = (x, y, n = 4, dir = -90) => Particles.burst(PT.DUST, x, y, n, { dir, spread: 120, speed: 200, size: 12, flat: 0.3, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3.4, rgb: DUST_RGB });
const lncPontaDe = (F, view) => (view && view.S && view.S.tip ? view.S.tip.slice() : [F.x + F.face * 190, F.y - 60]);
const lncContoDe = (F, view) => (view && view.S && view.S.butt ? view.S.butt.slice() : [F.x - F.face * 20, F.y - 20]);
const lncTag = (x, y, text, color, size = 24) => Effects.spawn('lncTag', { p: [x, y], text, color, size });
const lncSulco = (x0, x1) => Effects.spawn('lncSulco', { x0, x1 });
// marca que some: o queimado do raio e as rachaduras de luz onde a ponta crava. o: { n (rachaduras), queima (0 a 1.3),
// life (s) }
const lncMarca = (x, r, o = {}) => Effects.spawn('lncMarca', Object.assign({ x, r, n: 0, queima: 0, life: 0.6, seed: (Math.abs(x * 7.3) | 0) + r }, o));
const lncRaioEm = (p, o = {}) => Effects.spawn('lncRaio', Object.assign({ p, life: 0.36, w: 1 }, o));

// ---------- impactos ----------
function lncImpacto(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 34 * s, color: '255,236,170', spikeColor: '255,255,255', spikes: 7 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir);
  // fim de combo fluido: dois quadros em tinta violeta e ouro
  if (big >= 2) {
    if (lncK4()) { Kairos.impactFrame(2, { ink: [20, 12, 42], paper: [245, 212, 90] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.28 }); }
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // a ponta: um risco reto que atravessa, fino
  lncFuro: (x, y, dir, big, dmg) => {
    lncImpacto(x, y, dir, dmg, 0.8 + big * 0.25, big);
    Effects.spawn('lncRastro', { a: [x - dir * (70 + big * 30), y], b: [x + dir * (90 + big * 50), y], w: 1.2 + big * 0.5, life: 0.14, layer: 'front' });
    lncFaiscas(x, y, 5 + big * 3, dir > 0 ? 0 : 180, 50, 700);
  },
  // a haste e o conto: madeira que bate (lasca, poeira e o anel seco)
  lncPancada: (x, y, dir, big, dmg) => {
    lncImpacto(x, y, dir, dmg, 1 + big * 0.25, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 70 + big * 26, w: 4, color: '236,226,255', life: 0.18 });
    Particles.burst(PT.DEBRIS, x, y, 3 + big * 2, { dir: dir > 0 ? -40 : -140, spread: 100, speed: 380, size: 3.4, life: 0.6, drag: 0.8, grav: 1400, spin: 16, rgb: [106, 74, 52] });
    if (big) Camera.shake(4 + big * 3, 0.2);
  },
  lncSolaHit: (x, y, dir, big, dmg) => {
    lncImpacto(x, y, dir, dmg, 0.95 + big * 0.25, big);
    lncPo(x, y, 4, dir > 0 ? -30 : -150);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60 + big * 20, w: 3, color: '255,255,255', life: 0.16 });
  },
  // o raio caiu em alguém: a coluna inteira desce do alto da tela
  lncRaioHit: (x, y, dir, big, dmg) => {
    lncImpacto(x, y, dir, dmg, 1.5, 0);
    lncRaioEm([x, y], { w: 1.25 });
    lncFaiscas(x, y, 16, -90, 360, 760);
    StageFX.flash = 1; ScreenFX.doFlash(0.22, '255,250,220');
    if (lncK4()) { Kairos.chroma(0.3, 0.16); Kairos.shot('slam', { dir }); }
    Camera.shake(13, 0.35);
  },
  // a Terra chegou nos pés dele: sobe pelas pernas
  lncTerraHit: (x, y, dir, big, dmg) => {
    lncImpacto(x, y, dir, dmg, 1, 0);
    Effects.spawn('lncSalto', { a: [x - dir * 60, -4], b: [x, y], pe: [x + dir * 16, 0], life: 0.22 });
    lncFaiscas(x, -6, 10, -90, 120, 640);
    lncPedrisco(x, 4);
  },
  // o conto no chão ao lado da cabeça: quem bate é o tremor do piso
  lncTremor: (x, y, dir, big, dmg) => {
    lncImpacto(x, -10, dir, dmg, 1.3, big);
    lncMarca(x - dir * 30, 56, { n: 6 });
    lncPedrisco(x - dir * 30, 9, 460);
    Effects.spawn('ring', { p: [x - dir * 30, -3], r0: 12, r1: 190, squash: 0.2, w: 6, color: '236,226,255', life: 0.3 });
    if (lncK4()) Kairos.wave(x, -10, { amp: 18, r: 260, life: 0.3 });
  },
});

// ---------- projéteis ----------
const LNC_VISTO = new WeakMap();
const lncUmaVez = (P, key) => { const s = LNC_VISTO.get(P) || {}; if (s[key]) return false; s[key] = 1; LNC_VISTO.set(P, s); return true; };
// o raio que cai no rival: a coluna desce do alto da tela até o chão no x dele
PROJ.lncRaio.draw = (ctx, P, x, y, G, env0) => {
  const env = env0 && env0.cam ? env0 : { cam: Camera, V: Display.view, frame: G.frame || 0 };
  const e = { p: [x, 0], life: (PROJ.lncRaio.life + 1) / 60, w: 1.35, seed: P.id * 131 + 7, reto: true, garfos: 5 };
  lncRaioDraw(ctx, e, Math.min(P.t, PROJ.lncRaio.life) / 60, env);
  if (lncUmaVez(P, 'luz')) {
    StageFX.flash = 1; Camera.shake(10, 0.3); lncMarca(x, 90, { queima: 1, n: 2 });
    lncFaiscas(x, -4, 14, -90, 150, 700); lncPedrisco(x, 5);
    if (lncK4()) { Kairos.light(x, -200, [200, 170, 255], 620, 0.4, 1); Kairos.wave(x, -10, { amp: 14, r: 320, life: 0.32 }); }
  }
};
// a Terra: crista baixa de luz que corre o piso, com a cauda atrás e o pedrisco que ela levanta
PROJ.lncTerra.draw = (ctx, P, x) => {
  const d = Math.sign(P.vx) || 1, run = Math.abs(x - P.x0), k = clamp(run / Math.max(1, P.range), 0, 1), L = Math.min(170, 40 + run), a = 1 - k * k * 0.7;
  const rr = rng(P.id * 17 + (P.t >> 1));
  ctx.save();
  lncHalo(ctx, x, -14, 70, 0.8 * a);
  // a crista: sobe na frente e deita para trás
  const crista = [];
  for (let i = 0; i <= 10; i++) { const v = i / 10; crista.push([x - d * L * v, -2 - (1 - v) * (1 - v) * 34 * (0.8 + 0.2 * Math.sin(P.t * 0.9 + i)) - (i % 2) * 4 * (1 - v)]); }
  const base = crista.map(p => [p[0], 0]).reverse();
  ctx.globalAlpha = a; ctx.lineJoin = 'round';
  poly(ctx, crista.concat(base)); ctx.closePath();
  ctx.strokeStyle = LNC_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = LNC_OURO; ctx.fill();
  poly(ctx, crista.map(p => [p[0], p[1] * 0.5]).concat(base)); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
  // estalos que saltam da frente
  for (let i = 0; i < 2; i++) lncRaioForma(ctx, boltPath([x, -10], [x + d * (18 + rr() * 30), -20 - rr() * 44], rr, 8, 2), 3, 0.8, a);
  ctx.restore();
  if (P.t % 3 === 0 && lncUmaVez(P, 't' + P.t)) { lncPedrisco(x - d * 20, 2, 300); lncSulco(x - d * 60, x); }
};

// a vitória: o último raio cai atrás dele, até 300, mas dentro do quadro (a câmera deixa só 250 de folga além de quem
// está na ponta, e na vitória o rival caído costuma ficar do outro lado)
function lncVitoriaX(F) {
  let d = LNC_VITORIA_RAIO;
  if (typeof Camera !== 'undefined' && typeof Display !== 'undefined' && Display.view && Camera.s > 0) {
    const borda = Camera.x - F.face * Display.view.w / 2 / Camera.s;
    d = clamp(Math.abs(F.x - borda) - 90, 150, LNC_VITORIA_RAIO);
  }
  return clamp(F.x - F.face * d, -(ARENA.half - 40), ARENA.half - 40);
}

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o rastro da ponta, a ponta arrastando na corrida, a fagulha da sola, o zumbido e as cenas
  'frame.storm'(F, view) {
    if (!view || !view.S) return;
    const S = view.S, prev = view.Sprev, ex = view.extra, t = view.t || 0;
    if ((F.st === 'attack' || F.st === 'cine') && S.tip && prev && prev.tip) {
      const d = Math.hypot(S.tip[0] - prev.tip[0], S.tip[1] - prev.tip[1]);
      if (d > 9 && d < 150) Effects.spawn('lncRastro', { a: prev.tip.slice(), b: S.tip.slice(), w: clamp(d / 40, 0.5, 1.6) });
    }
    // correndo: a ponta vai atrás, no piso — rabo de fagulhas e o sulco (a carga indo embora)
    if (F.st === 'run' && S.tip && S.tip[1] > -16) {
      if (t % 2 === 0) lncFaiscas(S.tip[0], -3, F.lncQ > 0 ? 3 : 1, F.face > 0 ? 200 : -20, 50, 420);
      if (t % 3 === 0) lncSulco(S.tip[0] - F.face * 10, S.tip[0] + F.face * 34);
      if (t % 16 === 0) Sound.sfx('lncArrasta', 0.35);
    }
    // passo deslizado: uma fagulha na sola a cada passo
    if (F.st === 'walk') {
      const g = Math.floor(view.m45Gait || 0);
      if (view.lncPasso !== undefined && g !== view.lncPasso) { lncFaiscas(S.fB[0], -3, 3, F.face > 0 ? 190 : -10, 60, 260); Sound.sfx('lncSola', 0.14, { pitch: 1.5 }); }
      view.lncPasso = g;
    }
    if (F.lncViva && t % 54 === 0) Sound.sfx('lncZumbe', 0.3);
    if (ex && ex.lnc && ex.solta) {
      // nocaute: a lança crava de pé ao lado dele
      if (ex.solta.why === 'ko' && ex.solta.cravou && !ex.solta.soou) { ex.solta.soou = 1; lncFaiscas(ex.solta.tip[0], -4, 10); lncPo(ex.solta.tip[0], -4, 5); lncMarca(ex.solta.tip[0], 26, { n: 4, life: 1 }); Sound.sfx('lncCrava', 0.8); }
    }
    if (F.anim === 'intro') {
      const px = F.x + F.face * 72;
      if (F.af === 6) { lncRaioEm([px, -206], { w: 1.2, tail: () => [[px, -206], [px, 0]] }); lncFaiscas(px, -4, 16); lncMarca(px, 70, { queima: 0.9, n: 3, life: 0.9 }); StageFX.flash = 1; Camera.shake(9, 0.3); Sound.sfx('lncRaio', 0.9); }
      if (F.af === 80) { lncFaiscas(px, -8, 8); Sound.sfx('lncCrava', 0.5, { pitch: 1.3 }); }
      if (F.af === 96) Sound.sfx('lncErica', 0.6);
    }
    // vitória: o último raio cai longe, atrás dele
    if (F.anim === 'victory') {
      if (F.af === 18) { const b = lncContoDe(F, view); lncFaiscas(b[0], -3, 8); lncPo(b[0], -3, 4); Sound.sfx('lncConto', 0.8); }
      if (F.af === 46) { const x = lncVitoriaX(F); lncRaioEm([x, 0], { w: 0.9, life: 0.5 }); lncFaiscas(x, -4, 10); lncMarca(x, 60, { queima: 0.8, n: 3, life: 1 }); StageFX.flash = Math.max(StageFX.flash || 0, 0.5); Sound.sfx('lncRaio', 0.5, { pitch: 0.8 }); }
    }
  },
  // pouso: o conto bate um quadro antes dos pés
  'land.storm'(F, view, e) {
    const v = e && e.v ? e.v : 600, b = lncContoDe(F, view);
    if (view && view.extra && view.extra.land) view.extra.land(v);
    lncPo(b[0], -3, 3);
    if (v > 900) { lncFaiscas(b[0], -3, 6); Sound.sfx('lncConto', 0.5); }
  },
  // o impulso: o conto crava atrás e a haste devolve; no segundo pulo, a hélice
  'jump.storm'(F, view, e) {
    if (e && e.n === 1) { const b = lncContoDe(F, view); lncFaiscas(b[0], -3, 6); lncPo(b[0], -3, 3); Sound.sfx('lncVara', 0.5); if (view.extra && view.extra.lnc) view.extra.bendV += 180; }
    else { Effects.spawn('lncDisco', { follow: () => view.S.hF, r: 96, life: 0.34 }); Sound.sfx('lncVara', 0.5, { pitch: 1.4 }); }
  },
  'dash.storm'(F, view) { const p = lncPontaDe(F, view); Effects.spawn('lncRastro', { a: [p[0] - F.face * 120, p[1]], b: p, w: 1.1, life: 0.2 }); },
  'airdash.storm'(F, view, dx) { const p = lncPontaDe(F, view); Effects.spawn('lncRastro', { a: [p[0] - dx * 200, p[1]], b: p, w: 1.4, life: 0.22 }); },
  'wallGrab.storm'(F, view, e) { lncFaiscas(e.side * WALL_FACE - e.side * 4, F.y - 120, 10, e.side > 0 ? 180 : 0, 100); Sound.sfx('lncCrava', 0.5); },

  // o risco reto da estocada: da mão para além da ponta
  lncRiscoFx(F, view) {
    const S = view.S, p = lncPontaDe(F, view), h = S.hF, dx = p[0] - h[0], dy = p[1] - h[1], L = Math.hypot(dx, dy) || 1;
    Effects.spawn('lncRastro', { a: h.slice(), b: [p[0] + dx / L * 50, p[1] + dy / L * 50], w: 1.3, life: 0.14, layer: 'front' });
  },
  lncHasteFx(F, view) { Effects.spawn('lncVarrida', { p: view.S.hF.slice(), r: 100, face: F.face, a0: -150, a1: 20, w: 14 }); },
  // a ponta sobe: fagulhas saem dela para cima (está carregando)
  lncErgueFx(F, view) { const p = lncPontaDe(F, view); lncFaiscas(p[0], p[1], 6, -90, 70, 420); Effects.spawn('ring', { p, r0: 34, r1: 6, w: 3, color: LNC_OURO_RGB, life: 0.16 }); },
  lncMalhoFx(F, view) { Effects.spawn('lncVarrida', { p: view.S.sh.slice(), r: 170, face: F.face, a0: -100, a1: 24, w: 16, cor: 'rgba(214,196,255,0.5)', life: 0.18 }); },
  // a ponta entra no chão
  lncCravaFx(F, view) { const p = lncPontaDe(F, view); lncFaiscas(p[0], -4, 12); lncPedrisco(p[0], 5); lncSulco(p[0] - 26, p[0] + 26); lncMarca(p[0], 24, { n: 4 }); Camera.shake(4, 0.14); },
  // o conto bate no chão
  lncContoFx(F, view) { const b = lncContoDe(F, view); lncPo(b[0], -3, 4); lncFaiscas(b[0], -3, 4, -90, 120, 300); },
  lncCeifaFx(F, view) { Effects.spawn('lncVarrida', { p: [F.x + F.face * 20, -30], r: 130, face: F.face, a0: 150, a1: 10, w: 13 }); lncPo(F.x + F.face * 120, -4, 5, F.face > 0 ? 0 : 180); },
  lncGiroFx(F, view) { Effects.spawn('lncDisco', { follow: () => view.S.hF, r: 108, life: 0.44 }); if (lncK4()) Kairos.gust(F.x, F.face * 300, 220); },
  lncArrancaFx(F) { lncPo(F.x - F.face * 30, -4, 7, F.face > 0 ? 180 : 0); lncFaiscas(F.x - F.face * 20, -3, 6, F.face > 0 ? 180 : 0, 60, 400); Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.35 }); },
  // chamar o céu: o chiado que sobe e as linhas que descem até a ponta
  lncChamaFx(F, view) {
    Effects.spawn('charge', { follow: () => lncPontaDe(F, view), life: 0.24, r: 130, n: 14, color: LNC_OURO_RGB });
    if (lncK4()) Kairos.grade({ sat: 0.84, tint: [0.84, 0.8, 1.1], contrast: 1.08 }, 0.6, 0.5);
  },
  lncCoroaFx(F) { Effects.spawn('lncCoroa', { slot: F.slot }); },
  lncVaraFx(F, view) { const b = lncContoDe(F, view); lncFaiscas(b[0], -3, 8); Effects.spawn('lncVarrida', { p: [b[0], -10], r: 150, face: F.face, a0: -170, a1: -70, w: 12 }); if (view.extra && view.extra.lnc) view.extra.bendV += 260; },
  lncDeslizaFx(F, view) { for (const f of [view.S.fF, view.S.fB]) lncFaiscas(f[0], -3, 3, F.face > 0 ? 190 : -10, 50, 300); lncPo(F.x - F.face * 20, -3, 3, F.face > 0 ? 180 : 0); },
  lncPousoFx(F, view) { const p = lncPontaDe(F, view); lncFaiscas(p[0], -4, 10); lncPedrisco(p[0], 4); lncMarca(p[0], 20, { n: 3 }); },
  lncSulcoFx(F, view) { const p = lncPontaDe(F, view); lncSulco(p[0] - F.face * 70, p[0] + F.face * 10); lncFaiscas(p[0], -3, 5, F.face > 0 ? 0 : 180, 60, 380); },
  lncXChama(F, view) {
    Effects.spawn('charge', { follow: () => lncPontaDe(F, view), life: 0.3, r: 180, n: 24, color: LNC_OURO_RGB });
    if (view.extra && view.extra.lnc) view.extra.pulse = 1;
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // a Ponta Viva acende: a crina fica em pé e a folha zumbe
  lncAcende(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = lncPontaDe(F, v);
    lncTag(F.x, F.y - 262, 'PONTA VIVA', LNC_OURO_HI, 26);
    Effects.spawn('ring', { p, r0: 8, r1: 90, w: 5, color: LNC_OURO_RGB, life: 0.28 });
    lncFaiscas(p[0], p[1], 10, -90, 360, 420);
    if (lncK4()) Kairos.light(p[0], p[1], [255, 225, 110], 240, 0.4, 0.7);
    Sound.sfx('lncErica', 0.8); Sound.sfx('lncZumbe', 0.5);
  },
  lncApaga(e) { if (e.why === 'vaza' || e.why === 'corre' || e.why === 'freio') Sound.sfx('lncZumbe', 0.25, { pitch: 0.7 }); },
  // o raio caiu na lança (dele, ou na do outro no espelho)
  lncCai(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    Effects.spawn('lncRaio', { follow: () => lncPontaDe(F, v), life: 0.36, w: e.ar ? 0.9 : 1.1, tail: () => (v.S && v.S.tip && v.S.butt ? [v.S.tip, v.S.butt] : null) });
    const p = lncPontaDe(F, v);
    lncFaiscas(p[0], p[1], 14, 90, 200, 520);
    lncTag(F.x, F.y - 300, '+' + e.ganho, LNC_OURO_HI, 28);
    StageFX.flash = Math.max(StageFX.flash, 0.8); Camera.shake(8, 0.28);
    if (lncK4()) { Kairos.light(p[0], p[1], [200, 170, 255], 480, 0.4, 0.9); Kairos.bloom(0.4, 0.3); }
    Sound.sfx('lncRaio', 0.9);
  },
  lncCeuDele(e, G) {
    const D = G.M.fighters[e.target];
    lncTag(D.x, D.y - 290, 'O CÉU É DELE', '#cbb8ff', 26);
  },
  // Terra: a ponta tocou o chão e a carga inteira correu pelo piso
  lncAterra(e, G) {
    const F = G.M.fighters[e.slot];
    lncTag(e.px, -150, 'ATERRADA', '#f4b578', 24);
    Effects.spawn('ring', { p: [e.px, -3], r0: 10, r1: 90 + e.q * 1.4, squash: 0.2, w: 6, color: LNC_OURO_RGB, life: 0.28 });
    lncFaiscas(e.px, -4, 12 + Math.round(e.q / 8), -90, 170, 640);
    lncPedrisco(e.px, 6, 420);
    lncMarca(e.px, 30 + e.q * 0.3, { n: 5 });
    if (lncK4()) { Kairos.wave(e.px, -6, { amp: 8 + e.q * 0.14, r: 260, life: 0.3 }); Kairos.light(e.px, -30, [255, 225, 110], 300, 0.3, 0.7); }
    Camera.shake(5 + e.q * 0.06, 0.22);
    void F;
  },
  // a guarda aterrou a ponta: o estalo escorre pelo corpo do rival para o chão, sem ferir
  lncNaGuarda(e, G) {
    const D = G.M.fighters[e.target];
    Effects.spawn('lncSalto', { a: [e.px - e.face * 30, e.py], b: [e.px, e.py], pe: [D.x, 0], life: 0.18 });
    Sound.sfx('lncSalto', 0.5, { pitch: 0.7 });
  },
  lncSalto(e, G) {
    const F = G.M.fighters[e.slot], D = G.M.fighters[e.target], v = G.views[e.slot];
    Effects.spawn('lncSalto', { fa: () => lncPontaDe(F, v), b: [e.px, e.py], pe: [D.x + e.face * 14, 0] });
    lncFaiscas(D.x, -4, 8, -90, 150, 520);
    Sound.sfx('lncSalto', 0.9);
  },
  lncPlena(e, G) {
    const F = G.M.fighters[e.slot], D = G.M.fighters[e.target], v = G.views[e.slot];
    Effects.spawn('lncPlena', { fa: () => lncPontaDe(F, v), b: [e.px, e.py], pe: [D.x + e.face * 14, 0] });
    lncTag(D.x, D.y - 270, 'DESCARGA PLENA', LNC_OURO_HI, 28);
    lncFaiscas(D.x, -4, 20, -90, 170, 760); lncPedrisco(D.x, 7, 480);
    lncMarca(D.x, 80, { queima: 1, n: 2 });
    if (lncK4()) { Kairos.light(e.px, e.py, [255, 235, 150], 420, 0.4, 1); Kairos.chroma(0.3, 0.18); Kairos.wave(e.px, e.py, { amp: 18, r: 300, life: 0.3 }); }
    ScreenFX.doFlash(0.2, '255,244,200'); Camera.shake(12, 0.32);
    Sound.sfx('lncPlena', 1);
  },
  // Fuga: a carga escapa pela haste para o ar
  lncFuga(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], p = lncPontaDe(F, v);
    lncTag(F.x, F.y - 262, 'FUGA', '#ff8f6b', 26);
    for (let i = 0; i < 4; i++) { const a = -Math.PI * (0.2 + 0.2 * i); Effects.spawn('lncRastro', { a: p, b: [p[0] + Math.cos(a) * 110, p[1] + Math.sin(a) * 110], w: 1, life: 0.24, layer: 'front' }); }
    lncFaiscas(p[0], p[1], 14, -90, 300, 560);
    Sound.sfx('lncFuga', 0.9);
  },
  // freada: a ponta risca um quarto de círculo no chão
  lncFreia(e, G) {
    const F = G.M.fighters[e.slot];
    lncSulco(F.x - F.face * 150, F.x + F.face * 60);
    lncFaiscas(F.x - F.face * 60, -3, 10, F.face > 0 ? -30 : -150, 80, 520);
    Sound.sfx('lncFreio', 0.8);
  },
});

// ====================================================================================================================
// LEGADO EM USO (kit antigo, prefixo `stm`): FXD.stmBolt e FXD.stmSky continuam sendo chamados por arquivos comuns —
// src/fx/present.js (skyToSpear, spearReturn, vitória), src/fx/presets.js (impactos 'storm', 'stormBig', 'stormHuge' e
// eventos antigos), src/fx/supreme.js (skybolt, dashStorm, ripSpear) e src/fx/projectiles.js. Ficam com o corpo antigo
// até a integração trocar as chamadas; nada do kit novo usa estas funções.
// ====================================================================================================================
const STM_BOLT_INK = '#120d1c';
function stmBoltShape(ctx, pts, w0, w1, a, o = {}) {
  if (a <= 0.01 || pts.length < 2) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = STM_BOLT_INK; taper(ctx, pts, w0 + 5, w1 + 3); ctx.fill();
  ctx.fillStyle = o.edge || '#8e6cf0'; taper(ctx, pts, w0 + 1.8, w1 + 1.2); ctx.fill();
  ctx.fillStyle = o.body || '#ffd84a'; taper(ctx, pts, w0, w1); ctx.fill();
  ctx.fillStyle = '#ffffff'; taper(ctx, pts, w0 * 0.38, Math.max(0.6, w1 * 0.3)); ctx.fill();
  ctx.restore();
}
function stmBoltStar(ctx, x, y, r, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.lineJoin = 'round';
  const pts = [];
  for (let i = 0; i < 8; i++) { const k = i % 2 ? 0.3 : 1, ang = i * Math.PI / 4 + 0.2; pts.push([Math.cos(ang) * r * k, Math.sin(ang) * r * k]); }
  ctx.strokeStyle = STM_BOLT_INK; ctx.lineWidth = 3; poly(ctx, pts); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#ffd84a'; ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, 0, 0, r * 0.24); ctx.fill();
  ctx.restore();
}
function stmBoltForks(ctx, pts, a, b, rr, n, w) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), base = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = pts[Math.min(pts.length - 2, 1 + Math.floor(rr() * (pts.length - 2)))];
    const dir = base + (rr() < 0.5 ? -1 : 1) * (0.45 + rr() * 0.6), bl = L * (0.12 + rr() * 0.2);
    const q = [p[0] + Math.cos(dir) * bl, p[1] + Math.sin(dir) * bl];
    stmBoltShape(ctx, boltPath(p, q, rr, bl * 0.28, 2), 2.6 * w, 0.8, 0.9);
  }
}
function stmBoltHalo(ctx, x, y, R, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, `rgba(255,245,190,${0.7 * a})`); g.addColorStop(0.4, `rgba(170,130,255,${0.3 * a})`); g.addColorStop(1, 'rgba(120,80,255,0)');
  ctx.fillStyle = g; circle(ctx, x, y, R); ctx.fill();
  ctx.restore();
}
FXD.stmBolt = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const a = e.fa ? e.fa(env) : e.a;
    let b = e.fb ? e.fb(env) : e.b;
    if (e.grow) { const g = Ease.o(Math.min(1, age / e.grow)); b = [lerp(a[0], b[0], g), lerp(a[1], b[1], g)]; }
    const k = age / e.life, flick = 0.8 + 0.2 * hash(env.frame * 3 + e.seed);
    const alpha = (e.fade === false ? 1 : 1 - k * k) * flick, w = e.w || 1;
    const rr = rng(e.seed + Math.floor(env.frame / (e.rate || 2)) * 7);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const pts = boltPath(a, b, rr, L * 0.2, 4);
    stmBoltHalo(ctx, b[0], b[1], (e.glowEnd ? 60 : 30) * w, alpha);
    stmBoltShape(ctx, pts, 6 * w, 1.6 * w, alpha);
    stmBoltForks(ctx, pts, a, b, rr, e.branches !== undefined ? e.branches : 2, w);
    stmBoltStar(ctx, b[0], b[1], (7 + 5 * w) * (1 - k * 0.5), alpha);
  },
};
FXD.stmSky = {
  life: 0.36,
  step(e) {
    if (e.k4 || typeof Kairos === 'undefined') return;
    e.k4 = true;
    const p = e.follow ? null : e.p;
    if (!p) return;
    Kairos.light(p[0], p[1] - 60, [190, 160, 255], 520, 0.4, 0.9);
    Kairos.wave(p[0], p[1], { amp: 12 * (e.w || 1.8) / 1.8, r: 320, life: 0.35 });
  },
  draw(ctx, e, age, env) {
    const b = fxPos(e, env);
    const cam = env.cam, V = env.V || Display.view;
    const top = cam.y - V.h / 2 / cam.s - 60;
    const rr = rng(e.seed);
    const a = [b[0] + (rr() - 0.5) * 160, top];
    const k = age / e.life, g = Ease.o(Math.min(1, age / 0.05)), w = (e.w || 1.8) / 1.8;
    const bb = [lerp(a[0], b[0], g), lerp(a[1], b[1], g)];
    const alpha = (1 - k * k) * (0.75 + 0.25 * hash(env.frame + e.seed));
    const r2 = rng(e.seed + Math.floor(env.frame / 2) * 3);
    const pts = boltPath(a, bb, r2, Math.hypot(bb[0] - a[0], bb[1] - a[1]) * 0.1, 5);
    stmBoltHalo(ctx, b[0], b[1], 150 * w, alpha);
    stmBoltShape(ctx, pts, 9 * w, 15 * w, alpha);
    stmBoltForks(ctx, pts, a, bb, r2, 4, 1.6 * w);
    if (g >= 1) {
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * (0.08 + 0.84 * (i / 5)) + (r2() - 0.5) * 0.3, len = (34 + r2() * 40) * w * (1 - k * 0.6);
        const q = [b[0] + Math.cos(ang) * len, b[1] + Math.sin(ang) * len * 0.7];
        stmBoltShape(ctx, boltPath(b, q, r2, len * 0.25, 2), 3.4 * w, 0.8, alpha * 0.9);
      }
      stmBoltStar(ctx, b[0], b[1] - 4, 26 * w * (1 - k * 0.4), alpha);
    }
  },
};
