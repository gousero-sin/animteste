// Micélia: o supremo PRIMAVERA DEBAIXO DA TERRA (só apresentação; posições e danos em moves/micelia-extra.js,
// CINE.mclPrimavera). Quatro tempos:
//  1. (4 a 34) a câmera DESCE para dentro da terra: a superfície sobe e sai do quadro, e o corte do solo toma a tela, com
//     camadas, pedras e as raízes que saem das mãos dela.
//  2. (34 a 96) os fios: um Gray-Scott 2D de 260×130 cresce de verdade na terra, semeado pela ponta de cada fio (cinco passos por quadro) e, por cima dele, fios
//     nítidos se ramificam até os pés do rival e o DESENHAM por baixo, osso por osso, de pé e de braços abertos, no tamanho dele.
//  3. (96 a 164) a câmera sobe de estalo e tudo brota em quatro pulsos: cada bosque é mais alto e ergue o rival no chapéu.
//  4. (166 a 238) o botão do cogumelo do tamanho do palco sobe com o rival em cima e, no golpe final, ABRE O CHAPÉU.
'use strict';

// o campo da terra: 260×130 células de 4 u; difusão curta, para a teia sair fina (uma volta a cada 24 u)
const MCL_XN = 260, MCL_XM = 130, MCL_XC = 4, MCL_XY = -440, MCL_XSTEPS = 5;
const mclXOn = M => M && M.cine && M.cine.id === 'mclPrimavera';
const mclXF = env => env.M.cine.f + (env.alpha || 0);
// a altura da superfície: 40 u abaixo do chão (fora do corte) até 980 u acima, e de volta
function mclXTop(f) { return f < 60 ? lerp(60, -980, Ease.io(clamp((f - 4) / 30, 0, 1))) : lerp(-980, 200, Ease.i(clamp((f - 88) / 15, 0, 1))); }

// ---------- o campo da terra ----------
function mclXField() {
  const n = MCL_XN * MCL_XM;
  return { u: new Float32Array(n).fill(1), v: new Float32Array(n), u2: new Float32Array(n), v2: new Float32Array(n), cv: null, img: null };
}
function mclXSeed(Q, px, py, r) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const i = clamp(Math.round(py + y), 1, MCL_XM - 2) * MCL_XN + clamp(Math.round(px + x), 1, MCL_XN - 2); Q.u[i] = 0.45; Q.v[i] = 0.4; }
}
function mclXStep(Q) {
  const N = MCL_XN, H = MCL_XM, { u, v, u2, v2 } = Q, F = 0.042, K = 0.0605;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x, a = u[i], b = v[i], w = a * b * b;
    u2[i] = a + 0.09 * (u[i - 1] + u[i + 1] + u[i - N] + u[i + N] - 4 * a) - w + F * (1 - a);
    v2[i] = b + 0.045 * (v[i - 1] + v[i + 1] + v[i - N] + v[i + N] - 4 * b) + w - (F + K) * b;
  }
  for (let i = 0; i < N; i++) { u2[i] = u2[(H - 1) * N + i] = 1; v2[i] = v2[(H - 1) * N + i] = 0; }
  for (let i = 0; i < H; i++) { u2[i * N] = u2[i * N + N - 1] = 1; v2[i * N] = v2[i * N + N - 1] = 0; }
  Q.u = u2; Q.u2 = u; Q.v = v2; Q.v2 = v;
}
function mclXCanvas(Q) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  if (!Q.cv) { Q.cv = document.createElement('canvas'); Q.cv.width = MCL_XN; Q.cv.height = MCL_XM; const c = Q.cv.getContext('2d'); if (!c || !c.createImageData) return (Q.cv = null); Q.img = c.createImageData(MCL_XN, MCL_XM); }
  // a borda viva da mancha é marfim; o miolo, coral escuro
  const d = Q.img.data, v = Q.v;
  for (let i = 0, j = 0; i < v.length; i++, j += 4) { const a = clamp((v[i] - 0.1) * 12, 0, 1), rim = clamp(1.25 - Math.abs(v[i] - 0.17) * 16, 0, 1); d[j] = 132 + rim * 112; d[j + 1] = 58 + rim * 156; d[j + 2] = 66 + rim * 118; d[j + 3] = a * (150 + rim * 90); }
  Q.cv.getContext('2d').putImageData(Q.img, 0, 0);
  return Q.cv;
}

