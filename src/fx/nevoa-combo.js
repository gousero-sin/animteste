// Monge da Névoa — peças dos dez combos fluidos. Cada combo tem uma peça que só ele usa: o fio d'água despejado da
// tigela (Goteira), o retângulo de garoa que anda (Garoa que Anda), o anel de gotas paradas no ar (Gotas Suspensas), o
// rastro de orvalho escorrendo (Orvalho), a sombra no papel anil (Sombra no Papel), as contas que acendem (Pingo a
// Pingo), o jato da chaleira (Chaleira que Apita), os anéis do lago (Pedra no Lago), a nuvenzinha que chove (Ciclo
// Completo) e a névoa prata do cabelo (Cabelo de Névoa).
'use strict';

Object.assign(MVFX_SFX, {
  nvoFlickFx: ['nvoDrip', 0.4], nvoBowlFx: ['nvoOpen', 0.6], nvoBowlPourFx: ['nvoGutter', 0.9], nvoDrizzleWalk: ['nvoOpen', 0.6], nvoDropsRing: ['nvoSpray', 0.6],
  nvoSnapFx: ['nvoBeads', 0.8], nvoDewVanish: ['nvoVapor', 0.6], nvoDewCondense: ['nvoCondense', 0.7], nvoDewPullFx: ['nvoGutter', 0.8], nvoHookFx: ['nvoShut', 0.5],
  nvoShadowPlay: ['nvoOpen', 0.6], nvoBeadFx: ['nvoBeads', 0.6], nvoKettleHiss: ['nvoKettle', 0.35], nvoKettleJet: ['nvoKettle', 1], nvoStoneTap: ['nvoDrip', 0.6],
  nvoLakeRing: ['nvoRipple', 0.8], nvoCycleCloud: ['nvoVapor', 0.8], nvoCycleDrop: ['nvoDrop', 0.6], nvoHairCloud: ['nvoMist', 0.9], nvoHeelOut: ['nvoMist', 0.5],
});

const nvoFoeAt = F => { const M = typeof G !== 'undefined' && G.M ? G.M : null, O = M ? M.fighters[1 - F.slot] : null; return O || null; };
const nvoFoePt = (F, dy = 100) => { const O = nvoFoeAt(F); return O ? [O.x, O.y - dy] : [F.x + F.face * 110, F.y - dy]; };

