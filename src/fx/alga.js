// The Ocean Dawn — Sargaça, a Floresta que Anda: impactos, projéteis, as VOLTAS DESENHADAS NO CORPO DO RIVAL e os eventos
// do Enrosco. Linguagem: o CHICOTE MOLHADO (estalo em leque de gotas verdes e espuma), FOLHAS de kelp que voam (a lasca
// própria do Kairos é uma folha), BOLHAS âmbar que sobem e estouram. As voltas: em cada tornozelo, pulso e na cintura do
// rival, um anel de alga por volta (até três empilhados), cada um com uma fita física curta que flutua; com as três regiões
// presas, os anéis brilham em âmbar. Combos fluidos em fx/alga-combo.js; o supremo em fx/alga-cine.js.
'use strict';

const algK4 = () => typeof Kairos !== 'undefined';
const ALG_OLIVE_ARR = [61, 90, 42], ALG_FOAM_ARR = [232, 242, 216], ALG_AMBER_ARR = [217, 164, 65], ALG_WATER_ARR = [170, 220, 200], ALG_GREEN_ARR = [143, 191, 74];
// a folha de kelp do Kairos: uma lâmina comprida e fina (voa nos golpes fortes, na colheita e no supremo)
if (algK4()) {
  Kairos.defineKind('algLeaf', T => {
    const sh = new T.Shape();
    sh.moveTo(0, -1); sh.quadraticCurveTo(0.5, -0.25, 0.12, 0.6); sh.quadraticCurveTo(0, 1.05, -0.12, 0.6); sh.quadraticCurveTo(-0.5, -0.25, 0, -1);
    const g = new T.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
    g.scale(0.45, 1.1, 1);
    return g;
  });
}

Object.assign(PROJ_SFX, { algMat: 'algMat', algSpore: 'algSpore' });
Object.assign(MVFX_SFX, {
  algReelFx: ['algWrap', 0.35], algLongFx: ['algWhip', 0.6], algLassoFx: ['algWrap', 0.45], algMatFx: ['algMat', 0.5], algFloatFx: ['algFloat', 0.6],
  algBladderPop: ['algFloat', 0.4], algSporeFx: ['algSpore', 0.5], algAnchorFx: ['algWhip', 0.6], algAnchorLand: ['algHeavy', 0.7],
  algRaiseFx: ['algLeaf', 0.3], algSlamFx: ['algHeavy', 0.5], algRootPush: ['algLeaf', 0.3], algSproutFx: ['algWhip', 0.5], algRootFx: ['algHeavy', 0.6],
  algMantleFx: ['algLeaf', 0.45], algCanopyFx: ['algLeaf', 0.6], algXCall: ['algXRise', 0.4],
});
Object.assign(ELEMENT_SFX, { algWhip: 'algWhip', algLeaf: 'algLeaf', algHeavy: 'algHeavy', algRoot: 'algLeaf', algFloat: 'algFloat', algSpore: 'algSpore', algXHit: 'algXWave' });

