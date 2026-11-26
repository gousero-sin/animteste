// Rōnin da Lâmina Guiada — supremo: ESTRELA DE OITO CORTES. Tudo para (a cor esfria e quase some, sem zerar); ele expira,
// a bainha sobe atrás e as mechas se erguem como na água; a lâmina cruza o rival oito vezes, cada travessia girada 45° a
// partir do Ímpeto de antes (a agulha do mon dá a volta inteira) e deixando uma linha de aço parada no ar; ele dá as costas
// e anda três passos enquanto a lâmina faz um arco longo de volta para a bainha; o clique; dez quadros de silêncio; e as
// oito linhas fecham numa estrela. Só apresentação: o roteiro (posições, danos, o arremesso no rumo do Ímpeto) está em
// moves/ronin-special.js (CINE.rlnX). As linhas leem o ângulo de partida do evento rlnXSetup.
'use strict';

const rlnXOn = M => M && M.cine && M.cine.id === 'rlnX';
const rlnXF = env => env.M.cine.f + (env.alpha || 0);
const RLN_XC0 = 58, RLN_XCS = 15, RLN_XN = 8, RLN_XLEN = 330, RLN_XSTAR = 231;
// o centro do rival e o ângulo de cada travessia
function rlnXCenter(M) { const D = M.fighters[1 - M.cine.a]; return [D.x, D.y - 110]; }
const rlnXAng = (a0, k) => a0 + k * Math.PI / 4;
// a lâmina atravessa: entra por um lado da linha e sai pelo outro em 6 quadros (−3 a +3 do acerto)
function rlnXCrossing(f, a0, c) {
  for (let k = 0; k < RLN_XN; k++) {
    const fk = RLN_XC0 + k * RLN_XCS, u = (f - (fk - 3)) / 6;
    if (u < 0 || u > 1) continue;
    const a = rlnXAng(a0, k), ux = Math.cos(a), uy = Math.sin(a), d = lerp(-260, 260, Ease.io(u));
    const mid = [c[0] + ux * d, c[1] + uy * d];
    return { b: [mid[0] - ux * RLN_LEN * 0.55, mid[1] - uy * RLN_LEN * 0.55], t: [mid[0] + ux * RLN_LEN * 0.45, mid[1] + uy * RLN_LEN * 0.45] };
  }
  return null;
}
// a volta: um arco longo por cima, do rival até a boca da bainha (176 a 218)
function rlnXReturnPath(f, c, mouth) {
  const u = clamp((f - 176) / 42, 0, 1);
  if (u <= 0 || u >= 1 || !rlnFin(mouth)) return null;
  const top = [lerp(c[0], mouth[0], 0.5), Math.min(c[1], mouth[1]) - 260], e = Ease.io(u);
  const q = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
  const p = q(c, top, mouth, e), p2 = q(c, top, mouth, Math.min(1, e + 0.04)), a = Math.atan2(p2[1] - p[1], p2[0] - p[0]);
  // chegando, ela se alinha com a bainha (a ponta entra primeiro)
  return { p, a, ux: Math.cos(a), uy: Math.sin(a) };
}

