// Efeitos da Sucateira: o impacto dela é metal (estrela de faíscas alaranjadas, lascas que caem quicando, anel
// elétrico na cor do polo); a inversão é o grande momento (duas ondas, azul fechando ou vermelha abrindo, arcos
// elétricos saindo do ímã, letreiro ATRAI/REPELE); a limalha sobe pelo corpo do oponente magnetizado e as marcas de
// carga ficam sobre a cabeça dele; o vapor da prensa; as peças de sucata; o tiro de trilho; e a cinemática Ferro-Velho:
// tela em ferrugem, todo metal vem voando, a bola de sucata se fecha sobre o oponente, aperta, e estoura na inversão.
'use strict';

const SCF_SPARK = [255, 186, 92], SCF_HOT = [255, 236, 190], SCF_STEEL = [168, 178, 188], SCF_RUST = [126, 74, 38];

Object.assign(PROJ_SFX, { scrapRail: 'scRailShot', scrapPlate: 'scPieceFly', scrapBolt: 'scPieceFly' });
Object.assign(MVFX_SFX, {
  scWhoosh: ['whoosh', 0.6], scCharge: ['scRailCharge', 0.7], scDust: ['dash', 0.4], scSparkFloor: ['scScrape', 0.5], scSlamFx: ['scAnvil', 0.5],
  scRepelFx: ['scRepel', 0.6], scStuckFx: ['scStuck', 0.6], scSteamFx: ['scCompress', 0.5], scPlantFx: ['scClang', 0.7], scSparkBoot: ['scSpark', 0.6],
  scStompFx: ['scBoot', 0.5], scBridgeFx: ['scHum', 0.8], scRocketFx: ['scRepel', 0.8], scShieldFx: ['scShield', 1], scXCharge: ['scHum', 1],
});

const scfRGB = F => scPoleRGB(F.scPol === undefined || F.scPol > 0 ? 1 : 0);
const scfArr = F => (F.scPol === undefined || F.scPol > 0 ? SC_BLUE : SC_RED);

