// Vívia: impactos, efeitos dos golpes e os projéteis. Linguagem: FOLHA QUE CORTA (o arco do golpe é uma fita verde com
// contorno de tinta que se desfaz em folhas soltas; a estrela do impacto é uma roseta de lâminas de folha), SEIVA QUE
// ACENDE (o brilho verde-limão de quem conecta), PÉTALA QUE ABRE (o golpe que lança desabrocha uma flor de cinco pétalas),
// CASCA QUE ESTALA (lascas marrons nos golpes pesados) e TERRA FOFA (torrões e pó ocre rente ao chão). As estações dão
// cor às folhas soltas. Nada de sangue: a folha rasga. O jardim e as vinhas em fx/vivia-extra.js; os combos em
// fx/vivia-combo.js; o supremo em fx/vivia-cine.js.
'use strict';

const vivK4 = () => typeof Kairos !== 'undefined';
// as paletas das folhas soltas: 0 verão, 1 outono, 2 pétalas da primavera, 3 inverno
const VIV_FX_PAL = [
  ['#7bc86c', '#b6ea8a', '#3f7a3a', '#47693c'],
  ['#d9a441', '#b5573b', '#9a6a22', '#e8c069'],
  ['#f6c6d6', '#d97aa0', '#fbe3ec', '#e9f9b6'],
  ['#d8e2dc', '#eef6f2', '#8d9a92', '#b9c8c0'],
];
const VIV_SAP_ARR = [200, 255, 122], VIV_SOIL_ARR = [132, 100, 66], VIV_GOLD_ARR = [255, 222, 120];
const VIV_SAP = '200,255,122', VIV_BUD = '233,249,182', VIV_PETAL = '246,198,214', VIV_SUN = '255,236,170';
const VIV_BARK_COLS = ['#5a3f2a', '#7c5a3c', '#3a281a'], VIV_SOIL_COLS = ['#6b4a2c', '#8a6440', '#4a3220'];
if (vivK4()) Kairos.defineKind('vivLeaf3', T => { const sh = new T.Shape(); sh.moveTo(0, -1); sh.quadraticCurveTo(0.7, -0.2, 0, 1); sh.quadraticCurveTo(-0.7, -0.2, 0, -1); return new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }); });

Object.assign(MVFX_SFX, {
  vivPalmFx: ['vivRustle', 0.18], vivBarkFx: ['vivWood', 0.35], vivShoveFx: ['vivBreath', 0.5], vivBranchFx: ['vivSnap', 0.45], vivBloomFx: ['vivKalimba', 0.5],
  vivKickFx: ['vivRustle', 0.25], vivSweepFx: ['vivRustle', 0.35], vivHairFx: ['vivWhip', 0.3], vivDiveFx: ['vivBreath', 0.5], vivSeedFx: ['vivSeed', 0.4],
  vivSowFx: ['vivPop', 0.6], vivSpringFx: ['vivSprout', 0.6], vivTrunkFx: ['vivRoot', 0.8], vivShellFx: ['vivBarkCrack', 0.5], vivSapFx: ['vivRain', 0.7],
  vivPollenFx: ['vivPollen', 0.7], vivXCall: ['vivBell', 0.9], vivXBloom: ['vivKalimba', 1],
});
Object.assign(ELEMENT_SFX, { vivBark: 'vivWood', vivBloom: 'vivKalimba', vivRoot: 'vivRoot', vivVine: 'vivSnap', vivManha: 'vivSun' });

