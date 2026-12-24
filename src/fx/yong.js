// Yǒng: impactos, efeitos dos golpes e os eventos das peças. Linguagem: CERÂMICA QUE ESTALA (lascas de barro com contorno
// de tinta, o estalo seco em estrela curta), PÓ DA COVA (nuvens cinza-ocre que rolam rente ao chão), BRASA DO FORNO
// (faíscas âmbar só onde o barro abre: rachadura, encaixe vazio, golpe que acende) e o CORDÃO DE SEDA vermelho (risco que
// estica). Nada de sangue: o barro racha. Os combos em fx/yong-combo.js; o supremo em fx/yong-cine.js.
'use strict';

const yngK4 = () => typeof Kairos !== 'undefined';
const YNG_CLAY_ARR = [166, 90, 58], YNG_DUST_ARR = [168, 150, 128], YNG_EMBER_ARR = [255, 179, 71];
const YNG_CLAY_RGB = '208,138,98', YNG_SILK_RGB = '200,40,46', YNG_PIECE_NAME = ['O BRAÇO', 'O BRAÇO', 'A CABEÇA'];
// a lasca de cerâmica do Kairos: um caco curvo de borda irregular
if (yngK4()) Kairos.defineKind('yngShard', T => { const sh = new T.Shape(); sh.moveTo(-1, -0.4); sh.lineTo(0.2, -0.8); sh.lineTo(1, -0.1); sh.lineTo(0.5, 0.7); sh.lineTo(-0.6, 0.5); sh.closePath(); return new T.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false }); });

Object.assign(MVFX_SFX, {
  yngPushFx: ['yngSweep', 0.12], yngPunchFx: ['yngCeramic', 0.25], yngEmberFx: ['yngEmber', 0.4], yngHammerFx: ['yngHeavy', 0.5], yngRushFx: ['yngPlates', 0.5], yngPlateFx: ['yngPlates', 0.6],
  yngUpperFx: ['yngEmber', 0.5], yngBootFx: ['yngBoot', 0.3], yngSweepFx: ['yngSweep', 0.4], yngLaunchFx: ['yngCord', 0.7], yngNeckFx: ['yngJoin', 0.6],
  yngPlateUpFx: ['yngPlates', 0.5], yngCallFx: ['yngStomp', 0.8], yngMarchFx: ['yngStomp', 0.25], yngDustFx: ['yngSweep', 0.2], yngFallFx: ['yngCord', 0.4],
  yngQuakeFx: ['yngStomp', 0.9], yngPalmsFx: ['yngHeavy', 0.6], yngTocoFx: ['yngCeramic', 0.3], yngVaultFx: ['yngCord', 0.6], yngCordFx: ['yngCord', 0.5],
  yngRamFx: ['yngPlates', 0.7], yngHeadbuttFx: ['yngCeramic', 0.5], yngGraveFx: ['yngStomp', 1], yngThrowUpFx: ['yngCord', 0.6], yngDrumFx: ['yngDrum', 0.9],
  yngSpinFx: ['yngSweep', 0.5], yngWheelFx: ['yngBoot', 0.4], yngChariotFx: ['yngChariot', 0.6], yngMuleFx: ['yngBoot', 0.6], yngXCall: ['yngDrum', 1], yngXQuake: ['yngStomp', 1],
});
Object.assign(ELEMENT_SFX, { yngShatter: 'yngShatter', yngHeavy: 'yngHeavy', yngQuake: 'yngStomp', yngRam: 'yngPlates', yngXFinal: 'yngXFinal' });

