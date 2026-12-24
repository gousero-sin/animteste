// Bento: o supremo ÚLTIMA TRAVESSIA. O toque de proa confirma a cena: a água do canal sobe até a linha das tábuas e
// cobre o chão inteiro, uma BALSA DE TINTA se desenha prancha por prancha sob os dois, e três remadas fundas levam a
// balsa — a margem do outro lado (estacas, juncos e o pequeno cais) vem chegando e as marcas da água correm para trás.
// Bento crava o remo no fundo (a coluna de água), salta por cima dele, cai na proa (a balsa afunda a ponta e espirra),
// a balsa para, e só então a ONDA que vinha atrás se ergue em tinta e quebra sobre o rival. A água baixa e a cena some.
// Só apresentação: o roteiro de posições e danos está em moves/bento-special.js (CINE.bntTravessia).
'use strict';

const bntXOn = M => M && M.cine && M.cine.id === 'bntTravessia';
const bntXFr = env => env.M.cine.f + (env.alpha || 0);
const BNT_X_PLANKS = 9;

// quanto a água está alta (0 a 1): sobe nos primeiros 20 quadros, baixa depois da onda
function bntXWater(f) { return f < 20 ? Ease.o(f / 20) : f < BNT_X_FINAL + 24 ? 1 : Math.max(0, 1 - (f - BNT_X_FINAL - 24) / 26); }
// o quanto a balsa andou (0 a 1): avança em cada remada e no salto
function bntXTravel(f) {
  let t = 0;
  for (const g of BNT_X_STROKES) t += clamp((f - g + 4) / 18, 0, 1) * 0.22;
  t += clamp((f - BNT_X_PLANT) / 50, 0, 1) * 0.34;
  return t;
}
// a balsa afunda a ponta onde ele cai (−1 a 1) e balança depois de parar
function bntXTilt(f) {
  if (f < BNT_X_PROW) return Math.sin(f * 0.12) * 0.012;
  const u = f - BNT_X_PROW;
  return 0.09 * Math.exp(-u / 16) * Math.cos(u * 0.32);
}