// ---------- peças de efeito ----------
// uma pétala: gota larga com o entalhe na ponta (de 0 até L, no eixo x)
function vivFxPetal(ctx, L, fill, ink = 1.4) {
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.bezierCurveTo(L * 0.3, -L * 0.44, L * 0.95, -L * 0.38, L, -L * 0.07);
  ctx.lineTo(L * 0.88, 0); ctx.lineTo(L, L * 0.07);
  ctx.bezierCurveTo(L * 0.95, L * 0.38, L * 0.3, L * 0.44, 0, 0);
  ctx.fillStyle = fill; ctx.fill();
  if (ink) { ctx.strokeStyle = VIV_INK; ctx.lineWidth = ink; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// folhas (ou pétalas) soltas: saem com arrasto, caem devagar balançando e girando
FXD.vivLeaves = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x0, y0] = fxPos(e, env), rr = rng(e.seed), n = e.n || 8, pal = VIV_FX_PAL[e.pal || 0];
    const d0 = (1 - Math.exp(-3.4 * age)) / 3.4;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 300) * (0.35 + rr() * 0.65);
      const sw = 2.5 + rr() * 3, fall = 70 + rr() * 60, sz = (e.size || 9) * (0.7 + rr() * 0.6), r0 = rr() * TAU, spin = (rr() - 0.5) * 10;
      const x = x0 + Math.cos(a) * sp * d0 + Math.sin(age * sw + i) * 12 * Math.min(1, age * 2);
      const y = Math.min(-3, y0 + Math.sin(a) * sp * d0 + fall * age * age + (e.rise || 0) * age);
      const rot = r0 + age * spin + Math.sin(age * sw + i) * 0.6, col = pal[i % pal.length];
      if (e.petal) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); vivFxPetal(ctx, sz, col, 0.9); ctx.restore(); }
      else vivDLeaf(ctx, [x, y], rot, sz, sz * 0.36, col, sz / 10, sz > 8);
    }
  },
};
const vivLeavesAt = (x, y, n, dir, speed, pal, o) => Effects.spawn('vivLeaves', Object.assign({ p: [x, y], n, dir, spread: 150, speed, pal, size: 9, life: 1.1 }, o));
// a roseta do impacto: lâminas de folha que abrem do ponto e o miolo de seiva
FXD.vivRosette = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 7, R = (e.r || 30) * (0.5 + 0.8 * Ease.o(Math.min(1, k * 3)));
    const base = (e.dir || 0) * DEG;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = i % 2 ? base + (rr() - 0.5) * (e.spread || 150) * DEG : (i / n) * TAU + rr() * 0.4, L = R * (0.7 + rr() * 0.6), off = R * 0.3 * k;
      vivDLeaf(ctx, [x + Math.cos(a) * off, y + Math.sin(a) * off], a, L, L * 0.17 * (1 - k * 0.5), i % 3 ? '#e9f9b6' : '#b6ea8a', 1, false);
    }
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 0.75);
    g.addColorStop(0, `rgba(244,255,220,${0.95 * (1 - k)})`); g.addColorStop(1, `rgba(${VIV_SAP},0)`);
    ctx.fillStyle = g; circle(ctx, x, y, R * 0.75); ctx.fill();
  },
};
// o arco do golpe: uma fita de folha que segue o caminho da mão ou do pé (miolo verde, borda de tinta, o fio de seiva por
// fora) e solta folhinhas na ponta. a0 → a1 em graus, no lado do golpe (face)
FXD.vivArc = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 70, f = e.face || 1, pal = VIV_FX_PAL[e.pal || 0];
    const a0 = (e.a0 !== undefined ? e.a0 : -70) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 60) * DEG, u = Ease.o(Math.min(1, k * 2.6));
    const end = lerp(a0, a1, u), start = lerp(a0, a1, Math.max(0, u - 0.6 - k * 0.3));
    const W = (e.w || 14) * (1 - k * 0.45), inner = [], outer = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14, a = lerp(start, end, v), w = W * Math.sin(Math.PI * Math.min(1, v * 1.12));
      inner.push([x + Math.cos(a) * (R - w / 2) * f, y + Math.sin(a) * (R - w / 2)]);
      outer.push([x + Math.cos(a) * (R + w / 2) * f, y + Math.sin(a) * (R + w / 2)]);
    }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inner.concat(outer.slice().reverse())); ctx.closePath();
    const g = ctx.createLinearGradient(inner[0][0], inner[0][1], outer[14][0], outer[14][1]);
    g.addColorStop(0, pal[2]); g.addColorStop(1, pal[0]);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(15,20,12,0.85)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = `rgba(${VIV_BUD},0.95)`; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, outer.slice(5)); ctx.stroke();
    // as nervuras: riscos curtos do miolo para fora, como numa folha de verdade
    ctx.strokeStyle = 'rgba(15,20,12,0.35)'; ctx.lineWidth = 0.9;
    for (let i = 4; i < 14; i += 3) { const m = [(inner[i][0] + outer[i][0]) / 2, (inner[i][1] + outer[i][1]) / 2]; poly(ctx, [m, outer[i + 1]]); ctx.stroke(); }
    const tip = outer[14], rr = rng(e.seed);
    for (let i = 0; i < 3; i++) {
      const d = (i + 1) * 9 * u, a = end + 1.4 + (rr() - 0.5) * 0.6;
      vivDLeaf(ctx, [tip[0] + Math.cos(a) * d * f, tip[1] + Math.sin(a) * d + i * 3], a + i, 7 - i, 2.6 - i * 0.5, pal[i % 4], 0.8, false);
    }
  },
};
const vivArcAt = (x, y, dir, r, a0, a1, w, life = 0.22, pal = 0) => Effects.spawn('vivArc', { p: [x, y], r, face: dir, a0, a1, w, life, pal });
// a flor que desabrocha: cinco pétalas abrem do miolo de pólen, depois se soltam e caem
FXD.vivBloom = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 40, n = e.n || 5, pal = VIV_FX_PAL[e.pal !== undefined ? e.pal : 2];
    const open = Ease.o(Math.min(1, k * 3.2)), fall = Math.max(0, (k - 0.42) / 0.58), rot = (e.rot || 0) + k * 0.7;
    vivDGlow(ctx, [x, y], R * 1.9, 0.9 * (1 - k), e.glow || VIV_SUN);
    ctx.globalAlpha = 1 - fall * fall;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * TAU, d = R * 0.3 * open + R * 1.3 * fall * fall, L = R * (0.35 + 0.65 * open);
      const g = ctx.createLinearGradient(0, 0, L, 0);
      g.addColorStop(0, pal[1]); g.addColorStop(0.45, pal[0]); g.addColorStop(1, pal[2]);
      ctx.save(); ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d + 70 * fall * fall); ctx.rotate(a + fall * (i % 2 ? 1.3 : -1.3));
      vivFxPetal(ctx, L, g, 1.6);
      ctx.strokeStyle = 'rgba(15,20,12,0.3)'; ctx.lineWidth = 0.9; poly(ctx, [[L * 0.14, 0], [L * 0.7, 0]]); ctx.stroke();
      ctx.restore();
    }
    if (fall < 0.7) {
      const rc = R * 0.26 * open * (1 - fall);
      ctx.fillStyle = '#e8c069'; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.4; circle(ctx, x, y, rc); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9a6a22';
      for (let i = 0; i < 7; i++) { const a = i * 2.4 + rot; circle(ctx, x + Math.cos(a) * rc * 0.55, y + Math.sin(a) * rc * 0.55, rc * 0.12); ctx.fill(); }
    }
  },
};
// lascas de casca ou torrões de terra: voam e caem (contorno de tinta)
FXD.vivChips = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 8, cols = e.soil ? VIV_SOIL_COLS : VIV_BARK_COLS;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 160)) * DEG, sp = (e.speed || 400) * (0.4 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1500 * age * age), sz = (e.size || 5) * (0.6 + rr() * 0.8);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rr() * TAU + age * (rr() - 0.5) * 18);
      if (e.soil) vivDFill(ctx, [[-sz, -sz * 0.3], [-sz * 0.3, -sz * 0.9], [sz * 0.7, -sz * 0.6], [sz, sz * 0.2], [0, sz * 0.8], [-sz * 0.8, sz * 0.5]], cols[i % 3], VIV_INK, 1);
      else vivDFill(ctx, [[-sz * 1.3, -sz * 0.3], [sz * 1.2, -sz * 0.45], [sz * 1.1, sz * 0.3], [-sz * 1.2, sz * 0.4]], cols[i % 3], VIV_INK, 1.1);
      ctx.restore();
    }
  },
};
const vivChipsAt = (x, y, n, dir, speed, size, soil) => Effects.spawn('vivChips', { x, y, n, dir, spread: 160, speed, size, soil, life: 0.75 });
const vivSoilAt = (x, n, dir = 0) => {
  vivChipsAt(x, -4, n, -90 + dir * 30, 320, 4, true);
  Particles.burst(PT.DUST, x, -4, n, { dir: -90 + dir * 40, spread: 120, speed: 160, size: 11, flat: 0.3, life: 0.6, alpha: 0.38, grow: 1.6, drag: 3.2, rgb: VIV_SOIL_ARR });
};
// raízes que rompem o chão: cones curvos de casca com as radículas, sobem rápido e afundam
FXD.vivRoots = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 4, H = e.h || 90;
    const up = k < 0.22 ? Ease.o(k / 0.22) : k < 0.6 ? 1 : 1 - Ease.i((k - 0.6) / 0.4);
    for (let i = 0; i < n; i++) {
      const x0 = e.x + (i - (n - 1) / 2) * (e.w || 24) + (rr() - 0.5) * 10, lean = (rr() - 0.5) * 0.5 + (e.dir || 0) * 0.4;
      const h = H * (0.6 + rr() * 0.5) * up, r0 = (e.r || 13) * (0.8 + rr() * 0.4), wig = rr() * 6;
      if (h < 4) continue;
      const pts = [];
      for (let j = 0; j <= 6; j++) { const u = j / 6; pts.push([x0 + lean * h * u + Math.sin(u * 3.2 + wig) * 7 * u, 2 - h * u]); }
      const st = vivDStrip(pts, u => r0 * (1 - u * 0.9));
      vivDFill(ctx, st.outline, '#5a3f2a', VIV_INK, 2);
      ctx.strokeStyle = 'rgba(124,90,60,0.95)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; poly(ctx, st.L.slice(1, -1)); ctx.stroke();
      ctx.strokeStyle = 'rgba(15,20,12,0.45)'; ctx.lineWidth = 1;
      for (let j = 1; j < 5; j++) { const m = pts[j], s = j % 2 ? 1 : -1; poly(ctx, [m, [m[0] + s * r0 * 0.9, m[1] - r0 * 0.5], [m[0] + s * r0 * 1.4, m[1] - r0 * 0.3]]); ctx.stroke(); }
    }
    // o monte de terra revolvida na base
    ctx.globalAlpha = up;
    ctx.fillStyle = '#4a3220'; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(e.x, 0, (n * (e.w || 24)) * 0.62 + 12, 9 * up, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  },
};
const vivRootsAt = (x, n, h, dir, life = 0.55, w = 24) => Effects.spawn('vivRoots', { x, n, h, dir, w, life });
// nuvem de pólen: pontinhos dourados que sobem e brilham
FXD.vivPollenCloud = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x0, y0] = fxPos(e, env), rr = rng(e.seed), n = e.n || 14;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, r = (e.r || 40) * Math.sqrt(rr()) * (0.6 + Ease.o(Math.min(1, k * 2)) * 0.8), tw = 0.5 + 0.5 * Math.sin(age * 9 + i * 1.7);
      const x = x0 + Math.cos(a) * r + Math.sin(age * 2 + i) * 6, y = y0 + Math.sin(a) * r * 0.7 - age * (20 + rr() * 30);
      ctx.globalAlpha = (1 - k) * (0.4 + 0.6 * tw);
      ctx.fillStyle = i % 3 ? 'rgba(255,222,120,1)' : 'rgba(255,248,210,1)'; circle(ctx, x, y, 1.4 + rr() * 1.8); ctx.fill();
    }
    ctx.restore();
  },
};
// texto no mundo (BROTOU, ÁRVORE, ENLAÇOU)
FXD.vivTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = VIV_INK; ctx.strokeText(e.text, x, y - k * 22);
    ctx.fillStyle = e.color || '#c8ff7a'; ctx.fillText(e.text, x, y - k * 22);
  },
};
function vivTag(x, y, text, color, size = 22) {
  if (typeof Effects === 'undefined') return;
  const now = Effects.time, near = Effects.list.filter(e => e.type === 'vivTag' && now - e.t0 < 0.5 && Math.abs(e.p[0] - x) < 200);
  if (near.some(e => e.text === text)) return;
  Effects.spawn('vivTag', { p: [x, y - near.length * 24], text, color, size, life: 1 });
}

