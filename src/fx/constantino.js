// Constantino (motor 4.5) — efeitos: o giz-ouro riscado pela brasa (o sigilo em 9 quadros, a cinza some em 90), a
// palavra que cai, a marca no peito do rival, a fumaça de tabaco, impactos, tiros e ganchos de locomoção. Só apresentação.
'use strict';

const trqK4 = () => typeof Kairos !== 'undefined';
const TRQFX_SALT_RGB = [244, 241, 234], TRQFX_SMOKE_RGB = [163, 154, 136], TRQFX_WATER_RGB = '207,232,242', TRQFX_FIRE_RGB = '255,138,42';
if (trqK4()) Kairos.defineKind('trqCristal', T => new T.OctahedronGeometry(0.55, 0));

Object.assign(MVFX_SFX, {
  trqBolsoFx: ['trqPano', 0.3], trqCinzaFx: ['trqCinza', 0.3], trqArmaFx: ['trqPano', 0.4], trqTampaFx: ['trqTampa', 0.7], trqPassoFx: ['trqPasso', 0.4], trqOmbroFx: ['trqPano', 0.5],
  trqSobeFx: ['trqPano', 0.4], trqChuteFx: ['trqPasso', 0.3], trqRasteiraFx: ['trqRasteira', 0.4], trqGiroFx: ['trqPano', 0.5], trqPuxaFx: ['trqPano', 0.6], trqPoeiraFx: ['trqPasso', 0.6],
  trqIgnisFx: ['trqChama', 0.8], trqRiscaFx: ['trqGiz', 0.6], trqVadeFx: ['trqGiz', 0.8], trqSurgeFx: ['trqGiz', 0.6], trqBracoFx: ['trqBraco', 0.9], trqRetroFx: ['trqGiz', 0.8], trqSalFx: ['trqSalPitada', 0.8],
  trqSoproFx: ['trqAnel', 0.7], trqFrascoTira: ['trqVidro', 0.3], trqFrascoFx: ['trqVidro', 0.9], trqBitucaFx: ['trqBituca', 0.6], trqPederneira: ['trqPedra', 0.7], trqAcendeFx: ['trqAcende', 0.9],
  trqChamaMortos: ['trqFantasma', 0.6], trqFantasmasFx: ['trqFantasma', 0.8], trqApalpaFx: ['trqPano', 0.6], trqDeOmbrosFx: ['trqTosse', 0.5], trqXCall: ['trqTampa', 1], trqApertoFx: ['trqAperto', 0.8],
});
Object.assign(ELEMENT_SFX, { trqChama: 'trqChamaLambe', trqGiz: 'trqGiz', trqSal: 'trqSalGraos', trqFumo: 'trqAnel', trqBento: 'trqChiado', trqVolta: 'trqGiz', trqGarra: 'trqBraco', trqFantasma: 'trqFantasma' });
Object.assign(PROJ_SFX, { trqSigilo: 'trqGiz', trqAnelAr: 'trqAnel', trqBituca: 'trqBituca' });