// ---------- peças de efeito ----------
// a estrela curta de cerâmica: o estalo seco (espinhos de tinta e miolo creme)
FXD.yngCrackStar = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 7, R = (e.r || 34) * (0.6 + 0.6 * Ease.o(Math.min(1, k * 3)));
    ctx.globalAlpha = 1 - k * k;
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + rr() * 0.3, r = i % 2 ? R * (0.35 + rr() * 0.15) : R * (0.8 + rr() * 0.4); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    poly(ctx, pts); ctx.closePath();
    ctx.fillStyle = 'rgba(255,236,206,0.95)'; ctx.fill();
    ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 2; ctx.stroke();
    // as fissuras que saem do centro
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) { const a = rr() * TAU, L = R * (1 + rr() * 0.6); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.6 + 3); ctx.lineTo(x + Math.cos(a + 0.3) * L, y + Math.sin(a + 0.3) * L); ctx.stroke(); }
  },
};
// as lascas de barro: cacos que voam e caem (contorno de tinta)
FXD.yngChips = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 420) * (0.4 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1500 * age * age), sz = (e.size || 5) * (0.6 + rr() * 0.8), rot = rr() * TAU + age * (rr() - 0.5) * 20;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      yngDFill(ctx, [[-sz, -sz * 0.5], [sz * 0.2, -sz], [sz, -sz * 0.1], [sz * 0.4, sz * 0.7], [-sz * 0.7, sz * 0.5]], i % 3 ? '#a65a3a' : '#d08a62', '#1a0f0a', 1.2);
      ctx.restore();
    }
  },
};
// a nuvem de pó da cova: rola rente ao chão
FXD.yngDust = {
  layer: 'back', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8, dir = e.dir || 0;
    for (let i = 0; i < n; i++) {
      const side = dir || (i % 2 ? 1 : -1), x = e.x + side * (rr() * 30 + age * (120 + rr() * (e.speed || 260))), y = (e.y !== undefined ? e.y : -6) - rr() * 26 - age * 30 * rr();
      const r = (e.size || 12) * (0.6 + rr() * 0.6) * (1 + k * 1.4);
      ctx.globalAlpha = (1 - k) * 0.45; ctx.fillStyle = `rgba(${YNG_DUST_ARR.join(',')},1)`;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.75, 0, 0, TAU); ctx.fill();
    }
  },
};
// faíscas de brasa: sobem e apagam
FXD.yngEmbers = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x0, y0] = fxPos(e, env), rr = rng(e.seed), n = e.n || 8;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 120)) * DEG, sp = (e.speed || 240) * (0.4 + rr() * 0.6);
      const x = x0 + Math.cos(a) * sp * age + Math.sin(age * 9 + i) * 4, y = y0 + Math.sin(a) * sp * age - 80 * age * age;
      ctx.globalAlpha = (1 - k) * (0.6 + rr() * 0.4);
      ctx.fillStyle = i % 3 ? 'rgba(255,179,71,1)' : 'rgba(255,236,180,1)'; circle(ctx, x, y, 1.6 + rr() * 1.6); ctx.fill();
    }
    ctx.restore();
  },
};
// o risco vermelho do cordão (lançar, chamar): uma linha que estica do encaixe até a peça e some
FXD.yngCordSnap = {
  layer: 'front', life: 0.25,
  draw(ctx, e, age, env) {
    const k = age / e.life, a = fxPos({ p: e.a, follow: e.fa }, env), b = fxPos({ p: e.b, follow: e.fb }, env);
    if (!a || !b) return;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${YNG_SILK_RGB},1)`; ctx.lineWidth = 3 * (1 - k * 0.5);
    poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,190,0.8)'; ctx.lineWidth = 1; poly(ctx, [a, b]); ctx.stroke();
  },
};
// a rachadura no chão (pisão, cova rasa, o supremo): fissuras escuras com brasa no fundo
FXD.yngGroundCrack = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 5, W = e.w || 120;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, pts = [[e.x, -1]];
      let x = e.x;
      for (let j = 0; j < 4; j++) { x += side * (W / 4) * (0.6 + rr() * 0.6) * Math.min(1, age * 8); pts.push([x, -1 + (rr() - 0.5) * 6]); }
      ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 3.4 - i * 0.4; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgba(255,140,60,${0.7 * (1 - k)})`; ctx.lineWidth = 1.2; poly(ctx, pts); ctx.stroke();
    }
  },
};
// texto no mundo (RACHOU, ARRANCOU O BRAÇO, MOLDOU)
FXD.yngTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#1a0f0a'; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#ffd2a8'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function yngTag(x, y, text, color, size = 22) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'yngTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('yngTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}
function yngChips(x, y, n, dir = -90, speed = 420, size = 5) { Effects.spawn('yngChips', { x, y, n, dir, spread: 170, speed, size, life: 0.75 }); }
function yngDustAt(x, n = 8, dir = 0, y) { Effects.spawn('yngDust', { x, y, n, dir, life: 0.8 }); }

