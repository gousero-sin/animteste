// Roux: os efeitos dos golpes. O talho sai da mão que está batendo e o leque do sapato que está chutando (lidos do esqueleto).
// Cada combo tem o seu truque de salão: cópias no espelho, prismas do lustre, passos de valsa riscados no chão, o tapete.
'use strict';

Object.assign(MVFX_SFX, {
  ruxSwipeFx: ['ruxSwish', 0.4], ruxCaneFx: ['ruxWhoosh', 0.45], ruxDashFx: ['ruxCape', 0.5], ruxShoeFx: ['ruxWhoosh', 0.4], ruxDiveFx: ['ruxCape', 0.6], ruxPokeFx: ['ruxSwish', 0.35], ruxClapFx: ['ruxClap', 0.7],
  ruxLungeFx: ['ruxSwish', 0.45], ruxRugFx: ['ruxCape', 0.7], ruxNailFx: ['ruxGavel', 0.5], ruxPrismFx: ['ruxGlass', 0.45], ruxWaltzFx: ['ruxCape', 0.5], ruxMirrorFx: ['ruxGlass', 0.4], ruxStompFx: ['ruxShoeBig', 0.4],
  ruxStairFx: ['ruxCape', 0.5], ruxDoorFx: ['ruxCape', 0.6], ruxEyesFx: ['ruxSigh', 0.7], ruxChainFx: ['ruxLinks', 0.8], ruxRiseFx: ['ruxGlass', 0.6], ruxShowFx: ['ruxKey', 0.8], ruxCallFx: ['ruxSigh', 0.5], ruxReelFx: ['ruxLinks', 0.7],
  ruxPanInFx: ['ruxClap', 1], ruxPanFx: ['ruxPorc', 0.9], ruxXCallFx: ['ruxChoir', 0.8], ruxXThrowFx: ['ruxWhoosh', 0.9],
});
// as opções que o golpe deu a este efeito (o motor só passa o lutador e a vista)
function ruxEvO(F, name) {
  const mv = moveOf(F);
  if (mv && mv.ev) for (const e of mv.ev) if (e[1] === name && Math.abs(e[0] - F.mf) <= 1) return e[2] || {};
  return {};
}
const ruxJoint = (S, a, F) => S[a] || (F.face > 0 ? S.hF : S.hB);
// riscos de velocidade da casaca: três fitas que ficam para trás
FXD.ruxCape = {
  layer: 'back', life: 0.3,
  draw(ctx, e, age, env) {
    const S = env.skels && env.skels[e.slot], k = age / e.life;
    if (!S) return;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    [[-54, 9, RUX_FX_RED], [-16, 13, '109,10,29'], [20, 7, RUX_FX_GOLD]].forEach(([dy, w, c], i) => { const x = S.hip[0] - e.dir * 18, y = S.hip[1] + dy, L = (120 + i * 26) * Ease.o(Math.min(1, k * 2)); ruxShape(ctx, [[x, y - w * (1 - k)], [x - e.dir * L, y + 4], [x, y + w * (1 - k)]], `rgb(${c})`, RUX_FX_INK, 1.6); });
  },
};
// a cópia no espelho: silhueta carmesim dentro de uma moldura que fica para trás
FXD.ruxMirror = {
  layer: 'back', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, P = e.S, x = P.hip[0], y = P.hip[1] - 14, s = 44, h = 92;
    ctx.globalAlpha = 1 - k * k; ctx.save(); ctx.beginPath(); ctx.rect(x - s, y - h, s * 2, h * 2); ctx.fillStyle = 'rgba(255,196,204,0.34)'; ctx.fill(); ctx.clip(); ctx.translate(-e.dir * k * 14, 0);
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const [c, w] of [[RUX_FX_INK, 17], [`rgb(${RUX_FX_RED})`, 12]]) { ctx.strokeStyle = c; for (const L of [[P.hip, P.kF, P.fF], [P.hip, P.kB, P.fB], [P.hip, P.neck], [P.sh, P.eF, P.hF], [P.sh, P.eB, P.hB]]) { ctx.lineWidth = L.length === 2 ? w * 1.7 : w; poly(ctx, L); ctx.stroke(); } ctx.fillStyle = c; circle(ctx, P.head[0], P.head[1], w === 17 ? 22 : 19.5); ctx.fill(); ruxShape(ctx, [[P.hip[0] - 13, P.hip[1] - 8], [P.hip[0] + 13, P.hip[1] - 8], [P.kF[0] + 14, P.kF[1] + 26], [P.kB[0] - 14, P.kB[1] + 26]], c, null); for (let i = -1; i < 2; i++) ruxShape(ctx, [[P.head[0] + i * 12 - 7, P.head[1] - 13], [P.head[0] + i * 14, P.head[1] - 36 + Math.abs(i) * 6], [P.head[0] + i * 12 + 7, P.head[1] - 13]], c, null); }
    ctx.restore(); ctx.strokeStyle = RUX_FX_INK; ctx.lineWidth = 9; ctx.strokeRect(x - s, y - h, s * 2, h * 2); ctx.strokeStyle = `rgb(${RUX_FX_GOLD})`; ctx.lineWidth = 5; ctx.strokeRect(x - s, y - h, s * 2, h * 2);
    ruxLine(ctx, [[x - s * 0.7, y - h * 0.2], [x + s * 0.1, y - h * 0.86]], 'rgba(255,255,255,0.7)', 4);
  },
};
const ruxPose2D = S => { const o = {}; for (const j of ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) o[j] = (S[j] || S.neck).slice(0, 2); return o; };
// prismas do lustre: gotas de cristal que caem em roda
FXD.ruxPrisms = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 9, R = (e.r || 90) * Ease.o(Math.min(1, k * 2.4));
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + e.rot + k * 1.4, x = e.p[0] + Math.cos(a) * R, y = e.p[1] + Math.sin(a) * R * 0.42 + k * k * 60, s = 7 + (i % 3) * 3; ruxShape(ctx, [[x, y - s], [x + s * 0.55, y], [x, y + s * 1.7], [x - s * 0.55, y]], i % 2 ? '#ffffff' : i % 4 ? `rgb(${RUX_FX_ROSE})` : `rgb(${RUX_FX_GOLD})`, RUX_FX_INK, 1.6); }
  },
};
// passos de valsa riscados no chão: arcos de sapato
FXD.ruxSteps = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life; ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const u = clamp(k * 3 - i * 0.3, 0, 1); if (!u) continue; for (const [c, w] of [[RUX_FX_INK, 6], [`rgb(${i % 2 ? RUX_FX_RED : RUX_FX_GOLD})`, 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(e.x, -4, 52 + i * 24, 9 + i * 4, 0, i * 1.9, i * 1.9 + 2.6 * u); ctx.stroke(); } }
  },
};