// a água do canal: uma faixa funda com a linha da superfície que ondula e as marcas que correm para trás
function bntXRiver(ctx, e, f, rise) {
  if (rise <= 0.01) return;
  const W = 2600, x0 = e.cx - W / 2, top = -10 * rise, rr = rng(57), drift = bntXTravel(f) * 900 * e.side;
  ctx.save(); ctx.globalAlpha *= Math.min(1, rise * 1.4);
  const g = ctx.createLinearGradient(0, top - 4, 0, 90);
  g.addColorStop(0, 'rgba(95,177,207,0.95)'); g.addColorStop(0.25, 'rgba(20,87,114,0.95)'); g.addColorStop(1, 'rgba(8,40,56,1)');
  const surf = [];
  for (let i = 0; i <= 52; i++) { const x = x0 + W * i / 52; surf.push([x, top + Math.sin(x * 0.02 + f * 0.12) * 2.4 * rise]); }
  poly(ctx, surf.concat([[x0 + W, 120], [x0, 120]])); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#10161a'; ctx.lineWidth = 3; poly(ctx, surf); ctx.stroke();
  ctx.strokeStyle = 'rgba(234,247,251,0.85)'; ctx.lineWidth = 1.4; poly(ctx, surf.map(([x, y]) => [x, y + 3])); ctx.stroke();
  // as marcas de corrente: traços que correm para trás conforme a balsa anda
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const bx = rr() * W, y = 12 + rr() * 70, L = 20 + rr() * 50;
    const x = x0 + ((bx - drift - f * 0.6 * e.side) % W + W) % W;
    ctx.strokeStyle = `rgba(157,214,235,${0.25 + 0.25 * (1 - y / 90)})`; ctx.lineWidth = 2 - y / 90;
    poly(ctx, [[x, y], [x + L, y]]); ctx.stroke();
  }
  ctx.restore();
}
// a outra margem: estacas, juncos e o pequeno cais que se aproximam
function bntXBank(ctx, e, f, rise) {
  if (rise <= 0.05) return;
  const x = e.cx + e.side * (1050 - bntXTravel(f) * 560), s = e.side;
  ctx.save(); ctx.globalAlpha *= Math.min(1, rise * 1.2);
  // o barranco
  poly(ctx, [[x - s * 40, -8], [x + s * 30, -46], [x + s * 900, -52], [x + s * 900, -8]]); ctx.closePath();
  ctx.fillStyle = '#3b3a32'; ctx.fill(); ctx.strokeStyle = '#10161a'; ctx.lineWidth = 3; ctx.stroke();
  // o cais: tábuas sobre estacas
  for (let i = 0; i < 3; i++) {
    const px = x - s * (20 + i * 56);
    poly(ctx, [[px, -38], [px, 30]]); ctx.strokeStyle = '#10161a'; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = '#7b4e27'; ctx.lineWidth = 6; ctx.stroke();
  }
  bntDFill(ctx, [[x + s * 10, -44], [x - s * 150, -44], [x - s * 150, -34], [x + s * 10, -34]], '#9c6a3a', '#10161a', 2.4);
  // os juncos
  const rr = rng(31);
  for (let i = 0; i < 14; i++) {
    const rx = x + s * (40 + rr() * 260), h = 40 + rr() * 60, sway = Math.sin(f * 0.07 + i) * 6;
    ctx.strokeStyle = '#10161a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx, -46); ctx.quadraticCurveTo(rx + sway * 0.4, -46 - h * 0.6, rx + sway, -46 - h); ctx.stroke();
    ctx.strokeStyle = '#6f7a3c'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.restore();
}
// a balsa de tinta: as pranchas aparecem uma a uma (riscadas), amarradas por duas cordas; afunda a ponta da proa
function bntXRaft(ctx, e, f, M) {
  const A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a], s = e.side;
  const built = clamp((f - 6) / 22, 0, 1), sink = f > BNT_X_FINAL + 24 ? clamp((f - BNT_X_FINAL - 24) / 26, 0, 1) : 0;
  if (built <= 0 || sink >= 1) return;
  const x0 = Math.min(A.x, D.x) - 110, x1 = Math.max(A.x, D.x) + 110, cx = (x0 + x1) / 2, L = x1 - x0, tilt = bntXTilt(f) * s;
  ctx.save(); ctx.translate(cx, -6 + sink * 30); ctx.rotate(tilt); ctx.globalAlpha *= 1 - sink;
  const n = BNT_X_PLANKS, pw = L / n;
  for (let i = 0; i < n; i++) {
    const k = clamp(built * n - (s > 0 ? i : n - 1 - i), 0, 1);
    if (k <= 0) continue;
    const px = -L / 2 + i * pw, bob = Math.sin(f * 0.15 + i * 0.7) * 1.2;
    bntDFill(ctx, [[px + 1, -4 + bob], [px + pw * k - 1, -4 + bob], [px + pw * k - 1, 12 + bob], [px + 1, 12 + bob]], i % 2 ? '#9c6a3a' : '#b5844e', '#10161a', 2.2);
    ctx.strokeStyle = 'rgba(16,22,26,0.45)'; ctx.lineWidth = 1; poly(ctx, [[px + 5, 3 + bob], [px + pw * k - 6, 4 + bob]]); ctx.stroke();
  }
  if (built >= 1) {
    // as duas cordas que amarram as pranchas e a proa erguida
    ctx.strokeStyle = '#7d6438'; ctx.lineWidth = 3;
    for (const u of [-0.32, 0.32]) { poly(ctx, [[u * L - 4, -6], [u * L + 4, 14]]); ctx.stroke(); }
    const px = s * L / 2;
    bntDFill(ctx, [[px, -4], [px + s * 26, -20], [px + s * 30, -14], [px + s * 6, 12]], '#9c6a3a', '#10161a', 2.4);
  }
  ctx.restore();
}
// a onda de tinta: cresce atrás do Bento depois que a balsa para e quebra por cima do rival no golpe final
function bntXWave(ctx, e, f, M, front) {
  const g0 = BNT_X_STOP + 4;
  if (f < g0 || f > BNT_X_FINAL + 30) return;
  const D = M.fighters[1 - M.cine.a], s = e.side;
  const grow = Ease.o(clamp((f - g0) / (BNT_X_FINAL - g0), 0, 1)), fade = clamp(1 - (f - BNT_X_FINAL - 6) / 24, 0, 1);
  const H = 60 + 300 * grow, x = lerp(e.ax - s * 420, D.x - s * 40, Ease.i2 ? Ease.i2(grow) : grow * grow), curl = grow;
  ctx.save(); ctx.globalAlpha *= fade;
  const back = [[x - s * 260, 0], [x - s * 180, -H * 0.5], [x - s * 60, -H * 0.92], [x + s * 30 * curl, -H], [x + s * 90 * curl, -H * 0.82], [x + s * 70 * curl, -H * 0.62], [x + s * 10, -H * 0.55], [x + s * 40, 0]];
  if (!front) {
    poly(ctx, back); ctx.closePath();
    const g = ctx.createLinearGradient(0, -H, 0, 0);
    g.addColorStop(0, 'rgba(95,177,207,0.98)'); g.addColorStop(0.4, 'rgba(20,87,114,0.98)'); g.addColorStop(1, 'rgba(8,40,56,1)');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#10161a'; ctx.lineWidth = 4; ctx.stroke();
    // as linhas de corrente dentro da onda
    ctx.strokeStyle = 'rgba(157,214,235,0.55)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) { const k = i / 4; poly(ctx, [[x - s * (220 - 40 * k), -H * 0.1 * i], [x - s * (60 + 20 * i), -H * (0.3 + 0.18 * i)]]); ctx.stroke(); }
  } else {
    // a crista de espuma que enrola e as gotas que caem da crista (por cima dos lutadores)
    ctx.strokeStyle = '#10161a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; poly(ctx, back.slice(2, 7)); ctx.stroke();
    ctx.strokeStyle = 'rgba(234,247,251,0.98)'; ctx.lineWidth = 5; ctx.stroke();
    const rr = rng(77 + (f | 0));
    for (let i = 0; i < 6; i++) bntDrop(ctx, x + s * (20 + rr() * 80) * curl, -H * (0.7 + rr() * 0.3) + rr() * 30, 3 + rr() * 2.5, s * 200, 300, 0.9);
  }
  ctx.restore();
}