// o arco do golpe: um crescente de pó de barro que segue o caminho do punho ou da bota (miolo terracota, borda de tinta,
// a luz creme por fora) e solta cacos na ponta. a0 → a1 em graus, no lado do golpe (face)
FXD.yngArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 70, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.62 - k * 0.3));
    const W = (e.w || 16) * (1 - k * 0.45), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.12));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    ctx.fillStyle = 'rgba(208,138,98,0.82)'; ctx.fill();
    ctx.strokeStyle = 'rgba(26,15,10,0.85)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,232,200,0.95)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; poly(ctx, outer.slice(5)); ctx.stroke();
    // a ponta solta pó e cacos
    const tip = outer[outer.length - 1], rr = rng(e.seed);
    for (let i = 0; i < 4; i++) {
      const d = (i + 1) * 8 * u, px = tip[0] + Math.cos(end + 1.3) * d * f + (rr() - 0.5) * 6, py = tip[1] + Math.sin(end + 1.3) * d + i * 3;
      ctx.fillStyle = i % 2 ? 'rgba(166,90,58,0.9)' : 'rgba(168,150,128,0.7)'; circle(ctx, px, py, 3.2 - i * 0.5); ctx.fill();
    }
  },
};
// o estalo de um golpe de barro: o clarão (o impacto comum na cor do barro), a estrela de cerâmica, os cacos e o pó
function yngHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (24 + dmg * 0.16) * s, color: YNG_CLAY_RGB, spikeColor: '255,232,200', spikes: 7, dir: dir > 0 ? 0 : 180, spread: 150 });
  Effects.spawn('yngCrackStar', { p: [x, y], r: (28 + dmg * 0.28) * s, n: 6 + big * 2, life: 0.18 + big * 0.04 });
  yngChips(x, y, Math.round(5 + dmg / 11), dir > 0 ? -30 : -150, 400 + dmg * 3, 5 + s);
  Particles.burst(PT.DUST, x, y, 5 + big * 2, { dir: dir > 0 ? 0 : 180, spread: 120, speed: 220, size: 15, life: 0.55, alpha: 0.4, grow: 1.7, drag: 3.5, rgb: YNG_DUST_ARR });
  if (big >= 2) {
    if (yngK4()) { Kairos.impactFrame(2, { ink: [26, 15, 10], paper: [243, 210, 180] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 20, r: 320, life: 0.32 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 6, color: YNG_CLAY_RGB, life: 0.26 });
    Camera.shake(12, 0.3);
  }
}
const yngArcAt = (x, y, dir, r, a0, a1, w, life = 0.22) => Effects.spawn('yngArc', { p: [x, y], r, face: dir, a0, a1, w, life });
Object.assign(FXP.hitTypes, {
  // o punho de barro: o risco curto do soco que entra reto, o estalo de cerâmica e as lascas
  yngClay: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    yngArcAt(x - dir * 46, y + 8, dir, 50, 40, -24, 12 + dmg * 0.08, 0.18);
  },
  // a bota: o arco que sobe de baixo, o pó do chão
  yngKick: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    yngArcAt(x - dir * 58, y - 6, dir, 62, 80, -30, 15 + dmg * 0.08);
    yngDustAt(x, 5, dir, -4);
    if (dmg >= 50) Camera.shake(3, 0.12);
  },
  // o martelo do oleiro: o arco que desce de cima, brasa e o tranco na câmera
  yngHeavy: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.3 + big * 0.25, big);
    yngArcAt(x - dir * 40, y + 30, dir, 78, -130, 20, 22 + dmg * 0.06, 0.26);
    Camera.shake(4 + big * 2, 0.16);
    Effects.spawn('yngEmbers', { p: [x, y], n: 10, dir: dir > 0 ? -40 : -140, spread: 120, speed: 300, life: 0.5 });
    if (yngK4() && big) { Kairos.light(x, y, YNG_EMBER_ARR, 220, 0.2, 0.5); Kairos.debris('yngShard', x, y, 3 + big, { speed: 560, size: 8, spread: 180, color: 0xa65a3a, life: 1.1 }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // as placas batem: estalo largo e o pó
  yngPlate: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 140, w: 6, squash: 0.7, color: YNG_CLAY_RGB, life: 0.24 });
    Effects.spawn('speedlines', { dir, life: 0.14, n: 5, alpha: 0.22 });
    yngDustAt(x, 8, dir, -6);
    Camera.shake(4 + big * 2, 0.16);
  },
  // o gancho do forno: o arco que sobe, a brasa que sai pelo punho
  yngUp: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big);
    yngArcAt(x - dir * 30, y + 40, dir, 70, 110, -70, 18 + dmg * 0.06, 0.24);
    Camera.shake(3 + big * 2, 0.14);
    Effects.spawn('yngEmbers', { p: [x, y], n: 14, dir: -90, spread: 60, speed: 420, life: 0.6 });
    if (yngK4()) { Kairos.wave(x, y, { amp: 18, r: 280, life: 0.3 }); Kairos.light(x, y, YNG_EMBER_ARR, 240, 0.25, 0.6); }
  },
  // a peça que acerta voando: estala, lasca e solta brasa
  yngShatter: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big);
    Effects.spawn('yngEmbers', { p: [x, y], n: 8, dir: dir > 0 ? -30 : -150, spread: 140, speed: 260, life: 0.5 });
    if (yngK4()) Kairos.debris('yngShard', x, y, 3, { speed: 480, size: 7, spread: 200, color: 0xd08a62, life: 1 });
  },
  // a cabeça rolante: pó rente e a pancada oca
  yngRoll: (x, y, dir, big, dmg) => { yngHitCore(x, y, dir, dmg, 1, big); yngDustAt(x, 8, dir, -4); },
  // a volta pelo cordão: o risco vermelho atravessa e a brasa estoura
  yngCall: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.2, big);
    Effects.spawn('yngCordStreak', { p: [x, y], dir, life: 0.25 });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 110, w: 4, color: YNG_SILK_RGB, life: 0.22 });
    Effects.spawn('yngEmbers', { p: [x, y], n: 10, dir: dir > 0 ? 0 : 180, spread: 90, speed: 360, life: 0.45 });
  },
  yngStomp: (x, y, dir, big, dmg) => { yngHitCore(x, y, dir, dmg, 1, big); Effects.spawn('yngGroundCrack', { x, n: 4, w: 100, life: 1 }); yngDustAt(x, 8, 0); },
  yngQuake: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.4, big);
    Effects.spawn('yngGroundCrack', { x, n: 6, w: 180, life: 1.6 }); yngDustAt(x, 14, 0); Camera.shake(10, 0.3);
    if (yngK4()) Kairos.debris('rock', x, -6, 5, { speed: 520, size: 8, spread: 140, dir: -90, life: 1.2 });
  },
  yngPalmBurst: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.5, big);
    Effects.spawn('yngDust', { x: x - dir * 20, y: y + 30, n: 16, dir, speed: 520, size: 18, life: 0.9 });
  },
  yngRam: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.5, big);
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 200, w: 8, squash: 0.6, color: YNG_CLAY_RGB, life: 0.3 });
    yngDustAt(x, 12, dir, -6);
  },
});
// o risco de cordão que atravessa o rival na volta
FXD.yngCordStreak = {
  layer: 'front', life: 0.25,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), d = e.dir || 1;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const L = 140 * (1 - k * 0.4), oy = (i - 1) * 10;
      ctx.strokeStyle = i === 1 ? 'rgba(255,214,190,0.9)' : `rgba(${YNG_SILK_RGB},0.9)`; ctx.lineWidth = i === 1 ? 1.4 : 2.6;
      poly(ctx, [[x - d * L * (0.2 + k), y + oy], [x + d * L * (0.6 - k * 0.3), y + oy * 0.6]]); ctx.stroke();
    }
  },
};

