// Monge Feiticeiro da Gravidade — o supremo: O MONÓLITO. Ele bate as palmas e o rival perde o peso; as contas do mala
// giram em volta dele e três lajes o prensam. Então as mãos entram no chão e ele ARRANCA o monólito: uma estela inteira,
// quatro vezes a altura dele, com o glifo 磐 lavrado, sobe da terra atrás dele, voa por cima e fica pairando sobre o
// rival, tremendo. Ele vira a mão: o rival despenca e a estela cai em cima. Depois afunda de volta no chão e as contas
// voltam ao fio. Só apresentação: o roteiro está em moves/monolito-special.js (CINE.mltMonolito).
'use strict';

const mltCineOn = M => M && M.cine && M.cine.id === 'mltMonolito';
const mltCineF = env => env.M.cine.f + (env.alpha || 0);
const MLT_MONO_W = 136, MLT_MONO_H = 360;

// o monólito: centro em (cx, cy), giro ang (0 = de pé, ±π/2 = deitado); clip recorta no chão (quando nasce ou afunda)
function mltDrawMonolith(ctx, cx, cy, ang, lit, clipGround) {
  const G = MLT_DEF.look.mlt, W = MLT_MONO_W, H = MLT_MONO_H;
  ctx.save();
  if (clipGround) { ctx.beginPath(); ctx.rect(cx - 900, -4000, 1800, 4000); ctx.clip(); }
  ctx.translate(cx, cy); ctx.rotate(ang); ctx.translate(0, H / 2);
  // a face da frente, a lateral e o topo lascado
  const top = [[-W / 2, -H + 18], [-W / 2 + 14, -H], [W / 2 - 22, -H + 6], [W / 2, -H + 24]];
  mltFill(ctx, [[-W / 2, 0], ...top, [W / 2, 0]], G.stone, MLT_INK, 3.4);
  mltFill(ctx, [[W / 2, -H + 24], [W / 2 + 18, -H + 34], [W / 2 + 18, 8], [W / 2, 0]], G.stoneShade, MLT_INK, 2.4);
  ctx.strokeStyle = G.stoneHi; ctx.lineWidth = 2.4; poly(ctx, [[-W / 2 + 4, -6], ...top.slice(0, 2).map(p => [p[0] + 4, p[1] + 4])]); ctx.stroke();
  // veios e pintas da pedra
  const r = rng(91);
  ctx.save(); poly(ctx, [[-W / 2, 0], ...top, [W / 2, 0]]); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(70,64,56,0.45)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) { const yy = -H * (0.15 + 0.2 * i); ctx.beginPath(); ctx.moveTo(-W / 2, yy); ctx.bezierCurveTo(-W * 0.2, yy + (r() - 0.5) * 40, W * 0.2, yy + (r() - 0.5) * 40, W / 2, yy + (r() - 0.5) * 12); ctx.stroke(); }
  ctx.fillStyle = 'rgba(52,47,42,0.45)';
  for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc((r() - 0.5) * W * 0.9, -r() * H * 0.95, 1 + r() * 2, 0, TAU); ctx.fill(); }
  ctx.restore();
  // o anel lavrado e o glifo 磐, acesos
  const gy = -H * 0.56, R = W * 0.36;
  ctx.strokeStyle = lit > 0.1 ? `rgba(255,160,214,${0.6 + 0.4 * lit})` : 'rgba(92,85,76,0.9)'; ctx.lineWidth = 3;
  circle(ctx, 0, gy, R); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; poly(ctx, [[Math.cos(a) * R, gy + Math.sin(a) * R], [Math.cos(a) * (R + 10), gy + Math.sin(a) * (R + 10)]]); ctx.stroke(); }
  ctx.font = `bold ${Math.round(W * 0.5)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = MLT_INK; ctx.fillText('磐', 2, gy + 3);
  ctx.fillStyle = lit > 0.1 ? `rgba(255,${Math.round(120 + 100 * lit)},${Math.round(190 + 50 * lit)},1)` : '#5c554c'; ctx.fillText('磐', 0, gy);
  if (lit > 0.1) mltGlow(ctx, [0, gy], R * 2.2, lit * 0.7);
  ctx.font = 'bold 18px serif'; ctx.fillStyle = 'rgba(60,54,48,0.85)';
  for (let i = 0; i < 4; i++) { ctx.fillText(['重', '軽', '垂', '石'][i], -W * 0.3, -H * 0.26 + i * 24); ctx.fillText(['石', '垂', '軽', '重'][i], W * 0.3, -H * 0.26 + i * 24); }
  ctx.strokeStyle = 'rgba(40,36,32,0.8)'; ctx.lineWidth = 1.6;
  poly(ctx, [[-W * 0.4, -H * 0.9], [-W * 0.3, -H * 0.8], [-W * 0.36, -H * 0.7]]); ctx.stroke();
  poly(ctx, [[W * 0.42, -H * 0.4], [W * 0.3, -H * 0.34], [W * 0.36, -H * 0.2]]); ctx.stroke();
  for (let i = 0; i < 6; i++) mltRock(ctx, -W / 2 + 10 + i * 23, 4 + (i % 2) * 6, 8 + (i % 3) * 2, i, 'rgba(74,62,50,1)', null, i + 50);
  ctx.restore();
}
// onde está o monólito no quadro f: o centro, o giro e se recorta no chão. Nasce de pé atrás do monge, gira deitado no
// voo e paira deitado sobre o rival (cabe no quadro), cai deitado em cima dele e afunda deitado
function mltMonoAt(e, f) {
  const xm = e.ax - e.side * 110, xv = e.vx, W = MLT_MONO_W, H = MLT_MONO_H, flat = e.side * Math.PI / 2;
  const hangY = -300 - W / 2, restY = -W / 2 + 26;
  if (f < 96) return null;
  if (f < 130) { const u = Ease.o((f - 96) / 34); return { x: xm, y: lerp(H / 2, -H / 2, u), ang: 0, clip: true }; }
  if (f < 170) {
    const u = Ease.io((f - 130) / 40);
    return { x: lerp(xm, xv, u), y: lerp(-H / 2, hangY, u) - Math.sin(u * Math.PI) * 90, ang: flat * u, clip: false };
  }
  if (f < 196) return { x: xv + Math.sin(f * 1.7) * 3, y: hangY, ang: flat + Math.sin(f * 0.9) * 0.01, clip: false };
  if (f < 206) { const u = Ease.i2((f - 196) / 10); return { x: xv, y: lerp(hangY, restY, u), ang: flat, clip: true }; }
  if (f < 236) return { x: xv, y: restY, ang: flat, clip: true };
  const u = Ease.i((f - 236) / 50);
  return u >= 1 ? null : { x: xv, y: lerp(restY, W, u), ang: flat, clip: true };
}

// a cena inteira: o véu, o anel de contas, as três lajes da prensa e o monólito
FXD.mltXScene = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mltCineOn(M)) { e.life = age; return; }
    const f = mltCineF(env), D = M.fighters[1 - M.cine.a], G = MLT_DEF.look.mlt;
    const on = clamp((f - 2) / 12, 0, 1) * (1 - clamp((f - 250) / 40, 0, 1));
    // o véu de pedra
    ctx.save(); ctx.globalAlpha = on * 0.35; ctx.fillStyle = 'rgb(26,22,30)'; ctx.fillRect(e.ax - 1600, -1800, 3200, 1810); ctx.restore();
    // o anel de contas em volta do rival (24 a 100)
    if (f >= 24 && f < 104) {
      const k = clamp((f - 24) / 10, 0, 1) * (1 - clamp((f - 96) / 8, 0, 1));
      for (let i = 0; i < 12; i++) {
        const a = f * 0.12 + i / 12 * TAU, px = D.x + Math.cos(a) * 96, py = D.y - 100 + Math.sin(a) * 44;
        ctx.globalAlpha = k; mltRock(ctx, px, py, 6, a, G.basalt, G.basaltHi, i + 2);
      }
      ctx.globalAlpha = 1;
    }
    // as três lajes da prensa: chegam de cima-trás, cima-frente e de cima, e ficam coladas até 100
    const slabs = [[44, 52, -1, -0.9], [62, 70, 1, -0.9], [80, 88, 0, -1]];
    for (const [f0, f1, sx, sy] of slabs) {
      if (f < f0 || f > 104) continue;
      const u = Ease.i2(clamp((f - f0) / (f1 - f0), 0, 1)), d = lerp(260, 52, u), a = f > 98 ? 1 - (f - 98) / 6 : 1;
      const px = D.x + sx * d * e.side, py = D.y - 100 + sy * d * (sx ? 0.6 : 1);
      mltDrawSlab(ctx, px, py, MLT_SLAB_W, MLT_SLAB_T, sx ? Math.PI / 2 : 0, 60 + f0, 1, a);
    }
    // o monólito
    const mo = mltMonoAt(e, f);
    if (mo) {
      // a sombra dele no chão quando paira
      // a sombra no chão: estreita de pé, larga deitado; escurece quando ele desce
      const wide = Math.abs(Math.sin(mo.ang)), sw = lerp(MLT_MONO_W * 0.7, MLT_MONO_H * 0.55, wide);
      if (mo.y < -MLT_MONO_W) { ctx.fillStyle = `rgba(12,11,16,${clamp(0.25 + 200 / (-mo.y + 200) * 0.25, 0, 0.55)})`; ctx.beginPath(); ctx.ellipse(mo.x, -2, sw, 10, 0, 0, TAU); ctx.fill(); }
      mltDrawMonolith(ctx, mo.x, mo.y, mo.ang, f >= 176 && f < 236 ? 1 : 0.5, mo.clip);
    }
  },
};
function mltXHitFx(x, y, dir, dmg) {
  Effects.spawn('impact', { p: [x, y], size: 90, color: MLT_GLOW_RGB, spikeColor: '242,236,224', spikes: 12 });
  Effects.spawn('mltShock', { x, r0: 30, r1: 380, w: 10, life: 0.5 });
  Effects.spawn('mltShock', { x, r0: 20, r1: 260, w: 5, rgb: '168,160,146', life: 0.6 });
  mltDust(x, 24, 440); mltChips(x, -20, 8, 620, 10);
  bloodSpray(x, y, Math.max(2, Math.round(dmg / 25)), dir);
  Decals.crack(x, 140, 12, 4);
  Camera.shake(20, 0.55);
}
Object.assign(FXP.hitTypes, { mltXHit: (x, y, dir, big, dmg) => mltXHitFx(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // o chamado: o mala acende, as contas estalam e os seixos correm
  mltXCall(F, view) {
    const S = view.S;
    for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: [lerp(S.hip[0], S.neck[0], 0.5), lerp(S.hip[1], S.neck[1], 0.5)], r0: 130 - i * 30, r1: 10, w: 3, color: MLT_GLOW_RGB, life: 0.3 + i * 0.06 });
    Sound.sfx('mltCast', 0.9, { pitch: 0.8 });
    mltSpellOf(view, 1.4);
  },
  mltClapFx(F, view) { const p = mltHandOf(view); Effects.spawn('mltLens', { p, r: 120, inward: false, life: 0.3 }); Camera.shake(6, 0.18); },
});

Object.assign(FXP.events, {
  mltXSetup(e, G) {
    Effects.spawn('mltXScene', { ax: e.ax, vx: e.vx, side: e.side, life: 6.5 });
    const v = G.views[e.slot];
    if (v && v.extra) v.extra.spell(1.4);
  },
});

Object.assign(Supreme.extra, {
  // as palmas: o rival perde o peso; o tom de pedra e o zoom de entrada
  mltXFloat(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('mltXClap', 1);
    mltMotes(D.x, D.y - 10, 20);
    if (mltK4()) { Kairos.grade({ sat: 0.6, tint: [1.04, 0.94, 1.0], contrast: 1.14 }, 4.6, 0.8); Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.12, 0.06], [0.5, 0.03]] }); Kairos.light(D.x, D.y - 100, [232, 240, 252], 300, 0.8, 0.6); }
  },
  mltXRing(e, G, A) { Sound.sfx('mltOrbit', 0.9); const v = G.views[A.slot]; if (v && v.extra) v.extra.spell(1); },
  mltXSlabs(e, G, A) { Sound.sfx('mltRip', 0.9); void A; },
  // as mãos no chão: a terra racha e o monólito sobe atrás dele
  mltXRip(e, G, A) {
    Sound.sfx('mltXRip', 1);
    const x = A.x - A.face * 110;
    Effects.spawn('mltShock', { x, r0: 20, r1: 260, w: 8, life: 0.5 });
    mltDust(x, 20, 380); mltChips(x, -10, 8, 560, 10); Decals.crack(x, 120, 10, 3);
    if (mltK4()) { Kairos.wave(x, -60, { amp: 30, r: 360, life: 0.5 }); Kairos.debris('mltChip', x, -20, 8, { speed: 520, size: 12, spread: 220, color: 0x8d8478, life: 1.4 }); }
    Camera.shake(16, 0.9);
  },
  mltXRaise(e, G, A) { Sound.sfx('mltWhoosh', 1, { pitch: 0.5 }); if (mltK4()) Kairos.shot({ dur: 1.2, zoom: [[0, 0], [0.5, -0.12], [1.2, -0.1]] }); void A; },
  // a mão vira: o peso volta em dobro
  mltXInvert(e, G, A, D) {
    Sound.sfx('mltQueda', 1);
    Effects.spawn('speedlines', { dir: 0, vertical: true, life: 0.5, n: 16, alpha: 0.45 });
    if (mltK4()) { Kairos.grade({ sat: 0.4, tint: [1.12, 0.88, 1.0], contrast: 1.24 }, 1.2, 0.8); Kairos.ramp(0.4, 0.3); }
    Effects.spawn('mltLens', { p: [D.x, D.y - 100], r: 200, inward: true, life: 0.35 });
  },
  // o monólito cai em cima
  mltXCrash(e, G, A, D) {
    ScreenFX.doFlash(0.45, '255,214,236');
    if (mltK4()) { Kairos.impactFrame(3, { ink: [18, 12, 20], paper: [236, 230, 222] }); Kairos.shot('final', { dir: A.face }); Kairos.wave(D.x, -20, { amp: 48, r: 560, life: 0.5 }); Kairos.debris('mltChip', D.x, -30, 12, { speed: 640, size: 12, spread: 260, color: 0x8d8478, life: 1.4 }); }
  },
  // o monólito afunda e as contas voltam ao fio
  mltXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (mltK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('mltXSettle', 1);
    mltDust(A.x, 6, 160);
  },
});
