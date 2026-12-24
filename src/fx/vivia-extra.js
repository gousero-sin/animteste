// Vívia: o JARDIM na tela e os eventos dele. As plantas moram na simulação (F.vivPl) e as vinhas são corpos do MoveGo
// (F.vivW); aqui só se desenha o que está lá. Duas entradas persistentes por Vívia, mantidas por vivFxGardenKeep (chamada
// pelo passo da vista): FXD.vivJardim (camada de trás: semente correndo sob a terra, broto de espinhos, muda, árvore de
// copa) e FXD.vivVinhas (as vinhas: paradas atrás, chicoteando, laçando ou presas ao rival por cima).
'use strict';

// presentação de cada planta (id → dados): o x de onde a semente saiu, o quadro do último golpe e o da última troca de estágio
const VIV_FX_PL = new Map();
const vivFxPl = (slot, id) => { const key = slot * 1e6 + id; let d = VIV_FX_PL.get(key); if (!d) { d = { x0: null, hit: -9, pop: -9 }; VIV_FX_PL.set(key, d); } return d; };
const VIV_TREE_BLOBS = [[0, -168, 46], [-42, -150, 33], [42, -152, 33], [-24, -200, 32], [26, -198, 31], [0, -222, 24], [-54, -176, 22], [54, -178, 22]];

function vivFxGardenKeep(F) {
  if (typeof Effects === 'undefined' || !F || !F.vivPl) return;
  let g = false, v = false;
  for (const e of Effects.list) if (e.slot === F.slot) { if (e.type === 'vivJardim') g = true; else if (e.type === 'vivVinhas') v = true; }
  if (!g) Effects.spawn('vivJardim', { slot: F.slot, life: 1e9, layer: 'back' });
  if (!v) Effects.spawn('vivVinhas', { slot: F.slot, life: 1e9, layer: 'front' });
}
// a Vívia dona da entrada (null = acabou: a entrada morre)
function vivFxOwner(e, age, env) {
  const M = env && env.M, F = M && M.fighters[e.slot];
  if (M && (!F || F.char !== 'vivia')) { e.life = age; return null; }
  return F && F.vivPl && !(M && vivStale(F, M)) ? F : null;
}

