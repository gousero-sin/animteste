// Mestre das Horas (porte 4.5): supremo HORA FINAL. Ele pára o mundo — o palco inteiro vira sépia, menos ele, o relógio
// e o ponteiro azul —, abre a tampa e um MOSTRADOR do tamanho do palco cresce atrás do rival. Doze vezes ele gira a
// coroa para trás: o ponteiro gigante anda de marca em marca AO CONTRÁRIO e, a cada marca, o rival é levado para a hora
// anterior; as silhuetas sépia dele ficam empilhadas nas marcas por onde passou. À meia-noite as silhuetas se juntam
// numa só, o Ponteiro de verdade cai a prumo, o vidro racha e a cor volta. Só apresentação: posições e danos estão em
// moves/chrono-special.js (CINE.hrsHoraFinal). As silhuetas são desenho (o passado do round não é lido).
'use strict';

const hrsFxXOn = M => M && M.cine && M.cine.id === 'hrsHoraFinal';
const hrsFxXF = env => env.M.cine.f + (env.alpha || 0);
// estado da cena (só apresentação): centro, raio, lado, silhuetas empilhadas e o quadro em que o vidro rachou
const HRSFX_X = { cx: 0, cy: -330, r: 230, side: 1, corda: 0, sil: [], crackAt: -1, seed: 1 };
const HRSFX_X_ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
// a marca da hora h no mostrador da cena (a mesma conta do roteiro)
const hrsFxXMark = (h, k = 1) => [HRSFX_X.cx + HRSFX_X.side * Math.sin(h * Math.PI / 6) * HRSFX_X.r * k, HRSFX_X.cy - Math.cos(h * Math.PI / 6) * HRSFX_X.r * k];
// a hora (fracionária) em que o ponteiro gigante está no quadro f: salta de marca em marca para trás, passa um pouco do
// ponto e volta, como ponteiro de segundos
function hrsFxXHand(f) {
  if (f < 50) return 12;
  const i = Math.min(11, Math.floor((f - 50) / 16)), u = clamp((f - 50 - i * 16) / 5, 0, 1), from = 12 - i, to = 11 - i;
  return lerp(from, to, Ease.o(u)) - Math.sin(Math.PI * clamp((f - 50 - i * 16 - 5) / 5, 0, 1)) * 0.12;
}

