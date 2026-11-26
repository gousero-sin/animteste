// The Ocean Dawn — Ipupiara, o Afogador da Costa: efeitos dos combos fluidos e dos agarrões. Cada combo tem a sua água:
// a ÁGUA QUE SÓ EXISTE ALI nos Três Caldos (uma bacia d'água que aparece em volta da cabeça do rival quando a mão a
// afunda), o rastro molhado do Arrasto, o GLOBO da Boia (o rival flutua dentro dele, que aperta e estoura no ombro), os
// jorros do aperto no Abraço por Trás, os respingos das patadas e a roda d'água do Rolo. Nos agarrões, a água espremida
// do abraço e o baque no chão do outro lado. Peças e ajudas em fx/ipu.js.
'use strict';

Object.assign(MVFX_SFX, {
  ipuGrabFx: ['ipuGrab', 0.4], ipuCauldron: ['ipuDunk', 0.4], ipuCauldronBig: ['ipuDunk', 0.8], ipuDragFx: ['ipuSlap', 0.35], ipuHurlFx: ['ipuHeavy', 0.6],
  ipuGlobeFx: ['ipuBubbleOn', 0.6], ipuGlobeSqueeze: ['ipuSqueeze', 0.4], ipuGlobePop: ['ipuBubblePop', 0.9], ipuDuckFx: ['ipuSlap', 0.25],
  ipuSqueezeFx: ['ipuSqueeze', 0.5], ipuReleaseFx: ['ipuHeavy', 0.6], ipuSplashBig: ['ipuDunk', 0.7], ipuRollFx: ['ipuBelly', 0.4],
});

const ipuFoeOfF = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const ipuFoeHead = F => {
  const v = typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null;
  if (v && v.S && v.S.head) return v.S.head.slice();
  const O = ipuFoeOfF(F);
  return O ? [O.x, O.y - 160] : [F.x + F.face * 90, F.y - 160];
};
const ipuFoeBody = F => {
  const v = typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null;
  if (v && v.S && v.S.hip) return [lerp(v.S.hip[0], v.S.neck[0], 0.5), lerp(v.S.hip[1], v.S.neck[1], 0.5)];
  const O = ipuFoeOfF(F);
  return O ? [O.x, O.y - 100] : [F.x + F.face * 90, F.y - 100];
};

