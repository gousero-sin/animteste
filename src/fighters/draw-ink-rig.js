// Mestre do Traço — o pincel desenhado e o aparelho. Aqui mora a pincelada (trcBrush), a peça que dá cara a tudo neste lutador:
// largura variável ao longo do caminho, cerdas separadas que se abrem e FALHAM quando o pincel está seco (a falha é buraco de
// verdade, deixa o fundo aparecer) e um halo de papel opcional, para o nanquim ler em palco escuro sem depender de `lighter`.
// Tudo com física pendurada no corpo: cerdas molhadas que arrastam e pingam, barba em três mechas, fitas do coque, as pontas da
// faixa, o borlão do cabo, a pedra de tinta no cinto e as duas mangas enormes (pano com a barra manchada). Só apresentação.
'use strict';

if (typeof V3_AIM_WEAPONS !== 'undefined') V3_AIM_WEAPONS.add('brush');   // no impacto, a ponta desenhada é a ponta da hitbox

const TRC_INK = '#0e0c0d', TRC_PAPER = '#ece5d2', TRC_RED = '#c8281e', TRC_RED_DARK = '#7f140e';
const TRC_BRISTLES = 7, TRC_BRISTLE_LEN = 54, TRC_BRISTLE_N = 5, TRC_FERRULE_U = 0.76;
const TRC_BEARD_N = 6;

// ruído determinístico: as falhas ficam no mesmo lugar enquanto a semente for a mesma
function trcHash(a, b, s) {
  const x = Math.sin(a * 12.9898 + b * 78.233 + s * 37.719) * 43758.5453;
  return x - Math.floor(x);
}
// reamostra uma polilinha por comprimento de arco; `upto` (0..1) corta o caminho, para o traço que está sendo desenhado
function trcResample(pts, step, upto = 1) {
  const n = pts.length;
  if (n < 2) return n ? [pts[0].slice(), [pts[0][0] + 0.5, pts[0][1] + 0.5]] : [];
  const L = [0];
  for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = L[n - 1] * upto;
  if (total < 0.5) return [pts[0].slice(), pts[0].slice()];
  const N = Math.max(2, Math.min(72, Math.ceil(total / step)));
  const out = [];
  let j = 0;
  for (let i = 0; i <= N; i++) {
    const s = total * i / N;
    while (j < n - 2 && L[j + 1] < s) j++;
    const d = L[j + 1] - L[j] || 1, u = clamp((s - L[j]) / d, 0, 1);
    out.push([lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)]);
  }
  return out;
}
// fita fechada de largura wf(u)
function trcRibbon(ctx, P, N, wf) {
  const n = P.length, Lx = [], Ly = [], Rx = [], Ry = [];
  for (let i = 0; i < n; i++) {
    const w = wf(i / (n - 1)) / 2;
    Lx.push(P[i][0] + N[i][0] * w); Ly.push(P[i][1] + N[i][1] * w);
    Rx.push(P[i][0] - N[i][0] * w); Ry.push(P[i][1] - N[i][1] * w);
  }
  ctx.beginPath();
  ctx.moveTo(Lx[0], Ly[0]);
  for (let i = 1; i < n; i++) ctx.lineTo(Lx[i], Ly[i]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rx[i], Ry[i]);
  ctx.closePath();
}
// A PINCELADA. o: { w, col, dry 0..1, seed, start, end (largura relativa nas pontas), strips, step, upto, halo, haloCol, peak (onde a mão aperta) }
function trcBrush(ctx, pts, o) {
  const W = o.w, step = o.step || 7;
  const P = trcResample(pts, step, o.upto === undefined ? 1 : o.upto);
  const n = P.length;
  if (n < 2) return;
  const N = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    N.push([-dy / d, dx / d]);
  }
  const seed = o.seed || 1, dry = clamp(o.dry || 0, 0, 1), s0 = o.start === undefined ? 0.55 : o.start, s1 = o.end === undefined ? 0.28 : o.end, peak = o.peak === undefined ? 0.16 : o.peak;
  const wf = u => {
    const body = u < peak ? lerp(s0, 1, u / peak) : lerp(1, s1, Math.pow((u - peak) / (1 - peak), 1.5));
    return W * body * (0.92 + trcHash(Math.floor(u * 11), 3, seed) * 0.16);
  };
  ctx.lineJoin = 'round';
  if (o.halo) {
    ctx.fillStyle = o.haloCol || 'rgba(236,229,210,0.8)';
    trcRibbon(ctx, P, N, u => wf(u) + o.halo * 2);
    ctx.fill();
  }
  // o miolo: molhado, é quase tudo; seco, sobra um fio e as cerdas falham em volta
  ctx.fillStyle = o.col || TRC_INK; ctx.strokeStyle = o.col || TRC_INK;
  const core = lerp(1, 0.34, dry), reach = 1 - dry * 0.45;
  const nCore = Math.max(2, Math.ceil((n - 1) * reach) + 1);
  if (core > 0.05 && nCore >= 2) {
    trcRibbon(ctx, P.slice(0, nCore), N.slice(0, nCore), u => wf(u * reach) * core);
    ctx.fill();
  }
  // as cerdas: fios paralelos, cada um com as próprias falhas. Quanto mais seco e mais para o fim, mais buraco.
  // Molhado e fino, o miolo já é a pincelada: nada de fios. Todos os fios saem num caminho só (um único stroke por pincelada)
  const base = o.strips || 6;
  if (dry < 0.2 && W <= 9) return;
  const strips = dry < 0.2 ? Math.min(base, 2) : base, lw = Math.max(1, W / base * (1.05 + (1 - dry) * 0.4));
  ctx.lineCap = lw > 5 ? 'round' : 'butt';
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (let k = 0; k < strips; k++) {
    const v = strips === 2 ? (k ? 0.86 : -0.86) : (k + 0.5) / strips * 2 - 1, av = Math.abs(v);
    let open = false;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), hole = (0.05 + dry * (0.32 + u * 0.95)) * (0.42 + av * 0.75);
      if (trcHash(k * 3 + 1, Math.floor(i / (2 + k % 3)) * 7, seed) < hole) { open = false; continue; }
      const w = wf(u) * 0.5 * (1 + (dry * 0.25) * u) * v;
      const x = P[i][0] + N[i][0] * w, y = P[i][1] + N[i][1] * w;
      if (open) ctx.lineTo(x, y); else { ctx.moveTo(x, y); ctx.lineTo(x + 0.01, y); open = true; }
    }
  }
  ctx.stroke();
}
// pingo cheio, irregular: mancha opaca de nanquim
function trcBlot(ctx, x, y, r, seed, col = TRC_INK, sx = 1, sy = 1) {
  ctx.fillStyle = col;
  ctx.beginPath();
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, q = r * (0.72 + trcHash(i, 11, seed) * 0.56);
    const px = x + Math.cos(a) * q * sx, py = y + Math.sin(a) * q * sy;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = trcHash(i, 5, seed) * TAU, d = r * (1.2 + trcHash(i, 6, seed) * 1.0);
    circle(ctx, x + Math.cos(a) * d * sx, y + Math.sin(a) * d * sy, r * (0.05 + trcHash(i, 7, seed) * 0.13)); ctx.fill();
  }
}

