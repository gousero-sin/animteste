// Micélia: o TAPETE (a colônia que a simulação guarda em F.mclV, desenhada célula por célula), as Marcas no corpo do rival,
// os projéteis (o aviso do Estouro, o fio subterrâneo, a chuva) e os ganchos de apresentação dela.
//
// O tapete lê sem cor:
//  - a ALTURA de cada cogumelo é o V da célula, e a densidade é o número de células vivas;
//  - o foco que o Estouro vai colher (o mais perto do rival, a mesma regra da simulação) fica com os chapéus ABERTOS, um
//    risco de luz por baixo e um dente em cada ponta; os outros focos ficam de chapéu fechado;
//  - no aviso (20 quadros) esse foco incha e pulsa cada vez mais depressa;
//  - com Alimentar ligado, os esporos sobem do tapete inteiro.
// Tudo fica na camada de trás e com no máximo 34 u de altura fora do aviso: os pés dos dois lutadores aparecem sempre.
// Micélia contra Micélia: a do lado 0 cria chapéus, a do lado 1 cria corais (dedos ramificados).
'use strict';

const MCL_CARPET_H = 34;
const mclHash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

FXD.mclGlow = {
  layer: 'front', life: 0.25,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), g = ctx.createRadialGradient(x, y, 1, x, y, e.r || 20);
    g.addColorStop(0, `rgba(255,255,250,${0.9 * (1 - k)})`); g.addColorStop(0.4, `rgba(${e.color || MCL_FX_SPORE},${0.7 * (1 - k)})`); g.addColorStop(1, `rgba(${e.color || MCL_FX_SPORE},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, e.r || 20); ctx.fill();
  },
};
// coral-de-árvore: três a cinco dedos que se bifurcam
function mclCoral(ctx, x, y, h, seed, glow) {
  const n = 3 + Math.floor(mclHash(seed) * 2.9), tips = [];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * 1.5, L = h * (0.62 + 0.38 * mclHash(seed + i * 3.1)), mx = x + Math.sin(a) * L * 0.6, my = y - Math.cos(a) * L * 0.62, tx = mx + Math.sin(a * 1.5) * L * 0.34, ty = my - L * 0.38;
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(a) * L * 0.2, y - L * 0.35, mx, my); ctx.lineTo(tx, ty); ctx.moveTo(mx, my); ctx.lineTo(mx - Math.cos(a) * L * 0.16, my - L * 0.28);
    tips.push([tx, ty], [mx - Math.cos(a) * L * 0.16, my - L * 0.28]);
  }
  ctx.strokeStyle = MCL_INK; ctx.lineWidth = h * 0.2 + 2.2; ctx.stroke(); ctx.strokeStyle = '#E58A74'; ctx.lineWidth = h * 0.2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,214,196,0.75)'; ctx.lineWidth = h * 0.07; ctx.stroke();
  ctx.fillStyle = glow > 0.1 ? '#e6ffe8' : '#FFF6E4'; ctx.beginPath(); for (const [a, b] of tips) { ctx.moveTo(a + h * 0.09, b); ctx.arc(a, b, h * 0.09, 0, TAU); } ctx.fill();
}
// o Estouro armado deste lado (ou null)
function mclWarnShot(M, slot) { for (const P of M.projectiles) if (!P.dead && P.type === 'mclEstouro' && P.owner === slot && P.t <= MCL_WARN) return P; return null; }

// a película branca no chão: uma mancha de borda irregular por foco, com as veias
function mclFilm(ctx, a, b, V, seed, lit) {
  const x0 = mclCellX(a) - MCL_DX * 0.9, x1 = mclCellX(b) + MCL_DX * 0.9, top = [], bot = [], n = Math.max(4, (b - a + 1) * 2);
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), w = Math.sqrt(Math.max(0, 1 - Math.pow(u * 2 - 1, 4))), j = mclHash(seed + a * 7 + i * 1.7); top.push([x, 1 - w * (1.5 + j * 2)]); bot.push([x + (j - 0.5) * 9, 2 + w * (7 + j * 8)]); }
  const out = top.concat(catmullPts(bot, 2).reverse());
  poly(ctx, out); ctx.closePath(); ctx.fillStyle = 'rgba(250,240,220,0.72)'; ctx.fill(); ctx.strokeStyle = 'rgba(70,34,42,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
  // as veias que saem da borda para o chão
  ctx.beginPath();
  for (let i = 1; i < n; i += 2) { const p = bot[i], j = mclHash(seed + i * 5.3 + a), dx = (j - 0.5) * 26; ctx.moveTo(p[0] * 0.5 + top[i][0] * 0.5, 3); ctx.quadraticCurveTo(p[0], p[1], p[0] + dx, p[1] + 4 + j * 4); }
  ctx.strokeStyle = 'rgba(255,250,236,0.95)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (lit > 0) {
    // o foco marcado: o risco de luz por baixo e um dente em cada ponta
    const y = 17; ctx.lineCap = 'round';
    for (const [c, w] of [[MCL_INK, 6], [lit > 1 ? '#e6ffe8' : '#BFE8C5', 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y - 7); ctx.lineTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y - 7); ctx.stroke(); }
  }
}

FXD.mclCarpet = {
  layer: 'back', life: 1e9,
  // as alturas perseguem o campo (num passo da simulação, nunca por quadro desenhado)
  step(e, age, env) {
    const F = env && env.M && env.M.fighters[e.slot];
    if (!F || F.char !== 'micelia') { e.life = 0; return; }
    if (!F.mclV) return;
    for (let i = 0; i < MCL_N; i++) { const v = F.mclV[i], h = v >= MCL_LIVE ? clamp(0.42 + (v - MCL_LIVE) * 3.4, 0, 1) : 0; e.h[i] += (h - e.h[i]) * (h > e.h[i] ? 0.16 : 0.28); }
    e.t++;
  },
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M && M.fighters[e.slot];
    if (!F || F.char !== 'micelia' || !F.mclV) return;
    const O = M.fighters[1 - e.slot], V = F.mclV, coral = e.slot === 1 && O.char === 'micelia', shot = mclWarnShot(M, e.slot), t = e.t;
    const target = shot && !shot.empty ? mclTarget(F, shot) : mclNearRun(V, O.x, -F.face), w = shot ? shot.t / MCL_WARN : 0;
    for (const r of mclRuns(V)) mclFilm(ctx, r[0], r[1], V, e.slot * 31, target && r[0] === target[0] ? (shot ? 2 : 1) : 0);
    if (target && shot) {
      // o chão ferve por baixo do foco que vai estourar
      const x0 = shot.x - shot.half, x1 = shot.x + shot.half, a = 0.25 + 0.4 * w * (0.5 + 0.5 * Math.sin(shot.t * (0.7 + w * 0.8))), g = ctx.createLinearGradient(0, -MCL_BOOM_H * 0.7, 0, 0);
      g.addColorStop(0, `rgba(${MCL_FX_SPORE},0)`); g.addColorStop(1, `rgba(${MCL_FX_SPORE},${a})`); ctx.fillStyle = g; ctx.fillRect(x0, -MCL_BOOM_H * 0.7, x1 - x0, MCL_BOOM_H * 0.7);
    }
    for (let i = 0; i < MCL_N; i++) {
      if (e.h[i] < 0.04) continue;
      const on = target && i >= target[0] && i <= target[1], x = mclCellX(i), a = mclHash(i * 3.3 + e.slot * 91), b = mclHash(i * 5.9 + 4 + e.slot * 17);
      const swell = on && shot ? 1 + 0.55 * w + 0.16 * Math.sin(shot.t * (0.6 + w)) * w : 1, feed = F.mclFeed > 0 ? 0.35 + 0.2 * Math.sin(t * 0.3 + i) : 0, sway = Math.sin(t * 0.035 + i * 0.9) * 0.05;
      for (let q = 0; q < 2; q++) {
        const h = Math.min(MCL_CARPET_H, (q ? 11 + b * 7 : 18 + a * 14)) * e.h[i] * swell, px = x + (q ? 7 + b * 5 : -5 + a * 6), py = q ? 6 : 1.5;
        if (coral) mclCoral(ctx, px, py, h, i * 2 + q, feed + (on ? 0.4 : 0));
        else mclShroom(ctx, px, py, h, { w: h * (on ? 0.56 : 0.4) * (0.85 + 0.3 * b), open: on ? 1 : 0.25, tone: (i + q) % 5 === 0 ? 2 : q ? 1 : 0, lean: sway + (a - 0.5) * 0.24, plain: true, glow: feed + (on && shot ? w * 0.6 : 0) });
      }
    }
    // esporos que sobem enquanto a colônia come (e, poucos, de um foco maduro)
    if (F.mclFeed > 0) mclCarpetMotes(ctx, e, F.mclV, t, 1);
    else if (target && mclRunN(target) >= 7) mclCarpetMotes(ctx, e, F.mclV, t, 0.45, target);
  },
};
function mclCarpetMotes(ctx, e, V, t, dens, run) {
  const a = run ? run[0] : 0, b = run ? run[1] : MCL_N - 1;
  for (const pass of [0, 1]) {
    ctx.fillStyle = pass ? '#dcffe2' : 'rgba(27,15,20,0.65)'; ctx.beginPath();
    for (let i = a; i <= b; i++) {
      if (e.h[i] < 0.3 || mclHash(i * 9.1) > dens) continue;
      const p = (t * 0.012 + mclHash(i * 2.7)) % 1, x = mclCellX(i) + Math.sin(t * 0.05 + i * 2) * 8, y = -18 - p * 62, r = 2.7 * Math.sin(Math.PI * p) + (pass ? 0 : 1.1);
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fill();
  }
}

// ---------- as Marcas no corpo do rival ----------
FXD.mclMarks = {
  layer: 'front', life: 1e9,
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M && M.fighters[e.slot], v = typeof G !== 'undefined' && G && G.views ? G.views[1 - e.slot] : null;
    if (!F || F.char !== 'micelia') { e.life = 0; return; }
    if (!F.mclMk || !v || !v.S || (M.cine && M.cine.id === 'mclPrimavera' && M.cine.f > 30)) return;
    const S = v.S, f = Math.sign(S.face) || 1, vis = S.P[PX.vis];
    if (vis < 0.3) return;
    // ombro de trás, quadril e o alto da cabeça
    const at = [[S.sh[0] - f * 9, S.sh[1] - 2, -f * 0.9], [S.hip[0] - f * 12, S.hip[1] - 4, -f * 1.25], [S.head[0] - f * 6, S.head[1] - S.R.hr * 0.85, -f * 0.3]];
    ctx.globalAlpha *= vis;
    F.mclMk.forEach((t, k) => {
      if (!(t > 0)) return;
      const age2 = MCL_MARK_LIFE - t, pop = age2 < 12 ? Ease.back(age2 / 12) : 1, wilt = t < 70 ? 0.45 + 0.55 * t / 70 : 1, [x, y, a] = at[k];
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.sin(M.frame * 0.06 + k) * 0.07);
      mclShroom(ctx, -4, 3, 14 * pop * wilt, { tone: 1, lean: -0.3, plain: true, w: 7 }); mclShroom(ctx, 2, 3, 25 * pop * wilt, { tone: k === 1 ? 2 : 0, w: 12, plain: true, glow: t < 70 ? 0 : 0.15 });
      ctx.restore();
    });
  },
};

// ---------- projéteis ----------
// o aviso do Estouro mora no tapete; aqui, só os esporos que se juntam nas duas bordas da área (finos, sem cobrir ninguém)
PROJ.mclEstouro.draw = (ctx, P) => {
  if (P.t > MCL_WARN || P.dead) return;
  const w = P.t / MCL_WARN;
  ctx.save();
  for (const pass of [0, 1]) {
    ctx.fillStyle = pass ? '#dcffe2' : 'rgba(27,15,20,0.8)'; ctx.beginPath();
    for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const p = (P.t * 0.05 + i / 6) % 1, x = P.x + d * P.half, y = -6 - p * MCL_BOOM_H, r = (1.4 + 2.2 * w) * (1 - p * 0.6) + (pass ? 0 : 1.2); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
    ctx.fill();
  }
  ctx.restore();
};
// o fio: o sulco que corre, a terra erguida na ponta e o broto na chegada
PROJ.mclFio.draw = (ctx, P) => {
  const k = Math.min(1, P.t / MCL_FIO_RUN), f = P.face, up = P.t > MCL_FIO_RUN;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; if (u > k) break; pts.push([lerp(P.x0, P.x1, u), 5 + Math.sin(u * 19) * 3.2]); }
  pts.push([P.x, 4]);
  for (const [c, w] of [['rgba(50,26,30,0.85)', 9], ['#FFF6E4', 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke(); }
  ctx.beginPath(); for (let i = 2; i < pts.length - 1; i += 2) { const p = pts[i]; ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + f * 14, p[1] + (i % 4 ? 7 : -5)); } ctx.strokeStyle = '#FFF6E4'; ctx.lineWidth = 1.6; ctx.stroke();
  if (!up) {
    // o torrão que anda, com a ponta do fio à vista
    ctx.beginPath(); ctx.moveTo(P.x - 24, 4); ctx.quadraticCurveTo(P.x - 8, -13, P.x + f * 4, -13); ctx.quadraticCurveTo(P.x + 14, -11, P.x + 24, 4); ctx.closePath(); ctx.fillStyle = '#6b4a3e'; ctx.fill(); ctx.strokeStyle = MCL_INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = '#e2c9a4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P.x - 10, -6); ctx.lineTo(P.x - 2, 1); ctx.moveTo(P.x + 5, -9); ctx.lineTo(P.x + 9, 0); ctx.stroke();
  } else {
    const h = Ease.back(Math.min(1, (P.t - MCL_FIO_RUN) / 3));
    mclShroom(ctx, P.x - 26, 3, 42 * h, { tone: 1, lean: -0.2 }); mclShroom(ctx, P.x + 28, 3, 36 * h, { tone: 2, lean: 0.24 }); mclShroom(ctx, P.x, 3, 74 * h, { tone: 0 });
  }
  ctx.restore();
};
// a chuva: uma nuvem de lóbulos com o véu de esporos pendurado
PROJ.mclChuva.draw = (ctx, P, x, y) => {
  const t = P.t, k = Math.min(1, t / 8), fade = P.life - t < 8 ? (P.life - t) / 8 : 1, L = [];
  ctx.save(); ctx.globalAlpha *= clamp(fade, 0, 1);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; L.push([x + Math.cos(a) * 34 * k + Math.sin(t * 0.08 + i) * 3, y - 6 + Math.sin(a) * 13 * k, (15 + (i % 3) * 5) * k]); }
  const blob = (dr, dy, s) => { ctx.beginPath(); for (const [a, b, r] of L) { ctx.moveTo(a + r * s + dr, b + dy); ctx.arc(a, b + dy, r * s + dr, 0, TAU); } ctx.fill(); };
  for (const pass of [0, 1]) {
    ctx.fillStyle = pass ? '#dcffe2' : 'rgba(27,15,20,0.75)'; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const p = (t * 0.03 + mclHash(i)) % 1, px = x + (mclHash(i * 2.3) - 0.5) * 100 * k + Math.sin(t * 0.1 + i) * 4, py = Math.min(-2, y + 8 + p * 46), r = 2.9 * (1 - p * 0.6) + (pass ? 0 : 1.2); ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); }
    ctx.fill();
  }
  ctx.fillStyle = MCL_INK; blob(2.4, 0, 1); ctx.fillStyle = '#eef0d8'; blob(0, 0, 1); ctx.fillStyle = '#BFE8C5'; blob(0, 4, 0.72); ctx.fillStyle = 'rgba(255,255,250,0.95)'; blob(0, -6, 0.34);
  ctx.restore();
};

// ---------- ganchos de apresentação ----------
function mclEnsureFx(F) {
  for (const type of ['mclCarpet', 'mclMarks']) if (!Effects.list.some(e => e.type === type && e.slot === F.slot)) Effects.spawn(type, { slot: F.slot, life: 1e9, h: new Float32Array(MCL_N), t: 0 });
}
Object.assign(FXP.moves, {
  'frame.micelia'(F, view) {
    const ex = view.extra;
    if (!ex) return;
    mclEnsureFx(F);
    if (F.st === 'run' && ex.t % 9 === 0) mclDirt(F.x - F.face * 18, 2, 0);
    // andando sobre a própria colônia: um broto fica atrás do pé
    if (F.st === 'walk' && F.mclN && ex.t % 16 === 0) mclSproutAt(F.x - F.face * 24, 14, 1, 0, 0.6);
    // o zumbido da biomassa: baixo, mais forte e mais grave quanto maior a colônia
    if (F.mclN >= 10 && ex.t % 140 === 0) Sound.sfx('mclHum', 0.12 + Math.min(F.mclN, 40) * 0.008, { pitch: 1.2 - Math.min(F.mclN, 40) * 0.012 });
    // a entrada: os brotos em volta dela; a vitória: o sopro de esporos
    if (F.anim === 'intro' && F.af > 24 && F.af < 86 && ex.t % 9 === 0) mclSproutAt(F.x + ((F.af * 37) % 130) - 65, 22 + (F.af % 4) * 8, F.af % 3, 0, 1.1);
    if (F.anim === 'victory' && F.af > 70 && ex.t % 10 === 0) mclMotes(view.S.hF[0] + F.face * 8, view.S.hF[1], 6, F.face > 0 ? -20 : -160, 260, 3, 50);
  },
  'land.micelia'(F, view, e) {
    const v = (e && e.v) || 600;
    if (view.extra) view.extra.land(v);
    mclDirt(F.x, 4); if (v > 900) Sound.sfx('mclStep', clamp(v / 2400, 0.2, 0.5));
  },
  'jump.micelia'(F, view) { if (view.extra) view.extra.gillV += 0.12; Sound.sfx('mclRustle', 0.25); mclMotes(F.x, -8, 4, -90, 140, 2.4, 160); },
  'dash.micelia'(F, view) { const p = view.S ? view.S.hip : [F.x, -60]; mclMotes(p[0] - F.face * 26, p[1], 5, F.face > 0 ? 180 : 0, 200, 2.6, 70); },
});
