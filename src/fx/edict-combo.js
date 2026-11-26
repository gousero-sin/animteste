// Peças dos combos fluidos da Magistrada dos Éditos: a placa 肅靜 que desce nas Três Batidas de Silêncio, as placas 迴避 do
// Cortejo, a escada de talas, o biombo de papel, o corredor de varas dos meirinhos, a canga (枷), a sombra do xiezhi e o
// portão vermelho do yamen. Só apresentação.
'use strict';

const edtFoe = (F) => (typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null);
const edtFoeView = (F) => (typeof G !== 'undefined' && G.views ? G.views[1 - F.slot] : null);
const edtFollowJoint = (slot, k, dy = 0) => () => {
  const v = typeof G !== 'undefined' && G.views ? G.views[slot] : null;
  if (v && v.S && v.S[k]) return [v.S[k][0], v.S[k][1] + dy];
  const F = G.M.fighters[slot];
  return [F.x, F.y - 120 + dy];
};

// ---------- a fera: o xiezhi em tinta e ouro, um chifre só ----------
function edtBeastDraw(ctx, x, y, s, face, o = {}) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(face * s, s);
  ctx.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
  const ink = o.ink || EDT_INK, gold = EDT_GOLD;
  // corpo, pescoço, cabeça e as quatro patas
  const body = [[-120, -96], [-70, -128], [10, -130], [52, -150], [78, -196], [104, -206], [136, -192], [150, -176], [138, -160], [112, -158], [96, -128], [84, -96], [92, -40], [104, 0], [84, 0], [70, -46], [40, -78], [-40, -80], [-60, -40], [-48, 0], [-68, 0], [-84, -46], [-100, -60], [-110, -30], [-96, 0], [-118, 0], [-132, -60]];
  poly(ctx, body); ctx.closePath();
  ctx.fillStyle = ink; ctx.fill();
  ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
  // a juba: tufos de tinta que ondulam
  const t = o.t || 0;
  ctx.strokeStyle = ink; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = 30 + i * 12, by = -150 - i * 8, w = Math.sin(t * 8 + i) * 8;
    ctx.lineWidth = 9 - i * 0.6; poly(ctx, [[bx, by], [bx - 26 + w, by + 8], [bx - 44 + w * 1.4, by + 26]]); ctx.stroke();
  }
  ctx.strokeStyle = gold; ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i += 2) { const bx = 30 + i * 12, by = -150 - i * 8; poly(ctx, [[bx, by], [bx - 30, by + 12]]); ctx.stroke(); }
  // o chifre único, curvo para a frente
  poly(ctx, [[112, -204], [138, -250], [168, -268], [152, -244], [128, -200]]); ctx.closePath();
  ctx.fillStyle = gold; ctx.fill(); ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 2; ctx.stroke();
  // a cauda em chama de tinta
  ctx.strokeStyle = ink; ctx.lineWidth = 10;
  poly(ctx, catmullPts([[-120, -96], [-150, -120], [-150, -160], [-130, -176]], 4)); ctx.stroke();
  // os olhos: fechados (linha de ouro) ou abertos (brasas)
  const eye = o.eyes || 0;
  if (eye > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(120, -184, 0, 120, -184, 22 * eye);
    g.addColorStop(0, `rgba(255,220,140,${eye})`); g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; circle(ctx, 120, -184, 22 * eye); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffe7a6'; ctx.beginPath(); ctx.ellipse(120, -184, 6, 3 * eye + 0.5, -0.2, 0, TAU); ctx.fill();
  } else { ctx.strokeStyle = gold; ctx.lineWidth = 2; poly(ctx, [[112, -184], [128, -186]]); ctx.stroke(); }
  ctx.restore();
}