// referencial do tronco e da cabeça
function trcFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const trcAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function trcHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
function trcHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k - H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k - H.uy * ly * hr];
}

// pingo: partícula de canvas (barata; pingo constante não pode manter o pós do Kairos ligado) e, de vez em quando, a marca no chão
function trcDrip(x, y, vx = 0, speed = 60, size = 4) {
  if (typeof Particles === 'undefined') return;
  Particles.spawn(PT.DEBRIS, x, y, vx, speed, { life: 1.6, size: size * 0.8, drag: 0.3, grav: 1500, rgb: [14, 12, 13] });
  if (Math.random() < 0.35) Decals.scorch(x + vx * 0.2, 5 + Math.random() * 6, '14,12,13', 0.7);
}

const TRC_SLEEVE = { type: 'strip', cols: 3, rows: 7, w: 38, len: 70, color: '#e6dfca', edge: null, line: 'rgba(0,0,0,0)', tatter: 0, wind: 110, lift: 0.22, flare: 0.5, grav: 1650 };

// a saia: duas peças físicas presas às coxas; o desenho as junta numa massa só
const TRC_SKIRT = { type: 'strip', at: 0.05, cols: 3, rows: 7, w: 40, len: 88, color: '#000', tatter: 0, wind: 34, lift: 0.1, flare: 0.42, grav: 2100 };
// todo o pano dele, para os sopros dos golpes
const trcAllCloth = view => view.cloths.concat(view.extra && view.extra.skirtF ? [view.extra.skirtF, view.extra.skirtB] : []);