// ---------- peças ----------
// o estalo da fita: um leque de gotas e espuma em volta do ponto
FXD.algSnap = {
  life: 0.22,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed || 3), n = e.n || 9, R = (e.size || 40) * (0.4 + 0.8 * Ease.o(Math.min(1, k * 2.4)));
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) {
      const a = (e.dir || 1) > 0 ? -1.6 + i / n * 3.2 + (rr() - 0.5) * 0.3 : Math.PI + 1.6 - i / n * 3.2 + (rr() - 0.5) * 0.3, d = R * (0.6 + rr() * 0.6);
      const p = [x + Math.cos(a) * d, y + Math.sin(a) * d], q = [x + Math.cos(a) * d * 0.55, y + Math.sin(a) * d * 0.55];
      ctx.strokeStyle = ALG_INK; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; poly(ctx, [q, p]); ctx.stroke();
      ctx.strokeStyle = i % 3 ? `rgb(${ALG_FOAM_RGB})` : ALG_VEIN; ctx.lineWidth = 2.2; poly(ctx, [q, p]); ctx.stroke();
    }
    ctx.fillStyle = `rgba(${ALG_FOAM_RGB},${0.8 * (1 - k)})`; circle(ctx, x, y, R * 0.18); ctx.fill();
  },
};
// uma folha que voa girando (no plano, para quando o Kairos não está)
FXD.algLeafBit = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x + e.vx * age, y = e.y + e.vy * age + 600 * age * age * 0.5 * (e.grav || 0.3), a = e.a + e.spin * age;
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, Math.abs(Math.cos(age * 6 + e.a)) * 0.8 + 0.2);
    const L = e.size || 14;
    algFill(ctx, [[-L, 0], [-L * 0.2, -L * 0.32], [L, 0], [-L * 0.2, L * 0.32]], e.col || ALG_OLIVE, ALG_INK, 1.4);
    ctx.strokeStyle = ALG_VEIN; ctx.lineWidth = 1; poly(ctx, [[-L * 0.8, 0], [L * 0.8, 0]]); ctx.stroke();
  },
};
// bolha âmbar que sobe e estoura
FXD.algBubble = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x + Math.sin(age * 9 + e.ph) * 6, y = e.y - age * (e.rise || 160), r = (e.r || 5) * (1 + k * 0.4);
    if (k > 0.9) { ctx.strokeStyle = `rgba(${ALG_AMBER_RGB},${(1 - k) * 8})`; ctx.lineWidth = 1.4; circle(ctx, x, y, r * 1.8); ctx.stroke(); return; }
    ctx.fillStyle = `rgba(${ALG_AMBER_RGB},0.55)`; ctx.strokeStyle = 'rgba(15,26,18,0.7)'; ctx.lineWidth = 1.2;
    circle(ctx, x, y, r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.9)'; circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.3); ctx.fill();
  },
};
// texto no mundo (EMARANHADO, COLHEITA, NADA PARA RECOLHER): sobe ondulando como alga
FXD.algTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 6);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const dx = Math.sin(age * 5) * 6, dy = -k * 26;
    ctx.lineWidth = 5; ctx.strokeStyle = ALG_INK; ctx.strokeText(e.text, x + dx, y + dy);
    ctx.fillStyle = e.color || ALG_FOAM; ctx.fillText(e.text, x + dx, y + dy);
  },
};
// anel achatado no chão (pouso, raiz que finca, tapete)
FXD.algGroundRing = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 110) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, 3); ctx.scale(1, 0.16);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.5); ctx.strokeStyle = ALG_INK; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = e.amber ? `rgb(${ALG_AMBER_RGB})` : `rgb(${ALG_FOAM_RGB})`; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// uma fita que estala de A a B (o caminho do chicote), afinando e sumindo
FXD.algLash = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age) {
    const k = age / e.life, a = e.a, b = e.b, w = (e.w || 9) * (1 - k * 0.7);
    const m = [lerp(a[0], b[0], 0.5) + (e.bend || 0) * (1 - k), lerp(a[1], b[1], 0.5) - Math.abs(e.bend || 0) * 0.4 * (1 - k)];
    ctx.globalAlpha = 1 - k;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = ALG_INK; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = e.col || ALG_OLIVE; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = `rgba(${ALG_FOAM_RGB},0.8)`; ctx.lineWidth = w * 0.25; ctx.stroke();
  },
};