// ---------- elementos ----------
// raio elétrico: ziguezague que treme de a até b, com brilho e galhos
function scfBolt(ctx, a, b, seed, w, rgb, alpha, branches = 0) {
  const rr = rng(seed), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(3, Math.round(L / 18));
  const pts = [a];
  for (let i = 1; i < n; i++) { const u = i / n, o = (rr() - 0.5) * Math.min(26, L * 0.2) * Math.sin(u * Math.PI); pts.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o]); }
  pts.push(b);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(${rgb},${0.42 * alpha})`; ctx.lineWidth = w * 3.2; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,255,${0.95 * alpha})`; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
  for (let k = 0; k < branches; k++) {
    const p = pts[1 + Math.floor(rr() * (pts.length - 2))], an = rr() * TAU, l = 14 + rr() * 34;
    ctx.strokeStyle = `rgba(${rgb},${0.75 * alpha})`; ctx.lineWidth = w * 0.7;
    poly(ctx, [p, [p[0] + Math.cos(an) * l * 0.5 + (rr() - 0.5) * 9, p[1] + Math.sin(an) * l * 0.5 + (rr() - 0.5) * 9], [p[0] + Math.cos(an) * l, p[1] + Math.sin(an) * l]]); ctx.stroke();
  }
  ctx.restore();
}
// onda de campo: anel na cor do polo; fecha (ATRAI) ou abre (REPELE), com limalha indo junto
FXD.scWave = {
  life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = lerp(e.r0, e.r1, Ease.o(k)), a = (e.alpha || 1) * (1 - k), sq = e.squash || 1, rr = rng(e.seed);
    ctx.fillStyle = `rgba(${e.rgb},${0.09 * a})`;
    ctx.beginPath(); ctx.ellipse(x, y, R, R * sq, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(${e.rgb},${0.9 * a})`; ctx.lineWidth = 6 * (1 - k * 0.7);
    ctx.beginPath(); ctx.ellipse(x, y, R, R * sq, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * a})`; ctx.lineWidth = 1.8 * (1 - k * 0.6);
    ctx.beginPath(); ctx.ellipse(x, y, R * 0.965, R * 0.965 * sq, 0, 0, TAU); ctx.stroke();
    if (e.filings) {
      ctx.lineCap = 'round';
      for (let i = 0; i < e.filings; i++) {
        const an = rr() * TAU, off = 0.82 + rr() * 0.4, L = 4 + rr() * 8, px = x + Math.cos(an) * R * off, py = y + Math.sin(an) * R * off * sq;
        ctx.strokeStyle = `rgba(226,232,240,${a * (0.45 + rr() * 0.55)})`; ctx.lineWidth = 1 + rr();
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(an) * L, py + Math.sin(an) * L * sq); ctx.stroke();
      }
    }
  },
};
// arcos elétricos que saem de um ponto
FXD.scArcs = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed + Math.floor(age * 40));
    for (let i = 0; i < (e.n || 5); i++) {
      const an = e.dir !== undefined ? e.dir + (rr() - 0.5) * (e.spread || 1.4) : rr() * TAU, L = (e.r || 90) * (0.55 + rr() * 0.6);
      scfBolt(ctx, [x, y], [x + Math.cos(an) * L, y + Math.sin(an) * L], rr() * 9999 | 0, e.w || 1.7, e.rgb, 1 - k, 1);
    }
  },
};
// arco elétrico entre dois pontos que seguem os corpos
FXD.scLink = {
  life: 0.26,
  draw(ctx, e, age) {
    const a = e.from(), b = e.to();
    if (!a || !b) return;
    const k = age / e.life;
    for (let i = 0; i < (e.n || 2); i++) scfBolt(ctx, a, b, (e.seed + i * 13 + Math.floor(age * 36)) | 0, 1.9, e.rgb, 1 - k, 2);
  },
};
// lascas de chapa que voam girando e caem
FXD.scChips = {
  life: 0.9,
  draw(ctx, e, age) {
    const rr = rng(e.seed), out = clamp((e.life - age) / 0.25, 0, 1);
    for (let i = 0; i < e.n; i++) {
      const an = e.dir + (rr() - 0.5) * (e.spread || 3), v = (e.v || 460) * (0.45 + rr() * 0.75), kind = Math.floor(rr() * 4), r = 4 + rr() * (e.size || 6), sp = (rr() - 0.5) * 24;
      const x = e.x + Math.cos(an) * v * age, y = Math.min(-5, e.y + Math.sin(an) * v * age + 900 * age * age);
      scDrawPiece(ctx, kind, x, y, sp * age, r * out, 0, null, i);
    }
  },
};
// vapor: nuvem branca subindo, de um jato lateral
FXD.scSteam = {
  life: 0.7,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), rr = rng(e.seed), k = age / e.life;
    for (let i = 0; i < (e.n || 9); i++) {
      const d = rr() < 0.5 ? -1 : 1, v = 50 + rr() * 150, ph = rr() * 0.2, u = clamp(age - ph, 0, 1);
      if (u <= 0) continue;
      const px = x + d * v * u * 1.3 + Math.sin(u * 6 + i) * 6, py = y - 90 * u - rr() * 16, r = 8 + 40 * u + rr() * 6;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(240,244,248,${0.34 * (1 - k)})`); g.addColorStop(1, 'rgba(240,244,248,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
    }
  },
};
// riscos de faísca rente ao chão, deixados pelo metal raspando
FXD.scScar = {
  life: 1.4, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = (1 - k) * (1 - k);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,170,80,${0.65 * a})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(e.x0, 1); ctx.lineTo(e.x1, 1); ctx.stroke();
    ctx.strokeStyle = `rgba(255,240,200,${0.8 * a * a})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(e.x0, 1); ctx.lineTo(e.x1, 1); ctx.stroke();
  },
};
// a marca do oponente magnetizado: limalha subindo pelos membros, cargas sobre a cabeça e faíscas soltas
FXD.scMagMark = {
  layer: 'front', life: 60,
  draw(ctx, e, age, env) {
    const M = env.M, S = e.dv.S;
    if (!M || !S) return;
    const O = M.fighters[e.target], q = O.scMag || 0;
    if (!q) { e.life = Math.min(e.life, age); FXP.scrapMark[e.target] = null; return; }
    const A = M.fighters[1 - e.target], pol = A.scPol === undefined ? 1 : A.scPol, rgb = pol > 0 ? '58,160,255' : '255,74,58', hi = pol > 0 ? '190,228,255' : '255,208,196';
    const bones = [[S.hip, S.neck], [S.sh, S.eF], [S.eF, S.hF], [S.sh, S.eB], [S.eB, S.hB], [S.hip, S.kF], [S.kF, S.fF], [S.hip, S.kB], [S.kB, S.fB]];
    const rr = rng(e.target * 77 + 5), n = 10 + q * 12;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const b = bones[Math.floor(rr() * bones.length)], u0 = rr(), sp = 0.18 + rr() * 0.28, side = (rr() - 0.5) * 14, an = rr() * TAU;
      const u = (u0 + age * sp) % 1, x = lerp(b[0][0], b[1][0], u) + Math.cos(an) * side, y = lerp(b[0][1], b[1][1], u) + Math.sin(an) * side, L = 2.4 + rr() * 3;
      ctx.strokeStyle = i % 4 === 0 ? `rgba(${hi},0.95)` : 'rgba(205,212,222,0.88)'; ctx.lineWidth = 1.2 + rr() * 0.7;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * L, y - Math.sin(an) * L); ctx.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); ctx.stroke();
    }
    // pequenos arcos nas juntas, por quadro
    if (Math.floor(age * 11) % (5 - q) === 0) {
      const j = [S.hF, S.hB, S.fF, S.fB, S.head][Math.floor(age * 11) % 5], a2 = age * 37;
      scfBolt(ctx, j, [j[0] + Math.cos(a2) * 24, j[1] + Math.sin(a2) * 24], Math.floor(age * 30) + e.target, 1.2, rgb, 0.8);
    }
    // cargas: ferraduras sobre a cabeça
    const hx = S.head[0], hy = Math.min(S.head[1], S.neck[1]) - 44;
    for (let i = 0; i < 3; i++) {
      const on = i < q, x = hx + (i - 1) * 26, y = hy + Math.sin(age * 5 + i) * 2;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = 'rgba(10,12,16,0.85)'; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.arc(x, y, 7.4, Math.PI * 0.05, Math.PI * 0.95, true); ctx.stroke();
      ctx.strokeStyle = on ? `rgb(${rgb})` : 'rgba(120,128,138,0.55)'; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.arc(x, y, 7.4, Math.PI * 0.05, Math.PI * 0.95, true); ctx.stroke();
      if (on) { ctx.strokeStyle = `rgba(${hi},0.9)`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 8.8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    }
    // pisca quando a carga vai acabar
    if (O.scMagT < 60 && Math.floor(age * 12) % 2 === 0) {
      ctx.strokeStyle = `rgba(${hi},0.8)`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(hx, hy, 42, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  },
};
FXP.scrapMark = [null, null];
function scfMark(G, target, by) {
  if (FXP.scrapMark[target] && Effects.list.includes(FXP.scrapMark[target])) return;
  FXP.scrapMark[target] = Effects.spawn('scMagMark', { dv: G.views[target], target, by });
}

// ---------- impactos ----------
function scfMetalHit(x, y, dir, big, dmg, s, opt = {}) {
  const k = (1 + big * 0.5) * s;
  Effects.spawn('impact', { p: [x, y], size: 24 * k, spikes: 9, color: '255,216,150', spikeColor: '255,150,70', life: 0.11 + 0.03 * big });
  Particles.burst(PT.SPARK, x, y, Math.round(14 * k), { dir: dir > 0 ? 0 : 180, spread: 110, speed: 760 * k, size: 2.6, life: 0.42, drag: 2.2, grav: 1100, rgb: SCF_SPARK });
  Particles.burst(PT.SPARK, x, y, Math.round(6 * k), { dir: -90, spread: 170, speed: 460 * k, size: 2, life: 0.32, drag: 3, grav: 1100, rgb: SCF_HOT });
  if (!opt.noBlood) bloodSpray(x, y, Math.round(2 + dmg / 15), dir, 430);
  if (big >= 1) Effects.spawn('scChips', { x, y, dir: dir > 0 ? -0.5 : Math.PI + 0.5, spread: 2.4, n: 3 + big * 3, v: 460 * k, life: 0.75 });
  if (big >= 2) { Camera.shake(13, 0.38); ScreenFX.doFlash(0.15, '255,226,170'); } else if (big) Camera.shake(7, 0.24); else Camera.shake(3, 0.12);
}
FXP.hitTypes.scHit = (x, y, dir, big, dmg) => {
  scfMetalHit(x, y, dir, big, dmg, 0.85);
  Effects.spawn('ring', { p: [x, y], r0: 8, r1: 52, w: 3, color: '255,226,170', life: 0.16 });
};
FXP.hitTypes.scHitBig = (x, y, dir, big, dmg) => {
  scfMetalHit(x, y, dir, Math.max(1, big), dmg, 1.15);
  Effects.spawn('ring', { p: [x, y], r0: 10, r1: 104, w: 5, color: '255,226,170', life: 0.22 });
};
FXP.hitTypes.scHitHuge = (x, y, dir, big, dmg) => {
  scfMetalHit(x, y, dir, 2, dmg, 1.45);
  Effects.spawn('ring', { p: [x, y], r0: 14, r1: 170, w: 7, color: '255,226,170', life: 0.28 });
  ScreenFX.doInvert(2);
  Effects.spawn('speedlines', { dir, life: 0.25, alpha: 0.42 });
};
// a bota: couro e faísca da biqueira
FXP.hitTypes.scKick = (x, y, dir, big, dmg) => {
  Effects.spawn('impact', { p: [x, y], size: 40, spikes: 8, color: '255,255,255', spikeColor: '255,196,120', life: 0.13 });
  Particles.burst(PT.SPARK, x, y, 8, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 560, size: 2.4, life: 0.3, drag: 2.4, grav: 1000, rgb: SCF_SPARK });
  Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 60, speed: 180, size: 10, life: 0.4, alpha: 0.3, grow: 1.5, drag: 3.6 });
  bloodSpray(x, y, Math.round(2 + dmg / 13), dir, 460);
  Camera.shake(big ? 7 : 4, 0.18);
};
// grudou: anel que fecha na cor azul e clique de metal
FXP.hitTypes.scStick = (x, y, dir, big, dmg) => {
  Effects.spawn('scWave', { p: [x, y], r0: 72, r1: 14, life: 0.18, rgb: '58,160,255', filings: 10 });
  Effects.spawn('impact', { p: [x, y], size: 22, spikes: 6, color: '190,228,255', life: 0.1 });
  Particles.burst(PT.SPARK, x, y, 6, { dir: 0, spread: 360, speed: 340, size: 2, life: 0.26, drag: 3, rgb: [190, 228, 255] });
  bloodSpray(x, y, Math.round(1 + dmg / 16), dir, 300);
  Camera.shake(3, 0.1);
};
FXP.hitTypes.scPull = (x, y, dir, big, dmg) => {
  Effects.spawn('scWave', { p: [x, y], r0: 110, r1: 16, life: 0.2, rgb: '58,160,255', filings: 16 });
  Particles.burst(PT.SPARK, x, y, 10, { dir: dir > 0 ? 180 : 0, spread: 60, speed: 620, size: 2.4, life: 0.32, drag: 2.4, rgb: [190, 228, 255] });
  bloodSpray(x, y, Math.round(2 + dmg / 14), -dir, 380);
  Camera.shake(big ? 7 : 4, 0.16);
};
function scfRepelHit(x, y, dir, big, dmg, s) {
  Effects.spawn('scWave', { p: [x, y], r0: 14, r1: 150 * s, life: 0.3, rgb: '255,74,58', filings: 20 });
  Effects.spawn('scWave', { p: [x, y], r0: 8, r1: 90 * s, life: 0.22, rgb: '255,208,196', alpha: 0.7 });
  Effects.spawn('impact', { p: [x, y], size: 30 * s, spikes: 10, color: '255,226,214', spikeColor: '255,74,58', life: 0.14 });
  Particles.burst(PT.SPARK, x, y, Math.round(18 * s), { dir: dir > 0 ? 0 : 180, spread: 90, speed: 900 * s, size: 2.6, life: 0.4, drag: 2, grav: 800, rgb: [255, 170, 150] });
  bloodSpray(x, y, Math.round(3 + dmg / 12), dir, 540);
  if (big >= 2) { Camera.shake(13, 0.36); ScreenFX.doFlash(0.14, '255,170,150'); } else Camera.shake(8, 0.24);
}
FXP.hitTypes.scRepel = (x, y, dir, big, dmg) => scfRepelHit(x, y, dir, big, dmg, 1);
FXP.hitTypes.scRepelBig = (x, y, dir, big, dmg) => scfRepelHit(x, y, dir, Math.max(1, big), dmg, 1.4);
// a prensa: aperta e o vapor escapa
FXP.hitTypes.scCrush = (x, y, dir, big, dmg) => {
  Effects.spawn('scWave', { p: [x, y], r0: 84, r1: 18, life: 0.2, rgb: '255,196,120', filings: 10 });
  Effects.spawn('impact', { p: [x, y], size: 34, spikes: 8, color: '255,226,170', life: 0.12 });
  Effects.spawn('scSteam', { p: [x, y + 30], n: 7, life: 0.55 });
  bloodSpray(x, y, Math.round(3 + dmg / 12), dir, 340, 150);
  Camera.shake(big ? 10 : 6, 0.2);
};
// peça voando acertou: tinido pequeno e faísca
FXP.hitTypes.scPiece = (x, y, dir, big, dmg) => {
  Effects.spawn('impact', { p: [x, y], size: 18, spikes: 7, color: '255,216,150', life: 0.09 });
  Particles.burst(PT.SPARK, x, y, 7, { dir: dir > 0 ? 0 : 180, spread: 130, speed: 500, size: 2.2, life: 0.28, drag: 2.6, grav: 1000, rgb: SCF_SPARK });
  bloodSpray(x, y, 1 + Math.round(dmg / 18), dir, 300);
  Camera.shake(2.5, 0.08);
};
FXP.hitTypes.scMine = (x, y, dir, big, dmg) => {
  Effects.spawn('scWave', { p: [x, y], r0: 10, r1: 86, life: 0.2, rgb: '255,74,58', filings: 10 });
  Particles.burst(PT.SPARK, x, y, 10, { dir: -90, spread: 140, speed: 620, size: 2.4, life: 0.32, drag: 2.4, grav: 1000, rgb: [255, 170, 150] });
  bloodSpray(x, y, 1 + Math.round(dmg / 16), dir, 320);
  Camera.shake(4, 0.12);
};

