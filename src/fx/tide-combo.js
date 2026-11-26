// As dez peças d'água dos combos fluidos da Iara, uma por combo. Nenhuma se repete: o chicote que enrola, a tromba deitada, o poço
// que fecha nos joelhos, a coluna que sobe, a parede que ela atravessa, o redemoinho que gira o corpo, a onda surfada, a correnteza
// no chão, a cachoeira que cai para cima e a bolha que prende. Todas opacas, com contorno de tinta. Só apresentação.
'use strict';

const tdeView = slot => (typeof G !== 'undefined' && G.views ? G.views[slot] : null);
const tdeVictim = (env, e) => env.M.fighters[e.target];
const tdeInMove = (env, e, id) => { const F = env.M.fighters[e.slot]; return F.st === 'attack' && F.mv === id; };
// fim do efeito quando o golpe acabou: encolhe em `tail` segundos
function tdeFade(e, age, env, id, tail = 0.2) {
  if (e.endT === undefined && !tdeInMove(env, e, id)) { e.endT = age; e.life = Math.min(e.life, age + tail); }
  return e.endT === undefined ? 1 : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// ---------- LC: o chicote enrola ----------
FXD.tdeCoil = {
  layer: 'mid1', life: 0.5,
  draw(ctx, e, age, env) {
    const v = tdeView(e.target), S = v && v.S;
    if (!S) return;
    const k = tdeFade(e, age, env, 'LC', 0.12), u = Math.min(1, age / 0.14), n = Math.ceil(u * 4);
    ctx.globalAlpha = k;
    const a = S.neck, b = S.hip;
    for (let i = 0; i < n; i++) {
      const v0 = (i + 0.5) / 4, x = lerp(a[0], b[0], v0), y = lerp(a[1], b[1], v0), wid = 30 * Math.sin(Math.PI * (0.3 + v0 * 0.5));
      ctx.lineCap = 'round';
      ctx.strokeStyle = TDE_INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(x, y, wid, 8, 0.15, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.strokeStyle = TDE_BASE; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.ellipse(x, y, wid, 8, 0.15, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.strokeStyle = TDE_HI; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 1, wid * 0.9, 7, 0.15, 0.5, Math.PI - 0.9); ctx.stroke();
    }
  },
};

// ---------- LCF: tromba deitada ----------
// cone que nasce das mãos e abre até a ponta, com espiral correndo
FXD.tdeDrill = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age, env) {
    const v = tdeView(e.slot), S = v && v.S;
    if (!S) return;
    const k = tdeFade(e, age, env, 'LCF', 0.16), f = Math.sign(S.face) || 1, t = env.time;
    const p0 = S.hF, p1 = S.sigil || [S.hF[0] + f * 90, S.hF[1]];
    const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 40;
    const R0 = 34 * k, R1 = 9 * k;   // larga nas mãos, fina na ponta que broca
    ctx.translate(p0[0], p0[1]); ctx.rotate(a);
    const tw = x => R0 + (R1 - R0) * (x / L), top = [], bot = [];
    for (let i = 0; i <= 10; i++) { const x = i / 10 * L, w = tw(x) + Math.sin(t * 22 + i) * 1.6; top.push([x, -w]); bot.unshift([x, w]); }
    tdeInkFill(ctx, catmullPts(top.concat([[L + 10, 0]], bot), 2), TDE_BASE, 3.4);
    // espiral: elipses que correm da mão à ponta
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const x = ((t * 340 + i * L / 6) % L), w = tw(x);
      ctx.strokeStyle = i % 2 ? TDE_FOAM : TDE_HI; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(x, 0, w * 0.34, w, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    }
    const rr = rng(e.seed + (env.frame >> 1)), blobs = [];
    for (let i = 0; i < 6; i++) blobs.push([L + 6 + rr() * 26, (rr() - 0.5) * R1 * 1.8, 2.2 + rr() * 4]);
    tdeBlobs(ctx, blobs, 1.6);
  },
};