// ---------- as voltas no corpo do rival ----------
// onde fica cada região no esqueleto dele: tornozelos, pulsos, cintura (e a direção do membro, para o anel deitar certo)
function algBindSpots(S, r) {
  const at = (a, b, u) => [lerp(S[a][0], S[b][0], u), lerp(S[a][1], S[b][1], u)];
  const dir = (a, b) => { const dx = S[b][0] - S[a][0], dy = S[b][1] - S[a][1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  if (r === 0) return [{ p: at('kF', 'fF', 0.72), d: dir('kF', 'fF') }, { p: at('kB', 'fB', 0.72), d: dir('kB', 'fB') }];
  if (r === 1) return [{ p: at('eF', 'hF', 0.78), d: dir('eF', 'hF') }, { p: at('eB', 'hB', 0.78), d: dir('eB', 'hB') }];
  return [{ p: at('hip', 'neck', 0.18), d: dir('hip', 'neck'), wide: true }];
}
function algRing(ctx, p, d, rad, k, hot, s) {
  // um anel em volta do membro: elipse deitada na perpendicular, com a frente clara e o fundo escuro
  const a = Math.atan2(d[1], d[0]);
  ctx.save(); ctx.translate(p[0] + d[0] * k, p[1] + d[1] * k); ctx.rotate(a + Math.PI / 2);
  ctx.lineCap = 'round';
  ctx.strokeStyle = ALG_INK; ctx.lineWidth = 5.4 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, rad, rad * 0.36, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = hot ? ALG_AMBER : ALG_BOTTLE; ctx.lineWidth = 3.4 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, rad, rad * 0.36, 0, Math.PI, TAU); ctx.stroke();
  ctx.strokeStyle = hot ? ALG_AMBER_HI : ALG_HI; ctx.lineWidth = 3.4 * s;
  ctx.beginPath(); ctx.ellipse(0, 0, rad, rad * 0.36, 0, 0, Math.PI); ctx.stroke();
  ctx.restore();
}
FXD.algBinds = {
  layer: 'front', life: 1e9,
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M ? M.fighters[e.slot] : null;
    if (!F || F.char !== 'alga' || !F.algWrap || typeof G === 'undefined' || !G.views) return;
    const V = G.views[1 - e.slot], S = V && V.S;
    if (!S || !S.kF) return;
    const hot = algIsTangled(F), s = S.R.s, live = M.frame !== e.lastF && !(M.hitstop > 0);
    e.lastF = M.frame;
    e.ropes = e.ropes || [];
    for (let r = 0; r < 3; r++) {
      const n = F.algWrap[r];
      const spots = algBindSpots(S, r);
      for (let i = 0; i < ALG_MAX; i++) {
        const key = r * ALG_MAX + i, on = i < n;
        let R = e.ropes[key];
        if (!on) { if (R) R.ready = false; continue; }
        if (!R) R = e.ropes[key] = new PhysRope(5, 30 + i * 6, { grav: -260, damp: 0.9, floor: 0 });
        // a fita curta sai do primeiro anel daquela volta
        const sp = spots[i % spots.length], k = (i - (n - 1) / 2) * 6 * s, anchor = [sp.p[0] + sp.d[0] * k, sp.p[1] + sp.d[1] * k];
        R.step(anchor, null, live);
        if (live) for (let j = 1; j < R.n; j++) { R.pts[j][0] += Math.sin(age * 3 + j + key) * 0.5; R.pts[j][1] -= 0.15; }
        algBlade(ctx, R.pts.map(q => [q[0], q[1]]), { w: 4 * s, base: 0.5, peak: 0.5, twist: 1.5, ph: key, top: hot ? ALG_AMBER : ALG_OLIVE, under: ALG_BOTTLE, lw: 1.1 });
      }
      for (const sp of spots) {
        const rad = (sp.wide ? 17 : 8.5) * s;
        for (let i = 0; i < n; i++) algRing(ctx, sp.p, sp.d, rad, (i - (n - 1) / 2) * 6 * s, hot, s);
        if (hot && n) algGlow(ctx, sp.p, rad * 3, 0.35 + 0.25 * Math.sin(age * 6), ALG_AMBER_RGB);
      }
    }
  },
};