// ---------- os fios até o rival ----------
// os ossos do rival na vista, do chão para a cabeça, com a largura de cada um e o quadro em que é desenhado
function mclXBones(S) {
  const s = S.R.s, mid = mclMix(S.hip, S.neck, 0.5);
  return [[S.fF, S.kF, 13, 62], [S.fB, S.kB, 13, 62], [S.kF, S.hip, 17, 68], [S.kB, S.hip, 17, 68], [S.hip, mid, 26, 73], [mid, S.neck, 28, 77], [S.sh, S.eF, 13, 80], [S.sh, S.eB, 13, 80], [S.eF, S.hF, 10, 84], [S.eB, S.hB, 10, 84]].map(b => [b[0], b[1], b[2] * s, b[3]]);
}
// o rival de pé e de braços abertos, no tamanho dele: a figura que os fios desenham (a pose do golpe, encolhida, não se lê)
function mclXPose(cx, S) {
  const s = S.R.s, hr = S.R.hr, at = (x, y) => [cx + x * s, y * s];
  return { R: S.R, fF: at(36, -2), fB: at(-36, -2), kF: at(25, -46), kB: at(-25, -46), hip: at(0, -92), neck: at(0, -150), sh: at(0, -144), eF: at(36, -132), eB: at(-36, -132), hF: at(60, -168), hB: at(-60, -168), head: [cx, -150 * s - hr * 1.15] };
}
function mclXPaths(e, S, root0) {
  const out = [], foot = S ? [S.fF, S.fB, S.fF, S.fB, S.kF, S.kB, S.hip] : [[e.cx, 0]];
  for (let i = 0; i < 34; i++) {
    const h = q => mclHash(i * 13.7 + q * 3.1), own = i < 12, root = [root0[0] + (h(7) - 0.5) * (own ? 150 : 420), root0[1]], tg = foot[i % foot.length];
    const end = own ? [tg[0] + (h(1) - 0.5) * 16, tg[1] + (h(2) - 0.2) * 14] : [e.cx + (h(1) - 0.5) * 1100, -480 + h(2) * 600];
    const fork = mclMix(root, end, 0.24 + h(3) * 0.3), a = [fork[0] + (h(4) - 0.5) * 120, fork[1] + (h(5) - 0.5) * 120], p = [];
    for (let k = 0; k <= 18; k++) {
      const u = k / 18, q = mclMix(mclMix(root, a, u), mclMix(a, end, u), u), w = Math.sin(Math.PI * u) * 15;
      p.push([q[0] + Math.sin(u * 15 + i * 2) * w, q[1] + Math.cos(u * 12 + i) * w]);
    }
    out.push({ p, w: own ? 4.6 : 2.8, t0: own ? 9 + h(6) * 16 : 12 + h(6) * 34, own, seed: i });
  }
  return out;
}

