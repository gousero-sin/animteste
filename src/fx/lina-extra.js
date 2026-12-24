// Lina: a carta lançada (PROJ.lnaCarta), o rastro da rasante e os efeitos da pipa em JS/JSD. A carta voa reta,
// girando de leve no próprio eixo (o envelope achata e alarga), com o lacre vermelho e um fio de vento atrás. A rasante
// deixa um rastro largo de papel e ar que segue o quadril durante os quadros vivos do avanço; quando o avanço para no
// primeiro contato ou na parede o rastro encolhe na hora.
'use strict';

// ---------- a carta ----------
function lnaDrawLetter(ctx, x, y, d, t, s = 1) {
  const squash = 0.62 + Math.abs(Math.cos(t * 0.5)) * 0.38;
  // o fio de vento atrás
  ctx.strokeStyle = 'rgba(255,243,204,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const [dy, L] of [[-7, 46], [4, 62], [12, 34]]) { ctx.beginPath(); ctx.moveTo(x - d * 22, y + dy); ctx.lineTo(x - d * (22 + L), y + dy + Math.sin(t * 0.7 + dy) * 2); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(d * 0.06 + Math.sin(t * 0.4) * 0.05); ctx.scale(d * s, s * squash);
  ctx.fillStyle = '#FFF3CC'; ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 2;
  ctx.fillRect(-21, -13, 42, 26); ctx.strokeRect(-21, -13, 42, 26);
  ctx.fillStyle = '#f1dfae'; ctx.beginPath(); ctx.moveTo(-21, 13); ctx.lineTo(0, 1); ctx.lineTo(21, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF3CC'; ctx.beginPath(); ctx.moveTo(-21, -13); ctx.lineTo(0, 4); ctx.lineTo(21, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
  // o selo no canto e o lacre na aba
  ctx.fillStyle = '#FA6046'; ctx.fillRect(10, -10, 8, 9); ctx.lineWidth = 1; ctx.strokeRect(10, -10, 8, 9);
  ctx.fillStyle = '#c8282e'; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = 5 + (i % 2) * 1.2; ctx.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}
PROJ.lnaCarta.draw = (ctx, P, x, y, G) => {
  const d = Math.sign(P.vx) || P.face || 1;
  lnaDrawLetter(ctx, x, y, d, G ? G.frame : P.t || 0);
};

// ---------- o rastro da rasante ----------
// segue o quadril de quem viaja enquanto o golpe for a rasante e o avanço estiver vivo; depois encolhe
FXD.lnaGlideTrail = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age, env) {
    const M = env && env.M, F = M && M.fighters[e.slot], v = typeof G !== 'undefined' && G && G.views ? G.views[e.slot] : null;
    if (!F || !v || !v.S) { e.life = age; return; }
    // um ponto por quadro da simulação (o desenho pode rodar mais vezes por quadro, ou parado na pausa)
    const live = F.st === 'attack' && F.mv === e.mv && !F.lnaStop, tick = M.frame !== e.lastF;
    e.lastF = M.frame;
    if (live && tick) { e.pts.push(v.S.hip.slice()); if (e.pts.length > 14) e.pts.shift(); e.fade = 1; }
    else if (!live && tick) { e.fade = Math.max(0, (e.fade === undefined ? 1 : e.fade) - 0.12); if (e.pts.length) e.pts.shift(); }
    if (e.fade <= 0 || e.pts.length < 2) { if (!live && e.fade <= 0) e.life = age; return; }
    const n = e.pts.length, top = [], bot = [];
    for (let i = 0; i < n; i++) { const p = e.pts[i], w = (6 + 34 * i / (n - 1)) * (e.long ? 1.2 : 1); top.push([p[0], p[1] - 40 - w]); bot.push([p[0], p[1] - 40 + w * 0.7]); }
    ctx.save(); ctx.globalAlpha = 0.55 * e.fade;
    poly(ctx, top.concat(bot.reverse())); ctx.closePath();
    ctx.fillStyle = e.long ? 'rgba(250,96,70,0.35)' : 'rgba(255,218,83,0.35)'; ctx.fill();
    ctx.globalAlpha = 0.9 * e.fade; ctx.strokeStyle = 'rgba(255,243,204,0.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const off of [-24, -4, 14]) { poly(ctx, e.pts.map((p, i) => [p[0], p[1] - 40 + off * (0.3 + 0.7 * i / (n - 1))])); ctx.stroke(); }
    ctx.restore();
  },
};

Object.assign(MVFX_SFX, {
  lnaKiteOutFx: ['lnaFlap', 0.35], lnaKiteCutFx: ['lnaPaperCut', 0.3], lnaSnapOpenFx: ['lnaUnfold', 0.4], lnaGlideFx: ['lnaWind', 0.5], lnaKiteCloseFx: ['lnaClose', 0.5],
});
Object.assign(FXP.moves, {
  // o corte comum: a pipa sai das costas para a mão e corta de cima
  lnaKiteOutFx(F, view) { if (view.extra) view.extra.ribV += 0.6; },
  lnaKiteCutFx(F, view) { const h = view.S.hF; lnaArcAt(h[0] - F.face * 30, h[1] + 20, F.face, 66, -100, 40, 11, 0.2); },
  // a rasante: as varetas abrem de estalo (a abertura vulnerável) e o rastro nasce
  lnaSnapOpenFx(F, view) {
    if (view.extra) view.extra.snap();
    const S = view.S, k = view.extra && view.extra.kite;
    Effects.spawn('lnaRibs', { p: k ? k.top.slice() : S.neck.slice(), n: 4, r: 46, rot: -Math.PI / 2, life: 0.3 });
  },
  lnaGlideFx(F, view) { Effects.spawn('lnaGlideTrail', { slot: F.slot, mv: F.mv, long: F.mv === 'JS~L', pts: [], life: 1.2 }); },
  // Entrega em Mãos: a pipa fecha de estalo para o mergulho
  lnaKiteCloseFx(F, view) { if (view.extra) view.extra.ribV -= 1; lnaScraps(view.S.neck[0], view.S.neck[1], 3, -90, 160, 3, 80); },
});
