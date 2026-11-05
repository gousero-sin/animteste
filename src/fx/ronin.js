// Efeitos do Rōnin da Lâmina Longa: cortes (meia-lua branca com a borda vermelha, faíscas de aço e
// muito sangue), pancadas do pomo e da bainha, o clarão do desembainhe (um arco branco enorme), a
// lâmina cravando o chão, pétalas vermelhas caindo nos golpes grandes, impact frames nos golpes
// `big: 2` e os projéteis (lâmina de ar do iai e as ondas de choque no chão).
'use strict';

const RN_RGB = '255,70,80';
const RN_PETALS = [[200, 30, 50], [230, 60, 80], [160, 20, 40], [240, 110, 120]];

Object.assign(PROJ_SFX, { windCut: 'iaiCut', bladeQuake: 'bladeStab', bladeShock: 'bladeStab' });
Object.assign(MVFX_SFX, {
  iaiDraw: ['draw', 0.8], iaiFlash: ['iaiCut', 1], bladeArc: ['whoosh', 0.9], bladeQuake: ['stomp', 0.9], rnStep: ['dash', 0.4],
  rnDash: ['dash', 0.9], rnCharge: ['charge', 0.55], lateCut: ['sheath', 0.9], counterIai: ['draw', 1], stanceGlint: ['sheath', 0.45],
  rnX: ['sheath', 0.8], rnSheathClick: ['sheathClick', 1],
});
Object.assign(ELEMENT_SFX, { cut: 'cut', cutBig: 'cutBig', cutHuge: 'cutBig', tsuka: 'tsuka', saya: 'sayaHit' });

// pétalas vermelhas: caem devagar, girando, levadas pelo vento do golpe
function rnPetals(x, y, n, dir = -90, spread = 160, speed = 320) {
  for (let i = 0; i < n; i++) {
    const a = (dir + (Math.random() - 0.5) * spread) * DEG, v = speed * (0.4 + Math.random() * 0.7);
    Particles.spawn(PT.DEBRIS, x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 30, Math.cos(a) * v, Math.sin(a) * v,
      { life: 1.6 + Math.random() * 1.2, size: 3.4 + Math.random() * 2.4, drag: 1.5, grav: 240, vr: (Math.random() - 0.5) * 16, rgb: RN_PETALS[i % RN_PETALS.length] });
  }
}
// faíscas de aço brancas
function rnSparks(x, y, n, dir, speed = 760) { sparks(x, y, n, [255, 250, 240], dir, speed, 120); }

// corte: meia-lua branca com a borda vermelha, clarão, faíscas e sangue (s = tamanho)
function rnCut(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.4) * s;
  const tilt = (Math.random() - 0.5) * 70;
  Effects.spawn('slash', { p: [x, y], r: 96 * k, face: dir, a0: -110 + tilt, a1: 30 + tilt, color: RN_RGB, life: 0.2 });
  Effects.spawn('slash', { p: [x, y], r: 78 * k, face: dir, a0: -104 + tilt, a1: 24 + tilt, color: '255,255,255', life: 0.16 });
  Effects.spawn('impact', { p: [x, y], size: 38 * k, spikes: 8, color: RN_RGB, spikeColor: '255,240,240', life: 0.17 });
  rnSparks(x, y, Math.round(8 * k), dir);
  bloodSpray(x, y, Math.max(2, Math.round(3 + dmg / 9)), dir, 560, 90);
  if (big) rnPetals(x, y, Math.round(4 * k), dir > 0 ? -40 : 220, 120, 360);
}