// ---------- LCD: poço sem fundo ----------
// anel d'água em volta das pernas: gira, sobe até os joelhos, afunda no fim. side -1 atrás, +1 na frente do corpo
FXD.tdeWell = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const D = tdeVictim(env, e), x = D.x, t = env.time, up = Math.min(1, age / 0.16), k = tdeFade(e, age, env, 'LCD', 0.14);
    const H = 92 * up * k, R = 62 * k;
    if (R < 2) return;
    const side = e.side, a0 = side > 0 ? 0 : Math.PI, a1 = side > 0 ? Math.PI : TAU;
    ctx.lineJoin = 'round';
    const ring = (y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, a0, a1); };
    // parede do anel
    ctx.beginPath();
    ctx.ellipse(x, 4, R * 1.1, R * 0.26, 0, a0, a1);
    ctx.ellipse(x, -H, R * 0.72, R * 0.18, 0, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = TDE_INK; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, 2, R * 1.03, R * 0.23, 0, a0, a1);
    ctx.ellipse(x, -H + 2, R * 0.66, R * 0.15, 0, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = side > 0 ? TDE_BASE : TDE_SHADE; ctx.fill();
    // correntes em espiral na parede
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const v = ((t * 2.4 + i * 0.25) % 1), y = lerp(0, -H, v), rx = lerp(R, R * 0.68, v), ph = t * 9 + i * 1.6;
      ring(y, rx, rx * 0.24);
      ctx.setLineDash([rx * 0.8, rx * 1.1]); ctx.lineDashOffset = ph * 8; ctx.stroke(); ctx.setLineDash([]);
    }
    if (side > 0) { ctx.strokeStyle = TDE_INK; ctx.lineWidth = 3; ring(-H, R * 0.7, R * 0.17); ctx.stroke(); ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2; ring(-H - 2, R * 0.7, R * 0.17); ctx.stroke(); }
  },
};

// ---------- LCU: coluna que lança ----------
FXD.tdeColumnUp = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age, env) {
    const D = tdeVictim(env, e), k = tdeFade(e, age, env, 'LCU', 0.2), up = Math.min(1, age / 0.1);
    const top = Math.min(-90, (D.y - 40)) * up;
    tdeColumn(ctx, e.xf = e.xf === undefined ? D.x : lerp(e.xf, D.x, 0.2), top, 56 * k + 6, env.time, 21);
  },
};

// ---------- LCB: a parede que ela atravessa ----------
// fica parada entre os dois; o véu da frente deixa ela aparecer dentro da água enquanto passa. No empurrão, a parede vai com o oponente
FXD.tdeWallBody = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = tdeVictim(env, e), t = env.time;
    const k = tdeFade(e, age, env, 'LCB', 0.2);
    if (e.push) e.x = lerp(e.x, D.x + e.dir * -30, 0.28);
    const up = Math.min(1, age / 0.1) * k, H = 270 * up;
    if (H < 6) return;
    const x = e.x, L = [], R = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8, y = lerp(4, -H, u), w = 56 * lerp(1.2, 0.88, u); L.push([x - w + Math.sin(t * 8 + i) * 6, y]); R.push([x + w + Math.sin(t * 7 + i + 2) * 6, y]); }
    // a crista rasgada: água em folha, não em pilar
    const crest = [];
    for (let i = 1; i < 8; i++) { const v = i / 8, wob = Math.sin(t * 10 + i * 2.2); crest.push([lerp(L[8][0], R[8][0], v), -H - (i % 2 ? 22 + wob * 12 : wob * 4)]); }
    if (e.front) {
      ctx.save(); ctx.globalAlpha = 0.55;
      poly(ctx, catmullPts(L.concat(crest, R.slice().reverse()), 2)); ctx.closePath(); ctx.fillStyle = TDE_BASE; ctx.fill();
      ctx.restore();
      ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const y = -((t * 240 + i * 50) % H); poly(ctx, [[x - 24 + i * 9, y], [x - 26 + i * 9, y + 26]]); ctx.stroke(); }
      void F;
      return;
    }
    tdeInkFill(ctx, L.concat(crest, R.slice().reverse()), TDE_BASE, 3.6);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const ox = -46 + i * 18;
      ctx.strokeStyle = i % 2 ? TDE_SHADE : TDE_HI; ctx.lineWidth = 6;
      poly(ctx, [[x + ox + Math.sin(t * 8 + i) * 3, -6], [x + ox + Math.sin(t * 7 + i * 2) * 5, -H * 0.5], [x + ox * 0.86, -H * 0.94]]); ctx.stroke();
    }
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 4;
    poly(ctx, crest.map(p => [p[0], p[1] + 3])); ctx.stroke();
  },
};

