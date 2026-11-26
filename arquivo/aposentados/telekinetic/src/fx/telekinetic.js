// Efeitos do Telecinético: o impacto dele é uma onda de distorção rosa (anéis que empurram o ar, riscos que
// fogem do centro e pouca faísca), a poeira que a força empurra rente ao chão, o palco que racha quando a mão
// crava, a arma roubada voando com a silhueta certa, a mão pequena presa no antebraço do oponente enquanto
// durar a trava, e a cinemática Três Mãos: tela escura, três mãos enormes segurando braços e pernas, a
// torção, a subida girando e a cratera.
'use strict';

const TKF_RGB = '255,122,217', TKF_HOT = '255,214,244';
const TKF_PINK = [255, 150, 225], TKF_PALE = [255, 226, 248];

Object.assign(PROJ_SFX, { tkPhantom: 'tkShove', tkWeight: 'tkHum' });
Object.assign(MVFX_SFX, {
  tkTouch: ['tkShove', 0.35], tkGather: ['tkHum', 0.6], tkShove: ['tkShove', 0.8], tkKickWave: ['tkShove', 0.5],
  tkSlamDust: ['tkCrush', 0.5], tkPressFx: ['tkCrush', 0.55], tkLiftDust: ['teleLift', 0.45], tkDust: ['tkScrape', 0.4], tkPushFloor: ['tkShove', 0.7], tkThreeCharge: ['tkHum', 1],
});

