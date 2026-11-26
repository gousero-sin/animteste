// Antes Jade Partido (宁为玉碎): o supremo de ShenHuan. Cai uma noite funda de tinta (azul-petróleo quase preto) em que só
// o jade brilha: o disco bi do céu, a gaiola, os veios e o dragão. Os lutadores ficam com a cor deles (a gradação do Kairos
// é leve) e ganham um halo de jade atrás, para o traço preto ler no escuro. Quatro pilares cong sobem em volta do oponente e
// o prendem numa gaiola costurada a fio de ouro; o chão racha em veios de jade; o dragão chinês de jade (龙: chifres de cervo,
// presas, bigodes que arrastam, quatro patas com garras, espinhos, escamas, barriga em placas, tufo no rabo) sai do chão
// atrás de ShenHuan, dá a volta na gaiola (o trecho de trás desenhado antes dos pilares, o da frente depois) e aperta quatro
// vezes; ShenHuan sobe pela cabeça dele e desce num corte vertical enorme; o Selo Imperial (玉玺 vermelhão com o dragão de
// jade esculpido no puxador) desce e carimba 宁为玉碎 no chão, com a onda de choque; quadro de impacto em tinta e jade; tudo
// estilhaça em lascas 3D. Só apresentação: o roteiro, o dano e o golpe final estão em CINE.shnJade (moves/shen-special.js).
// Tudo é calculado pelo quadro da cinemática, para a captura cair igual em qualquer quadro.
'use strict';

const shnXF = env => { const c = env.M && env.M.cine; return c && /^shnJade/.test(c.id) ? c.f : -1; };
const SHN_X_CAGE = [[-136, true], [136, true], [-74, false], [74, false]];   // [dx do oponente, atrás?]
const SHN_X_STAMP = SHN_X_FINAL - 2;                                     // o selo encosta no chão

