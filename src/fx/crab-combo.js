// The Ocean Dawn — Chama-Maré: os efeitos dos golpes e dos dez combos fluidos. A pequena estala curto; a gigante abre (um
// brilho na junta, os dedos rangem) e fecha num corte em meia-lua; as patas levantam areia molhada; a casca bate oca; as
// bolhas sobem e estouram. Cada combo fluido tem a sua peça: as castanholas, a corrida de banda, a toca, o aceno que chama
// a maré, a dança do mangue, o sapateado, a casa que empurra, a areia movediça, a bolha grande e o pião de carapaça. Só
// apresentação (Effects, Particles, Kairos sob guarda).
'use strict';

const CRB_C_ORANGE = '240,138,60', CRB_C_CREAM = '240,217,168', CRB_C_SEA = '120,190,215', CRB_C_SAND = [214, 190, 140];
const crbCK = () => typeof Kairos !== 'undefined';
const crbCFoe = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const crbCPt = (view, k, F, dx = 0, dy = -110) => (view && view.S && view.S[k] ? view.S[k].slice() : [F.x + F.face * dx, F.y + dy]);
const crbCFollow = (slot, k, fb) => () => { const v = typeof G !== 'undefined' && G && G.views ? G.views[slot] : null; return v && v.S && v.S[k] ? v.S[k] : fb; };
const crbCTip = (view, F) => (view && view.S && view.S.P ? crbClawTip(view.S) : crbCPt(view, 'hF', F, 110));

