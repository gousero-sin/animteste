// Zé Bunda: o supremo ESTOURO DA PORTEIRA e a cena do ABRAÇO DE URSO. Só apresentação: o roteiro de posições e danos
// está em moves/zebunda-special.js (CINE.zbnPorteira e CINE.zbnAbraco).
// O supremo: Zé raspa o casco, bufa e dispara; com o rival nas presas, o mercado escurece num CORREDOR — a cerca baixa de
// tábuas pintadas dos dois lados e o varal de lanternas no alto — e seis PORTEIRAS PINTADAS (vinho, ocre, creme, azul de
// feira) brotam do chão à frente, uma atrás da outra, e estouram em tábuas quando o rival bate nelas. A última, grande,
// vaza luz pelas frestas e se abre em LASCAS DE LUZ. Depois Zé freia sentado, olha para os dois lados e assobia (as notas
// sobem do focinho). A cena vive enquanto M.cine é a do Zé e desbota no fim; nada aqui mexe em parede, item ou regra.
// Todo o desenho é função do quadro da cinemática (pausa e câmera lenta não o desalinham).
'use strict';

const zbnXOn = (M, id) => !!(M && M.cine && M.cine.id === id);
const zbnXFrame = env => env.M.cine.f + (env.alpha || 0);
const ZBN_X_PAINT = ['#922E45', '#F5AC4B', '#3E6E8C', '#F3DFB6', '#5E7F3A', '#B8475E'];
const ZBN_X_INK = '#170F12';
const ZBN_X_GATE_W = 120, ZBN_X_GATE_H = 210;

// onde o rival está (e a porteira estoura) no quadro g do corredor
const zbnXVictimX = (e, g) => e.ax + e.run * g / ZBN_X_FINAL + e.side * 62;
// quanto o corredor está aceso: sobe do quadro 6 ao 22 e desbota depois da freada
const zbnXDim = f => (f < 6 ? 0 : f < 22 ? (f - 6) / 16 : f < 236 ? 1 : Math.max(0, 1 - (f - 236) / 26));