Object.assign(FXP.moves, {
  // ---- garra, bengala, sapato ----
  ruxSwipeFx(F, view) { const o = ruxEvO(F, 'ruxSwipeFx'), h = ruxJoint(view.S, o.a, F), k = o.k || 1, rot = (o.up ? -1.15 : o.low ? 0.15 : 0.42) * F.face; Effects.spawn('ruxTalons', { follow: () => { const q = ruxJoint(view.S, o.a, F); return [q[0] - F.face * 6, q[1]]; }, face: F.face, r: 44 * k, rot, w: 5 * k, life: o.big ? 0.26 : 0.2 }); if (o.low) ruxDustAt(h[0], 4, F.face, pisoY(F) - 3); },
  ruxPokeFx(F, view) { const o = ruxEvO(F, 'ruxPokeFx'), h = ruxJoint(view.S, o.a, F); ruxLanceAt([h[0] - F.face * 34, h[1] + 4], [h[0] + F.face * 34, h[1] - 2], 5, { color: RUX_FX_SILVER }); },
  ruxCaneFx(F, view) { const o = ruxEvO(F, 'ruxCaneFx'), h = view.S.hF, k = o.k || 1; if (o.up) ruxFanAt(F.x + F.face * 14, F.y - 110, F.face, 104 * k, 50, -84, 15 * k, 0.22); else ruxLanceAt([h[0] - F.face * 20, h[1]], [h[0] + F.face * 78 * k, h[1] + (o.low ? 26 : 0)], 8 * k, { ring: 1 }); },
  ruxShoeFx(F, view) { const o = ruxEvO(F, 'ruxShoeFx'), S = view.S; Effects.spawn('ruxFan', { p: S.hip.slice(0, 2), slot: F.slot, foot: S[o.a] ? o.a : 'fF', face: F.face, a0: o.low ? 50 : 82, a1: -4, w: o.big ? 21 : 14, life: o.big ? 0.25 : 0.19 }); if (o.big || o.low) ruxDustAt(F.x, 5, -F.face, pisoY(F) - 3); },
  ruxDashFx(F) { Effects.spawn('ruxCape', { slot: F.slot, dir: F.face, life: 0.3 }); ruxDustAt(F.x - F.face * 30, 5, -F.face, pisoY(F) - 3); },
  ruxDiveFx(F, view) { const o = ruxEvO(F, 'ruxDiveFx'), S = view.S; if (o.side) { Effects.spawn('ruxCape', { slot: F.slot, dir: F.face, life: 0.36 }); ruxTalonsAt(S.hF[0], S.hF[1], F.face, 60, 0.2 * F.face, { w: 7, life: 0.28 }); } else ruxLanceAt([S.hip[0] - F.face * 14, S.hip[1] - 130], [S.hF[0] + F.face * 6, S.hF[1] + 50], o.big ? 17 : 11, { ring: o.big, color: RUX_FX_ROSE, life: 0.2 }); },
  ruxClapFx(F, view) { const h = view.S.hF; Effects.spawn('ring', { p: [h[0], h[1]], r0: 6, r1: 74, w: 5, color: '255,255,255', life: 0.18 }); ruxChipsAt(h[0], h[1], 4, -90, 240, 200); },
  // ---- combos ----
  ruxLungeFx(F, view) { const o = ruxEvO(F, 'ruxLungeFx'), h = view.S.hF, last = o.k === 3; ruxLanceAt([h[0] - F.face * (last ? 130 : 60), h[1] + 3], [h[0] + F.face * (last ? 118 : 84), h[1] - [0, 5, -6, 0][o.k]], last ? 13 : 6 + o.k, { ring: 1, life: last ? 0.24 : 0.15 }); if (last) { Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 7, alpha: 0.3 }); Effects.spawn('ruxCape', { slot: F.slot, dir: F.face, life: 0.34 }); } },
  ruxRugFx(F) { Effects.spawn('ruxRugWave', { x: F.x, dir: F.face, life: 0.34, y: pisoY(F) }); ruxDustAt(F.x + F.face * 110, 6, -F.face, pisoY(F) - 3); },
  ruxNailFx(F, view) { const h = view.S.hF, y = pisoY(F); ruxLanceAt([h[0], h[1] - 90], [h[0] + F.face * 24, y - 4], 12, { life: 0.22 }); Decals.crack(h[0] + F.face * 30, 50, 6, 2); Effects.spawn('ring', { p: [h[0] + F.face * 30, y - 4], r0: 8, r1: 130, squash: 0.18, w: 6, color: RUX_FX_GOLD, life: 0.26 }); },
  ruxPrismFx(F, view) { const o = ruxEvO(F, 'ruxPrismFx'), S = view.S; ruxFanAt(S.hip[0], S.hip[1] - 30, F.face, 92, o.k === 2 ? 60 : -150 + o.k * 40, o.k === 2 ? -100 : 30, 13 + o.k * 3, 0.22); Effects.spawn('ruxPrisms', { p: [S.head[0] + F.face * 30, S.head[1] - 20], r: 80 + o.k * 26, n: 7 + o.k * 3, rot: o.k * 0.5 }); },
  ruxWaltzFx(F) { Effects.spawn('ruxSteps', { x: F.x + F.face * 50 }); Effects.spawn('ruxCape', { slot: F.slot, dir: F.face, life: 0.36 }); },
  ruxMirrorFx(F, view) { Effects.spawn('ruxMirror', { S: ruxPose2D(view.S), dir: F.face }); },
  ruxStompFx(F, view) { const p = view.S.fF, y = pisoY(F); ruxSnapAt(p[0], y - 40, 46, { w: 5 }); Decals.crack(p[0], 64, 7, 2); ruxDustAt(p[0], 8, 0, y - 3); },
  ruxStairFx(F) { for (let i = 0; i < 4; i++) Effects.spawn('ring', { p: [F.x + F.face * 40, F.y - 20 - i * 46], r0: 30, r1: 78 - i * 6, squash: 0.24, w: 5, color: i % 2 ? RUX_FX_GOLD : RUX_FX_RED, life: 0.26 + i * 0.08 }); },
  ruxDoorFx(F) { ruxSnapAt(F.x + F.face * 60, F.y - 92, 58, { tall: 1.6, w: 6, life: 0.4, layer: 'back' }); Effects.spawn('ruxCape', { slot: F.slot, dir: F.face, life: 0.36 }); },
  // ---- especiais ----
  ruxEyesFx(F, view) { Effects.spawn('ruxGlare', { slot: F.slot, life: 0.24 }); void view; },
  ruxChainFx(F) { ruxDustAt(F.x, 6, 0, pisoY(F) - 3); },
  ruxRiseFx(F, view) { const S = view.S; ruxTalonsAt(S.hF[0], S.hF[1], F.face, 70, -1.3 * F.face, { w: 8, life: 0.3 }); ruxDustAt(F.x, 7, 0, pisoY(F) - 3); },
  ruxShowFx(F) { if (!ruxFx3('ruxVitrine', { F })) ruxSnapAt(F.x + F.face * 66, F.y - 98, 50, { tall: 1.8, w: 7, life: 0.5 }); },
  ruxCallFx(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.24, r: 90, n: 12, color: RUX_FX_GOLD }); },
  ruxReelFx(F, view) { if (!ruxFx3('ruxLaco', { F })) ruxLanceAt(view.S.hF, [F.x + F.face * 330, F.y - 100], 5, { color: RUX_FX_GOLD, life: 0.24 }); },
  ruxPanInFx(F, view) { Effects.spawn('charge', { follow: () => view.S.neck, life: 0.34, r: 170, n: 24, color: RUX_FX_GOLD }); },
  ruxPanFx(F) { Effects.spawn('ring', { p: [F.x, F.y - 100], r0: 30, r1: 260, w: 9, color: RUX_FX_GOLD, life: 0.36 }); },
  // ---- passo, pulo, pouso ----
  'land.roux'(F, view, e) { const v = (e && e.v) || 600; if (view.extra && view.extra.land) view.extra.land(v); Sound.sfx('ruxStep', clamp(v / 1500, 0.3, 0.8), { pitch: 0.85 }); },
  'jump.roux'() { Sound.sfx('ruxCape', 0.35); },
  'dash.roux'(F) { Effects.spawn('ruxCape', { slot: F.slot, dir: Math.sign(F.vx) || F.face, life: 0.26 }); Sound.sfx('ruxCape', 0.4); },
});
// o tapete vermelho puxado de baixo dos pés: uma onda de pano
FXD.ruxRugWave = {
  layer: 'back', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, top = [], n = 18, L = 230; for (let i = 0; i <= n; i++) { const u = i / n; top.push([e.x + e.dir * (10 + u * L * (1 - k * 0.5)), e.y - 4 - Math.max(0, Math.sin((u - k * 1.2 + 0.4) * 9)) * 24 * (1 - k)]); }
    ctx.globalAlpha = 1 - k * k; ruxShape(ctx, top.concat([[top[n][0], e.y - 1], [top[0][0], e.y - 1]]), `rgb(${RUX_FX_RED})`, RUX_FX_INK, 2); ruxLine(ctx, top.map(p => [p[0], p[1] + 3]), `rgb(${RUX_FX_GOLD})`, 2.4);
  },
};
// o aviso do Beijo: os olhos riscam o ar (lê sem som)
FXD.ruxGlare = {
  layer: 'front', life: 0.24,
  draw(ctx, e, age, env) {
    const S = env.skels && env.skels[e.slot]; if (!S) return;
    const k = age / e.life, f = Math.sign(S.face) || 1, x = S.head[0] + f * 11, y = S.head[1] + 1, L = 58 * Math.sin(Math.PI * k);
    ruxShape(ctx, [[x - L, y], [x, y - 5], [x + L, y], [x, y + 5]], '#ffffff', `rgb(${RUX_FX_RED})`, 3); ruxShape(ctx, [[x, y - L * 0.5], [x + 4, y], [x, y + L * 0.5], [x - 4, y]], '#ffffff', null);
  },
};