// ---------- ajudas ----------
function algDroplets(x, y, n = 8, speed = 360, dir = -90, spread = 160) {
  Particles.burst(PT.SPARK, x, y, n, { dir, spread, speed, size: 3, life: 0.5, drag: 1.2, grav: 1400, alpha: 0.9, rgb: ALG_WATER_ARR });
}
function algMudPuff(x, n = 6, speed = 220, y = -3) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 170, speed, size: 12, flat: 0.3, rise: 4, life: 0.6, alpha: 0.3, grow: 1.6, drag: 3.6, rgb: [92, 104, 70] });
}
function algLeaves(x, y, n = 4, speed = 340, dir = 0) {
  for (let i = 0; i < n; i++) {
    const a = (dir - 70 + Math.random() * 140) * DEG, v = speed * (0.5 + Math.random() * 0.7);
    Effects.spawn('algLeafBit', { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * TAU, spin: (Math.random() - 0.5) * 18, size: 9 + Math.random() * 8, col: i % 2 ? ALG_OLIVE : ALG_HI, life: 0.7 + Math.random() * 0.4, grav: 0.4 });
  }
}
function algBubblesUp(x, y, n = 4) {
  for (let i = 0; i < n; i++) Effects.spawn('algBubble', { x: x + (i - n / 2) * 9, y: y - i * 6, r: 3 + (i % 3) * 1.6, ph: i * 1.7, rise: 140 + i * 20, life: 0.6 + i * 0.08 });
}
const algHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -100]);
const algTipOf = view => { const ex = view && view.extra; if (ex && ex.rib && ex.rib.ready) return ex.rib.pts[ex.rib.n - 1].slice(); return algHandOf(view); };
const algHeadOf = (F, view) => (view && view.S && view.S.head ? view.S.head.slice() : [F.x, F.y - 170]);
const algFoeOf = F => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const algTag = (x, y, text, color, size = 24) => Effects.spawn('algTag', { p: [x, y], text, color, size, life: 1 });

// ---------- impactos ----------
function algHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('algSnap', { p: [x, y], size: 44 * s, dir, n: 9, seed: Math.round(x + y) });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  algDroplets(x, y, Math.round(4 + s * 4), 360 * s, dir > 0 ? -30 : -150, 120);
  // fim de combo fluido: dois quadros em verde-garrafa e espuma, as folhas voando
  if (big >= 2) {
    if (algK4()) { Kairos.impactFrame(2, { ink: [10, 30, 18], paper: [232, 242, 216] }); Kairos.shot('slam', { dir }); Kairos.debris('algLeaf', x, y, 5, { speed: 640, size: 12, spread: 220, color: 0x3d5a2a, life: 1.4, floats: true }); }
    algLeaves(x, y, 6, 480, dir > 0 ? 0 : 180);
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  algWhip: (x, y, dir, big, dmg) => { algHitCore(x, y, dir, dmg, 0.85 + big * 0.25, big); Effects.spawn('ring', { p: [x, y], r0: 6, r1: 50, w: 2, color: ALG_FOAM_RGB, life: 0.12 }); },
  algLeaf: (x, y, dir, big, dmg) => {
    algHitCore(x, y, dir, dmg, 0.9 + big * 0.25, big);
    Effects.spawn('slash', { p: [x, y], r: 70, face: dir, a0: -60, a1: 50, color: ALG_OLIVE_RGB, life: 0.14 });
    algLeaves(x, y, 2 + big, 300, dir > 0 ? 0 : 180);
  },
  algHeavy: (x, y, dir, big, dmg) => {
    algHitCore(x, y, dir, dmg, 1.25 + big * 0.3, big);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 100 + big * 30, w: 4, color: ALG_FOAM_RGB, life: 0.2 });
    if (algK4() && big) { Kairos.light(x, y, [190, 230, 140], 240, 0.22, 0.5); Kairos.wave(x, y, { amp: 10 + big * 6, r: 220, life: 0.25 }); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  algRoot: (x, y, dir, big, dmg) => {
    algHitCore(x, y, dir, dmg, 1 + big * 0.25, big);
    algMudPuff(x, 5, 240, Math.min(-3, y + 40));
    Particles.burst(PT.DEBRIS, x, y, 4, { dir: dir > 0 ? -40 : -140, spread: 70, speed: 380, size: 4, life: 0.6, drag: 0.8, grav: 1500, rgb: [74, 58, 30] });
  },
  algFloat: (x, y, dir, big, dmg) => {
    algHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    algBubblesUp(x, y, 4 + big * 2);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 70, w: 3, color: ALG_AMBER_RGB, life: 0.18 });
  },
  algSpore: (x, y, dir, big, dmg) => {
    Effects.spawn('ring', { p: [x, y], r0: 4, r1: 46, w: 3, color: ALG_AMBER_RGB, life: 0.16 });
    Particles.burst(PT.GLOW, x, y, 8, { spread: 360, speed: 200, size: 5, life: 0.5, drag: 2, alpha: 0.7, rgb: ALG_AMBER_ARR });
    bloodSpray(x, y, 1, dir);
    void big; void dmg;
  },
});

