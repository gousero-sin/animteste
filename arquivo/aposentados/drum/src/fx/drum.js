// Efeitos do Mestre do Compasso: tudo aqui é SOM desenhado. Cada toque abre anéis concêntricos com as bordas
// tremendo, a pancada grande fecha um tambor no ar com o tomoe girando e solta lascas de madeira e tachas, o
// chão treme em elipses, o NA BATIDA! e o FORA! saltam em cima de cada frase, o Bumbo Viajante é um anel de
// couro quicando e o Batuque Final abre um arco gigante de tambores atrás da luta, com a tela pulsando no ritmo
// e o estrondo final que varre o palco com uma parede de ar.
'use strict';

const DC_LIME = '230,255,74', DC_CREAM = '240,227,192', DC_RED = '239,109,78';
const dcFxLook = () => CHAR_DEFS.drum.look;

// ---------- peças ----------
// onda sonora: anéis concêntricos com a borda ondulando (não é um círculo limpo: é vibração)
FXD.dcSoundRing = {
  life: 0.42,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), n = e.n || 3, sq = e.squash || 1;
    const R1 = e.r1 || 140, col = e.color || DC_LIME;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const u = clamp(k * (1.25) - i * 0.14, 0, 1);
      if (u <= 0) continue;
      const R = lerp(e.r0 || 8, R1, Ease.o(u)), amp = (e.amp === undefined ? 1.8 : e.amp * 0.5) * (1 - u) * (1 + i * 0.3), m = 16 + i * 5;
      ctx.strokeStyle = `rgba(${col},${(e.alpha || 0.8) * (1 - u) * (1 - i * 0.2)})`;
      ctx.lineWidth = (e.w || 4) * (1 - u * 0.75);
      ctx.beginPath();
      const steps = 56;
      for (let q = 0; q <= steps; q++) {
        const a = q / steps * TAU, r = R + Math.sin(a * m + age * 40 + i) * amp;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * sq;
        if (q === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
  },
};
// o tambor fantasma: aparece no ponto do golpe, afunda e some (a pele vibra)
FXD.dcDrumPop = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r || 40) * (0.5 + Ease.back(Math.min(1, k * 3)) * 0.6), L = dcFxLook();
    ctx.save();
    ctx.globalAlpha = (1 - k) * (1 - k) * (e.a === undefined ? 0.9 : e.a);
    dcDrumFace(ctx, e.p[0], e.p[1], r, L, 1, 1 - k, age * 8);
    ctx.restore();
  },
};
// lascas de madeira e tachas de latão voando
FXD.dcBits = {
  life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 6, L = dcFxLook();
    for (let i = 0; i < n; i++) {
      const a = (e.dir > 0 ? 0 : Math.PI) + (rr() - 0.5) * 3.2, v = 240 + rr() * 520, sz = (2.5 + rr() * 5) * (e.s || 1), spin = (rr() - 0.5) * 24;
      const x = e.p[0] + Math.cos(a) * v * age, y = e.p[1] + Math.sin(a) * v * age + 1400 * age * age;
      if (y > -1) continue;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(spin * age);
      ctx.globalAlpha = 1 - k * k;
      if (i % 3 === 0) {
        ctx.fillStyle = L.brassHi; ctx.strokeStyle = L.ink; ctx.lineWidth = 0.8;
        circle(ctx, 0, 0, sz * 0.5); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = i % 3 === 1 ? L.woodHi : L.vermilion; ctx.strokeStyle = L.ink; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.3); ctx.lineTo(sz * 1.2, 0); ctx.lineTo(-sz * 0.8, sz * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  },
};
// o abalo no chão: elipses que correm e colunas curtas de poeira
FXD.dcFloorShock = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, R = e.r || 220, rr = rng(e.seed);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const u = clamp(k * 1.3 - i * 0.16, 0, 1);
      if (u <= 0) continue;
      const r = lerp(16, R, Ease.o(u));
      ctx.strokeStyle = `rgba(${e.color || DC_LIME},${(0.75 - i * 0.2) * (1 - u)})`;
      ctx.lineWidth = (7 - i * 2) * (1 - u * 0.7);
      ctx.beginPath(); ctx.ellipse(x, -2, r, r * 0.13, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
    // pequenas colunas que saltam em volta
    for (let i = 0; i < 12; i++) {
      const a = rr() * TAU, d = 30 + rr() * R * 0.9, h = (14 + rr() * 44) * Math.sin(Math.min(1, k * 2) * Math.PI);
      const u = Math.min(1, age * 7);
      const px = x + Math.cos(a) * d * u;
      ctx.fillStyle = `rgba(190,176,136,${0.5 * (1 - k)})`;
      ctx.beginPath(); ctx.ellipse(px, -2 - h * 0.5, 4 + rr() * 5, h * 0.5 + 2, 0, 0, TAU); ctx.fill();
    }
  },
};
// linhas de pancada: traços retos saindo do ponto, como num mangá de percussão
FXD.dcSpeedBurst = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 14, R = e.r || 150;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, r0 = R * (0.2 + rr() * 0.3) + R * k * 0.5, r1 = r0 + R * (0.3 + rr() * 0.4) * (1 - k);
      ctx.strokeStyle = `rgba(255,255,235,${(1 - k) * 0.95})`;
      ctx.lineWidth = (1 + rr() * 3.2) * (1 - k);
      poly(ctx, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]]); ctx.stroke();
    }
    ctx.restore();
  },
};
// as notas do ritmo: um risco com pequena pancada sobre a cabeça dele, marcando cada nível ganho
FXD.dcLevelPips = {
  life: 0.8,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), L = dcFxLook();
    ctx.save();
    ctx.translate(x, y - 34 * Ease.o(k));
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
    const pop = 1 + 0.5 * (1 - Ease.o(Math.min(1, age / 0.12)));
    ctx.scale(pop, pop);
    for (let i = 0; i < 4; i++) {
      const on = i < e.lv, px = (i - 1.5) * 19;
      dcDrumFace(ctx, px, 0, 7.5, L, on ? 1 : 0, on && i === e.lv - 1 ? 1 - k : 0, age * 4);
    }
    ctx.restore();
  },
};
// aura do Transe, em volta do corpo
FXD.dcTranceAura = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 20, x, y, 150 + 40 * k);
    g.addColorStop(0, `rgba(${DC_LIME},${0.16 * (1 - k)})`); g.addColorStop(0.7, `rgba(${DC_LIME},${0.04 * (1 - k)})`); g.addColorStop(1, 'rgba(230,255,74,0)');
    ctx.fillStyle = g; circle(ctx, x, y, 190); ctx.fill();
    ctx.restore();
  },
};