// ---------- o giz-ouro: os sete sigilos (em unidades de raio) ----------
const trqCirc = (r, n = 14, a0 = 0, a1 = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
const TRQ_SIGILS = {
  IGNIS: [[[0, -1], [0.87, 0.5], [-0.87, 0.5], [0, -1]], [[0, 0.32], [-0.24, 0.02], [0, -0.5], [0.22, -0.04], [0, 0.32]]],                    // triângulo com chama
  SAL: [trqCirc(0.9), [[0, -0.66], [0, 0.66]], [[-0.66, 0], [0.66, 0]]],                                                                       // círculo com cruz
  FUMUS: [trqCirc(0.9), trqCirc(0.42, 10)],                                                                                                    // anel
  AQUA: [[[-0.9, -0.4], [-0.45, -0.7], [0, -0.4], [0.45, -0.7], [0.9, -0.4]], [[-0.9, 0.1], [-0.45, -0.2], [0, 0.1], [0.45, -0.2], [0.9, 0.1]], [[-0.9, 0.6], [-0.45, 0.3], [0, 0.6], [0.45, 0.3], [0.9, 0.6]]], // três ondas
  VADE: [trqCirc(0.9), [[-0.55, 0], [0.62, 0]], [[0.3, -0.3], [0.62, 0], [0.3, 0.3]]],                                                         // aro com seta
  SURGE: [[[-0.6, -0.2], [0, -0.75], [0.6, -0.2]], [[-0.6, 0.25], [0, -0.3], [0.6, 0.25]], [[-0.6, 0.7], [0, 0.15], [0.6, 0.7]]],              // três divisas
  RETRO: [trqCirc(0.62, 12, 0.1, Math.PI * 1.6).map(p => [p[0] + 0.1, p[1]]), [[-0.62, -0.2], [-0.5, 0.25], [-0.15, 0.05]]],                   // seta em gancho ↶
};
// desenha as primeiras `u` (0..1) dos traços: o giz quente (com brilho) ou a cinza
function trqSigilDraw(ctx, word, x, y, r, f, u, hot, alpha) {
  const paths = TRQ_SIGILS[word];
  if (!paths || alpha <= 0.01) return null;
  let total = 0;
  for (const p of paths) for (let i = 1; i < p.length; i++) total += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  let left = total * clamp(u, 0, 1), tip = null;
  const W = (q) => [x + q[0] * r * f, y + q[1] * r];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= alpha;
  const pass = (style, w) => {
    let rem = left;
    ctx.strokeStyle = style; ctx.lineWidth = w;
    for (const p of paths) {
      if (rem <= 0) break;
      ctx.beginPath(); let a = W(p[0]); ctx.moveTo(a[0], a[1]);
      for (let i = 1; i < p.length && rem > 0; i++) {
        const seg = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), k = Math.min(1, rem / (seg || 1));
        const b = W([lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)]);
        ctx.lineTo(b[0], b[1]); rem -= seg; tip = b;
      }
      ctx.stroke();
    }
  };
  if (hot > 0.02) { ctx.globalCompositeOperation = 'lighter'; pass(`rgba(${TRQ_CHALK_RGB},${0.32 * hot})`, r * 0.46); ctx.globalCompositeOperation = 'source-over'; }
  pass(hot > 0.02 ? TRQ_INK : 'rgba(21,17,12,0.5)', r * 0.25);
  pass(hot > 0.02 ? mixHex(TRQ_ASH, TRQ_CHALK, hot) : TRQ_ASH, r * 0.15);
  if (hot > 0.3) pass(TRQ_CHALK_CORE, r * 0.06);
  ctx.restore();
  return tip;
}
// o sigilo riscado no ar: 9 quadros riscando (a brasa na ponta), quente por 0,4 s, cinza até 90 quadros
FXD.trqSigilo = {
  layer: 'front', life: 1.65,
  draw(ctx, e, age) {
    const u = clamp(age / 0.15, 0, 1), hot = 1 - clamp((age - 0.25) / 0.4, 0, 1), a = 1 - clamp((age - 0.6) / 1.05, 0, 1);
    const tip = trqSigilDraw(ctx, e.word, e.x, e.y - (age > 0.6 ? (age - 0.6) * 10 : 0), e.r || 26, e.f || 1, u, hot, a);
    if (tip && u < 1) { ctx.fillStyle = TRQ_EMBER_HI; circle(ctx, tip[0], tip[1], 2 + (e.r || 26) * 0.08); ctx.fill(); }
  },
};
const trqSigilAt = (x, y, word, f, r = 26, life) => Effects.spawn('trqSigilo', { x, y, word, f, r, life: life || 1.65 });
// a frase fecha: as duas palavras correm uma para a outra e viram um selo só, grande (o instante de impacto: luz, onda,
// tremor e o nome da frase); depois o selo esfria em cinza. O nome fica acima do selo, mas nunca na faixa do HUD de cima
// (17% da tela); de perto (e no VADE RETRO) o selo vai para cima e para trás, a 0,7×, para não cobrir a ação
FXD.trqFunde = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const k = e.k || 1, u = Ease.io(clamp(age / 0.16, 0, 1)), x = e.x, f = e.f, d = 64 * k * (1 - u), fade = Math.min(0.3, e.life - 0.16);
    const hot = 1 - clamp((age - 0.3) / 0.3, 0, 1), a = 1 - clamp((age - (e.life - fade)) / fade, 0, 1), r = (40 + 16 * u) * k;
    // a faixa do HUD de cima (17% da tela), em u do mundo: nem o selo nem o nome entram nela
    const m = ctx.getTransform ? ctx.getTransform() : null, top = m && m.d ? (ctx.canvas.height * 0.17 - m.f) / m.d : -1e9, y = Math.max(e.y, top + r * 1.6);
    if (age >= 0.16 && !e.boom) {
      e.boom = 1; trqChalk(x, y, 18, 520); Camera.shake(5, 0.2);
      Effects.spawn('ring', { p: [x, y], r0: 30 * k, r1: 190 * k, w: 8, color: TRQ_CHALK_RGB, life: Math.min(0.4, e.life - 0.16) });
      if (trqK4()) { Kairos.light(x, y, [243, 210, 123], 420, 0.6, 0.5); Kairos.wave(x, y, { amp: 16, r: 320, life: 0.35 }); }
    }
    if (u >= 1) {
      ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 12 * k; ctx.strokeStyle = TRQ_INK; circle(ctx, x, y, r * 1.35); ctx.stroke();
      ctx.lineWidth = 6 * k; ctx.strokeStyle = mixHex(TRQ_ASH, TRQ_CHALK, hot); ctx.stroke();
      ctx.setLineDash([3, 7]); ctx.lineWidth = 3; ctx.strokeStyle = TRQ_CHALK; circle(ctx, x, y, r * 1.55); ctx.stroke(); ctx.setLineDash([]);
      // o nome da frase: em cima do selo; sem lugar embaixo da faixa do HUD, ao lado dele, atrás do Constantino
      const t = e.a + ' ' + e.b;
      ctx.font = `${Math.round(34 * Math.min(1, k + 0.15))}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const w = ctx.measureText(t).width, up = y - r * 1.55 - 26 >= top + 20;
      ctx.globalAlpha = a * clamp((age - 0.16) / 0.06, 0, 1);
      let tx = x - f * (r * 1.6 + 12 + w / 2);
      // ao lado: se sair da tela, vai para o outro lado do selo
      if (m && m.a && !up) { const sx = tx * m.a + m.e; if (sx - w * m.a / 2 < 0 || sx + w * m.a / 2 > ctx.canvas.width) tx = x + f * (r * 1.6 + 12 + w / 2); }
      ctx.translate(up ? x : tx, up ? y - r * 1.55 - 26 : y); ctx.rotate(-0.05);
      ctx.lineWidth = 8; ctx.strokeStyle = TRQ_INK; ctx.strokeText(t, 0, 0); ctx.fillStyle = TRQ_CHALK; ctx.fillText(t, 0, 0);
      ctx.restore();
    }
    trqSigilDraw(ctx, e.a, x - f * d, y, r, f, 1, hot, a);
    trqSigilDraw(ctx, e.b, x + f * d, y, r * (u >= 1 ? 0.7 : 1), f, 1, hot, a);
  },
};
// a brasa da vista (o cigarro na boca ou nos dedos); sem vista, a mão
const trqBrasa = view => (view && view.extra && view.extra.cig ? view.extra.cig.b.slice() : view && view.S ? view.S.hF.slice() : [0, -140]);
const trqHandF = view => (view && view.S ? view.S.hF.slice() : [0, -120]);
const trqHandB = view => (view && view.S ? view.S.hB.slice() : [0, -120]);

// ---------- partículas da assinatura ----------
function trqAsh(x, y, n = 4) { Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 120, speed: 60, size: 3, life: 0.9, drag: 1.4, grav: 140, alpha: 0.7, rgb: [107, 93, 74] }); }
function trqEmbers(x, y, n = 5, speed = 260) { Particles.burst(PT.EMBER, x, y, n, { spread: 360, speed, size: 2.2, life: 0.45, drag: 2, grav: 400, alpha: 1, rgb: [255, 150, 60] }); }
function trqChalk(x, y, n = 6, speed = 300) { Particles.burst(PT.SPARK, x, y, n, { spread: 360, speed, size: 2, life: 0.35, drag: 2.4, alpha: 1, rgb: [243, 210, 123] }); }
function trqPuff(x, y, n = 3, size = 18, dir = -90) { Particles.burst(PT.SMOKE, x, y, n, { dir, spread: 60, speed: 60, size, life: 1.1, alpha: 0.32, grow: 2, drag: 1.6, grav: -60, rgb: TRQFX_SMOKE_RGB }); }
function trqSalt(x, y, n = 8, dir = -90, spread = 160, speed = 320) { Particles.burst(PT.DEBRIS, x, y, n, { dir, spread, speed, size: 2.2, life: 0.6, drag: 0.8, grav: 1300, alpha: 1, rgb: TRQFX_SALT_RGB }); }
function trqDrops(x, y, n = 8, dir = -90, spread = 140, speed = 380) { Particles.burst(PT.DEBRIS, x, y, n, { dir, spread, speed, size: 2.6, life: 0.6, drag: 0.6, grav: 1400, alpha: 0.9, rgb: [180, 220, 240] }); }
function trqSteam(x, y, n = 4) { Particles.burst(PT.SMOKE, x, y, n, { dir: -90, spread: 50, speed: 120, size: 16, life: 0.8, alpha: 0.35, grow: 1.8, drag: 2, grav: -180, rgb: [236, 244, 248] }); }
// fogo: base opaca de fora para dentro (tinta, laranja, miolo) e o brilho somado por cima, a 0,35
const TRQ_LINGUA = ['#ff6a1a', TRQ_EMBER, TRQ_EMBER_HI];
function trqLingua(ctx, L) {
  ctx.save(); ctx.lineJoin = 'round';
  L.forEach((p, i) => { poly(ctx, p); ctx.closePath(); ctx.fillStyle = TRQ_LINGUA[i] || TRQ_EMBER_HI; ctx.fill(); if (!i) { ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 2; ctx.stroke(); } });
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.35; ctx.fillStyle = TRQ_EMBER; poly(ctx, L[0]); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function trqTongues(x, y, n = 3, dir = -90) { Particles.burst(PT.EMBER, x, y, n * 3, { dir, spread: 50, speed: 260, size: 4, life: 0.4, drag: 2.4, grav: -300, alpha: 1, rgb: [255, 160, 60] }); }
// o anel de fumaça de tabaco (o truque de quem fuma): um toro que cresce e se desfaz
FXD.trqAnelFx = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = e.follow ? e.follow(env) : e.p, R = lerp(e.r0 || 8, e.r1 || 40, Ease.o(k));
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(e.rot || 0);
    ctx.beginPath(); ctx.ellipse(0, 0, R, R * (e.squash || 0.55), 0, 0, TAU);
    ctx.strokeStyle = `rgba(21,17,12,${0.4 * (1 - k)})`; ctx.lineWidth = (e.w || 7) * (1 - k * 0.5) + 3; ctx.stroke();
    ctx.strokeStyle = `rgba(${TRQFX_SMOKE_RGB.join(',')},${0.75 * (1 - k)})`; ctx.lineWidth -= 3; ctx.stroke();
    ctx.strokeStyle = `rgba(207,198,180,${0.5 * (1 - k)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, -1, R, R * (e.squash || 0.55), 0, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
    ctx.restore();
  },
};
const trqRing = (p, o = {}) => Effects.spawn('trqAnelFx', Object.assign({ p }, o));

// ---------- a palavra que cai da boca (golpe levado, defesa) e a marca de volta no peito do rival ----------
FXD.trqPalavraCai = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.save(); ctx.translate(e.x, e.y + age * age * 500); ctx.rotate((e.f || 1) * age * 2.2);
    ctx.font = `${22}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = 1 - k; ctx.lineWidth = 4; ctx.strokeStyle = TRQ_INK; ctx.strokeText(e.word, 0, 0); ctx.fillStyle = TRQ_ASH; ctx.fillText(e.word, 0, 0);
    ctx.restore();
  },
};
FXD.trqMarcaFx = {
  layer: 'front', life: 3,
  draw(ctx, e, age, env) {
    const M = env.M, D = M && M.fighters ? M.fighters[e.target] : null, v = typeof G !== 'undefined' && G && G.views ? G.views[e.target] : null;
    if (!D || !(D.trqVoltaT > 0 || age < 0.1) || !v || !v.S) { e.life = Math.min(e.life, age); return; }
    const S = v.S, c = [lerp(S.hip[0], S.neck[0], 0.62), lerp(S.hip[1], S.neck[1], 0.62)], pulse = 0.6 + 0.4 * Math.sin(age * 9);
    trqSigilDraw(ctx, 'RETRO', c[0], c[1], 18, -(Math.sign(S.face) || 1), 1, pulse, 0.85);
  },
};

// ---------- impactos ----------
function trqHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (34 + dmg * 0.5) * s, spikes: 8, life: 0.18 + big * 0.04, color: '255,230,190' });
  Particles.burst(PT.DUST, x, y, 3 + big * 2, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 240, size: 9, life: 0.35, alpha: 0.3, grow: 1.6, drag: 3.4, rgb: [210, 196, 170] });
}
Object.assign(FXP.hitTypes, {
  trqSoco: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.8, big); },
  trqSapato: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.9, big); Particles.burst(PT.DEBRIS, x, y, 3, { dir: dir > 0 ? -20 : 200, spread: 60, speed: 260, size: 2.4, life: 0.4, drag: 1, grav: 1300, rgb: [90, 70, 50] }); },
  trqIsqueiro: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 1, big); sparks(x, y, 6, [255, 210, 120], dir, 520, 70); trqTongues(x, y, 2, dir > 0 ? -30 : -150); },
  trqChama: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.7, big); trqTongues(x, y, 3); trqEmbers(x, y, 4); if (trqK4()) Kairos.light(x, y, [255, 150, 60], 200, 0.25, 0.6); },
  trqGiz: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.8, big); trqChalk(x, y, 8, 360); trqAsh(x, y, 3); },
  trqSal: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.6, big); trqSalt(x, y, 10, dir > 0 ? -40 : 220, 120, 340); if (trqK4()) Kairos.debris('trqCristal', x, y, 3, { speed: 260, size: 4, spread: 200, color: 0xf4f1ea, life: 0.8 }); },
  trqFumo: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.6, big); trqRing([x, y], { r0: 10, r1: 60, w: 8 }); trqPuff(x, y, 3, 20); },
  trqBento: (x, y, dir, big, dmg) => { trqHitCore(x, y, dir, dmg, 0.7, big); trqDrops(x, y, 10); trqSteam(x, y - 10, 3); if (trqK4()) Kairos.debris('drop', x, y, 4, { speed: 300, size: 4, spread: 200, color: 0xcfe8f2, life: 0.7 }); },
  trqBrasa: (x, y, dir, big, dmg) => { trqEmbers(x, y, 10, 320); trqAsh(x, y, 4); },
  trqGarra: (x, y, dir, big, dmg) => {
    trqHitCore(x, y, dir, dmg, 1, big); trqEmbers(x, y, 8, 360);
    Effects.spawn('trqGarras', { x, y, dir, life: 0.22 });
  },
  trqFantasma: (x, y, dir, big, dmg) => { Effects.spawn('ring', { p: [x, y], r0: 10, r1: 80, w: 4, color: TRQ_GHOST_RGB, life: 0.35, alpha: 0.7 }); trqPuff(x, y, 2, 24); },
  trqVolta: (x, y, dir, big, dmg) => {
    trqHitCore(x, y, dir, dmg, 1.2, 2); trqChalk(x, y, 14, 480);
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 120, w: 6, color: TRQ_CHALK_RGB, life: 0.35 });
    Effects.spawn('trqSigilo', { x, y: y - 10, word: 'RETRO', f: -dir, r: 40, life: 0.8 });
  },
});

// ---------- os tiros das palavras ----------
PROJ.trqSigilo.draw = (ctx, P, x, y, G) => {
  const t = (P.t || 0) + (G ? G.frame % 60 : 0) * 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.18 * Math.sign(P.vx || 1));
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${TRQ_CHALK_RGB},0.18)`; circle(ctx, 0, 0, 38); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  trqSigilDraw(ctx, 'VADE', 0, 0, 26, Math.sign(P.vx || 1), 1, 1, 1);
  ctx.restore();
  // o rastro de cinza
  ctx.strokeStyle = 'rgba(107,93,74,0.5)'; ctx.lineWidth = 3; poly(ctx, [[x - Math.sign(P.vx) * 30, y], [x - Math.sign(P.vx) * 80, y + 4]]); ctx.stroke();
};
PROJ.trqAnelAr.draw = (ctx, P, x, y) => {
  const k = clamp((P.t || 0) / 30, 0, 1), R = lerp(14, 26, k);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(P.vy, P.vx));
  ctx.beginPath(); ctx.ellipse(0, 0, R * 0.6, R * 1.2, 0, 0, TAU); ctx.strokeStyle = 'rgba(21,17,12,0.5)'; ctx.lineWidth = 12; ctx.stroke();
  ctx.strokeStyle = 'rgba(163,154,136,0.95)'; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = 'rgba(207,198,180,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.6, R * 1.2, 0, Math.PI * 0.9, Math.PI * 1.6); ctx.stroke();
  ctx.restore();
};
PROJ.trqBituca.draw = (ctx, P, x, y) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate((P.t || 0) * 0.6);
  ctx.fillStyle = '#efe8d4'; ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 1.2; ctx.fillRect(-6, -2, 12, 4); ctx.strokeRect(-6, -2, 12, 4);
  ctx.fillStyle = '#c9a46a'; ctx.fillRect(-6, -2, 4, 4);
  if (!P.apagada) { ctx.fillStyle = TRQ_EMBER; circle(ctx, 6, 0, 2.6); ctx.fill(); }
  ctx.restore();
  if (!P.apagada && (P.t || 0) % 3 === 0) trqEmbers(x, y, 1, 60);
};
PROJ.trqFrasco.draw = () => {};