// o fundo: frio, quase sem cor, com a névoa baixa e o horizonte parado
FXD.rlnXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!rlnXOn(M)) { e.life = age; return; }
    const f = rlnXF(env), on = clamp((f - 2) / 18, 0, 1) * (1 - clamp((f - 262) / 30, 0, 1)), c = rlnXCenter(M);
    if (on < 0.01) return;
    ctx.save(); ctx.globalAlpha = on;
    const g = ctx.createLinearGradient(0, -900, 0, 0);
    g.addColorStop(0, 'rgba(18,22,28,0.55)'); g.addColorStop(0.7, 'rgba(40,48,58,0.35)'); g.addColorStop(1, 'rgba(120,136,150,0.3)');
    ctx.fillStyle = g; ctx.fillRect(c[0] - 1600, -900, 3200, 904);
    // a névoa rente ao chão, parada
    for (let i = 0; i < 9; i++) { const x = c[0] + (i - 4) * 180, r = 120 + (i % 3) * 30; ctx.fillStyle = 'rgba(214,228,242,0.12)'; ctx.beginPath(); ctx.ellipse(x, -14, r, r * 0.22, 0, 0, TAU); ctx.fill(); }
    // o horizonte: uma linha fina e longa (tudo parou)
    ctx.strokeStyle = 'rgba(228,238,248,0.35)'; ctx.lineWidth = 1.4; poly(ctx, [[c[0] - 1400, -300], [c[0] + 1400, -300]]); ctx.stroke();
    ctx.restore();
  },
};
// a frente: as linhas paradas no ar, a lâmina cruzando, a volta e a estrela
FXD.rlnXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!rlnXOn(M)) { e.life = age; return; }
    const f = rlnXF(env), c = rlnXCenter(M), a0 = e.a0 || 0;
    ctx.save(); ctx.lineCap = 'round';
    // as linhas que ficam: uma por travessia; tremem de leve; na estrela giram até fechar e estouram
    const star = clamp((f - RLN_XSTAR + 6) / 6, 0, 1), burst = clamp((f - RLN_XSTAR) / 18, 0, 1);
    for (let k = 0; k < RLN_XN; k++) {
      const fk = RLN_XC0 + k * RLN_XCS;
      if (f < fk) break;
      const a = rlnXAng(a0, k) + star * 0.08 * Math.sin(k * 2.3), L = RLN_XLEN * (1 - 0.55 * star) + burst * 420, jit = Math.sin(f * 0.9 + k) * (1 - star) * 1.2;
      const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      const p0 = [c[0] - ux * L / 2 + nx * jit, c[1] - uy * L / 2 + ny * jit], p1 = [c[0] + ux * L / 2 + nx * jit, c[1] + uy * L / 2 + ny * jit];
      const fresh = clamp(1 - (f - fk) / 8, 0, 1), al = (1 - burst) * (0.75 + 0.25 * fresh);
      if (al < 0.02) continue;
      ctx.globalAlpha = al;
      ctx.strokeStyle = 'rgba(10,11,13,0.85)'; ctx.lineWidth = 5 + fresh * 3; poly(ctx, [p0, p1]); ctx.stroke();
      ctx.strokeStyle = k === 0 ? `rgba(${RLN_BRASS_RGB},1)` : '#f2f6fa'; ctx.lineWidth = 2.4 + fresh * 2; poly(ctx, [p0, p1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // a lâmina cruzando o rival
    const cr = rlnXCrossing(f, a0, c);
    if (cr) { rlnDGlow(ctx, rlnDMix(cr.b, cr.t, 0.6), 90, 0.7); rlnBladeShape(ctx, cr.b, cr.t, 1, 1, { heat: 1 }); }
    // a volta para a bainha
    const v = typeof G !== 'undefined' && G && G.views ? G.views[M.cine.a] : null, mouth = v && v.extra ? v.extra.sayaMouth : null;
    const rp = rlnXReturnPath(f, c, mouth);
    if (rp) {
      const b = [rp.p[0] - rp.ux * RLN_LEN * 0.2, rp.p[1] - rp.uy * RLN_LEN * 0.2], t = [rp.p[0] + rp.ux * RLN_LEN * 0.8, rp.p[1] + rp.uy * RLN_LEN * 0.8];
      // o rastro do arco: fino, longo, que some
      ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},0.35)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(rp.p[0] - rp.ux * 60, rp.p[1] - rp.uy * 60, 40, rp.a + Math.PI - 0.6, rp.a + Math.PI + 0.6); ctx.stroke();
      rlnBladeShape(ctx, t, b, 1, 1, { heat: 0.5 });
    }
    // a estrela: oito pontas de aço que fecham no rival e o clarão
    if (star > 0 && burst < 1) {
      ctx.globalAlpha = (1 - burst) * star;
      const pts = [];
      for (let i = 0; i < 16; i++) { const a = a0 + i * Math.PI / 8, r = (i % 2 ? 46 : 150) * (1 + burst * 2.5); pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
      rlnDFill(ctx, pts, 'rgba(242,246,250,0.35)', '#f2f6fa', 3);
      rlnDGlow(ctx, c, 220 * (1 + burst), 1 - burst);
    }
    ctx.restore();
  },
};