// ---------- impactos ----------
function dcHitFx(x, y, dir, big, dmg, s) {
  const k = (1 + big * 0.35) * s;
  Effects.spawn('impact', { p: [x, y], size: 42 * k, spikes: 8, color: DC_LIME, life: 0.16 });
  Effects.spawn('dcSoundRing', { p: [x, y], r0: 8, r1: 86 * k, w: 3.4, n: 2, life: 0.32 });
  sparks(x, y, Math.round(5 * k), [245, 255, 170], dir, 560 * k);
  bloodSpray(x, y, Math.round(1 + dmg / 14), dir, 400 * k, 80);
}
Object.assign(FXP.hitTypes, {
  // toque de baqueta: pequeno, seco, muito claro
  dcTok(x, y, dir, big, dmg) { dcHitFx(x, y, dir, big, dmg, 0.72); },
  // pancada: o tambor no ar
  dcBum(x, y, dir, big, dmg) {
    dcHitFx(x, y, dir, big, dmg, 1.1);
    Effects.spawn('dcDrumPop', { p: [x, y - 6], r: 22, a: 0.7, life: 0.22 });
    Effects.spawn('dcBits', { p: [x, y], dir, n: 7, s: 1 });
  },
  // o estrondo: o tambor enorme, três anéis, as linhas de mangá, tela branca num quadro
  dcBoom(x, y, dir, big, dmg) {
    dcHitFx(x, y, dir, big, dmg, 1.0);
    Effects.spawn('dcDrumPop', { p: [x, y - 12], r: 30, a: 0.6, life: 0.2 });
    Effects.spawn('dcSoundRing', { p: [x, y], r0: 20, r1: 300, w: 8, n: 3, life: 0.5, amp: 7 });
    Effects.spawn('dcSpeedBurst', { p: [x, y], r: 200, n: 22 });
    Effects.spawn('dcBits', { p: [x, y], dir, n: 12, s: 1.5 });
    Effects.spawn('dcBits', { p: [x, y], dir: -dir, n: 6, s: 1.1 });
    ScreenFX.doFlash(0.12, '250,255,200');
  },
  dcKick(x, y, dir, big, dmg) {
    const k = 1 + big * 0.4;
    Effects.spawn('impact', { p: [x, y], size: 38 * k, spikes: 7, color: DC_CREAM, life: 0.16 });
    Effects.spawn('dcSoundRing', { p: [x, y], r0: 8, r1: 70 * k, w: 3, n: 2, color: DC_CREAM, life: 0.28 });
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 240, size: 8, life: 0.4, alpha: 0.42, grow: 1.4, drag: 3, rgb: [190, 176, 136] });
    bloodSpray(x, y, Math.round(1 + dmg / 18), dir, 340, 70);
  },
  // a onda rasteira
  dcWave(x, y, dir, big, dmg) {
    Effects.spawn('dcSoundRing', { p: [x, y], r0: 10, r1: 100, w: 4, n: 3, life: 0.3 });
    sparks(x, y, 6, [245, 255, 170], dir, 460);
    bloodSpray(x, y, 1 + Math.round(dmg / 20), dir, 300, 80);
  },
  // o pulso do Transe
  dcPulse(x, y, dir) {
    Effects.spawn('dcSoundRing', { p: [x, y], r0: 6, r1: 62, w: 3, n: 2, life: 0.24 });
    sparks(x, y, 3, [245, 255, 170], dir, 320);
  },
  // o prato: um disco de latão abrindo, chuva de faíscas
  dcCymbal(x, y, dir, big, dmg) {
    dcHitFx(x, y, dir, big, dmg, 1.2);
    Effects.spawn('dcCymbalFlash', { p: [x, y - 40], r: 54, life: 0.2 });
    sparks(x, y, 20, [255, 232, 150], dir, 900, 300);
  },
});
FXD.dcCymbalFlash = {
  life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r || 70) * (0.5 + 0.8 * Ease.o(k)), L = dcFxLook(), [x, y] = e.p;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(age * 3); ctx.scale(1, 0.42 + 0.3 * Math.sin(age * 60) * (1 - k));
    ctx.globalAlpha = (1 - k);
    const G = ctx.createRadialGradient(0, 0, r * 0.06, 0, 0, r);
    G.addColorStop(0, L.brassHi); G.addColorStop(0.55, L.brass); G.addColorStop(1, L.brassLo);
    ctx.fillStyle = G; circle(ctx, 0, 0, r); ctx.fill();
    ctx.strokeStyle = L.ink; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,190,0.6)'; ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) { circle(ctx, 0, 0, r * i / 5); ctx.stroke(); }
    ctx.restore();
  },
};

