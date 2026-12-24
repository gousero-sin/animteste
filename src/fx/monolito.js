// Monge Feiticeiro da Gravidade: impactos, a marca do peso no rival e os eventos da mecânica.
// Linguagem: PEDRA E PESO. O que fica LEVE solta seixos e poeira que SOBEM, e um anel claro se descola do chão sob os
// pés; o que fica PESADO recebe anéis amaranto que DESCEM sobre os ombros, o chão racha sob ele e o glifo 重 pesa sobre
// a cabeça. As pedras têm contorno de tinta e fio de luz (Kairos.debris de pedra e lascas de laje). A QUEDA é a única
// hora em que a tela inteira pesa. Combos em fx/monolito-combo.js; supremo em fx/monolito-cine.js; o desenho das lajes,
// do poço e dos feitiços em fx/monolito-extra.js.
'use strict';

const mltK4 = () => typeof Kairos !== 'undefined';
const MLT_AMA_ARR = [194, 51, 122], MLT_DUST_ARR = [168, 160, 146], MLT_STONE_ARR = [141, 132, 120], MLT_PALE_ARR = [228, 236, 248];
// lasca de laje do Kairos: uma placa achatada (as lajes que racham, o monólito)
if (mltK4()) Kairos.defineKind('mltChip', T => new T.BoxGeometry(1.1, 0.34, 0.8));

Object.assign(MVFX_SFX, {
  mltPebbleFx: ['mltPalm', 0.15], mltReturnFx: ['mltBead', 0.4], mltGatherFx: ['mltCast', 0.4], mltMillFx: ['mltMill', 0.3], mltStandSlabFx: ['mltRip', 0.6],
  mltShoveFx: ['mltSlabHit', 0.3], mltSinkFx: ['mltCast', 0.25], mltLiftFx: ['mltLight', 0.35], mltCrustFx: ['mltCrust', 0.4], mltKickArc: ['mltWhoosh', 0.3],
  mltSweepFx: ['mltGravel', 0.4], mltPalmRing: ['mltCast', 0.2], mltMoForm: ['mltCrust', 0.5], mltMoFx: ['mltWhoosh', 0.4],
  mltBeadPick: ['mltBead', 0.5], mltThrowFx: ['mltWhoosh', 0.5], mltSpinFx: ['mltCast', 0.5], mltWellFx: ['mltWellOpen', 0.9], mltAimFx: ['mltCast', 0.4],
  mltFistFx: ['mltWeight', 0.4], mltFeatherFx: ['mltLight', 0.5], mltOrbitFx: ['mltOrbit', 0.9], mltCallFx: ['mltCast', 0.5], mltRainFx: ['mltWhoosh', 0.4],
  mltGrabFx: ['mltGrab', 0.4], mltPressRise: ['mltRip', 0.7], mltPressFx: ['mltPress', 0.4], mltLeadFx: ['mltWeight', 0.5], mltLeadLandFx: ['mltQuake', 0.9],
  mltStepFx: ['mltCrust', 0.3], mltLowFx: ['mltGravel', 0.3], mltPullFx: ['mltPull', 0.5], mltSoleFx: ['mltSlabHit', 0.25], mltFloatFx: ['mltLight', 0.4],
  mltMillDrop: ['mltMill', 0.5], mltDiveFx: ['mltWhoosh', 0.5],
});
Object.assign(ELEMENT_SFX, { mltPebble: 'mltPalm', mltStoneHit: 'mltStone', mltCrush: 'mltSlabHit', mltRise: 'mltRip', mltMill: 'mltMill', mltFeather: 'mltLight', mltGravel: 'mltGravel', mltWell: 'mltImplode', mltPull: 'mltPull', mltPress: 'mltPress', mltBeads: 'mltRosary', mltXHit: 'mltXCrash' });
Object.assign(PROJ_SFX, { mltLaje: 'mltRip', mltPoco: 'mltWellOpen', mltPedra: 'mltWhoosh', mltConta: 'mltWhoosh', mltOrbita: 'mltOrbit' });