// ---------- eventos das peças ----------
const yngViewOf = (G, slot) => G.views && G.views[slot];
const yngSockOf = (view, pc) => (view && view.S ? (pc === YNG_PC_H ? view.S.neck : view.S.sh).slice() : null);
Object.assign(FXP.events, {
  // lançou: o cordão estala do encaixe e a brasa do encaixe cospe faíscas
  yngLaunch(e, G) {
    const v = yngViewOf(G, e.slot), s = yngSockOf(v, e.pc);
    if (e.kind === YNG_K_TORN) return;
    if (s) Effects.spawn('yngEmbers', { p: s, n: 8, dir: (e.pvx || 0) > 0 ? -20 : -160, spread: 100, speed: 260, life: 0.45 });
    Sound.sfx('yngCord', 0.6, { pitch: 1.1 });
  },
  // a peça parou no chão: o baque e o pó
  yngRest(e) { yngDustAt(e.px, 6, 0); Sound.sfx('yngRest', e.pc === YNG_PC_H ? 0.6 : 0.45, { pitch: e.pc === YNG_PC_H ? 0.8 : 1 }); },
  yngStrike(e) { if (e.behind && e.r === 'hit') yngTag(e.px, e.py - 70, 'PELAS COSTAS', '#ffb347', 22); },
  // o Chamado: o pé bate, o chão racha e os cordões esticam
  yngCall(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('yngGroundCrack', { x: F.x, n: 4, w: 90, life: 1 });
    Sound.sfx('yngCord', 0.9, { pitch: 0.8 });
    if (e.between) yngTag(F.x, F.y - 230, 'CHAMADO DO BARRO', '#ffd2a8', 22);
  },
  // encaixou: o pino de bronze tilinta e a brasa fecha
  yngJoin(e, G) {
    const v = yngViewOf(G, e.slot), s = yngSockOf(v, e.pc);
    if (s) { Effects.spawn('ring', { p: s, r0: 22, r1: 4, w: 3, color: '217,181,106', life: 0.18 }); Effects.spawn('yngEmbers', { p: s, n: 5, speed: 160, life: 0.35 }); }
    Sound.sfx('yngJoin', 0.7);
  },
  yngHome(e) { if (e.why === 'pick') Sound.sfx('yngJoin', 0.4, { pitch: 0.9 }); },
  // o rival chutou a peça caída
  yngKicked(e) { yngDustAt(e.px, 6, 0); Sound.sfx('yngHeadRoll', 0.6); },
  yngKickOwn(e) { yngDustAt(e.px, 6, 0); Sound.sfx('yngBoot', 0.6); yngTag(e.px, e.py - 60, 'CHUTOU A PEÇA', '#ffd2a8', 18); },
  // rebatida pelo giro do rival: lascas para trás e o estalo da cerâmica (o brilho do reflexo é do evento comum)
  yngReflected(e) { yngChips(e.px, e.py, 6, e.dir > 0 ? -150 : -30, 360); Sound.sfx('yngCeramic', 0.7, { pitch: 1.2 }); yngTag(e.px, e.py - 60, 'REBATIDA', '#ffd2a8', 18); },
  // engolida (a órbita ou o poço do rival levou a força dela): um sopro de pó e a peça cai mansa
  yngEaten(e) { yngDustAt(e.px, 5, 0); yngChips(e.px, e.py, 4, -90, 200); Sound.sfx('yngRest', 0.5, { pitch: 0.7 }); },
  // rachou: estalo e as lascas
  yngCrack(e, G) {
    yngChips(e.px, e.py, 4 + e.lv * 2, -90, 300);
    Sound.sfx('yngCrack', 0.5 + e.lv * 0.15);
    if (e.lv >= 3) { const F = G.M.fighters[e.slot]; yngTag(F.x, F.y - 220, 'RACHADO', '#ff9a5a', 20); }
  },
  // arrancou: a peça voa com lascas, brasa e o estalo grande
  yngTear(e, G) {
    const v = yngViewOf(G, e.slot), s = yngSockOf(v, e.pc), F = G.M.fighters[e.slot];
    if (s) { yngChips(s[0], s[1], 14, e.dir > 0 ? -30 : -150, 520, 6); Effects.spawn('yngEmbers', { p: s, n: 16, spread: 180, speed: 380, life: 0.7 }); }
    Sound.sfx('yngTear', 1);
    yngTag(F.x, F.y - 240, 'ARRANCOU ' + YNG_PIECE_NAME[e.pc], '#ff9a5a', 24);
    if (yngK4() && s) Kairos.debris('yngShard', s[0], s[1], 6, { speed: 600, size: 7, spread: 220, color: 0xa65a3a, life: 1.2 });
  },
  // moldou: o barro molhado assenta nas rachaduras
  yngMold(e, G) {
    const F = G.M.fighters[e.slot];
    Particles.burst(PT.DUST, F.x + F.face * 40, -8, 6, { dir: -90, spread: 90, speed: 120, size: 10, life: 0.5, alpha: 0.4, grow: 1.4, drag: 3, rgb: [110, 70, 50] });
    Sound.sfx('yngMold', 0.8);
    if (e.n) yngTag(F.x, F.y - 200, 'MOLDOU', '#cfe6c8', 20);
  },
  yngArmorHold(e, G) { const F = G.M.fighters[e.slot]; Effects.spawn('ring', { p: [F.x + F.face * 40, F.y - 110], r0: 30, r1: 90, w: 6, color: YNG_CLAY_RGB, life: 0.25 }); Sound.sfx('yngPlates', 1); },
});

