// Lina: o supremo CORREIO DAS NUVENS (só apresentação; o roteiro de posições e danos está em moves/lina-extra.js,
// CINE.lnaNuvens). A joelhada solta um envelope de lacre vermelho que sobe girando e fica preso no alto; o céu esquenta
// num fim de tarde e três pipas GIGANTES sobem do chão, cada uma presa por uma linha que desce para fora do quadro. Lina
// sobe por baixo delas e toca cada uma com a ponta do pé: a pipa mergulha um palmo, estala as varetas e chicoteia a
// rabiola sobre o rival. Ela pega o envelope no alto e volta em diagonal com ele estendido; no chão o envelope cresce
// em volta do rival, a aba fecha e ela carimba o losango de lacre por cima — o envelope estoura e o rival voa. As pipas
// sobem e somem; o losango fica estampado um instante no chão.
'use strict';

const lnaXOn = M => M && M.cine && M.cine.id === 'lnaNuvens';
const lnaXF = env => env.M.cine.f + (env.alpha || 0);
// as três pipas: cores dos painéis (de cá e de lá) e o ponto onde o pé de Lina toca a ponta de baixo
const LNA_XK_COLORS = [['#FFDA53', '#e8b92e'], ['#FA6046', '#d9452f'], ['#3f6f9e', '#183452']];
const LNA_XK_W = 140, LNA_XK_H = 190;
function lnaXKiteBottom(e, k) {
  const f = e.side, ax = [e.cx - f * 40, e.cx + f * 70, e.cx + f * 160][k], ay = [-250, -292, -262][k];
  return [ax + f * 25, ay - 150];
}
// quanto a pipa k está no lugar (sobe do chão entre 10 e 36; vai embora depois de 120)
function lnaXKiteUp(f, k) {
  const a = clamp((f - 10 - k * 5) / 26, 0, 1), b = clamp((f - 120 - k * 6) / 60, 0, 1);
  return { up: Ease.o(a), gone: Ease.i(b) };
}