// ---------- impactos ----------
function vivHitCore(x, y, dir, dmg, s, big, pal = 0) {
  Effects.spawn('impact', { p: [x, y], size: (22 + dmg * 0.15) * s, color: VIV_SAP, spikeColor: VIV_BUD, spikes: 6, dir: dir > 0 ? 0 : 180, spread: 140 });
  Effects.spawn('vivRosette', { p: [x, y], r: (26 + dmg * 0.25) * s, n: 6 + big * 2, dir: dir > 0 ? 0 : 180, spread: 170, life: 0.2 + big * 0.04 });
  vivLeavesAt(x, y, Math.round(3 + dmg / 12), dir > 0 ? -35 : -145, 320 + dmg * 3, pal);
  Particles.burst(PT.GLOW, x, y, 4 + big * 3, { dir: dir > 0 ? 0 : 180, spread: 140, speed: 260, size: 5, life: 0.4, alpha: 0.8, drag: 3, rgb: VIV_SAP_ARR });
  if (big >= 2) {
    if (vivK4()) { Kairos.impactFrame(2, { ink: [15, 20, 12], paper: [233, 249, 182] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 18, r: 300, life: 0.3 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 160, w: 6, color: VIV_SAP, life: 0.26 });
    Camera.shake(11, 0.28);
  }
}
Object.assign(FXP.hitTypes, {
  // a palma aberta: a roseta, a fita curta e as folhas que saem do ponto
  vivLeaf: (x, y, dir, big, dmg) => {
    vivHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    vivArcAt(x - dir * 44, y + 6, dir, 48, 36, -26, 11 + dmg * 0.08, 0.18);
  },
  // a palma de casca (os golpes pesados): o arco que desce, as lascas e o tranco
  vivBark: (x, y, dir, big, dmg) => {
    vivHitCore(x, y, dir, dmg, 1.2 + big * 0.2, big);
    vivArcAt(x - dir * 40, y + 28, dir, 74, -120, 24, 20 + dmg * 0.06, 0.26);
    vivChipsAt(x, y, Math.round(5 + dmg / 10), dir > 0 ? -30 : -150, 440 + dmg * 3, 5);
    Camera.shake(4 + big * 2, 0.16);
    if (vivK4() && big) Kairos.debris('vivLeaf3', x, y, 4 + big * 2, { speed: 520, size: 7, spread: 200, color: 0x7bc86c, life: 1.3 });
  },
  // o golpe que lança: a flor abre no ponto e as pétalas sobem
  vivBloom: (x, y, dir, big, dmg) => {
    vivHitCore(x, y, dir, dmg, 1.1 + big * 0.2, big, 2);
    Effects.spawn('vivBloom', { p: [x, y], r: 34 + dmg * 0.3, rot: dir > 0 ? 0 : 0.6, life: 0.5 });
    vivLeavesAt(x, y, 8, -90, 380, 2, { petal: 1, spread: 120 });
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 120, w: 4, color: VIV_PETAL, life: 0.22 });
    Camera.shake(3 + big * 2, 0.14);
    if (vivK4()) Kairos.light(x, y, [255, 236, 170], 220, 0.25, 0.45);
  },
  // a raiz que sobe do chão no pé do rival: as raízes, os torrões e o pó
  vivRoot: (x, y, dir, big, dmg) => {
    vivHitCore(x, y, dir, dmg, 1 + big * 0.2, big);
    vivRootsAt(x, 3, 60 + dmg * 1.2, dir, 0.5, 22);
    vivSoilAt(x, 7, dir);
    Camera.shake(3 + big * 2, 0.14);
  },
  // a vinha que estala: o risco em S do chicote e as folhas arrancadas
  vivVine: (x, y, dir, big, dmg) => {
    vivHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    Effects.spawn('vivLashStreak', { p: [x, y], dir, life: 0.2 });
    vivLeavesAt(x, y, 6, dir > 0 ? -20 : -160, 420, 0, { spread: 100 });
  },
  // a semente que bate: a casca racha e o broto espia
  vivSeedHit: (x, y, dir, big, dmg) => {
    vivHitCore(x, y, dir, dmg, 1, big);
    vivChipsAt(x, y, 6, dir > 0 ? -40 : -140, 360, 3.5);
    Effects.spawn('vivBloom', { p: [x, y], r: 22, n: 4, pal: 0, life: 0.35 });
  },
  // o pólen que acerta: o brilho dourado e a nuvem
  vivPollen: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 26 + dmg * 0.2, color: '255,222,120', spikeColor: '255,248,210', spikes: 6, dir: dir > 0 ? 0 : 180, spread: 200 });
    Effects.spawn('vivPollenCloud', { p: [x, y], n: 18, r: 34, life: 0.9 });
    Particles.burst(PT.GLOW, x, y, 6, { spread: 360, speed: 180, size: 5, life: 0.5, alpha: 0.8, drag: 3, rgb: VIV_GOLD_ARR });
  },
  // os espinhos: as agulhas escuras que espetam (sem sangue: a folha rasga)
  vivThorn: (x, y, dir, big, dmg) => {
    Effects.spawn('vivThornSpray', { p: [x, y], dir, life: 0.22 });
    Effects.spawn('impact', { p: [x, y], size: 20 + dmg * 0.2, color: VIV_SAP, spikeColor: '90,63,42', spikes: 9, spread: 360 });
    vivLeavesAt(x, y, 3, -90, 200, 0);
  },
});
// o risco do chicote: um S verde com a ponta clara que atravessa e some
FXD.vivLashStreak = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), d = e.dir || 1, L = 150 * (1 - k * 0.3), pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([x - d * L * (0.7 - u) - d * k * 40, y + Math.sin(u * TAU + k * 6) * 14 * (1 - u * 0.5)]); }
    ctx.globalAlpha = 1 - k;
    const st = vivDStrip(pts, u => 7 * Math.sin(Math.PI * Math.min(1, 0.15 + u)));
    vivDFill(ctx, st.outline, '#47693c', VIV_INK, 1.4);
    ctx.strokeStyle = `rgba(${VIV_BUD},0.9)`; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; poly(ctx, st.L.slice(3)); ctx.stroke();
  },
};
// os espinhos que saem do broto: agulhas de tinta curtas, em leque
FXD.vivThornSpray = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), u = Ease.o(Math.min(1, k * 3));
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = (-90 + (rr() - 0.5) * 200) * DEG, r0 = 6 + 14 * u, r1 = r0 + 12 + rr() * 10;
      ctx.strokeStyle = VIV_INK; ctx.lineWidth = 3; poly(ctx, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]]); ctx.stroke();
      ctx.strokeStyle = '#7c5a3c'; ctx.lineWidth = 1.4; ctx.stroke();
    }
  },
};