// atrás da luta: o véu sépia no palco, o mostrador gigante, o ponteiro gigante e as silhuetas empilhadas
FXD.hrsFxXScene = {
  layer: 'back', life: 6.5,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!hrsFxXOn(M)) { e.life = age; return; }
    const f = hrsFxXF(env), X = HRSFX_X, cracked = X.crackAt >= 0 ? f - X.crackAt : -1;
    const veil = clamp((f - 12) / 8, 0, 1) * (cracked >= 0 ? clamp(1 - cracked / 10, 0, 1) : 1);
    if (veil > 0.01) {
      // o mundo parado: o palco perde a cor para sépia (os lutadores são desenhados por cima, com a cor deles)
      ctx.save(); ctx.globalAlpha = veil;
      ctx.fillStyle = 'rgba(86,62,34,0.5)'; ctx.fillRect(X.cx - 2400, -2400, 4800, 2420);
      ctx.fillStyle = `rgba(${HRSFX_SEPIA_RGB},0.3)`; ctx.fillRect(X.cx - 2400, -2400, 4800, 2420);
      ctx.restore();
    }
    const grow = Ease.o(clamp((f - 30) / 16, 0, 1)), out = cracked >= 0 ? clamp(1 - (cracked - 4) / 16, 0, 1) : 1;
    if (grow < 0.01 || out < 0.01) return;
    const R = X.r * (0.2 + 0.8 * grow), cx = X.cx, cy = X.cy;
    ctx.save(); ctx.globalAlpha = Math.min(1, grow * 1.4) * out;
    // o vidro: esmalte translúcido com a borda de latão dupla, com contorno de tinta
    const g = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.16);
    g.addColorStop(0, `rgba(${HRSFX_ENAMEL_RGB},0.3)`); g.addColorStop(0.8, `rgba(${HRSFX_ENAMEL_RGB},0.16)`); g.addColorStop(1, `rgba(${HRSFX_SEPIA_RGB},0.3)`);
    ctx.fillStyle = g; circle(ctx, cx, cy, R * 1.16); ctx.fill();
    for (const [rr, w, col] of [[1.16, 9, HRSFX_INK], [1.16, 5.5, HRSFX_BRASS], [1.06, 4, HRSFX_INK], [1.06, 1.8, HRSFX_BRASS_HI]]) { ctx.strokeStyle = col; ctx.lineWidth = w; circle(ctx, cx, cy, R * rr); ctx.stroke(); }
    // as doze marcas e os algarismos
    ctx.font = `700 ${Math.round(R * 0.13)}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const now = hrsFxXHand(f);
    for (let h = 0; h < 12; h++) {
      const a = hrsFxXMark(h, 0.86 * grow + 0.0001), b = hrsFxXMark(h, 1.0 * grow + 0.0001), t = hrsFxXMark(h, 0.72 * grow + 0.0001), lit = Math.abs(((now % 12) + 12) % 12 - h) < 0.5;
      hrsFxInked(ctx, [a, b], lit ? HRSFX_STEEL_HI : HRSFX_BRASS, h % 3 === 0 ? 7 : 4, 2.6);
      ctx.lineWidth = 4; ctx.strokeStyle = HRSFX_INK; ctx.strokeText(HRSFX_X_ROMAN[h], t[0], t[1]);
      ctx.fillStyle = lit ? HRSFX_STEEL_HI : HRSFX_BRASS_HI; ctx.fillText(HRSFX_X_ROMAN[h], t[0], t[1]);
    }
    // os sessenta minutos, finos
    ctx.strokeStyle = `rgba(${HRSFX_BRASS_RGB},0.7)`; ctx.lineWidth = 1.4;
    for (let m = 0; m < 60; m++) if (m % 5) { const a = hrsFxXMark(m / 5, 0.95 * grow), b = hrsFxXMark(m / 5, 1.0 * grow); poly(ctx, [a, b]); ctx.stroke(); }
    // as silhuetas do rival, empilhadas nas marcas por onde ele passou; à meia-noite todas vêm para a mesma marca
    const join = Ease.io(clamp((f - 236) / 10, 0, 1)), n = X.sil.length, top = hrsFxXMark(0);
    for (let i = 0; i < n; i++) {
      const s = X.sil[i], last = i === n - 1, a = last && f < 236 ? 0 : (0.3 + 0.5 * (i + 1) / n) * (1 - join * 0.6);
      if (a < 0.02) continue;
      hrsFxOutline(ctx, s.S, HRSFX_SEPIA_RGB, a * out, (top[0] - s.x) * join, (top[1] - s.y) * join);
    }
    // o ponteiro gigante: aço azul com fio de luz, o único azul do mostrador, andando para trás
    const tip = hrsFxXMark(now, 0.92 * grow), tail = hrsFxXMark(now + 6, 0.2 * grow);
    if (typeof hrsPointerShape === 'function') hrsPointerShape(ctx, tail, tip, 2.3, 0.7, 1);
    else { hrsFxInked(ctx, [tail, tip], HRSFX_STEEL, 12, 4); ctx.strokeStyle = HRSFX_STEEL_HI; ctx.lineWidth = 2.4; poly(ctx, [tail, tip]); ctx.stroke(); }
    hrsFxGear(ctx, cx, cy, R * 0.07, 12, -f * 0.2, HRSFX_BRASS, HRSFX_INK);
    ctx.restore();
  },
};
// por cima do rival (a camada dele): ele também perde a cor — só o Mestre, o relógio e o ponteiro continuam azuis
FXD.hrsFxXTint = {
  life: 4.4,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!hrsFxXOn(M) || HRSFX_X.crackAt >= 0) { e.life = age; return; }
    // sépia por cima do rival, mas sem apagar o contorno dele (em 0,92 ele virava uma mancha dentro do halo)
    const p = e.follow(env), a = Math.min(1, age / 0.12);
    ctx.globalAlpha = 0.7 * a; ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = HRSFX_SEPIA; circle(ctx, p[0], p[1], 125); ctx.fill();
  },
};
// na frente: o vidro rachado (as rachaduras saem do ponto do golpe e os cacos caem) e o clarão da cor que volta
FXD.hrsFxXGlass = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = 13, R = (e.r || 320) * Ease.o(Math.min(1, k * 5));
    ctx.globalAlpha = k > 0.5 ? (1 - k) / 0.5 : 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (rr() - 0.5) * 0.4, pts = [[e.x, e.y]];
      for (let j = 1; j <= 4; j++) { const r = R * j / 4 * (0.7 + rr() * 0.5), b = a + (rr() - 0.5) * 0.5; pts.push([e.x + Math.cos(b) * r, e.y + Math.sin(b) * r + k * k * 60 * j]); }
      hrsFxInked(ctx, pts, `rgba(${HRSFX_ENAMEL_RGB},0.95)`, 2.6 - k, 2.2);
      if (i % 3 === 0) {
        const p = pts[2], q = pts[3], s = 14 + rr() * 16, fall = k * k * 260 * (0.6 + rr());
        hrsFxFill(ctx, [[p[0], p[1] + fall], [q[0], q[1] + fall], [p[0] + s, p[1] + s * 0.7 + fall]], `rgba(${HRSFX_ENAMEL_RGB},0.5)`, HRSFX_INK, 1.4);
      }
    }
  },
};

function hrsFxXHit(x, y, dir, dmg) {
  Effects.spawn('impact', { p: [x, y], size: 96, color: HRSFX_STEEL_HI_RGB, spikeColor: '255,255,255', spikes: 14, life: 0.3 });
  hrsFxRing([x, y], 30, 300, { life: 0.34, steel: true });
  Effects.spawn('hrsSector', { p: [x, y - 220], r: 230, w0: 0.9, a0: 82, a1: 98, face: dir, sweep: 0.03, life: 0.3 });
  Effects.spawn('hrsGearsPop', { x, y, n: 7, r: 11, dir: -90, spread: 240, speed: 620 });
  bloodSpray(x, y, Math.max(2, Math.round(dmg / 16)), dir);
  if (hrsFxK4()) { Kairos.impactFrame(3, { ink: [12, 15, 24], paper: [242, 232, 210] }); Kairos.wave(x, y, { amp: 40, r: 560, life: 0.45 }); Kairos.shot('final', { dir }); Kairos.debris('shard', x, y - 80, 12, { speed: 820, size: 12, spread: 300, color: 0xf2e8d2, life: 1.5 }); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { hrsXHit: (x, y, dir, big, dmg) => hrsFxXHit(x, y, dir, dmg) });
Object.assign(ELEMENT_SFX, { hrsXHit: 'hrsXFall', hrsXHourHit: 'hrsXTick' });

Object.assign(FXP.moves, {
  // chama o supremo: as doze marcas fecham no relógio de bolso e a tampa estala
  hrsXCall(F, view) {
    const w = hrsFxWatch(F, view);
    hrsFxRing(w, 190, 14, { life: 0.3, sepia: true });
    Effects.spawn('hrsGlint', { p: w, r: 22 });
    hrsFxPulse(view);
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  hrsXSetup(e, G) {
    Object.assign(HRSFX_X, { cx: e.cx, cy: e.cy, r: e.r, side: e.side, corda: e.corda || 0, crackAt: -1, seed: (G.frame || 1) | 0 });
    HRSFX_X.sil.length = 0;
    Effects.spawn('hrsFxXScene', { life: 6.5 });
  },
  // Meia-Noite: o bônus da Corda sai como rótulo e engrenagens no rival
  hrsXBonus(e) {
    hrsFxTag(e.px, e.py - 150, 'MEIA-NOITE +' + e.dmg, HRSFX_BRASS_HI, 28);
    Effects.spawn('hrsGearsPop', { x: e.px, y: e.py, n: Math.min(8, e.corda), r: 10, dir: -90, spread: 300, speed: 480 });
  },
});

if (typeof Supreme !== 'undefined') Object.assign(Supreme.extra, {
  // pára o mundo: a música abaixa, dois quadros de silêncio e o gongo de mola; tudo sépia
  hrsXStop(e, G, A, D, av) {
    if (typeof Music !== 'undefined') Music.duck(0.25, 0.6);
    Sound.sfx('hrsXStop', 1);
    hrsFxRing(hrsFxWatch(A, av), 14, 420, { life: 0.4, sepia: true });
    if (hrsFxK4()) { Kairos.grade({ sat: 0.55, tint: [1.1, 1, 0.84], contrast: 1.06 }, 4.1, 0.7); Kairos.light(A.x, A.y - 120, [157, 185, 242], 300, 4, 0.6); }
    hrsFxPulse(av);
    const dv = G.views ? G.views[D.slot] : null;
    Effects.spawn('hrsFxXTint', { layer: 'mid' + D.slot, follow: () => (dv && dv.S && dv.S.hip && dv.S.neck ? [lerp(dv.S.hip[0], dv.S.neck[0], 0.5), lerp(dv.S.hip[1], dv.S.neck[1], 0.5)] : [D.x, D.y - 100]) });
  },
  // abre a tampa: o mostrador cresce atrás do rival
  hrsXOpen(e, G, A, D, av) {
    Sound.sfx('hrsXOpen', 1);
    Effects.spawn('hrsGlint', { p: hrsFxWatch(A, av), r: 26 });
    hrsFxRing([HRSFX_X.cx, HRSFX_X.cy], 30, HRSFX_X.r * 1.16, { life: 0.36, sepia: true });
    if (hrsFxK4()) Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.5, -0.04]] });
  },
  // cada marca: a silhueta do rival fica na marca de onde ele saiu, o ponteiro gigante salta para trás
  hrsXHour(e, G, A, D, av, dv) {
    const h = e.o && e.o.h !== undefined ? e.o.h : 0, i = e.o ? e.o.i || 0 : 0;
    const S = dv && dv.S ? hrsFxSnap(dv.S) : null;
    if (S) HRSFX_X.sil.push({ S, x: D.x, y: D.y, h });
    const m = hrsFxXMark(h);
    Effects.spawn('hrsSector', { p: [HRSFX_X.cx, HRSFX_X.cy], r: HRSFX_X.r * 1.02, w0: 0.9, a0: -90 + (h + 1) * 30, a1: -90 + h * 30, face: HRSFX_X.side, sepia: true, sweep: 0.05, life: 0.24 });
    Effects.spawn('hrsHitMark', { p: [m[0], m[1] - 20], dir: -HRSFX_X.side, s: 1.3, sepia: true });
    Sound.sfx('hrsXTick', 0.9, { pitch: 1.3 - i * 0.045 });
    if (av && av.extra) av.extra.pulse = 1;
    Camera.shake(3 + i * 0.4, 0.1);
  },
  // meia-noite: as silhuetas se juntam numa só
  hrsXNoon(e, G, A, D) {
    Sound.sfx('hrsXNoon', 1);
    const top = hrsFxXMark(0);
    hrsFxRing(top, 260, 30, { life: 0.34, sepia: true });
    hrsFxTag(HRSFX_X.cx, HRSFX_X.cy + 40, HRSFX_X.corda >= 12 ? 'MEIA-NOITE' : 'HORA FINAL', HRSFX_BRASS_HI, 44);
    if (hrsFxK4()) { Kairos.ramp(0.5, 0.25); Kairos.bloom(0.4, 0.5); }
  },
  // o Ponteiro de verdade cai a prumo: o vidro racha e a cor volta
  hrsXFall(e, G, A, D) {
    HRSFX_X.crackAt = G.M.cine ? G.M.cine.f : 258;
    Sound.sfx('hrsXGlass', 1);
    Effects.spawn('hrsFxXGlass', { x: D.x, y: D.y - 110, r: 360 });
    Effects.spawn('speedlines', { dir: 1, vertical: true, life: 0.2, n: 12, alpha: 0.35 });
    ScreenFX.doFlash(0.45, HRSFX_ENAMEL_RGB);
    if (hrsFxK4()) Kairos.grade({ sat: 1.1, tint: [0.96, 1, 1.08], contrast: 1.06 }, 0.6, 0.6);
  },
  hrsXLand(e, G, A) {
    Effects.spawn('ring', { p: [A.x, -6], r0: 10, r1: 150, w: 5, squash: 0.2, color: HRSFX_SEPIA_RGB, life: 0.3 });
    Camera.shake(6, 0.2);
  },
  // confere a hora e fecha a tampa: a música volta
  hrsXDone(e, G, A, D, av) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    Sound.sfx('hrsLid', 0.7);
    Effects.spawn('hrsGlint', { p: hrsFxWatch(A, av), r: 16 });
  },
});
