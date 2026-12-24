// Qiu: impactos, peças de efeito e os eventos das Duas Liberdades. Linguagem: PEDRA E TINTA. O impacto é uma
// interseção do tabuleiro (duas linhas finas de tinta que se cruzam no ponto, com o ponto-estrela no centro) e uma
// pedra de porcelana que estala e quica: escura de aro claro para o primeiro jogador, clara de aro escuro para o
// segundo. Em volta, respingos de tinta de pincel, poeira de neve do pátio, lascas de cedro ou um fio de cobre,
// conforme a família do golpe. Nada brilha por magia: o que dá peso é o estalo, o quique da pedra e a linha.
// Efeitos dos golpes (mvfx) em fx/weiqi-combo.js; supremo em fx/weiqi-cine.js; pulso e piso em fx/weiqi-extra.js.
'use strict';

const WQI_FX_INK = '#111923', WQI_FX_LINEN = '243,227,196', WQI_FX_COPPER = '213,144,83', WQI_FX_SNOW = [236, 240, 244];
const wqiK4 = () => typeof Kairos !== 'undefined';

Object.assign(ELEMENT_SFX, { wqiInk: 'wqiPlace', wqiStone: 'wqiPlace2' });

// a pedra do slot como cores de efeito (mesmas do desenho)
const wqiFxStone = slot => wqiStoneColors(slot || 0);

