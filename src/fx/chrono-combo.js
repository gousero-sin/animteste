// Mestre das Horas (porte 4.5): as peças dos dez combos fluidos. Cada combo tem uma peça que só ele tem, sempre de
// relojoaria e sempre com contorno de tinta: a MOLA que desenrola (Mola Solta e o fim da Corda no Céu), os RISCOS DE
// CONTAGEM no chão (Três em Ponto), o OLHO da ponta e o EIXO que salta (Seis e Meia), a RODA DE ESCAPE com a âncora
// (Escapamento), o FIO DA COROA (Volta do Ponteiro), o METRÔNOMO (Tique-Taque), a RÉGUA DOS SEGUNDOS com um faltando
// (Segundo Perdido), o ARCO DO PÊNDULO com o pino (Pêndulo), a BORBOLETA da chave (Corda no Céu) e a CATRACA de três
// braços (Hora Trocada). Peças gerais (setor, marcas, mola, contornos) em fx/chrono.js.
'use strict';

Object.assign(MVFX_SFX, {
  hrsSpringLoose: ['hrsSpring', 0.9], hrsStepTick: ['hrsTick', 0.7], hrsAnkleFx: ['hrsRatchet', 0.5], hrsYankFx: ['hrsSpring', 0.7], hrsEscStart: ['hrsRatchet', 0.6],
  hrsEscTooth: ['hrsTick', 0.8], hrsCrownPullFx: ['hrsRewind', 0.7], hrsMetroFx: ['hrsTick', 0.5], hrsWatchUp: ['hrsLid', 0.8], hrsLostSecond: ['hrsSkip', 0.9],
  hrsPendHang: ['hrsLid', 0.4], hrsPendSwing: ['hrsWhoosh', 0.5], hrsSkyKey: ['hrsRatchet', 0.6], hrsTurnstileFx: ['hrsRatchet', 0.8],
});