// ---------- a noite de tinta ----------
FXD.shnXNight = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const f = shnXF(env);
    if (f < 0 && age > 0.3) return;
    const inA = Math.min(1, age / 0.5), out = f > 300 ? Math.max(0, 1 - (f - 300) / 34) : 1, a = inA * out;
    if (a <= 0) return;
    const V = env.V;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h);
    g.addColorStop(0, `rgba(2,7,11,${0.97 * a})`); g.addColorStop(0.5, `rgba(4,16,22,${0.95 * a})`);
    g.addColorStop(0.78, `rgba(7,26,30,${0.94 * a})`); g.addColorStop(1, `rgba(9,32,34,${0.92 * a})`);
    ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h);
    // nuvens de tinta: manchas longas e macias de nanquim (aguada), sem contorno, uma sobre a outra
    const rr = rng(57);
    for (let i = 0; i < 7; i++) {
      const y = V.y + V.h * (0.08 + rr() * 0.42), cx = V.x + rr() * V.w, w = V.w * (0.18 + rr() * 0.22), h = V.h * (0.03 + rr() * 0.035);
      const dx = Math.sin(env.time * 0.15 + i) * 24;
      for (let k = 0; k < 3; k++) {
        const ex = cx + dx + (k - 1) * w * 0.45, ey = y + (k === 1 ? -h * 0.4 : 0), rx = w * (k === 1 ? 0.6 : 0.45);
        ctx.save(); ctx.translate(ex, ey); ctx.scale(1, h / rx);
        const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g2.addColorStop(0, `rgba(0,4,7,${0.5 * a})`); g2.addColorStop(0.7, `rgba(1,6,9,${0.22 * a})`); g2.addColorStop(1, 'rgba(1,6,9,0)');
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
      }
    }
    for (let i = 0; i < 46; i++) {
      const x = V.x + rr() * V.w, y = V.y + rr() * V.h * 0.45, tw = 0.4 + 0.6 * Math.sin(env.time * 2.4 + i);
      ctx.fillStyle = `rgba(190,240,215,${a * tw * 0.6})`; ctx.fillRect(x, y, 2, 2);
    }
    // o disco bi do céu (o céu é redondo, a terra é quadrada): jade aceso, o único brilho do céu
    const mx = V.x + V.w * 0.5, my = V.y + V.h * 0.22, mr = V.h * 0.16;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 2.2);
    halo.addColorStop(0, `rgba(70,200,130,${0.4 * a})`); halo.addColorStop(1, 'rgba(30,120,80,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 2.2, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = a;
    const dg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
    dg.addColorStop(0, '#c9f5d8'); dg.addColorStop(0.55, '#6fcf96'); dg.addColorStop(1, '#2f8a5e');
    ctx.fillStyle = '#04120d'; ctx.beginPath(); ctx.arc(mx, my, mr + 5, 0, TAU); ctx.fill();
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(16,70,46,0.9)'; ctx.lineWidth = 3;
    for (const k of [0.82, 0.66]) { ctx.beginPath(); ctx.arc(mx, my, mr * k, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = 'rgba(16,70,46,0.85)';
    for (let i = 0; i < 24; i++) { const an = i / 24 * TAU + env.time * 0.08; ctx.beginPath(); ctx.arc(mx + Math.cos(an) * mr * 0.74, my + Math.sin(an) * mr * 0.74, mr * 0.035, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#04120d'; ctx.beginPath(); ctx.arc(mx, my, mr * 0.3, 0, TAU); ctx.fill();
    ctx.restore();
  },
};

// ---------- estado da cena pelo quadro ----------
function shnXState(f, A, D, e) {
  const face = A.face, vx = e.vx, ax = e.ax;
  const cage = SHN_X_CAGE.map(([dx, back], i) => ({ x: vx + dx, back, h: 270 * Ease.back(clamp((f - 22 - i * 10) / 12, 0, 1)) }));
  const veins = clamp((f - 64) / 40, 0, 1);
  const rise = Ease.o(clamp((f - 94) / 22, 0, 1)), coil = Ease.io(clamp((f - 112) / 20, 0, 1));
  let squeeze = 0;
  for (const s of [132, 146, 160, 174]) { const d = f - (s - 4); if (d >= 0 && d < 12) squeeze = Math.max(squeeze, Math.sin(d / 12 * Math.PI)); }
  const climb = clamp((f - 178) / 36, 0, 1), cut = f >= SHN_X_CUT - 4 ? clamp((f - (SHN_X_CUT - 4)) / 10, 0, 1) : 0;
  const seal = clamp((f - 254) / (SHN_X_STAMP - 254), 0, 1), shatter = f >= SHN_X_FINAL ? 1 : 0;
  return { face, vx, ax, cage, veins, rise, coil, squeeze, climb, cut, seal, shatter };
}
// o corpo do dragão: arco do chão atrás de ShenHuan até a gaiola; enrolado, uma espiral em volta da gaiola (duas voltas e
// meia). Cada ponto: [x, y, u (0 rabo, 1 pescoço), z (>= 0 na frente da gaiola)]
function shnXDragonPath(st, track, f, t) {
  const pts = [], face = st.face, vx = st.vx, n = 72;
  const arcC = [lerp(st.ax, vx, 0.5), -160], R = Math.abs(vx - st.ax) * 0.5 + 160;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = Math.PI + u * Math.PI * 1.05 * st.rise;
    const px = arcC[0] + face * Math.cos(a) * R, py = arcC[1] + Math.sin(a) * R * 0.7 * st.rise + (1 - st.rise) * 200;
    const th = u * TAU * 2.6 + t * 0.6, rx = (190 - st.squeeze * 46) * (1 - u * 0.25), ry = 34 * (1 - u * 0.2);
    const sx = vx + Math.cos(th) * rx * face, sy = -24 - u * 300 + Math.sin(th) * ry;
    pts.push([lerp(px, sx, st.coil), lerp(py, sy, st.coil), u, st.coil < 0.5 ? 1 : Math.sin(th)]);
  }
  // na subida dele a cabeça desce até o chão e o leva para o alto: o pescoço estica atrás dela
  if (st.climb > 0) {
    const pa = trackAt(track, f + 2), k = Math.sin(Math.min(1, st.climb * 1.4) * Math.PI / 2);
    const head = [lerp(pts[n][0], pa[0] + face * 30, k), lerp(pts[n][1], pa[1] + 40, k)];
    for (let i = n - 14; i <= n; i++) {
      const w = (i - (n - 14)) / 14 * k;
      pts[i][0] = lerp(pts[i][0], head[0], w); pts[i][1] = lerp(pts[i][1], head[1], w);
      if (w > 0.3) pts[i][3] = 1;
    }
  }
  return pts;
}
const SHN_X_LEGS = [{ u: 0.8 }, { u: 0.77, far: true }, { u: 0.5 }, { u: 0.47, far: true }];
function shnXDrawDragon(ctx, st, track, f, t, front, e) {
  // depois do corte o dragão já fez a parte dele: se desfaz em jade (as lascas saem em shnXCutFx)
  const gone = clamp((f - (SHN_X_CUT + 2)) / 10, 0, 1);
  if (st.rise <= 0 || st.shatter || gone >= 1) return;
  const pts = shnXDragonPath(st, track, f, t);
  // o dragão sai do chão: nada dele aparece abaixo da linha do chão
  ctx.save(); ctx.globalAlpha *= 1 - gone; ctx.beginPath(); ctx.rect(-6000, -6000, 12000, 6000); ctx.clip();
  const o = { wMax: 64, t, back: !front, face: st.face, legs: SHN_X_LEGS, clutch: 0.3 + st.squeeze * 0.7 };
  let run = [];
  const flush = () => { if (run.length > 1) shnDragonRun(ctx, run, o); run = []; };
  for (const p of pts) { if ((p[3] >= 0) === front) run.push(p); else flush(); }
  flush();
  // a cabeça sempre na frente: boca aberta no aperto e no rugido, bigodes em corda
  if (front) shnDragonHeadAt(ctx, pts, 2.3, t, 0.25 + st.squeeze * 0.75, st.face, { state: e, frame: f });
  ctx.restore();
}
function shnXDrawCage(ctx, st, f, back) {
  for (const p of st.cage) {
    if (p.back !== back || p.h < 2 || st.shatter) continue;
    ctx.save();
    if (back) { ctx.globalAlpha *= 0.9; ctx.translate(p.x, 0); ctx.scale(0.86, 0.92); ctx.translate(-p.x, 0); }
    shnCong(ctx, p.x, p.h, { face: Math.sign(p.x - st.vx) || 1, seed: 40 + Math.round(p.x), lit: 0.7 + 0.3 * Math.sin(f * 0.2), ring: st.squeeze * 0.6, cracks: st.cut > 0.5 ? 3 : 0 });
    ctx.restore();
  }
  // o fio de ouro costurando a gaiola (como o traje de jade)
  if (!back && st.cage[3].h > 200 && !st.shatter) {
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 4;
    for (const y of [-70, -150, -230]) { poly(ctx, [[st.vx - 140, y], [st.vx + 140, y + 6]]); ctx.stroke(); }
    ctx.strokeStyle = SHN_PAL.goldHi; ctx.lineWidth = 2;
    for (const y of [-70, -150, -230]) { poly(ctx, [[st.vx - 140, y], [st.vx + 140, y + 6]]); ctx.stroke(); }
  }
}
// a luz do jade no chão (em volta da gaiola) e o halo atrás dos dois lutadores: o traço preto lê no escuro
function shnXDrawLight(ctx, st, M, f) {
  const k = Math.max(st.veins, clamp((f - 30) / 30, 0, 1));
  if (k > 0 && !st.shatter) {
    const g = ctx.createRadialGradient(st.vx, 0, 10, st.vx, 0, 560);
    g.addColorStop(0, `rgba(110,230,160,${0.42 * k})`); g.addColorStop(1, 'rgba(60,170,110,0)');
    ctx.save(); ctx.translate(st.vx, 0); ctx.scale(1, 0.16); ctx.translate(-st.vx, 0);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(st.vx, 0, 560, 0, TAU); ctx.fill(); ctx.restore();
  }
  for (const F of M.fighters) {
    const y = F.y - 100, g = ctx.createRadialGradient(F.x, y, 20, F.x, y, 170);
    g.addColorStop(0, 'rgba(150,236,184,0.34)'); g.addColorStop(0.6, 'rgba(90,200,140,0.14)'); g.addColorStop(1, 'rgba(60,170,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(F.x, y, 170, 0, TAU); ctx.fill();
  }
}
// os veios de jade no chão: rachaduras que correm da gaiola para os dois lados e acendem
function shnXDrawVeins(ctx, st, t) {
  if (st.veins <= 0) return;
  const rr = rng(311);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 14; i++) {
    const dir = i % 2 ? 1 : -1, L = (160 + rr() * 520) * st.veins, y0 = -2 + (rr() - 0.5) * 6;
    const path = jagged([st.vx, y0], [st.vx + dir * L, y0 + (rr() - 0.5) * 14], rr, 9, 8);
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 6; poly(ctx, path); ctx.stroke();
    ctx.strokeStyle = SHN_PAL.jade; ctx.lineWidth = 3.4; poly(ctx, path); ctx.stroke();
    ctx.strokeStyle = `rgba(230,255,236,${0.6 + 0.4 * Math.sin(t * 6 + i)})`; ctx.lineWidth = 1.2; poly(ctx, path); ctx.stroke();
  }
  ctx.restore();
}
// o corte vertical enorme: uma meia-lua de jade do céu ao chão sobre o oponente
function shnXDrawCut(ctx, st, D) {
  if (st.cut <= 0 || st.cut >= 1) return;
  const x = st.vx, k = st.cut, top = -900, bot = 0, len = (bot - top) * Ease.o(Math.min(1, k * 2));
  const pts = [], inn = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20, y = top + len * u, bow = Math.sin(u * Math.PI) * 90 * st.face, w = 44 * Math.sin(u * Math.PI) * (1 - k * 0.6);
    pts.push([x + bow, y]); inn.push([x + bow - w * st.face, y]);
  }
  ctx.save(); ctx.globalAlpha = 1 - k * 0.5;
  shnInk(ctx, pts.concat(inn.reverse()), SHN_PAL.jadeLt, 5);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; poly(ctx, pts.slice(2, 19)); ctx.stroke();
  ctx.restore();
  void D;
}

// ---------- o Selo Imperial (玉玺) ----------
// bloco quadrado vermelhão em três quartos (frente, lado e tampo), faixa de ouro na base, a grega 回 entalhada na frente e,
// no tampo, o puxador: um dragão de jade enrolado sobre a base de jade. (x, y) é o meio da face de baixo (a que carimba)
function shnXSealBlock(ctx, x, y, s, t, squash = 1) {
  const h = s * 1.3 * squash, dx = s * 0.42, dy = -s * 0.3;
  const x0 = x - s, x1 = x + s, yb = y, yt = y - h;
  const front = [[x0, yb], [x0, yt], [x1, yt], [x1, yb]];
  const side = [[x1, yb], [x1, yt], [x1 + dx, yt + dy], [x1 + dx, yb + dy]];
  const top = [[x0, yt], [x1, yt], [x1 + dx, yt + dy], [x0 + dx, yt + dy]];
  const gf = ctx.createLinearGradient(x0, yt, x1, yb);
  gf.addColorStop(0, '#e2513f'); gf.addColorStop(0.6, '#c3302a'); gf.addColorStop(1, '#962019');
  shnInk(ctx, side, '#6e140f', 3.2);
  shnInk(ctx, front, gf, 3.2);
  shnInk(ctx, top, '#ee6a52', 3.2);
  // a faixa de ouro na base (frente e lado) e o friso de cima
  const band = (ya, yb2) => {
    shnInk(ctx, [[x0, ya], [x0, yb2], [x1, yb2], [x1, ya]], SHN_PAL.gold, 2);
    shnInk(ctx, [[x1, ya], [x1, yb2], [x1 + dx, yb2 + dy], [x1 + dx, ya + dy]], SHN_PAL.goldLo, 2);
    ctx.strokeStyle = SHN_PAL.goldHi; ctx.lineWidth = 1.6; poly(ctx, [[x0 + 3, yb2 + 3], [x1 - 3, yb2 + 3]]); ctx.stroke();
  };
  band(yb, yb - h * 0.14);
  band(yt + h * 0.1, yt);
  // a grega 回 entalhada: quadrados concêntricos numa fileira
  ctx.strokeStyle = '#7a1510'; ctx.lineWidth = Math.max(1.4, s * 0.025);
  const n = 5, cw = (2 * s) / n, cy = yb - h * 0.52;
  for (let i = 0; i < n; i++) {
    const cx = x0 + cw * (i + 0.5);
    for (const k of [0.34, 0.2]) ctx.strokeRect(cx - cw * k, cy - cw * k, cw * k * 2, cw * k * 2);
  }
  ctx.strokeStyle = 'rgba(255,190,160,0.45)'; ctx.lineWidth = 2; poly(ctx, [[x0 + 4, yt + h * 0.16], [x0 + 4, yb - h * 0.2]]); ctx.stroke();
  // o puxador: base de jade em dois degraus e o dragão enrolado em arco alto sobre o tampo, cabeça para a frente e para cima
  const bx = x + dx * 0.5, by = yt + dy * 0.5;
  shnInk(ctx, [[bx - s * 0.8, by + 3], [bx - s * 0.7, by - s * 0.12], [bx + s * 0.7, by - s * 0.12], [bx + s * 0.8, by + 3]], SHN_PAL.jadeDk, 2.6);
  shnInk(ctx, [[bx - s * 0.64, by - s * 0.1], [bx - s * 0.56, by - s * 0.24], [bx + s * 0.56, by - s * 0.24], [bx + s * 0.64, by - s * 0.1]], SHN_PAL.jadeMd, 2.6);
  const arch = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26, a = Math.PI * (1 - u * 0.92);
    arch.push([bx - s * 0.08 + Math.cos(a) * s * 0.55, by - s * 0.24 - Math.sin(a) * s * 0.78 - Math.sin(u * TAU) * s * 0.06, u, 1]);
  }
  shnDragonRun(ctx, arch, { wMax: s * 0.3, t, face: 1, legs: [{ u: 0.74 }, { u: 0.34 }], clutch: 0.8, spikes: true });
  shnDragonHeadAt(ctx, arch, s / 105, t, 0.45, 1);
}
function shnXDrawSeal(ctx, st, f, t) {
  if (st.seal <= 0 || st.shatter) return;
  const s = 118, k = Ease.i2(st.seal), y = lerp(-760, 0, k);
  const squash = f >= SHN_X_STAMP ? 0.9 : 1;
  ctx.save();
  // a sombra do selo no chão cresce enquanto ele desce
  ctx.fillStyle = `rgba(0,0,0,${0.15 + 0.35 * k})`; ctx.beginPath(); ctx.ellipse(st.vx + s * 0.2, 2, s * (0.6 + 0.6 * k), 12 + 8 * k, 0, 0, TAU); ctx.fill();
  shnXSealBlock(ctx, st.vx, y, s, t, squash);
  ctx.restore();
}