// ---------- Três Batidas de Silêncio: a placa 肅靜 desce um palmo a cada batida e cai inteira na última ----------
FXD.edtSilenceBoard = {
  layer: 'back', life: 1.4,
  draw(ctx, e, age) {
    const st = e.st || 1, tgt = st === 1 ? -520 : -430;
    if (e.y === undefined) e.y = -900;
    if (st < 3) e.y += (tgt - e.y) * 0.3;
    else { e.vy = (e.vy || 0) + 0.9; e.y = Math.min(-70, e.y + e.vy * 4); }
    const k = age / e.life;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    if (st < 3) { edtChain(ctx, e.x - 18, -1200, e.y - 70); edtChain(ctx, e.x + 18, -1200, e.y - 70); }
    edtPlaque(ctx, e.x, e.y, 58, 140, '肅靜', null, { rot: st >= 3 && e.y >= -71 ? e.face * 0.1 : 0 });
  },
};
// ---------- Cortejo: as placas 迴避 marcham dos dois lados ----------
FXD.edtCortegeBoards = {
  layer: 'back', life: 0.75,
  draw(ctx, e, age) {
    const F = G.M.fighters[e.slot], k = age / e.life, bob = Math.abs(Math.sin(age * 14)) * 8;
    ctx.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
    for (const off of [-110, -190]) {
      const x = F.x + F.face * off;
      ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 7; poly(ctx, [[x, -10 - bob], [x, -250 - bob]]); ctx.stroke();
      ctx.strokeStyle = EDT_RED; ctx.lineWidth = 4; poly(ctx, [[x, -10 - bob], [x, -250 - bob]]); ctx.stroke();
      edtPlaque(ctx, x, -300 - bob, 48, 110, '迴避', null, { wood: '#5a1810', gold: true });
    }
  },
};
// ---------- Escada de Talas: cinco talas cravadas no ar em diagonal ----------
FXD.edtStairs = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    for (let i = 0; i < 5; i++) {
      const t = age - i * 0.06;
      if (t < 0) continue;
      const pop = Math.min(1, t / 0.06), x = e.x + e.face * (50 + i * 36), y = -50 - i * 48;
      edtSlipDraw(ctx, x - e.face * 30 * pop, y, e.face > 0 ? 0 : Math.PI, 60 * pop, 8);
    }
  },
};
// ---------- Volta do Biombo: o biombo de papel abre entre os dois e rasga quando ela atravessa ----------
FXD.edtScreen = {
  layer: 'front', life: 0.75,
  draw(ctx, e, age) {
    const open = Math.min(1, age / 0.12), k = age / e.life, rip = e.rip !== undefined ? age - e.rip : -1;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    const pw = 44, ph = 210, n = 4;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? -1 : 1, x0 = e.x + (i - n / 2) * pw * open, x1 = x0 + pw * open;
      const lean = side * 6 * open;
      ctx.save();
      if (rip >= 0) { ctx.translate(e.x, -ph / 2); ctx.rotate((i - 1.5) * rip * 1.6); ctx.translate(-e.x + (i - 1.5) * rip * 260, ph / 2 + rip * rip * 900); }
      const pts = [[x0, -ph], [x1, -ph + lean], [x1, 0 + lean * 0.2], [x0, 0]];
      poly(ctx, pts); ctx.closePath();
      ctx.fillStyle = 'rgba(239,233,218,0.88)'; ctx.fill();
      ctx.strokeStyle = '#4a2a1a'; ctx.lineWidth = 4; ctx.stroke();
      // a pintura de tinta no papel: montanha e pinheiro
      ctx.strokeStyle = 'rgba(23,22,26,0.6)'; ctx.lineWidth = 2;
      poly(ctx, [[x0 + 4, -ph * 0.35], [lerp(x0, x1, 0.4), -ph * 0.6], [x1 - 4, -ph * 0.42]]); ctx.stroke();
      if (i === 1) { ctx.fillStyle = EDT_RED; circle(ctx, lerp(x0, x1, 0.6), -ph * 0.78, 6); ctx.fill(); }
      ctx.restore();
    }
  },
};
// ---------- Corredor de Varas: seis varas sem corpo batem de cima, alternando os lados ----------
FXD.edtCorridor = {
  layer: 'back', life: 0.85,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    for (let i = 0; i < 6; i++) {
      const t = age - i * 0.075;
      if (t < 0 || t > 0.4) continue;
      const side = i % 2 ? -1 : 1, x = e.x + e.face * (70 + i * 40), u = Math.min(1, t / 0.07);
      const ang = lerp(side * -1.2, side * -0.25, Ease.i2(u)), L = 230;
      const top = [x + Math.sin(ang) * L, -Math.cos(ang) * L - 10];
      ctx.globalAlpha = (k > 0.8 ? (1 - k) / 0.2 : 1) * (t > 0.25 ? 1 - (t - 0.25) / 0.15 : 1);
      ctx.lineCap = 'round';
      ctx.strokeStyle = EDT_LINE; ctx.lineWidth = 11; poly(ctx, [[x, -6], top]); ctx.stroke();
      ctx.strokeStyle = EDT_RED; ctx.lineWidth = 7; poly(ctx, [[x, -6], [lerp(x, top[0], 0.5), lerp(-6, top[1], 0.5)]]); ctx.stroke();
      ctx.strokeStyle = '#1d1b20'; poly(ctx, [[lerp(x, top[0], 0.5), lerp(-6, top[1], 0.5)], top]); ctx.stroke();
      if (u >= 1 && t < 0.12) { ctx.strokeStyle = `rgba(${EDT_RGB_PAPER},0.8)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, -4, 30, 6, 0, 0, TAU); ctx.stroke(); }
    }
  },
};
// ---------- a canga: duas metades de tábua fecham no pescoço e nos pulsos ----------
FXD.edtCangue = {
  layer: 'front', life: 0.95,
  draw(ctx, e, age, env) {
    const [x, y] = fxPos(e, env), close = Math.min(1, age / 0.13), k = age / e.life;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    const W = 150, H = 26, gap = (1 - Ease.o(close)) * 90;
    for (const sgn of [-1, 1]) {
      const cx = x + sgn * (W / 4 + gap);
      ctx.save(); ctx.translate(cx, y + 26);
      edtInk(ctx, [[-W / 4, -H / 2], [W / 4, -H / 2], [W / 4, H / 2], [-W / 4, H / 2]], '#6b4423', 3.4);
      ctx.strokeStyle = 'rgba(30,16,8,0.6)'; ctx.lineWidth = 1.4;
      poly(ctx, [[-W / 4 + 4, -3], [W / 4 - 4, -5]]); ctx.stroke();
      ctx.restore();
    }
    if (close >= 1) {
      // a tira de papel do selo e o ideograma
      ctx.fillStyle = EDT_PAPER; ctx.fillRect(x - 8, y + 10, 16, 34);
      ctx.font = `900 14px ${EDT_CJK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = EDT_RED; ctx.fillText('枷', x, y + 27);
    }
  },
};
// ---------- a sombra do xiezhi passa por baixo e chifra para cima ----------
FXD.edtBeastRun = {
  layer: 'back', life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, x = lerp(e.x0, e.x1, Ease.o(Math.min(1, k * 1.6))), y = -Math.max(0, k - 0.5) * 260;
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 0.85;
    edtBeastDraw(ctx, x, y, 0.75, e.face, { eyes: 1, t: age, alpha: 1 });
  },
};
// ---------- o portão do yamen: duas folhas vermelhas de tachas fecham no oponente ----------
FXD.edtGate = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const close = Math.min(1, age / 0.17), k = age / e.life, slam = e.slam !== undefined ? age - e.slam : -1;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    const W = 96, H = 270, shut = Ease.i2(close);
    for (const sgn of [-1, 1]) {
      const hinge = e.x + sgn * W, w = W * Math.max(0.08, shut);
      const x0 = sgn < 0 ? hinge : hinge - w, x1 = sgn < 0 ? hinge + w : hinge;
      const shake = slam >= 0 && slam < 0.15 ? Math.sin(slam * 90) * 4 : 0;
      edtInk(ctx, [[x0 + shake, -H], [x1 + shake, -H], [x1 + shake, 0], [x0 + shake, 0]], '#8e1f1a', 4);
      ctx.fillStyle = EDT_GOLD;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { if (w < 30) continue; circle(ctx, lerp(x0, x1, (c + 0.5) / 3) + shake, -H * (0.12 + r * 0.19), 3.6); ctx.fill(); }
      // a argola de bronze na borda de dentro
      if (shut > 0.8) { ctx.strokeStyle = EDT_GOLD; ctx.lineWidth = 3; circle(ctx, (sgn < 0 ? x1 - 14 : x0 + 14) + shake, -H * 0.5, 9); ctx.stroke(); }
    }
    if (slam >= 0 && slam < 0.2) { ctx.globalAlpha = 1 - slam / 0.2; ctx.fillStyle = EDT_PAPER; ctx.fillRect(e.x - 3, -H, 6, H); }
  },
};