// ---------- peças de desenho ----------
// corte em meia-lua da garra gigante: grosso, laranja com miolo creme
FXD.crbCrescent = {
  life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1, W = e.w || 18;
    const a0 = (e.a0 !== undefined ? e.a0 : -60) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, sw = Ease.o(Math.min(1, k * 2.6));
    const end = a0 + (a1 - a0) * sw, start = a0 + (a1 - a0) * Math.max(0, sw - 0.7 - k * 0.2);
    if (Math.abs(end - start) < 0.02) return;
    // lua crescente: o arco de fora inteiro e o de dentro deslocado, grosso no meio e fino nas pontas
    const lune = (r, w) => {
      const n = 16, pts = [];
      for (let i = 0; i <= n; i++) { const a = lerp(start, end, i / n); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      for (let i = n; i >= 0; i--) { const u = i / n, a = lerp(start, end, u), rr = r - w * Math.sin(u * Math.PI) * (0.4 + 0.6 * u); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      return pts;
    };
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
    crbPoly(ctx, lune(R + 3, W + 6), `rgba(29,15,8,${0.8 * (1 - k)})`, null);
    crbPoly(ctx, lune(R, W), `rgba(${e.color || CRB_C_ORANGE},${1 - k})`, null);
    crbPoly(ctx, lune(R - W * 0.08, W * 0.4), `rgba(${CRB_C_CREAM},${1 - k})`, null);
    ctx.restore();
  },
};
// brilho na junta da garra que abre (antecipação) e o rangido
FXD.crbGlint = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = 10 + k * 16;
    ctx.strokeStyle = `rgba(255,240,210,${1 - k})`; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + k; poly(ctx, [[x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4], [x + Math.cos(a) * r, y + Math.sin(a) * r]]); ctx.stroke(); }
  },
};
// a bolha grande em volta de quem foi preso nela (Bolha Grande)
FXD.crbBigBubbleFx = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const D = env.M && env.M.fighters[e.slot];
    if (!D || (D.anim !== 'crbBubbled' && age > 0.15)) { e.life = Math.min(e.life, age); return; }
    const k = Ease.o(Math.min(1, age / 0.12)), x = D.x, y = D.y - 100, r = 96 * k, t = env.time;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + Math.sin(t * 6) * 0.04, 1 - Math.sin(t * 6) * 0.04);
    ctx.strokeStyle = 'rgba(29,15,8,0.8)'; ctx.lineWidth = 5; circle(ctx, 0, 0, r + 1); ctx.stroke();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(0.75, 'rgba(160,215,235,0.16)'); g.addColorStop(1, 'rgba(120,190,215,0.55)');
    ctx.fillStyle = g; circle(ctx, 0, 0, r); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,230,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0.2, 1.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.45, r * 0.2, r * 0.1, -0.7, 0, TAU); ctx.fill();
    ctx.restore();
  },
};
// marcas de patas na areia (o sapateado e a areia movediça)
FXD.crbPawPrints = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.fillStyle = `rgba(150,120,80,${0.5 * (1 - k)})`;
    for (let i = 0; i < (e.n || 3); i++) { const x = e.x + (i - 1) * 14 * (e.face || 1); ctx.beginPath(); ctx.ellipse(x, 0, 5, 1.6, 0, 0, TAU); ctx.fill(); }
  },
};
// o pião: risco circular rente enquanto ele gira sobre a casca
FXD.crbSpinRing = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3);
    ctx.strokeStyle = `rgba(29,15,8,${0.6 * (1 - k)})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 60 + k * 30, age * 30, age * 30 + 4.4); ctx.stroke();
    ctx.strokeStyle = `rgba(${CRB_C_CREAM},${1 - k})`; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  },
};

// ---------- ajudas ----------
function crbCSand(x, y, n, speed = 260, dir = -90, spread = 140) {
  Particles.burst(PT.DEBRIS, x, y, n, { dir, spread, speed, size: 3, life: 0.6, drag: 1.2, grav: 1600, alpha: 0.95, rgb: CRB_C_SAND });
  Particles.burst(PT.DUST, x, y, Math.ceil(n / 2), { dir, spread: spread * 1.2, speed: speed * 0.6, size: 12, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3, rgb: CRB_C_SAND });
}
function crbCBubbles(x, y, n, speed = 160) {
  Particles.burst(PT.GLOW, x, y, n, { dir: -90, spread: 120, speed, size: 5, life: 0.7, drag: 2, grav: -200, alpha: 0.7, rgb: [210, 238, 250] });
}

Object.assign(MVFX_SFX, {
  crbPinchFx: ['crbClick', 0.35], crbClawOpen: ['crbClick', 0.5], crbBigFx: ['whoosh', 0.9], crbScissorFx: ['whoosh', 0.8], crbScoopFx: ['whoosh', 0.7],
  crbLegArc: ['swish', 0.6], crbSandSweep: ['crbBurrow', 0.5], crbFanFx: ['swish', 0.6], crbPuff: ['crbBubble', 0.5], crbSlideFx: ['crbScuttle', 0.8],
  crbSnapFx: ['crbPinch', 0.7], crbDigFx: ['crbBurrow', 0.9], crbEmergeFx: ['crbEmerge', 0.9], crbSkyFx: ['whoosh', 0.8], crbHouseWind: ['crbClick', 0.4],
  crbTurnOver: ['whoosh', 0.6], crbShellLand: ['crbShellHit', 1], crbScuttle: ['crbScuttle', 0.5], crbMalletFx: ['crbClaw', 0.6], crbClawLand: ['crbClaw', 0.7],
  crbCastFx: ['crbClick', 0.6], crbClapFx: ['crbPinch', 0.9], crbCutFx: ['swish', 0.7], crbTocaDig: ['crbBurrow', 0.8], crbTocaSink: ['crbBurrow', 0.7],
  crbTocaPinch: ['crbClick', 0.6], crbTocaYankFx: ['crbEmerge', 1], crbWaveFx: ['whoosh', 0.6], crbGripFx: ['crbClick', 0.6], crbFlingFx: ['whoosh', 1],
  crbTapFx: ['crbStep', 0.6], crbShoveFx: ['crbShellHit', 0.6], crbBuryFx: ['crbBurrow', 0.6], crbStompFx: ['crbStep', 1], crbBigBubble: ['crbBubble', 1],
  crbBigPop: ['crbPop', 1], crbSpinFx: ['whoosh', 0.7], crbXCallFx: ['crbXWave', 0.5], crbXSnapFx: ['crbPinch', 1],
});

Object.assign(FXP.moves, {
  // ---------- a pequena ----------
  crbPinchFx(F, view) {
    const h = crbCPt(view, 'hB', F, 70);
    Effects.spawn('crbSnap', { p: [h[0] + F.face * 10, h[1]], face: F.face, r: 20, w: 6, life: 0.14 });
  },
  // a gigante abre: brilho na junta
  crbClawOpen(F, view) {
    Effects.spawn('crbGlint', { follow: crbCFollow(F.slot, 'hF', crbCPt(view, 'hF', F, 50)), life: 0.28 });
  },
  crbBigFx(F, view) {
    const n = crbCPt(view, 'neck', F, 0, -130);
    Effects.spawn('crbCrescent', { p: [n[0] - F.face * 10, n[1] + 20], r: 104, face: F.face, a0: -80, a1: 30, w: 20, life: 0.18 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 8, alpha: 0.3 });
  },
  crbScissorFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 30, t[1] + 6], r: 110, face: F.face, a0: -30, a1: 18, w: 16, life: 0.16 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.35 });
    crbCSand(F.x - F.face * 30, -4, 4, 220);
  },
  crbScoopFx(F, view) {
    const n = crbCPt(view, 'hip', F, 0, -60);
    Effects.spawn('crbCrescent', { p: n, r: 110, face: F.face, a0: 80, a1: -70, w: 18, life: 0.18 });
    crbCSand(F.x + F.face * 60, -4, 6, 300);
  },
  // ---------- patas ----------
  crbLegArc(F, view) {
    const hip = crbCPt(view, 'hip', F, 0, -80), back = F.mv === 'KB' || F.mv === 'KCB' || F.mv === 'KCF';
    Effects.spawn('crbCrescent', { p: hip, r: 96, face: F.face, a0: back ? 200 : 60, a1: back ? 160 : -12, w: 13, color: CRB_C_CREAM, life: 0.15 });
    crbCSand(F.x, -3, 3, 180);
  },
  crbSandSweep(F) {
    Effects.spawn('crbCrescent', { p: [F.x, -50], r: 100, face: F.face, a0: 150, a1: 25, w: 16, color: '214,190,140', life: 0.16 });
    crbCSand(F.x + F.face * 80, -4, 10, 380, F.face > 0 ? -20 : -160, 60);
  },
  crbFanFx(F, view) { const h = crbCPt(view, 'hip', F, 0, -90); Effects.spawn('crbSpinRing', { p: h, life: 0.25 }); },
  crbScuttle(F) {
    crbCSand(F.x - F.face * 30, -3, 4, 220, F.face > 0 ? -150 : -30, 50);
    Effects.spawn('crbPawPrints', { x: F.x, face: F.face, n: 3, life: 1.2 });
  },
  // ---------- especiais ----------
  crbPuff(F, view) { const h = crbCPt(view, 'head', F, 20, -170); crbCBubbles(h[0] + F.face * 20, h[1] + 14, 4, 120); },
  crbSlideFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 40, t[1]], r: 130, face: F.face, a0: -40, a1: 30, w: 16, life: 0.18 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 14, alpha: 0.4 });
    crbCSand(F.x - F.face * 30, -3, 8, 340, F.face > 0 ? -160 : -20, 50);
  },
  crbSnapFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbSnap', { p: t, face: F.face, r: 54, w: 14, life: 0.24 });
    Effects.spawn('ring', { p: t, r0: 10, r1: 90, w: 4, color: CRB_C_CREAM, life: 0.2 });
    Camera.shake(5, 0.16);
  },
  crbDigFx(F) { crbCSand(F.x, -4, 14, 420); Effects.spawn('ring', { p: [F.x, -2], r0: 10, r1: 90, w: 5, squash: 0.25, color: '214,190,140', life: 0.3 }); },
  crbEmergeFx(F) {
    crbCSand(F.x, -4, 18, 560);
    Effects.spawn('ring', { p: [F.x, -2], r0: 14, r1: 130, w: 6, squash: 0.25, color: '214,190,140', life: 0.34 });
    if (crbCK()) Kairos.debris('rock', F.x, -6, 6, { dir: -90, spread: 120, speed: 600, size: 6, life: 1, color: 'rgb(206,180,128)' });
    Camera.shake(6, 0.2);
  },
  crbSkyFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 30, F.y - 120], r: 120, face: F.face, a0: 70, a1: -80, w: 18, life: 0.2 });
    Effects.spawn('crbSnap', { p: t, face: F.face, r: 40, w: 10, life: 0.2 });
    crbCSand(F.x, -4, 8, 360);
  },
  crbHouseWind(F, view) {
    const ex = view && view.extra;
    if (ex) { ex.shell.va += 0.2 * F.face; ex.shell.vx += 4; }
  },
  crbTurnOver(F, view) { const h = crbCPt(view, 'hip', F, 0, -90); Effects.spawn('crbSpinRing', { p: h, life: 0.3 }); },
  crbShellLand(F) {
    crbCSand(F.x, -4, F.crbShell ? 16 : 6, F.crbShell ? 520 : 260);
    if (F.crbShell) { Effects.spawn('ring', { p: [F.x, -2], r0: 20, r1: 160, w: 6, squash: 0.25, color: CRB_C_CREAM, life: 0.35 }); Camera.shake(F.crbShell === 2 ? 12 : 8, 0.3); }
    if (crbCK() && F.crbShell) Kairos.wave(F.x, -20, { amp: F.crbShell === 2 ? 20 : 12, r: 300, life: 0.35 });
  },
  crbMalletFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 20, F.y - 110], r: 110, face: F.face, a0: -100, a1: 50, w: 22, life: 0.2 });
    crbCSand(t[0], -4, 16, 520);
    Effects.spawn('ring', { p: [t[0], -2], r0: 14, r1: 120, w: 6, squash: 0.25, color: '214,190,140', life: 0.34 });
    if (typeof Decals !== 'undefined') Decals.crack(t[0], 50, 6, 2);
    Camera.shake(8, 0.24);
  },
  crbClawLand(F) { crbCSand(F.x + F.face * 30, -4, 12, 420); Camera.shake(6, 0.2); },
  // ---------- castanholas ----------
  crbCastFx(F, view) {
    const h = crbCPt(view, 'hB', F, 70), t = crbCTip(view, F);
    Effects.spawn('crbSnap', { p: [h[0] + F.face * 8, h[1]], face: F.face, r: 22, w: 6, life: 0.14 });
    Effects.spawn('crbGlint', { p: t, life: 0.18 });
  },
  crbClapFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbSnap', { p: t, face: F.face, r: 70, w: 16, life: 0.26 });
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 20, t[1]], r: 120, face: F.face, a0: -70, a1: 30, w: 20, life: 0.2 });
    if (crbCK()) Kairos.impactFrame(2, { ink: [29, 15, 8], paper: [255, 236, 214] });
  },
  // ---------- corrida de banda ----------
  crbCutFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 30, t[1]], r: 96, face: F.face, a0: -50, a1: 30, w: 14, life: 0.14 });
    crbCSand(F.x - F.face * 30, -3, 5, 300, F.face > 0 ? -160 : -20, 50);
  },
  // ---------- toca ----------
  crbTocaDig(F) { crbCSand(F.x, -4, 14, 460); },
  crbTocaSink(F) {
    const D = crbCFoe(F);
    if (D) { Effects.spawn('crbSinkPile', { slot: D.slot, life: 2 }); crbCSand(D.x, -4, 14, 420); }
  },
  crbTocaPinch(F) {
    const D = crbCFoe(F);
    if (!D) return;
    Effects.spawn('crbSnap', { p: [D.x - F.face * 10, -40], face: F.face, r: 30, w: 8, life: 0.18 });
    crbCSand(D.x, -30, 6, 300);
  },
  crbTocaYankFx(F) {
    crbCSand(F.x, -4, 20, 640);
    Effects.spawn('ring', { p: [F.x + F.face * 60, -2], r0: 20, r1: 180, w: 7, squash: 0.25, color: '214,190,140', life: 0.4 });
    if (crbCK()) { Kairos.debris('rock', F.x + F.face * 60, -8, 8, { dir: -90, spread: 120, speed: 700, size: 7, life: 1.1, color: 'rgb(206,180,128)' }); Kairos.wave(F.x, -40, { amp: 14, r: 280, life: 0.3 }); }
  },
  // ---------- chama a maré ----------
  crbWaveFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 20, F.y - 150], r: 90, face: F.face, a0: 40, a1: -80, w: 14, life: 0.16 });
    Effects.spawn('ring', { p: t, r0: 8, r1: 60, w: 3, color: CRB_C_SEA, life: 0.2 });
    crbCBubbles(t[0], t[1], 3, 140);
  },
  // ---------- dança do mangue ----------
  crbGripFx(F, view) { const t = crbCTip(view, F); Effects.spawn('crbSnap', { p: t, face: F.face, r: 40, w: 10, life: 0.2 }); },
  crbFlingFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbCrescent', { p: [F.x + F.face * 10, t[1]], r: 130, face: F.face, a0: -120, a1: 30, w: 22, life: 0.22 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 14, alpha: 0.4 });
  },
  // ---------- sapateado ----------
  crbTapFx(F, view) {
    const f = crbCPt(view, F.mf % 8 < 4 ? 'fF' : 'fB', F, 70, -30);
    crbCSand(f[0], -4, 5, 300, -90 + F.face * 30, 80);
    Effects.spawn('crbPawPrints', { x: f[0], face: F.face, n: 2, life: 1 });
  },
  // ---------- empurra-casa ----------
  crbShoveFx(F, view) {
    const ex = view && view.extra, n = crbCPt(view, 'neck', F, 0, -130);
    if (ex) { ex.shell.vx += 6; ex.shell.va += 0.12 * F.face; }
    Effects.spawn('ring', { p: [n[0] + F.face * 30, n[1] + 30], r0: 14, r1: 90, w: 5, color: F.crbShell ? CRB_C_CREAM : CRB_C_ORANGE, life: 0.22 });
    crbCSand(F.x - F.face * 30, -3, 4, 260);
  },
  // ---------- areia movediça ----------
  crbBuryFx(F) {
    const D = crbCFoe(F);
    if (!D) return;
    if (F.mf < 14) Effects.spawn('crbSinkPile', { slot: D.slot, life: 2 });
    crbCSand(D.x, -10, 12, 380, F.face > 0 ? -40 : -140, 70);
  },
  crbStompFx(F) {
    const D = crbCFoe(F), x = D ? D.x : F.x + F.face * 90;
    crbCSand(x, -4, 18, 560);
    Effects.spawn('ring', { p: [x, -2], r0: 16, r1: 150, w: 6, squash: 0.25, color: '214,190,140', life: 0.34 });
    if (typeof Decals !== 'undefined') Decals.crack(x, 60, 7, 3);
    if (crbCK()) Kairos.wave(x, -30, { amp: 14, r: 300, life: 0.3 });
  },
  // ---------- bolha grande ----------
  crbBigBubble(F, view) {
    const D = crbCFoe(F), h = crbCPt(view, 'head', F, 20, -170);
    if (D) Effects.spawn('crbBigBubbleFx', { slot: D.slot, life: 1.2 });
    crbCBubbles(h[0] + F.face * 16, h[1] + 10, 8, 220);
  },
  crbBigPop(F) {
    const D = crbCFoe(F), x = D ? D.x : F.x, y = D ? D.y - 100 : F.y - 100;
    Effects.spawn('crbBurst', { p: [x, y], r: 110, n: 18, life: 0.4 });
    Particles.burst(PT.DUST, x, y, 16, { spread: 360, speed: 520, size: 10, life: 0.6, alpha: 0.6, grow: 1.3, drag: 2.6, rgb: [236, 246, 250] });
    if (crbCK()) Kairos.wave(x, y, { amp: 18, r: 340, life: 0.35 });
  },
  // ---------- supremo: o aceno que chama a maré e a pinça que segura ----------
  crbXCallFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('ring', { p: t, r0: 10, r1: 120, w: 4, color: CRB_C_SEA, life: 0.5 });
    crbCBubbles(t[0], t[1], 6, 200);
  },
  crbXSnapFx(F, view) {
    const t = crbCTip(view, F);
    Effects.spawn('crbSnap', { p: t, face: F.face, r: 60, w: 14, life: 0.26 });
    Camera.shake(6, 0.2);
  },
  // ---------- carapaça giratória ----------
  crbSpinFx(F) { Effects.spawn('crbSpinRing', { p: [F.x, -20], life: 0.3 }); crbCSand(F.x, -3, 8, 380); },
});
