// Mestre das Marionetes — supremo O TÍTERE. A cortina vermelha fecha a tela e reabre num PROSCÊNIO de madeira (colunas,
// frontão, sanefa com franja dourada, tábuas no chão), em cor cheia, com um foco de luz no rival. Os cinco fios largam o
// Lasca e atam cabeça, pulsos e joelhos do rival, erguido um palmo; o mestre move a cruzeta e o rival obedece: cinco
// figuras de dança forçada. O Lasca sobe no ombro do mestre, recebe uma cruzeta pequena e dá dois puxões; por fim a
// tesoura corta os fios um a um e o rival desaba como madeira. Só apresentação: o roteiro de posições e danos está em
// moves/puppeteer-special.js (CINE.mrnTitere); o Lasca da cena é posto pelo aparelho (mrnCineDoll).
'use strict';

const mrnCineOn = M => M && M.cine && M.cine.id === 'mrnTitere';
const mrnCineF = env => env.M.cine.f + (env.alpha || 0);
const MRN_X_HALF = 430, MRN_X_TOP = -500;
// os cinco fios: junta do rival e o quadro da cena em que a tesoura corta cada um
const MRN_X_TIES = [['hF', 245], ['hB', 250], ['kF', 255], ['kB', 260], ['head', MRN_X_FINAL]];

