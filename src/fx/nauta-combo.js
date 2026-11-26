// The Cosmos Upgrade — Nauta, a Astronauta à Deriva: os efeitos dos golpes e dos combos fluidos. Tudo puxa do traje: o soco
// solta um sopro do respiro do cotovelo, o pé que planta estala com um anel verde do ímã, o cabo estica reto e vibra, e os
// jatos são cones brancos que deixam nuvem lenta. Só apresentação (Effects, Particles, Kairos sob guarda).
'use strict';

const NAU_C_ORANGE = '255,106,31', NAU_C_MAG = '124,240,154', NAU_C_GOLD = '233,184,74', NAU_C_WHITE = '255,255,255';
const nauCK = () => typeof Kairos !== 'undefined';
const nauCFoe = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const nauCFoeView = F => (typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null);
const nauCSelf = slot => (typeof G !== 'undefined' && G && G.views ? G.views[slot] : null);
const nauCPt = (view, k, F, dx = 0, dy = -110) => (view && view.S && view.S[k] ? view.S[k].slice() : [F.x + F.face * dx, F.y + dy]);
// segue um ponto do esqueleto enquanto o efeito vive
const nauCFollow = (slot, k, fb) => () => { const v = nauCSelf(slot); return v && v.S && v.S[k] ? v.S[k] : fb; };

// ---------- peças de desenho ----------
// laço do cabo: elipse que gira acima da luva, com o gancho correndo na volta
FXD.nauLasso = {
  life: 0.4,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = (e.r || 46) * (0.6 + 0.4 * Ease.o(Math.min(1, k * 3))), a = age * (e.spin || 22);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.save(); ctx.translate(x, y - R * 0.5); ctx.scale(1, 0.38);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#14161c'; ctx.lineWidth = 6; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = '#d9dde2'; ctx.lineWidth = 3; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = `rgb(${NAU_C_ORANGE})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R, a, a + 1.1); ctx.stroke();
    ctx.restore();
    const hx = x + Math.cos(a + 1.1) * R, hy = y - R * 0.5 + Math.sin(a + 1.1) * R * 0.38;
    ctx.fillStyle = '#14161c'; circle(ctx, hx, hy, 6); ctx.fill(); ctx.fillStyle = '#8a93a0'; circle(ctx, hx, hy, 3.6); ctx.fill();
  },
};
// campo do ímã: arcos verdes entre as botas e o chão
FXD.nauMagField = {
  life: 0.45,
  draw(ctx, e, age, env) {
    const k = age / e.life, v = nauCSelf(e.slot), S = v && v.S;
    const feet = S && S.fF ? [S.fF, S.fB] : [[e.x - 20, 0], [e.x + 20, 0]];
    ctx.lineCap = 'round';
    for (const p of feet) {
      for (let i = 0; i < 3; i++) {
        const kk = clamp(k * 2.4 - i * 0.35, 0, 1);
        if (kk <= 0 || kk >= 1) continue;
        const w = 14 + i * 9, h = Math.max(4, -p[1]) + 6;
        ctx.strokeStyle = `rgba(${NAU_C_MAG},${0.9 * (1 - kk)})`; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(p[0], p[1] + h * 0.5, w * (0.6 + kk * 0.6), h * 0.5 + 4, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
    }
  },
};
// cone do jato: chama fria branca e azulada saindo do bico, curta e trêmula
FXD.nauJetCone = {
  life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), d = e.d || [1, 0], a = Math.atan2(d[1], d[0]);
    const L = (e.len || 120) * (1 - k * 0.5) * (0.9 + 0.1 * Math.sin(age * 90)), W = (e.w || 26) * (1 - k * 0.3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const cone = (l, w, fill) => { ctx.beginPath(); ctx.moveTo(0, -w * 0.5); ctx.quadraticCurveTo(l * 0.6, -w, l, 0); ctx.quadraticCurveTo(l * 0.6, w, 0, w * 0.5); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    cone(L * 1.06, W * 1.2, `rgba(20,22,28,${0.55 * (1 - k)})`);
    cone(L, W, `rgba(200,225,255,${0.85 * (1 - k)})`);
    cone(L * 0.55, W * 0.5, `rgba(255,255,255,${1 - k})`);
    ctx.restore();
  },
};
// rastro acolchoado: um arco grosso e branco com tinta, curto (a luva e a bota não cortam, empurram)
FXD.nauPadArc = {
  life: 0.16,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 70, f = e.face || 1;
    const a0 = (e.a0 !== undefined ? e.a0 : -50) * DEG, a1 = (e.a1 !== undefined ? e.a1 : 40) * DEG, sw = Ease.o(Math.min(1, k * 2.5));
    const end = a0 + (a1 - a0) * sw, start = a0 + (a1 - a0) * Math.max(0, sw - 0.6 - k * 0.3);
    ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); ctx.lineCap = 'round';
    const ccw = end < start;
    ctx.strokeStyle = `rgba(20,22,28,${0.8 * (1 - k)})`; ctx.lineWidth = (e.w || 16) + 5; ctx.beginPath(); ctx.arc(0, 0, R, start, end, ccw); ctx.stroke();
    ctx.strokeStyle = `rgba(${e.color || NAU_C_WHITE},${1 - k})`; ctx.lineWidth = e.w || 16; ctx.beginPath(); ctx.arc(0, 0, R, start, end, ccw); ctx.stroke();
    ctx.strokeStyle = `rgba(${NAU_C_ORANGE},${1 - k})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, R + (e.w || 16) * 0.5, start, end, ccw); ctx.stroke();
    ctx.restore();
  },
};
// rangido do traje: três risquinhos no ombro (antecipação de golpe pesado)
FXD.nauCreak = {
  life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1;
    ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(20,22,28,${1 - k})`; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const a = (-120 + i * 30) * DEG, r0 = 22 + k * 8, r1 = 34 + k * 12;
      ctx.beginPath(); ctx.moveTo(x - f * Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x - f * Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke();
    }
  },
};