// ---------- onda de distorção ----------
// anel duplo que abre rápido, com riscos que fogem do centro; é o impacto da mão
FXD.tkRipple = {
  life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = lerp(e.r0 || 12, e.r1 || 110, Ease.o(k)), a = (e.alpha || 1) * (1 - k);
    const sq = e.squash || 1, rot = (e.rot || 0) * DEG;
    // cor normal (o modo aditivo some nos palcos claros): miolo quase transparente, anel forte e fio claro
    ctx.fillStyle = `rgba(${TKF_RGB},${0.08 * a})`;
    ctx.beginPath(); ctx.ellipse(x, y, R, R * sq, rot, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(244,87,198,${0.8 * a})`; ctx.lineWidth = 6 * (1 - k * 0.7);
    ctx.beginPath(); ctx.ellipse(x, y, R, R * sq, rot, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(255,236,250,${0.85 * a})`; ctx.lineWidth = 1.8 * (1 - k * 0.6);
    ctx.beginPath(); ctx.ellipse(x, y, R * 0.97, R * 0.97 * sq, rot, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(244,87,198,${0.4 * a})`; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(x, y, R * 0.62, R * 0.62 * sq, rot, 0, TAU); ctx.stroke();
    if (e.lines) {
      const rr = rng(e.seed);
      ctx.lineCap = 'round';
      for (let i = 0; i < e.lines; i++) {
        const an = (e.dir !== undefined ? e.dir * DEG + (rr() - 0.5) * (e.spread || 2.4) : rr() * TAU);
        const r0 = R * (0.75 + rr() * 0.2), r1 = R * (1.15 + rr() * 0.75);
        ctx.strokeStyle = `rgba(244,87,198,${a * (0.5 + rr() * 0.5)})`; ctx.lineWidth = 1 + rr() * 2.2;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0 * sq); ctx.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1 * sq); ctx.stroke();
      }
    }
  },
};
// marca de dedos no chão: cinco riscos abertos em leque, deixados pela palma
FXD.tkPrint = {
  life: 1.1, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, a = (1 - k) * (1 - k);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x0 = e.x + (i - 2) * 16 * e.s, x1 = e.x + (i - 2) * 34 * e.s;
      ctx.strokeStyle = `rgba(${TKF_RGB},${0.6 * a})`; ctx.lineWidth = 4 * e.s;
      ctx.beginPath(); ctx.moveTo(x0, 2); ctx.lineTo(x1, 2 + 12 * e.s); ctx.stroke();
    }
  },
};
// a mão pequena presa no antebraço do oponente enquanto a trava durar
FXD.tkLockHand = {
  life: 1, layer: 'front',
  draw(ctx, e, age) {
    const S = e.view.S;
    if (!S || !S.hF) return;
    const k = Math.min(1, age / 0.1), out = clamp((e.life - age) / 0.2, 0, 1);
    const u = 0.5 + Math.sin(age * 22) * 0.04;
    const x = lerp(S.eF[0], S.hF[0], u), y = lerp(S.eF[1], S.hF[1], u);
    const a = Math.atan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]) + Math.PI / 2;
    const f = Math.sign(S.face) || 1;
    drawTkHand(ctx, x, y, a, f, 0.5 * k, TK_SHAPES[2], 0.92 * out, 0.8);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${TKF_RGB},${0.65 * out})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 26 + Math.sin(age * 15) * 4, 0, TAU); ctx.stroke();
  },
};
// riscos de ar comprimido indo na direção do golpe (o chute empurrado)
FXD.tkStreaks = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    ctx.lineCap = 'round';
    for (let i = 0; i < (e.n || 7); i++) {
      const off = (rr() - 0.5) * (e.h || 60), L = 40 + rr() * 70, d = Ease.o(k) * (60 + rr() * 80);
      ctx.strokeStyle = `rgba(244,87,198,${(1 - k) * (0.5 + rr() * 0.5)})`; ctx.lineWidth = 1 + rr() * 2;
      ctx.beginPath(); ctx.moveTo(x + e.dir * d, y + off); ctx.lineTo(x + e.dir * (d + L), y + off); ctx.stroke();
    }
  },
};

// ---------- impactos ----------
function teleHit(x, y, dir, big, dmg, s, extra = {}) {
  const k = (1 + big * 0.5) * s;
  Effects.spawn('tkRipple', { p: [x, y], r0: 14 * k, r1: 92 * k, lines: Math.round(8 * k), life: 0.26 + 0.05 * big });
  if (big) Effects.spawn('tkRipple', { p: [x, y], r0: 8, r1: 130 * k, alpha: 0.5, life: 0.38 });
  Effects.spawn('impact', { p: [x, y], size: 20 * k, spikes: 6, color: TKF_RGB, spikeColor: '255,150,225', life: 0.12 + 0.03 * big });
  Particles.burst(PT.EMBER, x, y, Math.round(7 * k), { dir: dir > 0 ? 0 : 180, spread: 150, speed: 330 * k, size: 3, life: 0.5, drag: 3, grav: -60, alpha: 1, rgb: TKF_PALE });
  if (!extra.noBlood) bloodSpray(x, y, Math.round(2 + dmg / 16), dir, 420);
  if (big >= 2) { Camera.shake(13, 0.38); ScreenFX.doFlash(0.16, '255,190,240'); } else if (big) Camera.shake(7, 0.24); else Camera.shake(3, 0.12);
}
FXP.hitTypes.tele = (x, y, dir, big, dmg) => teleHit(x, y, dir, big, dmg, 0.82);
FXP.hitTypes.teleBig = (x, y, dir, big, dmg) => teleHit(x, y, dir, Math.max(1, big), dmg, 1.1);
FXP.hitTypes.teleHuge = (x, y, dir, big, dmg) => {
  teleHit(x, y, dir, 2, dmg, 1.4);
  ScreenFX.doInvert(2);
  Effects.spawn('speedlines', { dir: dir, life: 0.25, alpha: 0.45 });
};
// aperto: a onda fecha em vez de abrir e o corpo solta poucas gotas
FXP.hitTypes.teleSqueeze = (x, y, dir, big, dmg) => {
  Effects.spawn('tkRipple', { p: [x, y], r0: 74, r1: 18, life: 0.2, alpha: 0.9 });
  Effects.spawn('impact', { p: [x, y], size: 30, spikes: 6, color: TKF_RGB, spikeColor: '255,240,251', life: 0.12 });
  bloodSpray(x, y, Math.round(3 + dmg / 12), dir, 360, 150);
  Camera.shake(4, 0.14);
};
// o chute: o pé bate com o ar empurrado junto
FXP.hitTypes.teleKick = (x, y, dir, big, dmg) => {
  Effects.spawn('tkStreaks', { p: [x, y], dir, h: 70, n: 7 });
  Effects.spawn('tkRipple', { p: [x, y], r0: 10, r1: 64, life: 0.2, alpha: 0.8, lines: 5, dir: dir > 0 ? 0 : 180, spread: 1.4, squash: 0.8 });
  Effects.spawn('impact', { p: [x, y], size: 38, spikes: 8, color: '255,255,255', life: 0.13 });
  bloodSpray(x, y, Math.round(2 + dmg / 13), dir, 460);
  Camera.shake(big ? 7 : 4, 0.18);
};
// a garra sobe: anel achatado subindo
FXP.hitTypes.teleLift = (x, y, dir, big, dmg) => {
  Effects.spawn('tkRipple', { p: [x, y], r0: 10, r1: 84, life: 0.26, squash: 0.4, lines: 6, dir: -90, spread: 1 });
  Particles.burst(PT.EMBER, x, y, 8, { dir: -90, spread: 70, speed: 460, size: 3, life: 0.6, drag: 2.6, alpha: 1, rgb: TKF_PALE });
  bloodSpray(x, y, Math.round(2 + dmg / 16), dir, 380);
  Camera.shake(big ? 8 : 4, 0.18);
};
// raspar: faíscas baixas e poeira
FXP.hitTypes.teleDrag = (x, y, dir, big, dmg) => {
  Particles.burst(PT.SPARK, x, -4, 8, { dir: dir > 0 ? 200 : -20, spread: 50, speed: 460, size: 3, life: 0.35, drag: 2, grav: 1000, rgb: [255, 200, 240] });
  Particles.burst(PT.DUST, x, -4, 6, { dir: dir > 0 ? 180 : 0, spread: 40, speed: 240, size: 12, flat: 0.3, rise: 10, life: 0.5, alpha: 0.4, grow: 1.6, drag: 3.5 });
  bloodSpray(x, y, Math.round(1 + dmg / 18), dir, 300);
  Camera.shake(3, 0.1);
};
// o peso: bate no alvo e no chão
FXP.hitTypes.teleCrush = (x, y, dir, big, dmg) => {
  teleHit(x, y, dir, Math.max(1, big), dmg, 1.1);
  tkGroundBlast(x, 1);
};

// o chão debaixo da mão: poeira empurrada para os dois lados, racha e anel achatado
function tkGroundBlast(x, s = 1, crack = true) {
  for (const d of [180, 0]) Particles.burst(PT.DUST, x, -2, Math.round(9 * s), { dir: d, spread: 22, speed: 520 * s, size: 16 * s, flat: 0.25, rise: 12, life: 0.7, alpha: 0.42, grow: 1.7, drag: 4 });
  Particles.burst(PT.DEBRIS, x, -2, Math.round(9 * s), { dir: -90, spread: 110, speed: 520 * s, size: 4.5, life: 0.9, drag: 0.5, grav: 1500, spin: 16 });
  Effects.spawn('tkRipple', { p: [x, -2], r0: 20, r1: 230 * s, squash: 0.16, life: 0.36, alpha: 0.95 });
  Effects.spawn('tkPrint', { x, s });
  if (crack) Decals.crack(x, 120 * s, 7, 4);
}

// ---------- efeitos de golpe (mvfx) ----------
FXP.moves.tkTouch = (F, view) => {
  const S = view.S, p = view.extra && S.puppet ? S.puppet : S.hF;
  Effects.spawn('tkRipple', { p: [p[0], p[1]], r0: 8, r1: 46, life: 0.16, alpha: 0.6 });
};
// junta força: fagulhas convergindo para a mão real
FXP.moves.tkGather = (F, view) => {
  Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 92, n: 16, color: TKF_HOT });
};
FXP.moves.tkShove = (F, view) => {
  const S = view.S, p = S.puppet || S.hF;
  Effects.spawn('tkRipple', { p: [p[0], p[1]], r0: 16, r1: 112, life: 0.22, lines: 8, dir: F.face > 0 ? 0 : 180, spread: 1.6, squash: 0.7 });
  Particles.burst(PT.DUST, F.x, -2, 6, { dir: F.face > 0 ? 180 : 0, spread: 30, speed: 300, size: 11, flat: 0.25, rise: 8, life: 0.45, alpha: 0.32, grow: 1.6, drag: 4 });
};
FXP.moves.tkKickWave = (F, view) => {
  const S = view.S, p = S.fF;
  Effects.spawn('tkStreaks', { p: [p[0], p[1]], dir: F.face, h: 46, n: 6 });
};
FXP.moves.tkSlamDust = (F, view) => {
  const S = view.S, p = S.puppet || S.hF;
  tkGroundBlast(p[0], 0.65, false);
};
FXP.moves.tkPressFx = (F, view) => {
  const S = view.S, p = S.puppet || S.hF;
  tkGroundBlast(p[0], 0.9);
  Camera.shake(9, 0.26);
};
FXP.moves.tkLiftDust = (F, view) => {
  const S = view.S, p = S.puppet || S.hF;
  Particles.burst(PT.DUST, p[0], -2, 6, { dir: -90, spread: 90, speed: 240, size: 11, life: 0.45, alpha: 0.32, grow: 1.5, drag: 3.6 });
};
FXP.moves.tkDust = (F, view) => {
  const S = view.S, p = S.puppet || S.fF;
  Particles.burst(PT.DUST, p[0], -2, 8, { dir: F.face > 0 ? 0 : 180, spread: 30, speed: 360, size: 12, flat: 0.25, rise: 9, life: 0.5, alpha: 0.36, grow: 1.6, drag: 4 });
};
FXP.moves.tkPushFloor = (F, view) => {
  Effects.spawn('tkRipple', { p: [F.x, -2], r0: 12, r1: 100, squash: 0.2, life: 0.24 });
  FXP.jumpDust(F.x, -2, 1);
  void view;
};
// locomoção: a mão empurra o chão no pulo duplo e o ar no dash
FXP.moves['jump.telekinetic'] = (F, view, e) => {
  if (!e || e.n < 2) return;
  Effects.spawn('tkRipple', { p: [F.x, F.y + 30], r0: 10, r1: 90, squash: 0.28, life: 0.24 });
  Sound.sfx('tkShove', 0.6);
};
FXP.moves['dash.telekinetic'] = (F, view) => {
  const p = view.S.puppet || view.S.hF;
  Effects.spawn('tkRipple', { p: [p[0], p[1]], r0: 8, r1: 60, life: 0.18, alpha: 0.7 });
};
FXP.moves['airdash.telekinetic'] = FXP.moves['dash.telekinetic'];

// ---------- eventos da mecânica ----------
// a mão pega o projétil no ar: anel, estalo e o projétil parado
FXP.events.tkCatch = (e) => {
  Effects.spawn('tkRipple', { p: [e.px, e.py], r0: 60, r1: 12, life: 0.2 });
  Effects.spawn('tkRipple', { p: [e.px, e.py], r0: 10, r1: 90, life: 0.3, lines: 8 });
  Particles.burst(PT.EMBER, e.px, e.py, 10, { dir: 0, spread: 360, speed: 280, size: 3, life: 0.5, drag: 3.2, alpha: 1, rgb: TKF_PALE });
  Effects.spawn('popText', { p: [e.px, e.py - 44], text: 'PEGOU!', color: '255,190,238', life: 0.6, size: 26 });
  Sound.sfx('tkCatch', 1);
  Camera.shake(3, 0.1);
};
// o peteleco: devolve
FXP.events.tkRelease = (e, G) => {
  const v = G.views[e.slot];
  if (v.extra) v.extra.kick = 1;
  Effects.spawn('tkRipple', { p: [e.px, e.py], r0: 10, r1: 88, life: 0.22, lines: 9, dir: e.face > 0 ? 0 : 180, spread: 1.2 });
  Sound.sfx('tkFlick', 1);
};
// a mão voa até a mão do oponente
FXP.events.tkReach = (e, G) => {
  const v = G.views[e.slot], dv = G.views[e.target];
  if (v.extra) v.extra.pin = { fn: () => (dv.S ? dv.S.hF : null), t: e.t };
  Sound.sfx('tkShove', 0.8);
};
// arrancou a arma: a arma some da mão dele e vem com a mão espectral
FXP.events.tkDisarm = (e, G) => {
  const dv = G.views[e.target], D = G.M.fighters[e.target], p = dv.S ? dv.S.hF : [D.x, D.y - 110];
  dv.disarmUntil = G.M.frame + e.t;
  Effects.spawn('tkRipple', { p: [p[0], p[1]], r0: 12, r1: 110, life: 0.3, lines: 12 });
  Particles.burst(PT.SPARK, p[0], p[1], 14, { dir: 0, spread: 360, speed: 620, size: 3, life: 0.4, drag: 2.4, rgb: [255, 240, 251] });
  Effects.spawn('popText', { p: [p[0], p[1] - 58], text: 'DESARMADO!', color: '255,190,238', life: 0.8, size: 30 });
  Effects.spawn('tkLockHand', { view: dv, life: e.t / 60 });
  ScreenFX.doFlash(0.12, '255,190,240');
  Sound.sfx('tkRip', 1);
  Camera.shake(6, 0.2);
};
// sem arma: a mão pequena fica presa no antebraço
FXP.events.tkLock = (e, G) => {
  const dv = G.views[e.target], p = dv.S ? dv.S.hF : [0, 0];
  Effects.spawn('tkLockHand', { view: dv, life: e.t / 60 });
  Effects.spawn('tkRipple', { p: [p[0], p[1]], r0: 50, r1: 12, life: 0.2 });
  Effects.spawn('popText', { p: [p[0], p[1] - 58], text: 'BRAÇO PRESO!', color: '255,190,238', life: 0.7, size: 26 });
  Sound.sfx('tkGrip', 1);
};
FXP.events.tkScrape = (e) => {
  Particles.burst(PT.SPARK, e.px, -4, 4, { dir: e.face > 0 ? 200 : -20, spread: 40, speed: 380, size: 3, life: 0.3, drag: 2, grav: 900, rgb: [255, 210, 240] });
  Particles.burst(PT.DUST, e.px, -3, 4, { dir: e.face > 0 ? 180 : 0, spread: 30, speed: 200, size: 11, flat: 0.3, rise: 8, life: 0.45, alpha: 0.32, grow: 1.5, drag: 3.6 });
  Decals.skid(e.px, 44, e.face);
  Sound.sfx('tkScrape', 0.5);
};
FXP.events.tkPressGround = (e) => {
  tkGroundBlast(e.px, 1.15);
  Camera.shake(12, 0.32);
  Sound.sfx('tkCrush', 1);
};
FXP.events.tkPhantomGround = (e) => {
  tkGroundBlast(e.px, 0.7);
  Camera.shake(6, 0.2);
  Sound.sfx('tkCrush', 0.6);
};
FXP.events.tkDiveLand = (e) => {
  tkGroundBlast(e.px, 1);
  Camera.shake(10, 0.28);
  Sound.sfx('tkCrush', 0.8);
};
FXP.events.tkPushFloorEv = (e) => {
  Effects.spawn('tkRipple', { p: [e.px, -2], r0: 12, r1: 120, squash: 0.2, life: 0.26 });
  FXP.jumpDust(e.px, -2, 1);
  Sound.sfx('tkShove', 0.7);
};
// ---------- projéteis ----------
// a mão é o projétil: a vista do Telecinético desenha o seguidor no lugar dele (draw-telekinetic.js)
PROJ.tkWeight.draw = (ctx, P) => {
  // a coluna de aviso e a sombra no chão, enquanto a mão não chega
  const k = clamp(1 - P.t / 26, 0, 1), x = P.x;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x, P.y, x, 0);
  g.addColorStop(0, 'rgba(255,122,217,0)'); g.addColorStop(1, `rgba(255,122,217,${0.32 * k})`);
  ctx.fillStyle = g; ctx.fillRect(x - 62, P.y, 124, -P.y);
  ctx.fillStyle = `rgba(${TKF_RGB},${0.55 + 0.3 * Math.sin(P.t * 0.8)})`;
  ctx.beginPath(); ctx.ellipse(x, 2, 80, 11, 0, 0, TAU); ctx.fill();
  ctx.restore();
};
PROJ.tkPhantom.draw = (ctx, P) => {
  // rastro de força atrás da mão
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(${TKF_RGB},${0.3 - i * 0.07})`; ctx.lineWidth = 20 - i * 6;
    ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(P.x - P.vx * (0.1 + i * 0.05), P.y - P.vy * (0.1 + i * 0.05)); ctx.stroke();
  }
  ctx.restore();
};

// a silhueta certa da arma roubada: eixo x = comprimento, com o centro no meio da peça
function tkWeaponShape(ctx, wpn) {
  const line = (x0, x1, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 0); ctx.stroke(); };
  const fill = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,20,30,0.7)'; ctx.lineWidth = 1; ctx.stroke(); };
  ctx.lineCap = 'round';
  switch (wpn) {
    case 'spear':
      line(-104, 70, 6.5, '#2c2c38'); line(-104, 70, 2, '#55556a');
      fill([[70, -9], [112, 0], [70, 9], [76, 0]], '#d8dfee');
      break;
    case 'magnet':
      line(-96, 44, 8, '#15161a'); line(-70, 44, 5, '#f2b632');
      ctx.lineCap = 'butt';
      ctx.strokeStyle = '#59636e'; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(100, -18); ctx.lineTo(66, -18); ctx.arc(66, 0, 18, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(100, 18); ctx.stroke();
      ctx.fillStyle = '#ff4a3a'; ctx.fillRect(84, -25.5, 18, 15);
      ctx.fillStyle = '#3aa0ff'; ctx.fillRect(84, 10.5, 18, 15);
      ctx.lineCap = 'round';
      break;
    case 'scythe':
      line(-74, 70, 6.5, '#2a1416'); line(-74, 70, 2, '#5a2c30');
      fill([[66, -4], [84, -2], [58, 60], [10, 88], [40, 52]], '#c9ced8');
      break;
    case 'odachi':
      line(-104, -46, 8, '#16161c');
      for (let x = -98; x < -50; x += 9) { ctx.strokeStyle = '#c0223a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + 5, 4); ctx.stroke(); }
      line(-48, -46, 20, '#a68a4a');
      fill([[-44, -5], [86, -6], [108, 0], [-44, 5]], '#dfe5f2');
      break;
    case 'bo':
      line(-96, 96, 7, '#a8854a'); line(-96, 96, 2, '#d6b777');
      break;
    case 'shakujo':
      line(-92, 70, 6, '#3d2c1c');
      ctx.strokeStyle = '#d6b25a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(84, 0, 15, 0, TAU); ctx.stroke();
      for (const y of [-18, 18]) { ctx.beginPath(); ctx.arc(92, y * 0.8, 5, 0, TAU); ctx.stroke(); }
      break;
    case 'dagger':
      line(-22, 2, 6, '#22222c');
      fill([[2, -6], [46, 0], [2, 6]], '#c9cdd8');
      break;
    case 'ice':
      line(-30, -6, 6, '#7bb7d8');
      fill([[-8, -8], [62, -4], [84, 0], [62, 5], [-8, 8]], 'rgba(205,240,255,0.95)');
      break;
    case 'clockhand':
      line(-90, 60, 6, '#8a6230'); line(-90, 60, 2, '#d6ab62');
      ctx.strokeStyle = '#d6ab62'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-92, 0, 11, 0, TAU); ctx.stroke();
      fill([[56, -12], [94, 0], [56, 12], [64, 0]], '#e0bc76');
      break;
    default:
      fill([[-50, -7], [60, -5], [84, 0], [60, 5], [-50, 7]], '#d8dfee');
  }
}
// a arma flutua girando devagar, presa; solta, voa girando rápido
PROJ.telekineticBlade.draw = (ctx, P, x, y, G) => {
  const held = !!P.hold, t = (G && G.frame ? G.frame : 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 110);
  g.addColorStop(0, `rgba(${TKF_RGB},0.34)`); g.addColorStop(1, 'rgba(255,122,217,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.rotate(held ? -0.5 + Math.sin(t * 0.08) * 0.14 : t * 0.62 * (P.face || 1));
  ctx.scale(P.face || 1, 1);
  tkWeaponShape(ctx, P.o && P.o.wpn);
  ctx.restore();
};

// ---------- Três Mãos ----------
// as três mãos da cinemática, grandes, cada uma presa numa parte do corpo da vítima
FXD.tkThreeHands = {
  layer: 'front', life: 5,
  draw(ctx, e, age, env) {
    const S = e.dv.S, c = e.M.cine;
    if (!S) return;
    const f = c && c.id === 'threeHands' ? c.f : 999;
    // somem depois do golpe final (na pausa do impacto elas ainda seguram)
    const out = clamp(1 - (f - 142) / 9, 0, 1);
    if (out <= 0) { e.life = Math.min(e.life, age); return; }
    const grow = Ease.back(clamp(age / 0.25, 0, 1));
    const sq = e.squeeze;
    const shape = TK_SHAPES[2].map((v, i) => lerp(v, TK_SHAPES[1][i], Math.min(0.75, sq * 0.75)));
    const av = e.av.S, cx = S.hip[0], cy = lerp(S.hip[1], S.neck[1], 0.4);
    // cada mão fica de um lado do corpo, a distância fixa, com os dedos apontando para a parte que segura:
    // o oponente fica à vista no meio do triângulo. As mãos entram de longe e fecham quando ele é apertado
    const parts = [
      { to: S.hF, at: [-132, -92], s: 1.12, fl: 1 },
      { to: S.hB, at: [132, -92], s: 1.12, fl: -1 },
      { to: S.kF, at: [6, 158], s: 1.2, fl: 1 },
    ];
    const inn = Ease.o(clamp(age / 0.22, 0, 1));
    for (const q of parts) {
      const k = (lerp(2.2, 1, inn)) * (1 - sq * 0.14);
      const hx = cx + q.at[0] * k, hy = cy + q.at[1] * k;
      const ang = Math.atan2(q.to[1] - hy, q.to[0] - hx);
      if (av) drawTkForceLine(ctx, av.hF, [hx, hy], age, 0.65 * out, 1);
      // fio curto entre a mão e o ponto preso
      drawTkForceLine(ctx, [hx, hy], q.to, age * 1.4, 0.9 * out, 1);
      drawTkHand(ctx, hx, hy, ang, q.fl, q.s * grow, shape, 0.9 * out, 0.7);
    }
    e.squeeze = Math.max(0, sq - 0.05);
    void env;
  },
};
// fundo: escurece e abre um halo rosa atrás da vítima
FXD.tkThreeVeil = {
  layer: 'back', life: 3.4,
  draw(ctx, e, age) {
    const S = e.dv.S, out = clamp((e.life - age) / 0.5, 0, 1), inn = clamp(age / 0.3, 0, 1);
    if (!S) return;
    const x = S.hip[0], y = S.hip[1];
    ctx.globalCompositeOperation = 'lighter';
    const r = 430 + Math.sin(age * 5) * 16, g = ctx.createRadialGradient(x, y, 20, x, y, r);
    g.addColorStop(0, `rgba(255,122,217,${0.34 * inn * out})`); g.addColorStop(0.5, `rgba(120,40,120,${0.2 * inn * out})`); g.addColorStop(1, 'rgba(60,20,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    // ondas subindo do chão
    ctx.lineCap = 'round';
    const rr = rng(e.seed);
    for (let i = 0; i < 16; i++) {
      const sx = x + (rr() - 0.5) * 760, sp = 140 + rr() * 180, h = (age * sp + rr() * 500) % 520;
      ctx.strokeStyle = `rgba(255,210,244,${0.3 * inn * out * (1 - h / 520)})`; ctx.lineWidth = 1 + rr() * 2;
      ctx.beginPath(); ctx.moveTo(sx, -h); ctx.lineTo(sx, -h - 24 - rr() * 30); ctx.stroke();
    }
  },
};
FXD.tkThreeCrater = {
  layer: 'back', life: 2.2,
  draw(ctx, e, age) {
    const k = age / e.life, a = (1 - k) * (1 - k);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const rr = rng(e.seed);
    for (let i = 0; i < 18; i++) {
      const an = rr() * Math.PI + Math.PI, L = 90 + rr() * 170;
      ctx.strokeStyle = `rgba(${TKF_RGB},${0.75 * a})`; ctx.lineWidth = 3 * (1 - k) + rr() * 2;
      ctx.beginPath(); ctx.moveTo(e.x + Math.cos(an) * 40, 0); ctx.lineTo(e.x + Math.cos(an) * L * Ease.o(Math.min(1, k * 4)), Math.sin(an) * L * 0.16); ctx.stroke();
    }
    ctx.fillStyle = `rgba(${TKF_RGB},${0.3 * a})`;
    ctx.beginPath(); ctx.ellipse(e.x, 2, 190, 22, 0, 0, TAU); ctx.fill();
  },
};
FXP.moves.tkThreeCharge = (F, view) => {
  Effects.spawn('charge', { follow: () => view.S.hF, life: 0.65, r: 180, n: 34, color: TKF_HOT });
  Effects.spawn('tkRipple', { p: [view.S.hip[0], view.S.hip[1] - 40], r0: 200, r1: 30, life: 0.5, alpha: 0.7 });
};
Supreme.extra.tkThreeSummon = (e, G, A, D, av, dv) => {
  Effects.spawn('tkThreeVeil', { dv, life: 3.2 });
  const H = Effects.spawn('tkThreeHands', { dv, av, M: G.M, squeeze: 0 });
  Supreme.tkHands = H;
  ScreenFX.darkTarget = 1;
  ScreenFX.doFlash(0.3, '255,200,240');
  Sound.sfx('tkThree', 1);
  Camera.shake(9, 0.4);
};
Supreme.extra.tkThreeSqueeze = (e, G, A, D, av, dv) => {
  if (Supreme.tkHands) Supreme.tkHands.squeeze = 1;
  const S = dv.S;
  Effects.spawn('tkRipple', { p: [S.hip[0], S.hip[1] - 20], r0: 120, r1: 20, life: 0.2 });
  Camera.shake(7, 0.2);
};
Supreme.extra.tkThreeRaise = (e, G, A, D, av, dv) => {
  const S = dv.S;
  Effects.spawn('tkRipple', { p: [S.hip[0], 0], r0: 30, r1: 280, squash: 0.15, life: 0.4 });
  Sound.sfx('teleLift', 1);
  Particles.burst(PT.DUST, S.hip[0], -3, 18, { dir: -90, spread: 90, speed: 420, size: 13, life: 0.7, alpha: 0.35, grow: 1.6, drag: 3.2 });
};
Supreme.extra.tkThreeDrop = () => { Sound.sfx('tkHum', 1); };
Supreme.extra.tkThreeCrater = (e, G, A, D) => {
  tkGroundBlast(D.x, 1.8);
  Effects.spawn('tkThreeCrater', { x: D.x });
  Decals.crack(D.x, 240, 12, 10);
  ScreenFX.doFlash(0.5, '255,210,244');
  ScreenFX.darkTarget = 0;
  Camera.shake(20, 0.6);
};