Object.assign(FXP.hitTypes, {
  // pancada com o pomo: seca, sem corte
  tsuka: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 34 + 10 * big, spikes: 7, color: '255,220,200', life: 0.16 });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 56, w: 4, color: '255,200,190', life: 0.22 });
    sparks(x, y, 5, [255, 230, 200], dir, 520);
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 16)), dir, 400);
  },
  // bainha de laca: estalo de madeira
  saya: (x, y, dir, big, dmg) => {
    Effects.spawn('impact', { p: [x, y], size: 36 + 10 * big, spikes: 7, color: '255,200,190', life: 0.16 });
    Particles.burst(PT.DUST, x, y, 4, { spread: 360, speed: 160, size: 10, life: 0.4, alpha: 0.3, grow: 1.4, drag: 4, rgb: [60, 60, 70] });
    sparks(x, y, 4, [255, 220, 200], dir, 460);
    bloodSpray(x, y, Math.max(1, Math.round(1 + dmg / 14)), dir, 440);
  },
  cut: (x, y, dir, big, dmg) => rnCut(x, y, dir, big, dmg, 1),
  cutBig: (x, y, dir, big, dmg) => {
    rnCut(x, y, dir, big, dmg, 1.35);
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 5, color: RN_RGB, life: 0.3 });
    rnPetals(x, y, 6, dir > 0 ? -40 : 220, 140, 420);
  },
  // corte enorme: impact frame, clarão, linha branca cruzando o oponente e uma chuva de pétalas
  cutHuge: (x, y, dir, big, dmg) => {
    rnCut(x, y, dir, big, dmg, 1.8);
    const a = (Math.random() - 0.5) * 1.2 + (dir > 0 ? 0.3 : 2.84);
    Effects.spawn('rnLine', { a: [x - Math.cos(a) * 260, y - Math.sin(a) * 260], b: [x + Math.cos(a) * 260, y + Math.sin(a) * 260], life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 240, w: 8, color: '255,120,130', life: 0.42 });
    rnPetals(x, y, 16, dir > 0 ? -30 : 210, 160, 560);
    bloodSpray(x, y, 14, dir, 720, 110);
    ScreenFX.doInvert(2); ScreenFX.doFlash(0.2, '255,230,230'); Camera.shake(10, 0.35);
  },
});