// ---------- movimento e golpes ----------
// a mão que bate é a que está mais à frente; o pé que chuta é o mais alto
const vivFxHand = (F, S) => (F.face * (S.hF[0] - S.hB[0]) >= 0 ? S.hF : S.hB).slice();
const vivFxFoot = (F, S) => (S.fF[1] <= S.fB[1] ? S.fF : S.fB).slice();
const vivFxSeason = view => (view && view.extra ? Math.floor(((view.extra.season || 0) % 4 + 4) % 4) : 0);
function vivPalmPuff(F, S, pal) {
  const h = vivFxHand(F, S);
  Effects.spawn('ring', { p: h, r0: 6, r1: 34, w: 2.5, squash: 0.8, color: VIV_SAP, life: 0.16, alpha: 0.7 });
  vivLeavesAt(h[0], h[1], 2, F.face > 0 ? -10 : -170, 240, pal, { spread: 60, size: 7, life: 0.8 });
  vivDGlowPuff(h);
}
const vivDGlowPuff = p => Particles.burst(PT.GLOW, p[0], p[1], 3, { spread: 360, speed: 70, size: 4, life: 0.3, alpha: 0.7, drag: 4, rgb: VIV_SAP_ARR });
// o galho que estoca: sai da mão, cresce para a frente soltando gravetos e folhas, e recolhe
FXD.vivBranch = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = e.p, f = e.face || 1, L = (e.len || 120) * (k < 0.35 ? Ease.o(k / 0.35) : 1 - Ease.i((k - 0.35) / 0.65) * 0.9);
    if (L < 4) return;
    const end = [p[0] + f * L, p[1] + (e.dy || 0) * L / 120];
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    const st = vivDStrip([p, [lerp(p[0], end[0], 0.5), lerp(p[1], end[1], 0.5) - 4], end], u => 9 * (1 - u * 0.75));
    vivDFill(ctx, st.outline, '#5a3f2a', VIV_INK, 1.8);
    ctx.strokeStyle = 'rgba(124,90,60,0.95)'; ctx.lineWidth = 1.6; poly(ctx, st.L.slice(1, -1)); ctx.stroke();
    for (let i = 1; i <= 3; i++) {
      const u = i / 4, q = [lerp(p[0], end[0], u), lerp(p[1], end[1], u)], s = i % 2 ? -1 : 1, tw = [q[0] + f * 14, q[1] + s * 14];
      vivDLine(ctx, [q, tw], 2, '#5a3f2a');
      vivDLeaf(ctx, tw, Math.atan2(s * 14, f * 14), 10, 4, i % 2 ? '#7bc86c' : '#b6ea8a', 0.9, false);
    }
    vivDLeaf(ctx, end, f > 0 ? 0 : Math.PI, 12, 4.5, '#b6ea8a', 1);
  },
};
// a concha de casca (Casca de Carvalho): placas na frente do corpo enquanto a armadura dura
FXD.vivShell = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, F = env.M && env.M.fighters[e.slot];
    if (!F) return;
    const cx = F.x + F.face * 26, cy = F.y - 100, on = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
    ctx.globalAlpha = 0.92 * on;
    for (let i = 0; i < 5; i++) {
      const a = (-60 + i * 30) * DEG, r = 58, x = cx + F.face * Math.cos(a) * r * 0.55, y = cy + Math.sin(a) * r;
      ctx.save(); ctx.translate(x, y); ctx.rotate(F.face * a * 0.5);
      vivDFill(ctx, [[-7, -16], [6, -18], [9, 0], [6, 17], [-7, 15], [-10, 0]], i % 2 ? '#7c5a3c' : '#5a3f2a', VIV_INK, 1.6);
      ctx.strokeStyle = 'rgba(15,20,12,0.45)'; ctx.lineWidth = 1; poly(ctx, [[-3, -12], [-1, 0], [-3, 12]]); ctx.stroke();
      ctx.restore();
    }
  },
};
// o tronco que sobe do chão (Tronco Ascendente): coluna de casca que cresce na frente dela, a copa estoura no alto
FXD.vivTrunkRise = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, up = k < 0.2 ? Ease.o(k / 0.2) : k < 0.55 ? 1 : 1 - Ease.i((k - 0.55) / 0.45), H = 210 * up, x = e.x;
    if (H < 4) return;
    const pts = [[x, 4], [x + (e.dir || 1) * 6, -H * 0.5], [x + (e.dir || 1) * 2, -H]];
    const st = vivDStrip(catmullPts(pts, 4), u => 34 * (1 - u * 0.45));
    vivDFill(ctx, st.outline, vivDLin(ctx, st.L[0], st.R[0], [[0, '#7c5a3c'], [0.5, '#5a3f2a'], [1, '#3a281a']]), VIV_INK, 2.4);
    ctx.strokeStyle = 'rgba(15,20,12,0.4)'; ctx.lineWidth = 1.2;
    for (let i = 1; i < 6; i++) { const y = -H * i / 6; poly(ctx, [[x - 10, y + 8], [x - 4, y], [x + 2, y + 10]]); ctx.stroke(); }
    // os galhos curtos e a copa no topo
    vivDLine(ctx, [[x, -H * 0.55], [x - 26, -H * 0.7]], 4, '#5a3f2a');
    vivDLine(ctx, [[x, -H * 0.7], [x + 24, -H * 0.84]], 4, '#5a3f2a');
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36; vivDLeaf(ctx, [x, -H], a, 22 + (i % 3) * 5, 8, VIV_FX_PAL[0][i % 4], 1.2); }
  },
};
Object.assign(FXP.moves, {
  'frame.vivia'(F, view) {
    const S = view && view.S;
    if (!S || typeof Effects === 'undefined') return;
    const t = view.extra ? view.extra.t : 0, pal = vivFxSeason(view);
    // correndo: uma folha solta do cabelo a cada passada
    if (F.st === 'run' && t % 10 === 0) vivLeavesAt(S.head[0] - F.face * 24, S.head[1] + 20, 1, F.face > 0 ? 200 : -20, 120, pal, { spread: 40, life: 1.2 });
    // parada: o pólen sobe da coroa de vez em quando
    if (F.st === 'idle' && t % 140 === 70) Effects.spawn('vivPollenCloud', { p: [S.head[0], S.head[1] - 30], n: 6, r: 18, life: 1.4 });
    // a entrada: três flores abrem em volta dos pés
    if (F.anim === 'intro' && (F.af === 12 || F.af === 30 || F.af === 48)) {
      const i = F.af / 18 | 0, x = F.x + (i - 1) * 60;
      Effects.spawn('vivBloom', { p: [x, -10], r: 26, pal: i === 1 ? 0 : 2, life: 0.9 });
      vivSoilAt(x, 4, 0); Sound.sfx('vivKalimba', 0.5, { k: i * 2 });
    }
    // a vitória: chove pétala
    if (F.anim === 'victory' && F.af % 14 === 0 && F.af < 120) vivLeavesAt(F.x + ((F.af * 37) % 160) - 80, F.y - 260, 3, 90, 60, 2, { petal: 1, spread: 80, life: 1.6, size: 8 });
  },
  'land.vivia'(F, view, e) { if ((e && e.v) > 700) { vivSoilAt(F.x, 5, 0); Sound.sfx('vivThud', clamp(e.v / 2600, 0.2, 0.5)); } },
  'jump.vivia'(F, view) { vivLeavesAt(F.x, -6, 3, -90, 160, vivFxSeason(view), { spread: 120, size: 7 }); },
  'dash.vivia'(F, view) { vivLeavesAt(F.x - F.face * 20, -20, 3, F.face > 0 ? 180 : 0, 260, vivFxSeason(view), { spread: 50, size: 7 }); },
  // a palma: o anel de ar na mão e duas folhas para a frente
  vivPalmFx(F, view) { if (view.S) vivPalmPuff(F, view.S, vivFxSeason(view)); },
  // a casca cobre o antebraço: lascas caem da mão
  vivBarkFx(F, view) { if (!view.S) return; const h = vivFxHand(F, view.S); vivChipsAt(h[0], h[1], 4, 90, 120, 3.5); Effects.spawn('ring', { p: h, r0: 26, r1: 6, w: 3, color: '124,90,60', life: 0.16 }); },
  // o empurrão: a onda de ar vertical, as linhas de velocidade e o vento que leva as folhas
  vivShoveFx(F, view) {
    if (!view.S) return;
    const h = vivFxHand(F, view.S);
    Effects.spawn('ring', { p: [h[0] + F.face * 10, h[1]], r0: 10, r1: 60, w: 4, squash: 1.6, color: VIV_SAP, life: 0.2 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 5, alpha: 0.22 });
    vivLeavesAt(h[0], h[1], 5, F.face > 0 ? 0 : 180, 520, vivFxSeason(view), { spread: 50 });
  },
  vivBranchFx(F, view) { if (view.S) Effects.spawn('vivBranch', { p: vivFxHand(F, view.S), face: F.face, slot: F.slot, len: 120, life: 0.3 }); },
  // abre a flor acima da mão (os golpes que lançam)
  vivBloomFx(F, view) {
    if (!view.S) return;
    const h = vivFxHand(F, view.S);
    Effects.spawn('vivBloom', { p: [h[0], h[1] - 18], r: 30, rot: F.face > 0 ? 0.2 : 0.9, life: 0.45 });
    vivLeavesAt(h[0], h[1], 4, -90, 300, 2, { petal: 1, spread: 100 });
  },
  // o chute: a fita de folha atrás do pé
  vivKickFx(F, view) {
    if (!view.S) return;
    const p = vivFxFoot(F, view.S), up = p[1] < -110;
    vivArcAt(F.x + F.face * 10, p[1] + (up ? 50 : 10), F.face, 64, up ? 80 : 40, up ? -60 : -20, 13, 0.2, vivFxSeason(view));
    vivLeavesAt(p[0], p[1], 2, F.face > 0 ? 200 : -20, 160, vivFxSeason(view), { spread: 60, size: 7 });
  },
  // a rasteira: o pó de terra e as folhas rente ao chão
  vivSweepFx(F, view) {
    vivSoilAt(F.x + F.face * 50, 5, F.face);
    vivArcAt(F.x, -26, F.face, 70, 150, 20, 12, 0.2, vivFxSeason(view));
  },
  // o cabelo-trepadeira chicoteia: o risco atrás da cabeça e as folhas que voam dele
  vivHairFx(F, view) {
    if (!view.S) return;
    const h = view.S.head;
    vivArcAt(h[0] - F.face * 10, h[1] + 10, -F.face, 80, -40, 70, 12, 0.2);
    vivLeavesAt(h[0] - F.face * 40, h[1] + 10, 3, F.face > 0 ? 180 : 0, 200, 0, { spread: 90, size: 7 });
  },
  // o mergulho: as folhas em espiral e as linhas de queda
  vivDiveFx(F, view) {
    Effects.spawn('speedlines', { dir: 1, life: 0.2, n: 5, alpha: 0.2 });
    if (view.S) vivLeavesAt(view.S.hip[0], view.S.hip[1], 6, -90, 220, vivFxSeason(view), { spread: 200 });
  },
  // a semente na mão: o brilho e a casca que tilinta
  vivSeedFx(F, view) { if (view.S) { const h = vivFxHand(F, view.S); vivDGlowPuff(h); Effects.spawn('ring', { p: h, r0: 4, r1: 26, w: 2, color: VIV_BUD, life: 0.14 }); } },
  // a mão na terra: os torrões saem no ponto em que a semente entra
  vivSowFx(F) { vivSoilAt(F.x + F.face * 46, 6, F.face); Effects.spawn('ring', { p: [F.x + F.face * 46, -4], r0: 6, r1: 60, w: 3, squash: 0.25, color: VIV_SAP, life: 0.24 }); },
  // a Primavera: o salto sai de um broto que estala nos pés
  vivSpringFx(F, view) {
    Effects.spawn('vivBloom', { p: [F.x - F.face * 10, -8], r: 24, pal: 0, life: 0.4 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 6, alpha: 0.24 });
    vivLeavesAt(F.x, -10, 6, F.face > 0 ? 200 : -20, 300, vivFxSeason(view), { spread: 70 });
  },
  vivTrunkFx(F) { Effects.spawn('vivTrunkRise', { x: F.x + F.face * 70, dir: F.face, life: 0.6 }); vivSoilAt(F.x + F.face * 70, 8, 0); Camera.shake(5, 0.16); },
  vivShellFx(F) { Effects.spawn('vivShell', { slot: F.slot, life: 0.34 }); },
  // a Rega: a seiva sobe da mão em leque e cai como chuva
  vivSapFx(F, view) {
    if (!view.S) return;
    const h = vivFxHand(F, view.S);
    Particles.burst(PT.GLOW, h[0], h[1], 14, { dir: -90, spread: 120, speed: 420, size: 5, life: 0.8, alpha: 0.85, grav: 900, drag: 1, rgb: VIV_SAP_ARR });
    Effects.spawn('ring', { p: h, r0: 8, r1: 50, w: 3, color: VIV_SAP, life: 0.2 });
  },
  vivPollenFx(F, view) { if (view.S) Effects.spawn('vivPollenCloud', { p: vivFxHand(F, view.S), n: 16, r: 30, life: 0.8 }); },
});