// ---------- eventos da mecânica ----------
const dcView = (G, e) => G.views[e.slot];
Object.assign(FXP.events, {
  // a batida: discreta em nível baixo, cada vez mais presente; em Transe, a aura
  drumBeat(e, G) {
    const v = dcView(G, e), S = v.S, lv = e.lv;
    Sound.sfx('dcBeat', 0.75 + lv * 0.08, { lv });
    if (lv >= 1) Effects.spawn('dcSoundRing', { p: [e.x, Math.min(0, e.y) - 2], squash: 0.18, r0: 22, r1: 60 + lv * 26, w: 2 + lv * 0.5, n: 1 + (lv >= 3 ? 1 : 0), alpha: 0.3 + lv * 0.13, amp: 1.4, life: 0.32 });
    if (lv >= 3) Effects.spawn('dcSoundRing', { p: [lerp(S.hip[0], S.neck[0], 0.8), lerp(S.hip[1], S.neck[1], 0.8)], r0: 24, r1: 70 + lv * 22, w: 1.8, n: 1, alpha: 0.42, life: 0.3 });
    if (lv >= 4) {
      Effects.spawn('dcTranceAura', { follow: () => { const q = dcView(G, e).S; return [q.hip[0], q.hip[1] - 20]; } });
      Effects.spawn('dcSoundRing', { p: [S.hip[0], S.hip[1] - 20], r0: 30, r1: 170, w: 5, n: 2, amp: 5, life: 0.28 });
      Camera.shake(2.5, 0.1);
    }
  },
  // o nível: tambores sobre a cabeça. Ao entrar em Transe, um grito e o arco acende de uma vez
  drumLevel(e, G) {
    const v = dcView(G, e), S = v.S;
    if (e.why === 'virada') return;
    if (e.lv > e.old) {
      Effects.spawn('dcLevelPips', { follow: () => { const q = dcView(G, e).S; return [q.head[0], q.head[1] - 58]; }, lv: e.lv });
      Sound.sfx('dcLevel', 0.7, { lv: e.lv });
      if (e.lv === 4) {
        Sound.sfx('dcTrance', 1);
        Effects.spawn('dcSoundRing', { p: [S.neck[0], S.neck[1]], r0: 30, r1: 340, w: 9, n: 3, amp: 8, life: 0.6 });
        Effects.spawn('popText', { p: [S.head[0], S.head[1] - 86], text: 'TRANSE!', color: DC_LIME, size: 48, life: 1.1 });
        Particles.burst(PT.SPARK, S.neck[0], S.neck[1] - 20, 30, { dir: -90, spread: 360, speed: 640, size: 3, life: 0.5, drag: 4, grav: 400, rgb: [245, 255, 170] });
        ScreenFX.doFlash(0.14, '240,255,170');
        Camera.shake(7, 0.26);
      }
    } else if (e.why !== 'off') Effects.spawn('dcLevelPips', { follow: () => { const q = dcView(G, e).S; return [q.head[0], q.head[1] - 58]; }, lv: e.lv });
  },
  // o julgamento da frase: é a resposta mais importante do lutador
  drumPhrase(e) {
    if (e.on) {
      Effects.spawn('popText', { p: [e.px, e.py - 70], text: 'NA BATIDA!', color: DC_LIME, size: 27, life: 0.62, tilt: -5 });
      Effects.spawn('dcSoundRing', { p: [e.px, e.py], r0: 14, r1: 130, w: 5, n: 3, amp: 4, life: 0.36 });
      Sound.sfx('dcTaiko', 0.7);
    } else {
      Effects.spawn('popText', { p: [e.px, e.py - 70], text: 'FORA!', color: '220,170,150', size: 22, life: 0.55, tilt: 7 });
      Sound.sfx('dcOff', 0.8);
    }
  },
  drumFlourish(e) {
    Effects.spawn('popText', { p: [e.px, e.py - 96], text: 'FRASE FECHADA!', color: '255,226,140', size: 25, life: 0.8, tilt: -4 });
    Effects.spawn('dcSoundRing', { p: [e.px, e.py], r0: 30, r1: 240, w: 7, n: 3, amp: 6, life: 0.48, color: '255,226,140' });
  },
  drumCounterBeat(e, G) {
    const S = dcView(G, e).S;
    Effects.spawn('popText', { p: [S.head[0], S.head[1] - 70], text: 'CONTRATEMPO!', color: DC_LIME, size: 28, life: 0.8, tilt: -5 });
    Effects.spawn('dcSoundRing', { p: [S.hip[0], S.hip[1] - 20], r0: 20, r1: 220, w: 7, n: 3, amp: 6, life: 0.4 });
    Sound.sfx('dcCymbal', 0.7);
    ScreenFX.doFlash(0.1, '240,255,170');
  },
  counterStay(e, G) {
    const S = G.views[e.slot].S;
    Effects.spawn('impact', { p: [S.hF[0], S.hF[1]], size: 70, spikes: 12, color: DC_LIME, life: 0.2 });
    Sound.sfx('dcRim', 1); Sound.sfx('parry', 0.6);
    Camera.shake(6, 0.2);
  },
  // virada: o tempo acelera. Anéis nos seis tambores, e o relógio passa a soar mais depressa
  drumVirada(e, G) {
    const S = dcView(G, e).S;
    Sound.sfx('dcFill', 1);
    Effects.spawn('popText', { p: [S.head[0], S.head[1] - 74], text: 'VIRADA!', color: '255,179,107', size: 32, life: 0.9, tilt: -6 });
    Effects.spawn('dcSoundRing', { p: [S.neck[0], S.neck[1]], r0: 30, r1: 260, w: 7, n: 3, amp: 7, color: '255,179,107', life: 0.48 });
    Particles.burst(PT.SPARK, S.neck[0], S.neck[1] - 30, 22, { dir: -90, spread: 240, speed: 560, size: 2.6, life: 0.4, drag: 4, grav: 600, rgb: [255, 200, 130] });
    Camera.shake(4, 0.16);
  },
  drumViradaEnd(e, G) {
    const S = dcView(G, e).S;
    Effects.spawn('dcSoundRing', { p: [S.neck[0], S.neck[1]], r0: 60, r1: 20, w: 3, n: 1, alpha: 0.6, color: '255,179,107', life: 0.3 });
    Sound.sfx('dcTick', 1);
  },
  drumHopLand(e) {
    Effects.spawn('dcSoundRing', { p: [e.px, -2], squash: 0.2, r0: 16, r1: e.soft ? 70 : 118, w: 4, n: 2, life: 0.28 });
    Particles.burst(PT.DUST, e.px, -3, e.soft ? 4 : 8, { dir: -90, spread: 130, speed: 200, size: 9, life: 0.4, alpha: 0.4, grow: 1.4, drag: 3, rgb: [190, 176, 136] });
    Sound.sfx('dcTaiko', e.soft ? 0.4 : 0.6);
    if (!e.soft) Camera.shake(3, 0.1);
  },
  drumBurn(e, G) {
    if (e.lv <= 0) return;
    const S = dcView(G, e).S;
    Effects.spawn('popText', { p: [S.head[0], S.head[1] - 80], text: `COMPASSO +${e.bonus}`, color: DC_LIME, size: 28, life: 1, tilt: -4 });
  },
});