// ---------- peças ----------
// a mola que desenrola: uma espiral de aço que abre do centro para fora em volta dele e some pela ponta
FXD.hrsFxUnwind = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age, env) {
    const k = age / e.life, [cx, cy] = fxPos(e, env), R = (e.r || 120) * (0.35 + 0.65 * Ease.o(Math.min(1, k * 1.8))), f = e.face || 1;
    const turns = 2.6 - k * 1.5, from = Ease.i2(clamp((k - 0.4) / 0.6, 0, 1)), pts = [];
    for (let i = 0; i <= 44; i++) {
      const u = i / 44;
      if (u < from) continue;
      const a = (e.a0 || 0) * DEG + u * turns * TAU * f, r = R * (0.16 + 0.84 * u);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * (e.sq || 1)]);
    }
    if (pts.length < 2) return;
    hrsFxInked(ctx, pts, HRSFX_STEEL, 5.5, 2.6);
    ctx.strokeStyle = `rgba(${HRSFX_STEEL_HI_RGB},0.95)`; ctx.lineWidth = 1.6; poly(ctx, pts); ctx.stroke();
    const tip = pts[pts.length - 1];
    ctx.fillStyle = HRSFX_BRASS; circle(ctx, tip[0], tip[1], 4.5); ctx.fill(); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.4; ctx.stroke();
  },
};
// riscos de contagem no chão, um por tique: nascem de uma vez e ficam (o último, atravessado, fecha a conta)
FXD.hrsFxTally = {
  layer: 'back', life: 0.7,
  draw(ctx, e, age) {
    const k = age / e.life, n = e.n || 1, f = e.face || 1;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    for (let i = 0; i < n; i++) {
      const x = e.x - f * i * 11, last = i === 0 && age < 0.05;
      hrsFxInked(ctx, [[x, -2], [x + f * 3, -22 - (last ? 6 : 0)]], i === 0 ? HRSFX_BRASS_HI : HRSFX_BRASS, 3, 2.2);
    }
    if (e.close) hrsFxInked(ctx, [[e.x + f * 10, -6], [e.x - f * (n * 11 + 4), -18]], HRSFX_STEEL_HI, 3, 2.2);
  },
};
// o olho da ponta enganchado: um aro pequeno de aço que fecha no ponto, com o fio de luz
FXD.hrsFxEye = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = (e.r || 15) * (1.7 - 0.7 * Ease.o(Math.min(1, k * 4)));
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 7; circle(ctx, x, y, r); ctx.stroke();
    ctx.strokeStyle = HRSFX_STEEL; ctx.lineWidth = 4.4; circle(ctx, x, y, r); ctx.stroke();
    ctx.strokeStyle = HRSFX_STEEL_HI; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, r + 1, -2.4, -0.6); ctx.stroke();
  },
};
// o eixo que salta: o pino do ponteiro sai girando para cima, com a arruela de latão atrás
FXD.hrsFxAxle = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, x = e.x - f * 60 * k, y = e.y - 260 * k + 420 * k * k, rot = age * 26 * f;
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    hrsFxFill(ctx, [[-13, -2.6], [9, -2.6], [13, 0], [9, 2.6], [-13, 2.6]], HRSFX_STEEL, HRSFX_INK, 1.6);
    hrsFxFill(ctx, [[-13, -6], [-9, -6], [-9, 6], [-13, 6]], HRSFX_BRASS, HRSFX_INK, 1.4);
    ctx.restore();
    hrsFxGear(ctx, x + f * 18 * k, y + 24 * k, 8, 8, -rot, HRSFX_BRASS, HRSFX_INK);
  },
};
// roda de escape e âncora em volta do rival: a roda anda um dente a cada tranco (e.step, escrito pelo efeito do tranco) e
// a âncora balança de um lado para o outro, prendendo
FXD.hrsFxEscape = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 62, n = 15, since = age - (e.stepAt || 0);
    const rot = ((e.step || 0) - 1 + Ease.o(clamp(since / 0.06, 0, 1))) * TAU / n;
    ctx.globalAlpha = k > 0.88 ? (1 - k) / 0.12 : Math.min(1, age / 0.05);
    // a roda: dentes em gancho, vazada
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = rot + i * TAU / n;
      ctx.lineTo(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8);
      ctx.lineTo(x + Math.cos(a + 0.1) * R, y + Math.sin(a + 0.1) * R);
      ctx.lineTo(x + Math.cos(a + 0.26) * R * 0.8, y + Math.sin(a + 0.26) * R * 0.8);
    }
    ctx.closePath(); ctx.moveTo(x + R * 0.62, y); ctx.arc(x, y, R * 0.62, 0, TAU, true);
    ctx.fillStyle = `rgba(${HRSFX_BRASS_RGB},0.88)`; ctx.fill('evenodd'); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.8; ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; hrsFxInked(ctx, [[x + Math.cos(a) * R * 0.12, y + Math.sin(a) * R * 0.12], [x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62]], HRSFX_BRASS, 3, 1.8); }
    // a âncora por cima: dois braços com palhetas, que tombam a cada dente
    const tilt = ((e.step || 0) % 2 ? 1 : -1) * 0.26 * (1 - Ease.o(clamp(since / 0.1, 0, 1)) * 0.5), py = y - R * 1.36;
    ctx.save(); ctx.translate(x, py); ctx.rotate(tilt);
    hrsFxInked(ctx, [[-R * 0.74, R * 0.5], [-R * 0.5, R * 0.1], [0, 0], [R * 0.5, R * 0.1], [R * 0.74, R * 0.5]], HRSFX_STEEL, 6, 2.6);
    ctx.strokeStyle = HRSFX_STEEL_HI; ctx.lineWidth = 1.4; poly(ctx, [[-R * 0.5, R * 0.08], [0, -2], [R * 0.5, R * 0.08]]); ctx.stroke();
    ctx.fillStyle = HRSFX_BRASS_HI; circle(ctx, 0, 0, 5); ctx.fill(); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  },
};
// o fio da coroa: um fio fino do relógio até o rival, que estica e é recolhido (o tempo puxado por dois dedos)
FXD.hrsFxThread = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, a = e.a(env), b = e.b(env), u = 1 - Ease.i2(clamp((k - 0.3) / 0.7, 0, 1));
    const end = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], sag = 14 * (1 - k), pts = [];
    for (let i = 0; i <= 12; i++) { const v = i / 12; pts.push([lerp(a[0], end[0], v), lerp(a[1], end[1], v) + Math.sin(Math.PI * v) * sag + Math.sin(v * 22 + age * 60) * 1.4]); }
    hrsFxInked(ctx, pts, HRSFX_SEPIA, 1.8, 1.8);
    ctx.fillStyle = `rgba(${HRSFX_SEPIA_HI_RGB},0.95)`;
    for (let i = 2; i < 12; i += 3) { circle(ctx, pts[i][0], pts[i][1], 2.4); ctx.fill(); }
  },
};
// metrônomo: a haste com o peso, que tomba para um lado a cada batida e fica (atrás dele, saindo do chão)
FXD.hrsFxMetro = {
  layer: 'back', life: 0.26,
  draw(ctx, e, age) {
    const k = age / e.life, side = e.side || 1, a = (-90 + side * 30 * Ease.o(Math.min(1, age / 0.05)) * (e.face || 1)) * DEG, L = 210, x = e.x, y = -4;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    const tip = [x + Math.cos(a) * L, y + Math.sin(a) * L], w = [x + Math.cos(a) * L * 0.62, y + Math.sin(a) * L * 0.62];
    hrsFxFill(ctx, [[x - 44, y], [x + 44, y], [x + 14, y - 150], [x - 14, y - 150]], `rgba(${HRSFX_SEPIA_RGB},0.16)`, `rgba(${HRSFX_SEPIA_RGB},0.6)`, 1.6);
    hrsFxInked(ctx, [[x, y], tip], HRSFX_STEEL, 3.4, 2.2);
    ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(a + Math.PI / 2);
    hrsFxFill(ctx, [[-11, -8], [11, -8], [7, 8], [-7, 8]], HRSFX_BRASS, HRSFX_INK, 1.6);
    ctx.restore();
  },
};
// a régua dos segundos: marcas no chão do ponto de saída ao de chegada, com UM segundo faltando (um vão aceso)
FXD.hrsFxGap = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, n = 12, miss = 7, u = Math.min(1, age / 0.07);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    hrsFxInked(ctx, [[e.x0, -3], [lerp(e.x0, e.x1, u), -3]], HRSFX_BRASS, 2.2, 2);
    for (let i = 0; i <= n * u; i++) {
      const x = lerp(e.x0, e.x1, i / n);
      if (i === miss) { ctx.fillStyle = `rgba(${HRSFX_STEEL_HI_RGB},${0.5 + 0.4 * Math.sin(age * 50)})`; ctx.fillRect(x - 7, -30, 14, 28); continue; }
      hrsFxInked(ctx, [[x, -3], [x, i % 5 === 0 ? -20 : -12]], HRSFX_BRASS_HI, i % 5 === 0 ? 2.6 : 1.6, 1.8);
    }
  },
};
// o pino do pêndulo e o arco que o corpo desenha pendurado nele
FXD.hrsFxPend = {
  layer: 'back', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [px, py] = fxPos(e, env), f = e.face || 1, L = e.len || 150, u = Ease.o(Math.min(1, age / 0.09));
    const a0 = 90 - f * (e.from || -34), a1 = 90 - f * (e.to || 40), lead = lerp(a0, a1, u), tail = lerp(a0, lead, Ease.i2(clamp((k - 0.4) / 0.6, 0, 1)));
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    const arc = hrsFxArc(px, py, L, tail, lead);
    if (arc.length > 1) { ctx.setLineDash([9, 7]); hrsFxInked(ctx, arc, HRSFX_BRASS, 2.6, 2); ctx.setLineDash([]); }
    hrsFxInked(ctx, [[px, py], hrsFxAt(px, py, L, lead)], `rgba(${HRSFX_STEEL_HI_RGB},0.7)`, 1.6, 1.4);
    const bob = hrsFxAt(px, py, L, lead);
    ctx.fillStyle = HRSFX_BRASS; circle(ctx, bob[0], bob[1], 9); ctx.fill(); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = HRSFX_STEEL_HI; circle(ctx, px, py, 4.5); ctx.fill(); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.6; ctx.stroke();
  },
};
// a borboleta da chave de corda: as duas asas na haste, perto das mãos, que giram a cada volta
FXD.hrsFxButterfly = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age, env) {
    const k = age / e.life, p = e.at(env);
    if (!p) return;
    const [x, y, ang] = p, turn = Math.cos(age * 21), w = 20 * Math.abs(turn) + 3;
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, age / 0.05);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(0, s * (w * 0.5 + 4), 8, w * 0.5, 0, 0, TAU);
      ctx.fillStyle = turn * s > 0 ? HRSFX_BRASS_HI : HRSFX_BRASS; ctx.fill(); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, s * (w * 0.5 + 4), 3.4, w * 0.24, 0, 0, TAU); ctx.fillStyle = HRSFX_INK; ctx.fill();
    }
    ctx.restore();
  },
};
// a catraca: três braços de aço num cubo de latão, que giram um terço de volta e travam
FXD.hrsFxTurnstile = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1, L = e.len || 74;
    const rot = (-90 + f * 120 * (Ease.o(clamp(age / 0.14, 0, 1)) + Ease.o(clamp((age - 0.2) / 0.14, 0, 1)))) * DEG;
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, age / 0.04);
    for (let i = 0; i < 3; i++) {
      const a = rot + i * TAU / 3, tip = [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.5];
      hrsFxInked(ctx, [[x, y], tip], HRSFX_STEEL, 6, 2.6);
      ctx.strokeStyle = HRSFX_STEEL_HI; ctx.lineWidth = 1.4; poly(ctx, [[x, y - 1.5], [tip[0], tip[1] - 1.5]]); ctx.stroke();
      ctx.fillStyle = HRSFX_BRASS; circle(ctx, tip[0], tip[1], 5); ctx.fill(); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.4; ctx.stroke();
    }
    hrsFxGear(ctx, x, y, 13, 9, rot * 3, HRSFX_BRASS, HRSFX_INK);
    // o poste até o chão
    hrsFxInked(ctx, [[x, y + 10], [x, -2]], `rgba(${HRSFX_SEPIA_RGB},0.8)`, 4, 2.2);
  },
};