// ---------- projéteis ----------
// o tapete: um banco de sargaço, folhas emaranhadas e bolsas âmbar, que desliza ondulando
PROJ.algMat.draw = (ctx, P, x, y) => {
  const t = P.t, fade = P.t > 78 ? clamp((90 - P.t) / 12, 0, 1) : Math.min(1, P.t / 5), rr = rng(P.seed || 3);
  ctx.save(); ctx.globalAlpha = fade;
  // a sombra e o corpo do banco
  ctx.fillStyle = 'rgba(15,26,18,0.35)'; ctx.beginPath(); ctx.ellipse(x, 2, 70, 7, 0, 0, TAU); ctx.fill();
  const top = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10, xx = x - 62 + u * 124; top.push([xx, y + 14 - Math.sin(u * Math.PI) * 26 - Math.sin(t * 0.3 + i) * 3]); }
  algFill(ctx, top.concat([[x + 62, 0], [x - 62, 0]]), ALG_BOTTLE, ALG_INK, 1.8);
  // as folhas que saem do banco
  for (let i = 0; i < 9; i++) {
    const bx = x - 54 + i * 13.5, h = 16 + rr() * 22, sw = Math.sin(t * 0.25 + i * 1.3) * 7 * (P.vx > 0 ? -1 : 1);
    algBlade(ctx, [[bx, y + 4], [bx + sw * 0.5, y - h * 0.5], [bx + sw, y - h]], { w: 4.4, base: 0.6, peak: 0.45, twist: 1, ph: i, top: i % 2 ? ALG_OLIVE : ALG_HI, under: ALG_BOTTLE, lw: 1.1 });
  }
  for (let i = 0; i < 4; i++) {
    const bx = x - 40 + i * 26, by = y - 6 - (i % 2) * 6;
    ctx.fillStyle = ALG_AMBER; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1.2; circle(ctx, bx, by, 4); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
};
// o esporo: uma bolsa âmbar com uma cauda de pó
PROJ.algSpore.draw = (ctx, P, x, y) => {
  const a = Math.atan2(P.vy || 0, P.vx || 1);
  ctx.save();
  ctx.strokeStyle = `rgba(${ALG_AMBER_RGB},0.5)`; ctx.lineWidth = 6; ctx.lineCap = 'round';
  poly(ctx, [[x - Math.cos(a) * 30, y - Math.sin(a) * 30], [x, y]]); ctx.stroke();
  algGlow(ctx, [x, y], 22, 0.6, ALG_AMBER_RGB);
  ctx.fillStyle = ALG_AMBER; ctx.strokeStyle = ALG_INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(x, y, 8, 6.6, a, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ALG_AMBER_HI; circle(ctx, x - 2.5, y - 2.5, 2.2); ctx.fill();
  ctx.restore();
};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: as voltas no corpo do rival (uma camada viva, que lê o estado dela), a entrada e a vitória
  'frame.alga'(F, view) {
    if (!view) return;
    if (!view.algBinds || !Effects.list.includes(view.algBinds)) view.algBinds = Effects.spawn('algBinds', { slot: F.slot, life: 1e9 });
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    if (!S) return;
    // correndo: a cabeleira solta bolhas
    if ((F.st === 'run' || F.st === 'dash') && t % 6 === 0) algBubblesUp(S.head[0] - F.face * 20, S.head[1] - 10, 1);
    if (F.anim === 'intro') {
      if (F.af === 1) { Sound.sfx('algXRise', 0.4); algMudPuff(F.x, 10, 260); }
      if (F.af === 40) { algBubblesUp(F.x, -80, 6); Sound.sfx('algFloat', 0.5); }
      if (F.af === 58) { algLeaves(F.x, -140, 6, 420, -90); Effects.spawn('algGroundRing', { x: F.x, r1: 140, w: 6 }); }
    }
    if (F.anim === 'victory' && F.af === 72) { algBubblesUp(S.hF[0], S.hF[1], 6); Sound.sfx('algFloat', 0.5); }
  },
  'land.alga'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) { algMudPuff(F.x, 5, 220); algDroplets(F.x, -6, 6, 300); Effects.spawn('algGroundRing', { x: F.x, r1: 80, w: 4, life: 0.3 }); }
  },
  'jump.alga'(F, view) { algBubblesUp(F.x, -30, 3); if (view && view.extra) view.extra.pulse = 1; Sound.sfx('algFloat', 0.25, { pitch: 1.3 }); },
  'dash.alga'(F, view) {
    algMudPuff(F.x - F.face * 20, 4, 200);
    const h = algHeadOf(F, view);
    Effects.spawn('algLash', { a: [h[0] - F.face * 130, h[1] + 20], b: h, w: 8, bend: 20, life: 0.22 });
  },

  algSnapFx(F, view) { const p = algTipOf(view); Effects.spawn('algSnap', { p, size: 30, dir: F.face, n: 7 }); },
  algLeafSwipe(F, view) { Effects.spawn('slash', { p: view.S.sh ? view.S.sh.slice() : algHandOf(view), r: 80, face: F.face, a0: 70, a1: -60, color: ALG_OLIVE_RGB, life: 0.15 }); algLeaves(view.S.hB[0], view.S.hB[1], 1, 220, F.face > 0 ? 0 : 180); },
  algRaiseFx(F, view) { const h = algHeadOf(F, view); Effects.spawn('ring', { p: h, r0: 70, r1: 10, w: 3, color: ALG_GLOW_RGB, life: 0.2 }); if (view.extra) view.extra.pulse = 1; },
  algSlamFx(F, view) {
    const p = algTipOf(view);
    algDroplets(p[0], Math.min(-4, p[1]), 10, 460);
    Effects.spawn('algGroundRing', { x: p[0], r1: 120, w: 6 });
    if (algK4()) Kairos.wave(p[0], -20, { amp: 12, r: 220, life: 0.25 });
    Camera.shake(6, 0.18);
  },
  algRootPush(F) { algMudPuff(F.x - F.face * 24, 5, 240); Decals.skid(F.x - F.face * 10, 30, -F.face); },
  algLanceFx(F, view) {
    const h = algHandOf(view), p = algTipOf(view);
    Effects.spawn('algLash', { a: h, b: p, w: 12, bend: 0, life: 0.2 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 7, alpha: 0.28 });
  },
  algRootTouch(F, view) { const x = view.S.hF[0]; algMudPuff(x, 3, 140); Effects.spawn('algGroundRing', { x, r1: 46, w: 3, life: 0.25 }); },
  algSproutFx(F, view) {
    const x = F.x + F.face * 70;
    Effects.spawn('algLash', { a: [x, 0], b: [x + F.face * 10, -260], w: 14, bend: F.face * 30, life: 0.28 });
    algLeaves(x, -120, 4, 420, -90); algMudPuff(x, 6, 300);
  },
  algMudFx(F, view) { const p = view.S.fF.slice(); algDroplets(p[0], p[1], 5, 260); },
  algSweepFx(F) { const x = F.x + F.face * 70; algMudPuff(x, 7, 260); Effects.spawn('algGroundRing', { x, r1: 90, w: 5, life: 0.3 }); },
  algFanFx(F, view) { Effects.spawn('slash', { p: view.S.hip.slice(), r: 92, face: F.face, a0: 60, a1: -70, color: ALG_OLIVE_RGB, life: 0.14 }); },
  // os especiais
  algReelFx(F, view) { const h = algHandOf(view); Effects.spawn('ring', { p: h, r0: 50, r1: 6, w: 2, color: ALG_GLOW_RGB, life: 0.16 }); },
  algLongFx(F, view) {
    const h = algHandOf(view), p = algTipOf(view);
    Effects.spawn('algLash', { a: h, b: [h[0] + F.face * 330, h[1] + 6], w: 10, bend: F.face * 10, life: 0.22 });
    Effects.spawn('algSnap', { p: [h[0] + F.face * 330, h[1] + 4], size: 46, dir: F.face, n: 10 });
    void p;
  },
  algLassoFx(F, view) {
    const h = algHandOf(view), x = F.x + F.face * 150;
    Effects.spawn('algLash', { a: h, b: [x, -14], w: 9, bend: F.face * 20, life: 0.22 });
    algMudPuff(x, 5, 200);
  },
  algMatFx(F) { const x = F.x + F.face * 80; algMudPuff(x, 8, 260); algDroplets(x, -10, 8, 320); },
  algFloatFx(F, view) {
    const h = algHeadOf(F, view);
    algBubblesUp(h[0], h[1] + 20, 7);
    Effects.spawn('ring', { p: h, r0: 10, r1: 110, w: 3, color: ALG_AMBER_RGB, life: 0.24 });
    if (view.extra) view.extra.pulse = 1;
  },
  algBladderPop(F, view) {
    const ex = view.extra;
    if (ex && ex.buds.ready) { const q = ex.buds.items[ex.t % ALG_BUD_N]; algBubblesUp(q.x, q.y, 3); ex.pulse = 1; }
    else { const h = algHeadOf(F, view); algBubblesUp(h[0], h[1] + 40, 3); }
  },
  algSporeFx(F, view) { const p = algHandOf(view); Particles.burst(PT.GLOW, p[0], p[1], 10, { dir: 90, spread: 80, speed: 260, size: 4, life: 0.4, drag: 2, alpha: 0.7, rgb: ALG_AMBER_ARR }); },
  algAnchorFx(F, view) { const p = algTipOf(view); Effects.spawn('algLash', { a: algHandOf(view), b: p, w: 11, life: 0.2 }); },
  algAnchorLand(F, view, e) {
    const r = e && e.o && e.o.r ? e.o.r : 90, x = F.x;
    algMudPuff(x, 10, 380); algDroplets(x, -6, 12, 520); Decals.crack(x, r * 0.5, 5, 3);
    Effects.spawn('algGroundRing', { x, r1: r * 1.6, w: 7 });
    if (algK4()) { Kairos.wave(x, -10, { amp: 14, r: r * 2.2, life: 0.3 }); Kairos.debris('algLeaf', x, -30, 4, { speed: 520, size: 10, spread: 140, dir: -90, color: 0x3d5a2a, life: 1.3, floats: true }); }
    Camera.shake(9, 0.24);
  },
  algRootFx(F, view) {
    const p = view.S.fF.slice();
    algMudPuff(p[0], 9, 320); Decals.crack(p[0], 40, 4, 2);
    Effects.spawn('algGroundRing', { x: p[0], r1: 130, w: 6 });
    Particles.burst(PT.DEBRIS, p[0], -8, 6, { dir: -90, spread: 80, speed: 420, size: 4, life: 0.6, drag: 0.8, grav: 1500, rgb: [74, 58, 30] });
  },
  algMantleFx(F, view) {
    const p = view.S.neck.slice();
    Effects.spawn('slash', { p, r: 110, face: F.face, a0: 120, a1: -80, color: ALG_OLIVE_RGB, life: 0.2 });
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, F.face * 1300, -500);
    algDroplets(p[0], p[1], 6, 320);
  },
  algCanopyFx(F, view) {
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, 0, -1600);
    const h = algHeadOf(F, view);
    algLeaves(h[0], h[1], 3, 260, -90);
  },
});