// ---------- golpes de base e as palavras (mvfx) ----------
Object.assign(FXP.moves, {
  trqBolsoFx(F, view) { const p = trqHandB(view); Particles.burst(PT.DUST, p[0], p[1], 2, { spread: 120, speed: 80, size: 5, life: 0.3, alpha: 0.3, drag: 3, rgb: [210, 196, 170] }); },
  trqCinzaFx(F, view) { const p = trqBrasa(view); trqAsh(p[0], p[1], 3); },
  trqArmaFx(F, view) { if (view.extra) for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, -F.face * 300, -100); },
  trqTampaFx(F, view) { const p = trqHandF(view); sparks(p[0], p[1], 4, [255, 210, 120], F.face, 300, 90); if (view.extra) view.extra.lid.kick(0, 12); },
  trqPassoFx(F) { Particles.burst(PT.DUST, F.x - F.face * 10, -3, 3, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 140, size: 8, flat: 0.3, life: 0.35, alpha: 0.25, grow: 1.3, drag: 4, rgb: [190, 176, 150] }); },
  trqOmbroFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 5, alpha: 0.2 }); },
  trqSobeFx(F, view) { const p = trqHandF(view); Particles.burst(PT.STREAK, p[0], p[1], 3, { dir: -90, spread: 20, speed: 420, size: 2, life: 0.15, drag: 2, alpha: 0.8, rgb: [255, 255, 255] }); },
  trqChuteFx(F, view) { const p = view.S.fF; Particles.burst(PT.DEBRIS, p[0], p[1], 2, { spread: 120, speed: 200, size: 2.2, life: 0.4, drag: 1, grav: 1200, rgb: [120, 100, 80] }); },
  trqRasteiraFx(F) { Particles.burst(PT.DUST, F.x + F.face * 70, -4, 6, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 260, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [190, 176, 150] }); },
  trqGiroFx(F, view) { for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, -F.face * 700, -260); },
  trqPuxaFx(F, view) { if (view.extra && view.S) view.extra.tie.kick(view.S.neck[0], view.S.neck[1], -F.face * 500, 0, 120); },
  trqPoeiraFx(F) { Particles.burst(PT.DUST, F.x, -4, 10, { dir: -90, spread: 170, speed: 260, size: 12, flat: 0.3, life: 0.5, alpha: 0.32, grow: 1.6, drag: 3.6, rgb: [190, 176, 150] }); Decals.crack(F.x, 40, 4, 1); },
  trqIgnisFx(F, view) { const p = trqHandF(view), q = [p[0] + F.face * 60, p[1] - 8]; trqTongues(q[0], q[1], 4, F.face > 0 ? -10 : -170); if (trqK4()) Kairos.light(q[0], q[1], [255, 150, 60], 260, 0.4, 0.7); },
  trqRiscaFx(F, view) { const p = trqBrasa(view); trqChalk(p[0], p[1], 3, 120); },
  trqVadeFx(F, view) { const p = trqHandF(view); Effects.spawn('ring', { p, r0: 6, r1: 50, w: 3, color: TRQ_CHALK_RGB, life: 0.2 }); },
  trqSurgeFx(F) { trqSigilAt(F.x + F.face * 56, -6, 'SURGE', F.face, 34); },
  trqBracoFx(F) { Effects.spawn('trqBraco', { x: F.x + F.face * 56, f: F.face, life: 0.7 }); Decals.crack(F.x + F.face * 56, 50, 5, 2); Camera.shake(6, 0.2); },
  trqRetroFx(F, view) { const p = trqHandF(view); trqChalk(p[0], p[1], 5, 220); },
  trqSalFx(F, view) { const p = trqHandB(view); trqSalt(p[0], p[1], 14, F.face > 0 ? -15 : 195, 40, 520); },
  trqSoproFx(F, view) { const S = view.S, p = [S.head[0] + F.face * 20, S.head[1] + 6]; trqRing(p, { r0: 4, r1: 18, w: 4, life: 0.4 }); },
  trqFrascoTira(F, view) { const p = trqHandF(view); Effects.spawn('ring', { p, r0: 4, r1: 22, w: 2, color: TRQFX_WATER_RGB, life: 0.2 }); },
  trqFrascoFx(F) { trqDrops(F.x, -10, 18, -90, 170, 520); trqSteam(F.x - 60, -20, 3); trqSteam(F.x + 60, -20, 3); Effects.spawn('ring', { p: [F.x, -4], r0: 10, r1: 140, squash: 0.2, w: 5, color: TRQFX_WATER_RGB, life: 0.35 }); },
  trqBitucaFx(F, view) { const p = trqHandF(view); trqEmbers(p[0], p[1], 3, 120); },
  trqPederneira(F, view) { const p = trqHandF(view); sparks(p[0], p[1], 6, [255, 220, 140], F.face, 260, 120); },
  trqAcendeFx(F, view) { const p = trqBrasa(view); trqEmbers(p[0], p[1], 6, 140); trqPuff(p[0], p[1] - 6, 2, 14); if (view.extra) view.extra.drag(); if (trqK4()) Kairos.light(p[0], p[1], [255, 170, 80], 220, 0.5, 0.6); },
  trqChamaMortos(F, view) { if (view.extra) view.extra.ghostA = Math.max(view.extra.ghostA, 0.6); },
  trqFantasmasFx(F) { Particles.burst(PT.SMOKE, F.x + F.face * 120, -90, 6, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 300, size: 26, life: 0.7, alpha: 0.25, grow: 1.6, drag: 2, rgb: [200, 214, 226] }); },
  trqApalpaFx(F, view) { const p = trqHandF(view); Particles.burst(PT.DUST, p[0], p[1], 2, { spread: 160, speed: 60, size: 4, life: 0.3, alpha: 0.4, drag: 3, rgb: [210, 196, 170] }); },
  trqDeOmbrosFx(F, view) { const S = view.S; Effects.spawn('popText', { p: [S.head[0], S.head[1] - 40], text: 'CADÊ O FOGO?', color: '230,223,204', size: 22, life: 0.8, tilt: -4 }); },
  trqXCall(F, view) { const p = trqHandF(view); trqChalk(p[0], p[1], 10, 260); if (trqK4()) Kairos.light(p[0], p[1], [243, 210, 123], 300, 0.5, 0.7); },
  trqApertoFx(F, view) { const p = trqHandF(view); Effects.spawn('ring', { p, r0: 6, r1: 60, w: 3, color: TRQ_CHALK_RGB, life: 0.3 }); },
  // a cada quadro: a tossezinha, as faíscas da entrada e da vitória, o cigarro que cai no nocaute
  'frame.constantino'(F, view) {
    const ex = view && view.extra;
    if (!ex || !view.S) return;
    if (F.anim === 'intro') {
      if (F.af === 1) trqPuff(F.x, -60, 8, 40, -90);
      if (F.af === 56) { Sound.sfx('trqTampa', 0.8); Sound.sfx('trqAcende', 0.7); const p = trqHandF(view); sparks(p[0], p[1], 6, [255, 220, 140], F.face, 220, 90); }
      if (F.af === 100) { const p = trqBrasa(view); trqPuff(p[0], p[1], 6, 26, -60); ex.ghostA = 0; }
    }
    if (F.anim === 'victory') {
      if (F.af === 22 || F.af === 34) Sound.sfx('trqCaneta', 0.5);
      if (F.af === 70) { Sound.sfx('trqAcende', 0.6); ex.drag(); }
    }
    if (F.anim === 'fid.trqTosse' && F.af === 6) Sound.sfx('trqTosse', 0.4);
    // nocaute: o cigarro voa e fica fumegando no chão
    if ((F.st === 'ko' || F.st === 'koDown') && !ex.koCig) { ex.koCig = 1; Effects.spawn('trqCigChao', { x: F.x - F.face * 40, life: 4, lit: ex.lit }); }
    if (F.st !== 'ko' && F.st !== 'koDown') ex.koCig = 0;
  },
  'land.constantino'(F, view, e) { if (view && view.extra && view.extra.land) view.extra.land(e && e.v ? e.v : 600); },
  // segundo pulo: chuta o ar e a fumaça vira um anel sob o sapato
  'jump.constantino'(F, view, e) { if (!e || e.n < 2 || !view || !view.S) return; trqRing([view.S.fB[0], view.S.fB[1] + 4], { r0: 6, r1: 34, w: 6, squash: 0.3, life: 0.5 }); Sound.sfx('trqAnel', 0.5); },
  'dash.constantino'(F, view) { for (const cl of (view && view.cloths) || []) if (cl.ready) clothGust(cl, -F.face * 500, -60); },
});
// o braço do demônio que sobe do anel de giz (SURGE sozinho): antebraço escuro rachado de brasa e a mão de quatro garras,
// aberta na subida e fechada no segundo acerto (desenhado virado para a frente: scale(f, 1))
FXD.trqBraco = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(clamp(age / 0.12, 0, 1)) * (1 - clamp((k - 0.6) / 0.4, 0, 1)), H = 240 * up;
    if (H < 4) return;
    const c = Ease.io(clamp((age - 0.05) / 0.1, 0, 1)), wy = -H * 0.7;
    ctx.save(); ctx.translate(e.x, 0); ctx.scale(e.f, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    trqFill(ctx, [[-20, 2], [-26, -H * 0.36], [-16, wy], [16, wy], [24, -H * 0.36], [18, 2]], '#1d1418', TRQ_INK, 3);
    // as rachaduras de brasa no antebraço
    ctx.strokeStyle = TRQ_EMBER; ctx.lineWidth = 3;
    for (const q of [[[-8, -H * 0.12], [4, -H * 0.3], [-6, -H * 0.5]], [[10, -H * 0.42], [2, -H * 0.6]]]) { poly(ctx, q); ctx.stroke(); }
    // a palma e os quatro dedos (falange, falange, garra de osso)
    trqFill(ctx, [[-20, wy + 4], [-26, wy - 26], [-8, wy - 42], [22, wy - 38], [28, wy - 14], [18, wy + 4]], '#1d1418', TRQ_INK, 3);
    for (let i = 0; i < 4; i++) {
      const bx = -18 + i * 13, by = wy - 38 + Math.abs(i - 1.5) * 4, a0 = -Math.PI / 2 + (i - 1.5) * 0.28 + c * 1.1, a1 = a0 + 0.3 + c * 1.3, L = 30 - Math.abs(i - 1.5) * 4;
      const p1 = [bx + Math.cos(a0) * L, by + Math.sin(a0) * L], p2 = [p1[0] + Math.cos(a1) * L * 0.8, p1[1] + Math.sin(a1) * L * 0.8], a2 = a1 + 0.5 + c * 0.6;
      ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 13; poly(ctx, [[bx, by], p1, p2]); ctx.stroke();
      ctx.strokeStyle = '#1d1418'; ctx.lineWidth = 8; ctx.stroke();
      trqFill(ctx, [[p2[0] + Math.cos(a2 - 1.5) * 4, p2[1] + Math.sin(a2 - 1.5) * 4], [p2[0] + Math.cos(a2) * 16, p2[1] + Math.sin(a2) * 16], [p2[0] + Math.cos(a2 + 1.5) * 4, p2[1] + Math.sin(a2 + 1.5) * 4]], '#e8dcc0', TRQ_INK, 1.6);
    }
    ctx.restore();
  },
};
// o cigarro do nocaute, fumegando no chão
FXD.trqCigChao = {
  layer: 'front', life: 4,
  draw(ctx, e, age) {
    const fall = clamp(age / 0.4, 0, 1), y = lerp(-90, -3, Ease.i2(fall)), x = e.x + (1 - fall) * 20;
    ctx.save(); ctx.translate(x, y); ctx.rotate(fall * 3);
    ctx.fillStyle = '#efe8d4'; ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 1; ctx.fillRect(-7, -2, 14, 4); ctx.strokeRect(-7, -2, 14, 4);
    if (e.lit) { ctx.fillStyle = (Math.floor(age * 6) % 2) ? TRQ_EMBER : TRQ_EMBER_HI; circle(ctx, 7, 0, 2.2); ctx.fill(); }
    ctx.restore();
    if (e.lit && fall >= 1 && Math.floor(age * 60) % 12 === 0) Particles.burst(PT.SMOKE, x + 6, y - 4, 1, { dir: -90, spread: 20, speed: 40, size: 8, life: 1.4, alpha: 0.3, grow: 2.2, drag: 1, grav: -40, rgb: TRQFX_SMOKE_RGB });
  },
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // a palavra dita: a brasa risca o sigilo no ar e a voz sussurra a palavra
  trqPalavra(e, G) {
    const v = G.views[e.slot], p = trqBrasa(v), f = e.face || 1;
    trqSigilAt(p[0] + f * 50, p[1] - 30, e.word, f, 46);
    Sound.sfx('trqVoz', 0.9, { word: e.word }); Sound.sfx('trqGiz', 0.4);
    if (v && v.extra) v.extra.ember.kick(0, 8);
  },
  trqFrase(e, G) {
    const v = G.views[e.slot], p = trqBrasa(v), f = e.face || 1, Fs = G.M.fighters, vr = e.id === 'SVR', perto = vr || Math.abs(Fs[0].x - Fs[1].x) < 260;
    // de perto (menos de 260 u): acima e atrás, a 0,7×; no VADE RETRO some antes do quadro 18 (a palma na testa)
    const hd = v && v.S ? v.S.head : p;
    Effects.spawn('trqFunde', Object.assign(perto ? { x: hd[0] - f * 70, y: hd[1] - 110, k: 0.7 } : { x: p[0] + f * 104, y: p[1] - 66 }, { a: e.a, b: e.b, f, life: vr ? 0.28 : 0.8 }));
    Sound.sfx('trqVoz', 1, { word: e.a, echo: 1 }); Sound.sfx('trqVozB', 1, { word: e.b, echo: 1, delay: 0.16 });
  },
  trqCai(e, G) { const v = G.views[e.slot]; if (v && v.S) Effects.spawn('trqPalavraCai', { x: v.S.head[0], y: v.S.head[1] - 60, word: e.word, f: e.face, life: 0.9 }); Sound.sfx('trqCinza', 0.5); },
  trqCinza(e, G) { const v = G.views[e.slot]; if (v && v.S) trqAsh(v.S.head[0], v.S.head[1] - 60, 4); },
  trqQueima(e, G) { const p = trqBrasa(G.views[e.slot]); trqEmbers(p[0], p[1], 2, 80); },
  trqTraga(e, G) { const v = G.views[e.slot], p = trqBrasa(v); if (v && v.extra) v.extra.drag(); trqPuff(p[0], p[1], 2, 12); Sound.sfx('trqTraga', 0.5); },
  trqApaga(e, G) { const p = trqBrasa(G.views[e.slot]); trqPuff(p[0], p[1], 3, 16); if (e.why === 'fim') Sound.sfx('trqTosse', 0.6); },
  trqAcende(e, G) { const p = trqBrasa(G.views[e.slot]); trqEmbers(p[0], p[1], 4, 100); },
  trqSemFogo(e) { Sound.sfx('trqBolsos', 0.8); void e; },
  trqMarca(e, G) { Effects.spawn('trqMarcaFx', { target: e.target, life: 3 }); trqChalk(e.px, e.py, 8, 260); Sound.sfx('trqMarca', 0.9); },
  trqMarcaFim(e) { void e; },
  trqVolta(e, G) {
    Effects.spawn('popText', { p: [e.px, e.py - 60], text: 'QUEM BATE, LEVA!', color: TRQ_CHALK_RGB, size: 30, life: 0.9 });
    Sound.sfx('trqVolta', 1); if (trqK4()) { Kairos.wave(e.px, e.py, { amp: 14, r: 260, life: 0.35 }); Kairos.shot('bump', { dir: e.face }); }
    void G;
  },
  trqRecibo(e, G) { const v = G.views[e.slot]; if (v && v.S) { Effects.spawn('trqRecibo', { x: v.S.hB[0], y: v.S.hB[1], f: e.face, text: e.name, life: 0.9 }); } Sound.sfx('trqCaneta', 0.7); },
  trqFantasmas(e) { Sound.sfx('trqFantasma', 0.7); void e; },
  trqCruza(e) { Particles.burst(PT.DUST, e.x1, -4, 6, { dir: -90, spread: 160, speed: 200, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 3.6, rgb: [190, 176, 150] }); },
});
// o recibo: um papelzinho que sai do caderninho com a frase
FXD.trqRecibo = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x - e.f * age * 40, y = e.y - age * 90;
    ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.6) / 0.4, 0, 1); ctx.translate(x, y); ctx.rotate(Math.sin(age * 8) * 0.2);
    trqFill(ctx, [[-30, -9], [30, -9], [30, 9], [-30, 9]], '#efe8d4', TRQ_INK, 1.2);
    ctx.fillStyle = '#5c4b30'; ctx.font = `10px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e.text, 0, 0, 56);
    ctx.restore();
  },
};
// as três garras escuras do braço do demônio
FXD.trqGarras = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k;
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = TRQ_INK; ctx.lineWidth = 7; poly(ctx, [[e.x - e.dir * 30, e.y - 40 + i * 14], [e.x + e.dir * 34, e.y + 30 + i * 14]]); ctx.stroke();
      ctx.strokeStyle = TRQ_EMBER; ctx.lineWidth = 2.4; ctx.stroke();
    }
    ctx.restore();
  },
};
