// Monge da Gravidade: impactos, o fio de prumo do rival no palco e os eventos da mecânica.
// Linguagem: PESO QUE DESCE (o anel rente ao chão, a poeira que assenta em vez de subir, o tranco curto da câmera),
// CHUMBO E MADEIRA (contas que estalam, o ferro que chicoteia num arco escuro com fio amaranto) e o FIO DE PRUMO: sobre
// o rival, uma linha fina amaranto do umbigo até o chão com um prumo-fantasma na ponta, que se afasta da base com o
// Prumo para o lado do Tombo; entre os pés dele, o traço da base, que treme a partir de 70. Nada de pedra nem de órbita.
// Combos fluidos em fx/monk-combo.js; o supremo em fx/monk-cine.js.
'use strict';

const grvK4 = () => typeof Kairos !== 'undefined';
const GRV_AMA_ARR = [194, 51, 122], GRV_DUST_ARR = [168, 160, 146], GRV_LEAD_ARR = [74, 72, 86];
// conta de chumbo do Kairos: um nódulo facetado (as contas que voam no tombo e no supremo)
if (grvK4()) Kairos.defineKind('grvLead', T => new T.IcosahedronGeometry(0.62, 0));

Object.assign(MVFX_SFX, {
  grvPalmFx: ['grvPalm', 0.2], grvSettleFx: ['grvHeavy', 0.3], grvGatherFx: ['grvBead', 0.35], grvStepFx: ['grvStomp', 0.25], grvSinkFx: ['grvCord', 0.25],
  grvCordFx: ['grvCord', 0.6], grvArcFx: ['grvIron', 0.4], grvKaoFx: ['grvHeavy', 0.5], grvShimFx: ['grvShim', 0.4], grvReachFx: ['grvCord', 0.4],
  grvSwingFx: ['grvCord', 0.6], grvStompFx: ['grvStomp', 0.6], grvGrabFx: ['grvThrow', 0.4], grvHipFx: ['grvCord', 0.5], grvHangFx: ['grvBead', 0.4],
  grvSkirtFx: ['grvCord', 0.4], grvTileFx: ['grvXDiag', 0.5], grvTileLandFx: ['grvHeavyLand', 0.8], grvSleeveFx: ['grvCord', 0.35], grvRockFx: ['grvRock', 0.5],
  grvBeadFx: ['grvBead', 0.6], grvCountFx: ['grvIron', 0.7], grvDropFx: ['grvHeavyLand', 0.6], grvHammerFx: ['grvHeavy', 0.4], grvTwinFx: ['grvHeavy', 0.3],
});
Object.assign(ELEMENT_SFX, { grvPalm: 'grvPalm', grvHeavy: 'grvHeavy', grvShin: 'grvPalm', grvLift: 'grvHeavy', grvIron: 'grvIron', grvStomp: 'grvStomp', grvShim: 'grvShim', grvBead: 'grvBead', grvTake: 'grvTopBack', grvXHit: 'grvXCrash' });