// ---------- as peças do corredor ----------
// a porteira pintada de fazenda: dois mourões, cinco travessas, a mão-francesa em diagonal e o florão no meio
function zbnXGateShape(ctx, x, y, W, H, paint, k, crack) {
  ctx.save(); ctx.translate(x, y);
  const post = W * 0.12, rail = H * 0.075;
  ctx.lineJoin = 'round'; ctx.strokeStyle = ZBN_X_INK; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.fillStyle = '#5A3A26'; ctx.fillRect(s * W / 2 - post / 2, -H, post, H); ctx.strokeRect(s * W / 2 - post / 2, -H, post, H); }
  for (let i = 0; i < 5; i++) {
    const ry = -H * (0.12 + i * 0.19);
    ctx.fillStyle = i % 2 ? paint : ZBN_X_PAINT[(k + 3) % ZBN_X_PAINT.length];
    ctx.fillRect(-W / 2, ry - rail / 2, W, rail); ctx.strokeRect(-W / 2, ry - rail / 2, W, rail);
  }
  ctx.fillStyle = paint; ctx.beginPath();
  ctx.moveTo(-W / 2, -H * 0.12 + rail / 2); ctx.lineTo(-W / 2 + rail, -H * 0.12 + rail / 2);
  ctx.lineTo(W / 2, -H * 0.88 - rail / 2 + rail); ctx.lineTo(W / 2 - rail, -H * 0.88 - rail / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // o florão pintado no meio (quatro pétalas creme e o miolo ocre)
  const cy = -H * 0.5;
  ctx.fillStyle = '#F3DFB6';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9, cy + Math.sin(a) * 9, 8, 4.5, a, 0, TAU); ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke(); }
  ctx.fillStyle = '#F5AC4B'; circle(ctx, 0, cy, 5); ctx.fill(); ctx.stroke();
  // as frestas de luz (a última porteira)
  if (crack > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,236,180,${0.9 * crack})`; ctx.lineWidth = 2 + 3 * crack;
    for (let i = 0; i < 5; i++) { const ry = -H * (0.21 + i * 0.19); ctx.beginPath(); ctx.moveTo(-W / 2 + post, ry); ctx.lineTo(W / 2 - post, ry); ctx.stroke(); }
    const g = ctx.createRadialGradient(0, -H / 2, 10, 0, -H / 2, H * 0.9);
    g.addColorStop(0, `rgba(255,230,160,${0.45 * crack})`); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(-H, -H * 1.4, H * 2, H * 1.6);
  }
  ctx.restore();
}
// as tábuas de uma porteira estourada: voo balístico pelo quadro desde o estouro (u = quadros desde o estouro)
function zbnXPlanks(ctx, x, W, H, paint, k, u, dir, scale) {
  if (u < 0 || u > 46) return;
  const t = u / 60, rr = rng(31 + k * 7), a = u > 30 ? 1 - (u - 30) / 16 : 1;
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = ZBN_X_INK; ctx.lineWidth = 2.2;
  for (let i = 0; i < 9; i++) {
    const vx = dir * (180 + rr() * 520) * scale, vy = -(260 + rr() * 640) * scale, w0 = (rr() - 0.5) * 18;
    let px = x + (rr() - 0.5) * W, py = -H * (0.1 + rr() * 0.8);
    px += vx * t; py = Math.min(-4, py + vy * t + 900 * t * t);
    const L = W * (0.35 + rr() * 0.4);
    ctx.save(); ctx.translate(px, py); ctx.rotate(w0 * t + i);
    ctx.fillStyle = i % 3 ? paint : ZBN_X_PAINT[(k + 3) % ZBN_X_PAINT.length];
    ctx.fillRect(-L / 2, -5, L, 10); ctx.strokeRect(-L / 2, -5, L, 10);
    ctx.restore();
  }
  ctx.restore();
}
// a cerca baixa do corredor: tábuas pintadas, alternando as cores da feira (atrás dos lutadores)
function zbnXFence(ctx, x0, x1, dim) {
  const step = 44, a = Math.floor(x0 / step) * step;
  ctx.save(); ctx.globalAlpha *= dim; ctx.strokeStyle = ZBN_X_INK; ctx.lineWidth = 2.4;
  for (let x = a; x < x1; x += step) {
    const i = Math.round(x / step), h = 120 + ((i * 37) % 5) * 9;
    ctx.fillStyle = ZBN_X_PAINT[((i % ZBN_X_PAINT.length) + ZBN_X_PAINT.length) % ZBN_X_PAINT.length];
    ctx.globalAlpha = dim * 0.55;
    ctx.beginPath(); ctx.moveTo(x + 3, -8); ctx.lineTo(x + 3, -h); ctx.lineTo(x + step / 2, -h - 14); ctx.lineTo(x + step - 3, -h); ctx.lineTo(x + step - 3, -8); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = dim * 0.8; ctx.stroke();
  }
  // a travessa da cerca
  ctx.globalAlpha = dim * 0.8; ctx.fillStyle = '#3A2620'; ctx.fillRect(x0, -78, x1 - x0, 10); ctx.strokeRect(x0, -78, x1 - x0, 10);
  ctx.restore();
}
// o varal de lanternas de papel no alto, balançando com a corrida
function zbnXLanterns(ctx, x0, x1, dim, f) {
  const span = 260, a = Math.floor(x0 / span) * span;
  ctx.save(); ctx.globalAlpha *= dim;
  for (let x = a; x < x1; x += span) {
    ctx.strokeStyle = 'rgba(23,15,18,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, -400); ctx.quadraticCurveTo(x + span / 2, -340, x + span, -400); ctx.stroke();
    for (let j = 1; j < 4; j++) {
      const u = j / 4, lx = x + span * u, ly = -400 + 4 * 60 * u * (1 - u) + 18, sw = Math.sin(f * 0.18 + x * 0.01 + j) * 0.18;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(sw);
      const g = ctx.createRadialGradient(0, 14, 2, 0, 14, 46);
      g.addColorStop(0, 'rgba(255,190,110,0.45)'); g.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.fillStyle = g; ctx.fillRect(-46, -32, 92, 92);
      ctx.fillStyle = j % 2 ? '#D9573C' : '#F5AC4B'; ctx.strokeStyle = ZBN_X_INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 14, 11, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ZBN_X_INK; ctx.fillRect(-6, -2, 12, 3); ctx.fillRect(-6, 28, 12, 3);
      ctx.restore();
    }
  }
  ctx.restore();
}
// as lascas de luz da última porteira: losangos claros que se abrem em leque e sobem
function zbnXLightShards(ctx, x, y, u, dir) {
  if (u < 0 || u > 50) return;
  const rr = rng(77), t = u / 60, a = u < 34 ? 1 : 1 - (u - 34) / 16;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= a;
  for (let i = 0; i < 22; i++) {
    const ang = -Math.PI / 2 + (rr() - 0.5) * 2.6 + (dir > 0 ? 0.25 : -0.25), sp = 300 + rr() * 700, r = 6 + rr() * 12;
    const px = x + Math.cos(ang) * sp * t, py = y + Math.sin(ang) * sp * t + 200 * t * t;
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang + u * 0.1 * (i % 2 ? 1 : -1));
    ctx.fillStyle = i % 3 ? 'rgba(255,236,180,0.95)' : 'rgba(245,172,75,0.95)';
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(0, -r * 0.4); ctx.lineTo(r * 1.6, 0); ctx.lineTo(0, r * 0.4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
// a nota do assobio (desenhada, sem fonte): a cabeça oval inclinada e a haste com a bandeirinha
function zbnXNote(ctx, x, y, r, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(-0.25);
  ctx.fillStyle = '#F3DFB6'; ctx.strokeStyle = ZBN_X_INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.7, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 0.85, -r * 0.2); ctx.lineTo(r * 0.85, -r * 3.2); ctx.quadraticCurveTo(r * 2, -r * 2.6, r * 1.8, -r * 1.6); ctx.stroke();
  ctx.restore();
}

// ---------- a cena do supremo ----------
// atrás dos lutadores: o escuro do corredor, a cerca, as lanternas e as porteiras de pé
FXD.zbnXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!zbnXOn(M, 'zbnPorteira')) { e.life = age; return; }
    const f = zbnXFrame(env), dim = zbnXDim(f), s = e.side;
    if (dim <= 0.005) return;
    const lo = Math.min(e.ax, e.ax + e.run) - 900, hi = Math.max(e.ax, e.ax + e.run) + 900;
    ctx.save();
    ctx.fillStyle = `rgba(16,10,14,${0.55 * dim})`; ctx.fillRect(lo, -1200, hi - lo, 1210);
    zbnXLanterns(ctx, lo, hi, dim, f);
    zbnXFence(ctx, lo, hi, dim);
    // as seis porteiras: brotam do chão 12 quadros antes do estouro e ficam até o rival bater
    ZBN_X_GATES.forEach((g, k) => {
      if (f < g - 12 || f >= g) return;
      const up = Ease.back(clamp((f - (g - 12)) / 8, 0, 1)), x = zbnXVictimX(e, g) + s * 40;
      zbnXGateShape(ctx, x, (1 - up) * ZBN_X_GATE_H, ZBN_X_GATE_W, ZBN_X_GATE_H * up, ZBN_X_PAINT[k % ZBN_X_PAINT.length], k, 0);
    });
    // a última, grande, com a luz vazando pelas frestas
    const L0 = ZBN_X_FINAL - 14;
    if (f >= L0 && f < ZBN_X_FINAL) {
      const up = Ease.back(clamp((f - L0) / 8, 0, 1)), x = zbnXVictimX(e, ZBN_X_FINAL) + s * 50;
      zbnXGateShape(ctx, x, (1 - up) * 300, 170, 300 * up, '#922E45', 6, clamp((f - L0) / 14, 0, 1));
    }
    ctx.restore();
  },
};
// na frente: as tábuas voando, as lascas de luz, as linhas da corrida e as notas do assobio
FXD.zbnXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!zbnXOn(M, 'zbnPorteira')) { e.life = age; return; }
    const f = zbnXFrame(env), s = e.side, A = M.fighters[M.cine.a];
    ZBN_X_GATES.forEach((g, k) => zbnXPlanks(ctx, zbnXVictimX(e, g) + s * 40, ZBN_X_GATE_W, ZBN_X_GATE_H, ZBN_X_PAINT[k % ZBN_X_PAINT.length], k, f - g, s, 1));
    zbnXPlanks(ctx, zbnXVictimX(e, ZBN_X_FINAL) + s * 50, 170, 300, '#922E45', 6, f - ZBN_X_FINAL, s, 1.3);
    zbnXLightShards(ctx, zbnXVictimX(e, ZBN_X_FINAL) + s * 50, -150, f - ZBN_X_FINAL, s);
    // as linhas do galope rente ao chão, atrás do javali
    if (f > 12 && f < ZBN_X_FINAL) {
      ctx.save(); ctx.globalAlpha *= 0.55; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const y = -20 - i * 34, len = 120 + ((i * 53 + Math.floor(f)) % 4) * 30, x = A.x - s * (60 + i * 18);
        ctx.strokeStyle = i % 2 ? 'rgba(245,172,75,0.8)' : 'rgba(243,223,182,0.8)'; ctx.lineWidth = 3 - i * 0.3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s * len, y); ctx.stroke();
      }
      ctx.restore();
    }
    // o assobio: três notas sobem do focinho, balançando
    if (f >= 248) {
      for (let i = 0; i < 3; i++) {
        const u = f - 248 - i * 5;
        if (u < 0 || u > 28) continue;
        zbnXNote(ctx, A.x + A.face * (40 + u * 1.6) + Math.sin(u * 0.4 + i) * 6, -130 - u * 3.2, 7, u > 20 ? 1 - (u - 20) / 8 : 1);
      }
    }
  },
};

// ---------- impactos ----------
function zbnXBig(x, y, dir, dmg, scale) {
  zbnFxHitCore(x, y, dir, dmg, scale, 2, { fill: '#F5AC4B' });
  Effects.spawn('ring', { p: [x, y], r0: 30, r1: 300 * scale / 2, w: 10, color: '245,172,75', life: 0.4 });
  zbnFxClods(x, -6, 12, dir > 0 ? -50 : -130, 640, 6);
}
Object.assign(FXP.hitTypes, {
  // o arranque do supremo pega o rival nas presas
  zbnXHit: (x, y, dir, big, dmg) => {
    zbnXBig(x, y, dir, dmg, 1.6);
    zbnFxStampAt(x + dir * 10, y, 'tusk', 34, { life: 0.34 });
    Camera.shake(12, 0.3);
  },
  // a tábua estoura na cara do rival
  zbnSplinter: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1 + big * 0.3, big, { fill: '#F5AC4B', squash: 0.85 });
    Effects.spawn('zbnFxStar', { p: [x + dir * 30, y], r: 40 + big * 16, n: 7, fill: '#F3DFB6', life: 0.16 });
    zbnFxTag(x + dir * 60, y - 80, big ? 'CRAAC!' : 'CREC!', big ? '#F5AC4B' : '#F3DFB6', 22 + big * 8, dir * 6);
  },
  // a última porteira: o clarão creme, o anel grande e a câmera lenta do quadro final
  zbnXFinal: (x, y, dir, big, dmg) => {
    zbnXBig(x, y, dir, dmg, 2.4);
    if (zbnFxK4()) { Kairos.impactFrame(3, { ink: [23, 15, 18], paper: [255, 236, 180] }); Kairos.shot('final', { dir }); Kairos.bloom(0.8, 0.5); Kairos.debris('zbnClod', x, y, 8, { speed: 820, size: 9, spread: 220, color: 0x922e45, life: 1.4 }); }
    ScreenFX.doFlash(0.4, '255,236,180');
    Effects.spawn('ring', { p: [x, y], r0: 40, r1: 460, w: 12, color: '255,236,180', life: 0.5 });
    zbnFxTag(x + dir * 30, y - 140, 'ESTOUROU!', '#F5AC4B', 40, dir * 6);
    Camera.shake(20, 0.5);
  },
  // o Abraço termina com a barriga em cima do rival
  zbnFlop: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.6, 2, { fill: '#B8475E', squash: 0.6 });
    zbnFxDust(x, 18, 0, -6, { speed: 460, size: 18 });
    zbnFxMudStain(x, 90, 0.4);
    Effects.spawn('ring', { p: [x, -4], r0: 20, r1: 220, w: 8, squash: 0.2, color: '176,146,110', life: 0.32 });
    zbnFxTag(x, y - 120, 'PLOFT!', '#F3DFB6', 34, dir * 6);
    Camera.shake(16, 0.4);
  },
});

// ---------- os golpes que chamam o supremo ----------
Object.assign(FXP.moves, {
  // raspa o casco duas vezes e bufa: o pó sobe, o lombo acende ocre
  zbnXCall(F, view) {
    const S = zbnFxS(view);
    if (S) { zbnFxClods(S.fB[0], -4, 8, F.face > 0 ? -150 : -30, 380, 5, { spread: 50 }); zbnFxBreathAt(F, S, F.face > 0 ? 30 : 150, { n: 3, speed: 220, life: 0.6 }); }
    Effects.spawn('zbnFxBristles', { p: zbnFxBackOf(F, S), a: -90 - F.face * 35, spread: 160, n: 13, len: 44, life: 0.5 });
    Sound.sfx('zbnScrape', 0.9); Sound.sfx('zbnSnort', 0.9, { pitch: 0.85 });
    Camera.shake(5, 0.2);
  },
  // o arranque: o sulco e a poeira atrás, as linhas de velocidade
  zbnXBurst(F) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.4, n: 18, alpha: 0.5 });
    zbnFxDust(F.x - F.face * 30, 16, -F.face, -6, { speed: 520, size: 18 });
    zbnFxFurrow(F.x - F.face * 60, F.x + F.face * 40);
    Sound.sfx('zbnLaunch', 1);
  },
});

// ---------- o começo das duas cenas ----------
Object.assign(FXP.events, {
  // o supremo: a cena do corredor nasce aqui (o roteiro manda o ponto de partida e o comprimento)
  zbnXSetup(e) {
    const o = { ax: e.ax, run: e.run, side: e.side || 1, life: 6 };
    Effects.spawn('zbnXScene', Object.assign({}, o));
    Effects.spawn('zbnXFront', Object.assign({}, o));
  },
  // o abraço: o rival some nos braços e o grunhido
  zbnHSetup(e, G) {
    const A = G.M.fighters[e.slot];
    Effects.spawn('zbnFxStar', { p: [A.x + A.face * 60, A.y - 120], r: 30, n: 6, fill: '#F3DFB6', life: 0.16 });
    Sound.sfx('zbnGrunt', 0.8, { pitch: 0.95 });
  },
});

// ---------- os tempos das duas cinemáticas ----------
Object.assign(Supreme.extra, {
  // ===== Abraço de Urso =====
  // ergue o rival: os cascos afundam e levantam pó
  zbnHLift(e, G, A) { zbnFxDust(A.x, 10, 0, -6); Sound.sfx('zbnLift', 1); Camera.shake(4, 0.2); },
  // as três espremidas: o anel aperta em volta do rival, cada vez mais forte
  zbnHSqueeze(e, G, A, D) {
    const k = (e.o && e.o.k) || 0, p = [D.x, D.y - 100];
    Effects.spawn('ring', { p, r0: 110 - k * 10, r1: 26, w: 6 + k * 2, color: '245,172,75', life: 0.18 });
    Effects.spawn('zbnFxStar', { p, r: 20 + k * 8, n: 5 + k, fill: '#F3DFB6', squash: 0.7, life: 0.12 });
    zbnFxTag(D.x - A.face * 70, D.y - 200 - k * 16, ['APERTA', 'APERTA!', 'APERTAAA!'][k] || 'APERTA', '#F3DFB6', 20 + k * 5, -A.face * 6);
    Sound.sfx('zbnSqueeze', 0.8 + k * 0.15, { pitch: 1 + k * 0.08 });
    Camera.shake(4 + k * 3, 0.16);
  },
  // o pulo com o rival nos braços
  zbnHLeap(e, G, A) { zbnFxDust(A.x, 10, 0, -6, { speed: 360 }); Sound.sfx('zbnLeap', 1); },
  // desaba de barriga: o chão racha embaixo
  zbnHFlop(e, G, A) {
    Effects.spawn('zbnFxCrack', { x: A.x + A.face * 50, n: 6, w: 200, life: 1.4 });
    zbnFxClods(A.x + A.face * 50, -6, 12, -90, 520, 6);
    Sound.sfx('zbnFlop', 0.6);
  },
  // ===== Estouro da Porteira =====
  // o mercado escurece no corredor: a música abaixa e a cor esquenta
  zbnXCorridor(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.35, 0.6);
    Sound.sfx('zbnCorridor', 1);
    if (zbnFxK4()) Kairos.grade({ sat: 1.1, tint: [1.08, 0.97, 0.88], contrast: 1.12 }, 5, 0.5);
    Camera.shake(6, 0.3); void A;
  },
  // a porteira brota do chão (12 quadros antes do estouro): o rangido e o pó no pé dela
  zbnXGate(e, G, A, D) {
    const k = (e.o && e.o.k) || 0;
    Sound.sfx('zbnCreak', 0.7, { pitch: 1 + k * 0.05 });
    zbnFxDust(D.x + A.face * 120, 6, 0, -6);
  },
  // a última porteira: a luz vaza pelas frestas
  zbnXLast(e, G, A) {
    Sound.sfx('zbnGlow', 1);
    if (zbnFxK4()) Kairos.light(A.x + A.face * 200, -150, [255, 230, 170], 420, 0.8, 0.9);
  },
  // abre em lascas de luz
  zbnXLight(e, G, A, D) {
    Sound.sfx('zbnLight', 1);
    ScreenFX.doFlash(0.3, '255,236,180');
    Effects.spawn('speedlines', { dir: A.face, life: 0.5, n: 28, alpha: 0.55 });
    if (zbnFxK4()) { Kairos.bloom(0.9, 0.6); Kairos.wave(D.x, D.y - 120, { amp: 26, r: 520, life: 0.5 }); }
  },
  // a freada sentado: o sulco das duas nádegas e o pó
  zbnXSitFx(e, G, A) {
    zbnFxDust(A.x, 16, 0, -6, { speed: 420, size: 16 });
    zbnFxFurrow(A.x - A.face * 70, A.x);
    zbnFxStampAt(A.x - A.face * 10, -10, 'rump', 22, { life: 0.4 });
    Sound.sfx('zbnSit', 1);
    if (typeof Music !== 'undefined') Music.duck(0.6, 0.6);
    if (zbnFxK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
  // olha para um lado e para o outro
  zbnXLook(e) { Sound.sfx('zbnLook', 0.7, { pitch: (e.o && e.o.k) ? 1.12 : 1 }); },
  // assobia (as notas sobem na camada da frente)
  zbnXWhistle(e) { Sound.sfx('zbnWhistle', 0.9); void e; },
});
