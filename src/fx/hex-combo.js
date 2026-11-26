// Feiticeira do Caos (versão final) — peças dos dez combos fluidos. Cada combo é uma cena de mesa de jogo: as cinco
// cartas presas no peito que estouram em fila (Mão Cheia), o 10, valete, dama, rei e o ás-lâmina (Sequência Real), a
// toalha de cartas puxada (Puxar o Pano), o castelo que cresce e desaba (Castelo de Cartas), a carta mostrada, sumida e
// tirada do chão como alçapão (A Carta Escolhida), o tique-tique-TAC da bola (Dança do Salto), a carta que cresce da
// luva (Carta na Manga), o rival rodando como ficha (Ficha que Gira), o dado de luz chutado no ar (Lance Alto) e o disco
// da saia com o rival na borda (Roda Viva). Peças comuns em fx/hex.js.
'use strict';

Object.assign(MVFX_SFX, {
  fcxRoyal: ['fcxFlick', 0.5], fcxAceBlade: ['fcxXClick', 0.6], fcxTablecloth: ['fcxRiffle', 0.6], fcxClothYank: ['fcxRake', 0.8], fcxSlamFx: ['fcxDeck', 0.8],
  fcxCastle: ['fcxRiffle', 0.7], fcxCastleFall: ['fcxRiffle', 1], fcxShowCard: ['fcxFlick', 0.5], fcxVanish: ['fcxRiffle', 0.4], fcxTrapCard: ['fcxFlick', 0.6],
  fcxTrapOpen: ['fcxJinx', 0.5], fcxTickFx: ['fcxXClick', 0.45], fcxTacFx: ['fcxHeel', 1], fcxSleeveFx: ['fcxFlick', 0.4], fcxBigCardFx: ['fcxFlick', 1],
  fcxChipSpin: ['fcxChip', 0.6], fcxDieUp: ['fcxThrow', 0.5], fcxDieKick: ['fcxBounce', 0.7], fcxBetFx: ['fcxPair', 0.8], fcxFiveBurst: ['fcxXBlast', 0.6],
});

const fcxFoeF = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const fcxFoeAt = F => { const O = fcxFoeF(F); return O ? [O.x, O.y - 110] : [F.x + F.face * 120, F.y - 110]; };
const fcxLiveFoe = (env, slot) => (env.M && env.M.fighters ? env.M.fighters[slot] : null);