// a água que só existe ali: uma bacia d'água em volta da cabeça do rival quando a mão a afunda
FXD.ipuCauldron = {
  life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, p = ipuFoeHead(e.F), R = (e.big ? 74 : 54) * (0.6 + 0.4 * Ease.o(Math.min(1, k * 3)));
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    // o corpo d'água: uma gota grande deitada, com a superfície na altura da testa
    const sy = p[1] - 10, g = ctx.createLinearGradient(0, sy - R * 0.2, 0, sy + R);
    g.addColorStop(0, 'rgba(127,196,214,0.55)'); g.addColorStop(1, 'rgba(47,111,134,0.8)');
    ctx.beginPath(); ctx.ellipse(p[0], sy + R * 0.35, R, R * 0.7, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(5,8,10,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
    // a superfície e os anéis que abrem
    ctx.strokeStyle = 'rgba(238,249,251,0.95)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p[0], sy - R * 0.32, R * 0.92, R * 0.18, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 2; i++) {
      const u = clamp(k * 1.6 - i * 0.3, 0, 1);
      ctx.globalAlpha = (1 - u) * 0.9;
      ctx.beginPath(); ctx.ellipse(p[0], sy - R * 0.32, R * (0.3 + u * 0.9), R * (0.06 + u * 0.18), 0, 0, TAU); ctx.stroke();
    }
  },
};
// o globo da Boia: o rival inteiro dentro de uma esfera d'água que sobe devagar
FXD.ipuGlobe = {
  life: 0.62,
  draw(ctx, e, age) {
    const k = age / e.life, p = ipuFoeBody(e.F), squeeze = e.sq ? Math.max(0, 1 - (age - e.sq) * 6) : 0;
    if (e.popAt && age > e.popAt) return;
    const R = 92 * Ease.o(Math.min(1, k * 4)) * (1 - squeeze * 0.12), wob = Math.sin(age * 8) * 0.05;
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    const g = ctx.createRadialGradient(p[0] - R * 0.3, p[1] - R * 0.35, R * 0.1, p[0], p[1], R);
    g.addColorStop(0, 'rgba(238,249,251,0.12)'); g.addColorStop(0.8, 'rgba(127,196,214,0.32)'); g.addColorStop(1, 'rgba(47,111,134,0.6)');
    ctx.beginPath(); ctx.ellipse(p[0], p[1], R * (1 + wob + squeeze * 0.1), R * (1 - wob - squeeze * 0.1), 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(5,8,10,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(212,241,247,0.95)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(p[0], p[1], R * 0.8, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const u = (age * 0.9 + i * 0.23) % 1;
      ctx.strokeStyle = `rgba(238,249,251,${0.9 * (1 - u)})`; ctx.lineWidth = 1.2;
      circle(ctx, p[0] + Math.sin(i * 2 + age * 3) * R * 0.5, p[1] + R * 0.6 - u * R * 1.2, 2 + (i % 3)); ctx.stroke();
    }
  },
};
// o rastro molhado do arrasto (some sozinho, não fica poça)
FXD.ipuSmear = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.translate(e.x, 1); ctx.scale(1, 0.18);
    const g = ctx.createLinearGradient(-e.w, 0, e.w, 0);
    g.addColorStop(0, 'rgba(127,196,214,0)'); g.addColorStop(0.5, 'rgba(127,196,214,0.7)'); g.addColorStop(1, 'rgba(127,196,214,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, e.w, 26, 0, 0, TAU); ctx.fill();
  },
};

Object.assign(FXP.moves, {
  ipuGrabFx(F, view) { const p = ipuHandOf(view); Effects.spawn('ring', { p, r0: 60, r1: 8, w: 4, color: IPU_WATER_RGB, life: 0.16 }); ipuDrops(p[0], p[1], 6, 380, -90, 200); },
  // os caldos: a bacia aparece em volta da cabeça e a mão afunda
  ipuCauldron(F) { Effects.spawn('ipuCauldron', { F, life: 0.36 }); const h = ipuFoeHead(F); ipuAirBubbles(h[0], h[1] - 20, 5); },
  ipuCauldronBig(F) {
    Effects.spawn('ipuCauldron', { F, big: 1, life: 0.5 });
    const h = ipuFoeHead(F);
    Effects.spawn('ipuSplash', { p: h, size: 64, n: 16 });
    if (ipuK4()) { Kairos.wave(h[0], h[1], { amp: 22, r: 300, life: 0.35 }); Kairos.debris('ipuDrop', h[0], h[1], 6, { speed: 640, size: 10, spread: 220, dir: -90, color: 0x7fc4d6, life: 1.2 }); }
  },
  // o arrasto: a água risca o chão atrás dele
  ipuDragFx(F) { const O = ipuFoeOfF(F), x = O ? O.x : F.x - F.face * 80; Effects.spawn('ipuSmear', { x, w: 110, life: 0.8 }); ipuSpray(x, -10, 6, F.face > 0 ? 180 : 0, 380); },
  ipuHurlFx(F, view) {
    const p = ipuFoeBody(F), h = ipuHandOf(view);
    Effects.spawn('ipuJet', { a: h, b: [p[0] + F.face * 140, p[1] - 20], w: 14, lift: 80, life: 0.3 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.25, n: 12, alpha: 0.4 });
    Camera.shake(9, 0.25);
  },
  // a boia: o globo nasce, aperta duas vezes e estoura no ombro
  ipuGlobeFx(F, view) { view.ipuGlobe = Effects.spawn('ipuGlobe', { F, life: 0.62 }); },
  ipuGlobeSqueeze(F, view) {
    const e = view.ipuGlobe;
    if (e && Effects.list.includes(e)) e.sq = Effects.time - e.t0;
    const p = ipuFoeBody(F); ipuAirBubbles(p[0], p[1], 6);
  },
  ipuGlobePop(F, view) {
    const e = view.ipuGlobe, p = ipuFoeBody(F);
    if (e && Effects.list.includes(e)) e.popAt = Effects.time - e.t0;
    Effects.spawn('ipuSplash', { p, size: 70, n: 18 });
    Effects.spawn('ring', { p, r0: 40, r1: 180, w: 4, color: IPU_FOAM_RGB, life: 0.3 });
    ipuDrops(p[0], p[1], 16, 560, -90, 300);
    if (ipuK4()) Kairos.debris('ipuDrop', p[0], p[1], 8, { speed: 700, size: 10, spread: 360, color: 0x7fc4d6, life: 1.2 });
  },
  ipuDuckFx(F) { Effects.spawn('ipuRing', { x: F.x, r1: 80, w: 4 }); ipuSpray(F.x, -10, 6, F.face > 0 ? 0 : 180, 420); },
  // o aperto: a água espremida sai em jorros pelos lados
  ipuSqueezeFx(F, view) {
    const p = ipuFoeBody(F);
    for (const d of [-1, 1]) Effects.spawn('ipuJet', { a: p, b: [p[0] + d * 120, p[1] + 50], w: 8, lift: 40, life: 0.26 });
    if (view.extra) view.extra.belly.vx -= F.face * 200;
  },
  ipuReleaseFx(F) {
    const p = ipuFoeBody(F);
    Effects.spawn('ipuSplash', { p, size: 50, dir: F.face, n: 12 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.35 });
  },
  ipuSplashBig(F, view) {
    const p = view.S.fF ? view.S.fF.slice() : [F.x, -20];
    Effects.spawn('ipuSplash', { p, size: 56, dir: F.face, n: 14 });
    Effects.spawn('ipuRing', { x: F.x + F.face * 60, r1: 160, w: 7 });
  },
  // o rolo: a roda d'água que os dois deixam
  ipuRollFx(F) {
    const O = ipuFoeOfF(F), cx = O ? (F.x + O.x) / 2 : F.x;
    Effects.spawn('ring', { p: [cx, -70], r0: 30, r1: 120, w: 5, color: IPU_WATER_RGB, life: 0.24 });
    ipuSpray(cx, -20, 8, F.face > 0 ? -20 : 200, 520);
    Effects.spawn('ipuRing', { x: cx, r1: 110, w: 5 });
  },
});

// ---------- o braço do Abraço por cima do rival ----------
// No Abraço o rival é desenhado depois do Ipupiara (fica na frente do barril, peito com peito) e este efeito, na camada
// logo depois do rival, desenha o braço da frente dele por cima: o braço passa na frente do rival e a mão fecha nas
// costas. O esqueleto é o mesmo que o desenho do Ipupiara acabou de usar neste quadro (ex.hugS).
const ipuHugOn = (M, F) => !!(M && M.cine && M.cine.id === 'ipuHug' && M.cine.a === F.slot && M.cine.f >= 6 && M.cine.f < 66);
FXD.ipuHugArm = {
  life: 1e9,
  draw(ctx, e) {
    const v = typeof G !== 'undefined' && G && G.views ? G.views[e.slot] : null, ex = v && v.extra;
    if (!ex || !ex.hug || !ex.hugS) return;
    ipuHugFrontArm(ctx, ex.hugS, e.slot);
  },
};
// a cada quadro (chamado de frame.ipu): liga o Abraço na vista dele e põe a ordem de desenho (ele, depois o rival)
function ipuHugFrame(F, view) {
  const ex = view.extra, M = G.M;
  if (!ex) return;
  ex.hug = ipuHugOn(M, F);
  if (!ex.hug) { ex.hugS = null; return; }
  G.drawOrder = [F.slot, 1 - F.slot];
  if (!view.ipuHugFx || !Effects.list.includes(view.ipuHugFx)) view.ipuHugFx = Effects.spawn('ipuHugArm', { slot: F.slot, life: 1e9, layer: 'mid' + (1 - F.slot) });
}

// ---------- agarrões: Abraço, Puxar para o Raso, Mão na Nuca (cinemáticas curtas) ----------
Object.assign(Supreme.extra, {
  // o abraço fecha: a água escorre do corpo dele e do rival
  ipuHugWet(e, G, A, D, av) {
    const c = av && av.S ? [lerp(av.S.hip[0], av.S.neck[0], 0.6), lerp(av.S.hip[1], av.S.neck[1], 0.6)] : [A.x, A.y - 120];
    ipuDrops(c[0], c[1], 10, 260, -90, 260);
    Effects.spawn('ring', { p: c, r0: 120, r1: 30, w: 4, color: IPU_WATER_RGB, life: 0.3 });
  },
  // solta: o rival sai molhado e com a bolha
  ipuHugLet(e, G, A, D) {
    Effects.spawn('ipuSplash', { p: [D.x, D.y - 120], size: 48, dir: A.face, n: 12 });
    if (ipuK4()) Kairos.shot('push', { dir: A.face });
    Camera.shake(7, 0.22);
  },
  ipuDragFx(e, G, A, D) { Effects.spawn('ipuSmear', { x: D.x, w: 130, life: 0.9 }); ipuSpray(D.x, -10, 8, A.face > 0 ? 180 : 0, 420); },
  // mão na nuca: o giro por cima e o baque do outro lado
  ipuNapeSwing(e, G, A) { Effects.spawn('slash', { p: [A.x, A.y - 150], r: 150, face: A.face, a0: 20, a1: -200, color: IPU_WATER_RGB, life: 0.4 }); },
  ipuNapeSlam(e, G, A, D) {
    Effects.spawn('ipuSplash', { p: [D.x, -10], size: 60, n: 14 });
    Effects.spawn('ipuRing', { x: D.x, r1: 170, w: 8 });
    if (ipuK4()) Kairos.wave(D.x, -20, { amp: 18, r: 260, life: 0.3 });
    Camera.shake(10, 0.28);
  },
});