// uma pipa gigante: losango de quatro painéis, varetas em cruz, o selo coral, a rabiola de laços e a linha
function lnaXKite(ctx, bot, k, f, t, dip, whip, D, side) {
  const [c0, c1] = LNA_XK_COLORS[k], W = LNA_XK_W, H = LNA_XK_H, sway = Math.sin(t * 0.06 + k * 2) * 0.06;
  const ca = Math.cos(sway), sa = Math.sin(sway), at = (x, y) => [bot[0] + x * ca - y * sa, bot[1] + dip + x * sa + y * ca];
  const top = at(0, -H), b = at(0, 0), wl = at(-W / 2, -H * 0.66), wr = at(W / 2, -H * 0.66), mid = at(0, -H * 0.66);
  // a linha que a segura: desce para fora do quadro, para trás de Lina
  ctx.strokeStyle = 'rgba(28,21,16,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.quadraticCurveTo(mid[0] - side * 200, mid[1] + 260, mid[0] - side * (520 + k * 80), 40); ctx.stroke();
  // os painéis
  ctx.lineJoin = 'round';
  lnaXTri(ctx, top, wr, mid, c0); lnaXTri(ctx, top, wl, mid, c1); lnaXTri(ctx, b, wr, mid, c1); lnaXTri(ctx, b, wl, mid, c0);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(wr[0], wr[1]); ctx.lineTo(lnaMix(top, mid, 0.5)[0], lnaMix(top, mid, 0.5)[1]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 4; poly(ctx, [top, wr, b, wl]); ctx.closePath(); ctx.stroke();
  // as varetas de bambu
  ctx.lineCap = 'round';
  for (const [p, q] of [[top, b], [wl, wr]]) { ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 6; poly(ctx, [p, q]); ctx.stroke(); ctx.strokeStyle = '#d9b46a'; ctx.lineWidth = 3; ctx.stroke(); }
  lnaDiamond(ctx, mid, 16, sway, '#FA6046', LNA_FX_INK, 2);
  lnaDiamond(ctx, mid, 8, sway, '#FFF3CC', null);
  // a rabiola: pende atrás; no toque chicoteia sobre o rival
  const tip = whip > 0 && D ? [lerp(b[0] - side * 30, D.x, whip), lerp(b[1] + 200, D.y - 120, whip)] : [b[0] - side * 40 + Math.sin(t * 0.09 + k) * 20, b[1] + 220];
  const ctl = [lerp(b[0], tip[0], 0.5) + side * 60 * (1 - whip), lerp(b[1], tip[1], 0.5) + 30];
  ctx.strokeStyle = LNA_FX_INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo(ctl[0], ctl[1], tip[0], tip[1]); ctx.stroke();
  ctx.strokeStyle = '#FFF3CC'; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 1; i <= 4; i++) {
    const u = i / 4.4, p = [lerp(lerp(b[0], ctl[0], u), lerp(ctl[0], tip[0], u), u), lerp(lerp(b[1], ctl[1], u), lerp(ctl[1], tip[1], u), u)];
    const w = 15 - i, col = LNA_C.tail[(i + k) % 3];
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.sin(t * 0.2 + i) * 0.4);
    lnaFill(ctx, [[0, 0], [-w, -w * 0.6], [-w * 0.9, w * 0.6]], col, LNA_FX_INK, 1.6);
    lnaFill(ctx, [[0, 0], [w, -w * 0.6], [w * 0.9, w * 0.6]], col, LNA_FX_INK, 1.6);
    ctx.restore();
  }
}
function lnaXTri(ctx, a, b, c, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill(); }
// uma nuvem de fim de tarde (contorno de tinta, miolo creme, sombra coral por baixo)
function lnaXCloud(ctx, x, y, s) {
  const lobes = [[-1.1, 0.1, 0.55], [-0.5, -0.25, 0.7], [0.2, -0.35, 0.8], [0.9, -0.05, 0.6], [1.4, 0.2, 0.42]];
  ctx.fillStyle = LNA_FX_INK;
  for (const [dx, dy, r] of lobes) { ctx.beginPath(); ctx.arc(x + dx * 60 * s, y + dy * 60 * s, r * 60 * s + 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#ffe9cf';
  for (const [dx, dy, r] of lobes) { ctx.beginPath(); ctx.arc(x + dx * 60 * s, y + dy * 60 * s, r * 60 * s, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(250,96,70,0.28)'; ctx.fillRect(x - 100 * s, y + 6 * s, 200 * s, 26 * s);
}

// o céu, as nuvens e as pipas (atrás dos lutadores)
FXD.lnaXSky = {
  layer: 'back', life: 8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!lnaXOn(M)) { e.life = age; return; }
    const f = lnaXF(env), t = f, D = M.fighters[1 - M.cine.a], side = e.side;
    const warm = clamp(f / 16, 0, 1) * clamp((214 - f) / 20, 0, 1);
    if (warm > 0.01) {
      ctx.save(); ctx.globalAlpha = warm;
      const g = ctx.createLinearGradient(0, -900, 0, 0);
      g.addColorStop(0, 'rgba(255,160,90,0.42)'); g.addColorStop(0.6, 'rgba(255,218,83,0.18)'); g.addColorStop(1, 'rgba(255,243,204,0)');
      ctx.fillStyle = g; ctx.fillRect(e.cx - 1600, -1000, 3200, 1000);
      for (let i = 0; i < 4; i++) lnaXCloud(ctx, e.cx + side * (-700 + i * 460) - side * f * (0.6 + i * 0.15), -620 + (i % 2) * 120, 0.9 + (i % 3) * 0.2);
      ctx.restore();
    }
    for (let k = 0; k < 3; k++) {
      const { up, gone } = lnaXKiteUp(f, k);
      if (up <= 0 || gone >= 1) continue;
      const tap = LNA_X_KITES[k][0], dt = f - tap;
      const dip = dt >= 0 && dt < 18 ? Math.sin(dt / 18 * Math.PI) * 34 : 0;
      const whip = dt >= 0 && dt < 12 ? Math.sin(dt / 12 * Math.PI) : 0;
      const b = lnaXKiteBottom(e, k), rise = (1 - up) * 700 + gone * -600;
      ctx.save(); ctx.globalAlpha = 1 - gone;
      lnaXKite(ctx, [b[0] - side * gone * 200, b[1] + rise], k, f, t, dip, whip, D, side);
      ctx.restore();
    }
  },
};

// na frente: o envelope do alto, a carta na mão na volta, o envelope que fecha sobre o rival e o carimbo
FXD.lnaXFront = {
  layer: 'front', life: 8,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!lnaXOn(M)) { e.life = age; return; }
    const f = lnaXF(env), A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], side = e.side;
    const view = typeof G !== 'undefined' && G && G.views ? G.views[A.slot] : null, hand = view && view.S ? view.S.hF : [A.x, A.y - 100];
    const hold = [e.cx + side * 205, -390];
    // o envelope: sobe do rival até o alto, fica girando devagar, Lina o pega (114) e o leva na diagonal até 132
    if (f < 114) {
      const u = Ease.o(clamp(f / 40, 0, 1)), p = [lerp(D.x, hold[0], u), lerp(D.y - 120, hold[1], u) - Math.sin(u * Math.PI) * 80];
      lnaEnvelope(ctx, p, f * 0.08 * (1 - u) + Math.sin(f * 0.07) * 0.2, 1.5, false);
    } else if (f < LNA_X_DIAG[0]) lnaEnvelope(ctx, [hand[0] + side * 18, hand[1]], side * 0.3, 1.5, false);
    // o envelope gigante em volta do rival: cresce no chão, a aba fecha (156), o carimbo bate (176) e estoura
    if (f >= 138 && f < LNA_X_FINAL + 4) {
      const g = Ease.back(clamp((f - 138) / 14, 0, 1)), close = Ease.io(clamp((f - 150) / 8, 0, 1));
      lnaXBigEnvelope(ctx, e.cx, g, close, f >= LNA_X_FINAL - 6);
    }
    if (f >= LNA_X_FINAL - 4 && f < LNA_X_FINAL) {
      // o carimbo erguido na palma de Lina
      lnaDiamond(ctx, [hand[0], hand[1] - 20], 26, 0, '#c8282e', LNA_FX_INK, 2.4);
    }
    if (f >= LNA_X_FINAL) {
      const k = clamp((f - LNA_X_FINAL) / 38, 0, 1);
      ctx.save(); ctx.globalAlpha = 1 - k * k;
      ctx.translate(e.cx, -110); ctx.scale(1 + k * 0.25, 1 + k * 0.25);
      lnaDiamond(ctx, [0, 0], 96, 0, 'rgba(200,40,46,0.9)', LNA_FX_INK, 5);
      lnaDiamond(ctx, [0, 0], 60, 0, null, '#FFF3CC', 4);
      ctx.strokeStyle = '#FFF3CC'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 53); ctx.moveTo(-44, -6); ctx.lineTo(44, -6); ctx.stroke();
      ctx.restore();
    }
  },
};
// o envelope gigante: g = tamanho (0 a 1), close = a aba fechando, sealed = o lacre já posto
function lnaXBigEnvelope(ctx, cx, g, close, sealed) {
  if (g <= 0.01) return;
  const W = 150 * g, H = 126 * g, y0 = -4, top = y0 - H;
  ctx.save(); ctx.lineJoin = 'round';
  lnaFill(ctx, [[cx - W, y0], [cx + W, y0], [cx + W, top], [cx - W, top]], '#FFF3CC', LNA_FX_INK, 4);
  ctx.strokeStyle = 'rgba(28,21,16,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - W, y0); ctx.lineTo(cx, top + H * 0.42); ctx.lineTo(cx + W, y0); ctx.stroke();
  // a aba: aberta para cima, fecha descendo até o meio
  const flapY = lerp(top - H * 0.7, top + H * 0.55, close);
  lnaFill(ctx, [[cx - W, top], [cx, flapY], [cx + W, top]], close > 0.5 ? '#f1dfae' : '#fbefcf', LNA_FX_INK, 4);
  // o selo postal no canto e o endereço riscado
  lnaFill(ctx, [[cx + W * 0.62, top + 14 * g], [cx + W * 0.9, top + 14 * g], [cx + W * 0.9, top + 46 * g], [cx + W * 0.62, top + 46 * g]], '#FA6046', LNA_FX_INK, 2);
  ctx.strokeStyle = 'rgba(28,21,16,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - W * 0.7, top + H * (0.62 + i * 0.12)); ctx.lineTo(cx - W * (0.2 + i * 0.1), top + H * (0.62 + i * 0.12)); ctx.stroke(); }
  if (sealed) lnaDiamond(ctx, [cx, flapY - 4], 22 * g, 0, '#c8282e', LNA_FX_INK, 2.4);
  ctx.restore();
}