FXD.bntXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!bntXOn(M)) { e.life = age; return; }
    const f = bntXFr(env), rise = bntXWater(f);
    bntXBank(ctx, e, f, rise);
    bntXRiver(ctx, e, f, rise);
    bntXWave(ctx, e, f, M, false);
    bntXRaft(ctx, e, f, M);
  },
};
// por cima: o lábio da água na frente da balsa, a crista da onda e o véu azul da cena
FXD.bntXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!bntXOn(M)) { e.life = age; return; }
    const f = bntXFr(env), rise = bntXWater(f);
    if (rise > 0.05) {
      ctx.save(); ctx.globalAlpha *= 0.8 * rise;
      const lip = [];
      for (let i = 0; i <= 40; i++) { const x = e.cx - 1300 + 2600 * i / 40; lip.push([x, 6 + Math.sin(x * 0.03 - f * 0.18) * 2.2]); }
      poly(ctx, lip.concat([[e.cx + 1300, 40], [e.cx - 1300, 40]])); ctx.closePath();
      ctx.fillStyle = 'rgba(20,87,114,0.55)'; ctx.fill();
      ctx.strokeStyle = 'rgba(234,247,251,0.7)'; ctx.lineWidth = 1.4; poly(ctx, lip); ctx.stroke();
      ctx.restore();
    }
    bntXWave(ctx, e, f, M, true);
  },
};