// ---------- eventos dos golpes ----------
Object.assign(FXP.moves, {
  dcWhoosh() { Sound.sfx('whoosh', 0.55, { pitch: 0.9 }); },
  dcStep(F) {
    Particles.burst(PT.DUST, F.x - F.face * 20, -3, 5, { dir: F.face > 0 ? 180 : 0, spread: 50, speed: 240, size: 9, life: 0.4, alpha: 0.4, grow: 1.4, drag: 3, rgb: [190, 176, 136] });
    Sound.sfx('dcTick', 0.7);
  },
  dcDust(F) {
    Particles.burst(PT.DUST, F.x + F.face * 40, -3, 8, { dir: F.face > 0 ? -20 : 200, spread: 60, speed: 260, size: 10, life: 0.5, alpha: 0.42, grow: 1.4, drag: 3, rgb: [190, 176, 136] });
  },
  dcFloorRing(F, view) {
    const S = view.S, x = S.swTip ? S.swTip[0] : F.x + F.face * 90;
    Effects.spawn('dcFloorShock', { x, r: 240 });
    Particles.burst(PT.DEBRIS, x, -4, 8, { dir: -90, spread: 120, speed: 460, size: 5, life: 1, drag: 0.4, grav: 1500, spin: 14, rgb: [120, 110, 90] });
    Decals.crack(x, 40, 5, 2);
    Camera.shake(7, 0.22);
    Sound.sfx('dcTaiko', 0.5);
  },
  dcAirRing(F, view) {
    const S = view.S, p = S.swTip || S.hF;
    Effects.spawn('dcSoundRing', { p: [p[0] + F.face * 20, p[1]], r0: 16, r1: 160, w: 6, n: 3, amp: 5, squash: 1, life: 0.34 });
    Effects.spawn('speedlines', {});
    Sound.sfx('whoosh', 0.7, { pitch: 0.7 });
  },
  dcRollFx(F, view) {
    const v = view;
    Effects.spawn('dcSoundRing', { follow: () => v.S.hF, r0: 6, r1: 50, w: 2, n: 2, life: 0.3 });
    Sound.sfx('dcRoll', 0.7);
  },
  dcDrumSlap(F, view) {
    const S = view.S, e = view.extra, x = S.hip[0] + F.face * 60, y = S.hip[1] - 40;
    Effects.spawn('dcDrumPop', { p: [x, y], r: 26, a: 0.7, life: 0.2 });
    Effects.spawn('dcSoundRing', { p: [x, y], r0: 14, r1: 150, w: 6, n: 3, amp: 6, life: 0.36 });
    if (e) e.drumK.fill(1);
    Sound.sfx('dcTaikoBig', 0.7);
    Camera.shake(6, 0.2);
  },
  dcCounterStance(F, view) {
    const v = view;
    Effects.spawn('dcSoundRing', { follow: () => [v.S.hip[0], v.S.hip[1] - 24], r0: 70, r1: 14, w: 3, n: 2, alpha: 0.7, life: 0.34 });
    Sound.sfx('dcTick', 1);
  },
  dcCymbalFx(F, view) {
    const S = view.S;
    const p = [lerp(S.hF[0], S.hB[0], 0.5), Math.min(S.hF[1], S.hB[1]) - 34];
    Effects.spawn('dcCymbalFlash', { p, r: 58, life: 0.2 });
    Particles.burst(PT.SPARK, p[0], p[1], 20, { dir: -90, spread: 300, speed: 620, size: 2.6, life: 0.4, drag: 3.6, grav: 700, rgb: [255, 232, 150] });
    Sound.sfx('dcCymbal', 0.8);
  },
  dcFillFx(F, view) {
    const e = view.extra;
    if (e) e.drumK.fill(1);
  },
  dcSlamLand(F) {
    Effects.spawn('dcFloorShock', { x: F.x, r: 280 });
    Particles.burst(PT.DEBRIS, F.x, -4, 10, { dir: -90, spread: 140, speed: 520, size: 6, life: 1.1, drag: 0.4, grav: 1500, spin: 16, rgb: [120, 110, 90] });
    Decals.crack(F.x, 60, 7, 3);
    Camera.shake(10, 0.26);
    Sound.sfx('dcTaikoBig', 0.8);
  },
  dcHoopWhirl(F, view) {
    const v = view;
    Effects.spawn('dcSoundRing', { follow: () => v.S.neck, r0: 60, r1: 120, w: 3, n: 2, life: 0.3, amp: 2 });
    Sound.sfx('whoosh', 0.75, { pitch: 0.6 });
  },
  // o arco de tambores acerta de costas: os seis apanham junto
  dcHoopHit(F, view) {
    const S = view.S, e = view.extra;
    if (e) { e.drumK.fill(1); e.angV += F.face * 7; }
    const p = [S.neck[0] - F.face * 34, S.neck[1] - 14];
    for (let i = 0; i < 6; i++) Effects.spawn('dcDrumPop', { p: [p[0] + Math.cos(i * 1.05) * 60, p[1] + Math.sin(i * 1.05) * 60], r: 18, a: 0.8, life: 0.28 });
    Effects.spawn('dcSoundRing', { p, r0: 20, r1: 260, w: 7, n: 3, amp: 6, life: 0.42 });
  },
  dcXCharge(F, view) {
    const e = view.extra, v = view;
    if (e) { e.growTo = 1; e.drumK.fill(1); }
    Effects.spawn('charge', { follow: () => v.S.neck, life: 0.75, r: 190, n: 30, color: DC_LIME });
    Sound.sfx('dcRoll', 1); Sound.sfx('dcFill', 0.7);
  },
  // locomoção com assinatura
  'land.drum': (F) => { Sound.sfx('dcBeat', 0.7, { lv: 1 }); Effects.spawn('dcSoundRing', { p: [F.x, -2], squash: 0.18, r0: 18, r1: 80, w: 2.4, n: 1, alpha: 0.5, life: 0.22 }); },
  'jump.drum': (F, view, e) => { if (e.n >= 2) { Sound.sfx('dcRim', 0.7); Effects.spawn('dcSoundRing', { p: [F.x, F.y - 40], r0: 12, r1: 66, w: 2.4, n: 1, alpha: 0.6, life: 0.2 }); } },
  'dash.drum': () => { Sound.sfx('dcTick', 0.9); },
});