FXD.shnXBack = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const f = shnXF(env), M = env.M;
    if (f < 0) return;
    const A = M.fighters[e.slot], D = M.fighters[1 - e.slot], st = shnXState(f, A, D, e), t = env.time;
    shnXDrawLight(ctx, st, M, f);
    shnXDrawVeins(ctx, st, t);
    // o trecho do dragão atrás da gaiola vem antes dos pilares de trás
    shnXDrawDragon(ctx, st, M.cine.tracks.a, f, t, false, e);
    shnXDrawCage(ctx, st, f, true);
  },
};
FXD.shnXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const f = shnXF(env), M = env.M;
    if (f < 0) return;
    const A = M.fighters[e.slot], D = M.fighters[1 - e.slot], st = shnXState(f, A, D, e), t = env.time;
    shnXDrawCage(ctx, st, f, false);
    shnXDrawDragon(ctx, st, M.cine.tracks.a, f, t, true, e);
    shnXDrawCut(ctx, st, D);
    shnXDrawSeal(ctx, st, f, t);
  },
};

// ---------- a marca 宁为玉碎 no chão ----------
// quadrado vermelho de borda irregular, as quatro letras brancas de selo (白文: lê de cima para baixo, da direita para a
// esquerda), a textura da tinta (falhas brancas no vermelho, vermelho comendo as letras) e deitado em perspectiva
function shnXMark(ctx, size, seed) {
  const rr = rng(seed), half = size / 2, edge = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 10; i++) {
      const u = i / 10, j = (rr() - 0.5) * size * 0.035;
      const p = side === 0 ? [-half + u * size, -half + j] : side === 1 ? [half + j, -half + u * size] : side === 2 ? [half - u * size, half + j] : [-half + j, half - u * size];
      edge.push(p);
    }
  }
  ctx.fillStyle = '#b8201c'; poly(ctx, edge); ctx.closePath(); ctx.fill();
  // as letras: 宁为 à direita, 玉碎 à esquerda
  ctx.fillStyle = '#f7ead2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(size * 0.4)}px "Songti SC", "STSong", "Noto Serif CJK SC", serif`;
  const q = size * 0.24;
  ctx.fillText('宁', q, -q); ctx.fillText('为', q, q); ctx.fillText('玉', -q, -q); ctx.fillText('碎', -q, q);
  // a tinta: o vermelho come as letras aqui e ali, e falhas claras no vermelho
  for (let i = 0; i < 90; i++) {
    const x = (rr() - 0.5) * size * 0.92, y = (rr() - 0.5) * size * 0.92, r = 1 + rr() * size * 0.012;
    ctx.fillStyle = rr() < 0.5 ? 'rgba(184,32,28,0.9)' : 'rgba(247,234,210,0.55)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  // a linha de divisão gasta entre as colunas e a borda escura de tinta
  ctx.strokeStyle = 'rgba(80,8,6,0.5)'; ctx.lineWidth = 2; poly(ctx, edge); ctx.closePath(); ctx.stroke();
}
FXD.shnXStampMark = {
  layer: 'back', life: 2.6,
  draw(ctx, e, age) {
    const k = Math.min(1, age / 0.08), fade = age > e.life - 0.7 ? (e.life - age) / 0.7 : 1;
    ctx.save(); ctx.globalAlpha = k * fade; ctx.translate(e.x, -1); ctx.scale(1, 0.26);
    shnXMark(ctx, 300, 7);
    ctx.restore();
  },
};