// o chão debaixo do ímã: poeira, racha e faísca
function scfGround(x, s = 1, crack = true) {
  for (const d of [180, 0]) Particles.burst(PT.DUST, x, -2, Math.round(8 * s), { dir: d, spread: 22, speed: 500 * s, size: 15 * s, flat: 0.25, rise: 12, life: 0.65, alpha: 0.38, grow: 1.7, drag: 4 });
  Particles.burst(PT.DEBRIS, x, -2, Math.round(8 * s), { dir: -90, spread: 110, speed: 500 * s, size: 4.5, life: 0.85, drag: 0.5, grav: 1500, spin: 16 });
  Particles.burst(PT.SPARK, x, -3, Math.round(16 * s), { dir: -90, spread: 150, speed: 700 * s, size: 2.4, life: 0.4, drag: 2, grav: 1200, rgb: SCF_SPARK });
  Effects.spawn('ring', { p: [x, -2], r0: 16, r1: 200 * s, squash: 0.16, w: 5, color: '255,226,170', life: 0.32 });
  if (crack) Decals.crack(x, 110 * s, 7, 4);
}

// ---------- efeitos de golpe (mvfx) ----------
const scfTip = view => view.S.tip || view.S.hF;
FXP.moves.scWhoosh = () => {};
// a bobina acumula: fagulhas convergem para a cabeça do ímã
FXP.moves.scCharge = (F, view) => {
  Effects.spawn('charge', { follow: () => scfTip(view), life: 0.3, r: 92, n: 16, color: scfRGB(F) });
};
FXP.moves.scDust = (F) => {
  Particles.burst(PT.DUST, F.x, -2, 7, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 320, size: 11, flat: 0.25, rise: 8, life: 0.45, alpha: 0.32, grow: 1.6, drag: 4 });
};
// a cabeça do ímã raspa o chão: risco incandescente e faíscas
FXP.moves.scSparkFloor = (F, view) => {
  const p = scfTip(view);
  Particles.burst(PT.SPARK, p[0], -3, 12, { dir: F.face > 0 ? -35 : -145, spread: 50, speed: 620, size: 2.4, life: 0.34, drag: 2, grav: 1200, rgb: SCF_SPARK });
  Effects.spawn('scScar', { x0: p[0] - F.face * 46, x1: p[0] + F.face * 8 });
};
FXP.moves.scSlamFx = (F, view) => {
  const p = scfTip(view);
  scfGround(p[0], 0.8);
  Camera.shake(8, 0.24);
};
FXP.moves.scRepelFx = (F, view) => {
  const p = scfTip(view);
  Effects.spawn('scWave', { p: [p[0], p[1]], r0: 14, r1: 120, life: 0.24, rgb: '255,74,58', filings: 14 });
  Effects.spawn('scArcs', { p: [p[0], p[1]], n: 5, r: 96, rgb: '255,74,58', dir: F.face > 0 ? 0 : Math.PI, spread: 1.3 });
};
FXP.moves.scStuckFx = (F, view) => {
  const p = scfTip(view);
  Effects.spawn('scArcs', { p: [p[0], p[1]], n: 3, r: 60, rgb: '58,160,255' });
};
FXP.moves.scSteamFx = (F, view) => {
  const p = scfTip(view);
  Effects.spawn('scSteam', { p: [p[0], Math.min(-6, p[1] + 20)], n: 11, life: 0.7 });
  Effects.spawn('scArcs', { p: [p[0], p[1]], n: 2, r: 56, rgb: '255,196,120' });
  scfGround(p[0], 0.45, false);
};
FXP.moves.scPlantFx = (F, view) => {
  const p = scfTip(view);
  Particles.burst(PT.SPARK, p[0], -3, 10, { dir: -90, spread: 120, speed: 460, size: 2.2, life: 0.3, drag: 2.4, grav: 1100, rgb: SCF_SPARK });
  Particles.burst(PT.DUST, p[0], -3, 5, { dir: -90, spread: 120, speed: 180, size: 11, life: 0.4, alpha: 0.32, grow: 1.5, drag: 3.6 });
  Decals.crack(p[0], 34, 4, 1);
};
FXP.moves.scSparkBoot = (F, view) => {
  const p = view.S.fF;
  Particles.burst(PT.SPARK, p[0], p[1], 7, { dir: F.face > 0 ? 0 : 180, spread: 80, speed: 480, size: 2.2, life: 0.26, drag: 2.6, grav: 1000, rgb: SCF_SPARK });
};
FXP.moves.scStompFx = (F, view) => {
  const p = view.S.fF;
  scfGround(p[0], 0.5, false);
  Camera.shake(5, 0.15);
};
FXP.moves.scBridgeFx = (F, view) => {
  const p = scfTip(view);
  Effects.spawn('scWave', { p: [p[0], p[1]], r0: 110, r1: 18, life: 0.24, rgb: scfRGB(F), filings: 12 });
};
FXP.moves.scRocketFx = (F) => {
  Effects.spawn('scWave', { p: [F.x, -3], r0: 16, r1: 170, squash: 0.2, life: 0.28, rgb: '255,74,58', filings: 16 });
  scfGround(F.x, 0.75);
  Camera.shake(8, 0.2);
};
FXP.moves.scShieldFx = (F, view) => {
  const p = scfTip(view);
  Effects.spawn('scWave', { follow: () => scfTip(view), r0: 20, r1: 110, life: 0.34, rgb: scfRGB(F), filings: 12 });
  Effects.spawn('scArcs', { p: [p[0], p[1]], n: 3, r: 70, rgb: scfRGB(F) });
};
FXP.moves.scXCharge = (F, view) => {
  Effects.spawn('charge', { follow: () => scfTip(view), life: 0.62, r: 180, n: 34, color: scfRGB(F) });
  Effects.spawn('scWave', { p: [view.S.hip[0], view.S.hip[1] - 40], r0: 220, r1: 30, life: 0.5, rgb: scfRGB(F), filings: 24, alpha: 0.7 });
};
// locomoção: o polo empurra o chão no pulo duplo e o ar no dash
FXP.moves['jump.scrap'] = (F, view, e) => {
  if (!e || e.n < 2) return;
  Effects.spawn('scWave', { p: [F.x, F.y + 24], r0: 12, r1: 78, squash: 0.3, life: 0.22, rgb: scfRGB(F) });
  Sound.sfx('scSpark', 0.6);
};
FXP.moves['dash.scrap'] = (F, view) => {
  const p = scfTip(view);
  Effects.spawn('scArcs', { p: [p[0], p[1]], n: 2, r: 56, rgb: scfRGB(F), dir: F.face > 0 ? 0 : Math.PI, spread: 0.9 });
  Sound.sfx('scSpark', 0.4);
};
FXP.moves['airdash.scrap'] = FXP.moves['dash.scrap'];