// ---------- eventos do Enrosco ----------
Object.assign(FXP.events, {
  // uma volta enrolou: o anel aperta com um estalo e a fita da mão dela some ali
  algWrap(e, G) {
    const D = G.M.fighters[e.target], V = G.views[e.target], r = ALG_REG.indexOf(e.region);
    const sp = V && V.S && V.S.kF ? algBindSpots(V.S, Math.max(0, r)) : [{ p: [D.x, D.y - 100] }];
    for (const q of sp) Effects.spawn('ring', { p: q.p, r0: 30, r1: 6, w: 3, color: e.n >= 3 ? ALG_AMBER_RGB : ALG_GLOW_RGB, life: 0.2 });
    Sound.sfx('algWrap', 0.35 + e.n * 0.1, { pitch: 1 + r * 0.1 });
  },
  // o rival arrancou uma volta: a fita rasga e voa
  algShed(e, G) {
    const V = G.views[e.target], r = ALG_REG.indexOf(e.region), D = G.M.fighters[e.target];
    const sp = V && V.S && V.S.kF ? algBindSpots(V.S, Math.max(0, r)) : [{ p: [D.x, D.y - 100] }];
    for (const q of sp) algLeaves(q.p[0], q.p[1], e.why === 'time' ? 1 : 2, e.why === 'time' ? 120 : 360, -90);
    if (e.why !== 'time') Sound.sfx('algShed', 0.6);
  },
  // emaranhado: as três regiões presas — o rival brilha em âmbar e a palavra sobe
  algTangle(e, G) {
    const D = G.M.fighters[e.target];
    algTag(D.x, D.y - 250, 'EMARANHADO', ALG_AMBER, 26);
    Effects.spawn('ring', { p: [D.x, D.y - 100], r0: 120, r1: 30, w: 4, color: ALG_AMBER_RGB, life: 0.3 });
    Sound.sfx('algTangle', 0.8);
  },
  // a colheita: todas as voltas arrancadas de uma vez, folhas e bolhas
  algHarvest(e, G) {
    const D = G.M.fighters[e.target];
    algTag(D.x, D.y - 260, 'COLHEITA', '#f3d48a', 30);
    algLeaves(e.px, e.py, 10, 600, -90);
    algBubblesUp(e.px, e.py, 8);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 180, w: 6, color: ALG_AMBER_RGB, life: 0.3 });
    if (algK4()) { Kairos.impactFrame(2, { ink: [40, 26, 8], paper: [243, 212, 138] }); Kairos.debris('algLeaf', e.px, e.py, 8, { speed: 760, size: 13, spread: 360, color: 0x6f8f3f, life: 1.6, floats: true }); Kairos.grade({ sat: 1.15, tint: [1.05, 1.08, 0.86], contrast: 1.08 }, 0.6, 0.5); }
    Sound.sfx('algHarvest', 1);
    Camera.shake(10, 0.3);
  },
  // recolher: as fitas voltam do rival para ela, a vida sobe
  algGather(e, G) {
    const F = G.M.fighters[e.slot], V = G.views[e.slot], D = G.M.fighters[e.target];
    const h = V && V.S ? V.S.hF.slice() : [F.x, F.y - 100];
    for (let i = 0; i < Math.max(1, e.n); i++) Effects.spawn('algLash', { a: [D.x + (i - 1) * 10, D.y - 40 - i * 30], b: h, w: 7, bend: (i - 1) * 30, life: 0.3 + i * 0.03 });
    if (e.n) { algTag(F.x, F.y - 240, `+${e.hp}`, '#c9e08a', 26); algBubblesUp(h[0], h[1], 5); }
    Sound.sfx('algGather', 0.8);
  },
  algEmpty(e, G) { const F = G.M.fighters[e.slot]; algTag(F.x, F.y - 230, e.cd ? 'AINDA NÃO' : 'NADA PARA RECOLHER', '#c9e08a', 20); Sound.sfx('algEmpty', 0.6); },
  // o pulo dele saiu baixo: a alga do tronco puxa
  algDrag(e, G) {
    const V = G.views[e.target];
    if (V && V.S) { const p = algBindSpots(V.S, 2)[0].p; Effects.spawn('algLash', { a: p, b: [p[0], 0], w: 6, life: 0.2 }); }
    Sound.sfx('algDrag', 0.5);
  },
  // os braços presos seguram o golpe: uma bolha âmbar estoura no peito dela
  algShield(e, G) {
    const V = G.views[e.slot], p = V && V.S ? V.S.neck.slice() : [0, -120];
    algBubblesUp(p[0], p[1], 2);
    Effects.spawn('ring', { p, r0: 8, r1: 46, w: 2, color: ALG_AMBER_RGB, life: 0.16 });
    Sound.sfx('algShield', 0.5);
  },
  algSporeLand(e) { algBubblesUp(e.px, -14, 2); Effects.spawn('algGroundRing', { x: e.px, r1: 36, w: 2, amber: true, life: 0.22 }); },
});