// ---------- a cinemática ----------
// o arco gigante atrás da luta, com os tambores batendo em ordem, e a tela que pulsa no ritmo
FXD.dcGiantArc = {
  layer: 'back', life: 3.7,
  draw(ctx, e, age) {
    const L = dcFxLook(), x = e.x, y = -210, grow = Ease.back(Math.min(1, age / 0.5)), fade = age > e.life - 0.4 ? (e.life - age) / 0.4 : 1;
    const R = 340 * grow, a0 = -200 * DEG, a1 = 20 * DEG;
    ctx.save();
    ctx.globalAlpha = 0.95 * Math.max(0, fade);
    ctx.lineCap = 'round';
    ctx.strokeStyle = L.ink; ctx.lineWidth = 44;
    ctx.beginPath(); ctx.arc(x, y, R, a0, a1); ctx.stroke();
    ctx.strokeStyle = L.vermLo; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.arc(x, y, R, a0, a1); ctx.stroke();
    ctx.strokeStyle = L.vermilion; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.arc(x, y, R - 3, a0, a1); ctx.stroke();
    ctx.strokeStyle = L.vermHi; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, R - 9, a0, a1); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = lerp(a0, a1, (i + 0.5) / 8), on = i < (e.lit || 0);
      const k = e.hitAt && e.hitAt[i] ? Math.max(0, 1 - (age - e.hitAt[i]) / 0.2) : 0;
      dcDrumFace(ctx, x + Math.cos(a) * R, y + Math.sin(a) * R, 62 * grow, L, on ? 1 : 0, k, age * (on ? 1.4 : 0.4));
    }
    ctx.restore();
  },
};
// pulso da tela: vinheta lima que aperta em cada pancada
FXD.dcScreenPulse = {
  layer: 'screen', life: 0.28,
  draw(ctx, e, age, env) {
    const V = env.V;
    if (!V) return;
    const k = age / e.life, a = (e.a || 0.4) * (1 - k);
    ctx.save();
    const cx = V.x + V.w / 2, cy = V.y + V.h / 2, rO = Math.hypot(V.w, V.h) * 0.62, rI = rO * (0.42 + 0.2 * Ease.o(k));
    const g = ctx.createRadialGradient(cx, cy, rI, cx, cy, rO);
    g.addColorStop(0, 'rgba(230,255,74,0)'); g.addColorStop(1, `rgba(${e.rgb || DC_LIME},${a})`);
    ctx.fillStyle = g;
    ctx.fillRect(V.x, V.y, V.w, V.h);
    ctx.restore();
  },
};
// o estrondo: uma parede de ar varrendo a tela a partir do ponto, com linhas
FXD.dcAirWall = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x, rr = rng(e.seed);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const dir of [-1, 1]) {
      const px = x + dir * 1500 * Ease.o(k);
      const g = ctx.createLinearGradient(px, 0, px - dir * 180, 0);
      g.addColorStop(0, `rgba(${DC_LIME},${0.55 * (1 - k)})`); g.addColorStop(1, 'rgba(230,255,74,0)');
      ctx.fillStyle = g;
      ctx.fillRect(Math.min(px, px - dir * 180), -760, 180, 760);
      ctx.strokeStyle = `rgba(255,255,230,${0.8 * (1 - k)})`; ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const y = -rr() * 620, l = 40 + rr() * 160;
        poly(ctx, [[px, y], [px - dir * l, y]]); ctx.stroke();
      }
    }
    ctx.restore();
  },
};
// tambores gigantes caindo do céu em volta da vítima
FXD.dcSkyDrum = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age) {
    const L = dcFxLook(), k = age / e.life, t = Math.min(1, age / 0.22);
    const y = lerp(-900, e.y, t * t);
    ctx.save();
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    const sq = t >= 1 ? 1 + 0.2 * Math.max(0, 1 - (age - 0.22) / 0.14) : 1;
    dcDrumBarrel(ctx, e.x, y, e.r, L, sq);
    ctx.restore();
  },
};
// tambor de corpo inteiro: barril de madeira com cintas, couro em cima
function dcDrumBarrel(ctx, x, y, r, L, sq = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(sq, 1 / sq);
  const w = r, h = r * 1.5;
  const G = ctx.createLinearGradient(-w, 0, w, 0);
  G.addColorStop(0, L.woodLo); G.addColorStop(0.35, L.woodHi); G.addColorStop(0.7, L.wood); G.addColorStop(1, L.woodLo);
  ctx.fillStyle = G; ctx.strokeStyle = L.ink; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-w * 0.86, -h); ctx.quadraticCurveTo(-w * 1.18, -h * 0.5, -w * 0.86, 0); ctx.lineTo(w * 0.86, 0); ctx.quadraticCurveTo(w * 1.18, -h * 0.5, w * 0.86, -h); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // cintas e tachas
  ctx.strokeStyle = L.brassLo; ctx.lineWidth = 4;
  for (const u of [0.18, 0.82]) { poly(ctx, [[-w * 1.02, -h * u], [w * 1.02, -h * u]]); ctx.stroke(); }
  ctx.fillStyle = L.brassHi;
  for (let i = -5; i <= 5; i++) { circle(ctx, i / 5 * w * 0.92, -h * 0.82, 2.2); ctx.fill(); circle(ctx, i / 5 * w * 0.92, -h * 0.18, 2.2); ctx.fill(); }
  // pele
  ctx.fillStyle = L.hide; ctx.strokeStyle = L.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -h, w * 0.86, w * 0.24, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = L.vermilion;
  ctx.beginPath(); ctx.ellipse(0, -h, w * 0.3, w * 0.09, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

Object.assign(Supreme.extra, {
  dcXRingOpen(e, G, A, D, av) {
    if (av && av.extra) av.extra.growTo = 1;
    G.dcArc = Effects.spawn('dcGiantArc', { x: lerp(A.x, D.x, 0.5), lit: 0, hitAt: {} });
    ScreenFX.darkTarget = 0.42;
    Sound.sfx('dcFill', 1);
    for (const [i, side] of [[0, -1], [1, 1]]) {
      Effects.spawn('dcSkyDrum', { x: D.x + side * 330, y: 0, r: 110, life: 3.2 + i * 0.1 });
    }
    Camera.shake(6, 0.3);
  },
  dcXBeat(e, G, A, D, av) {
    const i = e.o.i, x = D.x, y = D.y - 100;
    if (G.dcArc) { G.dcArc.lit = i + 1; G.dcArc.hitAt[i] = Effects.time - G.dcArc.t0; }
    if (av && av.extra) { av.extra.drumK[i % 6] = 1; av.extra.beatK = 1; av.extra.beatSide = i % 2 ? 1 : -1; }
    Effects.spawn('dcSoundRing', { p: [x, y], r0: 30, r1: 200 + i * 34, w: 6 + i * 0.6, n: 3, amp: 5 + i, life: 0.34 });
    Effects.spawn('dcScreenPulse', { a: 0.22 + i * 0.05 });
    Effects.spawn('dcFloorShock', { x, r: 160 + i * 26 });
    Effects.spawn('popText', { p: [x + (i % 2 ? 90 : -90), y - 96 - i * 3], text: ['DON!', 'KA!', 'DON!', 'DON!', 'KA!', 'DON!', 'KA!', 'DON!'][i], color: i % 2 ? DC_CREAM : DC_LIME, size: 32 + i * 2.4, life: 0.34, tilt: i % 2 ? 8 : -8 });
    Camera.shake(4 + i * 0.9, 0.14);
    Sound.sfx(i % 3 === 1 ? 'dcRim' : 'dcTaiko', 0.9);
  },
  // segura: o silêncio antes do estrondo
  dcXHold(e, G, A, D, av) {
    if (av && av.extra) av.extra.growTo = 1.5;
    ScreenFX.darkTarget = 0.68;
    Effects.spawn('charge', { follow: () => av.S.neck, life: 0.42, r: 220, n: 34, color: DC_LIME });
    Sound.sfx('dcRoll', 1);
  },
  dcXBoom(e, G, A, D, av) {
    if (av && av.extra) { av.extra.growTo = 0; av.extra.drumK.fill(1); }
    if (G.dcArc) { G.dcArc.lit = 8; G.dcArc.life = Effects.time - G.dcArc.t0 + 0.42; }
    ScreenFX.darkTarget = 0;
    ScreenFX.doFlash(0.72, '250,255,190');
    ScreenFX.doInvert(2);
    const x = D.x;
    Effects.spawn('dcAirWall', { x });
    Effects.spawn('dcScreenPulse', { a: 0.8, life: 0.5 });
    Effects.spawn('dcSoundRing', { p: [x, D.y - 110], r0: 40, r1: 720, w: 16, n: 3, amp: 16, life: 0.7 });
    Effects.spawn('dcDrumPop', { p: [x, D.y - 110], r: 140, a: 1, life: 0.42 });
    Effects.spawn('dcFloorShock', { x, r: 620, life: 0.8 });
    Effects.spawn('dcBits', { p: [x, D.y - 110], dir: 1, n: 20, s: 1.8 });
    Effects.spawn('dcBits', { p: [x, D.y - 110], dir: -1, n: 20, s: 1.8 });
    Particles.burst(PT.DEBRIS, x, -4, 24, { dir: -90, spread: 150, speed: 780, size: 7, life: 1.4, drag: 0.4, grav: 1500, spin: 16, rgb: [120, 110, 90] });
    Decals.crack(x, 110, 11, 6);
    Decals.scorch(x, 150, '60,70,20', 0.4);
    Camera.shake(24, 0.6);
    Sound.sfx('dcBoom', 1);
  },
});

// ---------- projéteis ----------
PROJ.dcPulse.draw = () => {};
// o eco: uma crista de som correndo no chão
PROJ.dcEchoWave.draw = (ctx, P, x) => {
  const t = P.t / 60, a = P.tooClose ? 0.42 : 0.92;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const bx = x - P.face * i * 24, h = 58 - i * 14;
    ctx.strokeStyle = `rgba(${DC_LIME},${a * (1 - i * 0.28)})`; ctx.lineWidth = 5 - i;
    ctx.beginPath();
    ctx.moveTo(bx - P.face * 14, -1);
    ctx.quadraticCurveTo(bx + P.face * 24, -h * 0.6 - Math.sin(t * 40 + i) * 3, bx - P.face * 2, -h);
    ctx.stroke();
  }
  ctx.restore();
};
// o bumbo viajante: um tambor sem corpo, de couro, que quica
PROJ.dcBumbo.draw = (ctx, P, x, y) => {
  const L = dcFxLook(), t = P.t / 60, up = P.jt > 0;
  const sq = P.land > 0 ? 1.28 : up ? 0.9 : 1 + Math.sin(t * 12) * 0.02;
  // sombra e o anel no chão
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${0.28 + y * 0.002})`;
  ctx.beginPath(); ctx.ellipse(x, -1, 42 + y * 0.1, 8, 0, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${DC_LIME},${P.land > 0 ? 1 : 0.5})`; ctx.lineWidth = P.land > 0 ? 5 : 2.4;
  ctx.beginPath(); ctx.ellipse(x, -1, P.land > 0 ? 90 : 52, P.land > 0 ? 18 : 11, 0, 0, TAU); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y - 46);
  ctx.rotate(P.face * (up ? t * 9 : 0));
  ctx.scale(sq, 2 - sq);
  dcDrumFace(ctx, 0, 0, 36, L, 1, P.land > 0 ? 1 : 0, t * 6);
  ctx.restore();
};
// pulso no ar: anéis em cadeia, voando
PROJ.dcAirRing.draw = (ctx, P, x, y) => {
  const t = P.t / 60, a = Math.atan2(P.vy, P.vx);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const bx = -i * 22, r = 40 - i * 7, w = Math.sin(t * 50 + i) * 2;
    ctx.strokeStyle = `rgba(${DC_LIME},${0.95 - i * 0.2})`; ctx.lineWidth = 6 - i;
    ctx.beginPath(); ctx.ellipse(bx, 0, r * 0.28, r + w, 0, 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = `rgba(255,255,230,0.75)`;
  circle(ctx, 8, 0, 7); ctx.fill();
  ctx.restore();
};
// as duas ondas do Bumbo Cadente
PROJ.dcDropWave.draw = (ctx, P, x) => {
  const k = P.t / P.life;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(${DC_LIME},${0.95 * (1 - k)})`; ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const bx = x - P.face * i * 20, h = 62 - i * 16;
    ctx.beginPath(); ctx.moveTo(bx - P.face * 12, -1); ctx.quadraticCurveTo(bx + P.face * 18, -h * 0.5, bx - P.face * 4, -h); ctx.stroke();
  }
  ctx.restore();
  Particles.burst(PT.DUST, x, -3, 1, { dir: -90, spread: 90, speed: 80, size: 7, life: 0.24, alpha: 0.35, grow: 1.3, drag: 3, rgb: [190, 176, 136] });
};