// linha de corte: um traço branco que atravessa a tela do golpe, com a borda vermelha, e some
FXD.rnLine = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, g = Ease.o(Math.min(1, age / 0.05));
    const b = [lerp(e.a[0], e.b[0], g), lerp(e.a[1], e.b[1], g)];
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${e.color || RN_RGB},${0.55 * (1 - k)})`; ctx.lineWidth = 9 * (1 - k) + 1;
    poly(ctx, [e.a, b]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 3 * (1 - k) + 0.6;
    poly(ctx, [e.a, b]); ctx.stroke();
  },
};

// clarão do desembainhe: um arco branco enorme que abre do cabo, com a borda vermelha
FXD.iaiArc = {
  life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 190, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -130) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 30) * DEG;
    const sweep = Ease.o(Math.min(1, k * 2.4)), end = a0 + (a1 - a0) * sweep, start = a0 + (a1 - a0) * Math.max(0, sweep - 0.6 - k * 0.4);
    ctx.save();
    ctx.translate(x, y); ctx.scale(f, 1);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${RN_RGB},${0.5 * (1 - k)})`;
    ctx.beginPath(); ctx.arc(0, 0, R, start, end); ctx.arc(R * 0.1, 0, R * 0.72, end, start, true); ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(255,255,255,${0.95 * (1 - k)})`;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.96, start, end); ctx.arc(R * 0.1, 0, R * 0.82, end, start, true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, R, start, end); ctx.stroke();
    ctx.restore();
  },
};

// ponto da cintura onde a bainha está presa (igual ao desenho)
function rnBeltPt(S) {
  const F = rnFrame(S), s = S.R.s;
  return [S.hip[0] + F.nx * 7 * s + F.ux * 9 * s, S.hip[1] + F.ny * 7 * s + F.uy * 9 * s];
}

Object.assign(FXP.moves, {
  // a cada quadro: os cortes no ar da entrada e da vitória (o clique de embainhar vem do aparelho da
  // ōdachi, em draw-ronin.js) e uma pétala perdida de vez em quando
  'frame.ronin'(F, view) {
    if (F.anim === 'victory' && F.af === 12) Sound.sfx('iaiCut', 0.6);
    if (F.anim === 'intro' && F.af === 94) Sound.sfx('iaiCut', 0.8);
    if (F.st === 'idle' && Math.random() < 0.008) rnPetals(F.x - F.face * 160, F.y - 140 - Math.random() * 60, 1, F.face > 0 ? -10 : 190, 30, 160);
    void view;
  },
  'land.ronin'(F) { rnPetals(F.x, -6, 2, -90, 150, 140); },
  'jump.ronin'(F, view, e) { if (e.n > 1) { Effects.spawn('ring', { p: [F.x, F.y - 6], r0: 8, r1: 70, squash: 0.3, w: 4, color: RN_RGB, life: 0.26 }); rnPetals(F.x, F.y - 10, 5, 90, 120, 200); } },
  'dash.ronin'(F) { rnPetals(F.x - F.face * 30, -6, 3, F.face > 0 ? 200 : -20, 60, 260); },
  // desembainhe: brilho na tsuba e um risco de aço saindo da bainha
  iaiDraw(F, view) {
    const B = rnBeltPt(view.S);
    Effects.spawn('ring', { p: B, r0: 6, r1: 54, w: 3, color: '255,240,240', life: 0.2, alpha: 0.8 });
    rnSparks(B[0], B[1], 6, F.face, 420);
  },
  // o clarão do iai: um arco branco enorme a partir do cabo, linhas de velocidade e um tremor curto
  iaiFlash(F, view) {
    const h = view.S.hF.slice();
    Effects.spawn('iaiArc', { p: h, r: 200, face: F.face, a0: -140, a1: 24, life: 0.26 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 14, alpha: 0.4 });
    rnSparks(h[0] + F.face * 80, h[1], 8, F.face, 600);
    Camera.shake(4, 0.2);
  },
  // rastro curto do corte: meia-lua no meio da lâmina
  bladeArc(F, view) {
    const S = view.S, t = S.tip || S.hF, h = S.hF;
    const x = lerp(h[0], t[0], 0.6), y = lerp(h[1], t[1], 0.6);
    Effects.spawn('slash', { p: [x, y], r: 110, face: F.face, a0: -120, a1: 30, color: RN_RGB, life: 0.18 });
    rnSparks(t[0], t[1], 3, F.face, 380);
  },
  // a lâmina afunda o chão: rachadura, anel, pedras, poeira e pétalas
  bladeQuake(F, view) {
    const S = view.S, t = S.tip || [F.x + F.face * 110, -4];
    const x = t[1] > -80 ? t[0] : F.x + F.face * 110;
    Decals.crack(x, 58, 6, 2);
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 160, squash: 0.18, w: 6, color: '230,230,240', life: 0.36 });
    Particles.burst(PT.DEBRIS, x, -4, 9, { dir: -90, spread: 120, speed: 500, size: 6, life: 1.2, drag: 0.4, grav: 1500, spin: 14, rgb: [78, 76, 84] });
    Particles.burst(PT.DUST, x, -4, 8, { dir: -90, spread: 170, speed: 300, size: 13, life: 0.55, alpha: 0.32, grow: 1.6, drag: 3, rgb: DUST_RGB });
    rnSparks(x, -8, 10, F.face, 620);
    rnPetals(x, -10, 5, -90, 100, 380);
    Camera.shake(8, 0.28);
  },
  rnStep(F, view) {
    const S = view.S, x = (S.fF[0] + S.fB[0]) / 2;
    Particles.burst(PT.DUST, x, -2, 6, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 260, size: 11, flat: 0.25, rise: 10, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3.5, rgb: DUST_RGB });
  },
  rnDash(F) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, alpha: 0.5 });
    Particles.burst(PT.DUST, F.x - F.face * 20, -2, 8, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 340, size: 13, flat: 0.25, rise: 14, life: 0.5, alpha: 0.32, grow: 1.6, drag: 3.5, rgb: DUST_RGB });
    rnPetals(F.x, -40, 4, F.face > 0 ? 200 : -20, 50, 300);
  },
  rnCharge(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 120, n: 20, color: '255,140,150' }); },
  // o corte atrasado do passo da lua: a linha branca atravessa o lugar onde ele passou
  lateCut(F, view) {
    const S = view.S, y = S.hip[1] - 30;
    Effects.spawn('rnLine', { a: [F.x + F.face * 40, y + 30], b: [F.x - F.face * 300, y - 30], life: 0.32 });
    rnPetals(F.x - F.face * 140, y, 10, -90, 180, 300);
  },
  // contra-golpe: a mensagem é do iai, não da substituição do ninja
  counterIai(F) {
    Effects.list = Effects.list.filter(e => !(e.type === 'popText' && e.text === 'SUBSTITUIÇÃO!'));
    Effects.spawn('popText', { p: [F.x, F.y - 230], text: 'IAI!', color: RN_RGB, size: 44, life: 0.9 });
    ScreenFX.doFlash(0.16, '255,220,220');
  },
  // postura: um brilho na tsuba e pétalas parando no ar
  stanceGlint(F, view) {
    const B = rnBeltPt(view.S);
    Effects.spawn('impact', { p: B, size: 22, spikes: 4, color: '255,255,255', life: 0.3 });
    rnPetals(F.x + F.face * 40, -120, 4, -90, 80, 90);
  },
  // supremo: ele embainha e o mundo escurece em volta
  rnX(F, view) {
    const B = rnBeltPt(view.S);
    Effects.spawn('ring', { p: B, r0: 8, r1: 90, w: 4, color: '255,255,255', life: 0.3 });
    rnPetals(F.x, -140, 14, -90, 360, 160);
  },
  rnSheathClick(F, view) { const B = rnBeltPt(view.S); rnSparks(B[0], B[1], 4, F.face, 300); },
});

// ---------- projéteis ----------
// lâmina de ar do iai: três arcos finos de ar distorcido com um núcleo branco
PROJ.windCut.draw = (ctx, P, x, y) => {
  const f = sgn(P.vx) || 1, a = 1 - P.t / P.life;
  ctx.save();
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = `rgba(${k ? '255,120,130' : '255,255,255'},${(0.85 - k * 0.22) * a})`;
    ctx.lineWidth = 6 - k * 1.6;
    ctx.beginPath();
    ctx.ellipse(x - k * 14 * f, y, 18, 58, 0, -Math.PI / 2 + (f < 0 ? Math.PI : 0), Math.PI / 2 + (f < 0 ? Math.PI : 0), f < 0);
    ctx.stroke();
  }
  ctx.restore();
};
// onda de choque da lâmina cravada: rachadura correndo pelo chão com poeira subindo
PROJ.bladeQuake.draw = (ctx, P, x, y, G) => {
  const r = 50 + P.t * 20, a = 1 - P.t / P.life, x1 = P.x + P.face * r;
  const rr = rng(P.id * 13);
  ctx.save();
  ctx.lineCap = 'round';
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push([lerp(P.x, x1, i / 8), -2 - rr() * 5]);
  ctx.strokeStyle = `rgba(60,60,70,${0.9 * a})`; ctx.lineWidth = 4; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,255,${0.7 * a})`; ctx.lineWidth = 1.5; poly(ctx, pts); ctx.stroke();
  const g = ctx.createLinearGradient(P.x, 0, x1, 0);
  g.addColorStop(0, 'rgba(255,90,100,0)'); g.addColorStop(1, `rgba(255,120,130,${0.5 * a})`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(P.x, 0); ctx.quadraticCurveTo(lerp(P.x, x1, 0.7), -60 * a, x1, -6); ctx.lineTo(x1, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (G.frame % 2 === 0) Particles.burst(PT.DUST, x1, -4, 2, { dir: -90, spread: 60, speed: 240, size: 10, life: 0.4, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
  void y;
};
PROJ.bladeShock.draw = (ctx, P, x) => {
  const r = 50 + P.t * 13, a = 1 - P.t / P.life, x1 = x + P.face * r;
  ctx.save();
  const g = ctx.createLinearGradient(x, 0, x1, 0);
  g.addColorStop(0, 'rgba(230,230,240,0)'); g.addColorStop(1, `rgba(255,255,255,${0.6 * a})`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(lerp(x, x1, 0.7), -44 * a, x1, -6); ctx.lineTo(x1, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
};