function trcAttach(view) {
  const ex = {
    F: null, t: 0, wet: 1, heat: 0,
    bristles: Array.from({ length: TRC_BRISTLES }, (_, i) => new PhysRope(TRC_BRISTLE_N, TRC_BRISTLE_LEN * (0.84 + (1 - Math.abs(i - 3) / 3) * 0.16), { grav: 1200, damp: 0.93, floor: -1 })),
    beard: [new PhysRope(TRC_BEARD_N, 62, { grav: 1300, damp: 0.955 }), new PhysRope(TRC_BEARD_N, 74, { grav: 1300, damp: 0.955 }), new PhysRope(TRC_BEARD_N, 52, { grav: 1300, damp: 0.955 })],
    bunA: new PhysRope(5, 44, { grav: 1200, damp: 0.965 }), bunB: new PhysRope(5, 34, { grav: 1200, damp: 0.965 }),
    beltA: new PhysRope(6, 38, { grav: 1500, damp: 0.97 }), beltB: new PhysRope(6, 50, { grav: 1500, damp: 0.97 }),
    tassel: new PhysRope(4, 24, { grav: 1400, damp: 0.96 }),
    stone: new PhysRope(4, 26, { grav: 1700, damp: 0.985 }),
    sleeveF: null, sleeveB: null, skirtF: null, skirtB: null, tip: [0, 0], lastTip: null, tipV: 0, dripT: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F;
    ex.t++;
    if (!ex.sleeveF) {
      ex.sleeveB = new Cloth(Object.assign({}, TRC_SLEEVE, { bone: ['eB', 'hB'], at: 0.32, color: '#cdc5ae', seed: 3 }), S.R);
      ex.sleeveF = new Cloth(Object.assign({}, TRC_SLEEVE, { bone: ['eF', 'hF'], at: 0.32, seed: 6 }), S.R);
      ex.skirtB = new Cloth(Object.assign({}, TRC_SKIRT, { bone: ['hip', 'kB'], seed: 9 }), S.R);
      ex.skirtF = new Cloth(Object.assign({}, TRC_SKIRT, { bone: ['hip', 'kF'], seed: 17 }), S.R);
    }
    const Fr = trcFrame(S), H = trcHeadFrame(S), s = S.R.s, wt = Math.max(0.5, Fr.fa);
    ex.wet = approach(ex.wet, clamp((F.trcInk === undefined ? 100 : F.trcInk) / 60, 0.1, 1), 0.04);
    ex.heat = lerp(ex.heat, clamp(S.P[PX.glow], 0, 1), 0.2);
    // barba, fitas do coque, faixa: cordas presas ao corpo
    for (let i = 0; i < 3; i++) ex.beard[i].step(trcHeadPt(S, H, 0.34 + i * 0.18, 0.82 + (i === 1 ? 0.1 : 0)), null, live);
    const bun = trcHeadPt(S, H, -0.3, -1.42);
    ex.bunA.step(bun, null, live); ex.bunB.step([bun[0] - Fr.f * 2, bun[1] + 2], null, live);
    const belt = trcAt(S, Fr, 8 * s, 14 * s * wt);
    ex.beltA.step(belt, null, live); ex.beltB.step([belt[0] + 2, belt[1] + 2], null, live);
    // a pedra de tinta: pendurada no cinto; molhando ou batendo com ela, vem para a mão de trás
    const nk = Math.round(S.P[PX.nk]);
    const strap = trcAt(S, Fr, 4 * s, -13 * s * wt);
    ex.stone.step(strap, nk === 3 ? [S.hB[0] + Fr.f * 3, S.hB[1] + 4] : null, live);
    if (S.tip && S.butt) {
      const dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const fx = S.butt[0] + dx * TRC_FERRULE_U, fy = S.butt[1] + dy * TRC_FERRULE_U;
      ex.ferrule = [fx, fy];
      ex.tassel.step(S.butt, null, live);
      const seg = TRC_BRISTLE_LEN / (TRC_BRISTLE_N - 1), spread = lerp(2.6, 5.4, 1 - ex.wet);
      for (let j = 0; j < TRC_BRISTLES; j++) {
        const c = j - (TRC_BRISTLES - 1) / 2, R = ex.bristles[j], b0 = [fx + nx * c * 1.1, fy + ny * c * 1.1];
        R.step(b0, null, live);
        if (!live) continue;
        // as cerdas têm alguma rigidez: voltam a seguir o eixo, cada vez menos em direção à ponta (e fecham na ponta se estão molhadas)
        const P = R.pts;
        for (let i = 1; i < P.length; i++) {
          // molhadas, as cerdas fecham num bico; secas, abrem em leque
          const u = i / (P.length - 1), belly = Math.sin(Math.min(1, u * 1.02) * Math.PI) * 0.9 * ex.wet + u * (1 - ex.wet);
          const k = lerp(0.5, 0.11, u), lat = c * spread * belly;
          P[i][0] += (b0[0] + ux * seg * i + nx * lat - P[i][0]) * k;
          P[i][1] += (b0[1] + uy * seg * i + ny * lat - P[i][1]) * k;
        }
      }
      ex.tip = ex.bristles[3].pts[TRC_BRISTLE_N - 1];
      if (live && typeof Particles !== 'undefined') {
        const v = ex.lastTip ? Math.hypot(ex.tip[0] - ex.lastTip[0], ex.tip[1] - ex.lastTip[1]) * 60 : 0;
        ex.tipV = v; ex.lastTip = ex.tip.slice();
        // goteja: devagar parado, depressa quando chicoteia. Seco, não pinga
        if (ex.wet > 0.34 && --ex.dripT <= 0) {
          ex.dripT = v > 500 ? 4 : 34 + (ex.t % 19);
          trcDrip(ex.tip[0], ex.tip[1], v > 500 ? F.vx * 0.3 + (ex.tip[0] - fx) * 2 : 0, v > 500 ? 280 : 40);
        }
      }
    }
    for (const cl of [ex.sleeveB, ex.sleeveF, ex.skirtB, ex.skirtF]) cl.step(S, F, live, view.t / 60);
  };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    for (const r of ex.beard) r.kick(e.px, e.py, d * m * 0.8, -m * 0.5, 160);
    ex.beltA.kick(e.px, e.py, d * m, -m * 0.5, 200); ex.beltB.kick(e.px, e.py, d * m * 0.8, -m * 0.3, 200);
    ex.stone.kick(e.px, e.py, d * m * 1.2, -m * 0.6, 200);
    for (const r of ex.bristles) r.kick(e.px, e.py, d * m, -m * 0.4, 220);
    if (ex.sleeveF) for (const cl of [ex.sleeveF, ex.sleeveB, ex.skirtF, ex.skirtB]) clothGust(cl, d * m, -m * 0.3);
  };
  ex.recoil = (e) => { for (const r of ex.bristles) r.kick(ex.tip[0], ex.tip[1], -(e.dir || 1) * 600, -300, 120); };
  return ex;
}