FXD.mclXSoil = {
  layer: 'front', life: 8,
  step(e, age, env) {
    const M = env.M;
    if (!mclXOn(M)) return;
    const f = M.cine.f;
    if (f < 14 || f > 96) return;
    if (!e.Q) e.Q = mclXField();
    // a ponta de cada fio semeia a terra por onde passa: a teia nasce dos fios
    if (f % 2 === 0) for (const q of e.paths || []) { const k = mclXGrow(q, f); if (k <= 0 || k >= 1) continue; const t = q.p[Math.round(k * (q.p.length - 1))]; mclXSeed(e.Q, (t[0] - e.cx) / MCL_XC + MCL_XN / 2 + (mclHash(f + q.seed) - 0.5) * 12, (t[1] - MCL_XY) / MCL_XC, 1); }
    for (let i = 0; i < MCL_XSTEPS; i++) mclXStep(e.Q);
  },
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mclXOn(M)) { e.life = age; return; }
    const f = mclXF(env), top = mclXTop(f), L = e.cx - 1500, R = e.cx + 1500, B = 700;
    if (f < 4 || f > 104) return;
    const A = M.fighters[M.cine.a], V = typeof G !== 'undefined' && G && G.views ? G.views : [], S = V[1 - A.slot] && V[1 - A.slot].S;
    // o corte: borda irregular em cima, cinco camadas que descem mais claras para mais escuras
    const edge = (y, amp, k) => { const p = []; for (let x = L; x <= R; x += 60) p.push([x, y + Math.sin(x * 0.011 + k) * amp + (mclHash(x * 0.13 + k) - 0.5) * amp * 1.3]); return p; };
    const bands = [[0, '#5a3a30'], [70, '#472b27'], [250, '#371f20'], [520, '#29161a'], [900, '#1c0f14']];
    bands.forEach(([d, c], i) => { if (top + d > B) return; const p = edge(top + d, i ? 16 : 7, i * 5); poly(ctx, p.concat([[R, B], [L, B]])); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); poly(ctx, p); ctx.strokeStyle = i ? 'rgba(20,10,12,0.5)' : MCL_INK; ctx.lineWidth = i ? 3 : 6; ctx.stroke(); });
    // a película branca da colônia na superfície
    poly(ctx, edge(top + 7, 5, 0)); ctx.strokeStyle = 'rgba(253,243,223,0.9)'; ctx.lineWidth = 5; ctx.stroke();
    // pedras e bolsões
    for (let i = 0; i < 46; i++) {
      const x = L + mclHash(i * 1.9) * 3000, y = top + 50 + mclHash(i * 4.7) * 1250, r = 7 + mclHash(i * 8.3) * 20;
      if (y > 260 || y < -760) continue;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r * 0.85, mclHash(i) * 3, 0, TAU); ctx.fillStyle = i % 3 ? '#6e5347' : '#87695a'; ctx.fill(); ctx.strokeStyle = 'rgba(20,10,12,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.5, 3.4, 4.9); ctx.strokeStyle = 'rgba(255,226,200,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    }
    // as raízes que descem das mãos dela e atravessam as camadas
    const rx = A.x + e.side * 46, dep = clamp((f - 6) / 22, 0, 1);
    for (let i = 0; i < 6; i++) { const p = []; for (let k = 0; k <= 16; k++) { const u = k / 16; p.push([rx + (i - 2.5) * 9 * (1 + u * 3) + Math.sin(u * 9 + i * 2) * 13 * u + e.side * u * 60, top + u * 640 * dep]); } mclXThread(ctx, p, 8 - i * 0.6, 1); }
    if (f < 9) return;
    // o Gray-Scott, vivo, por baixo dos fios nítidos
    const show = clamp((f - 12) / 10, 0, 1), rise = top + 980;
    ctx.save(); ctx.translate(0, rise); ctx.globalAlpha = 0.8 * show;
    const cv = e.Q && mclXCanvas(e.Q);
    if (cv) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(cv, e.cx - MCL_XN * MCL_XC / 2, MCL_XY, MCL_XN * MCL_XC, MCL_XM * MCL_XC);
    }
    ctx.globalAlpha = 1;
    if (!e.pose && S) e.pose = mclXPose(e.cx, S);
    if (!e.paths && e.pose) e.paths = mclXPaths(e, e.pose, [e.cx - e.side * 150, -470]);
    for (const q of e.paths || []) {
      const k = mclXGrow(q, f);
      if (k <= 0) continue;
      const n = Math.max(2, Math.round(1 + k * (q.p.length - 1))), p = q.p.slice(0, n);
      mclXThread(ctx, p, q.w, 1);
      // galhos curtos ao longo do fio e a ponta acesa que corre
      ctx.beginPath(); for (let j = 3; j < n - 1; j += 3) { const a = q.p[j], d = mclHash(q.seed * 7 + j) > 0.5 ? 1 : -1, t = mclPerp(q.p[j - 1], q.p[j + 1], d * 26); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0] + t[0] * 0.6, a[1] + t[1] * 0.6, a[0] + t[0] + (q.p[j + 1][0] - a[0]) * 1.4, a[1] + t[1] + (q.p[j + 1][1] - a[1]) * 1.4); } ctx.strokeStyle = '#FFF6E4'; ctx.lineWidth = q.w * 0.36; ctx.stroke();
      if (k < 1) { const t = p[p.length - 1]; ctx.fillStyle = 'rgba(191,232,197,0.55)'; circle(ctx, t[0], t[1], 13); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(ctx, t[0], t[1], 4.4); ctx.fill(); }
    }
    if (e.pose) mclXDrawn(ctx, e.pose, f);
    ctx.restore();
  },
};
const mclXGrow = (q, f) => Ease.io(clamp((f - q.t0) / 26, 0, 1));
function mclXThread(ctx, p, w, a) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = a;
  poly(ctx, p); ctx.strokeStyle = MCL_INK; ctx.lineWidth = w + 3.4; ctx.stroke(); ctx.strokeStyle = '#f3dfc0'; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,248,0.85)'; ctx.lineWidth = w * 0.32; ctx.stroke();
}
// o rival desenhado pelos fios: cada osso é um feixe trançado que cresce do chão para a cabeça
function mclXDrawn(ctx, S, f) {
  const bones = mclXBones(S), hk = clamp((f - 80) / 8, 0, 1), beat = f > 88 ? 0.5 + 0.5 * Math.sin((f - 88) * 0.9) : 0;
  if (f < 60) return;
  ctx.lineCap = 'round';
  const seg = b => { const k = Ease.o(clamp((f - b[3]) / 7, 0, 1)); return k > 0 ? [b[0], mclMix(b[0], b[1], k), k] : null; };
  for (const [col, add, m] of [['rgba(191,232,197,0.35)', 22, 1], [MCL_INK, 7, 1], ['#7a3040', 0, 1]]) for (const b of bones) { const q = seg(b); if (!q) continue; ctx.strokeStyle = col; ctx.lineWidth = b[2] * m + add; ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.stroke(); }
  const hr = S.R.hr;
  if (hk > 0) { ctx.fillStyle = 'rgba(191,232,197,0.35)'; circle(ctx, S.head[0], S.head[1], hr * hk + 11); ctx.fill(); ctx.fillStyle = MCL_INK; circle(ctx, S.head[0], S.head[1], hr * hk + 3.5); ctx.fill(); ctx.fillStyle = '#7a3040'; circle(ctx, S.head[0], S.head[1], hr * hk); ctx.fill(); }
  // o trançado: três fios por osso, em senos defasados
  ctx.strokeStyle = beat > 0.5 ? '#ffffff' : '#FFF3DA'; ctx.lineWidth = 2.6; ctx.beginPath();
  for (const b of bones) {
    const q = seg(b); if (!q) continue;
    const nn = mclPerp(b[0], b[1], b[2] * 0.42);
    for (let j = 0; j < 3; j++) for (let k = 0; k <= 10; k++) { const u = k / 10 * q[2], c = mclMix(b[0], b[1], u), w = Math.sin(u * 9 + j * 2.1); if (k) ctx.lineTo(c[0] + nn[0] * w, c[1] + nn[1] * w); else ctx.moveTo(c[0] + nn[0] * w, c[1] + nn[1] * w); }
  }
  if (hk > 0) for (let j = 0; j < 4; j++) for (let k = 0; k <= 18; k++) { const a = k / 18 * TAU, r = hr * hk * (0.24 + j * 0.2) * (1 + Math.sin(a * 5 + j) * 0.12), x = S.head[0] + Math.cos(a) * r, y = S.head[1] + Math.sin(a) * r; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
}

// ---------- os quatro bosques e o cogumelo do palco ----------
const MCL_X_GIANT = 166;
FXD.mclXGrove = {
  layer: 'back', life: 9,
  step(e, age, env) { if (mclXOn(env.M)) e.f = env.M.cine.f; else { e.f += 1; if (e.gone === undefined) e.gone = e.f; } },
  draw(ctx, e, age, env) {
    const on = mclXOn(env.M), f = on ? mclXF(env) : e.f, out = e.gone === undefined ? 1 : 1 - clamp((f - e.gone) / 34, 0, 1), D = env.M.fighters[1 - e.slot];
    if (out <= 0) { e.life = age; return; }
    if (f < 96) return;
    // a luz da cena: um poente de vinho e coral atrás de tudo
    ctx.globalAlpha = 0.75 * clamp((f - 100) / 20, 0, 1) * out;
    const g = ctx.createLinearGradient(0, -900, 0, 40); g.addColorStop(0, 'rgba(58,20,34,0.92)'); g.addColorStop(0.6, 'rgba(143,60,70,0.7)'); g.addColorStop(1, 'rgba(229,138,116,0.35)');
    ctx.fillStyle = g; ctx.fillRect(e.cx - 1700, -1300, 3400, 1300);
    ctx.globalAlpha = Math.min(1, out * 1.5);
    const sink = Ease.i(1 - out);
    MCL_X_PULSES.forEach(([p], k) => {
      if (f < p - 2) return;
      const u = f - p + 2, up = (u < 6 ? Ease.back(u / 6) : 1 + 0.07 * Math.exp(-(u - 6) * 0.2) * Math.sin(u)) * (1 - sink), n = 6 + k * 2;
      for (let i = 0; i < n; i++) {
        const h = q => mclHash(k * 41 + i * 7.3 + q), d = i % 2 ? 1 : -1, x = e.cx + d * (46 + k * 46 + h(1) * 150 + (i >> 1) * 22), y = 2 + h(2) * 9;
        mclShroom(ctx, x, y, (30 + k * 24 + h(3) * 46) * up, { tone: (i + k) % 3, open: clamp(u / 8, 0, 1), lean: d * (0.05 + h(4) * 0.16) });
      }
    });
    // o cogumelo do meio carrega o rival: a altura do chapéu é a altura dele
    if (f >= MCL_X_PULSES[0][0] && f < MCL_X_GIANT + 8) { const h = Math.max(16, -D.y - 2); mclShroom(ctx, e.cx, 3, h, { w: 56, ch: Math.min(44, h * 0.6), sw: 12, tone: 0, ink: 3 }); }
    if (f >= MCL_X_GIANT) mclXGiant(ctx, e, f, 1 - sink);
  },
};
function mclXGiant(ctx, e, f, live) {
  const F1 = MCL_X_FINAL, bud = Ease.io(clamp((f - MCL_X_GIANT) / 20, 0, 1)), op = f < F1 - 2 ? 0 : Math.min(1.08, Ease.back(clamp((f - F1 + 2) / 13, 0, 1))), squeeze = f > F1 - 12 && f < F1 - 2 ? 1 - 0.09 * Math.sin((f - F1 + 12) / 10 * Math.PI) : 1;
  const h = lerp(204 * bud, 410, op) * squeeze * live, sway = Math.sin(f * 0.07) * 0.006;
  if (h < 4) return;
  // a terra rasgada em volta do pé
  ctx.fillStyle = '#4a2c28'; ctx.strokeStyle = MCL_INK; ctx.lineWidth = 3;
  for (let i = -4; i <= 4; i++) { const x = e.cx + i * 27, r = 17 - Math.abs(i) * 1.6; ctx.beginPath(); ctx.moveTo(x - r, 7); ctx.lineTo(x - r * 0.3 + i, -r * 1.2 * bud); ctx.lineTo(x + r, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const w = lerp(86, 292, op), ch = lerp(150 * Math.max(0.3, bud), 178, op), sw = lerp(30, 42, op);
  mclShroom(ctx, e.cx, 5, h, { w, ch, sw, ink: 5, open: 1, lean: sway, tone: 0 });
  const ty = 5 - h + ch * 0.75;
  if (op > 0.2) {
    // as lamelas do cogumelo aberto e o anel rasgado do véu na haste
    ctx.save(); ctx.globalAlpha *= clamp(op, 0, 1); ctx.beginPath(); ctx.ellipse(e.cx, ty, w * 0.94, ch * 0.28, 0, 0, Math.PI); ctx.clip();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#7d3e3c'; ctx.beginPath(); for (let i = -22; i <= 22; i++) { const u = i / 22.5; ctx.moveTo(e.cx + u * sw, ty); ctx.lineTo(e.cx + u * w * 0.95, ty + ch * 0.3); } ctx.stroke();
    const g = ctx.createRadialGradient(e.cx, ty, 10, e.cx, ty, w); g.addColorStop(0, 'rgba(214,255,222,0.8)'); g.addColorStop(1, 'rgba(191,232,197,0)'); ctx.fillStyle = g; ctx.fillRect(e.cx - w, ty, w * 2, ch * 0.4); ctx.restore();
    const ry = ty + (5 - ty) * 0.34, p = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1; p.push([e.cx + u * sw * 1.9, ry + Math.sqrt(1 - u * u) * 15 + (i % 2) * 9]); }
    poly(ctx, [[e.cx - sw * 0.86, ry - 16], [e.cx + sw * 0.86, ry - 16]].concat(p.reverse())); ctx.closePath(); ctx.fillStyle = MCL_C.net; ctx.fill(); ctx.strokeStyle = MCL_INK; ctx.lineWidth = 3; ctx.stroke();
    // a chuva de esporos que cai das lamelas
    for (const pass of [0, 1]) { ctx.fillStyle = pass ? '#dcffe2' : 'rgba(27,15,20,0.6)'; ctx.beginPath(); for (let i = 0; i < 60; i++) { const q = (f * 0.011 + mclHash(i)) % 1, x = e.cx + (mclHash(i * 2.9) - 0.5) * w * 1.8 + Math.sin(f * 0.05 + i) * 12, y = ty + 30 + q * (-ty - 34), r = (2.2 + mclHash(i * 5) * 2.6) * op * (1 - q * 0.4) + (pass ? 0 : 1.3); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fill(); }
  }
}

function mclXHit(x, y, dir, dmg) {
  mclHitCore(x, y, dir, dmg, 2.2, 2, MCL_FX_SPORE);
  if (mclK4()) { Kairos.impactFrame(3, { ink: [27, 15, 20], paper: [241, 228, 203] }); Kairos.shot('final', { dir }); Kairos.bloom(0.7, 0.6); }
  ScreenFX.doFlash(0.3, '232,250,224');
  for (const [r, c, w] of [[460, MCL_FX_SPORE, 12], [320, MCL_FX_CORAL, 9]]) Effects.spawn('ring', { p: [x, y], r0: 40, r1: r, w, squash: 0.6, color: c, life: 0.5 });
  for (let i = -3; i <= 3; i++) mclPuffAt(x + i * 74, y - 40 + Math.abs(i) * 26, 56 - Math.abs(i) * 5, 8, 0.8, i * 70);
  mclMotes(x, y, 46, -90, 1000, 5, 330); mclMotes(x, y - 60, 30, -90, 620, 4, 360); mclDirt(x, 18); Camera.shake(18, 0.5);
}
Object.assign(FXP.hitTypes, { mclXFinal: (x, y, dir, big, dmg) => mclXHit(x, y, dir, dmg) });
Object.assign(FXP.events, {
  mclXSetup(e) { for (const type of ['mclXGrove', 'mclXSoil']) Effects.spawn(type, { slot: e.slot, cx: e.cx, side: e.side, f: 0 }); },
});
Object.assign(Supreme.extra, {
  mclXDescend() { if (typeof Music !== 'undefined') Music.duck(0.3, 1); Sound.sfx('mclXDown', 1); if (mclK4()) Kairos.grade({ sat: 0.9, tint: [1.05, 0.96, 0.94], contrast: 1.06 }, 4, 0.6); },
  mclXBranch() { Sound.sfx('mclXThreads', 1); Sound.sfx('mclHum', 0.9, { pitch: 0.7 }); },
  mclXDraw() { Sound.sfx('mclXThreads', 1, { pitch: 1.3 }); Sound.sfx('mclSwell', 0.9, { pitch: 0.7 }); },
  mclXSurface() { Sound.sfx('mclDig', 1); Camera.shake(9, 0.3); },
  // cada pulso: o bosque salta e a terra voa
  mclXPulse(e, G, A, D) { const k = (e.o && e.o.k) || 0; Sound.sfx('mclGrow', 0.9, { pitch: 1 + k * 0.12 }); mclDirt(D.x, 12 + k * 3); mclMotes(D.x, -20, 14, -90, 520 + k * 60, 3.4, 90); Effects.spawn('ring', { p: [D.x, -6], r0: 30, r1: 180 + k * 50, w: 6, squash: 0.25, color: MCL_FX_SPORE, life: 0.32 }); Camera.shake(6 + k * 1.5, 0.22); },
  mclXGiant(e, G, A, D) { Sound.sfx('mclXGrow', 1); mclDirt(D.x, 26); Camera.shake(12, 0.5); },
  mclXOpenCap() { Sound.sfx('mclSwell', 1, { pitch: 1.2 }); if (typeof Music !== 'undefined') Music.duck(1, 1.6); if (mclK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.9); },
});