function lnaXHit(x, y, dir, dmg) {
  lnaHitCore(x, y, dir, dmg, 2.4, 2);
  if (lnaK4()) { Kairos.impactFrame(3, { ink: [28, 21, 16], paper: [255, 243, 204] }); Kairos.shot('final', { dir }); Kairos.bloom(0.6, 0.5); }
  ScreenFX.doFlash(0.32, '255,236,204');
  Effects.spawn('ring', { p: [x, y], r0: 40, r1: 440, w: 12, color: '200,40,46', life: 0.45 });
  lnaScraps(x, y, 40, -90, 900, 7, 340);
  for (let i = 0; i < 5; i++) Effects.spawn('lnaLetterFly', { p: [x, y], vx: (i - 2) * 260, vy: -700 - i * 60, spin: (i - 2) * 4, life: 1.1 });
  lnaDustAt(x, 14, 0);
  Camera.shake(17, 0.45);
}
Object.assign(FXP.hitTypes, {
  lnaXFinal: (x, y, dir, big, dmg) => lnaXHit(x, y, dir, dmg),
});
Object.assign(FXP.moves, {
  // chama o supremo: o assobio longo e a rabiola que estala
  lnaXCall(F, view) { Sound.sfx('lnaWhistle', 0.9, { pitch: 0.85 }); if (view.extra) view.extra.snap(); Camera.shake(3, 0.15); },
  lnaXKneeFx(F, view) { const k = view.S.kF; lnaArcAt(k[0], k[1] + 30, F.face, 50, 100, -70, 12, 0.22); },
});
Object.assign(FXP.events, {
  // a cena nasce aqui (o centro já vem limitado para caber nos dois cantos)
  lnaXSetup(e) {
    Effects.spawn('lnaXSky', { life: 8, cx: e.cx, side: e.side });
    Effects.spawn('lnaXFront', { life: 8, cx: e.cx, side: e.side });
  },
});
Object.assign(Supreme.extra, {
  // a joelhada soltou o envelope: o papel e o lacre
  lnaXEnvelope() { if (typeof Music !== 'undefined') Music.duck(0.35, 0.8); Sound.sfx('lnaEnvelope', 1); Sound.sfx('lnaSeal', 0.6); },
  // as pipas sobem: o vento e o farfalhar
  lnaXKites() {
    Sound.sfx('lnaWind', 1); Sound.sfx('lnaFlap', 0.8);
    if (lnaK4()) Kairos.grade({ sat: 1.12, tint: [1.08, 0.98, 0.88], contrast: 1.05 }, 4, 0.6);
  },
  // o toque do pé em cada pipa (as varetas estalam, a nota sobe)
  lnaXTap(e, G, A) {
    const k = (e.o && e.o.k) || 0;
    Sound.sfx('lnaSnap', 0.9, { pitch: 1 + k * 0.15 });
    const v = G.views[A.slot];
    if (v && v.S) Effects.spawn('lnaRibs', { p: v.S.fF.slice(), n: 4, r: 50, rot: -Math.PI / 2, life: 0.3 });
  },
  // a volta em diagonal com a carta
  lnaXDiag(e, G, A) { Sound.sfx('lnaThrow', 1); Sound.sfx('lnaWhistle', 0.6, { pitch: 1.2, pan: -A.face * 0.4 }); },
  // o envelope gigante fecha sobre o rival
  lnaXClose() { Sound.sfx('lnaEnvelope', 1); Sound.sfx('lnaClose', 0.8, { pitch: 0.7 }); },
  // o carimbo sobe na palma: o silêncio antes do baque, a música volta depois
  lnaXStampUp() {
    Sound.sfx('lnaRustle', 0.6);
    if (typeof Music !== 'undefined') Music.duck(1, 1.6);
    if (lnaK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.9);
  },
});