// Goteira: o fio d'água que sai da borda da tigela e cai no rival
FXD.nvoPourStream = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, O = nvoFoeAt({ slot: e.slot }), tx = O ? O.x : e.x + 80, ty = O ? O.y - 150 : -150;
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    const pts = []; for (let i = 0; i <= 8; i++) { const v = i / 8; pts.push([lerp(e.x, tx, v) + Math.sin(age * 30 + v * 6) * 3, lerp(e.y, ty, v) + Math.sin(Math.PI * v) * -20 + v * v * 30]); }
    ctx.strokeStyle = 'rgba(13,16,19,0.7)'; ctx.lineWidth = 15; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.9)`; ctx.lineWidth = 11; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4; poly(ctx, pts.slice(1, 6)); ctx.stroke();
  },
};
// Garoa que Anda: o retângulo de garoa fina de 120 u à frente dele, que anda com ele
FXD.nvoDrizzleBox = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const M = typeof G !== 'undefined' && G.M ? G.M : null, F = M ? M.fighters[e.slot] : null, x0 = (F ? F.x : e.x) + (F ? F.face : 1) * 40;
    const f = F ? F.face : 1, k = Math.min(1, age * 6) * Math.min(1, (e.life - age) * 5), rr = rng(e.seed || 3);
    ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const ox = rr() * 120, sp = 700 + rr() * 300, ph = rr();
      const y = -260 + ((age * sp + ph * 260) % 260);
      ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},${0.75 * k})`; ctx.lineWidth = 1.8;
      poly(ctx, [[x0 + f * ox, y], [x0 + f * ox - 3, y + 16]]); ctx.stroke();
    }
    ctx.globalAlpha = 0.18 * k; ctx.fillStyle = `rgba(${NVO_PAPER_RGB},1)`; ctx.fillRect(Math.min(x0, x0 + f * 120), -260, 120, 260);
  },
};
// Gotas Suspensas: as seis gotas da copa voam (14 a 19), ficam PARADAS no ar em anel em volta das pernas do rival (sem
// girar, só tremem) e estouram uma por quadro no estalo (NVO_RING_POPS). O tempo vem do quadro do golpe (pausa de acerto
// segura tudo junto); sem o golpe (vitrine), do relógio do efeito
const NVO_RING_FLY = [14, 19];
FXD.nvoRingDrops = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const M = env && env.M ? env.M : (typeof G !== 'undefined' && G.M ? G.M : null), F = M ? M.fighters[e.slot] : null;
    const O = nvoFoeAt({ slot: e.slot }), live = F && F.st === 'attack' && F.mv === 'LCD';
    const mf = live ? F.mf : NVO_RING_FLY[0] + age * 60, last = NVO_RING_POPS[NVO_RING_POPS.length - 1];
    if (mf > last + 8) return;
    const cx = O ? O.x : e.x, cy = (O ? O.y : 0) - 44, RX = 66, RY = 20, fly = Ease.o(clamp((mf - NVO_RING_FLY[0]) / (NVO_RING_FLY[1] - NVO_RING_FLY[0]), 0, 1));
    const held = mf >= NVO_RING_FLY[1];
    // o anel: um fio pontilhado anil ligando as gotas paradas
    if (held && mf < NVO_RING_POPS[0]) {
      ctx.fillStyle = `rgba(${NVO_ANIL_RGB},0.7)`;
      for (let j = 0; j < 36; j++) { const a = j / 36 * TAU; circle(ctx, cx + Math.cos(a) * RX, cy + Math.sin(a) * RY, 1.4); ctx.fill(); }
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.26, rx = cx + Math.cos(a) * RX, ry = cy + Math.sin(a) * RY, pf = NVO_RING_POPS[i];
      if (mf < pf) {
        const shake = held ? Math.sin(mf * 2.7 + i * 1.9) * 1 : 0;
        const x = lerp(e.x, rx, fly) + shake, y = lerp(e.y, ry, fly) - (1 - fly) * 30 * Math.sin(Math.PI * fly);
        if (held) nvoGlow(ctx, [x, y], 18, 0.35, NVO_ANIL_RGB);
        nvoTear(ctx, x, y, 11, 1, NVO_ANIL);
        continue;
      }
      // o estouro dela: anel que abre e seis respingos
      const u = (mf - pf) / 7;
      if (u >= 1) continue;
      ctx.save(); ctx.globalAlpha = 1 - u; ctx.lineCap = 'round';
      ctx.strokeStyle = NVO_INK; ctx.lineWidth = 4; circle(ctx, rx, ry, 6 + u * 24); ctx.stroke();
      ctx.strokeStyle = 'rgba(214,224,252,1)'; ctx.lineWidth = 2.2; circle(ctx, rx, ry, 6 + u * 24); ctx.stroke();
      ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},1)`; ctx.lineWidth = 2.4;
      for (let j = 0; j < 6; j++) {
        const b = j / 6 * TAU + i, r0 = 8 + u * 18, r1 = r0 + 10 * (1 - u);
        poly(ctx, [[rx + Math.cos(b) * r0, ry + Math.sin(b) * r0], [rx + Math.cos(b) * r1, ry + Math.sin(b) * r1]]); ctx.stroke();
      }
      ctx.restore();
    }
  },
};
// Orvalho: o rastro de gotas escorrendo pelo corpo do rival
FXD.nvoDewTrail = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const O = nvoFoeAt({ slot: e.slot }), k = age / e.life;
    if (!O) return;
    for (let i = 0; i < 6; i++) nvoTear(ctx, O.x + Math.sin(i * 2.1) * 10, O.y - 170 + i * 22 + k * 30, 3.4, (1 - k) * (1 - i / 8));
  },
};
// Sombra no Papel: a silhueta dele no papel anil, andando para o lado errado
FXD.nvoPaperShadow = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x - e.face * k * 60, y = e.y;
    ctx.globalAlpha = Math.sin(Math.PI * k) * 0.8;
    ctx.fillStyle = 'rgba(17,22,26,0.85)';
    circle(ctx, x, y - 150, 14); ctx.fill();
    nvoFill(ctx, [[x - 12, y - 136], [x + 12, y - 136], [x + 16, y - 70], [x - 16, y - 70]], 'rgba(17,22,26,0.85)', null);
    ctx.strokeStyle = 'rgba(17,22,26,0.85)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    const w = Math.sin(age * 30) * 12;
    poly(ctx, [[x - 6, y - 72], [x - 6 - w, y - 30]]); ctx.stroke(); poly(ctx, [[x + 6, y - 72], [x + 6 + w, y - 30]]); ctx.stroke();
  },
};
// Chaleira que Apita: o jato de vapor do bico que empurra a voadora
FXD.nvoKettleJet = {
  layer: 'front', life: 0.35,
  draw(ctx, e, age) {
    const M = typeof G !== 'undefined' && G.M ? G.M : null, F = M ? M.fighters[e.slot] : null, x = F ? F.x : e.x, y = (F ? F.y : 0) - 70, f = F ? F.face : 1, k = age / e.life;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const L = 120 + i * 30, a = (i - 2) * 0.12;
      ctx.strokeStyle = `rgba(${NVO_SCALD_RGB},${0.7 * (1 - k)})`; ctx.lineWidth = 10 - i;
      poly(ctx, [[x - f * 20, y], [x - f * (20 + L * Math.cos(a)), y + L * Math.sin(a) + 10]]); ctx.stroke();
    }
  },
};
// Pedra no Lago: o anel d'água em pé que se abre do ponto e some no ar
FXD.nvoLakeRing = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, R = e.r * Ease.o(k);
    ctx.globalAlpha = 1 - k;
    ctx.save(); ctx.translate(e.x, -10); ctx.scale(1, 0.32);
    ctx.lineWidth = 9 * (1 - k * 0.6); ctx.strokeStyle = 'rgba(13,16,19,0.8)'; circle(ctx, 0, 0, R + 1); ctx.stroke();
    ctx.lineWidth = 6 * (1 - k * 0.6); ctx.strokeStyle = `rgba(${NVO_ANIL_RGB},0.95)`; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.restore();
    // a coroa que sobe da borda e cai
    for (const s of [-1, 1]) nvoTear(ctx, e.x + s * R, -14 - Math.sin(Math.PI * k) * 30, 3.6, 1 - k);
  },
};
// Ciclo Completo: a nuvenzinha acima do rival, que chove nele
FXD.nvoLittleCloud = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const O = nvoFoeAt({ slot: e.slot }), x = O ? O.x : e.x, y = (O ? O.y : -170) - 212, k = Math.min(1, age * 5) * Math.min(1, (e.life - age) * 4);
    ctx.globalAlpha = k;
    const puffs = [[-24, 4, 18], [0, -6, 22], [24, 4, 18], [-10, 10, 16], [12, 10, 16]];
    ctx.fillStyle = NVO_INK; for (const [dx, dy, r] of puffs) { circle(ctx, x + dx, y + dy, r + 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(143,162,230,0.92)'; for (const [dx, dy, r] of puffs) { circle(ctx, x + dx, y + dy, r); ctx.fill(); }
    ctx.fillStyle = 'rgba(232,238,252,0.6)'; circle(ctx, x - 4, y - 12, 10); ctx.fill();
  },
};
// Cabelo de Névoa: o cabelo prata vira névoa no rosto do rival
FXD.nvoHairFog = {
  layer: 'front', life: 0.75,
  draw(ctx, e, age) {
    const O = nvoFoeAt({ slot: e.slot }), x = O ? O.x : e.x, y = (O ? O.y : 0) - 165, k = age / e.life, rr = rng(9);
    for (let i = 0; i < 9; i++) {
      const a = rr() * TAU, d = 10 + rr() * 30 + k * 20, r = 16 + rr() * 14;
      ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.2)) * 0.8;
      ctx.fillStyle = `rgba(${NVO_SILVER_RGB},0.85)`; circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, r); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(13,16,19,0.3)'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x, y, 30 + i * 6, age * 4 + i, age * 4 + i + 1.4); ctx.stroke(); }
  },
};

Object.assign(FXP.moves, {
  // Goteira
  nvoFlickFx(F, view) { const p = view.S.hB; nvoDropsFx(p[0] + F.face * 10, p[1], 4, { dir: F.face > 0 ? -20 : -160, spread: 60, speed: 260, size: 2.6 }); },
  nvoBowlFx(F, view) { const A = nvoUmbAxis(view.S, view.extra), c = A.at(0.75); nvoDropsFx(c[0], c[1] - 40, 10, { dir: 90, spread: 60, speed: 260, size: 3.4 }); },
  nvoBowlPourFx(F, view) {
    const A = nvoUmbAxis(view.S, view.extra), c = A.at(0.78);
    Effects.spawn('nvoPourStream', { x: c[0] + F.face * 30, y: c[1] - 10, slot: F.slot, life: 0.45 });
    if (nvoK4()) Kairos.shot('bump', { dir: F.face });
  },
  // Garoa que Anda
  nvoDrizzleWalk(F) { Effects.spawn('nvoDrizzleBox', { slot: F.slot, x: F.x, seed: F.slot + 5, life: 0.5 }); },
  // Gotas Suspensas
  nvoDropsRing(F, view) {
    const A = nvoUmbAxis(view.S, view.extra), c = A.at(0.8);
    Effects.spawn('nvoRingDrops', { slot: F.slot, x: c[0], y: c[1], life: 0.9 });
    if (view.extra) view.extra.dropN = 0;
  },
  nvoSnapFx(F, view) {
    const p = view.S.hB, O = nvoFoeAt(F);
    Effects.spawn('ring', { p: p.slice(), r0: 4, r1: 30, w: 3, color: '255,255,255', life: 0.12 });
    if (O) nvoDropsFx(O.x, O.y - 50, 20, { spread: 360, speed: 460, size: 4 });
  },
  // Orvalho
  nvoDewVanish(F) { nvoMistFx(F.x, F.y - 100, 60, { alpha: 0.75, life: 0.5, rise: 50 }); },
  nvoDewCondense(F) { const O = nvoFoeAt(F); if (O) nvoMistFx(O.x - (O.x - F.x) * 0.2, O.y - 130, 50, { alpha: 0.7, life: 0.4, rise: -10 }); Effects.spawn('nvoDewTrail', { slot: F.slot, life: 0.5 }); },
  nvoDewPullFx(F) {
    const O = nvoFoeAt(F);
    if (O) { Effects.spawn('nvoCrown', { p: [O.x, -6], r: 70, n: 11, spread: 170 }); Effects.spawn('nvoRingW', { x: O.x, r1: 140, w: 5, rings: 3 }); }
    if (nvoK4()) Kairos.shot('slam', { dir: 1 });
  },
  // Sombra no Papel
  nvoHookFx(F, view) { Effects.spawn('nvoArc', { p: view.S.hF.slice(), r: 50, face: -F.face, a0: -60, a1: 80, w: 8 }); },
  nvoShadowPlay(F, view) {
    const A = nvoUmbAxis(view.S, view.extra), c = A.at(0.82);
    Effects.spawn('nvoPaperShadow', { x: c[0], y: F.y, face: F.face, life: 0.3 });
  },
  // Pingo a Pingo: a conta acende
  nvoBeadFx(F, view) { if (view.extra && view.extra.bead) view.extra.bead(); const p = view.S.fF; nvoDropsFx(p[0], p[1], 3, { dir: -90, spread: 80, speed: 180, size: 2.6 }); },
  // Chaleira que Apita
  nvoKettleHiss(F, view) {
    const ex = view.extra, P = ex && ex.kettle.ready ? ex.kettle.pts[ex.kettle.pts.length - 1] : view.S.hip;
    Effects.spawn('nvoSteam', { p: [P[0] - F.face * 16, P[1] + 4], n: 3, h: 60, w: 16, hot: true, life: 0.5, seed: F.mf | 0 });
  },
  nvoKettleJet(F) {
    Effects.spawn('nvoKettleJet', { slot: F.slot, x: F.x, life: 0.35 });
    if (nvoK4()) { Kairos.wave(F.x - F.face * 40, F.y - 70, { amp: 14, r: 200, life: 0.25 }); Kairos.light(F.x, F.y - 70, [255, 170, 110], 240, 0.3, 0.6); }
  },
  // Pedra no Lago
  nvoStoneTap(F, view) { const p = nvoHandOf(view); Effects.spawn('nvoCrown', { p: [p[0], -4], r: 26, n: 6, life: 0.22 }); },
  nvoLakeRing(F, view) { const p = nvoHandOf(view), n = (F.mf >= 24 ? 3 : F.mf >= 16 ? 2 : 1); Effects.spawn('nvoLakeRing', { x: p[0], r: 60 + n * 50, life: 0.4 }); if (n === 3) Camera.shake(6, 0.2); },
  // Ciclo Completo
  nvoCycleCloud(F, view) {
    Effects.spawn('nvoSteam', { p: [view.S.neck[0], view.S.neck[1]], n: 5, h: 140, w: 40, life: 0.6, seed: 7 });
    Effects.spawn('nvoLittleCloud', { slot: F.slot, life: 0.9 });
  },
  nvoCycleDrop(F) { const O = nvoFoeAt(F); if (O) Effects.spawn('nvoFallDrop', { x: O.x + Math.sin(F.mf) * 10, y: O.y - 205, r: 8, v: 900, life: 0.12 }); },
  // Cabelo de Névoa
  nvoHairCloud(F, view) {
    Effects.spawn('nvoHairFog', { slot: F.slot, life: 0.75 });
    const ex = view.extra; if (ex) for (const h of ex.hair) h.kick(view.S.head[0], view.S.head[1], F.face * 500, -200, 200);
  },
  nvoHeelOut(F, view) { nvoMistFx(view.S.fB[0], view.S.fB[1], 50, { rgb: NVO_SILVER_RGB, alpha: 0.7, life: 0.4 }); },
});