// cartas presas no peito do rival (Mão Cheia): seguem o corpo e estouram juntas
FXD.fcxPinned = {
  layer: 'front', life: 0.62,
  draw(ctx, e, age, env) {
    const O = fcxLiveFoe(env, e.target), x = (O ? O.x : e.x) + e.dx, y = (O ? O.y : e.y) - 120 + e.dy, k = age / e.life;
    const flip = Math.min(1, age * 14);
    ctx.globalAlpha = k > 0.9 ? (1 - k) / 0.1 : 1;
    fcxCardShape(ctx, x, y, 22, 32, e.rot, flip > 0.5, e.suit, Math.abs(Math.cos(flip * Math.PI)) * 0.85 + 0.15);
  },
};
// carta grande com rótulo (10, J, Q, K, A): a Sequência Real e a carta mostrada
FXD.fcxRoyalCard = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x + (e.vx || 0) * age, y = e.y - Math.sin(Math.min(1, k * 3) * Math.PI / 2) * 10;
    ctx.globalAlpha = 1 - k * k;
    const W = 40 * (e.size || 1), H = 58 * (e.size || 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.rot || 0);
    fcxPoly(ctx, [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], FCX_BONE, FCX_INK, 2.4);
    ctx.strokeStyle = FCX_GOLD; ctx.lineWidth = 1.4; ctx.strokeRect(-W / 2 + 3, -H / 2 + 3, W - 6, H - 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = e.red ? FCX_CRIMSON : FCX_INK; ctx.font = `700 ${Math.round(H * 0.42)}px "Bebas Neue", Impact, sans-serif`;
    ctx.fillText(e.label, 0, -H * 0.08);
    ctx.font = `700 ${Math.round(H * 0.28)}px serif`; ctx.fillText(e.red ? '♥' : '♠', 0, H * 0.28);
    ctx.restore();
  },
};
// o ás-lâmina: a carta enorme que atravessa
FXD.fcxAceSlash = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 3)), f = e.face, x = e.x + f * (40 + u * 120), y = e.y;
    ctx.globalAlpha = 1 - k * k;
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
    fcxPoly(ctx, [[-90, -16], [70, -10], [110, 0], [70, 10], [-90, 16]], FCX_BONE, FCX_INK, 3);
    fcxPoly(ctx, [[-90, -16], [70, -10], [110, 0], [-90, 0]], FCX_CRIMSON, null);
    ctx.fillStyle = FCX_INK; ctx.font = '700 26px "Bebas Neue", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A♠', -40, 2);
    ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},1)`; ctx.lineWidth = 3; poly(ctx, [[-90, 15], [70, 9], [110, 0]]); ctx.stroke();
    ctx.restore();
    fcxGlowAt(ctx, [x + f * 90, y], 60, 1 - k);
  },
};
// a toalha de cartas sob os pés dele (Puxar o Pano): fileira de cartas que, puxada, escorrega para ela
FXD.fcxCloth = {
  layer: 'back', life: 0.62,
  draw(ctx, e, age, env) {
    const O = fcxLiveFoe(env, e.target), cx = e.x0 !== undefined ? e.x0 : O ? O.x : e.x, k = age / e.life;
    const pull = age > e.yank ? Ease.i2(Math.min(1, (age - e.yank) / 0.12)) : 0, f = e.face;
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    for (let i = 0; i < 9; i++) {
      const x = cx - f * 100 + f * i * 26 - f * pull * 260, y = -6 - Math.sin(i * 1.3) * 2;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.35);
      fcxPoly(ctx, [[-16, -22], [16, -22], [16, 22], [-16, 22]], i % 2 ? FCX_CRIMSON : FCX_BONE, FCX_INK, 2);
      ctx.restore();
    }
  },
};
// o castelo de cartas: andares de cartas em pé (triângulos) que crescem sob o rival e desabam
FXD.fcxCastle = {
  layer: 'back', life: 0.62,
  draw(ctx, e, age, env) {
    const fall = e.fall || 0, k = age / e.life, O = fcxLiveFoe(env, e.target);
    // a altura do castelo acompanha o rival: o último andar fica logo abaixo dos pés dele
    const top = fall ? (e.top || 240) : Math.max(120, O ? -O.y + 20 : 240), fh = top / 3;
    e.top = top;
    ctx.globalAlpha = fall ? 1 - k : 1;
    for (let fl = 0; fl < 3; fl++) {
      const grow = fall ? 1 : clamp((age - fl * 0.1) / 0.08, 0, 1);
      if (grow <= 0) continue;
      const n = 4 - fl, w = 40, base = -fl * fh;
      for (let i = 0; i < n; i++) {
        const cx = e.x + (i - (n - 1) / 2) * w * 1.15, drop = fall ? age * age * 1400 * (1 + i * 0.3) * (fl + 1) / 2 : 0, tilt = fall ? age * (i - 1.5 + fl) * 3 : 0;
        ctx.save(); ctx.translate(cx, base + drop); ctx.rotate(tilt);
        const h = fh * grow;
        fcxPoly(ctx, [[-w / 2, 0], [0, -h], [w / 2, 0]], null, FCX_INK, 6);
        ctx.strokeStyle = (fl + i) % 2 ? FCX_CRIMSON : FCX_BONE; ctx.lineWidth = 3.4; poly(ctx, [[-w / 2, 0], [0, -h], [w / 2, 0]]); ctx.stroke();
        if (i < n - 1) { ctx.strokeStyle = FCX_INK; ctx.lineWidth = 6; poly(ctx, [[0, -h], [w * 1.15, -h]]); ctx.stroke(); ctx.strokeStyle = FCX_GOLD; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.restore();
      }
    }
  },
};
// a carta que cresce (Carta na Manga, alçapão): sobe do chão ou da luva, enorme
FXD.fcxGrowCard = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, g = Ease.o(Math.min(1, k * 3)), H = (e.h || 220) * g, W = H * 0.62, f = e.face || 1;
    ctx.globalAlpha = 1 - Math.max(0, (k - 0.6) / 0.4);
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(f * (e.tilt || 0.15));
    fcxPoly(ctx, [[-W / 2, 0], [W / 2, 0], [W / 2, -H], [-W / 2, -H]], FCX_BONE, FCX_INK, 3);
    fcxPoly(ctx, [[-W / 2 + 4, -4], [0, -4], [0, -H + 4], [-W / 2 + 4, -H + 4]], FCX_CRIMSON, null);
    ctx.strokeStyle = `rgba(${FCX_ROSE_RGB},1)`; ctx.lineWidth = 3; poly(ctx, [[W / 2, 0], [W / 2, -H]]); ctx.stroke();
    ctx.restore();
  },
};
// o alçapão: a mesa se abre no chão sob ele
FXD.fcxTrap = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, open = Ease.o(Math.min(1, k * 4)) * (1 - Math.max(0, (k - 0.7) / 0.3));
    ctx.save(); ctx.translate(e.x, -3); ctx.scale(1, 0.24);
    ctx.fillStyle = '#050307'; circle(ctx, 0, 0, 90 * open); ctx.fill();
    ctx.strokeStyle = FCX_GOLD; ctx.lineWidth = 8; circle(ctx, 0, 0, 90 * open); ctx.stroke();
    ctx.restore();
    void env;
  },
};
// o dado de luz (Lance Alto): sobe da mão e é chutado duas vezes
FXD.fcxLightDie = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const x = e.x + (e.vx || 0) * age, y = e.y + (e.vy || -700) * age + 900 * age * age, k = age / e.life;
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.globalCompositeOperation = 'lighter';
    fcxGlowAt(ctx, [x, y], 40, 0.9, FCX_GOLD_RGB);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - k * k;
    fcxDrawDie(ctx, x, y, 0.9, e.face || 6, false, age * 12, 1, e.face || 6, 1);
    ctx.restore();
  },
};
// tique / TAC (Dança do Salto)
const fcxBeat = (x, y, text, big) => Effects.spawn('fcxTag', { p: [x, y], text, color: big ? FCX_GOLD_HI : FCX_ROSE, size: big ? 40 : 18, life: big ? 0.8 : 0.4 });

Object.assign(FXP.moves, {
  // Mão Cheia: cada carta dada fica presa no peito; o estalo dos dedos estoura as cinco em fila
  fcxDealFx(F, view) {
    const O = fcxFoeF(F), h = fcxHandOf(view);
    Effects.spawn('fcxCardBurst', { x: h[0], y: h[1], n: 1, dir: F.face > 0 ? -10 : -170, spread: 10, speed: 600, size: 1.1, life: 0.2 });
    if (!O || F.mv !== 'LC') return;
    const idx = Math.max(0, Math.round((F.mf - 3) / 4));
    Effects.spawn('fcxPinned', { target: O.slot, x: O.x, y: O.y, dx: -O.face * (idx * 8 - 12), dy: idx * 10 - 30, rot: (idx - 2) * 0.22, suit: idx % 4, life: Math.max(0.2, (24 - F.mf) / 60 + 0.02) });
  },
  fcxFiveBurst(F) {
    const p = fcxFoeAt(F);
    for (let i = 0; i < 5; i++) {
      const x = p[0] + F.face * (i - 2) * 18, y = p[1] + (i - 2) * 10;
      Effects.spawn('impact', { p: [x, y], size: 40, color: FCX_CRIMSON_RGB, spikeColor: FCX_ROSE_RGB, spikes: 7, life: 0.2 + i * 0.03 });
    }
    Effects.spawn('fcxSuits', { x: p[0], y: p[1], n: 10, size: 30 });
    if (fcxK4()) Kairos.wave(p[0], p[1], { amp: 20, r: 260, life: 0.3 });
  },
  // Sequência Real: 10, valete, dama, rei e o ás
  fcxRoyal(F, view) {
    const idx = [3, 8, 13, 18].indexOf(F.mf), h = fcxHandOf(view);
    if (idx < 0) return;
    Effects.spawn('fcxRoyalCard', { x: h[0] + F.face * 30, y: h[1] - 20, vx: F.face * 260, label: ['10', 'J', 'Q', 'K'][idx], red: idx % 2 === 1, rot: F.face * (0.1 - idx * 0.05), life: 0.45 });
  },
  fcxAceBlade(F, view) {
    const h = fcxHandOf(view);
    Effects.spawn('fcxAceSlash', { x: h[0], y: h[1], face: F.face, life: 0.3 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 12, alpha: 0.4 });
  },
  // Puxar o Pano
  fcxTablecloth(F) { const O = fcxFoeF(F); Effects.spawn('fcxCloth', { target: O ? O.slot : 1 - F.slot, x: O ? O.x : F.x + F.face * 110, x0: O ? O.x : F.x + F.face * 110, face: F.face, yank: 0.22, life: 0.62 }); },
  fcxClothYank(F) { const p = fcxFoeAt(F); Effects.spawn('fcxCardBurst', { x: p[0], y: -10, n: 10, dir: F.face > 0 ? -150 : -30, spread: 50, speed: 700, life: 0.6 }); fcxFelt(p[0], -6, 8); },
  fcxSlamFx(F) {
    const p = fcxFoeAt(F);
    Effects.spawn('fcxRing', { p: [p[0], 0], r: 120, flat: 0.25, life: 0.4 });
    Effects.spawn('fcxSuits', { x: p[0], y: -20, n: 8, size: 28 });
    Camera.shake(9, 0.25); Decals.crack(p[0], 70, 6, 2);
  },
  // Castelo de Cartas
  fcxCastle(F) { const O = fcxFoeF(F); Effects.spawn('fcxCastle', { x: O ? O.x : F.x + F.face * 110, target: O ? O.slot : 1 - F.slot, life: 0.42 }); },
  fcxCastleFall(F) { const O = fcxFoeF(F); const x = O ? O.x : F.x + F.face * 110; Effects.spawn('fcxCastle', { x, fall: 1, top: O ? Math.max(120, -O.y + 20) : 240, life: 0.5 }); Effects.spawn('fcxCardBurst', { x, y: -120, n: 16, spread: 240, speed: 600, life: 0.9 }); },
  // A Carta Escolhida
  fcxShowCard(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxRoyalCard', { x: h[0], y: h[1] - 30, label: 'A', red: true, size: 1.2, life: 0.35 }); },
  fcxVanish(F, view) { const h = fcxHandOf(view); fcxSparkle(h[0], h[1], 10, FCX_ROSE_ARR); Effects.spawn('ring', { p: h, r0: 40, r1: 4, w: 3, color: FCX_ROSE_RGB, life: 0.18 }); },
  fcxTrapCard(F) { const O = fcxFoeF(F); Effects.spawn('fcxGrowCard', { x: O ? O.x : F.x + F.face * 120, y: 0, h: 120, face: F.face, tilt: 0, life: 0.3 }); },
  fcxTrapOpen(F) { const O = fcxFoeF(F); Effects.spawn('fcxTrap', { x: O ? O.x : F.x + F.face * 120, life: 0.5 }); },
  // Dança do Salto
  fcxTickFx(F, view) { const p = view.S.fF.slice(); fcxBeat(p[0], p[1] - 30, F.mf === 15 ? 'tique-' : F.mf === 18 ? 'tique' : 'tique', false); Effects.spawn('fcxStar', { p, r: 22 }); },
  fcxTacFx(F, view) {
    const p = view.S.fF.slice();
    fcxBeat(p[0], p[1] - 70, 'TAC!', true);
    Effects.spawn('fcxStar', { p: [p[0], -2], r: 80, rgb: FCX_GOLD_RGB });
    Camera.shake(8, 0.2); Decals.crack(p[0], 40, 4, 1);
  },
  // Carta na Manga
  fcxSleeveFx(F, view) { const h = fcxHandOf(view); fcxSparkle(h[0], h[1], 6, FCX_ROSE_ARR); },
  fcxBigCardFx(F) { Effects.spawn('fcxGrowCard', { x: F.x + F.face * 70, y: 0, h: 260, face: F.face, tilt: 0.18, life: 0.4 }); if (fcxK4()) Kairos.shot('push', { dir: F.face }); },
  // Ficha que Gira: o aro da ficha em volta dele
  // a ficha gira de pé: o corpo de pano do rival (que vinha caindo da rasteira, e que cada toque faz girar) recomeça na
  // pose da ficha logo depois de cada toque — sem isso ele girava de cabeça para baixo, preso no tombo da queda
  fcxSpinStart(F) {
    const O = fcxFoeF(F), v = O && typeof G !== 'undefined' && G.views ? G.views[O.slot] : null;
    if (O && O.anim === 'fcxSpun' && v && v.body) v.body.ready = false;
    if (O && F.mf < 8) Effects.spawn('fcxRing', { p: [O.x, -4], r: 70, flat: 0.25, life: 0.3 });
  },
  fcxChipSpin(F) { const p = fcxFoeAt(F); Effects.spawn('fcxRing', { p: [p[0], p[1] + 20], r: 60, flat: 0.5, life: 0.25 }); fcxSparkle(p[0], p[1], 5); },
  // Lance Alto: o dado de luz
  fcxDieUp(F, view) { const h = fcxHandOf(view); Effects.spawn('fcxLightDie', { x: h[0], y: h[1], vx: F.face * 40, vy: -900, face: 6, life: 0.35 }); },
  fcxDieKick(F, view) { const p = view.S.fF.slice(); Effects.spawn('fcxStar', { p, r: 46, rgb: FCX_GOLD_RGB }); Effects.spawn('fcxLightDie', { x: p[0], y: p[1], vx: F.face * 300, vy: -300, face: F.mf > 12 ? 6 : 5, life: 0.25 }); },
  fcxBetFx(F) {
    const p = fcxFoeAt(F);
    fcxTag(p[0], p[1] - 120, 'APOSTA!', FCX_GOLD_HI, 34);
    Effects.spawn('fcxCardBurst', { x: p[0], y: p[1], n: 10, dir: F.face > 0 ? -30 : -150, spread: 90, speed: 800, life: 0.7 });
    if (fcxK4()) Kairos.light(p[0], p[1], [232, 181, 90], 320, 0.4, 0.7);
  },
});