Object.assign(FXP.moves, {
  // ---- Três Batidas de Silêncio ----
  edtSilenceA(F, view) { view.edtSilence = Effects.spawn('edtSilenceBoard', { x: F.x - F.face * 70, face: F.face, st: 1, life: 1.4 }); FXP.moves.edtBlockClap(F, view); },
  edtSilenceB(F, view) { if (view.edtSilence) view.edtSilence.st = 2; FXP.moves.edtBlockClap(F, view); },
  edtSilenceC(F, view) {
    if (view.edtSilence) view.edtSilence.st = 3;
    FXP.moves.edtSentSlam(F, view);
    edtDust(F.x - F.face * 70, 6, 260);
    Camera.shake(7, 0.2);
  },
  // ---- Cortejo ----
  edtCortege(F) { Effects.spawn('edtCortegeBoards', { slot: F.slot, life: 0.75 }); edtDust(F.x, 4, 200); },
  // ---- Ajoelhar o Réu ----
  edtKneelFx(F) {
    const v = edtFoeView(F);
    if (!v || !v.S) return;
    Effects.spawn('ring', { p: v.S.kB.slice(), r0: 6, r1: 40, w: 3, color: EDT_RGB_INK, life: 0.14, alpha: 0.8 });
    Effects.spawn('ring', { p: v.S.kF.slice(), r0: 6, r1: 40, w: 3, color: EDT_RGB_RED, life: 0.16 });
  },
  edtGavelFloor(F) {
    const O = edtFoe(F), x = O ? lerp(F.x, O.x, 0.6) : F.x + F.face * 70;
    edtDust(x, 8, 320); edtSplinters(x, -6, 6, 420); Decals.crack(x, 60, 6, 3);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 170, w: 5, color: EDT_RGB_GOLD, life: 0.3 });
    Effects.spawn('edtTag', { p: [x, -150], text: 'DE JOELHOS', glyph: '跪', gsize: 46, size: 22, life: 0.9 });
    Camera.shake(8, 0.22);
  },
  // ---- Escada de Talas ----
  edtSlipStairs(F) { Effects.spawn('edtStairs', { x: F.x, face: F.face, life: 1.1 }); },
  // ---- Volta do Biombo ----
  edtScreenOpen(F, view) { const O = edtFoe(F); view.edtScreen = Effects.spawn('edtScreen', { x: O ? lerp(F.x, O.x, 0.5) : F.x + F.face * 60, life: 0.75 }); },
  edtScreenRip(F, view) {
    const e = view.edtScreen;
    if (e && Effects.list.includes(e)) { e.rip = Effects.time - e.t0; edtPaperBits(e.x, -120, 14, 520); }
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 12, alpha: 0.4 });
  },
  // ---- Dança das Asas ----
  edtWingDance(F, view) {
    const p = edtPt(view, 'head');
    for (let i = 0; i < 3; i++) Effects.spawn('slash', { p, r: 70 + i * 18, face: F.face, a0: i * 120, a1: i * 120 + 200, color: i % 2 ? EDT_RGB_GOLD : EDT_RGB_INK, life: 0.2 + i * 0.05, alpha: 0.7 });
  },
  // ---- Corredor de Varas ----
  edtCorridor(F) { Effects.spawn('edtCorridor', { x: F.x, face: F.face, layer: 'mid' + (1 - F.slot), life: 0.85 }); },
  // ---- Canga ----
  edtCangueFx(F) {
    const O = edtFoe(F);
    if (!O) return;
    Effects.spawn('edtCangue', { follow: edtFollowJoint(O.slot, 'neck', -6), life: 0.95 });
  },
  edtCangueStomp(F) {
    const O = edtFoe(F), x = O ? O.x : F.x + F.face * 80;
    edtSplinters(x, -20, 10, 520); edtDust(x, 8, 320); Decals.crack(x, 60, 6, 3);
    Effects.spawn('edtStar', { p: [x, -30], size: 50, spikes: 9 });
    if (edtK()) Kairos.shot('slam', { dir: F.face });
    Camera.shake(10, 0.26);
  },
  // ---- Chifrada ----
  edtBeastHorn(F) {
    const O = edtFoe(F), x1 = O ? O.x - F.face * 40 : F.x + F.face * 120;
    Effects.spawn('edtBeastRun', { x0: F.x - F.face * 120, x1, face: F.face, life: 0.42 });
    edtDust(F.x, 6, 260);
  },
  edtHeelDrop(F, view) {
    const p = edtPt(view, 'fB');
    Effects.spawn('ring', { p, r0: 10, r1: 90, w: 4, color: EDT_RGB_GOLD, life: 0.2 });
    Particles.burst(PT.STREAK, p[0], p[1] - 60, 8, { dir: 90, spread: 14, speed: 900, size: 2.2, life: 0.22, drag: 1, alpha: 0.8, rgb: [239, 233, 218] });
  },
  // ---- Portão do Yamen ----
  edtGateClose(F, view) { const O = edtFoe(F); view.edtGate = Effects.spawn('edtGate', { x: O ? O.x : F.x + F.face * 90, layer: 'front', life: 0.8 }); },
  edtGateSlam(F, view) {
    const e = view.edtGate;
    if (e && Effects.list.includes(e)) { e.slam = Effects.time - e.t0; edtDust(e.x, 10, 380); }
    if (edtK()) Kairos.wave(e ? e.x : F.x, -130, { amp: 16, r: 360, life: 0.3 });
    Camera.shake(11, 0.28);
  },
});