// ---------- peças ----------
// o fio de prumo do rival: sempre vivo enquanto o monge luta (renovado a cada quadro pelo frame.monk)
FXD.grvPlumb = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!M || !M.fighters) return;
    const A = M.fighters[e.slot], O = M.fighters[1 - e.slot], GG = typeof G !== 'undefined' && G ? G : null;
    if (!A || !O || A.char !== 'monk' || O.grvPrumo === undefined) return;
    const P = O.grvPrumo, k = e.vis !== undefined ? e.vis : 1;
    if (P < 10 && !(O.grvTomboT > 0)) return;
    const views = GG && GG.views ? GG.views : null, S = views && views[O.slot] ? views[O.slot].S : null;
    const nav = S && S.hip && S.neck ? [lerp(S.hip[0], S.neck[0], 0.25), lerp(S.hip[1], S.neck[1], 0.25)] : [O.x, O.y - 80];
    const side = grvTopSide(A, O), toward = sgn(A.x - O.x) || 1, dir = side === 'front' ? toward : -toward;
    const off = dir * P * 0.62, gy = O.y >= -2 ? 0 : O.y, a = clamp(k * (0.55 + P / 220), 0, 1);
    const tx = O.x + off, hot = P >= GRV_FORA, shake = hot ? Math.sin((M.frame || 0) * 1.7) * 2 : 0;
    ctx.save(); ctx.lineCap = 'round';
    // o traço da base entre os pés (treme a partir de 70): tinta por baixo, amaranto por cima
    const base = [[O.x - 36 + shake, gy - 1], [O.x + 36 + shake, gy - 1]];
    ctx.strokeStyle = `rgba(12,11,16,${0.55 * a})`; ctx.lineWidth = 5; poly(ctx, base); ctx.stroke();
    ctx.strokeStyle = `rgba(${hot ? '255,140,200' : GRV_AMA_RGB},${0.85 * a})`; ctx.lineWidth = 2.6; poly(ctx, base); ctx.stroke();
    if (O.grvTomboT > 0) { ctx.restore(); return; }
    // o fio: do umbigo até o chão, afastado da base para o lado em que ele cairia (tinta, cor e um fio de luz)
    const wire = () => { ctx.beginPath(); ctx.moveTo(nav[0], nav[1]); ctx.quadraticCurveTo(lerp(nav[0], tx, 0.4), lerp(nav[1], gy, 0.6), tx, gy - 18); };
    // a partir do Vacila (40) o fio engrossa: lê de longe, na câmera aberta
    const thick = P >= GRV_VACILA ? 1 : 0;
    ctx.strokeStyle = `rgba(12,11,16,${0.5 * a})`; ctx.lineWidth = 4.2 + thick * 1.6; wire(); ctx.stroke();
    ctx.strokeStyle = `rgba(${GRV_AMA_RGB},${a})`; ctx.lineWidth = 2.2 + thick * 1; wire(); ctx.stroke();
    ctx.strokeStyle = `rgba(255,200,228,${0.5 * a})`; ctx.lineWidth = 0.8; wire(); ctx.stroke();
    // o prumo-fantasma na ponta (uma gota facetada amaranto translúcida) e a marca onde ele cairia
    ctx.translate(tx, gy - 18);
    ctx.fillStyle = `rgba(${GRV_AMA_RGB},${0.7 * a})`; ctx.strokeStyle = `rgba(12,11,16,${0.85 * a})`; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(7, 3); ctx.lineTo(0, 15); ctx.lineTo(-7, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = `rgba(255,200,228,${0.7 * a})`; ctx.lineWidth = 1; poly(ctx, [[-3, 1], [0, -5]]); ctx.stroke();
    ctx.restore();
    if (Math.abs(off) > 8) {
      ctx.strokeStyle = `rgba(${GRV_AMA_RGB},${0.6 * a})`; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(tx, gy, 12, 3, 0, 0, TAU); ctx.stroke();
    }
  },
};
// o fio que estala no Tombo: dois pedaços que caem para os lados
FXD.grvSnap = {
  layer: 'front', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, a = 1 - k, g = 900 * age * age;
    ctx.strokeStyle = `rgba(${GRV_AMA_RGB},${a})`; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x0 = e.x + s * 6, y0 = e.y + (s > 0 ? 40 : 0);
      ctx.beginPath(); ctx.moveTo(x0, y0 + g); ctx.quadraticCurveTo(x0 + s * 30 * k, y0 + 30 + g, x0 + s * 50 * k, y0 + 60 + g * 1.2); ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,255,255,${a})`; circle(ctx, e.x, e.y + 20, 4 * (1 - k)); ctx.fill();
  },
};
// anel de choque rente ao chão (o pisão, o pouso preso): elipse achatada que corre e some
FXD.grvShock = {
  layer: 'back', life: 0.35,
  draw(ctx, e, age) {
    const k = age / e.life, R = lerp(e.r0 || 20, e.r1 || 170, Ease.o(k)), a = (1 - k) * (e.a || 0.9);
    ctx.strokeStyle = `rgba(${e.rgb || GRV_AMA_RGB},${a})`; ctx.lineWidth = (e.w || 5) * (1 - k * 0.7);
    ctx.beginPath(); ctx.ellipse(e.x, -2, R, R * 0.14, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(12,11,16,${0.5 * a})`; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(e.x, -1, R * 0.9, R * 0.12, 0, 0, TAU); ctx.stroke();
  },
};
// o arco escuro do ferro: uma meia-lua de chumbo com o fio amaranto na borda
FXD.grvIronArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 110, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : 60) * DEG, a1 = (e.a1 !== undefined ? e.a1 : -70) * DEG, u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.55 - k * 0.3)), W = (e.w || 16) * (1 - k * 0.5);
    const inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.1));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k;
    poly(ctx, inner.concat(outer.reverse())); ctx.closePath();
    ctx.fillStyle = 'rgba(36,37,43,0.85)'; ctx.fill();
    ctx.strokeStyle = `rgba(${GRV_AMA_RGB},0.95)`; ctx.lineWidth = 2; poly(ctx, outer); ctx.stroke();
  },
};
// rótulo que sobe e some (TOMBO!, VACILA, FORA DO PRUMO)
FXD.grvTag = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const k = age / e.life, y = e.p[1] - 40 * Ease.o(k);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
    ctx.font = `bold ${e.size || 24}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(12,11,16,0.92)'; ctx.strokeText(e.text, e.p[0], y);
    ctx.fillStyle = e.color || '#ff8cc8'; ctx.fillText(e.text, e.p[0], y);
  },
};
// as contas que estalam: três discos de chumbo que piscam em volta de um ponto
FXD.grvClick = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age) {
    const k = age / e.life;
    for (let i = 0; i < 3; i++) {
      const a = (e.a || 0) + i * 2.1, r = 10 + 16 * k;
      const x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r;
      ctx.fillStyle = `rgba(${GRV_LEAD_RGB},${1 - k})`; circle(ctx, x, y, 4 * (1 - k * 0.5)); ctx.fill();
      ctx.strokeStyle = `rgba(255,140,200,${0.8 * (1 - k)})`; ctx.lineWidth = 1; ctx.stroke();
    }
  },
};

const grvTag = (x, y, text, color, size = 24) => Effects.spawn('grvTag', { p: [x, y], text, color, size, life: 1 });
// poeira pesada: assenta (sobe pouco, espalha rente)
function grvDust(x, n = 6, speed = 220) {
  Particles.burst(PT.DUST, x, -4, n, { dir: -90, spread: 170, speed, size: 16, flat: 0.25, rise: 1, life: 0.6, alpha: 0.34, grow: 1.7, drag: 4.2, rgb: GRV_DUST_ARR });
}
const grvHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const grvIronOf = (F, view) => (view && view.extra && view.extra.iron && grvFinite(view.extra.iron) ? view.extra.iron.slice() : grvHandOf(view));

// ---------- impactos ----------
function grvHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 32 * s, color: GRV_GLOW_RGB, spikeColor: '242,236,224', spikes: 6 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  if (big >= 2) {
    if (grvK4()) { Kairos.impactFrame(2, { ink: [18, 12, 20], paper: [236, 226, 230] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 20, r: 300, life: 0.3 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 140, w: 6, color: GRV_AMA_RGB, life: 0.26 });
    Camera.shake(12, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  grvPalm: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 46, w: 3, color: '242,236,224', life: 0.14 });
  },
  grvHeavy: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 1.15 + big * 0.25, big);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90 + big * 30, w: 5, color: GRV_AMA_RGB, life: 0.2 });
    grvDust(x, 4 + big * 2);
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  grvShin: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    Effects.spawn('slash', { p: [x - dir * 30, y], r: 54, face: dir, a0: 70, a1: -50, color: '168,160,146', life: 0.14 });
  },
  grvLift: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 80, w: 4, squash: 0.4, rot: 0, color: GRV_AMA_RGB, life: 0.2 });
    Particles.burst(PT.STREAK, x, y, 6, { dir: -90, spread: 50, speed: 520, size: 2, life: 0.25, drag: 2, alpha: 0.8, rgb: GRV_AMA_ARR });
  },
  grvIron: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 1.25 + big * 0.25, big);
    Effects.spawn('grvIronArc', { p: [x - dir * 60, y + 10], r: 70, face: dir, a0: 80, a1: -60, w: 14, life: 0.18 });
    Particles.burst(PT.SPARK || PT.STREAK, x, y, 8, { spread: 360, speed: 420, size: 2, life: 0.25, drag: 2, alpha: 0.9, rgb: [242, 214, 140] });
    if (grvK4() && big) { Kairos.light(x, y, [255, 140, 200], 220, 0.2, 0.5); Kairos.debris('grvLead', x, y, 2 + big, { speed: 420, size: 7, spread: 200, color: 0x3a3c44, life: 1 }); }
    if (big) Camera.shake(6 + big * 3, 0.22);
  },
  grvStomp: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 1.2 + big * 0.25, big);
    Effects.spawn('grvShock', { x, r0: 14, r1: 120 + big * 30, w: 5, life: 0.3 });
    grvDust(x, 6 + big * 2, 260);
    Decals.crack(x, 36 + big * 10, 4, 1);
  },
  grvShim: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 0.9, big);
    Effects.spawn('grvShock', { x, r0: 6, r1: 50, w: 4, rgb: '210,166,74', life: 0.22 });
    grvDust(x, 4, 160);
  },
  grvBead: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 0.75, big);
    Effects.spawn('grvClick', { x, y, a: dmg });
  },
  grvTake: (x, y, dir, big, dmg) => {
    grvHitCore(x, y, dir, dmg, 1.3, Math.max(1, big));
    Effects.spawn('grvIronArc', { p: [x, y + 20], r: 90, face: -dir, a0: -150, a1: 30, w: 18, life: 0.24 });
    grvDust(x, 8, 280);
    Camera.shake(9, 0.26);
  },
});

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: renova o fio de prumo do rival; a entrada, a vitória e os gestos soltos
  'frame.monk'(F, view) {
    if (!view || !view.S) return;
    const S = view.S;
    let e = view.grvPlumbE;
    if (!e || !Effects.list.includes(e)) e = view.grvPlumbE = Effects.spawn('grvPlumb', { slot: F.slot, life: 0.3, layer: 'mid' + (1 - F.slot) });
    if (e) e.life = Effects.time - e.t0 + 0.3;
    const idle = view.m45Idle && view.m45Idle.fid;
    if (idle && idle.f && idle.f.anim === 'fid.grvBead' && view.m45Idle.fidT === 16) { Effects.spawn('grvClick', { x: S.hF[0], y: S.hF[1], a: 1 }); Sound.sfx('grvBead', 0.35); }
    if (idle && idle.f && idle.f.anim === 'fid.grvIron' && view.m45Idle.fidT === 36) Sound.sfx('grvIron', 0.25, { pitch: 1.2 });
    if (idle && idle.f && idle.f.anim === 'fid.grvRock' && view.m45Idle.fidT === 8) Sound.sfx('grvRock', 0.3);
    if (F.anim === 'intro') {
      if (F.af === 34) { const p = grvIronOf(F, view); Effects.spawn('grvShock', { x: p[0], r0: 6, r1: 70, w: 3, rgb: GRV_LEAD_RGB, life: 0.3 }); grvDust(p[0], 3, 120); Sound.sfx('grvIron', 0.6); }
      if (F.af === 118) { Effects.spawn('grvShock', { x: F.x, r0: 20, r1: 150, w: 5, life: 0.35 }); grvDust(F.x, 8); Camera.shake(6, 0.2); Sound.sfx('grvStomp', 0.8); }
    }
    if (F.anim === 'victory' && F.af === 98) { Effects.spawn('ring', { p: S.head.slice(), r0: 10, r1: 60, w: 3, color: GRV_GLOW_RGB, life: 0.3 }); Sound.sfx('grvXSettle', 0.7); }
  },
  'land.monk'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 700) { Effects.spawn('grvShock', { x: F.x, r0: 10, r1: 70 + v * 0.04, w: 3, rgb: '168,160,146', life: 0.3 }); grvDust(F.x, Math.round(3 + v / 400)); Sound.sfx('grvHeavyLand', clamp(v / 2600, 0.25, 0.7)); }
  },
  'jump.monk'(F) { grvDust(F.x, 4, 180); },
  'dash.monk'(F) { grvDust(F.x - F.face * 20, 4, 200); Decals.skid && Decals.skid(F.x, 24, F.face); },

  grvPalmFx(F, view) { const p = grvHandOf(view); Effects.spawn('ring', { p, r0: 6, r1: 40, w: 3, color: GRV_AMA_RGB, life: 0.12 }); },
  grvSettleFx(F, view) { const p = view.S.eB.slice(); Effects.spawn('ring', { p, r0: 40, r1: 6, w: 3, color: '242,236,224', life: 0.14 }); grvDust(F.x, 3, 140); },
  // junta o peso: três anéis que se fecham nas mãos
  grvGatherFx(F, view) {
    const S = view.S, c = [lerp(S.hF[0], S.hB[0], 0.5), lerp(S.hF[1], S.hB[1], 0.5)];
    for (let i = 0; i < 3; i++) Effects.spawn('ring', { p: c, r0: 80 - i * 18, r1: 6, w: 2.2, color: GRV_GLOW_RGB, life: 0.2 + i * 0.05, alpha: 0.7 });
  },
  grvTwinFx(F, view) {
    const p = grvHandOf(view);
    Effects.spawn('ring', { p, r0: 12, r1: 110, w: 6, squash: 1.5, rot: 0, color: GRV_AMA_RGB, life: 0.22 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 7, alpha: 0.25 });
  },
  grvStepFx(F) { grvDust(F.x - F.face * 30, 3, 160); Effects.spawn('grvShock', { x: F.x, r0: 6, r1: 50, w: 2, rgb: '168,160,146', life: 0.2 }); },
  grvShoulderFx(F, view) { const p = view.S.sh.slice(); Effects.spawn('ring', { p: [p[0] + F.face * 20, p[1]], r0: 10, r1: 90, w: 5, squash: 1.6, rot: 0, color: GRV_AMA_RGB, life: 0.2 }); Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 8, alpha: 0.3 }); },
  grvSinkFx(F) { grvDust(F.x, 4, 140); },
  grvLiftFx(F, view) { const p = grvHandOf(view); Particles.burst(PT.STREAK, p[0], p[1], 6, { dir: -90, spread: 40, speed: 480, size: 2, life: 0.22, drag: 2, alpha: 0.8, rgb: GRV_AMA_ARR }); },
  grvKickArc(F, view) { Effects.spawn('slash', { p: view.S.hip.slice(), r: 90, face: F.face, a0: 70, a1: -60, color: '168,160,146', life: 0.14 }); },
  grvSweepFx(F) { Effects.spawn('slash', { p: [F.x, -30], r: 100, face: F.face, a0: 170, a1: 10, color: '168,160,146', life: 0.18 }); grvDust(F.x + F.face * 70, 5, 240); },
  grvHammerFx(F, view) { const p = grvHandOf(view); Effects.spawn('ring', { p, r0: 10, r1: 70, w: 4, color: GRV_AMA_RGB, life: 0.18 }); },
  grvCordFx(F, view) { const p = grvIronOf(F, view); Effects.spawn('ring', { p, r0: 4, r1: 30, w: 2, color: '163,169,182', life: 0.12 }); },
  // o ferro sobe num arco: a meia-lua escura com o fio amaranto
  grvArcFx(F, view) { const sh = view.S.sh; Effects.spawn('grvIronArc', { p: [sh[0], sh[1] + 10], r: 120, face: F.face, a0: 60, a1: -80, w: 18, life: 0.2 }); },
  grvSwingFx(F, view) { const sh = view.S.sh; Effects.spawn('grvIronArc', { p: [sh[0], sh[1] + 20], r: 125, face: F.face, a0: 170, a1: 0, w: 18, life: 0.22 }); },
  grvKaoFx(F, view) { const p = view.S.neck.slice(); Effects.spawn('ring', { p: [p[0] + F.face * 30, p[1] + 20], r0: 14, r1: 110, w: 6, squash: 1.4, rot: 0, color: GRV_AMA_RGB, life: 0.22 }); Camera.shake(5, 0.15); },
  grvShimFx(F, view) { const p = grvHandOf(view); Effects.spawn('grvShock', { x: p[0], r0: 4, r1: 46, w: 3, rgb: '210,166,74', life: 0.2 }); grvDust(p[0], 3, 120); },
  grvReachFx(F, view) { const p = grvHandOf(view); Effects.spawn('ring', { p, r0: 40, r1: 6, w: 3, color: GRV_AMA_RGB, life: 0.14 }); },
  grvStompFx(F) {
    Effects.spawn('grvShock', { x: F.x, r0: 20, r1: 175, w: 6, life: 0.32 });
    Effects.spawn('grvShock', { x: F.x, r0: 10, r1: 120, w: 3, rgb: '168,160,146', life: 0.4 });
    grvDust(F.x, 10, 300); Decals.crack(F.x, 60, 6, 2);
    if (grvK4()) Kairos.wave(F.x, -10, { amp: 12, r: 220, life: 0.26 });
    Camera.shake(8, 0.22);
  },
  grvGrabFx(F, view) { const p = grvHandOf(view); Effects.spawn('ring', { p, r0: 30, r1: 4, w: 3, color: GRV_AMA_RGB, life: 0.14 }); },
  grvHipFx(F, view) { const p = view.S.hip; Effects.spawn('grvIronArc', { p: [p[0], p[1] - 30], r: 100, face: F.face, a0: 10, a1: -170, w: 12, life: 0.3 }); },
  grvThrowFx(F) { grvDust(F.x - F.face * 70, 10, 300); Camera.shake(8, 0.24); },
  grvHangFx(F, view) { const p = view.S.hip; Effects.spawn('ring', { p: p.slice(), r0: 60, r1: 20, w: 3, color: '163,169,182', life: 0.2 }); },
  grvSkirtFx(F, view) { const p = view.S.hip; Effects.spawn('ring', { p: [p[0], p[1] + 30], r0: 20, r1: 60, w: 2, squash: 0.4, rot: 0, color: GRV_LEAD_RGB, life: 0.2 }); },
  grvTileFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 8, alpha: 0.3 }); },
  grvTileLandFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 90;
    Effects.spawn('grvShock', { x: F.x, r0: 16, r1: r * 1.8, w: 6, life: 0.34 });
    grvDust(F.x, 10, 300); Decals.crack(F.x, 50, 5, 2);
    if (grvK4()) Kairos.wave(F.x, -10, { amp: 14, r: r * 2.4, life: 0.28 });
    Camera.shake(8, 0.22);
  },
  grvSleeveFx(F, view) { const p = grvHandOf(view); Effects.spawn('slash', { p, r: 50, face: -F.face, a0: -40, a1: 40, color: GRV_LEAD_RGB, life: 0.14 }); },
  grvSoleFx(F, view) { const p = view.S.fF.slice(); Effects.spawn('ring', { p, r0: 10, r1: 70, w: 5, squash: 1.5, rot: 90, color: '242,236,224', life: 0.18 }); },
  grvRockFx(F, view) { if (view && view.grvRockV !== undefined) view.grvRockV += F.face * 0.04; },
  grvBeadFx(F, view) { const p = grvHandOf(view); Effects.spawn('grvClick', { x: p[0], y: p[1], a: F.mf || 0 }); },
  grvCountFx(F, view) {
    const p = grvIronOf(F, view);
    Effects.spawn('grvIronArc', { p: view.S.sh.slice(), r: 100, face: F.face, a0: -140, a1: 20, w: 16, life: 0.22 });
    Effects.spawn('ring', { p, r0: 10, r1: 90, w: 5, color: GRV_AMA_RGB, life: 0.2 });
  },
  grvDropFx(F) { Effects.spawn('grvShock', { x: F.x + F.face * 60, r0: 10, r1: 120, w: 5, life: 0.3 }); grvDust(F.x + F.face * 60, 8, 260); },
});

// ---------- eventos da mecânica ----------
const grvPlumbTop = (O, G) => { const v = G.views[O.slot]; return v && v.S && v.S.hip ? [v.S.hip[0], v.S.hip[1]] : [O.x, O.y - 90]; };
Object.assign(FXP.events, {
  // atravessou 40 ou 70: o rangido e o rótulo sobre o rival
  grvTilt(e, G) {
    const O = G.M.fighters[e.slot];
    if (e.band === 2) { grvTag(O.x, O.y - 250, 'FORA DO PRUMO', '#ff8cc8', 24); Sound.sfx('grvEdge', 0.8); }
    else { grvTag(O.x, O.y - 240, 'VACILA', '#e7c3d6', 20); Sound.sfx('grvTilt', 0.7); }
  },
  grvSettle() {},
  // o dash custou: o fio volta um pouco (a poeira dos pés)
  grvShake(e, G) { const O = G.M.fighters[e.slot]; grvDust(O.x, 3, 140); },
  // pouso preso: anel curto de poeira nos pés e o baque abafado
  grvHeavyLand(e, G) {
    const O = G.M.fighters[e.slot];
    Effects.spawn('grvShock', { x: O.x, r0: 10, r1: 90, w: 4, life: 0.3 });
    grvDust(O.x, 6, 220);
    Sound.sfx('grvHeavyLand', 0.8);
  },
  // o Tombo: o fio estala, a tela pesa e o monge abre os olhos
  grvTopple(e, G) {
    const O = G.M.fighters[e.slot], A = G.M.fighters[e.by], top = grvPlumbTop(O, G), vA = G.views[e.by];
    Effects.spawn('grvSnap', { x: top[0], y: top[1] });
    grvTag(O.x, O.y - 270, 'TOMBO!', '#ff4fa0', 34);
    Effects.spawn('grvShock', { x: O.x, r0: 20, r1: 200, w: 7, life: 0.4 });
    grvDust(O.x, 12, 320);
    if (grvK4()) { Kairos.grade({ sat: 0.8, tint: [1.08, 0.94, 1.02], contrast: 1.12 }, 0.6, 0.6); Kairos.ramp(0.35, 0.3); Kairos.debris('grvLead', O.x, O.y - 120, 4, { speed: 380, size: 7, spread: 260, color: 0x3a3c44, life: 1.1 }); }
    if (vA && vA.extra) vA.extra.eye = 50;
    Sound.sfx(e.side === 'front' ? 'grvTopFront' : 'grvTopBack', 1);
    void A;
  },
  grvTake(e, G) { const O = G.M.fighters[e.slot]; if (e.had >= 10) grvTag(O.x, O.y - 240, '−' + e.had, '#ff8cc8', 22); },
  grvShimmed(e, G) { const O = G.M.fighters[e.slot]; grvTag(O.x, O.y - 230, 'CALÇADO', '#f0d68a', 20); },
  grvAnkle(e, G) { const A = G.M.fighters[e.slot], v = G.views[e.slot]; const p = grvHandOf(v); Effects.spawn('ring', { p, r0: 50, r1: 6, w: 4, color: GRV_AMA_RGB, life: 0.16 }); void A; Sound.sfx('grvCord', 0.8); },
  grvGrab(e, G) { Sound.sfx('grvThrow', 0.6); void G; },
  grvCross(e, G) { const F = G.M.fighters[e.slot]; grvDust(F.x, 4, 160); Sound.sfx('grvRock', 0.6); },
});