// ---------- KC: redemoinho ----------
// tornado em volta do oponente: fitas em elipse correndo para cima. side -1 atrás, +1 na frente
FXD.tdeWhirl = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const D = tdeVictim(env, e), t = env.time, up = Math.min(1, age / 0.14), k = tdeFade(e, age, env, 'KC', 0.14) * up;
    const a0 = e.side > 0 ? 0.08 : Math.PI + 0.08, a1 = e.side > 0 ? Math.PI - 0.08 : TAU - 0.08;
    const n = 8, H = 220;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const v = (i + ((t * 2.6) % 1)) / n, y = D.y + 8 - v * H * k, rx = (26 + v * 62) * k, ry = rx * 0.25;
      ctx.lineWidth = 9 - v * 3; ctx.strokeStyle = TDE_INK; ctx.beginPath(); ctx.ellipse(D.x, y, rx, ry, 0, a0, a1); ctx.stroke();
      ctx.lineWidth = 6 - v * 2.4; ctx.strokeStyle = i % 3 === 0 ? TDE_HI : TDE_BASE; ctx.beginPath(); ctx.ellipse(D.x, y, rx, ry, 0, a0, a1); ctx.stroke();
      if (i % 2 === 0) { ctx.lineWidth = 1.8; ctx.strokeStyle = TDE_FOAM; ctx.beginPath(); ctx.ellipse(D.x, y - 1, rx * 0.96, ry, 0, a0 + 0.5, a1 - 0.9); ctx.stroke(); }
    }
  },
};

// ---------- KCF: surfe na crista ----------
// uma onda pequena sob os pés dela: a inclinação segue a direção, a borda curva para a frente
FXD.tdeSurf = {
  layer: 'mid0', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], t = env.time, k = tdeFade(e, age, env, 'KCF', 0.12) * Math.min(1, age / 0.08);
    if (F.mf > 27 && F.mv === 'KCF') e.gone = true;
    if (e.gone) return;
    const f = F.face, x = F.x, H = (58 + Math.sin(t * 8) * 4) * k, W = 110 * k;
    if (W < 4) return;
    const pts = catmullPts([[x - f * W, 4], [x - f * W * 0.5, -H * 0.44], [x, -H * 0.84], [x + f * W * 0.4, -H], [x + f * W * 0.74, -H * 1.1], [x + f * W * 0.9, -H * 0.82], [x + f * W * 0.62, -H * 0.66], [x + f * W * 0.74, -H * 0.2], [x + f * W, 4]], 3);
    tdeInkFill(ctx, pts, TDE_BASE, 3.4);
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 5; ctx.lineCap = 'round';
    poly(ctx, pts.slice(5, 14)); ctx.stroke();
    ctx.strokeStyle = TDE_HI; ctx.lineWidth = 3;
    poly(ctx, [[x - f * W * 0.6, -H * 0.2], [x - f * W * 0.1, -H * 0.5], [x + f * W * 0.3, -H * 0.6]]); ctx.stroke();
    if ((env.frame & 1) === 0) Particles.burst(PT.BLOOD, x - f * W * 0.9, -6, 2, { dir: f > 0 ? -150 : -30, spread: 40, speed: 280, size: 4, life: 0.4, grav: 1400, rgb: [24, 134, 158] });
  },
};

// ---------- KCD: correnteza ----------
// o chão corre sob o oponente: faixa rasa com setas de espuma que sobe nas canelas dele
FXD.tdeRiver = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const D = tdeVictim(env, e), F = env.M.fighters[e.slot], t = env.time, k = tdeFade(e, age, env, 'KCD', 0.2) * Math.min(1, age / 0.12), dir = F.face;
    const x = D.x, L = 260 * k;
    if (L < 8) return;
    const top = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12, xx = x - dir * L + dir * 2 * L * u, d = 1 - Math.abs(u - 0.5) * 2; top.push([xx, -(10 + d * 34) - Math.sin(t * 9 + i * 1.2) * 3]); }
    tdeInkFill(ctx, catmullPts([[x - dir * L, 5]].concat(top, [[x + dir * L, 5]]), 2), TDE_BASE, 3.2);
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const u = ((t * 1.8 + i / 8) % 1), xx = x - dir * L + dir * 2 * L * u, y = -8 - (i % 3) * 8;
      poly(ctx, [[xx - dir * 20, y], [xx + dir * 8, y]]); ctx.stroke();
    }
  },
};