// ---------- peças ----------
// a marca do peso no rival: sempre viva enquanto o feiticeiro luta (renovada a cada quadro pelo frame.monolito)
FXD.mltWeightMark = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!M || !M.fighters) return;
    const A = M.fighters[e.slot], O = M.fighters[1 - e.slot];
    if (!A || !O || A.char !== 'monolito' || !O.mltPeso || M.cine) return;
    const t = (M.frame || 0) + (env.alpha || 0), gy = O.y >= -2 ? 0 : O.y, k = O.mltPesoMax ? clamp(O.mltPesoT / O.mltPesoMax, 0, 1) : 0, a = clamp(0.45 + k * 0.55, 0, 1);
    ctx.save(); ctx.lineCap = 'round';
    if (O.mltPeso === MLT_LEVE) {
      // o anel claro descola do chão sob os pés e sobe um palmo; motas de poeira e seixos sobem em volta
      const lift = O.y >= -2 ? 6 + Math.sin(t * 0.12) * 3 : 0;
      ctx.strokeStyle = `rgba(12,11,16,${0.45 * a})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(O.x, gy - 2 - lift, 40, 7, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = `rgba(232,240,252,${0.9 * a})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(O.x, gy - 2 - lift, 40, 7, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ph = ((t * 1.3 + i * 23) % 80) / 80, x = O.x + Math.sin(i * 2.1 + t * 0.03) * 34, y = gy - 4 - ph * 150;
        ctx.fillStyle = `rgba(${i % 2 ? '232,240,252' : MLT_STONE_RGB},${(1 - ph) * a})`;
        ctx.strokeStyle = `rgba(12,11,16,${(1 - ph) * 0.8 * a})`; ctx.lineWidth = 1;
        circle(ctx, x, y, i % 2 ? 2 : 3.2); ctx.fill(); if (!(i % 2)) ctx.stroke();
      }
    } else {
      // os anéis amaranto descem sobre os ombros; o chão racha sob ele; o glifo 重 pesa sobre a cabeça
      const top = gy - 200;
      for (let i = 0; i < 3; i++) {
        const ph = ((t * 1.6 + i * 26) % 78) / 78, y = lerp(top, gy - 20, Ease.i2(ph)), r = lerp(26, 46, ph);
        ctx.strokeStyle = `rgba(12,11,16,${0.5 * (1 - ph) * a})`; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(O.x, y, r, r * 0.22, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.95 * (1 - ph) * a})`; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(O.x, y, r, r * 0.22, 0, 0, TAU); ctx.stroke();
      }
      if (O.y >= -2) {
        ctx.strokeStyle = `rgba(12,11,16,${0.75 * a})`; ctx.lineWidth = 2;
        for (const s of [-1, 1]) { poly(ctx, [[O.x + s * 8, -1], [O.x + s * 26, -1], [O.x + s * 34, -3], [O.x + s * 48, -1]]); ctx.stroke(); }
        ctx.strokeStyle = `rgba(${MLT_AMA_RGB},${0.8 * a})`; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(O.x, -1, 44, 6, 0, 0, TAU); ctx.stroke();
      }
      ctx.font = 'bold 22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const gly = Math.max(top - 26, mltSafeTop(ctx) + 16);
      ctx.lineWidth = 4; ctx.strokeStyle = `rgba(12,11,16,${0.8 * a})`; ctx.strokeText('重', O.x, gly);
      ctx.fillStyle = `rgba(${MLT_AMA_RGB},${a})`; ctx.fillText('重', O.x, gly);
    }
    ctx.restore();
  },
};
// o rótulo que sobe e some (LEVE, PESADO, QUEDA!)
// a linha de baixo da barra de cima (vida e nomes), no mundo: a câmera aproxima nos combos e o que foi posto acima da
// cabeça do rival pode subir até ela. Sem transformação (Puppet, testes), sem limite
const MLT_HUD_TOP = 0.13;
function mltSafeTop(ctx) {
  const T = ctx.getTransform && ctx.canvas ? ctx.getTransform() : null;
  return T && T.d > 0 ? (ctx.canvas.height * MLT_HUD_TOP - T.f) / T.d : -Infinity;
}
FXD.mltTag = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const k = age / e.life, size = e.size || 24;
    // o glifo 重 fica logo abaixo da barra; o rótulo, abaixo dele
    const y = Math.max(e.p[1] - 40 * Ease.o(k) * (e.down ? -1 : 1), mltSafeTop(ctx) + 44 + size * 0.6);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
    ctx.font = `bold ${size}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(12,11,16,0.92)'; ctx.strokeText(e.text, e.p[0], y);
    ctx.fillStyle = e.color || '#ff8cc8'; ctx.fillText(e.text, e.p[0], y);
  },
};
// anel de peso rente ao chão (pisões, lajes que assentam): elipse achatada que corre e some
FXD.mltShock = {
  layer: 'back', life: 0.35,
  draw(ctx, e, age) {
    const k = age / e.life, R = lerp(e.r0 || 20, e.r1 || 170, Ease.o(k)), a = (1 - k) * (e.a || 0.9);
    ctx.strokeStyle = `rgba(${e.rgb || MLT_AMA_RGB},${a})`; ctx.lineWidth = (e.w || 5) * (1 - k * 0.7);
    ctx.beginPath(); ctx.ellipse(e.x, -2, R, R * 0.14, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(12,11,16,${0.5 * a})`; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(e.x, -1, R * 0.9, R * 0.12, 0, 0, TAU); ctx.stroke();
  },
};
// a lente de peso: anéis que se fecham num ponto (o feitiço juntando o peso) ou se abrem (soltando)
FXD.mltLens = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), inward = e.inward !== false;
    for (let i = 0; i < 3; i++) {
      const u = clamp(k * 1.4 - i * 0.18, 0, 1), r = inward ? lerp(e.r || 70, 4, Ease.i(u)) : lerp(4, e.r || 70, Ease.o(u));
      ctx.strokeStyle = `rgba(${i === 1 ? '242,236,224' : MLT_AMA_RGB},${(1 - u) * 0.9})`; ctx.lineWidth = 2.2 - i * 0.4;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * (e.flat || 1), 0, 0, TAU); ctx.stroke();
    }
  },
};
// seixos de tinta que voam (o rosário, o cascalho): pedrinhas desenhadas com contorno, gravidade própria
FXD.mltPebbles = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 5;
    for (let i = 0; i < n; i++) {
      const a = (e.a0 || -90) * DEG + (i - (n - 1) / 2) * (e.spread || 0.5), v = (e.v || 380) * (0.7 + 0.3 * ((i * 37) % 10) / 10);
      const x = e.x + Math.cos(a) * v * age * (e.dir || 1), y = e.y + Math.sin(a) * v * age + (e.g === undefined ? 1400 : e.g) * age * age;
      if (y > -2 && (e.g === undefined || e.g > 0)) continue;
      ctx.globalAlpha = 1 - k * k;
      mltRock(ctx, x, y, (e.size || 4) * (1 - k * 0.3), age * 8 + i, i % 3 ? '#38373d' : '#8d8478', '#8a8792', i + 1);
    }
    ctx.globalAlpha = 1;
  },
};

// o rótulo vai sobre o rival; se ele está alto (a barra de cima cobriria), vai embaixo dos pés dele
const mltTag = (x, y, text, color, size = 24) => Effects.spawn('mltTag', { p: [x, y < -380 ? y + 300 : y], text, color, size, life: 1, down: y < -380 });
// poeira pesada (assenta rente) e poeira leve (sobe e some)
function mltDust(x, n = 6, speed = 220, y = -4) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 170, speed, size: 16, flat: 0.25, rise: 1, life: 0.6, alpha: 0.34, grow: 1.7, drag: 4.2, rgb: MLT_DUST_ARR });
}
function mltMotes(x, y, n = 6) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 50, speed: 160, size: 6, life: 0.8, alpha: 0.5, grow: 1.2, drag: 1.4, rgb: MLT_PALE_ARR });
}
function mltChips(x, y, n = 3, speed = 420, size = 7) {
  Particles.burst(PT.DEBRIS, x, y, n * 2, { dir: -90, spread: 140, speed, size: size * 0.6, life: 0.9, drag: 0.5, grav: 1600, spin: 12, rgb: MLT_STONE_ARR });
  if (mltK4()) Kairos.debris('rock', x, y, n, { speed, size, spread: 160, color: 0x8d8478, life: 1.1 });
}
const mltHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const mltStoneOf = view => (view && view.extra && view.extra.stoneOk && mltFinite(view.extra.stone) ? view.extra.stone.slice() : mltHandOf(view));
const mltSpellOf = (view, k = 1) => { if (view && view.extra && view.extra.spell) view.extra.spell(k); };

// ---------- impactos ----------
function mltHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 32 * s, color: MLT_GLOW_RGB, spikeColor: '242,236,224', spikes: 6 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir);
  if (big >= 2) {
    if (mltK4()) { Kairos.impactFrame(2, { ink: [18, 12, 20], paper: [236, 230, 222] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 20, r: 300, life: 0.3 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 140, w: 6, color: MLT_AMA_RGB, life: 0.26 });
    Camera.shake(12, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  mltPebble: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    Effects.spawn('mltPebbles', { x, y, n: 4, a0: -60, spread: 0.5, v: 300, dir, life: 0.5 });
  },
  mltStoneHit: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    Effects.spawn('slash', { p: [x - dir * 30, y], r: 54, face: dir, a0: 70, a1: -50, color: MLT_STONE_RGB, life: 0.14 });
    mltChips(x, y, 2, 360, 5);
  },
  mltCrush: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 1.2 + big * 0.25, big);
    Effects.spawn('mltShock', { x, r0: 14, r1: 120 + big * 30, w: 5, life: 0.3 });
    mltDust(x, 6 + big * 2, 260); mltChips(x, y, 2 + big, 420, 7);
    Decals.crack(x, 36 + big * 10, 4, 1);
    if (big) Camera.shake(6 + big * 3, 0.22);
  },
  mltRise: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 80, w: 4, squash: 0.4, rot: 0, color: '232,240,252', life: 0.2 });
    mltMotes(x, y, 8); mltChips(x, -10, 2, 380, 6);
  },
  mltMill: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 1.15 + big * 0.25, big);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90 + big * 30, w: 5, color: MLT_AMA_RGB, life: 0.2 });
    mltChips(x, y, 3, 460, 8);
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  mltFeather: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    Effects.spawn('mltLens', { p: [x, y], r: 70, inward: false, flat: 0.5, life: 0.3 });
    mltMotes(x, y, 10);
    Particles.burst(PT.STREAK, x, y, 6, { dir: -90, spread: 40, speed: 520, size: 2, life: 0.25, drag: 2, alpha: 0.8, rgb: MLT_PALE_ARR });
  },
  mltGravel: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 0.95, big);
    Effects.spawn('mltPebbles', { x, y: Math.min(y, -10), n: 6, a0: -40, spread: 0.35, v: 420, dir, life: 0.55 });
    mltDust(x, 4, 200);
  },
  mltPull: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 0.9, big);
    Effects.spawn('mltLens', { p: [x, y], r: 80, inward: true, life: 0.24 });
  },
  mltWell: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 1.3, Math.max(1, big));
    Effects.spawn('mltLens', { p: [x, y], r: 140, inward: false, life: 0.36 });
    if (mltK4()) Kairos.wave(x, y, { amp: 22, r: 260, life: 0.3 });
    Camera.shake(8, 0.24);
  },
  mltPress: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 1.3, Math.max(1, big));
    for (const s of [-1, 1]) Effects.spawn('slash', { p: [x + s * 50, y], r: 70, face: -s, a0: -60, a1: 60, color: MLT_STONE_RGB, life: 0.18 });
    mltChips(x, y, 5, 520, 8); mltDust(x, 8, 280);
    Camera.shake(10, 0.26);
  },
  mltBeads: (x, y, dir, big, dmg) => {
    mltHitCore(x, y, dir, dmg, 1.2, big);
    Effects.spawn('mltPebbles', { x, y, n: 9, a0: -90, spread: 0.7, v: 520, dir, size: 5, life: 0.7 });
    Effects.spawn('ring', { p: [x, y], r0: 60, r1: 8, w: 4, color: MLT_AMA_RGB, life: 0.16 });
  },
});

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: a marca do peso do rival; a entrada, a vitória e os gestos soltos
  'frame.monolito'(F, view) {
    if (!view || !view.S) return;
    const S = view.S;
    let e = view.mltMarkE;
    if (!e || !Effects.list.includes(e)) e = view.mltMarkE = Effects.spawn('mltWeightMark', { slot: F.slot, life: 0.3, layer: 'mid' + (1 - F.slot) });
    if (e) e.life = Effects.time - e.t0 + 0.3;
    const idle = view.m45Idle && view.m45Idle.fid;
    if (idle && idle.f && idle.f.anim === 'fid.mltToss' && view.m45Idle.fidT === 10) { mltMotes(S.hF[0], S.hF[1] - 20, 4); Sound.sfx('mltLight', 0.25, { pitch: 1.3 }); }
    if (idle && idle.f && idle.f.anim === 'fid.mltBead' && view.m45Idle.fidT === 22) Sound.sfx('mltBead', 0.3);
    if (idle && idle.f && idle.f.anim === 'fid.mltMudra' && view.m45Idle.fidT === 8) { mltSpellOf(view, 0.5); Sound.sfx('mltCast', 0.25); }
    if (F.anim === 'intro') {
      if (F.af === 20) { for (const dx of [-60, 0, 60]) mltChips(F.x + F.face * 70 + dx, -6, 1, 240, 5); mltSpellOf(view, 1); Sound.sfx('mltRip', 0.5); }
      if (F.af === 64) { Effects.spawn('mltShock', { x: F.x + F.face * 70, r0: 20, r1: 140, w: 5, life: 0.35 }); mltDust(F.x + F.face * 70, 8); Camera.shake(5, 0.18); Sound.sfx('mltQuake', 0.7); }
      if (F.af === 118) { Effects.spawn('mltShock', { x: F.x, r0: 10, r1: 90, w: 3, rgb: MLT_STONE_RGB, life: 0.3 }); Sound.sfx('mltBead', 0.5); }
    }
    if (F.anim === 'victory' && F.af === 46) { Effects.spawn('mltLens', { p: S.hip.slice(), r: 120, inward: false, flat: 0.4, life: 0.5 }); mltMotes(F.x, -10, 12); mltSpellOf(view, 1); Sound.sfx('mltXSettle', 0.7); }
  },
  'land.monolito'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 700) { Effects.spawn('mltShock', { x: F.x, r0: 10, r1: 70 + v * 0.04, w: 3, rgb: '168,160,146', life: 0.3 }); mltDust(F.x, Math.round(3 + v / 400)); Sound.sfx('mltLand', clamp(v / 2600, 0.25, 0.7)); }
  },
  'jump.monolito'(F, view) { mltMotes(F.x, -6, 5); Effects.spawn('mltShock', { x: F.x, r0: 6, r1: 50, w: 2, rgb: '232,240,252', life: 0.22 }); void view; },
  'dash.monolito'(F) { mltDust(F.x - F.face * 20, 4, 200); Decals.skid && Decals.skid(F.x, 24, F.face); },

  mltPebbleFx(F, view) { const p = mltStoneOf(view); Effects.spawn('ring', { p, r0: 6, r1: 34, w: 2.6, color: MLT_AMA_RGB, life: 0.12 }); },
  mltReturnFx(F, view) { const p = view.S.hB.slice(); Effects.spawn('mltLens', { p, r: 46, inward: true, life: 0.18 }); },
  mltGatherFx(F, view) { const S = view.S, c = mltMix(S.hF, S.hB, 0.5); Effects.spawn('mltLens', { p: c, r: 90, inward: true, life: 0.24 }); mltSpellOf(view, 0.6); },
  mltMillFx(F, view) {
    const p = mltHandOf(view);
    Effects.spawn('mltMills', { x: p[0], y: p[1], face: F.face, life: 0.32 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 7, alpha: 0.25 });
  },
  mltStandSlabFx(F, view) { Effects.spawn('mltStandSlab', { x: F.x + F.face * 74, face: F.face, follow: () => [F.x + F.face * 74, 0], life: 0.5 }); mltChips(F.x + F.face * 74, -6, 2, 300, 6); mltSpellOf(view, 0.8); },
  mltShoveFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 8, alpha: 0.3 }); Camera.shake(5, 0.15); void view; },
  mltSinkFx(F) { mltDust(F.x, 4, 140); },
  mltLiftFx(F, view) { const p = mltHandOf(view); mltMotes(p[0], p[1], 8); Effects.spawn('mltLens', { p, r: 60, inward: false, flat: 0.6, life: 0.24 }); mltSpellOf(view, 0.6); },
  mltCrustFx(F, view) { const p = view.S.kF.slice(); mltChips(p[0], p[1], 1, 160, 4); },
  mltKickArc(F, view) { Effects.spawn('slash', { p: view.S.hip.slice(), r: 90, face: F.face, a0: 70, a1: -60, color: MLT_STONE_RGB, life: 0.14 }); },
  mltSweepFx(F) { Effects.spawn('slash', { p: [F.x, -30], r: 100, face: F.face, a0: 170, a1: 10, color: MLT_STONE_RGB, life: 0.18 }); Effects.spawn('mltPebbles', { x: F.x + F.face * 60, y: -8, n: 7, a0: -30, spread: 0.3, v: 460, dir: F.face, life: 0.5 }); mltDust(F.x + F.face * 70, 5, 240); },
  mltPalmRing(F, view) { const p = mltHandOf(view); Effects.spawn('ring', { p, r0: 10, r1: 60, w: 3, color: MLT_AMA_RGB, life: 0.16 }); },
  mltMoForm(F, view) { const S = view.S; Effects.spawn('mltMo', { follow: () => (view.S ? mltMix(view.S.hF, view.S.hB, 0.5) : [F.x, F.y - 120]), life: 0.5 }); mltSpellOf(view, 0.8); void S; },
  mltMoFx(F) { Effects.spawn('speedlines', { dir: 0, vertical: true, life: 0.2, n: 7, alpha: 0.3 }); },
  // especiais
  mltBeadPick(F, view) { const p = view.S.hB.slice(); Effects.spawn('mltLens', { p, r: 40, inward: true, life: 0.2 }); if (view.extra) view.extra.clack = 1; },
  mltThrowFx(F, view) { const p = view.S.hB.slice(); Effects.spawn('ring', { p, r0: 8, r1: 50, w: 3, color: MLT_AMA_RGB, life: 0.14 }); mltSpellOf(view, 1); },
  mltSpinFx(F, view) { const S = view.S; Effects.spawn('mltLens', { p: mltMix(S.hF, S.hB, 0.5), r: 70, inward: true, life: 0.3 }); mltSpellOf(view, 1); },
  mltWellFx(F, view) { if (mltK4()) Kairos.chroma(0.4, 0.25); mltSpellOf(view, 1.2); Camera.shake(4, 0.15); },
  mltAimFx(F, view) { const p = mltHandOf(view); Effects.spawn('ring', { p, r0: 4, r1: 26, w: 2, color: MLT_AMA_RGB, life: 0.14 }); mltSpellOf(view, 0.6); },
  mltFistFx(F, view) { const p = mltHandOf(view); Effects.spawn('mltLens', { p, r: 70, inward: true, life: 0.2 }); mltSpellOf(view, 1); },
  mltFeatherFx(F, view) { mltMotes(F.x + F.face * 90, -10, 16); Effects.spawn('mltColumnUp', { x: F.x + F.face * 88, life: 0.4 }); mltSpellOf(view, 1); },
  mltOrbitFx(F, view) { mltSpellOf(view, 1.4); Effects.spawn('mltLens', { p: [F.x, F.y - 96], r: 110, inward: false, flat: 0.5, life: 0.3 }); },
  mltCallFx(F, view) { const p = view.S.hB.slice(); Effects.spawn('mltLens', { p: [p[0], p[1] - 30], r: 60, inward: true, life: 0.24 }); mltSpellOf(view, 0.8); },
  mltRainFx(F, view) { mltSpellOf(view, 1); if (mltK4()) Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.1, -0.04], [0.4, 0]] }); },
  mltGrabFx(F, view) { const p = mltHandOf(view); Effects.spawn('mltLens', { p, r: 40, inward: true, life: 0.16 }); },
  mltPressRise(F, view) { Effects.spawn('mltPressSlabs', { x: F.x + F.face * 84, face: F.face, life: 0.55 }); mltSpellOf(view, 1); },
  mltPressFx(F, view) { Camera.shake(8, 0.24); if (mltK4()) Kairos.wave(F.x + F.face * 84, -90, { amp: 16, r: 180, life: 0.25 }); void view; },
  mltLeadFx(F, view) { Effects.spawn('mltLens', { p: view.S.hip.slice(), r: 80, inward: true, life: 0.2 }); Effects.spawn('speedlines', { dir: 0, vertical: true, life: 0.3, n: 8, alpha: 0.3 }); },
  mltLeadLandFx(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 130;
    Effects.spawn('mltShock', { x: F.x, r0: 16, r1: r * 1.6, w: 6, life: 0.34 });
    Effects.spawn('mltShock', { x: F.x, r0: 10, r1: r * 1.1, w: 3, rgb: '168,160,146', life: 0.4 });
    mltDust(F.x, 10, 300); mltChips(F.x, -6, 4, 480, 8); Decals.crack(F.x, 60, 6, 2);
    if (mltK4()) Kairos.wave(F.x, -10, { amp: 16, r: r * 2.2, life: 0.28 });
    Camera.shake(9, 0.24);
  },
  // por direção e aéreos
  mltStepFx(F) { Effects.spawn('mltShock', { x: F.x + F.face * 30, r0: 6, r1: 46, w: 2.4, rgb: '168,160,146', life: 0.2 }); Decals.crack(F.x + F.face * 40, 20, 3, 1); mltDust(F.x + F.face * 30, 3, 140); },
  mltLowFx(F, view) { const p = mltHandOf(view); Effects.spawn('mltPebbles', { x: p[0], y: -10, n: 4, a0: -20, spread: 0.25, v: 300, dir: F.face, life: 0.4 }); },
  mltPullFx(F, view) { const p = view.S.hB.slice(); Effects.spawn('mltLens', { p: [p[0] + F.face * 60, p[1]], r: 90, inward: true, flat: 0.7, life: 0.26 }); Effects.spawn('speedlines', { dir: -F.face, life: 0.18, n: 6, alpha: 0.25 }); mltSpellOf(view, 0.6); },
  mltSoleFx(F, view) { const p = view.S.fF.slice(); Effects.spawn('mltTablet', { x: p[0], y: p[1], face: F.face, life: 0.28 }); },
  mltFloatFx(F, view) { mltMotes(F.x, -8, 8); Effects.spawn('mltShock', { x: F.x, r0: 6, r1: 60, w: 2.4, rgb: '232,240,252', life: 0.24 }); mltSpellOf(view, 0.5); },
  mltMillDrop(F, view) { const p = view.S.hip.slice(); Effects.spawn('mltMills', { x: p[0], y: p[1] + 50, face: F.face, down: true, life: 0.34 }); },
  mltDiveFx(F) { Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 8, alpha: 0.3 }); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // o peso do rival mudou: o rótulo e o som
  mltPeso(e, G) {
    const O = G.M.fighters[e.slot];
    if (e.why === 'queda' || e.why === 'super') return;
    if (e.pol === MLT_LEVE) { mltTag(O.x, O.y - 240, 'LEVE', '#e9f2ff', 22); mltMotes(O.x, O.y - 10, 10); Sound.sfx('mltLight', 0.6, { pitch: 1.2 }); }
    else if (e.pol === MLT_PESADO) { mltTag(O.x, O.y - 240, 'PESADO', '#ff8cc8', 22); Effects.spawn('mltShock', { x: O.x, r0: 50, r1: 10, w: 4, life: 0.3 }); Sound.sfx('mltWeight', 0.6, { pitch: 0.9 }); }
  },
  // a QUEDA: o peso volta de uma vez; a tela inteira pesa
  mltQueda(e, G) {
    const O = G.M.fighters[e.slot], vA = G.views[e.by];
    mltTag(O.x, O.y - 270, 'QUEDA!', '#ff4fa0', 36);
    Effects.spawn('speedlines', { dir: 0, vertical: true, life: 0.35, n: 14, alpha: 0.45 });
    Effects.spawn('mltLens', { p: [O.x, O.y - 90], r: 160, inward: true, life: 0.3 });
    if (mltK4()) { Kairos.grade({ sat: 0.7, tint: [1.08, 0.92, 1.02], contrast: 1.16 }, 0.7, 0.7); Kairos.ramp(0.35, 0.3); Kairos.blur(O.x, O.y - 90, 0.35, 0.25); }
    if (vA && vA.extra) { vA.extra.eye = 50; vA.extra.spell(1); }
    Camera.shake(10, 0.3);
    Sound.sfx('mltQueda', 1);
  },
  // a ordem às lajes: os glifos delas acendem
  mltOrder(e, G) { const v = G.views[e.slot]; if (v && v.extra) v.extra.spell(0.6); Sound.sfx(e.pol === MLT_LEVE ? 'mltLight' : 'mltWeight', 0.35, { pitch: 1.4 }); },
  mltSlab(e, G) {
    if (e.st === 'sobe') { mltChips(e.px, -6, 3, 420, 8); mltDust(e.px, 8, 260); Effects.spawn('mltShock', { x: e.px, r0: 10, r1: 90, w: 4, life: 0.3 }); Decals.crack(e.px, 40, 5, 2); Sound.sfx('mltRip', 0.8); }
    else if (e.st === 'cai') { Sound.sfx('mltWhoosh', 0.5, { pitch: 0.7 }); }
    void G;
  },
  mltSlabLand(e) {
    Effects.spawn('mltShock', { x: e.px, r0: 20, r1: 150, w: 6, life: 0.34 });
    mltDust(e.px, 10, 300); mltChips(e.px, -10, 3, 380, 7); Decals.crack(e.px, 50, 6, 2);
    if (mltK4()) Kairos.wave(e.px, -10, { amp: 12, r: 200, life: 0.24 });
    Camera.shake(7, 0.2);
    Sound.sfx('mltSlabLand', 0.9);
  },
  mltCrumble(e) { mltChips(e.px, -10, 4, 300, 6); mltDust(e.px, 8, 200); Sound.sfx('mltCrumble', 0.6); },
  mltImplode(e) { Effects.spawn('mltLens', { p: [e.px, e.py], r: 200, inward: true, life: 0.3 }); if (mltK4()) Kairos.wave(e.px, e.py, { amp: 26, r: 260, life: 0.3 }); Camera.shake(6, 0.2); Sound.sfx('mltImplode', 0.9); },
  mltSwallow(e) { Effects.spawn('mltLens', { p: [e.px, e.py], r: 50, inward: true, life: 0.2 }); Sound.sfx('mltSwallow', 0.7); },
  mltColumn(e) { if (mltK4()) Kairos.wave(e.px, -120, { amp: 14, r: 160, life: 0.22 }); Sound.sfx('mltWeight', 0.9); },
  mltRockLand(e) { mltChips(e.px, -10, 2, 320, 6); mltDust(e.px, 5, 220); Effects.spawn('mltShock', { x: e.px, r0: 8, r1: 70, w: 3, rgb: '168,160,146', life: 0.24 }); Decals.crack(e.px, 26, 3, 1); Sound.sfx('mltRock', 0.6); },
  mltBeadLand(e) { Effects.spawn('mltLens', { p: [e.px, -10], r: 60, inward: false, flat: 0.3, life: 0.24 }); },
  mltGrab(e, G) { Sound.sfx('mltGrab', 0.6); void G; },
  mltPressSlab(e) { Effects.spawn('mltSlabFly', { x0: e.px, y0: e.py, x1: e.tx, life: 0.22 }); },
});