// ---------- projéteis ----------
// a semente: o caroço de casca com o broto na ponta, girando; a da copa é uma sâmara de asa (a semente do bordo)
PROJ.vivSemente.draw = (ctx, P, x, y) => {
  const tree = P.o && P.o.tree, a = P.t * (tree ? 0.5 : 0.32) * (P.face || 1);
  vivDGlow(ctx, [x, y], tree ? 34 : 26, 0.7, VIV_SAP);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  if (tree) {
    ctx.save(); ctx.rotate(0.3); vivFxPetal(ctx, 30, '#d9a441', 1.3); ctx.restore();
    ctx.strokeStyle = 'rgba(15,20,12,0.4)'; ctx.lineWidth = 0.8; poly(ctx, [[4, 1], [24, 8]]); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, TAU);
  ctx.fillStyle = '#7c5a3c'; ctx.fill(); ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(244,224,164,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(-1, -1.5, 5, 2.5, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  vivDLeaf(ctx, [8, -2], -0.5, 9, 3.4, '#b6ea8a', 0.8, false);
  ctx.restore();
};
// o pólen: um tufo dourado com os grãos girando em volta
PROJ.vivPolen.draw = (ctx, P, x, y) => {
  vivDGlow(ctx, [x, y], 24, 0.9, '255,222,120');
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const a = P.t * 0.3 + i * TAU / 7, r = 6 + (i % 3) * 3;
    ctx.fillStyle = i % 2 ? 'rgba(255,248,210,0.95)' : 'rgba(255,222,120,0.95)'; circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.8); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#e8c069'; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.2; circle(ctx, x, y, 4.5); ctx.fill(); ctx.stroke();
};