// ---------- as plantas ----------
function vivFxMound(ctx, x, w, h) {
  ctx.fillStyle = '#4a3220'; ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(x, 1, w, h, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b4a2c';
  for (let i = 0; i < 3; i++) { circle(ctx, x + (i - 1) * w * 0.5, -h * 0.55 + (i % 2) * 2, 2.2); ctx.fill(); }
}
// a semente que corre por baixo da terra: o sulco rachado desde a mão e o montinho que anda
function vivFxTravel(ctx, p, d, t) {
  const x0 = d.x0 === null ? p.x : d.x0, bob = Math.abs(Math.sin(t * 22)) * 2;
  ctx.strokeStyle = 'rgba(15,20,12,0.7)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  const n = Math.max(2, Math.round(Math.abs(p.x - x0) / 14)), pts = [];
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, p.x, i / n), -1 + (i % 2 ? -1.5 : 1)]);
  poly(ctx, pts); ctx.stroke();
  vivFxMound(ctx, p.x, 13, 7 + bob);
  vivDGlow(ctx, [p.x, -6], 18, 0.6, VIV_SAP);
}
// a semente plantada: o montinho com a casca rachando e a pontinha verde
function vivFxSeed(ctx, p, g, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 4 + p.id);
  // o anel de seiva no chão: a semente se lê em qualquer piso
  ctx.strokeStyle = `rgba(${VIV_SAP},${0.3 + 0.25 * pulse})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(p.x, 0, 24 + 3 * pulse, 4.5, 0, 0, TAU); ctx.stroke();
  vivFxMound(ctx, p.x, 17, 8);
  ctx.beginPath(); ctx.ellipse(p.x, -8, 5.5, 3.8, -0.3, 0, TAU);
  ctx.fillStyle = '#8a6440'; ctx.fill(); ctx.strokeStyle = VIV_INK; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,236,190,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p.x - 1, -9, 2.6, 1.4, -0.3, Math.PI, TAU * 0.9); ctx.stroke();
  vivDLeaf(ctx, [p.x + 2, -10], -1.2, 5 + 7 * g, 2.6, '#b6ea8a', 0.7, false);
  vivDGlow(ctx, [p.x, -8], 18, 0.35 + 0.2 * pulse, VIV_SAP);
}
// o broto: caule curvo, duas folhas de semente e os espinhos (em pé quando acabaram de espetar)
function vivFxSprout(ctx, p, g, t) {
  const H = lerp(22, 44, g), f = p.f, x = p.x, sw = Math.sin(t * 1.6 + p.id) * 2;
  // o tufo de capim na base
  for (let i = 0; i < 5; i++) { const dx = (i - 2) * 4.5, h = 8 + (i % 2) * 5; vivDLine(ctx, [[x + dx, 1], [x + dx * 1.6 + sw * 0.3, -h]], 1.8, i % 2 ? '#7bc86c' : '#47693c'); }
  const stem = catmullPts([[x, 0], [x + f * 3, -H * 0.5], [x - f * 2 + sw, -H]], 3);
  vivDLine(ctx, stem, 3.6, '#47693c');
  const thorn = p.thorn > 0 ? 1 : 0, tl = thorn ? 10 : 5;
  for (let i = 1; i <= 4; i++) {
    const q = stem[Math.round(i * (stem.length - 1) / 5)], s = i % 2 ? 1 : -1;
    vivDFill(ctx, [[q[0] - 1.6, q[1] + 2], [q[0] + s * tl, q[1] - tl * 0.5], [q[0] + 1.6, q[1] - 2]], thorn ? '#3a281a' : '#5a3f2a', VIV_INK, 1);
  }
  const top = stem[stem.length - 1];
  vivDLeaf(ctx, top, -Math.PI / 2 - 0.9 - g * 0.2, 10 + 6 * g, 4.4, '#7bc86c', 0.9);
  vivDLeaf(ctx, top, -Math.PI / 2 + 0.9 + g * 0.2, 10 + 6 * g, 4.4, '#b6ea8a', 0.9);
  if (thorn) vivDGlow(ctx, [x, -H * 0.5], 26, 0.5, '255,160,120');
}
// a muda: tronco fino, dois galhos com tufos e a ponta nova
function vivFxSapling(ctx, p, g, t) {
  const H = lerp(62, 98, g), f = p.f, x = p.x, sw = Math.sin(t * 1.3 + p.id) * 3;
  const pts = catmullPts([[x, 2], [x - f * 2, -H * 0.5], [x + f * 3 + sw, -H]], 3);
  const st = vivDStrip(pts, u => 9 * (1 - u * 0.6));
  vivDFill(ctx, st.outline, '#5a3f2a', VIV_INK, 1.8);
  ctx.strokeStyle = 'rgba(124,90,60,0.95)'; ctx.lineWidth = 1.4; poly(ctx, st.L.slice(1, -1)); ctx.stroke();
  const pal = VIV_FX_PAL[0];
  for (const [u, s] of [[0.55, -1], [0.75, 1]]) {
    const q = pts[Math.round(u * (pts.length - 1))], e = [q[0] + s * f * 24 + sw * 0.5, q[1] - 16];
    vivDLine(ctx, [q, e], 2.6, '#5a3f2a');
    for (let i = 0; i < 4; i++) vivDLeaf(ctx, e, -Math.PI / 2 + s * f * 0.5 + (i - 1.5) * 0.7, 13 + (i % 2) * 3, 5, pal[i % 4], 1);
  }
  const top = pts[pts.length - 1];
  for (let i = 0; i < 5; i++) vivDLeaf(ctx, top, -Math.PI / 2 + (i - 2) * 0.55, 15 + (i % 2) * 4, 5.4, pal[(i + 1) % 4], 1);
}
// a árvore: tronco de raízes abertas, dois galhos para a copa, a copa de tufos fundidos num contorno só, flores
function vivFxTree(ctx, p, g, t, d) {
  const f = p.f, x = p.x, sw = Math.sin(t * 1.1 + p.id) * 4, s = 0.86 + 0.14 * g;
  // as raízes do pé e o tronco
  for (const r of [-1, 1]) vivDLine(ctx, [[x + r * 8, -10], [x + r * 22, -2], [x + r * 30, 1]], 4, '#5a3f2a');
  const trunk = catmullPts([[x, 2], [x + f * 4, -60 * s], [x - f * 2 + sw * 0.4, -128 * s]], 4);
  const st = vivDStrip(trunk, u => 24 * (1 - u * 0.5));
  vivDFill(ctx, st.outline, vivDLin(ctx, st.L[0], st.R[0], [[0, '#7c5a3c'], [0.55, '#5a3f2a'], [1, '#3a281a']]), VIV_INK, 2.4);
  ctx.strokeStyle = 'rgba(15,20,12,0.4)'; ctx.lineWidth = 1.1;
  for (let i = 1; i < 6; i++) { const q = trunk[Math.round(i * (trunk.length - 1) / 7)]; poly(ctx, [[q[0] - 7, q[1] + 6], [q[0] - 2, q[1]], [q[0] + 4, q[1] + 7]]); ctx.stroke(); }
  const fork = trunk[trunk.length - 3];
  vivDLine(ctx, [fork, [x - 34 + sw, -150 * s]], 6, '#5a3f2a');
  vivDLine(ctx, [fork, [x + 34 + sw, -156 * s]], 6, '#5a3f2a');
  // a copa: contorno grosso de todos os tufos, depois o recheio (os traços de dentro somem) e a luz de cima
  const hurt = d.hit > t - 0.25 ? 1 - (t - d.hit) / 0.25 : 0, shake = hurt * Math.sin(t * 60) * 4, torn = p.held > 0;
  const blobs = VIV_TREE_BLOBS.filter((b, i) => !(torn && i === 6 + (p.id % 2)));
  const at = b => [x + b[0] * s + sw * (-b[1] / 220) + shake, b[1] * s];
  ctx.fillStyle = VIV_INK;
  for (const b of blobs) { const q = at(b); circle(ctx, q[0], q[1], b[2] * s + 2.4); ctx.fill(); }
  for (const b of blobs) {
    const q = at(b), gr = ctx.createRadialGradient(q[0] - b[2] * 0.3, q[1] - b[2] * 0.4, b[2] * 0.1, q[0], q[1], b[2] * s);
    gr.addColorStop(0, hurt > 0.5 ? '#d8f0b0' : '#7bc86c'); gr.addColorStop(0.7, '#3f7a3a'); gr.addColorStop(1, '#2f4a2a');
    ctx.fillStyle = gr; circle(ctx, q[0], q[1], b[2] * s); ctx.fill();
  }
  // as folhas que saem da borda e as flores
  const rr = rng(p.id * 13 + 7);
  for (let i = 0; i < 14; i++) {
    const b = blobs[i % blobs.length], q = at(b), a = rr() * TAU;
    vivDLeaf(ctx, [q[0] + Math.cos(a) * b[2] * s * 0.85, q[1] + Math.sin(a) * b[2] * s * 0.85], a + Math.sin(t * 2 + i) * 0.15, 11, 4, i % 3 ? '#7bc86c' : '#b6ea8a', 0.9, false);
  }
  for (let i = 0; i < 6; i++) {
    const b = blobs[(i * 3) % blobs.length], q = at(b), a = rr() * TAU, r = b[2] * s * rr() * 0.7, c = [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r];
    ctx.fillStyle = '#f6c6d6';
    for (let j = 0; j < 5; j++) { circle(ctx, c[0] + Math.cos(j * 1.26) * 2.6, c[1] + Math.sin(j * 1.26) * 2.6, 2); ctx.fill(); }
    ctx.fillStyle = '#e8c069'; circle(ctx, c[0], c[1], 1.4); ctx.fill();
  }
  if (torn) { const q = at(VIV_TREE_BLOBS[6 + (p.id % 2)]); vivDLine(ctx, [[q[0] * 0.5 + x * 0.5, q[1] + 20], [q[0], q[1] + 6]], 2.4, '#7c5a3c'); }
}
function vivFxPlant(ctx, F, p, t) {
  const d = vivFxPl(F.slot, p.id);
  if (vivTraveling(p)) { vivFxTravel(ctx, p, d, t); return; }
  const a0 = VIV_AGE[p.st], a1 = p.st < VIV_TREE ? VIV_AGE[p.st + 1] : a0 + 1, g = clamp((p.age - a0) / (a1 - a0), 0, 1);
  // a troca de estágio dá um pulinho de crescimento
  const pop = t - d.pop < 0.4 ? Math.sin((t - d.pop) / 0.4 * Math.PI) * 0.12 : 0;
  ctx.save();
  ctx.fillStyle = 'rgba(15,20,12,0.22)'; ctx.beginPath(); ctx.ellipse(p.x, 1, 18 + p.st * 14, 4, 0, 0, TAU); ctx.fill();
  if (pop) { ctx.translate(p.x, 0); ctx.scale(1 - pop * 0.4, 1 + pop); ctx.translate(-p.x, 0); }
  if (p.st === VIV_SEED) vivFxSeed(ctx, p, g, t);
  else if (p.st === VIV_SPROUT) vivFxSprout(ctx, p, g, t);
  else if (p.st === VIV_SAPLING) vivFxSapling(ctx, p, g, t);
  else vivFxTree(ctx, p, g, t, d);
  ctx.restore();
}
FXD.vivJardim = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const F = vivFxOwner(e, age, env);
    if (!F) return;
    const t = Effects.time;
    for (const p of F.vivPl) vivFxPlant(ctx, F, p, t);
    // as vinhas paradas ficam atrás dos lutadores
    for (const p of F.vivPl) if (F.vivVon[p.slot] && F.vivVm[p.slot] === VIV_V_IDLE) vivFxVine(ctx, F, p, t, false);
  },
};

// ---------- as vinhas (do mundo do MoveGo) ----------
function vivFxVinePts(F, s) {
  const W = vivWorld(F), st = W.st, pts = [], o0 = W.bo(s * VIV_SB);
  pts.push([st[o0 + MG_B_X], st[o0 + MG_B_Y]]);
  for (let k = 1; k <= VIV_LINKS; k++) {
    const o = W.bo(s * VIV_SB + k), h = st[o + MG_B_HALF];
    pts.push([st[o + MG_B_X] + st[o + MG_B_C] * h, st[o + MG_B_Y] + st[o + MG_B_S] * h]);
  }
  return pts;
}
function vivFxVine(ctx, F, p, t, active) {
  if (!F.vivW || typeof vivWorld !== 'function') return;
  const s = p.slot, pts = vivFxVinePts(F, s);
  if (!pts.every(q => Number.isFinite(q[0]) && Number.isFinite(q[1]))) return;
  const grow = 0.45 + 0.55 * Math.min(1, (p.grown || 0) / 40), mode = F.vivVm[s];
  if (active) {
    // o chicote acende a seiva ao longo da vinha; o laço abre a argola na ponta
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
    ctx.strokeStyle = `rgba(${VIV_SAP},0.6)`; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    poly(ctx, catmullPts(pts, 2)); ctx.stroke(); ctx.restore();
  }
  vivDVineStrand(ctx, pts, 9 * grow, VIV_C, mode === VIV_V_IDLE ? 0.6 : 1, true, t * 60, s);
  const tip = pts[pts.length - 1];
  if (mode === VIV_V_LACO) {
    ctx.strokeStyle = VIV_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(tip[0] + p.f * 10, tip[1], 14, 9, t * 6, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#47693c'; ctx.lineWidth = 3; ctx.stroke();
  }
}
// o rival enlaçado: três voltas de vinha em volta do tronco dele, com folhas, e a vinha esticada até a planta
function vivFxCoil(ctx, F, O, t) {
  const cx = O.x, cy = O.y - 96, taut = clamp(F.vivBslip / 20, 0, 1);
  for (let i = 0; i < 3; i++) {
    const y = cy - 26 + i * 24, rx = 30 - i * 2, ph = t * 3 + i;
    ctx.save(); ctx.translate(cx, y); ctx.rotate(0.18 * (i % 2 ? 1 : -1));
    ctx.strokeStyle = VIV_INK; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.ellipse(0, 0, rx, 9, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = taut > 0.5 ? '#7c8a3c' : '#47693c'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(150,200,120,0.7)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(0, -1.5, rx, 9, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    vivDLeaf(ctx, [Math.cos(ph) * rx, Math.sin(ph) * 9], ph + 1.2, 10, 3.6, '#7bc86c', 0.9, false);
    ctx.restore();
  }
  if (taut > 0) vivDGlow(ctx, [cx, cy], 50, taut * 0.5, '255,200,140');
}
FXD.vivVinhas = {
  layer: 'front', life: 1e9,
  draw(ctx, e, age, env) {
    const F = vivFxOwner(e, age, env);
    if (!F) return;
    const t = Effects.time;
    for (const p of F.vivPl) if (F.vivVon[p.slot] && F.vivVm[p.slot] !== VIV_V_IDLE) vivFxVine(ctx, F, p, t, true);
    if (F.vivBs >= 0) { const O = env.M.fighters[1 - F.slot]; if (O) vivFxCoil(ctx, F, O, t); }
  },
};

// ---------- os eventos do jardim ----------
const vivFxPlantTop = st => [-10, -34, -90, -170][st] || -20;
Object.assign(FXP.events, {
  // a mão planta: a terra pula onde a semente entra (a corrida por baixo está no desenho do jardim)
  vivPlant(e) {
    const d = vivFxPl(e.slot, e.id);
    d.x0 = e.x0; d.pop = Effects.time; d.hit = -9;
    vivSoilAt(e.x0, 5, 0);
    Sound.sfx('vivPop', 0.6);
  },
  vivSeedLand(e) { vivSoilAt(e.px, 6, 0); Effects.spawn('ring', { p: [e.px, -4], r0: 6, r1: 50, w: 3, squash: 0.25, color: VIV_SAP, life: 0.25 }); Sound.sfx('vivPop', 0.7, { pitch: 1.2 }); },
  // subiu de estágio: o pulinho, as folhas e a nota da kalimba (mais aguda a cada estágio)
  vivStage(e) {
    const d = vivFxPl(e.slot, e.id), y = vivFxPlantTop(e.st);
    d.pop = Effects.time;
    vivLeavesAt(e.px, y, 3 + e.st * 2, -90, 180 + e.st * 40, 0, { spread: 140 });
    Sound.sfx('vivSprout', 0.5 + e.st * 0.12, { k: e.st * 2 });
    if (e.st === VIV_TREE) {
      Effects.spawn('vivBloom', { p: [e.px, -200], r: 40, life: 0.7 });
      Effects.spawn('vivPollenCloud', { p: [e.px, -180], n: 18, r: 60, life: 1.4 });
      vivTag(e.px, -260, 'ÁRVORE', '#c8ff7a', 22);
      Sound.sfx('vivKalimba', 0.7, { k: 3 });
    }
  },
  // a planta apanhou: lascas, folhas caindo e o tranco
  vivPlantHit(e) {
    const d = vivFxPl(e.slot, e.id), y = vivFxPlantTop(e.st) * 0.6;
    d.hit = Effects.time;
    if (e.st >= VIV_SAPLING) vivChipsAt(e.px, y, 5, -90, 300, 4);
    vivLeavesAt(e.px, vivFxPlantTop(e.st), 4 + e.st, -90, 200, 0, { spread: 200 });
    Sound.sfx(e.st >= VIV_SAPLING ? 'vivWood' : 'vivSnap', 0.5);
  },
  // a copa segurou um projétil: as folhas estouram e o anel verde
  vivCatch(e) {
    vivLeavesAt(e.px, e.py, 10, -90, 360, 0, { spread: 360 });
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 90, w: 5, color: VIV_SAP, life: 0.25 });
    Sound.sfx('vivRustle', 0.9);
    vivTag(e.px, e.py - 60, 'A COPA SEGUROU', '#c8ff7a', 18);
  },
  // a árvore caiu para muda: a copa explode em folhas, lascas e o baque
  vivFell(e) {
    vivLeavesAt(e.px, -170, 22, -90, 420, 0, { spread: 300, life: 1.4 });
    vivChipsAt(e.px, -120, 10, -90, 380, 5);
    Sound.sfx('vivFall', 0.9);
    Camera.shake(5, 0.2);
    vivTag(e.px, -250, 'DERRUBOU A COPA', '#ffb38a', 20);
  },
  // a quarta semente substitui a mais velha: ela murcha (folhas de outono caem)
  vivWither(e) { vivLeavesAt(e.px, vivFxPlantTop(e.st), 5 + e.st * 2, -90, 120, 1, { spread: 160, life: 1.5 }); Sound.sfx('vivRustle', 0.5, { pitch: 0.7 }); },
  // arrancada: terra, raízes e o rasgo
  vivUproot(e) {
    vivSoilAt(e.px, 10, 0);
    vivChipsAt(e.px, -20, 6 + e.st * 2, -90, 420, 4.5);
    vivLeavesAt(e.px, vivFxPlantTop(e.st), 6 + e.st * 3, -90, 300, 1, { spread: 220 });
    Sound.sfx('vivUproot', 0.9);
    if (e.st >= VIV_SAPLING) vivTag(e.px, -200, 'ARRANCOU', '#ffb38a', 20);
  },
  // a muda ganhou a vinha
  vivVine(e) { vivLeavesAt(e.px, -60, 4, -90, 160, 0); Sound.sfx('vivSprout', 0.5, { k: 4 }); },
  vivLash(e) { Sound.sfx('vivWhip', 0.7, { pitch: 1 + (e.id % 3) * 0.05 }); },
  vivLaco(e) { Sound.sfx('vivWhip', 0.8, { pitch: 0.8 }); },
  // os espinhos do broto saem em leque
  vivThorn(e) { Effects.spawn('vivThornSpray', { p: [e.px, -30], dir: 0, life: 0.24 }); Sound.sfx('vivThorn', 0.8); },
  // a vinha bateu na defesa e voltou (o reflexo comum desenha o brilho)
  vivVineBack(e) { vivChipsAt(e.px, e.py, 4, -90, 260, 3); Sound.sfx('vivSnap', 0.6, { pitch: 0.8 }); },
  // os acertos da vinha (o impacto vem do hit); o laço que pega ganha o anel
  vivLashHit(e) { if (e.r === 'hit') Effects.spawn('vivLashStreak', { p: [e.px, e.py], dir: e.dir || 1, life: 0.2 }); },
  vivLacoHit(e) { if (e.r === 'hit') Effects.spawn('ring', { p: [e.px, e.py], r0: 50, r1: 16, w: 5, color: '71,105,60', life: 0.2 }); },
  // enlaçou: o rangido da fibra e o aviso
  vivBind(e, G) {
    const O = G.M.fighters[e.target];
    Effects.spawn('ring', { p: [e.px, e.py], r0: 60, r1: 20, w: 6, color: VIV_SAP, life: 0.25 });
    vivLeavesAt(e.px, e.py, 6, -90, 240, 0, { spread: 300 });
    Sound.sfx('vivBind', 1);
    if (O) vivTag(O.x, O.y - 230, 'ENLAÇADO', '#c8ff7a', 24);
  },
  // soltou: rompida pelo rival (estala e as fibras voam) ou só desfeita
  vivUnbind(e, G) {
    const O = G.M.fighters[1 - e.slot];
    if (!O) return;
    if (e.why === 'snap' || e.why === 'jump' || e.why === 'lift') {
      vivLeavesAt(O.x, O.y - 100, 10, -90, 380, 0, { spread: 360 });
      vivChipsAt(O.x, O.y - 100, 6, -90, 340, 3);
      Sound.sfx('vivTear', 0.9);
      if (e.why === 'snap') vivTag(O.x, O.y - 230, 'ROMPEU A VINHA', '#ffb38a', 20);
    } else { vivLeavesAt(O.x, O.y - 100, 5, -90, 160, 0, { spread: 300 }); Sound.sfx('vivRustle', 0.5); }
  },
  // a Florada: cada copa solta a semente dela
  vivFlorada(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('vivKalimba', 0.6, { k: 2 });
    if (F && F.vivPl) for (const p of F.vivPl) if (p.st === VIV_TREE && !vivTraveling(p)) { Effects.spawn('vivBloom', { p: [p.x, -196], r: 30, life: 0.45 }); vivLeavesAt(p.x, -196, 5, -90, 200, 2, { petal: 1 }); }
    if (e.n > 1) vivTag(F ? F.x : 0, -260, 'FLORADA ×' + e.n, '#f6c6d6', 20);
  },
  // a Rega: a chuva de seiva em cada planta perto
  vivRega(e, G) {
    const F = G.M.fighters[e.slot];
    Sound.sfx('vivRain', 0.9);
    if (F && F.vivPl) for (const p of F.vivPl) if (Math.abs(p.x - e.px) <= VIV_REGA_R) {
      Particles.burst(PT.GLOW, p.x, vivFxPlantTop(p.st) - 60, 12, { dir: 90, spread: 30, speed: 260, size: 4, life: 0.6, alpha: 0.8, grav: 600, drag: 1, rgb: VIV_SAP_ARR });
      Effects.spawn('vivPollenCloud', { p: [p.x, vivFxPlantTop(p.st)], n: 8, r: 26, life: 1 });
    }
    if (e.n) vivTag(F ? F.x : e.px, -240, 'REGOU ×' + e.n, '#c8ff7a', 20);
  },
  // a Casca de Carvalho segurou um golpe e rachou
  vivBarkCrack(e) { vivChipsAt(e.px, e.py, 10, -90, 420, 5); Sound.sfx('vivBarkCrack', 1); Camera.shake(4, 0.14); },
});