// ---------- ajudas ----------
function nauCGas(x, y, dx, dy, n, len, life = 0.6) {
  Effects.spawn('nauGasCloud', { x, y, d: [dx, dy], len, n, life, seed: (x * 7 + y * 3) | 0 });
}
function nauCRing(x, r1, color = NAU_C_MAG, life = 0.3) { Effects.spawn('nauFloorRing', { x, r0: 8, r1, color, life }); }
function nauCDust(x, n, speed) {
  Particles.burst(PT.DUST, x, -3, n, { dir: -90, spread: 160, speed, size: 12, flat: 0.3, rise: 4, life: 0.55, alpha: 0.3, grow: 1.5, drag: 3.2, rgb: DUST_RGB });
}
function nauCSparks(x, y, n, rgb, speed, dir) {
  Particles.burst(PT.SPARK, x, y, n, { dir: dir === undefined ? -90 : dir, spread: dir === undefined ? 160 : 60, speed, size: 2.2, life: 0.3, drag: 2, alpha: 0.9, rgb });
}
// o bico da mochila (atrás das costas, na altura do ombro)
const nauCNozzle = (F, view) => { const n = nauCPt(view, 'neck', F, 0, -150); return [n[0] - F.face * 34, n[1] + 18]; };
// laço curto do cabo entre a luva dela e um ponto
function nauCCable(F, view, b, life = 0.26, wave = 10) {
  const ex = view && view.extra;
  if (ex) ex.pluck(1);
  Effects.spawn('nauCableLine', { a: nauCPt(view, 'hF', F, 50), b, life, wave });
}

Object.assign(MVFX_SFX, {
  nauGloveFx: ['swish', 0.5], nauPunchFx: ['whoosh', 0.8], nauShoulderFx: ['nauJet', 0.6], nauBootUnstick: ['nauUnlock', 0.45],
  nauHelmetFx: ['whoosh', 0.6], nauSweepFx: ['swish', 0.6], nauSlideFx: ['nauBoot', 0.4], nauBootArc: ['swish', 0.7],
  nauHammerFx: ['whoosh', 0.9], nauPackSwing: ['whoosh', 0.7], nauStepClunk: ['nauClunk', 0.55], nauDustHang: ['nauBoot', 0.6],
  nauDustSlam: ['nauHeavy', 0.7], nauSpinPuff: ['nauPuff', 0.55], nauMagnetOn: ['nauBeep', 0.45], nauBootsSlam: ['nauClunk', 1],
  nauBootsLand: ['nauClunk', 0.8], nauCableWhip: ['nauCable', 0.7], nauLassoFx: ['nauCable', 0.6], nauCableSnap: ['nauTaut', 0.8],
  nauYankFx: ['nauReel', 0.8], nauBackPuff: ['nauPuff', 0.45], nauBackJets: ['nauJet', 0.9], nauRecoilBurst: ['nauPuff', 0.8],
  nauDropKickFx: ['whoosh', 0.9], nauAnchorFx: ['nauAnchor', 0.7], nauBeepFx: ['nauBeep', 0.4], nauJetCone: ['nauJet', 0.7],
  nauRushFx: ['whoosh', 0.8], nauLiftJets: ['nauJet', 0.6], nauCableSpin: ['nauCable', 0.5], nauHeelBlast: ['nauHeavy', 0.8],
  nauXCall: ['nauBeep', 0.8], nauXThrow: ['nauCable', 1],
});