// as duas metades da cortina (0 aberta, 1 fechada), com pregas e a barra dourada
function mrnXCurtain(ctx, cx, k, top, bottom) {
  if (k < 0.01) return;
  const W = 1500;
  for (const sd of [-1, 1]) {
    const x0 = cx + sd * W, x1 = cx + sd * W * (1 - k), a = Math.min(x0, x1), w = Math.abs(x1 - x0);
    const g = ctx.createLinearGradient(a, 0, a + w, 0);
    for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 2 ? '#b3261e' : '#7f1711');
    ctx.fillStyle = g; ctx.fillRect(a, top, w, bottom - top);
    ctx.fillStyle = '#e6c15a'; ctx.fillRect(a, bottom - 26, w, 10);
    ctx.fillStyle = 'rgba(26,15,36,0.9)'; ctx.fillRect(x1 - (sd > 0 ? 0 : 8), top, 8, bottom - top);
  }
}
// o proscênio: fundo de palco, tábuas, colunas, frontão e a sanefa; o foco de luz desce no rival
FXD.mrnXScene = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mrnCineOn(M)) { e.life = age; return; }
    const f = mrnCineF(env), on = clamp((f - 30) / 6, 0, 1) * (1 - clamp((f - 284) / 14, 0, 1)), cx = e.cx;
    if (on < 0.01) return;
    const D = M.fighters[1 - M.cine.a];
    ctx.save(); ctx.globalAlpha = on;
    // pano de fundo pintado: noite ameixa com estrelas de purpurina
    const bg = ctx.createLinearGradient(0, MRN_X_TOP, 0, 0);
    bg.addColorStop(0, '#120a1e'); bg.addColorStop(0.7, '#2a1848'); bg.addColorStop(1, '#3a2468');
    ctx.fillStyle = bg; ctx.fillRect(cx - 1600, MRN_X_TOP - 900, 3200, -MRN_X_TOP + 900);
    const rr = rng(e.seed);
    ctx.fillStyle = 'rgba(255,240,176,0.8)';
    for (let i = 0; i < 40; i++) { const x = cx + (rr() - 0.5) * 2 * MRN_X_HALF, y = MRN_X_TOP + 60 + rr() * 380; circle(ctx, x, y, 1 + rr() * 1.6 + Math.sin(f * 0.1 + i) * 0.5); ctx.fill(); }
    // as tábuas do palco
    ctx.fillStyle = '#6b4423'; ctx.fillRect(cx - 1600, -2, 3200, 400);
    ctx.strokeStyle = '#3d2612'; ctx.lineWidth = 3;
    for (let i = -12; i <= 12; i++) { poly(ctx, [[cx + i * 70, -2], [cx + i * 120, 400]]); ctx.stroke(); }
    ctx.strokeStyle = '#9a6a3a'; ctx.lineWidth = 4; poly(ctx, [[cx - 1600, -1], [cx + 1600, -1]]); ctx.stroke();
    // o foco no rival: um cone do alto e a poça de luz no chão
    const sx = D.x, lit = clamp((f - 40) / 10, 0, 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = on * lit;
    const cone = ctx.createLinearGradient(0, MRN_X_TOP, 0, 0);
    cone.addColorStop(0, 'rgba(255,240,176,0.34)'); cone.addColorStop(1, 'rgba(255,240,176,0.06)');
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(cx - 40, MRN_X_TOP); ctx.lineTo(cx + 40, MRN_X_TOP); ctx.lineTo(sx + 150, 0); ctx.lineTo(sx - 150, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,176,0.3)'; ctx.beginPath(); ctx.ellipse(sx, 2, 160, 26, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  },
};
// na frente: as colunas e o frontão do proscênio, a cortina que fecha e reabre, os fios no rival, a cruzeta pequena do
// Lasca e a tesoura
FXD.mrnXFront = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!mrnCineOn(M)) { e.life = age; return; }
    const f = mrnCineF(env), cx = e.cx, av = e.av, dv = e.dv, ex = av && av.extra;
    // ---- os cinco fios, da cruzeta do mestre (ou da pequena, do Lasca) às juntas do rival ----
    if (f >= 50 && f < MRN_X_FINAL + 1 && av && av.S && dv && dv.S && ex) {
      const lasca = ex.onShoulder && f >= 186 && f < 238 && ex.doll.S, grow = clamp((f - 50) / 10, 0, 1);
      let src = ex.cross ? ex.cross.tip : av.S.hF;
      if (lasca) {
        const h = ex.doll.S.hF; src = [h[0], h[1] - 16];
        // a cruzeta pequena na mão do boneco
        ctx.strokeStyle = MRN_INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; poly(ctx, [[src[0] - 10, src[1]], [src[0] + 10, src[1]]]); ctx.stroke(); poly(ctx, [[src[0], src[1] - 4], [src[0], src[1] + 8]]); ctx.stroke();
        ctx.strokeStyle = '#8c5a33'; ctx.lineWidth = 2.6; poly(ctx, [[src[0] - 10, src[1]], [src[0] + 10, src[1]]]); ctx.stroke(); poly(ctx, [[src[0], src[1] - 4], [src[0], src[1] + 8]]); ctx.stroke();
      }
      for (const [j, cutAt] of MRN_X_TIES) {
        if (f >= cutAt) continue;
        const q = j === 'head' ? [dv.S.head[0], dv.S.head[1] - 20] : dv.S[j], tip = mrnMix(src, q, grow), mid = [lerp(src[0], tip[0], 0.5), Math.min(src[1], tip[1]) - 40 - Math.abs(tip[0] - src[0]) * 0.1];
        ctx.lineCap = 'round';
        for (const [w, col] of [[4, MRN_INK], [1.6, `rgb(${MRN_THREAD_RGB})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(src[0], src[1]); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); ctx.stroke(); }
        if (grow >= 1) mrnBrass(ctx, q, 3);
      }
    }
    // ---- a tesoura na mão de trás do mestre: abre e fecha a cada corte ----
    if (f >= 236 && f < MRN_X_FINAL + 8 && av && av.S) {
      const p = av.S.hB, sd = Math.sign(av.S.face) || 1, open = 0.2 + 0.5 * Math.abs(Math.sin((f - 240) / 5 * Math.PI));
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(sd, 1); ctx.rotate(-0.5);
      for (const s of [-1, 1]) {
        ctx.save(); ctx.rotate(s * open);
        mrnFill(ctx, [[0, -2], [40, -1], [46, 0], [40, 2], [0, 3]], '#d9d6e0', MRN_INK, 1.4);
        ctx.strokeStyle = MRN_INK; ctx.lineWidth = 4; circle(ctx, -9, s * 6, 6); ctx.stroke(); ctx.strokeStyle = MRN_GOLD; ctx.lineWidth = 2; circle(ctx, -9, s * 6, 6); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = MRN_GOLD; circle(ctx, 0, 0, 2.4); ctx.fill();
      ctx.restore();
    }
    // ---- o proscênio (por cima dos lutadores só as colunas e o frontão) ----
    const on = clamp((f - 30) / 6, 0, 1) * (1 - clamp((f - 284) / 14, 0, 1));
    if (on > 0.01) {
      ctx.save(); ctx.globalAlpha = on;
      for (const sd of [-1, 1]) {
        const x = cx + sd * MRN_X_HALF, g = ctx.createLinearGradient(x - 44, 0, x + 44, 0);
        g.addColorStop(0, '#3d2612'); g.addColorStop(0.5, '#9a6a3a'); g.addColorStop(1, '#3d2612');
        ctx.fillStyle = g; ctx.fillRect(x - 44, MRN_X_TOP, 88, -MRN_X_TOP + 6);
        ctx.strokeStyle = MRN_INK; ctx.lineWidth = 3; ctx.strokeRect(x - 44, MRN_X_TOP, 88, -MRN_X_TOP + 6);
        ctx.fillStyle = '#e6c15a'; ctx.fillRect(x - 52, MRN_X_TOP + 60, 104, 14); ctx.fillRect(x - 52, -30, 104, 14);
        ctx.fillStyle = '#6b4423'; ctx.fillRect(sd > 0 ? x + 44 : x - 44 - 1200, MRN_X_TOP - 900, 1200, -MRN_X_TOP + 1400);
      }
      // frontão e sanefa vermelha com franja dourada
      ctx.fillStyle = '#6b4423'; ctx.fillRect(cx - MRN_X_HALF - 60, MRN_X_TOP - 900, MRN_X_HALF * 2 + 120, 960);
      ctx.strokeStyle = MRN_INK; ctx.lineWidth = 3; poly(ctx, [[cx - MRN_X_HALF - 60, MRN_X_TOP + 60], [cx + MRN_X_HALF + 60, MRN_X_TOP + 60]]); ctx.stroke();
      ctx.fillStyle = '#b3261e';
      ctx.beginPath(); ctx.moveTo(cx - MRN_X_HALF + 44, MRN_X_TOP + 60);
      for (let i = 0; i <= 8; i++) { const x = cx - MRN_X_HALF + 44 + (MRN_X_HALF * 2 - 88) * i / 8; ctx.quadraticCurveTo(x - (MRN_X_HALF * 2 - 88) / 16, MRN_X_TOP + 150, x, MRN_X_TOP + 96); }
      ctx.lineTo(cx + MRN_X_HALF - 44, MRN_X_TOP + 60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = MRN_INK; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = '#e6c15a'; for (let i = 0; i < 8; i++) { const x = cx - MRN_X_HALF + 44 + (MRN_X_HALF * 2 - 88) * (i + 0.5) / 8; circle(ctx, x, MRN_X_TOP + 126, 7); ctx.fill(); }
      ctx.restore();
    }
    // ---- a cortina: fecha de 20 a 30, fica fechada até 34 e reabre até 46 ----
    const k = f < 20 ? 0 : f < 30 ? Ease.io((f - 20) / 10) : f < 34 ? 1 : f < 46 ? 1 - Ease.io((f - 34) / 12) : 0;
    mrnXCurtain(ctx, cx, k, MRN_X_TOP - 900, 500);
  },
};

function mrnXHit(x, y, dir, dmg) {
  mrnHitCore(x, y, dir, dmg, 2.2, 2);
  mrnChips(x, y, 22, { spread: 300, speed: 760, size: 14 });
  mrnSawdust(x, -6, 10, 380);
  Decals.crack(x, 80, 8, 3);
  if (mrnK4()) { Kairos.wave(x, y, { amp: 40, r: 560, life: 0.5 }); Kairos.debris('mrnLasca', x, y, 10, { speed: 820, size: 12, spread: 200, dir: -90, color: 0xd2a877, z: 40, vz: 240, life: 1.5 }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { mrnXHit: (x, y, dir, big, dmg) => mrnXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: a cruzeta sobe e os cinco fios do Lasca acendem
  mrnXCall(F, view) {
    const p = mrnHandOf(view);
    Effects.spawn('ring', { p, r0: 140, r1: 10, w: 5, color: MRN_THREAD_RGB, life: 0.3 });
    mrnBrassSparks(p[0], p[1], 10, 380);
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  mrnXSetup(e, G) {
    Effects.spawn('mrnXScene', { life: 7, cx: e.cx });
    Effects.spawn('mrnXFront', { life: 7, cx: e.cx, av: G.views[e.slot], dv: G.views[e.target] });
  },
  // o bônus da afinação guardada na abertura: uma nota aguda e o rótulo
  mrnXBonus(e) {
    mrnTag(e.px, e.py - 80, '+' + e.dmg + ' AFINAÇÃO', MRN_GOLD_HI, 24);
    mrnBrassSparks(e.px, e.py, 10, 420);
    Sound.sfx('mrnDescarga', 0.8, { pitch: 1.5 });
  },
});

Object.assign(Supreme.extra, {
  // a cortina fecha a tela
  mrnXPano() {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.6);
    Sound.sfx('mrnCortina', 1); Sound.sfx('mrnPancada', 1);
    if (mrnK4()) Kairos.grade({ sat: 1.12, tint: [1.08, 0.98, 0.9], contrast: 1.08 }, 4.2, 0.8);
  },
  // os fios largam o Lasca e atam o rival
  mrnXAta(e, G, A, D, av, dv) {
    Sound.sfx('mrnXAta', 1);
    if (dv && dv.S) for (const j of ['head', 'hF', 'hB', 'kF', 'kB']) mrnBrassSparks(dv.S[j][0], dv.S[j][1], 3, 200);
    if (mrnK4()) Kairos.light(D.x, D.y - 120, [255, 240, 176], 320, 0.6, 0.6);
  },
  // cada figura da dança: o puxão do fio antes da pose
  mrnXDanca(e, G, A, D, av) {
    const p = mrnHandOf(av);
    Sound.sfx('mrnEstalo', 0.7);
    mrnBrassSparks(p[0], p[1], 4, 240);
    if (mrnK4()) Kairos.shot('tap', { dir: A.face });
  },
  // o Lasca sobe no ombro e recebe a cruzeta pequena
  mrnXLasca(e, G, A) {
    Sound.sfx('mrnGuizo', 1); Sound.sfx('mrnToc', 0.7, { pitch: 1.4 });
    mrnBrassSparks(A.x, A.y - 170, 8, 300);
  },
  mrnXPuxa(e, G, A, D) {
    Sound.sfx('mrnEstalo', 1, { pitch: 0.8 });
    Effects.spawn('speedlines', { dir: sgn(A.x - D.x) || 1, life: 0.2, n: 8, alpha: 0.3 });
  },
  mrnXTesoura(e, G, A, D) {
    Sound.sfx('mrnXTesoura', 1);
    if (mrnK4()) { Kairos.ramp(0.5, 0.3); Kairos.blur(D.x, D.y - 110, 0.3, 0.4); }
  },
  // um fio cortado: as pontas enrolam
  mrnXCorte(e, G, A, D, av, dv) {
    const i = Math.round((e.f - 245) / 5), j = MRN_X_TIES[clamp(i, 0, 4)][0], p = dv && dv.S ? dv.S[j] : [D.x, D.y - 100];
    Effects.spawn('mrnCutEnds', { x: p[0], y: p[1] + 30, life: 0.6 });
    mrnBrassSparks(p[0], p[1], 5, 300);
    Sound.sfx('mrnCorta', 0.8, { pitch: 1 + i * 0.12 });
  },
  mrnXFim() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (mrnK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('mrnCortina', 0.6);
  },
});