// no carimbo, a marca aparece também em pé, grande, no meio da tela, por um instante (no chão ela fica deitada)
FXD.shnXSealPrint = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const V = env.V, k = age / e.life, inK = Ease.o(Math.min(1, age / 0.12)), fade = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    const size = V.h * 0.34 * lerp(1.35, 1, inK);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fade;
    ctx.translate(V.x + V.w * 0.5, V.y + V.h * 0.42); ctx.rotate(-0.05);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-size * 0.5 + 8, -size * 0.5 + 10, size, size);
    shnXMark(ctx, size, 11);
    ctx.restore();
  },
};

Object.assign(FXP.events, {
  shnXStart(e, G) {
    Effects.spawn('shnXNight', { life: 7 });
    Effects.spawn('shnXBack', { slot: e.slot, ax: e.ax, vx: e.vx, life: 7 });
    Effects.spawn('shnXFront', { slot: e.slot, ax: e.ax, vx: e.vx, life: 7 });
    if (typeof Music !== 'undefined') Music.duck(0.2, 0.6);
    Sound.sfx('shnGong', 1);
    void G;
  },
});

Object.assign(Supreme.extra, {
  // a gradação é leve (os lutadores ficam com a cor deles): o escuro é a noite pintada atrás
  shnXNight() { Kairos.grade({ sat: 1.06, tint: [0.98, 1.0, 1.03], contrast: 1.08 }, 5.2, 0.6); Sound.sfx('shnXNight', 1); },
  shnXPlant(e, G, A) { Kairos.wave(A.x, -20, { amp: 18, r: 420, life: 0.4 }); Camera.shake(8, 0.3); },
  shnXPillar(e, G, A, D) {
    const dx = SHN_X_CAGE[e.o.i][0], x = D.x + dx;
    shnDust(x, 12, 1.5);
    shnBurst(x, -10, 10, { dir: -90, speed: 640, spread: 70, size: 7, kind: 'rock' });
    Kairos.wave(x, -80, { amp: 14, r: 260, life: 0.3 });
    Kairos.light(x, -120, [120, 240, 170], 260, 0.4, 0.6);
    Camera.shake(7, 0.22);
    Sound.sfx('shnPillarRise', 0.9, { pitch: 0.9 + e.o.i * 0.06 });
    if (e.o.i === 3) Kairos.shot({ dur: 0.8, zoom: [[0, 0], [0.8, -0.06]], panY: [[0, 0], [0.8, -40]] }, { dir: A.face });
  },
  shnXVeins(e, G, A, D) { Kairos.light(D.x, -10, [140, 240, 170], 700, 1.6, 0.8); Sound.sfx('shnStoneCrack', 1, { pitch: 0.7 }); Camera.shake(6, 0.6); },
  shnXDragon(e, G, A) {
    Kairos.wave(A.x - A.face * 120, -80, { amp: 30, r: 900, life: 0.8 });
    Kairos.shot({ dur: 1.2, zoom: [[0, 0], [1.2, -0.1]], dutch: [[0, 0], [0.6, -2], [1.2, 0]] }, { dir: A.face });
    Kairos.light(A.x - A.face * 120, -200, [130, 240, 170], 700, 1.2, 0.7);
    shnDust(A.x - A.face * 140, 20, 2);
    Camera.shake(12, 0.9);
    Sound.sfx('shnRoar', 1, { pitch: 0.7 });
  },
  shnXCoil(e, G, A, D) { Kairos.light(D.x, -150, [150, 240, 175], 500, 1.2, 0.7); Sound.sfx('shnSwingHeavy', 1, { pitch: 0.6 }); },
  shnXSqueeze(e, G, A, D) {
    Kairos.shot('bump', { dir: A.face });
    Kairos.wave(D.x, D.y - 110, { amp: 16 + e.o.i * 4, r: 320, life: 0.3 });
    shnBurst(D.x, D.y - 120, 8, { dir: -90, spread: 300, speed: 420, size: 6 });
    if (e.o.i === 3) Sound.sfx('shnRoar', 1);
  },
  shnXClimb(e, G, A) { Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.6, 0.08]], panY: [[0, 0], [0.6, -60]] }, { dir: A.face }); Sound.sfx('shnSwing', 1); },
  shnXLeapFx(e, G, A) { Effects.spawn('speedlines', { dir: A.face, life: 0.4, n: 26, alpha: 0.4 }); Kairos.ramp(0.45, 0.5); Sound.sfx('shnSwingHeavy', 1); },
  shnXCutFx(e, G, A, D) {
    Kairos.impactFrame(2, { ink: SHN_INK_RGB, paper: SHN_PAPER_RGB });
    shnBurst(D.x, D.y - 160, 26, { dir: -90, spread: 360, speed: 900, size: 9 });
    Kairos.blur(D.x, D.y - 120, 0.8, 0.4);
    Kairos.wave(D.x, D.y - 100, { amp: 36, r: 640, life: 0.5 });
    Camera.shake(18, 0.4);
    Sound.sfx('shnSwingHeavy', 1, { pitch: 0.5 });
  },
  shnXSeal(e, G, A, D) { Kairos.light(D.x, -500, [255, 120, 90], 520, 1.2, 0.6); Kairos.shot({ dur: 0.6, panY: [[0, 0], [0.6, -80]], zoom: [[0, 0], [0.6, -0.08]] }, { dir: A.face }); Sound.sfx('shnJadeHum', 1, { pitch: 0.5 }); },
  shnXShards(e, G, A, D) { shnBurst(D.x, D.y - 120, 16, { dir: -90, spread: 360, speed: 620, size: 8 }); },
  shnXStampDown(e, G, A, D) { Kairos.shot('slam', { dir: A.face }); Camera.shake(10, 0.2); void D; },
  shnXShatter(e, G, A, D) {
    const x = D.x;
    // o carimbo: a marca, a onda de choque no chão e no ar, e então tudo estilhaça
    Effects.spawn('shnXStampMark', { x, life: 2.6 });
    Effects.spawn('shnXSealPrint', { life: 1.1 });
    Effects.spawn('shnRing', { x, r0: 60, r1: 620, w: 12, life: 0.6, gold: true });
    Effects.spawn('shnRing', { x, r0: 30, r1: 380, w: 8, life: 0.45 });
    Kairos.wave(x, -20, { amp: 44, r: 900, life: 0.7 });
    Decals.crack(x, 160, 12, 6);
    shnBurst(x, -140, 60, { dir: -90, spread: 360, speed: 1100, size: 10, k3: false });
    if (Kairos.gl) {
      Kairos.debris('shnShard', x, -150, 60, { spread: 360, speed: 1300, size: 11, life: 2.6, colors: SHN_COLORS, z: 160, vz: 340 });
      Kairos.debris('shnPlate', x, -200, 30, { spread: 360, speed: 1100, size: 12, life: 2.6, colors: SHN_COLORS, z: 120, vz: 260 });
      Kairos.debris('shnBi', x, -180, 12, { spread: 360, speed: 900, size: 14, life: 2.6, colors: SHN_COLORS.concat(SHN_GOLDS), z: 120, vz: 220 });
    }
    Kairos.grade({ sat: 1.12, tint: [0.98, 1.05, 1.0], contrast: 1.15 }, 0.6, 0.8);
    Kairos.light(x, -120, [200, 255, 215], 900, 0.6, 1);
    Camera.shake(16, 0.4);
    Sound.sfx('shnShatter', 1); Sound.sfx('shnGong', 1, { pitch: 0.8 }); Sound.sfx('shnSeal', 1);
  },
  shnXSettle(e, G, A) { const v = G.views[A.slot]; if (v && v.S) Effects.spawn('ring', { p: v.S.hip.slice(), r0: 10, r1: 90, w: 4, color: '150,235,170', life: 0.4 }); Sound.sfx('shnStoneChime', 0.7); },
});