function bntXFinalHit(x, y, dir, dmg) {
  bntHitCore(x, y, dir, dmg, 2.4, 2, 0);
  if (bntK4()) { Kairos.impactFrame(3, { ink: [16, 22, 26], paper: [214, 240, 250] }); Kairos.shot('final', { dir }); Kairos.bloom(0.6, 0.5); }
  ScreenFX.doFlash(0.3, '214,240,250');
  Effects.spawn('ring', { p: [x, y], r0: 40, r1: 420, w: 12, color: BNT_WATER, life: 0.45 });
  Effects.spawn('bntFan', { p: [x - dir * 60, y + 30], face: dir, r: 120, a0: -100, a1: 60, w: 40, life: 0.5 });
  bntSpray(x, y, 30, -90, 900, 160, 6);
  bntRipple(x, 160, 4, 1.2);
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { bntXFinal: (x, y, dir, big, dmg) => bntXFinalHit(x, y, dir, dmg) });
Object.assign(FXP.events, {
  // a cena nasce aqui (a simulação manda o centro e o lado)
  bntXSetup(e) {
    Effects.spawn('bntXScene', { life: 6, cx: e.cx, side: e.side, ax: e.ax });
    Effects.spawn('bntXFront', { life: 6, cx: e.cx, side: e.side, ax: e.ax });
  },
});
// a ponta do remo do Bento na cena (onde a água espirra)
const bntXTipOf = (G, A) => { const v = G.views[A.slot]; return v && v.S && v.S.tip ? v.S.tip.slice() : [A.x + A.face * 90, -20]; };
Object.assign(Supreme.extra, {
  // a água sobe: a música abaixa, a cor esfria
  bntXRiver(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('bntXWave', 0.5, { pitch: 0.7 }); Sound.sfx('bntGourd', 0.6);
    if (bntK4()) Kairos.grade({ sat: 0.85, tint: [0.9, 1.0, 1.1], contrast: 1.08 }, 5, 0.6);
    bntRipple(A.x, 200, 4, 1.2);
  },
  // a balsa se desenha sob os dois
  bntXRaft(e, G, A) { Sound.sfx('bntPlant', 0.5, { pitch: 1.2 }); bntSpray(A.x, -4, 8, -90, 260, 140, 3.4); },
  // cada remada: a pá mergulha e o leque de água sai para trás
  bntXStroke(e, G, A) {
    const p = bntXTipOf(G, A);
    Sound.sfx('bntXRow', 0.9, { pitch: 1 + (e.o && e.o.k || 0) * 0.06 });
    Effects.spawn('bntFan', { p, face: -A.face, r: 60, a0: -80, a1: 30, w: 26, life: 0.34 });
    bntSpray(p[0], p[1], 12, A.face > 0 ? -140 : -40, 480, 60, 4.2);
    bntRipple(p[0], 90, 3, 0.9);
  },
  // crava o remo no fundo: a coluna de água
  bntXPlantFx(e, G, A) {
    const p = bntXTipOf(G, A);
    Sound.sfx('bntXPlant', 1);
    bntSpray(p[0], -6, 22, -90, 820, 34, 5);
    bntRipple(p[0], 140, 4, 1);
    Camera.shake(8, 0.25);
  },
  // o salto por cima do remo: o casaco abre e pinga
  bntXVault(e, G, A) {
    const v = G.views[A.slot];
    Sound.sfx('bntCoat', 0.8); Sound.sfx('bntSwish', 0.7, { pitch: 0.8 });
    if (v && v.extra) for (const fl of v.extra.flaps) fl.kick(0.2);
    if (v && v.S) bntSpray(v.S.hip[0], v.S.hip[1], 8, 90, 160, 160, 3);
  },
  // cai na proa: a balsa afunda a ponta e espirra dos dois lados
  bntXProw(e, G, A) { Sound.sfx('bntStep', 1, { pitch: 0.7 }); bntSpray(A.x, -6, 16, -90, 600, 150, 4.6); Camera.shake(10, 0.3); if (bntK4()) Kairos.shot('bump', { dir: A.face }); },
  // a balsa para: o silêncio antes da onda (a corda das cabaças balança)
  bntXStop(e, G, A) { Sound.sfx('bntGourd', 0.7); Sound.sfx('bntRope', 0.5); bntRipple(A.x, 220, 3, 1.2); },
  // a onda se ergue atrás
  bntXWave(e, G, A) { Sound.sfx('bntXWave', 1); if (bntK4()) Kairos.wave(A.x - A.face * 300, -40, { amp: 26, r: 600, life: 0.8 }); },
  // a água baixa e a música volta
  bntXSettle(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (bntK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    Sound.sfx('bntWet', 0.6, { pitch: 0.8 });
    bntRipple(A.x, 260, 4, 1.4);
  },
});