// ---------- eventos da mecânica ----------
// a inversão: o polo ativo troca, a onda fecha ou abre, arcos saem do ímã e o letreiro aparece
FXP.events.scFlip = (e, G) => {
  const v = G.views[e.slot], F = G.M.fighters[e.slot], p = scfTip(v);
  const rgb = e.to > 0 ? '58,160,255' : '255,74,58', hi = e.to > 0 ? '190,228,255' : '255,208,196', big = e.q > 0;
  if (v.extra) v.extra.kick = 1;
  Effects.spawn('scWave', { p: [p[0], p[1]], r0: e.to > 0 ? 140 : 14, r1: e.to > 0 ? 14 : 140, life: 0.24, rgb, filings: 16 });
  Effects.spawn('scWave', { p: [p[0], p[1]], r0: e.to > 0 ? 80 : 8, r1: e.to > 0 ? 8 : 80, life: 0.18, rgb: hi, alpha: 0.75 });
  Effects.spawn('scArcs', { p: [p[0], p[1]], n: big ? 8 : 4, r: big ? 150 : 84, rgb });
  Particles.burst(PT.SPARK, p[0], p[1], big ? 20 : 10, { dir: 0, spread: 360, speed: 620, size: 2.2, life: 0.32, drag: 2.6, rgb: e.to > 0 ? SC_BLUE_HI : SC_RED_HI });
  Effects.spawn('popText', { p: [F.x, F.y - 218], text: e.to > 0 ? 'ATRAI!' : 'REPELE!', color: hi, life: 0.55, size: big ? 34 : 24 });
  Sound.sfx(e.to > 0 ? 'scFlipIn' : 'scFlipOut', big ? 1 : 0.75);
  if (big) { ScreenFX.doFlash(0.1, e.to > 0 ? '160,210,255' : '255,180,170'); Camera.shake(6, 0.16); }
  const O = G.views[e.target];
  if (big) Effects.spawn('scLink', { from: () => scfTip(v), to: () => (O.S ? [lerp(O.S.hip[0], O.S.neck[0], 0.5), lerp(O.S.hip[1], O.S.neck[1], 0.5)] : null), rgb, n: 3, life: 0.26 });
};
// carga nova: limalha pulando e a marca sobre a cabeça
FXP.events.scMag = (e, G) => {
  scfMark(G, e.target, e.slot);
  const F = G.M.fighters[e.slot], rgb = scfRGB(F);
  Effects.spawn('scWave', { p: [e.px, e.py], r0: 60, r1: 10, life: 0.16, rgb, filings: 8, alpha: 0.8 });
  Sound.sfx('scSpark', 0.45);
};
FXP.events.scMagEnd = () => {};
FXP.events.scYankFx = (e, G) => {
  const v = G.views[e.slot], O = G.views[e.target];
  Effects.spawn('scLink', { from: () => scfTip(v), to: () => (O.S ? O.S.neck : null), rgb: '58,160,255', n: 2 + e.q, life: 0.3 });
  Effects.spawn('popText', { p: [e.px, e.py - 86], text: `PUXÃO ×${e.q}`, color: '190,228,255', life: 0.6, size: 24 + e.q * 3 });
};
FXP.events.scBlastFx = (e, G) => {
  Effects.spawn('popText', { p: [e.px, e.py - 86], text: `REPELÃO ×${e.q}`, color: '255,208,196', life: 0.6, size: 24 + e.q * 3 });
  void G;
};
FXP.events.scDrop = (e) => {
  Effects.spawn('scChips', { x: e.px, y: e.py, dir: -1.57, spread: 2, n: 3, v: 340, life: 0.6, size: 4 });
  Sound.sfx('scPieceHit', 0.4);
};
FXP.events.scRain = (e) => {
  Particles.burst(PT.SPARK, e.px, e.py, 12, { dir: -60, spread: 80, speed: 520, size: 2.2, life: 0.32, drag: 2.6, grav: 900, rgb: SCF_SPARK });
  Sound.sfx('scClang', 0.7);
  Sound.sfx('whoosh', 0.7);
};
FXP.events.scPieceLand = (e) => {
  Particles.burst(PT.SPARK, e.px, -4, 5, { dir: -90, spread: 110, speed: 300, size: 1.8, life: 0.24, drag: 3, grav: 1000, rgb: SCF_SPARK });
  Particles.burst(PT.DUST, e.px, -3, 3, { dir: -90, spread: 120, speed: 120, size: 8, life: 0.32, alpha: 0.26, grow: 1.4, drag: 3.6 });
  Sound.sfx('scPieceLand', 0.8);
};
FXP.events.scMineJump = (e) => {
  Effects.spawn('scWave', { p: [e.px, -4], r0: 8, r1: 70, squash: 0.25, life: 0.2, rgb: '255,74,58', filings: 6 });
  Particles.burst(PT.SPARK, e.px, -4, 7, { dir: -90, spread: 60, speed: 520, size: 2, life: 0.3, drag: 2.6, grav: 1100, rgb: [255, 170, 150] });
  Sound.sfx('scSpark', 0.6);
};
FXP.events.scCatchPiece = (e, G) => {
  const F = G.M.fighters[e.slot];
  Effects.spawn('scArcs', { p: [e.px, e.py], n: 2, r: 42, rgb: scfRGB(F) });
  Sound.sfx('scPieceHit', 0.5);
};
FXP.events.scAbsorb = (e, G) => {
  const F = G.M.fighters[e.slot], rgb = scfRGB(F);
  Effects.spawn('scWave', { p: [e.px, e.py], r0: 56, r1: 8, life: 0.2, rgb, filings: 8 });
  Effects.spawn('impact', { p: [e.px, e.py], size: 24, spikes: 8, color: '255,226,170', life: 0.1 });
  Particles.burst(PT.SPARK, e.px, e.py, 10, { dir: 0, spread: 360, speed: 420, size: 2, life: 0.3, drag: 2.6, rgb: SCF_SPARK });
  Effects.spawn('popText', { p: [e.px, e.py - 40], text: 'SUCATA!', color: '255,226,170', life: 0.5, size: 22 });
  Sound.sfx('scClang', 0.8);
};
FXP.events.scRailCharge = (e, G) => {
  const v = G.views[e.slot];
  Effects.spawn('scArcs', { follow: () => scfTip(v), n: 4, r: 66, rgb: '255,226,170', life: 0.2 });
  Sound.sfx('scRailCharge', 1);
};
// o tiro: clarão na boca, anel de choque e o rastro em cor dos dois polos
FXP.events.scRailFire = (e, G) => {
  const F = G.M.fighters[e.slot];
  Effects.spawn('impact', { p: [e.px, e.py], size: 58, spikes: 12, color: '255,250,230', spikeColor: '255,196,120', life: 0.12 });
  Effects.spawn('scWave', { p: [e.px, e.py], r0: 10, r1: 84, squash: 1.3, life: 0.18, rgb: '255,226,170' });
  Effects.spawn('scArcs', { p: [e.px, e.py], n: 6, r: 110, rgb: scfRGB(F), dir: F.face > 0 ? 0 : Math.PI, spread: 0.8 });
  Particles.burst(PT.SPARK, e.px, e.py, 14, { dir: F.face > 0 ? 0 : 180, spread: 30, speed: 1100, size: 2.4, life: 0.3, drag: 2, rgb: SCF_HOT });
  ScreenFX.doFlash(0.08, '255,240,200');
  Camera.shake(7, 0.18);
};
FXP.events.scPlateGround = (e) => {
  Particles.burst(PT.SPARK, e.px, -3, 9, { dir: -90, spread: 130, speed: 420, size: 2, life: 0.28, drag: 2.6, grav: 1100, rgb: SCF_SPARK });
  Effects.spawn('scChips', { x: e.px, y: -6, dir: -1.57, spread: 2.2, n: 3, v: 300, life: 0.6, size: 5 });
  Sound.sfx('scClang', 0.6);
};
FXP.events.scAnvilLand = (e) => {
  scfGround(e.px, 1.15);
  Camera.shake(12, 0.32);
  Sound.sfx('scAnvil', 1);
};
FXP.events.scScrapeFx = (e) => {
  Particles.burst(PT.SPARK, e.px, -4, 7, { dir: e.face > 0 ? 195 : -15, spread: 40, speed: 520, size: 2.4, life: 0.3, drag: 2, grav: 900, rgb: SCF_SPARK });
  Particles.burst(PT.DUST, e.px, -3, 3, { dir: e.face > 0 ? 180 : 0, spread: 30, speed: 180, size: 10, flat: 0.3, rise: 8, life: 0.4, alpha: 0.3, grow: 1.5, drag: 3.6 });
  Effects.spawn('scScar', { x0: e.px - e.face * 60, x1: e.px });
  Sound.sfx('scScrape', 0.55);
};
FXP.events.scWhirlFx = (e, G) => {
  const F = G.M.fighters[e.slot];
  Effects.spawn('scWave', { p: [F.x, -3], r0: 20, r1: 220, squash: 0.18, life: 0.32, rgb: '58,160,255', filings: 14 });
  Sound.sfx('whoosh', 1, { pitch: 0.7 });
};
FXP.events.scRocketEv = (e) => {
  Effects.spawn('scWave', { p: [e.px, -3], r0: 16, r1: 140, squash: 0.2, life: 0.26, rgb: '255,74,58', filings: 12 });
  scfGround(e.px, 0.55, false);
  Sound.sfx('scRepel', 0.7);
};