// ---------- o pincel ----------
function trcDrawBrush(ctx, S, view, env) {
  if (!S.tip || !S.butt) return;
  const ex = view.extra, s = S.R.s, b = S.butt, t = S.tip;
  const u = TRC_FERRULE_U, fx = lerp(b[0], t[0], u), fy = lerp(b[1], t[1], u);
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  // borlão vermelho no fim do cabo: o único vermelho do pincel
  if (ex && ex.tassel.ready) {
    const pts = catmullPts(ex.tassel.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = TRC_RED_DARK; taper(ctx, pts, 7, 9); ctx.fill();
    ctx.fillStyle = TRC_RED; taper(ctx, pts, 4.4, 6.6); ctx.fill();
  }
  // a haste: bambu laqueado, com os nós
  ctx.lineCap = 'butt';
  ctx.strokeStyle = TRC_INK; ctx.lineWidth = 9.5 * s;
  poly(ctx, [b, [fx, fy]]); ctx.stroke();
  ctx.strokeStyle = '#4a3b2a'; ctx.lineWidth = 6.5 * s;
  poly(ctx, [b, [fx, fy]]); ctx.stroke();
  ctx.strokeStyle = '#8c7650'; ctx.lineWidth = 1.6 * s;
  poly(ctx, [[b[0] + nx * 1.6 * s, b[1] + ny * 1.6 * s], [fx + nx * 1.6 * s, fy + ny * 1.6 * s]]); ctx.stroke();
  ctx.strokeStyle = TRC_INK; ctx.lineWidth = 2.2 * s;
  for (const k of [0.1, 0.27, 0.45, 0.63]) {
    const x = lerp(b[0], t[0], k), y = lerp(b[1], t[1], k);
    poly(ctx, [[x - nx * 5.4 * s, y - ny * 5.4 * s], [x + nx * 5.4 * s, y + ny * 5.4 * s]]); ctx.stroke();
  }
  // as cerdas: cada mecha é uma fita afinada; o conjunto faz o bulbo molhado
  if (ex && ex.bristles[0].ready) {
    const wet = ex.wet;
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < TRC_BRISTLES; j++) {
        if (!pass && j !== 0 && j !== TRC_BRISTLES - 1) continue;
        const pts = catmullPts(ex.bristles[j].pts.map(p => [p[0], p[1]]), 2);
        const c = Math.abs(j - (TRC_BRISTLES - 1) / 2), w0 = (7 - c * 0.6) * s * (pass ? 1 : 1.3);
        ctx.fillStyle = pass ? (wet > 0.34 ? TRC_INK : '#3a3836') : 'rgba(236,229,210,0.55)';
        taper(ctx, pts, w0, 1 + wet * (pass ? 0.8 : 2)); ctx.fill();
      }
    }
    // brilho de molhado na barriga do bulbo
    if (wet > 0.5) {
      const r = ex.bristles[2].pts;
      ctx.strokeStyle = 'rgba(236,229,210,0.5)'; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
      poly(ctx, [r[1], r[2]]); ctx.stroke();
    }
  }
  // virola: papel amarrado com linha vermelha
  ctx.lineCap = 'butt';
  ctx.strokeStyle = TRC_INK; ctx.lineWidth = 16 * s;
  const fa = lerp(b[0], t[0], u - 0.035), fb = lerp(b[1], t[1], u - 0.035), fc = lerp(b[0], t[0], u + 0.012), fd = lerp(b[1], t[1], u + 0.012);
  poly(ctx, [[fa, fb], [fc, fd]]); ctx.stroke();
  ctx.strokeStyle = TRC_PAPER; ctx.lineWidth = 12.8 * s;
  poly(ctx, [[lerp(fa, fc, 0.05), lerp(fb, fd, 0.05)], [lerp(fa, fc, 0.95), lerp(fb, fd, 0.95)]]); ctx.stroke();
  ctx.strokeStyle = TRC_RED; ctx.lineWidth = 2.6 * s;
  for (const k of [0.3, 0.7]) {
    const x = lerp(fa, fc, k), y = lerp(fb, fd, k);
    poly(ctx, [[x - nx * 6.2 * s, y - ny * 6.2 * s], [x + nx * 6.2 * s, y + ny * 6.2 * s]]); ctx.stroke();
  }
  void env;
}