// ---------- movimento e golpes ----------
function yngHandOf(view, pc) { const S = view && view.S; if (!S) return [0, -100]; return (pc === YNG_PC_B ? S.hB : S.hF).slice(); }
// pó das peças que quicam (a física da simulação: o baque quando a velocidade vertical vira)
function yngPieceBounceFx(F, view) {
  if (!F.yngW || !F.yngS) return;
  const st = F.yngW, P = view.yngFxPrev || (view.yngFxPrev = [0, 0, 0]);
  for (let pc = 0; pc < 3; pc++) {
    if (F.yngS[pc] === YNG_ON) { P[pc] = 0; continue; }
    const b = pc === YNG_PC_H ? 6 : pc * 3 + 1, k = MG_H_SIZE + b * MG_BS, vy = st[k + MG_B_VY], y = st[k + MG_B_Y];
    if (P[pc] > 280 && vy < 0 && y > -40) { yngDustAt(st[k + MG_B_X], 4, 0); Sound.sfx('yngRest', clamp(P[pc] / 1600, 0.15, 0.6), { pitch: pc === YNG_PC_H ? 0.8 : 1.1 }); }
    P[pc] = vy;
  }
}
Object.assign(FXP.moves, {
  'frame.yong'(F, view) {
    if (!view || !view.S) return;
    yngPieceBounceFx(F, view);
    const ex = view.extra, t = ex ? ex.t : 0;
    // a cabeça rolando levanta pó
    if (F.yngS && F.yngS[YNG_PC_H] === YNG_FLY && F.yngW && t % 4 === 0) {
      const k = MG_H_SIZE + 6 * MG_BS, st = F.yngW;
      if (st[k + MG_B_Y] > -40 && Math.abs(st[k + MG_B_VX]) > 200) Particles.burst(PT.DUST, st[k + MG_B_X], -4, 2, { dir: -90, spread: 120, speed: 80, size: 9, life: 0.4, alpha: 0.35, grow: 1.4, drag: 3, rgb: YNG_DUST_ARR });
    }
    // correndo: o pó cai do barro a cada passada
    if (F.st === 'run' && t % 9 === 0) Particles.burst(PT.DUST, F.x - F.face * 20, -6, 2, { dir: -90, spread: 80, speed: 60, size: 8, life: 0.45, alpha: 0.3, grow: 1.3, drag: 3, rgb: YNG_DUST_ARR });
    // a entrada: a estátua solta o pó e a brasa acende
    if (F.anim === 'intro' && (F.af === 40 || F.af === 64 || F.af === 90)) { yngDustAt(F.x, 10, 0); Effects.spawn('yngEmbers', { p: view.S.neck.slice(), n: 8, life: 0.5 }); Sound.sfx(F.af === 64 ? 'yngCrack' : 'yngStomp', 0.6); }
  },
  'land.yong'(F, view, e) { if ((e && e.v) > 600) { yngDustAt(F.x, 8, 0); if (view.extra) view.extra.land(e.v); Sound.sfx('yngStomp', clamp(e.v / 2600, 0.2, 0.6)); } },
  'jump.yong'(F) { yngDustAt(F.x, 6, 0); },
  'dash.yong'(F) { yngDustAt(F.x - F.face * 20, 6, -F.face); },
  // o preparo: o pé de trás empurra o chão (o peso passa para a frente) e o pó sai para trás
  yngPushFx(F, view) { const p = view.S.fB; Particles.burst(PT.DUST, p[0], -4, 4, { dir: F.face > 0 ? 180 : 0, spread: 50, speed: 150, size: 10, life: 0.4, alpha: 0.35, grow: 1.4, drag: 3.5, rgb: YNG_DUST_ARR }); if (view.extra) view.extra.rattle = Math.max(view.extra.rattle, 0.4); },
  yngPunchFx(F, view) { const h = yngHandOf(view, F.mv && /^L2|LF2|LB|LD2|LU$/.test(F.mv) ? YNG_PC_B : YNG_PC_F); Particles.burst(PT.DUST, h[0], h[1], 3, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 160, size: 8, life: 0.3, alpha: 0.3, grow: 1.3, drag: 4, rgb: YNG_DUST_ARR }); },
  yngEmberFx(F, view) { Effects.spawn('yngEmbers', { p: view.S.sh.slice(), n: 8, speed: 200, life: 0.45 }); },
  yngHammerFx(F) { Effects.spawn('yngGroundCrack', { x: F.x + F.face * 80, n: 3, w: 70, life: 0.8 }); yngDustAt(F.x + F.face * 80, 8, 0); },
  yngRushFx(F) { yngDustAt(F.x - F.face * 30, 10, -F.face); Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 6, alpha: 0.25 }); },
  yngPlateFx(F) { Effects.spawn('ring', { p: [F.x + F.face * 50, F.y - 110], r0: 16, r1: 100, w: 5, squash: 0.6, color: YNG_CLAY_RGB, life: 0.2 }); },
  yngPlateUpFx(F, view) { if (view.extra) view.extra.rattle = 1.2; },
  yngUpperFx(F, view) { const h = yngHandOf(view, YNG_PC_F); Effects.spawn('yngEmbers', { p: h, n: 12, dir: -90, spread: 50, speed: 360, life: 0.5 }); },
  yngBootFx(F, view) { const p = view.S.fF.slice(); Particles.burst(PT.DUST, p[0], p[1], 3, { dir: F.face > 0 ? 0 : 180, spread: 70, speed: 180, size: 9, life: 0.35, alpha: 0.3, grow: 1.3, drag: 4, rgb: YNG_DUST_ARR }); },
  yngSweepFx(F) { yngDustAt(F.x + F.face * 50, 10, F.face); },
  yngMarchFx(F) { yngDustAt(F.x, 4, 0); },
  yngDustFx(F) { yngDustAt(F.x + F.face * 40, 6, F.face); },
  yngLaunchFx(F, view) { Effects.spawn('yngEmbers', { p: view.S.sh.slice(), n: 10, dir: F.face > 0 ? -20 : -160, spread: 80, speed: 320, life: 0.45 }); if (view.extra) view.extra.rattle = 0.8; },
  yngThrowFx(F, view) { Effects.spawn('yngCordSnap', { a: view.S.sh.slice(), b: [view.S.sh[0] + F.face * 120, view.S.sh[1] - 20], life: 0.18 }); },
  yngNeckFx(F, view) { Effects.spawn('yngEmbers', { p: view.S.neck.slice(), n: 10, speed: 220, life: 0.5 }); },
  yngCallFx(F) { Effects.spawn('yngGroundCrack', { x: F.x, n: 4, w: 90, life: 1 }); yngDustAt(F.x, 10, 0); Camera.shake(5, 0.15); },
  yngFallFx(F) { Effects.spawn('speedlines', { dir: 1, life: 0.2, n: 5, alpha: 0.2 }); },
  yngQuakeFx(F) { Effects.spawn('yngGroundCrack', { x: F.x, n: 6, w: 160, life: 1.4 }); yngDustAt(F.x, 16, 0); Camera.shake(9, 0.3); if (yngK4()) Kairos.wave(F.x, -20, { amp: 16, r: 260, life: 0.3 }); },
  yngPalmsFx(F, view) { Effects.spawn('yngEmbers', { p: yngHandOf(view, YNG_PC_F), n: 12, dir: F.face > 0 ? 0 : 180, spread: 70, speed: 400, life: 0.45 }); },
});