Object.assign(FXP.moves, {
  // ---------- luvas ----------
  // a luva empurra o ar: arco acolchoado e um sopro do respiro do cotovelo
  nauGloveFx(F, view) {
    const h = nauCPt(view, 'hF', F, 80), e = nauCPt(view, 'eF', F, 30, -120);
    Effects.spawn('nauPadArc', { p: [F.x + F.face * 30, h[1] + 10], r: 62, face: F.face, a0: -40, a1: 25, w: 12, life: 0.14 });
    nauCGas(e[0], e[1], -F.face, 0.2, 2, 30, 0.4);
  },
  // o soco de traje: o corpo inteiro vai junto e a mochila solta gás para trás
  nauPunchFx(F, view) {
    const h = nauCPt(view, 'hF', F, 100), ex = view && view.extra;
    Effects.spawn('nauPadArc', { p: [F.x + F.face * 20, h[1] + 16], r: 96, face: F.face, a0: -35, a1: 20, w: 20, life: 0.18 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.16, n: 8, alpha: 0.3 });
    if (ex) ex.jet('puff', 0.7, [-F.face, 0]);
    const n = nauCNozzle(F, view); nauCGas(n[0], n[1], -F.face, 0.1, 4, 70);
  },
  // antecipação dos pesados: o traje range e o visor embaça um pouco
  nauSuitCreak(F, view) {
    const ex = view && view.extra;
    if (ex) ex.fog = Math.min(1, (ex.fog || 0) + 0.12);
    const n = nauCPt(view, 'neck', F, 0, -150);
    Effects.spawn('nauCreak', { p: [n[0] - F.face * 10, n[1] + 6], face: F.face, life: 0.28 });
    Sound.sfx('nauTap', 0.3, { pitch: 0.55 });
  },
  // ombro: as botas soltam e ela vai de traje inteiro
  nauShoulderFx(F, view) {
    const ex = view && view.extra, n = nauCNozzle(F, view);
    if (ex) ex.jet('back', 0.9, [-F.face, 0]);
    Effects.spawn('nauJetCone', { p: n, d: [-F.face, 0.15], len: 110, w: 26, life: 0.24 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.35 });
    nauCDust(F.x - F.face * 30, 4, 200);
  },
  // a bota descola do chão: faísca verde do ímã e um anel laranja
  nauBootUnstick(F, view) {
    const ex = view && view.extra;
    if (ex) ex.jet('boot', 0.5);
    nauCRing(F.x, 50, NAU_C_ORANGE, 0.25);
    nauCSparks(F.x, -4, 5, [124, 240, 154], 260);
  },
  // capacetada: o visor brilha dourado antes de bater
  nauHelmetFx(F, view) {
    const h = nauCPt(view, 'head', F, 20, -190);
    Effects.spawn('ring', { follow: nauCFollow(F.slot, 'head', h), r0: 30, r1: 70, w: 3, color: NAU_C_GOLD, life: 0.2 });
    Effects.spawn('nauPadArc', { p: [h[0] - F.face * 20, h[1] + 20], r: 60, face: F.face, a0: -110, a1: -30, w: 14, color: '255,243,196', life: 0.16 });
  },

  // ---------- botas ----------
  // rasteira: o arco rente ao chão e o ímã riscando faísca
  nauSweepFx(F, view) {
    const f = nauCPt(view, 'fF', F, 90, -10);
    Effects.spawn('nauPadArc', { p: [F.x, -16], r: 110, face: F.face, a0: 150, a1: 20, w: 12, color: '220,255,230', life: 0.16 });
    nauCSparks(f[0], -4, 6, [124, 240, 154], 340, F.face > 0 ? -20 : -160);
    nauCDust(f[0], 3, 160);
  },
  // costas da luva: a bota escorrega travada, risca o chão
  nauSlideFx(F, view) {
    const h = nauCPt(view, 'hF', F, 70);
    Effects.spawn('nauPadArc', { p: [F.x + F.face * 10, h[1]], r: 80, face: F.face, a0: -150, a1: -10, w: 12, life: 0.16 });
    nauCDust(F.x, 4, 180);
    nauCSparks(F.x, -3, 4, [124, 240, 154], 220, F.face > 0 ? 180 : 0);
  },
  // chute: arco de bota grosso, com a luz verde do ímã na sola
  nauBootArc(F, view) {
    const hip = nauCPt(view, 'hip', F, 0, -90), up = F.mv === 'KU', back = F.mv === 'KB';
    const a0 = up ? 70 : back ? 200 : 60, a1 = up ? -60 : back ? 160 : -10;
    Effects.spawn('nauPadArc', { p: hip, r: back ? 100 : 104, face: F.face, a0, a1, w: 16, color: '235,255,240', life: 0.17 });
    const f = nauCPt(view, 'fF', F, 100, -80);
    Effects.spawn('ring', { p: f, r0: 6, r1: 34, w: 2.5, color: NAU_C_MAG, life: 0.16 });
  },
  // martelo de inércia: os dois braços descem e o chão anela
  nauHammerFx(F, view) {
    const n = nauCPt(view, 'neck', F, 0, -150);
    Effects.spawn('nauPadArc', { p: [n[0], n[1] + 20], r: 110, face: F.face, a0: -100, a1: 50, w: 22, life: 0.2 });
    if (F.st !== 'air' || F.y > -30) { nauCRing(F.x + F.face * 90, 110, NAU_C_ORANGE, 0.32); nauCDust(F.x + F.face * 90, 5, 240); }
    Camera.shake(5, 0.16);
  },
  // cotovelo de mochila: a antena chicoteia e a mochila corta para trás
  nauPackSwing(F, view) {
    const ex = view && view.extra, n = nauCPt(view, 'neck', F, 0, -150);
    if (ex) { ex.ant.v += 0.8 * F.face; ex.jet('puff', 0.6, [F.face, -0.3]); }
    Effects.spawn('nauPadArc', { p: [n[0], n[1] + 30], r: 92, face: -F.face, a0: -60, a1: 30, w: 18, life: 0.18 });
  },
  // o pé planta e estala: anel verde, poeira, o corpo amassa
  nauStepClunk(F, view) {
    const ex = view && view.extra, f = nauCPt(view, 'fF', F, 40, 0), x = f[0];
    if (ex) { ex.clunkK = 1; if (view.m45Sq) view.m45Sq.kick(-0.4, 0, -1); }
    nauCRing(x, 54, NAU_C_MAG, 0.24);
    nauCDust(x, 3, 150);
  },
  // poeira parada: a bota bate e a poeira sobe e fica no ar
  nauDustHang(F) {
    Effects.spawn('nauDustHang', { x: F.x + F.face * 100, w: 260, h: 170, n: 30, seed: (F.x | 0) + 11, life: 1.6 });
    nauCRing(F.x + F.face * 40, 80, NAU_C_MAG, 0.3);
    Camera.shake(3, 0.12);
  },
  // e cai de uma vez com ela
  nauDustSlam(F) {
    nauCRing(F.x + F.face * 90, 150, NAU_C_ORANGE, 0.36);
    nauCDust(F.x + F.face * 90, 10, 320);
    Camera.shake(8, 0.22);
    if (nauCK()) Kairos.wave(F.x + F.face * 90, -40, { amp: 12, r: 260, life: 0.3 });
  },

  // ---------- jatos ----------
  // sopro de giro: dois jatos opostos, nas pontas do corpo, que viram o corpo
  nauSpinPuff(F, view) {
    const ex = view && view.extra, n = nauCPt(view, 'neck', F, 0, -150), h = nauCPt(view, 'hip', F, 0, -90);
    if (ex) ex.jet('puff', 0.9, [F.face, -0.4]);
    nauCGas(n[0], n[1], F.face, -0.4, 3, 60, 0.5);
    nauCGas(h[0], h[1], -F.face, 0.4, 3, 60, 0.5);
  },
  // as botas religam o ímã: arcos verdes e o bipe
  nauMagnetOn(F, view) {
    Effects.spawn('nauMagField', { slot: F.slot, x: F.x, life: 0.45 });
    const ex = view && view.extra;
    if (ex) ex.mag = 1;
  },
  // as duas botas cravam: anel largo, poeira e o chão treme
  nauBootsSlam(F) {
    nauCRing(F.x, 140, NAU_C_MAG, 0.34);
    Effects.spawn('nauFloorRing', { x: F.x, r0: 20, r1: 90, color: NAU_C_WHITE, life: 0.22 });
    nauCDust(F.x, 9, 300);
    Camera.shake(7, 0.2);
    if (nauCK()) Kairos.wave(F.x, -20, { amp: 10, r: 220, life: 0.28 });
  },
  nauBootsLand(F) {
    nauCRing(F.x, 100, NAU_C_MAG, 0.3);
    nauCDust(F.x, 6, 240);
    Camera.shake(5, 0.16);
  },
  // jatos da mochila: cada pedalada solta um sopro curto
  nauBackPuff(F, view) {
    const ex = view && view.extra, n = nauCNozzle(F, view);
    if (ex) ex.jet('back', 0.6, [-F.face, 0.2]);
    nauCGas(n[0], n[1], -F.face, 0.2, 3, 50, 0.45);
  },
  // jato cheio: cone longo, nuvem e linhas
  nauBackJets(F, view) {
    const ex = view && view.extra, n = nauCNozzle(F, view);
    if (ex) ex.jet('back', 1, [-F.face, 0]);
    Effects.spawn('nauJetCone', { follow: () => nauCNozzle(F, nauCSelf(F.slot)), d: [-F.face, 0.08], len: 160, w: 34, life: 0.3 });
    nauCGas(n[0], n[1], -F.face, 0.05, 6, 140, 0.7);
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 12, alpha: 0.4 });
  },
  // terceira lei: o gás sai para a frente e ela vai para trás
  nauRecoilBurst(F, view) {
    const ex = view && view.extra, h = nauCPt(view, 'hF', F, 80);
    if (ex) ex.jet('puff', 1, [F.face, 0]);
    nauCGas(h[0], h[1], F.face, -0.1, 6, 120, 0.6);
    Effects.spawn('ring', { p: h, r0: 10, r1: 70, w: 3, color: NAU_C_WHITE, life: 0.18 });
  },
  // chute de queda: diagonal com linhas e o sopro de cima
  nauDropKickFx(F, view) {
    const ex = view && view.extra, hip = nauCPt(view, 'hip', F, 0, -90);
    if (ex) ex.jet('back', 0.9, [-F.face, -0.6]);
    Effects.spawn('nauPadArc', { p: hip, r: 110, face: F.face, a0: -20, a1: 60, w: 18, color: '235,255,240', life: 0.18 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.4 });
  },
  // o cone do jato de manobra, na direção segurada (o gás sai do lado contrário)
  nauJetCone(F, view) {
    const j = F.nauJet || [1, 0], dx = j[0] * F.face, dy = j[1], L = Math.hypot(dx, dy) || 1;
    if (F.nauDryT > 0) return false;
    const n = nauCNozzle(F, view);
    Effects.spawn('nauJetCone', { follow: () => nauCNozzle(F, nauCSelf(F.slot)), d: [-dx / L, -dy / L], len: 150, w: 30, life: 0.26 });
    void n;
  },
  // empurrão de reação: linhas e um tranco na câmera
  nauRushFx(F, view) {
    const ex = view && view.extra;
    if (ex) ex.jet('back', 1, [-F.face, 0]);
    Effects.spawn('speedlines', { dir: F.face, life: 0.3, n: 14, alpha: 0.45 });
    Camera.shake(4, 0.12);
    if (nauCK()) Kairos.gust(F.x, F.face * 400, 260);
  },
  // jatos das solas: cone para baixo e nuvem rente
  nauLiftJets(F, view) {
    const ex = view && view.extra, fF = nauCPt(view, 'fF', F, 10, 0), fB = nauCPt(view, 'fB', F, -10, 0);
    if (ex) ex.jet('boot', 1);
    for (const p of [fF, fB]) Effects.spawn('nauJetCone', { p: [p[0], p[1] + 4], d: [0, 1], len: 70, w: 18, life: 0.2 });
    if (F.y > -80) { nauCGas(F.x, -6, 1, 0, 2, 70, 0.6); nauCGas(F.x, -6, -1, 0, 2, 70, 0.6); }
  },
  // heel blast: o calcanhar desce com jato e o chão responde
  nauHeelBlast(F, view) {
    const ex = view && view.extra, f = nauCPt(view, 'fF', F, 60, 0);
    if (ex) ex.jet('back', 1, [0, -1]);
    Effects.spawn('nauJetCone', { follow: () => nauCNozzle(F, nauCSelf(F.slot)), d: [0, -1], len: 120, w: 28, life: 0.24 });
    nauCRing(f[0], 130, NAU_C_ORANGE, 0.32);
    nauCDust(f[0], 8, 300);
    Camera.shake(7, 0.2);
  },

  // ---------- cabo ----------
  nauCableWhip(F, view) {
    const h = nauCPt(view, 'hF', F, 70);
    nauCCable(F, view, [h[0] + F.face * 230, h[1] + 20], 0.24, 14);
  },
  nauLassoFx(F) {
    const h = nauCFollow(F.slot, 'hF', [F.x + F.face * 50, F.y - 160]);
    Effects.spawn('nauLasso', { follow: h, r: 44, spin: 24 * F.face, life: 0.3 });
  },
  nauCableSpin(F) {
    const h = nauCFollow(F.slot, 'hF', [F.x + F.face * 50, F.y - 160]);
    Effects.spawn('nauLasso', { follow: h, r: 36, spin: 30 * F.face, life: 0.24 });
  },
  // o cabo estica entre ela e o oponente: estalo reto e vibração
  nauCableSnap(F, view) {
    const O = nauCFoe(F), ov = nauCFoeView(F), b = ov && ov.S && ov.S.neck ? ov.S.neck.slice() : O ? [O.x, O.y - 120] : [F.x + F.face * 200, F.y - 110];
    nauCCable(F, view, b, 0.26, 12);
    nauCSparks(b[0], b[1], 4, [255, 154, 90], 260);
  },
  // o puxão: linhas no rumo dela, o carretel zune
  nauYankFx(F, view) {
    const ex = view && view.extra;
    if (ex) ex.pluck(0.8);
    Effects.spawn('speedlines', { dir: -F.face, life: 0.22, n: 12, alpha: 0.4 });
    Camera.shake(5, 0.16);
  },
  // a âncora crava no chão
  nauAnchorFx(F) {
    const x = F.x - F.face * 30;
    nauCRing(x, 70, NAU_C_ORANGE, 0.3);
    nauCSparks(x, -4, 6, [255, 179, 71], 300);
    nauCDust(x, 4, 180);
    // em SD o evento de soltar já toca o som da âncora
    if (F.mv === 'SD') return false;
  },
  // bipe do rádio do capacete
  nauBeepFx(F, view) {
    const h = nauCPt(view, 'head', F, 20, -190);
    Effects.spawn('nauBeep', { p: [h[0] + F.face * 16, h[1]], face: F.face, life: 0.36 });
  },

  // ---------- supremo (a parte antes da cena) ----------
  // chamada de rádio: o visor acende e o bipe sai grande
  nauXCall(F, view) {
    const ex = view && view.extra, h = nauCPt(view, 'head', F, 20, -190);
    if (ex) ex.glint = 0;   // o reflexo recomeça a correr no visor
    Effects.spawn('nauBeep', { p: [h[0] + F.face * 16, h[1]], face: F.face, color: '255,210,154', life: 0.6 });
    Effects.spawn('ring', { follow: nauCFollow(F.slot, 'head', h), r0: 30, r1: 110, w: 3, color: NAU_C_GOLD, life: 0.4 });
  },
  // o laço sai: cabo longo e o gancho rodando
  nauXThrow(F, view) {
    const h = nauCPt(view, 'hF', F, 70);
    nauCCable(F, view, [h[0] + F.face * 330, h[1] + 30], 0.3, 18);
    Effects.spawn('nauLasso', { p: [h[0] + F.face * 300, h[1] + 30], r: 60, spin: 26 * F.face, life: 0.34 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.4 });
  },
});