// ---------- peças de efeito ----------
// a interseção: duas linhas de tinta que se abrem a partir do ponto, com o ponto-estrela no meio
FXD.wqiCross = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), L = (e.r || 46) * Ease.o(Math.min(1, k * 3.2)), rot = e.rot || 0;
    ctx.globalAlpha = 1 - k * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.lineCap = 'round';
    for (const [w, c] of [[5, `rgba(${WQI_FX_LINEN},0.9)`], [2, WQI_FX_INK]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.moveTo(0, -L); ctx.lineTo(0, L); ctx.stroke();
    }
    // as marcas da grade vizinha, curtas, só no começo
    if (k < 0.6) {
      ctx.strokeStyle = `rgba(17,25,35,${0.5 * (1 - k / 0.6)})`; ctx.lineWidth = 1.2;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * L * 0.5, -L * 0.25); ctx.lineTo(d * L * 0.5, L * 0.25); ctx.moveTo(-L * 0.25, d * L * 0.5); ctx.lineTo(L * 0.25, d * L * 0.5); ctx.stroke(); }
    }
    ctx.fillStyle = WQI_FX_INK; circle(ctx, 0, 0, 3.4 * (1 - k * 0.5)); ctx.fill();
    ctx.restore();
  },
};
// a pedra que estala e quica: sai do ponto do golpe, bate no chão duas vezes e assenta (ou some no ar)
FXD.wqiStonePop = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x0, y0] = fxPos(e, env);
    const vx = e.vx || 0, vy = e.vy !== undefined ? e.vy : -260;
    let x = x0 + vx * age, y = y0 + vy * age + 1500 * age * age, sq = 1;
    if (e.ground !== false && y > -4) { y = -4 - Math.abs(Math.sin(age * 18)) * 14 * (1 - k); sq = 0.8; }
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    wqiStone(ctx, x, y, e.r || 7, e.slot, 0.82 * sq);
  },
};
// o respingo de tinta de pincel: gotas alongadas na direção do golpe e uma mancha no centro
FXD.wqiInk = {
  layer: 'front', life: 0.32,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 7, R = e.r || 40, dir = e.dir || 1;
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = WQI_FX_INK;
    for (let i = 0; i < n; i++) {
      const a = (dir > 0 ? 0 : Math.PI) + (rr() - 0.5) * 2.2, d = R * (0.3 + rr() * 0.9) * Ease.o(Math.min(1, k * 2.5)), s = (2 + rr() * 4) * (1 - k * 0.6);
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, s * 2.2, s, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(x, y, R * 0.24 * (1 - k * 0.5), R * 0.16 * (1 - k * 0.5), rr() * 3, 0, TAU); ctx.fill();
  },
};
// o anel de neve que abre no chão (pedra pousando, pés que freiam)
FXD.wqiFloorRing = {
  layer: 'back', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, R = (e.r || 30) * (0.5 + Ease.o(k) * 0.9);
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.strokeStyle = e.color || `rgba(${WQI_FX_LINEN},0.9)`; ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.beginPath(); ctx.ellipse(e.x, -2, R, R * 0.22, 0, 0, TAU); ctx.stroke();
  },
};
// lascas de cedro: tiras finas que giram e caem
FXD.wqiSplinters = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 6;
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) {
      const a = (e.dir > 0 ? -30 : 210) * DEG + (rr() - 0.5) * 1.6, sp = 260 + rr() * 260;
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-2, e.y + Math.sin(a) * sp * age + 1300 * age * age);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rr() * 6 + age * 18 * (rr() - 0.5));
      ctx.fillStyle = i % 2 ? '#8e4d2e' : '#c47a45'; ctx.strokeStyle = WQI_FX_INK; ctx.lineWidth = 1;
      ctx.fillRect(-6, -1.4, 12, 2.8); ctx.strokeRect(-6, -1.4, 12, 2.8);
      ctx.restore();
    }
  },
};
// o fio de cobre: um arco fino que corre pela linha do golpe e deixa faíscas mornas
FXD.wqiThread = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 60, f = e.dir || 1, u = Ease.o(Math.min(1, k * 2.5));
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = `rgba(${WQI_FX_COPPER},0.95)`; ctx.lineWidth = 2.4 * (1 - k) + 0.6; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const a = lerp(-1.1, 1.1 * u, i / 14); const p = [x + Math.cos(a) * R * f * 0.6 - f * R * 0.3, y + Math.sin(a) * R * 0.6]; if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
    ctx.fillStyle = `rgba(249,210,151,${1 - k})`;
    const rr = rng(e.seed);
    for (let i = 0; i < 5; i++) { const a = rr() * TAU, d = R * 0.5 * u * (0.5 + rr()); circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6); ctx.fill(); }
  },
};
// texto de leitura ("CERCO", "LIVRE", "CAPTURA") com o selo vermelho
FXD.wqiTag = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), up = Ease.o(Math.min(1, k * 4)) * 22;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `bold ${e.size || 22}px ${typeof FONT_DISPLAY !== 'undefined' ? FONT_DISPLAY : 'sans-serif'}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(e.text).width + 18, h = (e.size || 22) + 8;
    ctx.fillStyle = e.color || '#b94c3f'; ctx.fillRect(x - w / 2, y - up - h / 2, w, h);
    ctx.strokeStyle = WQI_FX_INK; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - up - h / 2, w, h);
    ctx.fillStyle = '#fff5d9'; ctx.fillText(e.text, x, y - up + 1);
  },
};
// a pedra que racha e afunda no piso (retirada pelo rival)
FXD.wqiCrackStone = {
  layer: 'back', life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, c = wqiFxStone(e.slot), r = 11, sink = k * 6, split = Ease.o(Math.min(1, k * 3)) * 5;
    ctx.globalAlpha = 1 - k;
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(e.x + s * split, -6 + sink); ctx.rotate(s * 0.3 * k);
      ctx.fillStyle = c.rim; ctx.beginPath(); ctx.ellipse(0, 0, r + 1.2, (r + 1.2) * 0.42, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.fill();
      ctx.fillStyle = c.body; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.38, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.fill();
      ctx.restore();
    }
  },
};
// a pedra que volta voando para a tigela
FXD.wqiFlyHome = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age, env) {
    const k = Ease.io(Math.min(1, age / e.life)), to = (e.follow && e.follow(env)) || e.to || [e.x, -90];
    const x = lerp(e.x, to[0], k), y = lerp(-8, to[1], k) - Math.sin(k * Math.PI) * 70;
    ctx.globalAlpha = 1 - Math.max(0, (age / e.life - 0.85) / 0.15);
    wqiStone(ctx, x, y, 7 - k * 3, e.slot, 0.8);
  },
};

// ---------- auxiliares ----------
function wqiFxSnow(x, y, n = 6, dir = 0) {
  Particles.burst(PT.DUST, x, y, n, { dir: dir > 0 ? -30 : dir < 0 ? 210 : -90, spread: dir ? 90 : 160, speed: 180, size: 9, life: 0.55, alpha: 0.5, grow: 1.5, drag: 3.2, rgb: WQI_FX_SNOW });
}
function wqiFxCore(x, y, dir, dmg, big, slot, s = 1) {
  Effects.spawn('impact', { p: [x, y], size: (20 + dmg * 0.14) * s, color: WQI_FX_LINEN, spikeColor: '255,255,255', spikes: 4, dir: dir > 0 ? 0 : 180, spread: 120 });
  Effects.spawn('wqiCross', { p: [x, y], r: (30 + dmg * 0.25) * s, rot: dir > 0 ? 0 : 0.0001, life: 0.22 + big * 0.05 });
  Effects.spawn('wqiInk', { p: [x, y], r: 28 + dmg * 0.3, n: 5 + big * 2, dir, life: 0.3 });
  if (big >= 1) Effects.spawn('wqiStonePop', { p: [x, y], vx: dir * (120 + dmg), vy: -320, slot, r: 6 + big, life: 0.7 });
  if (big >= 2) {
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 170, w: 6, color: WQI_FX_LINEN, life: 0.3 });
    if (wqiK4()) { Kairos.impactFrame(2, { ink: [17, 25, 35], paper: [243, 227, 196] }); Kairos.shot('slam', { dir }); }
    Camera.shake(11, 0.28);
  }
}
// quem acertou: o impacto não recebe o slot, então lê a vista mais perto do lado do golpe
const wqiFxSlotAt = () => (typeof G !== 'undefined' && G && G.M ? (G.M.fighters.find(F => F.char === 'weiqi') || { slot: 0 }).slot : 0);

Object.assign(FXP.hitTypes, {
  // marfim: os dedos e a palma, estalo limpo de pedra
  wqiIvory(x, y, dir, big, dmg) {
    wqiFxCore(x, y, dir, dmg, big, wqiFxSlotAt(), 0.9);
    Camera.shake(3 + big * 2, 0.12);
  },
  // laca: a tigela e o pulso pesado, um anel escuro e lustroso
  wqiLacquer(x, y, dir, big, dmg) {
    wqiFxCore(x, y, dir, dmg, big, wqiFxSlotAt());
    Effects.spawn('ring', { p: [x, y], r0: 12, r1: 110, w: 6, squash: 0.7, color: '14,19,33', life: 0.22 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 80, w: 2, squash: 0.7, color: '200,215,235', life: 0.18 });
    Camera.shake(4 + big * 2, 0.15);
  },
  // seda: a manga larga que corta o ar, linhas de velocidade e o arco de linho
  wqiSilk(x, y, dir, big, dmg) {
    wqiFxCore(x, y, dir, dmg, big, wqiFxSlotAt(), 0.9);
    Effects.spawn('speedlines', { dir, life: 0.14, n: 5, alpha: 0.22 });
    Effects.spawn('wqiThread', { p: [x - dir * 10, y], r: 54, dir, life: 0.2 });
    Camera.shake(4 + big * 2, 0.14);
  },
  // neve: os golpes baixos e as varridas, a poeira clara do pátio
  wqiSnow(x, y, dir, big, dmg) {
    wqiFxCore(x, y, dir, dmg, big, wqiFxSlotAt(), 0.85);
    wqiFxSnow(x, Math.min(-6, y + 20), 7 + big * 3, dir);
    Effects.spawn('wqiFloorRing', { x, r: 30 + dmg * 0.3, life: 0.4 });
    Camera.shake(4 + big * 2, 0.15);
  },
  // cedro: a sandália, lascas de madeira
  wqiCedar(x, y, dir, big, dmg) {
    wqiFxCore(x, y, dir, dmg, big, wqiFxSlotAt());
    Effects.spawn('wqiSplinters', { x, y, dir, n: 5 + big * 2, life: 0.6 });
    Camera.shake(4 + big * 2, 0.15);
  },
  // cobre: o fio da barra da túnica, os finalizadores e o supremo
  wqiCopper(x, y, dir, big, dmg) {
    wqiFxCore(x, y, dir, dmg, big, wqiFxSlotAt(), 1.1);
    Effects.spawn('wqiThread', { p: [x, y], r: 70 + dmg * 0.3, dir, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 140, w: 5, squash: 0.55, color: WQI_FX_COPPER, life: 0.26 });
    Camera.shake(5 + big * 3, 0.18);
  },
  // a captura: o tabuleiro que fecha em volta do alvo
  wqiCapture(x, y, dir, big, dmg) {
    const slot = wqiFxSlotAt();
    wqiFxCore(x, y, dir, dmg, Math.max(1, big), slot, 1.2);
    for (const d of [-1, 1]) Effects.spawn('wqiStonePop', { p: [x, y - 20], vx: d * 140, vy: -420, slot, r: 7, life: 0.8 });
    Effects.spawn('wqiFloorRing', { x, r: 90, life: 0.5, color: `rgba(${WQI_FX_COPPER},0.9)` });
    wqiFxSnow(x, -6, 10);
    Effects.spawn('wqiTag', { p: [x, y - 120], text: 'CAPTURA', size: 22, life: 0.9 });
    if (wqiK4()) Kairos.shot('slam', { dir });
    Camera.shake(9 + big * 2, 0.24);
  },
});

// ---------- eventos das Duas Liberdades ----------
const wqiFxView = (G, e) => (G && G.views ? G.views[e.slot] : null);
Object.assign(FXP.events, {
  // a pedra cai no ponto: a primeira estala seca, a segunda (o par) mais aguda, com a linha do intervalo
  wqiPlaced(e, G) {
    Effects.spawn('wqiStonePop', { p: [e.px, -60], vx: 0, vy: 60, slot: e.slot, r: 9, life: 0.18, ground: true });
    Effects.spawn('wqiFloorRing', { x: e.px, r: 30, life: 0.36 });
    wqiFxSnow(e.px, -4, 4);
    Sound.sfx(e.paired ? 'wqiPlace2' : 'wqiPlace', e.paired ? 0.9 : 0.75, { pan: clamp(e.px / 700, -1, 1) });
    const v = wqiFxView(G, e);
    if (v && v.extra) v.extra.lid.velocity += 0.12;
  },
  // a pedra sai: disputada pelo rival (racha), expirada (some), trocada (sobe), recolhida (volta à tigela)
  wqiRemoved(e, G) {
    if (e.why === 'contest') {
      Effects.spawn('wqiCrackStone', { x: e.px, slot: e.slot, life: 0.55 });
      wqiFxSnow(e.px, -4, 6);
      Sound.sfx('wqiCrack', 0.8);
      Effects.spawn('wqiTag', { p: [e.px, -70], text: 'LIVRE', color: '#304d68', size: 16, life: 0.7 });
    } else if (e.why === 'recall') {
      const v = wqiFxView(G, e);
      Effects.spawn('wqiFlyHome', { x: e.px, to: [e.px, -90], follow: v && v.extra && v.extra.bowl ? () => v.extra.bowl[2] : null, slot: e.slot, life: 0.4 });
      Sound.sfx('wqiRecall', 0.6);
    } else if (e.why === 'replace') {
      Effects.spawn('wqiStonePop', { p: [e.px, -6], vx: 0, vy: -300, slot: e.slot, r: 8, life: 0.4, ground: false });
      Sound.sfx('wqiLift', 0.5);
    } else {
      Effects.spawn('wqiFloorRing', { x: e.px, r: 22, life: 0.5, color: 'rgba(120,130,140,0.6)' });
      Sound.sfx('wqiFade', 0.4);
    }
  },
  // o aviso do cerco: dois traços correm pelo intervalo e a tampa gira na tigela
  wqiAim(e, G) {
    Effects.spawn('wqiAimLine', { min: e.min, max: e.max, slot: e.slot, life: WQI_CAPTURE_FRAME / 60 });
    Sound.sfx('wqiLid', 0.7);
    const v = wqiFxView(G, e);
    if (v && v.extra) v.extra.lid.velocity += 0.25;
  },
  wqiFizzle(e, G) {
    const x = e.px !== undefined ? e.px : (e.min + e.max) / 2;
    Particles.burst(PT.DUST, x, -10, 6, { dir: -90, spread: 120, speed: 120, size: 9, life: 0.5, alpha: 0.3, grow: 1.3, drag: 3, rgb: [150, 160, 170] });
    Sound.sfx('wqiFizzle', 0.6);
    void G;
  },
  // o pulso: o estalo duplo e a linha do intervalo que sobe do piso
  wqiPulse(e, G) {
    Effects.spawn('wqiPulseWall', { min: e.min, max: e.max, slot: e.slot, life: 0.42 });
    for (const x of [e.min, e.max]) Effects.spawn('wqiStonePop', { p: [x, -6], vx: 0, vy: -160, slot: e.slot, r: 9, life: 0.3 });
    Sound.sfx('wqiDouble', 1);
    Camera.shake(5, 0.16);
    void G;
  },
  wqiPulseContact(e, G) {
    if (e.result === 'hit') return;
    Effects.spawn('wqiTag', { p: [e.px, e.py - 150], text: e.result === 'block' ? 'DEFENDE' : e.result === 'parry' ? 'APARA' : 'RESISTE', color: '#304d68', size: 16, life: 0.7 });
    void G;
  },
});