// ---------- KCU: cachoeira ao contrário ----------
// fitas que caem para cima, do chão até acima da tela, em volta dos dois; ao soltar, a mesma água despenca
FXD.tdeUpfall = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const D = tdeVictim(env, e), F = env.M.fighters[e.slot], t = env.time;
    const k = tdeFade(e, age, env, 'KCU', 0.2) * Math.min(1, age / 0.12);
    if (F.mf >= 30 && F.mv === 'KCU') return;
    const x = (D.x + F.x) / 2, top = -1400;
    for (let i = -4; i <= 4; i++) {
      const px = x + i * 30, W = (21 - Math.abs(i) * 1.8) * k;
      const pts = [];
      for (let j = 0; j <= 8; j++) { const v = j / 8; pts.push([px + Math.sin(t * 7 + j * 1.3 + i) * (3 + v * 5), lerp(4, top, v)]); }
      tdeRibbon(ctx, catmullPts(pts, 1), W, W * 0.8, i % 2 === 0);
    }
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const y = -((t * 900 + i * 90) % 900), xx = x + ((i * 37) % 200) - 100; poly(ctx, [[xx, y], [xx, y - 22]]); ctx.stroke(); }
  },
};
FXD.tdeDownfall = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const D = tdeVictim(env, e), k = age / e.life, t = env.time, x = D.x;
    const bottom = Math.min(4, lerp(-900, 6, Ease.i2(Math.min(1, k * 3)))), W = 110 * (1 - k * 0.7);
    if (W < 3) return;
    const L = [], R = [];
    for (let i = 0; i <= 8; i++) { const v = i / 8, y = lerp(-1300, bottom, v); L.push([x - W + Math.sin(t * 6 + i) * 8, y]); R.push([x + W + Math.sin(t * 7 + i) * 8, y]); }
    tdeInkFill(ctx, L.concat(R.reverse()), TDE_BASE, 3.6);
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const xx = x - W * 0.8 + i * W * 0.2, y = bottom - ((t * 1300 + i * 110) % 700); poly(ctx, [[xx, y], [xx, y + 44]]); ctx.stroke(); }
  },
};

// ---------- KCB: a bolha ----------
// corpo transparente o bastante para ver quem está preso; contorno, brilho e espuma opacos
FXD.tdeBubble = {
  layer: 'front', life: 1,
  draw(ctx, e, age, env) {
    const v = tdeView(e.target), S = v && v.S;
    if (!S) return;
    const F = env.M.fighters[e.slot];
    if (e.done || (F.mv !== 'KCB' && age > 0.1)) { e.life = Math.min(e.life, age); return; }
    const x = lerp(S.hip[0], S.neck[0], 0.5), y = lerp(S.hip[1], S.neck[1], 0.5), t = env.time;
    const up = Ease.back(Math.min(1, age / 0.14)), R = 84 * up * (1 + Math.sin(t * 13) * 0.025), sq = 1 + Math.sin(t * 9) * 0.04;
    ctx.save();
    ctx.translate(x, y); ctx.scale(sq, 2 - sq);
    ctx.fillStyle = 'rgba(19,134,154,0.34)'; circle(ctx, 0, 0, R); ctx.fill();
    ctx.strokeStyle = TDE_INK; ctx.lineWidth = 7; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = TDE_BASE; ctx.lineWidth = 4; circle(ctx, 0, 0, R - 1); ctx.stroke();
    ctx.strokeStyle = TDE_FOAM; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.8, -2.5, -1.6); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0.4, 0.9); ctx.stroke();
    ctx.restore();
    const rr = rng(7), blobs = [];
    for (let i = 0; i < 5; i++) { const a = rr() * TAU, b = ((t * 0.6 + rr()) % 1); blobs.push([x + Math.cos(a) * R * 0.6, y + R * 0.6 - b * R * 1.3, 2 + rr() * 3]); }
    tdeBlobs(ctx, blobs, 1.3);
  },
};
// a bolha estoura em gomos
FXD.tdeBurstRing = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, R = 84 + k * 150;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + 0.2, x = e.x + Math.cos(a) * R, y = e.y + Math.sin(a) * R;
      tdeBlobs(ctx, [[x, y, 13 * (1 - k)], [x - Math.cos(a) * 16, y - Math.sin(a) * 16, 8 * (1 - k)]], 2);
    }
  },
};

