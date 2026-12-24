// Filó: impactos, peças de efeito e os eventos da Renda. Linguagem: RENDA E MADEIRA. O impacto é um medalhão de renda que
// se abre em volta do furo (roda de pontos com contorno de tinta), agulhas finas de aço na direção do golpe, lascas de
// madeira torneada e fiapos de linha que caem enrolando. Nada de brilho mágico: é linha, latão, aço e tamanco. O fio que
// arrebenta vira DOIS pedaços de corda de verdade (Verlet próprio, na vista) que chicoteiam para os alfinetes e caem.
// Os efeitos dos golpes estão em fx/filo-combo.js; o supremo em fx/filo-cine.js; passos, corrida e bilro em fx/filo-extra.js.
'use strict';

const FIL_FX_LINEN = '255,246,224', FIL_FX_ANIL = '90,130,214', FIL_FX_BRASS = '226,180,92', FIL_FX_INK = '#14121B';
const FIL_FX_WOOD = [138, 82, 48], FIL_FX_DUST = [206, 188, 156];
const filK4 = () => typeof Kairos !== 'undefined';
const filViewOf = (G, slot) => (G && G.views ? G.views[slot] : null);

Object.assign(ELEMENT_SFX, { filLace: 'filTug', filNet: 'filTug' });

// ---------- peças ----------
// o medalhão de renda: roda de pétalas trançadas, aro e pontos; abre do centro para fora
FXD.filMedal = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), n = e.n || 8, R = (e.r || 34) * (0.35 + 0.65 * Ease.o(Math.min(1, k * 2.6)));
    ctx.globalAlpha = k > 0.55 ? (1 - k) / 0.45 : 1;
    ctx.translate(x, y); ctx.rotate((e.rot || 0) + k * 0.25); if (e.squash) ctx.scale(1, e.squash);
    ctx.lineJoin = ctx.lineCap = 'round';
    const path = () => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2;
        ctx.moveTo(Math.cos(a) * R * 0.22, Math.sin(a) * R * 0.22); ctx.lineTo(Math.cos(a) * R * 0.72, Math.sin(a) * R * 0.72);
        ctx.quadraticCurveTo(Math.cos(m) * R * 1.32, Math.sin(m) * R * 1.32, Math.cos(b) * R * 0.72, Math.sin(b) * R * 0.72);
      }
      ctx.moveTo(R * 0.72, 0); ctx.arc(0, 0, R * 0.72, 0, TAU); ctx.moveTo(R * 0.44, 0); ctx.arc(0, 0, R * 0.44, 0, TAU);
      ctx.stroke();
    };
    const w = e.w || 2.6;
    ctx.strokeStyle = FIL_FX_INK; ctx.lineWidth = w + 3; path();
    ctx.strokeStyle = `rgba(${e.color || FIL_FX_LINEN},1)`; ctx.lineWidth = w; path();
    // os pontos (picôs) na borda
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; ctx.fillStyle = FIL_FX_INK; circle(ctx, Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12, w + 1.4); ctx.fill(); ctx.fillStyle = `rgba(${e.color || FIL_FX_LINEN},1)`; circle(ctx, Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12, w * 0.8); ctx.fill(); }
  },
};
// agulhas: losangos longos e finos de aço no leque do golpe
FXD.filNeedles = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 5, u = Ease.o(Math.min(1, k * 2.2));
    ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'miter';
    for (let i = 0; i < n; i++) {
      const a = (e.rot || 0) + ((i + 0.5) / n - 0.5) * (e.spread || 1.5) + (rr() - 0.5) * 0.16, L = (e.r || 60) * (0.6 + rr() * 0.6), r0 = L * (0.15 + 0.55 * k), r1 = L * (0.45 + 0.75 * u), w = (e.w || 4) * (1 - k * 0.7);
      const c = Math.cos(a), s = Math.sin(a), m = lerp(r0, r1, 0.3), p = (r, o) => [x + c * r - s * o, y + s * r + c * o];
      poly(ctx, [p(r0, 0), p(m, w), p(r1, 0), p(m, -w)]); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#dfe7f2' : `rgba(${FIL_FX_LINEN},1)`; ctx.fill(); ctx.strokeStyle = FIL_FX_INK; ctx.lineWidth = 1.7; ctx.stroke();
    }
  },
};
// fiapos: pedacinhos de linha que voam e caem enrolando
FXD.filBits = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 6;
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = ((e.dir !== undefined ? e.dir : -90) + (rr() - 0.5) * (e.spread || 150)) * DEG, sp = (e.speed || 340) * (0.4 + rr() * 0.7), q = (1 - Math.exp(-age * 5)) / 5;
      const x = e.x + Math.cos(a) * sp * q + Math.sin(age * 7 + i) * 6 * age, y = Math.min(-2, e.y + Math.sin(a) * sp * q + 210 * age * age), L = 7 + rr() * 9, t = rr() * TAU + age * (rr() - 0.5) * 16, cu = 4 + rr() * 6;
      const c = Math.cos(t), s = Math.sin(t), pt = (u, v) => [x + c * u - s * v, y + s * u + c * v], p0 = pt(-L, 0), p1 = pt(-L * 0.3, -cu), p2 = pt(L * 0.3, cu), p3 = pt(L, 0);
      for (const [col, w] of [[FIL_FX_INK, 3.6], [i % 3 ? `rgba(${e.color || FIL_FX_LINEN},1)` : `rgba(${FIL_FX_ANIL},1)`, 1.7]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]); ctx.stroke(); }
    }
  },
};
// o furo: o risco reto da ponta do alfinete, que afina atrás
FXD.filPierce = {
  layer: 'front', life: 0.14,
  draw(ctx, e, age) {
    const k = age / e.life, dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], d = Math.hypot(dx, dy) || 1, w = (e.w || 6) * (1 - k), nx = -dy / d * w, ny = dx / d * w, a = [lerp(e.a[0], e.b[0], k * 0.8), lerp(e.a[1], e.b[1], k * 0.8)];
    ctx.globalAlpha = 0.9 * (1 - k * 0.6);
    poly(ctx, [a, [lerp(a[0], e.b[0], 0.75) + nx, lerp(a[1], e.b[1], 0.75) + ny], e.b, [lerp(a[0], e.b[0], 0.75) - nx, lerp(a[1], e.b[1], 0.75) - ny]]); ctx.closePath();
    ctx.fillStyle = `rgba(${FIL_FX_LINEN},0.92)`; ctx.fill(); ctx.strokeStyle = FIL_FX_INK; ctx.lineWidth = 1.5; ctx.stroke();
  },
};
// o arco do tamanco: madeira varrendo o ar (crescente de duas cores)
FXD.filArc = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 62, f = e.face || 1, u = Ease.o(Math.min(1, k * 2.4)), a0 = e.a0 * DEG, a1 = e.a1 * DEG, end = lerp(a0, a1, u), st = lerp(a0, a1, Math.max(0, u - 0.7 - k * 0.3)), W = (e.w || 13) * (1 - k * 0.6), inn = [], out = [], mid = [];
    for (let i = 0; i <= 12; i++) { const a = lerp(st, end, i / 12), w = W * Math.sin(Math.PI * (i / 12) ** 1.4), c = Math.cos(a) * f, s = Math.sin(a); inn.push([x + c * (R - w), y + s * (R - w)]); mid.push([x + c * R, y + s * R]); out.push([x + c * (R + w * 0.4), y + s * (R + w * 0.4)]); }
    ctx.globalAlpha = 1 - k * k;
    poly(ctx, inn.concat(out.slice().reverse())); ctx.closePath(); ctx.fillStyle = `rgba(${FIL_FX_LINEN},0.9)`; ctx.fill(); ctx.strokeStyle = FIL_FX_INK; ctx.lineWidth = 1.6; ctx.stroke();
    poly(ctx, mid.concat(out.reverse())); ctx.closePath(); ctx.fillStyle = `rgb(${FIL_FX_WOOD})`; ctx.fill();
  },
};
// os dois pedaços do fio que arrebentou: Verlet na vista, presos cada um no seu alfinete por um instante
FXD.filBroken = {
  layer: 'back', life: 0.75,
  step(e, age) {
    if (!e.p) return;
    for (const h of e.p) {
      const top = age < 0.32 ? 1 : 0;
      for (let i = top; i < h.length; i++) { const q = h[i], x = q[0], y = q[1]; q[0] += (x - q[2]) * 0.93; q[1] += (y - q[3]) * 0.93 + 0.95; q[2] = x; q[3] = y; if (q[1] > -2) { q[1] = -2; q[2] = q[0] - (q[0] - x) * 0.5; } }
      for (let it = 0; it < 6; it++) for (let i = 1; i < h.length; i++) {
        const a = h[i - 1], b = h[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6;
        if (d <= e.seg) continue;
        const m = (d - e.seg) / d * (i === 1 && top ? 1 : 0.5); b[0] -= dx * m; b[1] -= dy * m;
        if (!(i === 1 && top)) { a[0] += dx * m; a[1] += dy * m; }
      }
    }
  },
  draw(ctx, e, age) {
    const k = age / e.life, st = FIL_THREAD[e.slot] || FIL_THREAD[0];
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    for (const h of e.p) filStroke(ctx, h, st, 0.9);
  },
};
// texto curto no mundo
FXD.filTag = {
  life: 0.95,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 9);
    ctx.font = `700 ${e.size || 21}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = FIL_FX_INK; ctx.strokeText(e.text, x, y - k * 20); ctx.fillStyle = e.color || '#fff6e0'; ctx.fillText(e.text, x, y - k * 20);
  },
};
// o aviso da Renda se fechando: um aro de renda que ENCOLHE em volta dela (lê sem cor e sem som)
FXD.filGatherRing = {
  layer: 'front', life: 0.27,
  draw(ctx, e, age, env) {
    const k = Math.min(1, age / e.life), [x, y] = fxPos(e, env), R = lerp(e.r0 || 170, 34, Ease.i2(k)), n = 16;
    ctx.globalAlpha = 0.35 + 0.65 * k; ctx.lineCap = 'round';
    for (const [c, w] of [[FIL_FX_INK, 6], [`rgba(${FIL_FX_LINEN},1)`, 2.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + k, b = a + TAU / n * 0.62; ctx.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.8); ctx.lineTo(x + Math.cos(b) * R, y + Math.sin(b) * R * 0.8); ctx.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.8); ctx.lineTo(x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.69); } ctx.stroke(); }
  },
};

// ---------- atalhos ----------
function filTag(x, y, text, color, size = 21) {
  const now = Effects.time;
  if (Effects.list.some(e => e.type === 'filTag' && e.text === text && now - e.t0 < 0.6 && Math.abs(e.p[0] - x) < 220)) return;
  // a etiqueta nova toma o lugar da que estiver no mesmo ponto (duas nunca se escrevem por cima)
  for (const e of Effects.list) if (e.type === 'filTag' && Math.abs(e.p[0] - x) < 130 && Math.abs(e.p[1] - y) < 34) e.life = Math.min(e.life, now - e.t0);
  Effects.spawn('filTag', { p: [x, y], text, color, size });
}
// o medalhão: o pequeno fica na frente; o grande se abre ATRÁS dos lutadores (nunca tapa mão, pé nem golpe)
const filMedal = (x, y, r, o = {}) => Effects.spawn('filMedal', Object.assign({ p: [x, y], r, layer: r > 28 ? 'back' : 'front' }, o));
const filBits = (x, y, n, dir = -90, speed = 340, spread = 150) => Effects.spawn('filBits', { x, y, n, dir, speed, spread });
const filArcAt = (x, y, dir, r, a0, a1, w = 13, life = 0.2) => Effects.spawn('filArc', { p: [x, y], face: dir, r, a0, a1, w, life });
const filDustAt = (x, n = 5, dir = 0, y = -3) => Particles.burst(PT.DUST, x, y, n, { dir: dir > 0 ? 0 : dir < 0 ? 180 : -90, spread: dir ? 50 : 140, speed: 150, size: 10, life: 0.42, alpha: 0.32, grow: 1.4, drag: 3.6, rgb: FIL_FX_DUST });
const filChips = (x, y, n, dir, speed = 360) => Particles.burst(PT.SHARD, x, y, n, { dir: dir > 0 ? -28 : 208, spread: 100, speed, size: 6, life: 0.6, alpha: 1, grav: 1500, spin: 12, rgb: FIL_FX_WOOD });
// a corda que arrebentou, a partir da forma que ela tinha na simulação (pts = x, y, x, y…)
function filSpawnBroken(slot, pts, side = 0) {
  const n = pts.length / 2, h = n >> 1, at = (k, kick) => { const x = pts[k * 2], y = pts[k * 2 + 1]; return [x, y, x - kick, y + Math.abs(kick) * 0.8]; }, d = Math.sign(pts[n * 2 - 2] - pts[0]) || 1, a = [], b = [];
  let L = 0;
  for (let k = 1; k < n; k++) L += Math.hypot(pts[k * 2] - pts[k * 2 - 2], pts[k * 2 + 1] - pts[k * 2 - 1]);
  for (let k = 0; k < h; k++) a.push(at(k, -d * 13 * k / h + side * 4));
  for (let k = n - 1; k >= h; k--) b.push(at(k, d * 13 * (n - 1 - k) / h + side * 4));
  Effects.spawn('filBroken', { p: [a, b], seg: L / (n - 1) * 0.94, slot });
  return [pts[h * 2], pts[h * 2 + 1]];
}

// o miolo de todo impacto dela
function filHitCore(x, y, dir, dmg, s, big) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.14) * s, color: FIL_FX_LINEN, spikeColor: '255,255,255', spikes: 5, dir: dir > 0 ? 0 : 180, spread: 120 });
  filBits(x, y, Math.round(3 + dmg / 16), dir > 0 ? -35 : -145, 320 + dmg * 2.6);
  if (big >= 2) {
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 180, w: 6, color: FIL_FX_BRASS, life: 0.28 });
    if (filK4()) { Kairos.impactFrame(2, { ink: [20, 18, 27], paper: [255, 246, 224] }); Kairos.shot('slam', { dir }); }
    Camera.shake(11, 0.28);
  }
}
const filNeedleAt = (x, y, dir, n, r, spread = 1.3, w = 4) => Effects.spawn('filNeedles', { p: [x, y], rot: dir > 0 ? 0 : Math.PI, n, r, spread, w });

Object.assign(FXP.hitTypes, {
  // a picada: uma agulha só e o medalhão pequeno
  filPrick: (x, y, dir, big, dmg) => {
    filHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    filNeedleAt(x, y, dir, 3, 44 + dmg * 0.3, 0.7, 3.4);
    filMedal(x, y, 15 + dmg * 0.14, { n: 6, w: 2, life: 0.2 });
  },
  // a estocada: feixe de agulhas que atravessa e o medalhão grande
  filStab: (x, y, dir, big, dmg) => {
    filHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    filNeedleAt(x, y, dir, 4, 58 + dmg * 0.34, 0.8, 4.4);
    Effects.spawn('filPierce', { a: [x - dir * 30, y], b: [x + dir * (90 + dmg * 0.5), y], w: 7, life: 0.13 });
    filMedal(x, y, 22 + dmg * 0.2, { n: 8, rot: dir * 0.2, life: 0.26 });
    Camera.shake(3 + big * 3, 0.13);
  },
  // o tamanco: o baque da madeira, lascas e o arco
  filClog: (x, y, dir, big, dmg) => {
    filHitCore(x, y, dir, dmg, 1.05 + big * 0.2, big);
    filArcAt(x - dir * 46, y - 6, dir, 54, 66, -34, 12 + dmg * 0.06);
    filChips(x, y, 4 + big * 3, dir); Effects.spawn('ring', { p: [x, y], r0: 8, r1: 62 + dmg * 0.5, w: 4, squash: 0.7, color: FIL_FX_BRASS, life: 0.18 });
    Camera.shake(3 + big * 2, 0.13);
  },
  // o laço: o medalhão achata e aperta
  filLace: (x, y, dir, big, dmg) => {
    filHitCore(x, y, dir, dmg, 0.95 + big * 0.2, big);
    filMedal(x, y, 42 + dmg * 0.24, { n: 10, squash: 0.62, life: 0.32 });
    Effects.spawn('filGatherRing', { p: [x, y], r0: 88, life: 0.2 });
    Camera.shake(3 + big * 2, 0.13);
  },
  // o bilro que acerta no caminho
  filPin: (x, y, dir, big, dmg) => {
    filHitCore(x, y, dir, dmg, 0.9, big);
    filNeedleAt(x, y, dir, 3, 56, 0.5, 4); filChips(x, y, 3, -dir, 260);
    filMedal(x, y, 20, { n: 6, w: 2.2, life: 0.22 });
  },
  // a Renda que se fecha: roda grande em pé, em volta do corpo todo
  filNet: (x, y, dir, big, dmg) => {
    filHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big);
    filMedal(x, y, 62 + dmg * 0.3, { n: 12, w: 3.2, life: 0.4 });
    filMedal(x, y, 30 + dmg * 0.16, { n: 8, w: 2.4, rot: 0.4, life: 0.34 });
    filBits(x, y, 12, -90, 560, 300); Camera.shake(6 + big * 3, 0.2);
  },
});

// ---------- os eventos da Renda ----------
Object.assign(FXP.events, {
  // o bilro saiu com o fio
  filThread(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('filReel', 0.6, { pitch: e.kind ? 1.25 : 1 });
    Effects.spawn('filFxPinLand', { x: e.px, y: e.py, high: e.kind > 0, slot: e.slot, wait: 0.17, life: 0.55 });
    void F;
  },
  // arrebentou, foi cortado, gastou, foi recolhido: os pedaços, o som e, no corte, o nome
  filSnap(e, G) {
    const F = G.M.fighters[e.slot], soft = e.why === 'back' || e.why === 'net' || e.why === 'end' || e.why === 'free';
    const m = filSpawnBroken(e.slot, e.pts, 0);
    if (soft) { Sound.sfx('filReel', 0.4, { pitch: 1.5 }); return; }
    filBits(m[0], m[1], e.why === 'life' ? 3 : 7, -90, 300, 200);
    Sound.sfx('filSnap', e.why === 'life' ? 0.4 : 0.8, { pitch: e.why === 'worn' ? 0.86 : 1 });
    if (e.why === 'cut') { Effects.spawn('filNeedles', { p: m, rot: -Math.PI / 2, n: 4, r: 40, spread: 5, w: 3, life: 0.16 }); filTag(m[0], m[1] - 34, 'FIO CORTADO', '#c9d6f2', 19); }
    if (e.why === 'worn') filTag(m[0], m[1] - 34, 'ARREBENTOU', '#d9cdb2', 18);
    void F;
  },
  // alguém encostou: o puxão vibra, o anel corre na linha e o nome aparece
  filVib(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('filPluck', 0.9, { pitch: 1 + (e.i || 0) * 0.18 });
    Effects.spawn('filFxWave', { slot: e.slot, i: e.i, x: e.px, life: 0.4 });
    filMedal(e.px, e.py, 16, { n: 6, w: 2, squash: 0.7, life: 0.24 });
    filTag(F.x, F.y - 236, 'FIO TENSO', '#ffe3a0', 22);
  },
  // sobe na linha
  filRun(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('filLine', 0.9, { pitch: e.hot ? 1.2 : 1, pan: e.dir * 0.3 });
    if (e.hot && filK4()) Kairos.shot('dash', { dir: e.dir });
    filDustAt(F.x, 4, -e.dir, F.y - 3);
  },
  // a renda fecha: as linhas correm dos alfinetes para ela
  filNet(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('filCinch', 0.7 + e.n * 0.12, { pitch: 1.1 - e.n * 0.08 });
    if (e.r) filTag(e.px, e.py - 120, ['', 'UM PONTO', 'PONTO DUPLO', 'RENDA FECHADA'][e.n] || '', e.n === 3 ? '#ffe3a0' : '#fff6e0', 20 + e.n * 2);
    void F;
  },
  filLeash(e) { Sound.sfx('filTug', 0.8); filMedal(e.px, e.py, 30, { n: 8, squash: 0.4, life: 0.3 }); },
  // a laçada estica: o rangido e um risco na linha
  filTaut(e, G) {
    const D = G.M.fighters[e.target];
    Sound.sfx('filCreak', 0.5); filDustAt(D.x, 3, Math.sign(G.M.fighters[e.slot].x - D.x));
  },
  // a assinatura: o rival avisou pela corda e a corrida chegou nele
  filSig(e) {
    filTag(e.px, e.py - 84, 'SENTIU NA LINHA', '#ffe3a0', 26);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 16, r1: 210, w: 6, color: FIL_FX_LINEN, life: 0.32 });
    filMedal(e.px, e.py, 66, { n: 12, w: 3, life: 0.42 });
    Sound.sfx('filChord', 0.9); Camera.shake(6, 0.2);
    if (filK4()) Kairos.impactFrame(1, { ink: [20, 18, 27], paper: [255, 246, 224] });
  },
});