// ---------- carimbo e pedra ----------
function trcDrawSeal(ctx, x, y, a, s) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = TRC_RED_DARK; ctx.strokeStyle = TRC_INK; ctx.lineWidth = 1.8;
  ctx.fillRect(-8 * s, -9 * s, 16 * s, 18 * s); ctx.strokeRect(-8 * s, -9 * s, 16 * s, 18 * s);
  ctx.fillStyle = TRC_RED; ctx.fillRect(-5 * s, -9 * s, 8 * s, 18 * s);
  ctx.fillStyle = '#2a2320'; ctx.fillRect(-8 * s, -13 * s, 16 * s, 5 * s);
  ctx.restore();
}
function trcDrawStone(ctx, ex, S) {
  if (!ex || !ex.stone.ready) return;
  const s = S.R.s, P = ex.stone.pts, e = P[P.length - 1], a = P[P.length - 2], ang = Math.atan2(e[1] - a[1], e[0] - a[0]) - Math.PI / 2;
  ctx.strokeStyle = TRC_INK; ctx.lineWidth = 2; ctx.lineCap = 'round';
  poly(ctx, P.map(p => [p[0], p[1]])); ctx.stroke();
  ctx.save();
  ctx.translate(e[0], e[1]); ctx.rotate(ang);
  ctx.fillStyle = '#2c2a2b'; ctx.strokeStyle = TRC_PAPER; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-8.5 * s, 0, 17 * s, 12 * s, 2.5 * s); ctx.fill(); ctx.stroke();
  // o poço de tinta: cheio ou seco, é a mesma leitura da barra
  const wet = ex.wet;
  ctx.fillStyle = wet > 0.34 ? '#050404' : '#57534e';
  ctx.beginPath(); ctx.ellipse(0, 6 * s, 5.4 * s, 3.2 * s, 0, 0, TAU); ctx.fill();
  if (wet > 0.34) { ctx.fillStyle = 'rgba(236,229,210,0.55)'; ctx.beginPath(); ctx.ellipse(-2 * s, 5 * s, 1.6 * s, 0.7 * s, -0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