Object.assign(MVFX_SFX, {
  tdeDrillFx: ['tdeJet', 1], tdeDrillBurst: ['tdeSplashBig', 1], tdeWellFx: ['tdeWhirl', 1], tdeWellSlam: ['tdeSplashBig', 1], tdeColumnFx: ['tdeGeyser', 0.9], tdeColumnBurst: ['tdeGeyser', 1],
  tdeWallRise: ['tdeWall', 1], tdeWallOut: ['tdeSplash', 0.8], tdeWallShove: ['tdeWaveBig', 0.7], tdeWhirlFx: ['tdeWhirl', 1], tdeWhirlOut: ['tdeSplashBig', 0.8], tdeSurfFx: ['tdeSurf', 1], tdeSurfBreak: ['tdeWaveBig', 0.7],
  tdeStreamFx: ['tdeStream', 1], tdeUpfallFx: ['tdeWave', 0.9], tdeFallDrop: ['tdeWaveBig', 1], tdeBubbleFx: ['tdeBubble', 1], tdeBubbleBurst: ['tdeBubblePop', 1],
});

Object.assign(FXP.moves, {
  // chicote de três voltas: enrola e bate
  tdeWrap(F) { Effects.spawn('tdeCoil', { slot: F.slot, target: 1 - F.slot, life: 0.6, layer: 'mid' + (1 - F.slot) }); },
  tdeWhipSlam(F, view) {
    const S = view.S, p = (S.sigil || S.hF).slice();
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 12, alpha: 0.4 });
    Kairos.wave(p[0], p[1], { amp: 18, r: 300, life: 0.35 });
    tdeFloorSpray(F.x + F.face * 120, 14, 520);
  },
  tdeDrillFx(F) { Effects.spawn('tdeDrill', { slot: F.slot, life: 0.8 }); Kairos.gust(F.x, F.face * 500, 300); },
  tdeDrillBurst(F, view) {
    const S = view.S, p = (S.sigil || S.hF).slice();
    Effects.spawn('speedlines', { dir: F.face, life: 0.28, n: 16, alpha: 0.5 });
    Kairos.debris('drop', p[0], p[1], 18, { dir: F.face > 0 ? 0 : 180, spread: 50, speed: 1240, size: 9, life: 1.1, colors: TDE_COLORS, z: 40, vz: 80 });
    Kairos.wave(p[0], p[1], { amp: 22, r: 360, life: 0.4 });
    Kairos.shot('push', { dir: F.face });
  },
  tdeWellFx(F) {
    const target = 1 - F.slot;
    Effects.spawn('tdeWell', { slot: F.slot, target, side: -1, layer: 'back', life: 1 });
    Effects.spawn('tdeWell', { slot: F.slot, target, side: 1, layer: 'front', life: 1 });
    Kairos.gust(F.x, F.face * 200, 200);
  },
  tdeWellSlam(F, view) {
    const x = G_tdeMatch().fighters[1 - F.slot].x;
    Effects.spawn('tdeCrown', { x, w: 160, h: 210, n: 11, life: 0.7 });
    Effects.spawn('tdeRipple', { x, r1: 260, w: 10, life: 0.8 });
    tdeFloorSpray(x, 22, 700);
    Decals.crack(x, 70, 7, 3);
    Kairos.shot('slam', { dir: F.face });
    void view;
  },
  tdeColumnFx(F) { Effects.spawn('tdeColumnUp', { slot: F.slot, target: 1 - F.slot, life: 1 }); tdeFloorSpray(F.x + F.face * 60, 10, 460); },
  tdeColumnBurst(F) {
    const D = G_tdeMatch().fighters[1 - F.slot];
    Kairos.debris('drop', D.x, D.y - 60, 26, { spread: 360, speed: 1000, size: 10, life: 1.5, colors: TDE_COLORS, z: 40, vz: 200 });
    Particles.burst(PT.BLOOD, D.x, D.y - 40, 26, { dir: -90, spread: 200, speed: 760, size: 5.6, life: 0.9, grav: 1500, rgb: [24, 134, 158] });
    Kairos.wave(D.x, D.y - 60, { amp: 26, r: 420, life: 0.45 });
  },
  tdeWallRise(F) {
    const D = G_tdeMatch().fighters[1 - F.slot], x = (F.x * 0.35 + D.x * 0.65), dir = F.face;
    const shared = { slot: F.slot, target: 1 - F.slot, x, dir, life: 1.2 };
    tdeWallRefs[F.slot] = [Effects.spawn('tdeWallBody', Object.assign({ layer: 'back' }, shared)), Effects.spawn('tdeWallBody', Object.assign({ layer: 'front', front: true }, shared))];
    tdeFloorSpray(x, 14, 520);
  },
  tdeWallOut(F) { tdeDropsBurst(F.x, F.y - 90, 12, F.face, 420, 200); Effects.spawn('tdeRipple', { x: F.x, r1: 90, w: 6, life: 0.4 }); },
  tdeWallShove(F) {
    for (const e of tdeWallRefs[F.slot] || []) { e.push = true; e.dir = F.face; }
    Kairos.gust(F.x, F.face * 800, 300);
  },
  tdeWhirlFx(F) {
    const target = 1 - F.slot;
    Effects.spawn('tdeWhirl', { slot: F.slot, target, side: -1, layer: 'back', life: 1 });
    Effects.spawn('tdeWhirl', { slot: F.slot, target, side: 1, layer: 'front', life: 1 });
    Kairos.shot({ dur: 0.5, dutch: [[0, 0], [0.25, 1.4], [0.5, 0]] }, { dir: F.face });
  },
  tdeWhirlOut(F) {
    const D = G_tdeMatch().fighters[1 - F.slot];
    Kairos.debris('drop', D.x, D.y - 90, 18, { spread: 360, speed: 900, size: 9, life: 1.2, colors: TDE_COLORS, z: 40, vz: 160 });
  },
  tdeSurfFx(F) { Effects.spawn('tdeSurf', { slot: F.slot, life: 1.1, layer: 'mid' + F.slot }); tdeFloorSpray(F.x, 8, 320); },
  tdeSurfBreak(F) {
    Effects.spawn('tdeCrown', { x: F.x + F.face * 40, w: 130, h: 130, n: 9, life: 0.55 });
    tdeFloorSpray(F.x, 16, 560);
    Kairos.debris('drop', F.x, -60, 14, { dir: F.face > 0 ? -40 : -140, spread: 70, speed: 820, size: 8, life: 1.1, colors: TDE_COLORS, z: 30, vz: 100 });
  },
  tdeStreamFx(F) { Effects.spawn('tdeRiver', { slot: F.slot, target: 1 - F.slot, life: 1.1 }); },
  tdeUpfallFx(F) { Effects.spawn('tdeUpfall', { slot: F.slot, target: 1 - F.slot, life: 1 }); Kairos.shot({ dur: 0.7, panY: [[0, 0], [0.35, -60], [0.7, -30]] }, { dir: F.face }); },
  tdeFallDrop(F) {
    Effects.spawn('tdeDownfall', { slot: F.slot, target: 1 - F.slot, life: 0.55 });
    Kairos.wave(F.x, -40, { amp: 24, r: 420, life: 0.42 });
    Camera.shake(12, 0.32);
  },
  tdeBubbleFx(F) { tdeBubbleRefs[F.slot] = Effects.spawn('tdeBubble', { slot: F.slot, target: 1 - F.slot, life: 1.2 }); },
  tdeBubbleBurst(F) {
    const e = tdeBubbleRefs[F.slot];
    if (e) e.done = true;
    const v = tdeView(1 - F.slot), S = v && v.S, x = S ? lerp(S.hip[0], S.neck[0], 0.5) : F.x + F.face * 90, y = S ? lerp(S.hip[1], S.neck[1], 0.5) : -100;
    Effects.spawn('tdeBurstRing', { x, y });
    Kairos.debris('drop', x, y, 20, { spread: 360, speed: 900, size: 8, life: 1.1, colors: TDE_COLORS, z: 40, vz: 160 });
    Kairos.wave(x, y, { amp: 20, r: 320, life: 0.35 });
  },
});
const tdeWallRefs = [null, null], tdeBubbleRefs = [null, null];