// os impactos da cena: cada travessia (o rival estremece) e a estrela
Object.assign(FXP.hitTypes, {
  rlnXCut: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 34, color: RLN_STEEL_RGB, spikeColor: '255,255,255', spikes: 4, life: 0.12 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 12)), dir, 420);
    rlnSparks(x, y, 4, dir, 520);
  },
  rlnXStar: (x, y, dir, big, dmg) => {
    rlnHitCore(x, y, dir, dmg, 2.2, 2);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 420, w: 9, color: RLN_STEEL_RGB, life: 0.5 });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; Effects.spawn('rlnStill', { a0: [x, y], a1: [x + Math.cos(a) * 320, y + Math.sin(a) * 320], w: 4, hold: 0.3, gap: 6, life: 0.5 }); }
    rlnSparks(x, y, 30, dir, 1200);
    if (rlnK4()) { Kairos.debris('rlnSliver', x, y, 14, { speed: 1100, size: 9, spread: 360, color: 0xe3eaf0, z: 40, vz: 200, life: 1.4 }); Kairos.wave(x, y, { amp: 26, r: 560, life: 0.45 }); }
    Camera.shake(20, 0.5);
  },
});

Object.assign(FXP.moves, {
  // chama o supremo: os dois dedos saem e a bainha estala
  rlnXCall(F, view) {
    const c = rlnChest(F, view), ex = view.extra;
    Effects.spawn('ring', { p: c, r0: 170, r1: 12, w: 3, color: RLN_STEEL_RGB, life: 0.32 });
    if (ex) { ex.sayaSpring.kick(1, -120); ex.flick(0.6, false); }
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui: o ângulo de partida é o Ímpeto de antes do supremo (em Silêncio, a vertical)
  rlnXSetup(e) {
    const m = Math.hypot(e.ix || 0, e.iy || 0), a0 = m >= 0.2 ? Math.atan2(e.iy, e.ix * (e.side || 1)) : -Math.PI / 2;
    Effects.spawn('rlnXScene', { life: 6 });
    Effects.spawn('rlnXFront', { life: 6, a0 });
  },
});

Object.assign(Supreme.extra, {
  // tudo para: a cor esfria e quase some (sem zerar), o fundo borra
  rlnXStop(e, G, A, D) {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.4);
    Sound.sfx('rlnMudra', 0.9, { pitch: 0.6 });
    if (rlnK4()) { Kairos.grade({ sat: 0.3, tint: [0.92, 0.98, 1.06], contrast: 1.12 }, 4.6, 1); Kairos.blur(D.x, D.y - 110, 0.35, 0.5); }
  },
  // ele expira: a bainha sobe, o hachigane brilha
  rlnXBreath(e, G, A, D, av) {
    Sound.sfx('rlnMudra', 0.6, { pitch: 0.45 });
    const h = av && av.S ? av.S.head : [A.x, A.y - 170];
    if (rlnK4()) Kairos.light(h[0], h[1], RLN_STEEL_ARR, 220, 0.6, 0.6);
    if (av && av.extra) av.extra.sayaSpring.kick(1, -260);
  },
  // cada travessia: o sopro do aço sobe meio tom a cada vez; a linha ganha luz própria (não apaga no cinza)
  rlnXCorte(e, G, A, D) {
    const k = e.o && e.o.k ? e.o.k : 0;
    Sound.sfx('rlnFio', 0.8, { pitch: Math.pow(2, k / 12) });
    if (rlnK4()) Kairos.light(D.x, D.y - 110, RLN_STEEL_ARR, 260, 0.25, 0.8);
    Camera.shake(3, 0.1);
  },
  rlnXTurn() { Sound.sfx('rlnPasso', 0.4, { pitch: 0.8 }); },
  rlnXReturn() { Sound.sfx('rlnVolta', 0.7, { pitch: 0.8 }); },
  // o clique; depois, silêncio total
  rlnXClique(e, G, A, D, av) {
    Sound.sfx('rlnXClique', 1);
    const ex = av && av.extra;
    if (ex && ex.sayaMouth) Effects.spawn('rlnClick', { p: ex.sayaMouth.slice(), r: 34, life: 0.3 });
    if (typeof Music !== 'undefined') Music.duck(0, 0.05);
  },
  // dez quadros de silêncio total (220 a 230): a música vai a zero no clique e nada toca até a estrela
  rlnXSilencio() {
    if (rlnK4()) Kairos.grade({ sat: 0.05, tint: [1, 1, 1], contrast: 1.2 }, 0.2, 1);
  },
  // as oito linhas fecham numa estrela
  rlnXStar() {
    ScreenFX.doFlash(0.55, '242,246,250');
    if (rlnK4()) { Kairos.impactFrame(3, { ink: [10, 11, 13], paper: [242, 246, 250] }); Kairos.shot('final', { dir: 1 }); Kairos.bloom(0.9, 0.5); Kairos.chroma(0.35, 0.3); }
  },
  rlnXSettle() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (rlnK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
});