// ---------- os efeitos de cada combo ----------
const hrsFxFoeMid = F => { const D = hrsFxFoe(F), v = hrsFxFoeView(F); return v && v.S && v.S.hip && v.S.neck ? () => [lerp(v.S.hip[0], v.S.neck[0], 0.5), lerp(v.S.hip[1], v.S.neck[1], 0.5)] : () => (D ? [D.x, D.y - 100] : [F.x + F.face * 90, -100]); };

Object.assign(FXP.moves, {
  // Mola Solta (e o fim da Corda no Céu): a mola desenrola em volta dele
  hrsSpringLoose(F, view) {
    const c = hrsFxJ(F, view, 'hF');
    Effects.spawn('hrsFxUnwind', { p: [lerp(F.x, c[0], 0.4), c[1] + 10], r: F.mv === 'KCU' ? 150 : 128, face: F.face, a0: F.mv === 'KCU' ? -60 : 0, sq: F.mv === 'KCU' ? 1 : 0.62 });
    hrsFxPulse(view);
    if (hrsFxK4()) Kairos.shot('tap', { dir: F.face });
  },
  // Três em Ponto: um risco de contagem por passo e a linha dos minutos, sempre às três exatas
  hrsStepTick(F, view) {
    const mv = moveOf(F), n = mv && F.mv === 'LCF' ? 1 + Math.round((F.mf - 3) / 8) : 1, h = hrsFxJ(F, view, 'hF'), tip = hrsFxJ(F, view, 'tip');
    Effects.spawn('hrsFxTally', { x: hrsFxJ(F, view, 'fF', 0)[0] + F.face * 16, n, face: F.face, close: n >= 3 });
    Effects.spawn('hrsLine', { a: [h[0] - F.face * 30, h[1]], b: [tip[0], h[1]], n: 5, life: 0.2 });
    Effects.spawn('hrsSector', { p: h, r: 64, w0: 0.7, a0: -4, a1: 0, face: F.face, sweep: 0.02, life: 0.16 });
  },
  // Seis e Meia: o olho da ponta fecha no tornozelo; no puxão, o eixo salta
  hrsAnkleFx(F, view) {
    const D = hrsFxFoe(F), dv = hrsFxFoeView(F);
    const follow = () => (dv && dv.S && dv.S.fF ? [dv.S.fF[0], dv.S.fF[1] - 12] : [D ? D.x : F.x + F.face * 90, -14]);
    Effects.spawn('hrsFxEye', { follow, r: 15 });
  },
  hrsYankFx(F, view) {
    const D = hrsFxFoe(F), x = D ? D.x : F.x + F.face * 90, tip = hrsFxJ(F, view, 'tip');
    Effects.spawn('hrsFxAxle', { x, y: -30, face: F.face });
    Effects.spawn('hrsLine', { a: [x, -16], b: tip, n: 6, life: 0.22 });
    Effects.spawn('hrsSector', { p: [x, -20], r: 96, w0: 0.5, a0: 180 - 30, a1: 180 + 60, face: F.face, sepia: false, life: 0.24 });
  },
  // Escapamento: as engrenagens saem da órbita e a roda de escape fecha em volta do rival; cada tranco anda um dente
  hrsEscStart(F, view) {
    const follow = hrsFxFoeMid(F), p = follow();
    if (view && view.extra) view.extra.gearTo = { x: p[0], y: p[1], t: 30, r: 54 };
    view.hrsFxEsc = Effects.spawn('hrsFxEscape', { follow, r: 60, step: 0, stepAt: 0, life: 0.62 });
    Effects.spawn('hrsGearsPop', { x: p[0], y: p[1], n: 3, r: 8, dir: -90, spread: 200, speed: 240 });
  },
  hrsEscTooth(F, view) {
    const e = view.hrsFxEsc, follow = hrsFxFoeMid(F), p = follow();
    if (e && Effects.list.includes(e)) { e.step = (e.step || 0) + 1; e.stepAt = Effects.time - e.t0; }
    if (view && view.extra && view.extra.gearTo) { view.extra.gearTo.x = p[0]; view.extra.gearTo.y = p[1]; }
    hrsFxRing(p, 70, 56, { life: 0.12, steel: true });
    Camera.shake(3, 0.08);
  },
  // Volta do Ponteiro: dois dedos na coroa e o fio que traz o rival de volta (o rastro sépia dele nasce no arrasto)
  hrsCrownPullFx(F, view) {
    const follow = hrsFxFoeMid(F);
    Effects.spawn('hrsFxThread', { a: () => hrsFxWatch(F, view), b: follow, life: 0.3 });
    hrsFxRing(hrsFxWatch(F, view), 40, 8, { life: 0.2, sepia: true });
    hrsFxPulse(view);
  },
  // Tique-Taque: o metrônomo tomba para um lado a cada chute; a corrente balança no compasso
  hrsMetroFx(F, view) {
    const side = Math.round((F.mf - 3) / 8) % 2 ? -1 : 1;
    Effects.spawn('hrsFxMetro', { x: F.x - F.face * 46, side, face: F.face });
    if (view && view.extra && view.extra.watchKick) view.extra.watchKick(side * F.face * 300, -80);
  },
  hrsWatchUp(F, view) {
    const w = hrsFxWatch(F, view), D = hrsFxFoe(F), chin = D ? [D.x - F.face * 14, D.y - 150] : [F.x + F.face * 90, -150];
    if (view && view.extra && view.extra.watchKick) view.extra.watchKick(F.face * 520, -900);
    Effects.spawn('hrsSector', { p: [w[0], chin[1] + 90], r: 96, w0: 0.74, a0: 80, a1: -70, face: F.face, sepia: true, life: 0.22 });
    Effects.spawn('hrsGlint', { p: chin, r: 20 });
  },
  // Segundo Perdido: a régua dos segundos com um faltando, e os contornos do quadro que o relógio não contou
  hrsLostSecond(F, view) {
    const D = hrsFxFoe(F), ox = D ? D.x : F.x + F.face * 80;
    Effects.spawn('hrsFxGap', { x0: F.x, x1: ox + F.face * 90 });
    hrsFxSkip(F, view, 4, 44);
    hrsFxTag(F.x + F.face * 60, F.y - 250, '−1 s', HRSFX_STEEL_HI, 22);
  },
  // Pêndulo: o pino onde o ponteiro "prende" e o arco que o corpo desenha
  hrsPendHang(F, view) { const p = hrsFxJ(F, view, 'hF'); Effects.spawn('hrsGlint', { p, r: 12 }); hrsFxRing(p, 26, 8, { life: 0.14, steel: true }); },
  hrsPendSwing(F, view) {
    const p = hrsFxJ(F, view, 'hF'), n = Math.round((F.mf - 4) / 9), back = n === 1;
    Effects.spawn('hrsFxPend', { p: [p[0] + F.face * 8, p[1]], face: F.face, len: n === 2 ? 132 : 150, from: back ? 44 : -36, to: back ? -24 : (n === 2 ? 62 : 44) });
  },
  // Corda no Céu: a borboleta da chave nasce na haste e a mola enrola do ponteiro ao rival
  hrsSkyKey(F, view) {
    const at = () => { const S = view && view.S; if (!S || !S.butt || !S.tip) return null; return [lerp(S.butt[0], S.tip[0], 0.14), lerp(S.butt[1], S.tip[1], 0.14), Math.atan2(S.tip[1] - S.butt[1], S.tip[0] - S.butt[0])]; };
    Effects.spawn('hrsFxButterfly', { at, life: 0.54 });
    const follow = hrsFxFoeMid(F);
    Effects.spawn('hrsCoil', { a: hrsFxJ(F, view, 'tip'), b: follow(), n: 7, amp: 9, life: 0.5 });
  },
  // Hora Trocada: a catraca gira dois terços de volta enquanto os dois trocam de lugar
  hrsTurnstileFx(F, view) {
    const D = hrsFxFoe(F), x = D ? (F.x + D.x) / 2 : F.x + F.face * 50;
    Effects.spawn('hrsFxTurnstile', { p: [x, -112], face: F.face, len: 78 });
    hrsFxSkip(F, view, 2, 40);
  },
});