// ---------- projéteis ----------
PROJ.scrapPiece.draw = (ctx, P, x, y, G) => {
  const pol = (G && G.M && G.M.fighters[P.owner].scPol) || 1, rgb = pol > 0 ? '58,160,255' : '255,74,58';
  const r = P.kind === 2 ? 19 : 17, time = Effects.time;
  let rot = P.ang, hot = 0;
  switch (P.sc) {
    case 'ground': {
      // no chão: deitada, quase sem brilho; treme de leve quando o campo está ativo
      rot = P.ang * 0.3;
      const fade = clamp((900 - (P.t - P.st0)) / 60, 0, 1);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath(); ctx.ellipse(x, -1, r * 1.1, 3.2, 0, 0, TAU); ctx.fill();
      scDrawPiece(ctx, P.kind, x, y + Math.sin(time * 26 + P.seed) * 0.5, rot, r, 0.1 + Math.sin(time * 3 + P.seed) * 0.08, rgb, P.seed);
      ctx.restore();
      return;
    }
    case 'orbit': rot = P.ang + time * 3.2; hot = 0.6; break;
    case 'fly': rot = P.ang + time * 19; hot = 1; break;
    case 'home': rot = P.ang + time * 15; hot = 0.8; break;
    case 'mine': rot = P.ang + time * 17; hot = 1; break;
    case 'arc': rot = P.ang + time * 13; hot = 0.25; break;
    default: rot = P.ang + time * 11; hot = 0; break;
  }
  // rastro de quem voa: riscos na direção oposta ao movimento
  const v = Math.hypot(P.vx, P.vy);
  if (v > 300) {
    const k = Math.min(1, v / 1100), L = 46 * k;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(x, y, x - P.vx / v * L, y - P.vy / v * L);
    g.addColorStop(0, `rgba(${rgb},${0.8 * hot})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.strokeStyle = g; ctx.lineWidth = 9 * k;
    poly(ctx, [[x, y], [x - P.vx / v * L, y - P.vy / v * L]]); ctx.stroke();
    ctx.restore();
  }
  if (P.sc === 'orbit' && Math.floor(time * 7 + P.seed) % 5 === 0) {
    const O = G && G.views ? G.views[P.owner] : null, p = O && O.S ? scfTip(O) : null;
    if (p) scfBolt(ctx, [x, y], p, (Math.floor(time * 30) + P.seed) | 0, 1, rgb, 0.45);
  }
  scDrawPiece(ctx, P.kind, x, y, rot, r, hot, rgb, P.seed);
  if (P.sc === 'mine' && P.vy < 260) {
    ctx.strokeStyle = 'rgba(255,74,58,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, SC_MINE_R * 0.7, 0, TAU); ctx.stroke();
  }
};
// o tiro de trilho: linha branca com filetes vermelho e azul e a peça incandescente na frente
PROJ.scrapRail.draw = (ctx, P, x, y) => {
  const d = P.face, L = Math.min(340, P.t * 42 + 90);
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.globalCompositeOperation = 'lighter';
  const G = ctx.createLinearGradient(x, y, x - d * L, y);
  G.addColorStop(0, 'rgba(255,250,230,1)'); G.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.strokeStyle = G; ctx.lineWidth = 8;
  poly(ctx, [[x, y], [x - d * L, y]]); ctx.stroke();
  for (const [off, col] of [[-8, '255,74,58'], [8, '58,160,255']]) {
    const g2 = ctx.createLinearGradient(x, y, x - d * L, y);
    g2.addColorStop(0, `rgba(${col},0.95)`); g2.addColorStop(1, `rgba(${col},0)`);
    ctx.strokeStyle = g2; ctx.lineWidth = 3.2;
    poly(ctx, [[x, y + off], [x - d * L * 0.88, y + off * 0.3]]); ctx.stroke();
  }
  const rr = rng(Math.floor(P.t / 2) + P.id);
  ctx.strokeStyle = 'rgba(255,235,190,0.9)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i++) {
    const u = rr() * L, o = (rr() - 0.5) * 34;
    ctx.beginPath(); ctx.moveTo(x - d * u, y + o); ctx.lineTo(x - d * (u + 16 + rr() * 30), y + o * 0.8); ctx.stroke();
  }
  const g3 = ctx.createRadialGradient(x, y, 0, x, y, 46);
  g3.addColorStop(0, 'rgba(255,245,220,0.9)'); g3.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = g3; ctx.beginPath(); ctx.arc(x, y, 46, 0, TAU); ctx.fill();
  ctx.restore();
  scDrawPiece(ctx, P.kind, x, y, P.t * 0.9, 13, 1, '255,226,170', P.id);
};
PROJ.scrapPlate.draw = (ctx, P, x, y) => {
  scDrawPiece(ctx, 2, x, y, P.t * 0.5, 22, 0.8, '255,226,170', P.id);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,200,130,0.5)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  poly(ctx, [[x, y], [x - P.vx * 0.04, y - P.vy * 0.04]]); ctx.stroke();
  ctx.restore();
};
PROJ.scrapBolt.draw = (ctx, P, x, y) => {
  scDrawPiece(ctx, 3, x, y, Math.atan2(P.vy, P.vx) + Math.PI, 12, 0.4, '255,226,170', P.id);
};

// ---------- supremo: Ferro-Velho ----------
// véu de ferrugem que escurece o palco
FXD.scJunkVeil = {
  life: 3.4, layer: 'back',
  draw(ctx, e, age) {
    const inn = clamp(age / 0.35, 0, 1), out = clamp((e.life - age) / 0.4, 0, 1);
    ctx.fillStyle = `rgba(36,18,10,${0.5 * inn * out})`;
    ctx.fillRect(-4000, -3000, 8000, 3100);
  },
};
// a sucata vem de todo lado, gira em volta da vítima e fecha numa bola; aperta nos danos e estoura na inversão
FXD.scJunkBall = {
  layer: 'front', life: 3.1,
  draw(ctx, e, age, env) {
    const M = env.M, c = M && M.cine;
    const S = e.dv.S;
    if (!S || !c || c.id !== 'junkyard') { e.life = Math.min(e.life, age); return; }
    const f = c.f, cx = lerp(S.hip[0], S.neck[0], 0.4), cy = lerp(S.hip[1], S.neck[1], 0.4);
    if (f >= 154) { e.life = Math.min(e.life, age); return; }
    const rr = rng(4242), n = 44 + (e.count || 0) * 4;
    const closing = Ease.io(clamp((f - 16) / 44, 0, 1));
    const squeeze = Math.max(0, 1 - (f - (e.lastCrush || -99)) / 9);
    const baseR = lerp(420, 74, closing) * (1 - squeeze * 0.2);
    const shake = f > 130 ? (f - 130) * 0.4 : 0;
    const list = [];
    for (let i = 0; i < n; i++) {
      const a0 = rr() * TAU, tilt = 0.55 + rr() * 0.5, sp = (0.7 + rr() * 1.6) * (rr() < 0.5 ? 1 : -1), r0 = baseR * (0.72 + rr() * 0.5), kind = Math.floor(rr() * 4), size = 9 + rr() * 11, delay = rr() * 18;
      const on = clamp((f - delay) / 10, 0, 1);
      if (on <= 0) continue;
      const a = a0 + age * sp * (1.2 + closing * 1.4);
      const rad = r0 * (1 + (1 - on) * 2.2);
      const x = cx + Math.cos(a) * rad + (rr() - 0.5) * shake, y = cy + Math.sin(a) * rad * tilt + (rr() - 0.5) * shake;
      list.push({ x, y, depth: Math.sin(a), rot: a * 2 + i, kind, size, i });
    }
    // as de trás primeiro, depois as da frente tapam o corpo
    list.sort((p, q) => p.depth - q.depth);
    // brilho quente no miolo da bola
    if (closing > 0.5) {
      const r = baseR * 1.3, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const k = 0.2 + squeeze * 0.4 + (f > 136 ? (f - 136) * 0.03 : 0);
      g.addColorStop(0, `rgba(255,190,110,${k})`); g.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (const p of list) scDrawPiece(ctx, p.kind, p.x, p.y, p.rot, p.size * (p.depth > 0 ? 1.1 : 0.9), closing > 0.8 ? 0.2 : 0, '255,190,110', p.i);
    // na tensão antes de estourar, arcos percorrem a bola
    if (f > 130) {
      const pol = e.av.extra ? e.av.extra.pol : 1;
      for (let k = 0; k < 4; k++) {
        const an = age * 31 + k * 1.6;
        scfBolt(ctx, [cx, cy], [cx + Math.cos(an) * baseR * 1.2, cy + Math.sin(an) * baseR * 1.2], Math.floor(age * 30) + k, 1.8, scPoleRGB(pol > 0 ? 1 : 0), 0.9, 1);
      }
    }
  },
};
// a explosão: pedaços voando radialmente, anéis e fumaça
FXD.scJunkBlast = {
  life: 1.5, layer: 'front',
  draw(ctx, e, age) {
    const rr = rng(777), k = age / e.life;
    if (k < 0.3) {
      const r = lerp(40, 620, Ease.o(k / 0.3)), a = 1 - k / 0.3;
      ctx.save();
      ctx.strokeStyle = `rgba(255,74,58,${0.9 * a})`; ctx.lineWidth = 14 * a + 1;
      ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = `rgba(255,240,220,${0.9 * a})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.x, e.y, r * 0.94, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < e.n; i++) {
      const an = rr() * TAU, v = 500 + rr() * 900, sp = (rr() - 0.5) * 30, kind = Math.floor(rr() * 4), size = 7 + rr() * 13;
      const x = e.x + Math.cos(an) * v * age, y = Math.min(-5, e.y + Math.sin(an) * v * age + 900 * age * age);
      scDrawPiece(ctx, kind, x, y, sp * age, size * clamp((e.life - age) / 0.35, 0, 1), age < 0.25 ? 0.7 : 0, '255,160,90', i);
    }
  },
};
Supreme.extra.scXGather = () => {};
Supreme.extra.scXCall = (e, G, A, D, av, dv) => {
  Effects.spawn('scJunkVeil', {});
  Supreme.scBall = Effects.spawn('scJunkBall', { dv, av, count: e.o && e.o.n ? e.o.n : 0 });
  ScreenFX.doFlash(0.22, '160,210,255');
  Effects.spawn('scWave', { p: [av.S.hip[0], -10], r0: 900, r1: 40, squash: 0.3, life: 0.6, rgb: '58,160,255', filings: 40 });
  Sound.sfx('scGroan', 1);
  Camera.shake(8, 0.5);
};
Supreme.extra.scXLift = (e, G, A, D, av, dv) => {
  Effects.spawn('scLink', { from: () => scfTip(av), to: () => (dv.S ? dv.S.neck : null), rgb: '58,160,255', n: 3, life: 0.7 });
  Sound.sfx('scPull', 1);
};
Supreme.extra.scXCrush = (e, G, A, D, av, dv) => {
  if (Supreme.scBall) Supreme.scBall.lastCrush = e.f;
  const S = dv.S;
  Effects.spawn('scSteam', { p: [S.hip[0], S.hip[1]], n: 10, life: 0.6 });
  Particles.burst(PT.SPARK, S.hip[0], S.hip[1] - 20, 22, { dir: 0, spread: 360, speed: 720, size: 2.6, life: 0.38, drag: 2.2, grav: 800, rgb: SCF_SPARK });
  Camera.shake(9, 0.2);
};
Supreme.extra.scXTension = (e, G, A, D, av) => {
  if (av.extra) av.extra.kick = 1;
  Sound.sfx('scRailCharge', 1);
  Sound.sfx('scHum', 1);
};
// a inversão final: a bola estoura e tudo voa
Supreme.extra.scXBlast = (e, G, A, D, av, dv) => {
  const S = dv.S, x = S ? S.hip[0] : D.x, y = S ? S.hip[1] - 30 : D.y - 110;
  Effects.spawn('scJunkBlast', { x, y, n: 46 });
  Effects.spawn('scWave', { p: [x, y], r0: 30, r1: 520, life: 0.42, rgb: '255,74,58', filings: 40 });
  Effects.spawn('popText', { p: [x, y - 170], text: 'REPELE!', color: '255,208,196', life: 0.9, size: 62 });
  scfGround(x, 1.7);
  Decals.crack(x, 240, 12, 10);
  ScreenFX.doFlash(0.45, '255,190,160');
  Sound.sfx('scFlipOut', 1);
  Sound.sfx('scScrapBoom', 1);
  Camera.shake(22, 0.6);
};
